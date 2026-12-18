#!/usr/bin/env bash
# Gate serveur /dashboard.html (P1-A) — retire PUBLIC + injecte AUTH gate.
# Sur le VPS formation (app) — préférer SHA complet :
#   curl -fsSL "https://raw.githubusercontent.com/torinvest/torinvest/$SHA/deploy/vps/HOTFIX-DASHBOARD-AUTH.sh" -o /tmp/hd.sh && SHA=$SHA bash /tmp/hd.sh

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

echo "==> 1) middleware AUTH_ONLY (+ /dashboard.html + /dashboard)"
TMP="$(mktemp)"
curl -fsSL "${RAW}/deploy/vps/formation-server/middleware-require-subscribed.js?${TS}" -o "$TMP"
for needle in isAuthOnlyShell AUTH_ONLY_EXACT '"/dashboard.html"' '"/dashboard"'; do
  if ! grep -q "$needle" "$TMP"; then
    echo "FAIL: $needle absent (SHA=$SHA)"
    head -n 40 "$TMP" || true
    rm -f "$TMP"
    exit 1
  fi
done
cp "$TMP" "$PATCH"
rm -f "$TMP"
echo "OK middleware · $(wc -l <"$PATCH") lignes"

echo "==> 2) patch server.js (strip PUBLIC, restore requireAuth, AUTH gate)"
curl -fsSL "${RAW}/deploy/vps/patch-require-auth-forge.js?${TS}" -o /tmp/patch-require-auth-forge.js
node /tmp/patch-require-auth-forge.js "$APP_DIR"

if grep -q 'TORINVEST_DASHBOARD_PUBLIC_BEGIN\|forgeDashPublicFirst' "$SERVER"; then
  echo "FAIL: TORINVEST_DASHBOARD_PUBLIC encore dans server.js"
  grep -n 'DASHBOARD_PUBLIC\|forgeDashPublicFirst' "$SERVER" | head -20 || true
  exit 1
fi
if ! grep -q 'TORINVEST_DASHBOARD_AUTH_BEGIN\|forgeDashAuthGate' "$SERVER"; then
  echo "FAIL: AUTH gate absent de server.js"
  exit 1
fi
if grep -q 'requireAuth removed TORINVEST' "$SERVER"; then
  echo "FAIL: routes dashboard encore sans requireAuth"
  grep -n 'requireAuth removed TORINVEST' "$SERVER" | head -10 || true
  exit 1
fi
echo "OK server.js (AUTH gate + requireAuth)"

echo "==> 3) syntax + restart"
node --check "$SERVER"
if command -v pm2 >/dev/null 2>&1; then
  pm2 restart la-forge --update-env || pm2 restart torinvest-formation --update-env || true
  echo "Attente boot…"
  sleep 4
fi

echo "==> 4) smoke local + public"
fail=0
for path in "/dashboard.html" "/dashboard" "/start.html"; do
  local_code=$(curl -sS -o /dev/null -w "%{http_code}" --max-time 8 \
    "http://127.0.0.1:3001${path}" || echo ERR)
  pub_code=$(curl -sS -o /dev/null -w "%{http_code}" --max-time 12 \
    "https://app.torinvest-trading.com${path}" || echo ERR)
  echo "  GET $path → local=$local_code public=$pub_code"
  if [[ "$local_code" != "302" || "$pub_code" != "302" ]]; then
    fail=1
  fi
done
login_code=$(curl -sS -o /dev/null -w "%{http_code}" --max-time 12 \
  "https://app.torinvest-trading.com/login.html" || echo ERR)
echo "  GET /login.html → $login_code"
[[ "$login_code" == "200" ]] || fail=1

if [[ "$fail" -ne 0 ]]; then
  echo "FAIL smoke — dashboard/start doivent être 302"
  curl -sSI "http://127.0.0.1:3001/dashboard.html" | head -20 || true
  exit 1
fi

echo "OK — dashboard gated ($(date -Is))."
