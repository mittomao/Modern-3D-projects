'use client';

import { useEffect, useRef, useState } from 'react';

interface EditorialImageProps {
  src: string;
  alt: string;
  className?: string;
  containerClassName?: string;
  priority?: boolean;
}

/**
 * Luxury cutout image loader with warm cream editorial shimmer placeholder
 * and smooth GPU opacity/scale reveal once decoded (zero layout shift).
 */
export function EditorialImage({
  src,
  alt,
  className = '',
  containerClassName = 'w-full h-full flex items-center justify-center',
  priority = false,
}: EditorialImageProps) {
  const imgRef = useRef<HTMLImageElement | null>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    setLoaded(false);
    const img = imgRef.current;
    if (img && img.complete && img.naturalWidth > 0) {
      setLoaded(true);
    }
  }, [src]);

  return (
    <div className={`relative ${containerClassName}`}>
      {!loaded && (
        <div
          aria-hidden="true"
          className="absolute inset-4 vela-shimmer pointer-events-none transition-opacity duration-300"
        />
      )}
      <img
        ref={imgRef}
        src={src}
        alt={alt}
        loading={priority ? 'eager' : 'lazy'}
        decoding="async"
        onLoad={() => setLoaded(true)}
        onError={() => setLoaded(true)}
        className={`${className} transition-[opacity,transform,filter] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          loaded ? 'opacity-100 scale-100' : 'opacity-0 scale-[0.985]'
        }`}
      />
    </div>
  );
}
