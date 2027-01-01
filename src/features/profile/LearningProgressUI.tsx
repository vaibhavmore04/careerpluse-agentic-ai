import { AI_MASTER_BADGE, COURSE_MODULE_COUNT, COURSE_XP } from '@content/modules/courseProgress';
import { useEffect, useRef, useState } from 'react';

export function AnimatedCount({ value }: { value: number }) {
  const [shown, setShown] = useState(value);
  const previous = useRef(value);
  useEffect(() => {
    const start = previous.current;
    if (start === value || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      previous.current = value;
      setShown(value);
      return;
    }
    const began = performance.now();
    let frame = requestAnimationFrame(function update(now) {
      const fraction = Math.min(1, (now - began) / 360);
      previous.current = start + (value - start) * (1 - (1 - fraction) ** 2);
      setShown(Math.round(previous.current));
      if (fraction < 1) frame = requestAnimationFrame(update);
    });
    return () => cancelAnimationFrame(frame);
  }, [value]);
  return <span className="tabular-nums"><span className="sr-only">{value}</span><span aria-hidden="true">{shown}</span></span>;
}

export function ProgressBar({ value, max, label }: { value: number; max: number; label: string }) {
  return (
    <div role="progressbar" aria-label={label} aria-valuenow={value} aria-valuemax={max}
      className="h-2 overflow-hidden rounded-full bg-surface-subtle">
      <div className="learning-meter h-full origin-left rounded-full"
        style={{ transform: `scaleX(${max > 0 ? Math.min(1, Math.max(0, value / max)) : 0})` }} />
    </div>
  );
}

export const ACHIEVEMENTS = [
  { id: AI_MASTER_BADGE, title: 'AI Master', description: `Complete all ${COURSE_MODULE_COUNT} modules and earn ${COURSE_XP.toLocaleString('en')} XP.` },
  { id: 'first-lesson-loop', title: 'AI Loop Pioneer', description: 'Finish a lesson, including its lab, knowledge check, and Apply task.' },
  { id: 'phase1-foundations-explorer', title: 'Foundations Master', description: 'Complete Module 01 and pass its final assessment.' },
  { id: 'pyodide-builder', title: 'Browser Python Builder', description: 'Pass three distinct practice labs.' },
  { id: 'prompt-engineer', title: 'Prompt Engineer', description: 'Complete Module 03 and pass its final assessment.' },
  { id: 'llm-mechanics', title: 'LLM Mechanics', description: 'Complete Module 04 and pass its final assessment.' },
  { id: 'multimodal-builder', title: 'Multimodal Builder', description: 'Complete Module 05 and pass its final assessment.' },
  { id: 'python-for-ai', title: 'Python for AI', description: 'Complete Module 02 and pass its final assessment.' },
] as const;
