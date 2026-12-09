// DOSSIER 069 — THE WATER LINE. Everything the water runs through, from the slab to the machine's clapet, all of it
// SOLID and lit by the low sun: the copper 12/14 in the wall's cavity (riser, THE raccord C1 — a soldered elbow, its two
// solder rings —, the run, C2, the wall plate), five zinc-plated screw collars on threaded rods, the brass shut-off tap and
// its quarter-turn lever, the grey flexible hose and its two nuts, the machine's electrovalve (plastic body, coil, plunger,
// membrane on its seat). And what happens in it: the pressure FRONT (a band of signal IN the water — the copper lights up
// from inside), the tube that JUMPS in its collars (the bang is the tube, never the water), the leak at C1, the
// principle's section (the hose and the valve cut open lengthwise, the water's streaks, the manometer), the round trip
// of the wave, the neighbour's twin line.
//
//   buildTuyau() → { group, A, update(P, time, px) }
//   group   plan.js coordinates; world.js adds it to the scene (hidden on the bench)
//   A       c1 (the hero raccord), c2, collar (the collar nearest C1 on the run), tap, flex (mid-hose), valve (the clapet),
//           gauge, leak (the drop at C1's joint), twin (the neighbour's C1), run (middle of the run)
//   P       flow front surge jolt leak valve cut gauge bar trace twin fitted xray see room mood   (world.js FIRST)
//
// HOW IT WORKS. One material family for everything the water runs through (copper, brass, rubber, chrome, the water of
// the section): the kit's `solid()` with two attributes per vertex — `aS`, the vertex's abscissa along PATH (cm from the
// clapet), and `aW`, how much of the jolt it takes. The front is an emission in that material (a band FRONT.len long, its
// head sharp at `front`, its tail fading toward the valve); the jump is `transformed += aW · uJolt`. Nothing is allocated
// in update; the jump has no memory (the film renders in parallel chunks): its damping is the one the acts give `jolt`.
import * as THREE from "three";
import { solid, glass, asShell, lathe, cyl, box, plate, edgesOf, fatLine, placed, mergeGeometries, anchor } from "@kit/build3d.js";
import { BRAND } from "@kit/brand.js";
import { TUBE, ROUTE, COLLARS, TAP, FLEX, VALVE, GAUGE, PATH, FRONT, NEIGHBOUR } from "./plan.js";

const TAU = Math.PI * 2;
const DEG = Math.PI / 180;
const clamp01 = (x) => Math.min(1, Math.max(0, x));
const smooth = (a, b, x) => {
  const u = clamp01((x - a) / (b - a));
  return u * u * (3 - 2 * u);
};
const SIG = new THREE.Color(BRAND.signal);
const INK = new THREE.Color(BRAND.ink);
const v3 = (x, y, z) => new THREE.Vector3(x, y, z);

/* ─────────────────────────────────────────────────────────── the line's material
   A solid that knows where it is along the water's path. Every geometry drawn with it carries `aS` and `aW`. */
const STREAKS = /* glsl */ `
    float sdLy = (vSdL.y + 0.6) / 0.4;
    float sdIn = 1.0 - smoothstep(0.10, 0.2, abs(fract(sdLy) - 0.5));
    float sdOff = fract(sin(floor(sdLy) * 12.9898 + 4.1) * 43758.5453);
    float sdF = fract((vSdS + uPhase) / 2.4 + sdOff);
    float sdDash = smoothstep(0.0, 0.05, sdF) * (1.0 - smoothstep(0.42, 0.5, sdF)) * sdIn * uStreak;
    totalEmissiveRadiance += mix(uInk * 0.5, uSigC * 1.8, clamp(sdBand * 1.4, 0.0, 1.0)) * sdDash;`;

function lineUniforms() {
  return {
    uJolt: { value: new THREE.Vector3() }, uFront: { value: -1000 }, uLen: { value: FRONT.len }, uSig: { value: new THREE.Color(0, 0, 0) },
    uPhase: { value: 0 }, uStreak: { value: 1 }, uInk: { value: INK.clone() }, uSigC: { value: SIG.clone() },
    uClip: { value: 0 }, // 1: the tail is cut ≈ 2 cm under the head (the front held in the anti-bélier's tee, update())
  };
}
function lineMaterial(mat, U, kind = "pipe") {
  mat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, U);
    sh.vertexShader = sh.vertexShader
      .replace("#include <common>", "#include <common>\nattribute float aS; attribute float aW; uniform vec3 uJolt; varying float vSdS; varying vec3 vSdL;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\n  vSdS = aS; vSdL = position;\n  transformed += aW * uJolt;");
    sh.fragmentShader = sh.fragmentShader
      .replace("#include <common>", "#include <common>\nuniform vec3 uSig, uInk, uSigC; uniform float uFront, uLen, uPhase, uStreak, uClip; varying float vSdS; varying vec3 vSdL;")
      .replace(
        "#include <emissivemap_fragment>",
        `#include <emissivemap_fragment>
  {
    // the front: its head sharp at uFront, its tail fading over uLen toward the valve (lower s)
    float sdX = uFront - vSdS;
    float sdBand = smoothstep(-0.5, 0.15, sdX) * pow(clamp(1.0 - sdX / max(uLen, 0.1), 0.0, 1.0), 1.5);
    sdBand = min(1.0, sdBand + 0.45 * exp(-sdX * sdX / 1.2) * step(-0.5, sdX));
    sdBand *= 1.0 - uClip * smoothstep(1.0, 2.5, sdX); // the hose nut is tagged PATH.flex + 2: 3 cm under a head held at the tee
    ${kind === "water" ? STREAKS : ""}
    totalEmissiveRadiance += uSig * sdBand;
  }`,
      );
  };
  mat.customProgramCacheKey = () => `sd069-line-${kind}`;
  return mat;
}
/** Give a geometry its path attributes: `s` and `w` are numbers or functions of the vertex (x, y, z, i). */
function tag(geo, s, w = 0) {
  const p = geo.attributes.position;
  const n = p.count;
  const aS = new Float32Array(n);
  const aW = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    aS[i] = typeof s === "function" ? s(x, y, z, i) : s;
    aW[i] = typeof w === "function" ? w(x, y, z, i) : w;
  }
  geo.setAttribute("aS", new THREE.BufferAttribute(aS, 1));
  geo.setAttribute("aW", new THREE.BufferAttribute(aW, 1));
  return geo;
}
function mesh(geo, mat, { edges = false, shadow = true, edgeColor = 0x1d2226, edgeOpacity = 0.55, width = 1.8 } = {}) {
  const m = new THREE.Mesh(geo, mat);
  m.castShadow = shadow;
  m.receiveShadow = true;
  if (edges) m.add(edgesOf(geo, { color: edgeColor, width, opacity: edgeOpacity }));
  return m;
}
const alongZ = (geo) => placed(geo, { rotX: Math.PI / 2 }); // a lathe's axis (y) turned to +z
const CYL_ROT = { x: { rotZ: Math.PI / 2 }, y: {}, z: { rotX: Math.PI / 2 } }; // a cylinder (axis y) along an axis
const RING_ROT = { x: { rotY: Math.PI / 2 }, y: { rotX: Math.PI / 2 }, z: {} }; // a torus (axis z) around an axis

