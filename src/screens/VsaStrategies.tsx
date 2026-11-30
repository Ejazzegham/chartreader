import React, { useEffect, useMemo, useState } from 'react';
import { View, Text, Switch } from 'react-native';
import { useWindowDimensions } from '../win';
import { useApp } from '../store';
import { Card, Dim, Body, Btn, Badge, SectionTitle, TimeframeBar } from '../ui';
import IndicatorChart from '../IndicatorChart';
import { BodyProps } from '../embed';
import { symOf, watchCandles, quotes, Candle, sourceLabel, fxWeekendClosed } from '../markets';
import { tickAgeSec, clockSkewMs, nowSrv } from '../clock';
import { hasRealVolume, volMissingNote, volLabel } from '../volume';
import { VSA_COUNT, VSA_MIN_BARS, volumeTail, vsaZoneSetup, vsaScalpSetup, VSA_SCALP_GRAN } from '../vsaLive';

// Two volume-spread-analysis methods, shown LIVE on the pair chosen on the Analysis page (the same two methods are in the Scanner):
//   vsazone = VSA Zone: H1 zone (FVG on an ultra-volume candle / order block on a no-supply candle) + lower-timeframe confirmation (src/vsaStrategy.ts)
//   vsam1   = VSA 1-Minute Scalp: 1-minute retracement scalp (src/vsaScalpM1.ts)
// No back-test and no CSV: the page shows the signal that has just formed (if any), with entry, stop and targets. Educational tool, not financial advice.
const ZONE_TFS = [{ k: '60', label: 'M1' }, { k: '180', label: 'M3' }, { k: '300', label: 'M5' }];

