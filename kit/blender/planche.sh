#!/bin/bash
# Planche avant / après : une rangée par dossier d'images (mêmes noms de fichiers), 270 px de large par image.
#   kit/blender/planche.sh <sortie.jpg> <largeur> <dossier A> <dossier B> [<dossier C>…]
# Les fichiers communs aux dossiers, dans l'ordre des noms, côte à côte ; une rangée par dossier.
out=$1; w=$2; shift 2
first=$1
files=$(cd "$first" && ls *.png | sort)
rows=()
for d in "$@"; do
  ins=(); fl=""; i=0
  for f in $files; do ins+=(-i "$d/$f"); fl+="[$i:v]scale=$w:-2[v$i];"; i=$((i+1)); done
  st=""; for j in $(seq 0 $((i-1))); do st+="[v$j]"; done
  tmp=$(mktemp -u).png
  ffmpeg -v error -y "${ins[@]}" -filter_complex "${fl}${st}hstack=inputs=$i" "$tmp" && rows+=("$tmp")
done
args=(); for r in "${rows[@]}"; do args+=(-i "$r"); done
ffmpeg -v error -y "${args[@]}" -filter_complex "vstack=inputs=${#rows[@]}" -q:v 3 "$out"
rm -f "${rows[@]}"
echo "planche → $out"
