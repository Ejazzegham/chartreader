import React, { useEffect, useMemo } from 'react';
import { View, Text, Pressable, ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Modal from './Modal';
import { useApp } from './store';
import { Icon } from './ui';
import { quotes, useFeed } from './markets';
import { floating, Position } from './positions';
import { bookedMoney, openMoney } from './trades';
import { demoStats, accountNumbers, marginFor, OpenPart, capitalOf } from './demoAccount';
import DemoAccountPanel, { AccountStrip } from './DemoAccountPanel';

// The PAPER ACCOUNT for a narrow window (the phone-style Paper Trade terminal has no room for the full page): the same numbers, tabs and
// functions as the Paper Account section of the wide Paper Trade page (balance, deposit / withdraw, risk rules, robot, reset), in a pop-up.
const money = (n: number) => `$${n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
export default function PaperAccountSheet({ onClose }: { onClose: () => void }) {
  const { th, rtl, positions, signals, journal, acct, setAcct, desk, setDesk, toast } = useApp();
  const insets = useSafeAreaInsets();
  useFeed(true);
  const START = capitalOf(acct), rate = (id: string) => quotes[id]?.price;
  const mark = (p: Position) => { const x = quotes[p.symId]; return p.side === 'buy' ? (x?.bid ?? x?.price) : (x?.ask ?? x?.price); };
  useEffect(() => { if (Math.abs(desk.balance - START) > 0.004) setDesk({ balance: START }); }, [START, desk.balance]); // one balance everywhere (see ManualTradeDesk.web.tsx)
  const demoTrades = journal.filter((j) => j.date >= acct.resetAt).sort((a, b) => a.date - b.date);
  const closedPnl = demoTrades.reduce((a, j) => a + j.pnl, 0);
  const openParts: OpenPart[] = [
    ...positions.map((p) => { const m = mark(p); return { realized: p.realized, floating: m !== undefined ? floating(p, m) : 0, margin: marginFor(p.lots, p.symId, p.open, acct.leverage, rate) }; }),
    ...signals.filter((s) => s.status === 'open' && s.fill !== undefined).map((s) => { const m = quotes[s.symId]?.price; return { realized: bookedMoney(s), floating: m ? openMoney(s, m) : 0, margin: s.lots ? marginFor(s.lots * (1 - s.done), s.symId, s.fill as number, acct.leverage, rate) : 0 }; }),
  ];
  const nums = accountNumbers(START, closedPnl, openParts);
  const stats = useMemo(() => demoStats(demoTrades, START), [journal, START, acct.resetAt]);
  const doReset = (v: number) => {
    if (positions.length || signals.some((x) => x.status === 'open')) { toast('Close all open positions and running trades before resetting the account.', 'bad'); return; }
    setAcct({ start: v, resetAt: Date.now(), transfers: [] }); toast(`Paper account reset to ${money(v)}.`, 'good');
  };
  const w = 340;
  return (
    <Modal transparent animationType="slide" onRequestClose={onClose}>
      <View style={{ flex: 1, justifyContent: 'flex-end', backgroundColor: '#000A', direction: rtl ? 'rtl' : 'ltr' }}>
        <Pressable style={{ flex: 0.06 }} onPress={onClose} />
        <View style={{ flex: 0.94, backgroundColor: th.solid, borderTopLeftRadius: 6, borderTopRightRadius: 6, borderWidth: 1, borderColor: th.line, padding: 14, paddingBottom: Math.max(insets.bottom, 12) + 8, gap: 10 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <Text style={{ flex: 1, color: th.text, fontSize: 18, fontWeight: '900' }}>Paper Account</Text>
            <Pressable onPress={onClose} hitSlop={10} accessibilityRole="button" accessibilityLabel="Close"><Icon name="close" size={24} color={th.dim} /></Pressable>
          </View>
          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ gap: 14, paddingBottom: 12 }}>
            <AccountStrip acct={acct} s={stats} a={nums} w={w} />
            <DemoAccountPanel acct={acct} setAcct={setAcct} s={stats} a={nums} w={w} onReset={doReset} />
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}
