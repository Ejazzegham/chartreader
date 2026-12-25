'use client';
import type { ComponentProps } from 'react';
import Blocks from './Blocks';
import { useLang } from './lang';
import { INTRO_FOREX } from '../../site/intro-forex';
import { INTRO_CRYPTO } from '../../site/intro-crypto';
import { CRYPTO_UR } from '../../site/crypto-ur';
import { DERIV_UR } from '../../site/deriv-ur';
import { INTRO_DERIV } from '../../site/intro-deriv';
import { INDICES_UR } from '../../site/indices-ur';
import { INTRO_INDICES } from '../../site/intro-indices';
import { FOREX_UR } from '../../site/forex-ur';
import { ICT_PAIRS } from '../../site/ict-bodies';

// English string -> translation for each language, built by walking the translation next to the English lesson.
const build = (...lessons: [any, any][]) => {
  const m = new Map<string, string>();
  const pair = (en: any, t: any) => {
    if (typeof t === 'string') m.set(en, t);
    else Object.keys(t).forEach((k) => pair(en[k], t[k]));
  };
  lessons.forEach(([en, t]) => pair(en, t));
  return m;
};
const MAPS: Record<string, Map<string, string>> = {
  ur: build([INTRO_FOREX, FOREX_UR], [INTRO_CRYPTO, CRYPTO_UR], [INTRO_DERIV, DERIV_UR], [INTRO_INDICES, INDICES_UR], ...ICT_PAIRS.ur),
};

const swap = (v: any, m: Map<string, string>): any =>
  typeof v === 'string' ? m.get(v) ?? v
  : Array.isArray(v) ? v.map((x) => swap(x, m))
  : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, swap(x, m)]))
  : v;

export function Tx({ text }: { text: string }) {
  return <>{MAPS[useLang()]?.get(text) ?? text}</>;
}
export function LessonBlocks(props: ComponentProps<typeof Blocks>) {
  const m = MAPS[useLang()];
  return <Blocks {...props} blocks={m ? swap(props.blocks, m) : props.blocks} />;
}
