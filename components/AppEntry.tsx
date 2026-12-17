'use client';
import { useEffect } from 'react';
import App from '../App';

// The existing PoiReader app, unchanged. `onUp` tells the page the app has drawn its first frame.
export default function AppEntry({ onUp }: { onUp: () => void }) {
  useEffect(() => { onUp(); }, []);
  return <App />;
}
