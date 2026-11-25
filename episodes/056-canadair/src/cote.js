// DOSSIER 056 — Canadair : THE COAST AND THE PEOPLE — the maquis hill burning over the shore, the water landing on the
// fire, your boat and you, your friend filming, the diver; and the next file's washing machine (057), alone on the bench.
//
//   buildCote() → { group, teaser, A, update(P, time, px) }
//     group   in the MAP's frame (plan.js: cm, y 0 the sea, the run along −z from TOUCH, the hill at +z): world.js puts
//             it under the map and moves the map, never this group
//     teaser  the washing machine standing on its own floor at the origin: world.js puts it on the bench (SET.NEXT)
//     A       hill, fire, drop (the map) · boat, prow, you, pal, phone, diver (they follow their boat, their figure) ·
//             teaser, drum, blocks (the machine)
//
//   P = {
//     hill     0–1 the shore and the hill, seen like an X-ray: a dark mass with its grid (contours, fall lines), the
//              shore's clear line, the glass maquis (Aleppo pines, bushes), burnt black trunks under the front
//     fire     0–1 the front's strength: a THIN LINE of low flames along the flank (FRONT, ≈ 1 km) and ONE tall hot core
//              at DROP.x (± 40 m) — the menace is a trail behind the subject, never a veil over the frame (the sea's
//              reflection column, mer.js `flameAt`, has the same profile). Its light on the ground, a PointLight on the
//              plane's belly over the hill, embers rising over the core, embers glowing on the burnt flank under it
//     smoke    0–1 a dark column rising from the core, lit from under, laid over the hill by the onshore wind (+z)
//     douse    0 → 0.3 the water lands at DROP: a white fan of drops thrown forward and aside, a low white burst ·
//              0.3 → 1 the steam column rises where the smoke was · the flames within ± 40 m of DROP.x die (from 0.08),
//              the ground there turns wet black (« une bande noire fumante »), its embers go out; the rest still burns
//     boat     0–1 your boat (glass, ≈ 6.5 m: hull, console, windscreen, bow rail, cleat, outboard, its clear strake and
//              its white anchor light), at (boatX·100, 0, BOAT.z), rocking with the sea's time (run / 34.2 m/s)
//     boatX    metres from the axis · boatYaw degrees: −90 its bow toward +x (it leaves the axis), +90 toward −x
//     you      0–1 you, standing at the helm, hands on the wheel, facing the plane (+z)
//     pal      0–1 your friend's boat at PAL (its strake signal: he stays in the axis), him standing, phone up
//     diver    0–1 the diver, 3 m under, prone, his tank solid, his fins of glass
//     teaser   0–1 the machine (on the bench) · drum its drum's turns (revolutions)
//     run, over (read for the boats' rocking: the sea's own clock)
//   }
//
// THE FIRE'S RECIPE (040-abri-anti-feu/src/feu.js, whose head says why): the flames are ribbons that face the eye,
// drawn « the brightest wins » (MaxEquation) — pure signal lit by their thickness, an ink heart at the foot, tips eaten
// by noise flowing up — rooted on hillY (plan.js) in the shader; the smoke is dark puffs laid over the picture (normal
// blending), lit from under; the embers are streaks. Nothing ADDED in the flames (signal over signal turns salmon).
// `update` writes uniforms and transforms only: it runs sixteen times a frame.
import * as THREE from "three";
import { BRAND } from "@kit/brand.js";
import { rng } from "@kit/rng.js";
import { solid, glow, setGlow, glass, asShell, anchor, box, lathe, cyl, plate, fatLine, mergeGeometries } from "@kit/build3d.js";
import { makeFigure } from "@kit/figure.js";
import { dressCote } from "./habillage.js";
import { HILL, hillY, FRONT, DROP, BOAT, PAL, DIVER, NEXT, WATER } from "./plan.js";

