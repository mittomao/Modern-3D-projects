'use client';

import { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { ContactShadows, Environment, Lightformer, useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import { createClothMaterial } from '@/shaders/clothShader';
import {
  acquireTexture,
  getCachedTextureSync,
  releaseTexture,
} from '@/lib/textureCache';
import {
  createAnatomicalMannequinGeos,
  type MannequinGender,
} from '@/lib/mannequinGeometry';
import {
  createBonaveriMaterial,
  createCurvedClothGeometry,
  createMannequinMaterials,
  MANNEQUIN_HAIR_TEXTURE_PATHS,
  MANNEQUIN_MODEL_PATHS,
} from '@/lib/mannequinModelLoader';
import {
  getSlotTransform,
  type ResolvedOutfitLayer,
} from '@/lib/mannequinLayout';

export type { MannequinGender };

export interface AtelierMannequin3DProps {
  layers: ResolvedOutfitLayer[];
  gender?: MannequinGender;
  highlightedProductId?: string | null;
  compact?: boolean;
  className?: string;
}

const NOOP_RAYCAST = () => null;

/**
 * High-Detail Sculpted Anatomical Boutique Mannequin loaded from baked CC0 MakeHuman GLB
 * with Bonaveri Matte Warm Alabaster PBR material & low-profile gallery plinth.
 */
function GlbMannequinMesh({ gender }: { gender: MannequinGender }) {
  const { scene } = useGLTF(MANNEQUIN_MODEL_PATHS[gender]);

  const mats = useMemo(() => createMannequinMaterials(), []);

  // Load alpha-cutout hair-strand texture with glTF flipY=false so every strand renders feathery & natural
  useEffect(() => {
    let active = true;
    const loader = new THREE.TextureLoader();
    let loadedTex: THREE.Texture | null = null;

    loader.load(MANNEQUIN_HAIR_TEXTURE_PATHS[gender], (tex) => {
      if (!active) {
        tex.dispose();
        return;
      }
      tex.flipY = false;
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = 4;
      tex.needsUpdate = true;
      loadedTex = tex;
      mats.hair.map = tex;
      mats.hair.color.set('#D8CFC8');
      mats.hair.needsUpdate = true;
    });

    return () => {
      active = false;
      mats.hair.map = null;
      loadedTex?.dispose();
    };
  }, [gender, mats]);
  const plinthGeo = useMemo(() => new THREE.CylinderGeometry(0.46, 0.48, 0.04, 48), []);
  const plinthRingGeo = useMemo(() => {
    const g = new THREE.TorusGeometry(0.46, 0.005, 10, 48);
    g.rotateX(Math.PI / 2);
    return g;
  }, []);

  const clonedScene = useMemo(() => {
    const clone = scene.clone(true);
    clone.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        const mesh = child as THREE.Mesh;
        const lowerName = mesh.name.toLowerCase();
        if (lowerName.includes('hair')) {
          mesh.material = mats.hair;
        } else if (lowerName.includes('shoe') || lowerName.includes('boot')) {
          mesh.material = mats.shoes;
        } else {
          mesh.material = mats.body;
        }
        mesh.raycast = NOOP_RAYCAST;
      }
    });
    return clone;
  }, [scene, mats]);

  useEffect(() => {
    return () => {
      mats.dispose();
      plinthGeo.dispose();
      plinthRingGeo.dispose();
    };
  }, [mats, plinthGeo, plinthRingGeo]);

  return (
    <group>
      <primitive object={clonedScene} />

      {/* Low-Profile Matte Travertine Gallery Plinth beneath the feet */}
      <mesh geometry={plinthGeo} position={[0, -1.572, 0.04]} raycast={NOOP_RAYCAST}>
        <meshStandardMaterial color="#DCD6CC" roughness={0.86} metalness={0.03} />
      </mesh>
      <mesh geometry={plinthRingGeo} position={[0, -1.552, 0.04]} raycast={NOOP_RAYCAST}>
        <meshStandardMaterial color="#9E9486" roughness={0.42} metalness={0.45} />
      </mesh>
    </group>
  );
}

/** Lightweight procedural fallback shown only during the ~100ms initial GLB stream */
function ProceduralFallbackMesh({ gender }: { gender: MannequinGender }) {
  const geos = useMemo(() => createAnatomicalMannequinGeos(gender), [gender]);
  const mat = useMemo(() => createBonaveriMaterial(), []);

  useEffect(() => {
    return () => {
      geos.dispose();
      mat.dispose();
    };
  }, [geos, mat]);

  return (
    <group>
      <mesh geometry={geos.headAndNeck} material={mat} raycast={NOOP_RAYCAST} />
      <mesh geometry={geos.torso} material={mat} raycast={NOOP_RAYCAST} />
      <mesh geometry={geos.leftArm} material={mat} raycast={NOOP_RAYCAST} />
      <mesh geometry={geos.rightArm} material={mat} raycast={NOOP_RAYCAST} />
      <mesh geometry={geos.leftLeg} material={mat} raycast={NOOP_RAYCAST} />
      <mesh geometry={geos.rightLeg} material={mat} raycast={NOOP_RAYCAST} />
      <mesh geometry={geos.leftFoot} material={mat} raycast={NOOP_RAYCAST} />
      <mesh geometry={geos.rightFoot} material={mat} raycast={NOOP_RAYCAST} />
    </group>
  );
}

