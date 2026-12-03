"""Une piste entière, tranche par tranche : niveau (LUFS court terme approché) et ce qu'AudioSet entend, pour choisir la section à poser."""
import os, sys, tempfile, warnings
import numpy as np
import soundfile as sf
sys.path.insert(0, r"C:\Users\merwa.ORDI-MERWAN\Documents\ytb-GTA_actu\pipeline")
import oreilles as O
p, pas = sys.argv[1], float(sys.argv[2]) if len(sys.argv) > 2 else 15
x = O.decode(p)
with tempfile.TemporaryDirectory() as d:
    for i in range(0, int(len(x) / O.SR), int(pas)):
        seg = x[int(i * O.SR):int((i + pas) * O.SR)]
        f = os.path.join(d, f"{i}.wav"); sf.write(f, seg, O.SR)
        with warnings.catch_warnings():
            warnings.simplefilter("ignore")
            aud, _ = O.decrit(f)
        rms = 20 * np.log10(np.sqrt(np.mean(seg ** 2)) + 1e-9)
        print(f"{i:4d}-{i + pas:4.0f}s  {rms:6.1f} dB  " + ", ".join(f"{l} {q:.2f}" for l, q in aud))
