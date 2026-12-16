// Download LONG candle history from Binance public market data (no key, no account) into a CSV file.
// The app itself only reads 1000 candles per request (about 10 days of M15); this script asks page after page.
//
//   node worker/scripts/fetch-binance.js BTCUSDT 15m 24 data/btc_m15.csv
//        symbol ----^        timeframe --^    ^   ^
//                                     months back   output file (folder is created if missing)
//
// Timeframes: 1m 3m 5m 15m 30m 1h 2h 4h 1d. Needs Node 22+ (built-in fetch) and internet.
// Rough sizes: M15 for 24 months = 70,000 candles (about 70 requests, under a minute). M1 is NOT recommended (1 million+ rows).
// CSV columns: time (UTC), open, high, low, close, volume. The newest, still-forming candle is never written.
const fs = require('fs'), path = require('path');
const HOSTS = ['https://data-api.binance.vision', 'https://api.binance.com', 'https://api1.binance.com', 'https://api2.binance.com', 'https://api3.binance.com']; // same list the app uses
const SECONDS = { '1m': 60, '3m': 180, '5m': 300, '15m': 900, '30m': 1800, '1h': 3600, '2h': 7200, '4h': 14400, '1d': 86400 };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const pad = (n) => String(n).padStart(2, '0');
const stamp = (ms) => { const d = new Date(ms); return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())} ${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}:${pad(d.getUTCSeconds())}`; };

async function get(pathQuery, tries = 8) {
  let host = 0, lastErr = '';
  for (let k = 0; k < tries; k++) {
    try {
      const r = await fetch(HOSTS[host % HOSTS.length] + pathQuery, { signal: AbortSignal.timeout(15000) });
      if (r.status === 429 || r.status === 418) { await sleep(5000 * (k + 1)); continue; }      // rate limited: wait longer each time
      if (!r.ok) { lastErr = 'HTTP ' + r.status; host++; await sleep(500); continue; }          // this host refused: try the next one
      return await r.json();
    } catch (e) { lastErr = e.message; host++; await sleep(500); }
  }
  throw new Error('Binance did not answer (' + lastErr + '). Check the internet connection, or try again in a minute.');
}

async function download(symbol, interval, months, nowMs = Date.now()) {
  const sec = SECONDS[interval]; if (!sec) throw new Error('Unknown timeframe ' + interval + '. Use one of: ' + Object.keys(SECONDS).join(' '));
  const stepMs = sec * 1000; let from = nowMs - months * 30.4375 * 86400e3; const rows = new Map();
  while (from < nowMs) {
    const k = await get(`/api/v3/klines?symbol=${symbol}&interval=${interval}&startTime=${Math.floor(from)}&limit=1000`);
    if (!Array.isArray(k)) throw new Error('Unexpected answer from Binance: ' + JSON.stringify(k).slice(0, 120));
    if (!k.length) break;
    for (const x of k) { const open = Number(x[0]); if (open + stepMs > nowMs) continue; rows.set(open, [open, +x[1], +x[2], +x[3], +x[4], +x[5]]); } // skip the forming candle
    const lastOpen = Number(k[k.length - 1][0]); if (lastOpen + stepMs <= from) break; // no progress: stop instead of looping forever
    from = lastOpen + stepMs;
    if (k.length < 1000 && from >= nowMs) break;
    await sleep(150);
  }
  return [...rows.values()].sort((a, b) => a[0] - b[0]);
}

module.exports = { download, stamp };

if (require.main === module) {
  const [, , symbol = 'BTCUSDT', interval = '15m', monthsArg = '24', out = `data/${(process.argv[2] || 'BTCUSDT').toLowerCase()}_${process.argv[3] || '15m'}.csv`] = process.argv;
  (async () => {
    const months = Number(monthsArg); if (!(months > 0)) { console.log('months must be a number, for example 24'); process.exit(1); }
    console.log(`Downloading ${symbol} ${interval}, ${months} months ...`);
    const rows = await download(symbol.toUpperCase(), interval, months);
    if (rows.length < 100) { console.log('Only ' + rows.length + ' candles came back. Is the symbol right (for example BTCUSDT)?'); process.exit(1); }
    fs.mkdirSync(path.dirname(path.resolve(out)), { recursive: true });
    fs.writeFileSync(out, 'time,open,high,low,close,volume\n' + rows.map((r) => `${stamp(r[0])},${r[1]},${r[2]},${r[3]},${r[4]},${r[5]}`).join('\n') + '\n');
    console.log(`Saved ${rows.length} candles  ${stamp(rows[0][0])}  to  ${stamp(rows[rows.length - 1][0])}  ->  ${out}`);
  })().catch((e) => { console.log('FAILED: ' + e.message); process.exit(1); });
}
