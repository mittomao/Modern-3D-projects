'use client';

import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from 'react';
import { Canvas, useFrame, useThree, type ThreeEvent } from '@react-three/fiber';
import * as THREE from 'three';
import { RAIL_ITEMS as FALLBACK_RAIL_ITEMS } from '@/data/mockData';
import { createClothMaterial } from '@/shaders/clothShader';
import {
  acquireTexture,
  getCachedTextureSync,
  prefetchTextures,
  releaseTexture,
} from '@/lib/textureCache';
import type { Product } from '@/types';

export interface RailScrollInfo {
  progress: number;
  canScroll: boolean;
  visibleStart: number;
  visibleEnd: number;
  visibleCount: number;
  total: number;
}

export interface RailStageHandle {
  stepBy: (itemDelta: number) => void;
  scrollToProgress: (progress: number) => void;
  scrollToIndex: (index: number) => void;
}

interface TheRail3DStageProps {
  items?: Product[];
  selectedId: string | null;
  isDropping: boolean;
  stageRef?: React.Ref<RailStageHandle>;
  onSelect: (id: string | null) => void;
  onHeroScreenPosition?: (pos: { x: number; y: number }) => void;
  onScrollInfoChange?: (info: RailScrollInfo) => void;
  onScrubProgressFrame?: (progress: number, thumbRatio: number, canScroll: boolean) => void;
}

const RAIL_Y = 1.48;
const GARMENT_SPACING = 1.26;
const WINDOW_BUFFER = 3;
const NOOP_RAYCAST = () => null;

const LENGTH_HEIGHT_3D: Record<NonNullable<Product['railLength']>, number> = {
  short: 1.72,
  medium: 1.96,
  long: 2.24,
};

interface SharedScrollState {
  scrollX: number;
  targetScrollX: number;
  velocityX: number;
  maxScrollX: number;
  viewportWidth: number;
  visibleCount: number;
  isDragging: boolean;
  suppressClickUntil: number;
  initializedForCount: number;
  lastEmittedStart: number;
  lastEmittedEnd: number;
  lastEmittedCanScroll: boolean;
}

/**
 * Shared 3D Sculpted Wooden & Brass Hanger Geometries
 */
function useHangerGeometries() {
  const geos = useMemo(() => {
    const hookCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.045, 0.035, 0),
      new THREE.Vector3(0, 0.085, 0),
      new THREE.Vector3(0.055, 0.045, 0),
      new THREE.Vector3(0.05, -0.015, 0),
      new THREE.Vector3(0, -0.06, 0),
      new THREE.Vector3(0, -0.14, 0),
    ]);
    const hookGeo = new THREE.TubeGeometry(hookCurve, 16, 0.011, 6, false);

    const shoulderCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.46, -0.34, 0.01),
      new THREE.Vector3(-0.22, -0.22, 0.025),
      new THREE.Vector3(0, -0.14, 0.015),
      new THREE.Vector3(0.22, -0.22, 0.025),
      new THREE.Vector3(0.46, -0.34, 0.01),
    ]);
    const shoulderGeo = new THREE.TubeGeometry(shoulderCurve, 18, 0.018, 8, false);

    const barGeo = new THREE.CylinderGeometry(0.008, 0.008, 0.78, 6);
    barGeo.rotateZ(Math.PI / 2);

    return { hookGeo, shoulderGeo, barGeo };
  }, []);

  useEffect(() => {
    return () => {
      geos.hookGeo.dispose();
      geos.shoulderGeo.dispose();
      geos.barGeo.dispose();
    };
  }, [geos]);

  return geos;
}

interface HangingGarment3DProps {
  product: Product;
  index: number;
  total: number;
  selectedId: string | null;
  isDropping: boolean;
  canvasRectRef: React.MutableRefObject<{ left: number; top: number }>;
  scrollStateRef: React.MutableRefObject<SharedScrollState>;
  hangerGeos: ReturnType<typeof useHangerGeometries>;
  onSelect: (id: string) => void;
  onHeroScreenPosition?: (pos: { x: number; y: number }) => void;
}

