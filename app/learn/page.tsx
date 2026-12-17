import type { Metadata } from 'next';
import { listLessons } from '../../site/cms';
import { LEARN_DISCLAIMER } from '../../site/articles';
import { Header, Footer } from '../../components/cms/Chrome';
import Grid from '../../components/cms/Grid';
import PageHero from '../../components/cms/PageHero';

export const revalidate = 30; // lessons written in the admin panel show up within about a minute
export const metadata: Metadata = {
  title: { absolute: 'Learn Trading Methods – ICT, SMC, Candlesticks, VSA & Risk | PoiReader' },
  description: 'Free trading lessons with charts and examples: ICT, Smart Money Concepts, top-down analysis, scanners, candlesticks, chart patterns, volume analysis and risk management.',
  alternates: { canonical: '/learn' },
};

export default async function LearnPage() {
  const items = await listLessons();
  return (
    <div className="cms">
      <Header active="learn" />
      <PageHero kind="guide">
        <section className="listhero">
          <span className="eyebrow">Learning centre</span>
          <h1>Learn to read the market, step by step</h1>
          <p>Plain-English lessons with chart pictures for every method in PoiReader. New to trading? Start with top-down analysis and risk management, then pick the method you want to study.</p>
          <div className="stats"><span><b>{items.length}</b> lessons</span><span><b>{new Set(items.map((x) => x.category)).size}</b> topics</span><span><b>Free</b> to read</span></div>
        </section>
      </PageHero>
      <main className="in">
        <Grid items={items} noun="lessons" />
        <p className="note">{LEARN_DISCLAIMER}</p>
      </main>
      <Footer />
    </div>
  );
}
