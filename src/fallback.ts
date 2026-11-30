import { xfetch } from './net';
import type { Candle } from './markets';

// Backup source (Yahoo Finance public chart data) for forex, metals and crypto when the Deriv feed is unreachable.
// Deriv synthetic indices (Volatility, Boom/Crash, Step) exist only on Deriv, so they have no backup.
const YM: Record<string, string> = {
  frxEURUSD: 'EURUSD=X', frxGBPUSD: 'GBPUSD=X', frxUSDJPY: 'USDJPY=X', frxAUDUSD: 'AUDUSD=X', frxUSDCAD: 'USDCAD=X',
  frxUSDCHF: 'USDCHF=X', frxNZDUSD: 'NZDUSD=X', frxEURJPY: 'EURJPY=X', frxGBPJPY: 'GBPJPY=X',
  frxXAUUSD: 'GC=F', frxXAGUSD: 'SI=F', frxDXY: 'DX-Y.NYB',
  frxWTI: 'CL=F', frxBRENT: 'BZ=F', // oil: NYMEX WTI and ICE Brent futures (the futures contract IS the chart, so its volume comes in the same answer)
  // crypto is NOT here on purpose: every crypto price and candle comes from Binance (see crypto.ts cryBn), never from a third price level
};
// EVERY forex pair gets a backup price, not only the nine in the table: Yahoo serves any pair of these currencies as "<BASE><QUOTE>=X" (EURGBP=X, AUDJPY=X ...).
// Before, a cross such as EUR/GBP or AUD/JPY had no backup at all, so it stayed blank whenever Deriv was not ticking it. Metals, DXY and oil stay in the table above.
const FX_CCY = new Set(['USD', 'EUR', 'GBP', 'JPY', 'AUD', 'NZD', 'CAD', 'CHF', 'SEK', 'NOK', 'SGD', 'ZAR', 'MXN', 'TRY', 'PLN']);
const ym = (id: string): string | undefined => {
  if (YM[id]) return YM[id];
  const m = /^frx([A-Z]{3})([A-Z]{3})$/.exec(id);
  return m && m[1] !== m[2] && FX_CCY.has(m[1]) && FX_CCY.has(m[2]) ? `${m[1]}${m[2]}=X` : undefined;
};
export const yahooId = (id: string): string | undefined => ym(id);
// Oil is not listed on Deriv under one stable name, so WTI and Brent are read from the futures contract itself.
export const OIL_IDS = ['frxWTI', 'frxBRENT'];
// Pairs that Deriv does not list at all (the US Dollar Index, oil): their price and candles come from this source only, always.
export const yahooOnly = (id: string) => id === 'frxDXY' || OIL_IDS.includes(id);
// Markets whose Yahoo candles carry their OWN exchange volume (the futures contract is the chart). DXY is not one of them: its candles are the spot index.
export const yahooCarriesVolume = (id: string) => OIL_IDS.includes(id);

const RANGE: Record<number, [string, string]> = { 60: ['1m', '5d'], 180: ['1m', '5d'], 300: ['5m', '5d'], 900: ['15m', '5d'], 1800: ['30m', '1mo'], 3600: ['60m', '1mo'], 7200: ['60m', '3mo'], 14400: ['60m', '3mo'], 86400: ['1d', '1y'] };

// Two Yahoo hosts serve the same data: if one is blocked or slow on this network the other is tried (each with its own time limit).
const HOSTS = ['query1.finance.yahoo.com', 'query2.finance.yahoo.com'];
async function get(y: string, interval: string, range: string): Promise<any> {
  let err: any;
  for (const h of HOSTS) {
    // time limit: without it a silent network made the backup feed wait forever and never retry
    const ctl = new AbortController(), to = setTimeout(() => ctl.abort(), 8000);
    try {
      const r = await xfetch(`https://${h}/v8/finance/chart/${encodeURIComponent(y)}?interval=${interval}&range=${range}`, { headers: { 'User-Agent': 'Mozilla/5.0' }, signal: ctl.signal });
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      return (await r.json())?.chart?.result?.[0];
    } catch (e) { err = e; } finally { clearTimeout(to); }
  }
  throw err;
}

export function parseCandles(res: any, gran: number, count = 120): Candle[] {
  const ts: number[] = res?.timestamp ?? [], q = res?.indicators?.quote?.[0];
  if (!q) return [];
  let out: Candle[] = [];
  ts.forEach((t, i) => {
    const o = q.open?.[i], h = q.high?.[i], l = q.low?.[i], c = q.close?.[i];
    const vol = q.volume?.[i];
    if ([o, h, l, c].every((v) => typeof v === 'number' && isFinite(v))) out.push({ t, o, h, l, c, v: typeof vol === 'number' && vol > 0 ? vol : undefined });
  });
  if (gran === 14400 || gran === 7200 || gran === 180) { // Yahoo has no 4h / 2h / 3m bars: build them from the smaller bars
    const m = new Map<number, Candle>();
    out.forEach((x) => {
      const k = Math.floor(x.t / gran) * gran, b = m.get(k);
      m.set(k, b ? { t: k, o: b.o, h: Math.max(b.h, x.h), l: Math.min(b.l, x.l), c: x.c, v: b.v !== undefined || x.v !== undefined ? (b.v ?? 0) + (x.v ?? 0) : undefined } : { ...x, t: k });
    });
    out = [...m.values()];
  }
  return out.slice(-count);
}

