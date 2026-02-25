'use client';

import { motion } from 'framer-motion';
import { forwardRef, type ButtonHTMLAttributes } from 'react';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
  sandOnClick?: boolean;
}

const variants = {
  primary:
    'bg-ink-900 text-cream-50 border border-ink-900 hover:bg-ink-700 active:bg-ink-900 shadow-sm',
  secondary:
    'bg-cream-100 border border-ink-900/10 text-ink-700 hover:bg-cream-200 hover:border-ink-900/15',
  ghost:
    'bg-transparent text-ink-500 hover:text-ink-900 hover:bg-cream-100',
};

const sizes = {
  sm: 'px-3 py-1.5 text-xs rounded-lg gap-1.5',
  md: 'px-5 py-2.5 text-sm rounded-xl gap-2',
  lg: 'px-8 py-3.5 text-base rounded-2xl gap-2',
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    { variant = 'primary', size = 'md', loading, disabled, sandOnClick = false, className = '', children, onClick, ...props },
    ref
  ) => {
    const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
      void sandOnClick;
      onClick?.(e);
    };

    return (
      <motion.button
        ref={ref}
        whileTap={{ scale: 0.95, y: 1 }}
        whileHover={{ scale: 1.01, y: -1 }}
        transition={{ type: 'spring', stiffness: 760, damping: 22, mass: 0.45 }}
        className={`
          inline-flex items-center justify-center font-medium transition-colors select-none
          disabled:opacity-40 disabled:pointer-events-none
          ${variants[variant]} ${sizes[size]} ${className}
        `}
        disabled={disabled || loading}
        onClick={handleClick}
        {...(props as React.ComponentPropsWithoutRef<typeof motion.button>)}
      >
        {loading && (
          <span className="w-3.5 h-3.5 border-2 border-current border-t-transparent rounded-full animate-spin" />
        )}
        {children}
      </motion.button>
    );
  }
);

Button.displayName = 'Button';
