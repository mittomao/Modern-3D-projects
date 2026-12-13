import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  motion,
  useAnimationFrame,
  useMotionValue,
  useTransform,
  type MotionValue,
} from 'framer-motion';
import { ArrowRight, Check, Plus, Sparkles } from 'lucide-react';
import { ROSELLE_SHADES, getDiscountedPrice, type LipShade } from '../data/shades';
import {
  useProductReveal,
  useScrollReveal,
  useSectionTransition,
} from '../lib/smoothScroll';
import { Tilt3DCard } from '../components/ui/Tilt3DCard';

gsap.registerPlugin(ScrollTrigger);

const CARD_STRIDE = 312; // 288px card width + 24px gap
const LOOP_WIDTH = ROSELLE_SHADES.length * CARD_STRIDE;

const CARD_TAGLINES = [
  'Ten muses.',
  'Kiss often.',
  'One swipe.',
  'Ten muses.',
  'Kiss often.',
  'One swipe.',
  'Ten muses.',
  'Kiss often.',
  'One swipe.',
];

interface WaveMuseCardProps {
  shade: LipShade;
  idx: number;
  tagline: string;
  trackX: MotionValue<number>;
  isHovered: boolean;
  isAdded: boolean;
  onHoverChange: (hovering: boolean) => void;
  onToggleAdd: () => void;
}

