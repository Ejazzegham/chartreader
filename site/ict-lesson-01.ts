// ICT Lesson 1, the deep version. Own wording, educational only. All numbers in the worked example are invented (simulated chart).
// Translations of this lesson live in ict-01-ur.ts, ict-01-hi.ts, ict-01-nl.ts, ict-01-ar.ts and ict-01-es.ts and must keep the same shape:
// the website swaps text by matching the exact English string, so if you change a sentence here, change it in the five files too
// (run `node scripts/check-ict-tx.js` to find what no longer matches).
import type { Article } from './articles';
import { pic, cover, slugs, rel, WARN } from './ict-shared';

export const ICT_01: Article = {
  slug: slugs[0], title: 'ICT Lesson 1: What Is ICT and How Price Really Moves', method: 'ICT', level: 'Beginner', minutes: 12,
  cover: cover('ict-01-overview', 'Simulated candlestick chart with numbered sell-side liquidity, order block, fair value gap and buy-side liquidity'),
  description: 'Start the ICT A to Z course: what Inner Circle Trader means, the core ideas of liquidity and imbalance, the five questions of every setup and how to study.',
  intro: 'ICT stands for Inner Circle Trader. It is the teaching name of Michael J. Huddleston, whose way of reading price charts is now studied by many retail traders around the world. This first lesson is the map of the whole course. You will learn what ICT is and what it is not, why price is often pulled toward certain places, the two big ideas behind everything (liquidity and imbalance), the five questions you ask before every trade, and one complete worked example with numbers. Read it slowly, because every later lesson builds on these pages.',
  sections: [
    {
      h: 'What ICT is',
      p: [
        'ICT is a discretionary price-action method. Discretionary means you decide by reading the chart yourself, not by following an indicator that prints buy and sell arrows. You look at highs and lows, candles, the time of day and the places where other traders have probably left their orders.',
        'ICT is closely related to Smart Money Concepts (SMC), and many of the words overlap. Do not worry about the labels. Different teachers use different names for the same idea, and the names matter much less than the logic behind them. If you understand why a pattern should matter, you can recognise it under any name.',
        'ICT is also a language for describing charts, not a trading system with fixed rules. Two careful traders can mark the same chart in different ways. So the habit this course builds is not “find the pattern”. It is “ask the same questions, in the same order, every time”.',
      ],
    },
    {
      h: 'How a market matches orders',
      p: [
        'To understand ICT you need one simple fact. Every buy needs a sell on the other side at the same price. When you click buy, someone else is selling to you. When you click sell, someone is buying from you. Price moves when one side runs out of orders at the current level, so the next trade happens at a better price for the other side.',
        'For a small trader this hardly matters, because a few lots are filled at once. For a bank or a fund that wants to buy a very large amount it matters a lot. If it sends everything in one go, there are not enough sellers at the current price. Its own buying pushes the price up, and every part of the order is filled at a worse price than the one before. So large traders look for moments and places where many sellers are available. That is the starting point of the whole ICT model.',
        'Keep in mind that this is a model of behaviour. Nobody outside the market can see who is behind a given candle. We use the model because it gives sensible places to look on a chart, not because it is proven for any single trade.',
      ],
    },
    {
      h: 'Big idea one: liquidity',
      p: [
        'Think about where ordinary traders put their orders. A trader who bought near a swing low usually places the stop loss just below that low. A trader who sold near a swing high places the stop just above it. A breakout trader puts a buy order just above a resistance level and a sell order just below a support level.',
        'A stop loss is simply an order that fires when price reaches it. The stop of a buyer is a sell order, and the stop of a seller is a buy order. So just above an obvious high there is a pile of buy orders, and just below an obvious low there is a pile of sell orders. ICT calls these piles liquidity, and it separates them into two kinds.',
      ],
      list: [
        'Buy-side liquidity: buy orders resting above old highs and equal highs. They are the stops of sellers plus the entries of breakout buyers.',
        'Sell-side liquidity: sell orders resting below old lows and equal lows. They are the stops of buyers plus the entries of breakout sellers.',
      ],
      parts: [
        { p: ['A large trader who wants to sell a big position needs buyers, and the pile of buy orders above an old high is exactly that. So price is often pulled up through the high, the orders are filled, and then price turns and falls. This move is called a liquidity sweep. The sign of a sweep is that price breaks the high or low but cannot stay there. It closes back inside the old range.'] },
        { img: pic('ict-01-overview', 'Chart showing liquidity, order block and fair value gap in sequence', 'Read it left to right: sweep the low, rally with a gap, head for the next pool of stops.') },
        { callout: { tone: 'tip', title: 'Sweep or breakout?', text: 'In a breakout price goes through a level and stays there. In a sweep it goes through, collects the orders and comes back within a few candles. At the moment price crosses the level you cannot know which one it is. You only know afterwards, which is why ICT waits for confirmation (Lessons 3 and 9).' } },
      ],
    },
    {
      h: 'Big idea two: imbalance',
      p: [
        'Sometimes price moves so fast in one direction that the other side hardly trades at all. The chart is left with a thin area where few orders were matched. ICT calls this an imbalance. Its simplest form is the fair value gap, the space between candle one and candle three of a fast three-candle move (Lesson 5).',
        'The idea is that price often comes back to trade in that thin area before it continues. That gives you a place to plan an entry with a clear stop. Order blocks (Lesson 4) are a related footprint: the last opposite candle before a strong move, where large orders may have been placed.',
        'A short way to remember both ideas: liquidity tells you where price may go, and imbalance tells you where price may come back to. Together they give you a target and an entry.',
      ],
    },
    {
      h: 'One move from start to finish',
      p: [
        'Here is one simulated example on a one-hour EUR/USD chart. The numbers are invented to show the sequence. They are not a real trade.',
      ],
      list: [
        'Bias: the daily chart has been making higher highs and higher lows, so you look for buys only.',
        'Liquidity: during the Asian session price makes two equal lows near 1.0840. Sell stops sit just below them.',
        'Time: at the London open price drops to 1.0829, which is 11 pips under the equal lows, and then closes back above 1.0840 within two candles. This is the sweep.',
        'Shift: a strong candle then closes above the last lower high at 1.0851. Structure has turned up.',
        'Imbalance: that candle leaves a fair value gap from 1.0846 to 1.0852, because the high of candle one is 1.0846 and the low of candle three is 1.0852.',
        'Entry: price pulls back and you buy at 1.0848, inside the gap.',
        'Stop: 1.0826, three pips below the sweep low. The risk is 22 pips.',
        'Target: 1.0904, the previous day’s high, 56 pips away. The reward is about 2.5 times the risk.',
      ],
      parts: [
        { p: ['Notice what the stop does. If price falls back under the sweep low, the idea was wrong and you accept a small loss. You do not move the stop away and hope for a recovery.', 'Now size the trade. Say the account is 5,000 dollars and you risk 1 percent, so the most you can lose is 50 dollars. With a 22 pip stop that is about 2.27 dollars per pip, or roughly 0.23 of a standard lot, because one pip on a standard lot is about 10 dollars. Lesson 11 covers position size in full.'] },
        { h3: 'What if it fails?', p: ['The same picture can fail. Price may come back, fill your order and then fall through the stop. With a reward of 2.5 times the risk, a trader who wins 4 trades out of 10 gains 10 units on the winners and loses 6 on the losers, a net of plus 4. That is before costs, and it assumes every winner really reaches the full target, which real trading often does not allow. This is why risk is a whole lesson and not an afterthought.'] },
        { callout: { tone: 'note', title: 'Five tools, one picture', text: 'This setup used bias, liquidity, time, shift and imbalance together. Remove one and the picture is weaker. With no sweep there is no reason to expect a turn. With no shift you may be buying into a falling market. With no gap you have no clear entry. Later lessons teach each tool on its own.' } },
      ],
    },
    {
      h: 'The five questions',
      p: ['Every lesson in this course adds one tool, and the tools join into five questions. Ask them in order and skip the trade if any answer is unclear.'],
      list: [
        'Bias: which way is the higher timeframe going? Look at the daily or four-hour chart first and trade only in that direction at the start.',
        'Liquidity: where are the stops above and below price? Mark the obvious highs and lows, and the equal ones.',
        'Time: are we inside a killzone, a busy window of the day? The London and New York openings produce most of the movement (Lesson 7).',
        'Shift: after a sweep, did structure break in the other direction? This is your confirmation (Lessons 2 and 9).',
        'Entry: is there a gap or block to enter, with a clear stop and a target at least twice the risk? (Lessons 4, 5, 6 and 10).',
      ],
      parts: [
        { img: pic('ict-01-map', 'Five step map of an ICT trade: bias, liquidity, time, shift, entry', 'The five questions. One “no” means no trade.') },
        { p: ['A single clear “no” means no trade. Staying out is a decision too, and for a beginner most days contain no good setup.'] },
      ],
    },
    {
      h: 'Your map of the 12 lessons',
      list: [
        'Lesson 1: what ICT is, liquidity, imbalance and the five questions.',
        'Lesson 2: market structure, reading the trend from highs and lows.',
        'Lesson 3: liquidity in detail, equal highs and lows and stop hunts.',
        'Lesson 4: order blocks, where large orders may sit.',
        'Lesson 5: fair value gaps and how price reacts when it returns.',
        'Lesson 6: premium, discount and the optimal trade entry zone.',
        'Lesson 7: killzones and sessions, when to look and when to stay out.',
        'Lesson 8: the power of three and the daily bias.',
        'Lesson 9: market structure shift, the confirmation step.',
        'Lesson 10: putting it together into one entry model.',
        'Lesson 11: risk management and position size.',
        'Lesson 12: the journal, and the mistakes that cost the most.',
      ],
    },
    {
      h: 'Words you will meet',
      list: [
        'Swing high and swing low: a turning point where price made a high or a low and then moved away.',
        'Liquidity: resting orders, mostly stop losses and breakout orders, above highs and below lows.',
        'Sweep: a quick move through a high or low that takes the orders and then returns.',
        'Imbalance: a fast move that leaves a thin area where few orders were matched.',
        'Fair value gap: the gap between candle one and candle three of a fast three-candle move.',
        'Order block: the last opposite candle before a strong move.',
        'Killzone: a window of the day when the market is usually busy.',
        'Market structure shift: a break of structure after a sweep that shows the direction may have changed.',
        'Premium and discount: the upper and lower half of a price range.',
        'Pip: the smallest usual price step in forex. For EUR/USD it is 0.0001.',
      ],
    },
    {
      h: 'What ICT is not',
      p: [
        'ICT is not a guaranteed system and it is not a shortcut to profit. Two traders can mark the same chart differently, and a perfect-looking setup can still lose. The method gives you a structured way to find trades and, more importantly, to decide when to stay out.',
        'Be careful with social media examples. People show their winners and rarely their losers. Judge the method only on your own records.',
        'PoiReader’s own back-test audit of its ICT and SMC rules, on real forex and crypto data, did not confirm an edge that beats trading costs. Treat ICT as a way to organise your thinking and build discipline, and let your own demo account records show whether it works for you.',
      ],
    },
    {
      h: 'Common beginner mistakes',
      list: [
        'Marking every high and low as liquidity until the chart is full of lines. Only the obvious ones matter.',
        'Trading the sweep at once, without waiting for the shift.',
        'Entering in the middle of nowhere because “a gap exists”. A gap needs a reason and a stop.',
        'Using a tiny stop with a huge position size.',
        'Learning many new words and never testing them on charts.',
        'Copying screenshots of winners from social media.',
        'Ignoring the time of day and trading in quiet hours.',
      ],
    },
    {
      h: 'How to study this course',
      list: [
        'Read one lesson at a time and do not rush. One lesson every two or three days is a good pace.',
        'After each lesson, find the idea on at least ten past examples on a real chart, including examples that failed.',
        'Take a screenshot of each example and write one sentence: what you saw and what happened next.',
        'Keep a notebook of the new words in your own language and in your own sentences.',
        'Use a demo account until your results are steady over at least 50 trades.',
      ],
      parts: [{ callout: WARN }],
    },
    {
      h: 'Practice exercise',
      p: ['Open a one-hour chart of any forex pair in PoiReader and do these five tasks. Do not worry if some are hard now. You will repeat this exercise with better tools after every lesson.'],
      list: [
        'Mark the last three swing highs and the last three swing lows.',
        'Mark any two highs or lows that sit at almost the same price.',
        'Find one place where price swept a high or low and came back inside.',
        'Find one fast move that left a gap between candle one and candle three.',
        'Write the five questions and answer them for the most recent move on the chart.',
      ],
    },
    {
      h: 'Quick check',
      p: ['Try to answer each question in your own words before you read the answer.'],
      list: [
        'What is liquidity in ICT? Resting orders, mostly stop losses and breakout orders, above highs and below lows.',
        'How is a sweep different from a breakout? In a sweep price takes the orders and comes back inside the range. In a breakout it stays beyond the level.',
        'What is a fair value gap? A thin area between candle one and candle three of a fast move, where few orders were matched.',
        'Which of the five questions comes first? Bias, the direction of the higher timeframe.',
        'What do you do when one answer is unclear? Skip the trade.',
      ],
    },
  ],
  takeaways: [
    'ICT is a way of reading price, not a guarantee of profit.',
    'Stops collect above highs and below lows. That is liquidity, and price is often pulled toward it.',
    'Fast moves leave gaps and blocks that price may revisit. That is imbalance.',
    'A sweep takes the orders and returns. A breakout stays. Wait for confirmation before you decide which one you are seeing.',
    'Ask the five questions in order, and skip the trade if one answer is unclear.',
    'Decide the stop and the position size before you enter, and test everything on a demo account first.',
  ],
  related: rel(0),
};
