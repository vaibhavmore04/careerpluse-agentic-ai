# System Architecture — CareerPluse Agentic AI & Generative AI

## Frontend Architecture
- **Core:** React 18 + TypeScript + React Router + TanStack Query + Tailwind CSS.
- **Adapter Layer (`src/adapters/`):**
  - `firebaseAdapter.ts`: Accepts either a host `FirebaseApp` injected by `careerpluse.in` or standalone `.env` + Firebase Emulator ports (`Auth:9099`, `Firestore:8080`, `Functions:5001`, `Storage:9199`).
  - `themeAdapter.tsx`: Manages Dark/Light semantic CSS variables for the original theme.
- **Data-Driven Workspace (`src/features/lesson-workspace/`):**
  - `LessonWorkspacePage.tsx` reads any `moduleId` and `lessonId` from `src/services/contentService.ts` (published Firestore curriculum or the bundled lesson registry) and renders Learn, Explore, Practice, Challenge, and Review without hardcoding Module 01.
- **Safe Client-Side Python Execution (`src/lib/pythonWorker.ts`):**
  - Runs Pyodide in a dedicated Web Worker. CDN initialization has a separate deadline; each execution is limited to 15 seconds and uses fresh Python globals.
  - Browser-run labs are strictly classified as `formative_practice` and never trusted for official certification.
- **PDF Generation (`src/lib/pdfGenerator.ts`):**
  - Generates valid multi-page PDF 1.4 documents client-side containing lesson summary, objectives, glossary, key takeaways, common mistakes, and interview Q&As.

## Firebase Backend Architecture
- **Spark submission:** Email/Password Auth, public curriculum/media references, and private per-student notes and practice progress in Firestore. Practice transactions do not write to verified progress or certification collections.
- **`firestore.rules`:** Default-deny root, custom-claim RBAC (`student | reviewer | admin`), owner isolation on `users/{uid}`, server-only locks on `progress`, `quiz_attempts`, `lab_submissions`, `quiz_answer_keys`, `lab_solutions_private`, `ai_usage_quotas`, and `certificates`.
- **`storage.rules`:** Public read for `public/courses/**` (admin write only), size/MIME-restricted (`<= 5MB`, PDF/image) owner writes for `submissions/{uid}/projects/**`, server-only writes for `certificates/**`.
- **`functions/src/index.ts`:**
  - `completeLessonStage`: Transactional XP, streaks, skill scores, and activity history updates.
  - The five stages project existing activity evidence at read time. Grouped completion validates and writes only missing evidence in one transaction, so old records need no bulk rewrite. Existing XP awards, including per-module integer rounding, are unchanged. Deploy the callable before publishing a client that sends grouped stage keys.
  - `submitQuizAttempt`: Server-side grading against `quiz_answer_keys` (hidden from clients), weak-topic tags, duplicate XP prevention.
  - `submitLabPass`: Records formative practice lab completions (`official_graded` labs reject client-reported pass payloads).
  - `askLessonTutor`: Rate-limited (`20/day` in `ai_usage_quotas`), prompt-injection delimited Gemini proxy with simulation fallback when `GEMINI_API_KEY` is unset.
