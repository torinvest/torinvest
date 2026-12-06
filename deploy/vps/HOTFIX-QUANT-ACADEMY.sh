#!/usr/bin/env bash
# Déploie Quantitative Finance Academy sur le VPS formation (safe — check syntaxe).
#
#   curl -fsSL \
#     "https://raw.githubusercontent.com/torinvest/torinvest/main/deploy/vps/HOTFIX-QUANT-ACADEMY.sh" \
#     -o /tmp/qa.sh && bash /tmp/qa.sh
#
# Si 502 : utiliser HOTFIX-QUANT-502.sh d'abord.
set -euo pipefail
APP_DIR="${APP_DIR:-$HOME/torinvest-formation}"
REF="${REF:-main}"
RAW_ROOT="https://raw.githubusercontent.com/torinvest/torinvest/${REF}"

echo "======== QUANT ACADEMY ($REF) ========"
SERVER="$APP_DIR/server.js"
BAK="$APP_DIR/server.js.bak.pre-quant.$(date +%s)"
[[ -f "$SERVER" ]] && cp -a "$SERVER" "$BAK" && echo "Backup → $BAK"

curl -fsSL "${RAW_ROOT}/deploy/vps/pull-forge-all.sh" -o /tmp/pull-forge-all-qa.sh
BRANCH="$REF" SHA="" bash /tmp/pull-forge-all-qa.sh || SHA="$REF" bash /tmp/pull-forge-all-qa.sh

# Garantir store Quant
mkdir -p "$APP_DIR/server-patches/quant-academy" "$APP_DIR/data/quant-academy"
curl -fsSL "${RAW_ROOT}/deploy/vps/formation-server/quant-academy/store.js" \
  -o "$APP_DIR/server-patches/quant-academy/store.js"
curl -fsSL "${RAW_ROOT}/deploy/vps/formation-server/routes-quant-academy.js" \
  -o "$APP_DIR/server-patches/routes-quant-academy.js"
curl -fsSL "${RAW_ROOT}/deploy/vps/formation-server/middleware-require-quant.js" \
  -o "$APP_DIR/server-patches/middleware-require-quant.js"
curl -fsSL "${RAW_ROOT}/deploy/vps/wire-formation-server-patches.js" \
  -o "$APP_DIR/deploy/vps/wire-formation-server-patches.js"

node "$APP_DIR/deploy/vps/wire-formation-server-patches.js" || true

if ! node --check "$SERVER" 2>/tmp/qa-check.err; then
  echo "ERREUR syntaxe après wire — rollback"
  cat /tmp/qa-check.err || true
  [[ -f "$BAK" ]] && cp -a "$BAK" "$SERVER"
  exit 1
fi

node -e "require('$APP_DIR/server-patches/routes-quant-academy'); require('$APP_DIR/server-patches/middleware-require-quant'); console.log('OK requires');"

pm2 restart la-forge 2>/dev/null || pm2 restart torinvest-formation || true
sleep 3
CODE="$(curl -s -o /dev/null -w '%{http_code}' --max-time 15 https://app.torinvest-trading.com/login.html || echo 000)"
echo "login.html → HTTP $CODE"
if [[ "$CODE" != "200" ]]; then
  echo "502/erreur — rollback server.js"
  [[ -f "$BAK" ]] && cp -a "$BAK" "$SERVER"
  pm2 restart la-forge 2>/dev/null || pm2 restart torinvest-formation || true
  echo "Utilise HOTFIX-QUANT-502.sh"
  exit 2
fi
echo "OK — hard refresh /quant-academy/index.html"
echo "======== DONE ========"
