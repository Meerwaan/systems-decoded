# ÉCLATÉ E01 — le groupe de sécurité, seul, en boucle de 24 s (docs/recette-eclate.md).
# Les pièces viennent de Sculta (../sculta/*.sculta → *.glb, cotes du 079, en cm) ; Blender ne fait que la lumière, la
# caméra, les matières et l'animation. Le fond (halo) et les étiquettes sont posés après (scripts/eclate.mjs).
#   blender -b -P eclate.py -- <kit/blender> <dossier E01> <sortie> <all|anchors|f1,f2,…> <échantillons> [draft]
# Axes (ceux de Sculta) : X = le sens de l'eau (réseau −x → +x), Z = le haut, −Y = vers la caméra. 1 unité Sculta = 1 cm.
import bpy, sys, math, json, os
from mathutils import Vector

kit, epdir, out, frames_arg, samples = sys.argv[sys.argv.index("--") + 1:][:5]
draft = "draft" in sys.argv[sys.argv.index("--") + 1:]
sys.path.insert(0, kit)
from sdb import materials as M, lights as Lt, render as R, assets as A, anim as AN

SPEC = json.load(open(os.path.join(epdir, "eclate.json"), encoding="utf-8"))
FPS = SPEC["fps"]; N = round(SPEC["duration"] * FPS)  # 720 images : 0 … 719, l'image 720 est l'image 0
T = SPEC["t"]
def F(t): return round(t * FPS)
# every event of the animation, at its exact instant (s): the sound is placed on these, never by ear (mode `events`)
EV = []
def ev(kind, t, **kw): EV.append({"id": kind, "t": round(float(t), 4), **kw})
CM = 0.01
VEILLE = (0.36, 1.0, 0.69)
SIGNAL = (1.0, 0.36, 0.18)
INK = (0.81, 0.78, 0.69)
BRONZE = (0.085, 0.07, 0.055)

bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
D = os.path.join(epdir, "sculta")
for f in ("detail.glb", "dos.glb", "avant.glb"):
    bpy.ops.import_scene.gltf(filepath=os.path.join(D, f))
for o in [o for o in sc.objects if o.type == "EMPTY"]:
    for c in o.children: c.parent = None
O = {o.name.split(".")[0]: o for o in sc.objects if o.type == "MESH"}
for o in O.values():
    o.parent = None
    o.rotation_mode = "XYZ"
    o.scale = tuple(s * CM for s in o.scale); o.location = o.location * CM
for o in [o for o in sc.objects if o.type == "EMPTY"]: bpy.data.objects.remove(o)
bpy.context.view_layer.update()

SHELLS = "rob_ecrou rob_corps siege_g siege_d bille presse corps joint_plat chapeau embout collier".split()
ORGAN = {}
for n in "rob_ecrou rob_corps siege_g siege_d bille tige joint_tige1 joint_tige2 presse papillon vis".split(): ORGAN[n] = "robinet"
for n in "clapet clapet_torique clapet_disque clapet_joint clapet_ressort".split(): ORGAN[n] = "clapet"
for n in "joint_plat chapeau axe joint disque tige_levee ressort_soupape manette".split(): ORGAN[n] = "soupape"
for n in "embout collier".split(): ORGAN[n] = "evac"
ORGAN["corps"] = "corps"
def organ_of(name):
    return ORGAN.get(name.replace("dos_", "").replace("av_", ""), "corps")

# ───────── keys: gathered per channel, written at once ─────────
TRK = {}
INTERP = {}
def k(idb, path, idx, f, v, interp=None):
    TRK.setdefault((idb, path, idx), []).append((f, v))
    if interp: INTERP[(idb, path, idx)] = interp
def kvec(o, path, f, v):
    for i in range(3): k(o, path, i, f, v[i])
def khide(o, f, v): k(o, "hide_render", 0, f, float(v))

# ───────── the schema: who is named when (focus windows, frames) ─────────
WIN = [  # (from, to, organs that keep their matter) — every other piece goes bronze
    (F(T["robinet"][0]), F(T["robinet"][1]), {"robinet"}),
    (F(T["clapet"][0]), F(T["clapet"][1]), {"clapet"}),
    (F(T["soupape"][0]), F(17.2), {"soupape"}),
    (F(17.2), F(T["soupape"][1]), {"soupape", "evac"}),
]
def dim_series(organ, gain):
    raw = []
    for f in range(N + 1):
        v = 0.0
        for a, b, lit in WIN:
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

