# ÉCLATÉ E07 — La machine à capsules (docs/recette-eclate.md ; docs/chaine-eclate.md).
# Les pièces viennent de Sculta (../sculta/*.sculta → *.glb, en cm) ; l'opercule est construit ici : il gonfle, se plaque
# sur les reliefs, puis se déchire carreau par carreau. Moteur commun : kit/blender/sdb/eclate.py.
#   blender -b -P eclate.py -- <kit/blender> <dossier> <sortie> <all|anchors|events|f1,f2,…> <échantillons> [draft]
# Axes : X = le sens de l'eau (pompe à gauche, tasse à droite), Z = le haut, −Y = vers la caméra. 1 unité = 1 cm.
# Le film : une capsule tombe dans la fente, un matin · le capot s'efface, tout s'écarte · la coupe · ① le levier se ferme,
# les lames percent le fond · ② le piston pousse l'eau, elle chauffe, elle remplit la capsule · ③ l'alu gonfle, se plaque
# sur les reliefs, se déchire, le café descend dans la tasse · la capsule ressort, trouée en grille · la cuisine revient.
import bpy, bmesh, sys, math, os, random
from mathutils import Vector, Matrix

sys.path.insert(0, sys.argv[sys.argv.index("--") + 1])
from sdb import materials as M, lights as Lt
from sdb import eclate as ENG
from sdb.eclate import Eclate, CM, ease_io, ease_out, smooth

# the matters the engine does not have (a name in « laiton… » is hatched in the cut, like a body)
B = ENG.BASE
B["laiton_cage"] = dict(color=(0.15, 0.152, 0.16), rough=0.34, metal=1.0, noise=0.04)
B["laiton_plaque"] = dict(color=(0.80, 0.80, 0.79), rough=0.30, metal=1.0, noise=0.04)
B["laiton_chauffe"] = dict(color=(0.62, 0.62, 0.63), rough=0.38, metal=1.0, noise=0.05)
B["laiton_bec"] = dict(color=(0.085, 0.085, 0.09), rough=0.36, metal=1.0, noise=0.04)
B["capsule"] = dict(color=(0.030, 0.50, 0.29), rough=0.27, metal=1.0)
B["cafe"] = dict(color=(0.034, 0.015, 0.007), rough=0.92)
B["cuivre"] = dict(color=(0.80, 0.36, 0.17), rough=0.30, metal=1.0)
B["sombre"] = dict(color=(0.045, 0.045, 0.05), rough=0.42, metal=0.6)
B["levier"] = dict(color=(0.74, 0.74, 0.74), rough=0.26, metal=1.0)
B["lame"] = dict(color=(0.93, 0.93, 0.94), rough=0.16, metal=1.0)

E = Eclate(sys.argv)
O, T, F, FPS, N, D, k, kvec, ev = E.O, E.T, E.F, E.FPS, E.N, E.D, E.k, E.kvec, E.ev
CUTF, UNCUTF = F(T["cut"]), F(T["uncut"])
P3 = ("", "dos_", "av_")
PIV = Vector((-1.4, 0, 0))                                      # the capsule's own centre: it falls and turns about it

# ───────── the instants of the gestures (s) ─────────
T_FALL = 0.50                                                   # the capsule is home
T_L0, T_L1 = 6.45, 7.25                                         # the lever closes
T_P0, T_P1 = 8.35, 16.95                                        # the piston runs
T_A1, T_H1, T_C1, T_CH1, T_CAF1 = 9.7, 11.35, 11.6, 12.0, 13.2  # the water: pump, heater, cage, behind the dome, through the coffee
T_G0, T_G1, T_G2 = 13.25, 14.05, 14.80                          # the foil: swells, meets the reliefs, wraps them
T_T0, T_T1 = 14.95, 15.50                                       # it tears, from the centre outward
T_TASSE = 16.40                                                 # the coffee reaches the cup
T_O0, T_O1 = 17.92, 18.28                                        # the lever opens again
T_S0, T_S1 = 18.10, 18.80                                       # the capsule comes out, its foil toward us
T_X0, T_X1 = 20.15, 20.55                                       # it leaves by the top
T_N0 = 20.75                                                    # the next one comes down: the loop

# ───────── the organs: who is named when ─────────
E.organs({"capsule": "capsule cafe", "lames": "lames", "levier": "levier poignee bielle", "pompe": "pompe bobine piston ressort_pompe",
          "chauffe": "chauffe", "plaque": "plaque", "corps": "cage bec socle bras capot"})
OV = {p + a: m for p in P3 for a, m in (("cage", "laiton_cage"), ("plaque", "laiton_plaque"), ("chauffe", "laiton_chauffe"), ("bec", "laiton_bec"))}
OV["socle"] = "laiton_cage"; OV["bras"] = "sombre"; OV["capot"] = "sombre"; OV["lames"] = "lame"
E.materials(
    windows=[(T["lames"][0], T["lames"][1], {"lames", "capsule", "levier"}), (T["pompe"][0], T["pompe"][1], {"pompe"}),
             (T["chauffe"][0], T["chauffe"][1], {"chauffe"}), (T["plaque"][0], T["plaque"][1], {"plaque", "capsule"}),
             (T["sortie"][0], T["sortie"][1], {"capsule"})],
    hatch={"dos_cage": 1, "dos_plaque": -1, "dos_bec": 1, "dos_chauffe": 1},
    override=OV, gains=(0.45, 0.85),
)


def recolor(nt, old, new, eps=0.004):
    for nd in nt.nodes:
        for i in nd.inputs:
            if i.type == "RGBA" and all(abs(a - b) < eps for a, b in zip(i.default_value[:3], old)): i.default_value = (*new, 1)


SECT = (0.36, 0.25, 0.11)
for n, c in (("cage", (0.085, 0.085, 0.09)), ("plaque", (0.46, 0.45, 0.42)), ("chauffe", (0.36, 0.35, 0.33)), ("bec", (0.055, 0.055, 0.06))):
    for sl in O["dos_" + n].material_slots:
        recolor(sl.material.node_tree, SECT, c); recolor(sl.material.node_tree, tuple(x * 0.42 for x in SECT), tuple(x * 0.5 for x in c))
for o in O.values():                                            # the engine's smudges are made for brass: here they read as dirt
    for sl in o.material_slots:
        for nd in sl.material.node_tree.nodes:
            if nd.type == "MATH" and nd.operation == "MULTIPLY_ADD" and abs(nd.inputs[1].default_value - 0.16) < 1e-4:
                nd.inputs[1].default_value = 0.05; nd.inputs[2].default_value = -0.025

# the blades (named by the voice, agrandies): a light rim on their edges, so they read at 270 px at the back of the cage
for sl in O["lames"].material_slots:
    nt = sl.material.node_tree
    for bs_ in [q for q in nt.nodes if q.type == "BSDF_PRINCIPLED"]:
        lw = M.node(nt, "ShaderNodeLayerWeight", (-600, 600)); lw.inputs[0].default_value = 0.35
        bs_.inputs["Emission Color"].default_value = (0.93, 0.97, 1.0, 1)
        nt.links.new(M.math(nt, "MULTIPLY_ADD", M.math(nt, "POWER", lw.outputs["Facing"], 2.5), 2.4, 0.22), bs_.inputs["Emission Strength"])

