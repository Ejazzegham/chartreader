import React, { useEffect, useMemo, useState } from 'react';
import { View, Text, Pressable, ScrollView, TextInput, Linking } from 'react-native';
import { Icon, HeroBanner } from './ui';
import { Note, Fineprint } from './Note';
import { useRealWindow, SITE_MAX } from './win';
import { useHeadlines, ago, tone, safeHttpUrl, Topic, Headline } from './headlines';
import { useNews, newsRisk, fmtIn, localTime, localTime12, Impact, NewsEvent } from './news';
import { usePal, Footer, useGo } from './DesktopHome.web';
import { Notices } from './Desktop.web';

// The website's News page, laid out like the Forex Factory news page: a compact page header with underline tabs,
// a "Hot Stories" block on top, a dense chronological news list on the left, and the economic Calendar
// (impact squares, time, currency, forecast, previous) in a sidebar on the right. Same live feeds as the phone app.
type Props = { active: boolean };
type Sub = 'all' | 'hot' | Topic;
type Item = Headline & { topic: Topic };

const TABS: { k: Sub; label: string }[] = [{ k: 'all', label: 'Latest' }, { k: 'hot', label: 'Hottest' }, { k: 'forex', label: 'Forex' }, { k: 'crypto', label: 'Crypto' }, { k: 'deriv', label: 'Deriv' }];
const TOPIC: Record<Topic, { label: string; color: string }> = { forex: { label: 'Forex', color: '#3B5B93' }, crypto: { label: 'Crypto', color: '#F59E0B' }, deriv: { label: 'Deriv', color: '#3B5B93' } };
const CURS = ['ALL', 'USD', 'EUR', 'GBP', 'JPY', 'AUD', 'CAD', 'CHF', 'NZD', 'CNY'];
const IMP: { k: Impact; label: string; color: string }[] = [
  { k: 'High', label: 'High', color: '#E5484D' }, { k: 'Medium', label: 'Medium', color: '#F28C28' }, { k: 'Low', label: 'Low', color: '#E6CF3A' }, { k: 'Holiday', label: 'Holiday', color: '#98A2B3' },
];
const impColor = (i: Impact) => IMP.find((x) => x.k === i)!.color;
// words that usually move markets: used to rank the Hot Stories block (a keyword hint, not a signal)
const HOT = /\b(fed|powell|fomc|cpi|inflation|nfp|payrolls?|rate (cut|hike|decision)|ecb|lagarde|boe|boj|gold|record|surge[sd]?|plunge[sd]?|tumble[sd]?|crash(es|ed)?|soar(s|ed)?|slump(s|ed)?|tariffs?|war|sanctions?|etf|bitcoin|breaks?|jumps?|hits?|spikes?)\b/gi;

const dayLabel = (t: number, now: number) => {
  const d = new Date(t), n = new Date(now), s = (x: Date) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
  const diff = Math.round((s(d) - s(n)) / 86400000), base = d.toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'short' });
  return diff === 0 ? `Today · ${base}` : diff === -1 ? `Yesterday · ${base}` : diff === 1 ? `Tomorrow · ${base}` : base;
};
const group = <T extends { t: number }>(list: T[], now: number) => {
  const m = new Map<string, T[]>();
  for (const x of list) { const k = dayLabel(x.t, now); m.set(k, [...(m.get(k) ?? []), x]); }
  return [...m.entries()];
};
const open = (u: string) => { const url = safeHttpUrl(u); if (url) Linking.openURL(url).catch(() => {}); };

