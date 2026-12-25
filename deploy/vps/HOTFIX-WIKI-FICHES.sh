#!/usr/bin/env bash
# WikiEconomics — fiches plus lisibles.
# Le SHA doit être écrit en entier dans l'URL.
set -euo pipefail
SHA="${SHA:-main}"
APP_DIR="${1:-$HOME/torinvest-formation}"
RAW="https://raw.githubusercontent.com/torinvest/torinvest/${SHA}"
BUST="v=$(date +%s)"
fetch() { curl -fsSL -H "Cache-Control: no-cache" "$1?${BUST}" -o "$2"; }
echo "==> Wiki fiches (SHA=$SHA)"
mkdir -p "$APP_DIR/public/js" "$APP_DIR/public/css"
fetch "$RAW/deploy/vps/app-shells/wikieconomics.html" "$APP_DIR/public/wikieconomics.html"
fetch "$RAW/deploy/vps/app-shells/wikieconomics-map.html" "$APP_DIR/public/wikieconomics-map.html"
fetch "$RAW/deploy/vps/app-shells/wikieconomics-admin.html" "$APP_DIR/public/wikieconomics-admin.html"
fetch "$RAW/la-forge/js/forge-wikieconomics.js" "$APP_DIR/public/js/forge-wikieconomics.js"
fetch "$RAW/la-forge/css/forge-wiki.css" "$APP_DIR/public/css/forge-wiki.css"
grep -q 'wiki-fiche-grid' "$APP_DIR/public/css/forge-wiki.css" && echo "OK style fiche"
grep -q 'Chaîne de causalité' "$APP_DIR/public/js/forge-wikieconomics.js" && echo "OK fiche"
echo "Hard refresh : https://app.torinvest-trading.com/wikieconomics.html"