// ---- Futures-to-spot gap (the LAST-RESORT path for gold / silver, and the small forex gap) ----
// Yahoo's futures contracts (GC=F, SI=F) trade ABOVE spot (gold: usually $15 to $35, and the gap moves). Mixing the two inside one trade makes a setup
// built on futures candles "touch" its entry and targets on a spot quote that never got there. Gold / silver now read real SPOT first (see
// "GOLD AND SILVER" below); only when that cannot be verified are futures used, and then only after the gap to a REAL spot price (a Deriv tick or
// gold-api.com) was measured and taken off. With no measured gap there is no gold price at all (futAligned = false), never a raw futures price.
const FUT_PROXY = new Set(['frxXAUUSD', 'frxXAGUSD']);
export const isFutProxy = (id: string) => FUT_PROXY.has(id);
// Forex pairs have a small gap too (Deriv's feed vs the backup, usually a pip or so). It is measured the same way and taken off, but kept only 30 minutes
// (a futures premium is stable for hours, a forex difference is noise) and a forex backup is never blocked while the gap is unknown.
const isGapped = (id: string) => !!ym(id) && !yahooOnly(id);
const GAP_MAX_AGE_FX = 30 * 60e3;
const GAP_MAX_AGE = 6 * 3600e3, GAP_REFRESH = 10 * 60e3, SPOT_FRESH = 90e3;
const spotRef = new Map<string, { p: number; at: number }>(), gapOf = new Map<string, { v: number; at: number }>(), learning = new Set<string>();
export const futGap = (id: string, now = Date.now()): number | undefined => { const g = gapOf.get(id); return g && now - g.at < (FUT_PROXY.has(id) ? GAP_MAX_AGE : GAP_MAX_AGE_FX) ? g.v : undefined; };
export const futAligned = (id: string, now = Date.now()) => !FUT_PROXY.has(id) || futGap(id, now) !== undefined;
export const resetFutGap = () => { spotRef.clear(); gapOf.clear(); learning.clear(); gaCache.clear(); delete feedKind.frxXAUUSD; delete feedKind.frxXAGUSD; };
// Call this with every fresh price the MAIN (spot) feed gives for the symbol. It keeps the gap up to date in the background.
export function noteSpot(id: string, price: number, now = Date.now()) {
  if (!isGapped(id) || !(price > 0)) return;
  spotRef.set(id, { p: price, at: now });
  const g = gapOf.get(id);
  if (!g || now - g.at > GAP_REFRESH) void learnGap(id);
}
async function learnGap(id: string) {
  if (learning.has(id)) return;
  learning.add(id);
  try {
    // Gold / silver: the real spot price may come from a fresh Deriv tick OR from gold-api.com, so the gap can be measured even when Deriv is unreachable.
    const d = spotRef.get(id), deriv = d && Date.now() - d.at < SPOT_FRESH ? d.p : undefined;
    const [fm, sp] = await Promise.all([get(ym(id)!, '1d', '5d'), FUT_PROXY.has(id) ? spotRefFor(id) : Promise.resolve(deriv)]);
    const fut = Number(fm?.meta?.regularMarketPrice);
    if (isFinite(fut) && fut > 0 && sp && Math.abs(sp - fut) < sp * (FUT_PROXY.has(id) ? 0.03 : 0.005)) gapOf.set(id, { v: sp - fut, at: Date.now() }); // a gap over 3% is bad data, not a premium
  } catch {} finally { learning.delete(id); }
}

