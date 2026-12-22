# ÉCLATÉ E08 — Le détendeur de gaz, seul, en boucle (docs/recette-eclate.md ; pas à pas : docs/chaine-eclate.md).
# Les pièces viennent de Sculta (../sculta/*.sculta → *.glb, en cm) ; Blender ne fait que la lumière, la caméra, les
# matières et l'animation. Le fond (halo) et les textes sont posés après (scripts/eclate.mjs, kit/eclate/etiquettes.html).
# Tout ce qui ne dépend pas de l'objet est dans le moteur commun : kit/blender/sdb/eclate.py. L'exemple complet, avec l'eau,
# les gouttes, un vrai lieu habillé : episodes/E90-groupe-de-securite/blender/eclate.py.
#
# MODÈLE (kit/template-eclate) : ce fichier anime la petite vanne de démonstration de ../sculta/detail.sculta, pour que
# la chaîne tourne dès `eclate -- new`. Chaque section se réécrit pour l'objet du dossier ; l'ordre des sections reste.
#   blender -b -P eclate.py -- <kit/blender> <dossier> <sortie> <all|anchors|events|f1,f2,…> <échantillons> [draft]
# Axes (ceux de Sculta) : X = le sens du fluide, Z = le haut, −Y = vers la caméra. 1 unité Sculta = 1 cm.
import bpy, sys, math
from mathutils import Vector

sys.path.insert(0, sys.argv[sys.argv.index("--") + 1])
from sdb import materials as M, assets as A
from sdb.eclate import Eclate, CM

E = Eclate(sys.argv)
O, T, F, FPS, N, k, kvec, ev = E.O, E.T, E.F, E.FPS, E.N, E.k, E.kvec, E.ev

# ───────── the organs: who is named when ─────────
# One organ per step of the film (eclate.json → textes.blocs): while it is named, every other piece goes bronze.
ORGAN = E.organs({
    "ressort": "ressort_clapet",
    "clapet": "clapet",
    "corps": "corps chapeau",
})
E.materials(
    windows=[(T["ressort"][0], T["ressort"][1], {"ressort"}), (T["clapet"][0], T["clapet"][1], {"clapet"})],
    hatch={"dos_corps": 1, "dos_chapeau": -1},   # the sense of the hatching on each brass section
    override={},                                 # {piece: matter} — a piece lost on the chalk changes matter (the pilot, E90: the disc goes black)
)

# ───────── pivots ─────────
# Every piece that turns or shortens gets its pivot on its real axis (cm), before E.rest().
E.origin("chapeau", (0, 0, 3.7))            # on the turret's axis (Z): it unscrews about it
E.origin("ressort_clapet", (0, 0, 2.45))    # its top, fixed under the cap: it shortens upward
L0 = E.rest()

# ───────── 1 · the opening ─────────
# EXP: {piece: ((dx, dy, dz) cm along its mounting axis, × SPREAD), rank d (0 = outside … the heart)}
EXP = {"chapeau": ((0, 0, 5.0), 0), "ressort_clapet": ((0, 0, 3.2), 1), "clapet": ((0, 0, 1.6), 2)}
SPREAD = Vector((0.8, 0.8, 0.8))   # tight: the object stays big in the 9:16 (recette → « Le découpage »)
# the threaded parts: (rotation channel, unscrew sign, unit axis outward, unscrew window s)
SPIN = {"chapeau": (2, 1, (0, 0, 1), (1.4, 2.1))}
E.explode(EXP, SPIN, SPREAD)        # defaults: flight at 2.1 + 0.045 × d, back at 4.2 + 0.04 × (dmax − d), all home before t.cut
E.spring_out("ressort_clapet", 2, 0.16)
E.spring_events(("ressort_clapet",))

# ───────── 2 · the cut (eclate.json → coupe) ─────────
E.cut(slide_cm=(0.6, -9.0, 2.4))

# ───────── 3 · the organs at work, one step each (t.ressort, t.clapet) ─────────
# The real gesture, enlarged if it must be (eclate.json → sources says so). Every gesture writes its event: the sounds,
# the texts and the voice land on it (eclate.json → sons[].ev, "at": "clapet_s_ouvre-0.2", "sur": "clapet_se_ferme").
FLUX_A, FLUX_B = F(6.9), F(8.3)                    # the fluid arrives, fills up to the disc
C_OPEN, C_SHUT = F(9.3), F(12.6)                   # it pushes the disc up; the spring presses it back
LIFT = 0.5                                         # cm
ev("clapet_s_ouvre", C_OPEN / FPS, fin=(C_OPEN + 6) / FPS, note="le fluide soulève le clapet, le ressort se comprime")
ev("clapet_se_ferme", C_SHUT / FPS, fin=(C_SHUT + 5) / FPS, note="le ressort le replaque sur son siège : contact à la fin")
a0 = L0["clapet"]; b0 = a0 + Vector((0, 0, LIFT)) * CM
for f, v in ((0, a0), (C_OPEN, a0), (C_OPEN + 6, b0), (C_SHUT, b0), (C_SHUT + 5, a0)): kvec(O["clapet"], "location", f, v)
spl = 2.45 - 0.35
for f, v in ((0, 1.0), (C_OPEN, 1.0), (C_OPEN + 6, (spl - LIFT) / spl), (C_SHUT, (spl - LIFT) / spl), (C_SHUT + 5, 1.0)):
    k(O["ressort_clapet"], "scale", 2, f, v * CM)
