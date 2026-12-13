'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, type ThreeEvent } from '@react-three/fiber';
import * as THREE from 'three';
import { LOOKS as FALLBACK_LOOKS } from '@/data/mockData';
import { createClothMaterial } from '@/shaders/clothShader';
import {
  acquireTexture,
  getCachedTextureSync,
  prefetchTextures,
  releaseTexture,
} from '@/lib/textureCache';
import type { Look } from '@/types';

interface Lookbook3DStageProps {
  looks?: Look[];
  activeIndex: number;
  onSelectIndex: (index: number) => void;
  onNext: () => void;
  onPrev: () => void;
}

interface RunwayDragState {
  isDragging: boolean;
  targetDrag: number; // in look-index units (-1 = dragging left toward next look)
  currentDrag: number; // exponentially damped continuous value
  suppressClickUntil: number;
}

const NOOP_RAYCAST = () => null;
const DRAG_UNIT_PX = 240;

function getCircularOffset(index: number, activeIndex: number, length: number): number {
  let diff = index - activeIndex;
  if (diff > length / 2) diff -= length;
  if (diff < -length / 2) diff += length;
  return diff;
}

function lerpNum(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function computeRunwayPose(t: number, pointerX: number, isHovered: boolean) {
  const absT = Math.abs(t);
  const signT = t >= 0 ? 1 : -1;

  // Smooth X curve: linear near center, gently compressed beyond ±1
  const x =
    absT <= 1
      ? t * 1.85
      : signT * (1.85 + Math.min(absT - 1, 1.2) * 0.42);

  // Continuous Z-depth separation (0 -> +0.45, ±1 -> -1.15, ±2 -> -2.6)
  const z =
    absT <= 1
      ? lerpNum(0.45, -1.15, absT)
      : lerpNum(-1.15, -2.6, Math.min(absT - 1, 1));

  const y =
    absT <= 1
      ? lerpNum(0.02, -0.1, absT)
      : lerpNum(-0.1, -0.25, Math.min(absT - 1, 1));

  const hoverScaleBoost = isHovered ? (absT < 0.5 ? 0.02 : 0.04) : 0;
  const scale =
    (absT <= 1
      ? lerpNum(1.0, 0.8, absT)
      : lerpNum(0.8, 0.6, Math.min(absT - 1, 1))) + hoverScaleBoost;

  const centerPointerRot = absT < 0.5 ? pointerX * 0.08 * (1 - absT * 2) : 0;
  const sideTilt = -signT * Math.min(absT, 1) * 0.26;
  const rotY = centerPointerRot + sideTilt;

  const sideOpacity = isHovered ? 0.88 : 0.66;
  const opacity =
    absT <= 1
      ? lerpNum(1.0, sideOpacity, absT)
      : Math.max(0, lerpNum(sideOpacity, 0, Math.min(absT - 1, 1)));

  const sideDim = isHovered ? 0.14 : 0.36;
  const dim =
    absT <= 1
      ? lerpNum(0, sideDim, absT)
      : lerpNum(sideDim, 0.72, Math.min(absT - 1, 1));

  return { x, y, z, scale, rotY, opacity, dim };
}

/** Procedural soft radial shadow texture for the 3D studio floor under each model */
function useGroundShadowTexture(): THREE.CanvasTexture {
  const tex = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 128;
    canvas.height = 128;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      const grad = ctx.createRadialGradient(64, 64, 4, 64, 64, 62);
      grad.addColorStop(0, 'rgba(24,24,24,0.28)');
      grad.addColorStop(0.55, 'rgba(24,24,24,0.10)');
      grad.addColorStop(1, 'rgba(24,24,24,0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 128, 128);
    }
    const texture = new THREE.CanvasTexture(canvas);
    return texture;
  }, []);

  useEffect(() => () => tex.dispose(), [tex]);
  return tex;
}

function RunwayCameraRig({ dragStateRef }: { dragStateRef: React.MutableRefObject<RunwayDragState> }) {
  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const d = dragStateRef.current;

    // Continuously damp drag progress once per frame for all models in lockstep
    const dragRate = d.isDragging ? 20 : 9.5;
    d.currentDrag += (d.targetDrag - d.currentDrag) * (1 - Math.exp(-dragRate * dt));
    if (!d.isDragging && Math.abs(d.targetDrag - d.currentDrag) < 0.0004) {
      d.currentDrag = d.targetDrag;
    }

    const lerp = 1 - Math.exp(-3.6 * dt);
    const targetX = state.pointer.x * 0.44;
    const targetY = 0.1 + state.pointer.y * 0.18;

    state.camera.position.x += (targetX - state.camera.position.x) * lerp;
    state.camera.position.y += (targetY - state.camera.position.y) * lerp;
    state.camera.lookAt(0, -0.05, 0);
  });
  return null;
}

