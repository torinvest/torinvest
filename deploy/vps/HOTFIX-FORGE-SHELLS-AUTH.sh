#!/usr/bin/env bash
# Auth serveur shells Premium La Forge (dashboard login + content subscribed).
# Couvre aussi /crypto/* (même middleware).
# Sur le VPS formation (app) — préférer le SHA (évite cache CDN raw/main) :
#   SHA=ffc11682ef1713fc73532e6c99390717c2ade0cd bash <(curl -fsSL https://raw.githubusercontent.com/torinvest/torinvest/ffc11682ef1713fc73532e6c99390717c2ade0cd/deploy/vps/HOTFIX-FORGE-SHELLS-AUTH.sh)

set -euo pipefail

# Pin commit pour éviter le cache raw.githubusercontent.com/main périmé
SHA="${SHA:-ffc11682ef1713fc73532e6c99390717c2ade0cd}"
RAW="https://raw.githubusercontent.com/torinvest/torinvest/${SHA}"
APP_DIR="${APP_DIR:-$HOME/torinvest-formation}"
PATCH="$APP_DIR/server-patches/middleware-require-subscribed.js"
TMP="$(mktemp)"

echo "==> Forge shells auth (SHA=$SHA) → $PATCH"
mkdir -p "$APP_DIR/server-patches"
curl -fsSL "${RAW}/deploy/vps/formation-server/middleware-require-subscribed.js?$(date +%s)" -o "$TMP"

if ! grep -q 'isPremiumShell' "$TMP"; then
  echo "FAIL: isPremiumShell absent après download (SHA=$SHA)"
  echo "--- tête du fichier ($TMP, $(wc -c <"$TMP") bytes) ---"
  head -n 40 "$TMP" || true
  rm -f "$TMP"
  exit 1
fi
if ! grep -q 'isCryptoPath' "$TMP"; then
  echo "FAIL: isCryptoPath absent"
  rm -f "$TMP"
  exit 1
fi

cp "$TMP" "$PATCH"
rm -f "$TMP"
echo "OK middleware (course + crypto + shells) · $(wc -l <"$PATCH") lignes"

if command -v pm2 >/dev/null 2>&1; then
  pm2 restart la-forge --update-env || pm2 restart torinvest-formation --update-env || true
  echo "Attente boot la-forge…"
  sleep 3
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
