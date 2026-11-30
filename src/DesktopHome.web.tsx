import React, { useEffect, useMemo, useRef, useState } from 'react';
import { View, Text, Pressable, ScrollView, TextInput } from 'react-native';
import SignupMap from './SignupMap';
import Svg, { Path, Defs, LinearGradient as SvgGrad, Stop } from 'react-native-svg';
import { useApp } from './store';
import { Icon, HERO_BG } from './ui';
import { Coin, CandleChart } from './MarketWidgets';
import { useFeed, chg, symOf, SYMBOLS, watchCandles, toggleFav, setWatch, isBad, Candle, sourceLabel } from './markets';
import { analyzeAll } from './refine';
import { qualify } from './verdict';
import { useRealWindow, SITE_MAX } from './win';
import { Footer, useGo } from './SiteFooter';
export { Footer, useGo };
import { useDash, setDash, groupOf } from './dash';
import { glassWeb } from './sheet';
import HeroFx from './HeroFx';
import HomeHero from './HomeHero';

// The website's home page, designed like the "Fintech Analytics Homepage" mockup: hero with a live chart, market overview,
// multi-timeframe analysis, why-choose cards, call-to-action and footer. All numbers are live (same engine as the phone app).
const TFB: [string, string][] = [['60', '1m'], ['300', '5m'], ['900', '15m'], ['1800', '30m'], ['3600', '1h'], ['14400', '4h'], ['86400', '1D']];
const METALS = ['frxXAUUSD', 'frxXAGUSD', 'frxWTI', 'frxBRENT'];
const groupKey = (id: string, cat: string) => (cat === 'crypto' ? 'crypto' : cat === 'deriv' ? 'deriv' : METALS.includes(id) ? 'metals' : 'forex');
const LEAD: Record<string, string> = { forex: 'frxEURUSD', crypto: 'cryBTCUSD', metals: 'frxXAUUSD', deriv: 'R_100' };
// The pair each Market Overview card shows is the visitor's choice; it is kept in this browser.
const LEAD_KEY = 'home_lead_v1';
const loadLead = (): Record<string, string> => { try { return { ...LEAD, ...JSON.parse(localStorage.getItem(LEAD_KEY) || '{}') }; } catch { return { ...LEAD }; } };
const saveLead = (v: Record<string, string>) => { try { localStorage.setItem(LEAD_KEY, JSON.stringify(v)); } catch {} };

export function usePal() {
  const { th } = useApp();
  const d = th.dark;
  return {
    th, dark: d,
    bg: 'transparent', section: 'transparent', alt: th.panel2, // pages sit on the frosted sheet (src/sheet.ts) over the animated backdrop
    card: th.panel, border: th.line,
    head: th.text, body: th.dim,
    blue: th.accent, brass: th.accent2, soft: th.accent + (d ? '26' : '14'),
    shadow: d ? '#000000' : '#0B1B3F',
    onBack: th.text, onBackDim: th.dim, onBackAccent: th.accent, onBackLine: th.line, // text that sits directly on the flat page background follows the theme
  };
}

// ---------- live setup for one pair + timeframe (candles, analysis, sentiment, key levels)
export function useSetup(symId: string, tf: string, key: string) {
  const { quotes } = useFeed(true);
  const [data, setData] = useState<Candle[]>([]);
  const [err, setErr] = useState(''), [src, setSrc] = useState('');
  useEffect(() => { setWatch(key, [symId]); return () => setWatch(key, []); }, [symId]);
  useEffect(() => { setData([]); setErr(''); setSrc(''); return watchCandles(symId, Number(tf), (c) => { setErr(''); setData(c); }, setErr, setSrc); }, [symId, tf]);
  const sym = symOf(symId), quote = quotes[symId], dec = quote?.dec ?? 4;
  const land = useMemo(() => (data.length > 40 ? analyzeAll(data, new Date()) : null), [data]);
  const qual = useMemo(() => (land ? qualify(land, { id: sym.id, cat: sym.cat, now: new Date(), c: data }) : null), [land, data, symId]);
  const cb = land?.combo;
  const bull = cb ? (cb.side === 'buy' ? cb.score : 100 - cb.score) : (() => { const v = land?.votes ?? [], b = v.filter((x) => x.side === 'buy').length, s = v.filter((x) => x.side === 'sell').length; return b + s ? Math.round((b / (b + s)) * 100) : 50; })();
  const structure = !land ? 'Reading the market…' : land.ict.trend === 'bullish' ? 'Higher highs / higher lows' : land.ict.trend === 'bearish' ? 'Lower highs / lower lows' : 'Range-bound';
  return { sym, quote, dec, data, err, src, land, qual, cb, bull, structure, ready: !!land };
}
type Setup = ReturnType<typeof useSetup>;

