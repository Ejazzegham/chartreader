import { analyzeAll } from '../src/refine';
import { methodSetups } from '../src/methodSetups';
let fails = 0;
const ok = (name: string, c: boolean) => { console.log((c ? 'PASS ' : 'FAIL ') + name); if (!c) fails++; };
let seed = 11; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
const mk = (n: number, drift: number, vol: boolean) => { let p = 100; const t0 = 1_760_000_000 - (1_760_000_000 % 3600); return Array.from({ length: n }, (_, i) => { const o = p; p += drift + Math.sin(i / 9) * 0.35 + (rnd() - 0.5) * 0.9; return { t: t0 + i * 900, o, c: p, h: Math.max(o, p) + rnd() * 0.4, l: Math.min(o, p) - rnd() * 0.4, ...(vol ? { v: 100 + rnd() * 200 } : {}) }; }); };
const count: Record<string, number> = { PR: 0, Liquidity: 0, Momentum: 0 };
let bad = 0;
for (let k = 0; k < 500; k++) {
  const c = mk(260, (k % 3 - 1) * 0.12, k % 2 === 0), a = analyzeAll(c, new Date('2026-10-07T13:00:00Z'));
  const s = methodSetups(a, c, 70, ['PR', 'Liquidity', 'Momentum']);
  for (const x of s) {
    for (const m of [x.method, ...x.also]) if (m in count) count[m]++;
    const d = x.side === 'buy' ? 1 : -1;
    const fine = [x.entry, x.sl, ...x.tps, ...x.rr, x.score].every(Number.isFinite) && (x.entry - x.sl) * d > 0 && (x.tps[0] - x.entry) * d > 0 && (x.tps[1] - x.tps[0]) * d > 0 && (x.tps[2] - x.tps[1]) * d > 0 && x.score >= 70 && x.score <= 100 && x.why.length > 0;
    if (!fine) { bad++; console.log('bad', x.method, x.side, x.entry, x.sl, x.tps); }
  }
}
console.log('found', JSON.stringify(count));
ok('every new-method setup has finite levels, stop on the right side, ordered targets', bad === 0);
ok('only the ticked methods are read (Momentum alone gives no PR / Liquidity)', (() => { const c = mk(260, 0.12, true), a = analyzeAll(c, new Date('2026-10-07T13:00:00Z')); return methodSetups(a, c, 70, ['Momentum']).every((x) => x.method === 'Momentum' && !x.also.length); })());
if (fails) { console.log(fails + ' FAILED'); process.exit(1); }
console.log('scan methods tests passed');
