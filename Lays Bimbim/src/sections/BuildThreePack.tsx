import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, RotateCcw, Sparkles, X } from 'lucide-react';
import { FLAVORS, THREE_PACK_PRICE, THREE_PACK_SAVINGS, type Flavor } from '../data/flavors';
import { useCart } from '../context/CartContext';
import { PageSheet } from '../components/PageSheet';
import { MiniBagGraphic } from './GrabABag';

export function BuildThreePack() {
  const [selected, setSelected] = useState<Flavor[]>([FLAVORS[0]]);
  const { addThreePack } = useCart();

  const handleSelectFlavor = (flavor: Flavor) => {
    if (selected.length >= 3) return;
    setSelected((prev) => [...prev, flavor]);
  };

  const handleRemoveSlot = (slotIdx: number) => {
    setSelected((prev) => prev.filter((_, idx) => idx !== slotIdx));
  };

  const handleAddBundle = () => {
    if (selected.length !== 3) return;
    addThreePack(selected);
    setSelected([]);
  };

  const glowColor = selected[selected.length - 1]?.primaryColor ?? '#FFD200';
  const isComplete = selected.length === 3;

  return (
    <PageSheet id="pack" zIndex={30} className="bg-[#0C0C0E] text-white">
      <div className="mx-auto max-w-7xl px-6 py-24 sm:px-10 sm:py-32">
        <div className="mb-12 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <p className="text-[11px] font-bold tracking-[0.24em] uppercase text-[#FFD200]">
              CUSTOM BUNDLE STUDIO
            </p>
            <h2 className="mt-2 font-display text-5xl sm:text-7xl leading-[0.92] tracking-tight">
              BUILD YOUR{' '}
              <span className="inline-block rounded-xl bg-white px-3 py-0.5 text-[#111111]">
                3 PACK
              </span>{' '}
              &amp; SAVE{' '}
              <span className="font-serif-editorial italic font-normal text-[#FFD200] tabular-nums">
                ${THREE_PACK_SAVINGS.toFixed(2)}
              </span>
            </h2>
          </div>

          <button
            type="button"
            onClick={() => setSelected([])}
            className="self-start md:self-auto flex items-center gap-2 rounded-full border border-white/20 px-4 py-2 text-[11px] font-bold tracking-[0.18em] uppercase text-white/75 transition hover:border-white hover:text-white cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>RESET SLOTS</span>
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Left: 8 Flavor Selector Tiles */}
          <div className="lg:col-span-5 grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-2 gap-3">
            {FLAVORS.map((flavor) => {
              const count = selected.filter((f) => f.id === flavor.id).length;
              return (
                <motion.button
                  key={flavor.id}
                  type="button"
                  whileTap={{ scale: 0.96 }}
                  disabled={isComplete}
                  onClick={() => handleSelectFlavor(flavor)}
                  className={`relative flex items-center gap-3 rounded-2xl border p-3 text-left transition cursor-pointer ${
                    isComplete
                      ? 'border-white/10 bg-white/[0.03] opacity-50 cursor-not-allowed'
                      : 'border-white/15 bg-white/[0.05] hover:border-white/40 hover:bg-white/[0.09]'
                  }`}
                >
                  <span
                    style={{ backgroundColor: flavor.primaryColor }}
                    className="h-10 w-8 shrink-0 rounded-lg border border-white/30 flex items-center justify-center text-[7px] font-black"
                  >
                    LAY&apos;S
                  </span>
                  <div className="min-w-0">
                    <p className="truncate font-display text-sm tracking-wide">{flavor.shortName}</p>
                    <p className="text-[10px] text-white/50 tabular-nums">
                      ${flavor.price.toFixed(2)}
                    </p>
                  </div>
                  {count > 0 && (
                    <span className="absolute top-2 right-2 flex h-5 w-5 items-center justify-center rounded-full bg-[#FFD200] text-[10px] font-extrabold text-[#111111] tabular-nums">
                      {count}
                    </span>
                  )}
                </motion.button>
              );
            })}
          </div>

          {/* Right: 3-Slot Interactive Stage */}
          <div className="lg:col-span-7 relative flex flex-col justify-between overflow-hidden rounded-3xl border border-white/15 bg-[#141418] p-6 sm:p-10">
            {/* Dynamic Radial Glow */}
            <div
              style={{
                background: `radial-gradient(circle at 55% 45%, ${glowColor}44 0%, transparent 68%)`,
              }}
              className="pointer-events-none absolute inset-0 transition-all duration-500"
            />

            <div className="relative z-10 flex items-center justify-between text-xs uppercase tracking-[0.2em] text-white/60">
              <span>SELECT ANY 3 BAGS</span>
              <span className="tabular-nums font-bold text-white">
                {selected.length} / 3 SELECTED
              </span>
            </div>

            <div className="relative z-10 my-10 grid grid-cols-3 gap-3 sm:gap-6">
              {[0, 1, 2].map((slotIdx) => {
                const item = selected[slotIdx];
                return (
                  <div
                    key={slotIdx}
                    className="relative flex h-44 sm:h-56 items-center justify-center rounded-2xl border border-dashed border-white/20 bg-black/25 p-3"
                  >
                    {!item ? (
                      <span className="font-display text-4xl text-white/15 tabular-nums">
                        {slotIdx + 1}
                      </span>
                    ) : (
                      <AnimatePresence mode="popLayout">
                        <motion.div
                          key={`${item.id}-${slotIdx}`}
                          initial={{ scale: 0.65, y: 24, opacity: 0 }}
                          animate={{ scale: 1, y: 0, opacity: 1 }}
                          exit={{ scale: 0.7, opacity: 0 }}
                          transition={{ type: 'spring', stiffness: 320, damping: 22 }}
                          className="relative flex flex-col items-center"
                        >
                          <MiniBagGraphic flavor={item} className="h-36 w-24 sm:h-44 sm:w-32" />
                          <button
                            type="button"
                            onClick={() => handleRemoveSlot(slotIdx)}
                            aria-label={`Remove ${item.shortName}`}
                            className="absolute -top-2 -right-2 flex h-6 w-6 items-center justify-center rounded-full bg-white text-black shadow hover:bg-[#FFD200] cursor-pointer"
                          >
                            <X className="h-3.5 w-3.5" />
                          </button>
                        </motion.div>
                      </AnimatePresence>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="relative z-10 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-white/10 pt-6">
              <div className="flex items-center gap-3">
                <Sparkles className="h-4 w-4 text-[#FFD200]" />
                <span className="text-xs text-white/75 tabular-nums">
                  Regular <s className="text-white/40">$7.47</s> → Bundle{' '}
                  <strong className="text-white">${THREE_PACK_PRICE.toFixed(2)}</strong>
                </span>
              </div>

              <button
                type="button"
                disabled={!isComplete}
                onClick={handleAddBundle}
                className={`w-full sm:w-auto flex items-center justify-center gap-2 rounded-full px-7 py-3.5 text-xs font-extrabold tracking-[0.18em] uppercase transition tabular-nums ${
                  isComplete
                    ? 'bg-[#FFD200] text-[#111111] hover:bg-white cursor-pointer'
                    : 'bg-white/10 text-white/40 cursor-not-allowed'
                }`}
              >
                {isComplete && <Check className="h-4 w-4" />}
                <span>
                  {isComplete
                    ? `ADD TO BASKET — $${THREE_PACK_PRICE.toFixed(2)}`
                    : `PICK ${3 - selected.length} MORE BAG${3 - selected.length > 1 ? 'S' : ''}`}
                </span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </PageSheet>
  );
}
