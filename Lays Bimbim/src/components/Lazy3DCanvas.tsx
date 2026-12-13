import { useEffect, useRef, useState, type ReactNode } from 'react';

interface Lazy3DCanvasProps {
  className?: string;
  children: ReactNode;
  fallback?: ReactNode;
}

/**
 * Viewport-aware wrapper for R3F <Canvas>.
 * Only mounts the WebGL context when within 450px of the viewport
 * so at most 2-3 WebGL contexts exist at any time.
 */
export function Lazy3DCanvas({ className = '', children, fallback = null }: Lazy3DCanvasProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const el = hostRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          setIsVisible(entry.isIntersecting);
        }
      },
      { rootMargin: '450px 0px' }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={hostRef} className={className}>
      {isVisible ? children : fallback}
    </div>
  );
}
