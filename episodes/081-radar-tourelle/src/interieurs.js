// DOSSIER 081 — THREE SMALL PLACES, each a few seconds. Brief: docs/081-decors.md › interieurs.js.
//   buildInterieurs() → { desk, table, tree, update(p, time, px), light(stage, which) }     three groups, world.js shows one at a time
//     desk   Rennes: a dark office, an empty chair, one screen with YOUR picture.   `shot` 0 → 0.5 the picture comes down the screen,
//            0.5 → 1 the green frame closes on the plate, the pointer with it, and the box « à vérifier » lights
//     table  the hall's console in the evening, the tree out of focus in the room behind.   `seal` the envelope slides in and lies down ·
//            `open` the photo (left) and the bank card (right) come out from under it, the same size on screen
//     tree   the next file: a dry fir in a living room.   `burn` 0 → 0.15 a glow in the low branches, → 1 the flames reach the star
// No people here: an empty chair and a pointer that moves say « an agent ».
// THE PICTURE is a real one: the film's own car (voitures.js, in infrared), photographed once by a private camera at the first
// `light()`, turned grey. The screen and the print on the console show that same photograph.
// Each place owns its lamps (they live in its group: hidden with it, so the road never pays for them); the studio's are turned down.
import * as THREE from "three";
import { FullScreenQuad } from "three/addons/postprocessing/Pass.js";
import { box, cyl, lathe, plate, solid, placed, mergeGeometries } from "@kit/build3d.js";
import { rng } from "@kit/rng.js";
import { DESK, TABLE, TREE, PLATE } from "./plan.js";
import { buildVoitures } from "./voitures.js";

const AMBER = 0xffb060;
const clamp01 = (x) => Math.min(1, Math.max(0, x));
const smooth = (a, b, x) => { const u = clamp01((x - a) / (b - a)); return u * u * (3 - 2 * u); };
const mix = (a, b, k) => a + (b - a) * k;

/* ───────────────────────────────────────────── matter */

/** Painted, wooden, woven: no machining marks on it. */
const matte = (color, o = {}) => { const m = solid(color, { rough: 0.8, env: 0.5, ...o }); m.userData.finish = false; if (o.map) m.map = o.map; return m; };
function put(to, geo, mat, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z); m.rotation.set(rx, ry, rz);
  m.castShadow = m.receiveShadow = !!mat.isMeshStandardMaterial;
  to.add(m);
  return m;
}
/** A lamp of one place. `shadow`: only one per place casts. */
function lamp(to, color, at, k, { aim, angle = 0.8, soft = 0.8, shadow = 0, near = 4, far = 400 } = {}) {
  const l = aim ? new THREE.SpotLight(color, k, 0, angle, soft, 2) : new THREE.PointLight(color, k, 0, 2);
  l.position.set(...at);
  if (aim) { l.target.position.set(...aim); to.add(l.target); }
  if (shadow) {
    l.castShadow = true; l.shadow.mapSize.setScalar(shadow); l.shadow.radius = 5;
    l.shadow.camera.near = near; l.shadow.camera.far = far; l.shadow.bias = -0.0006; l.shadow.normalBias = 0.25;
  }
  to.add(l);
  return l;
}
function canvasTex(w, h, draw, { srgb = true, repeat } = {}) {
  const c = document.createElement("canvas"); c.width = w; c.height = h;
  draw(c.getContext("2d"), w, h);
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat); }
  return t;
}
/** Planks, their grain along u. `tone`: [r, g, b] of the middle value. */
const planks = (seed, rows, tone, repeat) => canvasTex(1024, 512, (g, w, h) => {
  const R = rng(seed), H = h / rows;
  for (let i = 0; i < rows; i++) {
    let x = -R() * w * 0.6;
    while (x < w) {
      const L = w * (rows > 2 ? 0.45 + R() * 0.4 : 3), k = 0.84 + R() * 0.3;
      g.save(); g.beginPath(); g.rect(x, i * H, L, H); g.clip();
      g.fillStyle = `rgb(${tone.map((c) => Math.round(c * k)).join()})`; g.fillRect(x, i * H, L, H);
      for (let n = 0; n < 46; n++) {
        const y = i * H + R() * H, a = 0.04 + R() * 0.13, b = R() * H * 0.08;
        g.strokeStyle = R() < 0.7 ? `rgba(20,10,4,${a})` : `rgba(255,225,180,${a * 0.6})`; g.lineWidth = 0.6 + R() * 2.2;
        g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + L * 0.3, y + b, x + L * 0.6, y - b, x + L, y + b * 0.4); g.stroke();
      }
      if (rows > 2) { g.fillStyle = "rgba(8,4,2,0.45)"; g.fillRect(x, i * H, 2.5, H); g.fillRect(x, i * H, L, 2.5); }
      g.restore(); x += L;
    }
  }
}, { repeat });
/** Plaster: large quiet clouds, no pattern. */
const plaster = (seed, tone) => canvasTex(512, 512, (g, w, h) => {
  const R = rng(seed);
  g.fillStyle = `rgb(${tone.join()})`; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 90; i++) {
    const x = R() * w, y = R() * h, r = 40 + R() * 130, k = R() < 0.5 ? "255,240,220" : "10,8,6";
    const s = g.createRadialGradient(x, y, 0, x, y, r); s.addColorStop(0, `rgba(${k},0.05)`); s.addColorStop(1, `rgba(${k},0)`);
    g.fillStyle = s; g.fillRect(0, 0, w, h);
  }
});
/** Light out of focus, or the halo of a bulb: soft points that keep their size in centimetres ([x, y, z, size]). */
function halos(list, color, k) {
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(list.flatMap((p) => [p[0], p[1], p[2]]), 3));
  g.setAttribute("aSize", new THREE.Float32BufferAttribute(list.map((p) => p[3]), 1));
  const m = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { uColor: { value: new THREE.Color(color) }, uK: { value: k }, uPx: { value: 1920 }, uFlat: { value: 0 } },
    vertexShader: "attribute float aSize; uniform float uPx; void main() { vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * mv; gl_PointSize = clamp(aSize * uPx * 0.5 * projectionMatrix[1][1] / max(-mv.z, 1.0), 1.0, 900.0); }",
    fragmentShader: "uniform vec3 uColor; uniform float uK, uFlat; void main() { float r = clamp(length(gl_PointCoord - 0.5) * 2.0, 0.0, 1.0); float s = (0.9 * exp(-r * r * 40.0) + 0.3 * exp(-r * 5.0)) * (1.0 - r); float d = 1.0 - smoothstep(0.55, 1.0, r); gl_FragColor = vec4(uColor * uK * mix(s, d, uFlat), 1.0); }",
  });
  const o = new THREE.Points(g, m); o.renderOrder = 4; o.frustumCulled = false;
  return o;
}
/** A lit lampshade: brightest where the bulb is, quieter where the cloth turns away. */
const shadeMat = () => new THREE.ShaderMaterial({
  side: THREE.DoubleSide,
  vertexShader: "varying vec2 v; varying vec3 n; varying vec3 e; void main() { v = uv; vec4 m = modelViewMatrix * vec4(position, 1.0); n = normalize(normalMatrix * normal); e = normalize(-m.xyz); gl_Position = projectionMatrix * m; }",
  fragmentShader: "varying vec2 v; varying vec3 n; varying vec3 e; void main() { float f = abs(dot(normalize(n), normalize(e))); float q = (v.y - 0.42) * 2.1; gl_FragColor = vec4(vec3(1.0, 0.58, 0.26) * (0.2 + 0.85 * exp(-q * q)) * (0.35 + 0.65 * f), 1.0); }",
});
function roundRect(w, h, r) {
  const s = new THREE.Shape(), x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
  return s;
}
function tube(to, mat, a, b, r) {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), m = put(to, cyl(r, A.distanceTo(B), 0.05, 20), mat);
  m.position.copy(A).add(B).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.sub(A).normalize());
  return m;
}

/* ───────────────────────────────────────────── the photograph */

