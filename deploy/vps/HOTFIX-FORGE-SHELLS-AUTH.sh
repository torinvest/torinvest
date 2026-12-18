#!/usr/bin/env bash
# Auth serveur shells Premium La Forge (dashboard login + content subscribed).
# Couvre aussi /crypto/* (même middleware).
# Sur le VPS formation (app) :
#   curl -fsSL https://raw.githubusercontent.com/torinvest/torinvest/main/deploy/vps/HOTFIX-FORGE-SHELLS-AUTH.sh | bash

set -euo pipefail

SHA="${SHA:-main}"
RAW="https://raw.githubusercontent.com/torinvest/torinvest/${SHA}"
APP_DIR="${APP_DIR:-$HOME/torinvest-formation}"
PATCH="$APP_DIR/server-patches/middleware-require-subscribed.js"

echo "==> Forge shells auth → $PATCH"
mkdir -p "$APP_DIR/server-patches"
curl -fsSL "${RAW}/deploy/vps/formation-server/middleware-require-subscribed.js" -o "$PATCH"

if ! grep -q 'isPremiumShell' "$PATCH"; then
  echo "FAIL: isPremiumShell absent après download"
  exit 1
fi
if ! grep -q 'isCryptoPath' "$PATCH"; then
  echo "FAIL: isCryptoPath absent"
  exit 1
fi
echo "OK middleware (course + crypto + shells)"

if command -v pm2 >/dev/null 2>&1; then
  pm2 restart la-forge --update-env || pm2 restart torinvest-formation --update-env || true
fi

echo "Smoke (sans session) :"
for path in \
  "/dashboard.html" \
  "/books.html" \
  "/chronos.html" \
  "/quant-academy/index.html" \
  "/crypto/index.html" \
  "/course/index.html" \
  "/login.html"; do
  code=$(curl -sS -o /dev/null -w "%{http_code}" --max-time 12 \
    "https://app.torinvest-trading.com${path}" || echo ERR)
  echo "  GET $path → $code"
done
echo "Attendu : login 200 ; course/crypto/books/chronos/quant/dashboard → 302"
echo "OK — shells auth déployé ($(date -Is))."
