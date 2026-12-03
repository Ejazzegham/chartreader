import type { Candle } from './markets';
import type { MethodSetup } from './methodSetups';
import { hasRealVolume, closedCandles } from './volume';
import { Bar, defaultParams, resample, runBacktest } from './vsaStrategy';
import { defaultScalpParams, runScalp, msProfile, minutesLabel } from './vsaScalpM1';
import { nowSrv } from './clock';

// =====================================================================================
// The two VSA methods (VSA ZS and VSA MS) as LIVE signals (Scanner and the VSA pages). No back-test is shown: the rules run on the newest candles and only a
// signal that has JUST formed (entry within the last 3 closed candles, trade still running, price not yet at stop or first target) is returned.
//   VSA ZS = higher-timeframe zone (FVG on an ultra-volume candle / order block on a no-supply candle) + VSA / no-supply / CISD confirmation, any timeframe, both sides (vsaStrategy.ts)
//   VSA MS = retracement scalp, any timeframe, all sessions, automatic trend timeframe + compulsory EMA (vsaScalpM1.ts)
// Both need real volume. Candles older than the volume feed reaches are cut off (volumeTail) instead of making the whole read "no volume".
// =====================================================================================
export const VSA_COUNT = 1000, VSA_MIN_BARS = 120, VSA_FRESH = 3;
export const VSA_ZONE_GRAN = 300, VSA_SCALP_GRAN = 60;

// VSA ZS works on every timeframe: the zones come from a higher timeframe chosen automatically (key = working candle length in seconds).
export const ZS_HTF_SEC: Record<number, number> = { 60: 900, 180: 1800, 300: 3600, 900: 14400, 1800: 14400, 3600: 14400 }; // M1->M15, M3->M30, M5->H1, M15->H4, M30->H4, H1->H4
export const zsHtfSec = (gran: number) => ZS_HTF_SEC[gran] ?? 3600;
export const tfLabel = (sec: number) => (sec >= 3600 ? `H${sec / 3600}` : `M${sec / 60}`);

export const toBars = (c: Candle[]): Bar[] => c.map((x) => ({ time: x.t * 1000, open: x.o, high: x.h, low: x.l, close: x.c, volume: x.v ?? 0 }));

// The volume feeds do not reach as far back as the chart: futures volume covers a few days, Deriv tick volume is counted newest first and stops where the
// time budget ends. So the OLD candles often have no volume while the new ones do. Keep the newest stretch where at most `maxGap` of the candles are empty.
export function volumeTail(c: Candle[], maxGap = 0.25): Candle[] {
  const n = c.length;
  let zeros = 0, from = n;
  for (let i = n - 1; i >= 0; i--) {
    if (!((c[i].v ?? 0) > 0)) zeros++;
    const w = n - i;
    if (zeros / w <= maxGap) from = i;
    else if (w > 40) break;
  }
  while (from < n && !((c[from].v ?? 0) > 0)) from++;
  return c.slice(from);
}

const atrOf = (c: Candle[], n = 14) => {
  const t = c.slice(-(n + 1)); let s = 0;
  for (let i = 1; i < t.length; i++) s += Math.max(t[i].h - t[i].l, Math.abs(t[i].h - t[i - 1].c), Math.abs(t[i].l - t[i - 1].c));
  return t.length > 1 ? s / (t.length - 1) : NaN;
};
const gradeOf = (s: number): MethodSetup['grade'] => (s >= 85 ? 'A+' : s >= 70 ? 'A' : s >= 50 ? 'B' : 'C');

type Raw = { side: 'buy' | 'sell'; entry: number; sl: number; tp1: number; target: number; zone: [number, number]; label: string; bonus: number; why: string[] };

// Turns a fresh engine trade into the Scanner's setup shape. The score is a RULE-QUALITY score (not a win probability): 70 for a signal that passed
// every rule, plus up to +15 for reward:risk, plus the method's own bonus. TP3 is an extra runner level (1.5 x the way to the target), not part of the tested rule.
// `live` = the price RIGHT NOW (close of the newest candle, forming one included). The stop / target / distance checks used the close of the last CLOSED candle,
// which is up to one full candle old (5 minutes on the M5 chart): a signal could look fresh after price had already run to its target or through its stop.
function toSetup(method: MethodSetup['method'], r: Raw, c: Candle[], min: number, live?: number): MethodSetup | null {
  const { side, entry, sl, tp1, target } = r;
  if (![entry, sl, tp1, target].every(isFinite) || entry === sl) return null;
  const buy = side === 'buy', risk = Math.abs(entry - sl);
  if (buy ? !(sl < entry && target > entry && tp1 > entry) : !(sl > entry && target < entry && tp1 < entry)) return null;
  const price = live !== undefined && isFinite(live) && live > 0 ? live : c[c.length - 1].c, a = atrOf(c);
  if (!isFinite(a) || a <= 0) return null;
  if (buy ? price <= sl || price >= tp1 : price >= sl || price <= tp1) return null; // stop already hit, or the first target already reached: too late
  const distAtr = Math.abs(price - entry) / a;
  if (distAtr > 3) return null;
  const rr = Math.abs(target - entry) / risk, score = Math.min(95, Math.round(70 + Math.min(15, rr * 4) + r.bonus));
  if (score < min) return null;
  const tp3 = target + (target - entry) * 0.5;
  const fmt = (v: number) => v.toFixed(Math.abs(price) >= 100 ? 2 : Math.abs(price) >= 10 ? 3 : 5);
  return {
    method, label: r.label, side, entry, sl, tps: [tp1, target, tp3], rr: [Math.abs(tp1 - entry) / risk, rr, Math.abs(tp3 - entry) / risk].map((x) => Math.round(x * 10) / 10) as [number, number, number],
    score, grade: gradeOf(score), zone: [Math.min(r.zone[0], r.zone[1]), Math.max(r.zone[0], r.zone[1])],
    why: r.why,
    plan: { status: 'ready', label: 'Signal just formed', trigger: `Entry ${fmt(entry)}. Price now ${fmt(price)} is ${distAtr.toFixed(1)} ATR from it.`, cancelIf: `Cancel if price closes ${buy ? 'below' : 'above'} ${fmt(sl)}.`, distAtr, inZone: distAtr <= 1 }, also: [],
  };
}

