// DOSSIER 081 — THE TWO CARS, WHAT FOLLOWS THEM, THE WAVES. Brief: docs/081-decors.md › voitures.js; journal docs/journal/081-voitures.md.
//   buildVoitures() → { group, A, update(p, time, px), infrared(on) }
//     A  you him plate noseYou frameYou frameHim (Object3D, they follow what they mark)
//     p  you him hero pal brake blink lamps · frameYou frameHim lock guilt · wave echoYou echoHim tight
//
// THE CARS are 067's body, imported as is and dressed here: a paint of our own (a crease along the flank, black pillars,
// arches and sills, drawn in the shader), a varnish that mirrors THIS dusk (duskEnv), legible plates, a dark figure at the
// wheel. YOURS: warm white, two pairs of skis on the roof, the boot full (cases, a parcel). HIS: slate, a roof box.
// THE FRAMES are drawn in screen space: the vertex shader projects the car's box, so the four corners hug the car from any
// angle and keep their thickness. THE WAVES are arcs in a plane that holds the beam's axis and rolls about it to face the
// camera: the pitch is always legible. No allocation in update.
import * as THREE from "three";
import { box, solid, anchor, placed } from "@kit/build3d.js";
import { buildVoiture } from "../../067-freinage-urgence/src/voiture.js";
import { ROAD, PLATE, MAST, HEAD, SUN, driveOf } from "./plan.js";