# ───────── the plate and the spout turn to glass while the foil tears: a clear body, a thin outline ─────────
GHOST = ((0, 0.0), (14.15, 0.0), (14.72, 1.0), (15.95, 1.0), (16.35, 0.0), (D, 0.0))
for n in ("plaque", "bec"):
    for sl in O["dos_" + n].material_slots:
        nt = sl.material.node_tree; on = next(q for q in nt.nodes if q.type == "OUTPUT_MATERIAL"); sh = on.inputs[0].links[0].from_socket
        lw = M.node(nt, "ShaderNodeLayerWeight", (900, 500)); lw.inputs[0].default_value = 0.30
        gv = M.node(nt, "ShaderNodeValue", (900, 700)); g_ = M.node(nt, "ShaderNodeNewGeometry", (600, 700)); x_ = M.node(nt, "ShaderNodeSeparateXYZ", (750, 700)); nt.links.new(g_.outputs["Position"], x_.inputs[0])
        r_ = M.math(nt, "ADD", M.math(nt, "POWER", x_.outputs["Y"], 2.0), M.math(nt, "POWER", x_.outputs["Z"], 2.0))
        tooth = M.math(nt, "MULTIPLY", M.math(nt, "LESS_THAN", x_.outputs["X"], 0.0066), M.math(nt, "LESS_THAN", r_, 0.0150 ** 2))      # the reliefs keep a body
        fw, f0 = (0.24, 0.012) if n == "plaque" else (0.05, 0.0)                                  # the spout's big ring veiled the tear: near gone
        al = M.math(nt, "ADD", M.math(nt, "MULTIPLY_ADD", M.math(nt, "POWER", lw.outputs["Facing"], 3.0), fw, f0), M.math(nt, "MULTIPLY", tooth, 0.06 if n == "plaque" else 0.0))
        fa = M.math(nt, "ADD", M.math(nt, "MULTIPLY", al, gv.outputs[0]), M.math(nt, "SUBTRACT", 1.0, gv.outputs[0]), clamp=True)
        tr = M.node(nt, "ShaderNodeBsdfTransparent", (900, 300)); mx = M.node(nt, "ShaderNodeMixShader", (1150, 200))
        nt.links.new(fa, mx.inputs[0]); nt.links.new(tr.outputs[0], mx.inputs[1]); nt.links.new(sh, mx.inputs[2]); nt.links.new(mx.outputs[0], on.inputs[0])
        for t, v in GHOST: k(nt, gv.outputs[0].path_from_id() + ".default_value", 0, F(t), v)

# the spout has no part in the open line: it fades with the kitchen and comes back as it closes
for sl in O["bec"].material_slots:
    nt = sl.material.node_tree; on = next(q for q in nt.nodes if q.type == "OUTPUT_MATERIAL"); sh = on.inputs[0].links[0].from_socket
    tr = M.node(nt, "ShaderNodeBsdfTransparent", (900, 300)); mx = M.node(nt, "ShaderNodeMixShader", (1150, 200))
    nt.links.new(tr.outputs[0], mx.inputs[2]); nt.links.new(sh, mx.inputs[1]); nt.links.new(mx.outputs[0], on.inputs[0])
    for t, v in ((0, 0.0), (1.0, 0.0), (1.5, 1.0), (4.55, 1.0), (5.1, 0.0), (D, 0.0)): k(nt, mx.inputs[0].path_from_id() + ".default_value", 0, F(t), v)
E.khide(O["bec"], 0, False); E.khide(O["bec"], F(1.5), True); E.khide(O["bec"], F(4.55), False)

# ───────── the coffee: a grain, and the hot water that crosses it (a front along X), glowing with the pressure ─────────
FRONT = [(0, -3.2), (F(T_CH1), -3.2), (F(T_CAF1), 0.4), (F(17.7), 0.4), (F(17.8), -3.2), (N, -3.2)]


def glow_at(t):
    if t < T_CH1: return 0.0
    if t < T_T0:
        u = smooth((t - T_CH1) / (T_T0 - T_CH1)); return 0.05 + 0.50 * u + 0.06 * u * math.sin(2 * math.pi * 3 * t)
    return 0.55 - 0.47 * smooth((t - T_T0) / 0.7)


GLOW = [(f, glow_at(f / FPS)) for f in range(CUTF, UNCUTF + 20)]
for n in ("cafe", "dos_cafe", "av_cafe"):
    for sl in O[n].material_slots:
        nt = sl.material.node_tree; c0 = B["cafe"]["color"]
        geo = M.node(nt, "ShaderNodeNewGeometry", (-2200, 0)); nz = M.node(nt, "ShaderNodeTexNoise", (-2000, 0), Scale=2300.0, Detail=2.0)
        nt.links.new(geo.outputs["Position"], nz.inputs["Vector"])
        fac = M.math(nt, "MULTIPLY", M.math(nt, "SUBTRACT", nz.outputs["Fac"], 0.42), 5.0, clamp=True)
        gr = M.mix(nt, (0.016, 0.009, 0.005, 1), (0.090, 0.054, 0.032, 1), fac)
        for nd in list(nt.nodes):
            for i in nd.inputs:
                if i.type == "RGBA" and not i.is_linked and any(all(abs(a - b * g) < 0.0008 for a, b in zip(i.default_value[:3], c0)) for g in (1.0, 0.85)): nt.links.new(gr, i)
        if n != "dos_cafe": continue
        xyz = M.node(nt, "ShaderNodeSeparateXYZ", (-2000, -400)); nt.links.new(geo.outputs["Position"], xyz.inputs[0])
        big = M.node(nt, "ShaderNodeTexNoise", (-2000, -600), Scale=230.0, Detail=2.0); nt.links.new(geo.outputs["Position"], big.inputs["Vector"])
        fr = M.node(nt, "ShaderNodeValue", (-2000, -800)); gl = M.node(nt, "ShaderNodeValue", (-2000, -900))
        edge = M.math(nt, "ADD", xyz.outputs["X"], M.math(nt, "MULTIPLY_ADD", big.outputs["Fac"], 0.008, -0.004))
        wet = M.math(nt, "MULTIPLY", M.math(nt, "SUBTRACT", fr.outputs[0], edge), 500.0, clamp=True)
        em = M.math(nt, "MULTIPLY", M.math(nt, "MULTIPLY", wet, gl.outputs[0]), M.math(nt, "MULTIPLY_ADD", fac, 0.55, 0.45))
        for nd in list(nt.nodes):
            if nd.type == "BSDF_PRINCIPLED" and abs(nd.inputs["Base Color"].default_value[0] - ENG.BRONZE[0]) > 1e-4:
                nd.inputs["Emission Color"].default_value = (0.62, 0.30, 0.10, 1); nt.links.new(em, nd.inputs["Emission Strength"])
        for f, v in FRONT: k(nt, fr.outputs[0].path_from_id() + ".default_value", 0, f, v * CM, "LINEAR")
        for f, v in GLOW: k(nt, gl.outputs[0].path_from_id() + ".default_value", 0, f, v * 0.30, "LINEAR")

# ───────── the FOIL: one mesh, cell by cell round the reliefs; flat → swollen → wrapped on the tips → torn ─────────
PIT, HT, RO, RF = 0.5, 0.172, 1.82, 1.46
HS = [0.0, 0.035, 0.07, 0.10, 0.135, HT, 0.21, PIT / 2]
US = [-1 + i / 4 for i in range(9)]
SEC = [((1, 0), (0, 1)), ((0, 1), (-1, 0)), ((-1, 0), (0, -1)), ((0, -1), (1, 0))]


def dome(r): return max(0.0, 1 - (r / RF) ** 2)


