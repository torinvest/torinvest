#!/usr/bin/env bash
# Déploie Exercices lives (API + shell + assets) sur le VPS formation.
#   curl -fsSL "https://raw.githubusercontent.com/torinvest/torinvest/$SHA/deploy/vps/HOTFIX-LIVE-EXERCISES.sh" -o /tmp/lex.sh && SHA=$SHA bash /tmp/lex.sh

set -euo pipefail

SHA="${SHA:-main}"
RAW="https://raw.githubusercontent.com/torinvest/torinvest/${SHA}"
APP_DIR="${APP_DIR:-$HOME/torinvest-formation}"
TS="$(date +%s)"

echo "======== HOTFIX LIVE EXERCISES ========"
echo "SHA=$SHA APP=$APP_DIR"

mkdir -p "$APP_DIR/server-patches" "$APP_DIR/public/js" "$APP_DIR/public/css" "$APP_DIR/deploy/vps"

pull() {
  local src="$1" dest="$2"
  curl -fsSL "${RAW}/${src}?${TS}" -o "$dest"
  echo "  OK $(basename "$dest")"
}

echo "==> API + middleware + wire"
pull deploy/vps/formation-server/routes-live-exercises.js "$APP_DIR/server-patches/routes-live-exercises.js"
pull deploy/vps/formation-server/middleware-require-subscribed.js "$APP_DIR/server-patches/middleware-require-subscribed.js"
pull deploy/vps/wire-formation-server-patches.js "$APP_DIR/deploy/vps/wire-formation-server-patches.js"

echo "==> Shell + assets"
pull deploy/vps/app-shells/live-exercises.html "$APP_DIR/public/live-exercises.html"
pull deploy/vps/app-shells/dashboard.html "$APP_DIR/public/dashboard.html"
pull la-forge/js/forge-live-exercises.js "$APP_DIR/public/js/forge-live-exercises.js"
pull la-forge/js/forge-brand.js "$APP_DIR/public/js/forge-brand.js"
pull la-forge/css/forge-live-exercises.css "$APP_DIR/public/css/forge-live-exercises.css"

echo "==> Wire server.js"
node "$APP_DIR/deploy/vps/wire-formation-server-patches.js" "$APP_DIR"
if ! grep -q 'routes-live-exercises\|createLiveExercisesRouter' "$APP_DIR/server.js"; then
  echo "FAIL: live-exercises non monté dans server.js"
  exit 1
fi
node --check "$APP_DIR/server.js"

echo "==> Restart"
if command -v pm2 >/dev/null 2>&1; then
  pm2 restart la-forge --update-env || pm2 restart torinvest-formation --update-env || true
  sleep 4
fi

echo "==> Smoke"
for path in "/live-exercises.html" "/login.html"; do
  code=$(curl -sS -o /dev/null -w "%{http_code}" --max-time 12 \
    "https://app.torinvest-trading.com${path}" || echo ERR)
  echo "  GET $path → $code"
done
echo "Attendu : live-exercises 302 (anon) · login 200"
echo "OK — Exercices lives déployés ($(date -Is))."
echo "Ouvre : https://app.torinvest-trading.com/live-exercises.html"
