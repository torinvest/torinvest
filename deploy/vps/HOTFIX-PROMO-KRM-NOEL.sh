#!/usr/bin/env bash
# Cadeau de Noël KRM : dashboard et connexion formation.
# Le SHA doit être écrit en entier dans l'URL.
set -euo pipefail
SHA="${SHA:-main}"
APP_DIR="${1:-$HOME/torinvest-formation}"
RAW="https://raw.githubusercontent.com/torinvest/torinvest/${SHA}"
BUST="v=$(date +%s)"
fetch() { curl -fsSL -H "Cache-Control: no-cache" -H "Pragma: no-cache" "$1?${BUST}" -o "$2"; }
echo "==> Cadeau de Noël (SHA=$SHA) → $APP_DIR"
mkdir -p "$APP_DIR/public/img"
fetch "$RAW/deploy/vps/app-shells/dashboard.html" "$APP_DIR/public/dashboard.html"
fetch "$RAW/deploy/vps/app-shells/login.html" "$APP_DIR/public/login.html"
fetch "$RAW/la-forge/img/krm-coin-640.jpg" "$APP_DIR/public/img/krm-coin-640.jpg"
grep -q 'KRM offerts' "$APP_DIR/public/dashboard.html" && echo "OK dashboard"
grep -q '5&nbsp;000 KRM offerts' "$APP_DIR/public/login.html" && echo "OK connexion"
echo "Hard refresh : https://app.torinvest-trading.com/dashboard.html"
echo "Le site public se met à jour par Netlify après la fusion."