// ---------- small pieces
function Box({ children, style }: { children: React.ReactNode; style?: any }) {
  const P = usePal();
  return <View style={[{ backgroundColor: P.card, borderWidth: 1, borderColor: P.border, borderRadius: 6, overflow: 'hidden' }, style]}>{children}</View>;
}
function BoxHead({ icon, color, title, right }: { icon: string; color?: string; title: string; right?: React.ReactNode }) {
  const P = usePal();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 14, height: 42, borderBottomWidth: 1, borderBottomColor: P.border, backgroundColor: P.dark ? P.th.panel2 : '#F3F5F9' }}>
      <Icon name={icon} size={16} color={color ?? P.blue} />
      <Text style={{ flex: 1, color: P.head, fontSize: 13.5, fontWeight: '800' }}>{title}</Text>{right}
    </View>
  );
}
const Square = ({ c, size = 12 }: { c: string; size?: number }) => <View style={{ width: size, height: size, borderRadius: 3, backgroundColor: c }} />;
function Toggle({ label, on, onPress, color }: { label: string; on: boolean; onPress: () => void; color?: string }) {
  const P = usePal();
  return (
    <Pressable accessibilityRole="button" accessibilityState={{ selected: on }} onPress={onPress}
      style={((s: any) => ({ flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 10, height: 26, borderRadius: 4, borderWidth: 1, borderColor: on ? (color ?? P.blue) : P.border, backgroundColor: on ? (color ?? P.blue) + '1A' : s.hovered ? P.alt : 'transparent', cursor: 'pointer' })) as any}>
      {!!color && <Square c={color} size={10} />}<Text style={{ color: on ? P.head : P.body, fontSize: 11.5, fontWeight: '700' }}>{label}</Text>
    </Pressable>
  );
}
function TopicTag({ topic }: { topic: Topic }) {
  const c = TOPIC[topic];
  return <View style={{ paddingHorizontal: 6, height: 17, borderRadius: 3, justifyContent: 'center', backgroundColor: c.color + '1F', minWidth: 46, alignItems: 'center' }}><Text style={{ color: c.color, fontSize: 9.5, fontWeight: '800', letterSpacing: 0.4 }}>{c.label.toUpperCase()}</Text></View>;
}
function ToneDot({ title }: { title: string }) {
  const P = usePal(), t = tone(title);
  return <View accessibilityLabel={t === 'up' ? 'Positive wording' : t === 'down' ? 'Negative wording' : 'Neutral wording'} style={{ width: 7, height: 7, borderRadius: 4, backgroundColor: t === 'up' ? P.th.buy : t === 'down' ? P.th.sell : P.border }} />;
}

// ---------- Hot Stories (top block)
function HotStories({ items, now }: { items: Item[]; now: number }) {
  const P = usePal();
  if (!items.length) return null;
  return (
    <Box>
      <BoxHead icon="flame" color="#F26A21" title="Hot Stories" right={<Text style={{ color: P.body, fontSize: 11 }}>Most market-moving headlines right now</Text>} />
      {items.map((h, i) => (
        <Pressable key={h.id} onPress={() => open(h.link)} style={((s: any) => ({ flexDirection: 'row', alignItems: 'flex-start', gap: 12, paddingHorizontal: 14, paddingVertical: 11, borderTopWidth: i ? 1 : 0, borderTopColor: P.border, backgroundColor: s.hovered ? P.alt : 'transparent', cursor: 'pointer' })) as any}>
          <Text style={{ width: 20, color: '#F26A21', fontSize: 18, fontWeight: '900', lineHeight: 22 }}>{i + 1}</Text>
          <View style={{ flex: 1, minWidth: 0, gap: 4 }}>
            <Text style={{ color: P.head, fontSize: 14.5, fontWeight: '800', lineHeight: 20 }} numberOfLines={2}>{h.title}</Text>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <TopicTag topic={h.topic} /><Text style={{ color: P.blue, fontSize: 11.5, fontWeight: '700', flexShrink: 1 }} numberOfLines={1}>{h.source}</Text><Text style={{ color: P.body, fontSize: 11.5 }}>{ago(h.t, now)}</Text>
            </View>
          </View>
          <ToneDot title={h.title} />
        </Pressable>
      ))}
    </Box>
  );
}

