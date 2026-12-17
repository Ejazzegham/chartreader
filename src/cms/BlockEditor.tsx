import React, { useRef } from 'react';
import { cmsImgUrl } from '../license';
import type { Blk, BlockType, Pic } from './types';
import { Btn, Drop, Field, pickFiles } from './ui';

export const LABEL: Record<BlockType, string> = { h2: 'Heading', h3: 'Subheading', p: 'Text', list: 'List', image: 'Picture', gallery: 'Gallery (several pictures)', callout: 'Callout', quote: 'Quote' };
export const rowsFor = (t: string, min = 3, max = 16) => Math.max(min, Math.min(max, t.split('\n').reduce((n, l) => n + Math.max(1, Math.ceil(l.length / 85)), 0) + 1));

// A text box with bold / italic / code / link buttons. They wrap the selected text in the marks the website understands.
export function FmtArea({ value, onChange, placeholder, rows }: { value: string; onChange: (v: string) => void; placeholder?: string; rows?: number }) {
  const ref = useRef<HTMLTextAreaElement>(null);
  const fmt = (k: 'b' | 'i' | 'c' | 'l') => {
    const ta = ref.current; if (!ta) return;
    const s = ta.selectionStart, e = ta.selectionEnd, sel = value.slice(s, e);
    let ins = '';
    if (k === 'b') ins = `**${sel || 'bold text'}**`; else if (k === 'i') ins = `*${sel || 'italic text'}*`; else if (k === 'c') ins = '`' + (sel || 'code') + '`';
    else { const u = window.prompt('Link address (starts with https://)', 'https://'); if (!u) return; ins = `[${sel || 'link text'}](${u.trim()})`; }
    onChange(value.slice(0, s) + ins + value.slice(e));
    requestAnimationFrame(() => { ta.focus(); ta.setSelectionRange(s, s + ins.length); });
  };
  return (
    <div>
      <div className="row" style={{ gap: 4, marginBottom: 6 }}>
        <Btn sm ic title="Bold" onClick={() => fmt('b')}><b>B</b></Btn><Btn sm ic title="Italic" onClick={() => fmt('i')}><i>I</i></Btn>
        <Btn sm ic title="Code" onClick={() => fmt('c')}>{'</>'}</Btn><Btn sm title="Add a link" onClick={() => fmt('l')}>Link</Btn>
      </div>
      <textarea ref={ref} value={value} rows={rows ?? rowsFor(value)} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />
    </div>
  );
}

type Patch = Partial<Blk> | ((b: Blk) => Partial<Blk>);
type P = {
  b: Blk; i: number; n: number; onPatch: (p: Patch) => void; onMove: (d: -1 | 1) => void; onDelete: () => void; onDup: () => void;
  up: (files: File[]) => Promise<Pic[]>; insertAfter: (blocks: Blk[]) => void; busy: boolean;
};
const newId = () => Math.random().toString(36).slice(2, 10);

