import './cardArtwork.css';

const PHASE_COVERS = ['foundations', 'agents', 'applications', 'production', 'enterprise', 'career'];

export function phaseCover(phase: number) {
  return `/media/phase-${PHASE_COVERS[phase - 1]}.webp`;
}

export function CardArtwork({ src, className }: { src: string; className?: string }) {
  return (
    <span className={className ? `card-artwork ${className}` : 'card-artwork'} aria-hidden="true">
      <img src={src} alt="" loading="lazy" decoding="async" draggable={false} />
    </span>
  );
}
