// The full-body translations of the ICT lessons, per language: [English lesson, translation] pairs.
// components/cms/LessonText.tsx builds its English -> translated text map from these. To add a lesson, import it and its five files here.
// Check them with: node scripts/check-ict-tx.js
import { ICT_01 } from './ict-lesson-01';
import { ICT01_UR } from './ict-01-ur';

type L = 'ur';
export const ICT_PAIRS: Record<L, [any, any][]> = {
  ur: [[ICT_01, ICT01_UR]],
};
