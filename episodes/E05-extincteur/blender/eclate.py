# ÉCLATÉ E05 — L'extincteur (eau pulvérisée, 6 L, pression permanente), seul, en boucle (docs/recette-eclate.md).
# Les pièces viennent de Sculta (../sculta/detail.sculta, cm) ; le moteur commun : kit/blender/sdb/eclate.py.
#   blender -b -P eclate.py -- <kit/blender> <dossier> <sortie> <all|anchors|events|f1,f2,…> <échantillons> [draft]
# Axes : +X = la poignée, −X = la sortie (le flexible), Z = le haut (0 : le haut du goulot), −Y = vers la caméra. 1 u = 1 cm.
import bpy, sys, math, os, random
from mathutils import Vector, noise as mnoise

sys.path.insert(0, sys.argv[sys.argv.index("--") + 1])
from sdb import materials as M, assets as A, eclate as EC
from sdb.eclate import Eclate, CM, smooth

# the matters this object needs and the engine does not know
EC.BASE.update({
    "rouge": dict(color=(0.50, 0.016, 0.012), rough=0.26, coat=0.5, noise=0.03),
    "gris": dict(color=(0.15, 0.155, 0.16), rough=0.5),
    "vert": dict(color=(0.03, 0.62, 0.27), rough=0.5),
    "orange": dict(color=(0.85, 0.12, 0.03), rough=0.5),
    "flexible": dict(color=(0.045, 0.045, 0.05), rough=0.42),
})
E = Eclate(sys.argv)
O, T, F, FPS, N, D, k, kvec, ev = E.O, E.T, E.F, E.FPS, E.N, E.D, E.k, E.kvec, E.ev

# ───────── the hose: a Blender curve with two poses (hung along the tank; lifted while it sprays) ─────────
HOSE0 = [(-4.6, 0, 6.85), (-6.6, 0, 6.85), (-9.4, 0, 6.2), (-10.6, 0, 1.5), (-10.2, 0, -7), (-9.7, 0, -13), (-9.7, 0, -17), (-9.7, 0, -20)]
HOSE1 = [(-4.6, 0, 6.85), (-6.6, 0, 6.85), (-9.2, 0, 6.0), (-10.8, 0.6, 1.0), (-11.6, 1.5, -5.5), (-10.2, -0.6, -4.5), (-10.8, -2.7, -0.8), (-12.0, -4.0, -1.5)]
cu = bpy.data.curves.new("flexible", "CURVE"); cu.dimensions = "3D"; cu.bevel_depth = 0.85; cu.bevel_resolution = 8; cu.resolution_u = 16
sp = cu.splines.new("NURBS"); sp.points.add(len(HOSE0) - 1)
for p, c in zip(sp.points, HOSE0): p.co = (*c, 1)
sp.order_u = 4; sp.use_endpoint_u = True
hose = bpy.data.objects.new("flexible", cu); E.sc.collection.objects.link(hose); hose.scale = (CM,) * 3
hose.shape_key_add(name="Basis"); sk = hose.shape_key_add(name="jet")
for p, c in zip(sk.data, HOSE1): p.co = c
cu.materials.append(bpy.data.materials.new("flexible")); O["flexible"] = hose

# ───────── the organs: who is named when ─────────
E.organs({
    "goupille": "goupille scelle",
    "cadran": "cadran cadran_face cadran_vert cadran_rouge aiguille",
    "poignee": "poignee levier axe",
    "coeur": "soupape joint_soupape siege ressort_soupape bouchon",
    "tube": "tube_plongeur crepine",
    "tete": "tete bossage raccord",
}, default="cuve")   # the tank, its lining, the base, the hose: half-dark during the opening and the steps, the head stands out
E.materials(
    windows=[(1.25, T["cut"], {"goupille", "cadran", "poignee", "coeur", "tete", "tube"}), (T["goupille"][0], T["goupille"][1], {"goupille", "poignee", "tete"}), (T["cadran"][0], T["cadran"][1], {"cadran", "tube", "tete"}),
             (T["poignee"][0], T["poignee"][1], {"poignee", "coeur", "tete"})],
    hatch={"dos_tete": 1, "dos_bossage": 1},
    gains=(0.4, 0.8),
)

# during the opening the tank sinks into the dark below its shoulder: the head is the subject, the texts read on it
for n in ("cuve", "flexible", "socle", "diffuseur"):
    nt_ = O[n].material_slots[0].material.node_tree
    out_ = next(x for x in nt_.nodes if x.type == "OUTPUT_MATERIAL"); src = out_.inputs[0].links[0].from_socket
    g_ = M.node(nt_, "ShaderNodeNewGeometry", (900, 600)); z_ = M.node(nt_, "ShaderNodeSeparateXYZ", (1000, 600)); nt_.links.new(g_.outputs["Position"], z_.inputs[0])
    low = M.node(nt_, "ShaderNodeMapRange", (1100, 600)); low.interpolation_type = "SMOOTHSTEP"
    for i_, v_ in (("From Min", -0.055), ("From Max", -0.16), ("To Min", 0.0), ("To Max", 0.985)): low.inputs[i_].default_value = v_
    nt_.links.new(z_.outputs["Z"], low.inputs["Value"])
    amt = M.node(nt_, "ShaderNodeValue", (1000, 800)); pth = amt.outputs[0].path_from_id() + ".default_value"
    for f, v in ((0, 0.0), (F(1.15), 0.0), (F(1.7), 1.0), (F(4.9), 1.0), (F(5.5), 0.0), (N, 0.0)): k(nt_, pth, 0, f, v)
    blk = M.node(nt_, "ShaderNodeBsdfDiffuse", (1100, 300)); blk.inputs["Color"].default_value = (0.004, 0.004, 0.0035, 1)
    mx_ = M.node(nt_, "ShaderNodeMixShader", (1200, 100))
    nt_.links.new(M.math(nt_, "MULTIPLY", low.outputs["Result"], amt.outputs[0]), mx_.inputs[0]); nt_.links.new(src, mx_.inputs[1]); nt_.links.new(blk.outputs[0], mx_.inputs[2])
    nt_.links.new(mx_.outputs[0], out_.inputs[0])

