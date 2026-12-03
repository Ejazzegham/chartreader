import React, { useEffect, useRef, useState } from 'react';
import { View, Text, Pressable, ScrollView, TextInput } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { useApp, Trade } from './store';
import { Icon, confirmAction } from './ui';
import { Coin } from './MarketWidgets';
import GuardBanner from './Guard';
import { MiniRing } from './MethodArt';
import { quotes, setWatch, symOf, chg, refreshWatch } from './markets';
import { useRealWindow } from './win';
import { usePal, Panel, Btn } from './DesktopHome.web';
import { Signal, totalR, floatR, money, fmtR, setupOf, methodLabel, todayPnl, stopAtBE } from './trades';

// The journal half of the website's Paper Trade page (embedded by ManualTradeDesk.web.tsx through screens/Journal.tsx): Signals / Live / Closed / Insights tabs
// with filters and tables, and a right column with risk settings, discipline, strategy results and sentiment.
// The hero, the account numbers, the equity curve, win rate and per-symbol results live once, in the paper account section above it, so they are not repeated here.
// All numbers come from the journal, the signals and the live prices. Nothing is made up.
type Props = {
  active: boolean; px: (id: string) => number | undefined; onTake: (id: string) => void; onManage: (id: string) => void;
  settings: React.ReactNode; showSet: boolean; toggleSet: () => void; exportCsv: () => void;
};
type View4 = 'signals' | 'open' | 'closed' | 'insights';

const TAGS = ['Followed plan', 'Early exit', 'Late entry', 'FOMO', 'Moved stop'];
const dt = (t: number) => new Date(t).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
const dayMs = 86400000;
const tfName = (k: string) => { const n = Number(k); return !isFinite(n) || k.includes('/') ? k : n >= 86400 ? 'D1' : n >= 3600 ? `H${n / 3600}` : `M${n / 60}`; };
const dur = (a?: number, b?: number) => { if (!a || !b) return '—'; const m = Math.max(1, Math.round((b - a) / 60000)); return m < 60 ? `${m}m` : m < 1440 ? `${Math.floor(m / 60)}h ${m % 60}m` : `${(m / 1440).toFixed(1)}d`; };
// Setup = where the trade came from (Scanner, Top-Down ...); method = the analysis that picked it (ICT, SMC, VSA, Chart Pattern ...). The Strategy filter and "Performance by Strategy" use the method.
const methodOf = (src?: string) => methodLabel(src);
const METHOD_COLORS: Record<string, string> = { ICT: '#3B82F6', SMC: '#8B5CF6', 'VSA ZS': '#14B8A6', 'VSA MS': '#14B8A6', 'VSA Zone': '#14B8A6', 'VSA 1-Min': '#14B8A6', PoiReader: '#22D3EE', 'Liquidity Map': '#19D3C0', 'Momentum & Volume': '#FF5C7A', 'Chart Pattern': '#F59E0B', Candlestick: '#F97316', Scalping: '#EC4899', CRT: '#EC4899', 'Top-Down': '#06B6D4', Combined: '#64748B', 'RSI Divergence': '#A855F7', Manual: '#94A3B8' };
const methodColor = (m: string) => METHOD_COLORS[m] ?? (m.startsWith('Scalping') ? '#EC4899' : '#64748B');
const RANGES: [string, string][] = [['all', 'All time'], ['today', 'Today'], ['week', 'Last 7 days'], ['month', 'Last 30 days']];

// ---------- small pieces
function Select({ value, options, onChange, icon, width = 150, label, fill }: { value: string; options: [string, string][]; onChange: (k: string) => void; icon?: string; width?: number; label?: string; fill?: boolean }) {
  const P = usePal();
  const [open, setOpen] = useState(false);
  const cur = options.find((o) => o[0] === value)?.[1] ?? value;
  return (
    <View style={{ zIndex: open ? 50 : 1, gap: 5, ...(fill ? { flexGrow: 1, flexBasis: 170, minWidth: 150 } : null) }}>
      {!!label && <Text style={{ color: P.body, fontSize: 10.5, fontWeight: '700', letterSpacing: 0.9 }}>{label.toUpperCase()}</Text>}
      <Pressable accessibilityRole="button" accessibilityLabel={label ? `${label}: ${cur}` : cur} onPress={() => setOpen((v) => !v)} style={((st: any) => ({ flexDirection: 'row', alignItems: 'center', gap: 8, height: 40, minWidth: fill ? 0 : width, paddingHorizontal: 12, borderRadius: 6, borderWidth: 1, borderColor: open ? P.blue : st.hovered ? P.blue + '88' : P.border, backgroundColor: P.th.solid, cursor: 'pointer' })) as any}>
        {!!icon && <Icon name={icon} size={15} color={P.blue} />}
        <Text style={{ flex: 1, color: P.head, fontSize: 13, fontWeight: '600' }} numberOfLines={1}>{cur}</Text>
        <Icon name={open ? 'chevron-up' : 'chevron-down'} size={14} color={P.body} />
      </Pressable>
      {open && (
        <View style={{ position: 'absolute', top: label ? 70 : 44, left: 0, right: fill ? 0 : undefined, minWidth: Math.max(width, 170), padding: 6, borderRadius: 6, borderWidth: 1, borderColor: P.border, backgroundColor: P.th.solid, zIndex: 60, shadowColor: P.shadow, shadowOpacity: 0.2, shadowRadius: 22, shadowOffset: { width: 0, height: 12 } }}>
          {options.map(([k, l]) => (
            <Pressable key={k} onPress={() => { onChange(k); setOpen(false); }} style={((st: any) => ({ height: 36, paddingHorizontal: 10, borderRadius: 6, flexDirection: 'row', alignItems: 'center', gap: 8, cursor: 'pointer', backgroundColor: k === value ? P.soft : st.hovered ? P.alt : 'transparent' })) as any}>
              <Text style={{ flex: 1, color: k === value ? P.blue : P.head, fontSize: 13, fontWeight: k === value ? '700' : '500' }} numberOfLines={1}>{l}</Text>
              {k === value && <Icon name="checkmark" size={14} color={P.blue} />}
            </Pressable>
          ))}
        </View>
      )}
    </View>
  );
}

