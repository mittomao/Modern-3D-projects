'use client';

import { useMemo, useState } from 'react';
import dynamic from 'next/dynamic';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Plus, Minus, Trash2, Eye, EyeOff, Sparkles } from 'lucide-react';
import { PRODUCTS_CATALOG } from '@/data/mockData';
import { useCurrency } from '../context/CurrencyContext';
import { useCart } from '../context/CartContext';
import {
  getMannequinSlot,
  getSilhouetteSuggestions,
  MANNEQUIN_SLOT_LABELS,
  resolveActiveOutfit,
} from '@/lib/mannequinLayout';
import type { CartItem, MannequinSlot, Product } from '../types';
import type { MannequinGender } from '@/lib/mannequinGeometry';

const AtelierMannequin3D = dynamic(
  () => import('./AtelierMannequin3D').then((m) => m.AtelierMannequin3D),
  {
    ssr: false,
    loading: () => (
      <div className="w-full h-[380px] lg:h-[430px] flex flex-col items-center justify-center gap-3">
        <div className="w-28 h-64 vela-shimmer border border-[#E5E2DC]/70" />
        <span className="text-[9px] tracking-[0.24em] uppercase text-[#8C8275]">
          PREPARING DRESS-FORM
        </span>
      </div>
    ),
  }
);

interface CartDrawerProps {
  isOpen: boolean;
  items: CartItem[];
  onClose: () => void;
  onUpdateQuantity: (key: string, delta: number) => void;
  onRemoveItem: (key: string) => void;
  onProceedToCheckout: () => void;
}

