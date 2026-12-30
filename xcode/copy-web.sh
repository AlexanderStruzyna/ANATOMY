#!/bin/sh
# Copies the simulator website (everything in the repo except tools and this
# Xcode folder) into the app as "web", so the app works with no internet.
# Runs automatically on every build (Build Phases > Copy simulator web files).
set -e
SRC="${SRCROOT}/.."
DEST="${TARGET_BUILD_DIR}/${UNLOCALIZED_RESOURCES_FOLDER_PATH}/web"
mkdir -p "$DEST"
rsync -a --delete \
  --exclude '.git' --exclude '.github' --exclude '.gitignore' --exclude '.assetsignore' --exclude 'wrangler.jsonc' \
  --exclude '/accounts' --exclude '/welcome' --exclude '/institution' --exclude '/posttest' --exclude 'xcode' --exclude 'tools' --exclude '__pycache__' \
  --exclude '.DS_Store' --exclude 'README.md' --exclude '*.py' \
  "$SRC/" "$DEST/"
test -f "$DEST/index.html" || { echo "error: web files missing (index.html not found)"; exit 1; }
echo "Copied simulator web files to $DEST"
