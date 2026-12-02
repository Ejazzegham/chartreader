import React, { useEffect, useMemo, useRef, useState } from 'react';
import { View, Text, Platform, AccessibilityInfo } from 'react-native';
import Svg, { Defs, LinearGradient, Stop, Path, Rect, Line, Circle, G, ClipPath, Text as SvgText } from 'react-native-svg';
import { useApp } from './store';
import { ink } from './theme';
import { FX_SESSIONS, fmtClock, axisLabel, timelineDay } from './forexHours';
import { liquidityDay, liqLevel, LIQ_LOW, LIQ_HIGH } from './liquidity';

// Liquidity graph for the Forex Market Hours page: one curve for the whole day, coloured by the sessions that drive it
// (a gradient wherever two sessions overlap), with a lane per session underneath on the same hour axis.
// Colours, corners and borders come from the site theme; session colours and times come from src/forexHours.ts.
const WEB = Platform.OS === 'web';
type Tl = ReturnType<typeof timelineDay>;
const NAME = { low: 'Low', medium: 'Moderate', high: 'High' } as const;
const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const ease = (p: number) => 1 - Math.pow(1 - clamp(p), 4);
const rgb = (h: string) => { const n = parseInt(h.slice(1, 7), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
const blend = (items: { c: string; w: number }[], fallback: string) => {
  const t = items.reduce((a, b) => a + b.w, 0);
  if (t <= 0) return fallback;
  const o = [0, 0, 0];
  for (const it of items) { const c = rgb(it.c); for (let k = 0; k < 3; k++) o[k] += (c[k] * it.w) / t; }
  return '#' + o.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('');
};

// the soft ring that pulses around the "now" dot, kept in its own component so only this circle re-renders
function Pulse({ cx, cy, color }: { cx: number; cy: number; color: string }) {
  const [t, setT] = useState(0);
  useEffect(() => { const i = setInterval(() => setT((x) => (x + 0.04) % 1), 50); return () => clearInterval(i); }, []);
  return <Circle cx={cx} cy={cy} r={5 + 10 * t} fill="none" stroke={color} strokeWidth={1.5} opacity={0.55 * (1 - t)} />;
}

export default function LiquidityChart({ w, tz, tl, h24, nowMs, active, openKeys }: { w: number; tz: string; tl: Tl; h24: boolean; nowMs: number; active: boolean; openKeys: string[] }) {
  const { th } = useApp();
  const C = { card: th.panel, alt: th.panel2, line: th.line, head: th.text, body: th.dim, blue: th.accent };
  const [cw, setCw] = useState(Math.max(300, w - 42));
  const [prog, setProg] = useState(0);
  const [seen, setSeen] = useState(!WEB);
  const [reduce, setReduce] = useState(WEB && typeof matchMedia === 'function' ? matchMedia('(prefers-reduced-motion: reduce)').matches : false);
  const [hover, setHover] = useState<number | null>(null);
  const ref = useRef<any>(null);
  const day = useMemo(() => liquidityDay(tl.start, tl.end), [tl.start, tl.end]);
  const N = day.samples.length - 1;

  useEffect(() => { if (!WEB) AccessibilityInfo.isReduceMotionEnabled?.().then(setReduce).catch(() => {}); }, []);
  // on the website the draw-in plays when the chart scrolls into view
  useEffect(() => {
    if (!WEB || seen || !active) return;
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') { setSeen(true); return; }
    const io = new IntersectionObserver((e) => { if (e.some((x) => x.isIntersecting)) { setSeen(true); io.disconnect(); } }, { threshold: 0.3 });
    io.observe(el);
    return () => io.disconnect();
  }, [active, seen]);
  // draw-in: the curve rises from the baseline while a scan line sweeps left to right (replays when the day or zone changes)
  useEffect(() => {
    if (!seen || !active) return;
    if (reduce) { setProg(1); return; }
    setProg(0);
    const t0 = Date.now();
    let id = 0;
    const f = () => { const p = Math.min(1, (Date.now() - t0) / 2400); setProg(p); if (p < 1) id = requestAnimationFrame(f); };
    id = requestAnimationFrame(f);
    return () => cancelAnimationFrame(id);
  }, [seen, active, reduce, day]);

  // ---------- geometry
  const narrow = cw < 560, gl = narrow ? 66 : 96, gr = 12, pw = Math.max(100, cw - gl - gr), top = 28, chH = narrow ? 176 : 236, yb = top + chH;
  const ly0 = yb + 16, laneH = 20, laneG = 6, yL = ly0 + 4 * (laneH + laneG) - laneG, H = yL + 52;
  const X = (f: number) => gl + pw * f, Y = (v: number, sy = 1) => yb - 2 - (chH - 14) * v * sy;
  const mk = (sy: number) => { const l = 'M' + day.samples.map((s) => `${X(s.f).toFixed(1)},${Y(s.v, sy).toFixed(1)}`).join('L'); return { line: l, area: `${l}L${X(1)},${yb}L${X(0)},${yb}Z` }; };
  const fin = useMemo(() => mk(1), [day, cw]); // eslint-disable-line react-hooks/exhaustive-deps
  const e = ease(prog), sy = ease(Math.min(1, prog * 1.3)), done = prog >= 1;
  const P = done ? fin : mk(sy);
  const sweep = pw * e, scanX = gl + sweep;
  const scanI = clamp(Math.round((sweep / pw) * N), 0, N), scanY = Y(day.samples[scanI].v, sy);

  // colour gradient along the day: each sample blends the colours of the sessions open then, weighted by their share
  const stops = useMemo(() => { let last = th.dim; return day.samples.map((s, i) => { if (s.mix.length) last = blend(s.mix.map((m) => ({ c: m.s.color, w: m.w })), last); return <Stop key={i} offset={s.f} stopColor={last} />; }); }, [day, th.dim]);
  const sName = (i: number) => { if (i < 0) return ''; const m = day.samples[i].mix, t = m.reduce((a, b) => a + b.w, 0); return m.filter((x) => x.w / t >= 0.15).sort((a, b) => b.w - a.w).map((x) => x.s.city).join(' + '); };

  // ---------- now marker
  const nowPos = clamp((nowMs - tl.start) / tl.span), fi = nowPos * N, i0 = Math.floor(fi), i1 = Math.min(N, i0 + 1);
  const vNow = day.samples[i0].v + (day.samples[i1].v - day.samples[i0].v) * (fi - i0), nx = X(nowPos), ny = Y(vNow);
  const pillW = 86, pillX = clamp(nx - pillW / 2, gl, cw - gr - pillW);

  // ---------- hover / touch
  const idxAt = (px: number) => (px < gl - 4 || px > gl + pw + 4 ? null : clamp(Math.round(((px - gl) / pw) * N), 0, N));
  const inter: any = WEB
    ? { onMouseMove: (ev: any) => setHover(idxAt(ev.clientX - ev.currentTarget.getBoundingClientRect().left)), onMouseLeave: () => setHover(null) }
    : { onTouchStart: (ev: any) => setHover(idxAt(ev.nativeEvent.locationX)), onTouchMove: (ev: any) => setHover(idxAt(ev.nativeEvent.locationX)), onTouchEnd: () => setTimeout(() => setHover(null), 1500) };
  const hs = hover != null ? day.samples[hover] : null, hx = hs ? X(hs.f) : 0, hms = hs ? tl.start + hs.f * tl.span : 0;
  const hLvl = hs ? (hs.closed ? 'Closed' : NAME[liqLevel(hs.v)]) : '';

  const hours = narrow ? [0, 6, 12, 18, 24] : [0, 3, 6, 9, 12, 15, 18, 21, 24];
  const tag = (i: number, text: string, y: number, color: string) => {
    if (i < 0 || prog < 0.9) return null;
    const s = day.samples[i], tw = text.length * 6.3 + 20, bx = clamp(X(s.f) - tw / 2, gl, cw - gr - tw), cy = Y(s.v), o = clamp((prog - 0.9) * 10);
    return (
      <G key={text} opacity={o}>
        <Line x1={X(s.f)} x2={X(s.f)} y1={y + 22} y2={cy - 6} stroke={color} strokeOpacity={0.6} />
        <Circle cx={X(s.f)} cy={cy} r={4.5} fill={C.card} stroke={color} strokeWidth={2.4} />
        <Rect x={bx} y={y} width={tw} height={22} rx={6} fill={C.alt} stroke={C.line} />
        <SvgText x={bx + tw / 2} y={y + 15} fontSize={11} fontWeight="700" fill={C.head} textAnchor="middle">{text}</SvgText>
      </G>
    );
  };
  const peakTxt = day.peak >= 0 ? `Busiest: ${sName(day.peak)}` : '', quietTxt = day.quiet >= 0 ? `Quietest: ${sName(day.quiet) ? sName(day.quiet) + ' only' : 'no session open'}` : '';
  const quietY = day.quiet >= 0 ? clamp(Y(day.samples[day.quiet].v) - 40, top + 30, yb - 60) : 0;

  return (
    <View ref={ref} onLayout={(ev) => { const x = Math.round(ev.nativeEvent.layout.width); if (x > 100 && Math.abs(x - cw) > 1) setCw(x); }} {...inter}
      accessible accessibilityLabel={`Forex liquidity across the day. ${peakTxt}. ${quietTxt}. Open now: ${openKeys.join(', ') || 'none'}.`} style={{ width: '100%' }}>
      <Svg width={cw} height={H}>
        <Defs>
          <LinearGradient id="lqH" x1={X(0)} x2={X(1)} y1={0} y2={0} gradientUnits="userSpaceOnUse">{stops}</LinearGradient>
          <ClipPath id="lqC"><Rect x={gl - 1} y={0} width={sweep + 1} height={H} /></ClipPath>
          <LinearGradient id="lqF" x1={0} x2={0} y1={top} y2={yb} gradientUnits="userSpaceOnUse"><Stop offset={0} stopColor={C.card} stopOpacity={0.3} /><Stop offset={1} stopColor={C.card} stopOpacity={1} /></LinearGradient>
        </Defs>

        {/* weekend / closed hours */}
        {day.closedSpans.map((c, i) => <G key={i}><Rect x={X(c.from)} y={top} width={X(c.to) - X(c.from)} height={yL - top} fill={th.sell} opacity={0.07} />{X(c.to) - X(c.from) > 110 && <SvgText x={(X(c.from) + X(c.to)) / 2} y={top + 18} fontSize={11} fontWeight="700" fill={th.sell} textAnchor="middle">Market closed</SvgText>}</G>)}

        {/* area under the curve: session colours, fading to the card colour toward the baseline */}
        <G clipPath={done ? undefined : 'url(#lqC)'}>
        <Path d={P.area} fill="url(#lqH)" opacity={0.5} />
        <Path d={P.area} fill="url(#lqF)" />
        </G>

        {/* London + New York overlap */}
        {day.overlap && <G opacity={clamp(prog * 2)}><Rect x={X(day.overlap.from)} y={top} width={X(day.overlap.to) - X(day.overlap.from)} height={yL - top} fill={th.buy} opacity={0.1} /><SvgText x={(X(day.overlap.from) + X(day.overlap.to)) / 2} y={yb - 10} fontSize={10.5} fontWeight="700" fill={th.buy} textAnchor="middle">{X(day.overlap.to) - X(day.overlap.from) > 150 ? 'London + New York overlap' : 'Overlap'}</SvgText></G>}

        {/* grid: hour lines through the curve and the lanes, and the Low / Moderate / High bands */}
        {hours.map((h) => <Line key={h} x1={X(h / 24)} x2={X(h / 24)} y1={top} y2={yL} stroke={C.line} strokeOpacity={0.7} />)}
        {[LIQ_LOW, LIQ_HIGH].map((v) => <Line key={v} x1={gl} x2={gl + pw} y1={Y(v)} y2={Y(v)} stroke={C.line} strokeDasharray="3 4" />)}
        {([['High', (1 + LIQ_HIGH) / 2], ['Moderate', (LIQ_LOW + LIQ_HIGH) / 2], ['Low', LIQ_LOW / 2]] as [string, number][]).map(([t, v]) => <SvgText key={t} x={gl - 10} y={Y(v) + 4} fontSize={10.5} fill={C.body} textAnchor="end">{t}</SvgText>)}
        <Line x1={gl} x2={gl + pw} y1={yb} y2={yb} stroke={C.line} strokeWidth={1.5} />

        {/* the curve: a soft under-stroke, then the coloured line */}
        <G clipPath={done ? undefined : 'url(#lqC)'}>
        <Path d={P.line} fill="none" stroke="url(#lqH)" strokeWidth={7} strokeOpacity={0.14} strokeLinejoin="round" strokeLinecap="round" />
        <Path d={P.line} fill="none" stroke="url(#lqH)" strokeWidth={2.6} strokeLinejoin="round" strokeLinecap="round" />
        </G>
        {tag(day.peak, peakTxt, 2, th.buy)}
        {tag(day.quiet, quietTxt, quietY, C.body)}

        {/* sweeping scan line with a dot that rides the curve while it draws */}
        {!done && <G opacity={clamp((1 - prog) / 0.15)}><Line x1={scanX} x2={scanX} y1={top} y2={yb} stroke={C.head} strokeOpacity={0.45} /><Circle cx={scanX} cy={scanY} r={9} fill={C.head} opacity={0.14} /><Circle cx={scanX} cy={scanY} r={4.5} fill={C.head} /></G>}

        {/* session lanes on the same hour axis */}
        {FX_SESSIONS.map((s, i) => {
          const y = ly0 + i * (laneH + laneG), on = openKeys.includes(s.key), ei = ease(prog * 1.15 - i * 0.07);
          return (
            <G key={s.key}>
              <Rect x={gl} y={y} width={pw} height={laneH} rx={4} fill={C.alt} stroke={C.line} />
              {tl.lanes[i].segs.map((sg, j) => {
                const x = X(sg.from), full = X(sg.to) - x, vis = Math.max(0, Math.min(full, gl + pw * ei - x));
                return vis > 0.5 ? <G key={j}><Rect x={x} y={y + 2} width={vis} height={laneH - 4} rx={4} fill={s.color} opacity={on ? 1 : 0.7} />{done && full >= 150 && <SvgText x={x + full / 2} y={y + 14} fontSize={10.5} fontWeight="700" fill={ink(s.color)} textAnchor="middle">{fmtClock(tl.start + sg.from * tl.span, tz, h24)} – {fmtClock(tl.start + sg.to * tl.span, tz, h24)}</SvgText>}</G> : null;
              })}
              <Circle cx={5} cy={y + laneH / 2} r={4} fill={s.color} opacity={on ? 1 : 0.4} />
              <SvgText x={15} y={y + laneH / 2 + 4} fontSize={11.5} fontWeight={on ? '800' : '600'} fill={on ? C.head : C.body}>{s.city}</SvgText>
            </G>
          );
        })}

        {/* hour labels */}
        {hours.map((h) => <SvgText key={h} x={X(h / 24)} y={H - 6} fontSize={10.5} fill={C.body} textAnchor={h === 0 ? 'start' : h === 24 ? 'end' : 'middle'}>{axisLabel(h, h24)}</SvgText>)}

        {/* now */}
        {prog >= 0.6 && <G opacity={clamp((prog - 0.6) * 4)}>
          <Line x1={nx} x2={nx} y1={top} y2={yL + 6} stroke={C.head} strokeWidth={1.5} strokeOpacity={0.85} />
          {!hs && <Pulse cx={nx} cy={ny} color={C.head} />}
          <Circle cx={nx} cy={ny} r={5} fill={C.head} stroke={C.card} strokeWidth={2} />
          <Rect x={pillX} y={yL + 8} width={pillW} height={20} rx={6} fill={C.head} />
          <SvgText x={pillX + pillW / 2} y={yL + 22} fontSize={11} fontWeight="800" fill={C.card} textAnchor="middle">Now {fmtClock(nowMs, tz, h24)}</SvgText>
        </G>}

        {/* hover marker */}
        {hs && <G><Line x1={hx} x2={hx} y1={top} y2={yL} stroke={C.head} strokeDasharray="3 4" strokeOpacity={0.6} /><Circle cx={hx} cy={Y(hs.v)} r={5} fill={C.card} stroke={C.head} strokeWidth={2.2} /></G>}
      </Svg>

      {hs && (
        <View pointerEvents="none" style={{ position: 'absolute', top: 6, left: clamp(hx + 14, 4, cw - 196), width: 184, padding: 10, gap: 3, borderRadius: 6, borderWidth: 1, borderColor: C.line, backgroundColor: C.card, shadowColor: '#000', shadowOpacity: th.dark ? 0.4 : 0.14, shadowRadius: 14, shadowOffset: { width: 0, height: 6 } }}>
          <Text style={{ color: C.head, fontSize: 13, fontWeight: '800', fontVariant: ['tabular-nums'] }}>{fmtClock(hms, tz, h24)}</Text>
          <Text style={{ color: C.body, fontSize: 12 }}>Liquidity: <Text style={{ color: C.head, fontWeight: '800' }}>{hLvl}</Text>{hs.closed ? '' : ` · ${Math.round(hs.v * 100)}%`}</Text>
          {hs.closed ? <Text style={{ color: C.body, fontSize: 12 }}>Weekend break</Text> : hs.mix.filter((m) => m.w > 0.25).length ? hs.mix.filter((m) => m.w > 0.25).map((m) => <View key={m.s.key} style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}><View style={{ width: 8, height: 8, borderRadius: 2, backgroundColor: m.s.color }} /><Text style={{ color: C.head, fontSize: 12, fontWeight: '600' }}>{m.s.city}</Text></View>) : <Text style={{ color: C.body, fontSize: 12 }}>No major session</Text>}
        </View>
      )}
    </View>
  );
}
