# ÉCLATÉ E01 — La serrure : un cylindre européen double 30×30, ta clé et celle du voisin (docs/recette-eclate.md ;
# pas à pas : docs/chaine-eclate.md). Les pièces viennent de Sculta (../sculta/*.sculta → *.glb, en cm) ; Blender ne fait
# que la lumière, la caméra, les matières et l'animation. Le fond (halo) et les textes sont posés après.
#   blender -b -P eclate.py -- <kit/blender> <dossier> <sortie> <all|anchors|events|f1,f2,…> <échantillons> [draft]
# Axes (ceux de Sculta) : X = l'axe du cylindre (la clé entre de −x vers +x, côté palier à −x), Z = le haut (l'ailette,
# les goupilles), −Y = vers la caméra ; le chant de la porte (la têtière, le pêne qui sort) est à +y. 1 unité Sculta = 1 cm.
# Le film : la clé du voisin entre (image 0, sur le palier, sous la minuterie) · l'éclaté de la moitié côté clé · la coupe ·
# ① ta clé soulève les goupilles, toutes pile sur la ligne · ② le rotor tourne d'un tour, la came pousse le pêne hors de son
# coffre · ③ la clé du voisin : un cran diffère, une goupille dépasse, le rotor bute · la réponse · le palier revient (la boucle).
import bpy, bmesh, sys, math, os
from mathutils import Vector

sys.path.insert(0, sys.argv[sys.argv.index("--") + 1])
from sdb import materials as M, assets as A
from sdb.eclate import Eclate, CM, VEILLE, SIGNAL, INK, ease_io, ease_out, smooth

E = Eclate(sys.argv)
O, T, F, FPS, N, k, kvec, ev = E.O, E.T, E.F, E.FPS, E.N, E.k, E.kvec, E.ev
D = E.D

# ───────── the measures (cm) — the same as ../sculta/detail.sculta (written by its generator) ─────────
XO = [-2.55, -2.15, -1.75, -1.35, -0.95]          # the five pins on the landing side (pitch 4 mm)
H = [0.20, 0.40, 0.10, 0.30, 0.00]                # your key: the blade's top at the bottom of each cut (1 mm per step: enlarged)
HW = [0.20, 0.40, 0.30, 0.30, 0.00]               # the neighbour's key: the same profile, ONE cut differs (the 3rd, 2 mm shallower)
ZR, R, DRV, ZTOP, FACE, BLADE = -0.05, 0.635, 0.5, 2.25, -2.95, 2.4   # pin at rest, shear line, driver, chamber top, face, blade
EDGE = 3.5                                        # the door's edge (the lock's front plate): the bolt's nose at rest


def top(h, u):
    """The blade's top edge at u cm from the shoulder: a flat-bottomed cut under every pin, the tip a ramp."""
    t = min(0.45, 2.2 * (BLADE - u))
    for i in range(5): t = min(t, h[i] + 1.6 * max(0.0, abs(u - (0.4 + 0.4 * i)) - 0.04))
    return t


def pin_bottom(h, s, x):
    """Where a key pin's tip sits when the key is s cm out of the face (0 = home): on the blade, or fallen into the keyway."""
    u = x - (FACE - s)
    return max(ZR, top(h, u)) if 0.0 <= u <= BLADE else ZR


def cyc(u):
    u = min(max(u, 0.0), 1.0); return u - math.sin(2 * math.pi * u) / (2 * math.pi)


# ───────── the plugs: one Sculta piece for the ten chambers; the key side's five open, the inner five stay shut ─────────
def split(name, new, keep_new):
    src = O[name]; mw = src.matrix_world.copy()
    dup = src.copy(); dup.data = src.data.copy(); dup.name = new; E.sc.collection.objects.link(dup)
    for ob, keep in ((src, lambda w: not keep_new(w)), (dup, keep_new)):
        bm = bmesh.new(); bm.from_mesh(ob.data)
        bmesh.ops.delete(bm, geom=[v for v in bm.verts if not keep(mw @ v.co)], context="VERTS")
        bm.to_mesh(ob.data); bm.free(); ob.data.update()
    O[new] = dup


split("bouchons", "bouchons_int", lambda w: w.x > 0)