const DEG = Math.PI / 180;
const SIGNAL = new THREE.Color(BRAND.signal);
const INK = new THREE.Color(BRAND.ink);
const HOT = new THREE.Color(1, 0.42, 0.16); // the hottest an ember gets: still signal, never cream
const RES = new THREE.Vector2(BRAND.W, BRAND.H);
const MPS = WATER.run / WATER.seconds; // the sea's clock: the story's time is run / MPS
const n = (x) => Number(x).toFixed(4);
const clamp01 = (x) => Math.min(1, Math.max(0, x));
const smooth = (a, b, x) => {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const V = (x, y, z) => new THREE.Vector3(x, y, z);

/* ── the front's profile (the same in JS and in the shaders) ── */
const FIRE_H = 1800; //            the core's tall tongues (cm): ≈ 18 m, a wind-driven crown fire in the pines
const CORE = 3200; //              σ of the hot core round DROP.x (mer.js reflects the same: 3 200)
const MID = 12000; //              σ of its wider shoulder
const KILL = [3200, 4600]; //      the doused front: dead within ± 32 m of DROP.x, soft to ± 46 m
const WET = { z0: 136500, z1: 151000 }; // the wet band along the plane's track (map z)
const patchJS = (x) => smooth(-0.25, 0.45, 0.6 * Math.sin(x / 5300 + 1.1) + 0.4 * Math.sin(x / 2100 + 0.3));
function strength(x) {
  const e = smooth(FRONT.x0, FRONT.x0 + 8000, x) * (1 - smooth(FRONT.x1 - 8000, FRONT.x1, x));
  const c = DROP.x;
  return e * (0.3 * (0.2 + 0.8 * patchJS(x)) + 0.3 * Math.exp(-(((x - c) / MID) ** 2)) + Math.exp(-(((x - c) / CORE) ** 2)));
}

const GLSL_COMMON = /* glsl */ `
  #define FRONT_Z ${n(FRONT.z)}
  #define DROP_X ${n(DROP.x)}
  #define SHORE ${n(HILL.shore)}
  float sq(float x) { return x * x; }
  float hillY(float x, float z) {
    if (z <= ${n(HILL.shore)}) return 0.0;
    float wave = 1.0 + 0.12 * sin(x / 37000.0) + 0.07 * sin(x / 14000.0 + 1.3);
    if (z <= ${n(HILL.crestZ)}) {
      float s = (z - ${n(HILL.shore)}) / ${n(HILL.crestZ - HILL.shore)};
      return ${n(HILL.crestY)} * wave * s * s * (3.0 - 2.0 * s);
    }
    float s = min(1.0, (z - ${n(HILL.crestZ)}) / ${n(HILL.backZ - HILL.crestZ)});
    return (${n(HILL.crestY)} + ${n(HILL.backY - HILL.crestY)} * s * s * (3.0 - 2.0 * s)) * wave;
  }
  float patchK(float x) { return smoothstep(-0.25, 0.45, 0.6 * sin(x / 5300.0 + 1.1) + 0.4 * sin(x / 2100.0 + 0.3)); }
  float strength(float x) {
    float e = smoothstep(${n(FRONT.x0)}, ${n(FRONT.x0 + 8000)}, x) * (1.0 - smoothstep(${n(FRONT.x1 - 8000)}, ${n(FRONT.x1)}, x));
    return e * (0.3 * (0.2 + 0.8 * patchK(x)) + 0.3 * exp(-sq((x - DROP_X) / ${n(MID)})) + exp(-sq((x - DROP_X) / ${n(CORE)})));
  }
  // what the water killed: 1 inside the doused stretch of the front
  float doused(float x, float kill) { return kill * (1.0 - smoothstep(${n(KILL[0])}, ${n(KILL[1])}, abs(x - DROP_X))); }`;
const NOISE_GLSL = /* glsl */ `
  float hash2(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
  float vnoise(vec2 p) {
    vec2 i = floor(p); vec2 q = fract(p); q = q * q * (3.0 - 2.0 * q);
    return mix(mix(hash2(i), hash2(i + vec2(1.0, 0.0)), q.x), mix(hash2(i + vec2(0.0, 1.0)), hash2(i + vec2(1.0, 1.0)), q.x), q.y);
  }`;
// one family of grid lines, ≈ 1.8 px wide, faded out before they come closer than ≈ 4 px (no moiré, no shimmer)
const LINES = /* glsl */ `
  float lines(float x, float cell) {
    float q = x / cell;
    float w = max(fwidth(q), 1e-5);
    float d = abs(fract(q - 0.5) - 0.5) / w;
    return (1.0 - smoothstep(0.55, 1.35, d)) * (1.0 - smoothstep(0.1, 0.26, w));
  }`;
const HIDE = "gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return;";

/* ═══════════════════════════════════════════════════════════════ 1 · THE HILL (X-ray ground) */

function makeGround() {
  const xs = [];
  for (let x = HILL.x0; x < -90000; x += 10000) xs.push(x);
  for (let x = -90000; x < 110000; x += 2000) xs.push(x);
  for (let x = 110000; x <= HILL.x1; x += 10000) xs.push(x);
  const zs = [];
  for (let z = HILL.shore; z < 205000; z += 1500) zs.push(z);
  for (let z = 205000; z <= HILL.backZ + 120000; z += 6000) zs.push(z);
  const pos = new Float32Array(xs.length * zs.length * 3);
  let k = 0;
  for (const z of zs) for (const x of xs) pos.set([x, hillY(x, z), z], (k++) * 3);
  const idx = [];
  for (let j = 0; j < zs.length - 1; j++)
    for (let i = 0; i < xs.length - 1; i++) {
      const a = j * xs.length + i;
      const b = a + xs.length;
      idx.push(a, b, a + 1, a + 1, b, b + 1);
    }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  geo.setIndex(idx);
  geo.computeBoundingSphere();
  const mat = new THREE.ShaderMaterial({
    fog: true,
    uniforms: THREE.UniformsUtils.merge([
      THREE.UniformsLib.fog,
      {
        uInk: { value: INK.clone() }, uSig: { value: SIGNAL.clone() }, uAmount: { value: 1 }, uFire: { value: 1 }, uKill: { value: 0 },
        uBase: { value: new THREE.Color(0.017, 0.018, 0.019) }, uBurnt: { value: new THREE.Color(0.011, 0.0085, 0.0075) },
      },
    ]),
    vertexShader: /* glsl */ `
      varying vec3 vL; varying vec2 vClip;
      #include <fog_pars_vertex>
      void main() {
        vL = position;
        vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
        gl_Position = projectionMatrix * mvPosition;
        vClip = gl_Position.yw;
        #include <fog_vertex>
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uInk, uSig, uBase, uBurnt; uniform float uAmount, uFire, uKill;
      varying vec3 vL; varying vec2 vClip;
      #include <fog_pars_fragment>
      ${GLSL_COMMON}
      ${LINES}
      void main() {
        vec3 p = vL;
        // pixels from the frame's top: what rises clear melts into the dark before the header (y < 450)
        float sy = (1.0 - vClip.x / max(vClip.y, 1e-3)) * ${n(BRAND.H / 2)};
        float top = smoothstep(420.0, 560.0, sy);
        float dz = p.z - FRONT_Z;
        float along = smoothstep(${n(FRONT.x0 - 6000)}, ${n(FRONT.x0 + 4000)}, p.x) * (1.0 - smoothstep(${n(FRONT.x1 - 4000)}, ${n(FRONT.x1 + 6000)}, p.x));
        // burnt: under the front, down the flank (a ragged lower edge) — the fire came up from below
        float burnt = along * (1.0 - smoothstep(-2600.0, -200.0, dz)) * smoothstep(-30000.0, -19000.0, dz + 5000.0 * sin(p.x / 9000.0) + 2500.0 * sin(p.x / 3100.0));
        // wet: where the water fell (the doused stretch, along the plane's track)
        float wet = doused(p.x, uKill) * smoothstep(${n(WET.z0 - 1500)}, ${n(WET.z0)}, p.z) * (1.0 - smoothstep(${n(WET.z1)}, ${n(WET.z1 + 2500)}, p.z));
        // the grid: contours (2 m, 10 m, 50 m) and fall lines (5 m, 25 m)
        float g = max(max(lines(p.y, 200.0) * 0.3, lines(p.y, 1000.0) * 0.6), lines(p.y, 5000.0));
        g = max(g, max(lines(p.x, 500.0) * 0.2, lines(p.x, 2500.0) * 0.42));
        g *= mix(1.0, 0.5, burnt) * (1.0 - 0.7 * wet);
        // the shore: one clear line where the hill leaves the sea
        float fz = max(fwidth(p.z), 1e-3);
        float shore = 1.0 - smoothstep(1.3, 2.4, (p.z - SHORE) / fz);
        vec3 col = mix(uBase, uBurnt, burnt);
        col = mix(col, vec3(0.004, 0.0045, 0.005), 0.9 * wet);
        // the fire's light on the ground: under the flames, and on the flank round them
        float kf = uFire * strength(p.x) * (1.0 - doused(p.x, uKill));
        float under = exp(-sq((dz + 1300.0) / 2400.0));
        float round_ = exp(-sq((dz - 800.0) / 9000.0));
        col += uSig * kf * (under * 0.2 + round_ * 0.05) * (1.0 - wet);
        col += uInk * (g * 0.15 + shore * 0.4) * top;
        gl_FragColor = vec4(col * uAmount, 1.0);
        #include <fog_fragment>
      }`,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.renderOrder = -2;
  return { mesh, uniforms: mat.uniforms };
}

/** The maquis: glass that dims with distance (a far hill is not a field of bright rings) — rim lit, additive. */
function maquisMat() {
  const uniforms = { uInk: { value: INK.clone() }, uAmount: { value: 1 }, uGain: { value: 1 } };
  const mat = new THREE.ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    vertexShader: /* glsl */ `
      varying vec3 vN; varying vec3 vV; varying float vFar;
      void main() {
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vN = normalize(normalMatrix * normal);
        vV = normalize(-mv.xyz);
        vFar = length(mv.xyz);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uInk; uniform float uAmount, uGain; varying vec3 vN; varying vec3 vV; varying float vFar;
      void main() {
        if (uAmount < 0.003) discard;
        float g = clamp(1.0 - abs(dot(normalize(vN), normalize(vV))), 0.0, 1.0);
        float light = 0.003 + 0.26 * pow(g, 2.4) + 0.16 * smoothstep(0.62, 0.97, g);
        float far = mix(1.0, 0.16, smoothstep(30000.0, 120000.0, vFar));
        gl_FragColor = vec4(uInk * light * far * uAmount * uGain, 1.0);
      }`,
  });
  mat.userData.through = 0;
  return mat;
}

function makeMaquis(rand) {
  const bare = (g) => {
    const o = g.index ? g.toNonIndexed() : g;
    const b = new THREE.BufferGeometry();
    b.setAttribute("position", o.getAttribute("position"));
    b.setAttribute("normal", o.getAttribute("normal"));
    return b;
  };
  const crowns = [];
  const trunks = [];
  const burnt = [];
  const CELL = 1700;
  for (let z = HILL.shore + 4000; z <= 214000; z += CELL)
    for (let x = -80000; x <= 100000; x += CELL) {
      const xx = x + rand() * CELL;
      const zz = z + rand() * CELL;
      const keep = rand();
      const kind = rand();
      const hk = rand();
      const spin = rand();
      const lean = (rand() - 0.5) * 0.16;
      const dz = zz - FRONT.z;
      const onFront = xx > FRONT.x0 + 3000 && xx < FRONT.x1 - 3000;
      if (onFront && dz > -2600 && dz < 1200) continue; // the flames' own band
      // clumps and clearings: a maquis, not a plantation; thinner far from the drop
      const clump = 0.55 * Math.sin(xx / 3300 + 1.3) * Math.sin(zz / 2900 - 0.4) + 0.35 * Math.sin((xx + 1.7 * zz) / 2100 + 2.1);
      const near = Math.exp(-(((xx - DROP.x) / 50000) ** 2));
      if (clump + 0.15 < 0 || keep > 0.14 + 0.26 * near) continue;
      const y = hillY(xx, zz) - 30;
      const isBurnt = onFront && dz <= -2600 && dz > -26000;
      const pine = kind < 0.16; // the maquis is mostly shrubs, a few Aleppo pines over it
      const h = pine ? 650 + hk * 650 : 110 + hk * 190;
      if (isBurnt) {
        // what the front left: a black trunk, a stub or two
        if (!pine) continue;
        const th = h * (0.55 + 0.3 * spin);
        burnt.push(bare(new THREE.CylinderGeometry(6, 14, th, 5).translate(0, th / 2, 0).rotateZ(lean).translate(xx, y, zz)));
        const at = th * (0.6 + 0.2 * spin);
        burnt.push(bare(new THREE.CylinderGeometry(2.5, 5, 120, 4).translate(0, 60, 0).rotateZ(1.0 * (spin > 0.5 ? 1 : -1)).rotateY(spin * 6.28).translate(xx, y + at, zz)));
        continue;
      }
      if (pine) {
        // an Aleppo pine: a leaning trunk, an umbrella of two or three flat lobes
        const th = h * 0.7;
        trunks.push(bare(new THREE.CylinderGeometry(5, 12, th, 5).translate(0, th / 2, 0).rotateZ(lean).translate(xx, y, zz)));
        const topX = xx - Math.sin(lean) * th;
        const lobes = 4 + Math.floor(spin * 3);
        for (let l = 0; l < lobes; l++) {
          const a = spin * 6.28 + l * 2.4;
          const u = (spin * 7.3 + l * 0.37) % 1;
          const r = h * (0.1 + 0.05 * u);
          const out = h * (0.08 + 0.12 * ((u * 3.1) % 1));
          crowns.push(bare(new THREE.SphereGeometry(r, 8, 5).scale(1, 0.66, 1).translate(topX + Math.cos(a) * out, y + th - h * 0.06 + h * 0.1 * u, zz + Math.sin(a) * out)));
        }
      } else {
        crowns.push(bare(new THREE.SphereGeometry(h * 0.6, 8, 4, 0, Math.PI * 2, 0, Math.PI / 2).scale(1.3, 0.8, 1).rotateY(spin * 6).translate(xx, y + 20, zz)));
      }
    }
  const crownMat = maquisMat();
  const crown = new THREE.Mesh(mergeGeometries(crowns), crownMat);
  crown.frustumCulled = false;
  asShell([crown], 24);
  const trunkMat = solid(0x4a433b, { rough: 0.92, metal: 0, env: 0.4 });
  trunkMat.userData.finish = false;
  const trunk = new THREE.Mesh(mergeGeometries(trunks), trunkMat);
  const charMat = solid(0x0f0d0c, { rough: 0.95, metal: 0, env: 0.2 });
  charMat.userData.finish = false;
  const char = new THREE.Mesh(mergeGeometries(burnt), charMat);
  trunk.frustumCulled = char.frustumCulled = false;
  return { crown, trunk, char, crownMat };
}

/* ═══════════════════════════════════════════════════════════════ 2 · THE FLAMES */

function tongueGeometry(list) {
  const geo = new THREE.InstancedBufferGeometry();
  const ROWS = 16;
  const pos = [];
  const idx = [];
  for (let j = 0; j <= ROWS; j++) pos.push(-1, j / ROWS, 0, 1, j / ROWS, 0);
  for (let j = 0; j < ROWS; j++) idx.push(2 * j, 2 * j + 1, 2 * j + 3, 2 * j, 2 * j + 3, 2 * j + 2);
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  geo.setIndex(idx);
  const root = new Float32Array(list.length * 3);
  const size = new Float32Array(list.length * 4);
  list.forEach((t, i) => {
    root.set([t.x, t.dz, t.kind], i * 3);
    size.set([t.len, t.wid, t.s1, t.s2], i * 4);
  });
  geo.setAttribute("aRoot", new THREE.InstancedBufferAttribute(root, 3));
  geo.setAttribute("aSize", new THREE.InstancedBufferAttribute(size, 4));
  geo.instanceCount = list.length;
  return geo;
}

/** The front's tongues: where they stand along x follows the profile (dense in the core, sparse and low elsewhere). */
function frontTongues(rand) {
  const list = [];
  const gauss = () => Math.sqrt(-2 * Math.log(Math.max(1e-6, rand()))) * Math.cos(6.2832 * rand());
  const at = (from) => (from === 0 ? DROP.x + gauss() * CORE : from === 1 ? DROP.x + gauss() * MID : FRONT.x0 + rand() * (FRONT.x1 - FRONT.x0));
  // (`wid` is the HALF-width: neighbours barely overlap, or « the brightest wins » fills every gap into a slab)
  const row = (count, from, kind, dz, len, wid) => {
    for (let i = 0; i < count; i++) {
      const x = at(from);
      const k = Math.min(1.08, strength(x));
      if (k < 0.02) continue;
      const L = FIRE_H * (len[0] + (len[1] - len[0]) * rand()) * k;
      list.push({ x, dz: dz[0] + (dz[1] - dz[0]) * rand(), kind, len: L, wid: Math.max(wid[0], Math.min(wid[1], L * (0.14 + 0.08 * rand()))), s1: rand(), s2: rand() });
    }
  };
  // the core: the tall wall where the water will land
  row(110, 0, 0, [-2400, 0], [0.12, 0.26], [70, 150]); //   the foot: short, dense, white-hot
  row(70, 0, 1, [-2600, -200], [0.45, 0.85], [110, 230]); // the body
  row(36, 0, 2, [-2000, -300], [0.8, 1.12], [90, 170]); //   the tall tongues
  row(34, 0, 3, [-1800, 0], [0.5, 0.85], [90, 160]); //      torn off, rolling uphill with the wind
  // its shoulders
  row(90, 1, 0, [-1800, 0], [0.12, 0.26], [50, 110]);
  row(55, 1, 1, [-2000, -200], [0.4, 0.8], [70, 150]);
  // the rest of the front: a thin, broken line of low flames
  row(300, 2, 0, [-1500, 0], [0.14, 0.3], [40, 90]);
  row(150, 2, 1, [-1600, -150], [0.45, 0.85], [45, 110]);
  return list;
}

function tongueMat({ gain = 1.15, heart = 1.15, fade = [0.42, 1.02] } = {}) {
  const uniforms = {
    uTime: { value: 0 }, uFire: { value: 1 }, uLean: { value: 0.22 }, uKill: { value: 0 },
    uUp: { value: new THREE.Vector3(0, 1, 0) }, uWind: { value: new THREE.Vector3(0, 0, 1) },
    uHue: { value: SIGNAL.clone() }, uCore: { value: INK.clone() }, uGain: { value: gain }, uHeart: { value: heart },
    uFade: { value: new THREE.Vector2(...fade) }, uNear: { value: new THREE.Vector2(320, 950) },
  };
  const make = (depthPass) =>
    new THREE.ShaderMaterial({
      uniforms,
      defines: depthPass ? { DEPTH_PASS: "" } : {},
      transparent: true,
      depthWrite: depthPass,
      colorWrite: !depthPass,
      side: THREE.DoubleSide,
      blending: THREE.CustomBlending,
      blendEquation: THREE.MaxEquation,
      blendSrc: THREE.OneFactor,
      blendDst: THREE.OneFactor,
      vertexShader: /* glsl */ `
        ${GLSL_COMMON}
        uniform float uTime, uFire, uLean, uKill; uniform vec3 uUp, uWind; uniform vec2 uNear;
        attribute vec3 aRoot; attribute vec4 aSize;
        varying vec2 vUV; varying vec4 vK;
        vec3 dirAt(float a) { return uUp * cos(a) + uWind * sin(a); }
        void main() {
          float s = position.y;
          float u = position.x;
          float kind = aRoot.z;
          float ph = aSize.z * 6.2832;
          vec3 foot = vec3(aRoot.x, 0.0, FRONT_Z + aRoot.y);
          foot.y = hillY(foot.x, foot.z) - 25.0;
          float breath = 1.0 + 0.11 * sin(uTime * 1.7 + ph) + 0.07 * sin(uTime * 2.9 + aSize.w * 6.2832);
          float L = aSize.x * uFire * breath * (1.0 - doused(foot.x, uKill));
          float W = aSize.y * mix(0.55, 1.0, uFire);
          float sway = 0.10 * sin(uTime * 1.1 + ph) + 0.05 * sin(uTime * 2.3 + aSize.w * 20.0);
          float tipA = uLean * 1.4 + sway;
          float rootA = uLean * 0.8 + 0.5 * sway;
          vec3 base = foot;
          float fade = 1.0;
          if (kind > 2.5) {
            // torn off the wall: a parcel of flame that rolls uphill with the wind, sinking, and burns out
            float life = fract(aSize.z * 3.17 + uTime * (0.2 + 0.12 * aSize.w));
            float hgt = mix(0.36, 0.2, life);
            base = foot + uUp * (aSize.x * uFire * hgt) + uWind * (aSize.x * uFire * (0.08 + 0.9 * life));
            L *= 0.5 * (1.0 - 0.55 * life);
            W *= 0.9 - 0.3 * life;
            fade = smoothstep(0.0, 0.12, life) * (1.0 - smoothstep(0.55, 1.0, life));
            tipA = uLean * 1.6 + sway;
            rootA = uLean * 1.2;
          }
          vec3 p1 = base + dirAt(rootA) * (0.5 * L);
          vec3 p2 = p1 + dirAt(tipA) * (0.5 * L);
          vec3 P = (1.0 - s) * (1.0 - s) * base + 2.0 * (1.0 - s) * s * p1 + s * s * p2;
          vec3 T = 2.0 * (1.0 - s) * (p1 - base) + 2.0 * s * (p2 - p1);
          P += vec3(1.0, 0.0, 0.0) * (0.07 * L * s * s * sin(uTime * 1.3 + ph + s * 3.0));
          float prof = mix(0.55, 1.0, smoothstep(0.0, 0.25, s)) * pow(clamp(1.0 - s * s * s, 0.0, 1.0), 0.6);
          vec4 wp = modelMatrix * vec4(P, 1.0);
          vec3 wt = mat3(modelMatrix) * T;
          vec3 side = cross(wt, cameraPosition - wp.xyz);
          side /= max(length(side), 1e-4);
          wp.xyz += side * (u * W * prof);
          vUV = vec2(u, s);
          float near = smoothstep(uNear.x, uNear.y, length(cameraPosition - wp.xyz));
          vK = vec4(aSize.z, aSize.w, kind, fade * near * smoothstep(0.0, 30.0, L));
          if (L < 2.0) { ${HIDE} }
          gl_Position = projectionMatrix * viewMatrix * wp;
        }`,
      fragmentShader: /* glsl */ `
        ${NOISE_GLSL}
        uniform float uTime, uGain, uHeart; uniform vec3 uHue, uCore; uniform vec2 uFade;
        varying vec2 vUV; varying vec4 vK;
        void main() {
          float u = vUV.x, s = vUV.y;
          float sd = vK.x * 17.0;
          float n1 = vnoise(vec2(u * 1.5 + sd, s * 2.6 - uTime * 1.25 + sd * 0.7));
          float n2 = vnoise(vec2(u * 3.4 - sd, s * 6.0 - uTime * 2.2 + sd));
          float nn = 0.62 * n1 + 0.38 * n2;
          float edge = 1.0 - abs(u);
          float shape = smoothstep(0.03, 0.24, edge - (0.2 + 0.9 * s) * nn);
          float hole = smoothstep(0.52, 0.68, vnoise(vec2(u * 2.2 + sd * 3.0, s * 4.2 - uTime * 1.6))) * smoothstep(0.1, 0.32, s);
          shape *= 1.0 - 0.9 * hole;
          float along = smoothstep(0.0, 0.05, s) * (1.0 - smoothstep(uFade.x, uFade.y, s + 0.38 * (nn - 0.5)));
          float body = sqrt(clamp(1.0 - u * u, 0.0, 1.0));
          float I = shape * along * body * vK.w;
          vec3 c = uHue * (I * uGain * mix(1.12, 0.45, s));
          float hk = vK.z < 0.5 ? 1.0 : (vK.z < 1.5 ? 0.55 : 0.0);
          float heart = hk * (1.0 - smoothstep(0.03, 0.3, s + 0.22 * nn)) * smoothstep(0.42, 0.85, edge - 0.25 * nn) * vK.w;
          vec3 o = max(c, uCore * (heart * uHeart));
          #ifdef DEPTH_PASS
          if (max(o.r, max(o.g, o.b)) < 0.32) discard;
          #endif
          gl_FragColor = vec4(o, 1.0);
        }`,
    });
  return { material: make(false), depth: make(true), uniforms };
}

/* ═══════════════════════════════════════════════════════════════ 3 · SMOKE, STEAM, THE BURST */

/**
 * Puffs laid over the picture (normal blending). MODE 0 the smoke: periodic, dark, lit from under near the flames,
 * killed where the water fell · MODE 1 the steam: periodic, pale grey, rising from the wet band · MODE 2 the burst:
 * driven by `uU` (the douse), a low white cloud thrown out of the impact and dying into the steam.
 */
function puffMesh(rand, list, { mode, order, base, glow = 0, height, drift, speed = [0.028, 0.02] }) {
  const geo = new THREE.InstancedBufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3));
  geo.setIndex([0, 1, 2, 0, 2, 3]);
  const puff = new Float32Array(list.length * 4);
  list.forEach((p, i) => puff.set([p.x, p.z, rand(), p.r], i * 4));
  geo.setAttribute("aPuff", new THREE.InstancedBufferAttribute(puff, 4));
  geo.instanceCount = list.length;
  const uniforms = {
    uTime: { value: 0 }, uAmount: { value: 0 }, uFire: { value: 1 }, uKill: { value: 0 }, uU: { value: 0 },
    uH: { value: height }, uDrift: { value: drift }, uHue: { value: SIGNAL.clone() }, uGlow: { value: glow },
    uBase: { value: new THREE.Vector3(...base) },
  };
  const mesh = new THREE.Mesh(
    geo,
    new THREE.ShaderMaterial({
      uniforms,
      defines: { MODE: mode },
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      vertexShader: /* glsl */ `
        ${GLSL_COMMON}
        uniform float uTime, uAmount, uFire, uKill, uU, uH, uDrift;
        attribute vec4 aPuff; varying vec2 vQ; varying vec3 vS; varying vec2 vClip;
        void main() {
          float sd = aPuff.z;
          #if MODE == 2
          float life = clamp(uU, 0.0, 1.0) * (0.75 + 0.25 * fract(sd * 3.3));
          #else
          float life = fract(sd * 7.31 + uTime * (${n(speed[0])} + ${n(speed[1])} * fract(sd * 13.7)));
          #endif
          float foot = hillY(aPuff.x, aPuff.y);
          #if MODE == 0
          float up = (0.012 + 0.988 * pow(life, 1.35)) * (0.75 + 0.5 * fract(sd * 3.7));
          #else
          float up = (0.06 + 0.94 * life) * (0.75 + 0.5 * fract(sd * 3.7));
          #endif
          vec3 c = vec3(aPuff.x + 0.12 * uDrift * sin(uTime * 0.13 + sd * 30.0) * life,
                        foot + 400.0 + uH * up,
                        aPuff.y + uDrift * life * life * (0.7 + 0.6 * fract(sd * 5.9)));
          #if MODE == 2
          // the burst runs out low, forward and aside from the plane's track
          c.x = aPuff.x + sign(aPuff.x - DROP_X) * uDrift * 0.7 * sqrt(life) * (0.4 + 0.6 * fract(sd * 2.3));
          c.z = aPuff.y + uDrift * sqrt(life) * (0.3 + 0.7 * fract(sd * 5.9));
          c.y = hillY(c.x, c.z) + 250.0 + uH * life;
          #endif
          #if MODE == 0
          float R = aPuff.w * (0.3 + 1.4 * life);
          #else
          float R = aPuff.w * (0.4 + 1.3 * life);
          #endif
          float a = sd * 6.2832 + uTime * 0.08 * (fract(sd * 5.1) - 0.5);
          vec2 q = mat2(cos(a), sin(a), -sin(a), cos(a)) * position.xy;
          vec4 mv = modelViewMatrix * vec4(c, 1.0);
          mv.xy += q * R;
          gl_Position = projectionMatrix * mv;
          vClip = gl_Position.yw;
          vQ = position.xy;
          #if MODE == 0
          float k = uAmount * smoothstep(0.0, 0.05, life) * (1.0 - smoothstep(0.62, 1.0, life)) * (1.0 - doused(aPuff.x, uKill));
          vS = vec3(k, (1.0 - smoothstep(0.0, 0.22, life)) * uFire, sd);
          #elif MODE == 1
          vS = vec3(uAmount * smoothstep(0.0, 0.18, life) * (1.0 - smoothstep(0.45, 1.0, life)), 0.0, sd);
          #else
          vS = vec3(uAmount * smoothstep(0.0, 0.08, uU) * (1.0 - smoothstep(0.35, 1.0, uU)), 0.0, sd);
          #endif
        }`,
      fragmentShader: /* glsl */ `
        ${NOISE_GLSL}
        uniform vec3 uHue, uBase; uniform float uTime, uGlow; varying vec2 vQ; varying vec3 vS; varying vec2 vClip;
        void main() {
          float r = length(vQ);
          float nn = 0.6 * vnoise(vQ * 2.1 + vec2(vS.z * 31.0, uTime * 0.05)) + 0.4 * vnoise(vQ * 4.3 - vec2(vS.z * 17.0, 0.0));
          #if MODE == 0
          float a = (1.0 - smoothstep(0.25, 1.0, r + 0.5 * (nn - 0.5))) * vS.x * 0.85;
          #else
          float a = pow(1.0 - smoothstep(0.0, 1.0, r + 0.35 * (nn - 0.5)), 1.6) * vS.x * 0.8;
          #endif
          if (a < 0.002) discard;
          float under = clamp(0.35 - 0.75 * vQ.y, 0.0, 1.0);
          // the light from under never climbs into the header (y < 450): above it the smoke is only dark
          float sy = (1.0 - vClip.x / max(vClip.y, 1e-3)) * ${n(BRAND.H / 2)};
          float lit = under * vS.y * uGlow * (0.6 + 0.4 * nn) * smoothstep(400.0, 520.0, sy);
          vec3 col = mix(uBase, uHue * 0.3, lit) * (0.85 + 0.3 * nn);
          gl_FragColor = vec4(col, a);
        }`,
    }),
  );
  mesh.frustumCulled = false;
  mesh.renderOrder = order;
  return { mesh, uniforms };
}