function HangingGarment3D({
  product,
  index,
  total,
  selectedId,
  isDropping,
  canvasRectRef,
  scrollStateRef,
  hangerGeos,
  onSelect,
  onHeroScreenPosition,
}: HangingGarment3DProps) {
  const { camera, size } = useThree();
  const [texture, setTexture] = useState<THREE.Texture | null>(() =>
    getCachedTextureSync(product.image)
  );

  useEffect(() => {
    let active = true;
    acquireTexture(product.image)
      .then((tex) => {
        if (active) setTexture(tex);
      })
      .catch(() => {
        // Ignore cancelled/failed loads; hanger remains clean on the rail
      });

    return () => {
      active = false;
      releaseTexture(product.image);
    };
  }, [product.image]);

  const hangerGroupRef = useRef<THREE.Group>(null);
  const hookMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const woodMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const barWoodMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const garmentGroupRef = useRef<THREE.Group>(null);
  const clothMeshRef = useRef<THREE.Mesh>(null);
  const isHoveredRef = useRef(false);
  const pointerUvRef = useRef(new THREE.Vector2(0.5, 0.5));
  const prevUvXRef = useRef(0.5);

  const physRef = useRef({
    angleZ: 0,
    omegaZ: 0,
    clothVel: 0,
    hover: 0,
    drop: 0,
    loadFade: texture ? 1 : 0,
    prevDrop: false,
    reportedFocusPos: false,
  });

  const baseX = (index - (total - 1) / 2) * GARMENT_SPACING;

  const { planeW, planeH } = useMemo(() => {
    const img = texture?.image as HTMLImageElement | undefined;
    const aspect = img && img.height > 0 ? img.width / img.height : 0.55;
    const h = LENGTH_HEIGHT_3D[product.railLength ?? 'medium'];
    const w = Math.max(0.68, Math.min(1.18, h * aspect));
    return { planeW: w, planeH: h };
  }, [texture, product.railLength]);

  // Lightweight 18x26 cloth mesh (raycast disabled) + 2-triangle 1x1 hitbox for zero-lag hover
  const clothGeo = useMemo(() => new THREE.PlaneGeometry(planeW, planeH, 18, 26), [planeW, planeH]);
  const hitGeo = useMemo(() => new THREE.PlaneGeometry(planeW, planeH, 1, 1), [planeW, planeH]);
  const clothMat = useMemo(
    () => (texture ? createClothMaterial(texture, 0.0) : null),
    [texture]
  );

  useEffect(() => {
    return () => {
      clothGeo.dispose();
      hitGeo.dispose();
      clothMat?.dispose();
    };
  }, [clothGeo, hitGeo, clothMat]);

  const projVec = useMemo(() => new THREE.Vector3(), []);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.045);
    const hangerGroup = hangerGroupRef.current;
    const garmentGroup = garmentGroupRef.current;
    if (!hangerGroup || !garmentGroup) return;

    const p = physRef.current;
    const scrollState = scrollStateRef.current;
    const isFocused = selectedId === product.id;
    const hasSelection = selectedId !== null;
    const isDimmed = hasSelection && !isFocused;
    const activeHover = isHoveredRef.current && !hasSelection && !scrollState.isDragging;

    // Trigger sway impulse when garment slips off in Focus Mode
    if (isFocused && isDropping && !p.prevDrop) {
      p.omegaZ += 1.5;
      p.clothVel += 0.85;
    }
    p.prevDrop = isFocused && isDropping;

    // Subtle inertia coupling ONLY when the rail itself is actively sliding
    const railVel = scrollState.velocityX;
    if (!hasSelection && Math.abs(railVel) > 0.08) {
      const impulse = Math.max(-0.32, Math.min(0.32, railVel * 0.032));
      p.omegaZ += impulse * dt * 12;
      p.clothVel += impulse * dt * 8;
    }

    // 1. Damped pendulum physics — isolated to hovered/dropping garment when rail is still
    const stiffness = 24;
    const damping = 4.2;
    const accelZ = -stiffness * p.angleZ - damping * p.omegaZ;
    p.omegaZ += accelZ * dt;
    p.angleZ += p.omegaZ * dt;
    p.angleZ = Math.max(-0.18, Math.min(0.18, p.angleZ));

    // Smoothly decay cloth lag velocity
    p.clothVel = Math.max(-1.2, Math.min(1.2, p.clothVel * Math.pow(0.04, dt)));

    // Hanger stays FIXED on the horizontal rail bar at (baseX, RAIL_Y, 0)
    hangerGroup.position.set(baseX, RAIL_Y, 0);
    hangerGroup.rotation.z = isFocused ? 0 : p.angleZ * 0.6;

    const posLerp = 1 - Math.exp(-7.2 * dt);

    const targetHangerOpacity = hasSelection ? 0.18 : 1;
    if (hookMatRef.current) {
      hookMatRef.current.opacity += (targetHangerOpacity - hookMatRef.current.opacity) * posLerp;
    }
    if (woodMatRef.current) {
      woodMatRef.current.opacity += (targetHangerOpacity - woodMatRef.current.opacity) * posLerp;
    }
    if (barWoodMatRef.current) {
      barWoodMatRef.current.opacity += (targetHangerOpacity - barWoodMatRef.current.opacity) * posLerp;
    }

    // 2. Dimmed background garments stay at z = 0.02 & scale = 1 so they NEVER misalign with hangers;
    // Focused garment glides to camera-relative Hero Spotlight (worldX = -1.45 => localX = scrollX - 1.45).
    const restY = RAIL_Y - 0.27;
    const targetX = isFocused ? scrollState.scrollX - 1.45 : baseX;
    const targetY = isFocused ? restY - 0.06 : restY;
    const targetZ = isFocused ? 2.15 : activeHover ? 0.32 : 0.02;
    const targetScale = isFocused ? 1.24 : activeHover ? 1.065 : 1;
    const targetRotY = isFocused
      ? state.pointer.x * 0.24
      : activeHover
        ? (pointerUvRef.current.x - 0.5) * 0.28
        : 0;

    garmentGroup.position.x += (targetX - garmentGroup.position.x) * posLerp;
    garmentGroup.position.y += (targetY - garmentGroup.position.y) * posLerp;
    garmentGroup.position.z += (targetZ - garmentGroup.position.z) * posLerp;
    garmentGroup.rotation.y += (targetRotY - garmentGroup.rotation.y) * (1 - Math.exp(-7.5 * dt));
    garmentGroup.rotation.z = p.angleZ;

    const nextScale = garmentGroup.scale.x + (targetScale - garmentGroup.scale.x) * posLerp;
    garmentGroup.scale.setScalar(nextScale);

    // 3. Drop-off-hanger animation
    const targetDrop = isFocused && isDropping ? 1 : 0;
    const dropRate = targetDrop > p.drop ? 4.4 : 6.0;
    p.drop += (targetDrop - p.drop) * (1 - Math.exp(-dropRate * dt));

    const clothMesh = clothMeshRef.current;
    if (clothMesh && clothMat) {
      clothMesh.position.y = -planeH / 2 - p.drop * 2.15;

      // Smooth fade-in once texture is decoded
      p.loadFade = Math.min(1, p.loadFade + dt * 5.0);

      // 4. Update GLSL Cloth Uniforms (strictly 1.0 opacity & 0.0 dim when not in Focus Mode)
      const targetHover = activeHover ? 1 : isFocused ? 0.45 : 0;
      p.hover += (targetHover - p.hover) * (1 - Math.exp(-6.5 * dt));

      const targetOpacity =
        (isFocused ? Math.max(0, 1 - p.drop * 1.35) : isDimmed ? 0.22 : 1) * p.loadFade;
      const targetDim = isDimmed ? 0.85 : 0;

      clothMat.uniforms.uTime.value = state.clock.elapsedTime;
      clothMat.uniforms.uHover.value = p.hover;
      clothMat.uniforms.uVelocity.value = p.clothVel + p.omegaZ * 0.28;
      clothMat.uniforms.uPointerUv.value.lerp(pointerUvRef.current, 1 - Math.exp(-10 * dt));
      clothMat.uniforms.uDropProgress.value = p.drop;
      clothMat.uniforms.uOpacity.value += (targetOpacity - clothMat.uniforms.uOpacity.value) * posLerp;
      clothMat.uniforms.uDim.value += (targetDim - clothMat.uniforms.uDim.value) * posLerp;
    }

    // Project focused hero garment world position to 2D viewport coords so 3D VELA Bag rises right beneath it
    if (
      isFocused &&
      onHeroScreenPosition &&
      !p.reportedFocusPos &&
      Math.abs(garmentGroup.position.x - targetX) < 0.08
    ) {
      p.reportedFocusPos = true;
      garmentGroup.getWorldPosition(projVec);
      projVec.y -= 0.9;
      projVec.project(camera);
      const screenX = canvasRectRef.current.left + ((projVec.x + 1) / 2) * size.width;
      const screenY = canvasRectRef.current.top + ((-projVec.y + 1) / 2) * size.height;
      onHeroScreenPosition({ x: screenX, y: screenY });
    } else if (!isFocused) {
      p.reportedFocusPos = false;
    }
  });

  const handlePointerOver = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    isHoveredRef.current = true;
    if (e.uv) {
      pointerUvRef.current.copy(e.uv);
      prevUvXRef.current = e.uv.x;
      if (!selectedId && !scrollStateRef.current.isDragging) {
        const entryDir = e.uv.x < 0.5 ? 1 : -1;
        physRef.current.omegaZ += entryDir * 0.52;
        physRef.current.clothVel += entryDir * 0.35;
      }
    }
  };

  const handlePointerMove = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    if (e.uv) {
      const dx = e.uv.x - prevUvXRef.current;
      prevUvXRef.current = e.uv.x;
      pointerUvRef.current.copy(e.uv);
      if (!selectedId && !scrollStateRef.current.isDragging && Math.abs(dx) > 0.002) {
        physRef.current.clothVel += dx * 2.2;
        physRef.current.omegaZ += dx * 1.4;
      }
    }
  };

  const handlePointerOut = () => {
    isHoveredRef.current = false;
  };

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    if (performance.now() < scrollStateRef.current.suppressClickUntil) return;
    onSelect(product.id);
  };

  return (
    <>
      {/* 3D Sculpted Brass Hook + Oak Shoulder Hanger — FIXED on the horizontal rail bar */}
      <group ref={hangerGroupRef} position={[baseX, RAIL_Y, 0]}>
        <mesh geometry={hangerGeos.hookGeo} raycast={NOOP_RAYCAST}>
          <meshStandardMaterial
            ref={hookMatRef}
            color="#8B7E6A"
            roughness={0.35}
            metalness={0.68}
            transparent
            opacity={1}
          />
        </mesh>
        <mesh geometry={hangerGeos.shoulderGeo} raycast={NOOP_RAYCAST}>
          <meshStandardMaterial
            ref={woodMatRef}
            color="#C8A984"
            roughness={0.65}
            metalness={0.05}
            transparent
            opacity={1}
          />
        </mesh>
        <mesh geometry={hangerGeos.barGeo} position={[0, -0.33, 0.01]} raycast={NOOP_RAYCAST}>
          <meshStandardMaterial
            ref={barWoodMatRef}
            color="#BFA07A"
            roughness={0.7}
            metalness={0.04}
            transparent
            opacity={1}
          />
        </mesh>
      </group>

      {/* Independent 3D Soft-Cloth Garment Group — glides into Hero Spotlight in Focus Mode */}
      <group ref={garmentGroupRef} position={[baseX, RAIL_Y - 0.27, 0.02]}>
        {clothMat && (
          <mesh
            ref={clothMeshRef}
            position={[0, -planeH / 2, 0]}
            geometry={clothGeo}
            material={clothMat}
            raycast={NOOP_RAYCAST}
          />
        )}

        {/* Ultra-Fast 2-Triangle Invisible Hitbox for Zero-Lag Hover & Click */}
        <mesh
          position={[0, -planeH / 2, 0.02]}
          geometry={hitGeo}
          onPointerOver={handlePointerOver}
          onPointerMove={handlePointerMove}
          onPointerOut={handlePointerOut}
          onClick={handleClick}
        >
          <meshBasicMaterial transparent opacity={0} depthWrite={false} />
        </mesh>
      </group>
    </>
  );
}

