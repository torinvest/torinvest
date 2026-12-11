#!/usr/bin/env bash
# Monte FORCÉMENT l’API CHRONOS (corrige le 404 sur /api/chronos/*).
# Ne dépend pas du wire « silencieux » : injecte require + app.use si absents.
#
# Sur le VPS :
#   curl -fsSL \
#     "https://raw.githubusercontent.com/torinvest/torinvest/cursor/hotfix-chronos-mount-691a/deploy/vps/HOTFIX-CHRONOS-MOUNT-NOW.sh" \
#     -o /tmp/ch-mount.sh && bash /tmp/ch-mount.sh
#
# Après merge : remplacer la branche par main dans l’URL.
#
set -euo pipefail

APP_DIR="${APP_DIR:-$HOME/torinvest-formation}"
REF="${REF:-cursor/hotfix-chronos-mount-691a}"
RAW="https://raw.githubusercontent.com/torinvest/torinvest/${REF}"
SERVER="$APP_DIR/server.js"

echo "======== HOTFIX CHRONOS MOUNT NOW (REF=$REF) ========"
echo "APP_DIR=$APP_DIR"
source ~/.profile 2>/dev/null || true

[[ -f "$SERVER" ]] || { echo "ERREUR: $SERVER introuvable"; exit 1; }

mkdir -p \
  "$APP_DIR/server-patches/chronos" \
  "$APP_DIR/public/js" \
  "$APP_DIR/public/css" \
  "$APP_DIR/data/chronos/years" \
  "$APP_DIR/data/chronos/events" \
  "$APP_DIR/data/chronos/progress" \
  "$APP_DIR/data/chronos/revisions"

pull() { echo "← $(basename "$2")"; curl -fsSL "$1" -o "$2"; }

echo ""
echo "==> 1) Pull fichiers Chronos"
pull "$RAW/deploy/vps/formation-server/routes-chronos.js" "$APP_DIR/server-patches/routes-chronos.js"
pull "$RAW/deploy/vps/formation-server/chronos/config.js" "$APP_DIR/server-patches/chronos/config.js"
pull "$RAW/deploy/vps/formation-server/chronos/store.js" "$APP_DIR/server-patches/chronos/store.js"
pull "$RAW/deploy/vps/formation-server/chronos/seed-2026.js" "$APP_DIR/server-patches/chronos/seed-2026.js"
pull "$RAW/deploy/vps/app-shells/chronos.html" "$APP_DIR/public/chronos.html"
pull "$RAW/la-forge/js/forge-chronos.js" "$APP_DIR/public/js/forge-chronos.js"
pull "$RAW/la-forge/css/forge-chronos.css" "$APP_DIR/public/css/forge-chronos.css"
pull "$RAW/la-forge/js/forge-brand.js" "$APP_DIR/public/js/forge-brand.js" || true
pull "$RAW/deploy/vps/app-shells/dashboard.html" "$APP_DIR/public/dashboard.html" || true

echo ""
echo "==> 2) Verify requires"
node --check "$APP_DIR/server-patches/routes-chronos.js"
node --check "$APP_DIR/server-patches/chronos/store.js"
node -e "require('$APP_DIR/server-patches/routes-chronos'); console.log('OK require routes-chronos')"

echo ""
echo "==> 3) Inject mount dans server.js si absent"
BAK="$APP_DIR/server.js.bak.ch-mount.$(date +%s)"
cp -a "$SERVER" "$BAK"
echo "Backup → $BAK"

python3 - "$SERVER" <<'PY'
from pathlib import Path
import re, sys

server = Path(sys.argv[1])
text = server.read_text(encoding="utf-8", errors="replace")
orig = text

require_line = 'const createChronosRouter = require("./server-patches/routes-chronos");'
use_block = """app.use(
  createChronosRouter({
    dataDir: path.join(__dirname, "data"),
    requireAuth,
  })
);"""

# Detect custom dataDir from a sibling router if present
data_dir = 'path.join(__dirname, "data")'
for m in re.finditer(
    r"app\.use\(\s*create(?:Masterclass|MacroEdge|Progress)Router\(\{([\s\S]*?)\}\)\s*\);",
    text,
):
    dm = re.search(r"dataDir:\s*([^,\n]+)", m.group(1))
    if dm:
        data_dir = dm.group(1).strip()
        break

use_block = f"""app.use(
  createChronosRouter({{
    dataDir: {data_dir},
    requireAuth,
  }})
);"""

changed = False

if "createChronosRouter" not in text or "routes-chronos" not in text:
    # Insert require after another server-patches require
    m = re.search(
        r'const create\w+Router = require\("\./server-patches/routes-[^"]+"\);',
        text,
    )
    if m:
        # find last such require to append after
        lasts = list(
            re.finditer(
                r'const create\w+Router = require\("\./server-patches/routes-[^"]+"\);',
                text,
            )
        )
        last = lasts[-1]
        text = text[: last.end()] + "\n" + require_line + text[last.end() :]
        changed = True
        print("Injected require createChronosRouter")
    else:
        # fallback: after first requireAuth usage area — insert near top requires
        m2 = re.search(r'(const requireAuth\s*=)', text)
        if m2:
            text = text[: m2.start()] + require_line + "\n" + text[m2.start() :]
            changed = True
            print("Injected require near requireAuth")
        else:
            print("WARN: could not find insertion point for require")
