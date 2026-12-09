import '@testing-library/jest-dom';
import { describe, expect, it } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ThemeProvider } from '@/adapters/themeAdapter';
import { LearningProvider } from '@/services/learningStore';
import { RoadmapPage } from '@/features/roadmap/RoadmapPage';

describe('RoadmapPage UI', () => {
  it('renders Visual Learning Journey and Detailed Curriculum search', () => {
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

    expect(screen.getByText('30-Module Agentic AI & GenAI Roadmap')).toBeInTheDocument();
    expect(screen.getByText('Visual Learning Journey')).toBeInTheDocument();
    expect(screen.getByText('AI & GenAI Foundations')).toBeInTheDocument();

    const searchInput = screen.getByPlaceholderText(/Search topic or tool/i);
    fireEvent.change(searchInput, { target: { value: 'Deployment & Scaling' } });
    expect(screen.getByText('Deployment & Scaling')).toBeInTheDocument();
  });
});
