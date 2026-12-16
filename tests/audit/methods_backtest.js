// Backtest EVERY method of the app separately on the same candles, with the same order engine (worker/src/server/backtest-core.js: execute()).
// Each method is simulated as if it were alone: it takes its own setup (methodSetups.ts, score floor 0), places the order the way its entry plan says,
// manages it with the 50/30/20 exits, and holds ONE position at a time. The expensive analysis is computed once per candle and shared.
//
//   npx tsx --tsconfig tests/tsconfig.json tests/audit/methods_backtest.js <file.csv> <symbolId> <timeframeSeconds> [--step 3] [--cost 0.03] [--through 0.1] [--only ICT,Liquidity] [--out results\methods] [--tz 0]
//   npx tsx --tsconfig tests/tsconfig.json tests/audit/methods_backtest.js data\btc_h1.csv cryBTCUSD 3600 --out results\methods
//
// 'CMB-raw' is the combined entry exactly as `backtest-csv.js --all` takes it (it must reproduce that run: that is the proof the driver is faithful).
// 'Combined' .. 'Momentum' are what the Scanner would show for that method (setups over, late, or >8 ATR away are dropped, as in the app).
// PR is the same merged entry as Combined (methodSetups.ts line 66), so it has no separate run. Top-Down, VSA ZS and VSA MS have their own engines (not here).
// Exchange fees are applied afterwards (fee law is exact: R drops by fee% x fill / unit), so one run serves every fee level.
const fs = require('fs'), path = require('path');
const { analyzeAll } = require('../../src/refine');
const { methodSetups } = require('../../src/methodSetups');
const { closedCandles } = require('../../src/volume');
const core = require('../../worker/src/server/backtest-core');
const { parseCsv, resample, medianStep } = require('../../worker/scripts/backtest-csv');

const METHODS = [['CMB-raw', null], ['Combined', 'Combined'], ['ICT', 'ICT'], ['SMC', 'SMC'], ['Pattern', 'Pattern'], ['Candle', 'Candle'], ['Scalp', 'Scalp'], ['Liquidity', 'Liquidity'], ['Momentum', 'Momentum']];

// returns { [name]: trades[] } ; trades carry R measured against the PLANNED stop distance, with only the 0.03 ATR cost (exchange fee = 0)
function runMethods(c, htf, gran, o = {}) {
  const { step = 3, warm = 220, sess = false, cost = 0.03, only, through = 0 } = o, hg = core.HTF[gran] || 0, limit = c.length - 2;
  const st = METHODS.filter(([n]) => !only || only.includes(n)).map(([name, m]) => ({ name, m, next: warm, last: '', lastAt: -999, trades: [] }));
  while (true) {
    const act = st.filter((s) => s.next < limit); if (!act.length) break;
    const i = Math.min(...act.map((s) => s.next)), t = c[i].t, win = c.slice(i - 199, i + 1), now = new Date(t * 1000);
    let h; if (htf && hg) { h = htf.filter((x) => x.t + hg <= t + gran).slice(-150); if (h.length < 40) h = undefined; }
    const a = analyzeAll(win, now, { sessions: sess, htf: h }), cc = closedCandles(win, t * 1000), atrV = (a.ict && a.ict.atr) || 0;
    for (const s of act) {
      if (s.next !== i) continue;
      let cb; if (s.m === null) cb = a.combo; else { const arr = methodSetups(a, cc, 0, [s.m]); cb = arr.find((x) => x.method === s.m); }
      if (!cb) { s.next = i + step; continue; }
      const key = cb.side + cb.entry.toFixed(5);
      if (key === s.last && i - s.lastAt < core.EXPIRE) { s.next = i + step; continue; }
      s.last = key; s.lastAt = i;
      const ex = core.execute(c, i, cb, atrV, { cost, plannedRisk: true, feePct: 0, through });
      if (!ex) { s.next = i + step; continue; }
      s.trades.push(ex.trade); s.next = ex.trade.filled ? Math.max(i + step, ex.end + 1) : i + step;
    }
  }
  const out = {}; for (const s of st) out[s.name] = s.trades; return out;
}

