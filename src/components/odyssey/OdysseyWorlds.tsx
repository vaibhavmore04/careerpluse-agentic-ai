import type { ReactNode } from 'react';

/**
 * Illustrated futuristic floating world islands (organic silhouettes, no rectangular cards),
 * player explorer avatar, and final mastery tower for the Mission Map AI Odyssey.
 */
export function FloatingWorldBackdrop({ phaseNumber }: { phaseNumber: number }): ReactNode {
  switch (phaseNumber) {
    case 1:
      // Neural Archipelago: violet crystal spires & neural rings
      return (
        <svg viewBox="0 0 320 135" className="w-full h-28 sm:h-32 pointer-events-none select-none" aria-hidden="true">
          <defs>
            <linearGradient id="ody-w1" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#8b5cf6" stopOpacity="0.92" />
              <stop offset="100%" stopColor="#4338ca" stopOpacity="0.96" />
            </linearGradient>
          </defs>
          <ellipse cx="160" cy="84" rx="134" ry="26" fill="#a78bfa" fillOpacity="0.25" />
          <path d="M28 84 Q160 58 292 84 L244 122 Q160 134 76 122 Z" fill="url(#ody-w1)" />
          <ellipse cx="160" cy="82" rx="126" ry="20" fill="#c4b5fd" fillOpacity="0.28" />
          {/* Neural spires */}
          <polygon points="88,74 100,34 112,74" fill="#ddd6fe" fillOpacity="0.88" />
          <polygon points="208,74 222,28 236,74" fill="#ddd6fe" fillOpacity="0.88" />
          <circle cx="160" cy="36" r="14" fill="#ede9fe" stroke="#7c3aed" strokeWidth="2.5" />
          <path d="M100 34 L160 36 L222 28" stroke="#c4b5fd" strokeWidth="2" strokeDasharray="4 3" fill="none" />
          <circle cx="100" cy="34" r="4" fill="#a78bfa" />
          <circle cx="222" cy="28" r="4" fill="#a78bfa" />
        </svg>
      );
    case 2:
      // Agentic Skyport: orbital docks & hovering agent pods
      return (
        <svg viewBox="0 0 320 135" className="w-full h-28 sm:h-32 pointer-events-none select-none" aria-hidden="true">
          <defs>
            <linearGradient id="ody-w2" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.92" />
              <stop offset="100%" stopColor="#1d4ed8" stopOpacity="0.96" />
            </linearGradient>
          </defs>
          <ellipse cx="160" cy="84" rx="134" ry="26" fill="#60a5fa" fillOpacity="0.25" />
          <path d="M30 84 Q160 58 290 84 L242 122 Q160 134 78 122 Z" fill="url(#ody-w2)" />
          <ellipse cx="160" cy="82" rx="124" ry="20" fill="#93c5fd" fillOpacity="0.26" />
          {/* Skyport towers & orbital ring */}
          <ellipse cx="160" cy="48" rx="58" ry="12" fill="none" stroke="#93c5fd" strokeWidth="2" strokeDasharray="5 4" />
          <rect x="142" y="28" width="36" height="38" rx="9" fill="#dbeafe" stroke="#2563eb" strokeWidth="2.2" />
          <circle cx="153" cy="44" r="3" fill="#1d4ed8" />
          <circle cx="167" cy="44" r="3" fill="#1d4ed8" />
          <path d="M153 53 H167" stroke="#1d4ed8" strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="96" cy="48" r="7" fill="#bfdbfe" stroke="#2563eb" strokeWidth="2" />
          <circle cx="224" cy="48" r="7" fill="#bfdbfe" stroke="#2563eb" strokeWidth="2" />
        </svg>
      );
    case 3:
      // Vector Valley: cyan retrieval prisms & knowledge bridges
      return (
        <svg viewBox="0 0 320 135" className="w-full h-28 sm:h-32 pointer-events-none select-none" aria-hidden="true">
          <defs>
            <linearGradient id="ody-w3" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#06b6d4" stopOpacity="0.92" />
              <stop offset="100%" stopColor="#0e7490" stopOpacity="0.96" />
            </linearGradient>
          </defs>
          <ellipse cx="160" cy="84" rx="134" ry="26" fill="#22d3ee" fillOpacity="0.24" />
          <path d="M28 84 Q160 58 292 84 L244 122 Q160 134 76 122 Z" fill="url(#ody-w3)" />
          <ellipse cx="160" cy="82" rx="126" ry="20" fill="#a5f3fc" fillOpacity="0.26" />
          {/* Retrieval crystals */}
          <polygon points="160,16 180,46 160,72 140,46" fill="#cffafe" stroke="#0891b2" strokeWidth="2.2" />
          <polygon points="96,34 110,54 96,72 82,54" fill="#a5f3fc" stroke="#0e7490" strokeWidth="2" />
          <polygon points="224,34 238,54 224,72 210,54" fill="#a5f3fc" stroke="#0e7490" strokeWidth="2" />
        </svg>
      );
    case 4:
      // Cloud Foundry: emerald shield citadel & satellite array
      return (
        <svg viewBox="0 0 320 135" className="w-full h-28 sm:h-32 pointer-events-none select-none" aria-hidden="true">
          <defs>
            <linearGradient id="ody-w4" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#10b981" stopOpacity="0.92" />
              <stop offset="100%" stopColor="#047857" stopOpacity="0.96" />
            </linearGradient>
          </defs>
          <ellipse cx="160" cy="84" rx="134" ry="26" fill="#34d399" fillOpacity="0.24" />
          <path d="M28 84 Q160 58 292 84 L244 122 Q160 134 76 122 Z" fill="url(#ody-w4)" />
          <ellipse cx="160" cy="82" rx="126" ry="20" fill="#a7f3d0" fillOpacity="0.26" />
          {/* Shield dome */}
          <path d="M160 18 L188 30 V50 C188 64 176 72 160 76 C144 72 132 64 132 50 V30 Z" fill="#d1fae5" stroke="#059669" strokeWidth="2.4" />
          <path d="M148 48 L156 56 L173 39" fill="none" stroke="#047857" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          <rect x="78" y="48" width="22" height="22" rx="5" fill="#a7f3d0" stroke="#059669" strokeWidth="2" />
          <rect x="220" y="48" width="22" height="22" rx="5" fill="#a7f3d0" stroke="#059669" strokeWidth="2" />
        </svg>
      );
    case 5:
      // Enterprise Nexus: amber/gold knowledge citadel
      return (
        <svg viewBox="0 0 320 135" className="w-full h-28 sm:h-32 pointer-events-none select-none" aria-hidden="true">
          <defs>
            <linearGradient id="ody-w5" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#f59e0b" stopOpacity="0.92" />
              <stop offset="100%" stopColor="#b45309" stopOpacity="0.96" />
            </linearGradient>
          </defs>
          <ellipse cx="160" cy="84" rx="134" ry="26" fill="#fbbf24" fillOpacity="0.24" />
          <path d="M28 84 Q160 58 292 84 L244 122 Q160 134 76 122 Z" fill="url(#ody-w5)" />
          <ellipse cx="160" cy="82" rx="126" ry="20" fill="#fde68a" fillOpacity="0.28" />
          <polygon points="160,18 190,42 178,72 142,72 130,42" fill="#fef3c7" stroke="#d97706" strokeWidth="2.2" />
          <circle cx="160" cy="46" r="8" fill="#f59e0b" />
          <circle cx="94" cy="46" r="6" fill="#fde68a" stroke="#b45309" strokeWidth="2" />
          <circle cx="226" cy="46" r="6" fill="#fde68a" stroke="#b45309" strokeWidth="2" />
          <path d="M100 46 H130 M190 46 H220" stroke="#fde68a" strokeWidth="2" strokeDasharray="4 3" />
        </svg>
      );
    default:
      // Mastery Summit: rose/crimson celestial launch peak
      return (
        <svg viewBox="0 0 320 135" className="w-full h-28 sm:h-32 pointer-events-none select-none" aria-hidden="true">
          <defs>
            <linearGradient id="ody-w6" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#f43f5e" stopOpacity="0.92" />
              <stop offset="100%" stopColor="#be123c" stopOpacity="0.96" />
            </linearGradient>
          </defs>
          <ellipse cx="160" cy="84" rx="134" ry="26" fill="#fb7185" fillOpacity="0.25" />
          <path d="M28 84 Q160 58 292 84 L244 122 Q160 134 76 122 Z" fill="url(#ody-w6)" />
          <ellipse cx="160" cy="82" rx="126" ry="20" fill="#fecdd3" fillOpacity="0.28" />
          <polygon points="160,14 196,74 124,74" fill="#ffe4e6" stroke="#e11d48" strokeWidth="2.2" />
          <circle cx="160" cy="14" r="6" fill="#fbbf24" stroke="#e11d48" strokeWidth="1.5" />
        </svg>
      );
  }
}

