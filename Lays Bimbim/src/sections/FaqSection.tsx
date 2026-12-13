import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Plus } from 'lucide-react';
import { FAQ_ITEMS } from '../data/flavors';
import { PageSheet } from '../components/PageSheet';

export function FaqSection() {
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  return (
    <PageSheet id="faq" zIndex={50} className="bg-[#F5F2EB] text-[#111111]">
      <div className="mx-auto max-w-7xl px-6 py-24 sm:px-10 sm:py-32">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Left Giant Q&A Display */}
          <div className="lg:col-span-5 lg:sticky lg:top-28">
            <p className="text-[11px] font-bold tracking-[0.22em] uppercase text-black/45">
              CURATED ANSWERS
            </p>
            <h2 className="mt-2 font-display text-[24vw] sm:text-[14vw] lg:text-[11rem] leading-[0.82] tracking-tighter text-[#111111]">
              Q&amp;A
            </h2>
            <p className="mt-4 max-w-xs text-sm text-black/65">
              Everything you want to know before tearing open your next nitrogen-sealed bag.
            </p>
          </div>

          {/* Right Accordion */}
          <div className="lg:col-span-7 divide-y divide-black/15 border-t border-b border-black/15">
            {FAQ_ITEMS.map((item, idx) => {
              const isOpen = openIdx === idx;
              return (
                <div key={item.question} className="py-5 sm:py-6">
                  <button
                    type="button"
                    onClick={() => setOpenIdx(isOpen ? null : idx)}
                    className="flex w-full items-center justify-between gap-4 text-left cursor-pointer"
                  >
                    <span className="font-semibold text-base sm:text-xl leading-snug text-[#111111]">
                      {item.question}
                    </span>
                    <span
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-black/20 transition-transform duration-300 ${
                        isOpen ? 'rotate-45 bg-[#111111] text-white' : ''
                      }`}
                    >
                      <Plus className="h-4 w-4" />
                    </span>
                  </button>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                        className="overflow-hidden"
                      >
                        <p className="pt-3 pr-10 text-sm leading-relaxed text-black/70">
                          {item.answer}
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </PageSheet>
  );
}
