# ÉCLATÉ E06 — Le ferme-porte : le ressort pousse la porte, l'huile la retient (docs/recette-eclate.md ; pas à pas : docs/chaine-eclate.md).
#   blender -b -P eclate.py -- <kit/blender> <dossier> <sortie> <all|anchors|events|f1,f2,…> <échantillons> [draft]
# Axes : X = l'axe du corps (la vis de réglage à −x, le ressort à +x), Z = l'axe du pignon, −Y = vers la caméra. 1 unité Sculta = 1 cm.
# Le lieu : le côté poussée d'une porte d'immeuble ; le corps est fixé sur le dormant, le bras à compas tient la porte, qui s'ouvre vers +y (la rue).
# Le film (23/12, il ARRIVE quelque chose) : la porte claque sur un sac de courses (image 0) · la caméra monte au boîtier, il s'ouvre · le ressort
# referme, l'huile file par un trou trop grand : ça claque · on serre la vis : l'huile passe goutte à goutte · la même porte revient
# doucement contre le même sac, intact · elle repart et reclaque (la boucle).
# UNE SEULE FONCTION commande tout : theta(t), l'angle de la porte (°). Le bras, le pignon, le piston, le ressort et l'huile la lisent.
import bpy, bmesh, sys, math, os
from mathutils import Vector

sys.path.insert(0, sys.argv[sys.argv.index("--") + 1])
from sdb import materials as M, assets as A, lights as Lt, eclate as EC
from sdb.eclate import Eclate, CM, VEILLE, SIGNAL, INK, ease_io, ease_out, smooth

EC.BASE.update({
    "alu": dict(color=(0.50, 0.515, 0.53), rough=0.40, metal=0.55, noise=0.05),
    "acier_clair": dict(color=(0.80, 0.82, 0.84), rough=0.30, metal=0.75),
    "laiton": dict(color=(0.86, 0.58, 0.22), rough=0.28, metal=1.0, noise=0.05),
    "acier_ressort": dict(color=(0.86, 0.87, 0.88), rough=0.26, metal=0.85),
})
# the section of each matter: (face, hatch line, pitch m, sense) — a drawing: the body mid grey, what it holds lighter or warmer
SECT = {"alu": ((0.200, 0.198, 0.192), (0.085, 0.084, 0.080), 0.0034, 1), "acier_clair": ((0.66, 0.67, 0.67), (0.36, 0.36, 0.36), 0.0030, -1),
        "laiton": ((0.50, 0.215, 0.022), (0.22, 0.09, 0.012), 0.0022, 1), "acier": ((0.40, 0.41, 0.42), (0.18, 0.18, 0.18), 0.0026, -1),
        "caoutchouc": ((0.012, 0.012, 0.013), None, 0, 1)}


class Dessus(Eclate):
    """The section is the plane z = 0 seen from above (the engine cuts y = 0 seen from the front), and every matter is hatched."""
    def cut_shader(self, nt, sh, name, key, col, metal):
        face, line, pitch, sg = SECT.get(key, ((0.4, 0.4, 0.4), None, 0, 1))
        geo = M.node(nt, "ShaderNodeNewGeometry", (-1200, -600))
        P = M.node(nt, "ShaderNodeSeparateXYZ", (-1000, -500)); Nn = M.node(nt, "ShaderNodeSeparateXYZ", (-1000, -800))
        nt.links.new(geo.outputs["Position"], P.inputs[0]); nt.links.new(geo.outputs["Normal"], Nn.inputs[0])
        near = M.math(nt, "LESS_THAN", M.math(nt, "ABSOLUTE", M.math(nt, "SUBTRACT", P.outputs["Z"], 0.0001)), 0.0003)
        mask = M.math(nt, "MULTIPLY", near, M.math(nt, "GREATER_THAN", Nn.outputs["Z"], 0.9))
        colr = (*face, 1)
        if line:
            d = M.math(nt, "MULTIPLY_ADD", P.outputs["Y"], float(sg), P.outputs["X"])
            ln = M.math(nt, "LESS_THAN", M.math(nt, "FRACT", M.math(nt, "DIVIDE", M.math(nt, "ADD", d, 5.0), pitch)), 0.17)
            colr = M.mix(nt, colr, (*line, 1), ln)
        bv = M.node(nt, "ShaderNodeBevel", (-1000, -1100)); bv.inputs["Radius"].default_value = 0.0005; bv.samples = 8
        dt = M.node(nt, "ShaderNodeVectorMath", (-800, -1100)); dt.operation = "DOT_PRODUCT"
        nt.links.new(bv.outputs["Normal"], dt.inputs[0]); nt.links.new(geo.outputs["Normal"], dt.inputs[1])
        mr = M.node(nt, "ShaderNodeMapRange", (-600, -1100))
        for k_, v in (("From Min", 0.93), ("From Max", 0.995), ("To Min", 1.0), ("To Max", 0.0)): mr.inputs[k_].default_value = v
        nt.links.new(dt.outputs["Value"], mr.inputs["Value"])
        colr = M.mix(nt, colr, (0.012, 0.011, 0.01, 1), mr.outputs["Result"])
        b = M.node(nt, "ShaderNodeBsdfPrincipled", (500, -500)); nt.links.new(colr, b.inputs["Base Color"])
        b.inputs["Metallic"].default_value = 0.0; b.inputs["Roughness"].default_value = 0.6; b.inputs["Specular IOR Level"].default_value = 0.2
        cm = M.node(nt, "ShaderNodeMixShader", (800, -100))
        nt.links.new(mask, cm.inputs[0]); nt.links.new(sh, cm.inputs[1]); nt.links.new(b.outputs[0], cm.inputs[2])
        return cm.outputs[0]


E = Dessus(sys.argv)
O, T, F, FPS, N, k, kvec, ev, D = E.O, E.T, E.F, E.FPS, E.N, E.k, E.kvec, E.ev, E.D
for o in O.values(): o.location.y += 6 * CM          # detail.sculta is modelled 6 cm toward −y (its header says why)
bpy.context.view_layer.update()

# ───────── the story's clock (s) ─────────
OPEN, CUTV, UNCUT = 1.9, T["cut"], T["uncut"]
OUV = [(2.3, 4.1), (6.4, 7.7), (9.6, 10.8)]           # the door opens (the piston goes back, the spring is squeezed)…
LA = [5.0, 8.0, 11.3]; FIN = [6.0, 9.35, 14.4]         # …and is let go: a slam, the same slam seen at the little hole, then the slow one
SERRE, SERRE_FIN = 10.0, 11.0                         # the screw is tightened
# the door's angle (°): t, angle, speed (°/s) — a Hermite path; image 660 is image 0, position and speed
TH = [(0.0, 14.6, -24), (0.08, 13.3, 0), (0.24, 14.9, 0), (0.50, 13.1, 0), (1.0, 13.0, 0), (2.3, 13.0, 0), (4.1, 88, 0), (LA[0], 88, 0), (5.15, 82, -78), (5.85, 9, -100), (5.96, 0, 0), (6.4, 0, 0),
      (7.7, 88, 0), (LA[1], 88, 0), (8.2, 81, -66), (9.15, 11, -78), (9.32, 0, 0), (9.6, 0, 0), (10.8, 88, 0), (LA[2], 88, 0), (11.9, 83.5, -9.5), (17.0, 35, -9.5), (18.2, 24, 0),
      (19.6, 24, 0), (20.7, 84, 0), (20.95, 84, 0), (21.15, 76, -80), (21.8, 24, -110), (22.0, 14.6, -24)]

def theta(t):
    for (a, x, u), (b, y, v) in zip(TH, TH[1:]):
        if a <= t <= b:
            d = b - a; s = (t - a) / d
            return (2*s**3 - 3*s**2 + 1) * x + (s**3 - 2*s**2 + s) * d * u + (3*s**2 - 2*s**3) * y + (s**3 - s**2) * d * v
    return TH[-1][1]


# ───────── the arm: pinion axis at (0, 0), hinge pin at H, the shoe on the door at S ; two bars of 25 and 27 cm ─────────
L1, L2 = 25.0, 27.0
H, S0, FACE, EP = Vector((-24.5, 8.15)), Vector((10.0, 2.005)), 3.65, 4.5


def rot2(v, a): return Vector((v.x * math.cos(a) - v.y * math.sin(a), v.x * math.sin(a) + v.y * math.cos(a)))


def arm(t):
    """(angle of the main bar, elbow, angle of the second bar, the shoe) from the door's angle."""
    S = H + rot2(S0 - H, math.radians(theta(t))); d = S.length
    a = math.atan2(S.y, S.x) - math.acos(max(-1, min(1, (L1**2 + d*d - L2**2) / (2 * L1 * d))))
    el = Vector((L1 * math.cos(a), L1 * math.sin(a)))
    return a, el, math.atan2(S.y - el.y, S.x - el.x), S


A0 = arm(6.2)[0]                       # the door shut: the pieces are modelled there
ARM = [arm(f / FPS) for f in range(N + 1)]
PHI = [a[0] - A0 for a in ARM]        # the pinion's angle = the piston's travel (pitch radius 1 cm)
print("course max", round(max(PHI), 3), "cm · image 0", round(PHI[0], 3))


def trav(f): return PHI[min(max(f, 0), N)]
def dtrav(f): return (trav(f + 1) - trav(f)) * FPS


def turn(t):
    """The screw: −1 = too far open, +1 = tightened (0.25 cm each way, enlarged)."""
    return -smooth((t - 4.4) / 0.6) + 2 * smooth((t - SERRE) / (SERRE_FIN - SERRE)) - smooth((t - 14.9) / 0.5)


def ball(t):
    """The ball: 1 = pushed off its seat by the oil, 0 = on it."""
    return sum(smooth((t - a - 0.05) / 0.18) - smooth((t - c) / 0.15) for (a, _), c in zip(OUV, LA))


# ───────── organs, materials ─────────
E.organs({"marque": "marque", "ressort": "ressort", "piston": "piston joint_piston bille", "pignon": "pignon", "vis": "vis", "bras": "bras biellette sabot"})
E.materials(windows=[(4.7, 6.5, {"marque", "ressort", "piston", "pignon"}), (6.7, 13.4, {"marque", "vis", "piston"})], gains=(0.0, 0.5))


def value(nt, keys, interp=None):
    nd = nt.nodes.new("ShaderNodeValue"); p = nd.outputs[0].path_from_id() + ".default_value"
    for f, v in keys: k(nt, p, 0, f, v, interp)
    return nd.outputs[0]


def last(nt):
    out = next(n for n in nt.nodes if n.type == "OUTPUT_MATERIAL"); return out, out.inputs[0].links[0].from_socket


# the spring takes the colour of the threat as it stores, and keeps it while it pushes
def chaud(f):
    t = f / FPS; return max(0.0, min(trav(f) / 1.4, 1)) ** 0.6 * smooth((t - 4.3) / 0.4) * (1 - smooth((t - 14.5) / 0.5))