const INK = 0xe9e4d8, VEILLE = 0x5cffb0, SIGNAL = 0xff5b2e, AMBER = 0xff8a30;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const clamp01 = (x) => Math.min(1, Math.max(0, x));
const mix = (a, b, u) => a + (b - a) * u;
const smooth = (a, b, x) => { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const g2 = (x, s) => Math.exp(-((x / s) ** 2));

/* ═══════════════════════════════ THE DUSK (what the varnish and the glass mirror) ═══════════════════════════════ */
let DUSK = null;
function duskEnv() {
  if (DUSK) return DUSK;
  const W = 1024, H = 512, data = new Uint16Array(W * H * 4), s = V(...SUN).normalize(), c = [0, 0, 0];
  for (let j = 0; j < H; j++) {
    const th = ((j + 0.5) / H - 0.5) * Math.PI;
    for (let i = 0; i < W; i++) {
      const ph = ((i + 0.5) / W - 0.5) * 2 * Math.PI;
      const x = Math.cos(th) * Math.cos(ph), y = Math.sin(th), z = Math.cos(th) * Math.sin(ph);
      const hor = Math.hypot(x, z) || 1e-4, toward = smooth(-0.75, 1, (x * s.x + z * s.z) / hor), r = Math.hypot(x - s.x, y - s.y, z - s.z);
      if (y > 0) {
        const lo = Math.exp(-y * 7.5), band = 0.16 + 1.0 * toward * toward;
        c[0] = 0.035 + 0.24 * Math.exp(-y * 3.2) + 1.0 * band * lo;
        c[1] = 0.041 + 0.235 * Math.exp(-y * 3.2) + 0.67 * band * lo;
        c[2] = 0.055 + 0.23 * Math.exp(-y * 3.2) + 0.4 * band * lo;
        // one long pale cloud overhead: the highlight that runs down the bonnet, the roof and the shoulders
        const cl = g2(y - 0.62 - 0.06 * Math.sin(ph * 3), 0.1) * (0.6 + 0.4 * Math.sin(ph * 2 + 1));
        c[0] += 0.55 * cl; c[1] += 0.5 * cl; c[2] += 0.45 * cl;
        const sun = 9 * Math.exp(-((r / 0.03) ** 2)) + 1.6 * Math.exp(-r / 0.12);
        c[0] += sun; c[1] += 0.72 * sun; c[2] += 0.42 * sun;
        // trees and crests all round, but where the sun stands
        const ridge = 0.05 + 0.025 * Math.sin(ph * 9) + 0.012 * Math.sin(ph * 31 + 2);
        const tree = (1 - smooth(ridge - 0.008, ridge + 0.008, y)) * (1 - 0.8 * smooth(0.86, 0.99, toward));
        c[0] = mix(c[0], 0.03, tree); c[1] = mix(c[1], 0.027, tree); c[2] = mix(c[2], 0.022, tree);
      } else {
        const g = Math.exp(y * 5) * toward * toward; // the asphalt takes the low sun
        c[0] = 0.02 + 0.34 * g; c[1] = 0.019 + 0.225 * g; c[2] = 0.018 + 0.13 * g;
      }
      const o = (j * W + i) * 4;
      for (let k = 0; k < 3; k++) data[o + k] = THREE.DataUtils.toHalfFloat(c[k]);
      data[o + 3] = THREE.DataUtils.toHalfFloat(1);
    }
  }
  DUSK = new THREE.DataTexture(data, W, H, THREE.RGBAFormat, THREE.HalfFloatType);
  Object.assign(DUSK, { mapping: THREE.EquirectangularReflectionMapping, colorSpace: THREE.LinearSRGBColorSpace, magFilter: THREE.LinearFilter, minFilter: THREE.LinearFilter, needsUpdate: true });
  return DUSK;
}

/** A matt or varnished solid that mirrors the dusk and never takes the machined grain. */
function mat(color, o = {}) {
  const m = solid(color, { rough: 0.5, ...o });
  m.envMap = duskEnv(); m.envMapIntensity = o.env ?? 0.8; m.userData.finish = false;
  return m;
}

/* ═══════════════════════════════ THE PLATE ═══════════════════════════════ */
/** Drawn with strokes, no font to wait for: a letter is a few polylines on a 10 × 16 grid. */
const GLYPH = {
  A: [[[0.6, 16], [5, 0.6], [9.4, 16]], [[2.2, 11], [7.8, 11]]],
  B: [[[1, 0.8], [1, 15.2], [6, 15.2], [8.8, 13.8], [8.8, 9.4], [6.2, 7.8], [1, 7.8]], [[6.2, 7.8], [8.2, 6.4], [8.2, 2.2], [6, 0.8], [1, 0.8]]],
  C: [[[9, 3.4], [7.4, 0.8], [2.8, 0.8], [1, 3.2], [1, 12.8], [2.8, 15.2], [7.4, 15.2], [9, 12.6]]],
  D: [[[1, 0.8], [1, 15.2], [5.6, 15.2], [9, 12.4], [9, 3.6], [5.6, 0.8], [1, 0.8]]],
  0: [[[3, 0.8], [7, 0.8], [9, 3.2], [9, 12.8], [7, 15.2], [3, 15.2], [1, 12.8], [1, 3.2], [3, 0.8], [7, 0.8]]],
  8: [[[3, 0.8], [7, 0.8], [8.6, 2.4], [8.6, 6], [7, 7.6], [3, 7.6], [1.4, 6], [1.4, 2.4], [3, 0.8], [7, 0.8]], [[3, 7.6], [1, 9.4], [1, 13.4], [3, 15.2], [7, 15.2], [9, 13.4], [9, 9.4], [7, 7.6]]],
  1: [[[2.4, 4], [5.6, 0.8], [5.6, 16]]],
  "-": [[[2.4, 8.4], [7.6, 8.4]]],
};
function plateTexture(text) {
  const c = document.createElement("canvas"), W = (c.width = 1024), H = (c.height = 208), x = c.getContext("2d");
  x.fillStyle = "#1c1e20"; x.fillRect(0, 0, W, H);
  x.fillStyle = "#e9e4d8"; x.beginPath(); x.roundRect(7, 7, W - 14, H - 14, 16); x.fill();
  x.fillStyle = "#3a4048"; x.fillRect(7, 7, 74, H - 14); x.fillRect(W - 81, 7, 74, H - 14);
  x.strokeStyle = "#121314"; x.lineWidth = 17; x.lineJoin = "round"; x.lineCap = "butt";
  const adv = 90, w = 64, h = 122, x0 = (W - adv * text.length + (adv - w)) / 2;
  [...text].forEach((ch, k) => {
    for (const line of GLYPH[ch]) {
      x.beginPath();
      line.forEach(([a, b], i) => x[i ? "lineTo" : "moveTo"](x0 + k * adv + (a / 10) * w, (H - h) / 2 + (b / 16) * h));
      x.stroke();
    }
  });
  const t = new THREE.CanvasTexture(c);
  Object.assign(t, { colorSpace: THREE.SRGBColorSpace, anisotropy: 16, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter });
  return t;
}

/* ═══════════════════════════════ THE PAINT ═══════════════════════════════ */
/** 067's paint, with what a real body has and the loft has not: a crease along the shoulder, a hollow in the doors, two
 *  lines on the bonnet (the normals bend, the skin does not move), gloss-black pillars, matt arches and sills, and the
 *  shade that gathers low on the body. Everything reads the car's own frame. */
function dress(m, belt, under = false) { // `under`: the floor and the wheel wells, dark but where they climb the bumpers' corners
  const before = m.onBeforeCompile;
  m.onBeforeCompile = (s, r) => {
    before.call(m, s, r);
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vOp; varying vec3 vOn;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvOp = position; vOn = normal;");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", /* glsl */ `#include <common>
      varying vec3 vOp; varying vec3 vOn; uniform mat3 normalMatrix;
      float bell(float x, float s) { x /= s; return exp(-x * x); }`)
      .replace("#include <color_fragment>", /* glsl */ `#include <color_fragment>
      if (!gl_FrontFacing && abs(vOp.z) < 205.0) discard; // the loft folds over itself at the bumpers' corners: there, and only there, both sides are paint
      vec3 on = normalize(vOn);
      float flank = smoothstep(0.45, 0.75, abs(on.x)), aw = max(fwidth(vOp.y), 0.15), az = max(fwidth(vOp.z), 0.15);
      float wheelR = min(length(vOp.yz - vec2(34.0, -145.0)), length(vOp.yz - vec2(34.0, 143.0)));
      float ar = max(fwidth(wheelR), 0.15);
      float pz = clamp((vOp.z - 44.0) / 82.5, 0.0, 1.0);
      float pillar = (smoothstep(37.0 - az, 37.0 + az, vOp.z) * (1.0 - smoothstep(51.0 - az, 51.0 + az, vOp.z))
        + smoothstep(120.0 - az, 120.0 + az, vOp.z) * (1.0 - smoothstep(133.0 - az, 133.0 + az, vOp.z)))
        * smoothstep(-aw, aw, vOp.y - mix(${belt[0]}, ${belt[2]}, pz)) * (1.0 - smoothstep(-aw, aw, vOp.y - mix(${belt[1]}, ${belt[3]}, pz))) * flank;
      float clad = max((1.0 - smoothstep(43.5 - ar, 43.5 + ar, wheelR)) * smoothstep(0.3, 0.5, abs(on.x)), 1.0 - smoothstep(29.0 - aw, 29.0 + aw, vOp.y));
      clad = max(clad, (1.0 - smoothstep(40.0 - aw, 40.0 + aw, vOp.y)) * smoothstep(196.0, 200.0, vOp.z));
      ${under ? "clad = max(clad, 1.0 - smoothstep(208.0, 209.0, abs(vOp.z)) * smoothstep(29.0 - aw, 29.0 + aw, vOp.y));" : ""}
      float back = smoothstep(0.35, 0.85, on.z);
      float gap = back * (1.0 - smoothstep(0.5, 0.5 + aw * 1.5, abs(vOp.y - 56.0))) * step(200.0, vOp.z); // the hatch's lower shut line
      clad = max(clad, gap);
      float dark = clamp(max(pillar, clad), 0.0, 1.0);
      diffuseColor.rgb = mix(diffuseColor.rgb * mix(0.62, 1.0, smoothstep(24.0, 74.0, vOp.y)) * mix(1.0, 0.7, back), vec3(0.012, 0.013, 0.015), dark);`)
      .replace("#include <roughnessmap_fragment>", "#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, 0.6, clad);")
      .replace("#include <clearcoat_normal_fragment_maps>", /* glsl */ `#include <clearcoat_normal_fragment_maps>
      {
        if (!gl_FrontFacing) normal = normalize(vNormal);
        float along = smoothstep(-218.0, -170.0, vOp.z) * (1.0 - smoothstep(170.0, 215.0, vOp.z)) * flank * (1.0 - dark);
        float sy = along * (0.34 * bell(vOp.y - 84.5, 2.6) - 0.36 * bell(vOp.y - 78.0, 4.2) - 0.12 * bell(vOp.y - 62.0, 9.0) + 0.46 * bell(vOp.y - 45.0, 5.0) - 0.4 * bell(vOp.y - 36.0, 3.2));
        sy += back * (1.0 - dark) * (0.42 * bell(vOp.y - 87.0, 2.4) - 0.4 * bell(vOp.y - 81.0, 4.0) + 0.3 * bell(vOp.y - 50.0, 4.0) - 0.3 * bell(vOp.y - 60.0, 3.0));
        float hood = smoothstep(0.7, 0.9, on.y) * (1.0 - smoothstep(-112.0, -106.0, vOp.z)), xc = mix(34.0, 52.0, smoothstep(-225.0, -106.0, vOp.z)), ax = abs(vOp.x);
        float sx = hood * sign(vOp.x) * (0.2 * bell(ax - xc - 3.0, 3.0) - 0.26 * bell(ax - xc + 3.0, 3.6));
        normal = normalize(normal + normalMatrix * vec3(sx, sy, 0.0));
        #ifdef USE_CLEARCOAT
          clearcoatNormal = normal;
        #endif
      }`)
      .replace("#include <lights_physical_fragment>", "#include <lights_physical_fragment>\n#ifdef USE_CLEARCOAT\nmaterial.clearcoat *= 1.0 - 0.65 * dark;\n#endif");
  };
  m.customProgramCacheKey = () => (under ? "sd081-under" : "sd081-paint");
}

