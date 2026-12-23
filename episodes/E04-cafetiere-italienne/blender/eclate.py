# ÉCLATÉ E04 — La cafetière italienne (moka 3 tasses) et sa petite valve (docs/recette-eclate.md ; docs/chaine-eclate.md).
# Les pièces viennent de Sculta (../sculta/*.sculta → *.glb, en cm) ; Blender ne fait que la lumière, la caméra, les
# matières et l'animation. Le fond (halo) et les textes sont posés après. Moteur commun : kit/blender/sdb/eclate.py.
#   blender -b -P eclate.py -- <kit/blender> <dossier> <sortie> <all|anchors|events|f1,f2,…> <échantillons> [draft]
# Axes : Z = le haut, −X = la valve et le bec (à gauche de l'image), +X = l'anse, −Y = vers la caméra. 1 unité = 1 cm.
# Le film : la moka sur le gaz, dans une cuisine · le haut se dévisse, la cascade, puis la valve et ses trois pièces ·
# la coupe · ① air chaud et vapeur poussent l'eau dans le tube, à travers le café, jusqu'en haut · ② café tassé : plus rien
# ne sort, la pression monte · ③ la bille recule, la vapeur sort ; puis la valve entartrée ne bouge plus · la réponse : le
# bouton s'enfonce et revient, l'eau est sous la valve · la cuisine revient (la boucle).
import bpy, bmesh, sys, math, os, random
from mathutils import Vector, Matrix

sys.path.insert(0, sys.argv[sys.argv.index("--") + 1])
from sdb import materials as M, assets as A
from sdb import eclate as ENG
from sdb.eclate import Eclate, CM, VEILLE, SIGNAL, INK, ease_io, ease_out, smooth

# two matters the engine does not have: aluminium (hatched like a body section: the name starts with « laiton ») and ground coffee
ENG.BASE["laiton_alu"] = dict(color=(0.66, 0.66, 0.655), rough=0.30, metal=1.0, noise=0.05)
ENG.BASE["cafe"] = dict(color=(0.034, 0.015, 0.007), rough=0.92)

E = Eclate(sys.argv)
O, T, F, FPS, N, D, k, kvec, ev = E.O, E.T, E.F, E.FPS, E.N, E.D, E.k, E.kvec, E.ev
CUTF, UNCUTF = F(T["cut"]), F(T["uncut"])
ZV = 5.0                       # the valve's axis (cm)
VALVE = ["valve_corps", "valve_bille", "valve_ressort", "valve_bouton"]
HAUT = ["carafe", "couvercle", "pommeau", "anse"]

# ───────── the organs: who is named when ─────────
E.organs({"cafe": "cafe filtre joint entonnoir", "valve": " ".join(VALVE), "corps": "chaudiere carafe couvercle", "haut": "pommeau anse"})
ALU = ["chaudiere", "carafe", "couvercle", "entonnoir", "filtre"]
E.materials(
    windows=[(T["cafe"][0], T["cafe"][1], {"cafe", "valve"}), (T["valve"][0], T["valve"][1], {"valve"})],
    hatch={"dos_chaudiere": 1, "dos_carafe": -1, "dos_couvercle": 1, "dos_entonnoir": -1, "dos_valve_corps": -1, "dos_filtre": 1},
    override={p + n: "laiton_alu" for n in ALU for p in ("", "dos_", "av_")},
)


def recolor(nt, old, new):
    """Swap a constant colour in a node tree (the engine's brass section, its green water)."""
    for nd in nt.nodes:
        for i in nd.inputs:
            if i.type == "RGBA" and all(abs(a - b) < 0.004 for a, b in zip(i.default_value[:3], old)): i.default_value = (*new, 1)


CRAIE = (0.40, 0.385, 0.35)    # the section of the aluminium: chalk, hatched
for n in ALU:
    if "dos_" + n not in O: continue
    for sl in O["dos_" + n].material_slots:
        recolor(sl.material.node_tree, (0.36, 0.25, 0.11), CRAIE)
        recolor(sl.material.node_tree, tuple(c * 0.42 for c in (0.36, 0.25, 0.11)), tuple(c * 0.45 for c in CRAIE))

# smoother metal: the engine's smudges are made for brass, on aluminium they looked like dirt
for n in ALU:
    for p_ in ("", "dos_", "av_"):
        if p_ + n not in O: continue
        for sl in O[p_ + n].material_slots:
            for nd in sl.material.node_tree.nodes:
                if nd.type == "MATH" and nd.operation == "MULTIPLY_ADD" and abs(nd.inputs[1].default_value - 0.16) < 1e-4:
                    nd.inputs[1].default_value = 0.05; nd.inputs[2].default_value = -0.025
# cast aluminium: its edges are softer than a machined part's, they catch the light (0.9 mm)
for n in ALU:
    for p_ in ("", "dos_", "av_"):
        if p_ + n not in O: continue
        for sl in O[p_ + n].material_slots:
            for nd in sl.material.node_tree.nodes:
                if nd.type == "BEVEL": nd.inputs["Radius"].default_value = 0.0009
# ground coffee has a grain: every flat brown gets it, the section too
for n in ("cafe", "dos_cafe", "av_cafe"):
    for sl in O[n].material_slots:
        nt_ = sl.material.node_tree; c0 = ENG.BASE["cafe"]["color"]
        geo_ = M.node(nt_, "ShaderNodeNewGeometry", (-2200, 0)); nz_ = M.node(nt_, "ShaderNodeTexNoise", (-2000, 0), Scale=900.0, Detail=3.0)
        nt_.links.new(geo_.outputs["Position"], nz_.inputs["Vector"])
        fac_ = M.math(nt_, "MULTIPLY", M.math(nt_, "SUBTRACT", nz_.outputs["Fac"], 0.42), 5.0, clamp=True)
        gr_ = M.mix(nt_, (0.012, 0.005, 0.003, 1), (0.085, 0.038, 0.018, 1), fac_)
        for nd in list(nt_.nodes):
            for i in nd.inputs:
                if i.type == "RGBA" and not i.is_linked and any(all(abs(a - b * g) < 0.0008 for a, b in zip(i.default_value[:3], c0)) for g in (1.0, 0.85)): nt_.links.new(gr_, i)

# ───────── pivots ─────────
for n in HAUT: E.origin(n, (0, 0, 7.0))                       # the top turns as one, about the pot's axis
E.origin("valve_corps", (-4.0, 0, ZV)); E.origin("valve_ressort", (-4.51, 0, ZV))   # the spring shortens toward the button
for n in ("cafe", "dos_cafe", "av_cafe"): E.origin(n, (0, 0, 5.71))
L0 = E.rest()

# ───────── 1 · the opening: the top unscrews one full turn, the stack opens on its axis, the valve on the side ─────────
UA, UB = 1.45, 2.0
S_ = sum((smooth((f / FPS - UA) / 0.18) if f / FPS < UB else math.exp(-(f / FPS - UB) / 0.32)) for f in range(F(UA), F(4.7)))
W0 = FPS / S_ / 20                                             # a twentieth of a turn (23/12): a whole turn made the eight facets flash one after the other in front of the lamps, 40 to 78 levels from one frame to the next
EXP = {n: ((0, 0, 4.85), 0) for n in HAUT}
EXP.update({"joint": ((0, 0, 3.75), 1), "filtre": ((0, 0, 3.2), 2), "cafe": ((0, 0, 2.95), 3), "entonnoir": ((0, 0, 1.95), 4),
            "valve_bouton": ((-2.75, 0, 0), 2), "valve_ressort": ((-2.3, 0, 0), 3), "valve_bille": ((-1.95, 0, 0), 4), "valve_corps": ((-0.35, 0, 0), 5)})
