import React, { useEffect, useMemo, useState } from 'react';
import { View, Text, Pressable, ScrollView, TextInput, Switch } from 'react-native';

import { LinearGradient } from './FlatGradient';
import { useApp } from './store';
import { Icon, HeroBanner } from './ui';
import { Coin } from './MarketWidgets';
import { MDEFS, MDef, mdef } from './MethodArt';
import { SYMBOLS, symOf, chg, setWatch, useFeed, SESSIONS, sessionOpen, fxWeekendClosed, isBad } from './markets';
import { useRealWindow } from './win';
import { usePal, useSetup, Panel, Spark, SentimentCard, LevelsCard, TfTabs, ChartHeader, ChartBody, FillChart, Footer, useGo } from './DesktopHome.web';

// The website's Analysis page (when no method is open), designed like the "Analysis" mockup: alert scanner with notification preferences,
// the analysis methods, market watchlist, forex sessions, latest market analysis, learning banner and footer. The method workspaces
// (ICT, SMC, Scanner...) still open inside Analysis.tsx exactly as before.
type Cfg = { auto: boolean; alarm: boolean; minProb: number; watch?: boolean; digest?: boolean; dayBreaks?: boolean; news?: boolean };
type Props = { cfg: Cfg; setC: (p: Partial<Cfg>) => void; probs: number[]; onOpenMethod: (d: MDef) => void; onPair: (id: string) => void; top?: React.ReactNode };

const METALS = ['frxXAUUSD', 'frxXAGUSD', 'frxWTI', 'frxBRENT'];
const groupKey = (id: string, cat: string) => (cat === 'crypto' ? 'crypto' : cat === 'deriv' ? 'deriv' : METALS.includes(id) ? 'metals' : 'forex');
const DEFAULT_LIST = ['frxEURUSD', 'frxGBPUSD', 'frxXAUUSD', 'cryBTCUSD', 'frxUSDJPY', 'R_100'];
const WL_TABS = ['All', 'Forex', 'Metals', 'Crypto', 'Deriv'];
const S_COL = ['#3B5B93', '#3B5B93', '#3B5B93', '#3B5B93'], S_ABBR = ['SYD', 'TYO', 'LDN', 'NY'];
const S_TEXT = ['Low volatility, limited movement.', 'Increased activity, good for range trades.', 'High volatility, strong trends.', 'Solid volume, great for breakouts.'];

export function SectionHead({ icon, title, sub, right, onRight }: { icon: string; title: string; sub?: string; right?: string; onRight?: () => void }) {
  const P = usePal();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
      <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: P.soft, alignItems: 'center', justifyContent: 'center' }}><Icon name={icon} size={20} color={P.blue} /></View>
      <View style={{ flex: 1 }}>
        <Text style={{ color: P.head, fontSize: 20, fontWeight: '800', letterSpacing: -0.3 }}>{title}</Text>
        {!!sub && <Text style={{ color: P.body, fontSize: 12.5, lineHeight: 17, marginTop: 1 }}>{sub}</Text>}
      </View>
      {!!right && (
        <Pressable onPress={onRight} style={{ flexDirection: 'row', alignItems: 'center', gap: 5, cursor: 'pointer' } as any}>
          <Text style={{ color: P.blue, fontSize: 12.5, fontWeight: '600' }}>{right}</Text><Icon name="arrow-forward" size={13} color={P.blue} />
        </Pressable>
      )}
    </View>
  );
}

