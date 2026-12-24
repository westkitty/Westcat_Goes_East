#!/usr/bin/env bash
# Builds "West Cat Goes East.app" with a copy of the game inside. Run again after changing the game.
# Usage: tools/mac_app/build.sh [folder to put it in; default ~/Applications]
set -euo pipefail

here="$(cd "$(dirname "$0")" && pwd)"
root="$(cd "${here}/../.." && pwd)"
dest="${1:-${HOME}/Applications}"
name="West Cat Goes East"
work="$(mktemp -d)"
trap 'rm -rf "${work}"' EXIT

app="${work}/${name}.app"
mkdir -p "${app}/Contents/MacOS" "${app}/Contents/Resources/game" "${work}/icon.iconset" "${dest}"
cp "${root}/index.html" "${root}/styles.css" "${root}/app.js" "${app}/Contents/Resources/game/"
cp -R "${root}/src" "${root}/assets" "${app}/Contents/Resources/game/"

# Built for the oldest macOS the Info.plist below promises. Without this it only opens on a Mac as new as this one.
oldest="13.0"
swiftc -O -target "arm64-apple-macos${oldest}" "${here}/main.swift" -o "${app}/Contents/MacOS/WestCat"
swiftc "${here}/icon.swift" -o "${work}/icon"
"${work}/icon" "${root}/assets/showstoppers/cover_background.png" "${root}/assets/ui/westcat_portrait.png" "${work}/icon.png"
for s in 16 32 128 256 512; do
  sips -z "${s}" "${s}" "${work}/icon.png" --out "${work}/icon.iconset/icon_${s}x${s}.png" >/dev/null
  sips -z "$((s * 2))" "$((s * 2))" "${work}/icon.png" --out "${work}/icon.iconset/icon_${s}x${s}@2x.png" >/dev/null
done
iconutil -c icns "${work}/icon.iconset" -o "${app}/Contents/Resources/icon.icns"

cat > "${app}/Contents/Info.plist" <<PLIST
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0"><dict>
  <key>CFBundleName</key><string>${name}</string>
  <key>CFBundleDisplayName</key><string>${name}</string>
  <key>CFBundleIdentifier</key><string>com.stinkyweasel.westcatgoeseast</string>
  <key>CFBundleExecutable</key><string>WestCat</string>
  <key>CFBundleIconFile</key><string>icon</string>
  <key>CFBundlePackageType</key><string>APPL</string>
  <key>CFBundleShortVersionString</key><string>6.0</string>
  <key>CFBundleVersion</key><string>1</string>
  <key>LSMinimumSystemVersion</key><string>${oldest}</string>
  <key>LSApplicationCategoryType</key><string>public.app-category.games</string>
  <key>NSHighResolutionCapable</key><true/>
  <key>GCSupportsControllerUserInteraction</key><true/>
  <key>NSAppTransportSecurity</key><dict><key>NSAllowsLocalNetworking</key><true/></dict>
</dict></plist>
PLIST
built="$(otool -l "${app}/Contents/MacOS/WestCat" | awk '$1 == "minos" {print $2}')"
[[ "${built}" == "${oldest}" ]] || { echo "Built for macOS ${built}, not ${oldest}." >&2; exit 1; }
codesign --force --sign - "${app}"

# Only ever replaces an earlier build of this same app.
old="${dest}/${name}.app"
if [[ -e "${old}" ]]; then
  [[ "$(defaults read "${old}/Contents/Info" CFBundleIdentifier 2>/dev/null)" == "com.stinkyweasel.westcatgoeseast" ]] \
    || { echo "Something else is already at ${old}; left alone." >&2; exit 1; }
  rm -rf "${old}"
fi
ditto "${app}" "${old}"
echo "${old}"
