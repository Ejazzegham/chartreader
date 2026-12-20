// Price Action A to Z: 24 lessons. Lessons 1-12 teach one pattern each; lessons 13-24 add the foundations (candles, structure, timeframes),
// more patterns (head and shoulders, triangles, wedges, stars), tools (moving average, supply and demand, Fibonacci) and the trade itself (stops, risk-to-reward, plan and journal).
// Each lesson has well over 700 words and two chart pictures. Own wording, educational only.
// Pictures are simulated charts in /public/lesson-images/ (pa-*.webp). Lessons 13-24 are drawn by scripts/make-pa-images.py.
import type { Article } from './articles';
import { PA_1 } from './pa-lessons-1';
import { PA_2 } from './pa-lessons-2';
import { PA_3 } from './pa-lessons-3';
import { PA_4 } from './pa-lessons-4';
import { PA_5 } from './pa-lessons-5';

export const PA_COURSE: Article[] = [...PA_1, ...PA_2, ...PA_3, ...PA_4, ...PA_5];
