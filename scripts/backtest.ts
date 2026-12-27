// Replays the Analysis page's own rules (src/signal.ts) over past M15 candles, one candle at a time, with no look-ahead.
// Use it before and after every rule change.
//
//   npx tsx scripts/backtest.ts EURUSD_M15.csv --spread 0.00008 [--tf 3600] [--symbol frxEURUSD]
//
// CSV: a header line, then date,open,high,low,close (oldest first). --spread is in the same units as the prices.
// Choose rules using older years only, then check them ONCE on newer years.
import fs from 'fs';
import { build, advance, track, isOpen, HIGHER, Setup } from '../src/signal';
import type { Candle } from '../src/markets';

const args = process.argv.slice(2);
const opt = (name: string, def: string) => { const i = args.indexOf(`--${name}`); return i >= 0 ? args[i + 1] : def; };
const file = args[0], tf = opt('tf', '3600'), symbol = opt('symbol', ''), spread = Number(opt('spread', 'NaN'));
if (!file || !HIGHER[tf] || +tf < 900 || !(spread >= 0)) {
  console.log('Usage: npx tsx scripts/backtest.ts <M15.csv> --spread <price units> [--tf 900|1800|3600|7200|14400] [--symbol frxEURUSD]');
  process.exit(1);
}

const m15: Candle[] = fs.readFileSync(file, 'utf8').trim().split(/\r?\n/).slice(1).map((line) => {
  const [d, o, h, l, c] = line.split(',');
  const t = /^\d+$/.test(d) ? +d : Date.parse(d.replace(' ', 'T') + 'Z') / 1000;
  return { t, o: +o, h: +h, l: +l, c: +c };
});

// The candles the page would hold when M15 candle i+1 opens: closed candles plus the forming one.
function viewer(gran: number, count: number) {
  const bars: Candle[] = [], first: number[] = [];
  m15.forEach((k, i) => {
    const t = k.t - (k.t % gran), b = bars[bars.length - 1];
    if (b && b.t === t) { b.h = Math.max(b.h, k.h); b.l = Math.min(b.l, k.l); b.c = k.c; }
    else { bars.push({ t, o: k.o, h: k.h, l: k.l, c: k.c }); first.push(i); }
  });
  let p = 0;
  return (i: number): Candle[] => {
    const next = m15[i + 1], t = next.t - (next.t % gran);
    while (p < bars.length && bars[p].t < t) p++;
    const out = bars.slice(Math.max(0, p - (count - 1)), p), f = { t, o: next.o, h: next.o, l: next.o, c: next.o };
    if (p < bars.length && bars[p].t === t && first[p] <= i) {
      f.o = m15[first[p]].o;
      for (let j = first[p]; j <= i; j++) { f.h = Math.max(f.h, m15[j].h); f.l = Math.min(f.l, m15[j].l); }
    }
    out.push(f);
    return out;
  };
}

const gran = +tf, [a, b] = HIGHER[tf];
const entryTf = viewer(gran, tf === '900' ? 1000 : 400), high1 = viewer(+a, 400), high2 = viewer(+b, 400);
type Trade = { year: number; risk: number; tp1: boolean; tp2: boolean };
const trades: Trade[] = [], counted = new Set<number>();
let setup: Setup | null = null;

for (let i = 0; i < m15.length - 1; i++) {
  const now = m15[i + 1].t;
  if (now - (now % gran) === m15[i].t - (m15[i].t % gran)) continue; // act once per closed entry candle
  const c = entryTf(i);
  const tracked: Setup | null = setup ? track(setup, c, gran) : null;
  if (tracked && !isOpen(tracked) && (tracked.status === 'won' || tracked.status === 'lost') && !counted.has(tracked.t)) {
    counted.add(tracked.t);
    trades.push({ year: new Date(tracked.t * 1000).getUTCFullYear(), risk: Math.abs(tracked.entry - tracked.sl), tp1: tracked.tp1Hit || tracked.status === 'won', tp2: tracked.status === 'won' });
  }
  setup = advance(tracked, build(c, high1(i), high2(i), gran, now, { symbol, spread }), c, gran);
}

// R = profit in units of the amount risked. Two simple exits: everything at TP1 (+2R) or everything at TP2 (+3R).
function report(label: string, list: Trade[]) {
  const n = list.length;
  if (!n) return console.log(`${label}: no trades`);
  const line = (name: string, win: (t: Trade) => boolean, reward: number) => {
    const r = list.map((t) => (win(t) ? reward : -1) - spread / t.risk);
    const avg = r.reduce((s, v) => s + v, 0) / n, sd = Math.sqrt(r.reduce((s, v) => s + (v - avg) ** 2, 0) / n);
    return `${name}: win ${((100 * list.filter(win).length) / n).toFixed(1)}%, ${avg >= 0 ? '+' : ''}${avg.toFixed(3)}R ± ${(sd / Math.sqrt(n)).toFixed(3)}`;
  };
  console.log(`${label.padEnd(6)} ${String(n).padStart(5)} trades | ${line('TP1', (t) => t.tp1, 2)} | ${line('TP2', (t) => t.tp2, 3)}`);
}
report('ALL', trades);
for (const y of [...new Set(trades.map((t) => t.year))].sort()) report(String(y), trades.filter((t) => t.year === y));
console.log('After spread. Swap, commission and slippage are NOT included. An average within 2x the ± figure of zero is not an edge.');
