# ÉCLATÉ E03 — La chasse d'eau : ce qui remplit le réservoir, et ce qui l'arrête tout seul (docs/recette-eclate.md ;
# pas à pas : docs/chaine-eclate.md). Les pièces viennent de Sculta (../sculta/*.sculta → *.glb, en cm) ; Blender ne fait que
# la lumière, la caméra, les matières, l'eau et l'animation. Le fond (halo) et les textes sont posés après.
#   blender -b -P eclate.py -- <kit/blender> <dossier> <sortie> <all|anchors|events|f1,f2,…> <échantillons> [draft]
# Axes : X = la largeur du réservoir, Z = le haut (0 : le dessous du réservoir), −Y = vers la caméra. 1 unité Sculta = 1 cm.
# Le film : un filet coule dans la cuvette (image 0) · le couvercle s'envole, la cuve s'ouvre, le robinet, le flotteur et le joint
# s'écartent · tu tires : le niveau tombe, le flotteur le suit, le robinet s'ouvre · la caméra plonge sur la membrane : le flotteur
# ferme le petit trou, l'eau s'accumule au-dessus, la membrane claque · le joint usé fuit, le niveau baisse, le robinet se rouvre ·
# le colorant passe dans la cuvette (dessinée à la craie) · les toilettes reviennent (la boucle).
# UNE SEULE FONCTION commande tout : level(t), le niveau de l'eau (cm). Le flotteur, le levier et la surface la lisent.
import bpy, bmesh, sys, math, os
from mathutils import Vector

sys.path.insert(0, sys.argv[sys.argv.index("--") + 1])
from sdb import materials as M, assets as A, eclate as EC
from sdb.eclate import Eclate, CM, VEILLE, SIGNAL, INK, ease_io, ease_out, smooth

# the matters of this object: every organ reads apart from the dark tank and from its neighbour
EC.BASE.update({
    "porcelaine": dict(color=(0.70, 0.70, 0.67), rough=0.14),
    "abs_gris": dict(color=(0.33, 0.37, 0.39), rough=0.45),
    "caoutchouc": dict(color=(0.016, 0.016, 0.018), rough=0.42),
    "marque": dict(color=(0.34, 0.33, 0.31), rough=0.2),    # our name, the tank's own porcelain: it stays lit when the tank steps back
    "jaune": dict(color=(0.80, 0.44, 0.06), rough=0.38),
})
EC.BRONZE = (0.050, 0.049, 0.049)   # the tank steps back behind its organs (white plastic on white porcelain: the trap of this object)
E = Eclate(sys.argv)
O, T, F, FPS, N, k, kvec, ev, D = E.O, E.T, E.F, E.FPS, E.N, E.k, E.kvec, E.ev, E.D
BLEU = (0.05, 0.22, 1.0)       # the food dye: a clean blue (never a red or an orange in a bowl)
X0 = -10.0                     # the valve's axis; the flush valve stands at x = 0
FULL, LOW = 22.0, 10.0         # the water level: 12 cm of a 34 × 14 cm tank ≈ 6 litres


def lerp_keys(keys, t, ease=smooth):
    if t <= keys[0][0]: return keys[0][1]
    for (a, va), (b, vb) in zip(keys, keys[1:]):
        if a <= t <= b: return va + (vb - va) * ease((t - a) / (b - a))
    return keys[-1][1]


# ───────── the story's clock (s) ─────────
OPEN, CUTV = 1.55, T["cut"]              # the tank's front leaves with the lid; the valve and the flush valve are cut at t.cut
TIRE = 5.75                              # you pull: the flap lifts, the water leaves
PILOTE, CLAQUE = 10.3, 12.62             # the float shuts the little hole; the membrane slams on its seat
FUITE = 14.0                             # the worn seal: a thread of water
COLOR = 17.9                            # the dye touches the water
UNCUT, CLOSE = T["uncut"], T["uncut"] + 0.45


def level(t):
    if t < TIRE + 0.1: return FULL
    if t < 7.05: return FULL + (LOW - FULL) * ease_io((t - TIRE - 0.1) / (6.95 - TIRE))
    if t < PILOTE: return LOW + (FULL - 0.08 - LOW) * (1 - (1 - (t - 7.05) / (PILOTE - 7.05)) ** 1.25)
    if t < CLAQUE: return FULL - 0.08 + 0.08 * (t - PILOTE) / (CLAQUE - PILOTE)
    if t < 16.5: return FULL - 2.6 * smooth((t - FUITE - 0.3) / (16.2 - FUITE))
    return min(FULL, FULL - 2.6 + 2.2 * smooth((t - 16.5) / 3.2))


def pilot(t):
    """How far the little hole is open (0 shut … 1): the float's finger leaves the lever as the level drops 0.6 cm."""
    return min(max((FULL - 0.08 - level(t)) / 0.55, 0.0), 1.0)


REOUVRE = next(f / FPS for f in range(F(FUITE), N) if pilot(f / FPS) >= 0.9)


def memb(t):
    """The membrane: 0 = on its seat, 1 = lifted by the network's water."""
    v = smooth((t - (TIRE + 0.38)) / 0.22)
    if t >= PILOTE: v = 1.0 - 0.12 * smooth((t - PILOTE) / (CLAQUE - PILOTE))        # it bends as the pressure builds above
    if t >= CLAQUE - 0.1: v = 0.88 * (1 - min((t - CLAQUE + 0.1) / 0.1, 1.0) ** 2)    # … and slams (3 images)
    if CLAQUE < t < CLAQUE + 0.4: v += 0.05 * math.exp(-9 * (t - CLAQUE)) * abs(math.sin(24 * (t - CLAQUE)))
    if t >= REOUVRE: v = smooth((t - REOUVRE) / 0.25)
    if t >= 19.9: v = 1 - smooth((t - 19.9) / 0.2)
    return v


# ───────── the organs: who is named when ─────────
E.organs({
    "flotteur": "flotteur", "robinet": "corps_robinet chapeau arrivee", "membrane": "membrane", "levier": "levier patin",
    "joint": "joint", "vidange": "siege clapet", "bouton": "bouton_g bouton_d",
    "corps": "reservoir couvercle", "marque": "marque",
})
E.materials(
    windows=[(1.75, CUTV, {"marque", "flotteur", "robinet", "membrane", "levier", "joint", "vidange"}),
             (CUTV, 6.9, {"marque", "flotteur", "robinet", "membrane", "levier", "joint", "vidange"}),
             (6.9, 8.4, {"flotteur", "robinet", "membrane", "levier", "joint", "vidange"}),      # our name goes back into the shadow before the plunge cuts it
             (8.4, 10.9, {"robinet", "membrane", "flotteur", "levier"}), (10.9, 13.2, {"robinet", "membrane", "levier"}),
             (13.2, 15.9, {"joint", "vidange"}),
             (15.9, 20.5, {"marque", "flotteur", "robinet", "membrane", "levier", "joint", "vidange"})],
    hatch={"dos_arrivee": 1}, gains=(0.74, 0.85),
)


def hatch(n, line, pitch=0.0036, sign=1, thick=0.16):
    """Hatch the section of a piece that is not brass (the engine only hatches brass): fine lines at 45°, as on a drawing."""
    nt = O["dos_" + n].material_slots[0].material.node_tree
    cb = next(x for x in nt.nodes if x.type == "BSDF_PRINCIPLED" and tuple(x.location) == (500, -500))
    src = cb.inputs["Base Color"].links[0].from_socket
    g = nt.nodes.new("ShaderNodeNewGeometry"); q = nt.nodes.new("ShaderNodeSeparateXYZ"); nt.links.new(g.outputs["Position"], q.inputs[0])
    d = M.math(nt, "MULTIPLY_ADD", q.outputs["Z"], float(sign), q.outputs["X"])
    ln = M.math(nt, "LESS_THAN", M.math(nt, "FRACT", M.math(nt, "DIVIDE", M.math(nt, "ADD", d, 5.0), pitch)), thick)
    nt.links.new(M.mix(nt, src, (*line, 1), ln), cb.inputs["Base Color"])


for n_, l_, s_, p_ in (("joint", (0.075, 0.073, 0.068), 1, 0.0040), ("membrane", (0.11, 0.105, 0.10), 1, 0.0034), ("clapet", (0.30, 0.29, 0.27), -1, 0.0040),
                       ("siege", (0.12, 0.135, 0.14), 1, 0.0040), ("corps_robinet", (0.36, 0.35, 0.33), -1, 0.0036), ("chapeau", (0.36, 0.35, 0.33), 1, 0.0036)):
    hatch(n_, l_, p_, s_)