// =====================================================================================
// GOLD AND SILVER: THE PRICE MUST BE SPOT.
// TradingView (OANDA:XAUUSD), brokers and Deriv all quote SPOT gold. The only gold this backup used to serve was the COMEX FUTURES contract
// (GC=F / SI=F): it trades $15 to $35 above spot (cost of carry, and it changes when the contract month rolls) and Yahoo shows CME futures about
// 10 minutes late. That is why the website showed 3679.8 while TradingView showed 3652.3. Order of trust now:
//   1. Yahoo's SPOT symbols (XAUUSD=X, XAGUSD=X), accepted only when a second independent spot source agrees (a fresh Deriv tick or gold-api.com);
//      with no second source reachable, only when the price sits within 3% of the futures contract (catches a dead or garbage feed).
//   2. Otherwise the futures chart minus a gap that was measured against a REAL spot price (Deriv tick or gold-api.com).
//   3. Otherwise nothing. A raw futures price is never shown as gold or silver.
// =====================================================================================
const SPOT_Y: Record<string, string> = { frxXAUUSD: 'XAUUSD=X', frxXAGUSD: 'XAGUSD=X' }; // Yahoo SPOT symbols
const SPOT_G: Record<string, string> = { frxXAUUSD: 'XAU', frxXAGUSD: 'XAG' };            // gold-api.com spot symbols (free, no key, real time)
const SPOT_TOL: Record<string, number> = { frxXAUUSD: 0.0025, frxXAGUSD: 0.006 };         // two spot sources may differ by this much (gold: about $9)
export const spotSymbol = (id: string): string | undefined => SPOT_Y[id];
// What the last backup price / candles of a metal really were (the chart shows it as a small label): true spot, or futures matched to spot.
export const feedKind: Record<string, 'spot' | 'adjusted'> = {};
// Spot metals trade from Sunday ~23:00 UTC to Friday ~22:00 UTC with a one-hour break. In those windows a quiet feed is normal, so freshness is not checked.
const metalsMaybeClosed = (now = Date.now()) => { const d = new Date(now), day = d.getUTCDay(), h = d.getUTCHours(); return day === 6 || (day === 5 && h >= 21) || (day === 0 && h < 23) || h === 21 || h === 22; };

const gaCache = new Map<string, { p: number; at: number }>();
export async function goldApiSpot(id: string): Promise<number | undefined> {
  const s = SPOT_G[id];
  if (!s) return undefined;
  const hit = gaCache.get(id);
  if (hit && Date.now() - hit.at < 4000) return hit.p;
  const ctl = new AbortController(), to = setTimeout(() => ctl.abort(), 6000);
  try {
    const r = await xfetch(`https://api.gold-api.com/price/${s}`, { signal: ctl.signal });
    if (!r.ok) return undefined;
    const j = await r.json(), p = Number(j?.price), t = Date.parse(j?.updatedAt);
    if (!(isFinite(p) && p > 0)) return undefined;
    if (isFinite(t) && Date.now() - t > 20 * 60e3 && !metalsMaybeClosed()) return undefined; // the market is open but this reading is old: do not trust it
    gaCache.set(id, { p, at: Date.now() });
    return p;
  } catch { return undefined; } finally { clearTimeout(to); }
}
// The real spot price to check against: a fresh Deriv tick first, then gold-api.com.
async function spotRefFor(id: string): Promise<number | undefined> {
  const s = spotRef.get(id);
  if (s && Date.now() - s.at < SPOT_FRESH) return s.p;
  return goldApiSpot(id);
}
async function futMeta(id: string): Promise<{ price: number; prev: number } | undefined> {
  try {
    const m = (await get(YM[id], '1d', '5d'))?.meta, price = Number(m?.regularMarketPrice), prev = Number(m?.chartPreviousClose ?? m?.previousClose);
    return isFinite(price) && price > 0 ? { price, prev: isFinite(prev) && prev > 0 ? prev : price } : undefined;
  } catch { return undefined; }
}
// Can this Yahoo spot reading be trusted as the real spot price?
async function spotAgrees(id: string, p: number): Promise<boolean> {
  if (!(p > 0)) return false;
  const ref = await spotRefFor(id);
  if (ref) return Math.abs(p - ref) / ref <= SPOT_TOL[id];
  const f = await futMeta(id); // no second spot source reachable: it must at least sit in the futures' neighbourhood
  return !!f && Math.abs(p - f.price) / f.price <= 0.03;
}
async function ensureGap(id: string): Promise<number | undefined> {
  let g = futGap(id);
  if (g === undefined) { await learnGap(id); g = futGap(id); }
  return g;
}
async function metalCandles(id: string, gran: number, count: number, rg: [string, string]): Promise<Candle[]> {
  try {
    const c = parseCandles(await get(SPOT_Y[id], rg[0], rg[1]), gran, count), last = c[c.length - 1];
    const fresh = !!last && (metalsMaybeClosed() || Date.now() / 1000 - last.t <= 3 * gran + 300);
    if (c.length > 1 && fresh && (await spotAgrees(id, last.c))) { feedKind[id] = 'spot'; return c; }
  } catch {}
  const g = await ensureGap(id);
  if (g === undefined) return []; // nothing verified: no candles rather than futures candles that look like spot
  const f = parseCandles(await get(YM[id], rg[0], rg[1]), gran, count);
  feedKind[id] = 'adjusted';
  return f.map((x) => ({ ...x, o: x.o + g, h: x.h + g, l: x.l + g, c: x.c + g }));
}
async function metalQuote(id: string): Promise<{ price: number; prev: number } | null> {
  const ym = await get(SPOT_Y[id], '1d', '5d').then((r) => r?.meta, () => undefined);
  const yp = Number(ym?.regularMarketPrice), yprev = Number(ym?.chartPreviousClose ?? ym?.previousClose), yt = Number(ym?.regularMarketTime);
  const fresh = !(yt > 0) || metalsMaybeClosed() || Date.now() / 1000 - yt <= 600;
  const yprevOk = isFinite(yprev) && yprev > 0;
  if (isFinite(yp) && yp > 0 && fresh && (await spotAgrees(id, yp))) { feedKind[id] = 'spot'; return { price: yp, prev: yprevOk ? yprev : yp }; }
  // Yahoo's spot is missing, late or disagrees: real-time spot from gold-api.com, previous close from the futures chart moved by the same gap.
  const ref = await spotRefFor(id), f = await futMeta(id);
  if (ref && f && Math.abs(ref - f.price) < ref * 0.03) { feedKind[id] = 'adjusted'; return { price: ref, prev: f.prev + (ref - f.price) }; }
  if (ref) { feedKind[id] = 'adjusted'; return { price: ref, prev: yprevOk && Math.abs(yprev - ref) < ref * 0.1 ? yprev : ref }; }
  return null;
}

