#!/usr/bin/env bash
# Coaching clôture Partie I (F0→F5) — cadre entre F5 et Partie II sur course/index.
# N’injecte PAS la vidéo dans un module F0–F5.
#
# Fichier source (ton PC) :
#   E:\TORINVEST\live torinvest\2026-12-14 20-40-01.mkv
#
# 1) Upload (PowerShell) :
#    scp "E:\TORINVEST\live torinvest\2026-12-14 20-40-01.mkv" ubuntu@164.132.46.191:~/part1-coaching-bridge.mkv
#
# 2) VPS :
#    export VIDEO_SRC=~/part1-coaching-bridge.mkv
#    export REF=main
#    curl -fsSL "https://raw.githubusercontent.com/torinvest/torinvest/${REF}/deploy/vps/DEPLOY-PART1-COACHING-BRIDGE-FROM-FILE.sh" -o /tmp/d-p1c.sh
#    bash /tmp/d-p1c.sh
#
set -euo pipefail

APP_DIR="${APP_DIR:-$HOME/torinvest-formation}"
REF="${REF:-main}"
RAW="https://raw.githubusercontent.com/torinvest/torinvest/${REF}"
VIDEO_NAME="${VIDEO_NAME:-part1-coaching-bridge.mp4}"
PUBLIC_VID="$APP_DIR/public/course/videos/$VIDEO_NAME"
PRIVATE_VID="$APP_DIR/private/course/videos/$VIDEO_NAME"
VIDEO_SRC="${VIDEO_SRC:-}"
FORCE_COMPRESS="${FORCE_COMPRESS:-1}"

echo "======== PART1 COACHING BRIDGE ($REF) ========"
mkdir -p "$APP_DIR/public/course/videos" "$APP_DIR/private/course/videos" \
  "$APP_DIR/public/js" "$APP_DIR/public/css" "$APP_DIR/public/course"

if [[ -z "$VIDEO_SRC" ]]; then
  shopt -s nullglob
  for c in \
    "$PUBLIC_VID" \
    "$HOME/part1-coaching-bridge.mp4" \
    "$HOME/part1-coaching-bridge.mkv" \
    "$HOME/2026-12-14 20-40-01.mkv" \
    "$HOME"/2026-12-14*.mkv \
    "$HOME/Downloads/2026-12-14 20-40-01.mkv" \
    "$HOME"/Downloads/2026-12-14*.mkv \
    "/tmp/part1-coaching-bridge.mp4" \
    "/tmp/part1-coaching-bridge.mkv" \
    "/tmp/2026-12-14 20-40-01.mkv"
  do
    if [[ -f "$c" ]] && [[ $(stat -c%s "$c" 2>/dev/null || echo 0) -gt 500000 ]]; then
      VIDEO_SRC="$c"
      break
    fi
  done
  shopt -u nullglob
fi

if [[ -z "$VIDEO_SRC" || ! -f "$VIDEO_SRC" ]]; then
  echo "ERREUR : vidéo coaching Partie I introuvable."
  echo "  scp \"E:\\TORINVEST\\live torinvest\\2026-12-14 20-40-01.mkv\" ubuntu@164.132.46.191:~/part1-coaching-bridge.mkv"
  echo "  export VIDEO_SRC=~/part1-coaching-bridge.mkv REF=$REF"
  echo "  bash /tmp/d-p1c.sh"
  exit 1
fi

echo "Source : $VIDEO_SRC ($(ls -lh "$VIDEO_SRC" | awk '{print $5}'))"
WORK="/tmp/forge-part1-coach-$$"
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

echo "==> Pull UI (cadre index + CSS/JS)"
curl -fsSL "$RAW/la-forge/css/forge-lesson-video.css" -o "$APP_DIR/public/css/forge-lesson-video.css"
curl -fsSL "$RAW/la-forge/js/course-index.js" -o "$APP_DIR/public/js/course-index.js"
curl -fsSL "$RAW/deploy/vps/app-shells/course/index.html" -o "$APP_DIR/public/course/index.html"

echo ""
echo "================ SUCCESS ================"
echo "Cadre : entre F5 et Partie II sur /course/index.html"
echo "Vidéo : /course/videos/$VIDEO_NAME"
echo "Hard refresh : https://app.torinvest-trading.com/course/index.html"
echo "========================================="
rm -rf "$WORK"
