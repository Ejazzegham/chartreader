// Price audit: compares what the website reads for every kind of market with independent references, and says OK / FAIL.
//   Run on any computer with internet (Node 22 or newer):   node scripts/price-audit.js
// "site" = the SAME code the website falls back to (worker/src/server/analysis/fallback.js and crypto.js), not a copy of it.
// Compare the printed numbers with TradingView too: gold -> OANDA:XAUUSD, silver -> OANDA:XAGUSD, DXY -> TVC:DXY, oil -> TVC:USOIL / TVC:UKOIL.
const path = require('path');
const fb = require(path.join(__dirname, '../worker/src/server/analysis/fallback'));
const cr = require(path.join(__dirname, '../worker/src/server/analysis/crypto'));

const UA = { 'User-Agent': 'Mozilla/5.0' };
const j = async (url, ms = 8000) => { try { const r = await fetch(url, { headers: UA, signal: AbortSignal.timeout(ms) }); return r.ok ? await r.json() : null; } catch { return null; } };
const pct = (a, b) => (a && b ? (Math.abs(a - b) / b) * 100 : NaN);
const fx = (v, d = 4) => (v == null || !isFinite(v) ? '   n/a' : Number(v).toFixed(d));
const rows = []; let bad = 0;
const row = (market, site, ref, refName, tolPct, note = '') => {
  const d = pct(site, ref), good = site != null && (ref == null ? null : d <= tolPct);
  if (good === false) bad++;
  rows.push({ status: good === null ? ' -- ' : good ? ' OK ' : 'FAIL', market, site, ref, refName, diff: d, note });
};

// Yahoo raw meta: the price and how old it is (minutes). A futures quote that is 10 min old is a sign of a delayed feed.
const yMeta = async (sym) => { const r = await j(`https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(sym)}?interval=1m&range=1d`); const m = r?.chart?.result?.[0]?.meta; return m ? { price: Number(m.regularMarketPrice), age: (Date.now() / 1000 - Number(m.regularMarketTime)) / 60 } : null; };
// Deriv live tick (optional reference: skipped when the socket cannot be opened from this network).
const EPS = ['wss://api.derivws.com/trading/v1/options/ws/public', 'wss://ws.derivws.com/websockets/v3?app_id=1089'];
const derivTick = (symbol) => new Promise((res) => {
  if (typeof WebSocket === 'undefined') return res(null);
  let n = 0;
  const next = () => {
    if (n >= EPS.length) return res(null);
    let done = false, w; const t = setTimeout(() => fin(null), 6000);
    const fin = (v) => { if (done) return; done = true; clearTimeout(t); try { w.close(); } catch {} v == null ? (n++, next()) : res(v); };
    try { w = new WebSocket(EPS[n]); w.onopen = () => w.send(JSON.stringify({ ticks: symbol })); w.onmessage = (e) => { const d = JSON.parse(String(e.data)); fin(d.tick ? Number(d.tick.quote) : d.error ? null : undefined); }; w.onerror = () => fin(null); w.onclose = () => fin(null); } catch { fin(null); }
  };
  next();
});

