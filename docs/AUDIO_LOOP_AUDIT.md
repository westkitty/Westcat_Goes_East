# Approved Round II Audio Loop & Loudness Audit

Tracks 01 to 08 in `assets/music/` were audited with `ffprobe` and `ffmpeg` (`silencedetect=noise=-45dB:d=0.05,volumedetect`).
Every track is 48 kHz stereo MP3 with `start_time = 0.023021s` (1105 samples MP3 encoder priming).

| Track ID | Filename | Suno ID | Duration | Mean / Max dB | `loopStart` | `loopEnd` | Notes |
|---|---|---|---:|---:|---:|---:|---|
| `office` | `01_Office_Window_Seat_A.mp3` | `2c5eb571-89d3-40c0-bda3-4fcf1c9e7a30` | 96.400s | -17.2 / -3.9 | 0.061s | 96.360s | Skips 0.061s leading silence |
| `downtown` | `02_Duncan_Sidewalk_Syncopation_A.mp3` | `64f568fc-e1b1-4dcb-805f-0e267e9327cf` | 115.320s | -18.4 / -4.1 | 0.023s | 115.280s | Skips 0.023s MP3 priming |
| `river` | `03_River_Water_Climbs_the_Branches_A.mp3` | `3a678d5a-a914-4be4-adbd-7dc665756346` | 42.000s | -18.4 / -3.0 | 0.023s | 40.860s | Trims 0.941s trailing silence (41.02s–41.96s) |
| `trees` | `04_Trees_Water_Climbs_the_Branches_B.mp3` | `cfd35eaf-dcd2-48bf-97ab-715ee352e667` | 82.400s | -18.4 / -3.2 | 0.023s | 81.820s | Trims 0.549s trailing silence (81.85s–82.40s) |
| `trestle` | `05_Trestle_Sidewalk_Syncopation_B.mp3` | `e50d2889-e3bb-4dbf-be5f-f84934fb4ce4` | 115.600s | -18.7 / -3.8 | 0.023s | 115.480s | Trims 0.054s trailing silence |
| `owl_approach` | `06_Owl_Eyes_Above_the_Switchback_A.mp3` | `039712a5-0438-456c-a62d-6dd3ae662ac8` | 114.880s | -18.1 / -3.7 | 0.023s | 114.700s | Trims 0.136s trailing silence |
| `bay` | `07_Bay_Window_Seat_B.mp3` | `54493e7f-feb4-4879-a9fc-5a5c6321043a` | 115.960s | -17.1 / -3.7 | 0.051s | 115.920s | Skips 0.051s leading silence; also the title screen (`title` points here) |
| `boss` | `08_Boss_Eyes_Above_the_Switchback_B.mp3` | `7cabb750-080e-4b37-8579-478412f100fd` | 115.080s | -17.9 / -3.9 | 0.023s | 115.050s | Zero internal silence; shared by Otter, Squirrel, Owl R1–R3 |

## Two arrangements, 2026-12-24

Cut from the approved songs by `tools/music/arrange.py`. Both loop on the beat. Nobody has listened to them in place yet.

| Track ID | File | Cut from | Beats a minute | Length | Where |
|---|---|---|---:|---:|---|
| `escape` | `18_Boat_Escape.mp3` | 06 | 155.52 | 49.38 s | The boat, running from the otter |
| `sunrise` | `19_Whale_at_the_Bay.mp3` | 07 | 149.62 | 55.34 s | The whale at the pier |

## Not used since 2026-12-24: the songs added on 2026-12-23

They were never approved, and the game no longer plays them. The files are kept.

From Andrew's `V4/Score` folder. Each is cut to a whole number of beats, so it loops end to end.

| Track ID | File | Beats a minute | Length | Gain |
|---|---|---:|---:|---:|
| `agenda` | `09_Agenda_Adjourned.mp3` | 104 | 36.923 s | 0.6 |
| `footprints` | `10_Yellow_Footprints.mp3` | 128 | 30 s | 0.54 |
| `currents` | `11_Current_Affairs.mp3` | 114 | 33.684 s | 0.62 |
| `sap` | `12_Sap_Rising.mp3` | 144 | 26.667 s | 0.58 |
| `two_floors` | `13_Two_Floors.mp3` | 150 | 25.6 s | 0.57 |
| `unappointed` | `14_The_Unappointed.mp3` | 96 | 40 s | 0.46 |
| `everybody` | `15_Everybody_Loves_Smudge.mp3` | 84 | 45.714 s | 0.575 |
| `office_hours` | `16_Boss_Office_Hours.mp3` | 168 | 22.857 s | 0.55 |