# ───────── materials: matter → bronze when another organ is named → chalk on the cut faces → fade (the front quarter) ─────────
BASE = {
    "laiton": dict(color=(0.78, 0.56, 0.26), rough=0.30, metal=1.0, noise=0.06),
    "laiton_satin": dict(color=(0.74, 0.55, 0.28), rough=0.40, metal=1.0, noise=0.06),
    "chrome": dict(color=(0.88, 0.89, 0.9), rough=0.16, metal=1.0),
    "acier": dict(color=(0.82, 0.84, 0.86), rough=0.28, metal=1.0),
    "acier_poli": dict(color=(0.86, 0.87, 0.88), rough=0.2, metal=1.0),
    "acier_ressort": dict(color=(0.7, 0.72, 0.74), rough=0.3, metal=1.0),
    "noir": dict(color=(0.03, 0.03, 0.034), rough=0.45),
    "caoutchouc": dict(color=(0.025, 0.025, 0.025), rough=0.7),
    "blanc": dict(color=(0.8, 0.79, 0.76), rough=0.42, noise=0.04),
}
FADE = {}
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
def build_mat(obj, slot_i, key):
    name = f"E_{obj.name}_{slot_i}"
    b = dict(BASE[key]); col = b["color"]; metal = b.get("metal", 0.0)
    m = M.paint(name, b.pop("color"), **b)
    nt = m.node_tree
    bsdf = next(n for n in nt.nodes if n.type == "BSDF_PRINCIPLED")
    outn = next(n for n in nt.nodes if n.type == "OUTPUT_MATERIAL")
    bev = surface_detail(nt, bsdf, BASE[key].get("rough", 0.5))
    sh = bsdf.outputs[0]
    org = organ_of(obj.name)
    gain = 0.55 if org == "corps" else 0.85
    fs, vs = dim_series(org, gain)
    if len(fs) > 1:
        dimb = M.node(nt, "ShaderNodeBsdfPrincipled", (500, 300))
        dimb.inputs["Base Color"].default_value = (*BRONZE, 1)
        dimb.inputs["Metallic"].default_value = 0.75; dimb.inputs["Roughness"].default_value = 0.42
        dm = M.node(nt, "ShaderNodeMixShader", (650, 200))
        nt.links.new(sh, dm.inputs[1]); nt.links.new(dimb.outputs[0], dm.inputs[2])
        AN.keys(nt, dm.inputs[0].path_from_id() + ".default_value", 0, fs, vs)
        sh = dm.outputs[0]
    if obj.name.startswith("dos_"):  # the faces the quarter cut leaves: chalk, matte, never dimmed
        geo = M.node(nt, "ShaderNodeNewGeometry", (-1200, -600))
        P = M.node(nt, "ShaderNodeSeparateXYZ", (-1000, -500)); Nn = M.node(nt, "ShaderNodeSeparateXYZ", (-1000, -800))
        nt.links.new(geo.outputs["Position"], P.inputs[0]); nt.links.new(geo.outputs["Normal"], Nn.inputs[0])
        def near(s, v): return M.math(nt, "LESS_THAN", M.math(nt, "ABSOLUTE", M.math(nt, "SUBTRACT", s, v)), 0.0003)
        front = M.math(nt, "LESS_THAN", P.outputs["Y"], 0.0)
        m1 = M.math(nt, "MULTIPLY", near(P.outputs["Y"], -0.0001), M.math(nt, "LESS_THAN", Nn.outputs["Y"], -0.9))
        m2 = M.math(nt, "MULTIPLY", M.math(nt, "MULTIPLY", near(P.outputs["Z"], 0.0001), M.math(nt, "GREATER_THAN", Nn.outputs["Z"], 0.9)), front)
        m3 = M.math(nt, "MULTIPLY", M.math(nt, "MULTIPLY", near(P.outputs["X"], 0.0501), M.math(nt, "GREATER_THAN", Nn.outputs["X"], 0.9)), front)
        mask = M.math(nt, "MAXIMUM", M.math(nt, "MAXIMUM", m1, m2), m3)
        chalk = M.node(nt, "ShaderNodeBsdfPrincipled", (500, -500))  # the cut: the same metal, machined flat — paler, satin
        chalk.inputs["Base Color"].default_value = (*[c * 0.8 + 0.2 * w for c, w in zip(col, (0.95, 0.85, 0.66))], 1)
        chalk.inputs["Metallic"].default_value = 0.55 * metal + 0.1; chalk.inputs["Roughness"].default_value = 0.36
        nt.links.new(bev.outputs["Normal"], chalk.inputs["Normal"])
        cm = M.node(nt, "ShaderNodeMixShader", (800, -100))
        nt.links.new(mask, cm.inputs[0]); nt.links.new(sh, cm.inputs[1]); nt.links.new(chalk.outputs[0], cm.inputs[2])
        sh = cm.outputs[0]
    if obj.name.startswith("av_"):  # the front quarter: it slides toward the lens and fades
        tr = M.node(nt, "ShaderNodeBsdfTransparent", (800, 300))
        fm = M.node(nt, "ShaderNodeMixShader", (1000, 100))
        nt.links.new(sh, fm.inputs[1]); nt.links.new(tr.outputs[0], fm.inputs[2])
        FADE[name] = (nt, fm.inputs[0])
        sh = fm.outputs[0]
    nt.links.new(sh, outn.inputs[0])
    outn.location = (1300, 0)
    return m

for name, o in O.items():
    for i, slot in enumerate(o.material_slots):
        key = (slot.material.name if slot.material else "").split(".")[0]
        if key not in BASE: key = "laiton"
        if name == "clapet_disque": key = "noir"
        slot.material = build_mat(o, i, key)

# ───────── pivots ─────────
def origin(o, p_cm):
    sc.cursor.location = Vector(p_cm) * CM
    bpy.ops.object.select_all(action="DESELECT"); o.select_set(True); bpy.context.view_layer.objects.active = o
    bpy.ops.object.origin_set(type="ORIGIN_CURSOR")
RX = -7.0
for n in ("bille", "dos_bille", "tige", "papillon", "vis", "presse"): origin(O[n], (RX, 0, 0))  # on the stem's axis (Y)
origin(O["clapet_ressort"], (-1.4, 0, 0))          # the spring's far end, fixed: it shortens toward it
origin(O["ressort_soupape"], (5, 0, 8.46))          # under the cap: the spring shortens upward
origin(O["rob_ecrou"], (-11.0, 0, 0))               # on the pipe's axis (X): it unscrews about it
for n, z in (("chapeau", 8.0), ("embout", -4.0)): origin(O[n], (5, 0, z))  # on the soupape's axis (Z)
L0 = {n: o.location.copy() for n, o in O.items()}

def ease_out(x): x = min(max(x, 0.0), 1.0); return 1 - (1 - x) ** 4
def ease_io(x): x = min(max(x, 0.0), 1.0); return 4 * x ** 3 if x < 0.5 else 1 - (-2 * x + 2) ** 3 / 2
def smooth(x): x = min(max(x, 0.0), 1.0); return x * x * (3 - 2 * x)

# ───────── 1 · the opening: the threaded parts unscrew, everything floats apart, breathes, and screws back ─────────
# EXP: the offset along its mounting axis (cm, × SPREAD) and its rank d (0 = outside … 16 = the heart)
EXP = {"manette": ((0, 0, 16.8), 0), "axe": ((0, 0, 15.5), 1), "vis": ((-4.5, -6.0, 0), 1), "papillon": ((-4.5, -4.8, 0), 2),
       "chapeau": ((0, 0, 13.2), 3), "presse": ((-4.5, -3.7, 0), 4), "rob_ecrou": ((-9.6, 0, 0), 4), "embout": ((0, 0, -3.2), 5),
       "collier": ((0, 0, -5.6), 5), "joint_plat": ((0, 0, 12.5), 6), "joint_tige2": ((-4.5, -3.0, 0), 7), "joint_tige1": ((-4.5, -2.5, 0), 7),
       "tige": ((-4.5, -1.8, 0), 8), "siege_g": ((-10.0, 0, 0), 8), "ressort_soupape": ((0, 0, 4.4), 9), "bille": ((-9.1, 0, 0), 10),
       "tige_levee": ((0, 0, 4.2), 10), "siege_d": ((-8.4, 0, 0), 11), "rob_corps": ((-4.5, 0, 0), 12), "disque": ((0, 0, 2.8), 13),
       "joint": ((0, 0, 1.8), 13), "clapet_torique": ((-3.5, 0, 0), 14), "clapet": ((-2.0, 0, 0), 14), "clapet_ressort": ((-1.6, 0, 0), 15),
       "clapet_disque": ((-2.6, 0, 0), 15), "clapet_joint": ((-3.0, 0, 0), 16)}
