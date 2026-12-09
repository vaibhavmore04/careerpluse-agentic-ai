import { useEffect, useRef, useState } from 'react';
import { Bot, Code2, Network, Sparkles } from 'lucide-react';
import './aiProcessorHero.css';

const technologies = [
  { label: 'Generative AI', Icon: Sparkles },
  { label: 'Agentic AI', Icon: Bot },
  { label: 'Python', Icon: Code2 },
  { label: 'LLM & RAG', Icon: Network },
];

const connections = [
  'M147 99 H212 L266 154 H319',
  'M493 129 H430 L382 177 H322',
  'M146 299 H207 L259 235 H313',
  'M502 312 H442 L388 247 H326',
];

export function AIProcessorHero() {
  const host = useRef<HTMLDivElement>(null);
  const viewport = useRef<HTMLDivElement>(null);
  const [rendering, setRendering] = useState(false);

  useEffect(() => {
    const container = host.current;
    const surface = viewport.current;
    if (!container || !surface) return;

    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let live = true;
    let revision = 0;
    let dispose: (() => void) | undefined;

    async function sync() {
      const requested = ++revision;
      dispose?.();
      dispose = undefined;
      setRendering(false);
      if (motion.matches) return;
      try {
        const { mountProcessorScene } = await import('./processorScene');
        if (!live || revision !== requested || !container || !surface) return;
        dispose = mountProcessorScene(surface, container, () => {
          if (live && revision === requested) setRendering(false);
        });
        setRendering(Boolean(dispose));
      } catch {
        // The CSS-rendered processor remains visible when WebGL cannot initialize.
      }
    }

    void sync();
    motion.addEventListener('change', sync);
    return () => {
      live = false;
      revision += 1;
      motion.removeEventListener('change', sync);
      dispose?.();
    };
  }, []);

  return (
    <figure ref={host} className="processor-hero" data-rendering={rendering ? 'webgl' : 'static'}
      aria-label="AI processor connected to Generative AI, Agentic AI, Python, and LLM and RAG">
      <div className="processor-atmosphere" aria-hidden="true" />
      <div className="processor-static" aria-hidden="true">
        <div className="processor-static-base" />
        <div className="processor-static-die">AI</div>
      </div>
      <div ref={viewport} className="processor-viewport" aria-hidden="true" />
      <svg viewBox="0 0 640 440" preserveAspectRatio="none" className="processor-traces" aria-hidden="true">
        {connections.map((path) => (
          <g key={path}>
            <path d={path} className="processor-trace" />
            <path d={path} className="processor-trace-pulse" pathLength={100} />
          </g>
        ))}
      </svg>
      {technologies.map(({ label, Icon }, index) => (
        <div key={label} className={`processor-label processor-label-${index + 1}`}>
          <Icon aria-hidden="true" />
          <span>{label}</span>
        </div>
      ))}
    </figure>
  );
}