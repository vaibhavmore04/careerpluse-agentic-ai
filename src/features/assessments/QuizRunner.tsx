import { useState } from 'react';
import { AlertTriangle, CheckCircle2, HelpCircle, RotateCcw, XCircle } from 'lucide-react';
import { firebasePracticeMode } from '@/adapters/firebaseAdapter';
import { useQuizData } from '@/hooks/useCurriculumData';
import { useLearning, type QuizGradeResult } from '@/services/learningStore';
import { Badge, Button, Card, cn } from '@/components/ui/Primitives';

export function QuizRunner({ quizId, lessonId }: { quizId: string; lessonId: string }) {
  const { data: quizRes } = useQuizData(quizId);
  const quiz = quizRes.data;
  const { backendMode, user, progress, submitQuiz, previewEnabled } = useLearning();
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [result, setResult] = useState<QuizGradeResult | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  if (!quiz) return null;
  const previouslyPassed = progress.passedQuizIds.includes(quiz.id);
  const answeredCount = quiz.questions.filter((q) => answers[q.id] !== undefined).length;
  const allAnswered = answeredCount === quiz.questions.length;

  const handleSubmit = async () => {
    setSubmitting(true);
    setErrorMsg('');
    try {
      const res = await submitQuiz(quiz.id, lessonId, answers);
      setResult(res);
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'Unable to grade quiz right now. Check your network or Firebase emulator.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleRetry = () => {
    setAnswers({});
    setResult(null);
    setErrorMsg('');
  };

  return (
    <Card interaction="spotlight" reveal className="p-6 space-y-5 border-blue-500/30">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="flex items-center gap-2">
            <HelpCircle className="h-5 w-5 text-blue-500" />
            <h3 className="text-base font-bold text-ink-primary">{quiz.title}</h3>
          </div>
          <p className="mt-1 text-xs text-ink-muted">
            {previewEnabled ? 'Preview quiz · Results are not saved' : backendMode === 'firebase_emulator' && user
              ? (firebasePracticeMode ? 'Practice quiz · Results sync to your account' : 'Server-scored checkpoint')
              : 'Practice quiz · Results saved in this browser'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="blue">
            Progress: {answeredCount}/{quiz.questions.length}
          </Badge>
          <Badge variant="default">Pass: {quiz.passThreshold}%</Badge>
          {previouslyPassed && <Badge variant="emerald">Passed</Badge>}
        </div>
      </div>

      {/* Question Progress Bar */}
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-surface-subtle">
        <div
          className="h-full bg-blue-500 transition-all"
          style={{ width: `${Math.round((answeredCount / quiz.questions.length) * 100)}%` }}
        />
      </div>

      <div className="space-y-5">
        {quiz.questions.map((q, qIdx) => {
          const qFeedback = result?.feedback[q.id];
          return (
            <div key={q.id} className="space-y-2.5 rounded-xl border border-line bg-surface-subtle p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold text-ink-primary">
                  Q{qIdx + 1} of {quiz.questions.length}. {q.prompt}
                </span>
                <Badge
                  variant={
                    q.level === 'debug'
                      ? 'amber'
                      : q.level === 'scenario'
                        ? 'violet'
                        : 'default'
                  }
                >
                  {q.level.toUpperCase()}
                </Badge>
              </div>

              {q.codeSnippet && (
                <pre className="overflow-x-auto rounded-lg bg-[#0b1020] p-3 font-mono text-[11px] text-slate-100">
                  <code>{q.codeSnippet}</code>
                </pre>
              )}

              <div className="space-y-1.5">
                {q.options.map((opt, optIdx) => {
                  const chosen = answers[q.id] === optIdx;
                  const isCorrectOpt = qFeedback?.correctIndex === optIdx;
                  return (
                    <button
                      key={opt}
                      type="button"
                      disabled={Boolean(result)}
                      aria-pressed={chosen}
                      onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: optIdx }))}
                      className={cn(
                        'flex w-full items-center justify-between rounded-xl border px-3.5 py-2.5 text-left text-xs transition-colors',
                        qFeedback
                          ? isCorrectOpt
                            ? 'border-emerald-500 bg-emerald-500/15 text-ink-primary'
                            : chosen
                              ? 'border-rose-500 bg-rose-500/15 text-ink-primary'
                              : 'border-line bg-surface-card text-ink-secondary'
                          : chosen
                            ? 'border-violet-500 bg-violet-500/15 text-ink-primary font-semibold'
                            : 'border-line bg-surface-card text-ink-secondary hover:border-line-strong'
                      )}
                    >
                      <span>{opt}</span>
                      {qFeedback && isCorrectOpt && (
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" />
                      )}
                      {qFeedback && chosen && !isCorrectOpt && (
                        <XCircle className="h-4 w-4 shrink-0 text-rose-500" />
                      )}
                    </button>
                  );
                })}
              </div>

              {qFeedback && (
                <p className="rounded-lg bg-surface-base p-2.5 text-xs text-ink-secondary">
                  <span className="font-bold text-ink-primary">Explanation: </span>
                  {qFeedback.explanation}
                </p>
              )}
            </div>
          );
        })}
      </div>

      {errorMsg && (
        <div className="flex items-center gap-2 rounded-xl border border-rose-500/40 bg-rose-500/10 p-3 text-xs text-rose-800 dark:text-rose-200">
          <AlertTriangle className="h-4 w-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {!result ? (
            <Button magnetic onClick={handleSubmit} disabled={!allAnswered || submitting}>
              {submitting ? 'Grading...' : 'Submit Answers'}
            </Button>
          ) : (
            <Button variant="secondary" onClick={handleRetry}>
              <RotateCcw className="h-3.5 w-3.5" />
              Retry Quiz
            </Button>
          )}
        </div>

        {result && (
          <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
            <Badge variant={result.passed ? 'emerald' : 'rose'}>
              Score: {result.score}% ({result.passed ? 'PASSED' : 'RETRY NEEDED'})
            </Badge>
            {result.xpAwarded > 0 && <Badge className="learning-reward" variant="violet">+{result.xpAwarded} XP</Badge>}
            {result.weakTags.length > 0 && (
              <span className="text-xs font-medium text-amber-700 dark:text-amber-300">
                Review: {result.weakTags.join(', ')}
              </span>
            )}
          </div>
        )}
      </div>
    </Card>
  );
}
