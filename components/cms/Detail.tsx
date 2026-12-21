import Link from 'next/link';
import { imgUrl, fmtDate, headings, type Detail as D } from '../../site/cms';
import { SITE_URL, SITE_NAME } from '../../site/routes';
import { LEARN_DISCLAIMER } from '../../site/articles';
import Blocks, { Img } from './Blocks';
import { Header, Footer } from './Chrome';
import { ItemCard } from './Grid';
import { Inline } from './Rich';
import Level from './Level';
import Zoom from './Zoom';
import Enhance from './Enhance';
import { LangBar, T } from './lang';
import AdSlot from './AdSlot';
import IntroText from './IntroText';
import { LessonBlocks, Tx } from './LessonText';

const ico = { width: 16, height: 16, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.9, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, 'aria-hidden': true };

// One reading page, for a lesson (/learn/<name>) and for an article (/articles/<name>).
export default function Detail({ kind, d }: { kind: 'learn' | 'articles'; d: D }) {
  const { item, related, prev, next } = d;
  const lesson = kind === 'learn', toc = headings(item.blocks).filter((h) => h.level === 2), hasToc = toc.length > 1;
  const url = `${SITE_URL}/${kind}/${item.slug}`;
  // Ads: one between two sections near the middle (needs 3+ sections), one before the key takeaways of a long page (5+ sections), one in the desktop sidebar.
  const h2s = item.blocks.filter((b) => b.type === 'h2'), midAd = h2s.length >= 3 ? h2s[Math.floor(h2s.length / 2)] : null;
  const ld = [
    {
      '@context': 'https://schema.org', '@type': 'Article', headline: item.title, description: item.summary, mainEntityOfPage: url,
      ...(item.cover ? { image: [imgUrl(item.cover.img).startsWith('/') ? SITE_URL + imgUrl(item.cover.img) : imgUrl(item.cover.img)] } : {}),
      ...(item.publishedAt ? { datePublished: new Date(item.publishedAt).toISOString() } : {}), dateModified: new Date(item.updatedAt || item.publishedAt || Date.now()).toISOString(),
      author: lesson ? { '@type': 'Organization', name: 'Bahu Technology' } : { '@type': 'Person', name: item.author || 'PoiReader Team' },
      publisher: { '@type': 'Organization', name: 'Bahu Technology', logo: { '@type': 'ImageObject', url: SITE_URL + '/icon-512.png' } },
    },
    { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [
      { '@type': 'ListItem', position: 1, name: SITE_NAME, item: SITE_URL }, { '@type': 'ListItem', position: 2, name: lesson ? 'Learn' : 'Articles', item: `${SITE_URL}/${kind}` }, { '@type': 'ListItem', position: 3, name: item.title, item: url }] },
  ];
  return (
    <div className="cms">
      {/* "<" is escaped so that text inside a page can never close the script tag */}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, '\\u003c') }} />
      <Header active={kind} />
      <div className="cms-progress" aria-hidden="true"><i /></div>
      <main>
        <article className="in detail">
          <div className="topline">
            <nav className="crumbs" aria-label="Breadcrumb"><Link href="/"><T>Home</T></Link><span>/</span><Link href={'/' + kind}><T>{lesson ? 'Learn' : 'Articles'}</T></Link><span>/</span><b>{item.category}</b></nav>
            <LangBar compact />
          </div>

          <header className={'mast' + (item.cover ? ' has-cover' : '')}>
            <div className="mast-txt">
              <div className="cmeta"><span className="chip">{item.category}</span>{item.level && <Level level={item.level} />}</div>
              <h1><IntroText slug={item.slug} i={0} en={item.title} /></h1>
              {item.summary && <p className="lede"><IntroText slug={item.slug} i={1} en={item.summary} /></p>}
              <div className="byline">
                {!lesson && <span><b>{item.author || 'PoiReader Team'}</b></span>}
                {item.publishedAt > 0 && <span><svg {...ico}><rect x="3.5" y="5" width="17" height="15" rx="2" /><path d="M3.5 10h17M8 3v4M16 3v4" /></svg><time dateTime={new Date(item.publishedAt).toISOString()}>{fmtDate(item.publishedAt)}</time></span>}
                <span><svg {...ico}><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></svg><T n={item.minutes}>{'{n} min read'}</T></span>
                {lesson && item.updatedAt > 0 && !item.builtIn && <span><svg {...ico}><path d="M4 12a8 8 0 0 1 14-5.3M20 12a8 8 0 0 1-14 5.3M18 3v4h-4M6 21v-4h4" /></svg><T>Updated</T> {fmtDate(item.updatedAt)}</span>}
              </div>
            </div>
            {item.cover && <figure className="mast-fig"><Img p={{ ...item.cover, caption: '' }} alt={item.title} eager /></figure>}
          </header>

          {hasToc && (
            <details className="toc-m">
              <summary><T>On this page</T></summary>
              <div>{toc.map((h) => <a key={h.id} href={'#' + h.id}>{<Tx text={h.text} />}</a>)}</div>
            </details>
          )}

          <div className={'layout' + (hasToc ? '' : ' no-toc')}>
            {hasToc && (
              <aside className="rail-l">
                <nav className="cms-toc" aria-label="On this page"><b><T>On this page</T></b>{toc.map((h) => <a key={h.id} href={'#' + h.id}>{<Tx text={h.text} />}</a>)}</nav>
              </aside>
            )}
            <div className="cms-prose">
              <LessonBlocks blocks={item.blocks} ads={midAd ? { [midAd.id]: <AdSlot kind="article" /> } : undefined} />
              {h2s.length >= 5 && <AdSlot kind="end" />}
              {!!item.takeaways?.length && (
                <section className="take"><h2><T>Key takeaways</T></h2><ul>{item.takeaways.map((t) => <li key={t}><Tx text={t} /></li>)}</ul></section>
              )}
              {item.tags.length > 0 && <div className="tags">{item.tags.map((t) => <span key={t}>#{t}</span>)}</div>}
              <p className="note">{LEARN_DISCLAIMER}</p>
            </div>
            <aside className="rail-r">
              <div className="cta"><b><T>Practise it on a live chart</T></b><p><T>Run the analysis on forex, crypto or Deriv, and rehearse on a demo account first.</T></p><Link href="/analysis" className="btn"><T>Open PoiReader</T></Link></div>
              <AdSlot kind="side" />
            </aside>
          </div>

          {lesson && (prev || next) && (
            <nav className="pn" aria-label="Lessons">
              {prev ? <Link href={'/learn/' + prev.slug} className="prev"><small><T>← Previous lesson</T></small><span>{prev.title}</span></Link> : <i />}
              {next ? <Link href={'/learn/' + next.slug} className="next"><small><T>Next lesson →</T></small><span>{next.title}</span></Link> : <i />}
            </nav>
          )}
          {related.length > 0 && (
            <section className="more"><h2><T>{lesson ? 'Keep learning' : 'More to read'}</T></h2><div className="grid">{related.map((r) => <ItemCard key={r.slug} c={r} />)}</div></section>
          )}
        </article>
      </main>
      <Footer />
      <Enhance />
      <Zoom />
    </div>
  );
}
