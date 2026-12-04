// DOSSIER 061 — Sirène : THE SKY AND THE SMOKE. Centimetres, y up, world coordinates (plan.js FACTORY, PLUME).
// A MAQUETTE at the subject's scale: no length shown. Nothing here takes the fog (fog: false). Journal:
// docs/journal/061-panache.md.
//
//   the sky      a dome drawn by a shader from the eye's direction. Dawn (day 0): black at the zenith, a slate band
//                low all round, the day rising low in the north-east (+z), and the fire's red low in the south-west
//                (toward FACTORY). Noon (day 1): a cold grey, no sun, still dark — the siren stays the brightest thing.
//   the factory  on the south-west horizon: black silhouettes of sheds, tanks and two stacks, a fine ink edge (X-ray
//                lines), cut out against its own fire — a white heart at their foot, a signal halo, a few tongues that
//                breathe slowly, embers that climb into the column. No name, no logo, no giant flames.
//   the plume    ≈ 600 soft puffs (the idiom of 040/feu.js smokeMesh, rewritten) on a centre line computed once:
//                a stem off the fire, a bend, then a long run toward the north-east (+z) over the town. Each puff is
//                a billboard with its own slow life: it slides along the line, turns, swells — the plume ROLLS with
//                the time, never with a clock. Its top is lit grey by the sky, its belly red near the fire and
//                blue-black further on. `plume` is how far the head has run (0 nothing · 0.5 the bent column ·
//                0.75 the head over the town, in the hook's sky · 1 out of every frame toward the north-east).
//   the murk     puffs that hang from the belly over the town and come down toward the roofs with `murk`; with it
//                the belly takes the fire's signal from underneath.
//
// Draw order of the puffs: two copies of the instance list, one sorted by z, one reversed; the vertex shader drops
// the copy that would draw near before far for the camera's heading (read from viewMatrix: no allocation, no sort).
//
//   buildPanache() → {
//     group,
//     A: { factory, column, belly, edge },   anchors (Object3D): the fire's foot, the column's top, the plume's belly
//                                           over the siren's building, its far edge (NE: follows the head)
//     update(p, time, px)      every frame, sixteen times: plain numbers, no allocation
//   }
//   p = { day, plume, fire, murk }   (each one: world.js · FIRST)
import * as THREE from "three";
import { BRAND } from "@kit/brand.js";
import { rng } from "@kit/rng.js";
import { edgesOf, mergeGeometries, anchor } from "@kit/build3d.js";
import { FACTORY, PLUME } from "./plan.js";

const SIGNAL = new THREE.Color(BRAND.signal);
const INK = new THREE.Color(BRAND.ink);
const n = (x) => Number(x).toFixed(5);
const v3 = (c) => `vec3(${n(c.r)}, ${n(c.g)}, ${n(c.b)})`;
const clamp01 = (x) => Math.min(1, Math.max(0, x));
const smooth = (a, b, x) => {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};

const NOISE_GLSL = /* glsl */ `
  float hash2(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
  float vnoise(vec2 p) {
    vec2 i = floor(p); vec2 q = fract(p); q = q * q * (3.0 - 2.0 * q);
    return mix(mix(hash2(i), hash2(i + vec2(1.0, 0.0)), q.x), mix(hash2(i + vec2(0.0, 1.0)), hash2(i + vec2(1.0, 1.0)), q.x), q.y);
  }`;

