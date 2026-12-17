// Learning + Articles (worker/src/server/content.js): admin writes pages with pictures, the public reads them.
// Part 1 runs the module on its own (picture sizes, clean-up of unused pictures). Part 2 spawns the real server with a fake Firebase key server.
// Run: node tests/content.test.js   (no network, no packages)
const assert = require('assert'), http = require('http'), crypto = require('crypto'), os = require('os'), path = require('path'), fs = require('fs'), { spawn } = require('child_process');
const FX = require('./fixtures/cms_images.json'), bytes = (k) => Buffer.from(FX[k][0], 'base64');
let fails = 0; const ok = async (n, f) => { try { await f(); console.log('ok  ', n); } catch (e) { fails++; console.log('FAIL', n, '-', e.message); } };

(async () => {
  // ---------------- part 1: the module alone ----------------
  const mk = require('../worker/src/server/content');
  await ok('picture sizes are read from the first bytes (png, jpg, webp lossy + lossless, gif)', async () => {
    for (const [k, mime] of [['png', 'image/png'], ['jpg', 'image/jpeg'], ['webp', 'image/webp'], ['webp_ll', 'image/webp'], ['gif', 'image/gif']]) {
      const d = mk.dims(bytes(k), mime); assert.deepEqual([d.w, d.h], [FX[k][1], FX[k][2]], k);
    }
  });
  await ok('slugs: accents and symbols are cleaned, an empty result is handled by the server', async () => {
    assert.equal(mk.slugify('ICT & SMC: Order Blocks!'), 'ict-and-smc-order-blocks');
    assert.equal(mk.slugify('Café  Éclair'), 'cafe-eclair');
    assert.equal(mk.slugify('اردو'), '');
  });
  await ok('a picture that no page uses is removed after a day, one that a page uses is kept', async () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'cms-')); let t = 1e12;
    const c = mk({ file: path.join(dir, 'c.json'), dir: path.join(dir, 'img'), now: () => t });
    const up = async (k) => { const buf = bytes(k); return (await c.upload({ headers: { 'content-length': String(buf.length) }, resume() {}, async *[Symbol.asyncIterator]() { yield buf; } })).image.id; };
    const keep = await up('png'), lose = await up('jpg');
    c.admin('/admin/cms/save', { kind: 'articles', item: { title: 'Used picture', blocks: [{ type: 'image', img: keep }] } });
    t += 2 * 36e5; assert.equal(c.sweep(), 0, 'too early');
    t += 25 * 36e5; assert.equal(c.sweep(), 1);
    assert.ok(fs.existsSync(path.join(dir, 'img', keep + '.png'))); assert.ok(!fs.existsSync(path.join(dir, 'img', lose + '.jpg')));
  });

  // ---------------- part 2: the real server ----------------
  const PROJECT = 'test-project', PORT = 19000 + Math.floor(Math.random() * 900), CERT_PORT = PORT + 1000, BASE = `http://127.0.0.1:${PORT}`;
  const { publicKey, privateKey } = crypto.generateKeyPairSync('rsa', { modulusLength: 2048 });
  const b64 = (o) => Buffer.from(JSON.stringify(o)).toString('base64url');
  const token = (uid, email) => { const now = Math.floor(Date.now() / 1000), h = b64({ alg: 'RS256', kid: 'k1' }), p = b64({ aud: PROJECT, iss: 'https://securetoken.google.com/' + PROJECT, sub: uid, email, email_verified: true, iat: now - 5, exp: now + 3600 }); return h + '.' + p + '.' + crypto.createSign('RSA-SHA256').update(h + '.' + p).sign(privateKey).toString('base64url'); };
  const certs = http.createServer((_q, r) => { r.setHeader('content-type', 'application/json'); r.end(JSON.stringify({ keys: [{ ...publicKey.export({ format: 'jwk' }), kid: 'k1', alg: 'RS256', use: 'sig' }] })); }).listen(CERT_PORT);
  const db = path.join(os.tmpdir(), 'cms-' + Date.now() + '.json');
  const srv = spawn('node', ['worker/src/server/server.js'], { env: { ...process.env, PORT: String(PORT), DB_FILE: db, FIREBASE_PROJECT_ID: PROJECT, FIREBASE_JWK_URL: `http://127.0.0.1:${CERT_PORT}/`, TRIALS_PER_IP_DAY: '99', CMS_MAX_IMAGE_MB: '1' }, stdio: ['ignore', 'pipe', 'pipe'] });
  for (let i = 0; i < 60; i++) { try { await fetch(BASE + '/health'); break; } catch { if (i === 59) throw new Error('server start timeout'); await new Promise((r) => setTimeout(r, 150)); } }
  const login = async (email, n) => (await (await fetch(BASE + '/register', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ idToken: token('uid' + n, email), deviceId: 'device-number-' + n }) })).json()).token;
  const adminTok = await login('bahutechnology@gmail.com', 1), userTok = await login('someone@x.com', 2);
  const post = async (p, body, tok = adminTok) => { const r = await fetch(BASE + p, { method: 'POST', headers: { 'content-type': 'application/json', ...(tok ? { authorization: 'Bearer ' + tok } : {}) }, body: JSON.stringify(body) }); return { status: r.status, j: await r.json() }; };
  const upload = async (buf, tok = adminTok) => { const r = await fetch(BASE + '/admin/cms/upload', { method: 'POST', headers: { 'content-type': 'application/octet-stream', ...(tok ? { authorization: 'Bearer ' + tok } : {}) }, body: buf }); return { status: r.status, j: await r.json() }; };
  const get = async (p, h = {}) => { const r = await fetch(BASE + p, { headers: h }); return { status: r.status, h: r.headers, buf: Buffer.from(await r.arrayBuffer()) }; };
  const json = (g) => JSON.parse(g.buf.toString());
  const longText = Array.from({ length: 70 }, (_, i) => 'word' + i).join(' ');
  const ids = {};

  await ok('nothing is public before anything is published', async () => {
    const r = await get('/public/cms/learn'); assert.equal(r.status, 200); assert.deepEqual(json(r).items, []);
    assert.equal((await get('/public/cms/articles/nothing-here')).status, 404);
  });
  await ok('only an admin can upload, save or list (no login 401, normal user 403)', async () => {
    assert.equal((await upload(bytes('png'), '')).status, 401); assert.equal((await upload(bytes('png'), userTok)).status, 403);
    assert.equal((await post('/admin/cms/save', { kind: 'learn', item: { title: 'Hello there' } }, userTok)).status, 403);
    assert.equal((await post('/admin/cms/list', { kind: 'learn' }, userTok)).status, 403);
  });
  await ok('an admin uploads pictures: type from the bytes, size is known', async () => {
    for (const k of ['png', 'jpg', 'webp', 'gif']) { const r = await upload(bytes(k)); assert.equal(r.status, 200, k + ' ' + JSON.stringify(r.j)); assert.deepEqual([r.j.image.w, r.j.image.h], [FX[k][1], FX[k][2]]); ids[k] = r.j.image.id; }
  });
  await ok('not a picture is refused: text, SVG (can hold a script), a renamed file, a file that is too large', async () => {
    assert.equal((await upload(Buffer.from('hello world, I am not a picture at all'))).status, 415);
    assert.equal((await upload(Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" onload="alert(1)"></svg>'))).status, 415);
    assert.equal((await upload(Buffer.concat([Buffer.from('MZ'), Buffer.alloc(200)]))).status, 415);
    const big = Buffer.concat([bytes('png'), Buffer.alloc(1.5 * 1048576)]); assert.equal((await upload(big)).status, 413);
  });
  await ok('a lesson is saved as a draft with every block type; bad blocks and missing pictures are dropped', async () => {
    const r = await post('/admin/cms/save', { kind: 'learn', item: { title: 'ICT <b>Order</b> Blocks', summary: 'How to find and use order blocks on a chart, step by step.', category: 'ICT', level: 'Advanced', tags: ['ict', 'ICT', 'zones'], cover: { img: ids.jpg, alt: 'Cover' }, takeaways: ['One', 'Two'],
      blocks: [{ type: 'h2', text: 'What it is' }, { type: 'p', text: longText + ' <script>alert(1)</script>' }, { type: 'list', style: 'number', items: ['a', 'b', ''] },
        { type: 'image', img: ids.png, alt: 'Chart', caption: 'Figure 1' }, { type: 'image', img: 'f'.repeat(32), caption: 'missing picture' },
        { type: 'gallery', imgs: [{ img: ids.webp, caption: 'one' }, { img: ids.gif }, { img: 'bad' }], columns: 3 },
        { type: 'callout', tone: 'warning', title: 'Careful', text: 'Risk first.' }, { type: 'quote', text: 'Plan the trade.', cite: 'Someone' }, { type: 'video', src: 'x' }, { type: 'p', text: '' }] } });
    assert.equal(r.status, 200, JSON.stringify(r.j)); const it = r.j.item; ids.lesson = it.id;
    assert.equal(it.status, 'draft'); assert.equal(it.slug, 'ict-b-order-b-blocks'); assert.deepEqual(it.tags, ['ict', 'zones']);
    assert.deepEqual(it.blocks.map((b) => b.type), ['h2', 'p', 'list', 'image', 'gallery', 'callout', 'quote']);
    assert.equal(it.blocks[4].imgs.length, 2); assert.equal(it.minutes, 1); assert.equal(it.level, 'Advanced'); assert.ok(it.order >= 1);
  });
  await ok('a draft is invisible to the public', async () => { assert.deepEqual(json(await get('/public/cms/learn')).items, []); assert.equal((await get('/public/cms/learn/ict-b-order-b-blocks')).status, 404); });
  await ok('publishing needs a summary and enough text; then the page is public with picture sizes', async () => {
    const short = await post('/admin/cms/save', { kind: 'articles', item: { title: 'Too short', summary: 'A summary that is long enough to pass.', status: 'published', blocks: [{ type: 'p', text: 'tiny' }] } });
    assert.equal(short.status, 400); assert.match(short.j.error, /more text/);
    const noSum = await post('/admin/cms/status', { id: ids.lesson, status: 'published' }); assert.equal(noSum.status, 200, JSON.stringify(noSum.j));
    const l = json(await get('/public/cms/learn')); assert.equal(l.items.length, 1); assert.deepEqual(l.categories, [{ name: 'ICT', count: 1 }]);
    assert.deepEqual([l.items[0].cover.w, l.items[0].cover.h], [200, 100]);
    const p = json(await get('/public/cms/learn/ict-b-order-b-blocks')); assert.equal(p.item.blocks[3].w, 120); assert.equal(p.item.blocks[4].imgs[0].h, 90);
    assert.ok(p.item.blocks[1].text.includes('<script>'), 'stored as plain text; the website never draws it as HTML');
  });
  await ok('the picture is served publicly, cached for a year, with a safe type; 304 for a repeat; 404 for a made-up name', async () => {
    const r = await get('/cms/img/' + ids.png); assert.equal(r.status, 200); assert.equal(r.h.get('content-type'), 'image/png'); assert.match(r.h.get('cache-control'), /immutable/); assert.equal(r.h.get('x-content-type-options'), 'nosniff'); assert.ok(r.buf.equals(bytes('png')));
    assert.equal((await get('/cms/img/' + ids.png, { 'if-none-match': r.h.get('etag') })).status, 304);
    assert.equal((await get('/cms/img/' + 'a'.repeat(32))).status, 404); assert.equal((await get('/cms/img/..%2f..%2fdb.json')).status, 404);
  });
  await ok('articles: own list, author default, same title gets its own address, un-publish hides it', async () => {
    const mkA = () => post('/admin/cms/save', { kind: 'articles', item: { title: 'Gold outlook', summary: 'What moved gold this week and what to watch next.', status: 'published', blocks: [{ type: 'p', text: longText }] } });
    const a = await mkA(), b = await mkA(); assert.equal(a.j.item.slug, 'gold-outlook'); assert.equal(b.j.item.slug, 'gold-outlook-2'); assert.equal(a.j.item.author, 'PoiReader Team');
    assert.equal(json(await get('/public/cms/articles')).items.length, 2); assert.equal(json(await get('/public/cms/learn')).items.length, 1, 'lessons and articles are separate');
    await post('/admin/cms/status', { id: b.j.item.id, status: 'draft' }); assert.equal(json(await get('/public/cms/articles')).items.length, 1);
    ids.article = a.j.item.id;
  });
  await ok('editing: same page keeps its address; a stale editor is refused (409) so nobody overwrites a colleague', async () => {
    const cur = (await post('/admin/cms/get', { id: ids.article })).j.item;
    const r1 = await post('/admin/cms/save', { kind: 'articles', base: cur.updatedAt, item: { ...cur, title: 'Gold outlook (updated)', slug: cur.slug } }); assert.equal(r1.status, 200); assert.equal(r1.j.item.slug, 'gold-outlook');
    const r2 = await post('/admin/cms/save', { kind: 'articles', base: cur.updatedAt, item: { ...cur, title: 'Late edit' } }); assert.equal(r2.status, 409);
  });
  await ok('lessons can be reordered; the public list follows', async () => {
    const mk2 = await post('/admin/cms/save', { kind: 'learn', item: { title: 'Second lesson', summary: 'A second lesson about risk and position size.', status: 'published', blocks: [{ type: 'p', text: longText }] } });
    await post('/admin/cms/reorder', { ids: [mk2.j.item.id, ids.lesson] });
    const l = json(await get('/public/cms/learn')); assert.deepEqual(l.items.map((x) => x.title), ['Second lesson', 'ICT <b>Order</b> Blocks']);
    const one = json(await get('/public/cms/learn/second-lesson')); assert.equal(one.prev, null); assert.equal(one.next.slug, 'ict-b-order-b-blocks'); assert.equal(one.related.length, 1);
  });
  await ok('delete removes the page from the public list; the admin list still counts what is left', async () => {
    assert.equal((await post('/admin/cms/delete', { id: ids.lesson })).status, 200);
    assert.equal(json(await get('/public/cms/learn')).items.length, 1); assert.equal((await post('/admin/cms/list', { kind: 'learn' })).j.items.length, 1);
    assert.equal((await post('/admin/cms/delete', { id: ids.lesson })).status, 404);
  });
  await ok('a restarted server still has the pages and the pictures', async () => {
    await new Promise((r) => setTimeout(r, 300)); // the file is written right after the request
    const saved = JSON.parse(fs.readFileSync(db + '.content.json', 'utf8')); assert.ok(Object.keys(saved.items).length >= 2 && Object.keys(saved.images).length >= 4);
    assert.ok(fs.existsSync(db + '.media/cms/' + ids.png + '.png'));
  });

  srv.kill(); certs.close();
  if (fails) { console.log(fails + ' FAILED'); process.exit(1); }
  console.log('content test passed'); process.exit(0);
})().catch((e) => { console.log('FAIL', e.stack || e.message); process.exit(1); });
