export type WorkoutType = "strength" | "hypertrophy" | "cardio" | "hiit" | "recovery" | "yoga";

interface TrackSeed {
  title: string;
  artist: string;
  bpm: number;
}

interface GeneratedPlaylist {
  name: string;
  description: string;
  trackSeeds: TrackSeed[];
  avgBpm: number;
}

const TRACKS: Record<WorkoutType, TrackSeed[]> = {
  strength: [
    { title: "Power", artist: "Kanye West", bpm: 124 },
    { title: "Till I Collapse", artist: "Eminem", bpm: 171 },
    { title: "Faint", artist: "Linkin Park", bpm: 138 },
  ],
  hypertrophy: [
    { title: "SICKO MODE", artist: "Travis Scott", bpm: 155 },
    { title: "Jumpman", artist: "Drake & Future", bpm: 149 },
    { title: "Mo Bamba", artist: "Sheck Wes", bpm: 126 },
  ],
  cardio: [
    { title: "Levels", artist: "Avicii", bpm: 126 },
    { title: "Can't Hold Us", artist: "Macklemore", bpm: 147 },
    { title: "Blinding Lights", artist: "The Weeknd", bpm: 171 },
  ],
  hiit: [
    { title: "Sandstorm", artist: "Darude", bpm: 136 },
    { title: "Bangarang", artist: "Skrillex", bpm: 110 },
    { title: "Firestarter", artist: "The Prodigy", bpm: 166 },
  ],
  recovery: [
    { title: "Weightless", artist: "Marconi Union", bpm: 60 },
    { title: "Holocene", artist: "Bon Iver", bpm: 83 },
    { title: "Slow Burn", artist: "Kacey Musgraves", bpm: 76 },
  ],
  yoga: [
    { title: "Near Light", artist: "Olafur Arnalds", bpm: 67 },
    { title: "Experience", artist: "Ludovico Einaudi", bpm: 72 },
    { title: "Clair de Lune", artist: "Claude Debussy", bpm: 54 },
  ],
};

export function generatePlaylist(workoutType: WorkoutType): GeneratedPlaylist {
  const tracks = TRACKS[workoutType];
  const avgBpm = Math.round(tracks.reduce((sum, t) => sum + t.bpm, 0) / tracks.length);
  return {
    name: `Glass Fitness ${workoutType}`,
    description: `${avgBpm} BPM average`,
    trackSeeds: tracks,
    avgBpm,
  };
}
