#!/usr/bin/env bash
# Déploie JS/CSS + shells HTML + patches serveur sur l'app formation (VPS).
#
# Sur le VPS :
#   SHA=<commit> curl -fsSL "https://raw.githubusercontent.com/torinvest/torinvest/${SHA}/deploy/vps/pull-forge-all.sh" | bash
#
# Ou branche :
#   BRANCH=main curl -fsSL .../pull-forge-all.sh | bash

set -euo pipefail

APP_DIR="${1:-/home/ubuntu/torinvest-formation}"
BRANCH="${BRANCH:-main}"
SHA="${SHA:-}"
SCRIPT_REF="${SHA:-$BRANCH}"
BASE="https://raw.githubusercontent.com/torinvest/torinvest/${SCRIPT_REF}/deploy/vps"

echo "==> pull-forge-all ($SCRIPT_REF) → $APP_DIR"

# JS/CSS via pull-forge-assets (même ref)
export BRANCH SHA
bash <(curl -fsSL "${BASE}/pull-forge-assets.sh") "$APP_DIR"

RAW_ROOT="https://raw.githubusercontent.com/torinvest/torinvest/${SCRIPT_REF}"

pull_shell() {
  local src_rel="$1"
  local dest_rel="$2"
  local dest="$APP_DIR/$dest_rel"
  mkdir -p "$(dirname "$dest")"
  echo "  $dest_rel"
  curl -fsSL "${RAW_ROOT}/${src_rel}" -o "$dest"
}

echo "==> Shells HTML (public/)"
for page in dashboard.html start.html calendar.html calendar-day.html login.html forgot-password.html account-password.html fondamental.html journal.html atlas.html forex-atlas.html ict-atlas.html styles-atlas.html psycho-atlas.html indicateurs-atlas.html indicateurs-torinvest.html strategies.html swing-analyses.html macro-edge.html desk.html chronos.html masterclass.html masterclass-chapter.html chart-exercises-admin.html live-exercises.html books.html resources.html coaching-fiches.html coaching-fiche.html today.html coaching-prep.html wikieconomics.html wikieconomics-map.html wikieconomics-admin.html; do
  pull_shell "deploy/vps/app-shells/${page}" "public/${page}"
done
pull_shell "deploy/vps/app-shells/course/index.html" "public/course/index.html"
pull_shell "deploy/vps/app-shells/crypto/index.html" "public/crypto/index.html"
pull_shell "deploy/vps/app-shells/crypto/module.html" "public/crypto/module.html"
pull_shell "deploy/vps/app-shells/quant-academy/index.html" "public/quant-academy/index.html"
pull_shell "deploy/vps/app-shells/quant-academy/module.html" "public/quant-academy/module.html"
pull_shell "deploy/vps/app-shells/quant-academy/lab.html" "public/quant-academy/lab.html"
pull_shell "deploy/vps/app-shells/quant-academy/desk.html" "public/quant-academy/desk.html"
mkdir -p "$APP_DIR/public/intelligence-economique"
pull_shell "deploy/vps/app-shells/intelligence-economique/index.html" "public/intelligence-economique/index.html"
pull_shell "deploy/vps/app-shells/intelligence-economique/module.html" "public/intelligence-economique/module.html"
pull_shell "deploy/vps/app-shells/intelligence-economique/lab.html" "public/intelligence-economique/lab.html"
pull_shell "deploy/vps/app-shells/intelligence-economique/dictionnaire.html" "public/intelligence-economique/dictionnaire.html"
pull_shell "deploy/vps/app-shells/intelligence-economique/atlas.html" "public/intelligence-economique/atlas.html"
pull_shell "deploy/vps/app-shells/intelligence-economique/economistes.html" "public/intelligence-economique/economistes.html"
mkdir -p "$APP_DIR/public/forge-patrimoine"
pull_shell "deploy/vps/app-shells/forge-patrimoine/index.html" "public/forge-patrimoine/index.html"
pull_shell "deploy/vps/app-shells/forge-patrimoine/matrice.html" "public/forge-patrimoine/matrice.html"
pull_shell "deploy/vps/app-shells/forge-patrimoine/mentions.html" "public/forge-patrimoine/mentions.html"
pull_shell "deploy/vps/app-shells/forge-patrimoine/module.html" "public/forge-patrimoine/module.html"
mkdir -p "$APP_DIR/public/etudes"
pull_shell "deploy/vps/app-shells/etudes/index.html" "public/etudes/index.html"
pull_shell "deploy/vps/app-shells/etudes/etude.html" "public/etudes/etude.html"
mkdir -p "$APP_DIR/public/mlf"
pull_shell "deploy/vps/app-shells/mlf/index.html" "public/mlf/index.html"

