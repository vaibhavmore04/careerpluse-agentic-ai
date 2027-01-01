import '@testing-library/jest-dom';
import { describe, expect, it } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ThemeProvider } from '@/adapters/themeAdapter';
import { LearningProvider } from '@/services/learningStore';
import { InteractiveSkillTree } from '@/components/gamification/InteractiveSkillTree';
import { DailyChallenges } from '@/components/gamification/DailyChallenges';
import { StreakCalendar } from '@/components/gamification/StreakCalendar';
import { AchievementShowcase } from '@/components/gamification/AchievementShowcase';
import { DashboardPage } from '@/features/dashboard/DashboardPage';
import { WeeklyAnalytics } from '@/features/dashboard/WeeklyAnalytics';
import { activityDateKey, activeStreak, resolveActivityTimeZone, shiftActivityDate } from '@content/modules/activityDate';
import { AVAILABLE_ANSWER_KEYS, AVAILABLE_LABS, AVAILABLE_QUIZZES } from '@content/modules/available';
import { activityStreak, gradeQuiz, recordLab, recordQuiz, summarizeActivityDays, type ActivityProgress } from '@content/modules/progressActions';

describe('Gamification Components & Enhanced Dashboard', () => {
  it('shows weekly XP from daily aggregates and puts recorded missions on the learner’s local week', () => {
    render(<WeeklyAnalytics
      summary={{ today: '2026-12-14', days: {
        '2026-12-13': { count: 6, xp: 12 },
        '2026-12-14': { count: 4, xp: 7 },
      } }}
      progress={{ timeZone: 'Asia/Kolkata', weeklyGoalLessons: 3, activityHistory: [
        { id: 'lesson-completed:before', timestamp: '2026-12-13T18:29:00Z', type: 'stage', title: 'Sunday mission', xpDelta: 0, verifiedByFirebase: false },
        { id: 'lesson-completed:after', timestamp: '2026-12-13T18:30:00Z', type: 'stage', title: 'Monday mission', xpDelta: 0, verifiedByFirebase: false },
      ] }}
      setGoal={async () => {}}
    />);
    expect(screen.getByText('1/3 missions in recent history')).toBeInTheDocument();
    expect(screen.getByLabelText('Mon: 4 recorded activities')).toBeInTheDocument();
    expect(screen.getByLabelText('Tue: upcoming')).toBeInTheDocument();
    expect(screen.getAllByText('7')[0]).toBeInTheDocument();
  });

  it('keeps cleared daily challenges after recent activity rolls off and excludes failed quizzes', () => {
    const lab = AVAILABLE_LABS['lab-01-01'];
    const quiz = AVAILABLE_QUIZZES['quiz-01-01'];
    const grade = gradeQuiz(quiz, AVAILABLE_ANSWER_KEYS[quiz.id], {});
    const today = activityDateKey(new Date());
    let progress: ActivityProgress = recordLab({}, lab.lessonId, lab.id, lab.publicTests.length, lab.publicTests.length).next;
    for (let attempt = 0; attempt < 31; attempt++) {
      progress = { ...progress, ...recordQuiz(progress, quiz.lessonId, quiz, grade, false).next };
    }
    expect(progress.activityHistory?.length).toBe(30);
    const day = summarizeActivityDays(progress.activityHistory ?? [], progress.activityDays, progress.activityBuckets)[today];
    expect(day.lab).toBe(true);
    expect(day.quiz).toBe(undefined);
  });

  it('counts a repeated lab on a new UTC day without granting more XP', () => {
    const lab = AVAILABLE_LABS['lab-01-01'];
    const today = activityDateKey(new Date());
    const yesterday = shiftActivityDate(today, -1);
    const { next, result } = recordLab(
      { passedLabIds: [lab.id], lastActiveDate: yesterday, streakDays: 3 },
      lab.lessonId, lab.id, lab.publicTests.length, lab.publicTests.length,
    );
    expect(result.xpAwarded).toBe(0);
    expect('streakDays' in next && next.streakDays).toBe(4);
    expect(activeStreak(4, today, shiftActivityDate(today, 1))).toBe(4);
    expect(activeStreak(4, today, shiftActivityDate(today, 2))).toBe(0);
  });

  it('uses local midnight in fractional-offset and daylight-saving timezones', () => {
    const day = (instant: string, zone: string) => activityDateKey(new Date(instant), zone);
    expect(day('2026-12-14T18:29:59Z', 'Asia/Kolkata')).toBe('2026-12-14');
    expect(day('2026-12-14T18:30:00Z', 'Asia/Kolkata')).toBe('2026-12-15');
    expect(day('2026-12-14T18:15:00Z', 'Asia/Kathmandu')).toBe('2026-12-15');
    expect(day('2026-03-08T07:59:59Z', 'America/Los_Angeles')).toBe('2026-03-07');
    expect(day('2026-03-08T08:00:00Z', 'America/Los_Angeles')).toBe('2026-03-08');
    expect(day('2026-03-09T07:00:00Z', 'America/Los_Angeles')).toBe('2026-03-09');
    expect(resolveActivityTimeZone('Not/AZone')).toBe('UTC');
  });

  it('regroups timed legacy activity without double-counting or losing older daily totals', () => {
    const history = [{
      id: 'lab', timestamp: '2026-12-14T18:31:00Z', type: 'lab' as const, title: 'Lab passed',
      xpDelta: 2, courseXP: true as const, verifiedByFirebase: false,
    }];
    const legacy = [{ date: '2026-12-14', count: 1, xp: 2, lab: true as const }, { date: '2026-12-13', count: 5, xp: 3 }];
    const days = summarizeActivityDays(history, legacy, undefined, 'Asia/Kolkata');
    expect(days['2026-12-14']).toBe(undefined);
    expect(days['2026-12-15'].xp).toBe(2);
    expect(days['2026-12-15'].lab).toBe(true);
    expect(days['2026-12-13'].count).toBe(5);
  });

  it('does not record the same-day lab again after switching timezone', () => {
    const lab = AVAILABLE_LABS['lab-01-01'];
    const count = lab.publicTests.length;
    const first = recordLab({ timeZone: 'Asia/Kolkata' }, lab.lessonId, lab.id, count, count);
    const replay = recordLab({ ...first.next, timeZone: 'America/Los_Angeles' }, lab.lessonId, lab.id, count, count);
    expect(replay.result.xpAwarded).toBe(0);
    expect(Object.keys(replay.next).length).toBe(0);
  });

  it('recalculates a streak when two recorded days become one in the new timezone', () => {
    const progress: ActivityProgress = {
      streakDays: 2, streakTimeZone: 'Asia/Kolkata', lastActivityAt: '2026-12-14T18:32:00Z',
      activityBuckets: [
        { start: Date.parse('2026-12-14T18:15:00Z'), count: 1, xp: 0, stage: true },
        { start: Date.parse('2026-12-14T18:30:00Z'), count: 1, xp: 0, stage: true },
      ],
    };
    expect(activityStreak(progress, 'America/Los_Angeles')).toBe(1);
    expect(activityStreak(progress, 'Asia/Kolkata')).toBe(2);
  });

  it('renders InteractiveSkillTree and updates selected skill inspector', () => {
    render(
      <MemoryRouter>
        <InteractiveSkillTree
          skillScores={{ 'ai-foundations': 85, 'llm-basics': 45 }}
          resumeHref="/learn/mod-01/les-01-01"
        />
      </MemoryRouter>
    );

    expect(screen.getByText('Interactive AI Skill Tree')).toBeInTheDocument();
    expect(screen.getByText('1/9 Verified')).toBeInTheDocument();

    fireEvent.click(screen.getByText('LLM Mechanics'));
    expect(screen.getByText('Builder · 45%')).toBeInTheDocument();
  });

  it('tracks DailyChallenges strictly from real today activityHistory', () => {
    const nowIso = new Date().toISOString();
    render(
      <MemoryRouter>
        <DailyChallenges
          activityHistory={[
            {
              id: 'evt-1',
              timestamp: nowIso,
              type: 'stage',
              title: 'Stage Discover',
              xpDelta: 5,
              verifiedByFirebase: false,
            },
          ]}
          unlockedModuleIds={['mod-01']}
          completedLessonIds={[]}
          resumeHref="/learn/mod-01/les-01-01"
        />
      </MemoryRouter>
    );

    expect(screen.getByText('1/3 Today')).toBeInTheDocument();
    expect(screen.getByText('Cleared')).toBeInTheDocument();
  });

  it('renders StreakCalendar with 28 days and real streak count', () => {
    render(
      <StreakCalendar
        streakDays={3}
        activityHistory={[
          {
            id: 'evt-1',
            timestamp: new Date().toISOString(),
            type: 'lab',
            title: 'Lab Passed',
            xpDelta: 10,
            verifiedByFirebase: false,
          },
        ]}
      />
    );

    expect(screen.getByText('3d Streak')).toBeInTheDocument();
    expect(screen.getByText('1/28 active days')).toBeInTheDocument();
  });

  it('filters AchievementShowcase between All, Unlocked, and Locked', () => {
    render(
      <AchievementShowcase
        progress={{
          enrolled: true,
          progressionMode: 'guided',
          completedLessonIds: ['les-01-01'],
          currentModuleId: 'mod-01',
          currentLessonId: 'les-01-02',
          stageProgressMap: {},
          appliedLessonIds: [],
          passedQuizIds: [],
          passedLabIds: ['lab-01-01'],
          weakSkillTags: [],
          applySubmissions: {},
          personalReflections: {},
          weeklyGoalLessons: 3,
          xpTotal: 50,
          level: 1,
          streakDays: 1,
          lastActiveDate: null,
          earnedBadges: ['first-lesson-loop'],
          skillScores: {},
          notesByLesson: {},
          activityHistory: [],
        }}
        completedModuleIds={[]}
      />
    );

    expect(screen.getByText('AI Loop Pioneer')).toBeInTheDocument();
    expect(screen.getByText('AI Master')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'unlocked' }));
    expect(screen.getByText('AI Loop Pioneer')).toBeInTheDocument();
  });

  it('renders DashboardPage organized into clickable sections with dedicated views', () => {
    const qc = new QueryClient({ defaultOptions: { queries: { gcTime: 0, retry: false } } });
    render(
      <QueryClientProvider client={qc}>
        <MemoryRouter>
          <ThemeProvider>
            <LearningProvider>
              <DashboardPage />
            </LearningProvider>
          </ThemeProvider>
        </MemoryRouter>
      </QueryClientProvider>
    );

    // Overview is shown by default, and other sections are not rendered on the same page
    expect(screen.getByRole('heading', { name: 'Your learning HQ' })).toBeInTheDocument();
    expect(screen.getByText('Next Objectives')).toBeInTheDocument();
    expect(screen.getByText('Smart Recommendations')).toBeInTheDocument();
    expect(screen.getByText('Personal Learning Goal')).toBeInTheDocument();
    expect(screen.queryByText('Daily Challenges')).toBe(null);
    expect(screen.queryByText('Learning Streak Calendar')).toBe(null);

    // My Learning
    fireEvent.click(screen.getByRole('tab', { name: 'My Learning' }));
    expect(screen.getByText('My Learning Roadmap')).toBeInTheDocument();
    expect(screen.getByText('Notes, Bookmarks & Revision Center')).toBeInTheDocument();
    expect(screen.getByText('Interactive AI Skill Tree')).toBeInTheDocument();

    // Challenges & Games
    fireEvent.click(screen.getByRole('tab', { name: 'Challenges & Games' }));
    expect(screen.getByText('Daily Challenges')).toBeInTheDocument();
    expect(screen.getByText('AI Game Arena')).toBeInTheDocument();
    expect(screen.getByText('Agent Detective, AI Riddles & Debugging Arena')).toBeInTheDocument();

    // Achievements
    fireEvent.click(screen.getByRole('tab', { name: 'Achievements' }));
    expect(screen.getByText('Course Completion Certificate')).toBeInTheDocument();
    expect(screen.getByText('Achievement Timeline')).toBeInTheDocument();
    expect(screen.getByText('Shareable Profile')).toBeInTheDocument();
    expect(screen.getByText('Animated Achievement Showcase')).toBeInTheDocument();

    // My Activity
    fireEvent.click(screen.getByRole('tab', { name: 'My Activity' }));
    expect(screen.getByText('Mistake & Weak-Topic Tracker')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'My Activity' })).toBeInTheDocument();

    // Learning Analytics
    fireEvent.click(screen.getByRole('tab', { name: 'Learning Analytics' }));
    expect(screen.getByText('Learning Streak Calendar')).toBeInTheDocument();
    expect(screen.getByText('Weekly learning')).toBeInTheDocument();
    expect(screen.getByText('Skill Proficiency Map')).toBeInTheDocument();
    expect(screen.getByText('Topic-Wise Performance')).toBeInTheDocument();
  });
});
