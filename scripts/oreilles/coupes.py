"""Les changements de plan d'un MP4 rendu (détection de ffmpeg, outil partagé) -> JSON [[t, score], …]."""
import sys, json
sys.path.insert(0, r"C:\Users\merwa.ORDI-MERWAN\Documents\ytb-GTA_actu\pipeline")
import oreilles
ch = oreilles.coupes_image(sys.argv[1])
json.dump([[round(t, 3), round(s, 3)] for t, s in ch], open(sys.argv[2], "w"))
print(len(ch), "changements ;", sum(1 for t, s in ch if s > 0.25), "francs")
for t, s in ch:
    if s > 0.12:
        print(f"{t:6.2f} {s:.2f}")
