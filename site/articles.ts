// Learning articles: one per trading method in PoiReader. Own wording, educational only.
// To add an article: add one object to ARTICLES. The page, the Learning list, the sitemap and the related links update by themselves.
import { INTRO_FOREX } from './intro-forex';
import { INTRO_CRYPTO } from './intro-crypto';
import { INTRO_DERIV } from './intro-deriv';
import { INTRO_INDICES } from './intro-indices';
import { ICT_COURSE } from './ict-course';
import { SMC_COURSE, SMC_FIRST_SLUG } from './smc-course';
import { PA_COURSE } from './pa-course';

// A lesson can also hold pictures, small headings and callouts: put them in `parts`, they are drawn in order after the section's own text.
export type Img = { src: string; alt: string; caption: string; w: number; h: number };
export type Part = { h3?: string; p?: string[]; list?: string[]; img?: Img; callout?: { tone: 'tip' | 'warning' | 'note'; title: string; text: string } };
export type Section = { h: string; p?: string[]; list?: string[]; parts?: Part[] };
export type Article = {
  slug: string; title: string; method: string; level: 'Beginner' | 'Intermediate'; minutes: number; cover?: { src: string; alt: string; w: number; h: number };
  description: string; intro: string; sections: Section[]; takeaways: string[]; related: string[];
};

export const LEARN_DISCLAIMER = 'Educational content only. This is not financial advice and it cannot promise profit. Trading carries a high risk of loss, and most retail traders lose money. Practise on a demo account first and never risk money you cannot afford to lose.';

