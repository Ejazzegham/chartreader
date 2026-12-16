// Download candle history for forex, gold, silver, oil and stock indices from Yahoo Finance (the same public source your website uses as its backup feed).
// No account and no MT5 needed. Friendly names are used because Windows Command Prompt breaks raw Yahoo symbols (= and ^ are special characters there).
//
//   node worker/scripts/fetch-yahoo.js all 60m data              every market below, hourly, into the folder data\  (about 4 minutes)
//   node worker/scripts/fetch-yahoo.js forex 60m data            only the forex pairs
//   node worker/scripts/fetch-yahoo.js EURUSD,XAUUSD,SPX 60m data    your own list
//   node worker/scripts/fetch-yahoo.js EURUSD 1d data --days 3000    daily candles, about 8 years
//
//   Groups: forex, metals, oil, indices, all.   Names: EURUSD GBPUSD USDJPY AUDUSD USDCAD USDCHF NZDUSD EURJPY GBPJPY EURGBP | XAUUSD XAGUSD DXY | WTI BRENT | SPX NDX DJI DAX FTSE N225
//   Timeframes: 60m (hourly: up to 729 days), 30m / 15m / 5m (Yahoo keeps only 59 days of these), 1d (many years).
//   Files are written as <NAME>_h1.csv (60m), <NAME>_m15.csv, ... with columns time (UTC), open, high, low, close, [volume only when Yahoo has a real one].
// Notes: XAUUSD and XAGUSD are the COMEX futures contracts (GC=F, SI=F), exactly what the website's backup feed reads; they trade above spot and can jump when the contract rolls.
//        Stock indices only trade during their exchange hours, so they have overnight and weekend gaps. That is normal.
const fs = require('fs'), path = require('path');
const NAMES = { EURUSD: 'EURUSD=X', GBPUSD: 'GBPUSD=X', USDJPY: 'USDJPY=X', AUDUSD: 'AUDUSD=X', USDCAD: 'USDCAD=X', USDCHF: 'USDCHF=X', NZDUSD: 'NZDUSD=X', EURJPY: 'EURJPY=X', GBPJPY: 'GBPJPY=X', EURGBP: 'EURGBP=X',
  XAUUSD: 'GC=F', XAGUSD: 'SI=F', DXY: 'DX-Y.NYB', WTI: 'CL=F', BRENT: 'BZ=F', SPX: '^GSPC', NDX: '^NDX', DJI: '^DJI', DAX: '^GDAXI', FTSE: '^FTSE', N225: '^N225' };
