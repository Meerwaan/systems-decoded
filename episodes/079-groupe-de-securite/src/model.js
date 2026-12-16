// DOSSIER 079 — THE SYSTEM: the safety group (groupe de sécurité 3/4"), its hose and its funnel-trap. Solid brass, at true
// size (≈ 22 cm across with its tap). docs/079-decors.md « model.js » says what to build; docs/journal/079-model.md the why.
//
// What it is, along the water's path (−x → +x), in the GROUP frame (plan.js GROUP: origin = the middle of the tee, y up,
// z toward the camera):
//   · the ROBINET: a quarter-turn ball valve screwed on the inlet — its male thread and hex (the network's side), the
//     ball inside (its bore along x: open), the black butterfly handle toward +z
//   · the CLAPET: a white non-return cartridge in the body's inlet bore — its cage, its seat, its disc, its little spring
//   · the TEE and the RISER, up to the union under the tank
//   · the SOUPAPE: the tank's water comes in by a side port into a CHIMNEY whose lip is the seat; the valve DISC (the heart,
//     polished steel on a black rubber face) sits on it, the SPRING above it in the CAP, the black MANETTE hinged on the
//     cap's top; what passes the seat falls into the ring around the chimney and down the NOZZLE, straight underneath
//   · the HOSE (translucent PVC, Ø 16) from the nozzle to 5.5 cm over the FUNNEL-TRAP (white): the drop is SEEN falling
// `section` cuts the valve open by a quarter (the quarter slides off and fades, the cut faces are paler); the line (tap,
// clapet chamber, tee, riser) opens the same way on max(section, flow, back) — the stream and the backflow are seen IN it.
//
//   buildSystem() → { root, parts, A, update(P, time, px) }
//   parts   body robinet clapet cap ressort disque manette nozzle hose funnel — each with ITS OWN materials
//   A       robinet clapet soupape ressort manette nozzle hoseEnd funnel
//   P       bench explode section lever lift bar flow back jet drop drip bead tartre lit litRobinet litClapet litSoupape mood
//   update  allocates nothing.
import * as THREE from "three";
import { toCreasedNormals } from "three/addons/utils/BufferGeometryUtils.js";
import { BRAND } from "@kit/brand.js";
import { solid, glow, setGlow, anchor, box, cyl, lathe, plate, chamfer, edgesOf, makePart, addMesh, setPartOpacity } from "@kit/build3d.js";
import { GROUP, HOSE, FUNNEL, BENCH } from "./plan.js";

const Q = Math.PI / 2;
const TAU = Math.PI * 2;
const clamp01 = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);
const settle = (u) => 1 - Math.pow(1 - clamp01(u), 3); // power3.out
const smooth = (a, b, x) => {
  const u = clamp01((x - a) / (b - a));
  return u * u * (3 - 2 * u);
};
const v2 = (pts) => pts.map(([r, y]) => new THREE.Vector2(r, y));
const closed = (pts) => [...pts, pts[0]];
const creased = (g) => toCreasedNormals(g, (40 * Math.PI) / 180);

const VX = GROUP.soupape.x; //   the valve's axis
const SEAT = GROUP.soupape.seat; // 1.5: the chimney's lip
const DISC_TOP = 2.05; //        the disc's top (the spring sits on it)
const CAP_IN = 8.6; //           the cap's inner top (the spring's other end)
const LIFT = 0.55; //            the disc's travel, wide open (exaggerated ×2.5 so it reads)
const FLOOR = -BENCH.lift; //    the bench's floor in the GROUP frame
const WATER = -0.7; //           the funnel's water, under its rim
const VEILLE = new THREE.Color(BRAND.veille);
const VHDR = new THREE.Color(BRAND.veille).multiplyScalar(1.6);
const BULB_DIR = new THREE.Vector3(-60, 164, 69).normalize(); // the bare bulb, seen from the group (plan.js BULB)

/** The exploded view: each part leaves along ITS assembly axis, outside → heart, 0.08 apart (docs/079-decors.md). */
// On the bench the funnel is not there (it belongs to the room's drain): the exploded group alone, wider than tall, so it
// fills ≥ 60 % of the width inside the 440–1160 band (pass 2: the funnel on the floor made it 40 cm tall).
const EXPLODE = {
  robinet: { dir: [-8.5, 0, 0], delay: 0.0, spinX: -1 }, // unscrews off the inlet (one turn about the line), to the left
  manette: { dir: [0, 9.5, 0], delay: 0.08 }, //  off the cap, up (its pin pulled: it clears the cap's top by 0.6)
  clapet: { dir: [-4.4, 0, 0], delay: 0.16 }, // slides out of the inlet bore, after the stop valve
  cap: { dir: [0, 8.9, 0], delay: 0.24, spinY: 1 }, // the bonnet unscrews (one turn about its axis) up…
  ressort: { dir: [0, 2.6, 0], delay: 0.32 }, // …the spring comes out of it…
  disque: { dir: [0, 2.2, 0], delay: 0.4 }, //  …and the valve disc, the HEART, last, just over its seat
};
/** The bench: a workbench (établi) whose top runs under the line, its end short of the valve — the nozzle and the hose's
 *  stub hang over its edge; the group lies on a folded rag. TOP clears the tap's handle when it spins off (r 3.6). */
const ETABLI = { top: -3.65, thick: 4.5, x0: -34, x1: 2.6, z0: -9.2, z1: 4.6 };
const HOSE_B = [HOSE.bench[0], -7.6, HOSE.bench[2]]; // the stub: 1.6 cm past the nozzle (plan's −9 made the group too tall)
const SPAN = 0.5;

