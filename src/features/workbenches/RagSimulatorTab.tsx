import { useEffect, useMemo, useState, type ReactNode } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Database,
  FileText,
  Lightbulb,
  Play,
  Plus,
  RotateCcw,
  Search,
  Trash2,
} from 'lucide-react';
import { Badge, Button, Card, cn } from '@/components/ui/Primitives';
import {
  DEFAULT_RAG_DOCS,
  SAMPLE_RAG_QUERIES,
  type LearningMode,
  type RagDocument,
} from './workbenchData';
import { runRagPipeline } from './workbenchSimulators';

const PIPELINE_STAGES = [
  'Read sources',
  'Split into passages',
  'Index words',
  'Find matches',
  'Answer with evidence',
];

function highlightTerms(text: string, terms: string[]): ReactNode {
  if (terms.length === 0) return text;
  const escaped = terms.map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  const regex = new RegExp(`(${escaped.join('|')})`, 'gi');
  const parts = text.split(regex);
  return parts.map((part, i) =>
    terms.some((t) => t.toLowerCase() === part.toLowerCase()) ? (
      <mark
        key={i}
        className="rounded bg-amber-400/35 px-0.5 font-semibold text-ink-primary dark:bg-amber-400/25"
      >
        {part}
      </mark>
    ) : (
      part
    )
  );
}

