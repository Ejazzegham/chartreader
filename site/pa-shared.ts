import type { Img } from './articles';
const P = '/lesson-images/';
export const pic = (f: string, alt: string, caption: string): Img => ({ src: P + f + '.webp', alt, caption, w: 1600, h: 900 });
export const cover = (f: string, alt: string) => ({ src: P + f + '.webp', alt, w: 1600, h: 900 });
export const slugs = ['price-action-01-support-and-resistance', 'price-action-02-trend-lines', 'price-action-03-pin-bar', 'price-action-04-engulfing-bar', 'price-action-05-inside-bar', 'price-action-06-breakout-and-retest', 'price-action-07-false-breakout', 'price-action-08-double-top-and-bottom', 'price-action-09-trend-pullback', 'price-action-10-flag-pattern', 'price-action-11-range-trading', 'price-action-12-doji-candle'];
export const rel = (n: number) => [slugs[(n + 1) % 12], slugs[(n + 11) % 12], 'money-management-01-what-is-money-management'];
export const WARN = { tone: 'warning' as const, title: 'Educational only', text: 'These lessons describe how traders read charts. They do not predict the future and cannot promise profit. The pictures are hand-made teaching examples, not real market data. Practise on a demo account first and risk only money you can afford to lose.' };

// Lessons 13-24 (second half of the course). Lessons 1-12 keep their original slugs and web addresses.
export const slugs2 = ['price-action-13-candlestick-anatomy', 'price-action-14-market-structure', 'price-action-15-multi-timeframe-analysis', 'price-action-16-head-and-shoulders', 'price-action-17-triangle-patterns', 'price-action-18-rising-and-falling-wedges', 'price-action-19-moving-average-support', 'price-action-20-supply-and-demand-zones', 'price-action-21-fibonacci-pullbacks', 'price-action-22-morning-and-evening-star', 'price-action-23-stop-loss-and-risk-reward', 'price-action-24-trading-plan-and-journal'];
// related lessons for lesson 13 + i: the next lesson, the one before it, and one older lesson (or the risk article) that fits the topic
export const rel2 = (i: number, other: string) => [i === 11 ? slugs[0] : slugs2[i + 1], i === 0 ? slugs[11] : slugs2[i - 1], other];
