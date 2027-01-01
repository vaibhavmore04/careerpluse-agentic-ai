import { GraduationCta, GraduationSection } from './GraduationSection';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import {
  ArrowRight,
  Award,
  Code2,
  Sparkles,
  ChevronDown,
  Compass,
  HelpCircle,
  Layers,
  Play,
} from 'lucide-react';
import { LEARNING_STAGES_META } from '@content/schemas/curriculum';
import { useCourseManifest } from '@/hooks/useCurriculumData';
import { useLearning } from '@/services/learningStore';
import { Badge, Button, Card, cn } from '@/components/ui/Primitives';
import { AIProcessorHero } from '@/components/landing/AIProcessorHero';
import { HeroAgentVisualizer } from '@/components/landing/HeroAgentVisualizer';
import { CourseListingCard } from '@/components/landing/CourseListingCard';
import { LandingJourneyMap } from '@/components/landing/LandingJourneyMap';
import { EngineerArsenal } from '@/components/landing/EngineerArsenal';
import { LearningJourney } from '@/components/landing/LearningJourney';
import { LandingAtmosphere, useLandingMotion } from '@/components/landing/LandingMotion';
import { BentoPanel, usePointerMotion } from '@/components/ui/PremiumMotion';
import { CardArtwork } from '@/components/ui/CardArtwork';

const COURSE_METRICS = [
  { value: '30 Modules', label: 'Structured Curriculum', icon: Layers },
  { value: '93 Labs', label: 'Browser Python Practice', icon: Code2 },
  { value: '1,000 XP', label: 'Skill Mastery Track', icon: Sparkles },
  { value: '6 Phases', label: 'Zero to Production', icon: Award },
];

const CURRICULUM_PILLARS = [
  {
    title: 'AI & LLM Foundations',
    desc: 'Master first principles, Python OOP, prompting, and transformer mechanics.',
    artwork: '/media/curriculum-foundations.jpg',
    to: '/roadmap?phase=phase-1',
  },
  {
    title: 'RAG & Knowledge',
    desc: 'Build cited retrieval pipelines with embeddings, FAISS, and vector stores.',
    artwork: '/media/curriculum-retrieval.jpg',
    to: '/roadmap?phase=phase-2',
  },
  {
    title: 'Autonomous Agents',
    desc: 'Orchestrate stateful tool-using agents with LangGraph, CrewAI, and AutoGen.',
    artwork: '/media/curriculum-agents.jpg',
    to: '/roadmap?phase=phase-3',
  },
  {
    title: 'Production MLOps',
    desc: 'Ship hardened AI apps with guardrails, LangSmith tracing, and Docker.',
    artwork: '/media/curriculum-production.jpg',
    to: '/roadmap?phase=phase-4',
  },
];

const SAMPLE_SCENARIOS = {
  rules: {
    label: 'Check Valid Pin Code',
    result: 'Best Choice: Deterministic Software Code',
    description: 'Exact formatting checks are deterministic, cost zero LLM tokens, and execute in under 1 millisecond.',
  },
  rag: {
    label: 'Search Company HR PDFs',
    result: 'Best Choice: RAG Pipeline (Retrieval-Augmented Generation)',
    description: 'Retrieves exact policy paragraphs from private PDFs and passes them to an LLM for cited answers.',
  },
  agent: {
    label: 'Triage Ticket & Update CRM',
    result: 'Best Choice: Tool-Using AI Agent',
    description: 'Plans multiple steps, reads ticket context, calls CRM APIs safely, and logs observations.',
  },
} as const;

const FAQS = [
  {
    q: 'Do I need prior Python or AI experience to start Module 01?',
    a: 'No. Module 01 starts from everyday examples like spam filters, navigation apps, and chatbots. Python fundamentals are formally taught in Module 02, and Module 01 labs guide you line by line.',
  },
  {
    q: 'Which parts of the 30-module program are available right now?',
    a: 'Module 01 (AI & GenAI Foundations — 6 complete lessons, interactive demonstrations, simulations, Python labs, quizzes, flashcards, and downloadable PDF notes) is Available Now. Module 02 covers Python through three lessons with practical labs, quizzes, interactive demonstrations and PDF notes. Modules 03–05 cover data and prompting, language model mechanics, and multimodal generation. Modules 06–10 cover LLM frameworks, retrieval, single and multi-agent workflows, and tool automation. Modules 11–15 cover real workflows, chat apps, enterprise RAG, model customization, and multimodal agents. Modules 16–20 cover responsible AI, MLOps, deployment, observability, and enterprise integrations. Modules 21–25 cover business workflows, domain constraints, no-code automation, advanced agent patterns, and knowledge graphs. Modules 26–30 cover AI governance, real-time voice, product development, the capstone, and career readiness. Additional industry projects remain planned.',
  },
  {
    q: 'Does completing this course guarantee a job?',
    a: 'No legitimate program can guarantee employment. CareerPluse prepares you with practical labs, verifiable project portfolios, and interview practice for Applied AI and Agentic AI roles.',
  },
];


