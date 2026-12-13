import { useState } from 'react';
import { Menu, ShoppingBag, X } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { useCart } from '../context/CartContext';
import { useSmoothScroll } from './SmoothScrollProvider';

const NAV_LINKS = [
  { label: 'FLAVORS', href: '#hero' },
  { label: 'INSIDE', href: '#story' },
  { label: 'RANGE', href: '#grab' },
  { label: 'BUILD A BOX', href: '#pack' },
];

export function LaysLogo({ className = 'h-9 w-9' }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-label="Lay's Logo">
      <defs>
        <radialGradient id="laysSun" cx="35%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#FFF275" />
          <stop offset="60%" stopColor="#FFD200" />
          <stop offset="100%" stopColor="#E09F00" />
        </radialGradient>
      </defs>
      <circle cx="32" cy="32" r="28" fill="url(#laysSun)" stroke="#FFFFFF" strokeWidth="2.5" />
      <rect x="3" y="21" width="58" height="20" rx="5" fill="#D61F26" stroke="#FFFFFF" strokeWidth="1.8" />
      <text
        x="32"
        y="35"
        textAnchor="middle"
        fill="#FFFFFF"
        fontFamily="Georgia, serif"
        fontStyle="italic"
        fontWeight="900"
        fontSize="16"
      >
        Lay&apos;s
      </text>
    </svg>
  );
}

export function Navbar() {
  const { totalCount, openCart } = useCart();
  const { scrollTo } = useSmoothScroll();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLinkClick = (href: string) => {
    setMobileOpen(false);
    scrollTo(href);
  };

  return (
    <header className="fixed top-0 left-0 right-0 z-50 px-4 py-4 sm:px-8">
      <div className="mx-auto flex max-w-7xl items-center justify-between rounded-full border border-white/15 bg-black/35 px-4 py-2 backdrop-blur-xl shadow-[0_12px_40px_rgba(0,0,0,0.25)]">
        <a
          href="#hero"
          onClick={(e) => {
            e.preventDefault();
            handleLinkClick('#hero');
          }}
          className="flex items-center gap-2.5"
        >
          <LaysLogo className="h-9 w-9 transition-transform duration-300 hover:scale-105" />
          <span className="hidden sm:inline text-xs font-bold tracking-[0.2em] uppercase text-white">
            CRUNCH LAB
          </span>
        </a>

        <nav className="hidden md:flex items-center gap-7">
          {NAV_LINKS.map((link) => (
            <button
              key={link.href}
              type="button"
              onClick={() => handleLinkClick(link.href)}
              className="text-[11px] font-semibold tracking-[0.2em] uppercase text-white/80 transition hover:text-[#FFD200] cursor-pointer"
            >
              {link.label}
            </button>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={openCart}
            className="flex items-center gap-2 rounded-full bg-[#FFD200] px-4 py-2 text-[11px] font-extrabold tracking-[0.14em] uppercase text-[#111111] transition hover:bg-white cursor-pointer"
          >
            <ShoppingBag className="h-3.5 w-3.5" />
            <span>BAG</span>
            <span className="tabular-nums">({totalCount})</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Toggle menu"
            className="flex md:hidden h-9 w-9 items-center justify-center rounded-full border border-white/20 text-white cursor-pointer"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            className="mt-2 rounded-3xl border border-white/15 bg-[#121215]/95 p-5 backdrop-blur-xl md:hidden"
          >
            <div className="flex flex-col gap-3">
              {NAV_LINKS.map((link) => (
                <button
                  key={link.href}
                  type="button"
                  onClick={() => handleLinkClick(link.href)}
                  className="py-2 text-left font-display text-2xl tracking-wide text-white hover:text-[#FFD200] cursor-pointer"
                >
                  {link.label}
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
