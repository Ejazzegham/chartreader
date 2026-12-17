import React from 'react';
import { cmsImgUrl } from '../license';
import type { Draft } from './types';

// A quick look at the page while writing. The real page on the website is richer (table of contents, picture viewer, related pages).
const inline = (t: string): React.ReactNode[] => t.split(/(\*\*[^*\n]+\*\*|\*[^*\n]+\*|`[^`\n]+`|\[[^\]\n]+\]\([^)\s]+\))/g).map((p, i) => {
  if (/^\*\*.+\*\*$/.test(p)) return <strong key={i}>{p.slice(2, -2)}</strong>;
  if (/^\*.+\*$/.test(p)) return <em key={i}>{p.slice(1, -1)}</em>;
  if (/^`.+`$/.test(p)) return <code key={i}>{p.slice(1, -1)}</code>;
  const m = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(p); if (m) return <a key={i} style={{ textDecoration: 'underline' }}>{m[1]}</a>;
  return p;
});
const paras = (t: string) => t.split(/\n{2,}/).map((x, i) => <p key={i}>{x.split('\n').map((l, j) => <React.Fragment key={j}>{j > 0 && <br />}{inline(l)}</React.Fragment>)}</p>);
const TONE: Record<string, string> = { tip: '#10B981', warning: '#EF4444', note: '#3B82F6' };

export default function Preview({ d }: { d: Draft }) {
  return (
    <div className="pv">
      {d.cover && <img src={cmsImgUrl(d.cover.img)} alt={d.cover.alt} style={{ width: '100%', maxHeight: 340, objectFit: 'cover', marginBottom: 14 }} />}
      <div style={{ color: 'var(--gold)', fontWeight: 800, fontSize: 12, letterSpacing: 1, textTransform: 'uppercase' }}>{d.category || 'General'}{d.kind === 'learn' ? ' · ' + d.level : ''}</div>
      <h1>{d.title || 'Untitled'}</h1>
      <p style={{ color: 'var(--dim)', fontSize: 17 }}>{d.summary}</p>
      {d.blocks.map((b) => {
        switch (b.type) {
          case 'h2': return b.text ? <h2 key={b.id}>{b.text}</h2> : null;
          case 'h3': return b.text ? <h3 key={b.id}>{b.text}</h3> : null;
          case 'p': return <React.Fragment key={b.id}>{paras(b.text || '')}</React.Fragment>;
          case 'list': { const L = b.style === 'number' ? 'ol' : 'ul'; return <L key={b.id}>{(b.text || '').split('\n').filter(Boolean).map((x, i) => <li key={i}>{inline(x)}</li>)}</L>; }
          case 'image': return b.img ? <figure key={b.id}><img src={cmsImgUrl(b.img)} alt={b.alt || ''} />{b.caption && <figcaption>{b.caption}</figcaption>}</figure> : null;
          case 'gallery': { const g = b.imgs || [], c = b.columns || (g.length === 1 ? 1 : g.length === 2 || g.length === 4 ? 2 : 3); return g.length ? <div key={b.id} className="g" style={{ gridTemplateColumns: `repeat(${c}, 1fr)` }}>{g.map((p, i) => <figure key={i} style={{ margin: 0 }}><img src={cmsImgUrl(p.img)} alt={p.alt} />{p.caption && <figcaption>{p.caption}</figcaption>}</figure>)}</div> : null; }
          case 'callout': return b.text ? <aside key={b.id} style={{ borderColor: TONE[b.tone || 'tip'] }}><strong style={{ color: TONE[b.tone || 'tip'] }}>{b.title || (b.tone === 'warning' ? 'Warning' : b.tone === 'note' ? 'Note' : 'Tip')}</strong>{paras(b.text)}</aside> : null;
          case 'quote': return b.text ? <blockquote key={b.id}>{paras(b.text)}{b.cite && <cite style={{ color: 'var(--dim)', fontSize: 13 }}>— {b.cite}</cite>}</blockquote> : null;
          default: return null;
        }
      })}
      {d.kind === 'learn' && d.takeaways.trim() && <div className="card" style={{ marginTop: 22 }}><b>Key takeaways</b><ul>{d.takeaways.split('\n').filter(Boolean).map((t, i) => <li key={i}>{t}</li>)}</ul></div>}
    </div>
  );
}
