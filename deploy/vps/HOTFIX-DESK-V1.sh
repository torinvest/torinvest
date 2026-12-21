#!/usr/bin/env bash
# TORINVEST DESK V1 — cockpit, collecte, rapport 7h, archives, admin.
# Ne pas lancer en production sans accord explicite.
#
# Sur le VPS formation :
#   SHA=<branch|sha> bash <(curl -fsSL https://raw.githubusercontent.com/torinvest/torinvest/$SHA/deploy/vps/HOTFIX-DESK-V1.sh)
set -euo pipefail
SHA="${SHA:-main}"
APP_DIR="${1:-$HOME/torinvest-formation}"
RAW="https://raw.githubusercontent.com/torinvest/torinvest/${SHA}"

echo "==> DESK V1 → $APP_DIR (SHA=$SHA)"
mkdir -p "$APP_DIR/public/js" "$APP_DIR/public/css" "$APP_DIR/server-patches/desk"

curl -fsSL "$RAW/deploy/vps/app-shells/desk.html" -o "$APP_DIR/public/desk.html"
curl -fsSL "$RAW/deploy/vps/app-shells/dashboard.html" -o "$APP_DIR/public/dashboard.html"
curl -fsSL "$RAW/la-forge/js/forge-brand.js" -o "$APP_DIR/public/js/forge-brand.js"
curl -fsSL "$RAW/la-forge/js/forge-desk.js" -o "$APP_DIR/public/js/forge-desk.js"
curl -fsSL "$RAW/la-forge/css/forge-desk.css" -o "$APP_DIR/public/css/forge-desk.css"
curl -fsSL "$RAW/deploy/vps/formation-server/routes-desk.js" -o "$APP_DIR/server-patches/routes-desk.js"
for f in config.js http.js store.js sessions.js connectors.js collect.js report.js ai.js scheduler.js; do
  curl -fsSL "$RAW/deploy/vps/formation-server/desk/$f" -o "$APP_DIR/server-patches/desk/$f"
done
curl -fsSL "$RAW/deploy/vps/wire-formation-server-patches.js" -o "$APP_DIR/wire-formation-server-patches.js"

node "$APP_DIR/wire-formation-server-patches.js" "$APP_DIR"

if command -v pm2 >/dev/null 2>&1; then
  pm2 restart la-forge --update-env || pm2 restart torinvest-formation --update-env || true
fi

grep -q 'TORINVEST DESK' "$APP_DIR/public/js/forge-brand.js" && echo "OK nav Desk"
grep -q 'createDeskRouter' "$APP_DIR/server.js" && echo "OK server.js Desk" || echo "WARN wire Desk — vérifier server.js"
test -f "$APP_DIR/public/desk.html" && echo "OK desk.html"
echo "Hard refresh : https://app.torinvest-trading.com/desk.html"
echo "IA : le Desk lit ai_chat_secret dans /var/www/torinvest/api/config.local.php si présent"
php -r '$f="/var/www/torinvest/api/config.local.php"; if (!is_file($f)) { echo "WARN config.local.php absent\n"; exit(0);} $c=require $f; echo !empty($c["ai_chat_secret"]) ? "OK ai_chat_secret présent (non affiché)\n" : "WARN ai_chat_secret vide\n";' 2>/dev/null || true

