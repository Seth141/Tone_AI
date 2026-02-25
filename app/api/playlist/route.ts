import { NextRequest, NextResponse } from 'next/server';

type WorkoutType = 'strength' | 'hypertrophy' | 'cardio' | 'hiit' | 'recovery' | 'yoga';

interface MusicProfile {
  bpmRange: [number, number];
  genres:   string[];
  energy:   number;
  valence:  number;
  mood:     string[];
}

const MUSIC_PROFILES: Record<WorkoutType, MusicProfile> = {
  strength: {
    bpmRange: [110, 135],
    genres:   ['hip-hop', 'metal', 'phonk', 'trap'],
    energy:   0.9,
    valence:  0.5,
    mood:     ['powerful', 'intense', 'focused', 'aggressive'],
  },
  hypertrophy: {
    bpmRange: [100, 125],
    genres:   ['hip-hop', 'r-n-b', 'trap', 'electronic'],
    energy:   0.8,
    valence:  0.6,
    mood:     ['driven', 'steady', 'pump', 'motivational'],
  },
  cardio: {
    bpmRange: [140, 175],
    genres:   ['edm', 'dance', 'pop', 'electronic'],
    energy:   0.95,
    valence:  0.8,
    mood:     ['energetic', 'uplifting', 'fast', 'euphoric'],
  },
  hiit: {
    bpmRange: [155, 185],
    genres:   ['drum-and-bass', 'electronic', 'hardstyle', 'techno'],
    energy:   0.98,
    valence:  0.7,
    mood:     ['explosive', 'relentless', 'intense', 'primal'],
  },
  recovery: {
    bpmRange: [60, 90],
    genres:   ['lo-fi', 'ambient', 'chill', 'acoustic'],
    energy:   0.2,
    valence:  0.5,
    mood:     ['calm', 'restorative', 'peaceful', 'flowing'],
  },
  yoga: {
    bpmRange: [60, 85],
    genres:   ['ambient', 'world-music', 'lo-fi', 'new-age'],
    energy:   0.15,
    valence:  0.6,
    mood:     ['meditative', 'breathwork', 'nature', 'mindful'],
  },
};

interface TrackSeed {
  title:  string;
  artist: string;
  genre:  string;
  bpm:    number;
}

interface GeneratedPlaylist {
  name:           string;
  description:    string;
  trackSeeds:     TrackSeed[];
  profile:        MusicProfile;
  spotifySearchUrl: string;
  avgBpm:         number;
  energyLevel:    string;
}

