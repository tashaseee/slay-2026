import React from "react";

export function SwordDivider({ className = "" }) {
  return (
    <div className={`sword-divider ${className}`} aria-hidden="true">
      <span className="sd-line sd-line-left" />
      <svg
        className="sd-glyph"
        viewBox="0 0 180 28"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Left blade pointing outward */}
        <path
          d="M78 14 L22 14 L8 14 L18 11 L78 11 Z"
          fill="url(#sdBronze)"
          opacity="0.72"
        />
        <path
          d="M78 14 L22 14 L8 14 L18 17 L78 17 Z"
          fill="url(#sdShadow)"
          opacity="0.65"
        />
        {/* Left guard */}
        <path d="M77 6 L81 14 L77 22 L74 14 Z" fill="#c99567" />
        {/* Right blade pointing outward */}
        <path
          d="M102 14 L158 14 L172 14 L162 11 L102 11 Z"
          fill="url(#sdBronze)"
          opacity="0.72"
        />
        <path
          d="M102 14 L158 14 L172 14 L162 17 L102 17 Z"
          fill="url(#sdShadow)"
          opacity="0.65"
        />
        {/* Right guard */}
        <path d="M103 6 L106 14 L103 22 L99 14 Z" fill="#c99567" />
        {/* Central diamond crest */}
        <path
          d="M90 2 L100 14 L90 26 L80 14 Z"
          fill="#120c08"
          stroke="#e1b184"
          strokeWidth="1.2"
        />
        <path d="M90 7 L95 14 L90 21 L85 14 Z" fill="url(#sdBronze)" />
        <defs>
          <linearGradient id="sdBronze" x1="0" y1="0" x2="180" y2="0">
            <stop offset="0%" stopColor="#6a4328" />
            <stop offset="50%" stopColor="#f0cfa8" />
            <stop offset="100%" stopColor="#6a4328" />
          </linearGradient>
          <linearGradient id="sdShadow" x1="0" y1="0" x2="180" y2="0">
            <stop offset="0%" stopColor="#2e1d12" />
            <stop offset="50%" stopColor="#9c6b42" />
            <stop offset="100%" stopColor="#2e1d12" />
          </linearGradient>
        </defs>
      </svg>
      <span className="sd-line sd-line-right" />
    </div>
  );
}

export function CrossedSwords({ className = "" }) {
  return (
    <svg
      className={className}
      viewBox="0 0 240 240"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="bladeGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#f7dfc2" />
          <stop offset="40%" stopColor="#a9805b" />
          <stop offset="70%" stopColor="#4f3522" />
          <stop offset="100%" stopColor="#e5b88b" />
        </linearGradient>
        <linearGradient id="bladeEdge" x1="0" y1="1" x2="1" y2="0">
          <stop offset="0%" stopColor="#5e3e28" />
          <stop offset="50%" stopColor="#d9aa7d" />
          <stop offset="100%" stopColor="#2b1b11" />
        </linearGradient>
      </defs>

      {/* Sword 1 (bottom-left to top-right) */}
      <g transform="rotate(45 120 120)">
        <path
          d="M120 10 L126 30 L125 162 L115 162 L114 30 Z"
          fill="url(#bladeGrad)"
          stroke="#2b1c12"
          strokeWidth="0.9"
        />
        {/* Fuller groove */}
        <line
          x1="120"
          y1="38"
          x2="120"
          y2="152"
          stroke="#2b190d"
          strokeWidth="1.6"
          opacity="0.7"
        />
        <line
          x1="120"
          y1="14"
          x2="120"
          y2="156"
          stroke="#fae5cc"
          strokeWidth="0.6"
          opacity="0.55"
        />
        {/* Crossguard */}
        <path
          d="M90 162 Q120 156 150 162 L147 169 Q120 166 93 169 Z"
          fill="#c79263"
          stroke="#29180e"
          strokeWidth="1"
        />
        <circle cx="91" cy="165.5" r="3" fill="#e6ba8f" />
        <circle cx="149" cy="165.5" r="3" fill="#e6ba8f" />
        {/* Grip */}
        <rect
          x="115.5"
          y="169"
          width="9"
          height="32"
          rx="1.5"
          fill="#2d1a10"
          stroke="#a8764c"
          strokeWidth="1"
        />
        <path
          d="M115.5 175 L124.5 178 M115.5 182 L124.5 185 M115.5 189 L124.5 192"
          stroke="#a9784f"
          strokeWidth="1"
          opacity="0.85"
        />
        {/* Pommel */}
        <path
          d="M120 201 L127 210 L120 220 L113 210 Z"
          fill="#d9a574"
          stroke="#2b190d"
          strokeWidth="1"
        />
      </g>

      {/* Sword 2 (bottom-right to top-left) */}
      <g transform="rotate(-45 120 120)">
        <path
          d="M120 10 L126 30 L125 162 L115 162 L114 30 Z"
          fill="url(#bladeEdge)"
          stroke="#2b1c12"
          strokeWidth="0.9"
        />
        <line
          x1="120"
          y1="38"
          x2="120"
          y2="152"
          stroke="#1f1209"
          strokeWidth="1.6"
          opacity="0.7"
        />
        <line
          x1="120"
          y1="14"
          x2="120"
          y2="156"
          stroke="#f3d4b1"
          strokeWidth="0.6"
          opacity="0.5"
        />
        {/* Crossguard */}
        <path
          d="M90 162 Q120 156 150 162 L147 169 Q120 166 93 169 Z"
          fill="#b88458"
          stroke="#29180e"
          strokeWidth="1"
        />
        <circle cx="91" cy="165.5" r="3" fill="#e6ba8f" />
        <circle cx="149" cy="165.5" r="3" fill="#e6ba8f" />
        {/* Grip */}
        <rect
          x="115.5"
          y="169"
          width="9"
          height="32"
          rx="1.5"
          fill="#2d1a10"
          stroke="#a8764c"
          strokeWidth="1"
        />
        <path
          d="M115.5 175 L124.5 178 M115.5 182 L124.5 185 M115.5 189 L124.5 192"
          stroke="#a9784f"
          strokeWidth="1"
          opacity="0.85"
        />
        {/* Pommel */}
        <path
          d="M120 201 L127 210 L120 220 L113 210 Z"
          fill="#d9a574"
          stroke="#2b190d"
          strokeWidth="1"
        />
      </g>
    </svg>
  );
}

export function CornerRivets() {
  return (
    <>
      <span className="rivet rivet-tl" aria-hidden="true" />
      <span className="rivet rivet-tr" aria-hidden="true" />
      <span className="rivet rivet-bl" aria-hidden="true" />
      <span className="rivet rivet-br" aria-hidden="true" />
    </>
  );
}
