// The server clock. Candles carry SERVER time (Deriv), but the countdown, "is this candle still forming" and every "how old is this price" check used the clock
// of the device. A device clock that is only 10 seconds off made the countdown wrong and let a half-finished candle count as closed (or a closed one as
// still forming). Every live tick from the feed says what time it is on the server; this file keeps the difference and hands out the corrected time.
let skewMs = 0;
let samples: number[] = [];
const lastTick = new Map<string, number>(); // symbol -> server time (ms) of the newest live tick

// The tick arrives a moment AFTER it happened (network + the whole-second rounding), so every sample is a little too small.
// The largest of the newest samples is the closest to the truth.
export function noteServerEpoch(epochSec: number, sym?: string, nowMs = Date.now()) {
  if (!(epochSec > 1e9) || !isFinite(epochSec)) return;
  if (sym) lastTick.set(sym, epochSec * 1000);
  const d = epochSec * 1000 - nowMs;
  if (Math.abs(d) > 10 * 60e3) return; // a stale tick (weekend, closed market) or garbage: never move the clock for it
  samples.push(d); if (samples.length > 20) samples = samples.slice(-20);
  skewMs = Math.max(...samples);
}
export const clockSkewMs = () => skewMs;
// Time on the server clock, in ms.
export const nowSrv = (nowMs = Date.now()) => nowMs + skewMs;
// Seconds since the newest live tick of this symbol (undefined: no live tick seen yet, e.g. the backup feed is in use).
export const tickAgeSec = (sym: string, nowMs = Date.now()): number | undefined => {
  const t = lastTick.get(sym);
  return t === undefined ? undefined : Math.max(0, (nowSrv(nowMs) - t) / 1000);
};
export const resetClock = () => { skewMs = 0; samples = []; lastTick.clear(); };
