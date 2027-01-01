#!/usr/bin/env bash
# Retirer le bandeau Noël formation et aligner les libellés d’accès.
# Le SHA doit être écrit en entier dans l'URL.
set -euo pipefail
SHA="${SHA:-main}"
APP_DIR="${1:-$HOME/torinvest-formation}"
RAW="https://raw.githubusercontent.com/torinvest/torinvest/${SHA}"
BUST="v=$(date +%s)"
fetch() { curl -fsSL -H "Cache-Control: no-cache" -H "Pragma: no-cache" "$1?${BUST}" -o "$2"; }
echo "==> Promo janvier (SHA=$SHA) → $APP_DIR"
fetch "$RAW/deploy/vps/app-shells/dashboard.html" "$APP_DIR/public/dashboard.html"
fetch "$RAW/deploy/vps/app-shells/login.html" "$APP_DIR/public/login.html"
fetch "$RAW/deploy/vps/app-shells/fondamental.html" "$APP_DIR/public/fondamental.html"
fetch "$RAW/deploy/vps/app-shells/atlas.html" "$APP_DIR/public/atlas.html"
grep -q 'Cadeau de Noël' "$APP_DIR/public/dashboard.html" && { echo "dashboard encore Noël"; exit 1; }
grep -q 'Cadeau de Noël' "$APP_DIR/public/login.html" && { echo "login encore Noël"; exit 1; }
echo "OK dashboard"
echo "OK connexion"
echo "Hard refresh : https://app.torinvest-trading.com/dashboard.html"
