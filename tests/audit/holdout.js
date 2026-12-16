// Hold-out evaluation: applies the pre-registered criteria to the results of tests/audit/methods_backtest.js on symbols that were NEVER used to find or verify a fix.
//
//   1. run the per-method backtest once per hold-out symbol (strict fills), for example:
//        npx tsx --tsconfig tests\tsconfig.json tests\audit\methods_backtest.js data\audusd_m15.csv frxAUDUSD 900 --step 4 --through 0.1 --only ICT,SMC --out results\holdout_fx
//      (a 1-minute file works too: it is turned into M15 for you)
//   2. judge the whole folder:
//        node tests\audit\holdout.js results\holdout_fx --methods ICT,SMC --fee 0.015 --feemap XAGUSD=0.03 --split 2025-12-05
//        node tests\audit\holdout.js results\holdout_crypto --methods ICT,SMC --fee 0.10
//
// A method is CONFIRMED only if ALL of these hold (fixed in advance, never adjusted after seeing results):
//   - at least --min filled trades (default 100)
//   - net average R above zero, and the lower bound of its 95 % weekly-block bootstrap interval above zero
//   - net average R above zero in EACH of the two periods (before / after --split)
// R is measured against the planned stop; the fee (percent of price, round trip) is subtracted per trade. Strict fills (--through 0.1 in step 1) are a stress test:
// they lower limit-entry methods by roughly 0.03-0.06 R on random data, so read the numbers together with the "zero fee" sensitivity line.
const fs = require('fs'), path = require('path');
const mean = (a) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : NaN);
function ciWeekly(T, v, B = 4000, seed = 13) {                       // trades of the same calendar week are resampled together (they are not independent)
  const wk = new Map(); T.forEach((x, k) => { const w = Math.floor(x.t / 604800); if (!wk.has(w)) wk.set(w, []); wk.get(w).push(v[k]); });
  const W = [...wk.values()]; let s = seed; const rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647; }, b = [];
  for (let q = 0; q < B; q++) { let sum = 0, n = 0; for (let k = 0; k < W.length; k++) { const w = W[Math.floor(rnd() * W.length)]; for (const r of w) { sum += r; n++; } } b.push(sum / n); }
  b.sort((x, y) => x - y); return [b[Math.floor(0.025 * B)], b[Math.floor(0.975 * B) - 1]];
}
const pf = (v) => { const gp = v.filter((r) => r > 0).reduce((x, y) => x + y, 0), gl = -v.filter((r) => r <= 0).reduce((x, y) => x + y, 0); return gl > 0 ? gp / gl : Infinity; };
function maxDrawdown(T, v) { const o = T.map((_, i) => i).sort((a, b) => T[a].t - T[b].t); let cum = 0, peak = 0, dd = 0; for (const i of o) { cum += v[i]; peak = Math.max(peak, cum); dd = Math.max(dd, peak - cum); } return dd; }

// trades: [{ t, sym, R, fill, unit, exit }]; feeOf(sym) -> percent of price, round trip
function evaluate(trades, feeOf, { splitT, minTrades = 100 } = {}) {
  const n = trades.length, net = (x, mult = 1) => x.R - (feeOf(x.sym) * mult / 100) * x.fill / x.unit;
  if (n < 2) return { n, verdict: 'NOT CONFIRMED', reason: 'fewer than 2 trades' };
  const v = trades.map((x) => net(x)), [lo, hi] = ciWeekly(trades, v);
  const y1 = trades.filter((x) => x.t < splitT).map((x) => net(x)), y2 = trades.filter((x) => x.t >= splitT).map((x) => net(x));
  const c1 = n >= minTrades, c2 = mean(v) > 0 && lo > 0, c3 = y1.length > 0 && y2.length > 0 && mean(y1) > 0 && mean(y2) > 0;
  const exits = {}; for (const x of trades) exits[x.exit] = (exits[x.exit] || 0) + 1;
  const stop = trades.map((x) => x.unit / x.fill).sort((a, b) => a - b);
  return { n, n1: y1.length, n2: y2.length, gross: mean(trades.map((x) => net(x, 0))), net: mean(v), lo, hi, pf: pf(v), win: v.filter((r) => r > 0).length / n, y1: mean(y1), y2: mean(y2),
    maxDD: maxDrawdown(trades, v), medStopPct: 100 * stop[Math.floor(stop.length / 2)], feeR: mean(trades.map((x) => (feeOf(x.sym) / 100) * x.fill / x.unit)), exits,
    half: mean(trades.map((x) => net(x, 0.5))), double: mean(trades.map((x) => net(x, 2))), c1, c2, c3, verdict: c1 && c2 && c3 ? 'CONFIRMED' : 'NOT CONFIRMED' };
}
module.exports = { evaluate, ciWeekly };

