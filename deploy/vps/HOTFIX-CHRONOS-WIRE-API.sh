#!/usr/bin/env bash
# Branche l’API Chronos dans le VRAI process PM2 (corrige 404 HTML sur /api/chronos/*).
# Détecte automatiquement le répertoire de l’app via pm2.
#
#   curl -fsSL \
#     "https://raw.githubusercontent.com/torinvest/torinvest/cursor/hotfix-chronos-api-wire-691a/deploy/vps/HOTFIX-CHRONOS-WIRE-API.sh" \
#     -o /tmp/ch-wire.sh && bash /tmp/ch-wire.sh
#
set -euo pipefail

REF="${REF:-cursor/hotfix-chronos-api-wire-691a}"
RAW="https://raw.githubusercontent.com/torinvest/torinvest/${REF}"

source ~/.profile 2>/dev/null || true

echo "======== HOTFIX CHRONOS WIRE API (REF=$REF) ========"

# --- Détecter APP_DIR via pm2 ---
detect_app_dir() {
  local cwd=""
  if command -v pm2 >/dev/null 2>&1; then
    cwd="$(pm2 jlist 2>/dev/null | python3 - <<'PY'
import json,sys
try:
  data=json.load(sys.stdin)
except Exception:
  data=[]
for p in data:
  name=str(p.get("name") or "")
  if name in ("la-forge","torinvest-formation") or "forge" in name or "formation" in name:
    env=p.get("pm2_env") or {}
    cwd=env.get("pm_cwd") or env.get("cwd") or ""
    if cwd:
      print(cwd)
      break
PY
)" || true
  fi
  if [[ -n "${cwd:-}" && -f "$cwd/server.js" ]]; then
    echo "$cwd"
    return 0
  fi
  for cand in \
    "${APP_DIR:-}" \
    "$HOME/torinvest-formation" \
    /home/ubuntu/torinvest-formation \
    /var/www/torinvest-formation \
    /opt/torinvest-formation
  do
    [[ -n "$cand" && -f "$cand/server.js" ]] && echo "$cand" && return 0
  done
  return 1
}

APP_DIR="$(detect_app_dir || true)"
if [[ -z "${APP_DIR:-}" ]]; then
  echo "ERREUR: impossible de trouver server.js (pm2 cwd / chemins connus)."
  echo "Lance: pm2 list && pm2 show la-forge | head -40"
  echo "Puis: APP_DIR=/chemin/vers/app bash /tmp/ch-wire.sh"
  exit 1
fi
echo "APP_DIR détecté = $APP_DIR"
SERVER="$APP_DIR/server.js"
echo "PM2 processes:"
pm2 list 2>/dev/null | head -20 || true

mkdir -p \
  "$APP_DIR/server-patches/chronos" \
  "$APP_DIR/public/js" \
  "$APP_DIR/public/css" \
  "$APP_DIR/data/chronos/years" \
  "$APP_DIR/data/chronos/events"

pull() { echo "← $(basename "$2")"; curl -fsSL "$1" -o "$2"; }

echo ""
echo "==> Pull Chronos files into $APP_DIR"
pull "$RAW/deploy/vps/formation-server/routes-chronos.js" "$APP_DIR/server-patches/routes-chronos.js"
pull "$RAW/deploy/vps/formation-server/chronos/config.js" "$APP_DIR/server-patches/chronos/config.js"
pull "$RAW/deploy/vps/formation-server/chronos/store.js" "$APP_DIR/server-patches/chronos/store.js"
pull "$RAW/deploy/vps/formation-server/chronos/seed-2026.js" "$APP_DIR/server-patches/chronos/seed-2026.js"
pull "$RAW/deploy/vps/app-shells/chronos.html" "$APP_DIR/public/chronos.html"
pull "$RAW/la-forge/js/forge-chronos.js" "$APP_DIR/public/js/forge-chronos.js"
pull "$RAW/la-forge/css/forge-chronos.css" "$APP_DIR/public/css/forge-chronos.css"

# Helper attach module (évite de casser server.js avec un gros patch)
cat > "$APP_DIR/server-patches/attach-chronos.js" <<'JS'
"use strict";
/**
 * Attache CHRONOS sur une app Express déjà créée.
 * Usage dans server.js :
 *   require("./server-patches/attach-chronos")(app, { dataDir, requireAuth });
 */
module.exports = function attachChronos(app, opts) {
  opts = opts || {};
  if (!app || typeof app.use !== "function") {
    console.error("[chronos] attach: app invalide");
    return false;
  }
  try {
    const createChronosRouter = require("./routes-chronos");
    app.use(
      createChronosRouter({
        dataDir: opts.dataDir,
        requireAuth: opts.requireAuth,
      })
    );
    console.log("[chronos] router attached");
    return true;
  } catch (e) {
    console.error("[chronos] attach failed:", e && e.message ? e.message : e);
    return false;
  }
};
JS

node --check "$APP_DIR/server-patches/routes-chronos.js"
node --check "$APP_DIR/server-patches/attach-chronos.js"
node -e "require('$APP_DIR/server-patches/routes-chronos'); console.log('OK require')"

echo ""
echo "==> Avant injection — grep chronos dans server.js"
grep -n "chronos\|Chronos" "$SERVER" | head -20 || echo "(aucun)"

BAK="$SERVER.bak.ch-wire.$(date +%s)"
cp -a "$SERVER" "$BAK"
echo "Backup → $BAK"

python3 - "$SERVER" <<'PY'
from pathlib import Path
import re, sys

p = Path(sys.argv[1])
text = p.read_text(encoding="utf-8", errors="replace")
orig = text