SPIN = {n: (2, 1, (0, 0, 1), (UA, UB)) for n in HAUT}
SPIN["valve_corps"] = (0, -1, (-1, 0, 0), (2.0, 2.5))
FLY = {"joint": 2.08, "filtre": 2.18, "cafe": 2.28, "entonnoir": 2.4, "valve_bouton": 2.46, "valve_ressort": 2.52, "valve_bille": 2.58}
BACK = {"entonnoir": 4.5, "cafe": 4.56, "filtre": 4.63, "joint": 4.68, "valve_corps": 4.55, "valve_bille": 4.92, "valve_ressort": 5.0, "valve_bouton": 5.08}
E.explode(EXP, SPIN, Vector((1, 1, 1)), fly_start=lambda n, d: SPIN[n][3][1] if n in SPIN else FLY[n],
          back_start=lambda n, d: BACK.get(n, 4.75), w0=W0, breath=0.03)
E.spring_out("valve_ressort", 0, 0.18)
E.spring_events(("valve_ressort",))

# ───────── 2 · the cut (eclate.json → coupe) ─────────
E.cut(slide_cm=(0.3, -8.0, 0.8))
for n in E.SHELLS:                                             # once slid away, the front quarter hung blurred at the frame's edge
    E.khide(O["av_" + n], CUTF + 16, True); E.khide(O["av_" + n], UNCUTF, False)

# ───────── 3 · the instants of the gestures (s) ─────────
T_TUBE, T_PUCK, T_COL, T_OUT, T_BLOCK = 6.6, 7.7, 8.2, 9.1, 11.85   # the water climbs, wets the coffee, the column, the jug, blocked
T_OPEN, T_SHUT, T_STUCK, T_END = 13.9, 15.15, 15.35, 17.55           # the ball gives way, comes back, the scale locks it, the answer
P1, P2 = 18.5, 19.45                                              # the button pressed, twice


def level(t):
    """The water in the boiler (cm): under the valve, pushed down while the coffee rises, held by the blockage, filled again."""
    if t < T_TUBE: return 4.3
    if t < T_BLOCK: return 4.3 - 1.35 * (t - T_TUBE) / (T_BLOCK - T_TUBE)
    if t < T_END: return 2.95
    return 2.95 + 1.35 * smooth((t - T_END) / 0.7)


def press(t):
    """0 → 1: the pressure under the funnel (the colour and the glow of the gas)."""
    if t < 6.2: return 0.0
    if t < T_BLOCK: return 0.16 * smooth((t - 6.2) / 0.5)
    if t < T_OPEN: return 0.16 + 0.70 * smooth((t - T_BLOCK) / (T_OPEN - T_BLOCK))
    if t < T_SHUT: return 0.86 - 0.42 * smooth((t - T_OPEN) / 1.2)
    if t < T_END: return 0.44 + 0.56 * smooth((t - T_SHUT) / 1.3)
    return 1.0 - smooth((t - T_END) / 0.5)


# the valve: the ball gives way against its spring (3 mm), the spring shortens ; locked, it does not move ; the button goes in and back
RECUL = 0.30
SPL = 0.66
for f in range(CUTF + 1, N + 1):
    t = f / FPS
    b = RECUL * (ease_out((t - T_OPEN) / 0.22) if t < T_SHUT else 1 - ease_io((t - T_SHUT) / 0.16)) if t >= T_OPEN else 0.0
    if T_OPEN + 0.25 < t < T_SHUT: b -= 0.035 * (0.5 + 0.5 * math.sin(2 * math.pi * 3 * t))        # it breathes on the jet
    p = sum(0.24 * (smooth((t - q) / 0.14) if t < q + 0.16 else 1 - smooth((t - q - 0.16) / 0.24)) for q in (P1, P2) if q <= t < q + 0.42)
    kvec(O["valve_bille"], "location", f, L0["valve_bille"] + Vector((-b, 0, 0)) * CM)
    kvec(O["valve_bouton"], "location", f, L0["valve_bouton"] + Vector((p, 0, 0)) * CM)
    kvec(O["valve_ressort"], "location", f, L0["valve_ressort"] + Vector((p, 0, 0)) * CM)
    k(O["valve_ressort"], "scale", 0, f, (SPL - b - p) / SPL * CM)
# the coffee, packed: the puck squeezes down
for f, v in ((0, 1.0), (F(10.45), 1.0), (F(10.75), 0.86), (F(T_END), 0.86), (F(T_END + 0.4), 1.0)):
    k(O["dos_cafe"], "scale", 2, f, v * CM)
ev("eau_monte", T_TUBE, fin=T_PUCK, note="l'air chaud et la vapeur poussent l'eau dans le tube")
ev("eau_cafe", T_PUCK, fin=T_COL, note="l'eau traverse le café")
ev("cafe_monte", T_COL, fin=T_OUT, note="le café monte dans la colonne")
ev("cafe_coule", T_OUT, fin=T_BLOCK, note="il coule dans la carafe")
ev("cafe_tasse", 10.45, fin=10.75, note="le café, trop tassé, se resserre")
ev("sortie_bouchee", T_BLOCK, note="plus rien ne passe : la colonne se vide, le café rougit")
ev("pression_monte", T_BLOCK + 0.2, fin=T_OPEN, note="la pression monte sous l'entonnoir")
ev("valve_s_ouvre", T_OPEN, fin=T_OPEN + 0.22, note="la bille recule contre son ressort, la vapeur sort")
ev("valve_se_ferme", T_SHUT, fin=T_SHUT + 0.16, note="la bille revient sur son siège")
ev("valve_coincee", T_STUCK, fin=T_STUCK + 0.4, note="le tartre prend la bille : elle ne bouge plus")
ev("tremble", 16.1, fin=T_END, note="la pression n'a plus de sortie : la chaudière tremble")
for q in (P1, P2): ev("bouton_appuye", q, fin=q + 0.4, note="à froid : le bouton s'enfonce et revient")
ev("eau_sous_valve", T_END, fin=T_END + 0.7, note="l'eau est remise au niveau, sous la valve")


# ───────── the liquids and the gas: half bodies behind the cut plane, clipped by the level ─────────
def half(name, prof, y=0.02, a0=0.0, a1=math.pi, seg=72):
    """A half solid of revolution (profile: closed polygon in (r, z) cm), behind the cut plane."""
    me = bpy.data.meshes.new(name); bm = bmesh.new(); rings = []
    for i in range(seg + 1):
        a = a0 + (a1 - a0) * i / seg
        rings.append([bm.verts.new((r * math.cos(a), r * math.sin(a) + y, z)) for r, z in prof])
    m = len(prof)
    for ra, rb in zip(rings, rings[1:]):
        for j in range(m): bm.faces.new((ra[j], ra[(j + 1) % m], rb[(j + 1) % m], rb[j]))
    bm.faces.new(rings[0]); bm.faces.new(list(reversed(rings[-1])))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new(name, me); E.sc.collection.objects.link(o); o.scale = (CM,) * 3; o.visible_shadow = False
    return o


def out_of(nt): return next(n for n in nt.nodes if n.type == "OUTPUT_MATERIAL")


def over(nt, alpha, shader):
    """The surface seen through its own opacity."""
    tr = M.node(nt, "ShaderNodeBsdfTransparent", (600, 300)); mx = M.node(nt, "ShaderNodeMixShader", (800, 100))
    if hasattr(alpha, "is_output"): nt.links.new(alpha, mx.inputs[0])
    nt.links.new(tr.outputs[0], mx.inputs[1]); nt.links.new(shader, mx.inputs[2]); nt.links.new(mx.outputs[0], out_of(nt).inputs[0])
    return mx


