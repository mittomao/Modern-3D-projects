'use client';

import { Component, Suspense, useEffect, useMemo, useRef, type ReactNode } from 'react';
import { Canvas, useFrame, useLoader } from '@react-three/fiber';
import * as THREE from 'three';
import { BRAND_NAME } from '../data/mockData';

export interface InBagDropItem {
  id: string;
  image: string;
}

interface VelaBag3DProps {
  bounceKey: number;
  bagCount: number;
  isIncoming: boolean;
  droppingItems: InBagDropItem[];
  onGarmentLanded: (id: string) => void;
}

class WebGLErrorBoundary extends Component<
  { fallback: ReactNode; children: ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

function createFrontLabelTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 640;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.fillStyle = '#FAF9F6';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Subtle folded top turnover lip
    ctx.fillStyle = '#F0EDE7';
    ctx.fillRect(0, 0, canvas.width, 46);
    ctx.fillStyle = '#E4DFD6';
    ctx.fillRect(0, 46, canvas.width, 2);

    // Subtle side paper border shading
    const leftGrad = ctx.createLinearGradient(0, 0, 22, 0);
    leftGrad.addColorStop(0, 'rgba(24,24,24,0.06)');
    leftGrad.addColorStop(1, 'rgba(24,24,24,0)');
    ctx.fillStyle = leftGrad;
    ctx.fillRect(0, 0, 22, canvas.height);

    // Printed VELA wordmark
    ctx.fillStyle = '#181818';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '600 44px Inter, -apple-system, sans-serif';
    const spacedBrand = BRAND_NAME.split('').join(' ');
    ctx.fillText(spacedBrand, canvas.width / 2, canvas.height * 0.54);

    // Subtle atelier subtitle
    ctx.fillStyle = '#8C8275';
    ctx.font = '400 13px Inter, -apple-system, sans-serif';
    ctx.fillText('M I L A N  ·  A T E L I E R', canvas.width / 2, canvas.height * 0.62);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

/**
 * 3D Garment Plane that physically drops BETWEEN the front wall (z = +0.33)
 * and back wall (z = -0.33) of the VELA paper bag using true WebGL depthTest.
 */
function DroppingGarmentMesh({
  item,
  onLanded,
}: {
  item: InBagDropItem;
  onLanded: (id: string) => void;
}) {
  const texture = useLoader(THREE.TextureLoader, item.image);
  const meshRef = useRef<THREE.Mesh>(null);
  const progressRef = useRef(0);
  const landedRef = useRef(false);

  const { w, h } = useMemo(() => {
    texture.colorSpace = THREE.SRGBColorSpace;
    const img = texture.image as HTMLImageElement | undefined;
    const aspect = img && img.height > 0 ? img.width / img.height : 0.65;
    const height = 1.24;
    const width = Math.max(0.62, Math.min(1.06, height * aspect));
    return { w: width, h: height };
  }, [texture]);

  useFrame((_state, delta) => {
    const dt = Math.min(delta, 0.05);
    if (!meshRef.current) return;

    // Gravity-accelerated descent into the open mouth (~0.34s total)
    progressRef.current = Math.min(1, progressRef.current + dt / 0.34);
    const t = progressRef.current;
    const eased = t * t * (1.25 - 0.25 * t);

    // Descends from above the rim (+1.72) straight down into the interior (-0.12)
    meshRef.current.position.y = 1.72 - eased * 1.84;
    // Gently tucks/pinches horizontally as it enters the bag mouth
    const tuckX = 1 - eased * 0.18;
    const tuckY = 1 - eased * 0.08;
    meshRef.current.scale.set(tuckX, tuckY, 1);
    meshRef.current.rotation.z = (1 - eased) * 0.08;

    // Trigger landing impact right as the garment clears inside the mouth
    if (t >= 0.88 && !landedRef.current) {
      landedRef.current = true;
      onLanded(item.id);
    }
  });

  return (
    <mesh ref={meshRef} position={[0, 1.72, 0]} renderOrder={1}>
      <planeGeometry args={[w, h]} />
      <meshBasicMaterial
        map={texture}
        transparent
        alphaTest={0.05}
        side={THREE.DoubleSide}
      />
    </mesh>
  );
}

/**
 * Folded Luxury Cream Tissue Paper peeking gently from inside the bag mouth
 * once items are placed inside, puffing softly on each bounce.
 */
function TissuePaperPeek({ bagCount, bounceKey }: { bagCount: number; bounceKey: number }) {
  const groupRef = useRef<THREE.Group>(null);
  const puffRef = useRef(0);

  useEffect(() => {
    if (bounceKey > 0) {
      puffRef.current = 0.22;
    }
  }, [bounceKey]);

  const { leftGeo, rightGeo } = useMemo(() => {
    const makeSheet = (tilt: number) => {
      const geo = new THREE.PlaneGeometry(0.84, 0.62, 6, 4);
      const pos = geo.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        const x = pos.getX(i);
        const y = pos.getY(i);
        const wave = Math.sin(x * 4.5 + tilt) * 0.045 + Math.cos(y * 3.8) * 0.03;
        pos.setZ(i, wave);
      }
      geo.computeVertexNormals();
      return geo;
    };
    return { leftGeo: makeSheet(0.5), rightGeo: makeSheet(2.4) };
  }, []);

  useEffect(() => {
    return () => {
      leftGeo.dispose();
      rightGeo.dispose();
    };
  }, [leftGeo, rightGeo]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    if (!groupRef.current) return;

    puffRef.current *= Math.pow(0.06, dt);
    const hasItems = bagCount > 0;
    const targetY = hasItems ? 0.84 + puffRef.current : 0.42;
    const targetScale = hasItems ? 1 : 0.6;

    const lerp = 1 - Math.exp(-7 * dt);
    groupRef.current.position.y += (targetY - groupRef.current.position.y) * lerp;
    const nextS = groupRef.current.scale.x + (targetScale - groupRef.current.scale.x) * lerp;
    groupRef.current.scale.setScalar(nextS);
    groupRef.current.rotation.z = Math.sin(state.clock.elapsedTime * 2.2) * 0.02;
  });

  return (
    <group ref={groupRef} position={[0, 0.42, 0]}>
      <mesh geometry={leftGeo} position={[-0.24, 0, -0.09]} rotation={[0.14, 0.16, 0.24]}>
        <meshStandardMaterial color="#F8F5EE" roughness={0.95} side={THREE.DoubleSide} />
      </mesh>
      <mesh geometry={rightGeo} position={[0.24, 0.03, 0.06]} rotation={[-0.12, -0.18, -0.22]}>
        <meshStandardMaterial color="#F1ECE1" roughness={0.95} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}

