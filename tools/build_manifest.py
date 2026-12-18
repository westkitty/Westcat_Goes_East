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
}


FORGE_SOURCES = ROOT / "assets" / "forge" / "sources.json"
if FORGE_SOURCES.is_file():
    forge = json.loads(FORGE_SOURCES.read_text(encoding="utf-8"))
    for asset_id, spec in forge.items():
        path = Path(spec["path"])
        if not asset_id.startswith("forge_") or path.parent != Path("assets/forge") or path.suffix not in (".png", ".svg"):
            raise ValueError(f"Unsafe Forge manifest entry: {asset_id}")
        ASSET_SPECS[asset_id] = spec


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
        if spec.get("sourceSha256") and entry["sha256"] != spec["sourceSha256"]:
            raise ValueError(f"Forge source checksum changed for {asset_id}")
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
        spec = ASSET_SPECS[asset_id]
        if entry.get("path") != spec["path"] or entry.get("meta") != spec.get("meta"):
            print(f"FAIL: unexpected manifest path for {asset_id}")
            return 1
        p = ROOT / spec["path"]
        if not p.is_file():
            print(f"FAIL: missing {spec['path']}")
            return 1
        actual = sha256_file(p)
        if spec.get("sourceSha256") and actual != spec["sourceSha256"]:
            print(f"FAIL: Forge provenance mismatch for {asset_id}")
            return 1
        if actual != entry.get("sha256"):
            print(f"FAIL: hash mismatch for {asset_id}")
            return 1
        if "meta" in spec:
            mp = ROOT / spec["meta"]
            if not mp.is_file() or sha256_file(mp) != entry.get("metaSha256"):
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