/* ─────────────────────────────────────────────────────────── shapes for the cut */
// the +x half (side 1) or the −x half (side −1) of a ring / a disc, in the xy plane
function halfRing(R, r, side = 1) {
  const a0 = side > 0 ? -Math.PI / 2 : Math.PI / 2;
  const s = new THREE.Shape();
  s.absarc(0, 0, R, a0, a0 + Math.PI, false);
  s.absarc(0, 0, r, a0 + Math.PI, a0, true);
  return s;
}
function halfDisc(R, side = 1) {
  const a0 = side > 0 ? -Math.PI / 2 : Math.PI / 2;
  const s = new THREE.Shape();
  s.moveTo(0, -R * side);
  s.absarc(0, 0, R, a0, a0 + Math.PI, false);
  s.lineTo(0, -R * side);
  return s;
}
/** Merge pieces made by different helpers (indexed or not): all to non-indexed, the outlines kept. */
const ni = (g) => {
  if (!g.index) return g;
  const n = g.toNonIndexed();
  n.userData = g.userData;
  return n;
};
const M = (list) => mergeGeometries(list.map(ni));

/* ─────────────────────────────────────────────────────────── a light that has a place (the idiom of 064/helico.js)
   A quad facing the eye, its size in the world but clamped in pixels; a gaussian heart, a short tail. Additive. */
const QUAD = new THREE.PlaneGeometry(2, 2);
function glowSprite({ color, k = 2, world = 3, min = 3, max = 140, core = 0.22, tail = 0.45, order = 6, depthTest = true }) {
  const mat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    depthTest,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uColor: { value: new THREE.Color(color) }, uK: { value: k }, uAmount: { value: 0 }, uWorld: { value: world },
      uMin: { value: min }, uMax: { value: max }, uFocal: { value: 1000 }, uCore: { value: core }, uTail: { value: tail },
    },
    vertexShader: /* glsl */ `
      uniform float uWorld, uMin, uMax, uFocal;
      varying vec2 vQ;
      void main() {
        vec4 c = modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0);
        float dist = max(1.0, -c.z);
        float focal = max(uFocal, 1.0);
        float rpx = clamp(uWorld * focal / dist, uMin, uMax);
        vQ = position.xy;
        c.xy += vQ * rpx * dist / focal;
        gl_Position = projectionMatrix * c;
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor; uniform float uK, uAmount, uCore, uTail;
      varying vec2 vQ;
      void main() {
        float r = length(vQ);
        float rr = r / max(uCore, 1e-3);
        float light = (exp(-rr * rr) + exp(-r * 3.4) * (1.0 - smoothstep(0.5, 1.0, r)) * uTail) * uK * uAmount;
        if (light < 0.002) discard;
        gl_FragColor = vec4(uColor * light, 1.0);
      }`,
  });
  const m = new THREE.Mesh(QUAD, mat);
  m.frustumCulled = false;
  m.renderOrder = order;
  m.visible = false;
  return m;
}
function lightSprite(m, amount, px) {
  m.visible = amount > 0.002;
  m.material.uniforms.uAmount.value = amount;
  m.material.uniforms.uFocal.value = px;
}

/* ─────────────────────────────────────────────────────────── THE KNOCK, seen (retouche 08/12, « 10 premières secondes »)
   Where the tube slams its collar: a ring of signal facing the eye that spreads from the contact and fades (its radius in
   the world, clamped in pixels), a white flash at its heart for the first frames; and a spray of plaster dust shaken off
   around it, in the cavity's plane, slowed by the air and falling. Both are a pure function of their age (`shock`): the
   film renders in parallel chunks. It is the TUBE hitting its support — nothing comes out of the water. */
function ringSprite() {
  const mat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    depthTest: false,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uColor: { value: new THREE.Color(BRAND.signal) }, uHot: { value: new THREE.Color(BRAND.ink) }, uAmount: { value: 0 },
      uR: { value: 1 }, uFocal: { value: 1000 }, uMax: { value: 300 }, uW: { value: 0.09 }, uCore: { value: 0 },
    },
    vertexShader: /* glsl */ `
      uniform float uR, uFocal, uMax;
      varying vec2 vQ;
      void main() {
        vec4 c = modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0);
        float dist = max(1.0, -c.z);
        float focal = max(uFocal, 1.0);
        float rpx = min(uR * focal / dist, uMax);
        vQ = position.xy;
        c.xy += vQ * 1.3 * rpx * dist / focal;
        gl_Position = projectionMatrix * c;
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor, uHot; uniform float uAmount, uW, uCore;
      varying vec2 vQ;
      void main() {
        float r = length(vQ) * 1.3;
        float d = (r - 1.0) / uW;
        float ring = exp(-d * d) + 0.35 * exp(-d * d * 0.12) * step(r, 1.0);
        float core = uCore * exp(-r * r * 9.0);
        vec3 col = uColor * ring * uAmount * 1.6 + uHot * core * 2.2;
        if (max(col.r, max(col.g, col.b)) < 0.003) discard;
        gl_FragColor = vec4(col, 1.0);
      }`,
  });
  const m = new THREE.Mesh(QUAD, mat);
  m.frustumCulled = false;
  m.renderOrder = 9;
  m.visible = false;
  return m;
}
function dustBurst(n, seed) {
  let q = seed;
  const rnd = () => (q = (q * 16807) % 2147483647) / 2147483647;
  const vel = new Float32Array(n * 4);
  for (let i = 0; i < n; i++) {
    const a = rnd() * TAU;
    const up = 0.35 + 0.65 * rnd(); // more up and sideways than down: it is shaken off, then it falls
    const vx = Math.cos(a), vy = Math.sin(a) * 0.8 + 0.25 * up, vz = (rnd() * 2 - 1) * 0.05;
    const l = Math.hypot(vx, vy, vz);
    const sp = 22 + 90 * Math.pow(rnd(), 1.6);
    vel[i * 4] = (vx / l) * sp; vel[i * 4 + 1] = (vy / l) * sp; vel[i * 4 + 2] = (vz / l) * sp;
    vel[i * 4 + 3] = 0.1 + 0.42 * Math.pow(rnd(), 2);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(n * 3), 3));
  geo.setAttribute("aVel", new THREE.BufferAttribute(vel, 4));
  const uniforms = { uO: { value: new THREE.Vector3() }, uT: { value: 0 }, uA: { value: 0 }, uFocal: { value: 1000 }, uColor: { value: new THREE.Color(0xf4efe4) } };
  const points = new THREE.Points(geo, new THREE.ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    vertexShader: /* glsl */ `
      attribute vec4 aVel;
      uniform vec3 uO; uniform float uT, uA, uFocal;
      varying float vA;
      void main() {
        float tau = (1.0 - exp(-3.2 * uT)) / 3.2;
        vec3 p = uO + aVel.xyz * tau + vec3(0.0, -38.0 * uT * uT, 0.0);
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        gl_PointSize = clamp(aVel.w * uFocal / max(1.0, -mv.z), 1.8, 18.0);
        vA = uA * (0.55 + 0.45 * fract(aVel.w * 53.0));
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor;
      varying float vA;
      void main() {
        float r = length(gl_PointCoord - 0.5) * 2.0;
        float a = (1.0 - smoothstep(0.35, 1.0, r)) * vA;
        if (a < 0.01) discard;
        gl_FragColor = vec4(uColor, a);
      }`,
  }));
  points.frustumCulled = false;
  points.renderOrder = 8;
  points.visible = false;
  return { points, uniforms };
}

/* ─────────────────────────────────────────────────────────── the route in the wall
   From the tap's plate (z 0.6, inside it) back along −z to C2, left along the run at y 105, C1, down the riser into the
   slab. Its arc length maps piecewise onto PATH's stations (plate 81, C2 86, C1 186, floor 291). */
