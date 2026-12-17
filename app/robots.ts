import type { MetadataRoute } from 'next';
import { SITE_URL } from '../site/routes';
export default function robots(): MetadataRoute.Robots {
  return { rules: [{ userAgent: '*', allow: '/' }, { userAgent: 'Mediapartners-Google', allow: '/' }], sitemap: SITE_URL + '/sitemap.xml' };
}