SPREAD = Vector((0.7, 0.8, 0.8))   # x (the pipe) tighter: the vertical frame holds the soupape's stack, not a long line
# the threaded parts: (rotation channel, unscrew sign, unit axis outward, unscrew window s) — a right-hand thread,
# counter-clockwise seen from outside; the thread carries them out (PITCH, enlarged) until it lets go, then they fly, still spinning
SPIN = {"vis": (1, -1, (0, -1, 0), (1.32, 1.96)), "chapeau": (2, 1, (0, 0, 1), (1.42, 2.2)), "rob_ecrou": (0, -1, (-1, 0, 0), (1.5, 2.22)),
        "embout": (2, -1, (0, 0, -1), (1.55, 2.26)), "presse": (1, -1, (0, -1, 0), (1.6, 2.2))}
PITCH = 0.55       # cm per turn (enlarged to be seen)
W0 = 1.55          # turns per second: under the 30° a frame that a hexagon can take before it seems to turn backwards
TAU = 0.32         # s: how fast a released part stops spinning
FLY = 1.0          # s: the flight out (ease-out: fast away, a long soft landing)
BREATH = 0.06      # the exploded view keeps opening, a little, while it holds: the frame never freezes
IMP0, IMP = 4.2, 0.62   # s: the way back starts (heart first), and its duration
CUTF = F(T["cut"])
def fly_start(n, d):
    if n in ("manette", "axe"): return 1.22 + 0.08 * d         # the lever lifts first, slowly: the cap is free to turn
    t = 2.1 + 0.045 * d
    return SPIN[n][3][1] if n in SPIN else t                   # a threaded part flies the instant its last thread lets go
def back_start(n, d):
    # the soupape's tall stack comes home first (it reaches the top of the frame), the lever last of all
    if n == "manette": return 5.0
    if n == "axe": return 4.94
    if EXP[n][0][2] != 0 and EXP[n][0][0] == 0: return 3.95 + 0.04 * (16 - d)
    return IMP0 + 0.04 * (16 - d)
def target(n, off):
    if ORGAN.get(n) == "clapet":  # a cartridge inside the body: in the exploded view it drops out under the axis, to be seen
        return Vector((off[0] * SPREAD.x - 1.0, -0.6, -3.4))
    return Vector((off[0] * SPREAD.x, off[1] * SPREAD.y, off[2] * SPREAD.z))
for n, (off, d) in EXP.items():
    o = O[n]; E = target(n, off)
    t_f = fly_start(n, d); t_b = back_start(n, d)
    FLY = 1.6 if n in ("manette", "axe") else 1.0
    ev("envol", t_f, piece=n, organe=ORGAN.get(n), duree=FLY, note="part de sa place, vite puis se pose en douceur (ease-out)")
    ev("retour", t_b, piece=n, organe=ORGAN.get(n))
    if n in SPIN:
        _ua, _ub = SPIN[n][3]
        ev("devissage", _ua, piece=n, fin=_ub, note="tourne sur son filet et sort au pas, sur place")
        ev("filet_lache", _ub, piece=n, note="le dernier filet lâche : la pièce s'envole en tournant encore")
        ev("filet_reprend", t_b + 0.55, piece=n, note="revient au début du filet, se revisse")
        ev("serre", t_b + 1.01, piece=n, note="vissée à fond : arrêt net")
    else:
        ev("pose", t_b + IMP, piece=n, note="se pose à sa place (contact)")
    sp = SPIN.get(n)
    if sp:
        ch, sgn, ax, (ua, ub) = sp; ax = Vector(ax)
        ang = 0.0; rel = None; A_hold = None
    for f in range(0, CUTF + 1):
        t = f / FPS
        # the flight out, then the breathing, then the way back
        x_out = ease_out((t - t_f) / FLY)
        br = 1 + BREATH * smooth((t - t_f - FLY) / 1.3)
        off_t = E * (x_out * br)
        if sp:
            # angular speed: ramps up while the thread turns, decays once it lets go
            if t < ua: w = 0.0
            elif t < ub: w = W0 * smooth((t - ua) / 0.18)
            else: w = W0 * math.exp(-(t - ub) / TAU)
            if t < t_b: ang += w / FPS
            if t >= ub and rel is None: rel = ang          # the turns made on the thread: it lets go here
            thread = ax * (PITCH * (ang if rel is None else rel))
        if t >= t_b:
            if sp:
                # back: fly in to where the thread catches, then screw home (the thread pulls it in, it stops tight)
                if A_hold is None: A_hold = ang; O_hold = E * (1 + BREATH * smooth((t_b - t_f - FLY) / 1.3)) * ease_out((t_b - t_f) / FLY)
                A_eng = rel
                x = ease_io((t - t_b) / 0.55)
                if x < 1:
                    a_now = A_hold + (A_eng - A_hold) * x
                    pos = L0[n] + (O_hold * (1 - x) + ax * (PITCH * A_eng)) * CM
                else:
                    y = smooth((t - t_b - 0.55) / 0.46)
                    a_now = A_eng * (1 - y)
                    pos = L0[n] + ax * (PITCH * a_now) * CM
                kvec(o, "location", f, pos)
                k(o, "rotation_euler", ch, f, sgn * 2 * math.pi * a_now)
                continue
            O_hold_ = E * (1 + BREATH * smooth((t_b - t_f - FLY) / 1.3)) * ease_out((t_b - t_f) / FLY)
            off_t = O_hold_ * (1 - ease_io((t - t_b) / IMP))
            kvec(o, "location", f, L0[n] + off_t * CM)
            continue
        if sp:
            kvec(o, "location", f, L0[n] + (off_t + thread) * CM)
            k(o, "rotation_euler", ch, f, sgn * 2 * math.pi * ang)
        else:
            kvec(o, "location", f, L0[n] + off_t * CM)

def spring_out(n, idx, amp, d):
    t_rel, t_back = fly_start(n, d), back_start(n, d)
    def val(t):
        u = t - t_rel
        return 1.0 if u <= 0 else 1 + amp * (1 - math.exp(-4.5 * u) * math.cos(2 * math.pi * 3.0 * u))
    vb = val(t_back)
    for f in range(0, CUTF + 1):
        t = f / FPS
        v = val(t) if t < t_back else vb + (1 - vb) * ease_io((t - t_back) / 0.5)
        k(O[n], "scale", idx, f, v * CM)
spring_out("ressort_soupape", 2, 0.14, EXP["ressort_soupape"][1])
spring_out("clapet_ressort", 0, 0.18, EXP["clapet_ressort"][1])
for _n in ("ressort_soupape", "clapet_ressort"):
    ev("ressort_libere", fly_start(_n, EXP[_n][1]), piece=_n, note="s'allonge et rebondit (3 Hz, amorti)")
    ev("ressort_comprime", back_start(_n, EXP[_n][1]), piece=_n, duree=0.5)

