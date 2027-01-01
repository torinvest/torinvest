#!/bin/bash
# Met à jour les API PHP TORINVEST sur radar depuis GitHub main.
# Usage (sur le VPS) : bash pull-api.sh

set -euo pipefail
API_DIR="/var/www/torinvest/api"
BASE="https://raw.githubusercontent.com/torinvest/torinvest/main/api"

FILES=(
  http-session.php
  rate-limit.php
  ai-access.php
  ai-access-lib.php
  accompagnement-access.php
  accompagnement-access-lib.php
  admin-licence.php
  admin-licence-lib.php
  formation-provision-lib.php
  formation-password-mail.php
  swing-analysis-notify.php
  license-provision.php
  stripe-webhook.php
  stripe-lib.php
  brevo-lib.php
  coaching-live-reminder.php
  collective-live-reminder.php
  weekly-digest.php
  access-config.php
  solana-rpc.php
  krm-service-payment.php
  krm-service-payment-lib.php
  krm-coaching.php
  krm-coaching-lib.php
  torpass-client.php
  torpass-client-lib.php
  member-auth.php
  member-auth-lib.php
  ebooks.php
  ebooks-lib.php
  discord-torpass.php
  discord-torpass-lib.php
  fondamental-access.php
  fondamental-access-lib.php
  fondamental-serve.php
  journal-access.php
  journal-access-lib.php
  journal-serve.php
)

for f in "${FILES[@]}"; do
  echo "→ $f"
  curl -fsSL -o "/tmp/$f" "$BASE/$f"
  sudo mv "/tmp/$f" "$API_DIR/$f"
  sudo chown www-data:www-data "$API_DIR/$f"
done

echo "OK — API radar à jour ($(date -Is))."