def foil(name, half, torn):
    rnd = random.Random(7)
    vs, key, faces, info = [], {}, [], []
    for i in range(-4, 5):
        for j in range(-4, 5):
            cy, cz = i * PIT, j * PIT
            if math.hypot(cy, cz) > RO + 0.36: continue
            tooth = i * i + j * j <= 5; rc = math.hypot(cy, cz)
            for s, (e1, e2) in enumerate(SEC):
                jit = rnd.uniform(-0.05, 0.22); grid = []
                for h in HS:
                    row = []
                    for u in US:
                        y, z = cy + h * (e1[0] + u * e2[0]), cz + h * (e1[1] + u * e2[1])
                        petal = torn and tooth and h < HT - 1e-6
                        kk = (round(y, 4), round(z, 4)) + ((i, j, s) if petal else ())
                        if kk not in key:
                            r = math.hypot(y, z)
                            if r > RO: y, z = y * RO / r, z * RO / r
                            key[kk] = len(vs); vs.append((y, z)); info.append((tooth, cy, cz, h, e1, rc, petal, jit))
                        row.append(key[kk])
                    grid.append(row)
                for a, b in zip(grid, grid[1:]):
                    for q in range(8):
                        f_ = []
                        for v in (a[q], b[q], b[q + 1], a[q + 1]):
                            if v not in f_: f_.append(v)
                        P = [vs[v] for v in f_]
                        if half and min(p[0] for p in P) < -1e-6: continue
                        ar = abs(sum(P[w][0] * P[(w + 1) % len(P)][1] - P[(w + 1) % len(P)][0] * P[w][1] for w in range(len(P))))
                        if len(f_) >= 3 and ar > 1e-7: faces.append(f_)
    me = bpy.data.meshes.new(name); X0 = 0.012 - PIV.x
    me.from_pydata([(X0, y, z) for y, z in vs], [], faces)
    for p in me.polygons: p.use_smooth = True
    o = bpy.data.objects.new(name, me); E.sc.collection.objects.link(o); o.scale = (CM,) * 3; o.location = PIV * CM
    o.shape_key_add(name="Basis")

    def wrapped(y, z, tooth, h):
        b = 0.50 * dome(math.hypot(y, z)) ** 0.55
        return min(b, 0.215 + 0.27 * smooth((h - 0.04) / 0.21)) if tooth else min(b, 0.52)
    ks = [o.shape_key_add(name=nm) for nm in ("gonfle", "plaque", "d0", "d1", "d2")]
    RG = (0.0, 0.6, 1.12)
    for vi, ((y, z), (tooth, cy, cz, h, e1, rc, petal, jit)) in enumerate(zip(vs, info)):
        r = math.hypot(y, z)
        ks[0].data[vi].co.x = X0 + 0.205 * dome(r) ** 0.8
        w = wrapped(y, z, tooth, h); ks[1].data[vi].co.x = X0 + w
        if not torn: continue
        full = 0.60 * dome(r) ** 0.42
        if petal:                                               # hinged on the hole's edge, laid back along the relief's flank
            g = min(range(3), key=lambda q: abs(rc - RG[q]))
            t = HT - h; ed = 0.60 * dome(math.hypot(cy + e1[0] * HT, cz + e1[1] * HT)) ** 0.42; fi = 0.20 + jit
            nx = ed - t * math.cos(fi); nh = HT - t * math.sin(fi); lat = 0.55 + 0.45 * h / HT
            ny = cy + e1[0] * nh + (y - cy - e1[0] * h) * lat; nz = cz + e1[1] * nh + (z - cz - e1[1] * h) * lat
            ks[2 + g].data[vi].co = (X0 + nx - w, ny, nz)       # keys add up: this one is written over the wrapped one
        else:
            ws = [max(0.0, 1 - abs(r - q) / 0.56) for q in RG]; sm = sum(ws) or 1
            for q in range(3): ks[2 + q].data[vi].co.x = X0 + (full - w) * ws[q] / sm
    sd = o.modifiers.new("e", "SOLIDIFY"); sd.thickness = 0.030; sd.offset = 0
    sk = me.shape_keys

    def kv(nm, keys):
        for f, v in keys: k(sk, f'key_blocks["{nm}"].value', 0, f, v, "LINEAR")
    fr_ = range(F(T_G0) - 1, F(17.4))
    beat = lambda t: 0.05 * math.sin(2 * math.pi * 3 * t)       # it swells at the piston's rhythm
    kv("gonfle", [(0, 0.0)] + [(f, smooth((f / FPS - T_G0) / (T_G1 - T_G0)) * (1 + beat(f / FPS)) * (1 - smooth((f / FPS - T_G1) / (T_G2 - T_G1)))) for f in fr_])
    kv("plaque", [(0, 0.0)] + [(f, smooth((f / FPS - T_G1) / (T_G2 - T_G1))) for f in fr_])
    if torn:
        for q in range(3):
            t0 = T_T0 + q * 0.20
            kv(f"d{q}", [(0, 0.0), (F(t0) - 1, 0.0)] + [(F(t0) + i, ease_out(i / 5)) for i in range(6)])
    else:                                                       # flat again for the next capsule
        for nm in ("gonfle", "plaque"): kv(nm, [(F(17.5), 0.0), (N, 0.0)])
    return o


mfo, nt, bs = M.new("opercule")
bs.inputs["Base Color"].default_value = (0.55, 0.55, 0.54, 1); bs.inputs["Metallic"].default_value = 1.0; bs.inputs["Roughness"].default_value = 0.33
geo = M.node(nt, "ShaderNodeTexCoord", (-900, 0)); nz = M.node(nt, "ShaderNodeTexNoise", (-700, 0), Scale=2.6, Detail=5.0, Roughness=0.6)
nt.links.new(geo.outputs["Object"], nz.inputs["Vector"])
bp = M.node(nt, "ShaderNodeBump", (-400, -200)); bp.inputs["Strength"].default_value = 0.16; bp.inputs["Distance"].default_value = 0.0006
nt.links.new(nz.outputs["Fac"], bp.inputs["Height"]); nt.links.new(bp.outputs[0], bs.inputs["Normal"])
bs.inputs["Emission Color"].default_value = (0.95, 0.96, 0.92, 1); bs.inputs["Emission Strength"].default_value = 0.04
for t, v in ((0, 0.04), (11.95, 0.04), (12.3, 1.3), (13.1, 1.3), (13.6, 0.12), (17.0, 0.12), (17.5, 0.04)):      # « 30 microns » : its edge lights up
    k(nt, bs.inputs["Emission Strength"].path_from_id() + ".default_value", 0, F(t), v)
for n, h, t in (("opercule", False, False), ("op_troue", False, True), ("dos_opercule", True, False), ("dos_troue", True, True)):
    O[n] = foil(n, h, t); O[n].data.materials.append(mfo)
E.ORGAN["opercule"] = "capsule"
TEARF = F(T_T0) - 1


def vis(o, spans):
    """Shown on these [a, b) images only."""
    E.khide(o, 0, not any(a <= 0 < b for a, b in spans))
    for a, b in spans:
        if a > 0: E.khide(o, a, False)
        if b <= N: E.khide(o, b, True)


NEXTF = F(20.62)                                                # out of the frame, the torn one makes way for a new one
vis(O["opercule"], [(0, CUTF), (NEXTF, N + 1)]); vis(O["dos_opercule"], [(CUTF, TEARF)])
vis(O["dos_troue"], [(TEARF, UNCUTF + 18)]); vis(O["op_troue"], [(UNCUTF + 18, NEXTF)])

# ───────── pivots ─────────
for p in P3:
    for n in ("capsule", "cafe"): E.origin(p + n, PIV)
A_LEV = Vector((-5.4, 0, 3.1)); LUG = Vector((-2.877, 0, 2.38)); CR, LB = 0.76, 2.10
for n in ("levier", "poignee"): E.origin(n, (A_LEV.x, 0.55, A_LEV.z))
E.origin("bielle", (-4.65, 0.22, 2.38)); E.origin("ressort_pompe", (-9.24, 0, 0))


def lever(u):
    """u 0 (open) → 1 (closed): the crank's angle, its pin, the lug's x (cm)."""
    al = math.radians(130 - 112 * u); p = Vector((A_LEV.x + CR * math.cos(al), 0, A_LEV.z + CR * math.sin(al)))
    return al, p, p.x + math.sqrt(LB ** 2 - (p.z - LUG.z) ** 2)


X1 = lever(1.0)[2]
def cage_x(u): return lever(u)[2] - X1


OPEN = cage_x(0.0)
CAGE = ["cage", "dos_cage", "lames", "a_lame"]
bpy.ops.mesh.primitive_cube_add(size=0.02 * CM, location=Vector((-2.95, -0.06, 0.62)) * CM); O["a_lame"] = bpy.context.object      # where the balloon ① lands: on the upper blade
O["a_lame"].hide_render = True; E.ORGAN["a_lame"] = "lames"
for n in CAGE + ["av_cage"]: O[n].location.x += OPEN * CM        # at rest in the film, the lever is up: the cage stands back
L0 = E.rest()

# ───────── 1 · the opening: the hood fades, the group opens along the water's axis ─────────
EXP = {"pompe": ((-0.5, 0, 0), 0), "bobine": ((-0.5, 0, 0), 0), "piston": ((-0.5, 0, 0), 0), "ressort_pompe": ((-0.5, 0, 0), 0), "chauffe": ((-0.4, 0, 0), 0),
       "plaque": ((7.5, 0, 0), 1), "opercule": ((5.6, 0, 2.9), 2), "cafe": ((5.0, 0, 0), 3), "capsule": ((3.2, 0, 0), 4)}
