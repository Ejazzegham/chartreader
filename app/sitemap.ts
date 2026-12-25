import type { MetadataRoute } from 'next';
import { ROUTES, SITE_URL, PRIVATE_SLUGS } from '../site/routes';
import { listLessons, listArticles } from '../site/cms';

export const revalidate = 300; // new lessons and articles from the admin panel are added to the sitemap within a few minutes
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const pages = ROUTES.filter((r) => !PRIVATE_SLUGS.includes(r.slug)).map((r) => ({ url: SITE_URL + '/' + r.slug, changeFrequency: 'weekly' as const, priority: r.slug ? 0.7 : 1 }));
  const legal = ['privacy', 'terms', 'disclaimer'].map((s) => ({ url: `${SITE_URL}/${s}`, changeFrequency: 'yearly' as const, priority: 0.3 }));
  const [lessons, articles] = await Promise.all([listLessons(), listArticles()]);
  const at = (c: { updatedAt: number }) => (c.updatedAt ? new Date(c.updatedAt) : undefined);
  return [
    ...pages,
    { url: SITE_URL + '/learn', changeFrequency: 'weekly', priority: 0.8 },
    ...lessons.map((a) => ({ url: `${SITE_URL}/learn/${a.slug}`, lastModified: a.builtIn ? undefined : at(a), changeFrequency: 'monthly' as const, priority: 0.7 })),
    { url: SITE_URL + '/articles', changeFrequency: 'daily', priority: 0.8 },
    ...articles.map((a) => ({ url: `${SITE_URL}/articles/${a.slug}`, lastModified: at(a), changeFrequency: 'monthly' as const, priority: 0.7 })),
    ...legal,
  ];
}
