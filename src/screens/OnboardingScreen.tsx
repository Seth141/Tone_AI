import { PropsWithChildren, useEffect, useMemo, useRef, useState } from "react";
import { Alert, Animated, View, Text, Pressable, StyleSheet } from "react-native";
import { RunningManDots } from "../components/animations/RunningManDots";
import { Button, Card, DotText, H1, Input, Screen, Small, colors } from "../components/ui";
import { parseWorkoutText } from "../lib/workout/workoutImportParser";
import { useGamificationStore } from "../store/gamificationStore";
import { useHydrationStore } from "../store/hydrationStore";
import { useOnboardingStore } from "../store/onboardingStore";
import { useSleepStore } from "../store/sleepStore";
import { useWorkoutStore } from "../store/workoutStore";
import type { FitnessGoal } from "../types";

const goals: FitnessGoal[] = [
  "lose_fat",
  "build_muscle",
  "improve_endurance",
  "general_fitness",
  "flexibility",
];

const steps = ["welcome", "workoutImport", "goals", "baseline", "posture", "plan", "account", "badge"] as const;

// ─── Animation 4: Step-dot indicator ─────────────────────────────────────────
// A row of dots showing onboarding progress. The active dot animates to a wider
// pill shape using a spring so it feels snappy and alive.

function StepDot({ active }: { active: boolean }) {
  const widthAnim = useRef(new Animated.Value(active ? 20 : 6)).current;
  const opacAnim  = useRef(new Animated.Value(active ? 1 : 0.3)).current;

  useEffect(() => {
    // width → JS driver (native driver does not support layout props)
    Animated.spring(widthAnim, {
      toValue: active ? 20 : 6,
      friction: 7,
      tension: 80,
      useNativeDriver: false,
    }).start();

    // opacity → native driver (fast, GPU-side)
    Animated.timing(opacAnim, {
      toValue: active ? 1 : 0.3,
      duration: 220,
      useNativeDriver: true,
    }).start();
  }, [active]);

  // KEY FIX: width and opacity must live on SEPARATE Animated.Views.
  // Putting both on the same view causes React Native to claim the view for
  // the native driver (via opacity) and then reject the JS-driven width on
  // the same node — producing the "moved to native" error.
  //
  // Outer view  → owns width  (JS driver, no opacity)
  // Inner view  → owns opacity (native driver, no layout props)
  return (
    <Animated.View style={{ width: widthAnim, height: 6, borderRadius: 3, overflow: "hidden" }}>
      <Animated.View
        style={{
          width: "100%",
          height: "100%",
          borderRadius: 3,
          backgroundColor: colors.ink900,
          opacity: opacAnim,
        }}
      />
    </Animated.View>
  );
}

function StepIndicator({ total, current }: { total: number; current: number }) {
  return (
    <View style={styles.stepDots}>
      {Array.from({ length: total }, (_, i) => (
        <StepDot key={i} active={i === current} />
      ))}
    </View>
  );
}

// ─── Screen ───────────────────────────────────────────────────────────────────

