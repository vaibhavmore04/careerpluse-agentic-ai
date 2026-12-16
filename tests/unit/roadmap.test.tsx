import '@testing-library/jest-dom';
import { describe, expect, it } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ThemeProvider } from '@/adapters/themeAdapter';
import { LearningProvider } from '@/services/learningStore';
import { RoadmapPage } from '@/features/roadmap/RoadmapPage';

function renderRoadmap() {
  const qc = new QueryClient({ defaultOptions: { queries: { gcTime: 0, retry: false } } });
  return render(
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
}

describe('RoadmapPage UI', () => {
  it('renders Visual Learning Journey and Detailed Curriculum search', () => {
    renderRoadmap();

    expect(screen.getByText('30-Module Agentic AI & GenAI Roadmap')).toBeInTheDocument();
    expect(screen.getByText('Visual Learning Journey')).toBeInTheDocument();
    expect(screen.getByText('AI Foundations')).toBeInTheDocument();

    const searchInput = screen.getByPlaceholderText(/Search topic or tool/i);
    fireEvent.change(searchInput, { target: { value: 'Deployment & Scaling' } });
    expect(screen.getByText('Deployment & Scaling')).toBeInTheDocument();
  });

  it('supports two-level phase navigation, locked phase inspection, and Back/Next controls', () => {
    renderRoadmap();

    // Level 1: 6 phase cards visible
    expect(screen.getByText('Open Phase 1')).toBeInTheDocument();
    expect(screen.getByText('Open Phase 2')).toBeInTheDocument();

    // Click Phase 2 (locked) to open Level 2 detail view
    fireEvent.click(screen.getByText('Open Phase 2'));
    expect(screen.getByText('Back to All Phases')).toBeInTheDocument();
    expect(screen.getByText(/You are inspecting a locked phase/i)).toBeInTheDocument();
    expect(screen.getByText('Requires Module 05 Boss Battle')).toBeInTheDocument();

    // Navigate with Previous Phase -> Phase 1
    fireEvent.click(screen.getByText('Previous Phase'));
    expect(screen.getByText('AI & GenAI Foundations')).toBeInTheDocument();
    expect(screen.getByText('Start')).toBeInTheDocument();

    // Back to Level 1 grid
    fireEvent.click(screen.getByText('Back to All Phases'));
    expect(screen.getByText('Open Phase 6')).toBeInTheDocument();
  });
});
