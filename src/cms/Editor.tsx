import React, { useCallback, useEffect, useRef, useState } from 'react';
import { cmsCall, cmsImgUrl } from '../license';
import { Blk, BlockType, Draft, Pic, draftImages, draftWords, newBlock, newId, slugify, toDraft, toServer } from './types';
import { uploadAll } from './upload';
import { Btn, Drop, Field, Spin, pickFiles } from './ui';
import BlockEditor, { AddBar } from './BlockEditor';
import Preview from './Preview';

type Msg = { k: 'ok' | 'err' | 'info'; t: string } | null;

export default function Editor({ token, initial, cats, onClose }: { token: string; initial: Draft; cats: string[]; onClose: (changed: boolean) => void }) {
  const [d, setD] = useState<Draft>(initial);
  const [dirty, setDirty] = useState(false), [saving, setSaving] = useState(false), [msg, setMsg] = useState<Msg>(null);
  const [upl, setUpl] = useState<{ done: number; total: number } | null>(null), [preview, setPreview] = useState(false), [changed, setChanged] = useState(false);
  const live = useRef(d); live.current = d;
  const lesson = d.kind === 'learn';

  const patch = (p: Partial<Draft>) => { setD((x) => ({ ...x, ...p })); setDirty(true); };
  const setTitle = (title: string) => patch({ title, ...(d.slugTouched ? {} : { slug: slugify(title) }) });
  // Every change to the blocks is computed from the newest list (pictures arrive later than the click that asked for them).
  const upd = (fn: (bs: Blk[]) => Blk[]) => { setD((x) => ({ ...x, blocks: fn(x.blocks) })); setDirty(true); };
  const patchBlock = (id: string, p: Partial<Blk> | ((b: Blk) => Partial<Blk>)) => upd((bs) => bs.map((x) => (x.id === id ? { ...x, ...(typeof p === 'function' ? p(x) : p) } : x)));
  const move = (id: string, dir: -1 | 1) => upd((bs) => { const a = bs.slice(), i = a.findIndex((x) => x.id === id), t = i + dir; if (i < 0 || t < 0 || t >= a.length) return bs; [a[i], a[t]] = [a[t], a[i]]; return a; });
  const del = (id: string) => { const b = d.blocks.find((x) => x.id === id); if (!b) return; const full = (b.text || '').trim() || b.img || (b.imgs || []).length; if (full && !window.confirm('Delete this block?')) return; upd((bs) => bs.filter((x) => x.id !== id)); };
  const dup = (id: string) => upd((bs) => { const i = bs.findIndex((x) => x.id === id); return i < 0 ? bs : [...bs.slice(0, i + 1), { ...bs[i], id: newId() }, ...bs.slice(i + 1)]; });
  const addAfter = (id: string | null, type: BlockType) => upd((bs) => { const i = id ? bs.findIndex((x) => x.id === id) + 1 : 0; return [...bs.slice(0, i), newBlock(type), ...bs.slice(i)]; });
  const insertAfter = (id: string, nb: Blk[]) => upd((bs) => { const i = bs.findIndex((x) => x.id === id) + 1; return [...bs.slice(0, i), ...nb, ...bs.slice(i)]; });

  // every picture goes through here: shows the progress and reports files that could not be added
  const up = useCallback(async (files: File[]): Promise<Pic[]> => {
    setMsg(null); const r = await uploadAll(token, files, (done, total) => setUpl({ done, total })); setUpl(null);
    if (r.errors.length) setMsg({ k: 'err', t: r.errors.join(' ') });
    return r.pics;
  }, [token]);

  const addPictures = async (files: File[]) => { // pictures chosen / dropped on the page: one picture = one picture block, several = a gallery
    const pics = await up(files); if (!pics.length) return;
    const b: Blk = pics.length === 1 ? { id: newId(), type: 'image', img: pics[0].img, w: pics[0].w, h: pics[0].h, alt: '', caption: '', wide: false } : { id: newId(), type: 'gallery', imgs: pics, columns: 0 };
    upd((cur) => { const last = cur[cur.length - 1], empty = last && last.type === 'p' && !(last.text || '').trim(); return empty ? [...cur.slice(0, -1), b, last] : [...cur, b]; });
  };
  const setCover = async (files: File[]) => { const p = await up(files); if (p.length) setD((x) => ({ ...x, cover: { img: p[0].img, alt: x.cover?.alt || '', caption: '', w: p[0].w, h: p[0].h } })); setDirty(true); };

  const save = useCallback(async (status: Draft['status']) => {
    const cur = live.current; setSaving(true); setMsg(null);
    try {
      const r = await cmsCall(token, 'save', { kind: cur.kind, base: cur.updatedAt || undefined, item: toServer(cur, status) });
      const nd = toDraft(r.item); nd.minutes = cur.minutes;
      setD(nd); setDirty(false); setChanged(true);
      setMsg({ k: 'ok', t: status === 'published' ? 'Published. Visitors see it on the website within about a minute.' : 'Saved as a draft. Visitors can not see it yet.' });
    } catch (e: any) { setMsg({ k: 'err', t: e?.message || 'Could not save.' }); }
    setSaving(false);
  }, [token]);

  useEffect(() => { // Ctrl / Cmd + S saves
    const key = (e: KeyboardEvent) => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') { e.preventDefault(); save(live.current.status); } };
    window.addEventListener('keydown', key); return () => window.removeEventListener('keydown', key);
  }, [save]);
  useEffect(() => { // leaving the website with unsaved work asks first
    if (!dirty) return; const h = (e: BeforeUnloadEvent) => { e.preventDefault(); e.returnValue = ''; };
    window.addEventListener('beforeunload', h); return () => window.removeEventListener('beforeunload', h);
  }, [dirty]);

  const close = () => { if (dirty && !window.confirm('You have changes that are not saved. Leave without saving?')) return; onClose(changed); };
  const words = draftWords(d), imgs = draftImages(d), url = `${window.location.origin}/${d.kind}/${d.slug || '…'}`;
  const busy = !!upl;

  return (
    <div onDragOver={(e) => { if (e.dataTransfer.types.includes('Files')) e.preventDefault(); }} onDrop={(e) => { if (e.defaultPrevented) return; e.preventDefault(); const f = Array.from(e.dataTransfer.files || []); if (f.length) addPictures(f); }}>
      <div className="top">
        <Btn onClick={close}>← {lesson ? 'Lessons' : 'Articles'}</Btn>
        <span className={'pill ' + (d.status === 'published' ? 'live' : 'draft')}>{d.status === 'published' ? 'Published' : 'Draft'}</span>
        <span style={{ color: 'var(--dim)', fontSize: 12.5 }}>{saving ? 'Saving…' : dirty ? 'Unsaved changes' : d.id ? 'All changes saved' : 'New'}</span>
        <div className="grow" />
        {upl && <span className="row" style={{ gap: 6, color: 'var(--dim)' }}><Spin />Uploading {Math.min(upl.done + 1, upl.total)} of {upl.total}…</span>}
        <Btn onClick={() => setPreview(!preview)}>{preview ? 'Edit' : 'Preview'}</Btn>
        <Btn onClick={() => save('draft')} disabled={saving || busy}>Save draft</Btn>
        <Btn kind="gold" onClick={() => save('published')} disabled={saving || busy}>{d.status === 'published' ? 'Update live page' : 'Publish'}</Btn>
      </div>
      {msg && <div className={'msg ' + msg.k} style={{ marginBottom: 14 }} role={msg.k === 'err' ? 'alert' : 'status'}>{msg.t}</div>}

      <div className="ed">
        <div className="stack" style={{ minWidth: 0 }}>
          {preview ? <div className="card"><Preview d={d} /></div> : (
            <>
              <input className="title" value={d.title} onChange={(e) => setTitle(e.target.value)} placeholder={lesson ? 'Lesson title' : 'Article title'} aria-label="Title" maxLength={140} />
              <Field label="Summary" hint={`${d.summary.length}/320 · shown in the list and in Google results. Aim for 120–160 characters.`}>
                <textarea value={d.summary} rows={3} maxLength={320} onChange={(e) => patch({ summary: e.target.value })} placeholder="One or two sentences that tell the reader what they will learn." />
              </Field>
              <div className="row" style={{ justifyContent: 'space-between' }}>
                <b style={{ fontSize: 15 }}>Page content</b>
                <Btn onClick={async () => { const f = await pickFiles(true); if (f.length) addPictures(f); }} disabled={busy}>Upload pictures</Btn>
              </div>
              <div className="hint" style={{ marginTop: -6 }}>Build the page from blocks. Add as many pictures as you need, anywhere: one picture, or a gallery of several. You can also drop pictures anywhere on this page.</div>
              <AddBar big onAdd={(t) => addAfter(null, t)} />
              {d.blocks.map((b, i) => (
                <React.Fragment key={b.id}>
                  <BlockEditor b={b} i={i} n={d.blocks.length} busy={busy} onPatch={(p) => patchBlock(b.id, p)} onMove={(x) => move(b.id, x)} onDelete={() => del(b.id)} onDup={() => dup(b.id)} up={up} insertAfter={(bs) => insertAfter(b.id, bs)} />
                  <AddBar big={i === d.blocks.length - 1} onAdd={(t) => addAfter(b.id, t)} />
                </React.Fragment>
              ))}
              {lesson && (
                <Field label="Key takeaways (one per line)" hint="Shown in a box at the end of the lesson.">
                  <textarea value={d.takeaways} rows={4} onChange={(e) => patch({ takeaways: e.target.value })} placeholder={'Structure decides the direction\nPlan the risk before the entry'} />
                </Field>
              )}
            </>
          )}
        </div>

        <aside className="side">
          <div className="card stack">
            <b>Cover picture</b>
            {d.cover ? (
              <>
                <div className="thumb"><img src={cmsImgUrl(d.cover.img)} alt={d.cover.alt} /></div>
                <input value={d.cover.alt} onChange={(e) => patch({ cover: d.cover && { ...d.cover, alt: e.target.value } })} placeholder="Alt text (describe the picture)" aria-label="Cover alt text" />
                <div className="row"><Btn sm onClick={async () => { const f = await pickFiles(false); if (f.length) setCover(f); }} disabled={busy}>Replace</Btn><Btn sm kind="bad" onClick={() => patch({ cover: null })}>Remove</Btn></div>
              </>
            ) : <Drop onFiles={setCover} busy={busy} title="Add a cover picture" sub="Shown in the list and at the top of the page. A wide picture (16:9) looks best." />}
          </div>

          <div className="card stack">
            <b>Details</b>
            <Field label="Category" hint="Pages with the same category are grouped and filtered together.">
              <input value={d.category} list="cm-cats" onChange={(e) => patch({ category: e.target.value })} placeholder={lesson ? 'ICT, SMC, Money Management …' : 'Markets, Psychology …'} maxLength={40} />
              <datalist id="cm-cats">{cats.map((c) => <option key={c} value={c} />)}</datalist>
            </Field>
            {lesson ? (
              <Field label="Level"><select value={d.level} onChange={(e) => patch({ level: e.target.value as any })}><option>Beginner</option><option>Intermediate</option><option>Advanced</option></select></Field>
            ) : (
              <>
                <Field label="Author"><input value={d.author} onChange={(e) => patch({ author: e.target.value })} maxLength={60} /></Field>
                <label className="row" style={{ gap: 8 }}><input type="checkbox" checked={d.featured} onChange={(e) => patch({ featured: e.target.checked })} />Featured (shown big at the top of the Articles page)</label>
              </>
            )}
            <Field label="Tags (comma separated)"><input value={d.tags} onChange={(e) => patch({ tags: e.target.value })} placeholder="gold, xauusd, news" /></Field>
            <Field label="Reading time (minutes)" hint="Leave empty to work it out from the text."><input value={d.minutes} inputMode="numeric" onChange={(e) => patch({ minutes: e.target.value.replace(/\D/g, '').slice(0, 3) })} placeholder="Automatic" /></Field>
          </div>

          <div className="card stack">
            <b>Web address</b>
            <input value={d.slug} onChange={(e) => patch({ slug: slugify(e.target.value), slugTouched: true })} placeholder="auto-from-title" aria-label="Web address" />
            <div className="hint" style={{ wordBreak: 'break-all', marginTop: 0 }}>{url}</div>
            {d.status === 'published' && d.id && <a href={`/${d.kind}/${d.slug}`} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--accent)', fontWeight: 700 }}>Open the live page ↗</a>}
            {d.id && d.status === 'published' && <div className="hint" style={{ marginTop: 0 }}>Changing the address of a published page breaks old links to it.</div>}
          </div>

          <div className="card" style={{ color: 'var(--dim)', fontSize: 13 }}>
            <b style={{ color: 'var(--text)' }}>{words} words · {imgs} picture{imgs === 1 ? '' : 's'}</b>
            <div style={{ marginTop: 4 }}>{words < 50 ? 'A page needs at least 50 words to be published.' : words < 300 ? 'Good start. Pages of 300+ words usually help readers and Google more.' : 'Good length.'}</div>
          </div>
        </aside>
      </div>
    </div>
  );
}
