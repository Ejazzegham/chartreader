import type { Candle } from './markets';
import type { All } from './refine';
import { atr, ema, ladder } from './ta';
import { momentum } from './momentum';
import { QUALITY } from './quality';
import { planEntry } from './entry';
import type { TopDown } from './topdown';

// =====================================================================================
// Every method looks for its own trade. This collects them all with entry, stop, targets and a 0-100 score,
// so the Scanner can show a setup when ANY method finds one at 70 or more (not only when the methods agree).
//   ICT, SMC, Candlestick, Scalping (supply/demand reversal candle, CRT): the method's own score.
//   Pattern: the pattern's quality score.
//   Combined: the merged ICT + SMC + pattern + candle entry from refine.ts.
// Setups that are already over (price through the stop, TP1 reached) or more than 8 ATR away are dropped.
// Setups from different methods that sit on the same entry are merged and list the methods that agree ("also").
// Pure maths, no imports from the app, so the server scanner uses the same rules.
// =====================================================================================
export const SETUP_MIN = 70;

export type MethodSetup = {
  method: 'Combined' | 'ICT' | 'SMC' | 'Pattern' | 'Candle' | 'Scalp' | 'TopDown' | 'VSA Zone' | 'VSA 1-Min' | 'PR' | 'Liquidity' | 'Momentum';
  label: string;                         // what the method saw, for example "Order block + FVG" or "Head and Shoulders (breakout)"
  side: 'buy' | 'sell'; entry: number; sl: number; tps: [number, number, number]; rr: [number, number, number];
  score: number; grade: 'A+' | 'A' | 'B' | 'C'; zone: [number, number];   // zone = [bottom, top]
  why: string[];                         // the reasons the method gives
  plan: { status: string; label: string; trigger: string; cancelIf: string; distAtr: number; inZone: boolean };
  also: string[];                        // other methods with the same trade
};

const gradeOf = (s: number): MethodSetup['grade'] => (s >= 85 ? 'A+' : s >= 70 ? 'A' : s >= 50 ? 'B' : 'C');
const okTexts = (l: { text: string; ok: boolean }[] = [], n = 4) => l.filter((x) => x.ok).slice(0, n).map((x) => x.text);

