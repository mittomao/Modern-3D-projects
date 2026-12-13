import { memo, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { AnimatePresence, motion } from 'framer-motion';
import * as THREE from 'three';
import { PotatoChipMesh } from '../three/PotatoChipMesh';
import { StudioLighting } from '../three/StudioLighting';

const FloatingChipsCluster = memo(function FloatingChipsCluster() {
  const groupRef = useRef<THREE.Group>(null);
  const chips = useMemo(
    () =>
      Array.from({ length: 18 }, (_, i) => ({
        pos: [
          Math.sin(i * 2.1) * 2.8,
          Math.cos(i * 1.7) * 2.0,
          Math.sin(i * 3.3) * 1.4 - 0.5,
        ] as [number, number, number],
        rot: [i * 0.6, i * 1.1, i * 0.4] as [number, number, number],
        scale: 0.75 + (i % 4) * 0.28,
        speed: 0.6 + (i % 3) * 0.25,
      })),
    []
  );

  useFrame((state) => {
    if (!groupRef.current) return;
    const t = state.clock.getElapsedTime();
    groupRef.current.rotation.y = t * 0.22;
    groupRef.current.children.forEach((child, idx) => {
      const cfg = chips[idx];
      if (!cfg) return;
      child.position.y = cfg.pos[1] + Math.sin(t * cfg.speed + idx) * 0.22;
      child.rotation.x = cfg.rot[0] + t * 0.45 * cfg.speed;
      child.rotation.z = cfg.rot[2] + t * 0.35;
    });
  });

  return (
    <group ref={groupRef}>
      {chips.map((c, idx) => (
        <PotatoChipMesh
          key={idx}
          position={c.pos}
          rotation={c.rot}
          scale={c.scale}
          tint={idx % 3 === 0 ? '#F9C943' : '#EDB128'}
        />
      ))}
    </group>
  );
});

const PreloaderCanvas = memo(function PreloaderCanvas() {
  return (
    <Canvas camera={{ position: [0, 0, 5.2], fov: 42 }} dpr={[1, 1.5]}>
      <StudioLighting showShadow={false} />
      <FloatingChipsCluster />
    </Canvas>
  );
});

interface PreloaderProps {
  onComplete: () => void;
}

export function Preloader({ onComplete }: PreloaderProps) {
  const counterRef = useRef<HTMLSpanElement>(null);
  const [phase, setPhase] = useState<'loading' | 'flash' | 'done'>('loading');

  useEffect(() => {
    let frame = 0;
    const start = performance.now();
    const duration = 2100;

    const step = (now: number) => {
      const elapsed = now - start;
      const pct = Math.min(100, Math.round((elapsed / duration) * 100));
      if (counterRef.current) {
        counterRef.current.textContent = String(pct).padStart(3, '0');
      }
      if (pct < 100) {
        frame = requestAnimationFrame(step);
      } else {
        setPhase('flash');
        window.setTimeout(() => {
          setPhase('done');
          onComplete();
        }, 520);
      }
    };

    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [onComplete]);

  const handleSkip = () => {
    if (counterRef.current) counterRef.current.textContent = '100';
    setPhase('flash');
    window.setTimeout(() => {
      setPhase('done');
      onComplete();
    }, 300);
  };

  return (
    <AnimatePresence>
      {phase !== 'done' && (
        <motion.div
          key="preloader"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] } }}
          className="fixed inset-0 z-[100] flex flex-col justify-between overflow-hidden bg-[radial-gradient(circle_at_50%_45%,#88101E_0%,#42060D_60%,#1F0206_100%)] text-white"
        >
          {/* Top bar */}
          <div className="relative z-20 flex items-center justify-between px-6 py-5 sm:px-10">
            <span className="text-[11px] font-semibold tracking-[0.25em] uppercase text-white/70">
              LAY&apos;S ARCHIVE • 3D EDITION
            </span>
            <button
              type="button"
              onClick={handleSkip}
              className="rounded-full border border-white/25 bg-white/10 px-4 py-1.5 text-[11px] font-semibold tracking-[0.18em] uppercase backdrop-blur-md transition hover:bg-white hover:text-black cursor-pointer"
            >
              SKIP INTRO →
            </button>
          </div>

          {/* 3D Floating Chips Stage */}
          <div className="absolute inset-0 z-10 pointer-events-none">
            <PreloaderCanvas />
          </div>

          {/* Bottom bar */}
          <div className="relative z-20 flex items-end justify-between px-6 pb-8 sm:px-10 sm:pb-10">
            <div className="flex items-center gap-3">
              <span className="h-2 w-2 rounded-full bg-[#FFD200] animate-pulse" />
              <span className="text-xs font-semibold tracking-[0.22em] uppercase text-white/80">
                SEALING THE BAG
              </span>
            </div>
            <div className="font-display text-6xl sm:text-8xl leading-none tracking-tight tabular-nums text-white">
              <span ref={counterRef}>000</span>
              <span className="text-2xl sm:text-4xl text-[#FFD200]">%</span>
            </div>
          </div>

          {/* Signature Golden Yellow Lay's Flash */}
          <AnimatePresence>
            {phase === 'flash' && (
              <motion.div
                initial={{ clipPath: 'circle(0% at 50% 50%)' }}
                animate={{ clipPath: 'circle(150% at 50% 50%)' }}
                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                className="fixed inset-0 z-30 flex items-center justify-center bg-[#FFD200]"
              >
                <div className="flex h-44 w-44 sm:h-56 sm:w-56 items-center justify-center rounded-full bg-black/10">
                  <span className="font-serif-editorial italic text-5xl sm:text-7xl font-bold text-[#1A1400]/45">
                    Lay&apos;s
                  </span>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
