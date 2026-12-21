'use client';
import { useEffect, useSyncExternalStore } from 'react';
import { CMS_LANGS, CMS_RTL, tr, type CmsLang } from './cmsStrings';

// The Learn and Articles pages use the same language as the rest of the website. The choice lives in the browser under "settings"
// (the app saves it there too, see src/store.tsx), so picking a language here also changes the app, and the other way round.
// The server HTML is always English (that is what Google reads); once the page is in the browser the words are swapped.
const CODES = CMS_LANGS.map((l) => l.code);
function read(): CmsLang {
  try { const v = JSON.parse(localStorage.getItem('settings') || '{}')?.lang; return CODES.includes(v) ? v : 'en'; } catch { return 'en'; }
}
const subs = new Set<() => void>();
function subscribe(cb: () => void) {
  subs.add(cb);
  const on = (e: StorageEvent) => { if (!e.key || e.key === 'settings') cb(); }; // another tab changed the language
  window.addEventListener('storage', on);
  return () => { subs.delete(cb); window.removeEventListener('storage', on); };
}
export const useLang = (): CmsLang => useSyncExternalStore(subscribe, read, () => 'en' as CmsLang);

export function setLang(code: CmsLang) {
  try {
    const cur = JSON.parse(localStorage.getItem('settings') || '{}');
    localStorage.setItem('settings', JSON.stringify({ ...(cur && typeof cur === 'object' ? cur : {}), lang: code }));
  } catch { /* storage blocked: the page still switches for this visit */ }
  subs.forEach((f) => f());
}

export function useT() {
  const lang = useLang();
  return (text: string, n?: number) => tr(lang, text, n);
}
export function T({ children, n }: { children: string; n?: number }) {
  const t = useT();
  return <>{t(children, n)}</>;
}

// Keeps <html lang> and the page direction in step with the language (Urdu and Arabic read right to left; the Urdu font and its
// taller line height are keyed on html[lang="ur"], see app/globals.css).
export function LangSync() {
  const lang = useLang();
  useEffect(() => {
    document.documentElement.lang = lang;
    const root = document.querySelector<HTMLElement>('.cms');
    if (root) root.dir = CMS_RTL.includes(lang) ? 'rtl' : 'ltr';
  }, [lang]);
  return null;
}

// The language panel at the top of the page: same six languages and the same wording as the How to Use page.
export function LangBar({ compact }: { compact?: boolean }) {
  const lang = useLang(), t = useT();
  if (compact) {
    // one slim line: globe + the six languages as a switch
    return (
      <div className="langbar compact" role="group" aria-label={t('Change language')}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3c2.6 2.7 3.9 5.7 3.9 9s-1.3 6.3-3.9 9c-2.6-2.7-3.9-5.7-3.9-9s1.3-6.3 3.9-9z" /></svg>
        <div className="lg-l">
          {CMS_LANGS.map((l) => <button key={l.code} type="button" className={'lg-b' + (lang === l.code ? ' on' : '')} aria-pressed={lang === l.code} onClick={() => setLang(l.code)}>{l.name}</button>)}
        </div>
      </div>
    );
  }
  return (
    <section className="langbar" aria-label={t('Change language')}>
      <div className="lg-h">
        <span className="lg-i" aria-hidden="true">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3c2.6 2.7 3.9 5.7 3.9 9s-1.3 6.3-3.9 9c-2.6-2.7-3.9-5.7-3.9-9s1.3-6.3 3.9-9z" /></svg>
        </span>
        <div><h2>{t('Change language')}</h2><p>{t('Choose your language for this page and the whole site.')}</p></div>
      </div>
      <div className="lg-l" role="group" aria-label={t('Change language')}>
        {CMS_LANGS.map((l) => {
          const on = lang === l.code;
          return (
            <button key={l.code} type="button" className={'lg-b' + (on ? ' on' : '')} aria-pressed={on} onClick={() => setLang(l.code)}>
              <i>{l.code.toUpperCase()}</i><span>{l.name}</span>
              {on && <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>}
            </button>
          );
        })}
      </div>
    </section>
  );
}
