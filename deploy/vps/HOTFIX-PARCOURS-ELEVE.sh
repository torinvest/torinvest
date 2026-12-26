#!/usr/bin/env bash
# Premiers pas + connexion formation : suite claire après paiement.
# Le SHA doit être écrit en entier dans l'URL.
set -euo pipefail
SHA="${SHA:-main}"
APP_DIR="${1:-$HOME/torinvest-formation}"
RAW="https://raw.githubusercontent.com/torinvest/torinvest/${SHA}"
BUST="v=$(date +%s)"
fetch() { curl -fsSL -H "Cache-Control: no-cache" -H "Pragma: no-cache" "$1?${BUST}" -o "$2"; }
echo "==> Parcours élève (SHA=$SHA) → $APP_DIR"
mkdir -p "$APP_DIR/public/js"
fetch "$RAW/deploy/vps/app-shells/login.html" "$APP_DIR/public/login.html"
fetch "$RAW/deploy/vps/app-shells/start.html" "$APP_DIR/public/start.html"
fetch "$RAW/la-forge/js/forge-brand.js" "$APP_DIR/public/js/forge-brand.js"
grep -q 'Premiers pas' "$APP_DIR/public/login.html" && echo "OK connexion"
grep -q 'Aujourd’hui, fais seulement ça' "$APP_DIR/public/start.html" && echo "OK premiers pas"
echo "Hard refresh : https://app.torinvest-trading.com/start.html"
echo "Le site public se met à jour par Netlify après la fusion."