# ───────── 2 · the cut: the shells swap for their cut halves; the front quarter slides toward the lens and fades ─────────
CUT, UNCUT = F(T["cut"]), F(T["uncut"])
ev("coupe", CUT / FPS, note="les coques pleines laissent place aux coupes ; le quart avant glisse vers l'objectif et s'efface", fin=(CUT + 16) / FPS)
ev("coupe_refermee", UNCUT / FPS, note="le quart avant revient et se pose", fin=(UNCUT + 18) / FPS)
SLIDE = Vector((0.6, -9.0, 2.4)) * CM
for n in SHELLS:
    khide(O[n], 0, False); khide(O[n], CUT, True); khide(O[n], UNCUT + 18, False)
    for p in ("dos_", "av_"):
        khide(O[p + n], 0, True); khide(O[p + n], CUT, False); khide(O[p + n], UNCUT + 18, True)
    av = O["av_" + n]; a0 = av.location.copy()
    kvec(av, "location", CUT, a0); kvec(av, "location", CUT + 16, a0 + SLIDE)
    kvec(av, "location", UNCUT, a0 + SLIDE); kvec(av, "location", UNCUT + 18, a0)
for name, (nt, sock) in FADE.items():
    p = sock.path_from_id() + ".default_value"
    for f, v in ((0, 0.0), (CUT + 2, 0.0), (CUT + 16, 1.0), (UNCUT, 1.0), (UNCUT + 16, 0.0)): k(nt, p, 0, f, v)

# ───────── 3 · the robinet: a quarter turn shuts the water, a quarter turn back ─────────
R0, R1 = F(T["robinet"][0]), F(T["robinet"][1])
SHUT_A, SHUT_B, OPEN_A, OPEN_B = F(7.9), F(8.35), F(8.75), F(9.15)
ev("robinet_ferme", SHUT_A / FPS, fin=SHUT_B / FPS, note="quart de tour de la poignée ; butée à la fin")
ev("robinet_ouvre", OPEN_A / FPS, fin=OPEN_B / FPS, note="quart de tour retour ; butée à la fin")
for n in ("bille", "dos_bille", "tige", "papillon", "vis"):
    for f, v in ((0, 0.0), (SHUT_A, 0.0), (SHUT_B, math.radians(90)), (OPEN_A, math.radians(90)), (OPEN_B, 0.0)):
        k(O[n], "rotation_euler", 1, f, v)

# ───────── 4 · the clapet: the flow pushes its disc open; water pushed back slams it shut ─────────
C_OPEN, C_SHUT = F(9.75), F(11.75)
ev("clapet_s_ouvre", C_OPEN / FPS, fin=(C_OPEN + 6) / FPS, note="le flux pousse le disque, qui frémit ensuite dans le courant")
ev("clapet_claque", (C_SHUT + 3) / FPS, debut=C_SHUT / FPS, note="l'eau qui revient plaque le disque sur son siège : contact")
for n in ("clapet_disque", "clapet_joint"):
    a0 = L0[n]; b0 = a0 + Vector((0.32, 0, 0)) * CM
    for f, v in ((0, a0), (C_OPEN, a0), (C_OPEN + 6, b0), (C_SHUT, b0), (C_SHUT + 3, a0)): kvec(O[n], "location", f, v)
for f, v in ((0, 1.0), (C_OPEN, 1.0), (C_OPEN + 6, 0.32), (C_SHUT, 0.32), (C_SHUT + 3, 1.0)):
    k(O["clapet_ressort"], "scale", 0, f, v * CM)
for f in range(C_OPEN + 7, C_SHUT - 1):
    w = 0.03 * math.sin(2 * math.pi * 6.5 * f / FPS) * min(1.0, (f - C_OPEN - 7) / 8) * min(1.0, (C_SHUT - 1 - f) / 4)
    for n in ("clapet_disque", "clapet_joint"): kvec(O[n], "location", f, L0[n] + Vector((0.32 + w, 0, 0)) * CM)
    k(O["clapet_ressort"], "scale", 0, f, (0.32 - w / 0.47) * CM)

# ───────── 5 · the soupape: the pressure climbs, the spring gives, the disc lifts, the water goes; it reseats ─────────
S_LIFT, S_SEAT = F(15.3), F(17.35)
ev("soupape_cede", S_LIFT / FPS, fin=(S_LIFT + 5) / FPS, note="le ressort cède, le disque se lève, il vibre pendant que l'eau passe")
ev("soupape_reposee", (S_SEAT + 6) / FPS, debut=S_SEAT / FPS, note="le disque se repose sur son siège : contact")
LIFT = 0.6  # cm (agrandi pour se voir : `sources`)
for n in ("disque", "joint", "tige_levee"):
    a0 = L0[n]; b0 = a0 + Vector((0, 0, LIFT)) * CM
    for f, v in ((0, a0), (S_LIFT, a0), (S_LIFT + 5, b0), (S_SEAT, b0), (S_SEAT + 6, a0)): kvec(O[n], "location", f, v)
spl = 8.46 - 2.19
for f, v in ((0, 1.0), (S_LIFT, 1.0), (S_LIFT + 5, (spl - LIFT) / spl), (S_SEAT, (spl - LIFT) / spl), (S_SEAT + 6, 1.0)):
    k(O["ressort_soupape"], "scale", 2, f, v * CM)
for f in range(S_LIFT + 6, S_SEAT - 1):
    w = 0.035 * math.sin(2 * math.pi * 9.0 * f / FPS) * min(1.0, (f - S_LIFT - 6) / 6) * min(1.0, (S_SEAT - 1 - f) / 4)
    for n in ("disque", "joint", "tige_levee"): kvec(O[n], "location", f, L0[n] + Vector((0, 0, LIFT + w)) * CM)
    k(O["ressort_soupape"], "scale", 2, f, (spl - LIFT - w) / spl * CM)

# ───────── 6 · the water: glowing tubes in the bores, filled along their length, a flow that moves ─────────
def flow_tube(name, pts_cm, r_cm, fill_keys, hot_keys=None, speed=1.0, on_keys=None, split=None, open_keys=None, fade_in=0.0, tm_keys=None):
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
    o = bpy.data.objects.new(name, me); sc.collection.objects.link(o); o.scale = (CM, CM, CM)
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
        for f, v in keys: k(nt, p, 0, f, v, interp)
    kv("fill", fill_keys)
    if hot_keys: kv("hot", hot_keys)
    if on_keys: kv("on", on_keys)
    kv("tm", tm_keys or [(0, 0.0), (N, speed * 4.0 * SPEC["duration"])], "LINEAR")
    return o, S[-1]

