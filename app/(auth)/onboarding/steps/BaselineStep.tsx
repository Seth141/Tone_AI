'use client';

import { motion } from 'framer-motion';
import { useOnboardingStore } from '@/store/onboardingStore';
import { Button } from '@/components/ui/Button';
import { DotText } from '@/components/ui/DotText';

const EASE = [0.22, 1, 0.36, 1] as const;

const FITNESS_LEVELS = [
  { value: 1, label: 'Beginner',     desc: 'New to working out'        },
  { value: 2, label: 'Novice',       desc: '< 6 months training'       },
  { value: 3, label: 'Intermediate', desc: '1–3 years training'        },
  { value: 4, label: 'Advanced',     desc: '3–5 years consistent'      },
  { value: 5, label: 'Elite',        desc: '5+ years, competition ready' },
] as const;

const WEEKLY_OPTIONS = [1, 2, 3, 4, 5, 6, 7] as const;

const container = {
  hidden: {},
  show:   { transition: { staggerChildren: 0.06, delayChildren: 0.12 } },
};
const row = {
  hidden: { opacity: 0, x: -14 },
  show:   { opacity: 1, x: 0, transition: { ease: EASE, duration: 0.38 } },
};

export function BaselineStep() {
  const { fitnessLevel, workoutsPerWeek, setBaseline, nextStep, prevStep, experienceYears } =
    useOnboardingStore();

  return (
    <div className="space-y-7">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ ease: EASE, duration: 0.4 }}
        className="space-y-1"
      >
        <DotText as="h2" size="2xl" className="text-ink-900">Your baseline</DotText>
        <p className="text-ink-500 text-sm">Help us calibrate your starting point.</p>
      </motion.div>

      <div className="space-y-5">
        {/* Fitness level */}
        <div>
          <DotText size="xs" className="text-ink-400 mb-2 block uppercase tracking-widest">
            Fitness Level
          </DotText>
          <motion.div
            className="grid gap-2"
            variants={container}
            initial="hidden"
            animate="show"
          >
            {FITNESS_LEVELS.map((fl) => (
              <motion.button
                key={fl.value}
                variants={row}
                onClick={() => setBaseline({ fitnessLevel: fl.value, experienceYears, workoutsPerWeek })}
                whileTap={{ scale: 0.98 }}
                className="w-full text-left rounded-xl border p-3 transition-all"
                style={{
                  background:  fitnessLevel === fl.value ? 'var(--cream-200)' : 'var(--cream-100)',
                  borderColor: fitnessLevel === fl.value ? 'var(--ink-700)'   : 'var(--border)',
                }}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium" style={{ color: 'var(--foreground)' }}>{fl.label}</p>
                    <p className="text-xs" style={{ color: 'var(--foreground-muted)' }}>{fl.desc}</p>
                  </div>
                  <div
                    className="w-3.5 h-3.5 rounded-full border-2 transition-all"
                    style={{
                      borderColor: fitnessLevel === fl.value ? 'var(--ink-700)' : 'var(--ink-200)',
                      background:  fitnessLevel === fl.value ? 'var(--ink-700)' : 'transparent',
                    }}
                  />
                </div>
              </motion.button>
            ))}
          </motion.div>
        </div>

        {/* Workouts per week */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5, ease: EASE }}
        >
          <DotText size="xs" className="text-ink-400 mb-2 block uppercase tracking-widest">
            Workouts per week
          </DotText>
          <div className="flex gap-2">
            {WEEKLY_OPTIONS.map((n) => (
              <button
                key={n}
                onClick={() => setBaseline({ fitnessLevel, experienceYears, workoutsPerWeek: n })}
                className="flex-1 h-10 rounded-lg text-sm font-medium transition-all"
                style={{
                  background:  workoutsPerWeek === n ? 'var(--ink-900)'   : 'var(--cream-200)',
                  color:       workoutsPerWeek === n ? 'var(--cream-50)'  : 'var(--ink-500)',
                  border:      `1px solid ${workoutsPerWeek === n ? 'var(--ink-900)' : 'var(--border)'}`,
                }}
              >
                {n}
              </button>
            ))}
          </div>
        </motion.div>
      </div>

      <motion.div
        className="flex gap-3"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.6, duration: 0.4 }}
      >
        <Button variant="ghost"   onClick={prevStep} className="flex-1" sandOnClick={false}>Back</Button>
        <Button variant="primary" onClick={nextStep} className="flex-1">Continue</Button>
      </motion.div>
    </div>
  );
}