/* ───────────────────────────────────────────── the plume's centre line (computed once) */
const [FX, , FZ] = FACTORY.at;
const WIND = new THREE.Vector3(...PLUME.wind).setY(0).normalize(); // toward the NE, over the town
const SIDE = new THREE.Vector3(WIND.z, 0, -WIND.x); //                  across the plume, horizontal
const RUN_TOP = PLUME.top * 0.87; //                                   where the column levels off
const LINE = (() => {
  const pts = [];
  const at = (h, y) => new THREE.Vector3(FX + WIND.x * h, y, FZ + WIND.z * h);
  // the stem: straight up off the fire, leaning a little with the wind
  for (let i = 0; i <= 10; i++) pts.push(at(0.15 * 5000 * (i / 10), 5000 * (i / 10)));
  // the bend: a quadratic from the stem's top to where the plume runs flat
  const p0 = at(750, 5000), p1 = at(2600, RUN_TOP + 600), p2 = at(15000, RUN_TOP);
  for (let i = 1; i <= 24; i++) {
    const t = i / 24, u = 1 - t;
    pts.push(new THREE.Vector3().addScaledVector(p0, u * u).addScaledVector(p1, 2 * u * t).addScaledVector(p2, t * t));
  }
  // the run: it sinks slowly (its belly at PLUME.belly over the siren's building), then keeps going out of every frame
  const townH = -FZ / WIND.z; // horizontal distance from the fire to the town (z 0)
  const belly = PLUME.belly + 3500; // the centre, 35 m over the belly (the discs' soft edge lands on it)
  for (let h = 15000 + 4000; h <= townH * 1.6; h += 4000) {
    const k = smooth(15000, townH, h);
    pts.push(at(h, RUN_TOP + (belly - RUN_TOP) * k - 1200 * smooth(townH, townH * 1.6, h)));
  }
  const len = [0];
  for (let i = 1; i < pts.length; i++) len.push(len[i - 1] + pts[i].distanceTo(pts[i - 1]));
  return { pts, len, total: len[len.length - 1], stem: len[35 - 1] /* end of the bend */, townH };
})();
/** Index of the sample at length l (linear scan from a hint: no allocation). */
function lineAt(l, out) {
  const { pts, len } = LINE;
  let i = 1;
  while (i < len.length - 1 && len[i] < l) i++;
  const k = clamp01((l - len[i - 1]) / Math.max(1, len[i] - len[i - 1]));
  return out.copy(pts[i - 1]).lerp(pts[i], k);
}
/** The length along the line where it crosses z (for the plume → head mapping). */
function lengthAtZ(z) {
  const { pts, len } = LINE;
  for (let i = 1; i < pts.length; i++) if (pts[i].z >= z) return len[i - 1] + (len[i] - len[i - 1]) * clamp01((z - pts[i - 1].z) / Math.max(1, pts[i].z - pts[i - 1].z));
  return LINE.total;
}
const L_HOOK = lengthAtZ(6000); //   plume 0.75: the head just past the siren's roof — the plume bars the hook's sky
const L_END = LINE.total; //         plume 1: the line's end, far out of every frame

// sizes along the line: a puff's radius, the plume's half-width (across) and half-thickness (up). The puffs are
// discs: they must stay small against the plume's thickness, or the belly hangs far under PLUME.belly and the plume
// becomes a ceiling as wide as the sky (first planche: it covered the whole hook)
const S0 = LINE.stem, S1 = LINE.stem + 230000;
const radiusAt = (l) => (l < S0 ? 1300 + 1700 * (l / S0) : 3000 + 800 * smooth(S0, S1, l) + 2200 * smooth(S1, L_END, l));
const halfWideAt = (l) => (l < S0 ? 900 + 1700 * (l / S0) : 2600 + 8400 * smooth(S0, S1, l) + 5000 * smooth(S1, L_END, l));
const halfThickAt = (l) => (l < S0 ? 900 + 900 * (l / S0) : 2200 + 1300 * smooth(S0, S1, l) + 1500 * smooth(S1, L_END, l));