async function run() {
  console.log('Price audit', new Date().toISOString(), '\n');

  // ---- gold and silver: the one that was wrong ----
  for (const [id, label, ga, fut, tol] of [['frxXAUUSD', 'Gold (XAU/USD)', 'XAU', 'GC=F', 0.25], ['frxXAGUSD', 'Silver (XAG/USD)', 'XAG', 'SI=F', 0.6]]) {
    const [q, c, g, f, dv] = await Promise.all([fb.yahooQuote(id).catch(() => null), fb.yahooCandles(id, 300, 5).catch(() => []), fb.goldApiSpot(id), yMeta(fut), derivTick(id)]);
    const ref = g ?? dv, refName = g ? 'gold-api spot' : dv ? 'Deriv tick' : '';
    row(label + ' quote', q?.price, ref, refName, tol, q ? `source: ${fb.feedKind[id] ?? '?'}` : 'NO PRICE (nothing could be verified as spot)');
    row(label + ' last candle', c.length ? c[c.length - 1].c : null, ref, refName, tol, c.length ? '' : 'NO CANDLES');
    if (f && ref) rows.push({ status: ' i  ', market: label + ' futures (' + fut + ')', site: f.price, ref, refName, diff: pct(f.price, ref), note: `futures premium ${(f.price - ref).toFixed(2)}, data ${f.age.toFixed(0)} min old: this is what the site used to show` });
  }

  // ---- forex majors: Yahoo backup vs the Deriv tick ----
  for (const id of ['frxEURUSD', 'frxGBPUSD', 'frxUSDJPY', 'frxAUDUSD', 'frxUSDCAD', 'frxUSDCHF', 'frxNZDUSD', 'frxEURJPY', 'frxGBPJPY']) {
    const [q, dv, m] = await Promise.all([fb.yahooQuote(id).catch(() => null), derivTick(id), yMeta(fb.yahooId(id))]);
    row(id.slice(3, 6) + '/' + id.slice(6), q?.price, dv, 'Deriv tick', 0.05, m ? `Yahoo data ${m.age.toFixed(0)} min old` : '');
  }

  // ---- DXY and oil: one source only (Yahoo), so the audit reports age and asks you to compare with TradingView ----
  for (const [id, label] of [['frxDXY', 'DXY'], ['frxWTI', 'Oil WTI (CL=F)'], ['frxBRENT', 'Oil Brent (BZ=F)']]) {
    const [q, m] = await Promise.all([fb.yahooQuote(id).catch(() => null), yMeta(fb.yahooId(id))]);
    row(label, q?.price, null, '', 0, m ? `Yahoo data ${m.age.toFixed(0)} min old${m.age > 8 ? ' (delayed feed: compare with TradingView)' : ''}` : 'no data');
  }

  // ---- crypto: Binance (what the site uses) vs Coinbase ----
  for (const [raw, cb] of [['BTCUSDT', 'BTC-USD'], ['ETHUSDT', 'ETH-USD'], ['BNBUSDT', 'BNB-USD'], ['XRPUSDT', 'XRP-USD'], ['LTCUSDT', 'LTC-USD']]) {
    const [t, c] = await Promise.all([cr.bnTickers([raw]).catch(() => ({})), j(`https://api.coinbase.com/v2/prices/${cb}/spot`)]);
    row(raw, t[raw]?.price, Number(c?.data?.amount), 'Coinbase', 0.3);
  }

  // ---- Deriv synthetic indices: Deriv is the only market for them ----
  for (const id of ['R_100', 'BOOM1000', 'CRASH1000']) { const t = await derivTick(id); rows.push({ status: t ? ' OK ' : 'FAIL', market: id, site: t, ref: null, refName: '', diff: NaN, note: t ? 'live tick from Deriv (the only source of this market)' : 'Deriv not reachable from this network' }); if (!t) bad++; }

  const pad = (s, n) => String(s).padEnd(n);
  console.log(pad('', 6), pad('Market', 28), pad('Site', 12), pad('Reference', 12), pad('Diff %', 8), 'Notes');
  for (const r of rows) console.log(`[${r.status}]`, pad(r.market, 28), pad(fx(r.site, r.site > 1000 ? 2 : 5), 12), pad(fx(r.ref, r.ref > 1000 ? 2 : 5), 12), pad(isFinite(r.diff) ? r.diff.toFixed(3) : '', 8), (r.refName ? `vs ${r.refName}. ` : '') + r.note);
  console.log(`\n${bad ? bad + ' check(s) FAILED' : 'All checks passed'}. "--" = no second source to compare with, " i " = information only.`);
  return { rows, bad };
}
module.exports = { run };
if (require.main === module) run().then((r) => process.exit(r.bad ? 1 : 0));
