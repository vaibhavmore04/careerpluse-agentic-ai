import { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { CourseManifest } from '@content/schemas/curriculum';
import { EXPANSION_LABS } from '@content/modules/expansion';
import { MOD_02_LABS } from '@content/modules/mod-02';
import { usePointerMotion } from '@/components/ui/PremiumMotion';
import { Card, cn } from '@/components/ui/Primitives';

// Brand marks are sourced from Devicon and LobeHub Icons and served locally.
const TOOLS = [
  { name: 'Python', logos: ['python'], category: 'Core language', description: 'The programming language used throughout the course to build, test, and automate AI workflows.', applications: ['Data preparation', 'Async API clients', 'Workflow automation'], labs: ['02-01', '02-02', '02-03'] },
  { name: 'OpenAI', logos: ['openai'], category: 'Model APIs', description: 'The OpenAI API connects applications to language models and lets models request structured tool calls.', applications: ['LLM integrations', 'Structured outputs', 'Function calling'], labs: ['06-01', '08-02'] },
  { name: 'Hugging Face', logos: ['huggingface-color'], category: 'Open models', description: 'A model hub and library ecosystem for finding, evaluating, and adapting open-weight models.', applications: ['Model selection', 'Inference pipelines', 'Parameter-efficient fine-tuning'], labs: ['06-02', '14-02'] },
  { name: 'LangChain', logos: ['langchain-color'], category: 'Orchestration', description: 'A framework for combining model calls, prompts, tools, and retrievers into application workflows.', applications: ['Workflow composition', 'Retrieval pipelines', 'Tool integrations'], labs: ['06-03', '07-03'] },
  { name: 'LangGraph', logos: ['langgraph-color'], category: 'Stateful agents', description: 'A graph-based orchestration framework for agents that branch, retain state, and resume work.', applications: ['Branching workflows', 'Agent state', 'Checkpoint and recovery'], labs: ['09-03', '11-01'] },
  { name: 'LlamaIndex', logos: ['llamaindex-color'], category: 'Data & RAG', description: 'A framework for indexing and retrieving private or domain-specific data for model-backed applications.', applications: ['Document Q&A', 'Grounded citations', 'Enterprise retrieval'], labs: ['06-03', '13-01'] },
  { name: 'CrewAI', logos: ['crewai-color'], category: 'Multi-agent systems', description: 'A framework for coordinating agents with distinct roles, tasks, and handoffs.', applications: ['Role-based teams', 'Task delegation', 'Multi-agent workflows'], labs: ['09-01'] },
  { name: 'FastAPI', logos: ['fastapi'], category: 'AI backends', description: 'A Python web framework for building typed, asynchronous APIs around AI services.', applications: ['Request validation', 'Streaming responses', 'Model-serving APIs'], labs: ['12-02'] },
  { name: 'Docker', logos: ['docker'], category: 'Containers', description: 'Packages an application and its dependencies into a portable image for consistent deployment.', applications: ['Repeatable environments', 'Service packaging', 'Container deployment'], labs: ['18-01'] },
  { name: 'AWS / Azure / GCP', logos: ['aws-color', 'azure-color', 'googlecloud-color'], category: 'Cloud deployment', description: 'Cloud platforms that provide managed infrastructure for deploying, scaling, and operating AI services.', applications: ['Managed model APIs', 'Serverless scaling', 'Capacity and cost planning'], labs: ['18-02', '18-03'] },
];

const LABS = { ...MOD_02_LABS, ...EXPANSION_LABS };

function ArsenalCard({ tool, selected, onSelect }: { tool: typeof TOOLS[number]; selected: boolean; onSelect: () => void }) {
  const pointer = usePointerMotion(true);
  return (
    <button
      type="button"
      data-motion-surface="tilt"
      aria-pressed={selected}
      aria-controls="arsenal-details"
      onClick={onSelect}
      {...pointer}
      className={cn(
        'premium-surface theme-card flex min-w-0 flex-col items-center justify-center gap-3 rounded-xl border bg-surface-card px-2 py-4 text-center focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-500',
        selected ? 'border-violet-500 shadow-[0_0_18px_rgba(139,92,246,0.35)]' : 'border-line hover:border-violet-400',
      )}
    >
      <span className="relative flex min-h-10 items-center justify-center gap-1 rounded-lg bg-white/95 px-1.5" aria-hidden="true">
        {tool.logos.map((logo) => (
          <img key={logo} src={`/logos/${logo}.svg`} alt="" width={24} height={24} className="h-6 w-6 object-contain" />
        ))}
      </span>
      <span className="relative">
        <span className="block text-sm font-bold text-ink-primary">{tool.name}</span>
        <span className="mt-0.5 block text-xs text-ink-secondary">{tool.category}</span>
      </span>
    </button>
  );
}

export function EngineerArsenal({ manifest }: { manifest: CourseManifest }) {
  const [selected, setSelected] = useState(0);
  const reducedMotion = useReducedMotion();
  const tool = TOOLS[selected];
  const labs = tool.labs.map((suffix) => LABS[`lab-${suffix}`]);
  const modules = manifest.phases.flatMap((phase) => phase.modules)
    .filter((module) => labs.some((lab) => lab.moduleId === module.id));

  return (
    <section className="mx-auto max-w-7xl space-y-5 px-4 sm:px-6" aria-labelledby="arsenal-title">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 id="arsenal-title" className="text-xl font-extrabold text-ink-primary">AI Engineer&apos;s Arsenal</h2>
        <Link to="/roadmap" className="inline-flex items-center gap-1 text-sm font-semibold text-violet-700 hover:underline dark:text-violet-300">
          View tools on the Mission Map <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-5" role="group" aria-label="Select a technology">
        {TOOLS.map((entry, index) => (
          <ArsenalCard key={entry.name} tool={entry} selected={selected === index} onSelect={() => setSelected(index)} />
        ))}
      </div>
      <div id="arsenal-details" role="region" aria-label="Selected technology details">
        <Card className="border-line-strong p-5 sm:p-6">
          <motion.div
            key={tool.name}
            className="space-y-4"
            initial={reducedMotion ? false : { opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: reducedMotion ? 0 : 0.2 }}
          >
            <div>
              <h3 className="text-lg font-extrabold text-ink-primary">{tool.name}</h3>
              <p className="mt-1 max-w-3xl text-sm leading-relaxed text-ink-secondary">{tool.description}</p>
            </div>
            <div className="grid gap-4 border-t border-line pt-4 sm:grid-cols-3">
              <div>
                <h4 className="text-sm font-bold">Applications</h4>
                <ul className="mt-2 list-disc space-y-1 pl-4 text-sm text-ink-secondary">
                  {tool.applications.map((application) => <li key={application}>{application}</li>)}
                </ul>
              </div>
              <div>
                <h4 className="text-sm font-bold">Related modules</h4>
                <ul className="mt-2 space-y-2 text-sm text-ink-secondary">
                  {modules.map((module) => <li key={module.id}>Module {String(module.number).padStart(2, '0')} · {module.title}</li>)}
                </ul>
              </div>
              <div>
                <h4 className="text-sm font-bold">Practical labs</h4>
                <ul className="mt-2 space-y-2 text-sm">
                  {labs.map((lab) => (
                    <li key={lab.id}>
                      <Link className="text-violet-700 underline underline-offset-2 dark:text-violet-300" to={`/learn/${lab.moduleId}/${lab.lessonId}`}>
                        {lab.title.replace(/\.$/, '')}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </motion.div>
        </Card>
      </div>
    </section>
  );
}
