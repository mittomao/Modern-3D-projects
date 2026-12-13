import { useEffect, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const CHAPTERS = [
  { id: 'hero', label: 'Sale' },
  { id: 'scrollytelling', label: 'The Craft' },
  { id: 'muses', label: 'Muses' },
  { id: 'feel-the-velvet', label: 'Velvet' },
  { id: 'pick-your-pout', label: 'Shop' },
  { id: 'on-the-lips', label: 'Reels' },
  { id: 'find-your-match', label: 'Finder' },
  { id: 'atelier-finale', label: 'Atelier' },
] as const;

export function ChapterRail() {
  const [activeId, setActiveId] = useState<string>('hero');

  useEffect(() => {
    const triggers: ScrollTrigger[] = [];

    const timer = window.setTimeout(() => {
      CHAPTERS.forEach(({ id }) => {
        const el = document.getElementById(id);
        if (!el) return;

        const st = ScrollTrigger.create({
          trigger: el,
          start: 'top 45%',
          end: 'bottom 45%',
          onEnter: () => setActiveId(id),
          onEnterBack: () => setActiveId(id),
        });
        triggers.push(st);
      });
    }, 220);

    return () => {
      window.clearTimeout(timer);
      triggers.forEach((t) => t.kill());
    };
  }, []);

  return (
    <aside
      aria-label="Page chapters"
      className="fixed top-1/2 right-4 z-40 hidden -translate-y-1/2 flex-col items-end gap-2 rounded-2xl border border-white/15 bg-[#260910]/70 px-2.5 py-3 shadow-lg backdrop-blur-md lg:flex"
    >
      {CHAPTERS.map((ch, idx) => {
        const isActive = activeId === ch.id;
        return (
          <a
            key={ch.id}
            href={`#${ch.id}`}
            aria-label={`Jump to ${ch.label}`}
            className="group flex items-center gap-2.5 py-0.5"
          >
            <span
              className={`text-[9px] uppercase tracking-[0.22em] transition-all duration-300 ${
                isActive
                  ? 'translate-x-0 text-champagne-200 opacity-100'
                  : 'translate-x-2 text-ivory-100/70 opacity-0 group-hover:translate-x-0 group-hover:opacity-100'
              }`}
            >
              {String(idx + 1).padStart(2, '0')} {ch.label}
            </span>
            <span
              className={`block rounded-full transition-all duration-300 ${
                isActive
                  ? 'h-5 w-1.5 bg-champagne-200 shadow-[0_0_12px_rgba(245,226,184,0.85)]'
                  : 'h-1.5 w-1.5 bg-white/35 group-hover:bg-ivory-100/80'
              }`}
            />
          </a>
        );
      })}
    </aside>
  );
}