export function PlayerAvatarArt(): ReactNode {
  return (
    <svg viewBox="0 0 36 36" className="h-7 w-7 drop-shadow-md" aria-hidden="true">
      <circle cx="18" cy="18" r="15" fill="#2563eb" stroke="#ffffff" strokeWidth="2.2" />
      <rect x="10" y="12" width="16" height="12" rx="4" fill="#e0f2fe" />
      <circle cx="14.5" cy="17.5" r="1.8" fill="#1e3a8a" />
      <circle cx="21.5" cy="17.5" r="1.8" fill="#1e3a8a" />
      <line x1="18" y1="6" x2="18" y2="11" stroke="#fbbf24" strokeWidth="2" strokeLinecap="round" />
      <circle cx="18" cy="5" r="2" fill="#fbbf24" />
    </svg>
  );
}

export function MasteryTowerArt({ complete }: { complete: boolean }): ReactNode {
  return (
    <svg viewBox="0 0 80 88" className="h-16 w-14 shrink-0" aria-hidden="true">
      <ellipse cx="40" cy="78" rx="30" ry="7" fill={complete ? '#10b981' : '#f59e0b'} fillOpacity="0.3" />
      <polygon
        points="26,76 33,26 47,26 54,76"
        fill={complete ? '#d1fae5' : '#fef3c7'}
        stroke={complete ? '#059669' : '#d97706'}
        strokeWidth="2.2"
      />
      <rect x="34" y="42" width="12" height="16" rx="3" fill={complete ? '#10b981' : '#f59e0b'} fillOpacity="0.7" />
      <polygon
        points="40,6 49,26 31,26"
        fill={complete ? '#34d399' : '#fbbf24'}
        stroke={complete ? '#047857' : '#b45309'}
        strokeWidth="2"
      />
      <circle cx="40" cy="6" r="4" fill="#ffffff" stroke={complete ? '#059669' : '#d97706'} strokeWidth="2" />
    </svg>
  );
}
