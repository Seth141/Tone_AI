import { useState } from "react";
import { View } from "react-native";
import { Button, Card, DotText, H1, ProgressBar, Screen, Small } from "../components/ui";
import { useHydrationStore } from "../store/hydrationStore";
import { useSleepStore } from "../store/sleepStore";

const WATER_AMOUNTS = [150, 250, 350, 500];

export function WellnessScreen() {
  const hydration = useHydrationStore();
  const sleep = useSleepStore();
  const [sleepHours, setSleepHours] = useState(7.5);
  const [sleepQuality, setSleepQuality] = useState(7);

  return (
    <Screen>
      <H1>Wellness</H1>
      <Card>
        <DotText size="xs" style={{ color: "#9a9a9a" }}>HYDRATION</DotText>
        <Small>
          Hydration {hydration.getTodayTotal()}ml / {hydration.dailyGoalMl}ml
        </Small>
        <ProgressBar value={hydration.getTodayProgress() * 100} />
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
          {WATER_AMOUNTS.map((ml) => (
            <Button key={ml} size="sm" title={`+${ml}`} variant="secondary" onPress={() => hydration.addEntry(ml)} />
          ))}
        </View>
      </Card>
      <Card>
        <DotText size="xs" style={{ color: "#9a9a9a" }}>SLEEP</DotText>
        <Small>Sleep debt: {sleep.getSleepDebt().toFixed(1)}h</Small>
        <Small>Consistency: {Math.round(sleep.getConsistencyScore())}%</Small>
        <Small>Hours: {sleepHours.toFixed(1)}</Small>
        <Small>Quality: {sleepQuality}/10</Small>
        <View style={{ flexDirection: "row", gap: 8 }}>
          <Button size="sm" title="Hours -" variant="secondary" onPress={() => setSleepHours((h) => Math.max(1, h - 0.5))} />
          <Button size="sm" title="Hours +" variant="secondary" onPress={() => setSleepHours((h) => Math.min(14, h + 0.5))} />
        </View>
        <View style={{ flexDirection: "row", gap: 8 }}>
          <Button size="sm" title="Quality -" variant="secondary" onPress={() => setSleepQuality((q) => Math.max(1, q - 1))} />
          <Button size="sm" title="Quality +" variant="secondary" onPress={() => setSleepQuality((q) => Math.min(10, q + 1))} />
        </View>
        <Button
          title="Log sleep"
          onPress={() => {
            const date = new Date().toISOString().split("T")[0];
            sleep.addEntry({
              date,
              hoursSlept: sleepHours,
              quality: sleepQuality,
              bedtime: "23:00",
              wakeTime: "07:00",
            });
          }}
        />
      </Card>
    </Screen>
  );
}
