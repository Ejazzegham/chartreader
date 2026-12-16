// QUANTUM AUDIT – repainting / look-ahead harness (prefix-stability test).
// For each detector we run it on candles[0..n) for every n in a sweep, and track every event by a stable key (type + bar index).
//  - lag        : bars between the event's own bar and the first cut where it is visible (confirmation delay; 0 = visible on its own bar)
//  - vanished   : seen at some cut, absent at the last cut (revised away = repaint, unless legitimately mitigated; reported separately)
//  - flicker    : absent for a stretch and then back (unambiguous repainting)
//  - drift      : price attributes (top/bottom/level/target/entry/sl) differ between first sight and last sight
// Run:  npx tsx --tsconfig tests/tsconfig.json tests/audit/repaint.ts
import * as fs from 'fs';
import * as path from 'path';
import { pivots } from '../../src/ta';
import { ictAnalyze } from '../../src/ict';
import { smcAnalyze } from '../../src/smc';
import { patternsAnalyze } from '../../src/patterns';
import { candleMarks } from '../../src/candles';
import { sdDojiEngine } from '../../src/scalp';
import { analyzeAll } from '../../src/refine';

type C = { t: number; o: number; h: number; l: number; c: number; v?: number };
const GRAN = 900;
function series(seed: number, len: number): C[] {
  let s = seed * 7919 + 13; const rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  const out: C[] = []; let p = 100, dir = rnd() < 0.5 ? 1 : -1, leg = 0, vol = 0.4, regime = 0;
  const t0 = Date.UTC(2026, 9, 5, 0, 0, 0) / 1000;
  for (let i = 0; i < len; i++) {
    if (leg <= 0) { regime = rnd() < 0.35 ? 0 : 1; dir = rnd() < 0.55 ? dir : -dir; leg = 10 + Math.floor(rnd() * 40); }
    leg--; vol = Math.max(0.15, Math.min(1.2, vol * (0.92 + rnd() * 0.16)));
    const o = p, drift = regime ? dir * vol * (0.3 + rnd() * 0.8) : (rnd() - 0.5) * vol * 0.6; p = o + drift + (rnd() - 0.5) * vol;
    const h = Math.max(o, p) + rnd() * vol * 0.7 + (rnd() < 0.05 ? vol * 1.5 : 0), l = Math.min(o, p) - rnd() * vol * 0.7 - (rnd() < 0.05 ? vol * 1.5 : 0);
    out.push({ t: t0 + i * GRAN, o, h, l, c: p, v: 800 + rnd() * 2200 });
  }
  return out;
}

type Ev = { key: string; attr: number[] };
type Extract = (prefix: C[], now: Date) => Ev[];
const R = (x: number) => Math.round(x * 1e6) / 1e6;
const SAFE = <T>(f: () => T, d: T): T => { try { return f(); } catch { return d; } };
const D: Record<string, Extract> = {
  'ta.pivots (CONTROL)': (c) => { const q = pivots(c as any, 3); return [...q.hi.map((x) => ({ key: `H|${x.i}`, attr: [R(x.p)] })), ...q.lo.map((x) => ({ key: `L|${x.i}`, attr: [R(x.p)] }))]; },
  'ICT.orderBlocks': (c, n) => (SAFE(() => ictAnalyze(c as any, n), null as any)?.orderBlocks ?? []).map((z: any) => ({ key: `OB|${z.side}|${z.i}`, attr: [R(z.top), R(z.bottom)] })),
  'ICT.fvgs': (c, n) => (SAFE(() => ictAnalyze(c as any, n), null as any)?.fvgs ?? []).map((z: any) => ({ key: `FVG|${z.side}|${z.i}`, attr: [R(z.top), R(z.bottom)] })),
  'ICT.liquidity': (c, n) => (SAFE(() => ictAnalyze(c as any, n), null as any)?.liquidity ?? []).map((z: any) => ({ key: `LIQ|${z.side}|${z.i}`, attr: [R(z.price)] })),
  'ICT.lastBreak(BOS/CHoCH)': (c, n) => { const b = SAFE(() => ictAnalyze(c as any, n), null as any)?.lastBreak; return b ? [{ key: `${b.kind}|${b.dir}|${b.i}`, attr: [R(b.level)] }] : []; },
  'ICT.sweep': (c, n) => { const b = SAFE(() => ictAnalyze(c as any, n), null as any)?.sweep; return b ? [{ key: `SW|${b.side}|${b.i}`, attr: [R(b.price)] }] : []; },
  'ICT.mss': (c, n) => { const b = SAFE(() => ictAnalyze(c as any, n), null as any)?.mss; return b ? [{ key: `MSS|${b.dir}|${b.i}`, attr: [R(b.level)] }] : []; },
  'SMC.zones': (c) => (SAFE(() => smcAnalyze(c as any, {}), null as any)?.zones ?? []).map((z: any) => ({ key: `Z|${z.kind ?? ''}|${z.side ?? ''}|${z.i ?? z.from ?? ''}`, attr: [R(z.top ?? 0), R(z.bottom ?? 0)] })),
  'SMC.liquidity': (c) => (SAFE(() => smcAnalyze(c as any, {}), null as any)?.liquidity ?? []).map((z: any) => ({ key: `SL|${z.kind}|${z.side}|${z.i}`, attr: [R(z.price)] })),
  'SMC.swing(BOS/CHoCH)': (c) => { const b = SAFE(() => smcAnalyze(c as any, {}), null as any)?.swing; return b ? [{ key: `${b.kind}|${b.dir}|${b.i}`, attr: [R(b.level)] }] : []; },
  'SMC.internal(BOS/CHoCH)': (c) => { const b = SAFE(() => smcAnalyze(c as any, {}), null as any)?.internal; return b ? [{ key: `${b.kind}|${b.dir}|${b.i}`, attr: [R(b.level)] }] : []; },
  'PAT.patterns': (c) => (SAFE(() => patternsAnalyze(c as any), null as any)?.list ?? []).map((p: any) => ({ key: `${p.key}|${p.dir}|${p.points?.[0]?.i}|${p.points?.[p.points.length - 1]?.i}`, attr: [R(p.target), R(p.entry), R(p.sl)] })),
  'CDL.candleMarks': (c) => SAFE(() => candleMarks(c as any, 400), [] as any[]).map((m: any) => ({ key: `${m.i}|${m.label}|${m.dir}`, attr: [m.strength] })),
  'SCR.sdDoji signals': (c) => (SAFE(() => sdDojiEngine(c as any), null as any)?.signals ?? []).map((s: any) => ({ key: `${s.side}|${s.dojiI}`, attr: [R(s.entry ?? 0), R(s.stop ?? 0)] })),
};

