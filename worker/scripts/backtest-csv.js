// Backtest the app's combined setup on YOUR OWN candle files (CSV), with as much history as you have.
// It uses exactly the same engine as `npm run backtest` (worker/src/server/backtest-core.js): at every step it sees ONLY the candles
// up to that moment, places the order the way the entry plan says, manages it with the 3 targets (50/30/20 %, stop to break-even after TP1).
//
//   node worker/scripts/backtest-csv.js <file.csv> <symbolId> <timeframeSeconds> [options]
//   node worker/scripts/backtest-csv.js data/eurusd_m1.csv frxEURUSD 900
//   node worker/scripts/backtest-csv.js data/btc_m15.csv cryBTCUSD 900 --out results/btc_trades.json
//
//   symbolId   frxEURUSD, frxXAUUSD, cryBTCUSD ... (the prefix tells the engine the market: frx = forex/metals, cry = crypto)
//   timeframe  seconds to test on: 300 = M5, 900 = M15, 3600 = H1. The file may be a SMALLER timeframe (M1 -> M15 is built for you), never larger.
//
//   --all         test every setup, not only the ones the app calls TRADE (default: TRADE only, the "gate")
//   --step 3      analyse every 3rd candle (1 = slowest and most complete)
//   --min 0       minimum score
//   --cost 0.03   spread + slippage per trade in ATR units (forex/gold M15 is often 0.02-0.06).
//   --fee 0.10    EXCHANGE FEE in percent of the price, for the whole round trip (entry + exit). Default: 0.10 for cry* symbols (about futures taker fees + a little slippage),
//                 0 for the others. Spot with standard fees is 0.20. A cost in ATR units cannot stand in for this: on BTC M15, 0.03 ATR is only 0.008 % of the price.
//   --actualrisk  measure R against the actual fill-to-stop distance (the OLD way). Default: against the PLANNED entry-to-stop distance, which is what a trader sizes on
//   --tz 0        hours to SUBTRACT so times become UTC. MT5 servers are usually UTC+2 (winter) / UTC+3 (summer): use --tz 2 or --tz 3
//   --split 0.7   first 70 % of the trades = earlier period, last 30 % = later period, printed separately (nothing is tuned on this data, so this checks stability over time)
//   --sess / --nosess   force session logic on / off (default: on for frx symbols)
//   --out file.json     save every trade (time, side, score, R ...) for further analysis
//
// Accepted files (auto-detected): comma, semicolon or tab separated; with or without a header; MT5 export (<DATE> <TIME> columns,
// dates like 2024.01.02), HistData (20240102 000000;o;h;l;c;v), Dukascopy (01.01.2024 00:00:00.000), ISO dates, or unix seconds / milliseconds.
const fs = require('fs'), path = require('path');
const { simulate, report, stats, HTF } = require('../src/server/backtest-core');