# Remove broken half-mounts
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
text = re.sub(
    r"\n?require\([\"']\.\/server-patches\/attach-chronos[\"']\)\([^;]*\);?\n?",
    "\n",
    text,
)

# Resolve dataDir expression from an existing router
data_dir = 'path.join(__dirname, "data")'
m = re.search(
    r"create(?:Masterclass|MacroEdge|Progress|QuantAcademy)Router\(\{\s*dataDir:\s*([^,\n]+)",
    text,
)
if m:
    data_dir = m.group(1).strip()

attach = (
    "\n// --- TORINVEST CHRONOS (auto-attach) ---\n"
    "try {\n"
    '  require("./server-patches/attach-chronos")(app, {\n'
    f"    dataDir: {data_dir},\n"
    "    requireAuth,\n"
    "  });\n"
    "} catch (e) {\n"
    '  console.error("[chronos] attach skipped:", e && e.message ? e.message : e);\n'
    "}\n"
)

# Insert before listen / http.createServer listen / module.exports
inserted = False
for pat in (
    r"\napp\.listen\(",
    r"\nserver\.listen\(",
    r"\nhttpServer\.listen\(",
    r"\nmodule\.exports\s*=",
):
    m = re.search(pat, text)
    if m:
        text = text[: m.start()] + attach + text[m.start() :]
        inserted = True
        print("Attached before", pat.strip())
        break

if not inserted:
    # After last app.use(createXRouter
    lasts = list(re.finditer(r"app\.use\(\s*create\w+Router\([\s\S]*?\}\)\s*\);", text))
    if lasts:
        last = lasts[-1]
        text = text[: last.end()] + attach + text[last.end() :]
        inserted = True
        print("Attached after last create*Router use")

if not inserted:
    text = text + attach
    print("Attached at end of file (fallback)")

text = re.sub(r"\n{4,}", "\n\n\n", text)
p.write_text(text, encoding="utf-8")
if "attach-chronos" not in text:
    print("ERREUR: attach-chronos absent après écriture", file=sys.stderr)
    sys.exit(2)
print("OK — attach-chronos présent dans server.js")
PY

if ! node --check "$SERVER" 2>/tmp/ch-wire-check.err; then
  echo "Syntaxe cassée — rollback"
  cat /tmp/ch-wire-check.err || true
  cp -a "$BAK" "$SERVER"
  exit 3
fi

echo ""
echo "==> Après injection"
grep -n "attach-chronos\|CHRONOS" "$SERVER" | head -20

# Seed
APP_DIR="$APP_DIR" node - <<'NODE' || echo "WARN seed"
const path = require("path");
const app = process.env.APP_DIR;
const { createChronosStore } = require(path.join(app, "server-patches/chronos/store"));
const { buildSeed2026 } = require(path.join(app, "server-patches/chronos/seed-2026"));
console.log("seed", JSON.stringify(buildSeed2026(createChronosStore(path.join(app, "data")))));
NODE

# Restart the exact pm2 app
echo ""
echo "==> Restart PM2"
NAME=""
if pm2 describe la-forge >/dev/null 2>&1; then NAME=la-forge
elif pm2 describe torinvest-formation >/dev/null 2>&1; then NAME=torinvest-formation
fi
if [[ -n "$NAME" ]]; then
  pm2 restart "$NAME" --update-env
else
  pm2 restart all || true
fi
sleep 5

# Discover local port from pm2
PORT="$(pm2 jlist 2>/dev/null | python3 - <<'PY'
import json,sys
try: data=json.load(sys.stdin)
except Exception: data=[]
for p in data:
  env=p.get("pm2_env") or {}
  name=str(p.get("name") or "")
  if name in ("la-forge","torinvest-formation") or "forge" in name:
    port=env.get("PORT") or (env.get("env") or {}).get("PORT") or ""
    if port: print(port); break
PY
)" || true
PORT="${PORT:-3001}"
echo "Probe port=$PORT"

probe() {
  local url="$1"
  curl -sS -o /tmp/ch-probe.body -w "%{http_code}" --max-time 10 "$url" || echo 000
}

LOGIN=$(probe "http://127.0.0.1:${PORT}/login.html")
API=$(probe "http://127.0.0.1:${PORT}/api/chronos/catalog")
MC=$(probe "http://127.0.0.1:${PORT}/api/masterclass/catalog")
PUB=$(probe "https://app.torinvest-trading.com/api/chronos/catalog")

echo "local login.html              → $LOGIN"
echo "local /api/masterclass/catalog → $MC   (attendu 401)"
echo "local /api/chronos/catalog     → $API  (attendu 401/403, PAS 404)"
echo "public /api/chronos/catalog    → $PUB"
echo "body chronos (head):"
head -c 200 /tmp/ch-probe.body 2>/dev/null; echo

if [[ "$LOGIN" != "200" ]]; then
  echo "ROLLBACK — login down"
  cp -a "$BAK" "$SERVER"
  [[ -n "$NAME" ]] && pm2 restart "$NAME"
  exit 5
fi

if [[ "$API" == "404" ]]; then
  echo "ÉCHEC: Chronos toujours 404 en local."
  echo "--- pm2 err ---"
  pm2 logs "${NAME:-la-forge}" --err --lines 40 --nostream 2>/dev/null || true
  echo "--- server.js attach ---"
  grep -n "attach-chronos\|createChronos" "$SERVER" | head -20 || true
  exit 6
fi

echo ""
echo "OK — API Chronos répond HTTP $API"
echo "→ Ctrl+Shift+R https://app.torinvest-trading.com/chronos.html"
echo "======== DONE ========"
