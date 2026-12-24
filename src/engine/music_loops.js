/**
 * Approved Round II Soundtrack Metadata & Audited Loop Boundaries.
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

/**
 * The eight songs written for the game, one per place and one for the bosses. Each is a whole
 * number of bars, so it loops from its last sample to its first. They were mastered about 5 dB
 * hotter than the first eight, which is what `gain` is for.
 */
const song = (id, n, title, bpm, duration, gain) => {
  MUSIC_TRACKS[id] = { id, path: `./assets/music/${n}_${title.replaceAll(" ", "_")}.mp3`, title, bpm, duration, loopStart: 0, loopEnd: duration, exact: true, gain, first: 0, key: "D" };
};
song("agenda", "09", "Agenda Adjourned", 104, 36.923, 0.6);
song("footprints", "10", "Yellow Footprints", 128, 30, 0.54);
song("currents", "11", "Current Affairs", 114, 33.684, 0.62);
song("sap", "12", "Sap Rising", 144, 26.667, 0.58);
song("two_floors", "13", "Two Floors", 150, 25.6, 0.57);
song("unappointed", "14", "The Unappointed", 96, 40, 0.46);
song("everybody", "15", "Everybody Loves Smudge", 84, 45.714, 0.575);
song("office_hours", "16", "Boss Office Hours", 168, 22.857, 0.55);
/**
 * The walk down the long pier, and then the whale. One recording: it goes round until he sets the
 * whale off, and then it is picked up just before its own two silent beats, so the crash lands on the leap.
 */
const SUNRISE = { path: "./assets/music/17_Whale_at_Sunrise.mp3", title: "Whale at Sunrise", bpm: 133.6, key: "G", duration: 65.89, gain: 0.8 };
MUSIC_TRACKS.pier = { id: "pier", ...SUNRISE, first: 0.427, loopStart: 0.427, loopEnd: 36.177 };
MUSIC_TRACKS.sunrise = { id: "sunrise", ...SUNRISE, first: 38.844, loopStart: 38.844, loopEnd: 60.482 };
export const SUNRISE_HIT = 38.844;
Object.assign(MUSIC_TRACKS.bay, { title: "Window Seat" });

/** Quieter parts of a level play the older recording, so a short song never wears thin. */
const SECOND_TUNE = {
  office2: "office", duncan2: "downtown", duncan4: "downtown", duncan6: "downtown", river3: "river", river5: "river",
  trees3: "trees", trestle3: "trestle", trestle5: "everybody", owl3: "owl_approach",
};
export const tuneFor = (level) => SECOND_TUNE[level.key] || level.bgm;
/** The storm keeps the older, darker boss tune. Everybody else gets office hours. */
export const bossTune = (level) => (level.finaleRound === 2 ? "boss" : "office_hours");
export const isBossTune = (id) => id === "boss" || id === "office_hours";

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
