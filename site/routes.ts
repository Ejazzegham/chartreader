// ONE list of every public page. Each page gets its own URL, its own <title> / description, and
// real text that is in the HTML the server sends (this is what Google AdSense and search engines read).
// `tab` = the position of the page in src/nav.ts (the app's own tab number), so the app and the URL stay in step.
export type SiteRoute = {
  slug: string;            // '' = home
  tab: number;             // tab index in src/nav.ts
  title: string;           // <title> and the big heading
  description: string;     // meta description (140-160 characters is ideal)
  lead: string;            // first paragraph under the heading
  points?: string[];       // short feature list shown under the lead
};

export const SITE_NAME = 'PoiReader';
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://poireader.com').replace(/\/$/, '');

export const ROUTES: SiteRoute[] = [
  { slug: '', tab: 0, title: 'PoiReader – Forex, Crypto & Deriv Chart Analysis',
    description: 'PoiReader marks the trend, key zones, entry, stop loss and three take profits on live forex, crypto and Deriv charts. ICT, SMC and candlestick analysis in 6 languages.',
    lead: 'PoiReader helps you study the markets. Open a live market (forex with gold, silver and DXY, crypto, indices or Deriv) and the app marks the trend, the key zones, your entry, the stop loss and three take profit levels.',
    points: ['Live forex, crypto, indices and Deriv charts', 'ICT, SMC, patterns and candlesticks merged into one score from 0 to 100', 'Trade journal, risk planner, killzone clock, news calendar and checklist', 'English, Urdu, Hindi, Dutch, Arabic and Spanish'] },
  { slug: 'analysis', tab: 1, title: 'Chart Analysis – ICT, SMC, Top-Down & Scanner',
    description: 'Run ICT, SMC, Top-Down and Scanner analysis on any forex, crypto or Deriv pair and get an entry, stop loss and three take profit levels.',
    lead: 'The Analysis page reads a market and shows the trend, the key zones, the entry, the stop loss and three take profit levels. Choose a method (ICT, SMC, Top-Down, Scanner or candlestick) and a pair, and the page scores the setup from 0 to 100.' },
  { slug: 'markets', tab: 2, title: 'Live Markets – Forex, Crypto & Deriv Prices',
    description: 'Watch live forex, gold, silver, DXY, crypto and Deriv prices with candles and a personal watchlist.',
    lead: 'Follow forex pairs (with gold, silver and DXY), crypto, indices and Deriv markets with live candles. Star a market to keep it in your watchlist.' },
  { slug: 'journal', tab: 3, title: 'Trading Journal',
    description: 'Keep a trading journal: log your trades, review what worked and see how your discipline changes over time.',
    lead: 'Write down every trade with its entry, stop loss, take profit and result, then look back and see what really works for you.' },
  { slug: 'risk-calculator', tab: 4, title: 'Risk & Take Profit Planner',
    description: 'Work out position size, stop loss distance and a 3-step take profit ladder before you open a trade.',
    lead: 'Enter your balance, the risk you accept and your stop loss, and the planner gives the lot size and a three-step take profit ladder, so every trade is planned before it is opened.' },
  { slug: 'history', tab: 5, title: 'Analysis & Trade History',
    description: 'Open the analyses and trades you saved earlier and compare them with what the market did.',
    lead: 'Every analysis you save and every trade you take is kept in one list, so you can go back and compare the plan with the result.' },
  { slug: 'settings', tab: 6, title: 'Settings',
    description: 'Choose your language, theme, alerts and account options in PoiReader.',
    lead: 'Change the language (English, Urdu, Hindi, Dutch, Arabic or Spanish), the theme, the alerts and your account options.' },
  { slug: 'forex-market-hours', tab: 8, title: 'Forex Market Hours & Killzones',
    description: 'See which forex sessions are open now in your own time zone, with the London and New York killzones.',
    lead: 'A live clock of the Sydney, Tokyo, London and New York sessions in your local time, with the killzones where the market moves most.' },
  { slug: 'trade-checklist', tab: 9, title: 'Trade Checklist',
    description: 'A pre-trade checklist that keeps you disciplined: trend, zone, risk, news and your own rules before every entry.',
    lead: 'Go through the checklist before you enter. It reminds you of the trend, the zone, the risk and the news, so you only take trades that follow your plan.' },
  { slug: 'news', tab: 13, title: 'Market News & Economic Calendar',
    description: 'Market headlines and the economic calendar, with a warning before high-impact news.',
    lead: 'Read the latest market headlines and see the economic calendar. A warning shows before high-impact news so you can plan around it.' },
  { slug: 'how-to-use', tab: 14, title: 'How to Use PoiReader', description: 'Step-by-step guide: choose a market, run an analysis, read the grade, plan the risk and keep a journal.', lead: '' },
  { slug: 'about', tab: 15, title: 'About PoiReader', description: 'PoiReader is an educational chart-analysis tool made by Bahu Technology. Learn what it does and how to contact us.', lead: '' },
  { slug: 'paper-trade', tab: 16, title: 'Paper Trade – Practise Without Risk',
    description: 'Practise trading on a demo account with live prices and track your performance, with no real money at risk.',
    lead: 'Open and close trades on a paper account with live prices, and see your performance, before you risk real money.' },
  { slug: 'prop-firms', tab: 17, title: 'Prop Firms',
    description: 'A directory of proprietary trading firms to compare before you choose a challenge.',
    lead: 'Compare proprietary trading firms in one place before you choose a challenge.' },
  { slug: 'brokers', tab: 18, title: 'Forex Brokers',
    description: 'A directory of forex brokers to compare.',
    lead: 'Compare forex brokers in one place.' },
  { slug: 'crypto-exchanges', tab: 19, title: 'Crypto Exchanges',
    description: 'A directory of crypto exchanges to compare.',
    lead: 'Compare crypto exchanges in one place.' },
  { slug: 'community', tab: 20, title: 'Community',
    description: 'Talk with other traders: share ideas and chat in the PoiReader community.',
    lead: 'Share ideas and chat with other traders in the PoiReader community.' },
];

export const pathForTab = (tab: number): string | null => {
  const r = ROUTES.find((x) => x.tab === (tab === 22 ? 2 : tab)); // website: Markets + TradingView are one page
  return r ? '/' + r.slug : null;               // tabs that are not pages (hidden slots) have no URL of their own
};
export const tabForPath = (path: string): number => {
  const slug = path.replace(/^\/+|\/+$/g, '').split('/')[0] || '';
  const r = ROUTES.find((x) => x.slug === slug);
  return r ? r.tab : 0;
};
export const routeForSlug = (slug: string) => ROUTES.find((r) => r.slug === slug);