function CurriculumCard({ pillar }: { pillar: (typeof CURRICULUM_PILLARS)[number] }) {
  const pointer = usePointerMotion(true);
  return (
    <Link
      to={pillar.to}
      {...pointer}
      data-motion-surface="tilt"
      className="group artwork-surface premium-surface curriculum-card flex h-full flex-col justify-end rounded-3xl border p-5"
    >
      <CardArtwork src={pillar.artwork} />
      <div className="relative grid grid-cols-[minmax(0,1fr)_auto] items-end gap-2">
        <div>
          <h3 className="text-lg font-extrabold leading-snug tracking-tight text-ink-primary">{pillar.title}</h3>
          <p className="mt-1.5 text-sm leading-relaxed text-ink-secondary">{pillar.desc}</p>
        </div>
        <span className="curriculum-art-arrow grid h-8 w-8 place-items-center rounded-full border">
          <ArrowRight aria-hidden="true" className="h-4 w-4" />
        </span>
      </div>
    </Link>
  );
}

function CourseIntroduction() {
  return (
    <section className="mx-auto max-w-7xl space-y-4 px-4 sm:px-6" aria-labelledby="course-introduction-title" data-landing-reveal="clarify">
      <h2 id="course-introduction-title" className="scroll-mt-36 text-2xl font-bold text-ink-primary">Course introduction</h2>
      <video controls preload="metadata" playsInline className="aspect-video w-full rounded-2xl border border-line bg-black shadow-lg" aria-label="CareerPluse course introduction">
        <source src="/media/course-introduction.mp4" type="video/mp4" />
        <track kind="captions" src="/media/course-introduction.en.vtt" srcLang="en" label="English" default />
        <a href="/media/course-introduction.mp4">Download the introduction video</a>
      </video>
    </section>
  );
}

