'use client';

import { type ReactNode } from 'react';
import { DitherOverlay } from '@/components/motion/DitherOverlay';

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <>
      <DitherOverlay />
      <div style={{ position: 'relative', zIndex: 2, minHeight: '100vh' }}>
        {children}
      </div>
    </>
  );
}
