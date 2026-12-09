import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Briefcase,
  CheckCircle2,
  ChevronDown,
  Compass,
  Cpu,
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

const TECH_LOGOS = [
  { name: 'Python', tag: 'Core Language', color: 'text-amber-500' },
  { name: 'OpenAI', tag: 'LLM APIs', color: 'text-emerald-500' },
  { name: 'Hugging Face', tag: 'Open Weights', color: 'text-yellow-500' },
  { name: 'LangChain', tag: 'Orchestration', color: 'text-cyan-500' },
  { name: 'LangGraph', tag: 'Stateful Agents', color: 'text-violet-500' },
  { name: 'LlamaIndex', tag: 'Data & RAG', color: 'text-blue-500' },
  { name: 'CrewAI', tag: 'Multi-Agent', color: 'text-rose-500' },
  { name: 'FastAPI', tag: 'AI Backends', color: 'text-teal-500' },
  { name: 'Docker', tag: 'Containers', color: 'text-sky-500' },
  { name: 'AWS / Azure / GCP', tag: 'Cloud Deploy', color: 'text-indigo-500' },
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
    a: 'Module 01 (AI & GenAI Foundations — 6 complete lessons, curated videos, interactive simulations, Python labs, quizzes, flashcards, and downloadable PDF notes) is Available Now. Module 02 covers Python through three lessons with practical labs, quizzes, videos and PDF notes. Modules 03–30 and the 10+ Industry Projects are visibly mapped in the roadmap as Coming Soon.',
  },
  {
    q: 'How is Hinglish / Marathi support included?',
    a: 'You can switch the language helper in the top bar anytime between EN, Hinglish, and मराठी to read intuitive explanations alongside industry-standard English technical terms.',
  },
  {
    q: 'Does completing this course guarantee a job?',
    a: 'No legitimate program can guarantee employment. CareerPluse prepares you with practical labs, verifiable project portfolios, and interview practice for Applied AI and Agentic AI roles.',
  },
];

import { useMediaCatalog } from '@/hooks/useCurriculumData';

function CourseIntroduction() {
  const { data: catalog } = useMediaCatalog();
  const [showYouTube, setShowYouTube] = useState(false);
  const youtubeId = catalog.introductionYouTubeId;
  const canEmbed = youtubeId && /^[A-Za-z0-9_-]{11}$/.test(youtubeId);
  return (
    <section className="mx-auto max-w-4xl px-4 sm:px-6 space-y-4" aria-labelledby="course-introduction-title">
      <h2 id="course-introduction-title" className="text-2xl font-bold text-ink-primary">Course introduction</h2>
      {showYouTube && canEmbed ? (
        <iframe
          className="aspect-video w-full rounded-xl bg-black"
          src={`https://www.youtube-nocookie.com/embed/${youtubeId}?rel=0&cc_load_policy=1`}
          title="CareerPluse course introduction on YouTube"
          referrerPolicy="strict-origin-when-cross-origin"
          allow="encrypted-media; picture-in-picture"
          allowFullScreen
        />
      ) : (
        <video controls preload="metadata" playsInline className="aspect-video w-full rounded-xl bg-black" aria-label="CareerPluse course introduction">
          <source src="/media/course-introduction.mp4" type="video/mp4" />
          <track kind="captions" src="/media/course-introduction.en.vtt" srcLang="en" label="English" default />
          <a href="/media/course-introduction.mp4">Download the introduction video</a>
        </video>
      )}
      {canEmbed && (
        <Button variant="secondary" size="sm" onClick={() => setShowYouTube(!showYouTube)}>
          {showYouTube ? 'Switch to site player' : 'Watch using YouTube'}
        </Button>
      )}
    </section>
  );
}