/** Streaks with a size bounded in pixels: MODE 0 the embers rising over the front (periodic) · MODE 1 the drops of the
 *  splash (ballistic, driven by the douse) · MODE 2 the embers glowing on the burnt flank (still, breathing). */
function streakMesh(list, { mode, order, color, width }) {
  const geo = new THREE.InstancedBufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3));
  geo.setIndex([0, 1, 2, 0, 2, 3]);
  const a = new Float32Array(list.length * 4);
  const b = new Float32Array(list.length * 4);
  list.forEach((p, i) => {
    a.set(p.a, i * 4);
    b.set(p.b, i * 4);
  });
  geo.setAttribute("aA", new THREE.InstancedBufferAttribute(a, 4));
  geo.setAttribute("aB", new THREE.InstancedBufferAttribute(b, 4));
  geo.instanceCount = list.length;
  const uniforms = { uTime: { value: 0 }, uAmount: { value: 0 }, uKill: { value: 0 }, uT: { value: 0 }, uRes: { value: RES }, uColor: { value: color.clone() }, uWidth: { value: width } };
  const mesh = new THREE.Mesh(
    geo,
    new THREE.ShaderMaterial({
      uniforms,
      defines: { MODE: mode },
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      vertexShader: /* glsl */ `
        ${GLSL_COMMON}
        uniform float uTime, uAmount, uKill, uT, uWidth; uniform vec2 uRes;
        attribute vec4 aA; attribute vec4 aB;
        varying vec2 vQ; varying float vA;
        void main() {
          float sd = aA.w;
          vec3 c; vec3 way; float k; float h;
          #if MODE == 0
          // aA: x, dz, height at birth, seed · aB: rise, run downwind, speed, heat
          float life = fract(sd + uTime * aB.z);
          vec3 start = vec3(aA.x, 0.0, FRONT_Z + aA.y);
          start.y = hillY(start.x, start.z) + aA.z;
          c = start + vec3(260.0 * sin(uTime * 1.3 + sd * 40.0) * life, aB.x * life * (1.0 - 0.4 * life), aB.y * life);
          way = vec3(0.0, aB.x * (1.0 - 0.8 * life), aB.y);
          k = pow(1.0 - life, 1.2) * smoothstep(0.0, 0.08, life) * aB.w * (1.0 - doused(aA.x, uKill));
          h = 12.0 + 12.0 * fract(sd * 7.7);
          #elif MODE == 1
          // aA: x, z, seed · aB: velocity (cm/s), width — t: seconds since the water hit
          float t = max(0.0, uT - 0.12 * fract(sd * 5.3));
          vec3 start = vec3(aA.x, 0.0, aA.y);
          start.y = hillY(start.x, start.z) + 120.0;
          vec3 vel = aB.xyz + vec3(0.0, -981.0 * t, 0.0);
          c = start + aB.xyz * t + vec3(0.0, -490.5 * t * t, 0.0);
          way = vel;
          float ground = hillY(c.x, c.z);
          k = smoothstep(0.0, 0.04, t) * (1.0 - smoothstep(0.55, 0.95, t)) * smoothstep(ground - 60.0, ground + 40.0, c.y) * step(0.0005, uT);
          h = clamp(length(vel) * 0.03, 20.0, 140.0);
          #else
          // aA: x, z, seed · aB: heat, breath rate
          c = vec3(aA.x, 0.0, aA.y);
          c.y = hillY(c.x, c.z) + 35.0;
          way = vec3(1.0, 0.0, 0.0);
          float wet = doused(c.x, uKill) * step(${n(WET.z0 - 2000)}, c.z);
          k = aB.x * (0.62 + 0.38 * sin(uTime * aB.y + sd * 40.0)) * (1.0 - wet);
          h = 0.0;
          #endif
          way /= max(length(way), 1e-3);
          vec4 pa = projectionMatrix * modelViewMatrix * vec4(c - way * h, 1.0);
          vec4 pb = projectionMatrix * modelViewMatrix * vec4(c + way * h, 1.0);
          vQ = position.xy;
          vA = uAmount * k;
          if (pa.w < 5.0 || pb.w < 5.0 || vA < 0.003) { ${HIDE} }
          vec2 run2 = (pb.xy / pb.w - pa.xy / pa.w) * uRes;
          float len = length(run2);
          run2 = len > 1e-4 ? run2 / len : vec2(1.0, 0.0);
          vec4 p = position.x < 0.0 ? pa : pb;
          #if MODE == 2
          p = pa;
          p.xy += position.xy * (uWidth / uRes) * p.w;
          #else
          float wpx = uWidth * clamp(1500.0 / p.w, 1.0, 2.4);
          p.xy += vec2(-run2.y, run2.x) * position.y * (wpx / uRes) * p.w;
          #endif
          gl_Position = p;
        }`,
      fragmentShader: /* glsl */ `
        uniform vec3 uColor; varying vec2 vQ; varying float vA;
        void main() {
          #if MODE == 2
          float a = pow(clamp(1.0 - dot(vQ, vQ), 0.0, 1.0), 1.5);
          #else
          float a = (1.0 - vQ.y * vQ.y) * pow(clamp(1.0 - abs(vQ.x), 0.0, 1.0), 1.1);
          #endif
          gl_FragColor = vec4(uColor * a * vA, 1.0);
        }`,
    }),
  );
  mesh.frustumCulled = false;
  mesh.renderOrder = order;
  return { mesh, uniforms };
}