// ---------- small building blocks
export function Panel({ children, style }: { children: React.ReactNode; style?: any }) {
  const P = usePal();
  // Glass panel: frosted blur, a hairline edge, a soft lift and a thin blue strip along the top edge.
  return <View style={[{ backgroundColor: P.card, borderRadius: 6, borderWidth: 1, borderColor: P.border, boxShadow: P.dark ? '0 18px 40px -22px rgba(0,0,0,0.7), inset 0 1px 0 rgba(255,255,255,0.12)' : '0 18px 40px -22px rgba(11,27,63,0.35), inset 0 1px 0 rgba(255,255,255,0.9)', backgroundImage: 'linear-gradient(90deg,#3B82F6,#2563EB)', backgroundSize: '100% 3px', backgroundRepeat: 'no-repeat', ...glassWeb } as any, style]}>{children}</View>;
}
export const Pill = ({ text, tone }: { text: string; tone?: string }) => {
  const P = usePal(), c = tone ?? P.brass;
  return <View style={{ alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 10 }}><View style={{ width: 22, height: 2, backgroundColor: c }} /><Text style={{ color: c, fontSize: 11, fontWeight: '700', letterSpacing: 1.6 }}>{text.toUpperCase()}</Text></View>;
};
export function Btn({ label, onPress, ghost, arrow = true }: { label: string; onPress: () => void; ghost?: boolean; arrow?: boolean }) {
  const P = usePal();
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={((s: any) => ({ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, height: 44, paddingHorizontal: 22, borderRadius: 6, cursor: 'pointer', borderWidth: 1, borderColor: ghost ? P.border : P.blue, backgroundColor: ghost ? (s.hovered ? P.alt : 'transparent') : P.blue, opacity: !ghost && s.hovered ? 0.92 : 1 })) as any}>
      <Text style={{ color: ghost ? P.head : P.th.onAccent, fontSize: 14, fontWeight: '600' }}>{label}</Text>
      {arrow && <Icon name="arrow-forward" size={15} color={ghost ? P.head : P.th.onAccent} />}
    </Pressable>
  );
}
export function Spark({ pts, color, w = 130, h = 34 }: { pts: number[]; color: string; w?: number; h?: number }) {
  const a = pts.slice(-40);
  if (a.length < 2) return <View style={{ width: w, height: h }} />;
  const lo = Math.min(...a), hi = Math.max(...a), r = hi - lo || 1;
  const xy = a.map((v, i) => [(i / (a.length - 1)) * w, h - 3 - ((v - lo) / r) * (h - 8)]);
  const line = xy.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' ');
  return (
    <Svg width={w} height={h}>
      <Defs><SvgGrad id={'sp' + color.slice(1)} x1="0" y1="0" x2="0" y2="1"><Stop offset="0" stopColor={color} stopOpacity="0.18" /><Stop offset="1" stopColor={color} stopOpacity="0" /></SvgGrad></Defs>
      <Path d={`${line} L${w} ${h} L0 ${h} Z`} fill={`url(#sp${color.slice(1)})`} />
      <Path d={line} stroke={color} strokeWidth={1.6} fill="none" strokeLinejoin="round" strokeLinecap="round" />
    </Svg>
  );
}
function Gauge({ pct, color, track }: { pct: number; color: string; track: string }) {
  const len = Math.PI * 44, p = Math.max(0, Math.min(1, pct / 100));
  return (
    <Svg width={110} height={64} viewBox="0 0 110 64">
      <Path d="M 11 58 A 44 44 0 0 1 99 58" stroke={track} strokeWidth={9} fill="none" strokeLinecap="round" />
      <Path d="M 11 58 A 44 44 0 0 1 99 58" stroke={color} strokeWidth={9} fill="none" strokeLinecap="round" strokeDasharray={`${len * p} ${len}`} />
    </Svg>
  );
}
export function SentimentCard({ s, fill }: { s: Setup; fill?: boolean }) {
  const P = usePal(), th = P.th;
  const senti = s.bull >= 60 ? { l: 'Bullish', c: th.buy } : s.bull <= 40 ? { l: 'Bearish', c: th.sell } : { l: 'Neutral', c: th.gold };
  return (
    <Panel style={{ padding: 16, gap: 6, ...(fill ? { flexGrow: 1, justifyContent: 'center' } : null) }}>
      <Text style={{ color: P.head, fontSize: 13.5, fontWeight: '700' }}>Market Sentiment</Text>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
        <View style={{ width: 110, height: 64, alignItems: 'center' }}>
          <Gauge pct={s.bull} color={senti.c} track={P.dark ? th.panel2 : '#EEF2F8'} />
          <Text style={{ position: 'absolute', bottom: 0, color: P.head, fontSize: 20, fontWeight: '800' }}>{s.ready ? `${Math.round(s.bull)}%` : '—'}</Text>
        </View>
        <View style={{ flex: 1, minWidth: 60 }}>
          <Text style={{ color: senti.c, fontSize: 15, fontWeight: '800' }}>{s.ready ? senti.l : 'Loading'}</Text>
          <Text style={{ color: P.body, fontSize: 10.5, lineHeight: 14 }}>Share of methods point up</Text>
        </View>
      </View>
    </Panel>
  );
}
export function LevelsCard({ s, fill }: { s: Setup; fill?: boolean }) {
  const P = usePal(), th = P.th, cb = s.cb, fx = (v?: number) => (v == null ? '—' : v.toFixed(s.dec));
  const row = (label: string, v?: number, color?: string) => (
    <View key={label} style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 5 }}>
      <Text style={{ color: color ?? P.body, fontSize: 13, fontWeight: color ? '600' : '500' }}>{label}</Text>
      <Text style={{ color: color ?? P.head, fontSize: 13, fontWeight: '700', fontVariant: ['tabular-nums'] }}>{fx(v)}</Text>
    </View>
  );
  return (
    <Panel style={{ padding: 16, ...(fill ? { flexGrow: 1 } : null) }}>
      <Text style={{ color: P.head, fontSize: 13.5, fontWeight: '700', marginBottom: 4 }}>Key Levels</Text>
      <View style={{ flexGrow: 1, justifyContent: 'space-evenly' }}>
        {row('Entry', cb?.entry)}{row('Stop Loss', cb?.sl, th.sell)}{row('TP1', cb?.tps[0])}{row('TP2', cb?.tps[1])}{row('TP3', cb?.tps[2])}
      </View>
    </Panel>
  );
}
function chartLevels(s: Setup) {
  const th = usePalTheme(), cb = s.cb;
  if (!cb) return [];
  return [{ label: 'Entry', price: cb.entry, color: th.accent }, { label: 'SL', price: cb.sl, color: th.sell }, ...cb.tps.map((p: number, i: number) => ({ label: `TP${i + 1}`, price: p, color: th.buy }))];
}
const usePalTheme = () => useApp().th;

