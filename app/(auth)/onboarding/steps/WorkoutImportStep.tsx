'use client';

import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useOnboardingStore, type ImportedExercise } from '@/store/onboardingStore';
import { useWorkoutStore } from '@/store/workoutStore';
import { parseWorkoutText } from '@/lib/workout/workoutImportParser';
import { Button } from '@/components/ui/Button';
import { DotText } from '@/components/ui/DotText';

const EASE = [0.22, 1, 0.36, 1] as const;

const PLACEHOLDER = `Paste your routine — any format works, e.g.

Bench Press 4x8x135
Squat 3x10
Deadlift 1x5x225

Monday: Pull-ups 3x12, Rows 4x10
Tuesday: Squat 5x5x185, Lunge 3x12`;

/* ── Component ───────────────────────────────────────────── */
export function WorkoutImportStep() {
  const { nextStep, prevStep, setImportedWorkout, importedWorkoutText } = useOnboardingStore();
  const { importExercises } = useWorkoutStore();

  const [text,     setText]     = useState(importedWorkoutText);
  const [parsed,   setParsed]   = useState<ImportedExercise[]>(() =>
    importedWorkoutText ? parseWorkoutText(importedWorkoutText) : []
  );
  const [showHint, setShowHint] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isImporting, setIsImporting] = useState(false);

  const handleChange = useCallback((e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const val = e.target.value;
    setText(val);
    setError(null);
    setParsed(parseWorkoutText(val));
  }, []);

  const handleImport = async () => {
    if (!text.trim()) {
      setImportedWorkout('', []);
      nextStep();
      return;
    }

    setIsImporting(true);
    setError(null);

    let finalExercises = parsed;
    try {
      const res = await fetch('/api/workout-import', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text }),
      });

      if (res.ok) {
        const data = await res.json() as { exercises?: ImportedExercise[] };
        if (Array.isArray(data.exercises)) finalExercises = data.exercises;
      } else {
        const data = await res.json() as { error?: string };
        setError(data.error ?? 'Could not parse that routine. Try adding sets/reps like "3x10".');
      }
    } catch {
      setError('Import service is unavailable right now. Try again in a moment.');
    } finally {
      setIsImporting(false);
    }

    if (finalExercises.length === 0) {
      setError((prev) => prev ?? 'No exercises were imported. Check formatting and try again.');
      return;
    }

    setImportedWorkout(text, finalExercises);
    importExercises(finalExercises);
    nextStep();
  };

  const handleSkip = () => {
    setImportedWorkout('', []);
    nextStep();
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y:  0 }}
        transition={{ ease: EASE, duration: 0.4 }}
        className="space-y-1"
      >
        <div className="flex items-center gap-2">
          <DotText as="h2" size="2xl" className="text-ink-900">Import workout</DotText>
          <button
            onClick={() => setShowHint((p) => !p)}
            aria-label="Format help"
            className="w-5 h-5 rounded-full flex items-center justify-center text-xs transition-colors"
            style={{
              background:  showHint ? 'var(--ink-900)' : 'var(--cream-200)',
              color:       showHint ? 'var(--cream-50)' : 'var(--ink-500)',
              border:      '1px solid var(--border)',
            }}
          >
            ?
          </button>
        </div>
        <p className="text-ink-500 text-sm">
          Paste your existing routine and we&apos;ll auto-populate your workout library.
        </p>
      </motion.div>

      {/* Format hint */}
      <AnimatePresence>
        {showHint && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{    opacity: 0, height: 0      }}
            transition={{ duration: 0.25 }}
            className="overflow-hidden"
          >
            <div
              className="rounded-xl p-3 text-xs space-y-1"
              style={{ background: 'var(--cream-200)', color: 'var(--ink-500)' }}
            >
              <DotText size="xs" className="text-ink-700 block mb-1">Accepted formats</DotText>
              <p>Bench Press <span className="text-ink-700">3x10</span> — sets × reps</p>
              <p>Squat <span className="text-ink-700">4x5x225</span> — sets × reps × weight</p>
              <p>Deadlift <span className="text-ink-700">3 sets of 5 reps</span></p>
              <p>Monday: Pull-ups 3×12, Dips 3×15 (lb/kg both accepted)</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Textarea */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1, ease: EASE }}
      >
        <textarea
          value={text}
          onChange={handleChange}
          rows={7}
          placeholder={PLACEHOLDER}
          style={{
            width:           '100%',
            padding:         '12px 14px',
            borderRadius:    12,
            background:      'var(--cream-100)',
            border:          '1px solid var(--border)',
            color:           'var(--foreground)',
            fontSize:        13,
            lineHeight:      1.6,
            fontFamily:      'var(--font-primary)',
            resize:          'none',
            outline:         'none',
            transition:      'border-color 0.15s',
          }}
          className="placeholder:text-ink-300 focus:border-ink-400"
        />
      </motion.div>

      {/* Parsed preview */}
      <AnimatePresence mode="wait">
        {parsed.length > 0 && (
          <motion.div
            key="preview"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{    opacity: 0        }}
            transition={{ ease: EASE }}
            className="space-y-2"
          >
            <DotText size="xs" className="text-ink-400 uppercase tracking-widest">
              Detected — {parsed.length} exercise{parsed.length !== 1 ? 's' : ''}
            </DotText>
            <div className="flex flex-wrap gap-1.5">
              {parsed.map((ex, i) => (
                <motion.span
                  key={i}
                  initial={{ opacity: 0, scale: 0.85 }}
                  animate={{ opacity: 1, scale: 1    }}
                  transition={{ delay: i * 0.04, type: 'spring', stiffness: 500, damping: 24 }}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium"
                  style={{
                    background:  'var(--cream-200)',
                    border:      '1px solid var(--ink-100)',
                    color:       'var(--foreground)',
                  }}
                >
                  <span>{ex.name}</span>
                  <span style={{ color: 'var(--foreground-muted)' }}>
                    {ex.sets}×{ex.reps}{ex.weight ? ` @ ${ex.weight}` : ''}
                  </span>
                </motion.span>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {error && (
        <p className="text-xs" style={{ color: 'var(--energy-red)' }}>
          {error}
        </p>
      )}

      {/* Actions */}
      <motion.div
        className="flex gap-3"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.3, duration: 0.4 }}
      >
        <Button variant="ghost"     onClick={prevStep}   className="flex-1" sandOnClick={false}>Back</Button>
        <Button variant="secondary" onClick={handleSkip} className="flex-1" sandOnClick={false}>Skip</Button>
        <Button
          variant="primary"
          onClick={handleImport}
          loading={isImporting}
          disabled={isImporting}
          className="flex-1"
        >
          {isImporting ? 'Importing...' : text.trim().length > 0 ? (parsed.length > 0 ? `Import ${parsed.length}` : 'Import') : 'Continue'}
        </Button>
      </motion.div>
    </div>
  );
}
