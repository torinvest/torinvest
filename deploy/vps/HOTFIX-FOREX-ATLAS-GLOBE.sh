#!/usr/bin/env bash
# Hotfix : globe 3D Atlas Forex (CSP bloquait unpkg → vendor local).
#
#   REF=cursor/forex-atlas-globe-csp-691a
#   curl -fsSL "https://raw.githubusercontent.com/torinvest/torinvest/${REF}/deploy/vps/HOTFIX-FOREX-ATLAS-GLOBE.sh" | REF=$REF bash
#
set -euo pipefail

APP_DIR="${APP_DIR:-$HOME/torinvest-formation}"
REF="${REF:-main}"
RAW="https://raw.githubusercontent.com/torinvest/torinvest/${REF}"
TS="$(date +%s)"

echo "======== HOTFIX FOREX ATLAS GLOBE ($REF) ========"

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

mkdir -p "$APP_DIR/public/js/vendor" "$APP_DIR/public/img/globe" "$APP_DIR/public/css"

pull() {
  local src="$1" dest="$2"
  curl -fsSL "${RAW}/${src}?${TS}" -o "$dest"
  echo "  OK $(basename "$dest") ($(wc -c < "$dest") bytes)"
}

pull deploy/vps/app-shells/forex-atlas.html "$APP_DIR/public/forex-atlas.html"
pull la-forge/js/forge-forex-atlas.js "$APP_DIR/public/js/forge-forex-atlas.js"
pull la-forge/js/forex-atlas-content.js "$APP_DIR/public/js/forex-atlas-content.js"
pull la-forge/js/forex-atlas-countries.js "$APP_DIR/public/js/forex-atlas-countries.js"
pull la-forge/css/forge-forex-atlas.css "$APP_DIR/public/css/forge-forex-atlas.css"
pull la-forge/js/vendor/globe.gl.min.js "$APP_DIR/public/js/vendor/globe.gl.min.js"
pull la-forge/img/globe/earth-blue-marble.jpg "$APP_DIR/public/img/globe/earth-blue-marble.jpg"
pull la-forge/img/globe/earth-topology.png "$APP_DIR/public/img/globe/earth-topology.png"
pull la-forge/img/globe/night-sky.png "$APP_DIR/public/img/globe/night-sky.png"

echo ""
echo "Vérif :"
curl -sS -o /dev/null -w "forex-atlas.html %{http_code}\n" "http://127.0.0.1:3001/forex-atlas.html" || true
curl -sS -o /dev/null -w "globe.gl.min.js %{http_code}\n" "http://127.0.0.1:3001/js/vendor/globe.gl.min.js" || true
curl -sS -o /dev/null -w "earth-blue-marble.jpg %{http_code}\n" "http://127.0.0.1:3001/img/globe/earth-blue-marble.jpg" || true

# Sanity: shell must not reference unpkg for scripts
if grep -q 'unpkg.com/globe\|unpkg.com/three' "$APP_DIR/public/forex-atlas.html"; then
  echo "FAIL: shell still loads unpkg scripts"
  exit 1
fi
grep -q '/js/vendor/globe.gl.min.js' "$APP_DIR/public/forex-atlas.html" || {
  echo "FAIL: shell missing vendor globe"
  exit 1
}

echo "Hard refresh (Ctrl+Shift+R) sur /forex-atlas.html"
echo "======== DONE ========"
