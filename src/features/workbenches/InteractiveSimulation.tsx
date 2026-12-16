import { useState } from 'react';
import { Cpu, Play, RotateCcw, Sliders } from 'lucide-react';
import type { ContentBlock } from '@content/schemas/curriculum';
import { Badge, Button, Card, cn } from '@/components/ui/Primitives';

type SimBlock = Extract<ContentBlock, { type: 'interactive_simulation' }>;

function AiMlDlClassifierSim() {
  const [phoneInput, setPhoneInput] = useState('9876543210');
  const [txAmount, setTxAmount] = useState(32000);
  const [newDevice, setNewDevice] = useState(true);

  const regexFormatValid = /^[6-9]\d{9}$/.test(phoneInput.trim());
  const mlScore = Number(
    Math.min(1, Math.max(0, 0.000018 * txAmount + (newDevice ? 0.42 : 0.05) - 0.1)).toFixed(2)
  );

  return (
    <div className="space-y-4">
      <div className="grid gap-4 md:grid-cols-2">
        {/* Experiment A: Deterministic Regex Format Check */}
        <div className="rounded-xl border border-line bg-surface-subtle p-4 space-y-2.5 text-xs">
          <div className="flex items-center justify-between">
            <span className="font-bold text-ink-primary">1. Deterministic Rule (Format Check)</span>
            <Badge variant="emerald">Real Computation</Badge>
          </div>
          <label className="block text-ink-secondary">
            Test 10-digit Indian mobile format (`^[6-9]\d{'{9}'}$`):
          </label>
          <input
            type="text"
            value={phoneInput}
            onChange={(e) => setPhoneInput(e.target.value)}
            className="w-full rounded-lg border border-line bg-surface-base px-2.5 py-1.5 font-mono text-xs text-ink-primary"
          />
          <div
            className={cn(
              'rounded-lg p-2 font-semibold',
              regexFormatValid
                ? 'bg-emerald-500/15 text-emerald-800 dark:text-emerald-200'
                : 'bg-rose-500/15 text-rose-800 dark:text-rose-200'
            )}
          >
            {regexFormatValid
              ? 'Format Matches 10-Digit Pattern (Note: Regex checks text format ONLY—it cannot verify if the SIM is active or belongs to a real person).'
              : 'Invalid Format: Must be 10 digits starting with 6, 7, 8, or 9.'}
          </div>
        </div>

        {/* Experiment B: Learned ML Risk Scorer */}
        <div className="rounded-xl border border-line bg-surface-subtle p-4 space-y-2.5 text-xs">
          <div className="flex items-center justify-between">
            <span className="font-bold text-ink-primary">2. Learned ML Risk Weighting</span>
            <Badge variant="amber">Illustrative Formula</Badge>
          </div>
          <div className="space-y-1">
            <div className="flex justify-between">
              <span className="text-ink-secondary">Transaction Amount: ₹{txAmount.toLocaleString()}</span>
            </div>
            <input
              type="range"
              min="500"
              max="80000"
              step="500"
              value={txAmount}
              onChange={(e) => setTxAmount(Number(e.target.value))}
              className="w-full accent-violet-600"
            />
          </div>
          <label className="flex items-center gap-2 font-semibold text-ink-primary cursor-pointer">
            <input
              type="checkbox"
              checked={newDevice}
              onChange={(e) => setNewDevice(e.target.checked)}
              className="h-4 w-4 accent-violet-600"
            />
            Unrecognized New Device
          </label>
          <div className="rounded-lg border border-line bg-surface-base p-2 font-mono">
            ML Risk Score: <strong>{mlScore}</strong> ({mlScore >= 0.65 ? 'Flagged for OTP Review' : 'Approved'})
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-cyan-500/30 bg-cyan-500/10 p-3 text-xs text-ink-primary">
        <strong>3. Where Deep Learning Fits:</strong> If the bank also needs to verify a scanned
        photo ID or read handwritten cheque amounts (whether structured or unstructured inputs),
        multi-layer neural networks extract patterns automatically.
      </div>
    </div>
  );
}

