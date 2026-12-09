import { useState } from 'react';
import { ReactFlow, Background, Controls, type Node, type Edge } from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import {
  Bot,
  Database,
  History,
  Play,
  RotateCcw,
  Sliders,
  Sparkles,
  Workflow,
} from 'lucide-react';
import { useLearning } from '@/services/learningStore';
import { Badge, Button, Card, cn } from '@/components/ui/Primitives';

const PROMPT_TEMPLATES = [
  {
    name: 'Beginner Explainer',
    system: 'Explain AI concepts using simple everyday analogies in 3 short sentences.',
    user: 'Why do AI agents need memory and tools?',
    temp: 0.2,
  },
  {
    name: 'Strict JSON Extractor',
    system: 'Return ONLY valid JSON with keys: item, amount_inr, category.',
    user: 'Paid ₹499 for cloud vector database storage on 12 Jan.',
    temp: 0.0,
  },
  {
    name: 'Support Reply Drafter',
    system: 'Draft a polite, empathetic customer reply under 50 words based strictly on provided policy.',
    user: 'Order #4821 arrived 2 days ago and the charger is faulty.',
    temp: 0.4,
  },
];

const AGENT_NODES: Node[] = [
  { id: 'input', position: { x: 20, y: 120 }, data: { label: '1. User Input' } },
  { id: 'llm', position: { x: 200, y: 120 }, data: { label: '2. LLM Planner' } },
  { id: 'rag', position: { x: 400, y: 20 }, data: { label: '3a. Knowledge Retrieval (RAG)' } },
  { id: 'tools', position: { x: 400, y: 120 }, data: { label: '3b. Tools & APIs' } },
  { id: 'memory', position: { x: 400, y: 220 }, data: { label: '3c. Memory Store' } },
  { id: 'decision', position: { x: 610, y: 120 }, data: { label: '4. Decision Logic' } },
  { id: 'output', position: { x: 800, y: 120 }, data: { label: '5. Final Output' } },
];

const AGENT_EDGES: Edge[] = [
  { id: 'e1', source: 'input', target: 'llm', animated: true },
  { id: 'e2', source: 'llm', target: 'rag', animated: true },
  { id: 'e3', source: 'llm', target: 'tools', animated: true },
  { id: 'e4', source: 'llm', target: 'memory', animated: true },
  { id: 'e5', source: 'rag', target: 'decision' },
  { id: 'e6', source: 'tools', target: 'decision' },
  { id: 'e7', source: 'memory', target: 'decision' },
  { id: 'e8', source: 'decision', target: 'output', animated: true, label: 'Done' },
  { id: 'e9', source: 'decision', target: 'llm', label: 'Loop' },
];

const NODE_EXPLANATIONS: Record<string, string> = {
  input: 'User Input: Captures the natural-language goal plus user/session metadata.',
  llm: 'LLM Planner: Decides whether to retrieve knowledge, invoke a tool, or produce the final answer.',
  rag: 'Knowledge Retrieval: Fetches relevant passages from private PDFs/FAQs to reduce hallucinations.',
  tools: 'Tools: Executes deterministic APIs (SQL queries, calculators, CRM updates) outside the model.',
  memory: 'Memory: Stores conversation turns and tool observations across steps (`max_steps` bounded).',
  decision: 'Decision Logic: Checks if enough verified evidence exists or if another loop iteration is needed.',
  output: 'Output: Formats and validates the final grounded response before showing the user.',
};

const SAMPLE_DOCS = [
  'CareerPluse Leave Policy: Full-time interns receive 12 paid wellness days per calendar year. Unused wellness days do not carry forward.',
  'CareerPluse AI Security Standard: Never place private LLM API keys in frontend Vite bundles; route all live model calls through authenticated Firebase Cloud Functions.',
  'Agent Guardrails Policy: Every autonomous tool-calling loop must enforce max_steps <= 8 and human approval before destructive database or payment actions.',
  'RAG Grounding Guideline: Always attach source document titles when answering policy questions so users can audit claims.',
];

