// Lesson 1 of 4: Introduction to Forex. Own wording, educational only. Pictures are simulated charts and diagrams in /public/lesson-images/.
import type { Article } from './articles';

const P = '/lesson-images/';

export const INTRO_FOREX: Article = {
  slug: 'introduction-to-forex-trading',
  title: 'Introduction to Forex Trading: Currency Pairs, Pips and Sessions',
  method: 'Forex', level: 'Beginner', minutes: 6,
  description: 'A beginner guide to the forex market: how currency pairs are quoted, what a pip is, when the market is open, what moves prices and how to start safely.',
  cover: { src: P + 'forex-chart-sample.webp', alt: 'Simulated EUR/USD one-hour candlestick chart with a pullback to a support line and a bracket showing a move of about 104 pips', w: 1600, h: 900 },
  intro: 'Forex is short for foreign exchange. It is the market where one currency is swapped for another, and it is the largest financial market in the world, with trillions of dollars changing hands every day. Travellers, companies, banks and governments all use it, and so do retail traders who try to profit from small price changes. This is the first of four lessons about the markets that most beginners meet. It explains how forex works in plain English, so that you understand the words on the screen before you place any trade.',
  sections: [
    {
      h: 'What the forex market is',
      p: [
        'When a company in Europe buys goods from the United States, somebody has to turn euros into dollars. Forex is the network that does this. There is no single building or exchange. Banks, brokers and large companies trade directly with each other over computer systems, and brokers give retail traders access to the same prices. Because the network spans the whole world, the market is open around the clock from Sunday evening to Friday evening.',
        'A retail trader does not usually want to receive the currency. Instead, you open a position through a broker, wait for the price to move and close it again. If the price moved in your favour you make a profit, and if it moved against you, you take a loss. The broker normally earns money from the spread, which is explained below.',
      ],
    },
    {
      h: 'How a currency pair is quoted',
      p: [
        'Currencies always trade in pairs, such as EUR/USD. The first currency is the base and the second is the quote. If EUR/USD is 1.0850, then one euro costs 1.0850 US dollars. When you buy EUR/USD, you buy euros and sell dollars at the same time. When you sell the pair, you do the opposite. So a rising chart means the base currency is getting stronger against the quote currency.',
        'Every pair has two prices at once. The bid is the price at which you can sell, and the ask is the price at which you can buy. The ask is always a little higher than the bid, and the gap between them is the spread. It is the basic cost of every trade, and you pay it the moment you enter.',
      ],
      parts: [
        { img: { src: P + 'forex-pair-quote.webp', alt: 'Diagram of the EUR/USD pair showing the base and quote currency, the bid price 1.08500, the ask price 1.08512 and the 1.2 pip spread between them', caption: 'A forex pair has a base and a quote currency, and two prices at once: bid and ask. The gap between them is the spread.', w: 1600, h: 900 } },
        { h3: 'Majors, minors and exotics' },
        { p: ['Pairs are grouped by how much they are traded. The groups matter because they decide the spread and how smoothly the price moves.'] },
        { list: [
          'Majors: the biggest pairs, all with the US dollar, such as EUR/USD, GBP/USD and USD/JPY. They usually have the lowest spreads and the most liquidity.',
          'Minors (crosses): pairs between two major currencies without the dollar, such as EUR/GBP or AUD/NZD.',
          'Exotics: a major currency against one from a smaller economy. Spreads are wider and prices can jump, so they are harder for beginners.',
        ] },
      ],
    },
    {
      h: 'Pips, lots and leverage',
      p: [
        'A pip is the usual smallest price step. On most pairs it is the fourth decimal place, 0.0001, and on pairs that include the Japanese yen it is the second decimal place, 0.01. If EUR/USD moves from 1.0850 to 1.0860, it has moved ten pips. Traders measure both their targets and their stop losses in pips.',
        'The size of a trade is measured in lots. A standard lot is 100,000 units of the base currency, a mini lot is 10,000 and a micro lot is 1,000. On a major pair, one pip is worth about ten dollars for a standard lot and about ten cents for a micro lot. Beginners should start with the smallest size their broker allows.',
        'Leverage is borrowed buying power. With 1:100 leverage, a deposit of 100 dollars can control a position worth 10,000 dollars. This makes the market attractive, because a small move can give a noticeable profit, but it works in the other direction too. Losses grow just as fast, and too much leverage is one of the main reasons why new traders lose their accounts.',
      ],
    },
    {
      h: 'When forex is open',
      p: [
        'During the week, the activity moves around the world through four sessions: Sydney, Tokyo, London and New York. London and New York are the busiest. The hours when both are open, called the overlap, usually bring the highest volume and the largest moves. Quiet hours, such as late in the New York afternoon, often give slow and choppy price action. Each pair also has its favourite time: yen pairs are active in the Tokyo session, and euro and pound pairs wake up in London.',
      ],
      parts: [
        { img: { src: P + 'forex-sessions.webp', alt: 'Timeline of the Sydney, Tokyo, London and New York forex sessions over 24 hours in UTC, with the London and New York overlap highlighted', caption: 'The four forex sessions in UTC. The overlap of London and New York is usually the most active part of the day.', w: 1600, h: 900 } },
      ],
    },
    {
      h: 'What moves currency prices',
      list: [
        'Interest rates and central banks: higher rates tend to attract money, so they can strengthen a currency. Words from central bank officials can move prices even before a decision.',
        'Economic data: inflation, jobs, growth and trade figures show how healthy an economy is.',
        'News and politics: elections, wars and trade decisions change how investors see a country.',
        'Risk mood: when investors are afraid, they often move to “safe” currencies such as the US dollar, the Swiss franc or the yen.',
      ],
      parts: [
        { callout: { tone: 'warning', title: 'Check the news calendar', text: 'Big releases such as interest-rate decisions and US jobs data can move prices within seconds and widen spreads. Look at the economic calendar before you open a trade. PoiReader has a news calendar for this.' } },
      ],
    },
    {
      h: 'Costs and risks to know about',
      p: [
        'Besides the spread, some brokers charge a commission, and holding a position overnight can cost or earn a small fee called swap. These costs are small on one trade but add up if you trade often. The larger risk is the market itself. Prices can gap over a weekend, and a fast move on news can carry price past your stop loss. Choose a broker that is regulated in a country you trust, and read its terms before you deposit anything.',
      ],
    },
    {
      h: 'How to start the right way',
      list: [
        'Pick one major pair, such as EUR/USD, and watch how it behaves in each session before you trade it.',
        'Open a demo account and trade with virtual money for at least a few weeks.',
        'Learn to read the trend and the key levels with top-down analysis.',
        'Decide your risk before every trade. Many traders risk 1% of the account or less on each position.',
        'Keep a journal of your trades and review it every week.',
      ],
    },
  ],
  takeaways: [
    'Forex means swapping one currency for another, and it trades nearly 24 hours from Monday to Friday.',
    'A pair has a base and a quote currency, and a bid and an ask price with a spread between them.',
    'A pip is the smallest usual price step, and leverage multiplies both profit and loss.',
    'London and New York are the busiest sessions. Check the news calendar before you trade.',
  ],
  related: ['introduction-to-crypto-trading', 'price-action-15-multi-timeframe-analysis', 'money-management-01-what-is-money-management'],
};