// ---------- 1. alert scanner + notification preferences
function Scanner({ w, cfg, setC, probs }: { w: number; cfg: Cfg; setC: Props['setC']; probs: number[] }) {
  const P = usePal(), th = P.th, on = cfg.auto && cfg.alarm, two = w >= 980;
  const feat = (icon: string, a: string, b: string) => (
    <View key={a} style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
      <View style={{ width: 38, height: 38, borderRadius: 19, backgroundColor: P.card, borderWidth: 1, borderColor: P.border, alignItems: 'center', justifyContent: 'center' }}><Icon name={icon} size={17} color={P.blue} /></View>
      <Text style={{ color: P.body, fontSize: 12, lineHeight: 16 }}>{a}{'\n'}{b}</Text>
    </View>
  );
  const pref = (icon: string, color: string, title: string, sub: string, value: boolean, onChange: (b: boolean) => void) => (
    <View key={title} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12, borderRadius: 6, borderWidth: 1, borderColor: P.border, backgroundColor: P.card, opacity: on ? 1 : 0.55 }}>
      <View style={{ width: 38, height: 38, borderRadius: 6, backgroundColor: color, alignItems: 'center', justifyContent: 'center' }}><Icon name={icon} size={18} color="#FFFFFF" /></View>
      <View style={{ flex: 1 }}>
        <Text style={{ color: P.head, fontSize: 13.5, fontWeight: '700' }} numberOfLines={1}>{title}</Text>
        <Text style={{ color: P.body, fontSize: 11.5, lineHeight: 15 }} numberOfLines={2}>{sub}</Text>
      </View>
      <Switch disabled={!on} value={value && on} onValueChange={onChange} trackColor={{ true: P.blue, false: P.dark ? th.line : '#D5DDEB' }} thumbColor="#FFFFFF" />
    </View>
  );
  return (
    <Panel style={{ overflow: 'hidden', flexDirection: two ? 'row' : 'column' }}>
      <View style={{ flex: two ? 1 : undefined, padding: 28, gap: 14, justifyContent: 'center', overflow: 'hidden' }}>
        <LinearGradient colors={P.dark ? [th.panel2, th.panel] : ['#EAF1FF', '#F4F8FF', '#FFFFFF']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }} />
        <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 16 }}>
          <View style={{ width: 62, height: 62, borderRadius: 31, backgroundColor: P.blue + '22', alignItems: 'center', justifyContent: 'center' }}>
            <View style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: on ? P.blue : P.body + '66', alignItems: 'center', justifyContent: 'center' }}><Icon name={on ? 'notifications' : 'notifications-off'} size={22} color="#FFFFFF" /></View>
          </View>
          <View style={{ flex: 1, gap: 6 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 10, height: 24, borderRadius: 6, backgroundColor: (on ? th.buy : P.body) + '22' }}>
                <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: on ? th.buy : P.body }} />
                <Text style={{ color: on ? th.buy : P.body, fontSize: 12, fontWeight: '700' }}>{on ? 'Active' : 'Off'}</Text>
              </View>
              {on && <Text style={{ color: P.body, fontSize: 11.5 }}>Scans every 90 s · min {cfg.minProb}%</Text>}
            </View>
            <Text style={{ color: P.head, fontSize: 30, fontWeight: '800', letterSpacing: -0.7 }}>Smart Alert Scanner</Text>
            <Text style={{ color: P.body, fontSize: 14, lineHeight: 21, maxWidth: 460 }}>{on ? 'Get real-time alerts for key market movements, technical patterns, and important trading opportunities, even when the website is closed.' : 'Switch on to get a notification the moment a setup forms. Without it, you only see setups while the website is open.'}</Text>
          </View>
          <Switch value={on} onValueChange={(b) => setC({ auto: b, alarm: b })} trackColor={{ true: P.blue, false: P.dark ? th.line : '#D5DDEB' }} thumbColor="#FFFFFF" />
        </View>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 20, marginTop: 8 }}>
          {feat('stats-chart', 'Multi-Market', 'Monitoring')}{feat('funnel', 'Smart Filtering', '& Signals')}{feat('notifications', 'Real-time', 'Notifications')}
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginTop: 6, opacity: on ? 1 : 0.5 }}>
          <Text style={{ color: P.body, fontSize: 12, fontWeight: '600', marginRight: 4 }}>Minimum probability</Text>
          {probs.map((p) => {
            const sel = cfg.minProb === p;
            return (
              <Pressable key={p} disabled={!on} onPress={() => setC({ minProb: p })} style={{ minWidth: 52, height: 30, borderRadius: 6, alignItems: 'center', justifyContent: 'center', cursor: 'pointer', backgroundColor: sel ? P.blue : P.card, borderWidth: 1, borderColor: sel ? P.blue : P.border } as any}>
                <Text style={{ color: sel ? th.onAccent : P.head, fontSize: 12.5, fontWeight: '700' }}>{p}%</Text>
              </Pressable>
            );
          })}
        </View>
      </View>
      <View style={{ flex: two ? 1 : undefined, padding: 24, gap: 12, backgroundColor: P.dark ? 'transparent' : '#F7FAFF', borderLeftWidth: two ? 1 : 0, borderLeftColor: P.border, borderTopWidth: two ? 0 : 1, borderTopColor: P.border }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 9 }}>
          <Icon name="settings-outline" size={16} color={P.head} />
          <Text style={{ color: P.head, fontSize: 15, fontWeight: '800', flex: 1 }}>Notification Preferences</Text>
        </View>
        {pref('eye', '#3B5B93', 'Early heads-up', 'Setup forming at the POI but not A-grade yet.', cfg.watch !== false, (b) => setC({ watch: b }))}
        {pref('pulse', '#16B97A', 'Analysis digest', 'A silent note every 90 s with the best setups.', !!cfg.digest, (b) => setC({ digest: b }))}
        {pref('swap-vertical', '#3B5B93', 'Daily high / low breaks', 'When a pair breaks the previous day’s high or low.', cfg.dayBreaks !== false, (b) => setC({ dayBreaks: b }))}
        {pref('newspaper', '#3B5B93', 'High-impact news', 'An alert 15 minutes before big economic releases.', cfg.news !== false, (b) => setC({ news: b }))}
      </View>
    </Panel>
  );
}

// ---------- 2. analysis methods: every method as a hexagon in one honeycomb band
const ROWS: { title: string; sub: string; icon: string; keys: string[] }[] = [
  { title: 'Core Analysis', sub: 'Market structure, smart money and multi-timeframe reading', icon: 'layers', keys: ['all', 'cr', 'ict', 'smc', 'topdown'] },
  { title: 'Confirmation & Patterns', sub: 'Scan markets and confirm setups with candles and patterns', icon: 'checkmark-done', keys: ['scanner', 'candle', 'pat', 'scalp'] },
  { title: 'Precision & Execution', sub: 'Find liquidity, time the entry and plan the trade', icon: 'locate', keys: ['liquidity', 'entry', 'momentum', 'planner'] },
  { title: 'VSA Strategies', sub: 'Volume spread analysis rules, back-tested on the live candles or your own CSV', icon: 'bar-chart', keys: ['vsazone', 'vsam1'] },
];
const TAG: Record<string, string> = { all: 'All-in-one', cr: 'Chart Reader', ict: 'Smart Money', smc: 'Structure', topdown: 'Multi-timeframe', scanner: 'Scanner', candle: 'Candles', pat: 'Patterns', scalp: 'M1 – H1', vsazone: 'Volume · H1', vsam1: 'Volume · M1', liquidity: 'Liquidity', entry: 'Entries', momentum: 'Momentum', planner: 'Risk & Plan' };

