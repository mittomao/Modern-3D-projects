'use client';

import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';
import Lenis from 'lenis';

let activeLenis: Lenis | null = null;

/**
 * Smoothly glides to a target CSS selector using the active Lenis instance,
 * falling back to native scrollIntoView if reduced motion is enabled.
 */
export function smoothScrollTo(selector: string, offset = -72) {
  const el = document.querySelector<HTMLElement>(selector);
  if (!el) return;

  if (activeLenis) {
    activeLenis.scrollTo(el, { offset, duration: 1.15 });
    return;
  }

  const prefersReduced =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  el.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth' });
}

/**
 * Editorial inertial smooth scroll powered by Lenis.
 * - Respects `prefers-reduced-motion: reduce`
 * - Automatically pauses when an overlay (CartDrawer, SearchOverlay, QuickView) is open
 * - Intercepts both `#section` and `/#section` (on `/`) anchor links for consistent glide
 * - Resizes Lenis cleanly on App Router navigation
 */
export function useSmoothScroll(isPaused: boolean) {
  const lenisRef = useRef<Lenis | null>(null);
  const pathname = usePathname();

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      activeLenis = null;
      return;
    }

    const lenis = new Lenis({
      lerp: 0.085,
      smoothWheel: true,
      wheelMultiplier: 0.92,
      touchMultiplier: 1.4,
    });

    lenisRef.current = lenis;
    activeLenis = lenis;

    let rafId = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      rafId = window.requestAnimationFrame(raf);
    };
    rafId = window.requestAnimationFrame(raf);

    // Intercept anchor links (#lookbook or /#lookbook when on home) for smooth Lenis glide
    const handleAnchorClick = (event: MouseEvent) => {
      const target = (event.target as HTMLElement | null)?.closest('a[href]');
      if (!target) return;
      const href = target.getAttribute('href');
      if (!href) return;

      let hash: string | null = null;
      if (href.startsWith('#') && href.length > 1) {
        hash = href;
      } else if (href.startsWith('/#') && window.location.pathname === '/') {
        hash = href.slice(1);
      }

      if (!hash) return;
      const el = document.querySelector<HTMLElement>(hash);
      if (!el) return;
      event.preventDefault();
      lenis.scrollTo(el, { offset: -72, duration: 1.15 });
    };

    document.addEventListener('click', handleAnchorClick);

    return () => {
      document.removeEventListener('click', handleAnchorClick);
      window.cancelAnimationFrame(rafId);
      lenis.destroy();
      lenisRef.current = null;
      if (activeLenis === lenis) {
        activeLenis = null;
      }
    };
  }, []);

  useEffect(() => {
    if (!lenisRef.current) return;
    if (isPaused) {
      lenisRef.current.stop();
    } else {
      lenisRef.current.start();
    }
  }, [isPaused]);

  useEffect(() => {
    if (!lenisRef.current) return;
    // Allow new route layout to settle, then recalculate scroll height
    const id = window.requestAnimationFrame(() => {
      lenisRef.current?.resize();
    });
    return () => window.cancelAnimationFrame(id);
  }, [pathname]);
}
