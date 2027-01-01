import { describe, expect, it } from 'vitest';
import {
  DEFAULT_RAG_DOCS,
  SAMPLE_WORKFLOWS,
} from '@/features/workbenches/workbenchData';
import {
  analyzeAndSimulateAgent,
  isValidAgentConnection,
  runRagPipeline,
  simulatePromptRun,
} from '@/features/workbenches/workbenchSimulators';

describe('AI Lab Simulators', () => {
  it('generates valid JSON and constraint analysis for JSON prompts', () => {
    const res = simulatePromptRun(
      'Return ONLY valid JSON with keys: item, amount_inr, category.',
      'Paid ₹799 for cloud vector database storage.',
      0.1,
      160
    );
    expect(res.analysis.formatDetected).toBe('JSON');
    expect(res.analysis.isValidJson).toBe(true);
    const parsed = JSON.parse(res.output);
    expect(parsed.amount_inr).toBe(799);
  });

  it('varies prompt output with temperature and respects maxTokens', () => {
    const low = simulatePromptRun('Explain simply.', 'How do agents use memory?', 0.1, 160);
    const high = simulatePromptRun('Explain simply.', 'How do agents use memory?', 1.0, 160);
    expect(low.output === high.output).toBe(false);

    const capped = simulatePromptRun('Explain simply.', 'How do agents use memory?', 0.2, 15);
    expect(capped.output.endsWith('...')).toBe(true);
  });

  it('validates agent connections and detects broken graphs', () => {
    const wf = SAMPLE_WORKFLOWS[0];
    const outputNode = wf.nodes.find((n) => n.data.kind === 'output');
    const inputNode = wf.nodes.find((n) => n.data.kind === 'input');
    const badConn = isValidAgentConnection(outputNode, inputNode, wf.edges);
    expect(badConn.ok).toBe(false);

    const validReport = analyzeAndSimulateAgent(wf.nodes, wf.edges, 'Check refund #4821');
    expect(validReport.valid).toBe(true);
    expect(validReport.steps.length).toBeGreaterThan(4);

    const broken = SAMPLE_WORKFLOWS[2];
    const brokenReport = analyzeAndSimulateAgent(broken.nodes, broken.edges, 'Test goal');
    expect(brokenReport.issues.length).toBeGreaterThan(0);
  });

  it('chunks documents with overlap, retrieves citations, and refuses out-of-scope queries', () => {
    const grounded = runRagPipeline(
      DEFAULT_RAG_DOCS,
      'How should API keys be handled?',
      120,
      20,
      2,
      0.2
    );
    expect(grounded.isGrounded).toBe(true);
    expect(grounded.retrievedChunks[0].docId).toBe('doc-2');
    expect(grounded.groundedAnswer.includes('AI Security Standard')).toBe(true);

    const ungrounded = runRagPipeline(
      DEFAULT_RAG_DOCS,
      'What is the office Wi-Fi password?',
      120,
      20,
      2,
      0.25
    );
    expect(ungrounded.isGrounded).toBe(false);
    expect(ungrounded.retrievedChunks.length).toBe(0);
  });
});
