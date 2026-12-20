// Price Action A to Z: 12 lessons. Each lesson teaches one price action pattern, has well over 700 words and two chart pictures. Own wording, educational only.
// Pictures are simulated charts in /public/lesson-images/ (pa-*.webp).
import type { Article } from './articles';
import { PA_1 } from './pa-lessons-1';
import { PA_2 } from './pa-lessons-2';
import { PA_3 } from './pa-lessons-3';

export const PA_COURSE: Article[] = [...PA_1, ...PA_2, ...PA_3];
