'use client';
import { useEffect, useRef } from 'react';
import { ADSENSE, type AdKind } from '../../site/adsense';
import { useT } from './lang';

// One calm, labelled ad. Nothing is drawn (no label, no empty box) until its slot id is set in site/adsense.ts.
// The box reserves its height so the page does not jump when the ad arrives, and it folds away if Google has no ad to show.
export default function AdSlot({ kind }: { kind: AdKind }) {
  const t = useT();
  const ref = useRef<HTMLModElement>(null);
  const slot = ADSENSE.slots[kind];
  const on = ADSENSE.enabled && !!slot;

  useEffect(() => {
    const el = ref.current;
    if (!on || !el || el.getAttribute('data-adsbygoogle-status')) return; // already filled (React dev mode runs effects twice)
    try { ((window as any).adsbygoogle = (window as any).adsbygoogle || []).push({}); } catch { /* ad blocker: the box simply folds away */ }
  }, [on]);

  if (!on) return null;
  const rect = kind === 'side';
  return (
    <aside className={'ad ad-' + kind} aria-label={t('Advertisement')}>
      <small>{t('Advertisement')}</small>
      <ins ref={ref} className="adsbygoogle" style={{ display: 'block' }} data-ad-client={ADSENSE.client} data-ad-slot={slot}
        data-ad-format={rect ? 'rectangle' : 'auto'} data-full-width-responsive={rect ? 'false' : 'true'} />
    </aside>
  );
}
