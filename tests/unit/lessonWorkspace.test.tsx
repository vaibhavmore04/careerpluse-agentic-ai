import { createBoard, directions, initialGameState, moduleGames, moveRobot } from '@/features/lesson-workspace/moduleGameEngine';
import type { Direction } from '@/features/lesson-workspace/moduleGameEngine';
import { AVAILABLE_LESSONS } from '@content/modules/available';
import { enrichStudioLesson } from '@content/modules/enrichStudioLesson';
import { getStudioStudy } from '@content/modules/studioStudy';
import { buildLessonStudyPdfBlob } from '@/lib/pdfGenerator';
import '@testing-library/jest-dom';
import { describe, expect, it } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ThemeProvider } from '@/adapters/themeAdapter';
import { LearningProvider } from '@/services/learningStore';
import { LessonWorkspacePage } from '@/features/lesson-workspace/LessonWorkspacePage';

describe('LessonWorkspacePage Five-Stage Learning Loop', () => {
  it('has two solvable visual game levels in every module', () => {
    expect(Object.keys(moduleGames)).toHaveLength(30);
    for (const [module, mission] of Object.entries(moduleGames)) {
      for (const level of [0, 1]) {
        const board = createBoard(Number(module), level);
        const queue = [initialGameState(board)];
        const seen = new Set<string>();
        let won = false;
        while (queue.length) {
          const state = queue.shift()!;
          if (state.outcome === 'won') {
            won = true;
            break;
          }
          if (state.outcome === 'lost') continue;
          const key = [state.position, state.collected, state.rotation, state.compressed, state.powered, state.moves].join(':');
          if (seen.has(key)) continue;
          seen.add(key);
          queue.push({ ...state, rotation: (state.rotation + 1) % 4 });
          for (const direction of Object.keys(directions) as Direction[]) {
            const moved = moveRobot(board, mission, state, direction);
            if (moved.position !== state.position) queue.push(moved);
          }
        }
        if (!won) throw new Error(`No valid route for module ${module}, level ${level + 1}`);
      }
    }
  });

  it('does not let the robot bypass conduit rotation or skip a prerequisite', () => {
    const mission = moduleGames[1];
    const board = createBoard(1, 0);
    const start = initialGameState(board);
    expect(moveRobot(board, mission, start, 'E').position).toBe(start.position);
    const aligned = moveRobot(board, mission, { ...start, rotation: 2 }, 'E');
    expect(aligned.position === start.position).toBe(false);
    const early = moveRobot(board, mission, { ...start, position: 8 }, 'E');
    expect(early.collected).toBe(0);
    expect(early.feedback.includes('Prerequisite missing')).toBe(true);
  });

  it('provides original study checks and verified reading across the published curriculum', () => {
    const modules = new Set<string>();
    for (const lesson of AVAILABLE_LESSONS) {
      const study = getStudioStudy(lesson.moduleId, lesson.order);
      const enriched = enrichStudioLesson(lesson);
      expect(study?.references.length).toBeGreaterThan(0);
      expect(enriched.stages.learn.some(block => block.id === 'studio-worked-check')).toBe(true);
      expect(enrichStudioLesson(enriched)).toBe(enriched);
      expect(enriched.stages.practice).toBe(lesson.stages.practice);
      expect(enriched.stages.challenge).toBe(lesson.stages.challenge);
      if (lesson.order === 1) {
        expect(new Set(study?.game.steps).size).toBe(4);
        modules.add(lesson.moduleId);
      }
    }
    expect(AVAILABLE_LESSONS).toHaveLength(93);
    expect(modules.size).toBe(30);
  });

  it('includes clickable source links in the exported lesson PDF', async () => {
    const source = await buildLessonStudyPdfBlob(AVAILABLE_LESSONS[0]).text();
    expect(source.includes('/Subtype /Link')).toBe(true);
    expect(source.includes('https://nptel.ac.in/courses/106106139')).toBe(true);
    expect(source.includes('Worked concept check')).toBe(true);
  });

  it('does not render a locked lesson when its direct URL is opened', () => {
    const client = new QueryClient({ defaultOptions: { queries: { gcTime: 0, retry: false } } });
    render(
      <QueryClientProvider client={client}>
        <MemoryRouter initialEntries={['/learn/mod-02/les-02-02']}>
          <ThemeProvider>
            <LearningProvider>
              <Routes>
                <Route path="/learn/:moduleId/:lessonId" element={<LessonWorkspacePage />} />
              </Routes>
            </LearningProvider>
          </ThemeProvider>
        </MemoryRouter>
      </QueryClientProvider>
    );
    expect(screen.getByRole('heading', { name: 'Module 02 is locked' })).toBeInTheDocument();
    expect(screen.queryByText('Learn')).toBe(null);
  });

  it('renders Module 01 Lesson 1, switches stages, and toggles Focus Mode', () => {
    const qc = new QueryClient({ defaultOptions: { queries: { gcTime: 0, retry: false } } });
    render(
      <QueryClientProvider client={qc}>
        <MemoryRouter initialEntries={['/learn/mod-01/les-01-01']}>
          <ThemeProvider>
            <LearningProvider>
              <Routes>
                <Route path="/learn/:moduleId/:lessonId" element={<LessonWorkspacePage />} />
              </Routes>
            </LearningProvider>
          </ThemeProvider>
        </MemoryRouter>
      </QueryClientProvider>
    );

    expect(
      screen.getByRole('heading', { name: /AI vs\. Machine Learning vs\. Deep Learning/i })
    ).toBeInTheDocument();
    expect(screen.getByText('Learn')).toBeInTheDocument();
    expect(screen.getByText('Review')).toBeInTheDocument();

    fireEvent.click(screen.getByText('Challenge'));
    expect(screen.getByText('Checkpoint: AI vs. ML vs. Deep Learning')).toBeInTheDocument();

    fireEvent.click(screen.getByText('Review'));
    expect(screen.getByText('Lesson Glossary')).toBeInTheDocument();

    fireEvent.click(screen.getByText('Focus Mode'));
    expect(screen.getByText('Exit Focus Mode')).toBeInTheDocument();
  });
});
