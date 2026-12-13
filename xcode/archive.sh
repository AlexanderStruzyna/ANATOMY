#!/bin/sh
# Builds the iPhone/iPad App Store package without needing a registered test device.
# Product > Archive in Xcode fails until a device is registered (automatic signing wants a
# development profile), so this archives unsigned and signs during export instead.
#
# Usage:  ./archive.sh <build number> [export|upload]
#   export (default): writes the signed .ipa to xcode/build/export
#   upload:           sends the build straight to App Store Connect
set -e
BUILD="${1:?usage: ./archive.sh <build number> [export|upload]}"
MODE="${2:-export}"
case "$MODE" in export|upload) ;; *) echo "second argument must be export or upload"; exit 1 ;; esac

cd "$(dirname "$0")"
OUT="build"
ARCHIVE="$OUT/Anatomy+.xcarchive"
OPTS="$OUT/ExportOptions.plist"
mkdir -p "$OUT"
rm -rf "$ARCHIVE" "$OUT/export"

xcodebuild -project AnatomyPlus.xcodeproj -scheme "Anatomy+" -configuration Release \
  -destination "generic/platform=iOS" -archivePath "$ARCHIVE" \
  CURRENT_PROJECT_VERSION="$BUILD" CODE_SIGNING_ALLOWED=NO archive

cat > "$OPTS" <<PLIST
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
	<key>method</key><string>app-store-connect</string>
	<key>teamID</key><string>QK6U6MZFVM</string>
	<key>signingStyle</key><string>automatic</string>
	<key>destination</key><string>$MODE</string>
	<key>uploadSymbols</key><true/>
</dict>
</plist>
PLIST

xcodebuild -exportArchive -archivePath "$ARCHIVE" -exportOptionsPlist "$OPTS" \
  -exportPath "$OUT/export" -allowProvisioningUpdates

if [ "$MODE" = upload ]; then echo "Uploaded build $BUILD to App Store Connect."
else echo "Signed app: $(ls "$OUT"/export/*.ipa)"; fi
