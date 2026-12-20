// Learning lessons and Articles written in the admin panel (Admin > Content). They live on the Worker (worker/src/server/content.js);
// the website reads them here, on the server, so the full text and the pictures are in the HTML that Google and AdSense download.
// Pages refresh by themselves about every 30 seconds, so a new lesson or article shows up without a new deploy.
import { ARTICLES, type Article } from './articles';

export const API = (process.env.NEXT_PUBLIC_API_URL || process.env.EXPO_PUBLIC_API_URL || 'https://poireader-api.chartreader.workers.dev').replace(/\/$/, '');
export const imgUrl = (id: string) => (id.startsWith('/') ? id : `${API}/cms/img/${id}`); // a path like /lesson-images/x.webp is a picture that ships with the website

export type Pic = { img: string; alt: string; caption: string; w?: number; h?: number };
export type Block =
  | { id: string; type: 'h2' | 'h3'; text: string }
  | { id: string; type: 'p'; text: string }
  | { id: string; type: 'list'; style: 'bullet' | 'number'; items: string[] }
  | ({ id: string; type: 'image'; wide?: boolean } & Pic)
  | { id: string; type: 'gallery'; columns: 0 | 2 | 3; imgs: Pic[] }
  | { id: string; type: 'callout'; tone: 'tip' | 'warning' | 'note'; title: string; text: string }
  | { id: string; type: 'quote'; text: string; cite: string };

export type Card = {
  id: string; kind: 'learn' | 'articles'; slug: string; title: string; summary: string; category: string; tags: string[]; minutes: number;
  cover: { img: string; alt: string; w?: number; h?: number } | null; featured: boolean; publishedAt: number; updatedAt: number;
  level?: 'Beginner' | 'Intermediate' | 'Advanced'; order?: number; author?: string; builtIn?: boolean;
};
export type Item = Card & { blocks: Block[]; takeaways?: string[] };
export type Detail = { item: Item; related: Card[]; prev: Card | null; next: Card | null };

const BUILD = process.env.NEXT_PHASE === 'phase-production-build'; // while building, a sleeping server must not stop the deploy

// null = the server says there is no such page. A network problem throws (so a good cached page is kept and a missing page is not cached as 404).
// One quick retry first: a sleeping / cold-starting server often answers on the second try.
async function get<T>(path: string): Promise<T | null> {
  let last: unknown;
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const r = await fetch(API + path, { next: { revalidate: 30 }, signal: AbortSignal.timeout(5000) });
      if (r.status === 404) return null;
      if (r.ok) return (await r.json()) as T;
      last = new Error('Content server answered ' + r.status);
    } catch (e) { last = e; }
    if (attempt === 0) await new Promise((res) => setTimeout(res, 400));
  }
  if (BUILD) return null;
  throw last;
}
const safeList = async (kind: 'learn' | 'articles'): Promise<Card[]> => { try { return (await get<{ items: Card[] }>('/public/cms/' + kind))?.items ?? []; } catch { return []; } };

// ---- the guides that ship with the website (site/articles.ts) are shown as lessons too, in the same design ----
const BASE = Date.UTC(2026, 10, 1);
const toItem = (a: Article, i: number): Item => ({
  id: 'builtin-' + a.slug, kind: 'learn', slug: a.slug, title: a.title, summary: a.description, category: a.method, tags: [], minutes: a.minutes, cover: a.cover ? { img: a.cover.src, alt: a.cover.alt, w: a.cover.w, h: a.cover.h } : null, featured: false,
  publishedAt: BASE, updatedAt: BASE, level: a.level, order: 1000 + i, builtIn: true, takeaways: a.takeaways,
  blocks: [
    { id: 'intro', type: 'p', text: a.intro },
    ...a.sections.flatMap((s, n): Block[] => [
      { id: 's' + n, type: 'h2', text: s.h },
      ...(s.p ?? []).map((t, k): Block => ({ id: `s${n}p${k}`, type: 'p', text: t })),
      ...(s.list ? [{ id: `s${n}l`, type: 'list', style: 'bullet', items: s.list } as Block] : []),
      ...(s.parts ?? []).flatMap((pt, k): Block[] => [
        ...(pt.h3 ? [{ id: `s${n}q${k}h`, type: 'h3', text: pt.h3 } as Block] : []),
        ...(pt.p ?? []).map((t, m): Block => ({ id: `s${n}q${k}p${m}`, type: 'p', text: t })),
        ...(pt.list ? [{ id: `s${n}q${k}l`, type: 'list', style: 'bullet', items: pt.list } as Block] : []),
        ...(pt.img ? [{ id: `s${n}q${k}i`, type: 'image', img: pt.img.src, alt: pt.img.alt, caption: pt.img.caption, w: pt.img.w, h: pt.img.h } as Block] : []),
        ...(pt.callout ? [{ id: `s${n}q${k}c`, type: 'callout', tone: pt.callout.tone, title: pt.callout.title, text: pt.callout.text } as Block] : []),
      ]),
    ]),
  ],
});
const BUILT_IN = ARTICLES.map(toItem);
export const builtInSlugs = () => BUILT_IN.map((x) => x.slug);
const cardOf = ({ blocks: _b, takeaways: _t, ...c }: Item): Card => c;

export async function listLessons(): Promise<Card[]> {
  const cms = await safeList('learn'), have = new Set(cms.map((c) => c.slug));
  return [...cms, ...BUILT_IN.filter((b) => !have.has(b.slug)).map(cardOf)]; // a lesson written in the admin panel with the same address replaces the built-in one
}
export const listArticles = (): Promise<Card[]> => safeList('articles');

export async function getLesson(slug: string): Promise<Detail | null> {
  let d: Detail | null = null, down = false;
  const i = BUILT_IN.findIndex((b) => b.slug === slug);
  try { d = await get<Detail>('/public/cms/learn/' + encodeURIComponent(slug)); }
  catch (e) { if (i < 0) throw e; down = true; } // the content server is down: a built-in lesson must still open (a lesson that only lives on the server keeps its cached page)
  if (d) return d;
  if (i < 0) return null;
  const all = down ? BUILT_IN.map(cardOf) : await listLessons(), at = all.findIndex((c) => c.slug === slug), me = BUILT_IN[i];
  const rel = (ARTICLES[i].related.map((s) => all.find((c) => c.slug === s)).filter(Boolean) as Card[]).slice(0, 3);
  return { item: me, related: rel, prev: all[at - 1] ?? null, next: all[at + 1] ?? null };
}
export const getArticle = (slug: string): Promise<Detail | null> => get<Detail>('/public/cms/articles/' + encodeURIComponent(slug));

export const fmtDate = (ms: number) => (ms ? new Date(ms).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }) : '');
export const heading = (t: string) => t.toLowerCase().normalize('NFKD').replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-+|-+$/g, '').slice(0, 60) || 'section';
// ids for the headings of a page: the same text twice gets -2, -3 ...
export function headings(blocks: Block[]): { id: string; text: string; level: 2 | 3; blockId: string }[] {
  const seen: Record<string, number> = {};
  return blocks.flatMap((b) => {
    if (b.type !== 'h2' && b.type !== 'h3') return [];
    const base = heading(b.text), n = (seen[base] = (seen[base] || 0) + 1);
    return [{ id: n > 1 ? base + '-' + n : base, text: b.text, level: (b.type === 'h2' ? 2 : 3) as 2 | 3, blockId: b.id }];
  });
}
