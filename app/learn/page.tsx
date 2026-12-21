import type { Metadata } from 'next';
import { listLessons } from '../../site/cms';
import { LEARN_DISCLAIMER } from '../../site/articles';
import { Header, Footer } from '../../components/cms/Chrome';
import Grid from '../../components/cms/Grid';
import PageHero from '../../components/cms/PageHero';
import { LangBar } from '../../components/cms/lang';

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
      <PageHero kind="guide" tag="Learning centre" title="Learn to read the market, step by step"
        subtitle="Plain-English lessons with chart pictures for every method in PoiReader. New to trading? Start with top-down analysis and risk management, then pick the method you want to study."
        points={[
          { icon: 'book', title: items.length === 1 ? '{n} lesson' : '{n} lessons', n: items.length, sub: 'Step-by-step guides' },
          { icon: 'layers', title: '{n} topics', n: new Set(items.map((x) => x.category)).size, sub: 'ICT, SMC, VSA, risk and more' },
          { icon: 'gift', title: 'Free to read', sub: 'No account needed' },
        ]} />
      <main className="in">
        <div className="toolbar"><LangBar compact /></div>
        <Grid items={items} noun="lessons" />
        <p className="note">{LEARN_DISCLAIMER}</p>
      </main>
      <Footer />
    </div>
  );
}