export function LandingPage() {
  const reducedMotion = useReducedMotion();
  const landing = useLandingMotion();
  const heroPointer = usePointerMotion(true);
  const { data: manifestRes } = useCourseManifest();
  const manifest = manifestRes.data;
  const { enrollCourse, progress, progressReady, user } = useLearning();
  const navigate = useNavigate();
  const [sampleMode, setSampleMode] = useState<keyof typeof SAMPLE_SCENARIOS>('rag');
  const [openFaq, setOpenFaq] = useState<number>(0);
  const [startError, setStartError] = useState('');

  const handleStart = async () => {
    if (progress.enrolled) {
      navigate(`/learn/${progress.currentModuleId}/${progress.currentLessonId}`);
      return;
    }
    try {
      await enrollCourse('guided');
      navigate('/learn/mod-01/les-01-01');
    } catch (error) {
      setStartError(error instanceof Error ? error.message : 'Unable to enroll. Try again.');
    }
  };

  return (
    <div ref={landing} className="landing-page pb-14 sm:pb-16">
      {/* Course hero */}
      <section {...heroPointer} data-motion-surface="landing-hero" data-landing-live data-landing-parallax="hero" className="theme-hero landing-hero">
        <LandingAtmosphere scene="hero" />
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:px-6 lg:grid-cols-12 lg:items-center lg:gap-12 lg:py-20">
          <div className="space-y-7 lg:col-span-6" data-landing-reveal="sequence">
            <div className="inline-flex items-center gap-2.5 rounded-full border border-line bg-surface-subtle/90 px-3.5 py-1.5 text-xs font-semibold text-ink-secondary">
              <span className="h-2 w-2 rounded-full bg-blue-600" />
              <span>6 Phases • 30 Modules • Interactive Browser Labs</span>
            </div>

            <h1 className="text-4xl font-extrabold tracking-tight text-ink-primary sm:text-5xl text-balance lg:text-[3.65rem] lg:leading-[1.06]">
              Learn AI. Build Agents.{' '}
              <span className="editorial-gradient-text">
                Become an AI Engineer.
              </span>
            </h1>

            <p className="max-w-xl text-base leading-relaxed text-ink-secondary sm:text-lg">
              Go from AI fundamentals to deploying real-world agents. Build a verifiable portfolio
              across LLMs, RAG, and multi-agent workflows—right in your browser.
            </p>

            <div className="flex flex-wrap items-center gap-4">
              <Button variant="ink" size="lg" magnetic className="landing-hero-cta" onClick={handleStart}>
                {progress.enrolled ? 'Continue Learning' : 'Start Module 01 Free'}
                <ArrowRight className="h-4 w-4" />
              </Button>
              <a
                href="#course-introduction-title"
                className="group inline-flex items-center gap-2.5 text-sm font-semibold text-ink-primary transition-colors hover:text-blue-600 dark:hover:text-blue-400"
              >
                <span className="flex h-10 w-10 items-center justify-center rounded-full border border-line-strong bg-surface-card shadow-sm transition-transform group-hover:scale-105 group-hover:border-blue-600/40">
                  <Play className="h-3.5 w-3.5 fill-current ml-0.5" />
                </span>
                <span>Watch Course Intro</span>
              </a>
              <Link to="/roadmap">
                <Button variant="ghost" size="lg">
                  <Compass className="h-4 w-4" />
                  Explore Mission Map
                </Button>
              </Link>
            </div>

            {startError && <p role="alert" className="text-sm font-medium text-rose-600">{startError}</p>}

            <div className="grid gap-3 border-t border-line pt-6 sm:grid-cols-3 text-xs text-ink-muted">
              <div>
                <span className="block text-sm font-extrabold text-ink-primary">Zero → Advanced</span>
                <span>No prior AI background required</span>
              </div>
              <div>
                <span className="block text-sm font-extrabold text-ink-primary">Five-Stage Learning Loop</span>
                <span>Discover, build, evaluate &amp; reflect</span>
              </div>
              <div>
                <span className="block text-sm font-extrabold text-ink-primary">In-Browser Python</span>
                <span>Isolated Pyodide execution</span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6" data-landing-reveal="hero-frame">
            <AIProcessorHero />
          </div>
        </div>
      </section>

      {/* Core Curriculum */}
      <section className="mx-auto max-w-7xl space-y-8 px-4 sm:px-6 lg:space-y-10" aria-labelledby="core-curriculum-title">
        <div className="grid items-center gap-7 md:grid-cols-2 lg:gap-14">
          <div data-landing-reveal="left" data-landing-parallax="image" className="group aspect-[3/2] overflow-hidden rounded-3xl border border-line bg-surface-subtle shadow-sm">
            {/* Photo: Ludovic Delot, Pexels License ? https://www.pexels.com/photo/16420473/ */}
            <img
              src="/media/curriculum-study-640.webp"
              srcSet="/media/curriculum-study-640.webp 640w, /media/curriculum-study-1280.webp 1280w"
              sizes="(min-width: 1280px) 588px, (min-width: 768px) 47vw, 94vw"
              width={1280}
              height={853}
              loading="lazy"
              decoding="async"
              alt="Students studying together with laptops in a library"
              className="h-full w-full object-cover motion-safe:transition-transform motion-safe:duration-500 motion-safe:group-hover:scale-[1.025]"
            />
          </div>

          <div data-landing-reveal="right" className="space-y-4 lg:space-y-5">
            <div className="inline-flex items-center gap-2.5 text-xs font-semibold tracking-wide text-ink-secondary">
              <span className="h-0.5 w-6 rounded-full bg-gradient-to-r from-blue-600 to-violet-600" />
              <span>Core Curriculum</span>
            </div>
            <h2 id="core-curriculum-title" className="text-balance text-3xl font-extrabold tracking-tight text-ink-primary sm:text-4xl lg:leading-[1.15]">
              Structured Mastery for{' '}
              <span className="editorial-gradient-text">Modern AI.</span>
            </h2>
            <p className="max-w-prose text-base leading-relaxed text-ink-secondary">
              From first-principles intuition to multi-agent orchestration and production MLOps,
              every module builds practical engineering judgment.
            </p>
            <Link
              to="/roadmap"
              className="group inline-flex items-center gap-2 rounded-xl border border-line-strong bg-surface-card px-4 py-2.5 text-sm font-bold text-ink-primary transition-colors hover:border-blue-500/50 hover:text-blue-700 dark:hover:text-blue-300"
            >
              View Full Curriculum
              <ArrowRight aria-hidden="true" className="h-4 w-4 motion-safe:transition-transform motion-safe:group-hover:translate-x-0.5" />
            </Link>
          </div>
        </div>

        <div data-landing-reveal="cascade" className="curriculum-grid grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {CURRICULUM_PILLARS.map(pillar => (
            <div key={pillar.title} data-landing-live><CurriculumCard pillar={pillar} /></div>
          ))}
        </div>
        <div data-landing-reveal="scale" className="grid grid-cols-2 gap-x-3 gap-y-5 rounded-3xl border border-line bg-surface-card p-6 shadow-sm sm:grid-cols-4 sm:divide-x sm:divide-line sm:gap-0">
          {COURSE_METRICS.map(({ value, label, icon: Icon }) => (
            <div key={value} className="flex items-center gap-2 lg:gap-3.5 sm:px-3 lg:px-6">
              <div className="hidden h-11 w-11 shrink-0 items-center lg:flex justify-center rounded-2xl bg-surface-subtle text-blue-600 dark:text-blue-400">
                <Icon className="h-5 w-5" />
              </div>
              <div>
                <div className="text-sm font-extrabold sm:text-lg tracking-tight text-ink-primary">{value}</div>
                <div className="text-xs text-ink-muted">{label}</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      <CourseIntroduction />

      <section className="landing-scene-band landing-assembly-scene mx-auto max-w-7xl px-4 sm:px-6" aria-labelledby="agent-assembly-title" data-landing-reveal="up" data-landing-live data-landing-parallax="hero">
        <LandingAtmosphere scene="neural" />
        <HeroAgentVisualizer />
      </section>

      <EngineerArsenal />

      <LandingJourneyMap phases={manifest.phases} progress={progress} progressScope={progressReady ? user?.uid ?? 'guest' : null} />

      <section className="landing-preview mx-auto max-w-7xl space-y-5 px-4 sm:px-6" aria-labelledby="experience-before-enroll">
        <h2 data-landing-reveal="up" id="experience-before-enroll" className="scroll-mt-36 text-2xl font-extrabold tracking-tight text-ink-primary sm:text-3xl">
          Experience Before You Enroll
        </h2>

        <div className="grid items-stretch gap-5 lg:grid-cols-12" data-landing-reveal="cascade">
          <Card interaction="spotlight" className="artwork-surface landing-sample tone-cyan flex min-w-0 flex-col gap-5 rounded-3xl p-5 sm:p-6 lg:col-span-7">
            <CardArtwork src="/media/sample-ai-lab.webp" />
            <div>
              <Badge variant="cyan">Sample Lesson 01.6</Badge>
              <h3 className="mt-2 text-xl font-extrabold tracking-tight text-ink-primary">Choosing the Right AI Pattern</h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
                Pick a scenario to see when to use rules, retrieval, or an AI agent.
              </p>
            </div>

            <div role="group" aria-label="Sample lesson scenarios" className="grid gap-2 sm:grid-cols-3">
              {Object.entries(SAMPLE_SCENARIOS).map(([key, scenario]) => {
                const mode = key as keyof typeof SAMPLE_SCENARIOS;
                return (
                  <Button
                    key={mode}
                    type="button"
                    size="sm"
                    aria-pressed={sampleMode === mode}
                    variant={sampleMode === mode ? 'primary' : 'secondary'}
                    onClick={() => setSampleMode(mode)}
                    className="min-h-11 px-2.5 text-center"
                  >
                    {scenario.label}
                  </Button>
                );
              })}
            </div>

            <div role="status" aria-live="polite" aria-atomic="true" className="rounded-2xl border border-line bg-surface-elevated/70 p-4 [perspective:800px]">
              <motion.div
                key={sampleMode}
                initial={reducedMotion ? false : { opacity: 0, rotateX: -8, y: 4 }}
                animate={{ opacity: 1, rotateX: 0, y: 0 }}
                transition={{ duration: reducedMotion ? 0 : 0.24, ease: 'easeOut' }}
                className="space-y-1.5"
              >
                <p className="text-sm font-extrabold text-ink-primary">{SAMPLE_SCENARIOS[sampleMode].result}</p>
                <p className="text-sm leading-relaxed text-ink-secondary">{SAMPLE_SCENARIOS[sampleMode].description}</p>
              </motion.div>
            </div>

            <div className="mt-auto space-y-3 border-t border-line pt-4">
              <h4 className="text-sm font-extrabold text-ink-primary">Five-stage learning path</h4>
              <ol data-landing-reveal="trace" className="grid grid-cols-5" aria-label="Lesson stages">
                {LEARNING_STAGES_META.map((stage, index) => (
                  <li
                    key={stage.key}
                    className="relative flex min-w-0 flex-col items-center gap-1.5 pb-4 text-center"
                  >
                    {index < LEARNING_STAGES_META.length - 1 && (
                      <span
                        aria-hidden="true"
                        style={{ animationDelay: index * 55 + 'ms' }}
                        className="landing-path-segment absolute left-1/2 top-4 h-px w-full origin-left bg-cyan-600/45 dark:bg-cyan-400/45"
                      />
                    )}
                    <span className="relative grid h-8 w-8 place-items-center rounded-full border border-cyan-600/35 bg-surface-elevated font-mono text-xs font-bold text-cyan-800 dark:text-cyan-200">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                    <span className="relative rounded bg-surface-card px-1 text-[11px] font-semibold text-ink-primary sm:text-xs">{stage.label}</span>
                  </li>
                ))}
              </ol>
            </div>

            <Link to="/learn/mod-01/les-01-06" className="group inline-flex min-h-9 w-fit items-center gap-2 rounded-lg text-sm font-bold text-cyan-800 hover:text-cyan-950 dark:text-cyan-200 dark:hover:text-cyan-100">
              Open Full Lesson <ArrowRight aria-hidden="true" className="h-4 w-4 motion-safe:transition-transform motion-safe:group-hover:translate-x-1" />
            </Link>
          </Card>

          <div className="min-w-0 lg:col-span-5">
            <CourseListingCard onEnroll={handleStart} />
          </div>
        </div>
      </section>

      <div className='mx-auto w-full max-w-7xl px-4 sm:px-6'><GraduationSection /></div>

      <LearningJourney />

      {/* FAQ */}
      <section className="section-band section-band-indigo landing-scene-band landing-faq-band" aria-labelledby="course-faq-title" data-landing-live data-landing-parallax="hero">
        <LandingAtmosphere scene="glass" />
        <div className="mx-auto max-w-4xl space-y-6 px-4 sm:px-6">
          <div data-landing-reveal="up" className="space-y-2.5 text-center">
            <Badge variant="violet" className="mx-auto">
              <HelpCircle className="h-3.5 w-3.5" aria-hidden="true" />
              FAQ
            </Badge>
            <h2 id="course-faq-title" className="text-3xl font-extrabold tracking-tight text-ink-primary sm:text-4xl">
              Frequently Asked <span className="editorial-gradient-text">Questions</span>
            </h2>
            <p className="mx-auto max-w-xl text-sm text-ink-secondary sm:text-base">
              Quick answers about prerequisites, curriculum access, and career preparation.
            </p>
          </div>
          <div data-landing-reveal="cascade" className="space-y-3">
            {FAQS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <Card
                  key={item.q}
                  className={cn(
                    'landing-faq-card overflow-hidden rounded-2xl border transition-all duration-200',
                    isOpen && 'is-open'
                  )}
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                    aria-expanded={isOpen}
                    aria-controls={`course-faq-answer-${idx}`}
                    className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-sm font-bold text-ink-primary transition-colors hover:bg-surface-subtle/50 sm:px-6 sm:py-4.5 sm:text-base"
                  >
                    <span className="leading-snug">{item.q}</span>
                    <span
                      className={cn(
                        'flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-line bg-surface-subtle text-ink-muted transition-all duration-300',
                        isOpen && 'border-violet-500/40 bg-violet-500/15 text-violet-600 dark:text-violet-300'
                      )}
                      aria-hidden="true"
                    >
                      <ChevronDown
                        className={cn(
                          'h-4 w-4 transition-transform duration-300',
                          isOpen && 'rotate-180'
                        )}
                      />
                    </span>
                  </button>
                  <BentoPanel open={isOpen} id={`course-faq-answer-${idx}`}>
                    <div className="border-t border-line bg-surface-subtle/40 px-5 py-4 text-sm leading-relaxed text-ink-secondary sm:px-6">
                      {item.a}
                    </div>
                  </BentoPanel>
                </Card>
              );
            })}
          </div>
        </div>
      </section>
      <GraduationCta onStart={handleStart} />
    </div>
  );
}
