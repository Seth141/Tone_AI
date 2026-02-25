'use client';

import { useState, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { GlassCard } from '@/components/ui/GlassCard';
import { Button } from '@/components/ui/Button';

interface TimelineEntry {
  id: string;
  date: string;
  imageUrl: string;
  label: string;
}

interface BodyTimelineProps {
  entries: TimelineEntry[];
  privacyEnabled?: boolean;
  onTogglePrivacy?: () => void;
}

export function BodyTimeline({
  entries,
  privacyEnabled = false,
  onTogglePrivacy,
}: BodyTimelineProps) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [compareIndex, setCompareIndex] = useState<number | null>(
    entries.length > 1 ? entries.length - 1 : null
  );
  const [sliderPosition, setSliderPosition] = useState(50);
  const containerRef = useRef<HTMLDivElement>(null);

  const handleSliderMove = useCallback(
    (e: React.MouseEvent | React.TouchEvent) => {
      if (!containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
      const x = clientX - rect.left;
      const pct = Math.max(0, Math.min(100, (x / rect.width) * 100));
      setSliderPosition(pct);
    },
    []
  );

  const months = groupByMonth(entries);

  if (entries.length === 0) {
    return (
      <GlassCard className="p-6 text-center">
        <div className="space-y-2">
          <div className="w-16 h-16 mx-auto rounded-2xl bg-white/5 border border-white/8 flex items-center justify-center">
            <svg className="w-8 h-8 text-white/20" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          </div>
          <p className="text-sm text-white/30">No progress photos yet</p>
          <p className="text-xs text-white/20">Add your first photo to start tracking changes.</p>
        </div>
      </GlassCard>
    );
  }

  const current = entries[selectedIndex];
  const compare = compareIndex != null ? entries[compareIndex] : null;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-medium text-white/60">Body Timeline</h3>
        {onTogglePrivacy && (
          <Button variant="ghost" size="sm" onClick={onTogglePrivacy}>
            {privacyEnabled ? 'Show' : 'Hide'}
          </Button>
        )}
      </div>

      {compare && !privacyEnabled ? (
        <GlassCard className="overflow-hidden">
          <div
            ref={containerRef}
            className="relative aspect-[3/4] cursor-ew-resize select-none"
            onMouseMove={handleSliderMove}
            onTouchMove={handleSliderMove}
          >
            <div className="absolute inset-0">
              <div
                className="w-full h-full bg-cover bg-center"
                style={{ backgroundImage: `url(${compare.imageUrl})` }}
              />
            </div>

            <div
              className="absolute inset-0 overflow-hidden"
              style={{ width: `${sliderPosition}%` }}
            >
              <div
                className="h-full bg-cover bg-center"
                style={{
                  backgroundImage: `url(${current.imageUrl})`,
                  width: containerRef.current ? `${containerRef.current.offsetWidth}px` : '100vw',
                }}
              />
            </div>

            <div
              className="absolute top-0 bottom-0 w-0.5 bg-white/50"
              style={{ left: `${sliderPosition}%` }}
            >
              <div className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-6 h-6 rounded-full bg-white/20 border border-white/40 flex items-center justify-center">
                <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M8 9l4-4 4 4m0 6l-4 4-4-4" />
                </svg>
              </div>
            </div>

            <div className="absolute bottom-2 left-2 px-2 py-1 rounded bg-black/50 text-[10px] text-white/60">
              {current.label}
            </div>
            <div className="absolute bottom-2 right-2 px-2 py-1 rounded bg-black/50 text-[10px] text-white/60">
              {compare.label}
            </div>
          </div>
        </GlassCard>
      ) : (
        <GlassCard className="overflow-hidden">
          <div className={`aspect-[3/4] ${privacyEnabled ? 'blur-xl' : ''} transition-all duration-500`}>
            <div
              className="w-full h-full bg-cover bg-center"
              style={{ backgroundImage: `url(${current.imageUrl})` }}
            />
          </div>
        </GlassCard>
      )}

      <div className="flex gap-2 overflow-x-auto pb-2 -mx-2 px-2">
        {Object.entries(months).map(([month, monthEntries]) => (
          <div key={month} className="space-y-1.5 shrink-0">
            <p className="text-[10px] text-white/25 font-mono uppercase">{month}</p>
            <div className="flex gap-1">
              {monthEntries.map((entry, i) => {
                const globalIdx = entries.indexOf(entry);
                return (
                  <button
                    key={entry.id}
                    onClick={() => setSelectedIndex(globalIdx)}
                    className={`w-10 h-14 rounded-md bg-cover bg-center border transition-all ${
                      globalIdx === selectedIndex
                        ? 'border-white/30 ring-1 ring-white/20'
                        : 'border-white/6 opacity-60 hover:opacity-100'
                    } ${privacyEnabled ? 'blur-sm' : ''}`}
                    style={{ backgroundImage: `url(${entry.imageUrl})` }}
                  />
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function groupByMonth(entries: TimelineEntry[]): Record<string, TimelineEntry[]> {
  const groups: Record<string, TimelineEntry[]> = {};
  entries.forEach((e) => {
    const date = new Date(e.date);
    const key = `${date.toLocaleString('default', { month: 'short' })} ${date.getFullYear()}`;
    if (!groups[key]) groups[key] = [];
    groups[key].push(e);
  });
  return groups;
}
