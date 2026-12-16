import { EXPANSION_LESSONS, EXPANSION_LABS, EXPANSION_QUIZZES, EXPANSION_KEYS } from './expansion';
import * as first from './mod-01';
import * as second from './mod-02';

export const AVAILABLE_LESSONS = [...first.MOD_01_LESSONS, ...second.MOD_02_LESSONS, ...EXPANSION_LESSONS];
export const AVAILABLE_LABS = { ...first.MOD_01_LABS, ...second.MOD_02_LABS, ...EXPANSION_LABS };
export const AVAILABLE_QUIZZES = { ...first.MOD_01_QUIZZES, ...second.MOD_02_QUIZZES, ...EXPANSION_QUIZZES };
export const AVAILABLE_ANSWER_KEYS = { ...first.MOD_01_ANSWER_KEYS, ...second.MOD_02_ANSWER_KEYS, ...EXPANSION_KEYS };
export const AVAILABLE_VIDEO_PACKAGES = first.MOD_01_VIDEO_PACKAGES;
