'use client';

import { useEffect, useRef, type ReactNode } from 'react';
import gsap from 'gsap';

interface PerspectiveTiltProps {
  children: ReactNode;
  className?: string;
  /** Maximum 3D tilt angle in degrees (default: 6deg). */
  maxTilt?: number;
  /** Gentle upward float on hover in pixels (default: 8px). */
  lift?: number;
  /** Optional subtle radial studio light sheen tracking pointer. */
  showSheen?: boolean;
}

/**
 * Liquid-smooth 3D Perspective Tilt + Dynamic Studio Sheen powered by GSAP quickTo.
 * Interpolates rotateX, rotateY, y, scale, and specular light directly on GPU with zero React re-renders.
 */
export function PerspectiveTilt({
  children,
  className = '',
  maxTilt = 6,
  lift = 8,
  showSheen = true,
}: PerspectiveTiltProps) {
  const innerRef = useRef<HTMLDivElement | null>(null);
  const sheenRef = useRef<HTMLDivElement | null>(null);

  const rotXTo = useRef<gsap.QuickToFunc | null>(null);
  const rotYTo = useRef<gsap.QuickToFunc | null>(null);
  const yTo = useRef<gsap.QuickToFunc | null>(null);
  const scaleTo = useRef<gsap.QuickToFunc | null>(null);

  useEffect(() => {
    const el = innerRef.current;
    if (!el) return;

    const opts = { duration: 0.9, ease: 'power3.out' };
    rotXTo.current = gsap.quickTo(el, 'rotateX', opts);
    rotYTo.current = gsap.quickTo(el, 'rotateY', opts);
    yTo.current = gsap.quickTo(el, 'y', { duration: 0.95, ease: 'power3.out' });
    scaleTo.current = gsap.quickTo(el, 'scale', { duration: 0.95, ease: 'power3.out' });

    return () => {
      gsap.killTweensOf(el);
    };
  }, []);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = innerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width;
    const ny = (e.clientY - rect.top) / rect.height;
    const px = nx - 0.5;
    const py = ny - 0.5;

    rotYTo.current?.(px * maxTilt * 2);
    rotXTo.current?.(-py * maxTilt * 2);
    yTo.current?.(-lift);
    scaleTo.current?.(1.035);

    if (sheenRef.current && showSheen) {
      sheenRef.current.style.opacity = '1';
      sheenRef.current.style.background = `radial-gradient(circle at ${nx * 100}% ${ny * 100}%, rgba(255,253,248,0.45) 0%, rgba(255,253,248,0) 62%)`;
    }
  };

  const handleMouseLeave = () => {
    rotXTo.current?.(0);
    rotYTo.current?.(0);
    yTo.current?.(0);
    scaleTo.current?.(1);

    if (sheenRef.current) {
      sheenRef.current.style.opacity = '0';
    }
  };

  return (
    <div style={{ perspective: 1000 }} className={className}>
      <div
        ref={innerRef}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        style={{
          transformStyle: 'preserve-3d',
          willChange: 'transform',
        }}
        className="relative w-full h-full"
      >
        {children}
        {showSheen && (
          <div
            ref={sheenRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500"
          />
        )}
      </div>
    </div>
  );
}
