// Tests for worker/scripts/backtest-csv.js (file reading, resampling) and worker/scripts/fetch-binance.js (paging, host fallback).
// Run:  node tests/audit/csvtools.test.js        (no internet needed: Binance is faked)
const { parseCsv, parseTime, resample, medianStep } = require('../../worker/scripts/backtest-csv');
const { download, stamp } = require('../../worker/scripts/fetch-binance');
let fails = 0; const ok = (c, m) => { if (!c) { fails++; console.log('FAIL', m); } else console.log('PASS', m); };

// known-correct M1 candles (prices rounded to 5 decimals so text round-trips exactly)
let s = 5; const rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
const T0 = Date.UTC(2024, 0, 2, 0, 0, 0) / 1000; let p = 1.1;
const M1 = Array.from({ length: 200 }, (_, i) => { const o = +p.toFixed(5); p += (rnd() - 0.5) * 0.001; const c = +p.toFixed(5); return { t: T0 + i * 60, o, h: +(Math.max(o, c) + rnd() * 0.0004).toFixed(5), l: +(Math.min(o, c) - rnd() * 0.0004).toFixed(5), c, v: 100 + i }; });
const p2 = (n) => String(n).padStart(2, '0');
const parts = (t) => { const d = new Date(t * 1000); return { Y: d.getUTCFullYear(), M: p2(d.getUTCMonth() + 1), D: p2(d.getUTCDate()), h: p2(d.getUTCHours()), m: p2(d.getUTCMinutes()), s: p2(d.getUTCSeconds()) }; };
const same = (got, exp = M1, tolV = true) => got.length === exp.length && got.every((x, i) => x.t === exp[i].t && x.o === exp[i].o && x.h === exp[i].h && x.l === exp[i].l && x.c === exp[i].c && (!tolV || x.v === exp[i].v || x.v === undefined));

const fmts = {
  'generic comma + header + ISO date': ['time,open,high,low,close,volume', (r, q) => `${q.Y}-${q.M}-${q.D} ${q.h}:${q.m}:${q.s},${r.o},${r.h},${r.l},${r.c},${r.v}`],
  'MT5 export (tab, <DATE> <TIME>, tick volume)': ['<DATE>\t<TIME>\t<OPEN>\t<HIGH>\t<LOW>\t<CLOSE>\t<TICKVOL>\t<VOL>\t<SPREAD>', (r, q) => `${q.Y}.${q.M}.${q.D}\t${q.h}:${q.m}:${q.s}\t${r.o}\t${r.h}\t${r.l}\t${r.c}\t${r.v}\t0\t12`],
  'HistData (semicolon, no header)': [null, (r, q) => `${q.Y}${q.M}${q.D} ${q.h}${q.m}${q.s};${r.o};${r.h};${r.l};${r.c};${r.v}`],
  'Dukascopy (dd.mm.yyyy hh:mm:ss.000)': ['Gmt time,Open,High,Low,Close,Volume', (r, q) => `${q.D}.${q.M}.${q.Y} ${q.h}:${q.m}:${q.s}.000,${r.o},${r.h},${r.l},${r.c},${r.v}`],
  'unix seconds, no header': [null, (r) => `${r.t},${r.o},${r.h},${r.l},${r.c},${r.v}`],
  'unix milliseconds + header, Windows line ends': ['timestamp,open,high,low,close,volume', (r) => `${r.t * 1000},${r.o},${r.h},${r.l},${r.c},${r.v}`],
};
for (const [name, [head, row]] of Object.entries(fmts)) {
  const eol = name.includes('Windows') ? '\r\n' : '\n';
  const txt = (head ? head + eol : '') + M1.map((r) => row(r, parts(r.t))).join(eol) + eol;
  let res; try { res = parseCsv(txt, 0); } catch (e) { res = { candles: [], err: e.message }; }
  ok(same(res.candles), `parses: ${name}${res.err ? ' (' + res.err + ')' : ''}`);
}
{ // time zone: MT5 broker time UTC+2 -> subtract 2 h
  const txt = '<DATE>\t<TIME>\t<OPEN>\t<HIGH>\t<LOW>\t<CLOSE>\t<TICKVOL>\n' + M1.slice(0, 3).map((r) => { const q = parts(r.t + 7200); return `${q.Y}.${q.M}.${q.D}\t${q.h}:${q.m}:${q.s}\t${r.o}\t${r.h}\t${r.l}\t${r.c}\t${r.v}`; }).join('\n');
  ok(same(parseCsv(txt, 2).candles, M1.slice(0, 3)), '--tz 2 converts broker time to UTC');
}
{ // robustness
  const txt = 'time,open,high,low,close,volume\n2024-01-02 00:00:00,1,2,0.5,1.5,10\n2024-01-02 00:01:00,1,0.9,0.5,1.5,10\nnot,a,row\n2024-01-02 00:02:00,1,2,0.5,1.5,10\n2024-01-02 00:02:00,1,2,0.5,1.6,11\n2024-01-01 23:59:00,1,2,0.5,1.4,9\n';
  const r = parseCsv(txt, 0);
  ok(r.candles.length === 3 && r.bad === 2 && r.dup === 1, 'bad rows (high below close, garbage) are skipped; duplicate time keeps the last; output sorted');
  ok(r.candles[0].t < r.candles[1].t && r.candles[2].c === 1.6, 'sorted ascending and duplicate resolved to the later row');
  let threw = false; try { parseCsv('foo,bar,baz\n1,2,3', 0); } catch { threw = true; } ok(threw, 'a header without OHLC columns gives a clear error');
}
{ // resampling M1 -> M15 checked against a hand computation
  const g0 = medianStep(M1); ok(g0 === 60, 'median candle step is detected');
  const r = resample(M1, 900, 60);                       // 200 minutes starting 00:00 = 13 full buckets + 5 minutes of a 14th
  ok(r.length === 13, 'the incomplete last bucket is dropped (13 full M15 candles from 200 M1)');
  const b = M1.slice(15, 30); const k = r[1];
  ok(k.t === M1[15].t && k.o === b[0].o && k.c === b[14].c && k.h === Math.max(...b.map((x) => x.h)) && k.l === Math.min(...b.map((x) => x.l)) && k.v === b.reduce((a, x) => a + x.v, 0), 'bucket = first open, max high, min low, last close, summed volume');
  ok(r.every((x) => x.t % 900 === 0), 'every M15 candle starts on a quarter hour');
  const noVol = resample(M1.map(({ v, ...x }) => x), 900, 60); ok(noVol.every((x) => !('v' in x)), 'no volume column in = no volume invented');
}
ok(parseTime('2024.01.02 03:04:05', 0) === Date.UTC(2024, 0, 2, 3, 4, 5) / 1000 && isNaN(parseTime('hello', 0)), 'time parser: valid and invalid input');

