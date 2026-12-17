#!/usr/bin/env bash
# Remplace le Payment Link coaching Test → Live sur le VPS radar.
# À lancer SUR le VPS :
#   curl -fsSL https://raw.githubusercontent.com/torinvest/torinvest/main/deploy/vps/HOTFIX-KRM-STRIPE-LIVE-URL.sh | bash
#
set -euo pipefail

API_DIR="${API_DIR:-/var/www/torinvest/api}"
TEST_SLUG="test_5kQ8wP0CL0DB7Aqcind7q03"
LIVE_SLUG="5kQ8wP0CL0DB7Aqcind7q03"
LIVE_URL="https://buy.stripe.com/${LIVE_SLUG}"
BASE="https://raw.githubusercontent.com/torinvest/torinvest/main/api"

echo "==> HOTFIX Stripe coaching Live ($API_DIR)"

# 1) Patch config.local.php (source de vérité runtime)
for f in config.local.php config.php; do
  path="$API_DIR/$f"
  if [[ -f "$path" ]] && grep -q "$TEST_SLUG" "$path"; then
    echo "→ patch $f (Test → Live)"
    sudo cp -a "$path" "$path.bak.stripe-live.$(date +%Y%m%d%H%M%S)"
    sudo sed -i "s|buy.stripe.com/${TEST_SLUG}|buy.stripe.com/${LIVE_SLUG}|g" "$path"
  else
    echo "· skip $f (absent ou déjà Live)"
  fi
done

# 2) Rafraîchir le lib (fallback Live + garde-fou Test)
echo "→ krm-coaching-lib.php"
curl -fsSL -o /tmp/krm-coaching-lib.php "$BASE/krm-coaching-lib.php"
sudo mv /tmp/krm-coaching-lib.php "$API_DIR/krm-coaching-lib.php"
sudo chown www-data:www-data "$API_DIR/krm-coaching-lib.php"

# 3) Smoke
echo "→ smoke config"
HTTP=$(curl -sS -o /tmp/krm-stripe-smoke.json -w "%{http_code}" -X POST \
  "https://radar.torinvest-trading.com/api/krm-coaching.php" \
  -H "Content-Type: application/json" \
  -H "Origin: https://www.torinvest-trading.com" \
  -d '{"action":"config"}' || true)
URL=$(python3 - <<'PY'
import json
try:
  d=json.load(open("/tmp/krm-stripe-smoke.json"))
  print((d.get("config") or {}).get("stripePaymentLinkUrl") or "")
except Exception as e:
  print("")
PY
)
echo "HTTP $HTTP"
echo "stripePaymentLinkUrl=$URL"
if [[ "$URL" == *"/test_"* ]]; then
  echo "ERREUR: l’API renvoie encore un lien Test. Vérifie $API_DIR/config.local.php"
  exit 1
fi
if [[ "$URL" != "$LIVE_URL" && "$URL" != https://buy.stripe.com/* ]]; then
  echo "ATTENTION: URL inattendue — vérifie manuellement."
fi
echo "OK — checkout coaching doit ouvrir le Live (plus de badge Environnement de test)."
