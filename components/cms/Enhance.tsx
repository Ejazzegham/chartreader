'use client';
import { useEffect } from 'react';

// Small extras for a reading page: a progress bar at the top and the "you are here" mark in the table of contents.
export default function Enhance() {
  useEffect(() => {
    const bar = document.querySelector<HTMLElement>('.cms-progress i'), body = document.querySelector<HTMLElement>('.cms-prose');
    let raf = 0;
    const paint = () => {
      raf = 0; if (!bar || !body) return;
      const r = body.getBoundingClientRect(), total = r.height - window.innerHeight * 0.6;
      bar.style.transform = `scaleX(${Math.max(0, Math.min(1, total > 0 ? -r.top / total : 0))})`;
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(paint); };
    paint(); window.addEventListener('scroll', onScroll, { passive: true }); window.addEventListener('resize', onScroll);

    const links = Array.from(document.querySelectorAll<HTMLAnchorElement>('.cms-toc a'));
    const heads = links.map((a) => document.getElementById(decodeURIComponent(a.hash.slice(1)))).filter(Boolean) as HTMLElement[];
    let io: IntersectionObserver | null = null;
    if (heads.length && 'IntersectionObserver' in window) {
      io = new IntersectionObserver((es) => {
        const vis = es.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
        if (vis) links.forEach((a) => a.classList.toggle('on', decodeURIComponent(a.hash.slice(1)) === vis.target.id));
      }, { rootMargin: '-80px 0px -65% 0px' });
      heads.forEach((h) => io!.observe(h));
    }
    return () => { window.removeEventListener('scroll', onScroll); window.removeEventListener('resize', onScroll); io && io.disconnect(); if (raf) cancelAnimationFrame(raf); };
  }, []);
  return null;
}