# ───────── pivots ─────────
GP = (4.1, 0, 9.55); PV = (-2.7, 0, 10.05); GA = (0, 0, 0.95)
GAUGE = ("cadran", "cadran_face", "cadran_vert", "cadran_rouge", "aiguille")
E.origin("goupille", GP); E.origin("scelle", (5.0, -1.9, 8.2)); E.origin("levier", PV)
E.origin("bouchon", (0, 0, 7.6)); E.origin("ressort_soupape", (0, 0, 3.2))
for n in GAUGE: E.origin(n, GA)
L0 = E.rest()

# ───────── 1 · the opening: only the head, in cascade along its axis; the tank does not move ─────────
EXP = {
    "goupille": ((1.5, -6.0, -0.6), 0), "scelle": ((3.2, -6.5, -2.0), 0),
    "levier": ((0, 0, 11.2), 1), "axe": ((0, 0, 9.0), 1), "poignee": ((0, 0, 9.0), 2),
    "bouchon": ((0, 0, 8.1), 3), "siege": ((0, 0, 7.6), 4),
    "soupape": ((0, 0, 5.6), 5), "joint_soupape": ((0, 0, 5.6), 5), "ressort_soupape": ((0, 0, 5.35), 6),
    **{n: ((-5.6, -5.0, 2.4), 2) for n in GAUGE},
}
T0 = {"goupille": 1.55, "scelle": 1.5, "levier": 1.78, "axe": 1.9, "poignee": 1.95, "siege": 2.42, "soupape": 2.52, "joint_soupape": 2.52, "ressort_soupape": 2.64}
SPIN = {"bouchon": (2, 1, (0, 0, 1), (1.7, 2.3)), **{n: (1, -1, (0, -1, 0), (1.6, 2.15)) for n in GAUGE}}
TB = {"ressort_soupape": 4.25, "soupape": 4.32, "joint_soupape": 4.32, "siege": 4.40, "bouchon": 4.42, "poignee": 4.62, "axe": 4.62, "levier": 4.72, "goupille": 4.86, "scelle": 4.92, **{n: 4.36 for n in GAUGE}}
E.explode(EXP, SPIN, (1, 1, 1), fly_start=lambda n, d: SPIN[n][3][1] if n in SPIN else T0[n], back_start=lambda n, d: TB[n], breath=0.05)
E.spring_out("ressort_soupape", 2, 0.14)
E.spring_events(("ressort_soupape",))

# ───────── 2 · the cut ─────────
CUT, UNCUT = E.cut(slide_cm=(-1.0, -5.5, 0.8))
# the gauge stands in the way of the front half: the half fades as soon as it leaves, and takes body only as it lands
for name, (nt_, sock) in E.FADE.items():
    E.TRK[(nt_, sock.path_from_id() + ".default_value", 0)] = [(0, 0.0), (CUT + 1, 0.0), (CUT + 9, 1.0), (UNCUT + 9, 1.0), (UNCUT + 17, 0.0)]
for f, v in ((0, True), (CUT, False), (UNCUT + 18, True)): E.khide(O["dos_bossage"], f, v)

# ───────── 3 · the gestures ─────────
def ks(o, path, i, a, b, va, vb, fn=smooth):
    """A move sampled image by image from a to b (s)."""
    fa, fb = F(a), F(b)
    for f in range(fa, fb + 1): k(o, path, i, f, va + (vb - va) * fn((f - fa) / max(1, fb - fa)))

# ① the pin: a quarter turn, the seal breaks, it slides out of its holes — and nothing starts
TURN, SNAP, PULL, PEND = 6.75, 7.05, 7.35, 7.85
ev("goupille_tourne", TURN, fin=SNAP + 0.1, note="l'anneau fait un quart de tour")
ev("scelle_casse", SNAP, note="le scellé cède et tombe")
ev("goupille_sort", PULL, fin=PEND, note="la goupille glisse hors de ses trous")
g = O["goupille"]; s = O["scelle"]; g0 = L0["goupille"]; s0 = L0["scelle"]
BACK, HOME = 19.75, 20.45
ev("goupille_revient", BACK, fin=HOME, note="la goupille rentre dans ses trous")
ev("scelle_revient", HOME, note="le scellé est de nouveau en place")
for f in range(CUT, N + 1):
    t = f / FPS
    a = -math.pi / 2 * smooth((t - TURN) / (SNAP + 0.1 - TURN)) * (1 - smooth((t - HOME + 0.05) / 0.3))
    if t < 9: a += math.radians(6) * math.exp(-max(0, t - SNAP - 0.1) * 7) * math.sin(max(0, t - SNAP - 0.1) * 26)
    out = smooth((t - PULL) / (PEND - PULL)) * (1 - smooth((t - BACK - 0.2) / (HOME - BACK - 0.2)))
    q = max(0.0, t - PEND) if t < 12 else max(0.0, (BACK + 0.2 - t) * 1.4)   # it drops out of the frame, and comes back the same way
    q = min(q, 0.75)
    kvec(g, "location", f, g0 + (Vector((0, -5.6 * out, 0)) + Vector((2.0 * q, -2.0 * q, -0.5 * 260 * q * q))) * CM)
    k(g, "rotation_euler", 1, f, a); k(g, "rotation_euler", 0, f, -1.2 * q)
    q = max(0.0, t - SNAP) if t < 12 else max(0.0, (HOME - t) * 1.3)
    q = min(q, 0.8)
    kvec(s, "location", f, s0 + Vector((2.6 * q, -5.0 * q, -0.5 * 300 * q * q + 14 * q)) * CM)
    k(s, "rotation_euler", 1, f, 5.0 * q); k(s, "rotation_euler", 0, f, 3.0 * q)
# 23/12, the accident: at image 0 the pin is ALREADY being pulled, the armchair burns — and nothing comes out. It slides to the
# place the opening gives it, hangs there, and starts sliding again as the loop closes
ev("goupille_tiree", 0.0, fin=0.6, note="à l'image 0, on arrache la goupille : rien ne part")
ev("goupille_reprise", 21.3, fin=D, note="on la tire de nouveau : la boucle")
def tire(t): return (0.16 + 0.84 * smooth((t + 0.1) / 0.75)) - 0.84 * smooth(0.1 / 0.75) * (1 - min(1, max(0, t / 0.2))) if t < 3 else 0.16 * smooth((t - 21.3) / 0.7)
_land = F(2.75)
for o_, rest_ in ((g, g0), (s, s0)):
    tgt = Vector([min((kv for kv in E.TRK[(o_, "location", i)] if kv[0] >= _land), key=lambda kv: kv[0])[1] for i in range(3)])
    for f in [*range(0, _land + 1), *range(F(21.3), N + 1)]:
        t = f / FPS; x = tire(t)
        if o_ is s: x = smooth((t - 0.05) / 0.7) if t < 3 else 0.0
        kvec(o_, "location", f, rest_.lerp(tgt, x))
        k(o_, "rotation_euler", 1, f, -math.radians(24) * math.sin(math.pi * min(1, x)) * (1 if t < 3 else 1))
