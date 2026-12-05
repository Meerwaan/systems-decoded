// DOSSIER 063 — Distributeur : THE STATION, aux rayons X. Centimetres, y up, the forecourt is y = 0 (plan.js SHOP …
// CASHIER). Brief: docs/063-decors.md § station.js. Journal: docs/journal/063-station.md.
//
//   buildStation() → { group, A, update(p, time, px) }
//   group   world coordinates (no transform of its own)
//   A       anchors (Object3D): walk (the hook's foot on the pavement) · counter (the counter top's centre) · change
//           (where the notes lie on it) · palm (your open palm's centre, facing up: world.js lays a note on it) ·
//           cashier (the cashier's hand) · till · canopy · road (the road's middle in front of the station) · smoke
//           (the smoke's root, at the fascia)
//   p = { shell, day, smoke, settle, palm, give, trace, flash? }
//     shell   the X-ray of the station: shop, glazing, canopy, pumps, road, lamps (0–1)
//     day     0 night (the canopy's lights, the lamps, nobody) · 1 a weekday by day (the like): switched on a cut only
//     smoke   the smoke of the blast in the air in front of the fascia: 0 none · 1 the full cloud, lit signal from below
//     settle  0 the cloud hangs (« avant que la fumée retombe ») → 1 come down, lying on the pavement, thinning
//     palm    your hand of glass over the counter, open, palm up (0 hidden → 1 there, still)
//     give    the like: the cashier's hand brings the change and tips it into your palm (0 → 1; the acts may loop it)
//     trace   the comment: a veille line of light from your palm back to the burst safe (0 → 1 drawn, a head ahead)
//     flash   (optional, facade.js's number) the blast's light: lights the smoke's belly and the pavement signal
//
// WHAT IT IS
//   · the shop: a low flat-roofed box of glass; its front wall (z −30 → 0) is a stone pier round the cash machine
//     (the hole of the fascia) and shopfront glazing on each side — mullions, a transom, a blank sign band, the closed
//     sliding doors. Inside, glass: low gondolas, a back row of fridges, the counter (a dark MATT solid top: the notes
//     read on it), the till (dark solid, its screen off), a change tray
//   · the pavement: a fine slab grid, the kerb. The forecourt: a looser grid; the canopy (a thin deck on four posts,
//     four ramps of ink light under it, their pool on the ground); two islands of two pumps (glass, nozzles hung);
//     an EMPTY totem (no brand, no price); the road along x (edges, a dashed centre line), lamps every 25 m with
//     their pools. Beyond, nothing solid: the night
//   · the smoke: ≈ 90 billowed puffs born on the sides of the fascia and over its hood — never in front of it on the
//     first frame, never on the cassettes' side low down (they show through the wall left of the fascia) — dark on
//     top, lit signal from underneath (the flash, then the glow that stays). `settle` brings them down onto the
//     pavement, wide and low, thinning
//   · your hand (palm up, fingers a little curled, the forearm leaving the frame) and the cashier's (it brings three
//     coins and tips them into yours): glass, modelled for the close-up (a cut palm, three bones a finger, a thumb)
//   · the trace: a veille line from your palm across the shop to the safe's back, a head of light running ahead
//   · the day: lamps and ramps off, the glass a little brighter, three glass customers far off in the aisles
import * as THREE from "three";
import { LineSegments2 } from "three/addons/lines/LineSegments2.js";
import { LineSegmentsGeometry } from "three/addons/lines/LineSegmentsGeometry.js";
import { BRAND } from "@kit/brand.js";
import { glass, asShell, solid, glow, setGlow, plate, chamfer, lathe, lineMat, fatLine, anchor, mergeGeometries } from "@kit/build3d.js";
import { makePool } from "@kit/atmo.js";
import { makeFigure } from "@kit/figure.js";
import { rng } from "@kit/rng.js";
import { dressStation } from "./habillage.js";
import { SHOP, CANOPY, ISLANDS, ROAD, WALK, COUNTER, TILL, CHANGE, PALM, CASHIER, FASCIA, SAFE } from "./plan.js";

