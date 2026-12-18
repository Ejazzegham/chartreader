import Link from 'next/link';
import { CONTACT_EMAIL } from '../../src/guideContent';
import { SITE_NAME } from '../../site/routes';
import ThemeSync from './ThemeSync';
import './cms.css';

// Navbar + footer of the Learn and Articles pages. They copy the main website (src/Desktop.web.tsx and src/SiteFooter.web.tsx):
// the same floating white bar (64 px, 6 px corners), the same links in the same order, the same underline on the open page, the same dark footer.
// Server components: plain links, so every page is a real address (the app pages are /analysis, /markets ... see site/routes.ts).
const LINKS: [string, string][] = [
  ['Home', '/'], ['Analysis', '/analysis'], ['TradingView', '/markets'], ['News', '/news'], ['Market Hours', '/forex-market-hours'],
  ['Community', '/community'], ['Paper Trade', '/paper-trade'], ['How to Use', '/how-to-use'], ['Learn', '/learn'], ['Articles', '/articles'],
];
const TOOLS: [string, string][] = [
  ['Risk & TP Planner', '/risk-calculator'], ['Trade Checklist', '/trade-checklist'], ['History', '/history'], ['Prop Firms', '/prop-firms'],
  ['Forex Brokers', '/brokers'], ['Crypto Exchanges', '/crypto-exchanges'], ['About', '/about'], ['Settings', '/settings'],
];

export function Header({ active }: { active: 'learn' | 'articles' }) {
  const on = '/' + active;
  return (
    <header className="cms-top">
      <ThemeSync />
      <div className="bar">
        <Link href="/" className="brand" aria-label={SITE_NAME + ' home'}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo-mark.png" alt="" width={40} height={40} />
          <span><b>{SITE_NAME}</b><small>TRADING ANALYSIS</small></span>
        </Link>
        <nav className="links" aria-label="Main">
          {LINKS.map(([l, h]) => <Link key={h} href={h} className={h === on ? 'on' : undefined} aria-current={h === on ? 'page' : undefined}>{l}</Link>)}
          <div className="tools-menu">
            <button type="button" aria-haspopup="true">Tools <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6" /></svg></button>
            <div className="drop">{TOOLS.map(([l, h]) => <Link key={h} href={h}>{l}</Link>)}</div>
          </div>
        </nav>
        <div className="right">
          <Link href="/" className="open">Open app</Link>
          <details className="burger">
            <summary aria-label="Menu"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16" /></svg></summary>
            <div className="drop">
              {[...LINKS, ...TOOLS].map(([l, h]) => <Link key={h} href={h} className={h === on ? 'on' : undefined}>{l}</Link>)}
            </div>
          </details>
        </div>
      </div>
    </header>
  );
}

export function Footer() {
  return (
    <footer className="cms-foot">
      <div className="fin">
        <div className="fgrid">
          <div className="fbrand">
            <div className="fl">{/* eslint-disable-next-line @next/next/no-img-element */}<img src="/logo-mark.png" alt="" width={34} height={34} /><div><b>{SITE_NAME}</b><small>TRADING ANALYSIS PLATFORM</small></div></div>
            <p>Professional trading analysis tools, real-time market data and powerful insights to help you make better trading decisions.</p>
          </div>
          <div className="fcol"><b>Quick Links</b>
            <Link href="/">Home</Link><Link href="/learn">Learn</Link><Link href="/articles">Articles</Link><Link href="/analysis">Analysis</Link>
            <Link href="/markets">TradingView</Link><Link href="/paper-trade">Paper Trade</Link><Link href="/risk-calculator">Risk &amp; TP Planner</Link><Link href="/trade-checklist">Tools</Link>
          </div>
          <div className="fcol"><b>Markets</b>
            <Link href="/markets">Forex</Link><Link href="/markets">Crypto</Link><Link href="/markets">Metals</Link><Link href="/markets">Deriv</Link><Link href="/analysis">Candles</Link><Link href="/analysis">Top-Down</Link>
          </div>
          <div className="fcol"><b>Support</b>
            <a href={'mailto:' + CONTACT_EMAIL}>Help Center</a><a href={'mailto:' + CONTACT_EMAIL}>Contact Us</a><a href="/terms.html">Terms of Service</a><a href="/privacy.html">Privacy Policy</a><a href="/disclaimer.html">Disclaimer</a>
          </div>
          <div className="fcta"><b>Stay Updated</b><p>Get the latest market insights and updates.</p><Link href="/news" className="fbtn">Open Market News</Link></div>
        </div>
        <div className="frule" />
        <div className="fbase">
          <span>© {new Date().getFullYear()} PoiReader. All rights reserved. Educational tool, not financial advice.</span>
          <a href="https://bahutechnology.vercel.app/" rel="noopener">Powered by <b>Bahu Technology</b></a>
          <span>Trade Smarter &nbsp;•&nbsp; Learn Faster &nbsp;•&nbsp; Grow Together</span>
        </div>
      </div>
    </footer>
  );
}
