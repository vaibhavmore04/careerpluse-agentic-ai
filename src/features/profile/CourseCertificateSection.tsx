import { useState } from 'react';
import { Award, Download, Lock, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import { CERTIFICATION } from '@content/modules/certification';
import { getCourseProgress } from '@content/modules/courseProgress';
import { certificateIssuanceAvailable, firebasePracticeMode } from '@/adapters/firebaseAdapter';
import { downloadCourseCertificatePdf } from '@/lib/pdfGenerator';
import { useLearning } from '@/services/learningStore';
import { Badge, Button, Card } from '@/components/ui/Primitives';
import { CertificatePreview } from './CertificatePreview';
import { ProgressBar } from './LearningProgressUI';

export function CourseCertificateSection({ compact = false }: { compact?: boolean }) {
  const { user, progress, previewEnabled, progressReady, issueCertificate, backendMode } = useLearning();
  const { xp, completedModuleIds, courseCompleted } = getCourseProgress(progress);
  const verifiedSession = backendMode === 'firebase_emulator' && Boolean(user) && !firebasePracticeMode && !previewEnabled;
  const canIssue = verifiedSession && certificateIssuanceAvailable && courseCompleted && progressReady;
  const cert = verifiedSession ? progress.certificate : undefined;
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const revoked = cert?.status === 'revoked';
  const status = revoked ? 'Revoked' : cert ? 'Issued' : canIssue ? 'Ready to issue' : courseCompleted && !previewEnabled ? 'Course complete' : 'Locked';
  const Icon = cert && !revoked ? ShieldCheck : canIssue ? Award : Lock;

  async function perform(action: () => Promise<unknown>) {
    if (busy) return;
    setBusy(true);
    setError('');
    try { await action(); } catch (error) {
      setError(error instanceof Error ? error.message : 'Unable to complete the certificate request.');
    } finally { setBusy(false); }
  }

  const indicators = [
    ['Modules completed for certificate', completedModuleIds.length, CERTIFICATION.modulesCompleted],
    ['Finals passed for certificate', completedModuleIds.length, CERTIFICATION.bossBattlesPassed],
    ['XP earned for certificate', xp, CERTIFICATION.xpEarned],
  ] as const;

  return (
    <Card className="credential-panel space-y-4 p-4 sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <Badge variant={revoked ? 'rose' : cert ? 'emerald' : 'amber'}><Icon size={14} aria-hidden="true" />{status}</Badge>
          <h2 className="mt-2 text-lg font-extrabold text-ink-primary">Course Completion Certificate</h2>
          <p className="mt-1 text-sm text-ink-secondary">
            {revoked ? 'This credential is no longer valid.'
              : cert ? `Issued to ${cert.studentName}.`
              : previewEnabled ? 'Preview Mode never issues certificates.'
              : canIssue ? 'Your verified course progress is ready for issuance.'
              : courseCompleted ? 'Official issuance is available only through an approved Firebase account.'
              : 'Complete all required activities, 30 Boss Battles, and earn 1,000 XP.'}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {canIssue && !cert && <Button disabled={busy} onClick={() => perform(issueCertificate)}>{busy ? 'Validating…' : 'Issue Certificate'}</Button>}
          {cert?.status === 'valid' && <Button disabled={busy} onClick={() => perform(() => downloadCourseCertificatePdf(cert))}>
            <Download size={16} aria-hidden="true" />{busy ? 'Preparing…' : 'Download PDF'}
          </Button>}
          <Link className="text-sm font-bold text-ink-primary underline underline-offset-4" to={cert ? `/verify/${cert.certId}` : '/verify'}>Verify a certificate</Link>
        </div>
      </div>
      {!cert && <div className="grid gap-3 sm:grid-cols-3">
        {indicators.map(([label, value, max]) => <div key={label} className="space-y-1">
          <div className="flex justify-between gap-2 text-xs font-semibold text-ink-secondary"><span>{label.split(' for ')[0]}</span><span>{value}/{max}</span></div>
          <ProgressBar value={value} max={max} label={label} />
        </div>)}
      </div>}
      {!revoked && (compact ? (
        <div className="command-certificate-mini"><CertificatePreview record={cert} /></div>
      ) : <CertificatePreview record={cert} />)}
      {error && <p role="alert" className="text-sm text-rose-700 dark:text-rose-300">{error}</p>}
    </Card>
  );
}
