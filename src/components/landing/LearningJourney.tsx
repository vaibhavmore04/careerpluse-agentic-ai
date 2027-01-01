import { useState, type KeyboardEvent } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Briefcase, CheckCircle2, FileCheck2, GraduationCap, Users } from 'lucide-react';
import { Badge, cn } from '@/components/ui/Primitives';
import { usePointerMotion } from '@/components/ui/PremiumMotion';

const WHO_SHOULD_ENROLL = [
  {
    title: 'Absolute Beginners & Students',
    desc: 'Start with everyday intuition before Python or math—no prior AI background needed.',
  },
  {
    title: 'Software Developers',
    desc: 'Transition from traditional CRUD apps to LLM integrations, RAG systems, and tool-using agents.',
  },
  {
    title: 'Data & Analytics Professionals',
    desc: 'Add generative synthesis, vector retrieval, and automated research agents to your toolkit.',
  },
  {
    title: 'Product & Automation Builders',
    desc: 'Design reliable AI workflows, evaluate costs/guardrails, and ship practical AI products.',
  },
];

const PLANNED_PROJECTS = [
  { title: 'AI Research Assistant Agent', phase: 'Phase 2' },
  { title: 'Company Knowledge Bot (RAG)', phase: 'Phase 2' },
  { title: 'Multi-Agent Task Automation (CrewAI)', phase: 'Phase 2' },
  { title: 'PDF Analysis & Q&A Assistant', phase: 'Phase 3' },
  { title: 'Customer Support AI Agent', phase: 'Phase 3' },
  { title: 'Marketing Content Generator', phase: 'Phase 3' },
  { title: 'Finance / HR Automation Agent', phase: 'Phase 5' },
  { title: 'Real-Time Voice AI Assistant', phase: 'Phase 6' },
  { title: 'No-Code AI Workflow (n8n)', phase: 'Phase 5' },
  { title: 'Production Cloud AI Capstone', phase: 'Phase 6' },
];

const CAREER_ROLES = [
  'Agentic AI Developer',
  'LLM Application Developer',
  'Applied AI / GenAI Engineer',
  'AI Automation Specialist',
  'AI Product Builder',
];

const OUTCOMES = [
  'Understand AI, ML, Deep Learning, LLMs, and AI Agents from first principles.',
  'Write clean Python OOP, API integrations, and structured prompt pipelines.',
  'Build cited RAG knowledge systems using embeddings, FAISS, Chroma, and Pinecone.',
  'Orchestrate stateful single and multi-agent systems with LangGraph, CrewAI, and AutoGen.',
  'Harden AI apps with guardrails, evaluation metrics, LangSmith tracing, and Docker cloud deploy.',
];

const TABS = [
  {
    id: 'enrollment', label: 'Who Should Enroll', heading: 'Who Should Enroll', Icon: Users,
    tone: 'tone-blue', active: 'border-blue-500/60 bg-blue-100 text-blue-900 dark:bg-blue-950 dark:text-blue-200',
    alt: 'A student working on a laptop in a university library',
    small: 'journey-enrollment-480.webp', large: 'journey-enrollment-800.webp', widths: [480, 800],
  },
  {
    id: 'skills', label: 'Learning Outcomes', heading: 'Core Learning Outcomes & Skills', Icon: GraduationCap,
    tone: 'tone-lavender', active: 'border-violet-500/60 bg-violet-100 text-violet-900 dark:bg-violet-950 dark:text-violet-200',
    alt: 'Students working on classwork together in a library',
    small: 'journey-skills-480.webp', large: 'journey-skills-800.webp', widths: [480, 800],
  },
  {
    id: 'projects', label: 'Planned Projects', heading: 'What You Will Build (10+ Planned Industry Projects)', Icon: FileCheck2,
    tone: 'tone-peach', active: 'border-orange-500/60 bg-orange-100 text-orange-900 dark:bg-orange-950 dark:text-orange-200',
    alt: 'Two students collaborating on a project at a laptop',
    small: 'journey-projects-480.webp', large: 'journey-projects-800.webp', widths: [480, 800],
  },
  {
    id: 'careers', label: 'Career Roles', heading: 'Target Career Roles', Icon: Briefcase,
    tone: 'tone-mint', active: 'border-emerald-500/60 bg-emerald-100 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-200',
    alt: 'Three students working with laptops outdoors on campus',
    small: 'journey-careers-480.webp', large: 'journey-careers-800.webp', widths: [480, 800],
  },
] as const;

// Photos used under the Pexels License: https://www.pexels.com/license/
// Enrollment: Kampus Production (5940709); Outcomes: Antoni Shkraba (5306450).
// Projects: Yan Krukau (8199761); Careers: George Pak (7972948).

type JourneyTab = typeof TABS[number];

function JourneyPhoto({ tab }: { tab: JourneyTab }) {
  const pointer = usePointerMotion(true);
  return (
    <div
      data-motion-surface="journey-photo"
      {...pointer}
      className="landing-journey-photo group aspect-[3/2] self-center overflow-hidden rounded-2xl border border-line bg-surface-subtle"
    >
      <img
        src={'/media/' + tab.small}
        srcSet={['/media/' + tab.small + ' ' + tab.widths[0] + 'w', '/media/' + tab.large + ' ' + tab.widths[1] + 'w'].join(', ')}
        sizes="(min-width: 1280px) 400px, (min-width: 768px) 32vw, 90vw"
        alt={tab.alt}
        loading="lazy"
        decoding="async"
        className="h-full w-full object-cover motion-safe:transition-transform motion-safe:duration-300 motion-safe:group-data-[pointer-active]:scale-[1.06] motion-safe:group-data-[pointer-active]:translate-x-[var(--magnet-x)] motion-safe:group-data-[pointer-active]:translate-y-[var(--magnet-y)]"
      />
    </div>
  );
}