const INK = new THREE.Color(BRAND.ink);
const SIGNAL = new THREE.Color(BRAND.signal);
const v3 = (c) => `vec3(${c.r.toFixed(4)}, ${c.g.toFixed(4)}, ${c.b.toFixed(4)})`;
const clamp01 = (x) => Math.min(1, Math.max(0, x));
const smooth = (a, b, x) => {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const lerp = (a, b, u) => a + (b - a) * u;
const DEG = Math.PI / 180;
const W = SHOP.wall;
const HOLE = { x: FASCIA.w / 2 + 4, y: FASCIA.y1 + FASCIA.hood }; // the hole of the cash machine in the front wall
const PIER = 120; // the stone pier round the machine: x −PIER → PIER

/* ───────────────────────────── shaders ───────────────────────────── */
const GRID_VS = /* glsl */ `
  varying vec3 vW;
  void main() { vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`;
// a floor drawn as a grid only (an X-ray set has no solid floor); lines melt to nothing before they would alias
const GRID_FS = /* glsl */ `
  uniform vec3 uColor; uniform float uAmount, uCell, uFade; uniform vec4 uRect; varying vec3 vW;
  void main() {
    vec2 g = vW.xz / uCell;
    vec2 fw = max(fwidth(g), vec2(1e-5));
    vec2 d = abs(fract(g - 0.5) - 0.5) / fw;
    vec2 l = (1.0 - smoothstep(0.9, 1.9, d)) * (1.0 - smoothstep(0.06, 0.26, fw));
    float e = smoothstep(uRect.x, uRect.x + uFade, vW.x) * smoothstep(uRect.z, uRect.z - uFade, vW.x)
            * smoothstep(uRect.y, uRect.y + uFade, vW.z) * smoothstep(uRect.w, uRect.w - uFade, vW.z);
    gl_FragColor = vec4(uColor * max(l.x, l.y) * e * uAmount, 1.0);
  }`;

// a light that has a place: a bright heart and a long soft tail (billboards, one per lamp)
const HALO_VS = /* glsl */ `
  attribute vec4 aC; uniform vec3 uOffset; uniform float uNear; varying vec2 vQ; varying float vK;
  void main() {
    vec4 mv = modelViewMatrix * vec4(aC.xyz + uOffset, 1.0);
    mv.xy += position.xy * aC.w;
    gl_Position = projectionMatrix * mv;
    vQ = position.xy;
    vK = smoothstep(uNear, uNear * 3.0, -mv.z); // a halo the lens comes close to fades: never a white bar over the frame
  }`;
const HALO_FS = /* glsl */ `
  uniform vec3 uColor; uniform float uAmount; varying vec2 vQ; varying float vK;
  void main() {
    float r = clamp(length(vQ), 0.0, 1.0);
    float a = pow(1.0 - r, 7.0) * 1.1 + pow(1.0 - r, 2.2) * 0.13;
    gl_FragColor = vec4(uColor * a * uAmount * vK, 1.0);
  }`;

const NOISE = /* glsl */ `
  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float vnoise(vec2 p) {
    vec2 i = floor(p); vec2 f = fract(p); f = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
  }`;

// THE SMOKE. Each puff: a billboard with its own slow life (it churns, turns, swells); `uSmoke` opens the cloud from
// its root and lifts it, `uSettle` brings each puff down to its own place on the pavement (wide, low, flattened).
// Two copies of the list (sorted by z one way and the other), the one that would draw near before far is dropped.
const PUFF_VS = /* glsl */ `
  uniform float uTime, uSmoke, uSettle, uOrder;
  uniform vec3 uRoot, uBlast;
  attribute vec4 aC;   // cloud centre xyz, radius
  attribute vec4 aP;   // seed, delay of its fall, lift (−1 low · 1 high), unused
  attribute vec4 aT;   // its place on the pavement xyz, unused
  varying vec2 vQ; varying vec4 vS;
  void main() {
    float fz = -viewMatrix[2][2];
    if (fz * uOrder > 0.0) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
    float sd = aP.x;
    float life = fract(sd * 7.31 + uTime * (0.05 + 0.04 * fract(sd * 13.7)));
    float R = aC.w;
    // the cloud: opened from its root, lifted, churning slowly upward (« en volutes lentes »)
    vec3 c = uRoot + (aC.xyz - uRoot) * (0.5 + 0.6 * uSmoke);
    c.y += (life - 0.5) * R * 0.55 + 26.0 * uSmoke * (0.5 + aP.z * 0.5);
    c.x += sin(uTime * 0.21 + sd * 40.0) * R * 0.12;
    // the fall: each puff its own delay; it comes down onto the pavement, spreads, flattens
    float f = smoothstep(aP.y, aP.y + 0.55, uSettle);
    c = mix(c, aT.xyz + vec3(sin(uTime * 0.13 + sd * 20.0) * 18.0, 0.0, 0.0), f);
    float amount = sqrt(clamp(sin(3.14159 * life), 0.0, 1.0)) * 0.55 + 0.45;
    amount *= smoothstep(0.02, 0.16, uSmoke) * (1.0 - 0.55 * f);
    float a = sd * 6.2832 + uTime * 0.07 * (fract(sd * 5.1) - 0.5);
    vec2 q = mat2(cos(a), sin(a), -sin(a), cos(a)) * position.xy;
    vec4 mv = modelViewMatrix * vec4(c, 1.0);
    float grow = (0.8 + 0.25 * life) * (0.75 + 0.35 * uSmoke);
    mv.xy += q * R * grow * vec2(1.0 + 0.7 * f, 1.0 - 0.45 * f);
    gl_Position = projectionMatrix * mv;
    vQ = position.xy;
    // near the blast, the belly takes its light; near the eye, a puff is gone (never a veil over the lens)
    // and only low down: what rises over the hood is dark (nothing bright in the title's slot)
    float near = exp(-length(c - uBlast) / 170.0) * (1.0 - smoothstep(120.0, 250.0, c.y));
    amount *= smoothstep(45.0, 150.0, -mv.z);
    // nothing lit in the top slot of the frame (y < 790 px): whatever the shot, the smoke up there stays dark
    float ndcY = gl_Position.y / max(gl_Position.w, 1e-3);
    float slot = 1.0 - smoothstep(0.02, 0.3, ndcY);
    vS = vec4(amount, near * slot, sd, mix(aP.z, -1.0, f) + 2.0 * (1.0 - slot));
    if (amount < 0.003) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
  }`;
const PUFF_FS = /* glsl */ `
  ${NOISE}
  uniform float uTime, uGlow, uAmount, uDay;
  varying vec2 vQ; varying vec4 vS;
  void main() {
    float r = length(vQ);
    vec2 w = vQ * 1.7 + vec2(vS.z * 31.0, uTime * 0.05);
    float nn = 0.55 * vnoise(w) + 0.3 * vnoise(w * 2.3 + 7.1) + 0.15 * vnoise(w * 5.1 - 3.3);
    float en = r + 0.5 * (nn - 0.5) + 0.14 * (vnoise(w * 7.3 + 1.7) - 0.5);
    float a = (1.0 - smoothstep(0.5, 0.86, en)) * vS.x * uAmount;
    if (a < 0.004) discard;
    a = min(a, 0.9);
    float up = clamp(0.5 + 0.55 * vQ.y + 0.3 * vS.w, 0.0, 1.0);
    float under = clamp(0.25 - 0.85 * vQ.y - 0.35 * vS.w, 0.0, 1.0);
    float rim = smoothstep(0.35, 0.8, en);
    vec3 col = mix(vec3(0.010, 0.010, 0.012), vec3(0.06, 0.062, 0.066), uDay) * (0.5 + nn);
    // a faint grey on the tops: the volume reads against the black, never bright
    col += ${v3(INK)} * 0.035 * up * up * (0.5 + 0.7 * nn);
    // the blast's light on the belly: signal from underneath, strongest near the fascia (the flash, the glow that stays)
    float lit = uGlow * (0.18 * step(0.0, -vS.w + 0.6) + 0.82 * vS.y);
    col += ${v3(SIGNAL)} * lit * (under * (0.45 + 0.75 * nn) + 0.35 * rim * (1.0 - up)) * 1.2;
    col = min(col, vec3(2.6));
    gl_FragColor = vec4(col, a);
  }`;

/* ───────────────────────────── helpers ───────────────────────────── */
const boxGeo = (x0, x1, y0, y1, z0, z1) => {
  const g = new THREE.BoxGeometry(Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(z1 - z0));
  g.translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
  g.deleteAttribute("uv");
  return g;
};
const cylGeo = (x, z, r, y0, y1, seg = 16) => {
  const g = new THREE.CylinderGeometry(r, r, y1 - y0, seg);
  g.translate(x, (y0 + y1) / 2, z);
  g.deleteAttribute("uv");
  return g;
};

/** Fine ink lines (segments), pixel-wide but never under 2 px. */
function lineSet() {
  const a = [];
  const seg = (x1, y1, z1, x2, y2, z2) => a.push(x1, y1, z1, x2, y2, z2);
  const poly = (pts, closed = false) => {
    for (let i = 0; i < pts.length - 1; i++) seg(...pts[i], ...pts[i + 1]);
    if (closed) seg(...pts[pts.length - 1], ...pts[0]);
  };
  const boxE = (x0, x1, y0, y1, z0, z1) => {
    for (const y of [y0, y1]) poly([[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]], true);
    for (const [x, z] of [[x0, z0], [x1, z0], [x1, z1], [x0, z1]]) seg(x, y0, z, x, y1, z);
  };
  const done = (width, opacity, color = BRAND.ink, fog = true) => {
    const geo = new LineSegmentsGeometry();
    geo.setPositions(a);
    const obj = new LineSegments2(geo, lineMat(color, width, { opacity, fog }));
    obj.renderOrder = 2;
    obj.frustumCulled = false;
    obj.userData.base = opacity;
    return obj;
  };
  return { a, seg, poly, boxE, done };
}

function gridPlane(rect, cell, fade, y = 0.3) {
  const [x0, z0, x1, z1] = rect;
  const geo = new THREE.PlaneGeometry(x1 - x0, z1 - z0).rotateX(-Math.PI / 2).translate((x0 + x1) / 2, y, (z0 + z1) / 2);
  const mat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { uColor: { value: INK.clone() }, uAmount: { value: 1 }, uCell: { value: cell }, uFade: { value: fade }, uRect: { value: new THREE.Vector4(x0, z0, x1, z1) } },
    vertexShader: GRID_VS, fragmentShader: GRID_FS,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.renderOrder = 1;
  return mesh;
}

function haloSet(list, color, near = 0) {
  const geo = new THREE.InstancedBufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3));
  geo.setIndex([0, 1, 2, 0, 2, 3]);
  geo.setAttribute("aC", new THREE.InstancedBufferAttribute(new Float32Array(list.flat()), 4));
  geo.instanceCount = list.length;
  const mat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { uColor: { value: new THREE.Color(color) }, uAmount: { value: 1 }, uOffset: { value: new THREE.Vector3() }, uNear: { value: near } },
    vertexShader: HALO_VS, fragmentShader: HALO_FS,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.frustumCulled = false;
  mesh.renderOrder = 7;
  return mesh;
}

