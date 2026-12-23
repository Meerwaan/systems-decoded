# LE MOTEUR COMMUN DES ÉCLATÉS (Enn, depuis le 18/12) — tout ce qui ne dépend pas de l'objet, sorti du pilote (E90, le groupe de sécurité).
# Un éclaté n'écrit plus que ce qui lui est propre dans episodes/<ep>/blender/eclate.py : les organes, les pivots,
# l'éclatement (EXP, SPIN), les gestes de chaque organe, l'eau, les gouttes, le lieu, les poses de caméra, les ancres.
# Recette : docs/recette-eclate.md ; pas à pas : docs/chaine-eclate.md ; modèle : kit/template-eclate/blender/eclate.py.
#
#   E = Eclate(sys.argv)            charge eclate.json et les trois .glb de Sculta (detail, dos, avant), à l'échelle (1 u = 1 cm)
#   E.organs({...})                 chaque pièce et son organe ; E.materials(windows=…) : matière, bronze, coupe, fondu
#   E.origin(nom, (x, y, z))        un pivot en cm ; E.rest() fige les positions de repos (E.L0)
#   E.explode(EXP, SPIN, …)         s'ouvre (dévissage vrai, envol en cascade, respiration) puis se referme avant la coupe
#   E.spring_out(nom, axe, amp)     un ressort libéré s'allonge et rebondit ; E.cut(glisse) : la coupe en quart
#   E.flow_tube(…), E.drop(…)       l'eau dans les perçages, une goutte ; E.studio(centre) : la lumière
#   E.place_window(…) + E.place_* + E.place_done()   le vrai lieu, à la première et à la dernière seconde
#   E.camera(SHOTS)                 un seul mouvement d'Hermite qui passe par chaque pose et boucle
#   E.finish(ANCH, motion={…}, on_events=fn)   écrit les clés, puis : events | anchors | rendu
#
# Axes (ceux de Sculta) : Z = le haut, −Y = vers la caméra. Les clés sont réunies par canal et écrites à la fin.
import bpy, sys, math, json, os
from mathutils import Vector
from . import materials as M, lights as Lt, render as R, assets as A, anim as AN

CM = 0.01
VEILLE = (0.36, 1.0, 0.69)
SIGNAL = (1.0, 0.36, 0.18)
INK = (0.81, 0.78, 0.69)
BRONZE = (0.085, 0.07, 0.055)

# the matters a Sculta `mat("…")` can name; any other name is brass
BASE = {
    "laiton": dict(color=(0.78, 0.56, 0.26), rough=0.30, metal=1.0, noise=0.06),
    "laiton_satin": dict(color=(0.74, 0.55, 0.28), rough=0.40, metal=1.0, noise=0.06),
    "chrome": dict(color=(0.88, 0.89, 0.9), rough=0.16, metal=1.0),
    "acier": dict(color=(0.82, 0.84, 0.86), rough=0.28, metal=1.0),
    "acier_poli": dict(color=(0.86, 0.87, 0.88), rough=0.2, metal=1.0),
    "acier_ressort": dict(color=(0.7, 0.72, 0.74), rough=0.3, metal=1.0),
    "noir": dict(color=(0.03, 0.03, 0.034), rough=0.45),
    "caoutchouc": dict(color=(0.025, 0.025, 0.025), rough=0.7),
    "blanc": dict(color=(0.66, 0.65, 0.62), rough=0.42, noise=0.04),
}


def ease_out(x): x = min(max(x, 0.0), 1.0); return 1 - (1 - x) ** 4
def ease_io(x): x = min(max(x, 0.0), 1.0); return 4 * x ** 3 if x < 0.5 else 1 - (-2 * x + 2) ** 3 / 2
def smooth(x): x = min(max(x, 0.0), 1.0); return x * x * (3 - 2 * x)


def surface_detail(nt, bsdf, rough0, grime=True):
    """What the hand feels, the eye sees: machining (~0.7 mm) and smudges (~1 cm) in the roughness, dirt in the
    threads and the crevices (a short local occlusion), edges rounded by a fraction of a millimetre that catch a glint."""
    geo = M.node(nt, "ShaderNodeNewGeometry", (-1800, 500))
    n1 = M.node(nt, "ShaderNodeTexNoise", (-1600, 600), Scale=1400.0, Detail=8.0)
    n2 = M.node(nt, "ShaderNodeTexNoise", (-1600, 400), Scale=90.0, Detail=4.0)
    nt.links.new(geo.outputs["Position"], n1.inputs["Vector"]); nt.links.new(geo.outputs["Position"], n2.inputs["Vector"])
    r = M.math(nt, "ADD", M.math(nt, "MULTIPLY_ADD", n1.outputs["Fac"], 0.1, rough0 - 0.05), M.math(nt, "MULTIPLY_ADD", n2.outputs["Fac"], 0.16, -0.08), clamp=True)
    nt.links.new(r, bsdf.inputs["Roughness"])
    if grime:
        ao = M.node(nt, "ShaderNodeAmbientOcclusion", (-1200, 800)); ao.inputs["Distance"].default_value = 0.004; ao.only_local = True; ao.samples = 8
        base = tuple(bsdf.inputs["Base Color"].default_value)
        nt.links.new(M.mix(nt, (base[0] * 0.32, base[1] * 0.27, base[2] * 0.22, 1), base, ao.outputs["AO"]), bsdf.inputs["Base Color"])
    bev = M.node(nt, "ShaderNodeBevel", (-1000, -300)); bev.inputs["Radius"].default_value = 0.00035; bev.samples = 6
    nt.links.new(bev.outputs["Normal"], bsdf.inputs["Normal"])
    return bev


