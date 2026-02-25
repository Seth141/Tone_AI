import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { HydrationEntry } from '@/types';

interface HydrationState {
  entries: HydrationEntry[];
  dailyGoalMl: number;
  streak: number;
  lastStreakDate: string | null;
  resetHydrationData: () => void;
  addEntry: (amountMl: number) => void;
  setDailyGoal: (ml: number) => void;
  getTodayTotal: () => number;
  getTodayProgress: () => number;
  updateStreak: () => void;
}

function getDateKey(date: Date = new Date()): string {
  return date.toISOString().split('T')[0];
}

export const useHydrationStore = create<HydrationState>()(
  persist(
    (set, get) => ({
      entries: [],
      dailyGoalMl: 2500,
      streak: 0,
      lastStreakDate: null,

      resetHydrationData: () =>
        set({
          entries: [],
          dailyGoalMl: 2500,
          streak: 0,
          lastStreakDate: null,
        }),

      addEntry: (amountMl) => {
        const entry: HydrationEntry = {
          id: crypto.randomUUID(),
          amountMl,
          timestamp: new Date().toISOString(),
        };
        set((state) => ({ entries: [...state.entries, entry] }));
        get().updateStreak();
      },

      setDailyGoal: (ml) => set({ dailyGoalMl: ml }),

      getTodayTotal: () => {
        const today = getDateKey();
        return get()
          .entries.filter((e) => e.timestamp.startsWith(today))
          .reduce((sum, e) => sum + e.amountMl, 0);
      },

      getTodayProgress: () => {
        const state = get();
        const total = state.getTodayTotal();
        return Math.min(total / state.dailyGoalMl, 1);
      },

      updateStreak: () => {
        const state = get();
        const today = getDateKey();
        const todayTotal = state.getTodayTotal();

        if (todayTotal >= state.dailyGoalMl * 0.8) {
          if (state.lastStreakDate === today) return;

          const yesterday = new Date();
          yesterday.setDate(yesterday.getDate() - 1);
          const yesterdayKey = getDateKey(yesterday);

          set({
            streak: state.lastStreakDate === yesterdayKey ? state.streak + 1 : 1,
            lastStreakDate: today,
          });
        }
      },
    }),
    { name: 'glass-fitness-hydration' }
  )
);
