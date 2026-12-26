import React, { useEffect, useMemo, useState } from 'react';
import { View, Text, ScrollView } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useApp } from './store';
import { TFS, watchCandles, Candle, symOf, spreadOf } from './markets';
import { trend } from './proAnalysis';
import { build, track, zonesOf, isOpen, grade, HIGHER, Setup, Zone } from './signal';
import { read } from './candleRead';

// Candles of every timeframe for one pair, plus its saved (locked) setup.
export function useProSignal(symId: string, tf = '900', reload = 0) {
  const [feed, setFeed] = useState<{ sym: string; d: Record<string, Candle[]> }>({ sym: symId, d: {} });
  const [saved, setSaved] = useState<{ key: string; s: Setup | null } | null>(null);
  const key = `pro_sig_v3:${symId}:${tf}`; // each timeframe keeps its own setup
  useEffect(() => {
    let off = false;
    setFeed({ sym: symId, d: {} });
    const stops = TFS.map((f) => watchCandles(symId, +f.k, (c) => { if (!off) setFeed((o) => ({ sym: symId, d: { ...(o.sym === symId ? o.d : {}), [f.k]: c } })); }, () => {}, undefined, f.k === '900' ? 1000 : 400));
    return () => { off = true; stops.forEach((s: any) => typeof s === 'function' && s()); };
  }, [symId, reload]); // reload: the Refresh button reads the candles again
  useEffect(() => {
    let off = false;
    AsyncStorage.getItem(key).then((v) => { if (!off) setSaved({ key, s: v ? JSON.parse(v) : null }); }).catch(() => { if (!off) setSaved({ key, s: null }); });
    return () => { off = true; };
  }, [key]);
  const data = feed.sym === symId ? feed.d : {};
  const c = data[tf] ?? [], [h1, h2] = HIGHER[tf] ?? HIGHER['900'];
  const spread = spreadOf(symId)?.abs;
  const fresh = useMemo(() => build(c, data[h1] ?? [], data[h2] ?? [], +tf, Date.now() / 1000, { symbol: symId, spread }), [data[tf], data[h1], data[h2], tf, symId, spread]);
  const zones = useMemo(() => TFS.map((f) => ({ ...f, trend: data[f.k] ? trend(data[f.k]) : null, z: data[f.k] ? zonesOf(data[f.k]) : null, r: data[f.k] ? read(data[f.k]) : null })), [feed]);
  const ready = saved?.key === key;
  let setup = ready && saved!.s ? track(saved!.s, c, +tf) : null;
  // an unfilled order is dropped when both higher timeframes turn against it
  if (setup?.status === 'waiting' && fresh.dir === -setup.side) setup = { ...setup, status: 'cancelled' };
  const next = fresh.setup;
  if (ready && next) {
    const done = !!setup && !isOpen(setup) && setup.zt !== next.zt;
    // price left early and built a newer, closer zone: move the UNFILLED order to it (a filled trade never moves)
    const closer = setup?.status === 'waiting' && next.side === setup.side && next.zt > setup.zt && next.side * (next.entry - setup.entry) > 0;
    if (!setup || done || closer) setup = next;
  }
  const stamp = setup ? JSON.stringify(setup) : '';
  useEffect(() => {
    if (!ready || !setup || JSON.stringify(saved!.s) === stamp) return;
    setSaved({ key, s: setup });
    AsyncStorage.setItem(key, stamp).catch(() => {});
  }, [stamp]);
  const last = c.length ? c[c.length - 1].c : 0;
  const dec = last >= 1000 ? 2 : last >= 20 ? 3 : 5;
  return { sym: symOf(symId), tf, data, setup, checks: fresh.checks, zones, dec, last, loading: !ready || !fresh.checks.length };
}
export type ProSig = ReturnType<typeof useProSignal>;

export function signalTitle(p: ProSig) {
  const s = p.setup;
  if (!s) return p.loading ? 'Loading…' : 'No trade: rules not met';
  const side = s.side > 0 ? 'Buy' : 'Sell', label = TFS.find((f) => f.k === p.tf)?.label ?? '';
  return `${label}: ` + { waiting: `${side} limit: waiting for entry`, active: `${side} trade active${s.tp1Hit ? ', TP1 hit' : ''}`, won: `${side} closed: TP2 hit`, lost: `${side} closed: stop hit${s.tp1Hit ? ' after TP1' : ''}`, missed: `${side} missed: price left without filling`, expired: `${side} expired without filling`, cancelled: `${side} cancelled: trend turned` }[s.status];
}

export function signalLevels(p: ProSig, th: any) {
  const s = p.setup;
  return s && isOpen(s) ? [{ label: 'Entry', price: s.entry, color: th.accent }, { label: 'SL', price: s.sl, color: th.sell }, { label: 'TP1', price: s.tp1, color: th.buy }, { label: 'TP2', price: s.tp2, color: th.buy }] : [];
}

// Boxes for the timeframe on the chart.
export function signalZones(p: ProSig, tf: string, th: any) {
  const z = p.zones.find((r) => r.k === tf)?.z;
  const box = (q: Zone | null | undefined, label: string, color: string, ob = false) => (q ? [{ ...q, label, color, ob }] : []);
  const s = p.setup;
  const poi = s && isOpen(s) && s.zlo !== undefined && tf === p.tf ? box({ lo: s.zlo, hi: s.zhi!, t: s.zt }, 'Signal zone', th.accent, true) : [];
  return [...poi, ...box(z?.demand, 'Demand', th.buy), ...box(z?.supply, 'Supply', th.sell), ...box(z?.bullOb, 'Bullish OB', th.buy, true), ...box(z?.bearOb, 'Bearish OB', th.sell, true), ...box(z?.bullFvg, 'Bullish FVG', th.buy, true), ...box(z?.bearFvg, 'Bearish FVG', th.sell, true)];
}

