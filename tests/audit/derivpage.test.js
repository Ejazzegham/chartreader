// Tests for worker/scripts/deriv-download.html (the browser page). Its CORE section is extracted from the HTML and run here in Node against a fake Deriv server.
// Run:  node tests/audit/derivpage.test.js
const fs = require('fs'), path = require('path'), zlib = require('zlib');
let fails = 0; const ok = (c, m) => { if (!c) { fails++; console.log('FAIL', m); } else console.log('PASS', m); };
const html = fs.readFileSync(path.join(__dirname, '../../worker/scripts/deriv-download.html'), 'utf8');
const a = html.indexOf('// ==== CORE'), b = html.indexOf('// ==== END CORE ====');
ok(a > 0 && b > a, 'the page has a CORE section to test');
const core = html.slice(a, b);
const load = (WS, CS) => new Function('WebSocket', 'CompressionStream', core + '\nreturn { client, download, listSymbols, toCsv, makeZip, crc32 };')(WS, CS);

// ---- fake Deriv server (same behaviour as in downloaders.test.js)
const NOW = Date.UTC(2026, 11, 4, 12, 30, 0) / 1000, GRAN = 3600, last = Math.floor(NOW / GRAN) * GRAN, ALL = Array.from({ length: 12000 }, (_, i) => last - (11999 - i) * GRAN);
const reply = (m) => {
  if (m.active_symbols) return { active_symbols: [{ market: 'indices', submarket: 'asia_oceania', symbol: 'OTC_N225', display_name: 'Japan 225' }, { market: 'forex', submarket: 'major_pairs', symbol: 'frxEURUSD', display_name: 'EUR/USD' }, { market: 'synthetic_index', submarket: 'random_index', symbol: 'R_100', display_name: 'Volatility 100 Index' }] };
  if (m.ticks_history === 'BAD') return { error: { code: 'InvalidSymbol', message: 'Symbol BAD is invalid' } };
  const endT = m.end === 'latest' ? Infinity : m.end;
  return { candles: ALL.filter((t) => t <= endT).slice(-m.count).map((t) => ({ epoch: t, open: 1.5, high: 1.6, low: 1.4, close: 1.55 })) };
};
const mk = (failOpen) => { const urls = []; class WS { constructor(u) { urls.push(u); const n = urls.length - 1; setTimeout(() => { if (failOpen && failOpen(n)) this.onclose && this.onclose(); else this.onopen && this.onopen(); }, 0); } send(s) { const m = JSON.parse(s); setTimeout(() => this.onmessage && this.onmessage({ data: JSON.stringify({ ...reply(m), req_id: m.req_id }) }), 0); } close() {} } return { WS, urls }; };

// ---- independent ZIP reader (does not use the page's code)
function readZip(u8) {
  const dv = new DataView(u8.buffer, u8.byteOffset, u8.byteLength); let e = u8.length - 22; while (e >= 0 && dv.getUint32(e, true) !== 0x06054b50) e--;
  if (e < 0) throw new Error('no end-of-central-directory record'); const n = dv.getUint16(e + 10, true); let p = dv.getUint32(e + 16, true); const out = {};
  for (let i = 0; i < n; i++) {
    if (dv.getUint32(p, true) !== 0x02014b50) throw new Error('bad central header'); const method = dv.getUint16(p + 10, true), crc = dv.getUint32(p + 16, true), cs = dv.getUint32(p + 20, true), us = dv.getUint32(p + 24, true), nl = dv.getUint16(p + 28, true), el = dv.getUint16(p + 30, true), cl = dv.getUint16(p + 32, true), off = dv.getUint32(p + 42, true);
    const name = Buffer.from(u8.subarray(p + 46, p + 46 + nl)).toString('utf8'); if (dv.getUint32(off, true) !== 0x04034b50) throw new Error('bad local header'); const lnl = dv.getUint16(off + 26, true), lel = dv.getUint16(off + 28, true), start = off + 30 + lnl + lel;
    let raw = Buffer.from(u8.subarray(start, start + cs)); if (method === 8) raw = zlib.inflateRawSync(raw); else if (method !== 0) throw new Error('method ' + method);
    out[name] = { data: raw, crc, us, method }; p += 46 + nl + el + cl; if (raw.length !== us) throw new Error('size mismatch for ' + name);
  } return out;
}

