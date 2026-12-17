// Learning + Articles on the real Worker runtime (workerd): upload a picture, publish a lesson, read it back through the cache layer.
// Run: sh test/run-cms.sh   (starts the Worker on port 8799, fakes Google's login keys)
const crypto = require('crypto'), http = require('http'), assert = require('assert');
const FX = require('../../tests/fixtures/cms_images.json');
const { publicKey, privateKey } = crypto.generateKeyPairSync('rsa', { modulusLength: 2048 });
const jwk = { ...publicKey.export({ format: 'jwk' }), kid: 'k1', alg: 'RS256', use: 'sig' };
http.createServer((q, r) => { r.setHeader('content-type', 'application/json'); r.end(JSON.stringify({ keys: [jwk] })); }).listen(9911);
const b = (o) => Buffer.from(JSON.stringify(o)).toString('base64url');
const token = (email, sub) => { const now = Math.floor(Date.now() / 1000), h = b({ alg: 'RS256', kid: 'k1', typ: 'JWT' }), p = b({ aud: 'poireader', iss: 'https://securetoken.google.com/poireader', sub, email, email_verified: true, iat: now - 5, exp: now + 3600 }); return h + '.' + p + '.' + crypto.createSign('RSA-SHA256').update(h + '.' + p).sign(privateKey).toString('base64url'); };
const U = 'http://localhost:8799';
const J = async (p, body, tok) => { const r = await fetch(U + p, { method: 'POST', headers: { 'content-type': 'application/json', authorization: 'Bearer ' + tok }, body: JSON.stringify(body) }); return { s: r.status, j: await r.json() }; };
let fails = 0; const ok = async (n, f) => { try { await f(); console.log('ok  ', n); } catch (e) { fails++; console.log('FAIL', n, '-', e.message); } };
(async () => {
  const reg = await (await fetch(U + '/register', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ idToken: token('bahutechnology@gmail.com', 'uid-admin-1'), deviceId: 'device-admin-12345', kind: 'web', fresh: true }) })).json();
  const T = reg.token; assert.ok(T && reg.admin, 'admin login');
  let img, jpg;
  await ok('upload a picture (raw bytes) in workerd', async () => {
    const r = await fetch(U + '/admin/cms/upload', { method: 'POST', headers: { authorization: 'Bearer ' + T, 'content-type': 'application/octet-stream' }, body: Buffer.from(FX.png[0], 'base64') }); const j = await r.json();
    assert.equal(r.status, 200, JSON.stringify(j)); assert.deepEqual([j.image.w, j.image.h], [120, 80]); img = j.image.id;
    const r2 = await fetch(U + '/admin/cms/upload', { method: 'POST', headers: { authorization: 'Bearer ' + T }, body: Buffer.from(FX.jpg[0], 'base64') }); jpg = (await r2.json()).image.id; assert.equal(r2.status, 200);
  });
  await ok('a file that is not a picture is refused; no login is refused', async () => {
    const r = await fetch(U + '/admin/cms/upload', { method: 'POST', headers: { authorization: 'Bearer ' + T }, body: Buffer.from('<svg onload=alert(1)></svg> padding padding') }); assert.equal(r.status, 415);
    const r2 = await fetch(U + '/admin/cms/upload', { method: 'POST', body: Buffer.from(FX.png[0], 'base64') }); assert.equal(r2.status, 401);
  });
  const text = Array.from({ length: 60 }, (_, i) => 'word' + i).join(' ');
  await ok('save + publish a lesson with a picture and a gallery', async () => {
    const r = await J('/admin/cms/save', { kind: 'learn', item: { title: 'Worker runtime lesson', summary: 'Checks that the content manager works inside Cloudflare.', status: 'published', cover: { img: jpg, alt: 'c' }, blocks: [{ type: 'p', text: text }, { type: 'image', img, caption: 'one' }, { type: 'gallery', imgs: [{ img }, { img: jpg }] }] } }, T);
    assert.equal(r.s, 200, JSON.stringify(r.j)); assert.equal(r.j.item.slug, 'worker-runtime-lesson');
  });
  await ok('the public list and page are readable without login (twice: second one may come from the cache)', async () => {
    for (let i = 0; i < 2; i++) { const r = await fetch(U + '/public/cms/learn'); const j = await r.json(); assert.equal(r.status, 200); assert.equal(j.items.length, 1); assert.match(r.headers.get('cache-control'), /public/); }
    const p = await (await fetch(U + '/public/cms/learn/worker-runtime-lesson')).json(); assert.equal(p.item.blocks[1].w, 120);
  });
  await ok('the picture is served with the right type, cache header and bytes; a repeat uses the cache; 404 for a bad id', async () => {
    for (let i = 0; i < 2; i++) { const r = await fetch(U + '/cms/img/' + img); assert.equal(r.status, 200); assert.equal(r.headers.get('content-type'), 'image/png'); assert.match(r.headers.get('cache-control'), /immutable/); assert.ok(Buffer.from(await r.arrayBuffer()).equals(Buffer.from(FX.png[0], 'base64'))); }
    assert.equal((await fetch(U + '/cms/img/' + 'a'.repeat(32))).status, 404);
  });
  await ok('articles and unpublish work', async () => {
    const a = await J('/admin/cms/save', { kind: 'articles', item: { title: 'An article', summary: 'A short article about markets and how to study them.', status: 'published', blocks: [{ type: 'p', text }] } }, T); assert.equal(a.s, 200);
    assert.equal((await (await fetch(U + '/public/cms/articles')).json()).items.length, 1);
    assert.equal((await J('/admin/cms/delete', { id: a.j.item.id }, T)).s, 200);
  });
  console.log(fails ? fails + ' FAILED' : 'cms worker test passed'); process.exit(fails ? 1 : 0);
})().catch((e) => { console.log('FAIL', e.stack || e.message); process.exit(1); });
