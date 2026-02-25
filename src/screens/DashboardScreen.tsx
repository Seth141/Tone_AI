import { useEffect, useRef, useState } from "react";
import {
  Animated,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Card, DotText, H1, ProgressBar, Screen, Small, colors } from "../components/ui";
import { useGamificationStore } from "../store/gamificationStore";
import { useHydrationStore } from "../store/hydrationStore";
import { useOnboardingStore } from "../store/onboardingStore";
import { useSleepStore } from "../store/sleepStore";
import { useWorkoutStore } from "../store/workoutStore";

// ─── Conversation data ────────────────────────────────────────────────────────

const GREETING =
  "Hey! I'm Tone, your AI fitness coach. 👋\n\nHow did you sleep last night?";

const SLEEP_OPTIONS = ["😴 Really well", "😐 It was okay", "😩 Pretty rough"];

const HYDRATION_QUESTION: Record<string, string> = {
  "😴 Really well":
    "Love that! Quality sleep supercharges recovery. 💪\n\nNow tell me — how's your water intake been today?",
  "😐 It was okay":
    "Not bad! Aim for 7–9 hours consistently for peak performance.\n\nSpeaking of recovery — how's your hydration today?",
  "😩 Pretty rough":
    "Sorry to hear that 😔 Try getting to bed 30 minutes earlier tonight.\n\nHow about your water intake — are you staying hydrated?",
};

const HYDRATION_OPTIONS = ["💧 Hit my goal", "🚰 About halfway", "😅 Barely any"];

const CLOSING = "\n\nTuning your workout to fit your sleep and hydration levels. ⚙️";

const SUMMARY: Record<string, Record<string, string>> = {
  "😴 Really well": {
    "💧 Hit my goal":
      "You're absolutely crushing it! 🔥 Sleep and hydration are both dialed in — your recovery is optimal. Keep this momentum going into your next session!" + CLOSING,
    "🚰 About halfway":
      "Great sleep! Top up your water for the rest of the day — even small sips add up and you'll feel the difference in your workout." + CLOSING,
    "😅 Barely any":
      "Solid sleep, but your hydration needs attention. Try setting hourly reminders to drink water. Your body will thank you at the gym! 💪" + CLOSING,
  },
  "😐 It was okay": {
    "💧 Hit my goal":
      "Good hydration habits! Work on locking in those extra few hours of sleep and you'll notice a major difference in your performance and mood." + CLOSING,
    "🚰 About halfway":
      "A decent baseline — aim to tighten up both sleep and water this week for a noticeable boost. Small, consistent habits win the long game." + CLOSING,
    "😅 Barely any":
      "Let's build better habits together. Start tomorrow: drink a full glass of water right when you wake up, and wind down screens by 10 pm. You've got this! 🙌" + CLOSING,
  },
  "😩 Pretty rough": {
    "💧 Hit my goal":
      "Your hydration is 🔥 — that's a real positive. Tonight: no screens 1 hour before bed, keep the room cool, and aim for 8 hours. Sleep is your #1 recovery tool." + CLOSING,
    "🚰 About halfway":
      "Recovery is a challenge right now. Prioritise both sleep and hydration today — try 500 ml of water right now and plan an early bedtime tonight. 🌙" + CLOSING,
    "😅 Barely any":
      "Your body needs some TLC. Start with a big glass of water, take it easy today, and plan an early bedtime. Small steps forward — that's how progress is made. 💙" + CLOSING,
  },
};


// ─── AIChatModal ──────────────────────────────────────────────────────────────

interface Message {
  id:   string;
  role: "ai" | "user";
  text: string;
}

function addMsg(prev: Message[], role: "ai" | "user", text: string): Message[] {
  return [...prev, { id: String(Date.now() + Math.random()), role, text }];
}

