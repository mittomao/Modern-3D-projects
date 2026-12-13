'use client';

import { motion, useScroll, useSpring } from 'framer-motion';

/**
 * Whisper-thin 1px hairline scroll progress indicator pinned to the sticky header.
 * Runs exclusively on GPU-composited `scaleX` with zero layout reflows.
 */
export function ScrollProgressBar() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 30,
    restDelta: 0.001,
  });

  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX }}
      className="pointer-events-none h-[1px] w-full origin-left bg-[#181818]/75"
    />
  );
}
