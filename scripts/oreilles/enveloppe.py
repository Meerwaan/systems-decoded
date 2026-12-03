"""Enveloppe d'un son (dB par tranche de 50 ms), pour voir où sont ses coups."""
import os, sys
import numpy as np
sys.path.insert(0, r"C:\Users\merwa.ORDI-MERWAN\Documents\ytb-GTA_actu\pipeline")
import oreilles as O
for f in sys.argv[1:]:
    x = O.decode(os.path.join("kit", "sons", f)); n = int(0.05 * O.SR)
    db = [20 * np.log10(np.sqrt(np.mean(x[i:i + n] ** 2)) + 1e-9) for i in range(0, len(x), n)]
    print(f"{f:<28}" + " ".join(f"{d:4.0f}" for d in db))
