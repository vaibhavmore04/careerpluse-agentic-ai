import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { Badge, Button, Card } from '@/components/ui/Primitives';
import { CardArtwork } from '@/components/ui/CardArtwork';

export interface CourseCardProps {
  onEnroll?: () => void;
  compact?: boolean;
}

const COURSE_STATS = ['30 Modules', '20\u201328 Weeks', '93 Python Labs', '6 Phases'];

export function CourseListingCard({ onEnroll, compact = false }: CourseCardProps) {
  return (
    <Card interaction="spotlight" className="artwork-surface landing-course-card flex h-full flex-col gap-4 rounded-3xl p-5 sm:p-6">
      <CardArtwork src="/media/journey-projects-800.webp" />
      <div className="landing-course-heading">
        <Badge variant="emerald" className="course-publication">All 30 modules published</Badge>
        <h3 className="mt-2 text-xl font-extrabold tracking-tight text-ink-primary">
          Master Program in Agentic AI &amp; Generative AI
        </h3>
        <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
          No coding or AI background required. Learn to build, evaluate, and deploy autonomous
          agents, RAG systems, and voice assistants.
        </p>
      </div>

      <ul data-landing-reveal="sequence" className="grid grid-cols-2 gap-2" aria-label="Course at a glance">
        {COURSE_STATS.map(stat => (
          <li key={stat}
            className="rounded-xl border border-line bg-surface-elevated/65 px-3 py-2 text-sm font-extrabold tabular-nums text-ink-primary"
          >
            {stat}
          </li>
        ))}
      </ul>

      {!compact && (
        <p className="text-xs leading-relaxed text-ink-secondary">
          In English, practice prompts, agents, and retrieval in interactive labs. Use LLMs, LangGraph,
          CrewAI, and AutoGen, then apply guardrails, MLOps, and cloud deployment in a guided capstone.
        </p>
      )}

      <div className="mt-auto flex flex-wrap items-center gap-3 pt-1">
        <Link to="/roadmap" className="theme-button theme-secondary inline-flex min-h-9 items-center rounded-xl border border-line-strong bg-surface-elevated px-3.5 py-1.5 text-xs font-semibold text-ink-primary transition-colors">
          Curriculum
        </Link>
        {onEnroll ? (
          <Button size="sm" onClick={onEnroll}>
            Start Learning <ArrowRight aria-hidden="true" className="h-3.5 w-3.5" />
          </Button>
        ) : (
          <Link to="/learn/mod-01/les-01-01" className="theme-button theme-primary inline-flex min-h-9 items-center gap-2 rounded-xl px-3.5 py-1.5 text-xs font-semibold text-white transition-colors">
            Start Learning <ArrowRight aria-hidden="true" className="h-3.5 w-3.5" />
          </Link>
        )}
      </div>
    </Card>
  );
}