def fluid(name, col, glow, *, clip=None, level_keys=None, hot=None, beads=0.0, bead_v=0.0, trans=1.0, dens=1.0, rough=0.05, cell=0.5):
    """A clear body: `glow` = emission; clip: "below" / "above" the keyed level; `hot` keys tint it to the signal and lift its glow."""
    m, nt, bsdf = M.new("F_" + name)
    geo = M.node(nt, "ShaderNodeNewGeometry", (-1800, 0)); xyz = M.node(nt, "ShaderNodeSeparateXYZ", (-1600, 0)); nt.links.new(geo.outputs["Position"], xyz.inputs[0])
    V = {key: M.node(nt, "ShaderNodeValue", (-1800, -300 - 100 * i)) for i, key in enumerate(("lv", "hot", "run"))}
    for v in V.values(): v.outputs[0].default_value = 0.0
    hv = V["hot"].outputs[0]
    a = M.math(nt, "MULTIPLY_ADD", hv, 0.75 if hot else 0.0, dens, clamp=True)
    if clip: a = M.math(nt, "MULTIPLY", a, M.math(nt, "LESS_THAN" if clip == "below" else "GREATER_THAN", xyz.outputs["Z"], V["lv"].outputs[0]))
    c = M.mix(nt, (*col, 1), (0.74, 0.020, 0.006, 1), hv)
    e = M.math(nt, "MULTIPLY_ADD", hv, 0.62 if hot else 0.0, glow)
    if beads:
        cx = M.node(nt, "ShaderNodeCombineXYZ", (-1100, -500))
        for i, ax_ in enumerate("XY"): nt.links.new(M.math(nt, "DIVIDE", xyz.outputs[ax_], cell * CM), cx.inputs[i])
        nt.links.new(M.math(nt, "ADD", M.math(nt, "DIVIDE", xyz.outputs["Z"], cell * CM), V["run"].outputs[0]), cx.inputs[2])
        vor = M.node(nt, "ShaderNodeTexVoronoi", (-900, -500)); vor.inputs["Scale"].default_value = 1.0; nt.links.new(cx.outputs[0], vor.inputs["Vector"])
        bd = M.math(nt, "SUBTRACT", 1.0, M.math(nt, "MULTIPLY", vor.outputs["Distance"], 4.5), clamp=True)
        e = M.math(nt, "MULTIPLY_ADD", bd, beads, e)
        c = M.mix(nt, c, (1.0, 0.86, 0.7, 1), M.math(nt, "MULTIPLY", bd, 0.7))
        if hot: a = M.math(nt, "MULTIPLY", M.math(nt, "MULTIPLY_ADD", bd, 0.8, 1.0), a, clamp=True)
    nt.links.new(c, bsdf.inputs["Base Color"]); nt.links.new(c, bsdf.inputs["Emission Color"]); nt.links.new(e, bsdf.inputs["Emission Strength"])
    bsdf.inputs["Transmission Weight"].default_value = trans; bsdf.inputs["Roughness"].default_value = rough; bsdf.inputs["IOR"].default_value = 1.33
    over(nt, a, bsdf.outputs[0])

    def kv(key, kk):
        for f, v in kk: k(nt, V[key].outputs[0].path_from_id() + ".default_value", 0, f, v, "LINEAR")
    if level_keys: kv("lv", [(f, v * CM) for f, v in level_keys])
    if hot: kv("hot", hot)
    if bead_v: kv("run", [(0, 0.0), (N, bead_v)])
    return m


def incut(o): E.khide(o, 0, True); E.khide(o, CUTF, False); E.khide(o, UNCUTF + 18, True)


SPAN = range(CUTF, UNCUTF + 20)
LV = [(f, level(f / FPS)) for f in SPAN]
HOT = [(f, press(f / FPS)) for f in SPAN]
RB = lambda z: 3.55 - (z - 0.62) * 0.47 / 5.23                # the boiler's inner radius
EAU = (0.42, 0.95, 0.72)
eau = half("eau", [(0.54, 0.40), (3.28, 0.40), (RB(0.62) - 0.01, 0.64), (RB(4.5) - 0.01, 4.5), (0.54, 4.5)])
eau.data.materials.append(fluid("eau", EAU, 0.16, clip="below", level_keys=LV, beads=0.35, bead_v=3.0, dens=0.92)); incut(eau)
eau_av = half("eau_av", [(0.54, 0.40), (3.28, 0.40), (RB(0.62) - 0.01, 0.64), (RB(1.48) - 0.01, 1.48), (0.54, 1.48)], y=0.0, a0=math.pi, a1=2 * math.pi)
eau_av.data.materials.append(fluid("eau_av", EAU, 0.16, dens=0.92)); incut(eau_av)
DISC = [(0.17, -0.012), (1.0, -0.012), (1.0, 0.0), (0.17, 0.0)]
surf = half("eau_surface", DISC)
surf.data.materials.append(fluid("eau_surface", (0.62, 1.0, 0.85), 0.75, dens=0.95)); incut(surf)
gaz = half("gaz", [(0.54, 1.5), (RB(1.5) - 0.02, 1.5), (RB(5.8) - 0.02, 5.8), (2.63, 5.8), (2.63, 5.33), (0.54, 4.58)], y=0.03)
gaz.data.materials.append(fluid("gaz", (0.80, 0.30, 0.10), 0.16, clip="above", level_keys=LV, hot=HOT, beads=1.1, bead_v=46.0, trans=0.0, dens=0.26, cell=0.62)); incut(gaz)


def tube_fluid(name, pts, r, fill, on, col=None, v=5.0):
    o, _ = E.flow_tube(name, pts, r, fill_keys=[(F(t), x) for t, x in fill], on_keys=[(F(t), x) for t, x in on], tm_keys=[(0, 0.0), (N, v * D)])
    if col: recolor(o.data.materials[0].node_tree, (0.55, 1.0, 0.8), col)
    incut(o); return o


tube_fluid("eau_tube", [(0, 0, 0.7), (0, 0, 5.55)], 0.37, [(0, 0), (T_TUBE, 0.0), (T_PUCK, 5.4), (T_END, 5.4), (T_END + 0.6, 3.6)], [(0, 1), (D, 1)])
CAFE = (0.36, 0.13, 0.04)
tube_fluid("cafe_colonne", [(0, 0, 7.62), (0, 0, 11.45)], 0.37, [(0, 0), (T_COL, 0.0), (T_OUT, 4.4), (D, 4.4)], [(0, 1), (T_BLOCK, 1), (T_BLOCK + 0.5, 0), (D, 0)], CAFE)
for sg in (-1, 1):
    tube_fluid(f"cafe_jet{sg}", [(0.3 * sg, 0, 11.3), (0.8 * sg, 0, 11.27), (1.05 * sg, 0, 10.95), (1.2 * sg, 0, 10.2), (1.28 * sg, 0, 8.8)], 0.13,
               [(0, 0), (T_OUT - 0.08, 0.0), (T_OUT + 0.3, 3.4), (D, 3.4)], [(0, 1), (T_BLOCK, 1), (T_BLOCK + 0.35, 0), (D, 0)], CAFE)
RC = lambda z: 2.93 + (z - 8.2) * 0.15
LC = [(f, 8.1 + 1.7 * smooth((f / FPS - T_OUT - 0.2) / (T_BLOCK - T_OUT))) for f in SPAN]
pool = half("cafe_carafe", [(0.86, 8.84), (2.5, 8.1), (2.93, 8.22), (RC(10.2), 10.2), (0.7, 10.2)])
pool.data.materials.append(fluid("cafe_carafe", (0.075, 0.026, 0.010), 0.16, clip="below", level_keys=LC, trans=0.0, rough=0.12)); incut(pool)
psurf = half("cafe_surface", DISC)
psurf.data.materials.append(fluid("cafe_surface", (0.30, 0.13, 0.045), 0.35, trans=0.0, rough=0.15)); incut(psurf)
E.khide(psurf, CUTF, True); E.khide(psurf, F(T_OUT + 0.35), False)
for o, lv, rad in ((surf, LV, lambda z: RB(z) - 0.02), (psurf, LC, lambda z: RC(max(z, 8.25)) - 0.03)):
    for f, z in lv:
        k(o, "location", 2, f, z * CM)
        for i in (0, 1): k(o, "scale", i, f, rad(z) * CM)


# ───────── the annotations: the push (chalk arrows on the water), the blocked coffee (red), the level's line (green) ─────────
def glowmat(name, col, strength, keys):
    m = M.emission("G_" + name, col, strength); nt = m.node_tree
    mx = over(nt, None, next(n for n in nt.nodes if n.type == "BSDF_PRINCIPLED").outputs[0])
    for t, v in keys: k(nt, mx.inputs[0].path_from_id() + ".default_value", 0, F(t), v)
    return m


