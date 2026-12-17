'use client';
import dynamic from 'next/dynamic';
import { useEffect, useState, type ReactNode } from 'react';

// The app only runs in the browser (it uses localStorage, the window size, Firebase sign-in ...).
const AppEntry = dynamic(() => import('./AppEntry'), { ssr: false, loading: () => null });

export default function AppLoader({ children }: { children: ReactNode }) {
  const [mounted, setMounted] = useState(false);
  const [up, setUp] = useState(false);
  useEffect(() => { setMounted(true); }, []);
  useEffect(() => { document.documentElement.classList.toggle('app-on', up); }, [up]);
  useEffect(() => () => document.documentElement.classList.remove('app-on'), []); // leaving the app for /learn or /articles: give the page its scrolling back
  return (
    <>
      {!up && children}
      {mounted && <div id="root"><AppEntry onUp={() => setUp(true)} /></div>}
    </>
  );
}