const [RX2, RY, RZ] = ROUTE.c2;
const RX1 = ROUTE.c1[0];
const BEND = ROUTE.bend;
const route = new THREE.CurvePath();
route.add(new THREE.LineCurve3(v3(RX2, RY, 0.6), v3(RX2, RY, RZ + BEND)));
route.add(new THREE.QuadraticBezierCurve3(v3(RX2, RY, RZ + BEND), v3(RX2, RY, RZ), v3(RX2 - BEND, RY, RZ)));
route.add(new THREE.LineCurve3(v3(RX2 - BEND, RY, RZ), v3(RX1 + BEND, RY, RZ)));
route.add(new THREE.QuadraticBezierCurve3(v3(RX1 + BEND, RY, RZ), v3(RX1, RY, RZ), v3(RX1, RY - BEND, RZ)));
route.add(new THREE.LineCurve3(v3(RX1, RY - BEND, RZ), v3(RX1, -1.5, RZ)));
const CL = route.getCurveLengths();
const RL = route.getLength();
const STATIONS = [
  [0.6, PATH.tap],
  [CL[0] + (CL[1] - CL[0]) / 2, PATH.c2],
  [CL[2] + (CL[3] - CL[2]) / 2, PATH.c1],
  [RL - 1.5, PATH.floor],
];
function arcToS(a) {
  const T = STATIONS;
  let i = 0;
  while (i < T.length - 2 && a > T[i + 1][0]) i++;
  return T[i][1] + ((a - T[i][0]) * (T[i + 1][1] - T[i][1])) / (T[i + 1][0] - T[i][0]);
}
function sToArc(s) {
  const T = STATIONS;
  let i = 0;
  while (i < T.length - 2 && s > T[i + 1][1]) i++;
  return T[i][0] + ((s - T[i][1]) * (T[i + 1][0] - T[i][0])) / (T[i + 1][1] - T[i][1]);
}

/** How much of the jolt the tube takes at abscissa s: a bump between supports — the span holding C1 swings (0.95),
 *  the others a little; the collars let the tube slide a hair (0.06–0.1); the plate and the slab hold it (0). */
const SUP = [PATH.tap, 103, 131, 161, 216, 261, PATH.floor];
const SUPW = [0, 0.06, 0.06, 0.1, 0.1, 0.06, 0];
const PEAK = [0.2, 0.4, 0.45, 0.95, 0.45, 0.35];
function weightOf(s) {
  if (s <= SUP[0] || s >= SUP[SUP.length - 1]) return 0;
  let i = 0;
  while (s > SUP[i + 1]) i++;
  const u = (s - SUP[i]) / (SUP[i + 1] - SUP[i]);
  return Math.min(1, SUPW[i] + (SUPW[i + 1] - SUPW[i]) * u + PEAK[i] * Math.sin(Math.PI * u));
}
const COLLAR_S = COLLARS.map(([x, y]) => (y === RY ? PATH.c1 - (x - RX1) : PATH.c1 + (RY - y)));

/* ─────────────────────────────────────────────────────────── the flexible hose: two shapes (fitted 0 / 1) */
const NUT_L = 2.6; // the hose nut's length; the crimped ferrule behind it
const FERRULE = 1.8;
function flexPoints(fitted) {
  const z0 = fitted ? FLEX.from[2] : TAP.outlet; // the face the nut screws on: the tee's outlet (14) or the tap's (9)
  const dz = fitted ? 0 : TAP.outlet - FLEX.from[2];
  const [fx, fy] = FLEX.from;
  const [ex, ey, ez] = FLEX.to;
  return [
    v3(fx, fy, z0 + 0.8 + FERRULE), v3(fx + 0.2, fy - 1.2, z0 + 0.8 + FERRULE + 1.6),
    ...FLEX.via.map(([x, y, z], i) => v3(x, y, z + dz * (1 - i / FLEX.via.length) * 0.8)),
    v3(ex + 2.2, ey - 1.6, ez - 2.6), v3(ex, ey, ez - 1.6), v3(ex, ey, ez - 0.4),
  ];
}
const FLEX_CURVES = [0, 1].map((f) => new THREE.CatmullRomCurve3(flexPoints(f), false, "centripetal"));

/* ─────────────────────────────────────────────────────────── one line: the tube, its fittings, its collars, the tap,
   the hose. Built twice: yours, and (mirrored behind the masonry) the neighbour's. */
