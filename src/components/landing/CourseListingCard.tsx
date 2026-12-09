import { Link } from 'react-router-dom';
import { ArrowRight, Clock, Cpu, Layers, Sparkles, Award } from 'lucide-react';
import { Badge, Button, Card } from '@/components/ui/Primitives';

export interface CourseCardProps {
  onEnroll?: () => void;
  compact?: boolean;
}

/**
 * Embeddable Course Listing Card designed for future integration into
 * https://careerpluse.in/courses with full Dark/Light contrast compliance.
 */
export function CourseListingCard({ onEnroll, compact = false }: CourseCardProps) {
  const highlights = [
    '6 Phases • 30 Industry Modules',
    'LLMs, RAG, LangGraph, CrewAI & AutoGen',
    'Interactive Prompt, Agent & RAG Labs',
    '500+ Practical Labs Target • 10+ Projects',
    'Guardrails, MLOps & Cloud Deployment',
    'English + Hinglish / मराठी Intuition',
  ];

  return (
    <Card className="relative overflow-hidden border-line-strong p-6 transition-shadow hover:shadow-md">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Badge variant="violet">
          <Sparkles className="h-3 w-3" />
          AI Engineering Academy
        </Badge>
        <Badge variant="emerald">Modules 01–02 Available Now</Badge>
      </div>

      <h3 className="mt-4 text-xl font-extrabold tracking-tight text-ink-primary">
        Master Program in Agentic AI & Generative AI
      </h3>
      <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
        Start from zero coding/AI background and progress to building, evaluating, and deploying
        autonomous AI agents, RAG systems, and voice assistants.
      </p>

      {!compact && (
        <ul className="mt-4 grid gap-1.5 sm:grid-cols-2 text-xs text-ink-primary">
          {highlights.map((item) => (
            <li
              key={item}
              className="rounded-lg border border-line bg-surface-subtle px-2.5 py-1.5 font-medium"
            >
              {item}
            </li>
          ))}
        </ul>
      )}

      <div className="mt-5 grid grid-cols-3 divide-x divide-line rounded-xl border border-line bg-surface-subtle p-3 text-center">
        <div>
          <div className="flex items-center justify-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
            <Award className="h-3.5 w-3.5 text-violet-500" />
            Level
          </div>
          <p className="mt-1 text-xs font-bold text-ink-primary">Zero → Adv.</p>
        </div>
        <div>
          <div className="flex items-center justify-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
            <Clock className="h-3.5 w-3.5 text-blue-500" />
            Duration
          </div>
          <p className="mt-1 text-xs font-bold text-ink-primary">20–28 Weeks</p>
        </div>
        <div>
          <div className="flex items-center justify-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
            <Layers className="h-3.5 w-3.5 text-cyan-500" />
            Curriculum
          </div>
          <p className="mt-1 text-xs font-bold text-ink-primary">30 Modules</p>
        </div>
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 text-xs font-medium text-ink-muted">
          <Cpu className="h-4 w-4 text-cyan-500" />
          <span>Course Preview • Mod 01 Live</span>
        </div>
        <div className="flex items-center gap-2">
          <Link to="/roadmap">
            <Button variant="secondary" size="sm">
              Curriculum
            </Button>
          </Link>
          {onEnroll ? (
            <Button size="sm" onClick={onEnroll}>
              Start Learning <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          ) : (
            <Link to="/learn/mod-01/les-01-01">
              <Button size="sm">
                Start Learning <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            </Link>
          )}
        </div>
      </div>
    </Card>
  );
}
