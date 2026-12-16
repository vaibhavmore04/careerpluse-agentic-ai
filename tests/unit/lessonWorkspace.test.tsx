import '@testing-library/jest-dom';
import { describe, expect, it } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ThemeProvider } from '@/adapters/themeAdapter';
import { LearningProvider } from '@/services/learningStore';
import { LessonWorkspacePage } from '@/features/lesson-workspace/LessonWorkspacePage';

describe('LessonWorkspacePage 8-Stage Learning Loop', () => {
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
    expect(screen.queryByText('Discover')).toBe(null);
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
    expect(screen.getByText('Discover')).toBeInTheDocument();
    expect(screen.getByText('Reflect')).toBeInTheDocument();

    fireEvent.click(screen.getByText('Evaluate'));
    expect(screen.getByText('Checkpoint: AI vs. ML vs. Deep Learning')).toBeInTheDocument();

    fireEvent.click(screen.getByText('Reflect'));
    expect(screen.getByText('Lesson Glossary')).toBeInTheDocument();

    fireEvent.click(screen.getByText('Focus Mode'));
    expect(screen.getByText('Exit Focus Mode')).toBeInTheDocument();
  });
});
