'use client';
import { useCallback, useEffect, useState } from 'react';

// Click any picture of a lesson / article to view it large. Arrow keys or the buttons move between the pictures of the page, Esc closes.
// Works by listening for clicks on pictures marked data-zoom, so the page itself stays a plain server-rendered page.
type Shot = { src: string; alt: string; cap: string };
export default function Zoom({ scope = '.cms-prose' }: { scope?: string }) {
  const [shots, setShots] = useState<Shot[]>([]);
  const [at, setAt] = useState(-1);
  const close = useCallback(() => setAt(-1), []);
  const step = useCallback((d: number) => setAt((i) => (shots.length ? (i + d + shots.length) % shots.length : i)), [shots.length]);

  useEffect(() => {
    const click = (e: MouseEvent) => {
      const t = e.target as HTMLElement | null, img = t && t.closest ? (t.closest('img[data-zoom]') as HTMLImageElement | null) : null;
      if (!img || !img.closest(scope)) return;
      const all = Array.from(document.querySelectorAll<HTMLImageElement>(scope + ' img[data-zoom]'));
      setShots(all.map((x) => ({ src: x.currentSrc || x.src, alt: x.alt, cap: x.dataset.cap || '' })));
      setAt(all.indexOf(img));
    };
    document.addEventListener('click', click);
    return () => document.removeEventListener('click', click);
  }, [scope]);

  useEffect(() => {
    if (at < 0) return;
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') close(); else if (e.key === 'ArrowRight') step(1); else if (e.key === 'ArrowLeft') step(-1); };
    const prev = document.body.style.overflow; document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', key);
    return () => { window.removeEventListener('keydown', key); document.body.style.overflow = prev; };
  }, [at, close, step]);

  if (at < 0 || !shots[at]) return null;
  const s = shots[at];
  return (
    <div className="lb" role="dialog" aria-modal="true" aria-label="Picture viewer" onClick={close}>
      <button className="lb-x" onClick={close} aria-label="Close">×</button>
      {shots.length > 1 && <button className="lb-n prev" onClick={(e) => { e.stopPropagation(); step(-1); }} aria-label="Previous picture">‹</button>}
      <figure onClick={(e) => e.stopPropagation()}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={s.src} alt={s.alt} />
        {(s.cap || shots.length > 1) && <figcaption>{s.cap}{shots.length > 1 && <span className="lb-c">{at + 1} / {shots.length}</span>}</figcaption>}
      </figure>
      {shots.length > 1 && <button className="lb-n next" onClick={(e) => { e.stopPropagation(); step(1); }} aria-label="Next picture">›</button>}
    </div>
  );
}
