#!/usr/bin/env bash
# TORINVEST DESK V1 — cockpit, collecte, rapport 7h, archives, admin.
# Ne pas lancer en production sans accord explicite.
#
# Sur le VPS formation :
#   SHA=<branch|sha> bash <("${CURL[@]}" https://raw.githubusercontent.com/torinvest/torinvest/$SHA/deploy/vps/HOTFIX-DESK-V1.sh)
set -euo pipefail
SHA="${SHA:-main}"
APP_DIR="${1:-$HOME/torinvest-formation}"
RAW="https://raw.githubusercontent.com/torinvest/torinvest/${SHA}"
CURL=("${CURL[@]}" -H "Cache-Control: no-cache" -H "Pragma: no-cache")

echo "==> DESK V1 → $APP_DIR (SHA=$SHA)"
mkdir -p "$APP_DIR/public/js" "$APP_DIR/public/css" "$APP_DIR/server-patches/desk"

"${CURL[@]}" "$RAW/deploy/vps/app-shells/desk.html" -o "$APP_DIR/public/desk.html"
"${CURL[@]}" "$RAW/deploy/vps/app-shells/dashboard.html" -o "$APP_DIR/public/dashboard.html"
"${CURL[@]}" "$RAW/la-forge/js/forge-brand.js" -o "$APP_DIR/public/js/forge-brand.js"
"${CURL[@]}" "$RAW/la-forge/js/forge-desk.js" -o "$APP_DIR/public/js/forge-desk.js"
"${CURL[@]}" "$RAW/la-forge/css/forge-desk.css" -o "$APP_DIR/public/css/forge-desk.css"
"${CURL[@]}" "$RAW/deploy/vps/formation-server/routes-desk.js" -o "$APP_DIR/server-patches/routes-desk.js"
for f in config.js http.js store.js sessions.js connectors.js collect.js report.js ai.js scheduler.js; do
  "${CURL[@]}" "$RAW/deploy/vps/formation-server/desk/$f" -o "$APP_DIR/server-patches/desk/$f"
done
"${CURL[@]}" "$RAW/deploy/vps/wire-formation-server-patches.js" -o "$APP_DIR/wire-formation-server-patches.js"

node "$APP_DIR/wire-formation-server-patches.js" "$APP_DIR"

if command -v pm2 >/dev/null 2>&1; then
  pm2 restart la-forge --update-env || pm2 restart torinvest-formation --update-env || true
fi

grep -q 'TORINVEST DESK' "$APP_DIR/public/js/forge-brand.js" && echo "OK nav Desk"
grep -q 'createDeskRouter' "$APP_DIR/server.js" && echo "OK server.js Desk" || echo "WARN wire Desk — vérifier server.js"
test -f "$APP_DIR/public/desk.html" && echo "OK desk.html"
echo "Hard refresh : https://app.torinvest-trading.com/desk.html"
echo "IA : copie locale du secret Worker (lisible par la-forge, jamais affichée)"
SECRET_DIR="$APP_DIR/data/desk"
SECRET_FILE="$SECRET_DIR/worker-ai.secret"
mkdir -p "$SECRET_DIR"
CFG="/var/www/torinvest/api/config.local.php"
PHP_READ='$f=$argv[1]; if (!is_file($f)) { fwrite(STDERR, "absent\n"); exit(2);} $c=require $f; $s=trim((string)($c["ai_chat_secret"] ?? "")); if ($s==="") $s=trim((string)($c["ai_decision_secret"] ?? "")); if ($s==="") { fwrite(STDERR, "vide\n"); exit(3);} echo $s;'
if sudo -n php -r "$PHP_READ" "$CFG" > "$SECRET_FILE" 2>/tmp/desk-secret.err; then
  chmod 600 "$SECRET_FILE"
  chown "$(id -un):$(id -gn)" "$SECRET_FILE" 2>/dev/null || true
  echo "OK ai_chat_secret copié pour le Desk (non affiché)"
elif php -r "$PHP_READ" "$CFG" > "$SECRET_FILE" 2>/tmp/desk-secret.err; then
  chmod 600 "$SECRET_FILE"
  echo "OK ai_chat_secret copié pour le Desk (non affiché)"
else
  rm -f "$SECRET_FILE"
  echo "WARN secret IA illisible — la-forge tourne sans droit sur config.local.php"
  echo "  détail : $(tr '\n' ' ' < /tmp/desk-secret.err 2>/dev/null)"
fi
rm -f /tmp/desk-secret.err
if command -v pm2 >/dev/null 2>&1; then
  pm2 restart la-forge --update-env || true
fi

