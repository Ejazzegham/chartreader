import React, { useEffect, useMemo, useRef, useState } from 'react';
import { View, Text, Pressable, ScrollView, TextInput } from 'react-native';
import Svg, { Polyline, Defs, LinearGradient as SvgGrad, Stop, Path } from 'react-native-svg';
import { LinearGradient } from '../FlatGradient';
import { useApp } from '../store';
import { Icon, HeroBanner } from '../ui';
import { Coin } from '../MarketWidgets';
import TerminalChart, { Hit } from '../TerminalChart';
import PositionSheet from '../PositionSheet';
import { PageFooter } from '../SiteFooter';
import { useRealWindow, SITE_MAX } from '../win';
import { SYMBOLS, EXTRA, db, quotes, setWatch, useFeed, symOf, TFS, chg, priceDec, loadCrypto, toggleFav, isClosed } from '../markets';
import { futAligned } from '../fallback';
import { perPoint, usdPerQuote, lotUnits, lotSpec, parseLots, lotsError, fmtLots } from '../lots';
import { totalPnl, floating, Position } from '../positions';
import { bookedMoney, openMoney } from '../trades';
import { manualTarget, MANUAL_TAB } from '../manualTarget';
import { demoStats, accountNumbers, marginFor, marginError, OpenPart, capitalOf } from '../demoAccount';
import DemoAccountPanel, { AccountStrip, TabK } from '../DemoAccountPanel';
import Journal from './Journal';

