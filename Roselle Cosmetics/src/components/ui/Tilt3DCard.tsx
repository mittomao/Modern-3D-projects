import type { MouseEvent, ReactNode } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';

export interface Tilt3DCardProps {
  children: ReactNode;
  className?: string;
  maxTilt?: number;
  baseRotateZ?: number;
}

export function Tilt3DCard({
  children,
  className = '',
  maxTilt = 12,
  baseRotateZ = 0,
}: Tilt3DCardProps) {
  const mx = useMotionValue(0);
  const my = useMotionValue(0);

  const sx = useSpring(mx, { stiffness: 220, damping: 22 });
  const sy = useSpring(my, { stiffness: 220, damping: 22 });

  const rotateY = useTransform(sx, [-0.5, 0.5], [-maxTilt, maxTilt]);
  const rotateX = useTransform(sy, [-0.5, 0.5], [maxTilt, -maxTilt]);

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    mx.set((e.clientX - rect.left) / rect.width - 0.5);
    my.set((e.clientY - rect.top) / rect.height - 0.5);
  };

  const handleMouseLeave = () => {
    mx.set(0);
    my.set(0);
  };

  return (
    <div
      style={{ perspective: 1100 }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={className}
    >
      <motion.div
        style={{
          rotateX,
          rotateY,
          rotateZ: baseRotateZ,
          transformStyle: 'preserve-3d',
        }}
        whileHover={{ scale: 1.04, z: 20 }}
        transition={{ type: 'spring', stiffness: 260, damping: 22 }}
        className="h-full w-full gpu-layer"
      >
        {children}
      </motion.div>
    </div>
  );
}