/* ═══════════════════════════════ WHAT THEY CARRY ═══════════════════════════════ */
/** A loft of rounded sections along z: `at(u)` → [half width, bottom, top], u 0 (the nose) → 1. */
function loft(len, at, nu = 44, nv = 40, n = 3.6) {
  const pos = [], idx = [];
  for (let i = 0; i <= nu; i++) {
    const [w, y0, y1] = at(i / nu);
    for (let j = 0; j < nv; j++) {
      const a = (j / nv) * 2 * Math.PI, c = Math.cos(a), s = Math.sin(a);
      pos.push(w * Math.sign(c) * Math.abs(c) ** (2 / n), (y0 + y1) / 2 + ((y1 - y0) / 2) * Math.sign(s) * Math.abs(s) ** (2 / n), (i / nu - 0.5) * len);
      if (i < nu) { const k = i * nv + j, l = i * nv + ((j + 1) % nv); idx.push(k, l, k + nv, l, l + nv, k + nv); }
    }
  }
  for (const [k0, z, flip] of [[0, -len / 2, 0], [nu * nv, len / 2, 1]]) {
    const [, y0, y1] = at(flip), c = pos.length / 3;
    pos.push(0, (y0 + y1) / 2, z);
    for (let j = 0; j < nv; j++) { const p = k0 + j, q = k0 + ((j + 1) % nv); flip ? idx.push(c, p, q) : idx.push(c, q, p); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  return g;
}
/** A ski lying flat, 166 cm, its tip (−z) curling up, waisted. */
function skiGeo() {
  const g = new THREE.BoxGeometry(1, 1.5, 166, 4, 1, 60), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const u = (p.getZ(i) + 83) / 166; // 0 the tip
    const w = 7.4 + 3.2 * g2(u - 0.12, 0.16) + 2 * g2(u - 1, 0.2);
    p.setX(i, p.getX(i) * w * Math.sqrt(clamp01(u / 0.07 + 0.02)));
    p.setY(i, p.getY(i) + 11 * clamp01(1 - u / 0.15) ** 2 + 2 * g2(u - 0.5, 0.2));
  }
  g.computeVertexNormals();
  return g;
}

/* ═══════════════════════════════ ONE CAR ═══════════════════════════════ */
/** A lamp seen from ahead of it: a small core, a short tail; gone from behind. `dir` −1 looks forward (−z), 1 back. */
function lampFlare(parent, p, size, color, dir) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false,
    uniforms: { uColor: { value: new THREE.Color(color) }, uAmount: { value: 0 }, uSize: { value: size }, uDir: { value: dir } },
    vertexShader: /* glsl */ `varying vec2 vU; varying float vK; uniform float uSize; uniform float uDir;
      void main() {
        vU = position.xy;
        vec4 c = modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0);
        vec3 ax = normalize((modelViewMatrix * vec4(0.0, 0.0, uDir, 0.0)).xyz), e = normalize(-c.xyz);
        vK = smoothstep(0.02, 0.5, dot(ax, e));
        c.xyz += e * 7.0; c.xy += position.xy * uSize;
        gl_Position = projectionMatrix * c;
      }`,
    fragmentShader: /* glsl */ `varying vec2 vU; varying float vK; uniform vec3 uColor; uniform float uAmount;
      void main() {
        float r = length(vU), k = clamp(1.0 - r, 0.0, 1.0);
        float streak = exp(-abs(vU.y) * 26.0) * exp(-abs(vU.x) * 4.0) * clamp(1.0 - abs(vU.x), 0.0, 1.0);
        gl_FragColor = vec4(uColor * uAmount * vK * k * (2.4 * exp(-r * r * 260.0) + 0.32 * exp(-r * 8.0) + 0.3 * streak), 1.0);
      }`,
  }));
  m.position.copy(p); m.renderOrder = 6; m.frustumCulled = false; parent.add(m);
  return m;
}