export function TfTabs({ tf, set }: { tf: string; set: (k: string) => void }) {
  const P = usePal();
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 2 }}>
      {TFB.map(([k, l]) => (
        <Pressable key={k} onPress={() => set(k)} style={((st: any) => ({ paddingHorizontal: 11, height: 28, borderRadius: 6, alignItems: 'center', justifyContent: 'center', cursor: 'pointer', backgroundColor: tf === k ? P.soft : st.hovered ? P.alt : 'transparent', borderWidth: 1, borderColor: tf === k ? P.blue + '66' : 'transparent' })) as any}>
          <Text style={{ color: tf === k ? P.blue : P.head, fontSize: 12.5, fontWeight: tf === k ? '800' : '600' }}>{l}</Text>
        </Pressable>
      ))}
    </View>
  );
}
const PAIR_CATS: [string, string][] = [['all', 'All'], ['forex', 'Forex'], ['crypto', 'Crypto'], ['metals', 'Metals'], ['deriv', 'Deriv']];
// Chart title row. Pass `onPick` and the pair name becomes a button that opens a searchable list of every symbol (grouped by market),
// so the visitor can change the pair right on the chart. Without `onPick` it is the plain title it always was.
export function ChartHeader({ s, sub, price, onPick }: { s: Setup; sub?: string; price?: boolean; onPick?: (id: string) => void }) {
  const P = usePal(), th = P.th, { db } = useFeed(true);
  const c = chg(s.sym.id), fav = db.favs.includes(s.sym.id);
  const [open, setOpen] = useState(false), [q, setQ] = useState(''), [cat, setCat] = useState('all');
  const box = useRef<any>(null);
  const close = () => { setOpen(false); setQ(''); };
  useEffect(() => {
    if (!open) return;
    const away = (e: any) => { const n = box.current as any; if (n && typeof n.contains === 'function' && e.target && !n.contains(e.target)) close(); };
    const key = (e: any) => { if (e.key === 'Escape') close(); };
    document.addEventListener('mousedown', away); document.addEventListener('keydown', key);
    return () => { document.removeEventListener('mousedown', away); document.removeEventListener('keydown', key); };
  }, [open]);
  const term = q.trim().toLowerCase();
  const opts = open ? SYMBOLS.filter((x) => !isBad(x.id) && (cat === 'all' || groupKey(x.id, x.cat) === cat) && (!term || x.name.toLowerCase().includes(term) || x.id.toLowerCase().includes(term)))
    .sort((a, b) => Number(db.favs.includes(b.id)) - Number(db.favs.includes(a.id))).slice(0, 150) : [];
  const title = (
    <>
      <Coin s={s.sym} size={36} />
      <View style={{ flexShrink: 1, minWidth: 0 }}>
        <Text style={{ color: P.head, fontSize: 14.5, fontWeight: '700' }} numberOfLines={1}>{s.sym.name}</Text>
        {!!sub && <Text style={{ color: P.body, fontSize: 11.5 }} numberOfLines={1}>{sub}</Text>}
      </View>
    </>
  );
  return (
    <View ref={box} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, position: 'relative', zIndex: open ? 90 : 2 } as any}>
      {onPick ? (
        <Pressable accessibilityRole="button" accessibilityLabel="Change pair" onPress={() => (open ? close() : setOpen(true))}
          style={((st: any) => ({ flexDirection: 'row', alignItems: 'center', gap: 10, flexShrink: 1, minWidth: 0, paddingVertical: 4, paddingLeft: 4, paddingRight: 10, marginLeft: -4, borderRadius: 6, borderWidth: 1, borderColor: open || st.hovered ? P.blue + '88' : 'transparent', backgroundColor: open || st.hovered ? P.soft : 'transparent', cursor: 'pointer' })) as any}>
          {title}
          <Icon name={open ? 'chevron-up' : 'chevron-down'} size={16} color={P.blue} />
        </Pressable>
      ) : <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, flexShrink: 1, minWidth: 0 }}>{title}</View>}
      <View style={{ flex: 1 }} />
      {price && !!s.quote && <Text style={{ color: c >= 0 ? th.buy : th.sell, fontSize: 12.5, fontWeight: '700' }}>{`${c >= 0 ? '+' : '−'}${Math.abs(c).toFixed(2)}%`}</Text>}
      <Pressable onPress={() => toggleFav(s.sym.id)} hitSlop={8} style={{ cursor: 'pointer' } as any}><Icon name={fav ? 'star' : 'star-outline'} size={19} color={fav ? th.gold : P.body} /></Pressable>
      {open && !!onPick && (
        <View style={{ position: 'absolute', top: 48, left: 0, width: 330, maxWidth: '100%', padding: 8, gap: 8, borderRadius: 6, borderWidth: 1, borderColor: P.border, backgroundColor: P.dark ? '#121826' : '#FFFFFF', zIndex: 100, boxShadow: '0 24px 50px -18px rgba(0,0,0,0.75)' } as any}>
          <TextInput value={q} onChangeText={setQ} placeholder="Search pair, coin or index…" placeholderTextColor={P.body + 'AA'} autoFocus
            style={{ height: 38, paddingHorizontal: 12, borderRadius: 6, borderWidth: 1, borderColor: P.border, color: P.head, fontSize: 13.5, outlineStyle: 'none' } as any} />
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
            {PAIR_CATS.map(([k, l]) => (
              <Pressable key={k} onPress={() => setCat(k)} style={{ paddingHorizontal: 11, height: 26, borderRadius: 6, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: cat === k ? P.blue : P.border, backgroundColor: cat === k ? P.soft : 'transparent', cursor: 'pointer' } as any}>
                <Text style={{ color: cat === k ? P.blue : P.head, fontSize: 12, fontWeight: '700' }}>{l}</Text>
              </Pressable>
            ))}
          </View>
          <ScrollView style={{ maxHeight: 260 }} nestedScrollEnabled showsVerticalScrollIndicator={false}>
            {opts.map((x) => (
              <Pressable key={x.id} onPress={() => { onPick(x.id); close(); }} style={((st: any) => ({ flexDirection: 'row', alignItems: 'center', gap: 10, height: 36, paddingHorizontal: 8, borderRadius: 6, cursor: 'pointer', backgroundColor: x.id === s.sym.id ? P.soft : st.hovered ? P.alt : 'transparent' })) as any}>
                <Coin s={x} size={22} />
                <Text numberOfLines={1} style={{ flex: 1, color: P.head, fontSize: 13, fontWeight: '600' }}>{x.name}</Text>
                {db.favs.includes(x.id) && <Icon name="star" size={13} color={th.gold} />}
                {x.id === s.sym.id && <Icon name="checkmark" size={15} color={P.blue} />}
              </Pressable>
            ))}
            {!opts.length && <Text style={{ color: P.body, fontSize: 12.5, padding: 10 }}>No pair found</Text>}
          </ScrollView>
        </View>
      )}
    </View>
  );
}
export function ChartBody({ s, tf, width, height }: { s: Setup; tf: string; width: number; height: number }) {
  const P = usePal(), levels = chartLevels(s);
  if (width < 80) return <View style={{ height }} />;
  const label = sourceLabel(s.sym.id, s.src);
  return s.data.length > 2
    ? (
      <View style={{ width, height }}>
        <CandleChart data={s.data} width={width} dec={s.dec} height={height} gran={Number(tf)} levels={levels} />
        {!!label && <Text pointerEvents="none" style={{ position: 'absolute', left: 8, bottom: 4, color: P.body, fontSize: 10, opacity: 0.85 } as any}>{`Price source: ${label}`}</Text>}
      </View>
    )
    : <View style={{ height, alignItems: 'center', justifyContent: 'center' }}><Text style={{ color: P.body, fontSize: 13 }}>{s.err || 'Loading candles...'}</Text></View>;
}

