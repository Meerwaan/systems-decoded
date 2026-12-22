# ÉCLATÉ E06 — Le ferme-porte : le ressort pousse la porte, l'huile la retient (docs/recette-eclate.md ; pas à pas : docs/chaine-eclate.md).
#   blender -b -P eclate.py -- <kit/blender> <dossier> <sortie> <all|anchors|events|f1,f2,…> <échantillons> [draft]
# Axes : X = l'axe du corps (la vis de réglage à −x, le ressort à +x), Z = l'axe du pignon, −Y = vers la caméra. 1 unité Sculta = 1 cm.
# Le lieu : le côté poussée d'une porte d'immeuble ; le corps est fixé sur le dormant, le bras à compas tient la porte, qui s'ouvre vers +y (la rue).
# Le film : la porte se referme (image 0) · le corps s'ouvre en deux, le ressort et le piston se soulèvent · tu ouvres : le bras tourne, le
# pignon pousse le piston, le ressort se comprime, l'huile passe par la bille · tu lâches : il repousse, la bille se ferme · l'huile n'a plus
# que le trou de la vis ; on serre, la porte ralentit · un dernier passage, porte retenue · le hall revient (la boucle).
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
OPEN, CUTV, UNCUT = 1.55, T["cut"], T["uncut"]
OUVRE, OUVERT, LACHE = 5.5, 7.5, 8.75              # you open; it stands open; you let go
SERRE, SERRE_FIN = 14.15, 14.85                      # the screw is tightened: the door slows down
REOUVRE, RELACHE = 17.3, 18.75                       # someone else goes through, while the answer is read
# the door's angle (°): t, angle, speed (°/s) — a Hermite path; image 660 is image 0, position and speed
TH = [(0.0, 26, -8.5), (2.2, 10, -5), (4.5, 0, 0), (OUVRE, 0, 0), (OUVERT, 92, 0), (LACHE, 92, 0), (9.15, 86.5, -24), (10.9, 52, -15), (12.0, 39, -9.6),
      (SERRE, 18.6, -9.3), (SERRE_FIN, 14.6, -3.2), (17.0, 7.7, -3.2), (REOUVRE, 7.3, 0), (18.6, 64, 0), (RELACHE, 64, 0), (19.4, 56, -14), (22.0, 26, -8.5)]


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


A0 = arm(4.5)[0]                       # the door shut: the pieces are modelled there
ARM = [arm(f / FPS) for f in range(N + 1)]
PHI = [a[0] - A0 for a in ARM]        # the pinion's angle = the piston's travel (pitch radius 1 cm)
print("course max", round(max(PHI), 3), "cm · image 0", round(PHI[0], 3))


def trav(f): return PHI[min(max(f, 0), N)]
def dtrav(f): return (trav(f + 1) - trav(f)) * FPS


def turn(t):
    """The screw: 0 = as set, 1 = one turn in (0.25 cm, enlarged)."""
    return smooth((t - SERRE) / (SERRE_FIN - SERRE)) - smooth((t - 17.4) / 0.7)


def ball(t):
    """The ball: 1 = pushed off its seat by the oil, 0 = on it."""
    return smooth((t - OUVRE - 0.05) / 0.18) - smooth((t - LACHE) / 0.15) + smooth((t - REOUVRE - 0.03) / 0.15) - smooth((t - RELACHE) / 0.15)


# ───────── organs, materials ─────────
E.organs({"marque": "marque", "ressort": "ressort", "piston": "piston joint_piston bille", "pignon": "pignon", "vis": "vis", "bras": "bras biellette sabot"})
E.materials(windows=[(8.75, 11.2, {"marque", "ressort", "piston", "pignon"}), (11.2, 16.7, {"marque", "vis", "piston"})], gains=(0.0, 0.5))


def value(nt, keys, interp=None):
    nd = nt.nodes.new("ShaderNodeValue"); p = nd.outputs[0].path_from_id() + ".default_value"
    for f, v in keys: k(nt, p, 0, f, v, interp)
    return nd.outputs[0]


def last(nt):
    out = next(n for n in nt.nodes if n.type == "OUTPUT_MATERIAL"); return out, out.inputs[0].links[0].from_socket


