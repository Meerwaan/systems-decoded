"""Cherche une musique de fond libre (CC0 / domaine public) sur Openverse et la fait écouter par earshot.

  python scripts/oreilles/musique.py <dossier de travail> "<cible en anglais>" "<requête 1>" "<requête 2>" …

Télécharge les candidats (60 s et plus) dans <dossier>/brut/, puis classe : ressemblance CLAP à la cible,
ce qu'AudioSet entend, et écarte toute piste où l'on entend une voix ou un chant (la voix d'Eric doit rester seule).
Écrit <dossier>/candidats.json.
"""
import json, os, sys, urllib.parse, urllib.request, warnings
import numpy as np
sys.path.insert(0, r"C:\Users\merwa.ORDI-MERWAN\Documents\ytb-GTA_actu\pipeline")
import oreilles as O

API = "https://api.openverse.org/v1/audio/"
LIC = ("cc0", "pdm")
UA = {"User-Agent": "audio-search/1.0"}
VOIX = ("speech", "singing", "vocal", "choir", "rapping", "narration", "chant", "male speech", "female speech")

dossier, cible, requetes = os.path.abspath(sys.argv[1]), sys.argv[2], sys.argv[3:]
brut = os.path.join(dossier, "brut")
os.makedirs(brut, exist_ok=True)
vus = {}
for q in requetes:
    url = API + "?" + urllib.parse.urlencode({"q": q, "license": ",".join(LIC), "page_size": 20})
    try:
        res = json.loads(urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=60).read())["results"]
    except Exception as e:
        print("requête refusée :", q, e); continue
    for r in res:
        if r.get("license") in LIC and (r.get("duration") or 0) >= 25000 and r["id"] not in vus:
            vus[r["id"]] = r
print(len(vus), "candidats de plus de 25 s")
fichiers = []
for oid, r in vus.items():
    ext = (r.get("filetype") or "mp3").lower()
    p = os.path.join(brut, f"{oid}.{ext}")
    if not os.path.exists(p):
        try:
            data = urllib.request.urlopen(urllib.request.Request(r["url"], headers=UA), timeout=90).read()
            if len(data) > 40_000_000: continue
            open(p, "wb").write(data)
        except Exception as e:
            print("  téléchargement raté", oid, e); continue
    fichiers.append((oid, p))
# on écoute 60 s au milieu de chaque piste (le début est souvent une intro)
ext_dir = os.path.join(dossier, "extraits"); os.makedirs(ext_dir, exist_ok=True)
ok = []
for oid, p in fichiers:
    e = os.path.join(ext_dir, oid + ".wav")
    if not os.path.exists(e):
        d = vus[oid]["duration"] / 1000
        try:
            O.subprocess.run([O.FF, "-v", "error", "-y", "-ss", str(max(0, d / 2 - 20)), "-t", "40", "-i", p, "-ac", "1", "-ar", "48000", e], check=True)
        except Exception:
            continue
    ok.append((oid, e))
vecs = O.ecoute_fichiers([e for _, e in ok])
qv = O.ecoute_texte([cible])[0]
out = []
for (oid, e), v in zip(ok, vecs):
    with warnings.catch_warnings():
        warnings.simplefilter("ignore")
        aud, reel = O.decrit(e)
    r = vus[oid]
    voix = any(any(k in l.lower() for k in VOIX) and pr >= 0.1 for l, pr in aud)
    out.append({"id": oid, "score": round(float(v @ qv), 3), "titre": r.get("title"), "auteur": r.get("creator"), "licence": r["license"],
                "duree": round(r["duration"] / 1000, 1), "page": r.get("foreign_landing_url"), "fichier": os.path.relpath(os.path.join(brut, os.path.basename([p for i, p in fichiers if i == oid][0])), dossier),
                "audioset": ", ".join(f"{l} {pr:.2f}" for l, pr in aud), "voix": voix})
out.sort(key=lambda x: (x["voix"], -x["score"]))
json.dump(out, open(os.path.join(dossier, "candidats.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
for x in out[:15]:
    print(f"{x['score']:.3f} {'VOIX ' if x['voix'] else '     '}{x['duree']:6.1f}s {x['licence']:<4} {str(x['titre'])[:40]:<40} | {x['audioset'][:60]}")
