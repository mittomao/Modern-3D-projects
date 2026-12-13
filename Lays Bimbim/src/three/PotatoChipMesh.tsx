import { useMemo } from 'react';
import * as THREE from 'three';

interface PotatoChipMeshProps {
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  tint?: string;
}

function createSaddleChipGeometry(): THREE.BufferGeometry {
  const geo = new THREE.CylinderGeometry(0.32, 0.32, 0.022, 24, 1, false);
  geo.rotateX(Math.PI / 2);
  const pos = geo.attributes.position;

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);

    // Hyperbolic paraboloid (Pringle/Lay's natural saddle curve) + subtle ridge
    const saddle = (x * x - y * y) * 1.45;
    const ridge = Math.sin(x * 28) * 0.008;
    // Slight organic oval distortion
    pos.setX(i, x * 1.15);
    pos.setY(i, y * 0.88);
    pos.setZ(i, z + saddle + ridge);
  }

  geo.computeVertexNormals();
  return geo;
}

export function PotatoChipMesh({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  tint = '#F2B830',
}: PotatoChipMeshProps) {
  const chipGeo = useMemo(() => createSaddleChipGeometry(), []);

  return (
    <mesh geometry={chipGeo} position={position} rotation={rotation} scale={scale} castShadow>
      <meshStandardMaterial
        color={tint}
        roughness={0.62}
        metalness={0.05}
        envMapIntensity={0.75}
      />
    </mesh>
  );
}