function SideChip({ side }: { side: 'buy' | 'sell' }) {
  const th = usePal().th, c = side === 'buy' ? th.buy : th.sell;
  return <View style={{ alignSelf: 'flex-start', paddingHorizontal: 9, height: 22, borderRadius: 6, justifyContent: 'center', backgroundColor: c + '22' }}><Text style={{ color: c, fontSize: 11, fontWeight: '800' }}>{side.toUpperCase()}</Text></View>;
}
function StatusChip({ text, color }: { text: string; color: string }) {
  return <View style={{ alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 10, height: 22, borderRadius: 6, backgroundColor: color + '1F' }}><View style={{ width: 5, height: 5, borderRadius: 3, backgroundColor: color }} /><Text style={{ color, fontSize: 11, fontWeight: '700' }}>{text}</Text></View>;
}
function Btn2({ label, onPress, solid, tone, icon, disabled, compact, w }: { label: string; onPress: () => void; solid?: boolean; tone?: string; icon?: string; disabled?: boolean; compact?: boolean; w?: number }) {
  const P = usePal(), c = tone ?? P.blue, d = P.dark;
  // Solid = premium gradient with white text and a glow (Take trade). Outline = opaque surface with a clear coloured edge (View setup, Skip),
  // so the label never sits on a see-through fill over the animated backdrop.
  return (
    <Pressable disabled={disabled} onPress={onPress} style={((st: any) => ({
      flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 7, height: compact ? 26 : 38, paddingHorizontal: compact ? 10 : 16, borderRadius: compact ? 5 : 6, borderWidth: solid ? 1 : compact ? 1 : 1.5, ...(w ? { width: w, flexGrow: 0, flexShrink: 0 } : null),
      borderColor: solid ? 'rgba(255,255,255,0.28)' : c + 'CC',
      backgroundColor: solid ? '#2563EB' : d ? (st.hovered ? '#1A2233' : '#121826') : (st.hovered ? '#F1F5FF' : '#FFFFFF'),
      ...(solid ? { backgroundImage: 'linear-gradient(135deg,#3B82F6,#2563EB)', boxShadow: '0 10px 22px -12px rgba(37,99,235,0.9), inset 0 1px 0 rgba(255,255,255,0.22)', filter: st.hovered ? 'brightness(1.08)' : 'none' } : { boxShadow: compact ? 'none' : d ? '0 8px 18px -12px rgba(0,0,0,0.8)' : '0 8px 18px -14px rgba(11,27,63,0.5)' }),
      opacity: disabled ? 0.45 : 1, cursor: 'pointer', transition: 'all 140ms ease',
    })) as any}>
      {!!icon && <Icon name={icon} size={15} color={solid ? '#FFFFFF' : c} />}
      <Text style={{ color: solid ? '#FFFFFF' : d && tone ? P.head : c, fontSize: compact ? 11.5 : 13, fontWeight: compact ? '700' : '800', letterSpacing: 0.2 } as any} numberOfLines={1}>{label}</Text>
    </Pressable>
  );
}
function Head({ icon, title, sub, right }: { icon: string; title: string; sub?: string; right?: React.ReactNode }) {
  const P = usePal();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
      <Icon name={icon} size={18} color={P.blue} />
      <Text style={{ color: P.head, fontSize: 16, fontWeight: '800', letterSpacing: -0.2 }}>{title}</Text>
      {!!sub && <Text style={{ color: P.body, fontSize: 11.5, marginLeft: 4 }}>{sub}</Text>}
      <View style={{ flex: 1 }} />{right}
    </View>
  );
}
// Table columns: `w` = fixed width, otherwise it shares the free space (flex) but never gets narrower than `min`. Header and rows use the same spec, so they always line up.
type Col = { label: string; flex?: number; w?: number; min?: number; align?: 'left' | 'right'; pl?: number };
const colSt = (c: Col) => (c.w ? { width: c.w, flexGrow: 0, flexShrink: 0 } : { flexGrow: c.flex ?? 1, flexShrink: 1, flexBasis: 0, minWidth: c.min ?? 0 }) as any;
const tableMin = (cols: Col[]) => cols.reduce((a, c) => a + (c.w ?? c.min ?? 0), 0) + (cols.length - 1) * 8 + 24;
function Th({ cols }: { cols: Col[] }) {
  const P = usePal();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, paddingBottom: 8, borderBottomWidth: 1, borderBottomColor: P.border, gap: 8 }}>
      {cols.map((c, i) => <Text key={i} style={{ ...colSt(c), paddingLeft: c.pl ?? 0, color: P.body, fontSize: 11, fontWeight: '600', textAlign: c.align ?? 'left' }} numberOfLines={1}>{c.label}</Text>)}
    </View>
  );
}
// Header of the Live Trades table: shaded bar, small capitals. It sits above the scrolling rows, so it never moves.
function LiveHead({ cols }: { cols: Col[] }) {
  const P = usePal();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, paddingLeft: 15, height: 40, gap: 8, backgroundColor: P.alt, borderBottomWidth: 1, borderBottomColor: P.border }}>
      {cols.map((c, i) => <Text key={i} style={{ ...colSt(c), paddingLeft: c.pl ?? 0, color: P.body, fontSize: 10.5, fontWeight: '800', letterSpacing: 0.9, textAlign: c.align ?? 'left' } as any} numberOfLines={1}>{c.label.toUpperCase()}</Text>)}
    </View>
  );
}
const Cell = ({ c, children }: { c: Col; children?: React.ReactNode }) => <View style={{ ...colSt(c), paddingLeft: c.pl ?? 0, alignItems: c.align === 'right' ? 'flex-end' : 'flex-start', justifyContent: 'center' }}>{children}</View>;
// the pair: icon + name. The name shrinks and ends with "…" when it is long, so it can never run into the BUY / SELL badge next to it.
const PairCell = ({ c, id, name }: { c: Col; id?: string; name: string }) => {
  const P = usePal();
  return (
    <Cell c={c}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, alignSelf: 'stretch', minWidth: 0 }}>
        {id ? <View style={{ flexShrink: 0 }}><Coin s={symOf(id)} size={26} /></View> : null}
        <Text style={{ flexShrink: 1, minWidth: 0, color: P.head, fontSize: 12.5, fontWeight: '700' }} numberOfLines={1}>{name}</Text>
      </View>
    </Cell>
  );
};
function MethodChip({ text }: { text: string }) {
  const P = usePal(), c = methodColor(text);
  return <View style={{ alignSelf: 'flex-start', maxWidth: '100%', height: 22, paddingHorizontal: 9, borderRadius: 6, justifyContent: 'center', backgroundColor: c + '24', borderWidth: 1, borderColor: c + '55' }}><Text style={{ color: P.dark ? P.head : c, fontSize: 11.5, fontWeight: '800' }} numberOfLines={1}>{text}</Text></View>;
}

function Empty({ icon, title, text, children }: { icon: string; title: string; text: string; children?: React.ReactNode }) {
  const P = usePal();
  return (
    <View style={{ alignItems: 'center', gap: 8, paddingVertical: 34, paddingHorizontal: 20, borderRadius: 6, backgroundColor: P.alt }}>
      <Icon name={icon} size={28} color={P.blue} />
      <Text style={{ color: P.head, fontSize: 15, fontWeight: '800' }}>{title}</Text>
      <Text style={{ color: P.body, fontSize: 12.5, lineHeight: 18, textAlign: 'center', maxWidth: 480 }}>{text}</Text>
      {children}
    </View>
  );
}

