import '@testing-library/jest-dom';
import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { ThemeProvider } from '@/adapters/themeAdapter';
import { CourseListingCard } from '@/components/landing/CourseListingCard';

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
