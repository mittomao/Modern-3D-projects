import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { RotateCcw } from 'lucide-react';

gsap.registerPlugin(ScrollTrigger);

export interface NavbarProps {
  onReplayIntro: () => void;
}

export function Navbar({ onReplayIntro }: NavbarProps) {
  const progressRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const bar = progressRef.current;
    if (!bar) return;

    const ctx = gsap.context(() => {
      gsap.to(bar, {
        scaleX: 1,
        ease: 'none',
        scrollTrigger: {
          trigger: document.documentElement,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 0.25,
        },
      });
    });

    return () => ctx.revert();
  }, []);

  return (
    <header className="fixed inset-x-0 top-0 z-40 px-4 pt-4 pb-2 md:px-10">
      {/* 60fps Gold-Champagne Global Scroll Progress Hairline */}
      <div className="pointer-events-none fixed inset-x-0 top-0 z-50 h-[2px] bg-white/10">
        <div
          ref={progressRef}
          className="h-full w-full origin-left scale-x-0 bg-gradient-to-r from-champagne-300 via-ivory-100 to-crimson-400"
        />
      </div>
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4">
        {/* Brand Mark (High-Contrast Pill for Light & Dark Sections) */}
        <a
          href="#hero"
          className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-[#260910]/80 px-4 py-1.5 shadow-md backdrop-blur-md"
        >
          <span className="h-2.5 w-2.5 rounded-full bg-champagne-200 shadow-[0_0_10px_rgba(245,226,184,0.8)]" />
          <span className="font-editorial text-2xl font-semibold italic tracking-wide text-ivory-100">
            Roselle
          </span>
        </a>

        {/* Centered Floating Nav Links */}
        <nav className="hidden items-center gap-1 rounded-full border border-white/15 bg-[#260910]/85 px-2 py-1.5 text-[11px] uppercase tracking-[0.2em] text-ivory-100/90 shadow-lg backdrop-blur-md md:flex">
          <a
            href="#hero"
            className="rounded-full bg-ivory-100 px-4 py-1 font-semibold text-velvet-950 transition"
          >
            Sale
          </a>
          <a
            href="#scrollytelling"
            className="rounded-full px-3.5 py-1 transition hover:bg-white/10"
          >
            Inside
          </a>
          <a
            href="#muses"
            className="rounded-full px-3.5 py-1 transition hover:bg-white/10"
          >
            Muses
          </a>
          <a
            href="#pick-your-pout"
            className="rounded-full px-3.5 py-1 transition hover:bg-white/10"
          >
            Shop
          </a>
          <a
            href="#on-the-lips"
            className="rounded-full px-3.5 py-1 transition hover:bg-white/10"
          >
            Reels
          </a>
          <a
            href="#find-your-match"
            className="rounded-full px-3.5 py-1 transition hover:bg-white/10"
          >
            Finder
          </a>
        </nav>

        {/* Right Action Pill */}
        <button
          type="button"
          onClick={onReplayIntro}
          className="inline-flex items-center gap-1.5 rounded-full bg-crimson-500 px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-ivory-100 shadow-[0_8px_24px_rgba(0,0,0,0.35)] transition hover:bg-crimson-400"
        >
          <RotateCcw className="h-3 w-3" />
          <span>Replay Intro</span>
        </button>
      </div>
    </header>
  );
}