for o, a, b in ((g, PEND + 0.7, BACK - 0.35), (s, SNAP + 0.8, HOME - 0.65)):
    E.khide(o, 0, False); E.khide(o, F(a), True); E.khide(o, F(b), False)

# ③ the lever: squeezed, it pushes the stem; the way opens. Let go, the spring shuts it
SQ, OPEN, REL, SHUT = 12.75, 13.05, 19.0, 19.3
DEG, LIFT = math.radians(8.5), 0.40
ev("levier_serre", SQ, fin=OPEN, note="le levier descend et pousse la tige")
ev("voie_s_ouvre", OPEN, note="la soupape quitte son siège")
ev("levier_relache", REL, fin=SHUT, note="le levier remonte, le ressort referme la voie")
for a, b, u, v in ((SQ, OPEN, 0.0, 1.0), (REL, SHUT, 1.0, 0.0)):
    ks(O["levier"], "rotation_euler", 1, a, b, u * DEG, v * DEG)
    for n in ("soupape", "joint_soupape"): ks(O[n], "location", 2, a, b, L0[n].z - u * LIFT * CM, L0[n].z - v * LIFT * CM)
    ks(O["ressort_soupape"], "scale", 2, a, b, (1 - u * LIFT / 1.8) * CM, (1 - v * LIFT / 1.8) * CM)

# ② / ④ the gauge: in the green at rest; it falls as the gas spreads out; it is back in the green for the loop
FALL0, FALL1, REF0, REF1 = 13.6, 18.7, 19.1, 20.1
ev("aiguille_tombe", FALL0, fin=FALL1, note="la pression baisse, l'aiguille quitte le vert")
ev("aiguille_revient", REF0, fin=REF1, note="l'aiguille revient au vert")
ks(O["aiguille"], "rotation_euler", 1, FALL0, FALL1, 0.0, math.radians(-68), lambda x: x)
ks(O["aiguille"], "rotation_euler", 1, REF0, REF1, math.radians(-68), 0.0)
for f in range(F(9.0), F(12.4)):   # the pressure holds: a slight tremble, never still
    k(O["aiguille"], "rotation_euler", 1, f, math.radians(1.6) * math.sin(f * 1.1) * smooth((f - F(9.0)) / 10) * (1 - smooth((f - F(12.0)) / 10)))

# what the tank holds: one section plane, water below the level, gas above (a shader; the level is keyed)
LV0, LV1 = -13.0, -27.5


def inner_profile():
    p = [(0.0, -44.7)] + [(6.15 + 1.5 * math.cos(math.pi / 2 * i / 8), -43.25 - 1.45 * math.sin(math.pi / 2 * i / 8)) for i in range(8, -1, -1)]
    p += [(2.2 + 5.4 * math.sin(math.pi / 2 * i / 14), -7.25 + 5.4 * math.cos(math.pi / 2 * i / 14)) for i in range(14, -1, -1)]
    return p + [(2.15, -0.1), (0.0, -0.1)]


def mesh_obj(name, verts, faces, mat):
    me = bpy.data.meshes.new(name); me.from_pydata([Vector(v) for v in verts], [], faces); me.update()
    o = bpy.data.objects.new(name, me); E.sc.collection.objects.link(o); o.scale = (CM,) * 3
    me.materials.append(mat); o.visible_shadow = False
    return o


def val(nt, name, keys, interp="LINEAR"):
    nd = M.node(nt, "ShaderNodeValue", (-1800, -900)); nd.label = name
    for f, v in keys: k(nt, nd.outputs[0].path_from_id() + ".default_value", 0, f, v, interp)
    return nd.outputs[0]


def dots(nt, u, v, seed, r0, r1, keep):
    """Sparse round beads in the plane (u, v), in cells: 0–1."""
    c = M.node(nt, "ShaderNodeCombineXYZ", (-1100, -500)); nt.links.new(u, c.inputs[0])
    nt.links.new(M.math(nt, "ADD", v, seed), c.inputs[1])
    vo = M.node(nt, "ShaderNodeTexVoronoi", (-900, -500)); vo.voronoi_dimensions = "2D"; vo.inputs["Scale"].default_value = 1.0
    nt.links.new(c.outputs[0], vo.inputs["Vector"])
    mr = M.node(nt, "ShaderNodeMapRange", (-700, -500)); mr.clamp = True
    for n_, x in (("From Min", r0), ("From Max", r1), ("To Min", 1.0), ("To Max", 0.0)): mr.inputs[n_].default_value = x
    nt.links.new(vo.outputs["Distance"], mr.inputs["Value"])
    se = M.node(nt, "ShaderNodeSeparateColor", (-700, -700)); nt.links.new(vo.outputs["Color"], se.inputs[0])
    return M.math(nt, "MULTIPLY", mr.outputs[0], M.math(nt, "GREATER_THAN", se.outputs[0], keep))


def show_mix(nt, bsdf, alpha):
    tr = M.node(nt, "ShaderNodeBsdfTransparent", (600, 300)); mx = M.node(nt, "ShaderNodeMixShader", (750, 100))
    nt.links.new(alpha, mx.inputs[0]); nt.links.new(tr.outputs[0], mx.inputs[1]); nt.links.new(bsdf.outputs[0], mx.inputs[2])
    nt.links.new(mx.outputs[0], next(n for n in nt.nodes if n.type == "OUTPUT_MATERIAL").inputs[0])


lvl = []
for f in range(0, N + 1):
    t = f / FPS
    x = min(max((t - 13.2) / (18.8 - 13.2), 0), 1) if t < REF0 else 1 - smooth((t - REF0) / 0.85)
    lvl.append((f, LV0 + (LV1 - LV0) * x))
