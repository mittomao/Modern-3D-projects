import { Canvas } from '@react-three/fiber';
import { Sparkles } from '@react-three/drei';

export function Ambient3DCanvas() {
  return (
    <div
      className="pointer-events-none fixed inset-0 z-0 opacity-80"
      aria-hidden="true"
    >
      <Canvas
        camera={{ position: [0, 0, 8], fov: 50 }}
        dpr={[1, 1.5]}
        gl={{ alpha: true, antialias: true }}
      >
        <Sparkles
          count={65}
          scale={[16, 10, 6]}
          size={2.8}
          speed={0.35}
          opacity={0.55}
          color="#F5E2B8"
        />
        <Sparkles
          count={35}
          scale={[14, 9, 5]}
          size={3.6}
          speed={0.25}
          opacity={0.4}
          color="#FF9EB0"
        />
      </Canvas>
    </div>
  );
}
