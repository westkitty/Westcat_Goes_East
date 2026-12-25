#!/usr/bin/env bash
# Makes the one file a player downloads: dist/Westcat-Goes-East.dmg, and its checksum.
# Usage: tools/mac_app/package.sh
set -euo pipefail

here="$(cd "$(dirname "$0")" && pwd)"
root="$(cd "${here}/../.." && pwd)"
name="Westcat Goes East"
out="${root}/dist"
file="Westcat-Goes-East.dmg"
work="$(mktemp -d)"
trap 'rm -rf "${work}"' EXIT

mkdir -p "${out}" "${work}/disk"
"${here}/build.sh" "${work}/disk" >/dev/null
codesign --verify --deep --strict "${work}/disk/${name}.app"
ln -s /Applications "${work}/disk/Applications"
cat > "${work}/disk/Read me first.txt" <<'NOTE'
WESTCAT GOES EAST

1. Drag Westcat Goes East onto the Applications folder beside it.
2. Open it from Applications. The first time, the Mac will say it can't check it. Click Done.
3. Open System Settings, then Privacy & Security. Scroll down and click Open Anyway.

That is only the first time. After that it just opens.
A controller is best, but the keyboard works too.
NOTE
hdiutil create -quiet -ov -volname "${name}" -srcfolder "${work}/disk" -format UDZO "${out}/${file}"
hdiutil verify -quiet "${out}/${file}"
(cd "${out}" && shasum -a 256 "${file}" | tee "${file}.sha256")
ls -lh "${out}/${file}"
