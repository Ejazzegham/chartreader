import React, { useMemo } from 'react';
import { View } from 'react-native';
import Svg, { Rect, Line, Circle, Polyline, Polygon, Text as SvgText } from 'react-native-svg';
import { buildArt, ART_W, ART_H } from './smcArtDefs';

// Draws one picture of the SMC course (shapes are described in smcArtDefs.ts).
const TAGS: Record<string, any> = { rect: Rect, line: Line, circle: Circle, polyline: Polyline, polygon: Polygon, text: SvgText };
const h = (tag: string, props: Record<string, any>, ...kids: any[]) => React.createElement(TAGS[tag], props, ...kids.flat(Infinity));

export function SmcArt({ art }: { art: string }) {
  const els = useMemo(() => buildArt(h, art).map((el: any, i: number) => React.cloneElement(el, { key: i })), [art]);
  return (
    <View style={{ width: '100%', aspectRatio: ART_W / ART_H, borderRadius: 14, overflow: 'hidden', direction: 'ltr' }}>
      <Svg width="100%" height="100%" viewBox={`0 0 ${ART_W} ${ART_H}`}>{els}</Svg>
    </View>
  );
}