/* ───────────────────────────── a hand, for the close-up ─────────────────────────────
   Its frame (the kit's idiom, figure.js): the wrist at the origin, the fingers along +z, the palm toward −y; `t` the
   thumb's side (±x). Built still: open, every joint a little bent. The caller turns it palm up. */
const HAND = { thick: 2.6, outline: [[-3.0, -0.3], [3.2, -0.3], [4.3, 5.6], [3.9, 8.5], [1.0, 9.0], [-1.2, 8.8], [-3.9, 7.8], [-4.1, 5.0]] };
const FINGERS = [
  { x: 3.0, z: 8.9, bones: [3.9, 2.4, 2.0], r: 0.9, fan: 3 },
  { x: 1.0, z: 9.3, bones: [4.3, 2.7, 2.1], r: 0.93, fan: 1 },
  { x: -1.0, z: 9.0, bones: [4.0, 2.5, 2.0], r: 0.88, fan: -4 },
  { x: -2.95, z: 8.2, bones: [3.1, 1.9, 1.8], r: 0.78, fan: -6 },
];
const CURL = [0.42, 0.58, 0.42]; // « doigts légèrement repliés »
const UPV = new THREE.Vector3(0, 1, 0);

function taper(r0, r1, len) {
  const arc = (r, y, from) => Array.from({ length: 9 }, (_, i) => [Math.max(0.001, r * Math.cos((from + i * 11.25) * DEG)), y + r * Math.sin((from + i * 11.25) * DEG)]);
  return lathe([...arc(r0, -len / 2, -90), ...arc(r1, len / 2, 0)], 24);
}
function capsuleBetween(parent, mat, r, a, b, meshes) {
  const len = a.distanceTo(b);
  const m = new THREE.Mesh(new THREE.CapsuleGeometry(r, len, 5, 14), mat);
  m.position.copy(a).add(b).multiplyScalar(0.5);
  m.quaternion.setFromUnitVectors(UPV, new THREE.Vector3().subVectors(b, a).normalize());
  parent.add(m);
  meshes.push(m);
  return m;
}
function makeHand(mat, t = 1, { curl = 1, fore = 30, droop = 0.22 } = {}) {
  const group = new THREE.Group();
  const meshes = [];
  const loop = HAND.outline.map(([x, z]) => [t * x, z]);
  const palmGeo = plate(chamfer([loop.at(-1), ...loop, loop[0]], 1.5, 4).slice(1, -1), HAND.thick, { bevel: 1.1, round: 3 })
    .rotateX(Math.PI / 2)
    .translate(0, HAND.thick / 2, 0);
  const pa = palmGeo.attributes.position;
  for (let i = 0; i < pa.count; i++) pa.setY(i, pa.getY(i) * (1 - 0.2 * clamp01(pa.getZ(i) / 9)));
  const palm = new THREE.Mesh(palmGeo, mat);
  group.add(palm);
  meshes.push(palm);
  const ball = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), mat); // the ball of the thumb
  ball.scale.set(2.2, 1.5, 3.1);
  ball.position.set(t * 2.6, -0.9, 3.7);
  group.add(ball);
  meshes.push(ball);
  const a = new THREE.Vector3();
  const b = new THREE.Vector3();
  for (const f of FINGERS) {
    let bent = 0;
    const fan = f.fan * DEG * t;
    a.set(t * f.x, 0.35, f.z);
    for (let i = 0; i < 3; i++) {
      bent += CURL[i] * curl;
      b.set(Math.sin(fan) * Math.cos(bent), -Math.sin(bent), Math.cos(fan) * Math.cos(bent)).multiplyScalar(f.bones[i]).add(a);
      capsuleBetween(group, mat, f.r * (1 - 0.09 * i), a, b, meshes);
      a.copy(b);
    }
  }
  // the thumb, open beside the palm (it lies out to its side, a little under it)
  a.set(t * 3.4, -1.1, 3.0);
  const dirs = [[0.62, -0.3, 0.72, 3.6, 1.18], [0.32, -0.42, 0.85, 3.0, 1.04], [0.1, -0.5, 0.86, 2.5, 0.94]];
  for (const [dx, dy, dz, len, r] of dirs) {
    b.set(t * dx, dy * curl, dz).normalize().multiplyScalar(len).add(a);
    capsuleBetween(group, mat, r, a, b, meshes);
    a.copy(b);
  }
  // the forearm: from the wrist back along −z, narrowing to the wrist, its far end dropping (the elbow is lower)
  if (fore > 0) {
    const g = taper(2.8, 3.9, fore).rotateX(-Math.PI / 2).translate(0, -0.2, -fore / 2 - 0.6);
    const arm = new THREE.Mesh(g, mat);
    arm.rotation.x = droop; // pivot at the wrist: the far end goes toward the back of the hand (+y here), down once turned palm up
    group.add(arm);
    meshes.push(arm);
  }
  return { group, meshes };
}
/** A hand turned palm up, its PALM CENTRE at the origin of the returned group; fingers along +z of that group. */
function palmUp(mat, t, o) {
  const hand = makeHand(mat, t, o);
  const flip = new THREE.Group();
  flip.rotation.z = Math.PI; // palm up (the thumb changes side: t is given for the turned hand)
  hand.group.position.z = -4.6;
  flip.add(hand.group);
  const outer = new THREE.Group();
  outer.rotation.order = "YXZ";
  outer.add(flip);
  return { group: outer, meshes: hand.meshes };
}