/* ───────────────────────────────────────────── the puffs */
function makePuffs() {
  const rand = rng(61061);
  const list = []; // [cx, cy, cz, R, seed, l, lift, tx, ty, tz, drop, kind]
  const c = new THREE.Vector3(), t = new THREE.Vector3(), nrm = new THREE.Vector3(), q = new THREE.Vector3();
  const frame = (l) => {
    lineAt(l, c);
    lineAt(Math.min(L_END, l + 400), q);
    t.copy(q).sub(lineAt(Math.max(0, l - 400), nrm)).normalize();
    nrm.crossVectors(t, SIDE).normalize(); // up when the line runs flat, along the wind on the stem
  };
  // the body: stations along the line, a few puffs across each
  for (let l = 300; l < L_END; ) {
    const R = radiusAt(l), hw = halfWideAt(l), ht = halfThickAt(l);
    frame(l);
    const count = Math.max(1, Math.min(10, Math.round(1 + (1.6 * hw) / R + (0.5 * ht) / R)));
    const ew = Math.max(0, hw - 0.6 * R), et = Math.max(0, ht - 0.75 * R); // the centres' ellipse: the discs reach the edge
    for (let i = 0; i < count; i++) {
      // spread evenly over the cross-section (the border made by the discs' own turbulent edges)
      const a = rand() * Math.PI * 2, r = Math.sqrt(rand());
      const sx = Math.cos(a) * r * ew, ny = Math.sin(a) * r * et;
      const dl = (rand() - 0.5) * R * 0.5;
      const p = q.copy(c).addScaledVector(SIDE, sx).addScaledVector(nrm, ny).addScaledVector(t, dl);
      list.push([p.x, p.y, p.z, R * (0.75 + 0.5 * rand()), rand(), l + dl, Math.sin(a) * r, t.x, t.y, t.z, 0, 0]);
    }
    l += R * 0.42;
  }
  // the murk: what hangs from the belly over the town and comes down toward the roofs
  const l0 = lengthAtZ(-26000), l1 = lengthAtZ(40000);
  for (let i = 0; i < 80; i++) {
    const l = l0 + (l1 - l0) * rand();
    frame(l);
    const hw = halfWideAt(l), R = 3000 + 2400 * rand();
    const p = q.copy(c).addScaledVector(SIDE, (rand() * 2 - 1) * hw * 0.9).addScaledVector(nrm, -halfThickAt(l) * 0.6);
    const target = 2600 + 3400 * rand(); // the roofs are at 1500–1800: it comes down to just over them
    list.push([p.x, p.y, p.z, R, rand(), l, -1, t.x, t.y, t.z, Math.max(0, p.y - target), 1]);
  }
  return list;
}

const puffVertex = /* glsl */ `
  uniform float uTime, uHead, uFade, uMurk, uOrder;
  attribute vec4 aC;   // centre xyz, radius
  attribute vec4 aP;   // seed, length along the line, lift (−1 belly · 1 top), kind (0 body · 1 murk)
  attribute vec4 aT;   // tangent xyz, drop
  varying vec2 vQ; varying vec4 vS;
  void main() {
    // the copy that would draw near before far for this camera is dropped (forward z = −viewMatrix[2][2])
    float fz = -viewMatrix[2][2];
    if (fz * uOrder > 0.0) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
    float sd = aP.x;
    float life = fract(sd * 7.31 + uTime * (0.018 + 0.016 * fract(sd * 13.7)));
    float R = aC.w;
    float l = aP.y + (life - 0.5) * R * 0.9;
    vec3 c = aC.xyz + aT.xyz * (life - 0.5) * R * 0.9;
    // the murk comes down (each puff its own way and pace)
    float drop = aT.w * uMurk * (0.8 + 0.2 * sin(uTime * 0.11 + sd * 40.0));
    c.y -= drop;
    // rise of the stem: the young puffs climb a little
    float amount = sin(3.14159 * life);
    amount = sqrt(clamp(amount, 0.0, 1.0));
    amount *= 1.0 - smoothstep(uHead - uFade, uHead, l); // the head: how far the plume has run
    amount *= mix(1.0, uMurk, aP.w);
    float a = sd * 6.2832 + uTime * 0.05 * (fract(sd * 5.1) - 0.5);
    vec2 q = mat2(cos(a), sin(a), -sin(a), cos(a)) * position.xy;
    vec4 mv = modelViewMatrix * vec4(c, 1.0);
    mv.xy += q * R * (0.85 + 0.3 * life);
    gl_Position = projectionMatrix * mv;
    vQ = position.xy;
    // x: how much · y: the length along the line · z: seed · w: lift
    vS = vec4(amount, l, sd, aP.z);
    if (amount < 0.002) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
  }`;