def shown(o, a, b): E.khide(o, 0, True); E.khide(o, F(a), False); E.khide(o, F(b) + 1, True)


def flat(name, pts, y, mat, on):
    """A flat drawing in the cut plane (x, z cm)."""
    me = bpy.data.meshes.new(name); me.from_pydata([(x * CM, y * CM, z * CM) for x, z in pts], [], [tuple(range(len(pts)))]); me.update()
    o = bpy.data.objects.new(name, me); E.sc.collection.objects.link(o); me.materials.append(mat); o.visible_shadow = False
    shown(o, *on); return o


ma = glowmat("fleches", (1.0, 0.13, 0.03), 1.3, ((0, 0), (6.35, 0), (6.6, 0.95), (10.2, 0.95), (10.6, 0)))
for i, x in enumerate((-2.35, -1.3, 1.3, 2.35)):
    o = flat(f"fleche{i}", [(-0.11, 1.0), (0.11, 1.0), (0.11, 0.48), (0.33, 0.48), (0, 0), (-0.33, 0.48), (-0.11, 0.48)], -0.10, ma, (6.35, 10.6))
    k(o, "location", 0, 0, x * CM)
    for f in range(F(6.3), F(10.7)):
        t = f / FPS; k(o, "location", 2, f, (level(t) + 0.06 + 0.16 * (0.5 + 0.5 * math.cos(2 * math.pi * 1.25 * t))) * CM)
bouchon = half("bouchon", [(0.0, 6.42), (2.45, 6.42), (2.45, 6.93), (0.0, 6.93)], y=-0.03)
bouchon.data.materials.append(glowmat("bouchon", (1.0, 0.09, 0.02), 0.95, ((0, 0), (T_BLOCK - 0.05, 0), (T_BLOCK + 0.3, 0.9), (T_END - 0.1, 0.9), (T_END + 0.3, 0))))
shown(bouchon, T_BLOCK - 0.05, T_END + 0.35)
flat("niveau", [(-3.2, 4.28), (-0.56, 4.28), (-0.56, 4.40), (-3.2, 4.40)], -0.08,
     glowmat("niveau", (0.02, 1.0, 0.36), 1.6, ((0, 0), (T_END + 0.4, 0), (T_END + 0.8, 1), (19.6, 1), (19.8, 0))), (T_END + 0.4, 19.8))

# the scale that locks the ball: a pale crust around it
random.seed(4)
mt = M.paint("tartre", (0.72, 0.68, 0.58), rough=0.95)
for i in range(34):
    a = random.uniform(0, 2 * math.pi); u = random.uniform(-0.12, 0.42); r = random.uniform(0.29, 0.38)
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2, radius=random.uniform(0.05, 0.10) * CM, location=Vector((-3.62 - u, r * math.cos(a), ZV + r * math.sin(a))) * CM)
    o = bpy.context.object; o.data.materials.append(mt); s0 = [random.uniform(0.7, 1.3) for _ in range(3)]; d = random.uniform(0, 0.25)
    for t, v in ((T_STUCK + d, 0.01), (T_STUCK + d + 0.25, 1.0), (T_END, 1.0), (T_END + 0.25, 0.01)):
        for j in range(3): k(o, "scale", j, F(t), s0[j] * v)
    shown(o, T_STUCK + d, T_END + 0.25)

# the boiler trembles when nothing gives way any more (0.3 mm at the most)
for n, o in O.items():
    if not (n.startswith("dos_") or n in ("pommeau", "anse")): continue
    for f in range(F(16.0), F(T_END) + 1):
        t = f / FPS; g = 0.022 * smooth((t - 16.0) / 0.7) * (1 - smooth((t - T_END + 0.25) / 0.25))
        k(o, "location", 0, f, L0[n].x + g * CM * math.sin(2 * math.pi * 4.5 * t)); k(o, "location", 2, f, L0[n].z + 0.6 * g * CM * math.sin(2 * math.pi * 5.5 * t + 1))


# ───────── the steam: soft cards, a noise that travels ─────────
def steam(name, base, direction, normal, length, w0, w1, keys, strength=1.0, scale=2.2, speed=2.0, loop=False, col=(1.0, 0.93, 0.85)):
    """A plume from `base` (cm) along `direction`, its card facing `normal`; opacity keyed; loop: the noise runs through the loop's seam."""
    d = Vector(direction).normalized(); side = d.cross(Vector(normal).normalized()).normalized()
    me = bpy.data.meshes.new(name); nv = 24; vs, uv = [], []
    for i in range(nv + 1):
        v = i / nv; w = w0 + (w1 - w0) * v ** 0.8
        for u in (-1, 1): vs.append((Vector(base) + d * length * v + side * u * w) * CM); uv.append((u * 0.5 + 0.5, v))
    me.from_pydata(vs, [], [(2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2) for i in range(nv)])
    for key, j in (("u", 0), ("v", 1)): me.attributes.new(key, "FLOAT", "POINT").data.foreach_set("value", [q[j] for q in uv])
    o = bpy.data.objects.new(name, me); E.sc.collection.objects.link(o); o.visible_shadow = False
    m, nt, bsdf = M.new("V_" + name); me.materials.append(m)
    au = M.node(nt, "ShaderNodeAttribute", (-1800, 0)); au.attribute_name = "u"; av_ = M.node(nt, "ShaderNodeAttribute", (-1800, -200)); av_.attribute_name = "v"
    run = M.node(nt, "ShaderNodeValue", (-1800, -400)); on = M.node(nt, "ShaderNodeValue", (-1800, -500))
    cx = M.node(nt, "ShaderNodeCombineXYZ", (-1400, 0)); cx.inputs[2].default_value = sum(map(ord, name)) * 0.37
    nt.links.new(M.math(nt, "MULTIPLY", au.outputs["Fac"], scale * 0.8), cx.inputs[0])
    nt.links.new(M.math(nt, "SUBTRACT", M.math(nt, "MULTIPLY", av_.outputs["Fac"], scale), run.outputs[0]), cx.inputs[1])
    nz = M.node(nt, "ShaderNodeTexNoise", (-1200, 0), Scale=1.0, Detail=5.0, Roughness=0.55, Distortion=1.2); nt.links.new(cx.outputs[0], nz.inputs["Vector"])
    body = M.math(nt, "MULTIPLY", M.math(nt, "SUBTRACT", nz.outputs["Fac"], 0.36), 3.2, clamp=True)
    edge = M.math(nt, "SUBTRACT", 1.0, M.math(nt, "POWER", M.math(nt, "ABSOLUTE", M.math(nt, "MULTIPLY_ADD", au.outputs["Fac"], 2.0, -1.0)), 1.6), clamp=True)
    fade = M.math(nt, "MULTIPLY", M.math(nt, "POWER", M.math(nt, "SUBTRACT", 1.0, av_.outputs["Fac"], clamp=True), 1.2), M.math(nt, "MULTIPLY", av_.outputs["Fac"], 14.0, clamp=True))
    al = M.math(nt, "MULTIPLY", M.math(nt, "MULTIPLY", M.math(nt, "MULTIPLY", body, edge), fade), on.outputs[0], clamp=True)
    em = M.node(nt, "ShaderNodeEmission", (500, 200)); em.inputs[0].default_value = (*col, 1); em.inputs[1].default_value = strength
    over(nt, al, em.outputs[0])
    if loop: rk = [(0, 0.0), (F(3.0), 3.0 * speed), (F(3.0) + 1, -speed * (D - 3.0)), (N, 0.0)]
    else: rk = [(0, 0.0), (N, D * speed)]
    for f, v in rk: k(nt, run.outputs[0].path_from_id() + ".default_value", 0, f, v, "LINEAR")
    for t, v in keys: k(nt, on.outputs[0].path_from_id() + ".default_value", 0, F(t), v, "LINEAR")
    if not loop: shown(o, keys[1][0], keys[-1][0])
    return o


