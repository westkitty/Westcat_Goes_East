/**
 * Approved Round II Soundtrack Metadata & Audited Loop Boundaries.
 * These eight, and arrangements cut from them, are the only music the game plays. The recordings
 * numbered 09 to 17 stay in the folder and are used nowhere: they were never approved.
 * All 8 tracks are 48 kHz stereo MP3s with ~0.023021s (1105 samples) MP3 encoder priming.
 * bpm and first (where the first beat falls) were measured from the recordings; key picks the notes that agree with them.
 * loopStart skips priming/leading silence; loopEnd trims trailing fade/silence so joins are seamless.
 */

export const MUSIC_TRACKS = {
  office: {
    id: "office",
    bpm: 144.75,
    first: 0.183,
    key: "G",
    path: "./assets/music/01_Office_Window_Seat_A.mp3",
    sunoId: "2c5eb571-89d3-40c0-bda3-4fcf1c9e7a30",
    duration: 96.4,
    loopStart: 0.061,
    loopEnd: 96.36,
  },
  downtown: {
    id: "downtown",
    bpm: 138.5,
    first: 0.33,
    key: "G",
    path: "./assets/music/02_Duncan_Sidewalk_Syncopation_A.mp3",
    sunoId: "64f568fc-e1b1-4dcb-805f-0e267e9327cf",
    duration: 115.32,
    loopStart: 0.023,
    loopEnd: 115.28,
  },
  river: {
    id: "river",
    bpm: 150.5,
    first: 0.082,
    key: "G",
    path: "./assets/music/03_River_Water_Climbs_the_Branches_A.mp3",
    sunoId: "3a678d5a-a914-4be4-adbd-7dc665756346",
    duration: 42.0,
    loopStart: 0.023,
    loopEnd: 40.86, // Trims 0.94s trailing silence detected at 41.02s
  },
  trees: {
    id: "trees",
    bpm: 150,
    first: 0.106,
    key: "G",
    path: "./assets/music/04_Trees_Water_Climbs_the_Branches_B.mp3",
    sunoId: "cfd35eaf-dcd2-48bf-97ab-715ee352e667",
    duration: 82.4,
    loopStart: 0.023,
    loopEnd: 81.82, // Trims 0.55s trailing silence detected at 81.85s
  },
  trestle: {
    id: "trestle",
    bpm: 137.25,
    first: 0.258,
    key: "G",
    path: "./assets/music/05_Trestle_Sidewalk_Syncopation_B.mp3",
    sunoId: "e50d2889-e3bb-4dbf-be5f-f84934fb4ce4",
    duration: 115.6,
    loopStart: 0.023,
    loopEnd: 115.48,
  },
  owl_approach: {
    id: "owl_approach",
    bpm: 155.5,
    first: 0.178,
    key: "G",
    path: "./assets/music/06_Owl_Eyes_Above_the_Switchback_A.mp3",
    sunoId: "039712a5-0438-456c-a62d-6dd3ae662ac8",
    duration: 114.88,
    loopStart: 0.023,
    loopEnd: 114.70,
  },
  bay: {
    id: "bay",
    bpm: 149.5,
    first: 0.079,
    key: "G",
    path: "./assets/music/07_Bay_Window_Seat_B.mp3",
    sunoId: "54493e7f-feb4-4879-a9fc-5a5c6321043a",
    duration: 115.96,
    loopStart: 0.051,
    loopEnd: 115.92,
  },
  boss: {
    id: "boss",
    bpm: 150.75,
    first: 0.179,
    key: "G",
    path: "./assets/music/08_Boss_Eyes_Above_the_Switchback_B.mp3",
    sunoId: "7cabb750-080e-4b37-8579-478412f100fd",
    duration: 115.08,
    loopStart: 0.023,
    loopEnd: 115.05,
  },
};

const NAMES = {
  office: "Window Seat", downtown: "Sidewalk Syncopation", river: "Water Climbs the Branches", trees: "Water Climbs the Branches, higher", trestle: "Sidewalk Syncopation, higher",
  owl_approach: "Eyes Above the Switchback", bay: "Window Seat, by the water", boss: "Eyes Above the Switchback, closer",
};
for (const [id, title] of Object.entries(NAMES)) MUSIC_TRACKS[id].title = title;

/**
 * Two arrangements of those same recordings, made by tools/music/arrange.py and by nothing else:
 * the run from the otter, and the whale. The whale's has a breath of silence before its first beat,
 * so the crash lands on the leap however late he sets it off.
 */
MUSIC_TRACKS.escape = { id: "escape", title: "Eyes Above the Switchback, and RUN", path: "./assets/music/18_Boat_Escape.mp3", from: "owl_approach", bpm: 155.52, first: 0, key: "G", duration: 49.3827, loopStart: 0, loopEnd: 49.3827, exact: true };
export const SUNRISE_HIT = 4.0101;
MUSIC_TRACKS.sunrise = { id: "sunrise", title: "Window Seat, with whale", path: "./assets/music/19_Whale_at_the_Bay.mp3", from: "bay", bpm: 149.62, first: SUNRISE_HIT, key: "G", duration: 55.3402, loopStart: SUNRISE_HIT, loopEnd: 55.3402 };

/** One song to a place, all the way through it. */
export const tuneFor = (level) => level.bgm;
export const bossTune = () => "boss";
export const isBossTune = (id) => id === "boss" || id === "escape";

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
