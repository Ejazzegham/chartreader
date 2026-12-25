// ONE list of every public page. Each page gets its own URL, its own <title> / description, and
// real text that is in the HTML the server sends (this is what Google AdSense and search engines read).
// `tab` = the position of the page in src/nav.ts (the app's own tab number), so the app and the URL stay in step.
export type SiteRoute = {
  slug: string;            // '' = home
  tab: number;             // tab index in src/nav.ts
  title: string;           // <title> and the big heading
  description: string;     // meta description (140-160 characters is ideal)
  lead: string;            // first paragraph under the heading
  more?: string[];       // extra explanation shown under the lead
  points?: string[];       // short feature list shown under the lead
};

// Pages with little public text: no ads, not in the sitemap, not indexed.
export const PRIVATE_SLUGS = ['journal', 'history', 'settings', 'community', 'prop-firms', 'brokers', 'crypto-exchanges'];

export const SITE_NAME = 'PoiReader';
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://poireader.com').replace(/\/$/, '');

export const ROUTES: SiteRoute[] = [
  { slug: '', more: ["PoiReader is built for study and practice. You pick a market, look at the chart, and run an analysis to see the trend, the important zones and a possible plan. Treat the result as something to check against your own reading, not as a signal to follow.", "New to trading? Start with the free lessons in the Learn section, then practise on a paper account before you risk real money."], tab: 0, title: 'PoiReader – Forex, Crypto & Deriv Chart Analysis',
    description: 'PoiReader marks the trend, key zones, entry, stop loss and three take profits on live forex, crypto and Deriv charts. ICT, SMC and candlestick analysis in 6 languages.',
    lead: 'PoiReader helps you study the markets. Open a live market (forex with gold, silver and DXY, crypto, indices or Deriv) and the app marks the trend, the key zones, your entry, the stop loss and three take profit levels.',
    points: ['Live forex, crypto, indices and Deriv charts', 'ICT, SMC, patterns and candlesticks merged into one score from 0 to 100', 'Trade journal, risk planner, killzone clock, news calendar and checklist', 'English, Urdu, Hindi, Dutch, Arabic and Spanish'] },
  { slug: 'analysis', more: ["Start with a higher timeframe to find the main direction, then move to a lower timeframe to look for an entry. When the two disagree, waiting is often the better choice.", "The score shows how many conditions of the chosen method are present. A high score does not mean a trade will win, so always set a stop loss and decide your risk first."], tab: 1, title: 'Chart Analysis – ICT, SMC, Top-Down & Scanner',
    description: 'Run ICT, SMC, Top-Down and Scanner analysis on any forex, crypto or Deriv pair and get an entry, stop loss and three take profit levels.',
    lead: 'The Analysis page reads a market and shows the trend, the key zones, the entry, the stop loss and three take profit levels. Choose a method (ICT, SMC, Top-Down, Scanner or candlestick) and a pair, and the page scores the setup from 0 to 100.' },
  { slug: 'markets', more: ["Each candle shows the open, high, low and close for one period. Compare several timeframes before you judge a market, because a rise on a small chart can be only a pullback on a larger one."], tab: 2, title: 'Live Markets – Forex, Crypto & Deriv Prices',
    description: 'Watch live forex, gold, silver, DXY, crypto and Deriv prices with candles and a personal watchlist.',
    lead: 'Follow forex pairs (with gold, silver and DXY), crypto, indices and Deriv markets with live candles. Star a market to keep it in your watchlist.' },
  { slug: 'journal', tab: 3, title: 'Trading Journal',
    description: 'Keep a trading journal: log your trades, review what worked and see how your discipline changes over time.',
    lead: 'Write down every trade with its entry, stop loss, take profit and result, then look back and see what really works for you.' },
  { slug: 'risk-calculator', more: ["A common approach is to risk only a small part of your balance on each trade. The wider your stop loss, the smaller your position must be to keep the same money at risk.", "For example, with a 1,000 dollar balance and 1% risk, the most you plan to lose on the trade is 10 dollars. Splitting the take profit into three steps lets you close part of a position early."], tab: 4, title: 'Risk & Take Profit Planner',
    description: 'Work out position size, stop loss distance and a 3-step take profit ladder before you open a trade.',
    lead: 'Enter your balance, the risk you accept and your stop loss, and the planner gives the lot size and a three-step take profit ladder, so every trade is planned before it is opened.' },
  { slug: 'history', tab: 5, title: 'Analysis & Trade History',
    description: 'Open the analyses and trades you saved earlier and compare them with what the market did.',
    lead: 'Every analysis you save and every trade you take is kept in one list, so you can go back and compare the plan with the result.' },
  { slug: 'settings', tab: 6, title: 'Settings',
    description: 'Choose your language, theme, alerts and account options in PoiReader.',
    lead: 'Change the language (English, Urdu, Hindi, Dutch, Arabic or Spanish), the theme, the alerts and your account options.' },
  { slug: 'forex-market-hours', more: ["The forex market trades through the week as the Sydney, Tokyo, London and New York sessions open and close. The overlap of London and New York is usually one of the busiest periods. Session times shift when countries change to or from daylight saving time."], tab: 8, title: 'Forex Market Hours & Killzones',
    description: 'See which forex sessions are open now in your own time zone, with the London and New York killzones.',
    lead: 'A live clock of the Sydney, Tokyo, London and New York sessions in your local time, with the killzones where the market moves most.' },
  { slug: 'trade-checklist', more: ["A checklist slows you down at the moment when emotion pushes you to act. If an item fails, skip the trade and write down why. Over time those notes show which rules you break most often."], tab: 9, title: 'Trade Checklist',
    description: 'A pre-trade checklist that keeps you disciplined: trend, zone, risk, news and your own rules before every entry.',
    lead: 'Go through the checklist before you enter. It reminds you of the trend, the zone, the risk and the news, so you only take trades that follow your plan.' },
  { slug: 'news', more: ["Big releases such as interest rate decisions, inflation and employment reports can move prices sharply and widen spreads. Check the calendar before you open a trade, especially on the currencies you are trading."], tab: 13, title: 'Market News & Economic Calendar',
    description: 'Market headlines and the economic calendar, with a warning before high-impact news.',
    lead: 'Read the latest market headlines and see the economic calendar. A warning shows before high-impact news so you can plan around it.' },
  { slug: 'how-to-use', tab: 14, title: 'How to Use PoiReader', description: 'Step-by-step guide: choose a market, run an analysis, read the grade, plan the risk and keep a journal.', lead: '' },
  { slug: 'about', tab: 15, title: 'About PoiReader', description: 'PoiReader is an educational chart-analysis tool made by Bahu Technology. Learn what it does and how to contact us.', lead: '' },
  { slug: 'paper-trade', more: ["Treat the paper account like real money: use the position size you would really use and always set a stop loss. Results on a demo account can differ from live trading, where spreads, slippage and emotions matter more."], tab: 16, title: 'Paper Trade – Practise Without Risk',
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