echo "==> Patches serveur (server-patches/)"
PATCHES_DIR="$APP_DIR/server-patches"
mkdir -p "$PATCHES_DIR"
for f in routes-progress.js ie-module-order.json patrimoine-module-order.json course-module-order.json middleware-require-subscribed.js routes-progress.js routes-calendar.js routes-coaching-lives.js coaching-reminders-lib.js routes-collective-lives.js collective-reminders-lib.js weekly-digest-lib.js routes-coaching-fiches.js forge-unlock-server.js forge-progress-rules.js routes-formation-auth.js routes-fondamental-bridge.js routes-journal-bridge.js routes-journal-trade-screens.js routes-journal-trades.js routes-atlas-bridge.js routes-books.js routes-live-resources.js routes-macro-edge.js routes-desk.js routes-masterclass.js routes-chronos.js routes-quant-academy.js middleware-require-quant.js routes-swing-analyses.js routes-chart-exercises.js routes-live-exercises.js routes-module-qa.js fondamental-bridge-lib.js formation-users-lib.js accompagnement-worker-lib.js member-day-lib.js routes-wikieconomics.js; do
  echo "  server-patches/$f"
  curl -fsSL "${RAW_ROOT}/deploy/vps/formation-server/${f}" -o "$PATCHES_DIR/${f}"
done
echo "==> Quant Academy store (server-patches/quant-academy/)"
QA_DIR="$PATCHES_DIR/quant-academy"
mkdir -p "$QA_DIR"
for f in store.js; do
  echo "  server-patches/quant-academy/$f"
  curl -fsSL "${RAW_ROOT}/deploy/vps/formation-server/quant-academy/${f}" -o "$QA_DIR/${f}"
done
echo "==> Macro Edge lib (server-patches/macro-edge/)"
ME_DIR="$PATCHES_DIR/macro-edge"
mkdir -p "$ME_DIR"
for f in config.js cache.js fredAdapter.js stooqAdapter.js yahooAdapter.js workerAdapter.js demoSeries.js marketDataProvider.js correlation.js swingSmt.js drivers.js alerts.js store.js engine.js centralBanks.js policyDifferentials.js; do
  echo "  server-patches/macro-edge/$f"
  curl -fsSL "${RAW_ROOT}/deploy/vps/formation-server/macro-edge/${f}" -o "$ME_DIR/${f}"
done
echo "==> Masterclass lib (server-patches/masterclass/)"
MC_DIR="$PATCHES_DIR/masterclass"
mkdir -p "$MC_DIR"
for f in config.js store.js; do
  echo "  server-patches/masterclass/$f"
  curl -fsSL "${RAW_ROOT}/deploy/vps/formation-server/masterclass/${f}" -o "$MC_DIR/${f}"
done
echo "==> Desk lib (server-patches/desk/)"
DESK_DIR="$PATCHES_DIR/desk"
mkdir -p "$DESK_DIR"
for f in config.js http.js store.js sessions.js connectors.js collect.js charts.js report.js ai.js scheduler.js japan-intel.js discord.js economic-calendar.js; do
  echo "  server-patches/desk/$f"
  curl -fsSL "${RAW_ROOT}/deploy/vps/formation-server/desk/${f}" -o "$DESK_DIR/${f}"
done
echo "==> WikiEconomics lib (server-patches/wikieconomics/)"
WIKI_DIR="$PATCHES_DIR/wikieconomics"
mkdir -p "$WIKI_DIR"
for f in categories.js search.js store.js seed.js seed-more.js; do
  echo "  server-patches/wikieconomics/$f"
  curl -fsSL "${RAW_ROOT}/deploy/vps/formation-server/wikieconomics/${f}" -o "$WIKI_DIR/${f}"
