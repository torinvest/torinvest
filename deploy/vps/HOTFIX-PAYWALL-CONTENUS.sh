#!/usr/bin/env bash
# Paywall contenus La Forge — pages et fichiers de cours réservés aux abonnés.
# Sur le VPS formation, après fusion :
#   SHA=<commit> bash <(curl -fsSL "https://raw.githubusercontent.com/torinvest/torinvest/$SHA/deploy/vps/HOTFIX-PAYWALL-CONTENUS.sh?v=$(date +%s)")
set -euo pipefail
SHA="${SHA:-main}"
RAW="https://raw.githubusercontent.com/torinvest/torinvest/${SHA}"
APP_DIR="${APP_DIR:-$HOME/torinvest-formation}"
PATCH="$APP_DIR/server-patches/middleware-require-subscribed.js"
TMP="$(mktemp)"

echo "==> Paywall contenus (SHA=$SHA) → $PATCH"
mkdir -p "$APP_DIR/server-patches"
curl -fsSL -H "Cache-Control: no-cache" "${RAW}/deploy/vps/formation-server/middleware-require-subscribed.js?v=$(date +%s)" -o "$TMP"

for needle in quant-lessons-q1.js forge-ict-atlas.js forge-pedagogy.js '"/desk.html"' isPremiumAsset; do
  if ! grep -q "$needle" "$TMP"; then
    echo "FAIL: $needle absent — GitHub raw a servi un cache ou un ancien SHA"
    rm -f "$TMP"
    exit 1
  fi
done

cp "$TMP" "$PATCH"
rm -f "$TMP"
node --check "$PATCH"

if command -v pm2 >/dev/null 2>&1; then
  pm2 restart la-forge --update-env || pm2 restart torinvest-formation --update-env || true
  sleep 3
fi

echo "Smoke sans session :"
for path in \
  "/login.html" \
  "/desk.html" \
  "/js/patrimoine-lessons-m01.js" \
  "/js/crypto-course-data.js" \
  "/js/quant-lessons-q1.js" \
  "/js/forge-ict-atlas.js" \
  "/js/forge-pedagogy.js" \
  "/js/forge-brand.js"; do
  code=$(curl -sS -o /dev/null -w "%{http_code}" --max-time 12 "https://app.torinvest-trading.com${path}" || echo ERR)
  echo "  GET $path → $code"
done
echo "Attendu : login 200 · desk 302 · cours 401 · forge-brand.js 200"
echo "OK — paywall contenus ($(date -Is))."
