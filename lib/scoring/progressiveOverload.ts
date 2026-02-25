import type { UserWorkout } from '@/types';

interface OverloadRecommendation {
  recommendedWeight: number;
  fatigueAdjustment: number;
  shouldDeload: boolean;
  readinessScore: number;
  message: string;
}

export function calculateProgressiveOverload(
  recentWorkouts: UserWorkout[],
  energyScore: number = 70
): OverloadRecommendation {
  if (recentWorkouts.length === 0) {
    return {
      recommendedWeight: 0,
      fatigueAdjustment: 0,
      shouldDeload: false,
      readinessScore: 80,
      message: 'Start with a comfortable weight to establish your baseline.',
    };
  }

  const last = recentWorkouts[0];
  const lastWeight = last.weight;
  const lastFormScore = last.formScore;

  const avgFormScore =
    recentWorkouts.slice(0, 5).reduce((s, w) => s + w.formScore, 0) /
    Math.min(recentWorkouts.length, 5);

  const recentWeights = recentWorkouts.slice(0, 6).map((w) => w.weight);
  const isPlateaued =
    recentWeights.length >= 4 &&
    new Set(recentWeights).size === 1;

  const shouldDeload = detectDeload(recentWorkouts);

  const fatigueAdjustment = calculateFatigue(recentWorkouts, energyScore);

  let readinessScore = Math.max(0, Math.min(100, energyScore + (avgFormScore - 70) * 0.3));

  let recommendedWeight: number;
  let message: string;

  if (shouldDeload) {
    recommendedWeight = Math.round(lastWeight * 0.6);
    message = 'Deload week recommended. Reduce weight to 60%.';
    readinessScore = Math.min(readinessScore, 40);
  } else if (lastFormScore >= 80 && avgFormScore >= 75 && !isPlateaued) {
    const increment = lastWeight >= 100 ? 2.5 : lastWeight >= 40 ? 2.5 : 1.25;
    recommendedWeight = Math.round((lastWeight + increment + fatigueAdjustment) * 2) / 2;
    message = 'Great form! Increasing weight slightly.';
  } else if (lastFormScore < 60) {
    recommendedWeight = Math.round(lastWeight * 0.9 * 2) / 2;
    message = 'Form needs work. Reducing weight to focus on technique.';
  } else if (isPlateaued) {
    recommendedWeight = Math.round(lastWeight * 1.05 * 2) / 2;
    message = 'Plateau detected. Trying a small jump.';
  } else {
    recommendedWeight = Math.round((lastWeight + fatigueAdjustment) * 2) / 2;
    message = 'Maintain current weight. Focus on form quality.';
  }

  return {
    recommendedWeight: Math.max(0, recommendedWeight),
    fatigueAdjustment,
    shouldDeload,
    readinessScore,
    message,
  };
}

function detectDeload(workouts: UserWorkout[]): boolean {
  if (workouts.length < 12) return false;

  const recentSessions = workouts.slice(0, 12);
  const decliningForm =
    recentSessions.filter((w) => w.formScore < 65).length >= 4;
  const consecutiveWeeks = recentSessions.length >= 12;

  return decliningForm && consecutiveWeeks;
}

function calculateFatigue(workouts: UserWorkout[], energyScore: number): number {
  const recentCount = workouts.filter((w) => {
    const daysDiff =
      (Date.now() - new Date(w.completedAt).getTime()) / (1000 * 60 * 60 * 24);
    return daysDiff <= 3;
  }).length;

  let adjustment = 0;
  if (recentCount >= 3) adjustment -= 2.5;
  else if (recentCount >= 2) adjustment -= 1.25;

  if (energyScore < 40) adjustment -= 2.5;
  else if (energyScore < 60) adjustment -= 1.25;

  return adjustment;
}
