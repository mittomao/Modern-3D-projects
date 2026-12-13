'use client';

import { useState } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { ShoppingBag, Search, Menu, X } from 'lucide-react';
import { BRAND_NAME } from '@/data/mockData';
import { CURRENCIES, useCurrency } from '@/context/CurrencyContext';
import { MagneticButton } from './MagneticButton';
import { ScrollProgressBar } from './ScrollProgressBar';

interface HeaderProps {
  bagCount: number;
  bagPulseKey: number;
  onOpenCart: () => void;
  onOpenSearch: () => void;
}

const NAV_LINKS = [
  { label: 'LOOKBOOK', href: '/#lookbook' },
  { label: 'THE RAIL', href: '/#the-rail' },
  { label: 'ATELIER', href: '/#atelier' },
  { label: 'COLLECTION', href: '/collection' },
];

export function Header({ bagCount, bagPulseKey, onOpenCart, onOpenSearch }: HeaderProps) {
  const { currency, setCurrency } = useCurrency();
  const [showAnnouncement, setShowAnnouncement] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="sticky top-0 z-40 w-full">
      {/* Ultra-Minimalist International Announcement Bar */}
      <AnimatePresence initial={false}>
        {showAnnouncement && (
          <motion.div
            initial={{ height: 32, opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="bg-[#181818] text-[#F6F5F1] overflow-hidden"
          >
            <div className="max-w-[1440px] mx-auto px-5 md:px-10 h-8 flex items-center justify-between text-[9px] tracking-[0.22em] uppercase">
              <span className="hidden sm:inline text-[#A6A097]">MILAN · PARIS · TOKYO</span>
              <span className="mx-auto sm:mx-0 text-center">
                COMPLIMENTARY DHL EXPRESS SHIPPING OVER €450 · DUTIES & TAXES INCLUDED
              </span>
              <button
                type="button"
                onClick={() => setShowAnnouncement(false)}
                aria-label="Dismiss announcement"
                className="text-[#A6A097] hover:text-[#F6F5F1] transition-colors cursor-pointer p-1 -mr-1"
              >
                <X className="w-3 h-3 stroke-[1.5]" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Sticky Editorial Header */}
      <header className="w-full bg-[#F6F5F1]/90 backdrop-blur-md border-b border-[#E5E2DC]">
        <div className="max-w-[1440px] mx-auto px-5 md:px-10 h-16 md:h-[72px] grid grid-cols-3 items-center">
          {/* Left Navigation (Desktop) / Menu Trigger (Mobile) */}
          <div className="flex items-center">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open menu"
              className="lg:hidden p-2 -ml-2 text-[#181818] cursor-pointer"
            >
              <Menu className="w-4 h-4 stroke-[1.5]" />
            </button>

            <nav aria-label="Primary" className="hidden lg:flex items-center gap-6 xl:gap-7">
              {NAV_LINKS.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="group relative py-1 text-[10px] font-medium tracking-[0.2em] text-[#6E6A63] hover:text-[#181818] transition-colors duration-300 whitespace-nowrap"
                >
                  <span>{link.label}</span>
                  <span className="absolute left-0 bottom-0 h-[1px] w-full bg-[#181818] origin-left scale-x-0 group-hover:scale-x-100 transition-transform duration-300 ease-out" />
                </Link>
              ))}
            </nav>
          </div>

          {/* Center Brand Logo */}
          <div className="flex justify-center">
            <Link
              href="/"
              className="font-serif text-xl md:text-2xl font-medium tracking-[0.36em] text-[#181818] pl-[0.36em] select-none hover:opacity-70 transition-opacity duration-300"
            >
              {BRAND_NAME}
            </Link>
          </div>

          {/* Right Utilities: Currency + Search + Magnetic Bag */}
          <div className="flex items-center justify-end gap-3 md:gap-5">
            {/* Multi-Currency Selector */}
            <label className="hidden sm:inline-flex items-center">
              <span className="sr-only">Currency</span>
              <select
                value={currency}
                onChange={(e) => setCurrency(e.target.value as typeof currency)}
                aria-label="Select currency"
                className="bg-transparent text-[10px] font-medium tracking-[0.18em] text-[#6E6A63] hover:text-[#181818] focus:outline-none cursor-pointer uppercase pr-1"
              >
                {CURRENCIES.map((c) => (
                  <option key={c.code} value={c.code} className="bg-[#F6F5F1] text-[#181818]">
                    {c.label}
                  </option>
                ))}
              </select>
            </label>

            {/* Search Trigger */}
            <button
              type="button"
              onClick={onOpenSearch}
              aria-label="Search collection"
              className="inline-flex items-center gap-1.5 text-[10px] font-medium tracking-[0.2em] text-[#6E6A63] hover:text-[#181818] transition-colors py-1.5 cursor-pointer"
            >
              <Search className="w-3.5 h-3.5 stroke-[1.5]" />
              <span className="hidden md:inline">SEARCH</span>
            </button>

            {/* Magnetic Bag Button */}
            <motion.div
              key={bagPulseKey}
              initial={bagPulseKey > 0 ? { scale: 1.14 } : false}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', stiffness: 420, damping: 20 }}
            >
              <MagneticButton
                type="button"
                strength={4}
                onClick={onOpenCart}
                className="inline-flex items-center gap-2 text-[10px] md:text-[11px] font-medium tracking-[0.2em] text-[#181818] py-2 pl-2 pr-1 cursor-pointer hover:opacity-70 transition-opacity whitespace-nowrap"
                aria-label={`Open shopping bag with ${bagCount} items`}
              >
                <ShoppingBag className="w-3.5 h-3.5 stroke-[1.5] text-[#181818]" />
                <span>BAG ({bagCount})</span>
              </MagneticButton>
            </motion.div>
          </div>
        </div>
        <ScrollProgressBar />
      </header>

      {/* Mobile Drawer Menu */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileMenuOpen(false)}
              className="fixed inset-0 z-50 bg-[#181818]/30 backdrop-blur-[2px] lg:hidden"
            />
            <motion.div
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', stiffness: 320, damping: 32 }}
              className="fixed top-0 left-0 bottom-0 z-50 w-[290px] bg-[#F6F5F1] border-r border-[#E5E2DC] p-6 flex flex-col justify-between lg:hidden"
            >
              <div>
                <div className="flex items-center justify-between pb-6 border-b border-[#E5E2DC]">
                  <span className="font-serif text-lg tracking-[0.34em] text-[#181818]">
                    {BRAND_NAME}
                  </span>
                  <button
                    type="button"
                    onClick={() => setMobileMenuOpen(false)}
                    aria-label="Close menu"
                    className="p-1 text-[#6E6A63] hover:text-[#181818]"
                  >
                    <X className="w-4 h-4 stroke-[1.5]" />
                  </button>
                </div>
                <nav className="flex flex-col gap-5 mt-8">
                  {NAV_LINKS.map((link) => (
                    <Link
                      key={link.href}
                      href={link.href}
                      onClick={() => setMobileMenuOpen(false)}
                      className="text-xs tracking-[0.24em] text-[#181818] uppercase py-1"
                    >
                      {link.label}
                    </Link>
                  ))}
                </nav>
              </div>

              <div className="pt-6 border-t border-[#E5E2DC]">
                <p className="text-[10px] tracking-[0.2em] text-[#6E6A63] uppercase mb-3">
                  CURRENCY
                </p>
                <div className="flex gap-2">
                  {CURRENCIES.map((c) => (
                    <button
                      key={c.code}
                      type="button"
                      onClick={() => setCurrency(c.code)}
                      className={`px-3 py-1.5 text-[10px] tracking-[0.16em] border cursor-pointer ${
                        currency === c.code
                          ? 'bg-[#181818] text-[#F6F5F1] border-[#181818]'
                          : 'border-[#E5E2DC] text-[#6E6A63]'
                      }`}
                    >
                      {c.label}
                    </button>
                  ))}
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