/* ── water: running (the stream, the hose, the valve's sheet) and still (the drop, its crown) ── */
function runningWater(color, { k = 1.1, period = 2.4, speed = 8, len = 10, axis = 0, double = false, sparse = 0, lanes = 0 } = {}) {
  return new THREE.ShaderMaterial({
    side: double ? THREE.DoubleSide : THREE.FrontSide,
    uniforms: {
      uColor: { value: new THREE.Color(color) }, uK: { value: k }, uFill: { value: 1 }, uTime: { value: 0 },
      uSpeed: { value: speed }, uPeriod: { value: period }, uLen: { value: len }, uAxis: { value: axis }, uShrink: { value: 0 }, uSparse: { value: sparse }, uLanes: { value: lanes },
    },
    vertexShader: /* glsl */ `
      uniform float uShrink, uAxis; varying float vS; varying float vO; varying vec3 vN; varying vec3 vV;
      void main() {
        vec3 p = position - normal * uShrink;
        vS = uAxis < 0.5 ? uv.x : 1.0 - uv.y;
        vO = uAxis < 0.5 ? uv.y : uv.x;
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor; uniform float uK, uFill, uTime, uSpeed, uPeriod, uLen, uSparse, uLanes;
      varying float vS; varying float vO; varying vec3 vN; varying vec3 vV;
      void main() {
        if (vS > uFill) discard;
        float st = fract((vS * uLen - uTime * uSpeed) / max(uPeriod, 0.01));
        float band = smoothstep(0.0, 0.18, st) * (1.0 - smoothstep(0.42, 0.7, st));
        // sparse: only the streaks are drawn — water seen THROUGH, never a slab
        if (uSparse > 0.5 && band < 0.4) discard;
        // lanes: filets that run along the flow (a sheet falling), not rings across it
        if (uLanes > 0.5 && abs(fract(vO * uLanes + 0.13 * floor(vS * uLen / uPeriod)) - 0.5) < 0.3) discard;
        float f = clamp(1.0 - abs(dot(normalize(vN), normalize(vV))), 0.0, 1.0);
        gl_FragColor = vec4(uColor * uK * (0.38 + 0.36 * band + 0.45 * f * f), 1.0);
      }`,
  });
}
/** A water drop: dark and clear, a bright rim, the bulb mirrored on it, the light focused through it on the far side. */
function dropMaterial(base = 0.12) {
  return new THREE.ShaderMaterial({
    uniforms: { uInk: { value: new THREE.Color(BRAND.ink) }, uWarm: { value: new THREE.Color(0xffc98c) }, uL: { value: BULB_DIR }, uK: { value: 1 }, uB: { value: base } },
    vertexShader: /* glsl */ `
      varying vec3 vN; varying vec3 vV;
      void main() {
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uInk, uWarm, uL; uniform float uK, uB; varying vec3 vN; varying vec3 vV;
      void main() {
        vec3 N = normalize(vN); vec3 V = normalize(vV);
        vec3 L = normalize((viewMatrix * vec4(uL, 0.0)).xyz);
        float f = clamp(1.0 - abs(dot(N, V)), 0.0, 1.0);
        float rl = clamp(dot(reflect(-V, N), L), 0.0, 1.0);
        float spec = pow(rl, 22.0) + 0.22 * pow(rl, 4.0); // the bulb mirrored: a warm point and its soft sheen
        float glint = pow(clamp(dot(N, -L) * 0.8 + dot(N, V) * 0.3, 0.0, 1.0), 5.0);
        vec3 col = vec3(0.035, 0.05, 0.06) + uInk * (uB + 0.85 * pow(f, 2.2) + 0.5 * glint) + uWarm * 2.8 * spec;
        gl_FragColor = vec4(col * uK, 1.0);
      }`,
  });
}

