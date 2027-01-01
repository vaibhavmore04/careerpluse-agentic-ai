import { useId, useRef, useState } from 'react';
import { Award, Eye } from 'lucide-react';
import { CERTIFICATION, type CourseCertificate } from '@content/modules/certification';
import { Button } from '@/components/ui/Primitives';
import { certificateQr } from '@/lib/certificateQr';
import './certification.css';

export function CertificateStats({ record = CERTIFICATION }: { record?: Pick<CourseCertificate, 'modulesCompleted' | 'lessonsCompleted' | 'labsCompleted' | 'bossBattlesPassed' | 'xpEarned'> }) {
  const stats = [
    ['Modules', record.modulesCompleted], ['Lessons', record.lessonsCompleted],
    ['Practical labs', record.labsCompleted], ['Boss Battles', record.bossBattlesPassed], ['XP', record.xpEarned],
  ] as const;
  return <dl className="credential-stats">
    {stats.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value.toLocaleString('en-US')}</dd></div>)}
  </dl>;
}

function CertificatePaper({ record, portrait = false, detailsId, expanded }: {
  record?: CourseCertificate;
  portrait?: boolean;
  detailsId?: string;
  expanded: boolean;
}) {
  const sampleUrl = portrait ? new URL('/#graduation-title', window.location.origin).href : undefined;
  const url = record?.status === 'valid' ? record.verificationUrl : sampleUrl;
  const qr = url && expanded ? certificateQr(url) : undefined;
  const QrContainer = portrait ? 'span' : 'a';
  return (
    <figure className={portrait ? 'credential-paper credential-portrait' : 'credential-paper'}>
      <img src={CERTIFICATION.logo} width={653} height={419} alt={CERTIFICATION.brand} loading="lazy" />
      <figcaption>
        <p className="text-xs font-semibold">{CERTIFICATION.issuer}</p>
        <h3 className="credential-title">Certificate of Completion</h3>
        {record?.issuerMode === 'emulator' && <strong className="credential-sample">EMULATOR TEST CREDENTIAL</strong>}
        {!record && <strong className="credential-sample">SAMPLE &mdash; NOT A CREDENTIAL</strong>}
        {portrait && <p className="mt-4 text-xs">Presented to</p>}
        <p className="credential-name">{record?.studentName ?? 'Alex Morgan'}</p>
        <p className="text-sm font-semibold">{CERTIFICATION.courseTitle}</p>
        <span className="credential-seal"><Award size={17} aria-hidden="true" /> AI Master</span>
      </figcaption>
      <div id={detailsId} hidden={!expanded} className="credential-preview-details">
        <CertificateStats record={record} />
        {portrait && <div className="credential-signatures">
          <span>Authorized Signature</span><span>Program Director</span>
        </div>}
        {record || portrait ? (
          <div className="credential-paper-footer">
            <div className="min-w-0 text-xs">
              {portrait && <p>Sample issue date: <time dateTime="2026-01-01">January 1, 2026</time></p>}
              <p className="break-all font-semibold">{record?.certId ?? 'SAMPLE-CERT-001'}</p>
            </div>
            {qr && url && (
              <QrContainer href={portrait ? undefined : url} className="credential-qr" aria-label={portrait ? 'Sample QR opens the landing section, not verification' : 'Open certificate verification'}>
                <svg role="img" aria-label={portrait ? 'Sample QR code' : 'Certificate verification QR code'} viewBox={`0 0 ${qr.size} ${qr.size}`} width="108" height="108" shapeRendering="crispEdges">
                  <rect width={qr.size} height={qr.size} fill="#fff" />
                  <path fill="#000" d={qr.runs.map(({ x, y, width }) => `M${x} ${y}h${width}v1h-${width}z`).join('')} />
                </svg>
                {portrait && <small>Sample QR · not for verification</small>}
              </QrContainer>
            )}
          </div>
        ) : <p className="text-xs">Illustrative only. No certificate ID, signature, or verification QR is issued for this sample.</p>}
      </div>
    </figure>
  );
}

export function CertificatePreview({ record }: { record?: CourseCertificate }) {
  const [expanded, setExpanded] = useState(false);
  const detailsId = useId();
  return (
    <div className="credential-preview">
      <CertificatePaper record={record} detailsId={detailsId} expanded={expanded} />
      <Button variant="secondary" size="sm" aria-expanded={expanded} aria-controls={detailsId} onClick={() => setExpanded(value => !value)}>
        <Eye size={16} aria-hidden="true" />{expanded ? 'Hide certificate details' : record ? 'Preview Certificate' : 'Preview Sample Certificate'}
      </Button>
    </div>
  );
}

export function PortraitCertificateSample() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  function enlarge() {
    dialog.current?.showModal();
    setOpen(true);
  }
  return (
    <div className="graduation-certificate">
      <CertificatePaper portrait expanded />
      <button type="button" className="credential-enlarge" onClick={enlarge} aria-haspopup="dialog" aria-label="Enlarge sample certificate" />
      <dialog ref={dialog} className="credential-dialog" aria-label="Enlarged sample certificate" onClose={() => setOpen(false)}
        onKeyDown={event => {
          if (event.key === 'Escape') dialog.current?.close();
        }}>
        <Button type="button" variant="secondary" size="sm" onClick={() => dialog.current?.close()}>Close preview</Button>
        {open && <CertificatePaper portrait expanded />}
      </dialog>
    </div>
  );
}