function AIChatModal({
  visible,
  onClose,
}: {
  visible: boolean;
  onClose: () => void;
}) {
  const slideAnim   = useRef(new Animated.Value(700)).current;
  const overlayAnim = useRef(new Animated.Value(0)).current;
  const optionsFade = useRef(new Animated.Value(0)).current;

  const scrollRef     = useRef<ScrollView>(null);
  const [messages,    setMessages]    = useState<Message[]>([]);
  const [stage,       setStage]       = useState(0);
  const [sleepChoice, setSleepChoice] = useState("");

  const showOptions = (delay = 0) => {
    optionsFade.setValue(0);
    setTimeout(() => {
      Animated.timing(optionsFade, { toValue: 1, duration: 240, useNativeDriver: true }).start();
    }, delay);
  };

  // ── Open / close animation ──────────────────────────────────────────────────
  useEffect(() => {
    if (visible) {
      // Reset
      setStage(0);
      setSleepChoice("");
      optionsFade.setValue(0);
      setMessages([{ id: "greeting", role: "ai", text: GREETING }]);

      slideAnim.setValue(700);
      Animated.parallel([
        Animated.spring(slideAnim,   { toValue: 0, friction: 10, tension: 65, useNativeDriver: true }),
        Animated.timing(overlayAnim, { toValue: 1, duration: 300, useNativeDriver: true }),
      ]).start(() => showOptions());
    }
  }, [visible]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleClose = () => {
    Animated.parallel([
      Animated.timing(slideAnim,   { toValue: 700, duration: 280, useNativeDriver: true }),
      Animated.timing(overlayAnim, { toValue: 0,   duration: 280, useNativeDriver: true }),
    ]).start(() => onClose());
  };

  // ── User picks sleep ────────────────────────────────────────────────────────
  const handleSleepChoice = (choice: string) => {
    setSleepChoice(choice);
    setMessages((prev) =>
      addMsg(addMsg(prev, "user", choice), "ai", HYDRATION_QUESTION[choice]),
    );
    setStage(1);
    showOptions(120);
  };

  // ── User picks hydration ────────────────────────────────────────────────────
  const handleHydrationChoice = (choice: string) => {
    const summary = SUMMARY[sleepChoice]?.[choice] ?? SUMMARY["😐 It was okay"]["🚰 About halfway"];
    setMessages((prev) =>
      addMsg(addMsg(prev, "user", choice), "ai", summary),
    );
    setStage(2);
    showOptions(120);
  };

  // ── Auto-scroll on new message ──────────────────────────────────────────────
  useEffect(() => {
    setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 80);
  }, [messages]);

  const currentOptions =
    stage === 0 ? SLEEP_OPTIONS :
    stage === 1 ? HYDRATION_OPTIONS :
    null;

  return (
    <Modal visible={visible} transparent animationType="none" statusBarTranslucent>
      <Animated.View style={[chatStyles.overlay, { opacity: overlayAnim }]}>
        <Pressable style={StyleSheet.absoluteFillObject} onPress={handleClose} />
      </Animated.View>

      <Animated.View style={[chatStyles.sheet, { transform: [{ translateY: slideAnim }] }]}>
        {/* Header */}
        <View style={chatStyles.header}>
          <View style={chatStyles.headerLeft}>
            <View style={chatStyles.orbDot} />
            <DotText size="sm" style={{ color: colors.white, letterSpacing: 1.4 }}>TONE AI</DotText>
          </View>
          <Pressable onPress={handleClose} style={chatStyles.closeBtn}>
            <DotText size="sm" style={{ color: colors.ink300 }}>✕</DotText>
          </Pressable>
        </View>

        {/* Messages */}
        <ScrollView
          ref={scrollRef}
          style={chatStyles.messages}
          contentContainerStyle={{ padding: 16, gap: 10 }}
          showsVerticalScrollIndicator={false}
        >
          {messages.map((msg) => (
            <View
              key={msg.id}
              style={[chatStyles.bubble, msg.role === "user" ? chatStyles.userBubble : chatStyles.aiBubble]}
            >
              <Text style={[chatStyles.bubbleText, msg.role === "user" && chatStyles.userBubbleText]}>
                {msg.text}
              </Text>
            </View>
          ))}
        </ScrollView>

        {/* Option buttons */}
        <Animated.View style={[chatStyles.options, { opacity: optionsFade }]}>
          {currentOptions
            ? currentOptions.map((opt) => (
                <Pressable
                  key={opt}
                  style={chatStyles.optionBtn}
                  onPress={() => stage === 0 ? handleSleepChoice(opt) : handleHydrationChoice(opt)}
                >
                  <DotText size="xs" style={chatStyles.optionText}>{opt}</DotText>
                </Pressable>
              ))
            : <Pressable style={chatStyles.doneBtn} onPress={handleClose}>
                <DotText size="sm" style={{ color: colors.white, letterSpacing: 1 }}>GOT IT 💪</DotText>
              </Pressable>
          }
        </Animated.View>
      </Animated.View>
    </Modal>
  );
}

// ─── AI Assistant Orb ─────────────────────────────────────────────────────────

