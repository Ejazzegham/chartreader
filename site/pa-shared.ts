import type { Img } from './articles';
const P = '/lesson-images/';
export const pic = (f: string, alt: string, caption: string): Img => ({ src: P + f + '.webp', alt, caption, w: 1600, h: 900 });
export const cover = (f: string, alt: string) => ({ src: P + f + '.webp', alt, w: 1600, h: 900 });
export const slugs = ['price-action-01-support-and-resistance', 'price-action-02-trend-lines', 'price-action-03-pin-bar', 'price-action-04-engulfing-bar', 'price-action-05-inside-bar', 'price-action-06-breakout-and-retest', 'price-action-07-false-breakout', 'price-action-08-double-top-and-bottom', 'price-action-09-trend-pullback', 'price-action-10-flag-pattern', 'price-action-11-range-trading', 'price-action-12-doji-candle'];
export const rel = (n: number) => [slugs[(n + 1) % 12], slugs[(n + 11) % 12], 'risk-management-position-sizing'];
export const WARN = { tone: 'warning' as const, title: 'Educational only', text: 'These lessons describe how traders read charts. They do not predict the future and cannot promise profit. The pictures are hand-made teaching examples, not real market data. Practise on a demo account first and risk only money you can afford to lose.' };
