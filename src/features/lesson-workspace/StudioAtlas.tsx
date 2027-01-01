import { useMemo, useState } from 'react';
import { AudioLines, Binary, BookOpen, Bot, Boxes, BrainCircuit, Braces, Check, CheckCircle2, ChevronDown, CircuitBoard, Cloud, Database, FileCheck, FileSearch, FlaskConical, Gamepad2, GitBranch, GraduationCap, HelpCircle, Image, Layers, Lightbulb, ListChecks, Lock, MessageSquare, Network, ScanLine, ShieldCheck, Swords, Target, Terminal, Workflow } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { Lesson } from '@content/schemas/curriculum';
import { getStudioWorkedCheck } from '@content/modules/studioWorkedChecks';

const glyphGroups = [
  BrainCircuit, Terminal, MessageSquare, Binary, Image,
  Braces, Database, Bot, Network, Workflow,
  FileSearch, CircuitBoard, FileSearch, Layers, ScanLine,
  ShieldCheck, GitBranch, Cloud, AudioLines, Boxes,
  FileCheck, ShieldCheck, Workflow, Target, Network,
  Lock, AudioLines, FlaskConical, ListChecks, GraduationCap,
];


export function StudioModuleIcon({ module }: { module: number }) {
  const Icon = glyphGroups[module - 1] ?? BookOpen;
  return <span className="studio-module-illustration" data-color={module % 6}><Icon size={18} aria-hidden="true" /></span>;
}

export function StudioLearningMap({ lessons, current, completed }: { lessons: Lesson[]; current: Lesson; completed: string[] }) {
  const last = lessons.at(-1);
  if (!last) return null;
  const end = `/learn/${last.moduleId}/${last.id}`;
  return (
    <nav className="studio-learning-map" aria-label="Current module learning map">
      <h2>Module route</h2>
      <ol>
        {lessons.map(lesson => {
          const done = completed.includes(lesson.id);
          return <li key={lesson.id} data-connected={done}><Link to={`/learn/${lesson.moduleId}/${lesson.id}`} aria-current={lesson.id === current.id ? 'step' : undefined}
            data-done={done} title={lesson.title} aria-label={`${lesson.title}${done ? ', complete' : ''}`}>
            <span>{done ? <Check size={16} /> : lesson.order}</span><small>Mission {lesson.order}</small>
          </Link></li>;
        })}
        <li><Link to={end + '#module-game'}><span><Gamepad2 size={17} /></span><small>Game</small></Link></li>
        <li><Link to={end + '#module-boss'}><span><Swords size={16} /></span><small>Boss</small></Link></li>
      </ol>
    </nav>
  );
}

