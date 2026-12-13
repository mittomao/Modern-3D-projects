import { Suspense, useEffect, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { ContactShadows, RoundedBox, Sparkles, Text } from '@react-three/drei';
import * as THREE from 'three';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { ROSELLE_SHADES, getDiscountedPrice } from '../data/shades';
import { Lazy3DCanvas } from '../components/3d/Lazy3DCanvas';
import { Lipstick3D, LipstickStudioLights } from '../components/3d/Lipstick3D';
import { CarouselControls } from '../components/ui/CarouselControls';

function HeroCameraRig({ baseZ }: { baseZ: number }) {
  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    state.camera.position.x = THREE.MathUtils.lerp(
      state.camera.position.x,
      state.pointer.x * 0.75,
      dt * 4
    );
    state.camera.position.y = THREE.MathUtils.lerp(
      state.camera.position.y,
      0.08 + state.pointer.y * 0.24,
      dt * 4
    );
    state.camera.position.z = THREE.MathUtils.lerp(state.camera.position.z, baseZ, dt * 4);
    state.camera.lookAt(0, -0.22, 0);
  });
  return null;
}

const SIDE_TILTS: Record<number, number> = {
  [-4]: -0.14,
  [-3]: 0.05,
  [-2]: 0.12,
  [-1]: 0.09,
  [0]: 0,
  [1]: -0.18,
  [2]: 0.16,
  [3]: -0.26,
  [4]: 0.18,
};

function VerticalSaleBanner3D({
  x,
  rotY,
}: {
  x: number;
  rotY: number;
}) {
  return (
    <group position={[x, -0.2, -1.55]} rotation={[0, rotY, 0]}>
      <RoundedBox args={[1.66, 3.85, 0.04]} radius={0.04} smoothness={3} position={[0, 0, -0.02]}>
        <meshStandardMaterial color="#1A0307" roughness={0.5} />
      </RoundedBox>
      <RoundedBox args={[1.56, 3.75, 0.05]} radius={0.03} smoothness={3}>
        <meshPhysicalMaterial
          color="#EFE6E8"
          roughness={0.25}
          metalness={0.12}
          clearcoat={0.5}
        />
      </RoundedBox>
      <Text
        position={[0.2, 0, 0.04]}
        rotation={[0, 0, -Math.PI / 2]}
        fontSize={0.56}
        letterSpacing={0.08}
        color="#2B0710"
        fillOpacity={0.22}
        anchorX="center"
        anchorY="middle"
      >
        ROSELLE
      </Text>
      <Text
        position={[-0.28, 0, 0.04]}
        rotation={[0, 0, -Math.PI / 2]}
        fontSize={0.44}
        letterSpacing={0.12}
        color="#2B0710"
        fillOpacity={0.28}
        anchorX="center"
        anchorY="middle"
      >
        COUTURE
      </Text>
    </group>
  );
}

