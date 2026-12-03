"""Le point que l'oreille retient dans un son de kit/sons (attaque d'un choc, sommet d'un souffle), en secondes depuis son début.
  python scripts/oreilles/cale.py <famille: choc|souffle|montee> fichier.wav [offset] …"""
import os, sys
sys.path.insert(0, r"C:\Users\merwa.ORDI-MERWAN\Documents\ytb-GTA_actu\pipeline")
import oreilles as O
FAM = {"choc": "impact", "souffle": "transition", "montee": "montee", "clic": "clic"}
fam = FAM[sys.argv[1]]
for f in sys.argv[2:]:
    x = O.decode(os.path.join("kit", "sons", f))
    print(f"{f:<28} {O.instant_entendu(x, fam):.3f} s   (durée {len(x) / O.SR:.2f} s)")
