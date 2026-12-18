#!/usr/bin/env bash
# Auth serveur shells Premium + curricula JS (P1-1 / P1-3).
# Sur le VPS formation (app) — préférer SHA pour éviter cache CDN raw/main :
#   SHA=<commit> bash <(curl -fsSL https://raw.githubusercontent.com/torinvest/torinvest/$SHA/deploy/vps/HOTFIX-FORGE-SHELLS-AUTH.sh)

set -euo pipefail

SHA="${SHA:-main}"
RAW="https://raw.githubusercontent.com/torinvest/torinvest/${SHA}"
APP_DIR="${APP_DIR:-$HOME/torinvest-formation}"
PATCH="$APP_DIR/server-patches/middleware-require-subscribed.js"
TMP="$(mktemp)"

echo "==> Forge shells + curricula auth (SHA=$SHA) → $PATCH"
mkdir -p "$APP_DIR/server-patches"
curl -fsSL "${RAW}/deploy/vps/formation-server/middleware-require-subscribed.js?$(date +%s)" -o "$TMP"

for needle in isPremiumShell isCryptoPath isPremiumAsset PREMIUM_ASSET_EXACT; do
  if ! grep -q "$needle" "$TMP"; then
    echo "FAIL: $needle absent après download (SHA=$SHA)"
    echo "--- tête ($TMP, $(wc -c <"$TMP") bytes) ---"
    head -n 40 "$TMP" || true
    rm -f "$TMP"
    exit 1
  fi
done

cp "$TMP" "$PATCH"
rm -f "$TMP"
echo "OK middleware · $(wc -l <"$PATCH") lignes"

# P1-A : l'ancien middleware TORINVEST_DASHBOARD_PUBLIC court-circuite AUTH_ONLY
SERVER="${APP_DIR}/server.js"
if [[ -f "$SERVER" ]] && grep -q 'TORINVEST_DASHBOARD_PUBLIC_BEGIN\|forgeDashPublicFirst' "$SERVER"; then
  echo "==> retire TORINVEST_DASHBOARD_PUBLIC (sinon dashboard reste 200)"
  curl -fsSL "${RAW}/deploy/vps/patch-require-auth-forge.js?$(date +%s)" -o /tmp/patch-require-auth-forge.js
  node /tmp/patch-require-auth-forge.js "$APP_DIR"
  node --check "$SERVER"
fi

if command -v pm2 >/dev/null 2>&1; then
  pm2 restart la-forge --update-env || pm2 restart torinvest-formation --update-env || true
  echo "Attente boot la-forge…"
  sleep 3
fi

echo "Smoke (sans session) :"
for path in \
  "/dashboard.html" \
  "/dashboard" \
  "/books.html" \
  "/crypto/index.html" \
  "/js/crypto-course-data.js" \
  "/js/ie-course-data.js" \
  "/js/quant-course-data.js" \
  "/login.html"; do
  code=$(curl -sS -o /dev/null -w "%{http_code}" --max-time 12 \
    "https://app.torinvest-trading.com${path}" || echo ERR)
  echo "  GET $path → $code"
done
echo "Attendu : login 200 · shells HTML (dont dashboard) 302 · curricula JS 401"
echo "OK — déployé ($(date -Is))."