# the spring takes the colour of the threat as it stores, and keeps it while it pushes
def chaud(f):
    t = f / FPS
    return (0.8 * min(trav(f) / 1.6, 1) * smooth((t - OUVRE) / 0.3) if t < LACHE else 1.0) * (t >= OUVRE) * (1 - smooth((t - 19.8) / 0.5))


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
        s_ = value(nt, ((0, 0.0), (F(1.0), 0.0), (F(1.7), 1.0), (F(20.2), 1.0), (F(20.9), 0.0)))
        # E06 orchestrateur : pendant la réponse, le bras s'efface tout entier (son bout flottait au-dessus du corps)
        w_ = value(nt, ((0, 0.0), (F(16.5), 0.0), (F(16.9), 1.0), (F(20.2), 1.0), (F(20.6), 0.0)))
        mx = nt.nodes.new("ShaderNodeMixShader"); nt.links.new(M.math(nt, "MAXIMUM", M.math(nt, "MULTIPLY", r, s_), w_), mx.inputs[0])
        tr = nt.nodes.new("ShaderNodeBsdfTransparent"); nt.links.new(src, mx.inputs[1]); nt.links.new(tr.outputs[0], mx.inputs[2]); nt.links.new(mx.outputs[0], out.inputs[0])

# our name, cast in the front face: it leaves before the close-ups would cut it, and comes back with the whole
nt = O["marque"].material_slots[0].material.node_tree; out, src = last(nt); tr = nt.nodes.new("ShaderNodeBsdfTransparent"); mx = nt.nodes.new("ShaderNodeMixShader")
nt.links.new(tr.outputs[0], mx.inputs[1]); nt.links.new(src, mx.inputs[2]); nt.links.new(mx.outputs[0], out.inputs[0])
nt.links.new(value(nt, ((0, 1.0), (F(8.7), 1.0), (F(9.2), 0.0), (F(16.7), 0.0), (F(17.1), 1.0))), mx.inputs[0])

# ───────── pivots ─────────
XR, LR = 11.4, 11.4 - 2.3                 # the spring stands on the right plug
for p in ("", "dos_", "av_"): E.origin(p + "pignon", (0, 0, 0))
E.origin("ressort", (XR, 0, 0)); E.origin("vis", (-9.0, 2.12, 0)); E.origin("bouchon_g", (-9.2, 0, 0)); E.origin("bouchon_d", (12.9, 0, 0))
for n in ("bras", "biellette", "sabot"): E.origin(n, (0, 0, 0))
L0 = E.rest()

# ───────── 1 · the opening: the screw and the plugs unscrew on the bore's axis; the body opens like a shell; spring and piston rise ─────────
XP = {"vis": ((-3.3, 0, 0), 0), "bouchon_g": ((-0.9, 0, 0), 0), "joint_g": ((-0.5, 0, 0), 1), "bouchon_d": ((3.0, 0, 0), 0), "joint_d": ((1.8, 0, 0), 1),
      "ressort": ((2.6, 0, 4.4), 2), "piston": ((-0.6, 0, 4.4), 3), "joint_piston": ((-0.6, 0, 4.4), 3), "bille": ((-0.6, 0, 4.4), 3)}
SPIN = {"vis": (0, 1, (-1, 0, 0), (1.62, 2.05)), "bouchon_g": (0, 1, (-1, 0, 0), (1.62, 2.1)), "bouchon_d": (0, -1, (1, 0, 0), (1.62, 2.1))}
E.explode(XP, SPIN, (1, 1, 1), t_open=1.72, step=0.07, pitch=0.4, breath=0.05,
          back_start=lambda n, d: 3.95 if n in SPIN else 4.12 + 0.05 * (3 - d))
MOBILE = [p + n for n in ("piston", "joint_piston") for p in ("", "dos_", "av_")] + ["bille"]
CUTF, UNF, OPF = F(CUTV), F(UNCUT), F(OPEN)
for n in ("piston", "joint_piston", "bille"):        # the door goes on closing all along: the travel is added to every key
    kv = E.TRK[(O[n], "location", 0)]; E.TRK[(O[n], "location", 0)] = [(f, v + trav(f) * CM) for f, v in kv]


