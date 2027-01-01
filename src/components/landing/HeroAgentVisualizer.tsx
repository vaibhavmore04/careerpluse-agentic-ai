import { useEffect, useState, type CSSProperties } from 'react';
import { Brain, Check, Cpu, Database, Layers, Rocket, RotateCcw, Wrench } from 'lucide-react';
import { Button, Card, cn } from '@/components/ui/Primitives';
import './agentAssemblyLab.css';

const COMPONENTS = {
  llm: {
    name: 'LLM',
    icon: Brain,
    description: 'Interprets the request and decides what information and actions the agent needs.',
    trace: 'Identified two tasks: retrieve the leave policy and check the employee’s balance.',
  },
  rag: {
    name: 'RAG',
    icon: Database,
    description: 'Retrieval-augmented generation supplies relevant excerpts from trusted documents.',
    trace: 'Retrieved Leave Policy v2.4: eligible employees receive 12 wellness days each year.',
  },
  memory: {
    name: 'Memory',
    icon: Layers,
    description: 'Keeps track of conversation context and intermediate results across steps.',
    trace: 'Recovered the demo employee ID from the session and saved the policy excerpt.',
  },
  tools: {
    name: 'Tools',
    icon: Wrench,
    description: 'Lets the agent call approved APIs or functions to look up data and take action.',
    trace: 'Called the simulated leave-balance tool. Result: 8 days remaining.',
  },
} as const;

type ComponentId = keyof typeof COMPONENTS;
const COMPONENT_IDS: ComponentId[] = ['llm', 'rag', 'memory', 'tools'];
const TRACE = [
  ...COMPONENT_IDS.map((id) => ({ id, label: COMPONENTS[id].name, text: COMPONENTS[id].trace })),
  { id: null, label: 'Agent response', text: 'You have 8 of 12 wellness days remaining this year, based on Leave Policy v2.4 and your current balance.' },
];
const COMPONENT_TRANSFER = 'application/x-careerpluse-agent-component';

function AssemblyPartIcon({ part }: { part: ComponentId }) {
  const Icon = COMPONENTS[part].icon;
  return <span className="assembly-part-icon" aria-hidden="true"><Icon className="h-4 w-4 shrink-0" /></span>;
}

