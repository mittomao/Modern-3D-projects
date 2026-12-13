import * as THREE from 'three';

export type MannequinGender = 'female' | 'male';

interface CrossSection {
  y: number;
  rx: number; // half-width (left-right)
  rz: number; // half-depth (front-back)
  xOffset?: number;
  zOffset?: number;
}

/**
 * Builds a smooth, watertight, anatomically contoured lofted BufferGeometry
 * from elliptical cross-sections interpolated with Catmull-Rom splines.
 */
function buildLoftedGeometry(
  sections: CrossSection[],
  radialSegments = 28,
  verticalSubdivisions = 40
): THREE.BufferGeometry {
  const curvePos = new THREE.CatmullRomCurve3(
    sections.map((s) => new THREE.Vector3(s.xOffset ?? 0, s.y, s.zOffset ?? 0))
  );
  const curveRadii = new THREE.CatmullRomCurve3(
    sections.map((s) => new THREE.Vector3(Math.max(0.002, s.rx), Math.max(0.002, s.rz), 0))
  );

  const rings = verticalSubdivisions + 1;
  const cols = radialSegments + 1;
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let i = 0; i < rings; i++) {
    const v = i / verticalSubdivisions;
    const center = curvePos.getPoint(v);
    const radii = curveRadii.getPoint(v);
    const rx = Math.max(0.001, radii.x);
    const rz = Math.max(0.001, radii.y);

    for (let j = 0; j < cols; j++) {
      const u = j / radialSegments;
      const theta = u * Math.PI * 2;
      const px = center.x + Math.cos(theta) * rx;
      const pz = center.z + Math.sin(theta) * rz;
      positions.push(px, center.y, pz);
      uvs.push(u, v);
    }
  }

  for (let i = 0; i < rings - 1; i++) {
    for (let j = 0; j < radialSegments; j++) {
      const a = i * cols + j;
      const b = a + 1;
      const c = (i + 1) * cols + j;
      const d = c + 1;
      indices.push(a, c, b);
      indices.push(b, c, d);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

export interface AnatomicalMannequinGeos {
  headAndNeck: THREE.BufferGeometry;
  torso: THREE.BufferGeometry;
  leftArm: THREE.BufferGeometry;
  rightArm: THREE.BufferGeometry;
  leftLeg: THREE.BufferGeometry;
  rightLeg: THREE.BufferGeometry;
  leftFoot: THREE.BufferGeometry;
  rightFoot: THREE.BufferGeometry;
  plinth: THREE.BufferGeometry;
  plinthRing: THREE.BufferGeometry;
  dispose: () => void;
}

/**
 * True 8-Head High-Fashion Runway Mannequin Proportions (Total height = 3.00 units):
 * - Head crown:  y = +1.45  (Head height = 0.36u => 8.3 heads total, authentic editorial mannequin)
 * - Chin:        y = +1.09
 * - Collarbone:  y = +0.96
 * - Shoulders:   y = +0.91  (kept tucked cleanly inside garment shoulder seams)
 * - Waist:       y = +0.34
 * - Pelvis/Hip:  y = -0.02
 * - Knees:       y = -0.78
 * - Ankles:      y = -1.43
 * - Feet flat:   y = -1.55  (resting cleanly on low plinth at y = -1.575)
 *
 * Torso front depth (rz <= 0.082) is sculpted slim so 2.5D layered cloth garments
 * hug tightly at z = +0.088..+0.118 with ZERO parallax separation when tilted.
 */
export function createAnatomicalMannequinGeos(
  gender: MannequinGender
): AnatomicalMannequinGeos {
  const isMale = gender === 'male';

  // 1. Sculpted 8-Head Proportion Head, Jawline & Natural Neck (y: +0.93 -> +1.45)
  const headAndNeck = buildLoftedGeometry(
    isMale
      ? [
          { y: 0.93, rx: 0.095, rz: 0.075, zOffset: 0.0 }, // collarbone base
          { y: 1.02, rx: 0.072, rz: 0.068, zOffset: 0.004 }, // mid neck
          { y: 1.08, rx: 0.068, rz: 0.068, zOffset: 0.01 }, // under jaw
          { y: 1.12, rx: 0.084, rz: 0.095, zOffset: 0.024 }, // sculpted male jaw/chin
          { y: 1.20, rx: 0.104, rz: 0.114, zOffset: 0.018 }, // cheekbones
          { y: 1.30, rx: 0.108, rz: 0.120, zOffset: 0.008 }, // brow / cranium
          { y: 1.39, rx: 0.088, rz: 0.096, zOffset: -0.004 }, // upper skull
          { y: 1.45, rx: 0.004, rz: 0.004, zOffset: -0.006 }, // crown
        ]
      : [
          { y: 0.93, rx: 0.082, rz: 0.068, zOffset: 0.0 }, // slender neck base
          { y: 1.02, rx: 0.060, rz: 0.058, zOffset: 0.004 }, // graceful neck
          { y: 1.08, rx: 0.058, rz: 0.060, zOffset: 0.01 }, // under chin
          { y: 1.12, rx: 0.070, rz: 0.086, zOffset: 0.022 }, // delicate female jawline
          { y: 1.20, rx: 0.094, rz: 0.104, zOffset: 0.015 }, // cheekbones
          { y: 1.29, rx: 0.098, rz: 0.110, zOffset: 0.006 }, // cranium
          { y: 1.38, rx: 0.078, rz: 0.088, zOffset: -0.004 }, // upper crown
          { y: 1.43, rx: 0.004, rz: 0.004, zOffset: -0.006 }, // top crown
        ],
    28,
    36
  );

  // 2. Sculpted Full Torso (slim Z-depth so garments hug flush with zero side-poke)
  const torso = buildLoftedGeometry(
    isMale
      ? [
          { y: -0.08, rx: 0.055, rz: 0.045, zOffset: 0 },
          { y: 0.02, rx: 0.19, rz: 0.078, zOffset: 0.0 }, // pelvis
          { y: 0.16, rx: 0.205, rz: 0.080, zOffset: 0.002 }, // hips
          { y: 0.34, rx: 0.195, rz: 0.078, zOffset: 0.004 }, // athletic waist
          { y: 0.54, rx: 0.225, rz: 0.082, zOffset: 0.006 }, // ribcage
          { y: 0.74, rx: 0.258, rz: 0.084, zOffset: 0.008 }, // sculpted chest
          { y: 0.88, rx: 0.270, rz: 0.076, zOffset: 0.002 }, // tailored shoulders
          { y: 0.94, rx: 0.175, rz: 0.068, zOffset: 0.0 }, // trapezius slope
          { y: 0.97, rx: 0.090, rz: 0.066, zOffset: 0.0 }, // collar join
        ]
      : [
          { y: -0.08, rx: 0.050, rz: 0.042, zOffset: 0 },
          { y: 0.02, rx: 0.185, rz: 0.076, zOffset: -0.002 }, // pelvis
          { y: 0.15, rx: 0.215, rz: 0.080, zOffset: -0.004 }, // curved hips
          { y: 0.35, rx: 0.152, rz: 0.070, zOffset: 0.004 }, // slender waist
          { y: 0.53, rx: 0.182, rz: 0.076, zOffset: 0.008 }, // ribcage
          { y: 0.71, rx: 0.218, rz: 0.084, zOffset: 0.012 }, // bust contour
          { y: 0.87, rx: 0.228, rz: 0.072, zOffset: 0.002 }, // feminine shoulders
          { y: 0.94, rx: 0.150, rz: 0.064, zOffset: 0.0 }, // collarbone slope
          { y: 0.96, rx: 0.080, rz: 0.060, zOffset: 0.0 }, // neck join
        ],
    32,
    40
  );

  // 3. Sculpted Arms + Wrists + Relaxed Hands (tucked along sleeve center so hands emerge cleanly below cuffs!)
  const buildArm = (side: -1 | 1) => {
    const shX = isMale ? 0.285 : 0.242;
    const elbowX = isMale ? 0.305 : 0.265;
    const handX = isMale ? 0.315 : 0.278;
    const armScale = isMale ? 0.96 : 0.80;

    return buildLoftedGeometry(
      [
        { y: 0.89, rx: 0.058 * armScale, rz: 0.056 * armScale, xOffset: side * (shX - 0.01), zOffset: 0.0 }, // deltoid
        { y: 0.76, rx: 0.052 * armScale, rz: 0.052 * armScale, xOffset: side * (shX + 0.012), zOffset: 0.0 }, // upper arm
        { y: 0.50, rx: 0.044 * armScale, rz: 0.044 * armScale, xOffset: side * elbowX, zOffset: -0.006 }, // elbow
        { y: 0.22, rx: 0.038 * armScale, rz: 0.038 * armScale, xOffset: side * (elbowX + 0.006), zOffset: 0.004 }, // forearm
        { y: 0.00, rx: 0.028 * armScale, rz: 0.028 * armScale, xOffset: side * handX, zOffset: 0.014 }, // wrist (at coat cuff)
        { y: -0.09, rx: 0.034 * armScale, rz: 0.022 * armScale, xOffset: side * handX, zOffset: 0.020 }, // palm
        { y: -0.18, rx: 0.024 * armScale, rz: 0.014 * armScale, xOffset: side * (handX - 0.008), zOffset: 0.024 }, // fingers
        { y: -0.23, rx: 0.005, rz: 0.005, xOffset: side * (handX - 0.014), zOffset: 0.024 }, // fingertips
      ],
      20,
      30
    );
  };

  // 4. Sculpted Long Fashion Legs (Thigh -> Knee -> Calf -> Slender Ankle)
  const buildLeg = (side: -1 | 1) => {
    const hipX = isMale ? 0.118 : 0.106;
    const ankleX = isMale ? 0.115 : 0.096;
    const legScale = isMale ? 0.96 : 0.86;

    return buildLoftedGeometry(
      [
        { y: 0.04, rx: 0.096 * legScale, rz: 0.088 * legScale, xOffset: side * hipX, zOffset: 0.0 }, // upper thigh
        { y: -0.32, rx: 0.084 * legScale, rz: 0.080 * legScale, xOffset: side * hipX, zOffset: 0.004 }, // mid thigh
        { y: -0.74, rx: 0.064 * legScale, rz: 0.066 * legScale, xOffset: side * (hipX - 0.003), zOffset: 0.006 }, // knee
        { y: -0.96, rx: 0.068 * legScale, rz: 0.072 * legScale, xOffset: side * (ankleX + 0.004), zOffset: -0.010 }, // calf
        { y: -1.26, rx: 0.048 * legScale, rz: 0.050 * legScale, xOffset: side * ankleX, zOffset: -0.004 }, // lower shin
        { y: -1.44, rx: 0.040 * legScale, rz: 0.044 * legScale, xOffset: side * ankleX, zOffset: -0.002 }, // ankle
        { y: -1.53, rx: 0.042 * legScale, rz: 0.052 * legScale, xOffset: side * ankleX, zOffset: 0.008 }, // heel join
      ],
      22,
      34
    );
  };

  // 5. Sleek Sculpted Feet resting flat on gallery plinth
  const buildFoot = (side: -1 | 1) => {
    const ankleX = isMale ? 0.115 : 0.096;
    const footW = isMale ? 0.050 : 0.042;
    const footLen = isMale ? 0.22 : 0.195;

    const geo = new THREE.CapsuleGeometry(footW * 0.72, footLen * 0.6, 8, 16);
    geo.rotateX(Math.PI / 2);
    geo.scale(1.08, 0.52, 1.15);
    geo.rotateY(side * 0.10);
    geo.translate(side * ankleX, -1.535, 0.075);
    return geo;
  };

  // 6. Low-Profile Matte Gallery Plinth
  const plinth = new THREE.CylinderGeometry(0.42, 0.44, 0.045, 40);
  const plinthRing = new THREE.TorusGeometry(0.42, 0.006, 10, 40);
  plinthRing.rotateX(Math.PI / 2);

  const leftArm = buildArm(-1);
  const rightArm = buildArm(1);
  const leftLeg = buildLeg(-1);
  const rightLeg = buildLeg(1);
  const leftFoot = buildFoot(-1);
  const rightFoot = buildFoot(1);

  return {
    headAndNeck,
    torso,
    leftArm,
    rightArm,
    leftLeg,
    rightLeg,
    leftFoot,
    rightFoot,
    plinth,
    plinthRing,
    dispose: () => {
      headAndNeck.dispose();
      torso.dispose();
      leftArm.dispose();
      rightArm.dispose();
      leftLeg.dispose();
      rightLeg.dispose();
      leftFoot.dispose();
      rightFoot.dispose();
      plinth.dispose();
      plinthRing.dispose();
    },
  };
}
