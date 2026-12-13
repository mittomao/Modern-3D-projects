'use client';

import { useState, useRef, useCallback, useMemo, useEffect } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  Check,
  ArrowLeft,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import {
  PRODUCTS_CATALOG as FALLBACK_CATALOG,
  RAIL_ITEMS as FALLBACK_RAIL_ITEMS,
} from '@/data/mockData';
import { useCurrency } from '@/context/CurrencyContext';
import { useCart } from '@/context/CartContext';
import { SIZES, type Product, type Size } from '@/types';
import { MagneticButton } from './MagneticButton';
import { PerspectiveTilt } from './PerspectiveTilt';
import { EditorialImage } from './EditorialImage';
import type { RailScrollInfo, RailStageHandle } from './TheRail3DStage';

const TheRail3DStage = dynamic(
  () => import('./TheRail3DStage').then((m) => m.TheRail3DStage),
  {
    ssr: false,
    loading: () => (
      <div className="w-full h-[460px] sm:h-[520px] lg:h-[590px] flex flex-col items-center justify-center px-6">
        <div className="w-full max-w-4xl flex flex-col items-center">
          <div className="w-full h-[1px] bg-[#D6D1C7]" />
          <div className="w-full grid grid-cols-5 sm:grid-cols-7 gap-3 sm:gap-5 pt-4">
            {Array.from({ length: 7 }).map((_, i) => (
              <div
                key={i}
                className={`vela-shimmer border border-[#E5E2DC]/60 ${
                  i >= 5 ? 'hidden sm:block' : ''
                } ${i % 2 === 0 ? 'h-56 sm:h-64' : 'h-48 sm:h-56'}`}
              />
            ))}
          </div>
        </div>
        <span className="mt-8 text-[10px] tracking-[0.26em] uppercase text-[#8C8275]">
          PREPARING SHOWROOM RAIL
        </span>
      </div>
    ),
  }
);

interface TheRailSectionProps {
  railItems?: Product[];
  catalogItems?: Product[];
}

function getStockForSize(product: Product, size: Size): number {
  const variant = product.variants?.find((v) => v.size === size);
  return variant ? variant.stockQty : 5;
}

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

