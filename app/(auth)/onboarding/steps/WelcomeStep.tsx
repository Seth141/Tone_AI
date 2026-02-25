'use client';

import { motion } from 'framer-motion';
import { useOnboardingStore } from '@/store/onboardingStore';
import { Button } from '@/components/ui/Button';
import { DotText } from '@/components/ui/DotText';
import { RunningManDots } from '@/components/motion/RunningManDots';

const EASE = [0.22, 1, 0.36, 1] as const;

export function WelcomeStep() {
  const nextStep = useOnboardingStore((s) => s.nextStep);

  return (
    <div className="text-center space-y-10">

      {/* ── Running man hero ───────────────────────────────── */}
      <motion.div
        initial={{ scale: 0.6, opacity: 0 }}
        animate={{ scale: 1,   opacity: 1 }}
        transition={{ delay: 0.1, duration: 0.65, ease: EASE }}
        className="flex flex-col items-center gap-3"
      >
        {/* Dot-matrix frame */}
        <div
          className="relative mx-auto flex items-center justify-center rounded-3xl"
          style={{
            width:      120,
            height:     120,
            background: 'var(--cream-200)',
            border:     '1px solid var(--border)',
            boxShadow:  '0 4px 24px rgba(0,0,0,0.06)',
          }}
        >
          {/* Subtle scanline overlay inside the frame */}
          <div
            aria-hidden="true"
            style={{
              position:        'absolute',
              inset:           0,
              borderRadius:    'inherit',
              backgroundImage: 'repeating-linear-gradient(0deg, transparent, transparent 3px, rgba(0,0,0,0.025) 3px, rgba(0,0,0,0.025) 4px)',
              pointerEvents:   'none',
              zIndex:          1,
            }}
          />
          {/* Running man — centred in the frame */}
          <div style={{ position: 'relative', zIndex: 2, marginTop: 10 }}>
            <RunningManDots size={82} speed={0.65} />
          </div>
        </div>

        {/* ACTIVE indicator dot */}
        <motion.div
          animate={{ opacity: [0.4, 1, 0.4] }}
          transition={{ repeat: Infinity, duration: 1.8, ease: 'easeInOut' }}
          className="w-1.5 h-1.5 rounded-full"
          style={{ background: 'var(--ink-500)' }}
        />
      </motion.div>

      {/* ── Copy ───────────────────────────────────────────── */}
      <div className="space-y-3">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y:  0 }}
          transition={{ delay: 0.38, ease: EASE }}
        >
          <DotText as="h1" size="3xl" glow className="text-ink-900">
            Glass Fitness
          </DotText>
        </motion.div>

        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y:  0 }}
          transition={{ delay: 0.52, ease: EASE }}
          className="text-ink-500 text-sm leading-relaxed max-w-xs mx-auto"
        >
          AI-powered training. Real-time form analysis.
          Watch your progress crystallise over time.
        </motion.p>
      </div>

      {/* ── CTA ────────────────────────────────────────────── */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.72, ease: EASE }}
      >
        <Button
          size="lg"
          onClick={nextStep}
          className="w-full max-w-xs font-dot uppercase tracking-widest"
        >
          Begin
        </Button>
      </motion.div>
    </div>
  );
}
