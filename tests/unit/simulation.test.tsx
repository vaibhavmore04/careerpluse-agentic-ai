import '@testing-library/jest-dom';
import { describe, expect, it } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { InteractiveSimulation } from '@/features/workbenches/InteractiveSimulation';

describe('InteractiveSimulation', () => {
  it('updates recommended AI pattern when checkboxes are toggled', () => {
    render(
      <InteractiveSimulation
        block={{
          id: 'sim-test',
          type: 'interactive_simulation',
          title: 'Pattern Matrix',
          simulationKind: 'pattern_selector_matrix',
          instructions: 'Toggle constraints.',
          isIllustrativeSimulation: true,
        }}
      />
    );

    expect(screen.getByText('RAG Pipeline')).toBeInTheDocument();

    const toolsCheckbox = screen.getByLabelText('Needs External Tools/APIs');
    fireEvent.click(toolsCheckbox);
    expect(screen.getByText('AI Agent (+ Optional RAG)')).toBeInTheDocument();
  });
});