# the cold water: from the network, through the robinet's ball and the clapet, up the riser into the tank.
# It runs; the robinet shuts: it stops dead (and the water past it stays, still); it opens: it runs again.
_v = 6.0 / FPS
_x1 = 14.0 + _v * (SHUT_A + 3 - F(7.6)); _x2 = _x1 + _v * (SHUT_B - SHUT_A - 3) * 0.45
_x3 = _x2 + _v * (OPEN_B - OPEN_A) * 0.5
flow_tube("eau_froide", [(-12.5, 0, 0), (0, 0, 0), (0, 0, 7.6)], 0.42, fade_in=1.4,
          fill_keys=[(0, 0.0), (F(6.45), 0.0), (F(7.6), 22.0), (F(19.6), 22.0), (F(20.1), 0.0)],
          on_keys=[(0, 1.0), (F(11.45), 1.0), (F(11.6), 0.0), (F(13.0), 0.0), (F(13.3), 1.0), (F(18.9), 1.0), (F(19.35), 0.0)],
          tm_keys=[(0, 0.0), (F(6.45), 0.0), (F(7.6), 14.0), (SHUT_A + 3, _x1), (SHUT_B, _x2), (OPEN_A, _x2), (OPEN_B, _x3), (N, _x3 + _v * (N - OPEN_B))])
# water pushed back from the tank (it has warmed): down the riser, it stops dead against the clapet's disc
flow_tube("retour", [(0, 0, 4.2), (0, 0, 0), (-1.82, 0, 0)], 0.44,
          fill_keys=[(0, 0.0), (F(11.55), 0.0), (F(11.8), 6.1), (F(12.9), 6.1), (F(13.1), 0.0)],
          hot_keys=[(0, 1.0)], tm_keys=[(0, 0.0), (F(11.55), 0.0), (F(11.8), 6.1), (F(11.9), 6.4), (N, 6.4)])
# the water under the soupape's disc: it warms as the pressure climbs to 7 bars, it runs once the seat opens
flow_tube("pression", [(0.6, 0, 0), (5.0, 0, 0), (5.0, 0, 1.42)], 0.34,
          fill_keys=[(0, 0.0), (F(13.0), 0.0), (F(13.5), 6.0), (F(19.0), 6.0), (F(19.5), 0.0)],
          hot_keys=[(0, 0.0), (F(13.8), 0.0), (F(15.2), 1.0), (S_LIFT + 14, 1.0), (S_SEAT, 0.0)],
          tm_keys=[(0, 0.0), (F(13.5), 0.0), (S_LIFT, 1.2), (S_SEAT, 9.0), (N, 12.0)])
# the water let go: over the seat, round the annulus, down the nozzle
flow_tube("evacuation", [(5.0, 0, 1.75), (6.55, 0, 1.9), (6.55, 0, -1.05), (5.0, 0, -2.15), (5.0, 0, -5.95)], 0.3,
          fill_keys=[(0, 0.0), (S_LIFT + 2, 0.0), (S_LIFT + 24, 14.0), (S_SEAT + 8, 14.0), (F(18.7), 0.0)], speed=1.6)

# ───────── 7 · the drops: one hangs and falls at image 0 (the loop), one at the release ─────────
water = M.glass("goutte", tint=(0.9, 1.0, 0.95), rough=0.02, ior=1.33)
wb = next(n for n in water.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
wb.inputs["Emission Color"].default_value = (*VEILLE, 1); wb.inputs["Emission Strength"].default_value = 0.6
TIP = Vector((5.0, 0, -6.15))
def drop(name, form0, form1, fall, g=1.0, size=1.0, frames=13):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=0.42, location=(0, 0, 0), segments=48, ring_count=24)
    d = bpy.context.object; d.name = name; d.data.materials.append(water)
    for p in d.data.polygons: p.use_smooth = True
    # a tear: the top drawn up toward the tip
    for v in d.data.vertices:
        if v.co.z > 0: v.co.z *= 1.0 + 0.9 * (v.co.z / 0.42) ** 2; v.co.x *= 1 - 0.35 * (v.co.z / 0.8); v.co.y *= 1 - 0.35 * (v.co.z / 0.8)
    d.scale = (CM, CM, CM)
    hang = TIP - Vector((0, 0, 0.55))
    keys = []
    if form0 is not None:
        for f, s in ((form0, 0.05), (form1, 1.0)):
            k(d, "scale", 0, f, s * size * CM); k(d, "scale", 1, f, s * size * CM); k(d, "scale", 2, f, s * size * CM)
            kvec(d, "location", f, (TIP - Vector((0, 0, 0.55 * s * size))) * CM)
    hang = TIP - Vector((0, 0, 0.55 * size))
    for i in range(0, frames):
        t = i / FPS; f = fall + i
        z = hang.z - 0.5 * 981.0 * g * t * t
        kvec(d, "location", f, Vector((hang.x, hang.y, z)) * CM)
    return d
d0 = drop("goutte_boucle", F(SPEC["duration"] - 1.2), N, N)          # swells at the tip … falls on image 720 = image 0
# its fall again at the start (the loop): image 0 → falls
for i in range(0, 5):
    t = i / FPS; z = (TIP.z - 0.55) - 0.5 * 981.0 * t * t
    kvec(d0, "location", i, Vector((TIP.x, TIP.y, z)) * CM)
for f, s in ((0, 1.0), (3, 1.0), (4, 0.0), (F(SPEC["duration"] - 1.2) - 1, 0.0)):
    for i in range(3): k(d0, "scale", i, f, s * CM)
d1 = drop("goutte_soupape", F(16.5), F(17.4), F(17.4), g=0.42, size=1.2, frames=22)
ev("goutte_boucle_se_forme", SPEC["duration"] - 1.2, fin=SPEC["duration"], note="gonfle au bout de l'embout ; tombe à l'image 0")
ev("goutte_tombe", 0.0, note="se détache (image 0 = la boucle)")
ev("goutte_entonnoir", round(math.sqrt(2 * ((TIP.z - 0.55) - (-11.0)) / 981.0), 4), note="entre dans l'entonnoir (bord à z −11 cm)")
ev("goutte_soupape_se_forme", 16.5, fin=17.4)
ev("goutte_soupape_tombe", 17.4, note="ralenti (g × 0,42), sort du cadre par le bas sans rien toucher")
for f, s in ((0, 0.0), (F(16.5) - 1, 0.0)):
    for i in range(3): k(d1, "scale", i, f, s * CM)
for i in range(3): k(d1, "scale", i, F(17.4) + 23, 0.0)

