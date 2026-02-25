'use client';

import { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useOnboardingStore } from '@/store/onboardingStore';
import { useWorkoutStore } from '@/store/workoutStore';
import { useHydrationStore } from '@/store/hydrationStore';
import { useSleepStore } from '@/store/sleepStore';
import { WelcomeStep }        from './steps/WelcomeStep';
import { WorkoutImportStep }  from './steps/WorkoutImportStep';
import { GoalStep }           from './steps/GoalStep';
import { BaselineStep }       from './steps/BaselineStep';
import { PostureStep }        from './steps/PostureStep';
import { PlanStep }           from './steps/PlanStep';
import { AccountStep }        from './steps/AccountStep';
import { BadgeStep }          from './steps/BadgeStep';
import { DotText }            from '@/components/ui/DotText';

const STEP_COMPONENTS = {
  welcome:       WelcomeStep,
  workoutImport: WorkoutImportStep,
  goals:         GoalStep,
  baseline:      BaselineStep,
  posture:       PostureStep,
  plan:          PlanStep,
  account:       AccountStep,
  badge:         BadgeStep,
} as const;

const STEP_LABELS = {
  welcome:       'Welcome',
  workoutImport: 'Import Workout',
  goals:         'Your Goal',
  baseline:      'Baseline',
  posture:       'Posture Scan',
  plan:          'Your Plan',
  account:       'Account',
  badge:         'First Badge',
} as const;

export default function OnboardingPage() {
  const { currentStep, getStepIndex, getTotalSteps, resetOnboarding, _hasHydrated } = useOnboardingStore();
  const { resetWorkoutData } = useWorkoutStore();
  const { resetHydrationData } = useHydrationStore();
  const { resetSleepData } = useSleepStore();
  const StepComponent = STEP_COMPONENTS[currentStep];
  const stepIndex     = getStepIndex();
  const totalSteps    = getTotalSteps();
  const pct           = ((stepIndex + 1) / totalSteps) * 100;

  useEffect(() => {
    if (_hasHydrated) {
      resetOnboarding();
      resetWorkoutData();
      resetHydrationData();
      resetSleepData();
    }
  }, [_hasHydrated, resetOnboarding, resetWorkoutData, resetHydrationData, resetSleepData]);

  return (
    <div className="min-h-screen flex flex-col">
      {/* ── Progress header ──────────────────────────────── */}
      <motion.div
        className="px-6 pt-8 pb-3 flex flex-col gap-2"
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      >
        {/* Track */}
        <div
          className="w-full rounded-full overflow-hidden"
          style={{ height: 2, background: 'var(--cream-200)' }}
        >
          <motion.div
            className="h-full rounded-full"
            style={{ background: 'var(--ink-700)' }}
            initial={{ width: 0 }}
            animate={{ width: `${pct}%` }}
            transition={{ type: 'spring', stiffness: 80, damping: 20 }}
          />
        </div>

        {/* Label row */}
        <div className="flex justify-between items-center">
          <DotText size="xs" className="text-ink-400">
            {STEP_LABELS[currentStep]}
          </DotText>
          <DotText size="xs" className="text-ink-300">
            {stepIndex + 1} / {totalSteps}
          </DotText>
        </div>
      </motion.div>

      {/* ── Step content ─────────────────────────────────── */}
      <div className="flex-1 flex items-center justify-center px-6 pb-10">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentStep}
            initial={{ opacity: 0, y: 24, filter: 'blur(6px)' }}
            animate={{ opacity: 1, y: 0,  filter: 'blur(0px)' }}
            exit={{    opacity: 0, y: -16, filter: 'blur(6px)' }}
            transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
            className="w-full max-w-md"
          >
            <StepComponent />
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