/* ── Large pools (16+ per type) — randomly sampled every request ── */
const TRACK_POOLS: Record<WorkoutType, TrackSeed[]> = {
  strength: [
    { title: 'Power',                  artist: 'Kanye West',             genre: 'hip-hop',    bpm: 124 },
    { title: 'HUMBLE.',                artist: 'Kendrick Lamar',         genre: 'hip-hop',    bpm: 150 },
    { title: 'Stronger',               artist: 'Kanye West',             genre: 'hip-hop',    bpm: 104 },
    { title: 'The Devil in I',         artist: 'Slipknot',               genre: 'metal',      bpm: 133 },
    { title: 'Nightmare',              artist: 'A Day To Remember',      genre: 'metalcore',  bpm: 130 },
    { title: 'Not Afraid',             artist: 'Eminem',                 genre: 'hip-hop',    bpm: 96  },
    { title: 'Can\'t Be Touched',      artist: 'Roy Jones Jr.',          genre: 'hip-hop',    bpm: 110 },
    { title: 'Till I Collapse',        artist: 'Eminem',                 genre: 'hip-hop',    bpm: 171 },
    { title: 'Beast Mode',             artist: 'Future',                 genre: 'trap',       bpm: 130 },
    { title: 'Jump',                   artist: 'Tyla Yaweh',             genre: 'hip-hop',    bpm: 122 },
    { title: 'DNA.',                   artist: 'Kendrick Lamar',         genre: 'hip-hop',    bpm: 80  },
    { title: 'Warrior',                artist: 'Ke$ha',                  genre: 'rock',       bpm: 128 },
    { title: 'Faint',                  artist: 'Linkin Park',            genre: 'nu-metal',   bpm: 138 },
    { title: 'Enter Sandman',          artist: 'Metallica',              genre: 'metal',      bpm: 123 },
    { title: 'Remember the Name',      artist: 'Fort Minor',             genre: 'hip-hop',    bpm: 91  },
    { title: 'Godzilla',               artist: 'Eminem ft. Juice WRLD',  genre: 'hip-hop',    bpm: 154 },
  ],
  hypertrophy: [
    { title: 'Goosebumps',            artist: 'Travis Scott',           genre: 'trap',       bpm: 130 },
    { title: 'SICKO MODE',            artist: 'Travis Scott',           genre: 'trap',       bpm: 155 },
    { title: 'Money Trees',           artist: 'Kendrick Lamar',         genre: 'hip-hop',    bpm: 84  },
    { title: 'Mask Off',              artist: 'Future',                 genre: 'trap',       bpm: 62  },
    { title: 'Bad and Boujee',        artist: 'Migos',                  genre: 'trap',       bpm: 115 },
    { title: 'Congratulations',       artist: 'Post Malone',            genre: 'hip-hop',    bpm: 123 },
    { title: 'Rockstar',              artist: 'Post Malone ft. 21 Savage', genre: 'hip-hop', bpm: 160 },
    { title: 'HIGHEST IN THE ROOM',   artist: 'Travis Scott',           genre: 'trap',       bpm: 96  },
    { title: 'Lucid Dreams',          artist: 'Juice WRLD',             genre: 'hip-hop',    bpm: 84  },
    { title: 'Numb / Encore',         artist: 'Linkin Park & Jay-Z',    genre: 'nu-metal',   bpm: 100 },
    { title: 'Franchise',             artist: 'Travis Scott',           genre: 'trap',       bpm: 140 },
    { title: 'Antidote',              artist: 'Travis Scott',           genre: 'trap',       bpm: 120 },
    { title: 'Jumpman',               artist: 'Drake & Future',         genre: 'hip-hop',    bpm: 149 },
    { title: 'Look Alive',            artist: 'BlocBoy JB ft. Drake',   genre: 'trap',       bpm: 138 },
    { title: 'Mo Bamba',              artist: 'Sheck Wes',              genre: 'hip-hop',    bpm: 126 },
    { title: 'Magnolia',              artist: 'Playboi Carti',          genre: 'trap',       bpm: 130 },
  ],
  cardio: [
    { title: 'Levels',                artist: 'Avicii',                  genre: 'edm',        bpm: 126 },
    { title: 'Run the World (Girls)', artist: 'Beyoncé',                  genre: 'pop',        bpm: 127 },
    { title: 'Titanium',              artist: 'David Guetta ft. Sia',     genre: 'edm',        bpm: 126 },
    { title: 'Can\'t Hold Us',        artist: 'Macklemore',               genre: 'hip-hop',    bpm: 147 },
    { title: 'Eye of the Tiger',      artist: 'Survivor',                 genre: 'rock',       bpm: 109 },
    { title: 'Blinding Lights',       artist: 'The Weeknd',               genre: 'synth-pop',  bpm: 171 },
    { title: 'Don\'t Stop the Music', artist: 'Rihanna',                  genre: 'dance',      bpm: 123 },
    { title: 'Sweet Escape',          artist: 'Gwen Stefani',             genre: 'pop',        bpm: 126 },
    { title: 'International Love',    artist: 'Pitbull',                  genre: 'dance',      bpm: 130 },
    { title: 'Shape of You',          artist: 'Ed Sheeran',               genre: 'pop',        bpm: 96  },
    { title: 'Mr. Brightside',        artist: 'The Killers',              genre: 'indie-rock',  bpm: 148 },
    { title: 'September',             artist: 'Earth Wind & Fire',        genre: 'funk',       bpm: 126 },
    { title: 'Good as Hell',          artist: 'Lizzo',                    genre: 'pop',        bpm: 97  },
    { title: 'Pump It',               artist: 'Black Eyed Peas',          genre: 'dance',      bpm: 134 },
    { title: 'Roar',                  artist: 'Katy Perry',               genre: 'pop',        bpm: 180 },
    { title: 'Physical',              artist: 'Dua Lipa',                 genre: 'nu-disco',   bpm: 122 },
  ],
  hiit: [
    { title: 'Ghosts \'n\' Stuff',   artist: 'deadmau5',                genre: 'electro',    bpm: 128 },
    { title: 'Sandstorm',            artist: 'Darude',                   genre: 'trance',     bpm: 136 },
    { title: 'Turn Down for What',   artist: 'DJ Snake',                 genre: 'trap',       bpm: 100 },
    { title: 'Bangarang',            artist: 'Skrillex',                 genre: 'dubstep',    bpm: 110 },
    { title: 'Scary Monsters',       artist: 'Skrillex',                 genre: 'dubstep',    bpm: 140 },
    { title: 'Animals',              artist: 'Martin Garrix',            genre: 'edm',        bpm: 128 },
    { title: 'Clarity',              artist: 'Zedd ft. Foxes',           genre: 'edm',        bpm: 128 },
    { title: 'Reload',               artist: 'Sebastian Ingrosso',       genre: 'progressive', bpm: 127 },
    { title: 'We Found Love',        artist: 'Rihanna ft. Calvin Harris', genre: 'dance',     bpm: 128 },
    { title: 'Zombie Nation',        artist: 'Kernkraft 400',            genre: 'techno',     bpm: 138 },
    { title: 'Spitfire',             artist: 'The Prodigy',              genre: 'breakbeat',  bpm: 165 },
    { title: 'Firestarter',          artist: 'The Prodigy',              genre: 'rave',       bpm: 166 },
    { title: 'Bass Cannon',          artist: 'Flux Pavilion',            genre: 'dubstep',    bpm: 140 },
    { title: 'Cinema (Skrillex)',     artist: 'Benny Benassi',            genre: 'electro',    bpm: 128 },
    { title: 'Tremor',               artist: 'Dimitri Vegas',            genre: 'hardstyle',  bpm: 130 },
    { title: 'Earthquake',           artist: 'Knife Party',              genre: 'electro',    bpm: 130 },
  ],
  recovery: [
    { title: 'Weightless',           artist: 'Marconi Union',            genre: 'ambient',    bpm: 60  },
    { title: 'River',                artist: 'Leon Bridges',             genre: 'soul',       bpm: 68  },
    { title: 'Holocene',             artist: 'Bon Iver',                 genre: 'indie',      bpm: 83  },
    { title: 'Gymnopédie No.1',      artist: 'Erik Satie',               genre: 'classical',  bpm: 76  },
    { title: 'lo-fi beats',          artist: 'ChilledCow',               genre: 'lo-fi',      bpm: 72  },
    { title: 'Re: Stacks',           artist: 'Bon Iver',                 genre: 'folk',       bpm: 68  },
    { title: 'Breathe (2 AM)',        artist: 'Anna Nalick',              genre: 'acoustic',   bpm: 77  },
    { title: 'The Night Will Always Win', artist: 'Manchester Orchestra', genre: 'indie',     bpm: 70  },
    { title: 'Slow Burn',            artist: 'Kacey Musgraves',          genre: 'country',    bpm: 76  },
    { title: 'Something',            artist: 'The Beatles',              genre: 'rock',       bpm: 72  },
    { title: 'Motion Picture Soundtrack', artist: 'Radiohead',           genre: 'art-rock',   bpm: 68  },
    { title: 'Leave the Door Open',  artist: 'Bruno Mars',               genre: 'r&b',        bpm: 90  },
    { title: 'Golden Hour',          artist: 'JVKE',                     genre: 'pop',        bpm: 97  },
    { title: 'Like Real People Do',  artist: 'Hozier',                   genre: 'folk',       bpm: 82  },
    { title: 'Bloom',                artist: 'The Paper Kites',          genre: 'indie-folk',  bpm: 74  },
    { title: 'Skinny Love',          artist: 'Bon Iver',                 genre: 'folk',       bpm: 63  },
  ],
  yoga: [
    { title: 'Intro',                artist: 'The xx',                   genre: 'indie',      bpm: 90  },
    { title: 'Blue Ridge Mountains', artist: 'Fleet Foxes',              genre: 'folk',       bpm: 70  },
    { title: 'Near Light',           artist: 'Ólafur Arnalds',           genre: 'ambient',    bpm: 67  },
    { title: 'Spiegel im Spiegel',   artist: 'Arvo Pärt',                genre: 'classical',  bpm: 58  },
    { title: 'Experience',           artist: 'Ludovico Einaudi',         genre: 'classical',  bpm: 72  },
    { title: 'On the Nature of Daylight', artist: 'Max Richter',         genre: 'neo-classical', bpm: 60 },
    { title: 'River Flows in You',   artist: 'Yiruma',                   genre: 'classical',  bpm: 64  },
    { title: 'Comptine d\'un autre',  artist: 'Yann Tiersen',            genre: 'classical',  bpm: 78  },
    { title: 'Nuvole Bianche',       artist: 'Ludovico Einaudi',         genre: 'classical',  bpm: 56  },
    { title: 'First Breath',         artist: 'Ólafur Arnalds',           genre: 'ambient',    bpm: 65  },
    { title: 'Night Owl',            artist: 'Galimatias',               genre: 'lo-fi',      bpm: 78  },
    { title: 'Dissolve',             artist: 'Absofacto',                genre: 'indie',      bpm: 82  },
    { title: 'Iris',                 artist: 'Goo Goo Dolls',            genre: 'rock',       bpm: 82  },
    { title: 'Clair de Lune',        artist: 'Claude Debussy',           genre: 'classical',  bpm: 54  },
    { title: 'Such Great Heights',   artist: 'Postal Service',           genre: 'indie',      bpm: 95  },
    { title: 'Naked as We Came',     artist: 'Iron & Wine',              genre: 'folk',       bpm: 62  },
  ],
};

