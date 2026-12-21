// Lesson: Introduction to Trading Markets (forex, crypto, Deriv synthetic indices, stock indices). Own wording, educational only.
// The pictures live in /public/lesson-images/ and are simulated charts and diagrams made for this lesson (no real market data).
import type { Article } from './articles';

const P = '/lesson-images/';

export const INTRO_MARKETS: Article = {
  slug: 'introduction-to-trading-markets',
  title: 'Introduction to Trading Markets: Forex, Crypto, Deriv and Indices',
  method: 'Basics', level: 'Beginner', minutes: 11,
  description: 'A beginner-friendly tour of the four markets most retail traders start with: forex, crypto, Deriv synthetic indices and stock indices. See how each one works, when it trades, what moves it and what to watch out for.',
  cover: { src: P + 'markets-cover.webp', alt: 'Four cards showing the forex, crypto, Deriv and stock index markets with a small price line on each', w: 1600, h: 840 },
  intro: 'Before you learn any strategy, you need to know where you will trade. A market is a place where buyers and sellers meet and agree on a price. Most new traders start in one of four: forex, crypto, Deriv’s synthetic indices or stock indices. All four show prices on a chart, so they look alike, but they work in different ways. They open at different times, move by different amounts and react to different things. This lesson explains each one in plain English, with sample charts, so you can decide where to begin.',
  sections: [
    {
      h: 'How trading works in every market',
      p: [
        'Whatever you trade, there are only two directions. You buy (go long) if you think the price will rise, and you sell (go short) if you think it will fall. Your profit or loss is the difference between the price where you open and the price where you close, multiplied by the size of your trade.',
        'Many retail traders do not buy the real asset. They trade a contract for difference (CFD) or a similar product through a broker, which follows the price without owning the asset. This makes it easy to sell short and to use leverage. Four words appear in every market, so learn them first:',
      ],
      list: [
        'Spread: the small gap between the buy price (ask) and the sell price (bid). It is the basic cost of a trade.',
        'Leverage: borrowed buying power. A small deposit can control a much larger position, and losses grow as fast as gains.',
        'Volatility: how much and how fast the price moves. More movement means more chance and more risk.',
        'Liquidity: how easily you can buy or sell at a fair price without pushing the price yourself.',
      ],
    },
    {
      h: 'The forex market',
      p: [
        'Forex (foreign exchange) is the market where one currency is swapped for another. It is the biggest financial market in the world, with trillions of dollars changing hands every day. There is no single building or exchange. Banks, brokers and companies trade directly through a global network, which is why the market is open around the clock from Monday to Friday.',
      ],
      parts: [
        { h3: 'How a currency pair is quoted' },
        { p: [
          'Currencies always trade in pairs, such as EUR/USD. The first one is the base currency and the second is the quote currency. If EUR/USD is 1.0850, one euro costs 1.0850 US dollars. When you buy EUR/USD you buy euros and sell dollars at the same time.',
          'The smallest usual price step is called a pip. On most pairs a pip is 0.0001, and on pairs with the Japanese yen it is 0.01. You will see three groups of pairs:',
        ] },
        { list: [
          'Majors: the biggest pairs, all with the US dollar, such as EUR/USD, GBP/USD and USD/JPY. They usually have the lowest spreads.',
          'Minors: pairs between two major currencies without the dollar, such as EUR/GBP.',
          'Exotics: a major currency against one from a smaller economy. Spreads are wider and prices can jump.',
        ] },
        { p: ['Many forex brokers also list gold (XAU/USD) and silver next to the currency pairs, so you will often find them on the same platform.'] },
        { img: { src: P + 'forex-pair-quote.webp', alt: 'Diagram of the EUR/USD pair showing the base and quote currency, the bid price 1.08500, the ask price 1.08512 and the 1.2 pip spread between them', caption: 'A forex pair has a base and a quote currency, and two prices at once: bid and ask. The gap between them is the spread.', w: 1600, h: 900 } },
        { h3: 'When forex is open' },
        { p: [
          'Trading starts on Sunday evening and stops on Friday evening (UTC). During the week the action moves around the world through four sessions: Sydney, Tokyo, London and New York. London and New York are the busiest. The hours when both are open, called the overlap, usually have the most volume and the biggest moves. Quiet hours, such as late in the New York afternoon, often bring slow and choppy price action.',
        ] },
        { img: { src: P + 'forex-sessions.webp', alt: 'Timeline of the Sydney, Tokyo, London and New York forex sessions over 24 hours in UTC, with the London and New York overlap highlighted', caption: 'The four forex sessions in UTC. The overlap of London and New York is usually the most active part of the day.', w: 1600, h: 900 } },
        { h3: 'What moves forex' },
        { list: [
          'Interest rates and central banks: higher rates tend to attract money, so they can strengthen a currency.',
          'Economic data: inflation, jobs, growth and trade figures.',
          'News and politics: elections, wars and trade decisions.',
          'Risk mood: when investors are afraid, they often move to “safe” currencies such as the US dollar, the Swiss franc or the yen.',
        ] },
        { img: { src: P + 'forex-chart-sample.webp', alt: 'Simulated EUR/USD one-hour candlestick chart with a pullback to a support line and a bracket showing a move of about 104 pips', caption: 'A simulated forex chart. Price moves are measured in pips; on a major pair a few dozen pips in a day is normal.', w: 1600, h: 900 } },
        { callout: { tone: 'warning', title: 'Check the news calendar', text: 'Big releases such as interest-rate decisions and US jobs data can move prices within seconds and widen spreads. Look at the economic calendar before you open a trade. PoiReader has a news calendar for this.' } },
      ],
    },
    {
      h: 'The crypto market',
      p: [
        'Cryptocurrencies such as Bitcoin and Ethereum are digital assets that run on blockchains instead of being issued by a central bank. They trade on crypto exchanges, and unlike forex and shares the market never closes. It is open 24 hours a day, 7 days a week, including weekends and holidays.',
      ],
      parts: [
        { h3: 'How crypto is traded' },
        { p: [
          'Crypto is usually quoted against another coin or against a stablecoin, for example BTC/USDT. A stablecoin is a token designed to stay close to a currency such as the US dollar, so the price reads almost like dollars.',
          'There are two main ways to trade. In spot trading you buy the coin and own it, so the most you can lose is what you paid. In derivatives trading (futures or CFDs) you follow the price, you can sell short, and you can use leverage. With leverage your position can be liquidated, which means the exchange closes it for you and you lose your margin.',
        ] },
        { img: { src: P + 'crypto-chart-sample.webp', alt: 'Simulated BTC/USDT four-hour candlestick chart over two weeks, with the weekends shaded and a sharp drop marked', caption: 'A simulated crypto chart. The market keeps trading on Saturday and Sunday, and large moves can happen in a few hours.', w: 1600, h: 900 } },
        { h3: 'What moves crypto' },
        { list: [
          'Adoption and news: decisions by companies or governments, new products and big exchange listings.',
          'Rules and regulation: a ban or an approval can move the whole market.',
          'Sentiment and hype: social media and the fear of missing out can cause fast rallies and sharp crashes.',
          'Supply and liquidity: smaller coins have fewer buyers and sellers, so their price can jump or collapse on little volume.',
          'Bitcoin: most coins tend to follow Bitcoin’s direction, so it is a good first chart to check.',
        ] },
        { callout: { tone: 'warning', title: 'Crypto has extra risks', text: 'Prices can fall by double-digit percentages in a single day. Exchanges can be hacked or fail, and scams are common. Use only well-known exchanges, turn on two-factor login, and never share your password or recovery phrase with anyone.' } },
      ],
    },
    {
      h: 'Deriv and synthetic indices',
      p: [
        'Deriv is an online broker. Like other brokers it offers forex, stock indices, commodities and crypto, and it is well known for synthetic indices. These are not real companies or currencies. They are simulated markets, and a computer program creates the price with a random-number generator. Because no real-world news sits behind them, they run 24 hours a day, 7 days a week, and an interest-rate decision or a company report cannot move them.',
      ],
      parts: [
        { h3: 'The main kinds of synthetic index' },
        { list: [
          'Volatility indices (for example Volatility 10, 25, 50, 75 and 100): the number is the volatility level, so a higher number means faster and bigger moves. Some have a “1s” version that updates every second.',
          'Boom and Crash indices: Boom drifts slowly down and then jumps up in sudden spikes. Crash drifts slowly up and then drops in sudden spikes. The number, such as 500 or 1000, is roughly how many ticks pass between spikes on average.',
          'Step, Jump and Range Break indices: other simulated patterns, such as fixed-size steps, occasional jumps or ranges that break out.',
        ] },
        { img: { src: P + 'deriv-synthetic-indices.webp', alt: 'Three simulated tick charts: a Volatility 75 Index with random moves, a Boom 1000 Index drifting down with upward spikes, and a Crash 1000 Index drifting up with downward spikes', caption: 'Three simulated synthetic-index charts. Volatility indices wander randomly; Boom and Crash drift one way and spike the other.', w: 1600, h: 1000 } },
        { h3: 'Understand these points first' },
        { list: [
          'They are random by design. Traders draw support, resistance and patterns on them, but nobody has shown that these give an edge. A pattern may just be chance.',
          'Risk management matters even more. Fast moves combined with high leverage can wipe out a small account in minutes.',
          'Trade types differ. Besides normal CFD trading (for example on MetaTrader 5), Deriv offers products such as multipliers and options with fixed payouts. Read how each one calculates profit and loss before you use it.',
          'Rules depend on where you live. Check that the broker can serve your country, and read its terms and risk warnings.',
        ] },
        { callout: { tone: 'tip', title: 'Practise safely', text: 'Deriv offers a free demo account with virtual money. Use it to see how fast these indices move before you risk anything real.' } },
      ],
    },
    {
      h: 'Stock indices',
      p: [
        'A stock index shows a group of shares as one number. Instead of picking a single company, you trade the whole basket. Well-known examples are the S&P 500 (500 large US companies), the Nasdaq 100 (100 large companies listed on Nasdaq, many in technology), the Dow Jones (30 big US companies), the FTSE 100 (UK), the DAX 40 (Germany) and the Nikkei 225 (Japan). Most countries have their own, such as the KSE-100 for the Pakistan Stock Exchange.',
      ],
      parts: [
        { img: { src: P + 'index-basket.webp', alt: 'Bar chart of ten made-up companies and their share of an index, with the top three making up about 42 percent', caption: 'A simplified index with made-up companies. The biggest companies carry the most weight.', w: 1600, h: 900 } },
        { p: ['Many indices give more weight to bigger companies. If a few very large companies fall, the whole index can fall even while many smaller companies rise.'] },
        { h3: 'How indices are traded' },
        { p: [
          'Brokers offer index CFDs under their own names, for example US500, US30, NAS100, GER40 or UK100. The names differ from broker to broker. The price follows the real stock market, which has its own opening hours. Many brokers keep index CFDs open for most of the weekday and close them at the weekend, but the cleanest moves usually come while the home exchange is open, for example 9:30 to 16:00 New York time for US indices.',
        ] },
        { img: { src: P + 'index-chart-sample.webp', alt: 'Simulated daily candlestick chart of a stock index with a gap down at the open marked in orange', caption: 'A simulated index chart. When news arrives while the exchange is closed, the next day can open with a gap.', w: 1600, h: 900 } },
        { h3: 'What moves indices' },
        { list: [
          'Company earnings: reports from the biggest companies can move the whole index.',
          'Interest rates and inflation: higher rates usually put pressure on share prices.',
          'The economy: jobs, growth and consumer spending.',
          'Global events: wars, trade disputes and crises.',
        ] },
        { callout: { tone: 'note', title: 'Gaps', text: 'News keeps arriving while an exchange is closed. At the next open the price can jump past your stop loss, and you can be closed at a worse price than you set. This is called a gap, and indices are more prone to it than markets that trade around the clock.' } },
      ],
    },
    {
      h: 'The four markets side by side',
      p: ['None of these markets is better than the others. They suit different traders, different schedules and different levels of risk. Use this table as a quick guide, and remember that details vary by broker and by country.'],
      parts: [
        { img: { src: P + 'markets-comparison.webp', alt: 'Comparison table of forex, crypto, Deriv synthetic indices and stock indices by opening hours, typical moves, what moves the price and main risk', caption: 'A quick comparison of the four markets.', w: 1600, h: 980 } },
      ],
    },
    {
      h: 'How to choose where to start',
      p: [
        'Many beginners find a major forex pair or a stock index easier to begin with, because the moves are slower and the rules are better known. Crypto and synthetic indices move faster, so they need smaller trade sizes and more discipline. Whatever you choose, follow the same steps:',
      ],
      list: [
        'Pick one market and one or two instruments, such as EUR/USD or Bitcoin. Learn how they behave before you add more.',
        'Open a demo account and trade with virtual money for at least a few weeks.',
        'Learn to read the trend and the key levels with top-down analysis.',
        'Decide your risk before every trade. Many traders risk 1% of the account or less on each position.',
        'Keep a journal of every trade and review it every week.',
      ],
    },
    {
      h: 'Common beginner mistakes',
      list: [
        'Trading too large because leverage makes it possible.',
        'Trading every market at once instead of learning one.',
        'Skipping the demo account.',
        'Chasing a move after it has already happened.',
        'Ignoring trading hours and the news calendar.',
        'Believing a signal seller or a course that promises guaranteed profit. Nobody can promise this.',
      ],
    },
  ],
  takeaways: [
    'Forex trades nearly 24 hours from Monday to Friday and reacts to interest rates and economic news.',
    'Crypto never closes and moves fast, with extra risks from exchanges and scams.',
    'Deriv synthetic indices are simulated by a random-number generator, so news does not move them.',
    'Stock indices follow exchange hours and can gap at the open.',
    'Pick one market, practise on a demo account and decide your risk before every trade.',
  ],
  related: ['price-action-15-multi-timeframe-analysis', 'price-action-13-candlestick-anatomy', 'money-management-01-what-is-money-management'],
};
