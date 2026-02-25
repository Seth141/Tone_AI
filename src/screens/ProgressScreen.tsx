import { useEffect, useRef, useState } from "react";
import { Animated, Pressable, StyleSheet, View } from "react-native";
import { Card, DotText, H1, ProgressBar, Screen, Small, colors } from "../components/ui";
import { calculateEnergy } from "../lib/energy/calculateEnergy";
import { useGamificationStore } from "../store/gamificationStore";
import { useHydrationStore } from "../store/hydrationStore";
import { useSleepStore } from "../store/sleepStore";
import { useWorkoutStore } from "../store/workoutStore";

// ─── Chart constants ──────────────────────────────────────────────────────────

const CHART_H    = 130;
const MAX_BARS   = 8;
const STAGGER_MS = 65;

type Metric = "form" | "hydration" | "sleep";

const METRIC_LABELS: Record<Metric, string> = {
  form:      "FORM",
  hydration: "HYDRATION",
  sleep:     "SLEEP",
};

const METRIC_COLORS: Record<Metric, string> = {
  form:      colors.ink900,
  hydration: colors.green,
  sleep:     colors.yellow,
};

const METRIC_TITLE: Record<Metric, string> = {
  form:      "FORM SCORE — LAST 8 SESSIONS",
  hydration: "HYDRATION — LAST 8 DAYS (% OF GOAL)",
  sleep:     "SLEEP — LAST 8 NIGHTS (% OF TARGET)",
};

const METRIC_EMPTY: Record<Metric, string> = {
  form:      "LOG A WORKOUT TO SEE YOUR CHART",
  hydration: "LOG WATER INTAKE TO SEE YOUR CHART",
  sleep:     "LOG SLEEP TO SEE YOUR CHART",
};

// ─── Data helpers ─────────────────────────────────────────────────────────────

interface BarData {
  value:   number;  // 0–100, normalised
  label:   string;
  isEmpty: boolean;
}

function getFormBars(
  history: Array<{ formScore: number }>,
): BarData[] {
  const recent = history.slice(0, MAX_BARS).reverse();
  return Array.from({ length: MAX_BARS }, (_, i) => {
    const e = recent[i];
    return e
      ? { value: e.formScore, label: `S${i + 1}`, isEmpty: false }
      : { value: 0,           label: "–",           isEmpty: true  };
  });
}

function getHydrationBars(
  entries: Array<{ amountMl: number; timestamp: string }>,
  dailyGoalMl: number,
): BarData[] {
  return Array.from({ length: MAX_BARS }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (MAX_BARS - 1 - i)); // oldest on left
    const dateKey = d.toISOString().split("T")[0];
    const total   = entries
      .filter((e) => e.timestamp.startsWith(dateKey))
      .reduce((sum, e) => sum + e.amountMl, 0);
    const pct = Math.min(100, Math.round((total / dailyGoalMl) * 100));
    return { value: pct, label: `D${i + 1}`, isEmpty: total === 0 };
  });
}

function getSleepBars(
  entries: Array<{ hoursSlept: number }>,
  targetHours: number,
): BarData[] {
  const recent = entries.slice(0, MAX_BARS).reverse();
  return Array.from({ length: MAX_BARS }, (_, i) => {
    const e = recent[i];
    if (!e) return { value: 0, label: "–", isEmpty: true };
    const pct = Math.min(100, Math.round((e.hoursSlept / targetHours) * 100));
    return { value: pct, label: `N${i + 1}`, isEmpty: false };
  });
}

// ─── ChartBar ─────────────────────────────────────────────────────────────────
// Re-mounts with a new key whenever the parent passes a new metric,
// so the staggered entrance animation replays on every metric switch.