// ---------------------------------------------------------------- reading the file
const num = (s) => Number(String(s).trim().replace(/\u00a0/g, ''));
function parseTime(s, tzH) {
  s = String(s).trim(); let ms = NaN, m;
  if (/^\d{13}$/.test(s)) ms = Number(s);
  else if (/^\d{10}(\.\d+)?$/.test(s)) ms = Math.round(Number(s) * 1000);
  else if ((m = s.match(/^(\d{4})(\d{2})(\d{2})[ T]?(\d{2})(\d{2})(\d{2})$/))) ms = Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4], +m[5], +m[6]);       // HistData
  else if ((m = s.match(/^(\d{4})[.\-/](\d{1,2})[.\-/](\d{1,2})(?:[ T](\d{1,2}):(\d{2})(?::(\d{2}))?)?/))) ms = Date.UTC(+m[1], +m[2] - 1, +m[3], +(m[4] || 0), +(m[5] || 0), +(m[6] || 0)); // ISO / MT5
  else if ((m = s.match(/^(\d{1,2})[.\-/](\d{1,2})[.\-/](\d{4})(?:[ T](\d{1,2}):(\d{2})(?::(\d{2}))?)?/))) ms = Date.UTC(+m[3], +m[2] - 1, +m[1], +(m[4] || 0), +(m[5] || 0), +(m[6] || 0)); // Dukascopy dd.mm.yyyy
  return isFinite(ms) ? Math.floor(ms / 1000) - Math.round(tzH * 3600) : NaN;
}
function parseCsv(text, tzH = 0) {
  const lines = text.replace(/^\uFEFF/, '').split(/\r?\n/).filter((l) => l.trim());
  if (!lines.length) throw new Error('The file is empty.');
  const cnt = (d) => lines.slice(0, 5).reduce((s, l) => s + l.split(d).length - 1, 0);
  const delim = [';', '\t', ','].map((d) => [d, cnt(d)]).sort((a, b) => b[1] - a[1])[0][0];
  const cells = (l) => l.split(delim).map((x) => x.trim());
  let first = cells(lines[0]), hasHeader = first.some((x) => /[a-z]/i.test(x.replace(/[<>]/g, '')) && !/^\d{4}[.\-/]/.test(x)) && isNaN(num(first[1]));
  let col = { t: 0, o: 1, h: 2, l: 3, c: 4, v: 5, d: -1 }, start = 0;
  if (hasHeader) {
    start = 1; const names = first.map((x) => x.toLowerCase().replace(/[<>\s_]/g, ''));
    const find = (...k) => names.findIndex((n) => k.includes(n));
    col = { t: find('time', 'datetime', 'timestamp', 'gmttime', 'localtime', 'opentime'), d: find('date'), o: find('open', 'o'), h: find('high', 'h'), l: find('low', 'l'), c: find('close', 'c'), v: find('tickvol', 'tickvolume', 'volume', 'vol', 'v') };
    const tv = find('tickvol', 'tickvolume'); if (tv >= 0) col.v = tv;                     // MT5: <TICKVOL> is the real column, <VOL> is usually 0 for forex
    if (col.d >= 0 && col.t >= 0 && col.d !== col.t) col.dt = true;                          // MT5: separate DATE and TIME columns
    else if (col.t < 0 && col.d >= 0) col.t = col.d;
    if ([col.t, col.o, col.h, col.l, col.c].some((i) => i < 0)) throw new Error('Could not find the time/open/high/low/close columns. Header seen: ' + first.join(' | '));
  }
  const rows = []; let bad = 0;
  for (let i = start; i < lines.length; i++) {
    const x = cells(lines[i]); const ts = col.dt ? parseTime(x[col.d] + ' ' + x[col.t], tzH) : parseTime(x[col.t], tzH);
    const o = num(x[col.o]), h = num(x[col.h]), l = num(x[col.l]), c = num(x[col.c]), v = col.v >= 0 ? num(x[col.v]) : NaN;
    if (![ts, o, h, l, c].every(isFinite) || h < Math.max(o, c) - 1e-9 || l > Math.min(o, c) + 1e-9 || h < l) { bad++; continue; }
    rows.push(isFinite(v) ? { t: ts, o, h, l, c, v } : { t: ts, o, h, l, c });
  }
  rows.sort((a, b) => a.t - b.t);
  const out = []; for (const r of rows) { if (out.length && out[out.length - 1].t === r.t) out[out.length - 1] = r; else out.push(r); } // same time twice: keep the last
  return { candles: out, bad, dup: rows.length - out.length, delim: delim === '\t' ? 'TAB' : delim, header: hasHeader };
}
const medianStep = (c) => { const d = c.slice(1).map((x, i) => x.t - c[i].t).filter((x) => x > 0).sort((a, b) => a - b); return d.length ? d[Math.floor(d.length / 2)] : 0; };

// Build bigger candles from smaller ones: first open, highest high, lowest low, last close, summed volume. The newest bucket is dropped if it is not complete.
function resample(c, g, g0) {
  const out = []; let cur = null, n = 0;
  for (const x of c) {
    const b = Math.floor(x.t / g) * g;
    if (!cur || cur.t !== b) { if (cur) out.push({ cur, n }); cur = { t: b, o: x.o, h: x.h, l: x.l, c: x.c, v: x.v == null ? undefined : x.v }; n = 1; }
    else { cur.h = Math.max(cur.h, x.h); cur.l = Math.min(cur.l, x.l); cur.c = x.c; if (x.v != null) cur.v = (cur.v || 0) + x.v; n++; }
  }
  if (cur) out.push({ cur, n });
  const need = g / g0; if (out.length && out[out.length - 1].n < need) out.pop();           // the last bucket may still be forming
  return out.map((q) => { const k = q.cur; if (k.v === undefined) delete k.v; return k; });
}

module.exports = { parseCsv, parseTime, resample, medianStep };