nt = O["ressort"].material_slots[0].material.node_tree; out, src = last(nt)
b = nt.nodes.new("ShaderNodeBsdfPrincipled"); b.inputs["Base Color"].default_value = (1.0, 0.105, 0.016, 1); b.inputs["Roughness"].default_value = 0.35
b.inputs["Emission Color"].default_value = (1.0, 0.085, 0.01, 1); b.inputs["Emission Strength"].default_value = 0.22
mx = nt.nodes.new("ShaderNodeMixShader"); nt.links.new(value(nt, [(f, chaud(f)) for f in range(N + 1)], "LINEAR"), mx.inputs[0])
nt.links.new(src, mx.inputs[1]); nt.links.new(b.outputs[0], mx.inputs[2]); nt.links.new(mx.outputs[0], out.inputs[0])
# while the object is alone: the arm goes clear beyond 9 cm from the axis (it is 25 cm long: it would cross the text), the second bar and the shoe altogether
for n in ("bras", "biellette", "sabot"):
    for sl in O[n].material_slots:
        nt = sl.material.node_tree; out, src = last(nt)
        g = nt.nodes.new("ShaderNodeNewGeometry"); fl = nt.nodes.new("ShaderNodeVectorMath"); fl.operation = "MULTIPLY"; fl.inputs[1].default_value = (1, 1, 0)
        nt.links.new(g.outputs["Position"], fl.inputs[0]); ln = nt.nodes.new("ShaderNodeVectorMath"); ln.operation = "LENGTH"; nt.links.new(fl.outputs[0], ln.inputs[0])
        r = M.math(nt, "MULTIPLY", M.math(nt, "SUBTRACT", ln.outputs["Value"], 0.085 if n == "bras" else -0.1), 20.0, clamp=True)
        s_ = value(nt, ((0, 0.0), (F(1.45), 0.0), (F(2.0), 1.0), (F(15.0), 1.0), (F(15.6), 0.0)))
        # E06 orchestrateur : pendant la réponse, le bras s'efface tout entier (son bout flottait au-dessus du corps)
        w_ = value(nt, ((0, 0.0), (F(4.0), 0.0), (F(4.4), 1.0), (F(15.0), 1.0), (F(15.5), 0.0)))
        mx = nt.nodes.new("ShaderNodeMixShader"); nt.links.new(M.math(nt, "MAXIMUM", M.math(nt, "MULTIPLY", r, s_), w_), mx.inputs[0])
        tr = nt.nodes.new("ShaderNodeBsdfTransparent"); nt.links.new(src, mx.inputs[1]); nt.links.new(tr.outputs[0], mx.inputs[2]); nt.links.new(mx.outputs[0], out.inputs[0])

# our name, cast in the front face: it leaves before the close-ups would cut it, and comes back with the whole
nt = O["marque"].material_slots[0].material.node_tree; out, src = last(nt); tr = nt.nodes.new("ShaderNodeBsdfTransparent"); mx = nt.nodes.new("ShaderNodeMixShader")
nt.links.new(tr.outputs[0], mx.inputs[1]); nt.links.new(src, mx.inputs[2]); nt.links.new(mx.outputs[0], out.inputs[0])
nt.links.new(value(nt, ((0, 1.0), (F(6.4), 1.0), (F(6.9), 0.0), (F(13.3), 0.0), (F(13.8), 1.0))), mx.inputs[0])

# ───────── pivots ─────────
XR, LR = 11.4, 11.4 - 2.3                 # the spring stands on the right plug
for p in ("", "dos_", "av_"): E.origin(p + "pignon", (0, 0, 0))
E.origin("ressort", (XR, 0, 0)); E.origin("vis", (-9.0, 2.12, 0)); E.origin("bouchon_g", (-9.2, 0, 0)); E.origin("bouchon_d", (12.9, 0, 0))
for n in ("bras", "biellette", "sabot"): E.origin(n, (0, 0, 0))
L0 = E.rest()

# ───────── 1 · the opening: the screw and the plugs unscrew on the bore's axis; the body opens like a shell; spring and piston rise ─────────
XP = {"vis": ((-3.3, 0, 0), 0), "bouchon_g": ((-0.9, 0, 0), 0), "joint_g": ((-0.5, 0, 0), 1), "bouchon_d": ((3.0, 0, 0), 0), "joint_d": ((1.8, 0, 0), 1),
      "ressort": ((2.6, 0, 4.4), 2), "piston": ((-0.6, 0, 4.4), 3), "joint_piston": ((-0.6, 0, 4.4), 3), "bille": ((-0.6, 0, 4.4), 3)}
SPIN = {"vis": (0, 1, (-1, 0, 0), (1.95, 2.35)), "bouchon_g": (0, 1, (-1, 0, 0), (1.95, 2.4)), "bouchon_d": (0, -1, (1, 0, 0), (1.95, 2.4))}
E.explode(XP, SPIN, (1, 1, 1), t_open=2.05, step=0.07, pitch=0.4, breath=0.05,
          back_start=lambda n, d: 3.25 if n in SPIN else 3.42 + 0.05 * (3 - d))
MOBILE = [p + n for n in ("piston", "joint_piston") for p in ("", "dos_", "av_")] + ["bille"]
CUTF, UNF, OPF = F(CUTV), F(UNCUT), F(OPEN)
for n in ("piston", "joint_piston", "bille"):        # the door goes on closing all along: the travel is added to every key
    kv = E.TRK[(O[n], "location", 0)]; E.TRK[(O[n], "location", 0)] = [(f, v + trav(f) * CM) for f, v in kv]


def lift(t):
    """The upper halves of the organs: how far up (cm) and how clear (0–1)."""
    if t < 10: return 5.0 * ease_io((t - CUTV) / 0.6), smooth((t - CUTV - 0.05) / 0.5)
    return 5.0 * (1 - ease_out((t - UNCUT) / 0.65)), 1 - smooth((t - UNCUT) / 0.35)


def lift_corps(t):
    if t < 3.35: return 11.2 * ease_out((t - OPEN) / 1.1) * (1 + 0.04 * smooth((t - 2.7) / 0.9)), 0.0
    if t < 10: return 11.65 + 5.0 * ease_io((t - 3.35) / 0.8), smooth((t - 3.4) / 0.55)
    return 11.0 * (1 - ease_out((t - UNCUT - 0.1) / 0.75)), 1 - smooth((t - UNCUT - 0.05) / 0.3)


for n in E.SHELLS:
    a, b, fn = (OPF, F(UNCUT + 0.85), lift_corps) if n == "corps" else (CUTF, F(UNCUT + 0.65), lift)
    E.khide(O[n], 0, False); E.khide(O[n], a, True); E.khide(O[n], b, False)
    E.khide(O["dos_" + n], 0, True); E.khide(O["dos_" + n], a, False); E.khide(O["dos_" + n], b, True)
    av = O["av_" + n]; E.khide(av, 0, True); E.khide(av, a, False); E.khide(av, F(4.05) if n == "corps" else a + 20, True); E.khide(av, UNF + 1, False); E.khide(av, b, True)
    for f in range(a, b + 1):
        z, c = fn(f / FPS)
        kvec(av, "location", f, L0["av_" + n] + Vector((trav(f) if n in ("piston", "joint_piston") else 0, 0, z)) * CM)
        for nm, (nt, sock) in E.FADE.items():
            if nm.startswith(f"E_av_{n}_"): k(nt, sock.path_from_id() + ".default_value", 0, f, c)
fh = O["fix_haut"]                           # its two screws go up with the upper half
fnt = fh.material_slots[0].material.node_tree; out, src = last(fnt); mx = fnt.nodes.new("ShaderNodeMixShader"); tr = fnt.nodes.new("ShaderNodeBsdfTransparent")
fnt.links.new(value(fnt, [(0, 0.0)] + [(f, lift_corps(f / FPS)[1]) for f in range(OPF, F(UNCUT + 0.85) + 1)]), mx.inputs[0])
fnt.links.new(src, mx.inputs[1]); fnt.links.new(tr.outputs[0], mx.inputs[2]); fnt.links.new(mx.outputs[0], out.inputs[0])
kvec(fh, "location", 0, L0["fix_haut"])
for f in range(OPF, F(UNCUT + 0.85) + 1): kvec(fh, "location", f, L0["fix_haut"] + Vector((0, 0, lift_corps(f / FPS)[0])) * CM)
ev("corps_s_ouvre", OPEN, fin=OPEN + 0.9, note="la moitié haute du corps se lève"); ev("coupe", CUTV, fin=CUTV + 0.6, note="le piston et le pignon sont coupés dans le même plan")
ev("coupe_refermee", UNCUT, fin=UNCUT + 0.72, note="la moitié haute revient : contact")

# ───────── 2 · the mechanism: every piece reads theta(t) ─────────
TOUR = 2 * math.pi
for f in range(N + 1):
    t = f / FPS; a, el, b, S = ARM[f]; x = trav(f)
    for p in ("", "dos_", "av_"): k(O[p + "pignon"], "rotation_euler", 2, f, x, "LINEAR")
    for n in MOBILE:
        if n.startswith("av_") or (f <= CUTF and n in ("piston", "joint_piston", "bille")): continue
        kvec(O[n], "location", f, L0[n] + Vector((x - (0.5 * ball(t) if n == "bille" else 0), 0, 0)) * CM)
    # the spring: compressed by the travel; free, it lengthens and rebounds
    u = t - E.t_fly["ressort"]; free = 0.0
    if u > 0: free = 0.16 * (1 - math.exp(-4.5 * u) * math.cos(6 * math.pi * u)) * (1 - ease_io((t - E.t_back["ressort"]) / 0.5))
    k(O["ressort"], "scale", 0, f, ((LR - x) / LR * (1 + free)) * CM)
    # the arm (its hub on the pinion's foot), the second bar, the shoe on the door
    k(O["bras"], "rotation_euler", 2, f, a, "LINEAR")
    kvec(O["biellette"], "location", f, L0["biellette"] + Vector((el.x, el.y, 0)) * CM); k(O["biellette"], "rotation_euler", 2, f, b, "LINEAR")
    kvec(O["sabot"], "location", f, L0["sabot"] + Vector((S.x, S.y, 0)) * CM); k(O["sabot"], "rotation_euler", 2, f, math.radians(theta(t)), "LINEAR")
    if f > CUTF:
        kvec(O["vis"], "location", f, L0["vis"] + Vector((0.25 * turn(t), 0, 0)) * CM); k(O["vis"], "rotation_euler", 0, f, TOUR * turn(t))
ev("ressort_pousse", LA[0], fin=FIN[0], note="le ressort repousse le piston : la porte claque"); ev("ca_claque", 5.95, note="piston à fond : arrêt net")
ev("piston_recule", OUV[1][0], fin=OUV[1][1], note="la porte se rouvre, le ressort se comprime"); ev("huile_file", LA[1] + 0.1, fin=9.3, note="l'huile file d'un coup par le trou grand ouvert"); ev("ca_reclaque", 9.32)
ev("piston_recule2", OUV[2][0], fin=OUV[2][1]); ev("on_serre", SERRE, fin=SERRE_FIN, note="la vis avance, le trou se réduit"); ev("vis_serree", SERRE_FIN)
ev("compte_gouttes", LA[2] + 0.1, fin=14.2, note="l'huile passe goutte à goutte, le piston rampe"); ev("clapet_se_ferme", LA[2] + 0.12); ev("vue_large", 13.4, note="on recule : le piston revient lentement")