export function AIWorkbenchPage() {
  const [tab, setTab] = useState<'prompt' | 'agent' | 'rag'>('prompt');
  const { backendMode, askTutor } = useLearning();

  // Prompt Playground
  const [systemPrompt, setSystemPrompt] = useState(PROMPT_TEMPLATES[0].system);
  const [userPrompt, setUserPrompt] = useState(PROMPT_TEMPLATES[0].user);
  const [comparePromptB, setComparePromptB] = useState(
    'List 3 bullet points explaining why AI agents need memory and tools.'
  );
  const [temperature, setTemperature] = useState(0.2);
  const [compareMode, setCompareMode] = useState(false);
  const [promptOutput, setPromptOutput] = useState('');
  const [promptHistory, setPromptHistory] = useState<Array<{ prompt: string; tokens: number }>>([]);
  const [liveRunning, setLiveRunning] = useState(false);

  // Agent Builder
  const [selectedNodeId, setSelectedNodeId] = useState<string>('llm');
  const [traceIdx, setTraceIdx] = useState<number>(0);

  // RAG Simulator
  const [ragQuery, setRagQuery] = useState('How should API keys be handled in CareerPluse?');
  const [chunkSize, setChunkSize] = useState(115);
  const [topK, setTopK] = useState(2);

  const approxInputTokens = Math.ceil((systemPrompt.length + userPrompt.length) / 4);

  const runSimulatedPrompt = async (tryLive: boolean) => {
    setPromptHistory((prev) => [{ prompt: userPrompt.slice(0, 70), tokens: approxInputTokens }, ...prev].slice(0, 5));

    if (tryLive && backendMode === 'firebase_emulator') {
      setLiveRunning(true);
      try {
        const res = await askTutor('workbench', `System: ${systemPrompt}`, userPrompt, 'en');
        setPromptOutput(`[${res.mode}]\n${res.reply}`);
        return;
      } finally {
        setLiveRunning(false);
      }
    }

    const tone =
      temperature <= 0.3
        ? 'Focused / Deterministic (temp <= 0.3)'
        : 'Exploratory / Diverse (temp > 0.3)';
    const primary = userPrompt.toLowerCase().includes('json') || systemPrompt.toLowerCase().includes('json')
      ? `{\n  "item": "Cloud vector database storage",\n  "amount_inr": 499,\n  "category": "Infrastructure"\n}`
      : `• Tools let an LLM interact with live data (databases, search, APIs) instead of guessing.\n• Memory preserves observations across steps so the agent does not repeat work.\n• Together they turn passive text generation into goal-directed problem solving.`;

    const comparison = compareMode
      ? `\n\n--- Prompt B Comparison ---\n[Simulated Output for "${comparePromptB.slice(0, 45)}..."]\n1. Memory tracks intermediate context.\n2. Tools perform verified external actions.\n3. Step limits keep loops safe.`
      : '';

    setPromptOutput(
      `[Simulated Output — ${tone} | Approx. ~${approxInputTokens} input tokens]\n${primary}${comparison}`
    );
  };

  // Simulated lexical similarity (explicitly labeled as simulated embeddings)
  const rankedChunks = SAMPLE_DOCS.map((doc, idx) => {
    const qWords = ragQuery
      .toLowerCase()
      .split(/\W+/)
      .filter((w) => w.length > 2);
    const dLower = doc.toLowerCase();
    const hits = qWords.filter((w) => dLower.includes(w)).length;
    const score = qWords.length
      ? Math.min(0.98, Number((0.18 + (hits / qWords.length) * 0.78).toFixed(2)))
      : 0.2;
    return { id: `chunk-${idx + 1}`, text: doc.slice(0, chunkSize), score };
  })
    .sort((a, b) => b.score - a.score)
    .slice(0, topK);

  const traceSteps = [
    '1. User Input -> Goal received: "Check refund policy & order #4821"',
    '2. LLM Planner -> Needs policy text (calls RAG) and live order date (calls Tool)',
    '3. RAG + Tools -> Policy chunk & `{ days_since_delivery: 3 }` stored in Memory',
    '4. Decision Logic -> Evidence complete within step budget (2/5)',
    '5. Final Output -> Grounded refund eligibility reply returned',
  ];

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-10 sm:px-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <Badge variant="cyan">Interactive AI Workbench</Badge>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-ink-primary">
            Prompt, Agent & RAG Engineering Simulators
          </h1>
          <p className="mt-1 text-sm text-ink-secondary">
            Safe educational simulations clearly separated from live deployed AI services.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {[
            { key: 'prompt' as const, label: 'Prompt Playground', icon: Sparkles },
            { key: 'agent' as const, label: 'Visual Agent Builder', icon: Workflow },
            { key: 'rag' as const, label: 'RAG Pipeline Simulator', icon: Database },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <Button
                key={item.key}
                size="sm"
                variant={tab === item.key ? 'primary' : 'secondary'}
                onClick={() => setTab(item.key)}
              >
                <Icon className="h-3.5 w-3.5" />
                {item.label}
              </Button>
            );
          })}
        </div>
      </div>

      {/* TAB 1: Prompt Playground */}
      {tab === 'prompt' && (
        <div className="grid gap-6 lg:grid-cols-12">
          <Card className="p-6 space-y-4 lg:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-base font-bold text-ink-primary">Prompt & Parameter Controls</h2>
              <Badge variant="amber">Simulation Mode (No Paid API Required)</Badge>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {PROMPT_TEMPLATES.map((tpl) => (
                <button
                  key={tpl.name}
                  type="button"
                  onClick={() => {
                    setSystemPrompt(tpl.system);
                    setUserPrompt(tpl.user);
                    setTemperature(tpl.temp);
                  }}
                  className="rounded-lg border border-line bg-surface-subtle px-2.5 py-1 text-xs font-semibold text-ink-primary hover:border-violet-500/60"
                >
                  Template: {tpl.name}
                </button>
              ))}
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-ink-secondary">
                System Instruction (Sets role & constraints)
              </label>
              <textarea
                rows={2}
                value={systemPrompt}
                onChange={(e) => setSystemPrompt(e.target.value)}
                className="w-full rounded-xl border border-line bg-surface-base p-3 font-mono text-xs text-ink-primary focus:border-violet-500 focus:outline-none"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-ink-secondary">User Prompt A</label>
              <textarea
                rows={3}
                value={userPrompt}
                onChange={(e) => setUserPrompt(e.target.value)}
                className="w-full rounded-xl border border-line bg-surface-base p-3 font-mono text-xs text-ink-primary focus:border-violet-500 focus:outline-none"
              />
            </div>

            <label className="flex items-center gap-2 text-xs font-semibold text-ink-primary cursor-pointer">
              <input
                type="checkbox"
                checked={compareMode}
                onChange={(e) => setCompareMode(e.target.checked)}
                className="h-4 w-4 accent-violet-600"
              />
              Enable Side-by-Side Prompt B Comparison
            </label>

            {compareMode && (
              <textarea
                rows={2}
                value={comparePromptB}
                onChange={(e) => setComparePromptB(e.target.value)}
                className="w-full rounded-xl border border-line bg-surface-base p-3 font-mono text-xs text-ink-primary"
              />
            )}

            <div className="space-y-1">
              <div className="flex justify-between text-xs font-semibold">
                <span className="inline-flex items-center gap-1.5 text-ink-secondary">
                  <Sliders className="h-3.5 w-3.5" />
                  Temperature: {temperature.toFixed(1)} (0 = focused, 1 = creative)
                </span>
                <span className="text-ink-muted">
                  Approximate Tokens: ~{approxInputTokens} (~4 chars/token)
                </span>
              </div>
              <input
                type="range"
                min="0"
                max="1.2"
                step="0.1"
                value={temperature}
                onChange={(e) => setTemperature(parseFloat(e.target.value))}
                className="w-full accent-violet-600"
              />
            </div>

            <div className="flex flex-wrap gap-2">
              <Button onClick={() => runSimulatedPrompt(false)}>Run Simulation</Button>
              {backendMode === 'firebase_emulator' && (
                <Button
                  variant="secondary"
                  disabled={liveRunning}
                  onClick={() => runSimulatedPrompt(true)}
                >
                  {liveRunning ? 'Calling Gemini Proxy...' : 'Run via Firebase Proxy'}
                </Button>
              )}
              <Button
                variant="ghost"
                onClick={() => {
                  setSystemPrompt(PROMPT_TEMPLATES[0].system);
                  setUserPrompt(PROMPT_TEMPLATES[0].user);
                  setTemperature(0.2);
                  setPromptOutput('');
                }}
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset
              </Button>
            </div>
          </Card>

          <div className="space-y-5 lg:col-span-5">
            <Card className="p-6 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Bot className="h-4 w-4 text-cyan-500" />
                  <h2 className="text-base font-bold text-ink-primary">Playground Output</h2>
                </div>
                <Badge variant="default">Simulated</Badge>
              </div>
              <pre className="min-h-[200px] whitespace-pre-wrap rounded-xl border border-line bg-surface-base p-4 font-mono text-xs leading-relaxed text-ink-primary">
                {promptOutput || 'Select a template or edit the prompt, then click "Run Simulation".'}
              </pre>
            </Card>

            <Card className="p-5 space-y-2.5">
              <div className="flex items-center gap-2 text-xs font-bold text-ink-primary">
                <History className="h-4 w-4 text-violet-500" />
                Recent Prompt History
              </div>
              {promptHistory.length === 0 ? (
                <p className="text-xs text-ink-muted">No runs in this session yet.</p>
              ) : (
                <ul className="space-y-1.5 text-xs">
                  {promptHistory.map((h, i) => (
                    <li
                      key={i}
                      className="flex justify-between rounded-lg bg-surface-subtle px-2.5 py-1.5"
                    >
                      <span className="truncate pr-2 text-ink-primary">{h.prompt}</span>
                      <span className="font-mono text-ink-muted">~{h.tokens}t</span>
                    </li>
                  ))}
                </ul>
              )}
            </Card>
          </div>
        </div>
      )}

      {/* TAB 2: Visual AI Agent Builder */}
      {tab === 'agent' && (
        <div className="grid gap-6 lg:grid-cols-12">
          <Card className="p-5 space-y-4 lg:col-span-8">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-bold text-ink-primary">
                  Visual AI Agent Builder (Configurable Graph)
                </h2>
                <p className="text-xs text-ink-secondary">
                  Click any node to inspect its responsibility. This is an architectural simulation,
                  not a live deployed agent.
                </p>
              </div>
              <Badge variant="amber">Simulated Architecture</Badge>
            </div>
            <div className="h-[360px] w-full overflow-hidden rounded-xl border border-line bg-[#0b1020]">
              <ReactFlow
                nodes={AGENT_NODES}
                edges={AGENT_EDGES}
                onNodeClick={(_, node) => setSelectedNodeId(node.id)}
                fitView
              >
                <Background />
                <Controls />
              </ReactFlow>
            </div>
          </Card>

          <Card className="p-5 space-y-4 lg:col-span-4">
            <h3 className="text-sm font-bold text-ink-primary">Component & Trace Inspector</h3>
            <div className="rounded-xl border border-violet-500/30 bg-violet-500/10 p-3.5 text-xs text-ink-primary">
              {NODE_EXPLANATIONS[selectedNodeId]}
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs font-bold text-ink-primary">
                <span>Simulated Execution Trace</span>
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => setTraceIdx((i) => (i + 1) % traceSteps.length)}
                >
                  <Play className="h-3 w-3" /> Step
                </Button>
              </div>
              {traceSteps.slice(0, traceIdx + 1).map((step) => (
                <div
                  key={step}
                  className="rounded-lg border border-line bg-surface-subtle p-2.5 text-xs text-ink-primary"
                >
                  {step}
                </div>
              ))}
            </div>
          </Card>
        </div>
      )}

      {/* TAB 3: RAG Pipeline Simulator */}
      {tab === 'rag' && (
        <div className="space-y-6">
          <Card className="p-4 flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-bold text-ink-primary">
              Pipeline Flow: Document → Chunking → Simulated Embeddings → Top-K Retrieval → Context → LLM → Grounded Response
            </span>
            <Badge variant="amber">Simulated Lexical Embeddings (Illustrative)</Badge>
          </Card>

          <div className="grid gap-6 lg:grid-cols-12">
            <Card className="p-6 space-y-4 lg:col-span-5">
              <h2 className="text-base font-bold text-ink-primary">Query & Retrieval Settings</h2>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-ink-secondary">Student Query</label>
                <input
                  type="text"
                  value={ragQuery}
                  onChange={(e) => setRagQuery(e.target.value)}
                  className="w-full rounded-xl border border-line bg-surface-base px-3 py-2 text-xs text-ink-primary"
                />
              </div>
              <div className="space-y-1">
                <div className="flex justify-between text-xs font-semibold text-ink-secondary">
                  <span>Chunk Size Preview</span>
                  <span>{chunkSize} chars</span>
                </div>
                <input
                  type="range"
                  min="60"
                  max="170"
                  step="10"
                  value={chunkSize}
                  onChange={(e) => setChunkSize(Number(e.target.value))}
                  className="w-full accent-cyan-500"
                />
              </div>
              <div className="space-y-1">
                <div className="flex justify-between text-xs font-semibold text-ink-secondary">
                  <span>Top-K Retrieved Chunks</span>
                  <span>{topK}</span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="4"
                  step="1"
                  value={topK}
                  onChange={(e) => setTopK(Number(e.target.value))}
                  className="w-full accent-violet-500"
                />
              </div>
            </Card>

            <Card className="p-6 space-y-4 lg:col-span-7">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold text-ink-primary">
                  Retrieved Context & Grounded Output Preview
                </h2>
                <Badge variant="emerald">Top-{topK} Selected</Badge>
              </div>
              <div className="space-y-2">
                {rankedChunks.map((chunk, i) => (
                  <div
                    key={chunk.id}
                    className={cn(
                      'rounded-xl border p-3 text-xs',
                      i === 0
                        ? 'border-emerald-500/40 bg-emerald-500/10'
                        : 'border-line bg-surface-subtle'
                    )}
                  >
                    <div className="flex justify-between font-mono font-bold">
                      <span>{chunk.id}</span>
                      <span>Keyword Overlap Score: {chunk.score}</span>
                    </div>
                    <p className="mt-1 text-ink-primary">{chunk.text}...</p>
                  </div>
                ))}
              </div>
              <div className="rounded-xl border border-line bg-surface-base p-3.5 text-xs">
                <div className="font-bold text-ink-primary">
                  Assembled Prompt Sent to LLM (Simulated):
                </div>
                <p className="mt-1 text-ink-secondary">
                  Answer "{ragQuery}" using ONLY [{rankedChunks.map((c) => c.id).join(', ')}] and
                  cite the chunk ID.
                </p>
              </div>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}
