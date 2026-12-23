/**
 * Approved Round II Soundtrack Metadata & Audited Loop Boundaries.
 * All 8 tracks are 48 kHz stereo MP3s with ~0.023021s (1105 samples) MP3 encoder priming.
 * loopStart skips priming/leading silence; loopEnd trims trailing fade/silence so joins are seamless.
 */

export const MUSIC_TRACKS = {
  office: {
    id: "office",
    path: "./assets/music/01_Office_Window_Seat_A.mp3",
    sunoId: "2c5eb571-89d3-40c0-bda3-4fcf1c9e7a30",
    duration: 96.4,
    loopStart: 0.061,
    loopEnd: 96.36,
  },
  downtown: {
    id: "downtown",
    path: "./assets/music/02_Duncan_Sidewalk_Syncopation_A.mp3",
    sunoId: "64f568fc-e1b1-4dcb-805f-0e267e9327cf",
    duration: 115.32,
    loopStart: 0.023,
    loopEnd: 115.28,
  },
  river: {
    id: "river",
    path: "./assets/music/03_River_Water_Climbs_the_Branches_A.mp3",
    sunoId: "3a678d5a-a914-4be4-adbd-7dc665756346",
    duration: 42.0,
    loopStart: 0.023,
    loopEnd: 40.86, // Trims 0.94s trailing silence detected at 41.02s
  },
  trees: {
    id: "trees",
    path: "./assets/music/04_Trees_Water_Climbs_the_Branches_B.mp3",
    sunoId: "cfd35eaf-dcd2-48bf-97ab-715ee352e667",
    duration: 82.4,
    loopStart: 0.023,
    loopEnd: 81.82, // Trims 0.55s trailing silence detected at 81.85s
  },
  trestle: {
    id: "trestle",
    path: "./assets/music/05_Trestle_Sidewalk_Syncopation_B.mp3",
    sunoId: "e50d2889-e3bb-4dbf-be5f-f84934fb4ce4",
    duration: 115.6,
    loopStart: 0.023,
    loopEnd: 115.48,
  },
  owl_approach: {
    id: "owl_approach",
    path: "./assets/music/06_Owl_Eyes_Above_the_Switchback_A.mp3",
    sunoId: "039712a5-0438-456c-a62d-6dd3ae662ac8",
    duration: 114.88,
    loopStart: 0.023,
    loopEnd: 114.70,
  },
  bay: {
    id: "bay",
    path: "./assets/music/07_Bay_Window_Seat_B.mp3",
    sunoId: "54493e7f-feb4-4879-a9fc-5a5c6321043a",
    duration: 115.96,
    loopStart: 0.051,
    loopEnd: 115.92,
  },
  boss: {
    id: "boss",
    path: "./assets/music/08_Boss_Eyes_Above_the_Switchback_B.mp3",
    sunoId: "7cabb750-080e-4b37-8579-478412f100fd",
    duration: 115.08,
    loopStart: 0.023,
    loopEnd: 115.05,
  },
};

export function resolveTrackForTheme(themeName) {
  if (!themeName || themeName === "none" || themeName === "silence") return null;
  if (MUSIC_TRACKS[themeName]) return MUSIC_TRACKS[themeName];
  const alias = {
    title: "bay", // the journey opens on the tune it ends on, and Level 1 keeps its own
    level1: "office",
    level2: "downtown",
    level3: "river",
    level4: "trees",
    level5: "trestle",
    level6: "owl_approach",
    epilogue: "bay",
    credits: "bay",
  }[themeName];
  return alias ? MUSIC_TRACKS[alias] : null;
}
