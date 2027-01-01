import { getLessonPrediction } from './lessonPredictions';
import { activityDateKey, resolveActivityTimeZone, shiftActivityDate } from './activityDate';
import { LEARNING_STAGES_META, stageActivities, type StageCompletionKey, type QuizAnswerKey, type QuizDefinition } from '../schemas/curriculum';
import { AVAILABLE_LABS, AVAILABLE_LESSONS, AVAILABLE_QUIZZES } from './available';
import {
  activityXP, canTakeFinal, getCompletedLessons, getCourseProgress, getSkillProgress, hasLessonActivity, isModuleUnlocked, PASS_MARK,
  type CourseEvidence,
} from './courseProgress';

export interface ActivityEvent {
  id: string;
  timestamp: string;
  type: 'stage' | 'lab' | 'quiz' | 'apply' | 'reflect' | 'enroll';
  title: string;
  xpDelta: number;
  verifiedByFirebase: boolean;
  courseXP?: true;
  passed?: boolean;
}

export interface ActivityDay {
  count: number;
  xp: number;
  stage?: true;
  lab?: true;
  quiz?: true;
  learning?: true;
}

export type ActivityDays = Array<ActivityDay & { date: string }>;

// Modern IANA offsets (including 30- and 45-minute offsets) share these boundaries.
// Keep counts per instant bucket so a timezone change can regroup them without
// retaining every individual attempt in the Firestore progress document.
const BUCKET_MS = 15 * 60_000;
type ActivityBucket = ActivityDay & { start: number };

function mergeDay(day: ActivityDay, activity: ActivityDay) {
  day.count += activity.count;
  day.xp += activity.xp;
  if (activity.stage) day.stage = true;
  if (activity.lab) day.lab = true;
  if (activity.quiz) day.quiz = true;
  if (activity.learning) day.learning = true;
}

function activityData(history: ActivityEvent[], saved?: ActivityDays, buckets?: ActivityBucket[]) {
  const legacy = Object.fromEntries((saved ?? []).map(({ date, ...day }) => [date, day]));
  if (buckets) return { legacy, buckets };
  const byBucket = new Map<number, ActivityBucket>();
  for (const event of history) {
    const date = new Date(event.timestamp);
    if (!Number.isFinite(date.getTime())) continue;
    const key = activityDateKey(date);
    const previous = legacy[key];
    const xp = event.courseXP ? event.xpDelta : 0;
    if (previous) {
      previous.count--;
      previous.xp = Math.max(0, previous.xp - xp);
    }
    const start = Math.floor(date.getTime() / BUCKET_MS) * BUCKET_MS;
    const bucket = byBucket.get(start) ?? { start, count: 0, xp: 0 };
    bucket.count++;
    bucket.xp += xp;
    if (event.type === 'lab' || event.type === 'stage') bucket[event.type] = true;
    if (event.type === 'quiz' && (event.passed ?? /\(Passed\)$/i.test(event.title))) bucket.quiz = true;
    if (event.type === 'stage' || event.type === 'lab' || event.type === 'quiz') bucket.learning = true;
    byBucket.set(start, bucket);
  }
  return {
    legacy: Object.fromEntries(Object.entries(legacy).filter(([, day]) => day.count > 0)),
    buckets: [...byBucket.values()],
  };
}

export function summarizeActivityDays(history: ActivityEvent[], saved?: ActivityDays, buckets?: ActivityBucket[], timeZone = 'UTC') {
  const data = activityData(history, saved, buckets);
  const days: Record<string, ActivityDay> = data.legacy;
  for (const bucket of data.buckets) {
    const key = activityDateKey(new Date(bucket.start), timeZone);
    mergeDay(days[key] ??= { count: 0, xp: 0 }, bucket);
  }
  return days;
}

export interface ActivityProgress extends CourseEvidence {
  streakDays?: number;
  lastActiveDate?: string | null;
  lastStreakDate?: string;
  activityHistory?: ActivityEvent[];
  activityDays?: ActivityDays;
  activityBuckets?: ActivityBucket[];
  lastActivityAt?: string;
  timeZone?: string;
  streakTimeZone?: string;
}

export function lastActivityDate(progress: ActivityProgress, timeZone: string) {
  const legacy = progress.lastActiveDate ?? progress.lastStreakDate ?? null;
  const instant = progress.lastActivityAt ?? progress.activityHistory?.find((event) =>
    event.timestamp.startsWith(legacy ?? 'missing') && ['stage', 'lab', 'quiz'].includes(event.type)
  )?.timestamp;
  const date = instant ? new Date(instant) : null;
  return date && Number.isFinite(date.getTime()) ? activityDateKey(date, timeZone) : legacy;
}