/** The far end of the road as an infrared picture has it: a grey sky, darker up, a line of trees out of focus. */
const dusk = () => canvasTex(512, 288, (g, w, h) => {
  const R = rng(40), s = g.createLinearGradient(0, 0, 0, h); s.addColorStop(0, "#24282a"); s.addColorStop(0.42, "#5b5f60"); s.addColorStop(1, "#2c2f31"); g.fillStyle = s; g.fillRect(0, 0, w, h);
  g.filter = "blur(3px)";
  for (let i = 0; i < 90; i++) { const x = R() * w, r = 8 + R() * 20; g.fillStyle = `rgba(${24 + R() * 14},${27 + R() * 14},${28 + R() * 14},0.8)`; g.beginPath(); g.ellipse(x, h * 0.36 - r * 0.3, r * 0.7, r * 1.25, 0, 0, 7); g.fill(); }
});
function photograph() {
  const W = 1600, H = 900;
  const raw = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, samples: 4 });
  const out = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false });
  out.texture.anisotropy = 8;
  const P = { tex: out.texture, plate: new THREE.Vector4(0.5, 0.4, 0.06, 0.03), done: false }; // plate: centre and half size, in the picture (0–1)
  P.shoot = (stage) => {
    if (P.done) return;
    P.done = true;
    const { renderer } = stage, scene = new THREE.Scene(), cars = buildVoitures();
    scene.background = dusk(); scene.environment = stage.scene.environment; scene.environmentIntensity = 0.5;
    const paint = new THREE.MeshStandardMaterial({ color: 0xb8b6b0, roughness: 0.9 });
    scene.add(cars.group, new THREE.Mesh(new THREE.PlaneGeometry(4000, 6000).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0x4a4d50, roughness: 0.95, envMapIntensity: 0.2 })));
    const mark = (x, z, L) => { const s = new THREE.Mesh(new THREE.PlaneGeometry(14, L).rotateX(-Math.PI / 2), paint); s.position.set(x, 0.6, z); scene.add(s); };
    mark(-350, 0, 6000);
    for (let z = -900; z < 3000; z += 420) mark(0, z, 200);
    // the shadow under the sill: without it the car floats
    const under = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, vertexShader: "varying vec2 v; void main() { v = uv * 2.0 - 1.0; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
      fragmentShader: "varying vec2 v; void main() { float d = (1.0 - smoothstep(0.6, 1.0, abs(v.x))) * (1.0 - smoothstep(0.8, 1.0, abs(v.y))); gl_FragColor = vec4(0.0, 0.0, 0.0, 0.9 * d); }",
    }));
    under.scale.set(240, 1, 530); under.position.set(-175, 0.9, 145); scene.add(under);
    const flash = new THREE.SpotLight(0xffffff, 3, 0, 0.3, 0.9, 0); flash.position.set(260, 330, -1500); flash.target.position.set(-175, 60, 0);
    scene.fog = new THREE.Fog(0x3a3e40, 1700, 6500);
    scene.add(flash, flash.target, new THREE.HemisphereLight(0xffffff, 0x303234, 0.5));
    cars.update({ you: 0, him: 60, hero: 1, pal: 0, brake: 0, blink: 0, lamps: 0, frameYou: 0, frameHim: 0, lock: 0, guilt: 0, wave: 0, echoYou: 0, echoHim: 0, tight: 0, at: 0 }, 0, stage.pixelScale());
    cars.infrared(true);
    const cam = new THREE.PerspectiveCamera(15.5, W / H, 20, 9000);
    cam.position.set(-20, 205, -1290); cam.lookAt(-175, 74, 0); cam.updateMatrixWorld(true);
    scene.updateMatrixWorld(true);
    const at = cars.A.plate.getWorldPosition(new THREE.Vector3()), a = at.clone().project(cam), b = at.clone().add(new THREE.Vector3(PLATE.w / 2, PLATE.h / 2, 0)).project(cam);
    P.plate.set(a.x / 2 + 0.5, a.y / 2 + 0.5, Math.abs(b.x - a.x) / 2, Math.abs(b.y - a.y) / 2);
    const quad = new FullScreenQuad(new THREE.ShaderMaterial({
      uniforms: { t: { value: raw.texture } }, depthTest: false, depthWrite: false,
      vertexShader: "varying vec2 v; void main() { v = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }",
      fragmentShader: /* glsl */ `
        uniform sampler2D t; varying vec2 v;
        float h(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
        void main() {
          vec4 c = texture2D(t, v); if (any(isnan(c)) || any(isinf(c))) c = vec4(0.0);
          float l = clamp(dot(max(c.rgb, 0.0), vec3(0.34, 0.45, 0.21)), 0.0, 6.0);
          l = l / (l + 0.55) * 1.25;
          vec2 q = v - 0.5; l *= 1.0 - 0.9 * dot(q, q);
          l += (h(floor(v * vec2(800.0, 450.0))) - 0.5) * 0.02;
          gl_FragColor = vec4(vec3(0.98, 0.955, 0.9) * clamp(l, 0.0, 1.0), 1.0);
        }`,
    }));
    const auto = renderer.autoClear, target = renderer.getRenderTarget(), tone = renderer.toneMapping;
    renderer.autoClear = true; renderer.toneMapping = THREE.NoToneMapping;
    renderer.setRenderTarget(raw); renderer.render(scene, cam);
    renderer.setRenderTarget(out); quad.render(renderer);
    renderer.setRenderTarget(target); renderer.autoClear = auto; renderer.toneMapping = tone;
    cars.infrared(false);
    raw.dispose(); quad.dispose();
  };
  return P;
}

/* ───────────────────────────────────────────── the fir */