def lift(t):
    """The upper halves of the organs: how far up (cm) and how clear (0–1)."""
    if t < 10: return 5.0 * ease_io((t - CUTV) / 0.6), smooth((t - CUTV - 0.05) / 0.5)
    return 5.0 * (1 - ease_out((t - UNCUT) / 0.65)), 1 - smooth((t - UNCUT) / 0.35)


def lift_corps(t):
    if t < 3.9: return 11.2 * ease_out((t - OPEN) / 1.1) * (1 + 0.04 * smooth((t - 2.6) / 1.3)), 0.0
    if t < 10: return 11.65 + 5.0 * ease_io((t - 3.9) / 0.8), smooth((t - 3.95) / 0.6)
    return 11.0 * (1 - ease_out((t - UNCUT - 0.1) / 0.75)), 1 - smooth((t - UNCUT - 0.05) / 0.3)


for n in E.SHELLS:
    a, b, fn = (OPF, F(UNCUT + 0.85), lift_corps) if n == "corps" else (CUTF, F(UNCUT + 0.65), lift)
    E.khide(O[n], 0, False); E.khide(O[n], a, True); E.khide(O[n], b, False)
    E.khide(O["dos_" + n], 0, True); E.khide(O["dos_" + n], a, False); E.khide(O["dos_" + n], b, True)
    av = O["av_" + n]; E.khide(av, 0, True); E.khide(av, a, False); E.khide(av, F(4.6) if n == "corps" else a + 20, True); E.khide(av, UNF + 1, False); E.khide(av, b, True)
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
ev("tu_ouvres", OUVRE, fin=OUVERT, note="le bras tourne, le pignon pousse le piston, le ressort se comprime"); ev("ressort_comprime_a_fond", OUVERT)
ev("tu_laches", LACHE, note="le ressort repousse le piston"); ev("clapet_se_ferme", LACHE + 0.15, note="la bille retombe sur son siège : contact")
ev("on_serre", SERRE, fin=SERRE_FIN, note="la vis avance, le passage se resserre"); ev("porte_ralentit", SERRE_FIN)
ev("pignon_mord", 6.4, note="le pignon entraîne la crémaillère, dent après dent"); ev("huile_pressee", 9.9, note="la chambre de gauche se vide, l'huile file dans le canal")
ev("gros_plan_trou", 13.0, note="le plan serré sur le petit trou"); ev("filet_mince", 15.7, note="le filet se fait rare")
ev("on_passe", REOUVRE, fin=18.6, note="la porte se rouvre"); ev("on_relache", RELACHE)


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
    t = f / FPS; return smooth((t - LACHE) / 0.25) * (1 - smooth((t - 17.0) / 0.3)) + smooth((t - RELACHE) / 0.2) * (1 - smooth((t - 20.0) / 0.4))


om, nt, bs = M.new("HUILE")
g = nt.nodes.new("ShaderNodeNewGeometry"); q = nt.nodes.new("ShaderNodeSeparateXYZ"); nt.links.new(g.outputs["Position"], q.inputs[0])
front = value(nt, [(f, (-6.9 + trav(f)) * CM) for f in range(N + 1)], "LINEAR"); pr = value(nt, [(f, press(f)) for f in range(N + 1)], "LINEAR")
left = M.math(nt, "MAXIMUM", M.math(nt, "LESS_THAN", q.outputs["X"], front), M.math(nt, "GREATER_THAN", q.outputs["Y"], 0.0159))   # the chamber behind the piston, and the channel
hot = M.math(nt, "MULTIPLY", left, pr)
colr = M.mix(nt, (0.012, 0.21, 0.115, 1), (0.02, 0.42, 0.22, 1), hot)
nt.links.new(colr, bs.inputs["Base Color"]); nt.links.new(colr, bs.inputs["Emission Color"]); nt.links.new(M.math(nt, "MULTIPLY_ADD", hot, 0.22, 0.10), bs.inputs["Emission Strength"])
bs.inputs["Roughness"].default_value = 0.35; bs.inputs["Specular IOR Level"].default_value = 0.15
out = next(n for n in nt.nodes if n.type == "OUTPUT_MATERIAL"); mx = nt.nodes.new("ShaderNodeMixShader"); tr = nt.nodes.new("ShaderNodeBsdfTransparent")
OON = [(0, 0.0), (F(5.1), 0.0), (F(5.5), 1.0), (F(19.9), 1.0), (F(20.2), 0.0)]
nt.links.new(M.math(nt, "MULTIPLY", value(nt, OON), M.math(nt, "MULTIPLY_ADD", hot, 0.14, 0.62)), mx.inputs[0])
nt.links.new(tr.outputs[0], mx.inputs[1]); nt.links.new(bs.outputs[0], mx.inputs[2]); nt.links.new(mx.outputs[0], out.inputs[0])
me = bpy.data.meshes.new("huile"); bm = bmesh.new(); zz = -0.03
for x0, x1, y0, y1 in ((-8.7, 11.4, -1.59, 1.59), (-8.46, -7.25, 1.86, 2.38), (-7.25, -6.75, 1.95, 2.29), (-6.75, 0.75, 1.86, 2.38), (-8.15, -7.75, 1.59, 1.86), (0.25, 0.65, 1.59, 1.86)):
    bm.faces.new([bm.verts.new(Vector(p) * CM) for p in ((x0, y0, zz), (x1, y0, zz), (x1, y1, zz), (x0, y1, zz))])
