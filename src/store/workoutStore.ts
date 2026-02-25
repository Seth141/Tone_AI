import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { UserWorkout, WorkoutSet } from "../types";
import { makeId } from "../utils/id";
import { asyncStorage } from "./persist";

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
}

const DEFAULT_EXERCISES: WorkoutLibraryExercise[] = [
  { id: "bench-press", name: "Bench Press", category: "strength", desc: "Chest, triceps, front delts", defaultReps: 8, defaultWeight: 135 },
  { id: "squat", name: "Back Squat", category: "strength", desc: "Quads, glutes, hamstrings", defaultReps: 8, defaultWeight: 185 },
  { id: "deadlift", name: "Deadlift", category: "strength", desc: "Posterior chain, traps", defaultReps: 5, defaultWeight: 225 },
];

function toExerciseId(name: string): string {
  return name.toLowerCase().replace(/[^a-z0-9\s-]/g, "").trim().replace(/\s+/g, "-").replace(/-+/g, "-");
}

export const useWorkoutStore = create<WorkoutState>()(
  persist(
    (set, get) => ({
      exerciseLibrary: DEFAULT_EXERCISES,
      history: [],
      activeWorkout: null,
      importExercises: (exercises) =>
        set((state) => {
          const byId = new Map(state.exerciseLibrary.map((ex) => [ex.id, ex]));
          for (const exercise of exercises) {
            const name = exercise.name.trim();
            if (!name) continue;
            const id = toExerciseId(name);
            byId.set(id, {
              id,
              name,
              category: "imported",
              desc: `${Math.max(1, Math.round(exercise.sets || 3))} x ${Math.max(1, Math.round(exercise.reps || 10))}`,
              defaultReps: Math.max(1, Math.round(exercise.reps || 10)),
              defaultWeight: Math.max(0, Number(exercise.weight ?? 25)),
            });
          }
          return { exerciseLibrary: Array.from(byId.values()) };
        }),
      deleteExercise: (exerciseId) =>
        set((state) => ({ exerciseLibrary: state.exerciseLibrary.filter((ex) => ex.id !== exerciseId) })),
      resetWorkoutData: () => set({ exerciseLibrary: DEFAULT_EXERCISES, history: [], activeWorkout: null }),
      startWorkout: (exerciseId, exerciseName) =>
        set({ activeWorkout: { exerciseId, exerciseName, sets: [], startedAt: new Date().toISOString() } }),
      addSet: (newSet) =>
        set((state) => {
          if (!state.activeWorkout) return state;
          return { activeWorkout: { ...state.activeWorkout, sets: [...state.activeWorkout.sets, newSet] } };
        }),
      completeWorkout: (formScore) => {
        const state = get();
        if (!state.activeWorkout || state.activeWorkout.sets.length === 0) return null;
        const lastSet = state.activeWorkout.sets[state.activeWorkout.sets.length - 1];
        const workout: UserWorkout = {
          id: makeId("workout"),
          userId: "local",
          exerciseId: state.activeWorkout.exerciseId,
          sets: state.activeWorkout.sets,
          reps: lastSet.reps,
          weight: lastSet.weight,
          tempo: lastSet.tempo,
          formScore,
          completedAt: new Date().toISOString(),
        };
        set((s) => ({ history: [workout, ...s.history], activeWorkout: null }));
        return workout;
      },
      cancelWorkout: () => set({ activeWorkout: null }),
      getRecentWorkouts: (exerciseId, limit = 10) => get().history.filter((w) => w.exerciseId === exerciseId).slice(0, limit),
    }),
    { name: "glass-fitness-workouts-rn", storage: asyncStorage },
  ),
);
