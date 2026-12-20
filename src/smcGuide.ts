// "SMC Trading: A to Z": the full course shown inside the SMC method (src/screens/ICTLab.tsx, method 'smc').
// Lessons live in smcGuideA.ts, smcGuideB.ts and smcGuideC.ts. Pictures are drawn in smcArtDefs.ts. Own wording. Educational only, not financial advice.
import { SMC_LESSONS_A } from './smcGuideA';
import type { SmcLesson } from './smcGuideA';
import { SMC_LESSONS_B } from './smcGuideB';
import { SMC_LESSONS_C } from './smcGuideC';

export type { SmcLesson };
export const SMC_GUIDE_INTRO = 'Educational content only. Not financial advice. Trading carries a high risk of loss and most retail traders lose money. SMC is an interpretation of price: two traders can mark the same chart differently. An edge comes from strict rules, small risk and hundreds of reviewed trades, not from knowing the words. All pictures are hand-made teaching examples, not real market data. Practise on a demo account first.';
export const SMC_LESSONS: SmcLesson[] = [...SMC_LESSONS_A, ...SMC_LESSONS_B, ...SMC_LESSONS_C];

export const SMC_GLOSSARY: [string, string][] = [
  ['Base', 'A short, tight pause of small candles between a leg-in and a leg-out. It forms a supply or demand zone.'],
  ['Bias', 'The direction you are allowed to trade: bullish, bearish or neutral (no trade).'],
  ['BOS', 'Break of structure: a body close beyond a swing in the trend direction. A continuation.'],
  ['Breaker block', 'An order block that failed after a liquidity sweep and now acts in the opposite role.'],
  ['BSL / SSL', 'Buy-side liquidity (above highs) and sell-side liquidity (below lows).'],
  ['CE', 'Consequent encroachment: the 50% midpoint of a fair value gap.'],
  ['CHoCH', 'Change of character: the first body close against the trend, through the strong swing. A reversal warning.'],
  ['Decisional OB', 'The order block that directly caused a break of structure.'],
  ['DBR / RBD / RBR / DBD', 'Drop-Base-Rally, Rally-Base-Drop, Rally-Base-Rally, Drop-Base-Drop: the four supply and demand patterns.'],
  ['Demand zone', 'An area where buyers overwhelmed sellers and price left upward.'],
  ['Discount', 'The lower half of the dealing range, below 50%. The place to look for buys.'],
  ['Displacement', 'A fast, one-directional move of large candles that close near their extreme.'],
  ['Draw on liquidity', 'The pool of liquidity that price is most likely heading for.'],
  ['Dealing range', 'The swing low to swing high (or the reverse) that currently matters.'],
  ['EQH / EQL', 'Equal highs / equal lows: obvious pools of stop orders.'],
  ['Equilibrium', 'The 50% level of the dealing range.'],
  ['Extreme OB', 'The order block at the very origin of a move, often the one that took liquidity.'],
  ['Fresh / unmitigated', 'A zone that price has not returned to yet.'],
  ['FVG', 'Fair value gap: a three-candle imbalance where the wicks of candle 1 and candle 3 do not overlap.'],
  ['HH / HL / LH / LL', 'Higher high, higher low, lower high, lower low.'],
  ['HTF / LTF', 'Higher timeframe / lower timeframe.'],
  ['IFVG', 'Inverse fair value gap: a gap that price closed through, now acting in the opposite role.'],
  ['Imbalance', 'An area where one side dominated and little two-sided trading took place.'],
  ['Inducement (IDM)', 'A minor swing between price and the zone that baits traders before the real move.'],
  ['Internal / external liquidity', 'Liquidity inside the range / at the range high and low.'],
  ['Internal structure', 'Small swings (2-candle rule) used to time entries.'],
  ['Liquidity', 'Resting orders, mostly stop losses and breakout orders.'],
  ['Liquidity sweep', 'Price takes the orders beyond a level and closes back inside. Also called a stop run.'],
  ['Mean threshold', 'The 50% level of an order block or zone. The default limit entry of the app.'],
  ['Mitigation', 'Price returning into a zone and using up its orders. A tested zone is weaker.'],
  ['Mitigation block', 'A failed order block that flipped without a liquidity sweep before the failure.'],
  ['MSS', 'Market structure shift: another name for a CHoCH with displacement.'],
  ['Neutral bias', 'No clear higher timeframe direction. No trade.'],
  ['OB', 'Order block: the last opposite candle before a displacement that breaks structure.'],
  ['OTE', 'Optimal trade entry: the 62% to 79% retracement of a leg, sweet spot 70.5%.'],
  ['PDH / PDL / PWH / PWL', 'Previous day high / low and previous week high / low.'],
  ['POI', 'Point of interest: a zone where you expect a reaction.'],
  ['POI score', 'The 0 to 8 score of a zone. The app trades 6 or more.'],
  ['Premium', 'The upper half of the dealing range, above 50%. The place to look for sells.'],
  ['R / R-multiple', 'One R is the amount you risk on a trade. A 2R win pays twice the risk.'],
  ['Spring / upthrust', 'Wyckoff range-edge sweeps: a break below / above the range that closes back inside.'],
  ['Strong / weak swing', 'The swing that made the last break (protected) / the extreme price will probably take next.'],
  ['Supply zone', 'An area where sellers overwhelmed buyers and price left downward.'],
  ['Swing structure', 'Large swings (5-candle rule) that set the bias.'],
  ['Top-down', 'Analysing from the higher timeframe to the lower one: bias, then POI, then entry.'],
  ['Void setup', 'A setup where price already passed the first target without returning to the zone. Do not chase.'],
];