export function activityStreak(progress: ActivityProgress, timeZone: string) {
  const saved = progress.streakDays ?? 0;
  const originalZone = progress.streakTimeZone;
  if (!originalZone || originalZone === timeZone || !saved) return saved;

  function observedStreak(zone: string) {
    const days = summarizeActivityDays(progress.activityHistory ?? [], progress.activityDays, progress.activityBuckets, zone);
    const active = Object.keys(days).filter((key) => days[key].learning || days[key].stage || days[key].lab || days[key].quiz);
    let date = lastActivityDate(progress, zone);
    let count = 0;
    while (date && active.includes(date)) {
      count++;
      date = shiftActivityDate(date, -1);
    }
    return { count, reachesHistoryStart: count > 0 && count === active.length };
  }

  const next = observedStreak(timeZone);
  if (!next.count) return saved;
  const original = observedStreak(originalZone);
  const olderDays = original.reachesHistoryStart && next.reachesHistoryStart ? Math.max(0, saved - original.count) : 0;
  return next.count + olderDays;
}

export function requireLesson(data: CourseEvidence, lessonId: string, preview = false) {
  const lesson = AVAILABLE_LESSONS.find((item) => item.id === lessonId);
  if (!lesson || (!preview && !isModuleUnlocked(lesson.moduleId, data))) {
    throw new Error('This lesson is locked. Complete the preceding module first.');
  }
  return lesson;
}

function recordActivity(
  current: ActivityProgress,
  evidence: CourseEvidence,
  type: 'stage' | 'lab' | 'quiz',
  title: string,
  activityIds: readonly string[],
  verifiedByFirebase: boolean,
  preview: boolean,
  passed?: boolean,
) {
  if (preview) return { xpAwarded: 0, next: evidence };

  const now = new Date();
  const timestamp = now.toISOString();
  const timeZone = resolveActivityTimeZone(current.timeZone);
  const today = activityDateKey(now, timeZone);
  const yesterday = shiftActivityDate(today, -1);
  const previousDate = lastActivityDate(current, timeZone);
  const previousDays = activityStreak(current, timeZone);
  const streakDays = previousDate && previousDate >= today ? Math.max(1, previousDays) : previousDate === yesterday ? previousDays + 1 : 1;
  const nextEvidence = { ...current, ...evidence };
  const summary = getCourseProgress(nextEvidence);
  const xpAwarded = Math.min(activityIds.reduce((sum, id) => sum + activityXP(id), 0), summary.xp - getCourseProgress(current).xp);
  const completedLessonIds = getCompletedLessons(nextEvidence);
  const previousCompletions = getCompletedLessons(current);
  const newCompletions = completedLessonIds.filter((id) => !previousCompletions.includes(id));
  const event: ActivityEvent = {
    id: globalThis.crypto.randomUUID(),
    timestamp, type, title, xpDelta: xpAwarded, verifiedByFirebase, courseXP: true,
    ...(passed === undefined ? {} : { passed }),
  };
  const completionEvents: ActivityEvent[] = newCompletions.map((id) => ({
    ...event, id: `lesson-completed:${id}`, title: `Completed lesson ${id}`, xpDelta: 0,
  }));
  const { legacy, buckets } = activityData(current.activityHistory ?? [], current.activityDays, current.activityBuckets);
  const lastActivityAt = current.lastActivityAt && current.lastActivityAt > timestamp ? current.lastActivityAt : timestamp;
  const cutoff = new Date(lastActivityAt).getTime() - 30 * 86400000;
  const start = Math.floor(now.getTime() / BUCKET_MS) * BUCKET_MS;
  const activityBuckets = buckets.filter((bucket) => bucket.start >= cutoff && bucket.start !== start);
  if (start >= cutoff) {
    const bucket = { ...(buckets.find((item) => item.start === start) ?? { start, count: 0, xp: 0 }) };
    mergeDay(bucket, {
      count: 1 + completionEvents.length, xp: xpAwarded, learning: true,
      ...(type !== 'quiz' || passed ? { [type]: true } : {}),
    });
    activityBuckets.push(bucket);
  }
  return {
    xpAwarded,
    next: {
      ...evidence, completedLessonIds, xpTotal: summary.xp, level: summary.level, streakDays,
      lastActiveDate: previousDate && previousDate > today ? previousDate : today, lastActivityAt, streakTimeZone: timeZone,
      skillScores: getSkillProgress(nextEvidence), activityBuckets,
      activityDays: Object.entries(legacy).map(([date, day]) => ({ date, ...day })),
      activityHistory: [...completionEvents, event, ...(current.activityHistory ?? [])].slice(0, 30),
    },
  };
}

