"""La caméra : celle du film Three.js image par image (position, orientation, focale, décentrement, mise au point),
ou une caméra posée à la main ; flou de mouvement (réglé au rendu) et profondeur de champ.

Profondeur de champ : la maison règle `dof` en pixels de flou à l'infini (kit/lib/stage.js) ; ici le même flou
donne l'ouverture : N = f² / (CoC · (F − f)), CoC = dof · hauteur du capteur / 1920.
"""
import bpy, math
from mathutils import Vector, Matrix, Quaternion
from .lights import C3

SENSOR_H = 24.0  # mm, sensor fit vertical (a 1080 × 1920 frame)


def make(name="sd_cam"):
    cd = bpy.data.cameras.new(name)
    cd.sensor_fit = "VERTICAL"
    cd.sensor_height = SENSOR_H
    cd.sensor_width = SENSOR_H * 1080 / 1920
    cd.clip_end = 800
    o = bpy.data.objects.new(name, cd)
    bpy.context.scene.collection.objects.link(o)
    bpy.context.scene.camera = o
    o.rotation_mode = "QUATERNION"
    return o


def fstop(dof_px, F_m, lens_mm):
    if dof_px < 0.3:
        return 64.0
    coc = dof_px * SENSOR_H / 1920.0
    F = max(F_m * 1000.0, lens_mm * 1.5)
    return max(0.7, min(64.0, lens_mm * lens_mm / (coc * (F - lens_mm))))


def from_bridge(anim, keys, dof=True, dof_gain=1.0):
    """anim["cam"] rows: [px py pz qx qy qz qw e0 e5 e8 e9 near F dof fov] (Three.js world, cm)."""
    o = make()
    cd = o.data
    rows = anim["cam"]
    f0 = anim.get("from", 0)
    fr = [f0 + i for i in range(len(rows))]
    R = C3.to_4x4()
    cols = {k: [] for k in ("lx", "ly", "lz", "qw", "qx", "qy", "qz", "lens", "sx", "sy", "fd", "fs", "near")}
    prev = None
    for r in rows:
        p = C3 @ Vector(r[0:3]) * 0.01
        q = (R @ Quaternion((r[6], r[3], r[4], r[5])).to_matrix().to_4x4()).to_quaternion()
        if prev is not None and prev.dot(q) < 0:
            q = -q
        prev = q
        lens = r[8] * SENSOR_H / 2
        cols["lx"].append(p.x); cols["ly"].append(p.y); cols["lz"].append(p.z)
        cols["qw"].append(q.w); cols["qx"].append(q.x); cols["qy"].append(q.y); cols["qz"].append(q.z)
        cols["lens"].append(lens)
        # e8, e9: the view offset of the projection (NDC); Blender's shift is in units of the frame's larger side
        cols["sx"].append(r[9] / 2 * (1080 / 1920))
        cols["sy"].append(r[10] / 2)
        F = max(0.05, r[12] * 0.01)
        cols["fd"].append(F)
        cols["fs"].append(fstop(r[13] * dof_gain, F, lens))
        cols["near"].append(max(0.02, r[11] * 0.01))
    for k, path, i in (("lx", "location", 0), ("ly", "location", 1), ("lz", "location", 2),
                       ("qw", "rotation_quaternion", 0), ("qx", "rotation_quaternion", 1), ("qy", "rotation_quaternion", 2), ("qz", "rotation_quaternion", 3)):
        keys(o, path, i, fr, cols[k])
    keys(cd, "lens", 0, fr, cols["lens"])
    keys(cd, "shift_x", 0, fr, cols["sx"])
    keys(cd, "shift_y", 0, fr, cols["sy"])
    cd.dof.use_dof = dof and any(r[13] > 0.3 for r in rows)
    if cd.dof.use_dof:
        keys(cd, "dof.focus_distance", 0, fr, cols["fd"])
        keys(cd, "dof.aperture_fstop", 0, fr, cols["fs"])
    # the film's own near plane, shot by shot (Three.js sets it per pose): with a fixed 2 cm near, surfaces 1 mm apart
    # (a trench floor, the layer under it) fought for the picture as the camera moved — the 072 flickered (11/12)
    keys(cd, "clip_start", 0, fr, cols["near"])
    cd.clip_end = 600
    return o
