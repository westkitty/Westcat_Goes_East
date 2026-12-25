#!/usr/bin/env python3
"""Build and verify assets/manifest.json with SHA-256 hashes and metadata."""

import argparse
import hashlib
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
MANIFEST_PATH = ROOT / "assets" / "manifest.json"

ASSET_SPECS = {
    "westcat_atlas": {
        "path": "assets/sprites/westcat_atlas.png",
        "meta": "assets/sprites/westcat_atlas.json",
        "kind": "spritesheet",
    },
    "enemies_atlas": {
        "path": "assets/sprites/enemies_atlas.png",
        "meta": "assets/sprites/enemies_atlas.json",
        "kind": "spritesheet",
    },
    "boss_owl": {
        "path": "assets/sprites/boss_owl.png",
        "meta": "assets/sprites/boss_owl.json",
        "kind": "spritesheet",
    },
    "world_tiles": {
        "path": "assets/sprites/world_tiles.png",
        "kind": "tileset",
        "cellWidth": 32,
        "cellHeight": 32,
        "columns": 4,
        "rows": 4,
    },
    "terrain_strips": {
        "path": "assets/sprites/terrain_strips.png",
        "kind": "tileset",
        "cellWidth": 256,
        "cellHeight": 32,
        "columns": 1,
        "rows": 8,
    },
    "font_smudge": {"path": "assets/font/smudge.ttf", "kind": "font"},
    "icon_page": {"path": "assets/ui/icon_64.png", "kind": "page_picture"},
    "bg_title": {"path": "assets/bg/bg_title.png", "kind": "background"},
    "bg_meadow": {"path": "assets/bg/bg_meadow.png", "kind": "background"},
    "bg_bamboo": {"path": "assets/bg/bg_bamboo.png", "kind": "background"},
    "bg_obsidian": {"path": "assets/bg/bg_obsidian.png", "kind": "background"},
    "bg_spire": {"path": "assets/bg/bg_spire.png", "kind": "background"},
    "title_hero": {
        "path": "assets/ui/title_hero.png",
        "kind": "ui",
    },
    "westcat_portrait": {
        "path": "assets/ui/westcat_portrait.png",
        "kind": "ui",
    },
    # v6 Sprite Atlases
    "otter_boss": {
        "path": "assets/sprites/otter_boss.png",
        "meta": "assets/sprites/otter_boss.json",
        "kind": "spritesheet",
    },
    "squirrel_boss": {
        "path": "assets/sprites/squirrel_boss.png",
        "meta": "assets/sprites/squirrel_boss.json",
        "kind": "spritesheet",
    },
    "cast_atlas": {
        "path": "assets/sprites/cast_atlas.png",
        "meta": "assets/sprites/cast_atlas.json",
        "kind": "spritesheet",
    },
    # v6 Backdrops (640x360)
    "bg_office": {"path": "assets/bg/bg_office.png", "kind": "background"},
    "bg_duncan": {"path": "assets/bg/bg_duncan.png", "kind": "background"},
    "bg_river": {"path": "assets/bg/bg_river.png", "kind": "background"},
    "bg_trees": {"path": "assets/bg/bg_trees.png", "kind": "background"},
    "bg_trestle": {"path": "assets/bg/bg_trestle.png", "kind": "background"},
    "bg_tzouhalem": {"path": "assets/bg/bg_tzouhalem.png", "kind": "background"},
    "bg_prevost": {"path": "assets/bg/bg_prevost.png", "kind": "background"},
    "bg_estuary": {"path": "assets/bg/bg_estuary.png", "kind": "background"},
    "bg_bay": {"path": "assets/bg/bg_bay.png", "kind": "background"},
    # v6 Approved Round II Music
    "music_01": {"path": "assets/music/01_Office_Window_Seat_A.mp3", "kind": "audio"},
    "music_02": {"path": "assets/music/02_Duncan_Sidewalk_Syncopation_A.mp3", "kind": "audio"},
    "music_03": {"path": "assets/music/03_River_Water_Climbs_the_Branches_A.mp3", "kind": "audio"},
    "music_04": {"path": "assets/music/04_Trees_Water_Climbs_the_Branches_B.mp3", "kind": "audio"},
    "music_05": {"path": "assets/music/05_Trestle_Sidewalk_Syncopation_B.mp3", "kind": "audio"},
    "music_06": {"path": "assets/music/06_Owl_Eyes_Above_the_Switchback_A.mp3", "kind": "audio"},
    "music_07": {"path": "assets/music/07_Bay_Window_Seat_B.mp3", "kind": "audio"},
    "music_08": {"path": "assets/music/08_Boss_Eyes_Above_the_Switchback_B.mp3", "kind": "audio"},
    # The eight V4/Score songs, one per place and one for the bosses
    "music_09": {"path": "assets/music/09_Agenda_Adjourned.mp3", "kind": "audio"},
    "music_10": {"path": "assets/music/10_Yellow_Footprints.mp3", "kind": "audio"},
    "music_11": {"path": "assets/music/11_Current_Affairs.mp3", "kind": "audio"},
    "music_12": {"path": "assets/music/12_Sap_Rising.mp3", "kind": "audio"},
    "music_13": {"path": "assets/music/13_Two_Floors.mp3", "kind": "audio"},
    "music_14": {"path": "assets/music/14_The_Unappointed.mp3", "kind": "audio"},
    "music_15": {"path": "assets/music/15_Everybody_Loves_Smudge.mp3", "kind": "audio"},
    "music_16": {"path": "assets/music/16_Boss_Office_Hours.mp3", "kind": "audio"},
    # v6 Cinematics & Business Search Clips
    "music_17": {"path": "assets/music/17_Whale_at_Sunrise.mp3", "kind": "audio"},
    # Arrangements of the approved recordings: see tools/music/arrange.py. 09 to 17 are kept, and played nowhere.
    "music_18": {"path": "assets/music/18_Boat_Escape.mp3", "kind": "audio"},
    "music_19": {"path": "assets/music/19_Whale_at_the_Bay.mp3", "kind": "audio"},
    "story_bear": {"path": "assets/media/story/bear.mp4", "kind": "video"},
    "story_breach": {"path": "assets/media/story/breach.mp4", "kind": "video"},
    "story_carried": {"path": "assets/media/story/carried.mp4", "kind": "video"},
    "story_dexter": {"path": "assets/media/story/dexter.mp4", "kind": "video"},
    "story_ember": {"path": "assets/media/story/ember.mp4", "kind": "video"},
    "story_feather": {"path": "assets/media/story/feather.mp4", "kind": "video"},
    "story_goose": {"path": "assets/media/story/goose.mp4", "kind": "video"},
    "story_otter": {"path": "assets/media/story/otter.mp4", "kind": "video"},
    "story_returned": {"path": "assets/media/story/returned.mp4", "kind": "video"},
    "story_rowing": {"path": "assets/media/story/rowing.mp4", "kind": "video"},
    "story_soaked": {"path": "assets/media/story/soaked.mp4", "kind": "video"},
    "story_socks": {"path": "assets/media/story/socks.mp4", "kind": "video"},
    "story_syrup": {"path": "assets/media/story/syrup.mp4", "kind": "video"},
    "story_timbit": {"path": "assets/media/story/timbit.mp4", "kind": "video"},
    "story_treehouse": {"path": "assets/media/story/treehouse.mp4", "kind": "video"},
    "story_vote": {"path": "assets/media/story/vote.mp4", "kind": "video"},
    "film_start": {"path": "assets/media/start.mp4", "kind": "video"},
    "film_after_l1": {"path": "assets/media/after_L1.mp4", "kind": "video"},
    "film_title": {"path": "assets/media/title.mp4", "kind": "video"},
    "title_room": {"path": "assets/title/room.png", "kind": "background"},
    "title_wordmark": {"path": "assets/title/wordmark.png", "kind": "ui"},
    "title_nameplate": {"path": "assets/title/nameplate.png", "kind": "ui"},
    "title_smudge_chair": {"path": "assets/title/smudge_chair.png", "kind": "spritesheet", "cellWidth": 102, "cellHeight": 80, "columns": 11, "rows": 3},
    "film_stamp": {"path": "assets/media/stamp.mp4", "kind": "video"},
    "film_signoff": {"path": "assets/media/signoff.mp4", "kind": "video"},
    "film_timbit_catch": {"path": "assets/media/timbit_catch.mp4", "kind": "video"},
    "biz_01": {"path": "assets/media/business/01_climbing_4s.mp4", "kind": "video"},
    "biz_02": {"path": "assets/media/business/02_branches_4s.mp4", "kind": "video"},
    "biz_03": {"path": "assets/media/business/03_rope_4s.mp4", "kind": "video"},
    "biz_04": {"path": "assets/media/business/04_wooden_4s.mp4", "kind": "video"},
    "biz_05": {"path": "assets/media/business/05_storm_4s.mp4", "kind": "video"},
    "biz_06": {"path": "assets/media/business/06_scrambling_4s.mp4", "kind": "video"},
    "biz_07": {"path": "assets/media/business/07_struggling_4s.mp4", "kind": "video"},
    "biz_08": {"path": "assets/media/business/08_owl1_4s.mp4", "kind": "video"},
    "biz_09": {"path": "assets/media/business/09_owl2_4s.mp4", "kind": "video"},
    "biz_10": {"path": "assets/media/business/10_boardwalk_4s.mp4", "kind": "video"},
    # Smaller copies of the films, whole and uncut (tools/light_films.sh)
    **{f"light_{Path(p).stem.lower()}": {"path": f"assets/media/light/{p}", "kind": "video"} for p in (
        "start.mp4", "after_L1.mp4", "stamp.mp4", "timbit_catch.mp4", "moments/domino.mp4", "moments/flood.mp4",
        "business/01_climbing_4s.mp4", "business/02_branches_4s.mp4", "business/03_rope_4s.mp4", "business/04_wooden_4s.mp4",
        "business/05_storm_4s.mp4", "business/06_scrambling_4s.mp4", "business/07_struggling_4s.mp4", "business/08_owl1_4s.mp4",
        "business/09_owl2_4s.mp4", "business/10_boardwalk_4s.mp4")},
    # v6 Fallback & Search Stills
    "still_boardroom_fallback": {"path": "assets/media/stills/boardroom_fallback.jpg", "kind": "still"},
    "still_search_office": {"path": "assets/media/stills/search_office.jpg", "kind": "still"},
    "still_search_station": {"path": "assets/media/stills/search_station.jpg", "kind": "still"},
    "still_search_cafe": {"path": "assets/media/stills/search_cafe.jpg", "kind": "still"},
    "still_start_01": {"path": "assets/media/stills/start_01.jpg", "kind": "still"},
    "still_start_02": {"path": "assets/media/stills/start_02.jpg", "kind": "still"},
    "still_start_03": {"path": "assets/media/stills/start_03.jpg", "kind": "still"},
    "still_after_l1_01": {"path": "assets/media/stills/after_l1_01.jpg", "kind": "still"},
    "still_after_l1_02": {"path": "assets/media/stills/after_l1_02.jpg", "kind": "still"},
    "still_after_l1_03": {"path": "assets/media/stills/after_l1_03.jpg", "kind": "still"},
    "still_stamp_logo": {"path": "assets/media/stills/stamp_logo.jpg", "kind": "still"},
    "still_signoff": {"path": "assets/media/stills/signoff.jpg", "kind": "page_picture"},
    "still_timbit_catch_01": {"path": "assets/media/stills/timbit_catch_01.jpg", "kind": "still"},
    "still_timbit_catch_02": {"path": "assets/media/stills/timbit_catch_02.jpg", "kind": "still"},
    # Big moments, filmed from the game itself
    "moment_film_domino": {"path": "assets/media/moments/domino.mp4", "kind": "video"},
    "moment_film_caboose": {"path": "assets/media/moments/caboose.mp4", "kind": "video"},
    "moment_film_salmon": {"path": "assets/media/moments/salmon.mp4", "kind": "video"},
    "moment_film_flood": {"path": "assets/media/moments/flood.mp4", "kind": "video"},
    "moment_film_fogtrain": {"path": "assets/media/moments/fogtrain.mp4", "kind": "video"},
    "moment_film_eclipse": {"path": "assets/media/moments/eclipse.mp4", "kind": "video"},
    "moment_film_dive": {"path": "assets/media/moments/dive.mp4", "kind": "video"},
    "moment_film_lanterns": {"path": "assets/media/moments/lanterns.mp4", "kind": "video"},
    "moment_film_whale": {"path": "assets/media/moments/whale.mp4", "kind": "video"},
    "moment_domino": {"path": "assets/media/moments/domino.jpg", "kind": "page_picture"},
    "moment_caboose": {"path": "assets/media/moments/caboose.jpg", "kind": "page_picture"},
    "moment_salmon": {"path": "assets/media/moments/salmon.jpg", "kind": "page_picture"},
    "moment_flood": {"path": "assets/media/moments/flood.jpg", "kind": "page_picture"},
    "moment_fogtrain": {"path": "assets/media/moments/fogtrain.jpg", "kind": "page_picture"},
    "moment_eclipse": {"path": "assets/media/moments/eclipse.jpg", "kind": "page_picture"},
    "moment_dive": {"path": "assets/media/moments/dive.jpg", "kind": "page_picture"},
    "moment_lanterns": {"path": "assets/media/moments/lanterns.jpg", "kind": "page_picture"},
    "moment_whale": {"path": "assets/media/moments/whale.jpg", "kind": "page_picture"},
    "moment_avalanche": {"path": "assets/media/moments/avalanche.jpg", "kind": "page_picture"},
    "moment_awnings": {"path": "assets/media/moments/awnings.jpg", "kind": "page_picture"},
    "moment_logdrive": {"path": "assets/media/moments/logdrive.jpg", "kind": "page_picture"},
    "moment_breath": {"path": "assets/media/moments/breath.jpg", "kind": "page_picture"},
    "moment_trunk": {"path": "assets/media/moments/trunk.jpg", "kind": "page_picture"},
    "moment_throw": {"path": "assets/media/moments/throw.jpg", "kind": "page_picture"},
    "moment_gale": {"path": "assets/media/moments/gale.jpg", "kind": "page_picture"},
    "moment_enormous": {"path": "assets/media/moments/enormous.jpg", "kind": "page_picture"},
}

