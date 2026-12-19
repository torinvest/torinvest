#!/usr/bin/env bash
# Ajoute les 240 h patrimoine au total affiché et au menu.
#   REF=main curl -fsSL "https://raw.githubusercontent.com/torinvest/torinvest/${REF}/deploy/vps/HOTFIX-HEURES-PATRIMOINE.sh" | REF=$REF bash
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
mkdir -p "$APP_DIR/public/js"
pull() { curl -fsSL "${RAW}/${1}?${TS}" -o "$2"; echo "  OK $(basename "$2")"; }
echo "======== HEURES PATRIMOINE ($REF) ========"
pull deploy/vps/app-shells/dashboard.html "$APP_DIR/public/dashboard.html"
pull la-forge/js/forge-brand.js "$APP_DIR/public/js/forge-brand.js"
pull la-forge/js/forge-ecosystem-hours.js "$APP_DIR/public/js/forge-ecosystem-hours.js"
echo "======== DONE ========"
