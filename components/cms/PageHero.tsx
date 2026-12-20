'use client';
import { useEffect, useRef } from 'react';
import { drawHero, heroKind, heroState } from '../../src/heroScenes';
import { useT } from './lang';

// The hero of the Learn and Articles pages = the HeroBanner of every other page of the website (src/ui.tsx):
// same height (232 px), same 6 px corners, same deep-navy surface, brass tag line, title, one-line text and a row of key points at the foot,
// with the page's own animated scene behind it (src/heroScenes.ts: "guide" for Learn, "news" for Articles).
// The text is in the server HTML, so Google and AdSense read it. The canvas only draws while on screen, and stands still for "reduce motion".
// title / sub / tag / subtitle are the English words; {n} in a title is replaced by n. The words are swapped for the visitor's language in the browser.
export type HeroPoint = { icon: 'book' | 'layers' | 'gift' | 'news' | 'trend'; title: string; sub: string; n?: number };

const ICON: Record<HeroPoint['icon'], string> = {
  book: 'M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2V5zM19 19v2H6',
  layers: 'M12 3l9 5-9 5-9-5 9-5zM3 13l9 5 9-5',
  gift: 'M20 12v9H4v-9M2 7h20v5H2zM12 21V7M12 7H8a2.5 2.5 0 1 1 0-5c2 0 4 2.5 4 5zm0 0h4a2.5 2.5 0 1 0 0-5c-2 0-4 2.5-4 5z',
  news: 'M4 4h13v16H6a2 2 0 0 1-2-2V4zM17 8h3v10a2 2 0 0 1-2 2M8 8h5M8 12h5M8 16h3',
  trend: 'M3 17l6-6 4 4 8-8M15 7h6v6',
};

export default function PageHero({ kind, tag, title, subtitle, points }: { kind: string; tag: string; title: string; subtitle: string; points: HeroPoint[] }) {
  const t = useT();
  const box = useRef<HTMLElement>(null);
  const cv = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const el = box.current, c = cv.current, cx = c?.getContext('2d');
    if (!el || !c || !cx) return;
    const k = heroKind(kind), st = heroState(k);
    const still = !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    let W = 0, H = 0, raf = 0, on = true, sy = 0;
    const fit = () => {
      const r = c.getBoundingClientRect(), D = Math.min(window.devicePixelRatio || 1, 1.5);
      if (!r.width || !r.height) return;
      W = r.width; H = r.height;
      c.width = Math.round(W * D); c.height = Math.round(H * D);
      cx.setTransform(D, 0, 0, D, 0, 0);
      if (still) drawHero(cx, W, H, 4200, 0, k, st);
    };
    const frame = (t: number) => {
      raf = requestAnimationFrame(frame);
      if (!on || document.hidden || !W) return;
      sy += (window.scrollY - sy) * 0.12;
      drawHero(cx, W, H, t, sy, k, st);
    };
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(fit) : null;
    ro?.observe(c); fit();
    const io = typeof IntersectionObserver !== 'undefined' ? new IntersectionObserver(([e]) => { on = e.isIntersecting; }, { rootMargin: '80px' }) : null;
    io?.observe(el);
    if (!still) raf = requestAnimationFrame(frame);
    return () => { cancelAnimationFrame(raf); ro?.disconnect(); io?.disconnect(); };
  }, [kind]);

  return (
    <div className="pagew">
      <section className="phero" ref={box} data-kind={kind}>
        <canvas ref={cv} aria-hidden="true" />
        <div className="phero-in">
          <div className="ptag"><i /><span>{t(tag)}</span></div>
          <h1>{t(title)}</h1>
          <p>{t(subtitle)}</p>
          {points.length > 0 && (
            <ul className="ppts">
              {points.map((p) => (
                <li key={p.icon + p.sub}>
                  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={ICON[p.icon]} /></svg>
                  <span><b>{t(p.title, p.n)}</b><small>{t(p.sub)}</small></span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </div>
  );
}
