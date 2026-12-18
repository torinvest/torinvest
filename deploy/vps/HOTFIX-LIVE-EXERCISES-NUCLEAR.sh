#!/usr/bin/env bash
# Recovery 502 — retire live-exercises du server.js et redémarre (sans le remonter).
set -euo pipefail
APP_DIR="${APP_DIR:-$HOME/torinvest-formation}"
SERVER="$APP_DIR/server.js"
cd "$APP_DIR"
echo "APP=$APP_DIR"
pm2 describe la-forge 2>/dev/null | egrep 'status|restarts|script path|error log|out log|pid' || true
echo "---- err log tail ----"
ERR=$(pm2 describe la-forge 2>/dev/null | awk -F'│' '/error log path/{gsub(/ /,"",$2); print $2}' | head -1)
[[ -n "$ERR" && -f "$ERR" ]] && tail -n 80 "$ERR" || pm2 logs la-forge --err --lines 80 --nostream || true
echo "---- strip live-exercises ----"
cp -a "$SERVER" "$SERVER.bak.nuclear.$(date +%s)"
python3 - "$SERVER" <<'PY'
import pathlib, re, sys
p = pathlib.Path(sys.argv[1])
src = p.read_text(encoding="utf-8")
orig = src
src = re.sub(r'\n?const createLiveExercisesRouter = require\(["\']\./server-patches/routes-live-exercises["\']\);\s*', '\n', src)
src = re.sub(r'\n?app\.use\(\s*createLiveExercisesRouter\(\{[\s\S]*?\}\)\s*\);\s*', '\n', src)
# also broken partial mounts
src = re.sub(r'\n?[^\n]*createLiveExercisesRouter[^\n]*\n', '\n', src)
if src == orig:
    print("WARN: aucun createLiveExercisesRouter trouvé — on teste quand même le boot")
else:
    p.write_text(src, encoding="utf-8")
    print("OK: live-exercises retiré de server.js")
PY
node --check "$SERVER"
# If check fails, restore oldest recent bak that checks OK
if ! node --check "$SERVER" 2>/dev/null; then
  echo "check fail — try backups"
  for f in $(ls -t server.js.bak* 2>/dev/null | head -20); do
    echo "try $f"
    if node --check "$f" 2>/dev/null; then
      cp -a "$f" "$SERVER"
      echo "restored $f"
      break
    fi
  done
  node --check "$SERVER"
fi
pm2 restart la-forge --update-env
sleep 5
pm2 describe la-forge | egrep 'status|restarts|unstable' || true
curl -sS -o /dev/null -w "login=%{http_code}\n" --max-time 12 https://app.torinvest-trading.com/login.html || true
curl -sS -o /dev/null -w "local=%{http_code}\n" --max-time 8 http://127.0.0.1:3001/login.html || true
