// Shared by the content manager (src/ContentManager.web.tsx and the files in this folder).
export type Kind = 'learn' | 'articles';
export type Pic = { img: string; alt: string; caption: string; w?: number; h?: number };
export type BlockType = 'h2' | 'h3' | 'p' | 'list' | 'image' | 'gallery' | 'callout' | 'quote';
// One block of the page body. Which fields are used depends on `type`. Lists are edited as text (one item per line).
export type Blk = {
  id: string; type: BlockType; text?: string; style?: 'bullet' | 'number';
  img?: string; alt?: string; caption?: string; wide?: boolean; w?: number; h?: number;
  imgs?: Pic[]; columns?: 0 | 2 | 3; tone?: 'tip' | 'warning' | 'note'; title?: string; cite?: string;
};
export type Draft = {
  id?: string; kind: Kind; title: string; slug: string; slugTouched: boolean; summary: string; category: string; level: 'Beginner' | 'Intermediate' | 'Advanced'; author: string;
  tags: string; minutes: string; featured: boolean; status: 'draft' | 'published'; cover: Pic | null; blocks: Blk[]; takeaways: string; publishedAt: number; updatedAt: number;
};
export type Row = {
  id: string; kind: Kind; slug: string; title: string; summary: string; category: string; status: 'draft' | 'published'; minutes: number; words: number; images: number;
  cover: { img: string } | null; featured: boolean; updatedAt: number; publishedAt: number; level?: string; author?: string;
};

export const newId = () => Math.random().toString(36).slice(2, 10);
export const slugify = (s: string) => s.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 80).replace(/-+$/g, '');
export const wordsOf = (s: string) => (s.match(/[\p{L}\p{N}]+/gu) || []).length;

export const blank = (kind: Kind): Draft => ({
  kind, title: '', slug: '', slugTouched: false, summary: '', category: '', level: 'Beginner', author: 'PoiReader Team', tags: '', minutes: '', featured: false, status: 'draft',
  cover: null, blocks: [{ id: newId(), type: 'p', text: '' }], takeaways: '', publishedAt: 0, updatedAt: 0,
});
export const newBlock = (type: BlockType): Blk => {
  const id = newId();
  switch (type) {
    case 'list': return { id, type, style: 'bullet', text: '' };
    case 'image': return { id, type, img: '', alt: '', caption: '', wide: false };
    case 'gallery': return { id, type, imgs: [], columns: 0 };
    case 'callout': return { id, type, tone: 'tip', title: '', text: '' };
    case 'quote': return { id, type, text: '', cite: '' };
    default: return { id, type, text: '' };
  }
};

// server item -> what the editor edits
export function toDraft(it: any): Draft {
  return {
    id: it.id, kind: it.kind, title: it.title || '', slug: it.slug || '', slugTouched: true, summary: it.summary || '', category: it.category || '', level: it.level || 'Beginner', author: it.author || 'PoiReader Team',
    tags: (it.tags || []).join(', '), minutes: '', featured: !!it.featured, status: it.status === 'published' ? 'published' : 'draft', cover: it.cover ? { img: it.cover.img, alt: it.cover.alt || '', caption: '' } : null,
    takeaways: (it.takeaways || []).join('\n'), publishedAt: it.publishedAt || 0, updatedAt: it.updatedAt || 0,
    blocks: (it.blocks || []).map((b: any): Blk => (b.type === 'list' ? { ...b, text: (b.items || []).join('\n') } : b)),
  };
}
// editor -> what the server accepts (the server checks everything again)
export function toServer(d: Draft, status: Draft['status']) {
  return {
    id: d.id, title: d.title, slug: d.slugTouched ? d.slug : '', summary: d.summary, category: d.category, level: d.level, author: d.author, featured: d.featured, status,
    tags: d.tags.split(',').map((t) => t.trim()).filter(Boolean), minutes: Number(d.minutes) || 0, cover: d.cover, takeaways: d.takeaways.split('\n').map((t) => t.trim()).filter(Boolean),
    publishedAt: d.publishedAt || undefined,
    blocks: d.blocks.map((b) => (b.type === 'list' ? { id: b.id, type: 'list', style: b.style, items: (b.text || '').split('\n') } : b)),
  };
}
export const draftWords = (d: Draft) => {
  let n = wordsOf(d.title) + wordsOf(d.summary);
  for (const b of d.blocks) { if (b.type === 'image') n += wordsOf(b.caption || ''); else if (b.type === 'gallery') n += (b.imgs || []).reduce((a, g) => a + wordsOf(g.caption), 0); else n += wordsOf(b.text || '') + wordsOf(b.title || ''); }
  return n + wordsOf(d.takeaways);
};
export const draftImages = (d: Draft) => (d.cover ? 1 : 0) + d.blocks.reduce((n, b) => n + (b.type === 'image' && b.img ? 1 : b.type === 'gallery' ? (b.imgs || []).length : 0), 0);
