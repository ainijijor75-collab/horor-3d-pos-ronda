#!/bin/bash
# Pakai: bash setup.sh <folder_kerja> [nama_contoh]
#   tanpa contoh = adegan awal netral (dianjurkan). Contoh: luar-ruang, berjalan-bicara, kursi-mbah, kamar-sebelah, penumpang, udah-naik
set -e
D=$(cd "$(dirname "$0")" && pwd); mkdir -p "$1/suara" "$1/out/p"; cp -n "$D"/* "$1"/ || true
[ -z "$2" ] || cp -f "$D/../contoh/$2"/* "$1"/
cd "$1"; [ -f package.json ] || npm init -y >/dev/null; npm i three@0.188.0
pip install --break-system-packages soundfile scipy numpy
python3 dl.py
