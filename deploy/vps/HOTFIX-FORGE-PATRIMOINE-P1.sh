#!/usr/bin/env bash
# Phase 1 — La Forge du Patrimoine (catalogue Premium, pas de cours publiés).
#
#   REF=main
#   curl -fsSL "https://raw.githubusercontent.com/torinvest/torinvest/${REF}/deploy/vps/HOTFIX-FORGE-PATRIMOINE-P1.sh" | REF=$REF bash
#
set -euo pipefail

APP_DIR="${APP_DIR:-$HOME/torinvest-formation}"
REF="${REF:-main}"
RAW="https://raw.githubusercontent.com/torinvest/torinvest/${REF}"
TS="$(date +%s)"

echo "======== HOTFIX FORGE PATRIMOINE P1 ($REF) ========"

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

mkdir -p "$APP_DIR/public/forge-patrimoine" "$APP_DIR/public/js" "$APP_DIR/public/css" "$APP_DIR/public/img" "$APP_DIR/server-patches"

pull() {
  local src="$1" dest="$2"
  curl -fsSL "${RAW}/${src}?${TS}" -o "$dest"
  echo "  OK $(basename "$dest")"
}

pull deploy/vps/app-shells/forge-patrimoine/index.html "$APP_DIR/public/forge-patrimoine/index.html"
pull deploy/vps/app-shells/forge-patrimoine/matrice.html "$APP_DIR/public/forge-patrimoine/matrice.html"
pull deploy/vps/app-shells/forge-patrimoine/mentions.html "$APP_DIR/public/forge-patrimoine/mentions.html"
pull deploy/vps/app-shells/dashboard.html "$APP_DIR/public/dashboard.html"
pull la-forge/js/patrimoine-course-data.js "$APP_DIR/public/js/patrimoine-course-data.js"
pull la-forge/js/patrimoine-matrix.js "$APP_DIR/public/js/patrimoine-matrix.js"
pull la-forge/js/forge-patrimoine.js "$APP_DIR/public/js/forge-patrimoine.js"
pull la-forge/js/forge-brand.js "$APP_DIR/public/js/forge-brand.js"
pull la-forge/css/forge-patrimoine.css "$APP_DIR/public/css/forge-patrimoine.css"
pull la-forge/img/patrimoine-icon.svg "$APP_DIR/public/img/patrimoine-icon.svg"

if curl -fsSL "${RAW}/deploy/vps/formation-server/middleware-require-subscribed.js?${TS}" -o /tmp/mw-pat.js; then
  if grep -q '"/forge-patrimoine/"' /tmp/mw-pat.js; then
    cp /tmp/mw-pat.js "$APP_DIR/server-patches/middleware-require-subscribed.js"
    echo "  OK middleware — redémarrer pm2 pour le gate serveur"
  fi
fi

echo "pm2 restart la-forge"
echo "URL : https://app.torinvest-trading.com/forge-patrimoine/index.html"
echo "======== DONE ========"
