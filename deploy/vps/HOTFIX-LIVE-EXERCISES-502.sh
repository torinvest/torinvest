#!/usr/bin/env bash
# Remonte la-forge après 502 (souvent wire live-exercises).
# Sur le VPS :
#   curl -fsSL "https://raw.githubusercontent.com/torinvest/torinvest/$SHA/deploy/vps/HOTFIX-LIVE-EXERCISES-502.sh" -o /tmp/lex502.sh && SHA=$SHA bash /tmp/lex502.sh

set -euo pipefail

SHA="${SHA:-main}"
RAW="https://raw.githubusercontent.com/torinvest/torinvest/${SHA}"
APP_DIR="${APP_DIR:-$HOME/torinvest-formation}"
TS="$(date +%s)"
SERVER="$APP_DIR/server.js"

echo "======== HOTFIX LIVE-EXERCISES 502 ========"
echo "SHA=$SHA APP=$APP_DIR"

# Résoudre le vrai cwd PM2 si besoin
PM2_CWD="$(pm2 jlist 2>/dev/null | python3 -c '
import json,sys
try: apps=json.load(sys.stdin)
except Exception: apps=[]
for a in apps:
  name=str(a.get("name") or "")
  if name in ("la-forge","formation","torinvest-formation","forge"):
    print((a.get("pm2_env") or {}).get("pm_cwd") or ""); break
' 2>/dev/null || true)"
[[ -n "${PM2_CWD}" && -d "${PM2_CWD}" ]] && APP_DIR="$PM2_CWD" && SERVER="$APP_DIR/server.js"
echo "APP effectif=$APP_DIR"

if [[ ! -f "$SERVER" ]]; then
  echo "ERREUR: $SERVER introuvable"
  exit 1
fi

echo "==> Derniers logs PM2"
pm2 logs la-forge --lines 40 --nostream 2>/dev/null || pm2 logs --lines 40 --nostream 2>/dev/null || true

mkdir -p "$APP_DIR/server-patches" "$APP_DIR/public/js" "$APP_DIR/public/css" "$APP_DIR/deploy/vps"
cp -a "$SERVER" "$SERVER.bak.lex502.$TS"

echo "==> Fichiers live-exercises (clean)"
curl -fsSL "${RAW}/deploy/vps/formation-server/routes-live-exercises.js?${TS}" \
  -o "$APP_DIR/server-patches/routes-live-exercises.js"
curl -fsSL "${RAW}/deploy/vps/app-shells/live-exercises.html?${TS}" \
  -o "$APP_DIR/public/live-exercises.html"
curl -fsSL "${RAW}/la-forge/js/forge-live-exercises.js?${TS}" \
  -o "$APP_DIR/public/js/forge-live-exercises.js"
curl -fsSL "${RAW}/la-forge/css/forge-live-exercises.css?${TS}" \
  -o "$APP_DIR/public/css/forge-live-exercises.css"

echo "==> Réparer / remonter live-exercises dans server.js"
node - "$APP_DIR" <<'NODE'
"use strict";
const fs = require("fs");
const path = require("path");
const { execSync } = require("child_process");

const APP_DIR = process.argv[2];
const serverPath = path.join(APP_DIR, "server.js");
let src = fs.readFileSync(serverPath, "utf8");
const original = src;