if (require.main === module) {
  const a = process.argv.slice(2), pos = [], opt = {}; for (let i = 0; i < a.length; i++) { if (a[i].startsWith('--')) opt[a[i].slice(2)] = a[++i]; else pos.push(a[i]); }
  const dir = pos[0]; if (!dir) { console.log('Usage: node tests/audit/holdout.js <folder with *_methods.json> [--methods ICT,SMC] [--fee 0.015] [--feemap SYM=fee,...] [--split 2025-12-05] [--min 100]'); process.exit(1); }
  const fee = Number(opt.fee ?? 0.015), fmap = Object.fromEntries((opt.feemap || '').split(',').filter(Boolean).map((p) => p.split('=')).map(([k, v]) => [k.toUpperCase(), Number(v)]));
  const feeOf = (s) => fmap[s] ?? fee, splitT = Date.parse((opt.split || '2025-12-05') + 'T00:00:00Z') / 1000, minTrades = Number(opt.min ?? 100);
  const files = fs.readdirSync(dir).filter((f) => /_methods\.json$/.test(f)); if (!files.length) { console.log('No *_methods.json files in ' + dir); process.exit(1); }
  const data = files.map((f) => ({ sym: f.split('_m')[0].toUpperCase(), methods: JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')).methods }));
  console.log(`Hold-out evaluation of ${data.length} symbols (${data.map((d) => d.sym).join(' ')}); fee ${fee}% round trip${Object.keys(fmap).length ? ', exceptions ' + JSON.stringify(fmap) : ''}; periods split at ${opt.split || '2025-12-05'}; at least ${minTrades} trades\n`);
  for (const m of (opt.methods || 'ICT,SMC').split(',')) {
    const T = data.flatMap((d) => (d.methods[m] || []).filter((x) => x.filled).map((x) => ({ ...x, sym: d.sym }))), r = evaluate(T, feeOf, { splitT, minTrades });
    if (!r.net && r.net !== 0) { console.log(`${m}: ${r.n} trades - ${r.reason}\n`); continue; }
    console.log(`${m}: trades ${r.n} (period 1: ${r.n1}, period 2: ${r.n2}) | gross avg R ${r.gross.toFixed(3)} | NET avg R ${r.net.toFixed(3)} [${r.lo.toFixed(3)}, ${r.hi.toFixed(3)}]  PF ${r.pf.toFixed(2)}  win ${(100 * r.win).toFixed(0)}% | period 1 ${r.y1.toFixed(3)}  period 2 ${r.y2.toFixed(3)} | max drawdown ${r.maxDD.toFixed(1)} R`);
    console.log(`   median stop ${r.medStopPct.toFixed(3)} % of price; the fee costs ${r.feeR.toFixed(2)} R per trade; exits ${JSON.stringify(r.exits)}`);
    console.log(`   sensitivity: zero fee ${r.gross.toFixed(3)}, half fee ${r.half.toFixed(3)}, double fee ${r.double.toFixed(3)}`);
    console.log(`   CRITERIA: >= ${minTrades} trades ${r.c1 ? 'MET' : 'NOT MET'} | net > 0 with lower bound > 0 ${r.c2 ? 'MET' : 'NOT MET'} | positive in both periods ${r.c3 ? 'MET' : 'NOT MET'}  ->  ${r.verdict}\n`);
  }
}
