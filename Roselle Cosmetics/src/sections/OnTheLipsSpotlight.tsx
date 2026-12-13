import { Suspense, useEffect, useRef, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { AnimatePresence, motion } from 'framer-motion';
import { Box, Heart, ImageIcon, Play, X } from 'lucide-react';
import { ROSELLE_SHADES, type LipShade } from '../data/shades';
import {
  useProductReveal,
  useScrollReveal,
  useSectionTransition,
} from '../lib/smoothScroll';
import { Lips3D } from '../components/3d/Lips3D';
import { LipstickStudioLights } from '../components/3d/Lipstick3D';
import { Tilt3DCard } from '../components/ui/Tilt3DCard';
import { CarouselControls } from '../components/ui/CarouselControls';

export function OnTheLipsSpotlight() {
  const sectionRef = useRef<HTMLElement>(null);
  const [carouselIndex, setCarouselIndex] = useState(2);
  const [spotlightIndex, setSpotlightIndex] = useState<number | null>(null);
  const [likedIds, setLikedIds] = useState<string[]>([]);
  const [show3DInSpotlight, setShow3DInSpotlight] = useState(false);
  const total = ROSELLE_SHADES.length;

  useScrollReveal(sectionRef);
  useProductReveal(sectionRef);
  useSectionTransition(sectionRef);

  const toggleLike = (id: string) => {
    setLikedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handlePrevCarousel = () =>
    setCarouselIndex((prev) => (prev - 1 + total) % total);
  const handleNextCarousel = () =>
    setCarouselIndex((prev) => (prev + 1) % total);

  const getOffset = (index: number) => {
    let diff = index - carouselIndex;
    if (diff > total / 2) diff -= total;
    if (diff < -total / 2) diff += total;
    return diff;
  };

  useEffect(() => {
    if (spotlightIndex === null) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSpotlightIndex(null);
      if (e.key === 'ArrowRight') {
        setSpotlightIndex((prev) => (prev === null ? null : (prev + 1) % total));
      }
      if (e.key === 'ArrowLeft') {
        setSpotlightIndex((prev) =>
          prev === null ? null : (prev - 1 + total) % total
        );
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [spotlightIndex, total]);

  const prevIndex =
    spotlightIndex !== null ? (spotlightIndex - 1 + total) % total : null;
  const nextIndex =
    spotlightIndex !== null ? (spotlightIndex + 1) % total : null;

  return (
    <section
      ref={sectionRef}
      id="on-the-lips"
      className="relative overflow-hidden bg-velvet-radial py-16 md:py-24"
    >
      <div data-section-stage className="mx-auto max-w-7xl px-5 sm:px-8 md:px-10">
        {/* Video-Matched Split Header */}
        <div
          data-reveal
          className="flex flex-col justify-between gap-6 md:flex-row md:items-end"
        >
          <div>
            <p className="text-[10px] uppercase tracking-[0.3em] text-champagne-200/80">
              05 • Vertical Reels
            </p>
            <h2 className="mt-1 font-editorial text-5xl font-semibold tracking-tight text-ivory-100 sm:text-6xl md:text-7xl">
              ON THE <span className="italic font-normal text-blush-200">lips</span>
            </h2>
          </div>

          <div className="flex flex-col items-start gap-3 md:items-end md:text-right">
            <p className="max-w-sm text-xs leading-relaxed text-ivory-100/80 sm:text-sm">
              Nine shades filmed the way they get worn — swatched, blotted, kissed.
              Tap the center reel to watch in Spotlight.
            </p>
            <CarouselControls
              onPrev={handlePrevCarousel}
              onNext={handleNextCarousel}
              current={carouselIndex + 1}
              total={total}
              prevLabel="Previous reel"
              nextLabel="Next reel"
            />
          </div>
        </div>

        {/* 3D Curved Perspective Reels Carousel (Video-Matched 00:23–00:25) */}
        <div
          data-wipe-reveal
          className="relative mt-10 flex h-[400px] items-center justify-center sm:h-[440px]"
          style={{ perspective: 1400 }}
        >
          {ROSELLE_SHADES.map((shade, index) => {
            const offset = getOffset(index);
            const absOffset = Math.abs(offset);
            if (absOffset > 2) return null;

            const isCenter = offset === 0;
            const xShift = offset * 230;
            const rotateY = offset * -15;
            const scale = isCenter ? 1.06 : absOffset === 1 ? 0.9 : 0.74;
            const opacity = isCenter ? 1 : absOffset === 1 ? 0.85 : 0.55;

            return (
              <motion.div
                key={shade.id}
                onClick={() => {
                  if (isCenter) {
                    setShow3DInSpotlight(false);
                    setSpotlightIndex(index);
                  } else {
                    setCarouselIndex(index);
                  }
                }}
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
                className="absolute w-56 cursor-pointer gpu-layer sm:w-64"
              >
                <Tilt3DCard maxTilt={10}>
                  <div
                    className={`group relative flex aspect-[9/15] w-full flex-col justify-between overflow-hidden rounded-3xl border p-5 text-left transition-colors ${
                      isCenter
                        ? 'border-champagne-200/85 shadow-[0_28px_70px_rgba(0,0,0,0.68)]'
                        : 'border-white/25 shadow-[0_18px_40px_rgba(0,0,0,0.45)]'
                    }`}
                  >
                    <img
                      src={shade.lipImageUrl}
                      alt={shade.name}
                      loading="lazy"
                      className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-velvet-950/90 via-velvet-950/15 to-velvet-950/50" />

                    {/* Top Meta */}
                    <div className="relative z-10 flex items-center justify-between text-[10px] uppercase tracking-[0.2em] text-champagne-200">
                      <span>REEL {String(index + 1).padStart(2, '0')}</span>
                      <span className="rounded-full border border-white/25 bg-velvet-950/60 px-2.5 py-0.5 text-[9px] text-blush-200 backdrop-blur-sm">
                        {shade.finish}
                      </span>
                    </div>

                    {/* Center Play Pill on Active Reel */}
                    {isCenter && (
                      <div className="relative z-10 my-auto flex flex-col items-center">
                        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-ivory-100/95 text-velvet-950 shadow-xl transition-transform duration-300 group-hover:scale-110">
                          <Play className="ml-0.5 h-5 w-5 fill-current" />
                        </div>
                      </div>
                    )}

                    {/* Bottom Caption */}
                    <div className="relative z-10">
                      <h3 className="font-editorial text-2xl font-semibold italic text-ivory-100 drop-shadow">
                        {shade.name}
                      </h3>
                      <p className="mt-0.5 text-xs text-blush-200/85">
                        Worn by {shade.museName}
                      </p>
                    </div>
                  </div>
                </Tilt3DCard>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Spotlight Overlay Modal */}
      <AnimatePresence>
        {spotlightIndex !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={() => setSpotlightIndex(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-velvet-950/92 px-4 backdrop-blur-md"
            role="dialog"
            aria-modal="true"
            aria-label="Shade Spotlight View"
          >
            <button
              type="button"
              onClick={() => setSpotlightIndex(null)}
              aria-label="Close spotlight"
              className="absolute top-5 right-5 z-30 flex h-11 w-11 items-center justify-center rounded-full border border-champagne-300/35 bg-velvet-900/90 text-champagne-200 transition hover:bg-velvet-800"
            >
              <X className="h-5 w-5" />
            </button>

            <div
              onClick={(e) => e.stopPropagation()}
              className="relative flex w-full max-w-5xl items-center justify-center gap-4 sm:gap-8"
            >
              {prevIndex !== null && (
                <SpotlightSideCard
                  shade={ROSELLE_SHADES[prevIndex]}
                  onSelect={() => setSpotlightIndex(prevIndex)}
                />
              )}

              <motion.div
                key={ROSELLE_SHADES[spotlightIndex].id}
                initial={{ opacity: 0, scale: 0.88, y: 16 }}
                animate={{ opacity: 1, scale: 1.04, y: 0 }}
                exit={{ opacity: 0, scale: 0.88, y: -12 }}
                transition={{ type: 'spring', stiffness: 260, damping: 24 }}
                className="relative z-20 flex aspect-[9/15] w-72 flex-col justify-between overflow-hidden rounded-[2rem] border border-champagne-200/80 bg-velvet-900 p-6 shadow-[0_32px_90px_rgba(0,0,0,0.88)] sm:w-80"
              >
                {!show3DInSpotlight && (
                  <>
                    <img
                      src={ROSELLE_SHADES[spotlightIndex].lipImageUrl}
                      alt={ROSELLE_SHADES[spotlightIndex].name}
                      className="absolute inset-0 h-full w-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-velvet-950/95 via-velvet-950/20 to-velvet-950/65" />
                  </>
                )}

                <div className="relative z-10">
                  <div className="mb-3 flex gap-1">
                    {ROSELLE_SHADES.map((s, idx) => (
                      <span
                        key={s.id}
                        className={`h-0.5 flex-1 rounded-full transition-colors ${
                          idx <= spotlightIndex ? 'bg-champagne-200' : 'bg-white/25'
                        }`}
                      />
                    ))}
                  </div>
                  <div className="flex items-center justify-between text-[11px] uppercase tracking-[0.2em] text-champagne-200">
                    <span className="font-medium lowercase tracking-normal text-ivory-100">
                      @roselle.paris
                    </span>
                    <button
                      type="button"
                      onClick={() => setShow3DInSpotlight((prev) => !prev)}
                      className="inline-flex items-center gap-1 rounded-full border border-white/30 bg-velvet-950/70 px-2.5 py-0.5 text-[10px] text-champagne-200 backdrop-blur-sm transition hover:border-champagne-200"
                    >
                      {show3DInSpotlight ? (
                        <>
                          <ImageIcon className="h-3 w-3" />
                          <span>Photo</span>
                        </>
                      ) : (
                        <>
                          <Box className="h-3 w-3" />
                          <span>3D Lips</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>

                {show3DInSpotlight && (
                  <div className="relative z-10 my-auto h-52 w-full">
                    <Canvas
                      camera={{ position: [0, 0, 4.1], fov: 40 }}
                      dpr={[1, 2]}
                      className="cursor-grab active:cursor-grabbing"
                    >
                      <LipstickStudioLights />
                      <Suspense fallback={null}>
                        <Lips3D shade={ROSELLE_SHADES[spotlightIndex]} />
                      </Suspense>
                      <OrbitControls enableZoom={false} enablePan={false} />
                    </Canvas>
                  </div>
                )}

                <div className="relative z-10 mt-auto">
                  <p className="mb-3 text-xs italic leading-relaxed text-blush-200/90">
                    &ldquo;{ROSELLE_SHADES[spotlightIndex].museQuote}&rdquo;
                  </p>
                  <div className="flex items-end justify-between border-t border-white/20 pt-3">
                    <div>
                      <h3 className="font-editorial text-3xl font-semibold text-ivory-100">
                        {ROSELLE_SHADES[spotlightIndex].name}
                      </h3>
                      <p className="text-xs text-champagne-200">
                        {ROSELLE_SHADES[spotlightIndex].museName} •{' '}
                        {ROSELLE_SHADES[spotlightIndex].finish}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => toggleLike(ROSELLE_SHADES[spotlightIndex].id)}
                      aria-label="Like reel"
                      className={`flex h-9 w-9 items-center justify-center rounded-full border backdrop-blur-sm transition ${
                        likedIds.includes(ROSELLE_SHADES[spotlightIndex].id)
                          ? 'border-crimson-400 bg-crimson-500 text-white'
                          : 'border-white/30 bg-velvet-950/60 text-ivory-100 hover:border-champagne-200'
                      }`}
                    >
                      <Heart className="h-4 w-4 fill-current" />
                    </button>
                  </div>
                </div>
              </motion.div>

              {nextIndex !== null && (
                <SpotlightSideCard
                  shade={ROSELLE_SHADES[nextIndex]}
                  onSelect={() => setSpotlightIndex(nextIndex)}
                />
              )}
            </div>

            {/* Non-Overlapping Bottom Spotlight Controls */}
            <div
              onClick={(e) => e.stopPropagation()}
              className="absolute bottom-6 left-1/2 z-30 -translate-x-1/2"
            >
              <CarouselControls
                onPrev={() => prevIndex !== null && setSpotlightIndex(prevIndex)}
                onNext={() => nextIndex !== null && setSpotlightIndex(nextIndex)}
                current={spotlightIndex + 1}
                total={total}
                prevLabel="Previous spotlight card"
                nextLabel="Next spotlight card"
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}

function SpotlightSideCard({
  shade,
  onSelect,
}: {
  shade: LipShade;
  onSelect: () => void;
}) {
  return (
    <motion.button
      type="button"
      onClick={onSelect}
      whileHover={{ scale: 0.82, opacity: 0.72 }}
      transition={{ type: 'spring', stiffness: 260, damping: 24 }}
      className="relative hidden aspect-[9/15] w-56 scale-75 flex-col justify-between overflow-hidden rounded-3xl border border-white/25 bg-velvet-900 p-5 text-left opacity-55 blur-[1.5px] md:flex"
    >
      <img
        src={shade.lipImageUrl}
        alt={shade.name}
        loading="lazy"
        className="absolute inset-0 h-full w-full object-cover"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-velvet-950/90 via-transparent to-velvet-950/50" />
      <span className="relative z-10 text-[10px] uppercase tracking-[0.2em] text-champagne-200">
        {shade.code}
      </span>
      <div className="relative z-10">
        <p className="font-editorial text-xl font-semibold text-ivory-100">
          {shade.name}
        </p>
        <p className="text-[11px] text-blush-200/80">{shade.finish}</p>
      </div>
    </motion.button>
  );
}