(async () => { // ------------- Binance downloader with a fake server
  const STEP = 900, now = Date.UTC(2024, 5, 1, 12, 7, 0), alignedNow = Math.floor(now / (STEP * 1000)) * STEP * 1000; // 12:00 candle is still forming at 12:07
  const first = alignedNow - 3000 * STEP * 1000; let calls = 0, bad = 0; const urls = [];
  const realFetch = global.fetch;
  global.fetch = async (url) => {
    urls.push(url); calls++;
    if (url.startsWith('https://data-api.binance.vision')) { bad++; return { ok: false, status: 500, json: async () => ({}) }; }  // first host is down: must fall back
    const m = url.match(/startTime=(\d+)&limit=(\d+)/); let from = Math.max(+m[1], first); from = Math.ceil((from - first) / (STEP * 1000)) * STEP * 1000 + first;
    const k = []; for (let t = from; t <= alignedNow && k.length < +m[2]; t += STEP * 1000) k.push([t, '100', '101', '99', '100.5', '7']);
    return { ok: true, status: 200, json: async () => k };
  };
  try {
    const rows = await download('BTCUSDT', '15m', 1.2, now);    // ~36 days, but only 3000 candles exist in the fake server
    const ts = rows.map((r) => r[0]);
    ok(rows.length > 2900 && rows.length <= 3000, `downloader pages through history (got ${rows.length} candles from ${calls} requests)`);
    ok(ts.every((t, i) => i === 0 || t - ts[i - 1] === STEP * 1000), 'no gaps and no duplicates between pages');
    ok(ts[ts.length - 1] < alignedNow, 'the still-forming candle is not written');
    ok(bad >= 1 && urls.some((u) => u.startsWith('https://api.binance.com')), 'a failing host is skipped and the next host is used');
    ok(stamp(Date.UTC(2024, 0, 2, 3, 4, 5)) === '2024-01-02 03:04:05', 'timestamps are written as UTC text');
  } catch (e) { ok(false, 'downloader threw: ' + e.message); }
  global.fetch = realFetch;
  console.log(fails ? fails + ' FAILED' : 'all csv tool tests passed'); process.exit(fails ? 1 : 0);
})();