# ───────── the organs: who is named when ─────────
GC = [f"gc{i}" for i in range(5)]; CG = [f"cg{i}" for i in range(5)]; RS = [f"rs{i}" for i in range(5)]
ORGAN = E.organs({
    "goupilles": GC + CG + RS + ["bouchons"],
    "cle": "cle",
    "voisin": "cle_voisin cle_voisin_tete",
    "rotor": "rotor came pene",
    "interieur": "gc_int cg_int rs_int bouchons_int rotor_int vis",
    "corps": "corps",
})
E.materials(
    windows=[(1.9, 3.3, {"goupilles", "cle", "voisin"}),             # the opening: the pairs alone are lit, the body goes bronze (the hook reads over it)
             (3.3, 5.35, {"goupilles", "rotor", "cle", "voisin"}),   # then the rotor and the cam (② ③); the inner half also in the shade
             (T["goupilles"][0], T["goupilles"][1], {"goupilles", "cle"}), (T["rotor"][0], T["rotor"][1], {"rotor", "cle"}),
             (T["voisin"][0], T["voisin"][1], {"goupilles", "voisin"})],
    hatch={"dos_corps": 1, "dos_rotor": -1, "dos_rotor_int": -1},
    override={},
)

# ───────── pivots ─────────
for _o in O.values():   # the engine now gives every piece its own mesh at import; kept, harmless
    if _o.data.users > 1: _o.data = _o.data.copy()
for i, x in enumerate(XO):
    E.origin(GC[i], (x, 0, 0))            # on the cylinder's axis: they go round with the rotor
    E.origin(CG[i], (x, 0, 0))
    E.origin(RS[i], (x, 0, ZTOP))         # its top, fixed under the plug: it shortens upward
E.origin("rs_int", (1.75, 0, ZTOP))
for n in ("cle", "cle_voisin", "cle_voisin_tete"): E.origin(n, (FACE, 0, 0))   # on the axis, at the shoulder
for n in ("rotor", "dos_rotor", "av_rotor"): E.origin(n, (-1.73, 0, 0))
E.origin("came", (0, 0, 0))
E.origin("vis", (0, 0, 2.0))              # on the screw's axis (Y): it unscrews about it
L0 = E.rest()

# ───────── 1 · the opening: the key side only ─────────
# the screw unscrews and flies off; the key side's plugs lift; then, pair after pair (from the face inward), the spring, the
# driver and the key pin rise out of their chamber and stack just above it (short gaps: the stack stays under the search bar);
# the rotor slides out once its pins are clear, the cam drops forward. The inner half stays shut, in the shade (bronze).
EXP = {"vis": ((0, -7.0, -8.0), 0), "bouchons": ((0, 0, 3.1), 1), "came": ((0, -1.4, 0.2), 2), "rotor": ((-1.5, 0, 0), 5)}
for i in range(5): EXP.update({RS[i]: ((0, 0, 3.05), 2), CG[i]: ((0, 0, 2.8), 3), GC[i]: ((0, 0, 2.68), 4)})
SPREAD = Vector((1.0, 1.0, 1.0))     # the offsets above are already the real gaps (cm)
SPIN = {"vis": (1, -1, (0, -1, 0), (1.5, 2.05))}


def col(n): return int(n[2:]) if n[:2] in ("gc", "cg", "rs") and n[2:].isdigit() else None


def fly(n, d):
    if n in SPIN: return SPIN[n][3][1]
    c = col(n)
    if c is not None: return 2.22 + 0.11 * c + {"rs": 0.0, "cg": 0.06, "gc": 0.12}[n[:2]]   # the cascade, pair by pair
    return {"bouchons": 2.12, "came": 3.3, "rotor": 3.45}[n]


def back(n, d):
    c = col(n)
    if c is not None: return 4.15 + 0.045 * (4 - c) + {"gc": 0.0, "cg": 0.07, "rs": 0.14}[n[:2]]   # the key pins land one after the other (before 5.0)
    return {"rotor": 4.05, "came": 4.35, "bouchons": 4.5, "vis": 4.55}[n]