export function TheRailSection({
  railItems = FALLBACK_RAIL_ITEMS,
  catalogItems = FALLBACK_CATALOG,
}: TheRailSectionProps) {
  const { formatCents } = useCurrency();
  const { addToBag, openQuickView } = useCart();

  const [viewMode, setViewMode] = useState<'rail' | 'grid'>('rail');
  const [activeCategory, setActiveCategory] = useState<string>('ALL');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [selectedSize, setSelectedSize] = useState<Size>('M');
  const [isDropping, setIsDropping] = useState(false);
  const [addedFeedback, setAddedFeedback] = useState(false);
  const [gridAddedIds, setGridAddedIds] = useState<Record<string, boolean>>({});

  const stageRef = useRef<RailStageHandle | null>(null);
  const heroScreenPosRef = useRef<{ x: number; y: number }>({ x: 460, y: 380 });
  const scrubTrackRef = useRef<HTMLDivElement | null>(null);
  const scrubThumbRef = useRef<HTMLDivElement | null>(null);
  const isScrubbingRef = useRef(false);

  // In GRID mode, expose the full catalog (including non-hanging Leather Goods); in RAIL 3D, show hanging garments
  const sourceItems = viewMode === 'grid' ? catalogItems : railItems;

  const categories = useMemo(() => {
    const counts = new Map<string, number>();
    for (const item of sourceItems) {
      counts.set(item.category, (counts.get(item.category) ?? 0) + 1);
    }
    return [
      { key: 'ALL', label: 'ALL', count: sourceItems.length },
      ...Array.from(counts.entries()).map(([cat, count]) => ({
        key: cat,
        label: cat.toUpperCase(),
        count,
      })),
    ];
  }, [sourceItems]);

  const filteredItems = useMemo(() => {
    if (activeCategory === 'ALL') return sourceItems;
    return sourceItems.filter((item) => item.category === activeCategory);
  }, [sourceItems, activeCategory]);

  const [scrollInfo, setScrollInfo] = useState<RailScrollInfo>({
    progress: 0,
    canScroll: railItems.length > 7,
    visibleStart: 1,
    visibleEnd: Math.min(7, railItems.length),
    visibleCount: Math.min(7, railItems.length),
    total: railItems.length,
  });

  const selectedIndex = useMemo(
    () => (selectedId ? filteredItems.findIndex((item) => item.id === selectedId) : -1),
    [filteredItems, selectedId]
  );
  const selectedProduct = selectedIndex >= 0 ? filteredItems[selectedIndex] : null;

  const handleViewModeChange = useCallback(
    (nextMode: 'rail' | 'grid') => {
      if (nextMode === viewMode) return;
      setViewMode(nextMode);
      setSelectedId(null);
      setAddedFeedback(false);
      // Reset category if switching back to RAIL 3D from a grid-only category (e.g. Leather Goods)
      if (nextMode === 'rail' && activeCategory !== 'ALL') {
        const existsOnRail = railItems.some((item) => item.category === activeCategory);
        if (!existsOnRail) setActiveCategory('ALL');
      }
    },
    [viewMode, activeCategory, railItems]
  );

  const handleHeroScreenPos = useCallback((pos: { x: number; y: number }) => {
    heroScreenPosRef.current = pos;
  }, []);

  const handleScrubProgressFrame = useCallback(
    (progress: number, thumbRatio: number, canScroll: boolean) => {
      const thumb = scrubThumbRef.current;
      if (!thumb || !canScroll) return;
      const pctWidth = Math.max(12, Math.min(100, thumbRatio * 100));
      const travelPct = 100 - pctWidth;
      const offsetPct = Math.max(0, Math.min(travelPct, progress * travelPct));
      thumb.style.width = `${pctWidth}%`;
      thumb.style.left = `${offsetPct}%`;
    },
    []
  );

  const handleCategoryChange = useCallback((cat: string) => {
    setActiveCategory(cat);
    setSelectedId(null);
    setAddedFeedback(false);
  }, []);

  const handleSelect = useCallback(
    (id: string | null) => {
      if (isDropping) return;
      setSelectedId(id);
      if (id) {
        const prod = filteredItems.find((p) => p.id === id);
        const firstAvail =
          prod && getStockForSize(prod, 'M') > 0
            ? 'M'
            : SIZES.find((s) => (prod ? getStockForSize(prod, s) > 0 : true)) ?? 'M';
        setSelectedSize(firstAvail);
      } else {
        setSelectedSize('M');
      }
      setAddedFeedback(false);
    },
    [isDropping, filteredItems]
  );

  const handleCycleFocus = useCallback(
    (delta: number) => {
      if (isDropping || selectedIndex < 0 || filteredItems.length <= 1) return;
      const nextIdx = (selectedIndex + delta + filteredItems.length) % filteredItems.length;
      const nextItem = filteredItems[nextIdx];
      if (nextItem) {
        handleSelect(nextItem.id);
      }
    },
    [isDropping, selectedIndex, filteredItems, handleSelect]
  );

  useEffect(() => {
    if (!selectedId || viewMode !== 'rail') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        handleSelect(null);
      } else if (e.key === 'ArrowRight') {
        handleCycleFocus(1);
      } else if (e.key === 'ArrowLeft') {
        handleCycleFocus(-1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedId, viewMode, handleSelect, handleCycleFocus]);

  const updateScrubFromClientX = useCallback((clientX: number) => {
    const track = scrubTrackRef.current;
    if (!track || !stageRef.current) return;
    const rect = track.getBoundingClientRect();
    const ratio = (clientX - rect.left) / Math.max(rect.width, 1);
    stageRef.current.scrollToProgress(Math.max(0, Math.min(1, ratio)));
  }, []);

  const handleScrubPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    isScrubbingRef.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    updateScrubFromClientX(e.clientX);
  };

  const handleScrubPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isScrubbingRef.current) return;
    updateScrubFromClientX(e.clientX);
  };

  const handleScrubPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isScrubbingRef.current) return;
    isScrubbingRef.current = false;
    try {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch {
      // Ignore
    }
  };

  const handleAddFromRail = () => {
    if (!selectedProduct || isDropping) return;
    if (getStockForSize(selectedProduct, selectedSize) <= 0) return;

    const { x, y } = heroScreenPosRef.current;

    setIsDropping(true);
    setAddedFeedback(true);

    addToBag(selectedProduct, selectedSize, { x, y }, 'rail', x);

    window.setTimeout(() => {
      setIsDropping(false);
    }, 1180);

    window.setTimeout(() => {
      setAddedFeedback(false);
    }, 1480);
  };

  const handleGridQuickAdd = (product: Product, el: HTMLElement) => {
    const rect = el.getBoundingClientRect();
    const firstAvail =
      getStockForSize(product, 'M') > 0
        ? 'M'
        : SIZES.find((s) => getStockForSize(product, s) > 0) ?? 'M';
    addToBag(
      product,
      firstAvail,
      { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 },
      'collection'
    );
    setGridAddedIds((prev) => ({ ...prev, [product.id]: true }));
    window.setTimeout(() => {
      setGridAddedIds((prev) => ({ ...prev, [product.id]: false }));
    }, 950);
  };

  const selectedStock = selectedProduct ? getStockForSize(selectedProduct, selectedSize) : 0;
  const atStart = scrollInfo.visibleStart <= 1;
  const atEnd = scrollInfo.visibleEnd >= scrollInfo.total;

  return (
    <section
      id="the-rail"
      className="relative min-h-[86vh] flex flex-col justify-between py-14 md:py-18 border-b border-[#E5E2DC] bg-[#F6F5F1] overflow-hidden"
    >
      {/* Top Bar: Label + View Mode Switcher (RAIL 3D | GRID) + Category Filter Tabs */}
      <div className="max-w-[1440px] w-full mx-auto px-5 md:px-10 mb-2 flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-3 text-[10px] tracking-[0.24em] text-[#6E6A63] uppercase">
          <div className="flex items-center gap-3">
            <span>
              {viewMode === 'rail' ? '3D INTERACTIVE SHOWROOM' : 'AUTUMN / WINTER 26 ARCHIVE'}
            </span>
            <span className="hidden sm:inline text-[#C8C2B8]">·</span>
            <span className="hidden sm:inline">
              {viewMode === 'rail' && scrollInfo.canScroll
                ? `${pad2(scrollInfo.visibleStart)}–${pad2(scrollInfo.visibleEnd)} / ${pad2(scrollInfo.total)} PIECES`
                : `${filteredItems.length} PIECES`}
            </span>
          </div>

          {/* Right Controls: RAIL 3D | GRID Switcher + Full Catalog Link */}
          <div className="flex items-center gap-4">
            <div
              className="inline-flex border border-[#DDD8CE] bg-[#F6F5F1]"
              role="tablist"
              aria-label="Collection display mode"
            >
              <button
                type="button"
                role="tab"
                aria-selected={viewMode === 'rail'}
                onClick={() => handleViewModeChange('rail')}
                className={`px-3 py-1 text-[9px] tracking-[0.2em] uppercase transition-colors cursor-pointer ${
                  viewMode === 'rail'
                    ? 'bg-[#181818] text-[#F6F5F1]'
                    : 'text-[#6E6A63] hover:text-[#181818]'
                }`}
              >
                RAIL 3D
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={viewMode === 'grid'}
                onClick={() => handleViewModeChange('grid')}
                className={`px-3 py-1 text-[9px] tracking-[0.2em] uppercase transition-colors cursor-pointer ${
                  viewMode === 'grid'
                    ? 'bg-[#181818] text-[#F6F5F1]'
                    : 'text-[#6E6A63] hover:text-[#181818]'
                }`}
              >
                GRID
              </button>
            </div>

            <Link
              href="/collection"
              className="inline-flex items-center gap-1 text-[10px] tracking-[0.2em] uppercase text-[#181818] border-b border-[#181818] pb-0.5 hover:opacity-70 transition-opacity"
            >
              <span>FULL CATALOG</span>
              <ArrowUpRight className="w-3 h-3 stroke-[1.5]" />
            </Link>
          </div>
        </div>

        {/* Shared Minimalist Category Filter Bar */}
        {categories.length > 2 && (
          <div className="flex items-center gap-5 sm:gap-7 overflow-x-auto no-scrollbar border-b border-[#E5E2DC]/80 pb-2.5">
            {categories.map((cat) => {
              const isActive = activeCategory === cat.key;
              return (
                <button
                  key={cat.key}
                  type="button"
                  onClick={() => handleCategoryChange(cat.key)}
                  className={`relative pb-1.5 text-[10px] tracking-[0.2em] uppercase whitespace-nowrap transition-colors cursor-pointer ${
                    isActive
                      ? 'text-[#181818] font-medium'
                      : 'text-[#8C8275] hover:text-[#181818]'
                  }`}
                >
                  <span>
                    {cat.label}{' '}
                    <span className="text-[9px] opacity-65">({cat.count})</span>
                  </span>
                  {isActive && (
                    <motion.span
                      layoutId="rail-category-underline"
                      transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                      className="absolute left-0 right-0 -bottom-[11px] h-[1.5px] bg-[#181818]"
                    />
                  )}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Main Content: Switch cleanly between RAIL 3D Showroom and 2D Editorial Grid */}
      <AnimatePresence mode="wait">
        {viewMode === 'rail' ? (
          <motion.div
            key="view-rail-3d"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="flex-1 flex flex-col justify-between"
          >
            {/* 3D Rail Stage + Edge Arrows + Focus Detail Panel */}
            <div className="relative flex-1 flex items-center justify-center">
              <TheRail3DStage
                stageRef={stageRef}
                items={filteredItems}
                selectedId={selectedId}
                isDropping={isDropping}
                onSelect={handleSelect}
                onHeroScreenPosition={handleHeroScreenPos}
                onScrollInfoChange={setScrollInfo}
                onScrubProgressFrame={handleScrubProgressFrame}
              />

              {/* Edge Navigation Arrows */}
              <AnimatePresence>
                {scrollInfo.canScroll && !selectedProduct && (
                  <>
                    <motion.button
                      key="rail-prev"
                      type="button"
                      initial={{ opacity: 0, x: -8 }}
                      animate={{ opacity: atStart ? 0.28 : 1, x: 0 }}
                      exit={{ opacity: 0, x: -8 }}
                      transition={{ duration: 0.25 }}
                      disabled={atStart}
                      onClick={() => stageRef.current?.stepBy(-3)}
                      aria-label="Slide rail left"
                      className="absolute left-3 md:left-7 top-1/2 -translate-y-1/2 z-10 w-10 h-10 rounded-full bg-[#F6F5F1]/85 backdrop-blur-xs border border-[#E5E2DC] hover:border-[#181818] text-[#181818] flex items-center justify-center transition-colors disabled:cursor-default cursor-pointer"
                    >
                      <ChevronLeft className="w-4 h-4 stroke-[1.5]" />
                    </motion.button>

                    <motion.button
                      key="rail-next"
                      type="button"
                      initial={{ opacity: 0, x: 8 }}
                      animate={{ opacity: atEnd ? 0.28 : 1, x: 0 }}
                      exit={{ opacity: 0, x: 8 }}
                      transition={{ duration: 0.25 }}
                      disabled={atEnd}
                      onClick={() => stageRef.current?.stepBy(3)}
                      aria-label="Slide rail right"
                      className="absolute right-3 md:right-7 top-1/2 -translate-y-1/2 z-10 w-10 h-10 rounded-full bg-[#F6F5F1]/85 backdrop-blur-xs border border-[#E5E2DC] hover:border-[#181818] text-[#181818] flex items-center justify-center transition-colors disabled:cursor-default cursor-pointer"
                    >
                      <ChevronRight className="w-4 h-4 stroke-[1.5]" />
                    </motion.button>
                  </>
                )}
              </AnimatePresence>

              {/* Focus Mode Garment Detail Card */}
              <AnimatePresence>
                {selectedProduct && (
                  <motion.div
                    key={selectedProduct.id}
                    initial={{ opacity: 0, x: 32 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 24 }}
                    transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
                    className="pointer-events-auto absolute right-5 md:right-12 lg:right-16 top-1/2 -translate-y-1/2 z-20 bg-[#F6F5F1]/92 backdrop-blur-md p-6 md:p-8 border border-[#E5E2DC] max-w-[390px] w-[calc(100%-40px)] shadow-[0_24px_48px_rgba(24,24,24,0.06)]"
                  >
                    <div className="flex items-center justify-between pb-4 border-b border-[#E5E2DC]">
                      <span className="text-[10px] tracking-[0.24em] uppercase text-[#6E6A63]">
                        {pad2(selectedIndex + 1)} / {pad2(filteredItems.length)} ·{' '}
                        {selectedProduct.category}
                      </span>
                      <div className="flex items-center gap-1">
                        {filteredItems.length > 1 && (
                          <>
                            <button
                              type="button"
                              onClick={() => handleCycleFocus(-1)}
                              aria-label="Previous garment"
                              className="p-1 text-[#6E6A63] hover:text-[#181818] transition-colors cursor-pointer"
                            >
                              <ChevronLeft className="w-4 h-4 stroke-[1.5]" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleCycleFocus(1)}
                              aria-label="Next garment"
                              className="p-1 text-[#6E6A63] hover:text-[#181818] transition-colors cursor-pointer"
                            >
                              <ChevronRight className="w-4 h-4 stroke-[1.5]" />
                            </button>
                          </>
                        )}
                        <button
                          type="button"
                          onClick={() => handleSelect(null)}
                          aria-label="Return to rail"
                          className="p-1 -mr-1 ml-1 text-[#6E6A63] hover:text-[#181818] transition-colors cursor-pointer"
                        >
                          <X className="w-4 h-4 stroke-[1.5]" />
                        </button>
                      </div>
                    </div>

                    <Link
                      href={`/product/${selectedProduct.slug}`}
                      className="hover:underline underline-offset-4 block mt-5"
                    >
                      <h3 className="font-serif text-3xl text-[#181818] font-normal leading-tight">
                        {selectedProduct.name}
                      </h3>
                    </Link>

                    <p className="text-base text-[#181818] mt-2">
                      {formatCents(selectedProduct.priceCents)}
                    </p>

                    <p className="text-xs text-[#6E6A63] leading-relaxed mt-3.5">
                      {selectedProduct.description}
                    </p>

                    <p className="text-[11px] text-[#8C8275] mt-2.5">
                      {selectedProduct.color} · {selectedProduct.material}
                    </p>

                    <div className="mt-6">
                      <div className="flex items-center justify-between mb-2">
                        <p className="text-[10px] tracking-[0.2em] uppercase text-[#6E6A63]">
                          SELECT SIZE
                        </p>
                        <span className="text-[10px] text-[#8C8275]">
                          {selectedStock <= 0
                            ? 'Sold Out'
                            : selectedStock <= 3
                              ? `Only ${selectedStock} left`
                              : 'In Stock'}
                        </span>
                      </div>
                      <div
                        className="inline-flex items-center gap-1.5"
                        role="radiogroup"
                        aria-label={`Select size for ${selectedProduct.name}`}
                      >
                        {SIZES.map((size) => {
                          const stock = getStockForSize(selectedProduct, size);
                          const soldOut = stock <= 0;
                          const active = selectedSize === size && !soldOut;
                          return (
                            <button
                              key={size}
                              type="button"
                              disabled={soldOut}
                              onClick={() => setSelectedSize(size)}
                              className={`relative w-10 h-9 text-[11px] tracking-[0.12em] font-medium border transition-colors ${
                                soldOut
                                  ? 'border-[#E5E2DC]/60 text-[#C2BCB2] line-through cursor-not-allowed'
                                  : active
                                    ? 'border-[#181818] text-[#F6F5F1] cursor-pointer'
                                    : 'border-[#E5E2DC] text-[#6E6A63] hover:border-[#8C8275] hover:text-[#181818] cursor-pointer'
                              }`}
                            >
                              {active && (
                                <motion.span
                                  layoutId="rail-3d-size-pill"
                                  transition={{
                                    type: 'spring',
                                    stiffness: 480,
                                    damping: 32,
                                  }}
                                  className="absolute inset-0 bg-[#181818]"
                                />
                              )}
                              <span className="relative z-10">{size}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="mt-7 grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <MagneticButton
                        type="button"
                        strength={4}
                        disabled={isDropping || selectedStock <= 0}
                        onClick={handleAddFromRail}
                        className="h-11 px-5 bg-[#181818] text-[#F6F5F1] text-[10px] tracking-[0.22em] font-medium uppercase hover:bg-[#2F2D2A] disabled:opacity-60 transition-colors inline-flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        {selectedStock <= 0 ? (
                          <span>SOLD OUT</span>
                        ) : addedFeedback ? (
                          <>
                            <Check className="w-3.5 h-3.5 stroke-[2]" />
                            <span>ADDED</span>
                          </>
                        ) : (
                          <span>ADD TO BAG</span>
                        )}
                      </MagneticButton>

                      <MagneticButton
                        type="button"
                        strength={3}
                        onClick={() => handleSelect(null)}
                        className="h-11 px-5 border border-[#E5E2DC] hover:border-[#181818] text-[#181818] text-[10px] tracking-[0.22em] font-medium uppercase transition-colors inline-flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <ArrowLeft className="w-3.5 h-3.5 stroke-[1.5]" />
                        <span>BACK TO RAIL</span>
                      </MagneticButton>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Editorial Hairline Scrubber Bar */}
            {scrollInfo.canScroll && (
              <motion.div
                animate={{ opacity: selectedProduct ? 0.15 : 1 }}
                transition={{ duration: 0.25 }}
                className="max-w-[1440px] w-full mx-auto px-5 md:px-10 pt-1 pb-3"
              >
                <div
                  ref={scrubTrackRef}
                  role="slider"
                  aria-label="Scroll showroom rail"
                  aria-valuemin={1}
                  aria-valuemax={scrollInfo.total}
                  aria-valuenow={scrollInfo.visibleStart}
                  onPointerDown={handleScrubPointerDown}
                  onPointerMove={handleScrubPointerMove}
                  onPointerUp={handleScrubPointerUp}
                  onPointerCancel={handleScrubPointerUp}
                  className="relative h-6 flex items-center cursor-pointer touch-none group"
                >
                  <div className="relative w-full h-[1px] bg-[#DDD8CE] group-hover:bg-[#C6BFB3] transition-colors">
                    <div
                      ref={scrubThumbRef}
                      style={{ width: '24%', left: '0%' }}
                      className="absolute top-1/2 -translate-y-1/2 h-[2px] group-hover:h-[3px] bg-[#181818] transition-[height] duration-150"
                    />
                  </div>
                </div>
              </motion.div>
            )}

            {/* Bottom Title & Micro-Instruction */}
            <motion.div
              animate={{ opacity: selectedProduct ? 0.25 : 1 }}
              transition={{ duration: 0.3 }}
              className="max-w-[1440px] w-full mx-auto px-5 md:px-10 pt-2 flex flex-col sm:flex-row sm:items-end justify-between gap-4"
            >
              <h2 className="font-serif text-5xl sm:text-6xl md:text-7xl font-normal text-[#181818] tracking-tight leading-none">
                The Rail
              </h2>
              <p className="text-[10px] md:text-[11px] tracking-[0.18em] uppercase text-[#6E6A63] max-w-sm sm:text-right leading-relaxed">
                {scrollInfo.canScroll
                  ? 'DRAG OR SWIPE TO EXPLORE THE RAIL · BRUSH FABRIC · CLICK ANY PIECE TO INSPECT'
                  : 'BRUSH ACROSS TO FEEL THE 3D FABRIC · CLICK ANY PIECE TO INSPECT & DROP INTO YOUR BAG'}
              </p>
            </motion.div>
          </motion.div>
        ) : (
          <motion.div
            key="view-editorial-grid"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="max-w-[1440px] w-full mx-auto px-5 md:px-10 py-8 flex-1"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-7 gap-y-12">
              {filteredItems.map((item) => {
                const isAdded = Boolean(gridAddedIds[item.id]);
                return (
                  <article key={item.id} data-cursor="VIEW" className="group flex flex-col">
                    <PerspectiveTilt maxTilt={5} className="w-full">
                      <div
                        onClick={() => openQuickView(item)}
                        className="relative aspect-[3/4] w-full bg-[#EFECE6]/45 border border-[#E5E2DC] hover:border-[#CFC9BE] transition-colors flex items-center justify-center p-6 cursor-pointer overflow-hidden"
                      >
                        <EditorialImage
                          src={item.image}
                          alt={item.name}
                          className="w-full h-full object-contain garment-cutout transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                        />
                        <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                          <span className="text-[9px] tracking-[0.18em] uppercase text-[#6E6A63] bg-[#F6F5F1]/90 backdrop-blur-xs px-2 py-1 border border-[#E5E2DC]">
                            QUICK VIEW
                          </span>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleGridQuickAdd(item, e.currentTarget);
                            }}
                            className="h-7 px-3 bg-[#181818] text-[#F6F5F1] text-[9px] tracking-[0.2em] uppercase inline-flex items-center gap-1 hover:bg-[#2F2D2A] transition-colors cursor-pointer"
                          >
                            {isAdded ? (
                              <>
                                <Check className="w-3 h-3 stroke-[2]" />
                                <span>ADDED</span>
                              </>
                            ) : (
                              <span>+ ADD</span>
                            )}
                          </button>
                        </div>
                      </div>
                    </PerspectiveTilt>

                    <div className="mt-3.5 flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <Link
                          href={`/product/${item.slug}`}
                          className="text-xs font-medium text-[#181818] hover:underline underline-offset-4 block truncate"
                        >
                          {item.name}
                        </Link>
                        <p className="text-[11px] text-[#8C8275] mt-0.5 truncate">
                          {item.color} · {item.category}
                        </p>
                      </div>
                      <span className="text-xs text-[#181818] shrink-0">
                        {formatCents(item.priceCents)}
                      </span>
                    </div>
                  </article>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
