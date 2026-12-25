// Market structure (BOS / CHoCH), candlestick patterns and double top / bottom. CLOSED candles only.
import type { Candle } from './markets';
import { atr, pivots } from './ta';

export type Read = { dir: 1 | -1 | 0; structure: string; pattern: string };
const flip = (c: Candle[]) => c.map((k) => ({ ...k, o: -k.o, h: -k.l, l: -k.h, c: -k.c }));

// A close beyond the last confirmed swing is a break: BOS continues the direction, CHoCH turns it.
export function structure(c: Candle[], k = 2) {
  const { hi, lo } = pivots(c, k);
  let dir: 1 | -1 | 0 = 0, label = '—', a = 0, b = 0, h: number | undefined, l: number | undefined;
  for (let i = 0; i < c.length; i++) {
    while (a < hi.length && hi[a].i + k < i) h = hi[a++].p; // a swing is known only k candles later
    while (b < lo.length && lo[b].i + k < i) l = lo[b++].p;
    if (h !== undefined && c[i].c > h) { label = dir === -1 ? 'CHoCH up' : 'BOS up'; dir = 1; h = undefined; }
    else if (l !== undefined && c[i].c < l) { label = dir === 1 ? 'CHoCH down' : 'BOS down'; dir = -1; l = undefined; }
  }
  return { dir, label };
}

// Bullish shapes only; bearish ones are the same test on mirrored candles.
function bullish(c: Candle[], a: number): string {
  const x = c[c.length - 1], p = c[c.length - 2], q = c[c.length - 3];
  const body = (k: Candle) => Math.abs(k.c - k.o);
  if (q.c < q.o && body(q) > a * 0.6 && body(p) < body(q) * 0.35 && x.c > x.o && x.c > (q.o + q.c) / 2) return 'star';
  if (p.c < p.o && x.c > x.o && x.c >= p.o && x.o <= p.c && body(x) > body(p) && body(x) > a * 0.4) return 'engulfing';
  const low = Math.min(x.o, x.c) - x.l, up = x.h - Math.max(x.o, x.c);
  if (x.h - x.l >= a * 0.8 && low >= body(x) * 2 && low >= up * 2) return 'pin';
  return '';
}
function doubleBottom(c: Candle[], a: number): boolean {
  const lo = pivots(c).lo, q = lo[lo.length - 2], p = lo[lo.length - 1];
  if (!q || p.i < c.length - 20 || p.i - q.i < 5 || Math.abs(p.p - q.p) > a * 0.3) return false;
  const neck = Math.max(...c.slice(q.i, p.i + 1).map((k) => k.h));
  return c[c.length - 1].c > neck && c.slice(p.i, -1).every((k) => k.c <= neck); // confirmed by this candle
}

export function read(data: Candle[]): Read {
  const c = data.slice(0, -1);
  if (c.length < 30) return { dir: 0, structure: '—', pattern: '—' };
  const a = atr(c), m = flip(c), s = structure(c);
  const names: Record<string, [string, string]> = { star: ['Morning star', 'Evening star'], engulfing: ['Bullish engulfing', 'Bearish engulfing'], pin: ['Hammer / pin bar', 'Shooting star / pin bar'] };
  const found: string[] = [];
  if (doubleBottom(c, a)) found.push('Double bottom');
  if (doubleBottom(m, a)) found.push('Double top');
  const up = bullish(c, a), down = bullish(m, a);
  if (up) found.push(names[up][0]); else if (down) found.push(names[down][1]);
  return { dir: s.dir, structure: s.label, pattern: found.join(', ') || '—' };
}