# the valve's jet: the steam leaves by the button's hole; two crossed cards
JET = ((0, 0), (T_OPEN + 0.05, 0), (T_OPEN + 0.18, 1.0), (T_SHUT - 0.05, 1.0), (T_SHUT + 0.25, 0.0))
steam("jet_a", (-5.2, 0, ZV), (-1, 0, 0.02), (-0.2, -1, 0.2), 6.0, 0.10, 1.15, JET, 7.0, 2.6, 5.0)
steam("jet_b", (-5.2, 0.05, ZV), (-1, 0, 0.10), (-0.2, -1, 0.2), 4.2, 0.08, 0.7, JET, 7.0, 2.2, 6.0)

# ───────── 4 · the light (the studio dims while the kitchen is there) ─────────
E.place_window(0.95, 1.5, 20.5, 21.2)
E.studio((0, 0, 7.0), key=42.0, rim=52.0, under=4.0)
for _L in list(bpy.data.lights):
    _e = _L.energy
    for f, v in ((0, 0.16 * _e), (E.IN0, 0.16 * _e), (E.IN1, _e), (E.OUT0, _e), (E.OUT1, 0.16 * _e), (N, 0.16 * _e)): k(_L, "energy", 0, f, v)

_bg = next(n for n in E.sc.world.node_tree.nodes if n.type == "BACKGROUND")   # and the HDRI with it: an evening kitchen, not a studio
for f, v in ((0, 0.20), (E.IN0, 0.20), (E.IN1, 0.24), (E.OUT0, 0.24), (E.OUT1, 0.20), (N, 0.20)): k(E.sc.world.node_tree, _bg.inputs["Strength"].path_from_id() + ".default_value", 0, f, v)

# a wide soft light from the lens's left: the flat aluminium facets have something to reflect while the stack is open
from sdb import lights as Lt
_fr = Lt.light("face", "AREA", Vector((-0.75, -0.80, 0.42)), aim=Vector((0, 0, 0.09)), energy=0.0, color=(1.0, 0.93, 0.84), size=0.7)
for t, v in ((0, 5.0), (1.0, 5.0), (1.7, 34.0), (5.4, 34.0), (6.3, 6.0), (20.4, 6.0), (20.9, 5.0), (22.0, 5.0)): k(_fr.data, "energy", 0, F(t), v)

# ───────── 5 · the place: the pot on the gas, in a kitchen, under the hood's warm light ─────────
ev("lieu_s_efface", E.IN0 / FPS, fin=E.IN1 / FPS, note="la cuisine passe en transparent")
ev("lieu_revient", E.OUT0 / FPS, fin=E.OUT1 / FPS)
fonte = E.place_mat("P_fonte", (0.022, 0.021, 0.02), 0.55, noise=0.08, detail=True)
inox = E.place_mat("P_inox", (0.55, 0.54, 0.52), 0.28, metal=1.0, noise=0.05)
tile = E.place_mat("P_faience", (0.045, 0.105, 0.085), 0.14, coat=0.4, noise=0.05)      # bottle-green tiles: the aluminium stands out on them
grout = E.place_mat("P_joint", (0.16, 0.15, 0.13), 0.9)
bois = E.place_mat("P_bois", (0.26, 0.125, 0.05), 0.45, noise=0.08)
email = E.place_mat("P_email", (0.68, 0.62, 0.52), 0.2, coat=0.5)
cuivre = E.aged_copper("P_cuivre")


def pbox(name, mat, xs, ys, zs, bev=0.0, seg=3, at=(0, 0, 0), rz=0.0):
    bpy.ops.mesh.primitive_cube_add(size=1, location=(0, 0, 0))
    o = bpy.context.object
    o.data.transform(Matrix.Translation(Vector([(a + b) / 2 for a, b in (xs, ys, zs)]) * CM) @ Matrix.Diagonal((*[(b - a) * CM for a, b in (xs, ys, zs)], 1)))
    o.location = Vector(at) * CM; o.rotation_euler = (0, 0, rz)
    if bev: b = o.modifiers.new("b", "BEVEL"); b.width = bev * CM; b.segments = seg
    return E.place(o, mat, name, smooth=bool(bev))


def lathe(name, mat, prof, loc, seg=72):
    me = bpy.data.meshes.new(name); bm = bmesh.new()
    rings = [[bm.verts.new(Vector((r * math.cos(2 * math.pi * i / seg), r * math.sin(2 * math.pi * i / seg), z)) * CM) for r, z in prof] for i in range(seg)]
    for ra, rb in zip(rings, rings[1:] + rings[:1]):
        for j in range(len(prof) - 1): bm.faces.new((ra[j], rb[j], rb[j + 1], ra[j + 1]))
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-6); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new(name, me); E.sc.collection.objects.link(o); o.location = Vector(loc) * CM
    return E.place(o, mat, name)


Y90 = (0, math.radians(90), 0)
YW = 24.0                                                       # the wall behind the hob
pbox("table_cuisson", inox, (-45, 45), (-22, YW - 2), (-4.6, -3.6), bev=0.3)
pbox("plan", bois, (-120, 120), (-26, YW), (-8.0, -4.6), bev=0.4)
for i, cxx in enumerate((0.0, 30.0)):                           # two burners; ours burns
    lathe(f"bruleur{i}", inox, [(0, -3.6), (4.4, -3.6), (4.2, -2.9), (3.3, -2.7), (3.3, -2.0), (0, -2.0)], (cxx, 0, 0))
    lathe(f"chapeau{i}", fonte, [(0, -2.0), (3.5, -2.0), (3.55, -1.75), (3.2, -1.45), (0, -1.4)], (cxx, 0, 0))
    for a in range(4):                                          # the cast-iron grate: four fingers and a frame
        pbox(f"doigt{i}{a}", fonte, (2.2, 13.5), (-0.45, 0.45), (-1.0, -0.05), bev=0.18, at=(cxx, 0, 0), rz=math.pi / 4 + a * math.pi / 2)
    for s in (-1, 1):
        pbox(f"cadre_x{i}{s}", fonte, (-10.5, 10.5), (9.9 * s - 0.5, 9.9 * s + 0.5), (-1.3, -0.1), bev=0.25, at=(cxx, 0, 0))
        pbox(f"cadre_y{i}{s}", fonte, (9.9 * s - 0.5, 9.9 * s + 0.5), (-10.4, 10.4), (-1.3, -0.1), bev=0.25, at=(cxx, 0, 0))
        for s2 in (-1, 1): E.cyl(f"pied{i}{s}{s2}", fonte, 0.7, 2.6, (cxx + 9.9 * s, 9.9 * s2, -2.4), verts=24)
pbox("mur", grout, (-90, 90), (YW, YW + 2), (-8, 90))
me = bpy.data.meshes.new("faience"); bm = bmesh.new()          # metro tiles, 15 × 7.5, one mesh
for r in range(11):
    for c in range(-5, 6):
        x0 = c * 15.3 + (7.65 if r % 2 else 0.0); z0 = -4.5 + r * 7.8
        for v in bmesh.ops.create_cube(bm, size=1.0)["verts"]: v.co = Vector((x0 + v.co.x * 15.0, YW - 0.3 + v.co.y * 0.8, z0 + 3.75 + v.co.z * 7.5)) * CM
