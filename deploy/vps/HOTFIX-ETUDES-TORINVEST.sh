#!/usr/bin/env bash
# Publie la rubrique Les Études Torinvest (bibliothèque + étude Meadows).
# Ne lance pas ce script depuis l’agent : le déploiement VPS reste manuel.
#   REF=main curl -fsSL "https://raw.githubusercontent.com/torinvest/torinvest/${REF}/deploy/vps/HOTFIX-ETUDES-TORINVEST.sh" | REF=$REF bash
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
mkdir -p "$APP_DIR/public/etudes" "$APP_DIR/public/js" "$APP_DIR/public/css" "$APP_DIR/public/img/etudes/meadows" "$APP_DIR/server-patches"
pull() { curl -fsSL "${RAW}/${1}?${TS}" -o "$2"; echo "  OK $(basename "$2")"; }
echo "======== ETUDES TORINVEST ($REF) ========"
pull deploy/vps/app-shells/etudes/index.html "$APP_DIR/public/etudes/index.html"
pull deploy/vps/app-shells/etudes/etude.html "$APP_DIR/public/etudes/etude.html"
pull deploy/vps/app-shells/dashboard.html "$APP_DIR/public/dashboard.html"
pull la-forge/js/etudes-data.js "$APP_DIR/public/js/etudes-data.js"
pull la-forge/js/forge-etudes.js "$APP_DIR/public/js/forge-etudes.js"
pull la-forge/js/forge-brand.js "$APP_DIR/public/js/forge-brand.js"
pull la-forge/css/forge-etudes.css "$APP_DIR/public/css/forge-etudes.css"
for f in 01-les-limites-a-la-croissance.png 02-origines-du-rapport.png 03-comprendre-world3.png 04-boucles-de-retroaction.png 05-trois-experiences-world3.png 06-verifications-et-critiques.png; do
  pull "la-forge/img/etudes/meadows/${f}" "$APP_DIR/public/img/etudes/meadows/${f}"
done
pull deploy/vps/formation-server/middleware-require-subscribed.js "$APP_DIR/server-patches/middleware-require-subscribed.js"
echo "Redémarrer ensuite : pm2 restart la-forge"
echo "======== DONE ========"
