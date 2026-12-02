import { FX_SESSIONS, FxSession, sessionWindows } from './forexHours';
import { fxClosedAt } from './session';

// =====================================================================================
// Forex liquidity curve for the Market Hours page.
// It uses the same four sessions, weights and daylight-saving windows as forexHours.ts, so the curve always agrees
// with the session bars and the "Trading volume" strip: each open session adds its weight (Sydney 1, Tokyo 2, New York 3,
// London 4), eased in and out around its open and close, with a slight dome in the middle of the session.
// London + New York open together add up to 7, which is the busiest time of the day.
// This is a typical-day model, not a live feed. Pure maths, no app imports except the forex week schedule.
// =====================================================================================
export type LiqMix = { s: FxSession; w: number };
export type LiqSample = { f: number; v: number; closed: boolean; mix: LiqMix[] }; // f: 0 to 1 of the day, v: 0 to 1
export type LiqDay = { samples: LiqSample[]; peak: number; quiet: number; overlap: { from: number; to: number } | null; closedSpans: { from: number; to: number }[] };

const STEP = 10 * 60e3, RAMP = 100 * 60e3, FULL = 7;
const smooth = (x: number) => { const c = Math.min(1, Math.max(0, x)); return c * c * (3 - 2 * c); };

/** Band edges tuned to match the page's own volume rule (Low / Moderate / High): they agree on about 95% of the day. */
export const LIQ_LOW = 0.35, LIQ_HIGH = 0.72;
export const liqLevel = (v: number): 'low' | 'medium' | 'high' => (v < LIQ_LOW ? 'low' : v < LIQ_HIGH ? 'medium' : 'high');

export function liquidityDay(start: number, end: number): LiqDay {
  const span = end - start, n = Math.max(1, Math.round(span / STEP));
  const wins = FX_SESSIONS.map((s) => sessionWindows(s, start - 4 * 3600e3, end + 4 * 3600e3));
  const mixAt = (ms: number): LiqMix[] => {
    const out: LiqMix[] = [];
    FX_SESSIONS.forEach((s, i) => {
      for (const w of wins[i]) {
        const k = smooth((ms - (w.start - RAMP / 2)) / RAMP) * smooth((w.end + RAMP / 2 - ms) / RAMP);
        if (k < 0.002) continue;
        const x = Math.min(1, Math.max(0, (ms - w.start) / (w.end - w.start)));
        out.push({ s, w: s.weight * k * (0.82 + 0.18 * Math.sin(Math.PI * x)) });
      }
    });
    return out;
  };
  const samples: LiqSample[] = [];
  for (let i = 0; i <= n; i++) {
    const ms = start + (i / n) * span, closed = fxClosedAt(new Date(ms)), mix = closed ? [] : mixAt(ms);
    samples.push({ f: i / n, v: Math.min(1, mix.reduce((a, m) => a + m.w, 0) / FULL), closed, mix });
  }
  // peak and quietest: the middle of the flat top / flat bottom, so the marker sits where a person would point
  const open = samples.map((s, i) => ({ s, i })).filter((x) => !x.s.closed);
  const mid = (pick: (v: number) => boolean) => { const ids = open.filter((x) => pick(x.s.v)).map((x) => x.i); return ids.length ? ids[Math.floor((ids.length - 1) / 2)] : -1; };
  const hi = open.length ? Math.max(...open.map((x) => x.s.v)) : 0, lo = open.length ? Math.min(...open.map((x) => x.s.v)) : 0;
  const peak = open.length ? mid((v) => v >= hi - 0.01) : -1, quiet = open.length ? mid((v) => v <= lo + 0.01) : -1;
  // London and New York window overlap that falls inside this day
  let overlap: LiqDay['overlap'] = null, best = 0;
  for (const a of wins[2]) for (const b of wins[3]) {
    const s = Math.max(a.start, b.start, start), e = Math.min(a.end, b.end, end);
    if (e - s > best) { best = e - s; overlap = { from: (s - start) / span, to: (e - start) / span }; }
  }
  const closedSpans: LiqDay['closedSpans'] = [];
  let from = -1;
  samples.forEach((s, i) => { if (s.closed && from < 0) from = i; if ((!s.closed || i === n) && from >= 0) { closedSpans.push({ from: samples[from].f, to: s.closed ? 1 : samples[i - 1].f }); from = -1; } });
  return { samples, peak, quiet, overlap, closedSpans };
}
