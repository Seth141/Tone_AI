'use client';

import dynamic from 'next/dynamic';
import { motion } from 'framer-motion';
import { GlassCard } from '@/components/ui/GlassCard';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { DotText } from '@/components/ui/DotText';
import { useGamificationStore } from '@/store/gamificationStore';
import { useWorkoutStore } from '@/store/workoutStore';
import { useSleepStore } from '@/store/sleepStore';
import { useHydrationStore } from '@/store/hydrationStore';
import { calculateEnergy } from '@/lib/energy/calculateEnergy';
import { useIntersectionPause } from '@/lib/utils/useIntersectionPause';

const ProgressSphere = dynamic(
  () => import('@/components/three/ProgressSphere').then((m) => m.ProgressSphere),
  { ssr: false }
);

const EASE = [0.22, 1, 0.36, 1] as const;

const item = {
  initial: { opacity: 0, y: 16, filter: 'blur(4px)' },
  animate: { opacity: 1, y: 0,  filter: 'blur(0px)', transition: { duration: 0.5, ease: EASE } },
};

const container = {
  animate: { transition: { staggerChildren: 0.08, delayChildren: 0.05 } },
};

export default function ProgressPage() {
  const { level, xp, getXPForLevel, badges, currentStreak, longestStreak } = useGamificationStore();
  const { history } = useWorkoutStore();
  const { getLastEntry, getConsistencyScore, getSleepDebt } = useSleepStore();
  const { getTodayProgress, streak: hydrationStreak } = useHydrationStore();

  const lastSleep      = getLastEntry();
  const sleepDebt      = getSleepDebt();
  const consistency    = getConsistencyScore();
  const hydrationPct   = getTodayProgress();

  const energy = calculateEnergy({
    sleepScore:         lastSleep ? lastSleep.quality * 10 : 50,
    lastWorkoutStrain:  history.length > 0 ? 100 - history[0].formScore : 30,
    hydrationPct,
    nutritionAdherence: 60,
  });

  const avgFormScore =
    history.length > 0
      ? Math.round(history.slice(0, 10).reduce((s, w) => s + w.formScore, 0) / Math.min(history.length, 10))
      : 0;

  const { ref: sphereRef, isVisible: sphereVisible } = useIntersectionPause<HTMLDivElement>();

  const energyColor =
    energy.zone === 'green' ? 'bg-energy-green/20' :
    energy.zone === 'yellow' ? 'bg-energy-yellow/20' :
    'bg-energy-red/20';

  return (
    <div className="min-h-screen px-4 py-8 md:px-8 md:py-10 max-w-2xl mx-auto animate-page-in">
      <motion.div variants={container} initial="initial" animate="animate" className="space-y-6">

        <motion.div variants={item}>
          <DotText as="h1" size="2xl" glow className="text-ink-900 mb-0.5">Progress</DotText>
          <p className="text-sm text-ink-500">Your journey, crystallised.</p>
        </motion.div>

        {/* Globe */}
        <motion.div variants={item} ref={sphereRef}>
          {sphereVisible && (
            <ProgressSphere
              totalWorkouts={history.length}
              averageFormScore={avgFormScore}
              sleepConsistency={consistency}
              hydrationStreak={hydrationStreak}
              nutritionAdherence={60}
              currentStreak={currentStreak}
              personalRecords={0}
              badges={badges.length}
            />
          )}
        </motion.div>

        {/* Energy */}
        <motion.div variants={item}>
          <GlassCard className={`p-5 space-y-3 ${energyColor}`}>
            <div className="flex items-center justify-between">
              <div>
                <DotText size="xs" className="text-ink-300 uppercase mb-1">Energy</DotText>
                <DotText as="p" size="3xl" glow className="text-ink-900">{energy.score}</DotText>
              </div>
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center"
                style={{
                  background: energy.zone === 'green'
                    ? 'rgba(61,158,95,0.15)'
                    : energy.zone === 'yellow'
                    ? 'rgba(196,154,34,0.15)'
                    : 'rgba(192,80,74,0.15)',
                }}
              >
                <div
                  className="w-3 h-3 rounded-full"
                  style={{
                    background:
                      energy.zone === 'green'  ? 'var(--energy-green)' :
                      energy.zone === 'yellow' ? 'var(--energy-yellow)' :
                                                 'var(--energy-red)',
                  }}
                />
              </div>
            </div>
            <p className="text-xs text-ink-600">{energy.recommendation}</p>
          </GlassCard>
        </motion.div>

        {/* Stat grid */}
        <motion.div variants={item} className="grid grid-cols-2 gap-3">
          <GlassCard variant="small" className="p-4 space-y-2" lift>
            <DotText size="xs" className="text-ink-300 uppercase">Level</DotText>
            <DotText as="p" size="xl" glow className="text-ink-900">{level}</DotText>
            <ProgressBar value={xp} max={getXPForLevel(level)} height={3} color="bg-ink-700/20" />
          </GlassCard>
          <GlassCard variant="small" className="p-4 space-y-1" lift>
            <DotText size="xs" className="text-ink-300 uppercase">Streak</DotText>
            <DotText as="p" size="xl" glow className="text-ink-900">{currentStreak}d</DotText>
            <DotText size="xs" className="text-ink-300">Best {longestStreak}d</DotText>
          </GlassCard>
          <GlassCard variant="small" className="p-4 space-y-1" lift>
            <DotText size="xs" className="text-ink-300 uppercase">Avg Form</DotText>
            <DotText as="p" size="xl" glow className="text-ink-900">{avgFormScore}%</DotText>
            <DotText size="xs" className="text-ink-300">{history.length} workouts</DotText>
          </GlassCard>
          <GlassCard variant="small" className="p-4 space-y-1" lift>
            <DotText size="xs" className="text-ink-300 uppercase">Sleep</DotText>
            <DotText as="p" size="xl" glow className="text-ink-900">
              {lastSleep ? `${lastSleep.hoursSlept}h` : '--'}
            </DotText>
            <DotText size="xs" className="text-ink-300">Debt {sleepDebt.toFixed(1)}h</DotText>
          </GlassCard>
        </motion.div>

        {/* Badges */}
        <motion.div variants={item}>
          <DotText size="xs" className="text-ink-300 uppercase mb-3">Badges</DotText>
          {badges.length > 0 ? (
            <div className="grid grid-cols-3 gap-3">
              {badges.map((badge, i) => (
                <motion.div
                  key={badge.id}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: i * 0.06, ease: EASE }}
                >
                  <GlassCard variant="small" className="p-4 text-center space-y-2" lift>
                    <div className="w-10 h-10 mx-auto rounded-xl bg-cream-200 border border-[rgba(0,0,0,0.08)] flex items-center justify-center">
                      <svg className="w-5 h-5 text-ink-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
                      </svg>
                    </div>
                    <DotText size="xs" className="text-ink-700 truncate block">{badge.name}</DotText>
                  </GlassCard>
                </motion.div>
              ))}
            </div>
          ) : (
            <GlassCard variant="small" className="p-8 text-center">
              <p className="text-sm text-ink-400">Complete workouts to earn badges</p>
            </GlassCard>
          )}
        </motion.div>
      </motion.div>
    </div>
  );
}
