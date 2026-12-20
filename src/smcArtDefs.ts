// Pictures for the SMC course (src/smcGuide*.ts). Every picture is described here with plain shapes (rect, line, text, circle, polyline, polygon)
// through a small factory `h`, so the same drawing code renders with react-native-svg in the app (src/SmcArt.tsx) and can be previewed anywhere.
// All charts are hand-built teaching examples, not real market data. Price units are 0 to 100.

export type H = (tag: string, props: Record<string, any>, ...kids: any[]) => any;
export const ART_W = 360;
export const ART_H = 230;
export type ArtKey =
  | 'what' | 'structure' | 'bos' | 'liquidity' | 'idm' | 'fvg' | 'ob' | 'sd' | 'breaker'
  | 'pd' | 'poi' | 'topdown' | 'models' | 'sltp' | 'risk' | 'checklist' | 'mind' | 'app';

const GR = '#22C55E', RD = '#EF4444', BL = '#60A5FA', GD = '#FBBF24', PU = '#A78BFA', TX = '#E2E8F0', DM = '#8493AB', BG = '#0B1220', GRID = '#1B2740', CARD = '#111C33';
type Cd = [number, number, number, number]; // open, high, low, close
let sc = 1.8, off = 206;
const Y = (p: number) => off - p * sc;
const fit = (lo: number, hi: number, top = 44, bot = 196) => { sc = (bot - top) / (hi - lo); off = bot + lo * sc; };

