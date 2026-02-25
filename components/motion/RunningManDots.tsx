'use client';

/**
 * Dot-matrix stick figure running in place.
 * Uses a 5 px grid: all joint positions are snapped so every limb
 * looks like a chunky bitmap sprite, not a smooth vector.
 */

import { useEffect, useRef } from 'react';
import { useReducedMotion } from '@/lib/utils/useReducedMotion';

const GRID = 5;   // spacing between dots (px, logical)
const DOT  = 2.5; // dot diameter

function snap(v: number) {
  return Math.round(v / GRID) * GRID;
}

/** Draw a series of dots along the line (x1,y1)→(x2,y2), grid-snapped. */
function seg(
  ctx: CanvasRenderingContext2D,
  x1: number, y1: number,
  x2: number, y2: number,
) {
  const dx = x2 - x1, dy = y2 - y1;
  const len = Math.sqrt(dx * dx + dy * dy);
  const n   = Math.max(1, Math.round(len / GRID));
  const seen = new Set<string>();

  for (let i = 0; i <= n; i++) {
    const t  = i / n;
    const sx = snap(x1 + dx * t);
    const sy = snap(y1 + dy * t);
    const k  = `${sx},${sy}`;
    if (seen.has(k)) continue;
    seen.add(k);
    ctx.fillRect(sx - DOT / 2, sy - DOT / 2, DOT, DOT);
  }
}

/** Draw a dot-matrix circle (ring of dots, grid-snapped). */
function circle(
  ctx: CanvasRenderingContext2D,
  cx: number, cy: number,
  r: number,
) {
  const n    = Math.max(6, Math.round((2 * Math.PI * r) / GRID));
  const seen = new Set<string>();

  for (let i = 0; i < n; i++) {
    const a  = (i / n) * 2 * Math.PI;
    const sx = snap(cx + Math.cos(a) * r);
    const sy = snap(cy + Math.sin(a) * r);
    const k  = `${sx},${sy}`;
    if (seen.has(k)) continue;
    seen.add(k);
    ctx.fillRect(sx - DOT / 2, sy - DOT / 2, DOT, DOT);
  }
}

/**
 * Draw one frame of the running cycle.
 * @param phase  0 → 2π, 2 full cycles per second at normal speed.
 * cx,cy  is the hip pivot in canvas coordinates.
 */
function drawFrame(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  phase: number,
) {
  // Vertical bob — tiny, twice per stride cycle
  const bob = -Math.abs(Math.sin(phase)) * 3;

  /* ── Skeleton joint positions ── */
  const HX = cx, HY = cy + bob;           // hip
  const NX = cx + 1, NY = cy - 22 + bob;  // base of neck / top of torso
  const HeadX = cx + 1, HeadY = cy - 34 + bob;

  // Torso
  seg(ctx, NX, NY, HX, HY);
  // Head
  circle(ctx, HeadX, HeadY, 8);

  /* ── Arms ── */
  // Shoulders sit slightly outside the neck
  const RSX = NX - 7, RSY = NY + 2; // right shoulder
  const LSX = NX + 7, LSY = NY + 2; // left shoulder

  const ARM = 14;
  // Arms swing opposite to the same-side leg
  const rArmA = Math.sin(phase + Math.PI) * 0.55;
  const lArmA = Math.sin(phase)           * 0.55;

  const rEX = RSX + Math.sin(rArmA) * ARM * 0.55;
  const rEY = RSY + Math.cos(rArmA) * ARM * 0.55;
  const rHX = RSX + Math.sin(rArmA) * ARM;
  const rHY = RSY + Math.cos(rArmA) * ARM;

  const lEX = LSX + Math.sin(lArmA) * ARM * 0.55;
  const lEY = LSY + Math.cos(lArmA) * ARM * 0.55;
  const lHX = LSX + Math.sin(lArmA) * ARM;
  const lHY = LSY + Math.cos(lArmA) * ARM;

  seg(ctx, RSX, RSY, rEX, rEY);
  seg(ctx, rEX, rEY, rHX, rHY);
  seg(ctx, LSX, LSY, lEX, lEY);
  seg(ctx, lEX, lEY, lHX, lHY);

  /* ── Legs ── */
  const TL = 18, CL = 17; // thigh, calf lengths

  // Right leg
  const rTA = Math.sin(phase)           * 0.60;
  const rCB = Math.max(0, -Math.cos(phase))           * 0.85; // calf bends back on back-swing

  const rKX = HX + Math.sin(rTA) * TL;
  const rKY = HY + Math.cos(rTA) * TL;
  const rFX = rKX + Math.sin(rTA - rCB) * CL;
  const rFY = rKY + Math.cos(rTA - rCB) * CL;

  // Left leg (half-cycle offset)
  const lTA = Math.sin(phase + Math.PI) * 0.60;
  const lCB = Math.max(0, -Math.cos(phase + Math.PI)) * 0.85;

  const lKX = HX + Math.sin(lTA) * TL;
  const lKY = HY + Math.cos(lTA) * TL;
  const lFX = lKX + Math.sin(lTA - lCB) * CL;
  const lFY = lKY + Math.cos(lTA - lCB) * CL;

  seg(ctx, HX, HY, rKX, rKY);
  seg(ctx, rKX, rKY, rFX, rFY);
  seg(ctx, HX, HY, lKX, lKY);
  seg(ctx, lKX, lKY, lFX, lFY);
}

/* ── React component ─────────────────────────────────────── */

interface RunningManDotsProps {
  /** Logical width in px (height is auto ~1.5×) */
  size?:  number;
  color?: string;
  /** Stride cycles per second */
  speed?: number;
}

export function RunningManDots({
  size  = 96,
  color = 'var(--ink-900)',
  speed = 0.65,
}: RunningManDotsProps) {
  const canvasRef      = useRef<HTMLCanvasElement>(null);
  const rafRef         = useRef<number>(0);
  const prefersReduced = useReducedMotion();

  const W = size;
  const H = Math.round(size * 1.45);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr        = window.devicePixelRatio || 1;
    canvas.width     = W * dpr;
    canvas.height    = H * dpr;
    canvas.style.width  = `${W}px`;
    canvas.style.height = `${H}px`;
    ctx.scale(dpr, dpr);

    // cx,cy = hip pivot
    const cx = W / 2;
    const cy = H * 0.52;

    const resolvedColor = getComputedStyle(canvas).getPropertyValue('--ink-900').trim() || '#1a1a1a';
    ctx.fillStyle = color.startsWith('var(') ? resolvedColor || '#1a1a1a' : color;

    if (prefersReduced) {
      // Static mid-stride pose
      drawFrame(ctx, cx, cy, 0.4);
      return;
    }

    const start = performance.now();

    const loop = (now: number) => {
      rafRef.current = requestAnimationFrame(loop);
      const elapsed = (now - start) / 1000;
      const phase   = elapsed * Math.PI * 2 * speed;

      ctx.clearRect(0, 0, W, H);
      // Re-resolve colour each frame so CSS-var changes are picked up
      ctx.fillStyle = '#1a1a1a'; // ink-900 hardcoded for reliability in canvas
      drawFrame(ctx, cx, cy, phase);
    };

    rafRef.current = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafRef.current);
  }, [W, H, color, speed, prefersReduced]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{ imageRendering: 'pixelated', display: 'block' }}
    />
  );
}