FLY = {"bec": 1.62, "plaque": 1.76, "opercule": 1.90, "cafe": 2.02, "capsule": 2.12}
BACK = {"capsule": 4.30, "cafe": 4.38, "opercule": 4.47, "plaque": 4.56, "bec": 4.65}
E.explode(EXP, {}, Vector((1, 1, 1)), fly_start=lambda n, d: FLY.get(n, 1.62), back_start=lambda n, d: BACK.get(n, 4.30), breath=0.05)
E.cut(slide_cm=(0.3, -9.0, 1.6))
for n in E.SHELLS: E.khide(O["av_" + n], CUTF + 16, True); E.khide(O["av_" + n], UNCUTF, False)
for f, dy in ((UNCUTF, -9.0), (UNCUTF + 18, 0.0)):               # its front quarter comes back on the closed cage
    kvec(O["av_cage"], "location", f, L0["av_cage"] + Vector((-OPEN + (0.3 if dy else 0), dy, 1.6 if dy else 0)) * CM)

# ───────── the capsule as one: it falls in (image 0), comes out torn, leaves; the next one comes down ─────────
S0, R0 = Vector((0.7, 0, 5.1)), (math.radians(10), math.radians(-20), math.radians(38))
CAPS = ["capsule", "cafe", "opercule", "op_troue"]


def capsule_at(t):
    """(offset cm, rotation) of the capsule, or None: where the opening left it."""
    if t <= T_FALL + 0.02:                                      # a slow fall, then the slot
        u = min(t / T_FALL, 1.0); z = S0.z * (1 - (0.30 * u + 0.70 * u * u)); r = 1 - smooth(u / 0.72)
        return Vector((S0.x * r, 0, z)), tuple(a * r for a in R0)
    if t < T_S0: return None
    if t < T_N0:
        u = ease_io((t - T_S0) / (T_S1 - T_S0)); v = smooth((t - T_S1 + 0.2) / (T_X0 - T_S1)); x = max(0.0, (t - T_X0) / (T_X1 - T_X0))
        return Vector((1.0 * u, -0.6 * u, 10.5 * u + 9.0 * x * x)), (0.0, math.radians(8) * u, math.radians(-34 + 26 * v) * u)
    sp = 0.30 * S0.z / T_FALL; dt = D - t                        # it arrives at the very speed of image 0
    return Vector((S0.x, 0, S0.z + sp * dt + 2.4 * dt * dt)), (R0[0] - 0.7 * dt, R0[1] - 0.25 * dt, R0[2] - 0.5 * dt)


for f in range(N + 1):
    c = capsule_at(f / FPS)
    if c is None: continue
    for n in CAPS:
        kvec(O[n], "location", f, L0[n] + c[0] * CM)
        for i in range(3): k(O[n], "rotation_euler", i, f, c[1][i])
for n in CAPS:
    for i in range(3): k(O[n], "rotation_euler", i, F(T_S0) - 1, 0.0)
kvec(O["op_troue"], "location", F(T_S0) - 1, L0["op_troue"])
ev("capsule_tombe", T_FALL - 0.02, note="la capsule tombe dans la fente")
ev("capsule_sort", T_S0, fin=T_S1, note="la capsule ressort, l'opercule troué vers nous")
ev("capsule_part", T_X0, fin=T_X1)

# ───────── ① the lever, its rod, the cage and its blades ─────────
for f in range(N + 1):
    t = f / FPS
    u = ease_io((t - T_L0) / (T_L1 - T_L0)) if t < T_O0 else 1 - ease_io((t - T_O0) / (T_O1 - T_O0))
    al, p, x = lever(u)
    be = math.radians(110) - (math.radians(130) - al) * 0.95    # the arm: up and back → down over the group
    for n in ("levier", "poignee"): k(O[n], "rotation_euler", 1, f, -be, "LINEAR")
    kvec(O["bielle"], "location", f, Vector((p.x, 0.22, p.z)) * CM)
    k(O["bielle"], "rotation_euler", 1, f, math.asin((p.z - LUG.z) / LB), "LINEAR")
    sp = -1.3 * ease_out((t - 1.62) / 1.0) * (1 - ease_io((t - 4.3) / 0.62))      # it stands back a little more while the line is open
    sl = 2.0 * ease_out((t - 2.2) / 1.0) * (1 - ease_io((t - 4.3) / 0.62))        # and its blades come out of it, to be seen
    for n in CAGE: k(O[n], "location", 0, f, L0[n].x + (x - X1 - OPEN + (sl if n in ("lames", "a_lame") else sp)) * CM, "LINEAR")
T_PERCE = next(f / FPS for f in range(F(T_L0), F(T_L1) + 1) if cage_x(ease_io((f / FPS - T_L0) / (T_L1 - T_L0))) > -0.82)
ev("levier_ferme", T_L0, fin=T_L1, note="le levier se ferme : la bielle pousse la cage")
ev("lames_percent", T_PERCE, note="les lames traversent le fond de la capsule")
ev("levier_ouvre", T_O0, fin=T_O1)

# ───────── ② the pump: the piston runs against its spring (slowed down: ≈ 3 strokes a second at the image) ─────────
CO, HZ = 0.55, 3.0
for f in range(F(T_P0) - 1, F(T_P1) + 2):
    t = f / FPS; e = smooth((t - T_P0) / 0.3) * (1 - smooth((t - T_P1 + 0.3) / 0.3))
    s = CO * e * (0.5 - 0.5 * math.cos(2 * math.pi * HZ * (t - T_P0)))
    for n in ("piston", "dos_piston"): k(O[n], "location", 0, f, L0[n].x + s * CM)
    k(O["ressort_pompe"], "scale", 0, f, (1.16 - s) / 1.16 * CM)
ev("pompe_demarre", T_P0, fin=T_P1, note="le piston va et vient")
for i in range(int((11.6 - T_P0) * HZ)): ev("coup", T_P0 + (i + 0.5) / HZ, note="un coup de piston")


# ───────── the water, one line from the tank to the cup ─────────
def incut(o, a=None, b=None): vis(o, [(CUTF if a is None else F(a), UNCUTF + 6 if b is None else F(b))])


def out_of(nt): return next(n for n in nt.nodes if n.type == "OUTPUT_MATERIAL")


def over(nt, alpha, shader):
    tr = M.node(nt, "ShaderNodeBsdfTransparent", (600, 300)); mx = M.node(nt, "ShaderNodeMixShader", (800, 100))
    if hasattr(alpha, "is_output"): nt.links.new(alpha, mx.inputs[0])
    nt.links.new(tr.outputs[0], mx.inputs[1]); nt.links.new(shader, mx.inputs[2]); nt.links.new(mx.outputs[0], out_of(nt).inputs[0])
    return mx


def boost(o, g):
    """The engine's water glows for a brass bore; on dark steel and at 270 px it needs more."""
    for nd in o.data.materials[0].node_tree.nodes:
        if nd.type == "MATH" and nd.operation == "MULTIPLY_ADD" and abs(nd.inputs[1].default_value - 2.2) < 1e-4: nd.inputs[2].default_value = g


COL_CAFE = (0.050, 0.021, 0.008)