E.explode(EXP, SPIN, SPREAD, fly_start=fly, back_start=back, breath=0.03)
for n in RS: E.spring_out(n, 2, 0.08)
# the screw: unscrewed, it flies out of the frame and stays away (it would point at the lens in the cut) ; it is back in the door
E.khide(O["vis"], 0, False); E.khide(O["vis"], F(2.9), True); E.khide(O["vis"], F(21.4), False)
E.spring_events(("rs2",))
# shade, during the opening (shadow-only boxes: no camera, no bounce, faded in and out): the inner half stays shut and dark;
# the key half's lower body too while the camera is close on the pairs (the hook and the map read over it), until the rotor leaves
def shade(name, lo, hi, keys):
    bpy.ops.mesh.primitive_cube_add(size=1, location=Vector([(a + b) / 2 for a, b in zip(lo, hi)]) * CM)
    o = bpy.context.object; o.name = name; o.scale = Vector([b - a for a, b in zip(lo, hi)]) * CM
    for a in ("visible_camera", "visible_transmission", "visible_volume_scatter"): setattr(o, a, False)   # seen by the reflections: black (the brass mirrors it)
    m = bpy.data.materials.new("S_" + name); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear()
    tr = nt.nodes.new("ShaderNodeBsdfTransparent"); df = nt.nodes.new("ShaderNodeBsdfDiffuse"); df.inputs[0].default_value = (0, 0, 0, 1)
    mx = nt.nodes.new("ShaderNodeMixShader"); ou = nt.nodes.new("ShaderNodeOutputMaterial")
    nt.links.new(tr.outputs[0], mx.inputs[1]); nt.links.new(df.outputs[0], mx.inputs[2]); nt.links.new(mx.outputs[0], ou.inputs[0])
    for f, v in keys: k(nt, mx.inputs[0].path_from_id() + ".default_value", 0, f, v)
    o.data.materials.append(m)
    E.khide(o, 0, True); E.khide(o, keys[1][0], False); E.khide(o, keys[-1][0] + 1, True)


shade("ombre_int", (0.55, -1.0, -1.0), (3.25, 1.0, 2.6), ((0, 0.0), (F(1.9), 0.0), (F(2.4), 0.85), (F(4.6), 0.85), (F(5.2), 0.0)))
shade("ombre_bas", (-3.1, -1.0, -1.0), (0.55, 1.0, 1.5), ((0, 0.0), (F(2.0), 0.0), (F(2.5), 0.8), (F(3.25), 0.8), (F(3.7), 0.0)))

# ───────── 2 · the cut (eclate.json → coupe) ─────────
CUTF, UNCUTF = E.cut(slide_cm=(0.6, -7.0, 6.0))
for _n in ("corps", "rotor", "rotor_int"):   # the front quarter, once slid away, is hidden: the camera is 30 cm off, it hung blurred at the frame edge
    E.khide(O["av_" + _n], CUTF + 16, True); E.khide(O["av_" + _n], UNCUTF, False)

# ───────── 3 · the keys: the neighbour's enters at image 0, yours at ①, the neighbour's again at ③ ─────────
S_WAIT = 2.6                              # waiting in front of the face, the tip 2 mm out


def s_voisin(t):
    entry = lambda tp: S_WAIT * (1 - cyc((tp - 21.2) / 1.9))      # 21.2 → 23.1 : image 0 (= 22.0) is in the middle of it
    if t < 1.1: return entry(t + D)
    if t < 1.55: return 0.0
    if t < 2.0: return 3.0 * ease_io((t - 1.55) / 0.45)            # pulled out as it opens
    if t < 2.6: return 3.0 + 9.0 * ((t - 2.0) / 0.6) ** 2          # and away, out of the frame
    if t < 12.45: return 12.0
    if t < 13.2: return S_WAIT + (10.0 - S_WAIT) * (1 - ease_out((t - 12.45) / 0.75))
    if t < 14.6: return S_WAIT * (1 - cyc((t - 13.2) / 1.4))
    if t < 16.6: return 0.0
    if t < 17.4: return S_WAIT * cyc((t - 16.6) / 0.8)
    if t < 21.2: return S_WAIT
    return entry(t)


