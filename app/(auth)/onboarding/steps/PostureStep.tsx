'use client';

import { motion } from 'framer-motion';
import { useOnboardingStore } from '@/store/onboardingStore';
import { Button } from '@/components/ui/Button';
import { DotText } from '@/components/ui/DotText';

const EASE = [0.22, 1, 0.36, 1] as const;

export function PostureStep() {
  const { nextStep, prevStep, setPostureScan } = useOnboardingStore();

  const handleSkip = () => { setPostureScan(false); nextStep(); };
  const handleScan = () => { setPostureScan(true);  nextStep(); };

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ ease: EASE, duration: 0.4 }}
        className="space-y-1"
      >
        <DotText as="h2" size="2xl" className="text-ink-900">Posture scan</DotText>
        <p className="text-ink-500 text-sm">
          Optional: use your camera for a quick posture assessment.
        </p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, scale: 0.97 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.15, ease: EASE, duration: 0.45 }}
        className="rounded-2xl border p-6"
        style={{ background: 'var(--cream-100)', borderColor: 'var(--border)' }}
      >
        <div className="text-center space-y-4">
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1,   opacity: 1 }}
            transition={{ delay: 0.3, ease: EASE }}
            className="w-20 h-20 mx-auto rounded-2xl flex items-center justify-center"
            style={{ background: 'var(--cream-200)', border: '1px solid var(--border)' }}
          >
            <svg className="w-10 h-10" style={{ color: 'var(--ink-400)' }} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
            </svg>
          </motion.div>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="text-xs leading-relaxed"
            style={{ color: 'var(--foreground-muted)' }}
          >
            We&apos;ll use AI pose detection to analyse your standing posture.
            This takes about 10 seconds and helps personalise corrective exercises.
          </motion.p>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="flex gap-2 text-[10px] justify-center"
            style={{ color: 'var(--ink-400)' }}
          >
            <span className="px-2 py-0.5 rounded-full" style={{ background: 'var(--cream-200)', border: '1px solid var(--border)' }}>Camera required</span>
            <span className="px-2 py-0.5 rounded-full" style={{ background: 'var(--cream-200)', border: '1px solid var(--border)' }}>10 seconds</span>
          </motion.div>
        </div>
      </motion.div>

      <motion.div
        className="flex gap-3"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.55, duration: 0.4 }}
      >
        <Button variant="ghost"     onClick={prevStep}    className="flex-1" sandOnClick={false}>Back</Button>
        <Button variant="secondary" onClick={handleSkip}  className="flex-1" sandOnClick={false}>Skip</Button>
        <Button variant="primary"   onClick={handleScan}  className="flex-1">Scan</Button>
      </motion.div>
    </div>
  );
}