export function CartDrawer({
  isOpen,
  items,
  onClose,
  onUpdateQuantity,
  onRemoveItem,
  onProceedToCheckout,
}: CartDrawerProps) {
  const { formatPrice } = useCurrency();
  const { addToBag } = useCart();

  const [mobileTab, setMobileTab] = useState<'bag' | 'styling'>('bag');
  const [mannequinGender, setMannequinGender] = useState<MannequinGender>('female');
  const [slotOverrides, setSlotOverrides] = useState<
    Partial<Record<MannequinSlot, string | null>>
  >({});
  const [hoveredProductId, setHoveredProductId] = useState<string | null>(null);
  const [previewProduct, setPreviewProduct] = useState<Product | null>(null);

  const subtotal = items.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0
  );
  const totalCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const freeShippingRemaining = Math.max(0, 450 - subtotal);

  const activeLayers = useMemo(
    () => resolveActiveOutfit(items, slotOverrides, previewProduct),
    [items, slotOverrides, previewProduct]
  );

  const wornProductIds = useMemo(
    () => new Set(activeLayers.filter((l) => !l.isPreview).map((l) => l.product.id)),
    [activeLayers]
  );

  const suggestions = useMemo(
    () => getSilhouetteSuggestions(items, PRODUCTS_CATALOG, 2),
    [items]
  );

  const hasItems = items.length > 0;
  const showMannequin = hasItems && activeLayers.length > 0;

  const handleToggleWear = (product: Product) => {
    const slot = getMannequinSlot(product);
    const isCurrentlyWorn = wornProductIds.has(product.id);
    const wasEmpty = wornProductIds.size === 0;
    setSlotOverrides((prev) => ({
      ...prev,
      [slot]: isCurrentlyWorn ? null : product.id,
    }));
    if (!isCurrentlyWorn && wasEmpty) {
      setMobileTab('styling');
    } else if (isCurrentlyWorn && wornProductIds.size <= 1) {
      setMobileTab('bag');
    }
  };

  const handleClearMannequin = () => {
    setSlotOverrides({});
    setMobileTab('bag');
  };

  const handleQuickAddSuggestion = (product: Product) => {
    setPreviewProduct(null);
    const availSize =
      product.variants?.find((v) => v.size === 'M' && v.stockQty > 0)?.size ??
      product.variants?.find((v) => v.stockQty > 0)?.size ??
      'M';
    addToBag(product, availSize, { x: window.innerWidth * 0.5, y: window.innerHeight * 0.5 }, 'collection');
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            key="cart-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={onClose}
            className="fixed inset-0 z-50 bg-[#181818]/30 backdrop-blur-[2px]"
          />

          {/* Slide-Over Atelier Panel (expands to 2-column Studio Mannequin view on desktop when bag has items) */}
          <motion.aside
            key="cart-panel"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 320, damping: 32 }}
            style={{ willChange: 'transform' }}
            className={`fixed top-0 right-0 bottom-0 z-50 w-full ${
              showMannequin ? 'max-w-[440px] lg:max-w-[830px]' : 'max-w-[440px]'
            } bg-[#F6F5F1] border-l border-[#E5E2DC] flex flex-col transition-[max-width] duration-300`}
            aria-label="Shopping Bag"
          >
            {/* Drawer Header */}
            <div className="px-6 md:px-8 h-16 md:h-[72px] border-b border-[#E5E2DC] flex items-center justify-between shrink-0">
              <div className="flex items-baseline gap-2.5">
                <h2 className="font-serif text-xl text-[#181818] tracking-wide">
                  Shopping Bag
                </h2>
                <span className="text-[11px] tracking-[0.18em] text-[#6E6A63]">
                  ({totalCount})
                </span>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close shopping bag"
                className="p-2 -mr-2 text-[#6E6A63] hover:text-[#181818] transition-colors cursor-pointer"
              >
                <X className="w-4 h-4 stroke-[1.5]" />
              </button>
            </div>

            {/* Complimentary DHL Express Progress Bar */}
            {hasItems && (
              <div className="px-6 md:px-8 py-2.5 bg-[#EFECE6]/70 border-b border-[#E5E2DC] text-[10px] tracking-[0.16em] uppercase text-[#6E6A63] shrink-0">
                {freeShippingRemaining === 0 ? (
                  <span className="text-[#181818]">
                    ✓ Complimentary DHL Express Shipping (DDP) unlocked
                  </span>
                ) : (
                  <span>
                    Add {formatPrice(freeShippingRemaining)} more for complimentary DHL Express
                  </span>
                )}
              </div>
            )}

            {/* Mobile Tab Switcher (only shown once at least 1 item is tried on) */}
            {showMannequin && (
              <div className="lg:hidden grid grid-cols-2 border-b border-[#E5E2DC] shrink-0">
                <button
                  type="button"
                  onClick={() => setMobileTab('bag')}
                  className={`py-2.5 text-[10px] tracking-[0.2em] uppercase transition-colors cursor-pointer ${
                    mobileTab === 'bag'
                      ? 'text-[#181818] font-medium border-b-[1.5px] border-[#181818]'
                      : 'text-[#8C8275]'
                  }`}
                >
                  BAG ({totalCount})
                </button>
                <button
                  type="button"
                  onClick={() => setMobileTab('styling')}
                  className={`py-2.5 text-[10px] tracking-[0.2em] uppercase transition-colors cursor-pointer ${
                    mobileTab === 'styling'
                      ? 'text-[#181818] font-medium border-b-[1.5px] border-[#181818]'
                      : 'text-[#8C8275]'
                  }`}
                >
                  3D STYLING PREVIEW
                </button>
              </div>
            )}

            {/* Main Content Area */}
            {!hasItems ? (
              <div className="flex-1 flex flex-col items-center justify-center text-center px-6 py-12">
                <p className="font-serif text-2xl text-[#181818]">Your bag is empty</p>
                <p className="text-xs text-[#6E6A63] mt-2 max-w-[240px] leading-relaxed">
                  Explore the Lookbook or select a garment directly from The Rail to begin curating your wardrobe.
                </p>
              </div>
            ) : (
              <div className="flex-1 min-h-0 flex flex-col lg:flex-row overflow-hidden">
                {/* LEFT COLUMN: 3D Atelier Styling Mannequin (mounted only when >= 1 item is tried on) */}
                {showMannequin && (
                  <div
                    className={`${
                      mobileTab === 'styling' ? 'flex' : 'hidden lg:flex'
                    } lg:w-[375px] shrink-0 flex-col justify-between bg-[#F0EDE6]/75 lg:border-r border-[#E5E2DC] overflow-y-auto px-5 py-4`}
                  >
                  <div>
                    <div className="flex items-center justify-between gap-2 text-[9px] tracking-[0.22em] uppercase text-[#6E6A63] mb-1">
                      <span>ATELIER MANNEQUIN 3D</span>
                      <div
                        className="inline-flex border border-[#DDD8CE] bg-[#F6F5F1]"
                        role="radiogroup"
                        aria-label="Mannequin silhouette gender"
                      >
                        {(['female', 'male'] as const).map((g) => (
                          <button
                            key={g}
                            type="button"
                            onClick={() => setMannequinGender(g)}
                            className={`px-2 py-0.5 text-[9px] tracking-[0.18em] uppercase transition-colors cursor-pointer ${
                              mannequinGender === g
                                ? 'bg-[#181818] text-[#F6F5F1]'
                                : 'text-[#6E6A63] hover:text-[#181818]'
                            }`}
                          >
                            {g}
                          </button>
                        ))}
                      </div>
                    </div>

                    <AtelierMannequin3D
                      layers={activeLayers}
                      gender={mannequinGender}
                      highlightedProductId={previewProduct?.id ?? hoveredProductId}
                    />

                    {/* Active Worn Layer Micro-Pills or Empty Prompt */}
                    <div className="flex flex-wrap items-center justify-center gap-1.5 mt-1 min-h-[22px]">
                      {activeLayers.length === 0 ? (
                        <span className="text-[9px] tracking-[0.18em] uppercase text-[#8C8275]">
                          SELECT ITEMS TO TRY ON MANNEQUIN
                        </span>
                      ) : (
                        <>
                          {activeLayers.map((layer) => (
                            <span
                              key={`${layer.slot}-${layer.product.id}`}
                              className={`px-2 py-0.5 text-[9px] tracking-[0.16em] uppercase border ${
                                layer.isPreview
                                  ? 'border-[#181818] border-dashed text-[#181818] bg-[#F6F5F1]'
                                  : 'border-[#DDD8CE] text-[#6E6A63] bg-[#F6F5F1]/80'
                              }`}
                            >
                              {MANNEQUIN_SLOT_LABELS[layer.slot]}
                              {layer.isPreview ? ' · Preview' : ''}
                            </span>
                          ))}
                          {wornProductIds.size > 0 && (
                            <button
                              type="button"
                              onClick={handleClearMannequin}
                              className="px-2 py-0.5 text-[9px] tracking-[0.16em] uppercase text-[#8C8275] hover:text-[#181818] underline underline-offset-2 cursor-pointer"
                            >
                              CLEAR
                            </button>
                          )}
                        </>
                      )}
                    </div>
                  </div>

                  {/* Complete the Silhouette Upsell Suggestions */}
                  {suggestions.length > 0 && (
                    <div className="mt-4 pt-3.5 border-t border-[#E0DCD3]">
                      <div className="flex items-center gap-1.5 text-[9px] tracking-[0.22em] uppercase text-[#6E6A63] mb-2.5">
                        <Sparkles className="w-3 h-3 stroke-[1.5] text-[#8C8275]" />
                        <span>COMPLETE THE SILHOUETTE</span>
                      </div>
                      <div className="space-y-2">
                        {suggestions.map((prod) => (
                          <div
                            key={prod.id}
                            onMouseEnter={() => setPreviewProduct(prod)}
                            onMouseLeave={() =>
                              setPreviewProduct((curr) => (curr?.id === prod.id ? null : curr))
                            }
                            className="flex items-center gap-2.5 p-2 bg-[#F6F5F1]/90 border border-[#E5E2DC] hover:border-[#8C8275] transition-colors"
                          >
                            <div className="w-9 h-11 shrink-0 bg-[#EFECE6]/60 p-1 flex items-center justify-center">
                              <img
                                src={prod.image}
                                alt={prod.name}
                                className="w-full h-full garment-cutout"
                              />
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="text-[11px] font-medium text-[#181818] truncate">
                                {prod.name}
                              </p>
                              <p className="text-[10px] text-[#8C8275]">
                                {MANNEQUIN_SLOT_LABELS[getMannequinSlot(prod)]} ·{' '}
                                {formatPrice(prod.price)}
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => handleQuickAddSuggestion(prod)}
                              className="shrink-0 h-7 px-2.5 border border-[#181818] text-[9px] tracking-[0.18em] uppercase text-[#181818] hover:bg-[#181818] hover:text-[#F6F5F1] transition-colors cursor-pointer"
                            >
                              + ADD
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                  </div>
                )}

                {/* RIGHT COLUMN: Cart Line Items + Totals Footer */}
                <div
                  className={`${
                    !showMannequin || mobileTab === 'bag' ? 'flex' : 'hidden lg:flex'
                  } flex-1 min-h-0 flex-col`}
                >
                  <div className="flex-1 overflow-y-auto px-6 md:px-7 py-5">
                    <ul className="divide-y divide-[#E5E2DC]">
                      <AnimatePresence initial={false}>
                        {items.map((item) => {
                          const isWorn = wornProductIds.has(item.product.id);
                          const slotLabel = MANNEQUIN_SLOT_LABELS[getMannequinSlot(item.product)];
                          return (
                            <motion.li
                              key={item.key}
                              layout
                              initial={{ opacity: 0, y: 8 }}
                              animate={{ opacity: 1, y: 0 }}
                              exit={{ opacity: 0, height: 0, marginBottom: 0 }}
                              transition={{ duration: 0.24 }}
                              onMouseEnter={() => setHoveredProductId(item.product.id)}
                              onMouseLeave={() =>
                                setHoveredProductId((curr) =>
                                  curr === item.product.id ? null : curr
                                )
                              }
                              className="py-4 first:pt-0 flex gap-3.5"
                            >
                              <div className="w-[70px] aspect-[3/4] shrink-0 overflow-hidden border border-[#E5E2DC] bg-[#EFECE6]/50 p-1.5 flex items-center justify-center">
                                <img
                                  src={item.product.image}
                                  alt={item.product.name}
                                  className="w-full h-full garment-cutout"
                                />
                              </div>

                              <div className="flex-1 flex flex-col justify-between min-w-0">
                                <div>
                                  <div className="flex items-start justify-between gap-2">
                                    <h3 className="text-[13px] font-medium text-[#181818] leading-snug">
                                      {item.product.name}
                                    </h3>
                                    <button
                                      type="button"
                                      onClick={() => onRemoveItem(item.key)}
                                      aria-label={`Remove ${item.product.name}`}
                                      className="text-[#8C8275] hover:text-[#181818] transition-colors p-0.5 cursor-pointer"
                                    >
                                      <Trash2 className="w-3.5 h-3.5 stroke-[1.5]" />
                                    </button>
                                  </div>
                                  <p className="text-[11px] text-[#6E6A63] mt-0.5">
                                    Size {item.size} · {item.product.color}
                                  </p>
                                  <button
                                    type="button"
                                    onClick={() => handleToggleWear(item.product)}
                                    className={`mt-1.5 inline-flex items-center gap-1 text-[9px] tracking-[0.16em] uppercase px-2 py-0.5 border transition-colors cursor-pointer ${
                                      isWorn
                                        ? 'border-[#181818] bg-[#181818] text-[#F6F5F1]'
                                        : 'border-[#E5E2DC] text-[#6E6A63] hover:border-[#181818] hover:text-[#181818]'
                                    }`}
                                  >
                                    {isWorn ? (
                                      <>
                                        <Eye className="w-2.5 h-2.5 stroke-[1.8]" />
                                        <span>ON MANNEQUIN · {slotLabel}</span>
                                      </>
                                    ) : (
                                      <>
                                        <EyeOff className="w-2.5 h-2.5 stroke-[1.8]" />
                                        <span>TRY ON MANNEQUIN · {slotLabel}</span>
                                      </>
                                    )}
                                  </button>
                                </div>

                                <div className="flex items-center justify-between mt-3">
                                  {/* Quantity Stepper */}
                                  <div className="inline-flex items-center border border-[#E5E2DC]">
                                    <button
                                      type="button"
                                      onClick={() => onUpdateQuantity(item.key, -1)}
                                      aria-label="Decrease quantity"
                                      className="w-7 h-7 flex items-center justify-center text-[#6E6A63] hover:text-[#181818] transition-colors cursor-pointer"
                                    >
                                      <Minus className="w-3 h-3" />
                                    </button>
                                    <span className="w-7 text-center text-[11px] font-medium text-[#181818]">
                                      {item.quantity}
                                    </span>
                                    <button
                                      type="button"
                                      onClick={() => onUpdateQuantity(item.key, 1)}
                                      aria-label="Increase quantity"
                                      className="w-7 h-7 flex items-center justify-center text-[#6E6A63] hover:text-[#181818] transition-colors cursor-pointer"
                                    >
                                      <Plus className="w-3 h-3" />
                                    </button>
                                  </div>

                                  <span className="text-[13px] font-medium text-[#181818]">
                                    {formatPrice(item.product.price * item.quantity)}
                                  </span>
                                </div>
                              </div>
                            </motion.li>
                          );
                        })}
                      </AnimatePresence>
                    </ul>
                  </div>

                  {/* Drawer Footer */}
                  <div className="px-6 md:px-7 py-5 border-t border-[#E5E2DC] bg-[#F6F5F1] shrink-0">
                    <div className="flex items-center justify-between text-xs text-[#6E6A63] mb-2">
                      <span>Shipping (DHL Express DDP)</span>
                      <span>
                        {freeShippingRemaining === 0 ? 'Complimentary' : formatPrice(25)}
                      </span>
                    </div>
                    <div className="flex items-baseline justify-between mb-5">
                      <span className="text-[11px] tracking-[0.2em] uppercase text-[#181818] font-medium">
                        Subtotal
                      </span>
                      <span className="font-serif text-2xl text-[#181818]">
                        {formatPrice(subtotal)}
                      </span>
                    </div>
                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.985 }}
                      onClick={onProceedToCheckout}
                      className="w-full h-12 bg-[#181818] text-[#F6F5F1] text-[11px] tracking-[0.24em] font-medium uppercase hover:bg-[#2F2D2A] transition-colors cursor-pointer"
                    >
                      PROCEED TO CHECKOUT
                    </motion.button>
                  </div>
                </div>
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
