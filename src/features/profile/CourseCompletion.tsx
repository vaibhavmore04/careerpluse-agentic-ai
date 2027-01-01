import { CourseCertificateSection } from './CourseCertificateSection';
import { ArrowRight, Sparkles, Trophy } from 'lucide-react';
import { Link } from 'react-router-dom';
import { COURSE_MODULE_COUNT, COURSE_XP } from '@content/modules/courseProgress';
import { Badge, Card } from '@/components/ui/Primitives';

export function CourseCompletion({ showProfileLink = false }: { showProfileLink?: boolean }) {
  return (
    <section aria-label="Course completion" className="learning-reward space-y-3">
      <Card interaction="spotlight" className="relative isolate overflow-hidden border-amber-500/35">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-br from-violet-500/20 via-transparent to-amber-400/20" />
        <div className="flex flex-wrap items-center gap-5 px-5 py-6 sm:px-7">
          <div aria-hidden="true" className="relative grid h-16 w-16 shrink-0 place-items-center rounded-full border border-amber-500/40 bg-amber-400/15 text-amber-700 ring-4 ring-amber-400/10 dark:text-amber-300">
            <Trophy className="h-8 w-8" />
            <Sparkles className="absolute -right-2 -top-2 h-5 w-5" />
          </div>
          <div className="flex-1 space-y-2">
            <Badge variant="amber" shine>AI Master</Badge>
            <h2 className="text-2xl font-extrabold tracking-tight">Course complete</h2>
            <p className="text-sm text-ink-secondary">You passed all {COURSE_MODULE_COUNT} module finals and earned {COURSE_XP.toLocaleString('en')} XP.</p>
            {showProfileLink && (
              <Link to="/profile" className="inline-flex items-center gap-2 font-semibold text-violet-700 underline-offset-4 hover:underline dark:text-violet-300">
                View AI Master achievement <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            )}
          </div>
        </div>
      </Card>
      <CourseCertificateSection />
    </section>
  );
}
