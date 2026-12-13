import { Suspense, useEffect, useRef, type MouseEvent } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Sparkles } from '@react-three/drei';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { ROSELLE_SHADES, VELVET_STAGE_PHOTO_URL } from '../data/shades';
import { useScrollReveal, useSectionTransition } from '../lib/smoothScroll';
import { Lazy3DCanvas } from '../components/3d/Lazy3DCanvas';
import { Lipstick3D, LipstickStudioLights } from '../components/3d/Lipstick3D';

gsap.registerPlugin(ScrollTrigger);

const SATELLITE_PHOTOS = [
  {
    id: 'sat-tl',
    imageUrl: ROSELLE_SHADES[0].museImageUrl,
    alt: 'Editorial Muse Left Top',
    positionClass: 'top-2 left-2 lg:top-0 lg:left-4',
    baseRotate: -6,
    depthX: -26,
    depthY: -22,
    sizeClass: 'h-36 w-28 sm:h-44 sm:w-36',
  },
  {
    id: 'sat-ml',
    imageUrl: ROSELLE_SHADES[2].lipImageUrl,
    alt: 'Velvet Swatches Left',
    positionClass: 'top-1/2 -translate-y-1/2 -left-2 lg:left-0',
    baseRotate: 5,
    depthX: -34,
    depthY: 10,
    sizeClass: 'h-36 w-32 sm:h-44 sm:w-40',
  },
  {
    id: 'sat-bl',
    imageUrl: ROSELLE_SHADES[2].museImageUrl,
    alt: 'Editorial Muse Left Bottom',
    positionClass: 'bottom-2 left-4 lg:bottom-0 lg:left-8',
    baseRotate: -4,
    depthX: -22,
    depthY: 26,
    sizeClass: 'h-36 w-28 sm:h-44 sm:w-36',
  },
  {
    id: 'sat-tr',
    imageUrl: ROSELLE_SHADES[3].lipImageUrl,
    alt: 'Lipstick Flatlay Right Top',
    positionClass: 'top-2 right-2 lg:top-0 lg:right-4',
    baseRotate: 6,
    depthX: 28,
    depthY: -20,
    sizeClass: 'h-36 w-28 sm:h-44 sm:w-36',
  },
  {
    id: 'sat-mr',
    imageUrl: ROSELLE_SHADES[1].museImageUrl,
    alt: 'Editorial Muse Right',
    positionClass: 'top-1/2 -translate-y-1/2 -right-2 lg:right-0',
    baseRotate: -5,
    depthX: 34,
    depthY: 12,
    sizeClass: 'h-40 w-32 sm:h-48 sm:w-40',
  },
  {
    id: 'sat-br',
    imageUrl: ROSELLE_SHADES[1].lipImageUrl,
    alt: 'Red Lips Close-up Right Bottom',
    positionClass: 'bottom-2 right-4 lg:bottom-0 lg:right-8',
    baseRotate: 5,
    depthX: 24,
    depthY: 28,
    sizeClass: 'h-36 w-28 sm:h-44 sm:w-36',
  },
] as const;