function oneCar(group, { x, paint, rim, text, load }) {
  const car = buildVoiture({ role: "hero" }), env = duskEnv(), lights = [], sprites = [], bars = [], faces = [], mats = new Map();
  car.root.position.x = x; group.add(car.root); car.root.updateMatrixWorld(true);
  const local = (o) => car.body.worldToLocal(o.getWorldPosition(V()));
  let skin = null;
  car.root.traverse((o) => {
    if (o.isLight) lights.push(o);
    if (o.isSprite) sprites.push(o);
    if (!o.isMesh) return;
    if (Array.isArray(o.material) && o.material.length === 4 && o.geometry.index.count > (skin?.geometry.index.count ?? 0)) skin = o; // the body, not the bonnet nor the cover
    if (o.geometry.type === "PlaneGeometry" && Math.abs((o.geometry.parameters.width ?? 0) - 50.4) < 0.1) faces.push(o);
    if (o.material.isMeshBasicMaterial && o.material.userData.hue) bars.push(o);
    for (const m of [o.material].flat()) if (m?.color && m.envMap) { m.envMap = env; mats.set(m.color.getHex(), m); }
  });
  for (const l of lights) l.removeFromParent();
  const spots = sprites.map(local); // where 067's round halos stand: ours take their place
  for (const s of sprites) s.scale.setScalar(0.001);
  const tint = (from, hex, o = {}) => { // 067 copies `c0` back every frame
    const m = mats.get(from);
    if (!m) return null;
    if (hex !== null) { m.color.setHex(hex); m.userData.c0?.copy(m.color); }
    return Object.assign(m, o);
  };
  const paintM = tint(0xdcd6c9, paint, { roughness: 0.34, clearcoatRoughness: 0.03, envMapIntensity: 1.25, ior: 1.75 });
  const underM = paintM.clone(); // before the dress: a clone keeps 067's own hook
  underM.onBeforeCompile = paintM.onBeforeCompile;
  paintM.side = underM.side = THREE.DoubleSide;
  // the side glass's lower and upper edges, at the two pillars: the black runs from one pane to the next
  const G = skin.geometry, P = G.attributes.position, pane = G.groups.find((q) => q.materialIndex === 1), belt = [];
  for (const [z0, z1] of [[38, 50], [121, 132]]) {
    let lo = 1e3, hi = 0;
    for (let i = pane.start; i < pane.start + pane.count; i++) { const k = G.index.getX(i), z = P.getZ(k); if (z >= z0 && z <= z1) { lo = Math.min(lo, P.getY(k)); hi = Math.max(hi, P.getY(k)); } }
    belt.push((lo + 0.3).toFixed(2), (hi - 0.3).toFixed(2));
  }
  dress(paintM, belt); dress(underM, belt, true);
  car.root.traverse((o) => { if (o.isMesh && Array.isArray(o.material) && o.material[0] === paintM) o.material = [paintM, o.material[1], o.material[2], underM]; });
  car.root.traverse((o) => { if (o.isMesh && o.material.uniforms?.uAmount && !o.material.uniforms.uTime && o.geometry.type === "PlaneGeometry" && o.position.y < 1) o.material.uniforms.uAmount.value = o.scale.x > 100 ? 0.85 : 0.95; }); // the shade under it
  const glassM = tint(0x0a0c0e, 0x07090a, { envMapIntensity: 1.15 });
  glassM.userData.base = glassM.opacity = 0.6;
  tint(0x55585c, rim, { envMapIntensity: 1.2, roughness: 0.32 });
  tint(0x1d1e1f, 0x141516);
  tint(0x0a0b0d, null, { envMapIntensity: 0.9 });

  const lining = mats.get(0x1e1f21); // the skin's dark inside: cut away in the bumpers, where it showed through the slivers below
  const hook = lining.onBeforeCompile;
  lining.onBeforeCompile = (q, w) => {
    hook.call(lining, q, w);
    q.vertexShader = q.vertexShader.replace("#include <common>", "#include <common>\nvarying float vZo;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvZo = position.z;");
    q.fragmentShader = q.fragmentShader.replace("#include <common>", "#include <common>\nvarying float vZo;").replace("#include <color_fragment>", "#include <color_fragment>\nif (abs(vZo) > 226.0) discard;");
  };
  lining.customProgramCacheKey = () => "sd081-lining";
  // 067's loft closes on a line at each end and leaves a sliver open at the four bumper corners: a patch of paint behind it
  for (const e of [-1, 1]) for (const k of [-1, 1]) {
    const [y0, y1, y2] = e < 0 ? [40, 47, 50] : [60, 72, 78], g = new THREE.BufferGeometry(), n = V(0.3 * k, 0, e).normalize();
    g.setAttribute("position", new THREE.Float32BufferAttribute([50 * k, y0, 234.98 * e, 65 * k, y0, 234.7 * e, 67 * k, y2, 234.4 * e, 50 * k, y1, 234.68 * e], 3));
    g.setAttribute("normal", new THREE.Float32BufferAttribute([n, n, n, n].flatMap((q) => q.toArray()), 3));
    g.setIndex(k * e > 0 ? [0, 1, 2, 0, 2, 3] : [0, 2, 1, 0, 3, 2]);
    const o = new THREE.Mesh(g, paintM); o.receiveShadow = true; car.body.add(o);
  }

  // the plates: 067's faces, our characters; the camera's flash makes them shine (`emissive`)
  const plateMap = plateTexture(text), plateM = mat(0xffffff, { rough: 0.95, env: 0.35 });
  Object.assign(plateM, { map: plateMap, emissiveMap: plateMap, emissive: new THREE.Color(0xffffff), emissiveIntensity: 0.1, color: new THREE.Color(0xa8a69f), polygonOffsetFactor: -3, polygonOffsetUnits: -3 });
  for (const f of faces) f.material = plateM;
  const frontPlate = faces.map(local).sort((a, b) => a.z - b.z)[0] ?? V(...PLATE.front);

  // the people: dark figures, no face
  const you = car.A.head.parent.parent, figure = mat(0x15171a, { rough: 0.85, env: 0.5 });
  you.traverse((o) => { if (o.isMesh) { o.material = figure; o.castShadow = false; } });
  const put = (g, m, a, b, c, shadow = true) => {
    const o = new THREE.Mesh(g, m);
    o.position.set(a, b, c); o.castShadow = shadow; o.receiveShadow = true; car.body.add(o);
    return o;
  };
  if (load === "skis") { // someone beside you
    put(new THREE.SphereGeometry(10.5, 24, 18).scale(0.84, 1.12, 0.95), figure, 37, 113, 22, false);
    put(loft(24, (u) => [21 * Math.sin(Math.PI * (0.12 + 0.76 * u)), 58, 98], 16, 24, 2.4), figure, 37, 0, 26, false);
  }

  // the roof: where its skin is
  const ray = new THREE.Raycaster(), down = V(0, -1, 0);
  const roof = (a, z) => {
    ray.set(car.body.localToWorld(V(a, 260, z)), down);
    const h = ray.intersectObject(skin, false)[0];
    return h ? car.body.worldToLocal(h.point).y : 146;
  };
  const rackM = mat(0x17191b, { rough: 0.65, env: 0.8 }), alu = mat(0x74767a, { rough: 0.62, metal: 0.3, env: 0.8 });
  for (const s of [-1, 1]) { // the rails, laid along the roof's edge
    const pts = [];
    for (let k = 0; k <= 10; k++) { const z = mix(-20, 126, k / 10); pts.push(V(s * 55, roof(s * 55, z) + (k % 10 ? 2.6 : 0), z)); }
    put(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, 1.5, 10), rackM, 0, 0, 0);
  }
  const top = Math.max(roof(0, -8), roof(0, 88)) + 5.5;
  for (const z of [-8, 88]) {
    put(box(126, 2.6, 6, 1.1), load === "skis" ? alu : rackM, 0, top, z);
    for (const s of [-1, 1]) { const y = roof(s * 57, z); put(box(7, top - y + 1, 9, 1.6), rackM, s * 58, (top + y) / 2, z); }
  }
  if (load === "skis") {
    const ski = skiGeo(), pale = mat(0xd9d5ca, { rough: 0.82, env: 0.8 }), slate = mat(0x2a3138, { rough: 0.82, env: 0.8 });
    const bind = mat(0x101113, { rough: 0.5 }), parts = [], y = top + 2.6;
    for (const [a, m, dz] of [[-47, slate, 0], [-36, slate, 4], [31, pale, -5], [42, pale, 0]]) {
      put(ski, m, a, y, 34 + dz);
      const other = m === pale ? slate : pale; // the maker's band, no name on it
      for (const [z, l] of [[-22, 16], [92, 10]]) put(box(6.4, 0.3, l, 0.1), other, a, y + 0.9, z + dz);
      parts.push(placed(box(5.4, 3.6, 7, 1), { pos: [a, y + 2.7, 26 + dz] }), placed(box(5.4, 4.4, 10, 1.2), { pos: [a, y + 3, 56 + dz] }), placed(box(4.6, 1.2, 40, 0.4), { pos: [a, y + 1.6, 42 + dz] }));
    }
    for (const g of parts) put(g, bind, 0, 0, 0);
    for (const s of [-1, 1]) for (const z of [-8, 88]) put(box(27, 2, 5, 0.9), rackM, s > 0 ? 36.5 : -41.5, y + 3.4, z); // the arms that hold them
    for (const a of [-4, 3]) { // the poles
      put(new THREE.CylinderGeometry(0.8, 0.6, 122, 12).rotateX(Math.PI / 2), alu, a, top + 2.4, 40);
      put(new THREE.CylinderGeometry(3, 3, 0.8, 20).rotateX(Math.PI / 2), bind, a, top + 2.6, 94);
    }

    // the boot, full, against the rear window
    const inside = (c) => { const m = mat(c, { rough: 0.6, env: 1.2 }); m.emissive = new THREE.Color(c); m.emissiveIntensity = 0.1; return m; };
    const caseA = inside(0x39434c), caseB = inside(0xb9b3a5), paper = inside(0xe3ddcf), gold = inside(0x9a7440), hide = inside(0x5b4636);
    put(box(66, 46, 26, 5), caseA, -26, 88, 178);
    put(box(52, 40, 26, 5), caseB, 36, 85, 178);
    for (let k = -2; k <= 2; k++) { put(box(2, 44, 1.4, 0.5), caseA, -26 + k * 11, 88, 191.6, false); put(box(2, 38, 1.4, 0.5), caseB, 36 + k * 9, 85, 191.6, false); }
    put(box(34, 17, 22, 0.8), paper, 26, 114, 172);
    put(box(4, 17.6, 22.8, 0.3), gold, 26, 114, 172); put(box(34.6, 17.6, 4, 0.3), gold, 26, 114, 172);
    for (const s of [-1, 1]) put(new THREE.TorusGeometry(4, 1.3, 10, 24).scale(1, 0.7, 1), gold, 26 + s * 4, 124.5, 172).rotation.z = s * 0.5;
    put(loft(24, (u) => [27 * Math.sin(Math.PI * (0.16 + 0.68 * u)) ** 0.5, 111, 125], 14, 24, 3), hide, -26, 0, 172);
  } else {
    const shell = mat(0x101316, { rough: 0.6, coat: 0.6, coatRough: 0.32, env: 1.2 }), L = 196;
    const at = (u) => [40 * (1 - 0.34 * (1 - smooth(0, 0.3, u)) - 0.1 * smooth(0.85, 1, u)), top + 2.5 + 7 * (1 - smooth(0, 0.2, u)), top + 2.5 + 34 * (1 - 0.62 * (1 - smooth(0, 0.42, u)) - 0.2 * smooth(0.82, 1, u))];
    put(loft(L, at, 60, 56, 4), shell, -8, 0, 44);
    put(loft(L + 1.6, (u) => { const [w] = at(u), y = top + 14 + 3 * (1 - smooth(0, 0.2, u)); return [w + 0.9, y - 0.7, y + 0.7]; }, 60, 56, 4), alu, -8, 0, 44); // the lip where it opens
  }

  // the lamps: 067's running lights, dimmed; small cores ahead, brake lamps behind, your left indicator
  const basic = (hex) => new THREE.MeshBasicMaterial({ color: hex, fog: false });
  const drlM = basic(INK), tailM = basic(SIGNAL), repeater = basic(AMBER);
  for (const o of bars) {
    o.geometry.computeBoundingBox();
    const b = o.geometry.boundingBox;
    if (b.max.x < 0 && b.max.z < -100) o.material = drlM;
    if (b.max.x < 0 && b.min.z > 100) o.material = tailM;
  }
  put(box(9, 1.6, 1.4, 0.5), repeater, -111, 103, -88.5, false);
  const ahead = spots.filter((p) => p.z < -100), behind = spots.filter((p) => p.z > 100), left = (l, d) => (l.find((p) => p.x < 0) ?? d).clone();
  const front = ahead.map((p) => lampFlare(car.body, p.clone().add(V(0, -1.5, 0)), 40, 0xffead0, -1));
  const rear = behind.map((p) => lampFlare(car.body, p, 52, SIGNAL, 1));
  const bl = [lampFlare(car.body, left(ahead, V(-70, 64, -225)).add(V(-9, 1, 6)), 62, AMBER, -1), lampFlare(car.body, left(behind, V(-70, 96, 225)), 62, AMBER, 1)];

  const s = { drive: 0, dive: 0, lamps: 0, clamp: 0, spray: 0, xray: 0, driver: 1, pedalMark: 0, warn: 0, screen: 0, toggle: 1, headlamps: 1, explode: 0 };
  const cInk = new THREE.Color(INK), cAmb = new THREE.Color(AMBER), cSig = new THREE.Color(SIGNAL), t = new THREE.Color();
  const keep = { env: paintM.envMapIntensity, rough: paintM.roughness };
  return {
    car, frontPlate,
    update(axle, lamps, brake, blink, time, px) {
      s.drive = driveOf(axle); s.lamps = Math.max(0.2, brake); s.headlamps = 0.42 * lamps;
      car.update(s, time, px);
      you.visible = true;
      const beat = blink * clamp01(0.5 + 1.3 * Math.sin(time * 1.5 * 2 * Math.PI - 0.6));
      drlM.color.copy(cInk).multiplyScalar(0.98 * lamps * (1 - 0.75 * blink)).add(t.copy(cAmb).multiplyScalar(1.9 * beat));
      tailM.color.copy(cSig).multiplyScalar(2.6 * s.lamps * (1 - 0.6 * blink)).add(t.copy(cAmb).multiplyScalar(2 * beat));
      repeater.color.copy(cAmb).multiplyScalar(0.12 + 1.8 * beat);
      for (const f of front) f.material.uniforms.uAmount.value = lamps;
      for (const f of rear) f.material.uniforms.uAmount.value = 0.9 * brake;
      for (const f of bl) { f.material.uniforms.uAmount.value = 1.5 * beat; f.visible = beat > 0.01; }
    },
    /** What the turret's camera sees: the lamps nearly out, the varnish dull, the plate throwing the light back. */
    infrared(on) {
      plateM.emissiveIntensity = on ? 0.62 : 0.1;
      paintM.envMapIntensity = underM.envMapIntensity = on ? 0.35 : keep.env; paintM.roughness = underM.roughness = on ? 0.7 : keep.rough;
      glassM.envMapIntensity = on ? 0.25 : 1.15;
      for (const f of front) f.material.uniforms.uAmount.value *= on ? 0.12 : 1 / 0.12;
      drlM.color.multiplyScalar(on ? 0.35 : 1 / 0.35);
    },
  };
}

