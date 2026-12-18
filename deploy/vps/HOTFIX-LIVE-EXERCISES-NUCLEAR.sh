#!/usr/bin/env bash
# Recovery 502 — restore server.js sain + redémarrage (priorité login=200).
set +e
APP_DIR="${APP_DIR:-$HOME/torinvest-formation}"
SERVER="$APP_DIR/server.js"
cd "$APP_DIR" || exit 1
echo "======== NUCLEAR 502 RECOVERY ========"
echo "APP=$APP_DIR HOST=$(hostname)"

echo "==> PM2 status"
pm2 describe la-forge 2>/dev/null | egrep 'status|restarts|script path|error log|out log|pid|unstable' || pm2 list

echo "==> Error log (80 lignes)"
pm2 logs la-forge --err --lines 80 --nostream 2>/dev/null || true

echo "==> Boot test (5s) — erreur réelle"
timeout 5 node "$SERVER" 2>&1 | tail -n 60 || true

echo "==> Backups dispo"
ls -lt server.js.bak* 2>/dev/null | head -15 || echo "(aucun bak)"

cp -a "$SERVER" "$SERVER.bak.before-nuclear.$(date +%s)" 2>/dev/null || true

# 1) Strip live-exercises + repair classic broken path.join wire
python3 - "$SERVER" <<'PY'
import pathlib, re, sys
p = pathlib.Path(sys.argv[1])
src = p.read_text(encoding="utf-8")
orig = src
src = re.sub(r'\n?const createLiveExercisesRouter = require\(["\']\./server-patches/routes-live-exercises["\']\);\s*', '\n', src)
src = re.sub(r'\n?app\.use\(\s*createLiveExercisesRouter\(\{[\s\S]*?\}\)\s*\);\s*', '\n', src)
src = re.sub(r'\n?[^\n]*createLiveExercisesRouter[^\n]*\n', '\n', src)
# classic broken wire
src = re.sub(
    r'(create(?:Calendar|Progress|ChartExercises|LiveExercises|SwingAnalyses|CoachingFiches|ModuleQa|JournalTrades|MacroEdge|Masterclass|Chronos)Router\(\{\s*dataDir:\s*path\.join\(__dirname,)\s*requireAuth,',
    r'\1 "data"),\n    requireAuth,',
    src,
)
if src != orig:
    p.write_text(src, encoding="utf-8")
    print("OK: server.js patché (strip/repair)")
else:
    print("INFO: pas de motif live-exercises/wire cassé trouvé")
PY

ok=0
if node --check "$SERVER" 2>/tmp/lex-check.err; then
  echo "OK syntaxe server.js actuel"
  ok=1
else
  echo "FAIL syntaxe actuelle:"
  cat /tmp/lex-check.err
fi

# 2) Si toujours invalide OU on force restore depuis baks qui passent node --check
if [[ "$ok" -ne 1 ]]; then
  echo "==> Cherche un backup syntaxiquement valide"
  restored=""
  for f in $(ls -t server.js.bak* 2>/dev/null); do
    # skip very recent nuclear copies
    case "$f" in *before-nuclear*|*.nuclear.*) continue ;; esac
    if node --check "$f" 2>/dev/null; then
      cp -a "$f" "$SERVER"
      echo "RESTORED $f"
      restored="$f"
      ok=1
      break
    else
      echo "skip (syntax bad): $f"
    fi
  done
  if [[ -z "$restored" ]]; then
    echo "ERREUR: aucun backup valide"
    exit 1
  fi
fi

# 3) Strip again after restore (bak might still contain live-exercises)
python3 - "$SERVER" <<'PY'
import pathlib, re, sys
p = pathlib.Path(sys.argv[1])
src = p.read_text(encoding="utf-8")
src2 = re.sub(r'\n?const createLiveExercisesRouter = require\(["\']\./server-patches/routes-live-exercises["\']\);\s*', '\n', src)
src2 = re.sub(r'\n?app\.use\(\s*createLiveExercisesRouter\(\{[\s\S]*?\}\)\s*\);\s*', '\n', src2)
src2 = re.sub(r'\n?[^\n]*createLiveExercisesRouter[^\n]*\n', '\n', src2)
if src2 != src:
    p.write_text(src2, encoding="utf-8")
    print("OK: live-exercises retiré après restore")
node_ok = True
PY
node --check "$SERVER" || { echo "FAIL check final"; exit 1; }

echo "==> Restart PM2"
pm2 restart la-forge --update-env || pm2 restart torinvest-formation --update-env
sleep 6
pm2 describe la-forge 2>/dev/null | egrep 'status|restarts|unstable|pid' || true

echo "==> Smoke"
echo -n "local 3001: "; curl -sS -o /dev/null -w "%{http_code}\n" --max-time 8 http://127.0.0.1:3001/login.html || echo ERR
echo -n "public login: "; curl -sS -o /dev/null -w "%{http_code}\n" --max-time 12 https://app.torinvest-trading.com/login.html || echo ERR

if ! curl -sS -o /dev/null -w "%{http_code}" --max-time 12 https://app.torinvest-trading.com/login.html | grep -q 200; then
  echo "==== ENCORE DOWN — erreur boot ===="
  timeout 6 node "$SERVER" 2>&1 | tail -n 80 || true
  pm2 logs la-forge --err --lines 40 --nostream || true
  exit 1
fi
echo "OK — login répond 200"
