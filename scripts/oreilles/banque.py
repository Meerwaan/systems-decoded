"""Les oreilles (earshot) sur la banque de Système Décodé, kit/sons/.

Outils partagés avec le projet GTA (pipeline/oreilles.py, son venv et ses modèles) ; les règles et la banque restent les nôtres.

  python scripts/oreilles/banque.py etiquette        -> écoute chaque son de kit/sons, écrit kit/sons/oreilles.json
  python scripts/oreilles/banque.py cherche "<desc>" -> les sons de la banque les plus proches d'une description (en anglais)
"""
import json, os, sys, warnings
import numpy as np
GTA = r"C:\Users\merwa.ORDI-MERWAN\Documents\ytb-GTA_actu\pipeline"
sys.path.insert(0, GTA)
import oreilles as O

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SONS = os.path.join(ROOT, "kit", "sons")
OUT = os.path.join(SONS, "oreilles.json")
FICHES = os.path.join(SONS, "banque-fiches.json")


def charge():
    return json.load(open(OUT, encoding="utf-8")) if os.path.exists(OUT) else {}


def etiquette():
    base = charge()
    fiches = json.load(open(FICHES, encoding="utf-8")) if os.path.exists(FICHES) else {}
    wavs = sorted(f for f in os.listdir(SONS) if f.endswith(".wav"))
    a_faire = []
    for f in wavs:
        p = os.path.join(SONS, f)
        sig = f"{os.path.getsize(p)}-{int(os.path.getmtime(p))}"
        if base.get(f, {}).get("sig") != sig:
            a_faire.append((f, p, sig))
    print(f"{len(wavs)} sons, {len(a_faire)} à écouter")
    if a_faire:
        vecs = O.ecoute_fichiers([p for _, p, _ in a_faire])
        tops = O.entendu(vecs)
        prompts = [(fiches.get(f[:-4]) or {}).get("prompt") for f, _, _ in a_faire]
        idx = [i for i, p in enumerate(prompts) if p]
        sim = {}
        if idx:
            tv = O.ecoute_texte([prompts[i] for i in idx])
            for k, i in enumerate(idx):
                sim[i] = float(vecs[i] @ tv[k])
        for i, ((f, p, sig), v, top) in enumerate(zip(a_faire, vecs, tops)):
            with warnings.catch_warnings():
                warnings.simplefilter("ignore")
                aud, reel = O.decrit(p)
            base[f] = {"sig": sig, "v": [round(float(x), 5) for x in v], "entendu": ", ".join(w for w, _ in top),
                       "audioset": ", ".join(f"{l} {q:.2f}" for l, q in aud), "reel": None if reel is None else round(float(reel), 2),
                       "fidele_au_prompt": None if i not in sim else round(sim[i], 3)}
            print(f"  {f:<28} {base[f]['entendu'][:38]:<38} | {base[f]['audioset'][:42]:<42} réel {base[f]['reel']}  prompt {base[f]['fidele_au_prompt']}")
        json.dump(base, open(OUT, "w", encoding="utf-8"), ensure_ascii=False)
    return base


def cherche(desc, n=10):
    base = etiquette()
    q = O.ecoute_texte([desc])[0]
    res = sorted(((float(np.array(d["v"], np.float32) @ q), f) for f, d in base.items()), reverse=True)[:n]
    for s, f in res:
        d = base[f]
        print(f"  {s:.3f}  {f:<28} réel {d['reel']}  · entendu : {d['entendu']} · {d['audioset']}")


if __name__ == "__main__":
    c = sys.argv[1] if len(sys.argv) > 1 else ""
    if c == "etiquette":
        etiquette()
    elif c == "cherche":
        cherche(sys.argv[2])
    else:
        print(__doc__)