function stripLive(s) {
  s = s.replace(/\n?const createLiveExercisesRouter = require\(["']\.\/server-patches\/routes-live-exercises["']\);\s*/g, "\n");
  s = s.replace(/\n?app\.use\(\s*createLiveExercisesRouter\(\{[\s\S]*?\}\)\s*\);\s*/g, "\n");
  return s;
}

src = stripLive(src);

const requireLine =
  'const createLiveExercisesRouter = require("./server-patches/routes-live-exercises");\n';
const useBlock = [
  "app.use(",
  "  createLiveExercisesRouter({",
  '    dataDir: path.join(__dirname, "data"),',
  "    requireAuth,",
  "  })",
  ");",
  "",
].join("\n");

// Insert require after chart-exercises require (or swing)
if (!/createLiveExercisesRouter/.test(src)) {
  if (/createChartExercisesRouter = require/.test(src)) {
    src = src.replace(
      /(const createChartExercisesRouter = require\(["']\.\/server-patches\/routes-chart-exercises["']\);)/,
      "$1\n" + requireLine.trim()
    );
  } else if (/createSwingAnalysesRouter = require/.test(src)) {
    src = src.replace(
      /(const createSwingAnalysesRouter = require\(["']\.\/server-patches\/routes-swing-analyses["']\);)/,
      "$1\n" + requireLine.trim()
    );
  } else {
    console.error("FAIL: point require chart/swing introuvable");
    process.exit(1);
  }
}

if (!/createLiveExercisesRouter\(\{/.test(src)) {
  const cexUse = src.match(/app\.use\(\s*createChartExercisesRouter\(\{[\s\S]*?\}\)\s*\);/m);
  const swaUse = src.match(/app\.use\(\s*createSwingAnalysesRouter\(\{[\s\S]*?\}\)\s*\);/m);
  const anchor = cexUse || swaUse;
  if (!anchor) {
    console.error("FAIL: point app.use chart/swing introuvable");
    process.exit(1);
  }
  src = src.replace(anchor[0], anchor[0] + "\n" + useBlock);
}

if (src === original) {
  console.log("server.js déjà cohérent (réécriture live-exercises)");
} else {
  fs.writeFileSync(serverPath, src);
  console.log("OK server.js réécrit (live-exercises clean)");
}

try {
  execSync("node --check " + JSON.stringify(serverPath), { stdio: "inherit" });
} catch (e) {
  console.error("node --check ÉCHEC — restore backup wire si dispo");
  const dir = path.dirname(serverPath);
  const baks = fs
    .readdirSync(dir)
    .filter((n) => n.startsWith("server.js.bak") && !n.includes("lex502"))
    .map((n) => ({ n, t: fs.statSync(path.join(dir, n)).mtimeMs }))
    .sort((a, b) => b.t - a.t);
  if (!baks.length) process.exit(1);
  const pick = path.join(dir, baks[0].n);
  console.log("Restore:", pick);
  fs.copyFileSync(pick, serverPath);
  execSync("node --check " + JSON.stringify(serverPath), { stdio: "inherit" });
  console.log("WARN: live-exercises retiré — login d’abord, on rewire après");
  process.exit(0);
}

const routes = path.join(APP_DIR, "server-patches", "routes-live-exercises.js");
if (!fs.existsSync(routes)) {
  console.error("FAIL: routes-live-exercises.js absent");
  process.exit(1);
}
try {
  execSync("node --check " + JSON.stringify(routes), { stdio: "inherit" });
} catch (e) {
  console.error("FAIL: routes-live-exercises.js invalide");
  process.exit(1);
}
NODE

echo "==> Restart PM2"
pm2 restart la-forge --update-env || pm2 restart torinvest-formation --update-env
sleep 5
pm2 describe la-forge 2>/dev/null | head -25 || true

echo "==> Smoke"
fail=0
for path in "/login.html" "/live-exercises.html"; do
  code=$(curl -sS -o /dev/null -w "%{http_code}" --max-time 12 \
    "https://app.torinvest-trading.com${path}" || echo ERR)
  echo "  GET $path → $code"
  if [[ "$path" == "/login.html" && "$code" != "200" ]]; then fail=1; fi
  if [[ "$path" == "/live-exercises.html" && "$code" != "302" && "$code" != "200" ]]; then
    echo "  (warn live-exercises $code — login d’abord prioritaire)"
  fi
done

if [[ "$fail" -ne 0 ]]; then
  echo "FAIL: login toujours pas 200 — logs :"
  pm2 logs la-forge --lines 60 --nostream || true
  exit 1
fi

echo "OK — app up ($(date -Is)). login=200"
