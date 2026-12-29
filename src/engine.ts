// ICT / SMC analysis. Deterministic, CLOSED candles only.
import type { Candle } from './markets';
import { atrSeries } from './ta';
import { spikeBlock } from './spike';

export type Dir = 1 | -1 | 0;
export type Mark = { t: number; p: number; text: string; color: 'struct' | 'liq' | 'bull' | 'bear'; t2?: number; p2?: number };
export type Poi = { kind: 'OB' | 'FVG' | 'IFVG' | 'Breaker'; side: 1 | -1; lo: number; hi: number; t: number };
type Piv = { i: number; p: number; hi: boolean };

export function analyze(all: Candle[]) {
  const c = all.slice(0, -1), at = atrSeries(c), n = c.length;
  const piv: Piv[] = [], marks: Mark[] = [], pois: Poi[] = [];
  let trend: Dir = 0, event = '', eventI = -1, sweep: { side: 1 | -1; i: number; p: number } | null = null;
  let hi: Piv | null = null, lo: Piv | null = null, lastH: Piv | null = null, lastL: Piv | null = null;
  const K = 3;
  for (let i = 0; i < n; i++) {
    const j = i - K; // a swing is known only K candles later, so nothing repaints
    if (j >= K) {
      const w = c.slice(j - K, i + 1);
      for (const top of [true, false]) {
        const p = top ? c[j].h : c[j].l;
        if (!w.every((k) => (top ? k.h <= p : k.l >= p))) continue;
        const v = { i: j, p, hi: top }, prev = top ? lastH : lastL;
        piv.push(v);
        if (prev) {
          const equal = Math.abs(p - prev.p) <= at[j] * 0.1;
          marks.push({ t: c[j].t, p, text: equal ? (top ? 'EQH' : 'EQL') : top ? (p > prev.p ? 'HH' : 'LH') : p > prev.p ? 'HL' : 'LL', color: equal ? 'liq' : 'struct' });
        }
        if (top) { hi = v; lastH = v; } else { lo = v; lastL = v; }
      }
    }
    const k = c[i];
    for (const side of [1, -1] as const) {
      const s = side > 0 ? hi : lo;
      if (!s) continue;
      const beyond = side > 0 ? k.h > s.p : k.l < s.p, closed = side > 0 ? k.c > s.p : k.c < s.p;
      if (closed) { // structure break by close
        event = trend === -side ? 'CHoCH' : 'BOS'; trend = side; eventI = i;
        marks.push({ t: c[s.i].t, p: s.p, t2: k.t, p2: s.p, text: `${event} ${side > 0 ? '▲' : '▼'}`, color: 'struct' });
        for (let m = i - 1; m >= s.i && m >= 0; m--) // order block: last opposite candle before the break
          if ((c[m].c - c[m].o) * side < 0) { pois.push({ kind: 'OB', side, lo: c[m].l, hi: c[m].h, t: c[m].t }); break; }
      } else if (beyond) { // wick through, close back: liquidity sweep
        sweep = { side: side > 0 ? -1 : 1, i, p: s.p };
        marks.push({ t: k.t, p: side > 0 ? k.h : k.l, text: side > 0 ? 'BSL swept' : 'SSL swept', color: 'liq' });
      }
      if (beyond) { if (side > 0) hi = null; else lo = null; }
    }
    if (i >= 2) { // fair value gap with displacement
      const a = c[i - 2], mid = c[i - 1], strong = Math.abs(mid.c - mid.o) > at[i - 1];
      if (strong && k.l > a.h) pois.push({ kind: 'FVG', side: 1, lo: a.h, hi: k.l, t: mid.t });
      if (strong && k.h < a.l) pois.push({ kind: 'FVG', side: -1, lo: k.h, hi: a.l, t: mid.t });
    }
  }
  // a zone closed through flips once (OB -> Breaker, FVG -> IFVG); closed through again it is removed
  const live = pois.flatMap((z) => {
    let p = z;
    for (let i = c.findIndex((k) => k.t === z.t) + 2; i < n; i++) {
      if (p.side > 0 ? c[i].c < p.lo : c[i].c > p.hi) {
        if (p.kind === 'Breaker' || p.kind === 'IFVG') return [];
        p = { ...p, kind: p.kind === 'OB' ? 'Breaker' : 'IFVG', side: -p.side as 1 | -1, t: c[i].t };
      }
    }
    return [p];
  });
  const range = c.slice(-100), top = Math.max(...range.map((k) => k.h)), bot = Math.min(...range.map((k) => k.l));
  const day = (t: number) => Math.floor(t / 86400), days = [...new Set(c.map((k) => day(k.t)))];
  const pd = c.filter((k) => day(k.t) === days[days.length - 2]);
  const pdh = pd.length ? Math.max(...pd.map((k) => k.h)) : null, pdl = pd.length ? Math.min(...pd.map((k) => k.l)) : null;
  return { c, trend, event, eventI, sweep, piv, marks, pois: live, eq: (top + bot) / 2, pdh, pdl, atr: at[n - 1] ?? 0 };
}
export type Analysis = ReturnType<typeof analyze>;

