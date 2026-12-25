import React from 'react';
import { G, Rect, Text as SvgText } from 'react-native-svg';

export type ZoneBox = { lo: number; hi: number; t: number; label: string; color: string; ob?: boolean };

// Each zone is a box that starts at the candle that made it and runs to the right edge.
export function ZoneBoxes({ zones, data, start, step, shift = 0, W, H, y }: { zones: ZoneBox[]; data: { t: number }[]; start: number; step: number; shift?: number; W: number; H: number; y: (v: number) => number }) {
  return (
    <G>
      {zones.map((z) => {
        const i = data.findIndex((c) => c.t >= z.t);
        const x = Math.max(0, ((i < 0 ? data.length : i) - start) * step + shift);
        const top = Math.max(0, y(z.hi)), bot = Math.min(H, y(z.lo));
        if (bot <= 0 || top >= H || x >= W) return null;
        return (
          <G key={z.label}>
            <Rect x={x} y={top} width={W - x} height={Math.max(2, bot - top)} fill={z.color} fillOpacity={z.ob ? 0.3 : 0.14} stroke={z.color} strokeWidth={z.ob ? 1.4 : 1} strokeDasharray={z.ob ? undefined : '5 3'} />
            <SvgText x={z.ob ? W - 4 : x + 4} y={top + 11} textAnchor={z.ob ? 'end' : 'start'} fontSize={10} fontWeight="800" fill={z.color}>{z.label}</SvgText>
          </G>
        );
      })}
    </G>
  );
}
