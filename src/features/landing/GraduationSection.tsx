import { ArrowRight, Briefcase, FileText, Github, Linkedin, Map, MessageSquare, PlayCircle, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Badge, Button } from '@/components/ui/Primitives';
import { PortraitCertificateSample } from '@/features/profile/CertificatePreview';

const careerSkills = [
  { Icon: FileText, label: 'Resume building', detail: 'Write bullets that show what you built, how you tested it, and the result.' },
  { Icon: Linkedin, label: 'LinkedIn optimization', detail: 'Make your profile easy to search and feature your strongest project demos.' },
  { Icon: Github, label: 'GitHub portfolio', detail: 'Publish clean repositories with setup instructions, tests, and architecture notes.' },
  { Icon: MessageSquare, label: 'Technical interviews', detail: 'Practice explaining AI design trade-offs and debugging decisions.' },
  { Icon: Briefcase, label: 'Industry projects', detail: 'Use your capstone to show a working AI system and how you evaluated it.' },
  { Icon: Map, label: 'Career roadmap', detail: 'Choose a target role and identify the projects and skills you need next.' },
];

export function CareerPreparation() {
  return (
    <ul className="graduation-careers">
      {careerSkills.map(({ Icon, label, detail }) => <li key={label}>
        <h3 className="flex items-center gap-1.5 text-sm font-bold text-ink-primary"><Icon size={16} className="shrink-0 text-amber-700 dark:text-amber-300" aria-hidden="true" />{label}</h3>
        <p className="mt-1 text-xs leading-relaxed text-ink-secondary">{detail}</p>
      </li>)}
    </ul>
  );
}

export function GraduationSection() {
  return (
    <section className="graduation-panel landing-graduation mx-auto w-full max-w-7xl space-y-6" aria-labelledby="graduation-title" data-landing-reveal="up">
      <h2 id="graduation-title" className="text-center text-2xl font-extrabold tracking-tight text-ink-primary sm:text-4xl">Graduate With Proof of AI Mastery</h2>
      <div className="grid items-center gap-6 lg:grid-cols-2 lg:gap-10" data-landing-reveal="cascade">
        <PortraitCertificateSample />
        <div className="space-y-4">
          <p className="text-sm leading-relaxed text-ink-secondary">Complete the program and claim a personalized certificate when official issuance is available. Use Phase 6 to turn your technical work into portfolio and interview evidence.</p>
          <CareerPreparation />
          <div className="flex flex-wrap gap-x-4 gap-y-2 text-sm font-bold">
            <Link className="underline underline-offset-4" to="/roadmap?phase=phase-6">Explore Phase 6</Link>
            <Link className="underline underline-offset-4" to="/verify">Verify a certificate</Link>
          </div>
        </div>
      </div>
    </section>
  );
}

function CtaAiPrismIllustration() {
  return (
    <svg
      viewBox="0 0 220 180"
      className="landing-cta-art w-40 shrink-0 sm:w-48 lg:w-52"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="cta-cube-top" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#ede9fe" />
          <stop offset="100%" stopColor="#a78bfa" />
        </linearGradient>
        <linearGradient id="cta-cube-left" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#7c3aed" />
          <stop offset="100%" stopColor="#4338ca" />
        </linearGradient>
        <linearGradient id="cta-cube-right" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#60a5fa" />
          <stop offset="100%" stopColor="#2563eb" />
        </linearGradient>
        <radialGradient id="cta-orb-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#818cf8" stopOpacity="0.45" />
          <stop offset="100%" stopColor="#818cf8" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx="110" cy="92" r="72" fill="url(#cta-orb-glow)" />
      <ellipse cx="110" cy="154" rx="58" ry="10" fill="#312e81" opacity="0.2" />
      <g className="landing-cta-float">
        {/* 3D Isometric AI Core Cube */}
        <polygon points="110,32 162,62 110,92 58,62" fill="url(#cta-cube-top)" stroke="#ffffff" strokeOpacity="0.65" strokeWidth="1.5" />
        <polygon points="58,62 110,92 110,146 58,116" fill="url(#cta-cube-left)" stroke="#c4b5fd" strokeOpacity="0.4" strokeWidth="1.2" />
        <polygon points="162,62 110,92 110,146 162,116" fill="url(#cta-cube-right)" stroke="#93c5fd" strokeOpacity="0.5" strokeWidth="1.2" />
        {/* Inner glowing neural diamond */}
        <polygon points="110,48 134,62 110,76 86,62" fill="#ffffff" fillOpacity="0.72" />
        {/* Orbiting nodes */}
        <path d="M40 78 Q74 44 110 32 M180 78 Q146 116 110 146" fill="none" stroke="#c4b5fd" strokeWidth="1.5" strokeDasharray="4 4" />
        <circle cx="38" cy="78" r="7" fill="#60a5fa" stroke="#ffffff" strokeWidth="2" />
        <circle cx="182" cy="78" r="6" fill="#a78bfa" stroke="#ffffff" strokeWidth="2" />
        <circle cx="152" cy="34" r="4.5" fill="#38bdf8" stroke="#ffffff" strokeWidth="1.5" />
      </g>
    </svg>
  );
}

export function GraduationCta({ onStart }: { onStart: () => void }) {
  return (
    <div className="landing-cta-wrap mx-auto max-w-6xl px-4 sm:px-6">
      <section className="landing-cta-panel relative overflow-hidden" aria-labelledby="graduation-cta" data-landing-reveal="up">
        <div className="landing-cta-glow" aria-hidden="true" />
        <div className="relative z-10 grid items-center gap-6 lg:grid-cols-[minmax(0,1fr)_auto] lg:gap-10">
          <div className="space-y-3.5 text-center lg:text-left">
            <Badge variant="violet" className="mx-auto lg:mx-0">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              Start Free in Your Browser
            </Badge>
            <h2 id="graduation-cta" className="text-balance text-2xl font-extrabold tracking-tight text-ink-primary sm:text-3xl lg:text-4xl">
              Your AI Engineering Journey{' '}
              <span className="editorial-gradient-text">Starts Here</span>
            </h2>
            <p className="mx-auto max-w-xl text-sm leading-relaxed text-ink-secondary sm:text-base lg:mx-0">
              Launch Module 01 immediately with interactive Python labs, guided lessons, and zero setup required.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-1 lg:justify-start">
              <Button magnetic size="lg" variant="ink" onClick={onStart}>
                Start Learning
                <ArrowRight size={17} aria-hidden="true" />
              </Button>
              <a
                href="#course-introduction-title"
                className="theme-secondary inline-flex min-h-11 items-center gap-2 rounded-xl border border-line-strong bg-surface-card/80 px-4 py-2.5 text-sm font-bold text-ink-primary shadow-sm transition-all hover:border-violet-500/40 hover:bg-surface-card"
              >
                <PlayCircle size={17} aria-hidden="true" />
                Watch Course Intro
              </a>
            </div>
          </div>
          <div className="flex justify-center lg:justify-end">
            <CtaAiPrismIllustration />
          </div>
        </div>
      </section>
    </div>
  );
}
