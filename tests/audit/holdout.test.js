// Tests for tests/audit/holdout.js: it confirms only a method that meets EVERY pre-registered criterion, and rejects each way of falling short.
// Run:  node tests/audit/holdout.test.js
const { evaluate } = require('./holdout');
let fails = 0; const ok = (c, m) => { if (!c) { fails++; console.log('FAIL', m); } else console.log('PASS', m); };
const SPLIT = Date.UTC(2025, 11, 5) / 1000, DAY = 86400;
let seed = 7; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
// n trades spread over two periods; each trade R = mean + noise; price 100, planned risk 1 (so a fee of 0.1 % costs 0.1 R)
const mk = (n1, n2, m1, m2, noise = 0.3) => {
  const out = [];
  for (let k = 0; k < n1; k++) out.push({ t: SPLIT - (k + 1) * 1.3 * DAY, sym: 'AAA', R: m1 + (rnd() - 0.5) * 2 * noise, fill: 100, unit: 1, exit: 'stop' });
  for (let k = 0; k < n2; k++) out.push({ t: SPLIT + k * 1.3 * DAY, sym: 'AAA', R: m2 + (rnd() - 0.5) * 2 * noise, fill: 100, unit: 1, exit: 'tp3' });
  return out;
};
const fee0 = () => 0, fee = (f) => () => f;
const opt = { splitT: SPLIT, minTrades: 100 };

let r = evaluate(mk(80, 80, 0.4, 0.4), fee0, opt);
ok(r.verdict === 'CONFIRMED' && r.c1 && r.c2 && r.c3, `a clearly profitable method with 160 trades in both periods is CONFIRMED (net ${r.net.toFixed(2)}, interval ${r.lo.toFixed(2)}..${r.hi.toFixed(2)})`);
r = evaluate(mk(80, 80, 0.4, -0.05), fee0, opt);
ok(r.verdict === 'NOT CONFIRMED' && !r.c3, 'profitable overall but negative in the second period is NOT CONFIRMED (period rule)');
r = evaluate(mk(30, 30, 0.4, 0.4), fee0, opt);
ok(r.verdict === 'NOT CONFIRMED' && !r.c1 && r.c2, `only 60 trades is NOT CONFIRMED even though the result looks good (minimum-trades rule, n = ${r.n})`);
r = evaluate(mk(60, 60, 0.02, 0.02, 1.5), fee0, opt);
ok(r.verdict === 'NOT CONFIRMED' && !r.c2, `a tiny positive average inside a wide interval is NOT CONFIRMED (${r.net.toFixed(3)} [${r.lo.toFixed(2)}, ${r.hi.toFixed(2)}])`);
r = evaluate(mk(80, 80, 0.15, 0.15), fee(0.2), opt);
ok(r.verdict === 'NOT CONFIRMED' && r.net < 0 && r.gross > 0, `a method that earns 0.15 R before costs loses to a 0.2 R fee: gross ${r.gross.toFixed(2)}, net ${r.net.toFixed(2)}`);
// fee law: net = R - fee/100 x fill / unit, exactly
const one = [{ t: SPLIT + 1, sym: 'AAA', R: 0.5, fill: 100, unit: 2, exit: 'stop' }, { t: SPLIT + 2, sym: 'AAA', R: 0.5, fill: 100, unit: 2, exit: 'stop' }];
r = evaluate(one, fee(0.1), { splitT: SPLIT, minTrades: 1 });
ok(Math.abs(r.net - (0.5 - 0.1 / 100 * 100 / 2)) < 1e-12 && Math.abs(r.feeR - 0.05) < 1e-12, 'the fee law is exact: 0.1 % of a price of 100 on a risk of 2 costs 0.05 R per trade');
const mixed = [{ ...one[0], sym: 'AAA' }, { ...one[1], sym: 'BBB' }];
r = evaluate(mixed, (s) => (s === 'BBB' ? 0.2 : 0.1), { splitT: SPLIT, minTrades: 1 });
ok(Math.abs(r.net - (0.5 - (0.05 + 0.1) / 2)) < 1e-12, 'a fee can be set per symbol (for example silver costs more than a currency pair)');
r = evaluate(mk(80, 80, 0.4, 0.4), fee0, opt);
ok(r.half === r.gross && r.double === r.gross, 'with a zero fee, the half-fee and double-fee sensitivities equal the gross result');
console.log(fails ? fails + ' FAILED' : 'all hold-out tool tests passed'); process.exit(fails ? 1 : 0);