// only  = the methods the person ticked in the Scanner (every method when left out). A method that is not listed is not read at all,
//         and it can not show up in another setup's "also" list either.
// extra = setups built elsewhere (Top-Down, see topDownSetup below), merged with the same rules.
export function methodSetups(all: All, c: Candle[], min = SETUP_MIN, only?: MethodSetup['method'][], extra: MethodSetup[] = []): MethodSetup[] {
  const use = (m: MethodSetup['method']) => !only || only.includes(m);
  if (c.length < 45 && !extra.length) return [];
  if (c.length < 45) return mergeSame(extra.map((e) => ({ ...e, also: [] })));
  const a = atr(c), price = c[c.length - 1].c, out: MethodSetup[] = [];
  const fmt = (v: number) => v.toFixed(Math.abs(price) >= 100 ? 2 : Math.abs(price) >= 10 ? 3 : 5);
  const push = (method: MethodSetup['method'], label: string, s: { side: 'buy' | 'sell'; entry: number; sl: number; tps: [number, number, number]; rr: [number, number, number] }, score: number, zBot: number, zTop: number, why: string[], plan?: MethodSetup['plan']) => {
    score = Math.max(0, Math.min(100, Math.round(score)));
    if (!isFinite(score) || score < min || !isFinite(s.entry) || !isFinite(s.sl) || s.entry === s.sl || (s.side === 'buy' ? s.sl >= s.entry : s.sl <= s.entry)) return;
    const p = plan ?? (() => { const e = planEntry(c, s.side, s.entry, s.sl, Math.max(zTop, zBot), Math.min(zTop, zBot), s.tps[0], a, fmt); return { status: e.status, label: e.label, trigger: e.trigger, cancelIf: e.cancelIf, distAtr: e.distAtr, inZone: e.inZone }; })();
    if (p.status === 'invalid' || p.status === 'late' || p.distAtr > 8) return;
    out.push({ method, label, side: s.side, entry: s.entry, sl: s.sl, tps: [...s.tps] as [number, number, number], rr: [...s.rr] as [number, number, number], score, grade: gradeOf(score), zone: [Math.min(zBot, zTop), Math.max(zBot, zTop)], why, plan: p, also: [] });
  };

  const cb = all.combo;
  if (cb && use('Combined')) push('Combined', cb.basis, cb, cb.score, cb.zoneBottom, cb.zoneTop, [...okTexts(cb.checks, 5)], { status: cb.plan.status, label: cb.plan.label, trigger: cb.plan.trigger, cancelIf: cb.plan.cancelIf, distAtr: cb.plan.distAtr, inZone: cb.plan.inZone });
  const i = use('ICT') && all.ict.ok && all.ict.setup?.ready ? all.ict.setup : undefined; // ICT only counts when all 8 questions of the guide are "yes"
  if (i) push('ICT', i.model, i, i.score, i.zoneBottom, i.zoneTop, okTexts(i.confluence));
  const s = use('SMC') && all.smc.ok ? all.smc.setup : undefined;
  if (s) push('SMC', s.model, s, s.score, s.zone.bottom, s.zone.top, okTexts(s.confluence));
  const p = use('Pattern') && all.pat.ok ? all.pat.setup : undefined;
  if (p) push('Pattern', `${p.pattern.name} (${p.pattern.status})`, p, p.pattern.quality, Math.min(p.entry, p.sl), Math.max(p.entry, p.sl), [p.pattern.note]);
  const d = use('Candle') && all.cdl.ok ? all.cdl.setup : undefined;
  if (d) push('Candle', `${d.pattern.name} (${d.state})`, d, d.score, Math.min(d.entry, d.sl), Math.max(d.entry, d.sl), [d.note, ...okTexts(d.confluence, 3)]);
  const k = use('Scalp') ? all.scalp.setup : undefined;
  if (k && k.state === 'triggered' && k.barsAgo <= 3) push('Scalp', k.model, k, k.score, k.entry - 0.15 * a, k.entry + 0.15 * a, [k.note, ...okTexts(k.confluence, 3)]);

  // PR (PoiReader): the merged entry of every local engine (ICT + SMC + pattern + candle), the same one the PR Analysis page builds from the live candles.
  // The page also asks the AI for a second opinion; a scan of dozens of pairs cannot, so the scanner uses the local engines only.
  if (cb && use('PR')) push('PR', `PoiReader: ${cb.basis}`, cb, cb.score, cb.zoneBottom, cb.zoneTop, [...okTexts(cb.checks, 5)], { status: cb.plan.status, label: cb.plan.label, trigger: cb.plan.trigger, cancelIf: cb.plan.cancelIf, distAtr: cb.plan.distAtr, inZone: cb.plan.inZone });

  const lq = use('Liquidity') ? liquiditySetup(all, c, a) : null;
  if (lq) push('Liquidity', lq.label, lq.s, lq.score, lq.zBot, lq.zTop, lq.why);
  const mo = use('Momentum') ? momentumSetup(c, a) : null;
  if (mo) push('Momentum', mo.label, mo.s, mo.score, mo.zBot, mo.zTop, mo.why);

  for (const e of extra) out.push({ ...e, also: [] });
  return mergeSame(out);
}

type Built = { side: 'buy' | 'sell'; entry: number; sl: number; tps: [number, number, number]; rr: [number, number, number] };
// first target at QUALITY.tp1R, the other two spaced after it (the same shape refine.ts gives every setup)
function shape(side: 'buy' | 'sell', entry: number, sl: number, liq: number[], extreme?: number): Built | null {
  const d = side === 'buy' ? 1 : -1, risk = Math.abs(entry - sl);
  if (!(risk > 0) || (side === 'buy' ? sl >= entry : sl <= entry)) return null;
  const t = ladder(entry, sl, liq, extreme) as number[];
  if ((t[0] - entry) * d > QUALITY.tp1R * risk) t[0] = entry + d * QUALITY.tp1R * risk;
  for (let i = 1; i < 3; i++) if ((t[i] - t[i - 1]) * d < 0.3 * risk) t[i] = t[i - 1] + d * 0.5 * risk;
  const tps = [t[0], t[1], t[2]] as [number, number, number];
  return { side, entry, sl, tps, rr: tps.map((v) => Math.abs(v - entry) / risk) as [number, number, number] };
}

