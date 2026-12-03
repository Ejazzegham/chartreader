import React, { useEffect, useRef } from 'react';
import { View, Text, Animated, Easing, Image } from 'react-native';
import * as SplashScreen from 'expo-splash-screen';
import { useRealWindow } from './win';

const MARK = require('../assets/logo-mark.png'); // 512 x 427, transparent background

// Start screen "POI Radar" (website): deep purple-black page, the logo with sonar ripples, a rotating radar sweep and amber POI blips,
// then the name, tagline, a gradient progress bar and a "Powered by Bahu Technology" credit.
// Same contract as SplashClean: it stays for `duration` ms, waits until the app is ready (`done`), fades out, then calls onGone.
const BG = '#07050F', INK = '#F1F5F9', SUB = '#94A3B8', LAV = '#E9D5FF', P1 = '#7C3AED', P2 = '#A855F7', AMBER = '#FBBF24';
const TAGLINE = 'Market analysis, made clear.';
const POWERED_BY = 'Bahu Technology';
const css = (s: object) => s as any; // web-only style props (gradients, masks, glow) that the React Native types do not list

// one repeating 0 -> 1 value; `delay` staggers the start
function useLoop(ms: number, delay = 0) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const loop = Animated.loop(Animated.timing(v, { toValue: 1, duration: ms, easing: Easing.linear, useNativeDriver: true }));
    const t = setTimeout(() => loop.start(), delay);
    return () => { clearTimeout(t); loop.stop(); };
  }, []);
  return v;
}

function Ripple({ delay, size }: { delay: number; size: number }) {
  const v = useLoop(3600, delay);
  return (
    <Animated.View pointerEvents="none" style={{
      position: 'absolute', left: '50%', top: '50%', width: size, height: size, marginLeft: -size / 2, marginTop: -size / 2,
      borderRadius: size / 2, borderWidth: 1.5, borderColor: P2,
      opacity: v.interpolate({ inputRange: [0, 0.02, 1], outputRange: [0, 0.9, 0] }),
      transform: [{ scale: v.interpolate({ inputRange: [0, 1], outputRange: [0.4, 5.5] }) }],
    }} />
  );
}

function Sweep({ size }: { size: number }) {
  const v = useLoop(3200);
  const mask = 'radial-gradient(circle, #000 20%, transparent 70%)';
  return (
    <Animated.View pointerEvents="none" style={css({
      position: 'absolute', left: '50%', top: '50%', width: size, height: size, marginLeft: -size / 2, marginTop: -size / 2, borderRadius: size / 2,
      backgroundImage: 'conic-gradient(from 0deg, transparent 70%, rgba(168,85,247,0.33) 96%, rgba(233,213,255,0.67) 100%)',
      maskImage: mask, WebkitMaskImage: mask,
      transform: [{ rotate: v.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] }) }],
    })} />
  );
}

function Blip({ delay, x, y }: { delay: number; x: number; y: number }) {
  const v = useLoop(3200, delay);
  return (
    <Animated.View pointerEvents="none" style={css({
      position: 'absolute', left: '50%', top: '50%', width: 9, height: 9, marginLeft: x - 4.5, marginTop: y - 4.5, backgroundColor: AMBER,
      boxShadow: '0 0 14px 3px rgba(245,158,11,0.8)',
      opacity: v.interpolate({ inputRange: [0, 0.06, 0.12, 0.5, 1], outputRange: [0, 0, 1, 0.8, 0] }),
      transform: [{ rotate: '45deg' }, { scale: v.interpolate({ inputRange: [0, 0.06, 0.12, 0.5, 1], outputRange: [0.3, 0.3, 1.3, 1, 1] }) }],
    })} />
  );
}

