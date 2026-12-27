import type { Candle } from './markets';

// Scalping signal for M1 / M5. A signal is read from a CLOSED candle and entered at the next open, so it never repaints.
export type ScalpRule = 'fade' | 'rsi2' | 'breakout' | 'pullback';
export type ScalpTrade = { t: number; side: 1 | -1; entry: number; sl: number; tp: number; held: number; status: 'open' | 'won' | 'lost' | 'be' | 'timeout'; R: number; arm: number; beT?: number; endT?: number; end?: number; poi: { lo: number; hi: number; t: number } };
export const STOP = 1.5, TARGET = 1.5, HOLD = 20, ARM = 1; // break-even: stop moves to entry once price is ARM ATRs in profit
// stop and target in ATRs, longest trade in candles

// The last candle may still be forming: it is used for entry and exits, never for a signal.
export function scalp(c: Candle[], gran: number, rule: ScalpRule = 'fade', arm = ARM): ScalpTrade[] {
  const out: ScalpTrade[] = [];
  if (c.length < 210) return out;
  let e9 = c[0].c, e21 = e9, e200 = e9, atr = 0, up = 0, dn = 0, free = 0;
  for (let i = 0; i < c.length - 1; i++) {
    const k = c[i], p = i ? c[i - 1].c : k.c, tr = Math.max(k.h - k.l, Math.abs(k.h - p), Math.abs(k.l - p));
    e9 += 0.2 * (k.c - e9); e21 += (2 / 22) * (k.c - e21); e200 += (2 / 201) * (k.c - e200);
    atr += (tr - atr) / 14; up += (Math.max(k.c - p, 0) - up) / 2; dn += (Math.max(p - k.c, 0) - dn) / 2;
    if (i < 200 || i < free || !(atr > 0) || c[i + 1].t - k.t > gran * 3) continue;
    let side = 0;
    if (rule === 'fade') { // price stretched 2.5 standard deviations from its 20-candle average: trade back towards it
      let m = 0, v = 0;
      for (let j = i - 19; j <= i; j++) m += c[j].c / 20;
      for (let j = i - 19; j <= i; j++) v += (c[j].c - m) ** 2 / 20;
      side = k.c < m - 2.5 * Math.sqrt(v) ? 1 : k.c > m + 2.5 * Math.sqrt(v) ? -1 : 0;
    } else if (rule === 'rsi2') {
      const rsi = up + dn ? (100 * up) / (up + dn) : 50;
      side = k.c > e200 && rsi < 5 ? 1 : k.c < e200 && rsi > 95 ? -1 : 0;
    } else if (rule === 'breakout') {
      let h = -Infinity, l = Infinity;
      for (let j = i - 20; j < i; j++) { h = Math.max(h, c[j].h); l = Math.min(l, c[j].l); }
      side = k.c > h && k.c > e200 ? 1 : k.c < l && k.c < e200 ? -1 : 0;
    } else {
      side = e9 > e21 && e21 > e200 && k.l <= e21 && k.c > e9 ? 1 : e9 < e21 && e21 < e200 && k.h >= e21 && k.c < e9 ? -1 : 0;
    }
    if (!side) continue;
    const s = side as 1 | -1, entry = c[i + 1].o, risk = STOP * atr;
    const t: ScalpTrade = { t: c[i + 1].t, side: s, entry, sl: entry - s * risk, tp: entry + s * TARGET * atr, held: 0, status: 'open', R: 0, arm: entry + s * (arm || TARGET) * atr, poi: { lo: c[i].l, hi: c[i].h, t: c[i].t } };
    free = c.length;
    for (let j = i + 1; j < c.length; j++) {
      const b = c[j], o = s * b.o, worst = s > 0 ? b.l : -b.h, best = s > 0 ? b.h : -b.l, R = (x: number) => (x - s * entry) / risk;
      t.held = j - i;
      const stop = t.beT ? entry : t.sl;
      if (worst <= s * stop) { t.status = t.beT ? 'be' : 'lost'; t.end = s * Math.min(s * stop, o); t.R = R(s * t.end); }
      else if (best >= s * t.tp) { t.status = 'won'; t.end = t.tp; t.R = TARGET / STOP; }
      else if (t.held >= HOLD && j < c.length - 1) { t.status = 'timeout'; t.end = b.c; t.R = R(s * b.c); }
      else { if (arm && !t.beT && best >= s * t.arm) t.beT = b.t; continue; } // the moved stop counts from the next candle
      t.endT = b.t;
      free = j; break;
    }
    out.push(t);
  }
  return out;
}
