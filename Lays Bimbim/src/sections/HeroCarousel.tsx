import { memo, useEffect, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useSpring,
  useTransform,
  type MotionValue,
} from 'framer-motion';
import { ChevronLeft, ChevronRight, Pause, Play, Plus } from 'lucide-react';
import * as THREE from 'three';
import { HERO_FLAVORS, type Flavor } from '../data/flavors';
import { useCart } from '../context/CartContext';
import { ChipBagMesh } from '../three/ChipBagMesh';
import { StudioLighting } from '../three/StudioLighting';

interface ArcBagItemProps {
  flavor: Flavor;
  index: number;
  activeIndexRef: React.MutableRefObject<number>;
  mouseX: MotionValue<number>;
  mouseY: MotionValue<number>;
  onSelect: (idx: number) => void;
}

function ArcBagItem({
  flavor,
  index,
  activeIndexRef,
  mouseX,
  mouseY,
  onSelect,
}: ArcBagItemProps) {
  const groupRef = useRef<THREE.Group>(null);
  const { viewport } = useThree();
  const total = HERO_FLAVORS.length;

  useFrame((state, delta) => {
    const g = groupRef.current;
    if (!g || viewport.width <= 0) return;
    const dt = Math.min(delta, 0.1);

    const active = activeIndexRef.current;
    let offset = index - active;
    if (offset > total / 2) offset -= total;
    if (offset < -total / 2) offset += total;

    const abs = Math.abs(offset);
    const isCenter = offset === 0;
    // Edge-to-edge horizontal spread across 100% of the viewport width
    const isMobile = viewport.width < 5.2;
    const spread = isMobile ? viewport.width * 0.34 : viewport.width * 0.168;

    const targetX = offset * spread;
    const targetZ = -Math.pow(abs, 1.15) * 0.45;
    const targetY =
      0.28 - abs * 0.06 + (isCenter ? Math.sin(state.clock.getElapsedTime() * 1.5) * 0.05 : 0);
    const targetScale = isCenter ? 1.26 : Math.max(0.62, 0.96 - abs * 0.12);

    const px = mouseX.get();
    const py = mouseY.get();
    const targetRotY = isCenter
      ? px * 0.36 + Math.sin(state.clock.getElapsedTime() * 0.9) * 0.08
      : -offset * 0.22;
    const targetRotX = isCenter ? -py * 0.16 : 0.03;
    const targetRotZ = isCenter ? 0 : -offset * 0.045;

    // If wrapping around the far edge (-3 <-> +3), snap behind the scenes instead of flying across center
    if (Math.abs(targetX - g.position.x) > spread * 3.5) {
      g.position.set(targetX, targetY, targetZ);
    } else {
      g.position.x = THREE.MathUtils.damp(g.position.x, targetX, 7, dt);
      g.position.y = THREE.MathUtils.damp(g.position.y, targetY, 7, dt);
      g.position.z = THREE.MathUtils.damp(g.position.z, targetZ, 7, dt);
    }

    g.rotation.y = THREE.MathUtils.damp(g.rotation.y, targetRotY, 7, dt);
    g.rotation.x = THREE.MathUtils.damp(g.rotation.x, targetRotX, 7, dt);
    g.rotation.z = THREE.MathUtils.damp(g.rotation.z, targetRotZ, 7, dt);

    const nextScale = THREE.MathUtils.damp(g.scale.x, targetScale, 7, dt);
    g.scale.setScalar(nextScale);
  });

  return (
    <group
      ref={groupRef}
      onClick={(e) => {
        e.stopPropagation();
        onSelect(index);
      }}
      onPointerOver={() => {
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        document.body.style.cursor = 'auto';
      }}
    >
      <ChipBagMesh flavor={flavor} />
    </group>
  );
}

const HeroArcScene = memo(function HeroArcScene({
  activeIndexRef,
  mouseX,
  mouseY,
  onSelect,
}: {
  activeIndexRef: React.MutableRefObject<number>;
  mouseX: MotionValue<number>;
  mouseY: MotionValue<number>;
  onSelect: (idx: number) => void;
}) {
  return (
    <>
      {HERO_FLAVORS.map((flavor, idx) => (
        <ArcBagItem
          key={flavor.id}
          flavor={flavor}
          index={idx}
          activeIndexRef={activeIndexRef}
          mouseX={mouseX}
          mouseY={mouseY}
          onSelect={onSelect}
        />
      ))}
    </>
  );
});

const HeroCanvas = memo(function HeroCanvas({
  activeIndexRef,
  mouseX,
  mouseY,
  onSelect,
}: {
  activeIndexRef: React.MutableRefObject<number>;
  mouseX: MotionValue<number>;
  mouseY: MotionValue<number>;
  onSelect: (idx: number) => void;
}) {
  return (
    <div className="absolute top-0 left-0 z-10 h-[100dvh] min-h-[680px] w-full">
      <Canvas camera={{ position: [0, 0, 6.5], fov: 40 }} dpr={[1, 2]}>
        <StudioLighting shadowY={-1.42} />
        <HeroArcScene
          activeIndexRef={activeIndexRef}
          mouseX={mouseX}
          mouseY={mouseY}
          onSelect={onSelect}
        />
      </Canvas>
    </div>
  );
});

