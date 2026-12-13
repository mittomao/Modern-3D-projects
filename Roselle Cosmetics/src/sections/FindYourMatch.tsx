import { Suspense, useRef, useState } from 'react';
import { OrbitControls } from '@react-three/drei';
import { motion } from 'framer-motion';
import { Box, Check, Heart, Sparkles } from 'lucide-react';
import {
  FINISH_DESCRIPTIONS,
  ROSELLE_SHADES,
  SHADE_FINISHES,
  getDiscountedPrice,
  type LipFinish,
  type LipShade,
} from '../data/shades';
import {
  useProductReveal,
  useScrollReveal,
  useSectionTransition,
} from '../lib/smoothScroll';
import { Lazy3DCanvas } from '../components/3d/Lazy3DCanvas';
import { Lips3D } from '../components/3d/Lips3D';
import { LipstickStudioLights } from '../components/3d/Lipstick3D';
import { LipsSwatchSVG } from '../components/svg/LipsSwatchSVG';
import { Tilt3DCard } from '../components/ui/Tilt3DCard';

export function FindYourMatch() {
  const sectionRef = useRef<HTMLElement>(null);
  const [finishFilter, setFinishFilter] = useState<LipFinish | 'All'>('All');
  const [selectedShade, setSelectedShade] = useState<LipShade>(ROSELLE_SHADES[0]);
  const [savedIds, setSavedIds] = useState<string[]>([]);
  const [use3DOrbit, setUse3DOrbit] = useState(false);

  useScrollReveal(sectionRef);
  useProductReveal(sectionRef);
  useSectionTransition(sectionRef);

  const visibleShades =
    finishFilter === 'All'
      ? ROSELLE_SHADES
      : ROSELLE_SHADES.filter((s) => s.finish === finishFilter);

  const handleFilterChange = (nextFilter: LipFinish | 'All') => {
    setFinishFilter(nextFilter);
    if (nextFilter !== 'All' && selectedShade.finish !== nextFilter) {
      const firstMatch = ROSELLE_SHADES.find((s) => s.finish === nextFilter);
      if (firstMatch) setSelectedShade(firstMatch);
    }
  };

  const toggleSaved = (id: string) => {
    setSavedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const isSaved = savedIds.includes(selectedShade.id);
  const finalPrice = getDiscountedPrice(selectedShade);

  return (
    <section
      ref={sectionRef}
      id="find-your-match"
      className="relative bg-porcelain px-5 py-16 text-espresso-900 sm:px-8 md:py-24"
    >
      <div data-section-stage className="mx-auto max-w-6xl">
        {/* Centered Header (Video-Matched) */}
        <div data-reveal className="text-center">
          <p className="text-[11px] font-semibold uppercase tracking-[0.3em] text-crimson-500">
            Virtual Lip Atelier
          </p>
          <h2 className="mt-2 font-editorial text-4xl font-semibold tracking-tight text-espresso-900 sm:text-6xl">
            FIND YOUR <span className="italic font-normal text-crimson-500">match</span>
          </h2>
        </div>

        {/* Unified Dark-Velvet Rounded Try-On Card */}
        <div
          data-wipe-reveal
          className="relative mt-10 grid items-center gap-8 overflow-hidden rounded-[2.25rem] border border-white/15 bg-[#220409] p-6 shadow-[0_32px_90px_rgba(0,0,0,0.7)] sm:p-10 lg:grid-cols-12 lg:p-12"
        >
          {/* Diagonal Light-Sweep Shimmer on Shade Change */}
          <motion.div
            key={`sweep-${selectedShade.id}`}
            initial={{ x: '-120%', opacity: 0.45 }}
            animate={{ x: '220%', opacity: 0 }}
            transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
            className="pointer-events-none absolute inset-y-0 left-0 z-0 w-1/3 -skew-x-12 bg-gradient-to-r from-transparent via-champagne-200/20 to-transparent gpu-layer"
          />

          {/* Left: Sculpted Lips Stage (Editorial Vector Default + 3D Orbit Toggle) */}
          <div className="relative flex flex-col items-center justify-center py-4 lg:col-span-6">
            <motion.div
              className="pointer-events-none absolute h-64 w-64 rounded-full blur-3xl gpu-layer"
              animate={{ backgroundColor: selectedShade.hex }}
              transition={{ duration: 0.45 }}
              style={{ opacity: 0.36 }}
            />

            <div className="relative z-10 mb-3 self-end">
              <button
                type="button"
                onClick={() => setUse3DOrbit((prev) => !prev)}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/5 px-3 py-1 text-[10px] uppercase tracking-wider text-champagne-200 transition hover:border-champagne-200"
              >
                {use3DOrbit ? (
                  <>
                    <Sparkles className="h-3 w-3" />
                    <span>Studio Swatch</span>
                  </>
                ) : (
                  <>
                    <Box className="h-3 w-3" />
                    <span>3D Orbit</span>
                  </>
                )}
              </button>
            </div>

            {use3DOrbit ? (
              <div className="relative z-10 h-64 w-full sm:h-72">
                <Lazy3DCanvas
                  camera={{ position: [0, 0, 4.2], fov: 38 }}
                  dpr={[1, 2]}
                  className="cursor-grab active:cursor-grabbing"
                >
                  <LipstickStudioLights />
                  <Suspense fallback={null}>
                    <Lips3D shade={selectedShade} />
                  </Suspense>
                  <OrbitControls
                    enableZoom={false}
                    enablePan={false}
                    minPolarAngle={Math.PI / 3}
                    maxPolarAngle={Math.PI / 1.75}
                  />
                </Lazy3DCanvas>
              </div>
            ) : (
              <Tilt3DCard maxTilt={12} className="relative z-10 flex w-full justify-center py-4">
                <LipsSwatchSVG shade={selectedShade} className="w-72 sm:w-96" />
              </Tilt3DCard>
            )}

            <p className="relative z-10 mt-3 text-center text-xs text-blush-200/70">
              {FINISH_DESCRIPTIONS[selectedShade.finish]}
            </p>
          </div>

          {/* Right: Shade Heading, Swatch Row & Finish Filters */}
          <div className="lg:col-span-6">
            <p className="text-[11px] uppercase tracking-[0.26em] text-champagne-200/90">
              {selectedShade.code} • {selectedShade.finish} Finish
            </p>
            <h3 className="mt-1 font-editorial text-4xl font-semibold uppercase tracking-tight text-ivory-100 sm:text-5xl">
              {selectedShade.name}
            </h3>

            <div className="mt-3 flex items-center gap-4">
              <span className="text-xl font-semibold text-champagne-200">
                ${finalPrice}
              </span>
              {selectedShade.discountPercent > 0 && (
                <span className="text-sm text-blush-200/45 line-through">
                  ${selectedShade.price}
                </span>
              )}
              <button
                type="button"
                onClick={() => toggleSaved(selectedShade.id)}
                className={`ml-auto inline-flex items-center gap-1.5 rounded-full border px-4 py-1.5 text-xs font-medium transition ${
                  isSaved
                    ? 'border-champagne-200 bg-champagne-200 text-velvet-950'
                    : 'border-white/25 bg-white/5 text-champagne-200 hover:border-champagne-200'
                }`}
              >
                {isSaved ? (
                  <>
                    <Check className="h-3.5 w-3.5" />
                    <span>Saved</span>
                  </>
                ) : (
                  <>
                    <Heart className="h-3.5 w-3.5" />
                    <span>Save Shade</span>
                  </>
                )}
              </button>
            </div>

            {/* Circular Swatch Row */}
            <div className="mt-7">
              <p className="mb-3 text-[11px] uppercase tracking-[0.22em] text-blush-200/70">
                Tap a Swatch ({visibleShades.length})
              </p>
              <div className="flex flex-wrap gap-3">
                {visibleShades.map((shade) => {
                  const active = shade.id === selectedShade.id;
                  return (
                    <div key={shade.id} data-product-item>
                      <motion.button
                        type="button"
                        title={shade.name}
                        aria-label={`Try ${shade.name}`}
                        onClick={() => setSelectedShade(shade)}
                        whileHover={{ scale: 1.15 }}
                        whileTap={{ scale: 0.95 }}
                        className={`h-10 w-10 rounded-full border-2 transition-shadow ${
                          active
                            ? 'scale-110 border-ivory-100 ring-2 ring-champagne-300/80 ring-offset-2 ring-offset-[#220409]'
                            : 'border-white/25 hover:border-white/60'
                        }`}
                        style={{ backgroundColor: shade.hex }}
                      />
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Finish Selector Pills */}
            <div className="mt-7 border-t border-white/10 pt-5">
              <p className="mb-3 text-[11px] uppercase tracking-[0.22em] text-blush-200/70">
                Filter by Finish
              </p>
              <div className="flex flex-wrap gap-2.5">
                {(['All', ...SHADE_FINISHES] as const).map((finish) => {
                  const active = finishFilter === finish;
                  return (
                    <button
                      key={finish}
                      type="button"
                      onClick={() => handleFilterChange(finish)}
                      className={`rounded-full px-5 py-2 text-xs font-medium uppercase tracking-[0.18em] transition ${
                        active
                          ? 'bg-ivory-100 text-velvet-950 shadow-md'
                          : 'border border-white/20 bg-white/5 text-ivory-100/80 hover:border-white/45'
                      }`}
                    >
                      {finish}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