# ───────── pivots ─────────
E.origin("levier", (X0 + 2, 0, 31.0)); E.origin("patin", (X0 + 2, 0, 31.0))     # both swing about the lever's pin
L0 = E.rest()
# the membrane bends: a shape key lifts its centre 0.75 cm, its rim stays pinched between the body and the cap
for n in ("membrane", "dos_membrane", "av_membrane"):
    o = O[n]; o.shape_key_add(name="Basis"); kb = o.shape_key_add(name="up"); mw = o.matrix_world.copy()
    inv = mw.inverted().to_3x3()
    for i, v in enumerate(o.data.vertices):
        w = mw @ v.co; r = math.hypot(w.x / CM - X0, w.y / CM)
        g = 1.0 if r < 1.35 else 1 - smooth((r - 1.35) / 1.3)
        kb.data[i].co = v.co + inv @ Vector((0, 0, 0.75 * g * CM))
    for f in range(N + 1): k(o.data.shape_keys, 'key_blocks["up"].value', 0, f, memb(f / FPS), "LINEAR")

# ───────── 1 · the opening: the lid leaves, then the valve rises off its column, the float drops, the seal comes out ─────────
EXP = {"levier": ((0, 0, 6.3), 0), "patin": ((0, 0, 5.4), 0), "chapeau": ((0, 0, 3.9), 1), "membrane": ((0, 0, 2.05), 2),
       "corps_robinet": ((0, 0, 0.2), 3), "flotteur": ((0, 0, -7.0), 3), "clapet": ((0, 0, 4.2), 1), "joint": ((0, 0, 1.9), 2)}
FLY = {"levier": 2.0, "patin": 2.06, "chapeau": 2.14, "membrane": 2.26, "corps_robinet": 2.36, "flotteur": 2.46, "clapet": 2.2, "joint": 2.4}
BACK = {"corps_robinet": 4.0, "membrane": 4.1, "chapeau": 4.2, "levier": 4.36, "patin": 4.34, "flotteur": 4.05, "joint": 4.12, "clapet": 4.26}
E.explode(EXP, {}, (1, 1, 1), fly_start=lambda n, d: FLY[n], back_start=lambda n, d: BACK[n], breath=0.04)
for n in ("couvercle", "bouton_g", "bouton_d"):
    for f in range(N + 1):
        t = f / FPS
        if t < OPEN: z = 0.0
        elif t < 2.55: z = 52 * ((t - OPEN) / 0.95) ** 2
        elif t < CLOSE - 0.1: z = 52.0
        else: z = 52 * (1 - ease_out((t - CLOSE + 0.1) / 0.9))
        kvec(O[n], "location", f, L0[n] + Vector((0, -10 * z / 52, z)) * CM)
    E.khide(O[n], 0, False); E.khide(O[n], F(2.6), True); E.khide(O[n], F(CLOSE - 0.1), False)
ev("couvercle_s_envole", OPEN, fin=2.5); ev("couvercle_se_pose", CLOSE + 0.45)


# ───────── 2 · the cut, in two times: the tank's front with the lid (OPEN), the organs at t.cut ─────────
def cut(shells, tc, tu, slide):
    keep = (E.SHELLS, E.T, E.FADE); n0 = len(E.EV)
    E.SHELLS, E.T = shells, dict(T, cut=tc, uncut=tu)
    E.FADE = {a: b for a, b in keep[2].items() if any(a.startswith(f"E_av_{s}_") for s in shells)}
    c, u = E.cut(slide_cm=slide)
    E.SHELLS, E.T, E.FADE = keep
    for s in shells: E.khide(O["av_" + s], c + 16, True); E.khide(O["av_" + s], u, False)   # gone once slid away
    return E.EV[n0:]


for e in cut(["reservoir"], OPEN, CLOSE, (0, -14, -3)): e["id"] = {"coupe": "cuve_s_ouvre", "coupe_refermee": "cuve_refermee"}[e["id"]]
cut([s for s in E.SHELLS if s != "reservoir"], CUTV, UNCUT, (0, -7, 0))

# ───────── 3 · the gestures: everything reads level(t) ─────────
OUT = math.radians(16.0)
for f in range(N + 1):
    t = f / FPS
    if t >= CUTV:
        kvec(O["flotteur"], "location", f, L0["flotteur"] + Vector((0, 0, level(t) - FULL)) * CM)
        for n in ("levier", "patin"): k(O[n], "rotation_euler", 1, f, OUT * pilot(t))
        # the flush: the flap and its seal lift, then come back on the seat
        up = 3.2 * (ease_out((t - TIRE) / 0.35) - smooth((t - 6.85) / 0.3))
        for n in ("clapet", "dos_clapet", "joint", "dos_joint"): kvec(O[n], "location", f, L0[n] + Vector((0, 0, up)) * CM)
ev("tu_tires", TIRE, note="le clapet se soulève, l'eau part"); ev("eau_partie", 7.05)
ev("clapet_retombe", 7.15, note="contact")
ev("robinet_s_ouvre", TIRE + 0.38, fin=TIRE + 0.6, note="le flotteur a lâché le levier : la membrane se soulève, l'eau entre")
ev("petit_trou_ferme", PILOTE, note="le doigt du flotteur pousse le levier : le patin ferme le petit trou")
ev("membrane_claque", CLAQUE, note="la pression de l'eau plaque la membrane sur son siège : contact, tout s'arrête")
ev("fuite", FUITE, fin=16.0); ev("robinet_se_rouvre", REOUVRE)
ev("trou_cercle", 8.9, note="le petit trou s'entoure de vert, le jet en sort"); ev("flotteur_remonte", 9.6, note="le flotteur entre dans le gros plan, porté par l'eau")
ev("cuvette_recoit", 16.9, note="le filet arrive dans la cuvette dessinée à la craie")
ev("colorant", COLOR, note="la première goutte touche l'eau"); ev("cuvette_se_colore", 19.35, fin=19.8)


# ───────── the water of the tank: a section, clear green, its surface at level(t); the dye spreads in it ─────────
def fade_mix(nt, shader_out, keys):
    """Mix a shader with transparent: 0 = clear, 1 = there (keys: frames)."""
    out = next(n for n in nt.nodes if n.type == "OUTPUT_MATERIAL")
    tr = nt.nodes.new("ShaderNodeBsdfTransparent"); mx = nt.nodes.new("ShaderNodeMixShader")
    nt.links.new(tr.outputs[0], mx.inputs[1]); nt.links.new(shader_out, mx.inputs[2]); nt.links.new(mx.outputs[0], out.inputs[0])
    if keys:
        p = mx.inputs[0].path_from_id() + ".default_value"
        for f, v in keys: k(nt, p, 0, f, v)
    return mx


def value(nt, keys, interp=None):
    nd = nt.nodes.new("ShaderNodeValue"); p = nd.outputs[0].path_from_id() + ".default_value"
    for f, v in keys: k(nt, p, 0, f, v, interp)
    return nd.outputs[0]


def show(o, a, b): E.khide(o, 0, True); E.khide(o, F(a), False); E.khide(o, F(b) + 1, True)


def box_obj(name, lo, hi, mat, bev=0.0):
    bpy.ops.mesh.primitive_cube_add(size=1, location=Vector([(a + b) / 2 for a, b in zip(lo, hi)]) * CM)
    o = bpy.context.object; o.name = name; o.scale = Vector([b - a for a, b in zip(lo, hi)]) * CM
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    if bev: b = o.modifiers.new("b", "BEVEL"); b.width = bev * CM; b.segments = 3
    if mat: o.data.materials.append(mat)
    return o


