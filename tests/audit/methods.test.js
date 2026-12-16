// The per-method driver must be faithful: its 'CMB-raw' run must equal core.simulate() exactly, and every method must behave sanely.
// Run:  npx tsx --tsconfig tests/tsconfig.json tests/audit/methods.test.js
const core = require('../../worker/src/server/backtest-core');
const { runMethods, summarize, METHODS } = require('./methods_backtest.js');
let fails = 0; const ok = (c, m) => { if (!c) { fails++; console.log('FAIL', m); } else console.log('PASS', m); };
function series(seed, len) { let s = seed * 7919 + 13; const r = () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; let p = 100, dir = 1, leg = 0; const c = []; const t0 = 1_760_000_000;
  for (let i = 0; i < len; i++) { if (leg <= 0) { dir = r() < 0.55 ? dir : -dir; leg = 10 + Math.floor(r() * 40); } leg--; const o = p; p += dir * (0.15 + r() * 0.35) + (r() - 0.5) * 0.4; c.push({ t: t0 + i * 3600, o, c: p, h: Math.max(o, p) + r() * 0.3, l: Math.min(o, p) - r() * 0.3, v: 1000 + r() * 1000 }); } return c; }
for (const seed of [11, 12, 13]) {
  const c = series(seed, 2500), sim = core.simulate(c, undefined, 3600, { step: 3, gate: false, id: 'x', cat: 'crypto', plannedRisk: true, feePct: 0 });
  const res = runMethods(c, undefined, 3600, { step: 3 });
  ok(JSON.stringify(res['CMB-raw']) === JSON.stringify(sim), `seed ${seed}: CMB-raw equals core.simulate exactly (${sim.length} orders, ${sim.filter((x) => x.filled).length} filled)`);
  if (seed === 11) {
    const names = Object.keys(res); ok(names.length === METHODS.length, 'every method has a run');
    ok(names.filter((n) => res[n].length > 0).length >= 5, `at least 5 methods produce orders on random data (${names.map((n) => n + ':' + res[n].length).join(' ')})`);
    const all = Object.values(res).flat().filter((x) => x.filled);
    ok(all.length > 0 && all.every((x) => isFinite(x.R) && x.unit > 0 && x.fill > 0), 'every filled trade has finite R, positive risk unit and fill');
    ok(Object.values(res).every((tr) => tr.every((x, k) => k === 0 || x.t >= tr[k - 1].t)), 'trades are in time order');
    const s0 = summarize(res['CMB-raw']); ok(s0.trades > 0 && s0.fee0 && s0['fee0.1'].avgR < s0.fee0.avgR, 'a 0.10% fee lowers the average R');
  }
}
console.log(fails ? fails + ' FAILED' : 'all method driver tests passed'); process.exit(fails ? 1 : 0);
