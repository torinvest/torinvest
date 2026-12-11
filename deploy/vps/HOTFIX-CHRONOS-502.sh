#!/usr/bin/env bash
# Restaure La Forge après un 502 lié au déploiement CHRONOS.
#
# Causes typiques :
#   - wire a injecté createChronosRouter sans fichiers chronos/ → crash
#   - createChronosStore / seed a throw au boot → PM2 crash loop
#   - server.js syntaxe cassée par le wire
#
# Sur le VPS (URL en dur — NE PAS écrire REF=... curl "...${REF}...") :
#
#   curl -fsSL \
#     "https://raw.githubusercontent.com/torinvest/torinvest/cursor/hotfix-chronos-502-691a/deploy/vps/HOTFIX-CHRONOS-502.sh" \
#     -o /tmp/hotfix-ch-502.sh && bash /tmp/hotfix-ch-502.sh
#
# Après merge main :
#   curl -fsSL "https://raw.githubusercontent.com/torinvest/torinvest/main/deploy/vps/HOTFIX-CHRONOS-502.sh" -o /tmp/hotfix-ch-502.sh && bash /tmp/hotfix-ch-502.sh
#
set -euo pipefail

APP_DIR="${APP_DIR:-$HOME/torinvest-formation}"
REF="${REF:-cursor/hotfix-chronos-502-691a}"
RAW="https://raw.githubusercontent.com/torinvest/torinvest/${REF}"

echo "======== HOTFIX CHRONOS 502 (REF=$REF) ========"
echo "APP_DIR=$APP_DIR"
source ~/.profile 2>/dev/null || true

mkdir -p \
  "$APP_DIR/server-patches/chronos" \
  "$APP_DIR/deploy/vps" \
  "$APP_DIR/data/chronos" \
  "$APP_DIR/public/js" \
  "$APP_DIR/public/css"

echo ""
echo "==> Diagnostic"
pm2 list 2>/dev/null | head -20 || true
echo "--- pm2 err ---"
pm2 logs la-forge --err --lines 60 --nostream 2>/dev/null || \
  pm2 logs torinvest-formation --err --lines 60 --nostream 2>/dev/null || true
echo "---"

SERVER="$APP_DIR/server.js"
[[ -f "$SERVER" ]] || { echo "ERREUR: $SERVER introuvable"; exit 1; }

BAK_NOW="$APP_DIR/server.js.bak.ch502.$(date +%s)"
cp -a "$SERVER" "$BAK_NOW"
echo "Backup courant → $BAK_NOW"

restart_pm2() {
  if pm2 describe la-forge >/dev/null 2>&1; then
    pm2 restart la-forge --update-env
  elif pm2 describe torinvest-formation >/dev/null 2>&1; then
    pm2 restart torinvest-formation --update-env
  else
    pm2 restart all || true
  fi
}

# 1) Si syntaxe cassée → restaurer dernier .bak.* (hors bak qu'on vient de créer)
if ! node --check "$SERVER" 2>/tmp/ch-server-check.err; then
  echo "BROKEN server.js :"
  cat /tmp/ch-server-check.err || true
  PREV="$(ls -t "$APP_DIR"/server.js.bak.* 2>/dev/null | grep -v "\.bak\.ch502\." | head -1 || true)"
  if [[ -n "${PREV:-}" && -f "$PREV" ]]; then
    echo "==> Restore $PREV"
    cp -a "$PREV" "$SERVER"
  else
    echo "ERREUR: aucune sauvegarde utilisable"
    exit 1
  fi
fi

# 2) Strip mounts chronos (reprise rapide du site)
python3 - "$SERVER" <<'PY'
from pathlib import Path
import re, sys
p = Path(sys.argv[1])
text = p.read_text(encoding="utf-8", errors="replace")
orig = text
text = re.sub(
    r"\n?app\.use\(\s*createChronosRouter\(\{[\s\S]*?\}\)\s*\);?\n?",
    "\n",
    text,
)
text = re.sub(
    r"\n?const createChronosRouter\s*=\s*require\([\"']\.\/server-patches\/routes-chronos[\"']\);?\n?",
    "\n",
    text,
)
text = re.sub(r"\n{3,}", "\n\n", text)
if text != orig:
    p.write_text(text, encoding="utf-8")
    print("Stripped chronos mounts from server.js")
else:
    print("No chronos mounts to strip (or already clean)")
PY

if ! node --check "$SERVER"; then
  echo "ERREUR: syntaxe encore invalide après strip"
  exit 1
fi
echo "OK — server.js syntaxe (sans chronos)"

# 3) Redémarrage immédiat pour sortir du 502
restart_pm2
sleep 4
CODE="$(curl -s -o /dev/null -w '%{http_code}' --max-time 15 https://app.torinvest-trading.com/login.html || echo 000)"
echo "login.html → HTTP $CODE"
if [[ "$CODE" != "200" ]]; then
  echo "WARN — toujours pas 200. Tentative recover…"
  if [[ -f "$APP_DIR/deploy/vps/recover-formation-server.sh" ]]; then
    bash "$APP_DIR/deploy/vps/recover-formation-server.sh" "$APP_DIR" || true
    sleep 3
    CODE="$(curl -s -o /dev/null -w '%{http_code}' --max-time 15 https://app.torinvest-trading.com/login.html || echo 000)"
    echo "après recover → HTTP $CODE"
  fi