WON = ((0, 0.0), (F(4.75), 0.0), (F(5.25), 1.0), (F(CLOSE) + 6, 1.0), (F(CLOSE) + 16, 0.0))
wm, nt, bs = M.new("EAU")
geo = nt.nodes.new("ShaderNodeNewGeometry"); sx = nt.nodes.new("ShaderNodeSeparateXYZ"); nt.links.new(geo.outputs["Position"], sx.inputs[0])
lv = value(nt, [(f, level(f / FPS) * CM) for f in range(N + 1)], "LINEAR")
line = M.math(nt, "LESS_THAN", M.math(nt, "SUBTRACT", lv, sx.outputs["Z"]), 0.0028)                  # the waterline, bright
nz = M.node(nt, "ShaderNodeTexNoise", (-900, -500), Scale=14.0, Detail=5.0); nt.links.new(geo.outputs["Position"], nz.inputs["Vector"])
dist = nt.nodes.new("ShaderNodeVectorMath"); dist.operation = "DISTANCE"; dist.inputs[1].default_value = (0.09, 0, 0.215); nt.links.new(geo.outputs["Position"], dist.inputs[0])
rad = value(nt, ((0, -0.2), (F(COLOR), -0.02), (F(COLOR) + 10, 0.12), (F(19.05), 0.46), (N, 0.5)))
dye = M.math(nt, "MULTIPLY", M.math(nt, "ADD", M.math(nt, "SUBTRACT", rad, dist.outputs["Value"]), M.math(nt, "MULTIPLY_ADD", nz.outputs["Fac"], 0.24, -0.12)), 14.0, clamp=True)
col = M.mix(nt, (0.10, 0.62, 0.36, 1), (0.02, 0.10, 0.85, 1), dye)
deep = value(nt, ((0, 0.0), (F(13.0), 0.0), (F(13.8), 1.0), (F(15.9), 1.0), (F(16.7), 0.0)))       # behind the seal the water goes dark: the black rubber and the orange thread are what you see
col = M.mix(nt, col, (0.004, 0.055, 0.042, 1), deep)
nt.links.new(col, bs.inputs["Base Color"]); nt.links.new(M.mix(nt, col, (0.75, 1, 0.9, 1), line), bs.inputs["Emission Color"])
nt.links.new(M.math(nt, "MULTIPLY_ADD", line, 0.9, 0.16), bs.inputs["Emission Strength"])
bs.inputs["Roughness"].default_value = 0.45; bs.inputs["Specular IOR Level"].default_value = 0.15   # no square of studio light in the water
won = value(nt, WON)
fm = fade_mix(nt, bs.outputs[0], None)
nt.links.new(M.math(nt, "MULTIPLY", won, M.math(nt, "MAXIMUM", M.math(nt, "MULTIPLY_ADD", deep, 0.40, M.math(nt, "MULTIPLY_ADD", dye, 0.22, 0.40)), M.math(nt, "MULTIPLY", line, 0.95))), fm.inputs[0])
eau = box_obj("eau", (-16.85, 0.03, 1.02), (16.85, 6.95, 2.02), wm)
E.origin(eau, (0, 0, 1.02)); eau.visible_shadow = False
for f in range(N + 1): k(eau, "scale", 2, f, level(f / FPS) - 1.02, "LINEAR")
show(eau, 4.75, CLOSE + 0.6)

# the network's water in the valve: up the column, over the seat, down the spout — it stops when the membrane is shut
run = [0.0]
for f in range(N): run.append(run[-1] + 14.0 / FPS * memb(f / FPS))
TM = [(f, run[f]) for f in range(N + 1)]
UF = F(UNCUT)
Mk = [(f, min(1.0, memb(f / FPS) * 3)) for f in range(F(CUTV), UF + 4)] + [(UF + 12, 0.0)]


def tube(name, pts, r, on, tm=TM, fkeys=None, **kw):
    return E.flow_tube(name, pts, r, fill_keys=fkeys or [(0, 99.0)], on_keys=on, tm_keys=tm, **kw)[0]


o = tube("reseau", [(X0, 0, -4.9), (X0, 0, 27.45)], 0.76, ((0, 0.0), (F(4.95), 0.0), (F(5.3), 1.0), (UF + 4, 1.0), (UF + 12, 0.0)), fade_in=1.5); show(o, 4.95, UNCUT + 0.5)

def sombre_sous(o, z0, z1, keys, dark=(0.004, 0.030, 0.022, 1)):
    """The column goes dark below z1 (cm) while a line of text sits over it: white letters never lie on pale water."""
    nt_ = o.data.materials[0].node_tree
    out = next(n for n in nt_.nodes if n.type == "OUTPUT_MATERIAL"); src = out.inputs[0].links[0].from_socket
    g_ = nt_.nodes.new("ShaderNodeNewGeometry"); x_ = nt_.nodes.new("ShaderNodeSeparateXYZ"); nt_.links.new(g_.outputs["Position"], x_.inputs[0])
    r_ = nt_.nodes.new("ShaderNodeMapRange"); r_.interpolation_type = "SMOOTHSTEP"; nt_.links.new(x_.outputs["Z"], r_.inputs["Value"])
    for n_, v in (("From Min", z0 * CM), ("From Max", z1 * CM), ("To Min", 0.85), ("To Max", 0.0)): r_.inputs[n_].default_value = v
    em = nt_.nodes.new("ShaderNodeEmission"); em.inputs[0].default_value = dark; em.inputs[1].default_value = 1.0
    mx = nt_.nodes.new("ShaderNodeMixShader"); nt_.links.new(M.math(nt_, "MULTIPLY", r_.outputs["Result"], value(nt_, keys)), mx.inputs[0])
    nt_.links.new(src, mx.inputs[1]); nt_.links.new(em.outputs[0], mx.inputs[2]); nt_.links.new(mx.outputs[0], out.inputs[0])


sombre_sous(o, 21.0, 22.6, ((0, 0.0), (F(6.6), 0.0), (F(7.0), 1.0), (F(13.3), 1.0), (F(13.7), 0.0)))
ON = [(0, 0.0)] + Mk
for name, s, pts in (("nappe_g", -1, [(0.2, 27.75), (1.2, 27.72), (1.9, 27.45), (2.0, 26.6), (2.3, 25.78), (5.0, 25.75), (5.4, 25.4), (5.4, 8.0)]),
                     ("nappe_d", 1, [(0.2, 27.75), (1.2, 27.72), (1.85, 27.4), (1.9, 25.6)])):
    o = tube(name, [(X0 + s * a, 0, z) for a, z in pts], 0.46, ON); show(o, CUTV, UNCUT + 0.5)
# the little jet through the membrane's hole and out of the cap's: only while the float leaves it open
jet = [(0, 0.0)] + [(f, min(1.0, pilot(f / FPS) * 3) * min(1.0, memb(f / FPS) * 3)) for f in range(F(CUTV), UF + 4)] + [(UF + 12, 0.0)]
o = tube("petit_jet", [(X0, 0, 27.6), (X0, 0, 30.1), (X0 - 0.5, 0, 30.45), (X0 - 1.5, 0, 30.2), (X0 - 2.4, 0, 29.75)], 0.17, jet); show(o, CUTV, UNCUT + 0.5)
# the chamber above the membrane: the water spreads from the hole, green, then the pressure turns it red
cmat, cnt, cb = M.new("CHAMBRE")
g = cnt.nodes.new("ShaderNodeNewGeometry"); s = cnt.nodes.new("ShaderNodeSeparateXYZ"); cnt.links.new(g.outputs["Position"], s.inputs[0])
rr = M.math(cnt, "SQRT", M.math(cnt, "ADD", M.math(cnt, "POWER", M.math(cnt, "SUBTRACT", s.outputs["X"], X0 * CM), 2.0), M.math(cnt, "POWER", s.outputs["Y"], 2.0)))
R_ = value(cnt, ((0, -0.002), (F(PILOTE) + 2, -0.002), (F(11.75), 0.03), (F(REOUVRE), 0.03), (F(REOUVRE) + 6, -0.002)))
P_ = value(cnt, ((0, 0.0), (F(11.92), 0.0), (F(12.08), 1.0), (F(REOUVRE), 1.0), (F(REOUVRE) + 6, 0.0)))
pc = M.mix(cnt, (*VEILLE, 1), (1.0, 0.085, 0.012, 1), P_)
cnt.links.new(pc, cb.inputs["Base Color"]); cnt.links.new(pc, cb.inputs["Emission Color"])
cnt.links.new(M.math(cnt, "MULTIPLY_ADD", P_, 0.12, 0.35), cb.inputs["Emission Strength"]); cb.inputs["Roughness"].default_value = 0.1
fm = fade_mix(cnt, cb.outputs[0], None)
gr = cnt.nodes.new("ShaderNodeMapRange"); gr.interpolation_type = "SMOOTHSTEP"; cnt.links.new(rr, gr.inputs["Value"])
for nm_, v in (("From Min", 1.35 * CM), ("From Max", 2.65 * CM), ("To Min", 1.0), ("To Max", 0.0)): gr.inputs[nm_].default_value = v
mbv = value(cnt, [(f, memb(f / FPS) * 0.75 * CM) for f in range(N + 1)], "LINEAR")
boss = M.math(cnt, "MULTIPLY", M.math(cnt, "LESS_THAN", rr, 1.45 * CM), 0.24 * CM)
above = M.math(cnt, "GREATER_THAN", s.outputs["Z"], M.math(cnt, "ADD", M.math(cnt, "MULTIPLY_ADD", gr.outputs["Result"], mbv, 27.9 * CM), boss))
cnt.links.new(M.math(cnt, "MULTIPLY", M.math(cnt, "MULTIPLY", M.math(cnt, "MULTIPLY", M.math(cnt, "SUBTRACT", R_, rr), 400.0, clamp=True), 0.78), above), fm.inputs[0])
bpy.ops.mesh.primitive_cylinder_add(radius=2.66 * CM, depth=1.22 * CM, vertices=96, location=Vector((X0, 0, 28.46)) * CM)
ch = bpy.context.object; ch.name = "chambre"; ch.data.materials.append(cmat); ch.visible_shadow = False
bm = bmesh.new(); bm.from_mesh(ch.data)
bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=(0, -0.0002, 0), plane_no=(0, -1, 0), clear_outer=True)
bmesh.ops.holes_fill(bm, edges=[e for e in bm.edges if e.is_boundary]); bm.to_mesh(ch.data); bm.free()
show(ch, PILOTE, 19.9)
# the pressure, drawn: four arrows push the membrane down
am = M.emission("G_fleches", (1.0, 0.93, 0.85), 1.6)
for i, dx in enumerate((-1.75, 0.85, 1.75, -0.85)):
    bpy.ops.object.select_all(action="DESELECT")
    bpy.ops.mesh.primitive_cone_add(radius1=0.0, radius2=0.26 * CM, depth=0.42 * CM, vertices=32, location=(0, 0, 0))
    a = bpy.context.object; a.name = f"fleche{i}"; a.data.materials.append(am)
    bpy.ops.mesh.primitive_cylinder_add(radius=0.085 * CM, depth=0.4 * CM, location=(0, 0, 0.36 * CM)); b = bpy.context.object; b.data.materials.append(am)
    a.select_set(True); bpy.context.view_layer.objects.active = a; bpy.ops.object.join()
    t0 = 11.98 + 0.07 * i
    for f in range(F(t0), F(14.0) + 1):
        t = f / FPS; g_ = ease_out((t - t0) / 0.4) * (1 - smooth((t - 13.5) / 0.4))
        for c in range(3): k(a, "scale", c, f, max(g_, 0.01))
        dz = 0.75 * memb(t) * (1.0 if abs(dx) < 1.3 else 0.75)
        kvec(a, "location", f, Vector((X0 + dx, -0.25, 28.3 + 0.35 * (1 - g_) + dz * 0.45)) * CM)
    show(a, t0, 13.95)

