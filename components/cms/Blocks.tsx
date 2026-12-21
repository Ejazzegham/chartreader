import { Fragment, type ReactNode } from 'react';
import type { Block, Pic } from '../../site/cms';
import { imgUrl, headings } from '../../site/cms';
import { Inline, Paragraphs } from './Rich';

// One picture. width / height come from the server, so the page does not jump while pictures load. Clicking opens the viewer (Zoom.tsx).
export function Img({ p, eager, alt }: { p: Pic & { w?: number; h?: number }; eager?: boolean; alt?: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={imgUrl(p.img)} alt={p.alt || alt || p.caption || ''} width={p.w || undefined} height={p.h || undefined}
      loading={eager ? 'eager' : 'lazy'} decoding="async" data-zoom="1" data-cap={p.caption || ''} style={p.w && p.h ? { aspectRatio: `${p.w} / ${p.h}` } : undefined} />
  );
}

const ICON: Record<string, string> = { tip: 'M9 21h6M12 3a6 6 0 0 0-4 10.5V17h8v-3.5A6 6 0 0 0 12 3z', warning: 'M12 3l10 18H2L12 3zM12 10v5M12 18v.5', note: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM12 11v6M12 7.5v.5' };
const LABEL: Record<string, string> = { tip: 'Tip', warning: 'Warning', note: 'Note' };

function one(b: Block, ids: Record<string, string>): ReactNode {
  switch (b.type) {
          case 'h2': return <h2 key={b.id} id={ids[b.id]}><a className="anchor" href={'#' + ids[b.id]} aria-label="Link to this section">#</a>{b.text}</h2>;
          case 'h3': return <h3 key={b.id} id={ids[b.id]}>{b.text}</h3>;
          case 'p': return <Paragraphs key={b.id} text={b.text} />;
          case 'list': { const L = b.style === 'number' ? 'ol' : 'ul'; return <L key={b.id}>{b.items.map((t, i) => <li key={i}><Inline text={t} /></li>)}</L>; }
          case 'image': return (
            <figure key={b.id} className={'fig' + (b.wide ? ' wide' : '')}>
              <Img p={b} />
              {b.caption && <figcaption>{b.caption}</figcaption>}
            </figure>
          );
          case 'gallery': {
            const cols = b.columns || (b.imgs.length === 1 ? 1 : b.imgs.length === 2 || b.imgs.length === 4 ? 2 : 3);
            return (
              <div key={b.id} className={'gallery c' + cols + ' wide'}>
                {b.imgs.map((g, i) => <figure key={i}><Img p={g} />{g.caption && <figcaption>{g.caption}</figcaption>}</figure>)}
              </div>
            );
          }
          case 'callout': return (
            <aside key={b.id} className={'callout ' + b.tone} role="note">
              <span className="ci"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={ICON[b.tone]} /></svg></span>
              <div><strong>{b.title || LABEL[b.tone]}</strong><Paragraphs text={b.text} /></div>
            </aside>
          );
          case 'quote': return <blockquote key={b.id}><Paragraphs text={b.text} />{b.cite && <cite>{b.cite}</cite>}</blockquote>;
          default: return null;
  }
}

// `ads` puts a ready-made node (an ad) in front of the block with that id.
export default function Blocks({ blocks, ads }: { blocks: Block[]; ads?: Record<string, ReactNode> }) {
  const ids = Object.fromEntries(headings(blocks).map((h) => [h.blockId, h.id]));
  return (
    <>
      {blocks.map((b) => <Fragment key={b.id}>{ads?.[b.id]}{one(b, ids)}</Fragment>)}
    </>
  );
}