function buildFire(rand) {
  const group = new THREE.Group();
  group.name = "feu";
  const gauss = () => Math.sqrt(-2 * Math.log(Math.max(1e-6, rand()))) * Math.cos(6.2832 * rand());

  const frontM = tongueMat();
  const front = new THREE.Mesh(tongueGeometry(frontTongues(rand)), frontM.material);
  front.frustumCulled = false;
  front.renderOrder = 5;
  const frontZ = new THREE.Mesh(front.geometry, frontM.depth);
  frontZ.frustumCulled = false;
  frontZ.renderOrder = 6;
  front.add(frontZ);

  // the smoke: a column from the core, a few thin ones from the hot patches of the line
  const sm = [];
  for (let i = 0; i < 260; i++) sm.push({ x: DROP.x + gauss() * 3000, z: FRONT.z - 1800 * rand(), r: 1800 + 2600 * rand() });
  const smoke = puffMesh(rand, sm, { mode: 0, order: 3, base: [0.0095, 0.008, 0.0075], glow: 1.4, height: 30000, drift: 11000 });
  // the steam: where the water fell, pale, rising faster, thinner
  const st = [];
  for (let i = 0; i < 170; i++) st.push({ x: DROP.x + (rand() - 0.5) * 6400, z: DROP.z - 2500 + rand() * 8500, r: 300 + 600 * rand() });
  const steam = puffMesh(rand, st, { mode: 1, order: 4, base: [0.2, 0.2, 0.195], height: 4500, drift: 3500, speed: [0.07, 0.05] });
  // the burst: a low white cloud thrown out of the impact
  const bu = [];
  for (let i = 0; i < 90; i++) bu.push({ x: DROP.x + (rand() - 0.5) * 2600, z: DROP.z - 2500 + rand() * 7000, r: 320 + 600 * rand() });
  const burst = puffMesh(rand, bu, { mode: 2, order: 4, base: [0.55, 0.55, 0.54], height: 700, drift: 3200 });

  // the embers rising over the front, mostly over the core
  const em = [];
  for (let i = 0; i < 110; i++) {
    const core = i < 75;
    const x = core ? DROP.x + gauss() * CORE : FRONT.x0 + rand() * (FRONT.x1 - FRONT.x0);
    const k = strength(x);
    em.push({ a: [x, -2000 * rand(), 200 + FIRE_H * 0.5 * k * rand(), rand()], b: [2500 + 3500 * rand(), 1500 + 4000 * rand(), 0.16 + 0.2 * rand(), Math.min(1, 0.35 + k)] });
  }
  const embers = streakMesh(em, { mode: 0, order: 9, color: HOT.clone().multiplyScalar(1.5), width: 3.2 });
  // the embers glowing on the burnt flank under the front
  const ge = [];
  for (let i = 0; i < 900; i++) {
    let x = FRONT.x0 + rand() * (FRONT.x1 - FRONT.x0);
    if (rand() < 0.4) x = DROP.x + gauss() * MID;
    const dz = -2400 - 17000 * rand() ** 1.6;
    const heat = (0.35 + 0.65 * Math.min(1, strength(x))) * (1 - 0.7 * smooth(-3000, -19000, dz)) * (0.5 + 0.5 * rand());
    if (heat < 0.12) continue;
    ge.push({ a: [x, FRONT.z + dz, 0, rand()], b: [heat, 0.5 + 1.2 * rand(), 0, 0] });
  }
  const ground = streakMesh(ge, { mode: 2, order: 9, color: HOT.clone().multiplyScalar(1.15), width: 3.2 });
  // the splash: drops thrown forward (the water still has the plane's speed) and aside
  const dr = [];
  for (let i = 0; i < 520; i++) {
    const side = rand() < 0.5 ? -1 : 1;
    const out = rand();
    dr.push({
      a: [DROP.x + side * 1400 * out, DROP.z - 2000 + rand() * 6500, rand(), 0],
      b: [side * (500 + 2400 * rand()), 300 + 1400 * rand(), 600 + 2800 * rand(), 0],
    });
  }
  const splash = streakMesh(dr, { mode: 1, order: 9, color: INK.clone().multiplyScalar(1.05), width: 3.0 });

  // the light has a place: over the core, a little ahead of it (where the flames lean)
  const light = new THREE.PointLight(BRAND.signal, 0, 0, 1);
  light.castShadow = false;
  light.position.set(DROP.x, hillY(DROP.x, FRONT.z) + 900, FRONT.z - 600);
  group.add(front, smoke.mesh, steam.mesh, burst.mesh, embers.mesh, ground.mesh, splash.mesh, light);
  return { group, frontM, smoke, steam, burst, embers, ground, splash, light };
}

