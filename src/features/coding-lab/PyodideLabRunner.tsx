import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  HelpCircle,
  Play,
  RotateCcw,
  Sparkles,
  Square,
  Terminal,
} from 'lucide-react';
import { activityXP } from '@content/modules/courseProgress';
import { useLabData } from '@/hooks/useCurriculumData';
import { useLearning } from '@/services/learningStore';
import { formatBeginnerPythonError, IsolatedPythonRunner } from '@/lib/pythonWorker';
import { Badge, Button, Card } from '@/components/ui/Primitives';

const MonacoEditor = lazy(() => import('./PythonEditor'));

export function PyodideLabRunner({ labId, lessonId }: { labId: string; lessonId: string }) {
  const { data: labRes } = useLabData(labId);
  const lab = labRes.data;
  const { backendMode, user, progress, submitLab, previewEnabled } = useLearning();
  const draftKey = previewEnabled ? null : backendMode === 'firebase_emulator' && user
    ? `cp_lab_draft_${user.uid}_${labId}` : `cp_lab_draft_${labId}`;

  const [code, setCode] = useState(() => {
    const saved = draftKey ? localStorage.getItem(draftKey) : null;
    return saved ?? lab?.starterCode ?? '';
  });
  const [output, setOutput] = useState<string>('');
  const [testResults, setTestResults] = useState<
    Array<{ name: string; passed: boolean; error?: string }>
  >([]);
  const [running, setRunning] = useState(false);
  const [hintsShown, setHintsShown] = useState(0);
  const [statusMsg, setStatusMsg] = useState<string>('');
  const [friendlyErr, setFriendlyErr] = useState<string>('');
  const runnerRef = useRef<IsolatedPythonRunner | null>(null);

  useEffect(() => {
    if (!lab) return;
    runnerRef.current?.stop();
    const saved = draftKey ? localStorage.getItem(draftKey) : null;
    setCode(saved ?? lab.starterCode);
    setOutput('');
    setTestResults([]);
    setHintsShown(0);
    setStatusMsg('');
    setFriendlyErr('');
  }, [draftKey, lab]);

  const saveDraft = (value: string) => {
    setCode(value);
    if (draftKey) localStorage.setItem(draftKey, value);
  };

  useEffect(() => {
    return () => {
      runnerRef.current?.stop();
    };
  }, []);

  if (!lab) return null;
  const alreadyPassed = progress.passedLabIds.includes(lab.id);

  const handleRunTests = async () => {
    if (!runnerRef.current) {
      runnerRef.current = new IsolatedPythonRunner();
    }
    setRunning(true);
    setOutput('');
    setFriendlyErr('');
    setTestResults([]);
    setStatusMsg('Loading or running Python in an isolated Web Worker…');

    try {
      const res = await runnerRef.current.run(code, lab.publicTests, 15000);
      setOutput(res.stdout || '(No stdout printed)');
      setTestResults(res.testResults);

      if (!res.ok) {
        setFriendlyErr(formatBeginnerPythonError(res.error ?? 'Execution failed.'));
        setStatusMsg(
          res.timedOut
            ? 'Python stopped after reaching its load or execution time limit.'
            : 'Execution error — check explanation below.'
        );
        return;
      }

      const passedCount = res.testResults.filter((r) => r.passed).length;
      if (passedCount === res.testResults.length) {
        const submitRes = await submitLab(lab.id, lessonId, code, passedCount, res.testResults.length);
        setStatusMsg(
          submitRes.xpAwarded > 0
            ? `All ${passedCount} tests passed! +${submitRes.xpAwarded} XP recorded (Formative Practice).`
            : `All ${passedCount} tests passed! ${previewEnabled ? 'Preview result (not saved).' : 'Practice lab saved.'}`
        );
      } else {
        setStatusMsg(`${passedCount}/${res.testResults.length} tests passed. Review failures below.`);
      }
    } catch (error) {
      setStatusMsg('Unable to save the lab result.');
      setFriendlyErr(error instanceof Error ? error.message : 'Try running the tests again.');
    } finally {
      setRunning(false);
    }
  };

  const handleStop = () => {
    runnerRef.current?.stop();
    setRunning(false);
    setStatusMsg('Execution stopped safely by learner.');
  };

  return (
    <Card interaction="spotlight" reveal className="p-6 space-y-4 border-violet-500/30">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <Terminal className="h-4 w-4 text-violet-500" />
            <h3 className="text-base font-bold text-ink-primary">{lab.title}</h3>
            <Badge variant="cyan">{lab.difficulty.toUpperCase()}</Badge>
            <Badge variant="violet">Coding Challenge</Badge>
          </div>
          <p className="text-xs leading-relaxed text-ink-secondary">{lab.prompt}</p>
        </div>

        <div className="flex items-center gap-2">
          {!previewEnabled && activityXP(lab.id) > 0 && <Badge variant="violet">{activityXP(lab.id)} XP available</Badge>}
          {alreadyPassed && (
            <Badge variant="emerald">
              <CheckCircle2 className="h-3 w-3" />
              Passed
            </Badge>
          )}
        </div>
      </div>

      {/* Beginner Starter-Code Guide */}
      <div className="rounded-xl border border-line bg-surface-subtle p-3.5 space-y-1.5 text-xs">
        <div className="font-bold text-ink-primary">Starter Code Guide (No Python Prerequisite Needed):</div>
        <ul className="list-disc pl-5 space-y-1 text-ink-secondary">
          {lab.starterCodeGuide.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ul>
      </div>

      <div className="grid gap-4 lg:grid-cols-12 items-start">
        <div className="space-y-3 lg:col-span-7">
          <div className="studio-editor-frame overflow-hidden rounded-xl border border-line bg-[#1e1e1e]">
            <div className="studio-editor-tab"><Terminal size={13} aria-hidden="true" /> main.py</div>
            <Suspense
              fallback={
                <textarea
                  value={code}
                  onChange={(e) => saveDraft(e.target.value)}
                  rows={12}
                  className="w-full bg-[#0b1020] p-4 font-mono text-xs text-slate-100 focus:outline-none"
                />
              }
            >
              <MonacoEditor
                height="290px"
                defaultLanguage="python"
                theme="vs-dark"
                value={code}
                onChange={(val) => saveDraft(val ?? '')}
                options={{
                  minimap: { enabled: false },
                  fontSize: 13,
                  scrollBeyondLastLine: false,
                  automaticLayout: true,
                }}
              />
            </Suspense>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-2">
              <Button size="sm" onClick={handleRunTests} disabled={running}>
                <Play className="h-3.5 w-3.5" />
                {running ? 'Running Challenge...' : 'Run Challenge Checks'}
              </Button>
              {running && (
                <Button size="sm" variant="secondary" onClick={handleStop}>
                  <Square className="h-3.5 w-3.5 text-rose-500" />
                  Stop Execution
                </Button>
              )}
              <Button
                size="sm"
                variant="secondary"
                onClick={() => {
                  setCode(lab.starterCode);
                  if (draftKey) localStorage.removeItem(draftKey);
                  setTestResults([]);
                  setOutput('');
                  setStatusMsg('');
                  setFriendlyErr('');
                }}
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset Draft
              </Button>
              <Button
                size="sm"
                variant="ghost"
                disabled={hintsShown >= lab.hints.length}
                onClick={() => setHintsShown((h) => Math.min(lab.hints.length, h + 1))}
              >
                <HelpCircle className="h-3.5 w-3.5" />
                Hint ({hintsShown}/{lab.hints.length})
              </Button>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-[11px] text-ink-muted">{previewEnabled ? 'Draft is not saved' : 'Draft auto-saved'}</span>
              {lab.referenceSolution && <Button size="sm" variant="ghost" onClick={() => saveDraft(lab.referenceSolution)}>
                <Sparkles className="h-3.5 w-3.5" />
                Reference Solution
              </Button>}
            </div>
          </div>
        </div>

        <div className="space-y-3 lg:col-span-5">
          <div className="rounded-xl border border-line bg-surface-base p-3.5">
            <div className="text-[11px] font-bold uppercase tracking-wider text-ink-muted">
              Expected Output
            </div>
            <pre className="mt-1.5 font-mono text-xs text-ink-secondary whitespace-pre-wrap">
              {lab.expectedOutput}
            </pre>
          </div>
          <div className="rounded-xl border border-line bg-surface-base p-3.5">
            <div className="text-[11px] font-bold uppercase tracking-wider text-ink-muted">
              Actual Output (Web Worker Stdout)
            </div>
            <pre className="mt-1.5 max-h-40 overflow-y-auto font-mono text-xs text-ink-primary whitespace-pre-wrap">
              {output || 'Click "Run Challenge Checks" to execute safely in your browser.'}
            </pre>
          </div>
          {testResults.length > 0 && (
            <div className="space-y-2">
              <div className="flex items-center justify-between text-[11px] font-bold text-ink-secondary">
                <span>Mission Checks</span>
                <span>
                  {testResults.filter((t) => t.passed).length}/{testResults.length} passed
                </span>
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-surface-subtle">
                <div
                  className="h-full bg-emerald-500 transition-all duration-300"
                  style={{
                    width: `${Math.round(
                      (testResults.filter((t) => t.passed).length / testResults.length) * 100
                    )}%`,
                  }}
                />
              </div>
              <div className="space-y-1.5 max-h-40 overflow-y-auto pr-1">
                {testResults.map((t) => (
                  <div
                    key={t.name}
                    className={`rounded-xl border px-3.5 py-2 text-xs ${
                      t.passed
                        ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-800 dark:text-emerald-200'
                        : 'border-rose-500/30 bg-rose-500/10 text-rose-800 dark:text-rose-200'
                    }`}
                  >
                    <span className="font-bold">{t.passed ? 'PASS' : 'FAIL'}:</span> {t.name}
                    {t.error && <div className="mt-1 font-mono text-[11px] opacity-90">{t.error}</div>}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {hintsShown > 0 && (
        <div className="space-y-1.5 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3.5 text-xs">
          {lab.hints.slice(0, hintsShown).map((hint, idx) => (
            <div key={idx} className="text-ink-primary">
              <span className="font-bold text-amber-700 dark:text-amber-300">
                Hint {idx + 1}:
              </span>{' '}
              {hint}
            </div>
          ))}
        </div>
      )}

      {friendlyErr && (
        <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 p-3.5 text-xs text-rose-800 dark:text-rose-200">
          <strong>Beginner Debugger Tip:</strong> {friendlyErr}
        </div>
      )}

      {statusMsg && (
        <div className="rounded-xl border border-line bg-surface-subtle px-4 py-2.5 text-xs font-semibold text-ink-primary">
          {statusMsg}
        </div>
      )}
    </Card>
  );
}
