# Approved Round II Audio Loop & Loudness Audit

All 8 tracks in `assets/music/` were audited with `ffprobe` and `ffmpeg` (`silencedetect=noise=-45dB:d=0.05,volumedetect`).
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
