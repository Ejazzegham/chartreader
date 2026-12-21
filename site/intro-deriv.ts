// Lesson 3 of 4: Introduction to Deriv synthetic indices. Own wording, educational only. Pictures are simulated charts in /public/lesson-images/.
import type { Article } from './articles';

const P = '/lesson-images/';

export const INTRO_DERIV: Article = {
  slug: 'introduction-to-deriv-synthetic-indices',
  title: 'Introduction to Deriv and Synthetic Indices: Volatility, Boom and Crash',
  method: 'Deriv', level: 'Beginner', minutes: 6,
  description: 'A beginner guide to Deriv and its synthetic indices: what they are, how Volatility, Boom and Crash indices behave, what the risks are and how to practise on a demo account.',
  cover: { src: P + 'markets-cover.webp', alt: 'Four cards showing the forex, crypto, Deriv and stock index markets with a small price line on each', w: 1600, h: 840 },
  intro: 'Deriv is an online broker. Like other brokers it offers forex, stock indices, commodities and crypto, but many people know it best for its synthetic indices. These look like normal charts, yet they are not real companies, currencies or coins. This third lesson explains what synthetic indices are, how the main families behave and why they need extra care. It is education only, and it does not tell you that these markets are easy to profit from.',
  sections: [
    {
      h: 'What a synthetic index is',
      p: [
        'A synthetic index is a simulated market. A computer program creates the price using a random-number generator, and the broker publishes the result as a live chart. Because no real-world business or economy sits behind the number, there is nothing to report. An interest-rate decision, a company result or a political event cannot move the price.',
        'This gives synthetic indices two features that real markets do not have. First, they run 24 hours a day, 7 days a week, with no holidays. Second, their behaviour is fixed by design. A Volatility 75 Index is built to have a certain average size of move, and a Boom 1000 Index is built to produce spikes at a certain average rate. Deriv states that its prices come from a certified generator, and you can read the details on its own pages.',
      ],
    },
    {
      h: 'The main kinds of synthetic index',
      list: [
        'Volatility indices (for example Volatility 10, 25, 50, 75 and 100): the number is the volatility level, so a higher number means faster and bigger moves. Some have a “1s” version that updates every second instead of every two seconds.',
        'Boom indices: the price drifts slowly down and then jumps up in sudden spikes. The number, such as 500 or 1000, is roughly how many ticks pass between spikes on average.',
        'Crash indices: the mirror image. The price drifts slowly up and then drops in sudden spikes, with the same kind of number.',
        'Step, Jump and Range Break indices: other simulated patterns, such as fixed-size steps, occasional jumps, or ranges that break out.',
      ],
      parts: [
        { img: { src: P + 'deriv-synthetic-indices.webp', alt: 'Three simulated tick charts: a Volatility 75 Index with random moves, a Boom 1000 Index drifting down with upward spikes, and a Crash 1000 Index drifting up with downward spikes', caption: 'Three simulated synthetic-index charts. Volatility indices wander randomly; Boom and Crash drift one way and spike the other.', w: 1600, h: 1000 } },
        { h3: 'Reading Boom and Crash' },
        { p: [
          'On a Boom chart, the slow drift down feels safe for sellers, but one spike can erase many small gains in a single tick. On a Crash chart, the slow climb feels safe for buyers until the sudden drop arrives. The danger is that the quiet stretch builds false confidence. Many beginners who sell Boom or buy Crash with a large size and no stop loss lose their accounts to one spike.',
        ] },
      ],
    },
    {
      h: 'Points to understand first',
      list: [
        'They are random by design. Traders draw support, resistance and patterns on them, but nobody has shown that these give an edge. A pattern may be only chance.',
        'Volume and news methods do not apply. There is no real volume and no economic calendar for a simulated market.',
        'Risk management matters even more. Fast moves combined with high leverage can wipe out a small account in minutes.',
        'Trade types differ. Besides normal CFD trading (for example on MetaTrader 5), Deriv offers products such as multipliers and options with fixed payouts. Read how each one calculates profit and loss before you use it.',
        'Rules depend on where you live. Check that the broker can serve your country, and read its terms and risk warnings.',
      ],
    },
    {
      h: 'How people try to trade them',
      p: [
        'Because there is no news, traders on synthetic indices rely on charts and on the known design of each index. Some count the ticks since the last spike on Boom and Crash. Others watch the short-term trend on a Volatility index and trade small pullbacks. All of these are bets on short-term behaviour of a random process, so the safest way to treat them is as practice material for your discipline, not as a sure source of income.',
        'Size matters more than the idea. The lot size on a synthetic index is not the same as on forex, and the minimum size differs from index to index. Check the contract size and the margin required in the platform before you open a trade, and calculate what a stop loss would cost you.',
      ],
      parts: [
        { callout: { tone: 'tip', title: 'Practise safely', text: 'Deriv offers a free demo account with virtual money. Use it to see how fast these indices move and how a spike feels before you risk anything real.' } },
        { callout: { tone: 'warning', title: 'No one can predict the next spike', text: 'Any seller who says they can predict spikes or sell a “guaranteed” robot for these indices is not telling the truth. A random-number generator has no pattern that can be sold.' } },
      ],
    },
    {
      h: 'A simple starting plan',
      list: [
        'Choose one index, such as Volatility 75 or Boom 1000, and watch it for several days without trading.',
        'Open a demo account and trade the smallest size with a fixed stop loss on every trade.',
        'Write down your risk before each trade and never add to a losing position.',
        'Keep a journal. After 50 demo trades, check whether your results are better than chance.',
      ],
    },
  ],
  takeaways: [
    'Synthetic indices are simulated by a random-number generator, so news does not move them.',
    'Volatility indices move at a set speed. Boom and Crash drift one way and spike the other.',
    'They run 24/7 and can move very fast, so position size and stop losses matter most.',
    'Use the demo account first, and distrust anyone who promises to predict spikes.',
  ],
  related: ['introduction-to-crypto-trading', 'introduction-to-stock-indices', 'money-management-01-what-is-money-management'],
};
