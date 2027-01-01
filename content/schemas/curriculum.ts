import { z } from 'zod';

export const ContentStatusSchema = z.enum(['draft', 'in_review', 'published', 'archived']);

// Stable activity IDs are also the evidence keys used by existing saved progress and XP awards.
export const LessonActivityKeySchema = z.enum([
  'discover', 'watch', 'understand', 'experiment', 'build', 'evaluate', 'apply', 'reflect',
]);
export type LessonActivityKey = z.infer<typeof LessonActivityKeySchema>;

export const LearningStageKeySchema = z.enum(['learn', 'explore', 'practice', 'challenge', 'review']);
export type LearningStageKey = z.infer<typeof LearningStageKeySchema>;
export const StageCompletionKeySchema = z.union([LearningStageKeySchema, LessonActivityKeySchema]);
export type StageCompletionKey = z.infer<typeof StageCompletionKeySchema>;

export const LEARNING_STAGES_META = [
  { key: 'learn', label: 'Learn', tagline: 'Understand the concept', activities: ['discover', 'understand'], xpWeight: 10 },
  { key: 'explore', label: 'Explore', tagline: 'Predict and experiment', activities: ['watch', 'experiment'], xpWeight: 20 },
  { key: 'practice', label: 'Practice', tagline: 'Build and apply', activities: ['build', 'apply'], xpWeight: 30 },
  { key: 'challenge', label: 'Challenge', tagline: 'Test your understanding', activities: ['evaluate'], xpWeight: 20 },
  { key: 'review', label: 'Review', tagline: 'Reflect and revise', activities: ['reflect'], xpWeight: 0 },
] as const satisfies ReadonlyArray<{
  key: LearningStageKey;
  label: string;
  tagline: string;
  activities: readonly LessonActivityKey[];
  xpWeight: number;
}>;

export const BOSS_XP_WEIGHT = 20;

export function stageActivities(key: StageCompletionKey): readonly LessonActivityKey[] {
  const stage = LEARNING_STAGES_META.find(item => item.key === key);
  return stage ? stage.activities : [LessonActivityKeySchema.parse(key)];
}

export const TextBlockSchema = z.object({
  id: z.string(),
  type: z.literal('text'),
  title: z.string().optional(),
  markdown: z.string().min(1),
  advancedMarkdown: z.string().optional(),
});

export const VideoChapterSchema = z.object({
  label: z.string(),
  description: z.string(),
});

export const VideoBlockSchema = z.object({
  id: z.string(),
  type: z.literal('video'),
  title: z.string(),
  provenance: z.enum(['curated_external', 'original_completed', 'planned_production']),
  provider: z.enum(['storage', 'planned']),
  storageUrl: z.string().optional(),
  captionsUrl: z.string().optional(),
  sourceOrg: z.string(),
  sourceUrl: z.string().url().optional(),
  durationLabel: z.string(),
  summary: z.string(),
  keyTopics: z.array(VideoChapterSchema).default([]),
  productionPackageId: z.string().optional(),
});

export const DiagramBlockSchema = z.object({
  id: z.string(),
  type: z.literal('diagram'),
  title: z.string(),
  caption: z.string(),
  engine: z.enum(['mermaid', 'interactive_flow', 'nested_spectrum']),
  mermaidCode: z.string().optional(),
  nodes: z
    .array(
      z.object({
        id: z.string(),
        label: z.string(),
        role: z.string(),
        detail: z.string(),
        x: z.number(),
        y: z.number(),
      })
    )
    .optional(),
  edges: z
    .array(
      z.object({
        id: z.string(),
        source: z.string(),
        target: z.string(),
        label: z.string().optional(),
      })
    )
    .optional(),
});

export const CodeBlockSchema = z.object({
  id: z.string(),
  type: z.literal('code'),
  title: z.string(),
  language: z.enum(['python', 'typescript', 'json', 'bash', 'yaml']),
  code: z.string(),
  expectedOutput: z.string().optional(),
  explanation: z.string(),
});

export const SimulationBlockSchema = z.object({
  id: z.string(),
  type: z.literal('interactive_simulation'),
  title: z.string(),
  simulationKind: z.enum([
    'ai_ml_dl_classifier',
    'discriminative_vs_generative',
    'token_next_word_lab',
    'multimodal_pipeline_explorer',
    'agent_loop_stepper',
    'pattern_selector_matrix',
    'decision_explorer',
  ]),
  instructions: z.string(),
  isIllustrativeSimulation: z.boolean().default(true),
  decisions: z.array(z.object({
    prompt: z.string(),
    options: z.array(z.string()).min(2),
    correctIndex: z.number().int().nonnegative(),
    explanation: z.string(),
  })).optional(),
});

