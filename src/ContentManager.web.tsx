import React, { useState } from 'react';
import { useApp } from './store';
import { cmsCall } from './license';
import { Root, Spin } from './cms/ui';
import List from './cms/List';
import Editor from './cms/Editor';
import { blank, toDraft, type Draft, type Kind } from './cms/types';

// Admin > Content: write and publish the Learning lessons and the Articles of the website, with pictures. (Website only: the phone app shows a note.)
export default function ContentManager() {
  const { lic } = useApp();
  const [kind, setKind] = useState<Kind>('learn'), [draft, setDraft] = useState<Draft | null>(null), [tick, setTick] = useState(0), [cats, setCats] = useState<string[]>([]), [err, setErr] = useState(''), [loading, setLoading] = useState(false);

  const edit = async (id: string) => {
    setLoading(true); setErr('');
    try { setDraft(toDraft((await cmsCall(lic.token, 'get', { id })).item)); } catch (e: any) { setErr(e?.message || 'Could not open the page.'); }
    setLoading(false);
  };
  return (
    <Root>
      {draft ? (
        <Editor key={draft.id || 'new'} token={lic.token} initial={draft} cats={cats} onClose={(changed) => { setDraft(null); if (changed) setTick((t) => t + 1); }} />
      ) : (
        <div className="stack">
          <div className="row">
            <div className="tabs" role="tablist" aria-label="Content type">
              <button type="button" role="tab" aria-selected={kind === 'learn'} className={'tab' + (kind === 'learn' ? ' on' : '')} onClick={() => setKind('learn')}>Learning</button>
              <button type="button" role="tab" aria-selected={kind === 'articles'} className={'tab' + (kind === 'articles' ? ' on' : '')} onClick={() => setKind('articles')}>Articles</button>
            </div>
            {loading && <Spin />}
            <div className="grow" />
            <a href={'/' + kind} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--accent)', fontWeight: 700, fontSize: 13 }}>Open the {kind === 'learn' ? 'Learn' : 'Articles'} page ↗</a>
          </div>
          {err && <div className="msg err" role="alert">{err}</div>}
          <List token={lic.token} kind={kind} refreshKey={tick} onCats={setCats} onNew={() => setDraft(blank(kind))} onEdit={edit} />
        </div>
      )}
    </Root>
  );
}