export function HeroAgentVisualizer() {
  const [selected, setSelected] = useState<ComponentId>('llm');
  const [connected, setConnected] = useState<ComponentId[]>([]);
  const [dragging, setDragging] = useState(false);
  const [step, setStep] = useState(0);

  const readiness = connected.length / COMPONENT_IDS.length * 100;
  const running = step > 0 && step < TRACE.length;
  const launched = step === TRACE.length;
  const activeId = running ? TRACE[step - 1].id : null;
  const selectedComponent = COMPONENTS[selected];

  useEffect(() => {
    if (!running) return;
    const timer = window.setTimeout(() => setStep(step + 1), 850);
    return () => window.clearTimeout(timer);
  }, [running, step]);

  function connect(id: ComponentId) {
    setSelected(id);
    if (!running) {
      setConnected((current) => current.includes(id) ? current : [...current, id]);
    }
  }

  function reset() {
    setSelected('llm');
    setConnected([]);
    setDragging(false);
    setStep(0);
  }

  return (
    <Card className="assembly-console space-y-5 p-4 sm:p-6 lg:p-7">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 id="agent-assembly-title" className="text-2xl font-extrabold tracking-tight text-ink-primary sm:text-3xl">AI Agent Assembly Lab</h2>
          <p className="mt-1 text-sm text-ink-secondary">Drag each component onto the core, or select it and choose Connect.</p>
        </div>
        <Button type="button" size="sm" variant="ghost" onClick={reset}>
          <RotateCcw className="h-4 w-4" aria-hidden="true" /> Reset lab
        </Button>
      </header>

      <div className="grid gap-4 md:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <div className="assembly-board" data-launched={launched} data-dragging={dragging}>
          {COMPONENT_IDS.map((id) => {
            const { name } = COMPONENTS[id];
            const installed = connected.includes(id);
            return (
              <div key={id} className={`assembly-slot assembly-slot--${id}`} data-connected={installed} data-active={activeId === id}>
                <span className="assembly-path" aria-hidden="true" />
                <button
                  type="button"
                  draggable={!installed && !running}
                  aria-pressed={selected === id}
                  aria-label={installed ? `${name}, connected` : name}
                  className={cn('assembly-part', selected === id && 'assembly-part--selected')}
                  onClick={() => setSelected(id)}
                  onDragStart={(event) => {
                    event.dataTransfer.setData(COMPONENT_TRANSFER, id);
                    event.dataTransfer.effectAllowed = 'copy';
                    setSelected(id);
                    setDragging(true);
                  }}
                  onDragEnd={() => setDragging(false)}
                >
                  <AssemblyPartIcon part={id} />
                  {name}
                  {installed && <Check className="h-3.5 w-3.5 shrink-0 text-emerald-700 dark:text-emerald-300" aria-hidden="true" />}
                </button>
              </div>
            );
          })}

          <button
            type="button"
            className="assembly-core"
            data-target={dragging}
            disabled={running || connected.includes(selected)}
            aria-label={connected.includes(selected) ? 'AI core' : `Connect ${selectedComponent.name} to AI core`}
            onClick={() => connect(selected)}
            onDragOver={(event) => {
              if (!running && event.dataTransfer.types.includes(COMPONENT_TRANSFER)) {
                event.preventDefault();
                event.dataTransfer.dropEffect = 'copy';
              }
            }}
            onDrop={(event) => {
              event.preventDefault();
              const id = COMPONENT_IDS.find((part) => part === event.dataTransfer.getData(COMPONENT_TRANSFER));
              if (id) connect(id);
              setDragging(false);
            }}
          >
            <span className="assembly-cube" aria-hidden="true">
              <span className="assembly-cube-front"><Cpu className="h-7 w-7" /></span>
              <span className="assembly-cube-top" />
              <span className="assembly-cube-right" />
            </span>
          </button>
        </div>

        <div className="assembly-glass flex flex-col gap-4 rounded-2xl border p-4">
          <div className="assembly-meter" style={{ '--assembly-readiness': readiness / 100 } as CSSProperties}>
            <div className="mb-2 flex justify-between gap-2 text-sm font-bold">
              <label htmlFor="agent-readiness">Agent readiness</label>
              <span>{readiness}%</span>
            </div>
            <div className="assembly-meter-track">
              <progress id="agent-readiness" className="assembly-readiness" max={100} value={readiness} />
              <span aria-hidden="true" />
            </div>
            <p className="mt-1 text-xs text-ink-secondary" role="status">{connected.length} of 4 components connected</p>
          </div>
          <div className="assembly-component-detail border-t border-line pt-3" data-part={selected}>
            <h3 className="flex items-center gap-2 font-bold">
              <AssemblyPartIcon part={selected} />
              {selectedComponent.name}
            </h3>
            <p className="mt-1 text-sm leading-relaxed text-ink-secondary">{selectedComponent.description}</p>
            <Button className="mt-3" type="button" size="sm" variant="secondary" disabled={running || connected.includes(selected)} onClick={() => connect(selected)}>
              {connected.includes(selected) ? `${selectedComponent.name} connected` : `Connect ${selectedComponent.name}`}
            </Button>
          </div>
          <Button className="mt-auto" type="button" disabled={readiness !== 100 || running} onClick={() => setStep(1)}>
            <Rocket className="h-4 w-4" aria-hidden="true" />
            {running ? 'Running simulation…' : launched ? 'Run again' : 'Launch agent'}
          </Button>
        </div>
      </div>

      <section className="assembly-glass assembly-execution rounded-2xl border p-4" data-running={running} aria-labelledby="agent-simulation-title">
        <h3 id="agent-simulation-title" className="text-sm font-bold">Simulated execution</h3>
        <p className="mt-1 text-sm text-ink-secondary">Demo request: “How many wellness days do I have left?”</p>
        {step > 0 && (
          <ol className="mt-3 space-y-2 border-l-2 border-cyan-500/40 pl-4 text-sm" aria-label="Execution trace">
            {TRACE.slice(0, step).map(({ label, text }) => (
              <li key={label}><strong>{label}:</strong> <span className="text-ink-secondary">{text}</span></li>
            ))}
          </ol>
        )}
        <div role="status">
          {launched && (
            <p className="assembly-success mt-4 flex items-center gap-2 rounded-lg border border-emerald-500/40 bg-emerald-500/10 p-3 text-sm font-bold text-emerald-800 dark:text-emerald-300">
              <Rocket className="h-4 w-4 shrink-0" aria-hidden="true" /> Mission complete — your agent launched successfully.
            </p>
          )}
        </div>
      </section>
    </Card>
  );
}