// ---------------------------------------------------------------- statistics
const mean = (a) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : NaN);
const pf = (v) => { const gp = v.filter((r) => r > 0).reduce((x, y) => x + y, 0), gl = -v.filter((r) => r <= 0).reduce((x, y) => x + y, 0); return gl > 0 ? gp / gl : Infinity; };
function weeklyBootstrap(T, v, B = 2000, seed = 5) { // trades of the same calendar week (any coin) are resampled together: they are not independent
  if (v.length < 2) return [NaN, NaN, NaN]; const wk = new Map();
  T.forEach((x, k) => { const w = Math.floor(x.t / 604800); if (!wk.has(w)) wk.set(w, []); wk.get(w).push(v[k]); });
  const W = [...wk.values()]; let s = seed; const rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647; }, b = [];
  for (let q = 0; q < B; q++) { let sum = 0, n = 0; for (let k = 0; k < W.length; k++) { const w = W[Math.floor(rnd() * W.length)]; for (const r of w) { sum += r; n++; } } b.push(sum / n); }
  b.sort((x, y) => x - y); return [b[Math.floor(0.025 * B)], b[Math.floor(0.975 * B) - 1], b.filter((x) => x > 0).length / B];
}
const netR = (T, fee) => T.map((x) => x.R - (fee / 100) * x.fill / x.unit);
function summarize(trades, fees = [0, 0.04, 0.1]) {
  const T = trades.filter((x) => x.filled), row = { orders: trades.length, trades: T.length };
  if (!T.length) return row;
  row.fill = Math.round(100 * T.length / trades.length) + '%';
  for (const f of fees) { const v = netR(T, f), [lo, hi, p] = weeklyBootstrap(T, v); row['fee' + f] = { avgR: +mean(v).toFixed(3), lo: +lo.toFixed(3), hi: +hi.toFixed(3), pPos: +p.toFixed(2), pf: +pf(v).toFixed(2), win: Math.round(100 * v.filter((r) => r > 0).length / v.length) + '%' }; }
  const T70 = T.filter((x) => x.score >= 70); row.score70 = { trades: T70.length, avgR0: T70.length ? +mean(netR(T70, 0)).toFixed(3) : null, avgR10: T70.length ? +mean(netR(T70, 0.1)).toFixed(3) : null };
  return row;
}
module.exports = { runMethods, summarize, weeklyBootstrap, netR, mean, pf, METHODS };

// ---------------------------------------------------------------- command line
if (require.main === module) {
  const a = process.argv.slice(2), pos = [], opt = {}; for (let i = 0; i < a.length; i++) { if (a[i].startsWith('--')) opt[a[i].slice(2)] = a[++i]; else pos.push(a[i]); }
  const [file, id, tf] = pos; if (!file || !id || !tf) { console.log('Usage: npx tsx --tsconfig tests/tsconfig.json tests/audit/methods_backtest.js <file.csv> <symbolId> <timeframeSeconds> [--step 3] [--cost 0.03] [--out folder] [--tz 0]'); process.exit(1); }
  const gran = Number(tf), step = Number(opt.step ?? 3), cost = Number(opt.cost ?? 0.03), through = Number(opt.through ?? 0), only = opt.only ? opt.only.split(',') : undefined;
  const raw = parseCsv(fs.readFileSync(file, 'utf8'), Number(opt.tz ?? 0)).candles, g0 = medianStep(raw);
  if (gran < g0 || gran % g0) { console.log('Timeframe ' + gran + 's cannot be built from ' + g0 + 's candles.'); process.exit(1); }
  const c = gran === g0 ? raw : resample(raw, gran, g0), hg = core.HTF[gran], h = hg && hg % g0 === 0 && hg > g0 ? resample(raw, hg, g0) : undefined;
  const sess = /^frx|^OTC/.test(id), t0 = Date.now();
  console.log(`${path.basename(file)}  ${id}  ${gran}s  ${c.length} candles  ${new Date(c[0].t * 1000).toISOString().slice(0, 10)} -> ${new Date(c[c.length - 1].t * 1000).toISOString().slice(0, 10)}  step ${step}  cost ${cost} ATR  fill-through ${through} ATR`);
  const res = runMethods(c, h, gran, { step, sess, cost, only, through });
  console.log(`done in ${((Date.now() - t0) / 1000).toFixed(0)} s.  avgR = average R per trade after the stated exchange fee (round trip), R against the planned stop; [95% interval, weekly blocks]\n`);
  console.log('method      orders trades |  fee 0%                        |  fee 0.04%                     |  fee 0.10%                            | score>=70 (n, avgR@0 / @0.10)');
  for (const [name, trades] of Object.entries(res)) {
    const r = summarize(trades), cell = (k) => (r[k] ? (String(r[k].avgR).padStart(6) + ' [' + r[k].lo + ', ' + r[k].hi + ']').padEnd(30) : ''.padEnd(30));
    const f10 = r['fee0.1'], s70 = r.score70;
    console.log(name.padEnd(11) + ' ' + String(r.orders).padStart(6) + ' ' + String(r.trades).padStart(6) + ' | ' + cell('fee0') + ' | ' + cell('fee0.04') + ' | ' + cell('fee0.1') + ' pf ' + (f10 ? f10.pf : '-') + ' | ' + (s70 ? s70.trades + ', ' + s70.avgR0 + ' / ' + s70.avgR10 : ''));
  }
  if (opt.out) { fs.mkdirSync(opt.out, { recursive: true }); const name = path.basename(file).replace(/\.csv$/i, ''); fs.writeFileSync(path.join(opt.out, name + (through ? '_through' + through : '') + '_methods.json'), JSON.stringify({ file: path.basename(file), id, gran, step, cost, through, methods: Object.fromEntries(Object.entries(res).map(([k, v]) => [k, v.map((x) => ({ t: x.t, side: x.side, score: x.score, status: x.status, filled: x.filled, ...(x.filled ? { R: x.R, bars: x.bars, exit: x.exit, fill: x.fill, unit: x.unit } : {}) }))])) })); console.log('\nsaved ' + opt.out); }
}
