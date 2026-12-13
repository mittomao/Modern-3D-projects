'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, X, ArrowUpRight } from 'lucide-react';
import { LOOKS, RAIL_ITEMS } from '../data/mockData';
import { useCurrency } from '../context/CurrencyContext';
import type { Product } from '../types';

interface SearchOverlayProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectProduct: (product: Product) => void;
}

const SUGGESTED_TERMS = ['Cashmere', 'Silk', 'Virgin Wool', 'Blazer', 'Trench', 'Leather'];

export function SearchOverlay({ isOpen, onClose, onSelectProduct }: SearchOverlayProps) {
  const { formatPrice } = useCurrency();
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement | null>(null);

  // Deduplicated catalog of all products across Looks & The Rail
  const allProducts = useMemo(() => {
    const map = new Map<string, Product>();
    [...RAIL_ITEMS, ...LOOKS.flatMap((l) => l.items)].forEach((p) => {
      if (!map.has(p.name)) map.set(p.name, p);
    });
    return Array.from(map.values());
  }, []);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return allProducts.slice(0, 6);
    return allProducts.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.material.toLowerCase().includes(q) ||
        p.color.toLowerCase().includes(q)
    );
  }, [query, allProducts]);

  useEffect(() => {
    if (isOpen) {
      window.setTimeout(() => inputRef.current?.focus(), 80);
    } else {
      setQuery('');
    }
  }, [isOpen]);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (isOpen) onClose();
      } else if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-50 bg-[#181818]/35 backdrop-blur-xs"
          />

          <motion.div
            initial={{ opacity: 0, y: -24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="fixed top-0 left-0 right-0 z-50 bg-[#F6F5F1] border-b border-[#E5E2DC] shadow-[0_24px_60px_rgba(24,24,24,0.1)]"
          >
            <div className="max-w-[1180px] mx-auto px-5 md:px-10 py-8 md:py-10">
              {/* Search Input Bar */}
              <div className="flex items-center gap-4 pb-4 border-b border-[#181818]">
                <Search className="w-4 h-4 stroke-[1.5] text-[#6E6A63] shrink-0" />
                <input
                  ref={inputRef}
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search garments, fabrics, or silhouettes..."
                  className="w-full bg-transparent text-base md:text-lg font-serif text-[#181818] placeholder:text-[#8C8275] focus:outline-none"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => setQuery('')}
                    className="text-[10px] tracking-[0.2em] uppercase text-[#6E6A63] hover:text-[#181818] cursor-pointer"
                  >
                    CLEAR
                  </button>
                )}
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close search"
                  className="p-1 text-[#6E6A63] hover:text-[#181818] cursor-pointer"
                >
                  <X className="w-4 h-4 stroke-[1.5]" />
                </button>
              </div>

              {/* Suggested Material Tags */}
              <div className="flex flex-wrap items-center gap-2 mt-4">
                <span className="text-[9px] tracking-[0.22em] uppercase text-[#8C8275] mr-1">
                  POPULAR:
                </span>
                {SUGGESTED_TERMS.map((term) => (
                  <button
                    key={term}
                    type="button"
                    onClick={() => setQuery(term)}
                    className="px-2.5 py-1 border border-[#E5E2DC] hover:border-[#181818] text-[10px] tracking-[0.14em] text-[#6E6A63] hover:text-[#181818] transition-colors cursor-pointer"
                  >
                    {term}
                  </button>
                ))}
              </div>

              {/* Results Grid */}
              <div className="mt-8">
                <p className="text-[10px] tracking-[0.22em] uppercase text-[#6E6A63] mb-4">
                  {query.trim()
                    ? `${results.length} RESULT${results.length === 1 ? '' : 'S'} FOUND`
                    : 'CURATED ATELIER PIECES'}
                </p>

                {results.length === 0 ? (
                  <p className="py-10 text-center font-serif text-xl text-[#6E6A63]">
                    No garments match &ldquo;{query}&rdquo;.
                  </p>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-4 max-h-[52vh] overflow-y-auto pr-1">
                    {results.map((product) => (
                      <button
                        key={product.id}
                        type="button"
                        onClick={() => {
                          onSelectProduct(product);
                          onClose();
                        }}
                        className="group text-left flex flex-col cursor-pointer"
                      >
                        <div className="aspect-[3/4] w-full bg-[#EFECE6]/60 border border-[#E5E2DC]/80 group-hover:border-[#181818] p-2.5 flex items-center justify-center transition-colors">
                          <img
                            src={product.image}
                            alt={product.name}
                            className="w-full h-full garment-cutout transition-transform duration-500 group-hover:scale-105"
                          />
                        </div>
                        <div className="mt-2.5 flex items-start justify-between gap-1">
                          <p className="text-[11px] font-medium text-[#181818] leading-snug line-clamp-2">
                            {product.name}
                          </p>
                          <ArrowUpRight className="w-3 h-3 text-[#8C8275] shrink-0 opacity-0 group-hover:opacity-100 transition-opacity mt-0.5" />
                        </div>
                        <p className="text-[10px] text-[#6E6A63] mt-0.5">
                          {formatPrice(product.price)}
                        </p>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
