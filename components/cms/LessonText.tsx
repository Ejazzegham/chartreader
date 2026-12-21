'use client';
import type { ComponentProps } from 'react';
import Blocks from './Blocks';
import { useLang } from './lang';
import { INTRO_FOREX } from '../../site/intro-forex';
import { INTRO_CRYPTO } from '../../site/intro-crypto';
import { CRYPTO_UR } from '../../site/crypto-ur';
import { CRYPTO_HI } from '../../site/crypto-hi';
import { CRYPTO_ES } from '../../site/crypto-es';
import { CRYPTO_NL } from '../../site/crypto-nl';
import { CRYPTO_AR } from '../../site/crypto-ar';
import { DERIV_UR } from '../../site/deriv-ur';
import { DERIV_HI } from '../../site/deriv-hi';
import { INTRO_DERIV } from '../../site/intro-deriv';
import { DERIV_ES } from '../../site/deriv-es';
import { DERIV_NL } from '../../site/deriv-nl';
import { DERIV_AR } from '../../site/deriv-ar';
import { INDICES_UR } from '../../site/indices-ur';
import { INDICES_HI } from '../../site/indices-hi';
import { INTRO_INDICES } from '../../site/intro-indices';
import { INDICES_ES } from '../../site/indices-es';
import { INDICES_NL } from '../../site/indices-nl';
import { INDICES_AR } from '../../site/indices-ar';
import { FOREX_UR } from '../../site/forex-ur';
import { FOREX_ES } from '../../site/forex-es';
import { FOREX_NL } from '../../site/forex-nl';
import { FOREX_HI } from '../../site/forex-hi';
import { FOREX_AR } from '../../site/forex-ar';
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
  hi: build([INTRO_FOREX, FOREX_HI], [INTRO_CRYPTO, CRYPTO_HI], [INTRO_DERIV, DERIV_HI], [INTRO_INDICES, INDICES_HI], ...ICT_PAIRS.hi),
  es: build([INTRO_FOREX, FOREX_ES], [INTRO_CRYPTO, CRYPTO_ES], [INTRO_DERIV, DERIV_ES], [INTRO_INDICES, INDICES_ES], ...ICT_PAIRS.es),
  nl: build([INTRO_FOREX, FOREX_NL], [INTRO_CRYPTO, CRYPTO_NL], [INTRO_DERIV, DERIV_NL], [INTRO_INDICES, INDICES_NL], ...ICT_PAIRS.nl),
  ar: build([INTRO_FOREX, FOREX_AR], [INTRO_CRYPTO, CRYPTO_AR], [INTRO_DERIV, DERIV_AR], [INTRO_INDICES, INDICES_AR], ...ICT_PAIRS.ar),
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
