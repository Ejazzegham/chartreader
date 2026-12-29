import React, { useEffect, useMemo, useState } from 'react';
import { View, Text, Pressable } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useApp } from './store';
import IndicatorChart from './IndicatorChart';
import { Candle, watchCandles, symOf } from './markets';
import { analyze, validate, spikeStats, finished, Setup } from './engine';

const PROFILES = { Scalping: ['3600', '900', '60'], Intraday: ['14400', '3600', '300'], Swing: ['86400', '14400', '900'] };
const NAME: Record<string, string> = { '60': 'M1', '300': 'M5', '900': 'M15', '3600': 'H1', '14400': 'H4', '86400': 'D1' };
const LAYERS = ['Structure', 'Liquidity', 'Zones', 'Trade'] as const;

export function EngineDesk({ symId, dec, width, reload }: { symId: string; dec: number; width: number; reload: number }) {
  const { th } = useApp();
  const [mode, setMode] = useState<keyof typeof PROFILES>('Intraday');
  const [view, setView] = useState(1);
  const [off, setOff] = useState<string[]>([]);
  const [data, setData] = useState<{ key: string; d: Candle[][] }>({ key: '', d: [] });
  const [locked, setLocked] = useState<{ key: string; s: Setup } | null>(null);
  const tfs = PROFILES[mode], key = `engine:${symId}:${mode}`;
  useEffect(() => {
    const d: Candle[][] = [[], [], []];
    const stops: any[] = tfs.map((k, i) => watchCandles(symId, +k, (c) => { d[i] = c; setData({ key, d: [...d] }); }, () => {}, undefined, 500));
    return () => stops.forEach((s) => typeof s === 'function' && s());
  }, [key, reload]);
  useEffect(() => { AsyncStorage.getItem(key).then((v) => v && setLocked({ key, s: JSON.parse(v) })).catch(() => {}); }, [key]);

  const ready = data.key === key && tfs.every((_, i) => (data.d[i]?.length ?? 0) > 60);
  const a = useMemo(() => (ready ? data.d.map(analyze) : null), [data, ready]);
  const full = `${symId} ${symOf(symId).name}`; // the name is what marks Boom / Crash / DEX pairs
  const res = a ? validate(full, a) : null;
  const sp = a ? spikeStats(full, a[2].c) : null;
  const missing = res?.checks.filter((c) => !c.ok).map((c) => c.text.toLowerCase()) ?? [];
  const entryC = data.d[2] ?? [], stale = !ready || Date.now() / 1000 - entryC[entryC.length - 1].t > +tfs[2] * 3;
  const held = locked?.key === key && !(ready && finished(locked.s, entryC)) ? locked.s : null;
  const setup = held ?? (!stale ? res?.setup ?? null : null);
  useEffect(() => {
    if (!held && setup && !finished(setup, entryC)) { setLocked({ key, s: setup }); AsyncStorage.setItem(key, JSON.stringify(setup)).catch(() => {}); }
  }, [setup?.t, key]);

  const x = a?.[view], f = (v: number) => v.toFixed(dec), on = (l: string) => !off.includes(l);
  const color = { struct: '#3b82f6', liq: '#f59e0b', bull: th.buy, bear: th.sell };
  const zones = x && on('Zones') ? (['OB', 'FVG', 'IFVG', 'Breaker'] as const).flatMap((kind) => ([1, -1] as const).flatMap((side) => {
    const z = x.pois.filter((p) => p.kind === kind && p.side === side).pop();
    return z ? [{ lo: z.lo, hi: z.hi, t: z.t, ob: kind === 'OB', label: `${side > 0 ? 'Bull' : 'Bear'} ${kind}`, color: kind.includes('FVG') ? '#a855f7' : side > 0 ? th.buy : th.sell }] : [];
  })) : [];
  const levels = [
    ...(x && on('Liquidity') ? [['PDH', x.pdh], ['PDL', x.pdl], ['EQ 50%', x.eq]].flatMap(([label, price]) => (price == null ? [] : [{ label: label as string, price: price as number, color: color.liq }])) : []),
    ...(setup && on('Trade') ? [{ label: setup.side > 0 ? 'BUY' : 'SELL', price: setup.entry, color: th.accent }, { label: 'SL', price: setup.sl, color: th.sell }, ...setup.tps.map((price, i) => ({ label: `TP${i + 1}`, price, color: th.buy }))] : []),
  ];
  const marks = x ? x.marks.filter((m) => on(m.color === 'liq' ? 'Liquidity' : 'Structure')).slice(-14).map((m) => ({ ...m, color: color[m.color] })) : [];

  const status = !ready ? 'Loading candles…' : held ? 'CONFIRMED' : stale ? 'Market closed or prices are old' : setup ? 'CONFIRMED' : 'WAIT FOR CONFIRMATION';
  const chip = (label: string, active: boolean, press: () => void) => (
    <Pressable key={label} accessibilityRole="button" onPress={press} style={{ paddingVertical: 8, paddingHorizontal: 14, borderRadius: 8, borderWidth: 1, borderColor: active ? th.accent : th.line, backgroundColor: th.panel }}>
      <Text style={{ color: active ? th.accent : th.dim, fontWeight: '700', fontSize: 12.5 }}>{label}</Text>
    </Pressable>
  );
  const row = { flexDirection: 'row' as const, flexWrap: 'wrap' as const, gap: 8 };
  const card = { backgroundColor: th.panel, borderColor: th.line, borderWidth: 1, borderRadius: 12, padding: 16, gap: 8 };
  const line = (k: string, v: string) => <View key={k} style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 12 }}><Text style={{ color: th.dim }}>{k}</Text><Text style={{ color: th.text, fontWeight: '700' }}>{v}</Text></View>;
  const word = (d: number) => (d > 0 ? 'Bullish' : d < 0 ? 'Bearish' : 'Sideways');
  return (
    <View style={{ gap: 12 }}>
      <View style={row}>{(Object.keys(PROFILES) as (keyof typeof PROFILES)[]).map((m) => chip(m, m === mode, () => setMode(m)))}</View>
      <View style={row}>{tfs.map((k, i) => chip(`${NAME[k]}  ${a ? word(a[i].trend) : '…'}`, i === view, () => setView(i)))}</View>
      <View style={row}>{LAYERS.map((l) => chip(l, on(l), () => setOff(on(l) ? [...off, l] : off.filter((o) => o !== l))))}</View>
      {width > 80 && (data.d[view]?.length ?? 0) > 1 && data.key === key && <IndicatorChart key={`${key}:${view}`} data={data.d[view]} width={width} dec={dec} height={480} gran={+tfs[view]} zones={zones} levels={levels} marks={marks} />}
      <View style={card}>
        <Text style={{ color: setup ? (setup.side > 0 ? th.buy : th.sell) : th.text, fontSize: 22, fontWeight: '900' }}>{setup ? `${setup.side > 0 ? 'BUY' : 'SELL'}: ${status}` : status}</Text>
        {!!a && line('Bias', res?.side ? (res.side > 0 ? 'BUY' : 'SELL') : 'None')}
        {!!x && line('Structure', x.event ? `${word(x.trend)} ${x.event}` : '—')}
        {!!x && line('Liquidity', x.sweep ? (x.sweep.side > 0 ? 'Sell-side swept' : 'Buy-side swept') : 'No sweep')}
        {!!res?.poi && line('POI', `${res.poi.kind} ${f(res.poi.lo)} – ${f(res.poi.hi)}`)}
        {!!setup && [line('Entry', f(setup.entry)), line('Stop loss', f(setup.sl)), ...setup.tps.map((v, i) => line(`TP${i + 1}  (1:${(Math.abs(v - setup.entry) / Math.abs(setup.entry - setup.sl)).toFixed(1)})`, f(v)))]}
        {!!sp && line(`Spikes in last ${sp.sample} ${NAME[tfs[2]]} candles`, `${sp.count}`)}
        {!!sp && sp.every !== null && line('Average gap', `${sp.every} candles`)}
        {!!sp && sp.since !== null && line('Since last spike', `${sp.since} candles`)}
        {!!res && !setup && !stale && <Text style={{ color: th.text, fontSize: 13 }}>{!res.side ? 'No clear trend on the higher timeframes, so there is no trade.' : missing.length ? `A ${res.side > 0 ? 'buy' : 'sell'} is still waiting for: ${missing.join(', ')}.` : 'All checks passed.'}</Text>}
        {!setup && res?.checks.map((c) => <Text key={c.text} style={{ color: c.ok ? th.buy : th.dim, fontSize: 12.5 }}>{(c.ok ? '✓ ' : '○ ') + c.text}</Text>)}
        <Text style={{ color: th.dim, fontSize: 11 }}>Not backtested yet. For study only, not financial advice.</Text>
      </View>
    </View>
  );
}