export const ARTICLES: Article[] = [
  INTRO_FOREX, // lessons 1-4: introduction to the four markets, start here
  INTRO_CRYPTO,
  INTRO_DERIV,
  INTRO_INDICES,
  ...ICT_COURSE, // ICT A to Z: 12 lessons, each with its own page
  ...PA_COURSE, // Price Action: 12 lessons, one pattern per lesson, 700+ words each
  ...SMC_COURSE, // SMC A to Z: 18 lessons + glossary (text comes from src/smcGuide*.ts, the same course as in the app)
  {
    slug: 'ict-trading-concepts', title: 'ICT Trading Concepts: Liquidity, Order Blocks and Fair Value Gaps', method: 'ICT', level: 'Intermediate', minutes: 7,
    description: 'A plain-English guide to ICT (Inner Circle Trader) concepts: liquidity sweeps, order blocks, fair value gaps, killzones and a simple step-by-step routine.',
    intro: 'ICT stands for Inner Circle Trader, the teaching brand of Michael J. Huddleston. It is a discretionary price-action method closely related to Smart Money Concepts. Its main idea is that price keeps doing two things: it moves toward pools of resting orders (liquidity) and it returns to areas where it moved too fast (inefficiencies).',
    sections: [
      { h: 'Liquidity: where the stop orders sit', p: ['Many traders place their stop losses just above an obvious high or just below an obvious low. Those clusters of stops are called liquidity. ICT teaches that price is often pulled to these levels before it reverses, because the orders there give larger participants someone to trade against.', 'A liquidity sweep is when price pokes through such a high or low, triggers the stops, and then closes back inside the range. It is not a signal on its own, but it tells you which side of the market has just been cleared.'] },
      { h: 'Order blocks', p: ['An order block is the last opposite candle before a strong move. The last down candle before a sharp rally is a bullish order block, and the last up candle before a sharp drop is a bearish one. The idea is that price may react when it returns to that zone.', 'Not every candle that fits this description matters. The ones worth marking are those that came before a clear break of structure and that left a gap behind them.'] },
      { h: 'Fair value gaps', p: ['A fair value gap (FVG) is a three-candle pattern in which the first candle and the third candle do not overlap, leaving a space that the middle candle jumped across. Price often comes back to fill part of this space. Traders watch the gap as a possible entry zone when it points in the direction of the higher-timeframe trend.'] },
      { h: 'Killzones: when to look', p: ['ICT pays attention to the time of day. The London open and the New York open are the busiest parts of the forex day, so the "killzones" around them are where many traders expect the largest moves and the clearest sweeps. Outside these times, many setups are slower and less reliable.'] },
      { h: 'A simple routine', list: ['Read the higher-timeframe bias: is the market making higher highs or lower lows?', 'Mark the nearest liquidity above and below price.', 'Wait for a sweep of one side, ideally inside a killzone.', 'Look for a break of structure back in the direction of the bias.', 'Enter from an order block or fair value gap, with the stop beyond the sweep.', 'Plan the take profit levels before you enter, and skip the trade if the risk-to-reward is poor.'] },
      { h: 'Limits to remember', p: ['ICT is interpretive: two traders can mark the same chart differently. A concept is only useful if you write down exact rules, risk a small amount on each trade and review many trades before you trust it.'] },
    ],
    takeaways: ['Liquidity is where stop orders cluster, usually above highs and below lows.', 'A sweep tells you what has been cleared, not what will happen next.', 'Order blocks and fair value gaps are zones to watch, never guarantees.', 'Trade with the higher-timeframe bias and plan the risk first.'],
    related: ['smart-money-concepts-smc', 'top-down-analysis', 'risk-management-position-sizing'],
  },
  {
    slug: 'smart-money-concepts-smc', title: 'Smart Money Concepts (SMC): Structure, Zones and Entries', method: 'SMC', level: 'Intermediate', minutes: 6,
    description: 'Learn Smart Money Concepts: market structure, break of structure, change of character, supply and demand zones and how to plan an entry.',
    intro: 'Smart Money Concepts (SMC) is a way of reading a chart by looking at structure and at the zones where large orders may have been placed. It shares ideas with ICT, but it is usually taught as a cleaner checklist: find the structure, find the zone, wait for confirmation.',
    sections: [
      { h: 'Market structure', p: ['An uptrend is a series of higher highs and higher lows. A downtrend is a series of lower highs and lower lows. Structure is the skeleton of the chart, and every SMC decision starts from it.'] },
      { h: 'Break of structure and change of character', p: ['A break of structure (BOS) happens when price closes beyond the last swing high in an uptrend, or the last swing low in a downtrend. It confirms that the trend is continuing.', 'A change of character (CHoCH) is the first break in the opposite direction, for example the first lower low after a run of higher lows. It is an early warning that the trend may be changing, and it needs more confirmation than a BOS.'] },
      { h: 'Supply and demand zones', p: ['A demand zone is an area where price rose sharply, because buyers were stronger there. A supply zone is the same for a sharp fall. If price returns to the zone for the first time, traders watch for a reaction. A zone that has been tested many times is usually weaker.'] },
      { h: 'Premium and discount', p: ['Take the range between the last swing low and swing high and cut it in half. The upper half is "premium" (expensive) and the lower half is "discount" (cheap). In an uptrend, SMC traders prefer to buy in discount and avoid buying in premium. In a downtrend, they do the reverse.'] },
      { h: 'Putting it together', list: ['Mark the structure on the higher timeframe and decide the direction.', 'Find a fresh zone in the right half of the range.', 'Drop to a lower timeframe and wait for a change of character inside the zone.', 'Enter with the stop beyond the zone.', 'Aim for the next opposite swing, and move the stop to break-even once the trade has paid its risk.'] },
    ],
    takeaways: ['Structure decides the direction; zones decide the entry.', 'A change of character is a warning, not a signal to trade by itself.', 'Fresh zones in the right half of the range have the best odds on paper, but nothing is certain.'],
    related: [SMC_FIRST_SLUG, 'ict-trading-concepts', 'top-down-analysis'],
  },
  {
    slug: 'top-down-analysis', title: 'Top-Down Analysis: Reading the Market from Higher to Lower Timeframes', method: 'Top-Down', level: 'Beginner', minutes: 5,
    description: 'How top-down analysis works: start on the daily or 4-hour chart, find the trend and key levels, then refine your entry on a lower timeframe.',
    intro: 'Top-down analysis means you start with the big picture and zoom in step by step. A setup on a 5-minute chart means much more when the daily and 4-hour charts agree with it. This simple habit removes many trades that go against the main trend.',
    sections: [
      { h: 'Step 1: the higher timeframe sets the direction', p: ['Open the daily or 4-hour chart first. Ask one question: is price making higher highs and higher lows, lower highs and lower lows, or moving sideways? Mark the major support and resistance levels that price has respected several times.'] },
      { h: 'Step 2: the middle timeframe finds the area', p: ['On the 1-hour or 4-hour chart, look for the zone where you would like to trade. It might be a previous support level, a demand or supply zone, or a pullback into a trend line. You are not entering yet; you are choosing where to be patient.'] },
      { h: 'Step 3: the lower timeframe gives the entry', p: ['When price reaches your zone, switch to the 15-minute or 5-minute chart. Wait for a confirmation such as a break of structure in your direction, or a clear reversal candle. Place your stop beyond the zone and your first target at the next level.'] },
      { h: 'What to do when the timeframes disagree', p: ['If the daily chart is falling but the 15-minute chart is rising, the 15-minute move is a counter-trend move. It can still work, but it usually has less room and more risk. The simplest rule for beginners is to trade only when at least two timeframes point the same way.'] },
      { h: 'A quick checklist', list: ['Higher-timeframe trend: up, down or range?', 'Nearest key level above and below price.', 'Is price in an area where you want to trade?', 'Do you have a confirmation on the lower timeframe?', 'Is the risk-to-reward at least 1:2?'] },
    ],
    takeaways: ['Go from big to small: direction, area, entry.', 'Trade with the higher timeframe whenever you can.', 'If you cannot explain the trend in one sentence, wait.'],
    related: ['ict-trading-concepts', 'smart-money-concepts-smc', 'market-scanner-guide'],
  },
  {
    slug: 'market-scanner-guide', title: 'How to Use a Market Scanner to Find Trade Setups', method: 'Scanner', level: 'Beginner', minutes: 5,
    description: 'What a market scanner does, how scores from 0 to 100 help you rank setups, and how to avoid common mistakes when scanning many pairs.',
    intro: 'Watching dozens of forex pairs, crypto coins and indices by eye is slow, and you will miss things. A scanner checks many markets for you using fixed rules and shows only the ones that meet them. It does not predict the future; it saves time and keeps your process consistent.',
    sections: [
      { h: 'What a scanner looks for', p: ['Each method has its own idea of a good setup. An ICT scan may look for a liquidity sweep followed by an order block. A candlestick scan looks for a reversal candle at a key level. A pattern scan looks for shapes such as a head and shoulders. The scanner runs these rules on every market and collects the results.'] },
      { h: 'Why a score helps', p: ['A score from 0 to 100 puts different setups on one scale. In PoiReader, the grade bands are A+ for 85 to 100, A for 70 to 84, B for 50 to 69 and C for 0 to 49. A high score means more of the method\'s conditions are present. It does not mean the trade will win.'] },
      { h: 'Rules that keep scanning useful', list: ['Start with the best scores, but still read the chart yourself.', 'Skip setups that are already over: price through the stop, or the first target already reached.', 'Skip setups that are far from the entry. If price has already moved a long way, the risk-to-reward is usually poor.', 'Check the news calendar before you trade a pair.', 'Do not take every high score. Pick the few that fit your plan and your risk.'] },
      { h: 'Common mistakes', p: ['The biggest mistake is treating the scanner as an order machine. It is a filter. The second is scanning too many timeframes at once, which produces conflicting signals. Choose one or two timeframes and stay with them.'] },
    ],
    takeaways: ['A scanner saves time; it does not remove risk.', 'Scores rank setups, they do not promise results.', 'Always confirm on the chart and check the news first.'],
    related: ['top-down-analysis', 'candlestick-patterns', 'risk-management-position-sizing'],
  },
  {
    slug: 'candlestick-patterns', title: 'Candlestick Patterns: How to Read Reversal and Continuation Signals', method: 'Candlestick', level: 'Beginner', minutes: 6,
    description: 'Learn how a candlestick is built and how to read the engulfing, pin bar, doji, morning star and evening star patterns, and why location matters more than shape.',
    intro: 'A candlestick shows four prices for a period: the open, the high, the low and the close. The thick part is the body (open to close) and the thin lines are the wicks. Patterns are short groups of candles that describe a fight between buyers and sellers.',
    sections: [
      { h: 'Reading one candle', p: ['A long body means one side was in control. A long wick means price went far in one direction and was pushed back. A very small body with wicks on both sides, called a doji, shows indecision.'] },
      { h: 'Common reversal patterns', list: ['Engulfing: a candle whose body completely covers the previous one, in the opposite direction. A bullish engulfing after a fall shows buyers taking over.', 'Pin bar (hammer or shooting star): a small body with one long wick. A long lower wick after a fall means sellers pushed price down but could not keep it there.', 'Morning star and evening star: three candles. A large candle, a small indecision candle, then a large candle in the opposite direction.'] },
      { h: 'Location matters more than shape', p: ['The same pattern means very different things in different places. A bullish engulfing candle in the middle of nowhere is noise. The same candle at a support level, in a higher-timeframe uptrend, after a liquidity sweep, is far more interesting. Always ask: where did this pattern appear?'] },
      { h: 'Confirmation and the stop', p: ['Many traders wait for the next candle to confirm the pattern, for example a close beyond the pattern\'s high. The stop loss normally goes just beyond the pattern\'s wick, so the pattern itself tells you how much you are risking.'] },
    ],
    takeaways: ['Body shows control; wicks show rejection.', 'Patterns need a location, a trend and a risk plan.', 'No pattern works every time. Count your results over many trades.'],
    related: ['chart-patterns', 'smart-money-concepts-smc', 'volume-spread-analysis-vsa'],
  },
  {
    slug: 'chart-patterns', title: 'Chart Patterns: Head and Shoulders, Double Tops and Triangles', method: 'Patterns', level: 'Beginner', minutes: 5,
    description: 'A beginner guide to classic chart patterns: head and shoulders, double top and bottom, triangles and flags, with entry, stop and target rules.',
    intro: 'Chart patterns are larger shapes that form over many candles. They are popular because they come with a natural entry point, a natural stop loss and a measured target. They are also easy to over-see, so clear rules matter.',
    sections: [
      { h: 'Reversal patterns', list: ['Head and shoulders: three peaks, with the middle one highest. A close below the "neckline" that joins the two lows signals a possible fall. The inverse version signals a possible rise.', 'Double top and double bottom: price tests the same level twice and fails. A break of the low between the two peaks (or the high between two lows) confirms the pattern.'] },
      { h: 'Continuation patterns', list: ['Triangles: price makes lower highs and higher lows, squeezing into a point. A breakout often follows in the direction of the earlier trend, but false breakouts are common.', 'Flags and pennants: a sharp move, a short pause that drifts against the move, then another leg in the original direction.'] },
      { h: 'How to trade a pattern', list: ['Wait for the break of the neckline or boundary. Do not trade a pattern that is only half-formed.', 'Place the stop on the other side of the pattern.', 'A common target is the height of the pattern, measured from the breakout.', 'Check that volume or momentum supports the break if you have that data.'] },
      { h: 'Quality over quantity', p: ['A good pattern has clean, symmetrical swings, a clear break and enough room to the next level. If you have to squint to find the shape, it is probably not there. Scoring a pattern on its clarity, as a scanner does, helps you skip weak ones.'] },
    ],
    takeaways: ['Wait for the breakout; the shape alone is not a trade.', 'The pattern gives the stop and the target before you enter.', 'False breakouts happen, so size the position for the stop.'],
    related: ['candlestick-patterns', 'volume-spread-analysis-vsa', 'risk-management-position-sizing'],
  },
  {
    slug: 'volume-spread-analysis-vsa', title: 'Volume Spread Analysis (VSA): Reading Effort and Result', method: 'VSA', level: 'Intermediate', minutes: 6,
    description: 'Understand Volume Spread Analysis: how volume and candle spread show effort versus result, with no-demand, no-supply, climax and stopping-volume signals.',
    intro: 'Volume Spread Analysis compares two things on every candle: how much was traded (volume) and how far price moved (the spread, from high to low). The core idea is "effort versus result". If there is a lot of effort but little result, someone is absorbing the other side.',
    sections: [
      { h: 'The basic reading', list: ['High volume with a wide spread that closes near its high: strong buying.', 'High volume but a narrow spread: large effort, small result, which may mean the move is being absorbed.', 'Low volume on a rise: little real demand behind the move, so it may not last.', 'Low volume on a fall: little selling pressure, so the fall may be weak.'] },
      { h: 'Typical signals', list: ['No demand: an up candle with a narrow spread and falling volume in an uptrend. It can warn of weakness.', 'No supply: a down candle with a narrow spread and low volume. It can show that sellers are running out.', 'Stopping volume: very high volume at the end of a fall, where the candle closes well off its low. It can show that buyers are stepping in.', 'Climax: extremely high volume and a wide spread after a long move, sometimes marking the end of it.'] },
      { h: 'A note about the data', p: ['Volume only means something when it is real traded volume. Crypto spot volume from an exchange is useful. Spot forex has no central exchange, so traders often use the volume of the matching futures contract instead. Synthetic indices have no market volume at all, so volume methods do not apply to them.'] },
      { h: 'How to use it', p: ['Use VSA to confirm what you already see on the chart, for example a stopping-volume candle at a support zone or a no-demand candle at resistance. Used alone, a single candle is too little information.'] },
    ],
    takeaways: ['Compare effort (volume) with result (spread).', 'Signals matter most at key levels and after long moves.', 'Make sure the volume data is real before you rely on it.'],
    related: ['candlestick-patterns', 'chart-patterns', 'market-scanner-guide'],
  },
  {
    slug: 'risk-management-position-sizing', title: 'Risk Management: Position Size, Stop Loss and Take Profit', method: 'Risk', level: 'Beginner', minutes: 6,
    description: 'The most important trading skill: how to choose a risk per trade, calculate position size from the stop loss, plan take profit levels and review your trades.',
    intro: 'Good analysis cannot save a trader who risks too much. Risk management decides how much you can lose on one trade and how long you can keep trading through a bad run. It is the one part of trading you fully control.',
    sections: [
      { h: 'Risk a small fixed percentage', p: ['Many traders risk between 0.5% and 2% of the account on each trade. With a 1% risk and a 10,000 balance, the most you accept losing on a trade is 100. A series of ten losses in a row would cost about 10%, which you can recover from. The same series at 10% per trade would almost end the account.'] },
      { h: 'Position size from the stop loss', p: ['The stop loss is placed where your idea is proven wrong, not where it fits the money you want to risk. Then the position size follows from the numbers:'], list: ['Money at risk = balance x risk percentage.', 'Stop distance = entry price minus stop price, in pips or points.', 'Position size = money at risk divided by (stop distance x value per pip).'] },
      { h: 'Risk-to-reward', p: ['If you risk 1 unit to make 2 units (1:2), you can be right on only 40% of trades and still come out ahead before costs. If your reward is smaller than your risk, you need a very high win rate. Before you enter, ask whether there is enough room to the next level for a reward of at least twice your risk.'] },
      { h: 'A take profit ladder', p: ['Instead of one target, many traders use three. They close part of the position at the first target, move the stop to break-even, and let the rest run to the later targets. This lowers the stress of a trade that turns around, although it also gives up some profit on trades that run all the way.'] },
      { h: 'Habits that protect you', list: ['Never move a stop loss further away.', 'Avoid trading just before high-impact news unless that is your plan.', 'Set a daily loss limit and stop for the day when you reach it.', 'Keep a journal of every trade and review it every week.', 'Practise on a demo or paper account until your results are steady.'] },
    ],
    takeaways: ['Risk a small, fixed percentage per trade.', 'Let the stop loss decide the position size, not the other way round.', 'Aim for a reward of at least twice the risk, and keep a journal.'],
    related: ['top-down-analysis', 'market-scanner-guide', 'ict-trading-concepts'],
  },
];

export const articleBySlug = (slug: string) => ARTICLES.find((a) => a.slug === slug);
