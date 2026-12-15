"""Clés d'animation en masse (Blender 5 : actions à emplacements, plus d'`action.fcurves`), et les coupes du film.

    keys(obj, "location", 0, frames, values)              # une courbe, clés linéaires, posées d'un coup
    keys(node_tree, 'nodes["place"].outputs[0].default_value', 0, frames, values)
    clean_cuts(cut_frames)                                # le flou de bougé n'enjambe jamais une coupe
"""
import bpy
from bpy_extras import anim_utils

_CURVES = []  # every curve written: the cuts are applied to all of them at the end


def channelbag(idb):
    ad = idb.animation_data or idb.animation_data_create()
    if ad.action is None:
        ad.action = bpy.data.actions.new(f"{idb.name}·sd")
    act = ad.action
    if ad.action_slot is None:
        ad.action_slot = act.slots.new(id_type=idb.id_type, name=idb.name[:60])
    return anim_utils.action_ensure_channelbag_for_slot(act, ad.action_slot)


def keys(idb, path, index, frames, values, interp="LINEAR"):
    """Write a whole curve at once. `frames` ascending (floats allowed), `values` the same length."""
    cb = channelbag(idb)
    fc = cb.fcurves.find(path, index=index) or cb.fcurves.new(path, index=index)
    n0 = len(fc.keyframe_points)
    fc.keyframe_points.add(len(frames))
    co = [0.0] * (2 * len(frames))
    co[0::2] = frames
    co[1::2] = values
    if n0 == 0:
        fc.keyframe_points.foreach_set("co", co)
    else:
        for i, kp in enumerate(fc.keyframe_points[n0:]):
            kp.co = (frames[i], values[i])
    mode = {"CONSTANT": 0, "LINEAR": 1, "BEZIER": 2}[interp]
    fc.keyframe_points.foreach_set("interpolation", [mode] * len(fc.keyframe_points))
    fc.update()
    _CURVES.append(fc)
    return fc


def track(frames, rows, initial=None):
    """Changes recorded at some frames only (each row is the value from that frame on) → keys that hold between
    them: a key on each change, and one on the frame before it with the value that was held."""
    fs, vs = [], []
    prev = initial
    last = None
    for f, v in zip(frames, rows):
        if prev is not None and last is not None and f - 1 > last:
            fs.append(f - 1); vs.append(prev)
        elif prev is not None and last is None and f > 0:
            fs.append(max(0, f - 1)); vs.append(prev)
        fs.append(f); vs.append(v)
        prev, last = v, f
    return fs, vs


def clean_cuts(cut_frames, shutter=0.5):
    """At a cut on frame c, the shutter of frame c (open from c − shutter to c, `motion_blur_position` END) must see
    the new shot only: a key at c − shutter with c's value, and the key before it held (constant)."""
    for fc in _CURVES:
        kps = fc.keyframe_points
        if len(kps) < 2:
            continue
        adds = []
        for c in cut_frames:
            v_c, v_b = fc.evaluate(c), fc.evaluate(c - 1)
            if abs(v_c - v_b) < 1e-7:
                continue
            adds.append((c - shutter, v_c))
        for x, v in adds:
            kps.insert(x, v, options={"FAST"})
        fc.update()
        cuts = sorted(c - shutter for c in cut_frames)
        j = 0
        pts = list(kps)
        for i, kp in enumerate(pts[:-1]):
            nxt = pts[i + 1].co.x
            # the key right before a cut's half-frame key: hold it
            if any(abs(nxt - x) < 1e-4 for x in cuts) and kp.co.x < nxt - 1e-4:
                kp.interpolation = "CONSTANT"
        fc.update()