export function markStage(
  current: ActivityProgress, lessonId: string, moduleId: string, key: StageCompletionKey,
  applySubmitted: boolean, verified: boolean, predictionChoice?: number, preview = false,
) {
  const lesson = requireLesson(current, lessonId, preview);
  if (lesson.moduleId !== moduleId) throw new Error('This lesson does not belong to the selected module.');
  const missing = stageActivities(key).filter(activity => !hasLessonActivity(current, lessonId, activity));
  if (!missing.length) return { xpAwarded: 0, next: {} };

  const prediction = getLessonPrediction(lessonId);
  if (missing.includes('watch') && prediction && predictionChoice !== prediction.correctIndex) {
    throw new Error('Complete the interactive prediction correctly before finishing Explore.');
  }
  if (missing.includes('build') && Object.values(AVAILABLE_LABS).some(item => item.lessonId === lessonId && !current.passedLabIds?.includes(item.id))) {
    throw new Error('Pass the Python lab before finishing Practice.');
  }
  if (missing.includes('evaluate') && Object.values(AVAILABLE_QUIZZES).some(item => item.lessonId === lessonId && !current.passedQuizIds?.includes(item.id))) {
    throw new Error('Pass the knowledge check before finishing Challenge.');
  }
  if (missing.includes('apply') && !applySubmitted) {
    throw new Error('Submit your scenario response before finishing Practice.');
  }

  const previous = current.stageProgressMap?.[lessonId] ?? [];
  const evidence: CourseEvidence = {
    stageProgressMap: { ...current.stageProgressMap, [lessonId]: [...new Set([...previous, ...missing])] },
  };
  if (missing.includes('apply')) evidence.appliedLessonIds = [...(current.appliedLessonIds ?? []), lessonId];
  const label = LEARNING_STAGES_META.find(stage => stage.key === key)?.label ?? key;
  const result = recordActivity(current, evidence, 'stage', `${lesson.title}: ${label} complete`,
    missing.map(activity => `${lessonId}:${activity}`), verified, preview);
  return { ...result, next: { ...result.next, currentModuleId: moduleId, currentLessonId: lessonId } };
}


export function gradeQuiz(quiz: QuizDefinition, key: QuizAnswerKey, answers: Record<string, number>) {
  const feedback = Object.fromEntries(quiz.questions.map(({ id }) => [id, {
    ...key.answers[id],
    correct: answers[id] === key.answers[id].correctIndex,
  }]));
  const correct = quiz.questions.filter(({ id }) => feedback[id].correct).length;
  const ratio = 100 * correct / quiz.questions.length;
  return {
    score: Math.floor(ratio),
    passed: ratio >= Math.max(PASS_MARK, quiz.passThreshold),
    weakTags: [...new Set(quiz.questions.filter(({ id }) => !feedback[id].correct).map(({ skillTag }) => skillTag))],
    feedback,
  };
}

export function recordQuiz(
  current: ActivityProgress, lessonId: string, quiz: QuizDefinition,
  grade: ReturnType<typeof gradeQuiz>, verified: boolean, preview = false,
) {
  const lesson = requireLesson(current, lessonId, preview);
  if (quiz.lessonId !== lessonId || quiz.moduleId !== lesson.moduleId) throw new Error('This quiz does not belong to the selected lesson.');
  if (!preview && quiz.assessmentType === 'official_assessment' && !canTakeFinal(lesson.moduleId, current)) {
    throw new Error('Finish all lesson stages, pass each lab and pass every knowledge check before the final assessment.');
  }
  const firstPass = grade.passed && !current.passedQuizIds?.includes(quiz.id);
  const evidence = firstPass ? { passedQuizIds: [...(current.passedQuizIds ?? []), quiz.id] } : {};
  const { next, xpAwarded } = recordActivity(current, evidence, 'quiz', `${quiz.title}: ${grade.score}% (${grade.passed ? 'Passed' : 'Retry'})`, [quiz.id], verified, preview, grade.passed);
  return { result: { ...grade, xpAwarded }, next: { ...next, weakSkillTags: grade.weakTags } };
}

export function recordLab(current: ActivityProgress, lessonId: string, labId: string, passedTests: number, totalTests: number, preview = false) {
  const lesson = requireLesson(current, lessonId, preview);
  const lab = AVAILABLE_LABS[labId];
  if (lab?.lessonId !== lessonId || lab.moduleId !== lesson.moduleId) throw new Error('This lab does not belong to the selected lesson.');
  const passed = totalTests > 0 && passedTests === totalTests && totalTests === lab.publicTests.length;
  const alreadyPassed = current.passedLabIds?.includes(labId);
  const timeZone = resolveActivityTimeZone(current.timeZone);
  const today = activityDateKey(new Date(), timeZone);
  if (!passed || (alreadyPassed && (preview || summarizeActivityDays(current.activityHistory ?? [], current.activityDays, current.activityBuckets, timeZone)[today]?.lab))) {
    return { result: { passed, xpAwarded: 0 }, next: {} };
  }
  const evidence = alreadyPassed ? {} : { passedLabIds: [...(current.passedLabIds ?? []), labId] };
  const { next, xpAwarded } = recordActivity(current, evidence,
    'lab', `Practice lab passed: ${lab.title}`, [lab.id], false, preview);
  return { result: { passed, xpAwarded }, next };
}
