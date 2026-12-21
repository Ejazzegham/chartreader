import type { Img } from './articles';
const P = '/lesson-images/';
export const pic = (f: string, alt: string, caption: string): Img => ({ src: P + f + '.webp', alt, caption, w: 1600, h: 900 });
export const cover = (f: string, alt: string) => ({ src: P + f + '.webp', alt, w: 1600, h: 900 });

// Money Management A to Z: 14 lessons. Every picture is drawn by scripts/mm_images.py (worked examples and simulated teaching charts, never real market data).
export const slugs = [
  'money-management-01-what-is-money-management',
  'money-management-02-drawdown-and-recovery',
  'money-management-03-risk-per-trade',
  'money-management-04-position-size-forex',
  'money-management-05-position-size-crypto-indices-deriv',
  'money-management-06-stop-loss-distance-and-atr',
  'money-management-07-risk-reward-and-win-rate',
  'money-management-08-expectancy-and-r-multiples',
  'money-management-09-take-profit-ladders-and-break-even',
  'money-management-10-leverage-and-margin',
  'money-management-11-loss-limits-and-total-risk',
  'money-management-12-compounding-and-scaling',
  'money-management-13-psychology-of-money',
  'money-management-14-your-money-management-plan',
];
const N = slugs.length;
// related lessons: the next one, the one before it, and one lesson that fits the topic
export const rel = (i: number, other: string) => [slugs[(i + 1) % N], slugs[(i + N - 1) % N], other];
export const WARN = { tone: 'warning' as const, title: 'Educational only', text: 'These lessons explain how traders manage risk. They cannot remove risk or promise profit, and every example uses made-up numbers. Trading carries a high risk of loss. Practise on a demo account first and risk only money you can afford to lose.' };
