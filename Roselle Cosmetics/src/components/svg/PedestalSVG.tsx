import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { getDiscountedPrice, type LipShade } from '../../data/shades';
import { LipstickSVG } from './LipstickSVG';

export interface PedestalSVGProps {
  shades: LipShade[];
  className?: string;
}

const PEDESTAL_HEIGHTS = [110, 148, 176, 212, 162, 134, 96];

export function PedestalSVG({ shades, className = '' }: PedestalSVGProps) {
  const [activeId, setActiveId] = useState<string>(shades[3]?.id ?? shades[0]?.id ?? '');
  const displayShades = shades.slice(0, 7);

  return (
    <div className={`relative w-full max-w-5xl mx-auto select-none ${className}`}>
      {/* 7 Staggered Cream-Ivory Pedestals with Interactive Lipsticks */}
      <div className="grid grid-cols-3 items-end gap-2 px-2 pt-10 sm:grid-cols-7 sm:gap-3 sm:px-6">
        {displayShades.map((shade, index) => {
          const isSelected = shade.id === activeId;
          const heightPx = PEDESTAL_HEIGHTS[index % PEDESTAL_HEIGHTS.length];
          const finalPrice = getDiscountedPrice(shade);

          return (
            <div
              key={shade.id}
              className="relative flex flex-col items-center justify-end"
            >
              {/* Floating Tooltip on Active Lipstick */}
              <AnimatePresence>
                {isSelected && (
                  <motion.div
                    initial={{ opacity: 0, y: 8, scale: 0.92 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 6, scale: 0.92 }}
                    transition={{ duration: 0.2 }}
                    className="pointer-events-none absolute -top-14 z-30 whitespace-nowrap rounded-xl border border-champagne-300/60 bg-velvet-950/95 px-3 py-1.5 text-center shadow-xl backdrop-blur"
                  >
                    <p className="font-editorial text-sm font-semibold text-ivory-100">
                      {shade.name}
                    </p>
                    <p className="text-[10px] text-champagne-200">
                      {shade.finish} • ${finalPrice}
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Lipstick Standing on Pedestal */}
              <button
                type="button"
                onClick={() => setActiveId(shade.id)}
                onMouseEnter={() => setActiveId(shade.id)}
                aria-label={`Inspect ${shade.name} on pedestal`}
                className="relative z-10 -mb-3 transition-transform duration-300 hover:scale-105 focus:outline-none"
              >
                <LipstickSVG
                  shade={shade}
                  isOpen={isSelected}
                  capTilt={isSelected ? -9 : 0}
                  showShadow={false}
                  className="w-14 sm:w-16 md:w-20"
                />
              </button>

              {/* Cream-Ivory Architectural Block Pedestal */}
              <div
                style={{ height: `${heightPx}px` }}
                className={`relative w-full rounded-t-xl border-t border-white/80 transition-all duration-300 ${
                  isSelected
                    ? 'bg-gradient-to-b from-[#FAF3EA] via-[#EADBC8] to-[#C8B29A] shadow-[0_-10px_30px_rgba(255,235,205,0.28)]'
                    : 'bg-gradient-to-b from-[#EFE3D3] via-[#DFCEBA] to-[#B8A188] opacity-95'
                }`}
              >
                {/* Top Elliptical Sheen */}
                <div className="mx-auto h-2 w-11/12 rounded-full bg-white/50 blur-[1px]" />
                <span className="absolute bottom-2 left-1/2 -translate-x-1/2 text-[9px] font-semibold tracking-widest text-velvet-900/65">
                  {shade.code}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Shared Stage Floor Line */}
      <div className="mx-2 h-2 rounded-full bg-gradient-to-r from-transparent via-champagne-300/45 to-transparent" />
    </div>
  );
}
