#!/usr/bin/env bash
# Gate serveur /dashboard.html (P1-A) — retire TORINVEST_DASHBOARD_PUBLIC.
# Sur le VPS formation (app) — préférer SHA pour éviter cache CDN raw/main :
#   SHA=<commit> bash <(curl -fsSL https://raw.githubusercontent.com/torinvest/torinvest/$SHA/deploy/vps/HOTFIX-DASHBOARD-AUTH.sh)

set -euo pipefail

SHA="${SHA:-main}"
RAW="https://raw.githubusercontent.com/torinvest/torinvest/${SHA}"
APP_DIR="${APP_DIR:-$HOME/torinvest-formation}"
PATCH="$APP_DIR/server-patches/middleware-require-subscribed.js"
SERVER="$APP_DIR/server.js"
TS="$(date +%s)"

echo "======== HOTFIX DASHBOARD AUTH ========"
echo "SHA=$SHA APP=$APP_DIR HOST=$(hostname)"

if [[ ! -f "$SERVER" ]]; then
  echo "ERREUR: $SERVER introuvable"
  exit 1
fi

mkdir -p "$APP_DIR/server-patches"

echo "==> 1) middleware AUTH_ONLY (+ /dashboard)"
TMP="$(mktemp)"
curl -fsSL "${RAW}/deploy/vps/formation-server/middleware-require-subscribed.js?${TS}" -o "$TMP"
for needle in isAuthOnlyShell AUTH_ONLY_EXACT isPremiumShell; do
  if ! grep -q "$needle" "$TMP"; then
    echo "FAIL: $needle absent (SHA=$SHA)"
    head -n 40 "$TMP" || true
    rm -f "$TMP"
    exit 1
  fi
done
if ! grep -q '"/dashboard"' "$TMP"; then
  echo "FAIL: /dashboard absent de AUTH_ONLY (SHA=$SHA)"
  rm -f "$TMP"
  exit 1
fi
cp "$TMP" "$PATCH"
rm -f "$TMP"
echo "OK middleware · $(wc -l <"$PATCH") lignes"

echo "==> 2) retire middleware dashboard public (server.js)"
curl -fsSL "${RAW}/deploy/vps/patch-require-auth-forge.js?${TS}" -o /tmp/patch-require-auth-forge.js
node /tmp/patch-require-auth-forge.js "$APP_DIR"

if grep -q 'TORINVEST_DASHBOARD_PUBLIC_BEGIN\|forgeDashPublicFirst' "$SERVER"; then
  echo "FAIL: TORINVEST_DASHBOARD_PUBLIC encore dans server.js"
  grep -n 'DASHBOARD_PUBLIC\|forgeDashPublicFirst' "$SERVER" | head -20 || true
  exit 1
fi
echo "OK server.js sans dashboard public"

echo "==> 3) syntax + restart"
node --check "$SERVER"
if command -v pm2 >/dev/null 2>&1; then
  pm2 restart la-forge --update-env || pm2 restart torinvest-formation --update-env || true
  echo "Attente boot…"
  sleep 4
fi

echo "==> 4) smoke (sans session)"
for path in \
  "/dashboard.html" \
  "/dashboard" \
  "/start.html" \
  "/books.html" \
  "/login.html"; do
  code=$(curl -sS -o /dev/null -w "%{http_code}" --max-time 12 \
    "https://app.torinvest-trading.com${path}" || echo ERR)
  echo "  GET $path → $code"
done
echo "Attendu : login 200 · dashboard/start/books 302"
echo "OK — déployé ($(date -Is))."
