import type { UserWorkout } from "../../types";

interface OverloadRecommendation {
  recommendedWeight: number;
  fatigueAdjustment: number;
  shouldDeload: boolean;
  readinessScore: number;
  message: string;
}

function detectDeload(workouts: UserWorkout[]): boolean {
  if (workouts.length < 12) return false;
  const recentSessions = workouts.slice(0, 12);
  const decliningForm = recentSessions.filter((w) => w.formScore < 65).length >= 4;
  return decliningForm && recentSessions.length >= 12;
}

function calculateFatigue(workouts: UserWorkout[], energyScore: number): number {
  const recentCount = workouts.filter((w) => {
    const daysDiff = (Date.now() - new Date(w.completedAt).getTime()) / (1000 * 60 * 60 * 24);
    return daysDiff <= 3;
  }).length;

  let adjustment = 0;
  if (recentCount >= 3) adjustment -= 2.5;
  else if (recentCount >= 2) adjustment -= 1.25;
  if (energyScore < 40) adjustment -= 2.5;
  else if (energyScore < 60) adjustment -= 1.25;
  return adjustment;
}

export function calculateProgressiveOverload(
  recentWorkouts: UserWorkout[],
  energyScore: number = 70,
): OverloadRecommendation {
  if (recentWorkouts.length === 0) {
    return {
      recommendedWeight: 0,
      fatigueAdjustment: 0,
      shouldDeload: false,
      readinessScore: 80,
      message: "Start with a comfortable weight to establish your baseline.",
    };
  }

  const last = recentWorkouts[0];
  const avgFormScore =
    recentWorkouts.slice(0, 5).reduce((s, w) => s + w.formScore, 0) /
    Math.min(recentWorkouts.length, 5);
  const recentWeights = recentWorkouts.slice(0, 6).map((w) => w.weight);
  const isPlateaued = recentWeights.length >= 4 && new Set(recentWeights).size === 1;
  const shouldDeload = detectDeload(recentWorkouts);
  const fatigueAdjustment = calculateFatigue(recentWorkouts, energyScore);

  let readinessScore = Math.max(0, Math.min(100, energyScore + (avgFormScore - 70) * 0.3));
  let recommendedWeight = last.weight;
  let message = "Maintain current weight. Focus on form quality.";

  if (shouldDeload) {
    recommendedWeight = Math.round(last.weight * 0.6);
    readinessScore = Math.min(readinessScore, 40);
    message = "Deload week recommended. Reduce weight to 60%.";
  } else if (last.formScore >= 80 && avgFormScore >= 75 && !isPlateaued) {
    recommendedWeight = Math.round((last.weight + 2.5 + fatigueAdjustment) * 2) / 2;
    message = "Great form. Increasing weight slightly.";
  } else if (last.formScore < 60) {
    recommendedWeight = Math.round(last.weight * 0.9 * 2) / 2;
    message = "Form needs work. Reducing weight to focus on technique.";
  } else if (isPlateaued) {
    recommendedWeight = Math.round(last.weight * 1.05 * 2) / 2;
    message = "Plateau detected. Trying a small jump.";
  }

  return {
    recommendedWeight: Math.max(0, recommendedWeight),
    fatigueAdjustment,
    shouldDeload,
    readinessScore,
    message,
  };
}