// The methods as a honeycomb band: one hexagon per method, coloured by its group (Core, Confirm, Precision, VSA strategies).
// It measures its own width and fits as many hexagons per row as it can; odd rows are shifted half a hexagon, like a real comb.
const HEX_FILL: [string, string, string][] = [['#3B7BEA', '#1B3A80', '#FFFFFF'], ['#E6C77F', '#B88A2E', '#0A1530'], ['#5FE0D2', '#25A89B', '#0A1530'], ['#8B6BF0', '#5B3FD0', '#FFFFFF']]; // [from, to, text]
const HEX_CODE: Record<string, string> = { all: 'CMB', cr: 'CR', ict: 'ICT', smc: 'SMC', topdown: 'TD', scanner: 'SCN', candle: 'CDL', pat: 'PAT', scalp: 'SCP', liquidity: 'LIQ', entry: 'ENT', momentum: 'MOM', planner: 'PLN', vsazone: 'VZ', vsam1: 'V1' };
const HEX_NAME: Record<string, string> = { all: 'Combined Analysis', cr: 'CR (Chart Reader)', ict: 'ICT Analysis', smc: 'SMC Analysis', topdown: 'Top-Down', scanner: 'Market Scanner', candle: 'Candlestick Patterns', pat: 'Chart Patterns', scalp: 'Scalping', liquidity: 'Liquidity Map', entry: 'Entry Finder', momentum: 'Momentum & Volume', planner: 'Trade Planner', vsazone: 'VSA Zone Strategy', vsam1: 'VSA 1-Minute Scalp' };
const HEX_CLIP = 'polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%)';
const groupOf = (k: string) => Math.max(0, ROWS.findIndex((r) => r.keys.includes(k)));
// a long name goes on two lines, split at the space nearest the middle
const hexLines = (n: string): string[] => {
  if (n.length <= 11 || !n.includes(' ')) return [n];
  let at = n.indexOf(' ');
  for (let i = 0; i < n.length; i++) if (n[i] === ' ' && Math.abs(i - n.length / 2) < Math.abs(at - n.length / 2)) at = i;
  return [n.slice(0, at), n.slice(at + 1)];
};

function Honeycomb({ items, onOpen }: { items: MDef[]; onOpen: (d: MDef) => void }) {
  const [bw, setBw] = useState(0);
  const gap = 6;
  const n = Math.max(3, Math.min(8, Math.floor((bw + gap) / (112 + gap)) || 3));        // hexagons in a full row
  const hw = Math.min(128, (bw - (n - 1) * gap) / n), hh = hw * 1.1547, step = hh * 0.75 + gap * 0.87, sc = hw / 120;
  const rows: MDef[][] = [];
  for (let i = 0, r = 0; i < items.length; r++) { const c = r % 2 ? n - 1 : n; rows.push(items.slice(i, i + c)); i += c; }
  const x0 = (bw - (n * hw + (n - 1) * gap)) / 2;
  return (
    <View onLayout={(e) => setBw(Math.floor(e.nativeEvent.layout.width))} style={{ width: '100%', height: bw && rows.length ? (rows.length - 1) * step + hh : 0 }}>
      {bw > 0 && rows.map((row, r) => row.map((d, c) => {
        const g = HEX_FILL[groupOf(d.k)], lines = hexLines(HEX_NAME[d.k] ?? d.label);
        const left = x0 + c * (hw + gap) + (r % 2 ? (hw + gap) / 2 : 0), top = r * step;
        return (
          <Pressable key={d.k} accessibilityRole="button" accessibilityLabel={`${d.label}. ${d.desc}`} onPress={() => onOpen(d)} ref={((el: any) => el?.setAttribute?.('title', `${d.label}: ${d.desc}`)) as any}
            style={((st: any) => ({ position: 'absolute', left, top, width: hw, height: hh, alignItems: 'center', justifyContent: 'center', clipPath: HEX_CLIP, backgroundImage: `linear-gradient(135deg, ${g[0]}, ${g[1]})`, transform: [{ scale: st.hovered ? 1.07 : 1 }], filter: st.hovered ? 'brightness(1.1)' : undefined, zIndex: st.hovered ? 2 : 1, cursor: 'pointer' })) as any}>
            <Text style={{ color: g[2], fontSize: Math.max(13, Math.round(19 * sc)), fontWeight: '800', letterSpacing: 0.3 }}>{HEX_CODE[d.k] ?? d.k.toUpperCase()}</Text>
            {lines.map((l, i) => <Text key={i} style={{ color: g[2], fontSize: Math.max(10, Math.round(11.5 * sc)), lineHeight: Math.max(12, Math.round(13 * sc)), textAlign: 'center', marginTop: i ? 0 : 2 }}>{l}</Text>)}
          </Pressable>
        );
      }))}
    </View>
  );
}

