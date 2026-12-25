import AdScript from '../../../components/AdScript';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getArticle, imgUrl } from '../../../site/cms';
import { SITE_NAME } from '../../../site/routes';
import Detail from '../../../components/cms/Detail';

export const revalidate = 30;
export const dynamicParams = true; // articles written in the admin panel are built the first time somebody opens them
export function generateStaticParams() { return []; }
type P = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const d = await getArticle((await params).slug);
  if (!d) return {};
  const a = d.item, url = '/articles/' + a.slug;
  return {
    title: { absolute: a.title + ' | ' + SITE_NAME }, description: a.summary, alternates: { canonical: url },
    openGraph: { type: 'article', title: a.title, description: a.summary, url, siteName: SITE_NAME, ...(a.publishedAt ? { publishedTime: new Date(a.publishedAt).toISOString() } : {}), ...(a.cover ? { images: [imgUrl(a.cover.img)] } : {}) },
    twitter: { card: a.cover ? 'summary_large_image' : 'summary', title: a.title, description: a.summary, ...(a.cover ? { images: [imgUrl(a.cover.img)] } : {}) },
  };
}

export default async function ArticlePage({ params }: P) {
  const d = await getArticle((await params).slug);
  if (!d) notFound();
  return <><AdScript /><Detail kind="articles" d={d} /></>;
}