const SEEDS = 10, LEN = 520, FROM = 220, TO = 480;
type Agg = { events: number; vanished: number; flicker: number; drift: number; lags: number[]; samples: string[] };
const agg: Record<string, Agg> = {}; for (const k of Object.keys(D)) agg[k] = { events: 0, vanished: 0, flicker: 0, drift: 0, lags: [], samples: [] };
let comboCuts = 0, comboFlip = 0, comboEntryMove = 0, comboScoreJump = 0;

const t0 = Date.now();
for (let sd = 1; sd <= SEEDS; sd++) {
  const full = series(sd, LEN);
  const per: Record<string, Map<string, { first: number; last: number; seenN: number; a0: string; aN: string }>> = {};
  for (const k of Object.keys(D)) per[k] = new Map();
  let prevCombo: any = null;
  for (let n = FROM; n <= TO; n++) {
    const prefix = full.slice(0, n), now = new Date((prefix[n - 1].t + GRAN) * 1000);
    for (const [name, fn] of Object.entries(D)) {
      const evs = fn(prefix, now), m = per[name];
      for (const e of evs) { const r = m.get(e.key), a = e.attr.join(','); if (!r) m.set(e.key, { first: n, last: n, seenN: 1, a0: a, aN: a }); else { r.last = n; r.seenN++; r.aN = a; } }
    }
    const all = SAFE(() => analyzeAll(prefix as any, now), null as any), cb = all?.combo;
    if (prevCombo !== undefined && n > FROM) { comboCuts++; if ((prevCombo?.side ?? null) !== (cb?.side ?? null) && prevCombo && cb) comboFlip++; if (prevCombo && cb && prevCombo.side === cb.side && Math.abs(prevCombo.entry - cb.entry) > 0.05 * (all?.ict?.atr ?? 1)) comboEntryMove++; if (prevCombo && cb && Math.abs(prevCombo.score - cb.score) >= 15) comboScoreJump++; }
    prevCombo = cb ? { side: cb.side, entry: cb.entry, score: cb.score } : null;
  }
  for (const [name, m] of Object.entries(per)) {
    const A = agg[name];
    for (const [key, r] of m) {
      const idx = Number(key.split('|').filter((x) => /^\d+$/.test(x))[0]); const born = r.first;
      if (r.first === FROM) continue; // already present at the first cut: lag unknowable
      A.events++; if (isFinite(idx)) A.lags.push(born - 1 - idx); // index of newest bar at cut n is n-1
      const span = r.last - r.first + 1;
      if (r.seenN < span) { A.flicker++; if (A.samples.length < 3) A.samples.push(`flicker ${key} seed${sd}`); }
      else if (r.last < TO) { A.vanished++; }
      if (r.a0 !== r.aN) { A.drift++; if (A.samples.length < 3) A.samples.push(`drift ${key} ${r.a0} -> ${r.aN} seed${sd}`); }
    }
  }
}
const pct = (a: number, b: number) => (b ? (100 * a / b).toFixed(1) + '%' : 'n/a');
const q = (a: number[], p: number) => { if (!a.length) return NaN; const s = [...a].sort((x, y) => x - y); return s[Math.min(s.length - 1, Math.floor(p * s.length))]; };
const rows = Object.entries(agg).map(([k, A]) => ({ detector: k, events: A.events, vanished: A.vanished, vanishedPct: pct(A.vanished, A.events), flicker: A.flicker, flickerPct: pct(A.flicker, A.events), drift: A.drift, driftPct: pct(A.drift, A.events), lagMedian: q(A.lags, 0.5), lagP90: q(A.lags, 0.9), lagMin: A.lags.length ? Math.min(...A.lags) : NaN, samples: A.samples }));
console.log(`seeds=${SEEDS} bars=${LEN} cuts/seed=${TO - FROM + 1} elapsed=${((Date.now() - t0) / 1000).toFixed(0)}s`);
console.table(rows.map(({ samples, ...r }) => r));
console.log(`COMBO (analyzeAll) bar-to-bar: cuts=${comboCuts} sideFlip=${comboFlip} (${pct(comboFlip, comboCuts)}) entryMoved>0.05ATR(same side)=${comboEntryMove} scoreJump>=15=${comboScoreJump}`);
for (const r of rows) if (r.samples.length) console.log('  samples', r.detector, JSON.stringify(r.samples));
const outFile = path.join(__dirname, 'repaint_result.json');
fs.writeFileSync(outFile, JSON.stringify({ rows, combo: { comboCuts, comboFlip, comboEntryMove, comboScoreJump } }, null, 1));
console.log('saved ' + outFile);
