import { motion } from 'framer-motion';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export interface CarouselControlsProps {
  onPrev: () => void;
  onNext: () => void;
  current?: number;
  total?: number;
  prevLabel?: string;
  nextLabel?: string;
  className?: string;
}

export function CarouselControls({
  onPrev,
  onNext,
  current,
  total,
  prevLabel = 'Previous item',
  nextLabel = 'Next item',
  className = '',
}: CarouselControlsProps) {
  return (
    <div
      className={`inline-flex items-center gap-2 rounded-full border border-champagne-200/30 bg-velvet-950/70 p-1.5 shadow-[0_12px_32px_rgba(0,0,0,0.45)] backdrop-blur-md ${className}`}
    >
      <motion.button
        type="button"
        onClick={onPrev}
        aria-label={prevLabel}
        whileHover={{ scale: 1.06 }}
        whileTap={{ scale: 0.92 }}
        className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/5 text-champagne-200 transition hover:border-champagne-200/80 hover:bg-champagne-200 hover:text-velvet-950"
      >
        <ChevronLeft className="h-4 w-4" />
      </motion.button>

      {current !== undefined && total !== undefined && (
        <span className="min-w-[3.4rem] px-1 text-center text-[11px] font-semibold tracking-[0.2em] text-ivory-100/90 tabular-nums">
          {String(current).padStart(2, '0')}
          <span className="text-champagne-200/55">
            /{String(total).padStart(2, '0')}
          </span>
        </span>
      )}

      <motion.button
        type="button"
        onClick={onNext}
        aria-label={nextLabel}
        whileHover={{ scale: 1.06 }}
        whileTap={{ scale: 0.92 }}
        className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/5 text-champagne-200 transition hover:border-champagne-200/80 hover:bg-champagne-200 hover:text-velvet-950"
      >
        <ChevronRight className="h-4 w-4" />
      </motion.button>
    </div>
  );
}
