import { useState } from 'react';
import { Bug, CheckCircle2, HelpCircle, SearchCheck, Sparkles } from 'lucide-react';
import type { ActivitySummary } from '@/hooks/useActivitySummary';
import type { StudentProgress } from '@/services/learningStore';
import { DailyChallenges } from '@/components/gamification/DailyChallenges';
import { GameArena } from '@/features/workbenches/GameArena';
import { Badge, Button, Card, cn } from '@/components/ui/Primitives';

type PracticeTab = 'detective' | 'riddles' | 'debugging';

const DETECTIVE_CASES = [
  {
    id: 'loop-case',
    title: 'Case 01: Infinite Tool Loop',
    trace: 'Step 1: search_docs("refund") -> [] | Step 2: search_docs("refund") -> [] | Step 3: search_docs("refund") -> [] ... (limit reached)',
    question: 'What caused this agent failure?',
    options: [
      'No max-iteration guard or fallback when tool returns empty results',
      'The embedding vector dimension was too large',
      'The user forgot to enable dark mode',
    ],
    answerIndex: 0,
    explanation: 'Agents need bounded loop limits and explicit fallback instructions when a tool returns empty results.',
  },
  {
    id: 'schema-case',
    title: 'Case 02: Broken CRM Call',
    trace: 'LLM output: { "customer": "Asha", "priority": "HIGH" } -> Tool error: Expected integer priority (1-3), received string.',
    question: 'How do you prevent this tool-calling error?',
    options: [
      'Increase temperature to 1.5',
      'Enforce a strict JSON/Pydantic schema and validate arguments before execution',
      'Remove the system prompt',
    ],
    answerIndex: 1,
    explanation: 'Schema validation catches type mismatches before the tool executes and lets the agent self-correct.',
  },
] as const;

const AI_RIDDLES = [
  {
    id: 'riddle-1',
    prompt: 'I split sentences into subword pieces and decide how much of your context window is spent. What am I?',
    hint: 'Models count me instead of words or characters.',
    options: ['Tokenizer', 'Vector Database', 'Dropout Layer'],
    answerIndex: 0,
    explanation: 'A tokenizer converts text into subword tokens before the LLM processes them.',
  },
  {
    id: 'riddle-2',
    prompt: 'I let an LLM cite your private company PDFs without retraining its weights. What architecture am I?',
    hint: 'My acronym stands for Retrieval-Augmented Generation.',
    options: ['Fine-tuning', 'RAG (Retrieval-Augmented Generation)', 'Quantization'],
    answerIndex: 1,
    explanation: 'RAG retrieves relevant chunks at query time and injects them into the prompt context.',
  },
] as const;

const DEBUG_CHALLENGES = [
  {
    id: 'debug-1',
    title: 'Fix the RAG Prompt Grounding',
    snippet: `def answer_query(context, question):\n  prompt = f"Answer {question} using your general knowledge."\n  return llm.generate(prompt)`,
    question: 'Why does this RAG function hallucinate?',
    options: [
      'The retrieved `context` variable is never passed into the prompt',
      'Python f-strings cannot contain variables',
      'The function name should be uppercase',
    ],
    answerIndex: 0,
    explanation: 'Retrieved chunks must be injected into the prompt with instructions to ground the answer in that context.',
  },
  {
    id: 'debug-2',
    title: 'Fix the ReAct Guardrail',
    snippet: `while True:\n  action = agent.plan(state)\n  state = run_tool(action)`,
    question: 'What critical safety bug exists in this agent loop?',
    options: [
      'It lacks a stop condition and max_steps limit',
      'run_tool should be called before agent.plan',
      'while True is invalid Python syntax',
    ],
    answerIndex: 0,
    explanation: 'Unbounded loops can run indefinitely and exhaust API quotas; always check for a final answer or max_steps.',
  },
] as const;