def s_cle(t):
    if t < 4.9: return 12.0
    if t < 5.9: return S_WAIT + (10.0 - S_WAIT) * (1 - ease_out((t - 4.9) / 1.0))   # arrives while the body closes
    if t < 6.2: return S_WAIT
    if t < 8.9: return S_WAIT * (1 - cyc((t - 6.2) / 2.7))      # ① it slides in: every pin rides its cuts
    if t < 11.9: return 0.0
    return S_WAIT * cyc((t - 11.9) / 0.6)


ROT_A, ROT_B = 9.7, 11.7                  # ② one full turn (a euro cylinder throws its bolt in one turn)
BUMPS = (15.6, 16.05)                      # ③ the neighbour's key: the rotor tries, and stops dead


def theta(t):
    """The rotor's angle (deg) about +X; positive: the cam's lobe goes round toward −Y, then drags the bolt toward +Y (the edge)."""
    a = 360.0 * ease_io((t - ROT_A) / (ROT_B - ROT_A)) if t >= ROT_A else 0.0
    for b in BUMPS:
        u = (t - b) / 0.36
        if 0 <= u <= 1: a += 5.0 * (smooth(u / 0.3) if u < 0.3 else 1 - ease_io((u - 0.3) / 0.7))
    return a


def bump_only(t): return theta(t) - (360.0 * ease_io((t - ROT_A) / (ROT_B - ROT_A)) if t >= ROT_A else 0.0)


KEYS_OVR = lambda f: f <= F(2.0) or f >= F(5.0)     # the explode owns the pins in between
series = {n: [] for n in GC}
for f in range(N + 1):
    t = f / FPS
    sv, sc_ = s_voisin(t), s_cle(t)
    th = math.radians(theta(t))
    # the keys
    kvec(O["cle"], "location", f, L0["cle"] + Vector((-sc_, 0, -6.0 * ((t - 12.5) / 0.35) ** 2 if 12.5 < t < 12.9 else 0.0)) * CM)
    k(O["cle"], "rotation_euler", 0, f, th if t < 12.0 else math.radians(360))
    for n in ("cle_voisin", "cle_voisin_tete"):
        kvec(O[n], "location", f, L0[n] + Vector((-sv, 0, 0)) * CM)
        k(O[n], "rotation_euler", 0, f, math.radians(bump_only(t)))
    # the rotor, the cam and the bolt go round with the key
    for n in ("rotor", "dos_rotor", "came"): k(O[n], "rotation_euler", 0, f, th)
    if f >= F(5.0):
        a = abs(theta(t)) if t < ROT_B + 0.1 else 360.0
        dy = 1.2 * smooth((a - 150.0) / 60.0) if t < 21.5 else 0.0
        kvec(O["pene"], "location", f, L0["pene"] + Vector((0, dy, 0)) * CM)
    # the pins: each key pin rides the blade of whichever key is in, its driver on top, its spring squeezed above
    if not KEYS_OVR(f): continue
    for i, x in enumerate(XO):
        b = ZR
        if sc_ < 11: b = max(b, pin_bottom(H, sc_, x))
        if sv < 11: b = max(b, pin_bottom(HW, sv, x))
        dz = b - ZR
        series[GC[i]].append((f, dz))
        kvec(O[GC[i]], "location", f, L0[GC[i]] + Vector((0, -math.sin(th) * dz, math.cos(th) * dz)) * CM)
        k(O[GC[i]], "rotation_euler", 0, f, th)
        kvec(O[CG[i]], "location", f, L0[CG[i]] + Vector((0, 0, dz)) * CM)
        rest = ZTOP - (ZR + R - H[i] + DRV)
        k(O[RS[i]], "scale", 2, f, (rest - dz) / rest * CM)
# visibility: the neighbour's key away from 2.6 s to 12.45 s; yours from 4.9 s to 12.9 s
for n in ("cle_voisin", "cle_voisin_tete"): E.khide(O[n], 0, False); E.khide(O[n], F(2.6), True); E.khide(O[n], F(12.45), False)
E.khide(O["cle"], 0, True); E.khide(O["cle"], F(4.9), False); E.khide(O["cle"], F(12.9), True)