export function OnboardingScreen({ onComplete }: { onComplete: () => void }) {
  const onboarding = useOnboardingStore();
  const { importExercises, resetWorkoutData } = useWorkoutStore();
  const { resetHydrationData } = useHydrationStore();
  const { resetSleepData } = useSleepStore();
  const { unlockBadge, addXP, hasBadge } = useGamificationStore();
  const [text, setText] = useState(onboarding.importedWorkoutText);
  const [name, setName] = useState(onboarding.name);
  const [email, setEmail] = useState(onboarding.email);

  const stepIndex = steps.indexOf(onboarding.currentStep as (typeof steps)[number]);
  const parsed = useMemo(() => parseWorkoutText(text), [text]);

  const handleFullReset = () => {
    onboarding.resetOnboarding();
    resetWorkoutData();
    resetHydrationData();
    resetSleepData();
  };

  return (
    <Screen centered>
      {/* Step indicator sits above the card */}
      <StepIndicator total={steps.length} current={Math.max(stepIndex, 0)} />

      {onboarding.currentStep === "welcome" && (
        <Card style={styles.hero}>
          <View style={styles.heroFrame}>
            <RunningManDots size={130} />
          </View>
          <DotText size="xs" style={{ color: colors.ink300 }}>AI-POWERED TRAINING</DotText>
          <H1>Glass Fitness</H1>
          <Small>AI-powered training, now on React Native.</Small>
          <Button title="Begin" size="lg" onPress={onboarding.nextStep} />
        </Card>
      )}

      {onboarding.currentStep === "workoutImport" && (
        <Card>
          <DotText size="xl">Import workout</DotText>
          <Input multiline value={text} onChangeText={setText} placeholder="Paste routine: Bench Press 4x8x135" />
          <Small>Detected exercises: {parsed.length}</Small>
          <Button
            title="Import and continue"
            onPress={() => {
              onboarding.setImportedWorkout(text, parsed);
              importExercises(parsed);
              onboarding.nextStep();
            }}
          />
          <Button title="Skip" variant="secondary" onPress={onboarding.nextStep} />
        </Card>
      )}

      {onboarding.currentStep === "goals" && (
        <Card>
          <DotText size="xl">Choose Goal</DotText>
          <View style={{ gap: 8 }}>
            {goals.map((goal) => (
              <Pressable
                key={goal}
                onPress={() => onboarding.setGoal(goal)}
                style={[
                  styles.choice,
                  onboarding.goal === goal && styles.choiceActive,
                ]}
              >
                <Text style={[
                  styles.choiceText,
                  onboarding.goal === goal && styles.choiceTextActive,
                ]}>
                  {goal.replaceAll("_", " ")}
                </Text>
              </Pressable>
            ))}
          </View>
          <Button title="Continue" onPress={onboarding.nextStep} disabled={!onboarding.goal} />
        </Card>
      )}

      {onboarding.currentStep === "baseline" && (
        <Card>
          <DotText size="xl">Baseline</DotText>
          <Small>Fitness level: {onboarding.fitnessLevel} / 5</Small>
          <View style={styles.row}>
            <Button
              title="−"
              variant="secondary"
              onPress={() =>
                onboarding.setBaseline({
                  fitnessLevel: Math.max(1, onboarding.fitnessLevel - 1),
                  experienceYears: onboarding.experienceYears,
                  workoutsPerWeek: onboarding.workoutsPerWeek,
                })
              }
            />
            <Button
              title="+"
              variant="secondary"
              onPress={() =>
                onboarding.setBaseline({
                  fitnessLevel: Math.min(5, onboarding.fitnessLevel + 1),
                  experienceYears: onboarding.experienceYears,
                  workoutsPerWeek: onboarding.workoutsPerWeek,
                })
              }
            />
          </View>
          <Button title="Continue" onPress={onboarding.nextStep} />
        </Card>
      )}

      {onboarding.currentStep === "posture" && (
        <Card>
          <DotText size="xl">Posture Scan</DotText>
          <Small>Native camera integration can be added with Expo Camera in the next step.</Small>
          <View style={styles.row}>
            <Button
              title="Skip"
              variant="secondary"
              onPress={() => {
                onboarding.setPostureScan(false);
                onboarding.nextStep();
              }}
            />
            <Button
              title="Mark Scanned"
              onPress={() => {
                onboarding.setPostureScan(true);
                onboarding.nextStep();
              }}
            />
          </View>
        </Card>
      )}

      {onboarding.currentStep === "plan" && (
        <Card>
          <DotText size="xl">Your Plan</DotText>
          <Small>Goal: {onboarding.goal ?? "general fitness"}</Small>
          <Small>Workouts / week: {onboarding.workoutsPerWeek}</Small>
          <Button title="Looks good" onPress={onboarding.nextStep} />
        </Card>
      )}

      {onboarding.currentStep === "account" && (
        <Card>
          <DotText size="xl">Create Account</DotText>
          <Input placeholder="Name" value={name} onChangeText={setName} />
          <Input placeholder="Email" keyboardType="email-address" value={email} onChangeText={setEmail} />
          <Button
            title="Continue"
            onPress={() => {
              if (name.trim().length < 2) return Alert.alert("Enter a valid name");
              if (!email.includes("@")) return Alert.alert("Enter a valid email");
              onboarding.setAccount(name.trim(), email.trim());
              onboarding.nextStep();
            }}
          />
        </Card>
      )}

      {onboarding.currentStep === "badge" && (
        <Card style={styles.hero}>
          <DotText size="2xl" glow>🏅</DotText>
          <DotText size="xl">First Steps</DotText>
          <Small>You completed onboarding. +50 XP</Small>
          <Button
            title="Enter App"
            size="lg"
            onPress={() => {
              if (!hasBadge("first-steps")) {
                unlockBadge({
                  id: "first-steps",
                  name: "First Steps",
                  description: "Completed onboarding",
                  icon: "star",
                  category: "special",
                });
                addXP(50);
              }
              onboarding.completeOnboarding();
              onComplete();
            }}
          />
        </Card>
      )}

      <View style={styles.row}>
        <Button
          title="Back"
          variant="ghost"
          onPress={onboarding.prevStep}
          disabled={onboarding.currentStep === "welcome"}
        />
        <Button title="Reset" variant="ghost" onPress={handleFullReset} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: { alignItems: "center", paddingVertical: 28, gap: 12 },
  heroFrame: {
    width: 148,
    height: 148,
    borderRadius: 24,
    backgroundColor: colors.cream200,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: "hidden",
    alignItems: "center",
    justifyContent: "center",
  },
  row: { flexDirection: "row", gap: 8, justifyContent: "space-between" },
  choice: {
    backgroundColor: colors.cream100,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    padding: 14,
  },
  choiceActive: {
    backgroundColor: colors.ink900,
    borderColor: colors.ink900,
  },
  choiceText: {
    fontFamily: "NDot",
    fontSize: 13,
    letterSpacing: 0.8,
    textTransform: "uppercase",
    color: colors.ink700,
  },
  choiceTextActive: {
    color: colors.white,
  },
  stepDots: {
    flexDirection: "row",
    gap: 5,
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 8,
  },
});