export const CodingExerciseBlockSchema = z.object({
  id: z.string(),
  type: z.literal('coding_exercise'),
  labId: z.string(),
  title: z.string(),
  summary: z.string(),
  assessmentType: z.enum(['formative_practice', 'official_graded']).default('formative_practice'),
});

export const QuizBlockSchema = z.object({
  id: z.string(),
  type: z.literal('quiz'),
  quizId: z.string(),
  title: z.string(),
  passThreshold: z.number().min(50).max(100).default(70),
  assessmentType: z.enum(['practice_quiz', 'official_assessment']).default('practice_quiz'),
});

export const FlashcardBlockSchema = z.object({
  id: z.string(),
  type: z.literal('flashcard'),
  cards: z.array(
    z.object({
      id: z.string(),
      front: z.string(),
      back: z.string(),
      skillTag: z.string(),
    })
  ),
});

export const ResourceBlockSchema = z.object({
  id: z.string(),
  type: z.literal('downloadable_resource'),
  title: z.string(),
  description: z.string(),
  format: z.enum(['pdf', 'markdown', 'cheat_sheet']),
  downloadKey: z.string(),
});

export const ExternalReferenceBlockSchema = z.object({
  id: z.string(),
  type: z.literal('external_reference'),
  items: z.array(
    z.object({
      title: z.string(),
      org: z.string(),
      url: z.string().url(),
      note: z.string(),
    })
  ),
});

export const ProjectTaskBlockSchema = z.object({
  id: z.string(),
  type: z.literal('project_task'),
  title: z.string(),
  scenario: z.string(),
  requirements: z.array(z.string()),
  deliverablePrompt: z.string(),
  checklist: z.array(z.string()),
  referenceSolution: z.string(),
  alternativeApproaches: z.array(z.string()),
});

export const ContentBlockSchema = z.discriminatedUnion('type', [
  TextBlockSchema,
  VideoBlockSchema,
  DiagramBlockSchema,
  CodeBlockSchema,
  SimulationBlockSchema,
  CodingExerciseBlockSchema,
  QuizBlockSchema,
  FlashcardBlockSchema,
  ResourceBlockSchema,
  ExternalReferenceBlockSchema,
  ProjectTaskBlockSchema,
]);

export type ContentBlock = z.infer<typeof ContentBlockSchema>;

export const GlossaryTermSchema = z.object({
  term: z.string(),
  simpleDefinition: z.string(),
  everydayExample: z.string(),
});

const LessonSourceSchema = z.object({
  id: z.string(),
  moduleId: z.string(),
  chapterId: z.string(),
  order: z.number().int().positive(),
  title: z.string(),
  estimatedMinutes: z.number().int().positive(),
  status: ContentStatusSchema,
  version: z.string(),
  objectives: z.array(z.string()).min(1),
  prerequisites: z.array(z.string()),
  skillTags: z.array(z.string()),
  summary: z.string(),
  keyTakeaways: z.array(z.string()).min(1),
  glossary: z.array(GlossaryTermSchema).min(1),
  commonMistakes: z.array(
    z.object({
      mistake: z.string(),
      fix: z.string(),
    })
  ),
  interviewQuestions: z.array(
    z.object({
      question: z.string(),
      answer: z.string(),
    })
  ),
  stages: z.object({
    discover: z.array(ContentBlockSchema).min(1),
    watch: z.array(ContentBlockSchema).min(1),
    understand: z.array(ContentBlockSchema).min(1),
    experiment: z.array(ContentBlockSchema).min(1),
    build: z.array(ContentBlockSchema).min(1),
    evaluate: z.array(ContentBlockSchema).min(1),
    apply: z.array(ContentBlockSchema).min(1),
    reflect: z.array(ContentBlockSchema).min(1),
  }),
});

const stageBlocks = z.array(ContentBlockSchema).min(1);
const LessonStagesSchema = z.object({
  learn: stageBlocks,
  explore: stageBlocks,
  practice: stageBlocks,
  challenge: stageBlocks,
  review: stageBlocks,
});

export type LessonSource = z.infer<typeof LessonSourceSchema>;
export type Lesson = Omit<LessonSource, 'stages'> & { stages: z.infer<typeof LessonStagesSchema> };

function groupLessonActivities(lesson: LessonSource): Lesson {
  return {
    ...lesson,
    stages: {
      learn: stageActivities('learn').flatMap(key => lesson.stages[key]),
      explore: stageActivities('explore').flatMap(key => lesson.stages[key]),
      practice: stageActivities('practice').flatMap(key => lesson.stages[key]),
      challenge: stageActivities('challenge').flatMap(key => lesson.stages[key]),
      review: stageActivities('review').flatMap(key => lesson.stages[key]),
    },
  };
}

// Older Firestore lesson documents remain readable without a destructive reseed.
export const LessonSchema = z.union([
  LessonSourceSchema.extend({ stages: LessonStagesSchema }),
  LessonSourceSchema.transform(groupLessonActivities),
]);