# ───────── the oil: a clear green sheet in the plane of the section (the pieces rise through it), brighter where it is pressed ─────────
def box_obj(name, lo, hi, mat=None, bev=0.0):
    bpy.ops.mesh.primitive_cube_add(size=1, location=Vector([(a + b) / 2 for a, b in zip(lo, hi)]) * CM)
    o = bpy.context.object; o.name = name; o.scale = Vector([b - a for a, b in zip(lo, hi)]) * CM
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    if bev: b = o.modifiers.new("b", "BEVEL"); b.width = bev * CM; b.segments = 3
    if mat: o.data.materials.append(mat)
    return o


def show(o, a, b): E.khide(o, 0, True); E.khide(o, F(a), False); E.khide(o, F(b) + 1, True)


def press(f):
    t = f / FPS; return sum(smooth((t - a) / 0.15) * (1 - smooth((t - b) / 0.15)) for a, b in zip(LA, FIN))


om, nt, bs = M.new("HUILE")
g = nt.nodes.new("ShaderNodeNewGeometry"); q = nt.nodes.new("ShaderNodeSeparateXYZ"); nt.links.new(g.outputs["Position"], q.inputs[0])
front = value(nt, [(f, (-6.9 + trav(f)) * CM) for f in range(N + 1)], "LINEAR"); pr = value(nt, [(f, press(f)) for f in range(N + 1)], "LINEAR")
left = M.math(nt, "MAXIMUM", M.math(nt, "LESS_THAN", q.outputs["X"], front), M.math(nt, "GREATER_THAN", q.outputs["Y"], 0.0159))   # the chamber behind the piston, and the channel
hot = M.math(nt, "MULTIPLY", left, pr)
colr = M.mix(nt, (0.012, 0.21, 0.115, 1), (0.02, 0.42, 0.22, 1), hot)
nt.links.new(colr, bs.inputs["Base Color"]); nt.links.new(colr, bs.inputs["Emission Color"]); nt.links.new(M.math(nt, "MULTIPLY_ADD", hot, 0.22, 0.10), bs.inputs["Emission Strength"])
bs.inputs["Roughness"].default_value = 0.35; bs.inputs["Specular IOR Level"].default_value = 0.15
out = next(n for n in nt.nodes if n.type == "OUTPUT_MATERIAL"); mx = nt.nodes.new("ShaderNodeMixShader"); tr = nt.nodes.new("ShaderNodeBsdfTransparent")
OON = [(0, 0.0), (F(4.4), 0.0), (F(4.75), 1.0), (F(14.3), 1.0), (F(14.6), 0.0)]
nt.links.new(M.math(nt, "MULTIPLY", value(nt, OON), M.math(nt, "MULTIPLY_ADD", hot, 0.14, 0.62)), mx.inputs[0])
nt.links.new(tr.outputs[0], mx.inputs[1]); nt.links.new(bs.outputs[0], mx.inputs[2]); nt.links.new(mx.outputs[0], out.inputs[0])
me = bpy.data.meshes.new("huile"); bm = bmesh.new(); zz = -0.03
for x0, x1, y0, y1 in ((-8.7, 11.4, -1.59, 1.59), (-8.46, -7.25, 1.86, 2.38), (-7.25, -6.75, 1.95, 2.29), (-6.75, 0.75, 1.86, 2.38), (-8.15, -7.75, 1.59, 1.86), (0.25, 0.65, 1.59, 1.86)):
    bm.faces.new([bm.verts.new(Vector(p) * CM) for p in ((x0, y0, zz), (x1, y0, zz), (x1, y1, zz), (x0, y1, zz))])
bm.to_mesh(me); bm.free(); huile = bpy.data.objects.new("huile", me); E.sc.collection.objects.link(huile); me.materials.append(om); huile.visible_shadow = False
show(huile, 4.4, 14.65)

# beads of oil: their speed is the piston's; through the ball when it opens, through the little hole when it closes
bead = M.emission("PERLE", (0.50, 1.0, 0.74), 2.6)


def length(P): return sum((Vector(b) - Vector(a)).length for a, b in zip(P, P[1:]))


def along(P, s):
    for a, b in zip(P, P[1:]):
        d = (Vector(b) - Vector(a)).length
        if s <= d: return Vector(a).lerp(Vector(b), s / d if d else 0)
        s -= d
    return Vector(P[-1])


def path_out(f, side):
    """Closing: the chamber, the port, the ring round the needle, the little hole, the channel, back beside the pinion."""
    x = trav(f); g_ = 0.115 - 0.03 * turn(f / FPS)       # beads hug the needle, then the wall of the hole
    y = lambda e: 2.12 + side * e
    return [(-7.4 + min(x, 1.0), 0.5 * side - 0.1), (-7.95, 1.1), (-7.95 + 0.06 * side, 1.75), (-7.9, y(0.2)), (-7.45, y(0.21)), (-7.2, y(g_)), (-6.75, y(0.09)), (-6.4, y(0.12)),
            (0.2, y(0.1)), (0.45, 1.75), (0.5, 1.42), (0.2, 1.38), (-0.6, 1.3)]


def path_in(f, side):
    """Opening: the spring's side, the hole of the right head, behind the pinion, the ball's seat, round the ball, the chamber."""
    x = trav(f)
    return [(3.6 + x, 0.3 * side), (2.2 + x, 0.1 * side), (1.35 + x, 0.05 * side), (1.15 + 0.5 * x, 1.0), (0.4, 1.38), (-0.6, 1.36), (-1.5 + 0.1 * x, 1.0), (-4.2 + x, 0.1 * side), (-4.9 + x, 0.08 * side),
            (-5.35 + x, 0.5 * side), (-6.0 + x, 0.5 * side), (-6.45 + x, 0.15 * side), (-7.0 + x, 0.12 * side), (-7.6 + 0.7 * x, 0.6 * side)]


def beads(name, path, count, gain, r, on, a, b):
    run = [0.0]
    for f in range(N): run.append(run[-1] + gain * abs(dtrav(f)) / FPS)
    for i in range(count):
        bpy.ops.mesh.primitive_uv_sphere_add(radius=r * CM, segments=20, ring_count=12, location=(0, 0, 0))
        o = bpy.context.object; o.name = f"{name}{i}"; o.data.materials.append(bead); o.visible_shadow = False
        for p in o.data.polygons: p.use_smooth = True
        side = 1 if i % 2 else -1
        for f in range(F(a), F(b) + 1):
            P = path(f, side); L = length(P); s = (i * L / count + run[f] - run[F(a)]) % L; p = along(P, s)
            kvec(o, "location", f, Vector((p.x, p.y, 0.05)) * CM)
            z = max(on(f / FPS) * min(1, s / 0.5, (L - s) / 0.6), 0.001)
            for c in range(3): k(o, "scale", c, f, z, "LINEAR")
        show(o, a, b)


def on(a, b): return lambda t: smooth((t - a) / 0.12) * (1 - smooth((t - b) / 0.15))


beads("perle_a", path_out, 24, 5.0, 0.17, on(5.03, 5.9), 5.0, 6.1); beads("perle_b", path_out, 30, 5.0, 0.165, on(8.03, 9.25), 8.0, 9.45)
beads("perle_e", path_in, 14, 4.0, 0.14, on(6.45, 7.6), 6.4, 7.8); beads("perle_f", path_in, 14, 4.0, 0.14, on(9.65, 10.7), 9.6, 10.9)
beads("perle_g", path_out, 5, 6.0, 0.15, on(11.35, 14.15), 11.3, 14.4)

# the little hole, circled
bpy.ops.mesh.primitive_torus_add(major_radius=0.62 * CM, minor_radius=0.035 * CM, major_segments=96, minor_segments=12, location=Vector((-7.05, 2.12, 0.3)) * CM)
ce = bpy.context.object; ce.name = "cercle"; gm = M.emission("G_trou", VEILLE, 2.0); ce.data.materials.append(gm)
nt = gm.node_tree; out, src = last(nt); tr = nt.nodes.new("ShaderNodeBsdfTransparent"); mx = nt.nodes.new("ShaderNodeMixShader")
nt.links.new(tr.outputs[0], mx.inputs[1]); nt.links.new(src, mx.inputs[2]); nt.links.new(mx.outputs[0], out.inputs[0])
nt.links.new(value(nt, ((0, 0.0), (F(10.35), 0.0), (F(10.6), 1.0), (F(12.0), 1.0), (F(12.4), 0.0))), mx.inputs[0])
show(ce, 10.35, 12.4); ev("trou_cercle", 10.45, note="le petit trou s'entoure de vert")

# ───────── 3 · the light ─────────
E.place_window(1.4, 1.95, 15.05, 15.75)
ev("lieu_s_efface", E.IN0 / FPS, fin=E.IN1 / FPS, note="le hall passe en transparent"); ev("lieu_revient", E.OUT0 / FPS, fin=E.OUT1 / FPS)
E.studio((2, 0, 0), strength=0.30, key=15.0, rim=26.0, under=2.0)


def two_states(idb, path, room, solo):
    for f, v in ((0, room), (E.IN0, room), (E.IN1, solo), (E.OUT0, solo), (E.OUT1, room), (N, room)): k(idb, path, 0, f, v)


for _L in list(bpy.data.lights): two_states(_L, "energy", 0.0, _L.energy)
_c = bpy.data.lights["cle"]            # the shell flies close to the key light: half of it while the object is open
for f, v in ((F(2.0), 0.5), (F(3.6), 0.5), (F(4.5), 1.0)): k(_c, "energy", 0, f, v * 15.0)
for _n in E.sc.world.node_tree.nodes:
    if _n.type == "BACKGROUND" and _n.inputs["Strength"].default_value > 0.1 and _n.inputs["Color"].is_linked:
        two_states(E.sc.world.node_tree, _n.inputs["Strength"].path_from_id() + ".default_value", 0.42, _n.inputs["Strength"].default_value)

# ───────── 4 · the place: the hall of a building in full daylight, the heavy front door, and the shopping bag on its threshold ─────────
peinture = E.place_mat("P_porte", (0.015, 0.105, 0.30), 0.32, coat=0.4, noise=0.04)          # a frank blue: the kraft and the oranges stand out on it
cadre = E.place_mat("P_cadre", (0.030, 0.034, 0.038), 0.38, metal=0.2, noise=0.05)
mur = E.place_fade(M.scan("P_mur", A.polyhaven_tex("painted_plaster_wall"), scale=0.9, tint=(1.0, 0.90, 0.70), box=True, normal=0.8))
jaune = E.place_mat("P_jaune", (1.0, 0.56, 0.02), 0.45); noirp = E.place_mat("P_noir", (0.010, 0.010, 0.010), 0.5); blancp = E.place_mat("P_blanc", (0.80, 0.79, 0.75), 0.5)


