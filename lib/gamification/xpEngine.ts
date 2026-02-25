type XPSource =
  | 'workout'
  | 'sleep_consistency'
  | 'hydration'
  | 'nutrition_log'
  | 'form_quality'
  | 'streak_bonus'
  | 'quest_complete'
  | 'onboarding';

const BASE_XP: Record<XPSource, number> = {
  workout: 25,
  sleep_consistency: 10,
  hydration: 8,
  nutrition_log: 12,
  form_quality: 15,
  streak_bonus: 20,
  quest_complete: 50,
  onboarding: 50,
};

export function calculateXP(source: XPSource, multiplier: number = 1): number {
  return Math.round(BASE_XP[source] * multiplier);
}

export function calculateFormBonus(formScore: number): number {
  if (formScore >= 95) return calculateXP('form_quality', 2);
  if (formScore >= 85) return calculateXP('form_quality', 1.5);
  if (formScore >= 75) return calculateXP('form_quality', 1);
  if (formScore >= 60) return calculateXP('form_quality', 0.5);
  return 0;
}

export function calculateStreakBonus(streakDays: number): number {
  if (streakDays >= 365) return calculateXP('streak_bonus', 5);
  if (streakDays >= 100) return calculateXP('streak_bonus', 3);
  if (streakDays >= 30) return calculateXP('streak_bonus', 2);
  if (streakDays >= 7) return calculateXP('streak_bonus', 1.5);
  if (streakDays >= 3) return calculateXP('streak_bonus', 1);
  return 0;
}

export function xpForLevel(level: number): number {
  return Math.floor(100 * Math.pow(1.15, level - 1));
}

export function getLevelFromTotalXP(totalXP: number): { level: number; remainingXP: number } {
  let level = 1;
  let remaining = totalXP;

  while (remaining >= xpForLevel(level)) {
    remaining -= xpForLevel(level);
    level++;
  }

  return { level, remainingXP: remaining };
}

export function generateWeeklyQuests(userLevel: number) {
  const quests = [
    {
      id: `weekly-workouts-${Date.now()}`,
      title: 'Workout Warrior',
      description: 'Complete 4 workouts this week',
      xpReward: 100,
      progress: 0,
      target: 4,
      type: 'weekly' as const,
      expiresAt: getWeekEnd(),
    },
    {
      id: `weekly-hydration-${Date.now()}`,
      title: 'Stay Hydrated',
      description: 'Hit hydration goal 5 days this week',
      xpReward: 60,
      progress: 0,
      target: 5,
      type: 'weekly' as const,
      expiresAt: getWeekEnd(),
    },
    {
      id: `weekly-form-${Date.now()}`,
      title: 'Perfect Form',
      description: 'Score 85%+ form on 3 exercises',
      xpReward: 80,
      progress: 0,
      target: 3,
      type: 'weekly' as const,
      expiresAt: getWeekEnd(),
    },
  ];

  if (userLevel >= 10) {
    quests.push({
      id: `weekly-pr-${Date.now()}`,
      title: 'Push Limits',
      description: 'Set a new personal record',
      xpReward: 120,
      progress: 0,
      target: 1,
      type: 'weekly' as const,
      expiresAt: getWeekEnd(),
    });
  }

  return quests;
}

function getWeekEnd(): string {
  const now = new Date();
  const daysUntilSunday = 7 - now.getDay();
  const endOfWeek = new Date(now);
  endOfWeek.setDate(now.getDate() + daysUntilSunday);
  endOfWeek.setHours(23, 59, 59, 999);
  return endOfWeek.toISOString();
}