export function DashboardChallenges({
  progress,
  summary,
  unlockedModuleIds,
  resumeHref,
}: {
  progress: StudentProgress;
  summary: ActivitySummary;
  unlockedModuleIds: string[];
  resumeHref: string;
}) {
  const [practiceTab, setPracticeTab] = useState<PracticeTab>('detective');
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});

  const activeItems = practiceTab === 'detective'
    ? DETECTIVE_CASES
    : practiceTab === 'riddles'
      ? AI_RIDDLES
      : DEBUG_CHALLENGES;

  return (
    <div className="space-y-5">
      <DailyChallenges
        activityHistory={progress.activityHistory}
        timeZone={progress.timeZone}
        summary={summary}
        unlockedModuleIds={unlockedModuleIds}
        completedLessonIds={progress.completedLessonIds}
        resumeHref={resumeHref}
      />

      <Card className="p-4 sm:p-6">
        <GameArena />
      </Card>

      {/* Agent Detective, AI Riddles & Debugging Arena */}
      <Card className="space-y-4 p-4 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <Badge variant="violet">
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                Interactive Practice
              </Badge>
              <span className="text-xs text-ink-secondary">Optional practice · No effect on 1,000 XP budget</span>
            </div>
            <h2 className="mt-1.5 text-lg font-extrabold text-ink-primary">
              Agent Detective, AI Riddles &amp; Debugging Arena
            </h2>
          </div>

          <div className="inline-flex flex-wrap rounded-xl border border-line bg-surface-base p-1" role="group" aria-label="Practice arena modes">
            {([
              ['detective', 'Agent Detective', SearchCheck],
              ['riddles', 'AI Riddles', HelpCircle],
              ['debugging', 'Debugging Arena', Bug],
            ] as const).map(([key, label, Icon]) => (
              <button
                key={key}
                type="button"
                aria-pressed={practiceTab === key}
                onClick={() => setPracticeTab(key)}
                className={cn(
                  'inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors',
                  practiceTab === key
                    ? 'bg-violet-600 text-white shadow-sm'
                    : 'text-ink-secondary hover:text-ink-primary'
                )}
              >
                <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-4 lg:grid-cols-2">
          {activeItems.map(item => {
            const chosen = selectedAnswers[item.id];
            const isCorrect = chosen === item.answerIndex;
            return (
              <div key={item.id} className="flex flex-col gap-3 rounded-2xl border border-line bg-surface-base/75 p-4">
                {'title' in item && (
                  <h3 className="text-sm font-extrabold text-ink-primary">{item.title}</h3>
                )}
                {'trace' in item && (
                  <pre className="overflow-x-auto rounded-xl border border-line bg-surface-card p-3 font-mono text-xs text-ink-secondary whitespace-pre-wrap">
                    {item.trace}
                  </pre>
                )}
                {'snippet' in item && (
                  <pre className="overflow-x-auto rounded-xl border border-line bg-surface-card p-3 font-mono text-xs text-ink-primary">
                    {item.snippet}
                  </pre>
                )}
                {'prompt' in item && (
                  <p className="text-sm font-semibold text-ink-primary">{item.prompt}</p>
                )}
                {'hint' in item && (
                  <p className="text-xs text-ink-secondary">Hint: {item.hint}</p>
                )}
                {'question' in item && (
                  <p className="text-xs font-bold text-ink-primary">{item.question}</p>
                )}

                <div className="space-y-1.5">
                  {item.options.map((option, idx) => {
                    const selected = chosen === idx;
                    return (
                      <button
                        key={option}
                        type="button"
                        onClick={() => setSelectedAnswers(prev => ({ ...prev, [item.id]: idx }))}
                        className={cn(
                          'w-full rounded-xl border px-3 py-2 text-left text-xs font-semibold transition-colors',
                          selected && idx === item.answerIndex
                            ? 'border-emerald-500/60 bg-emerald-500/15 text-emerald-800 dark:text-emerald-200'
                            : selected
                              ? 'border-rose-500/60 bg-rose-500/15 text-rose-800 dark:text-rose-200'
                              : 'border-line bg-surface-card text-ink-secondary hover:border-violet-500/40 hover:text-ink-primary'
                        )}
                      >
                        {option}
                      </button>
                    );
                  })}
                </div>

                {chosen !== undefined && (
                  <div
                    role="status"
                    className={cn(
                      'mt-auto flex items-start gap-2 rounded-xl border px-3 py-2 text-xs',
                      isCorrect
                        ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-800 dark:text-emerald-200'
                        : 'border-amber-500/30 bg-amber-500/10 text-amber-900 dark:text-amber-200'
                    )}
                  >
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                    <div>
                      <strong>{isCorrect ? 'Spot on!' : 'Try again:'}</strong> {item.explanation}
                    </div>
                  </div>
                )}

                {chosen !== undefined && (
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    className="self-start"
                    onClick={() => setSelectedAnswers(prev => {
                      const next = { ...prev };
                      delete next[item.id];
                      return next;
                    })}
                  >
                    Reset
                  </Button>
                )}
              </div>
            );
          })}
        </div>
      </Card>
    </div>
  );
}
