#!/usr/bin/env bash
# Déploie JS/CSS La Forge sur l'app formation (VPS).
#
# SÉCURITÉ CONTENU : les 37 modules HTML restent sur le VPS (accès login).
# Ce script ne publie que le moteur JS/CSS — pas les leçons.
# Versionner les modules : repo GitHub PRIVÉ ou git local sur le VPS (pas public).
#
# Sur le VPS :
#   SHA=abc1234 curl -fsSL "https://raw.githubusercontent.com/torinvest/torinvest/${SHA}/deploy/vps/pull-forge-assets.sh" | bash
#
# Ou branche :
#   BRANCH=cursor/formation-platform-691a curl -fsSL .../pull-forge-assets.sh | bash

set -euo pipefail

APP_DIR="${1:-/home/ubuntu/torinvest-formation}"
BRANCH="${BRANCH:-main}"
SHA="${SHA:-}"
if [[ -n "$SHA" ]]; then
  RAW_BASE="https://raw.githubusercontent.com/torinvest/torinvest/${SHA}/la-forge"
  REF_LABEL="$SHA"
else
  RAW_BASE="https://raw.githubusercontent.com/torinvest/torinvest/${BRANCH}/la-forge"
  REF_LABEL="$BRANCH"
fi

JS_FILES=(
  auth.js
  chart-exercise-registry.js
  course-data.js
  crypto-course-data.js
  crypto-course-index.js
  crypto-schemas.js
  crypto-lesson.js
  ie-course-data.js
  ie-course-index.js
  ie-schemas.js
  ie-lesson.js
  ie-lab.js
  ie-dictionary.js
  patrimoine-course-data.js
  patrimoine-matrix.js
  forge-patrimoine.js
  forge-patrimoine-lesson.js
  patrimoine-diagrams.js
  etudes-data.js
  forge-etudes.js
  mlf-content.js
  forge-mlf.js
  patrimoine-lessons-m01.js
  patrimoine-lessons-m02.js
  patrimoine-lessons-m03.js
  patrimoine-lessons-m04.js
  patrimoine-lessons-m05.js
  patrimoine-lessons-m06.js
  patrimoine-lessons-m07.js
  patrimoine-lessons-m08.js
  patrimoine-lessons-m09.js
  patrimoine-lessons-m10.js
  patrimoine-lessons-m11.js
  patrimoine-lessons-m12.js
  patrimoine-lessons-m13.js
  quant-course-data.js
  quant-lessons-q1.js
  quant-course-index.js
  quant-lesson.js
  quant-math.js
  quant-lab.js
  quant-desk.js
  fondamental-data.js
  course-index.js
  forge-annotations.js
  forge-brand.js
  forge-calendar.js
  forge-coaching-lives.js
  forge-collective-lives.js
  forge-coaching-fiches.js
  forge-ecosystem-guide.js
  forge-ecosystem-hours.js
  forge-pedagogy.js
  forge-module-guides.js
  forge-module-tabs.js
  forge-module-qa-admin.js
  forge-consent.js
  forge-fondamental.js
  forge-journal.js
  forge-journal-native.js
  forge-journal-trade-screens.js
  forge-atlas.js
  forex-atlas-countries.js
  forex-atlas-content.js
  forex-atlas-desk.js
  forge-forex-atlas.js
  vendor/globe.gl.min.js
  forge-ict-atlas.js
  forge-styles-atlas.js
  forge-psycho-atlas.js
  forge-indicateurs-atlas.js
  forge-indicateurs-torinvest.js
  forge-strategies.js
  forge-swing-analyses.js
  forge-macro-edge.js
  forge-desk.js
  forge-today.js
  forge-dashboard.js
  forge-wikieconomics.js
  forge-masterclass.js
  forge-chronos.js
  forge-chart-exercises-admin.js
  forge-live-exercises.js
  books-data.js
  forge-books.js
  forge-live-resources.js
  forge-gate.js
  forge-unlock.js
  forge-legal.js
  forge-onboarding.js
  forge-replay.js
  legal-page.js
  lesson-core.js
  progress.js
)