// Server time, not the device clock (see clock.ts): a device clock that is off decides wrongly which candle is still forming.
const closedOnly = (c: Candle[]) => closedCandles(c, nowSrv());
const livePx = (c: Candle[]) => (c.length ? c[c.length - 1].c : undefined);

// VSA ZS: both directions on every timeframe, never filtered by the higher-timeframe bias (the bias only changes the score and the notes).
export function vsaZoneSetup(candles: Candle[], gran = VSA_ZONE_GRAN, min = 70): MethodSetup | null {
  const c = volumeTail(closedOnly(candles));
  if (c.length < VSA_MIN_BARS || !hasRealVolume(c)) return null;
  const bars = toBars(c), htfSec = zsHtfSec(gran), H = tfLabel(htfSec), L = tfLabel(gran);
  let trades; try { trades = runBacktest(resample(bars, htfSec * 1000), bars, defaultParams({ exitMode: 'partial', useBias: false })); } catch { return null; }
  const last = bars[bars.length - 1].time;
  const x = trades.filter((t) => t.status === 'open' && t.entryTime >= last - VSA_FRESH * gran * 1000).pop();
  if (!x) return null;
  const buy = (x.side ?? 'BUY') === 'BUY', aligned = x.bias === (buy ? 'bull' : 'bear'), against = x.bias === (buy ? 'bear' : 'bull');
  return toSetup('VSA ZS', {
    side: buy ? 'buy' : 'sell', entry: x.entry, sl: x.sl, tp1: x.tp1, target: x.target, zone: [x.zoneLow ?? x.entry, x.zoneHigh ?? x.sl],
    label: `${x.mode ?? 'VSA'} confirmation in the ${H} zone`, bonus: aligned ? 8 : 0,
    why: [`${H} zone: ${x.zone ?? 'VSA zone'}`, `Confirmed on ${L} by ${x.mode ?? 'VSA'} with real volume`, aligned ? `Trade is with the ${H} structure bias` : against ? `Against the ${H} structure bias (counter-trend: manage it tighter)` : `${H} bias is neutral`, `TP1 = 1:2 (half off, stop to breakeven), TP2 = ${H} structure target`],
  }, c, min, livePx(candles));
}

// VSA MS: all sessions, every timeframe. The trend timeframe and the EMA are chosen automatically for the working timeframe (msProfile),
// and both filters are compulsory: the higher-timeframe structure must agree and the signal candle must close on the right side of the EMA.
export function vsaScalpSetup(candles: Candle[], min = 70, opts: { gran?: number } = {}): MethodSetup | null {
  const gran = opts.gran ?? VSA_SCALP_GRAN, prof = msProfile(gran);
  const c = volumeTail(closedOnly(candles));
  if (c.length < VSA_MIN_BARS || !hasRealVolume(c)) return null;
  const bars = toBars(c);
  let trades; try { trades = runScalp(bars, defaultScalpParams({ exitMode: 'be_rr', sessionOnly: false, useHtfTrend: true, htfMinutes: prof.htfMinutes, useEma: true, emaPeriod: prof.emaPeriod, spread: 0, allowOverlap: false })); } catch { return null; }
  const last = bars[bars.length - 1].time;
  const x = trades.filter((t) => t.exitReason === 'open' && t.entryTime >= last - VSA_FRESH * gran * 1000).pop();
  if (!x) return null;
  const buy = x.side === 'BUY', risk = Math.abs(x.entry - x.sl);
  return toSetup('VSA MS', {
    side: buy ? 'buy' : 'sell', entry: x.entry, sl: x.sl, tp1: buy ? x.entry + risk : x.entry - risk, target: x.tp, zone: [x.entry, x.sl],
    label: `Retracement: low-volume momentum candle (${tfLabel(gran)})`, bonus: 0,
    why: ['Structure with a protected low / high, then a pullback', `${minutesLabel(prof.htfMinutes)} trend agrees (set automatically for ${tfLabel(gran)})`, `Signal candle closed ${buy ? 'above' : 'below'} the EMA ${prof.emaPeriod}`, 'Biggest-volume candle of the pullback went against the trend', 'Low-volume momentum candle closed back through the pullback candle', 'TP1 = 1R (move stop to breakeven), TP2 = 1:2'],
  }, c, min, livePx(candles));
}