SPARK_SPECS_PATH = ROOT / "tools" / "spark_assets_specs.json"
if SPARK_SPECS_PATH.is_file():
    ASSET_SPECS.update(json.loads(SPARK_SPECS_PATH.read_text(encoding="utf-8")))

# Cut from the 2026-12-23 delivery by tools/cut_spark_art.py.
SHOWSTOPPER_SPECS_PATH = ROOT / "tools" / "showstopper_assets.json"
if SHOWSTOPPER_SPECS_PATH.is_file():
    ASSET_SPECS.update(json.loads(SHOWSTOPPER_SPECS_PATH.read_text(encoding="utf-8")))

# Cut from the third delivery by tools/cut_third_delivery.py.
THIRD_SPECS_PATH = ROOT / "tools" / "third_assets.json"
if THIRD_SPECS_PATH.is_file():
    ASSET_SPECS.update(json.loads(THIRD_SPECS_PATH.read_text(encoding="utf-8")))

# Andrew, Bryan and the Bigfoots, cut by tools/cut_fourth_delivery.py.
FOURTH_SPECS_PATH = ROOT / "tools" / "fourth_assets.json"
if FOURTH_SPECS_PATH.is_file():
    ASSET_SPECS.update(json.loads(FOURTH_SPECS_PATH.read_text(encoding="utf-8")))

