import React, { useEffect, useMemo, useState } from 'react';
import { View, Text, Pressable, ScrollView, TextInput, Linking } from 'react-native';
import { LinearGradient } from './FlatGradient';
import Svg, { Path } from 'react-native-svg';
import { Icon, HeroBanner } from './ui';
import { Coin } from './MarketWidgets';
import { SYMBOLS, Sym, chg, isBad, useFeed, setWatch, toggleFav, symOf } from './markets';
import { useRealWindow, SITE_MAX } from './win';
import { CandleChart } from './MarketWidgets';
import { context, suggest } from './ta';
import { zones } from './proAnalysis';
import { useHeadlines, ago, tone, safeHttpUrl } from './headlines';
import { usePal, useSetup, Panel, Spark, TfTabs, ChartBody, Footer, Btn, useGo } from './DesktopHome.web';

// The website's Markets page, designed like the "Global Markets" mockup: hero, market categories, top watchlist, market explorer,
// live chart, and a right column with sessions, sentiment, top movers and a heatmap. Every number comes from the live feed.
// (Stocks and futures are in the mockup but this app has no feed for them, so they are not shown.)
type Props = { active: boolean; onSelect: (s: Sym) => void };

const GOLD_SILVER = ['frxXAUUSD', 'frxXAGUSD'], OIL = ['frxWTI', 'frxBRENT'];
const FX_FIRST = ['frxEURUSD', 'frxGBPUSD', 'frxUSDJPY', 'frxAUDUSD', 'frxUSDCAD', 'frxDXY', 'frxXAUUSD', 'frxXAGUSD', 'frxWTI', 'frxBRENT', 'cryBTCUSD', 'cryETHUSD'];
type CatKey = 'all' | 'forex' | 'crypto' | 'indices' | 'commodities' | 'metals' | 'deriv' | 'fav';
const CATS: { k: CatKey; label: string; icon: string; color: string }[] = [
  { k: 'all', label: 'All Markets', icon: 'globe-outline', color: '#3B5B93' },
  { k: 'forex', label: 'Forex', icon: 'swap-horizontal', color: '#3B5B93' },
  { k: 'crypto', label: 'Crypto', icon: 'logo-bitcoin', color: '#F59E0B' },
  { k: 'indices', label: 'Indices', icon: 'stats-chart', color: '#3B5B93' },
  { k: 'commodities', label: 'Commodities', icon: 'water', color: '#D99A1B' },
  { k: 'metals', label: 'Metals', icon: 'diamond-outline', color: '#C58A2B' },
  { k: 'deriv', label: 'Deriv', icon: 'pulse', color: '#0EA5A4' },
  { k: 'fav', label: 'Watchlist', icon: 'star', color: '#3B5B93' },
];
const catOf = (s: Sym): CatKey => (GOLD_SILVER.includes(s.id) ? 'metals' : OIL.includes(s.id) ? 'commodities' : s.cat === 'indices' ? 'indices' : s.cat === 'crypto' ? 'crypto' : s.cat === 'deriv' ? 'deriv' : 'forex');
const PAGE = 14;

function Gauge({ pct, color, track }: { pct: number; color: string; track: string }) {
  const len = Math.PI * 70, p = Math.max(0, Math.min(1, pct / 100));
  return (
    <Svg width={170} height={96} viewBox="0 0 170 96">
      <Path d="M 15 88 A 70 70 0 0 1 155 88" stroke={track} strokeWidth={13} fill="none" strokeLinecap="round" />
      <Path d="M 15 88 A 70 70 0 0 1 155 88" stroke={color} strokeWidth={13} fill="none" strokeLinecap="round" strokeDasharray={`${len * p} ${len}`} />
    </Svg>
  );
}

function Head({ icon, title, sub, right, onRight }: { icon: string; title: string; sub?: string; right?: string; onRight?: () => void }) {
  const P = usePal();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
      <Icon name={icon} size={19} color={P.blue} />
      <Text style={{ color: P.head, fontSize: 17, fontWeight: '800', letterSpacing: -0.2 }}>{title}</Text>
      {!!sub && <Text style={{ color: P.body, fontSize: 11.5, marginLeft: 6 }}>{sub}</Text>}
      <View style={{ flex: 1 }} />
      {!!right && <Pressable onPress={onRight} style={{ flexDirection: 'row', alignItems: 'center', gap: 4, cursor: 'pointer' } as any}><Text style={{ color: P.blue, fontSize: 12, fontWeight: '600' }}>{right}</Text><Icon name="arrow-forward" size={12} color={P.blue} /></Pressable>}
    </View>
  );
}