export function RagSimulatorTab({ mode, showResult }: { mode: LearningMode; showResult: () => void }) {
  const [docs, setDocs] = useState<RagDocument[]>(DEFAULT_RAG_DOCS);
  const [query, setQuery] = useState(SAMPLE_RAG_QUERIES[0]);
  const [chunkSize, setChunkSize] = useState(140);
  const [chunkOverlap, setChunkOverlap] = useState(20);
  const [topK, setTopK] = useState(2);
  const [minScore, setMinScore] = useState(0.25);

  const [animStage, setAnimStage] = useState<number>(PIPELINE_STAGES.length);
  const [animating, setAnimating] = useState(false);

  const result = useMemo(
    () => runRagPipeline(docs, query, chunkSize, chunkOverlap, topK, minScore),
    [docs, query, chunkSize, chunkOverlap, topK, minScore]
  );

  useEffect(() => {
    if (!animating) return;
    if (animStage >= PIPELINE_STAGES.length) {
      setAnimating(false);
      return;
    }
    const timer = window.setTimeout(() => setAnimStage((s) => s + 1), 320);
    return () => window.clearTimeout(timer);
  }, [animating, animStage]);

  const triggerPipelineAnimation = () => {
    setAnimStage(1);
    setAnimating(true);
  };

  const updateDoc = (id: string, field: 'title' | 'content', value: string) => {
    setDocs((prev) => prev.map((d) => (d.id === id ? { ...d, [field]: value } : d)));
  };

  const addDoc = () => {
    const nextNum = docs.length + 1;
    setDocs((prev) => [
      ...prev,
      {
        id: `doc-${Date.now().toString().slice(-3)}`,
        title: `Custom Note ${nextNum}`,
        content: 'Add your own policy, FAQ, or technical note here and test retrieval!',
      },
    ]);
  };

  const removeDoc = (id: string) => {
    if (docs.length <= 1) return;
    setDocs((prev) => prev.filter((d) => d.id !== id));
  };

  const resetDocs = () => {
    setDocs(DEFAULT_RAG_DOCS);
    setQuery(SAMPLE_RAG_QUERIES[0]);
    setChunkSize(140);
    setChunkOverlap(20);
    setTopK(2);
    setMinScore(0.25);
    triggerPipelineAnimation();
  };

  const exerciseComplete =
    result.isGrounded &&
    result.retrievedChunks.some((c) => c.docId === 'doc-2') &&
    chunkOverlap > 0;

  return (
    <div className="space-y-6">
      {mode === 'guided' && (
        <Card className="lab-stage-understand lab-surface border-line p-4 sm:p-5 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-sm font-bold text-ink-primary">
              <Lightbulb className="h-4 w-4 text-emerald-500" />
              Guided Exercise: Grounded Retrieval &amp; Refusal
            </div>
            <Badge variant={exerciseComplete ? 'emerald' : 'amber'}>
              {exerciseComplete ? 'Exercise Complete' : 'Try It'}
            </Badge>
          </div>
          <p className="text-xs leading-relaxed text-ink-secondary">
            <strong>Goal:</strong> Query about <em>API keys</em> with <strong>Chunk Overlap &gt; 0</strong> so the <strong>AI Security Standard</strong> is retrieved with citations. Then try asking about the <em>office Wi-Fi password</em> to see how RAG refuses to guess when no chunk matches!
          </p>
        </Card>
      )}

      {/* Animated Pipeline Strip */}
      <Card className="lab-stage-run lab-stage-result lab-surface p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-bold text-ink-primary">
            Document retrieval ? {result.allChunks.length} indexed passages
          </span>
          <Badge variant="amber">Simulated word matching</Badge>
        </div>
        <div className="lab-retrieval-flow">
          {PIPELINE_STAGES.map((label, idx) => {
            const active = animStage >= idx + 1;
            return (
              <div
                key={label}
                data-active={active}
                className={cn(
                  'rounded-xl border px-3 py-2 text-center text-xs font-bold transition-all duration-300',
                  active
                    ? 'border-emerald-500/50 bg-emerald-500/15 text-ink-primary shadow-sm'
                    : 'border-line bg-surface-base text-ink-muted opacity-65'
                )}
              >
                {label}
              </div>
            );
          })}
        </div>
      </Card>

      <div className="lab-step-panels">
        <div className="lab-stage-experiment lab-stage-run space-y-5">
          <Card interaction="spotlight" className="lab-surface p-5 space-y-4">
            <h2 className="text-base font-bold text-ink-primary">Ask a question</h2>

            <div className="space-y-1.5">
              <label htmlFor="rag-query" className="text-xs font-semibold text-ink-secondary">
                Question to search for
              </label>
              <div className="flex flex-wrap gap-2" onDragOver={event => {
                if (event.dataTransfer.types.includes('application/x-lab-document')) event.preventDefault();
              }} onDrop={event => {
                const doc = docs.find(item => item.id === event.dataTransfer.getData('application/x-lab-document'));
                if (!doc) return;
                event.preventDefault();
                setQuery(doc.title);
              }}>
                <input
                  id="rag-query"
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  className="w-full rounded-xl border border-line bg-surface-base px-3 py-2 text-xs text-ink-primary focus:border-cyan-500 focus:outline-none"
                />
                <Button className="lab-stage-run" size="sm" onClick={triggerPipelineAnimation}>
                  <Play className="h-3.5 w-3.5" /> Run
                </Button>
                <Button type="button" className="lab-stage-run" variant="secondary" size="sm" disabled={animating} onClick={showResult}>
                  See matching passages
                </Button>
              </div>
              {animating && <p role="status" className="text-sm text-ink-secondary">{PIPELINE_STAGES[animStage - 1]}…</p>}
              <div className="flex flex-wrap gap-1.5 pt-1">
                {SAMPLE_RAG_QUERIES.map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => {
                      setQuery(q);
                      triggerPipelineAnimation();
                    }}
                    className="rounded-lg border border-line bg-surface-subtle px-2 py-1 text-[11px] font-medium text-ink-secondary hover:text-ink-primary"
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>

            <details className="lab-stage-experiment lab-advanced">
              <summary>Advanced Controls</summary>
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <div className="space-y-1">
                <div className="flex justify-between text-xs font-semibold text-ink-secondary">
                  <span>Chunk Size</span>
                  <span>{chunkSize} chars</span>
                </div>
                <input
                  aria-label="Chunk Size"
                  type="range"
                  min="60"
                  max="220"
                  step="10"
                  value={chunkSize}
                  onChange={(e) => setChunkSize(Number(e.target.value))}
                  className="w-full accent-cyan-500"
                />
              </div>

              <div className="space-y-1">
                <div className="flex justify-between text-xs font-semibold text-ink-secondary">
                  <span>Chunk Overlap</span>
                  <span>{chunkOverlap} chars</span>
                </div>
                <input
                  aria-label="Chunk Overlap"
                  type="range"
                  min="0"
                  max="50"
                  step="5"
                  value={chunkOverlap}
                  onChange={(e) => setChunkOverlap(Number(e.target.value))}
                  className="w-full accent-cyan-500"
                />
              </div>

              <div className="space-y-1">
                <div className="flex justify-between text-xs font-semibold text-ink-secondary">
                  <span>Top-K Chunks</span>
                  <span>{topK}</span>
                </div>
                <input
                  aria-label="Top-K Chunks"
                  type="range"
                  min="1"
                  max="4"
                  step="1"
                  value={topK}
                  onChange={(e) => setTopK(Number(e.target.value))}
                  className="w-full accent-violet-500"
                />
              </div>

              <div className="space-y-1">
                <div className="flex justify-between text-xs font-semibold text-ink-secondary">
                  <span>Min Similarity</span>
                  <span>{minScore.toFixed(2)}</span>
                </div>
                <input
                  aria-label="Min Similarity"
                  type="range"
                  min="0"
                  max="0.7"
                  step="0.05"
                  value={minScore}
                  onChange={(e) => setMinScore(parseFloat(e.target.value))}
                  className="w-full accent-violet-500"
                />
              </div>
              </div>
            </details>
          </Card>

          {/* Editable Documents */}
          <Card className="lab-stage-experiment lab-surface p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-sm font-bold text-ink-primary">
                <FileText className="h-4 w-4 text-cyan-500" />
                Source documents ({docs.length})
              </div>
              <div className="flex gap-1.5">
                <Button size="sm" variant="secondary" onClick={addDoc}>
                  <Plus className="h-3.5 w-3.5" /> Add Doc
                </Button>
                <Button size="sm" variant="ghost" onClick={resetDocs}>
                  <RotateCcw className="h-3.5 w-3.5" /> Reset
                </Button>
              </div>
            </div>

            <p className="text-sm text-ink-secondary">Edit the sources below. Drag a source to the question field, or select Use title to search for it.</p>
            <div className="max-h-[320px] space-y-2.5 overflow-y-auto pr-1">
              {docs.map((doc) => (
                <div
                  key={doc.id}
                  className="rounded-xl border border-line bg-surface-subtle p-3 space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <input
                      aria-label={`Document title ${doc.id}`}
                      type="text"
                      value={doc.title}
                      onChange={(e) => updateDoc(doc.id, 'title', e.target.value)}
                      className="w-full rounded-lg border border-line bg-surface-base px-2 py-1 text-xs font-bold text-ink-primary"
                    />
                    <button type="button" draggable className="lab-source-action" onClick={() => setQuery(doc.title)}
                      onDragStart={event => event.dataTransfer.setData('application/x-lab-document', doc.id)}>Use title</button>
                    {docs.length > 1 && (
                      <button
                        type="button"
                        aria-label={`Remove ${doc.title}`}
                        onClick={() => removeDoc(doc.id)}
                        className="rounded p-1 text-ink-muted hover:text-rose-500"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                  <textarea
                    aria-label={`Document content ${doc.id}`}
                    rows={3}
                    value={doc.content}
                    onChange={(e) => updateDoc(doc.id, 'content', e.target.value)}
                    className="w-full rounded-lg border border-line bg-surface-base p-2 text-xs leading-relaxed text-ink-primary focus:border-cyan-500 focus:outline-none"
                  />
                </div>
              ))}
            </div>
          </Card>
        </div>

        {/* Right: Retrieved Chunks & Grounded Answer */}
        <div className="lab-stage-result space-y-5">
          <Card interaction="spotlight" className="lab-surface p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Search className="h-4 w-4 text-emerald-500" />
                <h2 className="text-base font-bold text-ink-primary">
                  Matching passages
                </h2>
              </div>
              <Badge variant={result.isGrounded ? 'emerald' : 'rose'}>
                {result.retrievedChunks.length} of {topK} Selected
              </Badge>
            </div>

            {result.retrievedChunks.length === 0 ? (
              <div className="rounded-xl border border-dashed border-rose-500/40 bg-rose-500/10 p-4 text-xs text-rose-700 dark:text-rose-300">
                No chunks met the minimum similarity score ({minScore.toFixed(2)}) for query terms:{' '}
                <span className="font-mono">{result.queryTerms.join(', ') || '(none)'}</span>.
              </div>
            ) : (
              <div className="space-y-2.5">
                {result.retrievedChunks.map((chunk, i) => (
                  <div
                    key={chunk.id}
                    className={cn(
                      'rounded-xl border p-3.5 text-xs space-y-2',
                      i === 0
                        ? 'border-emerald-500/50 bg-emerald-500/10'
                        : 'border-line bg-surface-subtle'
                    )}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-mono font-bold text-ink-primary">
                        {chunk.docTitle} • {chunk.id}
                      </span>
                      <div className="flex items-center gap-2">
                        <div className="h-2 w-20 overflow-hidden rounded-full bg-surface-base">
                          <div
                            className="h-full bg-emerald-500 transition-all duration-300"
                            style={{ width: `${Math.round(chunk.score * 100)}%` }}
                          />
                        </div>
                        <span className="font-mono font-bold text-ink-primary">
                          {chunk.score.toFixed(2)}
                        </span>
                      </div>
                    </div>
                    <p className="leading-relaxed text-ink-primary">
                      {highlightTerms(chunk.text, chunk.matchedTerms)}
                    </p>
                  </div>
                ))}
              </div>
            )}

            {/* Grounded Answer */}
            <div
              className={cn(
                'rounded-xl border p-4 text-xs space-y-2',
                result.isGrounded
                  ? 'border-emerald-500/40 bg-surface-base'
                  : 'border-amber-500/40 bg-amber-500/10'
              )}
            >
              <div className="flex items-center justify-between font-bold text-ink-primary">
                <span className="inline-flex items-center gap-1.5">
                  {result.isGrounded ? (
                    <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                  ) : (
                    <AlertCircle className="h-4 w-4 text-amber-500" />
                  )}
                  Simulated answer
                </span>
                <Badge variant={result.isGrounded ? 'emerald' : 'amber'}>
                  {result.isGrounded ? 'Cited Sources' : 'Refusal Guardrail'}
                </Badge>
              </div>
              <p className="leading-relaxed text-ink-secondary">{result.groundedAnswer}</p>
            </div>
          </Card>

          {/* All Chunk Scores Preview */}
          <Card className="p-5 space-y-2.5">
            <div className="flex items-center justify-between text-xs font-bold text-ink-primary">
              <span className="inline-flex items-center gap-1.5">
                <Database className="h-4 w-4 text-violet-500" />
                Top Candidate Chunks Across Corpus
              </span>
              <span className="text-ink-muted">Showing top 5 of {result.allChunks.length}</span>
            </div>
            <div className="space-y-1.5">
              {result.allChunks.slice(0, 5).map((chunk) => (
                <div
                  key={chunk.id}
                  className="flex items-center justify-between gap-3 rounded-lg bg-surface-subtle px-3 py-1.5 text-xs"
                >
                  <span className="truncate text-ink-secondary">
                    <strong className="font-mono text-ink-primary">{chunk.id}</strong>: {chunk.text}
                  </span>
                  <span className="shrink-0 font-mono text-[11px] font-bold text-ink-muted">
                    {chunk.score.toFixed(2)}
                  </span>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