class Eclate:
    def __init__(self, argv):
        args = argv[argv.index("--") + 1:]
        self.kit, self.epdir, self.out, self.frames_arg, self.samples = args[:5]
        self.draft = "draft" in args
        self.SPEC = json.load(open(os.path.join(self.epdir, "eclate.json"), encoding="utf-8"))
        self.FPS = self.SPEC["fps"]; self.D = self.SPEC["duration"]; self.N = round(self.D * self.FPS)  # image N = image 0
        self.T = self.SPEC.get("t", {})
        cp = self.SPEC.get("coupe", {})
        self.SHELLS = list(cp.get("coques", []))
        # the quarter cut (`npm run eclate -- <ep> coupe` writes dos/avant from it): y < 0 and (z > cz, or x > cx)
        self.CUTP = (cp.get("z", 0.0), cp.get("x"))
        self.EV, self.TRK, self.INTERP, self.FADE, self.ORGAN, self.PLACE = [], {}, {}, {}, {}, []
        self.WIN, self.HATCH = [], {}
        self.t_fly, self.t_back = {}, {}
        self.cam = self.tg = None
        self._water = None
        bpy.ops.wm.read_factory_settings(use_empty=True)
        self.sc = sc = bpy.context.scene
        d = os.path.join(self.epdir, "sculta")
        for f in ("detail.glb", "dos.glb", "avant.glb"):
            if os.path.exists(os.path.join(d, f)): bpy.ops.import_scene.gltf(filepath=os.path.join(d, f))
        for o in [o for o in sc.objects if o.type == "EMPTY"]:
            for c in o.children: c.parent = None
        self.O = O = {o.name.split(".")[0]: o for o in sc.objects if o.type == "MESH"}
        for o in O.values():
            o.parent = None
            if o.data.users > 1: o.data = o.data.copy()   # same-shape pieces share a mesh at import: origin() on one moved the others (E01, five drivers)
            o.rotation_mode = "XYZ"
            o.scale = tuple(s * CM for s in o.scale); o.location = o.location * CM
        for o in [o for o in sc.objects if o.type == "EMPTY"]: bpy.data.objects.remove(o)
        bpy.context.view_layer.update()

    # ───────── time, events, keys ─────────
    def F(self, t): return round(t * self.FPS)

    def ev(self, kind, t, **kw):
        """An event of the animation, at its exact instant (s): sounds and texts land on these, never by ear."""
        self.EV.append({"id": kind, "t": round(float(t), 4), **kw})

    def k(self, idb, path, idx, f, v, interp=None):
        self.TRK.setdefault((idb, path, idx), []).append((f, v))
        if interp: self.INTERP[(idb, path, idx)] = interp

    def kvec(self, o, path, f, v):
        for i in range(3): self.k(o, path, i, f, v[i])

    def khide(self, o, f, v): self.k(o, "hide_render", 0, f, float(v))

    # ───────── organs and the schema: who is named when ─────────
    def organs(self, mapping, default="corps"):
        """{organ: "piece piece …"} — every piece belongs to one organ; the pieces not listed belong to `default`."""
        self.ORGAN_DEFAULT = default
        for org, names in mapping.items():
            for n in (names.split() if isinstance(names, str) else names): self.ORGAN[n] = org
        return self.ORGAN

    def organ_of(self, name):
        return self.ORGAN.get(name.replace("dos_", "").replace("av_", ""), getattr(self, "ORGAN_DEFAULT", "corps"))

    def dim_series(self, organ, gain):
        N = self.N
        raw = []
        for f in range(N + 1):
            v = 0.0
            for a, b, lit in self.WIN:
                if a <= f < b and organ not in lit: v = 1.0
            raw.append(v)
        sm = [sum(raw[max(0, f - 4):f + 5]) / len(raw[max(0, f - 4):f + 5]) for f in range(N + 1)]
        fs, vs, prev = [], [], None
        for f, v in enumerate(sm):
            v = round(v * gain, 3)
            if v != prev:
                if prev is not None and fs and fs[-1] != f - 1: fs.append(f - 1); vs.append(prev)
                fs.append(f); vs.append(v); prev = v
        return fs, vs

    # ───────── materials: matter → bronze when another organ is named → the cut faces → fade (the front quarter) ─────────
    def cut_shader(self, nt, sh, name, key, col, metal):
        """The faces the quarter cut leaves. Brass: the section of a body — darker than the parts it holds, matte, hatched at 45°
        (the sign alternates from one piece to its neighbour, as on a drawing). The parts inside: their own matter, flat.
        Every section is outlined: a dark line where the cut meets the piece's own surfaces, so that two sections that touch
        never read as one block."""
        cz, cx = self.CUTP
        geo = M.node(nt, "ShaderNodeNewGeometry", (-1200, -600))
        P = M.node(nt, "ShaderNodeSeparateXYZ", (-1000, -500)); Nn = M.node(nt, "ShaderNodeSeparateXYZ", (-1000, -800))
        nt.links.new(geo.outputs["Position"], P.inputs[0]); nt.links.new(geo.outputs["Normal"], Nn.inputs[0])
        def near(s_, v): return M.math(nt, "LESS_THAN", M.math(nt, "ABSOLUTE", M.math(nt, "SUBTRACT", s_, v)), 0.0003)
        front = M.math(nt, "LESS_THAN", P.outputs["Y"], 0.0)
        m1 = M.math(nt, "MULTIPLY", near(P.outputs["Y"], -0.0001), M.math(nt, "LESS_THAN", Nn.outputs["Y"], -0.9))
        m2 = M.math(nt, "MULTIPLY", M.math(nt, "MULTIPLY", near(P.outputs["Z"], round((cz + 0.01) * CM, 6)), M.math(nt, "GREATER_THAN", Nn.outputs["Z"], 0.9)), front)
        mask = M.math(nt, "MAXIMUM", m1, m2)
        if cx is not None:
            m3 = M.math(nt, "MULTIPLY", M.math(nt, "MULTIPLY", near(P.outputs["X"], round((cx + 0.01) * CM, 6)), M.math(nt, "GREATER_THAN", Nn.outputs["X"], 0.9)), front)
            mask = M.math(nt, "MAXIMUM", mask, m3)
        brass = key.startswith("laiton")
        if brass:
            base = (0.36, 0.25, 0.11)
            sg = self.HATCH.get(name, 1)
            d = M.math(nt, "MULTIPLY_ADD", M.math(nt, "ADD", P.outputs["Y"], P.outputs["Z"]), float(sg), P.outputs["X"])
            line = M.math(nt, "LESS_THAN", M.math(nt, "FRACT", M.math(nt, "DIVIDE", d, 0.0022)), 0.2)
            colr = M.mix(nt, (*base, 1), (base[0] * 0.42, base[1] * 0.42, base[2] * 0.42, 1), line)
            rough, met = 0.55, 0.25
        else:
            bright = {"blanc": 0.95, "chrome": 0.5, "acier": 0.7, "caoutchouc": 1.0}.get(key, 0.85)
            colr = (*[c * bright for c in col], 1)
            rough, met = (0.4, 0.0) if not metal else (0.2, 0.85)        # steel cut: polished, dark, with glints — never as white as PTFE
        bv = M.node(nt, "ShaderNodeBevel", (-1000, -1100)); bv.inputs["Radius"].default_value = 0.00055; bv.samples = 8
        dt = M.node(nt, "ShaderNodeVectorMath", (-800, -1100)); dt.operation = "DOT_PRODUCT"
        nt.links.new(bv.outputs["Normal"], dt.inputs[0]); nt.links.new(geo.outputs["Normal"], dt.inputs[1])
        mr = M.node(nt, "ShaderNodeMapRange", (-600, -1100))
        mr.inputs["From Min"].default_value = 0.93; mr.inputs["From Max"].default_value = 0.995
        mr.inputs["To Min"].default_value = 1.0; mr.inputs["To Max"].default_value = 0.0
        nt.links.new(dt.outputs["Value"], mr.inputs["Value"])
        colr = M.mix(nt, colr, (0.012, 0.011, 0.01, 1), mr.outputs["Result"])
        cutb = M.node(nt, "ShaderNodeBsdfPrincipled", (500, -500))
        nt.links.new(colr, cutb.inputs["Base Color"]) if hasattr(colr, "is_output") else None
        if not hasattr(colr, "is_output"): cutb.inputs["Base Color"].default_value = colr
        cutb.inputs["Metallic"].default_value = met; cutb.inputs["Roughness"].default_value = rough
        cm = M.node(nt, "ShaderNodeMixShader", (800, -100))
        nt.links.new(mask, cm.inputs[0]); nt.links.new(sh, cm.inputs[1]); nt.links.new(cutb.outputs[0], cm.inputs[2])
        return cm.outputs[0]

    def build_mat(self, obj, slot_i, key, gains):
        name = f"E_{obj.name}_{slot_i}"
        b = dict(BASE[key]); col = b["color"]; metal = b.get("metal", 0.0)
        m = M.paint(name, b.pop("color"), **b)
        nt = m.node_tree
        bsdf = next(n for n in nt.nodes if n.type == "BSDF_PRINCIPLED")
        outn = next(n for n in nt.nodes if n.type == "OUTPUT_MATERIAL")
        surface_detail(nt, bsdf, BASE[key].get("rough", 0.5))
        sh = bsdf.outputs[0]
        org = self.organ_of(obj.name)
        body = org == getattr(self, "ORGAN_DEFAULT", "corps")
        gain = gains[0] if body else gains[1]
        fs, vs = self.dim_series(org, gain)
        if obj.name.startswith("dos_") and not body: sh = self.cut_shader(nt, sh, obj.name, key, col, metal)   # dims with its organ
        if len(fs) > 1:
            dimb = M.node(nt, "ShaderNodeBsdfPrincipled", (500, 300))
            dimb.inputs["Base Color"].default_value = (*BRONZE, 1)
            dimb.inputs["Metallic"].default_value = 0.75; dimb.inputs["Roughness"].default_value = 0.42
            dm = M.node(nt, "ShaderNodeMixShader", (650, 200))
            nt.links.new(sh, dm.inputs[1]); nt.links.new(dimb.outputs[0], dm.inputs[2])
            AN.keys(nt, dm.inputs[0].path_from_id() + ".default_value", 0, fs, vs)
            sh = dm.outputs[0]
        if obj.name.startswith("dos_") and body: sh = self.cut_shader(nt, sh, obj.name, key, col, metal)  # the frame: never dimmed
        if obj.name.startswith("av_"):  # the front quarter: it slides toward the lens and fades
            tr = M.node(nt, "ShaderNodeBsdfTransparent", (800, 300))
            fm = M.node(nt, "ShaderNodeMixShader", (1000, 100))
            nt.links.new(sh, fm.inputs[1]); nt.links.new(tr.outputs[0], fm.inputs[2])
            self.FADE[name] = (nt, fm.inputs[0])
            sh = fm.outputs[0]
        nt.links.new(sh, outn.inputs[0])
        outn.location = (1300, 0)
        return m

    def materials(self, windows, hatch=None, override=None, gains=(0.55, 0.85)):
        """windows: [(t0 s, t1 s, {organs named})] — while an organ is named, every other piece goes bronze (the body only
        half: gains[0]). hatch: {"dos_<piece>": ±1}, the sense of the hatching on a brass section. override: {piece: matter}."""
        self.WIN = [(self.F(a), self.F(b), set(lit)) for a, b, lit in windows]
        self.HATCH = dict(hatch or {})
        for name, o in self.O.items():
            for i, slot in enumerate(o.material_slots):
                key = (slot.material.name if slot.material else "").split(".")[0]
                if key not in BASE: key = "laiton"
                if override and name in override: key = override[name]
                slot.material = self.build_mat(o, i, key, gains)

    # ───────── pivots ─────────
    def origin(self, n, p_cm):
        o = self.O[n] if isinstance(n, str) else n
        self.sc.cursor.location = Vector(p_cm) * CM
        bpy.ops.object.select_all(action="DESELECT"); o.select_set(True); bpy.context.view_layer.objects.active = o
        bpy.ops.object.origin_set(type="ORIGIN_CURSOR")

    def rest(self):
        """The rest positions, once the pivots are set: every move is written from them."""
        self.L0 = {n: o.location.copy() for n, o in self.O.items()}
        return self.L0

    # ───────── 1 · the opening: the threaded parts unscrew, everything floats apart, breathes, and screws back ─────────
    def explode(self, EXP, SPIN, spread, *, t_open=2.1, step=0.045, t_back=4.2, step_back=0.04, dmax=None,
                fly_start=None, back_start=None, target=None, fly_dur=None,
                pitch=0.55, w0=1.55, tau=0.32, breath=0.06, imp=0.62):
        """EXP: {piece: ((dx, dy, dz) cm along its mounting axis, rank d: 0 = outside … the heart)}.
        SPIN: {piece: (rotation channel, unscrew sign, unit axis outward, (unscrew from, to) s)} — a right-hand thread,
        counter-clockwise seen from outside: the thread carries the piece out (pitch cm per turn, enlarged) until it lets
        go, then it flies, still spinning (w0 turns/s at most: a hexagon takes 30° a frame before it seems to turn back).
        Defaults: the flight starts at t_open + step × d (a threaded piece: the instant its last thread lets go); the way
        back at t_back + step_back × (dmax − d) — the heart first. fly_start/back_start/target/fly_dur(n, d…) override them."""
        F, FPS, O, L0, CM_ = self.F, self.FPS, self.O, self.L0, CM
        spread = Vector(spread)
        dmax = max(d for _, d in EXP.values()) if dmax is None else dmax
        _fs = fly_start or (lambda n, d: SPIN[n][3][1] if n in SPIN else t_open + step * d)
        _bs = back_start or (lambda n, d: t_back + step_back * (dmax - d))
        _tg = target or (lambda n, off: Vector((off[0] * spread.x, off[1] * spread.y, off[2] * spread.z)))
        _fd = fly_dur or (lambda n: 1.0)
        CUTF = F(self.T["cut"])
        self.spread = spread
        for n, (off, d) in EXP.items():
            o = O[n]; E = _tg(n, off)
            t_f = _fs(n, d); t_b = _bs(n, d)
            self.t_fly[n], self.t_back[n] = t_f, t_b
            FLY = _fd(n)
            self.ev("envol", t_f, piece=n, organe=self.ORGAN.get(n), duree=FLY, note="part de sa place, vite puis se pose en douceur (ease-out)")
            self.ev("retour", t_b, piece=n, organe=self.ORGAN.get(n))
            if n in SPIN:
                _ua, _ub = SPIN[n][3]
                self.ev("devissage", _ua, piece=n, fin=_ub, note="tourne sur son filet et sort au pas, sur place")
                self.ev("filet_lache", _ub, piece=n, note="le dernier filet lâche : la pièce s'envole en tournant encore")
                self.ev("filet_reprend", t_b + 0.55, piece=n, note="revient au début du filet, se revisse")
                self.ev("serre", t_b + 1.01, piece=n, note="vissée à fond : arrêt net")
            else:
                self.ev("pose", t_b + imp, piece=n, note="se pose à sa place (contact)")
            sp = SPIN.get(n)
            if sp:
                ch, sgn, ax, (ua, ub) = sp; ax = Vector(ax)
                ang = 0.0; rel = None; A_hold = None
            for f in range(0, CUTF + 1):
                t = f / FPS
                # the flight out, then the breathing, then the way back
                x_out = ease_out((t - t_f) / FLY)
                br = 1 + breath * smooth((t - t_f - FLY) / 1.3)
                off_t = E * (x_out * br)
                if sp:
                    # angular speed: ramps up while the thread turns, decays once it lets go
                    if t < ua: w = 0.0
                    elif t < ub: w = w0 * smooth((t - ua) / 0.18)
                    else: w = w0 * math.exp(-(t - ub) / tau)
                    if t < t_b: ang += w / FPS
                    if t >= ub and rel is None: rel = ang          # the turns made on the thread: it lets go here
                    thread = ax * (pitch * (ang if rel is None else rel))
                if t >= t_b:
                    if sp:
                        # back: fly in to where the thread catches, then screw home (the thread pulls it in, it stops tight)
                        if A_hold is None: A_hold = ang; O_hold = E * (1 + breath * smooth((t_b - t_f - FLY) / 1.3)) * ease_out((t_b - t_f) / FLY)
                        A_eng = rel
                        x = ease_io((t - t_b) / 0.55)
                        if x < 1:
                            a_now = A_hold + (A_eng - A_hold) * x
                            pos = L0[n] + (O_hold * (1 - x) + ax * (pitch * A_eng)) * CM_
                        else:
                            y = smooth((t - t_b - 0.55) / 0.46)
                            a_now = A_eng * (1 - y)
                            pos = L0[n] + ax * (pitch * a_now) * CM_
                        self.kvec(o, "location", f, pos)
                        self.k(o, "rotation_euler", ch, f, sgn * 2 * math.pi * a_now)
                        continue
                    O_hold_ = E * (1 + breath * smooth((t_b - t_f - FLY) / 1.3)) * ease_out((t_b - t_f) / FLY)
                    off_t = O_hold_ * (1 - ease_io((t - t_b) / imp))
                    self.kvec(o, "location", f, L0[n] + off_t * CM_)
                    continue
                if sp:
                    self.kvec(o, "location", f, L0[n] + (off_t + thread) * CM_)
                    self.k(o, "rotation_euler", ch, f, sgn * 2 * math.pi * ang)
                else:
                    self.kvec(o, "location", f, L0[n] + off_t * CM_)

    def spring_out(self, n, idx, amp, hz=3.0, damp=4.5):
        """A spring let go in the exploded view: it lengthens and bounces (damped, hz), and is compressed on the way back."""
        t_rel, t_back = self.t_fly[n], self.t_back[n]
        def val(t):
            u = t - t_rel
            return 1.0 if u <= 0 else 1 + amp * (1 - math.exp(-damp * u) * math.cos(2 * math.pi * hz * u))
        vb = val(t_back)
        for f in range(0, self.F(self.T["cut"]) + 1):
            t = f / self.FPS
            v = val(t) if t < t_back else vb + (1 - vb) * ease_io((t - t_back) / 0.5)
            self.k(self.O[n], "scale", idx, f, v * CM)
        return t_rel, t_back

    def spring_events(self, names):
        for n in names:
            self.ev("ressort_libere", self.t_fly[n], piece=n, note="s'allonge et rebondit (3 Hz, amorti)")
            self.ev("ressort_comprime", self.t_back[n], piece=n, duree=0.5)

    # ───────── 2 · the cut: the shells swap for their cut halves; the front quarter slides toward the lens and fades ─────────
    def cut(self, slide_cm=(0.6, -9.0, 2.4)):
        F = self.F
        CUT, UNCUT = F(self.T["cut"]), F(self.T["uncut"])
        self.ev("coupe", CUT / self.FPS, note="les coques pleines laissent place aux coupes ; le quart avant glisse vers l'objectif et s'efface", fin=(CUT + 16) / self.FPS)
        self.ev("coupe_refermee", UNCUT / self.FPS, note="le quart avant revient et se pose", fin=(UNCUT + 18) / self.FPS)
        SLIDE = Vector(slide_cm) * CM
        for n in self.SHELLS:
            O = self.O
            self.khide(O[n], 0, False); self.khide(O[n], CUT, True); self.khide(O[n], UNCUT + 18, False)
            for p in ("dos_", "av_"):
                self.khide(O[p + n], 0, True); self.khide(O[p + n], CUT, False); self.khide(O[p + n], UNCUT + 18, True)
            av = O["av_" + n]; a0 = av.location.copy()
            self.kvec(av, "location", CUT, a0); self.kvec(av, "location", CUT + 16, a0 + SLIDE)
            self.kvec(av, "location", UNCUT, a0 + SLIDE); self.kvec(av, "location", UNCUT + 18, a0)
        for name, (nt, sock) in self.FADE.items():
            p = sock.path_from_id() + ".default_value"
            for f, v in ((0, 0.0), (CUT + 2, 0.0), (CUT + 16, 1.0), (UNCUT, 1.0), (UNCUT + 16, 0.0)): self.k(nt, p, 0, f, v)
        return CUT, UNCUT

    # ───────── the water: glowing tubes in the bores, filled along their length, a flow that moves ─────────
    def flow_tube(self, name, pts_cm, r_cm, fill_keys, hot_keys=None, speed=1.0, on_keys=None, split=None, open_keys=None, fade_in=0.0, tm_keys=None):
        """Water in the bores: a tube swept along `pts_cm`, point attributes `s` (length run, cm) and `a` (around, 0–1).
        Present where s < fill (keyed, a soft front) × `on`; clear water tinted cold → hot by `hot`; bubbles carried by
        `tm` (the distance the water has run: keyed — it stops when the water stops)."""
        import bmesh
        pts = [Vector(p) for p in pts_cm]
        dense = [pts[0]]
        for a_, b_ in zip(pts, pts[1:]):
            n = max(2, int((b_ - a_).length / 0.2))
            for i in range(1, n + 1): dense.append(a_.lerp(b_, i / n))
        S = [0.0]
        for a_, b_ in zip(dense, dense[1:]): S.append(S[-1] + (b_ - a_).length)
        me = bpy.data.meshes.new(name); bm = bmesh.new()
        seg = 32; rings = []
        for i, p in enumerate(dense):
            t = (dense[min(i + 1, len(dense) - 1)] - dense[max(i - 1, 0)]).normalized()
            ref = Vector((0, 0, 1)) if abs(t.z) < 0.9 else Vector((0, 1, 0))
            u = t.cross(ref).normalized(); v = t.cross(u).normalized()
            rings.append([bm.verts.new(p + (u * math.cos(2 * math.pi * j / seg) + v * math.sin(2 * math.pi * j / seg)) * r_cm) for j in range(seg)])
        for ra, rb in zip(rings, rings[1:]):
            for j in range(seg): bm.faces.new((ra[j], ra[(j + 1) % seg], rb[(j + 1) % seg], rb[j]))
        bm.faces.new(list(reversed(rings[0]))); bm.faces.new(rings[-1])
        bm.to_mesh(me); bm.free()
        me.attributes.new("s", "FLOAT", "POINT").data.foreach_set("value", [S[i] for i in range(len(rings)) for _ in range(seg)])
        me.attributes.new("a", "FLOAT", "POINT").data.foreach_set("value", [j / seg for _ in range(len(rings)) for j in range(seg)])
        for p in me.polygons: p.use_smooth = True
        o = bpy.data.objects.new(name, me); self.sc.collection.objects.link(o); o.scale = (CM, CM, CM)
        m, nt, bsdf = M.new("F_" + name)
        at = M.node(nt, "ShaderNodeAttribute", (-1800, 0)); at.attribute_name = "s"
        aa = M.node(nt, "ShaderNodeAttribute", (-1800, -150)); aa.attribute_name = "a"
        vals = {}
        for i, (key, v0) in enumerate((("fill", 0.0), ("hot", 0.0), ("on", 1.0), ("tm", 0.0))):
            nd = M.node(nt, "ShaderNodeValue", (-1800, -300 - 150 * i)); nd.label = key; nd.outputs[0].default_value = v0; vals[key] = nd
        sv = at.outputs["Fac"]
        pres = M.math(nt, "MULTIPLY", M.math(nt, "MINIMUM", M.math(nt, "MULTIPLY", M.math(nt, "SUBTRACT", vals["fill"].outputs[0], sv), 1.5), 1.0, clamp=True), vals["on"].outputs[0])
        if fade_in: pres = M.math(nt, "MULTIPLY", pres, M.math(nt, "MINIMUM", M.math(nt, "MULTIPLY", sv, 1 / fade_in), 1.0, clamp=True))
        tint = M.mix(nt, (0.55, 1.0, 0.8, 1), (1.0, 0.45, 0.24, 1), vals["hot"].outputs[0])
        # bubbles: a sparse cellular pattern in (along the flow − run, around), small bright beads
        cell = 0.5
        cx = M.node(nt, "ShaderNodeCombineXYZ", (-1100, -500))
        nt.links.new(M.math(nt, "MULTIPLY", M.math(nt, "SUBTRACT", sv, vals["tm"].outputs[0]), 1 / cell), cx.inputs[0])
        nt.links.new(M.math(nt, "MULTIPLY", aa.outputs["Fac"], 2 * math.pi * r_cm / cell), cx.inputs[1])
        vor = M.node(nt, "ShaderNodeTexVoronoi", (-900, -500)); vor.voronoi_dimensions = "2D"; vor.inputs["Scale"].default_value = 1.0
        nt.links.new(cx.outputs[0], vor.inputs["Vector"])
        mr = M.node(nt, "ShaderNodeMapRange", (-700, -500)); mr.clamp = True
        mr.inputs["From Min"].default_value = 0.09; mr.inputs["From Max"].default_value = 0.17; mr.inputs["To Min"].default_value = 1.0; mr.inputs["To Max"].default_value = 0.0
        nt.links.new(vor.outputs["Distance"], mr.inputs["Value"])
        sep = M.node(nt, "ShaderNodeSeparateColor", (-700, -700)); nt.links.new(vor.outputs["Color"], sep.inputs[0])
        bead = M.math(nt, "MULTIPLY", mr.outputs[0], M.math(nt, "GREATER_THAN", sep.outputs[0], 0.7))
        bsdf.inputs["Roughness"].default_value = 0.04; bsdf.inputs["IOR"].default_value = 1.33
        bsdf.inputs["Transmission Weight"].default_value = 1.0
        nt.links.new(tint, bsdf.inputs["Base Color"])
        nt.links.new(M.mix(nt, tint, (1, 1, 1, 1), bead), bsdf.inputs["Emission Color"])
        nt.links.new(M.math(nt, "MULTIPLY", pres, M.math(nt, "MULTIPLY_ADD", bead, 2.2, 0.22)), bsdf.inputs["Emission Strength"])
        tr = M.node(nt, "ShaderNodeBsdfTransparent", (600, 300)); mx = M.node(nt, "ShaderNodeMixShader", (750, 100))
        nt.links.new(M.math(nt, "MINIMUM", M.math(nt, "MULTIPLY", pres, 3.0), 1.0, clamp=True), mx.inputs[0])
        nt.links.new(tr.outputs[0], mx.inputs[1]); nt.links.new(bsdf.outputs[0], mx.inputs[2])
        outn = next(n for n in nt.nodes if n.type == "OUTPUT_MATERIAL"); nt.links.new(mx.outputs[0], outn.inputs[0])
        o.data.materials.append(m)
        o.visible_shadow = False
        def kv(key, keys, interp=None):
            p = vals[key].outputs[0].path_from_id() + ".default_value"
            for f, v in keys: self.k(nt, p, 0, f, v, interp)
        kv("fill", fill_keys)
        if hot_keys: kv("hot", hot_keys)
        if on_keys: kv("on", on_keys)
        kv("tm", tm_keys or [(0, 0.0), (self.N, speed * 4.0 * self.D)], "LINEAR")
        return o, S[-1]

    # ───────── a drop: it swells at a tip, then falls ─────────
    def water(self):
        if self._water is None:
            w = M.glass("goutte", tint=(0.9, 1.0, 0.95), rough=0.02, ior=1.33)
            wb = next(n for n in w.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
            wb.inputs["Emission Color"].default_value = (*VEILLE, 1); wb.inputs["Emission Strength"].default_value = 0.6
            self._water = w
        return self._water

    def drop(self, name, tip_cm, form0, form1, fall, g=1.0, size=1.0, frames=13):
        """A tear of water at tip_cm: it swells from form0 to form1 (frames, None: already there), falls from `fall`
        (g: gravity × g — under 1, a slow motion) for `frames` images."""
        water = self.water()
        TIP = Vector(tip_cm)
        bpy.ops.mesh.primitive_uv_sphere_add(radius=0.42, location=(0, 0, 0), segments=48, ring_count=24)
        d = bpy.context.object; d.name = name; d.data.materials.append(water)
        for p in d.data.polygons: p.use_smooth = True
        # a tear: the top drawn up toward the tip
        for v in d.data.vertices:
            if v.co.z > 0: v.co.z *= 1.0 + 0.9 * (v.co.z / 0.42) ** 2; v.co.x *= 1 - 0.35 * (v.co.z / 0.8); v.co.y *= 1 - 0.35 * (v.co.z / 0.8)
        d.scale = (CM, CM, CM)
        if form0 is not None:
            for f, s in ((form0, 0.05), (form1, 1.0)):
                self.k(d, "scale", 0, f, s * size * CM); self.k(d, "scale", 1, f, s * size * CM); self.k(d, "scale", 2, f, s * size * CM)
                self.kvec(d, "location", f, (TIP - Vector((0, 0, 0.55 * s * size))) * CM)
        hang = TIP - Vector((0, 0, 0.55 * size))
        for i in range(0, frames):
            t = i / self.FPS; f = fall + i
            z = hang.z - 0.5 * 981.0 * g * t * t
            self.kvec(d, "location", f, Vector((hang.x, hang.y, z)) * CM)
        return d

    # ───────── the light: a soft key high left (warm), a rim behind, the studio HDRI for the reflections ─────────
    def studio(self, cen_cm, hdri="studio_small_08", strength=0.24, key=34.0, rim=46.0, under=3.0):
        """The studio turns once over the loop (the HDRI's rotation): the reflections sweep the brass even when it holds still."""
        Lt.world_hdri(A.polyhaven_hdri(hdri), strength=strength, background=(0, 0, 0))
        _wnt = self.sc.world.node_tree; _mp = next(n for n in _wnt.nodes if n.type == "MAPPING")
        for f, v in ((0, 0.0), (self.N, 2 * math.pi)): self.k(_wnt, _mp.inputs["Rotation"].path_from_id() + ".default_value", 2, f, v, "LINEAR")
        CEN = Vector(cen_cm) * CM
        Lt.light("cle", "AREA", CEN + Vector((-0.55, -0.7, 0.75)), aim=CEN, energy=key, color=(1.0, 0.88, 0.74), size=0.4)
        Lt.light("contre", "AREA", CEN + Vector((0.6, 0.55, 0.4)), aim=CEN, energy=rim, color=(1.0, 0.84, 0.66), size=0.3)
        Lt.light("douche", "AREA", CEN + Vector((0.2, -0.3, -0.6)), aim=CEN, energy=under, color=(0.85, 0.92, 1.0), size=0.6)

    # ───────── the place: where everyone has seen the object — only for the first and the last second ─────────
    def place_window(self, in0, in1, out0, out1):
        """The room fades out between in0 and in1 (s) and comes back between out0 and out1: the first image and the last
        show the object where it lives, so that it is recognised at 00:00 without a word."""
        self.IN0, self.IN1, self.OUT0, self.OUT1 = self.F(in0), self.F(in1), self.F(out0), self.F(out1)

    def place_fade(self, m):
        nt = m.node_tree; bsdf = next(n for n in nt.nodes if n.type == "BSDF_PRINCIPLED"); outn = next(n for n in nt.nodes if n.type == "OUTPUT_MATERIAL")
        tr = M.node(nt, "ShaderNodeBsdfTransparent", (600, 300)); mx = M.node(nt, "ShaderNodeMixShader", (800, 100))
        nt.links.new(bsdf.outputs[0], mx.inputs[1]); nt.links.new(tr.outputs[0], mx.inputs[2]); nt.links.new(mx.outputs[0], outn.inputs[0])
        pth = mx.inputs[0].path_from_id() + ".default_value"
        for f, v in ((0, 0.0), (self.IN0, 0.0), (self.IN1, 1.0), (self.OUT0, 1.0), (self.OUT1, 0.0)): self.k(nt, pth, 0, f, v)
        return m

    def place_mat(self, name, color, rough, metal=0.0, coat=0.0, noise=0.0, detail=False):
        m = M.paint(name, color, rough=rough, metal=metal, coat=coat, noise=noise)
        if detail: surface_detail(m.node_tree, next(n for n in m.node_tree.nodes if n.type == "BSDF_PRINCIPLED"), rough)
        return self.place_fade(m)

    def place(self, obj, mat, name, smooth=True):
        obj.name = name; obj.data.materials.append(mat); self.PLACE.append(obj)
        if smooth:
            for pg in obj.data.polygons: pg.use_smooth = True
        return obj

    def aged_copper(self, name):
        """Copper that has lived years in a cellar: darker, satin, never a mirror; an oxidation in patches (brown, matte)
        and a dull film along the pipe — the shine of new copper burned the frame in the wide shots."""
        m = M.paint(name, (0.5, 0.27, 0.16), rough=0.48, metal=1.0)
        nt = m.node_tree; bsdf = next(n for n in nt.nodes if n.type == "BSDF_PRINCIPLED")
        geo = M.node(nt, "ShaderNodeNewGeometry", (-1600, 0))
        nz = M.node(nt, "ShaderNodeTexNoise", (-1400, 100), Scale=14.0, Detail=7.0, Roughness=0.62)
        fine = M.node(nt, "ShaderNodeTexNoise", (-1400, -200), Scale=260.0, Detail=4.0)
        nt.links.new(geo.outputs["Position"], nz.inputs["Vector"]); nt.links.new(geo.outputs["Position"], fine.inputs["Vector"])
        mr = M.node(nt, "ShaderNodeMapRange", (-1150, 100))
        mr.inputs["From Min"].default_value = 0.46; mr.inputs["From Max"].default_value = 0.66
        nt.links.new(nz.outputs["Fac"], mr.inputs["Value"]); ox = mr.outputs["Result"]          # 0 = copper, 1 = oxidised
        nt.links.new(M.mix(nt, (0.5, 0.27, 0.16, 1), (0.17, 0.09, 0.06, 1), ox), bsdf.inputs["Base Color"])
        nt.links.new(M.math(nt, "ADD", M.math(nt, "MULTIPLY_ADD", ox, 0.3, 0.44), M.math(nt, "MULTIPLY_ADD", fine.outputs["Fac"], 0.12, -0.06), clamp=True), bsdf.inputs["Roughness"])
        nt.links.new(M.math(nt, "MULTIPLY_ADD", ox, -0.45, 1.0), bsdf.inputs["Metallic"])
        bev = M.node(nt, "ShaderNodeBevel", (-1000, -400)); bev.inputs["Radius"].default_value = 0.0004; bev.samples = 6
        nt.links.new(bev.outputs["Normal"], bsdf.inputs["Normal"])
        return self.place_fade(m)

    def cyl(self, name, mat, r, depth, loc, rot=(0, 0, 0), verts=96):
        bpy.ops.mesh.primitive_cylinder_add(radius=r * CM, depth=depth * CM, location=Vector(loc) * CM, rotation=rot, vertices=verts)
        return self.place(bpy.context.object, mat, name, smooth=verts > 8)

    def place_light(self, name, kind, loc, aim, e, col, size):
        """A light of the place (a bulb, a window): down while the room fades, back up at the end."""
        L = Lt.light(name, kind, loc, aim=aim, energy=e, color=col, size=size)
        for f, v in ((0, e), (self.IN0, e), (self.IN1, 0.0), (self.OUT0, 0.0), (self.OUT1, e)): self.k(L.data, "energy", 0, f, v)
        return L

    def place_done(self):
        """Hidden once fully clear (clear layers stack up: past transparent_max_bounces Cycles paints black)."""
        for o in self.PLACE:
            self.khide(o, 0, False); self.khide(o, self.IN1, True); self.khide(o, self.OUT0, False)

    # ───────── the camera: one continuous move (no cut), a slow drift so the frame never freezes ─────────
    def camera(self, SHOTS, drift=(5.0, 1.2), fstop=(0.3, 5.6)):
        """SHOTS: [(t s, subject centre cm, direction subject → camera, frame height cm, subject on screen px (x, y))].
        The last pose must be the first (t = duration): the loop. A cubic Hermite path through every pose (tangents from
        the neighbours, wrapped round the loop): the camera keeps its speed through a pose instead of stopping on it.
        drift: a slow orbit (°, over the loop, and × 3) that closes on itself; fstop: × frame height, at least f/…"""
        sc, CM_, N, FPS, D = self.sc, CM, self.N, self.FPS, self.D
        bpy.ops.object.camera_add(); cam = bpy.context.object; cam.data.sensor_fit = "VERTICAL"; cam.data.sensor_height = 24
        cam.data.lens = 50; cam.data.clip_start = 0.01
        tg = bpy.data.objects.new("cible", None); sc.collection.objects.link(tg)
        c = cam.constraints.new("TRACK_TO"); c.target = tg
        cam.data.dof.use_dof = True; cam.data.dof.focus_object = tg
        VFOV = 2 * math.atan(12 / 50)
        _P = [(t, list(c_) + list(Vector(d).normalized()) + [h] + list(sp)) for t, c_, d, h, sp in SHOTS]
        def _tan(i):
            n = len(_P)
            if 0 < i < n - 1: (ta, pa), (tb, pb) = _P[i - 1], _P[i + 1]
            else: (ta, pa), (tb, pb) = (_P[n - 2][0] - D, _P[n - 2][1]), _P[1]
            return [(y - x) / (tb - ta) for x, y in zip(pa, pb)]
        _T = [_tan(i) for i in range(len(_P))]
        def shot_at(t):
            for i in range(len(_P) - 1):
                (t0, p0), (t1, p1) = _P[i], _P[i + 1]
                if t0 <= t <= t1:
                    dt = t1 - t0; u = (t - t0) / dt
                    h00, h10, h01, h11 = 2 * u**3 - 3 * u**2 + 1, u**3 - 2 * u**2 + u, -2 * u**3 + 3 * u**2, u**3 - u**2
                    v = [h00 * a + h10 * dt * ma + h01 * b + h11 * dt * mb for a, b, ma, mb in zip(p0, p1, _T[i], _T[i + 1])]
                    return Vector(v[0:3]), Vector(v[3:6]).normalized(), v[6], Vector(v[7:9])
            p = _P[-1][1]; return Vector(p[0:3]), Vector(p[3:6]).normalized(), p[6], Vector(p[7:9])
        for f in range(N + 1):
            t = f / FPS
            cc, dd, h, spx = shot_at(t)
            # the drift: a slow orbit that closes on itself over the loop — the frame never holds still
            a = math.radians(drift[0]) * math.sin(2 * math.pi * t / D) + math.radians(drift[1]) * math.sin(2 * math.pi * 3 * t / D)
            dd = Vector((dd.x * math.cos(a) - dd.y * math.sin(a), dd.x * math.sin(a) + dd.y * math.cos(a), dd.z)).normalized()
            dist = (h * CM_ / 2) / math.tan(VFOV / 2)
            view = -dd
            camup = (Vector((0, 0, 1)) - view * view.z).normalized()
            camright = view.cross(camup).normalized()
            # the subject at spx on screen: aim off it by the screen offset, in metres at the subject's distance
            w = h * 9 / 16
            target = cc * CM_ - camup * ((960 - spx.y) / 1920 * h * CM_) + camright * ((540 - spx.x) / 1080 * w * CM_)
            pos = target + dd * dist
            for i in range(3): self.k(cam, "location", i, f, pos[i]); self.k(tg, "location", i, f, target[i])
            self.k(cam.data, "dof.aperture_fstop", 0, f, max(fstop[1], fstop[0] * h), "LINEAR")  # a macro lens: shallow on the close-ups
        sc.camera = cam
        self.cam, self.tg = cam, tg
        return cam

    # ───────── write every channel, then: the events, the anchors, or the render ─────────
    def finish(self, anchors, motion=None, on_events=None, bloom=0.025, exposure=-0.15, look="AgX - Medium High Contrast"):
        """anchors: {id: [pieces]} — the centre of their world bounding box, projected frame by frame, for the labels.
        motion: {name: object} beyond the pieces (the drops) for motion.json. on_events(): the events that only the
        `events` mode needs (where the water arrives, stops…), added before they are sorted."""
        sc, cam, tg, O, N, FPS = self.sc, self.cam, self.tg, self.O, self.N, self.FPS
        for (idb, path, idx), kv in self.TRK.items():
            kv.sort(key=lambda x: x[0])
            # one value per frame: the last written wins (a later key overrides an earlier one on the same frame)
            dd_ = {}
            for f, v in kv: dd_[f] = v
            fs = sorted(dd_); vs = [dd_[f] for f in fs]
            interp = self.INTERP.get((idb, path, idx)) or ("CONSTANT" if path.startswith("hide_") else ("LINEAR" if idb in (cam, tg) else "BEZIER"))
            AN.keys(idb, path, idx, fs, vs, interp)

        out, frames_arg = self.out, self.frames_arg
        if frames_arg == "events":
            # the events, and every piece's motion frame by frame (world position cm, rotation deg, scale, visible) + the camera
            if on_events: on_events()
            self.EV.sort(key=lambda e: e["t"])
            mo = {"fps": FPS, "frames": N, "objects": {}, "camera": []}
            objs = dict(O); objs.update(motion or {})
            for f in range(N + 1):
                sc.frame_set(f)
                for nm, o in objs.items():
                    mw = o.matrix_world; t_ = mw.to_translation() / CM; r_ = mw.to_euler()
                    mo["objects"].setdefault(nm, []).append([round(t_.x, 3), round(t_.y, 3), round(t_.z, 3), round(math.degrees(r_.x), 2), round(math.degrees(r_.y), 2),
                                                             round(math.degrees(r_.z), 2), round(o.scale.x / CM, 4), round(o.scale.y / CM, 4), round(o.scale.z / CM, 4), 0 if o.hide_render else 1])
                c_ = cam.matrix_world.to_translation() / CM; mo["camera"].append([round(c_.x, 2), round(c_.y, 2), round(c_.z, 2)])
            json.dump({"duration": self.D, "fps": FPS, "events": self.EV}, open(os.path.join(out, "events.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
            json.dump(mo, open(os.path.join(out, "motion.json"), "w"))
            print("events ok", len(self.EV)); sys.exit(0)

        if frames_arg == "anchors":
            from bpy_extras.object_utils import world_to_camera_view
            res = {}
            # the projection reads the render's frame: set it to the film's 1080 × 1920 first (R.setup only runs after this
            # block — left at Blender's 1920 × 1080, every anchor slid toward the centre, up to 240 px off)
            sc.render.resolution_x, sc.render.resolution_y, sc.render.resolution_percentage = 1080, 1920, 100
            sc.render.pixel_aspect_x = sc.render.pixel_aspect_y = 1
            # per frame and per anchor: [cx, cy, x0, y0, x1, y1] in screen px — the projected centre of the pieces' world
            # bounding box, then the screen box of its eight corners (where the piece is, to set a label beside it)
            for f in range(N):
                sc.frame_set(f)
                row = {}
                for aid, pieces in anchors.items():
                    ws = [O[p].matrix_world @ Vector(c) for p in pieces for c in O[p].bound_box]
                    lo = Vector((min(w.x for w in ws), min(w.y for w in ws), min(w.z for w in ws)))
                    hi = Vector((max(w.x for w in ws), max(w.y for w in ws), max(w.z for w in ws)))
                    pr = [world_to_camera_view(sc, cam, w) for w in ws]
                    c = world_to_camera_view(sc, cam, (lo + hi) / 2)
                    xs = [v.x * 1080 for v in pr]; ys = [(1 - v.y) * 1920 for v in pr]
                    row[aid] = [round(c.x * 1080, 1), round((1 - c.y) * 1920, 1), round(min(xs)), round(min(ys)), round(max(xs)), round(max(ys))]
                res[f] = row
            json.dump(res, open(os.path.join(out, "anchors.json"), "w"))
            print("anchors ok", len(res))
            sys.exit(0)

        R.setup(engine="CYCLES", draft=self.draft, samples=int(self.samples), out=out, start=0, end=N - 1, bloom=bloom, vignette=0.0, exposure=exposure, view="AgX")
        sc.view_settings.look = look
        sc.cycles.transparent_max_bounces = 64  # a room fading: many clear layers; past the limit Cycles paints black
        sc.render.film_transparent = True
        sc.render.image_settings.color_mode = "RGBA"
        if frames_arg == "all":
            bpy.ops.render.render(animation=True)
        else:
            for f in [int(x) for x in frames_arg.split(",")]:
                sc.frame_set(f); sc.render.filepath = os.path.join(out, f"{f:04d}.png"); bpy.ops.render.render(write_still=True)
        print("eclate ok", len(O), "pieces")
