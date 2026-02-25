'use client';

import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { GlassCard } from '@/components/ui/GlassCard';
import { Button } from '@/components/ui/Button';
import { DotText } from '@/components/ui/DotText';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { useWorkoutStore } from '@/store/workoutStore';
import { useGamificationStore } from '@/store/gamificationStore';
import { calculateProgressiveOverload } from '@/lib/scoring/progressiveOverload';
import { PlaylistGenerator } from '@/components/workout/PlaylistGenerator';
import type { WorkoutSet } from '@/types';

const EASE = [0.22, 1, 0.36, 1] as const;

function NumberInput({
  label, value, onDecrement, onIncrement, onChange,
}: {
  label: string; value: number;
  onDecrement: () => void; onIncrement: () => void;
  onChange: (n: number) => void;
}) {
  return (
    <div>
      <DotText size="xs" className="block text-ink-300 uppercase mb-1.5">{label}</DotText>
      <div className="flex items-center gap-2">
        <button
          onClick={onDecrement}
          className="w-9 h-9 rounded-lg bg-cream-200 border border-[rgba(0,0,0,0.08)] text-ink-700 text-lg font-light hover:bg-cream-300 active:scale-95 transition-all"
        >
          −
        </button>
        <input
          type="number"
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
          className="flex-1 h-9 px-2 rounded-lg bg-cream-100 border border-[rgba(0,0,0,0.08)] text-center text-sm font-dot text-ink-900 focus:outline-none focus:border-ink-900/25 transition-colors"
        />
        <button
          onClick={onIncrement}
          className="w-9 h-9 rounded-lg bg-cream-200 border border-[rgba(0,0,0,0.08)] text-ink-700 text-lg font-light hover:bg-cream-300 active:scale-95 transition-all"
        >
          +
        </button>
      </div>
    </div>
  );
}

