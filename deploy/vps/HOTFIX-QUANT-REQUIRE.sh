#!/usr/bin/env bash
# Fix immédiat: TypeError: createQuantAcademyRouter is not a function
# Sur le VPS:
#   curl -fsSL "https://raw.githubusercontent.com/torinvest/torinvest/cursor/hotfix-502-nuclear2-691a/deploy/vps/HOTFIX-QUANT-REQUIRE.sh" -o /tmp/qreq.sh && bash /tmp/qreq.sh
set +e
APP_DIR="${APP_DIR:-$HOME/torinvest-formation}"
QUANT="$APP_DIR/server-patches/routes-quant-academy.js"
SERVER="$APP_DIR/server.js"
cd "$APP_DIR" || exit 1

echo "======== HOTFIX QUANT REQUIRE ========"
cp -a "$SERVER" "$SERVER.bak.qreq.$(date +%s)" 2>/dev/null || true

# Dual-export (callable + named)
if [[ -f "$QUANT" ]]; then
  python3 - "$QUANT" <<'PY'
from pathlib import Path
import re, sys
p = Path(sys.argv[1])
src = p.read_text(encoding="utf-8")
if "module.exports = createQuantAcademyRouter;" in src and "module.exports.createQuantAcademyRouter" in src:
    print("OK dual-export déjà là")
else:
    src2, n = re.subn(
        r"module\.exports\s*=\s*\{\s*createQuantAcademyRouter\s*\}\s*;?",
        "module.exports = createQuantAcademyRouter;\nmodule.exports.createQuantAcademyRouter = createQuantAcademyRouter;",
        src,
        count=1,
    )
    if n == 0 and "module.exports = createQuantAcademyRouter" not in src:
        src2 = src.rstrip() + "\nmodule.exports = createQuantAcademyRouter;\nmodule.exports.createQuantAcademyRouter = createQuantAcademyRouter;\n"
    p.write_text(src2, encoding="utf-8")
    print("OK dual-export écrit")
PY
else
  echo "ERREUR: $QUANT manquant"
  exit 1
fi

# server.js destructuring (bonus)
python3 - "$SERVER" <<'PY'
from pathlib import Path
import re, sys
p = Path(sys.argv[1])
src = p.read_text(encoding="utf-8")
src2, n = re.subn(
    r'(?:const|let|var)\s+createQuantAcademyRouter\s*=\s*require\((["\'])\.\/server-patches\/routes-quant-academy\1\)\s*;',
    'const { createQuantAcademyRouter } = require("./server-patches/routes-quant-academy");',
    src,
)
if n:
    p.write_text(src2, encoding="utf-8")
    print(f"OK server.js destructuré ({n})")
else:
    print("INFO server.js require déjà OK ou absent")
PY

node -e "
  const m = require('$QUANT');
  const fn = typeof m === 'function' ? m : m && m.createQuantAcademyRouter;
  if (typeof fn !== 'function') { console.error('FAIL', m); process.exit(1); }
  console.log('OK typeof', typeof fn);
"
node --check "$SERVER" || exit 1

pm2 restart la-forge --update-env
sleep 5
echo -n "local: "; curl -sS -o /dev/null -w "%{http_code}\n" --max-time 8 http://127.0.0.1:3001/login.html || echo ERR
echo -n "login: "; curl -sS -o /dev/null -w "%{http_code}\n" --max-time 12 https://app.torinvest-trading.com/login.html || echo ERR
