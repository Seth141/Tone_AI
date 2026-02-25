# Tone

**AI-Powered Fitness Training for iOS and Android**

Tone is a mobile fitness application built with React Native and Expo. It uses artificial intelligence to adapt your training plan in real time based on how you slept, how well you are hydrated, and how your recent workouts have performed. The result is a coaching experience that responds to your body, not just your schedule.

---

## Overview

Most fitness apps treat every training day the same. Tone does not. Before each session, the built-in AI coach collects your sleep quality and hydration levels and uses that data to tune the intensity, volume, and structure of your workout. If you slept poorly and are under-hydrated, Tone scales back accordingly. If your recovery is dialed in, it pushes you harder.

The application is available for both iOS and Android through the Expo platform and can be run on simulators, emulators, or physical devices.

---

## Core Features

### AI Fitness Coach
An interactive AI assistant lives on the home screen. On each session it asks about your sleep and water intake, processes your responses, and generates a personalised readiness summary. That summary directly influences how your workout is structured for the day.

### Adaptive Workout Engine
Workouts are not static. The progressive overload engine evaluates your recent session history and calculates the optimal weight, sets, and reps for your next session. Every exercise recommendation is grounded in your actual logged performance.

### Sleep Tracking
Log your nightly sleep duration and quality. The application tracks sleep debt over time, calculates your consistency score, and factors both into your daily energy rating. Poor sleep is surfaced clearly so you can take action before it compounds.

### Hydration Tracking
Set a daily hydration goal and log water intake throughout the day. The application tracks your percentage toward goal, maintains a daily streak, and incorporates your hydration level into the AI readiness assessment alongside sleep data.

### Workout-Aware Playlist Generation
Tone generates music playlist recommendations based on the type of workout you are about to perform. Strength sessions receive high-energy, slower-BPM selections suited to heavy lifting. Cardio sessions receive faster, continuous tracks suited to sustained output. Playlists adapt to the workout, not the other way around.

### Progress Analytics
A multi-metric analytics chart on the Progress screen lets you visualise form score, hydration percentage, and sleep quality across your last eight sessions. Each metric is displayed as an animated bar chart with a dedicated tab selector, making it easy to identify trends and gaps in your recovery.

### Gamification
A leveling and experience point system rewards consistent training. Completing workouts, finishing onboarding, and maintaining streaks all award XP. Unlocked badges are tracked and displayed on the dashboard and progress screens.

### Onboarding Flow
A guided eight-step onboarding experience collects your fitness goal, experience level, and baseline metrics before your first session. The sequence is animated and can be restarted at any time.

---

## Technical Stack

| Layer | Technology |
|---|---|
| Framework | React Native via Expo SDK |
| Language | TypeScript |
| Navigation | React Navigation (Native Stack + Bottom Tabs) |
| State Management | Zustand with AsyncStorage persistence |
| Animations | React Native Animated API, react-native-svg |
| Fonts | Custom NDot dot-matrix typeface via expo-font |
| Platforms | iOS and Android |

---

## Getting Started

### Prerequisites

- Node.js 18 or later
- Expo CLI (`npm install -g expo-cli`)
- For iOS: Xcode with an iOS simulator configured
- For Android: Android Studio with an emulator configured, or a physical device with Expo Go installed

### Installation

```bash
git clone https://github.com/your-org/tone.git
cd tone
npm install
```

### Running the App

```bash
npx expo start -c
```

At the prompt:

- Press `i` to open the iOS simulator
- Press `a` to open an Android emulator
- Scan the QR code with Expo Go on a physical device

---

## Project Structure

```
tone/
├── App.tsx                        # Application entry point, font loading
├── app.json                       # Expo configuration
├── src/
│   ├── navigation/
│   │   └── AppNavigator.tsx       # Stack and tab navigation
│   ├── screens/
│   │   ├── OnboardingScreen.tsx   # Eight-step onboarding flow
│   │   ├── DashboardScreen.tsx    # Home, AI coach, activity summary
│   │   ├── WorkoutScreen.tsx      # Active workout logging
│   │   ├── ProgressScreen.tsx     # Analytics chart, performance metrics
│   │   └── WellnessScreen.tsx     # Hydration and sleep logging
│   ├── components/
│   │   ├── ui.tsx                 # Design system (cards, buttons, inputs)
│   │   └── animations/
│   │       ├── DitherOverlay.tsx  # Diagonal wave background animation
│   │       └── RunningManDots.tsx # Heart dot-matrix animation
│   ├── store/
│   │   ├── onboardingStore.ts
│   │   ├── workoutStore.ts
│   │   ├── hydrationStore.ts
│   │   ├── sleepStore.ts
│   │   └── gamificationStore.ts
│   └── lib/
│       ├── energy/                # Energy score calculation
│       ├── scoring/               # Progressive overload logic
│       ├── playlist/              # Workout-type playlist generation
│       └── workout/               # Workout import parser
```

---

## Design System

Tone uses a custom cream and glass visual language throughout the application. The palette is built around warm off-white backgrounds, subtle borders, and dark ink typography. A dot-matrix typeface (NDot) is used for labels, metrics, and UI elements to reinforce the technical, data-driven character of the product. All screens include a live diagonal dither animation in the background that responds to the app's motion cadence.

---

## License

MIT