export type Setup = { side: 1 | -1; t: number; entry: number; sl: number; tps: number[]; poi: Poi };
export type Check = { ok: boolean; text: string };

// Boom / Crash (and DEX) statistics from the candles. They describe the past and never predict the next spike.
export function spikeStats(symbol: string, c: Candle[]) {
  const side: Dir = spikeBlock(symbol, 'sell') ? 1 : spikeBlock(symbol, 'buy') ? -1 : 0;
  if (!side || c.length < 60) return null;
  const moves = c.map((k) => Math.abs(k.c - k.o)).sort((a, b) => a - b), med = moves[moves.length >> 1];
  const at = c.map((k, i) => ((k.c - k.o) * side > med * 5 ? i : -1)).filter((i) => i >= 0);
  return {
    side, count: at.length, sample: c.length,
    every: at.length > 1 ? Math.round((at[at.length - 1] - at[0]) / (at.length - 1)) : null,
    since: at.length ? c.length - 1 - at[at.length - 1] : null,
  };
}

// frames: [trend, structure / POI, entry]
export function validate(symbol: string, [h, m, e]: Analysis[]) {
  const side = (h.trend || m.trend) as Dir, last = e.c[e.c.length - 1], price = last.c;
  const checks: Check[] = [];
  const add = (ok: boolean, text: string) => { checks.push({ ok, text }); return ok; };
  if (!side) return { side, checks, setup: null as Setup | null, poi: null as Poi | null };
  add(h.trend === side, 'Higher timeframe bias');
  add(m.trend === side, 'Market structure agrees');
  add(!!e.sweep && e.sweep.side === side && e.c.length - e.sweep.i <= 30, 'Recent liquidity sweep');
  const zones = m.pois.filter((z) => z.side === side && (side > 0 ? z.lo < price : z.hi > price))
    .sort((a, b) => (side > 0 ? b.hi - a.hi : a.lo - b.lo));
  const poi = zones[0] ?? null;
  add(!!poi, 'Valid POI found');
  add(!!poi && side * ((poi.lo + poi.hi) / 2 - m.eq) <= 0, side > 0 ? 'POI is in discount' : 'POI is in premium');
  add(e.c.slice(-10).some((k, i) => (k.c - k.o) * side > e.atr * 1.2), 'Displacement candle');
  const vol = e.c.slice(-30).map((k) => k.v ?? 0);
  if (vol.every((v) => v > 0)) { // real volume only: synthetic indices have none, so the check is left out
    const avg = vol.slice(0, 20).reduce((a, v) => a + v, 0) / 20;
    add(e.c.slice(-10).some((k) => (k.c - k.o) * side > 0 && (k.v ?? 0) > avg * 1.2), 'Volume expansion with the move');
  }
  add(e.trend === side, 'Entry timeframe BOS / CHoCH');
  const body = Math.abs(last.c - last.o), wick = side > 0 ? Math.min(last.o, last.c) - last.l : last.h - Math.max(last.o, last.c);
  const prev = e.c[e.c.length - 2], engulf = (last.c - last.o) * side > 0 && body > Math.abs(prev.c - prev.o);
  add(!!poi && last.l <= poi.hi && last.h >= poi.lo && (engulf || wick > body * 1.5), 'Retest of POI with rejection candle');
  if (spikeBlock(symbol, side > 0 ? 'buy' : 'sell')) add(false, 'No trades against the spike direction');
  const sp = spikeStats(symbol, e.c);
  if (sp) add(sp.since === null || sp.since > 3, 'Cooldown after the last spike is over');
  let setup: Setup | null = null;
  if (poi && checks.every((x) => x.ok)) {
    const entry = price, sl = (side > 0 ? Math.min(poi.lo, last.l) : Math.max(poi.hi, last.h)) - side * e.atr * 0.5;
    const r = Math.abs(entry - sl);
    const liq = m.piv.filter((v) => v.hi === side > 0 && side * (v.p - entry) > 3 * r).map((v) => v.p).sort((a, b) => side * (a - b))[0];
    setup = { side, t: last.t, entry, sl, tps: [1, 2, 3].map((x) => entry + side * r * x).concat(liq ?? entry + side * r * 4), poi };
  }
  return { side, checks, setup, poi };
}

// A confirmed setup stays fixed until the stop or the last target is touched.
export const finished = (s: Setup, c: Candle[]) =>
  c.some((k) => k.t > s.t && (s.side > 0 ? k.l <= s.sl || k.h >= s.tps[3] : k.h >= s.sl || k.l <= s.tps[3]));