m, nt, bs = M.new("contenu")
geo = M.node(nt, "ShaderNodeNewGeometry", (-1800, 0)); P = M.node(nt, "ShaderNodeSeparateXYZ", (-1600, 0)); nt.links.new(geo.outputs["Position"], P.inputs[0])
X = M.math(nt, "MULTIPLY", P.outputs["X"], 100.0); Z = M.math(nt, "MULTIPLY", P.outputs["Z"], 100.0)
LV = val(nt, "niveau", lvl)
wob = M.math(nt, "MULTIPLY", M.math(nt, "SINE", M.math(nt, "MULTIPLY_ADD", X, 0.7, val(nt, "onde", [(0, 0.0), (N, 2 * math.pi * 14)]))), 0.09)
dz = M.math(nt, "SUBTRACT", Z, M.math(nt, "ADD", LV, wob))                      # height above the level, cm
water = M.math(nt, "LESS_THAN", dz, 0.0)
GAZ = val(nt, "gaz", [(0, 0.05), (F(8.7), 0.05), (F(9.3), 1.0), (F(12.2), 1.0), (F(12.6), 0.1), (F(14.8), 0.1), (F(15.6), 0.75), (F(FALL1), 0.2), (F(19.9), 0.05), (N, 0.05)])
run = val(nt, "descente", [(0, 0.0), (N, 2.4 * D)])
gd = dots(nt, M.math(nt, "MULTIPLY", X, 1 / 1.05), M.math(nt, "MULTIPLY", M.math(nt, "ADD", Z, run), 1 / 1.05), 0.0, 0.13, 0.2, 0.42)
bul = dots(nt, M.math(nt, "MULTIPLY", X, 1 / 1.6), M.math(nt, "MULTIPLY", M.math(nt, "ADD", Z, M.math(nt, "MULTIPLY", run, -0.45)), 1 / 1.6), 0.0, 0.05, 0.09, 0.72)
press = M.math(nt, "POWER", M.math(nt, "SUBTRACT", 1.0, M.math(nt, "MULTIPLY", dz, 1 / 12.0), clamp=True), 3.0)   # the glow gathers on the surface it pushes
line = M.math(nt, "LESS_THAN", M.math(nt, "ABSOLUTE", dz), 0.11)
# « Le gaz pousse » : three waves of light leave the dome and land on the water, one after the other (a drawing of the
# push, not a motion: the level does not move while the way is shut)
WAVES = [(9.30, 9.80), (9.95, 10.45), (10.60, 11.10)]
wk = [(0, -60.0)]; hk = [(0, 0.0)]
for a, b in WAVES:
    wk += [(F(a) - 1, -60.0), (F(a), 17.0), (F(b), 0.0), (F(b) + 1, -60.0)]; hk += [(F(b) - 2, 0.0), (F(b), 1.0), (F(b) + 9, 0.0)]
wk.append((N, -60.0)); hk.append((N, 0.0))
ev("gaz_pousse", WAVES[0][1], fin=WAVES[-1][1], note="les vagues du gaz arrivent sur l'eau")
band = M.math(nt, "POWER", M.math(nt, "SUBTRACT", 1.0, M.math(nt, "MULTIPLY", M.math(nt, "ABSOLUTE", M.math(nt, "SUBTRACT", dz, val(nt, "vague", wk))), 1 / 3.6), clamp=True), 1.3)
band = M.math(nt, "MULTIPLY", band, M.math(nt, "SUBTRACT", 1.0, water))
hit = val(nt, "arrivee", hk)
al_g = M.math(nt, "MULTIPLY", GAZ, M.math(nt, "ADD", M.math(nt, "MULTIPLY_ADD", press, 0.42, 0.07), M.math(nt, "MULTIPLY", gd, 0.75)), clamp=True)
depth = M.math(nt, "POWER", M.math(nt, "MULTIPLY", dz, -1 / 15.0, clamp=True), 0.7)
al_g = M.math(nt, "ADD", al_g, M.math(nt, "MULTIPLY", band, 0.6), clamp=True)
al_w = M.math(nt, "MULTIPLY_ADD", depth, 0.2, 0.62)
al = M.math(nt, "ADD", M.math(nt, "MULTIPLY", water, al_w), M.math(nt, "MULTIPLY", M.math(nt, "SUBTRACT", 1.0, water), al_g), clamp=True)
al = M.math(nt, "MAXIMUM", al, line)
wcol = M.mix(nt, (0.13, 0.46, 0.32, 1), (0.012, 0.10, 0.065, 1), depth)
wcol = M.mix(nt, wcol, (0.75, 1.0, 0.88, 1), bul)
gcol = M.mix(nt, (0.75, 0.12, 0.03, 1), (1.0, 0.27, 0.07, 1), gd)
col = M.mix(nt, M.mix(nt, gcol, wcol, water), (0.8, 1.0, 0.9, 1), line)
bs = M.node(nt, "ShaderNodeEmission", (500, 0))   # pure light: the studio's key laid a grey veil on a glossy plane
nt.links.new(col, bs.inputs["Color"])
nt.links.new(M.math(nt, "ADD", M.math(nt, "MULTIPLY_ADD", gd, 0.5, 0.75), M.math(nt, "ADD", M.math(nt, "MULTIPLY", line, M.math(nt, "MULTIPLY_ADD", hit, 2.2, 0.6)), M.math(nt, "MULTIPLY", band, 0.7))), bs.inputs["Strength"])
show_mix(nt, bs, al)
pr = inner_profile(); ring = [(x, 0.03, z) for x, z in pr] + [(-x, 0.03, z) for x, z in reversed(pr[1:-1])]
contenu = mesh_obj("contenu", ring, [list(range(len(ring)))], m)
# the water's surface, seen from a little above: the back half of a disc
ms, nts, bss = M.new("surface"); bss.inputs["Base Color"].default_value = (0.2, 0.55, 0.4, 1); bss.inputs["Roughness"].default_value = 0.08
bss.inputs["Emission Color"].default_value = (0.4, 0.95, 0.7, 1); bss.inputs["Emission Strength"].default_value = 0.45
va = M.node(nts, "ShaderNodeValue", (0, 0)); va.outputs[0].default_value = 0.7; show_mix(nts, bss, va.outputs[0])
surf = mesh_obj("surface", [(7.55 * math.cos(math.pi * i / 48), 0.02 + 7.55 * math.sin(math.pi * i / 48), 0) for i in range(49)], [list(range(49))], ms)
for f, v in lvl: k(surf, "location", 2, f, v * CM)
for o in (contenu, surf):
    for f, v in ((0, True), (CUT, False), (UNCUT + 14, True)): E.khide(o, f, v)

