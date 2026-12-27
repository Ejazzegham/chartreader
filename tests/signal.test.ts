import { zonesOf, track, advance, build, Setup } from '../src/signal';
import type { Candle } from '../src/markets';

let fails = 0;
const ok = (c: unknown, m: string) => { if (!c) { fails++; console.log('FAIL', m); } else console.log('ok  ', m); };
const bar = (t: number, o: number, h: number, l: number, c: number): Candle => ({ t: t * 900, o, h, l, c });

// quiet candles, a strong candle that leaves a gap between 100.5 and 103, then price holds above it
const gap: Candle[] = [];
for (let i = 0; i < 20; i++) gap.push(bar(i, 100, 100.5, 99.5, 100));
gap.push(bar(20, 100, 105, 100, 104.5), bar(21, 104.5, 106, 103, 105), bar(22, 105, 106, 104, 105));
const withForming = (c: Candle[]) => [...c, bar(c.length, 105, 105, 105, 105)];
ok(zonesOf(withForming(gap)).bullFvg?.hi === 103, 'an untouched fair value gap is offered');
ok(zonesOf(withForming([...gap, bar(23, 105, 105.5, 102, 105)])).bullFvg === null, 'a gap price already came back into is not offered again');

const mk = (over: Partial<Setup> = {}): Setup => ({ side: 1, t: 0, zt: 0, entry: 100, sl: 99, tp1: 102, tp2: 103, status: 'waiting', tp1Hit: false, ...over });
ok(track(mk(), [bar(0, 101, 101, 101, 101), bar(97, 101, 101, 99.5, 100)]).status === 'expired', 'an order older than 96 candles cannot fill');
ok(track(mk(), [bar(0, 101, 101, 101, 101), bar(5, 101, 101, 99.5, 100)]).status === 'active', 'a young order fills');

const late = Array.from({ length: 200 }, (_, i) => bar(1000 + i, 101, 101.5, 100.5, 101));
ok(track(mk(), late).status === 'expired', 'a waiting order older than the history is closed');
ok(track(mk({ status: 'active' }), late).status === 'stale', 'a running trade older than the history is closed as stale');
ok(track(mk(), late.slice(0, 50)).status === 'waiting', 'a short history proves nothing');

const next = mk({ t: 900 * 1199, zt: 900 * 1100, entry: 100.2 });
ok(advance(mk(), { setup: next, dir: 1 }, late, 900) === next, 'a stale order no longer blocks a new setup');
ok(advance(mk({ t: late[198].t }), { setup: null, dir: -1 }, late, 900)?.status === 'cancelled', 'an unfilled order is cancelled when the trend turns');
ok(build([], [], [], 900).setup === null, 'no data, no setup');

if (fails) process.exit(1);

// break-even: TP1 first, then price comes back to the entry
const be = track(mk({ status: 'active' }), [bar(0, 101, 101, 101, 101), bar(1, 101, 101, 99.8, 100), bar(2, 100, 102.2, 100.5, 102), bar(3, 102, 102, 99.9, 100)]);
ok(be.status === 'be' && be.end === 100 && be.beT === 1800, 'after TP1 the stop moves to entry');
if (fails) process.exit(1);