def coffee(nt):
    """Coffee, not water: opaque dark brown, a lighter crema streaked along the flow, no shining beads (those are the water's)."""
    bs_ = next(q for q in nt.nodes if q.type == "BSDF_PRINCIPLED")
    for l in list(bs_.inputs["Emission Color"].links) + list(bs_.inputs["Base Color"].links): nt.links.remove(l)
    for nd in nt.nodes:
        if nd.type == "MATH" and nd.operation == "MULTIPLY_ADD" and abs(nd.inputs[1].default_value - 2.2) < 1e-4: nd.inputs[1].default_value = 0.0
    bs_.inputs["Transmission Weight"].default_value = 0.0; bs_.inputs["Roughness"].default_value = 0.18
    bs_.inputs["Emission Color"].default_value = (0.36, 0.17, 0.065, 1)
    at = next(q for q in nt.nodes if q.type == "ATTRIBUTE" and q.attribute_name == "a"); sa = next(q for q in nt.nodes if q.type == "ATTRIBUTE" and q.attribute_name == "s")
    cx = M.node(nt, "ShaderNodeCombineXYZ", (-1100, 400)); nt.links.new(M.math(nt, "MULTIPLY", sa.outputs["Fac"], 0.6), cx.inputs[0]); nt.links.new(M.math(nt, "MULTIPLY", at.outputs["Fac"], 6.0), cx.inputs[1])
    nz = M.node(nt, "ShaderNodeTexNoise", (-900, 400), Scale=1.6, Detail=2.0); nt.links.new(cx.outputs[0], nz.inputs["Vector"])
    cr = M.math(nt, "MULTIPLY", M.math(nt, "SUBTRACT", nz.outputs["Fac"], 0.52), 4.0, clamp=True)
    nt.links.new(M.mix(nt, (*COL_CAFE, 1), (0.34, 0.19, 0.085, 1), cr), bs_.inputs["Base Color"])


def tube(name, pts, r, fill, *, hot=0.0, col=None, g=0.5, v=5.0, a=None, b=None, ramp=None):
    o, L = E.flow_tube(name, pts, r, fill_keys=[(F(t), x) for t, x in fill], hot_keys=[(0, hot), (N, hot)], tm_keys=[(0, 0.0), (N, v * D)])
    nt = o.data.materials[0].node_tree
    if col: coffee(nt)
    if ramp:                                                    # cold → hot along its length
        at = next(n for n in nt.nodes if n.type == "ATTRIBUTE" and n.attribute_name == "s"); hv = next(n for n in nt.nodes if n.type == "VALUE" and n.label == "hot")
        mr = M.node(nt, "ShaderNodeMapRange", (-1500, -400)); mr.interpolation_type = "SMOOTHSTEP"
        mr.inputs["From Min"].default_value, mr.inputs["From Max"].default_value = ramp; nt.links.new(at.outputs["Fac"], mr.inputs["Value"])
        for so in [l.to_socket for l in hv.outputs[0].links]: nt.links.new(mr.outputs["Result"], so)
    boost(o, g); incut(o, a, b); return o, L


def pulse(t0, t1, a, b):
    """The water advances stroke by stroke."""
    n = max(1, round((t1 - t0) * HZ)); out = [(0, a)]
    for i in range(n): out += [(t0 + (t1 - t0) * i / n, a + (b - a) * i / n), (t0 + (t1 - t0) * (i + 0.45) / n, a + (b - a) * (i + 1) / n)]
    return out + [(t1, b), (D, b)]


tube("eau_pompe", [(-15.2, 0, 0), (-8.0, 0, 0)], 0.19, pulse(T_P0 + 0.1, T_A1, 1.5, 7.8), g=0.75)
HX, HR, HN = (-7.72, -6.05), 0.66, 4
helix = [(-8.05, 0, 0), (-7.85, 0, 0.35)] + [(HX[0] + (HX[1] - HX[0]) * i / (24 * HN), -HR * math.sin(2 * math.pi * i / 24), HR * math.cos(2 * math.pi * i / 24)) for i in range(24 * HN + 1)] + [(-5.92, 0, 0.35), (-5.75, 0, 0)]
HL = sum((Vector(b) - Vector(a)).length for a, b in zip(helix, helix[1:]))
tube("eau_chauffe", helix, 0.155, pulse(T_A1, T_H1, 0.0, HL + 0.8), g=0.75, ramp=(HL * 0.12, HL * 0.72))
tube("eau_cage", [(-5.8, 0, 0), (-3.60, 0, 0)], 0.15, [(0, 0), (T_H1, 0.0), (T_C1, 3.0), (D, 3.0)], hot=1.0, g=0.8, a=7.6)
ev("eau_part", T_P0 + 0.1, fin=T_A1, note="l'eau froide passe dans la pompe"); ev("eau_chauffe", T_A1, fin=T_H1, note="elle tourne autour de la résistance")
ev("eau_entre", T_CH1, fin=T_CAF1, note="l'eau chaude passe par les trous des lames et traverse le café")

# the element at the heart of the heater: it glows while the water turns round it
bpy.ops.mesh.primitive_cylinder_add(radius=0.23 * CM, depth=1.75 * CM, location=Vector((-6.88, 0, 0)) * CM, rotation=(0, math.radians(90), 0), vertices=48)
res = bpy.context.object; mr_ = M.emission("resistance", (1.0, 0.16, 0.03), 1.0); res.data.materials.append(mr_)
for p in res.data.polygons: p.use_smooth = True
_e = next(n for n in mr_.node_tree.nodes if n.type == "BSDF_PRINCIPLED").inputs["Emission Strength"]
for t, v in ((0, 0.15), (8.8, 0.15), (9.8, 2.6), (D, 2.6)): k(mr_.node_tree, _e.path_from_id() + ".default_value", 0, F(t), v)
incut(res, 7.6)


def half(name, prof, y=0.02, seg=72):
    """A half solid of revolution about X (profile: closed polygon in (r, x) cm), behind the cut plane."""
    me = bpy.data.meshes.new(name); bm = bmesh.new(); rings = []
    for i in range(seg + 1):
        a = math.pi * i / seg; rings.append([bm.verts.new((x, r * math.sin(a) + y, r * math.cos(a))) for r, x in prof])
    m = len(prof)
    for ra, rb in zip(rings, rings[1:]):
        for j in range(m): bm.faces.new((ra[j], ra[(j + 1) % m], rb[(j + 1) % m], rb[j]))
    bm.faces.new(rings[0]); bm.faces.new(list(reversed(rings[-1])))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new(name, me); E.sc.collection.objects.link(o); o.scale = (CM,) * 3; o.visible_shadow = False
    return o


def soft(name, col, e, a_keys, trans=0.6):
    m, nt, bs = M.new("S_" + name)
    bs.inputs["Base Color"].default_value = (*col, 1); bs.inputs["Emission Color"].default_value = (*col, 1); bs.inputs["Emission Strength"].default_value = e
    bs.inputs["Transmission Weight"].default_value = trans; bs.inputs["Roughness"].default_value = 0.08; bs.inputs["IOR"].default_value = 1.33
    mx = over(nt, None, bs.outputs[0])
    for t, v in a_keys: k(nt, mx.inputs[0].path_from_id() + ".default_value", 0, F(t), v)
    return m


ch = half("eau_dome", [(0.0, -3.60), (1.27, -3.60), (1.27, -3.02), (1.20, -2.72), (1.05, -2.93), (0.0, -2.93)])
ch.data.materials.append(soft("eau_dome", (1.0, 0.34, 0.12), 0.45, ((0, 0), (T_C1 - 0.05, 0), (T_CH1, 0.92), (D, 0.92)))); incut(ch, T_C1 - 0.1)

# behind the foil once it is torn: jets through the plate's channels, then the spout, the cup
CAN = sorted(((y, z) for y in (0.0, 0.5, 1.0) for z in (0.25, -0.25, 0.75, -0.75, 1.25, -1.25) if math.hypot(y, z) <= 1.3), key=lambda q: math.hypot(*q))
for i, (y, z) in enumerate(CAN):
    t0 = T_T0 + 0.26 + 0.24 * math.hypot(y, z); y2 = y * 0.8 + 0.05
    tube(f"jet{i}", [(0.45, y, z * 0.96), (0.70, y, z), (1.06, y, z), (1.36, y + 0.02, z - 0.06), (1.56, y2, z - 0.40), (1.60 - 0.01 * i, y2 * 0.8, min(z - 0.9, -1.0)), (1.45, 0.06, -1.9)],
         0.074 if y == 0 else 0.052, [(0, 0), (t0, 0.0), (t0 + 0.28, 4.8), (D, 4.8)], col=COL_CAFE, g=0.36, v=7.0, a=t0 - 0.05)
