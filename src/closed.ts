import type { Candle } from './markets';

// Pure closed-candle helpers (no platform imports, so the analysis can be tested in Node).
export const isForming = (c: Candle[], nowMs: number): boolean => {
  if (c.length < 2) return false;
  const g = granOf(c), last = c[c.length - 1];
  return g > 0 && nowMs / 1000 < last.t + g && nowMs / 1000 >= last.t;
};

export const closedCandles = (c: Candle[], nowMs: number): Candle[] => (isForming(c, nowMs) ? c.slice(0, -1) : c);

// Candles that are still being drawn. The last candle is "forming" while the clock has not reached its end.
export const granOf = (c: Candle[]): number => {
  const d: number[] = [];
  for (let i = Math.max(1, c.length - 20); i < c.length; i++) { const g = c[i].t - c[i - 1].t; if (g > 0) d.push(g); }
  if (!d.length) return 0;
  d.sort((p, q) => p - q);
  return d[Math.floor(d.length / 2)];
};
