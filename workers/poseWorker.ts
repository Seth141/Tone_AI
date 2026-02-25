/// <reference lib="webworker" />

import type { FormScoreOutput, PoseFrame } from '@/types';

interface WorkerMessage {
  type: 'INIT' | 'PROCESS_FRAME';
  frame?: PoseFrame;
  exerciseId?: string;
}

interface WorkerResponse {
  type: 'READY' | 'FRAME_RESULT' | 'ERROR';
  result?: FormScoreOutput;
  error?: string;
}

let repCount = 0;
let lastPhase: 'up' | 'down' | 'neutral' = 'neutral';
let frameHistory: PoseFrame[] = [];
const MAX_HISTORY = 30;

function calculateAngle(
  a: { x: number; y: number },
  b: { x: number; y: number },
  c: { x: number; y: number }
): number {
  const radians =
    Math.atan2(c.y - b.y, c.x - b.x) - Math.atan2(a.y - b.y, a.x - b.x);
  let angle = Math.abs((radians * 180) / Math.PI);
  if (angle > 180) angle = 360 - angle;
  return angle;
}

function analyzeFrame(frame: PoseFrame, exerciseId: string): FormScoreOutput {
  const lm = frame.landmarks;
  if (!lm || lm.length < 33) {
    return { repCount, formScore: 0, tempo: 0, romQuality: 0, stability: 0 };
  }

  frameHistory.push(frame);
  if (frameHistory.length > MAX_HISTORY) frameHistory.shift();

  // Key joint indices (MediaPipe Pose):
  // 11=left shoulder, 12=right shoulder, 13=left elbow, 14=right elbow
  // 15=left wrist, 16=right wrist, 23=left hip, 24=right hip
  // 25=left knee, 26=right knee, 27=left ankle, 28=right ankle

  const leftKneeAngle = calculateAngle(lm[23], lm[25], lm[27]);
  const rightKneeAngle = calculateAngle(lm[24], lm[26], lm[28]);
  const leftElbowAngle = calculateAngle(lm[11], lm[13], lm[15]);
  const rightElbowAngle = calculateAngle(lm[12], lm[14], lm[16]);

  const avgKneeAngle = (leftKneeAngle + rightKneeAngle) / 2;
  const avgElbowAngle = (leftElbowAngle + rightElbowAngle) / 2;

  let primaryAngle = avgKneeAngle;
  let downThreshold = 100;
  let upThreshold = 155;

  if (exerciseId === 'bench-press' || exerciseId === 'ohp') {
    primaryAngle = avgElbowAngle;
    downThreshold = 80;
    upThreshold = 155;
  }

  const currentPhase: 'up' | 'down' | 'neutral' =
    primaryAngle < downThreshold ? 'down' : primaryAngle > upThreshold ? 'up' : 'neutral';

  if (lastPhase === 'down' && currentPhase === 'up') {
    repCount++;
  }
  lastPhase = currentPhase;

  const romQuality = calculateROMQuality(primaryAngle, downThreshold, exerciseId);
  const stability = calculateStability(frameHistory);
  const tempo = calculateTempo(frameHistory);

  const formScore = Math.round(
    romQuality * 0.4 + stability * 0.35 + Math.min(100, tempo * 10) * 0.25
  );

  return {
    repCount,
    formScore: Math.max(0, Math.min(100, formScore)),
    tempo,
    romQuality,
    stability,
  };
}

function calculateROMQuality(angle: number, targetBottom: number, _exerciseId: string): number {
  const depthRatio = Math.max(0, 1 - angle / 180);
  const targetDepth = Math.max(0, 1 - targetBottom / 180);
  if (depthRatio >= targetDepth) return 100;
  return Math.round((depthRatio / targetDepth) * 100);
}

function calculateStability(history: PoseFrame[]): number {
  if (history.length < 5) return 70;

  const recentHips = history.slice(-10).map((f) => ({
    x: (f.landmarks[23].x + f.landmarks[24].x) / 2,
    y: (f.landmarks[23].y + f.landmarks[24].y) / 2,
  }));

  let totalJitter = 0;
  for (let i = 1; i < recentHips.length; i++) {
    const dx = recentHips[i].x - recentHips[i - 1].x;
    const dy = recentHips[i].y - recentHips[i - 1].y;
    totalJitter += Math.sqrt(dx * dx + dy * dy);
  }

  const avgJitter = totalJitter / (recentHips.length - 1);
  return Math.round(Math.max(0, Math.min(100, 100 - avgJitter * 5000)));
}

function calculateTempo(history: PoseFrame[]): number {
  if (history.length < 10) return 2;
  const duration = (history[history.length - 1].timestamp - history[0].timestamp) / 1000;
  return Math.round((duration / Math.max(1, repCount)) * 10) / 10;
}

self.onmessage = (e: MessageEvent<WorkerMessage>) => {
  const { type, frame, exerciseId } = e.data;

  switch (type) {
    case 'INIT':
      repCount = 0;
      lastPhase = 'neutral';
      frameHistory = [];
      (self as unknown as Worker).postMessage({ type: 'READY' } as WorkerResponse);
      break;

    case 'PROCESS_FRAME':
      if (frame && exerciseId) {
        try {
          const result = analyzeFrame(frame, exerciseId);
          (self as unknown as Worker).postMessage({ type: 'FRAME_RESULT', result } as WorkerResponse);
        } catch (error) {
          (self as unknown as Worker).postMessage({
            type: 'ERROR',
            error: error instanceof Error ? error.message : 'Unknown error',
          } as WorkerResponse);
        }
      }
      break;
  }
};
