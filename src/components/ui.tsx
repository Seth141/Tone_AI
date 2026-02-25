import { PropsWithChildren, useEffect, useRef } from "react";
import {
  Animated,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextStyle,
  TextInput,
  View,
  ViewStyle,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { DitherOverlay } from "./animations/DitherOverlay";

export const colors = {
  cream50: "#fdfbf7",
  cream100: "#f7f2ea",
  cream200: "#efe6d8",
  cream300: "#e3d5c0",
  ink900: "#1a1a1a",
  ink700: "#404040",
  ink500: "#6b6b6b",
  ink300: "#9a9a9a",
  ink100: "#d4d4d4",
  bg: "#fdfbf7",
  card: "#f7f2ea",
  text: "#1a1a1a",
  muted: "#6b6b6b",
  border: "rgba(0,0,0,0.10)",
  primary: "#1a1a1a",
  white: "#ffffff",
  green: "#1c5731",
  yellow: "#c5940c",
  red: "#972e28",
};

const radius = {
  sm: 8,
  md: 12,
  lg: 20,
};

// ─── Screen ──────────────────────────────────────────────────────────────────
// `centered` makes the scroll content area fill the full screen height and
// vertically centres its children — perfect for onboarding cards.

export function Screen({
  children,
  padded = true,
  centered = false,
}: PropsWithChildren<{ padded?: boolean; centered?: boolean }>) {
  return (
    <SafeAreaView style={styles.safe}>
      <DitherOverlay />
      <ScrollView
        style={styles.scrollFill}
        contentContainerStyle={[
          styles.screen,
          !padded && { paddingHorizontal: 0 },
          centered && styles.screenCentered,
        ]}
        keyboardShouldPersistTaps="handled"
      >
        {children}
      </ScrollView>
    </SafeAreaView>
  );
}

// ─── Card ─────────────────────────────────────────────────────────────────────
// Animation 1: Each card fades in and slides up 18 pt on mount.
// This fires automatically whenever the card is mounted (including when
// onboarding steps conditionally show/hide a card).

export function Card({
  children,
  variant = "default",
  style,
  delay = 0,
}: PropsWithChildren<{
  variant?: "default" | "small" | "solid";
  style?: ViewStyle;
  delay?: number;
}>) {
  const fadeAnim  = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(18)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 380,
        delay,
        useNativeDriver: true,
      }),
      Animated.sequence([
        Animated.delay(delay),
        Animated.spring(slideAnim, {
          toValue: 0,
          friction: 9,
          tension: 60,
          useNativeDriver: true,
        }),
      ]),
    ]).start();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <Animated.View
      style={[
        styles.card,
        variant === "small" && styles.cardSmall,
        variant === "solid" && styles.cardSolid,
        style,
        { opacity: fadeAnim, transform: [{ translateY: slideAnim }] },
      ]}
    >
      {children}
    </Animated.View>
  );
}

// ─── Typography ───────────────────────────────────────────────────────────────

export function H1({ children }: PropsWithChildren) {
  return <Text style={styles.h1}>{children}</Text>;
}

export function Body({ children }: PropsWithChildren) {
  return <Text style={styles.body}>{children}</Text>;
}

export function DotText({
  children,
  size = "md",
  glow = false,
  style,
}: PropsWithChildren<{ size?: "xs" | "sm" | "md" | "lg" | "xl" | "2xl"; glow?: boolean; style?: TextStyle }>) {
  return (
    <Text style={[styles.dotBase, dotSizes[size], glow && styles.dotGlow, style]}>
      {children}
    </Text>
  );
}

export function Small({ children, style }: PropsWithChildren<{ style?: TextStyle }>) {
  return <DotText size="xs" style={[styles.small, style]}>{children}</DotText>;
}

// ─── Button ───────────────────────────────────────────────────────────────────
// Animation 2: Press-in scales the button to 0.95, press-out springs back to 1.
// Uses the native driver so it stays smooth under JS load.

export function Button({
  title,
  onPress,
  disabled,
  variant = "primary",
  size = "md",
}: {
  title: string;
  onPress: () => void;
  disabled?: boolean;
  variant?: "primary" | "secondary" | "ghost";
  size?: "sm" | "md" | "lg";
}) {
  const scale = useRef(new Animated.Value(1)).current;

  const pressIn = () =>
    Animated.spring(scale, {
      toValue: 0.95,
      useNativeDriver: true,
      friction: 10,
      tension: 120,
    }).start();

  const pressOut = () =>
    Animated.spring(scale, {
      toValue: 1,
      useNativeDriver: true,
      friction: 6,
      tension: 80,
    }).start();

  return (
    <Animated.View style={{ transform: [{ scale }] }}>
      <Pressable
        onPress={onPress}
        onPressIn={pressIn}
        onPressOut={pressOut}
        disabled={disabled}
        style={[
          styles.button,
          variant === "primary"   && styles.buttonPrimary,
          variant === "secondary" && styles.buttonSecondary,
          variant === "ghost"     && styles.buttonGhost,
          size === "sm" && styles.buttonSm,
          size === "md" && styles.buttonMd,
          size === "lg" && styles.buttonLg,
          disabled && { opacity: 0.45 },
        ]}
      >
        <Text
          style={[
            styles.buttonTextBase,
            styles.buttonText,
            size === "sm" && { fontSize: 12 },
            size === "lg" && { fontSize: 16 },
            variant === "secondary" && { color: colors.ink700 },
            variant === "ghost"     && { color: colors.ink700 },
          ]}
        >
          {title}
        </Text>
      </Pressable>
    </Animated.View>
  );
}

