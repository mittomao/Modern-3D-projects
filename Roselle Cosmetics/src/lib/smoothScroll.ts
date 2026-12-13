import { useEffect, type RefObject } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger);

export function useScrollReveal(containerRef: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const ctx = gsap.context(() => {
      const targets = gsap.utils.toArray<HTMLElement>('[data-reveal]', el);
      if (targets.length === 0) return;

      gsap.from(targets, {
        y: 36,
        opacity: 0,
        duration: 0.85,
        stagger: 0.12,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: el,
          start: 'top 78%',
          once: true,
        },
      });
    }, containerRef);

    return () => ctx.revert();
  }, [containerRef]);
}

export function useProductReveal(containerRef: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const ctx = gsap.context(() => {
      const items = gsap.utils.toArray<HTMLElement>('[data-product-item]', el);
      if (items.length > 0) {
        gsap.from(items, {
          y: 44,
          opacity: 0,
          scale: 0.9,
          filter: 'blur(10px)',
          duration: 0.85,
          stagger: 0.09,
          ease: 'power3.out',
          clearProps: 'transform,opacity,filter',
          scrollTrigger: {
            trigger: el,
            start: 'top 74%',
            once: true,
          },
        });
      }

      const wipes = gsap.utils.toArray<HTMLElement>('[data-wipe-reveal]', el);
      if (wipes.length > 0) {
        gsap.fromTo(
          wipes,
          {
            clipPath: 'inset(16% 0% 16% 0% round 28px)',
            opacity: 0,
            scale: 0.96,
          },
          {
            clipPath: 'inset(0% 0% 0% 0% round 28px)',
            opacity: 1,
            scale: 1,
            duration: 0.95,
            ease: 'power4.out',
            clearProps: 'clipPath,transform,opacity',
            scrollTrigger: {
              trigger: el,
              start: 'top 76%',
              once: true,
            },
          }
        );
      }
    }, containerRef);

    return () => ctx.revert();
  }, [containerRef]);
}

export function useSectionTransition(containerRef: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const ctx = gsap.context(() => {
      const stage = el.querySelector<HTMLElement>('[data-section-stage]');
      if (!stage) return;

      // Silky entrance glide as sheet rises into view
      gsap.fromTo(
        stage,
        { y: 48, opacity: 0.65, scale: 0.97 },
        {
          y: 0,
          opacity: 1,
          scale: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: el,
            start: 'top 95%',
            end: 'top 38%',
            scrub: 0.65,
          },
        }
      );

      // Authentic page-stacking recede as next sheet slides over it
      gsap.fromTo(
        stage,
        { y: 0, opacity: 1, scale: 1 },
        {
          y: 44,
          opacity: 0.45,
          scale: 0.94,
          ease: 'none',
          immediateRender: false,
          scrollTrigger: {
            trigger: el,
            start: 'bottom 82%',
            end: 'bottom top',
            scrub: 0.65,
          },
        }
      );
    }, containerRef);

    return () => ctx.revert();
  }, [containerRef]);
}

export function useSmoothScroll() {
  useEffect(() => {
    const lenis = new Lenis({
      lerp: 0.085,
      smoothWheel: true,
    });

    lenis.on('scroll', ScrollTrigger.update);

    const rafCallback = (time: number) => {
      lenis.raf(time * 1000);
    };

    gsap.ticker.add(rafCallback);
    gsap.ticker.lagSmoothing(0);

    // Smooth anchor navigation via Lenis
    const handleAnchorClick = (e: MouseEvent) => {
      const target = (e.target as HTMLElement | null)?.closest('a[href^="#"]');
      if (!target) return;
      const href = target.getAttribute('href');
      if (!href || href === '#') return;
      const dest = document.querySelector(href);
      if (dest) {
        e.preventDefault();
        lenis.scrollTo(dest as HTMLElement, { offset: -20, duration: 1.2 });
      }
    };

    document.addEventListener('click', handleAnchorClick);

    // Ensure all downstream ScrollTriggers recalculate after pinned sections mount
    const refreshTimer = window.setTimeout(() => {
      ScrollTrigger.refresh();
    }, 180);

    return () => {
      window.clearTimeout(refreshTimer);
      document.removeEventListener('click', handleAnchorClick);
      gsap.ticker.remove(rafCallback);
      lenis.destroy();
    };
  }, []);
}
