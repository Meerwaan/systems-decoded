# ÉCLATÉ E02 — L'enrouleur de ta ceinture (docs/recette-eclate.md ; pas à pas : docs/chaine-eclate.md).
# Les pièces viennent de Sculta (../sculta/generer.py → detail.sculta → *.glb, en cm) ; Blender ne fait que la lumière, la caméra,
# les matières, l'animation, la sangle (un tissu qui défile) et le lieu.
#   blender -b -P eclate.py -- <kit/blender> <dossier> <sortie> <all|anchors|events|f1,f2,…> <échantillons> [draft]
# Axes (ceux de Sculta) : X = l'axe de la bobine (le mécanisme à −x, le ressort à +x), Z = le haut, −Y = vers la caméra.
# Le film : dans la voiture, la sangle tirée d'un coup se fige (image 0) · l'éclaté du côté du mécanisme · ① le ressort, vu de l'autre
# bout · ② le disque : doucement il suit, d'un coup il reste en retard (ralenti) · ③ le petit cliquet sort, la couronne tourne d'un
# cran, le verrou tombe · la réponse (doucement, puis d'un coup) · la voiture revient (la boucle).
import bpy, sys, math, os
from mathutils import Vector, Matrix

sys.path.insert(0, sys.argv[sys.argv.index("--") + 1])
from sdb import materials as M, assets as A, lights as Lt
from sdb import eclate as moteur
from sdb.eclate import Eclate, CM, VEILLE, SIGNAL, INK, ease_io, ease_out, smooth

# this object's own matters
moteur.BASE.update({
    "signal": dict(color=(0.86, 0.17, 0.04), rough=0.42),
    "rouge": dict(color=(0.62, 0.012, 0.01), rough=0.35),
    "vert": dict(color=(0.03, 0.40, 0.22), rough=0.34, coat=0.3),
    "tole": dict(color=(0.27, 0.29, 0.32), rough=0.42, metal=1.0, noise=0.05),
    "capot": dict(color=(0.055, 0.058, 0.064), rough=0.38, noise=0.04),
})
E = Eclate(sys.argv)
O, T, F, FPS, N, k, kvec, ev = E.O, E.T, E.F, E.FPS, E.N, E.k, E.kvec, E.ev
D = E.D
rad = math.radians
PIV = (-1.70, 3.75)                 # the lock's pivot (y, z) — ../sculta/generer.py
R_ROLL, PA, RING, LAG = 2.0, 200.0, 16.0, 38.0   # the webbing's roll (cm), the small pawl's angle, the ring's notch, the disc's delay (deg)

# ───────── the organs: who is named when ─────────
E.organs({
    "ressort": "ressort bout",
    "disque": "disque rep_disque rep_bobine moyeu",
    "cliquet": "cliquet",
    "couronne": "couronne",
    "verrou": "verrou axe_verrou",
    "roue": "roue",
    "interieur": "guide arbre entretoise cage",
    "corps": "bati",
    "capot": "capot dos_capot av_capot",
    "lieu": "languette languette_poignee boucle bouton",
})
E.materials(
    windows=[(T["ressort"][0], T["ressort"][1], {"ressort", "capot", "lieu"}),
             (T["disque"][0], T["disque"][1], {"disque", "cliquet", "capot", "lieu"}),
             (T["verrou"][0], T["verrou"][1], {"verrou", "roue", "couronne", "cliquet", "capot", "lieu"})],
    override={"bati": "tole", "cliquet": "signal", "verrou": "vert", "bouton": "rouge", "capot": "capot", "guide": "acier_ressort", "boucle": "capot", "languette_poignee": "capot"},
    gains=(0.75, 0.8),
)

# ───────── pivots ─────────
TURN = ("arbre", "roue", "guide", "moyeu", "bout", "cliquet", "rep_bobine")   # what is fixed to the spool
for n in TURN + ("disque", "rep_disque", "couronne"): E.origin(n, (0, 0, 0))
E.origin("verrou", (0, *PIV))
for n in ("dos_capot", "av_capot"): E.khide(O[n], 0, True)                     # no quarter cut in this film: the cover flies off
L0 = E.rest()

# ───────── 1 · the opening: only the mechanism's side comes apart, along the spool's axis; the spring just leaves its cage ─────────
EXP = {"capot": ((-3.0, 24.0, 3.0), 0),
       "moyeu": ((-5.8, 0, 0), 1), "rep_bobine": ((-5.8, 0, 0), 1),
       "disque": ((-4.4, 0, 0), 2), "rep_disque": ((-4.4, 0, 0), 2),
       "cliquet": ((-3.3, 0, 0), 3), "couronne": ((-2.3, 0, 0), 4),
       "verrou": ((-1.3, 0, 0.5), 5),
       "ressort": ((3.2, 0, 0), 6)}
