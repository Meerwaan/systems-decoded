"""Réglages de rendu : EEVEE par défaut, Cycles là où le gain se voit ; brouillon à mi-résolution ; flou de bougé et
mise au point ; la touche de la maison au compositing (éclat des lumières, vignette légère).

    setup(engine="EEVEE", draft=False, samples=None, out="…/frames/", start=0, end=N-1)
"""
import bpy, os

W, H, FPS = 1080, 1920, 30


def setup(engine="EEVEE", draft=False, samples=None, out=None, start=0, end=0, shutter=0.5, motion_blur=True,
          view="Khronos PBR Neutral", look="None", exposure=0.0, bloom=0.35, vignette=0.18):
    sc = bpy.context.scene
    r = sc.render
    r.resolution_x, r.resolution_y = W, H
    r.resolution_percentage = 50 if draft else 100
    r.fps = FPS
    sc.frame_start, sc.frame_end = start, end
    r.use_motion_blur = motion_blur
    r.motion_blur_shutter = shutter
    r.motion_blur_position = "END"  # like the house's Three.js shutter: it closes on the frame's own instant
    r.film_transparent = False
    r.image_settings.file_format = "PNG"
    r.image_settings.color_mode = "RGB"
    r.image_settings.color_depth = "8"
    r.use_persistent_data = True
    if out:
        r.filepath = os.path.join(out, "")
    if engine.upper().startswith("CYC"):
        r.engine = "CYCLES"
        cy = sc.cycles
        cy.device = "GPU"
        prefs = bpy.context.preferences.addons["cycles"].preferences
        for kind in ("OPTIX", "CUDA"):
            try:
                prefs.compute_device_type = kind
                prefs.get_devices()
                for d in prefs.devices:
                    d.use = d.type == kind
                break
            except Exception:
                continue
        cy.samples = samples or (48 if draft else 128)
        cy.use_adaptive_sampling = True
        cy.adaptive_threshold = 0.02
        cy.use_denoising = True
        cy.denoiser = "OPTIX"
        cy.max_bounces, cy.diffuse_bounces, cy.glossy_bounces, cy.transmission_bounces = 6, 2, 3, 6
    else:
        r.engine = "BLENDER_EEVEE"
        ee = sc.eevee
        ee.taa_render_samples = samples or (24 if draft else 64)
        ee.use_raytracing = True
        ee.ray_tracing_method = "SCREEN"
        ee.use_shadows = True
        ee.shadow_ray_count = 1
        ee.shadow_step_count = 6
        # a full city in 1080 × 1920 overflows the 512 Mo default (« Shadow buffer full » on 629 frames of the 072, 11/12)
        ee.shadow_pool_size = "512" if draft else "1024"
        ee.motion_blur_steps = 1 if draft else 2
        ee.fast_gi_ray_count = 2
    vs = sc.view_settings
    vs.view_transform = view
    vs.look = look
    vs.exposure = exposure
    compositor(bloom=bloom, vignette=vignette)
    return sc


def compositor(bloom=0.35, vignette=0.18):
    """Render → bloom (the lamps, the lenses breathe a little light around them) → a soft vignette → out."""
    sc = bpy.context.scene
    ng = bpy.data.node_groups.get("SD_Comp") or bpy.data.node_groups.new("SD_Comp", "CompositorNodeTree")
    ng.nodes.clear()
    if not any(s.name == "Image" for s in ng.interface.items_tree):
        ng.interface.new_socket("Image", in_out="OUTPUT", socket_type="NodeSocketColor")
    rl = ng.nodes.new("CompositorNodeRLayers")
    out = ng.nodes.new("NodeGroupOutput")
    img = rl.outputs["Image"]
    if bloom > 0:
        g = ng.nodes.new("CompositorNodeGlare")
        g.inputs["Type"].default_value = "Bloom"
        g.inputs["Quality"].default_value = "High"
        g.inputs["Threshold"].default_value = 0.9
        g.inputs["Strength"].default_value = bloom
        g.inputs["Size"].default_value = 0.6
        ng.links.new(img, g.inputs["Image"])
        img = g.outputs["Image"]
    if vignette > 0:
        em = ng.nodes.new("CompositorNodeEllipseMask")
        em.inputs["Size"].default_value = (1.25, 1.0)
        bl = ng.nodes.new("CompositorNodeBlur")
        bl.inputs["Size"].default_value = (400, 400)
        ng.links.new(em.outputs["Mask"], bl.inputs["Image"])
        # image × (1 − v + v·mask)
        ma = ng.nodes.new("ShaderNodeMath")
        ma.operation = "MULTIPLY_ADD"
        ng.links.new(bl.outputs["Image"], ma.inputs[0])
        ma.inputs[1].default_value = vignette
        ma.inputs[2].default_value = 1 - vignette
        mix = ng.nodes.new("ShaderNodeMix")
        mix.data_type = "RGBA"
        mix.blend_type = "MULTIPLY"
        mix.inputs["Factor"].default_value = 1.0
        ins = [i for i in mix.inputs if i.enabled and i.type == "RGBA"]
        ng.links.new(img, ins[0])
        ng.links.new(ma.outputs[0], ins[1])
        img = next(o for o in mix.outputs if o.enabled and o.type == "RGBA")
    ng.links.new(img, out.inputs[0])
    sc.compositing_node_group = ng
    return ng