/* ═══════════════════════════════════════════════════════════════ 4 · THE BOATS */

/** A small open motorboat, of glass: a V hull with its chines, a sheer rising to the bow, a transom; a console and its
 *  windscreen, a bow rail, a cleat, an outboard (solid); its clear strake (a line drawn round the sheer) and its white
 *  anchor light. Bow toward +z, the waterline at y 0, the deck at `deck`. Its own materials (it fades alone). */
function makeBoat({ len, beam, deck, strake = BRAND.ink, order = 22 }) {
  const g = new THREE.Group();
  const L = len;
  const hb0 = beam / 2;
  const ST = 26;
  const station = (s) => {
    const z = -L / 2 + s * L;
    const hb = s < 0.55 ? hb0 * (0.93 + 0.07 * Math.min(1, s / 0.3)) : hb0 * Math.sqrt(Math.max(0, 1 - ((s - 0.55) / 0.45) ** 2));
    const sheer = deck + 44 + 26 * s * s;
    const keel = -26 + 86 * smooth(0.62, 1.0, s) ** 2;
    return { z, hb, sheer, keel };
  };
  // the hull's skin: per station, the profile sheer → chine → keel → chine → sheer
  const prof = (st) => [
    [st.hb, st.sheer], [st.hb * 0.97, st.keel + 34], [st.hb * 0.86, st.keel + 24], [0, st.keel],
    [-st.hb * 0.86, st.keel + 24], [-st.hb * 0.97, st.keel + 34], [-st.hb, st.sheer],
  ];
  const pos = [];
  const idx = [];
  const NP = 7;
  const stations = [];
  for (let i = 0; i <= ST; i++) stations.push(station(i / ST));
  for (const st of stations) for (const [x, y] of prof(st)) pos.push(x, y, st.z);
  for (let i = 0; i < ST; i++)
    for (let j = 0; j < NP - 1; j++) {
      const a = i * NP + j;
      const b = a + NP;
      idx.push(a, b, a + 1, a + 1, b, b + 1);
    }
  // the transom: a fan from its middle
  const t0 = pos.length / 3;
  const s0 = stations[0];
  pos.push(0, (s0.sheer + s0.keel) / 2, s0.z);
  for (let j = 0; j < NP - 1; j++) idx.push(t0, j, j + 1);
  idx.push(t0, NP - 1, 0);
  const hullGeo = new THREE.BufferGeometry();
  hullGeo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  hullGeo.setIndex(idx);
  hullGeo.computeVertexNormals();
  const hullM = glass(BRAND.ink, { base: 0.003, rim: 0.34, power: 2.3, edge: 0.45, spec: 0.12, through: 0.12 });
  const hull = new THREE.Mesh(hullGeo, hullM);
  // the cockpit's sole and the foredeck
  const soleShape = [];
  for (let i = 1; i <= 21; i++) soleShape.push([stations[i].hb * 0.86, stations[i].z]);
  for (let i = 21; i >= 1; i--) soleShape.push([-stations[i].hb * 0.86, stations[i].z]);
  const soleGeo = new THREE.ShapeGeometry(new THREE.Shape(soleShape.map(([x, z]) => new THREE.Vector2(x, z)))).rotateX(Math.PI / 2);
  soleGeo.translate(0, deck, 0);
  const sole = new THREE.Mesh(soleGeo, hullM);
  // the console and its windscreen
  const cz = L * 0.06;
  const consoleGeo = box(62, 92, 52, 4, 2).translate(0, deck + 46, cz);
  const screenGeo = box(66, 34, 2, 0.8, 1).rotateX(-28 * DEG).translate(0, deck + 106, cz + 18);
  const con = new THREE.Mesh(consoleGeo, hullM);
  const scr = new THREE.Mesh(screenGeo, hullM);
  // the leaning post behind it
  const post = new THREE.Mesh(box(60, 70, 34, 4, 2).translate(0, deck + 35, cz - 95), hullM);
  asShell([hull, sole, con, scr, post], order);
  g.add(hull, sole, con, scr, post);

  // solids: the outboard (its cowl), the bow rail, the cleat, the wheel
  const steel = solid(0xb8bdc1, { rough: 0.32, metal: 0.45 });
  const cowlM = solid(0x353a3f, { rough: 0.5, metal: 0.3 });
  const dark = solid(0x24282b, { rough: 0.6, metal: 0.2 });
  const cowl = new THREE.Mesh(box(40, 52, 50, 9, 3), cowlM);
  cowl.position.set(0, deck + 52, s0.z - 30);
  const leg = new THREE.Mesh(box(12, 120, 20, 3, 2), cowlM);
  leg.position.set(0, deck - 30, s0.z - 34);
  // the bow rail (« balcon avant »): one low U round the foredeck, from abreast the console to the stem
  const posts = [];
  const RAIL = 30;
  const railPts = [];
  const along = [0.62, 0.7, 0.78, 0.85, 0.91, 0.955];
  for (const s of along) railPts.push(V(-station(s).hb * 0.93, station(s).sheer + RAIL, station(s).z));
  const tip = station(0.985);
  railPts.push(V(0, tip.sheer + RAIL, tip.z - 6));
  for (const s of [...along].reverse()) railPts.push(V(station(s).hb * 0.93, station(s).sheer + RAIL, station(s).z));
  const rail = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(railPts, false, "centripetal"), 64, 1.6, 10, false), hullM);
  for (const s of [0.62, 0.78, 0.91]) {
    const st = station(s);
    for (const side of [-1, 1]) {
      const p = new THREE.Mesh(new THREE.CylinderGeometry(1.3, 1.3, RAIL, 8), hullM);
      p.position.set(side * st.hb * 0.93, st.sheer + RAIL / 2, st.z);
      posts.push(p);
    }
  }
  const stemPost = new THREE.Mesh(new THREE.CylinderGeometry(1.3, 1.3, RAIL, 8), hullM);
  stemPost.position.set(0, tip.sheer + RAIL / 2, tip.z - 6);
  posts.push(stemPost);
  const sb = station(0.9);
  const cleat = new THREE.Mesh(box(22, 4, 5, 1.2, 1), steel);
  cleat.position.set(0, sb.sheer + 3, sb.z);
  const wheel = new THREE.Mesh(new THREE.TorusGeometry(17, 1.6, 8, 28), dark);
  wheel.rotation.x = 30 * DEG; // its shaft comes up and aft out of the console, toward the helmsman
  wheel.position.set(0, deck + 100, cz - 30);
  asShell([rail, ...posts], order + 1);
  g.add(rail, ...posts);
  for (const m of [cowl, leg, cleat, wheel]) {
    m.castShadow = false;
    g.add(m);
  }

  // the strake: one clear line round the sheer (it draws the boat's shape from far away)
  const sp = [];
  for (let i = 0; i <= ST; i++) sp.push([stations[i].hb * 1.005, stations[i].sheer - 4, stations[i].z]);
  for (let i = ST; i >= 0; i--) sp.push([-stations[i].hb * 1.005, stations[i].sheer - 4, stations[i].z]);
  sp.push(sp[0]);
  const strakeLine = fatLine(sp, { color: strake, width: 2.4, opacity: 0.85 });
  strakeLine.renderOrder = 3;
  g.add(strakeLine);

  // the anchor light: a white bulb on a short pole over the console, a soft halo bounded in pixels
  const poleM = solid(0x8d9398, { rough: 0.4, metal: 0.4 });
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.4, 70, 6), poleM);
  pole.position.set(hb0 * 0.55, deck + 44 + 35, s0.z + 16);
  const bulbM = glow(BRAND.ink, 2.2);
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(3.2, 12, 8), bulbM);
  bulb.position.set(hb0 * 0.55, deck + 44 + 72, s0.z + 16);
  const halo = haloSprite(bulb.position, { px: 11, k: 0.55, color: INK });
  g.add(pole, bulb, halo.mesh);

  const mats = { glass: [hullM], strake: strakeLine.material, bulb: bulbM, halo: halo.uniforms };
  return { group: g, mats, deckY: deck, consoleZ: cz, station, strakeLine };
}