function DiscriminativeVsGenerativeSim() {
  const [spamScore, setSpamScore] = useState(0.72);
  const [threshold, setThreshold] = useState(0.7);
  const [temp, setTemp] = useState(0.2);

  const label = spamScore >= threshold ? 'SPAM' : 'INBOX';

  return (
    <div className="grid gap-4 md:grid-cols-2">
      <div className="rounded-xl border border-line bg-surface-subtle p-4 space-y-3 text-xs">
        <div className="flex items-center justify-between">
          <span className="font-bold text-ink-primary">Discriminative Threshold Lab</span>
          <Badge variant="emerald">Real Math</Badge>
        </div>
        <div>
          <div className="flex justify-between mb-1">
            <span>Model Spam Probability: {spamScore.toFixed(2)}</span>
          </div>
          <input
            type="range"
            min="0.1"
            max="0.99"
            step="0.01"
            value={spamScore}
            onChange={(e) => setSpamScore(parseFloat(e.target.value))}
            className="w-full accent-blue-600"
          />
        </div>
        <div>
          <div className="flex justify-between mb-1">
            <span>Decision Threshold: {threshold.toFixed(2)}</span>
          </div>
          <input
            type="range"
            min="0.3"
            max="0.9"
            step="0.05"
            value={threshold}
            onChange={(e) => setThreshold(parseFloat(e.target.value))}
            className="w-full accent-violet-600"
          />
        </div>
        <div className="rounded-lg bg-surface-base p-2.5 font-mono">
          Predicted Label: <strong>{label}</strong> ({spamScore >= threshold ? 'score >= threshold' : 'score < threshold'})
        </div>
      </div>

      <div className="rounded-xl border border-line bg-surface-subtle p-4 space-y-3 text-xs">
        <div className="flex items-center justify-between">
          <span className="font-bold text-ink-primary">Generative Sampling Tone</span>
          <Badge variant="amber">Illustrative Demo</Badge>
        </div>
        <div>
          <div className="flex justify-between mb-1">
            <span>Creativity (Temperature): {temp.toFixed(1)}</span>
          </div>
          <input
            type="range"
            min="0"
            max="1"
            step="0.1"
            value={temp}
            onChange={(e) => setTemp(parseFloat(e.target.value))}
            className="w-full accent-cyan-500"
          />
        </div>
        <div className="rounded-lg bg-surface-base p-2.5 text-ink-primary leading-relaxed">
          {temp <= 0.3
            ? '"Hi Asha, your refund of ₹1,499 for order #4821 has been processed and will arrive in 3–5 business days."'
            : '"Hello Asha! Good news—we have just sent your ₹1,499 refund for order #4821 back to your UPI handle!"'}
        </div>
      </div>
    </div>
  );
}