bm.to_mesh(me); bm.free(); fo = bpy.data.objects.new("faience", me); E.sc.collection.objects.link(fo)
_bv = fo.modifiers.new("b", "BEVEL"); _bv.width = 0.35 * CM; _bv.segments = 3; E.place(fo, tile, "faience", smooth=False)
# what a kitchen has: a rail with its ladle and its spatula, a copper pan, a crock of wooden spoons, a cup waiting
E.cyl("barre", inox, 0.5, 120, (0, YW - 3.2, 27.0), rot=Y90)
lathe("casserole", cuivre, [(0, 0), (6.2, 0), (6.6, 0.4), (6.8, 6.8), (6.4, 6.8), (6.2, 0.6), (0, 0.6)], (-17.0, YW - 8.5, -3.5))
E.cyl("casserole_queue", cuivre, 0.55, 15, (-29.5, YW - 10.5, 1.9), rot=(0, math.radians(84), math.radians(12)))
for i, (x, l) in enumerate(((13.0, 13.0), (18.5, 12.0))): E.cyl(f"louche{i}", inox, 0.38, l, (x, YW - 3.4, 26.5 - l / 2), verts=24)
lathe("louche_bol", inox, [(0, -2.6), (1.8, -2.1), (3.0, -0.6), (3.2, 0.6), (3.05, 0.6), (2.8, -0.5), (0, -2.3)], (13.0, YW - 5.2, 13.6))
pbox("spatule", inox, (15.9, 21.1), (YW - 3.6, YW - 3.3), (6.8, 14.8), bev=0.14)
lathe("pot", email, [(0, 0), (4.6, 0), (4.9, 0.4), (5.0, 11.6), (5.2, 12.0), (4.8, 12.0), (4.6, 0.6), (0, 0.6)], (29.0, YW - 7.0, -3.6))
for i, (dx, dy, tx) in enumerate(((-1.5, 0, -8), (1.6, 0.5, 9), (0.2, -1.2, 2))):
    E.cyl(f"cuillere{i}", bois, 0.55, 22, (29.0 + dx * 1.6, YW - 7.0 + dy, 9.5), rot=(0, math.radians(tx), 0), verts=24)
lathe("tasse", email, [(0, 0), (2.0, 0), (2.4, 0.5), (3.4, 4.6), (3.15, 4.6), (2.2, 0.8), (0, 0.6)], (14.8, -13.5, -3.6))
E.place_done()
# the gas flames: blue, alive, licking the base (26 tongues round the burner; the periods divide the loop)
mf, nt, bsdf = M.new("P_flamme")
gz = M.node(nt, "ShaderNodeTexCoord", (-1400, 0)); sz = M.node(nt, "ShaderNodeSeparateXYZ", (-1200, 0)); nt.links.new(gz.outputs["Generated"], sz.inputs[0])
em = M.node(nt, "ShaderNodeEmission", (300, 0)); em.inputs[1].default_value = 5.0
nt.links.new(M.mix(nt, (0.03, 0.16, 1.0, 1), (0.22, 0.55, 1.0, 1), sz.outputs["Z"]), em.inputs[0])
lw = M.node(nt, "ShaderNodeLayerWeight", (0, 300)); lw.inputs[0].default_value = 0.35
op = M.node(nt, "ShaderNodeValue", (0, 500))
over(nt, M.math(nt, "MULTIPLY", M.math(nt, "MULTIPLY", M.math(nt, "MULTIPLY_ADD", lw.outputs["Facing"], 0.75, 0.22), M.math(nt, "SUBTRACT", 1.05, sz.outputs["Z"], clamp=True)), op.outputs[0], clamp=True), em.outputs[0])
for f, v in ((0, 1.0), (E.IN0, 1.0), (E.IN1 - 4, 0.0), (E.OUT0 + 4, 0.0), (E.OUT1, 1.0), (N, 1.0)): k(nt, op.outputs[0].path_from_id() + ".default_value", 0, f, v)
SEEN = [f for f in range(N + 1) if f <= E.IN1 or f >= E.OUT0]
for i in range(26):
    a = 2 * math.pi * i / 26; me = bpy.data.meshes.new(f"flamme{i}"); bm = bmesh.new()
    rr = [[bm.verts.new(Vector((r * math.cos(q * math.pi / 6), r * math.sin(q * math.pi / 6), z)) * CM) for q in range(12)] for z, r in ((0, 0.20), (0.35, 0.34), (0.9, 0.30), (1.5, 0.16), (2.1, 0.01))]
    for ra, rb in zip(rr, rr[1:]):
        for j in range(12): bm.faces.new((ra[j], ra[(j + 1) % 12], rb[(j + 1) % 12], rb[j]))
    bm.to_mesh(me); bm.free()
    for p in me.polygons: p.use_smooth = True
    o = bpy.data.objects.new(f"flamme{i}", me); E.sc.collection.objects.link(o); me.materials.append(mf); o.visible_shadow = False
    o.location = Vector((3.35 * math.cos(a), 3.35 * math.sin(a), -2.35)) * CM; o.rotation_euler = (0, math.radians(38), a)
    p1, p2 = (i * 2.399) % 6.28, (i * 4.1) % 6.28
    for f in SEEN:
        t = f / FPS; k(o, "scale", 2, f, 1.0 + 0.16 * math.sin(2 * math.pi * 74 * t / D + p1) + 0.10 * math.sin(2 * math.pi * 121 * t / D + p2), "LINEAR")
    E.khide(o, 0, False); E.khide(o, E.IN1, True); E.khide(o, E.OUT0, False)
# steam at the spout: something is already happening at image 0
o = steam("fumet", (-4.6, 0, 13.3), (-0.22, 0.05, 1), (-0.55, -0.83, 0.05), 11.0, 0.5, 2.6,
          ((0, 0.4), (0.95, 0.4), (1.5, 0.0), (20.5, 0.0), (21.3, 0.4), (22.0, 0.4)), 0.75, 2.4, 0.9, loop=True)
E.khide(o, 0, False); E.khide(o, E.IN1, True); E.khide(o, E.OUT0, False)

# ───────── 5 bis · the accident (23/12): the way out is blocked and the button is stuck — the pot lets go at its seam ─────────
# steam and coffee force their way between the boiler and the top, run down the facets onto the burner, the flames flare orange;
# the pot shakes. At the first and at the last second only: it goes with the kitchen. Every period divides the loop.
from mathutils.bvhtree import BVHTree
ev("joint_lache", 0.0, fin=1.3, note="la vapeur et le café sortent par le joint, la cafetière tremble")
ev("joint_relache", 20.75, fin=D, note="la même chose revient : la boucle")
T_FAR = [n for n in O if not n.startswith(("dos_", "av_"))]
def rage(t):
    return max(1 - smooth((t - 0.95) / 0.35), smooth((t - 20.75) / 0.45))
for f in [*range(0, F(1.35)), *range(F(20.72), N + 1)]:
    t = f / FPS; g = 0.040 * rage(t); w = lambda n_, p_: math.sin(2 * math.pi * n_ * t / D + p_)
    dx, dy, dz = g * (w(99, 0) + 0.5 * w(66, 1)) * 0.7, g * w(88, 2) * 0.4, g * (0.5 + 0.5 * w(77, 0.5)) * 0.9   # under 5 Hz: faster, it beats against the 30 images a second
    for n in T_FAR: kvec(O[n], "location", f, L0[n] + Vector((dx, dy, dz)) * CM)
    kvec(O["couvercle"], "location", f, L0["couvercle"] + Vector((dx, dy, dz + 0.16 * rage(t) * (0.5 + 0.5 * w(66, 0)))) * CM)
    kvec(O["pommeau"], "location", f, L0["pommeau"] + Vector((dx, dy, dz + 0.16 * rage(t) * (0.5 + 0.5 * w(66, 0)))) * CM)
moka = E.place_mat("P_coule", (0.030, 0.010, 0.004), 0.05, coat=1.0)
_dg = bpy.context.evaluated_depsgraph_get(); _dg.update()
_o = O["chaudiere"]; _mw = Matrix.LocRotScale(L0["chaudiere"], _o.rotation_euler, _o.scale)
BV = BVHTree.FromPolygons([_mw @ v.co for v in _o.data.vertices], [tuple(p.vertices) for p in _o.data.polygons])
def skin(a, z):
    """The boiler's surface (cm) at the angle a, the height z."""
    d = Vector((math.cos(a), math.sin(a), 0)); h = BV.ray_cast(Vector((d.x * 12, d.y * 12, z)) * CM, -d)
    return (h[0] / CM if h[0] else d * 4.2 + Vector((0, 0, z))), d
