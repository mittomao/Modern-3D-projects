import { useId } from 'react';
import { motion } from 'framer-motion';
import type { LipShade } from '../../data/shades';

export interface LipsSwatchSVGProps {
  shade: LipShade;
  className?: string;
}

const COLOR_TRANSITION = { duration: 0.45, ease: [0.22, 1, 0.36, 1] as const };

export function LipsSwatchSVG({ shade, className = '' }: LipsSwatchSVGProps) {
  const uid = useId().replace(/:/g, '');
  const upperGradId = `${uid}-upper`;
  const lowerGradId = `${uid}-lower`;
  const glossGradId = `${uid}-gloss`;
  const blurFilterId = `${uid}-soft-blur`;

  const isGloss = shade.finish === 'Gloss';
  const isSatin = shade.finish === 'Satin';

  const sheenOpacity = isGloss ? 0.9 : isSatin ? 0.46 : 0.16;
  const softGlowOpacity = isGloss ? 0.42 : isSatin ? 0.28 : 0.14;

  return (
    <svg
      viewBox="0 0 360 220"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`select-none ${className}`}
      role="img"
      aria-label={`Lip swatch in ${shade.name} (${shade.finish})`}
    >
      <defs>
        <linearGradient id={upperGradId} x1="0.5" y1="0" x2="0.5" y2="1">
          <stop offset="0%" stopColor={shade.highlightHex} />
          <stop offset="48%" stopColor={shade.hex} />
          <stop offset="100%" stopColor={shade.shadowHex} />
        </linearGradient>

        <linearGradient id={lowerGradId} x1="0.5" y1="0" x2="0.5" y2="1">
          <stop offset="0%" stopColor={shade.shadowHex} />
          <stop offset="32%" stopColor={shade.hex} />
          <stop offset="72%" stopColor={shade.highlightHex} />
          <stop offset="100%" stopColor={shade.shadowHex} />
        </linearGradient>

        <linearGradient id={glossGradId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.95" />
          <stop offset="100%" stopColor="#FFE8EC" stopOpacity="0.2" />
        </linearGradient>

        <filter id={blurFilterId} x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="6" />
        </filter>
      </defs>

      {/* Ambient Under-Lip Shadow */}
      <ellipse
        cx="180"
        cy="176"
        rx="105"
        ry="14"
        fill="#0D0104"
        fillOpacity="0.52"
        filter={`url(#${blurFilterId})`}
      />

      {/* LAYER 1: UPPER LIP */}
      <motion.path
        d="M 46 108 C 78 96, 126 50, 152 50 C 166 50, 174 58, 180 62 C 186 58, 194 50, 208 50 C 234 50, 282 96, 314 108 C 282 114, 244 108, 212 104 C 194 102, 186 105, 180 106 C 174 105, 166 102, 148 104 C 116 108, 78 114, 46 108 Z"
        fill={`url(#${upperGradId})`}
        animate={{ fillOpacity: 1 }}
        transition={COLOR_TRANSITION}
      />

      {/* LAYER 2: LOWER LIP */}
      <motion.path
        d="M 48 110 C 82 112, 122 104, 152 106 C 168 107, 174 108, 180 108 C 186 108, 192 107, 208 106 C 238 104, 278 112, 312 110 C 294 146, 246 172, 180 172 C 114 172, 66 146, 48 110 Z"
        fill={`url(#${lowerGradId})`}
        animate={{ fillOpacity: 1 }}
        transition={COLOR_TRANSITION}
      />

      {/* LAYER 3: INNER PARTING LINE & LIP CREASES */}
      <path
        d="M 52 109 C 90 112, 134 103, 166 106 C 174 107, 178 108, 180 108 C 182 108, 186 107, 194 106 C 226 103, 270 112, 308 109"
        stroke="#220309"
        strokeWidth="3.2"
        strokeLinecap="round"
        fill="none"
      />

      {/* Delicate Lip Texture Lines */}
      <g stroke={shade.shadowHex} strokeOpacity="0.28" strokeWidth="1.2" strokeLinecap="round">
        <path d="M 118 116 C 116 130, 118 144, 124 156" />
        <path d="M 148 114 C 146 132, 148 150, 152 164" />
        <path d="M 180 114 L 180 166" />
        <path d="M 212 114 C 214 132, 212 150, 208 164" />
        <path d="M 242 116 C 244 130, 242 144, 236 156" />
        <path d="M 136 62 C 140 74, 142 86, 140 96" />
        <path d="M 224 62 C 220 74, 218 86, 220 96" />
      </g>

      {/* LAYER 4: FINISH SPECULARITY (VELVET / SATIN / GLOSS) */}
      {/* Soft diffused pillow glow */}
      <motion.ellipse
        cx="180"
        cy="139"
        rx="68"
        ry="15"
        fill={shade.highlightHex}
        filter={`url(#${blurFilterId})`}
        animate={{ opacity: softGlowOpacity }}
        transition={COLOR_TRANSITION}
      />

      {/* Cupid's Bow Rim Highlight */}
      <motion.path
        d="M 142 54 C 154 50, 168 56, 180 62 C 192 56, 206 50, 218 54"
        stroke="#FFFFFF"
        strokeWidth={isGloss ? '2.4' : '1.4'}
        strokeLinecap="round"
        fill="none"
        animate={{ opacity: sheenOpacity * 0.72 }}
        transition={COLOR_TRANSITION}
      />

      {/* Lower Lip Specular Highlights */}
      <motion.g
        animate={{
          opacity: sheenOpacity,
          scale: isGloss ? 1.03 : 0.96,
        }}
        transition={COLOR_TRANSITION}
        style={{ transformOrigin: '180px 140px' }}
      >
        <path
          d="M 132 142 C 156 152, 204 152, 228 142 C 210 148, 150 148, 132 142 Z"
          fill={`url(#${glossGradId})`}
        />
        <ellipse
          cx="154"
          cy="138"
          rx={isGloss ? 14 : 10}
          ry={isGloss ? 4.2 : 2.5}
          transform="rotate(-8 154 138)"
          fill="#FFFFFF"
          fillOpacity={isGloss ? 0.85 : 0.4}
        />
        <circle
          cx="206"
          cy="137"
          r={isGloss ? 3.8 : 2}
          fill="#FFFFFF"
          fillOpacity={isGloss ? 0.8 : 0.35}
        />
      </motion.g>
    </svg>
  );
}