bm.to_mesh(me); bm.free(); huile = bpy.data.objects.new("huile", me); E.sc.collection.objects.link(huile); me.materials.append(om); huile.visible_shadow = False
show(huile, 5.1, 20.25)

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


beads("perle_s", path_out, 34, 13.0, 0.075, lambda t: (1 - 0.42 * turn(t)) * smooth((t - 8.8) / 0.3) * (1 - smooth((t - 16.95) / 0.25)), 8.75, 17.25)
beads("perle_e", path_in, 26, 7.0, 0.14, lambda t: smooth((t - OUVRE - 0.1) / 0.25) * (1 - smooth((t - OUVERT + 0.15) / 0.3)), OUVRE, 7.7)
beads("perle_f", path_in, 26, 7.0, 0.14, lambda t: smooth((t - REOUVRE - 0.1) / 0.2) * (1 - smooth((t - 18.45) / 0.25)), REOUVRE, 18.75)
beads("perle_t", path_out, 34, 13.0, 0.10, lambda t: smooth((t - 18.8) / 0.25) * (1 - smooth((t - 19.85) / 0.25)), 18.75, 20.1)

# the little hole, circled
bpy.ops.mesh.primitive_torus_add(major_radius=0.62 * CM, minor_radius=0.035 * CM, major_segments=96, minor_segments=12, location=Vector((-7.05, 2.12, 0.3)) * CM)
ce = bpy.context.object; ce.name = "cercle"; gm = M.emission("G_trou", VEILLE, 2.0); ce.data.materials.append(gm)
nt = gm.node_tree; out, src = last(nt); tr = nt.nodes.new("ShaderNodeBsdfTransparent"); mx = nt.nodes.new("ShaderNodeMixShader")
nt.links.new(tr.outputs[0], mx.inputs[1]); nt.links.new(src, mx.inputs[2]); nt.links.new(mx.outputs[0], out.inputs[0])
nt.links.new(value(nt, ((0, 0.0), (F(12.0), 0.0), (F(12.3), 1.0), (F(13.8), 1.0), (F(14.1), 0.0))), mx.inputs[0])
show(ce, 12.0, 14.1); ev("trou_cercle", 12.05, note="le petit trou s'entoure de vert")

# ───────── 3 · the light ─────────
E.place_window(0.85, 1.45, 20.35, 21.15)
ev("lieu_s_efface", E.IN0 / FPS, fin=E.IN1 / FPS, note="le hall passe en transparent"); ev("lieu_revient", E.OUT0 / FPS, fin=E.OUT1 / FPS)
E.studio((2, 0, 0), strength=0.30, key=15.0, rim=26.0, under=2.0)


def two_states(idb, path, room, solo):
    for f, v in ((0, room), (E.IN0, room), (E.IN1, solo), (E.OUT0, solo), (E.OUT1, room), (N, room)): k(idb, path, 0, f, v)


