'use client';

import { type ReactNode } from 'react';
import { cn } from '@/lib/utils/cn';

type DotTextTag = 'h1' | 'h2' | 'h3' | 'h4' | 'p' | 'span' | 'div';

interface DotTextProps {
  as?: DotTextTag;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl' | '3xl';
  glow?: boolean;
  scanlines?: boolean;
  className?: string;
  children: ReactNode;
}

const sizes: Record<NonNullable<DotTextProps['size']>, string> = {
  xs:  'text-[10px] tracking-[0.12em]',
  sm:  'text-xs tracking-[0.1em]',
  md:  'text-sm tracking-[0.08em]',
  lg:  'text-base tracking-[0.07em]',
  xl:  'text-xl tracking-[0.06em]',
  '2xl': 'text-2xl tracking-[0.05em]',
  '3xl': 'text-3xl tracking-[0.04em]',
};

export function DotText({
  as: Tag = 'span',
  size = 'md',
  glow = false,
  scanlines = false,
  className,
  children,
}: DotTextProps) {
  return (
    <Tag
      className={cn(
        'font-dot font-medium',
        sizes[size],
        glow && 'dot-glow',
        scanlines && 'relative overflow-hidden',
        className
      )}
      style={
        scanlines
          ? {
              backgroundImage:
                'repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,0,0,0.015) 2px, rgba(0,0,0,0.015) 4px)',
            }
          : undefined
      }
    >
      {children}
    </Tag>
  );
}