/* ═══════════════════════════════ THE TRACKING FRAMES ═══════════════════════════════ */
/** Four corners in screen space round the projected box of the car. `uLoose` 0 tight → 1 wide; pixels are 1080 × 1920's. */
function trackFrame(parent, top) {
  const pos = [], arm = [];
  for (const sx of [-1, 1]) for (const sy of [-1, 1]) for (const along of [1, 0])
    for (const [l, w] of [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]]) { pos.push(sx, sy, 0); arm.push(along ? l : w, along ? w : l, along); }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("aArm", new THREE.Float32BufferAttribute(arm, 3));
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({
    transparent: true, depthTest: false, depthWrite: false, fog: false, side: THREE.DoubleSide,
    uniforms: { uColor: { value: new THREE.Color(INK) }, uAmount: { value: 0 }, uLoose: { value: 0 }, uDrift: { value: new THREE.Vector2() }, uTop: { value: top } },
    vertexShader: /* glsl */ `attribute vec3 aArm; uniform float uLoose, uTop; uniform vec2 uDrift;
      vec2 flat2(vec3 b) { vec4 c = projectionMatrix * modelViewMatrix * vec4(b, 1.0); return c.xy / max(c.w, 20.0) * vec2(540.0, 960.0); }
      void main() {
        vec2 lo = vec2(1e5), hi = vec2(-1e5);
        for (int i = 0; i < 4; i++) {
          float x = (i == 0 || i == 2) ? -1.0 : 1.0, z = i < 2 ? -1.0 : 1.0;
          vec2 a = flat2(vec3(94.0 * x, 2.0, 230.0 * z)), b = flat2(vec3(94.0 * x, 92.0, 230.0 * z)), c = flat2(vec3(66.0 * x, uTop, z < 0.0 ? -50.0 : 170.0));
          lo = min(lo, min(a, min(b, c))); hi = max(hi, max(a, max(b, c)));
        }
        vec2 mid = 0.5 * (lo + hi), h = 0.5 * (hi - lo) + 12.0;
        mid += uDrift * h * uLoose; h *= 1.0 + 0.24 * uLoose;
        float th = clamp(0.03 * h.x, 5.0, 10.0), len = clamp(0.42 * min(h.x, h.y), 22.0, 130.0);
        vec2 off = aArm.z > 0.5 ? vec2(aArm.x * len, aArm.y * th) : vec2(aArm.x * th, aArm.y * len);
        gl_Position = vec4((mid + position.xy * (h + th - off)) / vec2(540.0, 960.0), 0.0, 1.0);
      }`,
    fragmentShader: "uniform vec3 uColor; uniform float uAmount; void main() { gl_FragColor = vec4(uColor, uAmount); }",
  }));
  m.frustumCulled = false; m.renderOrder = 40; parent.add(m);
  return m;
}