(async () => {
  try {
    let L = load(mk().WS, undefined);
    ok(true, 'the core code loads without a browser');
    let t = mk(); L = load(t.WS); let cl = L.client(t.WS); let rows = await L.download(cl, 'R_100', GRAN, 20, NOW); cl.close();
    ok(rows.length === 11999 && rows[0][0] === ALL[0] && rows[rows.length - 1][0] === last - GRAN, `downloads the whole history and drops the forming candle (got ${rows.length})`);
    ok(rows.every((r, i) => i === 0 || r[0] - rows[i - 1][0] === GRAN), 'no gaps and no duplicates between pages');
    t = mk((n) => n < 2); cl = L.client(t.WS); rows = await L.download(cl, 'R_100', GRAN, 3, NOW); cl.close();
    ok(rows.length > 2000 && t.urls.length === 3 && t.urls[2].includes('binaryws'), 'refused endpoints are skipped one by one in the browser client too');
    let err = ''; t = mk(); cl = L.client(t.WS); try { await L.download(cl, 'BAD', GRAN, 3, NOW); } catch (e) { err = e.message; } cl.close(); ok(err.includes('Deriv says') && err.includes('InvalidSymbol'), 'a Deriv error is shown as Deriv said it');
    err = ''; t = mk(() => true); cl = L.client(t.WS); try { await L.download(cl, 'R_100', GRAN, 3, NOW); } catch (e) { err = e.message; } cl.close(); ok(err.startsWith('Could not reach Deriv'), 'an unreachable Deriv gives a clear message');
    let stopped = 0; t = mk(); cl = L.client(t.WS); rows = await L.download(cl, 'R_100', GRAN, 20, NOW, () => stopped++ >= 1); cl.close(); ok(rows.length > 0 && rows.length < 11999, 'the Stop button ends the download early and keeps what was already received');
    t = mk(); cl = L.client(t.WS); const idx = (await L.listSymbols(cl)).filter((s) => /indic/i.test(s.market + ' ' + s.sub)); cl.close(); ok(idx.length === 1 && idx[0].symbol === 'OTC_N225', 'finds the Deriv indices in the symbol list');

    // ---- ZIP
    const big = L.toCsv(ALL.slice(0, 3000).map((x) => [x, 1.5, 1.6, 1.4, 1.55])), files = [{ name: 'R_100_h1.csv', text: big }, { name: 'tiny.csv', text: 'a' }, { name: 'ünï_h1.csv', text: 'time,open\n1,2\n' }];
    for (const [label, CS] of [['compressed (deflate)', global.CompressionStream], ['stored (browser without CompressionStream)', undefined]]) {
      const Lz = load(mk().WS, CS), zip = await Lz.makeZip(files); let r; try { r = readZip(zip); } catch (e) { ok(false, `${label}: zip unreadable: ${e.message}`); continue; }
      ok(Object.keys(r).length === 3 && files.every((f) => r[f.name] && r[f.name].data.toString('utf8') === f.text), `${label}: a separate ZIP reader gets back all 3 files byte for byte (including a non-ASCII name)`);
      ok(files.every((f) => r[f.name].crc === (zlib.crc32 ? zlib.crc32(Buffer.from(f.text)) : r[f.name].crc)) && Lz.crc32(new TextEncoder().encode('123456789')) === 0xcbf43926, `${label}: CRC-32 is correct (check value of "123456789" = cbf43926)`);
      if (CS) ok(r['R_100_h1.csv'].method === 8 && zip.length < big.length / 3, `${label}: the big file is really compressed (${(zip.length / 1024).toFixed(0)} KB zip for ${(big.length / 1024).toFixed(0)} KB of text)`);
      else ok(Object.values(r).every((x) => x.method === 0), `${label}: all files stored without compression`);
      if (label.startsWith('compressed')) fs.writeFileSync(path.join(require('os').tmpdir(), 'deriv_page_test.zip'), zip);
    }
  } catch (e) { ok(false, 'test threw: ' + e.stack); }

  // ---- the pre-filled list must equal the website's own Deriv list
  const mkts = fs.readFileSync(path.join(__dirname, '../../src/markets.ts'), 'utf8'), line = mkts.split('\n').find((l) => /\.\.\.S\('deriv'/.test(l)), site = [...line.matchAll(/\['([A-Za-z0-9_]+)', '/g)].map((m) => m[1]);
  const prefilled = html.match(/<textarea id="syms">([^<]*)<\/textarea>/)[1].split(/[\s,;]+/).filter(Boolean);
  ok(site.length >= 40 && prefilled.length === site.length && site.every((s) => prefilled.includes(s)), `the pre-filled symbols are exactly the ${site.length} Deriv symbols of the website`);
  console.log(fails ? fails + ' FAILED' : 'all deriv page tests passed'); process.exit(fails ? 1 : 0);
})();
