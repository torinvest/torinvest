#!/usr/bin/env bash
# Fix modules IE vides (quiz shape lesson-core + cachebust).
set -euo pipefail
REF="${REF:-${BRANCH:-${SHA:-main}}}"
APP_DIR="${APP_DIR:-$HOME/torinvest-formation}"
RAW="https://raw.githubusercontent.com/torinvest/torinvest/${REF}"
echo "==> IE module empty fix REF=$REF → $APP_DIR"
mkdir -p "$APP_DIR/public/js" "$APP_DIR/public/css" "$APP_DIR/public/intelligence-economique"
curl -fsSL "${RAW}/la-forge/js/ie-course-data.js" -o "$APP_DIR/public/js/ie-course-data.js"
curl -fsSL "${RAW}/la-forge/js/ie-lesson.js" -o "$APP_DIR/public/js/ie-lesson.js"
curl -fsSL "${RAW}/la-forge/css/forge-ie.css" -o "$APP_DIR/public/css/forge-ie.css"
for page in index.html module.html lab.html dictionnaire.html atlas.html economistes.html; do
  curl -fsSL "${RAW}/deploy/vps/app-shells/intelligence-economique/${page}" \
    -o "$APP_DIR/public/intelligence-economique/${page}"
done
echo "OK — Ctrl+Shift+R puis rouvre un module."