# ───────── 8 · the light: a soft key high left (warm), a rim behind, the studio HDRI for the reflections ─────────
Lt.world_hdri(A.polyhaven_hdri("studio_small_08"), strength=0.24, background=(0, 0, 0))
_wnt = sc.world.node_tree; _mp = next(n for n in _wnt.nodes if n.type == "MAPPING")
for f, v in ((0, 0.0), (N, 2 * math.pi)): k(_wnt, _mp.inputs["Rotation"].path_from_id() + ".default_value", 2, f, v, "LINEAR")
CEN = Vector((-1.5, 0, 2.0)) * CM
Lt.light("cle", "AREA", CEN + Vector((-0.55, -0.7, 0.75)), aim=CEN, energy=34.0, color=(1.0, 0.88, 0.74), size=0.4)
Lt.light("contre", "AREA", CEN + Vector((0.6, 0.55, 0.4)), aim=CEN, energy=46.0, color=(1.0, 0.84, 0.66), size=0.3)
Lt.light("douche", "AREA", CEN + Vector((0.2, -0.3, -0.6)), aim=CEN, energy=3.0, color=(0.85, 0.92, 1.0), size=0.6)

# ───────── 8b · the place: under the water heater, in a cellar — only for the first and the last second ─────────
# Everyone has seen it there: the white tank above, the copper, the funnel under the nozzle. The room then falls away
# (it fades out, its lights go down) and the object stays alone; at the end the room comes back: the loop.
IN0, IN1, OUT0, OUT1 = F(0.9), F(1.5), F(20.5), F(21.3)
ev("cave_s_efface", IN0 / FPS, fin=IN1 / FPS, note="la cave (ballon, cuivre, mur) passe en transparent, ses lumières s'éteignent")
ev("cave_revient", OUT0 / FPS, fin=OUT1 / FPS)
def place_mat(name, color, rough, metal=0.0, coat=0.0, noise=0.0, detail=False):
    m = M.paint(name, color, rough=rough, metal=metal, coat=coat, noise=noise)
    if detail: surface_detail(m.node_tree, next(n for n in m.node_tree.nodes if n.type == "BSDF_PRINCIPLED"), rough)
    return place_fade(m)
def place_fade(m):
    nt = m.node_tree; bsdf = next(n for n in nt.nodes if n.type == "BSDF_PRINCIPLED"); outn = next(n for n in nt.nodes if n.type == "OUTPUT_MATERIAL")
    tr = M.node(nt, "ShaderNodeBsdfTransparent", (600, 300)); mx = M.node(nt, "ShaderNodeMixShader", (800, 100))
    nt.links.new(bsdf.outputs[0], mx.inputs[1]); nt.links.new(tr.outputs[0], mx.inputs[2]); nt.links.new(mx.outputs[0], outn.inputs[0])
    pth = mx.inputs[0].path_from_id() + ".default_value"
    for f, v in ((0, 0.0), (IN0, 0.0), (IN1, 1.0), (OUT0, 1.0), (OUT1, 0.0)): k(nt, pth, 0, f, v)
    return m
PLACE = []
def place(obj, mat, name, smooth=True):
    obj.name = name; obj.data.materials.append(mat); PLACE.append(obj)
    if smooth:
        for pg in obj.data.polygons: pg.use_smooth = True
    return obj
enamel = place_mat("P_email", (0.42, 0.42, 0.4), 0.28, coat=0.3, noise=0.03)
copper = place_mat("P_cuivre", (0.9, 0.56, 0.4), 0.32, metal=1.0, detail=True)
brass = place_mat("P_laiton", (0.74, 0.55, 0.28), 0.35, metal=1.0, detail=True)
pvc = place_mat("P_pvc", (0.16, 0.16, 0.17), 0.42)
plastic = place_mat("P_capot", (0.22, 0.22, 0.22), 0.5)
plaster = place_fade(M.scan("P_platre", A.polyhaven_tex("painted_plaster_wall"), scale=0.9, tint=(0.1, 0.095, 0.09), box=True, normal=1.4))
def cyl(name, mat, r, depth, loc, rot=(0, 0, 0), verts=96):
    bpy.ops.mesh.primitive_cylinder_add(radius=r * CM, depth=depth * CM, location=Vector(loc) * CM, rotation=rot, vertices=verts)
    return place(bpy.context.object, mat, name, smooth=verts > 8)
cyl("ballon", enamel, 28, 100, (0, 18, 81), verts=160)                              # the tank
bpy.ops.mesh.primitive_uv_sphere_add(radius=28 * CM, location=Vector((0, 18, 31)) * CM, segments=160, ring_count=64)
place(bpy.context.object, enamel, "ballon_fond").scale.z = 0.22                      # its domed bottom
cyl("capot", plastic, 8, 3, (0, 18, 24.2))                                          # the thermostat's cover, under it
cyl("arrivee", copper, 1.15, 18, (0, 0, 17.0))                                      # the cold inlet, into the tank
cyl("raccord", brass, 1.95, 1.6, (0, 0, 24.2), verts=6)                             # the dielectric union
cyl("sortie", copper, 1.15, 85, (12, 0, -17.5))                                     # the hot outlet, down to the house
cyl("raccord_chaud", brass, 1.95, 1.6, (12, 0, 24.2), verts=6)
cyl("reseau", copper, 1.1, 68, (-46.3, 0, 0), rot=(0, math.radians(90), 0))        # the network's copper, into the robinet
bpy.ops.mesh.primitive_cone_add(radius1=1.6 * CM, radius2=3.8 * CM, depth=5 * CM, location=Vector((5, 0, -13.5)) * CM, vertices=96, end_fill_type="NOTHING")
fun = place(bpy.context.object, pvc, "entonnoir"); sol = fun.modifiers.new("ep", "SOLIDIFY"); sol.thickness = 0.25 * CM
cyl("evacuation_pvc", pvc, 1.6, 60, (5, 0, -46))                                    # the drain pipe
bpy.ops.mesh.primitive_plane_add(size=4.0, location=Vector((0, 47, 40)) * CM, rotation=(math.radians(90), 0, 0))
place(bpy.context.object, plaster, "mur", smooth=False)
# the details that make it true
steel = place_mat("P_acier", (0.62, 0.63, 0.65), 0.3, metal=1.0)
blue = place_mat("P_bleu", (0.015, 0.07, 0.4), 0.38); red = place_mat("P_rouge", (0.42, 0.02, 0.015), 0.38)
cable_m = place_mat("P_cable", (0.3, 0.3, 0.31), 0.45)
cyl("bague_froide", blue, 1.55, 0.7, (0, 0, 22.9))                                  # the cold union is ringed blue,
cyl("bague_chaude", red, 1.55, 0.7, (12, 0, 22.9))                                  # the hot one red
cyl("ecrou_colonne", brass, 1.75, 1.3, (0, 0, 9.5), verts=6)                        # the nut on the riser
bpy.ops.mesh.primitive_torus_add(major_radius=28.05 * CM, minor_radius=0.32 * CM, location=Vector((0, 18, 31)) * CM, major_segments=192, minor_segments=12)
place(bpy.context.object, enamel, "jonc")                                           # the seam where the dome meets the jacket
for xx in (-5.6, 5.6): cyl(f"vis_capot_{xx}", steel, 0.38, 0.5, (xx, 18, 22.55), verts=24)
cu = bpy.data.curves.new("cable", "CURVE"); cu.dimensions = "3D"; cu.bevel_depth = 0.36 * CM; cu.bevel_resolution = 6
sp_ = cu.splines.new("BEZIER"); sp_.bezier_points.add(2)
for pt, c in zip(sp_.bezier_points, [(-7.5, 19, 23.2), (-20, 30, 17), (-34, 46.5, 34)]):
    pt.co = Vector(c) * CM; pt.handle_left_type = pt.handle_right_type = "AUTO"