const puffFragment = /* glsl */ `
  ${NOISE_GLSL}
  uniform float uTime, uFire, uDay, uMurk, uAmount;
  varying vec2 vQ; varying vec4 vS;
  void main() {
    float r = length(vQ);
    vec2 w = vQ * 1.7 + vec2(vS.z * 31.0, uTime * 0.03);
    float nn = 0.55 * vnoise(w) + 0.3 * vnoise(w * 2.3 + 7.1) + 0.15 * vnoise(w * 5.1 - 3.3);
    // a billowed border, crisp enough to read as a volume (a soft disc reads as cotton out of focus)
    float en = r + 0.5 * (nn - 0.5) + 0.14 * (vnoise(w * 7.3 + 1.7) - 0.5);
    float a = (1.0 - smoothstep(0.5, 0.86, en)) * vS.x * uAmount;
    if (a < 0.004) discard;
    a = min(a * 1.05, 0.94);
    float up = clamp(0.5 + 0.55 * vQ.y + 0.3 * vS.w, 0.0, 1.0);     // the top of a puff, of the plume
    float under = clamp(0.2 - 0.8 * vQ.y - 0.4 * vS.w, 0.0, 1.0);   // its belly
    float rim = smoothstep(0.35, 0.8, en);                             // the turbulent border catches the light
    // the fire lights the plume from under near the factory; further on it goes blue-black; the murk brings it back
    float near = exp(-vS.y / 22000.0);
    float lit = uFire * (1.0 - uDay) * (near + 0.08) + uMurk * 0.35 * (1.0 - near);
    vec3 smoke = mix(vec3(0.008, 0.009, 0.012), vec3(0.05, 0.052, 0.058), uDay);
    vec3 col = smoke * (0.5 + 1.0 * nn);
    // the sky's light on the top and on the border: grey, so the volume reads from above and against the black zenith
    col += ${v3(INK)} * (0.08 + 0.05 * uDay) * (up * up * (0.5 + 0.7 * nn) + 0.6 * rim * up);
    // the belly seen from the street: the dawn's light bounced under it, just enough for the billows to read
    col += ${v3(INK)} * 0.035 * under * nn * nn * (1.0 - near);
    // far from the fire, the belly still takes a little of the red sky (a dull brown-red, never a veil)
    col += ${v3(SIGNAL)} * uFire * (1.0 - uDay) * under * (0.4 + 0.6 * nn) * 0.11 * exp(-vS.y / 130000.0);
    // the fire's light on the belly: signal, dull (puffs pile up: never a pink veil)
    col += ${v3(SIGNAL)} * lit * (under * (0.4 + 0.6 * nn) + 0.5 * rim * under) * (0.03 + 0.12 * near);
    // the murk: the smoke come down over the street, its underside signal (the threat over your head), dull
    col += ${v3(SIGNAL)} * uMurk * (1.0 - uDay) * (0.016 + 0.075 * under + 0.03 * rim) * (0.5 + 0.7 * nn);
    gl_FragColor = vec4(col, a);
  }`;

function buildPlume() {
  const list = makePuffs();
  const uniforms = {
    uTime: { value: 0 }, uHead: { value: L_HOOK }, uFade: { value: 6000 }, uMurk: { value: 0 },
    uFire: { value: 1 }, uDay: { value: 0 }, uAmount: { value: 1 },
  };
  const meshes = [1, -1].map((order) => {
    const sorted = list.slice().sort((a, b) => order * (a[2] - b[2])); // order 1: −z first (far, for a camera looking −z)
    const geo = new THREE.InstancedBufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3));
    geo.setIndex([0, 1, 2, 0, 2, 3]);
    const C = new Float32Array(sorted.length * 4), P = new Float32Array(sorted.length * 4), T = new Float32Array(sorted.length * 4);
    sorted.forEach((s, i) => {
      C.set([s[0], s[1], s[2], s[3]], i * 4);
      P.set([s[4], s[5], s[6], s[11]], i * 4);
      T.set([s[7], s[8], s[9], s[10]], i * 4);
    });
    geo.setAttribute("aC", new THREE.InstancedBufferAttribute(C, 4));
    geo.setAttribute("aP", new THREE.InstancedBufferAttribute(P, 4));
    geo.setAttribute("aT", new THREE.InstancedBufferAttribute(T, 4));
    geo.instanceCount = sorted.length;
    const mat = new THREE.ShaderMaterial({
      uniforms: { ...uniforms, uOrder: { value: order } },
      vertexShader: puffVertex,
      fragmentShader: puffFragment,
      transparent: true,
      depthWrite: false,
      fog: false,
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.frustumCulled = false;
    mesh.renderOrder = 6;
    return mesh;
  });
  return { meshes, uniforms, count: list.length };
}