const GROUPS = { forex: ['EURUSD', 'GBPUSD', 'USDJPY', 'AUDUSD', 'USDCAD', 'USDCHF', 'NZDUSD', 'EURJPY', 'GBPJPY', 'EURGBP'], metals: ['XAUUSD', 'XAGUSD'], oil: ['WTI', 'BRENT'], indices: ['SPX', 'NDX', 'DJI', 'DAX', 'FTSE', 'N225'] };
GROUPS.all = [...GROUPS.forex, ...GROUPS.metals, 'DXY', ...GROUPS.oil, ...GROUPS.indices];
const IV = { '60m': ['60m', 3600, 729, 'h1'], '1h': ['60m', 3600, 729, 'h1'], '30m': ['30m', 1800, 59, 'm30'], '15m': ['15m', 900, 59, 'm15'], '5m': ['5m', 300, 59, 'm5'], '1d': ['1d', 86400, 3650, 'd1'] };
const HOSTS = ['query1.finance.yahoo.com', 'query2.finance.yahoo.com'];
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const pad = (n) => String(n).padStart(2, '0');
const stamp = (sec) => { const d = new Date(sec * 1000); return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())} ${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}:${pad(d.getUTCSeconds())}`; };

async function chart(sym, interval, p1, p2) {
  let err = 'no answer';
  for (let round = 0; round < 3; round++) for (const h of HOSTS) {
    try {
      const r = await fetch(`https://${h}/v8/finance/chart/${encodeURIComponent(sym)}?interval=${interval}&period1=${p1}&period2=${p2}&includePrePost=false`, { headers: { 'User-Agent': 'Mozilla/5.0' }, signal: AbortSignal.timeout(20000) });
      if (r.status === 429) { err = 'HTTP 429 (Yahoo asks to slow down)'; await sleep(4000 * (round + 1)); continue; }
      if (!r.ok) { err = 'HTTP ' + r.status; continue; }
      const j = await r.json(), e = j?.chart?.error; if (e) { err = (e.code || '') + ' ' + (e.description || ''); continue; }
      const res = j?.chart?.result?.[0]; if (res) return res; err = 'empty answer';
    } catch (e) { err = e.message; }
  }
  throw new Error(err);
}
function parse(res) {
  const ts = res?.timestamp ?? [], q = res?.indicators?.quote?.[0]; if (!q) return [];
  const m = new Map();
  ts.forEach((t, i) => { const o = q.open?.[i], h = q.high?.[i], l = q.low?.[i], c = q.close?.[i], v = q.volume?.[i];
    if ([o, h, l, c].every((x) => typeof x === 'number' && isFinite(x)) && h >= Math.max(o, c) - 1e-9 && l <= Math.min(o, c) + 1e-9) m.set(t, [t, o, h, l, c, typeof v === 'number' && v > 0 ? v : 0]); });
  return [...m.values()].sort((a, b) => a[0] - b[0]);
}
async function download(name, tf, days, nowSec = Math.floor(Date.now() / 1000)) {
  const sym = NAMES[name]; if (!sym) throw new Error('unknown name ' + name + ' (known: ' + Object.keys(NAMES).join(' ') + ')');
  const [iv, sec, maxDays] = IV[tf] || []; if (!iv) throw new Error('unknown timeframe ' + tf + ' (use 60m, 30m, 15m, 5m or 1d)');
  const d = Math.min(days || maxDays, maxDays), res = await chart(sym, iv, nowSec - d * 86400, nowSec);
  const rows = parse(res).filter((r) => r[0] + sec <= nowSec); // the candle that is still forming is not kept
  return rows;
}
const toCsv = (rows) => { const vol = rows.some((r) => r[5] > 0); return (vol ? 'time,open,high,low,close,volume\n' : 'time,open,high,low,close\n') + rows.map((r) => `${stamp(r[0])},${r[1]},${r[2]},${r[3]},${r[4]}${vol ? ',' + r[5] : ''}`).join('\n') + '\n'; };
module.exports = { download, parse, toCsv, NAMES, GROUPS, stamp };

if (require.main === module) {
  const a = process.argv.slice(2), pos = [], opt = {}; for (let i = 0; i < a.length; i++) { if (a[i].startsWith('--')) opt[a[i].slice(2)] = a[++i]; else pos.push(a[i]); }
  const [what = 'all', tf = '60m', outDir = 'data'] = pos, list = GROUPS[what.toLowerCase()] || what.toUpperCase().split(',');
  if (!IV[tf]) { console.log('Timeframe must be one of: 60m 30m 15m 5m 1d'); process.exit(1); }
  (async () => {
    fs.mkdirSync(outDir, { recursive: true }); const failed = []; let ok = 0;
    for (const name of list) {
      try {
        const rows = await download(name, tf, opt.days ? Number(opt.days) : undefined);
        if (rows.length < 100) throw new Error('only ' + rows.length + ' candles came back');
        const file = path.join(outDir, `${name}_${IV[tf][3]}.csv`); fs.writeFileSync(file, toCsv(rows)); ok++;
        console.log(`${name.padEnd(7)} ${String(rows.length).padStart(6)} candles  ${stamp(rows[0][0]).slice(0, 10)} -> ${stamp(rows[rows.length - 1][0]).slice(0, 10)}  ->  ${file}`);
      } catch (e) { failed.push(name); console.log(`${name.padEnd(7)} FAILED: ${e.message}`); }
      await sleep(700);
    }
    console.log(`\n${ok} saved, ${failed.length} failed${failed.length ? ' (' + failed.join(' ') + ')' : ''}.`);
    if (failed.length) console.log('Run the failed names again in a minute. If the same ones fail twice, tell me the FAILED message.');
  })();
}
