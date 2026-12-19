#!/usr/bin/env bash
# Ouvre le module 1 de La Forge du Patrimoine.
#   REF=main curl -fsSL "https://raw.githubusercontent.com/torinvest/torinvest/${REF}/deploy/vps/HOTFIX-FORGE-PATRIMOINE-M01.sh" | REF=$REF bash
set -euo pipefail
APP_DIR="${APP_DIR:-$HOME/torinvest-formation}"
REF="${REF:-main}"
RAW="https://raw.githubusercontent.com/torinvest/torinvest/${REF}"
TS="$(date +%s)"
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
mkdir -p "$APP_DIR/public/forge-patrimoine" "$APP_DIR/public/js" "$APP_DIR/public/css" "$APP_DIR/server-patches"
pull() { curl -fsSL "${RAW}/${1}?${TS}" -o "$2"; echo "  OK $(basename "$2")"; }
echo "======== PATRIMOINE MODULE 1 ($REF) ========"
pull deploy/vps/app-shells/forge-patrimoine/index.html "$APP_DIR/public/forge-patrimoine/index.html"
pull deploy/vps/app-shells/forge-patrimoine/module.html "$APP_DIR/public/forge-patrimoine/module.html"
pull deploy/vps/app-shells/dashboard.html "$APP_DIR/public/dashboard.html"
pull la-forge/js/patrimoine-course-data.js "$APP_DIR/public/js/patrimoine-course-data.js"
pull la-forge/js/patrimoine-lessons-m01.js "$APP_DIR/public/js/patrimoine-lessons-m01.js"
pull la-forge/js/forge-patrimoine.js "$APP_DIR/public/js/forge-patrimoine.js"
pull la-forge/js/forge-patrimoine-lesson.js "$APP_DIR/public/js/forge-patrimoine-lesson.js"
pull la-forge/css/forge-patrimoine.css "$APP_DIR/public/css/forge-patrimoine.css"
pull deploy/vps/formation-server/middleware-require-subscribed.js "$APP_DIR/server-patches/middleware-require-subscribed.js"
pull deploy/vps/formation-server/routes-progress.js "$APP_DIR/server-patches/routes-progress.js"
pull deploy/vps/formation-server/patrimoine-module-order.json "$APP_DIR/server-patches/patrimoine-module-order.json"
echo "pm2 restart la-forge"
echo "https://app.torinvest-trading.com/forge-patrimoine/module.html?id=pat-m01"
echo "======== DONE ========"