export default function VsaStrategies({ on, symId = 'frxEURUSD', method = 'vsazone' }: BodyProps) {
  const { th } = useApp();
  const { width } = useWindowDimensions();
  const m1 = method === 'vsam1';
  const [tf, setTf] = useState('300');
  const [data, setData] = useState<Candle[]>([]);
  const [err, setErr] = useState('');
  const [nonce, setNonce] = useState(0);
  const [noBias, setNoBias] = useState(false);
  const [sess, setSess] = useState(true), [htf, setHtf] = useState(true), [ema, setEma] = useState(false);
  const [src, setSrc] = useState(''), [, clockTick] = useState(0);
  useEffect(() => { if (!on) return; const i = setInterval(() => clockTick((n) => n + 1), 1000); return () => clearInterval(i); }, [on]);

  const gran = m1 ? VSA_SCALP_GRAN : Number(tf);

  // live candles only while this method is open; a new pair, timeframe or method restarts the stream (the volume feed merges volume into them)
  useEffect(() => {
    if (!on) return;
    setData([]); setErr(''); setSrc('');
    return watchCandles(symId, gran, (c) => { setErr(''); setData(c); }, setErr, (s) => setSrc(s), VSA_COUNT);
  }, [on, symId, gran, nonce]);

  // volume only reaches back a few hours / days: use the newest candles that have it, and say so (instead of "no volume" for the whole chart)
  const used = useMemo(() => volumeTail(data), [data]);
  const volOk = used.length >= VSA_MIN_BARS && hasRealVolume(used);
  const setup = useMemo(() => {
    if (!on || !volOk) return null;
    return m1 ? vsaScalpSetup(data, 0, { sessionOnly: sess, useHtfTrend: htf, useEma: ema }) : vsaZoneSetup(data, gran, 0, { useBias: !noBias });
  }, [on, volOk, data, m1, gran, noBias, sess, htf, ema]);

  const sym = symOf(symId);
  const dec = quotes[symId]?.dec ?? (data.length && data[data.length - 1].c >= 100 ? 2 : 5);
  const f = (n: number) => (isFinite(n) ? (Math.abs(n) < 10 ? n.toFixed(Math.max(dec, 4)) : n.toFixed(2)) : '-');
  const levels = setup ? [{ label: 'Entry', price: setup.entry, color: th.accent }, { label: 'SL', price: setup.sl, color: th.sell }, { label: 'TP1', price: setup.tps[0], color: th.buy }, { label: 'Target', price: setup.tps[1], color: th.buy }] : [];

  // the price this page works with, where it comes from and how old it is (so a difference to another site can be explained at a glance)
  const live = data.length ? data[data.length - 1].c : NaN;
  const age = tickAgeSec(symId), skew = clockSkewMs();
  const closedMkt = /^frx/.test(symId) && fxWeekendClosed(new Date(nowSrv()));
  const slow = !closedMkt && src === 'deriv' && age !== undefined && age > 20;
  const srcName = sourceLabel(symId, src);

  const title = m1 ? 'VSA 1-Minute Scalp' : 'VSA Zone + lower-timeframe confirmation';
  const how = m1
    ? 'Bullish structure with a protected low. Price pulls back (a body close under the last buy candle low). The biggest-volume candle of the pullback must be a sell candle. Then a low-volume momentum candle closes above its high. Stop under the pullback low. The mirror image gives sells.'
    : 'The H1 structure gives the bias. H1 zones: a fair value gap touched by an ultra-high-volume candle, or an order block on a no-supply candle. Wait for price to return into the zone, then confirm on the lower timeframe (VSA break, no-supply sweep or CISD).';

  const toggle = (label: string, v: boolean, set: (b: boolean) => void) => (
    <View key={label} style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10, paddingVertical: 6 }}>
      <Text style={{ flex: 1, color: th.text, fontSize: 13 }}>{label}</Text>
      <Switch value={v} onValueChange={set} trackColor={{ true: th.accent, false: th.line }} thumbColor="#FFFFFF" />
    </View>
  );

  return (
    <View style={{ gap: 12 }}>
      <Card style={{ gap: 6 }}>
        <SectionTitle icon="bar-chart-outline">{title}</SectionTitle>
        <Dim>{how}</Dim>
      </Card>

      {!m1 && <TimeframeBar value={tf} options={ZONE_TFS} onChange={setTf} />}

      {isFinite(live) && (
        <Card style={{ gap: 4 }}>
          <View style={{ flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', gap: 10 }}>
            <Text style={{ color: th.dim, fontSize: 11, fontWeight: '900', letterSpacing: 1 }}>{`${sym.name.toUpperCase()} · LIVE PRICE`}</Text>
            <Text style={{ color: th.text, fontSize: 22, fontWeight: '900' }}>{f(live)}</Text>
          </View>
          <Dim>{`${srcName || 'Price feed'}${closedMkt ? ' · market closed' : age !== undefined ? ` · updated ${Math.round(age)} s ago` : ''}`}</Dim>
          {slow && <Body color={th.gold}>{`No new price for ${Math.round(age as number)} seconds. The feed is slow or the connection dropped, so signals may be late. Tap Retry if it stays like this.`}</Body>}
          {Math.abs(skew) > 3000 && <Dim>{`Your device clock is ${Math.round(Math.abs(skew) / 1000)} s ${skew > 0 ? 'behind' : 'ahead'}. The page corrects for it, but you can set the clock to automatic in your system settings.`}</Dim>}
          <Dim>Prices differ a little between providers (each broker or chart site has its own feed). This page, its signals and its levels all use the same feed shown here.</Dim>
        </Card>
      )}

      <Card style={{ gap: 4 }}>
        <SectionTitle icon="options-outline">Filters</SectionTitle>
        {m1 ? (
          <>
            {toggle('New York session only (13:00-21:00 UTC)', sess, setSess)}
            {toggle('Require 10-minute trend', htf, setHtf)}
            {toggle('Require close above EMA', ema, setEma)}
          </>
        ) : toggle('Trade both directions regardless of H1 bias', noBias, setNoBias)}
      </Card>

      <Card style={{ padding: 8, direction: 'ltr', overflow: 'hidden' }}>
        {err ? (
          <View style={{ gap: 12, padding: 8 }}><Body color={th.sell}>{err}</Body><Btn ghost label="Retry" onPress={() => setNonce((n) => n + 1)} /></View>
        ) : (
          <IndicatorChart data={data} width={width - 48} dec={dec} levels={levels} gran={gran} />
        )}
      </Card>

      {/* volume status: says what is happening instead of a bare "no volume" */}
      {data.length > 20 && !volOk && <Card style={{ gap: 6 }}><Body color={th.gold}>{`${sym.name}: not enough real volume yet for this method.`}</Body><Dim>{volMissingNote(symId, gran, data)}</Dim><Dim>{`Candles with volume right now: ${used.length}. This method needs at least ${VSA_MIN_BARS} of them in a row, and 70% of the newest 40 with volume. Until then it gives no signal (it never guesses).`}</Dim></Card>}
      {data.length > 20 && volOk && <Dim>{`Volume: ${volLabel(symId, gran)} · reading the newest ${used.length} of ${data.length} candles${used.length < data.length ? ' (the older ones have no volume)' : ''}.`}</Dim>}

      {setup ? (
        <Card glow style={{ gap: 6 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <Text style={{ color: th.dim, fontSize: 11, fontWeight: '900', letterSpacing: 1 }}>LATEST SIGNAL</Text>
            <Badge label={setup.side.toUpperCase()} color={setup.side === 'buy' ? th.buy : th.sell} />
          </View>
          <Text style={{ color: setup.side === 'buy' ? th.buy : th.sell, fontSize: 20, fontWeight: '900' }}>{setup.side.toUpperCase()} · {setup.label}</Text>
          <Text style={{ color: th.text, fontSize: 13 }}>Entry {f(setup.entry)}   Stop {f(setup.sl)}   TP1 {f(setup.tps[0])}   Target {f(setup.tps[1])}</Text>
          {setup.why.map((w, i) => <Dim key={i}>{`• ${w}`}</Dim>)}
          <Dim>{setup.plan.trigger} {setup.plan.cancelIf}</Dim>
        </Card>
      ) : (
        volOk && <Card><Dim>No fresh signal right now. The rules are strict, so this is normal: a signal only shows while it has just formed and price is still near the entry.</Dim></Card>
      )}
      <Dim>The same method is in the Scanner, which checks every pair for you. Educational tool, not financial advice.</Dim>
    </View>
  );
}