# The last call, cut by tools/cut_last_call.py.
LAST_SPECS_PATH = ROOT / "tools" / "last_assets.json"
if LAST_SPECS_PATH.is_file():
    ASSET_SPECS.update(json.loads(LAST_SPECS_PATH.read_text(encoding="utf-8")))


def sha256_file(path: Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as f:
        for chunk in iter(lambda: f.read(65536), b""):
            h.update(chunk)
    return h.hexdigest()


def build_manifest() -> dict:
    assets = {}
    for asset_id, spec in ASSET_SPECS.items():
        file_path = ROOT / spec["path"]
        if not file_path.is_file():
            raise FileNotFoundError(f"Missing asset file: {spec['path']}")
        entry = {
            "path": spec["path"],
            "kind": spec["kind"],
            "bytes": file_path.stat().st_size,
            "sha256": sha256_file(file_path),
        }
        if "meta" in spec:
            meta_path = ROOT / spec["meta"]
            if not meta_path.is_file():
                raise FileNotFoundError(f"Missing metadata file: {spec['meta']}")
            entry["meta"] = spec["meta"]
            entry["metaSha256"] = sha256_file(meta_path)
            entry["data"] = json.loads(meta_path.read_text(encoding="utf-8"))
        else:
            for k in ("cellWidth", "cellHeight", "columns", "rows"):
                if k in spec:
                    entry[k] = spec[k]
        assets[asset_id] = entry

    return {
        "schemaVersion": 1,
        "project": "Westcat_Goes_East",
        "assets": assets,
    }


def verify_manifest() -> int:
    if not MANIFEST_PATH.is_file():
        print(f"FAIL: {MANIFEST_PATH} not found")
        return 1
    data = json.loads(MANIFEST_PATH.read_text(encoding="utf-8"))
    assets = data.get("assets", {})
    if set(assets.keys()) != set(ASSET_SPECS.keys()):
        print("FAIL: asset IDs mismatch")
        return 1
    for asset_id, entry in assets.items():
        p = ROOT / entry["path"]
        if not p.is_file():
            print(f"FAIL: missing {entry['path']}")
            return 1
        actual = sha256_file(p)
        if actual != entry["sha256"]:
            print(f"FAIL: hash mismatch for {asset_id}: {actual} != {entry['sha256']}")
            return 1
        if "meta" in entry:
            mp = ROOT / entry["meta"]
            if not mp.is_file() or sha256_file(mp) != entry["metaSha256"]:
                print(f"FAIL: metadata hash mismatch for {asset_id}")
                return 1
    print(f"PASS: verified {len(assets)} manifest assets")
    return 0


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--verify", action="store_true")
    args = parser.parse_args()
    if args.verify:
        return verify_manifest()
    manifest = build_manifest()
    MANIFEST_PATH.write_text(json.dumps(manifest, indent=2) + "\n", encoding="utf-8")
    print(f"Wrote {MANIFEST_PATH} ({len(manifest['assets'])} assets)")
    return verify_manifest()


if __name__ == "__main__":
    raise SystemExit(main())