/** A soft halo round a small light: a camera-facing disc whose size is held in pixels (min) and in cm (max). */
function haloSprite(at, { px = 10, cm = 60, k = 0.5, color = INK }) {
  const geo = new THREE.InstancedBufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3));
  geo.setIndex([0, 1, 2, 0, 2, 3]);
  geo.instanceCount = 1;
  const uniforms = { uK: { value: k }, uColor: { value: color.clone() }, uRes: { value: RES }, uPx: { value: px }, uCm: { value: cm }, uAt: { value: at.clone() } };
  const mesh = new THREE.Mesh(
    geo,
    new THREE.ShaderMaterial({
      uniforms,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      vertexShader: /* glsl */ `
        uniform vec2 uRes; uniform float uPx, uCm; uniform vec3 uAt; varying vec2 vQ;
        void main() {
          vec4 p = projectionMatrix * modelViewMatrix * vec4(uAt, 1.0);
          // its radius: uCm in the world, never under uPx pixels
          float rcm = uCm * projectionMatrix[1][1] * 0.5 * uRes.y / max(p.w, 1.0);
          float r = max(uPx, rcm);
          vQ = position.xy;
          p.xy += position.xy * (2.0 * r / uRes) * p.w;
          gl_Position = p;
        }`,
      fragmentShader: /* glsl */ `
        uniform vec3 uColor; uniform float uK; varying vec2 vQ;
        void main() {
          float r = length(vQ);
          float a = exp(-r * r * 9.0) * 0.8 + exp(-r * 3.2) * 0.2 * (1.0 - smoothstep(0.7, 1.0, r));
          gl_FragColor = vec4(uColor * a * uK, 1.0);
        }`,
    }),
  );
  mesh.frustumCulled = false;
  mesh.renderOrder = 9;
  return { mesh, uniforms };
}

/* ═══════════════════════════════════════════════════════════════ 5 · THE MACHINE (057) */

