import { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import {
  Award,
  CheckCircle2,
  Download,
  Eye,
  Lock,
  ShieldCheck,
  Sparkles,
  Trophy,
} from 'lucide-react';
import {
  COURSE_MODULE_COUNT,
  COURSE_XP,
  getCourseProgress,
} from '@content/modules/courseProgress';
import { FINAL_QUIZZES } from '@content/modules/finalAssessments';
import { downloadCourseCertificatePdf } from '@/lib/pdfGenerator';
import { firebasePracticeMode } from '@/adapters/firebaseAdapter';
import { useLearning, type CourseCertificate } from '@/services/learningStore';
import { Badge, Button, Card, cn } from '@/components/ui/Primitives';
import { ProgressBar } from './LearningProgressUI';

export function CourseCertificateSection() {
  const reducedMotion = useReducedMotion();
  const { user, progress, previewEnabled, issueCertificate, backendMode } = useLearning();
  const official = backendMode === 'firebase_emulator' && Boolean(user) && !firebasePracticeMode;
  const { xp, completedModuleIds, courseCompleted } = getCourseProgress(progress);
  const totalFinals = Object.keys(FINAL_QUIZZES).length;
  const passedFinals = Object.keys(FINAL_QUIZZES).filter((id) =>
    progress.passedQuizIds.includes(id)
  ).length;

  const eligible = courseCompleted && !previewEnabled && xp === COURSE_XP && completedModuleIds.length === COURSE_MODULE_COUNT;
  const [issuing, setIssuing] = useState(false);
  const [issueError, setIssueError] = useState('');
  const [previewExpanded, setPreviewExpanded] = useState(false);
  const [devPreviewOpen, setDevPreviewOpen] = useState(false);
  const activeCert = progress.certificate;

  const handleIssue = async () => {
    if (issuing || !eligible) return;
    setIssueError('');
    setIssuing(true);
    try {
      await issueCertificate();
    } catch (err) {
      setIssueError(err instanceof Error ? err.message : 'Unable to issue certificate right now.');
    } finally {
      setIssuing(false);
    }
  };

  if (!eligible) {
    const sampleCert: CourseCertificate = {
      certId: 'CP-AIM-SAMPLE01',
      uid: 'dev-preview',
      studentName: user?.displayName?.trim() || 'Alex Morgan (Sample Preview)',
      courseId: 'agentic-genai-master',
      courseTitle: 'Master Program in Agentic AI & Generative AI',
      achievement: 'AI Master',
      xpEarned: COURSE_XP,
      modulesCompleted: COURSE_MODULE_COUNT,
      issuedAt: new Date().toISOString(),
      verifiedByFirebase: false,
    };
    const sampleDate = new Date(sampleCert.issuedAt).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });

    return (
      <Card interaction="spotlight" reveal className="p-6 space-y-5 border-line">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-start gap-3.5">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-line-strong bg-surface-subtle text-ink-muted">
              <Lock className="h-5 w-5" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="default">Locked</Badge>
                <Badge variant="amber">AI Master Certificate</Badge>
              </div>
              <h2 className="mt-1.5 text-lg font-extrabold text-ink-primary">
                Course Completion Certificate
              </h2>
              <p className="mt-0.5 text-xs text-ink-secondary">
                {previewEnabled
                  ? 'Preview Mode cannot unlock or issue official certificates. Disable Preview Mode and complete the real curriculum.'
                  : 'Complete all 30 modules, mandatory activities, module finals, and earn 1,000 XP to unlock your personalized landscape certificate.'}
              </p>
            </div>
          </div>

          {import.meta.env.DEV && (
            <Button
              size="sm"
              variant={devPreviewOpen ? 'primary' : 'secondary'}
              aria-pressed={devPreviewOpen}
              onClick={() => setDevPreviewOpen((v) => !v)}
            >
              <Eye className="h-3.5 w-3.5" />
              {devPreviewOpen ? 'Close Preview' : 'Preview Certificate'}
            </Button>
          )}
        </div>

        <div className="grid gap-4 rounded-xl border border-line bg-surface-subtle p-4 sm:grid-cols-3">
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs font-semibold">
              <span className="text-ink-secondary">Modules Completed</span>
              <span className="font-mono text-ink-primary">{completedModuleIds.length}/{COURSE_MODULE_COUNT}</span>
            </div>
            <ProgressBar value={completedModuleIds.length} max={COURSE_MODULE_COUNT} label="Modules completed for certificate" />
          </div>
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs font-semibold">
              <span className="text-ink-secondary">Module Finals Passed</span>
              <span className="font-mono text-ink-primary">{passedFinals}/{totalFinals}</span>
            </div>
            <ProgressBar value={passedFinals} max={totalFinals} label="Finals passed for certificate" />
          </div>
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs font-semibold">
              <span className="text-ink-secondary">XP Earned</span>
              <span className="font-mono text-ink-primary">{xp}/{COURSE_XP}</span>
            </div>
            <ProgressBar value={xp} max={COURSE_XP} label="XP earned for certificate" />
          </div>
        </div>

        {import.meta.env.DEV && devPreviewOpen && (
          <div className="space-y-3 border-t border-line pt-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <Badge variant="amber">Dev Preview · Sample Certificate (Eligibility Unchanged)</Badge>
              <span className="text-xs text-ink-muted">No XP, progress, or Firebase records are modified.</span>
            </div>

            <div className="relative overflow-hidden rounded-2xl border-2 border-violet-500/40 bg-surface-elevated p-6 sm:p-10 shadow-md">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-3 rounded-xl border border-amber-500/30"
              />
              <div className="relative z-10 mx-auto max-w-3xl text-center space-y-5">
                <div className="flex flex-wrap items-center justify-center gap-2 text-xs font-extrabold uppercase tracking-[0.2em] text-violet-600 dark:text-violet-300">
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>CareerPluse • Heal Bharat Services LLP</span>
                </div>

                <div className="space-y-1">
                  <h3 className="text-2xl font-extrabold tracking-tight text-ink-primary sm:text-3xl">
                    Certificate of Completion
                  </h3>
                  <p className="text-xs font-bold uppercase tracking-widest text-amber-600 dark:text-amber-300">
                    {sampleCert.achievement} Achievement
                  </p>
                </div>

                <div className="space-y-1.5 py-2">
                  <p className="text-xs text-ink-secondary">This certifies that</p>
                  <div className="text-2xl font-extrabold text-violet-700 dark:text-violet-300 sm:text-3xl">
                    {sampleCert.studentName}
                  </div>
                  <p className="text-xs text-ink-secondary">
                    has successfully completed all 30 modules, mandatory activities, module finals, and 1,000 XP of the
                  </p>
                  <div className="text-base font-bold text-ink-primary sm:text-lg">
                    {sampleCert.courseTitle}
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-4 border-t border-line pt-5 text-left text-xs">
                  <div className="space-y-0.5">
                    <div className="text-ink-muted">Completion Date</div>
                    <div className="font-bold text-ink-primary">{sampleDate}</div>
                  </div>
                  <div className="space-y-0.5">
                    <div className="text-ink-muted">Certificate ID</div>
                    <div className="font-mono font-bold text-ink-primary">{sampleCert.certId}</div>
                  </div>
                  <Badge variant="amber">Sample Design Preview</Badge>
                </div>
              </div>
            </div>
          </div>
        )}
      </Card>
    );
  }

  const displayCert: CourseCertificate = activeCert ?? {
    certId: 'PENDING-ISSUANCE',
    uid: user?.uid ?? 'local-learner',
    studentName: user?.displayName?.trim() || 'CareerPluse Graduate',
    courseId: 'agentic-genai-master',
    courseTitle: 'Master Program in Agentic AI & Generative AI',
    achievement: 'AI Master',
    xpEarned: COURSE_XP,
    modulesCompleted: COURSE_MODULE_COUNT,
    issuedAt: new Date().toISOString(),
    verifiedByFirebase: false,
  };

  const formattedDate = new Date(displayCert.issuedAt).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  return (
    <motion.section
      aria-label="Course Completion Certificate"
      initial={reducedMotion ? false : { opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="space-y-4"
    >
      <Card interaction="spotlight" className="p-6 space-y-5 border-amber-500/40 bg-gradient-to-br from-violet-500/5 via-surface-card to-amber-500/5">
        {/* Unlock Celebration Header */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="relative flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-amber-400/50 bg-amber-500/15 text-amber-600 dark:text-amber-300">
              <Trophy className="h-6 w-6" />
              <Sparkles className="absolute -right-1.5 -top-1.5 h-4 w-4 text-violet-500" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="amber" shine>AI Master Achievement</Badge>
                <Badge variant={activeCert?.verifiedByFirebase ? 'emerald' : 'violet'}>
                  {activeCert ? (activeCert.verifiedByFirebase ? 'Firebase Verified' : 'Issued') : 'Ready to Issue'}
                </Badge>
              </div>
              <h2 className="mt-1 text-xl font-extrabold text-ink-primary">
                {official ? 'Official Course Completion Certificate' : 'Course Completion Certificate'}
              </h2>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {!activeCert ? (
              <Button magnetic onClick={handleIssue} disabled={issuing}>
                <Award className="h-4 w-4" />
                {issuing ? 'Validating & Issuing...' : official ? 'Issue Official Certificate' : 'Issue Certificate'}
              </Button>
            ) : (
              <>
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => setPreviewExpanded((v) => !v)}
                >
                  <Eye className="h-3.5 w-3.5" />
                  {previewExpanded ? 'Compact View' : 'Full Preview'}
                </Button>
                <Button
                  size="sm"
                  magnetic
                  onClick={() => downloadCourseCertificatePdf(activeCert)}
                >
                  <Download className="h-3.5 w-3.5" />
                  Download PDF
                </Button>
              </>
            )}
          </div>
        </div>

        {issueError && (
          <p role="alert" className="text-xs font-semibold text-rose-600 dark:text-rose-300">
            {issueError}
          </p>
        )}

        {/* Elegant Landscape Certificate Visual */}
        <div
          className={cn(
            'relative overflow-hidden rounded-2xl border-2 border-violet-500/40 bg-surface-elevated p-6 sm:p-10 shadow-md transition-all',
            previewExpanded && 'ring-2 ring-amber-400/40 sm:p-12'
          )}
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-3 rounded-xl border border-amber-500/30"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-violet-500/10 blur-2xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-16 -left-16 h-48 w-48 rounded-full bg-amber-500/10 blur-2xl"
          />

          <div className="relative z-10 mx-auto max-w-3xl text-center space-y-5">
            <div className="flex flex-wrap items-center justify-center gap-2 text-xs font-extrabold uppercase tracking-[0.2em] text-violet-600 dark:text-violet-300">
              <Sparkles className="h-3.5 w-3.5" />
              <span>CareerPluse • Heal Bharat Services LLP</span>
            </div>

            <div className="space-y-1">
              <h3 className="text-2xl font-extrabold tracking-tight text-ink-primary sm:text-3xl">
                Certificate of Completion
              </h3>
              <p className="text-xs font-bold uppercase tracking-widest text-amber-600 dark:text-amber-300">
                {displayCert.achievement} Achievement
              </p>
            </div>

            <div className="space-y-1.5 py-2">
              <p className="text-xs text-ink-secondary">This certifies that</p>
              <div className="text-2xl font-extrabold text-violet-700 dark:text-violet-300 sm:text-3xl">
                {displayCert.studentName}
              </div>
              <p className="text-xs text-ink-secondary">
                has successfully completed all 30 modules, mandatory activities, module finals, and 1,000 XP of the
              </p>
              <div className="text-base font-bold text-ink-primary sm:text-lg">
                {displayCert.courseTitle}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-line pt-5 text-left text-xs">
              <div className="space-y-0.5">
                <div className="text-ink-muted">Completion Date</div>
                <div className="font-bold text-ink-primary">{formattedDate}</div>
              </div>
              <div className="space-y-0.5">
                <div className="text-ink-muted">Certificate ID</div>
                <div className="font-mono font-bold text-ink-primary">{displayCert.certId}</div>
              </div>
              <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/35 bg-emerald-500/10 px-3 py-1 font-semibold text-emerald-700 dark:text-emerald-300">
                {activeCert?.verifiedByFirebase ? (
                  <>
                    <ShieldCheck className="h-3.5 w-3.5" />
                    Server-Verified Record
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    {activeCert ? (user && backendMode === 'firebase_emulator' ? 'Practice Record' : 'Local Record') : 'Eligible · Click Issue'}
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </Card>
    </motion.section>
  );
}
