import { useId } from 'react';

export function GiantFooter() {
  const uid = useId().replace(/:/g, '');
  const wordmarkGradId = `${uid}-wordmark`;

  return (
    <footer className="overflow-hidden bg-velvet-deep pt-16 text-ivory-100 md:pt-24">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        {/* Symmetric Split Editorial Navigation (Video-Matched) */}
        <div className="grid grid-cols-2 gap-8 border-b border-white/12 pb-12 sm:grid-cols-3">
          <ul className="space-y-2.5 font-editorial text-2xl font-medium tracking-wide text-ivory-100/90 sm:text-3xl">
            <li>
              <a href="#hero" className="transition hover:text-champagne-200">
                SALE
              </a>
            </li>
            <li>
              <a
                href="#pick-your-pout"
                className="transition hover:text-champagne-200"
              >
                SHOP
              </a>
            </li>
            <li>
              <a
                href="#find-your-match"
                className="transition hover:text-champagne-200"
              >
                FINDER
              </a>
            </li>
          </ul>

          <div className="hidden flex-col items-center justify-center text-center sm:flex">
            <p className="text-[10px] uppercase tracking-[0.32em] text-champagne-200/80">
              Maison Roselle • Paris
            </p>
            <p className="mt-2 max-w-xs text-xs leading-relaxed text-blush-200/70">
              24 Rue Saint-Honoré • Procedural 3D &amp; Pure Vector Frontend Demo
            </p>
          </div>

          <ul className="space-y-2.5 text-right font-editorial text-2xl font-medium tracking-wide text-ivory-100/90 sm:text-3xl">
            <li>
              <a
                href="#scrollytelling"
                className="transition hover:text-champagne-200"
              >
                INSIDE
              </a>
            </li>
            <li>
              <a
                href="#on-the-lips"
                className="transition hover:text-champagne-200"
              >
                REELS
              </a>
            </li>
            <li>
              <a href="#muses" className="transition hover:text-champagne-200">
                THE EDIT
              </a>
            </li>
          </ul>
        </div>
      </div>

      {/* Full-Width Giant Italic Wordmark */}
      <div className="mt-4 w-full select-none px-2 sm:px-4">
        <svg
          viewBox="0 0 1200 280"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="block h-auto w-full"
          role="img"
          aria-label="Roselle"
        >
          <defs>
            <linearGradient id={wordmarkGradId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FAF4EE" stopOpacity="0.98" />
              <stop offset="60%" stopColor="#E8CFA0" stopOpacity="0.65" />
              <stop offset="100%" stopColor="#3B0714" stopOpacity="0.22" />
            </linearGradient>
          </defs>
          <text
            x="600"
            y="232"
            textAnchor="middle"
            fill={`url(#${wordmarkGradId})`}
            fontFamily="Cormorant Garamond, Georgia, serif"
            fontSize="310"
            fontStyle="italic"
            fontWeight="600"
            letterSpacing="-6"
          >
            Roselle
          </text>
        </svg>
      </div>
    </footer>
  );
}
