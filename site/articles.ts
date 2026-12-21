// Learning articles: ICT, SMC, Price Action and Money Management courses, plus the four market introductions. Own wording, educational only.
// To add an article: add one object to ARTICLES. The page, the Learning list, the sitemap and the related links update by themselves.
import { INTRO_FOREX } from './intro-forex';
import { INTRO_CRYPTO } from './intro-crypto';
import { INTRO_DERIV } from './intro-deriv';
import { INTRO_INDICES } from './intro-indices';
import { ICT_COURSE } from './ict-course';
import { SMC_COURSE, SMC_FIRST_SLUG } from './smc-course';
import { PA_COURSE } from './pa-course';
import { MM_COURSE, MM_HUB } from './mm-course';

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
  ...MM_COURSE, // Money Management A to Z: 14 lessons with pictures (replaces the old single Risk article)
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
    related: ['smart-money-concepts-smc', 'ict-01-what-is-ict', MM_HUB],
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
    related: [SMC_FIRST_SLUG, 'ict-trading-concepts', MM_HUB],
  },
];

export const articleBySlug = (slug: string) => ARTICLES.find((a) => a.slug === slug);
