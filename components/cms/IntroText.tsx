'use client';
import { useLang } from './lang';
import { INTRO_TX } from '../../site/intro-i18n';
import { ICT_TX } from '../../site/ict-i18n';

// Shows the translated title (i = 0) or introduction (i = 1) of a market lesson; English otherwise.
export default function IntroText({ slug, i, en }: { slug: string; i: 0 | 1; en: string }) {
  const lang = useLang();
  return <>{lang === 'en' ? en : (INTRO_TX[slug] ?? ICT_TX[slug])?.[lang]?.[i] ?? en}</>;
}
