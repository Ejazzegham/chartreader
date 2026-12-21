// The full-body translations of the ICT lessons, per language: [English lesson, translation] pairs.
// components/cms/LessonText.tsx builds its English -> translated text map from these. To add a lesson, import it and its five files here.
// Check them with: node scripts/check-ict-tx.js
import { ICT_01 } from './ict-lesson-01';
import { ICT01_UR } from './ict-01-ur';
import { ICT01_HI } from './ict-01-hi';
import { ICT01_NL } from './ict-01-nl';
import { ICT01_AR } from './ict-01-ar';
import { ICT01_ES } from './ict-01-es';

type L = 'ur' | 'hi' | 'nl' | 'ar' | 'es';
export const ICT_PAIRS: Record<L, [any, any][]> = {
  ur: [[ICT_01, ICT01_UR]],
  hi: [[ICT_01, ICT01_HI]],
  nl: [[ICT_01, ICT01_NL]],
  ar: [[ICT_01, ICT01_AR]],
  es: [[ICT_01, ICT01_ES]],
};