function makeLine(U, { hero }) {
  const g = new THREE.Group();
  const copper = lineMaterial(solid(0xa4664a, { rough: 0.3, metal: 0.45, env: 1.2 }), U);
  const ring = lineMaterial(solid(0x8c6646, { rough: 0.42, metal: 0.42 }), U); // the solder rings, a shade darker
  const brass = lineMaterial(solid(0xb39159, { rough: 0.32, metal: 0.45 }), U);
  const chrome = lineMaterial(solid(0xc4c8cb, { rough: 0.22, metal: 0.5 }), U);
  const rubber = lineMaterial(solid(0x6c7074, { rough: 0.74 }), U);
  const zinc = solid(0xadb2b6, { rough: 0.34, metal: 0.5 });
  // drawn copper and rubber have no machining rings (the kit's grain turns them into a corrugated pipe)
  copper.userData.finish = false;
  ring.userData.finish = false;
  rubber.userData.finish = false;

  // the tube: one sweep along the route, 0.7 cm radius
  const segs = 720;
  const tubeGeo = new THREE.TubeGeometry(route, segs, TUBE.r, 20, false);
  const uv = tubeGeo.attributes.uv;
  tag(tubeGeo, (x, y, z, i) => arcToS(uv.getX(i) * RL), (x, y, z, i) => weightOf(arcToS(uv.getX(i) * RL)));
  g.add(mesh(tubeGeo, copper));

  // the two soldered elbows: a sleeve over the bend, two sockets, a solder ring at each mouth
  const fitting = (centre, rot, sockets, s, w) => {
    const torus = new THREE.TorusGeometry(BEND, 0.84, 14, 18, Math.PI / 2);
    const parts = [placed(torus, { pos: centre, ...rot })];
    const rings = [];
    for (const [pos, axis, off] of sockets) {
      parts.push(placed(cyl(0.84, 1.3, 0.12, 28), { pos, ...CYL_ROT[axis] }));
      rings.push(placed(new THREE.TorusGeometry(0.8, 0.13, 8, 28), { pos: pos.map((c, k) => c + off[k]), ...RING_ROT[axis] }));
    }
    const body = mesh(tag(M(parts), s, w), copper);
    const rim = mesh(tag(M(rings), s, w), ring);
    return { body, rim };
  };
  // C1: centre (RX1 + B, RY − B), from the run (top) to the riser (left)
  const wC1 = weightOf(PATH.c1);
  const c1 = fitting(
    [RX1 + BEND, RY - BEND, RZ], { rotZ: Math.PI / 2 },
    [
      [[RX1 + BEND + 0.65, RY, RZ], "x", [0.65, 0, 0]],
      [[RX1, RY - BEND - 0.65, RZ], "y", [0, -0.65, 0]],
    ],
    PATH.c1, wC1,
  );
  // C2: in the xz plane, from the run (z −3) to the tap's leg (+z)
  const wC2 = weightOf(PATH.c2);
  const c2 = fitting(
    [RX2 - BEND, RY, RZ + BEND], { rotX: -Math.PI / 2 },
    [
      [[RX2 - BEND - 0.65, RY, RZ], "x", [-0.65, 0, 0]],
      [[RX2, RY, RZ + BEND + 0.4], "z", [0, 0, 0.4]],
    ],
    PATH.c2, wC2,
  );
  // C2's leg is mostly inside the board: its sockets stay short
  g.add(c1.body, c1.rim, c2.body, c2.rim);

  // the five collars: a strap ring with two flanges and their screws, a boss, a nut, a threaded rod into the masonry
  const collarGeo = (() => {
    const band = lathe([[0.72, -0.7], [0.93, -0.7], [0.93, 0.7], [0.72, 0.7], [0.72, -0.7]], 40, { bevel: 0.05 });
    const parts = [band];
    for (const sx of [-1, 1]) {
      parts.push(placed(box(0.62, 1.4, 0.16, 0.04), { pos: [sx * 1.22, 0, 0.12] }));
      parts.push(placed(box(0.62, 1.4, 0.16, 0.04), { pos: [sx * 1.22, 0, -0.12] }));
      parts.push(placed(cyl(0.26, 0.3, 0.05, 16), { pos: [sx * 1.22, 0, 0.35], rotX: Math.PI / 2 }));
    }
    parts.push(placed(cyl(0.45, 0.45, 0.06, 6), { pos: [0, 0, -1.12], rotX: Math.PI / 2 })); // the welded boss
    parts.push(placed(cyl(0.5, 0.32, 0.06, 6), { pos: [0, 0, -1.52], rotX: Math.PI / 2 })); // lock nut
    parts.push(placed(cyl(0.3, 1.6, 0.04, 16), { pos: [0, 0, -2.3], rotX: Math.PI / 2 })); // threaded rod, into the block
    return M(parts);
  })();
  const collars = COLLARS.map((c, i) => {
    const onRun = c[1] === RY;
    const geo = onRun ? placed(collarGeo, { rotZ: -Math.PI / 2 }) : collarGeo;
    const m = mesh(geo, zinc, { edges: true, edgeOpacity: 0.35 });
    m.position.set(...c);
    g.add(m);
    return { m, base: c, w: 0.5 * weightOf(COLLAR_S[i]) + 0.04 };
  });

  // the tap: wall plate, hex, ball body, hex, the 3/4" male outlet; stem and quarter-turn lever (open: along the flow)
  const [TX, TY] = TAP.plate;
  const tapGeo = (() => {
    const p = [];
    p.push(alongZ(cyl(2.7, 0.45, 0.1, 48)).translate(0, 0, 0.225));
    p.push(alongZ(cyl(1.5, 1.7, 0.08, 6)).translate(0, 0, 1.3));
    p.push(alongZ(lathe([[0, 2.15], [1.15, 2.15], [1.5, 2.6], [1.62, 3.6], [1.5, 4.6], [1.15, 5.15], [0, 5.15]], 48, { bevel: 0.08 })));
    p.push(alongZ(cyl(1.5, 1.6, 0.08, 6)).translate(0, 0, 5.95));
    const th = [[0, 6.75], [1.22, 6.75]];
    for (let z = 7.0; z < 8.8; z += 0.36) th.push([1.22, z], [1.08, z + 0.18]);
    th.push([1.2, 8.85], [1.0, TAP.outlet], [0, TAP.outlet]);
    p.push(alongZ(lathe(th, 40)));
    p.push(cyl(0.38, 2.6, 0.05, 20).translate(0, 2.6, 3.65)); // the stem
    return M(p).translate(TX, TY, 0);
  })();
  tag(tapGeo, (x, y, z) => (y > TY + 1.7 ? -1000 : PATH.tee + (TAP.outlet - Math.min(TAP.outlet, Math.max(0, z)))));
  g.add(mesh(tapGeo, brass, { edges: true, edgeOpacity: 0.32 }));
  const lever = mesh(
    tag(M([placed(box(1.0, 0.36, 6.4, 0.16), { pos: [0, 0, 2.6] }), placed(cyl(0.62, 0.5, 0.08, 24), { pos: [0, 0, 0] })]), -1000),
    chrome, { edges: true, edgeOpacity: 0.3 },
  );
  lever.position.set(TX, TY + 4.15, 3.65);
  g.add(lever);

  // the hose: its two nuts, its ferrules, the rubber between — two shapes as morph targets (fitted), and a whip
  const hoseSeg = 96;
  const hose0 = new THREE.TubeGeometry(FLEX_CURVES[0], hoseSeg, FLEX.r, 16, false);
  const hose1 = new THREE.TubeGeometry(FLEX_CURVES[1], hoseSeg, FLEX.r, 16, false);
  const huv = hose0.attributes.uv;
  tag(hose0, (x, y, z, i) => PATH.flex - (PATH.flex - PATH.inlet) * huv.getX(i));
  const d1 = hose1.attributes.position.clone();
  const dw = hose1.attributes.position.clone();
  for (let i = 0; i < d1.count; i++) {
    d1.setXYZ(i, d1.getX(i) - hose0.attributes.position.getX(i), d1.getY(i) - hose0.attributes.position.getY(i), d1.getZ(i) - hose0.attributes.position.getZ(i));
    const b = Math.sin(Math.PI * huv.getX(i)) ** 2;
    dw.setXYZ(i, 1.5 * b, -0.5 * b, 1.1 * b);
  }
  hose0.morphAttributes.position = [d1, dw];
  hose0.morphTargetsRelative = true;
  const hose = mesh(hose0, rubber);
  hose.updateMorphTargets();
  g.add(hose);
  const nutGeo = tag(M([alongZ(cyl(1.75, NUT_L, 0.12, 6)).translate(0, 0, NUT_L / 2), alongZ(cyl(1.12, FERRULE, 0.1, 32)).translate(0, 0, NUT_L + FERRULE / 2)]), PATH.flex + 2);
  const tapNut = mesh(nutGeo, chrome, { edges: true, edgeOpacity: 0.3 });
  g.add(tapNut);
  const inletNut = mesh(tag(nutGeo.clone(), PATH.inlet), chrome, { edges: true, edgeOpacity: 0.3 });
  inletNut.rotation.y = Math.PI; // its ferrule toward −z, the nut on the inlet (z ≈ 9.4 → 12)
  inletNut.position.set(FLEX.to[0], FLEX.to[1], FLEX.to[2] - 0.4 + FERRULE + NUT_L);
  g.add(inletNut);

  return { group: g, copper, ring, collars, hose, tapNut, inletNut, c1 };
}

