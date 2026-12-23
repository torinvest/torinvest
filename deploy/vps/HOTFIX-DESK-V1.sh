#!/usr/bin/env bash
# TORINVEST DESK V1 — cockpit, collecte, rapport 7h, archives, admin.
# Ne pas lancer en production sans accord explicite.
#
# Sur le VPS formation :
#   SHA=<branch|sha> bash <(curl -fsSL "https://raw.githubusercontent.com/torinvest/torinvest/$SHA/deploy/vps/HOTFIX-DESK-V1.sh?v=$(date +%s)")
set -euo pipefail
SHA="${SHA:-main}"
APP_DIR="${1:-$HOME/torinvest-formation}"
RAW="https://raw.githubusercontent.com/torinvest/torinvest/${SHA}"
BUST="v=$(date +%s)"

fetch() {
  curl -fsSL -H "Cache-Control: no-cache" -H "Pragma: no-cache" "$1?${BUST}" -o "$2"
}

echo "==> DESK V1 → $APP_DIR (SHA=$SHA)"
mkdir -p "$APP_DIR/public/js" "$APP_DIR/public/css" "$APP_DIR/server-patches/desk"

fetch "$RAW/deploy/vps/app-shells/desk.html" "$APP_DIR/public/desk.html"
fetch "$RAW/deploy/vps/app-shells/dashboard.html" "$APP_DIR/public/dashboard.html"
fetch "$RAW/la-forge/js/forge-brand.js" "$APP_DIR/public/js/forge-brand.js"
fetch "$RAW/la-forge/js/forge-desk.js" "$APP_DIR/public/js/forge-desk.js"
fetch "$RAW/la-forge/css/forge-desk.css" "$APP_DIR/public/css/forge-desk.css"
fetch "$RAW/deploy/vps/formation-server/routes-desk.js" "$APP_DIR/server-patches/routes-desk.js"
for f in config.js http.js store.js sessions.js connectors.js collect.js charts.js report.js ai.js scheduler.js japan-intel.js discord.js; do
  fetch "$RAW/deploy/vps/formation-server/desk/$f" "$APP_DIR/server-patches/desk/$f"
done
fetch "$RAW/deploy/vps/wire-formation-server-patches.js" "$APP_DIR/wire-formation-server-patches.js"

node "$APP_DIR/wire-formation-server-patches.js" "$APP_DIR"

if command -v pm2 >/dev/null 2>&1; then
  pm2 restart la-forge --update-env || pm2 restart torinvest-formation --update-env || true
fi

