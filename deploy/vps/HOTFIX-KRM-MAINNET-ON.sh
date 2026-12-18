#!/usr/bin/env bash
# Active le commerce KRM en Solana MAINNET (kill-switch ON).
#
# Sur le VPS radar :
#   CONFIRM=YES bash <(curl -fsSL \
#     "https://raw.githubusercontent.com/torinvest/torinvest/main/deploy/vps/HOTFIX-KRM-MAINNET-ON.sh")
#
# Sans CONFIRM=YES → dry-run.
# config.local.php = sudo ; après écriture → reload php-fpm (OPcache).
set -euo pipefail

API_DIR="${API_DIR:-/var/www/torinvest/api}"
CFG="$API_DIR/config.local.php"
CONFIRM="${CONFIRM:-}"

echo "======== KRM MAINNET ON ========"
echo "API_DIR=$API_DIR CONFIRM=${CONFIRM:-no}"

if ! sudo test -f "$CFG"; then
  echo "ERREUR: $CFG introuvable (sudo test)"
  exit 1
fi

echo "==> État actuel (API config)"
curl -sS -X POST "https://radar.torinvest-trading.com/api/krm-coaching.php" \
  -H "Content-Type: application/json" \
  -H "Origin: https://www.torinvest-trading.com" \
  -d '{"action":"config"}' | python3 -c '
import json,sys
d=json.load(sys.stdin)
c=d.get("config") or {}
print("  salesEnabled:", c.get("salesEnabled"))
print("  network:", c.get("network"))
print("  treasury:", (c.get("wallets") or {}).get("treasury") or "(vide)")
print("  coaching:", (c.get("wallets") or {}).get("coaching") or "(vide)")
print("  stripe:", c.get("stripePaymentLinkUrl"))
packs=c.get("packs") or []
for p in packs:
  if p.get("krm")==20000:
    print("  pack 20k →", p.get("usdc"), "USDC (raw", p.get("usdcRaw"), ")")
' || true

echo
echo "Cible : network=mainnet · sales_enabled=true · wallets mainnet · Stripe Live"

if [[ "$CONFIRM" != "YES" ]]; then
  echo
  echo "DRY-RUN — aucune écriture."
  echo "Pour activer : CONFIRM=YES bash <(curl -fsSL https://raw.githubusercontent.com/torinvest/torinvest/main/deploy/vps/HOTFIX-KRM-MAINNET-ON.sh)"
  exit 0
fi

TS="$(date +%s)"
BAK="$CFG.bak.krm-mainnet.$TS"
TMP="/tmp/krm-config.local.$TS.php"
sudo cp -a "$CFG" "$BAK"
sudo cp -a "$CFG" "$TMP"
sudo chown "$(id -u):$(id -g)" "$TMP"
echo "Backup → $BAK"

python3 - "$TMP" <<'PY'
from pathlib import Path
import re, sys

path = Path(sys.argv[1])
src = path.read_text(encoding="utf-8", errors="replace")

pairs = [
    ("krm_commerce_sales_enabled", "true"),
    ("krm_commerce_network", "'mainnet'"),
    ("krm_commerce_mint_mainnet", "'Cvx4uEQUHgkrNR1apuz8eBSbWVFDwKhPFGFJn3XcBBwA'"),
    ("krm_commerce_usdc_mint_mainnet", "'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v'"),
    ("krm_wallet_treasury", "'BibPz3JdqhK8APV2zMMVX9H98scLiKmXJGNAgk3AtCwu'"),
    ("krm_wallet_coaching", "'HVh9oAtjQ9fghqB8mLCauJKqFgjJMorwg8216vQQCzNs'"),
    ("krm_wallet_reserve", "'52nk3AN5hecfEodtgyRk5NF5bKkmxVubdAvqK1nA54ZK'"),
    ("stripe_coaching_payment_link_url", "'https://buy.stripe.com/5kQ8wP0CL0DB7Aqcind7q03'"),
]

def upsert_all(src, key, php_value):
    # Remplace TOUTES les lignes de cette clé (évite doublons obsolètes)
    pat = re.compile(
        r"^([ \t]*)(['\"]" + re.escape(key) + r"['\"])\s*=>\s*[^,\n]+,?(.*)$",
        re.M,
    )
    repl = r"\1\2 => " + php_value + r",\3"
    src2, n = pat.subn(repl, src)
    if n:
        print(f"  replace {key} x{n} → {php_value}")
        return src2
    marker = "];"
    idx = src.rfind(marker)
    if idx < 0:
        raise SystemExit("FAIL: ]; introuvable")
    line = f"    '{key}' => {php_value},\n"
    print(f"  insert {key} → {php_value}")
    return src[:idx] + line + src[idx:]

for k, v in pairs:
    src = upsert_all(src, k, v)

path.write_text(src, encoding="utf-8")
print("OK patch /tmp")
PY

if sudo grep -q "VOTRE_CLE_HELIUS_ICI" "$TMP" 2>/dev/null; then
  echo "ERREUR: helius_api_key placeholder — configure la clé avant mainnet"
  rm -f "$TMP"
  exit 1
fi

sudo cp -a "$TMP" "$CFG"
sudo chown www-data:www-data "$CFG" 2>/dev/null || sudo chown root:www-data "$CFG" 2>/dev/null || true
sudo chmod 640 "$CFG" 2>/dev/null || true
rm -f "$TMP"

echo "==> Vérif fichier (doit montrer true / mainnet)"
sudo grep -nE "krm_commerce_sales_enabled|krm_commerce_network|krm_wallet_treasury|krm_wallet_coaching" "$CFG" | head -20

# OPcache : sans reload, require() peut renvoyer l’ancien tableau
echo "==> Reload PHP-FPM (OPcache)"
sudo systemctl reload php8.3-fpm 2>/dev/null \
  || sudo systemctl reload php8.2-fpm 2>/dev/null \
  || sudo systemctl reload php8.1-fpm 2>/dev/null \
  || sudo systemctl reload php-fpm 2>/dev/null \
  || sudo service php8.3-fpm reload 2>/dev/null \
  || sudo service php8.2-fpm reload 2>/dev/null \
  || echo "WARN: php-fpm reload non trouvé — redémarre php-fpm à la main si smoke échoue"
sleep 2

echo "==> Smoke config"
HTTP=$(curl -sS -o /tmp/krm-mainnet-cfg.json -w "%{http_code}" -X POST \
  "https://radar.torinvest-trading.com/api/krm-coaching.php" \
  -H "Content-Type: application/json" \
  -H "Origin: https://www.torinvest-trading.com" \
  -d '{"action":"config"}' || echo ERR)
echo "HTTP $HTTP"
python3 - <<'PY'
import json
d=json.load(open("/tmp/krm-mainnet-cfg.json"))
c=d.get("config") or {}
ok = c.get("salesEnabled") is True and c.get("network")=="mainnet"
w=c.get("wallets") or {}
ok = ok and bool(w.get("treasury")) and bool(w.get("coaching"))
print("salesEnabled", c.get("salesEnabled"))
print("network", c.get("network"))
print("treasury", w.get("treasury"))
print("coaching", w.get("coaching"))
print("stripe", c.get("stripePaymentLinkUrl"))
if not ok:
    raise SystemExit(
        "FAIL smoke — si le grep fichier est OK, force: sudo systemctl restart php8.3-fpm"
    )
print("OK MAINNET COMMERCE ACTIF")
PY

echo
echo "Suite : test pack USDC → débourser KRM (admin) → coaching 20k KRM"
echo "Rollback : sudo cp -a $BAK $CFG && sudo systemctl reload php8.3-fpm"