export const LabSchema = z.object({
  id: z.string(),
  moduleId: z.string(),
  lessonId: z.string(),
  title: z.string(),
  difficulty: z.enum(['guided', 'intermediate', 'independent']),
  executionMode: z.enum(['pyodide', 'colab', 'simulation']),
  assessmentType: z.enum(['formative_practice', 'official_graded']).default('formative_practice'),
  xpReward: z.number().int().positive(),
  prompt: z.string(),
  starterCodeGuide: z.array(z.string()).min(1),
  starterCode: z.string(),
  expectedOutput: z.string(),
  hints: z.array(z.string()).min(1),
  publicTests: z.array(
    z.object({
      name: z.string(),
      assertionCode: z.string(),
    })
  ),
  referenceSolution: z.string(),
});

export type LabDefinition = z.infer<typeof LabSchema>;

export const QuizQuestionSchema = z.object({
  id: z.string(),
  level: z.enum(['basic', 'intermediate', 'scenario', 'debug']),
  prompt: z.string(),
  codeSnippet: z.string().optional(),
  options: z.array(z.string()).min(2),
  skillTag: z.string(),
});

export const QuizAnswerKeySchema = z.object({
  quizId: z.string(),
  answers: z.record(
    z.string(),
    z.object({
      correctIndex: z.number().int().nonnegative(),
      explanation: z.string(),
    })
  ),
});

export const QuizSchema = z.object({
  id: z.string(),
  moduleId: z.string(),
  lessonId: z.string(),
  title: z.string(),
  assessmentType: z.enum(['practice_quiz', 'official_assessment']).default('practice_quiz'),
  passThreshold: z.number().int().min(50).max(100),
  xpReward: z.number().int().positive(),
  questions: z.array(QuizQuestionSchema).min(5),
});

export type QuizDefinition = z.infer<typeof QuizSchema>;
export type QuizAnswerKey = z.infer<typeof QuizAnswerKeySchema>;

export const VideoProductionPackageSchema = z.object({
  id: z.string(),
  lessonId: z.string(),
  videoTitle: z.string(),
  objectives: z.array(z.string()),
  suggestedDuration: z.string(),
  productionStatus: z.enum(['script_and_storyboard_ready', 'recorded', 'published']),
  narrationScript: z.string(),
  storyboardScenes: z.array(
    z.object({
      sceneNumber: z.number().int().positive(),
      timeRange: z.string(),
      visualInstructions: z.string(),
      animationRequirements: z.string(),
      onScreenText: z.string(),
      narrationCue: z.string(),
    })
  ),
  captionScriptVtt: z.string(),
  technicalReviewChecklist: z.array(z.string()),
});

export type VideoProductionPackage = z.infer<typeof VideoProductionPackageSchema>;

export const ManifestLessonSchema = z.object({
  id: z.string(),
  title: z.string(),
  order: z.number().int().positive(),
  estimatedMinutes: z.number().int().positive(),
  status: ContentStatusSchema,
  skillTags: z.array(z.string()),
});

export const ManifestChapterSchema = z.object({
  id: z.string(),
  title: z.string(),
  order: z.number().int().positive(),
  lessons: z.array(ManifestLessonSchema),
});

export const ManifestModuleSchema = z.object({
  id: z.string(),
  number: z.number().int().min(1).max(30),
  phaseId: z.string(),
  title: z.string(),
  summary: z.string(),
  topics: z.array(z.string()),
  tools: z.array(z.string()),
  targetLabsCount: z.number().int().nonnegative(),
  contentReadiness: z.enum(['complete', 'in_progress', 'planned']),
  chapters: z.array(ManifestChapterSchema),
});

export const ManifestPhaseSchema = z.object({
  id: z.string(),
  number: z.number().int().min(1).max(6),
  title: z.string(),
  subtitle: z.string(),
  weeksRange: z.string(),
  accentColor: z.enum(['violet', 'blue', 'cyan', 'emerald', 'amber', 'rose']),
  skillsAcquired: z.array(z.string()),
  projectMilestone: z.string(),
  modules: z.array(ManifestModuleSchema),
});

export const CourseManifestSchema = z.object({
  courseId: z.string(),
  title: z.string(),
  subtitle: z.string(),
  provider: z.string(),
  version: z.string(),
  status: ContentStatusSchema,
  targets: z.object({
    level: z.string(),
    durationWeeks: z.string(),
    totalModules: z.number().int(),
    targetLabs: z.string(),
    targetProjects: z.string(),
    languages: z.array(z.string()),
  }),
  phases: z.array(ManifestPhaseSchema).length(6),
});

export type CourseManifest = z.infer<typeof CourseManifestSchema>;
export type ManifestPhase = z.infer<typeof ManifestPhaseSchema>;
export type ManifestModule = z.infer<typeof ManifestModuleSchema>;
