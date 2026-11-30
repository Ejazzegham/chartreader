import React from 'react';
import { View, Text, ScrollView } from 'react-native';
import { useApp } from './store';
import { Icon, Btn } from './ui';
import { TRIAL_MS } from './license';
import Paywall from './Paywall';

// =====================================================================================
// Access rules for the website (and the phone app):
//   - Nobody has to sign up to look around: Home, Markets, TradingView, News, Community, Risk, Guide, About ... are open to everyone.
//   - Analysis and Paper Trade need an account. A visitor who opens one of them sees the sign-up wall below.
//   - An account has a free trial. When the trial (or a paid plan) ends, ONLY these two pages show the payment page (Paywall);
//     the rest of the site keeps working. After the person pays / renews, `live` turns true by itself and the page opens again.
// Wrap a page in <Gate what="Analysis"> to protect it. Nothing inside is mounted until access is valid.
// =====================================================================================
export default function Gate({ what, children }: { what: string; children: React.ReactNode }) {
  const { th, loggedIn, live, setAuthOpen } = useApp();
  if (loggedIn && live) return <>{children}</>;
  // Analysis is the one page that stays open without premium: it is paid with credits (3 rewarded ads = 1 credit = 1 analysis or 1 scanner run, see creditsEngine.ts).
  // The methods lock themselves inside the page, so nothing runs until a credit is used. Paper Trade stays Premium only.
  if (loggedIn && what === 'Analysis') return <>{children}</>;
  if (loggedIn) return <Paywall />; // signed in, but the trial / plan has ended (or access is still being checked)
  const days = Math.round(TRIAL_MS / 864e5);
  return (
    <ScrollView style={{ flex: 1 }} contentContainerStyle={{ flexGrow: 1, alignItems: 'center', justifyContent: 'center', padding: 20 }} keyboardShouldPersistTaps="handled">
      <View style={{ width: '100%', maxWidth: 460, backgroundColor: th.panel, borderWidth: 1, borderColor: th.line, borderRadius: 8, padding: 24, gap: 12, alignItems: 'center' }}>
        <View style={{ width: 56, height: 56, borderRadius: 8, backgroundColor: th.accent + '22', alignItems: 'center', justifyContent: 'center' }}>
          <Icon name="lock-closed" size={26} color={th.accent} />
        </View>
        <Text accessibilityRole="header" style={{ color: th.text, fontSize: 22, fontWeight: '900', textAlign: 'center' }}>Create a free account to use {what}</Text>
        <Text style={{ color: th.dim, fontSize: 14, lineHeight: 21, textAlign: 'center' }}>
          The rest of Chart Reader is open to everyone. {what} needs an account. Every new account starts with a {days}-day free trial, no payment needed.
        </Text>
        <View style={{ alignSelf: 'stretch', gap: 10, marginTop: 6 }}>
          <Btn label="Sign up free" icon="person-add-outline" onPress={() => setAuthOpen('signup')} />
          <Btn ghost label="I already have an account. Log in" icon="log-in-outline" onPress={() => setAuthOpen('login')} />
        </View>
      </View>
    </ScrollView>
  );
}
