// Money Management A to Z: 14 lessons, each with pictures and worked examples (own wording, educational only).
// This course replaces the old single "Risk Management" article. Pictures are drawn by scripts/mm_images.py into /public/lesson-images/mm-*.webp.
import type { Article } from './articles';
import { MM_1 } from './mm-lessons-1';
import { MM_2 } from './mm-lessons-2';
import { MM_3 } from './mm-lessons-3';
import { MM_4 } from './mm-lessons-4';
import { slugs } from './mm-shared';

export const MM_HUB = slugs[0]; // other lessons link here when they mention risk management
export const MM_COURSE: Article[] = [...MM_1, ...MM_2, ...MM_3, ...MM_4];
