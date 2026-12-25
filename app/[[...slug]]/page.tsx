import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ROUTES, routeForSlug, SITE_NAME, PRIVATE_SLUGS } from '../../site/routes';
import SeoShell from '../../components/SeoShell';
import AdScript from '../../components/AdScript';
import AppLoader from '../../components/AppLoader';

export const dynamicParams = false;                       // any address that is not in ROUTES gives a real 404
export function generateStaticParams() { return ROUTES.map((r) => ({ slug: r.slug ? [r.slug] : [] })); }

type P = { params: Promise<{ slug?: string[] }> };
const find = async (p: P['params']) => { const { slug } = await p; return slug && slug.length > 1 ? undefined : routeForSlug(slug?.[0] ?? ''); };

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const r = await find(params);
  if (!r) return {};
  const url = '/' + r.slug;
  return {
    title: { absolute: r.title.includes(SITE_NAME) ? r.title : r.title + ' | ' + SITE_NAME },
    description: r.description,
    robots: PRIVATE_SLUGS.includes(r.slug) ? { index: false, follow: true } : undefined,
    alternates: { canonical: url },
    openGraph: { title: r.title, description: r.description, url, siteName: SITE_NAME },
  };
}

export default async function Page({ params }: P) {
  const r = await find(params);
  if (!r) notFound();
  const open = !PRIVATE_SLUGS.includes(r.slug);
  return <>{open && <AdScript />}<AppLoader showText={open}><SeoShell route={r} /></AppLoader></>;
}
