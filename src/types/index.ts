export type PerformanceTier = "low" | "medium" | "high";
export type EnergyZone = "green" | "yellow" | "red";

export type FitnessGoal =
  | "lose_fat"
  | "build_muscle"
  | "improve_endurance"
  | "general_fitness"
  | "flexibility";

export interface WorkoutSet {
  reps: number;
  weight: number;
  tempo: string;
  formScore: number;
  restSeconds: number;
}

export interface UserWorkout {
  id: string;
  userId: string;
  exerciseId: string;
  sets: WorkoutSet[];
  reps: number;
  weight: number;
  tempo: string;
  formScore: number;
  completedAt: string;
}

export interface HydrationEntry {
  id: string;
  amountMl: number;
  timestamp: string;
}

export interface SleepEntry {
  id: string;
  date: string;
  hoursSlept: number;
  quality: number;
  bedtime: string;
  wakeTime: string;
}

export interface Badge {
  id: string;
  name: string;
  description: string;
  icon: string;
  unlockedAt?: string;
  category: "workout" | "streak" | "milestone" | "special";
}

export interface Quest {
  id: string;
  title: string;
  description: string;
  xpReward: number;
  progress: number;
  target: number;
  type: "daily" | "weekly" | "monthly";
  expiresAt: string;
}

export interface EnergyOutput {
  score: number;
  zone: EnergyZone;
  recommendation: string;
}
