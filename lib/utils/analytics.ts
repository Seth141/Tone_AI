type AnalyticsEvent =
  | { type: 'onboarding_complete'; step: string }
  | { type: 'workout_complete'; exerciseId: string; sets: number; formScore: number }
  | { type: 'streak_break'; streakLength: number }
  | { type: 'sphere_interaction'; action: 'rotate' | 'zoom' | 'tap_satellite' }
  | { type: 'feature_engagement'; feature: string; action: string }
  | { type: 'hydration_logged'; amountMl: number }
  | { type: 'sleep_logged'; hours: number }
  | { type: 'badge_unlocked'; badgeId: string }
  | { type: 'level_up'; newLevel: number }
  | { type: 'page_view'; path: string };

const eventQueue: AnalyticsEvent[] = [];
let flushTimeout: ReturnType<typeof setTimeout> | null = null;

export function trackEvent(event: AnalyticsEvent): void {
  eventQueue.push(event);

  if (typeof window !== 'undefined') {
    console.debug('[Analytics]', event.type, event);
  }

  if (!flushTimeout) {
    flushTimeout = setTimeout(flushEvents, 5000);
  }
}

async function flushEvents(): Promise<void> {
  flushTimeout = null;
  if (eventQueue.length === 0) return;

  const batch = eventQueue.splice(0, eventQueue.length);

  try {
    // Stub: replace with actual analytics endpoint
    // await fetch('/api/analytics', {
    //   method: 'POST',
    //   headers: { 'Content-Type': 'application/json' },
    //   body: JSON.stringify({ events: batch, timestamp: Date.now() }),
    // });
  } catch {
    eventQueue.unshift(...batch);
  }
}

export function trackPageView(path: string): void {
  trackEvent({ type: 'page_view', path });
}
