import Link from 'next/link';
import { ROUTES, SITE_NAME } from '../site/routes';
import { CONTACT_EMAIL } from '../src/guideContent';

export function SiteNav() {
  return (
    <nav aria-label="Main">
      <Link href="/"><strong>{SITE_NAME}</strong></Link>
      <Link href="/learn">Learn</Link>
      <Link href="/articles">Articles</Link>
      {ROUTES.filter((r) => r.slug).map((r) => <Link key={r.slug} href={'/' + r.slug}>{r.title.split(/ [–-] /)[0]}</Link>)}
    </nav>
  );
}

export function SiteFooter() {
  return (
    <footer>
      <a href="/privacy.html">Privacy Policy</a><a href="/terms.html">Terms</a><a href="/disclaimer.html">Disclaimer</a><a href="/delete-account.html">Delete account</a>
      <div style={{ marginTop: 10 }}>© {new Date().getFullYear()} Bahu Technology · <a href={'mailto:' + CONTACT_EMAIL}>{CONTACT_EMAIL}</a></div>
    </footer>
  );
}
