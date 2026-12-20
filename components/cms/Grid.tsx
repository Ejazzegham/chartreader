'use client';
import Link from 'next/link';
import { Fragment, useMemo, useState } from 'react';
import type { Card } from '../../site/cms';
import { imgUrl, fmtDate } from '../../site/cms';
import { useT } from './lang';
import AdSlot from './AdSlot';

const hue = (s: string) => { let h = 0; for (const c of s) h = (h * 31 + c.charCodeAt(0)) % 360; return h; };

export function Cover({ c, sizes }: { c: Card; sizes?: string }) {
  if (c.cover) {
    return (
      <div className="cover">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={imgUrl(c.cover.img)} alt={c.cover.alt || c.title} width={c.cover.w || undefined} height={c.cover.h || undefined} loading="lazy" decoding="async" sizes={sizes} />
      </div>
    );
  }
  const h = hue(c.category); // a calm colour per category when a page has no cover picture
  return <div className="cover ph" style={{ background: `radial-gradient(120% 120% at 0% 0%, hsl(${h} 55% 26%) 0%, hsl(${(h + 40) % 360} 45% 11%) 70%)` }} aria-hidden="true"><span>{c.category.slice(0, 3).toUpperCase()}</span></div>;
}

export function ItemCard({ c }: { c: Card }) {
  const t = useT();
  const href = '/' + c.kind + '/' + c.slug;
  return (
    <Link href={href} className="ccard">
      <Cover c={c} sizes="(max-width: 700px) 100vw, 360px" />
      <div className="cbody">
        <div className="cmeta">
          <span className="chip">{c.category}</span>
          {c.level && <span className={'lvl ' + c.level.toLowerCase()}>{t(c.level)}</span>}
        </div>
        <h3>{c.title}</h3>
        <p>{c.summary}</p>
        <div className="cfoot">
          <span>{t('{n} min read', c.minutes)}</span>
          {c.kind === 'articles' && c.publishedAt > 0 && <span>{fmtDate(c.publishedAt)}</span>}
          <span className="go">{t('Read')} <i aria-hidden="true">→</i></span>
        </div>
      </div>
    </Link>
  );
}

// One lesson as a row of the list (Learn and Articles pages): small picture, category + level, title, summary, time and "Read".
function ItemRow({ c }: { c: Card }) {
  const t = useT();
  return (
    <Link href={'/' + c.kind + '/' + c.slug} className="rw">
      <Cover c={c} sizes="140px" />
      <div className="rb">
        <div className="cmeta"><span className="chip">{c.category}</span>{c.level && <span className={'lvl ' + c.level.toLowerCase()}>{t(c.level)}</span>}</div>
        <h3>{c.title}</h3>
        <p>{c.summary}</p>
      </div>
      <div className="rm">
        <span>{t('{n} min read', c.minutes)}</span>
        {c.kind === 'articles' && c.publishedAt > 0 && <span>{fmtDate(c.publishedAt)}</span>}
        <span className="go">{t('Read')} <i aria-hidden="true">→</i></span>
      </div>
    </Link>
  );
}

const FEED_AD_AFTER = 6; // the one ad inside the list sits after the 6th lesson that is on screen, and only when the list is long enough

// Sidebar layout: a sticky left column (search, categories with counts, level, one desktop ad) and a clean list on the right.
// Every row is in the server HTML (so search engines see them all); the filters only hide / show them in the browser. On a phone the sidebar folds above the list.
export default function Grid({ items, noun }: { items: Card[]; noun: string }) {
  const t = useT(), searchText = t(noun === 'articles' ? 'Search articles…' : 'Search lessons…');
  const [q, setQ] = useState(''), [cat, setCat] = useState(''), [lvl, setLvl] = useState('');
  const cats = useMemo(() => { const m: Record<string, number> = {}; for (const x of items) m[x.category] = (m[x.category] || 0) + 1; return Object.entries(m).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])); }, [items]);
  const levels = useMemo(() => ['Beginner', 'Intermediate', 'Advanced'].filter((l) => items.some((x) => x.level === l)), [items]);
  const s = q.trim().toLowerCase();
  const on = (x: Card) => (!cat || x.category === cat) && (!lvl || x.level === lvl) && (!s || (x.title + ' ' + x.summary + ' ' + x.category + ' ' + x.tags.join(' ')).toLowerCase().includes(s));
  const shown = items.filter(on).length;
  let seen = 0;
  return (
    <section className="dc" aria-label={'All ' + noun}>
      <aside className="sd">
        <label className="search"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="M20 20l-3.5-3.5" /></svg>
          <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={searchText} aria-label={searchText} /></label>
        {cats.length > 1 && <>
          <div className="sd-h">{t('Category')}</div>
          <div className="sd-list" role="group" aria-label={t('Category')}>
            <button type="button" className={'sd-i' + (!cat ? ' on' : '')} onClick={() => setCat('')}>{t('All')} <b>{items.length}</b></button>
            {cats.map(([n, k]) => <button key={n} type="button" className={'sd-i' + (cat === n ? ' on' : '')} onClick={() => setCat(cat === n ? '' : n)}>{n} <b>{k}</b></button>)}
          </div>
        </>}
        {levels.length > 1 && <>
          <div className="sd-h">{t('Level')}</div>
          <div className="sd-lv" role="group" aria-label={t('Level')}>{['', ...levels].map((l) => <button key={l || 'all'} type="button" className={'pill' + (lvl === l ? ' on' : '')} onClick={() => setLvl(l)}>{t(l || 'Any level')}</button>)}</div>
        </>}
        <AdSlot kind="side" />
      </aside>
      <div className="rows">
        {items.map((c) => {
          const vis = on(c); if (vis) seen++;
          return (
            <Fragment key={c.kind + c.slug}>
              <div hidden={!vis} className="rcell"><ItemRow c={c} /></div>
              {vis && seen === FEED_AD_AFTER && shown > FEED_AD_AFTER + 1 && <AdSlot kind="feed" />}
            </Fragment>
          );
        })}
        {shown === 0 && <p className="empty">{t('Nothing matches your search. Try another word or clear the filters.')}</p>}
      </div>
    </section>
  );
}