function Methods({ w, onOpenMethod, go }: { w: number; onOpenMethod: Props['onOpenMethod']; go: (t: number, e?: string) => void }) {
  const P = usePal();
  const [mq, setMq] = useState('');
  const t = mq.trim().toLowerCase(), head = w >= 760;
  const match = (d: MDef) => !t || (d.label + ' ' + d.desc + ' ' + (TAG[d.k] ?? '')).toLowerCase().includes(t);
  const total = MDEFS.filter(match).length;
  return (
    <Panel style={{ padding: 24, gap: 20 }}>
      <View style={{ flexDirection: head ? 'row' : 'column', alignItems: head ? 'center' : 'stretch', gap: 14 }}>
        <View style={{ flex: 1 }}><SectionHead icon="git-network" title="Analysis Methods" sub="Professional analysis methods in one place. Pick the approach that fits your trading style." /></View>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, height: 44, width: head ? 320 : '100%', paddingHorizontal: 14, borderRadius: 6, borderWidth: 1, borderColor: P.border, backgroundColor: P.dark ? P.th.panel2 : '#FFFFFF' } as any}>
          <Icon name="search" size={17} color={P.blue} />
          <TextInput value={mq} onChangeText={setMq} placeholder="Search analysis methods..." placeholderTextColor={P.body} style={{ flex: 1, color: P.head, fontSize: 13.5, outlineStyle: 'none' } as any} />
          {!!mq && <Pressable onPress={() => setMq('')} hitSlop={8}><Icon name="close-circle" size={17} color={P.body} /></Pressable>}
        </View>
      </View>
      <Honeycomb items={ROWS.flatMap((r) => r.keys.map((k) => mdef(k))).filter((d): d is MDef => !!d && match(d))} onOpen={onOpenMethod} />
      {total > 0 && (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'center', gap: 18 }}>
          {ROWS.map((r, ri) => (
            <View key={r.title} style={{ flexDirection: 'row', alignItems: 'center', gap: 7 }}>
              <View style={{ width: 11, height: 11, borderRadius: 3, transform: [{ rotate: '45deg' }], backgroundColor: HEX_FILL[ri][0] }} />
              <Text style={{ color: P.body, fontSize: 12, fontWeight: '600' }}>{r.title}</Text>
            </View>
          ))}
        </View>
      )}
      {!t && (
        <Pressable onPress={() => go(14)} accessibilityRole="button" style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
          <Icon name="school" size={15} color={P.blue} />
          <Text style={{ color: P.body, fontSize: 12.5 }}>New to these methods?</Text>
          <Text style={{ color: P.blue, fontSize: 12.5, fontWeight: '700' }}>Explore the Learning Center</Text>
          <Icon name="arrow-forward" size={12} color={P.blue} />
        </Pressable>
      )}
      {t.length > 0 && total === 0 && <Text style={{ color: P.body, fontSize: 13 }}>No method matches “{mq}”.</Text>}
    </Panel>
  );
}

