#!/usr/bin/env bash
# Recovery 502 — cause réelle: createQuantAcademyRouter is not a function
# (export { fn } + require sans destructuring). Strip lex en bonus.
set +e
APP_DIR="${APP_DIR:-$HOME/torinvest-formation}"
SERVER="$APP_DIR/server.js"
QUANT="$APP_DIR/server-patches/routes-quant-academy.js"
REF="${REF:-cursor/hotfix-502-nuclear2-691a}"
RAW="https://raw.githubusercontent.com/torinvest/torinvest/${REF}"
cd "$APP_DIR" || exit 1

echo "======== NUCLEAR 502 (quant require) ========"
echo "APP=$APP_DIR REF=$REF HOST=$(hostname)"

echo "==> Error log"
pm2 logs la-forge --err --lines 30 --nostream 2>/dev/null | tail -n 40 || true

cp -a "$SERVER" "$SERVER.bak.nuclear.$(date +%s)" 2>/dev/null || true

# 1) Dual-export sur le module Quant (corrige le crash même sans toucher server.js)
mkdir -p "$APP_DIR/server-patches"
if curl -fsSL "$RAW/deploy/vps/formation-server/routes-quant-academy.js" -o "$QUANT.tmp" 2>/dev/null; then
  mv "$QUANT.tmp" "$QUANT"
  echo "OK: routes-quant-academy.js pullé (dual-export)"
elif [[ -f "$QUANT" ]]; then
  python3 - "$QUANT" <<'PY'
from pathlib import Path
import sys
p = Path(sys.argv[1])
src = p.read_text(encoding="utf-8")
if "module.exports = createQuantAcademyRouter;" in src and "module.exports.createQuantAcademyRouter" in src:
    print("OK: dual-export déjà en place")
else:
    import re
    src2 = re.sub(
        r"module\.exports\s*=\s*\{\s*createQuantAcademyRouter\s*\}\s*;?",
        "module.exports = createQuantAcademyRouter;\nmodule.exports.createQuantAcademyRouter = createQuantAcademyRouter;",
        src,
        count=1,
    )
    if src2 == src:
        # append dual if bare named export missing
        if "module.exports = createQuantAcademyRouter" not in src:
            src2 = src.rstrip() + "\nmodule.exports = createQuantAcademyRouter;\nmodule.exports.createQuantAcademyRouter = createQuantAcademyRouter;\n"
    p.write_text(src2, encoding="utf-8")
    print("OK: dual-export patché localement")
PY
else
  echo "WARN: pas de routes-quant-academy.js — quant peut être absent"
fi

# 2) server.js: force destructuring OU laisse tel quel (dual-export couvre les deux)
python3 - "$SERVER" <<'PY'
import pathlib, re, sys
p = pathlib.Path(sys.argv[1])
src = p.read_text(encoding="utf-8")
orig = src

# Non-destructured → destructured (safe even with dual-export)
src, n = re.subn(
    r'(?:const|let|var)\s+createQuantAcademyRouter\s*=\s*require\((["\'])\.\/server-patches\/routes-quant-academy\1\)\s*;',
    r'const { createQuantAcademyRouter } = require("./server-patches/routes-quant-academy");',
    src,
)
if n:
    print(f"OK: require quant destructuré ({n})")

# Strip live-exercises
before = src
src = re.sub(r'\n?const createLiveExercisesRouter = require\(["\']\./server-patches/routes-live-exercises["\']\);\s*', '\n', src)
src = re.sub(r'\n?app\.use\(\s*createLiveExercisesRouter\(\{[\s\S]*?\}\)\s*\);\s*', '\n', src)
src = re.sub(r'\n?[^\n]*createLiveExercisesRouter[^\n]*\n', '\n', src)
if src != before:
    print("OK: live-exercises strip")
else:
    print("INFO: pas de live-exercises à strip")

# classic broken path.join wire
src = re.sub(
    r'(create(?:Calendar|Progress|ChartExercises|SwingAnalyses|CoachingFiches|ModuleQa|JournalTrades|MacroEdge|Masterclass|Chronos|QuantAcademy)Router\(\{\s*dataDir:\s*path\.join\(__dirname,)\s*requireAuth,',
    r'\1 "data"),\n    requireAuth,',
    src,
)

if src != orig:
    p.write_text(src, encoding="utf-8")
    print("OK: server.js écrit")
else:
    print("INFO: server.js inchangé (dual-export suffit)")

for i, line in enumerate(src.splitlines(), 1):
    if "routes-quant-academy" in line or ("createQuantAcademyRouter" in line and "require" in line):
        print(f"  L{i}: {line.strip()}")
PY

# 3) Verify module loads as a function
if [[ -f "$QUANT" ]]; then
  node -e "
    const m = require('$QUANT');
    const fn = typeof m === 'function' ? m : m.createQuantAcademyRouter;
    if (typeof fn !== 'function') { console.error('FAIL: quant export not a function', m); process.exit(1); }
    console.log('OK: createQuantAcademyRouter typeof', typeof fn);
  " || { echo "FAIL quant module"; exit 1; }
fi

node --check "$SERVER" || { echo "FAIL syntaxe server.js"; exit 1; }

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
