#!/bin/bash
# Déploie l’API KRM Coaching sur le VPS radar (depuis GitHub main).
# À lancer SUR le VPS :
#   curl -fsSL https://raw.githubusercontent.com/torinvest/torinvest/main/deploy/vps/DEPLOY-KRM-COACHING-API.sh | bash
# ou :
#   bash /var/www/torinvest/deploy/vps/DEPLOY-KRM-COACHING-API.sh

set -euo pipefail

API_DIR="${API_DIR:-/var/www/torinvest/api}"
BASE="https://raw.githubusercontent.com/torinvest/torinvest/main/api"

FILES=(
  krm-coaching.php
  krm-coaching-lib.php
  stripe-webhook.php
  pull-api.sh
)

echo "==> API dir: $API_DIR"
sudo mkdir -p "$API_DIR/data/krm-coaching"
sudo chown -R www-data:www-data "$API_DIR/data/krm-coaching" || true

for f in krm-coaching.php krm-coaching-lib.php stripe-webhook.php stripe-lib.php; do
  echo "→ $f"
  curl -fsSL -o "/tmp/$f" "$BASE/$f"
  sudo mv "/tmp/$f" "$API_DIR/$f"
  sudo chown www-data:www-data "$API_DIR/$f"
done

echo
echo "IMPORTANT — si webhook Test = signature_stripe_incorrecte :"
echo "  Ajoute dans $API_DIR/config.local.php :"
echo "  'stripe_webhook_secret_test' => 'whsec_…'  (secret de l’endpoint Test Stripe)"
echo "  Puis : Stripe → Webhooks → Renvoyer l’événement checkout.session.completed"
echo

# Rafraîchir aussi le script pull-api.sh local si le dépôt est présent
if [[ -d /var/www/torinvest/deploy/vps ]]; then
  echo "→ deploy/vps/pull-api.sh"
  curl -fsSL -o /tmp/pull-api.sh \
    "https://raw.githubusercontent.com/torinvest/torinvest/main/deploy/vps/pull-api.sh"
  sudo mv /tmp/pull-api.sh /var/www/torinvest/deploy/vps/pull-api.sh
  sudo chmod +x /var/www/torinvest/deploy/vps/pull-api.sh
fi

echo "Smoke test…"
HTTP=$(curl -sS -o /tmp/krm-coach-smoke.json -w "%{http_code}" -X POST \
  "https://radar.torinvest-trading.com/api/krm-coaching.php" \
  -H "Content-Type: application/json" \
  -H "Origin: https://www.torinvest-trading.com" \
  -d '{"action":"config"}' || true)
echo "HTTP $HTTP"
head -c 400 /tmp/krm-coach-smoke.json 2>/dev/null || true
echo
echo "OK — déploie terminé ($(date -Is)). Kill-switch reste OFF tant que config.local n’active pas les ventes."