// ---------- 3. market watchlist
function Watchlist({ onPair, go }: { onPair: (id: string) => void; go: (t: number, e?: string) => void }) {
  const P = usePal(), th = P.th, { quotes, db } = useFeed(true);
  const [tab, setTab] = useState('All'), [q, setQ] = useState('');
  const term = q.trim().toLowerCase();
  const rows = useMemo(() => {
    const ok = (id: string) => !isBad(id) && SYMBOLS.some((s) => s.id === id);
    if (term) return SYMBOLS.filter((s) => !isBad(s.id) && (s.name + ' ' + s.id).toLowerCase().includes(term)).slice(0, 6);
    if (tab === 'All') return [...new Set([...db.favs, ...DEFAULT_LIST])].filter(ok).map(symOf).slice(0, 6);
    const g = tab.toLowerCase(), all = SYMBOLS.filter((s) => !isBad(s.id) && groupKey(s.id, s.cat) === g);
    return [...all.filter((s) => quotes[s.id]), ...all.filter((s) => !quotes[s.id])].slice(0, 6);
  }, [tab, term, db.favs.join(','), Object.keys(quotes).length]);
  const key = rows.map((r) => r.id).join(',');
  useEffect(() => { setWatch('an-list', rows.map((r) => r.id)); return () => setWatch('an-list', []); }, [key]);
  const colH = (t: string, extra?: any) => <Text style={{ color: P.body, fontSize: 11.5, fontWeight: '600', ...extra }}>{t}</Text>;
  return (
    <Panel style={{ flex: 1.15, minWidth: 'min(320px, 100%)' as any, padding: 22, gap: 14 }}>
      <SectionHead icon="trending-up" title="Market Watchlist" right="View All Markets" onRight={() => go(2)} />
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, height: 42, paddingHorizontal: 14, borderRadius: 6, borderWidth: 1, borderColor: P.border, backgroundColor: P.dark ? th.panel2 : '#FAFBFE' }}>
        <Icon name="search" size={16} color={P.body} />
        <TextInput value={q} onChangeText={setQ} placeholder="Search pair, symbol or asset..." placeholderTextColor={P.body} style={{ flex: 1, color: P.head, fontSize: 13, outlineStyle: 'none' } as any} />
      </View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {WL_TABS.map((k) => (
          <Pressable key={k} onPress={() => { setTab(k); setQ(''); }} style={((s: any) => ({ minWidth: 60, paddingHorizontal: 14, height: 30, borderRadius: 6, alignItems: 'center', justifyContent: 'center', cursor: 'pointer', borderWidth: 1, borderColor: tab === k && !term ? P.blue + '88' : P.border, backgroundColor: tab === k && !term ? P.soft : s.hovered ? P.alt : P.card })) as any}>
            <Text style={{ color: tab === k && !term ? P.blue : P.body, fontSize: 12.5, fontWeight: tab === k && !term ? '700' : '500' }}>{k}</Text>
          </Pressable>
        ))}
      </View>
      <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 8, paddingBottom: 6, borderBottomWidth: 1, borderBottomColor: P.border }}>
        <View style={{ flex: 2.2 }}>{colH('Symbol')}</View><View style={{ flex: 1.1 }}>{colH('Last Price')}</View><View style={{ flex: 1.1 }}>{colH('Change')}</View><View style={{ flex: 1.4 }} />
      </View>
      {rows.length === 0 && <Text style={{ color: P.body, fontSize: 13, padding: 12 }}>No pairs match.</Text>}
      {rows.map((s) => {
        const qt = quotes[s.id], c = chg(s.id), col = c >= 0 ? th.buy : th.sell, abs = qt ? qt.price - qt.open : 0;
        return (
          <Pressable key={s.id} onPress={() => onPair(s.id)} style={((st: any) => ({ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 8, paddingVertical: 9, borderRadius: 6, cursor: 'pointer', backgroundColor: st.hovered ? P.alt : 'transparent' })) as any}>
            <View style={{ flex: 2.2, flexDirection: 'row', alignItems: 'center', gap: 10, minWidth: 0 }}>
              <Coin s={s} size={34} />
              <View style={{ flex: 1, minWidth: 0 }}>
                <Text style={{ color: P.head, fontSize: 13.5, fontWeight: '700' }} numberOfLines={1}>{s.name}</Text>
                <Text style={{ color: P.body, fontSize: 11 }} numberOfLines={1}>{s.sub ?? s.id.replace(/^(frx|cry)/, '')}</Text>
              </View>
            </View>
            <Text style={{ flex: 1.1, color: P.head, fontSize: 13.5, fontWeight: '700', fontVariant: ['tabular-nums'] }}>{qt ? qt.price.toFixed(qt.dec) : '—'}</Text>
            <View style={{ flex: 1.1 }}>
              {qt ? <>
                <Text style={{ color: col, fontSize: 12.5, fontWeight: '700', fontVariant: ['tabular-nums'] }}>{`${abs >= 0 ? '+' : '−'}${Math.abs(abs).toFixed(qt.dec)}`}</Text>
                <Text style={{ color: col, fontSize: 11.5, fontWeight: '600' }}>{`(${c >= 0 ? '+' : '−'}${Math.abs(c).toFixed(2)}%)`}</Text>
              </> : <Text style={{ color: P.body }}>—</Text>}
            </View>
            <View style={{ flex: 1.4, alignItems: 'flex-end' }}><Spark pts={qt?.pts ?? []} color={col} w={110} h={30} /></View>
          </Pressable>
        );
      })}
    </Panel>
  );
}

// ---------- 4. forex sessions
export function Sessions({ go, style }: { go: (t: number) => void; style?: any }) {
  const P = usePal(), th = P.th;
  const [now, setNow] = useState(new Date());
  useEffect(() => { const i = setInterval(() => setNow(new Date()), 30000); return () => clearInterval(i); }, []);
  const closed = fxWeekendClosed(now), h = now.getUTCHours(), tzo = -now.getTimezoneOffset() / 60;
  const hh = (x: number) => String((((x + tzo) % 24) + 24) % 24).padStart(2, '0') + ':00';
  const gmt = `GMT${tzo >= 0 ? '+' : '−'}${Math.abs(tzo)}`;
  return (
    <Panel style={{ flex: 1, minWidth: 'min(300px, 100%)' as any, padding: 22, gap: 12, ...style }}>
      <SectionHead icon="globe-outline" title="Forex Sessions" right="View All" onRight={() => go(13)} />
      {SESSIONS.map((s, i) => {
        const on = !closed && sessionOpen(h, s.s, s.e), tone = on ? th.buy : closed ? P.body : P.blue;
        return (
          <Pressable key={s.n} onPress={() => go(13)} style={((st: any) => ({ flexDirection: 'row', alignItems: 'center', gap: 14, padding: 14, borderRadius: 6, borderWidth: 1, borderColor: P.border, cursor: 'pointer', backgroundColor: st.hovered ? P.alt : P.card })) as any}>
            <View style={{ width: 50, height: 50, borderRadius: 25, backgroundColor: S_COL[i] + '1F', alignItems: 'center', justifyContent: 'center' }}><Text style={{ color: S_COL[i], fontSize: 13, fontWeight: '800' }}>{S_ABBR[i]}</Text></View>
            <View style={{ flex: 1, minWidth: 0 }}>
              <Text style={{ color: P.head, fontSize: 14.5, fontWeight: '700' }}>{s.n}</Text>
              <Text style={{ color: P.body, fontSize: 11.5 }}>{hh(s.s)} - {hh(s.e)} ({gmt})</Text>
              <Text style={{ color: P.body, fontSize: 11.5, marginTop: 2 }} numberOfLines={1}>{S_TEXT[i]}</Text>
            </View>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 10, height: 24, borderRadius: 6, backgroundColor: tone + '1F' }}>
              <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: tone }} />
              <Text style={{ color: tone, fontSize: 12, fontWeight: '700' }}>{on ? 'Active' : closed ? 'Closed' : 'Upcoming'}</Text>
            </View>
            <Icon name="chevron-forward" size={15} color={P.body} />
          </Pressable>
        );
      })}
      <Text style={{ color: P.body, fontSize: 11 }}>Times are in your local time, no daylight-saving adjustment. Forex closes for the weekend.</Text>
    </Panel>
  );
}