function ChartBar({
  value, label, isEmpty, delay, accentColor,
}: BarData & { delay: number; accentColor: string }) {
  const heightAnim = useRef(new Animated.Value(0)).current;
  const fadeAnim   = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const targetH = isEmpty ? 0 : Math.max(3, (value / 100) * CHART_H);

    // fade — native driver, own Animated.View
    Animated.sequence([
      Animated.delay(delay),
      Animated.timing(fadeAnim, { toValue: 1, duration: 200, useNativeDriver: true }),
    ]).start();

    // height — JS driver, own Animated.View
    Animated.sequence([
      Animated.delay(delay),
      Animated.spring(heightAnim, {
        toValue: targetH,
        friction: 6,
        tension: 48,
        useNativeDriver: false,
      }),
    ]).start();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const barOpacity = isEmpty ? 0.15 : value >= 80 ? 0.95 : value >= 55 ? 0.65 : 0.40;

  return (
    <Animated.View style={[chartStyles.barCol, { opacity: fadeAnim }]}>
      <View style={chartStyles.barTrack}>
        <Animated.View
          style={[
            chartStyles.barFill,
            {
              height:          heightAnim,
              backgroundColor: accentColor,
              opacity:         barOpacity,
            },
          ]}
        />
      </View>
      <Small style={chartStyles.xLabel}>{label}</Small>
    </Animated.View>
  );
}

// ─── MetricTab ────────────────────────────────────────────────────────────────

function MetricTab({
  label, active, color, onPress,
}: { label: string; active: boolean; color: string; onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      style={[
        chartStyles.tab,
        active && { backgroundColor: color, borderColor: color },
      ]}
    >
      <DotText
        size="xs"
        style={[
          chartStyles.tabText,
          active && { color: colors.white },
        ]}
      >
        {label}
      </DotText>
    </Pressable>
  );
}

// ─── StatsChart ───────────────────────────────────────────────────────────────

