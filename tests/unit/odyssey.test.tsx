import '@testing-library/jest-dom';
import { describe, expect, it } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { COURSE_MANIFEST } from '@content/manifest/courseManifest';
import { ThemeProvider } from '@/adapters/themeAdapter';
import { LearningProvider } from '@/services/learningStore';
import { AIOdysseyMap } from '@/components/odyssey/AIOdysseyMap';
import { RoadmapPage } from '@/features/roadmap/RoadmapPage';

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

describe('AIOdysseyMap UI (Mission Map Only)', () => {
  it('renders 6 floating worlds, 30 checkpoints, explorer avatar, Boss Battles, and Final Mastery Tower', () => {
    render(
      <MemoryRouter>
        <ThemeProvider>
          <AIOdysseyMap phases={COURSE_MANIFEST.phases} progress={MOCK_PROGRESS} mode="roadmap" />
        </ThemeProvider>
      </MemoryRouter>
    );

    expect(screen.getByText('Neural Archipelago')).toBeInTheDocument();
    expect(screen.getByText('Mastery Summit')).toBeInTheDocument();
    expect(screen.getByText('M01')).toBeInTheDocument();
    expect(screen.getByText('M30')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Module 02:/i }));
    expect(screen.getByText('Complete Module 01 Boss Battle')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Final Mastery Tower/i }));
    expect(screen.getByText(/Ascend the Final Mastery Tower at 1,000 XP/i)).toBeInTheDocument();
  });

  it('integrates into RoadmapPage Mission Map via AI Odyssey Map view', () => {
    const qc = new QueryClient({ defaultOptions: { queries: { gcTime: 0, retry: false } } });
    render(
      <QueryClientProvider client={qc}>
        <MemoryRouter>
          <ThemeProvider>
            <LearningProvider>
              <RoadmapPage />
            </LearningProvider>
          </ThemeProvider>
        </MemoryRouter>
      </QueryClientProvider>
    );

    fireEvent.click(screen.getByRole('button', { name: 'AI Odyssey Map' }));
    expect(screen.getByText('AI Odyssey Adventure Map')).toBeInTheDocument();
    expect(screen.getByText('Neural Archipelago')).toBeInTheDocument();
  });
});
