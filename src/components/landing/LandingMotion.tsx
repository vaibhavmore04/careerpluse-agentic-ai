import { useEffect, useRef } from 'react';
import './landingMotion.css';

export function useLandingMotion() {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!root.current || typeof IntersectionObserver === 'undefined') return;
    const targets = [...root.current.querySelectorAll<HTMLElement>(
      '[data-landing-reveal]:not([data-landing-reveal="cascade"]), [data-landing-reveal="cascade"] > *, [data-landing-live], [data-landing-parallax]',
    )];
    const visibleParallax = new Set<HTMLElement>();
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let frame = 0;

    function queueParallax() {
      if (frame || reducedMotion.matches || !visibleParallax.size) return;
      frame = window.requestAnimationFrame(() => {
        frame = 0;
        const viewport = window.innerHeight;
        const offsets = [...visibleParallax].map(element => {
          const bounds = element.getBoundingClientRect();
          const centered = (viewport / 2 - bounds.top - bounds.height / 2) / (viewport / 2 + bounds.height / 2);
          const depth = element.dataset.landingParallax === 'hero' ? 24 : 10;
          return { element, offset: Math.max(-1, Math.min(1, centered)) * depth };
        });
        offsets.forEach(({ element, offset }) => element.style.setProperty('--landing-parallax-y', offset + 'px'));
      });
    }

    const observer = new IntersectionObserver(entries => {
      for (const { target, isIntersecting, intersectionRatio } of entries) {
        const element = target as HTMLElement;
        if (element.matches('[data-landing-reveal], [data-landing-reveal="cascade"] > *')) {
          // Keep an entrance armed until it fully exits; partial visibility is not a reset.
          if (intersectionRatio >= 0.12) element.setAttribute('data-landing-entered', '');
          else if (!isIntersecting) element.removeAttribute('data-landing-entered');
        }
        if (element.hasAttribute('data-landing-live')) {
          element.toggleAttribute('data-landing-visible', isIntersecting);
        }
        if (element.hasAttribute('data-landing-parallax')) {
          if (isIntersecting) visibleParallax.add(element);
          else visibleParallax.delete(element);
        }
      }
      queueParallax();
    }, { threshold: [0, 0.12] });

    targets.forEach(element => observer.observe(element));
    window.addEventListener('scroll', queueParallax, { passive: true });
    window.addEventListener('resize', queueParallax);
    reducedMotion.addEventListener('change', queueParallax);
    return () => {
      observer.disconnect();
      window.cancelAnimationFrame(frame);
      window.removeEventListener('scroll', queueParallax);
      window.removeEventListener('resize', queueParallax);
      reducedMotion.removeEventListener('change', queueParallax);
    };
  }, []);

  return root;
}

export function LandingAtmosphere({ scene }: { scene: 'hero' | 'neural' | 'glass' }) {
  return (
    <div className={`landing-atmosphere landing-atmosphere--${scene}`} aria-hidden="true">
      <div className="landing-aurora" />
      {scene === 'glass' ? (
        <><span className="landing-glass-object" /><span className="landing-glass-object" /></>
      ) : (
        <svg viewBox="0 0 360 190" className="landing-neural">
          <path d="M17 103 82 64 145 88 211 35 278 55 342 16 M82 64 115 143 145 88 202 135 278 55 323 114 M115 143 57 166 M202 135 246 169 323 114" />
          <circle cx="82" cy="64" r="3" />
          <circle cx="145" cy="88" r="4" />
          <circle cx="211" cy="35" r="2.4" />
          <circle cx="278" cy="55" r="3" />
          <circle cx="115" cy="143" r="3" />
          <circle cx="202" cy="135" r="3.5" />
          <circle cx="323" cy="114" r="2.6" />
        </svg>
      )}
      {scene === 'hero' && <div className="landing-hero-spotlight" />}
    </div>
  );
}
