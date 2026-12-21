'use client';
import type { ComponentProps } from 'react';
import Blocks from './Blocks';
import { useLang } from './lang';
import { INTRO_FOREX } from '../../site/intro-forex';
import { FOREX_UR } from '../../site/forex-ur';

// English string -> translation, built by walking the translation next to the English lesson.
const UR = new Map<string, string>();
const pair = (en: any, tx: any) => {
  if (typeof tx === 'string') UR.set(en, tx);
  else Object.keys(tx).forEach((k) => pair(en[k], tx[k]));
};
pair(INTRO_FOREX, FOREX_UR);

const swap = (v: any): any =>
  typeof v === 'string' ? UR.get(v) ?? v
  : Array.isArray(v) ? v.map(swap)
  : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, swap(x)]))
  : v;

export function Tx({ text }: { text: string }) {
  return <>{useLang() === 'ur' ? UR.get(text) ?? text : text}</>;
}
export function LessonBlocks(props: ComponentProps<typeof Blocks>) {
  const ur = useLang() === 'ur';
  return <Blocks {...props} blocks={ur ? swap(props.blocks) : props.blocks} />;
}
