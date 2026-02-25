'use client';

import { motion } from 'framer-motion';
import { GlassCard } from '@/components/ui/GlassCard';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { useGamificationStore } from '@/store/gamificationStore';

export function QuestList() {
  const { quests } = useGamificationStore();

  const active = quests.filter(
    (q) => new Date(q.expiresAt).getTime() > Date.now() && q.progress < q.target
  );

  if (active.length === 0) {
    return (
      <GlassCard variant="small" className="p-4 text-center">
        <p className="text-xs text-white/30">No active quests. Check back soon.</p>
      </GlassCard>
    );
  }

  return (
    <div className="space-y-2">
      {active.map((quest, i) => (
        <motion.div
          key={quest.id}
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: i * 0.05 }}
        >
          <GlassCard variant="small" className="p-4 space-y-2">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium">{quest.title}</p>
                <p className="text-xs text-white/30">{quest.description}</p>
              </div>
              <span className="text-[10px] text-white/20 font-mono">
                +{quest.xpReward} XP
              </span>
            </div>
            <ProgressBar value={quest.progress} max={quest.target} height={3} showLabel />
          </GlassCard>
        </motion.div>
      ))}
    </div>
  );
}