# the fluid: a glowing tube in the bore (E.flow_tube: fill = length run, cm ; tm = how far it has run, for the bubbles)
_v = 5.0 / FPS
E.flow_tube("flux", [(-4.2, 0, 0), (4.2, 0, 0)], 0.42, fade_in=1.0,
            fill_keys=[(0, 0.0), (FLUX_A, 0.0), (FLUX_B, 8.4), (F(T["uncut"]), 8.4), (F(T["uncut"]) + 12, 0.0)],
            on_keys=[(0, 1.0), (C_SHUT + 5, 1.0), (C_SHUT + 12, 0.0), (F(15.0), 0.0), (F(15.3), 1.0)],
            tm_keys=[(0, 0.0), (FLUX_A, 0.0), (C_SHUT, _v * (C_SHUT - FLUX_A)), (N, _v * (C_SHUT - FLUX_A) + 0.2 * _v * (N - C_SHUT))])

# ───────── 4 · the light ─────────
E.studio((0, 0, 1.0))               # the subject's centre (cm): key, rim and under lights aim at it

# ───────── 5 · the place: where everyone has seen it, only for the first and the last second ─────────
# « l'accroche montre le lieu dès la première seconde » (standard-064) : the real place, under a real light, then it
# fades out and the object stays alone; it comes back at the end: the loop. The pilot (E90) shows a full one (cellar, tank, copper,
# funnel, sweat on the cold pipe, a bulb, a window): a place is built from E.cyl, E.place_mat, E.aged_copper, E.place_fade.
E.place_window(0.9, 1.5, 20.5, 21.3)
ev("lieu_s_efface", E.IN0 / FPS, fin=E.IN1 / FPS, note="le lieu passe en transparent, ses lumières s'éteignent")
ev("lieu_revient", E.OUT0 / FPS, fin=E.OUT1 / FPS)
copper = E.aged_copper("P_cuivre")
plaster = E.place_fade(M.scan("P_platre", A.polyhaven_tex("painted_plaster_wall"), scale=0.9, tint=(0.1, 0.095, 0.09), box=True, normal=1.4))
E.cyl("arrivee", copper, 1.1, 40, (-24.0, 0, 0), rot=(0, math.radians(90), 0))   # the network's pipe, into the body
E.cyl("depart", copper, 1.1, 40, (24.0, 0, 0), rot=(0, math.radians(90), 0))     # and out of it
bpy.ops.mesh.primitive_plane_add(size=3.0, location=Vector((0, 30, 20)) * CM, rotation=(math.radians(90), 0, 0))
bpy.ops.object.transform_apply(location=False, rotation=True, scale=False)   # box projection reads the object's own normal
E.place(bpy.context.object, plaster, "mur", smooth=False)
E.place_done()
E.place_light("ampoule", "POINT", (0.25, -0.4, 0.45), None, 4.0, (1.0, 0.74, 0.46), 0.03)

# ───────── 6 · the camera: (time s, subject centre cm, direction subject → camera, frame height cm, subject on screen px) ─────────
# One move, no cut; the last pose is the first (the loop). The subject sits in the band y 440–1160, left of centre when it
# goes below y 880 (TikTok's buttons, x > 905). A mechanism from three quarters, never from the front.
E.camera([
    (0.0, (0, 0, 2.0), (-0.4, -0.86, -0.25), 30, (520, 900)),    # in place, a little from below: the pipe, the wall
    (1.75, (0, 0, 1.2), (-0.45, -0.86, -0.13), 16, (520, 900)),  # the place has fallen away: the object alone
    (3.0, (0, 0, 3.0), (-0.6, -0.78, -0.05), 20, (520, 880)),    # it blooms
    (4.7, (0, 0, 3.0), (-0.3, -0.94, 0.1), 20, (520, 880)),      # an orbit while it breathes
    (6.0, (0, 0, 1.0), (-0.15, -0.94, 0.3), 14, (520, 900)),     # back together, the quarter goes: inside
    (7.2, (0, 0, 1.6), (-0.2, -0.93, 0.3), 12, (530, 900)),      # ① the spring: the whole cut stays in the band
    (9.2, (0, 0, 1.0), (-0.25, -0.92, 0.3), 11, (530, 900)),     # ② the disc
    (13.2, (0, 0, 1.1), (-0.2, -0.94, 0.28), 11.5, (530, 900)),
    (15.5, (0, 0, 1.2), (-0.3, -0.92, 0.2), 13, (520, 900)),     # the answer
    (19.9, (0, 0, 1.2), (-0.4, -0.88, -0.05), 15, (520, 900)),
    (21.5, (0, 0, 1.8), (-0.4, -0.86, -0.22), 26, (520, 900)),   # the place comes back around it
    (22.0, (0, 0, 2.0), (-0.4, -0.86, -0.25), 30, (520, 900)),   # = image 0
])

# ───────── the events only the `events` mode needs, then: anchors for the texts, events, or the render ─────────
def flow_events():
    ev("flux_arrive", FLUX_A / FPS, fin=FLUX_B / FPS, note="le fluide remplit le corps jusqu'au clapet")
E.finish(
    # an anchor = the centre of these pieces, projected image by image: the texts' balloons point at it (textes → ancre)
    anchors={"ressort": ["ressort_clapet"], "clapet": ["clapet"], "chapeau": ["chapeau"], "corps": ["corps"]},
    motion={},
    on_events=flow_events,
)