grep -q 'TORINVEST DESK' "$APP_DIR/public/js/forge-brand.js" && echo "OK nav Desk"
grep -q 'createDeskRouter' "$APP_DIR/server.js" && echo "OK server.js Desk" || echo "WARN wire Desk — vérifier server.js"
test -f "$APP_DIR/public/desk.html" && echo "OK desk.html"
grep -q 'describeAiPayload' "$APP_DIR/server-patches/desk/ai.js" && echo "OK ai.js parse 200" || {
  echo "FAIL ai.js encore ancien — GitHub raw a servi un cache"
  exit 1
}
grep -q 'ÉLÈVE de La Forge' "$APP_DIR/server-patches/desk/ai.js" && echo "OK rapport élève" || {
  echo "FAIL ai.js sans consigne élève — GitHub raw a servi un cache"
  exit 1
}
grep -q 'renderReportHtml' "$APP_DIR/public/js/forge-desk.js" && echo "OK lecture rapport" || {
  echo "FAIL forge-desk.js sans rendu markdown"
  exit 1
}
grep -q 'reasoning_effort' "$APP_DIR/server-patches/desk/ai.js" && echo "OK lecture Mistral Large" || {
  echo "FAIL ai.js sans lecture des blocs Mistral"
  exit 1
}
grep -q 'studentAiError' "$APP_DIR/public/js/forge-desk.js" && echo "OK erreur IA lisible" || {
  echo "FAIL forge-desk.js affiche encore la réponse brute"
  exit 1
}
grep -q 'fetchEia' "$APP_DIR/server-patches/desk/connectors.js" && echo "OK connecteur EIA" || {
  echo "FAIL connectors.js sans lecture EIA"
  exit 1
}
grep -q 'renderCatalyst' "$APP_DIR/public/js/forge-desk.js" && echo "OK départements alimentés" || {
  echo "FAIL forge-desk.js sans départements alimentés"
  exit 1
}
grep -q 'desk-radar' "$APP_DIR/public/css/forge-desk.css" && echo "OK radar visuel" || {
  echo "FAIL forge-desk.css sans radar visuel"
  exit 1
}
grep -q 'buildReportCharts' "$APP_DIR/server-patches/desk/charts.js" && echo "OK graphiques rapport" || {
  echo "FAIL charts.js absent"
  exit 1
}
grep -q 'renderReportCharts' "$APP_DIR/public/js/forge-desk.js" && echo "OK affichage graphiques" || {
  echo "FAIL forge-desk.js sans graphiques or et dollar"
  exit 1
}
grep -q 'Rapport du matin' "$APP_DIR/server-patches/desk/config.js" && echo "OK menus élève" || {
  echo "FAIL config.js encore en anglais"
  exit 1
}
grep -q 'renderToday' "$APP_DIR/public/js/forge-desk.js" && echo "OK lecture élève" || {
  echo "FAIL forge-desk.js sans page Aujourd’hui"
  exit 1
}
grep -q 'desk-path' "$APP_DIR/public/css/forge-desk.css" && echo "OK parcours visuel" || {
  echo "FAIL forge-desk.css sans parcours de lecture"
  exit 1
}
grep -q 'liveSessions' "$APP_DIR/public/js/forge-desk.js" && echo "OK séances en direct" || {
  echo "FAIL forge-desk.js fige encore la séance de la collecte"
  exit 1
}
grep -q 'renderMacroIntel' "$APP_DIR/public/js/forge-desk.js" && echo "OK intelligence macro" || {
  echo "FAIL forge-desk.js sans intelligence macro"
  exit 1
}
grep -q 'desk-change' "$APP_DIR/public/css/forge-desk.css" && echo "OK blocs visibles" || {
  echo "FAIL forge-desk.css sans blocs visibles"
  exit 1
}
grep -q 'desk-dayboard' "$APP_DIR/public/js/forge-desk.js" && echo "OK page du jour" || {
  echo "FAIL forge-desk.js sans rendez-vous du jour"
  exit 1
}
grep -q 'refreshQuotes' "$APP_DIR/server-patches/desk/collect.js" && echo "OK cours de séance" || {
  echo "FAIL collect.js sans reprise des cours"
  exit 1
}
grep -q 'desk-jp-ask' "$APP_DIR/public/css/forge-desk.css" && echo "OK page Japon lisible" || {
  echo "FAIL forge-desk.css sans lecture rapide Japon"
  exit 1
}
grep -q 'collecte Japon trop longue' "$APP_DIR/server-patches/desk/japan-intel.js" && echo "OK collecte Japon bornée" || {
  echo "FAIL japan-intel.js peut encore bloquer la page"
  exit 1
}
test -f "$APP_DIR/server-patches/desk/japan-intel.js" && echo "OK japan-intel.js" || {
  echo "FAIL japan-intel.js absent"
  exit 1
}
grep -q 'Asie' "$APP_DIR/server-patches/desk/sessions.js" && echo "OK horaires Sydney et Asie" || {
  echo "FAIL sessions.js sans séance Asie"
  exit 1
}
grep -q 'publishReportToDiscord' "$APP_DIR/server-patches/desk/discord.js" && echo "OK rapport Discord" || {
  echo "FAIL discord.js absent"
  exit 1
}
grep -q 'À faire aujourd’hui' "$APP_DIR/server-patches/desk/report.js" && echo "OK rapport lisible" || {
  echo "FAIL report.js encore illisible — GitHub raw a servi un cache"
  exit 1
}
echo "Hard refresh : https://app.torinvest-trading.com/desk.html"
echo "IA : copie locale du secret Worker (lisible par la-forge, jamais affichée)"
SECRET_DIR="$APP_DIR/data/desk"
SECRET_FILE="$SECRET_DIR/worker-ai.secret"
mkdir -p "$SECRET_DIR"
CFG="/var/www/torinvest/api/config.local.php"
PHP_READ='$f=$argv[1]; if (!is_file($f)) { fwrite(STDERR, "absent\n"); exit(2);} $c=require $f; $s=trim((string)($c["ai_chat_secret"] ?? "")); if ($s==="") $s=trim((string)($c["ai_decision_secret"] ?? "")); if ($s==="") { fwrite(STDERR, "vide\n"); exit(3);} echo $s;'
if sudo -n php -r "$PHP_READ" "$CFG" > "$SECRET_FILE" 2>/tmp/desk-secret.err; then
  chmod 600 "$SECRET_FILE"
  chown "$(id -un):$(id -gn)" "$SECRET_FILE" 2>/dev/null || true
  echo "OK ai_chat_secret copié pour le Desk (non affiché)"
elif php -r "$PHP_READ" "$CFG" > "$SECRET_FILE" 2>/tmp/desk-secret.err; then
  chmod 600 "$SECRET_FILE"
  echo "OK ai_chat_secret copié pour le Desk (non affiché)"
else
  rm -f "$SECRET_FILE"
  echo "WARN secret IA illisible — la-forge tourne sans droit sur config.local.php"
  echo "  détail : $(tr '\n' ' ' < /tmp/desk-secret.err 2>/dev/null)"
fi
rm -f /tmp/desk-secret.err
if command -v pm2 >/dev/null 2>&1; then
  pm2 restart la-forge --update-env || true
fi