interface LookModelMeshProps {
  imageUrl: string;
  index: number;
  totalLooks: number;
  activeIndex: number;
  dragStateRef: React.MutableRefObject<RunwayDragState>;
  shadowTex: THREE.CanvasTexture;
  onSelect: (index: number) => void;
}

function LookModelMesh({
  imageUrl,
  index,
  totalLooks,
  activeIndex,
  dragStateRef,
  shadowTex,
  onSelect,
}: LookModelMeshProps) {
  const [texture, setTexture] = useState<THREE.Texture | null>(() =>
    getCachedTextureSync(imageUrl)
  );

  useEffect(() => {
    let active = true;
    acquireTexture(imageUrl)
      .then((tex) => {
        if (active) setTexture(tex);
      })
      .catch(() => {
        // Ignore cancelled loads
      });
    return () => {
      active = false;
      releaseTexture(imageUrl);
    };
  }, [imageUrl]);

  const groupRef = useRef<THREE.Group>(null);
  const shadowRef = useRef<THREE.Mesh>(null);
  const initializedRef = useRef(false);

  const hoverRef = useRef(0);
  const isHoveredRef = useRef(false);
  const pointerUvRef = useRef(new THREE.Vector2(0.5, 0.5));
  const prevXRef = useRef<number | null>(null);
  const smoothVelRef = useRef(0);
  const loadFadeRef = useRef(texture ? 1 : 0);

  // Preserve exact natural aspect ratio of each transparent PNG cutout with full head-to-toe margin
  const { planeW, planeH } = useMemo(() => {
    const img = texture?.image as HTMLImageElement | undefined;
    const aspect = img && img.height > 0 ? img.width / img.height : 0.45;
    const targetH = 2.72;
    const clampedW = Math.max(0.88, Math.min(1.95, targetH * aspect));
    return { planeW: clampedW, planeH: targetH };
  }, [texture]);

  const material = useMemo(
    () => (texture ? createClothMaterial(texture, 1.0) : null),
    [texture]
  );
  const geometry = useMemo(() => new THREE.PlaneGeometry(planeW, planeH, 18, 26), [planeW, planeH]);
  const hitGeo = useMemo(() => new THREE.PlaneGeometry(planeW, planeH, 1, 1), [planeW, planeH]);

  useEffect(() => {
    return () => {
      material?.dispose();
      geometry.dispose();
      hitGeo.dispose();
    };
  }, [material, geometry, hitGeo]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const group = groupRef.current;
    if (!group || !material) return;

    const d = dragStateRef.current;
    const offset = getCircularOffset(index, activeIndex, totalLooks);
    const continuousT = offset + d.currentDrag;
    const pose = computeRunwayPose(continuousT, state.pointer.x, isHoveredRef.current && !d.isDragging);

    // Snap cleanly to initial pose on first mount so newly-mounted models NEVER pop in from [0,0,0]
    if (!initializedRef.current) {
      initializedRef.current = true;
      group.position.set(pose.x, pose.y, pose.z);
      group.rotation.y = pose.rotY;
      group.scale.setScalar(pose.scale);
      prevXRef.current = pose.x;
      material.uniforms.uOpacity.value = pose.opacity * loadFadeRef.current;
      material.uniforms.uDim.value = pose.dim;
    } else {
      // Track drag directly with high responsiveness; smooth glide when settling
      const followRate = d.isDragging ? 22 : 10.5;
      const posLerp = 1 - Math.exp(-followRate * dt);
      group.position.x += (pose.x - group.position.x) * posLerp;
      group.position.y += (pose.y - group.position.y) * posLerp;
      group.position.z += (pose.z - group.position.z) * posLerp;
      group.rotation.y += (pose.rotY - group.rotation.y) * posLerp;

      const nextScale = group.scale.x + (pose.scale - group.scale.x) * posLerp;
      group.scale.setScalar(nextScale);

      loadFadeRef.current = Math.min(1, loadFadeRef.current + dt * 5.0);
      const targetOpacity = pose.opacity * loadFadeRef.current;
      material.uniforms.uOpacity.value += (targetOpacity - material.uniforms.uOpacity.value) * posLerp;
      material.uniforms.uDim.value += (pose.dim - material.uniforms.uDim.value) * posLerp;
    }

    // Measure horizontal velocity for soft GLSL cloth lag during look transitions
    const prevX = prevXRef.current ?? group.position.x;
    const instVel = (group.position.x - prevX) / Math.max(dt, 0.008);
    prevXRef.current = group.position.x;
    const clampedVel = Math.max(-2.0, Math.min(2.0, instVel * 0.16));
    smoothVelRef.current += (clampedVel - smoothVelRef.current) * (1 - Math.exp(-9 * dt));

    // Smooth hover strength
    const isNearCenter = Math.abs(continuousT) < 0.4;
    const targetHover = isHoveredRef.current && !d.isDragging ? 1 : isNearCenter ? 0.22 : 0;
    hoverRef.current += (targetHover - hoverRef.current) * (1 - Math.exp(-6 * dt));

    // Update GLSL shader uniforms
    material.uniforms.uTime.value = state.clock.elapsedTime;
    material.uniforms.uHover.value = hoverRef.current;
    material.uniforms.uVelocity.value = smoothVelRef.current;
    material.uniforms.uPointerUv.value.lerp(pointerUvRef.current, 1 - Math.exp(-10 * dt));

    // Ground shadow follows opacity
    if (shadowRef.current) {
      const mat = shadowRef.current.material as THREE.MeshBasicMaterial;
      mat.opacity = material.uniforms.uOpacity.value * (isNearCenter ? 0.85 : 0.45);
    }
  });

  const offset = getCircularOffset(index, activeIndex, totalLooks);
  const isInteractive = Math.abs(offset) <= 1;

  const handlePointerOver = (e: ThreeEvent<PointerEvent>) => {
    if (!isInteractive) return;
    e.stopPropagation();
    isHoveredRef.current = true;
    if (e.uv) pointerUvRef.current.copy(e.uv);
    document.body.style.cursor = index !== activeIndex ? 'pointer' : 'grab';
  };

  const handlePointerMove = (e: ThreeEvent<PointerEvent>) => {
    if (!isInteractive) return;
    if (e.uv) pointerUvRef.current.copy(e.uv);
  };

  const handlePointerOut = () => {
    isHoveredRef.current = false;
    document.body.style.cursor = '';
  };

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    if (!isInteractive) return;
    e.stopPropagation();
    if (performance.now() < dragStateRef.current.suppressClickUntil) return;
    if (Math.abs(offset) === 1) {
      onSelect(index);
    }
  };

  if (!material) return null;

  return (
    <group ref={groupRef}>
      <mesh geometry={geometry} material={material} raycast={NOOP_RAYCAST} />
      {/* Ultra-fast 2-triangle invisible hitbox for smooth raycasting */}
      <mesh
        position={[0, 0, 0.03]}
        geometry={hitGeo}
        raycast={isInteractive ? undefined : NOOP_RAYCAST}
        onPointerOver={handlePointerOver}
        onPointerMove={handlePointerMove}
        onPointerOut={handlePointerOut}
        onClick={handleClick}
      >
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>
      {/* Soft 3D Ground Contact Shadow */}
      <mesh
        ref={shadowRef}
        position={[0, -planeH / 2 + 0.04, -0.05]}
        rotation={[-Math.PI / 2, 0, 0]}
        raycast={NOOP_RAYCAST}
      >
        <planeGeometry args={[1.35, 0.72]} />
        <meshBasicMaterial map={shadowTex} transparent depthWrite={false} opacity={0.8} />
      </mesh>
    </group>
  );
}

