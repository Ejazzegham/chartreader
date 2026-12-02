import React, { useMemo } from 'react';
import { View, Text, Pressable, Switch } from 'react-native';
import { useApp } from '../store';
import { Screen, Card, Field, Dim, Body, SectionTitle } from '../ui';
import { useRealWindow, SITE_MAX } from '../win';
import { quotes, useFeed } from '../markets';
import { floating, Position } from '../positions';
import { bookedMoney, openMoney } from '../trades';
import { NAV } from '../nav';
import { demoStats, accountNumbers, marginFor, OpenPart } from '../demoAccount';
import DemoAccountPanel, { AccountStrip } from '../DemoAccountPanel';

// PAPER ACCOUNT (tab 23): the ONE paper-money account behind the Journal, Paper Trade and the Scanner robot.
//  - balance, leverage, reset and every statistic come from DemoAccountPanel (the same panel the Paper Trade page shows),
//  - the risk rules (risk %, daily loss limit, max trades) and the robot switch live here too, so there is one place to manage the account,
//  - a win or a loss in the Journal, a manual ticket or a robot trade all move the same balance (see src/demoAccount.ts and src/store.tsx).
const ACCOUNT_TAB = NAV.findIndex((n) => n.key === 'tabAccount');
const money = (n: number) => `$${n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const num = (s: string) => { const v = parseFloat(String(s).replace(/,/g, '').trim()); return isFinite(v) ? v : 0; };

export default function Account() {
  const { th, tab, positions, signals, journal, acct, setAcct, desk, setDesk, toast } = useApp();
  const W = useRealWindow().width, active = tab === ACCOUNT_TAB;
  useFeed(active); // live prices so the open trades show their floating result
  const rate = (id: string) => quotes[id]?.price;
  const mark = (p: Position) => { const x = quotes[p.symId]; return p.side === 'buy' ? (x?.bid ?? x?.price) : (x?.ask ?? x?.price); };

  // Same numbers as the Paper Trade page: closed trades since the last reset (any source) + what the open trades hold and float at.
  const demoTrades = journal.filter((j) => j.date >= acct.resetAt).sort((a, b) => a.date - b.date);
  const closedPnl = demoTrades.reduce((a, j) => a + j.pnl, 0);
  const openParts: OpenPart[] = [
    ...positions.map((p) => { const m = mark(p); return { realized: p.realized, floating: m !== undefined ? floating(p, m) : 0, margin: marginFor(p.lots, p.symId, p.open, acct.leverage, rate) }; }),
    ...signals.filter((s) => s.status === 'open' && s.fill !== undefined).map((s) => { const m = quotes[s.symId]?.price; return { realized: bookedMoney(s), floating: m ? openMoney(s, m) : 0, margin: s.lots ? marginFor(s.lots * (1 - s.done), s.symId, s.fill as number, acct.leverage, rate) : 0 }; }),
  ];
  const nums = accountNumbers(acct.start, closedPnl, openParts);
  const stats = useMemo(() => demoStats(demoTrades, acct.start), [journal, acct.start, acct.resetAt]);
  const contentW = Math.min(W, SITE_MAX) - (W < 1120 ? 32 : 64);
  const doReset = (v: number) => {
    if (positions.length || signals.some((x) => x.status === 'open')) { toast('Close all open positions and running trades before resetting the account.', 'bad'); return; }
    setAcct({ start: v, resetAt: Date.now() }); toast(`Paper account reset to ${money(v)}.`, 'good');
  };
  const running = signals.filter((x) => x.status !== 'signal').length + positions.length;
  const ready = desk.balance > 0 && desk.riskPct > 0;

  const chip = (label: string, on: boolean, f: () => void) => (
    <Pressable key={label} onPress={f} accessibilityRole="button" accessibilityState={{ selected: on }}
      style={{ paddingHorizontal: 12, height: 32, borderRadius: 6, justifyContent: 'center', borderWidth: 1, borderColor: on ? th.accent : th.line, backgroundColor: on ? th.accent + '22' : 'transparent', cursor: 'pointer' } as any}>
      <Text style={{ color: on ? th.accent : th.dim, fontWeight: '800', fontSize: 12.5 }}>{label}</Text>
    </Pressable>
  );

  return (
    <Screen fx="paper" icon="wallet-outline" title="Paper Account" subtitle="One account for the Journal, Paper Trade and the robot: balance, risk rules and results in one place.">
      <View style={{ gap: 14 }}>
        <AccountStrip acct={acct} s={stats} a={nums} w={contentW} />
        <DemoAccountPanel acct={acct} setAcct={setAcct} s={stats} a={nums} w={contentW} onReset={doReset} />

        <Card style={{ gap: 6 }}>
          <SectionTitle icon="shield-checkmark-outline">Risk rules</SectionTitle>
          <Dim>Used to size every trade: the Journal, Paper Trade tickets and the robot. {running ? `${running} trade${running === 1 ? '' : 's'} running now.` : ''}</Dim>
          <View style={{ height: 6 }} />
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <View style={{ flex: 1 }}><Field label="Risk per trade (%)" defaultValue={desk.riskPct ? String(desk.riskPct) : ''} placeholder="e.g. 1" keyboardType="decimal-pad" onEndEditing={(e: any) => { const v = num(e.nativeEvent.text); setDesk({ riskPct: v > 0 && v <= 10 ? v : 0 }); }} /></View>
            <View style={{ flex: 1 }}><Field label="Daily loss limit (%)" defaultValue={desk.dailyLossPct ? String(desk.dailyLossPct) : ''} placeholder="Optional" keyboardType="decimal-pad" onEndEditing={(e: any) => { const v = num(e.nativeEvent.text); setDesk({ dailyLossPct: v > 0 && v <= 100 ? v : 0 }); }} /></View>
          </View>
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <View style={{ flex: 1 }}><Field label="Max trades at once" defaultValue={desk.maxOpen ? String(desk.maxOpen) : ''} placeholder="No limit" keyboardType="number-pad" onEndEditing={(e: any) => { const v = Math.round(num(e.nativeEvent.text)); setDesk({ maxOpen: v > 0 ? v : 0 }); }} /></View>
            <View style={{ flex: 1 }} />
          </View>
          {!ready && <Text style={{ color: th.gold, fontSize: 12, lineHeight: 17 }}>Set the risk % so trades are sized from your balance. Until then the robot uses the smallest lot.</Text>}
        </Card>

        <Card style={{ gap: 10, borderColor: desk.bot ? th.buy + '88' : th.line }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
            <View style={{ flex: 1 }}>
              <Body bold>Robot: auto paper trades</Body>
              <Dim>{desk.bot ? `ON: the Scanner opens a paper trade by itself for every setup of ${desk.botScore}% or more. It keeps working while the app is open, on any page.` : `OFF: turn on so the Scanner opens a paper trade by itself for every setup of ${desk.botScore}% or more.`}</Dim>
            </View>
            <Switch value={desk.bot} onValueChange={(v) => setDesk({ bot: v })} trackColor={{ true: th.buy, false: th.line }} thumbColor="#FFFFFF" />
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <Text style={{ color: th.dim, fontSize: 11.5, fontWeight: '800', letterSpacing: 0.6 }}>MINIMUM SCORE</Text>
            {[70, 75, 80, 85, 90].map((v) => chip(`${v}%`, desk.botScore === v, () => setDesk({ botScore: v })))}
          </View>
          <Dim>Robot trades use the balance and risk % above, follow your daily loss limit and max trades, and appear in the Journal like any other trade. Paper money only: nothing is sent to a broker.</Dim>
        </Card>
      </View>
    </Screen>
  );
}
