import { useEffect, useRef, type PointerEvent, type ReactNode } from 'react';

const pointerQuery = '(any-hover: hover) and (any-pointer: fine) and (prefers-reduced-motion: no-preference)';

export function usePointerMotion(enabled: boolean) {
  const pending = useRef<number | undefined>();
  const surface = useRef<HTMLElement>();
  const pointer = useRef<MediaQueryList>();
  const position = useRef({ x: 0, y: 0 });

  function reset() {
    if (pending.current !== undefined) cancelAnimationFrame(pending.current);
    pending.current = undefined;
    surface.current?.removeAttribute('data-pointer-active');
    surface.current = undefined;
  }

  useEffect(() => {
    if (!enabled || !window.matchMedia) return;
    const media = window.matchMedia(pointerQuery);
    pointer.current = media;
    media.addEventListener('change', reset);
    return () => {
      media.removeEventListener('change', reset);
      pointer.current = undefined;
      reset();
    };
  }, [enabled]);

  function onPointerMove(event: PointerEvent<HTMLElement>) {
    if (!pointer.current?.matches || event.pointerType === 'touch') return;
    const element = event.currentTarget;
    // Keep nested interactive surfaces independent.
    if ((event.target as Element).closest('[data-motion-surface]') !== element) {
      reset();
      return;
    }
    surface.current = element;
    position.current.x = event.clientX;
    position.current.y = event.clientY;
    if (pending.current !== undefined) return;
    const mode = element.dataset.motionSurface;
    const magnetic = mode === 'magnet' || mode === 'landing-hero' || mode === 'journey-photo' || mode === 'phase-stage';
    pending.current = requestAnimationFrame(() => {
      pending.current = undefined;
      const { left, top, width, height } = element.getBoundingClientRect();
      if (!width || !height) return;
      const x = Math.min(1, Math.max(0, (position.current.x - left) / width));
      const y = Math.min(1, Math.max(0, (position.current.y - top) / height));
      if (magnetic) {
        element.style.setProperty('--magnet-x', `${(x - 0.5) * 10}px`);
        element.style.setProperty('--magnet-y', `${(y - 0.5) * 6}px`);
      }
      if (mode !== 'magnet') {
        element.style.setProperty('--spot-x', `${100 * x}%`);
        element.style.setProperty('--spot-y', `${100 * y}%`);
        if (mode === 'tilt') {
          element.style.setProperty('--tilt-x', `${(0.5 - y) * 8}deg`);
          element.style.setProperty('--tilt-y', `${(x - 0.5) * 8}deg`);
        }
      }
      element.setAttribute('data-pointer-active', '');
    });
  }

  return enabled ? { onPointerMove, onPointerLeave: reset, onPointerCancel: reset } : {};
}

let revealObserver: IntersectionObserver | undefined;

export function useScrollReveal(enabled: boolean) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const element = ref.current;
    if (!enabled || !element || typeof IntersectionObserver === 'undefined'
      || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    revealObserver ??= new IntersectionObserver((entries, observer) => {
      for (const { target, isIntersecting } of entries) {
        if (!isIntersecting) continue;
        target.classList.add('premium-revealed');
        observer.unobserve(target);
      }
    }, { threshold: 0.08 });
    const observer = revealObserver;
    observer.observe(element);
    return () => observer.unobserve(element);
  }, [enabled]);
  return ref;
}

export function BentoPanel({ open, id, children }: { open: boolean; id: string; children: ReactNode }) {
  const panel = useRef<HTMLDivElement>(null);
  useEffect(() => {
    panel.current?.toggleAttribute('inert', !open);
  }, [open]);
  return (
    <div ref={panel} id={id} aria-hidden={!open} data-open={open} className="premium-bento">
      <div className="premium-bento-clip">{children}</div>
    </div>
  );
}