// ---------- the news list
function NewsList({ items, now, loading, err, retry }: { items: Item[]; now: number; loading: boolean; err: string; retry: () => void }) {
  const P = usePal();
  const [more, setMore] = useState(40);
  useEffect(() => setMore(40), [items.length]);
  const groups = useMemo(() => group(items.slice(0, more), now), [items, more, now]);
  return (
    <Box>
      <BoxHead icon="newspaper" title="News" right={<Text style={{ color: P.body, fontSize: 11.5 }}>{items.length} stories</Text>} />
      {loading && <Text style={{ color: P.body, fontSize: 13, padding: 16 }}>Loading headlines…</Text>}
      {!!err && (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, padding: 12, backgroundColor: P.th.sell + '12' }}>
          <Icon name="alert-circle" size={16} color={items.length ? P.th.gold : P.th.sell} />
          <Text style={{ flex: 1, color: P.head, fontSize: 12.5, lineHeight: 18 }}>{items.length ? `Showing saved stories. ${err}` : err}</Text>
          <Pressable onPress={retry} style={{ paddingHorizontal: 12, height: 28, borderRadius: 4, backgroundColor: P.blue, justifyContent: 'center', cursor: 'pointer' } as any}><Text style={{ color: P.th.onAccent, fontSize: 12, fontWeight: '700' }}>Try again</Text></Pressable>
        </View>
      )}
      {!loading && !err && !items.length && <Text style={{ color: P.body, fontSize: 13, padding: 16 }}>No stories match.</Text>}
      {groups.map(([day, list]) => (
        <View key={day}>
          <View style={{ paddingHorizontal: 14, height: 28, justifyContent: 'center', backgroundColor: P.dark ? P.th.panel2 : '#EEF1F6', borderTopWidth: 1, borderBottomWidth: 1, borderColor: P.border }}>
            <Text style={{ color: P.body, fontSize: 11, fontWeight: '800', letterSpacing: 0.6 }}>{day.toUpperCase()}</Text>
          </View>
          {list.map((h, i) => (
            <Pressable key={h.id} onPress={() => open(h.link)} style={((s: any) => ({ flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 14, paddingVertical: 9, borderTopWidth: i ? 1 : 0, borderTopColor: P.border, backgroundColor: s.hovered ? P.alt : 'transparent', cursor: 'pointer' })) as any}>
              <Text style={{ width: 40, color: P.body, fontSize: 11.5, fontWeight: '700' }}>{localTime(h.t)}</Text>
              <TopicTag topic={h.topic} />
              <View style={{ flex: 1, minWidth: 0 }}>
                <Text style={{ color: P.head, fontSize: 13.5, fontWeight: '600', lineHeight: 19 }} numberOfLines={2}>{h.title}</Text>
                <Text style={{ color: P.body, fontSize: 11.5 }} numberOfLines={1}>{h.source}</Text>
              </View>
              <ToneDot title={h.title} />
            </Pressable>
          ))}
        </View>
      ))}
      {items.length > more && (
        <Pressable onPress={() => setMore(more + 40)} style={((s: any) => ({ height: 42, alignItems: 'center', justifyContent: 'center', borderTopWidth: 1, borderTopColor: P.border, backgroundColor: s.hovered ? P.alt : 'transparent', cursor: 'pointer' })) as any}>
          <Text style={{ color: P.blue, fontSize: 12.5, fontWeight: '800' }}>Show more stories</Text>
        </Pressable>
      )}
    </Box>
  );
}

// ---------- the economic calendar (Forex Factory style: blue bar, one dense table, date column, impact squares)
const dayKey = (t: number) => { const d = new Date(t); return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate(); };
const keyOf = (offset: number, now: number) => { const d = new Date(now); d.setDate(d.getDate() + offset); return dayKey(d.getTime()); };
const labelOf = (offset: number, now: number) => { const d = new Date(now); d.setDate(d.getDate() + offset); return d; };