# the events of the gestures (sounds, texts and voice land on them)
for i, n in enumerate(GC):
    # « tombe en place » : the last time the pin drops off a crest before it settles in its own cut (your key, ①)
    ser = [(f, v) for f, v in series[n] if F(6.2) <= f <= F(9.2)]
    last = None
    for j in range(1, len(ser) - 1):
        if ser[j][1] > ser[j - 1][1] + 1e-6 and ser[j][1] >= ser[j + 1][1] - 1e-9: last = ser[j][0]
    if last is not None: ev("goupille_tombe", (last + 2) / FPS, piece=n, note="la goupille quitte la dernière crête et tombe dans son cran")
ev("ligne_alignee", 8.9, note="ta clé à fond : les cinq paires coupées pile sur la ligne de cisaillement, qui s'allume")
ev("rotor_tourne", ROT_A, fin=ROT_B, note="un tour : la clé, le rotor, les goupilles de clé et la came tournent ; les contre-goupilles restent")
_t150 = next(f / FPS for f in range(F(ROT_A), F(ROT_B) + 1) if abs(theta(f / FPS)) >= 150)
_t210 = next(f / FPS for f in range(F(ROT_A), F(ROT_B) + 1) if abs(theta(f / FPS)) >= 210)
ev("pene_sort", _t150, fin=_t210, note="le lobe de la came entre dans l'encoche et pousse le pêne de 12 mm hors de la têtière")
ev("cle_retiree", 11.9, fin=12.5)
ev("voisin_entre", 13.2, fin=14.6, piece="cle_voisin", note="la clé du voisin entre : les goupilles montent et retombent sur ses crans")
ev("voisin_sort", 16.6, fin=17.4, piece="cle_voisin", note="la clé du voisin ressort ; les goupilles retombent")
ev("goupille_trop_haute", 14.6, piece="gc2", note="la clé du voisin à fond : la 3e goupille de clé dépasse la ligne de 2 mm (en rouge)")
for b in BUMPS: ev("cle_bute", b + 0.36 * 0.3, piece="cle_voisin", note="le rotor force de 5° et bute sur la goupille à cheval")


# ───────── 3b · the bolt and its case: seen only for ② (the case in chalk lines, X-ray; the bolt full inside it) ─────────
def fade_in_out(nt, keys):
    out = next(n for n in nt.nodes if n.type == "OUTPUT_MATERIAL"); src = out.inputs[0].links[0].from_socket
    tr = nt.nodes.new("ShaderNodeBsdfTransparent"); mx = nt.nodes.new("ShaderNodeMixShader")
    nt.links.new(tr.outputs[0], mx.inputs[1]); nt.links.new(src, mx.inputs[2]); nt.links.new(mx.outputs[0], out.inputs[0])
    p = mx.inputs[0].path_from_id() + ".default_value"
    for f, v in keys: k(nt, p, 0, f, v)


PENE_ON = ((0, 0.0), (F(9.15), 0.0), (F(9.55), 1.0), (F(12.05), 1.0), (F(12.5), 0.0))
for sl in O["pene"].material_slots: fade_in_out(sl.material.node_tree, PENE_ON)
E.khide(O["pene"], 0, True); E.khide(O["pene"], F(9.15), False); E.khide(O["pene"], F(12.5) + 1, True)
chalk = bpy.data.materials.new("C_coffre"); chalk.use_nodes = True; _nt = chalk.node_tree; _nt.nodes.clear()
_em = _nt.nodes.new("ShaderNodeEmission"); _em.inputs[0].default_value = (*INK, 1); _em.inputs[1].default_value = 0.75
_on = _nt.nodes.new("ShaderNodeOutputMaterial"); _nt.links.new(_em.outputs[0], _on.inputs[0])
fade_in_out(_nt, PENE_ON)
# the case's lower part, where the bolt runs under the cylinder (the cam's lobe reaches into it), and its front plate
for nm, lo, hi in (("coffre", (-0.8, -1.35, -2.6), (0.8, EDGE, -0.9)), ("tetiere", (-1.0, EDGE, -2.95), (1.0, EDGE + 0.25, -0.55))):
    bpy.ops.mesh.primitive_cube_add(size=1, location=Vector([(a + b) / 2 for a, b in zip(lo, hi)]) * CM)
    _o = bpy.context.object; _o.name = nm; _o.scale = Vector([b - a for a, b in zip(lo, hi)]) * CM
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    _w = _o.modifiers.new("w", "WIREFRAME"); _w.thickness = 0.045 * CM; _w.use_replace = True; _w.use_even_offset = False
    _o.data.materials.append(chalk); _o.visible_shadow = False
    E.khide(_o, 0, True); E.khide(_o, F(9.15), False); E.khide(_o, F(12.5) + 1, True)


