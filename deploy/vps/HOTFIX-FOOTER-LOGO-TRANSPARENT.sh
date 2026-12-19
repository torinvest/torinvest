#!/usr/bin/env bash
# Logo transparent dans le pied de page membre, et sur les pages qui montraient encore le lockup.
#   REF=main curl -fsSL "https://raw.githubusercontent.com/torinvest/torinvest/${REF}/deploy/vps/HOTFIX-FOOTER-LOGO-TRANSPARENT.sh" | REF=$REF bash
set -euo pipefail
REF="${REF:-main}"
RAW="https://raw.githubusercontent.com/torinvest/torinvest/${REF}"
APP_DIR="${APP_DIR:-$HOME/torinvest-formation}"
TS="$(date +%s)"
PM2_CWD="$(pm2 jlist 2>/dev/null | python3 -c '
import json,sys
try: apps=json.load(sys.stdin)
except Exception: apps=[]
for a in apps:
  name=str(a.get("name") or "")
  if name in ("la-forge","formation","torinvest-formation","forge"):
    print((a.get("pm2_env") or {}).get("pm_cwd") or ""); break
' 2>/dev/null || true)"
[[ -n "${PM2_CWD}" && -d "${PM2_CWD}" ]] && APP_DIR="$PM2_CWD"
mkdir -p "$APP_DIR/public/img" "$APP_DIR/public/js" "$APP_DIR/public/css" \
  "$APP_DIR/public/course" "$APP_DIR/public/forge-patrimoine"
curl -fsSL "${RAW}/la-forge/img/torinvest-emblem.png?${TS}" -o "$APP_DIR/public/img/torinvest-emblem.png"
curl -fsSL "${RAW}/la-forge/js/forge-brand.js?${TS}" -o "$APP_DIR/public/js/forge-brand.js"
curl -fsSL "${RAW}/la-forge/css/main.css?${TS}" -o "$APP_DIR/public/css/main.css"
curl -fsSL "${RAW}/deploy/vps/app-shells/dashboard.html?${TS}" -o "$APP_DIR/public/dashboard.html"
curl -fsSL "${RAW}/deploy/vps/app-shells/course/index.html?${TS}" -o "$APP_DIR/public/course/index.html"
curl -fsSL "${RAW}/deploy/vps/app-shells/forge-patrimoine/matrice.html?${TS}" -o "$APP_DIR/public/forge-patrimoine/matrice.html"
curl -fsSL "${RAW}/deploy/vps/app-shells/forge-patrimoine/mentions.html?${TS}" -o "$APP_DIR/public/forge-patrimoine/mentions.html"
# Les pages déjà en ligne gardent parfois un ancien ?v= : forcer le nouveau script de marque.
python3 - << PY
from pathlib import Path
root = Path("$APP_DIR/public")
for p in root.rglob("*.html"):
    text = p.read_text(encoding="utf-8", errors="ignore")
    new = text.replace("forge-brand.js?v=bandeau1", "forge-brand.js?v=footer1").replace("forge-brand.js?v=dashfix1", "forge-brand.js?v=footer1").replace("forge-brand.js?v=clear1", "forge-brand.js?v=footer1")
    new = new.replace("main.css?v=bandeau1", "main.css?v=footer1")
    if new != text:
        p.write_text(new, encoding="utf-8")
PY
echo "OK logo transparent en bas de page"
echo "Puis Ctrl+Shift+R."
