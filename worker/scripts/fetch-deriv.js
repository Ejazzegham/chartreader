// Download long candle history straight from Deriv's public feed (the same one your website reads first): forex, Deriv indices, synthetic indices.
// No account, no API key. Needs Node 22+ (built-in WebSocket) and a network that can reach Deriv. If it cannot, the message says exactly why.
//
//   node worker/scripts/fetch-deriv.js list                     show every symbol Deriv offers (market, submarket, symbol, name)
//   node worker/scripts/fetch-deriv.js list indices             only those whose market/submarket contains "indices"
//   node worker/scripts/fetch-deriv.js frxEURUSD 3600 24 data\deriv_eurusd_h1.csv       symbol, candle length in seconds, months back, output file
//   node worker/scripts/fetch-deriv.js R_100 3600 12 data\r100_h1.csv
//
// Candle lengths Deriv serves: 60 120 180 300 600 900 1800 3600 7200 14400 28800 86400. The forming candle is not saved. Deriv candles carry no volume.
const fs = require('fs'), path = require('path');
const EPS = ['wss://api.derivws.com/trading/v1/options/ws/public', 'wss://ws.derivws.com/websockets/v3?app_id=1089', 'wss://ws.binaryws.com/websockets/v3?app_id=1089']; // same list as the website
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const pad = (n) => String(n).padStart(2, '0');
const stamp = (sec) => { const d = new Date(sec * 1000); return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())} ${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}:${pad(d.getUTCSeconds())}`; };

function client(WS = globalThis.WebSocket) {
  let ws = null, nid = 1, ep = 0; const pend = new Map(), why = [];
  const open = () => new Promise((res, rej) => {
    if (!WS) return rej(new Error('This Node version has no WebSocket. Install Node 22 or newer from nodejs.org.'));
    const url = EPS[ep % EPS.length]; let w, done = false;
    const fail = (m) => { if (done) return; done = true; clearTimeout(t); why.push(url + ': ' + m); rej(new Error(m)); };
    try { w = new WS(url); } catch (e) { return rej(e); }
    const t = setTimeout(() => { try { w.close(); } catch {} fail('no connection after 10 s'); }, 10000);
    w.onopen = () => { if (done) return; done = true; clearTimeout(t); ws = w; res(); };
    w.onmessage = (m) => { let d; try { d = JSON.parse(m.data); } catch { return; } const h = pend.get(d.req_id); if (h) { pend.delete(d.req_id); clearTimeout(h.t); h.res(d); } };
    w.onerror = () => {};
    w.onclose = () => { if (ws === w) ws = null; for (const h of pend.values()) { clearTimeout(h.t); h.rej(new Error('connection closed')); } pend.clear(); fail('connection closed or refused'); };
  });
  const send = (msg) => new Promise((res, rej) => { const id = nid++, t = setTimeout(() => { pend.delete(id); rej(new Error('no answer after 20 s')); }, 20000); pend.set(id, { res, rej, t }); ws.send(JSON.stringify({ ...msg, req_id: id })); });
  const ask = async (msg) => {
    let last;
    for (let k = 0; k < EPS.length * 2; k++) {
      try { if (!ws) await open(); return await send(msg); } catch (e) { last = e; ws = null; ep++; await sleep(300); }
    }
    throw new Error('Could not reach Deriv. ' + (why.slice(-3).join(' | ') || last.message) + '. Check the internet connection, VPN or firewall, then try again.');
  };
  return { ask, close: () => { try { ws && ws.close(); } catch {} } };
}

async function download(sym, gran, months, { WS, nowSec = Math.floor(Date.now() / 1000) } = {}) {
  const cl = client(WS), stopAt = nowSec - months * 30.4375 * 86400, rows = new Map(); let end = 'latest';
  try {
    for (let page = 0; page < 500; page++) {
      const d = await cl.ask({ ticks_history: sym, style: 'candles', granularity: gran, count: 5000, end });
      if (d.error) throw new Error(`Deriv says: ${d.error.message} (${d.error.code})`);
      const cs = d.candles || []; if (!cs.length) break;
      for (const c of cs) if (c.epoch + gran <= nowSec) rows.set(c.epoch, [c.epoch, +c.open, +c.high, +c.low, +c.close]); // forming candle is skipped
      const first = cs[0].epoch; if (first <= stopAt || (typeof end === 'number' && first >= end)) break;
      end = first - 1; await sleep(250);
    }
  } finally { cl.close(); }
  return [...rows.values()].filter((r) => r[0] >= stopAt).sort((a, b) => a[0] - b[0]);
}
async function listSymbols(filter, WS) {
  const cl = client(WS); try { const d = await cl.ask({ active_symbols: 'brief', product_type: 'basic' }); if (d.error) throw new Error(d.error.message);
    return (d.active_symbols || []).map((s) => ({ market: s.market, sub: s.submarket, symbol: s.symbol, name: s.display_name })).filter((s) => !filter || `${s.market} ${s.sub}`.toLowerCase().includes(filter.toLowerCase())).sort((a, b) => (a.market + a.sub + a.symbol).localeCompare(b.market + b.sub + b.symbol)); } finally { cl.close(); }
}
const toCsv = (rows) => 'time,open,high,low,close\n' + rows.map((r) => `${stamp(r[0])},${r[1]},${r[2]},${r[3]},${r[4]}`).join('\n') + '\n';
module.exports = { download, listSymbols, toCsv, client };

if (require.main === module) {
  const [a1, a2, a3, a4] = process.argv.slice(2);
  (async () => {
    if (a1 === 'list') { const l = await listSymbols(a2); for (const s of l) console.log(`${s.market.padEnd(18)} ${String(s.sub).padEnd(22)} ${s.symbol.padEnd(14)} ${s.name}`); console.log(`\n${l.length} symbols`); return; }
    if (!a1 || !a2 || !a3) { console.log('Usage: node worker/scripts/fetch-deriv.js <symbol> <candleSeconds> <months> <outFile>\n   or: node worker/scripts/fetch-deriv.js list [filter]'); process.exit(1); }
    const months = Number(a3), out = a4 || `data/${a1.toLowerCase()}_${a2}.csv`; if (!(months > 0) || !(Number(a2) > 0)) { console.log('candleSeconds and months must be numbers, for example 3600 and 24'); process.exit(1); }
    console.log(`Downloading ${a1}, ${a2}-second candles, ${months} months ...`);
    const rows = await download(a1, Number(a2), months);
    if (rows.length < 100) { console.log(`Only ${rows.length} candles came back. Is the symbol right? Run "node worker/scripts/fetch-deriv.js list" to see the exact names.`); process.exit(1); }
    fs.mkdirSync(path.dirname(path.resolve(out)), { recursive: true }); fs.writeFileSync(out, toCsv(rows));
    console.log(`Saved ${rows.length} candles  ${stamp(rows[0][0])}  to  ${stamp(rows[rows.length - 1][0])}  ->  ${out}`);
  })().catch((e) => { console.log('FAILED: ' + e.message); process.exit(1); });
}
