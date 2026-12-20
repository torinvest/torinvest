#!/usr/bin/env bash
# Stoppe les rappels live coaching renvoyés en boucle.
# Le mail Brevo partait, mais l'API répondait en échec, donc le VPS réessayait chaque minute.
#
# Sur le VPS radar (API PHP) :
#   SHA=main bash <(curl -fsSL https://raw.githubusercontent.com/torinvest/torinvest/main/deploy/vps/HOTFIX-RAPPEL-LIVE-DOUBLONS.sh) radar
# Sur le VPS formation (app) :
#   SHA=main bash <(curl -fsSL https://raw.githubusercontent.com/torinvest/torinvest/main/deploy/vps/HOTFIX-RAPPEL-LIVE-DOUBLONS.sh) formation
set -euo pipefail
TARGET="${1:-all}"
SHA="${SHA:-main}"
RAW="https://raw.githubusercontent.com/torinvest/torinvest/${SHA}"
APP_DIR="${APP_DIR:-$HOME/torinvest-formation}"
API_DIR="${API_DIR:-/var/www/torinvest/api}"

deploy_formation() {
  echo "==> Formation reminders ($APP_DIR)"
  mkdir -p "$APP_DIR/server-patches"
  curl -fsSL "${RAW}/deploy/vps/formation-server/coaching-reminders-lib.js" \
    -o "$APP_DIR/server-patches/coaching-reminders-lib.js"
  if command -v pm2 >/dev/null 2>&1; then
    pm2 restart la-forge --update-env || pm2 restart torinvest-formation --update-env || true
  fi
  grep -q 'reminderResponseAccepted' "$APP_DIR/server-patches/coaching-reminders-lib.js" \
    && echo "OK coaching-reminders-lib.js" || { echo "FAIL lib"; exit 1; }
}

deploy_radar() {
  echo "==> Radar API ($API_DIR)"
  if [[ ! -d "$API_DIR" ]]; then
    echo "API_DIR introuvable: $API_DIR — exporte API_DIR=/chemin/vers/api"
    exit 1
  fi
  curl -fsSL "${RAW}/api/brevo-lib.php" -o /tmp/brevo-lib.php
  sudo cp /tmp/brevo-lib.php "$API_DIR/brevo-lib.php"
  sudo chown www-data:www-data "$API_DIR/brevo-lib.php" 2>/dev/null || true
  sudo chmod 644 "$API_DIR/brevo-lib.php"
  grep -q "messageId" "$API_DIR/brevo-lib.php" && echo "OK brevo-lib.php"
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

echo "Done. Les rappels déjà partis ne doivent plus se répéter."