FLY = {0: 1.55, 1: 1.95, 2: 2.12, 3: 2.29, 4: 2.42, 5: 2.55, 6: 2.7}
BACK = {6: 4.75, 5: 4.40, 4: 4.48, 3: 4.56, 2: 4.64, 1: 4.72}    # the spring last: the camera comes round and sees it go home
E.explode(EXP, {}, Vector((1, 1, 1)), fly_start=lambda n, d: FLY[d], back_start=lambda n, d: BACK.get(d, 30.0), breath=0.03)
# the cover: gone out of the frame, it comes back to close the film
E.khide(O["capot"], 0, False); E.khide(O["capot"], F(2.5), True); E.khide(O["capot"], F(T["uncut"]), False)
# it unclips toward us, then slides away to the left, picking up speed: the mechanism is uncovered, not swapped
for f in range(0, F(2.6)):
    t = f / FPS; q = max(0.0, (t - 1.72) / 0.72)
    kvec(O["capot"], "location", f, L0["capot"] + Vector((-2.6 * ease_io((t - 1.5) / 0.42), 26.0 * q ** 2, 2.0 * q)) * CM)
C_IN, C_POSE = T["uncut"], T["uncut"] + 0.75
for f in range(F(5.0), N + 1):
    x = ease_io((f / FPS - C_IN) / (C_POSE - C_IN))
    kvec(O["capot"], "location", f, L0["capot"] + Vector((-2.2 * (1 - x) - 2.4 * math.sin(math.pi * x), 24.0 * (1 - x), 2.0 * (1 - x))) * CM)
ev("capot_pose", C_POSE, note="le capot revient et se clipse")

# ───────── 2 · the gestures: one curve (the spool's angle, deg) from which everything follows ─────────
# the lock is home when the spool's angle is a multiple of 360; a jerk runs the last 54°: the disc lags 30°, then 38; at −24 the
# small pawl comes out, at −16 it catches the ring, the ring turns with the spool, at 0 the lock is in the teeth: 1.9 cm of webbing.


def lin_in(u, a=0.3):
    """starts softly, then a steady pull"""
    return (u * u / (2 * a) if u < a else u - a / 2) / (1 - a / 2)


J1, J2, J3 = 0.10, 10.95, 19.60                # the three jerks: image 0, ② (slow motion), the answer
PH = [  # (t0, t1, angle at t0, at t1, curve, state: J = a jerk · R = the release · S = everything together)
    (J1, J1 + 0.17, -54, 0, lambda u: u ** 1.6, "J"),
    (0.95, 1.40, 0, -30, smooth, "R"),
    (6.00, 7.15, -30, 510, smooth, "S"),        # ① pulled gently: the spring winds
    (7.35, 8.55, 510, 186, smooth, "S"),        # let go: it winds the webbing back
    (9.35, J2, 186, 306, lin_in, "S"),          # ② gently: the disc follows
    (J2, J2 + 0.15, 306, 336, lambda u: 1 - (1 - u) ** 1.5, "J"),   # a jerk: the spool leaps, the disc stays behind
    (J2 + 0.15, 12.4, 336, 337, lambda u: u, "J"),
    (12.4, 12.95, 337, 344, smooth, "J"),        # ③ the small pawl comes out into the ring's teeth
    (13.6, 14.15, 344, 360, lambda u: u ** 1.8, "J"),   # the ring turns one notch: the lock falls
    (17.10, 17.75, 360, 200, smooth, "R"),
    (17.85, J3, 200, 306, lin_in, "S"),         # the answer: gently…
    (J3, J3 + 0.17, 306, 360, lambda u: u ** 1.4, "J"),   # …then a jerk, at its real speed
    (20.1, 20.45, 360, 330, smooth, "R"),
    (20.6, D + J1, 330, 666, lin_in, "S"),      # in the car, the webbing is pulled: image 0 is the jerk
]
TOTAL = 720.0                                   # deg over the loop: 2 turns = 25.1 cm of webbing = 20 weave patterns


def state(t):
    """(spool angle, disc's delay, small pawl 0-1, ring's angle, lock 0-1)"""
    if t < J1:
        th, l, p, r, v = state(t + D); return th - TOTAL, l, p, r, v
    cur = PH[0]
    for ph in PH:
        if t >= ph[0]: cur = ph
    t0, t1, a, b, fn, kind = cur
    u = min(1.0, max(0.0, (t - t0) / (t1 - t0))); th = a + (b - a) * fn(u)
    if kind == "S": return th, 0.0, 0.0, 0.0, 0.0
    if kind == "R":
        q = 1 - smooth(min(1.0, u * 1.6)); return th, LAG * q, q, RING * q, 1 - smooth(min(1.0, u * 2.2))
    x = th - 360.0 * math.ceil((th - 1e-6) / 360.0)            # −54 … 0
    lag = x + 54 if x < -24 else min(LAG, 30 + (x + 24))
    ring = min(RING, max(0.0, x + RING))
    return th, lag, smooth((x + 23) / 7.0), ring, smooth((ring - 1.5) / (RING - 1.5))


TILT = rad(14.0)
for f in range(N + 1):
    t = f / FPS
    th, lag, pil, ring, lock = state(t)
    for n in TURN: k(O[n], "rotation_euler", 0, f, rad(th))
    for n in ("disque", "rep_disque"): k(O[n], "rotation_euler", 0, f, rad(th - lag))
    k(O["couronne"], "rotation_euler", 0, f, rad(ring))
    k(O["verrou"], "rotation_euler", 0, f, TILT * (1 - lock))
    if t >= T["cut"]:
        a = rad(PA + th); e = 0.50 * pil
        kvec(O["cliquet"], "location", f, L0["cliquet"] + Vector((0, e * math.cos(a), e * math.sin(a))) * CM)
