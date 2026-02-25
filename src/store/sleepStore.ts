import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { SleepEntry } from "../types";
import { makeId } from "../utils/id";
import { asyncStorage } from "./persist";

interface SleepState {
  entries: SleepEntry[];
  targetHours: number;
  streak: number;
  lastStreakDate: string | null;
  addEntry: (entry: Omit<SleepEntry, "id">) => void;
  getLastEntry: () => SleepEntry | null;
  getSleepDebt: () => number;
  getConsistencyScore: () => number;
  getRecentEntries: (days?: number) => SleepEntry[];
  resetSleepData: () => void;
}

export const useSleepStore = create<SleepState>()(
  persist(
    (set, get) => ({
      entries: [],
      targetHours: 8,
      streak: 0,
      lastStreakDate: null,
      resetSleepData: () => set({ entries: [], targetHours: 8, streak: 0, lastStreakDate: null }),
      addEntry: (entry) => {
        const full: SleepEntry = { ...entry, id: makeId("sleep") };
        set((state) => {
          const entries = [...state.entries, full].sort(
            (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime(),
          );
          return { entries };
        });
      },
      getLastEntry: () => get().entries[0] ?? null,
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
        const mins = entries.map((e) => {
          const [h, m] = e.bedtime.split(":").map(Number);
          return h * 60 + m;
        });
        const mean = mins.reduce((s, v) => s + v, 0) / mins.length;
        const variance = mins.reduce((s, v) => s + (v - mean) ** 2, 0) / mins.length;
        return Math.max(0, Math.min(100, 100 - Math.sqrt(variance) / 2));
      },
      getRecentEntries: (days = 7) => get().entries.slice(0, days),
    }),
    { name: "glass-fitness-sleep-rn", storage: asyncStorage },
  ),
);
