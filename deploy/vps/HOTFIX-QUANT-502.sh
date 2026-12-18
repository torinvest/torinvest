#!/usr/bin/env bash
# Restaure La Forge après un 502 lié au déploiement Quant Academy.
#
# Causes typiques :
#   - wire a injecté createQuantAcademyRouter sans require → ReferenceError
#   - MODULE_NOT_FOUND quant-academy/store.js
#   - server.js syntaxe cassée → PM2 crash loop → nginx 502
#
# Sur le VPS (URL en dur — NE PAS écrire REF=... curl "...${REF}...") :
#
#   curl -fsSL \
#     "https://raw.githubusercontent.com/torinvest/torinvest/cursor/hotfix-quant-502-691a/deploy/vps/HOTFIX-QUANT-502.sh" \
#     -o /tmp/hotfix-qa-502.sh && bash /tmp/hotfix-qa-502.sh
#
set -euo pipefail

APP_DIR="${APP_DIR:-$HOME/torinvest-formation}"
REF="${REF:-cursor/hotfix-quant-502-691a}"
RAW="https://raw.githubusercontent.com/torinvest/torinvest/${REF}"

echo "======== HOTFIX QUANT 502 (REF=$REF) ========"
echo "APP_DIR=$APP_DIR"
source ~/.profile 2>/dev/null || true

mkdir -p "$APP_DIR/server-patches/quant-academy" "$APP_DIR/deploy/vps" "$APP_DIR/data/quant-academy"

echo ""
echo "==> Diagnostic"
pm2 list 2>/dev/null | head -20 || true
echo "--- pm2 err ---"
pm2 logs la-forge --err --lines 50 --nostream 2>/dev/null || \
  pm2 logs torinvest-formation --err --lines 50 --nostream 2>/dev/null || true
echo "---"

SERVER="$APP_DIR/server.js"
[[ -f "$SERVER" ]] || { echo "ERREUR: $SERVER introuvable"; exit 1; }

BAK_NOW="$APP_DIR/server.js.bak.qa502.$(date +%s)"
cp -a "$SERVER" "$BAK_NOW"
echo "Backup courant → $BAK_NOW"

# 1) Si syntaxe cassée → restaurer dernier .bak.* (hors bak qu'on vient de créer)
if ! node --check "$SERVER" 2>/tmp/qa-server-check.err; then
  echo "BROKEN server.js :"
  cat /tmp/qa-server-check.err || true
  PREV="$(ls -t "$APP_DIR"/server.js.bak.* 2>/dev/null | grep -v "\.bak\.qa502\." | head -1 || true)"
  if [[ -n "${PREV:-}" && -f "$PREV" ]]; then
    echo "==> Restore $PREV"
    cp -a "$PREV" "$SERVER"
  else
    echo "ERREUR: aucune sauvegarde utilisable"
    exit 1
  fi
fi

# 2) Strip mounts quant cassés (références sans fichiers / double wire)
python3 - "$SERVER" <<'PY'
from pathlib import Path
import re, sys
p = Path(sys.argv[1])
text = p.read_text(encoding="utf-8", errors="replace")
orig = text
# Retirer blocs app.use(createQuantAcademyRouter...)
text = re.sub(
    r"\n?app\.use\(\s*createQuantAcademyRouter\(\{[\s\S]*?\}\)\s*\);?\n?",
    "\n",
    text,
)
# Retirer middleware requireQuantAcademy
text = re.sub(
    r"\n?const requireQuantAcademy\s*=\s*createRequireQuantAcademy\([^;]*\);?\n?",
    "\n",
    text,
)
text = re.sub(
    r"\n?app\.use\(\s*requireQuantAcademy\s*\);?\n?",
    "\n",
    text,
)
# Retirer requires quant (destructuré ou non — on réinjectera proprement)
text = re.sub(
    r"\n?const (?:\{\s*)?createQuantAcademyRouter(?:\s*\})?\s*=\s*require\([\"']\.\/server-patches\/routes-quant-academy[\"']\);?\n?",
    "\n",
    text,
)
text = re.sub(
    r"\n?const \{\s*createRequireQuantAcademy\s*\}\s*=\s*require\([\"']\.\/server-patches\/middleware-require-quant[\"']\);?\n?",
    "\n",
    text,
)
text = re.sub(r"\n{3,}", "\n\n", text)
if text != orig:
    p.write_text(text, encoding="utf-8")
    print("Stripped quant mounts from server.js")
else:
    print("No quant mounts to strip (or already clean)")
PY

if ! node --check "$SERVER"; then
  echo "ERREUR: syntaxe encore invalide après strip"
  exit 1
fi
echo "OK — server.js syntaxe (sans quant)"

