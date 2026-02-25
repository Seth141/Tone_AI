export type PerformanceTier = 'low' | 'medium' | 'high';

export type EnergyZone = 'green' | 'yellow' | 'red';

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  goal: FitnessGoal;
  level: number;
  xp: number;
  prestige: number;
  createdAt: string;
  onboardingComplete: boolean;
}

export type FitnessGoal =
  | 'lose_fat'
  | 'build_muscle'
  | 'improve_endurance'
  | 'general_fitness'
  | 'flexibility';

export interface Exercise {
  id: string;
  name: string;
  category: ExerciseCategory;
  muscleGroups: string[];
  equipment: string[];
  difficulty: 1 | 2 | 3 | 4 | 5;
}

export type ExerciseCategory = 'strength' | 'cardio' | 'flexibility' | 'balance';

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

export interface FormScoreOutput {
  repCount: number;
  formScore: number;
  tempo: number;
  romQuality: number;
  stability: number;
}

export interface EnergyOutput {
  score: number;
  zone: EnergyZone;
  recommendation: string;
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
  category: 'workout' | 'streak' | 'milestone' | 'special';
}

export interface Quest {
  id: string;
  title: string;
  description: string;
  xpReward: number;
  progress: number;
  target: number;
  type: 'daily' | 'weekly' | 'monthly';
  expiresAt: string;
}

export interface SphereDataPoint {
  category: 'workouts' | 'sleep' | 'hydration' | 'nutrition' | 'streaks' | 'prs';
  value: number;
  maxValue: number;
  label: string;
}

export interface JointAngle {
  joint: string;
  angle: number;
  confidence: number;
}

export interface PoseFrame {
  landmarks: Array<{ x: number; y: number; z: number; visibility: number }>;
  timestamp: number;
}
