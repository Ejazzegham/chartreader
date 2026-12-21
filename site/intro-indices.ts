// Lesson 4 of 4: Introduction to stock indices. Own wording, educational only. Pictures are simulated charts and diagrams in /public/lesson-images/.
import type { Article } from './articles';

const P = '/lesson-images/';

export const INTRO_INDICES: Article = {
  slug: 'introduction-to-stock-indices',
  title: 'Introduction to Stock Indices: S&P 500, Nasdaq, Dow Jones and More',
  method: 'Indices', level: 'Beginner', minutes: 6,
  description: 'A beginner guide to stock indices: what an index is, famous examples such as the S&P 500 and Nasdaq 100, how index CFDs are traded, trading hours, gaps and what moves them.',
  cover: { src: P + 'index-chart-sample.webp', alt: 'Simulated daily candlestick chart of a stock index with a gap down at the open marked in orange', w: 1600, h: 900 },
  intro: 'A stock index shows a group of shares as one number. Instead of choosing a single company and hoping it does well, you follow, and can trade, the whole group. News channels quote indices every day because they act as a thermometer for a whole economy. This final lesson in the series explains what an index is, how the best-known ones are built, how traders access them and why their opening hours and gaps need special attention.',
  sections: [
    {
      h: 'What a stock index is',
      p: [
        'Imagine you want to know how the American stock market is doing. You cannot check thousands of companies one by one. An index solves this by selecting a basket of shares and combining their prices into one number. If most of the shares in the basket rise, the index rises, and if most fall, it falls. The number itself, for example 5,000 points, has no meaning on its own. What matters is how it changes, and a rise from 5,000 to 5,050 is a gain of one percent.',
        'Most indices give more weight to bigger companies. In a market-capitalisation index, a company worth ten times as much as another has ten times the influence. This means that a handful of giant companies can pull the whole index up or down, even while many smaller ones go the other way.',
      ],
      parts: [
        { img: { src: P + 'index-basket.webp', alt: 'Bar chart of ten made-up companies and their share of an index, with the top three making up about 42 percent', caption: 'A simplified index with made-up companies. The biggest companies carry the most weight.', w: 1600, h: 900 } },
      ],
    },
    {
      h: 'Well-known indices',
      list: [
        'S&P 500: 500 large companies in the United States. It is the most common measure of the American market.',
        'Nasdaq 100: 100 large companies listed on Nasdaq, with many technology firms. It tends to move more than the S&P 500.',
        'Dow Jones Industrial Average: 30 big American companies. It is old and famous, but it holds only a few companies.',
        'FTSE 100 (United Kingdom), DAX 40 (Germany) and Nikkei 225 (Japan): the main indices of their countries.',
        'KSE-100: the main index of the Pakistan Stock Exchange. Most countries have a similar benchmark of their own.',
      ],
    },
    {
      h: 'How traders access indices',
      p: [
        'You cannot buy an index directly, because it is only a number. Investors can buy a fund that follows it, but many short-term traders use index CFDs from a broker. A CFD follows the price without owning the shares, so you can sell short, and you can use leverage.',
        'Brokers give their own names to these contracts, for example US500, US30, NAS100, GER40 or UK100. The names, the contract size and the minimum trade differ from broker to broker, so check the specification of the instrument in your platform before you trade it. Indices usually have low spreads in the busy hours of their home market and wider spreads at night.',
      ],
    },
    {
      h: 'Trading hours and gaps',
      p: [
        'The price of an index follows a real stock market, and that market has opening hours. For US indices, the main session runs from 9:30 to 16:00 New York time. Many brokers keep index CFDs open for most of the weekday and close them at the weekend, but the cleanest and most liquid moves usually come while the home exchange is open. The first hour after the open is often the fastest and the least predictable.',
        'News does not stop while an exchange is closed. A company report, a central bank statement or a global event can arrive overnight. At the next open the price can start far from where it closed. This jump is called a gap.',
      ],
      parts: [
        { callout: { tone: 'note', title: 'Gaps can jump past your stop', text: 'When price gaps, a stop loss cannot protect you at the price you set. You can be closed at a worse level. Indices are more prone to gaps than markets that trade around the clock, so keep your size small if you hold a position overnight.' } },
      ],
    },
    {
      h: 'What moves stock indices',
      list: [
        'Company earnings: reports from the biggest companies can move the whole index.',
        'Interest rates and inflation: higher rates usually put pressure on share prices, and falling rates often support them.',
        'The economy: jobs, growth and consumer spending show how healthy companies are likely to be.',
        'Global events: wars, trade disputes and crises can push investors out of shares and into safer assets.',
      ],
    },
    {
      h: 'Why beginners like indices, and what to watch',
      p: [
        'Indices are often easier to follow than single shares or small coins. They spread risk over many companies, so one bad company cannot ruin the price. The rules and the reasons behind the moves are well known and widely reported. Their trends are often smoother than on crypto or synthetic indices.',
        'Still, an index can fall for months, and leverage can turn a normal pullback into a large loss. Learn the trend first with top-down analysis, and risk a small, fixed part of your account on every trade.',
      ],
      parts: [
        { list: [
          'Pick one index, such as the S&P 500, and learn its opening hours in your own time zone.',
          'Check the news calendar for earnings and central bank dates before you trade.',
          'Use a demo account first and keep your size small.',
          'Keep a journal of every trade and review it every week.',
        ] },
      ],
    },
  ],
  takeaways: [
    'A stock index combines a basket of shares into one number, and bigger companies carry more weight.',
    'Traders use index CFDs with names such as US500, NAS100 or GER40, which differ by broker.',
    'Prices follow exchange hours, and news that arrives while the exchange is closed can cause a gap.',
    'Interest rates, earnings and the economy move indices. Keep size small and plan the stop.',
  ],
  related: ['introduction-to-deriv-synthetic-indices', 'price-action-15-multi-timeframe-analysis', 'money-management-01-what-is-money-management'],
};