# the flush: the tank's water leaves by the bottom
o = tube("chasse", [(0, 0, 4.4), (0, 0, -3), (0, 0, -4.8)], 1.9,
         ((0, 0.0), (F(TIRE) + 1, 0.0), (F(TIRE) + 4, 1.0), (F(6.75), 1.0), (F(7.1), 0.0)), tm=[(0, 0.0), (N, 22 * D)], fade_in=2.0); show(o, TIRE, 7.2)

# the leak: a thread through the worn seal, then all the way down the bowl's back wall
LEAK_IN = [(4.9, 0, 2.2), (3.6, 0, 2.24), (2.9, 0, 2.27), (2.35, 0, 2.2), (2.0, 0, 1.75), (1.92, 0, 1.0), (1.9, 0, -3.0)]      # under the worn side, over the lip, down the drain
BACK_WALL = [(1.5, -15.4, -4.0), (1.4, -16.4, -8.0), (1.2, -17.9, -12.0), (1.0, -20.0, -16.2), (0.9, -22.0, -20.0)]
WATER_Z = -16.2                         # the chalk bowl's water, a little higher than the real one: the colour is seen
LEAK_OUT = [(1.9, 0, -3.0), (1.9, 0, -6.0), (1.85, -1.6, -7.2), (1.7, -8.0, -7.6), (1.4, -16.6, -8.4), (1.2, -18.4, -12.0), (1.0, -21.5, WATER_Z)]
LTM = [(0, 0.0), (N, 9 * D)]


def core(name, pts, colour, w, on, grow, strength=2.0, wave=0.0, place=False):
    m = M.emission("A_" + name, colour, strength); nt_ = m.node_tree
    fade_mix(nt_, next(n for n in nt_.nodes if n.type in ("BSDF_PRINCIPLED", "EMISSION")).outputs[0], on)
    dense = [Vector(a).lerp(Vector(b), i / 6) for a, b in zip(pts, pts[1:]) for i in range(6)] + [Vector(pts[-1])]
    cu = bpy.data.curves.new(name, "CURVE"); cu.dimensions = "3D"; cu.bevel_depth = w * CM; cu.bevel_resolution = 3
    sp = cu.splines.new("NURBS"); sp.points.add(len(dense) - 1); sp.use_endpoint_u = True; sp.order_u = 4
    for i, (p_, q) in enumerate(zip(sp.points, dense)):
        u = i / (len(dense) - 1)
        p_.co = ((q.x + wave * (math.sin(5.1 * u + 0.6) + 0.45 * math.sin(13 * u))) * CM, q.y * CM, q.z * CM, 1)
        p_.radius = 1.0 if not wave else 1.25 - 0.55 * u + 0.28 * math.sin(17 * u + 1)
    o = bpy.data.objects.new(name, cu); E.sc.collection.objects.link(o); cu.materials.append(m); o.visible_shadow = False
    if grow:
        for f, v in grow: k(cu, "bevel_factor_end", 0, f, v)
    if place: E.PLACE.append(o)
    return o


ROUGE = [(0, 1.0)]
ROUGE_VIF, BLEU_VIF = (1.0, 0.085, 0.010), (0.02, 0.12, 1.0)
LON = ((0, 0.0), (F(FUITE) - 1, 0.0), (F(FUITE) + 2, 1.0), (F(20.5), 1.0), (F(20.9), 0.0))
o = tube("fuite_dedans", LEAK_IN, 0.17, LON, tm=LTM, fkeys=[(0, 0.0), (F(FUITE), 0.0), (F(FUITE) + 14, 9.5)], hot_keys=ROUGE, fade_in=1.4); show(o, FUITE, 21.0)
o = tube("fuite_dehors", LEAK_OUT, 0.34, LON, tm=LTM, fkeys=[(0, 0.0), (F(15.8), 0.0), (F(15.95), 3.5), (F(16.9), 40.0)], hot_keys=ROUGE); show(o, FUITE, 21.0)

# the close-up's own thread: it goes on falling in the drain drawn in chalk
CHUTE = [(1.9, 0, -2.6), (1.9, 0, -4.1)]; CON = ((0, 0.0), (F(FUITE), 0.0), (F(FUITE) + 2, 1.0), (F(15.8), 1.0), (F(16.05), 0.0))
o = tube("fuite_chute", CHUTE, 0.17, CON, tm=LTM, fkeys=[(0, 0.0), (F(FUITE) + 11, 0.0), (F(FUITE) + 21, 3.6)], hot_keys=ROUGE); show(o, FUITE, 16.05)
show(core("ame_fuite_chute", CHUTE, ROUGE_VIF, 0.14, CON, ((0, 0.0), (F(FUITE) + 11, 0.0), (F(FUITE) + 21, 1.0)), 1.1), FUITE + 0.3, 16.05)


def bluish(o):
    """The same tube, tinted by the dye: its cold tint becomes blue."""
    for nd in o.data.materials[0].node_tree.nodes:
        if nd.type == "MIX":
            for s_ in nd.inputs:
                if s_.type == "RGBA" and tuple(round(c, 2) for c in s_.default_value[:3]) == (0.55, 1.0, 0.8): s_.default_value = (0.05, 0.25, 1.0, 1)


BON = ((0, 0.0), (F(18.3), 0.0), (F(18.4), 1.0), (F(20.5), 1.0), (F(20.9), 0.0))
o = tube("teinte_dedans", LEAK_IN, 0.32, BON, tm=LTM, fkeys=[(0, 0.0), (F(18.4), 0.0), (F(18.75), 9.5)]); bluish(o); show(o, 18.3, 21.0)
o = tube("teinte_dehors", LEAK_OUT, 0.5, BON, tm=LTM, fkeys=[(0, 0.0), (F(18.65), 0.0), (F(19.45), 40.0)]); bluish(o); show(o, 18.3, 21.0)

gin, gout = ((0, 0.0), (F(FUITE), 0.0), (F(FUITE) + 14, 1.0)), ((0, 0.0), (F(15.8), 0.0), (F(15.95), 0.09), (F(16.9), 1.0))
bin_, bout = ((0, 0.0), (F(18.4), 0.0), (F(18.75), 1.0)), ((0, 0.0), (F(18.65), 0.0), (F(19.45), 1.0))
show(core("ame_fuite_in", LEAK_IN[1:], ROUGE_VIF, 0.14, LON, gin, 1.1), FUITE, 21.0); show(core("ame_fuite_out", LEAK_OUT, ROUGE_VIF, 0.28, LON, gout, 1.1), 15.8, 21.0)
show(core("ame_bleu_in", LEAK_IN, BLEU_VIF, 0.2, BON, bin_), 18.3, 21.0); show(core("ame_bleu_out", LEAK_OUT, BLEU_VIF, 0.34, BON, bout), 18.3, 21.0)

