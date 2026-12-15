"""Les repères d'un film → numéros d'image, pour qu'un plan Blender tombe sur les mots.

La construction du film (`npm run build`, ou n'importe quelle commande qui le reconstruit) résout `episode.json` et
`audio/vo.json` (les mots dits, à la milliseconde) dans `gen/episode.data.js` ; on lit ce résultat, la même source que
les actes. Formes reconnues, comme `kit/lib/ref.mjs` : `12.4` · `beat` (début du beat) · `beat$` (sa fin) ·
`beat:mot` (le mot dit, ou le début d'un mot, la forme parlée d'un nombre comprise) · `repère` (episode.json → cues)
· suivi de `+0.2` / `-0.1` secondes.

    C = Cues("episodes/072-feu-rouge")
    C.t("explode"), C.frame("eclate:ouvre+0.1"), C.shots(cuts)
"""
import json, os, re, math, unicodedata


def _norm(s):
    s = unicodedata.normalize("NFD", s.lower())
    return "".join(c for c in s if unicodedata.category(c) != "Mn" and (c.isalnum()))


class Cues:
    def __init__(self, ep_dir, fps=30):
        f = os.path.join(ep_dir, "gen", "episode.data.js")
        txt = open(f, encoding="utf8").read()
        self.d = json.loads(re.sub(r"^\s*window\.__EPISODE\s*=\s*", "", txt).rstrip().rstrip(";"))
        self.fps = fps or self.d.get("fps", 30)
        self.beats = {b["id"]: b for b in self.d["beats"]}
        self.cues = self.d.get("cues", {})
        self.duration = self.d["duration"]

    def t(self, ref):
        if isinstance(ref, (int, float)):
            return float(ref)
        m = re.match(r"^(.*?)([+-]\d+(?:\.\d+)?)?$", ref.strip())
        base, off = m.group(1), float(m.group(2) or 0)
        try:
            return float(base) + off
        except ValueError:
            pass
        if base in self.cues:
            return self.cues[base] + off
        if base.endswith("$") and base[:-1] in self.beats:
            return self.beats[base[:-1]]["end"] + off
        if ":" in base:
            bid, word = base.split(":", 1)
            w = _norm(word)
            for x in self.beats[bid]["words"]:
                if w in (x.get("k"), x.get("ks")) or _norm(x["t"]).startswith(w) or (x.get("ks") or "").startswith(w):
                    return x["s"] + off
            raise KeyError(f"mot introuvable : {ref}")
        if base in self.beats:
            return self.beats[base]["start"] + off
        raise KeyError(f"repère inconnu : {ref}")

    def frame(self, ref):
        """The first frame that shows the moment (a cut at t is drawn from ceil(t·fps))."""
        return int(math.ceil(self.t(ref) * self.fps - 1e-6))

    def shots(self, cuts):
        """[(first frame, last frame)] between the film's cuts (seconds)."""
        n = int(round(self.duration * self.fps))
        edges = sorted({0, *[int(math.ceil(c * self.fps - 1e-6)) for c in cuts if 0 < c < self.duration], n})
        return [(a, b - 1) for a, b in zip(edges, edges[1:]) if b > a]