/* ───────────────────────────── the smoke ───────────────────────────── */
const ROOT = [0, 110, 20];
const BLAST = [0, FASCIA.cashY, 8];
function smokeList() {
  const R = rng(63063);
  const L = []; // [x, y, z, r, seed, delay, lift, tx, ty, tz]
  const fall = (side, x) => [side * (60 + Math.abs(x) * 0.6 + 330 * R()), 6 + 20 * R(), 25 + 255 * R()];
  // the +x side (seen beside the fascia, over the pavement): the bulk of the cloud, low ones lit hardest
  for (let i = 0; i < 40; i++) {
    const x = 100 + 210 * Math.pow(R(), 0.8), y = 12 + 250 * R(), z = 8 + 150 * R();
    L.push([x, y, z, 30 + 36 * R(), R(), 0.5 * R(), y / 130 - 1, ...fall(1, x)]);
  }
  // the −x side: kept clear of the cassettes (they show through the wall just left of the fascia, low): far out, or high
  for (let i = 0; i < 26; i++) {
    const high = R() < 0.45;
    const x = high ? -(95 + 120 * R()) : -(165 + 190 * R());
    const y = high ? 165 + 110 * R() : 12 + 220 * R();
    const z = 4 + 40 * R();
    L.push([x, y, z, 28 + 32 * R(), R(), 0.5 * R(), y / 130 - 1, ...fall(-1, x)]);
  }
  // over the hood: torn upward, held under the roof (never into the title's slot)
  for (let i = 0; i < 22; i++) {
    const x = -50 + 190 * R(), y = 228 + 70 * R(), z = 2 + 70 * R();
    L.push([x, y, z, 30 + 28 * R(), R(), 0.35 * R(), 1, ...fall(x < 40 ? -1 : 1, x)]);
  }
  return L;
}
function buildSmoke() {
  const list = smokeList();
  const uniforms = {
    uTime: { value: 0 }, uSmoke: { value: 0 }, uSettle: { value: 0 }, uGlow: { value: 0 }, uAmount: { value: 1 }, uDay: { value: 0 },
    uRoot: { value: new THREE.Vector3(...ROOT) }, uBlast: { value: new THREE.Vector3(...BLAST) },
  };
  const meshes = [1, -1].map((order) => {
    const sorted = list.slice().sort((a, b) => order * (a[2] - b[2]));
    const geo = new THREE.InstancedBufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3));
    geo.setIndex([0, 1, 2, 0, 2, 3]);
    const C = new Float32Array(sorted.length * 4), P = new Float32Array(sorted.length * 4), T = new Float32Array(sorted.length * 4);
    sorted.forEach((s, i) => {
      C.set([s[0], s[1], s[2], s[3]], i * 4);
      P.set([s[4], s[5], s[6], 0], i * 4);
      T.set([s[7], s[8], s[9], 0], i * 4);
    });
    geo.setAttribute("aC", new THREE.InstancedBufferAttribute(C, 4));
    geo.setAttribute("aP", new THREE.InstancedBufferAttribute(P, 4));
    geo.setAttribute("aT", new THREE.InstancedBufferAttribute(T, 4));
    geo.instanceCount = sorted.length;
    const mat = new THREE.ShaderMaterial({
      uniforms: { ...uniforms, uOrder: { value: order } },
      vertexShader: PUFF_VS, fragmentShader: PUFF_FS, transparent: true, depthWrite: false, fog: false,
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.frustumCulled = false;
    mesh.renderOrder = 6;
    return mesh;
  });
  return { meshes, uniforms };
}

/** The station glass fades when the lens is in or near the safe (VIEW.slot, VIEW.climax): seen from there, its huge
 *  panes veiled the whole frame in milky white. World-space box of the safe, so VIEW.vault (≈ 160 cm off) keeps it. */
const safeFaded = new WeakSet();
function safeFade(mat, near = 95) {
  if (safeFaded.has(mat) || !mat.fragmentShader || !mat.fragmentShader.includes("if (uAmount < 0.003) discard;")) return mat;
  safeFaded.add(mat);
  mat.uniforms.uSafeC = { value: new THREE.Vector3((SAFE.x0 + SAFE.x1) / 2, (SAFE.y0 + SAFE.y1) / 2, (SAFE.z0 + SAFE.z1) / 2) };
  mat.uniforms.uSafeH = { value: new THREE.Vector3((SAFE.x1 - SAFE.x0) / 2, (SAFE.y1 - SAFE.y0) / 2, (SAFE.z1 - SAFE.z0) / 2) };
  mat.uniforms.uSafeNear = { value: near };
  mat.fragmentShader = mat.fragmentShader
    .replace("void main() {", "uniform vec3 uSafeC; uniform vec3 uSafeH; uniform float uSafeNear;\nvoid main() {")
    .replace("if (uAmount < 0.003) discard;", "if (uAmount < 0.003) discard;\n        float safeK = smoothstep(uSafeNear, uSafeNear + 50.0, length(max(abs(cameraPosition - uSafeC) - uSafeH, 0.0)));\n        if (safeK < 0.01) discard;")
    .replace("gl_FragColor = vec4(uColor * light", "gl_FragColor = vec4(uColor * light * safeK");
  return mat;
}

