import { useMemo } from 'react';
import * as THREE from 'three';
import type { Flavor } from '../data/flavors';
import { getBagTextures } from './bagTexture';

interface ChipBagMeshProps {
  flavor: Flavor;
  scale?: number;
  position?: [number, number, number];
  rotation?: [number, number, number];
}

function createPillowSurfaceGeometry(side: 'front' | 'back'): THREE.BufferGeometry {
  const width = 1.68;
  const height = 2.38;
  const segX = 28;
  const segY = 36;
  const geo = new THREE.PlaneGeometry(width, height, segX, segY);
  const pos = geo.attributes.position;

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);

    const nx = x / (width / 2); // -1 to 1
    const ny = y / (height / 2); // -1 to 1

    // Pinch flat at top and bottom crimped seals (|ny| > 0.88)
    const verticalEnvelope = Math.max(0, Math.cos((Math.min(Math.abs(ny), 0.92) / 0.92) * (Math.PI / 2)));
    const horizontalEnvelope = Math.max(0, Math.cos(nx * (Math.PI / 2) * 0.96));

    // Plump nitrogen-filled pillow curve
    const bulge = 0.34 * Math.pow(verticalEnvelope, 0.72) * Math.pow(horizontalEnvelope, 0.65);

    // Subtle foil crinkle near top & bottom
    const crinkle =
      Math.abs(ny) > 0.84 ? Math.sin(nx * 24) * 0.008 : Math.sin(nx * 9 + ny * 6) * 0.004;

    const z = side === 'front' ? bulge + crinkle : -(bulge + crinkle);
    pos.setZ(i, z);

    // Slight waist taper in the middle
    const waist = 1 - 0.03 * Math.sin((1 - Math.abs(ny)) * Math.PI);
    pos.setX(i, x * waist);
  }

  if (side === 'back') {
    geo.rotateY(Math.PI);
  }

  geo.computeVertexNormals();
  return geo;
}

export function ChipBagMesh({
  flavor,
  scale = 1,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
}: ChipBagMeshProps) {
  const { front, back } = useMemo(() => getBagTextures(flavor), [flavor]);
  const frontGeo = useMemo(() => createPillowSurfaceGeometry('front'), []);
  const backGeo = useMemo(() => createPillowSurfaceGeometry('back'), []);

  return (
    <group position={position} rotation={rotation} scale={scale}>
      {/* Front foil face */}
      <mesh geometry={frontGeo} castShadow receiveShadow>
        <meshPhysicalMaterial
          map={front}
          roughness={0.28}
          metalness={0.32}
          clearcoat={0.55}
          clearcoatRoughness={0.22}
          envMapIntensity={1.15}
        />
      </mesh>

      {/* Back foil face */}
      <mesh geometry={backGeo} castShadow receiveShadow>
        <meshPhysicalMaterial
          map={back}
          roughness={0.3}
          metalness={0.32}
          clearcoat={0.45}
          clearcoatRoughness={0.25}
          envMapIntensity={1.05}
        />
      </mesh>

      {/* Top crimped metallic seal */}
      <mesh position={[0, 1.17, 0]} castShadow>
        <boxGeometry args={[1.64, 0.07, 0.025]} />
        <meshStandardMaterial
          color={flavor.secondaryColor}
          roughness={0.24}
          metalness={0.65}
        />
      </mesh>

      {/* Bottom crimped metallic seal */}
      <mesh position={[0, -1.17, 0]} castShadow>
        <boxGeometry args={[1.64, 0.07, 0.025]} />
        <meshStandardMaterial
          color={flavor.secondaryColor}
          roughness={0.24}
          metalness={0.65}
        />
      </mesh>
    </group>
  );
}