function buildMachine() {
  const g = new THREE.Group();
  g.name = "machine";
  const { w: W, h: H, d: D, drumR: R } = NEXT;
  const [dx, dy, dz] = NEXT.drum;
  // the cabinet, of glass: one shell
  const caseM = glass(BRAND.ink, { base: 0, rim: 0.4, power: 2.3, edge: 0.6, spec: 0.4, through: 0.22 });
  const cab = new THREE.Mesh(box(W, H - 2, D, 2.4, 3), caseM);
  cab.position.y = (H - 2) / 2 + 2;
  // the tub inside it (fainter), the porthole's glass bowl
  const tubM = glass(BRAND.ink, { base: 0, rim: 0.22, power: 2.6, edge: 0.3, through: 0 });
  const tub = new THREE.Mesh(cyl(R + 3.5, 42, 1.5, 48).rotateX(Math.PI / 2), tubM);
  tub.position.set(dx, dy, dz - 4);
  asShell([tub], 18);
  const bowlM = glass(BRAND.ink, { base: 0, rim: 0.3, power: 2.2, edge: 0.35, spec: 0.55, through: 0 });
  const bowl = new THREE.Mesh(new THREE.SphereGeometry(30, 40, 12, 0, Math.PI * 2, 0, 0.56).rotateX(Math.PI / 2), bowlM);
  bowl.position.set(dx, dy, D / 2 + 1.5 - 30 * Math.cos(0.56) - 2.2);
  asShell([cab, bowl], 20);
  g.add(cab, tub, bowl);

  // the door's ring (solid): THE shape of a washing machine
  const ringM = solid(0xd8d5cd, { rough: 0.42, metal: 0.05 });
  const ring = new THREE.Mesh(lathe([[16.2, 0], [20.6, 0], [21.2, 1.6], [20.4, 4.4], [17.2, 4.8], [16.2, 3.2]], 96, { bevel: 0.4 }).rotateX(Math.PI / 2), ringM);
  ring.position.set(dx, dy, D / 2 + 0.4);
  const handle = new THREE.Mesh(box(3.2, 9, 2.4, 1, 2), ringM);
  handle.position.set(dx + 21.5, dy, D / 2 + 2.6);
  // the panel: a dial, a display
  const knobM = solid(0x8f959a, { rough: 0.35, metal: 0.4 });
  const knob = new THREE.Mesh(cyl(3.4, 2.4, 0.4, 40).rotateX(Math.PI / 2), knobM);
  knob.position.set(-17, H - 6.5, D / 2 + 1.1);
  const dispM = glow(BRAND.ink, 0.5);
  const disp = new THREE.Mesh(new THREE.PlaneGeometry(12, 3.4), dispM);
  disp.position.set(6, H - 6.5, D / 2 + 0.5);
  g.add(ring, handle, knob, disp);

  // the drum (solid, turning): its wall, its back with stamped ribs and its holes, three lifters, its front lip
  const drum = new THREE.Group();
  drum.position.set(dx, dy, dz);
  const steelM = solid(0xa9aeb2, { rough: 0.3, metal: 0.45, double: true });
  const lightM = solid(0xc9ccce, { rough: 0.35, metal: 0.3 });
  const holeM = solid(0x1c1f21, { rough: 0.8, metal: 0 });
  const wall = new THREE.Mesh(new THREE.CylinderGeometry(R, R, 34, 64, 1, true).rotateX(Math.PI / 2), steelM);
  wall.position.z = -3;
  const back = new THREE.Mesh(new THREE.CircleGeometry(R, 64), steelM);
  back.position.z = -20;
  const lip = new THREE.Mesh(new THREE.TorusGeometry(R - 1.2, 1.4, 10, 72), lightM);
  lip.position.z = 14;
  const hub = new THREE.Mesh(cyl(4.2, 2, 0.5, 32).rotateX(Math.PI / 2), lightM);
  hub.position.z = -19;
  drum.add(wall, back, lip, hub);
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2 + Math.PI / 2;
    const lifter = new THREE.Mesh(box(6, 5, 31, 1.6, 2), lightM);
    lifter.position.set(Math.cos(a) * (R - 2.6), Math.sin(a) * (R - 2.6), -3.5);
    lifter.rotation.z = a - Math.PI / 2;
    const rib = new THREE.Mesh(box(1.6, R - 7, 0.8, 0.3, 1), lightM);
    rib.position.set(Math.cos(a + Math.PI / 3) * (R / 2 + 2), Math.sin(a + Math.PI / 3) * (R / 2 + 2), -19.5);
    rib.rotation.z = a + Math.PI / 3 - Math.PI / 2;
    drum.add(lifter, rib);
  }
  const holes = [];
  for (const [r, k] of [[9, 12], [14.5, 20], [19.5, 28]])
    for (let i = 0; i < k; i++) {
      const a = (i / k) * Math.PI * 2 + r;
      holes.push(new THREE.CircleGeometry(0.42, 10).translate(Math.cos(a) * r, Math.sin(a) * r, -19.85));
    }
  const holeMesh = new THREE.Mesh(mergeGeometries(holes), holeM);
  drum.add(holeMesh);
  g.add(drum);

  // the two concrete blocks (« environ vingt-cinq kilos »), solid: one over the tub, one under it, at the front
  const concrete = solid(0x8b8882, { rough: 0.96, metal: 0, env: 0.5 });
  const boltM = solid(0x9aa0a5, { rough: 0.35, metal: 0.45 });
  const blocks = [];
  for (const [y, h] of [[dy + R + 3.5 + 4.4, 8.6], [dy - R - 3.5 - 5.4, 10.2]]) {
    const b = new THREE.Mesh(box(38, h, 13, 1.4, 2), concrete);
    b.position.set(0, y, dz + 6);
    for (const bx of [-12, 12]) {
      const bolt = new THREE.Mesh(cyl(1.3, 1.2, 0.3, 16).rotateX(Math.PI / 2), boltM);
      bolt.position.set(bx, 0, 6.9);
      b.add(bolt);
    }
    blocks.push(b);
    g.add(b);
  }
  // what the tub hangs from (two springs) and what damps it (two dampers)
  const springM = solid(0x9ca2a7, { rough: 0.35, metal: 0.45 });
  for (const sx of [-1, 1]) {
    class Helix extends THREE.Curve {
      getPoint(t, o = new THREE.Vector3()) {
        const a = t * Math.PI * 2 * 9;
        return o.set(sx * 19 + Math.cos(a) * 2.1, H - 1.5 - t * 12, dz - 13 + Math.sin(a) * 2.1);
      }
    }
    g.add(new THREE.Mesh(new THREE.TubeGeometry(new Helix(), 140, 0.38, 5, false), springM));
    const body = new THREE.Mesh(cyl(1.7, 12, 0.3, 16), dark0());
    body.position.set(sx * 15, 9, dz - 9);
    const rod = new THREE.Mesh(cyl(0.6, 10, 0.1, 10), springM);
    rod.position.set(sx * 15, 19, dz - 9);
    g.add(body, rod);
  }
  const footM = dark0();
  for (const [fx, fz] of [[-26, -26], [26, -26], [-26, 26], [26, 26]]) {
    const f = new THREE.Mesh(cyl(2.2, 2, 0.3, 16), footM);
    f.position.set(fx, 1, fz);
    g.add(f);
  }
  return { group: g, drum, blocks, mats: { caseM, tubM, bowlM } };
}
const dark0 = () => solid(0x2a2e31, { rough: 0.55, metal: 0.25 });

/* ═══════════════════════════════════════════════════════════════ THE COAST */

