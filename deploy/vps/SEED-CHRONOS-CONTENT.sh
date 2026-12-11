#!/usr/bin/env bash
# Importe le corpus CHRONOS 2026 (idempotent) sur le VPS.
#
#   curl -fsSL \
#     "https://raw.githubusercontent.com/torinvest/torinvest/main/deploy/vps/SEED-CHRONOS-CONTENT.sh" \
#     -o /tmp/ch-seed.sh && bash /tmp/ch-seed.sh
#
set -euo pipefail
REF="${REF:-main}"
RAW="https://raw.githubusercontent.com/torinvest/torinvest/${REF}"
source ~/.profile 2>/dev/null || true

echo "======== SEED CHRONOS CONTENT (REF=$REF) ========"

detect_app_dir() {
  local cwd=""
  if command -v pm2 >/dev/null 2>&1; then
    cwd="$(pm2 jlist 2>/dev/null | python3 - <<'PY'
import json,sys
try: data=json.load(sys.stdin)
except Exception: data=[]
for p in data:
  name=str(p.get("name") or "")
  if name in ("la-forge","torinvest-formation") or "forge" in name:
    env=p.get("pm2_env") or {}
    cwd=env.get("pm_cwd") or ""
    if cwd: print(cwd); break
PY
)" || true
  fi
  [[ -n "${cwd:-}" && -f "$cwd/server.js" ]] && echo "$cwd" && return 0
  for cand in "${APP_DIR:-}" "$HOME/torinvest-formation" /home/ubuntu/torinvest-formation; do
    [[ -n "$cand" && -f "$cand/server.js" ]] && echo "$cand" && return 0
  done
  return 1
}

APP_DIR="$(detect_app_dir || true)"
[[ -n "${APP_DIR:-}" ]] || { echo "ERREUR APP_DIR"; exit 1; }
echo "APP_DIR=$APP_DIR"

mkdir -p \
  "$APP_DIR/server-patches/chronos/content/months" \
  "$APP_DIR/public/js" \
  "$APP_DIR/data/chronos"

pull() { echo "← $(basename "$2")"; curl -fsSL "$1" -o "$2"; }

pull "$RAW/deploy/vps/formation-server/chronos/config.js" "$APP_DIR/server-patches/chronos/config.js"
pull "$RAW/deploy/vps/formation-server/chronos/store.js" "$APP_DIR/server-patches/chronos/store.js"
pull "$RAW/deploy/vps/formation-server/chronos/seed-2026.js" "$APP_DIR/server-patches/chronos/seed-2026.js"
pull "$RAW/deploy/vps/formation-server/chronos/content/helpers.js" "$APP_DIR/server-patches/chronos/content/helpers.js"
pull "$RAW/deploy/vps/formation-server/chronos/content/import-content.js" "$APP_DIR/server-patches/chronos/content/import-content.js"
pull "$RAW/deploy/vps/formation-server/chronos/content/month-themes-legacy.js" "$APP_DIR/server-patches/chronos/content/month-themes-legacy.js"
pull "$RAW/deploy/vps/formation-server/chronos/content/months/01-january.js" "$APP_DIR/server-patches/chronos/content/months/01-january.js"
pull "$RAW/deploy/vps/formation-server/chronos/content/months/02-december-batch.js" "$APP_DIR/server-patches/chronos/content/months/02-december-batch.js"
mkdir -p "$APP_DIR/server-patches/chronos/content/research"
pull "$RAW/deploy/vps/formation-server/chronos/content/merge-research.js" "$APP_DIR/server-patches/chronos/content/merge-research.js"
pull "$RAW/deploy/vps/formation-server/chronos/content/research/2026-market-events.json" "$APP_DIR/server-patches/chronos/content/research/2026-market-events.json"
pull "$RAW/deploy/vps/formation-server/routes-chronos.js" "$APP_DIR/server-patches/routes-chronos.js"
pull "$RAW/la-forge/js/forge-chronos.js" "$APP_DIR/public/js/forge-chronos.js"
pull "$RAW/la-forge/css/forge-chronos.css" "$APP_DIR/public/css/forge-chronos.css"
pull "$RAW/deploy/vps/formation-server/chronos/CHRONOS_CONTENT_PROGRESS.md" "$APP_DIR/server-patches/chronos/CHRONOS_CONTENT_PROGRESS.md" || true

node --check "$APP_DIR/server-patches/chronos/content/import-content.js"
node --check "$APP_DIR/server-patches/chronos/seed-2026.js"

echo "==> Import --replace-seed"
node "$APP_DIR/server-patches/chronos/content/import-content.js" --replace-seed "$APP_DIR/data"

if pm2 describe la-forge >/dev/null 2>&1; then
  pm2 restart la-forge --update-env
elif pm2 describe torinvest-formation >/dev/null 2>&1; then
  pm2 restart torinvest-formation --update-env
fi
sleep 4
PORT="${PORT:-3001}"
CODE=$(curl -sS -o /tmp/ch-cat.body -w "%{http_code}" --max-time 10 "http://127.0.0.1:${PORT}/api/chronos/catalog" || echo 000)
echo "catalog → $CODE (401/403 OK si auth ; 404 = API absente)"
echo "→ Ctrl+Shift+R https://app.torinvest-trading.com/chronos.html"
echo "======== DONE ========"
