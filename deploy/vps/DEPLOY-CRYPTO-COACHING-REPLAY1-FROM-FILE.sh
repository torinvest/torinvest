#!/usr/bin/env bash
# Premier replay coaching Crypto — cadre en tête de /crypto/index.html (avant les modules).
# La vidéo reste hors git (trop lourde) : scp puis encode/copie sur le VPS.
#
# Fichier source (ton PC) :
#   C:\Users\gheza\Downloads\GMT20261220-181248_Recording_1920x1080.mp4
#
# 1) Upload (PowerShell) :
#    scp "C:\Users\gheza\Downloads\GMT20261220-181248_Recording_1920x1080.mp4" ubuntu@164.132.46.191:~/crypto-coaching-replay1.mp4
#
# 2) VPS :
#    export VIDEO_SRC=~/crypto-coaching-replay1.mp4
#    export REF=main
#    curl -fsSL "https://raw.githubusercontent.com/torinvest/torinvest/${REF}/deploy/vps/DEPLOY-CRYPTO-COACHING-REPLAY1-FROM-FILE.sh" -o /tmp/d-crypto-c1.sh
#    bash /tmp/d-crypto-c1.sh
#
set -euo pipefail

APP_DIR="${APP_DIR:-$HOME/torinvest-formation}"
REF="${REF:-main}"
RAW="https://raw.githubusercontent.com/torinvest/torinvest/${REF}"
VIDEO_NAME="${VIDEO_NAME:-crypto-coaching-replay1.mp4}"
PUBLIC_VID="$APP_DIR/public/course/videos/$VIDEO_NAME"
PRIVATE_VID="$APP_DIR/private/course/videos/$VIDEO_NAME"
VIDEO_SRC="${VIDEO_SRC:-}"
FORCE_COMPRESS="${FORCE_COMPRESS:-1}"

echo "======== CRYPTO COACHING REPLAY #1 ($REF) ========"
mkdir -p "$APP_DIR/public/course/videos" "$APP_DIR/private/course/videos" \
  "$APP_DIR/public/js" "$APP_DIR/public/css" "$APP_DIR/public/crypto"

if [[ -z "$VIDEO_SRC" ]]; then
  shopt -s nullglob
  for c in \
    "$PUBLIC_VID" \
    "$HOME/crypto-coaching-replay1.mp4" \
    "$HOME/GMT20261220-181248_Recording_1920x1080.mp4" \
    "$HOME"/GMT20261220*.mp4 \
    "$HOME/Downloads/GMT20261220-181248_Recording_1920x1080.mp4" \
    "$HOME"/Downloads/GMT20261220*.mp4 \
    "/tmp/crypto-coaching-replay1.mp4" \
    "/tmp/GMT20261220-181248_Recording_1920x1080.mp4"
  do
    if [[ -f "$c" ]] && [[ $(stat -c%s "$c" 2>/dev/null || echo 0) -gt 500000 ]]; then
      VIDEO_SRC="$c"
      break
    fi
  done
  shopt -u nullglob
fi

if [[ -z "$VIDEO_SRC" || ! -f "$VIDEO_SRC" ]]; then
  echo "ERREUR : vidéo coaching Crypto #1 introuvable."
  echo "  scp \"C:\\Users\\gheza\\Downloads\\GMT20261220-181248_Recording_1920x1080.mp4\" ubuntu@164.132.46.191:~/crypto-coaching-replay1.mp4"
  echo "  export VIDEO_SRC=~/crypto-coaching-replay1.mp4 REF=$REF"
  echo "  bash /tmp/d-crypto-c1.sh"
  exit 1
fi

echo "Source : $VIDEO_SRC ($(ls -lh "$VIDEO_SRC" | awk '{print $5}'))"
WORK="/tmp/forge-crypto-coach1-$$"
mkdir -p "$WORK"

vcodec=""; acodec=""
if command -v ffprobe >/dev/null 2>&1; then
  vcodec=$(ffprobe -v error -select_streams v:0 -show_entries stream=codec_name -of csv=p=0 "$VIDEO_SRC" 2>/dev/null || true)
  acodec=$(ffprobe -v error -select_streams a:0 -show_entries stream=codec_name -of csv=p=0 "$VIDEO_SRC" 2>/dev/null || true)
  echo "Codecs : vidéo=$vcodec audio=$acodec"
fi

if [[ "$FORCE_COMPRESS" == "1" ]] || [[ "$vcodec" != "h264" ]] || [[ "${VIDEO_SRC##*.}" =~ ^(mkv|MKV)$ ]]; then
  command -v ffmpeg >/dev/null 2>&1 || { echo "ERREUR: ffmpeg requis"; exit 1; }
  echo "==> Encode web (max 1280px, fps=30, veryfast)…"
  ffmpeg -y -i "$VIDEO_SRC" \
    -vf "scale='min(1280,iw)':-2,fps=30,format=yuv420p" \
    -c:v libx264 -preset veryfast -crf 26 \
    -c:a aac -b:a 128k -ac 2 \
    -movflags +faststart \
    -fps_mode cfr \
    "$WORK/out.mp4"
  cp -a "$WORK/out.mp4" "$PUBLIC_VID"
else
  echo "==> Copie +faststart…"
  if command -v ffmpeg >/dev/null 2>&1; then
    ffmpeg -y -i "$VIDEO_SRC" -c copy -movflags +faststart "$WORK/out.mp4" \
      && cp -a "$WORK/out.mp4" "$PUBLIC_VID" \
      || cp -a "$VIDEO_SRC" "$PUBLIC_VID"
  else
    cp -a "$VIDEO_SRC" "$PUBLIC_VID"
  fi
fi
chmod 644 "$PUBLIC_VID"
cp -a "$PUBLIC_VID" "$PRIVATE_VID"
chmod 644 "$PRIVATE_VID"
echo "OK MP4 : $(ls -lh "$PUBLIC_VID" | awk '{print $5}')"

echo "==> Pull UI (cadre Crypto index + CSS/JS)"
curl -fsSL "$RAW/la-forge/css/forge-lesson-video.css" -o "$APP_DIR/public/css/forge-lesson-video.css"
curl -fsSL "$RAW/la-forge/js/crypto-course-index.js" -o "$APP_DIR/public/js/crypto-course-index.js"
curl -fsSL "$RAW/deploy/vps/app-shells/crypto/index.html" -o "$APP_DIR/public/crypto/index.html"

echo "==> Vérifs"
grep -q 'crypto-coaching-replay1' "$APP_DIR/public/js/crypto-course-index.js" && echo "OK JS replay #1" || {
  echo "FAIL JS sans crypto-coaching-replay1 (REF trop vieux ?)"
  exit 1
}
grep -q 'forge-lesson-video.css' "$APP_DIR/public/crypto/index.html" && echo "OK HTML lesson-video CSS" || {
  echo "FAIL HTML sans forge-lesson-video.css"
  exit 1
}
test -s "$PUBLIC_VID" && echo "OK vidéo $PUBLIC_VID" || {
  echo "FAIL vidéo absente"
  exit 1
}

echo ""
echo "================ SUCCESS ================"
echo "Cadre : tout en haut de /crypto/index.html (avant les modules)"
echo "Vidéo : /course/videos/$VIDEO_NAME"
echo "Hard refresh : https://app.torinvest-trading.com/crypto/index.html"
echo "========================================="
rm -rf "$WORK"