/** One bough, 1 long, along +x: a stem, its side twigs, their needles; dark at the trunk, clear at the tip (the inside of a fir is dark). */
function boughGeometry() {
  const R = rng(31), pos = [], nor = [], col = [], V = () => new THREE.Vector3();
  const A = V(), S = V(), U = new THREE.Vector3(0, 1, 0), N = V(), T = V();
  const tri = (a, b, c, n, k0, k1) => { pos.push(...a, ...b, ...c); for (let i = 0; i < 3; i++) nor.push(n.x, n.y, n.z); col.push(k0, k0, k0, k0, k0, k0, k1, k1, k1); };
  const twig = (o, d, L) => {
    S.crossVectors(U, d).normalize();
    const n = Math.round(L / 0.0165);
    for (let i = 0; i < n; i++) {
      const s = (i + R() * 0.6) / n, a = ((i % 5) / 5) * Math.PI * 1.5 - Math.PI * 0.25 + R() * 0.5; // round the twig, mostly sideways and up
      A.copy(o).addScaledVector(d, s * L); A.y -= 0.1 * s * s * L;
      T.copy(S).multiplyScalar(Math.cos(a)).addScaledVector(U, Math.sin(a) * 0.8);
      N.copy(d).multiplyScalar(0.55).add(T).normalize();
      const l = (0.07 + R() * 0.03) * (1 - 0.45 * s), w = 0.0042, reach = clamp01(A.x), k = 0.16 + 0.62 * reach * reach + 0.1 * R();
      T.multiplyScalar(0.7).addScaledVector(U, 0.75).normalize();
      tri([A.x + d.x * w, A.y, A.z + d.z * w], [A.x - d.x * w, A.y + w, A.z - d.z * w], [A.x + N.x * l, A.y + N.y * l, A.z + N.z * l], T, k * 0.7, k * 1.25);
    }
  };
  twig(new THREE.Vector3(0.05, 0, 0), new THREE.Vector3(1, 0, 0), 0.95);
  for (let i = 0; i < 9; i++) for (const q of [-1, 1]) {
    const s = 0.14 + 0.085 * i + R() * 0.03, a = 0.75 + R() * 0.25;
    twig(new THREE.Vector3(s, -0.05 * s * s, 0), new THREE.Vector3(Math.cos(a), -0.06, q * Math.sin(a)).normalize(), (0.4 - 0.033 * i) * (0.85 + R() * 0.3));
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
  return g;
}
// Where the fire starts, and when it reaches a point (`burn` 0–1): it climbs faster than it spreads
const IGN = [-20, 58, 36], SPREAD = [0.0042, 0.0045, 0.006];
const arrival = (x, y, z) => Math.hypot(x - IGN[0], z - IGN[2]) * SPREAD[0] + Math.max(y - IGN[1], 0) * SPREAD[1] + Math.max(IGN[1] - y, 0) * SPREAD[2];
const ARRIVE = `float arrive(vec3 p) { vec3 d = p - vec3(${IGN.map((x) => x.toFixed(1)).join()}); return length(d.xz) * ${SPREAD[0]} + max(d.y, 0.0) * ${SPREAD[1]} + max(-d.y, 0.0) * ${SPREAD[2]}; }`;
const radiusAt = (y) => TREE.r * Math.pow(clamp01(1 - (y - 12) / (TREE.h - 10)), 0.88) + 2;

function boughMaterial(fire) {
  const m = new THREE.MeshStandardMaterial({ color: 0xffffff, vertexColors: true, roughness: 0.75, side: THREE.DoubleSide, envMapIntensity: 0.35 });
  m.userData.finish = false;
  if (!fire) return m;
  m.onBeforeCompile = (s) => {
    s.uniforms.uBurn = fire;
    s.vertexShader = s.vertexShader.replace("#include <common>", `#include <common>\nuniform float uBurn; varying float vBurn; ${ARRIVE}`)
      .replace("#include <begin_vertex>", "#include <begin_vertex>\n vec3 ip = (instanceMatrix * vec4(position, 1.0)).xyz;\n vBurn = uBurn - arrive(ip) - 0.05 * sin(ip.x * 0.31 + ip.y * 0.23) - 0.06;");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying float vBurn;")
      .replace("#include <color_fragment>", "#include <color_fragment>\n diffuseColor.rgb *= mix(1.0, 0.06, smoothstep(0.08, 0.3, vBurn));")
      .replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\n totalEmissiveRadiance += vec3(1.0, 0.24, 0.05) * 1.1 * smoothstep(0.0, 0.05, vBurn) * (1.0 - smoothstep(0.1, 0.32, vBurn));");
  };
  return m;
}
/** The flames: upright tongues that face the lens, each lit when the fire reaches its place. Laid over (not added): they keep their shape. */
function buildFlames(fire) {
  const R = rng(77), n = 66, at = [], data = [], list = [[-16, 52, 42, 24, 46, 3.3], [-28, 48, 38, 20, 36, 9.1]];
  for (let i = 0; i < n; i++) {
    const y = 8 + (TREE.h - 22) * Math.pow(i / n, 1.12), a = -0.27 + (R() - 0.5) * 4.4, r = radiusAt(y) * (0.42 + 0.38 * R());
    const w = mix(34, 20, y / TREE.h) * (0.8 + 0.5 * R());
    list.push([Math.sin(a) * r, y, Math.cos(a) * r, w, w * (1.9 + R() * 0.9), R() * 40]);
  }
  list.sort((p, q) => p[2] - q[2]);
  for (const p of list) { at.push(p[0], p[1], p[2]); data.push(p[3], p[4], p[5], arrival(p[0], p[1], p[2])); }
  const g = new THREE.InstancedBufferGeometry(), q = new THREE.PlaneGeometry(1, 1).translate(0, 0.5, 0);
  g.index = q.index; g.setAttribute("position", q.attributes.position);
  g.setAttribute("aAt", new THREE.InstancedBufferAttribute(new Float32Array(at), 3)); g.setAttribute("aData", new THREE.InstancedBufferAttribute(new Float32Array(data), 4));
  g.instanceCount = list.length;
  const m = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
    uniforms: { uBurn: fire, uTime: { value: 0 } },
    vertexShader: /* glsl */ `
      attribute vec3 aAt; attribute vec4 aData; uniform float uBurn; varying vec2 v; varying float vOn, vSeed;
      void main() {
        vOn = smoothstep(0.0, 0.11, uBurn - aData.w); vSeed = aData.z; v = vec2(position.x * 2.0, position.y);
        vec4 mv = modelViewMatrix * vec4(aAt, 1.0);
        vec3 up = normalize((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz);
        float grow = 0.35 + 0.65 * vOn;
        mv.xyz += vec3(1.0, 0.0, 0.0) * position.x * aData.x * 1.7 * grow + up * position.y * aData.y * grow * (0.8 + 0.45 * uBurn);
        mv.z += 6.0;
        gl_Position = vOn < 0.002 ? vec4(2.0, 2.0, 2.0, 1.0) : projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */ `
      uniform float uTime; varying vec2 v; varying float vOn, vSeed;
      float h(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float n(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
      void main() {
        float y = v.y, t = uTime * 1.5;
        float a = n(vec2(v.x * 1.3 + vSeed, y * 1.8 - t + vSeed)), b = n(vec2(v.x * 3.4 - vSeed, y * 3.6 - t * 1.7 + vSeed * 2.0));
        float x = v.x + (a - 0.5) * 1.1 * y + (b - 0.5) * 0.34 * y;
        float w = mix(0.56, 0.05, pow(clamp(y, 0.0, 1.0), 0.75)) * (0.55 + 0.45 * smoothstep(0.0, 0.2, y));
        float body = 1.0 - smoothstep(w * 0.45, w, abs(x));
        float cut = 1.0 - smoothstep(0.38, 0.9, y + (b - 0.5) * 0.8);
        float k = clamp(body * cut * smoothstep(0.0, 0.1, y) * vOn, 0.0, 1.0);
        if (k < 0.004) discard;
        float core = clamp((1.0 - smoothstep(0.0, w * 0.5, abs(x + 0.05 * a))) * (1.0 - smoothstep(0.05, 0.5, y + (b - 0.5) * 0.3)), 0.0, 1.0);
        vec3 c = mix(vec3(0.62, 0.085, 0.02), vec3(0.95, 0.17, 0.025), smoothstep(0.15, 0.85, k));
        c = mix(c, vec3(1.5, 0.66, 0.15), core * core * k);
        gl_FragColor = vec4(c * k, k * 0.8);
      }`,
  });
  const mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false; mesh.renderOrder = 6;
  return mesh;
}
function buildEmbers(fire) {
  const R = rng(5), n = 90, a = [], b = [];
  for (let i = 0; i < n; i++) { a.push((R() - 0.5) * 90, 30 + R() * 120, (R() - 0.3) * 70); b.push(R(), 0.25 + R() * 0.35, 0.8 + R() * 1.1); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(a, 3)); g.setAttribute("aE", new THREE.Float32BufferAttribute(b, 3));
  const m = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uBurn: fire, uTime: { value: 0 }, uPx: { value: 1920 } },
    vertexShader: "attribute vec3 aE; uniform float uBurn, uTime, uPx; varying float vK; void main() { float u = fract(aE.x + uTime * aE.y); vec3 p = position; p.y += u * 130.0 * uBurn; p.x += sin(u * 5.0 + aE.x * 30.0) * 12.0; vK = smoothstep(0.2, 0.6, uBurn) * smoothstep(0.0, 0.1, u) * (1.0 - u); vec4 mv = modelViewMatrix * vec4(p, 1.0); gl_Position = projectionMatrix * mv; gl_PointSize = max(2.5, aE.z * uPx * projectionMatrix[1][1] / max(-mv.z, 1.0)); }",
    fragmentShader: "varying float vK; void main() { float r = length(gl_PointCoord - 0.5) * 2.0; gl_FragColor = vec4(vec3(1.7, 0.6, 0.16) * vK * (1.0 - smoothstep(0.3, 1.0, r)), 1.0); }",
  });
  const o = new THREE.Points(g, m); o.frustumCulled = false; o.renderOrder = 7;
  return o;
}
/** Small bulbs and their halo ([x, y, z, halo size]). Returns the halos (their `uK`). */
function bulbSet(to, list, r, k) {
  const m = new THREE.InstancedMesh(new THREE.SphereGeometry(r, 14, 10), new THREE.MeshBasicMaterial({ color: new THREE.Color(0xffc27a).multiplyScalar(2) }), list.length), o = new THREE.Object3D();
  list.forEach((p, i) => { o.position.set(p[0], p[1], p[2]); o.updateMatrix(); m.setMatrixAt(i, o.matrix); });
  m.frustumCulled = false; to.add(m);
  const h = halos(list, AMBER, k); to.add(h);
  return h;
}

/* ───────────────────────────────────────────── */

export function buildInterieurs() {
  const desk = new THREE.Group(), table = new THREE.Group(), tree = new THREE.Group();
  const photo = photograph(), bough = boughGeometry();
  const D = buildDesk(desk, photo), T = buildTable(table, photo, bough), F = buildTree(tree, bough);
  return {
    desk, table, tree,
    update(p, time) {
      if (desk.visible) D(p, time);
      if (table.visible) T(p, time);
      if (tree.visible) F(p, time);
    },
    light(stage) {
      photo.shoot(stage);
      const l = stage.lights;
      l.key.intensity = 0; l.rim.intensity = 0; l.fill.intensity = 0; l.hemi.intensity = 0.16; // each place has its own lamps
      stage.scene.fog.color.setHex(0x070a0c); stage.scene.fog.density = 0.00002; // the road sets its own back every frame
    },
  };
}

/* ───────────────────────────────────────────── Rennes */

/** An empty office chair, its back to us: a padded back on its post, two arms, the seat. Its top at y ≈ 27. */
function chair(to, fabric, frame, x, z, yaw) {
  const c = new THREE.Group(); c.position.set(x, -30, z); c.rotation.y = yaw; to.add(c);
  const back = plate(roundRect(44, 50, 10), 5.5, { bevel: 2, round: 4 }), p = back.attributes.position;
  for (let i = 0; i < p.count; i++) p.setZ(i, p.getZ(i) - 0.008 * p.getX(i) ** 2 - 0.003 * p.getY(i) ** 2);
  back.computeVertexNormals();
  put(c, back, fabric, 0, 32, 0, -0.08);
  put(c, box(14, 34, 2.4, 1), frame, 0, 20, 7.4, -0.08);
  put(c, box(48, 8, 46, 3.5), fabric, 0, -4, -24);
  for (const q of [-1, 1]) { put(c, box(6, 2.6, 26, 1.2), frame, q * 28, 18, -16); put(c, box(3, 22, 4, 1), frame, q * 28, 6, -12); }
  put(c, cyl(3, 36, 0.3, 24), frame, 0, -24, -24);
}

function buildDesk(g, photo) {
  const R = rng(12), [SW, SH] = DESK.size, FLOOR = -74, WALL = -330;
  const dark = matte(0x23272a, { rough: 0.55 }), black = matte(0x14171a, { rough: 0.45 }), grey = matte(0x6a6e70, { rough: 0.6 }), pale = matte(0xcfc8ba), fabric = matte(0x565d62, { rough: 0.95 });
  const top = matte(0xffffff, { rough: 0.5, map: planks(3, 1, [150, 112, 76], [1, 1]) });
  // the room: carpet, a plastered wall, a window with its blinds, shelves of files
  put(g, new THREE.PlaneGeometry(1000, 760).rotateX(-Math.PI / 2), matte(0x33363a, { rough: 0.98 }), 0, FLOOR, -60);
  put(g, new THREE.PlaneGeometry(1000, 340), matte(0xffffff, { rough: 0.95, map: plaster(4, [150, 143, 131]) }), 0, 90, WALL);
  put(g, new THREE.PlaneGeometry(1000, 760).rotateX(Math.PI / 2), matte(0x5c5a55, { rough: 1 }), 0, 190, -60);
  put(g, box(1000, 12, 3, 0.5), pale, 0, FLOOR + 6, WALL + 2);
  put(g, new THREE.PlaneGeometry(170, 130), new THREE.MeshBasicMaterial({ color: 0x20262b }), -86, 92, WALL + 1);
  const slats = []; for (let i = 0; i < 24; i++) slats.push(placed(new THREE.BoxGeometry(172, 0.5, 5), { pos: [-86, 30 + i * 5.4, WALL + 7], rotX: 0.75 }));
  put(g, mergeGeometries(slats), matte(0xa9a295, { rough: 0.7 }));
  for (const [x, y, w, h] of [[-86, 158, 184, 6], [-86, 26, 184, 6], [-175, 92, 6, 136], [3, 92, 6, 136]]) put(g, box(w, h, 9, 0.6), pale, x, y, WALL + 5);
  const files = [[], [], []];
  for (let s = 0; s < 4; s++) {
    for (let x = 42; x < 160;) { const w = 5 + R() * 3; if (R() > 0.1) files[Math.floor(R() * 3)].push(placed(box(w - 0.5, 27 + R() * 3, 22, 0.4, 1), { pos: [x + w / 2, FLOOR + 30 + s * 42, WALL + 16] })); x += w; }
    put(g, box(130, 2.4, 28, 0.3), dark, 104, FLOOR + 14 + s * 42, WALL + 16);
  }
  files.forEach((f, i) => put(g, mergeGeometries(f), matte([0xb9b1a2, 0x5a6066, 0x8a7a62][i])));
  for (const x of [39, 169]) put(g, box(2.4, 190, 28, 0.3), dark, x, FLOOR + 95, WALL + 16);
  // the second desk, further back: its own lamp, its own grey screen
  const far = new THREE.Group(); far.position.set(74, 0, -190); far.rotation.y = -0.35; g.add(far);
  put(far, box(140, 3, 70, 0.6), top, 0, -1.5, 0);
  for (const x of [-64, 64]) put(far, box(4, 72, 60, 0.5), dark, x, -38, 0);
  put(far, box(54, 32, 2.4, 0.8), black, -8, 27, -10); put(far, cyl(1.6, 14, 0.2, 16), dark, -8, 6, -11); put(far, cyl(11, 1.2, 0.3, 32), dark, -8, 0.6, -11);
  put(far, new THREE.PlaneGeometry(51, 29), new THREE.MeshBasicMaterial({ map: photo.tex, color: 0x5c5c5c }), -8, 27, -8.7);
  chair(far, fabric, black, -4, 62, 0.5);
  // the agent's desk and its screen
  put(g, box(190, 3.6, 84, 0.7), top, 0, -1.8, 4);
  for (const x of [-90, 90]) put(g, box(4, 70, 74, 0.5), dark, x, -38, 4);
  const [sx, sy] = DESK.screen;
  put(g, box(SW + 2, SH + 2.4, 2.6, 0.9), black, sx, sy - 0.2, -0.4);
  put(g, box(9, 24, 2, 0.6), dark, sx, sy - 22, -3.4); put(g, plate(roundRect(26, 18, 3), 1, { bevel: 0.25 }), dark, sx, 0, -2, -Math.PI / 2);
  const ui = canvasTex(1240, 700, (c, w, h) => {
    c.clearRect(0, 0, w, h);
    c.fillStyle = "rgba(9,12,14,0.9)"; c.fillRect(0, 0, w, 46);
    c.fillStyle = "#b9b4a8"; c.font = "700 25px 'JetBrains Mono', monospace"; c.textBaseline = "middle"; c.fillText("CLICHÉ 1/1", 152, 25);
    for (let i = 0; i < 3; i++) { c.fillStyle = "#4b5156"; c.beginPath(); c.arc(w - 30 - i * 30, 24, 8, 0, 7); c.fill(); }
    c.fillStyle = "rgba(9,12,14,0.86)"; c.beginPath(); c.roundRect(150, 74, 340, 88, 8); c.fill();
    c.fillStyle = "#f1ece0"; c.font = "800 52px 'Barlow Condensed', sans-serif"; c.fillText("À VÉRIFIER", 246, 121);
  });
  const scr = new THREE.ShaderMaterial({
    uniforms: { tPhoto: { value: photo.tex }, tUi: { value: ui }, uShot: { value: 0 }, uPlate: { value: photo.plate }, uFrame: { value: 0 }, uK: { value: 1 } },
    vertexShader: "varying vec2 v; void main() { v = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
    fragmentShader: /* glsl */ `
      uniform sampler2D tPhoto, tUi; uniform float uShot, uFrame, uK; uniform vec4 uPlate; varying vec2 v;
      float rect(vec2 p, vec2 b) { vec2 q = abs(p) - b; return max(q.x, q.y); }
      void main() {
        float y = 1.0 - v.y, edge = uShot * 1.04;
        float seen = 1.0 - smoothstep(edge - 0.015, edge, y);
        vec3 c = mix(vec3(0.028, 0.033, 0.037), texture2D(tPhoto, v).rgb, seen);
        c += vec3(0.45, 0.44, 0.4) * (1.0 - smoothstep(0.0, 0.012, abs(y - edge))) * step(0.004, uShot) * step(uShot, 0.98);
        float tick = smoothstep(0.02, 0.16, uFrame); // « À VÉRIFIER » comes with the check, once the whole of it is in the frame
        vec4 u = texture2D(tUi, v); c = mix(c, u.rgb, u.a * smoothstep(0.0, 0.2, uShot) * (y > 0.08 ? tick : 1.0));
        // the box, ticked when the frame has closed
        vec2 o = vec2(v.x * 1240.0, y * 700.0) - vec2(200.0, 118.0);
        vec3 veille = vec3(0.107, 1.0, 0.434);
        float lit = smoothstep(0.8, 1.0, uFrame);
        c = mix(c, mix(vec3(0.85, 0.82, 0.74), veille, lit), (1.0 - smoothstep(2.0, 3.4, abs(rect(o, vec2(19.0))))) * tick);
        c = mix(c, veille, (1.0 - smoothstep(0.0, 1.5, rect(o, vec2(11.0)))) * lit);
        // the frame: four corners that close on the plate
        vec2 hb = mix(vec2(0.36, 0.40), uPlate.zw + vec2(0.017, 0.034), uFrame) * vec2(1240.0, 700.0), mid = mix(vec2(0.5, 0.44), uPlate.xy, uFrame);
        vec2 q = (v - mid) * vec2(1240.0, 700.0);
        float line = 1.0 - smoothstep(3.4, 5.0, abs(rect(q, hb)));
        vec2 arm = step(hb - min(hb * 0.6, vec2(60.0)), abs(q));
        c = mix(c, veille, line * arm.x * arm.y * smoothstep(0.02, 0.15, uFrame));
        gl_FragColor = vec4(c * uK, 1.0);
      }`,
  });
  put(g, new THREE.PlaneGeometry(SW, SH), scr, sx, sy, 0.95);
  const arrow = canvasTex(64, 64, (c) => { c.beginPath(); for (const [x, y] of [[8, 4], [8, 50], [20, 39], [28, 58], [37, 54], [29, 36], [45, 36]]) c.lineTo(x, y); c.closePath(); c.fillStyle = "#f4efe4"; c.strokeStyle = "#0b0e10"; c.lineWidth = 5; c.stroke(); c.fill(); });
  const pointer = put(g, new THREE.PlaneGeometry(3, 3).translate(1.1, -1.3, 0), new THREE.MeshBasicMaterial({ map: arrow, transparent: true, depthWrite: false }), 0, 0, 1.1);
  pointer.renderOrder = 4;
  // what lies on the desk
  const keys = []; for (let r = 0; r < 5; r++) for (let i = 0; i < 15; i++) keys.push(placed(box(2.3, 0.8, 2.1, 0.25, 1), { pos: [-19.6 + i * 2.65 + (r % 2) * 0.6, 1.5, -5.6 + r * 2.6] }));
  const kb = new THREE.Group(); kb.position.set(2, 0, 27); kb.rotation.y = 0.05; g.add(kb);
  put(kb, box(44, 1.4, 15, 0.5), dark, 0, 0.7, 0); put(kb, mergeGeometries(keys), grey);
  put(g, box(24, 0.4, 20, 0.2), black, 38, 0.2, 27); put(g, new THREE.SphereGeometry(1, 32, 20), pale, 37, 1.2, 26, 0, 0.2).scale.set(3.1, 2.2, 5.2);
  const china = matte(0xe3dccd, { rough: 0.35, coat: 0.4 });
  put(g, lathe([[0, 0], [3.8, 0], [4.2, 9.4], [3.8, 9.4], [3.5, 1], [0, 1]], 48, { bevel: 0.2, round: 2 }), china, -27, 0, 21); put(g, new THREE.TorusGeometry(2.8, 0.55, 12, 32), china, -31.3, 4.8, 21);
  put(g, new THREE.CircleGeometry(3.7, 32).rotateX(-Math.PI / 2), matte(0x1c120b, { rough: 0.2 }), -27, 7.6, 21);
  [pale, matte(0x9a7f55), pale, grey, matte(0xb39a70)].forEach((m, i) => put(g, box(22, 0.9, 30, 0.15), m, -48 + R() * 2, 0.45 + i * 0.92, 18 + R() * 2, 0, (R() - 0.5) * 0.12));
  // the lamp: a foot, two arms, a head that lights the desk, the wall and the monitor's shoulder
  const brass = matte(0x7e6640, { rough: 0.4, metal: 0.45 });
  put(g, cyl(8, 2, 0.5, 48), black, -45, 1, -20);
  tube(g, brass, [-45, 2, -20], [-52, 38, -24], 0.7); tube(g, brass, [-52, 38, -24], [-23, 66, -10], 0.7); put(g, new THREE.SphereGeometry(1.7, 24, 16), black, -52, 38, -24);
  const head = new THREE.Group(); head.position.set(-20, 63, -6); head.rotation.set(0.24, 0, 0.3); g.add(head);
  put(head, lathe([[2.4, 7], [3.4, 6], [9.4, -5], [9, -5], [3, 5.4], [0, 6.4]], 64, { bevel: 0.12 }), matte(0x8f8a7e, { rough: 0.4, coat: 0.3, double: true })).castShadow = false;
  put(head, new THREE.SphereGeometry(3.4, 32, 20), new THREE.MeshBasicMaterial({ color: new THREE.Color(AMBER).multiplyScalar(1.9) }), 0, -2.6, 0);
  g.add(halos([[-21, 59, -4, 46]], AMBER, 0.5));
  chair(g, fabric, black, 0, 80, -0.3);
  // two pendants over the room behind
  const drop = lathe([[1.6, 9], [14, 0], [13.4, 0], [1.2, 8]], 48, { bevel: 0.12 }), hot = new THREE.MeshBasicMaterial({ color: new THREE.Color(AMBER).multiplyScalar(1.7) });
  for (const [x, y, z] of [[36, 92, -150], [104, 104, -262]]) { put(g, drop, matte(0x4b4f50, { rough: 0.5, double: true }), x, y, z); put(g, new THREE.SphereGeometry(5, 28, 18), hot, x, y + 0.5, z); tube(g, black, [x, y + 8, z], [x, 190, z], 0.5); }
  g.add(halos([[36, 91, -146, 110], [104, 103, -258, 110]], AMBER, 0.34));

  lamp(g, 0xffc78a, [-21, 58, -4], 15000, { aim: [-8, 0, 26], angle: 1.15, soft: 0.9, shadow: 1024 });
  lamp(g, 0xffd2a0, [-40, 70, -60], 60000, { aim: [-50, 90, WALL], angle: 1.1, soft: 1 }); //   what it throws on the room
  lamp(g, 0xffc78a, [70, 84, -200], 52000); //                                                  the far desk's
  const spill = lamp(g, 0xe9ecec, [sx, sy, 4], 1800, { aim: [sx, 0, 60], angle: 1.3, soft: 1 }); // the screen's light on the desk and the chair
  lamp(g, 0xcfd6dc, [110, 120, 50], 60000, { aim: [0, 10, 78], angle: 0.8, soft: 1 }); //       a corridor's light, on the chair's shoulder

  return (p, time) => {
    const come = smooth(0, 0.5, p.shot), close = smooth(0.5, 1, p.shot), P = photo.plate;
    scr.uniforms.uShot.value = come; scr.uniforms.uFrame.value = close; spill.intensity = 700 + 2000 * come;
    pointer.position.x = sx + (mix(0.78, P.x + P.z + 0.02, close) + 0.003 * Math.sin(time * 1.3) - 0.5) * SW;
    pointer.position.y = sy + (mix(0.24, P.y - P.w - 0.045, close) + 0.004 * Math.sin(time * 0.9) - 0.5) * SH;
  };
}

/* ───────────────────────────────────────────── the hall's console */

function buildTable(g, photo, bough) {
  const wood = matte(0xffffff, { rough: 0.42, map: planks(9, 1, [104, 80, 60], [1, 1]) }), wall = matte(0xffffff, { rough: 0.95, map: plaster(8, [176, 164, 146]) });
  const trim = matte(0xcdc3b0, { rough: 0.6 }), brass = matte(0xa9803f, { rough: 0.35, metal: 0.5, env: 1 }), black = matte(0x17191b, { rough: 0.4, coat: 0.5 });
  const R = rng(61), o = new THREE.Object3D(), c = new THREE.Color();
  // the console, against a wall that stops: beyond, the living room, and its tree out of focus
  put(g, box(122, 3.4, 42, 0.6), wood, -8, -1.7, -2); put(g, box(114, 12, 36, 0.5), wood, -8, -9.6, -3);
  put(g, box(130, 330, 8, 0.4), wall, -73, 60, -28); put(g, box(9, 330, 13, 0.6), trim, -4.5, 60, -28);
  put(g, box(130, 2.4, 3, 0.6), trim, -73, 10, -23.4);
  put(g, new THREE.PlaneGeometry(900, 700).rotateX(-Math.PI / 2), matte(0xffffff, { rough: 0.45, map: planks(21, 6, [104, 68, 42], [4, 6]) }), 100, -80, -380);
  put(g, new THREE.PlaneGeometry(900, 400), wall, 100, 120, -470);
  const back = [];
  for (let i = 0; i < 95; i++) { const y = Math.pow(R(), 1.25), r = 62 * (1 - y) + 3, a = R() * Math.PI; back.push([84 + Math.cos(a) * r, -62 + y * 185, -330 + Math.sin(a) * r, 9 + R() * 7]); }
  const bokeh = halos(back, AMBER, 0.62); bokeh.material.uniforms.uFlat.value = 0.8; g.add(bokeh);
  const ghost = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, vertexShader: "varying vec2 v; void main() { v = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
    fragmentShader: "varying vec2 v; void main() { float w = 0.44 * (1.0 - v.y) + 0.02 * sin(v.y * 40.0); float a = (1.0 - smoothstep(w - 0.1, w + 0.05, abs(v.x - 0.5))) * smoothstep(0.02, 0.1, v.y); gl_FragColor = vec4(mix(vec3(0.028, 0.03, 0.014), vec3(0.09, 0.075, 0.03), exp(-12.0 * abs(v.x - 0.5))), 0.95 * a); }",
  });
  put(g, new THREE.PlaneGeometry(170, 215), ghost, 84, 34, -336).renderOrder = 3;
  // the lamp
  put(g, lathe([[0, 0], [6.4, 0], [6.4, 1.2], [3.4, 2.4], [5.8, 8], [5.4, 13], [1.6, 17], [1.2, 21], [0, 21]], 64, { bevel: 0.3, round: 3 }), matte(0xb4aa98, { rough: 0.3, coat: 0.5 }), -18.5, 0, -13);
  put(g, new THREE.CylinderGeometry(7.6, 12.4, 17, 64, 1, true), shadeMat(), -18.5, 29, -13);
  g.add(halos([[-18.5, 27, -10, 80]], AMBER, 0.28));
  // a few boughs along the wall, with their little bulbs: the season
  const twigs = new THREE.InstancedMesh(bough, boughMaterial(), 64), bulbs = [];
  for (let i = 0; i < 64; i++) {
    const x = -13 + i * 0.8;
    o.position.set(x, 1.2 + (i % 3) * 0.7, -17.5 + (i % 2) * 1.6); o.rotation.set((i % 3 - 1) * 0.35, (i % 2 ? 0.3 : -0.35) + (R() - 0.5) * 0.7, 0.02 + R() * 0.3, "YXZ"); { const L = 9 + R() * 4; o.scale.set(L, L * 1.3, L * 1.2); } o.updateMatrix();
    twigs.setMatrixAt(i, o.matrix); twigs.setColorAt(i, c.setHex(R() < 0.3 ? 0xc0a262 : 0x90a868));
    if (i % 7 === 0) bulbs.push([x + 4, 4 + R() * 2, -14.5 + R() * 1.5, 7]);
  }
  twigs.castShadow = twigs.receiveShadow = true; twigs.frustumCulled = false; g.add(twigs); bulbSet(g, bulbs, 0.5, 1.1);
  // the car's keys
  const k = new THREE.Group(); k.position.set(17.5, 0, -9.5); k.rotation.y = 0.7; g.add(k);
  put(k, plate(roundRect(3.7, 6.6, 1.5), 1.5, { bevel: 0.45, round: 3 }), black, 0, 0, 0, -Math.PI / 2);
  for (let i = 0; i < 3; i++) put(k, plate(roundRect(1.7, 1.1, 0.4), 0.3, { bevel: 0.1 }), matte(0x4a4f54, { rough: 0.5 }), 0, 1.36, 1.7 - i * 1.6, -Math.PI / 2);
  put(k, new THREE.TorusGeometry(1.7, 0.17, 12, 40).rotateX(Math.PI / 2), brass, 0, 0.5, -4.7); put(k, box(1, 0.25, 6.4, 0.1), matte(0x9aa0a4, { rough: 0.3, metal: 0.5, env: 1.3 }), 2.6, 0.3, -7.4, 0, -0.6);
  // the envelope: a window, an address one cannot read, one word. No crest, no name
  const face = canvasTex(1408, 704, (x, w, h) => {
    x.fillStyle = "#efe9dc"; x.fillRect(0, 0, w, h);
    for (let i = 0; i < 2600; i++) { x.fillStyle = `rgba(90,70,40,${R() * 0.05})`; x.fillRect(R() * w, R() * h, 3, 1); }
    x.fillStyle = "#24282b"; x.font = "800 176px 'Barlow Condensed', sans-serif"; x.fillText("AVIS", 84, 226);
    x.fillStyle = "#d8d0c0"; x.beginPath(); x.roundRect(640, 350, 640, 250, 34); x.fill();
    x.strokeStyle = "rgba(60,50,40,0.45)"; x.lineWidth = 5; x.stroke();
    x.fillStyle = "#6a665e"; for (const [y, L] of [[400, 300], [448, 420], [496, 360], [544, 230]]) x.fillRect(690, y, L, 17);
    x.strokeStyle = "rgba(60,52,44,0.5)"; x.lineWidth = 4; for (let i = 0; i < 6; i++) { x.beginPath(); for (let u = 0; u <= 320; u += 8) x.lineTo(970 + u, 96 + i * 21 + Math.sin(u / 26) * 6); x.stroke(); }
  });
  /** A flat thing (w × d, h thick) and what is printed on it. */
  const flat = (w, d, h, print, r, side) => {
    const s = new THREE.Group(); put(s, plate(roundRect(w, d, r), h, { bevel: h * 0.3 }), side, 0, 0, 0, -Math.PI / 2);
    const f = new THREE.ShapeGeometry(roundRect(w - 0.05, d - 0.05, r), 12), p = f.attributes.position, uv = f.attributes.uv;
    for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / w + 0.5, p.getY(i) / d + 0.5);
    put(s, f, print, 0, h + 0.03, 0, -Math.PI / 2).castShadow = false;
    g.add(s);
    return s;
  };
  const paper = matte(0xe8e1d2, { rough: 0.85 });
  const env = flat(22, 11, 0.45, matte(0xffffff, { rough: 0.8, map: face }), 0.25, paper);
  // the photo: a white border, the same picture as on the screen
  const pic = flat(12.6, 8.2, 0.12, matte(0xf1ece1, { rough: 0.35, coat: 0.4 }), 0.15, paper);
  const img = new THREE.PlaneGeometry(11.5, 7.1), uv = img.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, 0.49 + (uv.getX(i) - 0.5) * 0.66 * (11.5 / 7.1) * (9 / 16), 0.45 + (uv.getY(i) - 0.5) * 0.66);
  put(pic, img, matte(0xffffff, { rough: 0.4, map: photo.tex }), 0, 0.2, 0, -Math.PI / 2).castShadow = false;
  // the card: a chip, digits that mean nothing, no bank
  const cardFace = canvasTex(1100, 700, (x, w, h) => {
    const s = x.createLinearGradient(0, 0, w, h); s.addColorStop(0, "#71828c"); s.addColorStop(0.5, "#4a5963"); s.addColorStop(1, "#34414a"); x.fillStyle = s; x.fillRect(0, 0, w, h);
    x.fillStyle = "rgba(233,228,216,0.10)"; x.beginPath(); x.moveTo(520, 0); x.lineTo(w, 0); x.lineTo(w, h); x.lineTo(180, h); x.fill();
    x.fillStyle = "#c99a4c"; x.beginPath(); x.roundRect(96, 216, 176, 136, 22); x.fill(); x.strokeStyle = "#7a5820"; x.lineWidth = 6; x.stroke();
    x.beginPath(); for (const y of [262, 306]) { x.moveTo(96, y); x.lineTo(152, y); x.moveTo(216, y); x.lineTo(272, y); } x.rect(152, 240, 64, 88); x.stroke();
    x.strokeStyle = "#efe9dc"; x.lineWidth = 12; x.lineCap = "round"; for (let i = 0; i < 3; i++) { x.beginPath(); x.arc(310, 284, 34 + i * 30, -0.7, 0.7); x.stroke(); }
    x.fillStyle = "#f3eee2"; x.font = "700 92px 'JetBrains Mono', monospace"; x.fillText("0000 0000 0000", 96, 490); x.font = "700 44px 'JetBrains Mono', monospace"; x.fillText("12/30", 96, 600);
  });
  const card = flat(11.6, 7.35, 0.16, matte(0xffffff, { rough: 0.35, coat: 0.6, map: cardFace }), 0.6, matte(0x4a5963));

  lamp(g, 0xffc080, [-18.5, 27, -11], 1500);
  lamp(g, 0xffd9b0, [-27, 44, 12], 3700, { aim: [2, 0, 0], angle: 0.75, soft: 1, shadow: 1024, near: 8, far: 160 });
  lamp(g, 0xffb468, [84, 20, -250], 60000);
  lamp(g, 0xdfe4e6, [40, 60, 70], 3600, { aim: [0, 0, 2], angle: 0.6, soft: 1 });

  const E = TABLE.envelope;
  return (p) => {
    const s = clamp01(p.seal), q = clamp01(p.open), up = Math.sin(Math.PI * s) * 1.6 * (1 - s);
    env.position.set(E[0] + mix(34, 0, s), E[1] + up, E[2] - 7 + mix(26, 0, s)); env.rotation.set(0, mix(-0.9, 0.05, s), up * 0.05);
    pic.visible = card.visible = q > 0.004 && s > 0.98;
    pic.position.set(mix(-4.4, -7, q), 0.02, mix(-7, 4.6, q)); pic.rotation.y = mix(0.05, 0.1, q);
    card.position.set(mix(4.6, 7, q), 0.16 * (1 - q) + 0.02, mix(-7, 4.6, q)); card.rotation.y = mix(0.05, -0.08, q);
  };
}

/* ───────────────────────────────────────────── the living room and its fir */

function buildTree(g, bough) {
  const R = rng(18), fire = { value: 0 }, H = TREE.h, WALL = -150, CEIL = 262;
  const wall = matte(0xffffff, { rough: 0.95, map: plaster(14, [158, 146, 128]) }), trim = matte(0xcbc1ae, { rough: 0.6 }), cloth = matte(0x77706a, { rough: 0.98 }), brass = matte(0xb0833c, { rough: 0.3, metal: 0.5, env: 1.4 });
  put(g, new THREE.PlaneGeometry(900, 760).rotateX(-Math.PI / 2), matte(0xffffff, { rough: 0.38, map: planks(33, 8, [128, 84, 50], [2.4, 2.2]) }), 0, 0, 180);
  put(g, new THREE.PlaneGeometry(900, CEIL), wall, 0, CEIL / 2, WALL);
  put(g, new THREE.PlaneGeometry(760, CEIL).rotateY(-Math.PI / 2), wall, 235, CEIL / 2, 180);
  put(g, new THREE.PlaneGeometry(900, 760).rotateX(Math.PI / 2), matte(0xa39b8c, { rough: 1 }), 0, CEIL, 180);
  put(g, box(900, 13, 3, 0.6), trim, 0, 6.5, WALL + 1.5); put(g, box(900, 9, 8, 2.5), trim, 0, CEIL - 4.5, WALL + 4); put(g, box(900, 3, 2.4, 0.8), trim, 0, 88, WALL + 1.2);
  // the window, its night, its curtains
  put(g, new THREE.PlaneGeometry(96, 150), new THREE.ShaderMaterial({ vertexShader: "varying vec2 v; void main() { v = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }", fragmentShader: "varying vec2 v; void main() { float r = length((v - vec2(0.62, 0.3)) * vec2(1.0, 1.5)); gl_FragColor = vec4(mix(vec3(0.02, 0.026, 0.034), vec3(0.13, 0.115, 0.09), exp(-r * 3.0)), 1.0); }" }), 104, 138, WALL + 1);
  for (const [x, y, w, h] of [[104, 214, 108, 6], [104, 62, 114, 7], [53, 138, 6, 156], [155, 138, 6, 156], [104, 138, 4, 150], [104, 150, 98, 3.4]]) put(g, box(w, h, 7, 0.8), trim, x, y, WALL + 4);
  const fold = (w, h) => { const q = new THREE.PlaneGeometry(w, h, 90, 1), p = q.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, 3.6 * Math.sin(p.getX(i) * 0.75) + 1.6 * Math.sin(p.getX(i) * 0.31 + 1)); q.computeVertexNormals(); return q; };
  const drape = matte(0x8c7c66, { rough: 0.95, double: true });
  put(g, fold(44, 212), drape, 46, 122, WALL + 14); put(g, fold(40, 212), drape, 166, 122, WALL + 14); tube(g, brass, [16, 230, WALL + 14], [196, 230, WALL + 14], 1.3);
  // a frame on the wall, an armchair, a standard lamp behind it
  put(g, box(46, 60, 3, 0.6), matte(0x3a2a1c, { rough: 0.5 }), -128, 172, WALL + 2); put(g, new THREE.PlaneGeometry(36, 50), matte(0xc7bca6), -128, 172, WALL + 3.8); put(g, new THREE.CircleGeometry(11, 48), matte(0x6d6353), -128, 176, WALL + 4);
  const seat = new THREE.Group(), pad = matte(0x8d857b, { rough: 0.98 }); seat.position.set(-112, 0, -58); seat.rotation.y = 0.55; g.add(seat);
  put(seat, box(84, 26, 74, 8), cloth, 0, 25, 0); put(seat, box(84, 62, 22, 10), cloth, 0, 62, -30, -0.14); for (const q of [-1, 1]) put(seat, box(18, 38, 76, 8), cloth, q * 40, 42, 2);
  put(seat, box(60, 14, 56, 6), pad, 0, 44, 6); put(seat, box(40, 36, 13, 6), matte(0xb9ab92, { rough: 0.98 }), -4, 66, -10, -0.35, 0.1, 0.12);
  put(g, cyl(13, 2.4, 0.6, 48), brass, -72, 1.2, -124); tube(g, brass, [-72, 2, -124], [-72, 140, -124], 1.2);
  put(g, new THREE.CylinderGeometry(17, 26, 34, 64, 1, true), shadeMat(), -72, 150, -124); g.add(halos([[-72, 146, -119, 150]], AMBER, 0.14));
  // the rug, the pot, the trunk
  put(g, cyl(92, 1.2, 0.4, 96), matte(0x8f8674, { rough: 1 }), 0, 0.6, 6); put(g, new THREE.TorusGeometry(84, 1, 8, 120).rotateX(Math.PI / 2), matte(0x5b5144, { rough: 1 }), 0, 1, 6);
  put(g, lathe([[0, 0], [15, 0], [17, 17], [15.6, 17], [14, 3], [0, 3]], 56, { bevel: 0.4, round: 2 }), matte(0x5c4a34, { rough: 0.6 }), 0, 1.2, 0);
  put(g, new THREE.CylinderGeometry(0.8, 4.4, H - 6, 16), matte(0x4a3524, { rough: 0.95 }), 0, H / 2 + 2, 0);
  // the boughs: whorls, longer below, drooping (it has not drunk for days), browning
  const spots = [], o = new THREE.Object3D(), c = new THREE.Color(), green = new THREE.Color(0x6f8448), tan = new THREE.Color(0xb48c4c);
  for (let i = 0; i < 36; i++) {
    const u = i / 35, y = mix(17, H - 9, Math.pow(u, 0.94)), n = Math.round(mix(19, 9, u)), r = radiusAt(y) + 5 * u;
    for (let j = 0; j < n; j++) spots.push([y + (R() - 0.5) * 4, ((j + i * 0.38 + (R() - 0.5) * 0.4) / n) * Math.PI * 2, r * (0.82 + R() * 0.32) + (j % 3 === 0 ? -0.35 * r * u : 0), mix(-0.2, 0.62, u * u) + (R() - 0.5) * 0.16]);
  }
  const fir = new THREE.InstancedMesh(bough, boughMaterial(fire), spots.length);
  spots.forEach(([y, a, L, tilt], i) => {
    o.position.set(0, y, 0); o.rotation.set((R() - 0.5) * 0.5, a, tilt, "YXZ"); o.scale.set(L, L * 1.05, L * mix(0.95, 1.25, y / H)); o.updateMatrix(); fir.setMatrixAt(i, o.matrix);
    const d = R(); fir.setColorAt(i, c.copy(green).lerp(tan, d * d * 0.85).multiplyScalar((0.95 + R() * 0.45) * mix(1, 1.5, y / H)));
  });
  fir.castShadow = fir.receiveShadow = true; fir.frustumCulled = false; g.add(fir);
  // what it has already dropped
  const shed = new THREE.InstancedMesh(new THREE.BoxGeometry(2.6, 0.12, 0.28), matte(0x9a7b42, { rough: 0.9 }), 620);
  for (let i = 0; i < 620; i++) { const a = R() * 6.283, r = 16 + 72 * Math.pow(R(), 0.8); o.position.set(Math.cos(a) * r, 1.4, 4 + Math.sin(a) * r); o.rotation.set(0, R() * 6.28, 0); o.scale.setScalar(0.7 + R() * 0.7); o.updateMatrix(); shed.setMatrixAt(i, o.matrix); }
  shed.receiveShadow = true; shed.frustumCulled = false; g.add(shed);
  // the string of lights, the balls, the star
  const string = [], bulbs = [], N = 700;
  const on = (u, out) => { const y = mix(20, H - 14, Math.pow(u, 0.86)), a = u * 7.5 * 6.283 + 0.4, r = radiusAt(y) * (0.9 + 0.06 * Math.sin(u * 90)) + out; return new THREE.Vector3(Math.sin(a) * r, y - 2.5 * Math.abs(Math.sin(u * 100)) - radiusAt(y) * 0.1, Math.cos(a) * r); };
  for (let i = 0; i <= N; i++) string.push(on(i / N, 0));
  put(g, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(string), 1400, 0.28, 5), matte(0x2b3322));
  for (let i = 0; i < 170; i++) { const v = on(Math.pow((i + 0.5) / 170, 0.8), 1.6); bulbs.push([v.x, v.y, v.z, 15]); }
  const shine = bulbSet(g, bulbs, 0.95, 1.05);
  const balls = [[], []];
  for (let i = 0; i < 74; i++) { const u = (i + 0.5) / 74, y = mix(24, H - 26, Math.pow(u, 1.25)), a = i * 2.39996, r = radiusAt(y) * 0.97, s = mix(4.6, 3, u); balls[i % 2].push([Math.sin(a) * r, y - r * 0.14 - s, Math.cos(a) * r, s]); }
  balls.forEach((list, k) => {
    const m = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 36, 24), k ? brass : matte(0xe6dfcf, { rough: 0.22, coat: 0.7, env: 1.2 }), list.length);
    list.forEach((b, i) => { o.position.set(b[0], b[1], b[2]); o.rotation.set(0, 0, 0); o.scale.setScalar(b[3]); o.updateMatrix(); m.setMatrixAt(i, o.matrix); });
    m.castShadow = m.receiveShadow = true; m.frustumCulled = false; g.add(m);
  });
  const pts = []; for (let i = 0; i < 10; i++) { const r = i % 2 ? 5 : 12, a = (i * Math.PI) / 5; pts.push([Math.sin(a) * r, Math.cos(a) * r]); }
  const gold = matte(0xd6a04c, { rough: 0.3, metal: 0.4, env: 1.4 }); gold.emissive.setHex(0xff9a3c); gold.emissiveIntensity = 0.35;
  put(g, plate(pts, 3, { bevel: 1, round: 1 }), gold, 0, H + 6, -1.5, 0, -0.28); g.add(halos([[0, H + 6, 3, 70]], AMBER, 0.4));
  // the presents
  const band = matte(0xd9cfba, { rough: 0.5 }), wrap = [matte(0x3d4a45, { rough: 0.6 }), matte(0xa58654, { rough: 0.7 }), matte(0xdcd3c0, { rough: 0.7 }), matte(0x54483d, { rough: 0.6 })];
  for (const [x, z, w, h, d, m, a] of [[-52, 60, 34, 20, 26, 0, 0.35], [-16, 72, 26, 14, 22, 2, -0.3], [44, 62, 30, 26, 28, 1, -0.5], [66, 36, 24, 16, 24, 3, 0.2], [-74, 30, 22, 28, 22, 1, 0.1]]) {
    const b = new THREE.Group(), rib = m === 2 ? wrap[1] : band; b.position.set(x, 1.2, z); b.rotation.y = a; g.add(b);
    put(b, box(w, h, d, 0.6), wrap[m], 0, h / 2, 0); put(b, box(3, h + 0.5, d + 0.5, 0.3), rib, 0, h / 2, 0); put(b, box(w + 0.5, h + 0.5, 3, 0.3), rib, 0, h / 2, 0);
    for (const q of [-1, 1]) put(b, new THREE.TorusGeometry(3.4, 0.9, 10, 28), rib, q * 3.4, h + 2.6, 0, 0.3, 0, q * 0.5).scale.set(1.2, 0.8, 1.6);
  }
  const flames = buildFlames(fire), embers = buildEmbers(fire); g.add(flames, embers);

  lamp(g, 0xffc488, [-72, 148, -112], 30000);
  const key = lamp(g, 0xffd3a2, [-210, 250, 250], 210000, { aim: [0, 80, 0], angle: 0.5, soft: 1, shadow: 2048, near: 80, far: 800 }); key.shadow.normalBias = 0.8;
  const glowA = lamp(g, 0xffab58, [-30, 70, 96], 9000), glowB = lamp(g, 0xffa048, [30, 130, -90], 9000);
  const fA = lamp(g, 0xff6a2a, [IGN[0], 60, 74], 0), fB = lamp(g, 0xff6a2a, [10, 120, -80], 0);

  return (p, time) => {
    const b = clamp01(p.burn), beat = 1 + 0.08 * Math.sin(time * 5.1) + 0.06 * Math.sin(time * 8.3 + 1), w = smooth(0, 0.2, b);
    fire.value = b; flames.visible = embers.visible = b > 0.002;
    flames.material.uniforms.uTime.value = embers.material.uniforms.uTime.value = time;
    shine.material.uniforms.uK.value = 1.05 - 0.6 * b;
    fA.intensity = (16000 * w + 27000 * smooth(0.1, 1, b)) * beat; fA.position.set(mix(IGN[0], -10, b), mix(58, 110, b), mix(62, 100, b));
    fB.intensity = 22000 * smooth(0.35, 1, b) * beat;
    glowA.intensity = glowB.intensity = 9000 * (1 - 0.7 * b);
    key.intensity = 330000 * (1 - 0.72 * smooth(0.1, 0.8, b));
  };
}
