#!/usr/bin/env bash
# Recovery 502 — Quant Academy require cassé + strip live-exercises.
# Cause vue en live: TypeError: createQuantAcademyRouter is not a function
set +e
APP_DIR="${APP_DIR:-$HOME/torinvest-formation}"
SERVER="$APP_DIR/server.js"
cd "$APP_DIR" || exit 1
echo "======== NUCLEAR 502 (quant + lex) ========"
echo "APP=$APP_DIR"

echo "==> Error log"
pm2 logs la-forge --err --lines 40 --nostream 2>/dev/null || true

cp -a "$SERVER" "$SERVER.bak.nuclear.$(date +%s)"

python3 - "$SERVER" <<'PY'
import pathlib, re, sys
p = pathlib.Path(sys.argv[1])
src = p.read_text(encoding="utf-8")
orig = src

# Fix: module.exports = { createQuantAcademyRouter } → need destructuring
src = src.replace(
    'const createQuantAcademyRouter = require("./server-patches/routes-quant-academy");',
    'const { createQuantAcademyRouter } = require("./server-patches/routes-quant-academy");',
)
src = src.replace(
    "const createQuantAcademyRouter = require('./server-patches/routes-quant-academy');",
    "const { createQuantAcademyRouter } = require('./server-patches/routes-quant-academy');",
)

# Strip live-exercises (optional / broken mounts)
src = re.sub(r'\n?const createLiveExercisesRouter = require\(["\']\./server-patches/routes-live-exercises["\']\);\s*', '\n', src)
src = re.sub(r'\n?app\.use\(\s*createLiveExercisesRouter\(\{[\s\S]*?\}\)\s*\);\s*', '\n', src)
src = re.sub(r'\n?[^\n]*createLiveExercisesRouter[^\n]*\n', '\n', src)

# classic broken path.join wire
src = re.sub(
    r'(create(?:Calendar|Progress|ChartExercises|SwingAnalyses|CoachingFiches|ModuleQa|JournalTrades|MacroEdge|Masterclass|Chronos|QuantAcademy)Router\(\{\s*dataDir:\s*path\.join\(__dirname,)\s*requireAuth,',
    r'\1 "data"),\n    requireAuth,',
    src,
)

if src != orig:
    p.write_text(src, encoding="utf-8")
    print("OK: server.js patché")
else:
    print("WARN: aucun changement (déjà OK ?)")

# show quant require line
for i, line in enumerate(src.splitlines(), 1):
    if "routes-quant-academy" in line or "createQuantAcademyRouter" in line and "require" in line:
        print(f"  L{i}: {line.strip()}")
PY

# Also ensure routes file exports function OR keep destructuring
if [[ -f server-patches/routes-quant-academy.js ]]; then
  if grep -q 'module.exports = { createQuantAcademyRouter }' server-patches/routes-quant-academy.js; then
    echo "OK routes-quant-academy exporte { createQuantAcademyRouter } — destructuring requis"
  fi
fi

node --check "$SERVER" || { echo "FAIL syntaxe"; exit 1; }

echo "==> Restart"
pm2 restart la-forge --update-env
sleep 6
pm2 describe la-forge 2>/dev/null | egrep 'status|restarts|unstable|pid' || true

echo -n "local: "; curl -sS -o /dev/null -w "%{http_code}\n" --max-time 8 http://127.0.0.1:3001/login.html || echo ERR
echo -n "login: "; curl -sS -o /dev/null -w "%{http_code}\n" --max-time 12 https://app.torinvest-trading.com/login.html || echo ERR

CODE=$(curl -sS -o /dev/null -w "%{http_code}" --max-time 12 https://app.torinvest-trading.com/login.html || echo 000)
if [[ "$CODE" != "200" ]]; then
  echo "==== encore down — boot error ===="
  timeout 6 node "$SERVER" 2>&1 | tail -n 50
  exit 1
fi
echo "OK — login=$CODE"
