import { useState } from "react";
import { View, StyleSheet } from "react-native";
import { Button, Card, DotText, H1, Input, ProgressBar, Screen, Small } from "../components/ui";
import { generatePlaylist, type WorkoutType } from "../lib/playlist/generatePlaylist";
import { calculateProgressiveOverload } from "../lib/scoring/progressiveOverload";
import { useGamificationStore } from "../store/gamificationStore";
import { useWorkoutStore } from "../store/workoutStore";
import type { WorkoutSet } from "../types";

export function WorkoutScreen() {
  const workout = useWorkoutStore();
  const game = useGamificationStore();
  const [reps, setReps] = useState("10");
  const [weight, setWeight] = useState("45");
  const [name, setName] = useState("");
  const [playlistType, setPlaylistType] = useState<WorkoutType>("strength");

  if (!workout.activeWorkout) {
    return (
      <Screen>
        <H1>Workout</H1>
        <Card>
          <DotText size="xs" style={{ color: "#9a9a9a" }}>EDIT WORKOUT</DotText>
          <Input value={name} placeholder="Add exercise card" onChangeText={setName} />
          <Button
            title="Add exercise"
            onPress={() => {
              if (!name.trim()) return;
              workout.importExercises([{ name: name.trim(), sets: 3, reps: 10, weight: 25 }]);
              setName("");
            }}
          />
        </Card>
        {workout.exerciseLibrary.map((ex) => (
          <Card key={ex.id}>
            <Small>{ex.name}</Small>
            <Small>{ex.desc}</Small>
            <View style={styles.row}>
              <Button size="sm" title="Start" onPress={() => workout.startWorkout(ex.id, ex.name)} />
              <Button size="sm" title="Delete" variant="ghost" onPress={() => workout.deleteExercise(ex.id)} />
            </View>
          </Card>
        ))}
        <Card>
          <Small>AI Playlist (local generator)</Small>
          <View style={styles.row}>
            <Button size="sm" title="Strength" variant="secondary" onPress={() => setPlaylistType("strength")} />
            <Button size="sm" title="Cardio" variant="secondary" onPress={() => setPlaylistType("cardio")} />
          </View>
          {generatePlaylist(playlistType).trackSeeds.map((track, idx) => (
            <Small key={`${track.title}-${idx}`}>
              {idx + 1}. {track.title} - {track.artist} ({track.bpm} bpm)
            </Small>
          ))}
        </Card>
      </Screen>
    );
  }

  const active = workout.activeWorkout;
  const overload = calculateProgressiveOverload(workout.getRecentWorkouts(active.exerciseId, 5));
  const avgForm = active.sets.length
    ? active.sets.reduce((sum, s) => sum + s.formScore, 0) / active.sets.length
    : 0;

  return (
    <Screen>
      <H1>{active.exerciseName}</H1>
      <Card>
        <Small>{overload.message}</Small>
        <Small>Readiness: {Math.round(overload.readinessScore)}%</Small>
      </Card>
      <Card>
        <Input keyboardType="numeric" value={weight} onChangeText={setWeight} placeholder="Weight (lb)" />
        <Input keyboardType="numeric" value={reps} onChangeText={setReps} placeholder="Reps" />
        <Button
          title="Log Set"
          onPress={() => {
            const set: WorkoutSet = {
              reps: Math.max(1, Number(reps) || 10),
              weight: Math.max(0, Number(weight) || 45),
              tempo: "2-0-2-0",
              formScore: 72 + Math.floor(Math.random() * 24),
              restSeconds: 90,
            };
            workout.addSet(set);
          }}
        />
      </Card>
      {active.sets.length > 0 && (
        <Card>
          <Small>Average form: {Math.round(avgForm)}%</Small>
          <ProgressBar value={avgForm} />
          {active.sets.map((s, i) => (
            <Small key={`${s.weight}-${s.reps}-${i}`}>
              Set {i + 1}: {s.weight}lb x {s.reps} • Form {s.formScore}%
            </Small>
          ))}
          <Button
            title="Complete workout"
            onPress={() => {
              const done = workout.completeWorkout(Math.round(avgForm));
              if (done) {
                game.addXP(20 + Math.round((avgForm / 100) * 15) + done.sets.length * 5);
                game.recordActivity();
              }
            }}
          />
          <Button title="Cancel" variant="ghost" onPress={workout.cancelWorkout} />
        </Card>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", gap: 8, justifyContent: "space-between" },
});