// ---------- hero
function Hero({ w, setCat, live }: { w: number; setCat: (k: CatKey) => void; live: boolean }) {
  return (
    <View style={{ width: '100%', maxWidth: SITE_MAX, alignSelf: 'center', paddingHorizontal: 32, paddingTop: 24 }}>
      <HeroBanner fx="markets" icon="pulse" title="Global Markets" subtitle="Explore forex, crypto, indices, commodities and more. Live prices, real-time data and powerful tools."
        features={[{ icon: 'flash', title: 'Live Prices', sub: live ? 'Real-time data' : 'Connecting…' }, { icon: 'stats-chart', title: 'Market Analysis', sub: 'Trends & insights' }, { icon: 'star', title: 'Watchlists', sub: 'Track your favorites' }, { icon: 'construct', title: 'Advanced Tools', sub: 'Make better decisions' }]} />
    </View>
  );
}

// ---------- category cards
function CatCards({ w, cat, setCat, counts, live }: { w: number; cat: CatKey; setCat: (k: CatKey) => void; counts: Record<string, number>; live: boolean }) {
  const P = usePal(), th = P.th, [gw, setGw] = useState(0);
  const list = CATS.filter((c) => c.k === 'all' || c.k === 'fav' || counts[c.k] > 0);
  const cols = w >= 1240 ? list.length : w >= 900 ? 4 : w >= 600 ? 3 : 2, gap = 12;
  const cw = gw ? Math.floor((gw - gap * (Math.min(cols, 8) - 1)) / Math.min(cols, 8)) : 0;
  return (
    <View onLayout={(e) => setGw(e.nativeEvent.layout.width)} style={{ flexDirection: 'row', flexWrap: 'wrap', gap }}>
      {cw > 0 && list.map((c) => {
        const on = cat === c.k;
        return (
          <Pressable key={c.k} accessibilityRole="button" accessibilityState={{ selected: on }} onPress={() => setCat(c.k)}
            style={((s: any) => ({ width: cw, flexDirection: 'row', alignItems: 'center', gap: 10, padding: 12, borderRadius: 6, borderWidth: on ? 1.6 : 1, borderColor: on ? P.blue : s.hovered ? P.blue + '66' : P.border, backgroundColor: on ? P.soft : P.card, cursor: 'pointer', shadowColor: P.shadow, shadowOpacity: on ? 0.14 : 0.05, shadowRadius: 12, shadowOffset: { width: 0, height: 4 } })) as any}>
            <View style={{ width: 38, height: 38, borderRadius: 19, backgroundColor: c.color + '24', alignItems: 'center', justifyContent: 'center' }}><Icon name={c.icon} size={18} color={c.color} /></View>
            <View style={{ flex: 1, minWidth: 0 }}>
              <Text style={{ color: P.head, fontSize: 12.5, fontWeight: '700' }} numberOfLines={1}>{c.label}</Text>
              <Text style={{ color: P.head, fontSize: 14, fontWeight: '800', marginTop: 1 }}>{counts[c.k] ?? 0}</Text>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}><View style={{ width: 5, height: 5, borderRadius: 3, backgroundColor: live ? th.buy : P.body }} /><Text style={{ color: live ? th.buy : P.body, fontSize: 10.5, fontWeight: '600' }}>{live ? 'Live' : 'Offline'}</Text></View>
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}

// ---------- one row of the explorer / one card of the watchlist
function Row({ s, onSelect }: { s: Sym; onSelect: (s: Sym) => void }) {
  const P = usePal(), th = P.th, { quotes, db } = useFeed(true);
  const x = quotes[s.id], c = chg(s.id), col = c >= 0 ? th.buy : th.sell, fav = db.favs.includes(s.id);
  return (
    <Pressable onPress={() => onSelect(s)} style={((st: any) => ({ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 11, borderRadius: 6, borderWidth: 1, borderColor: P.border, backgroundColor: st.hovered ? P.alt : P.card, cursor: 'pointer' })) as any}>
      <Coin s={s} size={38} />
      <View style={{ flex: 1.3, minWidth: 0 }}>
        <Text style={{ color: P.head, fontSize: 13.5, fontWeight: '700' }} numberOfLines={1}>{s.name}</Text>
        <Text style={{ color: P.body, fontSize: 11 }} numberOfLines={1}>{s.sub ?? s.id.replace(/^(frx|cry)/, '')}</Text>
      </View>
      <Spark pts={x?.pts ?? []} color={col} w={92} h={28} />
      <View style={{ minWidth: 86, alignItems: 'flex-end' }}>
        <Text style={{ color: P.head, fontSize: 13.5, fontWeight: '700', fontVariant: ['tabular-nums'] }}>{x ? x.price.toFixed(x.dec) : '—'}</Text>
        <Text style={{ color: x ? col : P.body, fontSize: 11.5, fontWeight: '700' }}>{x ? `${c >= 0 ? '+' : '−'}${Math.abs(c).toFixed(2)}%` : ''}</Text>
      </View>
      <Pressable onPress={() => toggleFav(s.id)} hitSlop={8} style={{ cursor: 'pointer' } as any}><Icon name={fav ? 'star' : 'star-outline'} size={17} color={fav ? th.gold : P.body} /></Pressable>
    </Pressable>
  );
}

function WatchCard({ s, onSelect }: { s: Sym; onSelect: (s: Sym) => void }) {
  const P = usePal(), th = P.th, { quotes } = useFeed(true);
  const x = quotes[s.id], c = chg(s.id), col = c >= 0 ? th.buy : th.sell;
  return (
    <Pressable onPress={() => onSelect(s)} style={((st: any) => ({ width: 168, padding: 12, gap: 4, borderRadius: 6, borderWidth: 1, borderColor: P.border, backgroundColor: st.hovered ? P.alt : P.card, cursor: 'pointer' })) as any}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 7 }}><Coin s={s} size={22} /><Text style={{ color: P.head, fontSize: 12, fontWeight: '700', flex: 1 }} numberOfLines={1}>{s.name}</Text></View>
      <Text style={{ color: col, fontSize: 19, fontWeight: '800', fontVariant: ['tabular-nums'] }} numberOfLines={1}>{x ? x.price.toFixed(x.dec) : '—'}</Text>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <Text style={{ color: x ? col : P.body, fontSize: 11.5, fontWeight: '700' }}>{x ? `${c >= 0 ? '+' : '−'}${Math.abs(c).toFixed(2)}%` : ''}</Text>
        <Spark pts={x?.pts ?? []} color={col} w={70} h={24} />
      </View>
    </Pressable>
  );
}

// Pairs list on the left, full analysis of the picked pair on the right. Levels come from this app's own engine (ta.ts, proAnalysis.ts).
function Terminal({ onSelect, active }: Props) {
  const P = usePal(), th = P.th, w = useRealWindow().width, wide = w >= 980;
  const { quotes, db } = useFeed(active);
  const [tab, setTab] = useState<CatKey>('forex'), [id, setId] = useState('frxEURUSD'), [tf, setTf] = useState('3600'), [find, setFind] = useState(''), [cw, setCw] = useState(0);
  const all = SYMBOLS.filter((x) => !isBad(x.id));
  const inTab = (k: CatKey) => (k === 'fav' ? db.favs.filter((f) => !isBad(f)).map(symOf) : all.filter((x) => catOf(x) === k));
  const tabs = CATS.filter((c) => c.k !== 'all' && (c.k === 'fav' || inTab(c.k).length > 0));
  const term = find.trim().toLowerCase();
  const list = inTab(tab).filter((x) => (x.name + ' ' + x.id).toLowerCase().includes(term));
  const key = [id, ...list.map((x) => x.id)].join(',');
  useEffect(() => { if (active) setWatch('mk-list', key.split(',').slice(0, 90)); return () => setWatch('mk-list', []); }, [active, key]);

  const s = useSetup(id, tf, 'mk-term');
  const a = useMemo(() => {
    const x = context(s.data), plan = suggest(s.data);
    if (!x || !plan) return null;
    const z = zones(s.data, plan.side === 'buy' ? 1 : -1).poi;
    return { x, plan, poi: z ? [Math.min(z[0], z[1]), Math.max(z[0], z[1])] : null };
  }, [s.data]);
  const f = (v?: number) => (v == null || !isFinite(v) ? '—' : v.toFixed(s.dec));
  const bias = a?.x.bias, tone = bias === 'buy' ? th.buy : bias === 'sell' ? th.sell : th.gold;
  const verdict = !a ? 'Reading the market' : bias === 'buy' ? 'Buy setup' : bias === 'sell' ? 'Sell setup' : 'Wait, no clear trend';
  const levels = a ? [
    { label: 'Entry', price: a.plan.entry, color: th.accent }, { label: 'SL', price: a.plan.sl, color: th.sell },
    ...a.plan.tps.map((v, i) => ({ label: `TP${i + 1}`, price: v, color: th.buy })),
    ...(a.poi ? [{ label: 'POI high', price: a.poi[1], color: th.poi }, { label: 'POI low', price: a.poi[0], color: th.poi }] : []),
  ] : [];
  const card = { borderRadius: 6, borderWidth: 1, borderColor: P.border, backgroundColor: P.card } as const;
  const num = { fontVariant: ['tabular-nums'] as any };
  const tile = (label: string, value: string, color: string) => (
    <View key={label} style={[card, { flexGrow: 1, flexBasis: 150, padding: 14, gap: 6, borderTopWidth: 3, borderTopColor: color }]}>
      <Text style={{ color: P.body, fontSize: 11.5 }}>{label}</Text>
      <Text style={[{ color: P.head, fontSize: 18, fontWeight: '800' }, num]}>{value}</Text>
    </View>
  );
  const q = quotes[id], c = chg(id);
  const risk = a ? Math.abs(a.plan.entry - a.plan.sl) : 0;
  const fact = (label: string, value: string) => (
    <View key={label} style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 12, paddingVertical: 9, borderBottomWidth: 1, borderBottomColor: P.border }}>
      <Text style={{ color: P.body, fontSize: 12.5 }}>{label}</Text>
      <Text style={[{ color: P.head, fontSize: 12.5, fontWeight: '700', flexShrink: 1, textAlign: 'right' }, num]}>{value}</Text>
    </View>
  );
  return (
    <View style={{ gap: 14 }}>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {tabs.map((c2) => {
          const on = tab === c2.k;
          return (
            <Pressable key={c2.k} accessibilityRole="button" onPress={() => { setTab(c2.k); setFind(''); const first = inTab(c2.k)[0]; if (first) setId(first.id); }} style={[card, { flexDirection: 'row', alignItems: 'center', gap: 8, height: 44, paddingHorizontal: 18, cursor: 'pointer' } as any, on && { backgroundColor: P.blue, borderColor: P.blue }]}>
              <Icon name={c2.icon} size={15} color={on ? th.onAccent : th.gold} />
              <Text style={{ color: on ? th.onAccent : P.head, fontSize: 13.5, fontWeight: '700' }}>{c2.label}</Text>
              <Text style={{ color: on ? th.onAccent : P.body, fontSize: 11.5 }}>{inTab(c2.k).length}</Text>
            </Pressable>
          );
        })}
      </View>
      <View style={{ flexDirection: wide ? 'row' : 'column', gap: 16, alignItems: 'stretch' }}>
        <View style={[card, { width: wide ? 300 : '100%', padding: 10, gap: 8 }]}>
          <TextInput value={find} onChangeText={setFind} placeholder="Search this market" placeholderTextColor={P.body} style={[card, { height: 40, paddingHorizontal: 12, color: P.head, fontSize: 13 }]} />
          <ScrollView style={{ maxHeight: wide ? 860 : 300 }} contentContainerStyle={{ gap: 4 }}>
            {list.length === 0 && <Text style={{ color: P.body, fontSize: 12.5, padding: 8 }}>{tab === 'fav' && !term ? 'Star a pair to keep it here.' : 'No pair matches.'}</Text>}
            {list.map((m) => {
              const x = quotes[m.id], d = chg(m.id), on = m.id === id;
              return (
                <Pressable key={m.id} accessibilityRole="button" onPress={() => setId(m.id)} style={((st: any) => ({ flexDirection: 'row', alignItems: 'center', gap: 10, padding: 10, borderRadius: 6, borderLeftWidth: 3, borderLeftColor: on ? th.gold : 'transparent', backgroundColor: on ? P.soft : st.hovered ? P.alt : 'transparent', cursor: 'pointer' })) as any}>
                  <Coin s={m} size={30} />
                  <Text numberOfLines={1} style={{ flex: 1, color: P.head, fontSize: 13, fontWeight: '700' }}>{m.name}</Text>
                  <View style={{ alignItems: 'flex-end' }}>
                    <Text style={[{ color: P.head, fontSize: 12.5, fontWeight: '700' }, num]}>{x ? x.price.toFixed(x.dec) : '—'}</Text>
                    <Text style={{ color: d >= 0 ? th.buy : th.sell, fontSize: 11, fontWeight: '700' }}>{x ? `${d >= 0 ? '+' : '−'}${Math.abs(d).toFixed(2)}%` : ''}</Text>
                  </View>
                </Pressable>
              );
            })}
          </ScrollView>
        </View>
        <View style={{ flex: wide ? 1 : undefined, minWidth: 0, gap: 12 }}>
          <View style={[card, { padding: 18, gap: 14, borderTopWidth: 2, borderTopColor: th.gold }]}>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 14 }}>
              <Coin s={s.sym} size={44} />
              <View style={{ flexGrow: 1 }}>
                <Text style={{ color: P.head, fontSize: 24, fontWeight: '800' }}>{s.sym.name}</Text>
                <Text style={{ color: tone, fontSize: 14, fontWeight: '700' }}>{verdict}</Text>
              </View>
              <View style={{ alignItems: 'flex-end' }}>
                <Text style={[{ color: P.head, fontSize: 28, fontWeight: '800' }, num]}>{q ? q.price.toFixed(q.dec) : '—'}</Text>
                <Text style={{ color: c >= 0 ? th.buy : th.sell, fontSize: 12.5, fontWeight: '700' }}>{q ? `${c >= 0 ? '+' : '−'}${Math.abs(c).toFixed(2)}% today` : ''}</Text>
              </View>
              <Pressable accessibilityLabel="Watchlist" onPress={() => toggleFav(id)} hitSlop={8}><Icon name={db.favs.includes(id) ? 'star' : 'star-outline'} size={22} color={th.gold} /></Pressable>
            </View>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', gap: 10 }}>
              <TfTabs tf={tf} set={setTf} />
              <Btn label="Open full chart" onPress={() => onSelect(s.sym)} />
            </View>
            <View onLayout={(e) => setCw(Math.round(e.nativeEvent.layout.width))}>
              {cw > 80 && s.data.length > 2
                ? <CandleChart data={s.data} width={cw} height={420} dec={s.dec} gran={Number(tf)} levels={levels} />
                : <View style={{ height: 420, alignItems: 'center', justifyContent: 'center' }}><Text style={{ color: P.body }}>{s.err || 'Loading candles…'}</Text></View>}
            </View>
          </View>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
            {tile('POI zone', a?.poi ? `${f(a.poi[0])} – ${f(a.poi[1])}` : a ? 'No fresh zone' : '—', th.poi)}
            {tile('Entry', f(a?.plan.entry), th.accent)}
            {tile('Stop loss', f(a?.plan.sl), th.sell)}
            {[0, 1, 2].map((i) => tile(`Take profit ${i + 1}`, f(a?.plan.tps[i]), th.buy))}
          </View>
          {!!a && (
            <View style={[card, { padding: 18 }]}>
              <Text style={{ color: P.head, fontSize: 16, fontWeight: '800', marginBottom: 6 }}>Analysis</Text>
              {fact('Levels direction', a.plan.side === 'buy' ? 'Buy' : 'Sell')}
              {fact('Trend strength', `${Math.round(Math.abs(a.x.score) * 100)}%`)}
              {fact('Structure', a.x.structure === 'HH/HL' ? 'Higher highs, higher lows' : a.x.structure === 'LH/LL' ? 'Lower highs, lower lows' : 'Mixed')}
              {fact('RSI (14)', isFinite(a.x.rsi) ? a.x.rsi.toFixed(0) : '—')}
              {fact('Support', a.x.support.map(f).join('  /  ') || '—')}
              {fact('Resistance', a.x.resistance.map(f).join('  /  ') || '—')}
              {fact('Risk to reward', risk ? a.plan.tps.map((v, i) => `TP${i + 1} 1:${(Math.abs(v - a.plan.entry) / risk).toFixed(1)}`).join('   ') : '—')}
              <Text style={{ color: P.body, fontSize: 11, marginTop: 10 }}>Calculated automatically from the chart. Not financial advice.</Text>
            </View>
          )}
        </View>
      </View>
    </View>
  );
}

