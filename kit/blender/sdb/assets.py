"""Les matières et ciels scannés, gratuits (CC0), téléchargés une fois et gardés dans .cache/blender-assets/.

    tex = polyhaven_tex("asphalt_02")        -> {"diff": chemin, "rough": …, "nor": …, "disp": …}
    hdr = polyhaven_hdri("hansaplatz")       -> chemin du .hdr
    tex = ambientcg("Asphalt012")            -> même dictionnaire (zip ambientCG, CC0)

Chaque asset téléchargé est noté dans .cache/blender-assets/credits.json (source, licence, auteurs) : la description
d'un film en tire ses crédits si un asset n'est pas CC0. Rien ne s'achète, rien ne demande de compte.
Piège : Poly Haven refuse l'agent HTTP par défaut de Python (403) — on en donne un.
"""
import json, os, urllib.request, zipfile, io

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", ".."))
CACHE = os.path.join(ROOT, ".cache", "blender-assets")
UA = {"User-Agent": "systemes-decodes-kit/1.0 (blender)"}


def _get(url):
    return urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=120).read()


def _credit(key, row):
    f = os.path.join(CACHE, "credits.json")
    data = json.load(open(f, encoding="utf8")) if os.path.exists(f) else {}
    if key not in data:
        data[key] = row
        os.makedirs(CACHE, exist_ok=True)
        json.dump(data, open(f, "w", encoding="utf8"), indent=1, ensure_ascii=False)


def _save(path, url):
    if not os.path.exists(path):
        os.makedirs(os.path.dirname(path), exist_ok=True)
        data = _get(url)
        with open(path + ".part", "wb") as fh:
            fh.write(data)
        os.replace(path + ".part", path)
    return path


# Poly Haven's names for the maps we use → ours
PH_MAPS = {"Diffuse": "diff", "Rough": "rough", "nor_gl": "nor", "Displacement": "disp", "AO": "ao", "Metal": "metal"}


def polyhaven_tex(asset, res="2k", maps=("Diffuse", "Rough", "nor_gl", "Displacement")):
    d = os.path.join(CACHE, "polyhaven", asset, res)
    out = {}
    index = os.path.join(d, "files.json")
    if not os.path.exists(index):
        os.makedirs(d, exist_ok=True)
        files = json.loads(_get(f"https://api.polyhaven.com/files/{asset}"))
        json.dump(files, open(index, "w"))
        info = json.loads(_get(f"https://api.polyhaven.com/info/{asset}"))
        _credit("polyhaven:" + asset, {"source": f"https://polyhaven.com/a/{asset}", "licence": "CC0", "auteurs": list(info.get("authors", {}).keys())})
    files = json.load(open(index))
    for m in maps:
        if m not in files:
            continue
        fmt = files[m][res]
        ext = "jpg" if "jpg" in fmt else ("png" if "png" in fmt else next(iter(fmt)))
        url = fmt[ext]["url"]
        out[PH_MAPS.get(m, m)] = _save(os.path.join(d, os.path.basename(url)), url)
    return out


def polyhaven_hdri(asset, res="2k"):
    d = os.path.join(CACHE, "polyhaven", asset, res)
    path = os.path.join(d, f"{asset}_{res}.hdr")
    if not os.path.exists(path):
        files = json.loads(_get(f"https://api.polyhaven.com/files/{asset}"))
        info = json.loads(_get(f"https://api.polyhaven.com/info/{asset}"))
        _credit("polyhaven:" + asset, {"source": f"https://polyhaven.com/a/{asset}", "licence": "CC0", "auteurs": list(info.get("authors", {}).keys())})
        _save(path, files["hdri"][res]["hdr"]["url"])
    return path


def ambientcg(asset, res="2K-JPG"):
    d = os.path.join(CACHE, "ambientcg", asset, res)
    if not os.path.isdir(d) or not os.listdir(d):
        os.makedirs(d, exist_ok=True)
        z = zipfile.ZipFile(io.BytesIO(_get(f"https://ambientcg.com/get?file={asset}_{res}.zip")))
        z.extractall(d)
        _credit("ambientcg:" + asset, {"source": f"https://ambientcg.com/view?id={asset}", "licence": "CC0", "auteurs": ["ambientCG (Lennart Demes)"]})
    out = {}
    for f in os.listdir(d):
        low = f.lower()
        key = "diff" if "_color" in low else "rough" if "_roughness" in low else "nor" if "_normalgl" in low else "disp" if "_displacement" in low else "ao" if "_ambientocclusion" in low else "metal" if "_metalness" in low else None
        if key:
            out[key] = os.path.join(d, f)
    return out