interface MannequinGarmentLayerProps {
  layer: ResolvedOutfitLayer;
  gender: MannequinGender;
  highlightedProductId?: string | null;
  rigVelocityRef: React.MutableRefObject<number>;
}

function MannequinGarmentLayer({
  layer,
  gender,
  highlightedProductId,
  rigVelocityRef,
}: MannequinGarmentLayerProps) {
  const { product, slot, isPreview } = layer;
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
        // Ignore cancelled loads
      });
    return () => {
      active = false;
      releaseTexture(product.image);
    };
  }, [product.image]);

  const transform = useMemo(
    () => getSlotTransform(product, slot, gender),
    [product, slot, gender]
  );

  const { planeW, planeH } = useMemo(() => {
    const img = texture?.image as HTMLImageElement | undefined;
    const aspect = img && img.height > 0 ? img.width / img.height : 0.56;
    const h = transform.targetH;
    const w = Math.max(transform.minW, Math.min(transform.maxW, h * aspect));
    return { planeW: w, planeH: h };
  }, [texture, transform]);

  // Curved Cloth Wrap Geometry hugs the 3D mannequin's torso & shoulders organically
  const clothGeo = useMemo(
    () => createCurvedClothGeometry(planeW, planeH, transform.curveDepth, 18, 24),
    [planeW, planeH, transform.curveDepth]
  );
  const clothMat = useMemo(
    () => (texture ? createClothMaterial(texture, 0.0) : null),
    [texture]
  );

  useEffect(() => {
    return () => {
      clothGeo.dispose();
      clothMat?.dispose();
    };
  }, [clothGeo, clothMat]);

  const groupRef = useRef<THREE.Group>(null);
  const animRef = useRef({
    fade: 0,
    scale: 0.94,
    zOffset: 0,
    hover: 0,
  });

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.045);
    const group = groupRef.current;
    if (!group || !clothMat) return;

    const a = animRef.current;
    const lerp = 1 - Math.exp(-8.5 * dt);

    const hasHighlight = Boolean(highlightedProductId);
    const isHighlighted = highlightedProductId === product.id;

    a.fade = Math.min(1, a.fade + dt * 4.5);
    const targetScale = isHighlighted ? 1.03 : 1.0;
    const targetZOffset = isHighlighted ? 0.04 : 0;
    const targetHover = isHighlighted ? 0.85 : isPreview ? 0.45 : 0.12;
    const targetOpacity = (isPreview ? 0.92 : 1.0) * a.fade;
    const targetDim = hasHighlight && !isHighlighted ? 0.38 : 0;

    a.scale += (targetScale - a.scale) * lerp;
    a.zOffset += (targetZOffset - a.zOffset) * lerp;
    a.hover += (targetHover - a.hover) * (1 - Math.exp(-6.5 * dt));

    group.position.set(transform.x, transform.topY, transform.z + a.zOffset);
    group.scale.setScalar(a.scale);
    group.rotation.z = transform.rotZ ?? 0;

    clothMat.uniforms.uTime.value = state.clock.elapsedTime;
    clothMat.uniforms.uHover.value = a.hover;
    clothMat.uniforms.uVelocity.value = Math.max(
      -0.85,
      Math.min(0.85, rigVelocityRef.current * 0.45)
    );
    clothMat.uniforms.uOpacity.value += (targetOpacity - clothMat.uniforms.uOpacity.value) * lerp;
    clothMat.uniforms.uDim.value += (targetDim - clothMat.uniforms.uDim.value) * lerp;
  });

  if (!clothMat) return null;

  return (
    <group ref={groupRef} position={[transform.x, transform.topY, transform.z]}>
      <mesh
        position={[0, -planeH / 2, 0]}
        geometry={clothGeo}
        material={clothMat}
        raycast={NOOP_RAYCAST}
      />
    </group>
  );
}