ev("sangle_figee", J1 + 0.17, note="image 0 : la sangle tirée d'un coup se fige")
ev("tire", 6.0, fin=7.15, note="① tu tires doucement : le ressort se tend")
ev("ramene", 7.35, fin=8.55, note="① tu lâches : il enroule la sangle")
ev("disque_suit", 9.35, fin=J2, note="② doucement : les deux repères restent alignés")
ev("retard", J2, fin=J2 + 0.15, note="② d'un coup : la bobine part, le disque reste en retard")
ev("cliquet_sort", 12.4, fin=12.95, note="③ le petit cliquet sort et prend une dent de la couronne")
ev("couronne_tourne", 13.6, fin=14.15, note="③ la couronne tourne d'un cran")
ev("verrou_tombe", 14.15, note="③ le verrou est dans les dents : tout est figé")
ev("relache", 17.1, fin=17.75, note="la sangle se détend, le verrou se relève, le ressort la ramène")
ev("bloque", J3 + 0.17, note="la réponse : à sa vraie vitesse, tout claque d'un coup")


# ───────── 2b · the spiral spring winds (shape keys computed from the Sculta strip: the inner end turns with the spool) ─────────
def wind_spring(o, turns=6.0, r0=0.55, r1=2.3, wmax=540, step=30):
    me = o.data
    if "custom_normal" in me.attributes: me.attributes.remove(me.attributes["custom_normal"])
    mw = o.matrix_world.copy(); inv = mw.inverted()
    P = []
    for v in me.vertices:
        w = (mw @ v.co) / CM; r = math.hypot(w.y, w.z); ph = -math.degrees(math.atan2(w.z, w.y))
        best = min(((abs(r0 + (r1 - r0) * u - r), u) for j in range(-1, 8) for u in [(ph + 360 * j) / (360 * turns)] if -0.01 <= u <= 1.01), default=(0, 0))
        P.append((w.x, best[1], r - (r0 + (r1 - r0) * best[1])))
    o.shape_key_add(name="base")
    ks = []
    for i in range(1, wmax // step + 1):
        W = step * i; kb = o.shape_key_add(name=f"w{W}"); kb.value = 0; ks.append(kb)
        p = 1 + 4.0 * W / 540; nt_ = turns + W / 360
        for j, (x, u, side) in enumerate(P):
            r = r0 + 0.085 * nt_ * u + (r1 - r0 - 0.085 * nt_) * max(u, 0) ** p + side; a = rad(-360 * turns * u + W * (1 - u))
            kb.data[j].co = inv @ (Vector((x, r * math.cos(a), r * math.sin(a))) * CM)

    def W(t):
        if t < 6.0: return 0.0
        if t < 9.4: return state(t)[0] + 30
        return 216 * (1 - smooth((t - 9.4) / 0.6))
    for i, kb in enumerate(ks, 1):
        for f in range(F(5.9), F(10.1) + 1):
            k(me.shape_keys, f'key_blocks["{kb.name}"].value', 0, f, max(0.0, 1 - abs(W(f / FPS) / step - i)), "LINEAR")


bpy.context.view_layer.update()
wind_spring(O["ressort"])


# ───────── 2c · the two marks (one line when the disc follows, broken when it lags) and the delay between them ─────────
def mark(name, late):
    m = M.emission("R_" + name, VEILLE, 2.2); nt = m.node_tree
    b = next(n for n in nt.nodes if n.type == "BSDF_PRINCIPLED"); b.inputs["Base Color"].default_value = (0, 0, 0, 1)
    for f in range(N + 1):
        t = f / FPS; g = min(1.0, state(t)[1] / 14.0) if t >= T["cut"] else 0.0
        for i in range(3): k(nt, b.inputs["Emission Color"].path_from_id() + ".default_value", i, f, VEILLE[i] + (late[i] - VEILLE[i]) * g)
    O[name].data.materials.clear(); O[name].data.materials.append(m)


mark("rep_disque", VEILLE); mark("rep_bobine", SIGNAL)     # the disc stays green, behind; the spool goes off, orange
wm = bpy.data.materials.new("R_retard"); wm.use_nodes = True; _nt = wm.node_tree; _nt.nodes.clear()
_e = _nt.nodes.new("ShaderNodeEmission"); _e.inputs[0].default_value = (*SIGNAL, 1); _e.inputs[1].default_value = 1.1
_t = _nt.nodes.new("ShaderNodeBsdfTransparent"); _x = _nt.nodes.new("ShaderNodeMixShader"); _x.inputs[0].default_value = 0.42
_o = _nt.nodes.new("ShaderNodeOutputMaterial"); _nt.links.new(_t.outputs[0], _x.inputs[1]); _nt.links.new(_e.outputs[0], _x.inputs[2]); _nt.links.new(_x.outputs[0], _o.inputs[0])
SL = 2.0
for i in range(int(LAG / SL)):
    a0, a1 = rad(90 - SL * i), rad(90 - SL * (i + 1))
    me = bpy.data.meshes.new(f"retard{i}")
    me.from_pydata([(-4.045 * CM, r * CM * math.cos(a), r * CM * math.sin(a)) for r, a in ((0.78, a0), (1.66, a0), (1.66, a1), (0.78, a1))], [], [(0, 1, 2, 3)])
    s = bpy.data.objects.new(f"retard{i}", me); E.sc.collection.objects.link(s); me.materials.append(wm); s.visible_shadow = False; s.rotation_mode = "XYZ"
    prev = None
    for f in range(N + 1):
        t = f / FPS; th, lag = state(t)[:2]
        on = T["cut"] < t < T["uncut"] and lag >= SL * (i + 1) - 0.5
        if on != prev: E.khide(s, f, not on); prev = on
        if on: k(s, "rotation_euler", 0, f, rad(th))
# the lock lights green once home
for sl in O["verrou"].material_slots:
    nt = sl.material.node_tree; b = next(n for n in nt.nodes if n.type == "BSDF_PRINCIPLED")
    b.inputs["Emission Color"].default_value = (*VEILLE, 1); p = b.inputs["Emission Strength"].path_from_id() + ".default_value"
    for f, v in ((0, 0.0), (F(14.1), 0.0), (F(14.25), 0.22), (F(17.0), 0.12), (F(17.2), 0.0), (F(J3 + 0.13), 0.0), (F(J3 + 0.25), 0.22), (F(20.05), 0.12), (F(20.25), 0.0)): k(nt, p, 0, f, v)

# ───────── 3 · the webbing: a woven strap that runs (its pattern moves by angle × radius), and its roll on the spool ─────────
PER = 2 * math.pi * R_ROLL * TOTAL / 360 / 20      # 1.257 cm


def webbing(name):
    m, nt, b = M.new(name)
    s = M.node(nt, "ShaderNodeAttribute", (-1600, 0)); s.attribute_name = "s"
    w = M.node(nt, "ShaderNodeAttribute", (-1600, -200)); w.attribute_name = "w"
    off = M.node(nt, "ShaderNodeValue", (-1600, 200))
    for f in range(N + 1): k(nt, off.outputs[0].path_from_id() + ".default_value", 0, f, rad(state(f / FPS)[0]) * R_ROLL, "LINEAR")
    run = M.math(nt, "SUBTRACT", s.outputs["Fac"], off.outputs[0])
    aw = M.math(nt, "ABSOLUTE", w.outputs["Fac"])
    zig = M.math(nt, "PINGPONG", M.math(nt, "MULTIPLY", w.outputs["Fac"], 2.5), 0.5)                       # herringbone: five bands
    chev = M.math(nt, "SINE", M.math(nt, "MULTIPLY", M.math(nt, "ADD", M.math(nt, "DIVIDE", run, PER), zig), 2 * math.pi))
    fine = M.math(nt, "SINE", M.math(nt, "MULTIPLY", run, 2 * math.pi * 8 / PER))
    tone = M.math(nt, "MULTIPLY_ADD", chev, 0.5, 0.5)
    col = M.mix(nt, (0.022, 0.024, 0.028, 1), (0.105, 0.11, 0.12, 1), tone)
    col = M.mix(nt, col, (0.16, 0.165, 0.175, 1), M.math(nt, "GREATER_THAN", aw, 0.9))                       # the selvedge
    nt.links.new(col, b.inputs["Base Color"]); b.inputs["Roughness"].default_value = 0.62
    b.inputs["Sheen Weight"].default_value = 0.35
    bp = M.node(nt, "ShaderNodeBump", (200, -300)); bp.inputs["Strength"].default_value = 0.5; bp.inputs["Distance"].default_value = 0.0003
    nt.links.new(M.math(nt, "ADD", M.math(nt, "MULTIPLY", fine, 0.5), M.math(nt, "MULTIPLY", chev, 0.5)), bp.inputs["Height"]); nt.links.new(bp.outputs[0], b.inputs["Normal"])
    return m


def strap(name, path, mat, s0=0.0, half=2.35, th=0.13):
    """path: [(centre cm, unit width vector)]"""
    me = bpy.data.meshes.new(name); V, FC, S_, W_ = [], [], [], []; s = s0; nw = 10
    for i, (p, wv) in enumerate(path):
        if i: s += (Vector(p) - Vector(path[i - 1][0])).length
        for j in range(nw + 1):
            q = -1 + 2 * j / nw; V.append((Vector(p) + Vector(wv).normalized() * half * q) * CM); S_.append(s); W_.append(q)
        if i:
            a = (i - 1) * (nw + 1); FC += [(a + j, a + j + 1, a + nw + 2 + j, a + nw + 1 + j) for j in range(nw)]
    me.from_pydata(V, [], FC)
    me.attributes.new("s", "FLOAT", "POINT").data.foreach_set("value", S_); me.attributes.new("w", "FLOAT", "POINT").data.foreach_set("value", W_)
    for p in me.polygons: p.use_smooth = True
    o = bpy.data.objects.new(name, me); E.sc.collection.objects.link(o); me.materials.append(mat)
    if th: md = o.modifiers.new("ep", "SOLIDIFY"); md.thickness = th * CM; md.offset = 0
    return o


belt = webbing("sangle")
XW = Vector((1, 0, 0))
strap("rouleau", [((0, R_ROLL * math.cos(a), R_ROLL * math.sin(a)), XW) for a in [2 * math.pi * i / 120 for i in range(121)]], belt, th=0)
ZTOP = 33.0
strap("sangle_haut", [((0, R_ROLL, z), XW) for z in [0.0, 0.5] + [1.0 + 0.5 * i for i in range(65)]], belt)


def fade_obj(m, keys):
    """wraps the material's output in a transparent mix: 1 = there"""
    nt = m.node_tree; out = next(n for n in nt.nodes if n.type == "OUTPUT_MATERIAL"); src = out.inputs[0].links[0].from_socket
    tr = nt.nodes.new("ShaderNodeBsdfTransparent"); mx = nt.nodes.new("ShaderNodeMixShader")
    nt.links.new(tr.outputs[0], mx.inputs[1]); nt.links.new(src, mx.inputs[2]); nt.links.new(mx.outputs[0], out.inputs[0])
    for f, v in keys: k(nt, mx.inputs[0].path_from_id() + ".default_value", 0, f, v)


# while everything floats apart (and on the cover, which cuts the image out), the webbing melts away at the top instead of being cut
_wt = belt.node_tree; _wo = next(n for n in _wt.nodes if n.type == "OUTPUT_MATERIAL"); _wsrc = _wo.inputs[0].links[0].from_socket
_wg = M.node(_wt, "ShaderNodeNewGeometry", (900, 400)); _wz = M.node(_wt, "ShaderNodeSeparateXYZ", (1000, 400)); _wt.links.new(_wg.outputs["Position"], _wz.inputs[0])
_wr = M.node(_wt, "ShaderNodeMapRange", (1100, 400)); _wr.inputs["From Min"].default_value = 0.050; _wr.inputs["From Max"].default_value = 0.080
_wt.links.new(_wz.outputs["Z"], _wr.inputs["Value"]); _wv = M.node(_wt, "ShaderNodeValue", (1100, 600))
for f, v in ((0, 0.0), (F(2.6), 0.0), (F(3.2), 1.0), (F(4.1), 1.0), (F(4.6), 0.0)): k(_wt, _wv.outputs[0].path_from_id() + ".default_value", 0, f, v)
_wm = M.node(_wt, "ShaderNodeMixShader", (1300, 200)); _wtr = M.node(_wt, "ShaderNodeBsdfTransparent", (1200, 0))
_wt.links.new(M.math(_wt, "MULTIPLY", _wr.outputs[0], _wv.outputs[0]), _wm.inputs[0]); _wt.links.new(_wsrc, _wm.inputs[1]); _wt.links.new(_wtr.outputs[0], _wm.inputs[2]); _wt.links.new(_wm.outputs[0], _wo.inputs[0])

# the measure (③): on the webbing, what came out since the jerk (red), beside a chalk rule of five centimetres
R_A, R_B = T["regle"]
Z5 = 4.8


def flat(name, col, e, keys, solid=0.9):
    m = bpy.data.materials.new("G_" + name); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear()
    em = nt.nodes.new("ShaderNodeEmission"); em.inputs[0].default_value = (*col, 1); em.inputs[1].default_value = e
    ou = nt.nodes.new("ShaderNodeOutputMaterial"); nt.links.new(em.outputs[0], ou.inputs[0])
    fade_obj(m, [(f, v * solid) for f, v in keys]); return m


RK = ((0, 0.0), (F(R_A), 0.0), (F(R_A) + 7, 1.0), (F(R_B) - 6, 1.0), (F(R_B), 0.0))
chalk = flat("regle", INK, 1.0, RK); redm = flat("sortie", SIGNAL, 1.0, RK, 0.8)


def slab(name, mat, x, y, z):
    bpy.ops.mesh.primitive_cube_add(size=1, location=Vector(((x[0] + x[1]) / 2, (y[0] + y[1]) / 2, (z[0] + z[1]) / 2)) * CM)
    o = bpy.context.object; o.name = name; o.scale = Vector((x[1] - x[0], y[1] - y[0], z[1] - z[0])) * CM; o.data.materials.append(mat); o.visible_shadow = False
    E.khide(o, 0, True); E.khide(o, F(R_A), False); E.khide(o, F(R_B) + 1, True); return o


RX = -3.05
slab("regle_v", chalk, (RX - 0.05, RX + 0.05), (R_ROLL - 0.05, R_ROLL + 0.05), (Z5, Z5 + 5))
for i in range(6):
    big = i in (0, 5); slab(f"regle_{i}", chalk, (RX - (0.9 if big else 0.4), RX + 0.05), (R_ROLL - 0.05, R_ROLL + 0.05), (Z5 + i - (0.06 if big else 0.035), Z5 + i + (0.06 if big else 0.035)))
_out = rad(54) * R_ROLL
_s = slab("sortie", redm, (-2.36, 2.36), (R_ROLL - 0.1, R_ROLL + 0.1), (Z5, Z5 + _out))
for v in _s.data.vertices: v.co.z += 0.5            # it grows from its foot
_s.location.z = Z5 * CM
for f, v in ((0, 0.02), (F(R_A) + 4, 0.02), (F(R_A) + 30, 1.0)): k(_s, "scale", 2, f, v * _out * CM)
ev("mesure", R_A + 0.13, fin=R_A + 1.0, note="ce qui est sorti de sangle depuis l'à-coup, contre une règle de 5 cm")

# ───────── 4 · the light (the studio dims in the car) ─────────
E.place_window(0.9, 1.5, 20.6, 21.3)
E.studio((-1.5, 0, 0.6), strength=0.3, key=30.0, rim=46.0, under=5.0)
Lt.light("cle_ressort", "AREA", Vector((0.6, -0.6, 0.6)), aim=Vector((0.03, 0, 0)), energy=16.0, color=(1.0, 0.9, 0.78), size=0.4)
Lt.light("face", "AREA", Vector((-0.8, -0.15, 0.25)), aim=Vector((-0.03, 0, 0)), energy=9.0, color=(1.0, 0.94, 0.86), size=0.35)
STU = float(os.environ.get("E02_STU", "0.35"))
for _L in list(bpy.data.lights):
    _e = _L.energy
    for f, v in ((0, STU * _e), (E.IN0, STU * _e), (E.IN1, _e), (E.OUT0, _e), (E.OUT1, STU * _e), (N, STU * _e)): k(_L, "energy", 0, f, v)

# ───────── 5 · the place: the foot of the car's centre pillar at dusk — first and last second ─────────
ev("lieu_s_efface", E.IN0 / FPS, fin=E.IN1 / FPS, note="l'habitacle passe en transparent")
ev("lieu_revient", E.OUT0 / FPS, fin=E.OUT1 / FPS)
PLK = ((0, 1.0), (E.IN0, 1.0), (E.IN1, 0.0), (E.OUT0, 0.0), (E.OUT1, 1.0))
trim = E.place_mat("P_garniture", (0.25, 0.235, 0.21), 0.6, noise=0.05)
metal = E.place_mat("P_caisse", (0.07, 0.078, 0.09), 0.34, metal=0.3, coat=0.4)
black = E.place_mat("P_plastique", (0.022, 0.022, 0.024), 0.42, noise=0.03)
cloth = E.place_mat("P_siege", (0.075, 0.066, 0.06), 0.85, noise=0.12)
stitch = E.place_mat("P_couture", (0.5, 0.47, 0.42), 0.6)


def pbox(name, mat, xs, ys, zs, bev=0.0, seg=4):
    bpy.ops.mesh.primitive_cube_add(size=1, location=Vector(((xs[0] + xs[1]) / 2, (ys[0] + ys[1]) / 2, (zs[0] + zs[1]) / 2)) * CM)
    o = bpy.context.object; o.scale = Vector((xs[1] - xs[0], ys[1] - ys[0], zs[1] - zs[0])) * CM
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    if bev: b = o.modifiers.new("b", "BEVEL"); b.width = bev * CM; b.segments = seg
    return E.place(o, mat, name, smooth=bool(bev))


# the pillar (its lower trim is off: that is where the retractor lives), the trim above and on both sides, the door's window behind
pbox("montant", metal, (-8.0, 8.0), (3.6, 7.0), (-40, 60), bev=0.8)
pbox("garniture_g", trim, (-11.0, -7.0), (1.2, 7.5), (-40, 60), bev=1.0)
pbox("garniture_d", trim, (7.0, 11.0), (1.2, 7.5), (-40, 60), bev=1.0)
pbox("garniture_h", trim, (-7.4, 7.4), (2.6, 7.5), (17.0, 60), bev=0.8)
sky = bpy.data.materials.new("P_ciel"); sky.use_nodes = True; _n = sky.node_tree; _n.nodes.clear()
_g = _n.nodes.new("ShaderNodeNewGeometry"); _s2 = _n.nodes.new("ShaderNodeSeparateXYZ"); _n.links.new(_g.outputs["Position"], _s2.inputs[0])
_mr = _n.nodes.new("ShaderNodeMapRange"); _mr.inputs["From Min"].default_value = 0.1; _mr.inputs["From Max"].default_value = 2.6; _n.links.new(_s2.outputs["Z"], _mr.inputs["Value"])
_cr = _n.nodes.new("ShaderNodeValToRGB"); _n.links.new(_mr.outputs[0], _cr.inputs[0])
_cr.color_ramp.elements[0].position = 0.0; _cr.color_ramp.elements[0].color = (0.02, 0.012, 0.012, 1)
_cr.color_ramp.elements[1].position = 1.0; _cr.color_ramp.elements[1].color = (0.05, 0.08, 0.17, 1)
for pos, c in ((0.14, (0.05, 0.02, 0.015, 1)), (0.17, (1.0, 0.33, 0.08, 1)), (0.35, (0.85, 0.36, 0.16, 1)), (0.62, (0.28, 0.2, 0.26, 1))):
    el = _cr.color_ramp.elements.new(pos); el.color = c
_em = _n.nodes.new("ShaderNodeEmission"); _em.inputs[1].default_value = 1.6; _n.links.new(_cr.outputs[0], _em.inputs[0])
_ou = _n.nodes.new("ShaderNodeOutputMaterial"); _n.links.new(_em.outputs[0], _ou.inputs[0]); fade_obj(sky, PLK)
bpy.ops.mesh.primitive_plane_add(size=1, location=Vector((120, 120, 110)) * CM, rotation=(rad(90), 0, 0))
_p = bpy.context.object; _p.scale = (60.0, 30.0, 1); E.place(_p, sky, "ciel", smooth=False)
# the front seat, past the pillar, dark against the dusk: back, two bolsters, headrest on its two chrome posts (distances shortened)
ST = [float(x) for x in os.environ.get("E02_ST", "49,2.5,27,38,0.9").split(",")]      # x, y, top of the back (cm), turn (deg), scale
chrome = E.place_mat("P_chrome", (0.75, 0.75, 0.78), 0.2, metal=1.0)
_sm = Matrix.Translation(Vector((ST[0], ST[1], ST[2])) * CM) @ Matrix.Rotation(rad(ST[3]), 4, "Z") @ Matrix.Rotation(rad(7), 4, "Y") @ Matrix.Scale(ST[4], 4)
for n_, m_, xs_, ys_, zs_, b_ in (
    ("siege_dos", cloth, (-5, 6), (-19, 19), (-70, 0), 4.5), ("siege_bord_g", cloth, (-7, 9), (-25, -15), (-70, -7), 4.5),
    ("siege_bord_d", cloth, (-7, 9), (15, 25), (-70, -7), 4.5), ("siege_tete", cloth, (-5, 5), (-13, 13), (7, 25), 4.4),
    ("siege_tige_g", chrome, (-0.7, 0.7), (-7.2, -5.8), (-3, 9), 0.6), ("siege_tige_d", chrome, (-0.7, 0.7), (5.8, 7.2), (-3, 9), 0.6),
    ("siege_couture_g", stitch, (-5.25, -4.9), (-14.6, -14.2), (-66, -6), 0.1), ("siege_couture_d", stitch, (-5.25, -4.9), (14.2, 14.6), (-66, -6), 0.1)):
    _o = pbox(n_, m_, xs_, ys_, zs_, bev=b_, seg=8); _o.matrix_world = _sm @ _o.matrix_world
# the upper loop: the webbing goes in from below and comes back down toward you
pbox("renvoi", black, (-4.4, 4.4), (-0.4, 3.0), (31.0, 38.0), bev=1.2, seg=6)
wv0, wv1 = Vector((1, 0, 0)), Vector((0.80, -0.60, 0.0))
PTS = [Vector((0, 1.0, 32.0)), Vector((0.4, -1.2, 30.5)), Vector((4.0, -1.8, 16.0)), Vector((7.4, -3.6, 1.0)), Vector((10.6, -5.4, -30.0))]


def along(u):
    """Catmull-Rom over PTS, u in 0..4"""
    i = min(3, int(u)); q = u - i; p = [PTS[max(0, min(4, j))] for j in (i - 1, i, i + 1, i + 2)]
    return 0.5 * ((2 * p[1]) + (p[2] - p[0]) * q + (2 * p[0] - 5 * p[1] + 4 * p[2] - p[3]) * q * q + (3 * p[1] - p[0] - 3 * p[2] + p[3]) * q ** 3)


RP = [along(i / 40) for i in range(161)]; RS = [0.0]
for a, b in zip(RP, RP[1:]): RS.append(RS[-1] + (b - a).length)


def wid(i): return wv0.lerp(wv1, min(1.0, i / 60)).normalized()


belt2 = webbing("sangle_lieu"); fade_obj(belt2, PLK)
E.PLACE.append(strap("sangle_retour", [(p, wid(i)) for i, p in enumerate(RP)], belt2, s0=ZTOP))
# the tongue rides the webbing; the buckle and its red button stand by the seat
S_TONGUE = float(os.environ.get("E02_TG", "24.5"))


def on_belt(s):
    i = max(0, min(len(RP) - 2, next((j for j, v in enumerate(RS) if v > s), len(RS)) - 1)); q = (s - RS[i]) / (RS[i + 1] - RS[i])
    return RP[i].lerp(RP[i + 1], q), (RP[i + 1] - RP[i]).normalized(), wid(i)


def basis(down, wx):
    z = -down; x = (wx - z * wx.dot(z)).normalized(); y = z.cross(x); return Matrix((x, y, z)).transposed().to_euler()


LIEU = ("languette", "languette_poignee", "boucle", "bouton")
for n in LIEU:
    for sl in O[n].material_slots: fade_obj(sl.material, PLK)
    E.PLACE.append(O[n])
for n in LIEU[:2]:
    for f in list(range(0, F(1.6))) + list(range(F(20.4), N + 1)):
        t = f / FPS; a = state(t)[0] - (0 if t < 10 else TOTAL)
        p, tg_, w_ = on_belt(S_TONGUE + rad(max(a, -400)) * R_ROLL * 0.45)      # the hand takes up less than the reel gives: it stays in the frame
        e = basis(tg_, w_)
        if n == "languette": p = p - e.to_matrix().col[1] * 0.55              # the plate hangs in front of the webbing
        kvec(O[n], "location", f, p * CM)
        for i in range(3): k(O[n], "rotation_euler", i, f, e[i])
BK = Vector([float(x) for x in os.environ.get("E02_BK", "0.3,-5.7,-0.0").split(",")])
be = basis(Vector((0.25, -0.15, -1)).normalized(), Vector((0.70, -0.71, 0)))
for n in LIEU[2:]: O[n].location = BK * CM; O[n].rotation_euler = be
E.place_done()
E.place_light("soleil", "AREA", (0.62, 0.32, 0.36), Vector((0, 0, 0.05)), 30.0, (1.0, 0.5, 0.2), 0.25)     # the low sun through the window: it rakes the pillar
E.place_light("plafonnier", "POINT", (-0.25, -0.30, 0.30), None, 4.5, (1.0, 0.86, 0.7), 0.05)
_sc = Vector((ST[0], ST[1], ST[2])) * CM
E.place_light("siege_face", "AREA", tuple(_sc + Vector((-0.45, -0.30, 0.45))), _sc, 9.0, (1.0, 0.82, 0.66), 0.4)
E.place_light("siege_contre", "AREA", tuple(_sc + Vector((0.25, 0.45, 0.5))), _sc, 16.0, (1.0, 0.5, 0.22), 0.3)
E.place_light("dehors", "AREA", (0.5, -0.5, 0.6), Vector((0, 0, 0.1)), 3.0, (0.55, 0.7, 1.0), 0.6)

# ───────── 6 · the camera (short lens in the car, 50 mm once the object is alone) ─────────
CANDS = {   # the first image: (centre, direction, frame height, subject on screen px, lens mm) — a board of four (E02_CAND)
    "A": ((-1.5, 0, 0.5), (-0.55, -0.80, -0.24), 27, (400, 880), 24),
    "B": ((-1.5, 0, 0.5), (-0.45, -0.80, -0.42), 28, (380, 900), 20),
    "C": ((-1.5, 0, 0.5), (-0.62, -0.77, -0.10), 28, (400, 900), 24),
    "D": ((-1.5, 0, 0.5), (-0.72, -0.62, -0.32), 27.5, (400, 880), 20),
    "E": ((-1.5, 0, 0.5), (-0.72, -0.62, -0.32), 37, (330, 880), 20),      # wider: the seat enters past the webbing
    "F": ((-1.5, 0, 0.5), (-0.80, -0.56, -0.22), 35, (330, 880), 20),
}
C0 = CANDS[os.environ.get("E02_CAND", "E")]; LP = C0[4]
LENS_K = [(0.0, LP), (1.0, 38.0), (1.9, 50.0), (20.6, 50.0), (21.0, 38.0), (22.0, LP)]


def lens_at(t):
    for (ta, la), (tb, lb) in zip(LENS_K, LENS_K[1:]):
        if ta <= t <= tb: return la + (lb - la) * smooth((t - ta) / (tb - ta))
    return 50.0


def pose(t, c, d, hh, sp):
    L = lens_at(t); s = 50.0 / L
    return (t, c, d, hh * L / 50.0, (540 + (sp[0] - 540) * s, 960 + (sp[1] - 960) * s))


E.camera([
    pose(0.0, *C0[:4]),
    pose(1.0, (-1.5, 0, 0.5), (-0.70, -0.68, -0.10), 25, (430, 840)),
    pose(1.9, (-2.5, 0, 0.5), (-0.78, -0.58, 0.16), 19, (480, 800)),
    pose(3.0, (-3.6, 0, 0.6), (-0.80, -0.52, 0.30), 24.5, (515, 760)),      # it blooms along its axis
    pose(4.9, (-3.4, 0, 0.6), (-0.75, -0.59, 0.32), 24.5, (515, 760)),
    pose(5.5, (-0.5, 0, 0.3), (-0.10, -0.96, 0.26), 18.5, (520, 790)),      # it closes while we go round to the spring's end
    pose(6.3, (3.0, 0, 0.0), (0.78, -0.58, 0.22), 13.2, (460, 790)),        # ① the spring
    pose(7.8, (3.0, 0, 0.0), (0.84, -0.50, 0.22), 12.6, (460, 790)),
    pose(8.7, (-0.6, 0, 0.0), (-0.05, -0.96, 0.24), 17, (520, 790)),      # back round
    pose(9.7, (-3.6, 0, 0.0), (-0.84, -0.50, 0.18), 13.6, (460, 790)),      # ② the disc
    pose(11.4, (-3.8, 0, 0.1), (-0.88, -0.44, 0.16), 12.4, (460, 800)),
    pose(12.3, (-3.8, 0, 0.2), (-0.88, -0.44, 0.16), 12.8, (460, 810)),
    pose(13.6, (-3.4, 0, 0.9), (-0.86, -0.47, 0.16), 14.4, (460, 800)),   # ③ the ring and the lock
    pose(14.6, (-3.2, 0, 1.0), (-0.85, -0.49, 0.16), 14.4, (460, 800)),
    pose(15.7, (-2.2, 0.6, 3.2), (-0.74, -0.64, 0.12), 22, (460, 760)),   # the webbing and its rule
    pose(17.2, (-2.2, 0.6, 2.8), (-0.76, -0.62, 0.12), 22, (460, 750)),
    pose(18.6, (-3.0, 0, 0.8), (-0.86, -0.48, 0.16), 16.5, (460, 700)),   # the answer
    pose(19.9, (-2.4, 0, 0.7), (-0.84, -0.52, 0.12), 17, (460, 700)),
    pose(21.0, (-1.5, 0, 0.5), (-0.70, -0.68, -0.10), 25, (430, 840)),
    pose(22.0, *C0[:4]),
], drift=(3.0, 1.0))
for f in range(N + 1):
    t = f / FPS
    k(E.cam.data, "lens", 0, f, lens_at(t), "LINEAR")
    w = max(1 - smooth(t / 1.5), smooth((t - 20.6) / 1.4))
    if w > 0: k(E.cam.data, "dof.aperture_fstop", 0, f, 5.6 + (16.0 - 5.6) * w, "LINEAR")

E.finish(
    anchors={"ressort": ["ressort"], "disque": ["disque"], "verrou": ["verrou"], "axe_verrou": ["axe_verrou"], "couronne": ["couronne"], "cliquet": ["cliquet"], "bati": ["bati"]},
    motion={},
)
