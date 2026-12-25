'use client';
import dynamic from 'next/dynamic';
import { useEffect, useState, type ReactNode } from 'react';

// The app only runs in the browser (it uses localStorage, the window size, Firebase sign-in ...).
const AppEntry = dynamic(() => import('./AppEntry'), { ssr: false, loading: () => null });

export default function AppLoader({ children, showText }: { children: ReactNode; showText: boolean }) {
  const [mounted, setMounted] = useState(false);
  const [up, setUp] = useState(false);
  useEffect(() => { setMounted(true); }, []);
  useEffect(() => {
    document.documentElement.classList.toggle('app-on', up && !showText);
    document.documentElement.classList.toggle('with-text', showText);
  }, [up, showText]);
  useEffect(() => () => document.documentElement.classList.remove('app-on', 'with-text'), []); // leaving the app for /learn or /articles: give the page its scrolling back
  return (
    <>
      {(showText || mounted) && <div id="root">{mounted && <AppEntry onUp={() => setUp(true)} />}</div>}
      {(showText || !up) && children}
    </>
  );
}
