import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { LipShade } from '../../data/shades';

export interface Lips3DProps {
  shade: LipShade;
}

export function Lips3D({ shade }: Lips3DProps) {
  const groupRef = useRef<THREE.Group>(null);
  const upperMatRef = useRef<THREE.MeshPhysicalMaterial>(null);
  const lowerMatRef = useRef<THREE.MeshPhysicalMaterial>(null);

  const targetColor = useMemo(() => new THREE.Color(shade.hex), [shade.hex]);

  // Parametric sealed 3D Upper Lip with vertex-color parting shadow
  const upperGeometry = useMemo(() => {
    const geom = new THREE.CylinderGeometry(0.32, 0.32, 2.75, 64, 48);
    geom.rotateZ(Math.PI / 2);
    const pos = geom.attributes.position;
    const colors = new Float32Array(pos.count * 3);

    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      const z = pos.getZ(i);

      const t = THREE.MathUtils.clamp(x / 1.375, -1, 1);
      const taper = Math.pow(Math.max(0, 1 - t * t), 0.72);
      const smileCurve = t * t * 0.06;

      // Normalize y in [-0.32, 0.32] -> [0, 1] so bottom edge (v=0) stays sealed at parting line
      const v = THREE.MathUtils.clamp((y + 0.32) / 0.64, 0, 1);

      const cupidDip = Math.exp(-t * t * 24) * 0.13;
      const cupidPeaks = Math.exp(-Math.pow(Math.abs(t) - 0.21, 2) * 34) * 0.12;
      const upperHeight = taper * (0.44 + cupidPeaks - cupidDip);

      const newY = smileCurve + v * upperHeight - 0.015 * taper;
      const newZ = z * taper * 0.9 - t * t * 0.48 + (1 - t * t) * 0.18;

      pos.setXYZ(i, x, newY, newZ);

      // Vertex shading: darker at inner parting line (v near 0) & corners (|t| near 1)
      const shadeFactor =
        (0.48 + 0.52 * Math.sin(v * Math.PI * 0.85)) * (0.55 + 0.45 * taper);
      colors[i * 3] = shadeFactor;
      colors[i * 3 + 1] = shadeFactor;
      colors[i * 3 + 2] = shadeFactor;
    }

    geom.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geom.computeVertexNormals();
    return geom;
  }, []);

  // Parametric sealed 3D Lower Lip with lush pillow volume & vertex shading
  const lowerGeometry = useMemo(() => {
    const geom = new THREE.CylinderGeometry(0.38, 0.38, 2.7, 64, 48);
    geom.rotateZ(Math.PI / 2);
    const pos = geom.attributes.position;
    const colors = new Float32Array(pos.count * 3);

    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      const z = pos.getZ(i);

      const t = THREE.MathUtils.clamp(x / 1.35, -1, 1);
      const taper = Math.pow(Math.max(0, 1 - t * t), 0.62);
      const smileCurve = t * t * 0.06;

      // Normalize y in [-0.38, 0.38] -> [0, 1] so top edge (v=1) seals cleanly into upper lip
      const v = THREE.MathUtils.clamp((y + 0.38) / 0.76, 0, 1);
      const lowerDepth = taper * 0.58;

      const newY = smileCurve + 0.015 * taper - (1 - v) * lowerDepth;
      const newZ = z * taper * 1.02 - t * t * 0.46 + (1 - t * t) * 0.24;

      pos.setXYZ(i, x, newY, newZ);

      // Vertex shading: darker at top parting seam (v near 1) & corners
      const centerGlow = Math.sin((1 - v) * Math.PI * 0.85);
      const shadeFactor = (0.45 + 0.55 * centerGlow) * (0.55 + 0.45 * taper);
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
      return { roughness: 0.09, clearcoat: 1.0, clearcoatRoughness: 0.05, sheen: 0.15 };
    }
    if (shade.finish === 'Satin') {
      return { roughness: 0.3, clearcoat: 0.5, clearcoatRoughness: 0.2, sheen: 0.4 };
    }
    return { roughness: 0.72, clearcoat: 0.04, clearcoatRoughness: 0.65, sheen: 0.85 };
  }, [shade.finish]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;

    if (groupRef.current) {
      groupRef.current.rotation.y = THREE.MathUtils.lerp(
        groupRef.current.rotation.y,
        state.pointer.x * 0.28 + Math.sin(t * 0.7) * 0.08,
        dt * 5
      );
      groupRef.current.rotation.x = THREE.MathUtils.lerp(
        groupRef.current.rotation.x,
        -state.pointer.y * 0.18 + Math.cos(t * 0.5) * 0.04,
        dt * 5
      );
      groupRef.current.position.y = Math.sin(t * 1.1) * 0.04;
    }

    [upperMatRef.current, lowerMatRef.current].forEach((mat) => {
      if (!mat) return;
      mat.color.lerp(targetColor, dt * 7);
      mat.roughness = THREE.MathUtils.lerp(mat.roughness, finishParams.roughness, dt * 6);
      mat.clearcoat = THREE.MathUtils.lerp(mat.clearcoat, finishParams.clearcoat, dt * 6);
      mat.sheen = THREE.MathUtils.lerp(mat.sheen, finishParams.sheen, dt * 6);
    });
  });

  return (
    <group ref={groupRef} scale={1.18}>
      <mesh geometry={upperGeometry}>
        <meshPhysicalMaterial
          ref={upperMatRef}
          vertexColors
          color={shade.hex}
          roughness={finishParams.roughness}
          clearcoat={finishParams.clearcoat}
          clearcoatRoughness={finishParams.clearcoatRoughness}
          sheen={finishParams.sheen}
          sheenColor={shade.highlightHex}
        />
      </mesh>

      <mesh geometry={lowerGeometry}>
        <meshPhysicalMaterial
          ref={lowerMatRef}
          vertexColors
          color={shade.hex}
          roughness={finishParams.roughness}
          clearcoat={finishParams.clearcoat}
          clearcoatRoughness={finishParams.clearcoatRoughness}
          sheen={finishParams.sheen}
          sheenColor={shade.highlightHex}
        />
      </mesh>
    </group>
  );
}
