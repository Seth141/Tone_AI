import type { SphereDataPoint } from '@/types';

interface ProgressInputs {
  totalWorkouts: number;
  averageFormScore: number;
  sleepConsistency: number;
  hydrationStreak: number;
  nutritionAdherence: number;
  currentStreak: number;
  personalRecords: number;
}

export function mapUserProgressToSphere(inputs: ProgressInputs): SphereDataPoint[] {
  const {
    totalWorkouts,
    averageFormScore,
    sleepConsistency,
    hydrationStreak,
    nutritionAdherence,
    currentStreak,
    personalRecords,
  } = inputs;

  return [
    {
      category: 'workouts',
      value: Math.min(totalWorkouts, 100),
      maxValue: 100,
      label: 'Workouts',
    },
    {
      category: 'sleep',
      value: sleepConsistency,
      maxValue: 100,
      label: 'Sleep',
    },
    {
      category: 'hydration',
      value: Math.min(hydrationStreak * 10, 100),
      maxValue: 100,
      label: 'Hydration',
    },
    {
      category: 'nutrition',
      value: nutritionAdherence,
      maxValue: 100,
      label: 'Nutrition',
    },
    {
      category: 'streaks',
      value: Math.min(currentStreak * 3, 100),
      maxValue: 100,
      label: 'Streaks',
    },
    {
      category: 'prs',
      value: Math.min(personalRecords * 10, 100),
      maxValue: 100,
      label: 'Records',
    },
  ];
}

export function calculateSphereLuminosity(dataPoints: SphereDataPoint[]): number {
  if (dataPoints.length === 0) return 0.1;
  const avg = dataPoints.reduce((s, d) => s + d.value / d.maxValue, 0) / dataPoints.length;
  return 0.1 + avg * 0.9;
}

export function getSeasonalTheme(): { primary: [number, number, number]; accent: [number, number, number] } {
  const month = new Date().getMonth();

  if (month >= 2 && month <= 4) {
    return { primary: [0.2, 0.5, 0.3], accent: [0.4, 0.8, 0.5] };
  }
  if (month >= 5 && month <= 7) {
    return { primary: [0.5, 0.4, 0.15], accent: [0.9, 0.7, 0.2] };
  }
  if (month >= 8 && month <= 10) {
    return { primary: [0.4, 0.2, 0.15], accent: [0.8, 0.4, 0.2] };
  }
  return { primary: [0.15, 0.2, 0.4], accent: [0.3, 0.5, 0.9] };
}

export function getMilestoneConstellations(totalWorkouts: number, badges: number): number {
  return Math.floor(totalWorkouts / 25) + Math.floor(badges / 5);
}
