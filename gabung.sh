#!/bin/bash
# Pakai: bash gabung.sh Nama_File  (dari folder kerja, setelah render dan audio.py)
set -e
cd out; ls seg*.mp4 | sort -V | sed "s/^/file /" > l.txt
ffmpeg -v error -y -f concat -i l.txt -i mix.wav -vf ass=c.ass -af loudnorm=I=-14:TP=-1.5:LRA=11,aresample=192000,alimiter=limit=0.8:level=false:attack=1:release=60 -ar 48000 -c:v libx264 -preset medium -crf ${CRF:-21} -maxrate 10M -bufsize 20M -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart -shortest tmp.mp4
mv tmp.mp4 "$1.mp4"; ffprobe -v error -show_entries stream=codec_name,width,height,duration -of csv "$1.mp4"