# 3) Redémarrage immédiat pour sortir du 502
restart_pm2() {
  if pm2 describe la-forge >/dev/null 2>&1; then
    pm2 restart la-forge
  elif pm2 describe torinvest-formation >/dev/null 2>&1; then
    pm2 restart torinvest-formation
  else
    pm2 restart all || true
  fi
}
restart_pm2
sleep 3
CODE="$(curl -s -o /dev/null -w '%{http_code}' --max-time 15 https://app.torinvest-trading.com/login.html || echo 000)"
echo "login.html → HTTP $CODE"
if [[ "$CODE" != "200" ]]; then
  echo "WARN — toujours pas 200. Tentative recover-formation-server.sh…"
  if [[ -f "$APP_DIR/deploy/vps/recover-formation-server.sh" ]]; then
    bash "$APP_DIR/deploy/vps/recover-formation-server.sh" "$APP_DIR" || true
    sleep 3
    CODE="$(curl -s -o /dev/null -w '%{http_code}' --max-time 15 https://app.torinvest-trading.com/login.html || echo 000)"
    echo "après recover → HTTP $CODE"
  fi
fi
if [[ "$CODE" != "200" ]]; then
  echo "ERREUR — app toujours down. Voir pm2 logs. Stop avant re-wire Quant."
  exit 2
fi
echo "OK — app UP (Quant temporairement démonté du server.js)"

# 4) Pull fichiers Quant défensifs + wire safe
echo ""
echo "==> Pull patches Quant ($REF)"
pull() { echo "← $2"; curl -fsSL "$1" -o "$2"; }
pull "$RAW/deploy/vps/formation-server/routes-quant-academy.js" "$APP_DIR/server-patches/routes-quant-academy.js"
pull "$RAW/deploy/vps/formation-server/middleware-require-quant.js" "$APP_DIR/server-patches/middleware-require-quant.js"
pull "$RAW/deploy/vps/formation-server/quant-academy/store.js" "$APP_DIR/server-patches/quant-academy/store.js"
pull "$RAW/deploy/vps/wire-formation-server-patches.js" "$APP_DIR/deploy/vps/wire-formation-server-patches.js"

# Assets publics (non bloquants pour le 502)
for f in quant-course-data.js quant-lessons-q1.js quant-course-index.js quant-lesson.js quant-math.js quant-lab.js quant-desk.js; do
  curl -fsSL "$RAW/la-forge/js/$f" -o "$APP_DIR/public/js/$f" || echo "WARN js/$f"
done
curl -fsSL "$RAW/la-forge/css/forge-quant.css" -o "$APP_DIR/public/css/forge-quant.css" || true
mkdir -p "$APP_DIR/public/quant-academy"
for f in index.html module.html lab.html desk.html; do
  curl -fsSL "$RAW/deploy/vps/app-shells/quant-academy/$f" -o "$APP_DIR/public/quant-academy/$f" || true
done

# 5) Wire Quant (défensif) + check syntaxe AVANT restart
BAK_WIRE="$APP_DIR/server.js.bak.pre-quant-rewire.$(date +%s)"
cp -a "$SERVER" "$BAK_WIRE"
node "$APP_DIR/deploy/vps/wire-formation-server-patches.js" || true

if ! node --check "$SERVER" 2>/tmp/qa-wire-check.err; then
  echo "Wire a cassé la syntaxe — rollback $BAK_WIRE"
  cat /tmp/qa-wire-check.err || true
  cp -a "$BAK_WIRE" "$SERVER"
  restart_pm2
  echo "App restaurée SANS remount Quant. Corrige le wire puis relance."
  exit 3
fi

# Smoke require
node -e "
try {
  require('$APP_DIR/server-patches/routes-quant-academy');
  require('$APP_DIR/server-patches/middleware-require-quant');
  console.log('OK requires quant');
} catch (e) {
  console.error('REQUIRE FAIL', e.message);
  process.exit(1);
}
" || {
  echo "Require Quant échoue — rollback wire"
  cp -a "$BAK_WIRE" "$SERVER"
  restart_pm2
  exit 4
}

restart_pm2
sleep 3
CODE2="$(curl -s -o /dev/null -w '%{http_code}' --max-time 15 https://app.torinvest-trading.com/login.html || echo 000)"
echo "login.html → HTTP $CODE2"
if [[ "$CODE2" != "200" ]]; then
  echo "Re-wire a re-cassé — rollback"
  cp -a "$BAK_WIRE" "$SERVER"
  restart_pm2
  sleep 2
  echo "login → $(curl -s -o /dev/null -w '%{http_code}' --max-time 15 https://app.torinvest-trading.com/login.html || echo 000)"
  exit 5
fi

echo ""
echo "OK — 502 résolu. Quant remounté si wire OK."
echo "→ https://app.torinvest-trading.com/login.html"
echo "→ https://app.torinvest-trading.com/quant-academy/index.html"
echo "======== DONE ========"
