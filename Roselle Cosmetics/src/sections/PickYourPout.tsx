import { useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Check, Plus } from 'lucide-react';
import { ROSELLE_SHADES, getDiscountedPrice } from '../data/shades';
import {
  useProductReveal,
  useScrollReveal,
  useSectionTransition,
} from '../lib/smoothScroll';
import { LipstickSVG } from '../components/svg/LipstickSVG';
import { Tilt3DCard } from '../components/ui/Tilt3DCard';
import { CarouselControls } from '../components/ui/CarouselControls';

export function PickYourPout() {
  const sectionRef = useRef<HTMLElement>(null);
  const [activeIndex, setActiveIndex] = useState(2);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [addedIds, setAddedIds] = useState<string[]>([]);

  useScrollReveal(sectionRef);
  useProductReveal(sectionRef);
  useSectionTransition(sectionRef);

  const total = ROSELLE_SHADES.length;

  const handlePrev = () => setActiveIndex((prev) => (prev - 1 + total) % total);
  const handleNext = () => setActiveIndex((prev) => (prev + 1) % total);

  const toggleAdd = (id: string) => {
    setAddedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const getOffset = (index: number) => {
    let diff = index - activeIndex;
    if (diff > total / 2) diff -= total;
    if (diff < -total / 2) diff += total;
    return diff;
  };

  return (
    <section
      ref={sectionRef}
      id="pick-your-pout"
      className="relative overflow-hidden bg-porcelain py-16 text-espresso-900 md:py-24"
    >
      <div data-section-stage className="mx-auto max-w-7xl px-5 sm:px-8 md:px-10">
        {/* Video-Matched Split Header */}
        <div
          data-reveal
          className="flex flex-col justify-between gap-6 md:flex-row md:items-end"
        >
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.3em] text-crimson-500">
              04 • The Shade Bar
            </p>
            <h2 className="mt-1 font-editorial text-5xl font-semibold tracking-tight text-espresso-900 sm:text-6xl md:text-7xl">
              PICK YOUR <span className="italic font-normal text-crimson-500">pout</span>
            </h2>
          </div>

          <div className="flex flex-col items-start gap-3 md:items-end md:text-right">
            <p className="max-w-sm text-xs leading-relaxed text-espresso-700 sm:text-sm">
              Tilt a card, hover to uncap a swatch, press it. Hit{' '}
              <span className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-espresso-900 text-[10px] font-bold text-ivory-100">
                +
              </span>{' '}
              to drop a shade into your bag.
            </p>
            <CarouselControls
              onPrev={handlePrev}
              onNext={handleNext}
              current={activeIndex + 1}
              total={total}
              prevLabel="Previous shade card"
              nextLabel="Next shade card"
            />
          </div>
        </div>

        {/* 3D Curved Perspective Card Carousel (Video-Matched 00:19–00:22) */}
        <div
          data-wipe-reveal
          className="relative mt-10 flex h-[430px] items-center justify-center sm:h-[470px]"
          style={{ perspective: 1400 }}
        >
          {ROSELLE_SHADES.map((shade, index) => {
            const offset = getOffset(index);
            const absOffset = Math.abs(offset);
            if (absOffset > 2) return null;

            const isCenter = offset === 0;
            const isHovered = hoveredId === shade.id;
            const isOpen = isCenter || isHovered;
            const isAdded = addedIds.includes(shade.id);
            const finalPrice = getDiscountedPrice(shade);

            const xShift = offset * 255;
            const rotateY = offset * -14;
            const scale = isCenter ? 1.04 : absOffset === 1 ? 0.92 : 0.78;
            const opacity = isCenter ? 1 : absOffset === 1 ? 0.88 : 0.55;

            return (
              <motion.div
                key={shade.id}
                onClick={() => setActiveIndex(index)}
                onMouseEnter={() => setHoveredId(shade.id)}
                onMouseLeave={() => setHoveredId(null)}
                animate={{
                  x: xShift,
                  rotateY,
                  scale,
                  opacity,
                }}
                transition={{ type: 'spring', stiffness: 230, damping: 24 }}
                style={{
                  zIndex: 20 - absOffset,
                  transformStyle: 'preserve-3d',
                }}
                className="absolute w-64 cursor-pointer gpu-layer sm:w-72"
              >
                <Tilt3DCard maxTilt={11}>
                  <div
                    className={`relative flex h-[390px] flex-col justify-between overflow-visible rounded-3xl border p-5 backdrop-blur-md transition-colors duration-300 sm:h-[420px] ${
                      isOpen
                        ? 'border-crimson-500/45 bg-gradient-to-b from-[#4A0B18] via-[#340610] to-[#1E0308] shadow-[0_28px_65px_rgba(38,9,16,0.35)]'
                        : 'border-espresso-900/15 bg-gradient-to-b from-[#5E1122]/90 via-[#3B0814]/95 to-[#24040C] shadow-[0_18px_40px_rgba(38,9,16,0.2)]'
                    }`}
                  >
                    {/* Card Top Meta */}
                    <div className="flex items-center justify-between text-[10px] font-semibold uppercase tracking-[0.2em] text-ivory-100/80">
                      <span>
                        {String(index + 1).padStart(2, '0')} /{' '}
                        {String(total).padStart(2, '0')}
                      </span>
                      <span>{shade.finish}</span>
                    </div>

                    {/* Giant Shade Title Behind Lipstick */}
                    <div className="pointer-events-none relative mt-2 text-center">
                      <h3 className="font-editorial text-3xl font-bold uppercase leading-[0.9] tracking-tight text-ivory-100/95 sm:text-4xl">
                        {shade.name}
                      </h3>
                    </div>

                    {/* 3D-Popped Lipstick Layer (translateZ forward!) */}
                    <div
                      className="relative my-auto flex h-44 items-center justify-center pt-4"
                      style={{ transform: 'translateZ(36px)' }}
                    >
                      <LipstickSVG
                        shade={shade}
                        isOpen={isOpen}
                        capTilt={isOpen ? -10 : 0}
                        className="w-24 sm:w-28 drop-shadow-[0_18px_28px_rgba(0,0,0,0.55)]"
                      />
                    </div>

                    {/* Finish Meter Bars + Price + Add Button */}
                    <div className="space-y-3 border-t border-white/15 pt-3">
                      <div className="grid grid-cols-2 gap-2 text-[9px] uppercase tracking-wider text-ivory-100/70">
                        <div>
                          <span>Pigment</span>
                          <div className="mt-1 h-1 w-full rounded-full bg-white/15">
                            <div className="h-full w-11/12 rounded-full bg-ivory-100/80" />
                          </div>
                        </div>
                        <div>
                          <span>{shade.finish === 'Gloss' ? 'Shine' : 'Velvet'}</span>
                          <div className="mt-1 h-1 w-full rounded-full bg-white/15">
                            <div
                              className="h-full rounded-full bg-champagne-200"
                              style={{
                                width:
                                  shade.finish === 'Gloss'
                                    ? '95%'
                                    : shade.finish === 'Satin'
                                      ? '75%'
                                      : '88%',
                              }}
                            />
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center justify-between">
                        <div className="flex items-baseline gap-2">
                          <span className="font-editorial text-2xl font-semibold text-ivory-100">
                            ${finalPrice}
                          </span>
                          {shade.discountPercent > 0 && (
                            <span className="text-xs text-blush-200/55 line-through">
                              ${shade.price}
                            </span>
                          )}
                        </div>

                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleAdd(shade.id);
                          }}
                          aria-label={`Add ${shade.name} to bag`}
                          className={`flex h-9 w-9 items-center justify-center rounded-full shadow-lg transition ${
                            isAdded
                              ? 'bg-champagne-200 text-velvet-950'
                              : 'bg-ivory-100 text-velvet-950 hover:scale-110'
                          }`}
                        >
                          {isAdded ? (
                            <Check className="h-4 w-4" />
                          ) : (
                            <Plus className="h-4 w-4" />
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                </Tilt3DCard>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
