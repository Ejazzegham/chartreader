// Tests for worker/scripts/fetch-yahoo.js and worker/scripts/fetch-deriv.js. No internet needed: both servers are faked.
// Run:  node tests/audit/downloaders.test.js
const Y = require('../../worker/scripts/fetch-yahoo');
const D = require('../../worker/scripts/fetch-deriv');
let fails = 0; const ok = (c, m) => { if (!c) { fails++; console.log('FAIL', m); } else console.log('PASS', m); };
const NOW = Date.UTC(2026, 11, 4, 12, 30, 0) / 1000;               // 12:30 UTC: the 12:00 hourly candle is still forming
const chartJson = (ts, withVol) => {
  const q = { open: ts.map((_, i) => 1 + i * 0.001), high: ts.map((_, i) => 1.002 + i * 0.001), low: ts.map((_, i) => 0.998 + i * 0.001), close: ts.map((_, i) => 1.001 + i * 0.001), volume: ts.map(() => (withVol ? 500 : 0)) };
  return { chart: { result: [{ timestamp: ts, indicators: { quote: [q] } }], error: null } };
};

(async () => {
  // ---------------- Yahoo
  ok(Object.values(Y.GROUPS).flat().every((n) => Y.NAMES[n]), 'every name in every group has a Yahoo symbol');
  ok(Object.keys(Y.NAMES).every((n) => /^[A-Z0-9]+$/.test(n)), 'all friendly names are plain letters/digits (safe in Windows Command Prompt)');
  { // parse: bad rows skipped, volume handling
    const res = chartJson([100, 200, 300, 400]); res.chart.result[0].indicators.quote[0].close[1] = null; res.chart.result[0].indicators.quote[0].high[2] = 0.5; // null close, high below open
    const rows = Y.parse(res.chart.result[0]); ok(rows.length === 2 && rows[0][0] === 100 && rows[1][0] === 400, 'rows with a missing price or an impossible candle are skipped');
    ok(!Y.toCsv(rows).split('\n')[0].includes('volume'), 'no volume column when Yahoo has no volume (forex)');
    ok(Y.toCsv(Y.parse(chartJson([100, 200], true).chart.result[0])).split('\n')[0] === 'time,open,high,low,close,volume', 'volume column kept when Yahoo has a real volume (futures)');
  }
  const realFetch = global.fetch; let urls = [];
  global.fetch = async (url) => {
    urls.push(url);
    if (url.includes('query1')) return { ok: false, status: 500, json: async () => ({}) };            // first host is down: the second must be used
    const last = Math.floor(NOW / 3600) * 3600, ts = Array.from({ length: 300 }, (_, i) => last - (299 - i) * 3600);   // includes the forming 12:00 candle as the last one
    return { ok: true, status: 200, json: async () => chartJson(ts, false) };
  };
  try {
    const rows = await Y.download('SPX', '60m', 5000, NOW);
    ok(rows.length === 299, `forming candle dropped (299 of 300 kept, got ${rows.length})`);
    ok(urls.some((u) => u.includes('query1')) && urls.some((u) => u.includes('query2')), 'a failing Yahoo host is skipped and the second host is used');
    const u = urls[urls.length - 1]; ok(u.includes('%5EGSPC') && u.includes('interval=60m'), 'symbol is URL-encoded (^GSPC) and interval is 60m');
    ok(u.includes('period1=' + (NOW - 729 * 86400)) && u.includes('period2=' + NOW), 'hourly history is limited to 729 days (Yahoo refuses more)');
    const m15 = await Y.download('EURUSD', '15m', 5000, NOW); ok(urls[urls.length - 1].includes('period1=' + (NOW - 59 * 86400)) && m15.length > 0, '15-minute history is limited to 59 days');
    let e1 = '', e2 = ''; try { await Y.download('FOO', '60m', 10, NOW); } catch (e) { e1 = e.message; } try { await Y.download('EURUSD', '7m', 10, NOW); } catch (e) { e2 = e.message; }
    ok(e1.includes('unknown name') && e2.includes('unknown timeframe'), 'unknown name or timeframe gives a clear message');
  } catch (e) { ok(false, 'yahoo download threw: ' + e.message); }
  global.fetch = realFetch;

  // ---------------- Deriv
  const GRAN = 3600, last = Math.floor(NOW / GRAN) * GRAN, ALL = Array.from({ length: 12000 }, (_, i) => last - (11999 - i) * GRAN);   // 12,000 hourly candles; the last one (12:00) is still forming
  const reply = (m) => {
    if (m.active_symbols) return { active_symbols: [{ market: 'indices', submarket: 'europe_africa', symbol: 'OTC_GDAXI', display_name: 'Germany 40' }, { market: 'forex', submarket: 'major_pairs', symbol: 'frxEURUSD', display_name: 'EUR/USD' }, { market: 'synthetic_index', submarket: 'random_index', symbol: 'R_100', display_name: 'Volatility 100 Index' }] };
    if (m.ticks_history === 'BAD') return { error: { code: 'InvalidSymbol', message: 'Symbol BAD is invalid' } };
    const endT = m.end === 'latest' ? Infinity : m.end, pool = ALL.filter((t) => t <= endT).slice(-m.count);
    return { candles: pool.map((t) => ({ epoch: t, open: 1, high: 1.1, low: 0.9, close: 1.05 })) };
  };
  const mk = (failOpen) => { const urls = []; class WS { constructor(u) { urls.push(u); const n = urls.length - 1; setTimeout(() => { if (failOpen && failOpen(n)) this.onclose && this.onclose(); else this.onopen && this.onopen(); }, 0); } send(s) { const m = JSON.parse(s); setTimeout(() => this.onmessage && this.onmessage({ data: JSON.stringify({ ...reply(m), req_id: m.req_id }) }), 0); } close() {} } return { WS, urls }; };
  try {
    let t = mk(); let rows = await D.download('frxEURUSD', GRAN, 20, { WS: t.WS, nowSec: NOW });
    ok(rows.length === 11999 && rows[0][0] === ALL[0], `pages back through history until the start (11,999 closed candles, got ${rows.length})`);
    ok(rows.every((r, i) => i === 0 || r[0] - rows[i - 1][0] === GRAN), 'no gaps and no duplicates between pages');
    ok(rows[rows.length - 1][0] === last - GRAN, 'the forming candle is not saved');
    t = mk(); rows = await D.download('frxEURUSD', GRAN, 3, { WS: t.WS, nowSec: NOW });
    ok(rows.length > 2100 && rows.length < 2300 && rows[0][0] >= NOW - 3 * 30.4375 * 86400, `asking for 3 months returns about 3 months (${rows.length} candles)`);
    t = mk((n) => n < 2); rows = await D.download('R_100', GRAN, 3, { WS: t.WS, nowSec: NOW });
    ok(rows.length > 2000 && t.urls[0].includes('api.derivws.com') && t.urls[1].includes('ws.derivws.com') && t.urls[2].includes('binaryws'), 'refused endpoints are skipped one by one (all three endpoints tried in order)');
    let err = ''; t = mk(); try { await D.download('BAD', GRAN, 3, { WS: t.WS, nowSec: NOW }); } catch (e) { err = e.message; }
    ok(err.includes('Deriv says') && err.includes('InvalidSymbol'), 'a Deriv error (wrong symbol) is shown to the user as Deriv said it');
    err = ''; t = mk(() => true); try { await D.download('R_100', GRAN, 3, { WS: t.WS, nowSec: NOW }); } catch (e) { err = e.message; }
    ok(err.startsWith('Could not reach Deriv') && err.includes('derivws.com'), 'when no endpoint can be reached the message names the endpoints and says what to check');
    err = ''; try { await D.download('R_100', GRAN, 3, { WS: null, nowSec: NOW }); } catch (e) { err = e.message; }
    ok(/Node 22/.test(err), 'an old Node without WebSocket gets an instruction to upgrade');
    t = mk(); const all = await D.listSymbols(undefined, t.WS), idx = await D.listSymbols('indices', t.WS);
    ok(all.length === 3 && idx.length === 1 && idx[0].symbol === 'OTC_GDAXI', 'symbol list works and can be filtered to indices');
    ok(D.toCsv([[last - 3600, 1, 1.1, 0.9, 1.05]]).split('\n')[0] === 'time,open,high,low,close', 'CSV header is the one backtest-csv.js reads');
  } catch (e) { ok(false, 'deriv test threw: ' + e.message); }
  console.log(fails ? fails + ' FAILED' : 'all downloader tests passed'); process.exit(fails ? 1 : 0);
})();
