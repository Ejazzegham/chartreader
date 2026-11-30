// Copies ALL data out of a running PoiReader Worker into a local folder (one time).
//   node scripts/export-data.js <worker url> <IMPORT_SECRET> <output folder>
// The folder has the same layout import-data.js reads, so then run:
//   node scripts/import-data.js <output folder> <NEW worker url> <NEW IMPORT_SECRET>
// The OLD Worker must be running the hub.js that contains /__export and have the IMPORT_SECRET secret set.
const fs = require('fs'), path = require('path');
const [url, secret, out] = process.argv.slice(2);
if (!url || !secret || !out) { console.log('usage: node scripts/export-data.js <worker url> <IMPORT_SECRET> <output folder>'); process.exit(1); }
const base = url.replace(/\/$/, '') + '/__export', h = { 'x-import-secret': secret };
(async () => {
  const r = await fetch(base, { headers: h });
  if (!r.ok) { console.log('The Worker refused (' + r.status + '). Deploy the new hub.js to it and check the IMPORT_SECRET.'); process.exit(1); }
  const { keys } = await r.json();
  if (!keys.includes('db.json')) { console.log('db.json not found on that Worker: nothing to copy.'); process.exit(1); }
  let n = 0, bytes = 0;
  for (const k of keys) {
    const rel = k.replace(/\\/g, '/');
    if (rel.split('/').includes('..') || path.isAbsolute(rel)) { console.log('skipped unsafe name: ' + k); continue; }
    const f = await fetch(base + '?key=' + encodeURIComponent(k), { headers: h });
    if (!f.ok) { console.log('could not read ' + k + ' (' + f.status + ')'); process.exit(1); }
    const buf = Buffer.from(await f.arrayBuffer()), dest = path.join(out, rel);
    fs.mkdirSync(path.dirname(dest), { recursive: true }); fs.writeFileSync(dest, buf); n++; bytes += buf.length;
  }
  console.log(`done: ${n} files (${(bytes / 1048576).toFixed(1)} MB) saved in ${out}`);
})().catch((e) => { console.log(e.message); process.exit(1); });
