'use client';

import { useEffect, useRef, type ReactNode, type ButtonHTMLAttributes } from 'react';
import gsap from 'gsap';

interface MagneticButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode;
  /** Maximum magnetic pull in pixels (default: 6px). */
  strength?: number;
}

/**
 * Ultra-smooth Magnetic Button powered by GSAP quickTo.
 * Runs directly on the GPU transform layer with zero React re-renders on pointer move,
 * and settles back with a soft elastic ease on mouse leave.
 */
export function MagneticButton({
  children,
  strength = 6,
  className = '',
  onMouseMove,
  onMouseLeave,
  onMouseDown,
  onMouseUp,
  ...rest
}: MagneticButtonProps) {
  const ref = useRef<HTMLButtonElement | null>(null);
  const xTo = useRef<gsap.QuickToFunc | null>(null);
  const yTo = useRef<gsap.QuickToFunc | null>(null);
  const scaleTo = useRef<gsap.QuickToFunc | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    xTo.current = gsap.quickTo(el, 'x', { duration: 0.6, ease: 'power3.out' });
    yTo.current = gsap.quickTo(el, 'y', { duration: 0.6, ease: 'power3.out' });
    scaleTo.current = gsap.quickTo(el, 'scale', { duration: 0.35, ease: 'power2.out' });

    return () => {
      gsap.killTweensOf(el);
    };
  }, []);

  const handleMouseMove = (e: React.MouseEvent<HTMLButtonElement>) => {
    const el = ref.current;
    if (el && xTo.current && yTo.current) {
      const rect = el.getBoundingClientRect();
      const relX = (e.clientX - (rect.left + rect.width / 2)) / (rect.width / 2);
      const relY = (e.clientY - (rect.top + rect.height / 2)) / (rect.height / 2);
      xTo.current(relX * strength);
      yTo.current(relY * strength);
    }
    onMouseMove?.(e);
  };

  const handleMouseLeave = (e: React.MouseEvent<HTMLButtonElement>) => {
    const el = ref.current;
    if (el) {
      gsap.to(el, {
        x: 0,
        y: 0,
        scale: 1,
        duration: 0.85,
        ease: 'elastic.out(1, 0.45)',
        overwrite: 'auto',
      });
    }
    onMouseLeave?.(e);
  };

  const handleMouseDown = (e: React.MouseEvent<HTMLButtonElement>) => {
    scaleTo.current?.(0.96);
    onMouseDown?.(e);
  };

  const handleMouseUp = (e: React.MouseEvent<HTMLButtonElement>) => {
    scaleTo.current?.(1);
    onMouseUp?.(e);
  };

  return (
    <button
      ref={ref}
      style={{ willChange: 'transform' }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onMouseDown={handleMouseDown}
      onMouseUp={handleMouseUp}
      className={className}
      {...rest}
    >
      {children}
    </button>
  );
}
