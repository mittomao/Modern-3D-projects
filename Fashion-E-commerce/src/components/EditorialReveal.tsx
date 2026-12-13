'use client';

import type { ReactNode } from 'react';
import { motion } from 'framer-motion';

interface EditorialRevealProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  y?: number;
}

/**
 * Quiet-luxury scroll-triggered entrance wrapper.
 * Animates only GPU-composited `opacity` and `transform` once upon entering viewport.
 */
export function EditorialReveal({
  children,
  className,
  delay = 0,
  y = 18,
}: EditorialRevealProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.14 }}
      transition={{
        duration: 0.65,
        delay,
        ease: [0.22, 1, 0.36, 1],
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