# ───────── 4 · the shear line: it lights green when every pair is cut on it, red where a pin crosses it ─────────
def glow(name, col, size_cm, loc_cm, on, round_=False):
    if round_: bpy.ops.mesh.primitive_cylinder_add(radius=0.5, depth=1, vertices=48, location=Vector(loc_cm) * CM)
    else: bpy.ops.mesh.primitive_cube_add(size=1, location=Vector(loc_cm) * CM)
    o = bpy.context.object; o.name = name; o.scale = Vector(size_cm) * CM
    m = M.emission("G_" + name, col, 0.0); o.data.materials.append(m)
    nt = m.node_tree; bsdf = next(n for n in nt.nodes if n.type == "BSDF_PRINCIPLED")
    p = bsdf.inputs["Emission Strength"].path_from_id() + ".default_value"
    (a, b), e = on
    for f, v in ((0, 0.0), (F(a), 0.0), (F(a) + 5, e), (F(b) - 6, e), (F(b), 0.0)): k(nt, p, 0, f, v)
    E.khide(o, 0, True); E.khide(o, F(a), False); E.khide(o, F(b) + 1, True)
    return o
glow("ligne_verte", VEILLE, (2.4, 0.012, 0.05), (-1.73, -0.2, R), ((8.9, 10.2), 9.0))
glow("ligne_rouge", SIGNAL, (2.4, 0.012, 0.05), (-1.73, -0.2, R), ((14.6, 16.7), 8.0))
glow("trop_haute", SIGNAL, (0.33, 0.33, 0.2), (XO[2], 0, R + 0.1), ((14.6, 16.7), 2.2), round_=True)   # the part of the 3rd key pin above the line

# ───────── 5 · the light (the studio dims while the landing is there: the timer light rakes the door) ─────────
E.place_window(0.9, 1.5, 20.5, 21.3)
E.studio((-1.2, 0, 0.8))
for _L in list(bpy.data.lights):
    _e = _L.energy
    for f, v in ((0, 0.25 * _e), (E.IN0, 0.25 * _e), (E.IN1, _e), (E.OUT0, _e), (E.OUT1, 0.25 * _e), (N, 0.25 * _e)): k(_L, "energy", 0, f, v)

# ───────── 6 · the place: your front door seen from the landing, under the timer light — first and last second ─────────
ev("lieu_s_efface", E.IN0 / FPS, fin=E.IN1 / FPS, note="le palier passe en transparent, la minuterie s'éteint")
ev("lieu_revient", E.OUT0 / FPS, fin=E.OUT1 / FPS)
door = E.place_mat("P_porte", (0.045, 0.014, 0.01), 0.34, coat=0.2, noise=0.05)        # an oxblood painted leaf
jamb = E.place_mat("P_huisserie", (0.34, 0.31, 0.26), 0.45, noise=0.04)                # the cream frame and casing
inox = E.place_mat("P_inox", (0.62, 0.61, 0.58), 0.26, metal=1.0, detail=True)         # the plate, the lever
plast = E.place_mat("P_poussoir", (0.58, 0.56, 0.52), 0.35, noise=0.03)                # the timer switch
plaster = E.place_fade(M.scan("P_platre", A.polyhaven_tex("painted_plaster_wall"), scale=0.9, tint=(0.1, 0.095, 0.09), box=True, normal=1.4))
voyant = E.place_fade(M.emission("P_voyant", (1.0, 0.33, 0.04), 5.0))                   # the switch's amber light: the timer is on


def pbox(name, mat, xs, ys, zs, bev=0.0, seg=3):
    bpy.ops.mesh.primitive_cube_add(size=1, location=Vector(((xs[0] + xs[1]) / 2, (ys[0] + ys[1]) / 2, (zs[0] + zs[1]) / 2)) * CM)
    o = bpy.context.object; o.scale = Vector((xs[1] - xs[0], ys[1] - ys[0], zs[1] - zs[0])) * CM
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    if bev: b = o.modifiers.new("b", "BEVEL"); b.width = bev * CM; b.segments = seg
    return E.place(o, mat, name, smooth=bool(bev))


