import { useEffect, useRef, useState } from "react";
import Svg, { Rect } from "react-native-svg";
import { colors } from "../ui";

// ─── Heart geometry ───────────────────────────────────────────────────────────
// Implicit heart equation: (x²+y²-1)³ − x²y³ ≤ 0
// x,y are normalised to [-1, 1] space.

const HEART_SCALE = 22;   // unit → viewBox
const HEART_CX    = 50;
const HEART_CY    = 45;
const GRID_STEP   = 2.6;  // spacing between dots
const SQUARE_HALF = 1.0;  // half-side of each dot square

type Point = { x: number; y: number };

function isInsideHeart(px: number, py: number): boolean {
  const nx =  (px - HEART_CX) / HEART_SCALE;
  const ny =  (HEART_CY - py) / HEART_SCALE; // flip Y (SVG y grows downward)
  const a  = nx * nx + ny * ny - 1;
  return a * a * a - nx * nx * ny * ny * ny <= 0;
}

function buildHeartDots(): Point[] {
  const pts: Point[] = [];
  const xMin = HEART_CX - HEART_SCALE * 1.15;
  const xMax = HEART_CX + HEART_SCALE * 1.15;
  const yMin = HEART_CY - HEART_SCALE * 1.48;
  const yMax = HEART_CY + HEART_SCALE * 1.15;

  for (let px = xMin; px <= xMax; px += GRID_STEP) {
    for (let py = yMin; py <= yMax; py += GRID_STEP) {
      if (isInsideHeart(px, py)) pts.push({ x: px, y: py });
    }
  }

  // Bottom → top: sort by descending SVG y so the heart fills tip-first
  pts.sort((a, b) => b.y - a.y);
  return pts;
}

const HEART_DOTS = buildHeartDots();
const TOTAL      = HEART_DOTS.length;

// ─── Timing ───────────────────────────────────────────────────────────────────
//  Phase 0.00 – BUILD_END  : dots build up from bottom to top
//  BUILD_END – HOLD_END    : heart fully visible, held for ~3 s
//  HOLD_END  – FADE_END    : fade out
//  FADE_END  – 1.00        : blank pause before restart
//
//  Segment durations (seconds):  build=1.5  hold=3.0  fade=0.8  blank=0.5
const BUILD_S  = 1.5;
const HOLD_S   = 3.0;
const FADE_S   = 0.8;
const BLANK_S  = 0.5;
const TOTAL_S  = BUILD_S + HOLD_S + FADE_S + BLANK_S; // 5.8 s

const BUILD_END = BUILD_S                   / TOTAL_S; // 0.259
const HOLD_END  = (BUILD_S + HOLD_S)        / TOTAL_S; // 0.776
const FADE_END  = (BUILD_S + HOLD_S + FADE_S) / TOTAL_S; // 0.914

// ─── Component ───────────────────────────────────────────────────────────────
export function RunningManDots({ size = 130 }: { size?: number }) {
  const [lp, setLp]  = useState(0);
  const raf          = useRef<number | null>(null);
  const lastTime     = useRef<number>(0);

  useEffect(() => {
    const tick = (time: number) => {
      if (!lastTime.current) lastTime.current = time;
      const dt = Math.min(0.05, (time - lastTime.current) / 1000);
      lastTime.current = time;
      setLp((p) => (p + dt / TOTAL_S) % 1);
      raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
    return () => { if (raf.current != null) cancelAnimationFrame(raf.current); };
  }, []);

  // Number of dots revealed so far (0 → TOTAL during build phase)
  const revealFrac   = lp < BUILD_END ? lp / BUILD_END : 1;
  const visibleCount = Math.min(TOTAL, Math.max(0, Math.floor(TOTAL * revealFrac)));

  // Master opacity: 1 during build + hold, linear fade, then 0
  const globalOpacity =
    lp < HOLD_END  ? 1 :
    lp < FADE_END  ? 1 - (lp - HOLD_END) / (FADE_END - HOLD_END) :
    0;

  // Skip render during blank phase
  if (globalOpacity <= 0 || visibleCount === 0) {
    return <Svg width={size} height={size} viewBox="0 0 100 100" />;
  }

  const op = globalOpacity * 0.88;
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100">
      {HEART_DOTS.slice(0, visibleCount).map((dot, idx) => (
        <Rect
          key={`h-${idx}`}
          x={dot.x - SQUARE_HALF}
          y={dot.y - SQUARE_HALF}
          width={SQUARE_HALF * 2}
          height={SQUARE_HALF * 2}
          fill={colors.ink900}
          opacity={op}
        />
      ))}
    </Svg>
  );
}