// ---------- 5. latest market analysis
function Latest({ w, openAll }: { w: number; openAll: () => void }) {
  const P = usePal();
  const [tf, setTf] = useState('3600');
  const s = useSetup('frxXAUUSD', tf, 'an-gold');
  const row = w >= 980;
  return (
    <Panel style={{ padding: 22, gap: 16 }}>
      <SectionHead icon="bar-chart" title="Latest Market Analysis" sub="In-depth analysis, key levels and actionable trade ideas from our expert tools." right="View All Analysis" onRight={openAll} />
      <View style={{ flexDirection: row ? 'row' : 'column', gap: 18, alignItems: 'stretch' }}>
        <View style={{ flex: row ? 1 : undefined, width: row ? undefined : '100%', minWidth: 0, gap: 10, padding: 14, borderRadius: 6, borderWidth: 1, borderColor: P.border, backgroundColor: P.card }}>
          <ChartHeader s={s} sub="Gold / US Dollar" />
          <TfTabs tf={tf} set={setTf} />
          <FillChart s={s} tf={tf} min={300} />
        </View>
        <View style={{ width: row ? 300 : '100%', gap: 16 }}><SentimentCard s={s} fill /><LevelsCard s={s} fill /></View>
      </View>
    </Panel>
  );
}



function Hero({ w }: { w: number }) {
  return (
    <View style={{ width: '100%', maxWidth: 1280, alignSelf: 'center', paddingHorizontal: 32, paddingTop: 24 }}>
      <HeroBanner fx="analysis" icon="analytics" title="Trading Analysis" subtitle="Get in-depth market analysis, real-time insights and professional trading tools to make better decisions."
        features={[{ icon: 'stats-chart', title: 'Live Market Data', sub: 'Real-time price & charts' }, { icon: 'git-network', title: 'Technical Analysis', sub: 'Indicators & patterns' }, { icon: 'pulse', title: 'Market Sentiment', sub: 'Bullish / Bearish' }, { icon: 'shield-checkmark', title: 'Risk Management', sub: 'Plan & protect' }]} />
    </View>
  );
}

