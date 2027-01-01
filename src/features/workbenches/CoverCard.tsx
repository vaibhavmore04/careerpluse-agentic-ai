import { ArrowRight, type LucideIcon } from 'lucide-react';
import { usePointerMotion } from '@/components/ui/PremiumMotion';

interface CoverCardProps {
  variant?: 'arena';
  image: string;
  title: string;
  description: string;
  icon: LucideIcon;
  expanded: boolean;
  controls: string;
  action: string;
  onOpen: (button: HTMLButtonElement) => void;
}

export function CoverCard({ variant, image, title, description, icon: Icon, expanded, controls, action, onOpen }: CoverCardProps) {
  const pointer = usePointerMotion(true);
  return (
    <button {...pointer} data-motion-surface="tilt" className="lab-launch" data-style={variant} type="button"
      aria-expanded={expanded} aria-controls={expanded ? controls : undefined} onClick={event => onOpen(event.currentTarget)}>
      <img src={image} alt="" width={960} height={540} loading={variant === 'arena' ? 'lazy' : undefined} decoding="async" />
      <span className="lab-launch-copy">
        <Icon size={21} aria-hidden="true" />
        <strong>{title}</strong>
        <span>{description}</span>
        <span className="lab-launch-action">{action} <ArrowRight size={16} aria-hidden="true" /></span>
      </span>
    </button>
  );
}
