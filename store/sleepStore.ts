import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { SleepEntry } from '@/types';

interface SleepState {
  entries: SleepEntry[];
  targetHours: number;
  streak: number;
  lastStreakDate: string | null;
  resetSleepData: () => void;
  addEntry: (entry: Omit<SleepEntry, 'id'>) => void;
  setTarget: (hours: number) => void;
  getLastEntry: () => SleepEntry | null;
  getSleepDebt: () => number;
  getConsistencyScore: () => number;
  getRecentEntries: (days?: number) => SleepEntry[];
}

export const useSleepStore = create<SleepState>()(
  persist(
    (set, get) => ({
      entries: [],
      targetHours: 8,
      streak: 0,
      lastStreakDate: null,

      resetSleepData: () =>
        set({
          entries: [],
          targetHours: 8,
          streak: 0,
          lastStreakDate: null,
        }),

      addEntry: (entry) => {
        const full: SleepEntry = { ...entry, id: crypto.randomUUID() };
        set((state) => {
          const newEntries = [...state.entries, full].sort(
            (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
          );

          let streak = state.streak;
          let lastDate = state.lastStreakDate;

          if (entry.hoursSlept >= state.targetHours * 0.85) {
            const today = entry.date;
            if (lastDate !== today) {
              const yesterday = new Date(today);
              yesterday.setDate(yesterday.getDate() - 1);
              const yesterdayKey = yesterday.toISOString().split('T')[0];
              streak = lastDate === yesterdayKey ? streak + 1 : 1;
              lastDate = today;
            }
          }

          return { entries: newEntries, streak, lastStreakDate: lastDate };
        });
      },

      setTarget: (hours) => set({ targetHours: hours }),

      getLastEntry: () => {
        const entries = get().entries;
        return entries.length > 0 ? entries[0] : null;
      },

      getSleepDebt: () => {
        const state = get();
        const recent = state.entries.slice(0, 7);
        if (recent.length === 0) return 0;
        const avgSleep = recent.reduce((s, e) => s + e.hoursSlept, 0) / recent.length;
        return Math.max(0, state.targetHours - avgSleep) * recent.length;
      },

      getConsistencyScore: () => {
        const entries = get().entries.slice(0, 14);
        if (entries.length < 3) return 50;

        const bedtimeMinutes = entries.map((e) => {
          const [h, m] = e.bedtime.split(':').map(Number);
          return h * 60 + m;
        });

        const mean = bedtimeMinutes.reduce((s, v) => s + v, 0) / bedtimeMinutes.length;
        const variance =
          bedtimeMinutes.reduce((s, v) => s + Math.pow(v - mean, 2), 0) / bedtimeMinutes.length;
        const stdDev = Math.sqrt(variance);

        return Math.max(0, Math.min(100, 100 - stdDev / 2));
      },

      getRecentEntries: (days = 7) => get().entries.slice(0, days),
    }),
    { name: 'glass-fitness-sleep' }
  )
);