export function StudioLessonAtlas({ lesson, module }: { lesson: Lesson; module: number }) {
  const flow = [...lesson.stages.learn, ...lesson.stages.explore].find(block => block.type === 'diagram' && block.nodes?.length);
  const steps = flow?.type === 'diagram' ? flow.nodes ?? [] : [];
  const concepts = useMemo(() => {
    const base = steps.length
      ? steps.map(({ label, detail, role }) => ({ label, detail, role }))
      : lesson.glossary.slice(0, 4).map(({ term, simpleDefinition }) => ({ label: term, detail: simpleDefinition, role: 'Concept' }));
    return base.slice(0, 5);
  }, [lesson.glossary, steps]);

  const [active, setActive] = useState(0);
  const [viewMode, setViewMode] = useState<'flow' | 'mindmap' | 'compare'>('flow');
  const [quickChoice, setQuickChoice] = useState<number | null>(null);

  if (!concepts.length) return null;
  const safeActive = active < concepts.length ? active : 0;
  const selected = concepts[safeActive];
  const workedExample = getStudioWorkedCheck(lesson.moduleId, lesson.order);
  const realLifeMatch = lesson.glossary.find(g =>
    g.term.toLowerCase().includes(selected.label.toLowerCase()) ||
    selected.label.toLowerCase().includes(g.term.toLowerCase())
  ) ?? lesson.glossary[safeActive % Math.max(1, lesson.glossary.length)];
  const pitfall = lesson.commonMistakes[0];
  const quickCheck = lesson.glossary.length >= 2 ? {
    prompt: `Which term fits this description: "${lesson.glossary[0].simpleDefinition}"?`,
    options: lesson.glossary.slice(0, 3).map(g => g.term),
    answerIndex: 0,
  } : null;

  return (
    <section className="studio-atlas" aria-label="Visual concept guide">
      <header className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <StudioModuleIcon module={module} />
          <div className="min-w-0">
            <h3>Visual concept guide</h3>
            <p className="truncate">{lesson.title}</p>
          </div>
        </div>

        <div className="studio-atlas-modes" role="group" aria-label="Visual study mode">
          {([
            ['flow', 'Flowchart'],
            ['mindmap', 'Mind Map'],
            ['compare', 'Compare'],
          ] as const).map(([key, label]) => (
            <button
              key={key}
              type="button"
              aria-pressed={viewMode === key}
              onClick={() => setViewMode(key)}
            >
              {label}
            </button>
          ))}
        </div>
      </header>

      {viewMode === 'flow' && (
        <>
          <div className="studio-atlas-cards" data-connected={steps.length > 1} role="group" aria-label="Open a concept">
            {concepts.map((concept, index) => (
              <button
                type="button"
                key={concept.label}
                data-color={(module + index) % 6}
                aria-pressed={index === safeActive}
                onClick={() => setActive(index)}
              >
                <span><StudioModuleIcon module={module + index} /> <small>{steps.length ? concept.role : 'Concept'}</small></span>
                <strong>{concept.label}</strong>
              </button>
            ))}
          </div>
          <div className="studio-atlas-detail" key={safeActive} aria-live="polite">
            <strong>{selected.label}</strong>
            <p>{selected.detail}</p>
            {realLifeMatch && (
              <p className="studio-atlas-reallife">
                <Lightbulb size={13} aria-hidden="true" />
                <span><strong>Real-life example:</strong> {realLifeMatch.everydayExample}</span>
              </p>
            )}
          </div>
        </>
      )}

      {viewMode === 'mindmap' && (
        <div className="studio-mindmap" aria-label="Concept mind map">
          <div className="studio-mindmap-hub">
            <span>Core Topic</span>
            <strong>{lesson.title}</strong>
          </div>
          <div className="studio-mindmap-branches" role="group" aria-label="Mind map branches">
            {concepts.map((concept, index) => (
              <button
                key={concept.label}
                type="button"
                aria-pressed={index === safeActive}
                onClick={() => setActive(index)}
                className="studio-mindmap-node"
              >
                <small>{concept.role}</small>
                <strong>{concept.label}</strong>
              </button>
            ))}
          </div>
          <div className="studio-atlas-detail" aria-live="polite">
            <strong>{selected.label}</strong>
            <p>{selected.detail}</p>
          </div>
        </div>
      )}

      {viewMode === 'compare' && (
        <div className="studio-compare-grid">
          <div className="studio-compare-card is-do">
            <span className="studio-compare-tag">Key Distinction</span>
            <strong>{selected.label}</strong>
            <p>{selected.detail}</p>
            {realLifeMatch && <p className="mt-1 text-xs"><strong>In practice:</strong> {realLifeMatch.everydayExample}</p>}
          </div>
          {pitfall && (
            <div className="studio-compare-card is-avoid">
              <span className="studio-compare-tag">Common Pitfall vs. Fix</span>
              <strong>Avoid: {pitfall.mistake}</strong>
              <p>Fix: {pitfall.fix}</p>
            </div>
          )}
        </div>
      )}

      {workedExample && (
        <details className="studio-atlas-example">
          <summary>
            <span>Open worked example &amp; quick check</span>
            <ChevronDown size={15} aria-hidden="true" />
          </summary>
          <div className="studio-atlas-example-body">
            <p>{workedExample}</p>
            {quickCheck && (
              <div className="studio-quick-check">
                <div className="studio-quick-check-q">
                  <HelpCircle size={14} aria-hidden="true" />
                  <span>{quickCheck.prompt}</span>
                </div>
                <div className="studio-quick-check-opts">
                  {quickCheck.options.map((opt, idx) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setQuickChoice(idx)}
                      data-state={
                        quickChoice === null
                          ? 'idle'
                          : idx === quickCheck.answerIndex
                            ? 'correct'
                            : quickChoice === idx
                              ? 'wrong'
                              : 'idle'
                      }
                    >
                      {opt}
                    </button>
                  ))}
                </div>
                {quickChoice !== null && (
                  <p role="status" className="studio-quick-check-status">
                    <CheckCircle2 size={13} aria-hidden="true" />
                    {quickChoice === quickCheck.answerIndex
                      ? 'Correct! Optional practice check passed.'
                      : `Not quite — "${quickCheck.options[quickCheck.answerIndex]}" matches that description.`}
                  </p>
                )}
              </div>
            )}
          </div>
        </details>
      )}
    </section>
  );
}
