import React, { useEffect, useRef, useState } from 'react';
import { useProSignal, SignalPanel, signalTitle, signalLevels, signalZones } from '../ProSignal';
import { View, Text, TextInput, Pressable, ScrollView } from 'react-native';
import { useApp } from '../store';
import { Screen, Icon } from '../ui';
import IndicatorChart from '../IndicatorChart';
import { SYMBOLS, TFS, Sym, symOf, useFeed, setWatch, chg, isBad, db, toggleFav, refreshWatch } from '../markets';
import { Coin } from '../MarketWidgets';
import { trend } from '../proAnalysis';

const WATCH = 'Watchlist';
const GROUPS = [WATCH, 'Forex', 'Metals', 'Oil', 'Crypto', 'Deriv', 'Indices'];
const groupOf = (s: Sym) => (/XAU|XAG/.test(s.id) ? 'Metals' : /WTI|BRENT/.test(s.id) ? 'Oil' : s.cat === 'crypto' ? 'Crypto' : s.cat === 'deriv' ? 'Deriv' : s.cat === 'indices' ? 'Indices' : 'Forex');

const dec = (p: number) => (p >= 1000 ? 2 : p >= 20 ? 3 : 5);

export default function ProAnalysis() {
  const { th, t, tab: page } = useApp();
  const [sym, setSym] = useState<Sym>(() => symOf(db.favs[0] ?? 'frxEURUSD'));
  const [tab, setTab] = useState(WATCH);
  const picked = useRef(false); // true once the visitor chooses a pair; until then the first watchlist pair is shown
  const { quotes } = useFeed(true);
  const [tf, setTf] = useState('900');
  const [reload, setReload] = useState(0);
  const [at, setAt] = useState('');
  const p = useProSignal(sym.id, tf, reload);
  const [q, setQ] = useState('');
  const [w, setW] = useState(0);
  const text = { color: th.text }, dim = { color: th.dim, fontSize: 12 };
  const box = { backgroundColor: th.panel, borderColor: th.line, borderWidth: 1, borderRadius: 6, padding: 12, gap: 6 };

  const all = SYMBOLS.filter((s) => !isBad(s.id));
  const find = q.trim().toLowerCase();
  const inGroup = (g: string) => (g === WATCH ? db.favs.map((id) => all.find((s) => s.id === id)).filter((s): s is Sym => !!s) : all.filter((s) => groupOf(s) === g));
  const list = inGroup(tab).filter((s) => `${s.id} ${s.name}`.toLowerCase().includes(find));
  const key = list.map((s) => s.id).join(',');
  useEffect(() => { setWatch('pro-list', key ? key.split(',') : []); return () => setWatch('pro-list', []); }, [key]);
  // every visit to the page starts on the watchlist
  useEffect(() => { if (page === 24) { setTab(WATCH); setQ(''); } }, [page]);
  useEffect(() => { if (!picked.current && db.favs[0]) setSym(symOf(db.favs[0])); }, [db.favs[0]]); // saved favourites load a moment after the page
  useEffect(() => { if (!p.loading) setAt(new Date().toLocaleTimeString()); }, [p.loading, sym.id, tf, reload]);
  const choose = (s: Sym) => { picked.current = true; setSym(s); };
  const refresh = () => { refreshWatch(); setReload((n) => n + 1); };
  const data = p.data, candles = data[tf] || [], last = p.last, d = p.dec;
  const word = (v: number) => (v > 0 ? 'Up' : v < 0 ? 'Down' : 'Sideways');
  const colour = (v: number) => ({ color: v > 0 ? th.buy : v < 0 ? th.sell : th.dim });
  const note = sym.cat === 'deriv' ? 'Synthetic market: prices are random. Levels are for practice only.' : '';
  const wide = w >= 900, mainW = wide ? w - 306 : w;
  return (
    <Screen fx="tradingview" icon="analytics" tag="Markets" title={t('tabProAnalysis')} subtitle="Trend on every timeframe, key zones on the chart and an unproven trade signal.">
      <View style={{ gap: 14 }} onLayout={(e) => setW(e.nativeEvent.layout.width)}>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {GROUPS.filter((g) => g === WATCH || all.some((s) => groupOf(s) === g)).map((g) => (
            <Pressable key={g} accessibilityRole="button" onPress={() => { setTab(g); setQ(''); const first = inGroup(g)[0]; if (first) choose(first); }} style={{ height: 44, paddingHorizontal: 22, justifyContent: 'center', borderRadius: 6, borderWidth: 1, borderColor: tab === g ? th.accent : th.line, backgroundColor: tab === g ? th.accent : th.panel }}>
              <Text style={{ color: tab === g ? th.onAccent : th.text, fontWeight: '700' }}>{g === WATCH ? '★ ' : ''}{g}  {inGroup(g).length}</Text>
            </Pressable>
          ))}
        </View>
        <View style={{ flexDirection: wide ? 'row' : 'column', gap: 16, alignItems: 'flex-start' }}>
          <View style={[box, { width: wide ? 290 : '100%' }]}>
            <TextInput value={q} onChangeText={setQ} placeholder={tab === WATCH ? 'Search watchlist' : 'Search this market'} placeholderTextColor={th.dim} style={[text, { borderColor: th.line, borderWidth: 1, borderRadius: 6, padding: 10 }]} />
            <ScrollView style={{ maxHeight: wide ? 820 : 300 }}>
              {list.map((s) => {
                const x = quotes[s.id], c = chg(s.id), on = s.id === sym.id, fav = db.favs.includes(s.id);
                return (
                  <View key={s.id} style={{ flexDirection: 'row', alignItems: 'center', borderRadius: 6, borderLeftWidth: 3, borderLeftColor: on ? th.gold : 'transparent', backgroundColor: on ? th.panel2 : 'transparent' }}>
                  <Pressable accessibilityRole="button" onPress={() => choose(s)} style={{ flex: 1, minWidth: 0, flexDirection: 'row', alignItems: 'center', gap: 10, padding: 10 }}>
                    <Coin s={s} size={28} />
                    <Text numberOfLines={1} style={[text, { flex: 1, fontWeight: '700', fontSize: 13 }]}>{s.name}</Text>
                    <View style={{ alignItems: 'flex-end' }}>
                      <Text style={[text, { fontSize: 12.5 }]}>{x ? x.price.toFixed(x.dec) : '—'}</Text>
                      <Text style={{ color: c >= 0 ? th.buy : th.sell, fontSize: 11 }}>{x ? `${c >= 0 ? '+' : ''}${c.toFixed(2)}%` : ''}</Text>
                    </View>
                  </Pressable>
                  <Pressable accessibilityRole="button" accessibilityLabel={`${fav ? 'Remove' : 'Add'} ${s.name} ${fav ? 'from' : 'to'} watchlist`} onPress={() => toggleFav(s.id)} hitSlop={8} style={{ padding: 8 }}>
                    <Icon name={fav ? 'star' : 'star-outline'} size={18} color={fav ? th.gold : th.dim} />
                  </Pressable>
                  </View>
                );
              })}
              {!list.length && <Text style={[dim, { padding: 10 }]}>{tab === WATCH && !find ? 'Your watchlist is empty. Open a market above and tap the star to add a pair.' : 'No pair found.'}</Text>}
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
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 10 }}>
                <Pressable accessibilityRole="button" onPress={refresh} style={{ flexDirection: 'row', alignItems: 'center', gap: 8, height: 40, paddingHorizontal: 16, borderRadius: 6, backgroundColor: th.accent }}>
                  <Icon name="refresh" size={16} color={th.onAccent} />
                  <Text style={{ color: th.onAccent, fontWeight: '700' }}>{p.loading ? 'Checking…' : 'Refresh analysis'}</Text>
                </Pressable>
                <Text style={dim}>{at ? `Last checked ${at}` : ''}</Text>
              </View>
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
