'use client';

import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';

/**
 * Editorial Minimalist Floating Cursor Follower powered by GSAP quickTo.
 * Reads `data-cursor="DRAG | SWAY | FOCUS | VIEW"` on hovered regions to morph softly
 * into a labeled studio ring. Automatically disabled on touch devices.
 */
export function LuxuryCursor() {
  const ringRef = useRef<HTMLDivElement | null>(null);
  const [label, setLabel] = useState<string>('');
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    const isFinePointer = window.matchMedia('(pointer: fine)').matches;
    if (!isFinePointer) return;
    setEnabled(true);
  }, []);

  useEffect(() => {
    if (!enabled) return;
    const el = ringRef.current;
    if (!el) return;

    const xTo = gsap.quickTo(el, 'x', { duration: 0.48, ease: 'power3.out' });
    const yTo = gsap.quickTo(el, 'y', { duration: 0.48, ease: 'power3.out' });
    let visible = false;

    const handleMove = (e: PointerEvent) => {
      if (!visible) {
        visible = true;
        gsap.to(el, { opacity: 1, duration: 0.28, ease: 'power2.out' });
      }
      xTo(e.clientX);
      yTo(e.clientY);

      const target = (e.target as HTMLElement | null)?.closest<HTMLElement>('[data-cursor]');
      const nextLabel = target?.getAttribute('data-cursor') ?? '';
      setLabel((prev) => (prev === nextLabel ? prev : nextLabel));
    };

    const handleLeave = () => {
      visible = false;
      gsap.to(el, { opacity: 0, duration: 0.25 });
      setLabel('');
    };

    window.addEventListener('pointermove', handleMove, { passive: true });
    document.addEventListener('mouseleave', handleLeave);

    return () => {
      window.removeEventListener('pointermove', handleMove);
      document.removeEventListener('mouseleave', handleLeave);
      gsap.killTweensOf(el);
    };
  }, [enabled]);

  if (!enabled) return null;

  const hasLabel = label.length > 0;

  return (
    <div
      ref={ringRef}
      style={{
        opacity: 0,
        willChange: 'transform, opacity',
      }}
      aria-hidden="true"
      className="fixed top-0 left-0 -translate-x-1/2 -translate-y-1/2 pointer-events-none z-[60] hidden md:flex items-center justify-center"
    >
      <div
        className={`rounded-full border border-[#181818]/45 transition-all duration-300 ease-out flex items-center justify-center ${
          hasLabel
            ? 'w-14 h-14 bg-[#F6F5F1]/75 backdrop-blur-xs'
            : 'w-5 h-5 bg-transparent'
        }`}
      >
        <span
          className={`text-[8px] font-medium tracking-[0.22em] text-[#181818] uppercase transition-opacity duration-200 ${
            hasLabel ? 'opacity-100' : 'opacity-0'
          }`}
        >
          {label}
        </span>
      </div>
    </div>
  );
}