/* ─────────────────────────────────────────────────────────── the electrovalve, and the principle's section */
function makeValve(U) {
  const g = new THREE.Group();
  const [VX, VY, VZ] = VALVE.at;
  const plastic = solid(0x4b5055, { rough: 0.5 });
  const plasticCut = solid(0x4b5055, { rough: 0.5 });
  const face = solid(0xd8d2c4, { rough: 0.6 }); // the cut faces: ink, clean
  const rubberDark = solid(0x1d1f21, { rough: 0.62 });
  const steel = solid(0xc3c7cb, { rough: 0.24, metal: 0.5 });
  const coilCu = solid(0xa65a2f, { rough: 0.3, metal: 0.45 });
  const water = lineMaterial(solid(0x16202a, { rough: 0.12 }), U, "water");
  water.userData.finish = false;
  const hoseRubber = solid(0x6c7074, { rough: 0.74 });
  const shell = glass(BRAND.ink, { base: 0.01, rim: 0.32, edge: 0.5, spec: 0.35, power: 2.6 });

  const BODY = { z0: 12, z1: 18.6, R: VALVE.bodyR, r: 1.18 };
  const BON = { y0: VY, y1: VY + 2.2, R: 1.25, r: 0.95 };
  const SEAT_TOP = VY + 0.4;

  // body halves: −x (always solid), +x (glass when you look through the machine's corner, solid in the section)
  const bodyHalf = (shape, len) => plate(shape, len, { bevel: 0.05 });
  const bodyOf = (side) => M([
    bodyHalf(halfRing(BODY.R, BODY.r, side), BODY.z1 - BODY.z0).translate(VX, VY, BODY.z0),
    bodyHalf(halfDisc(BODY.R, side), 0.4).translate(VX, VY, BODY.z1),
    placed(bodyHalf(halfRing(BON.R, BON.r, side), BON.y1 - BON.y0), { rotX: -Math.PI / 2 }).translate(VX, BON.y0, VZ),
  ]);
  const bodyPlus = bodyOf(1);
  const bodyMinus = bodyOf(-1);
  const minus = mesh(bodyMinus, plastic, { edges: true, edgeColor: BRAND.ink, edgeOpacity: 0.5 });
  const plusSolid = mesh(bodyPlus, plasticCut, { edges: true, edgeColor: BRAND.ink, edgeOpacity: 0.85, width: 2 });
  // the glass half: open half-cylinders, the same sizes
  const gBody = new THREE.CylinderGeometry(BODY.R, BODY.R, BODY.z1 - BODY.z0, 32, 1, true, 0, Math.PI);
  const gBon = new THREE.CylinderGeometry(BON.R, BON.R, BON.y1 - BON.y0, 24, 1, true, 0, Math.PI);
  const gCap = new THREE.CylinderGeometry(1.62, 1.62, 2.9, 24, 1, true, 0, Math.PI);
  // CylinderGeometry's θ 0 → π sweeps +z → −z through +x … turned so its half faces +x
  const plusGlass = new THREE.Mesh(
    M([
      placed(gBody, { rotX: Math.PI / 2, rotY: 0 }).translate(VX, VY, (BODY.z0 + BODY.z1) / 2),
      gBon.clone().translate(VX, (BON.y0 + BON.y1) / 2, VZ),
      gCap.clone().translate(VX, BON.y1 + 1.45, VZ),
    ]),
    shell,
  );
  asShell(plusGlass, 12);

  // the coil (enamelled copper winding) with its two spade terminals, the plunger, the membrane, the seat
  const coil = mesh(M([
    lathe([[0.42, 0], [1.38, 0], [1.38, 2.7], [0.42, 2.7], [0.42, 0]], 48, { bevel: 0.1 }).translate(VX, BON.y1 + 0.1, VZ),
  ]), coilCu);
  const tabs = mesh(M([placed(box(0.5, 0.9, 0.1, 0.03), { pos: [VX - 0.6, BON.y1 + 3.2, VZ] }), placed(box(0.5, 0.9, 0.1, 0.03), { pos: [VX + 0.6, BON.y1 + 3.2, VZ] })]), steel);
  const plunger = new THREE.Group();
  plunger.add(mesh(cyl(0.3, 3.6, 0.06, 24).translate(0, 2.0, 0), steel, { edges: true, edgeOpacity: 0.3 }));
  const memFull = mesh(cyl(0.98, 0.24, 0.07, 40), rubberDark, { edges: true, edgeColor: BRAND.ink, edgeOpacity: 0.4 });
  const memHalf = mesh(placed(plate(halfDisc(0.98), 0.24, { bevel: 0.05 }), { rotX: -Math.PI / 2 }).translate(0, -0.12, 0), rubberDark, { edges: true, edgeColor: BRAND.ink, edgeOpacity: 0.6 });
  plunger.add(memFull, memHalf);
  plunger.position.set(VX, SEAT_TOP + 0.12, VZ);
  const seatFull = mesh(lathe([[0.3, VY - 1.4], [0.46, VY - 1.4], [0.46, SEAT_TOP], [0.3, SEAT_TOP], [0.3, VY - 1.4]], 32, { bevel: 0.04 }).translate(VX, 0, VZ), steel);
  const seatHalf = mesh(placed(plate(halfRing(0.46, 0.3), SEAT_TOP - (VY - 1.4), { bevel: 0.03 }), { rotX: -Math.PI / 2 }).translate(VX, VY - 1.4, VZ), plasticCut, { edges: true, edgeColor: BRAND.ink, edgeOpacity: 0.8 });
  // the outlet nozzle toward the detergent drawer
  const nozzle = mesh(alongZ(cyl(0.5, 3, 0.06, 24)).translate(VX, VY - 1.0, BODY.z1 + 1.6), plastic);

  // the section's water: in the chamber, and (below) in the hose
  const sChamber = (x, y, z) => Math.max(0, ((VZ - z) * PATH.inlet) / (VZ - BODY.z0));
  const chamberWater = mesh(tag(plate(halfDisc(BODY.r - 0.02), VZ + 1.1 - BODY.z0, { bevel: 0.02 }).translate(VX + 0.03, VY, BODY.z0), sChamber), water, { shadow: false });

  // the section's hose: the last straight stretch before the valve, cut lengthwise (+x half stays, −x half lifts off)
  const H = { z0: 1, z1: BODY.z0, R: FLEX.r, r: 0.56 };
  const hoseCut = new THREE.Group();
  const hosePlus = mesh(plate(halfRing(H.R, H.r), H.z1 - H.z0, { bevel: 0.04 }).translate(VX, VY, H.z0), hoseRubber, { edges: true, edgeColor: BRAND.ink, edgeOpacity: 0.85, width: 2 });
  const hoseMinus = mesh(plate(halfRing(H.R, H.r, -1), H.z1 - H.z0, { bevel: 0.04 }).translate(VX, VY, H.z0), hoseRubber, { edges: true, edgeColor: BRAND.ink, edgeOpacity: 0.5 });
  const hoseWater = mesh(tag(plate(halfDisc(H.r - 0.02), H.z1 - H.z0 + 0.1, { bevel: 0.02 }).translate(VX + 0.03, VY, H.z0), (x, y, z) => PATH.inlet + (BODY.z0 - z)), water, { shadow: false });
  // the cut faces in ink: thin strips on the cut plane (hose walls, body walls)
  const strip = (len, y0, y1, z0) => placed(box(0.02, y1 - y0, len, 0.005, 1), { pos: [VX - 0.005, (y0 + y1) / 2, z0 + len / 2] });
  const faces = mesh(M([
    strip(H.z1 - H.z0, VY + H.r, VY + H.R, H.z0), strip(H.z1 - H.z0, VY - H.R, VY - H.r, H.z0),
    strip(BODY.z1 - BODY.z0, VY + BODY.r, VY + BODY.R, BODY.z0), strip(BODY.z1 - BODY.z0, VY - BODY.R, VY - BODY.r, BODY.z0),
  ]), face, { shadow: false });
  hoseCut.add(hosePlus, hoseWater, faces);
  const lift = new THREE.Group(); // what the cut takes away: the −x halves
  lift.add(hoseMinus);
  g.add(minus, plusSolid, plusGlass, coil, tabs, plunger, seatFull, seatHalf, nozzle, chamberWater, hoseCut, lift);

  return {
    group: g, minus, plusSolid, plusGlass, shell, coil, tabs, plunger, memFull, memHalf, seatFull, seatHalf, chamberWater, hoseCut, lift, seatTop: SEAT_TOP,
  };
}

