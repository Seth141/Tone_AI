import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { FitnessGoal } from '@/types';

export interface ImportedExercise {
  name:   string;
  sets:   number;
  reps:   number;
  weight?: number;
}

export type OnboardingStep =
  | 'welcome'
  | 'workoutImport'
  | 'goals'
  | 'baseline'
  | 'posture'
  | 'plan'
  | 'account'
  | 'badge';

const STEPS: OnboardingStep[] = [
  'welcome',
  'workoutImport',
  'goals',
  'baseline',
  'posture',
  'plan',
  'account',
  'badge',
];

interface OnboardingState {
  _hasHydrated:            boolean;
  setHasHydrated:          (v: boolean) => void;
  currentStep:             OnboardingStep;
  completedSteps:          OnboardingStep[];
  goal:                    FitnessGoal | null;
  fitnessLevel:            number;
  experienceYears:         number;
  workoutsPerWeek:         number;
  hasCompletedPostureScan: boolean;
  isComplete:              boolean;
  name:                    string;
  email:                   string;
  importedWorkoutText:     string;
  importedExercises:       ImportedExercise[];
  setStep:                 (step: OnboardingStep) => void;
  nextStep:                () => void;
  prevStep:                () => void;
  setGoal:                 (goal: FitnessGoal) => void;
  setBaseline:             (data: { fitnessLevel: number; experienceYears: number; workoutsPerWeek: number }) => void;
  setPostureScan:          (done: boolean) => void;
  setAccount:              (name: string, email: string) => void;
  setImportedWorkout:      (text: string, exercises: ImportedExercise[]) => void;
  completeOnboarding:      () => void;
  resetOnboarding:         () => void;
  getStepIndex:            () => number;
  getTotalSteps:           () => number;
}

export const useOnboardingStore = create<OnboardingState>()(
  persist(
    (set, get) => ({
      _hasHydrated:            false,
      setHasHydrated:          (v) => set({ _hasHydrated: v }),
      currentStep:             'welcome',
      completedSteps:          [],
      goal:                    null,
      fitnessLevel:            3,
      experienceYears:         0,
      workoutsPerWeek:         3,
      hasCompletedPostureScan: false,
      isComplete:              false,
      name:                    '',
      email:                   '',
      importedWorkoutText:     '',
      importedExercises:       [],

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

      setGoal:             (goal) => set({ goal }),
      setBaseline:         (data) => set(data),
      setPostureScan:      (done) => set({ hasCompletedPostureScan: done }),
      setAccount:          (name, email) => set({ name, email }),
      setImportedWorkout:  (text, exercises) =>
        set({ importedWorkoutText: text, importedExercises: exercises }),

      completeOnboarding: () =>
        set({ isComplete: true, completedSteps: [...STEPS] }),

      resetOnboarding: () =>
        set({
          currentStep:             'welcome',
          completedSteps:          [],
          goal:                    null,
          fitnessLevel:            3,
          experienceYears:         0,
          workoutsPerWeek:         3,
          hasCompletedPostureScan: false,
          isComplete:              false,
          name:                    '',
          email:                   '',
          importedWorkoutText:     '',
          importedExercises:       [],
        }),

      getStepIndex:  () => STEPS.indexOf(get().currentStep),
      getTotalSteps: () => STEPS.length,
    }),
    {
      name: 'glass-fitness-onboarding',
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    }
  )
);
