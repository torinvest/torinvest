#!/usr/bin/env bash
# Rétablit l'accès dashboard pour les sessions forge + gate anonyme (302 login).
#
# SUR LE VPS (déjà connecté en SSH) — coller :
#   SHA=<commit|main> bash <(curl -fsSL https://raw.githubusercontent.com/torinvest/torinvest/$SHA/deploy/vps/FIX-DASHBOARD-ACCESS.sh)
#
set -euo pipefail

APP_DIR="${APP_DIR:-$HOME/torinvest-formation}"
SHA="${SHA:-${TORINVEST_DEPLOY_REF:-main}}"
RAW="https://raw.githubusercontent.com/torinvest/torinvest/${SHA}"
TS="$(date +%s)"

echo "======== FIX DASHBOARD ACCESS ========"
echo "APP=$APP_DIR SHA=$SHA HOST=$(hostname)"

if [[ -d /mnt/c/Windows ]] || [[ "$(hostname)" == DESKTOP* ]]; then
  echo "ERREUR: tu es sur Windows/WSL. SSH sur le VPS puis relance."
  exit 1
fi

mkdir -p "$APP_DIR/public/js" "$APP_DIR/public/css" "$APP_DIR/server-patches" \
  "$APP_DIR/public/la-forge/js" "$APP_DIR/public/la-forge/css"

echo "==> 0) dashboard.html (OBLIGATOIRE sous public/)"
curl -fsSL "$RAW/deploy/vps/app-shells/dashboard.html?${TS}" -o "$APP_DIR/public/dashboard.html"
cp "$APP_DIR/public/dashboard.html" "$APP_DIR/public/la-forge/dashboard.html" 2>/dev/null || true
[[ -s "$APP_DIR/public/dashboard.html" ]] || { echo "ERREUR: dashboard.html vide/absent"; exit 1; }
ls -la "$APP_DIR/public/dashboard.html"

echo "==> 1) auth.js"
curl -fsSL "$RAW/la-forge/js/auth.js?${TS}" -o "$APP_DIR/public/js/auth.js"
cp "$APP_DIR/public/js/auth.js" "$APP_DIR/public/la-forge/js/auth.js" 2>/dev/null || true

echo "==> 2) forge-session-shim + early mount"
curl -fsSL "$RAW/deploy/vps/formation-server/forge-session-shim.js?${TS}" \
  -o "$APP_DIR/server-patches/forge-session-shim.js"
curl -fsSL "$RAW/deploy/vps/ensure-forge-session-early.js?${TS}" -o /tmp/ensure-forge-session-early.js
node /tmp/ensure-forge-session-early.js "$APP_DIR"

echo "==> 3) middleware AUTH_ONLY (+ /dashboard)"
curl -fsSL "$RAW/deploy/vps/formation-server/middleware-require-subscribed.js?${TS}" \
  -o "$APP_DIR/server-patches/middleware-require-subscribed.js"

echo "==> 4) requireAuth forge + retire dashboard PUBLIC"
curl -fsSL "$RAW/deploy/vps/patch-require-auth-forge.js?${TS}" -o /tmp/patch-require-auth-forge.js
node /tmp/patch-require-auth-forge.js "$APP_DIR"

echo "==> 5) login.html cache-bust"
if curl -fsSL "$RAW/deploy/vps/app-shells/login.html?${TS}" -o "$APP_DIR/public/login.html"; then
  sed -i 's|auth\.js?v=[^"]*|auth.js?v=dashfix3|g; s|auth\.js"|auth.js?v=dashfix3"|g' "$APP_DIR/public/login.html" || true
fi

echo "==> 6) Marqueurs server.js"
grep -n 'TORINVEST_DASHBOARD_AUTH_BEGIN\|TORINVEST_DASHBOARD_PUBLIC_BEGIN\|TORINVEST_FORGE_SESSION_SHIM_BEGIN\|TORINVEST_FORGE_REQUIRE_AUTH_BEGIN' "$APP_DIR/server.js" | head -20 || true
if grep -q 'TORINVEST_DASHBOARD_PUBLIC_BEGIN\|forgeDashPublicFirst' "$APP_DIR/server.js"; then
  echo "ERREUR: dashboard public encore présent"
  exit 1
fi
if ! grep -q 'TORINVEST_DASHBOARD_AUTH_BEGIN\|forgeDashAuthGate' "$APP_DIR/server.js"; then
  echo "ERREUR: AUTH gate dashboard absent"
  exit 1
fi
if grep -q 'requireAuth removed TORINVEST' "$APP_DIR/server.js"; then
  echo "ERREUR: requireAuth encore retiré sur dashboard"
  exit 1
fi

echo "==> 7) Syntax + restart"
node --check "$APP_DIR/server.js"
pm2 restart la-forge --update-env
sleep 4

echo "==> 8) Vérifs locales (anon → 302 login ; login → 200)"
LOGIN_CODE="$(curl -sS -o /dev/null -w '%{http_code}' 'http://127.0.0.1:3001/login.html' || true)"
START_CODE="$(curl -sS -o /dev/null -w '%{http_code}' 'http://127.0.0.1:3001/start.html' || true)"
DASH_ANON="$(curl -sS -o /dev/null -w '%{http_code}' 'http://127.0.0.1:3001/dashboard.html' || true)"
echo "login=$LOGIN_CODE start=$START_CODE dashboard_anon=$DASH_ANON"

[[ "$LOGIN_CODE" == "200" ]] || { echo "ERREUR login pas 200"; exit 1; }
[[ "$START_CODE" == "302" ]] || { echo "ERREUR start attendu 302 (got $START_CODE)"; exit 1; }
[[ "$DASH_ANON" == "302" ]] || {
  echo "ERREUR dashboard anon attendu 302 (got $DASH_ANON)"
  curl -sSI 'http://127.0.0.1:3001/dashboard.html' | head -20 || true
  exit 1
}

echo ""
echo "================ SUCCESS ================"
echo "dashboard.html anonyme = 302 → login. Connecté = 200."
echo "  https://app.torinvest-trading.com/login.html"
echo "========================================="