export async function yahooCandles(id: string, gran: number, count = 120): Promise<Candle[]> {
  const y = ym(id), rg = RANGE[gran];
  if (!y || !rg) return [];
  if (SPOT_Y[id]) return metalCandles(id, gran, count, rg); // gold / silver: spot only, see above
  const c = parseCandles(await get(y, rg[0], rg[1]), gran, count), g = isGapped(id) ? futGap(id) : undefined;
  return g === undefined ? c : c.map((x) => ({ ...x, o: x.o + g, h: x.h + g, l: x.l + g, c: x.c + g }));
}

// Raw bars of any Yahoo symbol, used ONLY for their volume (CME / COMEX / ICE futures that track a spot pair). Not aggregated here:
// attachVolume() sums them into the chart's candles. Daily candles use hourly bars so the UTC day lines up.
const VRANGE: Record<number, [string, string]> = { 60: ['1m', '1d'], 180: ['1m', '1d'], 300: ['5m', '5d'], 900: ['15m', '5d'], 1800: ['30m', '1mo'], 3600: ['60m', '1mo'], 7200: ['60m', '3mo'], 14400: ['60m', '3mo'], 86400: ['60m', '1y'] };
export async function yahooVolume(y: string, gran: number): Promise<Candle[]> {
  const rg = VRANGE[gran];
  if (!rg) return [];
  const res = await get(y, rg[0], rg[1]), ts: number[] = res?.timestamp ?? [], q = res?.indicators?.quote?.[0];
  if (!q) return [];
  const out: Candle[] = [];
  ts.forEach((t, i) => { const v = q.volume?.[i]; if (typeof v === 'number' && v > 0) out.push({ t, o: 0, h: 0, l: 0, c: 0, v }); });
  return out;
}

// Volume of one futures contract, or of a cross-pair proxy made of its two currency legs (EUR/JPY = EUR futures + JPY futures).
// With two legs a bar is kept only where BOTH legs traded, so a half-sum never sits next to a full one and fakes a volume drop.
export async function yahooVolumeMulti(ys: string[], gran: number): Promise<Candle[]> {
  if (ys.length === 1) return yahooVolume(ys[0], gran);
  const parts = await Promise.all(ys.map((y) => yahooVolume(y, gran).catch(() => [] as Candle[])));
  const sum = new Map<number, { v: number; n: number }>();
  parts.forEach((p) => p.forEach((b) => { const k = sum.get(b.t) ?? { v: 0, n: 0 }; k.v += b.v ?? 0; k.n++; sum.set(b.t, k); }));
  return [...sum.entries()].filter(([, k]) => k.n === ys.length).sort((a, b) => a[0] - b[0]).map(([t, k]) => ({ t, o: 0, h: 0, l: 0, c: 0, v: k.v }));
}

export async function yahooQuote(id: string): Promise<{ price: number; prev: number } | null> {
  const y = ym(id);
  if (!y) return null;
  if (SPOT_Y[id]) return metalQuote(id); // gold / silver: spot only, see above
  const m = (await get(y, '1d', '5d'))?.meta;
  const g = isGapped(id) ? futGap(id) ?? 0 : 0; // futures -> spot (gold / silver), backup -> Deriv level (forex)
  const price = Number(m?.regularMarketPrice) + g, prev = Number(m?.chartPreviousClose ?? m?.previousClose) + g;
  return isFinite(price) ? { price, prev: isFinite(prev) ? prev : price } : null;
}
