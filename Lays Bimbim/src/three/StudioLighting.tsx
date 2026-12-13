import { ContactShadows, Environment, Lightformer } from '@react-three/drei';

interface StudioLightingProps {
  showShadow?: boolean;
  shadowY?: number;
}

/**
 * Lightweight procedural studio lighting using <Environment resolution={256} frames={1}>
 * and geometric <Lightformer> panels (no heavy external .hdr downloads).
 */
export function StudioLighting({ showShadow = true, shadowY = -1.55 }: StudioLightingProps) {
  return (
    <>
      <ambientLight intensity={0.45} />
      <directionalLight position={[4, 6, 5]} intensity={1.4} castShadow />
      <directionalLight position={[-4, -2, -3]} intensity={0.55} color="#ffd200" />

      <Environment resolution={256} frames={1}>
        <Lightformer
          form="rect"
          intensity={2.8}
          color="#ffffff"
          position={[0, 4, 4]}
          scale={[6, 3, 1]}
          target={[0, 0, 0]}
        />
        <Lightformer
          form="rect"
          intensity={1.6}
          color="#ffe6a3"
          position={[-4, 1, 2]}
          scale={[4, 5, 1]}
          target={[0, 0, 0]}
        />
        <Lightformer
          form="ring"
          intensity={1.4}
          color="#ff9b85"
          position={[4, -1, -2]}
          scale={[4, 4, 1]}
          target={[0, 0, 0]}
        />
      </Environment>

      {showShadow && (
        <ContactShadows
          position={[0, shadowY, 0]}
          opacity={0.48}
          scale={8}
          blur={2.4}
          far={4}
        />
      )}
    </>
  );
}
