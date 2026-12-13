'use client';

import { useState, useRef } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, ArrowRight, Check, ExternalLink } from 'lucide-react';
import { LOOKS as FALLBACK_LOOKS } from '@/data/mockData';
import { useCurrency } from '@/context/CurrencyContext';
import { useCart } from '@/context/CartContext';
import { SIZES, type Look, type Product, type Size } from '@/types';
import { MagneticButton } from './MagneticButton';
import { PerspectiveTilt } from './PerspectiveTilt';

const Lookbook3DStage = dynamic(
  () => import('./Lookbook3DStage').then((m) => m.Lookbook3DStage),
  {
    ssr: false,
    loading: () => (
      <div className="w-full h-[470px] sm:h-[550px] lg:h-[630px] flex flex-col items-center justify-center gap-5 px-6">
        <div className="w-44 sm:w-52 h-[330px] sm:h-[400px] vela-shimmer border border-[#E5E2DC]/70" />
        <span className="text-[10px] tracking-[0.26em] uppercase text-[#8C8275]">
          PREPARING 3D RUNWAY
        </span>
      </div>
    ),
  }
);

interface LookbookSectionProps {
  looks?: Look[];
  initialLookSlug?: string;
}

function getStockForSize(product: Product, size: Size): number {
  const variant = product.variants?.find((v) => v.size === size);
  return variant ? variant.stockQty : 5;
}

function getFirstAvailableSize(product: Product): Size {
  if (getStockForSize(product, 'M') > 0) return 'M';
  const avail = SIZES.find((s) => getStockForSize(product, s) > 0);
  return avail ?? 'M';
}

