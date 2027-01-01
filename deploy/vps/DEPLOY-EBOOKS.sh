#!/usr/bin/env bash
# Ebooks gratuits : API radar + stockage privé hors du dossier web.
set -euo pipefail
SHA="${SHA:-main}"
RAW="https://raw.githubusercontent.com/torinvest/torinvest/${SHA}/api"
API_DIR="${API_DIR:-/var/www/torinvest/api}"
STORE="/var/lib/torinvest/free-ebooks"
[[ -f "$API_DIR/member-auth-lib.php" ]] || { echo "API radar introuvable dans $API_DIR"; exit 1; }
echo "==> Ebooks gratuits (SHA=$SHA)"
[[ -d /var/lib/torinvest ]] || sudo mkdir -p /var/lib/torinvest
sudo chmod o+x /var/lib/torinvest
for d in "$STORE" "$STORE/files" "$STORE/tmp"; do sudo install -d -o www-data -g www-data -m 750 "$d"; done
sudo -u www-data test -w "$STORE/files" && echo "OK stockage"
for f in ebooks-lib.php ebooks.php; do
  tmp="$(mktemp)"
  curl -fsSL "$RAW/$f" -o "$tmp"
  php -l "$tmp" >/dev/null
  sudo install -o www-data -g www-data -m 644 "$tmp" "$API_DIR/$f"
  rm -f "$tmp"
  echo "OK $f"
done
for s in $(systemctl list-units --type=service --no-legend 'php*-fpm.service' | awk '{print $1}'); do sudo systemctl reload "$s" || true; done
if curl -fsS "https://radar.torinvest-trading.com/api/ebooks.php" | grep -q '"ok":true'; then
  echo "OK API ebooks en ligne"
else
  echo "ATTENTION : l’API ebooks ne répond pas encore."
  exit 1
fi
echo "Ajouter les fichiers : https://www.torinvest-trading.com/admin-licence/#ebooks (onglet Ebooks gratuits)"