// A chart that fills whatever height its row gives it (never less than `min`), so the chart box and the boxes beside it always end on the same line.
export function FillChart({ s, tf, min }: { s: Setup; tf: string; min: number }) {
  const [sz, setSz] = useState({ w: 0, h: min });
  return (
    <View onLayout={(e) => { const { width, height } = e.nativeEvent.layout, h = Math.max(min, Math.round(height)); setSz((o) => (Math.abs(o.w - width) < 1 && o.h === h ? o : { w: width, h })); }} style={{ flexGrow: 1, flexBasis: 0, minHeight: min, borderRadius: 6, overflow: 'hidden' }}>
      <ChartBody s={s} tf={tf} width={sz.w} height={sz.h} />
    </View>
  );
}

// ---------- sections
function Hero({ w, go }: { w: number; go: (t: number) => void }) {
  const P = usePal(), th = P.th, d = useDash();
  const s = useSetup(d.sym, d.tf, 'dash');
  const two = w >= 1020;
  const c = chg(s.sym.id);
  return (
    <View style={{ backgroundColor: P.bg }}>
      <View style={{ width: '100%', maxWidth: SITE_MAX, alignSelf: 'center', paddingHorizontal: w >= 700 ? 32 : 16, paddingTop: 24, paddingBottom: 40, gap: 24 }}>
        <HomeHero go={go} />
        <View style={{ flexDirection: two ? 'row' : 'column', gap: 20, alignItems: 'stretch' }}>
          <Panel style={{ flex: 1, minWidth: 0, width: two ? undefined : '100%', padding: 16, gap: 10 }}>
            <ChartHeader s={s} sub={d.tf === '60' ? '1 minute' : TFB.find((x) => x[0] === d.tf)?.[1]} onPick={(id) => setDash({ sym: id, market: groupOf(symOf(id).cat) })} />
            <TfTabs tf={d.tf} set={(k) => setDash({ tf: k })} />
            <FillChart s={s} tf={d.tf} min={280} />
            <Pressable onPress={() => go(1)} style={((st: any) => ({ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12, borderRadius: 6, borderWidth: 1, borderColor: P.border, cursor: 'pointer', backgroundColor: st.hovered ? P.alt : P.card })) as any}>
              <View style={{ width: 34, height: 34, borderRadius: 6, backgroundColor: P.soft, alignItems: 'center', justifyContent: 'center' }}><Icon name="analytics" size={17} color={P.blue} /></View>
              <View style={{ flex: 1 }}>
                <Text style={{ color: P.head, fontSize: 13, fontWeight: '600' }}>Analysis Summary</Text>
                <Text style={{ color: P.body, fontSize: 11.5 }} numberOfLines={1}>{s.structure}</Text>
              </View>
              <Icon name="chevron-forward" size={16} color={P.body} />
            </Pressable>
          </Panel>
          <View style={{ width: two ? 280 : '100%', gap: 16 }}>
            <Panel style={{ padding: 14, flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <Coin s={s.sym} size={34} />
              <View style={{ flex: 1, minWidth: 0 }}>
                <Text style={{ color: P.head, fontSize: 12.5, fontWeight: '600' }} numberOfLines={1}>{s.sym.name}</Text>
                <Text style={{ color: c >= 0 ? th.buy : th.sell, fontSize: 11, fontWeight: '600' }}>{`${c >= 0 ? '+' : '−'}${Math.abs(c).toFixed(2)}%`}</Text>
              </View>
              <Text style={{ color: P.head, fontSize: 15, fontWeight: '700', fontVariant: ['tabular-nums'] }}>{s.quote ? s.quote.price.toFixed(s.dec) : '—'}</Text>
            </Panel>
            <SentimentCard s={s} fill />
            <LevelsCard s={s} fill />
          </View>
        </View>
      </View>
    </View>
  );
}

function Overview({ w, go }: { w: number; go: (t: number, market?: string) => void }) {
  const P = usePal(), th = P.th, { quotes } = useFeed(true);
  const d = useDash();
  const s = useSetup(d.sym, d.tf, 'dash-ov'); // candles + methods: the Candles and Top-Down cards read the same analysis as the hero
  const groups = (['forex', 'crypto', 'metals', 'deriv'] as const).map((g) => {
    const list = SYMBOLS.filter((x) => groupKey(x.id, x.cat) === g && quotes[x.id]);
    const avg = list.length ? list.reduce((a, x) => a + chg(x.id), 0) / list.length : 0;
    return { g, n: list.length, green: list.filter((x) => chg(x.id) >= 0).length, avg, pts: (quotes[LEAD[g]] ?? (list[0] ? quotes[list[0].id] : undefined))?.pts ?? [] };
  });
  const [lead, setLeadState] = useState<Record<string, string>>(loadLead), [openG, setOpenG] = useState<string | null>(null), [pq, setPq] = useState('');
  const leadKey = Object.values(lead).join(',');
  useEffect(() => { setWatch('home-leads', Object.values(lead)); return () => setWatch('home-leads', []); }, [leadKey]);
  const pick = (g: string, id: string) => { const n = { ...lead, [g]: id }; setLeadState(n); saveLead(n); setOpenG(null); setPq(''); setDash({ sym: id, market: groupOf(symOf(id).cat) }); };
  const cdl = s.land?.votes.find((x) => x.method === 'CDL');
  const cdlSide = cdl?.side === 'buy' ? { l: 'Buy', c: th.buy } : cdl?.side === 'sell' ? { l: 'Sell', c: th.sell } : { l: 'Neutral', c: th.gold };
  const td = s.land?.ict.trend === 'bullish' ? { l: 'Bullish', c: th.buy } : s.land?.ict.trend === 'bearish' ? { l: 'Bearish', c: th.sell } : { l: 'Neutral', c: th.gold };
  const cardBase = (onPress: () => void, children: React.ReactNode, key: string, open = false) => (
    <Pressable key={key} onPress={onPress} style={((st: any) => ({ flexGrow: 1, flexBasis: w >= 1100 ? 170 : 230, minWidth: 170, padding: 16, gap: 8, borderRadius: 6, borderWidth: 1, borderColor: st.hovered ? P.blue + '66' : P.border, backgroundColor: P.card, cursor: 'pointer', zIndex: open ? 60 : 1, shadowColor: P.shadow, shadowOpacity: st.hovered ? 0.12 : 0.05, shadowRadius: 18, shadowOffset: { width: 0, height: 6 } })) as any}>{children}</Pressable>
  );
  const head = (icon: string, name: string) => (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
      <View style={{ width: 38, height: 38, borderRadius: 6, backgroundColor: P.soft, alignItems: 'center', justifyContent: 'center' }}><Icon name={icon} size={19} color={P.blue} /></View>
      <Text numberOfLines={1} style={{ color: P.head, fontSize: 15, fontWeight: '700', flexShrink: 1 }}>{name}</Text>
    </View>
  );
  const meta: Record<string, [string, string]> = { forex: ['cash', 'Forex'], crypto: ['logo-bitcoin', 'Crypto'], metals: ['layers', 'Metals'], deriv: ['flash', 'Deriv'] };
  return (
    <View style={{ backgroundColor: P.section, zIndex: openG ? 50 : 1 }}>{/* above the next section while a pair list is open */}
      <View style={{ width: '100%', maxWidth: SITE_MAX, alignSelf: 'center', paddingHorizontal: 32, paddingVertical: 44, gap: 24 }}>
        <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 16 }}>
          <View style={{ flex: 1, gap: 8 }}>
            <Pill text="Live Market Data" tone={P.onBackAccent} />
            <Text style={{ color: P.onBack, fontSize: 30, fontWeight: '700', letterSpacing: -0.8 }}>Market Overview</Text>
            <Text style={{ color: P.onBackDim, fontSize: 15, lineHeight: 22, maxWidth: 460 }}>Explore major markets at a glance. Track trends, compare assets and stay ahead with real-time data.</Text>
          </View>
          <Pressable onPress={() => go(2)} style={{ flexDirection: 'row', alignItems: 'center', gap: 6, cursor: 'pointer', paddingBottom: 6 } as any}>
            <Text style={{ color: P.onBack, fontSize: 13.5, fontWeight: '700' }}>View All Markets</Text><Icon name="arrow-forward" size={14} color={P.onBack} />
          </Pressable>
        </View>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 16 }}>
          {groups.map((g) => {
            const [icon, name] = meta[g.g], sid = lead[g.g], lq = quotes[sid], has = !!lq, isOpen = openG === g.g;
            const pct = has ? chg(sid) : g.avg, pc = pct >= 0 ? th.buy : th.sell;
            const big = has ? lq.price.toFixed(lq.dec) : g.n ? `${g.green}/${g.n}` : '—';
            const term = pq.trim().toLowerCase();
            const opts = SYMBOLS.filter((x) => groupKey(x.id, x.cat) === g.g && !isBad(x.id) && (!term || x.name.toLowerCase().includes(term) || x.id.toLowerCase().includes(term))).slice(0, 80);
            return cardBase(() => go(2, g.g), (
              <>
                {head(icon, name)}
                <Pressable onPress={() => { setOpenG(isOpen ? null : g.g); setPq(''); }} style={((st: any) => ({ flexDirection: 'row', alignItems: 'center', gap: 6, alignSelf: 'flex-start', height: 26, paddingHorizontal: 8, borderRadius: 6, borderWidth: 1, borderColor: P.border, backgroundColor: st.hovered || isOpen ? P.soft : 'transparent', cursor: 'pointer' })) as any}>
                  <Text numberOfLines={1} style={{ color: P.head, fontSize: 12, fontWeight: '700', maxWidth: 130 }}>{symOf(sid).name}</Text><Icon name="chevron-down" size={12} color={P.body} />
                </Pressable>
                {isOpen && (
                  <View style={{ position: 'absolute', top: 96, left: 8, right: 8, padding: 6, gap: 6, borderRadius: 6, borderWidth: 1, borderColor: P.border, backgroundColor: P.card, zIndex: 70, shadowColor: P.shadow, shadowOpacity: 0.18, shadowRadius: 20, shadowOffset: { width: 0, height: 10 } }}>
                    <TextInput value={pq} onChangeText={setPq} placeholder="Search pair…" placeholderTextColor={P.body + '99'} autoFocus style={{ height: 32, paddingHorizontal: 8, borderRadius: 6, borderWidth: 1, borderColor: P.border, color: P.head, fontSize: 12.5, outlineStyle: 'none' } as any} />
                    <ScrollView style={{ maxHeight: 220 }} nestedScrollEnabled showsVerticalScrollIndicator={false}>
                      {opts.map((x) => (
                        <Pressable key={x.id} onPress={() => pick(g.g, x.id)} style={((st: any) => ({ flexDirection: 'row', alignItems: 'center', gap: 8, height: 32, paddingHorizontal: 8, borderRadius: 6, cursor: 'pointer', backgroundColor: x.id === sid ? P.soft : st.hovered ? P.alt : 'transparent' })) as any}>
                          <Coin s={x} size={18} /><Text numberOfLines={1} style={{ color: P.head, fontSize: 12.5, fontWeight: '600', flexShrink: 1 }}>{x.name}</Text>
                        </Pressable>
                      ))}
                      {!opts.length && <Text style={{ color: P.body, fontSize: 12, padding: 8 }}>No pair found</Text>}
                    </ScrollView>
                  </View>
                )}
                <Text style={{ color: P.head, fontSize: 25, fontWeight: '800', fontVariant: ['tabular-nums'], marginTop: 4 }}>{big}</Text>
                <Text style={{ color: pc, fontSize: 13.5, fontWeight: '700' }}>{`${pct >= 0 ? '+' : '−'}${Math.abs(pct).toFixed(2)}%`}</Text>
                <Spark pts={has ? lq.pts : g.pts} color={pc} w={140} />
              </>
            ), g.g, isOpen);
          })}
          {cardBase(() => go(1, 'candle'), (
            <>
              {head('bar-chart', 'Candles')}
              <View style={{ alignSelf: 'flex-start', paddingHorizontal: 10, height: 24, borderRadius: 6, justifyContent: 'center', backgroundColor: cdlSide.c + '22' }}><Text style={{ color: cdlSide.c, fontSize: 12, fontWeight: '800' }}>{cdlSide.l}</Text></View>
              <Text style={{ color: P.body, fontSize: 12.5, lineHeight: 18 }}>{cdl?.text ?? 'Hammer, engulfing, confirmation candle'}</Text>
            </>
          ), 'candles')}
          {cardBase(() => go(1, 'topdown'), (
            <>
              {head('layers', 'Top-Down')}
              <View style={{ alignSelf: 'flex-start', paddingHorizontal: 10, height: 24, borderRadius: 6, justifyContent: 'center', backgroundColor: td.c + '22' }}><Text style={{ color: td.c, fontSize: 12, fontWeight: '800' }}>{td.l}</Text></View>
              <Text style={{ color: P.body, fontSize: 12.5, lineHeight: 18 }}>H4 → H1 → M15{'\n'}multi-timeframe</Text>
            </>
          ), 'topdown')}
        </View>
      </View>
    </View>
  );
}