def flat(name, mat, lo, hi, bev=0.0): return E.place(box_obj(name, lo, hi, None, bev), mat, name, smooth=False)


XG, XD, ZT, ZF = -24.5, 65.5, -3.4, -200.0                                         # hinge side, latch side, top of the door, the floor
flat("linteau", cadre, (-32, 2.65, ZT + 0.3), (73, 14, 4.6), 0.3); flat("mur_haut", mur, (-420, 3.6, 4.6), (420, 16, 900))
flat("mur_g", mur, (-420, 3.6, ZF), (-32, 16, 4.6)); flat("mur_d", mur, (73, 3.6, ZF), (420, 16, 4.6))
flat("montant_g", cadre, (-32, 2.65, ZF), (XG - 0.3, 14, ZT + 0.3), 0.3); flat("montant_d", cadre, (XD + 0.3, 2.65, ZF), (73, 14, ZT + 0.3), 0.3)
# the floor: cement tiles, slate and grey-blue (dark enough for the title), a brass threshold bar
sol = M.paint("P_sol", (0.05, 0.06, 0.07), rough=0.32, coat=0.25)
nt = sol.node_tree; b_ = next(n for n in nt.nodes if n.type == "BSDF_PRINCIPLED"); g = nt.nodes.new("ShaderNodeNewGeometry"); ck = nt.nodes.new("ShaderNodeTexChecker"); ck.inputs["Scale"].default_value = 5.0
mp = nt.nodes.new("ShaderNodeMapping"); mp.inputs["Location"].default_value = (0.03, 0.02, 0.05); nt.links.new(g.outputs["Position"], mp.inputs["Vector"]); nt.links.new(mp.outputs[0], ck.inputs["Vector"])
ck.inputs["Color1"].default_value = (0.030, 0.038, 0.048, 1); ck.inputs["Color2"].default_value = (0.13, 0.155, 0.17, 1); nt.links.new(ck.outputs["Color"], b_.inputs["Base Color"])
flat("sol", E.place_fade(sol), (-420, -400, ZF - 4), (420, 14, ZF)); flat("seuil", E.place_mat("P_seuil", (0.62, 0.42, 0.16), 0.3, metal=1.0), (XG, 5.0, ZF), (XD, 12.5, ZF + 0.5), 0.2)
# the door, on its hinge
bpy.ops.object.empty_add(location=Vector((H.x, H.y, 0)) * CM); gond = bpy.context.object; gond.name = "gond"
VB, VH, MO = -100.0, ZT - 11.0, 12.0          # the glass: bottom, top, the stiles' width
PORTE = [flat("porte", peinture, (XG, FACE, ZF + 0.7), (XD, FACE + EP, VB), 0.25), flat("porte_hg", peinture, (XG, FACE, VB), (XG + MO, FACE + EP, ZT), 0.25),
         flat("porte_hd", peinture, (XD - MO, FACE, VB), (XD, FACE + EP, ZT), 0.25), flat("porte_ht", peinture, (XG + MO, FACE, VH), (XD - MO, FACE + EP, ZT), 0.25)]
verre = E.place_fade(M.glass("P_verre", tint=(0.92, 0.97, 0.96), rough=0.0))
PORTE.append(flat("vitre_porte", verre, (XG + MO, FACE + 1.5, VB), (XD - MO, FACE + 2.1, VH))); PORTE[-1].visible_shadow = False
for lo, hi in (((XG + MO, FACE - 0.6, VB), (XD - MO, FACE + 1.2, VB + 1.6)), ((XG + MO, FACE - 0.6, VH - 1.6), (XD - MO, FACE + 1.2, VH)),
               ((XG + MO, FACE - 0.6, VB), (XG + MO + 1.6, FACE + 1.2, VH)), ((XD - MO - 1.6, FACE - 0.6, VB), (XD - MO, FACE + 1.2, VH))): PORTE.append(flat("parclose", peinture, lo, hi, 0.3))
for lo, hi in (((XG + 13, FACE - 1.0, -186), (XD - 13, FACE + 0.1, -183.5)), ((XG + 13, FACE - 1.0, -112), (XD - 13, FACE + 0.1, -109.5)),
               ((XG + 13, FACE - 1.0, -186), (XG + 15.5, FACE + 0.1, -109.5)), ((XD - 15.5, FACE - 1.0, -186), (XD - 13, FACE + 0.1, -109.5))): PORTE.append(flat("moulure", peinture, lo, hi, 0.4))
inox = E.place_mat("P_inox", (0.62, 0.62, 0.60), 0.22, metal=1.0)
PORTE.append(flat("barre", inox, (XD - 8.4, FACE - 5.2, -108), (XD - 6.0, FACE - 2.8, -40), 0.9))           # the pull bar, on the latch side
for z in (-102, -46): PORTE.append(flat("barre_pied", inox, (XD - 8.0, FACE - 3.0, z - 1.2), (XD - 6.4, FACE, z + 1.2), 0.5))


# the sticker « danger, doigts pincés »: flat shapes, one above the other (in the plane of the door, u → +x, v → up, cm)
def forme(name, polys, mat, u0, v0, s, h):
    me = bpy.data.meshes.new(name); bm = bmesh.new()
    for P in polys: bm.faces.new([bm.verts.new(Vector((u0 + s * u, FACE - h, v0 + s * v)) * CM) for u, v in P])
    bm.normal_update()
    for fc in bm.faces:
        if fc.normal.y > 0: fc.normal_flip()
    bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new(name, me); E.sc.collection.objects.link(o); E.place(o, mat, name, smooth=False); PORTE.append(o)


def tri(r, c, n=10):          # a triangle with round corners
    P = []
    for i in range(3):
        a = math.radians(90 + 120 * i); cx, cy = (r - 2 * c) * math.cos(a), (r - 2 * c) * math.sin(a)
        P += [(cx + c * math.cos(a + math.radians(-60 + 120 * j / n)), cy + c * math.sin(a + math.radians(-60 + 120 * j / n))) for j in range(n + 1)]
    return P


def caps(a, b, r, n=8):       # a finger: a segment with round ends
    a, b = Vector(a), Vector(b); th = math.atan2(b.y - a.y, b.x - a.x)
    return [(b.x + r * math.cos(th - math.pi / 2 + math.pi * i / n), b.y + r * math.sin(th - math.pi / 2 + math.pi * i / n)) for i in range(n + 1)] + \
           [(a.x + r * math.cos(th + math.pi / 2 + math.pi * i / n), a.y + r * math.sin(th + math.pi / 2 + math.pi * i / n)) for i in range(n + 1)]


def sticker(u, v, s):
    forme("st_blanc", [tri(1.22, 0.16)], blancp, u, v, s, 0.03); forme("st_noir", [tri(1.14, 0.14)], noirp, u, v, s, 0.05); forme("st_jaune", [tri(0.94, 0.09)], jaune, u, v, s, 0.07)
    y = -0.16             # a hand from the left, its fingers under a door's edge, and the arrow that closes it
    for i, P in enumerate((caps((-0.44, y - 0.02), (-0.30, y - 0.02), 0.17), caps((-0.30, y + 0.11), (0.06, y + 0.11), 0.047), caps((-0.30, y), (0.10, y), 0.047), caps((-0.30, y - 0.11), (0.06, y - 0.11), 0.047),
                           caps((-0.34, y + 0.12), (-0.17, y + 0.27), 0.05))): forme("st_main", [P], noirp, u, v, s, 0.09 + 0.004 * i)
    forme("st_porte", [[(0.17, -0.38), (0.25, -0.38), (0.25, 0.12), (0.17, 0.12)]], noirp, u, v, s, 0.12)
    forme("st_fleche", [[(0.47, y + 0.045), (0.47, y - 0.045), (0.40, y - 0.045), (0.40, y - 0.11), (0.29, y), (0.40, y + 0.11), (0.40, y + 0.045)]], noirp, u, v, s, 0.12)

sticker(6, -17.6, 6.0)
bpy.context.view_layer.update()
for o in PORTE: o.parent = gond; o.matrix_parent_inverse = gond.matrix_world.inverted()
for f in range(N + 1): k(gond, "rotation_euler", 2, f, math.radians(theta(f / FPS)), "LINEAR")
# the street in full day: a pale façade in the sun, its shutters, the pavement, the sky
def lueur(n, c, s): return E.place_fade(M.emission(n, c, s))


ciel, facade, vitre, volet, trottoir, chaussee = lueur("P_ciel", (0.42, 0.68, 1.0), 1.5), lueur("P_facade", (1.0, 0.80, 0.55), 1.25), lueur("P_vitre", (0.16, 0.24, 0.30), 0.9), lueur("P_volet", (0.20, 0.42, 0.36), 1.0), lueur("P_trottoir", (0.80, 0.76, 0.70), 1.0), lueur("P_chaussee", (0.30, 0.31, 0.33), 0.9)
flat("ciel", ciel, (-900, 1120, -260), (2200, 1122, 5200)); flat("facade", facade, (-600, 800, ZF), (1800, 810, 330))
flat("trottoir", trottoir, (-600, 16, ZF - 6), (1800, 260, ZF - 1)); flat("chaussee", chaussee, (-600, 260, ZF - 8), (1800, 800, ZF - 3))
for x in range(-560, 1700, 170):
    for z in (-150, 60):
        flat("fenetre", vitre, (x, 797, z), (x + 70, 800, z + 130))
        for s in (-36, 74): flat("volet", volet, (x + s, 795, z - 3), (x + s + 32, 800, z + 133))

# ───────── 4 bis · the accident: the bag is a function of the door's angle — touched at TC, crushed below it ─────────
TC, TMIN = 24.0, 13.0
BS = float(os.environ.get("E06_SAC", "69"))          # where the bag stands along the leaf (cm from the hinge)
def quash(t): return min(max((TC - theta(t)) / (TC - TMIN), 0.0), 1.0)


def bagpt(s, a, z, q):
    """A point of the bag: s along the leaf (cm from the hinge), a = 0 on the leaf … 1 on the hall side, z above the floor; q: crushed 0–1."""
    v = z / 47.0; th = math.radians(TC - (TC - TMIN) * q)
    n = a * (24 - 9.5 * q) + q * 15.0 * v * v * (0.55 + 0.45 * a)                          # flat on the leaf, thinner, its top tips into the hall
    p = H + rot2(Vector((BS + (s - BS) * (1 + 0.10 * q * v), -4.5 - max(n, 0.15))), th)
    return Vector((min(p.x, XD - 0.2) if p.y > 2.4 else p.x, p.y, ZF + 0.3 + z * (1 - 0.27 * q * min(v, 1.1) ** 0.7)))