for _L in list(bpy.data.lights): two_states(_L, "energy", 0.0, _L.energy)
_c = bpy.data.lights["cle"]            # the shell flies close to the key light: half of it while the object is open
for f, v in ((F(1.9), 0.5), (F(4.2), 0.5), (F(5.2), 1.0)): k(_c, "energy", 0, f, v * 15.0)
for _n in E.sc.world.node_tree.nodes:
    if _n.type == "BACKGROUND" and _n.inputs["Strength"].default_value > 0.1 and _n.inputs["Color"].is_linked:
        two_states(E.sc.world.node_tree, _n.inputs["Strength"].path_from_id() + ".default_value", 0.10, _n.inputs["Strength"].default_value)

# ───────── 4 · the place: the hall of a building, the heavy front door closing on the daylight of the street ─────────
peinture = E.place_mat("P_porte", (0.012, 0.072, 0.066), 0.30, coat=0.45, noise=0.05)
cadre = E.place_mat("P_cadre", (0.020, 0.024, 0.026), 0.38, metal=0.3, noise=0.05)
mur = E.place_fade(M.scan("P_mur", A.polyhaven_tex("painted_plaster_wall"), scale=0.9, tint=(0.46, 0.40, 0.33), box=True, normal=1.2))
jaune = E.place_mat("P_jaune", (1.0, 0.56, 0.02), 0.45); noirp = E.place_mat("P_noir", (0.010, 0.010, 0.010), 0.5); blancp = E.place_mat("P_blanc", (0.80, 0.79, 0.75), 0.5)


def flat(name, mat, lo, hi, bev=0.0): return E.place(box_obj(name, lo, hi, None, bev), mat, name, smooth=False)


XG, XD, ZT = -24.5, 65.5, -3.4                                                     # hinge side, latch side, top of the door
flat("linteau", cadre, (-32, 2.65, ZT + 0.3), (73, 14, 4.6), 0.3); flat("mur_haut", mur, (-200, 3.6, 4.6), (200, 16, 90))
flat("mur_g", mur, (-200, 3.6, -240), (-32, 16, 4.6)); flat("mur_d", mur, (73, 3.6, -240), (200, 16, 4.6))
flat("montant_g", cadre, (-32, 2.65, -240), (XG - 0.3, 14, ZT + 0.3), 0.3); flat("montant_d", cadre, (XD + 0.3, 2.65, -240), (73, 14, ZT + 0.3), 0.3)
# the door, on its hinge
bpy.ops.object.empty_add(location=Vector((H.x, H.y, 0)) * CM); gond = bpy.context.object; gond.name = "gond"
# E06 orchestrateur : une porte d'immeuble se lit à sa vitre armée d'un cadre et à sa barre de tirage (le vantail plein se lisait comme un mur vert)
VB, VH, MO = -70.0, ZT - 11.0, 13.0          # the glass: bottom, top, the stiles' width
PORTE = [flat("porte", peinture, (XG, FACE, -212), (XD, FACE + EP, VB), 0.25), flat("porte_hg", peinture, (XG, FACE, VB), (XG + MO, FACE + EP, ZT), 0.25),
         flat("porte_hd", peinture, (XD - MO, FACE, VB), (XD, FACE + EP, ZT), 0.25), flat("porte_ht", peinture, (XG + MO, FACE, VH), (XD - MO, FACE + EP, ZT), 0.25)]
verre = E.place_fade(M.glass("P_verre", tint=(0.86, 0.93, 0.92), rough=0.06))
PORTE.append(flat("vitre_porte", verre, (XG + MO, FACE, VB), (XD - MO, FACE + 0.6, VH)))
for lo, hi in (((XG + MO, FACE - 0.6, VB), (XD - MO, FACE + 0.9, VB + 1.6)), ((XG + MO, FACE - 0.6, VH - 1.6), (XD - MO, FACE + 0.9, VH)),
               ((XG + MO, FACE - 0.6, VB), (XG + MO + 1.6, FACE + 0.9, VH)), ((XD - MO - 1.6, FACE - 0.6, VB), (XD - MO, FACE + 0.9, VH))): PORTE.append(flat("parclose", cadre, lo, hi, 0.3))
