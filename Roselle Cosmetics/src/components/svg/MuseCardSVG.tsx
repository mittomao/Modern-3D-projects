import { useId } from 'react';
import type { LipShade } from '../../data/shades';

export interface MuseCardSVGProps {
  shade: LipShade;
  className?: string;
}

export function MuseCardSVG({ shade, className = '' }: MuseCardSVGProps) {
  const uid = useId().replace(/:/g, '');
  const bgGradId = `${uid}-bg`;
  const haloGradId = `${uid}-halo`;

  return (
    <svg
      viewBox="0 0 280 360"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`select-none ${className}`}
      role="img"
      aria-label={`Editorial illustration for ${shade.museName}`}
    >
      <defs>
        <linearGradient id={bgGradId} x1="0" y1="0" x2="0.4" y2="1">
          <stop offset="0%" stopColor="#4A0B18" />
          <stop offset="55%" stopColor="#26050B" />
          <stop offset="100%" stopColor="#140205" />
        </linearGradient>
        <radialGradient id={haloGradId} cx="50%" cy="38%" r="48%">
          <stop offset="0%" stopColor={shade.highlightHex} stopOpacity="0.34" />
          <stop offset="100%" stopColor={shade.hex} stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Card Canvas */}
      <rect x="0" y="0" width="280" height="360" rx="18" fill={`url(#${bgGradId})`} />
      <rect x="0" y="0" width="280" height="360" rx="18" fill={`url(#${haloGradId})`} />

      {/* Editorial Arch Frame */}
      <path
        d="M 28 332 L 28 124 C 28 62, 78 24, 140 24 C 202 24, 252 62, 252 124 L 252 332 Z"
        stroke="#E8CFA0"
        strokeOpacity="0.28"
        strokeWidth="1"
      />

      {/* Minimalist Couture Portrait Line Art */}
      <g stroke="#FBF6F0" strokeOpacity="0.72" strokeWidth="1.5" strokeLinecap="round">
        {/* Neck & Shoulder Sweep */}
        <path d="M 92 276 C 102 242, 114 226, 118 202" />
        <path d="M 188 276 C 178 242, 166 226, 162 202" />
        {/* Jawline & Cheek Contour */}
        <path d="M 104 134 C 102 172, 118 206, 140 212 C 162 206, 178 172, 176 134" />
        {/* Hair Wave */}
        <path
          d="M 88 158 C 78 112, 102 72, 142 72 C 182 72, 204 112, 192 158"
          stroke="#E8CFA0"
          strokeOpacity="0.55"
        />
        {/* Closed Eyelids */}
        <path d="M 114 140 Q 124 146 132 140" />
        <path d="M 148 140 Q 156 146 166 140" />
      </g>

      {/* Signature Lip Accent Filled with Muse Shade */}
      <g transform="translate(107, 166) scale(0.18)">
        <path
          d="M 46 108 C 78 96, 126 50, 152 50 C 166 50, 174 58, 180 62 C 186 58, 194 50, 208 50 C 234 50, 282 96, 314 108 C 282 114, 244 108, 212 104 C 194 102, 186 105, 180 106 C 174 105, 166 102, 148 104 C 116 108, 78 114, 46 108 Z"
          fill={shade.hex}
        />
        <path
          d="M 48 112 C 82 114, 122 106, 152 108 C 168 109, 174 110, 180 110 C 186 110, 192 109, 208 108 C 238 106, 278 114, 312 112 C 294 148, 246 174, 180 174 C 114 174, 66 148, 48 112 Z"
          fill={shade.highlightHex}
        />
      </g>

      {/* Shade Code Stamp */}
      <text
        x="140"
        y="314"
        textAnchor="middle"
        fill="#E8CFA0"
        fillOpacity="0.85"
        fontSize="10"
        letterSpacing="3"
        fontFamily="Plus Jakarta Sans, sans-serif"
        fontWeight="600"
      >
        {shade.code} • {shade.finish.toUpperCase()}
      </text>
    </svg>
  );
}