function RunwayScene({
  looks,
  activeIndex,
  dragStateRef,
  onSelectIndex,
}: {
  looks: Look[];
  activeIndex: number;
  dragStateRef: React.MutableRefObject<RunwayDragState>;
  onSelectIndex: (index: number) => void;
}) {
  const shadowTex = useGroundShadowTexture();

  // Virtualized Runway Window: mount at most 5 looks (|offset| <= 2)
  const mountedIndices = useMemo(() => {
    const indices: number[] = [];
    for (let i = 0; i < looks.length; i += 1) {
      if (Math.abs(getCircularOffset(i, activeIndex, looks.length)) <= 2) {
        indices.push(i);
      }
    }
    return indices;
  }, [looks.length, activeIndex]);

  // Prefetch the next looks just outside the mounted window
  useEffect(() => {
    if (looks.length <= 5) return;
    const urls: string[] = [];
    for (let i = 0; i < looks.length; i += 1) {
      if (Math.abs(getCircularOffset(i, activeIndex, looks.length)) === 3) {
        urls.push(looks[i].image);
      }
    }
    if (urls.length > 0) prefetchTextures(urls);
  }, [looks, activeIndex]);

  return (
    <>
      <RunwayCameraRig dragStateRef={dragStateRef} />
      {mountedIndices.map((i) => {
        const look = looks[i];
        return (
          <LookModelMesh
            key={look.id}
            imageUrl={look.image}
            index={i}
            totalLooks={looks.length}
            activeIndex={activeIndex}
            dragStateRef={dragStateRef}
            shadowTex={shadowTex}
            onSelect={onSelectIndex}
          />
        );
      })}
    </>
  );
}

