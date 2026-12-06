#!/usr/bin/env bash
# Déploie Quantitative Finance Academy sur le VPS formation.
#   export REF=main   # ou SHA / branche
#   bash <(curl -fsSL "https://raw.githubusercontent.com/torinvest/torinvest/${REF}/deploy/vps/HOTFIX-QUANT-ACADEMY.sh")
set -euo pipefail
APP_DIR="${APP_DIR:-$HOME/torinvest-formation}"
REF="${REF:-main}"
RAW_ROOT="https://raw.githubusercontent.com/torinvest/torinvest/${REF}"

echo "======== QUANT ACADEMY ($REF) ========"
curl -fsSL "${RAW_ROOT}/deploy/vps/pull-forge-all.sh" -o /tmp/pull-forge-all-qa.sh
BRANCH="$REF" SHA="" bash /tmp/pull-forge-all-qa.sh || {
  echo "Relance pull avec REF explicite…"
  SHA="$REF" bash /tmp/pull-forge-all-qa.sh
}

node "$APP_DIR/deploy/vps/wire-formation-server-patches.js" || true
pm2 restart la-forge 2>/dev/null || pm2 restart torinvest-formation || true
echo "OK — hard refresh /quant-academy/index.html"
echo "Grant admin : POST /api/quant-academy/admin/grants {\"email\":\"…\"}"
echo "======== DONE ========"
