import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, Minus, Plus, Trash2, X } from 'lucide-react';
import { useCart } from '../context/CartContext';

export function CartDrawer() {
  const { items, isOpen, subtotal, totalSavings, closeCart, updateQuantity, removeItem, clearCart } =
    useCart();
  const [checkedOut, setCheckedOut] = useState(false);

  const handleCheckout = () => {
    setCheckedOut(true);
    window.setTimeout(() => {
      clearCart();
      setCheckedOut(false);
      closeCart();
    }, 2200);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeCart}
            className="fixed inset-0 z-[80] bg-black/65 backdrop-blur-sm"
          />

          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 30, stiffness: 320 }}
            className="fixed top-0 right-0 bottom-0 z-[90] flex w-full max-w-md flex-col bg-[#EDEAE4] text-[#111111] shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-black/10 px-6 py-5">
              <div>
                <p className="text-[10px] font-bold tracking-[0.22em] uppercase text-black/50">
                  YOUR STASH
                </p>
                <h2 className="font-display text-3xl tracking-tight">BASKET</h2>
              </div>
              <button
                type="button"
                onClick={closeCart}
                aria-label="Close basket"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-black/15 transition hover:bg-black hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
              {checkedOut ? (
                <div className="flex h-full flex-col items-center justify-center text-center py-12">
                  <CheckCircle2 className="h-14 w-14 text-emerald-600 mb-4" />
                  <h3 className="font-display text-3xl">ORDER SEALED!</h3>
                  <p className="mt-2 text-sm text-black/65 max-w-xs">
                    Your nitrogen-cushioned crunch box is being packed in our concept studio.
                  </p>
                </div>
              ) : items.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center text-center py-12">
                  <p className="font-serif-editorial italic text-3xl text-black/60">
                    Your bag is empty.
                  </p>
                  <p className="mt-2 text-xs uppercase tracking-[0.18em] text-black/45">
                    Pick a flavor or build a 3-Pack to save $1.49
                  </p>
                </div>
              ) : (
                items.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-2xl border border-black/10 bg-white p-4 shadow-sm"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div className="flex -space-x-2">
                          {item.flavors.map((flav, i) => (
                            <span
                              key={`${flav.id}-${i}`}
                              style={{ backgroundColor: flav.primaryColor }}
                              className="flex h-11 w-9 items-center justify-center rounded-lg border border-white/60 text-[8px] font-black text-white shadow"
                            >
                              LAY&apos;S
                            </span>
                          ))}
                        </div>
                        <div>
                          <h4 className="font-display text-lg leading-tight">{item.title}</h4>
                          <p className="text-xs text-black/55">
                            {item.flavors.map((f) => f.shortName).join(' • ')}
                          </p>
                          {item.savings && (
                            <span className="mt-1 inline-block rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800 tabular-nums">
                              SAVED ${item.savings.toFixed(2)}
                            </span>
                          )}
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => removeItem(item.id)}
                        className="text-black/35 hover:text-red-600 cursor-pointer"
                        aria-label="Remove item"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>

                    <div className="mt-4 flex items-center justify-between">
                      <div className="flex items-center gap-2 rounded-full border border-black/15 px-2 py-1">
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.id, -1)}
                          className="p-1 hover:text-black cursor-pointer"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="w-6 text-center text-xs font-bold tabular-nums">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.id, 1)}
                          className="p-1 hover:text-black cursor-pointer"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>

                      <span className="font-bold text-sm tabular-nums">
                        ${(item.unitPrice * item.quantity).toFixed(2)}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>

            {items.length > 0 && !checkedOut && (
              <div className="border-t border-black/10 bg-white px-6 py-5 space-y-3">
                {totalSavings > 0 && (
                  <div className="flex items-center justify-between text-xs font-semibold text-emerald-700 tabular-nums">
                    <span>3-PACK SAVINGS</span>
                    <span>-${totalSavings.toFixed(2)}</span>
                  </div>
                )}
                <div className="flex items-center justify-between text-base font-extrabold tabular-nums">
                  <span>SUBTOTAL</span>
                  <span>${subtotal.toFixed(2)}</span>
                </div>
                <button
                  type="button"
                  onClick={handleCheckout}
                  className="w-full rounded-full bg-[#111111] py-3.5 text-xs font-bold tracking-[0.2em] uppercase text-white transition hover:bg-[#D61F26] cursor-pointer"
                >
                  CHECKOUT — ${subtotal.toFixed(2)}
                </button>
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
