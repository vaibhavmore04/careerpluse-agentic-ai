import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { CheckCircle2, Cpu, Lock, Sparkles, Trophy, Zap } from 'lucide-react';
import { Badge, Button, Card, cn } from '@/components/ui/Primitives';

export interface SkillNodeDef {
  key: string;
  label: string;
  branch: 'Foundations' | 'GenAI Core' | 'Agentic Systems';
  dependsOn?: string;
  description: string;
}

export const SKILL_TREE_NODES: SkillNodeDef[] = [
  {
    key: 'ai-foundations',
    label: 'AI & ML Foundations',
    branch: 'Foundations',
    description: 'Core paradigms distinguishing rules, machine learning, and deep neural systems.',
  },
  {
    key: 'ml-mental-models',
    label: 'ML Mental Models',
    branch: 'Foundations',
    dependsOn: 'ai-foundations',
    description: 'Supervised, unsupervised, and evaluation mental models for real-world data.',
  },
  {
    key: 'generative-ai',
    label: 'Generative AI',
    branch: 'GenAI Core',
    dependsOn: 'ai-foundations',
    description: 'Probabilistic generation, temperature control, and foundation model capabilities.',
  },
  {
    key: 'llm-basics',
    label: 'LLM Mechanics',
    branch: 'GenAI Core',
    dependsOn: 'generative-ai',
    description: 'Transformer attention, next-token prediction, and context window mechanics.',
  },
  {
    key: 'tokenization',
    label: 'Tokens & Context',
    branch: 'GenAI Core',
    dependsOn: 'llm-basics',
    description: 'Subword tokenization, context budgeting, and prompt-efficiency patterns.',
  },
  {
    key: 'multimodal-ai',
    label: 'Multimodal Systems',
    branch: 'GenAI Core',
    dependsOn: 'generative-ai',
    description: 'Vision, audio, and cross-modal reasoning pipelines.',
  },
  {
    key: 'agent-loops',
    label: 'ReAct Agent Loops',
    branch: 'Agentic Systems',
    dependsOn: 'llm-basics',
    description: 'Observe-think-act loops, state transitions, and bounded autonomy.',
  },
  {
    key: 'tool-use',
    label: 'Tool Calling & Guards',
    branch: 'Agentic Systems',
    dependsOn: 'agent-loops',
    description: 'Structured function schemas, validation, and safety guardrails.',
  },
  {
    key: 'ai-architecture',
    label: 'AI Pattern Design',
    branch: 'Agentic Systems',
    dependsOn: 'tool-use',
    description: 'Selecting between prompting, RAG, workflows, and multi-agent architectures.',
  },
];

const BRANCHES: Array<{ name: SkillNodeDef['branch']; accent: string }> = [
  { name: 'Foundations', accent: 'from-violet-500 to-indigo-500' },
  { name: 'GenAI Core', accent: 'from-blue-500 to-cyan-500' },
  { name: 'Agentic Systems', accent: 'from-cyan-500 to-emerald-500' },
];

function getSkillTier(score: number) {
  if (score >= 80) return { label: 'Verified', variant: 'emerald' as const };
  if (score >= 40) return { label: 'Builder', variant: 'cyan' as const };
  if (score > 0) return { label: 'Explorer', variant: 'violet' as const };
  return { label: 'Not Started', variant: 'default' as const };
}