function StatsChart({
  workoutHistory,
  hydrationEntries,
  dailyGoalMl,
  sleepEntries,
  targetHours,
}: {
  workoutHistory:    Array<{ formScore: number }>;
  hydrationEntries:  Array<{ amountMl: number; timestamp: string }>;
  dailyGoalMl:       number;
  sleepEntries:      Array<{ hoursSlept: number }>;
  targetHours:       number;
}) {
  const [metric, setMetric] = useState<Metric>("form");

  const bars: BarData[] =
    metric === "form"      ? getFormBars(workoutHistory)                          :
    metric === "hydration" ? getHydrationBars(hydrationEntries, dailyGoalMl)     :
                             getSleepBars(sleepEntries, targetHours);

  const hasData = bars.some((b) => !b.isEmpty);
  const accent  = METRIC_COLORS[metric];

  return (
    <Card>
      {/* ── Metric selector ── */}
      <View style={chartStyles.tabs}>
        {(["form", "hydration", "sleep"] as Metric[]).map((m) => (
          <MetricTab
            key={m}
            label={METRIC_LABELS[m]}
            active={metric === m}
            color={METRIC_COLORS[m]}
            onPress={() => setMetric(m)}
          />
        ))}
      </View>

      <DotText size="xs" style={{ color: colors.ink300 }}>{METRIC_TITLE[metric]}</DotText>

      {/* ── Chart ── */}
      <View style={chartStyles.chartWrap}>
        {/* Y-axis */}
        <View style={chartStyles.yAxis}>
          <Small style={chartStyles.yLabel}>100</Small>
          <Small style={chartStyles.yLabel}>50</Small>
          <Small style={chartStyles.yLabel}>0</Small>
        </View>

        {/* Bar area */}
        <View style={{ flex: 1 }}>
          {/* Reference lines */}
          {[100, 50, 0].map((pct) => (
            <View
              key={pct}
              pointerEvents="none"
              style={[chartStyles.refLine, { top: ((100 - pct) / 100) * CHART_H }]}
            />
          ))}

          {/* Bars — key changes on metric switch so all bars remount + re-animate */}
          <View key={metric} style={chartStyles.barsRow}>
            {bars.map((bar, i) => (
              <ChartBar
                key={i}
                {...bar}
                delay={i * STAGGER_MS}
                accentColor={accent}
              />
            ))}
          </View>

          {/* Empty state */}
          {!hasData && (
            <View style={chartStyles.emptyOverlay} pointerEvents="none">
              <Small style={{ color: colors.ink300, textAlign: "center" }}>
                {METRIC_EMPTY[metric]}
              </Small>
            </View>
          )}
        </View>
      </View>
    </Card>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const chartStyles = StyleSheet.create({
  tabs: {
    flexDirection: "row",
    gap: 6,
    marginBottom: 4,
  },
  tab: {
    flex: 1,
    alignItems: "center",
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.cream100,
  },
  tabText: {
    color: colors.ink500,
    fontSize: 9,
    letterSpacing: 0.8,
  },
  chartWrap: {
    flexDirection: "row",
    gap: 4,
    marginTop: 4,
  },
  yAxis: {
    width: 26,
    height: CHART_H,
    justifyContent: "space-between",
    alignItems: "flex-end",
    paddingRight: 4,
  },
  yLabel: {
    fontSize: 8,
    color: colors.ink300,
    lineHeight: 10,
  },
  refLine: {
    position: "absolute",
    left: 0,
    right: 0,
    height: 1,
    backgroundColor: "rgba(0,0,0,0.06)",
  },
  barsRow: {
    flexDirection: "row",
    height: CHART_H,
  },
  barCol: {
    flex: 1,
    alignItems: "center",
    justifyContent: "flex-end",
  },
  barTrack: {
    flex: 1,
    width: "100%",
    justifyContent: "flex-end",
    alignItems: "center",
  },
  barFill: {
    width: "60%",
    borderRadius: 3,
  },
  xLabel: {
    fontSize: 8,
    color: colors.ink300,
    marginTop: 5,
  },
  emptyOverlay: {
    ...StyleSheet.absoluteFillObject,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 16,
  },
});

// ─── Progress screen ──────────────────────────────────────────────────────────

export function ProgressScreen() {
  const game      = useGamificationStore();
  const hydration = useHydrationStore();
  const sleep     = useSleepStore();
  const workout   = useWorkoutStore();

  const lastSleep = sleep.getLastEntry();
  const energy    = calculateEnergy({
    sleepScore:         lastSleep ? lastSleep.quality * 10 : 50,
    lastWorkoutStrain:  workout.history.length ? 100 - workout.history[0].formScore : 30,
    hydrationPct:       hydration.getTodayProgress(),
    nutritionAdherence: 60,
  });

  const avgFormScore = workout.history.length
    ? Math.round(
        workout.history.slice(0, 10).reduce((s, w) => s + w.formScore, 0) /
        Math.min(workout.history.length, 10),
      )
    : 0;

  const zoneColor =
    energy.zone === "green"  ? colors.green :
    energy.zone === "yellow" ? colors.yellow :
                               colors.red;

  return (
    <Screen>
      <H1>Progress</H1>

      <Card>
        <DotText size="xs" style={{ color: colors.ink300 }}>ENERGY</DotText>
        <Small style={{ color: zoneColor }}>
          {energy.score} — {energy.zone.toUpperCase()} ZONE
        </Small>
        <Small>{energy.recommendation}</Small>
      </Card>

      <Card variant="small">
        <DotText size="xs" style={{ color: colors.ink300 }}>PERFORMANCE</DotText>
        <Small>Level {game.level}</Small>
        <ProgressBar value={game.xp} max={game.getXPForLevel(game.level)} />
        <Small>Streak: {game.currentStreak}d (best {game.longestStreak}d)</Small>
        <Small>Avg form: {avgFormScore}%</Small>
        <Small>Sleep debt: {sleep.getSleepDebt().toFixed(1)}h</Small>
      </Card>

      <Card variant="small">
        <DotText size="xs" style={{ color: colors.ink300 }}>BADGES</DotText>
        <Small>Earned: {game.badges.length}</Small>
        {game.badges.map((b) => (
          <Small key={b.id}>{b.name}</Small>
        ))}
      </Card>

      {/* ── Multi-metric animated chart ── */}
      <StatsChart
        workoutHistory={workout.history}
        hydrationEntries={hydration.entries}
        dailyGoalMl={hydration.dailyGoalMl}
        sleepEntries={sleep.entries}
        targetHours={sleep.targetHours}
      />
    </Screen>
  );
}