export function Lookbook3DStage({
  looks = FALLBACK_LOOKS,
  activeIndex,
  onSelectIndex,
  onNext,
  onPrev,
}: Lookbook3DStageProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [inView, setInView] = useState(true);

  const dragStateRef = useRef<RunwayDragState>({
    isDragging: false,
    targetDrag: 0,
    currentDrag: 0,
    suppressClickUntil: 0,
  });

  const onNextRef = useRef(onNext);
  const onPrevRef = useRef(onPrev);
  onNextRef.current = onNext;
  onPrevRef.current = onPrev;

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { rootMargin: '120px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    let activePointerId = -1;
    let startX = 0;
    let lastX = 0;
    let lastTime = 0;
    let velocityPx = 0;
    let wheelAccum = 0;
    let wheelCooldown = 0;

    const handlePointerDown = (e: PointerEvent) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      activePointerId = e.pointerId;
      startX = e.clientX;
      lastX = e.clientX;
      lastTime = performance.now();
      velocityPx = 0;
      dragStateRef.current.isDragging = true;
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (activePointerId === -1 || e.pointerId !== activePointerId) return;
      const now = performance.now();
      const dtSec = Math.max((now - lastTime) / 1000, 0.008);
      velocityPx = (e.clientX - lastX) / dtSec;
      lastX = e.clientX;
      lastTime = now;

      const deltaPx = e.clientX - startX;
      const dragUnits = Math.max(-1.15, Math.min(1.15, deltaPx / DRAG_UNIT_PX));
      dragStateRef.current.targetDrag = dragUnits;

      if (Math.abs(deltaPx) >= 6) {
        dragStateRef.current.suppressClickUntil = now + 260;
      }
    };

    const handlePointerEnd = (e: PointerEvent) => {
      if (activePointerId === -1 || e.pointerId !== activePointerId) return;
      const d = dragStateRef.current;
      const deltaPx = e.clientX - startX;
      activePointerId = -1;
      d.isDragging = false;

      if (Math.abs(deltaPx) >= 6) {
        d.suppressClickUntil = performance.now() + 260;
      }

      // Velocity-assisted flick threshold so quick swipes feel effortless
      const projectedPx = deltaPx + velocityPx * 0.11;

      if (projectedPx < -44) {
        // Phase-compensate currentDrag so visual pose has ZERO jump when activeIndex increments
        d.currentDrag += 1;
        d.targetDrag = 0;
        onNextRef.current();
      } else if (projectedPx > 44) {
        d.currentDrag -= 1;
        d.targetDrag = 0;
        onPrevRef.current();
      } else {
        d.targetDrag = 0;
      }
    };

    // Smooth horizontal trackpad swipe support without hijacking vertical scroll
    const handleWheel = (e: WheelEvent) => {
      const isHorizontal = Math.abs(e.deltaX) > Math.abs(e.deltaY) * 1.15;
      if (!isHorizontal) return;
      e.preventDefault();

      const now = performance.now();
      if (now < wheelCooldown) return;
      wheelAccum += e.deltaX;

      if (wheelAccum > 48) {
        wheelAccum = 0;
        wheelCooldown = now + 380;
        dragStateRef.current.currentDrag += 1;
        dragStateRef.current.targetDrag = 0;
        onNextRef.current();
      } else if (wheelAccum < -48) {
        wheelAccum = 0;
        wheelCooldown = now + 380;
        dragStateRef.current.currentDrag -= 1;
        dragStateRef.current.targetDrag = 0;
        onPrevRef.current();
      }
    };

    el.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('pointerup', handlePointerEnd);
    window.addEventListener('pointercancel', handlePointerEnd);
    el.addEventListener('wheel', handleWheel, { passive: false });

    return () => {
      el.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerEnd);
      window.removeEventListener('pointercancel', handlePointerEnd);
      el.removeEventListener('wheel', handleWheel);
    };
  }, []);

  return (
    <div
      ref={containerRef}
      data-cursor="DRAG"
      className="relative w-full h-[470px] sm:h-[550px] lg:h-[630px] my-2 cursor-grab active:cursor-grabbing touch-pan-y select-none"
    >
      <Canvas
        frameloop={inView ? 'always' : 'demand'}
        dpr={[1, 1.5]}
        camera={{ position: [0, 0.05, 5.85], fov: 36 }}
        gl={{ alpha: true, antialias: true, powerPreference: 'high-performance' }}
        style={{ background: 'transparent' }}
      >
        <RunwayScene
          looks={looks}
          activeIndex={activeIndex}
          dragStateRef={dragStateRef}
          onSelectIndex={onSelectIndex}
        />
      </Canvas>
    </div>
  );
}