function TokenNextWordSim() {
  const [text, setText] = useState('Build helpful AI assistants safely');
  const [temp, setTemp] = useState(0.2);

  const chunks = text
    .split(/(\s+)/)
    .flatMap((part) => (part.length > 6 && !part.startsWith(' ') ? [part.slice(0, 4), part.slice(4)] : [part]))
    .filter((c) => c.length > 0);

  const candidates =
    temp < 0.4
      ? [
          { token: 'and', prob: 68 },
          { token: 'with', prob: 22 },
          { token: 'today', prob: 10 },
        ]
      : [
          { token: 'and', prob: 38 },
          { token: 'orchestrating', prob: 31 },
          { token: 'step-by-step', prob: 31 },
        ];

  return (
    <div className="space-y-4">
      <div className="space-y-1.5">
        <label className="text-xs font-semibold text-ink-secondary">
          Prompt Input (Approximate Split: {chunks.length} chunks — real BPE tokenizers vary by model)
        </label>
        <input
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          className="w-full rounded-xl border border-line bg-surface-base px-3 py-2 font-mono text-xs text-ink-primary focus:border-violet-500 focus:outline-none"
        />
      </div>

      <div className="flex flex-wrap gap-1.5">
        {chunks.map((chunk, i) => (
          <span
            key={`${chunk}-${i}`}
            className={cn(
              'rounded border px-1.5 py-0.5 font-mono text-xs',
              i % 2 === 0
                ? 'border-violet-500/40 bg-violet-500/15 text-ink-primary'
                : 'border-cyan-500/40 bg-cyan-500/15 text-ink-primary'
            )}
          >
            {chunk === ' ' ? '·' : chunk}
          </span>
        ))}
      </div>

      <div className="space-y-2 rounded-xl border border-line bg-surface-subtle p-4">
        <div className="flex items-center justify-between text-xs">
          <span className="inline-flex items-center gap-1.5 font-semibold text-ink-primary">
            <Sliders className="h-3.5 w-3.5 text-violet-500" />
            Temperature: {temp.toFixed(1)} (Illustrative Next-Token Distribution)
          </span>
          <span className="text-ink-muted">
            {temp < 0.4 ? 'Focused / Factual' : 'Diverse / Exploratory'}
          </span>
        </div>
        <input
          type="range"
          min="0"
          max="1.2"
          step="0.1"
          value={temp}
          onChange={(e) => setTemp(parseFloat(e.target.value))}
          className="w-full accent-violet-600"
        />
        <div className="space-y-1.5 pt-1">
          {candidates.map((c) => (
            <div key={c.token} className="flex items-center gap-2 text-xs">
              <span className="w-28 font-mono text-ink-primary">"{c.token}"</span>
              <div className="h-2 flex-1 overflow-hidden rounded-full bg-surface-base">
                <div className="h-full bg-violet-500" style={{ width: `${c.prob}%` }} />
              </div>
              <span className="w-10 text-right font-mono text-ink-muted">{c.prob}%</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function MultimodalPipelineSim() {
  const [mods, setMods] = useState<string[]>(['text', 'image']);
  const toggle = (m: string) =>
    setMods((prev) =>
      prev.includes(m) ? (prev.length > 1 ? prev.filter((x) => x !== m) : prev) : [...prev, m]
    );

  const summary =
    mods.includes('video') || mods.length >= 3
      ? {
          name: 'Unified Multimodal Agent',
          latency: 'High (~2–6s)',
          note: 'Processes combined visual frames, audio speech, and text tokens.',
        }
      : mods.includes('image')
        ? {
            name: 'Vision-Language Pipeline',
            latency: 'Medium (~1–2.5s)',
            note: 'Pairs image patch embeddings with language reasoning for invoices, charts, or UI screenshots.',
          }
        : mods.includes('audio')
          ? {
              name: 'Speech STT / TTS Pipeline',
              latency: 'Low-Medium (~0.6–1.5s)',
              note: 'Transcribes speech to text, reasons via LLM, and optionally speaks replies back.',
            }
          : {
              name: 'Text LLM Pipeline',
              latency: 'Lowest (~0.3–1s)',
              note: 'Ideal when clean text already captures the full problem.',
            };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {['text', 'image', 'audio', 'video'].map((m) => (
          <Button
            key={m}
            size="sm"
            variant={mods.includes(m) ? 'primary' : 'secondary'}
            onClick={() => toggle(m)}
          >
            {m.toUpperCase()}
          </Button>
        ))}
      </div>
      <div className="rounded-xl border border-cyan-500/30 bg-cyan-500/10 p-4 text-xs space-y-1">
        <div className="flex items-center justify-between">
          <span className="font-bold text-cyan-800 dark:text-cyan-300">{summary.name}</span>
          <span className="font-mono text-ink-muted">{summary.latency}</span>
        </div>
        <p className="text-ink-primary">{summary.note}</p>
      </div>
    </div>
  );
}

function AgentLoopStepperSim() {
  const [injectBug, setInjectBug] = useState(false);
  const [stepIdx, setStepIdx] = useState(0);

  const normalSteps = [
    { phase: '1. GOAL', detail: 'User asks: "Is order #4821 eligible for refund?" (max_steps = 4)' },
    { phase: '2. THOUGHT → ACT', detail: 'LLM calls tool: `lookup_order(order_id="4821")`' },
    {
      phase: '3. OBSERVATION → MEMORY',
      detail: 'Tool returns `{ "delivered_days_ago": 3, "return_window": 7 }` and saves to memory.',
    },
    {
      phase: '4. FINAL ANSWER',
      detail: 'LLM sees 3 <= 7 days and responds with grounded eligibility confirmation (2/4 steps).',
    },
  ];

  const buggySteps = [
    { phase: '1. GOAL', detail: 'User asks: "Is order #4821 eligible for refund?" (max_steps = 3)' },
    { phase: '2. ACT (Attempt 1)', detail: 'Calls `lookup_order("4821")` — observation discarded!' },
    { phase: '3. ACT (Attempt 2)', detail: 'Memory empty! Repeats `lookup_order("4821")` again.' },
    {
      phase: '4. GUARDRAIL HALT',
      detail: 'Reached max_steps=3! Stopped safely before causing an infinite billing loop.',
    },
  ];

  const steps = injectBug ? buggySteps : normalSteps;

  return (
    <div className="space-y-4">
      <label className="flex items-center gap-2 text-xs font-semibold text-ink-primary cursor-pointer">
        <input
          type="checkbox"
          checked={injectBug}
          onChange={(e) => {
            setInjectBug(e.target.checked);
            setStepIdx(0);
          }}
          className="h-4 w-4 accent-amber-500"
        />
        Simulate Missing Observation Memory Bug (See why `max_steps` matters)
      </label>

      <div className="space-y-2">
        {steps.slice(0, stepIdx + 1).map((s, i) => (
          <div
            key={s.phase}
            className={cn(
              'rounded-xl border p-3 text-xs',
              i === stepIdx
                ? 'border-violet-500 bg-violet-500/15 text-ink-primary'
                : 'border-line bg-surface-subtle text-ink-secondary'
            )}
          >
            <span className="font-mono font-bold text-violet-600 dark:text-violet-300">
              {s.phase}:
            </span>{' '}
            {s.detail}
          </div>
        ))}
      </div>
      <div className="flex gap-2">
        <Button
          size="sm"
          disabled={stepIdx >= steps.length - 1}
          onClick={() => setStepIdx((i) => Math.min(steps.length - 1, i + 1))}
        >
          <Play className="h-3.5 w-3.5" />
          Step Forward
        </Button>
        <Button size="sm" variant="secondary" onClick={() => setStepIdx(0)}>
          <RotateCcw className="h-3.5 w-3.5" />
          Reset Loop
        </Button>
      </div>
    </div>
  );
}

function PatternSelectorSim() {
  const [rulesExist, setRulesExist] = useState(false);
  const [privateDocs, setPrivateDocs] = useState(true);
  const [externalTools, setExternalTools] = useState(false);

  const rec =
    rulesExist && !privateDocs && !externalTools
      ? {
          name: 'Deterministic Code',
          color: 'emerald' as const,
          note: 'Zero LLM cost, ~1ms latency, 100% predictable.',
        }
      : externalTools
        ? {
            name: 'AI Agent (+ Optional RAG)',
            color: 'violet' as const,
            note: 'Required because the system must plan and invoke external APIs/tools.',
          }
        : privateDocs
          ? {
              name: 'RAG Pipeline',
              color: 'cyan' as const,
              note: 'Grounds responses in private documents with citations without agent loop overhead.',
            }
          : {
              name: 'Direct LLM Prompt',
              color: 'blue' as const,
              note: 'Ideal for drafting, summarizing, or structured extraction on provided text.',
            };

  return (
    <div className="space-y-4">
      <div className="grid gap-2 sm:grid-cols-3">
        {[
          { label: 'Exact Rules Exist', val: rulesExist, set: setRulesExist },
          { label: 'Needs Private Docs', val: privateDocs, set: setPrivateDocs },
          { label: 'Needs External Tools/APIs', val: externalTools, set: setExternalTools },
        ].map((item) => (
          <label
            key={item.label}
            className="flex cursor-pointer items-center gap-2 rounded-xl border border-line bg-surface-subtle p-3 text-xs font-semibold text-ink-primary"
          >
            <input
              type="checkbox"
              checked={item.val}
              onChange={(e) => item.set(e.target.checked)}
              className="h-4 w-4 accent-violet-600"
            />
            {item.label}
          </label>
        ))}
      </div>
      <div className="rounded-xl border border-line bg-surface-base p-4 text-xs">
        <div className="flex items-center gap-2">
          <span className="font-semibold text-ink-muted">Recommended Architecture:</span>
          <Badge variant={rec.color}>{rec.name}</Badge>
        </div>
        <p className="mt-2 text-ink-secondary">{rec.note}</p>
      </div>
    </div>
  );
}

function DecisionExplorer({ decisions }: { decisions: NonNullable<SimBlock['decisions']> }) {
  const [step, setStep] = useState(0);
  const [choice, setChoice] = useState<number>();
  const { prompt, options, correctIndex, explanation } = decisions[step];

  return (
    <div className="space-y-3 rounded-xl border border-line bg-surface-subtle p-4">
      <fieldset className="space-y-2">
        <legend className="mb-2 text-sm font-bold">{prompt}</legend>
        {options.map((option, index) => (
          <Button key={option} type="button" variant={choice === index ? 'primary' : 'secondary'} aria-pressed={choice === index}
            className="mr-2 h-auto whitespace-normal text-left" onClick={() => setChoice(index)}>
            {option}
          </Button>
        ))}
      </fieldset>
      <p role="status" className="text-sm text-ink-secondary">
        {choice === undefined ? 'Select a decision to see its consequence.' : choice === correctIndex ? explanation : 'That choice does not meet the requirement. Try another option.'}
      </p>
      <Button type="button" variant="secondary" disabled={choice !== correctIndex}
        onClick={() => { setStep((step + 1) % decisions.length); setChoice(undefined); }}>
        {step === decisions.length - 1 ? 'Replay decisions' : 'Next decision'}
      </Button>
    </div>
  );
}

export function InteractiveSimulation({ block }: { block: SimBlock }) {
  return (
    <Card interaction="spotlight" reveal className="p-6 space-y-4 border-cyan-500/30">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Cpu className="h-4 w-4 text-cyan-500" />
          <h3 className="text-base font-bold text-ink-primary">{block.title}</h3>
        </div>
        <Badge variant="cyan">Interactive Experiment</Badge>
      </div>
      <p className="text-xs text-ink-secondary">{block.instructions}</p>

      {block.simulationKind === 'ai_ml_dl_classifier' && <AiMlDlClassifierSim />}
      {block.simulationKind === 'discriminative_vs_generative' && <DiscriminativeVsGenerativeSim />}
      {block.simulationKind === 'token_next_word_lab' && <TokenNextWordSim />}
      {block.simulationKind === 'multimodal_pipeline_explorer' && <MultimodalPipelineSim />}
      {block.simulationKind === 'agent_loop_stepper' && <AgentLoopStepperSim />}
      {block.simulationKind === 'pattern_selector_matrix' && <PatternSelectorSim />}
      {block.simulationKind === 'decision_explorer' && block.decisions && block.decisions.length > 0 && <DecisionExplorer decisions={block.decisions} />}
    </Card>
  );
}
