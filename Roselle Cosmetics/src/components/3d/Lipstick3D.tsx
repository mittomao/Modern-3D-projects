import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Environment, Lightformer } from '@react-three/drei';
import * as THREE from 'three';
import type { MotionValue } from 'framer-motion';
import type { LipShade } from '../../data/shades';

export interface Lipstick3DProps {
  shade: LipShade;
  isOpen?: boolean;
  /** Optional scroll-driven MotionValues (0..1) */
  capLiftMotion?: MotionValue<number>;
  bulletLiftMotion?: MotionValue<number>;
  spinMotion?: MotionValue<number>;
  tiltMotion?: MotionValue<number>;
  /** Static position/rotation/scale for 3D carousel */
  position?: [number, number, number];
  baseTiltZ?: number;
  targetScale?: number;
  floatSpeed?: number;
  floatOffset?: number;
  autoSpin?: boolean;
  capTiltSign?: 1 | -1;
  onClick?: () => void;
}

export function LipstickStudioLights() {
  return (
    <>
      <ambientLight intensity={1.1} color="#fff5f6" />
      <directionalLight position={[4, 6, 6]} intensity={2.2} color="#fff7e6" />
      <directionalLight position={[-5, 4, 4]} intensity={1.6} color="#ffdbe2" />
      <pointLight position={[0, 2, 5]} intensity={1.4} color="#ffffff" />
      <Environment resolution={256} frames={1}>
        {/* Top warm champagne studio softbox */}
        <Lightformer
          form="rect"
          intensity={3.5}
          color="#fff1d6"
          scale={[10, 3, 1]}
          position={[0, 5, 2]}
          rotation={[Math.PI / 2.5, 0, 0]}
        />
        {/* Left crisp key light strip */}
        <Lightformer
          form="rect"
          intensity={2.8}
          color="#ffffff"
          scale={[2.5, 10, 1]}
          position={[-5, 1, 3]}
          rotation={[0, Math.PI / 3, 0]}
        />
        {/* Right rose-gold rim light */}
        <Lightformer
          form="rect"
          intensity={2.4}
          color="#ffd1dc"
          scale={[3, 9, 1]}
          position={[5, 0, 2]}
          rotation={[0, -Math.PI / 3, 0]}
        />
        {/* Bottom warm bounce */}
        <Lightformer
          form="ring"
          intensity={1.5}
          color="#f5e2b8"
          scale={6}
          position={[0, -5, 1]}
          rotation={[-Math.PI / 2, 0, 0]}
        />
      </Environment>
    </>
  );
}

