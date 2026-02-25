import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { HydrationEntry } from "../types";
import { makeId } from "../utils/id";
import { asyncStorage } from "./persist";

interface HydrationState {
  entries: HydrationEntry[];
  dailyGoalMl: number;
  streak: number;
  lastStreakDate: string | null;
  addEntry: (amountMl: number) => void;
  getTodayTotal: () => number;
  getTodayProgress: () => number;
  resetHydrationData: () => void;
}

function getDateKey(date: Date = new Date()): string {
  return date.toISOString().split("T")[0];
}

export const useHydrationStore = create<HydrationState>()(
  persist(
    (set, get) => ({
      entries: [],
      dailyGoalMl: 2500,
      streak: 0,
      lastStreakDate: null,
      resetHydrationData: () => set({ entries: [], dailyGoalMl: 2500, streak: 0, lastStreakDate: null }),
      addEntry: (amountMl) => {
        const entry: HydrationEntry = { id: makeId("water"), amountMl, timestamp: new Date().toISOString() };
        set((s) => ({ entries: [...s.entries, entry] }));
        const state = get();
        const today = getDateKey();
        const total = state.getTodayTotal() + amountMl;
        if (total >= state.dailyGoalMl * 0.8 && state.lastStreakDate !== today) {
          const yesterday = new Date();
          yesterday.setDate(yesterday.getDate() - 1);
          const yesterdayKey = getDateKey(yesterday);
          set({
            streak: state.lastStreakDate === yesterdayKey ? state.streak + 1 : 1,
            lastStreakDate: today,
          });
        }
      },
      getTodayTotal: () => {
        const today = getDateKey();
        return get().entries.filter((e) => e.timestamp.startsWith(today)).reduce((sum, e) => sum + e.amountMl, 0);
      },
      getTodayProgress: () => {
        const state = get();
        return Math.min(state.getTodayTotal() / state.dailyGoalMl, 1);
      },
    }),
    { name: "glass-fitness-hydration-rn", storage: asyncStorage },
  ),
);
