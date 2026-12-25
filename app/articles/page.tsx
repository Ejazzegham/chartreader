import AdScript from '../../components/AdScript';
import type { Metadata } from 'next';
import Link from 'next/link';
import { listArticles, imgUrl, fmtDate } from '../../site/cms';
import { Header, Footer } from '../../components/cms/Chrome';
import Grid, { Cover } from '../../components/cms/Grid';
import PageHero from '../../components/cms/PageHero';
import { LangBar, T } from '../../components/cms/lang';

export const revalidate = 30; // articles written in the admin panel show up within about a minute
export const metadata: Metadata = {
  title: { absolute: 'Trading Articles & Market Insights | PoiReader' },
  description: 'Articles on forex, gold, crypto and Deriv markets, trading psychology, risk and the tools in PoiReader, written to help you study the charts with a plan.',
  alternates: { canonical: '/articles' },
};

export default async function ArticlesPage() {
  const items = await listArticles();
  const lead = items.find((x) => x.featured) ?? items[0], rest = items.filter((x) => x !== lead);
  return (
    <div className="cms">
      <AdScript />
      <Header active="articles" />
      <PageHero kind="news" tag="Articles" title="Market insights and trading ideas to study"
        subtitle="Articles on the markets, trading routines, risk and how to get more from your charts. Educational only: there are no signals and no promises here."
        points={[
          { icon: 'news', title: items.length ? (items.length === 1 ? '{n} article' : '{n} articles') : 'New articles', n: items.length, sub: items.length ? 'Written by the PoiReader team' : 'Added regularly' },
          { icon: 'trend', title: 'Forex, gold, crypto, Deriv', sub: 'Markets and routines' },
          { icon: 'gift', title: 'Free to read', sub: 'No account needed' },
        ]} />
      <main className="in">
        <div className="toolbar"><LangBar compact /></div>
        {lead ? (
          <>
            <Link href={'/articles/' + lead.slug} className="lead">
              <Cover c={lead} sizes="(max-width: 900px) 100vw, 640px" />
              <div className="cbody">
                <div className="cmeta"><span className="chip">{lead.category}</span>{lead.featured && <span className="star"><T>Featured</T></span>}</div>
                <h2>{lead.title}</h2>
                <p>{lead.summary}</p>
                <div className="cfoot"><span>{lead.author}</span><span>{fmtDate(lead.publishedAt)}</span><span><T n={lead.minutes}>{'{n} min read'}</T></span><span className="go"><T>Read article</T> <i aria-hidden="true">→</i></span></div>
              </div>
            </Link>
            {rest.length > 0 && <Grid items={rest} noun="articles" />}
          </>
        ) : (
          <p className="empty">The first articles are on their way. In the meantime, <Link href="/learn">start with the lessons</Link>.</p>
        )}
      </main>
      <Footer />
    </div>
  );
}