function Calendar({ active, now, term, w }: { active: boolean; now: number; term: string; w: number }) {
  const P = usePal(), th = P.th;
  const cal = useNews(active);
  const [imps, setImps] = useState<Impact[]>(['High', 'Medium', 'Low']), [cur, setCur] = useState('ALL');
  const [offset, setOffset] = useState(0), [weekView, setWeekView] = useState(false), [filters, setFilters] = useState(false);
  const narrow = w < 760;
  const flip = (k: Impact) => setImps(imps.includes(k) ? imps.filter((x) => x !== k) : [...imps, k]);
  const filtered = useMemo(() => cal.events.filter((e) => imps.includes(e.impact) && (cur === 'ALL' || e.cur === cur) && (!term || (e.title + ' ' + e.cur).toLowerCase().includes(term))), [cal.events, imps, cur, term]);
  const list = useMemo(() => (weekView ? filtered : filtered.filter((e) => dayKey(e.t) === keyOf(offset, now))), [filtered, weekView, offset, now]);
  const groups = useMemo(() => { const m = new Map<number, NewsEvent[]>(); for (const e of list) m.set(dayKey(e.t), [...(m.get(dayKey(e.t)) ?? []), e]); return [...m.entries()]; }, [list]);
  const hasActual = cal.events.some((e) => !!e.actual);
  const next = cal.events.find((e) => e.t >= now && imps.includes(e.impact) && (cur === 'ALL' || e.cur === cur));
  const risk = newsRisk(cur === 'ALL' ? null : [cur], cal.events, now);
  const rc = risk.level === 'danger' ? th.sell : risk.level === 'caution' ? th.gold : th.buy;
  const err = cal.err || (cal.state === 'error' ? 'Could not load the calendar.' : '');
  const barBg = P.dark ? '#1B2A4A' : '#DCE5F5', barLine = P.dark ? '#2C3F68' : '#B9C8E4', headBg = P.dark ? '#22345C' : '#C9D6EE';
  const day = labelOf(offset, now);
  const title = weekView ? 'This week' : offset === 0 ? `Today: ${day.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}` : day.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' });
  const barBtn = (label: string, onPress: () => void, opts?: { icon?: string; on?: boolean; dot?: string; hint?: string }) => (
    <Pressable accessibilityRole="button" accessibilityLabel={opts?.hint ?? label} onPress={onPress} style={((s: any) => ({ flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 12, height: 32, backgroundColor: opts?.on ? barLine : s.hovered ? barLine + 'AA' : 'transparent', borderLeftWidth: 1, borderLeftColor: barLine, cursor: 'pointer' })) as any}>
      {!!opts?.dot && <View style={{ width: 7, height: 7, borderRadius: 4, backgroundColor: opts.dot }} />}
      {!!opts?.icon && <Icon name={opts.icon} size={14} color={P.head} />}
      {!!label && <Text style={{ color: P.head, fontSize: 12.5, fontWeight: '600' }}>{label}</Text>}
    </Pressable>
  );
  const colW = { date: narrow ? 0 : 64, time: narrow ? 62 : 82, cur: narrow ? 42 : 76, imp: narrow ? 30 : 64, num: narrow ? 56 : 92 };
  const hd = (t: string, width?: number, right?: boolean, flex?: number) => <Text style={{ width, flex, color: P.head, fontSize: 12, fontWeight: '700', textAlign: right ? 'right' : 'left', paddingHorizontal: 4 }} numberOfLines={1}>{t}</Text>;
  return (
    <Box>
      {/* the blue bar: day arrows, Up Next, Filter */}
      <View style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: barBg, borderBottomWidth: 1, borderBottomColor: barLine, flexWrap: 'wrap' }}>
        <Pressable accessibilityLabel="Previous day" onPress={() => { setWeekView(false); setOffset(offset - 1); }} style={{ width: 32, height: 32, alignItems: 'center', justifyContent: 'center', cursor: 'pointer' } as any}><Icon name="chevron-back" size={16} color={P.head} /></Pressable>
        <Pressable onPress={() => { setWeekView(false); setOffset(0); }} accessibilityLabel="Go to today" style={{ paddingHorizontal: 14, height: 32, justifyContent: 'center', backgroundColor: barLine, cursor: 'pointer' } as any}><Text style={{ color: P.head, fontSize: 13, fontWeight: '800' }}>{title}</Text></Pressable>
        <Pressable accessibilityLabel="Next day" onPress={() => { setWeekView(false); setOffset(offset + 1); }} style={{ width: 32, height: 32, alignItems: 'center', justifyContent: 'center', cursor: 'pointer' } as any}><Icon name="chevron-forward" size={16} color={P.head} /></Pressable>
        <View style={{ flex: 1 }} />
        {barBtn('This week', () => setWeekView(!weekView), { on: weekView, icon: 'calendar-outline' })}
        {barBtn('Up Next', () => { setWeekView(false); setOffset(next ? Math.round((new Date(new Date(next.t).setHours(0, 0, 0, 0)).getTime() - new Date(new Date(now).setHours(0, 0, 0, 0)).getTime()) / 86400000) : 0); }, { dot: th.buy })}
        {barBtn('Filter', () => setFilters(!filters), { on: filters, icon: 'funnel-outline' })}
        {barBtn('', cal.reload, { icon: 'refresh', hint: 'Refresh calendar' })}
      </View>
      {filters && (
        <View style={{ padding: 10, gap: 8, borderBottomWidth: 1, borderBottomColor: P.border, backgroundColor: P.dark ? th.panel2 : '#F3F5F9' }}>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>{IMP.map((i) => <Toggle key={i.k} label={i.label} color={i.color} on={imps.includes(i.k)} onPress={() => flip(i.k)} />)}</View>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>{CURS.map((c) => <Toggle key={c} label={c} on={cur === c} onPress={() => setCur(c)} />)}</View>
        </View>
      )}
      {/* news window warning, same logic as before */}
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 12, paddingVertical: 8, backgroundColor: rc + '12', borderBottomWidth: 1, borderBottomColor: P.border }}>
        <Icon name={risk.level === 'clear' ? 'shield-checkmark' : 'warning'} size={16} color={rc} />
        <Text style={{ flex: 1, color: P.head, fontSize: 12, lineHeight: 17 }}>
          <Text style={{ fontWeight: '800', color: rc }}>{risk.level === 'danger' ? 'News window: stay out. ' : risk.level === 'caution' ? 'News is close: be careful. ' : 'No high-impact news right now. '}</Text>
          {next ? `Next: ${next.cur} ${next.title}, ${fmtIn((next.t - now) / 60000)} (${localTime12(next.t)}).` : cal.state === 'loading' ? 'Loading…' : 'No more events this week.'}
        </Text>
      </View>
      {/* column heads */}
      <View style={{ flexDirection: 'row', alignItems: 'center', height: 30, backgroundColor: headBg, borderBottomWidth: 1, borderBottomColor: barLine, paddingHorizontal: 6 }}>
        {!narrow && hd('Date', colW.date)}{hd(localTime12(now), colW.time)}{hd('Currency', colW.cur)}{hd('Impact', colW.imp)}{hd('', undefined, false, 1)}
        {hasActual && hd('Actual', colW.num, true)}{hd('Forecast', colW.num, true)}{hd('Previous', colW.num, true)}
      </View>
      {cal.state === 'loading' && !cal.events.length && <Text style={{ color: P.body, fontSize: 12.5, padding: 14 }}>Loading this week’s calendar…</Text>}
      {!!err && (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, padding: 12, backgroundColor: th.sell + '12' }}>
          <Icon name="alert-circle" size={16} color={cal.events.length ? th.gold : th.sell} />
          <Text style={{ flex: 1, color: P.head, fontSize: 12.5, lineHeight: 18 }}>{cal.events.length ? `Showing saved data. ${err}` : err}</Text>
          <Pressable onPress={cal.reload} style={{ paddingHorizontal: 12, height: 28, borderRadius: 4, backgroundColor: P.blue, justifyContent: 'center', cursor: 'pointer' } as any}><Text style={{ color: th.onAccent, fontSize: 12, fontWeight: '700' }}>Try again</Text></Pressable>
        </View>
      )}
      {cal.state === 'ok' && !groups.length && <Text style={{ color: P.body, fontSize: 12.5, padding: 16 }}>{weekView ? 'No events match these filters.' : 'No events on this day. Use the arrows or This week.'}</Text>}
      {groups.map(([k, items]) => {
        const d = new Date(items[0].t), wd = d.toLocaleDateString(undefined, { weekday: 'short' }), md = d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
        return (
          <View key={k}>
            {narrow && <View style={{ paddingHorizontal: 12, height: 26, justifyContent: 'center', backgroundColor: P.dark ? th.panel2 : '#EEF1F6' }}><Text style={{ color: P.body, fontSize: 11, fontWeight: '800', letterSpacing: 0.5 }}>{`${wd} ${md}`.toUpperCase()}</Text></View>}
            {items.map((e, i) => {
              const mins = (e.t - now) / 60000, past = mins < -15, isNext = !!next && next.id === e.id, hot = !past && e.impact === 'High' && mins <= 30;
              const prev = items[i - 1], sameTime = !!prev && prev.t === e.t;
              return (
                <View key={e.id} style={{ flexDirection: 'row', alignItems: 'center', minHeight: 36, paddingHorizontal: 6, borderTopWidth: i || narrow ? 1 : 0, borderTopColor: P.border, opacity: past ? 0.55 : 1, backgroundColor: hot ? th.sell + '10' : i % 2 ? (P.dark ? '#ffffff08' : '#00000005') : 'transparent' }}>
                  {!narrow && <View style={{ width: colW.date, paddingHorizontal: 4 }}>{i === 0 && <><Text style={{ color: P.head, fontSize: 12.5, fontWeight: '700' }}>{wd}</Text><Text style={{ color: P.head, fontSize: 12.5, fontWeight: '700' }}>{md}</Text></>}</View>}
                  <View style={{ width: colW.time, flexDirection: 'row', alignItems: 'center', gap: 3, paddingHorizontal: 4 }}>
                    {isNext && <View style={{ width: 0, height: 0, borderTopWidth: 4, borderBottomWidth: 4, borderLeftWidth: 6, borderTopColor: 'transparent', borderBottomColor: 'transparent', borderLeftColor: th.buy }} />}
                    {!sameTime && <Text style={{ color: P.body, fontSize: 12.5 }}>{localTime12(e.t)}</Text>}
                  </View>
                  <Text style={{ width: colW.cur, color: P.head, fontSize: 12.5, fontWeight: '700', paddingHorizontal: 4 }}>{e.cur}</Text>
                  <View style={{ width: colW.imp, paddingHorizontal: 4 }}><Square c={impColor(e.impact)} size={14} /></View>
                  <View style={{ flex: 1, minWidth: 0, paddingHorizontal: 4 }}>
                    <Text style={{ color: P.head, fontSize: 13, fontWeight: '500', lineHeight: 18 }} numberOfLines={2}>{e.title}</Text>
                    {!past && Math.abs(mins) < 600 && <Text style={{ color: hot ? th.sell : P.body, fontSize: 10.5, fontWeight: '700' }}>{fmtIn(mins)}</Text>}
                  </View>
                  {hasActual && <Text style={{ width: colW.num, color: P.head, fontSize: 12.5, fontWeight: '700', textAlign: 'right', paddingHorizontal: 4 }} numberOfLines={1}>{e.actual}</Text>}
                  <Text style={{ width: colW.num, color: P.head, fontSize: 12.5, textAlign: 'right', paddingHorizontal: 4 }} numberOfLines={1}>{e.forecast}</Text>
                  <Text style={{ width: colW.num, color: P.body, fontSize: 12.5, textAlign: 'right', paddingHorizontal: 4 }} numberOfLines={1}>{e.previous}</Text>
                </View>
              );
            })}
          </View>
        );
      })}
      <View style={{ height: 30, justifyContent: 'center', paddingHorizontal: 12, borderTopWidth: 1, borderTopColor: P.border, backgroundColor: P.dark ? th.panel2 : '#F3F5F9' }}>
        <Text style={{ color: P.body, fontSize: 10.5 }}>{cal.fetchedAt ? `Forex Factory data · updated ${localTime12(cal.fetchedAt)} · ` : ''}Times are in your time zone and can change.</Text>
      </View>
    </Box>
  );
}