export default function SplashRadar({ done, onGone, duration = 3400 }: { done: boolean; onGone: () => void; duration?: number }) {
  const { width: W } = useRealWindow();
  const logoW = Math.min(200, Math.max(130, W * 0.46)), logoH = logoW * (427 / 512);
  const nameSize = W < 520 ? 34 : 44, barW = Math.min(220, W * 0.6), m = Math.min(W * 0.34, 170);
  const logo = useRef(new Animated.Value(0)).current, name = useRef(new Animated.Value(0)).current, sub = useRef(new Animated.Value(0)).current;
  const bar = useRef(new Animated.Value(0)).current, prog = useRef(new Animated.Value(0)).current, foot = useRef(new Animated.Value(0)).current, out = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    const ease = Easing.out(Easing.cubic);
    Animated.timing(logo, { toValue: 1, duration: 1000, easing: ease, useNativeDriver: true }).start();
    Animated.timing(name, { toValue: 1, duration: 800, delay: 400, easing: ease, useNativeDriver: true }).start();
    Animated.timing(sub, { toValue: 1, duration: 800, delay: 650, easing: ease, useNativeDriver: true }).start();
    Animated.timing(bar, { toValue: 1, duration: 600, delay: 800, easing: ease, useNativeDriver: true }).start();
    Animated.timing(foot, { toValue: 1, duration: 1000, delay: 1200, easing: ease, useNativeDriver: true }).start();
    Animated.timing(prog, { toValue: 1, duration, delay: 600, easing: Easing.bezier(0.3, 0.1, 0.2, 1), useNativeDriver: false }).start(); // width cannot use the native driver
  }, []);

  useEffect(() => {
    if (!done) return;
    Animated.timing(out, { toValue: 0, duration: 350, easing: Easing.out(Easing.quad), useNativeDriver: true }).start(() => onGone());
  }, [done]);

  const rise = (v: Animated.Value, px = 14) => ({ opacity: v, transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [px, 0] }) }] });

  return (
    <Animated.View
      pointerEvents={done ? 'none' : 'auto'}
      onLayout={() => SplashScreen.hideAsync().catch(() => {})}
      style={css({ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: BG, zIndex: 100, elevation: 100, opacity: out, direction: 'ltr', alignItems: 'center', justifyContent: 'center', overflow: 'hidden',
        backgroundImage: 'radial-gradient(circle at 50% 42%, rgba(91,33,182,0.38), transparent 55%)' })}
    >
      {/* logo with the radar around it */}
      <View style={{ width: logoW, height: logoH, alignItems: 'center', justifyContent: 'center' }}>
        <Animated.View pointerEvents="none" style={{ position: 'absolute', left: 0, top: 0, width: logoW, height: logoH, opacity: logo }}>
          <Sweep size={Math.min(760, W * 1.3)} />
          {[0, 1200, 2400].map(d => <Ripple key={d} delay={d} size={logoW + 30} />)}
          {([[-1.1, -0.9], [1.3, -0.5], [-0.7, 0.9], [1.0, 1.1], [0.2, -1.4]] as const).map((p, i) => <Blip key={i} delay={i * 640} x={p[0] * m} y={p[1] * m} />)}
        </Animated.View>
        <Animated.View accessibilityLabel="PoiReader logo" style={css({ width: logoW, height: logoH, opacity: logo, filter: 'drop-shadow(0 0 28px rgba(124,58,237,0.67))',
          transform: [{ scale: logo.interpolate({ inputRange: [0, 1], outputRange: [0.7, 1] }) }] })}>
          <Image source={MARK} style={{ width: '100%', height: '100%' }} resizeMode="contain" />
        </Animated.View>
      </View>

      <Animated.Text accessibilityRole="header" style={css({ marginTop: 22, color: INK, fontSize: nameSize, fontWeight: '700', letterSpacing: -1, textShadow: '0 0 24px rgba(168,85,247,0.55)', ...rise(name) })}>PoiReader</Animated.Text>
      <Animated.Text style={[{ marginTop: 10, color: SUB, fontSize: 16, letterSpacing: 0.3, paddingHorizontal: 24, textAlign: 'center' }, rise(sub, 10)]}>{TAGLINE}</Animated.Text>
      <Animated.View style={{ marginTop: 34, width: barW, height: 3, borderRadius: 3, backgroundColor: 'rgba(255,255,255,0.11)', overflow: 'hidden', opacity: bar }}>
        <Animated.View style={css({ height: 3, backgroundColor: P2, backgroundImage: `linear-gradient(90deg, ${P1}, ${P2}, ${LAV})`, boxShadow: '0 0 12px #C084FC',
          width: prog.interpolate({ inputRange: [0, 1], outputRange: [0, barW] }) })} />
      </Animated.View>

      {/* credit */}
      <Animated.View accessibilityLabel={`Powered by ${POWERED_BY}`} style={[{ position: 'absolute', bottom: 34, left: 0, right: 0, alignItems: 'center' }, rise(foot, 8)]}>
        <View style={css({ width: 56, height: 1, marginBottom: 12, backgroundImage: 'linear-gradient(90deg, transparent, #C084FC, transparent)', boxShadow: '0 0 10px #A855F7' })} />
        <Text style={{ color: SUB, fontSize: 11, fontWeight: '500', letterSpacing: 4 }}>POWERED BY</Text>
        <Text style={css({ marginTop: 7, color: LAV, fontSize: W < 520 ? 17 : 22, fontWeight: '700', letterSpacing: 3.5, textShadow: '0 0 14px rgba(168,85,247,0.6)' })}>{POWERED_BY.toUpperCase()}</Text>
      </Animated.View>
    </Animated.View>
  );
}
