#!/usr/bin/env bash
# Active le commerce KRM en Solana MAINNET (kill-switch ON).
#
# Sur le VPS radar :
#   CONFIRM=YES bash <(curl -fsSL \
#     "https://raw.githubusercontent.com/torinvest/torinvest/main/deploy/vps/HOTFIX-KRM-MAINNET-ON.sh")
#
# Sans CONFIRM=YES → dry-run (affiche l’état, ne modifie rien).
set -euo pipefail

API_DIR="${API_DIR:-/var/www/torinvest/api}"
CFG="$API_DIR/config.local.php"
CONFIRM="${CONFIRM:-}"

TREASURY_MAIN="BibPz3JdqhK8APV2zMMVX9H98scLiKmXJGNAgk3AtCwu"
COACHING_MAIN="HVh9oAtjQ9fghqB8mLCauJKqFgjJMorwg8216vQQCzNs"
RESERVE_MAIN="52nk3AN5hecfEodtgyRk5NF5bKkmxVubdAvqK1nA54ZK"
MINT_KRM="Cvx4uEQUHgkrNR1apuz8eBSbWVFDwKhPFGFJn3XcBBwA"
MINT_USDC="EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v"
STRIPE_LIVE="https://buy.stripe.com/5kQ8wP0CL0DB7Aqcind7q03"

echo "======== KRM MAINNET ON ========"
echo "API_DIR=$API_DIR CONFIRM=${CONFIRM:-no}"

if [[ ! -f "$CFG" ]]; then
  echo "ERREUR: $CFG introuvable"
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
echo "Cible :"
echo "  krm_commerce_network = mainnet"
echo "  krm_commerce_sales_enabled = true"
echo "  wallets mainnet Treasury / Coaching / Reserve"
echo "  mint KRM + USDC mainnet"
echo "  Stripe Live 25 € conservé"

if [[ "$CONFIRM" != "YES" ]]; then
  echo
  echo "DRY-RUN — aucune écriture."
  echo "Pour activer vraiment :"
  echo "  CONFIRM=YES bash $0"
  exit 0
fi

TS="$(date +%s)"
cp -a "$CFG" "$CFG.bak.krm-mainnet.$TS"
echo "Backup → $CFG.bak.krm-mainnet.$TS"

python3 - "$CFG" <<'PY'
from pathlib import Path
import re, sys

path = Path(sys.argv[1])
src = path.read_text(encoding="utf-8", errors="replace")

def upsert(src, key, php_value):
    """Remplace ou ajoute une entrée dans le return [...] de config.local.php."""
    pat = re.compile(
        r"(['\"]" + re.escape(key) + r"['\"]\s*=>\s*)([^,\n]+),",
        re.M,
    )
    if pat.search(src):
        return pat.sub(r"\g<1>" + php_value + ",", src, count=1)
    # Insérer avant le ]; final
    marker = "];"
    idx = src.rfind(marker)
    if idx < 0:
        raise SystemExit("FAIL: ]; introuvable dans config.local.php")
    line = f"    '{key}' => {php_value},\n"
    return src[:idx] + line + src[idx:]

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

for k, v in pairs:
    src = upsert(src, k, v)

path.write_text(src, encoding="utf-8")
print("OK config.local.php patché")
PY

# Helius doit déjà être là (utilisé ailleurs) — on refuse d’activer si placeholder
if grep -q "VOTRE_CLE_HELIUS_ICI" "$CFG" 2>/dev/null; then
  echo "ERREUR: helius_api_key encore placeholder — configure la clé avant mainnet"
  cp -a "$CFG.bak.krm-mainnet.$TS" "$CFG"
  exit 1
fi
if ! grep -q "helius_api_key" "$CFG"; then
  echo "WARN: helius_api_key absent de config.local — vérifie que la clé est bien chargée"
fi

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
    raise SystemExit("FAIL smoke — sales/network/wallets incomplets")
print("OK MAINNET COMMERCE ACTIF")
PY

echo
echo "Suite opérationnelle :"
echo "  1) www : merger/deploy le client (KRM_COMMERCE.salesEnabled=true)"
echo "  2) Test pack 5 USDC (petit) → confirm_usdc → débourser KRM depuis Trésorerie (admin)"
echo "  3) Payer 20k KRM → wallet Coaching → reward 5k si promo ON"
echo "  4) Stripe 25 € reste Live (sans reward)"
echo
echo "Rollback : cp -a $CFG.bak.krm-mainnet.$TS $CFG"