/* ═══════════════════════════════ THE WAVES ═══════════════════════════════ */
/** Fronts running from `uA` toward `uB` along a beam, drawn on a plane that rolls about the beam to face the eye. */
function beam(group, color) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 2, 1, 1).translate(0.5, 0, 0), new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, fog: false, side: THREE.DoubleSide,
    uniforms: { uA: { value: V() }, uB: { value: V() }, uColor: { value: new THREE.Color(color) }, uOn: { value: 0 }, uPitch: { value: 100 }, uPhase: { value: 0 }, uHalf: { value: 0.4 }, uDuty: { value: 0.3 }, uFar: { value: 1 }, uK: { value: 1 }, uBow: { value: 0 }, uHush: { value: 0 }, uWide: { value: 1e5 }, uReach: { value: 0 }, uCrisp: { value: 0 } },
    vertexShader: /* glsl */ `uniform vec3 uA, uB; uniform float uHalf, uWide; varying vec2 vP; varying float vY;
      void main() {
        vec3 d = uB - uA; float L = length(d); d /= L;
        vec3 n = cross(d, cameraPosition - 0.5 * (uA + uB)); n /= max(length(n), 1e-3);
        if (n.y < 0.0) n = -n;
        vP = vec2(position.x * L * 1.02, position.y * min(L * sin(uHalf) * 1.05, uWide * 1.02));
        vec3 w = uA + d * vP.x + n * vP.y; vY = w.y;
        gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0);
      }`,
    fragmentShader: /* glsl */ `uniform vec3 uA, uB, uColor; uniform float uOn, uPitch, uPhase, uHalf, uDuty, uFar, uK, uBow, uHush, uWide, uReach, uCrisp; varying vec2 vP; varying float vY;
      void main() {
        float L = distance(uA, uB), a = atan(vP.y, max(vP.x, 1e-3));
        float r = mix(length(vP), vP.x + vP.y * vP.y / (2.0 * clamp(vP.x, 40.0, 450.0)), uBow); // the far fronts would be straight bars: they keep a bow
        float f = fract(r / uPitch - uPhase), e = max(fwidth(r / uPitch), 0.02) * 1.2, w = uDuty * 0.5;
        // a crisp leading edge, and the wake it drags: which way it goes is read on a still
        float band = smoothstep(0.5 - w - e, mix(0.5 + w, 0.5 - w + e, uCrisp), f) * (1.0 - smoothstep(0.5 + w - e, 0.5 + w + e, f)); band = clamp(band * 1.25, 0.0, 1.0);
        band = mix(band, uDuty * 0.6, smoothstep(0.35, 0.8, e)); // too fine to draw: a plain tone, never a moire
        float lat = 1.0 - smoothstep(0.72, 1.0, max(abs(a) / uHalf, abs(vP.y) / uWide)); // it opens, then keeps its width
        float reach = uReach > 0.0 ? uReach : L * uOn, k = lat * (uReach > 0.0 ? smoothstep(18.0, 25.0, r) : smoothstep(18.0, 60.0, r)) * (1.0 - smoothstep(reach - (uReach > 0.0 ? 0.3 : 1.0) * uPitch, reach, r)) * (1.0 - smoothstep(0.35 * uFar * L, uFar * L, r));
        k *= smoothstep(3.0, 16.0, vY);
        k *= 1.0 - uHush * (1.0 - smoothstep(0.34, 0.42, abs(vP.y) / max(L - vP.x, 1.0))); // the wave steps aside in the echo's cone
        gl_FragColor = vec4(uColor, clamp(band * k * uK, 0.0, 1.0));
      }`,
  }));
  m.frustumCulled = false; m.renderOrder = 8; group.add(m);
  return m;
}

