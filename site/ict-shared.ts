import type { Img } from './articles';
const P = '/lesson-images/';
export const pic = (f: string, alt: string, caption: string): Img => ({ src: P + f + '.webp', alt, caption, w: 1600, h: 900 });
export const cover = (f: string, alt: string) => ({ src: P + f + '.webp', alt, w: 1600, h: 900 });
export const slugs = ['ict-01-what-is-ict', 'ict-02-market-structure', 'ict-03-liquidity', 'ict-04-order-blocks', 'ict-05-fair-value-gaps', 'ict-06-premium-discount-ote', 'ict-07-killzones-sessions', 'ict-08-power-of-3-daily-bias', 'ict-09-market-structure-shift', 'ict-10-entry-model', 'ict-11-risk-management', 'ict-12-journal-and-mistakes'];
export const rel = (n: number) => [slugs[(n + 1) % 12], slugs[(n + 11) % 12], 'money-management-01-what-is-money-management'];
export const WARN = { tone: 'warning' as const, title: 'Educational only', text: 'These ideas describe how traders read charts. They do not predict the future and cannot promise profit. Practise on a demo account first and risk only money you can afford to lose.' };
