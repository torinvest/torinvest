#!/usr/bin/env bash
# Déploie logo lockup + menu/onglets redesign (home Netlify séparé).
# Sur le VPS :
#   curl -fsSL https://raw.githubusercontent.com/torinvest/torinvest/main/deploy/vps/DEPLOY-DASHBOARD-MENU-REDESIGN.sh | bash
set -euo pipefail
APP_DIR="${APP_DIR:-$HOME/torinvest-formation}"
REF="${TORINVEST_DEPLOY_REF:-main}"
RAW="https://raw.githubusercontent.com/torinvest/torinvest/${REF}"

echo "======== DASHBOARD MENU REDESIGN ($REF) ========"
mkdir -p "$APP_DIR/public/js" "$APP_DIR/public/css" "$APP_DIR/public/img"

curl -fsSL "$RAW/deploy/vps/app-shells/dashboard.html" -o "$APP_DIR/public/dashboard.html"
curl -fsSL "$RAW/la-forge/js/forge-brand.js" -o "$APP_DIR/public/js/forge-brand.js"
curl -fsSL "$RAW/la-forge/css/main.css" -o "$APP_DIR/public/css/main.css"
curl -fsSL "$RAW/la-forge/img/torinvest-logo-full.png" -o "$APP_DIR/public/img/torinvest-logo-full.png"
cp "$APP_DIR/public/img/torinvest-logo-full.png" "$APP_DIR/public/img/forge-logo.png" 2>/dev/null || true

echo "→ Ctrl+Shift+R https://app.torinvest-trading.com/dashboard.html"
echo "  (header groupé Parcours/Desk/Outils + rubriques dashboard ouvertes)"
echo "======== DONE ========"