// Liquidity Map: a liquidity pool (swing high / low, equal highs / lows, day or session high / low) was swept in the last few candles and price closed back inside:
// the sweep is the trap, the trade goes the other way. Entry on the retest of the swept level, stop beyond the sweep extreme, targets at the next unswept pool.
function liquiditySetup(all: All, c: Candle[], a: number): { s: Built; score: number; zBot: number; zTop: number; label: string; why: string[] } | null {
  const ict = all.ict, sw = ict.ok ? ict.sweep : undefined;
  if (!sw || !isFinite(a) || a <= 0) return null;
  const n = c.length - 1, ago = n - sw.confirmI;
  if (ago < 0 || ago > 6) return null;                               // only a sweep that just happened
  const side: 'buy' | 'sell' = sw.side === 'SSL' ? 'buy' : 'sell', buy = side === 'buy', d = buy ? 1 : -1, price = c[n].c;
  if ((price - sw.price) * d < -0.1 * a) return null;                // price must be back on the right side of the swept level
  const pad = 0.15 * a, entry = sw.price - d * 0.05 * a;
  let sl = sw.extreme - d * pad;
  const min = QUALITY.minStopAtr * a;
  if (Math.abs(entry - sl) < min) sl = entry - d * min;
  if (Math.abs(entry - sl) > 3.5 * a) return null;                   // a very wide stop is not a clean liquidity trade
  const opp = ict.liquidity.filter((l) => !l.swept && l.side === (buy ? 'BSL' : 'SSL')).map((l) => l.price);
  const s = shape(side, entry, sl, opp, ict.range ? (buy ? ict.range.high : ict.range.low) : undefined);
  if (!s) return null;
  const dd = buy ? 'bullish' : 'bearish', why: string[] = [];
  let score = 58;
  why.push(`${sw.label} was swept and price closed back inside`);
  const eq = ict.liquidity.find((l) => l.equal && Math.abs(l.price - sw.price) <= 0.1 * a);
  if (eq) { score += 6; why.push('Equal highs / lows pool (many stops sat there)'); }
  if (ict.displacement && ict.displacement.dir === dd && ict.displacement.i >= sw.confirmI) { score += 9; why.push('Displacement candle after the sweep'); }
  if (ict.mss && ict.mss.dir === dd && ict.mss.i >= sw.confirmI) { score += 9; why.push('Market structure shift after the sweep'); }
  if (ict.trend === dd) { score += 7; why.push(`Structure is ${dd}`); } else if (ict.trend !== 'range') score -= 8;
  if (ict.zone === (buy ? 'discount' : 'premium')) { score += 4; why.push(buy ? 'Price is in discount' : 'Price is in premium'); }
  if (ict.killzone && ict.killzone.key !== 'asia') { score += 3; why.push(`${ict.killzone.name} killzone`); }
  if (ago <= 2) score += 3;
  if (opp.length) why.push('Target: the next unswept liquidity pool');
  return { s, score: Math.min(95, score), zBot: Math.min(entry, sw.price), zTop: Math.max(entry, sw.price), label: `Sweep of ${sw.label} (${buy ? 'sell-side' : 'buy-side'} liquidity taken)`, why };
}

