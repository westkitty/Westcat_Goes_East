#!/usr/bin/env python3
"""Small, level, game-ready copies of the recorded sounds and voices. The originals are only read.
usage: make_sounds.py <sounds folder> <voices folder>"""
import subprocess
import sys
from pathlib import Path

OUT = Path(__file__).resolve().parents[1] / "assets" / "sounds"
# name: (source, seconds kept at most, loudness). Names ending in a number are takes of the same noise.
SOUNDS = {
    "step_wood_1": ("step_wood_02", 1, -26), "step_wood_2": ("step_wood_03", 1, -26),
    "step_stone_1": ("step_stone_01", 1, -26), "step_snow_1": ("step_snow_01", 1, -26), "step_snow_2": ("step_snow_02", 1, -26),
    "step_gravel_1": ("step_gravel_01", 1, -26),
    "thunder_1": ("thunder_01", 7, -17), "thunder_2": ("thunder_02", 7, -17), "thunder_3": ("thunder_03", 7, -17),
    "purr_1": ("smudge_purr_01", 4, -24), "purr_2": ("smudge_purr_02", 4, -24), "purr_3": ("smudge_purr_03", 4, -24),
    "meow_1": ("smudge_meow_short_01", 2, -17), "meow_2": ("smudge_meow_short_02", 2, -17), "meow_3": ("smudge_meow_short_03", 2, -17),
    "paper_1": ("office_paper_sheet_01", 1, -24), "paper_2": ("office_paper_sheet_02", 1, -24), "paper_3": ("office_paper_sheet_03", 1, -24),
    "clang_1": ("metal_clang_01", 1, -23), "clang_2": ("metal_clang_02", 1, -23), "clang_3": ("metal_clang_03", 1, -23),
    "bubble_1": ("water_bubbles_01", 1, -25), "bubble_2": ("water_bubbles_02", 1, -25), "bubble_3": ("water_bubbles_03", 1, -25),
    "bark_1": ("dexter_big_bark_01", 1, -20), "howl_1": ("dexter_howl_01", 6, -20),
    "gull_1": ("gull_01", 5, -24), "gull_2": ("gull_02", 4, -24), "gull_3": ("gull_03", 2, -24),
    "crow_1": ("crow_raven_01", 6, -26), "crow_2": ("crow_raven_02", 6, -26), "crow_3": ("crow_raven_03", 6, -26),
    "frog_1": ("frog_01", 5, -27), "frog_2": ("frog_02", 2, -27), "goose_1": ("goose_honk_01", 4, -23), "goose_2": ("goose_honk_02", 5, -23),
    "squirrel_1": ("squirrel_chatter_01", 5, -27), "squirrel_2": ("squirrel_chatter_02", 4, -27),
    "otter_1": ("otter_chirp_01", 4, -26), "hoot_1": ("owl_hoot_01", 5, -25),
    "clap_1": ("crowd_clap_01", 7, -21), "clap_2": ("crowd_clap_02", 7, -21), "blow_1": ("whale_blowhole_01", 6, -18),
}
LOOPS = {"loop_forest": ("wind_in_tall_trees_01", -30), "loop_wind": ("high_mountain_wind_01", -28), "loop_rain": ("rain_on_roof_01", -30)}
VOICES = ["ohno1", "ohno4", "sorry1", "sorry4", "whee", "quarterly", "owl1", "owl2", "owl3", "owl4", "owl5", "dude"]
TRIM = "silenceremove=start_periods=1:start_threshold=-48dB"


def loud(path, chain):
    r = subprocess.run(["ffmpeg", "-hide_banner", "-i", str(path), "-af", chain + ",volumedetect", "-f", "null", "-"], capture_output=True, text=True).stderr
    get = lambda k: float(r.split(k + ": ")[1].split(" dB")[0])
    return get("mean_volume"), get("max_volume")


def make(src, name, chain, level, rate="72k"):
    mean, peak = loud(src, chain)
    gain = min(level - mean, -1.5 - peak)
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(src), "-af", f"{chain},volume={gain:.2f}dB", "-ac", "1", "-ar", "44100", "-map_metadata", "-1", "-b:a", rate, str(OUT / f"{name}.mp3")], check=True)


def main():
    sounds, voices = Path(sys.argv[1]), Path(sys.argv[2])
    OUT.mkdir(parents=True, exist_ok=True)
    for name, (src, keep, level) in SOUNDS.items():
        fade = min(0.6, keep * 0.2)
        chain = f"aformat=channel_layouts=mono,{TRIM},atrim=0:{keep}" + (f",afade=t=out:st={keep - fade}:d={fade}" if keep > 1 else "")
        make(sounds / f"{src}.wav", name, chain, level)
    for name, (src, level) in LOOPS.items():
        # The end runs into the beginning: 24 seconds, with 3 of the next bit melted over the start.
        a = "aformat=channel_layouts=mono,asplit[p][q];[p]atrim=5:29,asetpts=PTS-STARTPTS[p1];[q]atrim=2:5,asetpts=PTS-STARTPTS[q1];[p1][q1]acrossfade=d=3:c1=qsin:c2=qsin"
        mid = OUT / f"{name}.wav"
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(sounds / f"{src}.wav"), "-filter_complex", a, str(mid)], check=True)
        make(mid, name, "anull", level)
        mid.unlink()
    for name in VOICES:
        make(voices / f"{name}.wav", f"say_{name}", f"{TRIM},highpass=f=70", -17, "96k")


main()
