import React, { useEffect, useState } from 'react';
import { View, Text, Pressable, ScrollView, StatusBar } from 'react-native';
import Modal from './Modal';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useApp } from './store';
import { Icon, Btn, Card } from './ui';
import * as L from './license';

// Screens for the ad credits (rules and numbers: creditsEngine.ts, server: worker/src/server/credits.js).
//   <EarnSheet />          the "Free credits" window. Mounted once in App.tsx. Opens by itself when a credit is needed and there is none.
//   <CreditBar />          the thin status bar at the top of Analysis for people without premium access.
//   <LockedAnalysis ... /> the card that stands in front of a method + pair until 1 credit is used.
// Google Play: a build that must not point people to outside payments (STORE_BUILD) hides the "Premium" buttons.
const STORE = !!(L as any).STORE_BUILD;
const PREMIUM_TAB = 16; // the Paper Trade page: it shows the plans / payment page to anybody without access

function Segments({ done, total, color, off }: { done: number; total: number; color: string; off: string }) {
  return (
    <View style={{ flexDirection: 'row', gap: 6, alignSelf: 'stretch' }} accessibilityRole="progressbar" accessibilityLabel={`${done} of ${total} ads watched`}>
      {Array.from({ length: total }).map((_, i) => <View key={i} style={{ flex: 1, height: 8, borderRadius: 4, backgroundColor: i < done ? color : off }} />)}
    </View>
  );
}

