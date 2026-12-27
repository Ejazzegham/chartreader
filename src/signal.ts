// Rule-based setups. Zones use CLOSED candles only. A setup's levels are fixed when it is made and never move.
import type { Candle } from './markets';
import { atr, atrSeries } from './ta';
import { structure } from './candleRead';
import { trend } from './proAnalysis';
import { spikeBlock } from './spike';

// Stop size in ATR and the largest spread allowed, as a share of the stop. Tight stops and wide spreads lost the most in back tests.
const MIN_STOP = 2.5, MAX_STOP = 4, MAX_SPREAD = 0.1;

export type Zone = { lo: number; hi: number; t: number };
export type Zones = Record<'demand' | 'supply' | 'bullOb' | 'bearOb' | 'bullFvg' | 'bearFvg', Zone | null>;
export type Status = 'waiting' | 'active' | 'won' | 'lost' | 'missed' | 'expired' | 'cancelled' | 'stale' | 'be';
export type Setup = { side: 1 | -1; t: number; zt: number; entry: number; sl: number; tp1: number; tp2: number; status: Status; tp1Hit: boolean; fillT?: number; beT?: number; endT?: number; end?: number; extra?: Check[]; zlo?: number; zhi?: number };
// Entry timeframe -> the two higher timeframes that must agree on direction.
export const HIGHER: Record<string, [string, string]> = { '60': ['300', '900'], '180': ['900', '3600'], '300': ['900', '3600'], '900': ['3600', '14400'], '1800': ['3600', '14400'], '3600': ['14400', '86400'], '7200': ['14400', '86400'], '14400': ['86400', '86400'], '86400': ['86400', '86400'] };
export type Check = { ok: boolean; text: string };
export const isOpen = (s: Setup) => s.status === 'waiting' || s.status === 'active';

const flip = (c: Candle[]) => c.map((k) => ({ t: k.t, o: -k.o, h: -k.l, l: -k.h, c: -k.c }));
const mirror = (z: Zone | null) => (z ? { lo: -z.hi, hi: -z.lo, t: z.t } : null);

// Nearest untouched bullish zones below the price (sellers' zones are the same search on mirrored candles).
function bull(c: Candle[]) {
  const at = atrSeries(c), price = c.length ? c[c.length - 1].c : 0;
  let demand: Zone | null = null, ob: Zone | null = null, fvg: Zone | null = null;
  const nearer = (z: Zone, cur: Zone | null) => (!cur || z.hi > cur.hi ? z : cur);
  const untouched = (from: number, level: number) => { for (let k = from; k < c.length; k++) if (c[k].l <= level) return false; return true; };
  for (let i = 12; i < c.length - 1; i++) {
    const a = at[i]; // volatility as it was then, so old zones do not appear and vanish
    const lo = c[i - 1].h, hi = c[i + 1].l;
    if (hi - lo <= a * 0.1) continue; // no fair value gap
    if (hi <= price && untouched(i + 2, hi)) fvg = nearer({ lo, hi, t: c[i].t }, fvg); // fresh = price has not come back to the entry edge
    for (let j = i - 1; j >= i - 4; j--) { // order block: last down candle before the move that broke structure
      if (c[j].c >= c[j].o) continue;
      const prior = Math.max(...c.slice(Math.max(0, j - 10), j).map((k) => k.h));
      const broke = c.slice(i, i + 4).some((k) => k.c > prior);
      if (broke && c[j].h <= price && untouched(i + 2, c[j].h)) ob = nearer({ lo: c[j].l, hi: c[j].h, t: c[j].t }, ob);
      break;
    }
    const base = c[i - 1]; // demand: small base candle, then a strong candle away from it
    if (c[i].c - c[i].o > a * 1.2 && Math.abs(base.c - base.o) < a * 0.6 && base.h <= price && untouched(i + 2, base.h)) demand = nearer({ lo: Math.min(base.l, c[i].l), hi: base.h, t: base.t }, demand);
  }
  return { demand, ob, fvg };
}
export function zonesOf(data: Candle[]): Zones {
  const c = data.slice(0, -1), b = bull(c), s = bull(flip(c));
  return { demand: b.demand, bullOb: b.ob, bullFvg: b.fvg, supply: mirror(s.demand), bearOb: mirror(s.ob), bearFvg: mirror(s.fvg) };
}