// ICT kill zones in UTC (they shift by an hour with daylight saving).
const killZone = () => {
  const h = new Date().getUTCHours(), d = new Date().getUTCDay();
  if (d === 0 || d === 6) return 'Weekend: no kill zone.';
  return h >= 7 && h < 10 ? 'Now: London kill zone.' : h >= 12 && h < 15 ? 'Now: New York kill zone.' : 'Outside the London (07–10 UTC) and New York (12–15 UTC) kill zones.';
};

export function SignalPanel({ p }: { p: ProSig }) {
  const { th } = useApp();
  const s = p.setup && isOpen(p.setup) ? p.setup : null, f = (v: number) => v.toFixed(p.dec);
  const box = { backgroundColor: th.panel, borderColor: th.line, borderWidth: 1, borderRadius: 6, padding: 14, gap: 8 };
  const text = { color: th.text, fontSize: 13 }, dim = { color: th.dim, fontSize: 12 };
  const zone = (q: Zone | null) => (q ? `${f(q.lo)} – ${f(q.hi)}` : '—');
  const pair = (a: Zone | null, b: Zone | null) => (
    <View style={{ width: 170 }}><Text style={{ color: th.buy, fontSize: 12 }}>{'▲ ' + zone(a)}</Text><Text style={{ color: th.sell, fontSize: 12 }}>{'▼ ' + zone(b)}</Text></View>
  );
  return (
    <View style={{ gap: 12 }}>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
        {([['Entry', s?.entry, th.accent], ['Stop loss', s?.sl, th.sell], ['TP1 (1:2)', s?.tp1, th.buy], ['TP2 (1:3)', s?.tp2, th.buy]] as const).map(([l, v, c]) => (
          <View key={l} style={[box, { flexGrow: 1, flexBasis: 140, borderTopWidth: 3, borderTopColor: c }]}>
            <Text style={dim}>{l}</Text><Text style={[text, { fontSize: 17, fontWeight: '800' }]}>{v === undefined ? '—' : f(v)}</Text>
          </View>
        ))}
      </View>
      <View style={box}>
        <Text style={[text, { fontSize: 15, fontWeight: '800' }]}>{s ? (s.status === 'active' ? 'Trade is running: levels are locked' : 'Waiting order') : 'Trade rules'}</Text>
        {!!s && <Text style={dim}>Set {new Date(s.t * 1000).toLocaleString()}. A filled trade never moves. An unfilled order moves only to a newer, closer zone.</Text>}
        {!s && p.checks.map((c) => <Text key={c.text} style={[text, { color: c.ok ? th.buy : th.sell }]}>{(c.ok ? '✓ ' : '✗ ') + c.text}</Text>)}
        {!!s?.extra?.length && <Text style={[text, { fontWeight: '800' }]}>Setup grade {grade(s)}</Text>}
        {s?.extra?.map((c) => <Text key={c.text} style={[text, { color: c.ok ? th.buy : th.dim }]}>{(c.ok ? '✓ ' : '○ ') + c.text}</Text>)}
        {p.sym.cat !== 'deriv' && p.sym.cat !== 'crypto' && <Text style={dim}>{killZone()}</Text>}
        <Text style={dim}>These rules are not backtested and can lose. Risk only a small part of your account. Not financial advice.</Text>
      </View>
      <View style={box}>
        <Text style={[text, { fontSize: 15, fontWeight: '800' }]}>Zones on every timeframe</Text>
        <Text style={dim}>▲ buy side below price, ▼ sell side above price. These update when a candle closes.</Text>
        <ScrollView horizontal>
          <View>
            <View style={{ flexDirection: 'row', paddingVertical: 6 }}>
              <Text style={[dim, { width: 90 }]}>Timeframe</Text>{['Supply / demand', 'Order block', 'Fair value gap', 'Structure', 'Candle / chart pattern'].map((h) => <Text key={h} style={[dim, { width: 170 }]}>{h}</Text>)}
            </View>
            {p.zones.map((r) => (
              <View key={r.k} style={{ flexDirection: 'row', paddingVertical: 8, borderTopWidth: 1, borderTopColor: th.line }}>
                <View style={{ width: 90 }}><Text style={[text, { fontWeight: '800' }]}>{r.label}</Text><Text style={dim}>{r.trend === null ? '…' : r.trend > 0 ? 'Up' : r.trend < 0 ? 'Down' : 'Sideways'}</Text></View>
                {pair(r.z?.demand ?? null, r.z?.supply ?? null)}{pair(r.z?.bullOb ?? null, r.z?.bearOb ?? null)}{pair(r.z?.bullFvg ?? null, r.z?.bearFvg ?? null)}
                <Text style={[text, { width: 170, color: r.r?.dir === 1 ? th.buy : r.r?.dir === -1 ? th.sell : th.dim }]}>{r.r?.structure ?? '…'}</Text>
                <Text style={[text, { width: 170 }]}>{r.r?.pattern ?? '…'}</Text>
              </View>
            ))}
          </View>
        </ScrollView>
      </View>
    </View>
  );
}
