import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

export interface VelvetCurtainIntroProps {
  onComplete?: () => void;
}

const VELVET_FOLDS_BG =
  'repeating-linear-gradient(90deg, #1F0309 0px, #4D0816 28px, #850E24 52px, #380510 82px, #1F0309 112px)';

export function VelvetCurtainIntro({ onComplete }: VelvetCurtainIntroProps) {
  const [isVisible, setIsVisible] = useState(true);
  const [isParting, setIsParting] = useState(false);

  useEffect(() => {
    const partTimer = window.setTimeout(() => {
      setIsParting(true);
    }, 450);

    const doneTimer = window.setTimeout(() => {
      setIsVisible(false);
      onComplete?.();
    }, 1750);

    return () => {
      window.clearTimeout(partTimer);
      window.clearTimeout(doneTimer);
    };
  }, [onComplete]);

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          className="fixed inset-0 z-50 flex overflow-hidden pointer-events-none"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.35 }}
          aria-hidden="true"
        >
          {/* Left Velvet Curtain */}
          <motion.div
            className="relative h-full w-1/2 gpu-layer shadow-[16px_0_48px_rgba(0,0,0,0.85)]"
            style={{ backgroundImage: VELVET_FOLDS_BG }}
            initial={{ x: '0%' }}
            animate={{ x: isParting ? '-103%' : '0%' }}
            transition={{ duration: 1.15, ease: [0.77, 0, 0.175, 1] }}
          >
            <div className="absolute inset-y-0 right-0 w-[2px] bg-gradient-to-b from-transparent via-champagne-300/60 to-transparent" />
          </motion.div>

          {/* Right Velvet Curtain */}
          <motion.div
            className="relative h-full w-1/2 gpu-layer shadow-[-16px_0_48px_rgba(0,0,0,0.85)]"
            style={{ backgroundImage: VELVET_FOLDS_BG }}
            initial={{ x: '0%' }}
            animate={{ x: isParting ? '103%' : '0%' }}
            transition={{ duration: 1.15, ease: [0.77, 0, 0.175, 1] }}
          >
            <div className="absolute inset-y-0 left-0 w-[2px] bg-gradient-to-b from-transparent via-champagne-300/60 to-transparent" />
          </motion.div>

          {/* Center Roselle Reveal Mark */}
          <motion.div
            className="absolute inset-0 flex flex-col items-center justify-center text-center"
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{
              opacity: isParting ? 0 : 1,
              scale: isParting ? 1.06 : 1,
            }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          >
            <span className="mb-2 text-[10px] uppercase tracking-[0.4em] text-champagne-300/85">
              Maison de Beauté
            </span>
            <p className="font-editorial text-6xl font-semibold tracking-tight text-ivory-100 drop-shadow-[0_10px_30px_rgba(0,0,0,0.8)] sm:text-7xl">
              Roselle
            </p>
            <span className="mt-2 font-editorial text-lg italic text-blush-200/85">
              Velvet Couture
            </span>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