else:
    print("OK — require Chronos déjà présent")

# Ensure app.use is present
if not re.search(r"createChronosRouter\(\{", text):
    # Prefer after masterclass / macro-edge / last create*Router use
    anchor = None
    for pat in (
        r"app\.use\(\s*createMasterclassRouter\(\{[\s\S]*?\}\)\s*\);",
        r"app\.use\(\s*createMacroEdgeRouter\(\{[\s\S]*?\}\)\s*\);",
        r"app\.use\(\s*createQuantAcademyRouter\(\{[\s\S]*?\}\)\s*\);",
        r"app\.use\(\s*createChartExercisesRouter\(\{[\s\S]*?\}\)\s*\);",
        r"app\.use\(\s*createProgressRouter\(\{[\s\S]*?\}\)\s*\);",
    ):
        m = re.search(pat, text)
        if m:
            anchor = m
            break
    if anchor:
        text = text[: anchor.end()] + "\n" + use_block + text[anchor.end() :]
        changed = True
        print("Injected app.use(createChronosRouter…)")
    else:
        # last resort: before module.exports or listen
        m = re.search(r"(app\.listen\(|module\.exports)", text)
        if m:
            text = text[: m.start()] + use_block + "\n\n" + text[m.start() :]
            changed = True
            print("Injected app.use before listen/exports")
        else:
            print("ERREUR: impossible d'injecter app.use Chronos", file=sys.stderr)
            sys.exit(2)
else:
    print("OK — app.use Chronos déjà présent")

# Ensure require line exists if use was already there from partial wire
if "createChronosRouter({" in text and "routes-chronos" not in text:
    lasts = list(
        re.finditer(
            r'const create\w+Router = require\("\./server-patches/[^"]+"\);',
            text,
        )
    )
    if lasts:
        last = lasts[-1]
        text = text[: last.end()] + "\n" + require_line + text[last.end() :]
        changed = True
        print("Repaired missing require for existing use")

text = re.sub(r"\n{4,}", "\n\n\n", text)
if text != orig:
    server.write_text(text, encoding="utf-8")
    print("server.js updated")
elif not changed:
    print("server.js unchanged (Chronos already wired)")

# Final sanity
if "routes-chronos" not in text or "createChronosRouter({" not in text:
    print("ERREUR: Chronos toujours incomplet dans server.js", file=sys.stderr)
    sys.exit(3)
print("VERIFY require+use OK")
PY

if ! node --check "$SERVER" 2>/tmp/ch-mount-check.err; then
  echo "ERREUR syntaxe — rollback $BAK"
  cat /tmp/ch-mount-check.err || true
  cp -a "$BAK" "$SERVER"
  exit 4
fi
echo "OK — server.js syntaxe"

echo ""
echo "==> 4) Seed (non bloquant)"
APP_DIR="$APP_DIR" node - <<'NODE' || echo "WARN seed"
const path = require("path");
const app = process.env.APP_DIR;
const { createChronosStore } = require(path.join(app, "server-patches/chronos/store"));
const { buildSeed2026 } = require(path.join(app, "server-patches/chronos/seed-2026"));
console.log(JSON.stringify(buildSeed2026(createChronosStore(path.join(app, "data")))));
NODE

echo ""
echo "==> 5) Restart PM2"
if pm2 describe la-forge >/dev/null 2>&1; then
  pm2 restart la-forge --update-env
elif pm2 describe torinvest-formation >/dev/null 2>&1; then
  pm2 restart torinvest-formation --update-env
else
  pm2 restart all || true
fi
sleep 4

echo ""
echo "==> 6) Smoke tests"
LOGIN="$(curl -sS -o /dev/null -w '%{http_code}' --max-time 10 http://127.0.0.1:3001/login.html || echo 000)"
PAGE="$(curl -sS -o /dev/null -w '%{http_code}' --max-time 10 http://127.0.0.1:3001/chronos.html || echo 000)"
# catalog needs cookie; without auth expect 401/403, NOT 404
API="$(curl -sS -o /dev/null -w '%{http_code}' --max-time 10 http://127.0.0.1:3001/api/chronos/catalog || echo 000)"
echo "login.html → $LOGIN"
echo "chronos.html → $PAGE"
echo "/api/chronos/catalog → $API  (401/403 = monté OK ; 404 = toujours pas monté)"

if [[ "$LOGIN" != "200" ]]; then
  echo "ERREUR login down — rollback"
  cp -a "$BAK" "$SERVER"
  if pm2 describe la-forge >/dev/null 2>&1; then pm2 restart la-forge; else pm2 restart torinvest-formation; fi
  exit 5
fi

if [[ "$API" == "404" || "$API" == "000" ]]; then
  echo "ERREUR API toujours 404 — grep Chronos dans server.js :"
  grep -n "Chronos\|chronos" "$SERVER" | head -20 || true
  echo "pm2 err:"
  pm2 logs la-forge --err --lines 30 --nostream 2>/dev/null || true
  exit 6
fi

echo ""
echo "OK — API Chronos montée (HTTP $API)."
echo "→ Ctrl+Shift+R https://app.torinvest-trading.com/chronos.html"
echo "======== DONE ========"