// Extra SMC / ICT context for a zone. It is shown for study only: in replays it did not separate winners from losers,
// so it never creates, filters or grades a setup.
function confluence(h1: Candle[], zone: Zone, side: 1 | -1, entry: number): Check[] {
  const c = side > 0 ? h1 : flip(h1), out: Check[] = [];
  const add = (ok: boolean, yes: string, no: string) => out.push({ ok, text: ok ? yes : no });
  const range = c.slice(-120), mid = (Math.max(...range.map((k) => k.h)) + Math.min(...range.map((k) => k.l))) / 2;
  add(side * entry <= mid, `Entry is in ${side > 0 ? 'discount (lower' : 'premium (upper'} half of the recent range)`, `Entry is not in ${side > 0 ? 'discount' : 'premium'}`);
  add(structure(c).dir === 1, 'Structure (BOS / CHoCH) agrees', 'Structure has not turned our way');
  const i = c.findIndex((k) => k.t === zone.t);
  if (i >= 20) {
    const low = (from: number, to: number) => Math.min(...c.slice(from, to).map((k) => k.l));
    add(low(i - 2, i + 2) < low(i - 20, i - 2), 'Liquidity was swept before the zone formed', 'No liquidity sweep at the zone');
    const vol = (k: Candle) => k.v ?? 0, before = c.slice(i - 20, i).map(vol).filter((v) => v > 0), move = c.slice(i + 1, i + 4).map(vol);
    if (before.length >= 14 && move.some((v) => v > 0)) add(Math.max(...move) >= (1.2 * before.reduce((q, v) => q + v, 0)) / before.length, 'Strong volume on the move away from the zone', 'Weak volume on the move away from the zone');
  }
  return out;
}

// Every rule must pass, otherwise there is no trade. Zones come from the SAME candles the chart shows (c);
// t1 / t2 are the higher timeframes. `now` (seconds) rejects a closed market or an old feed.
export function build(c: Candle[], t1: Candle[], t2: Candle[], gran: number, now = Date.now() / 1000, market: { symbol?: string; spread?: number } = {}): { setup: Setup | null; checks: Check[]; dir: 1 | -1 | 0 } {
  const checks: Check[] = [];
  if (c.length < 60 || t1.length < 50 || t2.length < 50) return { setup: null, checks, dir: 0 };
  const dir = trend(t1), same = dir !== 0 && trend(t2) === dir;
  const [h1, h2] = HIGHER[String(gran)] ?? HIGHER['900'], way = dir > 0 ? 'up' : 'down';
  // H4 and D1 have only D1 above them, so do not claim two confirmations there
  const agree = h1 !== h2 ? `Both higher timeframes trend ${way}` : h1 === String(gran) ? `The D1 trend is ${way} (there is no higher timeframe to confirm it)` : `The D1 trend is ${way} (the only higher timeframe)`;
  checks.push({ ok: same, text: same ? agree : 'Higher timeframes do not agree on a trend' });
  if (!same) return { setup: null, checks, dir: 0 };
  const no = () => ({ setup: null, checks, dir });
  const last = c[c.length - 1], live = now - last.t < Math.max(3600, gran * 2);
  checks.push({ ok: live, text: live ? 'Market is open and prices are live' : 'Market is closed or prices are old' });
  if (!live) return no();
  const side = dir as 1 | -1;
  const blocked = spikeBlock(market.symbol ?? '', side > 0 ? 'buy' : 'sell');
  if (blocked) { checks.push({ ok: false, text: blocked }); return no(); }
  const z = zonesOf(c), zh = zonesOf(t1), a = atr(c.slice(0, -1)), price = last.c;
  const found = (side > 0 ? [z.bullOb, z.demand, z.bullFvg] : [z.bearOb, z.supply, z.bearFvg])
    .filter((q) => !!q && (side > 0 ? last.l > q.hi : last.h < q.lo)) as Zone[]; // the forming candle has not tapped it
  checks.push({ ok: found.length > 0, text: found.length ? 'Fresh order block, FVG or demand / supply zone on this timeframe' : 'No fresh zone in the trend direction on this timeframe' });
  if (!found.length) return no();
  const against = (side > 0 ? [z.supply, z.bearOb, zh.supply, zh.bearOb] : [z.demand, z.bullOb, zh.demand, zh.bullOb]).filter(Boolean) as Zone[];
  const plans = found.sort((p, q) => (side > 0 ? q.hi - p.hi : p.lo - q.lo)).map((zone) => {
    const entry = side > 0 ? zone.hi : zone.lo, far = side > 0 ? zone.lo : zone.hi;
    const risk = Math.max(Math.abs(entry - far) + a * 0.25, a * MIN_STOP), sl = entry - side * risk;
    const near = side * (price - entry) > 0 && Math.abs(price - entry) <= risk * 1.5; // TP1 is 2 risks away: further out, the move already happened
    const sized = risk <= a * MAX_STOP;
    const cheap = (market.spread ?? 0) <= risk * MAX_SPREAD; // unknown spread passes
    // an opposite zone must be wholly behind the entry, or at least 2 risks ahead (an entry INSIDE one has no room)
    const room = against.every((o) => side * ((side > 0 ? o.hi : o.lo) - entry) < 0 || side * ((side > 0 ? o.lo : o.hi) - entry) >= risk * 2);
    return { zone, entry, sl, risk, near, sized, cheap, room };
  });
  // the closest zone that passes everything; if none does, explain why the closest one failed
  const p = plans.find((q) => q.near && q.sized && q.cheap && q.room) ?? plans[0];
  checks.push({ ok: p.near, text: p.near ? 'Price is close enough to the zone' : 'Price is too far from the zone' });
  checks.push({ ok: p.sized, text: p.sized ? 'Stop size is normal for this market' : 'Zone is too wide, stop would be too big' });
  const cost = market.spread ? ` (${Math.round((market.spread / p.risk) * 100)}% of the amount risked)` : ' (spread unknown on this feed)';
  checks.push({ ok: p.cheap, text: (p.cheap ? 'Spread is small compared with the stop' : 'Spread is too big for this stop') + cost });
  checks.push({ ok: p.room, text: p.room ? 'Room for at least 1:2 before the opposite zone' : 'Opposite zone is closer than 1:2' });
  if (!p.near || !p.sized || !p.cheap || !p.room) return no();
  const { entry, sl, risk, zone } = p;
  return { setup: { side, t: c[c.length - 2].t, zt: zone.t, zlo: zone.lo, zhi: zone.hi, entry, sl, tp1: entry + side * risk * 2, tp2: entry + side * risk * 3, status: 'waiting', tp1Hit: false, extra: confluence(c.slice(0, -1), zone, side, entry) }, checks, dir };
}

