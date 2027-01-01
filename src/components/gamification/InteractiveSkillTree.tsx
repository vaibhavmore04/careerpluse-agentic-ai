import { useEffect, useRef, useState } from 'react';
import { Bot, Brain, Cpu, Layers, Lock, Network, Sparkles, Terminal, Wand2, Wrench } from 'lucide-react';
import { Badge, ButtonLink, Card, cn } from '@/components/ui/Primitives';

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

const NODE_ICONS: Record<string, typeof Brain> = {
  'ai-foundations': Brain,
  'ml-mental-models': Layers,
  'generative-ai': Wand2,
  'llm-basics': Cpu,
  tokenization: Terminal,
  'multimodal-ai': Sparkles,
  'agent-loops': Bot,
  'tool-use': Wrench,
  'ai-architecture': Network,
};

const BRANCHES: Array<{ name: SkillNodeDef['branch']; accent: string }> = [
  { name: 'Foundations', accent: 'from-blue-600 to-indigo-600' },
  { name: 'GenAI Core', accent: 'from-indigo-600 to-violet-600' },
  { name: 'Agentic Systems', accent: 'from-violet-600 to-blue-600' },
];
const NODES_BY_KEY = Object.fromEntries(SKILL_TREE_NODES.map(node => [node.key, node]));
const EDGES = SKILL_TREE_NODES.flatMap(({ key, dependsOn }) => dependsOn ? [{ key, from: dependsOn }] : []);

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
  const [selectedKey, setSelectedKey] = useState<string>('ai-foundations');
  const field = useRef<HTMLDivElement>(null);
  const [paths, setPaths] = useState<Record<string, string>>({});
  const selectedNode = NODES_BY_KEY[selectedKey];
  const averageMastery = Math.round(SKILL_TREE_NODES.reduce((sum, n) => sum + (skillScores[n.key] ?? 0), 0) / SKILL_TREE_NODES.length);

  const verifiedCount = SKILL_TREE_NODES.filter((n) => (skillScores[n.key] ?? 0) >= 80).length;
  const selectedScore = skillScores[selectedNode.key] ?? 0;
  const selectedTier = getSkillTier(selectedScore);
  const parentNode = selectedNode.dependsOn
    ? NODES_BY_KEY[selectedNode.dependsOn]
    : undefined;

  useEffect(() => {
    const graph = field.current;
    if (!graph || typeof ResizeObserver === 'undefined') return;
    const nodes = [...graph.querySelectorAll<HTMLElement>('[data-skill-node]')];
    const observer = new ResizeObserver(() => {
      const boxes = Object.fromEntries(nodes.map(node => {
        let left = 0;
        let top = 0;
        for (let parent: HTMLElement | null = node; parent && parent !== graph; parent = parent.offsetParent as HTMLElement | null) {
          left += parent.offsetLeft;
          top += parent.offsetTop;
        }
        return [node.dataset.skillNode!, { x: left + node.offsetWidth / 2, y: top + node.offsetHeight / 2 }];
      }));
      setPaths(Object.fromEntries(EDGES.map(({ key, from }) => {
        const start = boxes[from];
        const end = boxes[key];
        const bend = (start.x + end.x) / 2;
        return [key, `M${start.x},${start.y} C${bend},${start.y} ${bend},${end.y} ${end.x},${end.y}`];
      })));
    });
    observer.observe(graph);
    nodes.forEach(node => observer.observe(node));
    return () => observer.disconnect();
  }, []);

  return (
    <Card reveal className="command-skills space-y-4 p-4 sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-lg font-bold text-ink-primary">Interactive AI Skill Tree</h2>
            <Badge variant={verifiedCount > 0 ? 'emerald' : 'default'}>
              {verifiedCount}/{SKILL_TREE_NODES.length} Verified
            </Badge>
          </div>
          <p className="mt-1 text-sm text-ink-secondary">{averageMastery}% average mastery across mapped skills</p>
        </div>
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500/15 text-amber-500">
          <Network className="h-5 w-5" aria-hidden="true" />
        </div>
      </div>

      {/* 3-Branch Interactive Tree */}
      <div ref={field} className="command-skill-field relative grid gap-5 sm:grid-cols-3 sm:gap-4">
        <svg className="command-skill-links pointer-events-none absolute inset-0 h-full w-full overflow-visible" aria-hidden="true">
          {EDGES.map(({ key, from }) => (
            <path key={key} d={paths[key]} data-active={selectedKey === key || selectedKey === from}
              data-trained={(skillScores[from] ?? 0) > 0 && (skillScores[key] ?? 0) > 0} />
          ))}
        </svg>
        {BRANCHES.map((branch) => {
          const branchNodes = SKILL_TREE_NODES.filter((n) => n.branch === branch.name);
          return (
            <div
              key={branch.name}
              className="relative min-w-0 space-y-2"
            >
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wider text-ink-muted">
                  {branch.name}
                </span>
                <span className={cn('h-1.5 w-10 rounded-full bg-gradient-to-r', branch.accent)} />
              </div>

              <div className="relative grid grid-cols-2 gap-x-2 gap-y-4">
                {branchNodes.map((node) => {
                  const score = skillScores[node.key] ?? 0;
                  const tier = getSkillTier(score);
                  const isSelected = selectedKey === node.key;
                  const NodeIcon = NODE_ICONS[node.key] ?? Cpu;
                  return (
                    <button
                      key={node.key}
                      type="button"
                      onClick={() => setSelectedKey(node.key)}
                      aria-pressed={isSelected}
                      data-verified={score >= 80}
                      className="command-skill-node"
                    >
                      <span data-skill-node={node.key} className="command-skill-orb" aria-hidden="true">
                        <NodeIcon size={23} />
                        {score === 0 && <Lock className="command-node-lock" />}
                      </span>
                      <strong className="text-xs leading-tight text-ink-primary">{node.label}</strong>
                      <small className="text-[10px] leading-tight text-ink-secondary">{tier.label} <span aria-hidden="true">&middot;</span> <strong>{score}%</strong></small>
                    </button>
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
          <ButtonLink to={resumeHref} size="sm" magnetic>Train in Mission</ButtonLink>
          <ButtonLink to="/workbench" size="sm" variant="secondary"><Cpu className="h-3.5 w-3.5" /> Workbench</ButtonLink>
        </div>
      </div>
    </Card>
  );
}
