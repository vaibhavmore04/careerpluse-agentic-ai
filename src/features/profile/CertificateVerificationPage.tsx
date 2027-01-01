import { useEffect, useState } from 'react';
import { doc, getDocFromServer } from 'firebase/firestore';
import { Search, ShieldCheck } from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import { CERTIFICATE_COLLECTION, CERTIFICATE_ID_PATTERN, CourseCertificateSchema, type CourseCertificate } from '@content/modules/certification';
import { firebaseCloudConfigured, getFirebaseBridge } from '@/adapters/firebaseAdapter';
import { Badge, Button, Card } from '@/components/ui/Primitives';
import { CertificateStats } from './CertificatePreview';

type Result = { id: string; record?: CourseCertificate; message?: string };

export function CertificateVerificationPage() {
  const { certificateId } = useParams();
  const navigate = useNavigate();
  const id = certificateId?.toUpperCase() ?? '';
  const [result, setResult] = useState<Result>();
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!id || !CERTIFICATE_ID_PATTERN.test(id)) return;
    if (!firebaseCloudConfigured && import.meta.env.VITE_USE_FIREBASE_EMULATORS !== 'true') {
      setResult({ id, message: 'Verification service is not configured on this site.' });
      return;
    }
    let active = true;
    setResult(undefined);
    async function find() {
      try {
        const snapshot = await getDocFromServer(doc(getFirebaseBridge().firestore, CERTIFICATE_COLLECTION, id));
        const parsed = CourseCertificateSchema.safeParse(snapshot.data());
        if (!active) return;
        if (parsed.success && parsed.data.certId === id) setResult({ id, record: parsed.data });
        else setResult({ id, message: snapshot.exists() ? 'This record could not be verified.' : 'No certificate found for this ID.' });
      } catch {
        if (active) setResult({ id, message: 'Verification service is unavailable. Try again later.' });
      }
    }
    void find();
    return () => { active = false; };
  }, [id, attempt]);

  const current = result?.id === id ? result : undefined;
  const record = current?.record;
  const message = id && !CERTIFICATE_ID_PATTERN.test(id) ? 'Invalid certificate ID format.'
    : current?.message ?? (id && !current ? 'Checking issuer records…' : '');

  return (
    <div className="mx-auto max-w-3xl space-y-5 px-4 py-8 sm:py-14">
      <header className="page-intro">
        <h1 className="text-3xl font-extrabold text-ink-primary">Verify a CareerPluse certificate</h1>
      </header>
      <Card className="credential-panel space-y-4 p-4 sm:p-6">
        <form onSubmit={event => {
          event.preventDefault();
          const value = new FormData(event.currentTarget).get('certificateId')?.toString().trim().toUpperCase();
          if (value === id) setAttempt(current => current + 1);
          else if (value) navigate(`/verify/${encodeURIComponent(value)}`);
        }} className="space-y-2">
          <label htmlFor="verification-id" className="text-sm font-bold">Certificate ID</label>
          <div className="flex flex-wrap gap-2">
            <input key={id} id="verification-id" name="certificateId" defaultValue={id} required maxLength={64}
              placeholder="CP-AIM-…" className="min-w-0 flex-1 rounded-lg border border-line bg-surface-base px-3 py-2 text-sm text-ink-primary" />
            <Button type="submit"><Search size={16} aria-hidden="true" />Verify</Button>
          </div>
        </form>
        {message && <p role="status" className="text-sm text-ink-secondary">{message}</p>}
        {record && <section aria-label="Verification result" className="space-y-3 border-t border-line pt-4">
          <Badge variant={record.status === 'valid' ? 'emerald' : 'rose'}>
            {record.status === 'valid' && <ShieldCheck size={15} aria-hidden="true" />}
            {record.status === 'valid' ? 'Verified certificate' : 'Revoked certificate'}
          </Badge>
          {record.issuerMode === 'emulator' && <p className='text-xs font-bold text-ink-secondary'>Emulator test credential — not an official award.</p>}
          <h2 className="text-2xl font-extrabold text-ink-primary">{record.studentName}</h2>
          <p className="font-semibold text-ink-secondary">{record.courseTitle}</p>
          <CertificateStats record={record} />
          <dl className="grid gap-3 text-sm sm:grid-cols-2">
            <div><dt className="text-ink-secondary">Issue date</dt><dd>{new Date(record.issuedAt).toLocaleDateString(undefined, { dateStyle: 'long', timeZone: 'UTC' })}</dd></div>
            <div><dt className="text-ink-secondary">Certificate ID</dt><dd className="break-all font-mono">{record.certId}</dd></div>
          </dl>
        </section>}
      </Card>
    </div>
  );
}
