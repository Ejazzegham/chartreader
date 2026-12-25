// Page logic: trend, zones and the M15 breakout signal (not proven to be profitable).
import type { Candle } from './markets';
export type Trade = { side: 1 | -1; t: number; entry: number; sl: number; tp: number; R?: number };
const ema = (v: number[], n: number) => { let e = v[0]; return v.map((x) => (e += (2 / (n + 1)) * (x - e))); };
const flip = (c: Candle[]) => c.map((k) => ({ t: k.t, o: -k.o, h: -k.l, l: -k.h, c: -k.c })); // sells = buys on mirrored prices
export function trend(c: Candle[]): 1 | -1 | 0 {
  if (c.length < 50) return 0;
  const cl = c.map((k) => k.c), a = ema(cl, 20), b = ema(cl, 50), i = c.length - 2; // last CLOSED candle
  // price AND the 20 EMA must be on the same side of the 50 EMA, so one candle cannot flip the trend
  return cl[i] > b[i] && a[i] > b[i] ? 1 : cl[i] < b[i] && a[i] < b[i] ? -1 : 0;
}
export function breakout(m15: Candle[], d1: Candle[], forex: boolean): Trade[] {
  const out: Trade[] = [];
  for (const side of [1, -1] as const) {
    const c = side === 1 ? m15 : flip(m15), d = side === 1 ? d1 : flip(d1), e = ema(d.map((k) => k.c), 20);
    let atr = 0, busy = -1;
    const hh = (i: number) => Math.max(...c.slice(i - 55, i).map((k) => k.h));
    for (let i = 0; i < c.length - 1; i++) {
      const p = i ? c[i - 1].c : c[0].c;
      const tr = Math.max(c[i].h - c[i].l, Math.abs(c[i].h - p), Math.abs(c[i].l - p));
      atr = i ? atr + (tr - atr) / 14 : tr;
      const f = i + 1, when = c[i].t + 900;
      if (i < 210 || f <= busy || c[f].t - when > 3600) continue;
      if (!(c[i].c > hh(i) && c[i - 1].c <= hh(i - 1))) continue;
      let j = d.length - 1; while (j >= 0 && d[j].t + 86400 > when) j--;
      if (j < 1 || !(d[j].c > e[j] && e[j] > e[j - 1])) continue;
      const hour = Math.floor((c[f].t % 86400) / 3600);
      if (forex && (hour < 7 || hour >= 20)) continue;
      const entry = c[f].o, risk = 2.5 * atr, sl = entry - risk, tp = entry + 3 * risk;
      let R: number | undefined; busy = c.length;
      for (let x = f; x < c.length - 1; x++) { // closed candles only; stop first if both are touched
        if (c[x].l <= sl) R = (Math.min(sl, c[x].o) - entry) / risk;
        else if (x > f && c[x].h >= tp) R = 3;
        else if (c[x].t >= c[f].t + 90000) R = (c[x].c - entry) / risk;
        if (R !== undefined) { busy = x; break; }
      }
      out.push({ side, t: c[f].t, entry: side * entry, sl: side * sl, tp: side * tp, R });
    }
  }
  return out.sort((a, b) => a.t - b.t);
}
// Untouched order block behind the latest break in the trend's direction, plus nearest swing levels.
export function zones(c: Candle[], side: 1 | -1) {
  const b = side === 1 ? c : flip(c);
  const pivot = (i: number, key: 'h' | 'l', s: number) => [1, 2].every((k) => s * b[i][key] > s * b[i - k][key] && s * b[i][key] > s * b[i + k][key]);
  let hi = -1, used = -1, poi: [number, number] | null = null;
  for (let i = 5; i < b.length - 1; i++) {
    if (pivot(i - 3, 'h', 1)) hi = i - 3;
    if (poi && b[i].l <= Math.max(side * poi[0], side * poi[1])) poi = null;
    if (hi < 0 || hi === used || b[i].c <= b[hi].h) continue;
    used = hi; let low = hi; for (let k = hi; k <= i; k++) if (b[k].l < b[low].l) low = k;
    for (let k = low; k > Math.max(low - 6, 0); k--) if (b[k].c < b[k].o) { poi = [side * b[k].h, side * b[k].l]; break; }
  }
  let sh: number | undefined, sl: number | undefined;
  for (let i = c.length - 3; i >= 2 && (sh === undefined || sl === undefined); i--) {
    const at = (key: 'h' | 'l', s: number) => [1, 2].every((k) => s * c[i][key] > s * c[i - k][key] && s * c[i][key] > s * c[i + k][key]);
    if (sh === undefined && at('h', 1)) sh = c[i].h;
    if (sl === undefined && at('l', -1)) sl = c[i].l;
  }
  return { poi, sh, sl };
}