/* ═══════════════════════════════ THE WHOLE ═══════════════════════════════ */
export function buildVoitures() {
  const group = new THREE.Group(), A = {};
  const you = oneCar(group, { x: ROAD.you, paint: 0xd3d5d4, rim: 0xa4a6a6, text: PLATE.text, load: "skis" });
  const him = oneCar(group, { x: ROAD.him, paint: 0x26313a, rim: 0x5d6266, text: "CD-081-AB", load: "box" });
  A.you = anchor(you.car.root, 0, 100, 0); A.him = anchor(him.car.root, 0, 100, 0);
  A.plate = anchor(you.car.body, ...you.frontPlate.toArray()); A.noseYou = anchor(you.car.body, 0, 60, -240);
  A.frameYou = anchor(you.car.body, 0, 166, 0); A.frameHim = anchor(him.car.body, 0, 186, 0);
  const fY = trackFrame(you.car.body, 166), fH = trackFrame(him.car.body, 188);

  const wave = beam(group, INK), eY = beam(group, VEILLE), eH = beam(group, VEILLE);
  const yaw = (HEAD.yaw * Math.PI) / 180, SRC = V(MAST[0] + 34 * Math.sin(yaw), HEAD.cy - 24, MAST[2] + 34 * Math.cos(yaw)); // the antenna, behind its window
  const SRCX = V(MAST[0] + 156 * Math.sin(yaw), HEAD.cy - 51, MAST[2] + 156 * Math.cos(yaw)); // …and where it hangs once the turret is apart
  const cV = new THREE.Color(VEILLE), cS = new THREE.Color(SIGNAL), cI = new THREE.Color(INK), c = new THREE.Color();
  const PITCH = 150; //   cm between two fronts of the wave; your echo at `tight` 1: a third of it
  const BEAT = [1.35, 2.2]; // fronts per second, wave and echo (constant: a rate that changed would make them jump)

  const echo = (m, on, x, z, pitch, time, half, far) => {
    const w = m.material.uniforms;
    m.visible = on > 0.01;
    w.uA.value.set(x, 60, z); w.uB.value.copy(SRC);
    w.uOn.value = on * 1.03; w.uPitch.value = pitch; w.uPhase.value = (time * BEAT[1]) % 1;
    w.uHalf.value = half; w.uDuty.value = 0.62; w.uFar.value = far; w.uK.value = 0.95;
  };
  return {
    group, A,
    update(p, time, px) {
      you.car.root.visible = p.hero > 0.5; him.car.root.visible = p.pal > 0.5;
      you.update(p.you, p.lamps, p.brake, p.blink, time, px);
      him.update(p.him, p.lamps, 0, 0, time, px);

      const lock = clamp01(p.lock);
      c.copy(cV).lerp(cS, p.guilt);
      let u = fY.material.uniforms;
      fY.visible = p.frameYou > 0.02; u.uAmount.value = p.frameYou; u.uLoose.value = 1 - lock;
      u.uColor.value.copy(cI).lerp(c, Math.max(lock, p.guilt));
      u.uDrift.value.set(0.09 * Math.sin(time * 1.7 + 0.8), 0.07 * Math.sin(time * 1.25));
      u = fH.material.uniforms;
      fH.visible = p.frameHim > 0.02; u.uAmount.value = p.frameHim; u.uLoose.value = 1 - lock; u.uColor.value.copy(cV);
      u.uDrift.value.set(0.08 * Math.sin(time * 1.4 + 2), 0.07 * Math.sin(time * 1.6 + 1));

      // the wave: from the antenna to the middle of the two noses
      const zY = 100 * p.you - 92, zH = 100 * p.him - 92, both = p.pal > 0.5 && p.hero > 0.5;
      u = wave.material.uniforms; wave.visible = p.wave > 0.01;
      u.uA.value.copy(SRC); u.uB.value.set(both ? 0 : ROAD.you, 62, both ? 0.5 * (zY + zH) : zY);
      const R = u.uA.value.distanceTo(u.uB.value);
      // near, the fronts are counted from the cars (they reach them at one slow pace whatever the speed); far off, from the turret
      u.uOn.value = p.wave * 1.03; u.uPitch.value = PITCH; u.uPhase.value = ((both ? Math.min(R, 5200) : R) / PITCH + time * BEAT[0]) % 1; // one car alone: the camera rides with it, its fronts stay sharp
      u.uHalf.value = 0.5; u.uWide.value = both ? 340 : 230; u.uDuty.value = both ? 0.26 : 0.15; u.uFar.value = both ? 1.6 : 3.2; u.uK.value = both ? 0.9 : 1; u.uCrisp.value = both ? 0 : 1; u.uReach.value = 0;
      u.uBow.value = 1; u.uHush.value = both ? 0 : 0.85 * p.echoYou;
      if (p.explode > 0.5) { //  the turret apart, seen close: thin fronts born at the antenna itself, counted from the first one
        const NEAR = 15, reach = 14 + 66 * p.wave;
        u.uA.value.copy(SRCX); u.uReach.value = Math.max(reach, 0.01); u.uPitch.value = NEAR; u.uPhase.value = (reach / NEAR) % 1;
        u.uHalf.value = 0.42; u.uWide.value = 60; u.uDuty.value = 0.24; u.uFar.value = 9; u.uK.value = 1; u.uBow.value = 0; u.uCrisp.value = 1;
      }
      echo(eY, p.echoYou, ROAD.you, zY, PITCH / (1 + 2 * p.tight), time, both ? 0.2 : 0.34, both ? 0.5 : 0.9); // two cars: two narrower beams
      echo(eH, p.echoHim, ROAD.him, zH, PITCH * 0.8, time, 0.2, 0.5);
    },
    infrared(on) { you.infrared(on); him.infrared(on); },
  };
}