export default function BlockEditor({ b, i, n, onPatch, onMove, onDelete, onDup, up, insertAfter, busy }: P) {
  const set = (p: Partial<Blk>) => onPatch(p);
  const gal = b.imgs || [];
  // changes that depend on the current list of pictures are computed from the newest state (a picture may arrive while the admin types)
  const setPic = (k: number, p: Partial<Pic>) => onPatch((x) => ({ imgs: (x.imgs || []).map((g, j) => (j === k ? { ...g, ...p } : g)) }));
  const moveGal = (k: number, d: -1 | 1) => onPatch((x) => { const a = (x.imgs || []).slice(), t = k + d; if (t < 0 || t >= a.length) return {}; [a[k], a[t]] = [a[t], a[k]]; return { imgs: a }; });

  const fillImage = async (files: File[]) => { // the first picture goes into this block, the others become new picture blocks below it
    const pics = await up(files); if (!pics.length) return;
    onPatch({ img: pics[0].img, w: pics[0].w, h: pics[0].h });
    if (pics.length > 1) insertAfter(pics.slice(1).map((p) => ({ id: newId(), type: 'image' as const, img: p.img, w: p.w, h: p.h, alt: '', caption: '', wide: false })));
  };
  const addToGallery = async (files: File[]) => { const pics = await up(files); if (pics.length) onPatch((x) => ({ imgs: [...(x.imgs || []), ...pics] })); };

  return (
    <div className="blk">
      <div className="bh">
        <span className="bt">{LABEL[b.type]}</span>
        <Btn sm ic title="Move up" disabled={i === 0} onClick={() => onMove(-1)}>↑</Btn>
        <Btn sm ic title="Move down" disabled={i === n - 1} onClick={() => onMove(1)}>↓</Btn>
        <Btn sm ic title="Duplicate" onClick={onDup}>⧉</Btn>
        <Btn sm ic kind="bad" title="Delete this block" onClick={onDelete}>✕</Btn>
      </div>
      <div className="bb">
        {(b.type === 'h2' || b.type === 'h3') && <input value={b.text || ''} onChange={(e) => set({ text: e.target.value })} placeholder={b.type === 'h2' ? 'Section heading (shown in “On this page”)' : 'Subheading'} aria-label="Heading text" style={{ fontWeight: 700, fontSize: b.type === 'h2' ? 17 : 15 }} />}
        {b.type === 'p' && <FmtArea value={b.text || ''} onChange={(v) => set({ text: v })} placeholder="Write here. A blank line starts a new paragraph." />}
        {b.type === 'list' && (
          <>
            <div className="row"><label className="f" style={{ margin: 0 }}>Style</label>
              <select value={b.style} onChange={(e) => set({ style: e.target.value as any })} style={{ width: 150 }}><option value="bullet">Bullets</option><option value="number">Numbers</option></select></div>
            <textarea value={b.text || ''} rows={rowsFor(b.text || '', 4)} placeholder={'One item per line\nSecond item\nThird item'} onChange={(e) => set({ text: e.target.value })} aria-label="List items" />
          </>
        )}
        {b.type === 'image' && (
          b.img ? (
            <>
              <div className="thumb"><img src={cmsImgUrl(b.img)} alt={b.alt || ''} /></div>
              <div className="row"><Btn sm onClick={async () => { const f = await pickFiles(false); if (f.length) fillImage(f); }} disabled={busy}>Replace picture</Btn><Btn sm kind="bad" onClick={() => set({ img: '', w: 0, h: 0 })}>Remove picture</Btn>
                <label className="row" style={{ gap: 6, marginLeft: 'auto', fontSize: 13 }}><input type="checkbox" checked={!!b.wide} onChange={(e) => set({ wide: e.target.checked })} />Show wider than the text</label></div>
              <Field label="Caption (shown under the picture)"><input value={b.caption || ''} onChange={(e) => set({ caption: e.target.value })} placeholder="Figure 1. What the reader should look at" /></Field>
              <Field label="Alt text (for screen readers and Google)"><input value={b.alt || ''} onChange={(e) => set({ alt: e.target.value })} placeholder="Describe the picture in a few words" /></Field>
            </>
          ) : <Drop multiple onFiles={fillImage} busy={busy} title="Click to choose pictures, or drop them here" sub="JPG, PNG, WebP or GIF. Choose several and each gets its own block." />
        )}
        {b.type === 'gallery' && (
          <>
            {gal.length > 0 && (
              <div className="gal">
                {gal.map((g, k) => (
                  <div className="gi" key={g.img + k}>
                    <div className="im"><img src={cmsImgUrl(g.img)} alt={g.alt || ''} /></div>
                    <div className="bar"><Btn sm ic title="Move left" disabled={k === 0} onClick={() => moveGal(k, -1)}>←</Btn><Btn sm ic title="Move right" disabled={k === gal.length - 1} onClick={() => moveGal(k, 1)}>→</Btn>
                      <Btn sm ic kind="bad" title="Remove this picture" onClick={() => onPatch((x) => ({ imgs: (x.imgs || []).filter((_, j) => j !== k) }))}>✕</Btn></div>
                    <input value={g.caption} onChange={(e) => setPic(k, { caption: e.target.value })} placeholder="Caption" aria-label="Caption" />
                    <input value={g.alt} onChange={(e) => setPic(k, { alt: e.target.value })} placeholder="Alt text" aria-label="Alt text" />
                  </div>
                ))}
              </div>
            )}
            <Drop multiple onFiles={addToGallery} busy={busy} title={gal.length ? 'Add more pictures' : 'Click to choose pictures, or drop them here'} sub="Several at once. They are shown side by side, and a click opens them large." />
            <div className="row"><label className="f" style={{ margin: 0 }}>Columns</label>
              <select value={b.columns || 0} onChange={(e) => set({ columns: Number(e.target.value) as any })} style={{ width: 150 }}><option value={0}>Automatic</option><option value={2}>2 columns</option><option value={3}>3 columns</option></select></div>
          </>
        )}
        {b.type === 'callout' && (
          <>
            <div className="row"><select value={b.tone} onChange={(e) => set({ tone: e.target.value as any })} style={{ width: 150 }}><option value="tip">Tip (green)</option><option value="warning">Warning (red)</option><option value="note">Note (blue)</option></select>
              <div className="grow"><input value={b.title || ''} onChange={(e) => set({ title: e.target.value })} placeholder="Title (optional)" aria-label="Callout title" /></div></div>
            <FmtArea value={b.text || ''} onChange={(v) => set({ text: v })} rows={rowsFor(b.text || '', 3, 10)} placeholder="The message" />
          </>
        )}
        {b.type === 'quote' && (
          <>
            <textarea value={b.text || ''} rows={rowsFor(b.text || '', 2, 8)} placeholder="Quote" onChange={(e) => set({ text: e.target.value })} aria-label="Quote" />
            <input value={b.cite || ''} onChange={(e) => set({ cite: e.target.value })} placeholder="Who said it (optional)" aria-label="Source" />
          </>
        )}
      </div>
    </div>
  );
}

const ADD: [BlockType, string][] = [['h2', '+ Heading'], ['p', '+ Text'], ['image', '+ Picture'], ['gallery', '+ Gallery'], ['list', '+ List'], ['callout', '+ Callout'], ['h3', '+ Subheading'], ['quote', '+ Quote']];
export function AddBar({ onAdd, big }: { onAdd: (t: BlockType) => void; big?: boolean }) {
  return <div className={'add' + (big ? ' big' : '')}>{ADD.map(([t, l]) => <Btn key={t} sm onClick={() => onAdd(t)}>{l}</Btn>)}</div>;
}