export function HeroCarousel() {
  const [activeIndex, setActiveIndex] = useState(4); // Champagne Petal / Rose Petal look
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  const total = ROSELLE_SHADES.length;
  const activeShade = ROSELLE_SHADES[activeIndex];
  const finalPrice = getDiscountedPrice(activeShade);

  const handlePrev = () => setActiveIndex((prev) => (prev - 1 + total) % total);
  const handleNext = () => setActiveIndex((prev) => (prev + 1) % total);

  const getOffset = (index: number) => {
    let diff = index - activeIndex;
    if (diff > total / 2) diff -= total;
    if (diff < -total / 2) diff += total;
    return diff;
  };

  const baseZ = isMobile ? 9.2 : 7.6;

  return (
    <section
      id="hero"
      className="relative flex min-h-screen flex-col justify-center overflow-hidden bg-[radial-gradient(ellipse_75%_65%_at_50%_46%,#6E1025_0%,#420715_55%,#21030A_100%)] pt-14 pb-8"
    >
      {/* Unified Full-Width 3D Hero Stage */}
      <div className="relative h-[74vh] min-h-[540px] max-h-[760px] w-full">
        {/* Top-Center Editorial Discount Block Sitting Around the Popped Cap */}
        <div className="pointer-events-none absolute top-4 left-1/2 z-0 flex -translate-x-1/2 flex-col items-center text-center sm:top-6">
          <p className="text-[10px] uppercase tracking-[0.34em] text-champagne-200/85">
            Couture Edition • Early Access
          </p>

          <AnimatePresence mode="wait">
            <motion.div
              key={`promo-${activeShade.id}`}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3 }}
              className="mt-1 flex items-center justify-center gap-6 sm:gap-28"
            >
              <div className="flex items-center gap-3">
                <span className="font-editorial text-5xl font-semibold tracking-tight text-ivory-100 sm:text-7xl">
                  {activeShade.discountPercent > 0
                    ? `${activeShade.discountPercent}%`
                    : 'NEW'}
                </span>
                <div className="hidden flex-col gap-1 sm:flex">
                  <span className="h-[1px] w-10 bg-ivory-100/55" />
                  <span className="h-[1px] w-8 bg-ivory-100/45" />
                  <span className="h-[1px] w-10 bg-ivory-100/55" />
                  <span className="h-[1px] w-7 bg-ivory-100/35" />
                </div>
              </div>

              <span className="font-editorial text-lg italic leading-tight text-ivory-100/95 sm:text-2xl text-left">
                off
                <br />
                everything
              </span>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Ambient Halo */}
        <motion.div
          className="pointer-events-none absolute top-1/2 left-1/2 h-80 w-80 -translate-x-1/2 -translate-y-1/2 rounded-full blur-3xl gpu-layer"
          animate={{ backgroundColor: activeShade.hex }}
          transition={{ duration: 0.5 }}
          style={{ opacity: 0.3 }}
        />

        <Lazy3DCanvas
          camera={{ position: [0, 0.08, baseZ], fov: isMobile ? 50 : 48 }}
          dpr={[1, 2]}
          className="relative z-10 h-full w-full cursor-grab active:cursor-grabbing"
        >
          <LipstickStudioLights />
          <HeroCameraRig baseZ={baseZ} />
          <Suspense fallback={null}>
            {/* Two Bright Vertical Frosted Banners Behind ±2 Lipsticks (Full-Width Spread) */}
            {!isMobile && (
              <>
                <VerticalSaleBanner3D x={-4.75} rotY={0.12} />
                <VerticalSaleBanner3D x={4.75} rotY={-0.12} />
              </>
            )}

            {/* 3-Stepped Sleek Concentric Pedestal Under Center Lipstick */}
            <group position={[0, -2.32, 1.0]}>
              <mesh position={[0, 0.16, 0]}>
                <cylinderGeometry args={[0.92, 0.96, 0.08, 48]} />
                <meshPhysicalMaterial color="#38040E" roughness={0.32} metalness={0.3} />
              </mesh>
              <mesh position={[0, 0.2, 0]} rotation={[Math.PI / 2, 0, 0]}>
                <torusGeometry args={[0.93, 0.018, 12, 48]} />
                <meshStandardMaterial color="#F5DCAA" metalness={0.92} roughness={0.14} />
              </mesh>
              <mesh position={[0, 0.08, 0]}>
                <cylinderGeometry args={[1.18, 1.24, 0.08, 48]} />
                <meshPhysicalMaterial color="#4A0614" roughness={0.35} metalness={0.25} />
              </mesh>
              <mesh position={[0, 0.12, 0]} rotation={[Math.PI / 2, 0, 0]}>
                <torusGeometry args={[1.19, 0.018, 12, 48]} />
                <meshStandardMaterial color="#E8CFA0" metalness={0.9} roughness={0.16} />
              </mesh>
              <mesh position={[0, 0, 0]}>
                <cylinderGeometry args={[1.44, 1.5, 0.08, 48]} />
                <meshPhysicalMaterial color="#2D030B" roughness={0.38} metalness={0.22} />
              </mesh>
              <mesh position={[0, 0.04, 0]} rotation={[Math.PI / 2, 0, 0]}>
                <torusGeometry args={[1.45, 0.018, 12, 48]} />
                <meshStandardMaterial color="#D4AA64" metalness={0.88} roughness={0.18} />
              </mesh>
            </group>

            <ContactShadows
              position={[0, -2.1, 1.0]}
              opacity={0.55}
              scale={4}
              blur={2}
              far={3}
              color="#1A0307"
            />

            <Sparkles
              count={30}
              scale={[11, 4.5, 3]}
              position={[0, 0, 0.5]}
              size={2.2}
              speed={0.4}
              color="#F5E2B8"
            />

            {ROSELLE_SHADES.map((shade, index) => {
              const offset = getOffset(index);
              const absOffset = Math.abs(offset);
              if (absOffset > (isMobile ? 1 : 4)) return null;

              const isCenter = offset === 0;
              const xPos = offset * (isMobile ? 2.0 : 2.38);
              const yPos = isCenter
                ? -0.35
                : absOffset === 1
                  ? -0.15
                  : absOffset === 2
                    ? -0.45
                    : absOffset === 3
                      ? -0.68
                      : -0.4;
              const zPos = isCenter ? 1.0 : -absOffset * 0.3;
              const scale = isCenter
                ? 1.05
                : absOffset === 1
                  ? 0.84
                  : absOffset === 2
                    ? 0.84
                    : absOffset === 3
                      ? 0.76
                      : 0.68;

              return (
                <Lipstick3D
                  key={shade.id}
                  shade={shade}
                  isOpen={isCenter}
                  position={[xPos, yPos, zPos]}
                  baseTiltZ={SIDE_TILTS[offset] ?? 0}
                  targetScale={scale}
                  floatSpeed={isCenter ? 1.15 : 1.45}
                  floatOffset={index * 1.1}
                  autoSpin={isCenter}
                  capTiltSign={1}
                  onClick={() => setActiveIndex(index)}
                />
              );
            })}
          </Suspense>
        </Lazy3DCanvas>
      </div>

      {/* Bottom Edge Editorial Overlay Positioned Full-Width Below Stage */}
      <div className="relative z-20 mx-auto -mt-4 flex w-full max-w-7xl flex-wrap items-end justify-between gap-4 px-6 sm:px-12">
        <AnimatePresence mode="wait">
          <motion.div
            key={`name-${activeShade.id}`}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.25 }}
          >
            <p className="text-[10px] uppercase tracking-[0.28em] text-champagne-200/85">
              {String(activeIndex + 1).padStart(2, '0')} /{' '}
              {String(total).padStart(2, '0')} • {activeShade.finish}
            </p>
            <h1 className="font-editorial text-3xl font-semibold italic text-ivory-100 sm:text-4xl">
              {activeShade.name}
            </h1>
          </motion.div>
        </AnimatePresence>

        {/* Centered Non-Overlapping Carousel Controls + CTA */}
        <div className="order-3 flex w-full flex-col items-center gap-3 sm:order-2 sm:w-auto">
          <CarouselControls
            onPrev={handlePrev}
            onNext={handleNext}
            current={activeIndex + 1}
            total={total}
            prevLabel="Previous shade"
            nextLabel="Next shade"
          />
          <a
            href="#pick-your-pout"
            className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-velvet-950/65 px-5 py-2 text-[11px] font-semibold uppercase tracking-[0.22em] text-ivory-100 backdrop-blur-md transition hover:border-champagne-200 hover:bg-velvet-900"
          >
            <span>Shop the Sale</span>
            <ArrowRight className="h-3.5 w-3.5 text-champagne-200" />
          </a>
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={`price-${activeShade.id}`}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.25 }}
            className="order-2 flex items-baseline gap-2.5 text-right sm:order-3"
          >
            {activeShade.discountPercent > 0 && (
              <span className="text-sm text-blush-200/55 line-through">
                ${activeShade.price.toFixed(0)}
              </span>
            )}
            <span className="font-editorial text-3xl font-semibold text-ivory-100 sm:text-4xl">
              ${finalPrice.toFixed(2)}
            </span>
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
}