from mathutils import noise as NZ, Quaternion, Matrix
import random
from mathutils.geometry import delaunay_2d_cdt, barycentric_transform
# Kraft paper is flat facets between sharp creases. Two nets, on the unrolled bag (p round it, z up, cm): the big one holds the folds
# (rows that buckle in and out, staggered: the diamonds of a crushed paper tube), the fine one lies exactly on its facets, a little crumpled.
PW, PD = 39.0, 24.0; PP = 2 * (PW + PD); rp = random.Random(11)
def round_bag(p):
    """(s from the middle, a, outward side −1/0/+1, on the hall side) of a point of the perimeter."""
    p %= PP
    if p <= PW: return p - PW / 2, 1.0, 0, 1
    if p <= PW + PD: return PW / 2, 1 - (p - PW) / PD, 1, 0
    if p <= 2 * PW + PD: return PW / 2 - (p - PW - PD), 0.0, 0, 0
    return -PW / 2, (p - 2 * PW - PD) / PD, -1, 0


ROWS = [(0, 0.0), (7.5, 4.2), (14.0, -0.6), (20.5, 4.6), (26.0, -2.6), (30.5, 2.6), (35.0, -2.2), (40.0, 1.4), (47.0, 0.0)]          # height, how far this fold stands out once crushed
CORN = (0.0, PW, PW + PD, 2 * PW + PD); BIG = []; big_e = []
for j, (z, o_) in enumerate(ROWS):
    cols = sorted([(c, 1) for c in CORN] + [(PW + PD / 2, 2), (2 * PW + 1.5 * PD, 2)] + [(x + (3.2 if j % 2 else 0), 0) for x in (6.0, 13.5, 20.5, 28.0)] + [(PW + PD + x + (3.0 if j % 2 else 0), 0) for x in (9, 24)])
    first = len(BIG)
    for i, (x, kind) in enumerate(cols):
        dz = 0 if j in (0, len(ROWS) - 1) else rp.uniform(-2.7, 2.7) * (0.5 if kind == 1 else 1); dx = rp.uniform(-1.6, 1.6) if kind == 0 else 0
        BIG.append((x + dx, z + dz, o_ * rp.uniform(0.45, 1.35) + rp.uniform(-0.9, 0.9) * (0 < j), kind, rp.uniform(-0.12, 0.12), rp.uniform(-1.3, 1.3) * (0 < j)))
    BIG.append((PP, *BIG[first][1:])); big_e += [(a_, a_ + 1) for a_ in range(first, len(BIG) - 1)]
    if j: big_e += [(prev, first), (plast, len(BIG) - 1)]
    prev, plast = first, len(BIG) - 1
_v, _e, BT, *_ = delaunay_2d_cdt([Vector(b[:2]) for b in BIG], big_e, [], 0, 1e-4)
def big3(q):
    P = []
    for p, z, o_, kind, r0, r1 in BIG:
        s_, a, side, front = round_bag(p); v = z / 47
        a_ = a + (o_ * q / 14.5 if front else 0)
        inw = (3.0 * v * (1 - 0.4 * q) if kind == 2 else 0)                                         # the gussets, tucked in toward the top
        s_ += side * (0.75 * o_ * q - inw + r0) + r1 * q * (0.8 if front else 0.4)
        P.append(bagpt(BS + s_, a_ + (r0 / 24 if front else 0), z, q))
    return P


fine = [(b[0], b[1]) for b in BIG]; nb = len(fine); G_ = 2.0; LEFT = {}
for j in range(1, 23):
    for i in range(1, 63): fine.append((i * G_ + rp.uniform(-0.75, 0.75), j * 47 / 23.0 + rp.uniform(-0.75, 0.75)))
ntop = len(fine); TOPN = 220
for i in range(1, TOPN):
    if min(abs(i * PP / TOPN - b[0]) for b in BIG if b[1] == 47.0) > 0.12: fine.append((i * PP / TOPN, 47.0))
FV, FE, FT, OV, *_ = delaunay_2d_cdt([Vector(x) for x in fine], [e.vertices if hasattr(e, "vertices") else tuple(e) for e in _e], [], 0, 1e-4, True)
from mathutils.geometry import intersect_point_tri_2d
HOST = []
for x in FV:
    best = None
    for t_ in BT:
        a_, b_, c_ = (_v[i] for i in t_); d_ = (b_ - a_).cross(c_ - a_)
        if abs(d_) < 1e-9: continue
        w1 = (x - a_).cross(c_ - a_) / d_; w2 = (b_ - a_).cross(x - a_) / d_; w0 = 1 - w1 - w2; m_ = min(w0, w1, w2)
        if best is None or m_ > best[0]: best = (m_, t_, (w0, w1, w2))
    HOST.append(best[1:])
SEAM = {}
for i, x in enumerate(FV):
    if x.x > PP - 1e-3: SEAM[i] = min(range(len(FV)), key=lambda h: abs(FV[h].x) * 100 + abs(FV[h].y - x.y))
CR = [max(-1.8, min(1.8, rp.gauss(0, 1))) for h in HOST]
top_ = {i: n_ for n_, i in enumerate(sorted((i for i, x in enumerate(FV) if x.y > 46.99), key=lambda i: FV[i].x))}
def bag_verts(q):
    B = big3(q); P = []
    for i, x in enumerate(FV):
        t_, w = HOST[i]; A3, B3, C3 = (B[h] for h in t_); p = A3 * w[0] + B3 * w[1] + C3 * w[2]
        nr = (B3 - A3).cross(C3 - A3); nr = nr.normalized() if nr.length > 1e-6 else Vector()
        p = p + nr * CR[i] * (0.06 + 0.13 * q)
        if i in top_: p.z += 0.32 * (1 if top_[i] % 2 else -1)                                     # the pinked edge of a shop bag
        p.z = max(p.z, ZF + 0.2); P.append(p * CM)
    return P


me = bpy.data.meshes.new("sac"); bm = bmesh.new()
vs = [bm.verts.new(p) for p in bag_verts(0.0)]
for t_ in FT:
    t_ = [SEAM.get(i, i) for i in t_]
    if len(set(t_)) == 3 and not bm.faces.get([vs[i] for i in t_]): bm.faces.new([vs[i] for i in t_])
bm.to_mesh(me); bm.free()
kraft = M.paint("P_kraft", (0.56, 0.33, 0.145), rough=0.78, noise=0.10)
nt = kraft.node_tree; b_ = next(n for n in nt.nodes if n.type == "BSDF_PRINCIPLED"); b_.inputs["Specular IOR Level"].default_value = 0.2
tc = nt.nodes.new("ShaderNodeTexCoord"); mp = M.node(nt, "ShaderNodeMapping", (-1300, -500)); mp.inputs["Scale"].default_value = (1.0, 1.0, 0.30); nt.links.new(tc.outputs["Object"], mp.inputs["Vector"])
fb = M.node(nt, "ShaderNodeTexNoise", (-900, -500), Scale=420.0, Detail=3.0); nt.links.new(mp.outputs[0], fb.inputs["Vector"])             # the fibres, along the height
gr = M.node(nt, "ShaderNodeTexNoise", (-900, -800), Scale=900.0, Detail=2.0); nt.links.new(tc.outputs["Object"], gr.inputs["Vector"])
f_ = M.math(nt, "MULTIPLY_ADD", fb.outputs["Fac"], 0.6, M.math(nt, "MULTIPLY", gr.outputs["Fac"], 0.4))
mr = M.node(nt, "ShaderNodeMapRange", (-600, -500)); mr.inputs["From Min"].default_value = 0.36; mr.inputs["From Max"].default_value = 0.64; nt.links.new(f_, mr.inputs["Value"])
nt.links.new(M.mix(nt, (0.47, 0.275, 0.120, 1), (0.60, 0.375, 0.18, 1), mr.outputs["Result"]), b_.inputs["Base Color"])
bp = nt.nodes.new("ShaderNodeBump"); bp.inputs["Strength"].default_value = 0.25; bp.inputs["Distance"].default_value = 0.0006; nt.links.new(f_, bp.inputs["Height"]); nt.links.new(bp.outputs[0], b_.inputs["Normal"])
sac = bpy.data.objects.new("sac", me); E.sc.collection.objects.link(sac); E.place(sac, E.place_fade(kraft), "sac", smooth=False)
sac.shape_key_add(name="Basis"); QK = (0.25, 0.5, 0.75, 1.0)
for q in QK:
    kb = sac.shape_key_add(name=f"q{q}"); kb.data.foreach_set("co", [c for p in bag_verts(q) for c in p])
SEEN = [f for f in range(N + 1) if f <= E.IN1 + 1 or f >= E.OUT0 - 1]
sd = sac.modifiers.new("papier", "SOLIDIFY"); sd.thickness = 0.10 * CM; sd.offset = 0
for f in SEEN:
    q = quash(f / FPS)
    for q0 in QK: k(me.shape_keys, f'key_blocks["q{q0}"].value', 0, f, max(0.0, 1 - abs(q - q0) / 0.25), "LINEAR")

# what is in it: two baguettes (one snaps), leeks, oranges
croute = M.paint("P_croute", (0.60, 0.27, 0.065), rough=0.60)
nt = croute.node_tree; b_ = next(n for n in nt.nodes if n.type == "BSDF_PRINCIPLED"); b_.inputs["Specular IOR Level"].default_value = 0.3; tc = nt.nodes.new("ShaderNodeTexCoord")
n1 = M.node(nt, "ShaderNodeTexNoise", (-1200, 0), Scale=26.0, Detail=5.0); n2 = M.node(nt, "ShaderNodeTexNoise", (-1200, -300), Scale=190.0, Detail=6.0, Roughness=0.65)
for n_ in (n1, n2): nt.links.new(tc.outputs["Object"], n_.inputs["Vector"])
at_ = nt.nodes.new("ShaderNodeAttribute"); at_.attribute_name = "grigne"
mr = M.node(nt, "ShaderNodeMapRange", (-900, 0)); mr.inputs["From Min"].default_value = 0.34; mr.inputs["From Max"].default_value = 0.66; nt.links.new(n1.outputs["Fac"], mr.inputs["Value"])
c_ = M.mix(nt, (0.30, 0.105, 0.022, 1), (0.60, 0.27, 0.070, 1), mr.outputs["Result"])                       # baked darker by patches
g_ = M.math(nt, "MULTIPLY", at_.outputs["Fac"], M.math(nt, "MULTIPLY_ADD", n2.outputs["Fac"], 1.1, 0.35), clamp=True)
nt.links.new(M.mix(nt, c_, (0.80, 0.52, 0.22, 1), g_), b_.inputs["Base Color"])                            # the scores: golden crumb, melted into the crust
bp = nt.nodes.new("ShaderNodeBump"); bp.inputs["Strength"].default_value = 0.55; bp.inputs["Distance"].default_value = 0.0022; nt.links.new(n2.outputs["Fac"], bp.inputs["Height"]); nt.links.new(bp.outputs[0], b_.inputs["Normal"])
croute = E.place_fade(croute); mie = E.place_mat("P_mie", (0.86, 0.70, 0.44), 0.8, noise=0.06)
blanc_p = E.place_mat("P_poireau", (0.78, 0.84, 0.62), 0.45); vert_p = E.place_mat("P_feuille", (0.10, 0.36, 0.06), 0.45, noise=0.08)
orange = M.paint("P_orange", (1.0, 0.27, 0.008), rough=0.36, coat=0.25)
nt = orange.node_tree; b_ = next(n for n in nt.nodes if n.type == "BSDF_PRINCIPLED"); vo = nt.nodes.new("ShaderNodeTexVoronoi"); vo.inputs["Scale"].default_value = 330.0; tc = nt.nodes.new("ShaderNodeTexCoord")
nt.links.new(tc.outputs["Object"], vo.inputs["Vector"]); bp = nt.nodes.new("ShaderNodeBump"); bp.inputs["Strength"].default_value = 0.18; bp.inputs["Distance"].default_value = 0.001; nt.links.new(vo.outputs["Distance"], bp.inputs["Height"]); nt.links.new(bp.outputs[0], b_.inputs["Normal"])
orange = E.place_fade(orange)