function AIAssistantOrb({ onPress }: { onPress: () => void }) {
  const ring1Scale   = useRef(new Animated.Value(1)).current;
  const ring1Opacity = useRef(new Animated.Value(0.55)).current;
  const ring2Scale   = useRef(new Animated.Value(1)).current;
  const ring2Opacity = useRef(new Animated.Value(0.35)).current;
  const orbScale     = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    const ring1Anim = Animated.loop(
      Animated.parallel([
        Animated.timing(ring1Scale,   { toValue: 2.2, duration: 2200, useNativeDriver: true }),
        Animated.timing(ring1Opacity, { toValue: 0,   duration: 2200, useNativeDriver: true }),
      ]),
    );
    const ring2Anim = Animated.loop(
      Animated.sequence([
        Animated.delay(800),
        Animated.parallel([
          Animated.timing(ring2Scale,   { toValue: 2.0, duration: 2200, useNativeDriver: true }),
          Animated.timing(ring2Opacity, { toValue: 0,   duration: 2200, useNativeDriver: true }),
        ]),
      ]),
    );
    const orbAnim = Animated.loop(
      Animated.sequence([
        Animated.timing(orbScale, { toValue: 1.07, duration: 1100, useNativeDriver: true }),
        Animated.timing(orbScale, { toValue: 1.0,  duration: 1100, useNativeDriver: true }),
      ]),
    );
    ring1Anim.start(); ring2Anim.start(); orbAnim.start();
    return () => { ring1Anim.stop(); ring2Anim.stop(); orbAnim.stop(); };
  }, [ring1Scale, ring1Opacity, ring2Scale, ring2Opacity, orbScale]);

  return (
    <View style={styles.aiContainer}>
      <Pressable onPress={onPress} style={styles.aiOrbWrap}>
        <Animated.View style={[styles.aiRing, { transform: [{ scale: ring1Scale }], opacity: ring1Opacity }]} />
        <Animated.View style={[styles.aiRing, { transform: [{ scale: ring2Scale }], opacity: ring2Opacity }]} />
        <Animated.View style={[styles.aiOrb, { transform: [{ scale: orbScale }] }]}>
          <DotText size="sm" style={styles.aiLabel}>Tone</DotText>
        </Animated.View>
      </Pressable>

      <View style={{ alignItems: "center" }}>
        <View style={styles.bubbleTipOuter} />
        <View style={styles.bubbleTipInner} />
        <View style={styles.bubble}>
          <DotText size="xs" style={styles.bubbleText}>
            TAP TO CHAT WITH YOUR AI COACH
          </DotText>
        </View>
      </View>
    </View>
  );
}

// ─── Dashboard screen ─────────────────────────────────────────────────────────

export function DashboardScreen() {
  const { level, xp, getXPForLevel, currentStreak, badges } = useGamificationStore();
  const { name }                                             = useOnboardingStore();
  const { getTodayProgress, streak: hydrationStreak }        = useHydrationStore();
  const { getLastEntry }                                     = useSleepStore();
  const { history }                                          = useWorkoutStore();
  const sleep = getLastEntry();

  const [chatOpen, setChatOpen] = useState(false);

  return (
    <Screen>
      <H1>{name ? `Hey, ${name}` : "Welcome back"}</H1>
      <Small>Lv.{level} • {currentStreak}d streak</Small>

      <AIAssistantOrb onPress={() => setChatOpen(true)} />

      <Card>
        <DotText size="xs" style={{ color: colors.ink300 }}>XP PROGRESS</DotText>
        <Small>XP {xp} / {getXPForLevel(level)}</Small>
        <ProgressBar value={xp} max={getXPForLevel(level)} />
      </Card>

      <Card variant="small">
        <DotText size="xs" style={{ color: colors.ink300 }}>WELLNESS</DotText>
        <Small>Hydration {Math.round(getTodayProgress() * 100)}%</Small>
        <Small>Hydration streak: {hydrationStreak}d</Small>
        <Small>Sleep: {sleep ? `${sleep.hoursSlept}h, quality ${sleep.quality}/10` : "No data"}</Small>
      </Card>

      <Card variant="small">
        <DotText size="xs" style={{ color: colors.ink300 }}>RECENT WORKOUTS</DotText>
        <Small>Sessions logged: {history.slice(0, 3).length}</Small>
        {history.slice(0, 3).map((w) => (
          <Small key={w.id}>{w.exerciseId} • {w.sets.length} sets • {w.weight}lb</Small>
        ))}
      </Card>

      <Card variant="small">
        <DotText size="xs" style={{ color: colors.ink300 }}>BADGES</DotText>
        <Small>Earned: {badges.length}</Small>
        {badges.slice(0, 3).map((b) => (
          <Small key={b.id}>{b.name}</Small>
        ))}
      </Card>

      {/* AI Chat modal — rendered at root so it overlays everything */}
      <AIChatModal visible={chatOpen} onClose={() => setChatOpen(false)} />
    </Screen>
  );
}

