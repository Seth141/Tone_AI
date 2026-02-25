'use client';

import { motion } from 'framer-motion';
import { useGamificationStore } from '@/store/gamificationStore';

export function XPBar() {
  const { level, xp, getXPForLevel, prestige } = useGamificationStore();
  const xpNeeded = getXPForLevel(level);
  const pct = (xp / xpNeeded) * 100;

  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between text-[10px]">
        <span className="text-white/40 font-mono uppercase tracking-widest">
          Lv. {level}{prestige > 0 ? ` (P${prestige})` : ''}
        </span>
        <span className="text-white/30">{xp} / {xpNeeded} XP</span>
      </div>
      <div className="h-1.5 w-full rounded-full bg-white/5 overflow-hidden">
        <motion.div
          className="h-full rounded-full bg-gradient-to-r from-white/15 to-white/30"
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ type: 'spring', stiffness: 100, damping: 20 }}
        />
      </div>
    </div>
  );
}
