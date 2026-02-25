import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { UserWorkout, WorkoutSet } from '@/types';

export interface WorkoutLibraryExercise {
  id: string;
  name: string;
  category: string;
  desc: string;
  defaultReps: number;
  defaultWeight: number;
}

interface ActiveWorkout {
  exerciseId: string;
  exerciseName: string;
  sets: WorkoutSet[];
  startedAt: string;
}

interface WorkoutState {
  exerciseLibrary: WorkoutLibraryExercise[];
  history: UserWorkout[];
  activeWorkout: ActiveWorkout | null;
  importExercises: (exercises: Array<{ name: string; sets: number; reps: number; weight?: number }>) => void;
  deleteExercise: (exerciseId: string) => void;
  resetWorkoutData: () => void;
  startWorkout: (exerciseId: string, exerciseName: string) => void;
  addSet: (set: WorkoutSet) => void;
  completeWorkout: (formScore: number) => UserWorkout | null;
  cancelWorkout: () => void;
  getRecentWorkouts: (exerciseId: string, limit?: number) => UserWorkout[];
  getPersonalBest: (exerciseId: string) => number;
}

const DEFAULT_EXERCISES: WorkoutLibraryExercise[] = [
  { id: 'bench-press', name: 'Bench Press', category: 'strength', desc: 'Chest, triceps, front delts', defaultReps: 8, defaultWeight: 135 },
  { id: 'squat', name: 'Back Squat', category: 'strength', desc: 'Quads, glutes, hamstrings', defaultReps: 8, defaultWeight: 185 },
  { id: 'deadlift', name: 'Deadlift', category: 'strength', desc: 'Posterior chain, traps', defaultReps: 5, defaultWeight: 225 },
  { id: 'ohp', name: 'OHP', category: 'strength', desc: 'Shoulders, triceps, core', defaultReps: 8, defaultWeight: 95 },
  { id: 'row', name: 'Barbell Row', category: 'strength', desc: 'Back, biceps, rear delts', defaultReps: 10, defaultWeight: 115 },
  { id: 'pull-up', name: 'Pull-Up', category: 'strength', desc: 'Lats, biceps, core', defaultReps: 10, defaultWeight: 0 },
];

function toExerciseId(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

export const useWorkoutStore = create<WorkoutState>()(
  persist(
    (set, get) => ({
      exerciseLibrary: DEFAULT_EXERCISES,
      history: [],
      activeWorkout: null,

      importExercises: (exercises) =>
        set((state) => {
          if (exercises.length === 0) return state;

          const byId = new Map(state.exerciseLibrary.map((ex) => [ex.id, ex]));
          for (const exercise of exercises) {
            const name = exercise.name.trim();
            if (!name) continue;
            const id = toExerciseId(name);
            const existing = byId.get(id);

            const defaultReps = Math.max(1, Math.round(exercise.reps || 10));
            const defaultWeight = Math.max(0, Number(exercise.weight ?? 25));
            const desc = `${Math.max(1, Math.round(exercise.sets || 3))} x ${defaultReps}${exercise.weight ? ` @ ${exercise.weight} lb` : ''}`;

            byId.set(id, {
              id,
              name,
              category: existing?.category ?? 'imported',
              desc,
              defaultReps,
              defaultWeight,
            });
          }

          const existingIds = new Set(state.exerciseLibrary.map((ex) => ex.id));
          const imported = Array.from(byId.values()).filter((ex) => !existingIds.has(ex.id));
          const existing = Array.from(byId.values()).filter((ex) => existingIds.has(ex.id));

          return {
            exerciseLibrary: [...imported, ...existing],
          };
        }),

      deleteExercise: (exerciseId) =>
        set((state) => ({
          exerciseLibrary: state.exerciseLibrary.filter((ex) => ex.id !== exerciseId),
        })),

      resetWorkoutData: () =>
        set({
          exerciseLibrary: DEFAULT_EXERCISES,
          history: [],
          activeWorkout: null,
        }),

      startWorkout: (exerciseId, exerciseName) =>
        set({
          activeWorkout: {
            exerciseId,
            exerciseName,
            sets: [],
            startedAt: new Date().toISOString(),
          },
        }),

      addSet: (newSet) =>
        set((state) => {
          if (!state.activeWorkout) return state;
          return {
            activeWorkout: {
              ...state.activeWorkout,
              sets: [...state.activeWorkout.sets, newSet],
            },
          };
        }),

      completeWorkout: (formScore) => {
        const state = get();
        if (!state.activeWorkout || state.activeWorkout.sets.length === 0) return null;

        const { activeWorkout } = state;
        const lastSet = activeWorkout.sets[activeWorkout.sets.length - 1];

        const workout: UserWorkout = {
          id: crypto.randomUUID(),
          userId: 'local',
          exerciseId: activeWorkout.exerciseId,
          sets: activeWorkout.sets,
          reps: lastSet.reps,
          weight: lastSet.weight,
          tempo: lastSet.tempo,
          formScore,
          completedAt: new Date().toISOString(),
        };

        set((state) => ({
          history: [workout, ...state.history],
          activeWorkout: null,
        }));

        return workout;
      },

      cancelWorkout: () => set({ activeWorkout: null }),

      getRecentWorkouts: (exerciseId, limit = 10) =>
        get()
          .history.filter((w) => w.exerciseId === exerciseId)
          .slice(0, limit),

      getPersonalBest: (exerciseId) => {
        const workouts = get().history.filter((w) => w.exerciseId === exerciseId);
        if (workouts.length === 0) return 0;
        return Math.max(...workouts.map((w) => w.weight));
      },
    }),
    { name: 'glass-fitness-workouts' }
  )
);
