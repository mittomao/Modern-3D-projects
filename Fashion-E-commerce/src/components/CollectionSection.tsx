'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, ArrowUpRight } from 'lucide-react';
import { COLLECTION_ITEMS as FALLBACK_COLLECTION } from '@/data/mockData';
import { useCurrency } from '@/context/CurrencyContext';
import { useCart } from '@/context/CartContext';
import type { Product } from '@/types';
import { PerspectiveTilt } from './PerspectiveTilt';
import { MagneticButton } from './MagneticButton';
import { EditorialReveal } from './EditorialReveal';
import { EditorialImage } from './EditorialImage';

interface CollectionSectionProps {
  items?: Product[];
  showViewAllLink?: boolean;
}

const CATEGORIES = ['ALL', 'OUTERWEAR', 'TAILORING', 'DRESSES', 'KNITWEAR', 'LEATHER GOODS'];

export function CollectionSection({
  items = FALLBACK_COLLECTION,
  showViewAllLink = true,
}: CollectionSectionProps) {
  const { formatCents } = useCurrency();
  const { addToBag, openQuickView } = useCart();
  const [activeCategory, setActiveCategory] = useState('ALL');
  const [addedIds, setAddedIds] = useState<Record<string, boolean>>({});

  const filteredItems = useMemo(() => {
    if (activeCategory === 'ALL') return items;
    return items.filter((item) => item.category.toUpperCase() === activeCategory);
  }, [activeCategory, items]);

  const handleQuickAdd = (product: Product, el: HTMLElement) => {
    const rect = el.getBoundingClientRect();
    addToBag(
      product,
      'M',
      { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 },
      'collection'
    );
    setAddedIds((prev) => ({ ...prev, [product.id]: true }));
    window.setTimeout(() => {
      setAddedIds((prev) => ({ ...prev, [product.id]: false }));
    }, 950);
  };

  return (
    <section id="collection" className="py-20 md:py-28 bg-[#F6F5F1]">
      <div className="max-w-[1440px] mx-auto px-5 md:px-10">
        <EditorialReveal className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div>
            <p className="text-[10px] tracking-[0.26em] text-[#6E6A63] uppercase">
              AUTUMN / WINTER 26
            </p>
            <h2 className="font-serif text-3xl md:text-5xl font-normal text-[#181818] mt-2">
              Selected Archive
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-4 md:gap-6">
            {CATEGORIES.map((cat) => {
              const active = activeCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setActiveCategory(cat)}
                  className={`relative pb-1.5 text-[10px] tracking-[0.2em] uppercase transition-colors cursor-pointer ${
                    active ? 'text-[#181818] font-medium' : 'text-[#8C8275] hover:text-[#181818]'
                  }`}
                >
                  <span>{cat}</span>
                  {active && (
                    <motion.span
                      layoutId="archive-category-underline"
                      transition={{ type: 'spring', stiffness: 440, damping: 32 }}
                      className="absolute left-0 right-0 bottom-0 h-[1px] bg-[#181818]"
                    />
                  )}
                </button>
              );
            })}
            {showViewAllLink && (
              <Link
                href="/collection"
                className="inline-flex items-center gap-1 pb-1.5 text-[10px] tracking-[0.2em] uppercase text-[#181818] border-b border-[#181818] hover:opacity-70 transition-opacity"
              >
                <span>FULL CATALOG</span>
                <ArrowUpRight className="w-3 h-3 stroke-[1.5]" />
              </Link>
            )}
          </div>
        </EditorialReveal>

        <motion.div layout className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-14">
          <AnimatePresence mode="popLayout">
            {filteredItems.map((item, idx) => {
              const isAdded = Boolean(addedIds[item.id]);
              return (
                <motion.article
                  key={item.id}
                  layout
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 12, scale: 0.98 }}
                  viewport={{ once: true, amount: 0.12 }}
                  transition={{
                    duration: 0.55,
                    delay: Math.min(idx, 5) * 0.055,
                    ease: [0.22, 1, 0.36, 1],
                    layout: { duration: 0.38, ease: [0.22, 1, 0.36, 1] },
                  }}
                  data-cursor="VIEW"
                  className="group flex flex-col"
                >
                  <div
                    onClick={() => openQuickView(item)}
                    className="relative h-[340px] sm:h-[370px] xl:h-[400px] overflow-hidden flex items-center justify-center bg-[#EFECE6]/55 border border-[#E5E2DC]/75 p-6 transition-colors duration-400 group-hover:bg-[#ECE8DF]/80 cursor-pointer"
                  >
                    <PerspectiveTilt maxTilt={5} lift={8} className="w-full h-full">
                      <EditorialImage
                        src={item.image}
                        alt={item.name}
                        className="max-h-full max-w-full w-auto h-auto garment-cutout group-hover:drop-shadow-[0_20px_24px_rgba(24,24,24,0.14)]"
                      />
                    </PerspectiveTilt>

                    <MagneticButton
                      type="button"
                      strength={4}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleQuickAdd(item, e.currentTarget);
                      }}
                      className="absolute bottom-4 right-4 bg-[#F6F5F1]/92 backdrop-blur-sm border border-[#181818] text-[#181818] hover:bg-[#181818] hover:text-[#F6F5F1] px-4 py-2 text-[10px] tracking-[0.22em] font-medium uppercase transition-colors duration-250 inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      {isAdded ? (
                        <>
                          <Check className="w-3 h-3" />
                          <span>ADDED (M)</span>
                        </>
                      ) : (
                        <span>QUICK ADD · M</span>
                      )}
                    </MagneticButton>
                  </div>

                  <div className="mt-4 flex items-start justify-between gap-4">
                    <Link
                      href={`/product/${item.slug}`}
                      className="text-left group/title"
                    >
                      <h3 className="text-sm font-medium text-[#181818] group-hover/title:underline underline-offset-4">
                        {item.name}
                      </h3>
                      <p className="text-[11px] text-[#6E6A63] mt-0.5">
                        {item.color} · {item.material}
                      </p>
                    </Link>
                    <span className="text-sm text-[#181818] shrink-0">
                      {formatCents(item.priceCents)}
                    </span>
                  </div>
                </motion.article>
              );
            })}
          </AnimatePresence>
        </motion.div>
      </div>
    </section>
  );
}
