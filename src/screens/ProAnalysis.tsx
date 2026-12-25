import React, { useEffect, useMemo, useState } from 'react';
import { useProSignal, SignalPanel, signalTitle, signalLevels, signalZones } from '../ProSignal';
import { View, Text, TextInput, Pressable, ScrollView } from 'react-native';
import { useApp } from '../store';
import { Screen } from '../ui';
import IndicatorChart from '../IndicatorChart';
import { SYMBOLS, TFS, watchCandles, Candle, Sym, symOf, useFeed, setWatch, chg, isBad } from '../markets';
import { Coin } from '../MarketWidgets';
import { suggest } from '../ta';
import { breakout, trend, zones, Trade } from '../proAnalysis';

const GROUPS = ['Forex', 'Metals', 'Oil', 'Crypto', 'Deriv', 'Indices'];
const groupOf = (s: Sym) => (/XAU|XAG/.test(s.id) ? 'Metals' : /WTI|BRENT/.test(s.id) ? 'Oil' : s.cat === 'crypto' ? 'Crypto' : s.cat === 'deriv' ? 'Deriv' : s.cat === 'indices' ? 'Indices' : 'Forex');

const dec = (p: number) => (p >= 1000 ? 2 : p >= 20 ? 3 : 5);

export default function ProAnalysis() {
  const { th, t } = useApp();
  const [sym, setSym] = useState<Sym>(() => symOf('frxEURUSD'));
  const [tab, setTab] = useState('Forex');
  const { quotes } = useFeed(true);
  const p = useProSignal(sym.id);
  const [q, setQ] = useState('');
  const [tf, setTf] = useState('900');
  const [w, setW] = useState(0);
  const text = { color: th.text }, dim = { color: th.dim, fontSize: 12 };
  const box = { backgroundColor: th.panel, borderColor: th.line, borderWidth: 1, borderRadius: 6, padding: 12, gap: 6 };

  const all = SYMBOLS.filter((s) => !isBad(s.id));
  const find = q.trim().toLowerCase();
  const list = all.filter((s) => groupOf(s) === tab && `${s.id} ${s.name}`.toLowerCase().includes(find));
  const key = list.map((s) => s.id).join(',');
  useEffect(() => { setWatch('pro-list', key ? key.split(',') : []); return () => setWatch('pro-list', []); }, [key]);
  const data = p.data, candles = data[tf] || [], last = p.last, d = p.dec;
  const word = (v: number) => (v > 0 ? 'Up' : v < 0 ? 'Down' : 'Sideways');
  const colour = (v: number) => ({ color: v > 0 ? th.buy : v < 0 ? th.sell : th.dim });
  const note = sym.cat === 'deriv' ? 'Synthetic market: prices are random. Levels are for practice only.' : '';
  const wide = w >= 900, mainW = wide ? w - 306 : w;
  return (
    <Screen fx="tradingview" icon="analytics" tag="Markets" title={t('tabProAnalysis')} subtitle="Trend on every timeframe, key zones on the chart and an unproven trade signal.">
      <View style={{ gap: 14 }} onLayout={(e) => setW(e.nativeEvent.layout.width)}>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {GROUPS.filter((g) => all.some((s) => groupOf(s) === g)).map((g) => (
            <Pressable key={g} accessibilityRole="button" onPress={() => { setTab(g); setQ(''); const first = all.find((s) => groupOf(s) === g); if (first) setSym(first); }} style={{ height: 44, paddingHorizontal: 22, justifyContent: 'center', borderRadius: 6, borderWidth: 1, borderColor: tab === g ? th.accent : th.line, backgroundColor: tab === g ? th.accent : th.panel }}>
              <Text style={{ color: tab === g ? th.onAccent : th.text, fontWeight: '700' }}>{g}  {all.filter((s) => groupOf(s) === g).length}</Text>
            </Pressable>
          ))}
        </View>
        <View style={{ flexDirection: wide ? 'row' : 'column', gap: 16, alignItems: 'flex-start' }}>
          <View style={[box, { width: wide ? 290 : '100%' }]}>
            <TextInput value={q} onChangeText={setQ} placeholder="Search this market" placeholderTextColor={th.dim} style={[text, { borderColor: th.line, borderWidth: 1, borderRadius: 6, padding: 10 }]} />
            <ScrollView style={{ maxHeight: wide ? 820 : 300 }}>
              {list.map((s) => {
                const x = quotes[s.id], c = chg(s.id), on = s.id === sym.id;
                return (
                  <Pressable key={s.id} accessibilityRole="button" onPress={() => setSym(s)} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, padding: 10, borderRadius: 6, borderLeftWidth: 3, borderLeftColor: on ? th.gold : 'transparent', backgroundColor: on ? th.panel2 : 'transparent' }}>
                    <Coin s={s} size={28} />
                    <Text numberOfLines={1} style={[text, { flex: 1, fontWeight: '700', fontSize: 13 }]}>{s.name}</Text>
                    <View style={{ alignItems: 'flex-end' }}>
                      <Text style={[text, { fontSize: 12.5 }]}>{x ? x.price.toFixed(x.dec) : '—'}</Text>
                      <Text style={{ color: c >= 0 ? th.buy : th.sell, fontSize: 11 }}>{x ? `${c >= 0 ? '+' : ''}${c.toFixed(2)}%` : ''}</Text>
                    </View>
                  </Pressable>
                );
              })}
            </ScrollView>
          </View>
          <View style={{ width: mainW, gap: 12 }}>
            <View style={[box, { padding: 18, borderTopWidth: 3, borderTopColor: th.gold }]}>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 12 }}>
                <Coin s={sym} size={40} />
                <View style={{ flexGrow: 1 }}>
                  <Text style={[text, { fontSize: 22, fontWeight: '800' }]}>{sym.name}</Text>
                  <Text style={[{ fontWeight: '700' }, p.setup ? colour(p.setup.side) : dim]}>{signalTitle(p)}</Text>
                </View>
                <Text style={[text, { fontSize: 26, fontWeight: '800' }]}>{last ? last.toFixed(d) : '—'}</Text>
              </View>
              <Text style={dim}>{note}</Text>
            </View>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
              {TFS.map((f) => (
                <Pressable key={f.k} accessibilityRole="button" onPress={() => setTf(f.k)} style={{ flexGrow: 1, minWidth: 64, padding: 8, alignItems: 'center', borderWidth: 1, borderRadius: 6, backgroundColor: th.panel, borderColor: tf === f.k ? th.accent : th.line }}>
                  <Text style={[text, { fontWeight: '700' }]}>{f.label}</Text>
                  <Text style={[colour(trend(data[f.k] || [])), { fontSize: 11 }]}>{data[f.k] ? word(trend(data[f.k])) : '…'}</Text>
                </Pressable>
              ))}
            </View>
            {mainW > 80 && candles.length > 1 && <IndicatorChart data={candles} width={mainW} dec={d} height={440} levels={signalLevels(p, th)} zones={signalZones(p, tf, th)} gran={+tf} />}
            <SignalPanel p={p} />
          </View>
        </View>
      </View>
    </Screen>
  );
}