export function Lipstick3D({
  shade,
  isOpen = false,
  capLiftMotion,
  bulletLiftMotion,
  spinMotion,
  tiltMotion,
  position = [0, 0, 0],
  baseTiltZ = 0,
  targetScale = 1,
  floatSpeed = 1.4,
  floatOffset = 0,
  autoSpin = false,
  capTiltSign = 1,
  onClick,
}: Lipstick3DProps) {
  const rootRef = useRef<THREE.Group>(null);
  const capRef = useRef<THREE.Group>(null);
  const bulletRef = useRef<THREE.Group>(null);
  const bulletMatRef = useRef<THREE.MeshPhysicalMaterial>(null);
  const capMatRef = useRef<THREE.MeshPhysicalMaterial>(null);
  const baseMatRef = useRef<THREE.MeshPhysicalMaterial>(null);

  const targetColor = useMemo(() => new THREE.Color(shade.hex), [shade.hex]);
  const targetCaseColor = useMemo(() => new THREE.Color(shade.caseHex), [shade.caseHex]);

  // Smooth beveled LatheGeometry for Machined Gold Base
  const baseGeometry = useMemo(() => {
    const pts = [
      new THREE.Vector2(0, -1.78),
      new THREE.Vector2(0.31, -1.78),
      new THREE.Vector2(0.355, -1.73),
      new THREE.Vector2(0.36, -1.66),
      new THREE.Vector2(0.36, -0.52),
      new THREE.Vector2(0.34, -0.47),
      new THREE.Vector2(0.305, -0.47),
      new THREE.Vector2(0.305, -0.42),
    ];
    const geom = new THREE.LatheGeometry(pts, 48);
    geom.computeVertexNormals();
    return geom;
  }, []);

  // Smooth beveled LatheGeometry for Couture Lacquer Cap
  const capGeometry = useMemo(() => {
    const pts = [
      new THREE.Vector2(0.34, -0.88),
      new THREE.Vector2(0.365, -0.84),
      new THREE.Vector2(0.365, 0.72),
      new THREE.Vector2(0.355, 0.84),
      new THREE.Vector2(0.31, 0.9),
      new THREE.Vector2(0.16, 0.93),
      new THREE.Vector2(0, 0.935),
    ];
    const geom = new THREE.LatheGeometry(pts, 48);
    geom.computeVertexNormals();
    return geom;
  }, []);

  // Sculpted diagonal couture bullet geometry with subtle taper & vertex shading
  const bulletGeometry = useMemo(() => {
    const geom = new THREE.CylinderGeometry(0.225, 0.255, 1.15, 48, 20);
    const pos = geom.attributes.position;
    const colors = new Float32Array(pos.count * 3);

    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      const z = pos.getZ(i);
      if (y > 0.14) {
        const t = (y - 0.14) / 0.435;
        const sliceDrop = (x + 0.24) * 0.68 * t;
        const tipCurve = Math.sqrt(Math.max(0, 1 - z * z * 6.5)) * 0.065 * t;
        pos.setY(i, y - sliceDrop + tipCurve);
      }
      const v = THREE.MathUtils.clamp((y + 0.575) / 1.15, 0, 1);
      const shadeFactor = 0.72 + 0.28 * v;
      colors[i * 3] = shadeFactor;
      colors[i * 3 + 1] = shadeFactor;
      colors[i * 3 + 2] = shadeFactor;
    }

    geom.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geom.computeVertexNormals();
    return geom;
  }, []);

  const finishParams = useMemo(() => {
    if (shade.finish === 'Gloss') {
      return { roughness: 0.12, clearcoat: 1.0, clearcoatRoughness: 0.08 };
    }
    if (shade.finish === 'Satin') {
      return { roughness: 0.34, clearcoat: 0.48, clearcoatRoughness: 0.22 };
    }
    return { roughness: 0.72, clearcoat: 0.06, clearcoatRoughness: 0.65 };
  }, [shade.finish]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const elapsed = state.clock.elapsedTime;

    if (rootRef.current) {
      const floatY = Math.sin(elapsed * floatSpeed + floatOffset) * 0.09;
      rootRef.current.position.x = THREE.MathUtils.lerp(
        rootRef.current.position.x,
        position[0],
        dt * 7
      );
      rootRef.current.position.y = THREE.MathUtils.lerp(
        rootRef.current.position.y,
        position[1] + floatY,
        dt * 7
      );
      rootRef.current.position.z = THREE.MathUtils.lerp(
        rootRef.current.position.z,
        position[2],
        dt * 7
      );

      const s = THREE.MathUtils.lerp(rootRef.current.scale.x, targetScale, dt * 7);
      rootRef.current.scale.setScalar(s);

      const desiredTilt = tiltMotion ? tiltMotion.get() : baseTiltZ;
      rootRef.current.rotation.z = THREE.MathUtils.lerp(
        rootRef.current.rotation.z,
        desiredTilt,
        dt * 7
      );

      if (spinMotion) {
        rootRef.current.rotation.y = THREE.MathUtils.lerp(
          rootRef.current.rotation.y,
          spinMotion.get(),
          dt * 8
        );
      } else if (autoSpin) {
        rootRef.current.rotation.y += dt * 0.55;
      } else {
        rootRef.current.rotation.y = THREE.MathUtils.lerp(
          rootRef.current.rotation.y,
          0.28,
          dt * 5
        );
      }
    }

    if (capRef.current) {
      const lift = capLiftMotion ? capLiftMotion.get() : isOpen ? 1 : 0;
      const targetCapY = 0.45 + lift * 1.32;
      const targetCapZRot = lift * -0.18 * capTiltSign;
      const targetCapX = lift * 0.14 * capTiltSign;

      capRef.current.position.y = THREE.MathUtils.lerp(
        capRef.current.position.y,
        targetCapY,
        dt * 7
      );
      capRef.current.position.x = THREE.MathUtils.lerp(
        capRef.current.position.x,
        targetCapX,
        dt * 7
      );
      capRef.current.rotation.z = THREE.MathUtils.lerp(
        capRef.current.rotation.z,
        targetCapZRot,
        dt * 7
      );
    }

    if (bulletRef.current) {
      const bLift = bulletLiftMotion ? bulletLiftMotion.get() : isOpen ? 0.92 : 0.05;
      // Keep bullet base seated inside the sleeker gold collar
      const targetBulletY = -0.45 + bLift * 0.48;
      bulletRef.current.position.y = THREE.MathUtils.lerp(
        bulletRef.current.position.y,
        targetBulletY,
        dt * 7
      );
    }

    if (bulletMatRef.current) {
      bulletMatRef.current.color.lerp(targetColor, dt * 8);
      bulletMatRef.current.roughness = THREE.MathUtils.lerp(
        bulletMatRef.current.roughness,
        finishParams.roughness,
        dt * 6
      );
      bulletMatRef.current.clearcoat = THREE.MathUtils.lerp(
        bulletMatRef.current.clearcoat,
        finishParams.clearcoat,
        dt * 6
      );
    }

    if (capMatRef.current) {
      capMatRef.current.color.lerp(targetCaseColor, dt * 8);
    }
    if (baseMatRef.current) {
      baseMatRef.current.color.lerp(targetCaseColor, dt * 8);
    }
  });

  return (
    <group
      ref={rootRef}
      position={position}
      onClick={(e) => {
        if (onClick) {
          e.stopPropagation();
          onClick();
        }
      }}
    >
      {/* COUTURE COLOR-MATCHED LOWER BASE */}
      <mesh geometry={baseGeometry}>
        <meshPhysicalMaterial
          ref={baseMatRef}
          color={shade.caseHex}
          roughness={0.24}
          metalness={0.18}
          clearcoat={0.78}
          clearcoatRoughness={0.12}
        />
      </mesh>
      {/* Champagne Gold Bottom Ring */}
      <mesh position={[0, -1.73, 0]}>
        <cylinderGeometry args={[0.356, 0.32, 0.06, 48]} />
        <meshStandardMaterial color="#E2C07D" metalness={0.94} roughness={0.14} />
      </mesh>
      {/* Recessed Waist Groove */}
      <mesh position={[0, -0.54, 0]}>
        <cylinderGeometry args={[0.364, 0.364, 0.045, 48]} />
        <meshStandardMaterial color="#8A6230" metalness={0.9} roughness={0.24} />
      </mesh>

      {/* STEPPED INNER GOLD COLLAR (Sleek Compact Proportions) */}
      <mesh position={[0, -0.14, 0]}>
        <cylinderGeometry args={[0.3, 0.305, 0.68, 48]} />
        <meshStandardMaterial color="#ECCB8B" metalness={0.95} roughness={0.12} />
      </mesh>
      <mesh position={[0, 0.02, 0]}>
        <cylinderGeometry args={[0.306, 0.306, 0.03, 48]} />
        <meshStandardMaterial color="#9C7038" metalness={0.9} roughness={0.22} />
      </mesh>
      <mesh position={[0, 0.22, 0]}>
        <cylinderGeometry args={[0.318, 0.318, 0.06, 48]} />
        <meshStandardMaterial color="#D6AE66" metalness={0.92} roughness={0.16} />
      </mesh>

      {/* SCULPTED BULLET */}
      <group ref={bulletRef} position={[0, -0.1, 0]}>
        <mesh geometry={bulletGeometry} position={[0, 0.42, 0]}>
          <meshPhysicalMaterial
            ref={bulletMatRef}
            vertexColors
            color={shade.hex}
            roughness={finishParams.roughness}
            metalness={0.04}
            clearcoat={finishParams.clearcoat}
            clearcoatRoughness={finishParams.clearcoatRoughness}
          />
        </mesh>
      </group>

      {/* BEVELED COUTURE LACQUER CAP */}
      <group ref={capRef} position={[0, 0.45, 0]}>
        <mesh geometry={capGeometry}>
          <meshPhysicalMaterial
            ref={capMatRef}
            color={shade.caseHex}
            emissive="#140105"
            emissiveIntensity={0.06}
            roughness={0.2}
            metalness={0.16}
            clearcoat={0.85}
            clearcoatRoughness={0.1}
          />
        </mesh>
        {/* Gold Crown Medallion */}
        <mesh position={[0, 0.935, 0]}>
          <cylinderGeometry args={[0.17, 0.17, 0.015, 32]} />
          <meshStandardMaterial color="#EBD09B" metalness={0.95} roughness={0.12} />
        </mesh>
        {/* Cap Bottom Gold Rim */}
        <mesh position={[0, -0.82, 0]}>
          <cylinderGeometry args={[0.372, 0.372, 0.11, 48]} />
          <meshStandardMaterial color="#E8C788" metalness={0.94} roughness={0.14} />
        </mesh>
        {/* Hairline Upper Gold Ring */}
        <mesh position={[0, 0.68, 0]}>
          <cylinderGeometry args={[0.367, 0.367, 0.025, 48]} />
          <meshStandardMaterial color="#E8C788" metalness={0.94} roughness={0.14} />
        </mesh>
      </group>
    </group>
  );
}
