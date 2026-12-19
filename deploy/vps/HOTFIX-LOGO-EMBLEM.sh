#!/usr/bin/env bash
# Place l’emblème carré TORINVEST sur le dashboard, la connexion et les hubs.
#   REF=main curl -fsSL "https://raw.githubusercontent.com/torinvest/torinvest/${REF}/deploy/vps/HOTFIX-LOGO-EMBLEM.sh" | REF=$REF bash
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
mkdir -p "$APP_DIR/public/img" "$APP_DIR/public/js" "$APP_DIR/public/css" "$APP_DIR/public/etudes" "$APP_DIR/public/forge-patrimoine"
pull() { curl -fsSL "${RAW}/${1}?${TS}" -o "$2"; echo "  OK $(basename "$2")"; }
echo "======== LOGO EMBLEM ($REF) ========"
pull la-forge/img/torinvest-emblem.png "$APP_DIR/public/img/torinvest-emblem.png"
pull la-forge/img/torinvest-emblem-64.png "$APP_DIR/public/img/torinvest-emblem-64.png"
pull la-forge/js/forge-brand.js "$APP_DIR/public/js/forge-brand.js"
pull la-forge/css/main.css "$APP_DIR/public/css/main.css"
pull deploy/vps/app-shells/dashboard.html "$APP_DIR/public/dashboard.html"
pull deploy/vps/app-shells/login.html "$APP_DIR/public/login.html"
pull deploy/vps/app-shells/etudes/index.html "$APP_DIR/public/etudes/index.html"
pull deploy/vps/app-shells/forge-patrimoine/index.html "$APP_DIR/public/forge-patrimoine/index.html"
mkdir -p "$APP_DIR/public/intelligence-economique"
pull deploy/vps/app-shells/intelligence-economique/index.html "$APP_DIR/public/intelligence-economique/index.html"
echo "======== DONE ========"
