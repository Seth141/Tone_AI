'use client';

/**
 * Animated Bayer dithering overlay with slow diagonal propagating wave.
 *
 * On /onboarding the wave sweeps diagonally top-left → bottom-right over
 * ~8 s at a constant pace. The wave front is ragged — coarse hash noise
 * creates an organic, non-uniform edge so it reads like scattered pixels
 * cascading across the screen rather than a clean geometric line.
 *
 * On all other routes the overlay is fully revealed immediately.
 */

import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';
import { usePerformanceTier } from '@/lib/utils/usePerformanceTier';
import { useReducedMotion } from '@/lib/utils/useReducedMotion';

const BAYER: readonly (readonly number[])[] = [
  [ 0,  8,  2, 10],
  [12,  4, 14,  6],
  [ 3, 11,  1,  9],
  [15,  7, 13,  5],
];

/** Deterministic 2-D hash — returns 0..1. */
function hash2(x: number, y: number): number {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return n - Math.floor(n);
}

export function DitherOverlay() {
  const canvasRef      = useRef<HTMLCanvasElement>(null);
  const rafRef         = useRef<number>(0);
  const tier           = usePerformanceTier();
  const prefersReduced = useReducedMotion();
  const pathname       = usePathname();
  const isOnboarding   = !!pathname?.startsWith('/onboarding');

  const waveStartRef = useRef<number | null>(null);

  useEffect(() => {
    if (tier === 'low' || prefersReduced) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const SCALE = 4;           // render at ¼ resolution, upscale pixelated
    const WAVE_DURATION = 8000; // ms — slow, deliberate diagonal sweep
    const ANIM_TICK = 0.006;   // texture drift speed (same on all routes)

    let t = 0;
    if (isOnboarding) waveStartRef.current = performance.now();

    const resize = () => {
      canvas.width  = Math.ceil(window.innerWidth  / SCALE);
      canvas.height = Math.ceil(window.innerHeight / SCALE);
    };
    resize();
    window.addEventListener('resize', resize);

    const draw = (now: number) => {
      const w = canvas.width;
      const h = canvas.height;

      // ── Wave progress 0 → 1 (linear — constant sweep speed) ──────────
      let wave: number;
      if (isOnboarding && waveStartRef.current !== null) {
        wave = Math.min(1, (now - waveStartRef.current) / WAVE_DURATION);
        // linear — no easing so the diagonal front moves at a steady pace
      } else {
        wave = 1;
      }

      const imageData = ctx.createImageData(w, h);
      const data      = imageData.data;

      // Behind content — visible on the bare background, hidden under UI elements.
      const maxAlpha = isOnboarding ? 15 : 14;

      for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
          // Normalised diagonal distance: 0 = top-left, 1 = bottom-right
          const diagDist = (x + y) / (w + h - 2);

          // ── Organic wave front ────────────────────────────────────────
          // Two coarse noise octaves give the edge a chunky, scattered look.
          const n1 = hash2(Math.floor(x / 3), Math.floor(y / 3)) * 0.10; // coarse blobs
          const n2 = hash2(Math.floor(x / 7) + 13, Math.floor(y / 5) + 7) * 0.04; // mid detail
          // Gentle breathing animation once fully revealed
          const breathe = Math.sin(x * 0.09 + y * 0.06 + t * 0.3) * 0.012;
          const front = wave + n1 + n2 + breathe;

          if (diagDist > front) {
            // This pixel is ahead of the wave — fully transparent
            const idx = (y * w + x) * 4;
            data[idx + 3] = 0;
            continue;
          }

          // ── Bayer dithering ───────────────────────────────────────────
          const bx        = x % 4;
          const by        = y % 4;
          const threshold = (BAYER[by][bx] / 16) * 255;

          // Animated grain: two sinusoidal layers drift over time
          const grain =
            Math.abs(Math.sin(x * 0.65 + t * 0.22) * Math.cos(y * 0.85 + t * 0.15)) * 70 +
            Math.abs(Math.sin((x + y) * 0.37 + t * 0.10) * Math.sin(x * 0.2 - y * 0.3 + t * 0.18)) * 45;

          const visible = grain > threshold;
          const idx     = (y * w + x) * 4;

          data[idx]     = 28;
          data[idx + 1] = 22;
          data[idx + 2] = 14;
          data[idx + 3] = visible ? maxAlpha : 0;
        }
      }

      ctx.putImageData(imageData, 0, 0);
      t += ANIM_TICK;
      rafRef.current = requestAnimationFrame(draw);
    };

    rafRef.current = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(rafRef.current);
      window.removeEventListener('resize', resize);
    };
  }, [tier, prefersReduced, isOnboarding]);

  if (tier === 'low' || prefersReduced) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 w-full h-full pointer-events-none"
      style={{
        zIndex:         1,
        imageRendering: 'pixelated',
        mixBlendMode:   'multiply',
        opacity:        1,
      }}
    />
  );
}
