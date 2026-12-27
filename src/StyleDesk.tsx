import React from 'react';
import { View, Text, Pressable } from 'react-native';
import { useApp } from './store';
import IndicatorChart from './IndicatorChart';
import { TFS, spreadOf } from './markets';
import { trend } from './proAnalysis';
import { scalp, ScalpTrade, HOLD } from './scalp';
import { spikeBlock } from './spike';
import { isOpen, Setup } from './signal';
import { TradeDraw } from './TradeLayer';
import type { ProSig } from './ProSignal';

const DESKS = [
  { name: 'Scalping', sub: 'Trades last minutes', tfs: ['60', '300'] },
  { name: 'Intraday', sub: 'Trades last hours', tfs: ['900', '3600'] },
  { name: 'Swing', sub: 'Trades last days', tfs: ['14400', '86400'] },
];
const label = (k: string) => TFS.find((f) => f.k === k)?.label ?? '';
const RULE: Record<string, string> = {
  '60': 'Buys when a candle closes far below its 20-candle average. Selling is the opposite.',
  '300': 'Buys when RSI(2) drops under 5 while price is above the 200 EMA. Selling is the opposite.',
};
// Past replays, before spread and fees.
const SCALP: Record<string, [boolean, boolean]> = {
  frxEURUSD: [true, true], frxGBPUSD: [true, true], frxAUDUSD: [true, true], frxUSDCAD: [true, true],
  frxEURJPY: [true, true], frxWTI: [true, true], frxXAUUSD: [true, false], cryBTCUSD: [false, true],
};
const FX = ['EURUSD', 'GBPUSD', 'USDJPY', 'AUDUSD', 'USDCHF', 'USDCAD', 'GBPJPY', 'EURJPY', 'XAUUSD'].map((s) => 'frx' + s);
const AVG: Record<string, string[]> = { // [forex and gold, Bitcoin, oil]
  '900': ['+0.04R', '+0.17R', '+0.17R'], '3600': ['+0.02R', '+0.05R', '+0.18R'], '14400': ['+0.01R', '+0.46R from only 41 trades', '+0.01R from only 51 trades'],
};
function tested(id: string, tf: string, synthetic: boolean) {
  if (synthetic) return 'Synthetic market: prices are random, so this signal has no edge.';
  if (tf === '60' || tf === '300') {
    const v = SCALP[id]?.[tf === '60' ? 0 : 1];
    return v === undefined ? 'Not tested on this market.' : v ? 'Past testing: small positive result on this market.' : 'Past testing: no positive result on this market.';
  }
  const g = FX.includes(id) ? 0 : id === 'cryBTCUSD' ? 1 : id === 'frxWTI' ? 2 : -1;
  return g < 0 || !AVG[tf] ? 'This signal has not been tested on this market and timeframe.' : `Past testing (${['forex and gold', 'Bitcoin', 'oil'][g]}): ${AVG[tf][g]} per trade. R is the amount risked.`;
}
const RESULT: Record<ScalpTrade['status'], string> = { open: 'Open', won: 'Won', lost: 'Lost', timeout: 'Closed on time', be: 'Break-even' };
const ENDED: Partial<Record<Setup['status'], string>> = { won: 'Won', lost: 'Lost', be: 'Break-even', active: 'Open', waiting: 'Waiting for entry' };
const fromScalp = (t: ScalpTrade): TradeDraw => ({ t0: t.t, side: t.side, entry: t.entry, sl: t.sl, tps: [t.tp], arm: t.arm, beT: t.beT, endT: t.endT, end: t.end, result: RESULT[t.status], filled: true, poi: t.poi });
const fromZone = (s: Setup): TradeDraw => ({ t0: s.fillT ?? s.t, side: s.side, entry: s.entry, sl: s.sl, tps: [s.tp1, s.tp2], arm: s.tp1, beT: s.beT, endT: s.endT, end: s.end, result: ENDED[s.status] ?? '', filled: s.status !== 'waiting', poi: s.zlo === undefined ? undefined : { lo: s.zlo, hi: s.zhi!, t: s.zt } });

