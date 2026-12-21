#!/usr/bin/env bash
# Bilan hebdo utile : mails perso (Formation / Crypto / Journal / coaching / live).
#
# Sur le VPS formation :
#   SHA=<branch|sha> bash <(curl -fsSL https://raw.githubusercontent.com/torinvest/torinvest/$SHA/deploy/vps/HOTFIX-WEEKLY-DIGEST-UTILE.sh) formation
# Sur le VPS radar (API PHP) :
#   SHA=<branch|sha> bash <(curl -fsSL https://raw.githubusercontent.com/torinvest/torinvest/$SHA/deploy/vps/HOTFIX-WEEKLY-DIGEST-UTILE.sh) radar
set -euo pipefail
TARGET="${1:-all}"
SHA="${SHA:-main}"
RAW="https://raw.githubusercontent.com/torinvest/torinvest/${SHA}"
APP_DIR="${APP_DIR:-$HOME/torinvest-formation}"
API_DIR="${API_DIR:-/var/www/torinvest/api}"

deploy_formation() {
  echo "==> Formation weekly-digest ($APP_DIR)"
  mkdir -p "$APP_DIR/server-patches"
  curl -fsSL "${RAW}/deploy/vps/formation-server/weekly-digest-lib.js" \
    -o "$APP_DIR/server-patches/weekly-digest-lib.js"
  if command -v pm2 >/dev/null 2>&1; then
    pm2 restart la-forge --update-env || pm2 restart torinvest-formation --update-env || true
  fi
  grep -q 'buildStudentReport' "$APP_DIR/server-patches/weekly-digest-lib.js" \
    && echo "OK weekly-digest-lib.js (personal)" || { echo "FAIL lib"; exit 1; }
}

deploy_radar() {
  echo "==> Radar API ($API_DIR)"
  if [[ ! -d "$API_DIR" ]]; then
    echo "API_DIR introuvable: $API_DIR — exporte API_DIR=/chemin/vers/api"
    exit 1
  fi
  for f in brevo-lib.php weekly-digest.php; do
    curl -fsSL "${RAW}/api/$f" -o "/tmp/$f"
    sudo cp "/tmp/$f" "$API_DIR/$f"
    sudo chown www-data:www-data "$API_DIR/$f" 2>/dev/null || true
    sudo chmod 644 "$API_DIR/$f"
    echo "  OK $f"
  done
  grep -q 'brevoWeeklyDigestHtml' "$API_DIR/brevo-lib.php" && echo "OK brevoWeeklyDigestHtml"
  grep -q 'recipients' "$API_DIR/weekly-digest.php" && echo "OK weekly-digest recipients"
}

case "$TARGET" in
  formation) deploy_formation ;;
  radar) deploy_radar ;;
  all)
    deploy_formation
    deploy_radar
    ;;
  *)
    echo "Usage: $0 [formation|radar|all]"
    exit 1
    ;;
esac

echo ""
echo "Done. Prochain envoi auto : dimanche ≥ 9h Europe/Paris."
echo "Test forcé (formation) :"
echo "  node -e \"require('./server-patches/weekly-digest-lib').tickWeeklyDigest({dataDir: process.env.HOME+'/torinvest-formation/data', force:true}).then(console.log)\""
echo "  (depuis \$APP_DIR, et seulement si tu veux un envoi immédiat)"