export default function MarketsHome({ active, onSelect }: Props) {
  const P = usePal(), th = P.th, go = useGo();
  const w = useRealWindow().width;
  const { quotes, db, status } = useFeed(active);
  const live = status === 'live';
  const [cat, setCat] = useState<CatKey>('all'), [q, setQ] = useState(''), [sort, setSort] = useState<'pop' | 'up' | 'down' | 'az'>('pop'), [sortOpen, setSortOpen] = useState(false);
  const [limit, setLimit] = useState(PAGE), [mover, setMover] = useState<'gain' | 'lose'>('gain');
  const [chartSym, setChartSym] = useState('frxEURUSD'), [tf, setTf] = useState('3600'), [pairOpen, setPairOpen] = useState(false), [cw, setCw] = useState(0);
  const heads = useHeadlines('forex', active);
  useEffect(() => { setLimit(PAGE); }, [cat, q, sort]);

  const all = useMemo(() => SYMBOLS.filter((s) => !isBad(s.id)), [Object.keys(quotes).length]);
  const counts = useMemo(() => {
    const c: Record<string, number> = { all: all.length, fav: db.favs.length };
    all.forEach((s) => { const k = catOf(s); c[k] = (c[k] ?? 0) + 1; });
    return c;
  }, [all, db.favs.length]);

  const term = q.trim().toLowerCase();
  const rows = useMemo(() => {
    let l = term ? all.filter((s) => (s.name + ' ' + s.id).toLowerCase().includes(term)) : cat === 'all' ? all : cat === 'fav' ? db.favs.map(symOf) : all.filter((s) => catOf(s) === cat);
    const rank = (s: Sym) => { const i = FX_FIRST.indexOf(s.id); return i < 0 ? 99 : i; };
    if (sort === 'pop') l = [...l].sort((a, b) => rank(a) - rank(b));
    else if (sort === 'az') l = [...l].sort((a, b) => a.name.localeCompare(b.name));
    else l = [...l].sort((a, b) => (sort === 'up' ? chg(b.id) - chg(a.id) : chg(a.id) - chg(b.id)));
    return l;
  }, [all, cat, term, sort, db.favs.join(','), Object.keys(quotes).length]);
  const shown = rows.slice(0, limit);

  // quotes are only fetched for pairs somebody watches: the explorer rows, the watchlist, and a spread of every market for movers, sentiment and the heatmap
  const spread = useMemo(() => [...new Set([...FX_FIRST, ...all.filter((s) => catOf(s) !== 'deriv').slice(0, 40).map((s) => s.id)])].filter((id) => !isBad(id)), [all]);
  const watchKey = [...shown.map((s) => s.id), ...db.favs, ...spread, chartSym].join(',');
  useEffect(() => { if (active) setWatch('mk-home', [...new Set(watchKey.split(','))].slice(0, 90)); return () => setWatch('mk-home', []); }, [active, watchKey]);

  const favs = db.favs.filter((id) => !isBad(id)).slice(0, 6).map(symOf);
  const wide = w >= 1100, two = w >= 1180;

  // ---- derived from the live quotes
  const withQ = spread.map(symOf).filter((s) => quotes[s.id]);
  const forexSet = withQ.filter((s) => catOf(s) === 'forex');
  const upPct = forexSet.length ? Math.round((forexSet.filter((s) => chg(s.id) > 0).length / forexSet.length) * 100) : 50;
  const senti = upPct >= 60 ? { l: 'Bullish', c: th.buy } : upPct <= 40 ? { l: 'Bearish', c: th.sell } : { l: 'Neutral', c: th.gold };
  const movers = useMemo(() => [...withQ].sort((a, b) => (mover === 'gain' ? chg(b.id) - chg(a.id) : chg(a.id) - chg(b.id))).slice(0, 5), [withQ.map((s) => s.id).join(','), mover, Object.values(quotes).length]);
  const heat = (['forex', 'crypto', 'indices', 'metals', 'commodities'] as CatKey[]).filter((k) => counts[k] > 0).map((k) => {
    const l = withQ.filter((s) => catOf(s) === k);
    return { k, label: CATS.find((c) => c.k === k)!.label, v: l.length ? l.reduce((a, s) => a + chg(s.id), 0) / l.length : null };
  });
  const best = [...withQ].sort((a, b) => chg(b.id) - chg(a.id))[0], worst = [...withQ].sort((a, b) => chg(a.id) - chg(b.id))[0];
  const dxy = quotes['frxDXY'] ? chg('frxDXY') : null;
  const pm = (v: number) => `${v >= 0 ? '+' : '−'}${Math.abs(v).toFixed(2)}%`;
  const insights: { s?: Sym; t: string; d: string }[] = [];
  if (best && chg(best.id) > 0) insights.push({ s: best, t: `${best.name} leads the gainers`, d: `${pm(chg(best.id))} today among the markets tracked.` });
  if (worst && chg(worst.id) < 0) insights.push({ s: worst, t: `${worst.name} is the weakest`, d: `${pm(chg(worst.id))} today among the markets tracked.` });
  if (dxy != null) insights.push({ s: symOf('frxDXY'), t: `US Dollar Index is ${dxy >= 0 ? 'higher' : 'lower'}`, d: `${pm(dxy)} today. A stronger dollar often weighs on EUR/USD, gold and crypto.` });
  if (forexSet.length) insights.push({ t: `${forexSet.filter((s) => chg(s.id) > 0).length} of ${forexSet.length} forex pairs are up`, d: 'Share of tracked forex pairs trading above their daily open.' });

  const left = <Terminal active={active} onSelect={onSelect} />;

  const right = (
    <View style={{ flexDirection: two ? 'row' : 'column', gap: 22, alignItems: 'stretch' }}>
      <Panel style={{ flex: two ? 1 : undefined, padding: 20, gap: 8 }}>
        <Head icon="shield-checkmark" title="Forex Market Sentiment" right="News" onRight={() => go(13)} />
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <View style={{ width: 170, height: 96, alignItems: 'center' }}>
            <Gauge pct={upPct} color={senti.c} track={P.dark ? th.panel2 : '#EEF2F8'} />
            <Text style={{ position: 'absolute', bottom: 0, color: P.head, fontSize: 26, fontWeight: '800' }}>{forexSet.length ? `${upPct}%` : '—'}</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={{ color: senti.c, fontSize: 17, fontWeight: '800' }}>{forexSet.length ? senti.l : 'Loading'}</Text>
            <Text style={{ color: P.body, fontSize: 11.5, lineHeight: 16 }}>Share of forex pairs trading above today’s open.</Text>
          </View>
        </View>
      </Panel>
      <Panel style={{ flex: two ? 1 : undefined, padding: 20, gap: 10 }}>
        <Head icon="trending-up" title="Top Movers" />
        <View style={{ flexDirection: 'row', gap: 8 }}>
          {([['gain', 'Gainers', 'arrow-up', th.buy], ['lose', 'Losers', 'arrow-down', th.sell]] as const).map(([k, l, ic, c]) => (
            <Pressable key={k} onPress={() => setMover(k)} style={{ flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, height: 34, borderRadius: 6, backgroundColor: mover === k ? c + '1F' : P.alt, cursor: 'pointer' } as any}>
              <Icon name={ic} size={13} color={c} /><Text style={{ color: mover === k ? c : P.body, fontSize: 12.5, fontWeight: '700' }}>{l}</Text>
            </Pressable>
          ))}
        </View>
        <View style={{ flexDirection: 'row', paddingHorizontal: 4 }}>
          <Text style={{ flex: 1.6, color: P.body, fontSize: 11 }}>Symbol</Text><Text style={{ flex: 1, color: P.body, fontSize: 11, textAlign: 'right' }}>Price</Text><Text style={{ flex: 1, color: P.body, fontSize: 11, textAlign: 'right' }}>Change</Text>
        </View>
        {movers.length === 0 && <Text style={{ color: P.body, fontSize: 12.5 }}>Waiting for prices…</Text>}
        {movers.map((m) => {
          const c = chg(m.id), col = c >= 0 ? th.buy : th.sell, x = quotes[m.id];
          return (
            <Pressable key={m.id} onPress={() => onSelect(m)} style={((st: any) => ({ flexDirection: 'row', alignItems: 'center', paddingVertical: 7, paddingHorizontal: 4, borderRadius: 6, cursor: 'pointer', backgroundColor: st.hovered ? P.alt : 'transparent' })) as any}>
              <View style={{ flex: 1.6, flexDirection: 'row', alignItems: 'center', gap: 8, minWidth: 0 }}><Coin s={m} size={22} /><Text style={{ color: P.head, fontSize: 12.5, fontWeight: '600', flex: 1 }} numberOfLines={1}>{m.name}</Text></View>
              <Text style={{ flex: 1, color: P.head, fontSize: 12.5, textAlign: 'right', fontVariant: ['tabular-nums'] }}>{x ? x.price.toFixed(x.dec) : '—'}</Text>
              <Text style={{ flex: 1, color: col, fontSize: 12.5, fontWeight: '700', textAlign: 'right' }}>{pm(c)}</Text>
            </Pressable>
          );
        })}
      </Panel>
      <Panel style={{ flex: two ? 1 : undefined, padding: 20, gap: 12 }}>
        <Head icon="grid" title="Market Heatmap" />
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {heat.map((h) => {
            const up = (h.v ?? 0) >= 0, a = Math.min(1, Math.abs(h.v ?? 0) / 2), base = h.v == null ? P.alt : up ? th.buy : th.sell;
            return (
              <View key={h.k} style={{ width: '31.5%', height: 58, borderRadius: 6, alignItems: 'center', justifyContent: 'center', backgroundColor: h.v == null ? P.alt : base + (Math.round(40 + a * 120)).toString(16).padStart(2, '0') } as any}>
                <Text style={{ color: P.head, fontSize: 12, fontWeight: '700' }}>{h.label}</Text>
                <Text style={{ color: h.v == null ? P.body : up ? th.buy : th.sell, fontSize: 12, fontWeight: '800' }}>{h.v == null ? '—' : pm(h.v)}</Text>
              </View>
            );
          })}
        </View>
        <Text style={{ color: P.body, fontSize: 11 }}>Average daily change of the markets tracked in each group.</Text>
      </Panel>
    </View>
  );

  const bottom = w >= 1000;
  return (
    <ScrollView style={{ flex: 1, backgroundColor: P.alt, display: active ? 'flex' : 'none' } as any} contentContainerStyle={{ flexGrow: 1 }} showsVerticalScrollIndicator={false}>
      <Hero w={w} setCat={(k) => setCat(k)} live={live} />
      <View style={{ width: '100%', maxWidth: SITE_MAX, alignSelf: 'center', paddingHorizontal: 32, paddingTop: 24, paddingBottom: 30, gap: 22 }}>
        {left}
        {right}
        <View style={{ flexDirection: bottom ? 'row' : 'column', gap: 22, alignItems: 'stretch' }}>
          <Panel style={{ flex: 1, padding: 20, gap: 12 }}>
            <Head icon="newspaper" title="Latest Market News" right="View All" onRight={() => go(13)} />
            {heads.items.length === 0 && <Text style={{ color: P.body, fontSize: 12.5 }}>{heads.loading ? 'Loading headlines…' : heads.err || 'No headlines right now.'}</Text>}
            {heads.items.slice(0, 5).map((h) => {
              const t = tone(h.title), c = t === 'up' ? th.buy : t === 'down' ? th.sell : P.blue, url = safeHttpUrl(h.link);
              return (
                <Pressable key={h.id} onPress={() => url && Linking.openURL(url).catch(() => {})} style={{ flexDirection: 'row', gap: 10, cursor: 'pointer' } as any}>
                  <View style={{ width: 7, height: 7, borderRadius: 4, backgroundColor: c, marginTop: 6 }} />
                  <View style={{ flex: 1 }}><Text style={{ color: P.head, fontSize: 12.5, fontWeight: '600', lineHeight: 17 }} numberOfLines={2}>{h.title}</Text><Text style={{ color: P.body, fontSize: 11 }}>{h.source} · {ago(h.t)}</Text></View>
                </Pressable>
              );
            })}
          </Panel>
          <Panel style={{ flex: 1, padding: 20, gap: 12 }}>
            <Head icon="bulb-outline" title="Today’s Market Facts" />
            {insights.length === 0 && <Text style={{ color: P.body, fontSize: 12.5 }}>Waiting for prices…</Text>}
            {insights.map((i, k) => (
              <View key={k} style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                {i.s ? <Coin s={i.s} size={34} /> : <View style={{ width: 34, height: 34, borderRadius: 17, backgroundColor: P.soft, alignItems: 'center', justifyContent: 'center' }}><Icon name="pie-chart" size={16} color={P.blue} /></View>}
                <View style={{ flex: 1 }}><Text style={{ color: P.head, fontSize: 12.5, fontWeight: '700' }} numberOfLines={1}>{i.t}</Text><Text style={{ color: P.body, fontSize: 11.5, lineHeight: 16 }} numberOfLines={2}>{i.d}</Text></View>
              </View>
            ))}
          </Panel>
          <LinearGradient colors={['#0F1E3D', '#0F1E3D']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ flex: 1, padding: 22, borderRadius: 6, gap: 10, justifyContent: 'center', overflow: 'hidden' }}>
            <Text style={{ color: '#FFFFFF', fontSize: 19, fontWeight: '800', lineHeight: 24 }}>Trade Smarter with Our Tools</Text>
            <Text style={{ color: '#DCE6FFCC', fontSize: 12.5, lineHeight: 18 }}>Advanced charts, real-time data, market analysis and more.</Text>
            <View style={{ alignSelf: 'flex-start', marginTop: 6 }}>{null}</View>
          </LinearGradient>
        </View>
      </View>
      <Footer w={w} go={go} />
    </ScrollView>
  );
}
