import React from 'react';
import { G, Line, Rect, Circle, Text as SvgText } from 'react-native-svg';

export type TradeDraw = { t0: number; side: 1 | -1; entry: number; sl: number; tps: number[]; arm: number; beT?: number; endT?: number; end?: number; result: string; filled: boolean; poi?: { lo: number; hi: number; t: number } };

// One full setup drawn on the chart: zone (POI), risk and reward areas, entry, stop, targets, break-even and the exit.
export function TradeLayer({ q, data, X, y, W, dec, th }: { q: TradeDraw; data: { t: number }[]; X: (i: number) => number; y: (v: number) => number; W: number; dec: number; th: any }) {
  const at = (t: number) => { let i = data.length - 1; while (i > 0 && data[i].t > t) i--; return i; };
  const x0 = Math.max(0, Math.min(X(at(q.t0)), W - 130)), // a new setup still gets a readable width
    x1 = q.endT ? X(at(q.endT)) : W, right = Math.min(W, Math.max(x1, x0 + 60));
  const area = (a: number, b: number, color: string) => <Rect x={x0} y={Math.min(y(a), y(b))} width={Math.max(0, right - x0)} height={Math.abs(y(a) - y(b))} fill={color + '26'} />;
  const line = (name: string, price: number, color: string, dash?: string) => (
    <G key={name}>
      <Line x1={x0} x2={right} y1={y(price)} y2={y(price)} stroke={color} strokeWidth={1.6} strokeDasharray={dash} />
      <SvgText x={x0 + 4} y={y(price) - 3} fontSize={10} fontWeight="800" fill={color}>{`${name} ${price.toFixed(dec)}`}</SvgText>
    </G>
  );
  const tag = (x: number, price: number, words: string, color: string) => (
    <G>
      <Circle cx={x} cy={y(price)} r={5} fill={color} stroke={th.solid} strokeWidth={1.5} />
      <SvgText x={Math.min(x, W - 70)} y={y(price) + 16} fontSize={10.5} fontWeight="900" fill={color}>{words}</SvgText>
    </G>
  );
  const px = q.poi ? Math.max(0, X(at(q.poi.t))) : 0;
  const endColor = q.end === undefined ? th.dim : (q.end - q.entry) * q.side > 0 ? th.buy : q.end === q.entry ? th.gold : th.sell;
  return (
    <G>
      {q.poi && (
        <G>
          <Rect x={px} y={y(q.poi.hi)} width={Math.max(0, right - px)} height={Math.max(2, y(q.poi.lo) - y(q.poi.hi))} fill={th.gold + '2E'} stroke={th.gold} strokeWidth={1} />
          <SvgText x={px + 3} y={y(q.poi.lo) + 11} fontSize={10} fontWeight="900" fill={th.gold}>POI</SvgText>
        </G>
      )}
      {area(q.entry, q.sl, th.sell)}
      {area(q.entry, q.tps[q.tps.length - 1], th.buy)}
      {line('Stop loss', q.sl, th.sell)}
      {line('Entry', q.entry, th.accent)}
      {q.tps.map((v, i) => line(q.tps.length > 1 ? `TP${i + 1}` : 'Take profit', v, th.buy))}
      {q.arm !== q.tps[0] && line('Break-even trigger', q.arm, th.gold, '3 3')}
      {q.filled && tag(x0, q.entry, q.side > 0 ? 'Buy' : 'Sell', q.side > 0 ? th.buy : th.sell)}
      {q.beT !== undefined && tag(X(at(q.beT)), q.entry, 'Stop to break-even', th.gold)}
      {q.end !== undefined && tag(x1, q.end, q.result, endColor)}
    </G>
  );
}
