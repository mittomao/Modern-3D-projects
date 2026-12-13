'use client';

import { useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import { motion, AnimatePresence } from 'framer-motion';
import gsap from 'gsap';
import type { InBagDropItem } from './VelaBag3D';
import type { FlyingItem, Size } from '@/types';

const VelaBag3D = dynamic(() => import('./VelaBag3D').then((m) => m.VelaBag3D), {
  ssr: false,
});

export interface BagToast {
  id: string;
  size: Size;
}

interface AnimatedShoppingBagProps {
  isVisible: boolean;
  flyingItems: FlyingItem[];
  inBagDrops: InBagDropItem[];
  bounceKey: number;
  bagCount: number;
  bagAnchorX: number | null;
  toasts: BagToast[];
  onReachBagMouth: (item: FlyingItem) => void;
  onGarmentLanded: (id: string) => void;
}

/**
 * GSAP Quadratic Bezier 3D Flight Component
 * Smoothly arcs the garment from its product card with organic 3D fold/tilt
 * straight to the top entry point of the 3D VELA bag for a seamless WebGL handoff.
 */
function BezierFlyingGarment({
  item,
  targetX,
  targetY,
  onReachMouth,
}: {
  item: FlyingItem;
  targetX: number;
  targetY: number;
  onReachMouth: (item: FlyingItem) => void;
}) {
  const elRef = useRef<HTMLDivElement | null>(null);
  const completedRef = useRef(false);

  useEffect(() => {
    const el = elRef.current;
    if (!el) return;

    const thumbW = 86;
    const thumbH = 114;

    const p0x = item.startX - thumbW / 2;
    const p0y = item.startY - thumbH / 2;
    const p2x = targetX - thumbW / 2;
    const p2y = targetY - thumbH / 2;

    // Elevated control point for graceful parabolic toss arc
    const p1x = (p0x + p2x) * 0.5;
    const p1y = Math.min(p0y, p2y) - 140;
    const dir = p2x >= p0x ? 1 : -1;

    const state = { t: 0 };

    const tween = gsap.to(state, {
      t: 1,
      duration: 0.52,
      ease: 'power2.inOut',
      onUpdate: () => {
        const t = state.t;
        const omt = 1 - t;
        const x = omt * omt * p0x + 2 * omt * t * p1x + t * t * p2x;
        const y = omt * omt * p0y + 2 * omt * t * p1y + t * t * p2y;

        const arcSin = Math.sin(t * Math.PI);
        const scale = 1 - t * 0.16;
        const rotX = arcSin * 26;
        const rotY = arcSin * dir * 32;
        const rotZ = arcSin * dir * 10;

        gsap.set(el, {
          x,
          y,
          scale,
          rotationX: rotX,
          rotationY: rotY,
          rotationZ: rotZ,
          opacity: t > 0.9 ? 1 - (t - 0.9) * 10 : 1,
          force3D: true,
        });
      },
      onComplete: () => {
        if (!completedRef.current) {
          completedRef.current = true;
          onReachMouth(item);
        }
      },
    });

    return () => {
      tween.kill();
    };
  }, [item, targetX, targetY, onReachMouth]);

  return (
    <div
      style={{ perspective: 900 }}
      className="fixed inset-0 pointer-events-none z-40"
    >
      <div
        ref={elRef}
        style={{
          width: 86,
          height: 114,
          transformStyle: 'preserve-3d',
          willChange: 'transform, opacity',
        }}
        className="fixed top-0 left-0 flex items-center justify-center"
      >
        <img
          src={item.product.image}
          alt={item.product.name}
          className="w-full h-full garment-cutout"
        />
      </div>
    </div>
  );
}

/**
 * Luxury 3D WebGL VELA Paper Shopping Bag + GSAP Bezier Flight + In-Bag 3D Drop-In.
 */
export function AnimatedShoppingBag({
  isVisible,
  flyingItems,
  inBagDrops,
  bounceKey,
  bagCount,
  bagAnchorX,
  toasts,
  onReachBagMouth,
  onGarmentLanded,
}: AnimatedShoppingBagProps) {
  const [viewport, setViewport] = useState(() => ({
    w: typeof window !== 'undefined' ? window.innerWidth : 1280,
    h: typeof window !== 'undefined' ? window.innerHeight : 800,
  }));

  useEffect(() => {
    const handleResize = () => {
      setViewport({ w: window.innerWidth, h: window.innerHeight });
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const rawBagX = bagAnchorX ?? viewport.w / 2;
  const bagCenterX = Math.max(145, Math.min(viewport.w - 145, rawBagX));
  // Handoff point directly above the 3D bag's open mouth
  const bagEntryY = viewport.h - 245;
  // Center the 260px-wide 3D canvas around bagCenterX
  const bagLeft = bagCenterX - 130;

  // Only render 2D Bezier flights for Lookbook & Collection (Rail hands off directly from 3D stage!)
  const aerialItems = flyingItems.filter((item) => item.source !== 'rail');
  const isIncoming = flyingItems.length > 0;

  return (
    <div
      className="fixed inset-0 pointer-events-none z-50 overflow-hidden"
      aria-hidden="true"
    >
      {/* GSAP 3D Bezier Aerial Garments */}
      {aerialItems.map((item) => {
        const targetX = item.bagTargetX
          ? Math.max(145, Math.min(viewport.w - 145, item.bagTargetX))
          : bagCenterX;
        return (
          <BezierFlyingGarment
            key={item.id}
            item={item}
            targetX={targetX}
            targetY={bagEntryY}
            onReachMouth={onReachBagMouth}
          />
        );
      })}

      {/* 3D WebGL VELA Luxury Paper Bag Layer (with real in-bag 3D drop & tissue paper) */}
      <AnimatePresence>
        {isVisible && (
          <motion.div
            key="vela-3d-bag-container"
            initial={{ y: 310, opacity: 0, x: bagLeft }}
            animate={{ y: 0, opacity: 1, x: bagLeft }}
            exit={{ y: 310, opacity: 0, x: bagLeft }}
            transition={{ type: 'spring', stiffness: 270, damping: 26 }}
            style={{ willChange: 'transform, opacity' }}
            className="fixed bottom-1 left-0 z-30"
          >
            <div className="relative flex flex-col items-center">
              {/* Floating Editorial "+1 · SIZE M" Micro-Toast */}
              <div className="absolute top-6 left-1/2 -translate-x-1/2 z-40 pointer-events-none">
                <AnimatePresence>
                  {toasts.map((toast) => (
                    <motion.div
                      key={toast.id}
                      initial={{ opacity: 0, y: 12, scale: 0.9 }}
                      animate={{ opacity: [0, 1, 1, 0], y: [12, -16, -28, -40], scale: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.95, ease: [0.22, 1, 0.36, 1] }}
                      className="whitespace-nowrap px-3 py-1 bg-[#181818] text-[#FAF9F6] text-[9px] tracking-[0.22em] font-medium uppercase shadow-sm"
                    >
                      +1 · SIZE {toast.size}
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>

              {/* Soft Studio Ground Contact Shadow */}
              <div
                className="absolute bottom-5 w-40 h-6 rounded-full blur-md opacity-25 pointer-events-none"
                style={{
                  background:
                    'radial-gradient(ellipse at center, #181818 0%, rgba(24,24,24,0) 72%)',
                }}
              />

              <VelaBag3D
                bounceKey={bounceKey}
                bagCount={bagCount}
                isIncoming={isIncoming}
                droppingItems={inBagDrops}
                onGarmentLanded={onGarmentLanded}
              />

              {/* Item Counter Pill */}
              {bagCount > 0 && (
                <motion.div
                  key={bagCount}
                  initial={{ scale: 0.7, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ type: 'spring', stiffness: 460, damping: 22 }}
                  className="absolute bottom-9 right-14 bg-[#181818] text-[#FAF9F6] text-[9px] font-medium tracking-[0.14em] px-2 py-0.5 shadow-xs"
                >
                  {bagCount}
                </motion.div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
