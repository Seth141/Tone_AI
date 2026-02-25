import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { useEffect, useState } from "react";
import { AppIcon } from "../components/AppIcon";
import { colors } from "../components/ui";
import { DashboardScreen } from "../screens/DashboardScreen";
import { OnboardingScreen } from "../screens/OnboardingScreen";
import { ProgressScreen } from "../screens/ProgressScreen";
import { WellnessScreen } from "../screens/WellnessScreen";
import { WorkoutScreen } from "../screens/WorkoutScreen";
import { useOnboardingStore } from "../store/onboardingStore";

const Tabs = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

function AppTabs() {
  return (
    <Tabs.Navigator
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: "rgba(253,251,247,0.96)",
          borderTopColor: "rgba(0,0,0,0.08)",
          height: 66,
          paddingBottom: 8,
          paddingTop: 8,
        },
        tabBarLabelStyle: {
          fontFamily: "NDot",
          fontSize: 10,
          letterSpacing: 1,
          textTransform: "uppercase",
        },
        tabBarActiveTintColor: colors.ink900,
        tabBarInactiveTintColor: colors.ink300,
      }}
    >
      <Tabs.Screen
        name="Dashboard"
        component={DashboardScreen}
        options={{
          tabBarLabel: "Home",
          tabBarIcon: ({ focused }) => <AppIcon name="home" focused={focused} />,
        }}
      />
      <Tabs.Screen
        name="Workout"
        component={WorkoutScreen}
        options={{
          tabBarIcon: ({ focused }) => <AppIcon name="workout" focused={focused} />,
        }}
      />
      <Tabs.Screen
        name="Progress"
        component={ProgressScreen}
        options={{
          tabBarIcon: ({ focused }) => <AppIcon name="progress" focused={focused} />,
        }}
      />
      <Tabs.Screen
        name="Wellness"
        component={WellnessScreen}
        options={{
          tabBarLabel: "Wellness",
          tabBarIcon: ({ focused }) => <AppIcon name="wellness" focused={focused} />,
        }}
      />
    </Tabs.Navigator>
  );
}

export function AppNavigator() {
  const setStep = useOnboardingStore((s) => s.setStep);
  const [onboardingDone, setOnboardingDone] = useState(false);

  // Product requirement: show onboarding first on every fresh app launch.
  useEffect(() => {
    setStep("welcome");
    setOnboardingDone(false);
  }, [setStep]);

  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      {!onboardingDone ? (
        <Stack.Screen name="Onboarding">{() => <OnboardingScreen onComplete={() => setOnboardingDone(true)} />}</Stack.Screen>
      ) : (
        <Stack.Screen name="Root" component={AppTabs} />
      )}
    </Stack.Navigator>
  );
}
