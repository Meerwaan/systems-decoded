# Le rendu « schéma » (pilote 079, 17/12, « ça tue ») : sur un film passé par le pont Three.js → Blender, l'image se lit
# comme un schéma. La pièce que la voix nomme garde sa matière et le reste passe en bronze sombre ; les faces coupées
# sont couleur craie ; le mur garde son halo ; les lampes sont petites et le flou de champ celui du film.
# Recette : docs/recette-blender-schema.md. Exemple complet : essais/pilote-sculta-079/blender/look079.py.
import math
import bpy
from . import anim as A, materials as M

INK = (0.81, 0.78, 0.69)          # #E9E4D8 en linéaire : la craie des coupes
BRONZE = (0.085, 0.07, 0.055)     # ce que devient une pièce qui n'est pas nommée


def dim_curve(organ, focus, f0, f1, ramp=6):
    """`focus` : ((organe, image_debut, image_fin), …) calé sur la voix. Rend (images, valeurs) : 1 quand un autre
    organe est nommé, 0 quand c'est le sien ou personne ; rampes de `ramp` images."""
    fs, vs, prev = [], [], None
    for f in range(f0, f1 + 1):
        v = 0.0
        for o, a, b in focus:
            if o != organ:
                v = max(v, min(1.0, max(0.0, (f - a + ramp) / ramp), max(0.0, (b + ramp - f) / ramp)))
        if any(o == organ and a <= f <= b for o, a, b in focus):
            v = 0.0
        v = round(v, 3)
        if v != prev:
            fs.append(f); vs.append(v); prev = v
    return fs, vs


def focus_mix(nt, shader_out, organ, focus, f0, f1, gain=0.85, dark=BRONZE):
    """Mélange `shader_out` vers un bronze sombre quand un autre organe que `organ` est nommé. Rend la sortie à brancher."""
    dimb = M.node(nt, "ShaderNodeBsdfPrincipled", (500, 300))
    dimb.inputs["Base Color"].default_value = (*dark, 1)
    dimb.inputs["Metallic"].default_value = 0.75
    dimb.inputs["Roughness"].default_value = 0.42
    dm = M.node(nt, "ShaderNodeMixShader", (650, 200))
    nt.links.new(shader_out, dm.inputs[1]); nt.links.new(dimb.outputs[0], dm.inputs[2])
    dm.inputs[0].default_value = 0.0
    fs, vs = dim_curve(organ, focus, f0, f1)
    A.keys(nt, dm.inputs[0].path_from_id() + ".default_value", 0, fs, [v * gain for v in vs])
    return dm.outputs[0]


def cut_mask(nt, planes, front=("Y", 0.02), tol=0.004):
    """Masque des faces coupées en coordonnées d'objet : `planes` = (("X", (5.01, …)), ("Z", (…)), …) ; seules les
    faces planes, sur un plan, du côté `front` (< valeur) comptent."""
    tc = M.node(nt, "ShaderNodeTexCoord", (-1400, -500))
    P = M.node(nt, "ShaderNodeSeparateXYZ", (-1200, -500)); N = M.node(nt, "ShaderNodeSeparateXYZ", (-1200, -800))
    nt.links.new(tc.outputs["Object"], P.inputs[0]); nt.links.new(tc.outputs["Normal"], N.inputs[0])
    mask = None
    for ax, vals in planes:
        for v in vals:
            near = M.math(nt, "LESS_THAN", M.math(nt, "ABSOLUTE", M.math(nt, "SUBTRACT", P.outputs[ax], v)), tol)
            flat = M.math(nt, "GREATER_THAN", M.math(nt, "ABSOLUTE", N.outputs[ax]), 0.95)
            f = M.math(nt, "MULTIPLY", near, flat)
            mask = f if mask is None else M.math(nt, "MAXIMUM", mask, f)
    if front:
        mask = M.math(nt, "MULTIPLY", mask, M.math(nt, "LESS_THAN", P.outputs[front[0]], front[1]))
    return mask


def chalk_cut(nt, shader_out, mask, color=INK):
    """Les faces coupées en craie mate, jamais assombries : le canal se lit. Rend la sortie à brancher."""
    cb = M.node(nt, "ShaderNodeBsdfPrincipled", (500, -500))
    cb.inputs["Base Color"].default_value = (*color, 1)
    cb.inputs["Metallic"].default_value = 0.0; cb.inputs["Roughness"].default_value = 0.7
    mix = M.node(nt, "ShaderNodeMixShader", (750, 0))
    nt.links.new(mask, mix.inputs[0]); nt.links.new(shader_out, mix.inputs[1]); nt.links.new(cb.outputs[0], mix.inputs[2])
    return mix.outputs[0]


