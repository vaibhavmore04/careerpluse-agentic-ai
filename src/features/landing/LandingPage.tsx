import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import {
  ArrowRight,
  Briefcase,
  CheckCircle2,
  ChevronDown,
  Compass,
  FileCheck2,
  GraduationCap,
  Users,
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

const HERO_STATS = [
  { value: '30 Modules', label: 'From AI basics to deployment' },
  { value: '93 Labs', label: 'Hands-on practice' },
  { value: '1,000 XP', label: 'Earn as you learn' },
  { value: 'Personalized Certificate', label: 'Earned on course completion' },
];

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


function CourseIntroduction() {
  return (
    <section className="mx-auto max-w-4xl px-4 sm:px-6 space-y-4" aria-labelledby="course-introduction-title">
      <h2 id="course-introduction-title" className="text-2xl font-bold text-ink-primary">Course introduction</h2>
      <video controls preload="metadata" playsInline className="aspect-video w-full rounded-xl bg-black" aria-label="CareerPluse course introduction">
        <source src="/media/course-introduction.mp4" type="video/mp4" />
        <track kind="captions" src="/media/course-introduction.en.vtt" srcLang="en" label="English" default />
        <a href="/media/course-introduction.mp4">Download the introduction video</a>
      </video>
    </section>
  );
}

export function LandingPage() {
  const reducedMotion = useReducedMotion();
  const { data: manifestRes } = useCourseManifest();
  const manifest = manifestRes.data;
  const { enrollCourse, progress } = useLearning();
  const navigate = useNavigate();
  const [sampleMode, setSampleMode] = useState<'rules' | 'rag' | 'agent'>('rag');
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
    <div className="space-y-20 pb-16">
      {/* Hero Section */}
      <section className="theme-hero border-b border-line bg-surface-elevated/70">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 lg:grid-cols-12 lg:items-center lg:py-16">
          <div className="space-y-6 lg:col-span-6">
            <h1 className="text-3xl font-extrabold tracking-tight text-ink-primary sm:text-5xl lg:leading-[1.1]">
              Learn AI. Build Agents.{' '}
              <span className="text-violet-600 dark:text-violet-400">
                Become an AI Engineer.
              </span>
            </h1>

            <p className="max-w-xl text-base leading-relaxed text-ink-secondary">
              Go from AI fundamentals to deploying real-world agents. Build a portfolio that
              demonstrates your skills in LLMs, RAG, and multi-agent workflows.
            </p>

            <div className="flex flex-wrap items-center gap-3">
              <Button size="lg" onClick={handleStart}>
                {progress.enrolled ? 'Continue Learning' : 'Start Module 01 Free'}
                <ArrowRight className="h-4 w-4" />
              </Button>
              <Link to="/roadmap">
                <Button variant="secondary" size="lg">
                  <Compass className="h-4 w-4" />
                  Explore Mission Map
                </Button>
              </Link>
              <Link to="/workbench">
                <Button variant="ghost" size="lg">
                  Try AI Workbench
                </Button>
              </Link>
            </div>

            {startError && <p role="alert" className="text-red-500">{startError}</p>}

            <dl className="grid grid-cols-2 gap-3 pt-2 text-xs">
              {HERO_STATS.map(({ value, label }, index) => (
                <motion.div
                  key={value}
                  className="rounded-xl border border-line bg-surface-card p-3"
                  initial={reducedMotion ? false : { opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: reducedMotion ? 0 : 0.3, delay: reducedMotion ? 0 : index * 0.08 }}
                >
                  <dt className="text-sm font-extrabold text-ink-primary">{value}</dt>
                  <dd className="mt-0.5 text-ink-muted">{label}</dd>
                </motion.div>
              ))}
            </dl>
          </div>

          <div className="lg:col-span-6">
            <AIProcessorHero />
          </div>
        </div>
      </section>

      <CourseIntroduction />

      <section className="mx-auto max-w-5xl px-4 sm:px-6 !mt-8" aria-labelledby="agent-assembly-title">
        <HeroAgentVisualizer />
      </section>

      <EngineerArsenal manifest={manifest} />

      {/* Interactive AI Journey Map */}
      <LandingJourneyMap phases={manifest.phases} progress={progress} />

      {/* Interactive Sample Lesson Preview + Course Card */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
          <Card className="p-6 space-y-5 lg:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <Badge variant="cyan">Interactive Sample Lesson Preview</Badge>
                <h2 className="mt-2 text-xl font-extrabold text-ink-primary">
                  Try Lesson 01.6: Choosing the Right AI Pattern
                </h2>
              </div>
              <Link to="/learn/mod-01/les-01-06">
                <Button size="sm" variant="secondary">
                  Open Full Lesson <ArrowRight className="h-3.5 w-3.5" />
                </Button>
              </Link>
            </div>

            <p className="text-sm text-ink-secondary">
              Not every task needs an autonomous AI agent. Click a scenario below to compare
              deterministic code, RAG, and AI agents:
            </p>

            <div className="flex flex-wrap gap-2">
              <Button
                size="sm"
                variant={sampleMode === 'rules' ? 'primary' : 'secondary'}
                onClick={() => setSampleMode('rules')}
              >
                Check Valid Pin Code
              </Button>
              <Button
                size="sm"
                variant={sampleMode === 'rag' ? 'primary' : 'secondary'}
                onClick={() => setSampleMode('rag')}
              >
                Search Company HR PDFs
              </Button>
              <Button
                size="sm"
                variant={sampleMode === 'agent' ? 'primary' : 'secondary'}
                onClick={() => setSampleMode('agent')}
              >
                Triage Ticket & Update CRM
              </Button>
            </div>

            <div className="rounded-xl border border-line bg-surface-subtle p-4 text-xs space-y-1.5">
              <div className="font-bold text-ink-primary">
                {sampleMode === 'rules'
                  ? 'Best Choice: Deterministic Software Code'
                  : sampleMode === 'rag'
                    ? 'Best Choice: RAG Pipeline (Retrieval-Augmented Generation)'
                    : 'Best Choice: Tool-Using AI Agent'}
              </div>
              <p className="text-ink-secondary leading-relaxed">
                {sampleMode === 'rules'
                  ? 'Exact formatting checks are deterministic, cost zero LLM tokens, and execute in under 1 millisecond.'
                  : sampleMode === 'rag'
                    ? 'Retrieves exact policy paragraphs from private PDFs and passes them to an LLM for cited answers.'
                    : 'Plans multiple steps, reads ticket context, calls CRM APIs safely, and logs observations.'}
              </p>
            </div>

            {/* 8-Stage Learning Loop Summary */}
            <div className="border-t border-line pt-4">
              <div className="text-xs font-bold uppercase tracking-wider text-ink-muted mb-3">
                Every Lesson Follows Our 8-Stage AI Engineer Learning Loop
              </div>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {LEARNING_STAGES_META.map((st) => (
                  <div
                    key={st.key}
                    className="rounded-lg border border-line bg-surface-base p-2.5 text-xs"
                  >
                    <span className="font-mono text-[10px] font-bold text-violet-500">
                      0{st.order}
                    </span>{' '}
                    <span className="font-bold text-ink-primary">{st.label}</span>
                  </div>
                ))}
              </div>
            </div>
          </Card>

          <div className="lg:col-span-5">
            <CourseListingCard onEnroll={handleStart} />
          </div>
        </div>
      </section>

      {/* Who Should Enroll + Skills Acquired */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 grid gap-6 lg:grid-cols-12">
        <Card className="p-6 space-y-4 lg:col-span-6">
          <div className="flex items-center gap-2">
            <Users className="h-5 w-5 text-violet-500" />
            <h2 className="text-lg font-extrabold text-ink-primary">Who Should Enroll</h2>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {WHO_SHOULD_ENROLL.map((item) => (
              <div key={item.title} className="rounded-xl border border-line bg-surface-subtle p-3.5">
                <h3 className="text-xs font-bold text-ink-primary">{item.title}</h3>
                <p className="mt-1 text-xs text-ink-secondary leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </Card>

        <Card className="p-6 space-y-4 lg:col-span-6">
          <div className="flex items-center gap-2">
            <GraduationCap className="h-5 w-5 text-cyan-500" />
            <h2 className="text-lg font-extrabold text-ink-primary">
              Core Learning Outcomes & Skills
            </h2>
          </div>
          <ul className="space-y-2.5 text-xs text-ink-secondary">
            {[
              'Understand AI, ML, Deep Learning, LLMs, and AI Agents from first principles.',
              'Write clean Python OOP, API integrations, and structured prompt pipelines.',
              'Build cited RAG knowledge systems using embeddings, FAISS, Chroma, and Pinecone.',
              'Orchestrate stateful single and multi-agent systems with LangGraph, CrewAI, and AutoGen.',
              'Harden AI apps with guardrails, evaluation metrics, LangSmith tracing, and Docker cloud deploy.',
            ].map((outcome) => (
              <li key={outcome} className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                <span className="text-ink-primary">{outcome}</span>
              </li>
            ))}
          </ul>
        </Card>
      </section>

      {/* Industry Project Previews + Career Outcomes */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 grid gap-6 lg:grid-cols-12">
        <Card className="p-6 space-y-4 lg:col-span-8">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <FileCheck2 className="h-5 w-5 text-emerald-500" />
              <h2 className="text-lg font-extrabold text-ink-primary">
                What You Will Build (10+ Planned Industry Projects)
              </h2>
            </div>
            <Badge variant="default">Coming Soon in Phases 2–6</Badge>
          </div>
          <div className="grid gap-2.5 sm:grid-cols-2">
            {PLANNED_PROJECTS.map((p, i) => (
              <div
                key={p.title}
                className="flex items-center justify-between rounded-xl border border-line bg-surface-subtle px-3.5 py-2.5 text-xs"
              >
                <span className="font-semibold text-ink-primary">
                  <span className="font-mono text-ink-muted mr-1.5">
                    P{String(i + 1).padStart(2, '0')}
                  </span>
                  {p.title}
                </span>
                <span className="text-[11px] font-medium text-ink-muted">{p.phase}</span>
              </div>
            ))}
          </div>
        </Card>

        <Card className="p-6 space-y-4 lg:col-span-4">
          <div className="flex items-center gap-2">
            <Briefcase className="h-5 w-5 text-blue-500" />
            <h2 className="text-lg font-extrabold text-ink-primary">Target Career Roles</h2>
          </div>
          <p className="text-xs text-ink-secondary">
            Designed to build verifiable proof-of-work portfolios for applied AI engineering roles
            (no guaranteed placement claims):
          </p>
          <div className="space-y-2">
            {CAREER_ROLES.map((role) => (
              <div
                key={role}
                className="rounded-xl border border-line bg-surface-subtle px-3 py-2 text-xs font-semibold text-ink-primary"
              >
                {role}
              </div>
            ))}
          </div>
        </Card>
      </section>

      {/* FAQ */}
      <section className="mx-auto max-w-4xl px-4 sm:px-6 space-y-4">
        <h2 className="text-2xl font-extrabold text-ink-primary text-center">
          Frequently Asked Questions
        </h2>
        <div className="space-y-2.5">
          {FAQS.map((item, idx) => {
            const isOpen = openFaq === idx;
            return (
              <Card key={item.q} className="overflow-hidden">
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                  className="flex w-full items-center justify-between gap-4 p-4 text-left text-sm font-bold text-ink-primary hover:bg-surface-subtle/50"
                >
                  <span>{item.q}</span>
                  <ChevronDown
                    className={cn(
                      'h-4 w-4 shrink-0 text-ink-muted transition-transform',
                      isOpen && 'rotate-180'
                    )}
                  />
                </button>
                {isOpen && (
                  <div className="border-t border-line bg-surface-subtle/40 px-4 py-3 text-xs leading-relaxed text-ink-secondary">
                    {item.a}
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      </section>
    </div>
  );
}
