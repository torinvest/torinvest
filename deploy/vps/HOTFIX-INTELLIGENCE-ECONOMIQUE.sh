#!/usr/bin/env bash
# Déploie L'Intelligence Économique (shells + JS/CSS + progress allowlist).
# Usage VPS:
#   export REF=cursor/intelligence-economique-691a   # ou main après merge
#   curl -fsSL "https://raw.githubusercontent.com/torinvest/torinvest/${REF}/deploy/vps/HOTFIX-INTELLIGENCE-ECONOMIQUE.sh" -o /tmp/h-ie.sh && bash /tmp/h-ie.sh
set -euo pipefail
REF="${REF:-${BRANCH:-${SHA:-main}}}"
APP_DIR="${APP_DIR:-$HOME/torinvest-formation}"
RAW="https://raw.githubusercontent.com/torinvest/torinvest/${REF}"

echo "==> Intelligence Économique hotfix REF=$REF → $APP_DIR"

bash <(curl -fsSL "${RAW}/deploy/vps/pull-forge-assets.sh") "$APP_DIR"

mkdir -p "$APP_DIR/public/intelligence-economique" "$APP_DIR/server-patches"
for page in index.html module.html lab.html dictionnaire.html atlas.html economistes.html; do
  echo "  public/intelligence-economique/$page"
  curl -fsSL "${RAW}/deploy/vps/app-shells/intelligence-economique/${page}" \
    -o "$APP_DIR/public/intelligence-economique/${page}"
done

curl -fsSL "${RAW}/deploy/vps/app-shells/dashboard.html" -o "$APP_DIR/public/dashboard.html"
curl -fsSL "${RAW}/deploy/vps/formation-server/routes-progress.js" -o "$APP_DIR/server-patches/routes-progress.js"
curl -fsSL "${RAW}/deploy/vps/formation-server/ie-module-order.json" -o "$APP_DIR/server-patches/ie-module-order.json"

# Recharger Node si pm2 présent
if command -v pm2 >/dev/null 2>&1; then
  pm2 reload torinvest-formation --update-env 2>/dev/null || pm2 restart torinvest-formation 2>/dev/null || true
fi

echo "OK — Intelligence Économique déployée. Hard refresh (Ctrl+Shift+R)."
echo "URL: https://app.torinvest-trading.com/intelligence-economique/index.html"
