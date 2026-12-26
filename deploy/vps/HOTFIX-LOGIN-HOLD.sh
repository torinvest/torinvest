#!/usr/bin/env bash
# Connexion formation : rester sur le formulaire tant que l'élève n'a pas cliqué.
# Le SHA doit être écrit en entier dans l'URL.
set -euo pipefail
SHA="${SHA:-main}"
APP_DIR="${1:-$HOME/torinvest-formation}"
RAW="https://raw.githubusercontent.com/torinvest/torinvest/${SHA}"
BUST="v=$(date +%s)"
fetch() { curl -fsSL -H "Cache-Control: no-cache" -H "Pragma: no-cache" "$1?${BUST}" -o "$2"; }
echo "==> Login hold (SHA=$SHA) → $APP_DIR"
mkdir -p "$APP_DIR/public/js"
fetch "$RAW/deploy/vps/app-shells/login.html" "$APP_DIR/public/login.html"
fetch "$RAW/la-forge/js/auth.js" "$APP_DIR/public/js/auth.js"
grep -q 'auth.js?v=loginhold1' "$APP_DIR/public/login.html" && echo "OK login html"
grep -q 'Clique sur Continuer' "$APP_DIR/public/js/auth.js" && echo "OK auth.js"
echo "Hard refresh : https://app.torinvest-trading.com/login.html?next=/start.html"
