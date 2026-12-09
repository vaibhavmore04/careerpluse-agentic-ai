import { useState } from 'react';
import { Bot, Brain, Database, Play, RotateCcw, Wrench } from 'lucide-react';
import { Badge, Button, Card, cn } from '@/components/ui/Primitives';

interface ArchNode {
  id: 'llm' | 'rag' | 'tools' | 'memory' | 'agent';
  title: string;
  role: string;
  icon: typeof Brain;
  summary: string;
  sampleStep: string;
}

const NODES: ArchNode[] = [
  {
    id: 'llm',
    title: 'LLM Reasoning Core',
    role: 'Brain',
    icon: Brain,
    summary: 'Understands user goals, generates language, and decides which step or tool comes next.',
    sampleStep: 'Thought: "The user asked for current leave rules and balance. First retrieve policy via RAG."',
  },
  {
    id: 'rag',
    title: 'RAG Knowledge Base',
    role: 'Grounded Facts',
    icon: Database,
    summary: 'Searches private documents and vector stores so answers stay grounded with citations.',
    sampleStep: 'Retrieved: "Leave Policy v2.4 — Full-time interns receive 12 wellness days/year."',
  },
  {
    id: 'tools',
    title: 'Tool Execution',
    role: 'Actions & APIs',
    icon: Wrench,
    summary: 'Safely invokes external functions (databases, calendars, calculators, web search).',
    sampleStep: 'Tool Call: `get_leave_balance(emp_id="CP-104")` -> `{ "remaining_days": 8 }`',
  },
  {
    id: 'memory',
    title: 'Memory & State',
    role: 'Context Log',
    icon: Bot,
    summary: 'Tracks prior messages, tool observations, and step limits so the agent learns from feedback.',
    sampleStep: 'State Updated: 2/5 steps used. Ready to compose final verified answer.',
  },
  {
    id: 'agent',
    title: 'Agent Loop Output',
    role: 'Verified Reply',
    icon: Bot,
    summary: 'Combines retrieved policy + live tool data into an accurate, cited response.',
    sampleStep: 'Answer: "You have 8 of 12 annual wellness days remaining (per Leave Policy v2.4)."',
  },
];

export function HeroAgentVisualizer() {
  const [selectedId, setSelectedId] = useState<ArchNode['id']>('llm');
  const [traceStep, setTraceStep] = useState<number>(0);

  const activeNode = NODES.find((n) => n.id === selectedId) ?? NODES[0];

  const handleStep = () => {
    const next = (traceStep + 1) % NODES.length;
    setTraceStep(next);
    setSelectedId(NODES[next].id);
  };

  return (
    <Card className="p-5 sm:p-6 border-line-strong">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-line">
        <div>
          <div className="text-xs font-bold uppercase tracking-wider text-violet-600 dark:text-violet-300">
            Interactive Architecture Preview
          </div>
          <h2 className="mt-0.5 text-base font-extrabold text-ink-primary">
            How a Modern AI Agent Works
          </h2>
        </div>
        <div className="flex items-center gap-2">
          <Button size="sm" variant="secondary" onClick={handleStep}>
            <Play className="h-3.5 w-3.5" />
            Step Trace ({traceStep + 1}/5)
          </Button>
          <button
            type="button"
            aria-label="Reset trace"
            onClick={() => {
              setTraceStep(0);
              setSelectedId('llm');
            }}
            className="rounded-lg border border-line p-1.5 text-ink-muted hover:text-ink-primary"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Interactive Node Graph */}
      <div className="mt-4 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
        {NODES.map((node, index) => {
          const Icon = node.icon;
          const isSelected = node.id === selectedId;
          return (
            <button
              key={node.id}
              type="button"
              onClick={() => {
                setSelectedId(node.id);
                setTraceStep(index);
              }}
              className={cn(
                'flex items-start gap-3 rounded-xl border p-3 text-left transition-all',
                index === 4 ? 'sm:col-span-2 lg:col-span-2' : '',
                isSelected
                  ? 'border-violet-500 bg-violet-500/10'
                  : 'border-line bg-surface-subtle/60 hover:border-line-strong'
              )}
            >
              <div
                className={cn(
                  'flex h-8 w-8 shrink-0 items-center justify-center rounded-lg',
                  isSelected ? 'bg-violet-600 text-white' : 'bg-surface-card text-ink-secondary border border-line'
                )}
              >
                <Icon className="h-4 w-4" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-ink-primary">{node.title}</span>
                  <span className="text-[10px] font-semibold text-ink-muted">{node.role}</span>
                </div>
                <p className="mt-0.5 text-[11px] leading-snug text-ink-secondary">
                  {node.summary}
                </p>
              </div>
            </button>
          );
        })}
      </div>

      {/* Trace Inspector */}
      <div className="mt-4 rounded-xl border border-cyan-500/30 bg-surface-base p-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Badge variant="cyan">Live Trace Step: {activeNode.title}</Badge>
          <span className="text-[11px] font-medium text-ink-muted">Illustrative Demo</span>
        </div>
        <p className="mt-2 font-mono text-xs leading-relaxed text-ink-primary">
          {activeNode.sampleStep}
        </p>
      </div>
    </Card>
  );
}
