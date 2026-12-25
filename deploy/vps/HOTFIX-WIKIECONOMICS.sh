#!/usr/bin/env bash
# WikiEconomics — encyclopédie, carte, administration.
# Le SHA doit être écrit en entier dans l'URL.
set -euo pipefail
SHA="${SHA:-main}"
APP_DIR="${1:-$HOME/torinvest-formation}"
RAW="https://raw.githubusercontent.com/torinvest/torinvest/${SHA}"
BUST="v=$(date +%s)"
fetch() { curl -fsSL -H "Cache-Control: no-cache" "$1?${BUST}" -o "$2"; }

echo "==> WikiEconomics (SHA=$SHA) → $APP_DIR"
mkdir -p "$APP_DIR/public/js" "$APP_DIR/public/css" "$APP_DIR/server-patches/wikieconomics"
for page in wikieconomics.html wikieconomics-map.html wikieconomics-admin.html dashboard.html desk.html; do
  fetch "$RAW/deploy/vps/app-shells/$page" "$APP_DIR/public/$page"
done
fetch "$RAW/la-forge/js/forge-wikieconomics.js" "$APP_DIR/public/js/forge-wikieconomics.js"
fetch "$RAW/la-forge/js/forge-brand.js" "$APP_DIR/public/js/forge-brand.js"
fetch "$RAW/la-forge/js/forge-dashboard.js" "$APP_DIR/public/js/forge-dashboard.js"
fetch "$RAW/la-forge/js/forge-desk.js" "$APP_DIR/public/js/forge-desk.js"
fetch "$RAW/la-forge/css/forge-wiki.css" "$APP_DIR/public/css/forge-wiki.css"
fetch "$RAW/deploy/vps/formation-server/routes-wikieconomics.js" "$APP_DIR/server-patches/routes-wikieconomics.js"
fetch "$RAW/deploy/vps/formation-server/middleware-require-subscribed.js" "$APP_DIR/server-patches/middleware-require-subscribed.js"
fetch "$RAW/deploy/vps/wire-formation-server-patches.js" "$APP_DIR/wire-formation-server-patches.js"
for f in categories.js search.js store.js seed.js seed-more.js; do
  fetch "$RAW/deploy/vps/formation-server/wikieconomics/$f" "$APP_DIR/server-patches/wikieconomics/$f"
done
node "$APP_DIR/wire-formation-server-patches.js" "$APP_DIR"
grep -q 'WikiEconomics' "$APP_DIR/public/js/forge-brand.js" && echo "OK nav"
grep -q 'createWikiRouter' "$APP_DIR/server.js" && echo "OK server.js" || { echo "FAIL montage WikiEconomics"; exit 1; }
test -f "$APP_DIR/public/wikieconomics.html" && echo "OK wikieconomics.html"
if command -v pm2 >/dev/null 2>&1; then
  pm2 restart la-forge --update-env || pm2 restart torinvest-formation --update-env || true
fi
echo "Ouvrir : https://app.torinvest-trading.com/wikieconomics.html"