co_ = bpy.data.objects.new("cable", cu); sc.collection.objects.link(co_); co_.data.materials.append(cable_m); PLACE.append(co_)
# sweat on the cold copper: a cellar is damp, the network's water is cold
import random, bmesh
random.seed(7)
sweat = place_fade(M.glass("P_buee", tint=(0.95, 0.98, 1.0), rough=0.03, ior=1.33))
bm_ = bmesh.new()
def bead(p, nrm, r):
    m_ = bmesh.ops.create_uvsphere(bm_, u_segments=12, v_segments=8, radius=r)
    q = nrm.to_track_quat("Z", "Y")
    for v in m_["verts"]:
        v.co.z *= 0.55; v.co = q @ v.co + p
for _ in range(34):                                                                 # along the network pipe, front and under
    x = random.uniform(-40, -14.5); ph = random.uniform(1.08, 1.92) * math.pi
    nrm = Vector((0, math.cos(ph), math.sin(ph))); bead(Vector((x, 0, 0)) + nrm * 1.1, nrm, random.uniform(0.05, 0.13))
for _ in range(16):                                                                 # up the cold inlet
    z = random.uniform(10.5, 21.5); ph = random.uniform(1.05, 1.95) * math.pi
    nrm = Vector((math.cos(ph), math.sin(ph), 0)); bead(Vector((0, 0, z)) + nrm * 1.15, nrm, random.uniform(0.05, 0.12))
me_ = bpy.data.meshes.new("buee"); bm_.to_mesh(me_); bm_.free()
for pg in me_.polygons: pg.use_smooth = True
ob_ = bpy.data.objects.new("buee", me_); sc.collection.objects.link(ob_); ob_.scale = (CM, CM, CM); ob_.data.materials.append(sweat); PLACE.append(ob_)
for o in PLACE:
    khide(o, 0, False); khide(o, IN1, True); khide(o, OUT0, False)
# the cellar's own light (a bare bulb, a window), down while the room fades, back up at the end
for name, kind, loc, aim, e, col, size in (("ampoule", "POINT", (0.3, -0.45, 0.55), None, 5.0, (1.0, 0.74, 0.46), 0.03),
                                         ("fenetre", "AREA", (-1.3, -0.9, 0.45), (0, 0, 0.05), 12.0, (0.78, 0.86, 1.0), 1.0)):
    L = Lt.light(name, kind, loc, aim=aim, energy=e, color=col, size=size)
    for f, v in ((0, e), (IN0, e), (IN1, 0.0), (OUT0, 0.0), (OUT1, e)): k(L.data, "energy", 0, f, v)

# ───────── 9 · the camera: one continuous move (no cut), a slow drift so the frame never freezes ─────────
bpy.ops.object.camera_add(); cam = bpy.context.object; cam.data.sensor_fit = "VERTICAL"; cam.data.sensor_height = 24
cam.data.lens = 50; cam.data.clip_start = 0.01
tg = bpy.data.objects.new("cible", None); sc.collection.objects.link(tg)
c = cam.constraints.new("TRACK_TO"); c.target = tg
cam.data.dof.use_dof = True; cam.data.dof.focus_object = tg
VFOV = 2 * math.atan(12 / 50)
# (time s, subject centre cm, direction from the subject to the camera, frame height cm, subject centre on screen px (x, y))
# The subject sits left of centre when it goes below y 880 (TikTok's buttons, x > 905) ; the band is y 440–1160.
SHOTS = [  # (time s, subject centre cm, direction subject → camera, frame height cm, subject on screen px)
    (0.0, (-1.0, 0, 11.0), (-0.4, -0.86, -0.3), 70, (520, 900)),   # in place, a little from below: the white tank, the copper, the funnel
    (0.9, (-1.4, 0, 7.0), (-0.42, -0.86, -0.25), 58, (520, 900)),   # closer: the drop has gone into the funnel
    (1.75, (-2.7, 0, 1.9), (-0.45, -0.86, -0.13), 45, (520, 900)),  # the room has fallen away: the object alone
    (3.0, (-5.6, 0, 6.6), (-0.866, -0.5, -0.04), 56, (520, 880)),   # it blooms, seen from the pipe's end
    (4.7, (-5.6, 0, 6.4), (-0.47, -0.88, 0.1), 57, (520, 880)),     # an orbit while it breathes
    (5.35, (-3.4, 0, 4.2), (-0.2, -0.95, 0.24), 48, (520, 890)),
    (6.05, (-1.8, 0, 1.6), (-0.12, -0.94, 0.31), 44, (520, 900)),   # back together, the quarter goes: inside
    (6.4, (-2.2, 0, 1.4), (-0.15, -0.93, 0.32), 41, (520, 900)),    # a breath on the cut, then the dive
    (7.1, (-7.0, 0, 0.2), (-0.3, -0.9, 0.32), 20, (530, 900)),      # ① robinet
    (9.1, (-6.4, 0, 0.2), (-0.22, -0.92, 0.34), 19, (530, 900)),
    (9.9, (-3.0, 0, 0.8), (-0.2, -0.94, 0.28), 19, (530, 900)),     # ② clapet
    (12.8, (-2.4, 0, 1.0), (-0.12, -0.95, 0.28), 20, (530, 900)),
    (13.8, (5.2, 0, 2.4), (-0.3, -0.92, 0.22), 30, (530, 900)),     # ③ soupape
    (15.9, (5.2, 0, 1.8), (-0.26, -0.93, 0.2), 30, (530, 900)),
    (17.0, (5.0, 0, -1.0), (-0.22, -0.95, 0.14), 32, (530, 900)),   # the drop goes
    (18.6, (5.0, 0, -1.4), (-0.2, -0.95, 0.12), 33, (530, 900)),
    (19.9, (0.0, 0, 1.6), (-0.34, -0.9, -0.04), 42, (520, 900)),
    (20.9, (-2.6, 0, 1.6), (-0.42, -0.86, -0.16), 44, (520, 900)),
    (21.5, (-1.3, 0, 8.0), (-0.41, -0.86, -0.27), 61, (520, 900)),  # the room comes back around it
    (22.0, (-1.0, 0, 11.0), (-0.4, -0.86, -0.3), 70, (520, 900)),   # = image 0
]
# a cubic Hermite path through every pose (tangents from the neighbours, wrapped round the loop): the camera keeps
# its speed through a pose instead of stopping on it — the frame flows
_D = SPEC["duration"]
_P = [(t, list(c) + list(Vector(d).normalized()) + [h] + list(sp)) for t, c, d, h, sp in SHOTS]
def _tan(i):
    n = len(_P)
    if 0 < i < n - 1: (ta, pa), (tb, pb) = _P[i - 1], _P[i + 1]
    else: (ta, pa), (tb, pb) = (_P[n - 2][0] - _D, _P[n - 2][1]), _P[1]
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
    a = math.radians(5.0) * math.sin(2 * math.pi * t / SPEC["duration"]) + math.radians(1.2) * math.sin(2 * math.pi * 3 * t / SPEC["duration"])
    dd = Vector((dd.x * math.cos(a) - dd.y * math.sin(a), dd.x * math.sin(a) + dd.y * math.cos(a), dd.z)).normalized()
    dist = (h * CM / 2) / math.tan(VFOV / 2)
    view = -dd
    camup = (Vector((0, 0, 1)) - view * view.z).normalized()
    camright = view.cross(camup).normalized()
    # the subject at spx on screen: aim off it by the screen offset, in metres at the subject's distance
    w = h * 9 / 16
    target = cc * CM - camup * ((960 - spx.y) / 1920 * h * CM) + camright * ((540 - spx.x) / 1080 * w * CM)
    pos = target + dd * dist
    for i in range(3): k(cam, "location", i, f, pos[i]); k(tg, "location", i, f, target[i])
    k(cam.data, "dof.aperture_fstop", 0, f, max(5.6, 0.3 * h), "LINEAR")  # a macro lens: shallow on the close-ups