export function HeroCarousel() {
  const [activeIndex, setActiveIndex] = useState(0);
  const activeIndexRef = useRef(0);
  activeIndexRef.current = activeIndex;

  const [autoplay, setAutoplay] = useState(true);
  const dragStartX = useRef<number | null>(null);
  const { addSingleBag } = useCart();

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const smoothX = useSpring(mouseX, { stiffness: 120, damping: 22 });
  const titleShiftX = useTransform(smoothX, [-1, 1], [16, -16]);

  const activeFlavor = HERO_FLAVORS[activeIndex];
  const total = HERO_FLAVORS.length;

  useEffect(() => {
    if (!autoplay) return;
    const id = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % total);
    }, 3800);
    return () => window.clearInterval(id);
  }, [autoplay, total]);

  const selectIndex = (idx: number) => {
    setAutoplay(false);
    setActiveIndex(idx);
  };

  const goPrev = () => {
    setAutoplay(false);
    setActiveIndex((prev) => (prev - 1 + total) % total);
  };

  const goNext = () => {
    setAutoplay(false);
    setActiveIndex((prev) => (prev + 1) % total);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    mouseX.set(((e.clientX - rect.left) / rect.width) * 2 - 1);
    mouseY.set(((e.clientY - rect.top) / rect.height) * 2 - 1);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLElement>) => {
    dragStartX.current = e.clientX;
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLElement>) => {
    if (dragStartX.current === null) return;
    const dx = e.clientX - dragStartX.current;
    dragStartX.current = null;
    if (Math.abs(dx) > 45) {
      if (dx < 0) goNext();
      else goPrev();
    }
  };

  return (
    <section
      id="hero"
      onPointerMove={handlePointerMove}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      style={{
        background: `radial-gradient(circle at 50% 44%, ${activeFlavor.bgDark} 0%, ${activeFlavor.bgLight} 78%)`,
      }}
      className="relative h-[100dvh] min-h-[680px] w-full overflow-hidden pt-20 pb-8 transition-[background] duration-700 flex flex-col justify-between select-none"
    >
      {/* Editorial grain */}
      <div className="pointer-events-none absolute inset-0 editorial-grain opacity-40" />

      {/* Center radial spotlight behind active bag */}
      <div
        style={{
          background: `radial-gradient(circle at 50% 46%, ${activeFlavor.foilHighlight}30 0%, transparent 45%)`,
        }}
        className="pointer-events-none absolute inset-0 transition-all duration-700"
      />

      {/* Giant background index watermark */}
      <div className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 flex justify-end pr-6 sm:pr-14">
        <span className="font-display text-[34vw] sm:text-[24vw] leading-none text-white/[0.045] tabular-nums">
          {activeFlavor.index}
        </span>
      </div>

      {/* Top editorial eyebrow */}
      <div className="relative z-10 w-full px-6 sm:px-10 flex items-center justify-between text-[11px] font-semibold tracking-[0.22em] uppercase text-white/65">
        <span>SEASONAL &amp; CORE LINEUP</span>
        <span className="hidden sm:inline font-serif-editorial italic text-base tracking-normal normal-case text-white/80">
          {activeFlavor.tagline}
        </span>
      </div>

      {/* Full-bleed 100vw x 100dvh 7-Bag 3D WebGL Arc Carousel */}
      <HeroCanvas
        activeIndexRef={activeIndexRef}
        mouseX={mouseX}
        mouseY={mouseY}
        onSelect={selectIndex}
      />

      {/* Bottom Flavor Title & Non-Overlapping Pill Controls */}
      <div className="relative z-20 mt-auto w-full px-6 sm:px-10 pointer-events-auto">
        <div className="flex flex-col items-center text-center">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeFlavor.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              style={{ x: titleShiftX }}
              className="mb-4"
            >
              <h1 className="font-display text-5xl sm:text-7xl lg:text-8xl leading-[0.9] tracking-tight text-white">
                {activeFlavor.name}
              </h1>
              <p className="mt-1.5 max-w-md mx-auto text-xs sm:text-sm text-white/75">
                {activeFlavor.description}
              </p>
            </motion.div>
          </AnimatePresence>

          {/* Unified Non-Overlapping Controls Pill */}
          <div className="flex flex-wrap items-center justify-center gap-3">
            <div className="flex items-center gap-2 rounded-full border border-white/20 bg-black/40 px-2 py-1.5 backdrop-blur-md">
              <button
                type="button"
                onClick={goPrev}
                aria-label="Previous flavor"
                className="flex h-8 w-8 items-center justify-center rounded-full text-white transition hover:bg-white hover:text-black cursor-pointer"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>

              <span className="px-2 text-xs font-bold tracking-[0.18em] tabular-nums text-white">
                {activeFlavor.index} / {String(total).padStart(2, '0')}
              </span>

              <button
                type="button"
                onClick={goNext}
                aria-label="Next flavor"
                className="flex h-8 w-8 items-center justify-center rounded-full text-white transition hover:bg-white hover:text-black cursor-pointer"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>

            <button
              type="button"
              onClick={() => setAutoplay((v) => !v)}
              className="flex items-center gap-1.5 rounded-full border border-white/20 bg-black/40 px-4 py-2.5 text-[10px] font-bold tracking-[0.2em] uppercase text-white backdrop-blur-md transition hover:border-white cursor-pointer"
            >
              {autoplay ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
              <span>AUTOPLAY</span>
            </button>

            <button
              type="button"
              onClick={() => addSingleBag(activeFlavor)}
              className="flex items-center gap-1.5 rounded-full bg-[#FFD200] px-5 py-2.5 text-[11px] font-extrabold tracking-[0.16em] uppercase text-[#111111] transition hover:bg-white cursor-pointer tabular-nums"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>ADD BAG — ${activeFlavor.price.toFixed(2)}</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