export function LookbookSection({ looks = FALLBACK_LOOKS, initialLookSlug }: LookbookSectionProps) {
  const { formatCents } = useCurrency();
  const { addToBag, openQuickView } = useCart();

  const initialIdx = initialLookSlug
    ? Math.max(0, looks.findIndex((l) => l.slug === initialLookSlug))
    : 0;

  const [activeIndex, setActiveIndex] = useState(initialIdx);
  const [selectedSizes, setSelectedSizes] = useState<Record<string, Size>>({});
  const [flyingOutIds, setFlyingOutIds] = useState<Record<string, boolean>>({});
  const [recentlyAdded, setRecentlyAdded] = useState<Record<string, boolean>>({});
  const thumbRefs = useRef<Record<string, HTMLDivElement | null>>({});

  const activeLook = looks[activeIndex] ?? looks[0];
  const lookTotalCents = activeLook.items.reduce((sum, item) => sum + item.priceCents, 0);

  const goNext = () => setActiveIndex((prev) => (prev + 1) % looks.length);
  const goPrev = () => setActiveIndex((prev) => (prev - 1 + looks.length) % looks.length);

  const getSizeForProduct = (product: Product): Size =>
    selectedSizes[product.id] ?? getFirstAvailableSize(product);

  const handleSelectSize = (productId: string, size: Size) => {
    setSelectedSizes((prev) => ({ ...prev, [productId]: size }));
  };

  const triggerSingleAdd = (product: Product, fallbackEl?: HTMLElement | null) => {
    const size = getSizeForProduct(product);
    if (getStockForSize(product, size) <= 0) return;

    const thumbEl = thumbRefs.current[product.id] ?? fallbackEl;
    const rect = thumbEl?.getBoundingClientRect();

    setFlyingOutIds((prev) => ({ ...prev, [product.id]: true }));
    setRecentlyAdded((prev) => ({ ...prev, [product.id]: true }));

    addToBag(
      product,
      size,
      {
        x: rect ? rect.left + rect.width / 2 : window.innerWidth * 0.72,
        y: rect ? rect.top + rect.height / 2 : window.innerHeight * 0.45,
      },
      'lookbook'
    );

    window.setTimeout(() => {
      setFlyingOutIds((prev) => ({ ...prev, [product.id]: false }));
    }, 1050);

    window.setTimeout(() => {
      setRecentlyAdded((prev) => ({ ...prev, [product.id]: false }));
    }, 1250);
  };

  const handleCompleteLook = () => {
    activeLook.items.forEach((product, idx) => {
      window.setTimeout(() => {
        triggerSingleAdd(product);
      }, idx * 190);
    });
  };

  const gridColsClass =
    activeLook.items.length >= 4
      ? 'grid-cols-2 xl:grid-cols-2 2xl:grid-cols-4'
      : 'grid-cols-1 sm:grid-cols-3';

  return (
    <section id="lookbook" className="border-b border-[#E5E2DC] bg-[#F6F5F1]">
      <div className="max-w-[1440px] mx-auto grid grid-cols-1 lg:grid-cols-[54%_46%] xl:grid-cols-[56%_44%] min-h-[calc(100vh-72px)]">
        {/* LEFT COLUMN: 3D Depth Lookbook Runway Carousel */}
        <div className="relative flex flex-col justify-between px-4 md:px-8 py-6 md:py-9 lg:border-r border-[#E5E2DC] overflow-hidden select-none">
          <div className="flex items-center justify-between text-[10px] tracking-[0.22em] text-[#6E6A63] uppercase">
            <span>{activeLook.season}</span>
            <Link
              href={`/lookbook/${activeLook.slug}`}
              className="inline-flex items-center gap-1.5 hover:text-[#181818] transition-colors"
            >
              <span>
                LOOK {activeLook.number} / {String(looks.length).padStart(2, '0')}
              </span>
              <ExternalLink className="w-3 h-3 stroke-[1.5]" />
            </Link>
          </div>

          <div className="relative w-full flex items-center justify-center">
            <Lookbook3DStage
              looks={looks}
              activeIndex={activeIndex}
              onSelectIndex={setActiveIndex}
              onNext={goNext}
              onPrev={goPrev}
            />

            <MagneticButton
              type="button"
              strength={6}
              onClick={goPrev}
              aria-label="Previous look"
              className="absolute left-1 sm:left-2 z-30 w-10 h-10 rounded-full bg-[#F6F5F1]/90 backdrop-blur-xs border border-[#E5E2DC] flex items-center justify-center text-[#181818] hover:bg-[#181818] hover:text-[#F6F5F1] hover:border-[#181818] transition-colors duration-300 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5 stroke-[1.5]" />
            </MagneticButton>
            <MagneticButton
              type="button"
              strength={6}
              onClick={goNext}
              aria-label="Next look"
              className="absolute right-1 sm:right-2 z-30 w-10 h-10 rounded-full bg-[#F6F5F1]/90 backdrop-blur-xs border border-[#E5E2DC] flex items-center justify-center text-[#181818] hover:bg-[#181818] hover:text-[#F6F5F1] hover:border-[#181818] transition-colors duration-300 cursor-pointer"
            >
              <ArrowRight className="w-3.5 h-3.5 stroke-[1.5]" />
            </MagneticButton>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-3 border-t border-[#E5E2DC]">
            <div>
              <p className="font-serif text-lg text-[#181818] leading-none">
                {activeLook.title}
              </p>
              <p className="text-[11px] text-[#6E6A63] mt-1">{activeLook.subtitle}</p>
            </div>
            <div className="flex items-center gap-1.5">
              {looks.map((look, i) => (
                <button
                  key={look.id}
                  type="button"
                  onClick={() => setActiveIndex(i)}
                  aria-label={`View Look ${look.number}`}
                  className={`h-[2px] transition-all duration-300 cursor-pointer ${
                    i === activeIndex
                      ? 'w-7 bg-[#181818]'
                      : 'w-3 bg-[#D4CFC7] hover:bg-[#8C8275]'
                  }`}
                />
              ))}
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: "IN THIS LOOK" Horizontal Editorial Grid */}
        <div className="flex flex-col justify-between px-5 md:px-9 py-7 md:py-9 bg-[#F6F5F1]">
          <div>
            <div className="flex items-baseline justify-between pb-4 border-b border-[#E5E2DC]">
              <div>
                <p className="text-[10px] tracking-[0.24em] text-[#6E6A63] uppercase">
                  IN THIS LOOK
                </p>
                <p className="text-[11px] text-[#8C8275] tracking-[0.14em] uppercase mt-1">
                  {activeLook.items.length} PIECES · SELECT SIZE & ADD
                </p>
              </div>
              <span className="font-serif text-xl text-[#181818]">
                {activeLook.number}
              </span>
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={activeLook.id}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
                className={`grid ${gridColsClass} gap-4 md:gap-5 pt-6`}
              >
                {activeLook.items.map((product) => {
                  const currentSize = getSizeForProduct(product);
                  const currentStock = getStockForSize(product, currentSize);
                  const isFlyingOut = Boolean(flyingOutIds[product.id]);
                  const isAdded = Boolean(recentlyAdded[product.id]);

                  return (
                    <div
                      key={product.id}
                      className="flex flex-col justify-between group"
                    >
                      <PerspectiveTilt maxTilt={5} lift={7} className="w-full">
                        <div
                          ref={(el) => {
                            thumbRefs.current[product.id] = el;
                          }}
                          onClick={() => openQuickView(product)}
                          className="relative aspect-[3/4] w-full flex items-center justify-center p-1 cursor-pointer"
                        >
                          <motion.img
                            src={product.image}
                            alt={product.name}
                            animate={{
                              opacity: isFlyingOut ? 0 : 1,
                              scale: isFlyingOut ? 0.86 : 1,
                            }}
                            transition={{
                              duration: isFlyingOut ? 0.14 : 0.45,
                              ease: [0.22, 1, 0.36, 1],
                            }}
                            style={{ willChange: 'transform, opacity' }}
                            className="w-full h-full garment-cutout transition-[filter] duration-500 group-hover:drop-shadow-[0_18px_22px_rgba(24,24,24,0.14)]"
                          />
                        </div>
                      </PerspectiveTilt>

                      <div className="mt-3 flex-1 flex flex-col justify-between">
                        <div>
                          <Link
                            href={`/product/${product.slug}`}
                            className="hover:underline underline-offset-4"
                          >
                            <h3 className="text-[12px] font-medium text-[#181818] leading-snug line-clamp-2 min-h-[32px]">
                              {product.name}
                            </h3>
                          </Link>
                          <p className="text-[10px] text-[#8C8275] mt-0.5 truncate">
                            {product.color}
                          </p>
                          <p className="text-[12px] font-normal text-[#181818] mt-1.5">
                            {formatCents(product.priceCents)}
                          </p>
                        </div>

                        {/* Quick Size Selector with Out-of-Stock Awareness */}
                        <div
                          className="grid grid-cols-4 gap-1 mt-3.5"
                          role="radiogroup"
                          aria-label={`Select size for ${product.name}`}
                        >
                          {SIZES.map((size) => {
                            const stock = getStockForSize(product, size);
                            const soldOut = stock <= 0;
                            const active = currentSize === size && !soldOut;
                            return (
                              <button
                                key={size}
                                type="button"
                                disabled={soldOut}
                                onClick={() => handleSelectSize(product.id, size)}
                                title={soldOut ? 'Sold out' : `${stock} available`}
                                className={`relative h-7 text-[10px] tracking-[0.08em] font-medium border transition-colors duration-200 ${
                                  soldOut
                                    ? 'border-[#E5E2DC]/60 text-[#C2BCB2] line-through cursor-not-allowed'
                                    : active
                                      ? 'border-[#181818] text-[#181818] cursor-pointer'
                                      : 'border-[#E5E2DC] text-[#8C8275] hover:border-[#8C8275] hover:text-[#181818] cursor-pointer'
                                }`}
                              >
                                {active && (
                                  <motion.span
                                    layoutId={`look-size-border-${product.id}`}
                                    transition={{
                                      type: 'spring',
                                      stiffness: 460,
                                      damping: 32,
                                    }}
                                    className="absolute inset-0 border border-[#181818] bg-[#181818]/[0.04]"
                                  />
                                )}
                                <span className="relative z-10">{size}</span>
                              </button>
                            );
                          })}
                        </div>

                        <MagneticButton
                          type="button"
                          strength={4}
                          disabled={currentStock <= 0}
                          onClick={(e) => triggerSingleAdd(product, e.currentTarget)}
                          className="mt-2.5 w-full h-9 bg-[#181818] text-[#F6F5F1] hover:bg-[#2F2D2A] disabled:bg-[#C8C3BA] disabled:cursor-not-allowed text-[10px] tracking-[0.22em] font-medium uppercase transition-colors duration-200 inline-flex items-center justify-center gap-1.5 cursor-pointer"
                        >
                          {currentStock <= 0 ? (
                            <span>SOLD OUT</span>
                          ) : isAdded ? (
                            <>
                              <Check className="w-3 h-3 stroke-[2]" />
                              <span>ADDED</span>
                            </>
                          ) : (
                            <span>ADD</span>
                          )}
                        </MagneticButton>
                      </div>
                    </div>
                  );
                })}
              </motion.div>
            </AnimatePresence>
          </div>

          <div className="mt-8 pt-4 border-t border-[#E5E2DC] flex items-center justify-between gap-4">
            <div className="flex items-baseline gap-3">
              <span className="text-[10px] tracking-[0.22em] uppercase text-[#181818] font-medium">
                COMPLETE THIS LOOK
              </span>
              <span className="text-xs text-[#6E6A63]">
                {formatCents(lookTotalCents)}
              </span>
            </div>
            <MagneticButton
              type="button"
              strength={4}
              onClick={handleCompleteLook}
              className="h-9 px-5 border border-[#181818] text-[#181818] hover:bg-[#181818] hover:text-[#F6F5F1] text-[10px] tracking-[0.22em] font-medium uppercase transition-colors duration-250 cursor-pointer"
            >
              ADD ALL ({activeLook.items.length})
            </MagneticButton>
          </div>
        </div>
      </div>
    </section>
  );
}
