'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';
import { GlassCard } from '@/components/ui/GlassCard';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { Button } from '@/components/ui/Button';
import { DotText } from '@/components/ui/DotText';
import { useGamificationStore } from '@/store/gamificationStore';
import { useWorkoutStore } from '@/store/workoutStore';
import { useHydrationStore } from '@/store/hydrationStore';
import { useSleepStore } from '@/store/sleepStore';
import { useOnboardingStore } from '@/store/onboardingStore';
import { triggerSandTransition } from '@/lib/utils/sandTransitionBus';
import { useRef, useState, useEffect } from 'react';

const EASE = [0.22, 1, 0.36, 1] as const;

const container = {
  animate: { transition: { staggerChildren: 0.07, delayChildren: 0.1 } },
};

const item = {
  initial: { opacity: 0, y: 18, filter: 'blur(4px)' },
  animate: { opacity: 1, y: 0,  filter: 'blur(0px)', transition: { duration: 0.5, ease: EASE } },
};

function StatCard({ label, value, sub, color = 'bg-ink-900/20' }: {
  label: string; value: string; sub?: string; color?: string;
}) {
  return (
    <GlassCard variant="small" className="p-4 space-y-2" lift>
      <DotText size="xs" className="text-ink-300 uppercase">{label}</DotText>
      <DotText as="p" size="xl" glow className="text-ink-900">{value}</DotText>
      {sub && <p className="text-xs text-ink-500">{sub}</p>}
    </GlassCard>
  );
}

export default function DashboardPage() {
  // Gate all persisted-store reads behind `mounted` to prevent SSR/client
  // hydration mismatches (server has default values, client has localStorage).
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const { level, xp, getXPForLevel, currentStreak, badges } = useGamificationStore();
  const { history } = useWorkoutStore();
  const { getTodayProgress, streak: hydrationStreak } = useHydrationStore();
  const { getLastEntry } = useSleepStore();
  const { name } = useOnboardingStore();
  const ctaRef = useRef<HTMLDivElement>(null);

  const xpForNext      = getXPForLevel(level);
  // Use 0 / null / empty on first render so server HTML matches client HTML
  const xpPct          = mounted ? (xp / xpForNext) * 100               : 0;
  const todayHydration = mounted ? getTodayProgress()                    : 0;
  const lastSleep      = mounted ? getLastEntry()                        : null;
  const recentWorkouts = mounted ? history.slice(0, 3)                   : [];
  const displayLevel   = mounted ? level                                 : 1;
  const displayXP      = mounted ? xp                                    : 0;
  const displayStreak  = mounted ? currentStreak                         : 0;
  const displayBadges  = mounted ? badges                                : [];
  const displayName    = mounted ? name                                  : '';

  return (
    <div className="min-h-screen px-4 py-8 md:px-8 md:py-10 max-w-2xl mx-auto animate-page-in">
      <motion.div variants={container} initial="initial" animate="animate" className="space-y-6">

        {/* Header */}
        <motion.div variants={item}>
          <DotText as="h1" size="2xl" glow className="text-ink-900 mb-0.5">
            {displayName ? `Hey, ${displayName}` : 'Welcome back'}
          </DotText>
          <p className="text-sm text-ink-500">
            Lv.{displayLevel} &middot; {displayStreak}d streak
          </p>
        </motion.div>

        {/* XP Card */}
        <motion.div variants={item}>
          <GlassCard className="p-5 space-y-3">
            <div className="flex items-center justify-between">
              <DotText size="xs" className="text-ink-300 uppercase">XP Progress</DotText>
              <DotText size="xs" className="text-ink-500">
                {displayXP} / {xpForNext}
              </DotText>
            </div>
            <ProgressBar value={xpPct} color="bg-ink-900/25" height={6} />
            <div className="flex gap-2 flex-wrap">
              {displayBadges.slice(-4).map((b) => (
                <span
                  key={b.id}
                  className="text-[9px] px-2 py-0.5 rounded-full bg-cream-200 border border-[rgba(0,0,0,0.08)] text-ink-500 font-dot"
                >
                  {b.name}
                </span>
              ))}
            </div>
          </GlassCard>
        </motion.div>

        {/* Stat grid */}
        <motion.div variants={item} className="grid grid-cols-2 gap-3">
          <StatCard
            label="Hydration"
            value={`${Math.round(todayHydration * 100)}%`}
            sub={`${hydrationStreak}d streak`}
          />
          <StatCard
            label="Sleep"
            value={lastSleep ? `${lastSleep.hoursSlept}h` : '--'}
            sub={lastSleep ? `Quality ${lastSleep.quality}/10` : 'No data yet'}
          />
        </motion.div>


        {/* Recent workouts */}
        <motion.div variants={item}>
          <div className="flex items-center justify-between mb-3">
            <DotText size="sm" className="text-ink-500 uppercase">Recent</DotText>
            <Link href="/workout" className="text-xs text-ink-400 hover:text-ink-900 transition-colors font-dot">
              All workouts →
            </Link>
          </div>

          {recentWorkouts.length > 0 ? (
            <div className="space-y-2">
              {recentWorkouts.map((w) => (
                <motion.div
                  key={w.id}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.35, ease: EASE }}
                >
                  <GlassCard variant="small" className="p-4 flex items-center justify-between" lift>
                    <div>
                      <p className="text-sm font-medium text-ink-900 capitalize">
                        {w.exerciseId.replace('-', ' ')}
                      </p>
                      <p className="text-xs text-ink-400">
                        {w.sets.length} sets · {w.weight}lb · Form {w.formScore}%
                      </p>
                    </div>
                    <DotText size="xs" className="text-ink-300">
                      {new Date(w.completedAt).toLocaleDateString('en', { month: 'short', day: 'numeric' })}
                    </DotText>
                  </GlassCard>
                </motion.div>
              ))}
            </div>
          ) : (
            <GlassCard variant="small" className="p-8 text-center">
              <p className="text-sm text-ink-400">No workouts logged yet</p>
            </GlassCard>
          )}
        </motion.div>

        {/* CTA */}
        <motion.div variants={item} ref={ctaRef}>
          <Link href="/workout">
            <Button size="lg" className="w-full font-dot tracking-widest uppercase">
              Start Workout
            </Button>
          </Link>
        </motion.div>
      </motion.div>
    </div>
  );
}