export function buildArt(h: H, key: string): any[] {
  sc = 1.8; off = 206;
  const out: any[] = [];
  const add = (...e: any[]) => { out.push(...e); };
  const rect = (x: number, y: number, w: number, ht: number, p: Record<string, any> = {}) => h('rect', { x, y, width: w, height: ht, ...p });
  const line = (x1: number, y1: number, x2: number, y2: number, stroke: string, o: Record<string, any> = {}) => h('line', { x1, y1, x2, y2, stroke, strokeWidth: 1.2, ...o });
  const text = (x: number, y: number, s: string, fill: string = TX, o: Record<string, any> = {}) => h('text', { x, y, fill, fontSize: 10, fontFamily: 'Arial', ...o }, s);
  const poly = (pts: number[][], stroke: string, o: Record<string, any> = {}) => h('polyline', { points: pts.map((q) => q.join(',')).join(' '), stroke, fill: 'none', strokeWidth: 2, strokeLinejoin: 'round', strokeLinecap: 'round', ...o });
  const dot = (x: number, y: number, c: string, r = 3.2) => h('circle', { cx: x, cy: y, r, fill: c });
  const dash = '4 3';
  const tag = (x: number, y: number, s: string, c: string, anchor: 'start' | 'middle' | 'end' = 'start', fs = 9) => {
    const w = s.length * fs * 0.58 + 12, x0 = anchor === 'start' ? x : anchor === 'end' ? x - w : x - w / 2, ht = fs + 8;
    return [rect(x0, y - ht / 2, w, ht, { rx: 4, fill: c, fillOpacity: 0.16, stroke: c, strokeWidth: 0.8 }), text(x0 + w / 2, y + fs * 0.35, s, c, { fontSize: fs, fontWeight: 'bold', textAnchor: 'middle' })];
  };
  const arrow = (x1: number, y1: number, x2: number, y2: number, c: string) => {
    const a = Math.atan2(y2 - y1, x2 - x1), L = 6.5;
    const p1 = [x2 - L * Math.cos(a - 0.45), y2 - L * Math.sin(a - 0.45)], p2 = [x2 - L * Math.cos(a + 0.45), y2 - L * Math.sin(a + 0.45)];
    return [line(x1, y1, x2 - 3 * Math.cos(a), y2 - 3 * Math.sin(a), c, { strokeWidth: 1.5 }), h('polygon', { points: `${x2},${y2} ${p1[0]},${p1[1]} ${p2[0]},${p2[1]}`, fill: c })];
  };
  const candles = (list: Cd[], x0: number, s: number, cw = 8, start = 0) => list.map((c, k) => {
    const [o, hi, lo, cl] = c, x = x0 + (start + k) * s, col = cl >= o ? GR : RD, yo = Y(o), yc = Y(cl);
    return [line(x, Y(hi), x, Y(lo), col, { strokeWidth: 1.2 }), rect(x - cw / 2, Math.min(yo, yc), cw, Math.max(2, Math.abs(yo - yc)), { fill: col, rx: 1 })];
  });
  const hline = (p: number, x1: number, x2: number, c: string, o: Record<string, any> = {}) => line(x1, Y(p), x2, Y(p), c, { strokeDasharray: dash, strokeWidth: 1.1, ...o });
  const zone = (x1: number, x2: number, p1: number, p2: number, c: string, op = 0.18) => rect(x1, Y(Math.max(p1, p2)), x2 - x1, Math.abs(Y(p1) - Y(p2)), { fill: c, fillOpacity: op, stroke: c, strokeWidth: 0.8, strokeOpacity: 0.7 });
  const badge = (x: number, y: number, n: string, c: string = GD) => [h('circle', { cx: x, cy: y, r: 7.5, fill: c }), text(x, y + 3.4, n, '#0B1220', { fontSize: 10, fontWeight: 'bold', textAnchor: 'middle' })];
  const frame = (title: string) => {
    add(rect(0, 0, ART_W, ART_H, { rx: 14, fill: BG }), rect(0.5, 0.5, ART_W - 1, ART_H - 1, { rx: 14, fill: 'none', stroke: '#1F2B47' }));
    for (let k = 0; k < 5; k++) add(line(10, 40 + k * 38, 350, 40 + k * 38, GRID, { strokeWidth: 0.6 }));
    add(text(14, 18, title, TX, { fontSize: 11.5, fontWeight: 'bold' }));
  };
  const check = (x: number, y: number, c: string) => poly([[x - 3.5, y], [x - 1, y + 3], [x + 4, y - 3.5]], c, { strokeWidth: 2 });
  const cross = (x: number, y: number, c: string) => [line(x - 3, y - 3, x + 3, y + 3, c, { strokeWidth: 2 }), line(x + 3, y - 3, x - 3, y + 3, c, { strokeWidth: 2 })];

  // the shared buy example (sweep, CHoCH, order block retest, three targets). Used by "sltp" and "checklist".
  const T: Cd[] = [[58, 60, 54, 55], [55, 56, 48, 49], [49, 50, 41, 42], [42, 43, 31, 33], [33, 38, 30.5, 36], [36, 37, 24, 32], [32, 52, 31, 51], [51, 60, 50, 58], [58, 62, 54, 55], [55, 56, 44, 45], [45, 46, 34, 35], [35, 48, 33, 47], [47, 62, 46, 60], [60, 74, 59, 72], [72, 76, 66, 68], [68, 90, 67, 88]];
  const TX0 = 20, TS = 17;
  const tX = (i: number) => TX0 + i * TS;

  const D: Record<string, () => void> = {
    what() {
      frame('Why price hunts stops: the liquidity grab');
      const c: Cd[] = [[52, 57, 50, 55], [55, 60, 53, 54], [54, 56, 49, 51], [51, 57, 50, 56], [56, 60, 54, 55], [55, 57, 51, 52], [52, 58, 51, 57], [57, 67, 55, 56], [56, 57, 44, 45], [45, 46, 35, 36], [36, 38, 28, 30], [30, 36, 29, 35], [35, 37, 30, 31], [31, 33, 22, 23], [23, 27, 18, 25], [25, 26, 14, 15]];
      const X = (i: number) => 24 + i * 19;
      add(candles(c, 24, 19));
      add(hline(60, 16, 338, GD));
      for (let k = 1; k <= 7; k += 1) add(rect(X(k) - 3, Y(64.5), 6, 6, { fill: RD, fillOpacity: 0.85, rx: 1 }));
      add(tag(X(0) - 8, Y(84), 'Buy stops rest above equal highs', GD));
      add(tag(X(7) + 14, Y(78), 'Stop run (sweep)', RD));
      add(arrow(X(7) + 16, Y(78) + 8, X(7) + 4, Y(68.5), RD));
      add(tag(X(9) + 2, Y(52), 'Real move: smart money sells', BL));
      add(arrow(334, Y(48), 334, Y(10), RD));
    },

    structure() {
      frame('Market structure: highs and lows');
      add(line(180, 30, 180, 196, GRID, { strokeWidth: 1 }));
      const lab = (x: number, p: number, s: string, c: string, hi: boolean) => text(x, Y(p) + (hi ? -8 : 16), s, c, { fontSize: 10, fontWeight: 'bold', textAnchor: 'middle' });
      const up: number[][] = [[22, 12], [47, 40], [72, 26], [97, 62], [122, 46], [147, 80]];
      add(poly(up.map((q) => [q[0], Y(q[1])]), GR));
      up.forEach((q) => add(dot(q[0], Y(q[1]), GR)));
      add(lab(22, 12, 'L', DM, false), lab(47, 40, 'H', DM, true), lab(72, 26, 'HL', GR, false), lab(97, 62, 'HH', GR, true), lab(122, 46, 'HL', GR, false), lab(147, 80, 'HH', GR, true));
      add(text(14, 33, 'UPTREND', GR, { fontSize: 9.5, fontWeight: 'bold' }));
      add(tag(122, Y(46) + 36, 'Strong low', GR, 'middle'), hline(46, 122, 172, GR, { strokeOpacity: 0.6 }));
      add(tag(147, 36, 'Weak high', GD, 'middle'));
      const dn: number[][] = [[202, 84], [227, 58], [252, 76], [277, 38], [302, 54], [327, 16]];
      add(poly(dn.map((q) => [q[0], Y(q[1])]), RD));
      dn.forEach((q) => add(dot(q[0], Y(q[1]), RD)));
      add(lab(202, 84, 'H', DM, true), lab(227, 58, 'L', DM, false), lab(252, 76, 'LH', RD, true), lab(277, 38, 'LL', RD, false), lab(302, 54, 'LH', RD, true), lab(327, 16, 'LL', RD, false));
      add(text(194, 33, 'DOWNTREND', RD, { fontSize: 9.5, fontWeight: 'bold' }));
      add(tag(302, Y(54) - 28, 'Strong high', RD, 'middle'), hline(54, 252, 302, RD, { strokeOpacity: 0.6 }));
      add(tag(327, Y(16) + 28, 'Weak low', GD, 'middle'));
      add(text(180, 212, 'Strong = the extreme that made the last break of structure.', DM, { fontSize: 8.5, textAnchor: 'middle' }));
      add(text(180, 223, 'Weak = the extreme price is likely to take next.', DM, { fontSize: 8.5, textAnchor: 'middle' }));
    },

    bos() {
      frame('BOS continues the trend, CHoCH warns of a reversal');
      const c: Cd[] = [[20, 24, 18, 23], [23, 35, 22, 34], [34, 36, 28, 29], [29, 31, 24, 25], [25, 30, 21, 29], [29, 40, 28, 39], [39, 48, 38, 47], [47, 50, 42, 43], [43, 45, 36, 37], [37, 44, 35, 43], [43, 56, 42, 55], [55, 66, 54, 65], [65, 68, 60, 61], [61, 63, 54, 55], [55, 59, 52, 58], [58, 59, 44, 46], [46, 49, 38, 40], [40, 44, 34, 36]];
      fit(10, 72, 64, 196);
      const X = (i: number) => 22 + i * 15;
      add(candles(c, 22, 15, 7));
      add(hline(36, X(2), X(5) + 6, GR), text((X(2) + X(5)) / 2, Y(36) - 5, 'BOS', GR, { fontSize: 9, fontWeight: 'bold', textAnchor: 'middle' }));
      add(hline(50, X(7), X(10) + 6, GR), text((X(7) + X(10)) / 2, Y(50) - 5, 'BOS', GR, { fontSize: 9, fontWeight: 'bold', textAnchor: 'middle' }));
      add(hline(52, X(14) - 4, X(15) + 34, RD, { strokeWidth: 1.4 }), text(X(15) + 36, Y(52) + 3, 'CHoCH', RD, { fontSize: 9, fontWeight: 'bold' }));
      add(dot(X(14), Y(52), GD, 3), text(X(14) - 6, Y(52) + 16, 'last HL', GD, { fontSize: 8, textAnchor: 'end' }));
      add(tag(352, 34, 'BOS: body closes beyond the last high = trend continues', GR, 'end', 8.5));
      add(tag(352, 54, 'CHoCH: body closes below the last higher low', RD, 'end', 8.5));
    },

    liquidity() {
      frame('Liquidity: where the stop orders rest');
      const c: Cd[] = [[50, 56, 48, 54], [54, 70, 53, 66], [66, 68, 58, 60], [60, 62, 50, 52], [52, 54, 34, 40], [40, 50, 38, 48], [48, 62, 47, 60], [60, 70, 58, 62], [62, 64, 52, 54], [54, 56, 42, 44], [44, 46, 34, 38], [38, 52, 37, 50], [50, 60, 48, 58], [58, 64, 56, 60]];
      const X = (i: number) => 22 + i * 15;
      add(candles(c, 22, 15, 7));
      add(hline(84, 16, 346, BL), tag(346, Y(84) - 11, 'BSL: previous day high (PDH)', BL, 'end', 8.5));
      add(hline(70, X(1), 346, GD), tag(346, Y(70) - 11, 'BSL: equal highs (EQH)', GD, 'end', 8.5));
      add(hline(34, X(4), 346, GD), tag(346, Y(34) + 12, 'SSL: equal lows (EQL)', GD, 'end', 8.5));
      add(hline(18, 16, 346, BL), tag(346, Y(18) + 12, 'SSL: previous day low (PDL)', BL, 'end', 8.5));
      for (let k = 0; k < 8; k++) add(rect(X(1) + k * 13 - 2.5, Y(74.5), 5, 5, { fill: RD, fillOpacity: 0.85, rx: 1 }));
      add(tag(X(1) - 6, Y(82), 'Buy stops sit here', RD));
      for (let k = 0; k < 8; k++) add(rect(X(1) + k * 13 - 2.5, Y(29), 5, 5, { fill: RD, fillOpacity: 0.85, rx: 1 }));
      add(tag(X(1) - 6, Y(21), 'Sell stops sit here', RD));
    },

    idm() {
      frame('Inducement: the trap before the point of interest');
      fit(18, 80, 44, 164);
      const c: Cd[] = [[32, 33, 26, 27], [27, 50, 27, 49], [49, 58, 48, 57], [57, 70, 56, 69], [69, 71, 62, 63], [63, 64, 55, 56], [56, 62, 54, 61], [61, 63, 50, 52], [52, 53, 44, 45], [45, 46, 32, 33], [33, 40, 28, 39], [39, 52, 38, 51], [51, 66, 50, 65], [65, 76, 64, 75]];
      const X = (i: number) => 24 + i * 19;
      add(candles(c, 24, 19));
      add(zone(X(0) - 8, 300, 26, 33, GR, 0.2));
      add(hline(54.2, X(5) - 6, X(8) + 10, GD, { strokeWidth: 1.4 }));
      add(hline(70, X(3), 346, BL, { strokeOpacity: 0.8 }), tag(346, Y(70) - 12, 'Target: buy-side liquidity', BL, 'end', 8.5));
      add(badge(292, Y(29.5), '1', GR), badge(X(5) - 14, Y(54.2), '2', GD), badge(X(7) + 16, Y(48), '3', RD), badge(X(10) + 16, Y(24), '4', GR));
      const L: [string, string][] = [['1  Order block = the POI', GR], ['2  IDM: minor low in front of the POI', GD], ['3  IDM swept: the trap is done', RD], ['4  Reaction from the POI: buy', GR]];
      L.forEach((q, i) => add(text(14 + Math.floor(i / 2) * 178, 196 + (i % 2) * 15, q[0], q[1], { fontSize: 8.8, fontWeight: 'bold' })));
    },

    fvg() {
      frame('Fair value gap (FVG): three candles, one gap');
      const c: Cd[] = [[40, 44, 38, 43], [43, 62, 42, 61], [61, 66, 52, 64], [64, 65, 56, 57], [57, 58, 46, 47], [47, 56, 45, 55], [55, 70, 54, 69], [69, 80, 68, 79]];
      fit(32, 84, 44, 190);
      const X = (i: number) => 40 + i * 30;
      add(candles(c, 40, 30, 12));
      add(rect(X(0) + 6, Y(52), 330 - X(0), Y(44) - Y(52), { fill: GD, fillOpacity: 0.2, stroke: GD, strokeWidth: 0.8, strokeOpacity: 0.7 }));
      add(hline(48, X(0) + 6, 330, GD, { strokeDasharray: '2 3' }), text(334, Y(48) + 3, 'CE', GD, { fontSize: 8.5, fontWeight: 'bold' }));
      add(text(X(0), Y(34), '1', TX, { textAnchor: 'middle', fontWeight: 'bold' }), text(X(1), Y(34), '2', TX, { textAnchor: 'middle', fontWeight: 'bold' }), text(X(2), Y(34), '3', TX, { textAnchor: 'middle', fontWeight: 'bold' }));
      add(tag(X(0) - 6, Y(80), 'Bullish FVG: high of 1 is below low of 3', GD, 'start', 8.5));
      add(arrow(X(2) + 22, Y(80) + 8, X(1) + 22, Y(50), GD));
      add(tag(X(4) + 14, Y(37), 'Price returns into the gap...', BL, 'start', 8.5));
      add(tag(X(6) + 22, Y(60) + 0, '...and continues up', GR, 'start', 8.5));
      add(tag(190, 212, 'CE = consequent encroachment, the midpoint (50%) of the gap', DM, 'middle', 8));
    },

    ob() {
      frame('Bullish order block: the last down candle before the push');
      const c: Cd[] = [[60, 62, 56, 57], [57, 60, 52, 53], [53, 56, 46, 47], [47, 49, 40, 41], [41, 64, 40, 63], [63, 70, 62, 69], [69, 72, 64, 66], [66, 67, 58, 59], [59, 60, 50, 52], [52, 53, 44, 46], [46, 58, 43, 57], [57, 72, 56, 71], [71, 84, 70, 83]];
      fit(26, 90, 44, 186);
      const X = (i: number) => 26 + i * 23;
      add(candles(c, 26, 23, 10));
      add(zone(X(3) - 8, 346, 40, 49, GR, 0.2));
      add(hline(44.5, X(3) - 8, 346, GR, { strokeDasharray: '2 3' }), text(346, Y(44.5) - 3, '50%', GR, { fontSize: 8.5, fontWeight: 'bold', textAnchor: 'end' }));
      add(hline(37, X(3) - 8, 346, RD), text(346, Y(37) + 11, 'Stop loss', RD, { fontSize: 8.5, fontWeight: 'bold', textAnchor: 'end' }));
      add(tag(X(0) - 4, Y(30), 'OB = last down candle', GR, 'start', 8.5), arrow(X(2) + 14, Y(30) - 8, X(3) - 3, Y(39), GR));
      add(hline(62, X(0) - 6, X(4) + 6, BL, { strokeOpacity: 0.8 }), tag(X(0) - 4, Y(78), 'Displacement + BOS', BL, 'start', 8.5), arrow(X(2) + 8, Y(78) + 8, X(4) - 4, Y(63.5), BL));
      add(tag(X(7) + 6, Y(30), 'Retest of the block', GD, 'start', 8.5), arrow(X(9) + 2, Y(30) - 8, X(9) + 2, Y(43.5), GD));
    },

    sd() {
      frame('Supply and demand bases: the four patterns');
      const P: { n: string; c: string; z: [number, number]; k: Cd[]; sub: string }[] = [
        { n: 'DBR', c: GR, z: [30, 36], sub: 'Drop - Base - Rally: demand', k: [[50, 52, 40, 42], [42, 44, 32, 34], [34, 35, 31, 32], [32, 35, 31, 34], [34, 48, 33, 47], [47, 58, 46, 57]] },
        { n: 'RBD', c: RD, z: [25, 31], sub: 'Rally - Base - Drop: supply', k: [[10, 20, 9, 18], [18, 28, 17, 27], [27, 31, 25, 28], [28, 30, 25, 26], [26, 27, 14, 15], [15, 16, 4, 5]] },
        { n: 'RBR', c: GR, z: [26, 31], sub: 'Rally - Base - Rally: demand', k: [[10, 20, 9, 19], [19, 29, 18, 28], [28, 31, 26, 27], [27, 30, 26, 29], [29, 42, 28, 41], [41, 52, 40, 51]] },
        { n: 'DBD', c: RD, z: [32, 37], sub: 'Drop - Base - Drop: supply', k: [[52, 53, 42, 43], [43, 44, 33, 34], [34, 37, 32, 35], [35, 37, 32, 33], [33, 34, 22, 23], [23, 24, 12, 13]] },
      ];
      P.forEach((q, idx) => {
        const px = 10 + (idx % 2) * 174, py = 26 + Math.floor(idx / 2) * 98, w = 166, ht = 90;
        add(rect(px, py, w, ht, { rx: 8, fill: CARD, stroke: '#22304F', strokeWidth: 0.8 }));
        add(text(px + 8, py + 14, q.n, q.c, { fontSize: 11, fontWeight: 'bold' }), text(px + 40, py + 14, q.sub, DM, { fontSize: 8 }));
        const vy = (v: number) => py + ht - 18 - (v / 60) * (ht - 40);
        add(rect(px + 8, vy(q.z[1]), w - 16, vy(q.z[0]) - vy(q.z[1]), { fill: q.c, fillOpacity: 0.2, stroke: q.c, strokeWidth: 0.7, strokeOpacity: 0.7 }));
        [['Leg in', 0.5], ['Base', 2.5], ['Leg out', 4.5]].forEach((lb) => add(text(px + 24 + (lb[1] as number) * 24, py + ht - 5, lb[0] as string, DM, { fontSize: 8, textAnchor: 'middle' })));
        q.k.forEach((cd, k) => {
          const x = px + 24 + k * 24, col = cd[3] >= cd[0] ? GR : RD, yo = vy(cd[0]), yc = vy(cd[3]);
          add(line(x, vy(cd[1]), x, vy(cd[2]), col), rect(x - 5, Math.min(yo, yc), 10, Math.max(2, Math.abs(yo - yc)), { fill: col, rx: 1 }));
        });
      });
    },

    breaker() {
      frame('Breaker block: an order block that failed and flipped');
      const c: Cd[] = [[40, 42, 34, 35], [35, 52, 34, 51], [51, 60, 50, 59], [59, 66, 58, 64], [64, 65, 56, 57], [57, 62, 55, 61], [61, 72, 60, 63], [63, 64, 46, 48], [48, 49, 30, 31], [31, 38, 29, 36], [36, 44, 35, 41], [41, 43, 36, 37], [37, 38, 24, 25], [25, 28, 16, 18]];
      fit(10, 90, 44, 196);
      const X = (i: number) => 24 + i * 22;
      add(candles(c, 24, 22, 9));
      add(zone(X(0) - 8, 340, 34, 42, RD, 0.18), text(X(2) - 6, Y(38) + 3, 'Breaker (flipped OB)', RD, { fontSize: 8.5, fontWeight: 'bold' }));
      add(tag(X(0) - 4, Y(22), 'Original bullish OB', GR, 'start', 8.5), arrow(X(0) + 12, Y(22) - 9, X(0) + 2, Y(33), GR));
      add(tag(X(4) - 10, Y(86), 'High swept (liquidity)', GD, 'start', 8.5), arrow(X(6), Y(86) + 9, X(6), Y(73.5), GD));
      add(tag(X(8) + 12, Y(70), 'OB fails: body closes below', RD, 'start', 8.5), arrow(X(8) + 16, Y(70) + 9, X(8) + 4, Y(32), RD));
      add(tag(X(9) - 4, Y(54), 'Retest from below', GD, 'start', 8.5), arrow(X(10) + 6, Y(54) + 9, X(10) + 2, Y(45.5), GD));
    },

    pd() {
      frame('Premium, discount and the OTE zone');
      add(rect(14, Y(90), 332, Y(50) - Y(90), { fill: RD, fillOpacity: 0.09 }), rect(14, Y(50), 332, Y(10) - Y(50), { fill: GR, fillOpacity: 0.09 }));
      add(rect(14, Y(40.4), 332, Y(26.8) - Y(40.4), { fill: GD, fillOpacity: 0.2, stroke: GD, strokeWidth: 0.8, strokeDasharray: dash }));
      add(line(14, Y(90), 346, Y(90), RD, { strokeDasharray: dash, strokeWidth: 1 }), line(14, Y(10), 346, Y(10), GR, { strokeDasharray: dash, strokeWidth: 1 }), line(14, Y(50), 346, Y(50), TX, { strokeWidth: 1.2 }));
      add(line(14, Y(33.6), 346, Y(33.6), GD, { strokeWidth: 0.8, strokeDasharray: '2 3' }));
      add(poly([[34, Y(10)], [70, Y(56)], [88, Y(42)], [128, Y(90)], [162, Y(60)], [196, Y(33.6)], [226, Y(56)]], BL, { strokeWidth: 2 }));
      add(dot(34, Y(10), GR), dot(128, Y(90), RD), dot(196, Y(33.6), GD, 4));
      add(text(346, Y(90) - 4, 'Range high (100%)', RD, { fontSize: 8.5, fontWeight: 'bold', textAnchor: 'end' }));
      add(text(346, Y(50) - 4, 'Equilibrium (50%)', TX, { fontSize: 8.5, fontWeight: 'bold', textAnchor: 'end' }));
      add(text(346, Y(10) + 11, 'Range low (0%)', GR, { fontSize: 8.5, fontWeight: 'bold', textAnchor: 'end' }));
      add(text(346, Y(40.4) + 10, 'OTE 62 - 79%', GD, { fontSize: 8.5, fontWeight: 'bold', textAnchor: 'end' }));
      add(arrow(226, Y(56), 232, Y(62), BL));
      add(tag(60, Y(18), '70.5% sweet spot: buy here', GD, 'start', 8.5), arrow(150, Y(18) - 6, 192, Y(33.6) + 4, GD));
      add(tag(240, Y(72), 'PREMIUM: look to sell', RD, 'start', 8.5));
      add(tag(236, Y(18), 'DISCOUNT: look to buy', GR, 'start', 8.5));
    },

    poi() {
      frame('POI score: 8 checks, trade at 6 or more');
      const rows = ['POI in the discount (buy) / premium (sell) half', 'Created the BOS with displacement', 'Took liquidity before the move', 'Unmitigated: price has not come back', 'Agrees with the higher-timeframe bias', 'Inside or touching a higher-timeframe POI', 'Overlaps an FVG or sits in the OTE zone', 'Clear liquidity target 2R or more away'];
      const ok = [true, true, true, true, true, false, true, true];
      rows.forEach((r, i) => {
        const y = 38 + i * 19.5;
        add(rect(14, y - 8, 332, 17, { rx: 5, fill: CARD }), h('circle', { cx: 28, cy: y, r: 6.5, fill: ok[i] ? GR : '#334155', fillOpacity: ok[i] ? 0.2 : 1, stroke: ok[i] ? GR : '#475569', strokeWidth: 1 }));
        add(ok[i] ? check(28, y, GR) : cross(28, y, '#94A3B8'));
        add(text(42, y + 3.5, r, ok[i] ? TX : DM, { fontSize: 9.5 }), text(334, y + 3.5, ok[i] ? '+1' : '0', ok[i] ? GR : DM, { fontSize: 9.5, fontWeight: 'bold', textAnchor: 'end' }));
      });
      for (let k = 0; k < 8; k++) add(rect(14 + k * 41.5, 204, 38, 8, { rx: 3, fill: k < 7 ? (k < 6 ? GR : GD) : '#334155' }));
      add(text(14, 224, 'Example: 7 / 8 = tradeable.  Below 6 = skip.', DM, { fontSize: 8.5 }));
    },

    topdown() {
      frame('Top-down: bias, then POI, then entry');
      const rows = [
        { y: 26, s: 'STEP 1', t: 'Find the bias', f: 'H4 / H1', c: GR },
        { y: 88, s: 'STEP 2', t: 'Mark the POI', f: 'M15', c: BL },
        { y: 150, s: 'STEP 3', t: 'Time the entry', f: 'M5 / M1', c: GD },
      ];
      rows.forEach((r) => {
        add(rect(12, r.y, 336, 58, { rx: 8, fill: CARD, stroke: '#22304F', strokeWidth: 0.8 }), rect(12, r.y, 4, 58, { rx: 2, fill: r.c }));
        add(text(26, r.y + 17, r.s, DM, { fontSize: 8, fontWeight: 'bold' }), text(26, r.y + 33, r.t, TX, { fontSize: 11, fontWeight: 'bold' }), text(26, r.y + 48, r.f, r.c, { fontSize: 10, fontWeight: 'bold' }));
      });
      add(poly([[130, 76], [158, 60], [176, 68], [212, 48], [230, 56], [272, 40], [290, 47], [330, 32]], GR), dot(330, 32, GR));
      add(tag(338, 72, 'Bullish: buys only', GR, 'end', 8));
      add(poly([[130, 106], [160, 100], [186, 114], [214, 110], [240, 128], [262, 124], [290, 104], [332, 96]], BL));
      add(rect(228, 120, 56, 14, { fill: GR, fillOpacity: 0.25, stroke: GR, strokeWidth: 0.8 }), text(290, 133, 'POI', GR, { fontSize: 8.5, fontWeight: 'bold' }));
      add(poly([[130, 192], [152, 182], [172, 188], [190, 202], [212, 174], [232, 186], [252, 180], [330, 162]], GD));
      add(dot(190, 202, RD, 3.2), text(184, 205, 'Sweep', RD, { fontSize: 8, fontWeight: 'bold', textAnchor: 'end' }));
      add(line(172, 188, 214, 188, GD, { strokeDasharray: '3 2', strokeWidth: 1 }), text(196, 168, 'CHoCH', GD, { fontSize: 8, fontWeight: 'bold', textAnchor: 'middle' }));
      add(dot(232, 186, GR, 3.6), text(244, 198, 'Entry', GR, { fontSize: 8.5, fontWeight: 'bold' }));
      add(text(14, 224, 'Pairs: W1 > H4 > M15   |   D1 > H1 > M5   |   H4 > M15 > M1', DM, { fontSize: 8.5 }));
    },

    models() {
      frame('Which entry model fits what you see');
      const R: [string, string, string][] = [
        ['Liquidity swept, then CHoCH', 'Sweep + CHoCH + POI retest', GR],
        ['Trend intact, no sweep yet', 'BOS + pullback into the POI', BL],
        ['Minor low (IDM) not swept yet', 'Wait: IDM sweep into the POI', GD],
        ['Zone broken with displacement', 'Breaker / flip entry', RD],
        ['Range edge swept, reclaimed', 'Wyckoff spring / upthrust', PU],
      ];
      R.forEach((r, i) => {
        const y = 28 + i * 38;
        add(rect(12, y, 336, 33, { rx: 8, fill: CARD, stroke: '#22304F', strokeWidth: 0.8 }), rect(12, y, 4, 33, { rx: 2, fill: r[2] }));
        add(text(26, y + 20, r[0], TX, { fontSize: 9.5 }));
        add(arrow(176, y + 16.5, 192, y + 16.5, r[2]));
        add(text(200, y + 20, r[1], r[2], { fontSize: 9.5, fontWeight: 'bold' }));
      });
      add(text(14, 224, 'Every model still needs bias, POI score and stop / target rules.', DM, { fontSize: 8.5 }));
    },

    sltp() {
      frame('One trade: entry, stop and three targets');
      fit(10, 95, 44, 198);
      add(candles(T, TX0, TS, 8));
      const e = 34.5, sl = 22, t1 = 53, t2 = 72, t3 = 88, xr = tX(15) + 14;
      add(zone(tX(10) - 8, xr, sl, e, RD, 0.14), zone(tX(10) - 8, xr, e, t2, GR, 0.08));
      add(hline(e, tX(5) - 8, xr, BL), tag(354, Y(e), 'Entry', BL, 'end', 8.5));
      add(hline(sl, tX(5) - 8, xr, RD), tag(354, Y(sl), 'Stop', RD, 'end', 8.5));
      add(hline(t1, tX(9), xr, GR), tag(354, Y(t1), 'TP1  1.5R', GR, 'end', 8.5));
      add(hline(t2, tX(9), xr, GR), tag(354, Y(t2), 'TP2  3R', GR, 'end', 8.5));
      add(hline(t3, tX(9), xr, GR), tag(354, Y(t3), 'TP3  4.3R', GR, 'end', 8.5));
      add(tag(tX(0) - 6, Y(13), 'Stop sits beyond the sweep low', RD, 'start', 8.5), arrow(tX(5) - 12, Y(13) - 6, tX(5) - 1, Y(23), RD));
      add(tag(tX(0) - 6, Y(86), 'Targets sit at liquidity', GR, 'start', 8.5));
    },

    risk() {
      frame('Equity left after 10 losses in a row');
      const bars: [string, number, string][] = [['0.5%', 95.1, GR], ['1%', 90.4, GR], ['2%', 81.7, GD], ['5%', 59.9, '#FB923C'], ['10%', 34.9, RD]];
      bars.forEach((b, i) => {
        const x = 34 + i * 62, hgt = (b[1] / 100) * 120, y = 164 - hgt;
        add(rect(x, y, 44, hgt, { rx: 5, fill: b[2], fillOpacity: 0.85 }), text(x + 22, y - 5, `${b[1].toFixed(1)}%`, TX, { fontSize: 10, fontWeight: 'bold', textAnchor: 'middle' }), text(x + 22, 180, b[0], b[2], { fontSize: 10, fontWeight: 'bold', textAnchor: 'middle' }));
      });
      add(line(20, 164, 346, 164, '#334155', { strokeWidth: 1 }), text(20, 192, 'Risk per trade', DM, { fontSize: 8.5 }));
      add(text(14, 210, 'Lots = (Account x Risk %) / (Stop distance x value per point)', TX, { fontSize: 9, fontWeight: 'bold' }));
      add(text(14, 223, 'Example: $10,000 x 1% = $100;  20 pip stop at $10 per pip per lot = 0.5 lot', DM, { fontSize: 8.5 }));
    },

    checklist() {
      frame('A to Z: one complete buy, step by step');
      fit(15, 95, 40, 160);
      add(candles(T, TX0, TS, 8));
      const e = 34.5, sl = 22, t2 = 72, xr = tX(15) + 14;
      add(zone(tX(5) - 8, xr, 32, 37, GR, 0.22), hline(sl, tX(5) - 8, xr, RD), hline(t2, tX(9), xr, GR), hline(51, tX(2), tX(6) + 6, GD, { strokeDasharray: '3 2' }));
      add(badge(tX(0), Y(66), '1'), badge(tX(5) + 2, Y(40) + 0, '2', BL), badge(tX(4), Y(20), '3', RD), badge(tX(6) + 16, Y(56), '4', GD), badge(tX(10) + 14, Y(24), '5', GR), badge(xr - 2, Y(sl) - 12, '6', RD), badge(xr - 2, Y(t2) - 12, '7', GR));
      const L = ['1 HTF bias bullish', '2 POI in discount, score 6+', '3 Sell-side swept (stop run)', '4 CHoCH with displacement', '5 Retest of the POI: enter', '6 Stop beyond the sweep low', '7 TP2 at least 1:2'];
      const cols = [GD, BL, RD, GD, GR, RD, GR];
      L.forEach((s, i) => { const x = 14 + (i > 3 ? 1 : 0) * 176, y = 180 + (i % 4) * 12; add(text(x, y, s, cols[i], { fontSize: 8.8, fontWeight: 'bold' })); });
    },

    mind() {
      frame('Edge shows over many trades, not one');
      const pts: number[][] = [[22, 170], [48, 158], [74, 172], [100, 146], [126, 134], [152, 154], [178, 166], [204, 142], [230, 118], [256, 128], [282, 100], [308, 84], [334, 64]];
      add(poly(pts, GR, { strokeWidth: 2.2 }));
      pts.forEach((q) => add(dot(q[0], q[1], GR, 2.4)));
      add(h('rect', { x: 140, y: 128, width: 50, height: 46, rx: 8, fill: RD, fillOpacity: 0.12, stroke: RD, strokeWidth: 0.8, strokeDasharray: dash }));
      add(tag(166, 116, 'Losing streak: normal', RD, 'middle', 8.5));
      add(tag(346, 40, '100+ trades: the edge appears', GR, 'end', 8.5));
      const stats: [string, string][] = [['Win rate', '45%'], ['Average win', '2R'], ['Expectancy', '+0.35R']];
      stats.forEach((s, i) => {
        const x = 14 + i * 114;
        add(rect(x, 198, 104, 24, { rx: 6, fill: CARD, stroke: '#22304F', strokeWidth: 0.8 }), text(x + 8, 213, s[0], DM, { fontSize: 8.5 }), text(x + 96, 214, s[1], i === 2 ? GR : TX, { fontSize: 11, fontWeight: 'bold', textAnchor: 'end' }));
      });
      add(text(14, 190, 'Example: 45% of trades win 2R, 55% lose 1R', DM, { fontSize: 8.5 }));
    },

    app() {
      frame('The SMC tab: what each card tells you');
      add(rect(12, 26, 164, 38, { rx: 8, fill: CARD, stroke: '#22304F', strokeWidth: 0.8 }), text(22, 42, 'Swing structure', DM, { fontSize: 8 }), text(22, 57, 'Bullish', GR, { fontSize: 12, fontWeight: 'bold' }));
      add(rect(184, 26, 164, 38, { rx: 8, fill: CARD, stroke: '#22304F', strokeWidth: 0.8 }), text(194, 42, 'Inducement', DM, { fontSize: 8 }), text(194, 57, 'Swept', GD, { fontSize: 12, fontWeight: 'bold' }));
      add(rect(12, 72, 336, 44, { rx: 8, fill: CARD, stroke: '#22304F', strokeWidth: 0.8 }), text(22, 87, 'Higher-timeframe bias:  Bullish   |   Price: Discount', TX, { fontSize: 9, fontWeight: 'bold' }), text(22, 101, 'OTE 62 - 79 %      Sweep: previous day low', DM, { fontSize: 8.5 }), text(22, 111, 'Plan: wait for the retest of the order block', DM, { fontSize: 8.5 }));
      add(rect(12, 124, 336, 62, { rx: 8, fill: CARD, stroke: GR, strokeWidth: 1, strokeOpacity: 0.6 }), text(22, 140, 'BUY  |  Sweep + CHoCH + POI retest', GR, { fontSize: 10, fontWeight: 'bold' }), text(338, 140, 'A+', GD, { fontSize: 12, fontWeight: 'bold', textAnchor: 'end' }));
      [['Entry', BL], ['Stop', RD], ['TP1', GR], ['TP2', GR], ['TP3', GR]].forEach((s, i) => add(tag(44 + i * 62, 164, s[0], s[1], 'middle', 8.5)));
      add(text(22, 180, 'Confluence checklist and POI score 7 / 8 appear below', DM, { fontSize: 8.5 }));
      add(rect(12, 194, 336, 26, { rx: 8, fill: CARD, stroke: '#22304F', strokeWidth: 0.8 }), text(22, 210, 'Supply, demand, order blocks and breakers: price zones', DM, { fontSize: 8.5 }), tag(338, 207, 'Fresh', GR, 'end', 8));
    },
  };
  (D[key] || (() => frame('')))();
  return out.flat(Infinity);
}