interface RailSceneProps {
  items: Product[];
  selectedId: string | null;
  isDropping: boolean;
  canvasRectRef: React.MutableRefObject<{ left: number; top: number }>;
  scrollStateRef: React.MutableRefObject<SharedScrollState>;
  onSelect: (id: string | null) => void;
  onHeroScreenPosition?: (pos: { x: number; y: number }) => void;
  onScrollInfoChange?: (info: RailScrollInfo) => void;
  onScrubProgressFrame?: (progress: number, thumbRatio: number, canScroll: boolean) => void;
}

function RailScene({
  items,
  selectedId,
  isDropping,
  canvasRectRef,
  scrollStateRef,
  onSelect,
  onHeroScreenPosition,
  onScrollInfoChange,
  onScrubProgressFrame,
}: RailSceneProps) {
  const { viewport } = useThree();
  const hangerGeos = useHangerGeometries();
  const railTrackRef = useRef<THREE.Group>(null);
  const railMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const capLeftMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const capRightMatRef = useRef<THREE.MeshStandardMaterial>(null);

  const usableWidth = Math.max(GARMENT_SPACING * 2.4, viewport.width - 0.85);
  const visibleCount = Math.min(
    items.length,
    Math.max(2, Math.floor(usableWidth / GARMENT_SPACING))
  );
  const totalSpan = Math.max(0, (items.length - 1) * GARMENT_SPACING);
  const maxScrollX = Math.max(0, (totalSpan - usableWidth + GARMENT_SPACING) / 2);

  // Quantized center index for 3D virtualization (re-renders React ONLY when crossing a garment slot)
  const initialCenter = Math.min(items.length - 1, Math.floor(visibleCount / 2));
  const [centerIndex, setCenterIndex] = useState(initialCenter);
  const centerIndexRef = useRef(initialCenter);

  // Sync dynamic viewport bounds & reset scroll cleanly when item list changes (e.g. category filter)
  useEffect(() => {
    const s = scrollStateRef.current;
    s.viewportWidth = viewport.width;
    s.visibleCount = visibleCount;
    s.maxScrollX = maxScrollX;

    if (s.initializedForCount !== items.length) {
      s.initializedForCount = items.length;
      const startX = -maxScrollX;
      s.scrollX = startX;
      s.targetScrollX = startX;
      s.velocityX = 0;
      const nextCenter = Math.min(items.length - 1, Math.floor(visibleCount / 2));
      centerIndexRef.current = nextCenter;
      setCenterIndex(nextCenter);
    } else {
      s.targetScrollX = Math.max(-maxScrollX, Math.min(maxScrollX, s.targetScrollX));
      s.scrollX = Math.max(-maxScrollX, Math.min(maxScrollX, s.scrollX));
    }

    const canScroll = maxScrollX > 0.05;
    const progress = canScroll ? (s.scrollX + maxScrollX) / (2 * maxScrollX) : 0;
    const visibleStart = Math.max(1, Math.min(items.length, Math.round(progress * Math.max(0, items.length - visibleCount)) + 1));
    const visibleEnd = Math.min(items.length, visibleStart + visibleCount - 1);

    s.lastEmittedStart = visibleStart;
    s.lastEmittedEnd = visibleEnd;
    s.lastEmittedCanScroll = canScroll;

    onScrollInfoChange?.({
      progress,
      canScroll,
      visibleStart,
      visibleEnd,
      visibleCount,
      total: items.length,
    });
    onScrubProgressFrame?.(
      progress,
      items.length > 0 ? Math.min(1, visibleCount / items.length) : 1,
      canScroll
    );
  }, [items, viewport.width, visibleCount, maxScrollX, scrollStateRef, onScrollInfoChange, onScrubProgressFrame]);

  // Smoothly pan rail toward selected garment when cycling Focus Mode (e.g. via Prev/Next arrows)
  useEffect(() => {
    if (!selectedId) return;
    const idx = items.findIndex((item) => item.id === selectedId);
    if (idx === -1) return;
    const s = scrollStateRef.current;
    const itemBaseX = (idx - (items.length - 1) / 2) * GARMENT_SPACING;
    s.targetScrollX = Math.max(-s.maxScrollX, Math.min(s.maxScrollX, itemBaseX));
  }, [selectedId, items, scrollStateRef]);

  // Compute virtualized window of mounted garment indices (~11-15 max regardless of total count)
  const mountedIndices = useMemo(() => {
    const halfWin = Math.ceil(visibleCount / 2) + WINDOW_BUFFER;
    const start = Math.max(0, centerIndex - halfWin);
    const end = Math.min(items.length - 1, centerIndex + halfWin);
    const set = new Set<number>();
    for (let i = start; i <= end; i += 1) {
      set.add(i);
    }
    if (selectedId) {
      const selIdx = items.findIndex((p) => p.id === selectedId);
      if (selIdx !== -1) set.add(selIdx);
    }
    return Array.from(set).sort((a, b) => a - b);
  }, [centerIndex, visibleCount, items, selectedId]);

  // Low-priority prefetch for 2 garments just ahead/behind the mounted window
  useEffect(() => {
    if (mountedIndices.length === 0) return;
    const minIdx = mountedIndices[0];
    const maxIdx = mountedIndices[mountedIndices.length - 1];
    const urls: string[] = [];
    for (let i = Math.max(0, minIdx - 2); i < minIdx; i += 1) {
      urls.push(items[i].image);
    }
    for (let i = maxIdx + 1; i <= Math.min(items.length - 1, maxIdx + 2); i += 1) {
      urls.push(items[i].image);
    }
    if (urls.length > 0) prefetchTextures(urls);
  }, [mountedIndices, items]);

  useFrame((_state, delta) => {
    const dt = Math.min(delta, 0.05);
    const s = scrollStateRef.current;

    // 1. Smoothly approach targetScrollX with exponential damping
    const prevX = s.scrollX;
    const smoothRate = s.isDragging ? 18 : 8.5;
    s.scrollX += (s.targetScrollX - s.scrollX) * (1 - Math.exp(-smoothRate * dt));
    if (Math.abs(s.targetScrollX - s.scrollX) < 0.0005 && !s.isDragging) {
      s.scrollX = s.targetScrollX;
    }
    s.velocityX = (s.scrollX - prevX) / Math.max(dt, 0.008);

    if (railTrackRef.current) {
      railTrackRef.current.position.x = -s.scrollX;
    }

    // 2. Quantized virtualization window update (zero per-frame React re-renders)
    const halfSpan = (items.length - 1) / 2;
    const nextCenter = Math.max(
      0,
      Math.min(items.length - 1, Math.round(halfSpan + s.scrollX / GARMENT_SPACING))
    );
    if (nextCenter !== centerIndexRef.current) {
      centerIndexRef.current = nextCenter;
      setCenterIndex(nextCenter);
    }

    // 3. Direct DOM scrubber update + quantized counter callback
    const canScroll = s.maxScrollX > 0.05;
    const progress = canScroll
      ? Math.max(0, Math.min(1, (s.scrollX + s.maxScrollX) / (2 * s.maxScrollX)))
      : 0;
    const thumbRatio = items.length > 0 ? Math.min(1, s.visibleCount / items.length) : 1;
    onScrubProgressFrame?.(progress, thumbRatio, canScroll);

    const visibleStart = Math.max(
      1,
      Math.min(items.length, Math.round(progress * Math.max(0, items.length - s.visibleCount)) + 1)
    );
    const visibleEnd = Math.min(items.length, visibleStart + s.visibleCount - 1);

    if (
      visibleStart !== s.lastEmittedStart ||
      visibleEnd !== s.lastEmittedEnd ||
      canScroll !== s.lastEmittedCanScroll
    ) {
      s.lastEmittedStart = visibleStart;
      s.lastEmittedEnd = visibleEnd;
      s.lastEmittedCanScroll = canScroll;
      onScrollInfoChange?.({
        progress,
        canScroll,
        visibleStart,
        visibleEnd,
        visibleCount: s.visibleCount,
        total: items.length,
      });
    }

    // 4. Focus Mode opacity fade on rail bar & end-caps
    const lerp = 1 - Math.exp(-7.2 * dt);
    const targetRailOpacity = selectedId ? 0.16 : 1;

    if (railMatRef.current) {
      railMatRef.current.opacity += (targetRailOpacity - railMatRef.current.opacity) * lerp;
    }
    if (capLeftMatRef.current) {
      capLeftMatRef.current.opacity += (targetRailOpacity - capLeftMatRef.current.opacity) * lerp;
    }
    if (capRightMatRef.current) {
      capRightMatRef.current.opacity += (targetRailOpacity - capRightMatRef.current.opacity) * lerp;
    }
  });

  const railLength = Math.max(items.length * GARMENT_SPACING + 0.65, 2.2);

  return (
    <>
      <ambientLight intensity={1.2} color="#FFFDF8" />
      <directionalLight position={[4, 6, 5]} intensity={1.2} color="#FFFFFF" />

      {/* Click empty backdrop to exit Focus Mode */}
      <mesh
        position={[0, 0, -2.5]}
        onClick={() => {
          if (selectedId && performance.now() >= scrollStateRef.current.suppressClickUntil) {
            onSelect(null);
          }
        }}
      >
        <planeGeometry args={[30, 14]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>

      {/* Sliding Showroom Rail Group */}
      <group ref={railTrackRef}>
        {/* 3D Brushed Metallic Horizontal Rail Bar */}
        <group position={[0, RAIL_Y + 0.03, 0]}>
          <mesh rotation={[0, 0, Math.PI / 2]} raycast={NOOP_RAYCAST}>
            <cylinderGeometry args={[0.022, 0.022, railLength, 12]} />
            <meshStandardMaterial
              ref={railMatRef}
              color="#4A4742"
              metalness={0.78}
              roughness={0.28}
              transparent
              opacity={1}
            />
          </mesh>
          <mesh position={[-railLength / 2, 0, 0]} raycast={NOOP_RAYCAST}>
            <sphereGeometry args={[0.044, 12, 12]} />
            <meshStandardMaterial
              ref={capLeftMatRef}
              color="#6D675F"
              metalness={0.75}
              roughness={0.3}
              transparent
              opacity={1}
            />
          </mesh>
          <mesh position={[railLength / 2, 0, 0]} raycast={NOOP_RAYCAST}>
            <sphereGeometry args={[0.044, 12, 12]} />
            <meshStandardMaterial
              ref={capRightMatRef}
              color="#6D675F"
              metalness={0.75}
              roughness={0.3}
              transparent
              opacity={1}
            />
          </mesh>
        </group>

        {/* Virtualized Hanging 3D Cloth Garments */}
        {mountedIndices.map((idx) => {
          const item = items[idx];
          if (!item) return null;
          return (
            <HangingGarment3D
              key={item.id}
              product={item}
              index={idx}
              total={items.length}
              selectedId={selectedId}
              isDropping={isDropping}
              canvasRectRef={canvasRectRef}
              scrollStateRef={scrollStateRef}
              hangerGeos={hangerGeos}
              onSelect={(id) => onSelect(id === selectedId ? null : id)}
              onHeroScreenPosition={onHeroScreenPosition}
            />
          );
        })}
      </group>
    </>
  );
}

export const TheRail3DStage = forwardRef<RailStageHandle, TheRail3DStageProps>(
  function TheRail3DStage(
    {
      items = FALLBACK_RAIL_ITEMS,
      selectedId,
      isDropping,
      stageRef,
      onSelect,
      onHeroScreenPosition,
      onScrollInfoChange,
      onScrubProgressFrame,
    },
    ref
  ) {
    const containerRef = useRef<HTMLDivElement | null>(null);
    const canvasRectRef = useRef({ left: 0, top: 0, width: 1200 });
    const [inView, setInView] = useState(true);
    const [canScrollCursor, setCanScrollCursor] = useState(false);

    const scrollStateRef = useRef<SharedScrollState>({
      scrollX: 0,
      targetScrollX: 0,
      velocityX: 0,
      maxScrollX: 0,
      viewportWidth: 10,
      visibleCount: 7,
      isDragging: false,
      suppressClickUntil: 0,
      initializedForCount: -1,
      lastEmittedStart: -1,
      lastEmittedEnd: -1,
      lastEmittedCanScroll: false,
    });

    const resolvedRef = stageRef ?? ref;

    useImperativeHandle(
      resolvedRef,
      () => ({
        stepBy(itemDelta: number) {
          const s = scrollStateRef.current;
          if (s.maxScrollX <= 0.05) return;
          const next = s.targetScrollX + itemDelta * GARMENT_SPACING;
          s.targetScrollX = Math.max(-s.maxScrollX, Math.min(s.maxScrollX, next));
        },
        scrollToProgress(progress: number) {
          const s = scrollStateRef.current;
          if (s.maxScrollX <= 0.05) return;
          const clamped = Math.max(0, Math.min(1, progress));
          s.targetScrollX = -s.maxScrollX + clamped * 2 * s.maxScrollX;
        },
        scrollToIndex(index: number) {
          const s = scrollStateRef.current;
          if (s.maxScrollX <= 0.05 || items.length === 0) return;
          const baseX = (index - (items.length - 1) / 2) * GARMENT_SPACING;
          s.targetScrollX = Math.max(-s.maxScrollX, Math.min(s.maxScrollX, baseX));
        },
      }),
      [items.length]
    );

    const handleScrollInfo = useMemo(
      () => (info: RailScrollInfo) => {
        setCanScrollCursor(info.canScroll);
        onScrollInfoChange?.(info);
      },
      [onScrollInfoChange]
    );

    // Viewport rect cache + IntersectionObserver for GPU pausing offscreen
    useEffect(() => {
      const el = containerRef.current;
      if (!el) return;

      const updateRect = () => {
        const r = el.getBoundingClientRect();
        canvasRectRef.current = { left: r.left, top: r.top, width: Math.max(r.width, 320) };
      };

      updateRect();
      window.addEventListener('resize', updateRect);
      window.addEventListener('scroll', updateRect, { passive: true });

      const observer = new IntersectionObserver(
        ([entry]) => setInView(entry.isIntersecting),
        { rootMargin: '150px' }
      );
      observer.observe(el);

      return () => {
        window.removeEventListener('resize', updateRect);
        window.removeEventListener('scroll', updateRect);
        observer.disconnect();
      };
    }, [selectedId]);

    // Dual-Mode Input: Pointer Drag (mouse + touch) & Horizontal Trackpad / Shift+Wheel
    useEffect(() => {
      const el = containerRef.current;
      if (!el) return;

      let pointerDown = false;
      let activePointerId = -1;
      let startX = 0;
      let startY = 0;
      let lastX = 0;
      let lastTime = 0;
      let dragVelWorld = 0;
      let didDrag = false;

      const onPointerDown = (e: PointerEvent) => {
        if (selectedId) return;
        if (e.pointerType === 'mouse' && e.button !== 0) return;
        const s = scrollStateRef.current;
        if (s.maxScrollX <= 0.05) return;

        pointerDown = true;
        activePointerId = e.pointerId;
        startX = e.clientX;
        startY = e.clientY;
        lastX = e.clientX;
        lastTime = performance.now();
        dragVelWorld = 0;
        didDrag = false;
      };

      const onPointerMove = (e: PointerEvent) => {
        if (!pointerDown || e.pointerId !== activePointerId) return;
        const s = scrollStateRef.current;
        if (s.maxScrollX <= 0.05 || selectedId) return;

        const totalDx = e.clientX - startX;
        const totalDy = e.clientY - startY;

        if (!didDrag) {
          if (Math.abs(totalDx) >= 6 && Math.abs(totalDx) > Math.abs(totalDy) * 0.85) {
            didDrag = true;
            s.isDragging = true;
            s.suppressClickUntil = performance.now() + 260;
            try {
              el.setPointerCapture(e.pointerId);
            } catch {
              // Ignore capture failure on synthetic events
            }
          } else if (Math.abs(totalDy) > 12 && Math.abs(totalDy) > Math.abs(totalDx) * 1.4) {
            // Vertical scroll intent on touch — release cleanly to page scroll
            pointerDown = false;
            return;
          } else {
            return;
          }
        }

        const now = performance.now();
        const dtSec = Math.max((now - lastTime) / 1000, 0.008);
        const dxPx = e.clientX - lastX;
        lastX = e.clientX;
        lastTime = now;

        const worldPerPx = s.viewportWidth / canvasRectRef.current.width;
        const deltaWorld = -dxPx * worldPerPx * 1.08;

        // Soft rubber-band resistance beyond rail end-caps
        let nextTarget = s.targetScrollX + deltaWorld;
        if (nextTarget < -s.maxScrollX) {
          nextTarget = -s.maxScrollX + (nextTarget + s.maxScrollX) * 0.35;
        } else if (nextTarget > s.maxScrollX) {
          nextTarget = s.maxScrollX + (nextTarget - s.maxScrollX) * 0.35;
        }

        s.targetScrollX = nextTarget;
        dragVelWorld = deltaWorld / dtSec;
        s.suppressClickUntil = now + 260;
      };

      const endPointer = (e: PointerEvent) => {
        if (!pointerDown || e.pointerId !== activePointerId) return;
        const s = scrollStateRef.current;
        pointerDown = false;

        if (didDrag) {
          s.isDragging = false;
          s.suppressClickUntil = performance.now() + 220;
          // Inertia glide on release, clamped softly back inside rail bounds
          const projected = s.targetScrollX + Math.max(-7, Math.min(7, dragVelWorld * 0.16));
          s.targetScrollX = Math.max(-s.maxScrollX, Math.min(s.maxScrollX, projected));
          try {
            if (el.hasPointerCapture(e.pointerId)) el.releasePointerCapture(e.pointerId);
          } catch {
            // Ignore
          }
        }
        didDrag = false;
        activePointerId = -1;
      };

      const onWheel = (e: WheelEvent) => {
        if (selectedId) return;
        const s = scrollStateRef.current;
        if (s.maxScrollX <= 0.05) return;

        const isHorizontalIntent =
          Math.abs(e.deltaX) > Math.abs(e.deltaY) * 1.1 ||
          (e.shiftKey && Math.abs(e.deltaY) > 0);

        if (!isHorizontalIntent) return;

        e.preventDefault();
        const deltaPx = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
        const worldPerPx = s.viewportWidth / canvasRectRef.current.width;
        const next = s.targetScrollX + deltaPx * worldPerPx * 0.9;
        s.targetScrollX = Math.max(-s.maxScrollX, Math.min(s.maxScrollX, next));
      };

      el.addEventListener('pointerdown', onPointerDown);
      window.addEventListener('pointermove', onPointerMove, { passive: true });
      window.addEventListener('pointerup', endPointer);
      window.addEventListener('pointercancel', endPointer);
      el.addEventListener('wheel', onWheel, { passive: false });

      return () => {
        el.removeEventListener('pointerdown', onPointerDown);
        window.removeEventListener('pointermove', onPointerMove);
        window.removeEventListener('pointerup', endPointer);
        window.removeEventListener('pointercancel', endPointer);
        el.removeEventListener('wheel', onWheel);
      };
    }, [selectedId]);

    const cursorMode = selectedId ? 'FOCUS' : canScrollCursor ? 'DRAG' : 'VIEW';

    return (
      <div
        ref={containerRef}
        data-cursor={cursorMode}
        className={`relative w-full h-[460px] sm:h-[520px] lg:h-[590px] select-none touch-pan-y ${
          selectedId ? 'cursor-pointer' : canScrollCursor ? 'cursor-grab active:cursor-grabbing' : 'cursor-pointer'
        }`}
      >
        <Canvas
          frameloop={inView ? 'always' : 'demand'}
          dpr={[1, 1.5]}
          camera={{ position: [0, 0.22, 6.95], fov: 35 }}
          gl={{ alpha: true, antialias: true, powerPreference: 'high-performance' }}
          style={{ background: 'transparent' }}
        >
          <RailScene
            items={items}
            selectedId={selectedId}
            isDropping={isDropping}
            canvasRectRef={canvasRectRef}
            scrollStateRef={scrollStateRef}
            onSelect={onSelect}
            onHeroScreenPosition={onHeroScreenPosition}
            onScrollInfoChange={handleScrollInfo}
            onScrubProgressFrame={onScrubProgressFrame}
          />
        </Canvas>
      </div>
    );
  }
);
