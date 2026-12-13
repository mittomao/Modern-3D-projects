import * as THREE from 'three';
import type { MannequinGender } from './mannequinGeometry';

export const MANNEQUIN_MODEL_PATHS: Record<MannequinGender, string> = {
  female: '/assets/models/mannequin-female.glb?v=3',
  male: '/assets/models/mannequin-male.glb?v=3',
};

export const MANNEQUIN_HAIR_TEXTURE_PATHS: Record<MannequinGender, string> = {
  female: '/assets/models/hair-female.png?v=3',
  male: '/assets/models/hair-male.png?v=3',
};

export interface MannequinLandmarks {
  chestFrontZ: number;
  shoulderHalfW: number;
  waistY: number;
  collarY: number;
  ankleY: number;
}

/**
 * Exact measured anatomical landmarks from the baked CC0 MakeHuman GLBs
 * (Body + Hair + Shoes normalized to height 2.98u, shoes resting at y = -1.55).
 */
export const MANNEQUIN_LANDMARKS: Record<MannequinGender, MannequinLandmarks> = {
  female: {
    chestFrontZ: 0.242,
    shoulderHalfW: 0.35,
    waistY: 0.35,
    collarY: 0.985,
    ankleY: -1.42,
  },
  male: {
    chestFrontZ: 0.19,
    shoulderHalfW: 0.43,
    waistY: 0.32,
    collarY: 0.955,
    ankleY: -1.43,
  },
};

export interface MannequinPbrMaterials {
  body: THREE.MeshPhysicalMaterial;
  hair: THREE.MeshPhysicalMaterial;
  shoes: THREE.MeshPhysicalMaterial;
  dispose: () => void;
}

/**
 * Creates a curated 3-material luxury atelier palette:
 * - Body: Warm sculpted porcelain-plaster with subtle skin warmth
 * - Hair: Rich espresso editorial matte-satin hair
 * - Shoes: Deep obsidian-espresso calfskin leather
 */
export function createMannequinMaterials(): MannequinPbrMaterials {
  const body = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#EFE5D8'),
    roughness: 0.62,
    metalness: 0.01,
    sheen: 0.4,
    sheenRoughness: 0.76,
    sheenColor: new THREE.Color('#FBF5EE'),
    clearcoat: 0.05,
    clearcoatRoughness: 0.58,
    envMapIntensity: 0.78,
  });

  const hair = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#2E2520'),
    roughness: 0.58,
    metalness: 0.02,
    sheen: 0.45,
    sheenRoughness: 0.68,
    sheenColor: new THREE.Color('#5A4A3E'),
    side: THREE.DoubleSide,
    alphaTest: 0.36,
    transparent: false,
    depthWrite: true,
    envMapIntensity: 0.75,
  });

  const shoes = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#201B18'),
    roughness: 0.36,
    metalness: 0.06,
    clearcoat: 0.26,
    clearcoatRoughness: 0.32,
    envMapIntensity: 0.9,
  });

  return {
    body,
    hair,
    shoes,
    dispose: () => {
      body.dispose();
      hair.dispose();
      shoes.dispose();
    },
  };
}

export function createBonaveriMaterial(): THREE.MeshPhysicalMaterial {
  return createMannequinMaterials().body;
}

/**
 * Builds a subtly curved cloth PlaneGeometry (`z -= (x / halfW)^2 * curveDepth`)
 * so garments wrap organically around the 3D mannequin's shoulders and torso
 * instead of floating as a flat plane when tilted.
 */
export function createCurvedClothGeometry(
  width: number,
  height: number,
  curveDepth = 0.09,
  segW = 18,
  segH = 24
): THREE.PlaneGeometry {
  const geo = new THREE.PlaneGeometry(width, height, segW, segH);
  const pos = geo.attributes.position;
  const halfW = Math.max(width * 0.5, 0.001);

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const nx = x / halfW; // -1 .. +1
    const bendZ = -(nx * nx) * curveDepth;
    pos.setZ(i, pos.getZ(i) + bendZ);
  }

  pos.needsUpdate = true;
  geo.computeVertexNormals();
  return geo;
}
