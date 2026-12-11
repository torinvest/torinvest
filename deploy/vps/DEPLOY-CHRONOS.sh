#!/usr/bin/env bash
# Déploie TORINVEST CHRONOS (API + UI + seed 2026 brouillons).
#
#   curl -fsSL \
#     "https://raw.githubusercontent.com/torinvest/torinvest/main/deploy/vps/DEPLOY-CHRONOS.sh" \
#     -o /tmp/d-chronos.sh && bash /tmp/d-chronos.sh
#
# Branche :
#   REF=cursor/chronos-foundation-691a bash /tmp/d-chronos.sh
#
set -euo pipefail

APP_DIR="${APP_DIR:-$HOME/torinvest-formation}"
REF="${REF:-main}"
RAW="https://raw.githubusercontent.com/torinvest/torinvest/${REF}"

echo "======== DEPLOY CHRONOS ($REF) ========"
mkdir -p \
  "$APP_DIR/public/js" \
  "$APP_DIR/public/css" \
  "$APP_DIR/server-patches/chronos" \
  "$APP_DIR/data/chronos/years" \
  "$APP_DIR/data/chronos/events" \
  "$APP_DIR/data/chronos/progress" \
  "$APP_DIR/data/chronos/revisions"

pull() { echo "← $(basename "$2")"; curl -fsSL "$1" -o "$2"; }

if [[ -f "$APP_DIR/server.js" ]]; then
  cp "$APP_DIR/server.js" "$APP_DIR/server.js.bak.chronos.$(date +%s)"
fi

pull "$RAW/deploy/vps/app-shells/chronos.html" "$APP_DIR/public/chronos.html"
pull "$RAW/deploy/vps/app-shells/dashboard.html" "$APP_DIR/public/dashboard.html"
pull "$RAW/la-forge/js/forge-chronos.js" "$APP_DIR/public/js/forge-chronos.js"
pull "$RAW/la-forge/js/forge-brand.js" "$APP_DIR/public/js/forge-brand.js"
pull "$RAW/la-forge/css/forge-chronos.css" "$APP_DIR/public/css/forge-chronos.css"
pull "$RAW/deploy/vps/formation-server/routes-chronos.js" "$APP_DIR/server-patches/routes-chronos.js"
pull "$RAW/deploy/vps/formation-server/chronos/config.js" "$APP_DIR/server-patches/chronos/config.js"
pull "$RAW/deploy/vps/formation-server/chronos/store.js" "$APP_DIR/server-patches/chronos/store.js"
pull "$RAW/deploy/vps/formation-server/chronos/seed-2026.js" "$APP_DIR/server-patches/chronos/seed-2026.js"
pull "$RAW/deploy/vps/wire-formation-server-patches.js" "$APP_DIR/wire-formation-server-patches.js"

BAK_WIRE="$APP_DIR/server.js.bak.pre-chronos-deploy.$(date +%s)"
cp -a "$APP_DIR/server.js" "$BAK_WIRE"

node "$APP_DIR/wire-formation-server-patches.js" "$APP_DIR"

if ! node --check "$APP_DIR/server.js" 2>/tmp/chronos-deploy-check.err; then
  echo "ERREUR: wire a cassé server.js — rollback $BAK_WIRE"
  cat /tmp/chronos-deploy-check.err || true
  cp -a "$BAK_WIRE" "$APP_DIR/server.js"
  exit 3
fi
node --check "$APP_DIR/server-patches/routes-chronos.js"
node --check "$APP_DIR/server-patches/chronos/store.js"
node --check "$APP_DIR/server-patches/chronos/seed-2026.js"
node --check "$APP_DIR/public/js/forge-chronos.js"

# Smoke require (évite MODULE_NOT_FOUND au boot PM2)
node -e "
require('$APP_DIR/server-patches/routes-chronos');
require('$APP_DIR/server-patches/chronos/store');
console.log('OK require chronos');
"

# Seed via require one-shot (non bloquant pour le restart)
APP_DIR="$APP_DIR" node - <<'NODE' || echo "WARN seed"
const path = require("path");
const app = process.env.APP_DIR || path.join(process.env.HOME || "", "torinvest-formation");
const { createChronosStore } = require(path.join(app, "server-patches/chronos/store"));
const { buildSeed2026 } = require(path.join(app, "server-patches/chronos/seed-2026"));
const store = createChronosStore(path.join(app, "data"));
const r = buildSeed2026(store);
console.log("Seed 2026:", JSON.stringify(r));
NODE

source ~/.profile 2>/dev/null || true
if pm2 describe la-forge >/dev/null 2>&1; then
  pm2 restart la-forge --update-env
elif pm2 describe torinvest-formation >/dev/null 2>&1; then
  pm2 restart torinvest-formation --update-env
fi

sleep 4
LOGIN="$(curl -sS -o /dev/null -w '%{http_code}' --max-time 10 http://127.0.0.1:3001/login.html || echo 000)"
echo "local login.html → $LOGIN"
if [[ "$LOGIN" != "200" ]]; then
  echo "ERREUR post-restart — rollback wire + restart"
  cp -a "$BAK_WIRE" "$APP_DIR/server.js"
  if pm2 describe la-forge >/dev/null 2>&1; then pm2 restart la-forge; else pm2 restart torinvest-formation; fi
  sleep 3
  echo "login après rollback → $(curl -sS -o /dev/null -w '%{http_code}' --max-time 10 http://127.0.0.1:3001/login.html || echo 000)"
  echo "Relance HOTFIX-CHRONOS-502.sh"
  exit 5
fi
echo "local chronos.html → $(curl -sS -o /dev/null -w '%{http_code}' --max-time 8 http://127.0.0.1:3001/chronos.html || echo 000)"
echo "→ https://app.torinvest-trading.com/chronos.html (Premium)"
echo "======== DONE ========"
