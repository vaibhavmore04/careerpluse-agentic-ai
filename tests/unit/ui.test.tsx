import { CERTIFICATION } from '@content/modules/certification';
import '@testing-library/jest-dom';
import { describe, expect, it } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { ThemeProvider } from '@/adapters/themeAdapter';
import { LearningProvider } from '@/services/learningStore';
import { COURSE_MANIFEST } from '@content/manifest/courseManifest';
import { AVAILABLE_LABS, AVAILABLE_LESSONS, AVAILABLE_QUIZZES } from '@content/modules/available';
import { LessonActivityKeySchema } from '@content/schemas/curriculum';
import { AppShell } from '@/components/layout/AppShell';
import { CourseListingCard } from '@/components/landing/CourseListingCard';
import { LandingJourneyMap } from '@/components/landing/LandingJourneyMap';
import { CourseCertificateSection } from '@/features/profile/CourseCertificateSection';
import { buildCourseCertificatePdfBlob } from '@/lib/pdfGenerator';

const MOCK_PROGRESS = {
  enrolled: false,
  progressionMode: 'guided' as const,
  completedLessonIds: [],
  currentModuleId: 'mod-01',
  currentLessonId: 'les-01-01',
  stageProgressMap: {},
  appliedLessonIds: [],
  passedQuizIds: [],
  passedLabIds: [],
  weakSkillTags: [],
  applySubmissions: {},
  personalReflections: {},
  weeklyGoalLessons: 3,
  xpTotal: 0,
  level: 1,
  streakDays: 0,
  lastActiveDate: null,
  earnedBadges: [],
  skillScores: {},
  notesByLesson: {},
  activityHistory: [],
};

describe('CourseListingCard UI', () => {
  it('renders title, duration, and 30-module count clearly', () => {
    render(
      <MemoryRouter>
        <ThemeProvider>
          <CourseListingCard />
        </ThemeProvider>
      </MemoryRouter>
    );
    expect(
      screen.getByText('Master Program in Agentic AI & Generative AI')
    ).toBeInTheDocument();
    expect(screen.getByText('30 Modules')).toBeInTheDocument();
    expect(screen.getByText('20–28 Weeks')).toBeInTheDocument();
  });
});

describe('LandingJourneyMap UI', () => {
  it('celebrates a newly earned unlock without celebrating restored progress', () => {
    const lessonIds = AVAILABLE_LESSONS.filter(lesson => lesson.moduleId === 'mod-01').map(lesson => lesson.id);
    const stages = LessonActivityKeySchema.options;
    const completedFirstModule = {
      ...MOCK_PROGRESS,
      stageProgressMap: Object.fromEntries(lessonIds.map(id => [id, stages])),
      appliedLessonIds: lessonIds,
      passedLabIds: Object.values(AVAILABLE_LABS).filter(lab => lab.moduleId === 'mod-01').map(lab => lab.id),
      passedQuizIds: [
        ...Object.values(AVAILABLE_QUIZZES).filter(quiz => quiz.moduleId === 'mod-01').map(quiz => quiz.id),
        'final-mod-01',
      ],
    };
    const journey = (progress: typeof MOCK_PROGRESS | typeof completedFirstModule, scope: string | null) => (
      <MemoryRouter>
        <LandingJourneyMap phases={COURSE_MANIFEST.phases} progress={progress} progressScope={scope} />
      </MemoryRouter>
    );
    const view = render(journey(MOCK_PROGRESS, null));
    view.rerender(journey(completedFirstModule, 'first-account'));
    expect(screen.queryByText('New module unlocked!')).toBe(null);
    view.rerender(journey(MOCK_PROGRESS, 'second-account'));
    expect(screen.queryByText('New module unlocked!')).toBe(null);
    view.rerender(journey(completedFirstModule, 'second-account'));
    expect(screen.getByText('New module unlocked!')).toBeInTheDocument();
  });

  it('renders all 6 connected phase nodes and smoothly switches selected phase details', () => {
    render(
      <MemoryRouter>
        <ThemeProvider>
          <LandingJourneyMap phases={COURSE_MANIFEST.phases} progress={MOCK_PROGRESS} />
        </ThemeProvider>
      </MemoryRouter>
    );

    expect(screen.getByText('Six Progressive Engineering Phases')).toBeInTheDocument();
    expect(screen.getByText('Explore Phase 1')).toBeInTheDocument();

    // Select Phase 2 while all 6 nodes remain visible
    fireEvent.click(screen.getByText(COURSE_MANIFEST.phases[1].title));
    expect(screen.getByText('Explore Phase 2')).toBeInTheDocument();
    expect(screen.getByText('M06')).toBeInTheDocument();
    expect(screen.getByText('M10')).toBeInTheDocument();
  });
});

describe('AppShell Navbar UI', () => {
  it('renders renamed nav links without AI Academy badge and moves Local Demo Mode into profile dropdown', () => {
    render(
      <MemoryRouter>
        <ThemeProvider>
          <LearningProvider>
            <AppShell>
              <div>Page Body</div>
            </AppShell>
          </LearningProvider>
        </ThemeProvider>
      </MemoryRouter>
    );

    expect(screen.queryByText('AI Academy')).toBe(null);
    expect(screen.getAllByText('Home').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Mission Map').length).toBeGreaterThan(0);
    expect(screen.getAllByText('AI Lab').length).toBeGreaterThan(0);
    expect(screen.queryByText('Local Demo Mode')).toBe(null);

    fireEvent.click(screen.getByRole('button', { name: /Profile menu/i }));
    expect(screen.getByText('Local Demo Mode')).toBeInTheDocument();
    expect(screen.getByText('Student Profile & Badges')).toBeInTheDocument();
  });
});

describe('Course Completion Certificate & In-Memory PDF', () => {
  it('keeps certificate locked with live progress when course is incomplete', () => {
    render(
      <MemoryRouter>
        <ThemeProvider>
          <LearningProvider>
            <CourseCertificateSection />
          </LearningProvider>
        </ThemeProvider>
      </MemoryRouter>
    );

    expect(screen.getByText('Course Completion Certificate')).toBeInTheDocument();
    expect(screen.getByText('Locked')).toBeInTheDocument();
    expect(screen.getAllByText('0/30')).toHaveLength(2);
    expect(screen.getByText('0/1000')).toBeInTheDocument();

    // The sample is available without unlocking issuance.
    const previewBtn = screen.queryByRole('button', { name: /Preview Sample Certificate/i });
    if (previewBtn) {
      fireEvent.click(previewBtn);
      expect(screen.getByText(/NOT A CREDENTIAL/)).toBeInTheDocument();
      expect(screen.getByText('Locked')).toBeInTheDocument();
    }
  });

  it('builds a valid landscape PDF 1.4 certificate blob in memory without downloading', async () => {
    const blob = buildCourseCertificatePdfBlob({
      ...CERTIFICATION,
      certId: 'CP-AIM-ABCDEF0123',
      studentName: 'Ada Lovelace',
      issuedAt: '2026-12-14T10:00:00.000Z',
      status: 'valid',
      issuerMode: 'emulator',
      verificationUrl: 'http://localhost:5173/verify/CP-AIM-ABCDEF0123',
    });

    expect(blob.type).toBe('application/pdf');
    const text = await blob.text();
    expect(text.startsWith('%PDF-1.4')).toBe(true);
    expect(text.includes('/MediaBox [0 0 792 612]')).toBe(true);
    expect(text.includes('Ada Lovelace')).toBe(true);
    expect(text.includes('CP-AIM-ABCDEF0123')).toBe(true);
  });
});