/* ─────────────────────────────────────────────────────────── the manometer */
function dialTexture() {
  const c = document.createElement("canvas");
  c.width = c.height = 512;
  const x = c.getContext("2d");
  x.fillStyle = "#ece7db";
  x.fillRect(0, 0, 512, 512);
  x.translate(256, 256);
  x.strokeStyle = "#1d2226";
  x.lineCap = "butt";
  for (let b = 0; b <= 30; b += 1) {
    const a = (225 - (270 * b) / 30) * DEG;
    const major = b % 10 === 0;
    const mid = b % 5 === 0;
    const r0 = major ? 178 : mid ? 190 : 200;
    x.lineWidth = major ? 13 : mid ? 8 : 5;
    x.beginPath();
    x.moveTo(r0 * Math.cos(a), -r0 * Math.sin(a));
    x.lineTo(222 * Math.cos(a), -222 * Math.sin(a));
    x.stroke();
  }
  x.lineWidth = 5;
  x.beginPath();
  x.arc(0, 0, 222, -225 * DEG, 45 * DEG);
  x.stroke();
  x.fillStyle = "#1d2226";
  x.font = "600 64px 'JetBrains Mono', monospace";
  x.textAlign = "center";
  x.textBaseline = "middle";
  x.fillText("bar", 0, 120);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}
function makeGauge() {
  const g = new THREE.Group();
  const chromeG = solid(0xc9cdd0, { rough: 0.2, metal: 0.5 });
  const brassG = solid(0xb39159, { rough: 0.32, metal: 0.45 });
  const [GX, GY, GZ] = GAUGE.at;
  const R = GAUGE.r;
  // the stem from the hose (y 78.9) up to the case, a little hex
  const stem = mesh(M([cyl(0.32, GY - R - 78.6, 0.04, 20).translate(0, (78.6 + GY - R) / 2, 0), cyl(0.62, 0.7, 0.05, 6).translate(0, GY - R - 0.5, 0)]).translate(GX, 0, GZ), brassG, { edges: true, edgeOpacity: 0.3 });
  const head = new THREE.Group(); // the case, facing the section's camera (az −50)
  head.position.set(GX, GY, GZ);
  head.rotation.y = -50 * DEG;
  const caseGeo = alongZ(lathe([[0, -1.4], [R - 0.2, -1.4], [R, -1.1], [R, 0.25], [R - 0.08, 0.45], [R - 0.5, 0.45], [R - 0.5, 0.1], [0, 0.1]], 64, { bevel: 0.08 }));
  head.add(mesh(caseGeo, chromeG, { edges: true, edgeOpacity: 0.35 }));
  const dialMat = new THREE.MeshStandardMaterial({ map: dialTexture(), roughness: 0.55, metalness: 0 });
  dialMat.userData.finish = false;
  const dial = new THREE.Mesh(new THREE.CircleGeometry(R - 0.5, 64), dialMat);
  dial.position.z = 0.12;
  dial.receiveShadow = true;
  head.add(dial);
  const needle = new THREE.Group();
  needle.position.z = 0.3;
  const needleMat = solid(0x1d2226, { rough: 0.4 });
  needle.add(mesh(M([placed(box(2.9, 0.16, 0.08, 0.03, 1), { pos: [1.15, 0, 0] }), placed(box(0.9, 0.24, 0.08, 0.03, 1), { pos: [-0.5, 0, 0] }), alongZ(cyl(0.3, 0.16, 0.04, 24))]), needleMat, { shadow: false }));
  head.add(needle);
  g.add(stem, head);
  return { group: g, needle };
}

/* ─────────────────────────────────────────────────────────── the stain: the damp spreading on the back of the board
   from C1's joint downward (the leak sprays the board, the water runs and wicks): a darker body, a darker tide line. */