/* ───────────────────────────────────────────── the sky */
function buildSky() {
  const toFire = new THREE.Vector2(FX, FZ).normalize();
  const uniforms = { uDay: { value: 0 }, uFire: { value: 1 } };
  const mat = new THREE.ShaderMaterial({
    uniforms,
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    vertexShader: /* glsl */ `
      varying vec3 vW;
      void main() {
        vec4 w = modelMatrix * vec4(position, 1.0);
        vW = w.xyz;
        gl_Position = projectionMatrix * viewMatrix * w;
      }`,
    fragmentShader: /* glsl */ `
      uniform float uDay, uFire; varying vec3 vW;
      void main() {
        vec3 d = normalize(vW - cameraPosition);
        float e = d.y;
        vec2 h = normalize(d.xz + vec2(1e-5));
        float up = clamp(e, 0.0, 1.0);
        // dawn: dark overhead, a warm slate that brightens to the horizon all round (the plume reads dark on it),
        // the day rising low in the north-east
        vec3 dawn = mix(vec3(0.075, 0.072, 0.070), vec3(0.010, 0.011, 0.014), smoothstep(0.0, 0.8, pow(up, 0.6)));
        dawn += ${v3(INK)} * 0.22 * exp(-up / 0.14);
        float ne = clamp(dot(h, vec2(0.0, 1.0)), 0.0, 1.0);
        dawn += ${v3(INK)} * 0.28 * ne * ne * exp(-up / 0.11);
        // the fire's light in the south-west: a hot spot on the horizon, a stain that climbs the sky behind the plume
        float sw = clamp(dot(h, vec2(${n(toFire.x)}, ${n(toFire.y)})), 0.0, 1.0);
        float burn = 0.55 * pow(sw, 60.0) * exp(-up / 0.03) + 0.5 * pow(sw, 4.0) * exp(-up / 0.22) + 0.16 * sw * sw * exp(-up / 0.45);
        dawn += ${v3(SIGNAL)} * burn * uFire;
        // noon: a cold grey, no sun, still dark
        vec3 noon = mix(vec3(0.15, 0.158, 0.175), vec3(0.045, 0.05, 0.06), smoothstep(0.0, 0.7, up));
        vec3 col = mix(dawn, noon, uDay);
        // under the horizon (the town covers it; a dark ground for whatever it leaves)
        col = mix(col, vec3(0.012, 0.012, 0.013), smoothstep(0.0, -0.06, e));
        gl_FragColor = vec4(col, 1.0);
      }`,
  });
  const dome = new THREE.Mesh(new THREE.SphereGeometry(420000, 64, 32), mat);
  dome.renderOrder = -100;
  dome.frustumCulled = false;
  return { dome, uniforms };
}