fi
if [[ "$CODE" != "200" ]]; then
  LOCAL="$(curl -s -o /dev/null -w '%{http_code}' --max-time 8 http://127.0.0.1:3001/login.html || echo 000)"
  echo "local :3001/login.html → $LOCAL"
  if [[ "$LOCAL" != "200" ]]; then
    echo "ERREUR — app toujours down. Voir pm2 logs. Stop avant re-wire Chronos."
    exit 2
  fi
  echo "OK local — nginx peut encore propager ; on continue le remount Chronos."
fi
echo "OK — app UP (Chronos temporairement démonté)"

# 4) Pull fichiers Chronos défensifs + wire safe
echo ""
echo "==> Pull patches Chronos ($REF)"
pull() { echo "← $(basename "$2")"; curl -fsSL "$1" -o "$2"; }
pull "$RAW/deploy/vps/formation-server/routes-chronos.js" "$APP_DIR/server-patches/routes-chronos.js"
pull "$RAW/deploy/vps/formation-server/chronos/config.js" "$APP_DIR/server-patches/chronos/config.js"
pull "$RAW/deploy/vps/formation-server/chronos/store.js" "$APP_DIR/server-patches/chronos/store.js"
pull "$RAW/deploy/vps/formation-server/chronos/seed-2026.js" "$APP_DIR/server-patches/chronos/seed-2026.js"
pull "$RAW/deploy/vps/wire-formation-server-patches.js" "$APP_DIR/wire-formation-server-patches.js"
pull "$RAW/deploy/vps/app-shells/chronos.html" "$APP_DIR/public/chronos.html" || true
pull "$RAW/la-forge/js/forge-chronos.js" "$APP_DIR/public/js/forge-chronos.js" || true
pull "$RAW/la-forge/css/forge-chronos.css" "$APP_DIR/public/css/forge-chronos.css" || true
pull "$RAW/la-forge/js/forge-brand.js" "$APP_DIR/public/js/forge-brand.js" || true
pull "$RAW/deploy/vps/app-shells/dashboard.html" "$APP_DIR/public/dashboard.html" || true

# Smoke require AVANT wire
node -e "
try {
  require('$APP_DIR/server-patches/routes-chronos');
  require('$APP_DIR/server-patches/chronos/store');
  require('$APP_DIR/server-patches/chronos/seed-2026');
  console.log('OK requires chronos');
} catch (e) {
  console.error('REQUIRE FAIL', e && e.message);
  process.exit(1);
}
" || {
  echo "Require Chronos échoue — on laisse le site UP sans Chronos."
  exit 4
}

# 5) Wire Chronos + check syntaxe AVANT restart
BAK_WIRE="$APP_DIR/server.js.bak.pre-chronos-rewire.$(date +%s)"
cp -a "$SERVER" "$BAK_WIRE"
node "$APP_DIR/wire-formation-server-patches.js" "$APP_DIR" || true

if ! node --check "$SERVER" 2>/tmp/ch-wire-check.err; then
  echo "Wire a cassé la syntaxe — rollback $BAK_WIRE"
  cat /tmp/ch-wire-check.err || true
  cp -a "$BAK_WIRE" "$SERVER"
  restart_pm2
  echo "App restaurée SANS remount Chronos. Corrige le wire puis relance."
  exit 3
fi

restart_pm2
sleep 4
CODE2="$(curl -s -o /dev/null -w '%{http_code}' --max-time 15 https://app.torinvest-trading.com/login.html || echo 000)"
echo "login.html → HTTP $CODE2"
if [[ "$CODE2" != "200" ]]; then
  LOCAL2="$(curl -s -o /dev/null -w '%{http_code}' --max-time 8 http://127.0.0.1:3001/login.html || echo 000)"
  echo "local → $LOCAL2"
  if [[ "$LOCAL2" != "200" ]]; then
    echo "Re-wire a re-cassé — rollback"
    cp -a "$BAK_WIRE" "$SERVER"
    restart_pm2
    sleep 2
    echo "login → $(curl -s -o /dev/null -w '%{http_code}' --max-time 15 https://app.torinvest-trading.com/login.html || echo 000)"
    exit 5
  fi
fi

# Seed non bloquant
APP_DIR="$APP_DIR" node - <<'NODE' || echo "WARN seed"
const path = require("path");
const app = process.env.APP_DIR;
try {
  const { createChronosStore } = require(path.join(app, "server-patches/chronos/store"));
  const { buildSeed2026 } = require(path.join(app, "server-patches/chronos/seed-2026"));
  const r = buildSeed2026(createChronosStore(path.join(app, "data")));
  console.log("Seed:", JSON.stringify(r));
} catch (e) {
  console.error("seed skip:", e && e.message);
}
NODE

echo ""
echo "OK — 502 résolu. Chronos remounté si wire OK."
echo "→ https://app.torinvest-trading.com/login.html"
echo "→ https://app.torinvest-trading.com/chronos.html"
echo "======== DONE ========"
