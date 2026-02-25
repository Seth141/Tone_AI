import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Badge, Quest } from '@/types';

interface GamificationState {
  xp: number;
  level: number;
  prestige: number;
  badges: Badge[];
  quests: Quest[];
  streakFreezeTokens: number;
  totalWorkouts: number;
  currentStreak: number;
  longestStreak: number;
  lastActiveDate: string | null;
  addXP: (amount: number, source: string) => void;
  getXPForLevel: (level: number) => number;
  getXPProgress: () => number;
  unlockBadge: (badge: Omit<Badge, 'unlockedAt'>) => void;
  hasBadge: (badgeId: string) => boolean;
  updateQuest: (questId: string, progress: number) => void;
  useStreakFreeze: () => boolean;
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
      streakFreezeTokens: 1,
      totalWorkouts: 0,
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

      getXPProgress: () => {
        const { xp, level } = get();
        return xp / xpForLevel(level);
      },

      unlockBadge: (badge) =>
        set((state) => {
          if (state.badges.some((b) => b.id === badge.id)) return state;
          return {
            badges: [
              ...state.badges,
              { ...badge, unlockedAt: new Date().toISOString() },
            ],
          };
        }),

      hasBadge: (badgeId) => get().badges.some((b) => b.id === badgeId),

      updateQuest: (questId, progress) =>
        set((state) => ({
          quests: state.quests.map((q) =>
            q.id === questId ? { ...q, progress: Math.min(progress, q.target) } : q
          ),
        })),

      useStreakFreeze: () => {
        const state = get();
        if (state.streakFreezeTokens <= 0) return false;
        set({ streakFreezeTokens: state.streakFreezeTokens - 1 });
        return true;
      },

      recordActivity: () =>
        set((state) => {
          const today = new Date().toISOString().split('T')[0];
          if (state.lastActiveDate === today) return state;

          const yesterday = new Date();
          yesterday.setDate(yesterday.getDate() - 1);
          const yesterdayKey = yesterday.toISOString().split('T')[0];

          const newStreak =
            state.lastActiveDate === yesterdayKey ? state.currentStreak + 1 : 1;

          return {
            lastActiveDate: today,
            currentStreak: newStreak,
            longestStreak: Math.max(newStreak, state.longestStreak),
          };
        }),
    }),
    { name: 'glass-fitness-gamification' }
  )
);
