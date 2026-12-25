// Payments + support chat (server side). Run: node tests/server.test.js   (no network, no packages)
const assert = require('assert'), { spawn } = require('child_process'), fs = require('fs'), os = require('os'), path = require('path');
const mkPayments = require('../worker/src/server/payments'), mkSupport = require('../worker/src/server/support');
let fails = 0;
const ok = async (name, fn) => { try { await fn(); console.log('ok  ', name); } catch (e) { fails++; console.log('FAIL', name, '-', e.message); } };
const rejects = async (p, re) => { try { await p; } catch (e) { assert.match(e.message, re); return; } throw new Error('expected an error ' + re); };
const DAY = 864e5, TRON_A = 'TAaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa', TRON_B = 'TBbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb';
const hex = (c) => c.repeat(64), bsc = (c) => '0x' + hex(c);

(async () => {
  const mk = (chain, now = () => 1_000_000_000) => {
    const db = { people: { u1: { email: 'a@x.com', paidUntil: 0, trialEnd: 0 }, u2: { email: 'b@x.com', paidUntil: 0, trialEnd: 0 } }, tx: {} };
    const sent = []; let saves = 0;
    const p = mkPayments({ db, save: () => saves++, lookup: async (n, t) => { if (chain === 'down') throw new Error('api down'); return chain(n, t); }, notify: async (pid, t, b) => sent.push({ pid, t, b }), notifyAdmins: async (t) => sent.push({ admin: t }), now, DAY });
    return { db, p, sent, now };
  };
  const good = (from, usd = 20) => async () => ({ found: true, usd, from });
  const s1 = { pid: 'u1', email: 'a@x.com' }, s2 = { pid: 'u2', email: 'b@x.com' };

  await ok('a claim waits for review and adds NO days by itself', async () => {
    const { db, p, sent } = mk(good(TRON_A));
    const r = await p.submit(s1, { network: 'TRON', txid: hex('a'), wallet: TRON_A, plan: 'monthly' });
    assert.equal(r.status, 'review'); assert.equal(db.people.u1.paidUntil, 0);
    assert.equal(p.pendingCount(), 1); assert.ok(sent.some((x) => x.admin), 'admin is told');
  });
  await ok('admin approves: days added, user told, suggested days from the amount (20 USDT = 30 days)', async () => {
    const { db, p, sent } = mk(good(TRON_A, 20));
    await p.submit(s1, { network: 'TRON', txid: hex('a'), wallet: TRON_A });
    const r = await p.decide('admin@x.com', { txid: hex('a'), action: 'approve' });
    assert.equal(r.days, 30); assert.equal(db.people.u1.paidUntil, 1_000_000_000 + 30 * DAY);
    assert.ok(sent.some((x) => x.pid === 'u1' && /approved/i.test(x.t)));
    await rejects(p.decide('admin@x.com', { txid: hex('a'), action: 'approve' }), /not waiting/); // cannot be approved twice
    assert.equal(db.people.u1.paidUntil, 1_000_000_000 + 30 * DAY);
  });
  await ok('admin can change the days; renewal stacks on the remaining time', async () => {
    const { db, p } = mk(good(TRON_A, 8)); db.people.u1.paidUntil = 1_000_000_000 + 5 * DAY;
    await p.submit(s1, { network: 'TRON', txid: hex('a'), wallet: TRON_A });
    await p.decide('a', { txid: hex('a'), action: 'approve', days: 10 });
    assert.equal(db.people.u1.paidUntil, 1_000_000_000 + 15 * DAY);
  });
  await ok('another account cannot use the same TxID (before or after approval)', async () => {
    const { p } = mk(good(TRON_A));
    await p.submit(s1, { network: 'TRON', txid: hex('a'), wallet: TRON_A });
    await rejects(p.submit(s2, { network: 'TRON', txid: hex('a'), wallet: TRON_A }), /already submitted/);
    await p.decide('a', { txid: hex('a'), action: 'approve' });
    await rejects(p.submit(s2, { network: 'TRON', txid: hex('a'), wallet: TRON_A }), /already submitted/);
    await rejects(p.submit(s1, { network: 'TRON', txid: hex('a'), wallet: TRON_A }), /already submitted/); // not even twice by the owner
  });
  await ok('a sender wallet that belongs to another account is refused', async () => {
    const { p } = mk(good(TRON_A));
    await p.submit(s1, { network: 'TRON', txid: hex('a'), wallet: TRON_A });
    await rejects(p.submit(s2, { network: 'TRON', txid: hex('b'), wallet: TRON_A }), /linked to another account/);
  });
  await ok('the chain must say the transaction came from the typed wallet', async () => {
    const { db, p } = mk(good(TRON_B));
    await rejects(p.submit(s1, { network: 'TRON', txid: hex('a'), wallet: TRON_A }), /not sent from the wallet/);
    assert.equal(Object.keys(db.pays).length, 0, 'nothing is kept after a refusal'); assert.equal(db.wallets[TRON_A], undefined);
  });
  await ok('BSC addresses compare without case; TxID without 0x is accepted', async () => {
    const w = '0x' + 'AbCdEf'.repeat(6) + 'abcd';
    const { db, p } = mk(good(w.toLowerCase()));
    const r = await p.submit(s1, { network: 'BSC', txid: hex('c'), wallet: w });
    assert.equal(r.txid, bsc('c')); assert.equal(db.wallets[w.toLowerCase()], 'u1');
  });
  await ok('not on the chain yet / too small are refused and leave nothing behind', async () => {
    const a = mk(async () => ({ found: false })); await rejects(a.p.submit(s1, { network: 'TRON', txid: hex('a'), wallet: TRON_A }), /No matching/); assert.equal(Object.keys(a.db.pays).length, 0);
    const b = mk(good(TRON_A, 3)); await rejects(b.p.submit(s1, { network: 'TRON', txid: hex('a'), wallet: TRON_A }), /smaller/);
  });
  await ok('chain API down: claim goes to the admin marked "not verified"', async () => {
    const { db, p } = mk('down'); await p.submit(s1, { network: 'TRON', txid: hex('a'), wallet: TRON_A });
    assert.equal(db.pays[hex('a')].verified, false); const row = p.listForAdmin()[0]; assert.equal(row.verified, false); assert.equal(row.status, 'review');
    await rejects(p.decide('a', { txid: hex('a'), action: 'approve' }), /Enter how many days/); // no amount known: the admin must type the days
    await p.decide('a', { txid: hex('a'), action: 'approve', days: 7 });
  });
  await ok('reject frees the wallet, keeps the TxID blocked for others, owner may try again', async () => {
    const { db, p, sent } = mk(good(TRON_A));
    await p.submit(s1, { network: 'TRON', txid: hex('a'), wallet: TRON_A });
    await p.decide('a', { txid: hex('a'), action: 'reject', note: 'amount does not match' });
    assert.equal(db.wallets[TRON_A], undefined); assert.ok(sent.some((x) => x.b === 'amount does not match'));
    await rejects(p.submit(s2, { network: 'TRON', txid: hex('a'), wallet: TRON_A }), /already submitted/);
    await p.submit(s1, { network: 'TRON', txid: hex('a'), wallet: TRON_A }); // the owner can resubmit the rejected one
    assert.equal(p.pendingCount(), 1);
  });
  await ok('old payments (db.tx) stay blocked and show in the admin list', async () => {
    const { db, p } = mk(good(TRON_A)); db.tx[hex('d')] = { pid: 'u2', email: 'b@x.com', network: 'TRON', usd: 20, days: 30, at: 5 };
    await rejects(p.submit(s1, { network: 'TRON', txid: hex('d'), wallet: TRON_A }), /already submitted/);
    assert.ok(p.listForAdmin().some((r) => r.txid === hex('d') && r.status === 'approved' && r.usd === 20));
  });
  await ok('junk input is refused; at most 5 open claims', async () => {
    const { p } = mk(good(TRON_A));
    await rejects(p.submit(s1, { network: 'TRON', txid: 'abc', wallet: TRON_A }), /64 letters/);
    await rejects(p.submit(s1, { network: 'TRON', txid: hex('a'), wallet: 'nope' }), /wallet address/);
    for (const c of 'abcde') await p.submit(s1, { network: 'TRON', txid: hex(c), wallet: TRON_A });
    await rejects(p.submit(s1, { network: 'TRON', txid: hex('f'), wallet: TRON_A }), /waiting for review/);
  });
  await ok('mine() shows only my own claims', async () => {
    const { p } = mk(good(TRON_A)); await p.submit(s1, { network: 'TRON', txid: hex('a'), wallet: TRON_A });
    assert.equal(p.mine('u1').length, 1); assert.equal(p.mine('u2').length, 0);
  });

  // ---- support chat ----
  const mkS = (t0 = 1000) => {
    let t = t0; const db = { people: { u1: { email: 'a@x.com', name: 'Ann' }, u2: { email: 'b@x.com' } }, emails: { 'a@x.com': 'u1', 'b@x.com': 'u2' } };
    const to = []; const sup = mkSupport({ db, save() {}, notifyAdmins: async (ti, b) => to.push({ admin: ti, b }), notifyUser: async (pid, ti, b) => to.push({ pid, ti, b }), now: () => t });
    return { db, sup, to, tick: (ms) => (t += ms) };
  };
  await ok('user writes -> admin sees it unread + gets a push; admin replies -> user gets unread + push', async () => {
    const { sup, to, tick } = mkS();
    sup.userSend({ pid: 'u1', email: 'a@x.com' }, '  Hello, my payment?  ');
    assert.equal(sup.adminList().unread, 1); assert.equal(sup.adminList().threads[0].last.text, 'Hello, my payment?'); assert.ok(to.some((x) => x.admin));
    tick(10); const th = sup.adminThread('u1'); assert.equal(th.msgs.length, 1); assert.equal(sup.adminList().unread, 0, 'opening marks read');
    await sup.adminReply('u1', 'Approved, thanks');
    assert.ok(to.some((x) => x.pid === 'u1')); let pull = sup.userPull({ pid: 'u1' }, 0); assert.equal(pull.unread, 1); assert.equal(pull.msgs.length, 2);
    sup.userRead({ pid: 'u1' }); assert.equal(sup.userPull({ pid: 'u1' }, 1).unread, 0); assert.equal(sup.userPull({ pid: 'u1' }, 1).msgs.length, 1);
  });
  await ok('a user only ever sees their own thread', async () => {
    const { sup } = mkS(); sup.userSend({ pid: 'u1', email: 'a@x.com' }, 'secret'); assert.equal(sup.userPull({ pid: 'u2' }, 0).msgs.length, 0);
  });
  await ok('empty message, flood and bad thread are refused', async () => {
    const { sup } = mkS(); assert.throws(() => sup.userSend({ pid: 'u1', email: 'a' }, '   '), /Write your message/);
    for (let i = 0; i < 30; i++) sup.userSend({ pid: 'u1', email: 'a' }, 'm' + i); assert.throws(() => sup.userSend({ pid: 'u1', email: 'a' }, 'one more'), /Too many/);
    assert.throws(() => sup.adminThread('zzz'), /No such/);
  });
  await ok('email: known sender joins their thread, unknown sender gets a guest thread, duplicates ignored', async () => {
    const { sup, to } = mkS();
    sup.inbound({ from: 'Ann <A@X.com>', subject: 'Payment', text: 'I paid yesterday', messageId: 'm1' });
    assert.equal(sup.adminList().threads[0].key, 'u1'); assert.match(sup.adminThread('u1').msgs[0].text, /^Payment\nI paid/); assert.equal(sup.adminThread('u1').msgs[0].via, 'email');
    assert.equal(sup.inbound({ from: 'a@x.com', text: 'again', messageId: 'm1' }).duplicate, true); assert.equal(sup.adminThread('u1').msgs.length, 1);
    sup.inbound({ from: 'stranger@y.com', text: 'hi', messageId: 'm2' });
    const g = sup.adminList().threads.find((x) => x.guest); assert.equal(g.email, 'stranger@y.com');
    await rejects(sup.adminReply(g.key, 'hello'), /by email/); assert.throws(() => sup.inbound({ from: 'not-an-email', text: 'x' }), /Bad sender/);
    assert.ok(to.filter((x) => x.admin).length >= 2);
  });

  // ---- real server, fake database (no Firebase, no network needed for these routes) ----
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'cr-')), file = path.join(dir, 'db.json'), now = Date.now();
  fs.writeFileSync(file, JSON.stringify({ people: { adm: { email: 'boss@x.com', trialEnd: 0, paidUntil: 0 }, usr: { email: 'user@x.com', trialEnd: now - 1000, paidUntil: 0 }, usr2: { email: 'u2@x.com', trialEnd: now - 1000, paidUntil: 0 } },
    emails: { 'boss@x.com': 'adm', 'user@x.com': 'usr', 'u2@x.com': 'usr2' }, devices: {}, ipTrials: {}, tx: {}, usage: {}, secret: 'x'.repeat(32),
    sessions: { TADM: { pid: 'adm', admin: true, email: 'boss@x.com' }, TUSR: { pid: 'usr', admin: false, email: 'user@x.com' }, TUSR2: { pid: 'usr2', admin: false, email: 'u2@x.com' } } }));
  const port = 18000 + Math.floor(Math.random() * 1000);
  const srv = spawn(process.execPath, [path.join(__dirname, '../worker/src/server/server.js')], { env: { ...process.env, PORT: String(port), DB_FILE: file, ADMIN_EMAILS: 'boss@x.com', FIREBASE_PROJECT_ID: 'demo', INBOUND_SECRET: 'sek', CHAT_MAX_IMAGE_MB: '1', CHAT_MAX_VIDEO_MB: '2', PRICE_CHECK_MS: '3600000', SCAN_MS: '3600000' }, stdio: 'ignore' });
  const call = async (p, body = {}, tok = '', hdr = {}) => { const r = await fetch(`http://127.0.0.1:${port}${p}`, { method: 'POST', headers: { 'content-type': 'application/json', ...(tok ? { authorization: 'Bearer ' + tok } : {}), ...hdr }, body: JSON.stringify(body) }); return { s: r.status, j: await r.json().catch(() => ({})) }; };
  for (let i = 0; i < 40; i++) { try { await fetch(`http://127.0.0.1:${port}/health`); break; } catch { await new Promise((r) => setTimeout(r, 150)); } }
  try {
    await ok('server: an expired user (locked) can still chat and sees only their own thread', async () => {
      assert.equal((await call('/support/send', { text: 'trial ended, how do I pay?' }, 'TUSR')).s, 200);
      assert.equal((await call('/support/pull', { since: 0 }, 'TUSR2')).j.msgs.length, 0);
      assert.equal((await call('/support/pull', { since: 0 }, 'TUSR')).j.msgs.length, 1);
      assert.equal((await call('/support/send', { text: 'x' })).s, 401);
    });
    await ok('server: only the admin reaches admin routes; the admin sees and answers the chat', async () => {
      for (const r of ['/admin/support/list', '/admin/badge', '/admin/pay/decide', '/admin/stats']) assert.equal((await call(r, {}, 'TUSR')).s, 403, r);
      assert.equal((await call('/admin/badge', {}, 'TADM')).j.chats, 1);
      const l = (await call('/admin/support/list', {}, 'TADM')).j; assert.equal(l.threads[0].email, 'user@x.com');
      assert.equal((await call('/admin/support/reply', { key: 'usr', text: 'Send the TxID in the app' }, 'TADM')).s, 200);
      assert.equal((await call('/support/pull', { since: 0 }, 'TUSR')).j.unread, 1);
    });
    await ok('server: email endpoint needs the secret, then lands in the admin panel', async () => {
      assert.equal((await call('/inbound/email', { from: 'user@x.com', text: 'by mail' })).s, 401);
      assert.equal((await call('/inbound/email', { from: 'user@x.com', text: 'by mail', messageId: 'q' }, '', { 'x-inbound-secret': 'sek' })).s, 200);
      assert.equal((await call('/admin/support/thread', { key: 'usr' }, 'TADM')).j.msgs.filter((m) => m.via === 'email').length, 1);
    });
    await ok('server: payment claim -> admin sees it -> approve unlocks; others cannot reuse it', async () => {
      const claim = { network: 'TRON', txid: hex('e'), wallet: TRON_A, plan: 'monthly' };
      const r = await call('/pay', claim, 'TUSR'); assert.equal(r.s, 200); assert.equal(r.j.status, 'review');
      const ex = (await call('/status', {}, 'TUSR')).j; assert.equal(ex.status, 'expired', 'still locked until the admin approves');
      assert.match((await call('/pay', claim, 'TUSR2')).j.error, /already submitted/);
      assert.equal((await call('/pay/mine', {}, 'TUSR2')).j.pays.length, 0);
      assert.equal((await call('/admin/pay/decide', { txid: hex('e'), action: 'approve', days: 30 }, 'TUSR')).s, 403);
      const st = (await call('/admin/stats', {}, 'TADM')).j; assert.equal(st.pending, 1); assert.equal(st.pays[0].status, 'review'); assert.equal(st.revenue, 0);
      assert.equal((await call('/admin/pay/decide', { txid: hex('e'), action: 'approve', days: 30 }, 'TADM')).j.status, 'approved');
      assert.equal((await call('/status', {}, 'TUSR')).j.status, 'paid');
    });

    // chat photos / videos are stored by the Cloudflare Worker (Durable Object), so they are tested by worker/test/e2e.js, not here
  } finally { srv.kill(); fs.rmSync(dir, { recursive: true, force: true }); }
  console.log(fails ? fails + ' FAILED' : 'server tests passed'); process.exit(fails ? 1 : 0);
})();
