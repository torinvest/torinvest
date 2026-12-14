#!/usr/bin/env bash
# Met à jour le cadre coaching F0→F5 en carte module (UI only).
# Sur le VPS :
#   curl -fsSL https://raw.githubusercontent.com/torinvest/torinvest/main/deploy/vps/HOTFIX-PART1-COACHING-CARD.sh | bash
set -euo pipefail
APP_DIR="${APP_DIR:-$HOME/torinvest-formation}"
REF="${REF:-main}"
RAW="https://raw.githubusercontent.com/torinvest/torinvest/${REF}"
echo "======== HOTFIX PART1 COACHING CARD ($REF) ========"
curl -fsSL "$RAW/la-forge/js/course-index.js" -o "$APP_DIR/public/js/course-index.js"
curl -fsSL "$RAW/la-forge/css/main.css" -o "$APP_DIR/public/css/main.css"
curl -fsSL "$RAW/la-forge/css/forge-lesson-video.css" -o "$APP_DIR/public/css/forge-lesson-video.css"
curl -fsSL "$RAW/deploy/vps/app-shells/course/index.html" -o "$APP_DIR/public/course/index.html"
echo "→ Ctrl+Shift+R https://app.torinvest-trading.com/course/index.html"
echo "======== DONE ========"
