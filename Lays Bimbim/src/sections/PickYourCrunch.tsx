import { useRef, useState } from 'react';
import { motion, useAnimationFrame, useMotionValue, useTransform } from 'framer-motion';
import { Plus } from 'lucide-react';
import { FLAVORS, type Flavor } from '../data/flavors';
import { useCart } from '../context/CartContext';
import { PageSheet } from '../components/PageSheet';
import { MiniBagGraphic } from './GrabABag';

function SineWaveBagCard({
  flavor,
  index,
  phaseMV,
  onAdd,
}: {
  flavor: Flavor;
  index: number;
  phaseMV: ReturnType<typeof useMotionValue<number>>;
  onAdd: (f: Flavor) => void;
}) {
  const y = useTransform(phaseMV, (p) => Math.sin(p + index * 0.85) * 16);
  const rotate = useTransform(phaseMV, (p) => Math.cos(p + index * 0.85) * 3.5);

  return (
    <motion.div
      style={{ y, rotate }}
      whileHover={{ scale: 1.05 }}
      className="group shrink-0 w-44 sm:w-52 flex flex-col items-center text-center select-none"
    >
      <div className="relative mb-4">
        <MiniBagGraphic flavor={flavor} className="h-52 w-36 sm:h-60 sm:w-44" />
        <button
          type="button"
          onClick={() => onAdd(flavor)}
          aria-label={`Add ${flavor.shortName}`}
          className="absolute -bottom-3 right-2 flex h-9 w-9 items-center justify-center rounded-full bg-[#111111] text-white shadow-lg opacity-90 transition group-hover:opacity-100 group-hover:bg-[#D61F26] cursor-pointer"
        >
          <Plus className="h-4 w-4" />
        </button>
      </div>
      <p className="font-display text-lg tracking-wide text-[#111111]">{flavor.name}</p>
      <p className="text-[11px] font-semibold tracking-[0.16em] uppercase text-black/50 tabular-nums">
        CRUNCH {flavor.crunchRating}/10
      </p>
    </motion.div>
  );
}

export function PickYourCrunch() {
  const { addSingleBag } = useCart();
  const phaseMV = useMotionValue(0);
  const [hovered, setHovered] = useState(false);
  const stripRef = useRef<HTMLDivElement>(null);

  useAnimationFrame((_, delta) => {
    if (hovered) return;
    phaseMV.set(phaseMV.get() + delta * 0.0018);
  });

  return (
    <PageSheet id="crunch" zIndex={40} className="bg-[#EDEAE4] text-[#111111]">
      <div className="py-24 sm:py-32">
        <div className="mx-auto max-w-7xl px-6 sm:px-10 mb-14 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-[11px] font-bold tracking-[0.22em] uppercase text-black/50">
              ACOUSTIC TEXTURE INDEX
            </p>
            <h2 className="mt-2 font-display text-6xl sm:text-8xl leading-[0.88] tracking-tight">
              PICK YOUR{' '}
              <span className="font-serif-editorial italic font-normal text-[#D61F26]">
                Crunch
              </span>
            </h2>
          </div>
          <p className="text-xs font-semibold tracking-[0.18em] uppercase text-black/55">
            HOVER TO PAUSE • CLICK + TO ADD
          </p>
        </div>

        <div
          ref={stripRef}
          onMouseEnter={() => setHovered(true)}
          onMouseLeave={() => setHovered(false)}
          className="no-scrollbar flex items-center gap-8 sm:gap-12 overflow-x-auto px-8 sm:px-16 py-10"
        >
          {FLAVORS.map((flavor, idx) => (
            <SineWaveBagCard
              key={flavor.id}
              flavor={flavor}
              index={idx}
              phaseMV={phaseMV}
              onAdd={addSingleBag}
            />
          ))}
        </div>

        {/* Editorial barcode/ruler bottom strip */}
        <div className="mx-auto max-w-7xl px-6 sm:px-10 mt-8">
          <div className="flex items-center justify-between border-t border-black/15 pt-4">
            <div className="flex items-center gap-1">
              {Array.from({ length: 36 }).map((_, i) => (
                <span
                  key={i}
                  className={`block bg-black/35 ${i % 5 === 0 ? 'h-4 w-0.5' : 'h-2 w-px'}`}
                />
              ))}
            </div>
            <span className="text-[11px] font-bold tracking-[0.2em] uppercase text-black/50 tabular-nums">
              01 — 08 • 1.35MM CUT
            </span>
          </div>
        </div>
      </div>
    </PageSheet>
  );
}
