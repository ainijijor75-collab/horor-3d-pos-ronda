#!/bin/bash
# bash lembar.sh LEBAR TINGGI t1 t2 ... -> out/sheet.jpg
w=$1;h=$2;shift 2;timeout 580 node shot.mjs $w $h "$@" || exit 1
cd out;n=$#;ffmpeg -v error -y $(for x in "$@";do echo -i s_$x.jpg;done) -filter_complex "hstack=$n,scale=2000:-1" sheet.jpg
