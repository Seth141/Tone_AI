'use client';

import { motion } from 'framer-motion';
import { useOnboardingStore } from '@/store/onboardingStore';
import { Button } from '@/components/ui/Button';
import { DotText } from '@/components/ui/DotText';

const EASE = [0.22, 1, 0.36, 1] as const;

const PLAN_FEATURES = [
  { label: 'Personalised workouts', desc: 'Based on your goals and level' },
  { label: 'Progressive overload',  desc: 'Smart weight recommendations'  },
  { label: 'Form analysis',         desc: 'Real-time AI feedback'          },
  { label: 'Recovery tracking',     desc: 'Sleep, hydration, and energy'   },
  { label: 'Gamification',          desc: 'XP, badges, and streaks'        },
] as const;

const GOAL_LABELS: Record<string, string> = {
  lose_fat:          'Fat Loss',
  build_muscle:      'Muscle Building',
  improve_endurance: 'Endurance',
  general_fitness:   'General Fitness',
  flexibility:       'Flexibility',
};

export function PlanStep() {
  const { nextStep, prevStep, goal, workoutsPerWeek } = useOnboardingStore();
  const goalLabel = GOAL_LABELS[goal ?? 'general_fitness'];

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ ease: EASE, duration: 0.4 }}
        className="space-y-1"
      >
        <DotText as="h2" size="2xl" className="text-ink-900">Your plan</DotText>
        <p className="text-ink-500 text-sm">Here&apos;s what we&apos;ve built for you.</p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, scale: 0.97 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.12, ease: EASE, duration: 0.45 }}
        className="rounded-2xl border p-5 space-y-4"
        style={{ background: 'var(--cream-100)', borderColor: 'var(--border)' }}
      >
        {/* Stats row */}
        <div className="flex gap-4">
          <div className="flex-1 rounded-xl p-3 text-center" style={{ background: 'var(--cream-200)' }}>
            <DotText size="xs" className="text-ink-400 block mb-1">Focus</DotText>
            <p className="text-sm font-semibold" style={{ color: 'var(--foreground)' }}>{goalLabel}</p>
          </div>
          <div className="flex-1 rounded-xl p-3 text-center" style={{ background: 'var(--cream-200)' }}>
            <DotText size="xs" className="text-ink-400 block mb-1">Schedule</DotText>
            <p className="text-sm font-semibold" style={{ color: 'var(--foreground)' }}>{workoutsPerWeek}× / week</p>
          </div>
        </div>

        {/* Divider */}
        <div style={{ height: 1, background: 'var(--border)' }} />

        {/* Features */}
        <div className="space-y-3">
          {PLAN_FEATURES.map((f, i) => (
            <motion.div
              key={f.label}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1,  x: 0  }}
              transition={{ delay: 0.25 + i * 0.08, ease: EASE }}
              className="flex items-start gap-3"
            >
              <div
                className="w-5 h-5 rounded-md flex items-center justify-center shrink-0 mt-0.5"
                style={{ background: 'var(--ink-900)' }}
              >
                <svg className="w-3 h-3" style={{ color: 'var(--cream-50)' }} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <div>
                <p className="text-sm font-medium" style={{ color: 'var(--foreground)' }}>{f.label}</p>
                <p className="text-xs" style={{ color: 'var(--foreground-muted)' }}>{f.desc}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </motion.div>

      <motion.div
        className="flex gap-3"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.7, duration: 0.4 }}
      >
        <Button variant="ghost"   onClick={prevStep} className="flex-1" sandOnClick={false}>Back</Button>
        <Button variant="primary" onClick={nextStep} className="flex-1">Looks good</Button>
      </motion.div>
    </div>
  );
}