// Momentum & Volume: the indicator votes (trend, RSI, MACD, ADX, stochastic, volume) agree in one direction in a trending market. Entry on the pullback to EMA 20,
// stop beyond the recent swing, targets in R. Skipped when the move is already stretched (RSI extreme) or the market is ranging.
function momentumSetup(c: Candle[], a: number): { s: Built; score: number; zBot: number; zTop: number; label: string; why: string[] } | null {
  const m = momentum(c);
  if (!m.ok || m.bias === 'neutral' || !isFinite(a) || a <= 0 || c.length < 60) return null;
  if (!(m.adx >= QUALITY.adxMin)) return null;                       // ranging market: momentum trades fail more often
  const side: 'buy' | 'sell' = m.bias === 'bullish' ? 'buy' : 'sell', buy = side === 'buy', d = buy ? 1 : -1, price = c[c.length - 1].c;
  if ((buy && m.rsi > 75) || (!buy && m.rsi < 25)) return null;     // stretched: a pullback is likely before the next push
  const e20 = ema(c.map((x) => x.c), 20)[c.length - 1];
  if (!isFinite(e20) || (price - e20) * d < -0.2 * a) return null;   // price already lost the EMA 20: the momentum is breaking
  const entry = Math.abs(price - e20) <= 0.3 * a ? price : e20;      // near the EMA: take it, otherwise wait for the pullback to it
  const sw = c.slice(-8), swing = buy ? Math.min(...sw.map((x) => x.l)) : Math.max(...sw.map((x) => x.h));
  let sl = swing - d * 0.15 * a;
  const min = Math.max(QUALITY.minStopAtr * a, 0.9 * a);
  if (Math.abs(entry - sl) < min) sl = entry - d * min;
  if (Math.abs(entry - sl) > 3 * a) return null;
  const s = shape(side, entry, sl, []);
  if (!s) return null;
  let score = m.score;
  const why = m.checks.filter((x) => x.ok).slice(0, 5).map((x) => x.text);
  if (m.adx >= 25) score += 3;
  if (m.volRatio !== null && m.volRatio > 1.2) { score += 4; }
  if (m.volatility === 'Contracting') score -= 5;
  why.push(`ADX ${m.adx.toFixed(0)}: ${m.strength.toLowerCase()}`);
  return { s, score: Math.min(95, score), zBot: Math.min(entry, e20) - 0.15 * a, zTop: Math.max(entry, e20) + 0.15 * a, label: `${m.bias === 'bullish' ? 'Bullish' : 'Bearish'} momentum (${m.score}% of indicators agree)`, why };
}

// merge the same trade seen by several methods: keep the best score, list the others in "also"
function mergeSame(out: MethodSetup[]): MethodSetup[] {
  out.sort((x, y) => y.score - x.score || (x.method === 'Combined' ? -1 : 0));
  const kept: MethodSetup[] = [];
  for (const m of out) {
    const dup = kept.find((q) => q.side === m.side && Math.abs(q.entry - m.entry) <= 0.25 * Math.abs(q.entry - q.sl));
    if (dup) { if (!dup.also.includes(m.method)) dup.also.push(m.method); } else kept.push(m);
  }
  return kept;
}

// Top-Down (4H bias -> 1H zone -> 15m trigger) has its own engine and its own three timeframes (src/topdown.ts), so it is not part of analyzeAll.
// This turns its plan into the same MethodSetup shape. c = the smallest (trigger) timeframe: it gives the live price and the ATR for the entry plan.
// 'skip' verdicts, scores under min, and plans that are over, late or more than 8 ATR away are dropped, the same as for every other method.
export function topDownSetup(td: TopDown, c: Candle[], min = SETUP_MIN): MethodSetup | null {
  const p = td.plan;
  if (!td.ok || !p || td.verdict === 'skip' || c.length < 45) return null;
  const score = Math.max(0, Math.min(100, Math.round(td.score)));
  if (!isFinite(score) || score < min || !isFinite(p.entry) || !isFinite(p.sl) || p.entry === p.sl || (p.side === 'buy' ? p.sl >= p.entry : p.sl <= p.entry)) return null;
  const a = atr(c), price = c[c.length - 1].c;
  if (!isFinite(a) || a <= 0) return null;
  const fmt = (v: number) => v.toFixed(Math.abs(price) >= 100 ? 2 : Math.abs(price) >= 10 ? 3 : 5);
  const e = planEntry(c, p.side, p.entry, p.sl, Math.max(p.zoneTop, p.zoneBottom), Math.min(p.zoneTop, p.zoneBottom), p.tps[0], a, fmt, price);
  if (e.status === 'invalid' || e.status === 'late' || e.distAtr > 8) return null;
  return {
    method: 'TopDown', label: `${p.basis} (${td.verdict === 'ready' ? 'ready' : 'watch'})`, side: p.side, entry: p.entry, sl: p.sl,
    tps: [...p.tps] as [number, number, number], rr: [...p.rr] as [number, number, number], score, grade: gradeOf(score),
    zone: [Math.min(p.zoneTop, p.zoneBottom), Math.max(p.zoneTop, p.zoneBottom)],
    why: [...okTexts(td.checks, 4), ...p.notes.slice(0, 1)],
    plan: { status: e.status, label: e.label, trigger: e.trigger, cancelIf: e.cancelIf, distAtr: e.distAtr, inZone: e.inZone }, also: [],
  };
}