export function LandingPage() {
  const { data: manifestRes } = useCourseManifest();
  const manifest = manifestRes.data;
  const { backendMode, enrollCourse, progress, user } = useLearning();
  const navigate = useNavigate();
  const [sampleMode, setSampleMode] = useState<'rules' | 'rag' | 'agent'>('rag');
  const [openFaq, setOpenFaq] = useState<number>(0);
  const [startError, setStartError] = useState('');

  const handleStart = async () => {
    if (backendMode !== 'local_browser' && !user) {
      navigate('/dashboard');
      return;
    }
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
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="violet">Course Preview • 30 Modules</Badge>
              <Badge variant="emerald">Modules 01–02 Available Now</Badge>
            </div>

            <h1 className="text-3xl font-extrabold tracking-tight text-ink-primary sm:text-5xl lg:leading-[1.1]">
              Build Real{' '}
              <span className="text-violet-600 dark:text-violet-400">
                AI Agents & GenAI
              </span>{' '}
              Systems From Zero
            </h1>

            <p className="max-w-xl text-base leading-relaxed text-ink-secondary">
              Master LLMs, RAG pipelines, multi-agent workflows, and cloud deployment through an
              interactive 8-stage AI Engineering Studio—with English, Hinglish, and मराठी support.
            </p>

            <div className="flex flex-wrap items-center gap-3">
              <Button size="lg" onClick={handleStart}>
                {progress.enrolled ? 'Continue Learning' : 'Start Module 01 Free'}
                <ArrowRight className="h-4 w-4" />
              </Button>
              <Link to="/roadmap">
                <Button variant="secondary" size="lg">
                  <Compass className="h-4 w-4" />
                  Explore Curriculum
                </Button>
              </Link>
              <Link to="/workbench">
                <Button variant="ghost" size="lg">
                  Try AI Workbench
                </Button>
              </Link>
            </div>

            <div className="grid grid-cols-3 gap-3 pt-2 text-xs">
              <div className="rounded-xl border border-line bg-surface-card p-3">
                <div className="font-extrabold text-ink-primary">6 Phases</div>
                <div className="text-ink-muted">20–28 Weeks Target</div>
              </div>
              <div className="rounded-xl border border-line bg-surface-card p-3">
                <div className="font-extrabold text-ink-primary">500+ Labs</div>
                <div className="text-ink-muted">Full Program Target</div>
              </div>
              <div className="rounded-xl border border-line bg-surface-card p-3">
                <div className="font-extrabold text-ink-primary">10+ Projects</div>
                <div className="text-ink-muted">Coming Soon</div>
              </div>
            </div>
          </div>

          {startError && <p role="alert" className="text-red-500">{startError}</p>}
          <div className="lg:col-span-6">
            <AIProcessorHero />
          </div>
        </div>
      </section>

      <CourseIntroduction />

      <section className="mx-auto max-w-4xl px-4 sm:px-6 !mt-8" aria-label="Interactive AI agent architecture">
        <HeroAgentVisualizer />
      </section>

      {/* Technology Ecosystem */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 space-y-5">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-xl font-extrabold text-ink-primary">
              Modern AI Engineering Stack
            </h2>
            <p className="text-sm text-ink-secondary">
              Tools introduced progressively across all 6 learning phases.
            </p>
          </div>
          <Link to="/roadmap" className="text-xs font-semibold text-violet-600 dark:text-violet-300 hover:underline">
            See which module teaches each tool →
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
          {TECH_LOGOS.map((tool) => (
            <Card key={tool.name} className="flex items-center gap-3 p-3.5">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-surface-subtle border border-line">
                <Cpu className={cn('h-4 w-4', tool.color)} />
              </div>
              <div className="min-w-0">
                <div className="truncate text-xs font-bold text-ink-primary">{tool.name}</div>
                <div className="truncate text-[11px] text-ink-muted">{tool.tag}</div>
              </div>
            </Card>
          ))}
        </div>
      </section>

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

      {/* 6 Learning Phases Quick Strip */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-2xl font-extrabold text-ink-primary">
              Six Progressive Engineering Phases
            </h2>
            <p className="text-sm text-ink-secondary">
              Explore all 30 modules in the interactive Curriculum Roadmap.
            </p>
          </div>
          <Link to="/roadmap">
            <Button size="sm">
              View Visual Roadmap <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </Link>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {manifest.phases.map((phase) => {
            const available = phase.modules.some((m) => m.contentReadiness === 'complete');
            return (
              <Card key={phase.id} className="p-5 flex flex-col justify-between space-y-4">
                <div>
                  <div className="flex items-center justify-between">
                    <Badge variant={phase.accentColor}>
                      Phase {phase.number} • {phase.weeksRange}
                    </Badge>
                    <Badge variant={available ? 'emerald' : 'default'}>
                      {available ? 'Available Now' : 'Coming Soon'}
                    </Badge>
                  </div>
                  <h3 className="mt-3 text-base font-bold text-ink-primary">{phase.title}</h3>
                  <p className="mt-1 text-xs text-ink-secondary leading-relaxed">{phase.subtitle}</p>
                </div>
                <Link to={`/roadmap?phase=${phase.id}`}>
                  <Button variant="secondary" size="sm" className="w-full">
                    Inspect Phase {phase.number}
                  </Button>
                </Link>
              </Card>
            );
          })}
        </div>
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
