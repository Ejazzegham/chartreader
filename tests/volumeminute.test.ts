import { withVolume } from '../src/volumeFeed';
import { getVolUsed } from '../src/volume';
let fails = 0;
const ok = (c: unknown, m: string) => { if (!c) { fails++; console.log('FAIL', m); } else console.log('ok  ', m); };
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const realNow = Date.now.bind(Date);

(async () => {
  // ---- 1) a late futures feed must not win when it lacks the newest CLOSED candle ----
  const gran = 300, now = Math.floor(realNow() / 1000), t0 = now - (now % gran) - 79 * gran;
  let p = 1.1;
  const candles = Array.from({ length: 80 }, (_, i) => { const o = p; p += Math.sin(i) * 0.0002; return { t: t0 + i * gran, o, c: p, h: Math.max(o, p) + 0.0001, l: Math.min(o, p) - 0.0001 }; });
  // Yahoo futures volume that is ~10 minutes late: the last two candles (newest closed + forming) have no bar yet
  const delayed = candles.slice(0, 78).map((c) => [c.t, 900] as [number, number]);
  (globalThis as any).fetch = async () => ({ ok: true, json: async () => ({ chart: { result: [{ timestamp: delayed.map((r) => r[0]), indicators: { quote: [{ volume: delayed.map((r) => r[1]) }] } }] } }) });
  const ticks = async (_s: string, _g: number, _f: number, alive: () => boolean) => (alive() ? candles.slice(1).map((c, i) => ({ t: c.t, o: 0, h: 0, l: 0, c: 0, v: 120 + (i % 9) })) : []);
  let got: any[] = [];
  const f = withVolume('frxEURUSD', gran, 120, (c) => { got = c; }, ticks as any);
  f.push(candles); await sleep(250);
  const newestClosed = got[got.length - 2];
  ok(!!newestClosed && (newestClosed.v ?? 0) > 0, 'late futures feed: the newest CLOSED candle still has volume (ticks took over)');
  ok(getVolUsed('frxEURUSD', gran) === 'ticks', 'late futures feed: source reported as tick volume');
  f.stop();

  // ---- 2) a futures feed that is up to date keeps being used ----
  const fresh = candles.slice(0, 79).map((c) => [c.t, 900] as [number, number]);
  (globalThis as any).fetch = async () => ({ ok: true, json: async () => ({ chart: { result: [{ timestamp: fresh.map((r) => r[0]), indicators: { quote: [{ volume: fresh.map((r) => r[1]) }] } }] } }) });
  let got2: any[] = [];
  const f2 = withVolume('frxGBPUSD', gran, 120, (c) => { got2 = c; }, ticks as any);
  f2.push(candles); await sleep(250);
  ok(getVolUsed('frxGBPUSD', gran) === 'futures' && (got2[got2.length - 2].v ?? 0) === 900, 'current futures feed: exchange volume is kept');
  f2.stop();

  // ---- 3) one extra load right after every minute mark ----
  (globalThis as any).fetch = async () => { throw new Error('Network request failed'); };
  const target = Math.floor(realNow() / 60000) * 60000 + 58300; // pretend we are 58.3 s into a minute: the mark is 1.7 s away, the extra load is due 1.5 s after it
  const off = target - realNow(); Date.now = () => realNow() + off;
  let calls = 0;
  const counter = async (_s: string, _g: number, _f: number, alive: () => boolean) => { calls++; return alive() ? candles.slice(1).map((c) => ({ t: c.t, o: 0, h: 0, l: 0, c: 0, v: 100 })) : []; };
  const f3 = withVolume('frxEURJPY', 60, 120, () => {}, counter as any);
  f3.push(candles.map((c, i) => ({ ...c, t: Math.floor(Date.now() / 1000) - (80 - i) * 60 })));
  await sleep(300); const before = calls;
  await sleep(3600); // crosses the minute mark + 1.5 s
  ok(before >= 1 && calls > before, `minute mark: volume was reloaded right after the candle closed (${before} -> ${calls})`);
  f3.stop(); Date.now = realNow;
  const stopped = calls; await sleep(1200); ok(calls === stopped, 'after stop() nothing keeps loading');
  console.log(fails ? `${fails} FAILED` : 'all passed'); process.exit(fails ? 1 : 0);
})();
