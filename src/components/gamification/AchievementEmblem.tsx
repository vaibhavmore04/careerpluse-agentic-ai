import { useEffect, useRef } from 'react';
import { useInView } from 'framer-motion';
import { Crown, Cpu, Gem, Infinity, Laptop, Lock, Shield, Zap } from 'lucide-react';

const designs = {
  'ai-master': [Crown, 'crown'],
  'first-lesson-loop': [Infinity, 'loop'],
  'phase1-foundations-explorer': [Shield, 'shield'],
  'pyodide-builder': [Laptop, 'laptop'],
  'prompt-engineer': [Zap, 'bolt'],
  'llm-mechanics': [Cpu, 'chip'],
  'multimodal-builder': [Gem, 'crystal'],
  'python-for-ai': [null, 'python'],
} as const;

const pythonHalf = 'M24 5c-8 0-10 2-10 7v5h12v2H11c-5 0-7 4-7 9s2 8 7 8h4v-6c0-4 3-7 7-7h11c3 0 5-2 5-5v-6c0-5-6-7-14-7Z';
const noObserverRef = { current: null };

export function AchievementEmblem({ id, unlocked, takeCelebration }: {
  id: keyof typeof designs;
  unlocked: boolean;
  takeCelebration?: (id: string) => boolean;
}) {
  const [Icon, design] = designs[id];
  const emblem = useRef<HTMLDivElement>(null);
  const canObserve = typeof IntersectionObserver !== 'undefined';
  const inView = useInView(canObserve ? emblem : noObserverRef, { amount: 0.4 });
  const visible = !canObserve || inView;

  useEffect(() => {
    if (!visible || !unlocked || !takeCelebration) return;
    const frame = requestAnimationFrame(() => {
      if (takeCelebration(id)) emblem.current?.setAttribute('data-celebrate', '');
    });
    return () => cancelAnimationFrame(frame);
  }, [id, unlocked, visible, takeCelebration]);

  return (
    <div ref={emblem} className="achievement-display" data-design={design} data-unlocked={unlocked}
      data-visible={visible} aria-hidden="true"
      onAnimationEnd={(event) => {
        if (event.animationName === 'achievement-burst') event.currentTarget.removeAttribute('data-celebrate');
      }}>
      <div className="achievement-art">
        <div className="achievement-medal">
          {Icon ? <Icon className="achievement-glyph" /> : (
            <svg className="achievement-glyph achievement-python" viewBox="0 0 48 48">
              <path d={pythonHalf} fill="#bdeaff" />
              <path d={pythonHalf} fill="#ffda69" transform="rotate(180 24 24)" />
              <circle cx="21" cy="11" r="2" fill="#173456" />
              <circle cx="27" cy="37" r="2" fill="#65450c" />
            </svg>
          )}
          {design === 'shield' && (
            <svg className="achievement-neural" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="m7 10 5 4 5-5m-5 5v4" />
              <circle cx="7" cy="10" r="1.5" /><circle cx="17" cy="9" r="1.5" /><circle cx="12" cy="14" r="1.5" />
            </svg>
          )}
          {design === 'laptop' && <span className="achievement-terminal">&gt;_</span>}
        </div>
      </div>
      {!unlocked && <span className="achievement-lock"><Lock size={14} /></span>}
    </div>
  );
}