function MultiTf({ w, go }: { w: number; go: (t: number) => void }) {
  const P = usePal();
  const [tf, setTf] = useState('3600');
  const d = useDash();
  // This chart has its own pair picker. It follows the pair chosen above until the visitor picks one here.
  const [own, setOwn] = useState<string | null>(null);
  useEffect(() => { setOwn(null); }, [d.sym]);
  const s = useSetup(own ?? d.sym, tf, 'dash-gold');
  const kind = s.sym.cat === 'deriv' ? 'Deriv synthetic index' : s.sym.cat === 'crypto' ? 'Cryptocurrency' : METALS.includes(s.sym.id) ? 'Metal' : s.sym.cat === 'indices' ? 'Stock index' : 'Forex pair';
  const three = w >= 1080, stat = (a: string, b: string) => (
    <View key={a} style={{ width: '50%', gap: 2, paddingRight: 10 }}>
      <Text style={{ color: P.head, fontSize: 17, fontWeight: '800' }}>{a}</Text><Text style={{ color: P.body, fontSize: 12 }}>{b}</Text>
    </View>
  );
  return (
    <View style={{ backgroundColor: P.alt, zIndex: 0 }}>
      <View style={{ width: '100%', maxWidth: SITE_MAX, alignSelf: 'center', paddingHorizontal: 32, paddingVertical: 48, flexDirection: three ? 'row' : 'column', alignItems: 'stretch', gap: 24 }}>
        {/* the intro sits in its own frosted box so every line stays readable on the animated backdrop */}
        <Panel style={{ width: three ? 330 : '100%', padding: 24, gap: 14, justifyContent: 'center' }}>
          <Pill text="Powerful Analysis Tools" tone={P.blue} />
          <Text style={{ color: P.head, fontSize: 32, lineHeight: 38, fontWeight: '700', letterSpacing: -0.8 }}>Multi-Timeframe{'\n'}Analysis</Text>
          <Text style={{ color: P.body, fontSize: 14.5, lineHeight: 22 }}>Analyze multiple timeframes, spot key levels, track trade ideas — all in real time.</Text>
          <View style={{ flexDirection: 'row' }}><Btn label="Explore Analysis" onPress={() => go(1)} /></View>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', rowGap: 14, marginTop: 6, paddingTop: 16, borderTopWidth: 1, borderTopColor: P.border }}>
            {stat(`${SYMBOLS.length}+`, 'Symbols')}{stat('Multiple', 'Timeframes')}{stat('Real-time', 'Market Data')}{stat('Advanced', 'Tools')}
          </View>
        </Panel>
        <Panel style={{ flex: 1, minWidth: 0, width: three ? undefined : '100%', padding: 16, gap: 10 }}>
          <ChartHeader s={s} sub={kind} onPick={setOwn} />
          <TfTabs tf={tf} set={setTf} />
          <FillChart s={s} tf={tf} min={320} />
        </Panel>
        <View style={{ width: three ? 230 : '100%', gap: 16 }}>
          <SentimentCard s={s} fill />
          <LevelsCard s={s} fill />
        </View>
      </View>
    </View>
  );
}

