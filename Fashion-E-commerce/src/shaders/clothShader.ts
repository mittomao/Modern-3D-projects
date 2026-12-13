import * as THREE from 'three';

/**
 * Custom GLSL Soft-Cloth Vertex Shader
 * Anchors the top shoulders to the 3D hanger (`uv.y = 1.0`) while allowing the
 * fabric body & hem (`uv.y -> 0.0`) to billow, trail behind motion, and ripple
 * organically in 3D space when hovered.
 */
export const CLOTH_VERTEX_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uHover;
  uniform float uVelocity;
  uniform vec2 uPointerUv;
  uniform float uDropProgress;
  uniform float uPinMode; // 0.0 = hanging garment (top pinned), 1.0 = standing model

  varying vec2 vUv;
  varying float vSheen;

  void main() {
    vUv = uv;
    vec3 pos = position;

    // 0 at top shoulders, smoothly increasing toward bottom hem
    float fromTop = 1.0 - uv.y;
    float pin = mix(pow(fromTop, 1.55), pow(fromTop, 1.35) * 0.5, uPinMode);

    // 1. Parabolic fabric lag when brushed horizontally
    pos.x += -uVelocity * pin * 0.22;

    // 2. Soft silk wave amplified only when hovered
    float hoverWave = sin(uv.y * 7.2 - uTime * 3.4 + uv.x * 3.2) * 0.048 * uHover;

    // 3. Localized soft ripple around the pointer UV
    float distToPtr = distance(uv, uPointerUv);
    float touchRipple = sin(distToPtr * 11.0 - uTime * 4.4) * exp(-distToPtr * 3.5) * 0.042 * uHover;

    // 4. Velocity-driven 3D billow + drop flutter
    float velocityBillow = abs(uVelocity) * sin(uv.x * 3.14159) * 0.14;
    float dropFlutter = uDropProgress * (0.20 * sin(uv.x * 3.14159) + 0.06 * sin(uv.y * 8.0 + uTime * 11.0));

    float zDisplace = (hoverWave + touchRipple + velocityBillow + dropFlutter) * pin;
    pos.z += zDisplace;
    pos.y += abs(zDisplace) * 0.1 * pin;

    // Positive-only subtle highlight sheen on outward folds (never darkens the garment)
    vSheen = max(0.0, hoverWave + touchRipple) * pin;

    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

/**
 * Custom GLSL Soft-Cloth Fragment Shader
 * Preserves 1:1 true sRGB brightness of the original studio PNG cutouts
 * via Three.js `#include <colorspace_fragment>` and avoids darkening shadows.
 */
export const CLOTH_FRAGMENT_SHADER = /* glsl */ `
  uniform sampler2D uMap;
  uniform float uOpacity;
  uniform float uDim; // 0.0 = crisp full color, 1.0 = softly muted background in Focus Mode

  varying vec2 vUv;
  varying float vSheen;

  void main() {
    vec4 tex = texture2D(uMap, vUv);

    if (tex.a < 0.03) discard;

    vec3 color = tex.rgb;

    // Subtle soft highlight sheen on outward silk ripples (additive only, never darkens)
    color += vec3(vSheen * 0.25);

    // Gentle warm-paper fade only when dimmed in Focus Mode
    if (uDim > 0.001) {
      vec3 warmPaperLinear = vec3(0.922, 0.913, 0.878);
      color = mix(color, warmPaperLinear, uDim * 0.58);
    }

    gl_FragColor = vec4(color, tex.a * uOpacity);
    #include <colorspace_fragment>
  }
`;

export function createClothMaterial(texture: THREE.Texture, pinMode = 0): THREE.ShaderMaterial {
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.anisotropy = 4;

  return new THREE.ShaderMaterial({
    vertexShader: CLOTH_VERTEX_SHADER,
    fragmentShader: CLOTH_FRAGMENT_SHADER,
    transparent: true,
    depthWrite: true,
    side: THREE.DoubleSide,
    uniforms: {
      uMap: { value: texture },
      uTime: { value: 0 },
      uHover: { value: 0 },
      uVelocity: { value: 0 },
      uPointerUv: { value: new THREE.Vector2(0.5, 0.5) },
      uDropProgress: { value: 0 },
      uPinMode: { value: pinMode },
      uOpacity: { value: 1 },
      uDim: { value: 0 },
    },
  });
}