# the opened view leaks too, as in the bowl a second before: a thread falls from the worn side of the seal through the drain
XON = ((0, 0.0), (F(2.75), 0.0), (F(2.95), 1.0), (F(3.98), 1.0), (F(4.1), 0.0))
XP = [(1.55, -1.15, 4.9), (1.55, -1.12, 1.0), (1.55, -1.1, -6.8)]
o = tube("fuite_ouverte", XP, 0.36, XON, tm=LTM, fkeys=[(0, 0.0), (F(2.75), 0.0), (F(3.2), 13.0)], hot_keys=ROUGE); show(o, 2.75, 4.12)
show(core("ame_fuite_ouverte", XP, ROUGE_VIF, 0.33, XON, ((0, 0.0), (F(2.75), 0.0), (F(3.2), 1.0)), 1.1), 2.75, 4.12)

# the dye: three drops fall into the open tank
bm_ = M.emission("COLORANT", BLEU, 1.6)
for i, (t0, x) in enumerate(((COLOR, 9.0), (COLOR + 0.17, 9.4), (COLOR + 0.34, 8.8))):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=0.95 * CM, segments=32, ring_count=16)
    d = bpy.context.object; d.name = f"colorant{i}"; d.data.materials.append(bm_); d.scale = (1, 1, 1.5)
    for p in d.data.polygons: p.use_smooth = True
    for f in range(F(t0) - 16, F(t0) + 1):
        u = t0 - f / FPS; kvec(d, "location", f, Vector((x, 0, 21.0 + 62.0 * u + 38.0 * u * u)) * CM)
    show(d, t0 - 16 / FPS, t0)

# ───────── the bowl: one skin, from the foot up over the rim and down to the water (rings: z, half width, half length, centre y) ─────────
OUTER = [(-41, 11, 19, -21), (-39.5, 11, 19, -21), (-30, 10.5, 18, -23), (-20, 13, 18.5, -28), (-11, 16.6, 20.6, -33), (-5, 18.4, 21.8, -34.2), (-2.2, 18.6, 22, -34.2), (-1.0, 18.0, 21.4, -34.2)]
INNER = [(-1.0, 15.4, 18.8, -34.2), (-2.0, 15.0, 18.4, -34.2), (-4, 15.6, 18.9, -34.2), (-8, 14.8, 17.6, -33.8), (-12, 12.6, 14.8, -32.6), (-16.2, 9.4, 11.0, -31.0), (-20, 6.6, 7.6, -29.6), (-25, 5.0, 5.4, -28.6)]


def ring_pts(z, a, b, cy, n=64):
    out = []
    for j in range(n):
        th = 2 * math.pi * j / n; c, s_ = math.cos(th), math.sin(th)
        e = 0.88 if s_ > 0 else 1.0                          # squarer toward the hinges
        out.append(Vector((a * math.copysign(abs(c) ** e, c), cy + b * math.copysign(abs(s_) ** e, s_), z)))
    return out


def lofted(name, rings, close=False):
    me = bpy.data.meshes.new(name); bm = bmesh.new()
    vs = [[bm.verts.new(p * CM) for p in ring_pts(*r)] for r in rings]
    n = len(vs[0]); pairs = list(zip(vs, vs[1:])) + ([(vs[-1], vs[0])] if close else [])
    for a, b in pairs:
        for j in range(n): bm.faces.new((a[j], a[(j + 1) % n], b[(j + 1) % n], b[j]))
    if not close: bm.faces.new(vs[-1])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:]); bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new(name, me); E.sc.collection.objects.link(o)
    m = o.modifiers.new("s", "SUBSURF"); m.levels = 2; m.render_levels = 2
    return o


# the same bowl drawn in chalk, for the leak and the dye (an organ never works without its place)
CHALK_ON = ((0, 0.0), (F(16.0), 0.0), (F(16.7), 1.0), (F(20.55), 1.0), (F(21.2), 0.0))
ck = M.emission("CRAIE", INK, 0.62); fade_mix(ck.node_tree, next(n for n in ck.node_tree.nodes if n.type in ("BSDF_PRINCIPLED", "EMISSION")).outputs[0], CHALK_ON)


def chalk(name, pts, closed=False, w=0.16, mat=None, a=16.0, b=21.2):
    cu = bpy.data.curves.new(name, "CURVE"); cu.dimensions = "3D"; cu.bevel_depth = w * CM; cu.bevel_resolution = 2
    sp = cu.splines.new("POLY"); sp.points.add(len(pts) - 1); sp.use_cyclic_u = closed
    for p_, q in zip(sp.points, pts): p_.co = (*(Vector(q) * CM), 1)
    o = bpy.data.objects.new(name, cu); E.sc.collection.objects.link(o); cu.materials.append(mat or ck); o.visible_shadow = False
    show(o, a, b); return o


def at(r, th): return Vector((r[1] * math.cos(th), r[3] + r[2] * math.sin(th), r[0]))


chalk("c_bord", ring_pts(*OUTER[-1]), True, 0.17); chalk("c_bord2", ring_pts(*INNER[0]), True, 0.1); chalk("c_eau", ring_pts(*INNER[5]), True, 0.12)
chalk("c_fond", ring_pts(*INNER[6]), True, 0.1)
for i, th in enumerate((math.radians(160), math.radians(-20))): chalk(f"c_in{i}", [at(r, th) for r in INNER[2:7]], w=0.12)       # its two sides, nothing else
# the drain under the seat, and the part of the seal that is gone: chalk, only for the close-up
ck2 = M.emission("CRAIE2", INK, 0.75)
fade_mix(ck2.node_tree, next(n for n in ck2.node_tree.nodes if n.type in ("BSDF_PRINCIPLED", "EMISSION")).outputs[0], ((0, 0.0), (F(13.7), 0.0), (F(14.1), 1.0), (F(15.7), 1.0), (F(16.2), 0.0)))
for i, x in enumerate((-2.7, 2.7)): chalk(f"c_tuyau{i}", [(x, 0, -2.9), (x, 0, -4.4)], w=0.045, mat=ck2, a=13.7, b=16.2)
GONE = [(1.6, 2.6), (1.6, 2.0), (3.5, 2.0), (3.62, 2.12), (3.62, 2.85)]
for i, (p0, p1) in enumerate(zip(GONE, GONE[1:])):
    L_ = math.dist(p0, p1); nb = max(1, round(L_ / 0.3))
    for j in range(nb):
        q = [tuple(p0[c] + (p1[c] - p0[c]) * (j + u) / nb for c in (0, 1)) for u in (0.0, 0.55)]
        chalk(f"c_use{i}_{j}", [(x, -0.32, z) for x, z in q], w=0.032, mat=ck2, a=13.7, b=16.2)
# the water in the chalk bowl: green, then the dye arrives
dm, dnt, db = M.new("EAU_CUVETTE")
tint = value(dnt, ((0, 0.0), (F(19.3), 0.0), (F(19.75), 1.0)))
dc = M.mix(dnt, (*VEILLE, 1), (0.03, 0.18, 1.0, 1), tint)
dnt.links.new(dc, db.inputs["Base Color"]); dnt.links.new(dc, db.inputs["Emission Color"]); db.inputs["Emission Strength"].default_value = 0.55; db.inputs["Roughness"].default_value = 0.1
fade_mix(dnt, db.outputs[0], tuple((f, v * 0.75) for f, v in CHALK_ON))


def disc(name, r, mat):
    me = bpy.data.meshes.new(name); bm = bmesh.new(); bm.faces.new([bm.verts.new(p * CM) for p in ring_pts(*r)]); bm.normal_update(); bm.to_mesh(me); bm.free()
    if me.polygons[0].normal.z < 0: me.flip_normals()
    o = bpy.data.objects.new(name, me); E.sc.collection.objects.link(o); o.data.materials.append(mat); return o


o = disc("eau_craie", INNER[5], dm); o.visible_shadow = False; show(o, 16.0, 21.2)

# ───────── 4 · the light: the studio at the tank's size; low while the real room is there ─────────
E.place_window(0.9, 1.5, 20.45, 21.25)
E.studio((-2, 0, 17), strength=0.16, key=21.0, rim=46.0, under=2.5)
bpy.data.objects["cle"].location = Vector((-0.95, -0.42, 0.80))                     # the key comes from the side: it models the parts, it does not flatten them
from sdb import lights as Lt
Lt.light("lisere", "AREA", Vector((0.16, 0.42, 0.78)), aim=Vector((-0.04, 0, 0.22)), energy=16.0, color=(0.80, 0.90, 1.0), size=0.25)       # behind and above the tank: a cool edge on every part
Lt.light("rasant", "AREA", Vector((0.068, 0.050, 0.41)), aim=Vector((0.068, 0.069, 0.29)), energy=0.22, color=(1.0, 0.90, 0.76), size=0.05)   # it rakes our name on the back wall


