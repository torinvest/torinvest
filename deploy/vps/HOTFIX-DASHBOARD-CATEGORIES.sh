#!/usr/bin/env bash
# Dashboard : catégories + bandeau de séance.
# Sur le VPS, après fusion, avec le SHA du commit écrit en entier :
#   curl -fsSL "https://raw.githubusercontent.com/torinvest/torinvest/<sha>/deploy/vps/HOTFIX-DASHBOARD-CATEGORIES.sh" -o /tmp/HOTFIX-DASHBOARD-CATEGORIES.sh && SHA=<sha> bash /tmp/HOTFIX-DASHBOARD-CATEGORIES.sh
set -euo pipefail
SHA="${SHA:-main}"
APP_DIR="${1:-$HOME/torinvest-formation}"
RAW="https://raw.githubusercontent.com/torinvest/torinvest/${SHA}"
BUST="v=$(date +%s)"

fetch() {
  curl -fsSL -H "Cache-Control: no-cache" -H "Pragma: no-cache" "$1?${BUST}" -o "$2"
}

echo "==> Dashboard catégories (SHA=$SHA) → $APP_DIR"
mkdir -p "$APP_DIR/public/js" "$APP_DIR/public/css" "$APP_DIR/server-patches"
fetch "$RAW/deploy/vps/app-shells/dashboard.html" "$APP_DIR/public/dashboard.html"
fetch "$RAW/la-forge/js/forge-dashboard.js" "$APP_DIR/public/js/forge-dashboard.js"
fetch "$RAW/la-forge/css/forge-dashboard.css" "$APP_DIR/public/css/forge-dashboard.css"
fetch "$RAW/deploy/vps/formation-server/middleware-require-subscribed.js" "$APP_DIR/server-patches/middleware-require-subscribed.js"

grep -q 'dash-cats' "$APP_DIR/public/dashboard.html" && echo "OK dashboard catégories"
grep -q 'organize' "$APP_DIR/public/js/forge-dashboard.js" && echo "OK forge-dashboard.js"
grep -q 'dash-tape' "$APP_DIR/public/css/forge-dashboard.css" && echo "OK forge-dashboard.css"
grep -q 'forge-dashboard.js' "$APP_DIR/server-patches/middleware-require-subscribed.js" && echo "OK paywall script"
node --check "$APP_DIR/public/js/forge-dashboard.js"

if command -v pm2 >/dev/null 2>&1; then
  pm2 restart la-forge --update-env || pm2 restart torinvest-formation --update-env || true
fi
echo "Hard refresh : https://app.torinvest-trading.com/dashboard.html"
