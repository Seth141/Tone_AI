'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { PoseAnalyzer } from '@/lib/pose/analyzer';
import { GlassCard } from '@/components/ui/GlassCard';
import type { FormScoreOutput, PoseFrame } from '@/types';

interface FormCameraProps {
  exerciseId: string;
  onFormUpdate?: (score: FormScoreOutput) => void;
}

export function FormCamera({ exerciseId, onFormUpdate }: FormCameraProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const analyzerRef = useRef<PoseAnalyzer | null>(null);
  const animFrameRef = useRef<number>(0);
  const [isActive, setIsActive] = useState(false);
  const [formScore, setFormScore] = useState<FormScoreOutput | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleFormResult = useCallback(
    (result: FormScoreOutput) => {
      setFormScore(result);
      onFormUpdate?.(result);
    },
    [onFormUpdate]
  );

  const startCamera = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: 640, height: 480 },
      });

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }

      const analyzer = new PoseAnalyzer();
      await analyzer.init(exerciseId, handleFormResult);
      analyzerRef.current = analyzer;

      setIsActive(true);
      processFrames();
    } catch (err) {
      setError('Camera access denied or unavailable.');
    }
  }, [exerciseId, handleFormResult]);

  const processFrames = () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas || !analyzerRef.current) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const loop = () => {
      if (!video.paused && !video.ended) {
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        ctx.drawImage(video, 0, 0);

        const frame: PoseFrame = {
          landmarks: [],
          timestamp: performance.now(),
        };

        analyzerRef.current?.processFrame(frame);
      }
      animFrameRef.current = requestAnimationFrame(loop);
    };

    loop();
  };

  const stopCamera = useCallback(() => {
    cancelAnimationFrame(animFrameRef.current);
    analyzerRef.current?.destroy();
    analyzerRef.current = null;

    if (videoRef.current?.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach((t) => t.stop());
      videoRef.current.srcObject = null;
    }

    setIsActive(false);
  }, []);

  useEffect(() => {
    return () => stopCamera();
  }, [stopCamera]);

  return (
    <GlassCard className="overflow-hidden">
      <div className="relative aspect-[4/3] bg-black/50">
        <video
          ref={videoRef}
          className="w-full h-full object-cover"
          playsInline
          muted
        />
        <canvas ref={canvasRef} className="hidden" />

        {!isActive && !error && (
          <div className="absolute inset-0 flex items-center justify-center">
            <button
              onClick={startCamera}
              className="px-6 py-3 rounded-xl bg-white/10 border border-white/15 text-sm font-medium text-white hover:bg-white/15 transition-colors"
            >
              Enable Camera
            </button>
          </div>
        )}

        {error && (
          <div className="absolute inset-0 flex items-center justify-center p-6">
            <p className="text-sm text-red-400/70 text-center">{error}</p>
          </div>
        )}

        <AnimatePresence>
          {formScore && isActive && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-black/80 to-transparent"
            >
              <div className="flex items-center justify-between text-sm">
                <div className="flex gap-4">
                  <div>
                    <p className="text-[10px] text-white/30 uppercase">Reps</p>
                    <p className="text-lg font-bold">{formScore.repCount}</p>
                  </div>
                  <div>
                    <p className="text-[10px] text-white/30 uppercase">Form</p>
                    <p className="text-lg font-bold">{formScore.formScore}%</p>
                  </div>
                  <div>
                    <p className="text-[10px] text-white/30 uppercase">ROM</p>
                    <p className="text-lg font-bold">{formScore.romQuality}%</p>
                  </div>
                </div>
                <button
                  onClick={stopCamera}
                  className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center"
                >
                  <svg className="w-4 h-4 text-white/60" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </GlassCard>
  );
}