// PAPER TRADE page for the website (the old Journal page is merged into it): hero, live chart with timeframes, market watch, open positions / recent trades,
// a trade panel (volume, stop loss, take profit, estimated P/L), live account stats and the feature strip.
// Same paper-trading engine as the phone terminal: orders fill at the live price, closed trades go to the journal section of this page and to Trade history.
// The paper account lives on this page (there is no separate account page): balance, deposits / withdrawals, leverage, risk rules and robot are in the Paper Account panel (src/DemoAccountPanel.tsx),
// saved by src/useDemoAcct.ts. The money the account is funded with (starting balance + deposits - withdrawals) is the base every profit number is measured from.
const CHART_H = 540; // fixed chart height (the chart card never grows or shrinks with the page)
const isMetal = (s: { id: string }) => /XAU|XAG/.test(s.id);
const isIndex = (s: { id: string; cat: string }) => s.cat === 'indices' || s.id === 'frxDXY';
const isForexTab = (s: { id: string; cat: string }) => s.cat === 'forex' || s.cat === 'indices' || s.id === 'frxDXY'; // metals, oil and indices live inside Forex
const FX_SUBS: { k: string; label: string; ok: (s: { id: string; cat: string }) => boolean }[] = [
  { k: 'all', label: 'All', ok: () => true },
  { k: 'majors', label: 'Pairs', ok: (s) => !isMetal(s) && !isIndex(s) && !/WTI|BRENT/.test(s.id) },
  { k: 'metals', label: 'Metals', ok: (s) => isMetal(s) },
  { k: 'indices', label: 'Indices', ok: (s) => isIndex(s) },
];
const WATCH_TABS: { k: string; label: string }[] = [
  { k: 'forex', label: 'Forex' }, { k: 'crypto', label: 'Crypto' }, { k: 'deriv', label: 'Deriv' }, { k: 'watch', label: 'Watchlist' },
];
const usd = (n: number, sign = true) => `${n < 0 ? '-' : sign && n > 0 ? '+' : ''}$${Math.abs(n).toFixed(2)}`;
const money = (n: number) => `$${n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const clean = (n: number) => Number(n.toPrecision(10));

export default function ManualTradeDesk() {
  const { th, tab, positions, signals, openPos, closePos, setPosLevels, journal, setHistOpen, toast, acct, setAcct, desk, setDesk } = useApp();
  const W = useRealWindow().width;
  const START = capitalOf(acct), LEVERAGE = acct.leverage;
  const scrollRef = useRef<ScrollView>(null), panelY = useRef(0);
  const [acctReq, setAcctReq] = useState<{ k: TabK; n: number }>({ k: 'overview', n: 0 });
  // the buttons above the account numbers: open that tab of the Paper Account panel and scroll down to it
  const openAcct = (k: TabK) => { setAcctReq({ k, n: Date.now() }); scrollRef.current?.scrollTo({ y: Math.max(0, panelY.current - 16), animated: true }); };
  // the journal, the scanner robot and every Take-trade sheet size trades from desk.balance: keep it equal to the paper account's funded money, so there is one balance everywhere
  useEffect(() => { if (Math.abs(desk.balance - START) > 0.004) setDesk({ balance: START }); }, [START, desk.balance]);
  const active = tab === MANUAL_TAB;
  useFeed(active);
  const dark = th.dark;
  const card = dark ? th.panel : '#FFFFFF', border = dark ? th.line : '#E8EDF6', soft = dark ? th.panel2 : '#F5F8FE', ink = dark ? th.text : '#0B1B3F';
  const cardSt = { backgroundColor: card, borderRadius: 6, borderWidth: 1, borderColor: border, shadowColor: '#0B1B3F', shadowOpacity: 0.05, shadowRadius: 18, shadowOffset: { width: 0, height: 6 } } as any;

  const [symId, setSymId] = useState(manualTarget.sym || db.favs[0] || 'frxEURUSD');
  const [gran, setGran] = useState(60);
  const [wTab, setWTab] = useState('forex'), [fxSub, setFxSub] = useState('all'), [wq, setWq] = useState('');
  const [picker, setPicker] = useState(false), [pq, setPq] = useState('');
  const [side, setSide] = useState<'buy' | 'sell'>('buy');
  const [lotsBy, setLotsBy] = useState<Record<string, string>>({});
  const [slTxt, setSlTxt] = useState(''), [tpTxt, setTpTxt] = useState('');
  const [sheet, setSheet] = useState<{ id: string; focus?: 'sl' | 'tp' | 'pos' } | null>(null);
  const [box, setBox] = useState({ w: 0, h: 0 });
  const lastSend = useRef(0);

  useEffect(() => { if (active && manualTarget.sym) { setSymId(manualTarget.sym); manualTarget.sym = ''; } }, [active]);
  useEffect(() => { loadCrypto().catch(() => {}); }, []);
  const pool = useMemo(() => [...SYMBOLS, ...EXTRA.filter((e) => !SYMBOLS.some((s) => s.id === e.id))], [SYMBOLS.length]);
  const watchList = useMemo(() => {
    let l = wTab === 'forex' ? pool.filter(isForexTab).filter(FX_SUBS.find((x) => x.k === fxSub)!.ok)
      : wTab === 'crypto' ? pool.filter((s) => s.cat === 'crypto')
      : wTab === 'deriv' ? pool.filter((s) => s.cat === 'deriv')
      : db.favs.map((id) => symOf(id));
    const t = wq.trim().toLowerCase(); if (t) l = l.filter((s) => (s.name + s.id).toLowerCase().includes(t));
    return l.slice(0, 40);
  }, [wTab, fxSub, wq, pool, SYMBOLS.length, db.favs.join(',')]);
  const watchIds = useMemo(() => [...new Set([symId, ...positions.map((p) => p.symId), ...watchList.slice(0, 20).map((s) => s.id)])], [symId, positions, watchList]);
  useEffect(() => { setWatch('manual', active ? watchIds : []); return () => setWatch('manual', []); }, [active, watchIds.join(',')]);
  useEffect(() => { setSlTxt(''); setTpTxt(''); }, [symId]);

  const sym = symOf(symId), q = quotes[symId];
  const bid = q?.bid ?? q?.price, ask = q?.ask ?? q?.price, dec = q?.dec ?? (q?.price ? priceDec(q.price) : 5);
  const spec = lotSpec(symId, bid ?? 0);
  const lotsTxt = lotsBy[symId] ?? String(spec.min), lots = parseLots(lotsTxt), lotsErr = lotsError(lots, spec);
  const setLots = (v: string) => setLotsBy({ ...lotsBy, [symId]: v });
  const bump = (d: 1 | -1) => { const b = isFinite(lots) && lots > 0 ? lots : spec.min; setLots(String(clean(Math.min(spec.max, Math.max(spec.min, Math.round(b / spec.step) * spec.step + d * spec.step))))); };
  const rate = (id: string) => quotes[id]?.price;
  const mark = (p: Position) => { const x = quotes[p.symId]; return p.side === 'buy' ? (x?.bid ?? x?.price) : (x?.ask ?? x?.price); };

  const px = side === 'buy' ? ask : bid, num = (s: string) => parseFloat(s.replace(',', '.'));
  const slV = num(slTxt), tpV = num(tpTxt);
  const estPnl = px && isFinite(tpV) && isFinite(lots) ? (side === 'buy' ? 1 : -1) * (tpV - px) * perPoint(lots, symId, px, rate) : undefined;

  const place = (sd: 'buy' | 'sell') => {
    const now = Date.now(); if (now - lastSend.current < 500) return; lastSend.current = now;
    const price = sd === 'buy' ? ask : bid; // BUY fills at the ask, SELL at the bid
    if (isClosed(symId)) { toast(`${sym.name}: the market is closed right now.`, 'bad'); return; }
    if (!futAligned(symId)) { toast('The live gold / silver price is still being matched to spot. Try again in a minute.', 'bad'); return; }
    if (!price) { toast('Waiting for the live price of this pair…', 'bad'); return; }
    if (lotsErr) { toast(lotsErr, 'bad'); return; }
    const marginErr = marginError(marginFor(lots, symId, price, LEVERAGE, rate), free); if (marginErr) { toast(marginErr, 'bad'); return; } // never open more than the free margin allows
    const before = new Set(positions.map((p) => p.id));
    const e = openPos({ symId, name: sym.name, side: sd, lots, perLot: perPoint(1, symId, price, rate), price, tf: String(gran), dec });
    if (e) { toast(e, 'bad'); return; }
    toast(`${sd.toUpperCase()} ${fmtLots(lots)} ${sym.name} at ${price.toFixed(dec)}`, 'good');
    if (isFinite(slV) || isFinite(tpV)) pending.current = { before, symId, px: price, sl: isFinite(slV) ? slV : undefined, tp: isFinite(tpV) ? tpV : undefined }; // attached once the new position appears
  };
  const pending = useRef<{ before: Set<string>; symId: string; px: number; sl?: number; tp?: number } | null>(null);
  useEffect(() => {
    const pd = pending.current; if (!pd) return;
    const np = positions.find((p) => !pd.before.has(p.id) && p.symId === pd.symId); if (!np) return;
    pending.current = null;
    const err = setPosLevels(np.id, pd.px, pd.sl, pd.tp); if (err) toast(err, 'bad');
  }, [positions]);

  // ---- account numbers
  // Maths lives in src/demoAccount.ts. Every CLOSED trade since the last reset counts, whoever opened it (this ticket, a journal signal, the scanner robot),
  // and money booked by a partial close is in the balance at once. Equity = balance + what the open parts float at.
  const demoTrades = journal.filter((j) => j.date >= acct.resetAt).sort((a, b) => a.date - b.date);
  const closedPnl = demoTrades.reduce((a, j) => a + j.pnl, 0);
  const openParts: OpenPart[] = [
    ...positions.map((p) => { const m = mark(p); return { realized: p.realized, floating: m !== undefined ? floating(p, m) : 0, margin: marginFor(p.lots, p.symId, p.open, LEVERAGE, rate) }; }),
    ...signals.filter((s) => s.status === 'open' && s.fill !== undefined).map((s) => { const m = quotes[s.symId]?.price; return { realized: bookedMoney(s), floating: m ? openMoney(s, m) : 0, margin: s.lots ? marginFor(s.lots * (1 - s.done), s.symId, s.fill as number, LEVERAGE, rate) : 0 }; }),
  ];
  const nums = accountNumbers(START, closedPnl, openParts);
  const { balance, equity, floatTotal, used, free, level } = nums;
  const curve = useMemo(() => { let b = START; const c = [b]; demoTrades.forEach((j) => { b += j.pnl; c.push(b); }); c.push(equity); return c; }, [journal, equity]);

  const stats = useMemo(() => demoStats(demoTrades, START), [journal, START, acct.resetAt]);
  const contentW = Math.min(W, SITE_MAX) - (W < 1120 ? 32 : 64);
  const doReset = (v: number) => {
    if (positions.length || signals.some((x) => x.status === 'open')) { toast('Close all open positions and running trades before resetting the account.', 'bad'); return; }
    setAcct({ start: v, resetAt: Date.now(), transfers: [] }); toast(`Paper account reset to ${money(v)}.`, 'good');
  };
  const chgV = q ? chg(symId) : 0, up = chgV >= 0;
  const stack = W < 1180;
  const pill = (label: string, on: boolean, f: () => void, key?: string) => (
    <Pressable key={key ?? label} onPress={f} style={((s: any) => ({ height: 32, paddingHorizontal: 15, borderRadius: 6, alignItems: 'center', justifyContent: 'center', cursor: 'pointer', backgroundColor: on ? th.accent : s.hovered ? th.accent + '14' : 'transparent' })) as any}>
      <Text style={{ color: on ? th.onAccent : th.dim, fontSize: 12.5, fontWeight: '800' }}>{label}</Text>
    </Pressable>
  );
  const head = (icon: string, title: string, right?: React.ReactNode) => (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 12 }}>
      <View style={{ width: 34, height: 34, borderRadius: 6, backgroundColor: th.accent + '1A', alignItems: 'center', justifyContent: 'center' }}><Icon name={icon} size={17} color={th.accent} /></View>
      <Text style={{ flex: 1, color: ink, fontSize: 15, fontWeight: '800' }}>{title}</Text>{right}
    </View>
  );
  const th_ = (label: string, flex = 1, right = false) => <Text style={{ flex, color: th.dim, fontSize: 11.5, fontWeight: '700', textAlign: right ? 'right' : 'left' }}>{label}</Text>;
  const badge = (s: string) => { const b = s === 'buy'; return <View style={{ alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 3, borderRadius: 6, backgroundColor: (b ? th.buy : th.sell) + '1F' }}><Text style={{ color: b ? th.buy : th.sell, fontSize: 11.5, fontWeight: '800' }}>{b ? 'Buy' : 'Sell'}</Text></View>; };

  const hits = pool.filter((s) => !pq.trim() || (s.name + s.id).toLowerCase().includes(pq.trim().toLowerCase())).slice(0, 8);

  return (
    <ScrollView ref={scrollRef} style={{ flex: 1, backgroundColor: dark ? th.bg : '#F6F7F9' }} contentContainerStyle={{ flexGrow: 1 }} showsVerticalScrollIndicator={false}>
      <View style={{ flex: 1, width: '100%', maxWidth: SITE_MAX, alignSelf: 'center', paddingHorizontal: W < 1120 ? 16 : 32, paddingVertical: 24, gap: 20 }}>

        {/* ---- hero: the same banner as every other page */}
        <HeroBanner fx="paper" icon="swap-vertical" tag="Paper Trading" title="Trade Live with Confidence" subtitle="Practise on live prices with an MT5-style Buy / Sell ticket, stop loss, take profit and partial close. Signals, live trades, every closed trade and your insights are in the journal below. No real money."
          features={[{ icon: 'stats-chart-outline', title: 'Real-time charts', sub: 'Live candles' }, { icon: 'pulse-outline', title: 'Live market data', sub: 'Forex, crypto, indices' }, { icon: 'construct-outline', title: 'Advanced tools', sub: 'For better decisions' }]} />

        {/* ---- account summary: balance, equity, profit / loss, win rate */}
        <AccountStrip acct={acct} s={stats} a={nums} w={contentW} onManage={openAcct} />

        {/* ---- chart + market watch */}
        <View style={{ flexDirection: stack ? 'column' : 'row', gap: 20, alignItems: 'flex-start' }}>
          <View style={{ ...cardSt, flex: 1, width: stack ? '100%' : undefined, minWidth: 0, padding: 16, zIndex: 5 } as any}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 18, flexWrap: 'wrap', zIndex: 6 }}>
              <View style={{ zIndex: 7 }}>
                <Pressable onPress={() => setPicker((v) => !v)} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 8, paddingHorizontal: 12, borderRadius: 6, borderWidth: 1, borderColor: border, backgroundColor: soft, cursor: 'pointer', minWidth: 230 } as any}>
                  <Coin s={sym} size={36} />
                  <View style={{ flex: 1 }}><Text style={{ color: ink, fontSize: 16, fontWeight: '800' }}>{sym.name}</Text><Text style={{ color: th.dim, fontSize: 11.5 }} numberOfLines={1}>{sym.sub ?? sym.cat}</Text></View>
                  {q && <Text style={{ color: up ? th.buy : th.sell, fontSize: 12, fontWeight: '800' }}>{up ? '+' : ''}{chgV.toFixed(2)}%</Text>}
                  <Icon name="chevron-down" size={16} color={th.dim} />
                </Pressable>
                {picker && (
                  <View style={{ position: 'absolute', top: 62, left: 0, width: 300, maxWidth: '92%', padding: 8, borderRadius: 6, borderWidth: 1, borderColor: border, backgroundColor: th.solid, zIndex: 50, shadowColor: '#0B1B3F', shadowOpacity: 0.16, shadowRadius: 24, shadowOffset: { width: 0, height: 10 } } as any}>
                    <TextInput autoFocus value={pq} onChangeText={setPq} placeholder="Search any pair…" placeholderTextColor={th.dim} style={{ height: 38, paddingHorizontal: 10, color: th.text, fontSize: 13.5, borderRadius: 6, borderWidth: 1, borderColor: border, outlineStyle: 'none' } as any} />
                    {hits.map((s) => (
                      <Pressable key={s.id} onPress={() => { setSymId(s.id); setPicker(false); setPq(''); }} style={((x: any) => ({ flexDirection: 'row', alignItems: 'center', gap: 10, padding: 8, marginTop: 4, borderRadius: 6, cursor: 'pointer', backgroundColor: x.hovered ? th.accent + '14' : 'transparent' })) as any}>
                        <Coin s={s} size={26} /><Text style={{ flex: 1, color: th.text, fontSize: 13, fontWeight: '700' }}>{s.name}</Text>
                      </Pressable>
                    ))}
                  </View>
                )}
              </View>
              <View>
                <Text style={{ color: ink, fontSize: 24, fontWeight: '800' }}>{bid !== undefined ? bid.toFixed(dec) : '…'}</Text>
                <Text style={{ color: up ? th.buy : th.sell, fontSize: 12.5, fontWeight: '700' }}>{q ? `${up ? '+' : ''}${(q.price - q.open).toFixed(dec)} (${up ? '+' : ''}${chgV.toFixed(2)}%)` : ''}</Text>
              </View>
              <View style={{ flex: 1 }} />
              <View style={{ flexDirection: 'row', gap: 2, padding: 3, borderRadius: 6, backgroundColor: soft }}>
                {TFS.filter((x) => ['60', '300', '900', '1800', '3600', '14400', '86400'].includes(x.k)).map((x) => pill(x.label, String(gran) === x.k, () => setGran(Number(x.k))))}
              </View>
            </View>
            <View onLayout={(e) => setBox({ w: Math.round(e.nativeEvent.layout.width), h: Math.round(e.nativeEvent.layout.height) })} style={{ height: CHART_H, marginTop: 14, borderRadius: 6, overflow: 'hidden', borderWidth: 1, borderColor: border } as any}>
              {active && box.w > 0 && <TerminalChart key={symId} symId={symId} name={sym.name} dec={dec} gran={gran} onGran={(k) => setGran(Number(k))} positions={positions.filter((p) => p.symId === symId)} bid={bid} ask={ask} mark={mark} width={box.w} height={box.h} onManage={(h: Hit) => setSheet({ id: h.id, focus: h.part })} />}
            </View>
            <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 12 }}>
              <Text style={{ color: ink, fontSize: 14, fontWeight: '900' }}>Trade</Text><View style={{ flex: 1 }} />
              <Text style={{ color: th.dim, fontSize: 11.5, marginRight: 8 }}>Floating P/L</Text>
              <Text style={{ color: floatTotal >= 0 ? th.buy : th.sell, fontSize: 15, fontWeight: '900' }}>{usd(floatTotal, false)}</Text>
            </View>
          </View>

          <View style={{ width: stack ? '100%' : 340, gap: 20 }}>
            <View style={{ ...cardSt, padding: 16 } as any}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 10 }}>
                <Text style={{ color: ink, fontSize: 16, fontWeight: '800' }}>Market Watch</Text>
                <View style={{ flex: 1 }} />
                <Pressable onPress={() => { if (!db.favs.includes(symId)) toggleFav(symId); setWTab('watch'); }} style={{ flexDirection: 'row', alignItems: 'center', gap: 4, cursor: 'pointer' } as any}><Icon name="add" size={14} color={th.accent} /><Text style={{ color: th.accent, fontSize: 12, fontWeight: '800' }}>Add</Text></Pressable>
              </View>
              <View style={{ flexDirection: 'row', gap: 4, borderBottomWidth: 1, borderBottomColor: border, marginBottom: 6 }}>
                {WATCH_TABS.map((x) => (
                  <Pressable key={x.k} onPress={() => setWTab(x.k)} style={{ paddingHorizontal: 12, paddingVertical: 9, borderBottomWidth: 2, borderBottomColor: wTab === x.k ? th.accent : 'transparent', cursor: 'pointer' } as any}>
                    <Text style={{ color: wTab === x.k ? th.accent : th.dim, fontSize: 12.5, fontWeight: '800' }}>{x.label}</Text>
                  </Pressable>
                ))}
              </View>
              {wTab === 'forex' && (
                <View style={{ flexDirection: 'row', gap: 6, marginBottom: 8, flexWrap: 'wrap' }}>
                  {FX_SUBS.map((x) => (
                    <Pressable key={x.k} onPress={() => setFxSub(x.k)} style={{ paddingHorizontal: 12, height: 28, borderRadius: 6, alignItems: 'center', justifyContent: 'center', backgroundColor: fxSub === x.k ? th.accent : soft, cursor: 'pointer' } as any}>
                      <Text style={{ color: fxSub === x.k ? th.onAccent : th.dim, fontSize: 11.5, fontWeight: '800' }}>{x.label}</Text>
                    </Pressable>
                  ))}
                </View>
              )}
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, height: 36, paddingHorizontal: 10, borderRadius: 6, borderWidth: 1, borderColor: border, backgroundColor: soft, marginBottom: 6 }}>
                <Icon name="search" size={14} color={th.dim} />
                <TextInput value={wq} onChangeText={setWq} placeholder="Search symbol..." placeholderTextColor={th.dim} style={{ flex: 1, color: ink, fontSize: 12.5, outlineStyle: 'none' } as any} />
              </View>
              <View style={{ flexDirection: 'row', paddingVertical: 6 }}>{th_('Symbol', 1.6)}{th_('Price', 1, true)}{th_('Change', 1, true)}<View style={{ width: 26 }} /></View>
              {watchList.length === 0 && <Text style={{ color: th.dim, fontSize: 12.5, textAlign: 'center', padding: 18 }}>{wTab === 'watch' ? 'Tap the star on any symbol to add it to your Watchlist.' : 'No symbols found.'}</Text>}
              <ScrollView style={{ maxHeight: 270 }} nestedScrollEnabled>
              {watchList.map((s) => {
                const lq = quotes[s.id], c = chg(s.id), on = s.id === symId;
                return (
                  <Pressable key={s.id} onPress={() => setSymId(s.id)} style={((x: any) => ({ flexDirection: 'row', alignItems: 'center', paddingVertical: 9, borderTopWidth: 1, borderTopColor: border, cursor: 'pointer', backgroundColor: on ? th.accent + '10' : x.hovered ? th.accent + '08' : 'transparent' })) as any}>
                    <View style={{ flex: 1.6, flexDirection: 'row', alignItems: 'center', gap: 9 }}><Coin s={s} size={26} /><Text style={{ color: ink, fontSize: 13, fontWeight: '700' }} numberOfLines={1}>{s.name}</Text></View>
                    <Text style={{ flex: 1, color: ink, fontSize: 13, textAlign: 'right' }}>{lq ? lq.price.toFixed(lq.dec) : '...'}</Text>
                    <Text style={{ flex: 1, color: c >= 0 ? th.buy : th.sell, fontSize: 12.5, fontWeight: '700', textAlign: 'right' }}>{lq ? `${c >= 0 ? '+' : ''}${c.toFixed(2)}%` : ''}</Text>
                    <Pressable onPress={() => toggleFav(s.id)} style={{ width: 26, alignItems: 'flex-end' }}><Icon name={db.favs.includes(s.id) ? 'star' : 'star-outline'} size={15} color={db.favs.includes(s.id) ? th.gold : th.dim} /></Pressable>
                  </Pressable>
                );
              })}
              </ScrollView>
            </View>
            <View style={{ borderRadius: 6, overflow: 'hidden', padding: 20, minHeight: 170, justifyContent: 'center' }}>
              <LinearGradient colors={['#0F1E3D', '#0F1E3D']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }} />
              <Text style={{ color: '#fff', fontSize: 17, fontWeight: '900' }}>Trade Smarter, Not Harder</Text>
              <Text style={{ color: '#DDE3FF', fontSize: 12.5, lineHeight: 18, marginTop: 8, maxWidth: 230 }}>Use our advanced tools, real-time data and expert analysis to stay ahead in the markets.</Text>
              <ExploreBtn />
            </View>
          </View>
        </View>

        {/* ---- positions / trade panel / stats */}
        <View style={{ flexDirection: stack ? 'column' : 'row', gap: 20, alignItems: 'flex-start' }}>
          <View style={{ flex: 1.5, width: stack ? '100%' : undefined, minWidth: 0, gap: 20 }}>
            <View style={{ ...cardSt, padding: 16 } as any}>
              {head('trending-up', 'Open Positions', positions.length > 1 ? <Pressable onPress={() => positions.forEach((p) => { const m = mark(p); if (m) closePos(p.id, m); })} style={{ cursor: 'pointer' } as any}><Text style={{ color: th.sell, fontSize: 12, fontWeight: '800' }}>Close all</Text></Pressable> : undefined)}
              <View style={{ flexDirection: 'row', paddingVertical: 8, paddingHorizontal: 10, borderRadius: 6, backgroundColor: soft }}>{th_('Symbol', 1.3)}{th_('Type')}{th_('Lots')}{th_('Open Price')}{th_('Current Price')}{th_('P/L', 1, true)}<View style={{ width: 34 }} /></View>
              {positions.length === 0 && <Text style={{ color: th.dim, fontSize: 13, textAlign: 'center', padding: 22 }}>No open positions. Choose BUY or SELL in the Trade Panel and press Place Order.</Text>}
              {positions.map((p) => {
                const m = mark(p), pnl = m !== undefined ? totalPnl(p, m) : p.realized, c = pnl >= 0 ? th.buy : th.sell, s = symOf(p.symId);
                return (
                  <Pressable key={p.id} onPress={() => setSheet({ id: p.id })} style={((x: any) => ({ flexDirection: 'row', alignItems: 'center', paddingVertical: 11, paddingHorizontal: 10, borderBottomWidth: 1, borderBottomColor: border, cursor: 'pointer', backgroundColor: x.hovered ? th.accent + '08' : 'transparent' })) as any}>
                    <View style={{ flex: 1.3, flexDirection: 'row', alignItems: 'center', gap: 9 }}><Coin s={s} size={26} /><Text style={{ color: ink, fontSize: 13, fontWeight: '700' }} numberOfLines={1}>{p.name}</Text></View>
                    <View style={{ flex: 1 }}>{badge(p.side)}</View>
                    <Text style={{ flex: 1, color: ink, fontSize: 13 }}>{fmtLots(p.lots)}</Text>
                    <Text style={{ flex: 1, color: ink, fontSize: 13 }}>{p.open.toFixed(p.dec)}</Text>
                    <Text style={{ flex: 1, color: ink, fontSize: 13 }}>{m !== undefined ? m.toFixed(p.dec) : '…'}</Text>
                    <Text style={{ flex: 1, color: c, fontSize: 13, fontWeight: '800', textAlign: 'right' }}>{usd(pnl)}</Text>
                    <Pressable onPress={() => { if (m) closePos(p.id, m); }} accessibilityLabel={`Close ${p.name}`} style={{ width: 34, alignItems: 'flex-end', cursor: 'pointer' } as any}><Icon name="close-circle-outline" size={19} color={th.dim} /></Pressable>
                  </Pressable>
                );
              })}
            </View>
          </View>

          <View style={{ ...cardSt, width: stack ? '100%' : 330, padding: 16 } as any}>
            {head('swap-vertical', 'Trade Panel')}
            <View style={{ flexDirection: 'row', borderBottomWidth: 1, borderBottomColor: border, marginBottom: 14 }}>
              {[['Market', true], ['Pending', false], ['Stop', false]].map(([l, on]) => (
                <View key={String(l)} style={{ flex: 1, alignItems: 'center', paddingVertical: 9, borderBottomWidth: 2, borderBottomColor: on ? th.accent : 'transparent', opacity: on ? 1 : 0.45 }}>
                  <Text style={{ color: on ? th.accent : th.dim, fontSize: 12.5, fontWeight: '800' }}>{String(l)}</Text>
                </View>
              ))}
            </View>
            <View style={{ flexDirection: 'row', gap: 10 }}>
              {(['buy', 'sell'] as const).map((s) => {
                const on = side === s, c = s === 'buy' ? th.buy : th.sell;
                return (
                  <Pressable key={s} onPress={() => { setSide(s); place(s); }} accessibilityRole="button" accessibilityLabel={`${s} ${sym.name}`} style={((x: any) => ({ flex: 1, height: 62, borderRadius: 6, alignItems: 'center', justifyContent: 'center', cursor: 'pointer', backgroundColor: on ? c : c + '1A', borderWidth: 1, borderColor: c, opacity: x.hovered ? 0.92 : 1 })) as any}>
                    <Text style={{ color: on ? '#fff' : c, fontSize: 14, fontWeight: '900' }}>{s.toUpperCase()}</Text>
                    <Text style={{ color: on ? '#fff' : c, fontSize: 14, fontWeight: '700' }}>{(s === 'buy' ? ask : bid)?.toFixed(dec) ?? '…'}</Text>
                  </Pressable>
                );
              })}
            </View>
            <Text style={{ color: th.dim, fontSize: 12, marginTop: 14, marginBottom: 6 }}>Volume (Lots)</Text>
            <View style={{ flexDirection: 'row', alignItems: 'center', height: 42, borderRadius: 6, borderWidth: 1, borderColor: lotsErr ? th.sell : border }}>
              <Pressable onPress={() => bump(-1)} style={{ width: 42, alignItems: 'center', cursor: 'pointer' } as any}><Icon name="remove-circle-outline" size={20} color={th.dim} /></Pressable>
              <TextInput value={lotsTxt} onChangeText={(v) => setLots(v.replace(/[^0-9.,]/g, '').slice(0, 8))} style={{ flex: 1, textAlign: 'center', color: ink, fontSize: 15, fontWeight: '700', outlineStyle: 'none' } as any} />
              <Pressable onPress={() => bump(1)} style={{ width: 42, alignItems: 'center', cursor: 'pointer' } as any}><Icon name="add" size={20} color={th.dim} /></Pressable>
            </View>
            <View style={{ flexDirection: 'row', gap: 6, marginTop: 8 }}>
              {spec.chips.slice(0, 5).map((c) => <Pressable key={c} onPress={() => setLots(String(c))} style={{ flex: 1, height: 28, borderRadius: 6, borderWidth: 1, borderColor: lots === c ? th.accent : border, backgroundColor: lots === c ? th.accent + '14' : 'transparent', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' } as any}><Text style={{ color: lots === c ? th.accent : th.dim, fontSize: 11.5, fontWeight: '700' }}>{fmtLots(c)}</Text></Pressable>)}
            </View>
            <View style={{ flexDirection: 'row', gap: 12, marginTop: 14 }}>
              {([['Stop Loss (Price)', slTxt, setSlTxt], ['Take Profit (Price)', tpTxt, setTpTxt]] as const).map(([l, v, f]) => (
                <View key={l} style={{ flex: 1 }}>
                  <Text style={{ color: th.dim, fontSize: 12, marginBottom: 6 }}>{l}</Text>
                  <TextInput value={v} onChangeText={(x) => f(x.replace(/[^0-9.,]/g, ''))} placeholder={px ? px.toFixed(dec) : ''} placeholderTextColor={th.dim + '99'} style={{ height: 40, borderRadius: 6, borderWidth: 1, borderColor: border, textAlign: 'center', color: ink, fontSize: 13.5, outlineStyle: 'none' } as any} />
                </View>
              ))}
            </View>
            <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 16 }}>
              <Text style={{ flex: 1, color: th.dim, fontSize: 12.5 }}>Estimated P/L</Text>
              <Text style={{ color: estPnl === undefined ? th.dim : estPnl >= 0 ? th.buy : th.sell, fontSize: 14, fontWeight: '800' }}>{estPnl === undefined ? '-' : usd(estPnl)}</Text>
              {estPnl !== undefined && <Text style={{ color: th.dim, fontSize: 11, marginLeft: 4 }}>at take profit</Text>}
            </View>
            <Pressable onPress={() => place(side)} accessibilityRole="button" style={((x: any) => ({ marginTop: 16, height: 48, borderRadius: 6, alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 8, cursor: 'pointer', opacity: x.hovered ? 0.92 : 1 })) as any}>
              <LinearGradient colors={['#0F1E3D', '#3B5B93']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, borderRadius: 6 }} />
              <Icon name="flash" size={17} color="#fff" /><Text style={{ color: '#fff', fontSize: 14.5, fontWeight: '800' }}>Place {side === 'buy' ? 'Buy' : 'Sell'} Order</Text>
            </Pressable>
          </View>

          <View style={{ ...cardSt, width: stack ? '100%' : 300, padding: 16 } as any}>
            {head('stats-chart', 'Live Stats', <View style={{ paddingHorizontal: 9, paddingVertical: 3, borderRadius: 6, backgroundColor: th.buy + '1F' }}><Text style={{ color: th.buy, fontSize: 11, fontWeight: '800' }}>● Live</Text></View>)}
            {([['Balance', money(balance), ink], ['Equity', money(equity), ink], ['Free Margin', money(free), ink], ['Used Margin', money(used), ink], ['Leverage', `1:${LEVERAGE}`, ink], ['Margin Level', used > 0 ? `${level.toFixed(2)}%` : '-', used > 0 ? (level >= 100 ? th.buy : th.sell) : th.dim]] as const).map(([l, v, c]) => (
              <View key={l} style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 11, paddingHorizontal: 10, marginBottom: 6, borderRadius: 6, backgroundColor: soft }}>
                <Text style={{ flex: 1, color: th.dim, fontSize: 12.5 }}>{l}</Text><Text style={{ color: c, fontSize: 13.5, fontWeight: '800' }}>{v}</Text>
              </View>
            ))}
            <Sparkline data={curve} color={th.accent} />
          </View>
        </View>

        {/* ---- journal (merged into this page): signals to take, live trades, every closed trade with tags and filters, insights, risk settings */}
        <Journal embedded active={active} />

        {/* ---- full demo account: information, performance, symbols, settings */}
        <View onLayout={(e) => { panelY.current = e.nativeEvent.layout.y; }}>
          <DemoAccountPanel acct={acct} setAcct={setAcct} s={stats} a={nums} w={contentW} onReset={doReset} tabReq={acctReq} />
        </View>

        {/* ---- feature strip */}
        <View style={{ ...cardSt, flexDirection: 'row', flexWrap: 'wrap', padding: 18, gap: 18 }}>
          {[['flash-outline', 'Real-Time Execution', 'Ultra-fast trade execution with low slippage.'], ['bar-chart-outline', 'Advanced Charts', 'Professional tools for technical analysis.'], ['layers-outline', 'Multi-Asset Access', 'Forex, Crypto, Indices, Metals and more.'], ['shield-checkmark-outline', 'Secure & Reliable', 'Your data and funds are always protected.']].map(([ic, t1, t2]) => (
            <View key={t1} style={{ flex: 1, minWidth: 220, flexDirection: 'row', alignItems: 'center', gap: 12 }}>
              <View style={{ width: 44, height: 44, borderRadius: 6, backgroundColor: th.accent + '1A', alignItems: 'center', justifyContent: 'center' }}><Icon name={ic} size={20} color={th.accent} /></View>
              <View style={{ flex: 1 }}><Text style={{ color: ink, fontSize: 13, fontWeight: '800' }}>{t1}</Text><Text style={{ color: th.dim, fontSize: 11.5, lineHeight: 16 }}>{t2}</Text></View>
            </View>
          ))}
        </View>
      </View>
      <PageFooter />
      {sheet && <PositionSheet posId={sheet.id} focus={sheet.focus} onClose={() => setSheet(null)} />}
    </ScrollView>
  );
}

function ExploreBtn() {
  const { setTab } = useApp();
  return (
    <Pressable onPress={() => setTab(1)} style={((x: any) => ({ alignSelf: 'flex-start', marginTop: 14, flexDirection: 'row', alignItems: 'center', gap: 8, height: 38, paddingHorizontal: 16, borderRadius: 6, backgroundColor: '#FFFFFF', cursor: 'pointer', opacity: x.hovered ? 0.92 : 1 })) as any}>
      <Text style={{ color: '#3B5B93', fontSize: 13, fontWeight: '800' }}>Explore Analysis</Text><Icon name="arrow-forward" size={14} color="#3A2FB8" />
    </Pressable>
  );
}

function Sparkline({ data, color }: { data: number[]; color: string }) {
  const w = 268, h = 110, lo = Math.min(...data), hi = Math.max(...data), span = hi - lo || 1;
  const pts = data.map((v, i) => [data.length > 1 ? (i / (data.length - 1)) * w : 0, h - 8 - ((v - lo) / span) * (h - 22)]);
  const line = pts.map((p) => p.join(',')).join(' '), area = `M0,${h} L${pts.map((p) => p.join(',')).join(' L')} L${w},${h} Z`;
  return (
    <Svg width="100%" height={h} viewBox={`0 0 ${w} ${h}`} style={{ marginTop: 10 }}>
      <Defs><SvgGrad id="sg" x1="0" y1="0" x2="0" y2="1"><Stop offset="0" stopColor={color} stopOpacity="0.28" /><Stop offset="1" stopColor={color} stopOpacity="0" /></SvgGrad></Defs>
      <Path d={area} fill="url(#sg)" /><Polyline points={line} fill="none" stroke={color} strokeWidth={2} />
    </Svg>
  );
}
