#!/usr/bin/env bash
# Force le menu header unique (drawer) — plus de panneau Rubriques doublé.
# Sur le VPS UNIQUEMENT :
#   curl -fsSL "https://raw.githubusercontent.com/torinvest/torinvest/main/deploy/vps/HOTFIX-DASHBOARD-MENU-NOW.sh" -o /tmp/menu-hotfix.sh && bash /tmp/menu-hotfix.sh
# Ou depuis cette branche :
#   REF=cursor/dashboard-nav-simplify-691a bash /tmp/menu-hotfix.sh
set -euo pipefail

APP_DIR="${APP_DIR:-$HOME/torinvest-formation}"
REF="${1:-${TORINVEST_DEPLOY_REF:-main}}"
RAW="https://raw.githubusercontent.com/torinvest/torinvest/${REF}"
STAMP="$(date +%s)"

echo "======== HOTFIX DASHBOARD MENU NOW ========"
echo "APP_DIR=$APP_DIR"
echo "REF=$REF"
echo "pwd=$(pwd)"
echo "user=$(whoami)"

if [[ ! -d "$APP_DIR/public" ]]; then
  echo "ERREUR: $APP_DIR/public introuvable"
  echo "Cherche l'app :"
  ls -la "$HOME" 2>/dev/null || true
  find "$HOME" -maxdepth 3 -type d -name public 2>/dev/null | head -20 || true
  exit 1
fi

mkdir -p "$APP_DIR/public/js" "$APP_DIR/public/css" "$APP_DIR/public/img"
BAK="$APP_DIR/public/.bak-menu-$STAMP"
mkdir -p "$BAK"
cp -a "$APP_DIR/public/dashboard.html" "$BAK/" 2>/dev/null || true
cp -a "$APP_DIR/public/js/forge-brand.js" "$BAK/" 2>/dev/null || true
cp -a "$APP_DIR/public/css/main.css" "$BAK/" 2>/dev/null || true
echo "Backup → $BAK"

pull() {
  local url="$1"
  local dest="$2"
  echo "← $(basename "$dest")"
  curl -fsSL "$url" -o "$dest"
}

pull "$RAW/deploy/vps/app-shells/dashboard.html" "$APP_DIR/public/dashboard.html"
pull "$RAW/la-forge/js/forge-brand.js" "$APP_DIR/public/js/forge-brand.js"
pull "$RAW/la-forge/js/forge-onboarding.js" "$APP_DIR/public/js/forge-onboarding.js"
pull "$RAW/la-forge/js/forge-ecosystem-guide.js" "$APP_DIR/public/js/forge-ecosystem-guide.js"
pull "$RAW/la-forge/js/masterclass-data.js" "$APP_DIR/public/js/masterclass-data.js" || true
pull "$RAW/la-forge/js/forge-ecosystem-hours.js" "$APP_DIR/public/js/forge-ecosystem-hours.js" || true
pull "$RAW/la-forge/js/course-data.js" "$APP_DIR/public/js/course-data.js" || true
pull "$RAW/la-forge/css/main.css" "$APP_DIR/public/css/main.css"
pull "$RAW/la-forge/img/torinvest-logo-full.png" "$APP_DIR/public/img/torinvest-logo-full.png" || true
pull "$RAW/la-forge/img/krm-icon-64.png" "$APP_DIR/public/img/krm-icon-64.png" || true
pull "$RAW/la-forge/img/krm-icon-128.png" "$APP_DIR/public/img/krm-icon-128.png" || true
pull "$RAW/la-forge/img/krm-logo-480.png" "$APP_DIR/public/img/krm-logo-480.png" || true
pull "$RAW/la-forge/img/krm-coin-640.jpg" "$APP_DIR/public/img/krm-coin-640.jpg" || true
cp "$APP_DIR/public/img/torinvest-logo-full.png" "$APP_DIR/public/img/forge-logo.png" 2>/dev/null || true