export function buildCote() {
  const rand = rng(5656);
  const group = new THREE.Group();
  group.name = "cote";

  /* ── the hill ── */
  const ground = makeGround();
  const maquis = makeMaquis(rand);
  group.add(ground.mesh, maquis.trunk, maquis.char, maquis.crown);

  /* ── the fire ── */
  const fire = buildFire(rand);
  group.add(fire.group);
  const dress = dressCote(); // the dressing (habillage.js): the lit houses of the coast
  group.add(dress.group);

  /* ── your boat, you ── */
  const boat = makeBoat({ len: BOAT.len, beam: BOAT.beam, deck: BOAT.deck, order: 22 });
  const rock = new THREE.Group(); // what the sea rocks (the boat and you on it)
  boat.group.position.set(0, 0, 0);
  rock.add(boat.group);
  const you = makeFigure({ shell: true, hands: "real", order: 12, glassK: 1.9, through: 0.2, skin: BRAND.ink });
  you.group.position.set(0, BOAT.deck, boat.consoleZ - 55);
  you.leg("L", V(12, 8, 3));
  you.leg("R", V(-11, 8, -4));
  for (const s of ["L", "R"]) you.hold(s, V(s === "L" ? 17 : -17, 100, 25), V(0, Math.cos(30 * DEG), Math.sin(30 * DEG)), { k: 1, bar: 1.6 });
  you.lean(4, 0, 0);
  rock.add(you.group);
  const yourBoat = new THREE.Group();
  yourBoat.add(rock);
  group.add(yourBoat);

  /* ── your friend, on his boat in the axis, phone up ── */
  const palBoat = makeBoat({ len: PAL.len, beam: PAL.beam, deck: 50, strake: BRAND.signal, order: 26 });
  const palRock = new THREE.Group();
  palRock.add(palBoat.group);
  const friend = makeFigure({ shell: true, hands: "real", order: 16, glassK: 1.9, through: 0.2, skin: BRAND.ink });
  friend.group.position.set(0, 50, PAL.len * 0.2);
  friend.group.rotation.y = PAL.yaw * DEG; // he faces the plane (+z of the map) whatever his boat's heading
  friend.leg("L", V(13, 8, 2));
  friend.leg("R", V(-13, 8, -3));
  const phoneAt = V(0, 160, 33);
  for (const s of ["L", "R"]) friend.hold(s, V(s === "L" ? 4.2 : -4.2, 157, 33), V(0, 1, 0), { k: 0.9, bar: 0.9, palm: V(s === "L" ? -1 : 1, 0, 0), dir: V(0, 0, 1) });
  friend.lean(-3, 0, 0);
  const phoneBody = new THREE.Mesh(box(7.6, 15.4, 0.9, 0.8, 2), solid(0x1d2023, { rough: 0.4, metal: 0.3 }));
  phoneBody.position.copy(phoneAt);
  const screenM = glow(BRAND.ink, 0.85);
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(6.6, 14), screenM);
  screen.rotation.y = Math.PI; // it faces him
  screen.position.set(0, 0, -0.5);
  phoneBody.add(screen);
  friend.group.add(phoneBody);
  palRock.add(friend.group);
  const palG = new THREE.Group();
  palG.add(palRock);
  palG.position.set(PAL.x, 0, PAL.z);
  palG.rotation.y = -PAL.yaw * DEG; // the same convention as boatYaw: its bow toward −x (away from the axis)
  group.add(palG);

  /* ── the diver: prone, 3 m under, his tank on his back, his fins ── */
  const DIVER_YAW = 12; // head toward +z, a little +x: broadside to MAPVIEW.diver (az −60)
  const diverG = new THREE.Group();
  diverG.position.set(DIVER.x, -DIVER.depth, DIVER.z);
  diverG.rotation.y = DIVER_YAW * DEG;
  const diverBob = new THREE.Group();
  diverG.add(diverBob);
  const diver = makeFigure({ shell: true, hands: "flat", order: 14, glassK: 1.8, through: 0.22, skin: BRAND.ink });
  diver.group.rotation.x = Math.PI / 2; // lying face down, his head toward +z
  diver.group.position.set(0, 0, -95);
  diver.leg("L", V(9, 6, -3));
  diver.leg("R", V(-9, 9, 5));
  diver.reach("L", V(17, 92, 9));
  diver.reach("R", V(-17, 92, 9));
  diver.lean(-12, 0, 0); // his head up a little: he looks ahead
  const tankM = solid(0xaab0b6, { rough: 0.34, metal: 0.42 });
  const tank = new THREE.Mesh(cyl(8.6, 62, 3.2, 36), tankM);
  tank.position.set(0, 120 - 90, -20);
  const valve = new THREE.Mesh(cyl(2.4, 7, 0.4, 16), solid(0x3a3f44, { rough: 0.4, metal: 0.4 }));
  valve.position.set(0, 120 - 90 + 34, -20);
  diver.torso.add(tank, valve);
  const mask = new THREE.Mesh(box(14, 6.4, 4.4, 1.6, 2), solid(0x202427, { rough: 0.35, metal: 0.2 }));
  mask.position.set(0, diver.head.position.y + 1.4, diver.head.position.z + 9.6);
  diver.torso.add(mask);
  const finM = glass(BRAND.ink, { base: 0.01, rim: 0.55, power: 2, edge: 0.6, through: 0.1 });
  const fins = [];
  for (const sx of [1, -1]) {
    const fin = new THREE.Mesh(plate([[-5.5, 0], [5.5, 0], [11, -50], [3, -46], [0, -51], [-3, -46], [-11, -50]], 1.4, { bevel: 0.4 }), finM);
    fin.position.set(sx * 9, sx > 0 ? 8 : 11, sx > 0 ? -3.7 : 4.3);
    diver.group.add(fin);
    fins.push(fin);
  }
  asShell(fins, 15);
  diverBob.add(diver.group);
  group.add(diverG);

  /* ── the next file: the washing machine (not in the map: world.js puts it on the bench) ── */
  const machine = buildMachine();
  const teaser = machine.group;

  const A = {
    hill: anchor(group, DROP.x, hillY(DROP.x, HILL.crestZ), HILL.crestZ),
    fire: anchor(group, DROP.x, hillY(DROP.x, FRONT.z) + 1100, FRONT.z - 800),
    drop: anchor(group, DROP.x, hillY(DROP.x, DROP.z), DROP.z),
    boat: anchor(rock, 0, 130, 0),
    prow: anchor(rock, 0, boat.station(0.97).sheer + 20, BOAT.prow - 12),
    you: anchor(you.torso, 0, you.head.position.y + 16, you.head.position.z),
    pal: anchor(friend.torso, 0, friend.head.position.y + 16, friend.head.position.z),
    phone: anchor(phoneBody, 0, 9, 0),
    diver: anchor(diver.torso, 0, 40, 0),
    teaser: anchor(teaser, 0, NEXT.h, 0),
    drum: anchor(teaser, ...NEXT.drum),
    blocks: anchor(machine.blocks[0], 0, 0, 6.5),
  };

  // what fades together (no iterator in update: it runs sixteen times a frame)
  const yourGlass = boat.mats.glass[0];
  const palGlass = palBoat.mats.glass[0];
  const fu = fire.frontM.uniforms;

  return {
    group, teaser, A,
    update(P, time) {
      const hill = clamp01(P.hill ?? 0);
      const fireK = clamp01(P.fire ?? 0) * hill;
      const smokeK = clamp01(P.smoke ?? 0) * hill;
      const douse = clamp01(P.douse ?? 0);
      const kill = smooth(0.08, 0.5, douse);
      const ts = (P.run ?? 0) / MPS; // the sea's clock: the boats rock with it, they freeze with it

      /* the hill */
      const onHill = hill > 0.01;
      ground.mesh.visible = maquis.crown.visible = maquis.trunk.visible = maquis.char.visible = onHill;
      ground.uniforms.uAmount.value = hill;
      ground.uniforms.uFire.value = fireK;
      ground.uniforms.uKill.value = kill * hill;
      maquis.crownMat.uniforms.uAmount.value = hill;
      dress.update({ hill });

      /* the fire */
      fire.group.visible = onHill;
      const front = fire.group.children[0];
      front.visible = fireK > 0.004;
      fu.uTime.value = time;
      fu.uFire.value = fireK;
      fu.uKill.value = kill;
      fu.uGain.value = 1.15 * (0.55 + 0.45 * fireK);
      const s = fire.smoke.uniforms;
      fire.smoke.mesh.visible = smokeK > 0.004;
      s.uTime.value = time;
      s.uAmount.value = smokeK;
      s.uFire.value = fireK;
      s.uKill.value = kill;
      const steamK = smooth(0.15, 0.6, douse) * hill;
      fire.steam.mesh.visible = steamK > 0.004;
      fire.steam.uniforms.uTime.value = time;
      fire.steam.uniforms.uAmount.value = 0.42 * steamK;
      const burstU = douse / 0.55;
      fire.burst.mesh.visible = douse > 0.002 && burstU < 1 && onHill;
      fire.burst.uniforms.uU.value = burstU;
      fire.burst.uniforms.uTime.value = time;
      fire.burst.uniforms.uAmount.value = 0.5 * hill;
      // the splash's clock: seconds since the water hit (0.3 of the douse ≈ 0.6 s, then slower)
      const tSplash = douse <= 0.3 ? (douse / 0.3) * 0.6 : 0.6 + (douse - 0.3) * 1.2;
      fire.splash.mesh.visible = douse > 0.002 && tSplash < 0.98 && onHill;
      fire.splash.uniforms.uT.value = tSplash;
      fire.splash.uniforms.uAmount.value = hill;
      const e = fire.embers.uniforms;
      fire.embers.mesh.visible = fireK > 0.004;
      e.uTime.value = time;
      e.uKill.value = kill;
      e.uAmount.value = 0.9 * fireK;
      const ge = fire.ground.uniforms;
      fire.ground.mesh.visible = fireK > 0.004;
      ge.uTime.value = time;
      ge.uKill.value = kill;
      ge.uAmount.value = 0.75 * (0.3 + 0.7 * fireK) * hill;
      fire.light.visible = fireK > 0.004;
      fire.light.intensity = 2600 * fireK * (1 - 0.8 * kill) * (0.94 + 0.04 * Math.sin(time * 1.3) + 0.02 * Math.sin(time * 2.7));

      /* your boat, you */
      const bk = clamp01(P.boat ?? 0);
      yourBoat.visible = bk > 0.01;
      yourBoat.position.set((P.boatX ?? BOAT.x / 100) * 100, 0, BOAT.z);
      yourBoat.rotation.y = -(P.boatYaw ?? 0) * DEG;
      rock.position.y = 2.5 * Math.sin(ts * 1.9 + 0.4);
      rock.rotation.set(1.0 * DEG * Math.sin(ts * 1.9), 0, 1.4 * DEG * Math.sin(ts * 1.33 + 1.1));
      yourGlass.uniforms.uAmount.value = bk;
      boat.strakeLine.material.opacity = 0.85 * bk;
      setGlow(boat.mats.bulb, 2.2 * bk);
      boat.mats.halo.uK.value = 0.55 * bk;
      const yk = clamp01(P.you ?? 0) * bk;
      you.group.visible = yk > 0.01;
      you.body.uniforms.uAmount.value = yk;

      /* your friend */
      const pk = clamp01(P.pal ?? 0);
      palG.visible = pk > 0.01;
      palRock.position.y = 2.5 * Math.sin(ts * 1.7 + 2.0);
      palRock.rotation.set(1.1 * DEG * Math.sin(ts * 1.7 + 1.6), 0, 1.6 * DEG * Math.sin(ts * 1.21 + 0.3));
      palGlass.uniforms.uAmount.value = pk;
      palBoat.strakeLine.material.opacity = 0.85 * pk;
      setGlow(palBoat.mats.bulb, 2.2 * pk);
      palBoat.mats.halo.uK.value = 0.55 * pk;
      friend.body.uniforms.uAmount.value = pk;
      setGlow(screenM, 0.85 * pk);

      /* the diver */
      const dk = clamp01(P.diver ?? 0);
      diverG.visible = dk > 0.01;
      diverBob.position.y = 6 * Math.sin(ts * 0.9);
      diverBob.rotation.x = 2.5 * DEG * Math.sin(ts * 0.9 + 0.8);
      diver.body.uniforms.uAmount.value = dk;
      finM.uniforms.uAmount.value = dk;

      /* the machine */
      const tk = clamp01(P.teaser ?? 0);
      machine.mats.caseM.uniforms.uAmount.value = tk;
      machine.mats.tubM.uniforms.uAmount.value = tk;
      machine.mats.bowlM.uniforms.uAmount.value = tk;
      machine.drum.rotation.z = -(P.drum ?? 0) * Math.PI * 2;
    },
  };
}