function WaveMuseCard({
  shade,
  idx,
  tagline,
  trackX,
  isHovered,
  isAdded,
  onHoverChange,
  onToggleAdd,
}: WaveMuseCardProps) {
  const finalPrice = getDiscountedPrice(shade);

  // Continuous travelling sine wave: y & tangential slope rotation at 60fps
  const waveY = useTransform(
    trackX,
    (tx) => Math.sin((idx * CARD_STRIDE + tx) * 0.0045) * 34
  );
  const waveRotate = useTransform(trackX, (tx) =>
    isHovered ? 0 : Math.cos((idx * CARD_STRIDE + tx) * 0.0045) * 7.5
  );

  return (
    <motion.div
      style={{ y: waveY, rotate: waveRotate }}
      onMouseEnter={() => onHoverChange(true)}
      onMouseLeave={() => onHoverChange(false)}
      className="flex w-72 shrink-0 flex-col gpu-layer"
    >
      <Tilt3DCard maxTilt={10} className="w-full">
        <div
          className={`relative aspect-[3/4] w-full overflow-hidden rounded-2xl border transition-all duration-300 ${
            isHovered
              ? 'border-champagne-200/95 shadow-[0_28px_60px_rgba(0,0,0,0.72)]'
              : 'border-white/25 shadow-[0_18px_40px_rgba(0,0,0,0.45)]'
          }`}
        >
          {/* Full-Bleed Editorial Portrait */}
          <img
            src={shade.museImageUrl}
            alt={shade.museName}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-500 hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-velvet-950/95 via-velvet-950/25 to-black/20" />

          {/* Top-Left Number Badge */}
          <div className="absolute top-3.5 left-3.5 flex h-7 w-7 items-center justify-center rounded-full border border-white/35 bg-velvet-950/55 text-[10px] font-semibold text-ivory-100 backdrop-blur-md">
            {String((idx % ROSELLE_SHADES.length) + 1).padStart(2, '0')}
          </div>

          {/* Bottom Card Editorial Overlay */}
          <div className="absolute inset-x-0 bottom-0 p-4">
            <p className="text-[9px] uppercase tracking-[0.22em] text-champagne-200/90">
              {shade.collection} • {shade.finish}
            </p>
            <h3 className="mt-0.5 font-editorial text-2xl font-semibold italic leading-tight text-ivory-100">
              {shade.museName}
            </h3>
            <p className="mt-1 line-clamp-2 text-[11px] leading-snug text-ivory-100/75">
              {shade.museQuote}
            </p>

            {/* Swatch + Price + ADD Pill */}
            <div className="mt-3 flex items-center justify-between gap-2 border-t border-white/15 pt-2.5">
              <div className="flex items-center gap-2">
                <span
                  className="h-5 w-5 rounded-full border border-white/50 shadow-inner"
                  style={{ backgroundColor: shade.hex }}
                />
                <div>
                  <p className="text-[9px] uppercase tracking-wider text-blush-200/80">
                    {shade.name}
                  </p>
                  <p className="text-xs font-semibold text-ivory-100">
                    ${finalPrice}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onToggleAdd();
                }}
                className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-[10px] font-semibold uppercase tracking-wider transition ${
                  isAdded
                    ? 'bg-champagne-200 text-velvet-950'
                    : 'bg-ivory-100 text-velvet-950 hover:bg-champagne-200'
                }`}
              >
                {isAdded ? (
                  <>
                    <Check className="h-3 w-3" />
                    <span>Added</span>
                  </>
                ) : (
                  <>
                    <span>Add</span>
                    <Plus className="h-3 w-3" />
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </Tilt3DCard>

      {/* Bottom Tagline Following the Wave */}
      <div className="mt-4 flex items-center gap-1.5 pl-2 text-crimson-500">
        <Sparkles className="h-3 w-3 text-champagne-700" />
        <span className="font-editorial text-base italic">{tagline}</span>
      </div>
    </motion.div>
  );
}

export function WornByMuses() {
  const sectionRef = useRef<HTMLElement>(null);
  const [isPaused, setIsPaused] = useState(false);
  const [addedIds, setAddedIds] = useState<string[]>([]);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const trackX = useMotionValue(0);
  const velocityBoostRef = useRef(0);

  useScrollReveal(sectionRef);
  useProductReveal(sectionRef);
  useSectionTransition(sectionRef);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: el,
        start: 'top bottom',
        end: 'bottom top',
        onUpdate: (self) => {
          // Gently accelerate wave speed based on scroll velocity
          const vel = Math.min(2500, Math.abs(self.getVelocity()));
          velocityBoostRef.current = vel * 0.00018;
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  useAnimationFrame((_, delta) => {
    if (isPaused) return;
    const dt = Math.min(delta, 40);
    velocityBoostRef.current *= 0.92;
    const speed = 0.055 + velocityBoostRef.current;
    let next = trackX.get() - dt * speed;
    if (next <= -LOOP_WIDTH) {
      next += LOOP_WIDTH;
    }
    trackX.set(next);
  });

  const toggleAdd = (id: string) => {
    setAddedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const marqueeShades = [...ROSELLE_SHADES, ...ROSELLE_SHADES];

  return (
    <section
      ref={sectionRef}
      id="muses"
      className="relative overflow-hidden bg-porcelain py-16 text-espresso-900 md:py-24"
    >
      <div data-section-stage>
      {/* Top Editorial Header */}
      <div
        data-reveal
        className="mx-auto flex max-w-7xl flex-col justify-between gap-6 px-5 sm:px-8 md:flex-row md:items-end md:px-10"
      >
        <div>
          <p className="text-[10px] uppercase tracking-[0.3em] text-crimson-500 font-semibold">
            02 • Editorial Lookbook
          </p>
          <h2 className="mt-1 font-editorial text-5xl font-semibold tracking-tight text-espresso-900 sm:text-6xl md:text-7xl">
            WORN BY <span className="italic font-normal text-crimson-500">muses</span>
          </h2>
        </div>

        <div className="max-w-md md:text-right">
          <p className="text-xs leading-relaxed text-espresso-700 sm:text-sm">
            Nine faces, nine Roselle shades — nudes to noir, shot the way
            they&apos;re meant to be worn. Pause on a portrait, add its shade to
            your bag.
          </p>
          <p className="mt-2 text-[10px] uppercase tracking-[0.26em] text-crimson-500/85">
            ↔ Hover to Pause • Click to Add
          </p>
        </div>
      </div>

      {/* Travelling Sine-Wave Carousel */}
      <div
        data-wipe-reveal
        className="relative mt-10 w-full overflow-hidden py-14"
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => {
          setIsPaused(false);
          setHoveredIdx(null);
        }}
      >
        <motion.div
          style={{ x: trackX }}
          className="flex w-max gap-6 px-6 gpu-layer"
        >
          {marqueeShades.map((shade, idx) => (
            <WaveMuseCard
              key={`${shade.id}-${idx}`}
              shade={shade}
              idx={idx}
              tagline={CARD_TAGLINES[idx % CARD_TAGLINES.length]}
              trackX={trackX}
              isHovered={hoveredIdx === idx}
              isAdded={addedIds.includes(shade.id)}
              onHoverChange={(hovering) => setHoveredIdx(hovering ? idx : null)}
              onToggleAdd={() => toggleAdd(shade.id)}
            />
          ))}
        </motion.div>
      </div>

      {/* Bottom Action Pills */}
      <div className="mt-4 flex flex-wrap items-center justify-center gap-4 px-5">
        <a
          href="#pick-your-pout"
          className="inline-flex items-center gap-2 rounded-full bg-espresso-900 px-5 py-2.5 text-xs font-medium text-ivory-100 shadow-lg transition hover:bg-crimson-500"
        >
          <span>Shop all shades</span>
          <span className="flex h-5 w-5 items-center justify-center rounded-full bg-ivory-100 text-espresso-900">
            <ArrowRight className="h-3 w-3" />
          </span>
        </a>

        <a
          href="#find-your-match"
          className="inline-flex items-center gap-2 rounded-full border border-espresso-900/20 bg-white/75 px-5 py-2.5 text-xs font-medium text-espresso-900 backdrop-blur-md transition hover:border-crimson-500"
        >
          <span>Find your match</span>
          <ArrowRight className="h-3.5 w-3.5 text-crimson-500" />
        </a>
      </div>
      </div>
    </section>
  );
}
