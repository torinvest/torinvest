#!/usr/bin/env bash
# Déploie logo lockup + menu/onglets redesign.
# Sur le VPS (recommandé — vérifie les fichiers) :
#   curl -fsSL https://raw.githubusercontent.com/torinvest/torinvest/main/deploy/vps/HOTFIX-DASHBOARD-MENU-NOW.sh -o /tmp/menu-hotfix.sh && bash /tmp/menu-hotfix.sh
set -euo pipefail
APP_DIR="${APP_DIR:-$HOME/torinvest-formation}"
REF="${TORINVEST_DEPLOY_REF:-main}"
RAW="https://raw.githubusercontent.com/torinvest/torinvest/${REF}"

echo "======== DASHBOARD MENU REDESIGN ($REF) ========"
[[ -d "$APP_DIR/public" ]] || { echo "ERREUR: $APP_DIR/public introuvable"; exit 1; }
mkdir -p "$APP_DIR/public/js" "$APP_DIR/public/css" "$APP_DIR/public/img"

curl -fsSL "$RAW/deploy/vps/app-shells/dashboard.html" -o "$APP_DIR/public/dashboard.html"
curl -fsSL "$RAW/la-forge/js/forge-brand.js" -o "$APP_DIR/public/js/forge-brand.js"
curl -fsSL "$RAW/la-forge/css/main.css" -o "$APP_DIR/public/css/main.css"
curl -fsSL "$RAW/la-forge/img/torinvest-logo-full.png" -o "$APP_DIR/public/img/torinvest-logo-full.png"
cp "$APP_DIR/public/img/torinvest-logo-full.png" "$APP_DIR/public/img/forge-logo.png" 2>/dev/null || true

grep -q 'Rubriques' "$APP_DIR/public/dashboard.html" || { echo "FAIL: Rubriques absent"; exit 2; }
grep -q 'forge-nav-drawer\|wireMemberDrawer' "$APP_DIR/public/js/forge-brand.js" || { echo "FAIL: forge-brand"; exit 2; }
grep -q 'forge-nav-drawer\|header-member-bar' "$APP_DIR/public/css/main.css" || { echo "FAIL: main.css"; exit 2; }

echo "OK — vérifié (Rubriques + drawer Menu)"
echo "→ Ctrl+Shift+R https://app.torinvest-trading.com/dashboard.html"
echo "======== DONE ========"
