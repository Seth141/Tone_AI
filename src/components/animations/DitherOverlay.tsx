import { useEffect, useRef, useState } from "react";
import { StyleSheet, View } from "react-native";
import Svg, { Rect } from "react-native-svg";

// ─── Grid ────────────────────────────────────────────────────────────────────
// Dense uniform grid of small cream/white squares.
// 36 cols × 64 rows = 2304 squares covering the full screen.

const COLS   = 36;
const ROWS   = 64;
const SQUARE = 1.05; // square side in viewBox units (tight but not touching)

// ─── Colors ──────────────────────────────────────────────────────────────────
// Two alternating fill colors — pure white and a warm cream — to give the grid
// a richer, less monotone look. Assigned in a checkerboard pattern.
const COLOR_A = "#ffffff";         // white
const COLOR_B = "#efe6d8";         // cream200

// ─── Wave parameters ─────────────────────────────────────────────────────────
// Single plane wave sweeping ↘ along the cx+cy diagonal.
//   period  ≈ 2π / WAVE_SPEED ≈ 8.7 s  (slow, smooth)
//   visible waves across diagonal (≈141 vu) ≈ 141 × 0.13 / (2π) ≈ 2.9 bands
const WAVE_FREQ  = 0.13;  // rad / viewBox unit
const WAVE_SPEED = 1.55;  // rad / second  (≈ 4 s period — noticeably faster)

// Opacity range for the wave:
//   dim squares  → BASE_OP              (at wave trough)
//   bright squares → BASE_OP + WAVE_AMP (at wave crest)
const BASE_OP   = 0.08;  // floor opacity — always faintly visible
const WAVE_AMP  = 0.38;  // crest boost   — noticeable ripple band

// ─── Static positions (computed once) ────────────────────────────────────────
const DOTS = (() => {
  const pts: { key: string; cx: number; cy: number; diag: number; color: string }[] = [];
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const cx    = 1 + (c / (COLS - 1)) * 98;
      const cy    = 1 + (r / (ROWS - 1)) * 98;
      const color = (r + c) % 2 === 0 ? COLOR_A : COLOR_B;
      pts.push({ key: `${r}-${c}`, cx, cy, diag: cx + cy, color });
    }
  }
  return pts;
})();

// ─── Frame throttle ──────────────────────────────────────────────────────────
// 24 fps is more than enough for a slow diagonal wave.
const FRAME_MS = 1000 / 30; // 30 fps keeps the faster wave smooth

// ─── Component ───────────────────────────────────────────────────────────────
export function DitherOverlay() {
  const [phase, setPhase] = useState(0);
  const raf               = useRef<number | null>(null);
  const lastTime          = useRef<number>(0);
  const lastFrame         = useRef<number>(0);

  useEffect(() => {
    const tick = (time: number) => {
      raf.current = requestAnimationFrame(tick);

      if (!lastTime.current) {
        lastTime.current  = time;
        lastFrame.current = time;
      }
      if (time - lastFrame.current < FRAME_MS) return;

      const dt = Math.min(0.1, (time - lastTime.current) / 1000);
      lastTime.current  = time;
      lastFrame.current = time;

      setPhase((p) => (p + dt * WAVE_SPEED) % (Math.PI * 2));
    };

    raf.current = requestAnimationFrame(tick);
    return () => { if (raf.current != null) cancelAnimationFrame(raf.current); };
  }, []);

  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFillObject}>
      <Svg
        width="100%"
        height="100%"
        viewBox="0 0 100 100"
        preserveAspectRatio="xMidYMid slice"
      >
        {DOTS.map((dot) => {
          // Normalise sin() from [-1,1] → [0,1] then scale by WAVE_AMP
          const wave = (Math.sin(phase - dot.diag * WAVE_FREQ) + 1) * 0.5;
          const op   = BASE_OP + WAVE_AMP * wave;
          return (
            <Rect
              key={dot.key}
              x={dot.cx - SQUARE / 2}
              y={dot.cy - SQUARE / 2}
              width={SQUARE}
              height={SQUARE}
              fill={dot.color}
              opacity={op}
            />
          );
        })}
      </Svg>
    </View>
  );
}
