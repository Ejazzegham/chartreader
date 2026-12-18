'use client';
import { useLayoutEffect } from 'react';

// The website has two themes (Light = default, Dark), chosen in Settings and saved in the browser under "settings".
// The Learn and Articles pages read that choice, so they always match the rest of the site. Light is used when nothing is saved.
export function readTheme(): 'light' | 'dark' {
  try {
    const v = JSON.parse(localStorage.getItem('settings') || '{}')?.theme;
    return v === 'dark' || (typeof v === 'string' && (v.endsWith('-dark') || ['midnight', 'ocean', 'graphite', 'sunset', 'forest', 'glassNight', 'glassAurora', 'glassObsidian'].includes(v))) ? 'dark' : 'light';
  } catch { return 'light'; }
}
export default function ThemeSync() {
  useLayoutEffect(() => {
    const root = document.querySelector<HTMLElement>('.cms'), t = readTheme();
    if (root) root.dataset.theme = t;
    document.documentElement.dataset.cmsTheme = t;
    return () => { delete document.documentElement.dataset.cmsTheme; };
  }, []);
  return null;
}
