import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const CHAPTERS = [
  { id: 'hero', label: '01 FLAVORS' },
  { id: 'story', label: '02 INSIDE' },
  { id: 'grab', label: '03 RANGE' },
  { id: 'pack', label: '04 3-PACK' },
  { id: 'crunch', label: '05 CRUNCH' },
  { id: 'faq', label: '06 Q&A' },
];

interface ScrollContextValue {
  scrollTo: (target: string) => void;
  refreshScroll: () => void;
}

const ScrollContext = createContext<ScrollContextValue>({
  scrollTo: () => {},
  refreshScroll: () => {},
});

export function useSmoothScroll() {
  return useContext(ScrollContext);
}

export function SmoothScrollProvider({
  children,
  ready = true,
}: {
  children: ReactNode;
  ready?: boolean;
}) {
  const progressRef = useRef<HTMLDivElement>(null);
  const lenisRef = useRef<Lenis | null>(null);
  const [activeChapter, setActiveChapter] = useState('hero');

  const refreshScroll = useCallback(() => {
    ScrollTrigger.sort();
    ScrollTrigger.refresh();
  }, []);

  const scrollTo = useCallback((target: string) => {
    const el = document.querySelector(target) as HTMLElement | null;
    if (!el) return;
    if (lenisRef.current) {
      lenisRef.current.scrollTo(el, { duration: 1.25 });
    } else {
      el.scrollIntoView();
    }
  }, []);

  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      wheelMultiplier: 0.95,
    });
    lenisRef.current = lenis;

    lenis.on('scroll', ScrollTrigger.update);

    const tick = (time: number) => {
      lenis.raf(time * 1000);
    };

    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    const ctx = gsap.context(() => {
      if (progressRef.current) {
        gsap.to(progressRef.current, {
          scaleX: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: document.documentElement,
            start: 'top top',
            end: 'bottom bottom',
            scrub: true,
            invalidateOnRefresh: true,
          },
        });
      }

      CHAPTERS.forEach((chap) => {
        const el = document.getElementById(chap.id);
        if (!el) return;
        ScrollTrigger.create({
          trigger: el,
          start: 'top 55%',
          end: 'bottom 55%',
          onEnter: () => setActiveChapter(chap.id),
          onEnterBack: () => setActiveChapter(chap.id),
        });
      });
    });

    document.fonts?.ready.then(() => {
      ScrollTrigger.sort();
      ScrollTrigger.refresh();
    });

    return () => {
      ctx.revert();
      gsap.ticker.remove(tick);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (!ready) return;
    const id = window.setTimeout(() => {
      ScrollTrigger.sort();
      ScrollTrigger.refresh();
    }, 120);
    return () => window.clearTimeout(id);
  }, [ready]);

  return (
    <ScrollContext.Provider value={{ scrollTo, refreshScroll }}>
      {/* 2px top scroll progress bar */}
      <div className="fixed top-0 left-0 right-0 z-[70] h-[2px] bg-white/10 pointer-events-none">
        <div
          ref={progressRef}
          className="h-full w-full origin-left scale-x-0 bg-[#FFD200] will-change-transform"
        />
      </div>

      {/* Fixed right-side ChapterRail */}
      <nav
        aria-label="Chapter navigation"
        className="fixed right-4 top-1/2 -translate-y-1/2 z-40 hidden xl:flex flex-col items-end gap-2.5 pointer-events-auto"
      >
        {CHAPTERS.map((chap) => {
          const isActive = activeChapter === chap.id;
          return (
            <button
              key={chap.id}
              type="button"
              onClick={() => scrollTo(`#${chap.id}`)}
              className="group flex items-center gap-2.5 py-0.5 text-right cursor-pointer"
            >
              <span
                className={`text-[10px] font-semibold tracking-[0.18em] uppercase transition-all duration-300 tabular-nums ${
                  isActive
                    ? 'text-[#FFD200] opacity-100 translate-x-0'
                    : 'text-white/50 opacity-0 group-hover:opacity-100 translate-x-2 group-hover:translate-x-0 mix-blend-difference'
                }`}
              >
                {chap.label}
              </span>
              <span
                className={`block rounded-full transition-all duration-300 ${
                  isActive
                    ? 'w-5 h-1.5 bg-[#FFD200]'
                    : 'w-1.5 h-1.5 bg-white/35 group-hover:bg-white/80 mix-blend-difference'
                }`}
              />
            </button>
          );
        })}
      </nav>

      {children}
    </ScrollContext.Provider>
  );
}