export function EarnSheet() {
  const { th, rtl, credits: c, setTab } = useApp();
  const insets = useSafeAreaInsets();
  const [msg, setMsg] = useState<{ text: string; good: boolean } | null>(null);
  const [, tick] = useState(0);
  useEffect(() => { if (!c.sheet) { setMsg(null); return; } const i = setInterval(() => tick((n) => n + 1), 1000); return () => clearInterval(i); }, [c.sheet]);
  if (!c.mode || !c.sheet) return null;

  const v = c.view, cool = Math.ceil(c.cooldownLeft() / 1000);
  const full = !!v && v.balance >= v.maxBalance, daily = !!v && v.adsLeftToday <= 0;
  const next = Math.min(c.progress + 1, c.perCredit);
  const why = !c.available ? 'Connecting…' : full ? `You have the maximum of ${v!.maxBalance} credits. Use one first.` : daily ? `Daily limit reached (${v!.maxAdsPerDay} ads). Come back tomorrow.` : !c.adsReady ? 'Website ads coming soon' : cool > 0 ? `Next ad in ${cool} s` : '';
  const watch = async () => {
    setMsg(null);
    const r = await c.watchAd();
    if (r.ok) setMsg({ text: r.granted ? 'Credit earned! You can run one analysis or one scan now.' : `Ad counted. ${Math.max(0, c.perCredit - (r.progress ?? 0))} more for your next credit.`, good: true });
    else if (r.msg) setMsg({ text: r.msg, good: false });
  };
  const close = () => c.closeEarn();
  const premium = () => { close(); setTab(PREMIUM_TAB); };
  const left = c.perCredit - c.progress;

  return (
    <Modal animationType="slide" onRequestClose={close} statusBarTranslucent>
      <View style={{ flex: 1, backgroundColor: th.bg, direction: rtl ? 'rtl' : 'ltr' }}>
        <View style={{ paddingTop: Math.max(insets.top, StatusBar.currentHeight ?? 0, 24) + 14, paddingBottom: 12, paddingHorizontal: 14, borderBottomWidth: 1, borderBottomColor: th.line, backgroundColor: th.panel, flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <Pressable onPress={close} hitSlop={8} accessibilityRole="button" accessibilityLabel="Close" style={{ width: 38, height: 38, borderRadius: 6, borderWidth: 1, borderColor: th.line, alignItems: 'center', justifyContent: 'center' }}>
            <Icon name="close" size={20} color={th.text} />
          </Pressable>
          <View style={{ flex: 1 }}>
            <Text accessibilityRole="header" style={{ color: th.text, fontSize: 18, fontWeight: '900' }} numberOfLines={1}>Free credits</Text>
            <Text style={{ color: th.dim, fontSize: 11.5 }}>Watch {c.perCredit} short ads, get 1 credit</Text>
          </View>
        </View>

        <ScrollView contentContainerStyle={{ padding: 14, gap: 12, paddingBottom: insets.bottom + 28, width: '100%', maxWidth: 560, alignSelf: 'center' }} keyboardShouldPersistTaps="handled">
          <Card glow style={{ gap: 14, alignItems: 'center', paddingVertical: 20 }}>
            <View style={{ width: 56, height: 56, borderRadius: 28, backgroundColor: th.gold + '24', alignItems: 'center', justifyContent: 'center' }}><Icon name="flash" size={28} color={th.gold} /></View>
            <View style={{ alignItems: 'center' }}>
              <Text accessibilityLabel={`${c.balance} credits`} style={{ color: th.text, fontSize: 44, fontWeight: '900', letterSpacing: -1 }}>{c.available ? c.balance : '–'}</Text>
              <Text style={{ color: th.dim, fontSize: 13, fontWeight: '700' }}>{c.balance === 1 ? 'credit available' : 'credits available'}</Text>
            </View>
            <View style={{ alignSelf: 'stretch', gap: 8 }}>
              <Segments done={c.progress} total={c.perCredit} color={th.accent} off={th.line} />
              <Text style={{ color: th.dim, fontSize: 12, textAlign: 'center' }}>{c.progress === 0 ? `Watch ${c.perCredit} ads to earn 1 credit` : `${c.progress} of ${c.perCredit} ads watched · ${left} more for 1 credit`}</Text>
            </View>
            <View style={{ alignSelf: 'stretch', gap: 8 }}>
              <Btn icon="play-circle" label={c.busy ? 'Loading ad…' : why ? why : `Watch ad ${next} of ${c.perCredit}`} onPress={watch} busy={c.busy} disabled={!!why} />
              {!!msg && (
                <View accessibilityRole="alert" style={{ flexDirection: 'row', gap: 8, alignItems: 'center', padding: 10, borderRadius: 6, borderWidth: 1, borderColor: (msg.good ? th.buy : th.sell) + '66', backgroundColor: (msg.good ? th.buy : th.sell) + '14' }}>
                  <Icon name={msg.good ? 'checkmark-circle' : 'alert-circle'} size={18} color={msg.good ? th.buy : th.sell} />
                  <Text style={{ color: th.text, fontSize: 12.5, lineHeight: 18, flex: 1 }}>{msg.text}</Text>
                </View>
              )}
              {!c.adsReady && c.available && (
                <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center', padding: 10, borderRadius: 6, borderWidth: 1, borderColor: th.accent + '66', backgroundColor: th.accent + '14' }}>
                  <Icon name="phone-portrait" size={18} color={th.accent} />
                  <Text style={{ color: th.text, fontSize: 12.5, lineHeight: 18, flex: 1 }}>Watching ads on the website is coming soon. For now, earn credits in the Chart Reader mobile app. Log in there with the same account, and your credits appear here too.</Text>
                </View>
              )}
              {c.balance > 0 && !!msg?.good && <Btn ghost icon="analytics" label="Back to analysis" onPress={close} />}
            </View>
          </Card>

          <Card style={{ gap: 10 }}>
            <Text style={{ color: th.text, fontSize: 14, fontWeight: '800' }}>What 1 credit gives you</Text>
            {[
              ['analytics', 'One analysis', `One method on one pair. It stays open for ${v?.unlockMinutes ?? 30} minutes while you stay on that pair and method.`],
              ['radio', 'One scanner run', 'One scan of the market you picked, with the methods you ticked.'],
            ].map(([ic, t1, t2]) => (
              <View key={t1} style={{ flexDirection: 'row', gap: 12, alignItems: 'flex-start' }}>
                <View style={{ width: 34, height: 34, borderRadius: 6, backgroundColor: th.accent + '1F', alignItems: 'center', justifyContent: 'center' }}><Icon name={ic} size={17} color={th.accent} /></View>
                <View style={{ flex: 1 }}><Text style={{ color: th.text, fontSize: 13.5, fontWeight: '800' }}>{t1}</Text><Text style={{ color: th.dim, fontSize: 12, lineHeight: 17 }}>{t2}</Text></View>
              </View>
            ))}
            <Text style={{ color: th.dim, fontSize: 11.5, lineHeight: 16 }}>Up to {v?.maxAdsPerDay ?? 15} ads a day{v ? ` (${v.adsLeftToday} left today)` : ''}. Credits are saved on your account, on the phone and on the website.</Text>
          </Card>

          {!STORE && (
            <Card style={{ gap: 10 }}>
              <View style={{ flexDirection: 'row', gap: 12, alignItems: 'center' }}>
                <View style={{ width: 34, height: 34, borderRadius: 6, backgroundColor: th.gold + '22', alignItems: 'center', justifyContent: 'center' }}><Icon name="diamond" size={17} color={th.gold} /></View>
                <View style={{ flex: 1 }}><Text style={{ color: th.text, fontSize: 13.5, fontWeight: '800' }}>No ads, no limits</Text><Text style={{ color: th.dim, fontSize: 12, lineHeight: 17 }}>Premium: unlimited analysis and scans, auto re-scan, background alerts and paper trading.</Text></View>
              </View>
              <Btn ghost icon="diamond-outline" label="See Premium plans" onPress={premium} />
            </Card>
          )}
        </ScrollView>
      </View>
    </Modal>
  );
}

// Thin status bar at the top of Analysis (only for people who pay with credits).
export function CreditBar() {
  const { th, credits: c, setTab } = useApp();
  if (!c.mode) return null;
  return (
    <View accessibilityRole="summary" style={{ flexDirection: 'row', alignItems: 'center', gap: 10, flexWrap: 'wrap', padding: 10, borderRadius: 6, borderWidth: 1, borderColor: th.gold + '55', backgroundColor: th.gold + '12' }}>
      <Icon name="flash" size={18} color={th.gold} />
      <View style={{ flex: 1, minWidth: 150 }}>
        <Text style={{ color: th.text, fontSize: 13, fontWeight: '800' }}>{c.available ? `${c.balance} ${c.balance === 1 ? 'credit' : 'credits'}` : 'Credits'}<Text style={{ color: th.dim, fontWeight: '600' }}>{c.available ? `  ·  ${c.progress}/${c.perCredit} ads to the next` : '  ·  connecting…'}</Text></Text>
        <Text style={{ color: th.dim, fontSize: 11, lineHeight: 15 }}>Free mode: 1 credit = 1 analysis or 1 scanner run.</Text>
      </View>
      <Pressable onPress={c.openEarn} accessibilityRole="button" accessibilityLabel="Get free credits" style={({ pressed }) => ({ height: 34, paddingHorizontal: 12, borderRadius: 6, backgroundColor: th.accent, alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 6, opacity: pressed ? 0.85 : 1 })}>
        <Icon name="play-circle" size={16} color={th.onAccent} /><Text style={{ color: th.onAccent, fontWeight: '800', fontSize: 12.5 }}>Get credits</Text>
      </Pressable>
      {!STORE && (
        <Pressable onPress={() => setTab(PREMIUM_TAB)} accessibilityRole="button" accessibilityLabel="See Premium plans" style={({ pressed }) => ({ height: 34, paddingHorizontal: 12, borderRadius: 6, borderWidth: 1, borderColor: th.gold, alignItems: 'center', justifyContent: 'center', opacity: pressed ? 0.85 : 1 })}>
          <Text style={{ color: th.gold, fontWeight: '800', fontSize: 12.5 }}>Premium</Text>
        </Pressable>
      )}
    </View>
  );
}

// Stands in front of one analysis (method + pair) until a credit is used. `what` e.g. "ICT Lab", `pair` e.g. "EUR/USD".
export function LockedAnalysis({ what, pair, analyzeKey }: { what: string; pair: string; analyzeKey: string }) {
  const { th, credits: c } = useApp();
  const [busy, setBusy] = useState(false), [err, setErr] = useState('');
  if (!c.mode) return null;
  const has = c.balance > 0;
  const go = async () => {
    if (!has) { c.openEarn(); return; }
    setBusy(true); setErr('');
    const r = await c.spendAnalysis(analyzeKey);
    setBusy(false);
    if (r && r !== '__earn') setErr(r);
  };
  const mins = c.view?.unlockMinutes ?? 30;
  return (
    <Card style={{ gap: 12, alignItems: 'center', paddingVertical: 22 }}>
      <View style={{ width: 54, height: 54, borderRadius: 27, backgroundColor: th.accent + '1F', alignItems: 'center', justifyContent: 'center' }}><Icon name="lock-closed" size={24} color={th.accent} /></View>
      <Text accessibilityRole="header" style={{ color: th.text, fontSize: 17, fontWeight: '900', textAlign: 'center' }}>Analyze {pair} with {what}</Text>
      <Text style={{ color: th.dim, fontSize: 13, lineHeight: 19, textAlign: 'center', maxWidth: 420 }}>Uses 1 credit. The analysis stays open for {mins} minutes while you stay on this pair and method. Changing the pair or the method uses a new credit.</Text>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 10, height: 28, borderRadius: 6, backgroundColor: th.gold + '1F', borderWidth: 1, borderColor: th.gold + '66' }}>
        <Icon name="flash" size={14} color={th.gold} /><Text style={{ color: th.text, fontSize: 12, fontWeight: '800' }}>{c.available ? `${c.balance} ${c.balance === 1 ? 'credit' : 'credits'} · ${c.progress}/${c.perCredit} ads` : 'Connecting…'}</Text>
      </View>
      <View style={{ alignSelf: 'stretch', maxWidth: 420, width: '100%', gap: 8 }}>
        <Btn icon={has ? 'analytics' : 'play-circle'} label={has ? 'Use 1 credit and analyze' : `Watch ads to earn a credit (${c.progress}/${c.perCredit})`} onPress={go} busy={busy} disabled={!c.available} />
        {has && <Btn ghost icon="play-circle-outline" label="Get more credits" onPress={c.openEarn} />}
      </View>
      {!!err && <Text accessibilityRole="alert" style={{ color: th.sell, fontSize: 12.5, lineHeight: 18, textAlign: 'center' }}>{err}</Text>}
    </Card>
  );
}
