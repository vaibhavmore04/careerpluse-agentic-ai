import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { LandingAtmosphere } from './LandingMotion';

// Brand marks are sourced from Devicon and LobeHub Icons and served locally.
const TOOLS = [
  { name: 'Python', logos: ['python'], category: 'Core language' },
  { name: 'OpenAI', logos: ['openai'], category: 'Model APIs' },
  { name: 'Hugging Face', logos: ['huggingface-color'], category: 'Open models' },
  { name: 'LangChain', logos: ['langchain-color'], category: 'Orchestration' },
  { name: 'LangGraph', logos: ['langgraph-color'], category: 'Stateful agents' },
  { name: 'LlamaIndex', logos: ['llamaindex-color'], category: 'Data & RAG' },
  { name: 'CrewAI', logos: ['crewai-color'], category: 'Multi-agent systems' },
  { name: 'FastAPI', logos: ['fastapi'], category: 'AI backends' },
  { name: 'Docker', logos: ['docker'], category: 'Containers' },
  { name: 'AWS / Azure / GCP', logos: ['aws-color', 'azure-color', 'googlecloud-color'], category: 'Cloud deployment' },
];

type Technology = (typeof TOOLS)[number];
const ROWS = [TOOLS.slice(0, 5), TOOLS.slice(5)];

function ArsenalCard({ tool }: { tool: Technology }) {
  return (
    <li
      data-brand={tool.logos[0]}
      className="arsenal-tile theme-card flex items-center gap-2.5 rounded-2xl border border-line bg-surface-card p-3"
    >
      <span className="arsenal-mark flex min-h-11 shrink-0 items-center justify-center gap-0.5 rounded-xl bg-surface-elevated px-1.5" aria-hidden="true">
        {tool.logos.map((logo) => (
          <img key={logo} src={`/logos/${logo}.svg`} alt="" width={28} height={28} loading="lazy" decoding="async" className="object-contain" />
        ))}
      </span>
      <span>
        <span className="block text-sm font-bold text-ink-primary">{tool.name}</span>
        <span className="mt-0.5 block text-xs text-ink-secondary">{tool.category}</span>
      </span>
    </li>
  );
}

export function EngineerArsenal() {
  return (
    <section className="landing-scene-band mx-auto max-w-7xl space-y-5 px-4 sm:px-6" aria-labelledby="arsenal-title" data-landing-parallax="hero" data-landing-live>
      <div data-landing-reveal="right" className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 id="arsenal-title" className="text-xl font-extrabold text-ink-primary">AI Engineer&apos;s Arsenal</h2>
        <Link to="/roadmap" className="inline-flex items-center gap-1 text-sm font-semibold text-violet-700 hover:underline dark:text-violet-300">
          View tools on the Mission Map <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>
      <div className="arsenal-marquee" data-landing-reveal="sequence">
        {ROWS.map((row) => (
          <div className="arsenal-row" key={row[0].name}>
            <div className="arsenal-track">
              <ul className="arsenal-group" role="list">
                {row.map((tool) => <ArsenalCard key={tool.name} tool={tool} />)}
              </ul>
              <ul className="arsenal-group arsenal-copy" aria-hidden="true">
                {row.map((tool) => <ArsenalCard key={tool.name} tool={tool} />)}
              </ul>
            </div>
          </div>
        ))}
      </div>
      <LandingAtmosphere scene="glass" />
    </section>
  );
}