export default function NewsHome({ active }: Props) {
  const P = usePal(), go = useGo(), w = useRealWindow().width;
  const [sub, setSub] = useState<Sub>('all'), [q, setQ] = useState(''), [now, setNow] = useState(Date.now());
  const fx = useHeadlines('forex', active), cr = useHeadlines('crypto', active), dv = useHeadlines('deriv', active);
  useEffect(() => { if (!active) return; setNow(Date.now()); const i = setInterval(() => setNow(Date.now()), 30000); return () => clearInterval(i); }, [active]);

  const term = q.trim().toLowerCase();
  const all: Item[] = useMemo(() => {
    const seen = new Set<string>(), out: Item[] = [];
    ([['forex', fx.items], ['crypto', cr.items], ['deriv', dv.items]] as [Topic, Headline[]][]).forEach(([topic, items]) => items.forEach((h) => {
      const k = h.title.toLowerCase().replace(/\W+/g, ' ').trim(); if (seen.has(k)) return; seen.add(k); out.push({ ...h, topic });
    }));
    return out.sort((a, b) => b.t - a.t);
  }, [fx.items, cr.items, dv.items]);
  const hot = useMemo(() => all.map((h) => {
    const age = (now - h.t) / 3600000, hits = (h.title.match(HOT) ?? []).length;
    return { h, score: hits * 2 + (age < 3 ? 3 : age < 12 ? 2 : age < 24 ? 1 : 0) };
  }).filter((x) => x.score >= 3).sort((a, b) => b.score - a.score || b.h.t - a.h.t).slice(0, 5).map((x) => x.h), [all, now]);

  const shown = useMemo(() => {
    let l = sub === 'hot' ? hot : sub === 'all' ? all : all.filter((h) => h.topic === sub);
    if (term) l = l.filter((h) => (h.title + ' ' + h.summary + ' ' + h.source).toLowerCase().includes(term));
    return l;
  }, [all, hot, sub, term]);
  const feeds = [fx, cr, dv];
  const loading = feeds.some((f) => f.loading) && !all.length;
  const err = !all.length ? (feeds.map((f) => f.err).find(Boolean) ?? '') : feeds.every((f) => f.err) ? feeds[0].err : '';
  const reloadAll = () => feeds.forEach((f) => f.reload());
  const stamp = Math.max(0, ...feeds.map((f) => f.at ?? 0));

  const pad = w >= 700 ? 32 : 16, wide = w >= 1120;
  return (
    <ScrollView style={{ flex: 1, backgroundColor: P.bg, display: active ? 'flex' : 'none' } as any} contentContainerStyle={{ flexGrow: 1 }} showsVerticalScrollIndicator={false}>
      <View style={{ flex: 1, width: '100%', maxWidth: SITE_MAX, alignSelf: 'center', paddingHorizontal: pad, paddingTop: 24, paddingBottom: 28, gap: 14 }}>
        <HeroBanner fx="news" icon="newspaper" tag="Market News" title="News" subtitle={`Live market headlines and the economic calendar in one place. See what is moving the markets, which releases carry high impact and exactly when they land in your own time zone${stamp ? ` · updated ${localTime(stamp)}` : ''}.`}
          features={[
            { icon: 'calendar-outline', title: 'Economic calendar', sub: 'Impact, forecast and previous' },
            { icon: 'flame-outline', title: 'Hot stories', sub: 'Ranked by market-moving keywords' },
            { icon: 'notifications-outline', title: 'High-impact alerts', sub: 'Get warned before big releases' },
          ]} />
        <Notices flush />
        {/* tabs and search */}
        <View style={{ flexDirection: 'row', alignItems: 'flex-end', flexWrap: 'wrap', gap: 14, borderBottomWidth: 1, borderBottomColor: P.border }}>
          <View style={{ flexDirection: 'row', gap: 2, marginLeft: wide ? 24 : 0 }}>
            {TABS.map((t) => {
              const on = sub === t.k;
              return (
                <Pressable key={t.k} accessibilityRole="tab" accessibilityState={{ selected: on }} onPress={() => setSub(t.k)} style={((s: any) => ({ flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 14, height: 40, borderBottomWidth: 3, borderBottomColor: on ? P.blue : 'transparent', backgroundColor: s.hovered && !on ? P.alt : 'transparent', cursor: 'pointer' })) as any}>
                  {t.k === 'hot' && <Icon name="flame" size={14} color="#F26A21" />}
                  <Text style={{ color: on ? P.blue : P.head, fontSize: 13.5, fontWeight: on ? '800' : '600' }}>{t.label}</Text>
                </Pressable>
              );
            })}
          </View>
          <View style={{ flex: 1 }} />
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, height: 34, paddingHorizontal: 10, marginBottom: 6, width: wide ? 320 : '100%', borderRadius: 4, borderWidth: 1, borderColor: P.border, backgroundColor: P.card }}>
            <Icon name="search" size={15} color={P.body} />
            <TextInput value={q} onChangeText={setQ} placeholder="Search news and events..." placeholderTextColor={P.body} style={{ flex: 1, color: P.head, fontSize: 12.5, outlineStyle: 'none' } as any} />
            {!!q && <Pressable onPress={() => setQ('')} hitSlop={8}><Icon name="close-circle" size={15} color={P.body} /></Pressable>}
            <Pressable onPress={reloadAll} hitSlop={8} accessibilityLabel="Refresh news" style={{ cursor: 'pointer' } as any}><Icon name="refresh" size={15} color={P.blue} /></Pressable>
          </View>
        </View>

        {/* body: the calendar table first (full width, like Forex Factory), then Hot Stories and the news list */}
        <Calendar active={active} now={now} term={term} w={w} />
        <View style={{ flexDirection: wide ? 'row' : 'column', gap: 14, alignItems: 'flex-start' }}>
          {sub !== 'hot' && !term && <View style={{ width: wide ? 520 : '100%' }}><HotStories items={hot} now={now} /></View>}
          <View style={{ flex: 1, width: wide ? undefined : '100%', minWidth: 0 }}>
            <NewsList items={shown} now={now} loading={loading} err={err} retry={reloadAll} />
          </View>
        </View>

        <Note icon="notifications-outline" title="Never miss a high-impact release" tone={P.blue} right={<Pressable onPress={() => go(6)} style={((s: any) => ({ paddingHorizontal: 16, height: 32, borderRadius: 4, justifyContent: 'center', backgroundColor: P.blue, opacity: s.hovered ? 0.9 : 1, cursor: 'pointer' })) as any}><Text style={{ color: P.th.onAccent, fontSize: 12.5, fontWeight: '700' }}>Set News Alerts</Text></Pressable>}>Get warned before high-impact news. Turn on news alerts in Settings.</Note>
        <Fineprint>The dot beside a headline is a keyword hint (green positive, red negative), not a trading signal. Hot Stories ranks recent headlines by market-moving keywords. Educational tool, not financial advice.</Fineprint>
      </View>
      <Footer w={w} go={go} />
    </ScrollView>
  );
}
