import type { FormScoreOutput, PoseFrame } from '@/types';

type PoseWorkerCallback = (result: FormScoreOutput) => void;

export class PoseAnalyzer {
  private worker: Worker | null = null;
  private callback: PoseWorkerCallback | null = null;
  private exerciseId: string = '';
  private isReady = false;

  async init(exerciseId: string, callback: PoseWorkerCallback): Promise<void> {
    this.exerciseId = exerciseId;
    this.callback = callback;

    return new Promise((resolve, reject) => {
      try {
        this.worker = new Worker(new URL('@/workers/poseWorker.ts', import.meta.url));

        this.worker.onmessage = (e) => {
          const { type, result } = e.data;
          if (type === 'READY') {
            this.isReady = true;
            resolve();
          } else if (type === 'FRAME_RESULT' && result && this.callback) {
            this.callback(result);
          }
        };

        this.worker.onerror = (err) => {
          reject(err);
        };

        this.worker.postMessage({ type: 'INIT' });
      } catch (err) {
        reject(err);
      }
    });
  }

  processFrame(frame: PoseFrame): void {
    if (!this.worker || !this.isReady) return;
    this.worker.postMessage({
      type: 'PROCESS_FRAME',
      frame,
      exerciseId: this.exerciseId,
    });
  }

  destroy(): void {
    if (this.worker) {
      this.worker.terminate();
      this.worker = null;
    }
    this.isReady = false;
    this.callback = null;
  }
}
