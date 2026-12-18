#!/usr/bin/env bash
# Hotfix : mail Brevo contact@ après paiement USDC pack + paiement coaching KRM (et Stripe).
#
#   REF=cursor/krm-coaching-brevo-notify-691a
#   curl -fsSL "https://raw.githubusercontent.com/torinvest/torinvest/${REF}/deploy/vps/HOTFIX-KRM-COACHING-BREVO-NOTIFY.sh" | REF=$REF bash
#
set -euo pipefail

REF="${REF:-main}"
RAW="https://raw.githubusercontent.com/torinvest/torinvest/${REF}/api"
API_DIR="${API_DIR:-/var/www/torinvest/api}"
TS="$(date +%s)"

if [[ ! -d "$API_DIR" ]]; then
  for cand in /var/www/html/api "$HOME/torinvest/api" /var/www/torinvest-trading/api; do
    [[ -d "$cand" ]] && API_DIR="$cand" && break
  done
fi

echo "======== HOTFIX KRM COACHING BREVO NOTIFY ($REF) ========"
echo "API_DIR=$API_DIR"

pull() {
  local f="$1"
  curl -fsSL "${RAW}/${f}?${TS}" -o "/tmp/${f}"
  sudo mv "/tmp/${f}" "$API_DIR/$f"
  sudo chown www-data:www-data "$API_DIR/$f" 2>/dev/null || true
  echo "  OK $f"
}

pull brevo-lib.php
pull krm-coaching-lib.php

# Optionnel : s'assurer que la clé de config est documentée (ne touche pas config.local)
if [[ -f "$API_DIR/config.local.php" ]] && ! grep -q "krm_admin_notify_email" "$API_DIR/config.local.php"; then
  echo "NOTE: ajoute dans config.local.php si besoin :"
  echo "  'krm_admin_notify_email' => 'contact@torinvest-trading.com',"
  echo "(défaut déjà contact@torinvest-trading.com dans le code)"
fi

php -l "$API_DIR/brevo-lib.php"
php -l "$API_DIR/krm-coaching-lib.php"

# OPcache / php-fpm si dispo
if command -v sudo >/dev/null && sudo service php8.3-fpm status >/dev/null 2>&1; then
  sudo service php8.3-fpm reload || true
elif command -v sudo >/dev/null && sudo service php8.2-fpm status >/dev/null 2>&1; then
  sudo service php8.2-fpm reload || true
fi

echo "======== DONE ========"
echo "Mails → contact@torinvest-trading.com (Brevo) sur :"
echo "  1) Pack KRM payé en USDC (à débourser)"
echo "  2) Coaching payé en KRM (planifier session)"
echo "  3) Coaching Stripe EUR (bonus)"
