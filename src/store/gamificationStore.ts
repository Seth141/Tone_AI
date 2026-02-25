import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Badge, Quest } from "../types";
import { asyncStorage } from "./persist";

interface GamificationState {
  xp: number;
  level: number;
  prestige: number;
  badges: Badge[];
  quests: Quest[];
  currentStreak: number;
  longestStreak: number;
  lastActiveDate: string | null;
  addXP: (amount: number) => void;
  getXPForLevel: (level: number) => number;
  unlockBadge: (badge: Omit<Badge, "unlockedAt">) => void;
  hasBadge: (badgeId: string) => boolean;
  recordActivity: () => void;
}

function xpForLevel(level: number): number {
  return Math.floor(100 * Math.pow(1.15, level - 1));
}

export const useGamificationStore = create<GamificationState>()(
  persist(
    (set, get) => ({
      xp: 0,
      level: 1,
      prestige: 0,
      badges: [],
      quests: [],
      currentStreak: 0,
      longestStreak: 0,
      lastActiveDate: null,
      addXP: (amount) =>
        set((state) => {
          let newXP = state.xp + amount;
          let newLevel = state.level;
          let newPrestige = state.prestige;
          while (newXP >= xpForLevel(newLevel)) {
            newXP -= xpForLevel(newLevel);
            newLevel++;
            if (newLevel > 100) {
              newLevel = 1;
              newPrestige++;
            }
          }
          return { xp: newXP, level: newLevel, prestige: newPrestige };
        }),
      getXPForLevel: (level) => xpForLevel(level),
      unlockBadge: (badge) =>
        set((state) => {
          if (state.badges.some((b) => b.id === badge.id)) return state;
          return { badges: [...state.badges, { ...badge, unlockedAt: new Date().toISOString() }] };
        }),
      hasBadge: (badgeId) => get().badges.some((b) => b.id === badgeId),
      recordActivity: () =>
        set((state) => {
          const today = new Date().toISOString().split("T")[0];
          if (state.lastActiveDate === today) return state;
          const yesterday = new Date();
          yesterday.setDate(yesterday.getDate() - 1);
          const yesterdayKey = yesterday.toISOString().split("T")[0];
          const streak = state.lastActiveDate === yesterdayKey ? state.currentStreak + 1 : 1;
          return {
            lastActiveDate: today,
            currentStreak: streak,
            longestStreak: Math.max(streak, state.longestStreak),
          };
        }),
    }),
    { name: "glass-fitness-gamification-rn", storage: asyncStorage },
  ),
);