def ball(name, mat, r, loc):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r * CM, location=Vector(loc) * CM, segments=48, ring_count=24)
    return E.place(bpy.context.object, mat, name)


Y90, X90 = (0, math.radians(90), 0), (math.radians(90), 0, 0)
pbox("porte", door, (-2.5, 2.5), (-75, EDGE), (-100, 110), bev=0.3)                     # its edge rounded: the light catches it
pbox("moulure_v", door, (-3.4, -2.5), (-5.9, -4.5), (-9.0, 50), bev=0.4, seg=4)           # the panel's moulding, just past the plate
pbox("moulure_h", door, (-3.4, -2.5), (-60, -4.5), (48.6, 50), bev=0.4, seg=4)
pbox("moulure_b", door, (-3.4, -2.5), (-60, -4.5), (-10.4, -9.0), bev=0.4, seg=4)
pbox("huisserie", jamb, (-3.4, 2.5), (EDGE + 0.3, 10.0), (-100, 110), bev=0.2)           # the frame, a 3 mm gap from the edge
pbox("chambranle", jamb, (-4.1, -3.0), (10.0, 16.0), (-100, 110), bev=0.35, seg=4)      # the casing, in two steps
pbox("chambranle2", jamb, (-4.5, -3.0), (10.0, 11.6), (-100, 110), bev=0.3, seg=4)
pbox("mur", plaster, (-3.2, -3.0), (16.0, 90.0), (-100, 110))
pbox("interrupteur", plast, (-3.9, -3.2), (18.5, 25.5), (22.0, 29.0), bev=0.45, seg=4)  # the timer switch, on the wall by the frame
E.cyl("poussoir", voyant, 1.45, 0.7, (-4.2, 22.0, 25.5), rot=Y90)                      # its push-button glows amber: the timer is on
pbox("plaque", inox, (-2.8, -2.5), (-2.4, 2.4), (-4.5, 12.5), bev=0.25)                  # the lever's plate, over the cylinder (70 mm apart)
E.cyl("rosace_bequille", inox, 1.1, 1.0, (-3.3, 0, 7.0), rot=Y90)
E.cyl("bequille_tige", inox, 0.75, 3.0, (-5.0, 0, 7.0), rot=Y90)
E.cyl("bequille", inox, 0.85, 11.5, (-6.2, -5.25, 7.0), rot=X90)                       # the lever points away from the edge
ball("bequille_coude", inox, 0.85, (-6.2, 0.5, 7.0)); ball("bequille_bout", inox, 0.85, (-6.2, -11.0, 7.0))
E.place_done()
E.place_light("minuterie", "POINT", (-0.18, 0.10, 0.60), None, 30.0, (1.0, 0.62, 0.32), 0.04)   # the landing's ceiling light: high, close to the door: it rakes it
E.place_light("voyant_l", "POINT", (-0.05, 0.22, 0.255), None, 0.25, (1.0, 0.45, 0.1), 0.004)
# ② the bolt sits in the cylinder's shadow: a small fill from below, only while it is shown
_fl = bpy.data.lights.new("fill_pene", "POINT"); _fl.energy = 0.0; _fl.shadow_soft_size = 0.02; _fl.color = (1.0, 0.9, 0.8)
_fo = bpy.data.objects.new("fill_pene", _fl); E.sc.collection.objects.link(_fo); _fo.location = Vector((-6.0, -8.0, -9.0)) * CM
for f, v in ((0, 0.0), (F(9.15), 0.0), (F(9.55), 0.8), (F(12.05), 0.8), (F(12.5), 0.0)): k(_fl, "energy", 0, f, v)

