import React, { useEffect, useRef, useState } from 'react';
import { View, Animated, Easing, Platform } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Provider, useApp } from './src/store';
import AuthFlow from './src/AuthFlow';
import PinScreen from './src/PinScreen';
import Gate from './src/Gate';
import Home from './src/screens/Home';
import Markets from './src/screens/Markets';
import Journal from './src/screens/Journal';
import { useLayout } from './src/win';
import Risk from './src/screens/Risk';
import Settings from './src/screens/Settings';
import ForexHours from './src/screens/ForexHours';
import PropFirms from './src/screens/PropFirms';
import Brokers from './src/screens/Brokers';
import CryptoExchanges from './src/screens/CryptoExchanges';
import Community from './src/screens/Community';
import TradeEdge, { GoEdgeChecklist } from './src/screens/TradeEdge';
import News from './src/screens/News';
import About from './src/screens/About';
import ManualTrade from './src/screens/ManualTrade';
import RightSidebar from './src/RightSidebar';
import TradeHistory from './src/TradeHistory';
import TradingView from './src/screens/TradingView';
import ProAnalysis from './src/screens/ProAnalysis';
import NotificationCenter from './src/NotificationCenter';
import AdminPanel from './src/screens/AdminPanel';
import Help from './src/Help';
import { EarnSheet } from './src/CreditUI';
import Dock from './src/Dock';
import { Tracker, Toasts } from './src/Tracker';
import { NAV } from './src/nav';
import AnimatedSplash from './src/Splash';
import ErrorBoundary from './src/ErrorBoundary';
import LiveBackdrop from './src/LiveBackdrop';
import { sheet } from './src/sheet';
import Frame from './src/Frame';
import { useDesktop, DesktopShell } from './src/Desktop';
import * as SplashScreen from 'expo-splash-screen';

SplashScreen.preventAutoHideAsync().catch(() => {}); // keep the phone's splash up until our animated one is drawn

const SPLASH_MS = Platform.OS === 'web' ? 3400 : 3600; // minimum time the start screen stays up so the whole intro plays (it leaves as soon as the app is ready after that)
// ICT Lab, Top-Down and Scanner moved into the Analysis tab. Their old slots keep the tab numbers stable and forward to the right method.
const Go = (method: string, slot: number) => function Go() {
  const { tab, setTab, setAmethod } = useApp();
  useEffect(() => { if (tab === slot) { setAmethod(method); setTab(1); } }, [tab]);
  return null;
};
// Trade History was merged into the History page (tab 5). Its old slot (21) keeps the tab numbers stable and forwards there.
const GoHistory = function GoHistory() {
  const { tab, setTab } = useApp();
  useEffect(() => { if (tab === 21) setTab(5); }, [tab]);
  return null;
};
// The Journal and Paper Trade are one page on the website (tab 16, "Paper Trade"). On a wide screen the Journal slot (3) forwards there; the phone keeps its own Journal screen.
const JournalPage = function JournalPage() {
  const { tab, setTab } = useApp();
  const wide = useLayout().mode === 'desktop';
  useEffect(() => { if (wide && tab === 3) setTab(16); }, [tab, wide]);
  return wide ? null : <Gate what="Paper Trade"><Journal /></Gate>;
};
// The Paper Account is a section of the Paper Trade page (tab 16). Its old slot (23) keeps the tab numbers stable and forwards there.
const GoPaper = function GoPaper() {
  const { tab, setTab } = useApp();
  useEffect(() => { if (tab === 23) setTab(16); }, [tab]);
  return null;
};
const Gone = function Gone() { // removed pages: keep the tab number, go Home
  const { tab, setTab } = useApp();
  useEffect(() => { if ([1, 5, 7, 10, 12, 14].includes(tab)) setTab(0); }, [tab]);
  return null;
};
const PaperTradePage = function PaperTradePage() { return <Gate what="Paper Trade"><ManualTrade /></Gate>; };
// Analysis (tab 1) and Paper Trade (tab 16, and the phone Journal at tab 3) need an account and a live trial / plan; everything else is open to guests (see src/Gate.tsx).
const COMPS = [Home, Gone, Markets, JournalPage, Risk, Gone, Settings, Gone, ForexHours, TradeEdge, Gone, GoEdgeChecklist, Gone, News, Gone, About, PaperTradePage, PropFirms, Brokers, CryptoExchanges, Community, GoHistory, TradingView, GoPaper, ProAnalysis]; // same order as NAV in src/nav.ts
const TABS = NAV.map((n, i) => ({ key: n.key, icon: n.icon, Comp: COMPS[i] }));