tube("cafe_bec", [(1.42, 0, -1.55), (1.42, 0, -9.3)], 0.17, [(0, 0), (T_T1 + 0.2, 0.0), (T_TASSE, 8.0), (D, 8.0)], col=COL_CAFE, g=0.34, v=9.0, a=T_T1 + 0.15, b=17.5)
ev("alu_gonfle", T_G0, fin=T_G1, note="l'opercule gonfle"); ev("alu_plaque", T_G1, fin=T_G2, note="il se plaque sur les reliefs")
ev("alu_dechire", T_T0, fin=T_T1, note="il se déchire autour de chaque relief, du centre vers le bord")
ev("cafe_coule", T_T1, fin=T_TASSE, note="le café descend par le bec"); ev("cafe_tasse", T_TASSE, note="il touche la tasse")

# the spray where the foil gives way: beads thrown through the gap and the collector
mb = M.paint("perles", (0.07, 0.032, 0.012), rough=0.14); _b = next(n for n in mb.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
_b.inputs["Emission Color"].default_value = (0.36, 0.17, 0.065, 1); _b.inputs["Emission Strength"].default_value = 0.30
rs = random.Random(3)
for i in range(64):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=rs.uniform(0.022, 0.052) * CM, segments=16, ring_count=10); o = bpy.context.object; o.name = f"perle{i}"
    o.data.materials.append(mb); o.visible_shadow = False
    for p in o.data.polygons: p.use_smooth = True
    z0 = rs.choice((-1.25, -0.75, -0.25, 0.25, 0.75, 1.25)); near = i % 3 == 0
    t = T_T0 + 0.28 + rs.uniform(0, 0.35) + 0.08 * abs(z0); E.khide(o, 0, True)
    while t < 16.8:
        life = rs.uniform(0.16, 0.34); v = (rs.uniform(1.0, 2.6) if near else rs.uniform(2.2, 4.4), rs.uniform(-1.2, 0.2), rs.uniform(-1.6, 1.6)); g = 14.0
        x0 = 0.32 if near else 1.04; E.khide(o, F(t), False)
        for f in range(F(t), F(t + life) + 1):
            q = f / FPS - t; kvec(o, "location", f, Vector((min(x0 + v[0] * q, 0.62 if near else 1.75), -0.02 + v[1] * q * 0.5, z0 + v[2] * q - 0.5 * g * q * q)) * CM)
        E.khide(o, F(t + life) + 1, True); t += life + rs.uniform(0.05, 0.5) * (1 + 1.5 * smooth((t - 15.4) / 0.8))


# the tank at the start of the line: a clear box, the water going down (only while the pump is on screen)
def gbox(name, xs, ys, zs, mat, a, b):
    bpy.ops.mesh.primitive_cube_add(size=1, location=(0, 0, 0)); o = bpy.context.object; o.name = name
    o.data.transform(Matrix.Translation(Vector([(p + q) / 2 for p, q in (xs, ys, zs)])) @ Matrix.Diagonal((*[q - p for p, q in (xs, ys, zs)], 1)))
    o.scale = (CM,) * 3; o.data.materials.append(mat); o.visible_shadow = False; incut(o, a, b); return o


TA, TB = 7.7, 12.4
verre = soft("reservoir", (0.62, 0.72, 0.70), 0.06, ((0, 0.34), (D, 0.34)), trans=0.0)
for nm, xs, zs in (("fond", (-18.6, -13.95), (-1.0, -0.8)), ("g", (-18.6, -18.4), (-0.8, 4.2)), ("d", (-14.15, -13.95), (-0.8, 4.2))): gbox("res_" + nm, xs, (0.0, 2.2), zs, verre, TA, TB)
gbox("res_dos", (-18.4, -14.15), (2.05, 2.2), (-0.8, 4.2), verre, TA, TB)
eau = gbox("res_eau", (-18.38, -14.17), (0.02, 2.03), (-0.78, 3.1), soft("res_eau", (0.42, 1.0, 0.74), 0.20, ((0, 0.75), (D, 0.75))), TA, TB)
for t, v in ((0, 1.0), (T_P0, 1.0), (12.0, 0.80)): k(eau, "scale", 2, F(t), v * CM)
for t, v in ((0, 0.0), (T_P0, 0.0), (12.0, -0.78 * 0.20)): k(eau, "location", 2, F(t), v * CM)


# ───────── the cup: whole in the kitchen, cut in half under the spout ─────────
def lathe(name, mat, prof, loc, seg=72, turn=2 * math.pi, place=True):
    me = bpy.data.meshes.new(name); bm = bmesh.new(); closed = turn > 6
    rings = [[bm.verts.new(Vector((r * math.cos(turn * i / seg), r * math.sin(turn * i / seg), z)) * CM) for r, z in prof] for i in range(seg + (0 if closed else 1))]
    for ra, rb in zip(rings, rings[1:] + (rings[:1] if closed else [])):
        for j in range(len(prof) - 1): bm.faces.new((ra[j], rb[j], rb[j + 1], ra[j + 1]))
    if not closed: bm.faces.new(rings[0]); bm.faces.new(rings[-1])
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-6); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new(name, me); E.sc.collection.objects.link(o); o.location = Vector(loc) * CM
    if place: return E.place(o, mat, name)
    o.data.materials.append(mat); return o


ZT = -10.35
CUP = [(0, 0), (1.7, 0), (1.9, 0.25), (2.55, 1.6), (2.85, 4.3), (2.62, 4.3), (2.32, 1.75), (1.6, 0.5), (0, 0.45)]
incut(lathe("tasse_coupe", M.paint("tasse", (0.72, 0.69, 0.62), rough=0.25, coat=0.4), CUP, (1.42, 0.0, ZT), turn=math.pi, place=False), T_T1 - 0.1, 17.5)
caf = lathe("cafe_tasse", soft("cafe_tasse", (0.075, 0.036, 0.015), 0.16, ((0, 1), (D, 1)), trans=0.0), [(0, 0), (1.55, 0), (2.20, 1.25), (2.36, 2.3), (0, 2.3)], (1.42, 0.03, ZT + 0.5), turn=math.pi, place=False)
incut(caf, T_TASSE, 17.5)
for t, v in ((0, 0.03), (T_TASSE, 0.03), (17.5, 0.80)): k(caf, "scale", 2, F(t), v, "LINEAR")

# ───────── 4 · the light (the studio dims while the kitchen is there) ─────────
E.place_window(0.90, 1.45, 20.55, 21.2)
E.studio((-1.5, 0, 0.5), key=40.0, rim=58.0, under=4.0)
for _L in list(bpy.data.lights):
    _w = _L.energy; _q = 0.22 if _L.name.startswith("contre") else 0.6       # the foil's face mirrors the rim light: down while it tears
    for t, v in ((14.3, 1.0), (14.75, _q), (15.95, _q), (16.4, 1.0)): k(_L, "energy", 0, F(t), v * _w)
    for f, v in ((0, 0.14 * _w), (E.IN0, 0.14 * _w), (E.IN1, _w), (E.OUT0, _w), (E.OUT1, 0.14 * _w), (N, 0.14 * _w)): k(_L, "energy", 0, f, v)
_bg = next(n for n in E.sc.world.node_tree.nodes if n.type == "BACKGROUND")
for f, v in ((0, 0.10), (E.IN0, 0.10), (E.IN1, 0.26), (E.OUT0, 0.26), (E.OUT1, 0.10), (N, 0.10)): k(E.sc.world.node_tree, _bg.inputs["Strength"].path_from_id() + ".default_value", 0, f, v)
_fr = Lt.light("face", "AREA", Vector((0.55, -0.70, 0.30)), aim=Vector((0.0, 0, 0.01)), energy=0.0, color=(1.0, 0.95, 0.88), size=0.55)   # the discs face the lens's right
for t, v in ((0, 0.0), (1.0, 0.0), (1.7, 20.0), (5.0, 20.0), (5.8, 9.0), (6.0, 9.0), (8.0, 9.0), (8.4, 5.0), (14.3, 5.0), (14.8, 8.0), (15.9, 8.0), (16.3, 5.0), (17.2, 5.0), (17.9, 22.0), (20.4, 22.0), (20.9, 0.0), (D, 0.0)): k(_fr.data, "energy", 0, F(t), v)

