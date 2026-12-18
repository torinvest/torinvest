#!/usr/bin/env bash
# Déploie Atlas Forex (globe 3D + panneau économies) sur le VPS formation.
#
#   REF=cursor/forex-atlas-foundation-691a
#   curl -fsSL "https://raw.githubusercontent.com/torinvest/torinvest/${REF}/deploy/vps/DEPLOY-FOREX-ATLAS.sh" | REF=$REF bash
#
set -euo pipefail

APP_DIR="${APP_DIR:-$HOME/torinvest-formation}"
REF="${REF:-main}"
RAW="https://raw.githubusercontent.com/torinvest/torinvest/${REF}"
TS="$(date +%s)"

echo "======== DEPLOY ATLAS FOREX ($REF) ========"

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

echo "APP=$APP_DIR"
mkdir -p "$APP_DIR/public/js/vendor" "$APP_DIR/public/css" "$APP_DIR/public/img/globe" "$APP_DIR/public/course" "$APP_DIR/server-patches"

pull() {
  local src="$1" dest="$2"
  curl -fsSL "${RAW}/${src}?${TS}" -o "$dest"
  echo "  OK $(basename "$dest")"
}

echo "==> Shells & assets"
pull deploy/vps/app-shells/forex-atlas.html "$APP_DIR/public/forex-atlas.html"
pull deploy/vps/app-shells/dashboard.html "$APP_DIR/public/dashboard.html"
pull deploy/vps/app-shells/course/index.html "$APP_DIR/public/course/index.html"
pull la-forge/js/forex-atlas-countries.js "$APP_DIR/public/js/forex-atlas-countries.js"
pull la-forge/js/forex-atlas-content.js "$APP_DIR/public/js/forex-atlas-content.js"
pull la-forge/js/forge-forex-atlas.js "$APP_DIR/public/js/forge-forex-atlas.js"
pull la-forge/js/forge-brand.js "$APP_DIR/public/js/forge-brand.js"
pull la-forge/js/vendor/globe.gl.min.js "$APP_DIR/public/js/vendor/globe.gl.min.js"
pull la-forge/css/forge-forex-atlas.css "$APP_DIR/public/css/forge-forex-atlas.css"
pull la-forge/img/forex-atlas-icon.svg "$APP_DIR/public/img/forex-atlas-icon.svg"
mkdir -p "$APP_DIR/public/img/globe"
pull la-forge/img/globe/earth-blue-marble.jpg "$APP_DIR/public/img/globe/earth-blue-marble.jpg"
pull la-forge/img/globe/earth-topology.png "$APP_DIR/public/img/globe/earth-topology.png"
pull la-forge/img/globe/night-sky.png "$APP_DIR/public/img/globe/night-sky.png"

echo "==> Middleware Premium"
if curl -fsSL "${RAW}/deploy/vps/formation-server/middleware-require-subscribed.js?${TS}" \
  -o /tmp/mw-fxa.js; then
  if grep -q '"/forex-atlas.html"' /tmp/mw-fxa.js; then
    cp /tmp/mw-fxa.js "$APP_DIR/server-patches/middleware-require-subscribed.js"
    echo "  OK middleware-require-subscribed.js"
  else
    echo "  WARN middleware sans forex-atlas — skip"
  fi
fi

echo ""
echo "Vérif locale :"
curl -sS -o /dev/null -w "forex-atlas.html %{http_code}\n" "http://127.0.0.1:3001/forex-atlas.html" || true
curl -sS -o /dev/null -w "forge-forex-atlas.js %{http_code}\n" "http://127.0.0.1:3001/js/forge-forex-atlas.js" || true

echo ""
echo "Public : https://app.torinvest-trading.com/forex-atlas.html"
echo "Redémarre si middleware a changé : pm2 restart la-forge"
echo "======== DONE ========"