/* ───────────────────────────────────────────── the factory and its fire */
function buildFactory() {
  const rand = rng(2019);
  const group = new THREE.Group();
  group.position.set(FX, 0, FZ);
  const W = FACTORY.w;
  const parts = [];
  // the sheds: low, long, in two rows across the wind
  for (let i = 0; i < 7; i++) {
    const w = 3200 + 3400 * rand(), h = 900 + 1100 * rand(), d = 2600 + 2600 * rand();
    const g = new THREE.BoxGeometry(w, h, d);
    g.translate(-W / 2 + W * (i + 0.5) / 7 + (rand() - 0.5) * 1500, h / 2, (i % 2 ? -1 : 1) * (2500 + 2000 * rand()));
    parts.push(g);
  }
  // the tanks: squat cylinders in a cluster, the fire among them
  for (let i = 0; i < 9; i++) {
    const r = 600 + 700 * rand(), h = 1100 + 900 * rand();
    const g = new THREE.CylinderGeometry(r, r, h, 20);
    g.translate((rand() - 0.5) * W * 0.55, h / 2, -1500 + (rand() - 0.5) * 5000);
    parts.push(g);
  }
  // two stacks
  for (const x of [-W * 0.32, W * 0.18]) {
    const g = new THREE.CylinderGeometry(160, 220, 4200, 10);
    g.translate(x, 2100, -3500);
    parts.push(g);
  }
  const geo = mergeGeometries(parts.map((g) => g.toNonIndexed()));
  const fill = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: 0x030303, fog: false }));
  fill.renderOrder = 1;
  const edges = edgesOf(geo, { width: 2, opacity: 0.4, color: BRAND.ink });
  group.add(fill, edges);
  return { group, edges };
}

/** The fire's lights: billboards, additive. kind 0 the halo · 1 the white heart · 2 a tongue · 3 an ember. */
function buildFire() {
  const rand = rng(926);
  const list = [];
  list.push([0, 1200, 0, 0, 9000, 7000, 0.3, 0.75]); //      the halo
  list.push([0, 700, 0, 1, 2600, 1700, 0.6, 2.6]); //        the white heart (≤ 3)
  for (let i = 0; i < 6; i++) list.push([(rand() - 0.5) * 7000, 1300, (rand() - 0.5) * 3000, 2, 260 + 200 * rand(), 700 + 600 * rand(), rand(), 1.3]);
  for (let i = 0; i < 46; i++) list.push([(rand() - 0.5) * 6000, 0, (rand() - 0.5) * 3000, 3, 90 + 60 * rand(), 90 + 60 * rand(), rand(), 1.4]);
  const geo = new THREE.InstancedBufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3));
  geo.setIndex([0, 1, 2, 0, 2, 3]);
  const A = new Float32Array(list.length * 4), B = new Float32Array(list.length * 4);
  list.forEach((s, i) => {
    A.set(s.slice(0, 4), i * 4);
    B.set(s.slice(4, 8), i * 4);
  });
  geo.setAttribute("aA", new THREE.InstancedBufferAttribute(A, 4));
  geo.setAttribute("aB", new THREE.InstancedBufferAttribute(B, 4));
  geo.instanceCount = list.length;
  const uniforms = { uTime: { value: 0 }, uFire: { value: 1 } };
  const mat = new THREE.ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    fog: false,
    vertexShader: /* glsl */ `
      uniform float uTime, uFire;
      attribute vec4 aA; attribute vec4 aB;
      varying vec2 vQ; varying float vK; varying float vG;
      void main() {
        float kind = aA.w, sd = aB.z;
        vec3 c = aA.xyz;
        vec2 size = aB.xy;
        float g = aB.w * uFire;
        if (kind > 1.5 && kind < 2.5) {
          // a tongue: breathes slowly (never a flicker), its foot on the ground
          float br = 0.75 + 0.25 * sin(uTime * (0.9 + 0.6 * sd) + sd * 20.0);
          size.y *= br; c.y = size.y * 0.8; g *= 0.7 + 0.3 * br;
        } else if (kind > 2.5) {
          // an ember: climbs into the column with the wind, dies on the way
          float life = fract(sd * 5.3 + uTime * (0.05 + 0.04 * fract(sd * 9.1)));
          c.y = 600.0 + life * 9000.0;
          c += vec3(${n(WIND.x)}, 0.0, ${n(WIND.z)}) * life * life * 5000.0;
          g *= (1.0 - life) * smoothstep(0.0, 0.08, life);
        } else {
          g *= 0.93 + 0.07 * sin(uTime * 0.8 + kind * 2.0);
        }
        vec4 mv = modelViewMatrix * vec4(c, 1.0);
        mv.xy += position.xy * size;
        gl_Position = projectionMatrix * mv;
        vQ = position.xy; vK = kind; vG = g;
        if (g < 0.003) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
      }`,
    fragmentShader: /* glsl */ `
      varying vec2 vQ; varying float vK; varying float vG;
      void main() {
        float r = length(vQ);
        float edge = 1.0 - smoothstep(0.75, 1.0, r);
        vec3 col;
        if (vK < 0.5) {
          float a = exp(-r * r * 6.0) * 0.8 + exp(-r * 3.2) * 0.2;
          col = ${v3(SIGNAL)} * a;
        } else if (vK < 1.5) {
          float a = exp(-r * r * 9.0);
          col = mix(${v3(SIGNAL)}, ${v3(INK)}, smoothstep(0.55, 0.95, a)) * a;
        } else if (vK < 2.5) {
          float wide = 1.0 - 0.75 * clamp(vQ.y * 0.5 + 0.5, 0.0, 1.0);
          float a = exp(-pow(vQ.x / max(wide, 0.05), 2.0) * 3.0) * smoothstep(1.0, 0.2, vQ.y) * smoothstep(-1.0, -0.6, vQ.y);
          col = ${v3(SIGNAL)} * a;
        } else {
          col = ${v3(SIGNAL)} * exp(-r * r * 5.0);
        }
        gl_FragColor = vec4(col * vG * edge, 1.0);
      }`,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.set(FX, 0, FZ);
  mesh.frustumCulled = false;
  mesh.renderOrder = 7;
  return { mesh, uniforms };
}