function MannequinRig({
  layers,
  gender,
  highlightedProductId,
  dragRotRef,
}: {
  layers: ResolvedOutfitLayer[];
  gender: MannequinGender;
  highlightedProductId?: string | null;
  dragRotRef: React.MutableRefObject<{ isDragging: boolean; targetRotY: number }>;
}) {
  const rigRef = useRef<THREE.Group>(null);
  const prevRotRef = useRef(0);
  const rigVelocityRef = useRef(0);

  useFrame((_state, delta) => {
    const dt = Math.min(delta, 0.045);
    const rig = rigRef.current;
    if (!rig) return;

    const drag = dragRotRef.current;
    // Stay dead-center front-facing (rotY = 0) at rest so garments align 100% symmetrically;
    // only tilt smoothly within ±14° (±0.24 rad) when the user actively drags the mannequin.
    const targetRotY = drag.isDragging
      ? drag.targetRotY
      : Math.max(-0.24, Math.min(0.24, drag.targetRotY));

    if (!drag.isDragging) {
      drag.targetRotY *= Math.exp(-5.0 * dt);
      if (Math.abs(drag.targetRotY) < 0.0008) drag.targetRotY = 0;
    }

    const rate = drag.isDragging ? 14 : 7.5;
    rig.rotation.y += (targetRotY - rig.rotation.y) * (1 - Math.exp(-rate * dt));
    rigVelocityRef.current = (rig.rotation.y - prevRotRef.current) / Math.max(dt, 0.008);
    prevRotRef.current = rig.rotation.y;
  });

  return (
    <>
      {/* Studio Softbox IBL baked once (frames={1}) for museum-grade Bonaveri plaster shading */}
      <Environment resolution={256} frames={1}>
        <Lightformer
          form="rect"
          intensity={1.75}
          position={[0, 4.5, 2.5]}
          rotation={[Math.PI / 3, 0, 0]}
          scale={[6, 4, 1]}
          color="#FFFDF9"
        />
        <Lightformer
          form="rect"
          intensity={1.15}
          position={[-4, 1.5, 2.5]}
          rotation={[0, Math.PI / 3, 0]}
          scale={[3.5, 5, 1]}
          color="#F5EDE0"
        />
        <Lightformer
          form="rect"
          intensity={0.95}
          position={[4, 1.5, 2.5]}
          rotation={[0, -Math.PI / 3, 0]}
          scale={[3.5, 5, 1]}
          color="#F7F1E8"
        />
        <Lightformer
          form="ring"
          intensity={1.35}
          position={[0, 2, -4]}
          scale={4.5}
          color="#F7EFE2"
        />
      </Environment>

      <ambientLight intensity={0.45} color="#FFFDF8" />
      <directionalLight position={[2.8, 5, 4.2]} intensity={0.85} color="#FFFFFF" />

      {/* Pivot centered at front torso plane (z = +0.14) to eliminate sideways parallax drift when dragged */}
      <group ref={rigRef} position={[0, 0.06, 0.14]}>
        <group position={[0, 0, -0.14]}>
          <Suspense fallback={<ProceduralFallbackMesh gender={gender} />}>
            <GlbMannequinMesh gender={gender} />
          </Suspense>
          {layers.map((layer) => (
            <MannequinGarmentLayer
              key={`${layer.slot}-${layer.product.id}`}
              layer={layer}
              gender={gender}
              highlightedProductId={highlightedProductId}
              rigVelocityRef={rigVelocityRef}
            />
          ))}
        </group>
      </group>

      {/* Soft Studio Contact Shadow grounded beneath the plinth */}
      <ContactShadows
        position={[0, -1.535, 0.04]}
        opacity={0.34}
        scale={3.0}
        blur={2.4}
        far={2.2}
        frames={1}
        resolution={256}
        color="#181818"
      />
    </>
  );
}

export function AtelierMannequin3D({
  layers,
  gender = 'female',
  highlightedProductId = null,
  compact = false,
  className = '',
}: AtelierMannequin3DProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [inView, setInView] = useState(true);
  const dragRotRef = useRef({ isDragging: false, targetRotY: 0 });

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
    let lastX = 0;

    const onDown = (e: PointerEvent) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      activePointerId = e.pointerId;
      lastX = e.clientX;
      dragRotRef.current.isDragging = true;
    };

    const onMove = (e: PointerEvent) => {
      if (activePointerId === -1 || e.pointerId !== activePointerId) return;
      const dx = e.clientX - lastX;
      lastX = e.clientX;
      const next = dragRotRef.current.targetRotY + dx * 0.0044;
      dragRotRef.current.targetRotY = Math.max(-0.24, Math.min(0.24, next));
    };

    const onUp = (e: PointerEvent) => {
      if (activePointerId === -1 || e.pointerId !== activePointerId) return;
      activePointerId = -1;
      dragRotRef.current.isDragging = false;
    };

    el.addEventListener('pointerdown', onDown);
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);

    return () => {
      el.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className={`relative w-full select-none cursor-grab active:cursor-grabbing touch-pan-y ${
        compact ? 'h-[310px]' : 'h-[395px] lg:h-[445px]'
      } ${className}`}
    >
      <Canvas
        frameloop={inView ? 'always' : 'demand'}
        dpr={[1, 1.5]}
        camera={{ position: [0, -0.02, compact ? 5.65 : 5.35], fov: 34 }}
        gl={{
          alpha: true,
          antialias: true,
          powerPreference: 'high-performance',
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.03,
        }}
        style={{ background: 'transparent' }}
      >
        <MannequinRig
          layers={layers}
          gender={gender}
          highlightedProductId={highlightedProductId}
          dragRotRef={dragRotRef}
        />
      </Canvas>
    </div>
  );
}

// Preload both Female & Male GLB mannequins for instant zero-flash toggling
useGLTF.preload(MANNEQUIN_MODEL_PATHS.female);
useGLTF.preload(MANNEQUIN_MODEL_PATHS.male);