const WHY: [string, string, string][] = [
  ['stats-chart', 'Advanced Analysis', 'Multi-timeframe charts, smart tools and detailed market analysis.'],
  ['globe', 'Market Coverage', 'Forex, Crypto, Metals, Indices, Commodities and more.'],
  ['shield-checkmark', 'Risk Management', 'Plan your trades with built-in risk & TP tools.'],
  ['book', 'Trading Journal', 'Track your progress and improve with journaling tools.'],
  ['flash', 'Real-time Data', 'Up-to-date market data and instant alerts.'],
];
function Why({ w }: { w: number }) {
  const P = usePal();
  return (
    <View style={{ backgroundColor: P.section }}>
      <View style={{ width: '100%', maxWidth: SITE_MAX, alignSelf: 'center', paddingHorizontal: 32, paddingTop: 52, paddingBottom: 28, gap: 28 }}>
        <View style={{ alignItems: 'center', gap: 8 }}>
          <Text style={{ color: P.onBack, fontSize: 28, fontWeight: '700', letterSpacing: -0.7, textAlign: 'center' }}>Why Choose PoiReader?</Text>
          <Text style={{ color: P.onBackDim, fontSize: 15.5, textAlign: 'center' }}>Everything you need for smarter, more confident trading.</Text>
        </View>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 16 }}>
          {WHY.map(([icon, title, text]) => (
            <View key={title} style={{ flexGrow: 1, flexBasis: w >= 1100 ? 170 : 260, minWidth: 190, padding: 20, gap: 10, borderRadius: 6, borderWidth: 1, borderColor: P.border, backgroundColor: P.card, shadowColor: P.shadow, shadowOpacity: P.dark ? 0.2 : 0.04, shadowRadius: 16, shadowOffset: { width: 0, height: 5 } }}>
              <View style={{ width: 46, height: 46, borderRadius: 6, backgroundColor: P.soft, alignItems: 'center', justifyContent: 'center' }}><Icon name={icon} size={22} color={P.blue} /></View>
              <Text style={{ color: P.head, fontSize: 15, fontWeight: '700', marginTop: 4 }}>{title}</Text>
              <Text style={{ color: P.body, fontSize: 13, lineHeight: 19 }}>{text}</Text>
            </View>
          ))}
        </View>
      </View>
    </View>
  );
}

