#!/usr/bin/env bash
# Logo horizontal transparent dans le bandeau membre.
# Le site public part avec le déploiement Netlify de main.
#   REF=main curl -fsSL "https://raw.githubusercontent.com/torinvest/torinvest/${REF}/deploy/vps/HOTFIX-LOGO-TRANSPARENT.sh" | REF=$REF bash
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
mkdir -p "$APP_DIR/public/img" "$APP_DIR/public/js"
curl -fsSL "${RAW}/la-forge/img/torinvest-logo-full.png?${TS}" -o "$APP_DIR/public/img/torinvest-logo-full.png"
cp "$APP_DIR/public/img/torinvest-logo-full.png" "$APP_DIR/public/img/forge-logo.png"
curl -fsSL "${RAW}/la-forge/js/forge-brand.js?${TS}" -o "$APP_DIR/public/js/forge-brand.js"
echo "OK logo transparent"
echo "Puis Ctrl+Shift+R sur le site et sur l’app."
