import { useState } from 'react';
import { Card } from '@/components/ui/Primitives';

type Decision = {
  title: string;
  prompt: string;
  options: readonly string[];
  correct: number;
  explanations: readonly string[];
};

const rounds: Record<string, readonly Decision[]> = {
  'mod-01': [
    {
      title: 'AI classification',
      prompt: 'A fixed rule checks whether an ID contains ten digits. Which category best fits the mechanism?',
      options: ['Learned classifier', 'Hand-written rule', 'Deep generative model'],
      correct: 1,
      explanations: ['It does not learn from labeled examples.', 'The test was explicitly written and has no trained parameters.', 'It produces no new content and uses no neural network.'],
    },
    {
      title: 'AI classification',
      prompt: 'A multilayer neural network learns to label sample photos. What is the most specific category?',
      options: ['Deep learning classifier', 'Hand-written rule', 'Text generator'],
      correct: 0,
      explanations: ['A multilayer neural classifier is a specific form of machine learning.', 'The parameters are learned rather than specified as a fixed rule.', 'Its output is a class label, not generated text.'],
    },
  ],
  'mod-04': [{
    title: 'Token packing',
    prompt: 'Fit the most evidence into a toy 80-token window. Instructions and question use 24; reserve another 24 for the output.',
    options: ['40-token passage', '24-token passage', '32-token passage'],
    correct: 2,
    explanations: ['24 + 40 + 24 = 88: this exceeds the window by eight.', '24 + 24 + 24 = 72: it fits, but leaves eight tokens unused.', '24 + 32 + 24 = 80: the passage uses the full remaining budget.'],
  }],
  'mod-08': [
    {
      title: 'Bounded agent path',
      prompt: 'Start has two outgoing edges. Review needs a known invoice ID, but the task only provides a customer reference.',
      options: ['Start → Review', 'Start → Lookup'],
      correct: 1,
      explanations: ['Review cannot run without the invoice ID. Check edge prerequisites before spending a step.', 'Lookup has the required input: the customer reference. It returns the invoice ID needed by Review.'],
    },
    {
      title: 'Bounded agent path',
      prompt: 'You have one move left. Lookup returned a permitted record and Review is the only node that can produce the decision.',
      options: ['Lookup → Review', 'Lookup → Lookup'],
      correct: 0,
      explanations: ['Review receives the returned ID and can finish within the step budget.', 'Repeating Lookup spends the final move without reaching the goal.'],
    },
  ],
  'mod-13': [{
    title: 'RAG evidence hunt',
    prompt: 'Find the current appeal deadline for a North account. Pick the passage the application can cite.',
    options: ['North policy, archived: 10 business days', 'South policy, restricted: 20 business days', 'North policy, current: 15 business days'],
    correct: 2,
    explanations: ['Good keyword match, but the archive is not authoritative for a current question.', 'This source is outside the account scope and must not be returned.', 'This permitted, current source explicitly supports the answer: 15 business days.'],
  }],
  'mod-18': [{
    title: 'Deploy-time debugging',
    prompt: 'The process is healthy inside the container on port 8000. The load balancer probes port 8080. Which change addresses the observed fault?',
    options: ['Increase the request timeout', 'Align the configured probe and service port', 'Rebuild the application with a larger model'],
    correct: 1,
    explanations: ['A longer timeout still probes the wrong port.', 'Make the probe reach the port where the service actually listens, then test routing.', 'The evidence points to configuration, not model behavior.'],
  }],
};

export function StudioDecision({ moduleId }: { moduleId: string }) {
  const [round, setRound] = useState(0);
  const [answer, setAnswer] = useState<number>();
  const decisions = rounds[moduleId];
  if (!decisions) return null;
  const decision = decisions[round];
  const correct = answer === decision.correct;
  const last = round === decisions.length - 1;

  return (
    <Card className="studio-study studio-decision p-4 sm:p-6">
      <h3>{decision.title}</h3>
      <p>{decision.prompt}</p>
      <div className="studio-game-pool" aria-label="Decision choices">
        {decision.options.map((option, index) => (
          <button key={option} type="button" aria-pressed={answer === index} onClick={() => setAnswer(index)}>{option}</button>
        ))}
      </div>
      {answer !== undefined && <p className="studio-feedback" role="status" data-outcome={correct ? 'complete' : 'try-again'}>
        <strong>{correct ? last ? 'Scenario complete. ' : 'Correct. ' : 'Try another option. '}</strong>
        {decision.explanations[answer]}
      </p>}
      {correct && !last && <div className="studio-game-pool"><button type="button" onClick={() => { setRound(round + 1); setAnswer(undefined); }}>Next decision</button></div>}
    </Card>
  );
}
