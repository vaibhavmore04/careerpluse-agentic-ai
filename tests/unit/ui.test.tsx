import '@testing-library/jest-dom';
import { describe, expect, it } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { ThemeProvider } from '@/adapters/themeAdapter';
import { LearningProvider } from '@/services/learningStore';
import { COURSE_MANIFEST } from '@content/manifest/courseManifest';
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

    // Dev-only Preview Certificate toggle (when DEV is truthy)
    const previewBtn = screen.queryByRole('button', { name: /Preview Certificate/i });
    if (previewBtn) {
      fireEvent.click(previewBtn);
      expect(screen.getByText('CP-AIM-SAMPLE01')).toBeInTheDocument();
      expect(screen.getByText('Locked')).toBeInTheDocument();
    }
  });

  it('builds a valid landscape PDF 1.4 certificate blob in memory without downloading', async () => {
    const blob = buildCourseCertificatePdfBlob({
      certId: 'CP-AIM-TEST1234',
      uid: 'user-1',
      studentName: 'Ada Lovelace',
      courseId: 'agentic-genai-master',
      courseTitle: 'Master Program in Agentic AI & Generative AI',
      achievement: 'AI Master',
      xpEarned: 1000,
      modulesCompleted: 30,
      issuedAt: '2026-12-14T10:00:00.000Z',
      verifiedByFirebase: true,
    });

    expect(blob.type).toBe('application/pdf');
    const text = await blob.text();
    expect(text.startsWith('%PDF-1.4')).toBe(true);
    expect(text.includes('/MediaBox [0 0 792 612]')).toBe(true);
    expect(text.includes('Ada Lovelace')).toBe(true);
    expect(text.includes('CP-AIM-TEST1234')).toBe(true);
  });
});