def two_states(idb, path, room, solo):
    for f, v in ((0, room), (E.IN0, room), (E.IN1, solo), (E.OUT0, solo), (E.OUT1, room), (N, room)): k(idb, path, 0, f, v)


for _L in list(bpy.data.lights): two_states(_L, "energy", 0.0, _L.energy)
for _n in E.sc.world.node_tree.nodes:
    if _n.type == "BACKGROUND" and _n.inputs["Strength"].default_value > 0.1 and _n.inputs["Color"].is_linked:
        two_states(E.sc.world.node_tree, _n.inputs["Strength"].path_from_id() + ".default_value", 0.05, _n.inputs["Strength"].default_value)
# a small lamp for the seal: it sits deep in the tank, under the water
_fl = bpy.data.lights.new("fill_joint", "AREA"); _fl.energy = 0.0; _fl.size = 0.06; _fl.color = (1.0, 0.93, 0.85)
_fo = bpy.data.objects.new("fill_joint", _fl); E.sc.collection.objects.link(_fo); _fo.location = Vector((8, -26, 8)) * CM
_fo.rotation_euler = (Vector((1, 0, 2)) * CM - _fo.location).to_track_quat("-Z", "Y").to_euler()
for f, v in ((0, 0.0), (F(13.0), 0.0), (F(14.0), 0.5), (F(16.0), 0.5), (F(16.8), 0.0)): k(_fl, "energy", 0, f, v)

# while it is open: a wash on the tank's inner wall, low on the right — the black seal and the grey cage stand out on it
_wl = bpy.data.lights.new("fond_cuve", "AREA"); _wl.energy = 0.0; _wl.size = 0.3; _wl.color = (1.0, 0.90, 0.78)
_wo = bpy.data.objects.new("fond_cuve", _wl); E.sc.collection.objects.link(_wo); _wo.location = Vector((42, -40, 20)) * CM
_wo.rotation_euler = (Vector((1, 7, 8)) * CM - _wo.location).to_track_quat("-Z", "Y").to_euler()
for f, v in ((0, 0.0), (F(1.7), 0.0), (F(2.4), 2.4), (F(4.6), 2.4), (F(5.4), 0.0)): k(_wl, "energy", 0, f, v)

# ───────── 5 · the place: the toilets at night, the light left on, a thread of water in the bowl ─────────
ev("lieu_s_efface", E.IN0 / FPS, fin=E.IN1 / FPS, note="les toilettes passent en transparent, la lampe s'éteint")
ev("lieu_revient", E.OUT0 / FPS, fin=E.OUT1 / FPS)


def tiles(name, axes, w, h, col, grout, rough, offset=0.5):
    m, nt_, b = M.new(name)
    g = nt_.nodes.new("ShaderNodeNewGeometry"); s_ = nt_.nodes.new("ShaderNodeSeparateXYZ"); c = nt_.nodes.new("ShaderNodeCombineXYZ")
    nt_.links.new(g.outputs["Position"], s_.inputs[0]); nt_.links.new(s_.outputs[axes[0]], c.inputs[0]); nt_.links.new(s_.outputs[axes[1]], c.inputs[1])
    br = nt_.nodes.new("ShaderNodeTexBrick"); br.offset = offset; br.inputs["Scale"].default_value = 1.0
    br.inputs["Brick Width"].default_value = w * CM; br.inputs["Row Height"].default_value = h * CM; br.inputs["Mortar Size"].default_value = 0.0018; br.inputs["Mortar Smooth"].default_value = 0.3
    br.inputs["Color1"].default_value = (*col, 1); br.inputs["Color2"].default_value = (*[v * 0.72 for v in col], 1); br.inputs["Mortar"].default_value = (*grout, 1)
    nt_.links.new(c.outputs[0], br.inputs["Vector"]); nt_.links.new(br.outputs["Color"], b.inputs["Base Color"])
    nt_.links.new(M.math(nt_, "MULTIPLY_ADD", br.outputs["Fac"], 0.55, rough), b.inputs["Roughness"])
    bp = nt_.nodes.new("ShaderNodeBump"); bp.inputs["Distance"].default_value = 0.0015; bp.inputs["Strength"].default_value = 0.8; bp.invert = True
    nt_.links.new(br.outputs["Fac"], bp.inputs["Height"]); nt_.links.new(bp.outputs[0], b.inputs["Normal"])
    return E.place_fade(m)


porc = E.place_mat("P_porcelaine", (0.72, 0.72, 0.69), 0.10)
bois = E.place_mat("P_bois", (0.075, 0.028, 0.012), 0.34, coat=0.35, noise=0.05)          # a varnished wooden seat: it reads on the white
chrome = E.place_mat("P_chrome", (0.85, 0.86, 0.87), 0.12, metal=1.0)
tresse = E.place_mat("P_tresse", (0.5, 0.5, 0.5), 0.35, metal=1.0)
papier = E.place_mat("P_papier", (0.78, 0.76, 0.71), 0.95)
carton = E.place_mat("P_carton", (0.3, 0.2, 0.12), 0.9)
mur = tiles("P_mur", ("X", "Z"), 20, 10, (0.016, 0.052, 0.058), (0.10, 0.11, 0.105), 0.10)
sol = tiles("P_sol", ("X", "Y"), 10, 10, (0.10, 0.095, 0.085), (0.03, 0.03, 0.03), 0.28, offset=0.0)
Y90, X90 = (0, math.radians(90), 0), (math.radians(90), 0, 0)


def flat(name, mat, lo, hi, bev=0.0):
    return E.place(box_obj(name, lo, hi, None, bev), mat, name, smooth=bool(bev))


E.place(lofted("cuvette", OUTER + INNER), porc, "cuvette")
flat("socle", porc, (-8.2, -14.2, -9.5), (8.2, 7.8, -0.15), 1.6); flat("socle2", porc, (-7.4, -14.2, -41), (7.4, 7.0, -8), 1.6)
E.place(lofted("abattant", [(-0.6, 18.3, 21.6, -34.2), (0.5, 18.7, 22.0, -34.2), (1.5, 18.2, 21.5, -34.2), (1.7, 16.0, 19.2, -34.2), (1.2, 13.6, 16.6, -34.2), (0.2, 13.0, 16.0, -34.2), (-0.5, 13.4, 16.4, -34.2)], close=True), bois, "abattant")
for x in (-7.5, 7.5): E.cyl(f"charniere{x}", chrome, 1.1, 3.4, (x, -11.4, 1.0), rot=Y90)
flat("mur", mur, (-160, 8.6, -41), (160, 12, 200)); flat("sol", sol, (-160, -200, -44), (160, 12, -41))
flat("plinthe", porc, (-160, 7.6, -41), (160, 8.6, -34), 0.2)
# the stop valve and its braided hose, up to the tank's inlet
E.cyl("arret", chrome, 1.3, 5.0, (-27, 5.6, -22), rot=X90); E.cyl("arret_tete", chrome, 1.7, 2.2, (-27, 2.2, -22), rot=X90, verts=6)
E.cyl("rosace", chrome, 3.0, 0.7, (-27, 8.2, -22), rot=X90); E.cyl("arret_haut", chrome, 1.0, 3.4, (-27, 4.2, -19.6))
hp = [(-27, 4.2, -18), (-27, 4.0, -10), (-24, 3.0, -4.5), (-18, 1.4, -9), (-13, 0.4, -14), (-10.2, 0, -11), (-10, 0, -4)]
cu = bpy.data.curves.new("flexible", "CURVE"); cu.dimensions = "3D"; cu.bevel_depth = 0.75 * CM; cu.bevel_resolution = 6
sp = cu.splines.new("NURBS"); sp.points.add(len(hp) - 1); sp.use_endpoint_u = True; sp.order_u = 4
for p_, q in zip(sp.points, hp): p_.co = (*(Vector(q) * CM), 1)
fx = bpy.data.objects.new("flexible", cu); E.sc.collection.objects.link(fx); cu.materials.append(tresse); E.PLACE.append(fx)
# the paper, on the wall at the right
E.cyl("rouleau", papier, 5.6, 9.6, (29, 1.5, 12), rot=Y90); E.cyl("tube_carton", carton, 2.2, 9.7, (29, 1.5, 12), rot=Y90)
E.cyl("porte_rouleau", chrome, 0.5, 13, (29.6, 1.5, 12), rot=Y90); flat("feuille", papier, (24.2, -4.15, -3), (33.8, -4.05, 12))
flat("patte", chrome, (35.4, 1.0, 11.4), (36.2, 8.6, 12.6), 0.2)
# the leak (22/12): a sheet of dyed water on the bowl's back wall, painted into the porcelain itself — wet, moving, wider as it
# falls — and the bowl's water it colours. Blue: the dye of the test the film ends on (the loop closes on it). It runs round the
# loop without a seam (its clock jumps while it is hidden).
LEAK_COL = {"bleu": ((0.004, 0.045, 0.62), (0.05, 0.24, 0.95)), "vert": ((0.0, 0.26, 0.11), (0.03, 0.62, 0.30))}[os.environ.get("E03_FUITE", "bleu")]
V_, W_ = 20.0, float(os.environ.get("E03_LARGE", "1.0"))
PTM = [(0, 0.0), (F(1.6), V_ * 1.6), (F(1.6) + 1, -V_ * 2.0), (F(20.0), -V_ * 2.0), (N, 0.0)]
PON = ((0, 1.0), (E.IN0, 1.0), (E.IN1, 0.0), (E.OUT0, 0.0), (E.OUT1, 1.0))
cuv = M.paint("P_cuvette", (0.72, 0.72, 0.69), rough=0.10); nt = cuv.node_tree
bs = next(n for n in nt.nodes if n.type == "BSDF_PRINCIPLED")
g = nt.nodes.new("ShaderNodeNewGeometry"); xyz = nt.nodes.new("ShaderNodeSeparateXYZ"); nt.links.new(g.outputs["Position"], xyz.inputs[0])
Xc, Yc, Zc = (M.math(nt, "MULTIPLY", xyz.outputs[i], 1 / CM) for i in range(3))
run_ = value(nt, PTM, "LINEAR")
fall = M.math(nt, "MULTIPLY", M.math(nt, "ADD", Zc, 1.0), -1 / 16.0, clamp=True)                       # 0 under the rim … 1 at the water


