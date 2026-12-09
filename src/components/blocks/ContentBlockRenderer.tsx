import { useEffect, useId, useRef, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import mermaid from 'mermaid';
import {
  AlertCircle,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Download,
  ExternalLink,
  Film,
  Languages,
  PlayCircle,
  Printer,
  Send,
  Sparkles,
  Terminal,
} from 'lucide-react';
import type { ContentBlock, Lesson } from '@content/schemas/curriculum';
import { useTheme } from '@/adapters/themeAdapter';
import { useLearning } from '@/services/learningStore';
import { useVideoPackageData } from '@/hooks/useCurriculumData';
import { downloadLessonStudyPdf } from '@/lib/pdfGenerator';
import { Badge, Button, Card, cn } from '@/components/ui/Primitives';
import { InteractiveSimulation } from '@/features/workbenches/InteractiveSimulation';
import { PyodideLabRunner } from '@/features/coding-lab/PyodideLabRunner';
import { QuizRunner } from '@/features/assessments/QuizRunner';

mermaid.initialize({
  startOnLoad: false,
  securityLevel: 'strict',
  theme: 'dark',
});

function MermaidDiagram({ code, title, caption }: { code: string; title: string; caption: string }) {
  const id = useId().replace(/:/g, '');
  const [svg, setSvg] = useState<string>('');
  const { theme } = useTheme();

  useEffect(() => {
    let active = true;
    mermaid.initialize({
      startOnLoad: false,
      securityLevel: 'strict',
      theme: theme === 'dark' ? 'dark' : 'default',
      themeVariables:
        theme === 'dark'
          ? {
              primaryColor: '#312e81',
              primaryTextColor: '#f8fafc',
              primaryBorderColor: '#8b5cf6',
              lineColor: '#38bdf8',
              secondaryColor: '#0f172a',
              tertiaryColor: '#1e293b',
            }
          : {
              primaryColor: '#ede9fe',
              primaryTextColor: '#0f172a',
              primaryBorderColor: '#7c3aed',
              lineColor: '#2563eb',
            },
    });
    mermaid
      .render(`mmd_${id}`, code)
      .then((res) => {
        if (active) setSvg(res.svg);
      })
      .catch(() => {
        if (active) setSvg('');
      });
    return () => {
      active = false;
    };
  }, [code, id, theme]);

  return (
    <Card className="p-5">
      <div className="mb-3 flex items-center justify-between gap-2">
        <h3 className="text-sm font-bold text-ink-primary">{title}</h3>
        <Badge variant="cyan">Architecture Diagram</Badge>
      </div>
      {svg ? (
        <div
          className="overflow-x-auto rounded-xl border border-line bg-surface-base p-4 flex justify-center"
          dangerouslySetInnerHTML={{ __html: svg }}
        />
      ) : (
        <pre className="overflow-x-auto rounded-xl bg-surface-base p-4 text-xs text-ink-secondary">
          {code}
        </pre>
      )}
      <p className="mt-2.5 text-xs text-ink-muted">{caption}</p>
    </Card>
  );
}

function NestedSpectrumDiagram({ title, caption }: { title: string; caption: string }) {
  const [activeLayer, setActiveLayer] = useState<'ai' | 'ml' | 'dl' | 'genai'>('ai');

  const details: Record<
    typeof activeLayer,
    { label: string; badge: string; desc: string; dataNote: string }
  > = {
    ai: {
      label: 'Artificial Intelligence (AI)',
      badge: 'Broadest Umbrella',
      desc: 'Any system performing tasks associated with human intelligence—including deterministic rule engines, search algorithms, ML, and modern agents.',
      dataNote: 'Works via human-written rules, search, or learned models.',
    },
    ml: {
      label: 'Machine Learning (ML)',
      badge: 'Subset of AI',
      desc: 'Systems that learn statistical patterns and numerical weights from training examples instead of manually coded if/else rules.',
      dataNote: 'Excels on structured tables (prices, churn, credit risk) as well as text/signals.',
    },
    dl: {
      label: 'Deep Learning (DL)',
      badge: 'Subset of ML',
      desc: 'Multi-layer neural networks that compose low-level signals into high-level representations automatically.',
      dataNote:
        'Works effectively on BOTH unstructured data (images, audio, text) AND large structured/tabular datasets.',
    },
    genai: {
      label: 'Generative AI (GenAI)',
      badge: 'Cross-Cutting Capability',
      desc: 'Models that synthesize new text, images, audio, or code. Modern GenAI mostly uses Deep Learning (Transformers & Diffusion), while classical generative models also include Markov chains and Gaussian Mixture Models.',
      dataNote: 'Creates novel outputs rather than only predicting fixed classification labels.',
    },
  };

  return (
    <Card className="p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-sm font-bold text-ink-primary">{title}</h3>
        <Badge variant="violet">Interactive Nested Diagram</Badge>
      </div>

      {/* Nested Concentric Visual */}
      <div className="grid gap-5 lg:grid-cols-12 lg:items-center">
        <div className="lg:col-span-7">
          <div className="rounded-2xl border-2 border-blue-500/50 bg-blue-500/10 p-4">
            <button
              type="button"
              onClick={() => setActiveLayer('ai')}
              className={cn(
                'mb-3 text-left text-xs font-extrabold uppercase tracking-wider',
                activeLayer === 'ai' ? 'text-blue-600 dark:text-blue-300 underline' : 'text-ink-primary'
              )}
            >
              1. Artificial Intelligence (Umbrella)
            </button>

            <div className="rounded-2xl border-2 border-violet-500/50 bg-violet-500/10 p-4">
              <button
                type="button"
                onClick={() => setActiveLayer('ml')}
                className={cn(
                  'mb-3 text-left text-xs font-extrabold uppercase tracking-wider',
                  activeLayer === 'ml' ? 'text-violet-600 dark:text-violet-300 underline' : 'text-ink-primary'
                )}
              >
                2. Machine Learning (Learns from Data)
              </button>

              <div className="rounded-2xl border-2 border-cyan-500/50 bg-cyan-500/10 p-4 space-y-3">
                <button
                  type="button"
                  onClick={() => setActiveLayer('dl')}
                  className={cn(
                    'block text-left text-xs font-extrabold uppercase tracking-wider',
                    activeLayer === 'dl' ? 'text-cyan-700 dark:text-cyan-300 underline' : 'text-ink-primary'
                  )}
                >
                  3. Deep Learning (Multi-Layer Neural Networks)
                </button>

                <button
                  type="button"
                  onClick={() => setActiveLayer('genai')}
                  className={cn(
                    'w-full rounded-xl border-2 border-emerald-500/60 bg-emerald-500/15 p-3 text-left transition-all',
                    activeLayer === 'genai' && 'ring-2 ring-emerald-500/40'
                  )}
                >
                  <div className="text-xs font-extrabold text-emerald-700 dark:text-emerald-300">
                    Generative AI (Overlaps DL + Probabilistic Models)
                  </div>
                  <div className="mt-0.5 text-[11px] text-ink-secondary">
                    Synthesizes text, code, images, audio & video (Click any layer to inspect)
                  </div>
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-5 rounded-xl border border-line bg-surface-subtle p-4 space-y-2.5">
          <Badge variant="cyan">{details[activeLayer].badge}</Badge>
          <h4 className="text-sm font-extrabold text-ink-primary">{details[activeLayer].label}</h4>
          <p className="text-xs leading-relaxed text-ink-secondary">{details[activeLayer].desc}</p>
          <div className="rounded-lg border border-line bg-surface-base p-2.5 text-[11px] text-ink-primary">
            <strong>Data Note:</strong> {details[activeLayer].dataNote}
          </div>
        </div>
      </div>

      <p className="text-xs text-ink-muted">{caption}</p>
    </Card>
  );
}

function InteractiveFlowDiagram({
  block,
}: {
  block: Extract<ContentBlock, { type: 'diagram' }>;
}) {
  const nodes = block.nodes ?? [];
  const [selectedId, setSelectedId] = useState<string>(nodes[0]?.id ?? '');
  const selected = nodes.find((n) => n.id === selectedId);

  return (
    <Card className="p-5 space-y-4">
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-sm font-bold text-ink-primary">{block.title}</h3>
        <Badge variant="violet">Interactive Node Inspector</Badge>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {nodes.map((node, idx) => (
          <button
            key={node.id}
            type="button"
            onClick={() => setSelectedId(node.id)}
            className={cn(
              'rounded-xl border p-3.5 text-left transition-all',
              selectedId === node.id
                ? 'border-violet-500 bg-violet-500/15 shadow-sm'
                : 'border-line bg-surface-subtle hover:border-line-strong'
            )}
          >
            <div className="font-mono text-[11px] font-bold text-cyan-600 dark:text-cyan-400">
              0{idx + 1} • {node.role}
            </div>
            <div className="mt-1 text-sm font-bold text-ink-primary">{node.label}</div>
          </button>
        ))}
      </div>

      {selected && (
        <div className="rounded-xl border border-violet-500/30 bg-surface-base p-4 text-xs leading-relaxed text-ink-primary">
          <span className="font-bold text-violet-600 dark:text-violet-300">
            {selected.label} ({selected.role}):
          </span>{' '}
          {selected.detail}
        </div>
      )}
      <p className="text-xs text-ink-muted">{block.caption}</p>
    </Card>
  );
}

function VideoLearningBlock({
  block,
}: {
  block: Extract<ContentBlock, { type: 'video' }>;
}) {
  const [useStandardDomain, setUseStandardDomain] = useState(false);
  const [playbackUnavailable, setPlaybackUnavailable] = useState(false);
  const [showScriptDrawer, setShowScriptDrawer] = useState(false);
  const [playbackRate, setPlaybackRate] = useState(1);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  const { data: prodPackage } = useVideoPackageData(block.productionPackageId);

  const resumeKey = `cp_video_pos_${block.id}`;

  const handleStorageLoaded = () => {
    if (!videoRef.current) return;
    const saved = Number(localStorage.getItem(resumeKey) ?? '0');
    if (saved > 2 && saved < videoRef.current.duration) {
      videoRef.current.currentTime = saved;
    }
    videoRef.current.playbackRate = playbackRate;
  };

  return (
    <Card className="p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <PlayCircle className="h-5 w-5 text-violet-500" />
          <h3 className="text-base font-bold text-ink-primary">{block.title}</h3>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Badge
            variant={
              block.provenance === 'curated_external'
                ? 'emerald'
                : block.provenance === 'original_completed'
                  ? 'cyan'
                  : 'amber'
            }
          >
            {block.provenance === 'curated_external'
              ? `External YouTube Video • ${block.sourceOrg}`
              : block.provenance === 'original_completed'
                ? 'Original CareerPluse Video'
                : 'Original Video Planned (Script Ready)'}
          </Badge>
          <span className="text-xs font-mono text-ink-muted">{block.durationLabel}</span>
        </div>
      </div>

      {block.provider === 'youtube' && block.youtubeId && !playbackUnavailable ? (
        <div className="space-y-2">
          <div className="aspect-video w-full overflow-hidden rounded-xl border border-line bg-black">
            <iframe
              className="h-full w-full"
              src={`https://${useStandardDomain ? 'www.youtube.com' : 'www.youtube-nocookie.com'}/embed/${block.youtubeId}?rel=0`}
              title={block.title}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              referrerPolicy="strict-origin-when-cross-origin"
              allowFullScreen
            />
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-ink-muted">
            <span>
              Published by <strong className="text-ink-primary">{block.sourceOrg}</strong>. Use
              YouTube player gear icon for playback speed & captions.
            </span>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setUseStandardDomain((v) => !v)}
                className="font-semibold text-violet-600 dark:text-violet-300 hover:underline"
              >
                {useStandardDomain ? 'Switch to Privacy Embed' : 'Embed Blocked? Try Standard Player'}
              </button>
              <button
                type="button"
                onClick={() => setPlaybackUnavailable(true)}
                className="font-semibold text-amber-600 dark:text-amber-300 hover:underline"
              >
                Video Unavailable? View Fallback Guide
              </button>
            </div>
          </div>
        </div>
      ) : block.provider === 'storage' && block.storageUrl ? (
        <div className="space-y-2">
          <video
            ref={videoRef}
            controls
            onLoadedMetadata={handleStorageLoaded}
            onTimeUpdate={() => {
              if (videoRef.current) {
                localStorage.setItem(resumeKey, String(Math.floor(videoRef.current.currentTime)));
              }
            }}
            className="aspect-video w-full rounded-xl border border-line bg-black"
          >
            <source src={block.storageUrl} type="video/mp4" />
            {block.captionsUrl && (
              <track kind="captions" src={block.captionsUrl} srcLang="en" label="English" default />
            )}
          </video>
          <div className="flex items-center gap-2 text-xs">
            <span className="text-ink-muted">Speed:</span>
            {[0.75, 1, 1.25, 1.5, 2].map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => {
                  setPlaybackRate(r);
                  if (videoRef.current) videoRef.current.playbackRate = r;
                }}
                className={cn(
                  'rounded px-2 py-0.5 font-mono text-xs border',
                  playbackRate === r
                    ? 'border-violet-500 bg-violet-500/15 text-ink-primary'
                    : 'border-line text-ink-muted'
                )}
              >
                {r}x
              </button>
            ))}
          </div>
        </div>
      ) : (
        <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 text-xs space-y-2">
          <div className="flex items-center gap-2 font-bold text-amber-800 dark:text-amber-300">
            <AlertCircle className="h-4 w-4" />
            <span>
              {playbackUnavailable
                ? 'Fallback Mode Active — Written Summary & External Link Available'
                : 'Original CareerPluse Video Pending Studio Rendering'}
            </span>
          </div>
          <p className="text-ink-primary leading-relaxed">
            You do not need to wait: read the complete structured study material in Stage 3
            (Understand), inspect the original narration script below, or open the verified external
            resource directly.
          </p>
          {playbackUnavailable && (
            <Button size="sm" variant="secondary" onClick={() => setPlaybackUnavailable(false)}>
              Retry Embedded Player
            </Button>
          )}
        </div>
      )}

      <p className="text-xs leading-relaxed text-ink-secondary">{block.summary}</p>

      {block.keyTopics.length > 0 && (
        <div className="rounded-xl border border-line bg-surface-subtle p-4 space-y-2">
          <div className="text-xs font-bold uppercase tracking-wider text-ink-muted">
            What This Video Covers
          </div>
          <div className="grid gap-2 sm:grid-cols-2">
            {block.keyTopics.map((topic) => (
              <div key={topic.label} className="rounded-lg border border-line bg-surface-card p-2.5 text-xs">
                <div className="font-bold text-ink-primary">{topic.label}</div>
                <div className="mt-0.5 text-ink-secondary">{topic.description}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3">
        {block.sourceUrl && (
          <a
            href={block.sourceUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline"
          >
            Open Directly on {block.sourceOrg} <ExternalLink className="h-3.5 w-3.5" />
          </a>
        )}

        {prodPackage && (
          <Button
            size="sm"
            variant="secondary"
            onClick={() => setShowScriptDrawer((s) => !s)}
          >
            <Film className="h-3.5 w-3.5" />
            {showScriptDrawer
              ? 'Hide Original Video Script & Storyboard'
              : 'View Original Video Script & Storyboard'}
          </Button>
        )}
      </div>

      {showScriptDrawer && prodPackage && (
        <div className="rounded-xl border border-violet-500/30 bg-surface-base p-4 space-y-3 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-bold text-ink-primary">
              Original Production Package: {prodPackage.videoTitle}
            </span>
            <Badge variant="amber">Script & Storyboard Ready (No Video Rendered Yet)</Badge>
          </div>
          <p className="text-ink-secondary">
            <strong>Suggested Duration:</strong> {prodPackage.suggestedDuration}
          </p>
          <div className="rounded-lg border border-line bg-surface-card p-3 space-y-1">
            <div className="font-bold text-ink-primary">Complete Narration Script:</div>
            <p className="whitespace-pre-line leading-relaxed text-ink-secondary">
              {prodPackage.narrationScript}
            </p>
          </div>
          <div className="space-y-1.5">
            <div className="font-bold text-ink-primary">Storyboard Scenes:</div>
            {prodPackage.storyboardScenes.map((scene) => (
              <div key={scene.sceneNumber} className="rounded-lg border border-line bg-surface-card p-2.5">
                <div className="font-mono font-bold text-violet-600 dark:text-violet-300">
                  Scene {scene.sceneNumber} ({scene.timeRange}) — On-Screen: {scene.onScreenText}
                </div>
                <div className="mt-1 text-ink-secondary">Visual: {scene.visualInstructions}</div>
                <div className="text-ink-muted">Animation: {scene.animationRequirements}</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </Card>
  );
}

function ApplyTaskBlock({
  block,
  lessonId,
}: {
  block: Extract<ContentBlock, { type: 'project_task' }>;
  lessonId: string;
}) {
  const { progress, submitApplyTask } = useLearning();
  const saved = progress.applySubmissions[lessonId];
  const [responseText, setResponseText] = useState(saved?.responseText ?? '');
  const [checked, setChecked] = useState<string[]>(saved?.checkedCriteria ?? []);
  const [submitted, setSubmitted] = useState(Boolean(saved));

  const toggleCriterion = (c: string) => {
    setChecked((prev) => (prev.includes(c) ? prev.filter((x) => x !== c) : [...prev, c]));
  };

  const canSubmit = responseText.trim().length >= 25 && checked.length >= 1;

  const handleSubmit = async () => {
    await submitApplyTask(lessonId, responseText.trim(), checked);
    setSubmitted(true);
  };

  return (
    <Card className="p-6 space-y-5 border-violet-500/30">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-base font-bold text-ink-primary">{block.title}</h3>
        <Badge variant="violet">
          <Sparkles className="h-3 w-3" />
          Interactive Industry Scenario
        </Badge>
      </div>

      <div className="rounded-xl border border-line bg-surface-subtle p-4 space-y-2 text-xs">
        <div className="font-bold text-ink-primary">Problem Statement (Synthetic Scenario):</div>
        <p className="leading-relaxed text-ink-secondary">{block.scenario}</p>
        <div className="pt-1 font-bold text-ink-primary">Requirements:</div>
        <ul className="list-disc pl-5 space-y-1 text-ink-secondary">
          {block.requirements.map((r) => (
            <li key={r}>{r}</li>
          ))}
        </ul>
      </div>

      <div className="space-y-2">
        <label className="text-xs font-bold text-ink-primary">{block.deliverablePrompt}</label>
        <textarea
          rows={4}
          value={responseText}
          onChange={(e) => setResponseText(e.target.value)}
          placeholder="Write your architectural reasoning (minimum 25 characters) to unlock evaluation criteria & reference solution..."
          className="w-full rounded-xl border border-line bg-surface-base p-3 text-xs text-ink-primary placeholder:text-ink-muted focus:border-violet-500 focus:outline-none"
        />
      </div>

      <div className="space-y-2">
        <div className="text-xs font-bold uppercase tracking-wider text-ink-muted">
          Self-Check Criteria (Check what your design covers)
        </div>
        {block.checklist.map((item) => (
          <label
            key={item}
            className="flex cursor-pointer items-start gap-2.5 rounded-xl border border-line bg-surface-subtle p-2.5 text-xs text-ink-primary"
          >
            <input
              type="checkbox"
              checked={checked.includes(item)}
              onChange={() => toggleCriterion(item)}
              className="mt-0.5 h-4 w-4 accent-violet-600"
            />
            <span>{item}</span>
          </label>
        ))}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <Button size="sm" disabled={!canSubmit} onClick={handleSubmit}>
          <Send className="h-3.5 w-3.5" />
          {submitted ? 'Update Submitted Reasoning' : 'Submit Answer to Unlock Reference'}
        </Button>
        {!canSubmit && (
          <span className="text-[11px] text-ink-muted">
            Write at least 25 characters and select 1+ criterion.
          </span>
        )}
      </div>

      {submitted && (
        <div className="space-y-3 rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-4 text-xs">
          <div className="flex items-center gap-2 font-bold text-emerald-800 dark:text-emerald-200">
            <CheckCircle2 className="h-4 w-4" />
            Submission Recorded — Compare With Reference Solution
          </div>
          <p className="leading-relaxed text-ink-primary">{block.referenceSolution}</p>
          <div className="border-t border-emerald-500/20 pt-2">
            <div className="font-bold text-ink-primary">Alternative Valid Approaches:</div>
            <ul className="mt-1 list-disc pl-5 space-y-1 text-ink-secondary">
              {block.alternativeApproaches.map((alt) => (
                <li key={alt}>{alt}</li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </Card>
  );
}

function FlashcardDeck({
  cards,
}: {
  cards: Array<{ id: string; front: string; back: string; skillTag: string }>;
}) {
  const [idx, setIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const card = cards[idx];
  if (!card) return null;

  return (
    <Card className="p-5 space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-bold text-ink-primary">Active Recall Flashcards</h3>
        <Badge variant="violet">
          Card {idx + 1} / {cards.length}
        </Badge>
      </div>

      <button
        type="button"
        onClick={() => setFlipped((f) => !f)}
        className="w-full min-h-[135px] rounded-2xl border border-line-strong bg-surface-subtle p-6 text-center transition-colors hover:border-violet-500/60"
      >
        <div className="text-[11px] font-bold uppercase tracking-wider text-ink-muted">
          {flipped ? 'Answer (Click to Flip Back)' : 'Question (Click to Reveal)'}
        </div>
        <p className="mt-3 text-sm font-semibold leading-relaxed text-ink-primary">
          {flipped ? card.back : card.front}
        </p>
      </button>

      <div className="flex items-center justify-between">
        <Button
          variant="secondary"
          size="sm"
          disabled={idx === 0}
          onClick={() => {
            setIdx((i) => Math.max(0, i - 1));
            setFlipped(false);
          }}
        >
          Previous Card
        </Button>
        <Button
          size="sm"
          disabled={idx >= cards.length - 1}
          onClick={() => {
            setIdx((i) => Math.min(cards.length - 1, i + 1));
            setFlipped(false);
          }}
        >
          Next Card
        </Button>
      </div>
    </Card>
  );
}

function downloadStudyNotesMarkdown(lesson: Lesson) {
  const content = [
    `# CareerPluse — ${lesson.title}`,
    `Module: ${lesson.moduleId} | Version: ${lesson.version}`,
    '',
    '## Lesson Summary',
    lesson.summary,
    '',
    '## Learning Objectives',
    ...lesson.objectives.map((o) => `- ${o}`),
    '',
    '## Key Glossary',
    ...lesson.glossary.map((g) => `- **${g.term}**: ${g.simpleDefinition} (Example: ${g.everydayExample})`),
    '',
    '## Key Takeaways',
    ...lesson.keyTakeaways.map((k) => `- ${k}`),
    '',
    '## Common Mistakes & Fixes',
    ...lesson.commonMistakes.map((m) => `- **Mistake:** ${m.mistake}\n  - **Fix:** ${m.fix}`),
    '',
    '## Interview Questions',
    ...lesson.interviewQuestions.map((q) => `### ${q.question}\n${q.answer}`),
  ].join('\n');

  const blob = new Blob([content], { type: 'text/markdown;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${lesson.id}-study-notes.md`;
  a.click();
  URL.revokeObjectURL(url);
}

export function ContentBlockRenderer({
  block,
  lesson,
}: {
  block: ContentBlock;
  lesson: Lesson;
}) {
  const { assistLang } = useTheme();
  const [showAdvanced, setShowAdvanced] = useState(false);

  switch (block.type) {
    case 'text':
      return (
        <Card className="p-6 space-y-4">
          {block.title && (
            <h3 className="text-lg font-bold text-ink-primary">{block.title}</h3>
          )}
          <div className="prose prose-sm dark:prose-invert max-w-none text-ink-secondary leading-relaxed space-y-3 [&_strong]:text-ink-primary [&_code]:rounded [&_code]:bg-surface-subtle [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:text-xs [&_table]:w-full [&_table]:border-collapse [&_th]:border [&_th]:border-line [&_th]:bg-surface-subtle [&_th]:p-2 [&_th]:text-left [&_td]:border [&_td]:border-line [&_td]:p-2">
            <ReactMarkdown remarkPlugins={[remarkGfm]}>{block.markdown}</ReactMarkdown>
          </div>

          {block.advancedMarkdown && (
            <div className="rounded-xl border border-line bg-surface-subtle/60">
              <button
                type="button"
                onClick={() => setShowAdvanced((v) => !v)}
                className="flex w-full items-center justify-between px-4 py-2.5 text-xs font-bold text-violet-700 dark:text-violet-300"
              >
                <span>Optional Deeper Technical Note (For Advanced Learners)</span>
                {showAdvanced ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
              </button>
              {showAdvanced && (
                <div className="border-t border-line px-4 py-3 text-xs leading-relaxed text-ink-secondary">
                  <ReactMarkdown remarkPlugins={[remarkGfm]}>{block.advancedMarkdown}</ReactMarkdown>
                </div>
              )}
            </div>
          )}

          {block.bilingualNote && (
            <div className="rounded-xl border border-cyan-500/30 bg-cyan-500/10 p-4">
              <div className="flex items-center gap-2 text-xs font-bold text-cyan-800 dark:text-cyan-300">
                <Languages className="h-4 w-4" />
                <span>
                  {assistLang === 'mr'
                    ? 'मराठी समजूत (Simple Intuition)'
                    : assistLang === 'hinglish'
                      ? 'Hinglish Intuition (Simple Explanation)'
                      : 'Hinglish / मराठी Help Available (Switch in top header)'}
                </span>
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-ink-primary">
                {assistLang === 'mr' ? block.bilingualNote.marathi : block.bilingualNote.hinglish}
              </p>
            </div>
          )}
        </Card>
      );

    case 'video':
      return <VideoLearningBlock block={block} />;

    case 'diagram':
      if (block.engine === 'nested_spectrum') {
        return <NestedSpectrumDiagram title={block.title} caption={block.caption} />;
      }
      return block.engine === 'interactive_flow' ? (
        <InteractiveFlowDiagram block={block} />
      ) : (
        <MermaidDiagram
          code={block.mermaidCode ?? ''}
          title={block.title}
          caption={block.caption}
        />
      );

    case 'code':
      return (
        <Card className="p-5 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Terminal className="h-4 w-4 text-cyan-500" />
              <h3 className="text-sm font-bold text-ink-primary">{block.title}</h3>
            </div>
            <Badge variant="default">{block.language}</Badge>
          </div>
          <pre className="overflow-x-auto rounded-xl border border-line bg-[#0b1020] p-4 font-mono text-xs leading-relaxed text-slate-100">
            <code>{block.code}</code>
          </pre>
          {block.expectedOutput && (
            <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3">
              <div className="text-[11px] font-bold uppercase text-emerald-700 dark:text-emerald-300">
                Expected Output
              </div>
              <pre className="mt-1 font-mono text-xs text-ink-primary">{block.expectedOutput}</pre>
            </div>
          )}
          <p className="text-xs leading-relaxed text-ink-secondary">{block.explanation}</p>
        </Card>
      );

    case 'interactive_simulation':
      return <InteractiveSimulation block={block} />;

    case 'coding_exercise':
      return <PyodideLabRunner labId={block.labId} lessonId={lesson.id} />;

    case 'quiz':
      return <QuizRunner quizId={block.quizId} lessonId={lesson.id} />;

    case 'project_task':
      return <ApplyTaskBlock block={block} lessonId={lesson.id} />;

    case 'flashcard':
      return <FlashcardDeck cards={block.cards} />;

    case 'downloadable_resource':
      return (
        <Card className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="text-sm font-bold text-ink-primary">{block.title}</h3>
            <p className="mt-0.5 text-xs text-ink-secondary">{block.description}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button size="sm" onClick={() => downloadLessonStudyPdf(lesson)}>
              <Download className="h-4 w-4" />
              Download PDF Notes
            </Button>
            <Button variant="secondary" size="sm" onClick={() => downloadStudyNotesMarkdown(lesson)}>
              <Download className="h-4 w-4" />
              Markdown (.md)
            </Button>
            <Button variant="ghost" size="sm" onClick={() => window.print()}>
              <Printer className="h-4 w-4" />
              Print
            </Button>
          </div>
        </Card>
      );

    case 'external_reference':
      return (
        <Card className="p-5 space-y-3">
          <h3 className="text-sm font-bold text-ink-primary">
            Official Documentation & Verified Reading
          </h3>
          <div className="space-y-2">
            {block.items.map((item) => (
              <a
                key={item.url}
                href={item.url}
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-between rounded-xl border border-line bg-surface-subtle p-3 hover:border-blue-500/60 transition-colors"
              >
                <div>
                  <div className="text-xs font-bold text-ink-primary">
                    {item.title}{' '}
                    <span className="font-normal text-ink-muted">• {item.org}</span>
                  </div>
                  <p className="mt-0.5 text-xs text-ink-secondary">{item.note}</p>
                </div>
                <ExternalLink className="h-4 w-4 shrink-0 text-blue-500" />
              </a>
            ))}
          </div>
        </Card>
      );
  }
}
