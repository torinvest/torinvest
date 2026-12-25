#!/usr/bin/env bash
# Page Aujourd’hui, calendrier économique, journal après live, revue, fiche coaching.
# Sur le VPS formation, après fusion, avec le SHA du commit :
#   SHA=<commit> bash <(curl -fsSL "https://raw.githubusercontent.com/torinvest/torinvest/$SHA/deploy/vps/HOTFIX-AUJOURDHUI.sh?v=$(date +%s)")
set -euo pipefail
SHA="${SHA:-main}"
APP_DIR="${1:-$HOME/torinvest-formation}"
RAW="https://raw.githubusercontent.com/torinvest/torinvest/${SHA}"
BUST="v=$(date +%s)"

fetch() {
  curl -fsSL -H "Cache-Control: no-cache" -H "Pragma: no-cache" "$1?${BUST}" -o "$2"
}

echo "==> Aujourd’hui → $APP_DIR (SHA=$SHA)"
mkdir -p "$APP_DIR/public/js" "$APP_DIR/public/css" "$APP_DIR/server-patches/desk"

fetch "$RAW/deploy/vps/app-shells/today.html" "$APP_DIR/public/today.html"
fetch "$RAW/deploy/vps/app-shells/coaching-prep.html" "$APP_DIR/public/coaching-prep.html"
fetch "$RAW/deploy/vps/app-shells/dashboard.html" "$APP_DIR/public/dashboard.html"
fetch "$RAW/deploy/vps/app-shells/calendar.html" "$APP_DIR/public/calendar.html"
fetch "$RAW/deploy/vps/app-shells/calendar-day.html" "$APP_DIR/public/calendar-day.html"
fetch "$RAW/deploy/vps/app-shells/journal.html" "$APP_DIR/public/journal.html"
fetch "$RAW/deploy/vps/app-shells/live-exercises.html" "$APP_DIR/public/live-exercises.html"
fetch "$RAW/la-forge/js/forge-brand.js" "$APP_DIR/public/js/forge-brand.js"
fetch "$RAW/la-forge/js/forge-today.js" "$APP_DIR/public/js/forge-today.js"
fetch "$RAW/la-forge/js/forge-journal-native.js" "$APP_DIR/public/js/forge-journal-native.js"
fetch "$RAW/la-forge/js/forge-live-exercises.js" "$APP_DIR/public/js/forge-live-exercises.js"
fetch "$RAW/la-forge/js/forge-collective-lives.js" "$APP_DIR/public/js/forge-collective-lives.js"
fetch "$RAW/la-forge/js/forge-coaching-lives.js" "$APP_DIR/public/js/forge-coaching-lives.js"
fetch "$RAW/la-forge/css/forge-today.css" "$APP_DIR/public/css/forge-today.css"
fetch "$RAW/deploy/vps/formation-server/routes-desk.js" "$APP_DIR/server-patches/routes-desk.js"
fetch "$RAW/deploy/vps/formation-server/member-day-lib.js" "$APP_DIR/server-patches/member-day-lib.js"
fetch "$RAW/deploy/vps/formation-server/course-module-order.json" "$APP_DIR/server-patches/course-module-order.json"
fetch "$RAW/deploy/vps/formation-server/middleware-require-subscribed.js" "$APP_DIR/server-patches/middleware-require-subscribed.js"
fetch "$RAW/deploy/vps/formation-server/routes-live-exercises.js" "$APP_DIR/server-patches/routes-live-exercises.js"
fetch "$RAW/deploy/vps/formation-server/routes-collective-lives.js" "$APP_DIR/server-patches/routes-collective-lives.js"
for f in collect.js report.js economic-calendar.js; do
  fetch "$RAW/deploy/vps/formation-server/desk/$f" "$APP_DIR/server-patches/desk/$f"
done

grep -q 'today.html' "$APP_DIR/public/js/forge-brand.js" && echo "OK nav Aujourd’hui"
grep -q 'economic-calendar' "$APP_DIR/server-patches/desk/collect.js" && echo "OK collecte calendrier"
grep -q '/api/desk/today' "$APP_DIR/server-patches/routes-desk.js" && echo "OK API journée"
grep -q 'applyLivePrefill' "$APP_DIR/public/js/forge-journal-native.js" && echo "OK journal live"
grep -q '"/today.html"' "$APP_DIR/server-patches/middleware-require-subscribed.js" && echo "OK paywall today"
test -f "$APP_DIR/public/today.html" && echo "OK today.html"

node --check "$APP_DIR/server-patches/routes-desk.js"
node --check "$APP_DIR/server-patches/member-day-lib.js"
node --check "$APP_DIR/server-patches/desk/economic-calendar.js"
node --check "$APP_DIR/server-patches/desk/collect.js"
node --check "$APP_DIR/server-patches/desk/report.js"

if command -v pm2 >/dev/null 2>&1; then
  pm2 restart la-forge --update-env || pm2 restart torinvest-formation --update-env || true
fi

echo "Hard refresh : https://app.torinvest-trading.com/today.html"
echo "Le rapport Discord déjà posté aujourd’hui ne se réécrit pas tout seul."