def noise2(kx, kz, moving, detail=3.0):
    c = nt.nodes.new("ShaderNodeCombineXYZ"); nt.links.new(M.math(nt, "MULTIPLY", Xc, kx), c.inputs[0])
    nt.links.new(M.math(nt, "MULTIPLY", M.math(nt, "ADD", Zc, run_) if moving else Zc, kz), c.inputs[1])
    n = nt.nodes.new("ShaderNodeTexNoise"); n.inputs["Scale"].default_value = 1.0; n.inputs["Detail"].default_value = detail
    nt.links.new(c.outputs[0], n.inputs["Vector"]); return n.outputs["Fac"]


edge = noise2(0.0, 0.30, True); veins = noise2(1.5, 0.16, True, 4.0); still = noise2(0.0, 0.16, False)
axis = M.math(nt, "MULTIPLY_ADD", still, 2.4, 0.0)
half = M.math(nt, "ADD", M.math(nt, "MULTIPLY_ADD", fall, 2.1 * W_, 0.95 * W_), M.math(nt, "MULTIPLY_ADD", edge, 1.5, -0.75))
dist = M.math(nt, "ABSOLUTE", M.math(nt, "SUBTRACT", Xc, axis))
sheet = M.math(nt, "MULTIPLY", M.math(nt, "SUBTRACT", half, dist), 2.2, clamp=True)
back = M.math(nt, "MULTIPLY", M.math(nt, "GREATER_THAN", Yc, -31.0), M.math(nt, "LESS_THAN", Zc, -0.6))
sheet = M.math(nt, "MULTIPLY", sheet, back)
deep_ = M.math(nt, "MULTIPLY_ADD", M.math(nt, "SUBTRACT", veins, 0.5), 3.2, 0.5, clamp=True)
dyed = M.mix(nt, (*LEAK_COL[0], 1), (*LEAK_COL[1], 1), deep_)
base = bs.inputs["Base Color"].links[0].from_socket if bs.inputs["Base Color"].is_linked else tuple(bs.inputs["Base Color"].default_value)
nt.links.new(M.mix(nt, base, dyed, M.math(nt, "MULTIPLY", sheet, 0.96)), bs.inputs["Base Color"])
nt.links.new(dyed, bs.inputs["Emission Color"]); nt.links.new(M.math(nt, "MULTIPLY", sheet, 0.16), bs.inputs["Emission Strength"])
bp = nt.nodes.new("ShaderNodeBump"); bp.inputs["Distance"].default_value = 0.0035; bp.inputs["Strength"].default_value = 0.7
nt.links.new(M.math(nt, "MULTIPLY", sheet, M.math(nt, "MULTIPLY_ADD", veins, 0.9, 0.5)), bp.inputs["Height"]); nt.links.new(bp.outputs[0], bs.inputs["Normal"])
cuvette = bpy.data.objects["cuvette"]; cuvette.data.materials.clear(); cuvette.data.materials.append(E.place_fade(cuv))
# the bowl's water, dyed from where the leak lands
pw, nt, bs = M.new("P_eau"); g = nt.nodes.new("ShaderNodeNewGeometry")
dd = nt.nodes.new("ShaderNodeVectorMath"); dd.operation = "DISTANCE"; dd.inputs[1].default_value = (0.012, -0.205, WATER_Z * CM); nt.links.new(g.outputs["Position"], dd.inputs[0])
nz = nt.nodes.new("ShaderNodeTexNoise"); nz.inputs["Scale"].default_value = 26.0; nz.inputs["Detail"].default_value = 5.0; nz.inputs["Distortion"].default_value = 1.2; nt.links.new(g.outputs["Position"], nz.inputs["Vector"])
q = M.math(nt, "ADD", M.math(nt, "MULTIPLY", dd.outputs["Value"], 5.5), M.math(nt, "MULTIPLY_ADD", nz.outputs["Fac"], 1.3, -0.65), clamp=True)
nt.links.new(M.mix(nt, (*LEAK_COL[0], 1), tuple(0.45 * c + 0.30 for c in LEAK_COL[1]) + (1,), q), bs.inputs["Base Color"])
bs.inputs["Roughness"].default_value = 0.03; bs.inputs["IOR"].default_value = 1.33; bs.inputs["Transmission Weight"].default_value = 0.35
E.PLACE.append(disc("eau_reelle", INNER[5], E.place_fade(pw)))
rm = M.emission("P_ronds", (0.62, 0.80, 1.0), 0.6)       # the rings where it lands
fade_mix(rm.node_tree, next(n for n in rm.node_tree.nodes if n.type in ("BSDF_PRINCIPLED", "EMISSION")).outputs[0], PON)
PER = D / 30
for i in range(3):
    bpy.ops.mesh.primitive_torus_add(major_radius=1, minor_radius=0.035, major_segments=64, minor_segments=8, location=Vector((1.3, -22.0, WATER_Z + 0.1)) * CM)
    o = E.place(bpy.context.object, rm, f"rond{i}")
    for f in range(N + 1):
        u = (f / FPS / PER + i / 3) % 1.0; s_ = (0.8 + 5.2 * u) * CM
        k(o, "scale", 0, f, s_, "LINEAR"); k(o, "scale", 1, f, s_ * 0.75, "LINEAR"); k(o, "scale", 2, f, 1.4 * CM * (1 - u) + 1e-5, "LINEAR")
E.place_done()
E.place_light("plafonnier", "AREA", (0.42, -0.30, 0.95), (0.0, -0.18, 0.0), 13.0, (1.0, 0.80, 0.56), 0.16)     # warm, high, right: it rakes the tiles
E.place_light("couloir", "AREA", (-1.0, -1.1, 0.35), (0.0, -0.2, 0.05), 5.0, (0.55, 0.72, 1.0), 0.5)          # the night, from the door
E.place_light("dans_cuvette", "AREA", (0.05, -0.36, 0.30), (0.0, -0.18, -0.12), 1.6, (1.0, 0.95, 0.88), 0.12)

# ───────── points for the balloons ─────────
for nm, p in (("pt_trou", (X0, 0, 29.9)), ("pt_membrane", (X0 - 1.6, 0, 27.8)), ("pt_doigt", (X0 + 4.0, -0.3, 29.4)), ("pt_flotteur", (X0 + 2.6, -3.6, 21.0)), ("pt_joint", (-2.7, 0, 2.6)), ("pt_robinet", (X0 + 2.9, 0, 27.4)), ("pt_cuvette", (0.9, -26, -20))):
    o = box_obj(nm, [c - 0.1 for c in p], [c + 0.1 for c in p], None); o.hide_render = True; O[nm] = o