def loaf(name, z0, z1, r, cut_top=False, cut_bot=False):
    """A length of baguette along z (cm, origin at 0); its scores, on the −y side, are cut in the crust itself (a shallow groove, one lip up)."""
    me = bpy.data.meshes.new(name); bm = bmesh.new(); seg, n = 96, int((z1 - z0) * 4); R_ = []; GR = []
    SC = []; zz = z0 + 6
    while zz < z1 - 3: SC.append(zz); zz += 7.0
    for j in range(n + 1):
        z = z0 + (z1 - z0) * j / n; e = 1.0; row = []
        if not cut_bot: e = min(e, math.sqrt(max(0, 1 - (1 - min((z - z0) / 6, 1)) ** 2)) + 0.02)
        if not cut_top: e = min(e, math.sqrt(max(0, 1 - (1 - min((z1 - z) / 6, 1)) ** 2)) + 0.02)
        for i in range(seg):
            a = 2 * math.pi * i / seg; c, s = math.cos(a), math.sin(a); x_ = r * (((a - 1.5 * math.pi + math.pi) % (2 * math.pi)) - math.pi); g, h = 0.0, 0.0
            for zc in SC:
                dz = z - zc; al = dz * 0.86 + x_ * 0.51; ac = -dz * 0.51 + x_ * 0.86; al += 0.25 * math.sin(z * 2.3); m = 1 - (al / 4.4) ** 2 - (ac / 0.95) ** 2
                if m > -0.4: g = max(g, min(max(m * 2.2, 0), 1)); h += -0.16 * max(m, 0) + 0.30 * math.exp(-((ac - 0.95) / 0.28) ** 2) * max(1 - (al / 4.4) ** 2, 0)
            lump = 0.16 * NZ.noise(Vector((c * 1.6, s * 1.6, z * 0.22 + z0))) + 0.05 * NZ.noise(Vector((c * 6, s * 6, z * 1.3)))
            jag = (0.8 * NZ.noise(Vector((c * 2.5, s * 2.5, 3))) + 0.5 * NZ.noise(Vector((c * 7, s * 7, 5)))) * 1.6 if (cut_top and j == n) or (cut_bot and j == 0) else 0
            rr = (r * (1 + lump) + h) * e; row.append(bm.verts.new(Vector((rr * c, rr * 0.92 * s, z + jag)) * CM)); GR.append(g)
        R_.append(row)
    for a, b in zip(R_, R_[1:]):
        for i in range(seg): bm.faces.new((a[i], a[(i + 1) % seg], b[(i + 1) % seg], b[i]))
    bm.faces.new(list(reversed(R_[0]))); bm.faces.new(R_[-1]); bm.to_mesh(me); bm.free()
    at_ = me.attributes.new("grigne", "FLOAT", "POINT"); at_.data.foreach_set("value", GR)
    o = bpy.data.objects.new(name, me); E.sc.collection.objects.link(o); E.place(o, croute, name); me.materials.append(mie)
    if cut_bot: me.polygons[len(me.polygons) - 2].material_index = 1
    if cut_top: me.polygons[len(me.polygons) - 1].material_index = 1
    o.rotation_mode = "QUATERNION"; return o


def leaf(name, h, bend, az, w):
    me = bpy.data.meshes.new(name); bm = bmesh.new(); rows = []
    for j in range(15):
        u = j / 14; x = bend * u ** 2.2; z = h * u - 0.35 * bend * u ** 3; ww = w * (0.55 + 0.6 * u) * (1 - u ** 7) + 0.05
        rows.append([bm.verts.new(Vector((x - 0.25 * abs(e) * 2, e * ww, z)) * CM) for e in (-1, -0.5, 0, 0.5, 1)])
    for a, b in zip(rows, rows[1:]):
        for i in range(4): bm.faces.new((a[i], a[i + 1], b[i + 1], b[i]))
    bm.to_mesh(me); bm.free(); o = bpy.data.objects.new(name, me); E.sc.collection.objects.link(o); E.place(o, vert_p, name)
    sd = o.modifiers.new("e", "SOLIDIFY"); sd.thickness = 0.18 * CM; o.rotation_euler = (0, 0, az); return o


def stand(o, foot, mouth, yaw=0.0, up=0.0):
    """A thing standing in the bag, its origin AT THE MOUTH: foot and mouth are (s, a) — whatever the crush, it only comes out by the top."""
    o.rotation_mode = "QUATERNION"
    for f in SEEN:
        q = quash(f / FPS); A_, B_ = bagpt(*foot, 6, q), bagpt(*mouth, 46, q); kvec(o, "location", f, (B_ + (B_ - A_).normalized() * up) * CM)
        R3 = Vector((0, 0, 1)).rotation_difference(B_ - A_) @ Quaternion((0, 0, 1), yaw)
        for i in range(4): k(o, "rotation_quaternion", i, f, R3[i])


b1 = loaf("baguette1", -9, 34, 3.3); stand(b1, (BS - 7, 0.35), (BS - 14.0, 0.45))
b2 = loaf("baguette2", -9, 9, 3.3, cut_top=True); stand(b2, (BS - 2, 0.3), (BS - 5, 0.30)); b2h = loaf("baguette2h", -12, 13, 3.3, cut_bot=True)
for i, (s0, s1, az) in enumerate(((BS + 5, BS + 7.5, 0.4), (BS + 7, BS + 13.5, 1.9))):
    bpy.ops.mesh.primitive_cylinder_add(radius=1.6 * CM, depth=20 * CM, location=(0, 0, 0), vertices=32); st_ = bpy.context.object; st_.data.transform(Matrix.Translation((0, 0, 2 * CM))); E.place(st_, blanc_p, f"poireau{i}"); stand(st_, (s0, 0.4), (s1, 0.48 + 0.1 * i), 0.0, 3.0)
    for j, (h, bd, da) in enumerate(((22, 5, 0), (25, 9, 1.7), (20, 12, 3.3), (24, 7, 4.8), (17, 13, 5.7))):
        lf = leaf(f"feuille{i}{j}", h, bd, az + da, 1.9); lf.location = (0, 0, 9 * CM); lf.parent = st_

# the milk: a carton at the front of the bag, squeezed at the waist; its top bursts open
carton = E.place_mat("P_carton", (0.86, 0.86, 0.83), 0.42, coat=0.15); bande = E.place_mat("P_bande", (0.02, 0.16, 0.48), 0.4)
CW, CZ = 4.1, [-6.0, -3.0, -1.5, 1.0, 3.2, 5.6, 11.5, 15.5, 17.5]
def carton_verts(q):
    P = []
    for j, z in enumerate(CZ):
        sq = q * {1: 0.10, 2: 0.42, 3: 0.16, 4: 0.40, 5: 0.06}.get(j, 0.0); wx = CW * (1 + 0.35 * sq); wy = CW * (1 - sq)
        if j == 7: wy = CW * (0.12 + 0.45 * q)                                                     # the gable: pinched shut, then blown open
        if j == 8: wy = CW * (0.10 + 0.75 * q)
        zz = z - q * (0 if j < 2 else 0.9 * min(j - 1, 4))
        for i, (x, y) in enumerate(((-1, -1), (-.33, -1), (.33, -1), (1, -1), (1, 0), (1, 1), (.33, 1), (-.33, 1), (-1, 1), (-1, 0))):
            inn = 0.6 if (j in (7, 8) and x in (-1, 1) and y == 0) else 1.0
            tear = q * ((0.9, -1.3, 0.7, -0.4, -1.8, 0.5, -0.8, 1.0, -0.6, -1.5)[i]) if j == 8 else 0
            P.append(Vector((x * wx * inn + (0.5 * q * (1 if i % 2 else -1) if j in (2, 4) else 0), y * wy, zz + tear)) * CM)
    return P


me = bpy.data.meshes.new("carton"); bm = bmesh.new(); vs = [bm.verts.new(p) for p in carton_verts(0.0)]
for j in range(len(CZ) - 1):
    for i in range(10):
        fc = bm.faces.new((vs[j * 10 + i], vs[j * 10 + (i + 1) % 10], vs[(j + 1) * 10 + (i + 1) % 10], vs[(j + 1) * 10 + i])); fc.material_index = 1 if j in (6, 7) else 0
bm.to_mesh(me); bm.free(); brique = bpy.data.objects.new("brique", me); E.sc.collection.objects.link(brique); E.place(brique, carton, "brique", smooth=False); me.materials.append(bande)
brique.shape_key_add(name="Basis"); kb = brique.shape_key_add(name="q"); kb.data.foreach_set("co", [c for p in carton_verts(1.0) for c in p])
for f in SEEN: k(me.shape_keys, 'key_blocks["q"].value', 0, f, quash(f / FPS), "LINEAR")
sd = brique.modifiers.new("e", "SOLIDIFY"); sd.thickness = 0.12 * CM
fo = bpy.data.curves.new("lait_mot", "FONT"); fo.body = "LAIT"; fo.align_x = "CENTER"; fo.align_y = "CENTER"; fo.size = 4.0 * CM; fo.extrude = 0.02 * CM; fo.offset = 0.06 * CM
ot = bpy.data.objects.new("lait_mot", fo); E.sc.collection.objects.link(ot); bpy.context.view_layer.update()
me = bpy.data.meshes.new_from_object(ot.evaluated_get(bpy.context.evaluated_depsgraph_get())); bpy.data.objects.remove(ot); me.transform(Matrix.Rotation(math.radians(90), 4, "X"))
mot = bpy.data.objects.new("lait_mot", me); E.sc.collection.objects.link(mot); E.place(mot, bande, "lait_mot", smooth=False); mot.parent = brique
for f in SEEN: kvec(mot, "location", f, Vector((0, -CW - 0.10, 8.5 - 3.6 * quash(f / FPS))) * CM)
stand(brique, (BS - 2, 0.50), (BS - 2.5, 0.62), 0.16, 2.6)
def bec(t):
    """The torn top of the carton, in the world (cm)."""
    q = quash(t); A_, B_ = bagpt(BS - 2, 0.50, 6, q), bagpt(BS - 2.5, 0.62, 46, q); return B_ + (B_ - A_).normalized() * (18.6 - 3.6 * q)


