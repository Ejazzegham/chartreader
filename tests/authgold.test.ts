import { authReady } from '../src/authReady';
import { makeGuard } from '../src/priceGuard';
import { noteSpot, futGap, futAligned, resetFutGap, yahooQuote, yahooCandles, isFutProxy, feedKind } from '../src/fallback';

let fails = 0;
const ok = (c: unknown, m: string) => { if (!c) { fails++; console.log('FAIL', m); } else console.log('ok  ', m); };
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

(async () => {
  // ---------- saved login is restored on start (Firebase 9 has no authStateReady) ----------
  let fired = 0;
  const v9 = { onAuthStateChanged: (cb: (u: unknown) => void) => { setTimeout(() => { fired++; cb({ uid: 'u1' }); }, 20); return () => {}; } };
  await authReady(v9 as any); ok(fired === 1, 'Firebase 9 (no authStateReady): waits for the saved login to be read, no TypeError');
  let called = 0; await authReady({ authStateReady: async () => { called++; }, onAuthStateChanged: () => () => {} } as any); ok(called === 1, 'Firebase 10+: uses authStateReady');
  const t0 = Date.now(); await authReady({ onAuthStateChanged: () => () => {} } as any, 120); ok(Date.now() - t0 >= 100 && Date.now() - t0 < 1000, 'never blocks the start for ever (time limit)');
  await authReady({ onAuthStateChanged: () => { throw new Error('boom'); } } as any); ok(true, 'a failing auth object does not throw');
  let offCalled = false; await authReady({ onAuthStateChanged: (cb: any) => { cb(null); return () => { offCalled = true; }; } } as any); ok(offCalled, 'the listener is removed again (even when it answers at once)');

  // ---------- price guard: one far-off reading cannot move a trade ----------
  const g = makeGuard();
  const q = (p: number) => ({ price: p });
  const a = q(4150.1); ok(g('XAU', a, a.price) === 4150.1, 'first reading is accepted');
  const b = q(4150.9); ok(g('XAU', b, b.price) === 4150.9, 'normal tick is accepted');
  const s1 = q(4169.2); ok(g('XAU', s1, s1.price) === undefined, 'a jump of $18 in one reading is held back');
  ok(g('XAU', s1, s1.price) === undefined, 'the same reading seen again is NOT a confirmation');
  const back = q(4151.2); ok(g('XAU', back, back.price) === 4151.2, 'the price comes back: the spike is forgotten');
  const m1 = q(4165); ok(g('XAU', m1, m1.price) === undefined, 'a feed that moved to another level: first reading held');
  const m2 = q(4165.3); ok(g('XAU', m2, m2.price) === 4165.3, 'second reading at the new level confirms it (a real gap is accepted)');
  ok(g('EUR', q(1.1), 1.1) === 1.1 && g('XAU', m2, m2.price) === 4165.3, 'symbols are kept apart; an accepted reading seen again keeps its price');

  // ---------- gold / silver: the website must show SPOT (what TradingView shows), never the COMEX futures price ----------
  // A fake network that tells the three sources apart by URL: Yahoo FUTURES (GC=F, SI=F), Yahoo SPOT (XAUUSD=X, XAGUSD=X) and gold-api.com (real-time spot).
  // `null` = that source is down. Bars are timestamped "now", so they count as fresh at any hour of the week.
  const realFetch = globalThis.fetch;
  const lv: Record<string, number | null> = { GC: 3679.8, XAU: 3652.3, API_XAU: 3652.3, SI: 48.9, XAG: 48.4, API_XAG: 48.4, EUR: 1.1 };
  (globalThis as any).fetch = async (url: string) => {
    const u = decodeURIComponent(String(url));
    const key = u.includes('api.gold-api.com') ? 'API_' + u.split('/').pop() : /GC=F/.test(u) ? 'GC' : /SI=F/.test(u) ? 'SI' : /XAUUSD=X/.test(u) ? 'XAU' : /XAGUSD=X/.test(u) ? 'XAG' : 'EUR';
    const v = lv[key];
    if (v == null) return { ok: false, status: 503, json: async () => ({}) };
    if (key.startsWith('API_')) return { ok: true, json: async () => ({ name: 'x', price: v, symbol: key.slice(4), updatedAt: new Date().toISOString() }) };
    const n = 12, now = Math.floor(Date.now() / 1000), ts = Array.from({ length: n }, (_, i) => now - (n - 1 - i) * 300);
    return { ok: true, json: async () => ({ chart: { result: [{ meta: { regularMarketPrice: v, chartPreviousClose: v - 5, regularMarketTime: now }, timestamp: ts, indicators: { quote: [{ open: ts.map(() => v), high: ts.map(() => v + 1), low: ts.map(() => v - 1), close: ts.map(() => v), volume: ts.map(() => 10) }] } }] } }) };
  };
  const reset = (o: Partial<typeof lv> = {}) => { resetFutGap(); Object.assign(lv, { GC: 3679.8, XAU: 3652.3, API_XAU: 3652.3, SI: 48.9, XAG: 48.4, API_XAG: 48.4, EUR: 1.1 }, o); };
  const last = (c: { c: number }[]) => c[c.length - 1]?.c;

  reset();
  ok(isFutProxy('frxXAUUSD') && isFutProxy('frxXAGUSD') && !isFutProxy('frxEURUSD') && !isFutProxy('cryBTCUSD'), 'only gold and silver need the spot-vs-futures care');
  // the reported bug: the site showed 3679.8 (futures) while TradingView showed 3652.3 (spot)
  let qt = await yahooQuote('frxXAUUSD'); ok(qt?.price === 3652.3, 'REPORTED BUG: gold quote is the SPOT price 3652.3, not the futures price 3679.8');
  ok(qt?.prev === 3647.3, 'previous close comes from the same spot symbol, so the daily % change is spot too');
  let cs = await yahooCandles('frxXAUUSD', 300, 50); ok(cs.length === 12 && last(cs) === 3652.3 && Math.max(...cs.map((x) => x.h)) < 3660, 'REPORTED BUG: gold candles are SPOT candles (no futures premium in them)');
  ok(feedKind.frxXAUUSD === 'spot', 'the chart label says spot');
  reset(); cs = await yahooCandles('frxXAGUSD', 900, 50); qt = await yahooQuote('frxXAGUSD'); ok(last(cs) === 48.4 && qt?.price === 48.4, 'silver is read from XAGUSD=X, not SI=F');

  reset({ XAU: 3600 }); // Yahoo spot is stale (150 points under the real spot)
  qt = await yahooQuote('frxXAUUSD'); ok(qt?.price === 3652.3 && feedKind.frxXAUUSD === 'adjusted', 'Yahoo spot disagrees with gold-api.com: the quote takes the real-time spot price');
  cs = await yahooCandles('frxXAUUSD', 300, 50); ok(cs.length === 12 && Math.abs(last(cs) - 3652.3) < 1e-6, 'and the candles are futures candles moved down by the measured gap, so the last close is spot again');
  ok(Math.abs((futGap('frxXAUUSD') ?? 0) - (3652.3 - 3679.8)) < 1e-9, 'the gap is measured against gold-api.com even though Deriv is not reachable (about -$27.5)');

  reset({ API_XAU: null }); // second spot source is down, Yahoo spot is sane: accepted (within 3% of the futures)
  qt = await yahooQuote('frxXAUUSD'); cs = await yahooCandles('frxXAUUSD', 300, 50); ok(qt?.price === 3652.3 && last(cs) === 3652.3, 'gold-api.com down: Yahoo spot is still used when it is near the futures');
  reset({ API_XAU: null, XAU: 2000 }); // second source down and Yahoo spot is garbage
  qt = await yahooQuote('frxXAUUSD'); cs = await yahooCandles('frxXAUUSD', 300, 50); ok(qt === null && cs.length === 0, 'a garbage spot reading with nothing to check it against: no price, NOT the futures');
  reset({ API_XAU: null, XAU: null }); // only the futures are reachable
  qt = await yahooQuote('frxXAUUSD'); cs = await yahooCandles('frxXAUUSD', 300, 50); ok(qt === null && cs.length === 0, 'only futures reachable and no real spot to match them to: no price and no candles (never raw futures)');
  ok(!futAligned('frxXAUUSD') && futAligned('frxEURUSD'), 'futAligned: gold needs a measured gap, EUR/USD is never blocked');

  reset({ API_XAU: null, XAU: 3500 }); // a fresh Deriv tick can be the second source too
  noteSpot('frxXAUUSD', 3652.3); await wait(60);
  qt = await yahooQuote('frxXAUUSD'); ok(qt?.price === 3652.3 && feedKind.frxXAUUSD === 'adjusted', 'a fresh Deriv spot tick is used as the real spot when gold-api.com is down (Yahoo spot off by $150 is rejected)');
  reset({ API_XAU: null, XAU: 3500 }); noteSpot('frxXAUUSD', 3652.3, Date.now() - 200_000); await wait(60);
  ok(!futAligned('frxXAUUSD'), 'a Deriv reading more than 90 s old is not used to measure the gap');
  reset({ GC: 4200 }); noteSpot('frxXAUUSD', 3652.3); await wait(60);
  ok(!futAligned('frxXAUUSD'), 'an absurd gap (over 3%) is treated as bad data');

  reset(); const eur = await yahooQuote('frxEURUSD'); ok(eur?.price === 1.1, 'other pairs are left exactly as they are');
  (globalThis as any).fetch = realFetch;

  console.log(fails ? `\n${fails} FAILED` : '\nall login + gold tests passed');
  process.exit(fails ? 1 : 0);
})();
