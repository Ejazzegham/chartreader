import React from 'react';
import { View, Text, Pressable } from 'react-native';
import { useApp } from './store';
import IndicatorChart from './IndicatorChart';
import { TFS } from './markets';
import { trend } from './proAnalysis';
import { scalp, ScalpTrade, HOLD } from './scalp';
import { spikeBlock } from './spike';
import { isOpen } from './signal';
import { ProSig, signalTitle, signalZones } from './ProSignal';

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
const RESULT: Record<ScalpTrade['status'], string> = { open: 'Open', won: 'Won', lost: 'Lost', timeout: 'Closed on time' };

export function StyleDesk({ p, tf, setTf, width }: { p: ProSig; tf: string; setTf: (k: string) => void; width: number }) {
  const { th } = useApp();
  const desk = DESKS.find((d) => d.tfs.includes(tf)) ?? DESKS[1], quick = desk.name === 'Scalping';
  const candles = p.data[tf] ?? [], f = (v: number) => v.toFixed(p.dec);
  const text = { color: th.text, fontSize: 13 }, dim = { color: th.dim, fontSize: 12 }, head = { color: th.text, fontSize: 15, fontWeight: '800' as const };
  const card = { backgroundColor: th.panel, borderColor: th.line, borderWidth: 1, borderRadius: 12, padding: 18, gap: 10 };

  let side = 0, status = '', rows: [string, number][] = [], recent: ScalpTrade[] = [];
  if (quick) {
    const gran = +tf, all = scalp(candles, gran, tf === '60' ? 'fade' : 'rsi2').filter((t) => !spikeBlock(p.sym.id, t.side > 0 ? 'buy' : 'sell'));
    recent = all.slice(-5).reverse();
    const t = all[all.length - 1], stale = !candles.length || Date.now() / 1000 - candles[candles.length - 1].t > gran * 3;
    const live = !stale && t?.status === 'open' ? t : null;
    side = live?.side ?? 0;
    status = candles.length < 210 ? 'Loading candles…' : stale ? 'Market is closed or prices are old.' : live ? `Trade open. Close it after ${HOLD - live.held} more candles.` : 'No setup now. Wait for the next one.';
    if (live) rows = [['Target', live.tp], ['Entry', live.entry], ['Stop', live.sl]];
  } else {
    const s = p.setup && isOpen(p.setup) ? p.setup : null;
    side = s?.side ?? 0;
    status = signalTitle(p);
    if (s) rows = [['Target 2', s.tp2], ['Target 1', s.tp1], ['Entry', s.entry], ['Stop', s.sl]];
  }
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
          <Text style={{ color: tone, fontSize: 34, fontWeight: '900' }}>{side > 0 ? 'Buy' : side < 0 ? 'Sell' : 'Wait'}</Text>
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
      {width > 80 && candles.length > 1 && <IndicatorChart data={candles} width={width} dec={p.dec} height={420} gran={+tf} levels={rows.map(([n, price]) => ({ label: n, price, color: paint(n) }))} zones={quick ? [] : signalZones(p, tf, th)} />}
      <View style={card}>
        <Text style={head}>{`${desk.name} setup on ${label(tf)}`}</Text>
        <Text style={dim}>{RULE[tf] ?? 'Enters at an untouched price zone, in the direction of the higher timeframe trend.'}</Text>
        {quick ? recent.map((t) => (
          <View key={t.t} style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <Text style={dim}>{new Date(t.t * 1000).toLocaleTimeString()}</Text>
            <Text style={{ color: t.side > 0 ? th.buy : th.sell, fontSize: 12, fontWeight: '700' }}>{t.side > 0 ? 'Buy' : 'Sell'}</Text>
            <Text style={dim}>{RESULT[t.status]}</Text>
          </View>
        )) : (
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
