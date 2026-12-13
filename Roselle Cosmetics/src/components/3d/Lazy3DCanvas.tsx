import { useEffect, useRef, useState, type ComponentProps } from 'react';
import { Canvas } from '@react-three/fiber';

export interface Lazy3DCanvasProps extends ComponentProps<typeof Canvas> {
  rootMargin?: string;
  wrapperClassName?: string;
}

export function Lazy3DCanvas({
  children,
  rootMargin = '450px 0px',
  wrapperClassName = 'h-full w-full',
  ...canvasProps
}: Lazy3DCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isNearViewport, setIsNearViewport] = useState(false);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsNearViewport(entry.isIntersecting);
      },
      { rootMargin }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [rootMargin]);

  return (
    <div ref={containerRef} className={wrapperClassName}>
      {isNearViewport && (
        <Canvas
          style={{ width: '100%', height: '100%', ...canvasProps.style }}
          {...canvasProps}
        >
          {children}
        </Canvas>
      )}
    </div>
  );
}
