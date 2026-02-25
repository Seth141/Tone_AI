'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { GlassCard } from '@/components/ui/GlassCard';
import { Button } from '@/components/ui/Button';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { DotText } from '@/components/ui/DotText';
import { useHydrationStore } from '@/store/hydrationStore';
import { useSleepStore } from '@/store/sleepStore';

const WATER_AMOUNTS = [150, 250, 350, 500];
const EASE = [0.22, 1, 0.36, 1] as const;

const container = {
  animate: { transition: { staggerChildren: 0.07 } },
};

const item = {
  initial: { opacity: 0, y: 14 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.45, ease: EASE } },
};

export default function WellnessPage() {
  const {
    addEntry: addWater,
    getTodayTotal,
    getTodayProgress,
    dailyGoalMl,
    streak: hydrationStreak,
  } = useHydrationStore();

  const {
    addEntry: addSleep,
    getLastEntry,
    getSleepDebt,
    getConsistencyScore,
    getRecentEntries,
  } = useSleepStore();

  const [sleepHours,   setSleepHours]   = useState(7.5);
  const [sleepQuality, setSleepQuality] = useState(7);

  const todayWater   = getTodayTotal();
  const hydrationPct = getTodayProgress();
  const lastSleep    = getLastEntry();
  const sleepDebt    = getSleepDebt();
  const consistency  = getConsistencyScore();
  const recentSleep  = getRecentEntries(7);
  const maxSleep     = Math.max(...recentSleep.map((e) => e.hoursSlept), 1);

  const handleLogSleep = () => {
    const today = new Date().toISOString().split('T')[0];
    const wakeH = (23 + Math.round(sleepHours)) % 24;
    addSleep({
      date:       today,
      hoursSlept: sleepHours,
      quality:    sleepQuality,
      bedtime:    '23:00',
      wakeTime:   `${String(wakeH).padStart(2, '0')}:00`,
    });
  };

  return (
    <div className="min-h-screen px-4 py-8 md:px-8 md:py-10 max-w-2xl mx-auto animate-page-in">
      <motion.div variants={container} initial="initial" animate="animate" className="space-y-6">

        <motion.div variants={item}>
          <DotText as="h1" size="2xl" glow className="text-ink-900 mb-0.5">Wellness</DotText>
          <p className="text-sm text-ink-500">Hydration, sleep, and recovery.</p>
        </motion.div>

        {/* Hydration */}
        <motion.div variants={item}>
          <GlassCard className="p-5 space-y-4">
            <div className="flex items-end justify-between">
              <div>
                <DotText size="xs" className="text-ink-300 uppercase mb-1">Hydration</DotText>
                <DotText as="p" size="2xl" glow className="text-ink-900">
                  {todayWater}ml
                </DotText>
              </div>
              <div className="text-right">
                <DotText size="xs" className="text-ink-400">Goal {dailyGoalMl}ml</DotText>
                <DotText size="xs" className="text-ink-300">{hydrationStreak}d streak</DotText>
              </div>
            </div>

            <ProgressBar
              value={hydrationPct * 100}
              color="bg-blue-500/20"
              height={8}
            />

            <div className="grid grid-cols-4 gap-2">
              {WATER_AMOUNTS.map((ml) => (
                <Button
                  key={ml}
                  variant="secondary"
                  size="sm"
                  onClick={() => addWater(ml)}
                  className="font-dot text-[10px]"
                >
                  +{ml}
                </Button>
              ))}
            </div>
          </GlassCard>
        </motion.div>

        {/* Sleep */}
        <motion.div variants={item}>
          <GlassCard className="p-5 space-y-4">
            <div className="flex items-end justify-between">
              <div>
                <DotText size="xs" className="text-ink-300 uppercase mb-1">Sleep</DotText>
                <DotText as="p" size="2xl" glow className="text-ink-900">
                  {lastSleep ? `${lastSleep.hoursSlept}h` : '--'}
                </DotText>
              </div>
              <div className="text-right">
                <DotText size="xs" className="text-ink-400">Debt {sleepDebt.toFixed(1)}h</DotText>
                <DotText size="xs" className="text-ink-300">Consistency {Math.round(consistency)}%</DotText>
              </div>
            </div>

            {/* 7-day chart */}
            {recentSleep.length > 0 && (
              <div className="flex items-end gap-1.5 h-12">
                {recentSleep.map((entry) => (
                  <motion.div
                    key={entry.id}
                    initial={{ scaleY: 0 }}
                    animate={{ scaleY: 1 }}
                    transition={{ duration: 0.5, ease: EASE }}
                    className="flex-1 rounded-t-sm bg-ink-900/10"
                    style={{
                      height: `${(entry.hoursSlept / maxSleep) * 100}%`,
                      originY: 1,
                    }}
                    title={`${entry.hoursSlept}h — ${entry.date}`}
                  />
                ))}
              </div>
            )}

            {/* Inputs */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <DotText size="xs" className="block text-ink-300 uppercase mb-1.5">Hours</DotText>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setSleepHours((h) => Math.max(1, h - 0.5))}
                    className="w-8 h-8 rounded-lg bg-cream-200 text-ink-700 text-lg hover:bg-cream-300 transition-colors active:scale-95"
                  >
                    −
                  </button>
                  <span className="flex-1 text-center text-sm font-dot text-ink-900">{sleepHours}h</span>
                  <button
                    onClick={() => setSleepHours((h) => Math.min(14, h + 0.5))}
                    className="w-8 h-8 rounded-lg bg-cream-200 text-ink-700 text-lg hover:bg-cream-300 transition-colors active:scale-95"
                  >
                    +
                  </button>
                </div>
              </div>
              <div>
                <DotText size="xs" className="block text-ink-300 uppercase mb-1.5">Quality</DotText>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setSleepQuality((q) => Math.max(1, q - 1))}
                    className="w-8 h-8 rounded-lg bg-cream-200 text-ink-700 text-lg hover:bg-cream-300 transition-colors active:scale-95"
                  >
                    −
                  </button>
                  <span className="flex-1 text-center text-sm font-dot text-ink-900">{sleepQuality}/10</span>
                  <button
                    onClick={() => setSleepQuality((q) => Math.min(10, q + 1))}
                    className="w-8 h-8 rounded-lg bg-cream-200 text-ink-700 text-lg hover:bg-cream-300 transition-colors active:scale-95"
                  >
                    +
                  </button>
                </div>
              </div>
            </div>

            <Button
              variant="secondary"
              onClick={handleLogSleep}
              className="w-full font-dot uppercase tracking-widest"
            >
              Log Sleep
            </Button>
          </GlassCard>
        </motion.div>
      </motion.div>
    </div>
  );
}
