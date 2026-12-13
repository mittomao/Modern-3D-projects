---
description: Strict 3D WebGL, Three.js / R3F v9, GLSL Shader, GSAP, and Framer Motion engineering standards for VELA.
---

# 3D WebGL & Motion Engineering Rules

## 1. GLSL Shader & Color Accuracy
- **Mandatory sRGB Color Encoding:** Whenever sampling `THREE.SRGBColorSpace` textures inside a custom `THREE.ShaderMaterial` (such as `src/shaders/clothShader.ts`), ALWAYS include `#include <colorspace_fragment>` at the end of the fragment shader. Omitting it outputs linear RGB directly and makes garments appear ~2.2x darker/muddy.
- **Additive-Only Fold Sheen:** Dynamic cloth sheen (`vSheen`) must be clamped non-negative (`max(0.0, ...)`) so folds gently catch light without darkening the garment's true color.
- **Alpha Cutouts:** Always discard fully transparent pixels (`if (tex.a < 0.03) discard;`) so WebGL depth sorting stays razor-sharp.

## 2. 60–120fps Raycasting & Performance
- **Never Raycast High-Subdivision Cloth Meshes:** Set `raycast={() => null}` on subdivided cloth geometries (`PlaneGeometry(w, h, 18, 26)`), hangers, and rail bars. Attach pointer events (`onPointerOver`, `onPointerMove`, `onPointerOut`, `onClick`) ONLY to an invisible 2-triangle hitbox (`PlaneGeometry(w, h, 1, 1)`).
- **Zero Layout Reflow in Animation Loops:** Never call `getBoundingClientRect()` inside `useFrame` or `gsap.ticker`. Cache bounding rects on `resize` / `scroll` / state transitions via refs.
- **Viewport Pausing:** Every WebGL `<Canvas>` must use `IntersectionObserver` to switch `frameloop={inView ? 'always' : 'demand'}` when scrolled offscreen.
- **Next.js SSR Safety:** When migrating to Next.js App Router, always load `Lookbook3DStage`, `TheRail3DStage`, and `VelaBag3D` via `next/dynamic` with `{ ssr: false }` and keep `<WebGLErrorBoundary>` fallbacks intact.
- **GPU Disposal:** Every manually created `BufferGeometry`, `ShaderMaterial`, and `CanvasTexture` must be disposed in a `useEffect` cleanup.

## 3. Section-Specific UX Contracts (Verified with User)
- **Lookbook 3D Runway (`Lookbook3DStage.tsx`):**
  - Keep camera distance (`z >= 5.85`) and model height (`targetH <= 2.72`) balanced so models are NEVER cropped at the top of the head or bottom of the shoes.
- **The Rail 3D (`TheRail3DStage.tsx`):**
  - **Isolated Single-Garment Hover:** Hovering 1 garment must ONLY animate that 1 garment (soft cloth ripple, gentle sway, subtle lift). The other 6 garments must remain completely still and crisp (`opacity: 1, dim: 0`).
  - **Fixed Hangers & Aligned Background:** All 7 hangers stay permanently seated on the horizontal rail bar (`y = RAIL_Y, z = 0`). Dimmed background garments in Focus Mode MUST stay at `z = 0.02, scale = 1` so perspective projection never misaligns them from their hangers.
  - **Focus Mode Dimming:** When 1 garment is highlighted in Focus Mode, smoothly fade the horizontal rail bar (`opacity -> 0.16`), all 7 hangers (`opacity -> 0.18`), and the 6 non-focused garments (`opacity -> 0.22, uDim -> 0.85`).
- **Add-to-Bag 3D (`VelaBag3D.tsx` & `AnimatedShoppingBag.tsx`):**
  - **No Double Garment on The Rail:** For `source === 'rail'`, do NOT render a duplicate 2D flying DOM image; hand off directly from the 3D rail drop into `VelaBag3D`'s `DroppingGarmentMesh`.
  - **True In-Bag Drop:** The 3D dropping garment must descend at `z = 0` strictly between the bag's front wall (`z = +0.33`) and back wall (`z = -0.33`), accompanied by anticipation mouth tilt, weighted spring bounce, puffing luxury tissue paper, and the `+1 · SIZE` micro-toast.
- **Hover Physics:** Use `gsap.quickTo` for magnetic buttons (`MagneticButton.tsx`), 3D card tilt + sheen (`PerspectiveTilt.tsx`), and contextual cursor (`LuxuryCursor.tsx`) to guarantee zero React re-renders during pointer movement.
