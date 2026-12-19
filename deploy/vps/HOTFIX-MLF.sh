#!/usr/bin/env bash
# Publie l’espace membre Macro Liquidity Framework.
# La page publique philosophie.html suit le déploiement du site, pas ce script.
#   REF=main curl -fsSL "https://raw.githubusercontent.com/torinvest/torinvest/${REF}/deploy/vps/HOTFIX-MLF.sh" | REF=$REF bash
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
mkdir -p "$APP_DIR/public/mlf" "$APP_DIR/public/js" "$APP_DIR/public/css" "$APP_DIR/server-patches"
pull() { curl -fsSL "${RAW}/${1}?${TS}" -o "$2"; echo "  OK $(basename "$2")"; }
echo "======== MLF ($REF) ========"
pull deploy/vps/app-shells/mlf/index.html "$APP_DIR/public/mlf/index.html"
pull deploy/vps/app-shells/dashboard.html "$APP_DIR/public/dashboard.html"
pull la-forge/js/mlf-content.js "$APP_DIR/public/js/mlf-content.js"
pull la-forge/js/forge-mlf.js "$APP_DIR/public/js/forge-mlf.js"
pull la-forge/js/forge-brand.js "$APP_DIR/public/js/forge-brand.js"
pull la-forge/css/forge-mlf.css "$APP_DIR/public/css/forge-mlf.css"
pull deploy/vps/formation-server/middleware-require-subscribed.js "$APP_DIR/server-patches/middleware-require-subscribed.js"
echo "Redémarrer ensuite : pm2 restart la-forge"
echo "======== DONE ========"