# ───────── 5 · the place: a kitchen counter, the morning sun low through the window ─────────
ev("lieu_s_efface", E.IN0 / FPS, fin=E.IN1 / FPS, note="la cuisine et le capot passent en transparent"); ev("lieu_revient", E.OUT0 / FPS, fin=E.OUT1 / FPS)
cp = O["capot"]; cp.data.materials.clear()
P_CAPOT = E.place_mat("P_capot", (0.030, 0.032, 0.036), 0.34, coat=0.25, noise=0.03, detail=True)
E.place(cp, P_CAPOT, "capot", smooth=False)
bois = E.place_mat("P_bois", (0.40, 0.235, 0.115), 0.42, noise=0.10)
mur = E.place_mat("P_mur", (0.62, 0.53, 0.42), 0.9, noise=0.05)
cadre = E.place_mat("P_cadre", (0.80, 0.77, 0.70), 0.45)
inox = E.place_mat("P_inox", (0.55, 0.54, 0.52), 0.26, metal=1.0, noise=0.05)
faience = E.place_mat("P_faience", (0.76, 0.72, 0.64), 0.2, coat=0.5)
feuille = E.place_mat("P_feuille", (0.05, 0.16, 0.045), 0.55, noise=0.1)
terre = E.place_mat("P_terre", (0.50, 0.20, 0.10), 0.8, noise=0.1)
alu_v = E.place_mat("P_alu_v", (0.030, 0.50, 0.29), 0.27, metal=1.0); alu_o = E.place_mat("P_alu_o", (0.80, 0.17, 0.05), 0.27, metal=1.0); alu_c = E.place_mat("P_alu_c", (0.80, 0.78, 0.74), 0.27, metal=1.0)


def pbox(name, mat, xs, ys, zs, bev=0.0, seg=3):
    bpy.ops.mesh.primitive_cube_add(size=1, location=(0, 0, 0)); o = bpy.context.object
    o.data.transform(Matrix.Translation(Vector([(a + b) / 2 for a, b in (xs, ys, zs)]) * CM) @ Matrix.Diagonal((*[(b - a) * CM for a, b in (xs, ys, zs)], 1)))
    if bev: b = o.modifiers.new("b", "BEVEL"); b.width = bev * CM; b.segments = seg
    return E.place(o, mat, name, smooth=bool(bev))


YW = 30.0
for nm, xs, ys in (("g", (-3.62, -3.36), (-2.35, 2.35)), ("d", (0.26, 0.52), (-2.35, 2.35)), ("av", (-3.62, 0.52), (-2.37, -2.11)), ("ar", (-3.62, 0.52), (2.11, 2.37))): pbox("fente_" + nm, inox, xs, ys, (2.70, 2.90), bev=0.07)
VOY = E.place_fade(M.emission("P_voyant", (0.36, 1.0, 0.69), 2.2))
for i, y in enumerate((-1.0, 1.0)):
    E.cyl(f"bouton{i}", inox, 0.55, 0.30, (2.84, y, 0.9), rot=(0, math.radians(90), 0)); E.cyl(f"voyant{i}", VOY, 0.09, 0.08, (2.80, y, 1.75), rot=(0, math.radians(90), 0))
pbox("plan", bois, (-90, 70), (-30, YW), (-14.0, -11.3), bev=0.4)
# 1 · what says « machine à café » in a third of a second: the clear water tank standing at the back, taller than the head,
# its foot, the spout's metal nozzle over the cup (generic: no brand, no known model's outline)
_pf = ((0, 1.0), (E.IN0 / FPS, 1.0), (E.IN1 / FPS, 0.0), (E.OUT0 / FPS, 0.0), (E.OUT1 / FPS, 1.0), (D, 1.0))
pbox("res_verre", soft("P_res_verre", (0.80, 0.90, 0.92), 0.05, [(t, 0.20 * v) for t, v in _pf], trans=0.0), (-20.4, -15.7), (-3.0, 3.0), (-10.8, 8.6), bev=0.45)
pbox("res_eau_lieu", soft("P_res_eau", (0.50, 0.86, 0.90), 0.30, [(t, 0.62 * v) for t, v in _pf], trans=0.0), (-20.05, -16.05), (-2.65, 2.65), (-10.5, 5.6), bev=0.25)
pbox("res_couvercle", P_CAPOT, (-20.6, -15.5), (-3.2, 3.2), (8.5, 9.2), bev=0.3)
pbox("pied", P_CAPOT, (-20.8, -15.4), (-3.4, 3.4), (-11.3, -10.8), bev=0.2)
E.cyl("buse", inox, 0.52, 0.55, (1.42, 0, -4.75))
pbox("bac", P_CAPOT, (-15.4, 5.2), (-3.4, 3.4), (-11.3, -10.8), bev=0.2)
for i in range(11): pbox(f"grille{i}", inox, (-6.4 + i * 1.02, -5.9 + i * 1.02), (-3.0, 3.0), (-10.8, -10.4), bev=0.12)
lathe("tasse_lieu", faience, CUP, (1.42, 0, ZT))
bpy.ops.mesh.primitive_torus_add(major_radius=1.15 * CM, minor_radius=0.27 * CM, location=Vector((4.2, -0.6, ZT + 2.5)) * CM, rotation=(math.radians(90), 0, math.radians(-20))); E.place(bpy.context.object, faience, "anse")
WX, WZ = (-46.0, -9.0), (-4.0, 40.0)                              # the window, in the back wall, on the left
pbox("mur_g", mur, (-120, WX[0]), (YW, YW + 3), (-14, 80)); pbox("mur_d", mur, (WX[1], 90), (YW, YW + 3), (-14, 80)); pbox("mur_b", mur, WX, (YW, YW + 3), (-14, WZ[0]))
pbox("appui", cadre, (WX[0] - 1, WX[1] + 1), (YW - 2.5, YW + 1), (WZ[0] - 1.2, WZ[0]), bev=0.3)
for i, (a, b, c, d) in enumerate(((WX[0], WX[0] + 2, *WZ), (WX[1] - 2, WX[1], *WZ), (-28.6, -26.4, *WZ), (*WX, 15.5, 17.0), (*WX, WZ[0], WZ[0] + 2))): pbox(f"cadre{i}", cadre, (a, b), (YW - 0.4, YW + 1.6), (c, d), bev=0.25)
mc = M.emission("P_ciel", (1.0, 0.80, 0.55), 1.9); nt = mc.node_tree     # the garden in the sun, far out of focus
gz = M.node(nt, "ShaderNodeNewGeometry", (-900, 0)); nz = M.node(nt, "ShaderNodeTexNoise", (-700, 0), Scale=9.0, Detail=2.0); nt.links.new(gz.outputs["Position"], nz.inputs["Vector"])
sx = M.node(nt, "ShaderNodeSeparateXYZ", (-700, -200)); nt.links.new(gz.outputs["Position"], sx.inputs[0])
up = M.math(nt, "ADD", M.math(nt, "MULTIPLY", sx.outputs["Z"], 5.0), M.math(nt, "MULTIPLY_ADD", nz.outputs["Fac"], 2.4, -1.35), clamp=True)
nt.links.new(M.mix(nt, (0.20, 0.26, 0.10, 1), (1.0, 0.83, 0.58, 1), up), next(n for n in nt.nodes if n.type == "BSDF_PRINCIPLED").inputs["Emission Color"])
E.place_fade(mc)
bpy.ops.mesh.primitive_plane_add(size=1, location=Vector((-28, YW + 12, 20)) * CM, rotation=(math.radians(90), 0, 0)); ciel = bpy.context.object
ciel.scale = (0.9, 0.9, 1); E.place(ciel, mc, "ciel", smooth=False); ciel.visible_diffuse = False
# what a kitchen has: a bowl of capsules, a pot of herbs near the window
lathe("bol", faience, [(0, 0), (2.4, 0), (4.6, 2.6), (5.4, 4.4), (5.1, 4.4), (4.3, 2.9), (2.2, 0.5), (0, 0.5)], (15.5, 9.0, -11.3))
rc_ = random.Random(5)
for i, (x, y, z, m) in enumerate(((13.8, 7.8, -7.5, alu_o), (17.0, 8.2, -7.4, alu_c), (15.3, 10.6, -7.3, alu_v), (15.6, 7.4, -5.6, alu_v), (14.0, 10.2, -6.0, alu_c), (17.1, 10.4, -6.2, alu_o))):
    o = bpy.data.objects.new(f"caps{i}", O["capsule"].data.copy()); E.sc.collection.objects.link(o); o.data.materials.clear(); E.place(o, m, f"caps{i}", smooth=False)
    o.location = Vector((x, y, z)) * CM; o.scale = (CM,) * 3; o.rotation_euler = (rc_.uniform(0, 6), rc_.uniform(0.5, 2.4), rc_.uniform(0, 6))