// ---------------------------------------------------------------- command line
if (require.main === module) {
  const a = process.argv.slice(2), pos = [], opt = {}, FLAGS = new Set(['all', 'sess', 'nosess', 'actualrisk']);
  for (let i = 0; i < a.length; i++) { if (a[i].startsWith('--')) { const k = a[i].slice(2); if (FLAGS.has(k)) opt[k] = true; else opt[k] = a[++i]; } else pos.push(a[i]); }
  const [file, id, tfArg] = pos;
  if (!file || !id || !tfArg) { console.log('Usage: node worker/scripts/backtest-csv.js <file.csv> <symbolId> <timeframeSeconds> [--all] [--step 3] [--min 0] [--cost 0.03] [--tz 0] [--split 0.7] [--out file.json]\nExample: node worker/scripts/backtest-csv.js data/eurusd_m1.csv frxEURUSD 900 --tz 2'); process.exit(1); }
  const gran = Number(tfArg), step = Number(opt.step ?? 3), minScore = Number(opt.min ?? 0), cost = Number(opt.cost ?? 0.03), tz = Number(opt.tz ?? 0), split = Number(opt.split ?? 0.7), plannedRisk = !opt.actualrisk;
  const isCry = /^cry|^bn/.test(id), feePct = Number(opt.fee ?? (isCry ? 0.10 : 0));
  let parsed; try { parsed = parseCsv(fs.readFileSync(file, 'utf8'), tz); } catch (e) { console.log('Could not read ' + file + ': ' + e.message); process.exit(1); }
  const raw = parsed.candles, g0 = medianStep(raw);
  if (raw.length < 300) { console.log('Only ' + raw.length + ' usable candles in the file. Need at least a few thousand.'); process.exit(1); }
  if (gran < g0) { console.log(`The file has ${g0}-second candles; you asked for ${gran}-second. A smaller timeframe cannot be built from a bigger one.`); process.exit(1); }
  if (gran % g0) { console.log(`${gran} seconds is not a multiple of the file's ${g0} seconds.`); process.exit(1); }
  const c = gran === g0 ? raw : resample(raw, gran, g0);
  const hg = HTF[gran], h = hg && hg % g0 === 0 && hg > g0 ? (hg === gran ? c : resample(raw, hg, g0)) : undefined;
  const iso = (t) => new Date(t * 1000).toISOString().slice(0, 16).replace('T', ' ');
  const days = (c[c.length - 1].t - c[0].t) / 86400;
  console.log(`File: ${file}  (${parsed.delim === 'TAB' ? 'tab' : parsed.delim}-separated, header: ${parsed.header ? 'yes' : 'no'}, skipped bad rows: ${parsed.bad}, duplicate times: ${parsed.dup})`);
  console.log(`Source candles: ${raw.length} of ${g0}s.  Tested on ${c.length} candles of ${gran}s,  ${iso(c[0].t)} to ${iso(c[c.length - 1].t)} UTC (${days.toFixed(0)} days).  Higher timeframe: ${h ? hg + 's, ' + h.length + ' candles' : 'none'}.`);
  console.log(`Settings: ${opt.all ? 'ALL setups' : 'TRADE gate only'}, step ${step}, min score ${minScore}, cost ${cost} ATR + exchange fee ${feePct}% round trip, R measured against the ${plannedRisk ? 'PLANNED' : 'ACTUAL (old way)'} stop distance, session logic ${opt.sess ? 'on' : opt.nosess ? 'off' : /^frx|^OTC/.test(id) ? 'on (frx symbol)' : 'off'}`);
  if (c.length < 3000) console.log('WARNING: under 3000 candles = short history. Treat every number below as unreliable.');
  const cat = /^cry|^bn/.test(id) ? 'crypto' : /^frx/.test(id) ? 'forex' : 'deriv', sess = opt.sess ? true : opt.nosess ? false : /^frx|^OTC/.test(id);
  const t0 = Date.now();
  const trades = simulate(c, h, gran, { step, sess, minScore, gate: !opt.all, id, cat, cost, feePct, plannedRisk }).map((x) => ({ ...x, id, time: iso(x.t) }));
  const filled = trades.filter((x) => x.filled).sort((x, y) => x.t - y.t);
  console.log(`\n=== ${id}  ${gran}s  ${trades.length} orders  (${((Date.now() - t0) / 1000).toFixed(0)} s)`, JSON.stringify(stats(trades)));
  if (filled.length < 100) console.log(`WARNING: only ${filled.length} filled trades. Under 100 trades the statistics are noise, not evidence.`);
  const k = Math.floor(filled.length * split), inS = filled.slice(0, k), outS = filled.slice(k);
  console.log(`\nEARLIER PERIOD (first ${Math.round(split * 100)}% of trades, up to ${inS.length ? iso(inS[inS.length - 1].t) : '-'}):`, JSON.stringify(stats(inS)));
  console.log(`LATER PERIOD   (last ${Math.round((1 - split) * 100)}% of trades, from ${outS.length ? iso(outS[0].t) : '-'}):`, JSON.stringify(stats(outS)));
  console.log('A real edge keeps roughly the same avgR / pf in both periods. Remember: with few trades, differences between the periods are mostly noise.');
  const r = report(trades);
  for (const [key, v] of Object.entries(r)) { console.log('\n' + key); if (key === 'all') console.log(' ', JSON.stringify(v)); else for (const [g, s] of Object.entries(v)) console.log('  ' + g.padEnd(12), JSON.stringify(s)); }
  console.log('\nTip: run again with --fee 0 (free trading) and --fee 0.20 (spot) to see how much the result depends on trading costs.');
  if (opt.out) { fs.mkdirSync(path.dirname(path.resolve(opt.out)), { recursive: true }); fs.writeFileSync(opt.out, JSON.stringify({ file, id, gran, step, minScore, cost, feePct, plannedRisk, tz, gate: !opt.all, trades }, null, 1)); console.log('Saved every trade to ' + opt.out); }
}
