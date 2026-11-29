import { vsaZoneSetup, vsaScalpSetup, volumeTail } from '../src/vsaLive';
import { makeDemo, runBacktest, resample, defaultParams } from '../src/vsaStrategy';
import { makeDemoM1 } from '../src/vsaScalpM1';

// The live VSA signals used by the Scanner: no back-test, only a signal that has just formed.
const toC = (b: { time: number; open: number; high: number; low: number; close: number; volume: number }[]) => b.map((x) => ({ t: x.time / 1000, o: x.open, h: x.high, l: x.low, c: x.close, v: x.volume }));
const bars = makeDemo(), m5 = toC(bars), m1 = toC(makeDemoM1());

// volume that only exists on the newest 300 candles: the read uses those and does not give up on the whole chart
const partial = m5.map((x, i) => (i < m5.length - 300 ? { ...x, v: undefined } : x));
if (volumeTail(partial).length !== 300) { console.log('FAIL volumeTail', volumeTail(partial).length); process.exit(1); }
if (volumeTail(m5.map((x) => ({ ...x, v: 0 }))).length !== 0) { console.log('FAIL volumeTail empty'); process.exit(1); }

// VSA Zone: end the data right after a known entry -> that trade is a fresh signal, stop and targets on the right sides
const t = runBacktest(resample(bars), bars, defaultParams({ exitMode: 'partial', useBias: true }))[0];
if (t) {
  const i = bars.findIndex((b) => b.time === t.entryTime), s = vsaZoneSetup(m5.slice(0, i + 2), 300, 0);
  if (!s) { console.log('FAIL zone: fresh signal not found'); process.exit(1); }
  if (s.side === 'buy' ? !(s.sl < s.entry && s.tps[0] > s.entry) : !(s.sl > s.entry && s.tps[0] < s.entry)) { console.log('FAIL zone: wrong side'); process.exit(1); }
}
// VSA 1-Min: every signal found while sliding the end of the data is well formed; without volume there is never a signal
for (let k = 0; k < 300; k++) {
  const s = vsaScalpSetup(m1.slice(0, m1.length - k * 7), 0, { sessionOnly: false });
  if (s && (s.side === 'buy' ? !(s.sl < s.entry && s.tps[0] > s.entry) : !(s.sl > s.entry && s.tps[0] < s.entry))) { console.log('FAIL scalp: wrong side'); process.exit(1); }
}
if (vsaScalpSetup(m1.map((x) => ({ ...x, v: 0 })), 0) || vsaZoneSetup(m5.map((x) => ({ ...x, v: 0 })), 300, 0)) { console.log('FAIL: signal without volume'); process.exit(1); }
console.log('vsa live test passed');
