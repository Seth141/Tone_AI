'use client';

/**
 * Sand crumble + rebuild transition.
 * Plain 2D canvas — zero WebGL, zero pointer-event interference.
 *
 * Phases per burst:
 *   0 → CRUMBLE_MS : particles spread from button surface,
 *                    gravity + soft-bounce walls keep them inside button bounds.
 *   CRUMBLE_MS → TOTAL_MS : particles fly back toward their home positions,
 *                            then fade to reveal the button beneath.
 */

import { useRef, useEffect } from 'react';
import { sandTransitionBus, type SandTriggerPayload } from '@/lib/utils/sandTransitionBus';
import { usePerformanceTier } from '@/lib/utils/usePerformanceTier';
import { useReducedMotion } from '@/lib/utils/useReducedMotion';

/* ── Constants ──────────────────────────────────────────── */
const CRUMBLE_MS = 380;
const REBUILD_MS = 460;
const TOTAL_MS   = CRUMBLE_MS + REBUILD_MS;
const MARGIN     = 14;   // px outside button the particles can wander
const GRAVITY    = 0.10; // downward acceleration per frame (crumble)
const DRAG       = 0.93; // velocity damping each frame

const COUNTS = { low: 0, medium: 300, high: 500 } as const;

/* ── Types ──────────────────────────────────────────────── */
interface SandParticle {
  x: number; y: number;
  vx: number; vy: number;
  radius: number;
  homeX: number; homeY: number;
}

interface Burst {
  rect: DOMRect;
  particles: SandParticle[];
  startMs: number;
}

/* ── Component ──────────────────────────────────────────── */
export function SandTransitionOverlay() {
  const canvasRef      = useRef<HTMLCanvasElement>(null);
  const burstsRef      = useRef<Burst[]>([]);
  const rafRef         = useRef<number>(0);
  const tier           = usePerformanceTier();
  const prefersReduced = useReducedMotion();

  useEffect(() => {
    if (tier === 'low' || prefersReduced) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      canvas.width  = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    /* ── Animation loop ──────────────────────────────── */
    const draw = (now: number) => {
      rafRef.current = requestAnimationFrame(draw);

      // Prune finished bursts
      burstsRef.current = burstsRef.current.filter(
        (b) => now - b.startMs < TOTAL_MS + 60
      );

      if (burstsRef.current.length === 0) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        return;
      }

      ctx.clearRect(0, 0, canvas.width, canvas.height);

      for (const burst of burstsRef.current) {
        const elapsed    = now - burst.startMs;
        const { rect }   = burst;

        const bLeft   = rect.left   - MARGIN;
        const bRight  = rect.right  + MARGIN;
        const bTop    = rect.top    - MARGIN;
        const bBottom = rect.bottom + MARGIN * 2; // extra room below for crumble

        const isRebuild = elapsed > CRUMBLE_MS;
        const phase     = isRebuild
          ? (elapsed - CRUMBLE_MS) / REBUILD_MS   // 0→1
          : elapsed / CRUMBLE_MS;                  // 0→1

        for (const p of burst.particles) {
          if (!isRebuild) {
            /* ── Crumble: gravity + hard boundary clamp ── */
            p.vy += GRAVITY;
            p.vx *= DRAG;
            p.vy *= DRAG;

            p.x += p.vx;
            p.y += p.vy;

            // Hard clamp: bounce off walls so particles NEVER leave button area
            if (p.x < bLeft)   { p.x = bLeft;   p.vx =  Math.abs(p.vx) * 0.35; }
            if (p.x > bRight)  { p.x = bRight;  p.vx = -Math.abs(p.vx) * 0.35; }
            if (p.y < bTop)    { p.y = bTop;    p.vy =  Math.abs(p.vy) * 0.35; }
            if (p.y > bBottom) { p.y = bBottom; p.vy = -Math.abs(p.vy) * 0.20; }
          } else {
            /* ── Rebuild: particles rush back home ── */
            const dx   = p.homeX - p.x;
            const dy   = p.homeY - p.y;
            const dist = Math.sqrt(dx * dx + dy * dy);

            if (dist > 0.5) {
              // Acceleration toward home, grows stronger as rebuild progresses
              const strength = 0.12 + phase * 0.20;
              p.vx += (dx / dist) * dist * strength;
              p.vy += (dy / dist) * dist * strength;
            }

            p.vx *= 0.80;
            p.vy *= 0.80;
            p.x  += p.vx;
            p.y  += p.vy;
          }

          /* ── Draw ── */
          // Alpha: fully opaque during crumble, fade to zero as rebuild completes
          const alpha = isRebuild
            ? Math.max(0, 1 - phase * phase)  // ease-out fade
            : 0.82 - phase * 0.08;            // slight fade during crumble

          if (alpha <= 0) continue;

          // Particle shrinks slightly as it rebuilds
          const r = Math.max(0.4, p.radius * (isRebuild ? 1 - phase * 0.5 : 1));

          ctx.beginPath();
          ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(52, 46, 38, ${alpha.toFixed(3)})`;
          ctx.fill();
        }
      }
    };

    rafRef.current = requestAnimationFrame(draw);

    /* ── Listen for button triggers ─────────────────── */
    const count = COUNTS[tier];
    const off   = sandTransitionBus.on((payload: SandTriggerPayload) => {
      const { left, top, width, height } = payload.origin;

      const particles: SandParticle[] = [];
      for (let i = 0; i < count; i++) {
        // Random home position distributed across button face
        const homeX = left + Math.random() * width;
        const homeY = top  + Math.random() * height;

        // Start at home, tiny random velocity for crumble spread
        const angle = Math.random() * Math.PI * 2;
        const speed = 0.5 + Math.random() * 1.5;

        particles.push({
          x:      homeX,
          y:      homeY,
          vx:     Math.cos(angle) * speed,
          vy:     Math.sin(angle) * speed,
          radius: 1.0 + Math.random() * 2.4,
          homeX,
          homeY,
        });
      }

      burstsRef.current.push({
        rect:     payload.origin,
        particles,
        startMs:  performance.now(),
      });
    });

    return () => {
      cancelAnimationFrame(rafRef.current);
      window.removeEventListener('resize', resize);
      off();
    };
  }, [tier, prefersReduced]);

  if (tier === 'low' || prefersReduced) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{
        position:      'fixed',
        inset:         0,
        width:         '100%',
        height:        '100%',
        pointerEvents: 'none',
        zIndex:        9998,
        touchAction:   'none',
      }}
    />
  );
}