lathe("pot", terre, [(0, 0), (3.6, 0), (4.6, 6.4), (5.0, 6.4), (5.0, 7.8), (4.5, 7.8), (4.3, 6.8), (0, 6.6)], (-24.0, 22.0, -11.3))
for i in range(46):
    a, q = rc_.uniform(0, 6.28), rc_.uniform(0, 1); bpy.ops.mesh.primitive_uv_sphere_add(radius=1, segments=12, ring_count=8); o = bpy.context.object
    o.scale = Vector((1.7, 1.0, 0.22)) * CM; w = 4.6 * math.sin(math.pi * min(q + 0.22, 1))
    o.location = Vector((-24 + w * math.cos(a), 22 + w * math.sin(a), 8.5 * q - 1.5)) * CM; o.rotation_euler = (rc_.uniform(-0.6, 0.6), rc_.uniform(-0.9, 0.4), a); E.place(o, feuille, f"feuille{i}")
E.place_done()
E.place_light("soleil", "SPOT", (-0.52, 0.40, 0.37), (0.0, 0.0, 0.03), 75.0, (1.0, 0.74, 0.44), 0.02)
E.place_light("fenetre", "AREA", (-0.55, 0.20, 0.30), (0.0, 0.0, 0.02), 7.0, (1.0, 0.86, 0.68), 0.35)
E.place_light("piece", "AREA", (0.55, -0.60, 0.45), (0.0, 0.0, 0.02), 5.5, (0.86, 0.92, 1.0), 0.5)

# ───────── 6 · the camera: (time s, subject centre cm, direction subject → camera, frame height cm, subject on screen px) ─────────
# the kitchen is shot with a short lens; it lengthens to the film's 50 mm as the kitchen fades (as on the E01)
CANDS = {                                                       # four first images, judged at 270 px (docs/journal/E07-eclate.md)
    "A": ((0.4, 0, 2.6), (0.52, -0.82, 0.20), 15.5, (540, 800), 24),
    "B": ((0.4, 0, 2.8), (0.50, -0.85, -0.05), 15.0, (540, 810), 20),
    "C": ((-0.3, 0, 2.5), (0.42, -0.84, 0.34), 16.2, (540, 800), 25),
    "D": ((-0.2, 0, 3.0), (-0.34, -0.92, 0.16), 14.5, (540, 800), 24),
    "E": ((-2.0, 0, -1.5), (0.62, -0.62, 0.48), 21.0, (540, 900), 20),     # front three quarters, high: tank behind, head, spout, cup
    "F": ((-2.0, 0, -2.0), (0.72, -0.62, 0.30), 22.0, (540, 900), 20),     # front three quarters, lower
    "G": ((-5.0, 0, -1.5), (0.30, -0.88, 0.36), 24.0, (560, 880), 18),     # the profile, wide: tank, head, cup
    "H": ((-1.5, 0, -1.0), (0.86, -0.34, 0.40), 21.0, (540, 900), 20),     # nearly face on, high
    "I": ((-1.5, 0, -1.0), (0.86, -0.34, 0.40), 19.0, (540, 920), 18),     # H, closer: the capsule bigger
    "J": ((-1.5, 0, -1.0), (0.82, -0.46, 0.30), 19.0, (540, 920), 18),     # lower: the tank stands above the head
    "K": ((-2.0, 0, -1.5), (0.66, -0.62, 0.40), 19.0, (540, 920), 18),     # E, closer and lower
}
C0 = CANDS[os.environ.get("E07_CAND", "C")]; LP = C0[4]
LENS_K = [(0.0, LP), (0.9, LP + 6), (1.9, 50.0), (20.4, 50.0), (21.1, LP + 6), (D, LP)]


def lens_at(t):
    for (ta, la), (tb, lb) in zip(LENS_K, LENS_K[1:]):
        if ta <= t <= tb: return la + (lb - la) * smooth((t - ta) / (tb - ta))
    return 50.0


def pose(t, c, d, hh, sp):
    L = lens_at(t); s = 50.0 / L
    return (t, c, d, hh * L / 50.0, (540 + (sp[0] - 540) * s, 960 + (sp[1] - 960) * s))


E.camera([
    pose(0.0, *C0[:4]),
    pose(0.9, (-0.4, 0, 1.0), (0.56, -0.80, 0.20), 18.5, (530, 780)),
    pose(1.8, (-1.0, 0, 0.8), (0.68, -0.68, 0.25), 24, (515, 740)),
    pose(2.9, (-1.0, 0, 0.6), (0.72, -0.64, 0.26), 28.5, (490, 720)),        # the line is open: pump, cage, blades, capsule, plate
    pose(4.4, (-1.0, 0, 0.6), (0.70, -0.66, 0.28), 28.5, (490, 720)),
    pose(5.5, (-1.9, 0, 0.6), (0.26, -0.93, 0.24), 16, (500, 750)),          # it closes, the cut
    pose(6.4, (-2.8, 0, 0.7), (0.05, -0.97, 0.20), 12.6, (490, 700)),        # ① the lever, the blades
    pose(7.6, (-2.4, 0, 0.3), (0.05, -0.97, 0.20), 10.9, (490, 690)),
    pose(8.7, (-12.2, 0, 0.5), (-0.05, -0.97, 0.22), 14.5, (490, 760)),      # ② the pump
    pose(9.7, (-10.6, 0, 0.2), (0.0, -0.97, 0.22), 12.6, (490, 760)),
    pose(10.7, (-7.2, 0, 0.0), (0.04, -0.97, 0.22), 11.0, (490, 760)),       # the heater
    pose(12.2, (-1.8, 0, 0.0), (0.10, -0.97, 0.20), 10.2, (490, 695)),       # into the capsule
    pose(13.4, (-0.4, 0, 0.0), (0.20, -0.95, 0.18), 9.2, (490, 690)),        # ③ the foil
    pose(14.2, (0.0, 0, 0.0), (0.30, -0.93, 0.17), 8.8, (490, 700)),
    pose(14.85, (0.35, 0.55, 0.0), (0.78, -0.61, 0.17), 6.6, (500, 730)),    # round the glass plate: the foil's face, the grid
    pose(15.7, (0.5, 0.5, -0.1), (0.80, -0.58, 0.17), 7.0, (490, 740)),
    pose(16.55, (0.7, 0, -4.2), (0.24, -0.94, 0.22), 20.0, (490, 790)),      # the coffee, down to the cup
    pose(17.4, (0.0, 0, 0.6), (0.34, -0.90, 0.20), 17, (500, 840)),
    pose(18.75, (-0.4, -0.6, 10.5), (0.52, -0.83, 0.16), 11.8, (490, 640)),    # the answer: the foil, torn in a grid
    pose(19.9, (-0.4, -0.6, 10.5), (0.52, -0.83, 0.14), 10.6, (490, 640)),
    pose(20.8, (0.0, 0, 3.2), (0.54, -0.81, 0.19), 17.0, (520, 780)),
    pose(D, *C0[:4]),
])
for f in range(N + 1):
    t = f / FPS; w = max(1 - smooth(t / 1.6), smooth((t - 20.4) / 1.4))
    k(E.cam.data, "lens", 0, f, lens_at(t), "LINEAR")
    if w > 0: k(E.cam.data, "dof.aperture_fstop", 0, f, 9.0 + (7.0 - 9.0) * w, "LINEAR")

# ───────── anchors for the texts, events, or the render ─────────
E.finish(
    anchors={"cage": ["cage"], "lames": ["a_lame"], "pompe": ["bobine"], "piston": ["piston"], "plaque": ["plaque"], "capsule": ["capsule"], "opercule": ["opercule"], "chauffe": ["chauffe"]},
    motion={},
)
