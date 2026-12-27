// Downloads 1-minute candles from Deriv and runs the Scalping tab's own rules on them (no spread).
//   npx tsx scripts/deriv-scalp-test.ts                  Boom, Crash, Step and Jump, last 30 days
//   npx tsx scripts/deriv-scalp-test.ts R_75 --days 90   any symbol, any length
import { scalp, ScalpRule } from '../src/scalp';
import { spikeBlock } from '../src/spike';
import type { Candle } from '../src/markets';

const URL = process.env.DERIV_WS ?? 'wss://ws.derivws.com/websockets/v3?app_id=1089';
const args = process.argv.slice(2), at = args.indexOf('--days'), days = at >= 0 ? Number(args[at + 1]) : 30;
const picked = args.filter((a, i) => !a.startsWith('--') && (at < 0 || i !== at + 1));
const SYMBOLS = picked.length ? picked : ['BOOM1000', 'BOOM500', 'CRASH1000', 'CRASH500', 'stpRNG', 'JD10', 'JD50', 'JD100'];

const WS: any = (globalThis as any).WebSocket ?? require('ws');
const page = (ws: any, symbol: string, end: number | 'latest') => new Promise<Candle[]>((ok, fail) => {
  const timer = setTimeout(() => fail(new Error('Deriv did not answer')), 30000);
  ws.onmessage = (m: any) => {
    clearTimeout(timer);
    const d = JSON.parse(String(m.data));
    if (d.error) return fail(new Error(d.error.message));
    ok((d.candles ?? []).map((k: any) => ({ t: +k.epoch, o: +k.open, h: +k.high, l: +k.low, c: +k.close })));
  };
  ws.send(JSON.stringify({ ticks_history: symbol, style: 'candles', granularity: 60, count: 5000, end: String(end) }));
});

async function history(ws: any, symbol: string) {
  let all: Candle[] = [], end: number | 'latest' = 'latest';
  while (all.length < days * 1440) {
    const got: Candle[] = (await page(ws, symbol, end)).filter((k) => !all.length || k.t < all[0].t);
    if (!got.length) break;
    all = [...got, ...all];
    end = all[0].t - 1;
  }
  return all;
}

function result(symbol: string, c: Candle[], gran: number, rule: ScalpRule) {
  const r = scalp(c, gran, rule).filter((t) => t.status !== 'open' && !spikeBlock(symbol, t.side > 0 ? 'buy' : 'sell')).map((t) => t.R);
  if (r.length < 2) return 'too few trades';
  const n = r.length, avg = r.reduce((s, v) => s + v, 0) / n, err = Math.sqrt(r.reduce((s, v) => s + (v - avg) ** 2, 0) / n / n);
  const verdict = Math.abs(avg) <= 2 * err ? 'no edge' : avg > 0 ? 'positive' : 'negative';
  return `${n} trades, win ${((100 * r.filter((v) => v > 0).length) / n).toFixed(1)}%, ${avg >= 0 ? '+' : ''}${avg.toFixed(3)}R ± ${err.toFixed(3)} (${verdict})`;
}

const ws = new WS(URL);
ws.onerror = () => { console.log('Cannot connect to Deriv.'); process.exit(1); };
ws.onopen = async () => {
  for (const symbol of SYMBOLS) {
    try {
      const m1 = await history(ws, symbol), m5: Candle[] = [];
      for (const k of m1) {
        const t = k.t - (k.t % 300), b = m5[m5.length - 1];
        if (b && b.t === t) { b.h = Math.max(b.h, k.h); b.l = Math.min(b.l, k.l); b.c = k.c; } else m5.push({ ...k, t });
      }
      console.log(`\n${symbol}: ${(m1.length / 1440).toFixed(0)} days\n  M1  ${result(symbol, m1, 60, 'fade')}\n  M5  ${result(symbol, m5, 300, 'rsi2')}`);
    } catch (e) { console.log(`\n${symbol}: ${(e as Error).message}`); }
  }
  ws.close();
};