// Every page stays mounted (so charts keep their state). The one you open fades and rises in.
function Page({ active, children }: { active: boolean; children: React.ReactNode }) {
  const v = useRef(new Animated.Value(active ? 1 : 0)).current;
  useEffect(() => { if (active) { v.setValue(0); Animated.timing(v, { toValue: 1, duration: 260, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start(); } }, [active]);
  return <Animated.View style={{ flex: 1, display: active ? 'flex' : 'none', opacity: v.interpolate({ inputRange: [0, 1], outputRange: [0.2, 1] }), transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [14, 0] }) }] }}>{children}</Animated.View>;
}

function Root() {
  const { th, rtl, ready, loggedIn, locked, covered, tab, enter, adminOpen, setAdminOpen, lic, authOpen, setAuthOpen } = useApp();
  const [minTime, setMinTime] = useState(false); // start screen: shown for at least SPLASH_MS
  const [gone, setGone] = useState(false);
  const desk = useDesktop(); // website on a wide screen: sidebar + page + market watch instead of the bottom bar
  useEffect(() => { const id = setTimeout(() => setMinTime(true), SPLASH_MS); return () => clearTimeout(id); }, []);
  const splash = !gone && <AnimatedSplash done={ready && minTime} duration={SPLASH_MS} onGone={() => setGone(true)} />;

  // One stable tree: the splash stays mounted on top (same position) while the app underneath finishes loading.
  return (
    <View style={{ flex: 1, backgroundColor: ready ? (Platform.OS === 'web' ? 'transparent' : th.bg) : '#FFFFFF', direction: rtl ? 'rtl' : 'ltr' }}>
      <StatusBar style={gone ? (th.dark ? 'light' : 'dark') : 'dark'} />
      {ready && <LiveBackdrop />}
      {ready && (loggedIn && locked ? (
        <PinScreen mode="unlock" onDone={enter} />
      ) : !loggedIn && authOpen ? (
        // A visitor chose Log in / Sign up (from the top bar or from the Analysis / Paper Trade wall). Everyone else browses the site without an account.
        <AuthFlow start={authOpen} onBack={() => setAuthOpen('')} />
      ) : (
        <View style={{ flex: 1 }}>
          {desk ? (
            <DesktopShell>
              {TABS.map(({ key, Comp }, i) => (
                <Page key={key} active={tab === i}><Comp /></Page>
              ))}
            </DesktopShell>
          ) : (
            <>
              <View style={{ flex: 1, ...sheet(th) }}>
                {TABS.map(({ key, Comp }, i) => (
                  <Page key={key} active={tab === i}><Comp /></Page>
                ))}
              </View>
              <Dock />
              <RightSidebar />
            </>
          )}
          <TradeHistory />
          <NotificationCenter />
          <Tracker />
          {lic.admin && <AdminPanel visible={adminOpen} onClose={() => setAdminOpen(false)} />}
          <Toasts />
          {covered && <View style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, zIndex: 100 }}><PinScreen mode="unlock" onDone={enter} /></View>}
        </View>
      ))}
      {ready && loggedIn && !locked && <EarnSheet />}{/* the "Free credits" window: ad credits for people without premium access (renders nothing for everybody else) */}
      {ready && loggedIn && !locked && <Help />}{/* the Help screen is outside the locked / unlocked branches, so it opens from the lock page too */}
      {splash}
    </View>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <Frame>
        <Provider>
          <ErrorBoundary>
            <Root />
          </ErrorBoundary>
        </Provider>
      </Frame>
    </SafeAreaProvider>
  );
}
