// SMC Trading: A to Z. The same 18 lessons + glossary that the app shows inside the SMC tab (src/smcGuide*.ts), turned into website lessons.
// To change the text, edit src/smcGuideA.ts / smcGuideB.ts / smcGuideC.ts: the Learn page, the lesson pages and the sitemap follow by themselves.
// Pictures: /public/lesson-images/smc-<art>.webp (drawn from src/smcArtDefs.ts).
import type { Article, Section, Part } from './articles';
import { SMC_LESSONS, SMC_GLOSSARY, SMC_GUIDE_INTRO } from '../src/smcGuide';

const WARN = { tone: 'warning' as const, title: 'Educational only', text: SMC_GUIDE_INTRO };
const slugify = (s: string) => s.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').split('-').slice(0, 7).join('-');
const two = (n: number) => String(n).padStart(2, '0');
const words = (s: string) => s.split(/\s+/).filter(Boolean).length;
const short = (s: string, max = 158) => { // a search-result description: whole sentences, as many as fit in about 158 characters
  const parts = s.replace(/\s+/g, ' ').trim().split(/(?<=[.!?])\s+/);
  let out = '';
  for (const x of parts) { if ((out + ' ' + x).trim().length > max) break; out = (out + ' ' + x).trim(); }
  if (out.length >= 70) return out;
  const t = s.replace(/\s+/g, ' ').trim(), cut = t.slice(0, max);
  return cut.slice(0, cut.lastIndexOf(' ')).replace(/[,;:.]$/, '') + '…';
};
const pic = (art: string) => ({ src: `/lesson-images/smc-${art}.webp`, w: 1440, h: 920 });

const SLUG_BY_ID: Record<string, string> = {
  what: 'what-is-smc', structure: 'candles-swings-market-structure', bos: 'bos-choch-displacement', liquidity: 'liquidity', idm: 'inducement-sweeps-wyckoff-spring', fvg: 'imbalance-fair-value-gap',
  ob: 'order-blocks', sd: 'supply-demand-bases', breaker: 'breaker-mitigation-blocks', pd: 'premium-discount-ote', poi: 'poi-score', topdown: 'top-down-analysis',
  models: 'entry-models', sltp: 'stop-loss-take-profit', risk: 'risk-management-position-sizing', trade: 'pre-trade-checklist-full-trade', mind: 'psychology-backtesting-mistakes', app: 'using-the-smc-tab',
};
const lessonSlugs = [...SMC_LESSONS.map((l, i) => `smc-${two(i + 1)}-${SLUG_BY_ID[l.id] || slugify(l.title.replace(/^\d+\.\s*/, ''))}`), 'smc-19-glossary-a-to-z'];
const related = (i: number) => [lessonSlugs[(i + 1) % lessonSlugs.length], lessonSlugs[(i + lessonSlugs.length - 1) % lessonSlugs.length], 'money-management-01-what-is-money-management'];

const lessons: Article[] = SMC_LESSONS.map((l, i) => {
  const [first, ...rest] = l.blocks;
  const intro = first && !first.h && first.p ? first.p : l.cap;
  const body = first && !first.h && first.p ? rest : l.blocks;
  const sections: Section[] = [];
  for (const b of body) {
    if (b.h) { sections.push({ h: b.h, ...(b.p ? { p: [b.p] } : {}), ...(b.list ? { list: b.list } : {}) }); continue; }
    // a block without a heading continues the section before it (kept in order, after that section's own text)
    const prev = sections[sections.length - 1];
    const part: Part = { ...(b.p ? { p: [b.p] } : {}), ...(b.list ? { list: b.list } : {}) };
    if (!prev) { sections.push({ h: 'Overview', ...(b.p ? { p: [b.p] } : {}), ...(b.list ? { list: b.list } : {}) }); continue; }
    (prev.parts ||= []).push(part);
  }
  if (!sections.length) sections.push({ h: 'Overview', p: [l.cap] });
  (sections[0].parts ||= []).unshift({ callout: { tone: 'note', title: 'Reading the picture', text: l.cap } });
  if (i === 0) (sections[sections.length - 1].parts ||= []).push({ callout: WARN });
  const title = l.title.replace(/^\d+\.\s*/, '');
  const text = [intro, ...body.flatMap((b) => [b.p || '', ...(b.list || [])])].join(' ');
  return {
    slug: lessonSlugs[i], title: `SMC Lesson ${i + 1}: ${title}`, method: 'SMC', level: i < 6 ? 'Beginner' : 'Intermediate', minutes: Math.max(3, Math.round(words(text) / 200)),
    cover: { ...pic(l.art), alt: l.cap.length > 120 ? l.cap.slice(0, l.cap.lastIndexOf(' ', 117)) + '…' : l.cap },
    description: short(`SMC A to Z, lesson ${i + 1}: ${title}. ${intro}`), intro, sections, takeaways: [], related: related(i),
  };
});

const glossary: Article = {
  slug: lessonSlugs[lessonSlugs.length - 1], title: 'SMC Lesson 19: The A to Z Glossary', method: 'SMC', level: 'Beginner', minutes: Math.max(3, Math.round(words(SMC_GLOSSARY.map((x) => x.join(' ')).join(' ')) / 200)),
  cover: { ...pic('what'), alt: 'Simulated chart showing price taking the stop orders above equal highs and then reversing' },
  description: `Every Smart Money Concepts term in plain words: ${SMC_GLOSSARY.slice(0, 6).map((x) => x[0]).join(', ')} and more.`,
  intro: 'The end of the SMC course: every term you met in lessons 1 to 18, listed from A to Z in one sentence each. Come back to this page whenever a word on the chart is not clear.',
  sections: [{ h: 'All SMC terms', list: SMC_GLOSSARY.map(([k, d]) => `${k}: ${d}`), parts: [{ callout: WARN }] }],
  takeaways: [], related: related(lessonSlugs.length - 1),
};

export const SMC_COURSE: Article[] = [...lessons, glossary];
export const SMC_FIRST_SLUG = lessonSlugs[0];
