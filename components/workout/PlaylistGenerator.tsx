'use client';

import { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { GlassCard } from '@/components/ui/GlassCard';
import { Button } from '@/components/ui/Button';
import { DotText } from '@/components/ui/DotText';
import { triggerSandTransition } from '@/lib/utils/sandTransitionBus';

type WorkoutType = 'strength' | 'hypertrophy' | 'cardio' | 'hiit' | 'recovery' | 'yoga';

interface TrackSeed {
  title: string;
  artist: string;
  genre: string;
  bpm: number;
}

interface PlaylistResult {
  name: string;
  description: string;
  trackSeeds: TrackSeed[];
  spotifySearchUrl: string;
  avgBpm: number;
  energyLevel: string;
}

const WORKOUT_TYPES: { id: WorkoutType; label: string; emoji: string }[] = [
  { id: 'strength',   label: 'Strength',    emoji: '↑' },
  { id: 'hypertrophy', label: 'Hypertrophy', emoji: '◈' },
  { id: 'cardio',     label: 'Cardio',      emoji: '◎' },
  { id: 'hiit',       label: 'HIIT',        emoji: '⚡' },
  { id: 'recovery',   label: 'Recovery',    emoji: '◇' },
  { id: 'yoga',       label: 'Yoga',        emoji: '○' },
];

const EASE = [0.22, 1, 0.36, 1] as const;

export function PlaylistGenerator() {
  const [selected, setSelected] = useState<WorkoutType | null>(null);
  const [loading,  setLoading]  = useState(false);
  const [result,   setResult]   = useState<PlaylistResult | null>(null);
  const [error,    setError]    = useState<string | null>(null);
  const generateBtnRef = useRef<HTMLDivElement>(null);

  const handleGenerate = async () => {
    if (!selected) return;
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const res = await fetch('/api/playlist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ workoutType: selected }),
      });

      if (!res.ok) throw new Error('Failed to generate');

      const data: PlaylistResult = await res.json();
      setResult(data);

      // Success particle burst
      if (generateBtnRef.current) {
        triggerSandTransition({
          origin: generateBtnRef.current.getBoundingClientRect(),
          color: '#1a1a1a',
        });
      }
    } catch {
      setError('Could not generate playlist. Try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <GlassCard className="p-5 space-y-4">
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 rounded-lg bg-cream-200 flex items-center justify-center shrink-0">
          {/* Spotify-ish music note icon */}
          <svg className="w-4 h-4 text-ink-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3" />
          </svg>
        </div>
        <div>
          <DotText size="sm" className="text-ink-900">AI Playlist</DotText>
          <p className="text-xs text-ink-400">Music tuned to your workout</p>
        </div>
      </div>

      {/* Workout type selector */}
      <div className="grid grid-cols-3 gap-2">
        {WORKOUT_TYPES.map((wt) => (
          <motion.button
            key={wt.id}
            whileTap={{ scale: 0.95 }}
            onClick={() => { setSelected(wt.id); setResult(null); }}
            className={`p-2.5 rounded-xl border text-left transition-colors ${
              selected === wt.id
                ? 'bg-ink-900 border-ink-900 text-cream-50'
                : 'bg-cream-100 border-[rgba(0,0,0,0.08)] text-ink-700 hover:bg-cream-200'
            }`}
          >
            <span className="block text-base mb-0.5">{wt.emoji}</span>
            <DotText size="xs" className={selected === wt.id ? 'text-cream-200' : 'text-ink-500'}>
              {wt.label}
            </DotText>
          </motion.button>
        ))}
      </div>

      {/* Generate button */}
      <div ref={generateBtnRef}>
        <Button
          onClick={handleGenerate}
          disabled={!selected || loading}
          loading={loading}
          className="w-full font-dot uppercase tracking-widest"
        >
          {loading ? 'Generating…' : 'Generate Playlist'}
        </Button>
      </div>

      {/* Error */}
      {error && (
        <p className="text-xs text-energy-red">{error}</p>
      )}

      {/* Result */}
      <AnimatePresence>
        {result && (
          <motion.div
            initial={{ opacity: 0, y: 12, filter: 'blur(4px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)', transition: { duration: 0.5, ease: EASE } }}
            exit={{ opacity: 0, y: -8 }}
            className="space-y-3"
          >
            {/* Header */}
            <div className="flex items-center justify-between p-3 rounded-xl bg-cream-200">
              <div>
                <DotText size="sm" className="text-ink-900">{result.name}</DotText>
                <p className="text-xs text-ink-500 mt-0.5">{result.description}</p>
              </div>
              <div className="text-right shrink-0 ml-3">
                <DotText size="xl" glow className="text-ink-900">{result.avgBpm}</DotText>
                <DotText size="xs" className="text-ink-400">BPM</DotText>
              </div>
            </div>

            {/* Track seeds */}
            <div className="space-y-1.5">
              {result.trackSeeds.slice(0, 5).map((track, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.07, ease: EASE }}
                  className="flex items-center justify-between px-3 py-2 rounded-lg bg-cream-100 border border-[rgba(0,0,0,0.05)]"
                >
                  <div className="flex items-center gap-2.5">
                    <DotText size="xs" className="text-ink-300 w-4 text-right">{i + 1}</DotText>
                    <div>
                      <p className="text-xs font-medium text-ink-900">{track.title}</p>
                      <p className="text-[10px] text-ink-400">{track.artist}</p>
                    </div>
                  </div>
                  <DotText size="xs" className="text-ink-300 shrink-0">{track.bpm}</DotText>
                </motion.div>
              ))}
            </div>

            {/* Spotify deep link */}
            <a
              href={result.spotifySearchUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl bg-[#1DB954] text-white text-sm font-medium transition-opacity hover:opacity-90 active:opacity-80"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0zm5.521 17.34c-.24.359-.66.48-1.021.24-2.82-1.74-6.36-2.101-10.561-1.141-.418.122-.779-.179-.899-.539-.12-.421.18-.78.54-.9 4.56-1.021 8.52-.6 11.64 1.32.42.18.479.659.301 1.02zm1.44-3.3c-.301.42-.841.6-1.262.3-3.239-1.98-8.159-2.58-11.939-1.38-.479.12-1.02-.12-1.14-.6-.12-.48.12-1.021.6-1.141C9.6 9.9 15 10.561 18.72 12.84c.361.181.54.78.241 1.2zm.12-3.36C15.24 8.4 8.82 8.16 5.16 9.301c-.6.179-1.2-.181-1.38-.721-.18-.601.18-1.2.72-1.381 4.26-1.26 11.28-1.02 15.721 1.621.539.3.719 1.02.419 1.56-.299.421-1.02.599-1.559.3z" />
              </svg>
              Open in Spotify
            </a>
          </motion.div>
        )}
      </AnimatePresence>
    </GlassCard>
  );
}