// Follows a fixed setup through later candles. If one candle touches both stop and target, the stop counts.
export function track(s: Setup, m15: Candle[], gran = 900): Setup {
  if (!isOpen(s) || !m15.length) return s;
  let status: Status = 'waiting', tp1Hit = false;
  let fillT: number | undefined, beT: number | undefined, endT: number | undefined, end: number | undefined;
  const buy = s.side > 0;
  for (const k of m15) {
    if (k.t <= s.t) continue;
    const best = buy ? k.h : -k.l, worst = buy ? k.l : -k.h, x = (v: number) => s.side * v;
    if (status === 'waiting') {
      if (k.t - s.t > 96 * gran) status = 'expired'; // checked first: an order that is too old can no longer fill
      else if (worst <= x(s.entry)) { status = worst <= x(s.sl) ? 'lost' : 'active'; fillT = k.t; if (status === 'lost') { endT = k.t; end = s.sl; } }
      else if (best >= x(s.tp1)) status = 'missed';
    } else {
      // break-even: after TP1 the stop moves to the entry, from the next candle on
      const stop = tp1Hit ? s.entry : s.sl;
      if (worst <= x(stop)) { status = tp1Hit ? 'be' : 'lost'; endT = k.t; end = stop; }
      else {
        if (!tp1Hit && best >= x(s.tp1)) { tp1Hit = true; beT = k.t; }
        if (best >= x(s.tp2)) { status = 'won'; endT = k.t; end = s.tp2; }
      }
    }
    if (status !== 'waiting' && status !== 'active') break;
  }
  if (m15[0].t > s.t) {
    // The history no longer reaches back to the setup, so its result cannot be known. Close it, or it would block new setups for ever.
    // A short history (a feed still loading, or a backup feed) proves nothing: leave the setup as saved.
    const tooOld = m15.length >= 200 && m15[m15.length - 1].t - s.t > 96 * gran;
    return tooOld ? { ...s, status: s.status === 'waiting' ? 'expired' : 'stale' } : s;
  }
  return { ...s, status, tp1Hit, fillT, beT, endT, end };
}

// One step in a setup's life: follow the saved one, then drop or replace it. The page and scripts/backtest.ts both use this.
export function advance(saved: Setup | null, fresh: { setup: Setup | null; dir: number }, c: Candle[], gran: number): Setup | null {
  let setup = saved ? track(saved, c, gran) : null;
  // an unfilled order is dropped when both higher timeframes turn against it
  if (setup?.status === 'waiting' && fresh.dir === -setup.side) setup = { ...setup, status: 'cancelled' };
  const next = fresh.setup;
  if (next) {
    const done = !!setup && !isOpen(setup) && setup.zt !== next.zt;
    // price left early and built a newer, closer zone: move the UNFILLED order to it (a filled trade never moves)
    const closer = setup?.status === 'waiting' && next.side === setup.side && next.zt > setup.zt && next.side * (next.entry - setup.entry) > 0;
    if (!setup || done || closer) setup = next;
  }
  return setup;
}

// Past setups on the loaded candles, built one candle at a time by the same rules (no look-ahead). Used to draw them.
export function replay(c: Candle[], h1: Candle[], h2: Candle[], gran: number, market: { symbol?: string; spread?: number } = {}): Setup[] {
  const out: Setup[] = [];
  let s: Setup | null = null, a = 0, b = 0, view = c;
  const keep = () => { if (s) { if (out[out.length - 1]?.t === s.t) out[out.length - 1] = s; else out.push(s); } };
  for (let i = Math.max(60, c.length - 500); i < c.length - 1; i++) {
    const n = c[i + 1];
    view = [...c.slice(0, i + 1), { t: n.t, o: n.o, h: n.o, l: n.o, c: n.o }];
    while (a < h1.length && h1[a].t <= n.t) a++;
    while (b < h2.length && h2[b].t <= n.t) b++;
    s = advance(s, build(view, h1.slice(0, a), h2.slice(0, b), gran, n.t, market), view, gran);
    keep();
  }
  if (s) { s = track(s, c, gran); keep(); }
  return out;
}