for lo, hi in (((XG + 14, FACE - 0.9, -198), (XD - 14, FACE + 0.1, -196)), ((XG + 14, FACE - 0.9, -106), (XD - 14, FACE + 0.1, -104)),
               ((XG + 14, FACE - 0.9, -198), (XG + 16, FACE + 0.1, -104)), ((XD - 16, FACE - 0.9, -198), (XD - 14, FACE + 0.1, -104))): PORTE.append(flat("moulure", peinture, lo, hi, 0.35))
inox = E.place_mat("P_inox", (0.62, 0.62, 0.60), 0.22, metal=1.0)
PORTE.append(flat("barre", inox, (XD - 8.4, FACE - 5.2, -118), (XD - 6.0, FACE - 2.8, -40), 0.9))           # the pull bar, on the latch side
for z in (-112, -46): PORTE.append(flat("barre_pied", inox, (XD - 8.0, FACE - 3.0, z - 1.2), (XD - 6.4, FACE, z + 1.2), 0.5))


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


# the first image: four candidates (centre, direction, frame height, subject on screen, lens mm, the sticker: u, v, size)
CANDS = {
    "A": ((2.35, 0, 0), (-0.50, -0.62, -0.34), 74, (430, 560), 20, (2, -20, 7.5)),
    "B": ((2.35, 0, 0), (-0.38, -0.70, -0.36), 78, (430, 550), 18, (6, -17.6, 8.0)),
    "C": ((2.35, 0, 0), (-0.60, -0.52, -0.30), 70, (450, 580), 20, (2, -19, 7.5)),
    "D": ((2.35, 0, 0), (-0.45, -0.65, -0.48), 72, (430, 600), 20, (4, -21, 9)),
}
C0 = CANDS[os.environ.get("E06_CAND", "B")]; LP = C0[4]
sticker(*C0[5])
bpy.context.view_layer.update()
for o in PORTE: o.parent = gond; o.matrix_parent_inverse = gond.matrix_world.inverted()
for f in range(N + 1): k(gond, "rotation_euler", 2, f, math.radians(theta(f / FPS)), "LINEAR")
# the street: pale daylight, a façade out of focus
ciel = E.place_fade(M.emission("P_ciel", (0.60, 0.80, 0.98), 1.7)); facade = E.place_fade(M.emission("P_facade", (0.86, 0.66, 0.42), 1.15)); vitre = E.place_fade(M.emission("P_vitre", (0.20, 0.27, 0.30), 0.9))
# bright above the horizon, dark below (the road, the parked cars): the title is read over it
for m_ in (ciel, facade, vitre):
    nt = m_.node_tree; b_ = next(n for n in nt.nodes if n.type == "BSDF_PRINCIPLED"); g = nt.nodes.new("ShaderNodeNewGeometry"); q = nt.nodes.new("ShaderNodeSeparateXYZ"); nt.links.new(g.outputs["Position"], q.inputs[0])
    mr = nt.nodes.new("ShaderNodeMapRange"); mr.interpolation_type = "SMOOTHSTEP"; nt.links.new(q.outputs["Z"], mr.inputs["Value"]); st = b_.inputs["Emission Strength"].default_value
    for k_, v in (("From Min", -0.62), ("From Max", -0.05), ("To Min", 0.03 * st), ("To Max", st)): mr.inputs[k_].default_value = v
    nt.links.new(mr.outputs["Result"], b_.inputs["Emission Strength"])
flat("ciel", ciel, (-300, 520, -260), (900, 522, 420)); flat("facade", facade, (-200, 400, -260), (700, 410, 66))
for x in range(-160, 700, 70):
    for z in (-105, -20): flat("fenetre", vitre, (x, 398, z), (x + 32, 400, z + 58))
E.place_done()
E.place_light("rue", "AREA", (0.55, 1.5, -0.35), (0.10, 0.0, -0.25), 46.0, (1.0, 0.95, 0.84), 0.9)          # the day comes in through the gap
E.place_light("plafonnier", "AREA", (-0.75, -0.95, 0.55), (0.0, 0.0, -0.05), 40.0, (1.0, 0.84, 0.62), 0.35)     # the hall's lamp, warm, on the front of the body
E.place_light("sol", "AREA", (-0.35, -0.75, -1.3), (0.0, 0.05, -0.1), 14.0, (1.0, 0.90, 0.78), 0.7)              # its bounce on the floor: the underside we look at


