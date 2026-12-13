import { useId } from 'react';
import { motion, useMotionValue, useTransform, type MotionValue } from 'framer-motion';
import type { LipShade } from '../../data/shades';

export interface LipstickSVGProps {
  shade: LipShade;
  /** Convenience boolean for open/closed state when not driving via MotionValues */
  isOpen?: boolean;
  /** Continuous cap lift (0 = closed, 1 = lifted) */
  capLift?: number;
  /** Continuous bullet extension (0 = hidden in collar, 1 = fully extended) */
  bulletLift?: number;
  /** Optional scroll/gesture MotionValue for cap lift (0..1) */
  capLiftMotion?: MotionValue<number>;
  /** Optional scroll/gesture MotionValue for bullet lift (0..1) */
  bulletLiftMotion?: MotionValue<number>;
  /** Optional scroll/gesture MotionValue for subtle bullet twist (-15..15 deg) */
  bulletRotateMotion?: MotionValue<number>;
  /** Optional static cap tilt in degrees when open */
  capTilt?: number;
  showShadow?: boolean;
  className?: string;
}

const SPRING_LUXURY = {
  type: 'spring' as const,
  stiffness: 240,
  damping: 24,
  mass: 0.9,
};

export function LipstickSVG({
  shade,
  isOpen = false,
  capLift,
  bulletLift,
  capLiftMotion,
  bulletLiftMotion,
  bulletRotateMotion,
  capTilt = -7,
  showShadow = true,
  className = '',
}: LipstickSVGProps) {
  const uid = useId().replace(/:/g, '');
  const goldGradId = `${uid}-gold`;
  const goldDarkGradId = `${uid}-gold-dark`;
  const capGradId = `${uid}-cap`;
  const bulletGradId = `${uid}-bullet`;
  const bulletClipId = `${uid}-bullet-clip`;
  const shadowGradId = `${uid}-floor-shadow`;

  const resolvedCapLift = capLift ?? (isOpen ? 1 : 0);
  const resolvedBulletLift = bulletLift ?? (isOpen ? 0.88 : 0.1);

  const fallbackCapLift = useMotionValue(0);
  const fallbackBulletLift = useMotionValue(0);
  const fallbackBulletRotate = useMotionValue(0);

  // MotionValue-driven transforms (60fps GPU-only, zero React re-renders)
  const capYMV = useTransform(capLiftMotion ?? fallbackCapLift, [0, 1], [0, -142]);
  const capRotateMV = useTransform(capLiftMotion ?? fallbackCapLift, [0, 1], [0, capTilt]);
  const capOpacityMV = useTransform(capLiftMotion ?? fallbackCapLift, [0, 0.85, 1], [1, 0.96, 0.92]);
  const bulletYMV = useTransform(bulletLiftMotion ?? fallbackBulletLift, [0, 1], [82, 0]);
  const bulletSkewXMV = useTransform(bulletRotateMotion ?? fallbackBulletRotate, [-15, 15], [-4, 4]);

  const finishSpecularity =
    shade.finish === 'Gloss' ? 0.82 : shade.finish === 'Satin' ? 0.48 : 0.2;

  return (
    <svg
      viewBox="0 0 220 480"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`overflow-visible select-none ${className}`}
      role="img"
      aria-label={`${shade.name} (${shade.finish}) lipstick`}
    >
      <defs>
        {/* Champagne Gold Metallic Gradient */}
        <linearGradient id={goldGradId} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#8A6230" />
          <stop offset="22%" stopColor="#E8CFA0" />
          <stop offset="44%" stopColor="#FFF0CE" />
          <stop offset="68%" stopColor="#C8A165" />
          <stop offset="88%" stopColor="#7A5424" />
          <stop offset="100%" stopColor="#B88E4F" />
        </linearGradient>

        {/* Darker Gold Band Gradient */}
        <linearGradient id={goldDarkGradId} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#5C3D18" />
          <stop offset="35%" stopColor="#C8A165" />
          <stop offset="65%" stopColor="#8A6230" />
          <stop offset="100%" stopColor="#4A3010" />
        </linearGradient>

        {/* Couture Color-Matched Cap Gradient */}
        <linearGradient id={capGradId} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor={shade.shadowHex} />
          <stop offset="28%" stopColor={shade.caseHex} />
          <stop offset="52%" stopColor={shade.caseHighlightHex} />
          <stop offset="80%" stopColor={shade.caseHex} />
          <stop offset="100%" stopColor={shade.shadowHex} />
        </linearGradient>

        {/* Dynamic Shade Bullet Gradient */}
        <linearGradient id={bulletGradId} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor={shade.shadowHex} />
          <stop offset="30%" stopColor={shade.hex} />
          <stop offset="56%" stopColor={shade.highlightHex} />
          <stop offset="82%" stopColor={shade.hex} />
          <stop offset="100%" stopColor={shade.shadowHex} />
        </linearGradient>

        {/* Floor Shadow */}
        <radialGradient id={shadowGradId} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#090103" stopOpacity="0.65" />
          <stop offset="60%" stopColor="#090103" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#090103" stopOpacity="0" />
        </radialGradient>

        {/* Clip bullet above the gold collar rim (y <= 246) */}
        <clipPath id={bulletClipId}>
          <rect x="65" y="100" width="90" height="146" />
        </clipPath>
      </defs>

      {/* Optional Soft Floor Shadow */}
      {showShadow && (
        <ellipse cx="110" cy="442" rx="54" ry="11" fill={`url(#${shadowGradId})`} />
      )}

      {/* LAYER 1: GOLD COLLAR & BASE */}
      <g>
        {/* Inner Gold Collar (visible when cap lifts) */}
        <rect
          x="80"
          y="246"
          width="60"
          height="84"
          rx="2"
          fill={`url(#${goldGradId})`}
        />
        {/* Collar top lip bevel */}
        <rect
          x="78"
          y="244"
          width="64"
          height="7"
          rx="3"
          fill={`url(#${goldDarkGradId})`}
        />
        {/* Collar subtle horizontal ring */}
        <line
          x1="80"
          y1="278"
          x2="140"
          y2="278"
          stroke="#6E4B1F"
          strokeOpacity="0.45"
          strokeWidth="1.2"
        />

        {/* Lower Couture Gold Base */}
        <path
          d="M 72 330 L 148 330 L 148 424 C 148 430, 143 434, 137 434 L 83 434 C 77 434, 72 430, 72 424 Z"
          fill={`url(#${goldGradId})`}
        />
        {/* Base top divider groove */}
        <rect
          x="72"
          y="330"
          width="76"
          height="6"
          fill={`url(#${goldDarkGradId})`}
        />
        {/* Subtle engraved ROSELLE wordmark on gold base */}
        <text
          x="110"
          y="388"
          textAnchor="middle"
          fill="#5C3D18"
          fillOpacity="0.72"
          fontSize="8.5"
          letterSpacing="3.2"
          fontFamily="Cormorant Garamond, Georgia, serif"
          fontWeight="600"
        >
          ROSELLE
        </text>
        {/* Bottom metallic rim highlight */}
        <line
          x1="82"
          y1="429"
          x2="138"
          y2="429"
          stroke="#FFF3D6"
          strokeOpacity="0.45"
          strokeWidth="1"
        />
      </g>

      {/* LAYER 2: LIPSTICK BULLET (CLIPPED AT COLLAR) */}
      <g clipPath={`url(#${bulletClipId})`}>
        <motion.g
          style={{
            y: bulletLiftMotion ? bulletYMV : undefined,
            skewX: bulletRotateMotion ? bulletSkewXMV : undefined,
            transformOrigin: '110px 246px',
          }}
          animate={
            bulletLiftMotion
              ? undefined
              : {
                  y: (1 - resolvedBulletLift) * 82,
                }
          }
          transition={SPRING_LUXURY}
        >
          {/* Main Bullet Cylinder + Angled Tip */}
          <path
            d="M 85 170 C 90 144, 118 132, 135 152 L 135 256 L 85 256 Z"
            fill={`url(#${bulletGradId})`}
          />

          {/* Sculpted Diagonal Cut Face */}
          <path
            d="M 86 169 C 93 144, 118 134, 134 152 C 124 166, 102 174, 86 169 Z"
            fill={shade.highlightHex}
            fillOpacity={0.92}
          />

          {/* Subtle Ridge on Cut Face */}
          <path
            d="M 90 165 C 98 148, 116 140, 130 151"
            stroke="#FFFFFF"
            strokeOpacity={finishSpecularity * 0.65}
            strokeWidth="1.6"
            strokeLinecap="round"
            fill="none"
          />

          {/* Vertical Cylindrical Highlight */}
          <rect
            x="105"
            y="168"
            width="9"
            height="84"
            rx="4.5"
            fill="#FFFFFF"
            fillOpacity={finishSpecularity * 0.34}
          />
        </motion.g>
      </g>

      {/* LAYER 3: VELVET COUTURE CAP */}
      <motion.g
        style={{
          y: capLiftMotion ? capYMV : undefined,
          rotate: capLiftMotion ? capRotateMV : undefined,
          opacity: capLiftMotion ? capOpacityMV : undefined,
          transformOrigin: '110px 230px',
        }}
        animate={
          capLiftMotion
            ? undefined
            : {
                y: resolvedCapLift * -142,
                rotate: resolvedCapLift * capTilt,
                opacity: resolvedCapLift > 0.8 ? 0.94 : 1,
              }
        }
        transition={SPRING_LUXURY}
      >
        {/* Cap Body */}
        <path
          d="M 72 132 C 72 122, 80 116, 90 116 L 130 116 C 140 116, 148 122, 148 132 L 148 320 L 72 320 Z"
          fill={`url(#${capGradId})`}
        />
        {/* Cap Top Crown Bevel */}
        <path
          d="M 86 121 L 134 121"
          stroke="#E8CFA0"
          strokeOpacity="0.35"
          strokeWidth="1.2"
          strokeLinecap="round"
        />
        {/* Cap Vertical Velvet Specular */}
        <rect
          x="97"
          y="128"
          width="11"
          height="182"
          rx="5.5"
          fill="#FFFFFF"
          fillOpacity="0.09"
        />
        {/* Gold Monogram Crest on Cap */}
        <circle
          cx="110"
          cy="214"
          r="15"
          stroke="#E8CFA0"
          strokeOpacity="0.6"
          strokeWidth="1"
          fill="#2D060E"
          fillOpacity="0.55"
        />
        <text
          x="110"
          y="220"
          textAnchor="middle"
          fill="#E8CFA0"
          fontSize="16"
          fontStyle="italic"
          fontFamily="Cormorant Garamond, Georgia, serif"
          fontWeight="600"
        >
          R
        </text>
        {/* Cap Bottom Gold Rim */}
        <rect
          x="72"
          y="316"
          width="76"
          height="14"
          fill={`url(#${goldGradId})`}
        />
        <line
          x1="72"
          y1="316"
          x2="148"
          y2="316"
          stroke="#FFF3D6"
          strokeOpacity="0.5"
          strokeWidth="1"
        />
      </motion.g>
    </svg>
  );
}
