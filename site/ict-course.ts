// ICT A to Z: a 12-lesson course (Inner Circle Trader concepts). Own wording, educational only.
// Pictures are simulated charts and diagrams in /public/lesson-images/ (made for this course).
import type { Article, Img } from './articles';

const P = '/lesson-images/';
const pic = (f: string, alt: string, caption: string, h = 900): Img => ({ src: P + f, alt, caption, w: 1600, h });
const slugs = ['ict-01-what-is-ict', 'ict-02-market-structure', 'ict-03-liquidity', 'ict-04-order-blocks', 'ict-05-fair-value-gaps', 'ict-06-premium-discount-ote', 'ict-07-killzones-sessions', 'ict-08-power-of-3-daily-bias', 'ict-09-market-structure-shift', 'ict-10-entry-model', 'ict-11-risk-management', 'ict-12-journal-and-mistakes'];
const rel = (n: number) => [slugs[(n + 1) % 12], slugs[(n + 11) % 12], 'risk-management-position-sizing'];
const WARN = { tone: 'warning' as const, title: 'Educational only', text: 'These ideas describe how traders read charts. They do not predict the future and cannot promise profit. Practise on a demo account first.' };

export const ICT_COURSE: Article[] = [
  {
    slug: slugs[0], title: 'ICT Lesson 1: What Is ICT and How Price Really Moves', method: 'ICT', level: 'Beginner', minutes: 6,
    cover: pic('ict-cover.webp', 'Simulated candlestick chart showing buy-side liquidity above, sell-side liquidity below, an order block and a fair value gap', 'The whole ICT idea on one chart: price travels between pools of stop orders.'),
    description: 'Start the ICT A to Z course: what Inner Circle Trader means, the core idea of liquidity and imbalance, the tools you will learn and the order to learn them in.',
    intro: 'ICT stands for Inner Circle Trader, the teaching name of Michael J. Huddleston. It is a way of reading charts, not a magic system. This first lesson gives you the map of the whole course so that every later lesson has a place to fit.',
    sections: [
      { h: 'The one big idea', p: ['Markets need orders on both sides. Many traders put stop losses just above obvious highs and just below obvious lows, so large piles of orders collect there. ICT calls them liquidity. The idea is that price is often drawn toward these piles, because that is where big players can find enough orders to trade against.', 'The second idea is imbalance: moments when price moved so fast that one side hardly traded. Price often comes back to revisit these places.'], parts: [{ img: pic('ict-cover.webp', 'ICT overview chart with liquidity lines, order block and fair value gap', 'Liquidity above and below, with an order block and a gap inside the move.') }] },
      { h: 'The tools you will learn', list: ['Market structure: highs, lows and breaks (Lesson 2)', 'Liquidity and sweeps (Lesson 3)', 'Order blocks (Lesson 4)', 'Fair value gaps (Lesson 5)', 'Premium, discount and OTE (Lesson 6)', 'Killzones and sessions (Lesson 7)', 'Power of 3 and daily bias (Lesson 8)', 'Market structure shift (Lesson 9)', 'A complete entry model (Lesson 10)', 'Risk management, journal and mistakes (Lessons 11 and 12)'] },
      { h: 'How to study this course', p: ['Read one lesson, then open a chart and find the idea on at least ten past examples before moving on. Use a demo account. Take screenshots. The goal is to recognise the pattern on a real chart, not to memorise words.'], parts: [{ callout: WARN }] },
    ],
    takeaways: ['ICT is a method of reading price, not a guarantee.', 'Stops collect above highs and below lows; that is liquidity.', 'Fast moves leave imbalances that price may revisit.', 'Learn the tools in order and practise each on a demo account.'],
    related: rel(0),
  },
  {
    slug: slugs[1], title: 'ICT Lesson 2: Market Structure, Highs, Lows and Breaks', method: 'ICT', level: 'Beginner', minutes: 6,
    cover: pic('ict-market-structure.webp', 'Simulated uptrend with labelled higher highs, higher lows and a break of structure', 'An uptrend is a staircase: higher highs and higher lows.'),
    description: 'Learn market structure for ICT: swing highs and lows, higher highs and higher lows, break of structure and how to decide the trend direction.',
    intro: 'Structure is the skeleton of every chart. Before you look for any zone or gap, you must know whether the market is going up, going down or ranging. This lesson teaches you to read that in a minute.',
    sections: [
      { h: 'Swing highs and swing lows', p: ['A swing high is a candle high with a lower high on each side. A swing low is the same upside down. Connect them and you see the shape of the move.'], parts: [{ img: pic('ict-market-structure.webp', 'Labelled higher highs and higher lows on an uptrend', 'Mark every swing point, then read the sequence.') }] },
      { h: 'Uptrend, downtrend and range', list: ['Uptrend: higher highs and higher lows.', 'Downtrend: lower highs and lower lows.', 'Range: price bounces between two levels with no clear sequence.'] },
      { h: 'Break of structure (BOS)', p: ['In an uptrend, a candle that closes above the last swing high is a break of structure. It tells you the trend is still alive. Wicks poking through are weaker than a close beyond the level.'], parts: [{ callout: { tone: 'tip', title: 'Use closes', text: 'Many traders only count a break when a candle body closes beyond the level. Pick one rule and keep it.' } }] },
      { h: 'Start on the higher timeframe', p: ['Read structure on the daily or 4-hour chart first. A lower timeframe move against the higher trend is usually just a pullback.'] },
    ],
    takeaways: ['Structure means the order of swing highs and lows.', 'A close beyond the last swing is a break of structure.', 'Read the higher timeframe first, then zoom in.'],
    related: rel(1),
  },
  {
    slug: slugs[2], title: 'ICT Lesson 3: Liquidity, Equal Highs and Stop Hunts', method: 'ICT', level: 'Beginner', minutes: 6,
    cover: pic('ict-liquidity-sweep.webp', 'Simulated chart where price sweeps above equal highs then reverses sharply', 'A sweep takes the stops above equal highs, then price turns.'),
    description: 'Understand ICT liquidity: buy-side and sell-side liquidity, equal highs and lows, stop hunts and how to read a sweep without guessing.',
    intro: 'Liquidity is the most important word in ICT. It simply means resting orders, mostly stop losses, sitting at places everyone can see. Learning where they are tells you where price may be pulled next.',
    sections: [
      { h: 'Buy-side and sell-side liquidity', p: ['Buy-side liquidity sits above highs, where sellers have stops and breakout buyers have orders. Sell-side liquidity sits below lows. Equal highs or equal lows are the clearest pools, because many traders used the same level.'], parts: [{ img: pic('ict-liquidity-sweep.webp', 'Equal highs swept then price reverses', 'Equal highs are an obvious target.') }] },
      { h: 'What a sweep looks like', p: ['A sweep is a quick push through a level that closes back inside the range. The move takes the stops, and then price often changes direction. It is called a stop hunt by traders, although nobody can prove who is behind a given move.'] },
      { h: 'A sweep is information, not a signal', list: ['It tells you which side was cleared.', 'It does not tell you the direction that follows.', 'Wait for a structure shift (Lesson 9) before acting.'], parts: [{ callout: { tone: 'warning', title: 'Not every break is a sweep', text: 'If price closes beyond the level and stays there, it was a real breakout, not a sweep.' } }] },
    ],
    takeaways: ['Liquidity is resting orders above highs and below lows.', 'Equal highs and lows are the easiest pools to see.', 'A sweep shows what was taken, not what comes next.'],
    related: rel(2),
  },
  {
    slug: slugs[3], title: 'ICT Lesson 4: Order Blocks, Where Big Orders May Sit', method: 'ICT', level: 'Intermediate', minutes: 6,
    cover: pic('ict-order-block.webp', 'Simulated chart with a bullish order block before a strong rally and price returning to it', 'The last down candle before a strong rally is a bullish order block.'),
    description: 'Learn ICT order blocks: how to find bullish and bearish order blocks, what makes one valid, how to trade the return and when to skip it.',
    intro: 'An order block is the last opposite candle before a strong move. The theory is that large orders may have been placed there, so price may react when it comes back.',
    sections: [
      { h: 'Finding an order block', list: ['Bullish: the last down candle before a strong move up.', 'Bearish: the last up candle before a strong move down.', 'The move must be strong and must break structure.'], parts: [{ img: pic('ict-order-block.webp', 'Bullish order block before displacement and the later retest', 'Mark the candle body, then wait.') }] },
      { h: 'What makes one valid', p: ['The best blocks take liquidity first, leave a fair value gap behind and have not been touched since. A block that price has already crossed twice is weak.'] },
      { h: 'How to use it', p: ['Do not enter just because price reached the block. Drop to a lower timeframe, wait for a shift in structure inside the zone, then place the stop beyond the block.'], parts: [{ callout: { tone: 'tip', title: 'Fresh beats old', text: 'The first return to a block is the cleanest. After that the odds fade.' } }] },
    ],
    takeaways: ['An order block is the last opposite candle before displacement.', 'Valid blocks break structure and stay untouched.', 'Wait for confirmation inside the block, never enter blind.'],
    related: rel(3),
  },
  {
    slug: slugs[4], title: 'ICT Lesson 5: Fair Value Gaps and Imbalance', method: 'ICT', level: 'Intermediate', minutes: 5,
    cover: pic('ict-fair-value-gap.webp', 'Three candles forming a fair value gap with the gap shaded and price later returning', 'Candle 1 and candle 3 do not overlap, so the middle space is the gap.'),
    description: 'Learn fair value gaps in ICT: the three-candle pattern, bullish and bearish gaps, how price fills them and how to avoid common mistakes.',
    intro: 'A fair value gap is a footprint of a fast move. It shows a place where price travelled so quickly that trading there was thin. Traders watch for price to come back and test it.',
    sections: [
      { h: 'The three-candle pattern', p: ['Take three candles in a row. If the high of candle 1 is below the low of candle 3, the space between is a bullish gap. For a bearish gap, the low of candle 1 is above the high of candle 3.'], parts: [{ img: pic('ict-fair-value-gap.webp', 'Fair value gap formed by three candles', 'The shaded area is the gap.') }] },
      { h: 'How price behaves around a gap', list: ['It may fill half the gap and continue.', 'It may fill the whole gap and reverse.', 'It may ignore the gap entirely.'] },
      { h: 'Using gaps well', p: ['A gap in the direction of the higher timeframe trend is stronger. Gaps inside a quiet range mean little. Use a gap as your entry zone after a sweep and a structure shift, with the stop beyond the candle that started the move.'], parts: [{ callout: { tone: 'note', title: 'Size matters', text: 'Tiny gaps appear all the time. Focus on gaps created by strong, large candles.' } }] },
    ],
    takeaways: ['A gap is a three-candle space that was not traded.', 'Price often returns to it, but not every time.', 'Gaps with trend, after a sweep, are the best ones.'],
    related: rel(4),
  },
  {
    slug: slugs[5], title: 'ICT Lesson 6: Premium, Discount and the OTE Zone', method: 'ICT', level: 'Intermediate', minutes: 5,
    cover: pic('ict-premium-discount.webp', 'A price range split in half with a premium zone, a discount zone and an optimal trade entry area', 'Buy cheap, sell expensive: the half-way line is equilibrium.'),
    description: 'Learn premium and discount in ICT, how to find equilibrium, what the optimal trade entry (OTE) zone is and how to use it with a Fibonacci tool.',
    intro: 'The idea is simple: do not buy at a high price or sell at a low price. Cutting the range in half helps you see which half you are in.',
    sections: [
      { h: 'Equilibrium, premium and discount', p: ['Take the latest swing low and swing high. The middle is equilibrium. Above it is premium, below it is discount. In an uptrend you prefer to buy in discount; in a downtrend you prefer to sell in premium.'], parts: [{ img: pic('ict-premium-discount.webp', 'Premium and discount zones with the OTE area', 'The blue area is the discount half.') }] },
      { h: 'Optimal trade entry (OTE)', p: ['OTE is the zone between the 62% and 79% retracement of the move. Draw the Fibonacci tool from the swing low to the swing high in an uptrend and look for an order block or gap inside that band.'] },
      { h: 'Checklist', list: ['Trend direction known from structure.', 'Latest swing marked.', 'Entry zone sits in the correct half.', 'Stop is beyond the swing.'] },
    ],
    takeaways: ['Buy in discount, sell in premium, in the direction of the trend.', 'OTE is the 62% to 79% retracement band.', 'Combine OTE with a block or gap for a stronger zone.'],
    related: rel(5),
  },
  {
    slug: slugs[6], title: 'ICT Lesson 7: Killzones and Trading Sessions', method: 'ICT', level: 'Beginner', minutes: 5,
    cover: { src: P + 'ict-killzones.webp', alt: 'Timeline of Asia, London, New York and London close killzones over a 24 hour day', w: 1600, h: 900 },
    description: 'Learn ICT killzones: Asia, London, New York and London close, why time of day matters and how to adjust the hours to your own time zone.',
    intro: 'Price does not move evenly through the day. Most of the movement comes in a few busy windows, which ICT calls killzones. Trading inside them means you meet more volume and cleaner moves.',
    sections: [
      { h: 'The four windows (New York time)', list: ['Asia: 20:00 to 24:00, usually quiet, builds a range.', 'London: 02:00 to 05:00, often sweeps the Asian range.', 'New York: 07:00 to 10:00, the most active period.', 'London close: 10:00 to 12:00, often a pullback or a reversal.'], parts: [{ img: pic('ict-killzones.webp', 'Killzone timeline', 'Convert these hours to your own time zone and write them down.') }] },
      { h: 'Using time with structure', p: ['A sweep of the Asian high during the London window, followed by a shift in structure, is a classic example. The same pattern at 15:00 New York time often just fades.'] },
      { h: 'Be careful with news', p: ['Big news releases create sudden spikes. Many traders stay flat a few minutes before and after them.'], parts: [{ callout: { tone: 'tip', title: 'Set an alarm', text: 'Use a killzone clock or a phone alarm so that you only look for trades in your chosen window.' } }] },
    ],
    takeaways: ['Most movement happens in London and New York windows.', 'Asia often builds the range; London often sweeps it.', 'Convert killzone times to your own time zone.'],
    related: rel(6),
  },
  {
    slug: slugs[7], title: 'ICT Lesson 8: Power of 3 and Daily Bias', method: 'ICT', level: 'Intermediate', minutes: 6,
    cover: pic('ict-power-of-3.webp', 'A day split into accumulation, manipulation and distribution phases', 'Accumulation, manipulation, distribution: the Power of 3.'),
    description: 'Learn the ICT Power of 3 (AMD) model, how to build a daily bias and how to use the previous day high and low as targets.',
    intro: 'Power of 3 describes a common daily rhythm. First price builds a range, then it makes a false move, then it travels in the real direction. Knowing the rhythm stops you from chasing the false move.',
    sections: [
      { h: 'The three phases', list: ['Accumulation: a quiet range, often in the Asian session.', 'Manipulation: a push beyond the range that takes stops.', 'Distribution: the real move in the opposite direction.'], parts: [{ img: pic('ict-power-of-3.webp', 'Accumulation, manipulation and distribution', 'The false move gives the better entry.') }] },
      { h: 'Building a daily bias', p: ['Ask three questions. Which way is the daily structure going? Which liquidity is nearest, the previous day high or low? Is price in premium or discount on the daily range? If the answers agree, you have a bias. If they conflict, stay out.'] },
      { h: 'Targets', p: ['The previous day high or low, the weekly high or low and equal highs or lows are natural targets, because they hold the most resting orders.'], parts: [{ callout: WARN }] },
    ],
    takeaways: ['Power of 3 means build, fake, run.', 'A daily bias needs structure, liquidity and location to agree.', 'Previous highs and lows make natural targets.'],
    related: rel(7),
  },
  {
    slug: slugs[8], title: 'ICT Lesson 9: Market Structure Shift and Displacement', method: 'ICT', level: 'Intermediate', minutes: 5,
    cover: pic('ict-market-structure-shift.webp', 'Downtrend that sweeps lows and then breaks the last lower high with a strong candle', 'A sweep, then a strong break of the last lower high, is a shift.'),
    description: 'Understand ICT market structure shift (MSS) and displacement: how a reversal begins, how to tell it from a weak break and how to wait for it.',
    intro: 'A market structure shift is the first sign that the direction may be changing. It is your confirmation that the sweep from Lesson 3 meant something.',
    sections: [
      { h: 'What a shift looks like', p: ['In a downtrend, price keeps making lower highs. When a candle closes above the last lower high, and it does so with a strong, large candle, that is a shift. The strong candle is called displacement.'], parts: [{ img: pic('ict-market-structure-shift.webp', 'Market structure shift after a sweep of the lows', 'Sweep, then shift, then look for the entry.') }] },
      { h: 'Weak versus strong', list: ['Strong: big body, small wicks, leaves a gap behind.', 'Weak: small candles, overlapping, no gap.', 'Weak shifts often fail and price returns to the old trend.'] },
      { h: 'Do not guess the bottom', p: ['Waiting for the shift costs you a little of the move but removes many false starts. This is the price of confirmation.'], parts: [{ callout: { tone: 'tip', title: 'Timeframe', text: 'Look for the shift on a lower timeframe, such as 5 or 15 minutes, after the higher timeframe gave you the area.' } }] },
    ],
    takeaways: ['A shift is a close beyond the last opposing swing.', 'Displacement means a strong candle that leaves a gap.', 'Wait for confirmation instead of guessing reversals.'],
    related: rel(8),
  },
  {
    slug: slugs[9], title: 'ICT Lesson 10: A Complete ICT Entry Model, Step by Step', method: 'ICT', level: 'Intermediate', minutes: 7,
    cover: pic('ict-entry-model.webp', 'Full setup with liquidity, sweep, structure shift, fair value gap entry, stop and target', 'All the tools together in one trade plan.'),
    description: 'Put the whole ICT course together: a clear step-by-step entry model with liquidity, sweep, shift, fair value gap, stop loss and take profit.',
    intro: 'You now know every tool. This lesson joins them into one repeatable plan you can write on a card and follow the same way every time.',
    sections: [
      { h: 'The seven steps', list: ['1. Read the higher timeframe structure and decide the bias.', '2. Mark the nearest liquidity above and below.', '3. Wait for a killzone.', '4. Wait for a sweep of one side.', '5. Wait for a market structure shift with displacement.', '6. Enter at the fair value gap or order block, in discount for buys or premium for sells.', '7. Put the stop beyond the sweep and target the opposite liquidity.'], parts: [{ img: pic('ict-entry-model.webp', 'Complete entry model', 'Number each step on your own chart as you practise.') }] },
      { h: 'A worked example', p: ['Daily bias is up. During London, price sweeps below the Asian low, then breaks the last lower high with a large candle and leaves a gap. You buy a return to the gap, put the stop under the sweep, and aim at the previous day high. If the distance to the target is three times the distance to the stop, the reward-to-risk is 3 to 1.'] },
      { h: 'When to skip', p: ['If any step is missing, skip the trade. There is always another setup tomorrow.'], parts: [{ callout: WARN }] },
    ],
    takeaways: ['A model is a fixed list of steps, followed in order.', 'Skip the trade when a step is missing.', 'Aim for a reward at least twice the risk.'],
    related: rel(9),
  },
  {
    slug: slugs[10], title: 'ICT Lesson 11: Risk Management for ICT Traders', method: 'ICT', level: 'Beginner', minutes: 6,
    cover: { src: P + 'ict-risk-example.webp', alt: 'Table showing a 1 percent risk calculation and ten trades with a 40 percent win rate still ending in profit', w: 1600, h: 900 },
    description: 'Learn risk management for ICT: how much to risk per trade, position size, reward-to-risk ratio, daily loss limits and why survival comes first.',
    intro: 'The best entry in the world is useless if one bad trade wipes out your account. Risk management is what keeps you in the game long enough to learn.',
    sections: [
      { h: 'Risk a small fixed percentage', p: ['Most professional traders risk 0.5% to 1% of the account on each trade. With a $1,000 account and 1% risk, you lose at most $10 if the stop is hit.'], parts: [{ img: pic('ict-risk-example.webp', 'Position size example and ten-trade result', 'Even with only four wins in ten, three-to-one trades can end in profit.') }] },
      { h: 'Position size', p: ['Position size = amount at risk divided by the stop distance in money per unit. Decide the stop from the chart first, then fit the size to it. Never widen the stop to take a bigger size.'] },
      { h: 'Daily and weekly limits', list: ['Stop for the day after two losses in a row, or after losing 2% of the account.', 'Take no revenge trades.', 'Do not add to a losing position.'], parts: [{ callout: { tone: 'warning', title: 'Most retail traders lose', text: 'Risk only money you can afford to lose and trade on a demo account until your results are steady.' } }] },
    ],
    takeaways: ['Risk 0.5% to 1% of the account per trade.', 'Choose the stop from the chart, then size the trade.', 'Set daily loss limits and obey them.'],
    related: rel(10),
  },
  {
    slug: slugs[11], title: 'ICT Lesson 12: Journal, Backtesting and Common Mistakes', method: 'ICT', level: 'Intermediate', minutes: 6,
    cover: { src: P + 'ict-review-loop.webp', alt: 'Five step loop: plan, execute, record, review and improve', w: 1600, h: 900 },
    description: 'Finish the ICT course with journaling, backtesting and the ten most common mistakes, plus a simple weekly review that improves your trading.',
    intro: 'Reading about a method is not the same as being good at it. The last lesson shows you how to turn knowledge into a skill by testing and recording everything.',
    sections: [
      { h: 'Backtest first', p: ['Pick one setup, such as the entry model from Lesson 10. Scroll back on a chart and mark 50 past examples. Count how many reached the target before the stop. This gives you honest numbers before you risk any money.'], parts: [{ img: pic('ict-review-loop.webp', 'Review loop', 'Plan, execute, record, review, improve.') }] },
      { h: 'Keep a journal', list: ['Screenshot before and after.', 'Reason for entry in one sentence.', 'Result in R (multiples of your risk).', 'Rule you broke, if any.'] },
      { h: 'Common mistakes', list: ['Trading outside killzones.', 'Entering without a structure shift.', 'Moving the stop.', 'Risking too much after a loss.', 'Changing method every week.', 'Marking too many zones on one chart.'], parts: [{ callout: { tone: 'tip', title: 'Weekly review', text: 'Every Sunday, read your journal and change only one rule for the next week.' } }] },
    ],
    takeaways: ['Backtest at least 50 examples of one setup.', 'A journal turns trades into data.', 'Change one rule at a time and review weekly.'],
    related: rel(11),
  },
];
