#!/usr/bin/env python3
"""Verify staged v4/v5/v6 intake packages against Manifest.tsv, media.json, and Flow2/bindings.tsv."""

import argparse
import csv
import hashlib
import json
import sys
from pathlib import Path


def sha256_file(path: Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as f:
        for chunk in iter(lambda: f.read(65536), b""):
            h.update(chunk)
    return h.hexdigest()


def verify_staging(staging: Path) -> int:
    errors = []

    # 1. Verify Manifest.tsv (v4)
    manifest_tsv = staging / "Manifest.tsv"
    if not manifest_tsv.is_file():
        errors.append("Missing Manifest.tsv")
        v4_count = 0
    else:
        with manifest_tsv.open("r", encoding="utf-8", newline="") as f:
            reader = csv.DictReader(f, delimiter="\t")
            rows = list(reader)
        v4_count = len(rows)
        for row in rows:
            rel = row.get("path") or row.get("file") or ""
            expected = row.get("sha256") or ""
            if not rel:
                continue
            target = staging / rel
            if not target.is_file():
                errors.append(f"Manifest.tsv missing file: {rel}")
            elif expected and sha256_file(target) != expected:
                errors.append(f"Manifest.tsv hash mismatch: {rel}")

    # 2. Verify media.json (18 v5 files)
    media_json = staging / "media.json"
    if not media_json.is_file():
        errors.append("Missing media.json")
        v5_count = 0
    else:
        entries = json.loads(media_json.read_text(encoding="utf-8"))
        v5_count = len(entries)
        for entry in entries:
            rel = entry["path"]
            expected = entry["sha256"]
            target = staging / rel
            if not target.is_file():
                errors.append(f"media.json missing file: {rel}")
            elif sha256_file(target) != expected:
                errors.append(f"media.json hash mismatch: {rel}")

    # 3. Verify Flow2/bindings.tsv (10 v6 files)
    bindings_tsv = staging / "Flow2" / "bindings.tsv"
    if not bindings_tsv.is_file():
        errors.append("Missing Flow2/bindings.tsv")
        v6_count = 0
    else:
        with bindings_tsv.open("r", encoding="utf-8", newline="") as f:
            reader = csv.DictReader(f, delimiter="\t")
            rows = list(reader)
        v6_count = len(rows)
        for row in rows:
            rel = row["path"]
            expected = row["sha256"]
            target = staging / rel
            if not target.is_file():
                errors.append(f"Flow2/bindings.tsv missing file: {rel}")
            elif sha256_file(target) != expected:
                errors.append(f"Flow2/bindings.tsv hash mismatch: {rel}")

    if errors:
        for e in errors[:25]:
            print(f"FAIL: {e}", file=sys.stderr)
        print(f"Total errors: {len(errors)}", file=sys.stderr)
        return 1

    print(f"PASS: intake verified (v4 Manifest.tsv: {v4_count} rows, v5 media.json: {v5_count} files, v6 Flow2/bindings.tsv: {v6_count} files)")
    return 0


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument(
        "--staging",
        type=Path,
        default=Path("/Users/andrew/.gemini/antigravity/brain/11e77849-3a95-4abf-95fe-36a44ab58f6a/scratch/staging"),
    )
    args = parser.parse_args()
    return verify_staging(args.staging)


if __name__ == "__main__":
    raise SystemExit(main())
