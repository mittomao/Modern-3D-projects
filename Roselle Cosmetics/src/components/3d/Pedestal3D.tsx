import { Suspense, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { ContactShadows, Html, RoundedBox, Sparkles, Text } from '@react-three/drei';
import * as THREE from 'three';
import { getDiscountedPrice, type LipShade } from '../../data/shades';
import { Lazy3DCanvas } from './Lazy3DCanvas';
import { Lipstick3D, LipstickStudioLights } from './Lipstick3D';

export interface Pedestal3DProps {
  shades: LipShade[];
  activeId: string;
  onSelect: (id: string) => void;
}

// Asymmetric layered architectural block layout matching the video
const BLOCK_LAYOUT = [
  { x: -3.85, z: 0.35, w: 1.75, h: 1.65, d: 1.3, label: '# 01' },
  { x: -2.45, z: -0.55, w: 2.0, h: 2.75, d: 1.4, label: '# 02' },
  { x: -1.75, z: 1.05, w: 2.1, h: 1.15, d: 1.35, label: '# 03' },
  { x: -0.1, z: -1.25, w: 2.55, h: 3.45, d: 1.6, label: '# 04' },
  { x: 0.45, z: 0.85, w: 1.9, h: 1.5, d: 1.3, label: '# 05' },
  { x: 2.1, z: -0.45, w: 2.1, h: 2.35, d: 1.4, label: '# 06' },
  { x: 3.45, z: 0.55, w: 2.15, h: 1.7, d: 1.35, label: '# 07' },
] as const;

function BotanicalBranches3D() {
  const branches = useMemo(() => {
    const paths = [
      // Left cluster
      [
        new THREE.Vector3(-3.1, -2.5, -1.7),
        new THREE.Vector3(-2.9, 0.2, -1.65),
        new THREE.Vector3(-3.35, 2.2, -1.55),
        new THREE.Vector3(-3.7, 3.3, -1.5),
      ],
      [
        new THREE.Vector3(-2.95, 0.4, -1.65),
        new THREE.Vector3(-2.4, 1.8, -1.6),
        new THREE.Vector3(-2.15, 2.8, -1.55),
      ],
      // Right cluster
      [
        new THREE.Vector3(2.3, -2.5, -1.7),
        new THREE.Vector3(2.15, 0.4, -1.65),
        new THREE.Vector3(2.65, 2.3, -1.55),
        new THREE.Vector3(3.05, 3.4, -1.5),
      ],
      [
        new THREE.Vector3(2.2, 0.8, -1.65),
        new THREE.Vector3(1.7, 2.0, -1.6),
        new THREE.Vector3(1.45, 2.95, -1.55),
      ],
    ];

    return paths.map((pts) => {
      const curve = new THREE.CatmullRomCurve3(pts);
      return new THREE.TubeGeometry(curve, 24, 0.022, 8, false);
    });
  }, []);

  return (
    <group>
      {branches.map((geom, idx) => (
        <mesh key={idx} geometry={geom}>
          <meshStandardMaterial color="#D8C2A8" roughness={0.75} metalness={0.12} />
        </mesh>
      ))}
    </group>
  );
}

function PedestalCameraRig() {
  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    state.camera.position.x = THREE.MathUtils.lerp(
      state.camera.position.x,
      state.pointer.x * 1.1,
      dt * 4
    );
    state.camera.position.y = THREE.MathUtils.lerp(
      state.camera.position.y,
      1.6 + state.pointer.y * 0.45,
      dt * 4
    );
    state.camera.lookAt(0, 0.3, 0);
  });
  return null;
}

export function Pedestal3D({ shades, activeId, onSelect }: Pedestal3DProps) {
  const displayShades = shades.slice(0, 7);
  const baseY = -2.65;

  return (
    <div className="relative h-[460px] w-full sm:h-[540px]">
      <Lazy3DCanvas
        camera={{ position: [0, 1.6, 10.6], fov: 42 }}
        dpr={[1, 2]}
        className="cursor-pointer"
      >
        <LipstickStudioLights />
        <PedestalCameraRig />

        <Suspense fallback={null}>
          <BotanicalBranches3D />

          {displayShades.map((shade, index) => {
            const cfg = BLOCK_LAYOUT[index];
            const isSelected = shade.id === activeId;
            const blockCenterY = baseY + cfg.h / 2;
            const blockTopY = baseY + cfg.h;
            const lipstickY = blockTopY + (isSelected ? 1.15 : 0.88);

            return (
              <group key={shade.id}>
                {/* 3D Architectural Travertine Block Pedestal */}
                <RoundedBox
                  args={[cfg.w, cfg.h, cfg.d]}
                  radius={0.04}
                  smoothness={3}
                  position={[cfg.x, blockCenterY, cfg.z]}
                  onClick={(e) => {
                    e.stopPropagation();
                    onSelect(shade.id);
                  }}
                >
                  <meshStandardMaterial
                    color={isSelected ? '#F2E4D4' : '#E2D0BB'}
                    roughness={0.78}
                    metalness={0.04}
                  />
                </RoundedBox>

                {/* Engraved Number on Stone Face */}
                <Text
                  position={[cfg.x, blockTopY - 0.35, cfg.z + cfg.d / 2 + 0.015]}
                  fontSize={0.14}
                  letterSpacing={0.16}
                  color="#6B5340"
                  anchorX="center"
                  anchorY="middle"
                >
                  {cfg.label}
                </Text>

                {/* 3D Lipstick Standing / Floating Above Pedestal */}
                <Lipstick3D
                  shade={shade}
                  isOpen={isSelected || index % 2 === 1}
                  position={[cfg.x, lipstickY, cfg.z]}
                  targetScale={isSelected ? 0.62 : 0.52}
                  floatSpeed={isSelected ? 1.5 : 0.6}
                  floatOffset={index * 0.8}
                  autoSpin={isSelected}
                  capTiltSign={1}
                  onClick={() => onSelect(shade.id)}
                />

                {/* 3D-Anchored Floating Tooltip Above Active Lipstick */}
                {isSelected && (
                  <Html
                    position={[cfg.x, lipstickY + 1.55, cfg.z]}
                    center
                    distanceFactor={9.5}
                  >
                    <div className="pointer-events-none whitespace-nowrap rounded-xl border border-champagne-200/60 bg-velvet-950/90 px-3.5 py-1.5 text-center shadow-2xl backdrop-blur-md">
                      <p className="font-editorial text-sm font-semibold text-ivory-100">
                        {shade.name}
                      </p>
                      <p className="text-[10px] text-champagne-200">
                        {shade.finish} • ${getDiscountedPrice(shade)}
                      </p>
                    </div>
                  </Html>
                )}
              </group>
            );
          })}

          <ContactShadows
            position={[0, baseY + 0.01, 0]}
            opacity={0.55}
            scale={13}
            blur={2.2}
            far={4}
            color="#1A0307"
          />

          <Sparkles
            count={36}
            scale={[10, 4.5, 4]}
            position={[0, 0.5, 0]}
            size={2.2}
            speed={0.35}
            color="#F5E2B8"
          />
        </Suspense>
      </Lazy3DCanvas>
    </div>
  );
}
