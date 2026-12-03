"""Deuxième écoute des musiques candidates : ressemblance à notre ton (documentaire tendu, pas horreur),
régularité (une musique de fond ne doit pas avoir de coups qui sautent sous la voix), et place laissée à la voix (300 Hz-3 kHz)."""
import json, os, sys
import numpy as np
sys.path.insert(0, r"C:\Users\merwa.ORDI-MERWAN\Documents\ytb-GTA_actu\pipeline")
import oreilles as O
d = os.path.abspath(sys.argv[1])
c = [x for x in json.load(open(os.path.join(d, "candidats.json"), encoding="utf-8")) if not x["voix"]][:30]
ex = [os.path.join(d, "extraits", x["id"] + ".wav") for x in c]
v = O.ecoute_fichiers(ex)
T = O.ecoute_texte(["modern documentary underscore, tense cinematic electronic pulse, investigative, instrumental",
                    "minimal dark ambient pad with a slow steady rhythm, background music for narration",
                    "horror movie music, scary creepy",
                    "dramatic orchestral hits, epic trailer drums"])
for x, e, vec in zip(c, ex, v):
    s = vec @ T.T
    sig = O.decode(e)
    n = int(0.4 * O.SR)
    db = np.array([20 * np.log10(np.sqrt(np.mean(sig[i:i + n] ** 2)) + 1e-9) for i in range(0, len(sig) - n, n)])
    spec = np.abs(np.fft.rfft(sig[: O.SR * 20])); f = np.fft.rfftfreq(min(len(sig), O.SR * 20), 1 / O.SR)
    voix = spec[(f > 300) & (f < 3000)].sum() / (spec.sum() + 1e-9)
    x.update({"docu": round(float(s[0]), 3), "fond": round(float(s[1]), 3), "horreur": round(float(s[2]), 3), "trailer": round(float(s[3]), 3),
              "sauts_db": round(float(np.percentile(db, 95) - np.percentile(db, 20)), 1), "medium_voix": round(float(voix), 2)})
    x["note"] = round(x["docu"] + x["fond"] - 0.7 * max(0, x["horreur"] - 0.2) - 0.5 * max(0, x["trailer"] - 0.2) - 0.01 * max(0, x["sauts_db"] - 8), 3)
c.sort(key=lambda x: -x["note"])
json.dump(c, open(os.path.join(d, "candidats_tri.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
for x in c[:12]:
    print(f"{x['note']:.3f} docu {x['docu']:.2f} fond {x['fond']:.2f} horreur {x['horreur']:.2f} trailer {x['trailer']:.2f} sauts {x['sauts_db']:4.1f} dB médium {x['medium_voix']:.2f} {x['duree']:6.1f}s  {str(x['titre'])[:36]} ({x['id'][:8]})")
