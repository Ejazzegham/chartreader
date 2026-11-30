import { noteServerEpoch, nowSrv, clockSkewMs, tickAgeSec, resetClock } from '../src/clock';
import { vsaZoneSetup } from '../src/vsaLive';
import { makeDemo, runBacktest, resample, defaultParams } from '../src/vsaStrategy';

const fail = (m: string) => { console.log('FAIL ' + m); process.exit(1); };

// 1) server clock: a device clock 13 s BEHIND the server is found and corrected
resetClock();
const server0 = 1_800_000_000_000;               // "real" time on the server (ms)
for (let i = 0; i < 12; i++) {
  const real = server0 + i * 1000;
  const device = real - 13_000;                  // the device clock is 13 s behind
  const lag = 150 + (i % 4) * 120;               // the tick took 150-510 ms to arrive
  noteServerEpoch(Math.floor((real - lag) / 1000), 'frxXAUUSD', device);
}
const skew = clockSkewMs();
if (Math.abs(skew - 13_000) > 1500) fail('clock skew should be about 13 s, got ' + skew);
const dev = server0 + 20_000 - 13_000;
if (Math.abs(nowSrv(dev) - (server0 + 20_000)) > 1500) fail('nowSrv not corrected');
const age = tickAgeSec('frxXAUUSD', dev);
if (age === undefined || age < 8 || age > 11) fail('tick age should be about 9 s, got ' + age);

// 2) a stale tick (closed market) never moves the clock
resetClock();
noteServerEpoch(Math.floor((server0 - 3 * 86400e3) / 1000), 'frxEURUSD', server0);
if (clockSkewMs() !== 0) fail('stale tick moved the clock');

// 3) the signal is judged against the price NOW (the forming candle), not the last closed candle
const bars = makeDemo();
const toC = (b: typeof bars) => b.map((x) => ({ t: x.time / 1000, o: x.open, h: x.high, l: x.low, c: x.close, v: x.volume }));
const m5 = toC(bars);
const t = runBacktest(resample(bars), bars, defaultParams({ exitMode: 'partial', useBias: true }))[0];
if (!t) fail('demo has no trade');
const i = bars.findIndex((b) => b.time === t!.entryTime);
const base = m5.slice(0, i + 2);
resetClock();
const nowSec = Math.floor(Date.now() / 1000), gran = 300, formingT = Math.floor(nowSec / gran) * gran;
const forming = (c: number) => ({ t: formingT, o: c, h: c, l: c, c, v: 5 });
const s0 = vsaZoneSetup(base, gran, 0);
if (!s0) fail('base signal missing');
const buy = s0!.side === 'buy';
const near = vsaZoneSetup([...base, forming(s0!.entry)], gran, 0);
if (!near) fail('signal should still be valid when the live price is at the entry');
if (!/Price now/.test(near!.plan.trigger)) fail('plan text should show the live price: ' + near!.plan.trigger);
const past = vsaZoneSetup([...base, forming(buy ? s0!.tps[0] + 0.0001 : s0!.tps[0] - 0.0001)], gran, 0);
if (past) fail('signal must be dropped when the live price is already past the first target');
const hit = vsaZoneSetup([...base, forming(buy ? s0!.sl - 0.0001 : s0!.sl + 0.0001)], gran, 0);
if (hit) fail('signal must be dropped when the live price is already through the stop');
console.log('vsa price test passed');