// ─── Orb styles ───────────────────────────────────────────────────────────────

const ORB_SIZE  = 68;
const RING_SIZE = ORB_SIZE + 8;

const styles = StyleSheet.create({
  aiContainer: { alignItems: "center", paddingVertical: 8 },
  aiOrbWrap: {
    width: ORB_SIZE + 48,
    height: ORB_SIZE + 48,
    alignItems: "center",
    justifyContent: "center",
  },
  aiRing: {
    position: "absolute",
    width: RING_SIZE, height: RING_SIZE,
    borderRadius: RING_SIZE / 2,
    borderWidth: 2,
    borderColor: colors.ink900,
  },
  aiOrb: {
    width: ORB_SIZE, height: ORB_SIZE,
    borderRadius: ORB_SIZE / 2,
    backgroundColor: colors.ink900,
    alignItems: "center", justifyContent: "center",
    shadowColor: "#000", shadowOpacity: 0.22, shadowRadius: 14,
    shadowOffset: { width: 0, height: 5 },
  },
  aiLabel: { color: colors.white, fontSize: 13, letterSpacing: 1.5 },

  bubbleTipOuter: {
    width: 0, height: 0,
    borderLeftWidth: 11, borderRightWidth: 11, borderBottomWidth: 13,
    borderStyle: "solid",
    borderLeftColor: "transparent", borderRightColor: "transparent",
    borderBottomColor: "rgba(0,0,0,0.10)",
    zIndex: 1, marginBottom: -2,
  },
  bubbleTipInner: {
    width: 0, height: 0,
    borderLeftWidth: 9, borderRightWidth: 9, borderBottomWidth: 11,
    borderStyle: "solid",
    borderLeftColor: "transparent", borderRightColor: "transparent",
    borderBottomColor: "rgba(253,251,247,0.96)",
    zIndex: 2, marginBottom: -1,
  },
  bubble: {
    backgroundColor: "rgba(253,251,247,0.96)",
    borderRadius: 16, borderWidth: 1, borderColor: "rgba(0,0,0,0.10)",
    paddingVertical: 12, paddingHorizontal: 18, alignItems: "center",
    shadowColor: "#000", shadowOpacity: 0.08, shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
  },
  bubbleText: { color: colors.ink700, textAlign: "center", letterSpacing: 1.1 },
});

// ─── Chat modal styles ────────────────────────────────────────────────────────

const chatStyles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.55)",
  },
  sheet: {
    position: "absolute",
    bottom: 0, left: 0, right: 0,
    height: "68%",
    backgroundColor: colors.cream50,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOpacity: 0.25,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: -4 },
  },
  header: {
    backgroundColor: colors.ink900,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  headerLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  orbDot: {
    width: 10, height: 10,
    borderRadius: 5,
    backgroundColor: colors.green,
  },
  closeBtn: {
    padding: 4,
  },
  messages: {
    flex: 1,
  },
  bubble: {
    maxWidth: "82%",
    borderRadius: 16,
    paddingVertical: 10,
    paddingHorizontal: 14,
  },
  aiBubble: {
    alignSelf: "flex-start",
    backgroundColor: colors.cream200,
    borderBottomLeftRadius: 4,
    borderWidth: 1,
    borderColor: colors.border,
  },
  userBubble: {
    alignSelf: "flex-end",
    backgroundColor: colors.ink900,
    borderBottomRightRadius: 4,
  },
  bubbleText: {
    fontFamily: "NDot",
    fontSize: 12,
    letterSpacing: 0.5,
    color: colors.ink900,
    lineHeight: 18,
  },
  userBubbleText: {
    color: colors.white,
  },
  options: {
    paddingHorizontal: 16,
    paddingVertical: 14,
    gap: 8,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    backgroundColor: colors.cream50,
  },
  optionBtn: {
    backgroundColor: colors.cream100,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 16,
    alignItems: "center",
  },
  optionText: {
    color: colors.ink700,
    letterSpacing: 0.8,
  },
  doneBtn: {
    backgroundColor: colors.ink900,
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: "center",
  },
});
