import type { Candle } from './markets';
import { volumeSource, feedHasVolume, attachVolume, setVolState, getVolState, tickVolOk, volCover, setVolUsed, setTickState, getTickState, closedCandles } from './volume';
import { yahooVolumeMulti } from './fallback';
import { bnCandles } from './crypto';
import { nowSrv } from './clock';

// Counts the Deriv ticks inside each candle (markets.ts): returns bars { t: candle start, v: tick count } for the candles that are fully covered.
export type TickLoader = (sym: string, gran: number, fromT: number, alive: () => boolean, count?: number, onPart?: (b: Candle[]) => void) => Promise<Candle[]>;

const share = (c: Candle[]) => { const k = volCover(c); return k.of ? k.have / k.of : 0; };
// Does the NEWEST CLOSED candle carry volume? The volume tools read that candle; a source that is a few minutes late (Yahoo futures can run ~10 min behind)
// leaves it empty, and the read would then be about an old candle. A source that has it wins over one that has not.
const newestClosedHasVol = (c: Candle[]) => { const cc = closedCandles(c, nowSrv()), x = cc[cc.length - 1]; return !!x && (x.v ?? 0) > 0; };

// Wraps a candle callback: every time candles arrive, real volume (see volume.ts) is merged in before they reach the charts and the analysis.
//  1. Exchange volume first: Binance spot (crypto) or CME / COMEX / NYMEX / ICE futures (forex majors, gold, silver, oil), polled every 20 s.
//  2. Deriv TICK volume when the futures volume does not load, has too many empty candles, or the pair has no futures contract (crosses).
//     Only one of the two is used for all candles at a time (never mixed inside one chart) and the volume label says which one.
// If neither can be reached the candles still flow, just without volume (the volume tools then say so and give no signal).
export function withVolume(sym: string, gran: number, count: number, cb: (c: Candle[]) => void, ticks?: TickLoader) {
  const src = feedHasVolume(sym) ? null : volumeSource(sym);
  const tk = !!ticks && !feedHasVolume(sym) && tickVolOk(sym, gran);
  if (!src && !tk) return { push: cb, stop: () => {} };
  let bars: Candle[] = [], last: Candle[] = [], dead = false, timer: any = null, busy = false, futTried = false;
  let tTimer: any = null, tStarted = false, tBusy = false, bTimer: any = null, mode: 'futures' | 'ticks' = 'futures';
  const tmap = new Map<number, number>();
  if (src && getVolState(sym, gran) !== 'ok') setVolState(sym, gran, 'loading');
  if (tk && getTickState(sym, gran) !== 'ok') setTickState(sym, gran, 'loading');
  const tickBars = (): Candle[] => [...tmap.entries()].map(([t, v]) => ({ t, o: 0, h: 0, l: 0, c: 0, v }));

  const emit = () => {
    if (dead || !last.length) return;
    const fut = bars.length ? attachVolume(last, bars, gran) : null;
    let out: Candle[] = fut ?? last, used: 'futures' | 'ticks' | null = fut ? 'futures' : null;
    // ticks take over when futures volume is missing or thin (95% needed to go back, so the source does not flip on every poll)
    const futOk = !!fut && share(fut) >= (mode === 'ticks' ? 0.95 : 0.85) && newestClosedHasVol(fut);
    if (tk && tmap.size && !futOk) {
      const t = attachVolume(last, tickBars(), gran);
      if (!fut || share(t) > share(fut) || (!newestClosedHasVol(fut) && newestClosedHasVol(t))) { out = t; used = 'ticks'; }
    }
    if (used) { mode = used; setVolUsed(sym, gran, used); }
    cb(out === last ? last.slice() : out); // always a new array, so screens re-render when only the volume state changed
    // start counting ticks when there is no futures contract, or the futures volume failed / is thin
    if (tk && !tStarted && (!src || (futTried && !futOk))) { tStarted = true; loadTicks(); }
  };

  // ---- exchange volume ----
  const miss = () => { if (bars.length) return true; futTried = true; setVolState(sym, gran, 'failed'); emit(); return false; };
  const load = async () => {
    timer = null;
    if (dead) return;
    let healthy = true;
    if (!busy) {
      busy = true;
      try {
        const b = src!.kind === 'binance' ? await bnCandles(src!.raw, gran, Math.max(count, 300)) : await yahooVolumeMulti(src!.y2 ? [src!.y, src!.y2] : [src!.y], gran);
        if (!dead && b.length) { bars = b; futTried = true; setVolState(sym, gran, 'ok'); emit(); } else if (!dead) healthy = miss();
      } catch { healthy = miss(); } finally { busy = false; }
    }
    if (!dead) timer = setTimeout(load, healthy ? 20000 : 8000);
  };

  // ---- Deriv tick volume ----
  const loadTicks = async () => {
    tTimer = null;
    if (dead || tBusy) return;
    tBusy = true;
    const first = tmap.size === 0, n = last.length;
    if (!n) { tBusy = false; tTimer = setTimeout(loadTicks, 2000); return; }
    // first load: back to the oldest candle of the chart (as far as the page budget reaches, newest first, shown while loading);
    // later loads: only the newest candles (older counts never change)
    // later loads: from the start of the PREVIOUS candle (it just closed and needs its final count, the forming one grows), not a fixed 3 candles,
    // so an H1 chart does not read 3 hours of ticks every 15 seconds
    const nowS = Math.floor(nowSrv() / 1000), fromT = first ? last[0].t : Math.floor(nowS / gran) * gran - gran;
    const take = (bars: Candle[]) => { bars.forEach((x) => { if (x.v !== undefined) tmap.set(x.t, x.v); }); if (bars.length) { setTickState(sym, gran, 'ok'); emit(); } };
    try {
      const b = await ticks!(sym, gran, fromT, () => !dead, first ? 5000 : Math.min(5000, Math.max(300, (nowS - fromT) * 2)), first ? (part) => { if (!dead) take(part); } : undefined);
      if (!dead && b.length) take(b);
      else if (!dead && !tmap.size) { setTickState(sym, gran, 'failed'); emit(); }
    } catch { if (!dead && !tmap.size) { setTickState(sym, gran, 'failed'); emit(); } }
    tBusy = false;
    if (!dead) tTimer = setTimeout(loadTicks, tmap.size ? 15000 : 10000);
  };

  // ---- every minute, right after the clock passes a minute mark ----
  // The 15 / 20 second polls can sit up to 20 s before a candle closes, so the closed candle would keep a short volume until the next poll. One extra load
  // 1.5 s after every minute mark (all sources are 1-minute based, so every timeframe's candle closes on a minute mark) gives the closed candle its final volume.
  const armBoundary = () => {
    if (dead) return;
    const nowMs = nowSrv(), next = (Math.floor(nowMs / 60000) + 1) * 60000 + 1500; // server clock: a wrong PC clock must not move the refresh
    bTimer = setTimeout(() => {
      if (dead) return;
      if (src && !busy) { clearTimeout(timer); load(); }
      if (tk && tStarted && !tBusy) { clearTimeout(tTimer); loadTicks(); }
      armBoundary();
    }, next - nowMs);
  };
  if (src) load();
  armBoundary();
  return { push: (c: Candle[]) => { last = c; emit(); }, stop: () => { dead = true; clearTimeout(timer); clearTimeout(tTimer); clearTimeout(bTimer); } };
}
