'use client';

import { motion } from 'framer-motion';
import { ArrowDown } from 'lucide-react';
import { MagneticButton } from './MagneticButton';
import { smoothScrollTo } from '@/hooks/useSmoothScroll';

export function HeroSection() {
  const scrollTo = (id: string) => {
    smoothScrollTo(id);
  };

  return (
    <section
      id="hero"
      className="relative min-h-[64vh] md:min-h-[70vh] flex flex-col justify-between border-b border-[#E5E2DC] bg-[#F6F5F1] overflow-hidden"
    >
      <div className="max-w-[1440px] w-full mx-auto px-5 md:px-10 pt-14 md:pt-20 pb-10 flex-1 flex flex-col justify-center">
        <motion.p
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          className="text-[10px] md:text-[11px] tracking-[0.28em] text-[#6E6A63] uppercase"
        >
          AUTUMN / WINTER 26 · MILAN ATELIER
        </motion.p>

        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
          className="font-serif text-4xl sm:text-6xl md:text-[76px] font-normal text-[#181818] leading-[1.03] tracking-tight max-w-4xl mt-4"
        >
          The Architecture of
          <span className="italic font-normal"> Quiet Tailoring</span>
        </motion.h1>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.75, delay: 0.18, ease: [0.22, 1, 0.36, 1] }}
          className="mt-8 md:mt-10 flex flex-col md:flex-row md:items-end justify-between gap-8"
        >
          <p className="text-xs md:text-sm text-[#6E6A63] max-w-md leading-relaxed font-light">
            Experience our Autumn/Winter wardrobe in three dimensions — inspect fluid wool coats,
            bias-cut mulberry silk, and cashmere staples directly on the studio runway and showroom rail.
          </p>

          <div className="flex flex-wrap items-center gap-3.5">
            <MagneticButton
              type="button"
              strength={4}
              onClick={() => scrollTo('#lookbook')}
              className="h-11 px-7 bg-[#181818] text-[#F6F5F1] hover:bg-[#2F2D2A] text-[10px] tracking-[0.24em] font-medium uppercase transition-colors cursor-pointer"
            >
              EXPLORE LOOKBOOK
            </MagneticButton>
            <MagneticButton
              type="button"
              strength={4}
              onClick={() => scrollTo('#the-rail')}
              className="h-11 px-7 border border-[#181818] text-[#181818] hover:bg-[#181818] hover:text-[#F6F5F1] text-[10px] tracking-[0.24em] font-medium uppercase transition-colors cursor-pointer"
            >
              ENTER THE RAIL
            </MagneticButton>
          </div>
        </motion.div>
      </div>

      {/* Bottom Subtle Scroll Indicator Bar */}
      <div className="max-w-[1440px] w-full mx-auto px-5 md:px-10 py-5 border-t border-[#E5E2DC]/80 flex items-center justify-between text-[10px] tracking-[0.22em] text-[#8C8275] uppercase">
        <span>01 · 3D LOOKBOOK RUNWAY</span>
        <button
          type="button"
          onClick={() => scrollTo('#lookbook')}
          className="inline-flex items-center gap-2 text-[#181818] hover:opacity-65 transition-opacity cursor-pointer"
        >
          <span>SCROLL</span>
          <motion.span
            animate={{ y: [0, 3, 0] }}
            transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
            className="inline-flex"
          >
            <ArrowDown className="w-3 h-3 stroke-[1.5]" />
          </motion.span>
        </button>
        <span className="hidden sm:inline">02 · INTERACTIVE RAIL</span>
      </div>
    </section>
  );
}