export default function WorkoutPage() {
  const { exerciseLibrary, activeWorkout, importExercises, deleteExercise, addSet, completeWorkout, cancelWorkout, getRecentWorkouts } =
    useWorkoutStore();
  const { addXP, recordActivity } = useGamificationStore();

  const [reps,   setReps]   = useState(10);
  const [weight, setWeight] = useState(45);
  const [isRoutineActive, setIsRoutineActive] = useState(false);
  const [isEditingWorkout, setIsEditingWorkout] = useState(false);
  const [completedExerciseIds, setCompletedExerciseIds] = useState<string[]>([]);
  const [showAiCongrats, setShowAiCongrats] = useState(false);
  const [newExerciseName, setNewExerciseName] = useState('');
  const [newExerciseReps, setNewExerciseReps] = useState(10);
  const [newExerciseWeight, setNewExerciseWeight] = useState(25);

  const completedCount = completedExerciseIds.length;
  const allComplete = isRoutineActive && exerciseLibrary.length > 0 && completedCount === exerciseLibrary.length;

  useEffect(() => {
    if (allComplete) setShowAiCongrats(true);
  }, [allComplete]);

  const handleAddSet = () => {
    const set: WorkoutSet = {
      reps,
      weight,
      tempo: '2-0-2-0',
      formScore: 72 + Math.floor(Math.random() * 24),
      restSeconds: 90,
    };
    addSet(set);
  };

  const handleStartRoutine = () => {
    if (isEditingWorkout) return;
    setIsRoutineActive(true);
    setCompletedExerciseIds([]);
    setShowAiCongrats(false);
  };

  const handleCancelRoutine = () => {
    setIsRoutineActive(false);
    setCompletedExerciseIds([]);
    setShowAiCongrats(false);
  };

  const handleToggleExerciseComplete = (exerciseId: string) => {
    if (!isRoutineActive || isEditingWorkout) return;
    setCompletedExerciseIds((prev) =>
      prev.includes(exerciseId)
        ? prev.filter((id) => id !== exerciseId)
        : [...prev, exerciseId]
    );
  };

  const handleDeleteExercise = (exerciseId: string) => {
    deleteExercise(exerciseId);
    setCompletedExerciseIds((prev) => prev.filter((id) => id !== exerciseId));
  };

  const handleAddExerciseCard = () => {
    const name = newExerciseName.trim();
    if (!name) return;
    importExercises([{
      name,
      sets: 3,
      reps: Math.max(1, Math.round(newExerciseReps)),
      weight: Math.max(0, Number(newExerciseWeight)),
    }]);
    setNewExerciseName('');
    setNewExerciseReps(10);
    setNewExerciseWeight(25);
  };

  const handleComplete = () => {
    const avgForm =
      activeWorkout!.sets.reduce((s, set) => s + set.formScore, 0) /
      activeWorkout!.sets.length;
    const workout = completeWorkout(Math.round(avgForm));
    if (workout) {
      addXP(20 + Math.round((avgForm / 100) * 15) + workout.sets.length * 5, 'workout');
      recordActivity();
    }
  };

  /* Exercise picker */
  if (!activeWorkout) {
    return (
      <div className="min-h-screen px-4 py-8 md:px-8 md:py-10 max-w-2xl mx-auto animate-page-in">
        <div className="space-y-6">
          <div>
            <DotText as="h1" size="2xl" glow className="text-ink-900 mb-0.5">Workout</DotText>
            <p className="text-sm text-ink-500">
              {isEditingWorkout
                ? 'Add or remove cards for this workout.'
                : isRoutineActive
                ? `Tap each card as you complete it (${completedCount}/${exerciseLibrary.length}).`
                : 'Tap start workout, then tap each card as you move through your routine.'}
            </p>
          </div>

          <div className="flex gap-2">
            <Button
              size="lg"
              variant={isEditingWorkout ? 'primary' : 'secondary'}
              className="font-dot tracking-widest uppercase"
              onClick={() => setIsEditingWorkout((v) => !v)}
            >
              {isEditingWorkout ? 'Done Editing' : 'Edit Workout'}
            </Button>
            <Button
              size="lg"
              className="flex-1 font-dot tracking-widest uppercase"
              onClick={handleStartRoutine}
              disabled={isEditingWorkout || (isRoutineActive && !allComplete)}
            >
              {isRoutineActive ? (allComplete ? 'Workout Complete' : 'Workout In Progress') : 'Start Workout'}
            </Button>
            {isRoutineActive && (
              <Button
                size="lg"
                variant="ghost"
                sandOnClick={false}
                className="font-dot tracking-widest uppercase"
                onClick={handleCancelRoutine}
              >
                Cancel
              </Button>
            )}
          </div>

          {isEditingWorkout && (
            <GlassCard variant="small" className="p-3 space-y-2">
              <DotText size="xs" className="text-ink-400 uppercase">Add Exercise Card</DotText>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                <input
                  value={newExerciseName}
                  onChange={(e) => setNewExerciseName(e.target.value)}
                  placeholder="Exercise name"
                  className="h-9 px-2 rounded-lg bg-cream-100 border border-[rgba(0,0,0,0.08)] text-sm text-ink-900 focus:outline-none focus:border-ink-900/25 transition-colors"
                />
                <input
                  type="number"
                  min={1}
                  value={newExerciseReps}
                  onChange={(e) => setNewExerciseReps(Number(e.target.value))}
                  placeholder="Reps"
                  className="h-9 px-2 rounded-lg bg-cream-100 border border-[rgba(0,0,0,0.08)] text-sm text-ink-900 focus:outline-none focus:border-ink-900/25 transition-colors"
                />
                <input
                  type="number"
                  min={0}
                  value={newExerciseWeight}
                  onChange={(e) => setNewExerciseWeight(Number(e.target.value))}
                  placeholder="Weight (lb)"
                  className="h-9 px-2 rounded-lg bg-cream-100 border border-[rgba(0,0,0,0.08)] text-sm text-ink-900 focus:outline-none focus:border-ink-900/25 transition-colors"
                />
              </div>
              <Button
                size="sm"
                className="font-dot tracking-widest uppercase"
                onClick={handleAddExerciseCard}
                disabled={!newExerciseName.trim()}
              >
                Add Card
              </Button>
            </GlassCard>
          )}

          <div className="grid gap-2">
            {exerciseLibrary.map((ex, i) => {
              const isDone = completedExerciseIds.includes(ex.id);
              return (
                <motion.div
                  key={ex.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{
                    opacity: 1,
                    y: 0,
                    scale: isDone ? 1.01 : 1,
                  }}
                  transition={{ delay: i * 0.05, ease: EASE, duration: 0.4 }}
                >
                  <GlassCard
                    className={`p-4 cursor-pointer transition-colors ${isDone ? 'bg-cream-200/90 border-ink-700/25' : ''}`}
                    lift
                    whileTap={{ scale: 0.985 }}
                    onClick={() => handleToggleExerciseComplete(ex.id)}
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <motion.span
                          initial={false}
                          animate={{
                            scale: isDone ? [0.9, 1.08, 1] : 1,
                            opacity: isDone ? 1 : 0.5,
                          }}
                          transition={{ duration: 0.28, ease: EASE }}
                          className={`w-5 h-5 rounded-full border flex items-center justify-center ${
                            isDone
                              ? 'bg-ink-900 border-ink-900 text-cream-50'
                              : 'bg-transparent border-ink-300 text-transparent'
                          }`}
                          aria-hidden="true"
                        >
                          <svg viewBox="0 0 20 20" className="w-3 h-3" fill="none" stroke="currentColor" strokeWidth="2.5">
                            <path d="M4 10.5l3.5 3.5L16 6" strokeLinecap="round" strokeLinejoin="round" />
                          </svg>
                        </motion.span>
                        <div>
                          <p className="text-sm font-medium text-ink-900">{ex.name}</p>
                          <p className={`text-xs ${isDone ? 'text-ink-500' : 'text-ink-400'}`}>{ex.desc}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <DotText size="xs" className="text-ink-300 uppercase">
                          {isDone ? 'done' : ex.category}
                        </DotText>
                        {isEditingWorkout && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDeleteExercise(ex.id);
                            }}
                            className="w-7 h-7 rounded-md border border-ink-100 text-ink-400 hover:text-ink-900 hover:border-ink-300 transition-colors"
                            aria-label={`Delete ${ex.name}`}
                            title="Delete exercise"
                          >
                            ×
                          </button>
                        )}
                      </div>
                    </div>
                  </GlassCard>
                </motion.div>
              );
            })}
          </div>

          <AnimatePresence>
            {showAiCongrats && (
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.35, ease: EASE }}
              >
                <GlassCard className="p-4 border border-ink-900/15">
                  <DotText size="xs" className="text-ink-400 uppercase mb-1 block">AI Assistant</DotText>
                  <p className="text-sm text-ink-800">
                    Nice work completing your workout. You are making great progress toward your goals.
                  </p>
                </GlassCard>
              </motion.div>
            )}
          </AnimatePresence>

          <PlaylistGenerator />
        </div>
      </div>
    );
  }

  /* Active workout */
  const overload = calculateProgressiveOverload(getRecentWorkouts(activeWorkout.exerciseId, 5));
  const avgFormSoFar =
    activeWorkout.sets.length > 0
      ? activeWorkout.sets.reduce((s, set) => s + set.formScore, 0) / activeWorkout.sets.length
      : 0;

  return (
    <div className="min-h-screen px-4 py-8 md:px-8 md:py-10 max-w-2xl mx-auto animate-page-in">
      <AnimatePresence mode="wait">
        <motion.div
          key="active"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -16 }}
          transition={{ duration: 0.4, ease: EASE }}
          className="space-y-5"
        >
          <div className="flex items-start justify-between">
            <div>
              <DotText as="h1" size="2xl" glow className="text-ink-900 mb-0.5">
                {activeWorkout.exerciseName}
              </DotText>
              <p className="text-sm text-ink-500">{activeWorkout.sets.length} sets logged</p>
            </div>
            <Button variant="ghost" size="sm" sandOnClick={false} onClick={cancelWorkout}>
              Cancel
            </Button>
          </div>

          {/* AI Recommendation */}
          <GlassCard className="p-4 space-y-1.5">
            <DotText size="xs" className="text-ink-300 uppercase">AI Coach</DotText>
            <p className="text-sm text-ink-700">{overload.message}</p>
            <div className="flex gap-4 pt-0.5">
              <DotText size="xs" className="text-ink-400">
                Readiness {overload.readinessScore}%
              </DotText>
              {overload.shouldDeload && (
                <DotText size="xs" className="text-energy-yellow">Deload week</DotText>
              )}
            </div>
          </GlassCard>

          {/* Set input */}
          <GlassCard className="p-5 space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <NumberInput
                label="Weight (lb)"
                value={weight}
                onDecrement={() => setWeight((w) => Math.max(0, w - 5))}
                onIncrement={() => setWeight((w) => w + 5)}
                onChange={setWeight}
              />
              <NumberInput
                label="Reps"
                value={reps}
                onDecrement={() => setReps((r) => Math.max(1, r - 1))}
                onIncrement={() => setReps((r) => r + 1)}
                onChange={setReps}
              />
            </div>
            <Button onClick={handleAddSet} className="w-full font-dot tracking-widest uppercase">
              Log Set
            </Button>
          </GlassCard>

          {/* Form score running average */}
          {activeWorkout.sets.length > 0 && (
            <GlassCard variant="small" className="p-3">
              <div className="flex items-center justify-between mb-2">
                <DotText size="xs" className="text-ink-400 uppercase">Form quality</DotText>
                <DotText size="sm" glow className="text-ink-700">
                  {Math.round(avgFormSoFar)}%
                </DotText>
              </div>
              <ProgressBar value={avgFormSoFar} color="bg-ink-700/20" height={4} />
            </GlassCard>
          )}

          {/* Set list */}
          {activeWorkout.sets.length > 0 && (
            <div className="space-y-2">
              <DotText size="xs" className="text-ink-300 uppercase">Sets</DotText>
              {activeWorkout.sets.map((s, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0, ease: EASE }}
                >
                  <GlassCard variant="small" className="p-3 flex items-center justify-between">
                    <DotText size="xs" className="text-ink-400">Set {i + 1}</DotText>
                    <span className="text-sm font-medium text-ink-900">
                      {s.weight}lb x {s.reps}
                    </span>
                    <DotText size="xs" className="text-ink-400">Form {s.formScore}%</DotText>
                  </GlassCard>
                </motion.div>
              ))}
            </div>
          )}

          {activeWorkout.sets.length > 0 && (
            <Button
              size="lg"
              onClick={handleComplete}
              className="w-full font-dot tracking-widest uppercase"
            >
              Complete Workout
            </Button>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
