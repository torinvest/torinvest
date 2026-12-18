#!/usr/bin/env bash
# Déploie Exercices lives (API + shell + assets) sur le VPS formation.
#   curl -fsSL "https://raw.githubusercontent.com/torinvest/torinvest/$SHA/deploy/vps/HOTFIX-LIVE-EXERCISES.sh" -o /tmp/lex.sh && SHA=$SHA bash /tmp/lex.sh
#
# Ne réécrit PAS tout wire-formation (évite 502). Injection chirurgicale + rollback si login ≠ 200.

set -euo pipefail

SHA="${SHA:-main}"
RAW="https://raw.githubusercontent.com/torinvest/torinvest/${SHA}"
APP_DIR="${APP_DIR:-$HOME/torinvest-formation}"
TS="$(date +%s)"
SERVER="$APP_DIR/server.js"

echo "======== HOTFIX LIVE EXERCISES ========"
echo "SHA=$SHA APP=$APP_DIR"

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

mkdir -p "$APP_DIR/server-patches" "$APP_DIR/public/js" "$APP_DIR/public/css"
cp -a "$SERVER" "$SERVER.bak.lex.$TS"

pull() {
  local src="$1" dest="$2"
  curl -fsSL "${RAW}/${src}?${TS}" -o "$dest"
  echo "  OK $(basename "$dest")"
}

echo "==> Fichiers"
pull deploy/vps/formation-server/routes-live-exercises.js "$APP_DIR/server-patches/routes-live-exercises.js"
pull deploy/vps/app-shells/live-exercises.html "$APP_DIR/public/live-exercises.html"
pull deploy/vps/app-shells/dashboard.html "$APP_DIR/public/dashboard.html"
pull la-forge/js/forge-live-exercises.js "$APP_DIR/public/js/forge-live-exercises.js"
pull la-forge/js/forge-brand.js "$APP_DIR/public/js/forge-brand.js"
pull la-forge/css/forge-live-exercises.css "$APP_DIR/public/css/forge-live-exercises.css"

if curl -fsSL "${RAW}/deploy/vps/formation-server/middleware-require-subscribed.js?${TS}" \
  -o /tmp/mw-lex.js; then
  if grep -q '"/live-exercises.html"' /tmp/mw-lex.js; then
    cp /tmp/mw-lex.js "$APP_DIR/server-patches/middleware-require-subscribed.js"
    echo "  OK middleware-require-subscribed.js"
  fi
fi

echo "==> Injection chirurgicale server.js"
node - "$APP_DIR" <<'NODE'
"use strict";
const fs = require("fs");
const path = require("path");
const { execSync } = require("child_process");
const APP_DIR = process.argv[2];
const serverPath = path.join(APP_DIR, "server.js");
let src = fs.readFileSync(serverPath, "utf8");

src = src.replace(/\n?const createLiveExercisesRouter = require\(["']\.\/server-patches\/routes-live-exercises["']\);\s*/g, "\n");
src = src.replace(/\n?app\.use\(\s*createLiveExercisesRouter\(\{[\s\S]*?\}\)\s*\);\s*/g, "\n");

const requireLine = 'const createLiveExercisesRouter = require("./server-patches/routes-live-exercises");';
const useBlock = [
  "app.use(",
  "  createLiveExercisesRouter({",
  '    dataDir: path.join(__dirname, "data"),',
  "    requireAuth,",
  "  })",
  ");",
].join("\n");

if (/createChartExercisesRouter = require/.test(src)) {
  src = src.replace(
    /(const createChartExercisesRouter = require\(["']\.\/server-patches\/routes-chart-exercises["']\);)/,
    "$1\n" + requireLine
  );
} else if (/createSwingAnalysesRouter = require/.test(src)) {
  src = src.replace(
    /(const createSwingAnalysesRouter = require\(["']\.\/server-patches\/routes-swing-analyses["']\);)/,
    "$1\n" + requireLine
  );
} else {
  console.error("FAIL: require chart/swing introuvable");
  process.exit(1);
}

const cexUse = src.match(/app\.use\(\s*createChartExercisesRouter\(\{[\s\S]*?\}\)\s*\);/m);
const swaUse = src.match(/app\.use\(\s*createSwingAnalysesRouter\(\{[\s\S]*?\}\)\s*\);/m);
const anchor = cexUse || swaUse;
if (!anchor) {
  console.error("FAIL: app.use chart/swing introuvable");
  process.exit(1);
}
if (!/createLiveExercisesRouter\(\{/.test(src)) {
  src = src.replace(anchor[0], anchor[0] + "\n" + useBlock);
}

fs.writeFileSync(serverPath, src);
execSync("node --check " + JSON.stringify(serverPath), { stdio: "inherit" });
execSync(
  "node --check " + JSON.stringify(path.join(APP_DIR, "server-patches/routes-live-exercises.js")),
  { stdio: "inherit" }
);
console.log("OK mount live-exercises");
NODE

echo "==> Restart"
pm2 restart la-forge --update-env || pm2 restart torinvest-formation --update-env
sleep 5

echo "==> Smoke"
login=$(curl -sS -o /dev/null -w "%{http_code}" --max-time 12 \
  "https://app.torinvest-trading.com/login.html" || echo ERR)
lex=$(curl -sS -o /dev/null -w "%{http_code}" --max-time 12 \
  "https://app.torinvest-trading.com/live-exercises.html" || echo ERR)
echo "  login.html → $login"
echo "  live-exercises.html → $lex"

if [[ "$login" != "200" ]]; then
  echo "FAIL login=$login — rollback server.js"
  cp -a "$SERVER.bak.lex.$TS" "$SERVER"
  pm2 restart la-forge --update-env || true
  sleep 4
  pm2 logs la-forge --lines 40 --nostream || true
  exit 1
fi

echo "OK — Exercices lives ($(date -Is))"
echo "→ https://app.torinvest-trading.com/live-exercises.html"
