import AdScript from '../../../components/AdScript';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getLesson, builtInSlugs, imgUrl } from '../../../site/cms';
import { SITE_NAME } from '../../../site/routes';
import Detail from '../../../components/cms/Detail';

export const revalidate = 30;
export const dynamicParams = true; // lessons written in the admin panel are built the first time somebody opens them
export function generateStaticParams() { return builtInSlugs().map((slug) => ({ slug })); }
type P = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const d = await getLesson((await params).slug);
  if (!d) return {};
  const a = d.item, url = '/learn/' + a.slug;
  return {
    title: { absolute: a.title + ' | ' + SITE_NAME }, description: a.summary, alternates: { canonical: url },
    openGraph: { type: 'article', title: a.title, description: a.summary, url, siteName: SITE_NAME, ...(a.cover ? { images: [imgUrl(a.cover.img)] } : {}) },
    twitter: { card: a.cover ? 'summary_large_image' : 'summary', title: a.title, description: a.summary, ...(a.cover ? { images: [imgUrl(a.cover.img)] } : {}) },
  };
}

export default async function LessonPage({ params }: P) {
  const d = await getLesson((await params).slug);
  if (!d) notFound();
  return <><AdScript /><Detail kind="learn" d={d} /></>;
}
