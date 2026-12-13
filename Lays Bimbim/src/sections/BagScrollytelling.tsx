import { memo, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { AnimatePresence, motion, useMotionValue, type MotionValue } from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import * as THREE from 'three';
import { FLAVORS, STORY_CHAPTERS } from '../data/flavors';
import { Lazy3DCanvas } from '../components/Lazy3DCanvas';
import { ChipBagMesh } from '../three/ChipBagMesh';
import { PotatoChipMesh } from '../three/PotatoChipMesh';
import { StudioLighting } from '../three/StudioLighting';

gsap.registerPlugin(ScrollTrigger);

const ScrollytellingScene = memo(function ScrollytellingScene({
  progressMV,
}: {
  progressMV: MotionValue<number>;
}) {
  const bagRef = useRef<THREE.Group>(null);
  const chipsRef = useRef<THREE.Group>(null);
  const flaminHot = FLAVORS[0];

  const chipSeeds = useMemo(
    () =>
      Array.from({ length: 24 }, (_, i) => {
        const angle = (i / 24) * Math.PI * 2;
        const radius = 1.6 + (i % 4) * 0.55;
        return {
          dirX: Math.cos(angle) * radius,
          dirY: Math.sin(i * 1.9) * 1.6,
          dirZ: Math.sin(angle) * radius * 0.7,
          rotSpeed: 0.6 + (i % 5) * 0.25,
          scale: 0.55 + (i % 3) * 0.22,
        };
      }),
    []
  );

  useFrame((state) => {
    const p = progressMV.get(); // 0 to 1, read at 60fps with 0 React re-renders
    const t = state.clock.getElapsedTime();

    if (bagRef.current) {
      bagRef.current.rotation.y = p * Math.PI * 2.15 + Math.sin(t * 0.7) * 0.05;
      bagRef.current.rotation.z = Math.sin(p * Math.PI * 2) * 0.22;
      bagRef.current.rotation.x = Math.cos(p * Math.PI) * 0.14;
      bagRef.current.position.y = Math.sin(t * 1.2) * 0.05;
    }

    if (chipsRef.current) {
      const burst = THREE.MathUtils.clamp((p - 0.62) / 0.32, 0, 1);
      const ambientOrbit = 0.25 + burst * 1.15;

      chipsRef.current.children.forEach((child, idx) => {
        const seed = chipSeeds[idx];
        if (!seed) return;
        child.position.set(
          seed.dirX * ambientOrbit + Math.sin(t * 0.5 + idx) * 0.12,
          seed.dirY * ambientOrbit + Math.cos(t * 0.6 + idx) * 0.15,
          seed.dirZ * ambientOrbit
        );
        child.rotation.x = t * seed.rotSpeed + idx;
        child.rotation.y = t * seed.rotSpeed * 0.8;
        const s = seed.scale * (0.45 + burst * 0.75);
        child.scale.setScalar(s);
      });
    }
  });

  return (
    <>
      <group ref={bagRef}>
        <ChipBagMesh flavor={flaminHot} scale={1.12} />
      </group>
      <group ref={chipsRef}>
        {chipSeeds.map((_, idx) => (
          <PotatoChipMesh key={idx} tint={idx % 2 === 0 ? '#E84A27' : '#F4BA34'} />
        ))}
      </group>
    </>
  );
});

const ScrollytellingCanvas = memo(function ScrollytellingCanvas({
  progressMV,
}: {
  progressMV: MotionValue<number>;
}) {
  return (
    <Lazy3DCanvas className="relative z-10 h-[360px] w-full md:h-[560px] md:w-7/12">
      <Canvas camera={{ position: [0, 0, 4.8], fov: 40 }} dpr={[1, 2]}>
        <StudioLighting shadowY={-1.75} />
        <ScrollytellingScene progressMV={progressMV} />
      </Canvas>
    </Lazy3DCanvas>
  );
});

export function BagScrollytelling() {
  const sectionRef = useRef<HTMLElement>(null);
  const metricRef = useRef<HTMLSpanElement>(null);
  const progressMV = useMotionValue(0);
  const [chapterIdx, setChapterIdx] = useState(0);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: el,
        start: 'top top',
        end: '+=2400',
        pin: true,
        scrub: 0.4,
        anticipatePin: 1,
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          const p = self.progress;
          progressMV.set(p);

          const nextIdx = Math.min(3, Math.floor(p * 4));
          setChapterIdx((prev) => (prev !== nextIdx ? nextIdx : prev));

          if (metricRef.current) {
            const chap = STORY_CHAPTERS[nextIdx];
            const localP = (p * 4) % 1;
            const val = chap.metricStart + (chap.metricEnd - chap.metricStart) * localP;
            metricRef.current.textContent = val.toFixed(nextIdx === 2 ? 2 : 1);
          }
        },
      });
    }, sectionRef);

    ScrollTrigger.refresh();
    return () => ctx.revert();
  }, [progressMV]);

  const activeChapter = STORY_CHAPTERS[chapterIdx];

  return (
    <section
      ref={sectionRef}
      id="story"
      className="relative z-10 h-screen w-full overflow-hidden bg-[radial-gradient(circle_at_60%_50%,#7A0E1B_0%,#2B0308_70%,#140103_100%)] text-white"
    >
      {/* Background giant chapter number */}
      <div className="pointer-events-none absolute right-6 top-20 sm:right-14 sm:top-24 select-none">
        <span className="font-display text-[26vw] sm:text-[18vw] leading-none text-white/[0.06] tabular-nums">
          {activeChapter.number}
        </span>
      </div>

      <div className="relative mx-auto flex h-full max-w-7xl flex-col-reverse md:flex-row items-center justify-between px-6 py-20 sm:px-10">
        {/* Left Editorial Chapter Copy */}
        <div className="relative z-20 w-full md:w-5/12 space-y-5">
          <div className="flex items-center gap-3">
            {STORY_CHAPTERS.map((chap, idx) => (
              <span
                key={chap.number}
                className={`h-1 rounded-full transition-all duration-300 ${
                  idx === chapterIdx ? 'w-10 bg-[#FFD200]' : 'w-4 bg-white/25'
                }`}
              />
            ))}
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={activeChapter.number}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -14 }}
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            >
              <p className="text-[11px] font-bold tracking-[0.24em] uppercase text-[#FFD200]">
                {activeChapter.number} — {activeChapter.eyebrow}
              </p>
              <h2 className="mt-2 font-display text-5xl sm:text-6xl lg:text-7xl leading-[0.94] tracking-tight">
                {activeChapter.title}{' '}
                <span className="font-serif-editorial italic font-normal text-[#FFD200]">
                  {activeChapter.italicAccent}
                </span>
              </h2>
              <p className="mt-4 max-w-md text-sm sm:text-base leading-relaxed text-white/80">
                {activeChapter.body}
              </p>
            </motion.div>
          </AnimatePresence>

          {/* Live tabular-nums counter updated via ref (0 React re-renders) */}
          <div className="pt-2 border-t border-white/15 inline-flex items-baseline gap-3">
            <span
              ref={metricRef}
              className="font-display text-4xl sm:text-5xl tabular-nums text-white"
            >
              {STORY_CHAPTERS[0].metricStart.toFixed(1)}
            </span>
            <span className="text-[11px] font-bold tracking-[0.2em] uppercase text-white/60">
              {activeChapter.metricUnit} • {activeChapter.metricLabel}
            </span>
          </div>
        </div>

        {/* Right 3D Pinned Canvas (memoized) */}
        <ScrollytellingCanvas progressMV={progressMV} />
      </div>
    </section>
  );
}