// ---------- market overview (your own trading numbers) + quick access
function Overview({ w, onOpenMethod, go }: { w: number; onOpenMethod: Props['onOpenMethod']; go: (t: number, e?: string) => void }) {
  const P = usePal(), th = P.th, { journal, positions } = useApp() as any;
  const j: any[] = journal ?? [], n = j.length, wins = j.filter((x) => x.pnl > 0).length, rate = n ? Math.round((wins / n) * 100) : 0;
  const total = j.reduce((a, x) => a + x.pnl, 0), d0 = new Date(); d0.setHours(0, 0, 0, 0);
  const today = j.filter((x) => x.date >= d0.getTime()).reduce((a, x) => a + x.pnl, 0);
  const rs = j.filter((x) => typeof x.r === 'number'), avgR = rs.length ? rs.reduce((a, x) => a + x.r, 0) / rs.length : 0;
  const run = (positions ?? []).length;
  const money = (v: number) => `${v >= 0 ? '+' : '−'}$${Math.abs(v).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  const col = (v: number) => (v > 0 ? th.buy : v < 0 ? th.sell : P.head);
  const stat = (icon: string, tint: string, label: string, value: string, sub: string, vc?: string) => (
    <View key={label} style={{ flexGrow: 1, flexBasis: 150, minWidth: 140, padding: 16, gap: 6, borderRadius: 6, borderWidth: 1, borderColor: P.border, backgroundColor: P.card }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}><Icon name={icon} size={15} color={tint} /><Text style={{ color: P.body, fontSize: 11.5, fontWeight: '600' }}>{label}</Text></View>
      <Text style={{ color: vc ?? P.head, fontSize: 24, fontWeight: '800', letterSpacing: -0.5 }}>{value}</Text>
      <Text style={{ color: P.body, fontSize: 11.5 }}>{sub}</Text>
    </View>
  );
  const quick = (icon: string, color: string, label: string, onPress: () => void) => (
    <Pressable key={label} onPress={onPress} style={((s: any) => ({ flexBasis: '47%', flexGrow: 1, flexDirection: 'row', alignItems: 'center', gap: 10, padding: 12, borderRadius: 6, borderWidth: 1, borderColor: s.hovered ? P.blue + '66' : P.border, backgroundColor: s.hovered ? P.soft : P.alt, cursor: 'pointer' })) as any}>
      <View style={{ width: 34, height: 34, borderRadius: 6, backgroundColor: color, alignItems: 'center', justifyContent: 'center' }}><Icon name={icon} size={17} color="#FFFFFF" /></View>
      <Text style={{ color: P.head, fontSize: 12.5, fontWeight: '700', flex: 1 }} numberOfLines={2}>{label}</Text>
    </Pressable>
  );
  const two = w >= 1050;
  return (
    <Panel style={{ padding: 22, gap: 16 }}>
      <SectionHead icon="stats-chart" title="Market Overview" sub="Your trading snapshot and key performance indicators." />
      <View style={{ flexDirection: two ? 'row' : 'column', gap: 18 }}>
        <View style={{ flex: 1, flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
          {stat('wallet', th.buy, 'Total P&L', n ? money(total) : '$0.00', `${n} closed trades`, n ? col(total) : undefined)}
          {stat('calendar', th.buy, 'Today’s P&L', money(today), 'Since midnight', col(today))}
          {stat('trophy', '#3B5B93', 'Win Rate', `${rate}%`, `${wins}W / ${n - wins}L`)}
          {stat('pulse', P.blue, 'Running Trades', String(run), run ? 'Active' : 'None open')}
          {stat('checkmark-done', P.blue, 'Closed Trades', String(n), 'Completed')}
          {stat('speedometer', '#3B5B93', 'Average R:R', rs.length ? `1:${Math.abs(avgR).toFixed(1)}` : '—', 'Your average')}
        </View>
        <View style={{ width: two ? 300 : '100%', gap: 12, padding: 16, borderRadius: 6, borderWidth: 1, borderColor: P.border, backgroundColor: P.card }}>
          <Text style={{ color: P.head, fontSize: 14, fontWeight: '800' }}>Quick Access</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
            {quick('add-circle', '#3B5B93', 'New Analysis', () => onOpenMethod(mdef('all')!))}
            {quick('search', '#3B5B93', 'Scanner', () => onOpenMethod(mdef('scanner')!))}
            {quick('bar-chart', '#3B5B93', 'Chart', () => go(2))}
            {quick('clipboard', '#3B5B93', 'Trade Plan', () => onOpenMethod(mdef('planner')!))}
          </View>
        </View>
      </View>
    </Panel>
  );
}

// ---------- live market signals strip (live price and day momentum)
function Signals({ onPair, go }: { onPair: (id: string) => void; go: (t: number, e?: string) => void }) {
  const P = usePal(), th = P.th, { quotes, db } = useFeed(true);
  const [tab, setTab] = useState('All');
  const rows = useMemo(() => {
    if (tab === 'All') return [...new Set([...DEFAULT_LIST, ...db.favs])].filter((id) => !isBad(id) && SYMBOLS.some((s) => s.id === id)).map(symOf).slice(0, 6);
    const g = tab.toLowerCase(), all = SYMBOLS.filter((s) => !isBad(s.id) && groupKey(s.id, s.cat) === g);
    return [...all.filter((s) => quotes[s.id]), ...all.filter((s) => !quotes[s.id])].slice(0, 6);
  }, [tab, db.favs.join(','), Object.keys(quotes).length]);
  const key = rows.map((r) => r.id).join(',');
  useEffect(() => { setWatch('an-sig', rows.map((r) => r.id)); return () => setWatch('an-sig', []); }, [key]);
  return (
    <Panel style={{ padding: 22, gap: 14 }}>
      <SectionHead icon="pulse" title="Live Market Signals" sub="Live prices with today’s momentum. Open a pair to see its full analysis." right="View All Markets" onRight={() => go(2)} />
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {WL_TABS.map((k) => (
          <Pressable key={k} onPress={() => setTab(k)} style={((s: any) => ({ minWidth: 60, paddingHorizontal: 16, height: 32, borderRadius: 6, alignItems: 'center', justifyContent: 'center', cursor: 'pointer', borderWidth: 1, borderColor: tab === k ? P.blue : P.border, backgroundColor: tab === k ? P.blue : s.hovered ? P.alt : P.card })) as any}>
            <Text style={{ color: tab === k ? th.onAccent : P.body, fontSize: 12.5, fontWeight: '700' }}>{k}</Text>
          </Pressable>
        ))}
      </View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
        {rows.map((s) => {
          const qt = quotes[s.id], c = chg(s.id), up = c >= 0, col = up ? th.buy : th.sell;
          return (
            <Pressable key={s.id} onPress={() => onPair(s.id)} style={((st: any) => ({ flexGrow: 1, flexBasis: 170, minWidth: 170, padding: 14, gap: 8, borderRadius: 6, borderWidth: 1, borderColor: st.hovered ? P.blue + '66' : P.border, backgroundColor: st.hovered ? P.alt : P.card, cursor: 'pointer' })) as any}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 9 }}>
                <Coin s={s} size={30} />
                <View style={{ flex: 1, minWidth: 0 }}>
                  <Text style={{ color: P.head, fontSize: 13, fontWeight: '800' }} numberOfLines={1}>{s.name}</Text>
                  <Text style={{ color: P.body, fontSize: 10.5 }}>{qt ? qt.price.toFixed(qt.dec) : '—'}</Text>
                </View>
              </View>
              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                <View>
                  <View style={{ alignSelf: 'flex-start', paddingHorizontal: 8, height: 20, borderRadius: 6, justifyContent: 'center', backgroundColor: col + '1F' }}><Text style={{ color: col, fontSize: 10.5, fontWeight: '800' }}>{qt ? (up ? 'BULLISH' : 'BEARISH') : '—'}</Text></View>
                  <Text style={{ color: col, fontSize: 13, fontWeight: '800', marginTop: 4 }}>{qt ? `${up ? '+' : '−'}${Math.abs(c).toFixed(2)}%` : '—'}</Text>
                </View>
                <Spark pts={qt?.pts ?? []} color={col} w={70} h={28} />
              </View>
            </Pressable>
          );
        })}
      </View>
    </Panel>
  );
}

export default function AnalysisHome({ cfg, setC, probs, onOpenMethod, onPair, top }: Props) {
  const P = usePal(), go = useGo();
  const w = useRealWindow().width, bgOn = cfg.auto && cfg.alarm;
  const [hideNote, setHideNote] = useState(false);
  const two = w >= 1000;
  return (
    <ScrollView style={{ flex: 1, backgroundColor: P.alt }} contentContainerStyle={{ flexGrow: 1 }} showsVerticalScrollIndicator={false}>
      <Hero w={w} />
      <View style={{ width: '100%', maxWidth: 1280, alignSelf: 'center', paddingHorizontal: 32, paddingTop: 24, paddingBottom: 30, gap: 22 }}>
        {top}
        {!hideNote && (
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10, paddingHorizontal: 16, borderRadius: 6, borderWidth: 1, borderColor: P.blue + '33', backgroundColor: P.soft }}>
            <Icon name={bgOn ? 'notifications' : 'notifications-outline'} size={18} color={P.blue} />
            <Text style={{ flex: 1, color: P.head, fontSize: 13.5 }}>{bgOn ? 'Stay informed! Smart alerts are on: setups, news and level breaks reach you as they happen.' : 'Stay informed! Turn on Smart Alerts to get trading opportunities and market news the moment they appear.'}</Text>
            {!bgOn && (
              <Pressable onPress={() => setC({ auto: true, alarm: true })} style={((s: any) => ({ height: 34, paddingHorizontal: 16, borderRadius: 6, justifyContent: 'center', backgroundColor: P.blue, cursor: 'pointer', opacity: s.hovered ? 0.9 : 1 })) as any}><Text style={{ color: P.th.onAccent, fontSize: 12.5, fontWeight: '700' }}>Turn on Alerts</Text></Pressable>
            )}
            <Pressable onPress={() => setHideNote(true)} hitSlop={8} style={{ cursor: 'pointer' } as any}><Icon name="close" size={18} color={P.body} /></Pressable>
          </View>
        )}
        <Overview w={w} onOpenMethod={onOpenMethod} go={go} />
        <Methods w={w} onOpenMethod={onOpenMethod} go={go} />
        <Signals onPair={onPair} go={go} />
        <Scanner w={w} cfg={cfg} setC={setC} probs={probs} />
        <View style={{ flexDirection: two ? 'row' : 'column', gap: 22, alignItems: 'stretch' }}>
          <Watchlist onPair={onPair} go={go} />
          <Sessions go={go} />
        </View>
        <Latest w={w} openAll={() => go(1, 'all')} />
        <View style={{ overflow: 'hidden', borderRadius: 6, flexDirection: w >= 760 ? 'row' : 'column', alignItems: w >= 760 ? 'center' : 'flex-start', gap: 16, padding: 20 }}>
          <LinearGradient colors={['#0F1E3D', '#3B5B93']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }} />
          <View style={{ width: 46, height: 46, borderRadius: 6, backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center' }}><Icon name="analytics" size={22} color="#1F5FFF" /></View>
          <View style={{ flex: 1 }}>
            <Text style={{ color: '#FFFFFF', fontSize: 16, fontWeight: '800' }}>Refine Your Setups. Trade Smarter.</Text>
            <Text style={{ color: '#DCE7FF', fontSize: 12.5, marginTop: 2 }}>Use your market insights to improve your strategy, reduce mistakes and grow consistently.</Text>
          </View>
          <Pressable onPress={() => onOpenMethod(mdef('all')!)} style={((s: any) => ({ flexDirection: 'row', alignItems: 'center', gap: 8, height: 42, paddingHorizontal: 20, borderRadius: 6, backgroundColor: '#FFFFFF', cursor: 'pointer', opacity: s.hovered ? 0.92 : 1 })) as any}>
            <Text style={{ color: '#1F5FFF', fontSize: 13.5, fontWeight: '800' }}>Open Analysis</Text><Icon name="arrow-forward" size={14} color="#1F5FFF" />
          </Pressable>
        </View>
      </View>
      <Footer w={w} go={go} />
    </ScrollView>
  );
}
