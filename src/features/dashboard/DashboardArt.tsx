import { useId } from 'react';

/** A small, resolution-independent illustration; no textures or runtime 3D required. */
export function DashboardArt({ kind }: { kind: 'robot' | 'shield' | 'mission' | 'lab' | 'brain' }) {
  const id = useId();
  const palette = {
    robot: ['#f8fcff', '#94b9ff', '#4042a3'],
    shield: ['#fff1aa', '#eeaa49', '#923d28'],
    mission: ['#e9daff', '#a785f4', '#5734a6'],
    lab: ['#d7f6ff', '#5ec8ee', '#2364a6'],
    brain: ['#d8ffe6', '#61d8b0', '#137e76'],
  }[kind];
  const metal = `url(#${id}-metal)`;
  const face = `url(#${id}-face)`;
  return (
    <svg className={`command-art command-art-${kind}`} viewBox="0 0 240 200" aria-hidden="true">
      <defs>
        <linearGradient id={`${id}-metal`} x2=".82" y2="1" gradientUnits="objectBoundingBox">
          <stop stopColor={kind === 'robot' ? 'var(--robot-highlight, #f8fcff)' : palette[0]} />
          <stop offset=".5" stopColor={kind === 'robot' ? 'var(--robot-metal, #94b9ff)' : palette[1]} />
          <stop offset="1" stopColor={kind === 'robot' ? 'var(--robot-shadow, #4042a3)' : palette[2]} />
        </linearGradient>
        <linearGradient id={`${id}-face`} x2=".65" y2="1" gradientUnits="objectBoundingBox">
          <stop stopColor="#353770" /><stop offset=".72" stopColor="#151735" /><stop offset="1" stopColor="#28215b" />
        </linearGradient>
      </defs>
      <ellipse cx="120" cy="179" rx="76" ry="10" fill={palette[2]} opacity=".16" />
      {kind === 'robot' ? <>
        <path d="M37 59h20m-10-10v20M196 92h22m-11-11v22M172 25h12m-6-6v12" stroke="#c9f5ff" strokeWidth="2.5" strokeLinecap="round" />
        <g className="command-robot-float" transform="rotate(-10 120 100)">
          <rect x="73" y="105" width="95" height="62" rx="29" fill={metal} />
          <path d="M83 121Q48 120 56 144M162 120q36-2 27 20" stroke={metal} strokeWidth="19" strokeLinecap="round" />
          <rect x="100" y="131" width="41" height="17" rx="8.5" fill={face} />
          <path d="m107 139 5 0 4-4 5 8 5-4h8" stroke="#a0f9ff" strokeWidth="2" fill="none" />
          <path d="M120 55V27" stroke={metal} strokeWidth="9" strokeLinecap="round" />
          <circle cx="120" cy="24" r="9" fill={metal} />
          <rect x="45" y="65" width="150" height="45" rx="22" fill={metal} />
          <rect x="53" y="44" width="134" height="83" rx="38" fill={metal} stroke="#eff7ff" strokeWidth="2" />
          <rect x="65" y="56" width="110" height="59" rx="27" fill={face} stroke="#b6c7ff" strokeWidth="2" />
          <path className="command-robot-eyes" d="M88 83q9-13 18 0m27 0q9-13 18 0" fill="none" stroke="#b0fcff" strokeWidth="5" strokeLinecap="round" />
          <path d="M108 95q12 12 24 0" fill="none" stroke="#b0fcff" strokeWidth="5" strokeLinecap="round" />
          <path d="M81 52h51" stroke="white" strokeOpacity=".65" strokeWidth="3" strokeLinecap="round" />
        </g>
      </> : kind === 'shield' ? <g transform="rotate(10 120 100)">
        <path d="M122 20 190 47v53c0 37-27 65-70 83-41-20-65-47-65-83V47Z" fill={palette[2]} />
        <path d="M115 17 180 44v50c0 34-23 61-65 81-41-20-65-47-65-81V44Z" fill={metal} stroke="#ffe9ac" strokeWidth="4" />
        <path d="m115 39 46 19v34c0 27-16 46-46 63-30-17-47-36-47-63V58Z" fill={face} stroke="#f7c76d" strokeWidth="3" />
        <path d="m124 65-30 34h19l-6 26 30-37h-19Z" fill={metal} />
      </g> : kind === 'mission' ? <g transform="rotate(13 120 100)">
        <path d="M94 110q-37 0-36 45l43-16m44-29q37 0 36 45l-43-16" fill={palette[2]} />
        <path d="M120 13C77 46 75 89 97 144h46c22-55 20-98-23-131Z" fill={metal} stroke="#f8edff" strokeWidth="4" />
        <circle cx="120" cy="77" r="21" fill={face} stroke="#e4ccff" strokeWidth="5" />
        <path d="M105 151h30l-15 32Z" fill="#f6b178" />
      </g> : kind === 'lab' ? <g transform="rotate(-10 120 100)">
        <rect x="47" y="35" width="146" height="104" rx="14" fill={metal} stroke="#c6f4ff" strokeWidth="3" />
        <rect x="58" y="46" width="124" height="81" rx="8" fill={face} />
        <path d="m102 70-18 15 18 15m36-30 18 15-18 15m-12-36-12 43" stroke="#8ff6ff" strokeWidth="5" fill="none" strokeLinecap="round" />
        <path d="M47 136h146l30 24-10 10H27l-10-10Z" fill={metal} stroke="#d9f7ff" strokeWidth="3" />
      </g> : <g transform="rotate(-10 120 100)">
        <path d="M120 47C102 15 59 34 58 63c-27 6-33 30-22 48-9 25 12 46 33 43 16 22 40 16 51-1 12 17 36 23 52 1 21 3 42-18 33-43 11-18 5-42-22-48-1-29-44-48-63-16Z" fill={metal} stroke="#e5fff5" strokeWidth="4" />
        <path d="M120 49v100m-61-79 30 15 1 34m93-49-30 15-1 34M37 111l25 5m143-5-25 5" stroke="#14685f" strokeWidth="4" fill="none" />
        {[ [59,70], [90,119], [183,70], [152,119], [62,116], [180,116] ].map(([x,y]) =>
          <circle key={x} cx={x} cy={y} r="6" fill="#e8fff7" stroke="#14685f" strokeWidth="3" />)}
      </g>}
    </svg>
  );
}
