import { LESSONS_PART_1 } from './lessonsPart1';
import { LESSONS_PART_2 } from './lessonsPart2';
import type { Lesson } from '../../schemas/curriculum';

export const MOD_01_LESSONS: Lesson[] = [...LESSONS_PART_1, ...LESSONS_PART_2];
export { MOD_01_LABS } from './labs';
export { MOD_01_QUIZZES, MOD_01_ANSWER_KEYS } from './quizzes';
export { MOD_01_VIDEO_PACKAGES } from './videoPackages';
