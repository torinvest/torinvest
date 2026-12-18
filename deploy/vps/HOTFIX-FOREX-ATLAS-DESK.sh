#!/usr/bin/env bash
# Hotfix : fiche Forex desk pour les 21 économies.
#
#   REF=cursor/forex-atlas-desk-all-691a
#   curl -fsSL "https://raw.githubusercontent.com/torinvest/torinvest/${REF}/deploy/vps/HOTFIX-FOREX-ATLAS-DESK.sh" | REF=$REF bash
#
set -euo pipefail

APP_DIR="${APP_DIR:-$HOME/torinvest-formation}"
REF="${REF:-main}"
RAW="https://raw.githubusercontent.com/torinvest/torinvest/${REF}"
TS="$(date +%s)"

echo "======== HOTFIX FOREX ATLAS DESK ($REF) ========"

PM2_CWD="$(pm2 jlist 2>/dev/null | python3 -c '
import json,sys
try: apps=json.load(sys.stdin)
except Exception: apps=[]
for a in apps:
  name=str(a.get("name") or "")
  if name in ("la-forge","formation","torinvest-formation","forge"):
    print((a.get("pm2_env") or {}).get("pm_cwd") or ""); break
' 2>/dev/null || true)"
[[ -n "${PM2_CWD}" && -d "${PM2_CWD}" ]] && APP_DIR="$PM2_CWD"

mkdir -p "$APP_DIR/public/js" "$APP_DIR/public/css"

pull() {
  local src="$1" dest="$2"
  curl -fsSL "${RAW}/${src}?${TS}" -o "$dest"
  echo "  OK $(basename "$dest")"
}

pull deploy/vps/app-shells/forex-atlas.html "$APP_DIR/public/forex-atlas.html"
pull la-forge/js/forge-forex-atlas.js "$APP_DIR/public/js/forge-forex-atlas.js"
pull la-forge/js/forex-atlas-desk.js "$APP_DIR/public/js/forex-atlas-desk.js"
pull la-forge/css/forge-forex-atlas.css "$APP_DIR/public/css/forge-forex-atlas.css"

grep -q 'forex-atlas-desk.js' "$APP_DIR/public/forex-atlas.html" || {
  echo "FAIL: shell sans forex-atlas-desk.js"
  exit 1
}

echo "Hard refresh Ctrl+Shift+R — onglet Forex desk"
echo "======== DONE ========"
