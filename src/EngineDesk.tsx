import React, { useEffect, useMemo, useState } from 'react';
import { View, Text, Pressable } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useApp } from './store';
import IndicatorChart from './IndicatorChart';
import { Candle, watchCandles, symOf, TFS } from './markets';
import { analyze, validate, spikeStats, finished, Setup } from './engine';

const PROFILES = { Scalping: ['3600', '900', '60'], Intraday: ['14400', '3600', '300'], Swing: ['86400', '14400', '900'] };
const NAME: Record<string, string> = Object.fromEntries(TFS.map((t) => [t.k, t.label]));
const LAYERS = ['Structure', 'Liquidity', 'Zones', 'Trade'] as const;

export function EngineDesk({ symId, dec, width, reload }: { symId: string; dec: number; width: number; reload: number }) {
  const { th } = useApp();
  const [mode, setMode] = useState<keyof typeof PROFILES>('Intraday');
  const [view, setView] = useState('3600'); // timeframe on the chart
  const [off, setOff] = useState<string[]>([]);
  const [data, setData] = useState<{ sym: string; d: Record<string, Candle[]> }>({ sym: '', d: {} });
  const [locked, setLocked] = useState<{ key: string; s: Setup } | null>(null);
  const tfs = PROFILES[mode], key = `engine:${symId}:${mode}`;
  useEffect(() => { // every timeframe of the pair, so switching is instant
    const d: Record<string, Candle[]> = {};
    setData({ sym: symId, d: {} });
    const stops: any[] = TFS.map((t) => watchCandles(symId, +t.k, (c) => { d[t.k] = c; setData({ sym: symId, d: { ...d } }); }, () => {}, undefined, 500));
    return () => stops.forEach((x) => typeof x === 'function' && x());
  }, [symId, reload]);
  useEffect(() => { AsyncStorage.getItem(key).then((v) => v && setLocked({ key, s: JSON.parse(v) })).catch(() => {}); }, [key]);

  const all = useMemo(() => Object.fromEntries((data.sym === symId ? Object.entries(data.d) : []).filter(([, c]) => c.length > 60).map(([k, c]) => [k, analyze(c)])), [data, symId]);
  const ready = tfs.every((k) => !!all[k]);
  const a = ready ? tfs.map((k) => all[k]) : null;
  const full = `${symId} ${symOf(symId).name}`; // the name is what marks Boom / Crash / DEX pairs
  const res = a ? validate(full, a) : null;
  const sp = a ? spikeStats(full, a[2].c) : null;
  const missing = res?.checks.filter((c) => !c.ok).map((c) => c.text.toLowerCase()) ?? [];
  const entryC = (data.sym === symId && data.d[tfs[2]]) || [], stale = !ready || Date.now() / 1000 - entryC[entryC.length - 1].t > +tfs[2] * 3;
  const held = locked?.key === key && !(ready && finished(locked.s, entryC)) ? locked.s : null;
  const setup = held ?? (!stale ? res?.setup ?? null : null);
  useEffect(() => {
    if (!held && setup && !finished(setup, entryC)) { setLocked({ key, s: setup }); AsyncStorage.setItem(key, JSON.stringify(setup)).catch(() => {}); }
  }, [setup?.t, key]);

  const x = all[view], shown = (data.sym === symId && data.d[view]) || [], f = (v: number) => v.toFixed(dec), on = (l: string) => !off.includes(l);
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
  const row = { flexDirection: 'row' as const, flexWrap: 'wrap' as const, alignItems: 'center' as const, gap: 8 };
  const caption = { color: th.dim, fontSize: 11, fontWeight: '700' as const, letterSpacing: 0.6 };
  const tone = (d?: number) => (d === undefined ? th.dim : d > 0 ? th.buy : d < 0 ? th.sell : th.dim);
  const dot: Record<string, string> = { Structure: color.struct, Liquidity: color.liq, Zones: '#a855f7', Trade: th.buy };
  const agree = a && res?.side ? a.filter((v) => v.trend === res.side).length : 0;
  const card = { backgroundColor: th.panel, borderColor: th.line, borderWidth: 1, borderRadius: 12, padding: 16, gap: 8 };
  const line = (k: string, v: string) => <View key={k} style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 12 }}><Text style={{ color: th.dim }}>{k}</Text><Text style={{ color: th.text, fontWeight: '700' }}>{v}</Text></View>;
  const word = (d: number) => (d > 0 ? 'Bullish' : d < 0 ? 'Bearish' : 'Sideways');
  return (
    <View style={{ gap: 12 }}>
      <View style={[card, { padding: 12, gap: 12 }]}>
        <View style={[row, { justifyContent: 'space-between' }]}>
          <View style={{ flexDirection: 'row', backgroundColor: th.panel2, borderRadius: 10, padding: 4, gap: 4 }}>
            {(Object.keys(PROFILES) as (keyof typeof PROFILES)[]).map((m) => (
              <Pressable key={m} accessibilityRole="tab" accessibilityState={{ selected: m === mode }} onPress={() => { setMode(m); setView(PROFILES[m][1]); }} style={{ paddingVertical: 8, paddingHorizontal: 18, borderRadius: 8, backgroundColor: m === mode ? th.accent : 'transparent' }}>
                <Text style={{ color: m === mode ? th.onAccent : th.dim, fontWeight: '800', fontSize: 13 }}>{m}</Text>
              </Pressable>
            ))}
          </View>
          <Text style={{ color: th.dim, fontSize: 12 }}>{`Analysis: ${tfs.map((k) => NAME[k]).join(' → ')}${res?.side ? `  ·  ${agree}/3 agree` : ''}`}</Text>
        </View>
        <Text style={caption}>TIMEFRAME</Text>
        <View style={[row, { gap: 6 }]}>
          {TFS.map((t) => {
            const on1 = t.k === view, d = all[t.k]?.trend;
            return (
              <Pressable key={t.k} accessibilityRole="button" accessibilityState={{ selected: on1 }} onPress={() => setView(t.k)} style={{ flexGrow: 1, flexBasis: 64, alignItems: 'center', paddingVertical: 8, borderRadius: 8, borderWidth: 1, borderColor: on1 ? th.accent : th.line, backgroundColor: on1 ? th.panel2 : th.panel }}>
                <Text style={{ color: on1 ? th.accent : th.text, fontWeight: '800', fontSize: 13 }}>{t.label}</Text>
                <Text style={{ color: tone(d), fontSize: 11, fontWeight: '700' }}>{d === undefined ? '…' : d > 0 ? '▲ Bull' : d < 0 ? '▼ Bear' : '— Flat'}</Text>
              </Pressable>
            );
          })}
        </View>
        <View style={[row, { borderTopWidth: 1, borderTopColor: th.line, paddingTop: 10, gap: 16 }]}>
          <Text style={caption}>SHOW ON CHART</Text>
          {LAYERS.map((l) => (
            <Pressable key={l} accessibilityRole="switch" accessibilityState={{ checked: on(l) }} onPress={() => setOff(on(l) ? [...off, l] : off.filter((o) => o !== l))} style={{ flexDirection: 'row', alignItems: 'center', gap: 6, paddingVertical: 4 }}>
              <View style={{ width: 12, height: 12, borderRadius: 3, borderWidth: 2, borderColor: dot[l], backgroundColor: on(l) ? dot[l] : 'transparent' }} />
              <Text style={{ color: on(l) ? th.text : th.dim, fontWeight: '700', fontSize: 12.5 }}>{l}</Text>
            </Pressable>
          ))}
        </View>
      </View>
      {width > 80 && shown.length > 1 && <IndicatorChart key={`${symId}:${view}`} data={shown} width={width} dec={dec} height={480} gran={+view} zones={zones} levels={levels} marks={marks} />}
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