export function StyleDesk({ p, tf, setTf, width }: { p: ProSig; tf: string; setTf: (k: string) => void; width: number }) {
  const { th } = useApp();
  const desk = DESKS.find((d) => d.tfs.includes(tf)) ?? DESKS[1], quick = desk.name === 'Scalping';
  const candles = p.data[tf] ?? [], f = (v: number) => v.toFixed(p.dec);
  const text = { color: th.text, fontSize: 13 }, dim = { color: th.dim, fontSize: 12 }, head = { color: th.text, fontSize: 15, fontWeight: '800' as const };
  const card = { backgroundColor: th.panel, borderColor: th.line, borderWidth: 1, borderRadius: 12, padding: 18, gap: 10 };

  // only the setup that is live right now is shown and drawn; finished ones disappear
  const gran = +tf, stale = !candles.length || Date.now() / 1000 - candles[candles.length - 1].t > gran * 3;
  let side = 0, call = 'Wait', status = 'No setup now. Wait for the next one.', rows: [string, number][] = [], current: TradeDraw | undefined;
  if (quick) {
    const all = scalp(candles, gran, tf === '60' ? 'fade' : 'rsi2').filter((t) => !spikeBlock(p.sym.id, t.side > 0 ? 'buy' : 'sell'));
    const t = all[all.length - 1], live = !stale && t?.status === 'open' ? t : null;
    if (live) {
      const word = live.side > 0 ? 'Buy' : 'Sell', fresh = live.held <= 1; // only the first candle after the signal is an entry
      side = live.side;
      current = fromScalp(live);
      call = `${word} ${fresh ? 'now' : 'running'}`;
      status = fresh ? `Enter at market now. Close after ${HOLD} candles if neither level is hit.` : `Already started. Do not enter late. It ends within ${HOLD - live.held} candles.`;
      rows = [['Target', live.tp], ['Entry', live.entry], ['Stop', live.beT ? live.entry : live.sl]];
    }
    if (candles.length < 210) status = 'Loading candles…';
  } else {
    const x = !stale && p.setup && isOpen(p.setup) ? p.setup : null;
    if (x) {
      const word = x.side > 0 ? 'Buy' : 'Sell', waiting = x.status === 'waiting';
      side = x.side;
      current = fromZone(x);
      call = `${word} ${waiting ? 'limit' : 'running'}`;
      status = waiting ? `Setup ready. Place a ${word.toLowerCase()} limit order at ${f(x.entry)} with this stop and these targets. Cancel it if the setup disappears.`
        : x.tp1Hit ? 'TP1 reached and the stop is at entry. Do not enter now.' : 'Price already reached the entry. Do not enter late.';
      rows = [['Target 2', x.tp2], ['Target 1', x.tp1], ['Entry', x.entry], ['Stop', x.tp1Hit ? x.entry : x.sl]];
    }
    if (p.loading) status = 'Loading candles…';
  }
  if (stale && candles.length) status = 'Market is closed or prices are old.';
  rows.sort((a, b) => b[1] - a[1]);
  const span = rows.length ? rows[0][1] - rows[rows.length - 1][1] : 1;
  const tone = side > 0 ? th.buy : side < 0 ? th.sell : th.dim;
  const paint = (n: string) => (n === 'Stop' ? th.sell : n === 'Entry' ? th.accent : th.buy);

  return (
    <View style={{ gap: 14 }}>
      <View style={{ flexDirection: 'row', backgroundColor: th.panel2, borderRadius: 14, padding: 5, gap: 5 }}>
        {DESKS.map((d) => {
          const on = d === desk;
          return (
            <Pressable key={d.name} accessibilityRole="tab" accessibilityState={{ selected: on }} onPress={() => { if (!on) setTf(d.tfs[d.name === 'Swing' ? 0 : 1]); }} style={{ flex: 1, alignItems: 'center', paddingVertical: 12, borderRadius: 10, backgroundColor: on ? th.panel : 'transparent', borderBottomWidth: 3, borderBottomColor: on ? th.gold : 'transparent' }}>
              <Text style={[head, { color: on ? th.text : th.dim }]}>{d.name}</Text>
              <Text style={[dim, { fontSize: 11 }]}>{d.sub}</Text>
            </Pressable>
          );
        })}
      </View>
      <View style={{ flexDirection: 'row', gap: 8 }}>
        {desk.tfs.map((k) => {
          const v = p.data[k] ? trend(p.data[k]) : 0;
          return (
            <Pressable key={k} accessibilityRole="button" onPress={() => setTf(k)} style={{ flex: 1, flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 10, borderRadius: 10, borderWidth: 1, borderColor: tf === k ? th.accent : th.line, backgroundColor: th.panel }}>
              <Text style={[text, { fontWeight: '800' }]}>{label(k)}</Text>
              <Text style={{ color: v > 0 ? th.buy : v < 0 ? th.sell : th.dim, fontSize: 12 }}>{!p.data[k] ? '…' : v > 0 ? 'Trend up' : v < 0 ? 'Trend down' : 'Sideways'}</Text>
            </Pressable>
          );
        })}
      </View>
      <View style={[card, { borderTopWidth: 4, borderTopColor: tone }]}>
        <View style={{ flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
          <Text style={{ color: tone, fontSize: 34, fontWeight: '900' }}>{call}</Text>
          <Text style={[dim, { flex: 1, minWidth: 180 }]}>{status}</Text>
        </View>
        {rows.map(([name, price], i) => (
          <View key={name}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderBottomWidth: 2, borderBottomColor: paint(name), paddingVertical: 6 }}>
              <Text style={[text, { fontWeight: '700' }]}>{name}</Text>
              <Text style={[text, { fontSize: 18, fontWeight: '800', fontVariant: ['tabular-nums'] }]}>{f(price)}</Text>
            </View>
            {i < rows.length - 1 && <View style={{ height: Math.max(6, (110 * (price - rows[i + 1][1])) / span), backgroundColor: (name === 'Stop' || rows[i + 1][0] === 'Stop' ? th.sell : th.buy) + '22' }} />}
          </View>
        ))}
        <Text style={dim}>{tested(p.sym.id, tf, p.sym.cat === 'deriv')}</Text>
      </View>
      {!!current && <Text style={dim}>{`Break-even: move the stop to ${f(current.entry)} when price reaches ${f(current.arm)}.`}</Text>}
      {width > 80 && candles.length > 1 && <IndicatorChart key={`${p.sym.id}:${tf}`} data={candles} width={width} dec={p.dec} height={460} gran={gran} trade={current} />}
      <View style={card}>
        <Text style={head}>{`${desk.name} setup on ${label(tf)}`}</Text>
        <Text style={dim}>{RULE[tf] ?? 'Enters at an untouched price zone, in the direction of the higher timeframe trend.'}</Text>
        {!quick && (
          <>
            {!side && p.checks.map((c) => <Text key={c.text} style={{ color: c.ok ? th.buy : th.dim, fontSize: 12.5 }}>{(c.ok ? '✓  ' : '○  ') + c.text}</Text>)}
            {desk.tfs.map((k) => {
              const z = p.zones.find((r) => r.k === k)?.z;
              const list = [['Demand', z?.demand, th.buy], ['Bullish OB', z?.bullOb, th.buy], ['Bullish FVG', z?.bullFvg, th.buy], ['Supply', z?.supply, th.sell], ['Bearish OB', z?.bearOb, th.sell], ['Bearish FVG', z?.bearFvg, th.sell]] as const;
              return list.filter((x) => x[1]).map(([n, q, c]) => (
                <View key={k + n} style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                  <Text style={{ color: c, fontSize: 12.5 }}>{`${label(k)}  ${n}`}</Text>
                  <Text style={[text, { fontVariant: ['tabular-nums'] }]}>{`${f(q!.lo)} to ${f(q!.hi)}`}</Text>
                </View>
              ));
            })}
          </>
        )}
      </View>
      <Text style={dim}>Test results count no spread or fees, so live results are lower. With a normal spread the scalping signals lost money. Not financial advice.</Text>
    </View>
  );
}