bpy.context.view_layer.update()
for n in ("pt_doigt", "pt_flotteur"):          # they ride with the float
    O[n].parent = O["flotteur"]; O[n].matrix_parent_inverse = O["flotteur"].matrix_world.inverted()
# the little hole, circled while the float comes up to shut it
bpy.ops.mesh.primitive_torus_add(major_radius=0.74 * CM, minor_radius=0.07 * CM, major_segments=64, minor_segments=12, location=Vector((X0, 0, 29.98)) * CM)
o = bpy.context.object; o.name = "cercle_trou"; gm = M.emission("G_trou", VEILLE, 2.2); o.data.materials.append(gm)
fade_mix(gm.node_tree, next(n for n in gm.node_tree.nodes if n.type in ("BSDF_PRINCIPLED", "EMISSION")).outputs[0], ((0, 0.0), (F(8.9), 0.0), (F(9.2), 1.0), (F(10.7), 1.0), (F(11.0), 0.0)))
show(o, 8.9, 11.0)

# ───────── 6 · the camera: one plunge, from the open tank down to the membrane, then to the seal, then the whole ─────────
CANDS = {   # the first image (centre, direction, frame height at 50 mm eq., subject on screen, lens mm): chosen on boards of four, then E over B: the lid enters the frame, the toilet is known at once
    "A": ((0, -15, 2), (-0.30, -0.78, 0.55), 104, (520, 760), 22),
    "B": ((0, -17, 0), (-0.24, -0.80, 0.50), 91, (530, 815), 18),
    "E": ((0, -15, 4), (-0.24, -0.80, 0.50), 112, (530, 820), 18),
    "F": ((0, -14, 6), (-0.26, -0.80, 0.42), 122, (530, 830), 18),
    "C": ((0, -15, 2), (-0.55, -0.62, 0.52), 100, (520, 780), 20),
    "D": ((0, -16, 2), (0.30, -0.76, 0.60), 92, (500, 780), 18),
}
C0 = CANDS[os.environ.get("E03_CAND", "E")]; LP = C0[4]


def pchip(keys, t):
    """Monotone through its keys (Fritsch–Carlson): nothing overshoots, so the frame never swells and shrinks back."""
    x = [a for a, _ in keys]; y = [b for _, b in keys]; n = len(x)
    if t <= x[0]: return y[0]
    if t >= x[-1]: return y[-1]
    h = [x[i + 1] - x[i] for i in range(n - 1)]; dl = [(y[i + 1] - y[i]) / h[i] for i in range(n - 1)]
    m = [dl[0]] + [0.0 if dl[i - 1] * dl[i] <= 0 else (3 * (h[i - 1] + h[i])) / ((2 * h[i] + h[i - 1]) / dl[i - 1] + (h[i] + 2 * h[i - 1]) / dl[i]) for i in range(1, n - 1)] + [dl[-1]]
    i = next(j for j in range(n - 1) if x[j] <= t <= x[j + 1]); u = (t - x[i]) / h[i]
    return (2 * u**3 - 3 * u**2 + 1) * y[i] + (u**3 - 2 * u**2 + u) * h[i] * m[i] + (-2 * u**3 + 3 * u**2) * y[i + 1] + (u**3 - u**2) * h[i] * m[i + 1]


# through the loop, the time runs from −1.7 (20.3 s) to 1.8 s
LENS_K = [(-1.7, 50.0), (-0.9, 34.0), (0.0, LP), (0.6, LP + 1.0), (1.15, 34.0), (1.8, 50.0)]


def lens_at(t): return pchip(LENS_K, t - 22.0 if t > 11 else t)


def pose(t, c, d, hh, sp):
    L = lens_at(t); s_ = 50.0 / L
    return (t, c, d, hh * L / 50.0, (540 + (sp[0] - 540) * s_, 960 + (sp[1] - 960) * s_))


# our name leaves before the plunge would cut it at the edge of the frame, and is back for the whole tank
for _o in [x for x in bpy.data.objects if x.name.split(".")[0].endswith("marque")]:
    for _s in _o.material_slots:
        _m = _s.material.copy(); _s.material = _m; _t = _m.node_tree
        _src = next(n for n in _t.nodes if n.type == "OUTPUT_MATERIAL").inputs[0].links[0].from_socket
        fade_mix(_t, _src, ((0, 1.0), (F(6.3), 1.0), (F(6.75), 0.0), (F(16.2), 0.0), (F(16.7), 1.0)))

# round the loop (22/12): it stays on the leak while the title is read (0 → 0.6 s), then rises to the tank — one slow push, sampled
# every 0.15 s so that the distance keeps step with the lens
TOUR = [(-0.9, (0, -14, 5), (-0.24, -0.84, 0.44), 124, (520, 805)), (0.0, *C0[:4]), (0.6, (0, -15, 4), (-0.21, -0.82, 0.49), 105, (528, 812)),
        (1.15, (0, -5, 13), (-0.08, -0.90, 0.33), 91, (512, 795)), (1.9, (0, 0, 18), (0.24, -0.90, 0.26), 84, (510, 770))]


def tour(t):
    u = t - 22.0 if t > 11 else t; rows = [(q[0], [*q[1], *Vector(q[2]).normalized(), q[3], *q[4]]) for q in TOUR]
    v = [pchip([(a, r_[i]) for a, r_ in rows], u) for i in range(9)]
    return pose(t, v[0:3], v[3:6], v[6], v[7:9])


E.camera([
    *[tour(i * 0.15) for i in range(13)],                             # 0 → 1.8 s: the leak, then the tank
    pose(1.9, (0, 0, 18), (0.24, -0.90, 0.26), 84, (510, 770)),       # the tank alone: the lid leaves, the front opens
    pose(3.0, (-1.0, 2, 17), (0.44, -0.82, 0.25), 82, (500, 804)),   # it blooms, in three-quarter view: the worn side of the seal faces us
    pose(4.3, (-1.0, 2, 17), (0.48, -0.81, 0.24), 80, (500, 804)),
    pose(5.6, (-1.0, 0, 15), (0.26, -0.93, 0.18), 72, (500, 780)),    # you pull
    pose(6.9, (-3.5, 0, 16), (-0.04, -0.97, 0.18), 60, (480, 780)),
    pose(8.7, (X0 + 0.3, 0, 27.6), (-0.22, -0.95, 0.20), 19.5, (440, 760)),   # the plunge: the membrane
    pose(10.6, (X0 + 0.2, 0, 27.7), (-0.18, -0.96, 0.18), 17.5, (440, 760)),
    pose(12.75, (X0 + 0.1, 0, 27.9), (-0.14, -0.97, 0.16), 15.5, (440, 770)),    # it holds: everything has stopped
    pose(13.35, (-6.2, 0, 17.5), (0.08, -0.97, 0.14), 40, (470, 760)),     # back a little, the whole tank for an instant, and down
    pose(14.15, (0.2, 0, 1.6), (0.28, -0.95, 0.12), 22, (490, 720)),     # the seal
    pose(14.75, (0.2, 0, 1.5), (0.33, -0.93, 0.11), 22, (490, 700)),
    pose(15.6, (0.2, 0, 1.4), (0.36, -0.92, 0.10), 23, (490, 700)),
    pose(17.0, (0, -12, 5), (0.10, -0.96, 0.20), 120, (480, 722)),     # the whole: the tank, the bowl in chalk
    pose(18.6, (0, -13, 5), (0.12, -0.95, 0.20), 117, (480, 722)),
    pose(20.2, (0, -14, 5), (0.06, -0.94, 0.24), 117, (480, 725)),
    pose(21.1, (0, -14, 5), (-0.24, -0.84, 0.44), 124, (520, 805)),     # the room comes back around it
    *[tour(22.0 - i * 0.15) for i in (5, 4, 3, 2, 1)], pose(22.0, *C0[:4]),
])
for f in range(N + 1):
    t = f / FPS
    k(E.cam.data, "lens", 0, f, lens_at(t), "LINEAR")
    w = max(1 - smooth(t / 1.6), smooth((t - 20.3) / 1.5))
    if w > 0: k(E.cam.data, "dof.aperture_fstop", 0, f, 14 + 8 * w, "LINEAR")

E.finish(
    anchors={"flotteur": ["pt_flotteur"], "robinet": ["chapeau", "corps_robinet"], "membrane": ["membrane"], "joint": ["joint"],
             "robinet_haut": ["chapeau"], "doigt": ["pt_doigt"], "membrane_pt": ["pt_membrane"], "trou": ["pt_trou"], "robinet_pt": ["pt_robinet"], "joint_pt": ["pt_joint"], "cuvette": ["pt_cuvette"]},
    motion={},
)
