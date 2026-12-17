import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { cmsCall, cmsImgUrl } from '../license';
import type { Kind, Row } from './types';
import { Btn, Spin } from './ui';

const when = (ms: number) => (ms ? new Date(ms).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' }) : '');

export default function List({ token, kind, refreshKey, onNew, onEdit, onCats }: { token: string; kind: Kind; refreshKey: number; onNew: () => void; onEdit: (id: string) => void; onCats: (c: string[]) => void }) {
  const [rows, setRows] = useState<Row[] | null>(null), [err, setErr] = useState(''), [q, setQ] = useState(''), [f, setF] = useState<'all' | 'published' | 'draft'>('all'), [busy, setBusy] = useState('');
  const lesson = kind === 'learn';
  const load = useCallback(async () => {
    setErr('');
    try { const r = await cmsCall(token, 'list', { kind }); setRows(r.items); onCats(r.categories || []); } catch (e: any) { setErr(e?.message || 'Could not load.'); setRows([]); }
  }, [token, kind]);
  useEffect(() => { setRows(null); load(); }, [load, refreshKey]);

  const shown = useMemo(() => (rows || []).filter((r) => (f === 'all' || r.status === f) && (!q.trim() || (r.title + ' ' + r.category).toLowerCase().includes(q.trim().toLowerCase()))), [rows, q, f]);
  const act = async (id: string, fn: () => Promise<any>) => { setBusy(id); setErr(''); try { await fn(); await load(); } catch (e: any) { setErr(e?.message || 'Failed.'); } setBusy(''); };
  const toggle = (r: Row) => act(r.id, () => cmsCall(token, 'status', { id: r.id, status: r.status === 'published' ? 'draft' : 'published' }));
  const remove = (r: Row) => { if (window.confirm(`Delete “${r.title}”? This can not be undone.`)) act(r.id, () => cmsCall(token, 'delete', { id: r.id })); };
  const shift = (r: Row, d: -1 | 1) => { // lessons only: change the order of the Learning page
    const ids = (rows || []).map((x) => x.id), i = ids.indexOf(r.id), t = i + d; if (t < 0 || t >= ids.length) return;
    [ids[i], ids[t]] = [ids[t], ids[i]]; act(r.id, () => cmsCall(token, 'reorder', { ids }));
  };

  return (
    <div className="stack">
      <div className="row">
        <input className="grow" value={q} onChange={(e) => setQ(e.target.value)} placeholder={lesson ? 'Search lessons…' : 'Search articles…'} aria-label="Search" style={{ maxWidth: 340 }} />
        <div className="tabs" role="group" aria-label="Status">{(['all', 'published', 'draft'] as const).map((s) => <button key={s} type="button" className={'tab' + (f === s ? ' on' : '')} onClick={() => setF(s)}>{s === 'all' ? 'All' : s === 'published' ? 'Published' : 'Drafts'}</button>)}</div>
        <div className="grow" />
        <Btn kind="gold" onClick={onNew}>+ New {lesson ? 'lesson' : 'article'}</Btn>
      </div>
      {err && <div className="msg err" role="alert">{err}</div>}
      {rows === null && <div className="row" style={{ color: 'var(--dim)' }}><Spin />Loading…</div>}
      {rows && rows.length === 0 && !err && (
        <div className="card" style={{ textAlign: 'center', padding: 36 }}>
          <b style={{ fontSize: 17 }}>No {lesson ? 'lessons' : 'articles'} yet</b>
          <div style={{ color: 'var(--dim)', margin: '6px 0 16px' }}>{lesson ? 'Write a lesson with text and as many pictures as you need.' : 'Write your first article with pictures, then publish it.'}</div>
          <Btn kind="gold" onClick={onNew}>+ Write the first {lesson ? 'lesson' : 'article'}</Btn>
        </div>
      )}
      {shown.map((r) => (
        <div className="item" key={r.id} style={{ opacity: busy === r.id ? 0.55 : 1 }}>
          {r.cover ? <img className="ph" src={cmsImgUrl(r.cover.img)} alt="" /> : <div className="ph">{r.category.slice(0, 3).toUpperCase()}</div>}
          <div className="grow">
            <div className="row" style={{ gap: 8 }}>
              <b style={{ fontSize: 15, cursor: 'pointer' }} onClick={() => onEdit(r.id)}>{r.title}</b>
              <span className={'pill ' + (r.status === 'published' ? 'live' : 'draft')}>{r.status === 'published' ? 'Published' : 'Draft'}</span>
              {r.featured && <span className="pill live" style={{ color: 'var(--gold)', borderColor: 'var(--gold)' }}>Featured</span>}
            </div>
            <div style={{ color: 'var(--dim)', fontSize: 12.5, marginTop: 2 }}>{r.category}{r.level ? ' · ' + r.level : ''} · {r.words} words · {r.images} picture{r.images === 1 ? '' : 's'} · updated {when(r.updatedAt)}</div>
          </div>
          <div className="row" style={{ gap: 6, justifyContent: 'flex-end' }}>
            {lesson && !q && f === 'all' && <><Btn sm ic title="Move up in the list" onClick={() => shift(r, -1)}>↑</Btn><Btn sm ic title="Move down in the list" onClick={() => shift(r, 1)}>↓</Btn></>}
            <Btn sm onClick={() => onEdit(r.id)}>Edit</Btn>
            <Btn sm onClick={() => toggle(r)}>{r.status === 'published' ? 'Unpublish' : 'Publish'}</Btn>
            {r.status === 'published' && <a className="btn sm" href={`/${kind}/${r.slug}`} target="_blank" rel="noopener noreferrer" style={{ textDecoration: 'none' }}>View ↗</a>}
            <Btn sm ic kind="bad" title="Delete" onClick={() => remove(r)}>✕</Btn>
          </div>
        </div>
      ))}
      {rows && rows.length > 0 && shown.length === 0 && <div style={{ color: 'var(--dim)', textAlign: 'center', padding: 20 }}>Nothing matches.</div>}
      {lesson && <div className="hint">The built-in guides that came with the website (ICT, SMC, Top-Down, Scanner, Candlestick, Chart patterns, VSA, Risk) are not listed here. To replace one, write a lesson with the same web address, for example <b>ict-trading-concepts</b>.</div>}
      {!lesson && <div className="hint">Published articles appear on the website within about a minute.</div>}
    </div>
  );
}
