import { useId } from 'react';
import type { LipShade } from '../../data/shades';
import { LipstickSVG } from './LipstickSVG';

export interface PostageStampSVGProps {
  shade: LipShade;
  className?: string;
}

const TOP_DOTS = Array.from({ length: 13 }, (_, i) => 22 + i * 22);
const SIDE_DOTS = Array.from({ length: 16 }, (_, i) => 22 + i * 22);

export function PostageStampSVG({ shade, className = '' }: PostageStampSVGProps) {
  const uid = useId().replace(/:/g, '');
  const maskId = `${uid}-perforation`;

  return (
    <div className={`relative inline-block select-none ${className}`}>
      <svg
        viewBox="0 0 300 370"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-auto drop-shadow-[0_24px_40px_rgba(0,0,0,0.55)]"
        role="img"
        aria-label="Roselle Seal it with a kiss postage stamp"
      >
        <defs>
          <mask id={maskId}>
            <rect x="10" y="10" width="280" height="350" fill="white" />
            {TOP_DOTS.map((x) => (
              <g key={`tb-${x}`}>
                <circle cx={x} cy="10" r="6" fill="black" />
                <circle cx={x} cy="360" r="6" fill="black" />
              </g>
            ))}
            {SIDE_DOTS.map((y) => (
              <g key={`lr-${y}`}>
                <circle cx="10" cy={y} r="6" fill="black" />
                <circle cx="290" cy={y} r="6" fill="black" />
              </g>
            ))}
          </mask>
        </defs>

        {/* Perforated Ivory Paper Base */}
        <rect
          x="10"
          y="10"
          width="280"
          height="350"
          fill="#F7EFE4"
          mask={`url(#${maskId})`}
        />

        {/* Inner Editorial Double Border */}
        <rect
          x="26"
          y="26"
          width="248"
          height="318"
          stroke="#7D1528"
          strokeWidth="1.5"
        />
        <rect
          x="31"
          y="31"
          width="238"
          height="308"
          stroke="#7D1528"
          strokeOpacity="0.45"
          strokeWidth="0.75"
        />

        {/* Postage Value & Origin */}
        <text
          x="44"
          y="54"
          fill="#7D1528"
          fontSize="11"
          letterSpacing="2.5"
          fontFamily="Plus Jakarta Sans, sans-serif"
          fontWeight="600"
        >
          PARIS • 01
        </text>
        <text
          x="256"
          y="54"
          textAnchor="end"
          fill="#7D1528"
          fontSize="15"
          fontFamily="Cormorant Garamond, Georgia, serif"
          fontWeight="700"
        >
          ${shade.price}
        </text>

        {/* Vector Kiss Silhouette */}
        <g transform="translate(88, 92) scale(0.35)">
          <path
            d="M 46 108 C 78 96, 126 50, 152 50 C 166 50, 174 58, 180 62 C 186 58, 194 50, 208 50 C 234 50, 282 96, 314 108 C 282 114, 244 108, 212 104 C 194 102, 186 105, 180 106 C 174 105, 166 102, 148 104 C 116 108, 78 114, 46 108 Z"
            fill={shade.hex}
          />
          <path
            d="M 48 112 C 82 114, 122 106, 152 108 C 168 109, 174 110, 180 110 C 186 110, 192 109, 208 108 C 238 106, 278 114, 312 112 C 294 148, 246 174, 180 174 C 114 174, 66 148, 48 112 Z"
            fill={shade.hex}
          />
        </g>

        {/* Circular Postmark */}
        <g opacity="0.62" transform="translate(212, 108) rotate(-14)">
          <circle cx="0" cy="0" r="34" stroke="#4A0B18" strokeWidth="1.2" strokeDasharray="3 2" />
          <circle cx="0" cy="0" r="24" stroke="#4A0B18" strokeWidth="0.9" />
          <text
            x="0"
            y="-4"
            textAnchor="middle"
            fill="#4A0B18"
            fontSize="6.5"
            letterSpacing="1.6"
            fontFamily="Plus Jakarta Sans, sans-serif"
            fontWeight="700"
          >
            ROSELLE
          </text>
          <text
            x="0"
            y="8"
            textAnchor="middle"
            fill="#4A0B18"
            fontSize="5.5"
            letterSpacing="1.2"
            fontFamily="Plus Jakarta Sans, sans-serif"
          >
            COUTURE
          </text>
        </g>

        {/* Headline */}
        <text
          x="150"
          y="246"
          textAnchor="middle"
          fill="#2D060E"
          fontSize="28"
          fontStyle="italic"
          fontFamily="Cormorant Garamond, Georgia, serif"
          fontWeight="600"
        >
          Seal it with a kiss
        </text>
        <text
          x="150"
          y="272"
          textAnchor="middle"
          fill="#7D1528"
          fontSize="11"
          letterSpacing="2.8"
          fontFamily="Plus Jakarta Sans, sans-serif"
          fontWeight="600"
        >
          {shade.name.toUpperCase()}
        </text>

        {/* Wavy Cancellation Lines */}
        <path
          d="M 48 308 Q 74 300 100 308 T 152 308 T 204 308 T 252 308"
          stroke="#4A0B18"
          strokeOpacity="0.45"
          strokeWidth="1.2"
          fill="none"
        />
        <path
          d="M 48 318 Q 74 310 100 318 T 152 318 T 204 318 T 252 318"
          stroke="#4A0B18"
          strokeOpacity="0.45"
          strokeWidth="1.2"
          fill="none"
        />
      </svg>

      {/* Tilted Lipstick Accent */}
      <div className="pointer-events-none absolute -right-10 -bottom-6 w-28 rotate-[18deg] drop-shadow-[0_18px_28px_rgba(0,0,0,0.6)]">
        <LipstickSVG shade={shade} isOpen showShadow={false} />
      </div>
    </div>
  );
}
