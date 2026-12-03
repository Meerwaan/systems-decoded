"""Où l'oreille entend un son dans un lit (sans voix) : instant du pic d'énergie (fenêtre 10 ms) dans une plage donnée."""
import sys
import numpy as np
sys.path.insert(0, r"C:\Users\merwa.ORDI-MERWAN\Documents\ytb-GTA_actu\pipeline")
import oreilles as O
x = O.decode(sys.argv[1]); n = int(0.01 * O.SR)
for arg in sys.argv[2:]:
    nom, a, b, cible = arg.split(":"); a, b, cible = float(a), float(b), float(cible)
    seg = x[int(a * O.SR):int(b * O.SR)]
    e = np.array([np.sqrt(np.mean(seg[i:i + n] ** 2)) for i in range(0, len(seg) - n, n)])
    db = 20 * np.log10(e + 1e-9)
    k = int(np.argmax(db >= db.max() - 4))       # première tranche à 4 dB du maximum : l'attaque
    t = a + k * 0.01
    print(f"{nom:<22} entendu à {t:6.2f} s · visé {cible:6.2f} s · écart {(t - cible) * 1000:+5.0f} ms")