/* ── a coil spring whose length changes without allocating: only the y of its vertices is rewritten (069's) ── */
function makeSpring(mat, { r, wire, turns, dead }) {
  const N = Math.round(turns * 40);
  const M = 10;
  const count = (N + 1) * (M + 1);
  const pos = new Float32Array(count * 3);
  const nor = new Float32Array(count * 3);
  const frac = new Float32Array(count);
  const dy = new Float32Array(count);
  for (let i = 0; i <= N; i++) {
    const t = (i / N) * turns;
    const th = t * TAU;
    const u = clamp01((t - dead) / (turns - 2 * dead));
    for (let j = 0; j <= M; j++) {
      const ph = (j / M) * TAU;
      const k = i * (M + 1) + j;
      const rr = r + wire * Math.cos(ph);
      pos[k * 3] = rr * Math.cos(th);
      pos[k * 3 + 2] = rr * Math.sin(th);
      nor[k * 3] = Math.cos(ph) * Math.cos(th);
      nor[k * 3 + 1] = Math.sin(ph);
      nor[k * 3 + 2] = Math.cos(ph) * Math.sin(th);
      frac[k] = u + (t < dead ? (t / dead) * 0.012 : t > turns - dead ? -((turns - t) / dead) * 0.012 : 0);
      dy[k] = wire * Math.sin(ph);
    }
  }
  const index = [];
  for (let i = 0; i < N; i++) {
    for (let j = 0; j < M; j++) {
      const a = i * (M + 1) + j;
      const b = a + M + 1;
      index.push(a, b, a + 1, b, b + 1, a + 1);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  geo.setAttribute("normal", new THREE.BufferAttribute(nor, 3));
  geo.setIndex(index);
  const mesh = new THREE.Mesh(geo, mat);
  mesh.frustumCulled = false;
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  let lastB = NaN;
  let lastT = NaN;
  return {
    mesh,
    set(bot, top) {
      if (bot === lastB && top === lastT) return;
      lastB = bot;
      lastT = top;
      const span = Math.max(0.1, top - bot - 2 * wire);
      for (let k = 0; k < count; k++) pos[k * 3 + 1] = bot + wire + frac[k] * span + dy[k];
      geo.attributes.position.needsUpdate = true;
    },
  };
}

/** A lumpy ring of scale (deterministic: no random). */
function crustRing(R, r) {
  const g = new THREE.TorusGeometry(R, r, 12, 48);
  const p = g.attributes.position;
  const n = g.attributes.normal;
  for (let i = 0; i < p.count; i++) {
    const a = Math.atan2(p.getY(i), p.getX(i));
    const b = Math.atan2(n.getZ(i), Math.hypot(n.getX(i), n.getY(i)));
    const k = 0.22 * r * (Math.sin(7 * a + 1.3) * Math.cos(3 * b) + 0.6 * Math.sin(13 * a + 2 * b));
    p.setXYZ(i, p.getX(i) + n.getX(i) * k, p.getY(i) + n.getY(i) * k, p.getZ(i) + n.getZ(i) * k);
  }
  g.computeVertexNormals();
  return g.rotateX(Q);
}

export function buildSystem() {
  const root = new THREE.Group();
  root.name = "groupe";

  /* ── materials: brass in three shades, steel, black, white — every part its own ── */
  const polished = () => { const m = solid(0xd6b268, { rough: 0.28, metal: 0.5, coat: 0.18, coatRough: 0.3 }); m.userData.finish = false; return m; };
  const satin = () => solid(0xc6a15b, { rough: 0.44, metal: 0.45 });
  const hexBrass = () => solid(0xb99553, { rough: 0.42, metal: 0.45 });
  const threadBrass = () => solid(0xa9864a, { rough: 0.4, metal: 0.45 });
  const cutFace = () => { const m = solid(0xf0dca6, { rough: 0.5, metal: 0.25, double: true }); m.userData.finish = false; return m; };
  const steel = () => solid(0xb7bec4, { rough: 0.38, metal: 0.4 });
  const black = () => solid(0x23272a, { rough: 0.58 }); // matt: a coat catches the rim light and reads as a neon edge
  const white = () => solid(0xe6e3da, { rough: 0.5 });
  const EDGE = { edgeColor: 0x1d2226, edgeOpacity: 0.5, edgeWidth: 1.8 };

  const parts = {};
  const P = (name) => (parts[name] = makePart(name));

  /* ── the cut: three quarters + two pale cut faces + the quarter that slides off ── */
  const cuts = { run: { q: [], full: [], open: [] }, valve: { q: [], full: [], open: [] } };
  const quarters = new Map();
  const quarterOf = (part, cut, axis, mk) => {
    const key = `${part.name}-${cut}-${axis}`;
    if (!quarters.has(key)) {
      const qp = makePart(`${part.name}Q`);
      part.add(qp);
      const s = Math.SQRT1_2;
      cuts[cut].q.push({ qp, dir: axis === "x" ? [0, s, s] : [-s, 0, s] });
      quarters.set(key, { qp, mat: mk() });
    }
    return quarters.get(key);
  };
  /** A turned piece (profile [r, along] points, a closed outline). axis "x": along the line; "y": standing. */
  function turned(part, profile, mk, o = {}) {
    const { axis = "y", at = [0, 0, 0], cut = null, bevel = 0.05, seg = 96, mat = mk() } = o;
    const rot = axis === "x" ? [0, 0, -Q] : [0, 0, 0];
    const ring = closed(profile);
    if (!cut) return addMesh(part, lathe(ring, seg, { bevel, round: 2 }), mat, { pos: at, rot, ...EDGE });
    const prof = closed(bevel ? chamfer(profile.concat([profile[0]]), bevel, 2).slice(0, -1) : profile);
    const main = addMesh(part, creased(new THREE.LatheGeometry(v2(prof), (seg * 3) / 4, 0, 3 * Q)), mat, { pos: at, rot, edges: false });
    const shape = new THREE.Shape(v2(profile));
    const face = o.face ?? cutFace();
    addMesh(part, new THREE.ShapeGeometry(shape).rotateY(-Q), face, { pos: at, rot, edges: false });
    addMesh(part, new THREE.ShapeGeometry(shape).rotateY(Math.PI), face, { pos: at, rot, edges: false });
    const eo = { color: EDGE.edgeColor, width: EDGE.edgeWidth, opacity: EDGE.edgeOpacity };
    const full = edgesOf(new THREE.LatheGeometry(v2(ring), seg), eo);
    const open = edgesOf(new THREE.LatheGeometry(v2(ring), (seg * 3) / 4, 0, 3 * Q), eo);
    main.add(full, open);
    part.userData.part.mats.add(full.material).add(open.material);
    cuts[cut].full.push(full);
    cuts[cut].open.push(open);
    const q = quarterOf(part, cut, axis, mk);
    addMesh(q.qp, creased(new THREE.LatheGeometry(v2(prof), seg / 4, -Q, Q)), q.mat, { pos: at, rot, edges: false });
    return main;
  }

  /* ── the ROBINET: thread, hex, the ball valve's body (cut with the line), the ball, the stem, the butterfly ── */
  const robinet = P("robinet");
  const RX = GROUP.robinet.x; // −7
  const thread = [[0.95, -11], [1.24, -11]];
  for (let y = -10.95; y < -10.2; y += 0.18) thread.push([1.24, y], [1.34, y + 0.09]);
  thread.push([1.24, -10.1], [0.95, -10.1], [0.95, -11]);
  addMesh(robinet, lathe(thread, 64, { crease: 30 }), threadBrass(), { rot: [0, 0, -Q], edges: false });
  addMesh(robinet, cyl(1.98, 0.9, 0.1, 6), hexBrass(), { pos: [-9.65, 0, 0], rot: [0, 0, -Q], ...EDGE });
  const robMat = () => solid(0xcfab62, { rough: 0.32, metal: 0.5, coat: 0.12, coatRough: 0.35 });
  turned(robinet, [[0.95, -9.2], [1.7, -9.2], [1.85, -9.0], [2.1, RX - 1.4], [2.1, RX + 0.9], [1.85, -5.6], [1.75, -5.6],
    [1.75, -4.75], [1.35, -4.75], [1.35, RX - 1.5], [0.95, RX - 1.5]], robMat, { axis: "x", cut: "run" });
  // the ball: chrome, its bore along x (open)
  const ball = [[0.6, -1.09]];
  for (let i = 1; i < 12; i++) { const x = -1.09 + (2.18 * i) / 12; ball.push([Math.sqrt(1.5625 - x * x), x]); }
  ball.push([0.6, 1.09]);
  addMesh(robinet, lathe(closed(ball), 64), solid(0xd9dde0, { rough: 0.22, metal: 0.45 }), { pos: [RX, 0, 0], rot: [0, 0, -Q], ...EDGE });
  addMesh(robinet, cyl(0.42, 1.3, 0.06), steel(), { pos: [RX, 0, 2.4], rot: [Q, 0, 0], ...EDGE });
  const wing = new THREE.Shape(v2([[-2.25, -0.6], [-0.6, -0.38], [0.6, -0.38], [2.25, -0.6], [2.42, 0], [2.25, 0.6], [0.6, 0.38],
    [-0.6, 0.38], [-2.25, 0.6], [-2.42, 0]]));
  const handleMat = black();
  addMesh(robinet, plate(wing, 0.5, { bevel: 0.14 }), handleMat, { pos: [RX, 0, 2.95] });
  addMesh(robinet, cyl(0.68, 0.7, 0.12), handleMat, { pos: [RX, 0, 3.2], rot: [Q, 0, 0] });

  /* ── the BODY: the inlet hex, the clapet chamber, the tee, the riser (cut with the line) ── */
  const body = P("body");
  addMesh(body, cyl(1.98, 0.8, 0.1, 6), hexBrass(), { pos: [-4.35, 0, 0], rot: [0, 0, -Q], ...EDGE });
  const bodyMat = polished();
  turned(body, [[1.3, -3.95], [1.7, -3.95], [1.7, -1.4], [1.5, -1.1], [1.5, 2.95], [1.0, 2.95], [1.0, -1.2], [1.3, -1.2]],
    polished, { axis: "x", cut: "run", mat: bodyMat });
  turned(body, [[1.0, 1.25], [1.78, 1.25], [1.78, 4.3], [1.0, 4.3]], polished, { cut: "run", mat: bodyMat });
  addMesh(body, cyl(1.95, 1.0, 0.1, 6), hexBrass(), { pos: [0, 4.8, 0], ...EDGE });
  const riserThread = [[0.95, 5.3], [1.24, 5.3]];
  for (let y = 5.35; y < 6.85; y += 0.18) riserThread.push([1.24, y], [1.34, y + 0.09]);
  riserThread.push([1.24, 7], [0.95, 7], [0.95, 5.3]);
  addMesh(body, lathe(riserThread, 64, { crease: 30 }), threadBrass(), { edges: false });
  // the valve's housing, its chimney (the seat) and the port that feeds it: the SOUPAPE's own brass (litSoupape)
  const valveMat = polished();
  const valveFace = cutFace();
  turned(body, [[0.5, -2.6], [1.1, -2.6], [2.2, -1.7], [2.2, 1.4], [2.4, 1.55], [2.4, 2.0], [1.85, 2.0], [1.85, -1.2], [0.5, -2.1]],
    polished, { at: [VX, 0, 0], cut: "valve", mat: valveMat, face: valveFace });
  turned(body, [[0.001, -0.9], [1.15, -0.9], [1.15, 1.3], [1.0, SEAT], [0.85, SEAT], [0.85, -0.55], [0.001, -0.55]],
    polished, { at: [VX, 0, 0], cut: "valve", mat: valveMat, face: valveFace });
  turned(body, [[0.38, 2.9], [0.62, 2.9], [0.62, 4.0], [0.38, 4.0]], polished, { axis: "x", cut: "valve", mat: valveMat, face: valveFace });

  /* ── the NOZZLE (the discharge, straight down) and the hose clamp ── */
  const nozzle = P("nozzle");
  const nozMat = polished();
  turned(nozzle, [[0.42, -5.8], [0.6, -5.8], [0.74, -5.1], [0.62, -5.0], [0.62, -2.55], [0.42, -2.55]], polished,
    { at: [VX, 0, 0], cut: "valve", mat: nozMat, face: valveFace });
  addMesh(nozzle, lathe(closed([[0.8, -4.45], [0.92, -4.45], [0.92, -3.95], [0.8, -3.95]]), 48, { bevel: 0.03 }), steel(), { pos: [VX, 0, 0], ...EDGE });
  // the scale inside the nozzle (seen in the section)
  const crustMat = solid(0xf3efe4, { rough: 0.97 });
  crustMat.userData.finish = false;
  const crustIn = [];
  for (let i = 0; i <= 10; i++) crustIn.push([0.16 + 0.07 * Math.sin(i * 2.3), -2.6 - (3.2 * i) / 10]);
  const nozCrust = addMesh(nozzle, lathe(closed([crustIn[crustIn.length - 1], [0.41, -5.8], [0.41, -2.6], ...crustIn]), 48), crustMat, { pos: [VX, 0, 0], edges: false });

  /* ── the CLAPET: a white cartridge in the inlet bore ── */
  const clapet = P("clapet");
  const clMat = white();
  addMesh(clapet, lathe(closed([[0.95, -0.2], [1.22, -0.2], [1.22, 0.2], [0.95, 0.2]]), 48, { bevel: 0.04 }), clMat, { pos: [-4.5, 0, 0], rot: [0, 0, -Q], ...EDGE });
  addMesh(clapet, lathe(closed([[0.6, -0.18], [1.22, -0.18], [1.22, 0.18], [0.6, 0.18]]), 48, { bevel: 0.04 }), clMat, { pos: [-2.35, 0, 0], rot: [0, 0, -Q], ...EDGE });
  for (let i = 0; i < 4; i++) {
    const a = Q / 2 + i * Q;
    addMesh(clapet, box(1.85, 0.24, 0.24, 0.06), clMat, { pos: [-3.42, 1.08 * Math.sin(a), 1.08 * Math.cos(a)], ...EDGE });
  }
  addMesh(clapet, box(0.16, 2.1, 0.22, 0.05), clMat, { pos: [-1.32, 0, 0], ...EDGE });
  addMesh(clapet, box(0.16, 0.22, 2.1, 0.05), clMat, { pos: [-1.32, 0, 0], ...EDGE });
  const clDisc = new THREE.Group();
  clapet.add(clDisc);
  const clDiscMesh = addMesh(clapet, cyl(0.92, 0.26, 0.06), clMat, { pos: [-2.0, 0, 0], rot: [0, 0, -Q], ...EDGE });
  const clRubber = addMesh(clapet, cyl(0.84, 0.08, 0.02), black(), { pos: [-2.16, 0, 0], rot: [0, 0, -Q], edges: false });
  clDisc.add(clDiscMesh, clRubber);
  const clRing = new THREE.Mesh(new THREE.TorusGeometry(0.92, 0.07, 8, 40).rotateY(Q), glow(BRAND.veille, 0));
  clRing.position.x = -2.0;
  clDisc.add(clRing);
  const clSpringMat = steel();
  const clSpring = makeSpring(clSpringMat, { r: 0.42, wire: 0.06, turns: 3.5, dead: 0.5 });
  const clSpringPivot = new THREE.Group();
  clSpringPivot.rotation.z = -Q; // its y runs along +x
  clSpringPivot.add(clSpring.mesh);
  clapet.add(clSpringPivot);
  clapet.userData.part.mats.add(clSpringMat);

  /* ── the CAP (cut with the valve), its hinge lugs and pin ── */
  const cap = P("cap");
  const capMat = satin();
  turned(cap, [[1.42, 2.0], [2.32, 2.0], [2.32, 3.3], [1.85, 3.6], [1.85, CAP_IN + 0.1], [1.3, 9.45], [0.3, 9.45], [0.3, CAP_IN], [1.42, CAP_IN]],
    satin, { at: [VX, 0, 0], cut: "valve", mat: capMat });
  const [HX, HY] = GROUP.manette.hinge;
  for (const z of [-0.78, 0.78]) addMesh(cap, box(1.2, 2.3, 0.3, 0.08), capMat, { pos: [HX + 0.45, 9.35, z], ...EDGE });
  addMesh(cap, cyl(0.17, 1.95, 0.03), steel(), { pos: [HX, HY, 0], rot: [Q, 0, 0], ...EDGE });

  /* ── the DISC (the heart: polished steel on black rubber) and the SPRING ── */
  const disque = P("disque");
  addMesh(disque, cyl(1.24, 0.18, 0.04), black(), { pos: [VX, SEAT + 0.09, 0], ...EDGE });
  const discMat = solid(0xe6e9eb, { rough: 0.26, metal: 0.4 });
  addMesh(disque, cyl(1.32, 0.37, 0.07), discMat, { pos: [VX, SEAT + 0.36, 0], ...EDGE });
  addMesh(disque, cyl(0.55, 0.42, 0.06), discMat, { pos: [VX, DISC_TOP + 0.21, 0], ...EDGE });
  const ressort = P("ressort");
  const springMat = steel();
  const spring = makeSpring(springMat, { r: 1.0, wire: 0.14, turns: 8, dead: 0.8 });
  spring.mesh.position.x = VX;
  ressort.add(spring.mesh);
  ressort.userData.part.mats.add(springMat);
  ressort.userData.part.meshes.push(spring.mesh);

  /* ── the MANETTE: black, hinged on the cap; lifted, it lifts the disc ── */
  const manette = P("manette");
  const pivot = new THREE.Group();
  pivot.position.set(HX, HY, 0);
  manette.add(pivot);
  const lever = new THREE.Shape();
  lever.moveTo(0, -0.5);
  lever.lineTo(GROUP.manette.len - 0.6, -0.3);
  lever.absarc(GROUP.manette.len - 0.5, 0, 0.34, -Q, Q, false);
  lever.lineTo(0, 0.5);
  lever.absarc(0, 0, 0.5, Q, 3 * Q, false);
  const leverMesh = addMesh(manette, plate(lever, 1.1, { bevel: 0.14 }), black(), { pos: [0, 0, -0.55] });
  pivot.add(leverMesh);

  /* ── the HOSE (translucent PVC) and the water in it ── */
  const hose = P("hose");
  const hoseMat = solid(0xc2cdcb, { rough: 0.2, opacity: 0.36, coat: 0.4 });
  hoseMat.userData.finish = false;
  const sceneCurve = new THREE.CatmullRomCurve3([[VX, -3.6, 0], [VX, -6.5, 0], [5.5, -12, 0.9], [6.6, -19, 2.2], [7.6, -26, 3.5],
    [HOSE.end[0], -30.5, HOSE.end[2]], HOSE.end].map((p) => new THREE.Vector3(...p)));
  const benchCurve = new THREE.LineCurve3(new THREE.Vector3(VX, -3.6, 0), new THREE.Vector3(...HOSE_B));
  const hoseScene = new THREE.Mesh(new THREE.TubeGeometry(sceneCurve, 96, HOSE.r, 20), hoseMat);
  const hoseBench = new THREE.Mesh(new THREE.TubeGeometry(benchCurve, 8, HOSE.r, 20), hoseMat);
  const lipMat = solid(0xe8eeec, { rough: 0.2, opacity: 0.8, coat: 0.4 });
  const lip = new THREE.Mesh(new THREE.TorusGeometry(HOSE.r - 0.1, 0.1, 8, 32).rotateX(Q), lipMat);
  hose.add(hoseScene, hoseBench, lip);
  hose.userData.part.mats.add(hoseMat).add(lipMat);
  const coreSceneMat = runningWater(BRAND.ink, { k: 0.55, len: sceneCurve.getLength(), period: 3.2, sparse: 1 });
  const coreBenchMat = runningWater(BRAND.ink, { k: 0.55, len: 4, period: 3.2, sparse: 1 });
  const coreScene = new THREE.Mesh(new THREE.TubeGeometry(sceneCurve, 96, 0.45, 10), coreSceneMat);
  const coreBench = new THREE.Mesh(new THREE.TubeGeometry(benchCurve, 8, 0.45, 10), coreBenchMat);
  hose.add(coreScene, coreBench);

  /* ── the FUNNEL-TRAP: white, its lip, its body, its outlet to the wall; the water in it ── */
  const funnel = P("funnel");
  const funMat = solid(0xc4c1b9, { rough: 0.72 });
  addMesh(funnel, lathe(closed([[1.5, -3.2], [1.78, -3.3], [3.56, -0.22], [3.72, -0.02], [3.52, 0.12], [3.3, -0.06], [1.5, -3.0]]), 96, { crease: 40 }), funMat, { ...EDGE, edgeOpacity: 0.55 });
  const funBody = addMesh(funnel, lathe(closed([[1.62, -1], [1.95, -1], [1.95, 0], [1.62, 0]]), 72, { crease: 40 }), funMat, { pos: [0, -3.3, 0], ...EDGE, edgeOpacity: 0.55 });
  const funBottom = addMesh(funnel, cyl(1.95, 0.5, 0.2), funMat, { ...EDGE, edgeOpacity: 0.55 });
  const outlet = addMesh(funnel, cyl(1.68, 2.6, 0.12), funMat, { pos: [0, -9.5, -2.1], rot: [Q, 0, 0], ...EDGE, edgeOpacity: 0.55 });
  const waterMat = solid(0x24343a, { rough: 0.18, metal: 0.1 });
  waterMat.userData.finish = false;
  const pond = new THREE.Mesh(new THREE.CircleGeometry(3.0, 48).rotateX(-Q), waterMat);
  pond.position.y = WATER;
  funnel.add(pond);

  /* ── the water outside: the stream from the network, the backflow, the pressure, the valve's sheet, the drop ── */
  const flowMat = runningWater(BRAND.veille, { k: 1.25, len: 19 });
  const flowCurve = new THREE.CurvePath();
  flowCurve.add(new THREE.LineCurve3(new THREE.Vector3(-11.4, 0, 0), new THREE.Vector3(-0.6, 0, 0)));
  flowCurve.add(new THREE.QuadraticBezierCurve3(new THREE.Vector3(-0.6, 0, 0), new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, 0.6, 0)));
  flowCurve.add(new THREE.LineCurve3(new THREE.Vector3(0, 0.6, 0), new THREE.Vector3(0, 7.4, 0)));
  const stream = new THREE.Mesh(new THREE.TubeGeometry(flowCurve, 120, 0.3, 10), flowMat);
  // the backflow: a signal arrow pushing −x, stopped dead on the shut clapet
  const backMat = glow(BRAND.signal, 0);
  const backArrow = new THREE.Group();
  const bHead = new THREE.Mesh(new THREE.ConeGeometry(0.5, 0.9, 20).rotateZ(Q), backMat);
  bHead.position.x = 0.45;
  const bShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 2.2, 12).rotateZ(Q), backMat);
  bShaft.position.x = 2.0;
  backArrow.add(bHead, bShaft);
  // the pressure: a signal arrow up the chimney, under the disc
  const pressMat = glow(BRAND.signal, 0);
  const pressArrow = new THREE.Group();
  const pHead = new THREE.Mesh(new THREE.ConeGeometry(0.42, 0.7, 20), pressMat);
  pHead.position.y = 0.95;
  const pShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 1.1, 12), pressMat);
  pShaft.position.y = 0.05;
  pressArrow.add(pHead, pShaft);
  pressArrow.position.x = VX;
  // the valve letting go: a veille ring of light in the gap between the disc and its seat
  const gapMat = glow(BRAND.veille, 0);
  const gapRing = new THREE.Mesh(new THREE.TorusGeometry(1.06, 0.1, 10, 48).rotateX(Q), gapMat);
  gapRing.position.x = VX;
  // the water that passes: a sheet down the ring round the chimney, a core down the nozzle
  const sheetMat = runningWater(BRAND.ink, { k: 0.9, len: 2.9, axis: 1, double: true, sparse: 1, lanes: 14, period: 1.3, speed: 4 });
  const sheet = new THREE.Mesh(new THREE.CylinderGeometry(1.45, 1.45, 2.9, 40, 1, true), sheetMat);
  sheet.position.set(VX, SEAT - 1.45, 0);
  const nozCoreMat = runningWater(BRAND.ink, { k: 0.9, len: 4.5, axis: 1, sparse: 1, lanes: 5, period: 1.4, speed: 5 });
  const nozCore = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 4.5, 16, 1, true), nozCoreMat);
  nozCore.position.set(VX, -3.6, 0);
  // the stream out of the hose's end into the funnel (wide open), the drop, its crown
  const outMat = runningWater(BRAND.ink, { len: 5.5, axis: 1 });
  const outStream = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, 16, 1, true).translate(0, -0.5, 0), outMat);
  const dropMat = dropMaterial();
  const drop = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 24), dropMat);
  const crownRing = new THREE.Mesh(new THREE.TorusGeometry(1, 0.09, 8, 48).rotateX(Q), dropMat);
  const beadGeo = new THREE.SphereGeometry(1, 12, 10);
  const beads = [];
  for (let i = 0; i < 7; i++) { const b = new THREE.Mesh(beadGeo, dropMat); beads.push(b); }
  // ONE pearl of water sliding down INSIDE the hose, on its front wall (bead 0 at the nozzle → 1 at the end): long
  // (0.6 × 1.2 cm), ink, lit from within the PVC and with the bulb's warm point on it — a bright dot that moves down
  const pearlMat = dropMaterial(1.1);
  const pearl = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 18), pearlMat);
  pearl.renderOrder = 2;
  const PN = 96;
  const pearlPts = new Float32Array(PN * 3);
  const pearlTan = new Float32Array(PN * 3);
  {
    const v = new THREE.Vector3();
    const wall = new THREE.Vector3();
    const front = new THREE.Vector3(Math.sin(0.26), -0.25, Math.cos(0.26)); // the side the camera sees (D': az 15, from below)
    for (let i = 0; i < PN; i++) {
      const u = 0.03 + 0.95 * (i / (PN - 1));
      sceneCurve.getTangentAt(u, v);
      pearlTan[i * 3] = v.x; pearlTan[i * 3 + 1] = v.y; pearlTan[i * 3 + 2] = v.z;
      wall.copy(front).addScaledVector(v, -front.dot(v)).normalize().multiplyScalar(HOSE.r - 0.38);
      sceneCurve.getPointAt(u, v).add(wall);
      pearlPts[i * 3] = v.x; pearlPts[i * 3 + 1] = v.y; pearlPts[i * 3 + 2] = v.z;
    }
  }
  const pearlT = new THREE.Vector3();
  const UP = new THREE.Vector3(0, 1, 0);
  // the scale at the hose's end: a crust ring, a plug in its mouth, a thin signal edge
  const tartre = new THREE.Group();
  const tMat = solid(0xdcd6c8, { rough: 0.97 });
  tMat.userData.finish = false;
  const tRing = new THREE.Mesh(crustRing(HOSE.r + 0.02, 0.26), tMat);
  const plugGeo = new THREE.SphereGeometry(0.66, 24, 12);
  plugGeo.scale(1, 0.42, 1);
  const tPlug = new THREE.Mesh(plugGeo, tMat);
  tPlug.position.y = 0.05;
  const tEdgeMat = glow(BRAND.signal, 0);
  const tEdge = new THREE.Mesh(new THREE.TorusGeometry(HOSE.r + 0.34, 0.05, 8, 48).rotateX(Q), tEdgeMat);
  tEdge.position.y = -0.08;
  tartre.add(tRing, tPlug, tEdge);
  tRing.castShadow = tPlug.castShadow = true;

  /* ── the bench: an établi (four oak planks, a butcher block), two legs set back, a folded rag under the line ── */
  const stand = new THREE.Group();
  const sm = makePart("stand");
  const E = ETABLI;
  const WOOD = [0x8d6a45, 0x80603d, 0x93714a, 0x7a5b3a];
  const pw = (E.z1 - E.z0) / WOOD.length;
  const WE = { edges: true, edgeColor: 0x1d1610, edgeOpacity: 0.4, edgeWidth: 1.4 };
  for (let i = 0; i < WOOD.length; i++) {
    const z = E.z1 - pw * (i + 0.5);
    addMesh(sm, box(E.x1 - E.x0, E.thick, pw - 0.06, 0.12), solid(WOOD[i], { rough: 0.74 }), { pos: [(E.x0 + E.x1) / 2, E.top - E.thick / 2, z], ...WE });
  }
  const legMat = solid(0x5e4630, { rough: 0.8 });
  const legH = E.top - E.thick - FLOOR;
  for (const lx of [-17, -31]) addMesh(sm, box(4.4, legH, 4.4, 0.1), legMat, { pos: [lx, FLOOR + legH / 2, E.z0 + 3], ...WE });
  // the workshop wall behind it, cool blue-grey (the warm brass reads on it), lit by the lamp: a real place, not a void
  // painted darker away from the group: a halo of the lamp on it, centred behind the exploded group (vertex shade 1 → 0.42)
  const wallGeo = new THREE.PlaneGeometry(110, 90, 55, 45);
  const wp = wallGeo.attributes.position;
  const shade = new Float32Array(wp.count * 3);
  for (let i = 0; i < wp.count; i++) {
    const dx = (wp.getX(i) - 6) / 30, dy = (wp.getY(i) - (8 - FLOOR - 45)) / 24;
    const k = 0.42 + 0.58 * Math.exp(-(dx * dx + dy * dy) * 1.6);
    shade[i * 3] = shade[i * 3 + 1] = shade[i * 3 + 2] = k;
  }
  wallGeo.setAttribute("color", new THREE.BufferAttribute(shade, 3));
  const wallMat = solid(0x7f8b93, { rough: 0.95 });
  wallMat.vertexColors = true;
  addMesh(sm, wallGeo, wallMat, { pos: [-10, FLOOR + 45, E.z0 - 0.05], edges: false });
  // the rag: three folds, soft-edged, the top one under the tee (the brass rests on cloth, never on bare wood)
  const ragMat = solid(0x34465a, { rough: 0.98 }); // a navy shop rag: fabric, never a grey plate
  // [x0, x1, z0, z1, y0, y1, turn]: each fold a little askew, round-edged — cloth, not a plate
  const RAG = [[-9.6, 2.4, -3.3, 3.2, E.top, -2.9, 0.09], [-8.9, 1.6, -2.9, 2.75, -2.9, -2.12, -0.07], [-4.9, 1.2, -2.3, 2.2, -2.12, -1.72, 0.05]];
  for (const [x0, x1, z0, z1, y0, y1, turn] of RAG)
    addMesh(sm, box(x1 - x0, y1 - y0, z1 - z0, (y1 - y0) * 0.48, 4), ragMat, { pos: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], rot: [0, turn, 0], edges: false });
  stand.add(sm);

  root.add(...Object.values(parts), stream, backArrow, pressArrow, gapRing, sheet, nozCore, outStream, drop, crownRing, ...beads, pearl, tartre, stand);

  const A = {
    robinet: anchor(robinet, RX, 2.2, 0.6),
    clapet: anchor(clapet, -3.2, 1.2, 0),
    soupape: anchor(disque, VX, SEAT, 0),
    ressort: anchor(ressort, VX, (DISC_TOP + CAP_IN) / 2, 0),
    manette: anchor(pivot, GROUP.manette.len - 0.5, 0.3, 0),
    nozzle: anchor(nozzle, VX, -5.8, 0),
    hoseEnd: anchor(root, ...HOSE.end),
    funnel: anchor(funnel, 0, 0, 0),
  };

  /* ── what update() walks: explode list, lit materials ── */
  const EX = Object.keys(EXPLODE).map((n) => ({ part: parts[n], ...EXPLODE[n] }));
  const CUTS = [cuts.run, cuts.valve];
  const amounts = [0, 0];
  const LIT = [];
  const litGroup = (g, mats) => {
    for (const mat of mats) {
      if (LIT.some((e) => e.mat === mat)) continue;
      if (mat.isLineMaterial) LIT.push({ g, mat, line: true, base: mat.color.clone(), op: mat.opacity, k: -1 });
      else if (mat.emissive) LIT.push({ g, mat, line: false, k: -1 });
    }
  };
  litGroup(0, robinet.userData.part.mats);
  litGroup(1, clapet.userData.part.mats);
  const valveMats = new Set([...cap.userData.part.mats, ...disque.userData.part.mats, ...ressort.userData.part.mats,
    ...manette.userData.part.mats, ...nozzle.userData.part.mats, valveMat]);
  for (const c of cuts.valve.full.concat(cuts.valve.open)) valveMats.add(c.material);
  litGroup(2, valveMats);
  litGroup(3, body.userData.part.mats);
  const ks = [0, 0, 0, 0];

  const funnelBase = new THREE.Vector3();
  const hoseEnd = new THREE.Vector3();

  return {
    root, parts, A,
    update(p, time) {
      const bench = p.bench > 0.5;
      const X = bench ? p.explode : 0;

      /* the set or the bench */
      hoseScene.visible = !bench;
      hoseBench.visible = bench;
      outlet.visible = !bench;
      stand.visible = bench;
      parts.funnel.visible = !bench; // the funnel is the room's drain, not part of the group
      if (bench) { funnelBase.set(FUNNEL.bench[0], FUNNEL.bench[1], FUNNEL.bench[2]); hoseEnd.set(HOSE_B[0], HOSE_B[1], HOSE_B[2]); }
      else { funnelBase.set(FUNNEL.top[0], FUNNEL.top[1], FUNNEL.top[2]); hoseEnd.set(HOSE.end[0], HOSE.end[1], HOSE.end[2]); }
      const bodyLen = bench ? funnelBase.y - 3.3 - FLOOR - 0.5 : 6.4;
      funBody.scale.y = bodyLen;
      funBottom.position.y = -3.3 - bodyLen - 0.25;
      lip.position.copy(hoseEnd);
      A.hoseEnd.position.copy(hoseEnd);

      /* the exploded view (bench only) */
      for (let i = 0; i < EX.length; i++) {
        const e = EX[i];
        const u = settle((X - e.delay) / SPAN);
        e.part.position.set(e.dir[0] * u, e.dir[1] * u, e.dir[2] * u);
        if (e.spinX) e.part.rotation.x = e.spinX * TAU * u;
        if (e.spinY) {
          // one turn about the valve's axis (x = VX), not the part's origin
          const th = e.spinY * TAU * u;
          e.part.rotation.y = th;
          e.part.position.x += VX - VX * Math.cos(th);
          e.part.position.z += VX * Math.sin(th);
        }
      }
      parts.funnel.position.copy(funnelBase);

      /* the cut: the quarter slides off its diagonal and fades; the edges follow */
      amounts[0] = Math.max(p.section, p.flow, p.back);
      amounts[1] = p.section;
      for (let c = 0; c < 2; c++) {
        const a = amounts[c];
        const K = CUTS[c];
        const slide = 2.2 * smooth(0, 0.8, a);
        const fade = 1 - smooth(0.15, 0.85, a);
        for (let i = 0; i < K.q.length; i++) {
          const { qp, dir } = K.q[i];
          qp.position.set(dir[0] * slide, dir[1] * slide, dir[2] * slide);
          setPartOpacity(qp, fade);
        }
        const cutOpen = a > 0.02;
        for (let i = 0; i < K.full.length; i++) { K.full[i].visible = !cutOpen; K.open[i].visible = cutOpen; }
      }

      /* the valve: lifted by the pressure or by the lever; past 6.8 bars, shut, the spring trembles */
      const open = Math.max(p.lift, 0.8 * p.lever);
      const push = clamp01((p.bar - 4) / 3);
      const trem = p.bar > 6.8 && open < 0.1 ? 0.035 * Math.sin(time * TAU * 5) * clamp01((p.bar - 6.8) * 5) : 0;
      const rise = LIFT * open + trem;
      parts.disque.position.y += rise;
      spring.set(DISC_TOP + rise, CAP_IN);
      A.ressort.position.y = (DISC_TOP + rise + CAP_IN) / 2;
      pivot.rotation.z = 0.5 * p.lever;
      pressArrow.visible = push > 0.05 && X < 0.05;
      pressArrow.position.y = trem;
      setGlow(pressMat, 1.7 * push);
      gapRing.visible = open > 0.02 && X < 0.05;
      gapRing.position.y = SEAT + 0.5 * LIFT * open;
      setGlow(gapMat, 2.3 * smooth(0, 0.3, open));

      /* the clapet: pushed open by the network's water, shut (veille) against the backflow */
      clDisc.position.x = 0.32 * p.flow * (1 - p.back);
      clSpring.set(-1.87 + clDisc.position.x, -1.4); // along +x (clSpringPivot): from the disc's back to the spider
      setGlow(clRing.material, 1.8 * p.back);
      clRing.visible = p.back > 0.01;
      stream.visible = p.flow > 0.01 && X < 0.05;
      flowMat.uniforms.uFill.value = p.flow;
      flowMat.uniforms.uTime.value = time;
      backArrow.visible = p.back > 0.01 && X < 0.05;
      backArrow.position.x = -1.86 + 2.4 * (1 - smooth(0, 0.6, p.back)) + clDisc.position.x;
      setGlow(backMat, 1.6 * smooth(0, 0.3, p.back));

      /* the water that passes: the valve's sheet, the nozzle, the hose, out of its end */
      const wet = p.jet > 0.01;
      const blocked = p.tartre > 0.5;
      sheet.visible = nozCore.visible = wet && open > 0.02 && p.section > 0.3 && X < 0.05;
      sheetMat.uniforms.uFill.value = clamp01(p.jet * 3);
      nozCoreMat.uniforms.uFill.value = clamp01(p.jet * 3 - 0.5);
      sheetMat.uniforms.uTime.value = nozCoreMat.uniforms.uTime.value = time;
      const coreMat = bench ? coreBenchMat : coreSceneMat;
      // the hose fills only when the valve really lets go (the climax, the lever): under 0.45 the drop alone is the water
      const hoseFill = smooth(0.45, 0.85, p.jet);
      coreScene.visible = !bench && hoseFill > 0.01 && X < 0.05;
      coreBench.visible = bench && hoseFill > 0.01 && X < 0.05;
      coreMat.uniforms.uFill.value = hoseFill;
      coreMat.uniforms.uShrink.value = 0.3 * (1 - hoseFill);
      coreMat.uniforms.uTime.value = time;
      const waterY = funnelBase.y + WATER;
      const gush = blocked ? 0 : smooth(0.6, 0.9, p.jet);
      outStream.visible = gush > 0.01 && X < 0.05;
      outStream.position.copy(hoseEnd);
      outStream.scale.set(0.12 + 0.2 * gush, hoseEnd.y - waterY, 0.12 + 0.2 * gush);
      outMat.uniforms.uLen.value = hoseEnd.y - waterY;
      outMat.uniforms.uTime.value = time;

      /* the drop: scripted (drop) or in rhythm (drip); none with the scale, none while it gushes */
      const ph = p.drop > 0 ? p.drop : p.drip > 0 ? (time / 1.1) % 1 : 0;
      const dropOn = ph > 0 && !blocked && gush < 0.5 && X < 0.05;
      const hang = hoseEnd.y - 0.12;
      drop.visible = dropOn && ph < 0.88;
      if (ph < 0.6) {
        const e = smooth(0, 0.6, ph);
        const r = 0.12 + 0.21 * e; // ≈ 0.5 cm across at drop 0.35, 0.66 when it lets go
        // it hangs ROUND and swells, a neck only just before it falls, and it trembles on the lip: alive from the first frame
        const st = 1 + 0.08 * e + 0.32 * smooth(0.45, 0.6, ph) + 0.04 * e * Math.sin(time * TAU * 2.3);
        drop.scale.set(r, r * st, r);
        drop.position.set(hoseEnd.x, hang - r * st * 0.92, hoseEnd.z);
      } else {
        const u = clamp01((ph - 0.6) / 0.25);
        const r = 0.3;
        drop.scale.set(r * 0.95, r * 1.1, r * 0.95);
        const y0 = hang - r * 1.3;
        drop.position.set(hoseEnd.x, y0 - (y0 - waterY - r) * u * u, hoseEnd.z);
      }
      const land = dropOn && ph >= 0.85 ? clamp01((ph - 0.85) / 0.15) : -1;
      crownRing.visible = land >= 0;
      for (let i = 0; i < beads.length; i++) beads[i].visible = land >= 0 && land < 0.95;
      if (land >= 0) {
        const s = 0.4 + 2.0 * land;
        crownRing.position.set(hoseEnd.x, waterY + 0.03, hoseEnd.z);
        crownRing.scale.set(s, Math.max(0.05, 1.6 * (1 - land)), s);
        for (let i = 0; i < beads.length; i++) {
          const a = (i / beads.length) * TAU + 0.4;
          const rr = 0.35 + 1.5 * land;
          const h = 1.5 * 4 * land * (1 - land) * (0.8 + 0.2 * Math.sin(i * 2.1)) + 0.25 * land;
          beads[i].position.set(hoseEnd.x + rr * Math.cos(a), waterY + h, hoseEnd.z + rr * Math.sin(a));
          beads[i].scale.setScalar(0.2 * (1 - land * 0.5));
        }
      }

      /* the pearl in the hose (bead): none on the bench, open, scaled shut or full */
      const b = p.bead || 0;
      const pe = smooth(0, 0.07, b) * (1 - smooth(0.93, 1, b));
      pearl.visible = pe > 0.01 && !bench && X < 0.05 && !blocked && hoseFill < 0.3;
      if (pearl.visible) {
        const f = clamp01(b) * (PN - 1);
        const i0 = Math.min(PN - 2, Math.floor(f));
        const w = f - i0;
        const a = i0 * 3, c = a + 3;
        pearl.position.set(pearlPts[a] + (pearlPts[c] - pearlPts[a]) * w, pearlPts[a + 1] + (pearlPts[c + 1] - pearlPts[a + 1]) * w,
          pearlPts[a + 2] + (pearlPts[c + 2] - pearlPts[a + 2]) * w);
        pearlT.set(pearlTan[a] + (pearlTan[c] - pearlTan[a]) * w, pearlTan[a + 1] + (pearlTan[c + 1] - pearlTan[a + 1]) * w,
          pearlTan[a + 2] + (pearlTan[c + 2] - pearlTan[a + 2]) * w).normalize().negate(); // its long axis along the slide
        pearl.quaternion.setFromUnitVectors(UP, pearlT);
        const sz = 0.5 + 0.5 * pe;
        const wob = 1 + 0.06 * Math.sin(time * TAU * 1.7); // it creeps: the tail stretches and gathers
        pearl.scale.set(0.34 * sz / Math.sqrt(wob), 0.68 * sz * wob, 0.34 * sz / Math.sqrt(wob));
        pearlMat.uniforms.uK.value = 1.9 * pe;
      }

      /* the scale */
      const t = p.tartre;
      tartre.visible = t > 0.02;
      tartre.position.copy(hoseEnd);
      tartre.scale.setScalar(0.6 + 0.4 * t);
      setGlow(tEdgeMat, 1.3 * smooth(0.4, 1, t));
      nozCrust.visible = t > 0.3;

      /* the glows: the whole group (lit) or the part the voice names — veille edges, a faint veille in the brass */
      ks[0] = Math.max(p.lit, p.litRobinet);
      ks[1] = Math.max(p.lit, p.litClapet);
      ks[2] = Math.max(p.lit, p.litSoupape);
      ks[3] = p.lit;
      for (let i = 0; i < LIT.length; i++) {
        const e = LIT[i];
        const k = ks[e.g];
        if (e.k === k) continue;
        e.k = k;
        if (e.line) {
          e.mat.color.copy(e.base).lerp(VHDR, k);
          e.mat.opacity = e.op + (0.95 - e.op) * k;
        } else e.mat.emissive.copy(VEILLE).multiplyScalar(0.09 * k);
      }
    },
  };
}