# the water on its way: up the dip tube, the chamber, the open way, the outlet
ev("eau_monte", 13.9, fin=15.55, note="l'eau, poussée, remonte le tube depuis le fond")
ev("eau_passe_le_niveau", 14.75, note="elle dépasse le niveau de la cuve et file vers la tête")
RUNW = 26.0 / FPS
tm = [(0, 0.0), (F(OPEN), 0.0), (F(SHUT), RUNW * (F(SHUT) - F(OPEN))), (N, RUNW * (F(SHUT) - F(OPEN)))]
R0 = 41.2 + LV0
E.flow_tube("eau_tube", [(0, 0, -41.2), (0, 0, 3.0)], 0.44, tm_keys=tm,
            fill_keys=[(0, R0), (F(14.75), R0), (F(15.5), 46.0), (F(19.4), 46.0), (F(19.9), R0), (N, R0)])
E.flow_tube("eau_chambre", [(0, 0, 3.05), (0, 0, 4.65)], 1.2, tm_keys=tm, fill_keys=[(0, 0.0), (F(15.45), 0.0), (F(15.6), 2.6), (F(19.0), 2.6), (F(19.3), 0.0), (N, 0.0)])
E.flow_tube("eau_sortie", [(0, 0, 5.3), (0, 0, 6.85), (-5.0, 0, 6.85)], 0.56, tm_keys=tm, fill_keys=[(0, 0.0), (F(15.6), 0.0), (F(15.9), 8.5), (F(19.0), 8.5), (F(19.25), 0.0), (N, 0.0)])
for n in ("eau_tube", "eau_chambre", "eau_sortie"):
    for f, v in ((0, True), (CUT, False), (UNCUT + 14, True)): E.khide(bpy.data.objects[n], f, v)

# the hose lifts, the diffuser sprays a fine rain, then hangs back
JUP0, JUP1, JET0, JET1, JDN0, JDN1 = 15.3, 16.05, 16.0, 19.0, 19.15, 20.2
ev("jet", JET0, fin=JET1, note="l'eau sort du diffuseur en pluie fine")
dif = O["diffuseur"]; dif.rotation_mode = "QUATERNION"


def lift(t): return smooth((t - JUP0) / (JUP1 - JUP0)) * (1 - smooth((t - JDN0) / (JDN1 - JDN0)))


def endpose(x):
    a = Vector(HOSE0[-2]).lerp(Vector(HOSE1[-2]), x); b = Vector(HOSE0[-1]).lerp(Vector(HOSE1[-1]), x)
    return b, (b - a).normalized()


for f in range(N + 1):
    x = lift(f / FPS)
    if JET0 < f / FPS < JET1: x += 0.012 * math.sin(f * 0.9)
    b, d = endpose(x)
    k(cu.shape_keys, 'key_blocks["jet"].value', 0, f, x)
    kvec(dif, "location", f, (b - d * 0.6) * CM)
    q = Vector((-1, 0, 0)).rotation_difference(d)
    for i in range(4): k(dif, "rotation_quaternion", i, f, q[i])


def spray(name, half, length, seed, gain):
    """One sheet of the rain: a cone from the diffuser's mouth, stretched drops running outward, thinning as they go."""
    b, d = endpose(1.0); tip = b - d * 0.6 + d * 8.3
    u = d.cross(Vector((0, 0, 1))).normalized(); v = d.cross(u)
    ns, na = 24, 65; vs, S_, A_ = [], [], []
    for i in range(ns + 1):
        s_ = length * i / ns; r = 0.9 + math.tan(half) * s_
        for j in range(na):
            a = 2 * math.pi * j / (na - 1)
            vs.append(tip + d * s_ + (u * math.cos(a) + v * math.sin(a)) * r + Vector((0, 0, -0.5 * 0.011 * s_ * s_))); S_.append(s_); A_.append(j / (na - 1))
    fc = [(i * na + j, i * na + j + 1, (i + 1) * na + j + 1, (i + 1) * na + j) for i in range(ns) for j in range(na - 1)]
    m, nt, bs = M.new("pluie_" + name)
    o = mesh_obj("pluie_" + name, vs, fc, m)
    o.data.attributes.new("s", "FLOAT", "POINT").data.foreach_set("value", S_); o.data.attributes.new("a", "FLOAT", "POINT").data.foreach_set("value", A_)
    at = M.node(nt, "ShaderNodeAttribute", (-1800, 0)); at.attribute_name = "s"; aa = M.node(nt, "ShaderNodeAttribute", (-1800, -150)); aa.attribute_name = "a"
    s_, a_ = at.outputs["Fac"], aa.outputs["Fac"]
    front = val(nt, "front", [(0, 0.0), (F(JET0), 0.0), (F(JET0 + 0.3), length * 1.3), (N, length * 1.3)])
    tail = val(nt, "queue", [(0, 0.0), (F(JET1), 0.0), (F(JET1 + 0.3), length * 1.3), (N, length * 1.3)])
    run = val(nt, "course", [(0, 0.0), (N, 62.0 * D)])
    dr = dots(nt, M.math(nt, "MULTIPLY", a_, 46.0), M.math(nt, "MULTIPLY", M.math(nt, "SUBTRACT", s_, run), 1 / 1.7), seed, 0.10, 0.24, 0.35)
    fade = M.math(nt, "MULTIPLY", M.math(nt, "SUBTRACT", 1.0, M.math(nt, "MULTIPLY", s_, 1 / length), clamp=True), M.math(nt, "MULTIPLY", M.math(nt, "LESS_THAN", s_, front), M.math(nt, "GREATER_THAN", s_, tail)))
    al = M.math(nt, "MULTIPLY", fade, M.math(nt, "MULTIPLY_ADD", dr, 0.95, 0.09), clamp=True)
    bs.inputs["Base Color"].default_value = (0.6, 0.9, 0.78, 1); bs.inputs["Roughness"].default_value = 0.2
    bs.inputs["Emission Color"].default_value = (0.62, 1.0, 0.84, 1); bs.inputs["Emission Strength"].default_value = gain
    show_mix(nt, bs, al)
    for f, v_ in ((0, True), (F(JET0), False), (F(JET1 + 0.35), True)): E.khide(o, f, v_)


for i, (h_, g_) in enumerate(((3, 1.3), (7, 1.2), (11, 1.1), (15, 1.0), (19, 0.8))): spray(str(i), math.radians(h_), 30.0, 3.7 * i, g_)

