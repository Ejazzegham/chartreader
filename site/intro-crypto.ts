// Lesson 2 of 4: Introduction to Crypto. Own wording, educational only. Pictures are simulated charts and diagrams in /public/lesson-images/.
import type { Article } from './articles';

const P = '/lesson-images/';

export const INTRO_CRYPTO: Article = {
  slug: 'introduction-to-crypto-trading',
  title: 'Introduction to Crypto Trading: Coins, Exchanges and Risk',
  method: 'Crypto', level: 'Beginner', minutes: 6,
  description: 'A beginner guide to crypto trading: what coins and stablecoins are, how spot and futures trading differ, why the market never closes and how to stay safe on exchanges.',
  cover: { src: P + 'crypto-chart-sample.webp', alt: 'Simulated BTC/USDT four-hour candlestick chart over two weeks, with the weekends shaded and a sharp drop marked', w: 1600, h: 900 },
  intro: 'Cryptocurrencies such as Bitcoin and Ethereum are digital assets that run on blockchains instead of being issued by a central bank. Since Bitcoin appeared in 2009, thousands of other coins have been created, and a large trading market has grown around them. Crypto attracts beginners because the market is open all the time and the moves can be large. Those same moves are also the reason it is risky. This second lesson explains how crypto trading works, in plain English, before you learn any strategy.',
  sections: [
    {
      h: 'What crypto is, in simple words',
      p: [
        'A blockchain is a shared record of transactions that thousands of computers keep and check together, so that no single company controls it. A coin is a digital unit that lives on such a record. Bitcoin was the first and is still the largest. Ethereum added the ability to run small programs on the chain, and many newer coins and tokens are built on it.',
        'Unlike a currency, most coins have no central bank behind them and no company profits to measure. Their price is set only by supply and demand, which means that belief, news and mood can matter as much as technology. That is why the price can double in a few weeks and fall by half just as fast.',
      ],
    },
    {
      h: 'Where and how crypto is traded',
      p: [
        'Crypto trades on exchanges, which are websites and apps where buyers and sellers meet. Coins are usually quoted against another coin or against a stablecoin, for example BTC/USDT. A stablecoin is a token designed to stay close to a currency such as the US dollar, so a price in USDT reads almost like a price in dollars.',
        'There are two main ways to trade, and the difference is important:',
      ],
      list: [
        'Spot trading: you buy the coin and own it. The most you can lose is the money you paid, although the coin can fall close to zero.',
        'Derivatives (futures, perpetual contracts or CFDs): you follow the price without owning the coin. You can sell short, and you can use leverage.',
      ],
      parts: [
        { p: ['With leverage, a position can be liquidated. This means the exchange closes it automatically when your loss eats up your margin, and you lose that margin. Because crypto can move 10% in a day, a high leverage setting can lead to liquidation within minutes. Beginners are safer with spot trading or very low leverage.'] },
      ],
    },
    {
      h: 'A market that never closes',
      p: [
        'Crypto trades 24 hours a day, 7 days a week, including weekends and public holidays. There is no opening bell and no closing price, so a “daily” candle simply uses a fixed time, usually midnight UTC. The market is never closed, but it is not equally active all day. Volume is usually higher when the United States and Europe are awake, and weekends are often quieter, with thinner liquidity that can still produce sudden moves.',
        'The fact that the market never stops has a personal side. You cannot watch it all the time, and sleeping with a big open position is a real risk. Use a stop loss, and decide how much you can lose before you open the trade.',
      ],
    },
    {
      h: 'What moves crypto prices',
      list: [
        'Adoption and news: decisions by companies or governments, new products and large exchange listings.',
        'Rules and regulation: a ban or an approval can move the whole market.',
        'Sentiment and hype: social media and the fear of missing out can cause fast rallies and sharp crashes.',
        'Supply and liquidity: smaller coins have fewer buyers and sellers, so their price can jump or collapse on little volume.',
        'Bitcoin itself: most coins tend to follow Bitcoin’s direction, so it is a good first chart to check before you trade any other coin.',
      ],
      parts: [
        { img: { src: P + 'markets-comparison.webp', alt: 'Comparison table of forex, crypto, Deriv synthetic indices and stock indices by opening hours, typical moves, what moves the price and main risk', caption: 'A quick comparison of the four markets in this series. Crypto is the one that never closes.', w: 1600, h: 980 } },
      ],
    },
    {
      h: 'Staying safe',
      p: [
        'Crypto has risks that forex and stock indices do not. Exchanges can be hacked or can fail, and scams are common: fake giveaways, copied websites, “guaranteed return” groups and messages from strangers who offer help. Nobody serious will ask for your password or your recovery phrase, and you should never share them.',
      ],
      parts: [
        { callout: { tone: 'warning', title: 'Crypto has extra risks', text: 'Prices can fall by double-digit percentages in a single day. Use only well-known exchanges, turn on two-factor login, and never share your password or recovery phrase with anyone. Do not trade with money you cannot afford to lose.' } },
        { list: [
          'Start with large, well-known coins such as Bitcoin and Ethereum before you look at small ones.',
          'Open a demo or paper account, or trade with a very small amount at first.',
          'Use a stop loss and keep your position small, especially with leverage.',
          'Keep a journal of your trades and review it every week.',
        ] },
      ],
    },
  ],
  takeaways: [
    'Crypto is a digital asset traded on exchanges, usually in pairs such as BTC/USDT.',
    'Spot trading means owning the coin. Leverage and futures can lead to liquidation.',
    'The market never closes, so a stop loss matters even more.',
    'Hype, news and Bitcoin’s direction move prices. Scams and exchange problems are real risks.',
  ],
  related: ['introduction-to-forex-trading', 'introduction-to-deriv-synthetic-indices', 'money-management-01-what-is-money-management'],
};
