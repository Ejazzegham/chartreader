import React, { useEffect, useRef } from 'react';
import { View, Text, Animated, Easing, Image, Platform } from 'react-native';
import * as SplashScreen from 'expo-splash-screen';
import { useRealWindow } from './win';

const MARK = require('../assets/logo-mark.png'); // 512 x 427, transparent background

// Start screen (design option A, "Light, minimal"): soft page, the logo, the name, one line, a thin blue progress bar.
// Same screen on the phone and the website. It stays for `duration` ms (App.tsx: SPLASH_MS), waits until the app is ready (`done`), fades out, then calls onGone.
const INK = '#0F172A', SUB = '#475569', FOOT = '#64748B', TRACK = '#D8DEE9', BLUE = '#7C3AED';
const PAGE = Platform.OS === 'web' ? '#F4F6FA' : '#FFFFFF'; // the phone's own start image is white, so the hand-over to this screen has no flash
const TAGLINE = 'Market analysis, made clear.';
const POWERED_BY = 'PoiReader Intelligence'; // change this one line to name your engine / company

export default function SplashClean({ done, onGone, duration = 3400 }: { done: boolean; onGone: () => void; duration?: number }) {
  const { width: W } = useRealWindow();
  const logoW = Math.min(168, Math.max(120, W * 0.4)), nameSize = W < 520 ? 32 : 40, barW = Math.min(220, W * 0.6);
  const logo = useRef(new Animated.Value(0)).current, name = useRef(new Animated.Value(0)).current, sub = useRef(new Animated.Value(0)).current;
  const bar = useRef(new Animated.Value(0)).current, prog = useRef(new Animated.Value(0)).current, out = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    const ease = Easing.out(Easing.cubic);
    Animated.timing(logo, { toValue: 1, duration: 700, easing: ease, useNativeDriver: true }).start();
    Animated.timing(name, { toValue: 1, duration: 600, delay: 250, easing: ease, useNativeDriver: true }).start();
    Animated.timing(sub, { toValue: 1, duration: 600, delay: 450, easing: ease, useNativeDriver: true }).start();
    Animated.timing(bar, { toValue: 1, duration: 500, delay: 600, easing: ease, useNativeDriver: true }).start();
    Animated.timing(prog, { toValue: 1, duration, easing: Easing.bezier(0.3, 0.1, 0.2, 1), useNativeDriver: false }).start(); // width cannot use the native driver
  }, []);

  useEffect(() => {
    if (!done) return;
    Animated.timing(out, { toValue: 0, duration: 350, easing: Easing.out(Easing.quad), useNativeDriver: true }).start(() => onGone());
  }, [done]);

  const rise = (v: Animated.Value, px = 10) => ({ opacity: v, transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [px, 0] }) }] });

  return (
    <Animated.View
      pointerEvents={done ? 'none' : 'auto'}
      onLayout={() => SplashScreen.hideAsync().catch(() => {})}
      style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: PAGE, zIndex: 100, elevation: 100, opacity: out, direction: 'ltr', alignItems: 'center', justifyContent: 'center' }}
    >
      <Animated.View accessibilityLabel="PoiReader logo" style={[{ width: logoW, height: logoW * (427 / 512) }, { opacity: logo, transform: [{ scale: logo.interpolate({ inputRange: [0, 1], outputRange: [0.94, 1] }) }] }]}>
        <Image source={MARK} style={{ width: '100%', height: '100%' }} resizeMode="contain" />
      </Animated.View>
      <Animated.Text accessibilityRole="header" style={[{ marginTop: 20, color: INK, fontSize: nameSize, fontWeight: '700', letterSpacing: -0.8 }, rise(name)]}>PoiReader</Animated.Text>
      <Animated.Text style={[{ marginTop: 10, color: SUB, fontSize: 17, paddingHorizontal: 24, textAlign: 'center' }, rise(sub, 6)]}>{TAGLINE}</Animated.Text>
      <Animated.View style={{ marginTop: 56, width: barW, height: 3, borderRadius: 3, backgroundColor: TRACK, overflow: 'hidden', opacity: bar }}>
        <Animated.View style={{ height: 3, backgroundColor: BLUE, width: prog.interpolate({ inputRange: [0, 1], outputRange: [0, barW] }) }} />
      </Animated.View>
      <Animated.Text style={{ position: 'absolute', bottom: 92, left: 0, right: 0, textAlign: 'center', color: FOOT, fontSize: 12, letterSpacing: 1.6, opacity: bar }}>LOADING YOUR WORKSPACE</Animated.Text>
      <Animated.View accessibilityLabel={`Powered by ${POWERED_BY}`} style={{ position: 'absolute', bottom: 34, left: 0, right: 0, alignItems: 'center', opacity: bar, transform: [{ translateY: bar.interpolate({ inputRange: [0, 1], outputRange: [8, 0] }) }] }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
          <View style={{ width: 36, height: 1, backgroundColor: TRACK }} />
          <Text style={{ color: FOOT, fontSize: 10.5, fontWeight: '600', letterSpacing: 3.2 }}>POWERED BY</Text>
          <View style={{ width: 36, height: 1, backgroundColor: TRACK }} />
        </View>
        <Text style={{ marginTop: 8, color: INK, fontSize: 15, fontWeight: '800', letterSpacing: 2.4 }}>{POWERED_BY.toUpperCase()}</Text>
      </Animated.View>
    </Animated.View>
  );
}