done
echo "==> Chronos lib (server-patches/chronos/)"
CH_DIR="$PATCHES_DIR/chronos"
mkdir -p "$CH_DIR"
for f in config.js store.js seed-2026.js; do
  echo "  server-patches/chronos/$f"
  curl -fsSL "${RAW_ROOT}/deploy/vps/formation-server/chronos/${f}" -o "$CH_DIR/${f}"
done
echo "  server-patches/course-module-order.json"
curl -fsSL "${RAW_ROOT}/deploy/vps/formation-server/course-module-order.json" \
  -o "$PATCHES_DIR/course-module-order.json"

echo "==> Scripts & docs (deploy/vps/)"
DEPLOY_DIR="$APP_DIR/deploy/vps"
mkdir -p "$DEPLOY_DIR/formation-server"
curl -fsSL "${RAW_ROOT}/deploy/vps/verify-formation-deploy.sh" -o "$DEPLOY_DIR/verify-formation-deploy.sh"
chmod +x "$DEPLOY_DIR/verify-formation-deploy.sh"
echo "  deploy/vps/verify-formation-deploy.sh"
curl -fsSL "${RAW_ROOT}/deploy/vps/backup-course-private.sh" -o "$DEPLOY_DIR/backup-course-private.sh"
chmod +x "$DEPLOY_DIR/backup-course-private.sh"
echo "  deploy/vps/backup-course-private.sh"
for script in wire-formation-server-patches.js deploy-coaching-now.sh wire-formation-accompagnement-auth.js verify-formation-live.sh finish-formation-vps-setup.sh recover-formation-server.sh repair-server-broken-wire.js fix-trust-proxy.js pull-unlock-hotfix.sh deploy-unlock-local.sh verify-unlock-live.sh patch-lesson-unlock-scripts.js patch-helmet-journal-frames.js patch-helmet-journal-frames.sh seed-live-resources.sh HOTFIX-CRYPTO-ASSETS.sh; do
  curl -fsSL "${RAW_ROOT}/deploy/vps/${script}" -o "$DEPLOY_DIR/${script}"
  chmod +x "$DEPLOY_DIR/${script}" 2>/dev/null || true
  echo "  deploy/vps/${script}"
done
curl -fsSL "${RAW_ROOT}/deploy/vps/formation-server/INSTALL-VPS.md" \
  -o "$DEPLOY_DIR/formation-server/INSTALL-VPS.md"
echo "  deploy/vps/formation-server/INSTALL-VPS.md"

echo ""

echo "==> Seed live-resources (PDF + index)"
SEED_DEST="$APP_DIR/deploy/vps/live-resources-seed"
mkdir -p "$SEED_DEST"
curl -fsSL "${RAW_ROOT}/deploy/vps/live-resources-seed/index.json" -o "$SEED_DEST/index.json" || true
curl -fsSL "${RAW_ROOT}/deploy/vps/live-resources-seed/la-forge-integration-client-4-slides.pdf" -o "$SEED_DEST/la-forge-integration-client-4-slides.pdf" || echo "WARN seed PDF (gros) — scp manuel si besoin"
curl -fsSL "${RAW_ROOT}/deploy/vps/LIVE-RESOURCES.md" -o "$APP_DIR/deploy/vps/LIVE-RESOURCES.md" || true
curl -fsSL "${RAW_ROOT}/deploy/vps/seed-live-resources.sh" -o "$APP_DIR/deploy/vps/seed-live-resources.sh" || true
chmod +x "$APP_DIR/deploy/vps/seed-live-resources.sh" 2>/dev/null || true

echo "OK — formation complète ($(date -Iseconds))."
echo "→ Vérif : bash $DEPLOY_DIR/verify-formation-deploy.sh"
echo "→ Si première install : monter server-patches dans server.js (voir INSTALL-VPS.md)"
echo "→ pm2 restart torinvest-formation"
echo "→ Hard refresh navigateur (Ctrl+Shift+R)"