# the oranges leap as the leaf strikes (t = −0.2 s), bounce, roll into the hall
random.seed(6); ZG = ZF
def fly(p, v, r, t0, t1, bounce=0.42):
    """{frame index from t0: position} — gravity, the floor, the leaf, a little friction (dt 1/240 s)."""
    out = {}; p, v = Vector(p), Vector(v); n = 0; dt = 1 / 240; t = t0
    while t <= t1 + 0.02:
        if n % 8 == 0: out[round(t * 30)] = p.copy()
        v.z -= 981 * dt; p += v * dt
        if p.z < ZG + r:
            p.z = ZG + r; v.z = -v.z * bounce if v.z < -25 else 0
            v.x *= 0.93 if v.z else 0.9965; v.y *= 0.93 if v.z else 0.9965
        ymax = H.y + (p.x - H.x) * math.tan(math.radians(14)) - 4.6 - r
        if p.y > ymax and p.x < XD: p.y = ymax; v.y = -abs(v.y) * 0.4
        t += dt; n += 1
    return out


T0L = -0.2
ORG = [  # (s, a, height above the rim, velocity cm/s)
    (BS - 11, 0.75, 1.0, (-130, -45, 215)), (BS - 3, 0.85, 1.5, (-45, -75, 265)), (BS + 5, 0.80, 0.5, (95, -60, 235)), (BS - 6, 0.55, 3.5, (-110, -30, 300)),
    (BS + 10, 0.65, 2.5, (150, -70, 180)), (BS + 2, 0.60, 4.5, (25, -25, 340)), (BS - 13, 0.5, 0.0, (-190, -40, 170))]
for i, (s, a, h, v) in enumerate(ORG):
    r = 3.9 - 0.25 * (i % 3); bpy.ops.mesh.primitive_uv_sphere_add(segments=48, ring_count=24, radius=r * CM, location=(0, 0, 0)); o = E.place(bpy.context.object, orange, f"orange{i}")
    p0 = bagpt(s, a, 47 + h, 0.0); tr_ = fly(p0, v, r, T0L, 2.2); o.rotation_mode = "QUATERNION"; ax = Vector((-v[1], v[0], 0)).normalized(); w_ = Vector((v[0], v[1], 0)).length / r
    for f in SEEN:
        g_ = f - N if f > N / 2 else f                      # the last images are the instants before image 0
        p = tr_.get(g_, p0) if g_ >= round(T0L * 30) else p0
        kvec(o, "location", f, p * CM); an = w_ * 0.8 * max(0.0, g_ / 30 - T0L) if g_ >= round(T0L * 30) else 0.0; Q = Quaternion(ax, -an)
        for c in range(4): k(o, "rotation_quaternion", c, f, Q[c], "LINEAR")
# a bottle of milk has burst in the bag: drops, then a white pool that runs over the dark tiles
lait = M.paint("P_lait", (0.93, 0.92, 0.88), rough=0.22, coat=0.3)
b_ = next(n for n in lait.node_tree.nodes if n.type == "BSDF_PRINCIPLED"); b_.inputs["Subsurface Weight"].default_value = 0.8; b_.inputs["Subsurface Radius"].default_value = (0.02, 0.018, 0.015); b_.inputs["Subsurface Scale"].default_value = 1.0
b_.inputs["Emission Color"].default_value = (1.0, 0.97, 0.90, 1); b_.inputs["Emission Strength"].default_value = 0.16; lait = E.place_fade(lait)          # light goes through milk: its shaded side is never grey
rl = random.Random(4)
JETS = [((-150, -45, 235), 1.7), ((-88, -80, 300), 1.6), ((-30, -60, 360), 1.15), ((62, -60, 290), 1.7), ((128, -45, 215), 1.6), ((-215, -30, 165), 1.0), ((100, -70, 340), 0.9), ((-118, -60, 180), 1.2), ((20, -85, 235), 1.3), ((175, -30, 150), 0.85), ((-60, -20, 330), 1.0)]
NJ, NR, G0, G1 = 30, 12, -6, 28
def milk(p, v, u): return Vector(p) + Vector(v) * u - Vector((0, 0, 490.5 * u * u))


def jet_verts(t):
    """The jets: each ring left the carton at its own instant and flies alone; the tongue thins, beads, and breaks up."""
    P = []
    for j, (v, r0) in enumerate(JETS):
        sp = []; rad = []
        for i in range(NJ):
            te = T0L + 0.004 * j + 0.17 * i / (NJ - 1); u = max(t - te, 0.0); w = 1 - 0.55 * i / (NJ - 1)       # the first out is the fastest
            vv = Vector(v) * w + Vector((NZ.noise(Vector((i * 0.21, j * 3.1, 0))), NZ.noise(Vector((i * 0.21, j * 3.1, 5))), NZ.noise(Vector((i * 0.21, j * 3.1, 9))))) * 20
            p = milk(bec(te), vv, u); x = i / (NJ - 1)
            bd = 0.5 + 0.5 * math.sin(i * 1.15 + j * 2 + 1.5 * math.sin(i * 0.4 + j)); br = min(max((u - 0.11) / 0.13, 0), 1)       # the string pinches, then breaks in beads
            r = r0 * (0.55 + 0.45 * x) * (0.75 + 0.5 * bd) * max(1 - br * 1.5 * (1 - bd), 0) * (1 + 0.35 * br * bd) * (1 + 0.8 * math.exp(-((i - 3.2) / 1.9) ** 2)) * math.sqrt(min(i / 3.2, 1)) * (1 + 0.9 * max(x - 0.72, 0) / 0.28) * max(1 - (u / 0.62) ** 2, 0) * (0 if i in (0, NJ - 1) or t < te else 1)
            if p.z < ZF + 0.6: p.z = ZF + 0.6; r = 0.0
            sp.append(p); rad.append(r)
        for i in range(NJ):
            d_ = sp[max(i - 1, 0)] - sp[min(i + 1, NJ - 1)]; d_ = d_.normalized() if d_.length > 1e-4 else Vector((0, 0, 1)); e1 = d_.orthogonal().normalized(); e1 = (Vector((0.3, 1, 0.1)) - d_ * d_.dot(Vector((0.3, 1, 0.1)))).normalized(); e2 = d_.cross(e1)
            for m in range(NR): a = 2 * math.pi * m / NR; P.append((sp[i] + (e1 * math.cos(a) * 0.75 + e2 * math.sin(a)) * rad[i]) * CM)
    return P


me = bpy.data.meshes.new("jets"); bm = bmesh.new(); vs = [bm.verts.new(p) for p in jet_verts(0.0)]
for j in range(len(JETS)):
    for i in range(NJ - 1):
        b0 = (j * NJ + i) * NR
        for m in range(NR): bm.faces.new((vs[b0 + m], vs[b0 + (m + 1) % NR], vs[b0 + NR + (m + 1) % NR], vs[b0 + NR + m]))
bm.to_mesh(me); bm.free(); jt = bpy.data.objects.new("jets", me); E.sc.collection.objects.link(jt); E.place(jt, lait, "jets"); jt.shape_key_add(name="Basis")
for g in range(G0, G1 + 1):
    if g == 0: continue
    kb = jt.shape_key_add(name=f"g{g}"); kb.data.foreach_set("co", [c for p in jet_verts(g / 30) for c in p]); f = g if g > 0 else N + g
    for d_, v_ in ((-1, 0.0), (0, 1.0), (1, 0.0)):
        if 0 <= f + d_ <= N: k(me.shape_keys, f'key_blocks["g{g}"].value', 0, f + d_, v_, "LINEAR")
sd = jt.modifiers.new("lisse", "SUBSURF"); sd.levels = sd.render_levels = 2; E.PLACE.remove(jt); E.khide(jt, 0, False); E.khide(jt, G1 + 1, True); E.khide(jt, N + G0 + 1, False)
for i in range(58):                                           # what the jets shed: a few heavy drops, some small ones, drawn out along their flight
    v0, _r = JETS[rl.randrange(len(JETS))]; gros = i < 13; m_ = rl.uniform(0.62, 1.12); v = [c * m_ + rl.gauss(0, 26) for c in v0]; r = rl.uniform(0.62, 1.05) if gros else rl.uniform(0.20, 0.42)
    t0 = T0L + rl.uniform(0.0, 0.09); p0 = bec(t0)
    bpy.ops.mesh.primitive_uv_sphere_add(segments=28, ring_count=18, radius=r * CM, location=(0, 0, 0)); o = bpy.context.object
    for vt in o.data.vertices:
        z_ = vt.co.z / (r * CM)
        if z_ < 0: vt.co.x *= 1 - 0.35 * z_ * z_; vt.co.y *= 1 - 0.35 * z_ * z_; vt.co.z *= 1.35       # a tail behind the drop
    E.place(o, lait, f"lait{i}"); o.rotation_mode = "QUATERNION"
    T_ = (v[2] + math.sqrt(max(v[2] ** 2 + 1962 * (p0.z - ZF), 0))) / 981
    for f in SEEN:
        g_ = f - N if f > N / 2 else f; u = g_ / 30 - t0; ok = u > 0; land = u > T_; p = milk(p0, v, min(max(u, 0), T_)); w = Vector((v[0], v[1], v[2] - 981 * max(u, 0)))
        if land: p.z = ZF + 0.25
        if not ok: p = bec(g_ / 30)
        kvec(o, "location", f, p * CM); Q = Vector((0, 0, 1)).rotation_difference(w.normalized()) if not land else Quaternion()
        for c in range(4): k(o, "rotation_quaternion", c, f, Q[c], "LINEAR")
        l_ = 1 + min(w.length / 170, 1.7)
        for c, s_ in enumerate((1.7, 1.7, 0.25) if land else (l_ ** -0.4, l_ ** -0.4, l_)): k(o, "scale", c, f, s_ if ok else 0.001, "LINEAR")
me = bpy.data.meshes.new("flaque"); bm = bmesh.new(); ct = bm.verts.new((0, 0, 0.5 * CM)); R_ = []
for rr, zz in ((0.5, 0.5), (0.8, 0.48), (0.95, 0.38), (1.0, 0.05)):
    R_.append([bm.verts.new(Vector((rr * (1 + 0.34 * NZ.noise(Vector((math.cos(a) * 1.7, math.sin(a) * 1.7, 4))) + 0.10 * NZ.noise(Vector((math.cos(a) * 5, math.sin(a) * 5, 9)))) * math.cos(a) * 27, rr * (1 + 0.34 * NZ.noise(Vector((math.cos(a) * 1.7, math.sin(a) * 1.7, 4)))) * math.sin(a) * 17, zz)) * CM) for a in (2 * math.pi * i / 160 for i in range(160))])
for i in range(160): bm.faces.new((ct, R_[0][i], R_[0][(i + 1) % 160]))
for A_, B_ in zip(R_, R_[1:]):
    for i in range(160): bm.faces.new((A_[i], B_[i], B_[(i + 1) % 160], A_[(i + 1) % 160]))
bm.to_mesh(me); bm.free(); fl = bpy.data.objects.new("flaque", me); E.sc.collection.objects.link(fl); E.place(fl, lait, "flaque")
for f in SEEN:
    g_ = f - N if f > N / 2 else f; u = max(0.0, g_ / 30 + 0.17); s_ = max(0.001, 1 - math.exp(-u * 2.4)) if u else 0.001
    kvec(fl, "location", f, Vector((40 - 6 * s_, 4 - 10 * s_, ZF)) * CM); k(fl, "scale", 0, f, s_, "LINEAR"); k(fl, "scale", 1, f, s_, "LINEAR"); k(fl, "scale", 2, f, min(1, 0.3 + s_), "LINEAR")
