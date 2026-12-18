#!/usr/bin/env bash
# Gate serveur /crypto/* (même middleware Premium que /course/*).
# Sur le VPS formation (app) :
#   curl -fsSL https://raw.githubusercontent.com/torinvest/torinvest/main/deploy/vps/HOTFIX-CRYPTO-SERVER-GATE.sh | bash

set -euo pipefail

SHA="${SHA:-main}"
RAW="https://raw.githubusercontent.com/torinvest/torinvest/${SHA}"
APP_DIR="${APP_DIR:-$HOME/torinvest-formation}"
PATCH="$APP_DIR/server-patches/middleware-require-subscribed.js"

echo "==> Crypto server gate → $PATCH"
mkdir -p "$APP_DIR/server-patches"
curl -fsSL "${RAW}/deploy/vps/formation-server/middleware-require-subscribed.js" -o "$PATCH"

if ! grep -q 'isCryptoPath' "$PATCH"; then
  echo "FAIL: isCryptoPath absent après download"
  exit 1
fi
echo "OK middleware (course + crypto)"

if command -v pm2 >/dev/null 2>&1; then
  pm2 restart la-forge --update-env || pm2 restart torinvest-formation --update-env || true
fi

echo "Smoke (sans session → 302 login) :"
code=$(curl -sS -o /dev/null -w "%{http_code}" --max-time 15 \
  "https://app.torinvest-trading.com/crypto/index.html" || true)
echo "GET /crypto/index.html → $code (attendu 302 après restart)"
echo "OK — redeploy crypto gate terminé ($(date -Is))."