# ───────── 7 · the camera: (time s, subject centre cm, direction subject → camera, frame height cm, subject on screen px) ─────────
# the landing is shot with a short lens (close, low, the room around the key), then the lens lengthens to the film's 50 mm
# as the landing fades. The engine frames at 50 mm: each pose is converted (frame height × L/50, offset × 50/L).
CANDS = {   # the first image (centre, direction, frame height, subject on screen, lens mm), chosen on a board of four (E01_CAND)
    "A": ((-5.2, 0, 0), (-0.32, -0.80, -0.50), 16, (560, 1000), 22),
    "B": ((-5.2, 0, 0), (-0.26, -0.84, -0.47), 16, (600, 1000), 22),
    "C": ((-5.2, 0, 0), (-0.38, -0.76, -0.52), 17, (560, 1020), 20),
    "D": ((-5.2, 0, 0), (-0.30, -0.78, -0.55), 18, (580, 1040), 20),
}
C0 = CANDS[os.environ.get("E01_CAND", "B")]; LP = C0[4]   # B (board of four, retouches 18/12): the most grazing, the frame and the lit switch inside the frame, the key 48 %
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
    pose(1.0, (-3.6, 0, 0.8), (-0.52, -0.74, -0.38), 12.5, (520, 940)),    # closer: the landing fades
    pose(1.9, (-1.6, 0, 1.0), (-0.52, -0.82, -0.12), 10.5, (480, 860)),    # the object alone, the screw turns
    pose(2.9, (-1.75, 0, 4.2), (-0.44, -0.87, 0.16), 8.6, (450, 605)),     # close on the key half: five pairs rise in cascade, each pin readable
    pose(4.0, (-2.2, 0, 2.5), (-0.32, -0.92, 0.20), 14.3, (420, 720)),     # it pulls back: the rotor out, the cam forward (② ③), under the search bar
    pose(4.7, (-2.0, 0, 2.0), (-0.28, -0.93, 0.22), 13.5, (430, 760)),     # the stack folds back in, still under the search bar
    pose(5.4, (-1.6, 0, 0.8), (-0.26, -0.93, 0.24), 10, (440, 800)),       # back together; your key arrives
    pose(6.2, (-2.0, 0, 0.8), (-0.22, -0.94, 0.26), 8.6, (430, 800)),      # the cut: five pairs, left of the buttons
    pose(8.0, (-1.9, 0, 0.8), (-0.20, -0.95, 0.24), 8.4, (430, 800)),      # ① the pins ride the cuts
    pose(9.4, (-1.8, 0, 0.8), (-0.22, -0.95, 0.22), 8.6, (430, 800)),      # the line lights
    pose(10.6, (0.0, 1.0, -0.8), (-0.70, -0.70, -0.06), 12, (480, 835)),   # ② level with the bolt: the rotor, the cam's lobe, the bolt leaving its case (toward the left)
    pose(11.9, (0.0, 1.0, -0.8), (-0.66, -0.74, -0.04), 12, (480, 835)),
    pose(13.2, (-2.1, 0, 0.8), (-0.24, -0.94, 0.26), 8.8, (430, 800)),     # ③ the neighbour's key (its black head at the left)
    pose(15.6, (-1.9, 0, 0.8), (-0.20, -0.95, 0.24), 8.6, (430, 800)),
    pose(17.2, (-1.4, 0, 0.6), (-0.32, -0.92, 0.18), 11, (440, 800)),      # the answer
    pose(19.6, (-1.6, 0, 0.7), (-0.50, -0.84, -0.02), 12, (440, 820)),
    pose(21.0, (-3.6, 0, 0.8), (-0.52, -0.74, -0.38), 12.5, (520, 940)),   # the landing comes back around it
    pose(22.0, *C0[:4]),                                                    # = image 0
])
FST = 22.0   # on the landing: the wall and its switch soft but readable
for f in range(N + 1):
    t = f / FPS
    k(E.cam.data, "lens", 0, f, lens_at(t), "LINEAR")
    w = max(1 - smooth(t / 1.5), smooth((t - 20.5) / 1.5))
    if w > 0: k(E.cam.data, "dof.aperture_fstop", 0, f, 5.6 + (FST - 5.6) * w, "LINEAR")

# ───────── anchors for the texts, events, or the render ─────────
E.finish(
    anchors={"goupilles": GC + CG, "rotor": ["rotor"], "came": ["came"], "pene": ["pene"], "trop_haute": ["gc2", "cg2"], "corps": ["corps"]},
    motion={},
)