# the snapped half of the baguette
p0 = bagpt(BS + 1, 0.34, 4, 0.0) + Vector((3.0, 0.8, 58)); tr_ = fly(p0, (-60, -60, 150), 3.3, T0L, 2.2, 0.25)
for f in SEEN:
    g_ = f - N if f > N / 2 else f; on_ = g_ >= round(T0L * 30); p = tr_.get(g_, p0) if on_ else p0; u = min(max(g_ / 30 - T0L, 0), 0.62) if on_ else 0.0
    kvec(b2h, "location", f, p * CM); Q = Quaternion((0.25, 0, 1), 0.5 * u) @ Quaternion((1, 0.25, 0), math.radians(2 + 178 * u)) @ Quaternion((0, 1, 0), math.radians(3))
    for c in range(4): k(b2h, "rotation_quaternion", c, f, Q[c], "LINEAR")
E.place_done()
ev("sac_ecrase", 0.0, fin=1.2, note="la porte écrase le sac, les oranges sautent et roulent"); ev("oranges_tombent", 0.55, note="la première orange touche le carrelage"); ev("oranges_roulent", 0.86)
ev("goutte", 12.0, note="une goutte franchit le petit trou"); ev("goutte", 12.9); ev("goutte", 13.8); ev("porte_touche", 18.2, note="la porte se pose contre le sac intact")
ev("porte_repart", 19.6, fin=20.7, note="la porte se rouvre"); ev("porte_reclaque", 21.8, note="la porte frappe le sac : la boucle")
# daylight: the sun comes in from the street through the glass and the gap; the hall is white with it
ev("porte_revient", 16.0, fin=18.2, note="la porte revient, freinée"); ev("porte_ralentit", 17.0, note="elle ralentit encore avant de toucher")
SUN = E.place_light("soleil", "SUN", (0.9, 2.6, 1.7), (0.35, 0.0, -1.5), 7.0, (1.0, 0.93, 0.80), 0.02)
_j = E.place_light("jour", "AREA", (-1.5, -1.9, 0.1), (0.35, 0.0, -1.3), 115.0, (1.0, 0.97, 0.92), 0.9)
_j.visible_glossy = False                             # a square of light on the glossy door gave the lamp away
E.place_light("jour_haut", "AREA", (-0.2, -1.1, 0.9), (0.1, 0.0, -0.1), 22.0, (1.0, 0.97, 0.92), 0.8)
E.place_light("rebond", "AREA", (-0.5, -0.9, -1.95), (0.1, 0.0, -0.2), 7.0, (1.0, 0.95, 0.88), 0.9)              # the floor's bounce: the underside we look at


# ───────── points for the balloons ─────────
def pt(nm, fn):
    o = box_obj(nm, (-0.05,) * 3, (0.05,) * 3); o.hide_render = True; O[nm] = o
    for f in range(N + 1): kvec(o, "location", f, Vector(fn(f)) * CM)


pt("pt_ressort", lambda f: ((2.3 + trav(f) + 11.4) / 2 + 1.0, 0.2, 1.1)); pt("pt_piston", lambda f: (-5.6 + trav(f), -1.1, 0.02))
pt("pt_vis", lambda f: (-9.0 + 0.25 * turn(f / FPS), 2.12, 0.3)); pt("pt_trou", lambda f: (-7.1, 2.12, 0.1))

# ───────── 5 · the camera: one move, sampled every 0.1 s (the lens changes: poses alone would breathe) ─────────
# the accident's frame: (point on the floor, direction to the camera, distance cm, lens mm, that point on screen px)
def eye(pos, yaw, pitch, L, D_):
    """The same writing from where the camera stands: pos (cm), yaw (° from +y, + = looks right), pitch up (°), lens, distance to the bag."""
    y_, p_ = math.radians(yaw), math.radians(pitch); fw = Vector((math.sin(y_) * math.cos(p_), math.cos(y_) * math.cos(p_), math.sin(p_)))
    return tuple(Vector(pos) + fw * D_), tuple(-fw), D_, L, (540, 960)


CANDS = {
    "K8": eye((39, -49, ZF + 5), 3, 21, 7.6, 51), "K9": eye((38, -46, ZF + 6), 4, 19, 8.0, 49),
    "K5": eye((38, -60, ZF + 8), 4, 21, 8.0, 62), "K6": eye((24, -58, ZF + 7), 17, 21, 8.0, 62), "K7": eye((39, -55, ZF + 8), 3, 20, 7.6, 57),
    "K1": eye((41, -58, ZF + 8), 0, 15, 9.0, 60), "K2": eye((38, -66, ZF + 9), 4, 20, 8.0, 68),
    "K3": eye((40, -50, ZF + 9), 2, 15, 8.5, 52), "K4": eye((14, -52, ZF + 8), 26, 17, 8.5, 58),
    "G": ((44, 6, ZF), (-0.26, -0.92, -0.35), 90, 8.5, (600, 1270)),
    "E": ((44, 6, ZF), (-0.26, -0.92, -0.27), 94, 9.5, (590, 1230)),
    "F": ((44, 6, ZF), (-0.52, -0.78, -0.30), 92, 9.0, (620, 1230)),
    "A": ((44, 6, ZF), (-0.50, -0.80, -0.27), 112, 9.5, (640, 1240)),
    "B": ((44, 6, ZF), (-0.80, -0.52, -0.24), 100, 9.5, (610, 1240)),
    "C": ((44, 6, ZF), (0.12, -0.96, -0.27), 100, 9.5, (560, 1240)),
    "D": ((44, 6, ZF), (-0.66, -0.68, -0.10), 170, 12.5, (640, 1240)),
}
CA = CANDS[os.environ.get("E06_CAND", "K8")]; PF = (2.35, 0, 0)


def frame_of(d):
    dd = Vector(d).normalized(); up = (Vector((0, 0, 1)) + dd * -dd.z).normalized(); return dd, up, (-dd).cross(up).normalized()


def seen_from(c, d, dist, L, sp):
    """The same frame, written on the closer: (centre, direction, frame height there, its place on screen, lens)."""
    dd, up, ri = frame_of(d); hh = dist * 24 / L; pos = Vector(c) - up * ((960 - sp[1]) / 1920 * hh) + ri * ((540 - sp[0]) / 1080 * hh * 9 / 16) + dd * dist
    v = Vector(PF) - pos; de = v.dot(-dd); h2 = de * 24 / L
    return PF, tuple(dd), h2, (540 + v.dot(ri) / (h2 * 9 / 16) * 1080, 960 - v.dot(up) / h2 * 1920), L


def acc(t, zoom=1.0): return (t, *seen_from(CA[0], CA[1], CA[2] * zoom, CA[3], CA[4]))


print("boitier a l'image 0", [round(x) for x in acc(0)[4]], "cadre", round(acc(0)[3]))
KEYS = [
    acc(0.0), acc(0.55, 0.97),
    (2.0, (2.2, 0, 1), (-0.66, -0.68, 0.06), 50, (520, 730), 50),
    (2.9, (1.6, 0, 3.0), (-0.74, -0.54, 0.34), 47.5, (560, 790), 50),
    (3.6, (1.6, 0, 2.6), (-0.69, -0.54, 0.50), 46, (555, 800), 50),
    (4.6, (2.4, 0, 0), (-0.65, -0.47, 0.76), 38, (545, 765), 50),
    (5.9, (2.7, 0, 0), (-0.61, -0.49, 0.82), 36.5, (545, 765), 50),
    (6.65, (-4.6, 1.3, 0), (-0.46, -0.56, 0.90), 23.5, (500, 640), 50),
    (7.8, (-7.0, 2.1, 0), (-0.24, -0.62, 1.0), 14.2, (545, 520), 50),
    (9.4, (-7.0, 2.1, 0), (-0.18, -0.62, 1.0), 12.8, (560, 500), 50),
    (11.2, (-7.0, 2.1, 0), (-0.15, -0.62, 1.0), 12.0, (570, 490), 50),
    (12.7, (-6.8, 2.0, 0), (-0.18, -0.62, 1.0), 13.0, (560, 495), 50),
    (14.0, (2.4, 0, 0), (-0.60, -0.50, 0.78), 37, (520, 710), 50),
    (14.9, (2.3, 0, 0), (-0.66, -0.64, 0.26), 48, (510, 700), 50),
    acc(16.4, 1.05), acc(18.4, 1.02), acc(20.4, 1.01), acc(22.0),
]
VK = [(x[0], [*x[1], *Vector(x[2]).normalized(), math.log(x[3]), *x[4], math.log(x[5])]) for x in KEYS]


def pchip(X, Y, x):
    n = len(X); h = [X[i + 1] - X[i] for i in range(n - 1)]; s = [(Y[i + 1] - Y[i]) / h[i] for i in range(n - 1)]
    m = [s[0]] + [0 if s[i - 1] * s[i] <= 0 else (2 * h[i] + h[i - 1] + h[i] + 2 * h[i - 1]) / ((2 * h[i] + h[i - 1]) / s[i - 1] + (h[i] + 2 * h[i - 1]) / s[i]) for i in range(1, n - 1)] + [s[-1]]
    i = max(0, min(n - 2, next((j for j in range(n - 1) if x <= X[j + 1]), n - 2))); u = (x - X[i]) / h[i]
    return (2 * u**3 - 3 * u**2 + 1) * Y[i] + (u**3 - 2 * u**2 + u) * h[i] * m[i] + (3 * u**2 - 2 * u**3) * Y[i + 1] + (u**3 - u**2) * h[i] * m[i + 1]


TK = [t for t, _ in VK]; CH = list(zip(*[v for _, v in VK]))
def at(t): return [pchip(TK, c, t) for c in CH]
def lens_at(t): return math.exp(at(t)[9])


SH = []
for i in range(221):
    t = i / 10; v = at(t); L = math.exp(v[9]); hh = math.exp(v[6]); s_ = 50.0 / L
    SH.append((t, tuple(v[0:3]), tuple(v[3:6]), hh * L / 50.0, (540 + (v[7] - 540) * s_, 960 + (v[8] - 960) * s_)))
E.camera(SH, drift=(2.0, 0.5))
for f in range(N + 1):
    t = f / FPS; k(E.cam.data, "lens", 0, f, lens_at(t), "LINEAR"); k(E.cam.data, "dof.aperture_fstop", 0, f, 11 + 7 * (smooth((7.4 - t) / 0.8) + smooth((t - 13) / 0.8)), "LINEAR")
E.cam.data.clip_end = 100

E.finish(anchors={"ressort": ["ressort"], "piston": ["piston"], "vis": ["vis"], "ressort_pt": ["pt_ressort"], "piston_pt": ["pt_piston"], "vis_pt": ["pt_vis"], "trou": ["pt_trou"], "corps": ["dos_corps"]}, motion={})