// ---------- right column: sentiment from the major forex pairs
const MAJORS = ['frxEURUSD', 'frxGBPUSD', 'frxUSDJPY', 'frxAUDUSD', 'frxUSDCAD', 'frxUSDCHF', 'frxNZDUSD'];
function Sentiment({ active }: { active: boolean }) {
  const P = usePal(), th = P.th;
  useEffect(() => { if (active) setWatch('jr-sent', MAJORS); return () => setWatch('jr-sent', []); }, [active]);
  const have = MAJORS.filter((id) => quotes[id]), up = have.filter((id) => chg(id) > 0).length, pct = have.length ? Math.round((up / have.length) * 100) : 50;
  const s = pct >= 60 ? { l: 'Bullish', c: th.buy } : pct <= 40 ? { l: 'Bearish', c: th.sell } : { l: 'Neutral', c: th.gold };
  const len = Math.PI * 70, p = pct / 100;
  return (
    <Panel style={{ padding: 20, gap: 8 }}>
      <Head icon="shield-checkmark" title="Market Sentiment" />
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <View style={{ width: 170, height: 96, alignItems: 'center' }}>
          <Svg width={170} height={96} viewBox="0 0 170 96">
            <Path d="M 15 88 A 70 70 0 0 1 155 88" stroke={P.dark ? th.panel2 : '#EEF2F8'} strokeWidth={13} fill="none" strokeLinecap="round" />
            <Path d="M 15 88 A 70 70 0 0 1 155 88" stroke={s.c} strokeWidth={13} fill="none" strokeLinecap="round" strokeDasharray={`${len * p} ${len}`} />
          </Svg>
          <Text style={{ position: 'absolute', bottom: 0, color: P.head, fontSize: 26, fontWeight: '800' }}>{have.length ? `${pct}%` : '—'}</Text>
        </View>
        <View style={{ flex: 1 }}>
          <Text style={{ color: s.c, fontSize: 17, fontWeight: '800' }}>{have.length ? s.l : 'Loading'}</Text>
          <Text style={{ color: P.body, fontSize: 11.5, lineHeight: 16 }}>Share of the 7 major forex pairs trading above today’s open.</Text>
        </View>
      </View>
    </Panel>
  );
}

// ---------- insights (all from the closed trades). Win rate, equity curve, per-symbol and per-strategy results are in the paper account section and the right column.
function Insights({ journal, desk, running, today }: { journal: Trade[]; desk: any; running: number; today: number }) {
  const P = usePal(), th = P.th;
  const n = journal.length;
  if (!n) return <Empty icon="analytics-outline" title="No closed trades yet" text="Take a signal and let it finish. Your weekly results, habits and activity fill in here." />;
  const sorted = [...journal].sort((a, b) => a.date - b.date);
  // weekly P&L, last 10 weeks (weeks start on Monday)
  const mon = new Date(); mon.setHours(0, 0, 0, 0); mon.setDate(mon.getDate() - ((mon.getDay() + 6) % 7));
  const weeks = Array.from({ length: 10 }, (_, i) => { const s = mon.getTime() - (9 - i) * 7 * dayMs; return { s, v: journal.filter((j) => j.date >= s && j.date < s + 7 * dayMs).reduce((a, j) => a + j.pnl, 0) }; });
  const wmax = Math.max(1e-9, ...weeks.map((x) => Math.abs(x.v)));
  const mistakes = TAGS.filter((t) => t !== 'Followed plan').map((t) => [t, journal.filter((j) => j.tag === t).length] as const).filter((x) => x[1] > 0).sort((a, b) => b[1] - a[1]);
  // activity heatmap: weekday x 6-hour block of closing time
  const blocks = ['00-06', '06-12', '12-18', '18-24'], days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const grid = days.map(() => blocks.map(() => 0));
  journal.forEach((j) => { const d = new Date(j.date); grid[(d.getDay() + 6) % 7][Math.floor(d.getHours() / 6)]++; });
  const gmax = Math.max(1, ...grid.flat());
  // months
  const months = [...new Set(sorted.map((j) => { const d = new Date(j.date); return `${d.getFullYear()}-${d.getMonth()}`; }))].reverse().slice(0, 4).map((k) => {
    const l = journal.filter((j) => { const d = new Date(j.date); return `${d.getFullYear()}-${d.getMonth()}` === k; }), d = new Date(l[0].date);
    return { label: d.toLocaleString('en-US', { month: 'short', year: 'numeric' }), pnl: l.reduce((a, j) => a + j.pnl, 0), n: l.length, wr: Math.round((l.filter((j) => j.pnl > 0).length / l.length) * 100) };
  });
  // rules
  const limit = (desk.balance * desk.dailyLossPct) / 100;
  const rules: [string, boolean | null][] = [
    [desk.riskPct > 0 ? `Risk per trade set to ${desk.riskPct}%` : 'Set your risk per trade', desk.riskPct > 0],
    [desk.dailyLossPct > 0 ? (today > -limit ? `Daily loss limit ${desk.dailyLossPct}% not reached` : `Daily loss limit ${desk.dailyLossPct}% reached`) : 'Set a daily loss limit', desk.dailyLossPct > 0 ? today > -limit : null],
    [desk.maxOpen > 0 ? `${running} of ${desk.maxOpen} trades running` : 'Set a limit for trades at once', desk.maxOpen > 0 ? running <= desk.maxOpen : null],
    [desk.autoLog ? 'Auto-log of setups is on' : 'Auto-log of setups is off', !!desk.autoLog],
  ];
  const card = (title: string, body: React.ReactNode, flex = 1, minWidth = 260) => <View style={{ flex, minWidth, padding: 16, gap: 10, borderRadius: 6, borderWidth: 1, borderColor: P.border, backgroundColor: P.card }}><Text style={{ color: P.head, fontSize: 13.5, fontWeight: '800' }}>{title}</Text>{body}</View>;
  return (
    <View style={{ gap: 14 }}>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 14 }}>
        {card('P&L by Week', (
          <View style={{ height: 130, flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            {weeks.map((x, i) => (
              <View key={i} style={{ flex: 1, height: '100%', alignItems: 'center' }}>
                <View style={{ flex: 1, justifyContent: 'flex-end', width: '100%', alignItems: 'center' }}>{x.v > 0 && <View style={{ width: '70%', height: `${(x.v / wmax) * 100}%`, borderRadius: 3, backgroundColor: th.buy }} />}</View>
                <View style={{ height: 1, width: '100%', backgroundColor: P.border }} />
                <View style={{ flex: 1, justifyContent: 'flex-start', width: '100%', alignItems: 'center' }}>{x.v < 0 && <View style={{ width: '70%', height: `${(-x.v / wmax) * 100}%`, borderRadius: 3, backgroundColor: th.sell }} />}</View>
              </View>
            ))}
          </View>
        ), 1.6, 320)}
        {card('Common Mistakes', mistakes.length === 0 ? <Text style={{ color: P.body, fontSize: 12, lineHeight: 17 }}>Nothing tagged yet. Tag closed trades in the Closed tab to see your habits here.</Text> : mistakes.map(([t, c]) => (
          <View key={t} style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}><Icon name="warning" size={14} color={th.gold} /><Text style={{ flex: 1, color: P.head, fontSize: 12.5 }}>{t}</Text><Text style={{ color: P.head, fontWeight: '800', fontSize: 12.5 }}>{c}</Text></View>
        )), 1, 240)}
        {card('Risk Rules Checklist', rules.map(([t, ok], i) => (
          <View key={i} style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <Icon name={ok === null ? 'ellipse-outline' : ok ? 'checkmark-circle' : 'close-circle'} size={16} color={ok === null ? P.body : ok ? th.buy : th.sell} /><Text style={{ flex: 1, color: P.head, fontSize: 12.5 }}>{t}</Text>
          </View>
        )), 1, 260)}
      </View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 14 }}>
        {card('Trading Activity (by closing time)', (
          <View style={{ gap: 3 }}>
            <View style={{ flexDirection: 'row', gap: 3, paddingLeft: 34 }}>{blocks.map((b) => <Text key={b} style={{ flex: 1, color: P.body, fontSize: 10, textAlign: 'center' }}>{b}</Text>)}</View>
            {days.map((d, r) => (
              <View key={d} style={{ flexDirection: 'row', alignItems: 'center', gap: 3 }}>
                <Text style={{ width: 31, color: P.body, fontSize: 10.5 }}>{d}</Text>
                {blocks.map((_, c) => <View key={c} style={{ flex: 1, height: 18, borderRadius: 3, backgroundColor: grid[r][c] ? P.blue + Math.round(40 + (grid[r][c] / gmax) * 190).toString(16).padStart(2, '0') : P.alt }} />)}
              </View>
            ))}
          </View>
        ), 1, 300)}
        {card('Monthly Stats', (
          <View style={{ gap: 7 }}>
            <View style={{ flexDirection: 'row' }}><Text style={{ flex: 1.3, color: P.body, fontSize: 11 }}>Month</Text><Text style={{ flex: 1, color: P.body, fontSize: 11, textAlign: 'right' }}>P&L</Text><Text style={{ flex: 0.7, color: P.body, fontSize: 11, textAlign: 'right' }}>Trades</Text><Text style={{ flex: 0.8, color: P.body, fontSize: 11, textAlign: 'right' }}>Win rate</Text></View>
            {months.map((m) => <View key={m.label} style={{ flexDirection: 'row' }}><Text style={{ flex: 1.3, color: P.head, fontSize: 12.5 }}>{m.label}</Text><Text style={{ flex: 1, color: m.pnl >= 0 ? th.buy : th.sell, fontSize: 12.5, fontWeight: '700', textAlign: 'right' }}>{money(m.pnl)}</Text><Text style={{ flex: 0.7, color: P.head, fontSize: 12.5, textAlign: 'right' }}>{m.n}</Text><Text style={{ flex: 0.8, color: P.head, fontSize: 12.5, textAlign: 'right' }}>{m.wr}%</Text></View>)}
          </View>
        ), 1.1, 280)}
      </View>
    </View>
  );
}

