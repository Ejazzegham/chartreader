import Link from 'next/link';
import { CONTACT_EMAIL } from '../../src/guideContent';
import { SITE_NAME } from '../../site/routes';
import './cms.css';

// Header and footer of the Learn and Articles pages.
export function Header({ active }: { active: 'learn' | 'articles' }) {
  return (
    <header className="cms-top">
      <div className="in">
        <Link href="/" className="brand" aria-label={SITE_NAME + ' home'}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo-mark.png" alt="" width={30} height={30} /><span>{SITE_NAME}</span>
        </Link>
        <nav aria-label="Main">
          <Link href="/learn" aria-current={active === 'learn' ? 'page' : undefined}>Learn</Link>
          <Link href="/articles" aria-current={active === 'articles' ? 'page' : undefined}>Articles</Link>
          <Link href="/how-to-use" className="hide-s">How to use</Link>
          <Link href="/about" className="hide-s">About</Link>
        </nav>
        <Link href="/" className="open">Open app</Link>
      </div>
    </header>
  );
}

export function Footer() {
  return (
    <footer className="cms-foot">
      <div className="in">
        <div>
          <strong>{SITE_NAME}</strong>
          <p>Chart analysis, a trade journal and a risk planner for forex, crypto and Deriv. Made for learning, not for signals.</p>
        </div>
        <div className="cols">
          <div><b>Learn</b><Link href="/learn">Lessons</Link><Link href="/articles">Articles</Link><Link href="/how-to-use">How to use</Link></div>
          <div><b>Company</b><Link href="/about">About</Link><a href={'mailto:' + CONTACT_EMAIL}>Contact</a></div>
          <div><b>Legal</b><a href="/privacy.html">Privacy Policy</a><a href="/terms.html">Terms</a><a href="/disclaimer.html">Disclaimer</a></div>
        </div>
      </div>
      <div className="in fine">© {new Date().getFullYear()} Bahu Technology. Educational content only, not financial advice. Trading carries a high risk of loss.</div>
    </footer>
  );
}
