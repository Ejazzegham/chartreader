import Link from 'next/link';
import { CONTACT_EMAIL } from '../../src/guideContent';
import { SITE_NAME } from '../../site/routes';
import ThemeSync from './ThemeSync';
import { T, LangSync } from './lang';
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
      <LangSync />
      <div className="bar">
        <Link href="/" className="brand" aria-label={SITE_NAME + ' home'}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo-mark.png" alt="" width={40} height={40} />
          <span><b>{SITE_NAME}</b><small>TRADING ANALYSIS</small></span>
        </Link>
        <nav className="links" aria-label="Main">
          {LINKS.map(([l, h]) => <Link key={h} href={h} className={h === on ? 'on' : undefined} aria-current={h === on ? 'page' : undefined}><T>{l}</T></Link>)}
          <div className="tools-menu">
            <button type="button" aria-haspopup="true"><T>Tools</T> <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6" /></svg></button>
            <div className="drop">{TOOLS.map(([l, h]) => <Link key={h} href={h}><T>{l}</T></Link>)}</div>
          </div>
        </nav>
        <div className="right">
          <Link href="/" className="open"><T>Open app</T></Link>
          <details className="burger">
            <summary aria-label="Menu"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16" /></svg></summary>
            <div className="drop">
              {[...LINKS, ...TOOLS].map(([l, h]) => <Link key={h} href={h} className={h === on ? 'on' : undefined}><T>{l}</T></Link>)}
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
            <p><T>Professional trading analysis tools, real-time market data and powerful insights to help you make better trading decisions.</T></p>
          </div>
          <div className="fcol"><b><T>Quick Links</T></b>
            <Link href="/"><T>Home</T></Link><Link href="/learn"><T>Learn</T></Link><Link href="/articles"><T>Articles</T></Link><Link href="/analysis"><T>Analysis</T></Link>
            <Link href="/markets"><T>TradingView</T></Link><Link href="/paper-trade"><T>Paper Trade</T></Link><Link href="/risk-calculator"><T>Risk & TP Planner</T></Link><Link href="/trade-checklist"><T>Tools</T></Link>
          </div>
          <div className="fcol"><b><T>Markets</T></b>
            <Link href="/markets"><T>Forex</T></Link><Link href="/markets"><T>Crypto</T></Link><Link href="/markets"><T>Metals</T></Link><Link href="/markets">Deriv</Link><Link href="/analysis"><T>Candles</T></Link><Link href="/analysis"><T>Top-Down</T></Link>
          </div>
          <div className="fcol"><b><T>Support</T></b>
            <a href={'mailto:' + CONTACT_EMAIL}><T>Help Center</T></a><a href={'mailto:' + CONTACT_EMAIL}><T>Contact Us</T></a><a href="/terms.html"><T>Terms of Service</T></a><a href="/privacy.html"><T>Privacy Policy</T></a><a href="/disclaimer.html"><T>Disclaimer</T></a>
          </div>
          <div className="fcta"><b><T>Stay Updated</T></b><p><T>Get the latest market insights and updates.</T></p><Link href="/news" className="fbtn"><T>Open Market News</T></Link></div>
        </div>
        <div className="frule" />
        <div className="fbase">
          <span>© {new Date().getFullYear()} PoiReader. <T>All rights reserved. Educational tool, not financial advice.</T></span>
          <a href="https://bahutechnology.vercel.app/" rel="noopener">Powered by <b>Bahu Technology</b></a>
          <span><T>Trade Smarter</T> &nbsp;•&nbsp; <T>Learn Faster</T> &nbsp;•&nbsp; <T>Grow Together</T></span>
        </div>
      </div>
    </footer>
  );
}
