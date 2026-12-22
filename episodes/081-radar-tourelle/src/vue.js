// DOSSIER 081 — THE CAMERA'S EYE (act 3's split screen): the SAME road, at the same instant, from the same place, drawn a
// second time as the turret's infrared camera sees it, on the right-hand part of the frame.
//   cameraView(stage, { enter, leave }) → { set(split) }
//     split  0 the eye alone → 0.5 the frame cut down its middle → 1 the camera alone (the border runs right → left)
//            → 2 the same picture developed: the false colour leaves, the grey photograph Rennes receives is left
//     FALSE COLOUR: black → the house's green → white, by the light received. While the border runs, the exposure swells
//     (the flash, as the camera has it) and comes back; the eye's side never brightens.
//     enter / leave  put the world in infrared light, and back (voie.infrared, voitures.infrared)
// A pass laid right after the shutter, before the bloom and the tone mapping: the eye's side keeps its motion blur, the
// camera's side has none — it is a photograph. Nothing is drawn, nothing costs, at split 0.
import * as THREE from "three";
import { Pass, FullScreenQuad } from "three/addons/postprocessing/Pass.js";

class CameraView extends Pass {
  constructor(stage, { enter, leave }) {
    super();
    this.needsSwap = false;
    this.enabled = false;
    Object.assign(this, { stage, enter, leave });
    const { width, height } = stage.renderer.domElement;
    this.rt = new THREE.WebGLRenderTarget(width, height, { type: THREE.HalfFloatType, samples: 4 });
    this.quad = new FullScreenQuad(new THREE.ShaderMaterial({
      uniforms: { tMap: { value: this.rt.texture }, uEdge: { value: 1 }, uGain: { value: 1 }, uGrey: { value: 0 } },
      vertexShader: "varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }",
      fragmentShader: /* glsl */ `
        uniform sampler2D tMap; uniform float uEdge, uGain, uGrey; varying vec2 vUv;
        void main() {
          if (vUv.x < uEdge) discard;
          vec4 c = texture2D(tMap, vUv);
          if (any(isnan(c)) || any(isinf(c))) c = vec4(0.0);
          float l = clamp(dot(max(c.rgb, 0.0), vec3(0.34, 0.45, 0.21)), 0.0, 4.0);
          l *= uGain;
          vec3 f = mix(vec3(0.0, 0.012, 0.009), vec3(0.03, 0.34, 0.2), smoothstep(0.0, 0.16, l));
          f = mix(f, vec3(0.3, 0.95, 0.62), smoothstep(0.1, 0.5, l));
          f = mix(f, vec3(1.0, 1.06, 1.0), smoothstep(0.42, 0.95, l));
          vec3 v = mix(f, vec3(0.98, 0.955, 0.9) * l, uGrey); // developed: one grey, the house's ink
          float bar = 1.0 - smoothstep(0.0026, 0.0040, vUv.x - uEdge);
          v = mix(v, vec3(0.92, 0.89, 0.82), bar * step(0.004, uEdge) * smoothstep(0.33, 0.4, vUv.y)); // it stops above the captions
          gl_FragColor = vec4(v, 1.0);
        }`,
      depthTest: false, depthWrite: false,
    }));
  }
  render(renderer, writeBuffer, readBuffer) {
    const auto = renderer.autoClear;
    this.enter();
    renderer.autoClear = true;
    renderer.setRenderTarget(this.rt);
    renderer.render(this.stage.scene, this.stage.camera);
    this.leave();
    renderer.autoClear = false;
    renderer.setRenderTarget(readBuffer);
    this.quad.render(renderer);
    renderer.autoClear = auto;
  }
}

export function cameraView(stage, hooks) {
  const pass = new CameraView(stage, hooks);
  stage.composer.insertPass(pass, 1);
  return {
    set(split) {
      pass.enabled = split > 0.002;
      const u = pass.quad.material.uniforms, run = Math.min(1, Math.max(0, split * 2 - 1));
      u.uEdge.value = Math.max(0, 1 - split);
      u.uGain.value = 1 + 2.4 * run * (1 - run);
      u.uGrey.value = Math.min(1, Math.max(0, split - 1));
    },
  };
}