function JourneyDetails({ id }: { id: JourneyTab['id'] }) {
  const tile = 'landing-journey-detail border-s border-line ps-3 py-2.5';
  switch (id) {
    case 'enrollment':
      return (
        <ul className="grid gap-2.5 sm:grid-cols-2">
          {WHO_SHOULD_ENROLL.map(({ title, desc }) => (
            <li key={title} className={tile}>
              <h4 className="text-sm font-bold text-ink-primary">{title}</h4>
              <p className="mt-1 text-sm leading-relaxed text-ink-secondary">{desc}</p>
            </li>
          ))}
        </ul>
      );
    case 'skills':
      return (
        <ul className="space-y-2.5">
          {OUTCOMES.map(outcome => (
            <li key={outcome} className="flex items-start gap-2.5 text-sm leading-relaxed text-ink-primary">
              <CheckCircle2 aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700 dark:text-emerald-400" />
              {outcome}
            </li>
          ))}
        </ul>
      );
    case 'projects':
      return (
        <>
          <Badge variant="amber">Coming Soon in Phases 2&ndash;6</Badge>
          <ul className="grid gap-2.5 sm:grid-cols-2">
            {PLANNED_PROJECTS.map(({ title, phase }, index) => (
              <li key={title} className={cn(tile, 'flex items-baseline justify-between gap-2 text-xs')}>
                <span className="font-semibold text-ink-primary">
                  <span className="mr-1.5 font-mono text-ink-muted">P{String(index + 1).padStart(2, '0')}</span>
                  {title}
                </span>
                <span className="shrink-0 font-medium text-ink-secondary">{phase}</span>
              </li>
            ))}
          </ul>
        </>
      );
    case 'careers':
      return (
        <>
          <p className="text-sm leading-relaxed text-ink-secondary">
            Designed to build verifiable proof-of-work portfolios for applied AI engineering roles
            (no guaranteed placement claims):
          </p>
          <ul className="grid gap-2.5 sm:grid-cols-2">
            {CAREER_ROLES.map(role => <li key={role} className={cn(tile, 'text-sm font-semibold text-ink-primary')}>{role}</li>)}
          </ul>
        </>
      );
  }
}

export function LearningJourney() {
  const [active, setActive] = useState(0);
  const reducedMotion = useReducedMotion();

  function onTabKeyDown(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const offset = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0;
    if (!offset && event.key !== 'Home' && event.key !== 'End') return;
    const last = TABS.length - 1;
    const next = event.key === 'Home' ? 0 : event.key === 'End' ? last : (index + offset + TABS.length) % TABS.length;
    event.preventDefault();
    event.currentTarget.parentElement?.querySelectorAll('button')[next]?.focus();
    setActive(next);
  }

  return (
    <section className="landing-learning-journey mx-auto max-w-7xl space-y-5 px-4 sm:px-6" aria-labelledby="learning-journey-title">
      <h2 data-landing-reveal="right" id="learning-journey-title" className="text-2xl font-extrabold tracking-tight text-ink-primary sm:text-3xl">
        Your Learning Journey
      </h2>

      <div data-landing-reveal="unfold" role="tablist" aria-labelledby="learning-journey-title" className="grid grid-cols-2 gap-2 rounded-2xl border border-line bg-surface-subtle p-2 sm:grid-cols-4">
        {TABS.map(({ id, label, Icon, active: activeStyle }, index) => (
          <button
            key={id}
            type="button"
            role="tab"
            id={'journey-tab-' + id}
            aria-controls={'journey-panel-' + id}
            aria-selected={index === active}
            tabIndex={index === active ? 0 : -1}
            onClick={() => setActive(index)}
            onKeyDown={event => onTabKeyDown(event, index)}
            className={cn(
              'flex min-h-11 items-center justify-center gap-2 rounded-xl border px-2 py-2 text-xs font-bold motion-safe:transition-colors sm:text-sm',
              index === active ? activeStyle : 'border-transparent text-ink-secondary hover:bg-surface-card hover:text-ink-primary',
            )}
          >
            <Icon aria-hidden="true" className="h-4 w-4 shrink-0" />
            {label}
          </button>
        ))}
      </div>

      {TABS.map((tab, index) => (
        <div key={tab.id} id={'journey-panel-' + tab.id} role="tabpanel" aria-labelledby={'journey-tab-' + tab.id} hidden={index !== active} tabIndex={0} className="[perspective:1200px]">
          {index === active && (
            <motion.div
              initial={reducedMotion ? false : { opacity: 0, rotateY: -4, y: 5 }}
              animate={{ opacity: 1, rotateY: 0, y: 0 }}
              transition={{ duration: reducedMotion ? 0 : 0.32, ease: 'easeOut' }}
              className={cn('theme-card grid gap-5 rounded-3xl border border-line bg-surface-card p-4 sm:p-6 md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] lg:gap-8', tab.tone)}
            >
              <JourneyPhoto tab={tab} />
              <motion.div
                initial={reducedMotion ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: reducedMotion ? 0 : 0.28, delay: reducedMotion ? 0 : 0.06 }}
                className="min-w-0 self-center space-y-3"
              >
                <h3 className="text-lg font-extrabold text-ink-primary sm:text-xl">{tab.heading}</h3>
                <JourneyDetails id={tab.id} />
              </motion.div>
            </motion.div>
          )}
        </div>
      ))}
    </section>
  );
}