# ───────── 4 · the light ─────────
E.studio((0, 0, 2.0), key=36.0, rim=46.0, under=2.0)
IN0, IN1, OUT0, OUT1 = 0.95, 1.6, 20.45, 21.15
E.place_window(IN0, IN1, OUT0, OUT1)
ev("lieu_s_efface", IN0, fin=IN1, note="la pièce passe en transparent, ses lumières s'éteignent")
ev("lieu_revient", OUT0, fin=OUT1)
for n, lo in (("cle", 0.42), ("contre", 0.30), ("douche", 0.3)):   # in the room, the studio steps back: the fire lights it
    L = bpy.data.objects[n].data; e = L.energy
    for f, v in ((0, e * lo), (F(IN0), e * lo), (F(IN1), e), (F(OUT0), e), (F(OUT1), e * lo)): k(L, "energy", 0, f, v)
_bg = next(n for n in E.sc.world.node_tree.nodes if n.type == "BACKGROUND" and n.outputs[0].is_linked and n.inputs["Color"].is_linked)
_p = _bg.inputs["Strength"].path_from_id() + ".default_value"
for f, v in ((0, 0.15), (F(IN0), 0.15), (F(IN1), 0.24), (F(OUT0), 0.24), (F(OUT1), 0.15)): k(E.sc.world.node_tree, _p, 0, f, v)

# ───────── 5 · the place: a living room, a waste-paper basket on fire (class A), an armchair ─────────
FL = -46.5                                                   # the floor
BX, BY = -27.0, 84.0                                         # the basket
WALL = 215.0


def fade_scan(name, asset, **kw): return E.place_fade(M.scan(name, A.polyhaven_tex(asset), box=True, **kw))


def boxo(name, mat, size, loc, rz=0.0, bevel=0.0):
    bpy.ops.mesh.primitive_cube_add(size=1, location=Vector(loc) * CM, rotation=(0, 0, rz)); o = bpy.context.object
    o.scale = Vector(size) * CM; bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    if bevel:
        b = o.modifiers.new("b", "BEVEL"); b.width = bevel * CM; b.segments = 6; b.limit_method = "NONE"
    return E.place(o, mat, name, smooth=bool(bevel))


floor = fade_scan("P_parquet", "wood_floor", scale=1.5, tint=(0.62, 0.5, 0.42), rough_mul=0.75, normal=0.6)
wallm = fade_scan("P_mur", "painted_plaster_wall", scale=1.2, tint=(0.27, 0.32, 0.34), normal=0.5)
blancm = E.place_mat("P_plinthe", (0.5, 0.45, 0.39), 0.45, noise=0.04)
boxo("sol", floor, (700, 520, 2), (0, 60, FL - 1.0))
boxo("mur", wallm, (700, 6, 300), (0, WALL + 3, FL + 150))
boxo("plinthe", blancm, (700, 2, 12), (0, WALL - 1, FL + 6), bevel=0.4)
tissu = E.place_mat("P_tissu", (0.022, 0.12, 0.15), 0.85, noise=0.05)
AX, AY, AR = -52.0, 150.0, math.radians(20)                  # the armchair, just behind the basket: the next thing to burn


def arm(dx, dy): return (AX + dx * math.cos(AR) - dy * math.sin(AR), AY + dx * math.sin(AR) + dy * math.cos(AR))


for n, sz, dx, dy, z in (("assise", (58, 60, 24), 0, 0, 28), ("coussin", (54, 56, 13), 0, -3, 45), ("dossier", (76, 20, 78), 0, 30, 52), ("bras_g", (15, 70, 52), -36, 2, 34), ("bras_d", (15, 70, 52), 36, 2, 34)):
    boxo("fauteuil_" + n, tissu, sz, (*arm(dx, dy), FL + z), AR, bevel=5.5)
bois = E.place_mat("P_bois", (0.09, 0.045, 0.02), 0.4)
for dx in (-30, 30): E.cyl(f"pied{dx}", bois, 2.2, 14, (*arm(dx, -22), FL + 7))
# a framed picture on the wall
boxo("cadre", bois, (62, 3, 46), (38, WALL - 1.5, FL + 118), bevel=0.8)
boxo("image", E.place_mat("P_image", (0.36, 0.33, 0.28), 0.7), (52, 1, 36), (38, WALL - 3.4, FL + 118))
# the basket: wire, three rims; the papers; the flames
metalb = E.place_mat("P_corbeille", (0.05, 0.05, 0.055), 0.4, metal=0.6)
for i in range(28):
    a = 2 * math.pi * i / 28
    p0 = Vector((BX + 11.5 * math.cos(a), BY + 11.5 * math.sin(a), FL + 1)); p1 = Vector((BX + 15.5 * math.cos(a), BY + 15.5 * math.sin(a), FL + 32))
    E.cyl(f"fil{i}", metalb, 0.35, (p1 - p0).length, (p0 + p1) / 2, rot=Vector((0, 0, 1)).rotation_difference((p1 - p0).normalized()).to_euler(), verts=10)
for r, z, w in ((15.7, 32, 0.9), (13.6, 17, 0.4), (11.7, 1.2, 0.8)):
    bpy.ops.mesh.primitive_torus_add(major_radius=r * CM, minor_radius=w * CM, location=Vector((BX, BY, FL + z)) * CM, major_segments=64)
    E.place(bpy.context.object, metalb, f"cercle{z}")
papier = E.place_mat("P_papier", (0.62, 0.58, 0.50), 0.8)
rnd = random.Random(5)
for i in range(15):
    if i < 12:
        a = rnd.uniform(0, 6.28); r = rnd.uniform(0, 8.5); loc = (BX + r * math.cos(a), BY + r * math.sin(a), FL + rnd.uniform(8, 33))
    else: loc = [(BX + 26, BY - 22, FL + 5), (BX - 8, BY - 34, FL + 5), (BX + 46, BY + 12, FL + 5)][i - 12]
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=4, radius=5.6 * CM, location=Vector(loc) * CM); o = bpy.context.object
    for v in o.data.vertices: v.co *= 0.82 + 0.75 * abs(mnoise.noise(v.co * 32 + Vector((i * 7.1, 0, 0)))) - 0.25 * abs(mnoise.noise(v.co * 85 + Vector((0, i * 3.3, 0))))
    E.place(o, papier, f"boule{i}", smooth=False)