random.seed(11)
ZJ = 6.52                                                      # just under the ring
RUNS = [(-151, 0.24, 0.0), (-121, 0.42, 0.0), (-97, 0.18, 3.7), (-66, 0.36, 0.1), (-40, 0.21, 2.2)]
for i, (deg, r, zend) in enumerate(RUNS):
    a0 = math.radians(deg); ph = random.uniform(0, 6.28); pts = []
    for j in range(118):
        x_ = j / 117; z = ZJ - (ZJ - zend) * x_; p, d = skin(a0 + 0.022 * math.sin(z * 0.8 + ph) + 0.004 * math.sin(z * 2.7 + ph), z)
        w_ = r * (0.40 + 0.07 * math.sin(z * 1.1 + ph) + 0.22 * math.exp(-x_ * 9))         # thin, watery: it widens only where it leaves the joint
        w_ += r * 0.26 * math.exp(-((x_ - 0.955) / 0.035) ** 2)                               # the drop that hangs at its foot
        w_ *= math.sqrt(max(0.0, 1 - max(0.0, (x_ - 0.965) / 0.035) ** 2)) + 0.02
        pts.append((p + d * r * 0.04, w_))
    cu = bpy.data.curves.new(f"coule{i}", "CURVE"); cu.dimensions = "3D"; cu.bevel_depth = 1.0; cu.bevel_resolution = 8
    sp = cu.splines.new("POLY"); sp.points.add(117); sp.use_smooth = True
    for q, (p, rr) in zip(sp.points, pts): q.co = (*p, 1); q.radius = rr
    o = bpy.data.objects.new(f"coule{i}", cu); E.sc.collection.objects.link(o); o.scale = (CM,) * 3; cu.materials.append(moka); E.PLACE.append(o)
    for b in range(2):                                            # the beads that run down, then fall into the flames
        bpy.ops.mesh.primitive_uv_sphere_add(segments=40, ring_count=24, radius=r * 0.52 * CM); q = E.place(bpy.context.object, moka, f"goutte{i}{b}")
        per = D / (20 + (i * 3) % 5)
        for f in SEEN:
            u = ((f / FPS) / per + b * 0.5 + i * 0.37) % 1.0; x = u ** 1.5 * 117 * 1.18; j = min(int(x), 116)
            if x < 117: P = pts[j][0].lerp(pts[j + 1][0], x - j)
            else: P = pts[117][0] - Vector((0, 0, (x - 117) * 0.14))
            for c in range(3): k(q, "location", c, f, P[c] * CM, "LINEAR")
            k(q, "scale", 2, f, 2.6 if x < 117 else 1.5, "LINEAR")
mo, nt, bsdf = M.new("P_flamme_or")
gz = M.node(nt, "ShaderNodeTexCoord", (-1400, 0)); sz = M.node(nt, "ShaderNodeSeparateXYZ", (-1200, 0)); nt.links.new(gz.outputs["Generated"], sz.inputs[0])
em = M.node(nt, "ShaderNodeEmission", (300, 0)); em.inputs[1].default_value = 7.0
nt.links.new(M.mix(nt, (1.0, 0.42, 0.06, 1), (1.0, 0.13, 0.01, 1), sz.outputs["Z"]), em.inputs[0])
lw = M.node(nt, "ShaderNodeLayerWeight", (0, 300)); lw.inputs[0].default_value = 0.35
opo = M.node(nt, "ShaderNodeValue", (0, 500))
over(nt, M.math(nt, "MULTIPLY", M.math(nt, "MULTIPLY", M.math(nt, "POWER", M.math(nt, "SUBTRACT", 1.0, lw.outputs["Facing"], clamp=True), 1.4), M.math(nt, "POWER", M.math(nt, "SUBTRACT", 1.0, sz.outputs["Z"], clamp=True), 1.3)), opo.outputs[0], clamp=True), em.outputs[0])
for f, v in ((0, 1.0), (E.IN0, 1.0), (E.IN1 - 4, 0.0), (E.OUT0 + 4, 0.0), (E.OUT1, 1.0), (N, 1.0)): k(nt, opo.outputs[0].path_from_id() + ".default_value", 0, f, v)
for i in range(11):
    a = math.radians(-178 + i * 11.5); src = bpy.data.objects[f"flamme{i}"]
    o = bpy.data.objects.new(f"flamme_or{i}", src.data.copy()); E.sc.collection.objects.link(o); o.data.materials.clear(); o.data.materials.append(mo); o.visible_shadow = False
    o.location = Vector((3.9 * math.cos(a), 3.9 * math.sin(a), -2.3)) * CM; o.rotation_euler = (0, math.radians(30), a); s0 = 1.1 + 0.5 * ((i * 7) % 5) / 4
    for f in SEEN:
        t = f / FPS; w = 0.75 + 0.35 * math.sin(2 * math.pi * 66 * t / D + i * 2.4) + 0.25 * math.sin(2 * math.pi * 101 * t / D + i * 4.1)
        k(o, "scale", 2, f, s0 * max(0.25, w) * 1.5, "LINEAR")
        for c in (0, 1): k(o, "scale", c, f, 1.25, "LINEAR")
    E.khide(o, 0, False); E.khide(o, E.IN1, True); E.khide(o, E.OUT0, False)
# the coffee spurts out of the joint: four streams that arch and fall on the hob, made of drops close together at the mouth
gicle = E.place_mat("P_gicle", (0.050, 0.017, 0.005), 0.22, coat=0.35)
_prim = None
for i, (deg, R_, H_, r0) in enumerate(((-176, 6.2, 1.5, 0.20), (-143, 4.4, 1.0, 0.15), (-58, 4.6, 1.2, 0.16), (-6, 6.4, 1.7, 0.21))):
    a = math.radians(deg); d = Vector((math.cos(a), math.sin(a), 0)); b0, _ = skin(a, ZJ + 0.05); b0 = b0 + d * 0.05
    n_ = 64; per = D / 40                                          # one drop's life; 40 in the loop
    cu = bpy.data.curves.new(f"gicle_corps{i}", "CURVE"); cu.dimensions = "3D"; cu.bevel_depth = 1.0; cu.bevel_resolution = 8     # the body of the stream; the drops run in it, then leave it
    sp = cu.splines.new("POLY"); sp.points.add(47); sp.use_smooth = True
    for j, q in enumerate(sp.points):
        u = 0.66 * j / 47; q.co = (*(b0 + d * R_ * u + Vector((0, 0, 4 * H_ * u * (1 - u) - 6.6 * u * u))), 1); q.radius = r0 * (1.10 - 0.45 * u) * (1 - 0.8 * smooth((u - 0.40) / 0.26))
    o = bpy.data.objects.new(f"gicle_corps{i}", cu); E.sc.collection.objects.link(o); o.scale = (CM,) * 3; cu.materials.append(gicle); E.PLACE.append(o)
    for j in range(n_):
        if _prim is None:
            bpy.ops.mesh.primitive_uv_sphere_add(segments=20, ring_count=12, radius=CM); _prim = bpy.context.object.data
            for pg in _prim.polygons: pg.use_smooth = True
            q = bpy.context.object
        else:
            q = bpy.data.objects.new(f"gicle{i}_{j}", _prim); E.sc.collection.objects.link(q)
        if not _prim.materials: _prim.materials.append(gicle)
        E.PLACE.append(q); q.name = f"gicle{i}_{j}"
        sp_ = random.uniform(-1, 1); up_ = random.uniform(-1, 1); sz = random.uniform(0.7, 1.15); off = (j + random.uniform(-0.3, 0.3)) / n_
        q.rotation_euler = (0, 0, a)
        for f in [-1, *SEEN]:                                          # image -1: the first image has its motion blur
            t = f / FPS; u = (t / per + off) % 1.0
            wob = 0.22 * max(0.0, u - 0.55) * math.sin(2 * math.pi * 44 * t / D + i * 1.7 - 5 * u)                       # the stream sways
            P = b0 + d * (R_ * u * (1 + 0.12 * sp_ * u * u)) + Vector((-d.y, d.x, 0)) * ((0.62 * sp_ * u * u + wob) * u) + Vector((0, 0, 1)) * (4 * H_ * u * (1 - u) - 6.6 * u * u + 0.6 * up_ * u ** 3)
            for c in range(3): k(q, "location", c, f, P[c] * CM, "LINEAR")
            rr = r0 * sz * (0.82 + 0.18 * smooth((u - 0.38) / 0.2)) * (1.0 - 0.45 * u) * min(1, u / 0.03) * min(1, (1 - u) / 0.05)
            k(q, "rotation_euler", 1, f, -math.atan2(4 * H_ * (1 - 2 * u) - 13.2 * u, R_), "LINEAR")
            for c, m_ in ((0, 4.6 - 3.0 * smooth((u - 0.35) / 0.4)), (1, 0.95), (2, 0.95)): k(q, "scale", c, f, max(rr * m_, 1e-3), "LINEAR")