// "Our community around the world": the signup map + visitor counter (SignupMap.tsx), so the logged-in Home shows it too.
function Members({ w }: { w: number }) {
  return (
    <View style={{ width: '100%', maxWidth: SITE_MAX, alignSelf: 'center', paddingHorizontal: w >= 700 ? 32 : 16, paddingVertical: 24 }}>
      <SignupMap />
    </View>
  );
}

function Cta({ w, go }: { w: number; go: (t: number) => void }) {
  const P = usePal(), wide = w >= 800;
  return (
    <View style={{ backgroundColor: P.section }}>
      <View style={{ width: '100%', maxWidth: SITE_MAX, alignSelf: 'center', paddingHorizontal: w >= 700 ? 32 : 16, paddingBottom: 48 }}>
        <View style={{ borderRadius: 6, overflow: 'hidden', backgroundColor: HERO_BG, borderWidth: 1, borderColor: '#1C2E56', flexDirection: wide ? 'row' : 'column', alignItems: wide ? 'center' : 'flex-start', gap: 22, paddingVertical: 32, paddingHorizontal: 32 }}>
          <HeroFx />
          <View style={{ flex: 1, gap: 8 }}>
            <Text style={{ color: '#FFFFFF', fontSize: 24, fontWeight: '700', letterSpacing: -0.3 }}>Ready to trade with a plan?</Text>
            <Text style={{ color: '#B4C0D8', fontSize: 14.5, lineHeight: 22, maxWidth: 560 }}>Real-time analysis, risk tools and a trading journal in one place.</Text>
          </View>
          <Pressable accessibilityRole="button" onPress={() => go(1)} style={((st: any) => ({ flexDirection: 'row', alignItems: 'center', gap: 10, height: 44, paddingHorizontal: 22, borderRadius: 6, backgroundColor: '#FFFFFF', cursor: 'pointer', opacity: st.hovered ? 0.92 : 1 })) as any}>
            <Text style={{ color: HERO_BG, fontSize: 14, fontWeight: '600' }}>Get started</Text><Icon name="arrow-forward" size={15} color={HERO_BG} />
          </Pressable>
        </View>
      </View>
    </View>
  );
}

// go(tab, extra): open a page; extra = the analysis method (Analysis page) or the market group (Markets page).
export default function DesktopHome() {
  const w = useRealWindow().width;
  const go = useGo();
  return (
    <ScrollView style={{ flex: 1, backgroundColor: usePalBg() }} contentContainerStyle={{ flexGrow: 1 }} showsVerticalScrollIndicator={false}>
      <Hero w={w} go={go} />
      <Overview w={w} go={go} />
      <MultiTf w={w} go={go} />
      <Why w={w} />
      <Members w={w} />
      <Cta w={w} go={go} />
      <Footer w={w} go={go} />
    </ScrollView>
  );
}
const usePalBg = () => usePal().bg;
