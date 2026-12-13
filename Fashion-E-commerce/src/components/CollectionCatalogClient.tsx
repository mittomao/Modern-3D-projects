'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { Check } from 'lucide-react';
import { useCurrency } from '@/context/CurrencyContext';
import { useCart } from '@/context/CartContext';
import { PerspectiveTilt } from '@/components/PerspectiveTilt';
import { MagneticButton } from '@/components/MagneticButton';
import { EditorialImage } from '@/components/EditorialImage';
import type { Product } from '@/types';

const CATEGORIES = ['ALL', 'OUTERWEAR', 'TAILORING', 'DRESSES', 'KNITWEAR', 'SHIRTING', 'LEATHER GOODS'];

type SortOption = 'featured' | 'price-asc' | 'price-desc';

export function CollectionCatalogClient({ products }: { products: Product[] }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { formatCents } = useCurrency();
  const { addToBag, openQuickView } = useCart();

  const initialCat = (searchParams.get('category') ?? 'ALL').toUpperCase();
  const initialSort = (searchParams.get('sort') as SortOption | null) ?? 'featured';

  const [category, setCategory] = useState(
    CATEGORIES.includes(initialCat) ? initialCat : 'ALL'
  );
  const [sort, setSort] = useState<SortOption>(initialSort);
  const [addedIds, setAddedIds] = useState<Record<string, boolean>>({});

  const updateQuery = (nextCat: string, nextSort: SortOption) => {
    const params = new URLSearchParams();
    if (nextCat !== 'ALL') params.set('category', nextCat.toLowerCase());
    if (nextSort !== 'featured') params.set('sort', nextSort);
    const qs = params.toString();
    router.replace(qs ? `/collection?${qs}` : '/collection', { scroll: false });
  };

  const filtered = useMemo(() => {
    const base =
      category === 'ALL'
        ? [...products]
        : products.filter((p) => p.category.toUpperCase() === category);

    if (sort === 'price-asc') base.sort((a, b) => a.priceCents - b.priceCents);
    if (sort === 'price-desc') base.sort((a, b) => b.priceCents - a.priceCents);
    return base;
  }, [products, category, sort]);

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
    <div className="max-w-[1440px] mx-auto px-5 md:px-10 py-14 md:py-20">
      <div className="pb-8 border-b border-[#E5E2DC] flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div>
          <p className="text-[10px] tracking-[0.26em] text-[#6E6A63] uppercase">
            AUTUMN / WINTER 26 · COMPLETE CATALOG
          </p>
          <h1 className="font-serif text-4xl md:text-6xl font-normal text-[#181818] mt-2">
            The Collection
          </h1>
        </div>

        <div className="flex flex-wrap items-center justify-between lg:justify-end gap-5">
          <div className="flex flex-wrap items-center gap-4">
            {CATEGORIES.map((cat) => {
              const active = category === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => {
                    setCategory(cat);
                    updateQuery(cat, sort);
                  }}
                  className={`relative pb-1.5 text-[10px] tracking-[0.2em] uppercase transition-colors cursor-pointer ${
                    active
                      ? 'text-[#181818] font-medium'
                      : 'text-[#8C8275] hover:text-[#181818]'
                  }`}
                >
                  <span>{cat}</span>
                  {active && (
                    <motion.span
                      layoutId="catalog-category-underline"
                      transition={{ type: 'spring', stiffness: 440, damping: 32 }}
                      className="absolute left-0 right-0 bottom-0 h-[1px] bg-[#181818]"
                    />
                  )}
                </button>
              );
            })}
          </div>

          <select
            value={sort}
            onChange={(e) => {
              const nextSort = e.target.value as SortOption;
              setSort(nextSort);
              updateQuery(category, nextSort);
            }}
            aria-label="Sort collection"
            className="h-9 px-3 bg-transparent border border-[#E5E2DC] text-[10px] tracking-[0.18em] uppercase text-[#181818] focus:outline-none cursor-pointer"
          >
            <option value="featured" className="bg-[#F6F5F1]">SORT: FEATURED</option>
            <option value="price-asc" className="bg-[#F6F5F1]">PRICE: LOW TO HIGH</option>
            <option value="price-desc" className="bg-[#F6F5F1]">PRICE: HIGH TO LOW</option>
          </select>
        </div>
      </div>

      <p className="text-[10px] tracking-[0.22em] uppercase text-[#8C8275] mt-6 mb-8">
        SHOWING {filtered.length} GARMENT{filtered.length === 1 ? '' : 'S'}
      </p>

      <motion.div layout className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-14">
        <AnimatePresence mode="popLayout">
          {filtered.map((item, idx) => {
            const isAdded = Boolean(addedIds[item.id]);
            return (
              <motion.article
                key={item.id}
                layout
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 12, scale: 0.98 }}
                transition={{
                  duration: 0.52,
                  delay: Math.min(idx, 5) * 0.05,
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
                      priority={idx < 3}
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
                  <Link href={`/product/${item.slug}`} className="group/title">
                    <h2 className="text-sm font-medium text-[#181818] group-hover/title:underline underline-offset-4">
                      {item.name}
                    </h2>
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
  );
}
