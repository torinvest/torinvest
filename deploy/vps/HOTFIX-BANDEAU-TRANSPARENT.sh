#!/usr/bin/env bash
# Bandeau membre transparent + logo carré transparent.
# Le site public part avec le déploiement Netlify de main.
#   REF=main curl -fsSL "https://raw.githubusercontent.com/torinvest/torinvest/${REF}/deploy/vps/HOTFIX-BANDEAU-TRANSPARENT.sh" | REF=$REF bash
set -euo pipefail
REF="${REF:-main}"
RAW="https://raw.githubusercontent.com/torinvest/torinvest/${REF}"
APP_DIR="${APP_DIR:-$HOME/torinvest-formation}"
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
mkdir -p "$APP_DIR/public/img" "$APP_DIR/public/js" "$APP_DIR/public/css"
curl -fsSL "${RAW}/la-forge/img/torinvest-emblem.png?${TS}" -o "$APP_DIR/public/img/torinvest-emblem.png"
curl -fsSL "${RAW}/la-forge/js/forge-brand.js?${TS}" -o "$APP_DIR/public/js/forge-brand.js"
curl -fsSL "${RAW}/la-forge/css/main.css?${TS}" -o "$APP_DIR/public/css/main.css"
echo "OK bandeau transparent"
echo "Puis Ctrl+Shift+R sur le site et sur l’app."
