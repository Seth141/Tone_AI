import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { FitnessGoal } from "../types";
import { asyncStorage } from "./persist";

export interface ImportedExercise {
  name: string;
  sets: number;
  reps: number;
  weight?: number;
}

export type OnboardingStep =
  | "welcome"
  | "workoutImport"
  | "goals"
  | "baseline"
  | "posture"
  | "plan"
  | "account"
  | "badge";

const STEPS: OnboardingStep[] = [
  "welcome",
  "workoutImport",
  "goals",
  "baseline",
  "posture",
  "plan",
  "account",
  "badge",
];

interface OnboardingState {
  currentStep: OnboardingStep;
  completedSteps: OnboardingStep[];
  goal: FitnessGoal | null;
  fitnessLevel: number;
  experienceYears: number;
  workoutsPerWeek: number;
  hasCompletedPostureScan: boolean;
  isComplete: boolean;
  name: string;
  email: string;
  importedWorkoutText: string;
  importedExercises: ImportedExercise[];
  setStep: (step: OnboardingStep) => void;
  nextStep: () => void;
  prevStep: () => void;
  setGoal: (goal: FitnessGoal) => void;
  setBaseline: (data: { fitnessLevel: number; experienceYears: number; workoutsPerWeek: number }) => void;
  setPostureScan: (done: boolean) => void;
  setAccount: (name: string, email: string) => void;
  setImportedWorkout: (text: string, exercises: ImportedExercise[]) => void;
  completeOnboarding: () => void;
  resetOnboarding: () => void;
}

const defaultState = {
  currentStep: "welcome" as OnboardingStep,
  completedSteps: [] as OnboardingStep[],
  goal: null as FitnessGoal | null,
  fitnessLevel: 3,
  experienceYears: 0,
  workoutsPerWeek: 3,
  hasCompletedPostureScan: false,
  isComplete: false,
  name: "",
  email: "",
  importedWorkoutText: "",
  importedExercises: [] as ImportedExercise[],
};

export const useOnboardingStore = create<OnboardingState>()(
  persist(
    (set, get) => ({
      ...defaultState,
      setStep: (step) => set({ currentStep: step }),
      nextStep: () => {
        const { currentStep, completedSteps } = get();
        const idx = STEPS.indexOf(currentStep);
        if (idx < STEPS.length - 1) {
          set({
            currentStep: STEPS[idx + 1],
            completedSteps: completedSteps.includes(currentStep)
              ? completedSteps
              : [...completedSteps, currentStep],
          });
        }
      },
      prevStep: () => {
        const idx = STEPS.indexOf(get().currentStep);
        if (idx > 0) set({ currentStep: STEPS[idx - 1] });
      },
      setGoal: (goal) => set({ goal }),
      setBaseline: (data) => set(data),
      setPostureScan: (done) => set({ hasCompletedPostureScan: done }),
      setAccount: (name, email) => set({ name, email }),
      setImportedWorkout: (text, exercises) => set({ importedWorkoutText: text, importedExercises: exercises }),
      completeOnboarding: () => set({ isComplete: true, completedSteps: [...STEPS] }),
      resetOnboarding: () => set({ ...defaultState }),
    }),
    { name: "glass-fitness-onboarding-rn", storage: asyncStorage },
  ),
);
