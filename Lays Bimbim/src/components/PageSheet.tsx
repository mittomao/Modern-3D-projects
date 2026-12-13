import { useEffect, useRef, type ReactNode } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

interface PageSheetProps {
  id?: string;
  zIndex: number;
  className?: string;
  children: ReactNode;
  enableStackRecede?: boolean;
}

/**
 * Editorial page-stacking wrapper.
 * Uses a plain div for GSAP ScrollTrigger recede (scale 1 -> 0.94, opacity 1 -> 0.45)
 * so Framer Motion children inside never conflict with GSAP inline transforms.
 */
export function PageSheet({
  id,
  zIndex,
  className = '',
  children,
  enableStackRecede = true,
}: PageSheetProps) {
  const sheetRef = useRef<HTMLElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!enableStackRecede || !sheetRef.current || !innerRef.current) return;

    const ctx = gsap.context(() => {
      gsap.to(innerRef.current, {
        scale: 0.95,
        opacity: 0.55,
        ease: 'none',
        scrollTrigger: {
          trigger: sheetRef.current,
          start: 'bottom 85%',
          end: 'bottom top',
          scrub: true,
          fastScrollEnd: true,
          invalidateOnRefresh: true,
        },
      });
    }, sheetRef);

    return () => ctx.revert();
  }, [enableStackRecede]);

  return (
    <section
      ref={sheetRef}
      id={id}
      style={{ zIndex }}
      className={`relative -mt-8 rounded-t-[2rem] sm:rounded-t-[2.75rem] border-t border-white/15 shadow-[0_-24px_60px_rgba(0,0,0,0.35)] overflow-x-clip ${className}`}
    >
      <div ref={innerRef} className="will-change-transform origin-top">
        {children}
      </div>
    </section>
  );
}
