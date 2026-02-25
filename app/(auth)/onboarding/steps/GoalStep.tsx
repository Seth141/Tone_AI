'use client';

import { motion } from 'framer-motion';
import { useOnboardingStore } from '@/store/onboardingStore';
import { Button } from '@/components/ui/Button';
import { DotText } from '@/components/ui/DotText';
import type { FitnessGoal } from '@/types';

const EASE = [0.22, 1, 0.36, 1] as const;

const GOALS: { id: FitnessGoal; label: string; desc: string; path: string }[] = [
  {
    id: 'lose_fat',
    label: 'Lose Fat',
    desc:  'Burn calories and lean out',
    path:  'M17.657 18.657A8 8 0 016.343 7.343S7 9 9 10c0-2 .5-5 2.986-7C14 5 16.09 5.777 17.656 7.343A7.975 7.975 0 0120 13a7.975 7.975 0 01-2.343 5.657z',
  },
  {
    id: 'build_muscle',
    label: 'Build Muscle',
    desc:  'Gain strength and size',
    path:  'M13 10V3L4 14h7v7l9-11h-7z',
  },
  {
    id: 'improve_endurance',
    label: 'Endurance',
    desc:  'Go longer and harder',
    path:  'M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z',
  },
  {
    id: 'general_fitness',
    label: 'General Fitness',
    desc:  'All-around wellness',
    path:  'M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z',
  },
  {
    id: 'flexibility',
    label: 'Flexibility',
    desc:  'Move better, feel better',
    path:  'M14 10h4.764a2 2 0 011.789 2.894l-3.5 7A2 2 0 0115.263 21h-4.017a2 2 0 01-.632-.103l-2.828-.94',
  },
];

const container = {
  hidden: {},
  show:   { transition: { staggerChildren: 0.07, delayChildren: 0.1 } },
};
const item = {
  hidden: { opacity: 0, x: -16 },
  show:   { opacity: 1, x: 0, transition: { ease: EASE, duration: 0.4 } },
};

export function GoalStep() {
  const { goal, setGoal, nextStep, prevStep } = useOnboardingStore();

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ ease: EASE, duration: 0.4 }}
        className="space-y-1"
      >
        <DotText as="h2" size="2xl" className="text-ink-900">What&apos;s your goal?</DotText>
        <p className="text-ink-500 text-sm">This helps us personalise your experience.</p>
      </motion.div>

      <motion.div
        className="grid gap-2.5"
        variants={container}
        initial="hidden"
        animate="show"
      >
        {GOALS.map((g) => (
          <motion.button
            key={g.id}
            variants={item}
            onClick={() => setGoal(g.id)}
            whileTap={{ scale: 0.98 }}
            className="w-full text-left rounded-2xl border transition-all p-4"
            style={{
              background:   goal === g.id ? 'var(--cream-200)' : 'var(--cream-100)',
              borderColor:  goal === g.id ? 'var(--ink-900)' : 'var(--border)',
              boxShadow:    goal === g.id ? '0 2px 12px rgba(0,0,0,0.07)' : 'none',
            }}
          >
            <div className="flex items-center gap-4">
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                style={{ background: goal === g.id ? 'var(--ink-900)' : 'var(--cream-300)' }}
              >
                <svg
                  className="w-5 h-5"
                  style={{ color: goal === g.id ? 'var(--cream-50)' : 'var(--ink-500)' }}
                  fill="none" viewBox="0 0 24 24"
                  stroke="currentColor" strokeWidth={1.5}
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d={g.path} />
                </svg>
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium" style={{ color: 'var(--foreground)' }}>{g.label}</p>
                <p className="text-xs" style={{ color: 'var(--foreground-muted)' }}>{g.desc}</p>
              </div>
              {goal === g.id && (
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: 'spring', stiffness: 500, damping: 24 }}
                  className="w-5 h-5 rounded-full flex items-center justify-center shrink-0"
                  style={{ background: 'var(--ink-900)' }}
                >
                  <svg className="w-3 h-3" style={{ color: 'var(--cream-50)' }} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                  </svg>
                </motion.div>
              )}
            </div>
          </motion.button>
        ))}
      </motion.div>

      <motion.div
        className="flex gap-3"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5, duration: 0.4 }}
      >
        <Button variant="ghost"    onClick={prevStep} className="flex-1" sandOnClick={false}>Back</Button>
        <Button variant="primary"  onClick={nextStep} disabled={!goal} className="flex-1">Continue</Button>
      </motion.div>
    </div>
  );
}