echo ""
echo "==> Vérification locale"
FAIL=0
grep -q 'dashdense1\|dashcompact2\|menuclean7\|menuclean6\|menuclean5\|menuclean4' "$APP_DIR/public/dashboard.html" && echo "  OK cachebust" || { echo "  FAIL cachebust"; FAIL=1; }
grep -q 'eco-guide--dense\|forge-next-card--dense\|forgeRankPulse' "$APP_DIR/public/css/main.css" && echo "  OK dense anim css" || { echo "  FAIL dense anim css"; FAIL=1; }
grep -q 'eco-guide-shell' "$APP_DIR/public/js/forge-ecosystem-guide.js" && grep -q 'forge-next-card--dense' "$APP_DIR/public/js/forge-onboarding.js" && echo "  OK dense js" || { echo "  FAIL dense js"; FAIL=1; }
grep -q 'dash-compact\|dash-page' "$APP_DIR/public/dashboard.html" && echo "  OK dash compact" || { echo "  FAIL dash compact"; FAIL=1; }
grep -q '300 h\|forge-ecosystem-hours' "$APP_DIR/public/dashboard.html" && echo "  OK ~300 h" || { echo "  FAIL ~300 h"; FAIL=1; }
grep -q 'dash-compact .dash-grid\|body.dash-compact' "$APP_DIR/public/css/main.css" && echo "  OK compact css" || { echo "  FAIL compact css"; FAIL=1; }
grep -q 'FORGE_ECOSYSTEM_HOURS' "$APP_DIR/public/js/forge-ecosystem-hours.js" 2>/dev/null && echo "  OK ecosystem hours js" || { echo "  FAIL ecosystem hours js"; FAIL=1; }
grep -q 'Parcours' "$APP_DIR/public/js/forge-brand.js" && grep -q 'masterclass.html' "$APP_DIR/public/js/forge-brand.js" && echo "  OK Masterclass menu" || { echo "  FAIL Masterclass"; FAIL=1; }
grep -q 'forge-ambient > .forge-nav-drawer' "$APP_DIR/public/css/main.css" && echo "  OK ambient drawer override" || { echo "  FAIL ambient override"; FAIL=1; }
grep -q 'dash-nav-hint\|Menu</strong>' "$APP_DIR/public/dashboard.html" && echo "  OK hint Menu" || { echo "  FAIL hint"; FAIL=1; }
! grep -q 'dash-rail\|Rubriques' "$APP_DIR/public/dashboard.html" && echo "  OK sans Rubriques" || { echo "  FAIL encore Rubriques/dash-rail"; FAIL=1; }
grep -q 'appendChild(drawer)\|forge-nav-drawer-close' "$APP_DIR/public/js/forge-brand.js" && echo "  OK drawer body" || { echo "  FAIL forge-brand"; FAIL=1; }
grep -q 'forge-nav-drawer\|dash-nav-hint' "$APP_DIR/public/css/main.css" && echo "  OK main.css" || { echo "  FAIL main.css"; FAIL=1; }

if [[ "$FAIL" -ne 0 ]]; then
  echo "ÉCHEC vérif — restauration backup"
  cp -a "$BAK/dashboard.html" "$APP_DIR/public/dashboard.html" 2>/dev/null || true
  cp -a "$BAK/forge-brand.js" "$APP_DIR/public/js/forge-brand.js" 2>/dev/null || true
  cp -a "$BAK/main.css" "$APP_DIR/public/css/main.css" 2>/dev/null || true
  exit 2
fi

touch "$APP_DIR/public/dashboard.html" "$APP_DIR/public/js/forge-brand.js" "$APP_DIR/public/css/main.css"
if command -v pm2 >/dev/null 2>&1; then
  pm2 reload all --update-env 2>/dev/null || pm2 restart all 2>/dev/null || true
fi

echo ""
echo "OK — fichiers à jour dans $APP_DIR/public"
echo "→ Ctrl+Shift+R (ou fenêtre privée) :"
echo "  https://app.torinvest-trading.com/dashboard.html"
echo "Tu dois voir : barre haute (Dashboard · Journal · Menu) — un seul panneau au clic Menu"
echo "======== DONE ========"
