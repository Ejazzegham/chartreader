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
import { FOREX_UR } from '../../site/forex-ur';
import { FOREX_ES } from '../../site/forex-es';
import { FOREX_NL } from '../../site/forex-nl';
import { FOREX_HI } from '../../site/forex-hi';
import { FOREX_AR } from '../../site/forex-ar';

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
  ur: build([INTRO_FOREX, FOREX_UR], [INTRO_CRYPTO, CRYPTO_UR]),
  hi: build([INTRO_FOREX, FOREX_HI], [INTRO_CRYPTO, CRYPTO_HI]),
  es: build([INTRO_FOREX, FOREX_ES], [INTRO_CRYPTO, CRYPTO_ES]),
  nl: build([INTRO_FOREX, FOREX_NL], [INTRO_CRYPTO, CRYPTO_NL]),
  ar: build([INTRO_FOREX, FOREX_AR], [INTRO_CRYPTO, CRYPTO_AR]),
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