export default function JournalHome({ active, px, onTake, onManage, settings, showSet, toggleSet, exportCsv }: Props) {
  const P = usePal(), th = P.th;
  const win = useRealWindow(), w = win.width;
  const { journal, signals, desk, skipSetup, clearSignals, closeSignal, breakEven, updateTrade, removeTrade, toast, setTab, setAsym, setHistOpen } = useApp();
  const [view, setView] = useState<View4>('signals');
  const [side, setSide] = useState<'all' | 'buy' | 'sell'>('all'), [q, setQ] = useState(''), [range, setRange] = useState('all'), [strat, setStrat] = useState('all'), [tfF, setTfF] = useState('all'), [order, setOrder] = useState('new');
  const two = w >= 1480; // the live table needs about 1,100px, so the right column only sits beside it on a wide screen

  const sigs = signals.filter((x) => x.status === 'signal'), live = signals.filter((x) => x.status !== 'signal'), running = live.filter((x) => x.status === 'open');
  const n = journal.length, today = todayPnl(journal);
  const rs = journal.filter((j) => j.r !== undefined), avgR = rs.length ? rs.reduce((a, j) => a + (j.r as number), 0) / rs.length : null;

  // ---- filters
  const startToday = new Date().setHours(0, 0, 0, 0);
  const inRange = (t: number) => range === 'all' || t >= startToday - ({ today: 0, week: 6, month: 29 } as any)[range] * dayMs;
  const text = q.trim().toLowerCase();
  const methods = [...new Set([...signals.map((x) => methodOf(x.source)), ...journal.map((j) => methodOf(j.source))])];
  const tfs = [...new Set([...signals.map((x) => x.tf), ...journal.map((j) => j.tf ?? '')].filter(Boolean))];
  const okSig = (x: Signal) => (side === 'all' || x.side === side) && inRange(x.date) && (strat === 'all' || methodOf(x.source) === strat) && (tfF === 'all' || x.tf === tfF) && (!text || (x.name + ' ' + x.source).toLowerCase().includes(text));
  const okTr = (j: Trade) => (side === 'all' || j.side === side) && inRange(j.date) && (strat === 'all' || methodOf(j.source) === strat) && (tfF === 'all' || j.tf === tfF) && (!text || (j.symbol + ' ' + (j.source ?? '')).toLowerCase().includes(text));
  const ord = <T extends { date: number }>(l: T[]) => [...l].sort((a, b) => (order === 'new' ? b.date - a.date : a.date - b.date));
  const shownSigs = ord(sigs.filter(okSig)), shownLive = ord(live.filter(okSig)), shownClosed = ord(journal.filter(okTr));
  const [limit, setLimit] = useState(8);
  useEffect(() => { setLimit(8); }, [view, side, q, range, strat, tfF, order]);

  // ---- Refresh button of the Live Trades panel: asks for fresh prices and redraws the table; "Updated" shows when it last happened
  const [spin, setSpin] = useState(false), [updated, setUpdated] = useState(() => Date.now());
  const spinT = useRef<any>(null);
  useEffect(() => () => clearTimeout(spinT.current), []);
  const refreshLive = () => {
    if (spin) return;
    setSpin(true); refreshWatch();
    spinT.current = setTimeout(() => { setUpdated(Date.now()); setSpin(false); }, 900); // gives the new prices a moment to arrive
  };

  // ---- tabs
  const TABS: [View4, string, string, number][] = [['signals', 'Signals', 'radio-outline', sigs.length], ['open', 'Live', 'pulse-outline', live.length], ['closed', 'Closed', 'checkmark-done-outline', n], ['insights', 'Insights', 'analytics-outline', 0]];
  const tabs = (
    <Panel style={{ padding: 6, flexDirection: 'row', gap: 6 }}>
      {TABS.map(([k, l, ic, c]) => {
        const on = view === k;
        return (
          <Pressable key={k} onPress={() => setView(k)} accessibilityRole="tab" accessibilityState={{ selected: on }} style={((st: any) => ({ flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, height: 44, borderRadius: 6, backgroundColor: on ? P.blue : st.hovered ? P.alt : 'transparent', cursor: 'pointer' })) as any}>
            <Icon name={ic} size={16} color={on ? th.onAccent : P.body} />
            <Text style={{ color: on ? th.onAccent : P.body, fontSize: 13.5, fontWeight: on ? '800' : '600' }}>{l}</Text>
            {c > 0 && <View style={{ minWidth: 20, height: 18, borderRadius: 6, paddingHorizontal: 5, alignItems: 'center', justifyContent: 'center', backgroundColor: on ? '#FFFFFF33' : P.soft }}><Text style={{ color: on ? th.onAccent : P.blue, fontSize: 10.5, fontWeight: '800' }}>{c}</Text></View>}
          </Pressable>
        );
      })}
    </Panel>
  );
  const filtersOn = side !== 'all' || !!q.trim() || range !== 'all' || strat !== 'all' || tfF !== 'all' || order !== 'new';
  const resetFilters = () => { setSide('all'); setQ(''); setRange('all'); setStrat('all'); setTfF('all'); setOrder('new'); };
  const filters = view !== 'insights' && (
    <View style={{ gap: 14, padding: 14, borderRadius: 6, borderWidth: 1, borderColor: P.border, backgroundColor: P.alt, zIndex: 20 }}>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 12 }}>
        <View style={{ flexGrow: 1, flexBasis: 280, minWidth: 220, flexDirection: 'row', alignItems: 'center', gap: 10, height: 44, paddingHorizontal: 14, borderRadius: 6, borderWidth: 1, borderColor: P.border, backgroundColor: P.th.solid }}>
          <Icon name="search" size={16} color={P.body} />
          <TextInput value={q} onChangeText={setQ} placeholder="Search by symbol or strategy" placeholderTextColor={P.body} accessibilityLabel="Search signals" style={{ flex: 1, minWidth: 0, color: P.head, fontSize: 13.5, outlineStyle: 'none' } as any} />
          {!!q && <Pressable accessibilityRole="button" accessibilityLabel="Clear search" onPress={() => setQ('')} hitSlop={8} style={{ cursor: 'pointer' } as any}><Icon name="close-circle" size={16} color={P.body} /></Pressable>}
        </View>
        <View style={{ flexDirection: 'row', padding: 3, gap: 3, borderRadius: 6, borderWidth: 1, borderColor: P.border, backgroundColor: P.th.solid }}>
          {(['all', 'buy', 'sell'] as const).map((k) => {
            const on = side === k, c = k === 'buy' ? th.buy : k === 'sell' ? th.sell : P.blue;
            return <Pressable key={k} accessibilityRole="button" accessibilityState={{ selected: on }} onPress={() => setSide(k)} style={((st: any) => ({ height: 36, minWidth: 64, paddingHorizontal: 16, borderRadius: 6, alignItems: 'center', justifyContent: 'center', backgroundColor: on ? c : st.hovered ? P.alt : 'transparent', cursor: 'pointer' })) as any}><Text style={{ color: on ? '#FFFFFF' : P.head, fontSize: 13, fontWeight: '700' }}>{k === 'all' ? 'All' : k === 'buy' ? 'Buy' : 'Sell'}</Text></Pressable>;
          })}
        </View>
      </View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'flex-end', gap: 12, zIndex: 30 }}>
        <Select fill label="Period" value={range} options={RANGES} onChange={setRange} icon="calendar-outline" />
        <Select fill label="Strategy" value={strat} options={[['all', 'All Strategies'], ...methods.map((m) => [m, m] as [string, string])]} onChange={setStrat} icon="layers-outline" />
        <Select fill label="Timeframe" value={tfF} options={[['all', 'All Timeframes'], ...tfs.map((t) => [t, tfName(t)] as [string, string])]} onChange={setTfF} icon="time-outline" />
        <Select fill label="Sort by" value={order} options={[['new', 'Newest First'], ['old', 'Oldest First']]} onChange={setOrder} icon="swap-vertical-outline" />
        {filtersOn && <Pressable accessibilityRole="button" onPress={resetFilters} style={((st: any) => ({ height: 40, paddingHorizontal: 14, flexDirection: 'row', alignItems: 'center', gap: 6, borderRadius: 6, backgroundColor: st.hovered ? P.soft : 'transparent', cursor: 'pointer' })) as any}><Icon name="refresh" size={14} color={P.blue} /><Text style={{ color: P.blue, fontSize: 13, fontWeight: '700' }}>Reset filters</Text></Pressable>}
      </View>
    </View>
  );

  // ---- signals list
  const sigRow = (s: Signal) => {
    const f = (v: number) => v.toFixed(s.dec), price = px(s.symId), sc = s.score >= 70 ? th.buy : s.score >= 50 ? th.gold : th.sell;
    const lv = (label: string, v: string, c: string) => <View style={{ flex: 1, minWidth: 0 }}><Text style={{ color: P.body, fontSize: 11 }}>{label}</Text><Text style={{ color: c, fontSize: 13, fontWeight: '700', fontVariant: ['tabular-nums'] }} numberOfLines={1}>{v}</Text></View>;
    return (
      <View key={s.id} style={{ flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 14, padding: 14, borderRadius: 6, borderWidth: 1, borderColor: P.border, backgroundColor: P.card }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, width: 200 }}>
          <Coin s={symOf(s.symId)} size={38} />
          <View style={{ gap: 3, flex: 1, minWidth: 0 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}><Text style={{ color: P.head, fontSize: 14, fontWeight: '800' }} numberOfLines={1}>{s.name}</Text><SideChip side={s.side} /></View>
            <Text style={{ color: P.body, fontSize: 11 }} numberOfLines={1}>{methodOf(s.source)} · {tfName(s.tf)}</Text>
          </View>
        </View>
        <View style={{ flex: 1, minWidth: 260, flexDirection: 'row', gap: 10 }}>
          {lv('Entry', f(s.entry), P.head)}{lv('SL', f(s.sl), th.sell)}{s.tps.slice(0, 2).map((p, i) => lv(`TP${i + 1}`, f(p), th.buy))}
        </View>
        <View style={{ width: 120 }}><Text style={{ color: P.body, fontSize: 11, marginBottom: 2 }}>Confidence</Text><MiniRing score={s.score} color={sc} track={P.border} text="" size={24} /></View>
        <View style={{ width: 130, gap: 4 }}>
          <Text style={{ color: P.body, fontSize: 11.5 }}>{dt(s.date)}</Text>
          <StatusChip text={s.armed ? 'Waiting' : price ? 'Active' : 'Pending'} color={s.armed ? th.gold : price ? th.buy : P.body} />
        </View>
        <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
          <Btn2 label="View setup" onPress={() => { setAsym(s.symId); setTab(1); }} />
          <Btn2 label="Take trade" solid onPress={() => onTake(s.id)} />
          <Btn2 label="Skip" tone={th.sell} onPress={() => skipSetup(s)} />
        </View>
      </View>
    );
  };
  const clear = sigs.length > 0 && <Pressable onPress={() => confirmAction('Clear all setups?', 'Setups that are still waiting will be removed. Trades you already took are not touched.', clearSignals, 'Clear')} style={{ cursor: 'pointer' } as any}><Text style={{ color: th.sell, fontSize: 12.5, fontWeight: '700' }}>Clear all</Text></Pressable>;

  // ---- live table (one set of column widths for the header and every row; buttons are one row of equal-height buttons)
  const COL = {
    idx: { label: '#', w: 30 } as Col, sym: { label: 'Symbol', flex: 2.2, min: 170 } as Col, dir: { label: 'Direction', w: 80 } as Col,
    a: { label: 'Entry', flex: 1, min: 80, align: 'right' } as Col, b: { label: 'Current', flex: 1, min: 80, align: 'right' } as Col, pnl: { label: 'P&L', flex: 1, min: 84, align: 'right' } as Col,
    r: { label: 'R', w: 64, align: 'right' } as Col, dur: { label: 'Duration', w: 80, pl: 8 } as Col, setup: { label: 'Setup', w: 72 } as Col, method: { label: 'Method', w: 108 } as Col,
  };
  const OPEN = { label: 'Opened', w: 112 } as Col;
  const liveCols: Col[] = [COL.idx, COL.sym, COL.dir, COL.a, COL.b, COL.pnl, COL.r, COL.dur, OPEN, COL.setup, COL.method, { label: 'Actions', w: 230, align: 'right' }];
  // result of one running trade in money (null while it has no price yet); pending orders have no result
  const resultOf = (s: Signal) => { const price = px(s.symId); return s.status === 'open' && price ? (1 - s.done) * floatR(s, price) * s.risk + s.banked * s.risk : null; };
  const liveRow = (s: Signal, i = 0) => {
    const f = (v: number) => v.toFixed(s.dec), price = px(s.symId), run = s.status === 'open';
    const r = run && price ? totalR(s, price) : null, pnl = resultOf(s);
    const c = (pnl ?? 0) >= 0 ? th.buy : th.sell, edge = run ? (pnl === null ? P.border : c) : th.gold;
    return (
      <Pressable key={s.id} accessible={false} style={((st: any) => ({ position: 'relative', flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 12, paddingLeft: 15, minHeight: 58, paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: P.border, backgroundColor: st.hovered ? P.soft : i % 2 ? P.alt + '99' : 'transparent' })) as any}>
        <View style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: 3, backgroundColor: edge }} />
        <Cell c={COL.idx}><Text style={{ color: P.body, fontSize: 11.5, fontVariant: ['tabular-nums'] }}>{i + 1}</Text></Cell>
        <PairCell c={COL.sym} id={s.symId} name={s.name} />
        <Cell c={COL.dir}><SideChip side={s.side} /></Cell>
        <Cell c={COL.a}><Text style={{ color: P.head, fontSize: 12.5, fontVariant: ['tabular-nums'] }} numberOfLines={1}>{f(s.fill ?? s.entry)}</Text></Cell>
        <Cell c={COL.b}><Text style={{ color: P.head, fontSize: 12.5, fontVariant: ['tabular-nums'] }} numberOfLines={1}>{price ? f(price) : '…'}</Text></Cell>
        <Cell c={COL.pnl}>
          {pnl === null
            ? <StatusChip text={run ? 'Pending' : 'Waiting'} color={run ? P.body : th.gold} />
            : <View style={{ height: 24, paddingHorizontal: 9, borderRadius: 6, justifyContent: 'center', backgroundColor: c + '1F' }}><Text style={{ color: c, fontSize: 12.5, fontWeight: '800', fontVariant: ['tabular-nums'] }} numberOfLines={1}>{money(pnl)}</Text></View>}
        </Cell>
        <Cell c={COL.r}><Text style={{ color: r === null ? P.body : r >= 0 ? th.buy : th.sell, fontSize: 12.5, fontWeight: '700', fontVariant: ['tabular-nums'] }} numberOfLines={1}>{r === null ? '—' : fmtR(r)}</Text></Cell>
        <Cell c={COL.dur}><Text style={{ color: P.body, fontSize: 12 }} numberOfLines={1}>{run ? dur(s.filledAt ?? s.date, Date.now()) : '—'}</Text></Cell>
        <Cell c={OPEN}><Text style={{ color: P.body, fontSize: 11.5 }} numberOfLines={2}>{dt(s.filledAt ?? s.date)}</Text></Cell>
        <Cell c={COL.setup}><Text style={{ color: P.head, fontSize: 12 }} numberOfLines={1}>{setupOf(s.source)}</Text></Cell>
        <Cell c={COL.method}><MethodChip text={methodOf(s.source)} /></Cell>
        <Cell c={{ label: '', w: 230 }}>
          <View style={{ flexDirection: 'row', flexWrap: 'nowrap', gap: 6, justifyContent: 'flex-end', alignSelf: 'stretch' }}>
            {run ? (
              <>
                <Btn2 compact w={s.tpAlert ? 92 : 62} label={s.tpAlert ? `TP${s.tpAlert}: decide` : 'Manage'} onPress={() => onManage(s.id)} tone={s.tpAlert ? th.gold : undefined} />
                <Btn2 compact w={84} label={stopAtBE(s) ? 'BE set' : 'Break-even'} disabled={stopAtBE(s) || !price} onPress={() => { const e = breakEven(s.id, price); if (e) toast(e, 'bad'); }} />
                <Btn2 compact w={52} label="Close" tone={th.sell} disabled={!price} onPress={() => closeSignal(s.id, price!)} />
              </>
            ) : <Btn2 compact w={92} label="Cancel order" tone={th.sell} onPress={() => skipSetup(s)} />}
          </View>
        </Cell>
      </Pressable>
    );
  };
  // Totals of the trades in the table (they follow the filters): how many run, how many wait, how many are in profit / loss and the combined floating result.
  const liveSum = (() => {
    let run = 0, win = 0, lose = 0, pnl = 0, rr = 0;
    shownLive.forEach((s) => {
      if (s.status !== 'open') return;
      run++;
      const v = resultOf(s), price = px(s.symId);
      if (v === null || !price) return;
      pnl += v; rr += totalR(s, price);
      if (v > 0) win++; else if (v < 0) lose++;
    });
    return { run, pend: shownLive.length - run, win, lose, pnl, rr };
  })();
  const liveH = Math.max(300, Math.min(560, win.height - 360)); // the rows scroll inside this height, the header above and the totals below stay in place
  const sumStat = (label: string, value: string, color?: string) => (
    <View key={label} style={{ minWidth: 70, gap: 3 }}>
      <Text style={{ color: P.body, fontSize: 10.5, fontWeight: '800', letterSpacing: 0.9 }}>{label.toUpperCase()}</Text>
      <Text style={{ color: color ?? P.head, fontSize: 16, fontWeight: '800', fontVariant: ['tabular-nums'] }}>{value}</Text>
    </View>
  );
  const liveFoot = (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 22, paddingVertical: 14, paddingHorizontal: 16, backgroundColor: P.alt, borderTopWidth: 1, borderTopColor: P.border }}>
      {sumStat('Total trades', shownLive.length === live.length ? String(live.length) : `${shownLive.length} of ${live.length}`)}
      {sumStat('Running', String(liveSum.run), liveSum.run ? th.buy : P.body)}
      {sumStat('Pending', String(liveSum.pend), liveSum.pend ? th.gold : P.body)}
      {sumStat('In profit', String(liveSum.win), liveSum.win ? th.buy : P.body)}
      {sumStat('In loss', String(liveSum.lose), liveSum.lose ? th.sell : P.body)}
      <View style={{ flex: 1, minWidth: 8 }} />
      {sumStat('Total R', liveSum.run ? fmtR(liveSum.rr) : '—', liveSum.rr >= 0 ? th.buy : th.sell)}
      <View style={{ minWidth: 150, alignItems: 'flex-end', gap: 3 }}>
        <Text style={{ color: P.body, fontSize: 10.5, fontWeight: '800', letterSpacing: 0.9 }}>RUNNING PROFIT / LOSS</Text>
        <View style={{ height: 32, paddingHorizontal: 12, borderRadius: 6, justifyContent: 'center', backgroundColor: (liveSum.pnl >= 0 ? th.buy : th.sell) + '1F', borderWidth: 1, borderColor: (liveSum.pnl >= 0 ? th.buy : th.sell) + '55' }}>
          <Text style={{ color: liveSum.pnl >= 0 ? th.buy : th.sell, fontSize: 17, fontWeight: '800', fontVariant: ['tabular-nums'] }}>{liveSum.run ? money(liveSum.pnl) : '—'}</Text>
        </View>
      </View>
    </View>
  );

  // ---- closed table
  const CC = { opened: { label: 'Opened', w: 112 } as Col, date: { label: 'Closed', w: 112 } as Col, review: { label: 'Review', w: 128 } as Col, del: { label: '', w: 28, align: 'right' } as Col, exit: { label: 'Exit', flex: 1, min: 80, align: 'right' } as Col };
  const closedCols: Col[] = [COL.sym, COL.dir, COL.a, CC.exit, COL.pnl, COL.r, COL.dur, COL.setup, COL.method, CC.opened, CC.date, CC.review, CC.del];
  const closedRow = (j: Trade) => {
    const dec = j.dec ?? (j.entry >= 100 ? 2 : 5), f = (v: number) => v.toFixed(dec), c = j.pnl >= 0 ? th.buy : th.sell;
    return (
      <View key={j.id} style={{ flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 12, minHeight: 54, paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: P.border, zIndex: 1 }}>
        <PairCell c={COL.sym} id={j.symId} name={j.symbol} />
        <Cell c={COL.dir}><SideChip side={j.side} /></Cell>
        <Cell c={COL.a}><Text style={{ color: P.head, fontSize: 12.5, fontVariant: ['tabular-nums'] }} numberOfLines={1}>{f(j.entry)}</Text></Cell>
        <Cell c={CC.exit}><Text style={{ color: P.head, fontSize: 12.5, fontVariant: ['tabular-nums'] }} numberOfLines={1}>{f(j.exit)}</Text></Cell>
        <Cell c={COL.pnl}><Text style={{ color: c, fontSize: 12.5, fontWeight: '800' }} numberOfLines={1}>{money(j.pnl)}</Text></Cell>
        <Cell c={COL.r}><Text style={{ color: j.r === undefined ? P.body : c, fontSize: 12.5 }} numberOfLines={1}>{j.r === undefined ? '—' : fmtR(j.r)}</Text></Cell>
        <Cell c={COL.dur}><Text style={{ color: P.body, fontSize: 12 }} numberOfLines={1}>{dur(j.openedAt, j.date)}</Text></Cell>
        <Cell c={COL.setup}><Text style={{ color: P.head, fontSize: 12 }} numberOfLines={1}>{setupOf(j.source)}</Text></Cell>
        <Cell c={COL.method}><MethodChip text={methodOf(j.source)} /></Cell>
        <Cell c={CC.opened}><Text style={{ color: P.body, fontSize: 11.5 }} numberOfLines={2}>{j.openedAt ? dt(j.openedAt) : '—'}</Text></Cell>
        <Cell c={CC.date}><Text style={{ color: P.body, fontSize: 11.5 }} numberOfLines={2}>{dt(j.date)}</Text></Cell>
        <Cell c={CC.review}><Select value={j.tag ?? ''} options={[['', 'Add tag'], ...TAGS.map((t) => [t, t] as [string, string])]} onChange={(t) => updateTrade(j.id, { tag: t || undefined })} width={120} /></Cell>
        <Cell c={CC.del}><Pressable onPress={() => confirmAction('Delete this trade?', 'It is removed from your journal and your performance numbers. This cannot be undone.', () => removeTrade(j.id))} hitSlop={8} accessibilityLabel="Delete trade" style={{ cursor: 'pointer' } as any}><Icon name="trash-outline" size={15} color={P.body} /></Pressable></Cell>
      </View>
    );
  };

  const more = (total: number) => total > limit && <View style={{ alignItems: 'center', paddingTop: 6 }}><Btn ghost arrow={false} label={`Show more (${total - limit} left)`} onPress={() => setLimit(limit + 8)} /></View>;
  const main = (
    <Panel style={{ padding: 20, gap: 14, zIndex: 5 }}>
      {view === 'signals' && <Head icon="radio-outline" title="Recent Signals" sub={`${shownSigs.length} signals`} right={clear || undefined} />}
      {view === 'open' && <Head icon="pulse-outline" title="Live Trades" sub={`${live.length} active · ${running.length} running · ${live.length - running.length} pending`} right={<View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}><Text style={{ color: P.body, fontSize: 11.5 }}>{`Updated ${new Date(updated).toLocaleTimeString('en-GB')}`}</Text><Btn2 label={spin ? 'Refreshing…' : 'Refresh'} icon="refresh" disabled={spin} onPress={refreshLive} /></View>} />}
      {view === 'closed' && <Head icon="checkmark-done-outline" title="Closed Trades" sub={`${shownClosed.length} of ${n}${avgR === null ? '' : ` · Average R ${fmtR(avgR)}`}`} right={<View style={{ flexDirection: 'row', gap: 8 }}><Btn2 label="Trade history" icon="receipt-outline" onPress={() => setHistOpen(true)} />{n > 0 && <Btn2 label="Export CSV" icon="share-outline" onPress={exportCsv} />}</View>} />}
      {view === 'insights' && <Head icon="analytics-outline" title="Insights & Analytics" />}
      {filters}
      {view === 'signals' && (
        <View style={{ gap: 10 }}>
          {!desk.autoLog && <View style={{ padding: 12, borderRadius: 6, borderWidth: 1, borderColor: th.gold + '88', backgroundColor: th.gold + '14' }}><Text style={{ color: P.head, fontSize: 12.5 }}>Auto-log is off. Turn it on in the settings on the right to receive setups.</Text></View>}
          {shownSigs.length === 0 && <Empty icon="radio-outline" title={sigs.length ? 'No signals match your filters' : 'Waiting for setups'} text={sigs.length ? 'Change or clear a filter to see them.' : `Open Analysis (Scanner, Top-Down, ICT, SMC, candlesticks, scalping). Any setup scoring ${desk.minScore}+ is saved here with its entry, stop and targets.`}>
            {!sigs.length && <View style={{ flexDirection: 'row', gap: 8, marginTop: 6 }}><Btn2 label="Open Analysis" solid onPress={() => setTab(1)} /><Btn2 label="Open Scanner" onPress={() => setTab(12)} /></View>}
          </Empty>}
          {shownSigs.slice(0, limit).map(sigRow)}
          {more(shownSigs.length)}
        </View>
      )}
      {view === 'open' && (
        shownLive.length === 0 ? <Empty icon="pulse-outline" title="No live trades" text="When you take a signal it shows here with the live result, take-profit progress and a break-even stop." /> : (
          <View style={{ borderRadius: 6, borderWidth: 1, borderColor: P.border, overflow: 'hidden', backgroundColor: P.card }}>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ flexGrow: 1 }}>
              <View style={{ minWidth: tableMin(liveCols), flexGrow: 1 }}>
                <LiveHead cols={liveCols} />
                <ScrollView showsVerticalScrollIndicator={false} nestedScrollEnabled style={{ maxHeight: liveH }}>{shownLive.map(liveRow)}</ScrollView>
              </View>
            </ScrollView>
            {liveFoot}
          </View>
        )
      )}
      {view === 'closed' && (
        shownClosed.length === 0 ? <Empty icon="checkmark-done-outline" title={n ? 'No trades match your filters' : 'No closed trades yet'} text={n ? 'Change or clear a filter to see them.' : 'Finished trades are written here automatically with their result in R and money.'} /> : (
          <>
            <ScrollView horizontal showsHorizontalScrollIndicator contentContainerStyle={{ flexGrow: 1 }}><View style={{ minWidth: tableMin(closedCols), flexGrow: 1 }}><Th cols={closedCols} />{shownClosed.slice(0, limit).map(closedRow)}</View></ScrollView>
            {more(shownClosed.length)}
          </>
        )
      )}
      {view === 'insights' && <Insights journal={journal} desk={desk} running={running.length} today={today} />}
    </Panel>
  );

  // ---- right column
  const byMeth = (() => { const m: Record<string, { n: number; pnl: number }> = {}; journal.forEach((j) => { const e = (m[methodOf(j.source)] ??= { n: 0, pnl: 0 }); e.n++; e.pnl += j.pnl; }); return Object.entries(m).sort((a, b) => b[1].pnl - a[1].pnl).slice(0, 7); })();
  const mmax = Math.max(1e-9, ...byMeth.map(([, v]) => Math.abs(v.pnl)));
  let best = 0, cur = 0; [...journal].sort((a, b) => a.date - b.date).forEach((j) => { cur = j.pnl > 0 ? cur + 1 : 0; best = Math.max(best, cur); });
  const followed = journal.filter((j) => j.tag === 'Followed plan').length, reviewed = journal.filter((j) => j.tag).length, score = reviewed ? Math.round((followed / reviewed) * 100) : null;
  const right = (
    <View style={{ width: '100%', flexDirection: 'row', flexWrap: 'wrap', alignItems: 'flex-start', gap: 20 }}>
      <Panel style={{ padding: 20, gap: 10, flexGrow: 1, flexBasis: 300, minWidth: 280 }}>
        <Head icon="shield-checkmark" title="Risk Configuration" />
        <Text style={{ color: P.body, fontSize: 12.5 }}>Risk per trade: <Text style={{ color: P.head, fontWeight: '700' }}>{desk.riskPct > 0 ? `${desk.riskPct}%` : 'not set'}</Text></Text>
        <Btn2 label={showSet ? 'Close Settings' : 'Update Settings'} onPress={toggleSet} />
        {showSet && settings}
      </Panel>
 <Panel style={{ padding: 20, gap: 10, flexGrow: 1, flexBasis: 300, minWidth: 280 }}>
        <Head icon="water" title="Journal Discipline" />
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          <View><Text style={{ color: P.body, fontSize: 11.5 }}>Current win streak</Text><Text style={{ color: P.head, fontSize: 20, fontWeight: '800' }}>{cur} trade{cur === 1 ? '' : 's'}</Text></View>
          <View style={{ alignItems: 'flex-end' }}><Text style={{ color: P.body, fontSize: 11.5 }}>Best streak</Text><Text style={{ color: P.head, fontSize: 20, fontWeight: '800' }}>{best} trade{best === 1 ? '' : 's'}</Text></View>
        </View>
        <View style={{ height: 7, borderRadius: 4, backgroundColor: P.alt, overflow: 'hidden' }}><View style={{ width: `${score ?? 0}%`, height: 7, backgroundColor: th.buy } as any} /></View>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}><Text style={{ color: P.body, fontSize: 11.5 }}>Followed-plan score</Text><Text style={{ color: th.buy, fontSize: 12, fontWeight: '800' }}>{score === null ? '—' : `${score}%`}</Text></View>
        {score === null && <Text style={{ color: P.body, fontSize: 11, lineHeight: 15 }}>Tag closed trades (for example “Followed plan”) in the Closed tab to build this score.</Text>}
      </Panel>
 <Panel style={{ padding: 20, gap: 10, flexGrow: 1, flexBasis: 300, minWidth: 280 }}>
        <Head icon="stats-chart" title="Performance by Strategy" />
        {byMeth.length === 0 && <Text style={{ color: P.body, fontSize: 12.5 }}>Closed trades will appear here by strategy.</Text>}
        {byMeth.map(([k, v]) => (
          <View key={k} style={{ gap: 4 }}>
            <View style={{ flexDirection: 'row' }}><Text style={{ flex: 1, color: P.head, fontSize: 12.5, fontWeight: '600' }} numberOfLines={1}>{k} <Text style={{ color: P.body, fontWeight: '400' }}>· {v.n}</Text></Text><Text style={{ color: v.pnl >= 0 ? th.buy : th.sell, fontSize: 12, fontWeight: '800' }}>{money(v.pnl)}</Text></View>
            <View style={{ height: 5, borderRadius: 3, backgroundColor: P.alt, overflow: 'hidden' }}><View style={{ width: `${(Math.abs(v.pnl) / mmax) * 100}%`, height: 5, backgroundColor: v.pnl >= 0 ? th.buy : th.sell } as any} /></View>
          </View>
        ))}
      </Panel>
      <View style={{ flexGrow: 1, flexBasis: 300, minWidth: 280 }}><Sentiment active={active} /></View>
    </View>
  );

  return (
    <View style={{ width: '100%', gap: 20 }}>
      <GuardBanner />
      <View style={{ width: '100%', gap: 20 }}>
        <View style={{ width: '100%', minWidth: 0, gap: 20 }}>{tabs}{main}</View>
        {right}
      </View>
    </View>
  );
}