/** Fisher-Yates shuffle — returns a new shuffled array */
function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function generatePlaylist(workoutType: WorkoutType): GeneratedPlaylist {
  const profile     = MUSIC_PROFILES[workoutType];
  const avgBpm      = Math.round((profile.bpmRange[0] + profile.bpmRange[1]) / 2);
  const energyLevel =
    profile.energy >= 0.8 ? 'High Energy' :
    profile.energy >= 0.4 ? 'Moderate Energy' : 'Low Energy';

  // Shuffle the pool and take the first 10 → different set every request
  const trackSeeds  = shuffle(TRACK_POOLS[workoutType]).slice(0, 10);

  const searchQuery    = `${profile.genres[0]} workout ${workoutType} music`;
  const spotifySearchUrl = `https://open.spotify.com/search/${encodeURIComponent(searchQuery)}`;

  return {
    name:        `Glass Fitness · ${workoutType.charAt(0).toUpperCase() + workoutType.slice(1)}`,
    description: `${profile.mood.slice(0, 2).join(' · ')} · ${avgBpm} BPM`,
    trackSeeds,
    profile,
    spotifySearchUrl,
    avgBpm,
    energyLevel,
  };
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json() as { workoutType?: WorkoutType };
    const workoutType = body.workoutType;

    if (!workoutType || !MUSIC_PROFILES[workoutType]) {
      return NextResponse.json({ error: 'Invalid workout type' }, { status: 400 });
    }

    const playlist = generatePlaylist(workoutType);

    /* ── Optional: OpenAI enhancement ──────────────────
       If OPENAI_API_KEY is set, replace trackSeeds with AI-curated tracks.
       Uncomment and supply your key to activate.

       const ai = await fetch('https://api.openai.com/v1/chat/completions', {
         method:  'POST',
         headers: { Authorization: `Bearer ${process.env.OPENAI_API_KEY}`, 'Content-Type': 'application/json' },
         body: JSON.stringify({
           model: 'gpt-4o-mini',
           messages: [{
             role: 'user',
             content: `Generate 10 real song recommendations for a ${workoutType} workout.
               Energy: ${playlist.profile.energy}, Genres: ${playlist.profile.genres.join(', ')}, BPM: ~${playlist.avgBpm}.
               Return a JSON array: [{ title, artist, genre, bpm }]`,
           }],
         }),
       });
    ────────────────────────────────────────────────── */

    return NextResponse.json(playlist);
  } catch (err) {
    console.error('[playlist/route]', err);
    return NextResponse.json({ error: 'Failed to generate playlist' }, { status: 500 });
  }
}
