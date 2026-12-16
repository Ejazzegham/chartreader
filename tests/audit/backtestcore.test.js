// Tests for worker/src/server/backtest-core.js (the engine behind both backtest scripts).
// Run:  node tests/audit/backtestcore.test.js        (no internet needed)
const { simulate } = require('../../worker/src/server/backtest-core');
let fails = 0; const ok = (c, m) => { if (!c) { fails++; console.log('FAIL', m); } else console.log('PASS', m); };

function series(seed, len) { // same seeded random market as the other audit tests
  let s = seed * 7919 + 13; const r = () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; let p = 100, dir = 1, leg = 0; const c = []; const t0 = 1_760_000_000;
  for (let i = 0; i < len; i++) { if (leg <= 0) { dir = r() < 0.55 ? dir : -dir; leg = 10 + Math.floor(r() * 40); } leg--; const o = p; p += dir * (0.15 + r() * 0.35) + (r() - 0.5) * 0.4; c.push({ t: t0 + i * 900, o, c: p, h: Math.max(o, p) + r() * 0.3, l: Math.min(o, p) - r() * 0.3, v: 1000 + r() * 1000 }); }
  return c;
}
const c = series(11, 2500), base = { step: 3, gate: false, id: 'R_100', cat: 'deriv' };
const sum = (t) => t.filter((x) => x.filled).reduce((a, x) => a + x.R, 0);

// 1. Nothing changes unless an option is given: numbers captured from the engine BEFORE plannedRisk / feePct existed.
const t0 = simulate(c, undefined, 900, base), f0 = t0.filter((x) => x.filled);
ok(t0.length === 107 && f0.length === 15, `default run unchanged: 107 orders, 15 filled (got ${t0.length} / ${f0.length})`);
ok(Math.abs(sum(t0) - -7.273625837) < 1e-8, `default run unchanged: total R = -7.273625837 (got ${sum(t0).toFixed(9)})`);
ok(Math.abs(Math.min(...f0.map((x) => x.R)) - -1.052115509) < 1e-8, 'default run unchanged: worst trade -1.052115509 R');
ok(JSON.stringify(simulate(c, undefined, 900, { ...base, plannedRisk: false, feePct: 0 })) === JSON.stringify(t0), 'passing the new options with their default values changes nothing');

// 2. Fee law: with the same trades, every trade loses exactly feePct % of the fill price, expressed in R of its unit.
const p0 = simulate(c, undefined, 900, { ...base, plannedRisk: true, feePct: 0 }), p1 = simulate(c, undefined, 900, { ...base, plannedRisk: true, feePct: 0.1 });
const a = p0.filter((x) => x.filled), b = p1.filter((x) => x.filled);
ok(a.length === b.length && a.length > 0 && a.every((x, i) => x.t === b[i].t && x.side === b[i].side), `a fee never changes which trades are taken (${a.length} trades)`);
ok(a.every((x, i) => Math.abs((x.R - b[i].R) - (0.1 / 100) * x.fill / x.unit) < 1e-9), 'fee law exact: R drops by feePct/100 x fill / unit on every trade');
ok(b.every((x, i) => x.R < a[i].R), 'a positive fee makes every single trade worse');

// 3. Planned-risk R is anchored to the planned stop distance, so a gap fill next to the stop cannot blow R up.
const worst = Math.min(...a.map((x) => x.R)), best = Math.max(...a.map((x) => x.R));
ok(worst > -2 && best < 12, `planned-risk R stays in a sane range (worst ${worst.toFixed(2)}, best ${best.toFixed(2)})`);
ok(a.every((x) => x.unit > 0 && isFinite(x.unit)), 'every trade carries a positive, finite risk unit');
// 4. Conservative fills: with `through`, a limit order that price only TOUCHES does not fill; one that trades through it does.
{
  const { execute } = require('../../worker/src/server/backtest-core');
  const mk = (low2) => { const c = []; for (let k = 0; k < 40; k++) c.push({ t: 1e9 + k * 3600, o: 101, h: 101.4, l: 100.6, c: 101, v: 1 }); c[11] = { t: 1e9 + 11 * 3600, o: 100.5, h: 101, l: low2, c: 100.8, v: 1 }; return c; };
  const cb = { side: 'buy', entry: 100, sl: 98, tps: [101.6, 103, 104], plan: { status: 'wait-trigger' }, score: 80, grade: 'A', basis: 'x' };
  const touch = execute(mk(100), 10, cb, 1, {}), touchThrough = execute(mk(100), 10, cb, 1, { through: 0.1 }), thru = execute(mk(99.8), 10, cb, 1, { through: 0.1 });
  ok(touch.trade.filled && touch.trade.fill === 100, 'default: a candle that only touches the entry fills the order at the entry price');
  ok(!touchThrough.trade.filled && touchThrough.trade.why === 'expired', 'through 0.1 ATR: the same touch does NOT fill (order expires)');
  ok(thru.trade.filled && thru.trade.fill === 100, 'through 0.1 ATR: a candle trading 0.2 through the entry fills at the entry price');
}
console.log(fails ? fails + ' FAILED' : 'all backtest-core tests passed'); process.exit(fails ? 1 : 0);
