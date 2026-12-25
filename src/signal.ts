// Rule-based setups. Zones use CLOSED candles only. A setup's levels are fixed when it is made and never move.
import type { Candle } from './markets';
import { atr } from './ta';
import { trend } from './proAnalysis';

export type Zone = { lo: number; hi: number; t: number };
export type Zones = Record<'demand' | 'supply' | 'bullOb' | 'bearOb' | 'bullFvg' | 'bearFvg', Zone | null>;
export type Status = 'waiting' | 'active' | 'won' | 'lost' | 'missed' | 'expired';
export type Setup = { side: 1 | -1; t: number; zt: number; entry: number; sl: number; tp1: number; tp2: number; status: Status; tp1Hit: boolean };
export type Check = { ok: boolean; text: string };
export const isOpen = (s: Setup) => s.status === 'waiting' || s.status === 'active';

const flip = (c: Candle[]) => c.map((k) => ({ t: k.t, o: -k.o, h: -k.l, l: -k.h, c: -k.c }));
const mirror = (z: Zone | null) => (z ? { lo: -z.hi, hi: -z.lo, t: z.t } : null);

// Nearest untouched bullish zones below the price (sellers' zones are the same search on mirrored candles).
function bull(c: Candle[]) {
  const a = atr(c), price = c.length ? c[c.length - 1].c : 0;
  let demand: Zone | null = null, ob: Zone | null = null, fvg: Zone | null = null;
  const nearer = (z: Zone, cur: Zone | null) => (!cur || z.hi > cur.hi ? z : cur);
  const untouched = (from: number, level: number) => { for (let k = from; k < c.length; k++) if (c[k].l <= level) return false; return true; };
  for (let i = 12; i < c.length - 1; i++) {
    const lo = c[i - 1].h, hi = c[i + 1].l;
    if (hi - lo <= a * 0.1) continue; // no fair value gap
    if (hi <= price && untouched(i + 2, lo)) fvg = nearer({ lo, hi, t: c[i].t }, fvg);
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

// Every rule must pass, otherwise there is no trade.
export function build(m15: Candle[], h1: Candle[], h4: Candle[], d1: Candle[]): { setup: Setup | null; checks: Check[] } {
  const checks: Check[] = [];
  if (m15.length < 50 || h1.length < 50 || h4.length < 30 || d1.length < 30) return { setup: null, checks };
  const dir = trend(h4), same = dir !== 0 && trend(d1) === dir;
  checks.push({ ok: same, text: same ? `Daily and H4 trend are both ${dir > 0 ? 'up' : 'down'}` : 'Daily and H4 trend do not agree' });
  if (!same) return { setup: null, checks };
  const side = dir as 1 | -1, z1 = zonesOf(h1), z4 = zonesOf(h4), a = atr(h1.slice(0, -1)), price = m15[m15.length - 1].c;
  const poi = side > 0 ? z1.bullOb ?? z1.demand : z1.bearOb ?? z1.supply;
  checks.push({ ok: !!poi, text: poi ? `Fresh H1 ${side > 0 ? 'demand' : 'supply'} zone or order block` : 'No fresh H1 zone in the trend direction' });
  if (!poi) return { setup: null, checks };
  const entry = side > 0 ? poi.hi : poi.lo, sl = side > 0 ? poi.lo - a * 0.25 : poi.hi + a * 0.25, risk = Math.abs(entry - sl);
  const near = side * (price - entry) > 0 && Math.abs(price - entry) <= a * 4;
  checks.push({ ok: near, text: near ? 'Price is close enough to the zone' : 'Price is too far from the zone' });
  const sized = risk <= a * 2.5;
  checks.push({ ok: sized, text: sized ? 'Stop size is normal for this market' : 'Zone is too wide, stop would be too big' });
  const against = (side > 0 ? [z1.supply, z1.bearOb, z4.supply, z4.bearOb] : [z1.demand, z1.bullOb, z4.demand, z4.bullOb]).filter(Boolean) as Zone[];
  const room = against.every((o) => { const d = side * ((side > 0 ? o.lo : o.hi) - entry); return d < 0 || d >= risk * 2; });
  checks.push({ ok: room, text: room ? 'Room for at least 1:2 before the opposite zone' : 'Opposite zone is closer than 1:2' });
  if (!near || !sized || !room) return { setup: null, checks };
  return { setup: { side, t: m15[m15.length - 2].t, zt: poi.t, entry, sl, tp1: entry + side * risk * 2, tp2: entry + side * risk * 3, status: 'waiting', tp1Hit: false }, checks };
}

// Follows a fixed setup through later candles. If one candle touches both stop and target, the stop counts.
export function track(s: Setup, m15: Candle[]): Setup {
  if (!isOpen(s) || !m15.length) return s;
  let status: Status = 'waiting', tp1Hit = false;
  const buy = s.side > 0;
  for (const k of m15) {
    if (k.t <= s.t) continue;
    const best = buy ? k.h : -k.l, worst = buy ? k.l : -k.h, x = (v: number) => s.side * v;
    if (status === 'waiting') {
      if (worst <= x(s.entry)) { status = worst <= x(s.sl) ? 'lost' : 'active'; }
      else if (best >= x(s.tp1)) status = 'missed';
      else if (k.t - s.t > 48 * 3600) status = 'expired';
    } else {
      if (worst <= x(s.sl)) status = 'lost';
      else { if (best >= x(s.tp1)) tp1Hit = true; if (best >= x(s.tp2)) status = 'won'; }
    }
    if (status !== 'waiting' && status !== 'active') break;
  }
  if (m15[0].t > s.t) return s; // history no longer reaches back to the setup: leave it as saved
  return { ...s, status, tp1Hit };
}