# the flames: cards facing the camera, a tongue eaten by a rising noise; its time runs through the loop's seam
def flame(name, x, y, z, w, h, seed, gain):
    m, nt, bs = M.new("feu_" + name)
    tc = M.node(nt, "ShaderNodeTexCoord", (-2000, 0)); P = M.node(nt, "ShaderNodeSeparateXYZ", (-1800, 0)); nt.links.new(tc.outputs["UV"], P.inputs[0])
    u = M.math(nt, "MULTIPLY_ADD", P.outputs["X"], 2.0, -1.0); v = P.outputs["Y"]
    tt = val(nt, "temps", [(0, 0.0), (F(3.0), 3.0), (F(3.0) + 1, F(3.0) / FPS + 1 / FPS - D), (N, 0.0)])

    def nz(sx, sy, sp, det, sd):
        c = M.node(nt, "ShaderNodeCombineXYZ", (-1500, -400))
        nt.links.new(M.math(nt, "MULTIPLY", u, sx), c.inputs[0])
        nt.links.new(M.math(nt, "SUBTRACT", M.math(nt, "MULTIPLY", v, sy), M.math(nt, "MULTIPLY", tt, sp)), c.inputs[1]); c.inputs[2].default_value = sd
        n = M.node(nt, "ShaderNodeTexNoise", (-1300, -400), Scale=1.0, Detail=det, Roughness=0.55); nt.links.new(c.outputs[0], n.inputs["Vector"])
        return n.outputs["Fac"]

    n1 = nz(1.1, 1.7, 2.1, 1.0, seed); n2 = nz(2.6, 2.7, 3.6, 3.0, seed + 9)
    # the axis sways more and more upward; the width closes to a tip
    ux = M.math(nt, "ADD", u, M.math(nt, "MULTIPLY", M.math(nt, "SUBTRACT", n1, 0.5), M.math(nt, "MULTIPLY_ADD", v, 2.6, 0.1)))
    prof = M.math(nt, "MULTIPLY", M.math(nt, "POWER", M.math(nt, "SUBTRACT", 1.0, v, clamp=True), 0.75), M.math(nt, "MULTIPLY_ADD", M.math(nt, "MINIMUM", M.math(nt, "MULTIPLY", v, 4.0), 1.0), 0.32, 0.42))
    core = M.math(nt, "SUBTRACT", 1.0, M.math(nt, "DIVIDE", M.math(nt, "ABSOLUTE", ux), M.math(nt, "ADD", prof, 0.001)))
    core = M.math(nt, "SUBTRACT", core, M.math(nt, "MULTIPLY", n2, M.math(nt, "MULTIPLY_ADD", v, 1.25, 0.12)))
    body_ = M.math(nt, "MULTIPLY", core, 3.4, clamp=True)          # the outline, sharp; inside, the heat keeps its gradient
    core = M.math(nt, "MULTIPLY", core, 1.45, clamp=True)
    core = M.math(nt, "MULTIPLY", core, M.math(nt, "MULTIPLY", v, 7.0, clamp=True))
    cr = M.node(nt, "ShaderNodeValToRGB", (-200, 0)); el = cr.color_ramp.elements
    el[0].position = 0.0; el[0].color = (0.75, 0.05, 0.0, 1); el[1].position = 1.0; el[1].color = (1.0, 0.74, 0.16, 1)
    e2 = el.new(0.40); e2.color = (1.0, 0.20, 0.004, 1); e3 = el.new(0.72); e3.color = (1.0, 0.46, 0.02, 1)
    nt.links.new(core, cr.inputs[0])
    vis = val(nt, "vis", [(0, 1.0), (F(IN0), 1.0), (F(IN1) - 2, 0.0), (F(OUT0), 0.0), (F(OUT1), 1.0), (N, 1.0)])
    al = M.math(nt, "MULTIPLY", M.math(nt, "MULTIPLY", M.math(nt, "MULTIPLY", body_, 1.15, clamp=True), M.math(nt, "MULTIPLY", v, 7.0, clamp=True)), vis)
    em = M.node(nt, "ShaderNodeEmission", (500, 0)); nt.links.new(cr.outputs[0], em.inputs["Color"])
    nt.links.new(M.math(nt, "MULTIPLY_ADD", M.math(nt, "POWER", core, 1.6), gain * 3.6, gain * 0.8), em.inputs["Strength"])
    show_mix(nt, em, al)
    me = bpy.data.meshes.new(name); me.from_pydata([(-w / 2, 0, 0), (w / 2, 0, 0), (w / 2, 0, h), (-w / 2, 0, h)], [], [(0, 1, 2, 3)])
    uv = me.uv_layers.new(name="UVMap")
    for i, c in enumerate(((0, 0), (1, 0), (1, 1), (0, 1))): uv.data[i].uv = c
    o = bpy.data.objects.new("feu_" + name, me); E.sc.collection.objects.link(o); o.scale = (CM,) * 3; o.location = Vector((x, y, z)) * CM
    me.materials.append(m); o.rotation_euler = (0, 0, math.atan2(-6 - x, y + 45)); o.visible_shadow = False; o.visible_diffuse = False
    E.PLACE.append(o)


for i, (dx, dy, w, h, gn) in enumerate(((0, 4, 44, 68, 1.5), (-9, 0, 34, 50, 1.3), (10, -2, 34, 56, 1.3), (2, -7, 30, 36, 1.7), (-3, 8, 48, 52, 0.9))):
    flame(f"l{i}", BX + dx, BY + dy, FL + 24, w, h * 1.15, 4.3 * i + 1.7, gn)
for i, (x_, y_, z_, w, h, gn) in enumerate(((-60, 128, 34, 50, 95, 1.2), (-38, 124, 30, 44, 78, 1.4), (-50, 120, 40, 40, 62, 1.7), (-74, 132, 46, 46, 104, 1.1), (-30, 150, 58, 40, 100, 1.1),
                                            (-54, 168, 84, 62, 96, 1.0), (-82, 122, 20, 34, 60, 1.4), (-20, 118, 24, 30, 56, 1.3))):
    flame(f"f{i}", x_, y_, FL + z_, w, h, 3.1 * i + 20.3, gn)
E.place_done()


