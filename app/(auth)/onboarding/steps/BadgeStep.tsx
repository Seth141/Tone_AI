'use client';

import { useEffect } from 'react';
import { motion } from 'framer-motion';
import { useRouter } from 'next/navigation';
import { useOnboardingStore } from '@/store/onboardingStore';
import { useGamificationStore } from '@/store/gamificationStore';
import { ONBOARDING_COMPLETE_COOKIE } from '@/lib/constants/onboarding';
import { Button } from '@/components/ui/Button';
import { DotText } from '@/components/ui/DotText';

const EASE = [0.22, 1, 0.36, 1] as const;

export function BadgeStep() {
  const router = useRouter();
  const { completeOnboarding, name } = useOnboardingStore();
  const { unlockBadge, addXP, hasBadge } = useGamificationStore();

  useEffect(() => {
    if (!hasBadge('first-steps')) {
      unlockBadge({
        id:          'first-steps',
        name:        'First Steps',
        description: 'Completed onboarding',
        icon:        'star',
        category:    'special',
      });
      addXP(50, 'onboarding');
    }
  }, [unlockBadge, addXP, hasBadge]);

  const handleFinish = () => {
    completeOnboarding();
    // Set a persistent cookie so route guards allow app pages.
    document.cookie = `${ONBOARDING_COMPLETE_COOKIE}=1; path=/; max-age=31536000; SameSite=Lax`;
    router.push('/dashboard');
  };

  return (
    <div className="text-center space-y-8">
      {/* Badge orb */}
      <motion.div
        initial={{ scale: 0, rotate: -160 }}
        animate={{ scale: 1, rotate:    0 }}
        transition={{ type: 'spring', stiffness: 180, damping: 14, delay: 0.15 }}
        className="mx-auto w-28 h-28 rounded-3xl flex items-center justify-center"
        style={{
          background:   'var(--cream-200)',
          border:       '1px solid var(--ink-100)',
          boxShadow:    '0 8px 32px rgba(0,0,0,0.08)',
        }}
      >
        <motion.div
          animate={{ rotate: [0, 6, -6, 0] }}
          transition={{ repeat: Infinity, duration: 4, ease: 'easeInOut' }}
        >
          <svg
            className="w-14 h-14"
            style={{ color: 'var(--ink-700)' }}
            fill="none" viewBox="0 0 24 24"
            stroke="currentColor" strokeWidth={1}
          >
            <path strokeLinecap="round" strokeLinejoin="round"
              d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z"
            />
          </svg>
        </motion.div>
      </motion.div>

      {/* XP burst */}
      <motion.div
        initial={{ opacity: 0, scale: 0.7 }}
        animate={{ opacity: 1, scale: 1   }}
        transition={{ delay: 0.6, type: 'spring', stiffness: 400, damping: 20 }}
        className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full"
        style={{ background: 'var(--cream-200)', border: '1px solid var(--border)' }}
      >
        <svg className="w-3.5 h-3.5" style={{ color: 'var(--energy-yellow)' }} fill="currentColor" viewBox="0 0 24 24">
          <path d="M13 10V3L4 14h7v7l9-11h-7z" />
        </svg>
        <DotText size="xs" className="text-ink-700">+50 XP</DotText>
      </motion.div>

      <div className="space-y-3">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y:  0 }}
          transition={{ delay: 0.45, ease: EASE }}
        >
          <DotText as="h2" size="2xl" glow className="text-ink-900">Badge unlocked!</DotText>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
          className="space-y-1"
        >
          <p className="text-sm font-medium" style={{ color: 'var(--foreground)' }}>First Steps</p>
          <p className="text-xs" style={{ color: 'var(--foreground-muted)' }}>
            Welcome aboard{name ? `, ${name}` : ''}.
          </p>
        </motion.div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y:  0 }}
        transition={{ delay: 0.8, ease: EASE }}
      >
        <Button
          size="lg"
          onClick={handleFinish}
          className="w-full max-w-xs font-dot uppercase tracking-widest"
        >
          Enter Glass Fitness
        </Button>
      </motion.div>
    </div>
  );
}
