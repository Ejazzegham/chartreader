// Ad credits end to end (worker/src/server/credits.js). Spawns the real server; a fake Firebase key server and a signed token stand in for Google.
// 3 ads = 1 credit, 1 credit = one analysis (open for a while) or one scanner run. Run: node tests/credits.test.js
const assert = require('assert'), http = require('http'), crypto = require('crypto'), fs = require('fs'), os = require('os'), path = require('path'), { spawn } = require('child_process');
const DAY = 864e5, PROJECT = 'test-project', PORT = 19000 + Math.floor(Math.random() * 1000), CERT_PORT = PORT + 1000;
const { publicKey, privateKey } = crypto.generateKeyPairSync('rsa', { modulusLength: 2048 });
const b64 = (o) => Buffer.from(JSON.stringify(o)).toString('base64url');
const idToken = (uid, email) => { const now = Math.floor(Date.now() / 1000), h = b64({ alg: 'RS256', kid: 'k1' }), p = b64({ aud: PROJECT, iss: 'https://securetoken.google.com/' + PROJECT, sub: uid, email, email_verified: true, iat: now - 5, exp: now + 3600 }); return h + '.' + p + '.' + crypto.createSign('RSA-SHA256').update(h + '.' + p).sign(privateKey).toString('base64url'); };
let fails = 0; const ok = async (n, f) => { try { await f(); console.log('ok  ', n); } catch (e) { fails++; console.log('FAIL', n, '-', e.message); } };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