function makeStain() {
  const mat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.MultiplyBlending, // it darkens what is behind it, like damp: never a lighter film
    premultipliedAlpha: true,
    uniforms: { uGrow: { value: 0 }, uAmt: { value: 0 }, uColor: { value: new THREE.Color(0.5, 0.36, 0.27) } },
    vertexShader: /* glsl */ `varying vec2 vP; void main() { vP = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: /* glsl */ `
      uniform float uGrow, uAmt; uniform vec3 uColor; varying vec2 vP;
      float h(vec2 p) { p = fract(p * vec2(0.3183, 0.3679) + 0.17); p *= 17.0; return fract(p.x * p.y * (p.x + p.y)); }
      float n(vec2 x) { vec2 i = floor(x); vec2 f = fract(x); f = f * f * (3.0 - 2.0 * f);
        return mix(mix(h(i), h(i + vec2(1.0, 0.0)), f.x), mix(h(i + vec2(0.0, 1.0)), h(i + vec2(1.0, 1.0)), f.x), f.y); }
      void main() {
        if (uAmt < 0.003) discard;
        // vP: cm from the joint, x across, y up (the stain hangs below it)
        float d = -vP.y;
        float depth = 6.0 + 40.0 * uGrow;
        float wob = n(vP * 0.12) * 5.0 + n(vP * 0.4 + 3.1) * 1.6;
        float hw = 2.0 + 4.5 * uGrow + 0.16 * max(d, 0.0) * uGrow;
        float edge = depth + wob - d;
        float side = hw + wob * 0.6 - abs(vP.x - 0.08 * max(d, 0.0));
        float top = smoothstep(-1.5, 1.5, d);
        float inside = smoothstep(0.0, 4.0, edge) * smoothstep(0.0, 2.5, side) * top;
        float rim = (1.0 - smoothstep(0.0, 1.2, abs(min(edge, side) - 0.6))) * top * step(0.0, min(edge, side) + 1.2);
        float a = clamp((0.55 * inside + 0.6 * rim) * uAmt, 0.0, 0.9);
        if (a < 0.003) discard;
        gl_FragColor = vec4(mix(vec3(1.0), uColor * (1.0 - 0.35 * rim), a), 1.0);
      }`,
  });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(56, 100).translate(0, -44, 0), mat);
  m.position.set(RX1 + BEND + 1.2, RY + 1, -1.36);
  m.renderOrder = 4;
  m.visible = false;
  return m;
}

/* ─────────────────────────────────────────────────────────── the build */
export function buildTuyau() {
  const group = new THREE.Group();
  group.name = "tuyau";
  const U = lineUniforms();
  const U2 = lineUniforms();

  const line = makeLine(U, { hero: true });
  group.add(line.group);

  // the neighbour's line: the same route mirrored through the masonry's middle (z → NEIGHBOUR.face − z)
  const twinLine = makeLine(U2, { hero: false });
  const twin = twinLine.group;
  twin.scale.z = -1;
  twin.position.z = NEIGHBOUR.face;
  twin.visible = false;
  twinLine.hose.morphTargetInfluences[0] = 0;
  twinLine.tapNut.position.set(TAP.plate[0], TAP.plate[1], TAP.outlet - NUT_L + 0.8);
  group.add(twin);

  const valve = makeValve(U);
  group.add(valve.group);
  const gauge = makeGauge();
  group.add(gauge.group);
  const stain = makeStain();
  group.add(stain);

  // the drop at C1's joint (run side, under the solder ring)
  const dropMat = solid(0xdde4e6, { rough: 0.06, metal: 0.3, env: 1.6 });
  dropMat.userData.finish = false;
  const drop = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), dropMat);
  drop.visible = false;
  group.add(drop);
  const DROP0 = [RX1 + BEND + 1.25, RY - 0.98, RZ];

  // the front's position along PATH, tabled per cm for both hose shapes (no allocation in update)
  const N = PATH.len + 1;
  const TBL = [new Float32Array(N * 3), new Float32Array(N * 3)];
  const tmp = new THREE.Vector3();
  for (let f = 0; f < 2; f++) {
    const T = TBL[f];
    const zFrom = (f ? FLEX.from[2] : TAP.outlet) + 0.8 + FERRULE;
    for (let s = 0; s < N; s++) {
      if (s <= PATH.inlet) tmp.set(VALVE.at[0], VALVE.at[1], VALVE.at[2] - ((VALVE.at[2] - 12) * s) / PATH.inlet);
      else if (s <= PATH.flex) FLEX_CURVES[f].getPointAt((PATH.flex - s) / (PATH.flex - PATH.inlet), tmp);
      else if (s <= PATH.tee) tmp.set(TAP.plate[0], TAP.plate[1], zFrom + ((TAP.outlet - zFrom) * (s - PATH.flex)) / (PATH.tee - PATH.flex));
      else if (s <= PATH.tap) tmp.set(TAP.plate[0], TAP.plate[1], TAP.outlet - ((s - PATH.tee) * TAP.outlet) / (PATH.tap - PATH.tee));
      else route.getPointAt(Math.min(1, sToArc(s) / RL), tmp);
      T[s * 3] = tmp.x; T[s * 3 + 1] = tmp.y; T[s * 3 + 2] = tmp.z;
    }
  }
  const at = (s, fitted, out) => {
    const c = Math.min(N - 1.001, Math.max(0, s));
    const i = Math.floor(c);
    const k = c - i;
    for (let a = 0; a < 3; a++) {
      const p0 = TBL[0][i * 3 + a] + (TBL[0][i * 3 + 3 + a] - TBL[0][i * 3 + a]) * k;
      const p1 = TBL[1][i * 3 + a] + (TBL[1][i * 3 + 3 + a] - TBL[1][i * 3 + a]) * k;
      out.setComponent(a, p0 + (p1 - p0) * fitted);
    }
    return out;
  };

  // the front's light: a heart at its head, a softer one along its tail (in the water, around the tube — no ring, no line)
  const head = glowSprite({ color: BRAND.signal, k: 1.5, world: 2.4, core: 0.24, tail: 0.5 });
  const tail = glowSprite({ color: BRAND.signal, k: 0.7, world: 3.2, core: 0.3, tail: 0.35 });
  group.add(head, tail);
  // THE KNOCK (retouche 08/12): the ring and the plaster dust where the tube slams its collar; the coil's flash as the valve snaps
  const ring = ringSprite();
  const burst = dustBurst(280, 6901);
  const zapLight = glowSprite({ color: BRAND.veille, k: 2.4, world: 3.2, min: 30, max: 300, core: 0.32, tail: 0.6, order: 7 });
  group.add(ring, burst.points, zapLight);
  const KP = new THREE.Vector3();

  // the round trip of the wave: a fine ink line along PATH, its head a small light (drawn over everything: a diagram)
  const tracePts = [];
  for (let s = 0; s < N; s++) tracePts.push([TBL[1][s * 3], TBL[1][s * 3 + 1], TBL[1][s * 3 + 2]]);
  const trace = fatLine(tracePts, { color: BRAND.ink, width: 14, opacity: 0.95 });
  trace.material.depthTest = false;
  trace.renderOrder = 40;
  trace.visible = false;
  const under = fatLine(tracePts, { color: 0x101316, width: 26, opacity: 0.6 }); // a dark bed: the ink line reads on the pale wall
  under.material.depthTest = false;
  under.renderOrder = 39;
  trace.add(under);
  const traceHead = glowSprite({ color: BRAND.ink, k: 1.3, world: 1.6, core: 0.3, tail: 0.4, order: 41, depthTest: false });
  group.add(trace, traceHead);

  const A = {
    c1: anchor(group, ...ROUTE.c1), c2: anchor(group, ...ROUTE.c2), collar: anchor(group, ...COLLARS[2]),
    tap: anchor(group, TAP.plate[0], TAP.plate[1], 4), flex: anchor(group, ...FLEX.via[1]), valve: anchor(group, VALVE.at[0], valve.seatTop, VALVE.at[2]),
    gauge: anchor(group, ...GAUGE.at), leak: anchor(group, ...DROP0),
    twin: anchor(group, ROUTE.c1[0], ROUTE.c1[1], NEIGHBOUR.face - ROUTE.c1[2]), run: anchor(group, -20, 105, -3),
  };

  // the water's streaks: a phase integrated over time (falls back to flow × time after a jump in time)
  let phase = 0;
  let lastT = -1e9;
  const P1 = new THREE.Vector3();

  /** The jolt at `time`: a 7 Hz knock beating with 5.6 Hz (≈ 1.4 knocks a second), amplitude ≤ 1.3 cm at C1. */
  const joltInto = (vec, amount, time, seed) => {
    const a = 1.3 * clamp01((amount - 0.4) / 0.6); // ≤ 1.3 cm at C1: under 1 cm the jump does not read at 270 px
    if (a <= 0) return vec.set(0, 0, 0);
    const p = TAU * time;
    return vec.set(
      a * 0.5 * (0.7 * Math.sin(p * 7 + seed) + 0.3 * Math.sin(p * 5.6 + 1.3 + seed)),
      a * 0.82 * (0.6 * Math.sin(p * 7 + 0.9 + seed) + 0.4 * Math.sin(p * 5.6 + 2.1 + seed)),
      a * 0.32 * Math.sin(p * 7 + 2.4 + seed),
    );
  };

  return {
    group, A,
    update(P, time, px = 1000) {
      const J = U.uJolt.value;
      joltInto(J, P.jolt, time, 0);
      const live = P.front >= 0;
      U.uFront.value = live ? P.front : -1000;
      const hot = clamp01(P.hot ?? 0);
      U.uSig.value.copy(SIG).multiplyScalar(live ? 2.5 * clamp01(P.surge) * (1 + 0.55 * hot) : 0);
      // retouche 08/12: the head held in the fitted tee (the climax) lit the hose's end 9 cm below it — a pink blur at the
      // bottom of the frame at 59,5. With the anti-bélier on, the tail stops ≈ 2 cm under the head (the hose nut, s 69, goes dark) while the head is
      // between the hose's end and C2 (ramped: no frame where the tail pops back)
      U.uClip.value = live ? clamp01(P.fitted) * smooth(PATH.flex - 3, PATH.flex + 2, P.front) * (1 - smooth(PATH.tee, PATH.c2, P.front)) : 0;

      // the collars rattle with the tube, a little
      for (let i = 0; i < line.collars.length; i++) {
        const c = line.collars[i];
        c.m.position.set(c.base[0] + J.x * c.w, c.base[1] + J.y * c.w, c.base[2] + J.z * c.w * 0.5);
      }

      // C1 whitens as the front goes through it under a full blow: signal → burnt ink, ≈ 0.2 s
      const flash = live ? (1 - smooth(0, 13, Math.abs(P.front - PATH.c1))) * smooth(0.6, 0.75, P.jolt) * clamp01(P.surge) : 0;
      line.ring.emissive.copy(SIG).lerp(INK, flash * flash);
      line.ring.emissiveIntensity = 2.4 * flash;

      // the hose: where it starts (fitted), and its whip when the full front runs through it
      const fitted = clamp01(P.fitted);
      const inHose = live ? smooth(PATH.inlet - 2, PATH.inlet + 6, P.front) * (1 - smooth(PATH.flex - 4, PATH.tee + 4, P.front)) : 0;
      line.hose.morphTargetInfluences[0] = fitted;
      line.hose.morphTargetInfluences[1] = smooth(0.55, 1, P.surge) * inHose * Math.sin(TAU * 3 * time);
      line.tapNut.position.set(TAP.plate[0], TAP.plate[1], TAP.outlet + (FLEX.from[2] - TAP.outlet) * fitted - NUT_L + 0.8);
      line.hose.visible = P.cut < 0.02;
      line.inletNut.visible = P.cut < 0.02;

      // the leak: a drop beads under C1's ring, grows, lets go and falls along the riser; the stain rises from the slab
      const L = clamp01(P.leak);
      drop.visible = L > 0.01;
      if (drop.visible) {
        let r;
        let y = DROP0[1];
        if (L < 0.4) r = 0.1 + 0.2 * (L / 0.4);
        else {
          const T = 1.5;
          const ph = (time / T + 0.37) % 1;
          if (ph < 0.66) r = 0.12 + 0.18 * (ph / 0.66);
          else {
            r = 0.27;
            const tau = (ph - 0.66) * T;
            y -= 0.5 * 981 * tau * tau;
          }
        }
        const w = y > DROP0[1] - 0.5 ? 1 : 0;
        drop.position.set(DROP0[0] + J.x * w, y - r * 0.9 + J.y * w, DROP0[2] + J.z * w);
        const fall = DROP0[1] - y;
        drop.scale.set(r * 0.92, r * (1.15 + Math.min(4, fall * 0.02)), r * 0.92);
        drop.visible = y > 0.5;
      }
      const stainU = stain.material.uniforms;
      stainU.uGrow.value = L;
      stainU.uAmt.value = clamp01(P.xray) * smooth(0.05, 0.3, L);
      stain.visible = stainU.uAmt.value > 0.003;

      // the electrovalve: seen through the machine's glass corner (see), or cut open (cut)
      const cut = clamp01(P.cut);
      const see = clamp01(P.see);
      const vOn = see > 0.02 || cut > 0.02;
      valve.group.visible = vOn;
      if (vOn) {
        const cutting = cut > 0.02;
        valve.plusGlass.visible = !cutting && see > 0.02;
        valve.shell.uniforms.uAmount.value = see;
        valve.plusSolid.visible = cutting;
        valve.memFull.visible = !cutting;
        valve.memHalf.visible = cutting;
        valve.seatFull.visible = !cutting;
        valve.seatHalf.visible = cutting;
        valve.chamberWater.visible = cutting;
        valve.hoseCut.visible = cutting;
        // the −x halves lift away as the cut opens (up and out of the frame), the body's with them
        const e = smooth(0, 1, cut);
        valve.lift.visible = cutting && cut < 0.98;
        valve.lift.position.set(-3 * e, 34 * e, 0);
        valve.minus.visible = cut < 0.98;
        valve.minus.position.set(-3 * e, 34 * e, 0);
        // the clapet: open, the membrane 0.75 cm off its seat; shut, down on it
        valve.plunger.position.y = valve.seatTop + 0.12 + 0.75 * clamp01(P.valve);
      }

      // the streaks of the section's water
      const dt = time - lastT;
      if (dt > 0 && dt < 0.25) phase += P.flow * 21 * dt;
      else if (dt !== 0) phase = P.flow * 21 * time;
      phase %= 240;
      lastT = time;
      U.uPhase.value = phase;

      // the manometer
      gauge.group.visible = P.gauge > 0.01;
      if (gauge.group.visible) gauge.needle.rotation.z = (225 - 270 * clamp01(P.bar / GAUGE.max)) * DEG;

      // the front's light, where the front is on this file's stretches (67 → 72 is the anti-bélier's when fitted)
      const mine = live && P.cut < 0.5 && !(fitted > 0.5 && P.front > PATH.flex && P.front < PATH.tee) && (P.front >= PATH.inlet || vOn);
      if (mine) {
        const s = Math.min(PATH.len, P.front);
        at(s, fitted, P1);
        const w = s > PATH.tap ? weightOf(s) : 0;
        head.position.set(P1.x + J.x * w, P1.y + J.y * w, P1.z + J.z * w);
        at(Math.max(0, s - FRONT.len * 0.45), fitted, P1);
        tail.position.set(P1.x + J.x * w, P1.y + J.y * w, P1.z + J.z * w);
        const k = clamp01(P.surge);
        head.material.uniforms.uWorld.value = 2 + 2.6 * k;
        head.material.uniforms.uMin.value = 4 + 12 * k;
        tail.material.uniforms.uWorld.value = 2.6 + 2.4 * k;
        tail.material.uniforms.uMin.value = 4 + 10 * k;
        lightSprite(head, k * (1 + 0.9 * hot), px);
        lightSprite(tail, k * (1 + 0.5 * hot), px);
      } else {
        head.visible = false;
        tail.visible = false;
      }

      // THE KNOCK: the ring spreads from the contact and fades; the dust flies out, slows and falls (age = shock × 1.1 s)
      const age = P.shock ?? 0;
      const knocking = age > 0.001 && age < 0.999;
      ring.visible = burst.points.visible = knocking;
      if (knocking) {
        at(P.shockS ?? PATH.c1, fitted, KP);
        const e = 1 - Math.pow(1 - age, 3);
        ring.position.copy(KP);
        const ru = ring.material.uniforms;
        ru.uR.value = 0.8 + 7.5 * e;
        ru.uAmount.value = smooth(0, 0.03, age) * Math.pow(1 - age, 1.6);
        ru.uCore.value = smooth(0, 0.02, age) * (1 - smooth(0.02, 0.14, age));
        ru.uW.value = 0.07 + 0.1 * age;
        ru.uFocal.value = px;
        const bu = burst.uniforms;
        bu.uO.value.set(KP.x, KP.y, Math.min(KP.z + 0.9, -1.5));
        bu.uT.value = age * 1.1;
        bu.uA.value = smooth(0, 0.02, age) * Math.pow(1 - age, 1.1);
        bu.uFocal.value = px;
      }
      // the coil flashes veille as the valve snaps shut
      if (vOn && (P.zap ?? 0) > 0.002) {
        zapLight.position.set(VALVE.coil[0], VALVE.coil[1], VALVE.coil[2]);
        lightSprite(zapLight, P.zap, px);
      } else zapLight.visible = false;

      // the round trip: out (0 → 0.5), back (0.5 → 1)
      const tr = clamp01(P.trace);
      trace.visible = tr > 0.001 && tr < 0.999;
      if (trace.visible) {
        const hs = tr < 0.5 ? (PATH.len * tr) / 0.5 : PATH.len * (1 - (tr - 0.5) / 0.5);
        trace.geometry.instanceCount = Math.max(1, Math.floor(hs));
        under.geometry.instanceCount = trace.geometry.instanceCount;
        at(hs, 1, P1);
        traceHead.position.copy(P1);
        lightSprite(traceHead, 1, px);
      } else traceHead.visible = false;

      // the neighbour's line jumps by the same rule
      twin.visible = P.twin > 0.01;
      if (twin.visible) {
        const J2 = U2.uJolt.value;
        joltInto(J2, P.twin, time, 1.7);
        for (let i = 0; i < twinLine.collars.length; i++) {
          const c = twinLine.collars[i];
          c.m.position.set(c.base[0] + J2.x * c.w, c.base[1] + J2.y * c.w, c.base[2] + J2.z * c.w * 0.5);
        }
      }
    },
  };
}