export function buildPanache() {
  const group = new THREE.Group();
  const sky = buildSky();
  const factory = buildFactory();
  const fire = buildFire();
  const plume = buildPlume();
  group.add(sky.dome, factory.group, fire.mesh, ...plume.meshes);

  const top = lineAt(LINE.stem, new THREE.Vector3());
  const A = {
    factory: anchor(group, FX, 0, FZ),
    column: anchor(group, top.x, top.y, top.z),
    belly: anchor(group, 0, PLUME.belly, 0),
    edge: anchor(group, 0, PLUME.belly, 60000),
  };

  return {
    group, A, puffs: plume.count,
    update(p, time) {
      const day = clamp01(p.day ?? 0), fireK = clamp01(p.fire ?? 0), murk = clamp01(p.murk ?? 0), pl = clamp01(p.plume ?? 0);
      sky.uniforms.uDay.value = day;
      sky.uniforms.uFire.value = fireK * (1 - day);
      // the factory: there at dawn (its fire), gone in the clear noon (the test day has no fire)
      factory.group.visible = day < 0.5 && (fireK > 0.01 || pl > 0.01);
      factory.edges.material.opacity = 0.22 + 0.25 * fireK;
      fire.mesh.visible = fireK > 0.01 && day < 0.5;
      fire.uniforms.uTime.value = time;
      fire.uniforms.uFire.value = fireK;
      // the plume's head: 0 → 0.5 the column, 0.5 → 0.75 run to the hook's sky, 0.75 → 1 out of every frame
      const head = pl <= 0.5 ? LINE.stem * (pl / 0.5) : pl <= 0.75 ? LINE.stem + (L_HOOK - LINE.stem) * ((pl - 0.5) / 0.25) : L_HOOK + (L_END + 30000 - L_HOOK) * ((pl - 0.75) / 0.25);
      const U = plume.uniforms;
      U.uTime.value = time;
      U.uHead.value = head;
      U.uFade.value = Math.max(1500, head * 0.07);
      U.uMurk.value = murk;
      U.uFire.value = fireK;
      U.uDay.value = day;
      U.uAmount.value = pl > 0.001 ? 1 : 0;
      plume.meshes[0].visible = plume.meshes[1].visible = pl > 0.001;
      lineAt(Math.min(head, L_END), A.edge.position);
    },
  };
}
