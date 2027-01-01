import { useMemo, useState } from 'react';
import {
  Bot,
  CheckCircle2,
  Columns2,
  HelpCircle,
  History,
  Lightbulb,
  Play,
  RotateCcw,
  Sliders,
  Sparkles,
  XCircle,
} from 'lucide-react';
import { useLearning } from '@/services/learningStore';
import { Badge, Button, Card, cn } from '@/components/ui/Primitives';
import { PROMPT_TEMPLATES, type LearningMode } from './workbenchData';
import { simulatePromptRun, type PromptSimulationResult } from './workbenchSimulators';

interface HistoryEntry {
  id: number;
  system: string;
  user: string;
  temperature: number;
  maxTokens: number;
  tokens: number;
}

export function PromptPlaygroundTab({ mode, showResult, editPrompt }: {
  mode: LearningMode;
  showResult: () => void;
  editPrompt: () => void;
}) {
  const { backendMode, askTutor } = useLearning();

  const [systemPrompt, setSystemPrompt] = useState(PROMPT_TEMPLATES[0].system);
  const [userPrompt, setUserPrompt] = useState(PROMPT_TEMPLATES[0].user);
  const [comparePromptB, setComparePromptB] = useState(
    'List 3 bullet points explaining why AI agents need memory and tools.'
  );
  const [temperature, setTemperature] = useState(PROMPT_TEMPLATES[0].temp);
  const [maxTokens, setMaxTokens] = useState(PROMPT_TEMPLATES[0].maxTokens);
  const [compareMode, setCompareMode] = useState(false);
  const [showTempDemo, setShowTempDemo] = useState(false);
  const [liveRunning, setLiveRunning] = useState(false);
  const [liveReply, setLiveReply] = useState('');

  const [resultA, setResultA] = useState<PromptSimulationResult | null>(null);
  const [resultB, setResultB] = useState<PromptSimulationResult | null>(null);
  const [history, setHistory] = useState<HistoryEntry[]>([]);

  const approxInputTokens = Math.max(1, Math.ceil((systemPrompt.length + userPrompt.length) / 4));

  const tempDemoSamples = useMemo(() => {
    if (!showTempDemo) return [];
    return [
      { label: '0.1 (Focused)', res: simulatePromptRun(systemPrompt, userPrompt, 0.1, maxTokens) },
      { label: '0.6 (Balanced)', res: simulatePromptRun(systemPrompt, userPrompt, 0.6, maxTokens) },
      { label: '1.1 (Creative)', res: simulatePromptRun(systemPrompt, userPrompt, 1.1, maxTokens) },
    ];
  }, [showTempDemo, systemPrompt, userPrompt, maxTokens]);

  const exerciseCompleted = Boolean(
    resultA?.analysis.isValidJson && temperature <= 0.3
  );

  const runSimulation = async (tryLive: boolean) => {
    setLiveReply('');
    showResult();
    setHistory((prev) =>
      [
        {
          id: Date.now(),
          system: systemPrompt,
          user: userPrompt,
          temperature,
          maxTokens,
          tokens: approxInputTokens,
        },
        ...prev,
      ].slice(0, 6)
    );

    if (tryLive && backendMode === 'firebase_emulator') {
      setLiveRunning(true);
      try {
        const res = await askTutor('workbench', `System: ${systemPrompt}`, userPrompt, 'en');
        setLiveReply(`[${res.mode}]\n${res.reply}`);
      } catch {
        setLiveReply('The Firebase proxy could not respond. Return to Run to try again or use the local simulator.');
      } finally {
        setLiveRunning(false);
      }
      return;
    }

    setResultA(simulatePromptRun(systemPrompt, userPrompt, temperature, maxTokens));
    if (compareMode) {
      setResultB(simulatePromptRun(systemPrompt, comparePromptB, temperature, maxTokens));
    } else {
      setResultB(null);
    }
  };

  function applyTemplate(id: string) {
    const template = PROMPT_TEMPLATES.find(item => item.id === id);
    if (!template) return;
    setSystemPrompt(template.system);
    setUserPrompt(template.user);
    setTemperature(template.temp);
    setMaxTokens(template.maxTokens);
  }

  const resetAll = () => {
    setSystemPrompt(PROMPT_TEMPLATES[0].system);
    setUserPrompt(PROMPT_TEMPLATES[0].user);
    setTemperature(PROMPT_TEMPLATES[0].temp);
    setMaxTokens(PROMPT_TEMPLATES[0].maxTokens);
    setCompareMode(false);
    setShowTempDemo(false);
    setResultA(null);
    setResultB(null);
    setLiveReply('');
  };

  return (
    <div className="space-y-6">
      {mode === 'guided' && (
        <Card className="lab-stage-understand lab-surface border-line p-4 sm:p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-sm font-bold text-ink-primary">
              <Lightbulb className="h-4 w-4 text-violet-500" />
              Guided Exercise: Build a Reliable JSON Extractor
            </div>
            <Badge variant={exerciseCompleted ? 'emerald' : 'amber'}>
              {exerciseCompleted ? 'Exercise Complete' : 'Try It'}
            </Badge>
          </div>
          <p className="text-xs leading-relaxed text-ink-secondary">
            <strong>Goal:</strong> Choose the <em>Strict JSON Extractor</em> template (or write your own JSON system instruction), set <strong>Temperature ≤ 0.3</strong> so the format stays predictable, and click <strong>Run Simulation</strong>.
          </p>
        </Card>
      )}

      <div className="lab-step-panels">
        {/* Left: Controls */}
        <Card interaction="spotlight" className="lab-stage-experiment lab-stage-run lab-surface p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base font-bold text-ink-primary">Build your prompt</h2>
            
          </div>

          <p className="lab-stage-experiment text-sm text-ink-secondary">Click a template or drag it onto either prompt block. Then edit the rules and task.</p>
          <div className="lab-stage-run text-sm text-ink-secondary">Run your current prompt with the local simulator. It returns a practice response, not live model output.</div>
          <div className="lab-stage-experiment space-y-4">
          <div className="space-y-1.5">
            <span className="text-xs font-semibold text-ink-secondary">Quick Templates</span>
            <div className="flex flex-wrap gap-1.5">
              {PROMPT_TEMPLATES.map((tpl) => (
                <button
                  key={tpl.id}
                  type="button"
                  title={tpl.description}
                  draggable
                  onDragStart={event => event.dataTransfer.setData('application/x-lab-template', tpl.id)}
                  onClick={() => applyTemplate(tpl.id)}
                  className="rounded-lg border border-line bg-surface-subtle px-2.5 py-1.5 text-xs font-semibold text-ink-primary transition-colors hover:border-violet-500/60"
                >
                  {tpl.name}
                </button>
              ))}
            </div>
          </div>

          <div className="lab-prompt-flow space-y-3" onDragOver={event => {
            if (event.dataTransfer.types.includes('application/x-lab-template')) event.preventDefault();
          }} onDrop={event => {
            const id = event.dataTransfer.getData('application/x-lab-template');
            if (!id) return;
            event.preventDefault();
            applyTemplate(id);
          }}>
          <div className="lab-prompt-block space-y-1">
            <div className="flex flex-wrap items-center justify-between gap-1">
              <label htmlFor="sys-prompt" className="text-xs font-semibold text-ink-secondary">
                Role and rules
              </label>
              {mode === 'guided' && (
                <span className="inline-flex items-center gap-1 text-[11px] text-ink-muted">
                  <HelpCircle className="h-3 w-3" /> Acts like the AI&apos;s rulebook
                </span>
              )}
            </div>
            <textarea
              id="sys-prompt"
              rows={2}
              value={systemPrompt}
              onChange={(e) => setSystemPrompt(e.target.value)}
              placeholder="e.g., Return ONLY valid JSON with keys: item, amount_inr."
              className="w-full rounded-xl border border-line bg-surface-base p-3 font-mono text-xs text-ink-primary focus:border-violet-500 focus:outline-none"
            />
          </div>

          <div className="lab-prompt-block space-y-1">
            <label htmlFor="user-prompt-a" className="text-xs font-semibold text-ink-secondary">
              Task for the AI
            </label>
            <textarea
              id="user-prompt-a"
              rows={3}
              value={userPrompt}
              onChange={(e) => setUserPrompt(e.target.value)}
              placeholder="Enter the question or task you want the model to handle..."
              className="w-full rounded-xl border border-line bg-surface-base p-3 font-mono text-xs text-ink-primary focus:border-violet-500 focus:outline-none"
            />
          </div>

          </div>
          <details className="lab-advanced">
            <summary>Advanced Controls</summary>
            <div className="space-y-4 pt-3">
          <div className="flex flex-wrap items-center gap-4">
            <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold text-ink-primary">
              <input
                type="checkbox"
                checked={compareMode}
                onChange={(e) => setCompareMode(e.target.checked)}
                className="h-4 w-4 accent-violet-600"
              />
              <Columns2 className="h-3.5 w-3.5 text-violet-500" />
              Enable A/B Prompt Comparison
            </label>

            <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold text-ink-primary">
              <input
                type="checkbox"
                checked={showTempDemo}
                onChange={(e) => setShowTempDemo(e.target.checked)}
                className="h-4 w-4 accent-violet-600"
              />
              <Sparkles className="h-3.5 w-3.5 text-amber-500" />
              Show Temperature Demo (0.1 vs 0.6 vs 1.1)
            </label>
          </div>

          {compareMode && (
            <div className="space-y-1">
              <label htmlFor="user-prompt-b" className="text-xs font-semibold text-ink-secondary">
                User Prompt B (Alternative phrasing to test)
              </label>
              <textarea
                id="user-prompt-b"
                rows={2}
                value={comparePromptB}
                onChange={(e) => setComparePromptB(e.target.value)}
                className="w-full rounded-xl border border-line bg-surface-base p-3 font-mono text-xs text-ink-primary focus:border-violet-500 focus:outline-none"
              />
            </div>
          )}

          {/* Sliders */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1 rounded-xl border border-line bg-surface-subtle p-3">
              <div className="flex justify-between text-xs font-semibold">
                <span className="inline-flex items-center gap-1.5 text-ink-primary">
                  <Sliders className="h-3.5 w-3.5 text-violet-500" />
                  Temperature: {temperature.toFixed(1)}
                </span>
                <span className="text-ink-muted">
                  {temperature <= 0.3 ? 'Focused' : temperature <= 0.7 ? 'Balanced' : 'Creative'}
                </span>
              </div>
              <input
                aria-label="Temperature"
                type="range"
                min="0"
                max="1.2"
                step="0.1"
                value={temperature}
                onChange={(e) => setTemperature(parseFloat(e.target.value))}
                className="w-full accent-violet-600"
              />
              <p className="text-[11px] text-ink-muted">
                Lower = consistent facts/JSON. Higher = varied wording.
              </p>
            </div>

            <div className="space-y-1 rounded-xl border border-line bg-surface-subtle p-3">
              <div className="flex justify-between text-xs font-semibold">
                <span className="text-ink-primary">Max Output Tokens: {maxTokens}</span>
                <span className="text-ink-muted">Input: ~{approxInputTokens}t</span>
              </div>
              <input
                aria-label="Max Output Tokens"
                type="range"
                min="40"
                max="240"
                step="20"
                value={maxTokens}
                onChange={(e) => setMaxTokens(Number(e.target.value))}
                className="w-full accent-violet-600"
              />
              <p className="text-[11px] text-ink-muted">
                Caps response length (~4 characters per token).
              </p>
            </div>
          </div>

              </div>
          </details>
          </div>
          {/* Actions */}
          <div className="lab-stage-run flex flex-wrap gap-2">
            <Button onClick={() => runSimulation(false)}>
              <Play className="h-3.5 w-3.5" /> Run Simulation
            </Button>
            {backendMode === 'firebase_emulator' && (
              <Button variant="secondary" disabled={liveRunning} onClick={() => runSimulation(true)}>
                {liveRunning ? 'Waiting for proxy...' : 'Try live AI via Firebase'}
              </Button>
            )}
            <Button variant="ghost" onClick={resetAll}>
              <RotateCcw className="h-3.5 w-3.5" /> Reset
            </Button>
          </div>
        </Card>

        {/* Right: Output & Analysis */}
        <div className="lab-stage-result space-y-5">
          <Card interaction="spotlight" className="lab-surface p-5 sm:p-6 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Bot className="h-4 w-4 text-cyan-500" />
                <h2 className="text-base font-bold text-ink-primary">
                  {compareMode ? 'A/B Output Comparison' : 'Simulated Output'}
                </h2>
              </div>
              <Badge variant={liveReply ? 'emerald' : 'default'}>
                {liveReply ? 'Firebase Proxy' : 'Simulated'}
              </Badge>
            </div>

            {liveRunning ? <p role="status">Waiting for the Firebase proxy…</p> : liveReply ? (
              <pre className="min-h-[160px] whitespace-pre-wrap rounded-xl border border-line bg-surface-base p-4 font-mono text-xs leading-relaxed text-ink-primary">
                {liveReply}
              </pre>
            ) : !resultA ? (
              <div className="flex min-h-[160px] items-center justify-center rounded-xl border border-dashed border-line bg-surface-base p-4 text-center text-xs text-ink-muted">
                Pick a template or edit the prompt, then click &ldquo;Run Simulation&rdquo; to inspect the output and analysis.
              </div>
            ) : (
              <div className={cn('grid gap-3', compareMode && resultB ? 'sm:grid-cols-2' : 'grid-cols-1')}>
                <div className="space-y-1.5">
                  {compareMode && <span className="text-[11px] font-bold text-ink-secondary">Output A</span>}
                  <pre className="min-h-[140px] whitespace-pre-wrap rounded-xl border border-line bg-surface-base p-3.5 font-mono text-xs leading-relaxed text-ink-primary">
                    {resultA.output}
                  </pre>
                </div>
                {compareMode && resultB && (
                  <div className="space-y-1.5">
                    <span className="text-[11px] font-bold text-ink-secondary">Output B</span>
                    <pre className="min-h-[140px] whitespace-pre-wrap rounded-xl border border-line bg-surface-base p-3.5 font-mono text-xs leading-relaxed text-ink-primary">
                      {resultB.output}
                    </pre>
                  </div>
                )}
              </div>
            )}

            {/* Output Analysis */}
            {resultA && !liveReply && (
              <div className="rounded-xl border border-line bg-surface-subtle p-3.5 space-y-2.5 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-2 font-bold text-ink-primary">
                  <span>Output Analysis</span>
                  <span className="font-mono text-[11px] text-ink-muted">
                    {resultA.analysis.wordCount} words • ~{resultA.analysis.outputTokens} out tokens • {resultA.analysis.formatDetected}
                  </span>
                </div>
                <p className="text-ink-secondary">{resultA.analysis.temperatureNote}</p>
                <div className="flex flex-wrap gap-2">
                  {resultA.analysis.constraints.map((c) => (
                    <span
                      key={c.label}
                      className={cn(
                        'inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold',
                        c.met
                          ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                          : 'bg-rose-500/15 text-rose-700 dark:text-rose-300'
                      )}
                    >
                      {c.met ? <CheckCircle2 className="h-3 w-3" /> : <XCircle className="h-3 w-3" />}
                      {c.label}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </Card>

          {/* History */}
          <Card interaction="spotlight" className="lab-surface p-5 space-y-2.5">
            <div className="flex items-center justify-between text-xs font-bold text-ink-primary">
              <span className="inline-flex items-center gap-2">
                <History className="h-4 w-4 text-violet-500" />
                Session History (Click to restore)
              </span>
              {history.length > 0 && (
                <button
                  type="button"
                  onClick={() => setHistory([])}
                  className="text-[11px] font-semibold text-ink-muted hover:text-ink-primary"
                >
                  Clear
                </button>
              )}
            </div>
            {history.length === 0 ? (
              <p className="text-xs text-ink-muted">No runs in this session yet.</p>
            ) : (
              <ul className="space-y-1.5 text-xs">
                {history.map((h) => (
                  <li key={h.id}>
                    <button
                      type="button"
                      onClick={() => {
                        setSystemPrompt(h.system);
                        setUserPrompt(h.user);
                        setTemperature(h.temperature);
                        setMaxTokens(h.maxTokens);
                        editPrompt();
                      }}
                      className="flex w-full items-center justify-between rounded-lg bg-surface-subtle px-2.5 py-1.5 text-left transition-colors hover:bg-surface-base"
                    >
                      <span className="truncate pr-2 text-ink-primary">{h.user || '(Empty prompt)'}</span>
                      <span className="shrink-0 font-mono text-[11px] text-ink-muted">
                        t={h.temperature.toFixed(1)} • ~{h.tokens}t
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>
      </div>

      {/* Temperature Demonstration Strip */}
      {showTempDemo && (
        <Card className="lab-stage-experiment lab-surface p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-ink-primary">
              Temperature Demonstration on Your Current Prompt
            </h3>
            <Badge variant="violet">Live Comparison</Badge>
          </div>
          <div className="grid gap-3 md:grid-cols-3">
            {tempDemoSamples.map((sample) => (
              <div key={sample.label} className="rounded-xl border border-line bg-surface-subtle p-3.5 space-y-2">
                <div className="text-xs font-bold text-ink-primary">{sample.label}</div>
                <pre className="whitespace-pre-wrap font-mono text-[11px] leading-relaxed text-ink-secondary">
                  {sample.res.output}
                </pre>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}
