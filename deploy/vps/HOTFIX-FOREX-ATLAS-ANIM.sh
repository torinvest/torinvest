#!/usr/bin/env bash
# Hotfix : Atlas Forex animé + contenu détaillé + schémas.
#
#   REF=cursor/forex-atlas-animate-691a
#   curl -fsSL "https://raw.githubusercontent.com/torinvest/torinvest/${REF}/deploy/vps/HOTFIX-FOREX-ATLAS-ANIM.sh" | REF=$REF bash
#
set -euo pipefail

APP_DIR="${APP_DIR:-$HOME/torinvest-formation}"
REF="${REF:-main}"
RAW="https://raw.githubusercontent.com/torinvest/torinvest/${REF}"
TS="$(date +%s)"

echo "======== HOTFIX FOREX ATLAS ANIM ($REF) ========"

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
pull la-forge/js/forex-atlas-content.js "$APP_DIR/public/js/forex-atlas-content.js"
pull la-forge/js/forex-atlas-countries.js "$APP_DIR/public/js/forex-atlas-countries.js"
pull la-forge/css/forge-forex-atlas.css "$APP_DIR/public/css/forge-forex-atlas.css"

echo "Hard refresh Ctrl+Shift+R sur /forex-atlas.html"
echo "======== DONE ========"
