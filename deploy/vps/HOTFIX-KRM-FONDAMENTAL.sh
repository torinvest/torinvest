#!/usr/bin/env bash
# Fondamental à 25 000 KRM + textes membre.
# Le site public (menu, TorPass, Crypto) part avec le déploiement Netlify de main.
#   REF=main curl -fsSL "https://raw.githubusercontent.com/torinvest/torinvest/${REF}/deploy/vps/HOTFIX-KRM-FONDAMENTAL.sh" | REF=$REF bash
set -euo pipefail
REF="${REF:-main}"
RAW="https://raw.githubusercontent.com/torinvest/torinvest/${REF}"
API_DIR="${API_DIR:-/var/www/torinvest/api}"
APP_DIR="${APP_DIR:-$HOME/torinvest-formation}"
TS="$(date +%s)"

pull_api() {
  local f="$1"
  curl -fsSL "${RAW}/api/${f}?${TS}" -o "/tmp/${f}"
  sudo mv "/tmp/${f}" "${API_DIR}/${f}"
  sudo chown www-data:www-data "${API_DIR}/${f}"
  echo "  OK api/${f}"
}

echo "======== API radar (${REF}) ========"
pull_api fondamental-access.php
pull_api fondamental-access-lib.php
pull_api fondamental-serve.php
pull_api torinvest-offers-lib.php
pull_api discord-torpass-lib.php
php -l "${API_DIR}/fondamental-access-lib.php"
php -l "${API_DIR}/fondamental-serve.php"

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

pull_app() {
  curl -fsSL "${RAW}/${1}?${TS}" -o "$2"
  echo "  OK $(basename "$2")"
}

if [[ -d "$APP_DIR/public" ]]; then
  echo "======== App membre ========"
  mkdir -p "$APP_DIR/public/js"
  pull_app deploy/vps/app-shells/login.html "$APP_DIR/public/login.html"
  pull_app deploy/vps/app-shells/dashboard.html "$APP_DIR/public/dashboard.html"
  pull_app deploy/vps/app-shells/fondamental.html "$APP_DIR/public/fondamental.html"
  pull_app la-forge/js/forge-fondamental.js "$APP_DIR/public/js/forge-fondamental.js"
  pull_app la-forge/js/forge-ecosystem-guide.js "$APP_DIR/public/js/forge-ecosystem-guide.js"
  pull_app la-forge/dashboard.html "$APP_DIR/public/la-forge/dashboard.html" || true
fi

echo "Seuil Fondamental : 25 000 KRM (un ancien réglage à 250 est ignoré)."
echo "======== DONE ========"