sc.camera = cam

# ───────── anchors for the labels: points carried by the pieces, projected on screen, frame by frame ─────────
ANCH = {"robinet": ("papillon", (RX, -2.95, 0.0)), "clapet": ("clapet_disque", (-2.0, -0.95, 0.0)),
        "soupape": ("ressort_soupape", (5.0, -1.0, 5.0)), "seat": ("disque", (5.0, -1.1, 1.9)), "evac": ("embout", (5.0, -0.6, -5.4))}

# ───────── write every channel ─────────
for (idb, path, idx), kv in TRK.items():
    kv.sort(key=lambda x: x[0])
    # one value per frame: the last written wins (a later key overrides an earlier one on the same frame)
    dd_ = {}
    for f, v in kv: dd_[f] = v
    fs = sorted(dd_); vs = [dd_[f] for f in fs]
    interp = INTERP.get((idb, path, idx)) or ("CONSTANT" if path.startswith("hide_") else ("LINEAR" if idb in (cam, tg) else "BEZIER"))
    AN.keys(idb, path, idx, fs, vs, interp)

if frames_arg == "events":
    # the events, and every piece's motion frame by frame (world position cm, rotation deg, scale, visible) + the camera
    for o_ in ("eau_froide", "retour", "pression", "evacuation"): pass
    ev("eau_arrive", 6.45, fin=7.6, note="l'eau froide remplit le groupe (front qui avance), bulles qui courent")
    ev("eau_s_arrete", SHUT_B / FPS, note="le robinet fermé : les bulles s'arrêtent net")
    ev("eau_repart", OPEN_B / FPS)
    ev("eau_chaude_redescend", 11.55, fin=11.8, note="l'eau chaude redescend la colonne et bute sur le clapet")
    ev("pression_monte", 13.8, fin=15.2, note="l'eau sous la soupape vire à l'ambre")
    ev("evacuation", (S_LIFT + 2) / FPS, fin=(S_LIFT + 24) / FPS, note="l'eau en trop file vers l'embout")
    EV.sort(key=lambda e: e["t"])
    mo = {"fps": FPS, "frames": N, "objects": {}, "camera": []}
    objs = dict(O); objs.update({"goutte_boucle": d0, "goutte_soupape": d1})
    for f in range(N + 1):
        sc.frame_set(f)
        for nm, o in objs.items():
            mw = o.matrix_world; t_ = mw.to_translation() / CM; r_ = mw.to_euler()
            mo["objects"].setdefault(nm, []).append([round(t_.x, 3), round(t_.y, 3), round(t_.z, 3), round(math.degrees(r_.x), 2), round(math.degrees(r_.y), 2),
                                                     round(math.degrees(r_.z), 2), round(o.scale.x / CM, 4), round(o.scale.y / CM, 4), round(o.scale.z / CM, 4), 0 if o.hide_render else 1])
        c_ = cam.matrix_world.to_translation() / CM; mo["camera"].append([round(c_.x, 2), round(c_.y, 2), round(c_.z, 2)])
    json.dump({"duration": SPEC["duration"], "fps": FPS, "events": EV}, open(os.path.join(out, "events.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    json.dump(mo, open(os.path.join(out, "motion.json"), "w"))
    print("events ok", len(EV)); sys.exit(0)

if frames_arg == "anchors":
    from bpy_extras.object_utils import world_to_camera_view
    res = {}
    # the anchors are taken on the WHOLE pieces' rest frames: the piece's world matrix now × its rest-local point
    rest = {}
    for aid, (piece, p) in ANCH.items():
        o = O[piece]; sc.frame_set(0)
        rest[aid] = o.matrix_world.inverted() @ (Vector(p) * CM)
    for f in range(N):
        sc.frame_set(f)
        row = {}
        for aid, (piece, p) in ANCH.items():
            w = O[piece].matrix_world @ rest[aid]
            v = world_to_camera_view(sc, cam, w)
            row[aid] = [round(v.x * 1080, 1), round((1 - v.y) * 1920, 1)]
        res[f] = row
    json.dump(res, open(os.path.join(out, "anchors.json"), "w"))
    print("anchors ok", len(res))
    sys.exit(0)

R.setup(engine="CYCLES", draft=draft, samples=int(samples), out=out, start=0, end=N - 1, bloom=0.025, vignette=0.0, exposure=-0.15, view="AgX")
sc.view_settings.look = "AgX - Medium High Contrast"
sc.cycles.transparent_max_bounces = 64  # the room fading: tank, pipes inside it, nuts — many clear layers; past the limit Cycles paints black
sc.render.film_transparent = True
sc.render.image_settings.color_mode = "RGBA"
if frames_arg == "all":
    bpy.ops.render.render(animation=True)
else:
    for f in [int(x) for x in frames_arg.split(",")]:
        sc.frame_set(f); sc.render.filepath = os.path.join(out, f"{f:04d}.png"); bpy.ops.render.render(write_still=True)
print("eclate ok", len(O), "pieces")
