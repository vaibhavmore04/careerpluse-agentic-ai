import { useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, BookOpen, FlaskConical, GraduationCap, Network, Play, Search, Terminal, Wrench } from 'lucide-react';
import { Button } from '@/components/ui/Primitives';
import { CoverCard } from './CoverCard';
import { TOOL_OVERVIEWS, type LearningMode, type WorkbenchToolId } from './workbenchData';
import { PromptPlaygroundTab } from './PromptPlaygroundTab';
import { AgentBuilderTab } from './AgentBuilderTab';
import { RagSimulatorTab } from './RagSimulatorTab';
import { GameArena } from './GameArena';
import './workbench.css';

const labs = {
  prompt: { image: '/media/lab-covers/prompt-playground.webp', Icon: Terminal, description: 'Build a prompt from a role, rules, and a task.' },
  agent: { image: '/media/lab-covers/agent-builder.webp', Icon: Network, description: 'Connect steps to build an agent workflow.' },
  rag: { image: '/media/lab-covers/rag-playground.webp', Icon: Search, description: 'Find evidence in documents before giving an answer.' },
} as const;

const steps = [
  { id: 'understand', label: 'Understand', Icon: BookOpen },
  { id: 'experiment', label: 'Experiment', Icon: FlaskConical },
  { id: 'run', label: 'Run', Icon: Play },
  { id: 'result', label: 'Result', Icon: Terminal },
] as const;

export function AIWorkbenchPage() {
  const [active, setActive] = useState<WorkbenchToolId | null>(null);
  const [opened, setOpened] = useState<WorkbenchToolId[]>([]);
  const [mode, setMode] = useState<LearningMode>('guided');
  const [step, setStep] = useState(0);
  const heading = useRef<HTMLHeadingElement>(null);

  function openLab(id: WorkbenchToolId) {
    if (active !== id) setStep(mode === 'guided' ? 0 : 1);
    setOpened(current => current.includes(id) ? current : [...current, id]);
    setActive(id);
    requestAnimationFrame(() => {
      heading.current?.focus({ preventScroll: true });
      heading.current?.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
    });
  }

  function changeMode(next: LearningMode) {
    setMode(next);
    if (next === 'independent' && step === 0) setStep(1);
  }

  const overview = active ? TOOL_OVERVIEWS[active] : null;

  return (
    <div className="ai-lab">
      <div className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6 sm:py-12">
        <header className="flex flex-wrap items-end justify-between gap-5">
          <div>
            <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl">AI Lab</h1>
            <p className="mt-2 max-w-xl text-sm text-ink-secondary sm:text-base">Learn by doing. Choose a lab and practice with a simulation before running anything on a real AI model.</p>
          </div>
          <div className="lab-mode" role="group" aria-label="Learning mode">
            <button type="button" aria-pressed={mode === 'guided'} onClick={() => changeMode('guided')}>
              <GraduationCap size={16} aria-hidden="true" /> Guided
            </button>
            <button type="button" aria-pressed={mode === 'independent'} onClick={() => changeMode('independent')}>
              <Wrench size={16} aria-hidden="true" /> Sandbox
            </button>
          </div>
        </header>
        <section aria-label="Choose a lab" className="grid gap-4 md:grid-cols-3">
          {(Object.keys(labs) as WorkbenchToolId[]).map(id => (
            <CoverCard key={id} image={labs[id].image} icon={labs[id].Icon} title={TOOL_OVERVIEWS[id].title}
              description={labs[id].description} expanded={active === id} controls="lab-workspace"
              action={active === id ? 'Back to workspace' : 'Open lab'} onOpen={() => openLab(id)} />
          ))}
        </section>

        {overview && (
          <div className="lab-workspace-header">
            <h2 ref={heading} tabIndex={-1} className="lab-workspace-title text-2xl font-extrabold">{overview.title}</h2>
            <p className="text-sm text-ink-secondary">Practice simulation · no external tools or models run by default.</p>
            <nav className="lab-steps" aria-label="Lab steps">
              {steps.map(({ label, Icon }, index) => (
                <button key={label} type="button" aria-current={index === step ? 'step' : undefined} onClick={() => setStep(index)}>
                  <Icon size={17} aria-hidden="true" /> {label}
                </button>
              ))}
            </nav>
          </div>
        )}

        <div id="lab-workspace" className="lab-workspace" data-step={steps[step].id} hidden={!active}>
          {overview && step === 0 && (
            <div className="lab-surface space-y-3 p-5 sm:p-7">
              <h3 className="text-lg font-bold">What you’ll learn</h3>
              <p>{overview.whatItIs} {overview.howItWorks}</p>
              <p className="text-ink-secondary"><strong>Example:</strong> {overview.realWorldExample}</p>
            </div>
          )}
          {opened.map(id => (
            <div className="lab-tool" key={id} hidden={active !== id}>
              {id === 'prompt' && <PromptPlaygroundTab mode={mode} showResult={() => setStep(3)} editPrompt={() => setStep(1)} />}
              {id === 'agent' && <AgentBuilderTab mode={mode} />}
              {id === 'rag' && <RagSimulatorTab mode={mode} showResult={() => setStep(3)} />}
            </div>
          ))}
          <div className="flex flex-wrap items-center justify-between gap-2">
            {step > 0 ? <Button variant="ghost" onClick={() => setStep(step - 1)}><ArrowLeft size={16} /> {steps[step - 1].label}</Button> : <span />}
            {step < 3 && <Button variant="secondary" onClick={() => setStep(step + 1)}>{steps[step + 1].label} <ArrowRight size={16} /></Button>}
          </div>
        </div>
        <GameArena />
      </div>
    </div>
  );
}