# ───────── points for the balloons ─────────
def pt(nm, fn):
    o = box_obj(nm, (-0.05,) * 3, (0.05,) * 3); o.hide_render = True; O[nm] = o
    for f in range(N + 1): kvec(o, "location", f, Vector(fn(f)) * CM)


pt("pt_ressort", lambda f: ((2.3 + trav(f) + 11.4) / 2 + 1.0, 0.2, 1.1)); pt("pt_piston", lambda f: (-5.6 + trav(f), -1.1, 0.02))
pt("pt_vis", lambda f: (-9.0 + 0.25 * turn(f / FPS), 2.12, 0.3)); pt("pt_trou", lambda f: (-7.1, 2.12, 0.1))

# ───────── 5 · the camera: one move ─────────
LENS_K = [(0.0, LP), (0.9, 23.0), (1.75, 50.0), (20.15, 50.0), (20.7, 34.0), (21.25, LP), (22.0, LP)]


def lens_at(t):
    for (a, va), (b, vb) in zip(LENS_K, LENS_K[1:]):
        if a <= t <= b: return va + (vb - va) * smooth((t - a) / (b - a))
    return LP


def pose(t, c, d, hh, sp):
    L = lens_at(t); s_ = 50.0 / L
    return (t, c, d, hh * L / 50.0, (540 + (sp[0] - 540) * s_, 960 + (sp[1] - 960) * s_))


E.camera([
    pose(0.0, *C0[:4]),
    pose(0.9, (2.3, 0, 0), (-0.46, -0.72, -0.27), 73, (440, 560)),
    pose(1.4, (2.2, 0, 0.5), (-0.60, -0.70, -0.08), 58, (500, 660)),
    pose(1.9, (2.2, 0, 2), (-0.70, -0.62, 0.16), 48, (520, 740)),
    pose(3.0, (1.6, 0, 3.0), (-0.74, -0.52, 0.36), 47, (565, 770)),
    pose(4.2, (1.6, 0, 2.8), (-0.69, -0.56, 0.44), 47, (565, 770)),
    pose(5.4, (2.2, 0, 0), (-0.66, -0.46, 0.74), 39, (520, 750)),
    pose(6.8, (2.8, 0, 0), (-0.62, -0.48, 0.80), 36, (520, 760)),
    pose(8.5, (2.8, 0, 0), (-0.60, -0.50, 0.82), 35, (520, 760)),
    pose(10.2, (-1.6, 0, 0), (-0.58, -0.52, 0.88), 28.5, (510, 740)),
    pose(11.8, (-7.0, 2.1, 0), (-0.22, -0.62, 1.0), 13.4, (560, 480)),
    pose(14.0, (-7.0, 2.1, 0), (-0.16, -0.62, 1.0), 12.0, (575, 470)),
    pose(15.6, (-6.8, 2.0, 0), (-0.18, -0.62, 1.0), 12.8, (560, 475)),
    pose(17.2, (2.4, 0, 0), (-0.60, -0.50, 0.80), 36.5, (520, 700)),
    pose(19.6, (2.4, 0, 0), (-0.66, -0.50, 0.70), 37.5, (520, 705)),
    pose(20.7, (2.2, 0, 0), (-0.62, -0.70, 0.02), 50, (510, 700)),
    pose(21.25, (2.35, 0, 0), (-0.40, -0.71, -0.33), 77, (435, 540)),
    pose(22.0, *C0[:4]),
])
for f in range(N + 1):
    t = f / FPS; k(E.cam.data, "lens", 0, f, lens_at(t), "LINEAR")
    w = max(1 - smooth(t / 1.6), smooth((t - 20.2) / 1.4))
    k(E.cam.data, "dof.aperture_fstop", 0, f, 16 + 6 * w if (t < 11.0 or t > 16.6) else 11, "LINEAR")

E.finish(anchors={"ressort": ["ressort"], "piston": ["piston"], "vis": ["vis"], "ressort_pt": ["pt_ressort"], "piston_pt": ["pt_piston"], "vis_pt": ["pt_vis"], "trou": ["pt_trou"], "corps": ["dos_corps"]}, motion={})