(async () => {
  const certs = http.createServer((_q, r) => { r.setHeader('content-type', 'application/json'); r.end(JSON.stringify({ keys: [{ ...publicKey.export({ format: 'jwk' }), kid: 'k1', alg: 'RS256', use: 'sig' }] })); }).listen(CERT_PORT);
  // one person whose trial ended long ago (the person credits are for) is put in the database before the server starts
  const dbFile = path.join(os.tmpdir(), 'cred-' + Date.now() + '.json');
  const old = Date.now() - 30 * DAY;
  fs.writeFileSync(dbFile, JSON.stringify({ people: { pidX: { trialEnd: old, paidUntil: 0, created: old - 3 * DAY, email: 'ended@x.com', uid: 'uidX' }, pidY: { trialEnd: old, paidUntil: 0, created: old - 3 * DAY, email: 'ended2@x.com', uid: 'uidY' } }, emails: { 'ended@x.com': 'pidX', 'ended2@x.com': 'pidY' } }));
  const srv = spawn('node', ['worker/src/server/server.js'], { env: { ...process.env, PORT: String(PORT), DB_FILE: dbFile, FIREBASE_PROJECT_ID: PROJECT, FIREBASE_JWK_URL: `http://127.0.0.1:${CERT_PORT}/`, TRIALS_PER_IP_DAY: '99',
    CREDIT_AD_MIN_SECONDS: '1', CREDIT_AD_COOLDOWN_SECONDS: '1', CREDIT_MAX_ADS_PER_DAY: '4', CREDIT_ALLOW_SIM: '1', CREDIT_UNLOCK_MINUTES: '30' }, stdio: ['ignore', 'pipe', 'pipe'] });
  for (let i = 0; i < 60; i++) { try { await fetch(`http://127.0.0.1:${PORT}/health`); break; } catch { if (i === 59) throw new Error('server start timeout'); await sleep(150); } }
  const call = async (path, body, tok) => { const r = await fetch(`http://127.0.0.1:${PORT}${path}`, { method: 'POST', headers: { 'content-type': 'application/json', ...(tok ? { authorization: 'Bearer ' + tok } : {}) }, body: JSON.stringify(body || {}) }); return { status: r.status, j: await r.json() }; };
  const login = async (uid, email, dev) => (await call('/register', { idToken: idToken(uid, email), deviceId: dev, kind: 'mobile', fresh: true })).j.token;
  const ended = await login('uidX', 'ended@x.com', 'device-ended-1');
  const ended2 = await login('uidY', 'ended2@x.com', 'device-ended-2'); // second person with a finished trial, never gets a credit
  const fresh = await login('uidF', 'fresh@x.com', 'device-fresh-1'); // a new account: running trial = premium access
  // one full ad: start, wait out the minimum watch time, complete
  const watch = async (tok, wait = 1100) => { const s = await call('/credits/ad/start', { provider: 'sim' }, tok); if (s.status !== 200) return { s }; await sleep(wait); return { s, c: await call('/credits/ad/complete', { nonce: s.j.nonce }, tok) }; };

  await ok('a person with a finished trial starts with 0 credits and 0/3 ads', async () => { const r = await call('/credits/get', {}, ended); assert.equal(r.status, 200); assert.equal(r.j.balance, 0); assert.equal(r.j.progress, 0); assert.equal(r.j.perCredit, 3); });
  await ok('credits need a login', async () => { const r = await call('/credits/get', {}); assert.equal(r.status, 401); });
  await ok('spending with 0 credits is refused (402, code no_credit)', async () => { const r = await call('/credits/spend', { kind: 'scanner' }, ended); assert.equal(r.status, 402); assert.equal(r.j.code, 'no_credit'); });
  await ok('a person with a running trial / paid plan does not need ads (refused) and is never charged', async () => {
    const r = await call('/credits/ad/start', { provider: 'sim' }, fresh); assert.equal(r.status, 400); assert.equal(r.j.code, 'premium');
    const s = await call('/credits/spend', { kind: 'analysis', key: 'ict|frxEURUSD' }, fresh); assert.equal(s.status, 200); assert.equal(s.j.charged, false);
  });
  await ok('a made-up ad type is refused', async () => { const r = await call('/credits/ad/start', { provider: 'magic' }, ended); assert.equal(r.status, 400); });
  await ok('completing without starting is refused', async () => { const r = await call('/credits/ad/complete', { nonce: 'abc' }, ended); assert.equal(r.status, 400); assert.equal(r.j.code, 'bad_nonce'); });
  await ok('an ad closed too early is not counted, and its code is spent', async () => {
    const s = await call('/credits/ad/start', { provider: 'sim' }, ended); assert.equal(s.status, 200);
    const c = await call('/credits/ad/complete', { nonce: s.j.nonce }, ended); assert.equal(c.status, 400); assert.equal(c.j.code, 'too_fast');
    const again = await call('/credits/ad/complete', { nonce: s.j.nonce }, ended); assert.equal(again.j.code, 'bad_nonce');
    assert.equal((await call('/credits/get', {}, ended)).j.progress, 0);
  });
  await ok('two ads give 2/3 and no credit yet', async () => {
    await sleep(1100);
    const a = await watch(ended); assert.equal(a.c.status, 200); assert.equal(a.c.j.progress, 1); assert.equal(a.c.j.granted, false);
    await sleep(1100); const b = await watch(ended); assert.equal(b.c.j.progress, 2); assert.equal(b.c.j.balance, 0);
  });
  await ok('a second ad right after the first waits for the pause', async () => {
    const s = await call('/credits/ad/start', { provider: 'sim' }, ended); assert.equal(s.status, 429); assert.equal(s.j.code, 'cooldown');
  });
  await ok('the third ad turns into 1 credit and the progress starts again at 0', async () => {
    await sleep(1100); const c = await watch(ended); assert.equal(c.c.status, 200); assert.equal(c.c.j.granted, true); assert.equal(c.c.j.balance, 1); assert.equal(c.c.j.progress, 0);
  });
  await ok('another person cannot use this person\'s ad code', async () => {
    await sleep(1100);
    const s = await call('/credits/ad/start', { provider: 'sim' }, ended); assert.equal(s.status, 200);
    await sleep(1100); const steal = await call('/credits/ad/complete', { nonce: s.j.nonce }, fresh); assert.equal(steal.status, 400);
    const real = await call('/credits/ad/complete', { nonce: s.j.nonce }, ended); assert.equal(real.status, 200); assert.equal(real.j.progress, 1); // the owner can still finish it
  });
  await ok('no analysis without a credit... the 1 credit buys ONE analysis and it is remembered for the session', async () => {
    const r = await call('/credits/spend', { kind: 'analysis', key: 'ict|frxEURUSD' }, ended); assert.equal(r.status, 200); assert.equal(r.j.charged, true); assert.equal(r.j.balance, 0);
    assert.ok(r.j.unlocks['ict|frxEURUSD'] > r.j.now);
    const again = await call('/credits/spend', { kind: 'analysis', key: 'ict|frxEURUSD' }, ended); assert.equal(again.j.charged, false); assert.equal(again.j.balance, 0); // same method + pair: free to reopen
  });
  await ok('a different pair or method needs a new credit', async () => {
    const r = await call('/credits/spend', { kind: 'analysis', key: 'smc|frxEURUSD' }, ended); assert.equal(r.status, 402);
    const s = await call('/credits/spend', { kind: 'scanner' }, ended); assert.equal(s.status, 402);
  });
  await ok('the AI proxy opens for a person with an open credit analysis (and stays shut for one without)', async () => {
    const withUnlock = await call('/gemini/test-model', { contents: [] }, ended); assert.notEqual(withUnlock.status, 402, 'open analysis should pass the entitlement check');
    const without = await call('/gemini/test-model', { contents: [] }, ended2); assert.equal(without.status, 402, 'no open analysis, no AI');
  });
  await ok('daily ad limit (4 in this test): 4 ads are done today, so the next one is refused', async () => {
    await sleep(1100); const f = await call('/credits/ad/start', { provider: 'sim' }, ended); assert.equal(f.status, 429); assert.equal(f.j.code, 'daily_limit');
    assert.equal((await call('/credits/get', {}, ended)).j.adsLeftToday, 0);
  });

  srv.kill(); certs.close();
  if (fails) { console.log(fails + ' FAILED'); process.exit(1); }
  console.log('credits test passed'); process.exit(0);
})().catch((e) => { console.log('FAIL', e.message); process.exit(1); });