CSS_FILES=(
  forge-charts.css
  forge-forex-atlas.css
  forge-ict-atlas.css
  forge-styles-atlas.css
  forge-psycho-atlas.css
  forge-indicateurs-atlas.css
  forge-indicateurs-torinvest.css
  forge-strategies.css
  forge-swing-analyses.css
  forge-journal-native.css
  forge-macro-edge.css
  forge-desk.css
  forge-today.css
  forge-dashboard.css
  forge-wiki.css
  forge-masterclass.css
  forge-chronos.css
  forge-crypto.css
  forge-ie.css
  forge-patrimoine.css
  forge-etudes.css
  forge-mlf.css
  forge-quant.css
  forge-coaching-fiches.css
  forge-live-exercises.css
  forge-module-tabs.css
  forge-lesson-video.css
  landing.css
  legal.css
  lesson-pro.css
  main.css
)

IMG_FILES=(
  forge-anvil.png
  torinvest-logo-full.png
  torinvest-emblem.png
  torinvest-emblem-64.png
  live-trading-banner.png
  forge-wallpaper-bull.webp
  forge-wallpaper-bull.jpg
  forge-wallpaper-bear.webp
  forge-wallpaper-bear.jpg
  forge-wallpaper-bull-quench.webp
  forge-wallpaper-bull-quench.jpg
  forge-wallpaper-bear-pour.webp
  forge-wallpaper-bear-pour.jpg
  forge-wallpaper-bear-grind.webp
  forge-wallpaper-bear-grind.jpg
  forge-wallpaper-duo.webp
  forge-wallpaper-duo.jpg
  icon-bull.svg
  icon-bear.svg
  forex-atlas-icon.svg
  globe/earth-blue-marble.jpg
  globe/earth-topology.png
  globe/night-sky.png
  ict-atlas-icon.svg
  styles-atlas-icon.svg
  psycho-atlas-icon.svg
  indicateurs-atlas-icon.svg
  strategies-icon.svg
  dash-journal.svg
  dash-books.svg
  dash-atlas.svg
  dash-resources.svg
  dash-fonda.svg
  dash-crypto.svg
  patrimoine-icon.svg
  etudes/meadows/01-les-limites-a-la-croissance.png
  etudes/meadows/02-origines-du-rapport.png
  etudes/meadows/03-comprendre-world3.png
  etudes/meadows/04-boucles-de-retroaction.png
  etudes/meadows/05-trois-experiences-world3.png
  etudes/meadows/06-verifications-et-critiques.png
)

if [[ ! -d "$APP_DIR/public/js" ]]; then
  echo "ERREUR: $APP_DIR/public/js introuvable"
  echo "Vérifie le chemin de l'app : ls /home/ubuntu/"
  exit 1
fi

echo "==> Téléchargement GitHub ($REF_LABEL) → $APP_DIR/public"
FAIL=0

pull_file() {
  local subdir="$1"
  local name="$2"
  local url="$RAW_BASE/$subdir/$name"
  local dest="$APP_DIR/public/$subdir/$name"
  echo "  $subdir/$name"
  mkdir -p "$(dirname "$dest")"
  if curl -fsSL "$url" -o "$dest"; then
    return 0
  fi
  echo "  ERREUR 404 ou réseau : $url"
  FAIL=$((FAIL + 1))
  return 1
}

for f in "${JS_FILES[@]}"; do
  pull_file js "$f" || true
done

for f in "${CSS_FILES[@]}"; do
  pull_file css "$f" || true
done

mkdir -p "$APP_DIR/public/img" "$APP_DIR/public/la-forge/img"
for f in "${IMG_FILES[@]}"; do
  echo "  img/$f"
  mkdir -p "$(dirname "$APP_DIR/public/img/$f")" "$(dirname "$APP_DIR/public/la-forge/img/$f")"
  if curl -fsSL "$RAW_BASE/img/$f" -o "$APP_DIR/public/img/$f"; then
    cp "$APP_DIR/public/img/$f" "$APP_DIR/public/la-forge/img/$f"
  else
    echo "  ERREUR 404 ou réseau : $RAW_BASE/img/$f"
    FAIL=$((FAIL + 1))
  fi
done

if [[ "$FAIL" -gt 0 ]]; then
  echo ""
  echo "ÉCHEC : $FAIL fichier(s) introuvable(s) pour la ref $REF_LABEL."
  echo "→ Utilisez un SHA qui contient tous les fichiers, ex. :"
  echo "   SHA=d5c5695 curl -fsSL \"https://raw.githubusercontent.com/torinvest/torinvest/d5c5695/deploy/vps/pull-forge-assets.sh\" | bash"
  exit 1
fi

echo "OK — JS/CSS formation mis à jour ($(date -Iseconds)). Hard refresh (Ctrl+Shift+R)."