/* ───────────────────────────── the station ───────────────────────────── */
export function buildStation() {
  const group = new THREE.Group();
  const glassMats = []; // every X-ray glass: faded with `shell`
  const lineObjs = []; //  every line set: faded with `shell`
  const shell = (geos, mat, order) => {
    const mesh = new THREE.Mesh(mergeGeometries(geos), mat);
    asShell(mesh, order);
    group.add(mesh);
    glassMats.push(safeFade(mat));
    return mesh;
  };
  const addLines = (obj) => (group.add(obj), lineObjs.push(obj), obj);

  /* ── the shop ── */
  const shopGlass = glass(BRAND.ink, { base: 0, rim: 0.09, power: 3.2, edge: 0.11, through: 0.08 });
  const shopGeos = [];
  const shopL = lineSet();
  const shopFine = lineSet();
  const { x0: SX0, x1: SX1, z0: SZ0, h: SH } = SHOP;
  // back, sides, roof
  shopGeos.push(boxGeo(SX0, SX1, 0, SH, SZ0, SZ0 + 20), boxGeo(SX0, SX0 + 20, 0, SH, SZ0, -W), boxGeo(SX1 - 20, SX1, 0, SH, SZ0, -W));
  shopGeos.push(boxGeo(SX0, SX1, SH - 18, SH, SZ0, 0));
  shopL.boxE(SX0, SX1, 0, SH, SZ0, 0);
  // the roof's parapet edge, a second line just under the top (the slab reads as a thickness)
  shopL.poly([[SX0, SH - 18, 0], [SX1, SH - 18, 0], [SX1, SH - 18, SZ0]]);
  // the front: the stone pier round the machine, pierced by the hole of the fascia
  shopGeos.push(boxGeo(-PIER, -HOLE.x, 0, SH - 18, -W, 0), boxGeo(HOLE.x, PIER, 0, SH - 18, -W, 0), boxGeo(-HOLE.x, HOLE.x, HOLE.y, SH - 18, -W, 0));
  shopL.boxE(-PIER, PIER, 0, SH - 18, -W, 0);
  shopL.poly([[-HOLE.x, 0, 0.2], [-HOLE.x, HOLE.y, 0.2], [HOLE.x, HOLE.y, 0.2], [HOLE.x, 0, 0.2]]);
  shopFine.poly([[-HOLE.x, 0, -W], [-HOLE.x, HOLE.y, -W], [HOLE.x, HOLE.y, -W], [HOLE.x, 0, -W]]);
  for (const x of [-HOLE.x, HOLE.x]) shopFine.seg(x, HOLE.y, 0, x, HOLE.y, -W);
  // the shopfront glazing on each side: a plinth, mullions, a transom, the blank sign band, panes
  const DOOR = { x0: -500, x1: -300 };
  for (const [a, b] of [[SX0 + 20, -PIER], [PIER, SX1 - 20]]) {
    shopGeos.push(boxGeo(a, b, 0, 34, -W, 0)); // plinth
    shopGeos.push(boxGeo(a, b, 262, 272, -W, 0)); // transom
    shopGeos.push(boxGeo(a, b, 300, SH - 18, -W, 0)); // sign band (blank: no brand, no price)
    shopL.poly([[a, 34, 0], [b, 34, 0]]);
    shopL.poly([[a, 262, 0], [b, 262, 0]]);
    shopL.poly([[a, 300, 0], [b, 300, 0]]);
    shopFine.poly([[a, 272, 0], [b, 272, 0]]);
    const n = Math.max(1, Math.round((b - a) / 170));
    for (let i = 0; i <= n; i++) {
      const x = a + ((b - a) * i) / n;
      if (x > DOOR.x0 - 30 && x < DOOR.x1 + 30 && i > 0 && i < n) continue;
      shopGeos.push(boxGeo(x - 4, x + 4, 34, 300, -W, 0));
      shopL.seg(x, 34, 0, x, 300, 0);
    }
    shopGeos.push(boxGeo(a, b, 34, 262, -16, -14)); // the panes
  }
  // the sliding doors, closed: two leaves meeting in the middle, their track box
  shopGeos.push(boxGeo(DOOR.x0 - 8, DOOR.x0, 34, 262, -W, 0), boxGeo(DOOR.x1, DOOR.x1 + 8, 34, 262, -W, 0));
  shopL.seg(DOOR.x0, 0, 0, DOOR.x0, 262, 0);
  shopL.seg(DOOR.x1, 0, 0, DOOR.x1, 262, 0);
  const mid = (DOOR.x0 + DOOR.x1) / 2;
  shopFine.boxE(DOOR.x0 + 4, mid - 1, 2, 250, -9, -5);
  shopFine.boxE(mid + 1, DOOR.x1 - 4, 2, 250, -9, -5);
  shopGeos.push(boxGeo(DOOR.x0, DOOR.x1, 250, 262, -12, 2));
  const shopMesh = shell(shopGeos, shopGlass, 20);
  addLines(shopL.done(2, 0.5, BRAND.ink, false));
  addLines(shopFine.done(2, 0.24, BRAND.ink, false));

  /* ── inside: gondolas, fridges, the counter's body (glass, drawn before the shop's shell) ── */
  const inGlass = glass(BRAND.ink, { base: 0, rim: 0.1, power: 2.8, edge: 0.12, through: 0.06 });
  const inGeos = [];
  const inL = lineSet();
  for (const [x, z] of [[120, -520], [380, -520], [120, -760], [380, -760], [-120, -760]]) {
    inGeos.push(boxGeo(x - 100, x + 100, 0, 140, z - 30, z + 30));
    inL.boxE(x - 100, x + 100, 0, 140, z - 30, z + 30);
    for (const y of [45, 92]) inL.poly([[x - 100, y, z + 30], [x + 100, y, z + 30]]);
  }
  inGeos.push(boxGeo(-560, 560, 0, 205, SZ0 + 20, SZ0 + 95)); // the fridges along the back
  inL.boxE(-560, 560, 0, 205, SZ0 + 20, SZ0 + 95);
  for (let x = -560; x <= 560; x += 140) inL.seg(x, 0, SZ0 + 95, x, 205, SZ0 + 95);
  const { x0: CX0, x1: CX1, z0: CZ0, z1: CZ1, h: CH } = COUNTER;
  inGeos.push(boxGeo(CX0, CX1, 0, CH - 4, CZ0, CZ1)); // the counter's body
  inL.boxE(CX0, CX1, 0, CH - 4, CZ0, CZ1);
  inL.poly([[CX0, 10, CZ1], [CX1, 10, CZ1]]);
  const inMesh = shell(inGeos, inGlass, 14);
  addLines(inL.done(2, 0.28, BRAND.ink, false));

  /* ── the counter top, the till, the change tray (SOLID: the notes read on a dark matt ground) ── */
  const topM = solid(0x17191b, { rough: 0.95 });
  topM.userData.finish = false; // a matt ground: no hand marks for the notes to sit on
  const top = new THREE.Mesh(boxGeo(CX0 - 4, CX1 + 4, CH - 4, CH, CZ0 - 2, CZ1 + 5), topM);
  top.receiveShadow = true;
  group.add(top);
  const tillM = solid(0x2a2d30, { rough: 0.6 });
  const tillDarkM = solid(0x0d0e10, { rough: 0.35 });
  const [TX, TY, TZ] = TILL;
  const tillGeos = [boxGeo(TX - 22, TX + 22, TY, TY + 9, TZ - 17, TZ + 17)]; // the drawer
  const stand = boxGeo(TX - 3, TX + 3, TY + 9, TY + 26, TZ - 10, TZ - 6);
  const till = new THREE.Mesh(mergeGeometries([...tillGeos, stand]), tillM);
  till.castShadow = true;
  group.add(till);
  const screen = new THREE.Mesh(new THREE.BoxGeometry(30, 20, 1.6), tillDarkM); // its screen, off, turned to the cashier
  screen.position.set(TX, TY + 34, TZ - 9);
  screen.rotation.x = 0.28;
  screen.rotation.y = Math.PI;
  group.add(screen);
  const trayM = solid(0x23262a, { rough: 0.7 });
  const tray = new THREE.Mesh(new THREE.CylinderGeometry(9, 7.5, 1.4, 40), trayM);
  tray.position.set(-250, CH + 0.7, -372);
  group.add(tray);
  const solidL = lineSet();
  solidL.boxE(CX0 - 4, CX1 + 4, CH - 4, CH, CZ0 - 2, CZ1 + 5);
  solidL.boxE(TX - 22, TX + 22, TY, TY + 9, TZ - 17, TZ + 17);
  solidL.poly([[TX - 21, TY + 4.5, TZ + 17.1], [TX + 21, TY + 4.5, TZ + 17.1]]); // the drawer's seam
  const sc = [TX, TY + 34, TZ - 9];
  const c28 = Math.cos(0.28) * 10, s28 = Math.sin(0.28) * 10;
  solidL.poly([[sc[0] - 15, sc[1] - c28, sc[2] + s28 - 0.9], [sc[0] + 15, sc[1] - c28, sc[2] + s28 - 0.9], [sc[0] + 15, sc[1] + c28, sc[2] - s28 - 0.9], [sc[0] - 15, sc[1] + c28, sc[2] - s28 - 0.9]], true);
  addLines(solidL.done(2, 0.32, BRAND.ink, false));

  /* ── floors: grids only ── */
  const walkGrid = gridPlane([SX0 - 400, 0, SX1 + 400, WALK.z1 - 15], 60, 260, 0.25);
  const courtGrid = gridPlane([-1700, WALK.z1, 1700, ROAD.z0 - 20], 120, 500, 0.35);
  const shopGrid = gridPlane([SX0 + 20, SZ0 + 20, SX1 - 20, -W], 60, 60, 0.3);
  group.add(walkGrid, courtGrid, shopGrid);
  // the kerb: its glass, its two edges (the line that runs off along the pavement)
  const kerbGlass = glass(BRAND.ink, { base: 0, rim: 0.12, power: 2.6, edge: 0.16 });
  const kerbMesh = shell([boxGeo(SX0 - 900, SX1 + 900, 0, WALK.kerb, WALK.z1 - 16, WALK.z1)], kerbGlass, 21);
  const kerbL = lineSet();
  kerbL.seg(SX0 - 900, WALK.kerb, WALK.z1 - 16, SX1 + 900, WALK.kerb, WALK.z1 - 16);
  kerbL.seg(SX0 - 900, WALK.kerb, WALK.z1, SX1 + 900, WALK.kerb, WALK.z1);
  kerbL.seg(SX0 - 900, 0.3, WALK.z1, SX1 + 900, 0.3, WALK.z1);
  kerbL.seg(SX0 - 900, 0.4, 0.5, SX1 + 900, 0.4, 0.5); // the wall's foot
  addLines(kerbL.done(2, 0.42));

  /* ── the forecourt: canopy, islands, pumps, totem ── */
  const courtGlass = glass(BRAND.ink, { base: 0, rim: 0.11, power: 2.8, edge: 0.14, through: 0.06 });
  const courtGeos = [];
  const courtL = lineSet();
  const { x0: KX0, x1: KX1, z0: KZ0, z1: KZ1, h: KH, deck: KD } = CANOPY;
  courtGeos.push(boxGeo(KX0, KX1, KH, KH + KD, KZ0, KZ1));
  courtL.boxE(KX0, KX1, KH, KH + KD, KZ0, KZ1);
  courtL.poly([[KX0, KH + KD * 0.62, KZ1], [KX1, KH + KD * 0.62, KZ1]]);
  const posts = [];
  for (const [ix, iz] of ISLANDS) {
    courtGeos.push(boxGeo(ix - 200, ix + 200, 0, 16, iz - 60, iz + 60)); // the island's curb
    courtL.boxE(ix - 200, ix + 200, 0, 16, iz - 60, iz + 60);
    for (const sx of [-170, 170]) {
      courtGeos.push(cylGeo(ix + sx, iz, 14, 16, KH, 20));
      courtL.seg(ix + sx - 14, 16, iz, ix + sx - 14, KH, iz);
      courtL.seg(ix + sx + 14, 16, iz, ix + sx + 14, KH, iz);
      posts.push([ix + sx, iz]);
    }
    for (const px of [-80, 80]) {
      const x = ix + px;
      courtGeos.push(boxGeo(x - 38, x + 38, 16, 180, iz - 24, iz + 24)); // the pump
      courtGeos.push(boxGeo(x - 30, x + 30, 182, 200, iz - 18, iz + 18)); // its head
      courtL.boxE(x - 38, x + 38, 16, 180, iz - 24, iz + 24);
      courtL.boxE(x - 22, x + 22, 120, 150, iz + 24, iz + 25); // its screen (blank)
      for (const s of [-1, 1]) {
        // a nozzle hung in its holster on each face, its hose looping down
        const zf = iz + s * 25;
        courtGeos.push(boxGeo(x + 14, x + 26, 92, 126, zf - s * 1, zf + s * 7));
        const hose = [];
        for (let k = 0; k <= 10; k++) {
          const u = k / 10;
          hose.push([x + 20 - 34 * u, 120 - 78 * Math.sin(Math.PI * u) + 40 * u, zf + s * (7 + 6 * Math.sin(Math.PI * u))]);
        }
        courtL.poly(hose);
      }
    }
  }
  // the totem: an empty slab by the road (no brand, no price)
  courtGeos.push(boxGeo(780, 900, 0, 620, 1860, 1890));
  courtL.boxE(780, 900, 0, 620, 1860, 1890);
  courtL.boxE(790, 890, 330, 600, 1890, 1891);
  const courtMesh = shell(courtGeos, courtGlass, 22);
  addLines(courtL.done(2, 0.4));

  // the canopy's ramps of light (ink), and their pool on the forecourt
  const rampM = glow(BRAND.ink, 1.2);
  const rampGeos = [];
  for (const z of [780, 980, 1220, 1420]) rampGeos.push(boxGeo(KX0 + 60, KX1 - 60, KH - 2, KH, z - 3, z + 3));
  const ramps = new THREE.Mesh(mergeGeometries(rampGeos), rampM);
  group.add(ramps);
  const canopyPool = makePool({ radius: 900, color: BRAND.ink });
  canopyPool.mesh.position.set(0, 0.5, (KZ0 + KZ1) / 2);
  canopyPool.mesh.scale.set(1, 0.75, 1);
  group.add(canopyPool.mesh);

  /* ── the road and its lamps ── */
  const roadL = lineSet();
  roadL.seg(ROAD.x0, 0.4, ROAD.z0, ROAD.x1, 0.4, ROAD.z0);
  roadL.seg(ROAD.x0, 0.4, ROAD.z1, ROAD.x1, 0.4, ROAD.z1);
  const roadDash = lineSet();
  const zc = (ROAD.z0 + ROAD.z1) / 2;
  for (let x = ROAD.x0; x < ROAD.x1; x += 900) {
    roadDash.seg(x, 0.5, zc - 6, x + 400, 0.5, zc - 6);
    roadDash.seg(x, 0.5, zc + 6, x + 400, 0.5, zc + 6);
  }
  const lampZ = ROAD.z0 - 40;
  const lampHeads = [];
  for (let x = ROAD.x0; x <= ROAD.x1; x += ROAD.lampEvery) {
    roadL.seg(x, 0, lampZ, x, ROAD.lampH, lampZ);
    roadL.seg(x, ROAD.lampH, lampZ, x, ROAD.lampH, lampZ + 160);
    lampHeads.push([x, ROAD.lampH - 6, lampZ + 160]);
  }
  addLines(roadL.done(2, 0.36));
  addLines(roadDash.done(2, 0.3));
  const headM = glow(BRAND.ink, 2.6);
  const heads = new THREE.Mesh(mergeGeometries(lampHeads.map(([x, y, z]) => boxGeo(x - 30, x + 30, y - 4, y + 4, z - 12, z + 12))), headM);
  group.add(heads);
  const lampHalo = haloSet(lampHeads.map(([x, y, z]) => [x, y - 8, z, 120]), BRAND.ink, 400);
  group.add(lampHalo);
  const lampPools = lampHeads.map(([x, , z]) => {
    const pool = makePool({ radius: 520, color: BRAND.ink });
    pool.mesh.position.set(x, 0.6, z);
    group.add(pool.mesh);
    return pool;
  });

  /* ── the smoke, and the blast's light on the pavement ── */
  const smoke = buildSmoke();
  for (const m of smoke.meshes) group.add(m);
  const blastPool = makePool({ radius: 340, color: BRAND.signal });
  blastPool.mesh.position.set(0, 0.8, 70);
  blastPool.mesh.scale.set(1.4, 0.9, 1);
  group.add(blastPool.mesh);

  /* ── your hand, the cashier's, the coins ── */
  const handGlass = glass(BRAND.ink, { base: 0, rim: 0.32, power: 2.4, edge: 0.42, spec: 0.55, through: 0.12 });
  const cashGlass = glass(BRAND.ink, { base: 0, rim: 0.28, power: 2.4, edge: 0.36, spec: 0.45, through: 0.1 });
  const you = palmUp(handGlass, 1, { fore: 32, droop: 0.2 });
  // the palm centre just under the note world.js lays on A.palm (note at +0.6); fingers toward the cashier
  const toCash = new THREE.Vector3(CASHIER[0] - PALM[0], 0, CASHIER[2] - PALM[2]).normalize();
  you.group.position.set(PALM[0], PALM[1] - 0.85, PALM[2]);
  you.group.rotation.y = Math.atan2(toCash.x, toCash.z);
  you.group.rotation.x = -0.08; // the fingers a little up: an open hand held out
  asShell(you.meshes, 12);
  group.add(you.group);
  glassMats.push(handGlass);

  const cash = palmUp(cashGlass, 1, { fore: 24, droop: 0.3, curl: 1.15 });
  asShell(cash.meshes, 11);
  group.add(cash.group);
  const coinM = solid(0x9a958b, { rough: 0.38, metal: 0.45 });
  const coinGeo = new THREE.CylinderGeometry(1.25, 1.25, 0.22, 32);
  const COIN_ON = [[-0.8, 1.55, 6.8], [1.3, 1.6, 8.2], [0.2, 1.75, 10.0]]; // on the cashier's fingers (its frame)
  const carried = COIN_ON.map(([x, y, z]) => {
    const m = new THREE.Mesh(coinGeo, coinM);
    m.position.set(x, y, z);
    m.rotation.x = 0.12;
    cash.group.add(m);
    return m;
  });
  const free = COIN_ON.map(() => {
    const m = new THREE.Mesh(coinGeo, coinM);
    m.visible = false;
    group.add(m);
    return m;
  });
  const coinEdge = lineSet();
  coinEdge.poly(Array.from({ length: 25 }, (_, i) => [1.26 * Math.cos((i / 24) * Math.PI * 2), 0.12, 1.26 * Math.sin((i / 24) * Math.PI * 2)]));
  for (const m of [...carried, ...free]) m.add(coinEdge.done(2, 0.5, BRAND.ink, false));
  // the cashier's path: from CASHIER, fingers toward you, to just over your fingers, where it tips the coins out
  const dirC = new THREE.Vector3(PALM[0] - CASHIER[0], 0, PALM[2] - CASHIER[2]).normalize();
  // plan.js puts CASHIER 1.6 m from your palm: no arm reaches that far over a counter. The hand starts on the same line,
  // 85 cm from your palm at most (over the counter, the cashier's side); A.cashier is put there
  const START = new THREE.Vector3(...PALM).addScaledVector(dirC, -Math.min(85, Math.hypot(CASHIER[0] - PALM[0], CASHIER[2] - PALM[2])));
  START.y = CASHIER[1] + 4;
  const END = new THREE.Vector3(PALM[0], PALM[1] + 10, PALM[2]).addScaledVector(dirC, -17);
  const yawC = Math.atan2(dirC.x, dirC.z);
  const poseCash = (g) => {
    const go = smooth(0.0, 0.7, g);
    const tip = smooth(0.66, 0.84, g);
    cash.group.position.lerpVectors(START, END, go);
    cash.group.position.y += 5 * Math.sin(Math.PI * go) + 3 * tip;
    cash.group.rotation.set(0.32 * tip, yawC, -0.14 * tip);
  };
  // where each coin leaves the fingers (computed once, at the moment of the tip) and where it lands (on the note)
  const RELEASE = 0.78;
  poseCash(RELEASE);
  cash.group.updateMatrix();
  const from = COIN_ON.map(([x, y, z]) => new THREE.Vector3(x, y, z).applyMatrix4(cash.group.matrix));
  const to = [[-1.6, 0, 1.2], [1.4, 0, -0.6], [0.1, 0, 2.6]].map(([x, , z]) => new THREE.Vector3(PALM[0] + x, PALM[1] + 0.95, PALM[2] + z));

  /* ── the trace: your palm → across the shop → the safe's back ── */
  const curve = new THREE.CatmullRomCurve3(
    [[PALM[0], PALM[1] + 2, PALM[2]], [-410, 132, -305], [-300, 150, -250], [-170, 140, -190], [-70, 108, -140], [-12, 76, -118], [0, 60, SAFE.z0]].map((p) => new THREE.Vector3(...p)),
    false, "centripetal",
  );
  const N = 180;
  const pts = curve.getSpacedPoints(N - 1).map((v) => [v.x, v.y, v.z]);
  const PTS = new Float32Array(pts.flat());
  const traceLine = fatLine(pts, { color: BRAND.veille, width: 3.2, hdr: 1.3 });
  traceLine.frustumCulled = false;
  group.add(traceLine);
  const HOT = 26; // the bright stretch just behind the head
  const hot = fatLine(pts.slice(0, HOT + 1), { color: BRAND.veille, width: 5, hdr: 2.2 });
  hot.frustumCulled = false;
  group.add(hot);
  const hotArr = hot.geometry.attributes.instanceStart.data.array;
  const hotBuf = hot.geometry.attributes.instanceStart.data;
  const traceHead = haloSet([[0, 0, 0, 9]], BRAND.veille);
  const safeGlow = haloSet([[0, 60, SAFE.z0 - 1, 30]], BRAND.veille);
  group.add(traceHead, safeGlow);

  /* ── the day: a few customers of glass, far off in the aisles ── */
  const customers = [[-150, -640, 1.2], [250, -640, -2.2], [460, -880, 2.6]].map(([x, z, ry]) => {
    const f = makeFigure({ shell: true, glassK: 0.7 });
    f.ghost(true);
    f.group.position.set(x, 0, z);
    f.group.rotation.y = ry;
    f.group.visible = false;
    group.add(f.group);
    return f;
  });

  const dressP = { shell: 1, day: 0 };
  const dress = dressStation(); group.add(dress.group);
  // (dress.update reuses one object: no allocation per frame)
  /* ── anchors ── */
  const A = {
    walk: anchor(group, 0, 0, 200),
    counter: anchor(group, (CX0 + CX1) / 2, CH, (CZ0 + CZ1) / 2),
    change: anchor(group, ...CHANGE),
    palm: anchor(group, ...PALM),
    cashier: anchor(group, START.x, START.y, START.z), // where the cashier's hand starts (see START)
    till: anchor(group, ...TILL),
    canopy: anchor(group, 0, KH, (KZ0 + KZ1) / 2),
    road: anchor(group, 0, 0, zc),
    smoke: anchor(group, 0, FASCIA.cashY, 40),
  };

  const tmp = new THREE.Vector3();
  return {
    group, A, smoke, you, cash,
    update(p, time, px) {
      const sh = clamp01(p.shell);
      group.visible = sh > 0.001;
      if (!group.visible) return;
      const day = clamp01(p.day);
      dressP.shell = sh; dressP.day = day; dress.update(dressP, time, px);
      const night = 1 - day;
      const gain = sh * (1 + 0.35 * day);
      for (let i = 0; i < glassMats.length; i++) glassMats[i].uniforms.uAmount.value = gain;
      for (let i = 0; i < lineObjs.length; i++) lineObjs[i].material.opacity = lineObjs[i].userData.base * sh * (1 + 0.3 * day);
      walkGrid.material.uniforms.uAmount.value = 0.2 * gain;
      courtGrid.material.uniforms.uAmount.value = 0.12 * gain;
      shopGrid.material.uniforms.uAmount.value = 0.09 * gain;
      // the lights of the night
      setGlow(rampM, 1.2 * night * sh);
      ramps.visible = night * sh > 0.01;
      setGlow(headM, 2.6 * night * sh);
      heads.visible = ramps.visible;
      lampHalo.material.uniforms.uAmount.value = 0.8 * night * sh;
      canopyPool.uniforms.uAmount.value = 0.32 * night * sh;
      for (let i = 0; i < lampPools.length; i++) lampPools[i].uniforms.uAmount.value = 0.3 * night * sh;

      // the smoke, and its light
      const sm = clamp01(p.smoke), st = clamp01(p.settle), fl = clamp01(p.flash ?? 0);
      const glowK = 0.75 * sm * (1 - 0.55 * st) + 1.5 * fl;
      const u = smoke.uniforms;
      u.uTime.value = time;
      u.uSmoke.value = sm;
      u.uSettle.value = st;
      u.uGlow.value = glowK;
      u.uAmount.value = sh;
      u.uDay.value = day;
      smoke.meshes[0].visible = smoke.meshes[1].visible = sm > 0.01;
      blastPool.uniforms.uAmount.value = sh * (0.1 * sm * (1 - 0.4 * st) + 0.55 * fl);
      blastPool.mesh.visible = blastPool.uniforms.uAmount.value > 0.002;

      // your hand
      const pk = clamp01(p.palm);
      handGlass.uniforms.uAmount.value = pk * (1 + 0.2 * day);
      you.group.visible = pk > 0.002;
      // the cashier's hand and the coins
      const g = clamp01(p.give);
      cash.group.visible = g > 0.001;
      cashGlass.uniforms.uAmount.value = smooth(0.0, 0.08, g) * (1 + 0.2 * day);
      poseCash(g);
      for (let i = 0; i < 3; i++) {
        const k = smooth(RELEASE + 0.035 * i, RELEASE + 0.035 * i + 0.11, g);
        carried[i].visible = g > 0.001 && k <= 0;
        const c = free[i];
        c.visible = k > 0;
        if (k > 0) {
          c.position.lerpVectors(from[i], to[i], k);
          c.position.y += 2.2 * Math.sin(Math.PI * k) * (1 - k);
          c.rotation.set(0.12 * (1 - k) + 0.6 * Math.sin(5 * k + i) * (1 - k), i, 0);
        }
      }

      // the trace
      const tr = clamp01(p.trace);
      const on = tr > 0.001 && sh > 0.01;
      traceLine.visible = hot.visible = traceHead.visible = on;
      safeGlow.visible = on && tr > 0.96;
      if (on) {
        const f = tr * (N - 1);
        const i = Math.min(N - 2, Math.floor(f));
        const w = f - i;
        traceLine.geometry.instanceCount = Math.max(1, i);
        tmp.set(lerp(PTS[i * 3], PTS[i * 3 + 3], w), lerp(PTS[i * 3 + 1], PTS[i * 3 + 4], w), lerp(PTS[i * 3 + 2], PTS[i * 3 + 5], w));
        traceHead.material.uniforms.uOffset.value.copy(tmp);
        traceHead.material.uniforms.uAmount.value = 1.4 * sh;
        traceLine.material.opacity = 0.75 * sh;
        // the hot stretch: the HOT segments that end at the head (written in place, no allocation)
        const j0 = Math.max(0, i - HOT);
        for (let s = 0; s < HOT; s++) {
          const a = Math.min(i, j0 + s), b = Math.min(i, j0 + s + 1);
          hotArr[s * 6] = PTS[a * 3]; hotArr[s * 6 + 1] = PTS[a * 3 + 1]; hotArr[s * 6 + 2] = PTS[a * 3 + 2];
          if (b === i) { hotArr[s * 6 + 3] = tmp.x; hotArr[s * 6 + 4] = tmp.y; hotArr[s * 6 + 5] = tmp.z; }
          else { hotArr[s * 6 + 3] = PTS[b * 3]; hotArr[s * 6 + 4] = PTS[b * 3 + 1]; hotArr[s * 6 + 5] = PTS[b * 3 + 2]; }
        }
        hotBuf.needsUpdate = true;
        hot.material.opacity = sh * (1 - 0.6 * smooth(0.96, 1, tr));
        safeGlow.material.uniforms.uAmount.value = sh * smooth(0.96, 1, tr) * (0.9 + 0.1 * Math.sin(time * 2.2));
      }

      // the day's customers
      for (let i = 0; i < customers.length; i++) {
        customers[i].group.visible = day > 0.5;
        if (day > 0.5) customers[i].body.uniforms.uAmount.value = 0.55 * sh;
      }
    },
  };
}
