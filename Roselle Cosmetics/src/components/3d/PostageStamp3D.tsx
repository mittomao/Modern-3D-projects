import { Suspense, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { ContactShadows, RoundedBox, Text } from '@react-three/drei';
import * as THREE from 'three';
import { ROSELLE_SHADES, STAMP_PHOTO_URL, type LipShade } from '../../data/shades';
import { Lazy3DCanvas } from './Lazy3DCanvas';
import { Lipstick3D, LipstickStudioLights } from './Lipstick3D';
import { Safe3DImage } from './Safe3DImage';

export interface PostageStamp3DProps {
  shade: LipShade;
}

function StampCardMesh({ shade }: { shade: LipShade }) {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((state, delta) => {
    if (!groupRef.current) return;
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    groupRef.current.rotation.y = THREE.MathUtils.lerp(
      groupRef.current.rotation.y,
      0.16 + state.pointer.x * 0.25,
      dt * 4
    );
    groupRef.current.rotation.x = THREE.MathUtils.lerp(
      groupRef.current.rotation.x,
      -state.pointer.y * 0.18,
      dt * 4
    );
    groupRef.current.position.y = Math.sin(t * 1.1) * 0.06;
  });

  return (
    <group ref={groupRef} position={[-0.75, 0, 0]} rotation={[0, 0.16, 0.07]}>
      {/* Ivory Stamp Body */}
      <RoundedBox args={[2.7, 3.35, 0.12]} radius={0.08} smoothness={4}>
        <meshStandardMaterial color="#F7EFE4" roughness={0.65} metalness={0.05} />
      </RoundedBox>

      {/* Inner Crimson Border Frame */}
      <RoundedBox
        args={[2.42, 3.06, 0.04]}
        radius={0.05}
        smoothness={4}
        position={[0, 0, 0.055]}
      >
        <meshStandardMaterial color="#7D1528" roughness={0.5} />
      </RoundedBox>
      <RoundedBox
        args={[2.32, 2.96, 0.05]}
        radius={0.04}
        smoothness={4}
        position={[0, 0, 0.06]}
      >
        <meshStandardMaterial color="#F7EFE4" roughness={0.65} />
      </RoundedBox>

      {/* Real Lipstick-Kiss Envelope Photo Mounted on 3D Stamp */}
      <Safe3DImage
        url={STAMP_PHOTO_URL}
        position={[0, 0.34, 0.09]}
        scale={[2.05, 1.68]}
        radius={0.05}
      />

      {/* Editorial Stamp 3D Text */}
      <Text
        position={[0, -0.78, 0.095]}
        fontSize={0.21}
        maxWidth={2.1}
        textAlign="center"
        color="#2D060E"
        anchorX="center"
        anchorY="middle"
      >
        Seal it with a kiss
      </Text>
      <Text
        position={[0, -1.06, 0.095]}
        fontSize={0.095}
        maxWidth={2.1}
        letterSpacing={0.14}
        textAlign="center"
        color="#7D1528"
        anchorX="center"
        anchorY="middle"
      >
        {`${shade.name.toUpperCase()} • $${shade.price}`}
      </Text>
    </group>
  );
}

export function PostageStamp3D({ shade }: PostageStamp3DProps) {
  const accentShade = ROSELLE_SHADES[1];

  return (
    <div className="relative h-[360px] w-full sm:h-[420px]">
      <Lazy3DCanvas
        camera={{ position: [0, 0, 6.4], fov: 42 }}
        dpr={[1, 2]}
        className="cursor-pointer"
      >
        <LipstickStudioLights />
        <Suspense fallback={null}>
          <StampCardMesh shade={shade} />

          {/* Two Floating 3D Open Lipsticks Beside the Stamp */}
          <Lipstick3D
            shade={shade}
            isOpen
            position={[1.55, 0.2, 0.5]}
            baseTiltZ={-0.25}
            targetScale={0.7}
            floatSpeed={1.3}
            autoSpin
          />
          <Lipstick3D
            shade={accentShade}
            isOpen
            position={[2.45, -0.45, -0.2]}
            baseTiltZ={0.22}
            targetScale={0.56}
            floatSpeed={1.6}
            floatOffset={1.2}
          />

          <ContactShadows
            position={[0.3, -2.15, 0]}
            opacity={0.45}
            scale={8}
            blur={2.4}
            far={4}
            color="#1A0307"
          />
        </Suspense>
      </Lazy3DCanvas>
    </div>
  );
}
