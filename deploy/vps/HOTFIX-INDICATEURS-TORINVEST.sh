#!/usr/bin/env bash
# Déploie la rubrique Indicateurs Torinvest (TradingView / Pine).
set -euo pipefail
REF="${REF:-${BRANCH:-${SHA:-main}}}"
APP_DIR="${APP_DIR:-$HOME/torinvest-formation}"
RAW="https://raw.githubusercontent.com/torinvest/torinvest/${REF}"
echo "==> Indicateurs Torinvest REF=$REF → $APP_DIR"
mkdir -p "$APP_DIR/public/js" "$APP_DIR/public/css"
curl -fsSL "${RAW}/la-forge/js/forge-indicateurs-torinvest.js" -o "$APP_DIR/public/js/forge-indicateurs-torinvest.js"
curl -fsSL "${RAW}/la-forge/js/forge-brand.js" -o "$APP_DIR/public/js/forge-brand.js"
curl -fsSL "${RAW}/la-forge/css/forge-indicateurs-torinvest.css" -o "$APP_DIR/public/css/forge-indicateurs-torinvest.css"
curl -fsSL "${RAW}/deploy/vps/app-shells/indicateurs-torinvest.html" -o "$APP_DIR/public/indicateurs-torinvest.html"
curl -fsSL "${RAW}/deploy/vps/app-shells/dashboard.html" -o "$APP_DIR/public/dashboard.html"
echo "OK — https://app.torinvest-trading.com/indicateurs-torinvest.html (Ctrl+Shift+R)"
