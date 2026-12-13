import type { ReactNode } from 'react';

export interface PageSheetProps {
  children: ReactNode;
  zIndex: number;
  isFirst?: boolean;
  className?: string;
}

export function PageSheet({
  children,
  zIndex,
  isFirst = false,
  className = '',
}: PageSheetProps) {
  return (
    <div
      style={{ zIndex }}
      className={`relative ${
        isFirst
          ? ''
          : '-mt-6 overflow-x-clip rounded-t-[2rem] border-t border-white/15 shadow-[0_-24px_70px_rgba(12,0,3,0.65)] sm:-mt-8 sm:rounded-t-[2.75rem]'
      } ${className}`}
    >
      {children}
    </div>
  );
}