# the jets at the seam
FUITE = ((0, 1.0), (0.95, 1.0), (1.4, 0.0), (20.6, 0.0), (21.15, 1.0), (22.0, 1.0))
for i, (deg, ln, up, w1) in enumerate(((178, 7.5, 0.75, 1.5), (-8, 7.0, 0.8, 1.5))):
    a = math.radians(deg); d = Vector((math.cos(a), math.sin(a), 0)); b = d * 4.25 + Vector((0, 0, 6.72))
    for h in range(2):
        o = steam(f"fuite{i}{h}", b, d + Vector((0, 0, up + 0.12 * h)), (-0.20, -0.96, 0.16), ln * (1 - 0.3 * h), 0.12, w1 * (1 - 0.3 * h), FUITE, 1.3, 2.6 - 0.3 * h, 5.0 + h, loop=True, col=(1.0, 0.97, 0.93))
        E.khide(o, 0, False); E.khide(o, E.IN1, True); E.khide(o, E.OUT0, False)
# the lights of the kitchen: the hood's lamps (warm, on the pot and the tiles), a window on the left, the flames' blue
E.place_done()
E.place_light("hotte", "AREA", (0.10, 0.02, 0.62), (0.0, 0.05, 0.0), 3.2, (1.0, 0.78, 0.52), 0.22)
E.place_light("mur_l", "AREA", (-0.25, 0.10, 0.55), (-0.12, 0.24, 0.05), 8.0, (1.0, 0.93, 0.82), 0.4)
E.place_light("fenetre", "AREA", (-0.75, -0.55, 0.45), (0.0, 0.0, 0.07), 6.0, (1.0, 0.95, 0.87), 0.55)
# what the aluminium reflects: a flank of the room, low in front (the upper part leans down), a pale one high (the boiler leans up)
for nm_, lo_, ai_, e_, co_, si_ in (("reflet_bas", (0.05, -0.42, -0.02), (0.0, 0.0, 0.10), 1.0, (1.0, 0.80, 0.58), 0.30), ("reflet_haut", (0.35, -0.75, 0.70), (0.0, 0.0, 0.04), 4.0, (1.0, 0.88, 0.72), 0.55)):
    L_ = E.place_light(nm_, "AREA", lo_, ai_, e_, co_, si_); L_.visible_camera = False
E.place_light("flamme_l", "POINT", (0, 0, -0.012), None, 0.5, (0.25, 0.5, 1.0), 0.03)

# ───────── 6 · the camera: (time s, subject centre cm, direction subject → camera, frame height cm, subject on screen px) ─────────
# the kitchen is shot with a short lens, low and close; it lengthens to the film's 50 mm as the kitchen fades (as on the E01)
CANDS = {   # 23/12, second board: the silhouette first (spout, knob, black handle), a natural lens
    "A": ((0.9, 0, 7.75), (-0.20, -0.96, 0.16), 31, (520, 690), 40),
    "B": ((0.9, 0, 7.75), (-0.34, -0.92, 0.20), 30, (520, 695), 34),
    "C": ((0.9, 0, 7.75), (-0.08, -0.97, 0.26), 31, (520, 690), 50),
    "D": ((0.9, 0, 7.75), (-0.26, -0.96, 0.05), 30, (520, 695), 32),
}
C0 = CANDS[os.environ.get("E04_CAND", "C")]; LP = C0[4]
C00 = C0[:4]                    # a little higher: the grey line of the hook clears the foot
LENS_K = [(0.0, LP), (1.0, (LP + 50) / 2), (1.9, 50.0), (20.6, 50.0), (21.1, (LP + 50) / 2), (22.0, LP)]


def lens_at(t):
    for (ta, la), (tb, lb) in zip(LENS_K, LENS_K[1:]):
        if ta <= t <= tb: return la + (lb - la) * smooth((t - ta) / (tb - ta))
    return 50.0


def pose(t, c, d, hh, sp):
    L = lens_at(t); s = 50.0 / L
    return (t, c, d, hh * L / 50.0, (540 + (sp[0] - 540) * s, 960 + (sp[1] - 960) * s))


E.camera([
    pose(0.0, *C00),
    pose(1.0, (0.7, 0, 7.8), (-0.25, -0.95, 0.14), 29.5, (520, 705)),
    pose(1.9, (0.3, 0, 8.4), (-0.31, -0.94, 0.11), 32.5, (520, 700)),       # the top unscrews
    pose(2.9, (-0.3, 0, 10.1), (-0.32, -0.94, 0.13), 39, (510, 712)),      # the stack is open
    pose(3.6, (-0.6, 0, 9.6), (-0.26, -0.95, 0.16), 36.5, (510, 725)),
    pose(4.3, (-2.8, 0, 6.6), (-0.30, -0.93, 0.18), 24, (490, 665)),       # toward the valve: its ball, its spring, its button
    pose(5.3, (-1.2, 0, 7.0), (-0.28, -0.94, 0.20), 27, (500, 735)),       # it closes
    pose(6.2, (-0.3, 0, 7.2), (-0.22, -0.94, 0.24), 27.5, (490, 760)),     # the cut: the whole pot
    pose(7.4, (-0.2, 0, 6.4), (-0.20, -0.95, 0.22), 25, (490, 770)),       # ① the water pushed into the tube
    pose(9.2, (0.0, 0, 7.1), (-0.16, -0.95, 0.22), 26, (490, 760)),        # up through the coffee, into the jug
    pose(10.6, (-0.2, 0, 6.6), (-0.14, -0.96, 0.22), 24, (490, 770)),
    pose(11.8, (-0.6, 0, 5.6), (-0.18, -0.95, 0.22), 20, (480, 750)),    # ② the packed coffee, the pressure under it
    pose(13.2, (-3.2, 0, 5.0), (-0.24, -0.94, 0.20), 12, (600, 770)),    # ③ the valve in its wall
    pose(14.8, (-3.3, 0, 5.0), (-0.20, -0.95, 0.18), 12, (640, 770)),
    pose(17.05, (-0.2, 0, 7.0), (-0.24, -0.94, 0.20), 26, (490, 750)),      # locked: back, the whole pot with its red chamber, trembling
    pose(18.15, (-3.4, 0, 4.9), (-0.32, -0.92, 0.16), 14, (520, 600)),      # the answer: the button, the level under it
    pose(19.6, (-2.4, 0, 5.6), (-0.38, -0.91, 0.14), 19, (510, 650)),
    pose(20.7, (0.3, 0, 7.3), (-0.34, -0.93, 0.13), 27.5, (520, 745)),
    pose(22.0, *C00),
])
for f in range(N + 1):                                            # the kitchen stays readable behind the pot
    t = f / FPS
    k(E.cam.data, "lens", 0, f, lens_at(t), "LINEAR")
    w = max(1 - smooth(t / 1.6), smooth((t - 20.5) / 1.4))
    if w > 0: k(E.cam.data, "dof.aperture_fstop", 0, f, 9.0 + (16.0 - 9.0) * w, "LINEAR")

# ───────── anchors for the texts, events, or the render ─────────
E.finish(
    anchors={"chaudiere": ["chaudiere"], "entonnoir": ["entonnoir"], "cafe": ["cafe"], "cafe_coupe": ["dos_cafe"], "valve": VALVE,
             "bille": ["valve_bille"], "bouton": ["valve_bouton"], "carafe": ["carafe"]},
    motion={},
)