export function InteractiveSkillTree({
  skillScores,
  resumeHref,
}: {
  skillScores: Record<string, number>;
  resumeHref: string;
}) {
  const reducedMotion = useReducedMotion();
  const [selectedKey, setSelectedKey] = useState<string>('ai-foundations');

  const selectedNode = useMemo(
    () => SKILL_TREE_NODES.find((n) => n.key === selectedKey) ?? SKILL_TREE_NODES[0],
    [selectedKey]
  );

  const averageMastery = useMemo(() => {
    const total = SKILL_TREE_NODES.reduce((sum, n) => sum + (skillScores[n.key] ?? 0), 0);
    return Math.round(total / SKILL_TREE_NODES.length);
  }, [skillScores]);

  const verifiedCount = SKILL_TREE_NODES.filter((n) => (skillScores[n.key] ?? 0) >= 80).length;
  const selectedScore = skillScores[selectedNode.key] ?? 0;
  const selectedTier = getSkillTier(selectedScore);
  const parentNode = selectedNode.dependsOn
    ? SKILL_TREE_NODES.find((n) => n.key === selectedNode.dependsOn)
    : undefined;

  return (
    <Card interaction="spotlight" reveal className="p-6 space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <Badge variant="violet">Interactive AI Skill Tree</Badge>
            <Badge variant={verifiedCount > 0 ? 'emerald' : 'default'}>
              {verifiedCount}/{SKILL_TREE_NODES.length} Verified
            </Badge>
          </div>
          <h2 className="mt-2 text-lg font-extrabold text-ink-primary">
            Neural Skill Mastery ({averageMastery}%)
          </h2>
          <p className="text-xs text-ink-secondary">
            Earned strictly by completing mission stages, coding challenges, and knowledge checks.
          </p>
        </div>
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500/15 text-amber-500">
          <Trophy className="h-5 w-5" />
        </div>
      </div>

      {/* 3-Branch Interactive Tree */}
      <div className="grid gap-4 md:grid-cols-3">
        {BRANCHES.map((branch) => {
          const branchNodes = SKILL_TREE_NODES.filter((n) => n.branch === branch.name);
          return (
            <div
              key={branch.name}
              className="relative rounded-2xl border border-line bg-surface-subtle/60 p-3.5 space-y-3"
            >
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wider text-ink-muted">
                  {branch.name}
                </span>
                <span className={cn('h-1.5 w-10 rounded-full bg-gradient-to-r', branch.accent)} />
              </div>

              <div className="relative space-y-2.5">
                {branchNodes.map((node, idx) => {
                  const score = skillScores[node.key] ?? 0;
                  const tier = getSkillTier(score);
                  const isSelected = selectedKey === node.key;
                  const depScore = node.dependsOn ? (skillScores[node.dependsOn] ?? 0) : 100;
                  const pathLit = depScore > 0 || score > 0;

                  return (
                    <div key={node.key} className="relative">
                      {idx > 0 && (
                        <div
                          aria-hidden="true"
                          className={cn(
                            'mx-auto -mt-2.5 mb-0.5 h-3 w-0.5 transition-colors',
                            pathLit ? 'bg-gradient-to-b from-violet-500 to-cyan-400' : 'bg-line-strong'
                          )}
                        />
                      )}
                      <motion.button
                        type="button"
                        onClick={() => setSelectedKey(node.key)}
                        whileHover={reducedMotion ? undefined : { y: -2 }}
                        whileTap={reducedMotion ? undefined : { scale: 0.985 }}
                        aria-pressed={isSelected}
                        className={cn(
                          'w-full rounded-xl border p-3 text-left transition-all',
                          isSelected
                            ? 'border-violet-500 bg-surface-card shadow-md ring-1 ring-violet-500/40'
                            : score > 0
                              ? 'border-line-strong bg-surface-card hover:border-violet-500/50'
                              : 'border-line bg-surface-base/90 hover:border-line-strong'
                        )}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-ink-primary">
                            {score >= 80 ? (
                              <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-500" />
                            ) : score > 0 ? (
                              <Zap className="h-3.5 w-3.5 shrink-0 text-violet-500" />
                            ) : (
                              <Lock className="h-3.5 w-3.5 shrink-0 text-ink-muted" />
                            )}
                            {node.label}
                          </span>
                          <span className="font-mono text-[11px] font-bold text-ink-secondary">
                            {score}%
                          </span>
                        </div>
                        <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-surface-subtle">
                          <div
                            className={cn(
                              'h-full rounded-full transition-all duration-500 bg-gradient-to-r',
                              score >= 80 ? 'from-emerald-500 to-cyan-400' : branch.accent
                            )}
                            style={{ width: `${score}%` }}
                          />
                        </div>
                        <div className="mt-1.5 flex items-center justify-between text-[10px] text-ink-muted">
                          <span>{tier.label}</span>
                          {node.dependsOn && <span>Requires {SKILL_TREE_NODES.find((s) => s.key === node.dependsOn)?.label}</span>}
                        </div>
                      </motion.button>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {/* Selected Skill Inspector */}
      <div className="flex flex-col gap-3 rounded-xl border border-line bg-surface-subtle p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <Sparkles className="h-4 w-4 text-violet-500" />
            <span className="text-sm font-bold text-ink-primary">{selectedNode.label}</span>
            <Badge variant={selectedTier.variant}>
              {selectedTier.label} · {selectedScore}%
            </Badge>
            {parentNode && (
              <span className="text-[11px] text-ink-muted">
                Builds on {parentNode.label} ({skillScores[parentNode.key] ?? 0}%)
              </span>
            )}
          </div>
          <p className="text-xs text-ink-secondary">{selectedNode.description}</p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <Link to={resumeHref}>
            <Button size="sm" magnetic>
              Train in Mission
            </Button>
          </Link>
          <Link to="/workbench">
            <Button size="sm" variant="secondary">
              <Cpu className="h-3.5 w-3.5" />
              Workbench
            </Button>
          </Link>
        </div>
      </div>
    </Card>
  );
}