function PaperBagMesh({
  bounceKey,
  bagCount,
  isIncoming,
  droppingItems,
  onGarmentLanded,
}: VelaBag3DProps) {
  const groupRef = useRef<THREE.Group>(null);

  const phys = useRef({
    y: 0,
    vy: 0,
    scaleY: 1,
    vScaleY: 0,
    rotZ: 0,
    vRotZ: 0,
    anticipationX: 0.09,
    anticipationY: -0.32,
  });

  useEffect(() => {
    if (bounceKey > 0) {
      // Weighted catch impact impulse
      phys.current.vy = -3.8;
      phys.current.vScaleY = -1.9;
      phys.current.vRotZ = (bounceKey % 2 === 0 ? 1 : -1) * 0.85;
    }
  }, [bounceKey]);

  const frontTexture = useMemo(() => createFrontLabelTexture(), []);

  useEffect(() => {
    return () => {
      frontTexture.dispose();
    };
  }, [frontTexture]);

  const { frontHandleGeo, backHandleGeo } = useMemo(() => {
    const makeHandle = (zOffset: number) => {
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.36, 0.72, zOffset),
        new THREE.Vector3(-0.31, 1.24, zOffset + (zOffset > 0 ? 0.04 : -0.04)),
        new THREE.Vector3(0, 1.44, zOffset + (zOffset > 0 ? 0.06 : -0.06)),
        new THREE.Vector3(0.31, 1.24, zOffset + (zOffset > 0 ? 0.04 : -0.04)),
        new THREE.Vector3(0.36, 0.72, zOffset),
      ]);
      return new THREE.TubeGeometry(curve, 24, 0.024, 10, false);
    };
    return {
      frontHandleGeo: makeHandle(0.32),
      backHandleGeo: makeHandle(-0.32),
    };
  }, []);

  useEffect(() => {
    return () => {
      frontHandleGeo.dispose();
      backHandleGeo.dispose();
    };
  }, [frontHandleGeo, backHandleGeo]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const p = phys.current;

    const stiffness = 170;
    const damping = 11.5;

    const ay = -stiffness * p.y - damping * p.vy;
    p.vy += ay * dt;
    p.y += p.vy * dt;

    const aScale = -205 * (p.scaleY - 1) - 13.5 * p.vScaleY;
    p.vScaleY += aScale * dt;
    p.scaleY += p.vScaleY * dt;

    const aRot = -155 * p.rotZ - 10.5 * p.vRotZ;
    p.vRotZ += aRot * dt;
    p.rotZ += p.vRotZ * dt;

    // Anticipation tilt: bag gently tilts its open mouth forward to welcome incoming garments
    const targetRotX = isIncoming || droppingItems.length > 0 ? 0.22 : 0.09;
    const targetRotY = isIncoming || droppingItems.length > 0 ? -0.22 : -0.34;
    const lerp = 1 - Math.exp(-6.5 * dt);
    p.anticipationX += (targetRotX - p.anticipationX) * lerp;
    p.anticipationY += (targetRotY - p.anticipationY) * lerp;

    if (groupRef.current) {
      const t = state.clock.elapsedTime;
      groupRef.current.position.y = -0.52 + p.y;
      groupRef.current.scale.set(
        1 + (1 - p.scaleY) * 0.48,
        p.scaleY,
        1 + (1 - p.scaleY) * 0.36
      );
      groupRef.current.rotation.y = p.anticipationY + Math.sin(t * 1.35) * 0.045;
      groupRef.current.rotation.z = p.rotZ;
      groupRef.current.rotation.x = p.anticipationX;
    }
  });

  const bagW = 1.56;
  const bagH = 1.88;
  const bagD = 0.66;
  const wallT = 0.025;

  return (
    <group ref={groupRef} position={[0, -0.52, 0]}>
      {/* Front Wall with VELA Wordmark (z = +0.33 — occludes garment once it drops inside!) */}
      <mesh position={[0, 0, bagD / 2]}>
        <boxGeometry args={[bagW, bagH, wallT]} />
        <meshStandardMaterial map={frontTexture} roughness={0.86} metalness={0.02} />
      </mesh>

      {/* Back Wall (z = -0.33 — sits behind the dropping garment!) */}
      <mesh position={[0, 0, -bagD / 2]}>
        <boxGeometry args={[bagW, bagH, wallT]} />
        <meshStandardMaterial color="#EFECE5" roughness={0.9} metalness={0.01} />
      </mesh>

      {/* Interior Liner Back for Open-Mouth Depth */}
      <mesh position={[0, 0.02, -bagD / 2 + 0.02]}>
        <planeGeometry args={[bagW - 0.04, bagH - 0.06]} />
        <meshStandardMaterial color="#C8C2B7" roughness={0.95} />
      </mesh>

      {/* Left Gusset Wall */}
      <mesh position={[-bagW / 2, 0, 0]}>
        <boxGeometry args={[wallT, bagH, bagD]} />
        <meshStandardMaterial color="#E5E0D7" roughness={0.9} />
      </mesh>

      {/* Right Gusset Wall */}
      <mesh position={[bagW / 2, 0, 0]}>
        <boxGeometry args={[wallT, bagH, bagD]} />
        <meshStandardMaterial color="#E2DDD3" roughness={0.9} />
      </mesh>

      {/* Gusset Vertical Fold Crease */}
      <mesh position={[bagW / 2 + 0.014, 0, 0]}>
        <boxGeometry args={[0.006, bagH - 0.04, 0.014]} />
        <meshStandardMaterial color="#CCC6BA" roughness={0.95} />
      </mesh>

      {/* Bottom Base */}
      <mesh position={[0, -bagH / 2, 0]}>
        <boxGeometry args={[bagW, wallT, bagD]} />
        <meshStandardMaterial color="#DED9CE" roughness={0.92} />
      </mesh>

      {/* Luxury Tissue Paper Peeking From Inside Bag */}
      <TissuePaperPeek bagCount={bagCount} bounceKey={bounceKey} />

      {/* 3D Garments Physically Dropping INSIDE Between Front & Back Bag Walls */}
      <Suspense fallback={null}>
        {droppingItems.map((item) => (
          <DroppingGarmentMesh key={item.id} item={item} onLanded={onGarmentLanded} />
        ))}
      </Suspense>

      {/* Front Woven Cord Handle */}
      <mesh geometry={frontHandleGeo}>
        <meshStandardMaterial color="#181818" roughness={0.78} metalness={0.05} />
      </mesh>

      {/* Rear Woven Cord Handle */}
      <mesh geometry={backHandleGeo}>
        <meshStandardMaterial color="#35322E" roughness={0.82} metalness={0.05} />
      </mesh>

      {/* Matte Eyelets on Front Face */}
      <mesh position={[-0.36, 0.72, bagD / 2 + 0.015]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.032, 0.032, 0.01, 14]} />
        <meshStandardMaterial color="#24221F" roughness={0.4} metalness={0.5} />
      </mesh>
      <mesh position={[0.36, 0.72, bagD / 2 + 0.015]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.032, 0.032, 0.01, 14]} />
        <meshStandardMaterial color="#24221F" roughness={0.4} metalness={0.5} />
      </mesh>
    </group>
  );
}