// ─── ProgressBar ──────────────────────────────────────────────────────────────
// Animation 3: The fill bar smoothly animates its width whenever the value
// changes (or on first mount from 0 → value).

export function ProgressBar({ value, max = 100 }: { value: number; max?: number }) {
  const pct      = Math.max(0, Math.min(100, (value / max) * 100));
  const animPct  = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(animPct, {
      toValue: pct,
      duration: 900,
      useNativeDriver: false, // width animations cannot use native driver
    }).start();
  }, [pct]); // re-animates whenever value changes

  const animatedWidth = animPct.interpolate({
    inputRange:  [0, 100],
    outputRange: ["0%", "100%"],
  });

  return (
    <View style={styles.progressTrack}>
      <Animated.View style={[styles.progressFill, { width: animatedWidth }]} />
    </View>
  );
}

// ─── Input ────────────────────────────────────────────────────────────────────

export function Input({
  value,
  onChangeText,
  placeholder,
  multiline,
  keyboardType,
}: {
  value: string;
  onChangeText: (value: string) => void;
  placeholder?: string;
  multiline?: boolean;
  keyboardType?: "default" | "numeric" | "email-address";
}) {
  return (
    <TextInput
      value={value}
      onChangeText={onChangeText}
      placeholder={placeholder}
      placeholderTextColor={colors.ink300}
      keyboardType={keyboardType}
      multiline={multiline}
      style={[styles.input, multiline && { minHeight: 120, textAlignVertical: "top", paddingTop: 12 }]}
    />
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const dotSizes = StyleSheet.create({
  xs:   { fontSize: 10, letterSpacing: 1.2 },
  sm:   { fontSize: 12, letterSpacing: 1.1 },
  md:   { fontSize: 14, letterSpacing: 0.9 },
  lg:   { fontSize: 16, letterSpacing: 0.8 },
  xl:   { fontSize: 20, letterSpacing: 0.7 },
  "2xl":{ fontSize: 24, letterSpacing: 0.6 },
});

const styles = StyleSheet.create({
  safe:          { flex: 1, backgroundColor: colors.bg },
  scrollFill:    { flex: 1, backgroundColor: "transparent" },
  screen: {
    paddingHorizontal: 16,
    paddingTop: 20,
    paddingBottom: 100,
    gap: 12,
  },
  // When centered=true, the content area grows to fill the screen height
  // and centres children vertically.
  screenCentered: {
    flexGrow: 1,
    justifyContent: "center",
  },
  card: {
    backgroundColor: "rgba(253,251,247,0.94)",
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 16,
    gap: 10,
    shadowColor: "#000",
    shadowOpacity: 0.09,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 5 },
  },
  cardSmall: {
    borderRadius: radius.md,
    shadowOpacity: 0.06,
    shadowRadius: 8,
    padding: 14,
  },
  cardSolid: { backgroundColor: colors.cream100, borderColor: colors.border },

  h1:      { fontSize: 30, fontWeight: "700", color: colors.text, letterSpacing: -0.4 },
  body:    { fontSize: 14, color: colors.muted, lineHeight: 20 },
  dotBase: { fontFamily: "NDot", color: colors.ink900 },
  dotGlow: {
    textShadowColor:  "rgba(26,26,26,0.18)",
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 8,
  },
  small: { color: colors.ink500 },

  button: {
    borderRadius: radius.md,
    paddingHorizontal: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  buttonSm:  { minHeight: 36, borderRadius: radius.sm },
  buttonMd:  { minHeight: 44 },
  buttonLg:  { minHeight: 54, borderRadius: 16 },

  // Primary: solid dark — fully opaque, no change needed
  buttonPrimary: { backgroundColor: colors.primary },
  // Secondary: solid cream — clearly visible against any background
  buttonSecondary: {
    backgroundColor: colors.cream200,
    borderWidth: 1,
    borderColor: "rgba(0,0,0,0.14)",
  },
  // Ghost: light cream background + border — no longer transparent
  buttonGhost: {
    backgroundColor: colors.cream100,
    borderWidth: 1,
    borderColor: "rgba(0,0,0,0.14)",
  },

  buttonTextBase: { fontFamily: "NDot", letterSpacing: 0.7, textTransform: "uppercase" },
  buttonText:     { color: colors.white, fontSize: 14, fontWeight: "600" },

  progressTrack: {
    width: "100%",
    height: 6,
    borderRadius: 99,
    backgroundColor: colors.cream200,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    backgroundColor: "rgba(26,26,26,0.55)",
    borderRadius: 99,
  },

  input: {
    minHeight: 46,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: 12,
    backgroundColor: colors.cream100,
    color: colors.ink900,
    fontSize: 14,
  },
});