export function FeelTheVelvet() {
  const sectionRef = useRef<HTMLElement>(null);
  const stageParallaxRef = useRef<HTMLDivElement>(null);

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const smoothX = useSpring(mouseX, { stiffness: 120, damping: 22 });
  const smoothY = useSpring(mouseY, { stiffness: 120, damping: 22 });
  const stageRotateY = useTransform(smoothX, [-0.5, 0.5], [-5, 5]);
  const stageRotateX = useTransform(smoothY, [-0.5, 0.5], [5, -5]);

  useScrollReveal(sectionRef);
  useSectionTransition(sectionRef);

  useEffect(() => {
    const el = sectionRef.current;
    const stage = stageParallaxRef.current;
    if (!el || !stage) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        stage,
        { y: 40, scale: 0.96 },
        {
          y: -30,
          scale: 1.02,
          ease: 'none',
          scrollTrigger: {
            trigger: el,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 1,
          },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    mouseX.set((e.clientX - rect.left) / rect.width - 0.5);
    mouseY.set((e.clientY - rect.top) / rect.height - 0.5);
  };

  const handleMouseLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  return (
    <section
      ref={sectionRef}
      id="feel-the-velvet"
      className="relative overflow-hidden bg-blush-silk px-5 py-16 text-espresso-900 sm:px-8 md:py-24"
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      <div data-section-stage>
      {/* Top Headline Above the Stage (Video-Matched) */}
      <div data-reveal className="relative z-20 mx-auto max-w-4xl text-center">
        <h2 className="font-editorial text-5xl font-semibold tracking-tight text-espresso-900 sm:text-6xl md:text-7xl">
          Feel the{' '}
          <span className="italic font-normal text-crimson-500">velvet</span>
        </h2>
      </div>

      {/* Layered Parallax Stage: 6 Photo Cards Behind (z-0) + Main Frame in Front (z-10) */}
      <div
        ref={stageParallaxRef}
        className="relative mx-auto mt-8 flex max-w-6xl items-center justify-center py-6 md:py-10 gpu-layer"
        style={{ perspective: 1200 }}
      >
        {/* 6 Surrounding Editorial Photo Cards (Desktop, Behind Main Frame) */}
        {SATELLITE_PHOTOS.map((card, idx) => (
          <SatellitePhotoCard
            key={card.id}
            imageUrl={card.imageUrl}
            alt={card.alt}
            positionClass={card.positionClass}
            sizeClass={card.sizeClass}
            baseRotate={card.baseRotate}
            depthX={card.depthX}
            depthY={card.depthY}
            floatDelay={idx * 0.45}
            smoothX={smoothX}
            smoothY={smoothY}
          />
        ))}

        {/* Foreground Central 16:9 Stage Frame */}
        <motion.div
          style={{
            rotateX: stageRotateX,
            rotateY: stageRotateY,
            transformStyle: 'preserve-3d',
          }}
          className="relative z-10 w-full max-w-3xl overflow-hidden rounded-2xl border border-white/25 bg-[#2A040B] shadow-[0_32px_90px_rgba(0,0,0,0.75)] gpu-layer"
        >
          <div className="relative aspect-[16/9] w-full">
            <img
              src={VELVET_STAGE_PHOTO_URL}
              alt="Roselle Rouge G — N°01 Crimson Velvet"
              loading="lazy"
              className="h-full w-full object-cover brightness-95 contrast-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-velvet-950/80 via-transparent to-velvet-950/20" />

            {/* 3D Floating Lipstick Overlay */}
            <div className="pointer-events-none absolute inset-0">
              <Lazy3DCanvas
                camera={{ position: [0, 0.1, 5.6], fov: 40 }}
                dpr={[1, 1.5]}
                gl={{ alpha: true, antialias: true }}
              >
                <LipstickStudioLights />
                <Suspense fallback={null}>
                  <Lipstick3D
                    shade={ROSELLE_SHADES[0]}
                    isOpen
                    position={[2.0, 0.05, 0.5]}
                    baseTiltZ={-0.3}
                    targetScale={0.76}
                    autoSpin
                    floatSpeed={1.25}
                  />
                  <Sparkles
                    count={24}
                    scale={[7, 4, 3]}
                    size={2.2}
                    speed={0.4}
                    color="#F5E2B8"
                  />
                </Suspense>
              </Lazy3DCanvas>
            </div>

            {/* Bottom Italic Caption Inside Frame (Video-Matched) */}
            <div className="pointer-events-none absolute inset-x-0 bottom-5 px-6 sm:px-10">
              <p className="font-editorial text-xl italic text-ivory-100 drop-shadow-[0_4px_14px_rgba(0,0,0,0.8)] sm:text-3xl">
                Roselle Rouge G — N°01 Crimson Velvet
              </p>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Mobile Photo Strip Fallback */}
      <div className="mt-4 grid grid-cols-3 gap-2.5 md:hidden">
        {SATELLITE_PHOTOS.slice(0, 3).map((card) => (
          <div
            key={card.id}
            className="aspect-[3/4] overflow-hidden rounded-xl border border-white/60 shadow-lg"
          >
            <img
              src={card.imageUrl}
              alt={card.alt}
              loading="lazy"
              className="h-full w-full object-cover"
            />
          </div>
        ))}
      </div>

      {/* Bottom Centered Pill CTA Below Stage (Video-Matched) */}
      <div className="relative z-20 mt-6 flex justify-center">
        <a
          href="#pick-your-pout"
          className="inline-flex items-center gap-2.5 rounded-full bg-espresso-900 px-6 py-2.5 text-[11px] font-semibold uppercase tracking-[0.22em] text-ivory-100 shadow-lg transition hover:bg-crimson-500"
        >
          <span>Shop the Collection</span>
          <ArrowRight className="h-3.5 w-3.5 text-champagne-200" />
        </a>
      </div>
      </div>
    </section>
  );
}

interface SatellitePhotoCardProps {
  imageUrl: string;
  alt: string;
  positionClass: string;
  sizeClass: string;
  baseRotate: number;
  depthX: number;
  depthY: number;
  floatDelay: number;
  smoothX: ReturnType<typeof useSpring>;
  smoothY: ReturnType<typeof useSpring>;
}

function SatellitePhotoCard({
  imageUrl,
  alt,
  positionClass,
  sizeClass,
  baseRotate,
  depthX,
  depthY,
  floatDelay,
  smoothX,
  smoothY,
}: SatellitePhotoCardProps) {
  const x = useTransform(smoothX, [-0.5, 0.5], [-depthX, depthX]);
  const y = useTransform(smoothY, [-0.5, 0.5], [-depthY, depthY]);

  return (
    <motion.div
      style={{ x, y, rotate: baseRotate }}
      className={`pointer-events-none absolute z-0 hidden gpu-layer md:block ${positionClass}`}
    >
      <motion.div
        animate={{ y: [0, -8, 0] }}
        transition={{
          duration: 5,
          delay: floatDelay,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
        className={`overflow-hidden rounded-2xl border-2 border-white/75 bg-velvet-950 shadow-[0_20px_45px_rgba(0,0,0,0.55)] ${sizeClass}`}
      >
        <img
          src={imageUrl}
          alt={alt}
          loading="lazy"
          className="h-full w-full object-cover"
        />
      </motion.div>
    </motion.div>
  );
}