function FallbackBagSVG() {
  return (
    <svg
      width="210"
      height="236"
      viewBox="0 0 196 220"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="drop-shadow-[0_18px_28px_rgba(24,24,24,0.14)]"
    >
      <path d="M148 64L174 64L170 196L144 208L148 64Z" fill="#E4E0D7" stroke="#CEC8BC" />
      <path d="M18 64H148L144 208H14L18 64Z" fill="#FAF9F6" stroke="#D5CFC5" />
      <path
        d="M56 80C56 36 67 20 83 20C99 20 110 36 110 80"
        stroke="#181818"
        strokeWidth="2.6"
        strokeLinecap="round"
      />
      <text
        x="81"
        y="144"
        textAnchor="middle"
        fill="#181818"
        fontFamily="Inter, sans-serif"
        fontSize="16"
        fontWeight="600"
        letterSpacing="4.5"
      >
        {BRAND_NAME}
      </text>
    </svg>
  );
}

export function VelaBag3D({
  bounceKey,
  bagCount,
  isIncoming,
  droppingItems,
  onGarmentLanded,
}: VelaBag3DProps) {
  return (
    <div className="w-[260px] h-[310px] pointer-events-none select-none">
      <WebGLErrorBoundary fallback={<FallbackBagSVG />}>
        <Canvas
          dpr={[1, 2]}
          camera={{ position: [0, 0.45, 5.1], fov: 36 }}
          gl={{ alpha: true, antialias: true, powerPreference: 'high-performance' }}
          style={{ background: 'transparent' }}
        >
          <ambientLight intensity={1.15} color="#FFFDF8" />
          <directionalLight position={[3.5, 5, 4.5]} intensity={1.35} color="#FFFFFF" />
          <directionalLight position={[-4, 2, -2]} intensity={0.45} color="#EFECE3" />
          <PaperBagMesh
            bounceKey={bounceKey}
            bagCount={bagCount}
            isIncoming={isIncoming}
            droppingItems={droppingItems}
            onGarmentLanded={onGarmentLanded}
          />
        </Canvas>
      </WebGLErrorBoundary>
    </div>
  );
}
