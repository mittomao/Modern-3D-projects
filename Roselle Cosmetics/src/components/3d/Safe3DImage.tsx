import { Component, Suspense, type ComponentProps, type ReactNode } from 'react';
import { Image } from '@react-three/drei';

class ImageErrorBoundary extends Component<
  { children: ReactNode; fallback?: ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback ?? null;
    }
    return this.props.children;
  }
}

export function Safe3DImage(props: ComponentProps<typeof Image>) {
  return (
    <ImageErrorBoundary>
      <Suspense fallback={null}>
        <Image {...props} />
      </Suspense>
    </ImageErrorBoundary>
  );
}