def halo_wall(name, base, tex, scale=40.0, layer="Color"):
    """Un mur du film : sa couleur × le halo peint dans ses sommets (attribut `layer`) × un grain de `tex` qui casse
    l'aplat sans jamais éteindre le halo. Une matière scan seule efface le halo : c'est ce qui rendait le 079 illisible."""
    m, nt, bs = M.new(name)
    vc = M.node(nt, "ShaderNodeVertexColor", (-900, 300)); vc.layer_name = layer
    geo = M.node(nt, "ShaderNodeNewGeometry", (-1400, 0))
    mp = M.node(nt, "ShaderNodeMapping", (-1200, 0)); mp.inputs["Scale"].default_value = (1 / scale,) * 3
    nt.links.new(geo.outputs["Position"], mp.inputs["Vector"])
    t = M.tex_set(nt, tex, mp.outputs["Vector"], box=True)
    g = M.node(nt, "ShaderNodeRGBToBW", (-600, 0)); nt.links.new(t["diff"], g.inputs[0])
    grain = M.math(nt, "MULTIPLY_ADD", g.outputs[0], 0.5, 0.75, clamp=False)
    c1 = M.node(nt, "ShaderNodeMix", (-300, 200)); c1.data_type = "RGBA"; c1.blend_type = "MULTIPLY"; c1.inputs[0].default_value = 1.0
    nt.links.new(vc.outputs["Color"], c1.inputs[6]); c1.inputs[7].default_value = (*base, 1)
    c2 = M.node(nt, "ShaderNodeMix", (-100, 200)); c2.data_type = "RGBA"; c2.blend_type = "MULTIPLY"; c2.inputs[0].default_value = 1.0
    nt.links.new(c1.outputs[2], c2.inputs[6]); nt.links.new(grain, c2.inputs[7])
    nt.links.new(c2.outputs[2], bs.inputs["Base Color"])
    bs.inputs["Roughness"].default_value = 0.92
    if "nor" in t:
        t["nor"].inputs["Strength"].default_value = 0.6
        nt.links.new(t["nor"].outputs["Normal"], bs.inputs["Normal"])
    return m


def fog_dim(mat, k):
    """Le brouillard de Three.js assombrissait le fond ; Blender n'en a pas : le même assombrissement, dans la matière."""
    if mat is None:
        return
    nt = mat.node_tree
    p = next((n for n in nt.nodes if n.type == "BSDF_PRINCIPLED"), None)
    if p is None:
        return
    inp = p.inputs["Base Color"]
    if inp.is_linked:
        src = inp.links[0].from_socket
        mx = nt.nodes.new("ShaderNodeMix"); mx.data_type = "RGBA"; mx.blend_type = "MULTIPLY"; mx.inputs[0].default_value = 1.0
        nt.links.new(src, mx.inputs[6]); mx.inputs[7].default_value = (*k, 1); nt.links.new(mx.outputs[2], inp)
    else:
        inp.default_value = tuple(a * b for a, b in zip(inp.default_value[:3], k)) + (1,)


def ambient_by_set(strength_now, frames, values):
    """Clé l'intensité de l'HDRI (posé par lights.world_hdri à `strength_now`) : une ambiance par décor."""
    nt = bpy.context.scene.world.node_tree
    for n in nt.nodes:
        if n.type == "BACKGROUND" and abs(n.inputs["Strength"].default_value - strength_now) < 1e-4:
            A.keys(nt, n.inputs["Strength"].path_from_id() + ".default_value", 0, frames, values, interp="CONSTANT")


def crisp_lens(dof_gain=1.6):
    """Le vrai flou de champ de Cycles est plus fort que le flou du film au même réglage : f-stop × `dof_gain`."""
    cam = bpy.context.scene.camera
    if not cam:
        return
    if cam.data.animation_data and cam.data.animation_data.action:
        for fc in A.channelbag(cam.data).fcurves:
            if fc.data_path == "dof.aperture_fstop":
                for k in fc.keyframe_points:
                    k.co[1] *= dof_gain; k.handle_left[1] *= dof_gain; k.handle_right[1] *= dof_gain
    else:
        cam.data.dof.aperture_fstop *= dof_gain


def glint_sun(frames, values, angle_deg=2.5, rot_deg=(-38, 28, 0), name="eclat"):
    """Un soleil étroit accroché à la caméra (d'en haut à gauche) : les éclats du laiton dans un décor sombre.
    `frames`/`values` : son intensité dans le temps (0 hors du décor qui en a besoin)."""
    cam = bpy.context.scene.camera
    if not cam:
        return None
    ld = bpy.data.lights.new(name, "SUN"); ld.angle = math.radians(angle_deg); ld.energy = max(values)
    so = bpy.data.objects.new(name, ld); bpy.context.scene.collection.objects.link(so)
    so.parent = cam; so.rotation_euler = tuple(math.radians(a) for a in rot_deg)
    A.keys(ld, "energy", 0, frames, values, interp="CONSTANT")
    return so
