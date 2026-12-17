'use client';
import { useEffect, useRef, type ReactNode } from 'react';
import { drawHero, heroKind, heroState } from '../../src/heroScenes';

// Animated hero banner for the Learn and Articles pages.
// It uses the SAME scenes as every other page of the website (src/heroScenes.ts), so the look matches the app:
//   kind="guide" -> a numbered learning path that lights up step by step   (Learn)
//   kind="news"  -> drifting headline lines + a live news ticker            (Articles)
// Any other kind from heroScenes.ts works too (methods, markets, risk, journal ...).
// The text (children) is rendered on the server, so Google and AdSense still read the heading and the paragraph.
// The canvas only draws while it is on screen and the tab is visible; with "reduce motion" it draws one still frame.
export default function PageHero({ kind, children }: { kind: string; children: ReactNode }) {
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
      sy += (window.scrollY - sy) * 0.12; // the page scroll nudges the glows a little, like on the other pages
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
    <div className="in phero-wrap">
      <section className="phero" ref={box} data-kind={kind}>
        <canvas ref={cv} aria-hidden="true" />
        <div className="phero-in">{children}</div>
      </section>
    </div>
  );
}