def fire_light(name, loc, e, size):
    L = E.place_light(name, "POINT", Vector(loc) * CM, None, e, (1.0, 0.40, 0.11), size)
    for f in list(range(0, F(IN1) + 1)) + list(range(F(OUT0), N + 1)):   # it flickers, and the flicker closes on the loop
        t = f / FPS if f < N / 2 else (f - N) / FPS
        w = 1 - smooth((t - IN0) / (IN1 - IN0)) if t >= 0 else smooth((t + D - OUT0) / (OUT1 - OUT0))
        k(L.data, "energy", 0, f, e * w * (1 + 0.16 * math.sin(t * 17.0) + 0.10 * math.sin(t * 31.0 + 1.0)))


fire_light("feu", (BX, BY - 12, FL + 62), 26.0, 0.10)
fire_light("feu_rasant", (-34.0, 22.0, 4.0), 8.0, 0.07)       # the same fire, brought near: it rakes the tank and the head
fire_light("feu_fauteuil", (-48.0, 112.0, FL + 80), 60.0, 0.16)
E.place_light("jour", "AREA", (1.7, 0.2, 0.9), Vector((-0.2, 1.4, 0.0)), 30.0, (0.93, 0.96, 1.0), 1.1)   # a window, on the right: full day

# a mark where the pin sits: the balloon ① stays on the holes when the pin has gone
_me = bpy.data.meshes.new("trou"); _me.from_pydata([Vector(GP) + Vector(v) * 0.2 for v in ((-1, -8, -1), (1, -8, 1), (1, -8, -1))], [], [(0, 1, 2)])
O["trou"] = bpy.data.objects.new("trou", _me); E.sc.collection.objects.link(O["trou"]); O["trou"].scale = (CM,) * 3; O["trou"].hide_render = True

# ───────── 6 · the camera ─────────
CANDS = {   # the first image: (centre, direction, frame height at the subject, subject on screen, lens mm) — a board of four (E05_CAND)
    "A": ((0.0, 0, -4.0), (0.24, -0.96, 0.10), 66, (700, 800), 22),          # wide: the armchair in flames, the whole object
    "B": ((1.0, 0, 5.0), (0.20, -0.97, -0.10), 34, (640, 720), 20),          # low and close on the head, the fire above it
    "C": ((1.5, 0, 6.0), (0.30, -0.95, 0.06), 30, (620, 640), 24),           # the pin, big, the fire behind it
    "D": ((0.0, 0, 0.0), (0.16, -0.97, 0.12), 50, (690, 840), 28),
}
C0 = CANDS[os.environ.get("E05_CAND", "A")]; LP = C0[4]
LENS_K = [(0.0, LP), (1.0, 36.0), (1.8, 50.0), (20.3, 50.0), (21.0, 36.0), (22.0, LP)]


def lens_at(t):
    for (ta, la), (tb, lb) in zip(LENS_K, LENS_K[1:]):
        if ta <= t <= tb: return la + (lb - la) * smooth((t - ta) / (tb - ta))
    return 50.0


def pose(t, c, d, hh, sp):
    L = lens_at(t); s = 50.0 / L
    return (t, c, d, hh * L / 50.0, (540 + (sp[0] - 540) * s, 960 + (sp[1] - 960) * s))


E.camera([
    pose(0.0, *C0[:4]),
    pose(1.0, (0.6, 0, 2.6), (0.17, -0.98, 0.05), 43, (670, 800)),
    pose(1.9, (1.6, 0, 7.4), (-0.38, -0.91, 0.08), 33, (500, 740)),       # close: the pin goes, the cap and the gauge unscrew
    pose(2.8, (0.8, 0, 10.4), (-0.44, -0.88, 0.13), 39, (480, 735)),      # the heart rises: spring, valve, seat, cap
    pose(3.7, (2.6, 0, 10.6), (-0.36, -0.92, 0.16), 51, (540, 740)),      # the whole stack
    pose(4.6, (2.4, 0, 9.5), (-0.26, -0.95, 0.18), 47, (510, 725)),
    pose(5.6, (2.0, 0, 6.8), (-0.24, -0.95, 0.20), 28, (480, 690)),       # back together, the front goes
    pose(6.6, (2.8, 0, 7.6), (-0.36, -0.91, 0.20), 26.5, (470, 660)),       # ① the pin
    pose(8.9, (2.6, 0, 7.6), (-0.30, -0.93, 0.20), 26.5, (470, 660)),
    pose(9.9, (0.0, 0, -3.5), (-0.20, -0.96, 0.17), 33, (470, 780)),      # ② the gauge, the gas, the level it pushes
    pose(11.3, (0.0, 0, -3.0), (-0.14, -0.97, 0.17), 31, (470, 780)),
    pose(12.25, (2.2, 0, 7.0), (-0.24, -0.95, 0.17), 26, (460, 670)),      # ③ the lever, the way opens
    pose(12.9, (2.0, 0, 6.8), (-0.24, -0.95, 0.17), 26, (460, 650)),
    pose(13.7, (1.7, 0, 6.0), (-0.24, -0.95, 0.18), 26, (460, 650)),
    pose(14.65, (0.0, 0, -36.0), (-0.20, -0.95, 0.22), 30, (470, 700)),    # ④ the foot of the tube
    pose(15.1, (0.0, 0, -32.0), (-0.20, -0.95, 0.21), 30, (470, 740)),
    pose(15.95, (-2.0, 0, 0.0), (-0.22, -0.95, 0.16), 38, (480, 800)),     # up with the water
    pose(16.8, (-6.5, 0, -2.5), (-0.24, -0.95, 0.15), 59, (520, 790)),     # the rain, the level, the needle: the answer
    pose(19.0, (-6.5, 0, -2.5), (-0.14, -0.97, 0.14), 57, (520, 790)),
    pose(20.2, (0.4, 0, 3.5), (-0.20, -0.97, 0.06), 38, (540, 810)),
    pose(21.0, (0.4, 0, 2.0), (0.10, -0.98, 0.03), 44, (660, 810)),
    pose(22.0, *C0[:4]),                                                  # = image 0
], drift=(4.0, 1.0))
for f in range(N + 1):
    t = f / FPS
    k(E.cam.data, "lens", 0, f, lens_at(t), "LINEAR")
    w = max(1 - smooth(t / 1.7), smooth((t - 20.3) / 1.7))
    if w > 0: k(E.cam.data, "dof.aperture_fstop", 0, f, 9.0 + 5.0 * w, "LINEAR")

E.finish(
    anchors={"goupille": ["goupille"], "trou": ["trou"], "cadran": ["cadran"], "poignee": ["poignee"], "levier": ["levier"], "crepine": ["crepine"], "soupape": ["soupape"]},
    motion={},
)
