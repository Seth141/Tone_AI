'use client';

import { motion, type HTMLMotionProps } from 'framer-motion';
import { forwardRef } from 'react';

interface GlassCardProps extends HTMLMotionProps<'div'> {
  variant?: 'default' | 'small' | 'solid';
  glow?: boolean;
  lift?: boolean;
}

export const GlassCard = forwardRef<HTMLDivElement, GlassCardProps>(
  ({ variant = 'default', glow = false, lift = false, className = '', children, ...props }, ref) => {
    const base =
      variant === 'small'
        ? 'glass-card-sm'
        : variant === 'solid'
        ? 'bg-cream-100 border border-[rgba(0,0,0,0.08)] rounded-[var(--radius-lg)]'
        : 'glass-card';

    return (
      <motion.div
        ref={ref}
        whileHover={lift ? { y: -2, boxShadow: '0 8px 32px rgba(0,0,0,0.1)' } : undefined}
        transition={{ type: 'spring', stiffness: 400, damping: 30 }}
        className={`${base} ${glow ? 'animate-glow-pulse' : ''} ${className}`}
        {...props}
      >
        {children}
      </motion.div>
    );
  }
);

GlassCard.displayName = 'GlassCard';
