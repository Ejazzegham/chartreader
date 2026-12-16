// Setup guard: a trade setup must be mathematically valid before it can be shown as ready.
// Pure functions, no dependency on the analysis code, so it works as a runtime safety net AND as an independent test oracle (tests/setupguard.test.ts, tests/audit/setup_holdout).
// It only ever BLOCKS an invalid setup (ready -> false, with the reason); it never creates or changes levels.

export type GuardSetup = {
  side: 'buy' | 'sell'; entry: number; sl: number; tps: number[]; rr?: number[];
  zoneTop?: number; zoneBottom?: number; ready?: boolean;
};
export type GuardOpts = {
  price?: number;            // latest price: a setup whose stop or first target is already passed is no longer valid
  atr?: number;              // for the minimum stop distance
  minRiskAtr?: number;       // stop distance must be at least this many ATR (default 0.25: tighter than that is noise)
  maxRiskAtr?: number;       // ... and at most this many (default 12)
  mainRR?: number;           // a READY setup needs its second target at least this many R (default 2)
  rrTol?: number;            // allowed rounding difference between the written risk:reward and the computed one (default 0.06)
};

export function setupProblems(s: GuardSetup, o: GuardOpts = {}): string[] {
  const out: string[] = [], buy = s.side === 'buy', e = s.entry, sl = s.sl, tps = s.tps || [];
  const nums = [e, sl, ...tps];
  if (nums.some((x) => typeof x !== 'number' || !isFinite(x) || x <= 0)) return ['a price level is missing, zero, negative or not a number'];
  if (tps.length < 3) out.push('fewer than three targets');
  const risk = Math.abs(e - sl);
  if (buy ? !(sl < e) : !(sl > e)) out.push(`the stop ${sl} is not on the losing side of the entry ${e} for a ${s.side}`);
  for (let k = 0; k < tps.length; k++) if (buy ? !(tps[k] > e) : !(tps[k] < e)) out.push(`target ${k + 1} (${tps[k]}) is not on the winning side of the entry`);
  for (let k = 1; k < tps.length; k++) if (buy ? !(tps[k] > tps[k - 1]) : !(tps[k] < tps[k - 1])) out.push(`target ${k + 1} is not further than target ${k}`);
  if (risk > 0 && s.rr) {
    const tol = o.rrTol ?? 0.06;
    for (let k = 0; k < Math.min(3, tps.length, s.rr.length); k++) { const calc = Math.abs(tps[k] - e) / risk; if (Math.abs(calc - s.rr[k]) > tol + 0.01 * calc) out.push(`risk:reward ${k + 1} is written as ${s.rr[k]} but the levels give ${calc.toFixed(2)}`); }
  }
  if (s.zoneTop !== undefined && s.zoneBottom !== undefined) {
    const eps = 1e-9 + risk * 1e-6;
    if (e < s.zoneBottom - eps || e > s.zoneTop + eps) out.push('the entry is outside its zone');
    // (A stop inside a large zone is legitimate when it sits beyond the swept extreme: ICT puts the stop beyond the stop-run low/high, not necessarily beyond the whole block.)
  }
  if (o.atr && o.atr > 0 && risk > 0) {
    const r = risk / o.atr;
    if (r < (o.minRiskAtr ?? 0.25)) out.push(`the stop is only ${r.toFixed(2)} ATR away (too tight to be meaningful)`);
    if (r > (o.maxRiskAtr ?? 12)) out.push(`the stop is ${r.toFixed(1)} ATR away (too wide)`);
  }
  if (o.price !== undefined && isFinite(o.price)) {
    if (buy ? o.price <= sl : o.price >= sl) out.push('price is already beyond the stop: the setup is invalidated');
    if (tps.length && (buy ? o.price >= tps[0] : o.price <= tps[0])) out.push('price already reached the first target: the entry was missed');
  }
  if (s.ready && risk > 0 && tps.length > 1) { const main = Math.abs(tps[1] - e) / risk; if (main < (o.mainRR ?? 2) - 0.06) out.push(`a ready setup needs its main target at ${o.mainRR ?? 2}R or more, this one has ${main.toFixed(2)}R`); }
  return out;
}

// Convenience: block a setup in place. Returns true when it was blocked. Never changes a level.
export function guardSetup(s: (GuardSetup & { ready?: boolean; missing?: string[] }) | undefined, o: GuardOpts = {}): boolean {
  if (!s) return false;
  const bad = setupProblems(s, o);
  if (!bad.length) return false;
  s.ready = false; (s.missing ??= []).unshift(`Invalid levels: ${bad[0]}`);
  return true;
}
