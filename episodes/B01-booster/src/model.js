// DOSSIER B01 — THE SYSTEM, in the car's frame (plan.js): the lead battery in X-ray, dead and frosted, its gauge; the
// pocket booster SOLID and PAINTED, generic (no brand, no text, no figure anywhere); its lead, the clamp box and its LED;
// the red and black clamps; the board, the gate (the electronic switch drawn as a little door), the lithium cells; the
// car's own cables; the flows; the two « goulets » of the principle.
// Grown from 068's buildNext (episodes/068-ravitaillement/src/ciel.js l. 325-538), COPIED — nothing imported from 068.
//
//   buildSystem() → { root, parts, A, update(p, time, px) }
//   root    in plan.js coordinates (the car's frame) — world.js adds it to the CAR set beside voiture.js' group
//   parts   the exploded groups, each with ITS OWN materials (makePart): shellTop, shellBottom, smart, board, gate, cells
//   A       anchors: battery, plus, minus, gauge, booster, smart, board, gate, cells, redClamp, blackClamp, neckLead, neckLi,
//           starterEnd
//   update  p = { explode, lift, cable, clamp, black, doubt, swap, led, probe, gate, live, cells, flow, back, trickle, charge,
//           dead, neck, rush, charging, frost, crank, mood } — sixteen times a frame: nothing allocated.
//
// THE ÉCLATÉ (`OPEN`, in the booster's own frame: x its long axis, the way the current leaves — cells −x → board → gate →
// port +x → the clamp box): the bottom half-shell STAYS on the wing (the tray everything comes out of, with its shadow);
// in cascade, outer first, each part in its window of `explode`: the top half-shell rises, the clamp box comes into the
// axis past the port, the board rises out of the tray, the gate lifts off its seat, the cells leave last, out of the −x
// end. At `explode` 0.45 only the top shell is up: the board and the gate are seen inside the tray.
import * as THREE from "three";
import { BRAND } from "@kit/brand.js";
import { rng } from "@kit/rng.js";
import { solid, glow, glass, asShell, edgesOf, box, cyl, lathe, plate, makePart, addMesh, anchor, setGlow } from "@kit/build3d.js";
import { BATTERY, BOOSTER, CLAMP, ENGINE, WIRES } from "./plan.js";

const INK = new THREE.Color(BRAND.ink);
const VEILLE = new THREE.Color(BRAND.veille);
const SIGNAL = new THREE.Color(BRAND.signal);
const PALE = VEILLE.clone().lerp(INK, 0.4); // the gauge: veille, toned down — never a neon
const UP = new THREE.Vector3(0, 1, 0);
const ZAX = new THREE.Vector3(0, 0, 1);
const clamp01 = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);
const seg = (a, b, x) => clamp01((x - a) / (b - a));
const ease = (u) => u * u * (3 - 2 * u); // in and out, no overshoot
const out2 = (u) => 1 - (1 - u) * (1 - u);

/** The éclaté, booster frame (cm). `win`: the part's window on `explode`. */
const OPEN = {
  shellTop: { to: [0, 17, 0], tilt: 0.22, win: [0, 0.4] }, //  up, its top turned a little toward the lens
  smart: { rest: [13, 1.6, -9.9], lift: 1.2, win: [0.36, 0.62] }, // the box lies on the wing behind, turned toward the bay: it rises a hair
  board: { to: [-1.5, 9, 0], win: [0.46, 0.78] }, //                 out of the tray, above it
  gate: { lift: 1.5, win: [0.56, 0.86] }, //                       rides the board, then lifts off its seat
  cells: { to: [-10, 3.5, 0], win: [0.64, 1] }, //                   last: up out of the tray, then out of the −x end
};
const CELL_X = -3.7; //   the cell pack's centre (x) in the closed booster
const GATE_X = 3.6; //    the gate's place along the board's bus
const TRACE = [0.3, 7.3]; // the board's bus, x from → to (the current: cells → port)
const CL = 11.6; //       a clamp: jaw tips (z 0) → the end of its cable boot (z CL)
const BITE = 1.1; //      where the jaws close on a post, from the tips

/* ───────────────────────────────────────────────────────────── helpers */

function put(parent, geo, mat, x = 0, y = 0, z = 0, o = {}) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  if (o.rot) m.rotation.set(...o.rot);
  m.castShadow = o.shadow !== false && !mat.isMeshBasicMaterial && !mat.isShaderMaterial;
  m.receiveShadow = !mat.isMeshBasicMaterial && !mat.isShaderMaterial;
  if (o.edges) {
    const e = edgesOf(geo, o.edges);
    m.add(e);
  }
  parent.add(m);
  return m;
}

/** A rounded rectangle (w along x, d along the shape's y), optionally with a rounded hole. */
function rrect(w, d, r, hole) {
  const trace = (s, w2, d2, r2) => {
    const x = w2 / 2, y = d2 / 2;
    s.moveTo(-x + r2, -y);
    s.lineTo(x - r2, -y);
    s.absarc(x - r2, -y + r2, r2, -Math.PI / 2, 0, false);
    s.lineTo(x, y - r2);
    s.absarc(x - r2, y - r2, r2, 0, Math.PI / 2, false);
    s.lineTo(-x + r2, y);
    s.absarc(-x + r2, y - r2, r2, Math.PI / 2, Math.PI, false);
    s.lineTo(-x, -y + r2);
    s.absarc(-x + r2, -y + r2, r2, Math.PI, Math.PI * 1.5, false);
    return s;
  };
  const shape = trace(new THREE.Shape(), w, d, r);
  if (hole) shape.holes.push(trace(new THREE.Path(), ...hole));
  return shape;
}
/** A plate lying flat: its outline in the x–z plane, from y0 up by `h`. */
const flat = (shape, h, y0, o) => plate(shape, h, o).rotateX(-Math.PI / 2).translate(0, y0, 0);

/** The current: bright dashes in centimetres on a sleeve of the conductor's own tube, a head of light that travels. */
const FLOW_VS = /* glsl */ `
  uniform float uInflate; varying float vS;
  void main() { vS = uv.x; gl_Position = projectionMatrix * modelViewMatrix * vec4(position + normal * uInflate, 1.0); }`;
const FLOW_FS = /* glsl */ `
  uniform vec3 uColor; uniform float uHead, uDir, uSpan, uLen, uPeriod, uDuty, uPhase, uAmount, uComet, uDash; varying float vS;
  void main() {
    if (uAmount < 0.003) discard;
    float d = (uHead - vS) * uDir * uLen; // cm behind the head
    if (d < 0.0 || d > uSpan) discard;
    float x = fract((vS * uLen * uDir - uPhase) / max(uPeriod, 0.01));
    float on = uDuty >= 1.0 ? 1.0 : smoothstep(0.0, 0.1, x) * (1.0 - smoothstep(uDuty, uDuty + 0.1, x));
    float head = uComet > 0.001 ? exp(-d / max(uComet, 0.01)) : 0.0;
    gl_FragColor = vec4(uColor * max(on * uDash, head * 1.6) * uAmount, 1.0);
  }`;
function flowMat(color, k, o = {}) {
  return new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: {
      uColor: { value: new THREE.Color(color).multiplyScalar(k) }, uHead: { value: 0 }, uDir: { value: 1 }, uSpan: { value: o.span ?? 1e4 },
      uLen: { value: 1 }, uPeriod: { value: o.period ?? 3 }, uDuty: { value: o.duty ?? 0.5 }, uPhase: { value: 0 }, uAmount: { value: 0 },
      uComet: { value: o.comet ?? 1.4 }, uDash: { value: o.dash ?? 1 }, uInflate: { value: o.inflate ?? 0.07 },
    },
    vertexShader: FLOW_VS, fragmentShader: FLOW_FS,
  });
}
function sleeve(parent, geo, mat) {
  const m = new THREE.Mesh(geo, mat);
  m.renderOrder = 4;
  m.frustumCulled = false;
  parent.add(m);
  return m;
}

/**
 * A cable that follows its two ends: a cubic Bézier rewritten in place (no allocation; nothing at all if no end moved).
 * uv.x runs along it in proportion to the length (the dashes keep their size), `length` in cm.
 */
function makeRope(radius, N = 56, R = 10) {
  const V = (N + 1) * (R + 1);
  const pos = new Float32Array(V * 3), nor = new Float32Array(V * 3), uvs = new Float32Array(V * 2);
  const idx = [];
  for (let i = 0; i < N; i++) {
    for (let j = 0; j < R; j++) {
      const a = i * (R + 1) + j, b = (i + 1) * (R + 1) + j;
      idx.push(a, b, a + 1, b, b + 1, a + 1);
    }
  }
  for (let i = 0; i <= N; i++) for (let j = 0; j <= R; j++) uvs[(i * (R + 1) + j) * 2 + 1] = j / R;
  const geo = new THREE.BufferGeometry();
  geo.setIndex(idx);
  const aPos = new THREE.BufferAttribute(pos, 3).setUsage(THREE.DynamicDrawUsage);
  const aNor = new THREE.BufferAttribute(nor, 3).setUsage(THREE.DynamicDrawUsage);
  const aUv = new THREE.BufferAttribute(uvs, 2).setUsage(THREE.DynamicDrawUsage);
  geo.setAttribute("position", aPos);
  geo.setAttribute("normal", aNor);
  geo.setAttribute("uv", aUv);
  const pts = Array.from({ length: N + 1 }, () => new THREE.Vector3());
  const tan = Array.from({ length: N + 1 }, () => new THREE.Vector3());
  const cum = new Float32Array(N + 1);
  const key = new Float32Array(12).fill(NaN);
  const n = new THREE.Vector3(), b = new THREE.Vector3(), d1 = new THREE.Vector3(), d2 = new THREE.Vector3(), d3 = new THREE.Vector3();
  const same = (q, v) => {
    const s = key[q] === v.x && key[q + 1] === v.y && key[q + 2] === v.z;
    key[q] = v.x; key[q + 1] = v.y; key[q + 2] = v.z;
    return s;
  };
  const rope = {
    geo, length: 1, N,
    set(p0, p1, p2, p3) {
      const s0 = same(0, p0), s1 = same(3, p1), s2 = same(6, p2), s3 = same(9, p3);
      if (s0 && s1 && s2 && s3) return;
      d1.subVectors(p1, p0); d2.subVectors(p2, p1); d3.subVectors(p3, p2);
      for (let i = 0; i <= N; i++) {
        const t = i / N, m = 1 - t;
        const a = m * m * m, bb = 3 * m * m * t, c = 3 * m * t * t, d = t * t * t;
        pts[i].set(
          a * p0.x + bb * p1.x + c * p2.x + d * p3.x,
          a * p0.y + bb * p1.y + c * p2.y + d * p3.y,
          a * p0.z + bb * p1.z + c * p2.z + d * p3.z,
        );
        const ta = 3 * m * m, tb = 6 * m * t, tc = 3 * t * t;
        tan[i].set(ta * d1.x + tb * d2.x + tc * d3.x, ta * d1.y + tb * d2.y + tc * d3.y, ta * d1.z + tb * d2.z + tc * d3.z);
        if (tan[i].lengthSq() < 1e-8) tan[i].subVectors(p3, p0);
        tan[i].normalize();
        cum[i] = i ? cum[i - 1] + pts[i].distanceTo(pts[i - 1]) : 0;
      }
      rope.length = Math.max(0.01, cum[N]);
      n.crossVectors(tan[0], UP);
      if (n.lengthSq() < 1e-4) n.set(1, 0, 0);
      n.normalize();
      for (let i = 0; i <= N; i++) {
        n.addScaledVector(tan[i], -n.dot(tan[i])).normalize(); // carried along: the tube never twists
        b.crossVectors(tan[i], n);
        const u = cum[i] / rope.length;
        for (let j = 0; j <= R; j++) {
          const ang = (j / R) * Math.PI * 2, cx = Math.cos(ang), sy = Math.sin(ang);
          const k = (i * (R + 1) + j) * 3;
          const nx = n.x * cx + b.x * sy, ny = n.y * cx + b.y * sy, nz = n.z * cx + b.z * sy;
          nor[k] = nx; nor[k + 1] = ny; nor[k + 2] = nz;
          pos[k] = pts[i].x + nx * radius; pos[k + 1] = pts[i].y + ny * radius; pos[k + 2] = pts[i].z + nz * radius;
          uvs[(i * (R + 1) + j) * 2] = u;
        }
      }
      aPos.needsUpdate = true; aNor.needsUpdate = true; aUv.needsUpdate = true;
    },
    /** The point (and the unit tangent) at a fraction `k` of the length. */
    at(k, out, outT) {
      const L = k * rope.length;
      let i = 1;
      while (i < N && cum[i] < L) i++;
      const u = clamp01((L - cum[i - 1]) / Math.max(1e-6, cum[i] - cum[i - 1]));
      out.lerpVectors(pts[i - 1], pts[i], u);
      if (outT) outT.lerpVectors(tan[i - 1], tan[i], u).normalize();
      return out;
    },
    /** Draw it from its start to `k` of its length. */
    draw(k) { geo.setDrawRange(0, Math.round(clamp01(k) * N) * R * 6); },
  };
  return rope;
}

/** 068's clamp, grown: steel jaws with teeth that close on the SIDES of a post, coloured handles, a boot where the cable
 *  enters. Local +z runs from the jaw tips (z 0) to the boot's end (z CL); the jaws open across local y. */
function makeClamp(handleColor) {
  const group = new THREE.Group();
  const steel = solid(new THREE.Color(0.66, 0.645, 0.61), { rough: 0.34, metal: 0.45 });
  const handle = solid(handleColor, { rough: 0.48, coat: 0.35 });
  const boot = solid(handleColor.clone().multiplyScalar(0.75), { rough: 0.72 });
  const PIV = 5.2;
  const halves = [];
  for (const sgn of [1, -1]) {
    const half = new THREE.Group();
    half.position.set(0, sgn * 0.35, PIV);
    group.add(half);
    put(half, box(2.0, 0.7, 5.4, 0.22), steel, 0, sgn * 0.3, -PIV + 2.6, { edges: { width: 1.8, opacity: 0.5 } });
    for (let k = 0; k < 4; k++) put(half, box(1.8, 0.34, 0.42, 0.08), steel, 0, -sgn * 0.12, -PIV + 0.35 + k * 1.05);
    const h = put(half, box(2.7, 1.25, 5.0, 0.5), handle, 0, sgn * 1.05, 2.7, { edges: { color: 0x14181b, width: 1.8, opacity: 0.6 } });
    h.rotation.x = -sgn * 0.12; // the handles part in a V: the spring pushes them apart
    halves.push(half);
  }
  put(group, cyl(0.5, 2.9, 0.08, 20), steel, 0, 0, PIV, { rot: [0, 0, Math.PI / 2] });
  put(group, cyl(0.78, 0.5, 0.1, 24, 0.78).rotateZ(Math.PI / 2), steel, 0, 0, PIV); // the spring's coil, on the pin
  put(group, cyl(1.05, 2.4, 0.2, 28, 0.82).rotateX(Math.PI / 2), boot, 0, 0, CL - 1.2);
  return { group, upper: halves[0], lower: halves[1], steel, handle };
}

/** A basis for a clamp: its handles along `h`, its jaws opening across `side` (made square). */
const clampQ = (h, side) => {
  const z = h.clone().normalize();
  const y = side.clone().addScaledVector(z, -side.dot(z)).normalize();
  const x = new THREE.Vector3().crossVectors(y, z);
  return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z));
};

/* ───────────────────────────────────────────────────────────── the system */

export function buildSystem() {
  const root = new THREE.Group();
  root.name = "system";
  const A = {};
  const R = rng(1801);

  /* ── THE BATTERY (068), in X-ray: case and lid of glass, the six cells solid inside, on its tray in the bay ── */
  const [AX, AY, AZ] = BATTERY.at;
  const [bw, bh, bd] = BATTERY.size; // 27 × 19 × 17.5
  const lidH = 2;
  const caseH = bh - lidH;
  const battery = new THREE.Group();
  battery.name = "battery";
  battery.position.set(AX, AY, AZ);
  root.add(battery);
  const caseGeo = box(bw, caseH, bd, 0.8);
  const lidGeo = box(bw + 0.5, lidH, bd + 0.5, 0.5);
  const shellMat = glass(BRAND.ink, { base: 0.004, rim: 0.26, power: 2.6, edge: 0.5, spec: 0.35, through: 0.22 });
  const caseMesh = new THREE.Mesh(caseGeo, shellMat);
  caseMesh.position.y = caseH / 2;
  const lidMesh = new THREE.Mesh(lidGeo, shellMat);
  lidMesh.position.y = caseH + lidH / 2;
  battery.add(caseMesh, lidMesh);
  asShell([caseMesh, lidMesh], 17);
  for (const [geo, y] of [[caseGeo, caseH / 2], [lidGeo, caseH + lidH / 2]]) {
    const e = edgesOf(geo, { width: 2, opacity: 0.6 });
    e.position.y = y;
    battery.add(e);
  }
  const cellMat = solid(new THREE.Color(0.085, 0.09, 0.098), { rough: 0.75 });
  const cellTopMat = solid(new THREE.Color(0.18, 0.185, 0.19), { rough: 0.6 });
  const leadMat = solid(new THREE.Color(0.48, 0.49, 0.5), { rough: 0.45, metal: 0.35 });
  const cw = (bw - 2.2) / 6;
  for (let i = 0; i < 6; i++) {
    const x = -bw / 2 + 1.1 + cw * (i + 0.5);
    put(battery, box(cw - 0.45, caseH - 3.2, bd - 2.2, 0.3), cellMat, x, 1.0 + (caseH - 3.2) / 2, 0);
    put(battery, box(cw - 0.6, 0.5, bd - 2.6, 0.15), cellTopMat, x, caseH - 1.95, 0);
    if (i < 5) put(battery, box(1.6, 0.8, 2.2, 0.2), leadMat, x + cw / 2, caseH - 1.4, (i % 2 ? -1 : 1) * 4.5);
  }
  // its tray in the bay (solid: the glass battery stands on something)
  put(battery, box(bw + 2.4, 1.4, bd + 2.4, 0.35), solid(new THREE.Color(0.1, 0.102, 0.108), { rough: 0.7 }), 0, -0.7, 0, { edges: { width: 1.8, opacity: 0.45 } });
  // the terminals: solid lead posts on bosses (+ first, toward the nose), the car's own lugs round their feet
  const postMat = solid(new THREE.Color(0.52, 0.52, 0.52), { rough: 0.42, metal: 0.4 });
  const bossMat = solid(new THREE.Color(0.2, 0.205, 0.21), { rough: 0.6 });
  const lugMat = solid(new THREE.Color(0.42, 0.41, 0.39), { rough: 0.4, metal: 0.45 });
  const deadMat = glow(BRAND.signal, 1.4, { additive: true });
  const postTopL = bh + 0.7 + BATTERY.postH;
  BATTERY.terminals.forEach(([x, , z], i) => {
    put(battery, cyl(1.9, 0.7, 0.15, 40), bossMat, x, bh + 0.35, z);
    put(battery, cyl(1.05, BATTERY.postH, 0.12, 40, 0.9), postMat, x, bh + 0.7 + BATTERY.postH / 2, z, { edges: { width: 1.8, opacity: 0.4 } });
    put(battery, cyl(1.55, 0.9, 0.12, 32), lugMat, x, bh + 1.2, z);
    put(battery, box(1.5, 0.5, 2.8, 0.15), lugMat, x, bh + 1.2, z + 2.6); //            the tab toward the cable (+z)
    if (i === 0) put(battery, box(1.3, 0.45, 2.2, 0.15), lugMat, x, bh + 1.2, z - 2.3); // + : the alternator's lead (−z)
    const ring = new THREE.Mesh(new THREE.TorusGeometry(2.05, 0.2, 10, 48), deadMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.set(x, bh + 0.72, z);
    battery.add(ring);
  });
  const markMat = solid(new THREE.Color(0.62, 0.6, 0.56), { rough: 0.6 });
  const [px0, , pz0] = BATTERY.terminals[0];
  for (const [w, d] of [[2.6, 0.6], [0.6, 2.6]]) put(battery, box(w, 0.3, d, 0.1), markMat, px0 - 4.2, bh + 0.15, pz0 - 0.5);
  put(battery, cyl(1.05, 0.3, 0.08, 32), solid(new THREE.Color(0.04, 0.04, 0.045), { rough: 0.2 }), 2, bh + 0.15, -3.5);
  const eyeRing = new THREE.Mesh(new THREE.TorusGeometry(1.25, 0.22, 10, 40), deadMat);
  eyeRing.rotation.x = Math.PI / 2;
  eyeRing.position.set(2, bh + 0.32, -3.5);
  battery.add(eyeRing);

  // the gauge, INSIDE the case: a pale veille fill and its level line, rising to `charge`
  const gIn = [bw - 2.6, bd - 2.6];
  const gaugeH = caseH - 1.4;
  const fillMat = glass(PALE, { base: 0.03, rim: 0.3, power: 2.2, edge: 0.3 });
  const fill = new THREE.Mesh(box(gIn[0], 1, gIn[1], 0.05).translate(0, 0.5, 0), fillMat);
  fill.position.y = 0.7;
  fill.renderOrder = 8;
  battery.add(fill);
  const level = new THREE.Group();
  const [gx, gz] = [gIn[0] / 2, gIn[1] / 2];
  const levelMat = glow(PALE, 1.8, { additive: true });
  for (const [w, d, x, z] of [[gIn[0], 0.22, 0, gz], [gIn[0], 0.22, 0, -gz], [0.22, gIn[1], gx, 0], [0.22, gIn[1], -gx, 0]]) {
    const bar = new THREE.Mesh(new THREE.BoxGeometry(w, 0.16, d), levelMat);
    bar.position.set(x, 0, z);
    level.add(bar);
  }
  level.position.y = 0.7;
  battery.add(level);
  A.gauge = anchor(battery, 0, 0.7, gz);

  // frost on the lid: little flat flakes of ink, more of them as `frost` grows
  const flakeGeo = new THREE.IcosahedronGeometry(1, 0).scale(1, 0.28, 1);
  const frostMat = solid(INK.clone().multiplyScalar(0.97), { rough: 0.95 });
  const LID_N = 420;
  const lidFrost = new THREE.InstancedMesh(flakeGeo, frostMat, LID_N);
  lidFrost.frustumCulled = false;
  const lidFl = [];
  for (let i = 0; i < LID_N; i++) {
    let x, z;
    do {
      x = (R() - 0.5) * (bw - 1);
      z = (R() - 0.5) * (bd - 1);
    } while (BATTERY.terminals.some(([tx, , tz]) => Math.hypot(x - tx, z - tz) < 2.4));
    lidFl.push({ p: new THREE.Vector3(x, bh + 0.03, z), q: new THREE.Quaternion().setFromAxisAngle(UP, R() * 6.3), s: 0.1 + R() * R() * 0.32, h: R() });
  }
  battery.add(lidFrost);

  const postTop = AY + postTopL;
  A.battery = anchor(root, AX, AY + bh / 2, AZ);
  A.plus = anchor(root, AX + BATTERY.terminals[0][0], postTop, AZ + BATTERY.terminals[0][2]);
  A.minus = anchor(root, AX + BATTERY.terminals[1][0], postTop, AZ + BATTERY.terminals[1][2]);
  const plusP = A.plus.position, minusP = A.minus.position;

  /* ── THE CAR'S OWN CABLES (WIRES): dark, solid; the flows run on sleeves of the same tubes ── */
  const lugAt = (i, dz) => new THREE.Vector3(AX + BATTERY.terminals[i][0], AY + bh + 1.2, AZ + BATTERY.terminals[i][2] + dz);
  const wire = (pts, r, color) => {
    const curve = new THREE.CatmullRomCurve3(pts.map((p) => (p.isVector3 ? p : new THREE.Vector3(...p))), false, "centripetal");
    const geo = new THREE.TubeGeometry(curve, 140, r, 12, false);
    put(root, geo, solid(color, { rough: 0.55, coat: 0.3 }));
    return { geo, length: curve.getLength() };
  };
  const starterW = wire([lugAt(0, 3.8), [plusP.x + 0.4, AY + bh - 2, AZ + bd / 2 + 2.6], ...WIRES.starter.slice(1)], 0.85, new THREE.Color(0.17, 0.075, 0.065));
  const altW = wire([...WIRES.alternator.slice(0, -1), lugAt(0, -3.3)], 0.45, new THREE.Color(0.09, 0.09, 0.095));
  wire([lugAt(1, 3.8), [minusP.x + 1, AY + bh - 1, AZ + bd / 2 + 3], ...WIRES.earth.slice(1)], 0.6, new THREE.Color(0.2, 0.2, 0.2));
  A.starterEnd = anchor(root, ...WIRES.starter[WIRES.starter.length - 1]);
  const starterFlow = flowMat(BRAND.veille, 1.7, { period: 3.4, duty: 0.5 });
  const starterTrickle = flowMat(BRAND.signal, 1.5, { period: 2.6, duty: 0.28, comet: 0.9, inflate: 0.09 });
  const altCharge = flowMat(BRAND.veille, 1.5, { period: 2.6, duty: 0.45, comet: 1 });
  sleeve(root, starterW.geo, starterFlow);
  sleeve(root, starterW.geo, starterTrickle);
  sleeve(root, altW.geo, altCharge);
  for (const m of [starterFlow, starterTrickle]) m.uniforms.uLen.value = starterW.length;
  altCharge.uniforms.uLen.value = altW.length;

  /* ── THE BOOSTER: solid, painted, generic — no brand, no logo, no text, no figure, no screen ── */
  const [kl, kt, kw] = BOOSTER.size; // 17 long (x) × 3.5 thick (y) × 8 wide (z)
  const half = kt / 2;
  const booster = new THREE.Group();
  booster.name = "booster";
  root.add(booster);
  const parts = {
    shellTop: makePart("shellTop"), shellBottom: makePart("shellBottom"), board: makePart("board"), gate: makePart("gate"),
    cells: makePart("cells"), smart: makePart("smart"),
  };
  for (const k of ["shellTop", "shellBottom", "board", "gate", "cells"]) booster.add(parts[k]);
  root.add(parts.smart);

  // the bottom half-shell: anthracite rubber, HOLLOW (floor + walls), the grey belt round the split, the port, the torch
  {
    const P = parts.shellBottom;
    const rub = solid(new THREE.Color(0.078, 0.08, 0.088), { rough: 0.78 });
    const belt = solid(new THREE.Color(0.3, 0.3, 0.305), { rough: 0.7 }); // retouche vendeur 10/12: the rubber band reads light grey (the linked model's bumpers)
    const dark = solid(new THREE.Color(0.02, 0.02, 0.022), { rough: 0.85 });
    const lens = solid(new THREE.Color(0.55, 0.56, 0.58), { rough: 0.08, metal: 0.4, coat: 1 });
    addMesh(P, flat(rrect(kl, kw, 1.6), 0.45, 0, { bevel: 0.2 }), rub);
    addMesh(P, flat(rrect(kl, kw, 1.6, [kl - 0.9, kw - 0.9, 1.2]), half, 0, { bevel: 0.14 }), rub);
    addMesh(P, flat(rrect(kl + 0.3, kw + 0.3, 1.75, [kl - 0.2, kw - 0.2, 1.5]), 0.8, half - 0.55, { bevel: 0.12 }), belt);
    addMesh(P, box(0.5, 1.2, 2.6, 0.12), dark, { pos: [kl / 2 - 0.05, 1.05, 0], edges: false }); //   the output socket
    addMesh(P, box(0.3, 0.38, 1.0, 0.15), dark, { pos: [kl / 2 - 0.02, 1.0, 2.5], edges: false }); //  a charging slot
    addMesh(P, box(0.28, 1.3, 4.6, 0.3), lens, { pos: [-kl / 2 - 0.02, 1.3, 0], edges: false }); //    the torch's window, across the short end
    // retouche vendeur 10/12 (the linked model's silhouette, no text, no logo): light grey rubber bumpers on the four
    // corners (this half; their top halves ride the top shell) and raised ribs along both long flanks
    const bump = solid(new THREE.Color(0.4, 0.4, 0.405), { rough: 0.8 });
    for (const sx of [1, -1]) for (const sz of [1, -1]) {
      addMesh(P, box(2.5, half + 0.05, 2.5, 0.55), bump, { pos: [sx * (kl / 2 - 0.95), half / 2, sz * (kw / 2 - 0.95)], edges: false });
    }
    for (const sz of [1, -1]) for (const x of [-4.2, -1.4, 1.4, 4.2]) {
      addMesh(P, box(1.3, 1.2, 0.5, 0.18), bump, { pos: [x, 0.95, sz * (kw / 2 + 0.05)], edges: false });
    }
    // the lead's plug in the socket (it belongs to the lead; it stays with the tray)
    addMesh(P, box(1.6, 1.15, 2.3, 0.3), solid(new THREE.Color(0.06, 0.06, 0.065), { rough: 0.6 }), { pos: [kl / 2 + 0.75, 1.05, 0] });
  }
  // the top half-shell: warm light grey, satin — it takes the low sun. A darker varnished panel, two LEDs, a button
  const ledMats = [];
  {
    const P = parts.shellTop;
    // retouche vendeur 10/12: the linked model's look — a dark grey body, a near-black face (no text, no logo, no figure)
    const paint = solid(new THREE.Color(0.15, 0.15, 0.158), { rough: 0.6, env: 0.3 }); // satin: the low sun mirrored in it burned white (B01-voiture, 09/12)
    const panel = solid(new THREE.Color(0.045, 0.046, 0.05), { rough: 0.45 }); // no varnish: it mirrored the sun
    const rubber = solid(new THREE.Color(0.07, 0.072, 0.078), { rough: 0.7 });
    addMesh(P, flat(rrect(kl, kw, 1.6), half, half, { bevel: 0.6, round: 3 }), paint);
    addMesh(P, flat(rrect(10.6, 5.0, 1.1), 0.08, kt - 0.02, { bevel: 0.03 }), panel, { edgeOpacity: 0.5 });
    // four round charge lights in a row along the face (they light veille with `live`)
    for (const x of [-2.4, -1.2, 0, 1.2]) {
      const m = solid(new THREE.Color(0.12, 0.125, 0.13), { rough: 0.12, coat: 0.8 });
      ledMats.push(m);
      addMesh(P, cyl(0.3, 0.16, 0.05, 20), m, { pos: [x, kt + 0.12, -1.6], edges: false });
    }
    // two round buttons, light grey rubber rings on the dark face
    const ring = solid(new THREE.Color(0.4, 0.4, 0.405), { rough: 0.75 });
    for (const x of [2.9, 4.6]) {
      addMesh(P, cyl(0.82, 0.14, 0.05, 32), ring, { pos: [x, kt + 0.07, 1.1], edges: false });
      addMesh(P, cyl(0.58, 0.3, 0.1, 32), rubber, { pos: [x, kt + 0.17, 1.1] });
    }
    // the bumpers' top halves, on the four corners
    for (const sx of [1, -1]) for (const sz of [1, -1]) {
      addMesh(P, box(2.5, half + 0.05, 2.5, 0.55), ring, { pos: [sx * (kl / 2 - 0.95), half + half / 2, sz * (kw / 2 - 0.95)], edges: false });
    }
  }
  // the board: dark matt green-grey, a tin bus (cut under the gate), a chip, two capacitors, the cells' tabs land on it
  let traceGeo;
  {
    const P = parts.board;
    const pcb = solid(new THREE.Color(0.06, 0.085, 0.072), { rough: 0.8 });
    const tin = solid(new THREE.Color(0.55, 0.555, 0.56), { rough: 0.35, metal: 0.45 });
    const chip = solid(new THREE.Color(0.05, 0.05, 0.055), { rough: 0.45 });
    const can = solid(new THREE.Color(0.6, 0.6, 0.62), { rough: 0.3, metal: 0.4 });
    addMesh(P, box(7.4, 0.16, 6.6, 0.05), pcb, { pos: [3.8, 0.75, 0], edgeOpacity: 0.5 });
    addMesh(P, box(GATE_X - 0.35 - TRACE[0], 0.14, 1.5, 0.05), tin, { pos: [(TRACE[0] + GATE_X - 0.35) / 2, 0.9, 0], edges: false });
    addMesh(P, box(TRACE[1] - GATE_X - 0.35, 0.14, 1.5, 0.05), tin, { pos: [(GATE_X + 0.35 + TRACE[1]) / 2, 0.9, 0], edges: false });
    addMesh(P, box(1.6, 0.3, 1.6, 0.08), chip, { pos: [1.9, 0.98, -2.2], edgeOpacity: 0.5 });
    for (const z of [2.3, -2.4]) addMesh(P, cyl(0.36, 0.85, 0.06, 20), can, { pos: [6.3, 1.26, z], edgeOpacity: 0.4 });
    traceGeo = new THREE.TubeGeometry(new THREE.LineCurve3(new THREE.Vector3(TRACE[0], 0, 0), new THREE.Vector3(TRACE[1], 0, 0)), 40, 0.42, 10, false);
    traceGeo.scale(1, 0.32, 1).translate(0, 0.99, 0);
  }
  const boardFlow = flowMat(BRAND.veille, 1.6, { period: 1.6, duty: 0.5, comet: 0.8, inflate: 0.02 });
  const boardBack = flowMat(BRAND.signal, 1.8, { span: 3.5, dash: 0, comet: 1.2, inflate: 0.04 });
  sleeve(parts.board, traceGeo, boardFlow);
  sleeve(parts.board, traceGeo, boardBack);
  for (const m of [boardFlow, boardBack]) m.uniforms.uLen.value = TRACE[1] - TRACE[0];
  const GATE_S = (GATE_X - 0.35 - TRACE[0]) / (TRACE[1] - TRACE[0]); // where the gate stands along the bus

  // THE GATE: a little door across the current's path — a frame on a sill, a steel leaf on a hinge (camera side, +z)
  const leaf = new THREE.Group();
  const leafMat = solid(new THREE.Color(0.7, 0.69, 0.66), { rough: 0.32, metal: 0.45 });
  const sillMat = glow(BRAND.veille, 1.3);
  {
    const P = parts.gate;
    const frame = solid(new THREE.Color(0.32, 0.325, 0.33), { rough: 0.45, metal: 0.35 });
    addMesh(P, box(0.7, 0.12, 2.7, 0.04), sillMat, { pos: [GATE_X, 0.9, 0], edges: false });
    for (const z of [1.3, -1.3]) addMesh(P, box(0.36, 1.9, 0.3, 0.08), frame, { pos: [GATE_X, 0.85 + 0.95, z], edgeOpacity: 0.6 });
    addMesh(P, box(0.46, 0.3, 2.9, 0.08), frame, { pos: [GATE_X, 2.85, 0], edgeOpacity: 0.6 });
    leaf.position.set(GATE_X, 0.95, 1.12);
    const leafMesh = addMesh(P, box(0.16, 1.72, 2.12, 0.05), leafMat, { pos: [0, 0.86, -1.08] });
    leaf.add(leafMesh);
    addMesh(P, cyl(0.14, 0.2, 0.04, 12), frame, { pos: [0.14, 0.86, -1.8], rot: [0, 0, Math.PI / 2], edges: false });
    leaf.add(P.children[P.children.length - 1]);
    P.add(leaf);
  }
  // THE CELLS: three lithium cells (Ø 2.1 × 7, in series) under dark film, nickel strips across their ends, two tabs
  const cellsGlow = glow(BRAND.veille, 1.2, { additive: true });
  const filmMat = solid(new THREE.Color(0.09, 0.1, 0.12), { rough: 0.38, coat: 0.55, coatRough: 0.25 });
  let neckLiGroup;
  {
    const P = parts.cells;
    const nickel = solid(new THREE.Color(0.68, 0.67, 0.64), { rough: 0.3, metal: 0.45 });
    const capMat = solid(new THREE.Color(0.55, 0.55, 0.56), { rough: 0.3, metal: 0.45 });
    const { d, l } = BOOSTER.cells;
    const cy = 0.42 + d / 2;
    for (const z of [-2.2, 0, 2.2]) {
      addMesh(P, cyl(d / 2, l - 0.3, 0.14, 40), filmMat, { pos: [CELL_X, cy, z], rot: [0, 0, Math.PI / 2], edgeOpacity: 0.55 });
      for (const s of [1, -1]) {
        addMesh(P, cyl(d / 2 - 0.12, 0.16, 0.04, 32), capMat, { pos: [CELL_X + s * (l / 2 - 0.08), cy, z], rot: [0, 0, Math.PI / 2], edges: false });
        const ring = new THREE.Mesh(new THREE.TorusGeometry(d / 2 - 0.06, 0.07, 8, 40), cellsGlow);
        ring.rotation.y = Math.PI / 2;
        ring.position.set(CELL_X + s * (l / 2 - 0.36), cy, z);
        P.add(ring);
      }
    }
    P.userData.part.mats.add(cellsGlow);
    for (const s of [1, -1]) addMesh(P, box(0.12, 1.7, 6.3, 0.04), nickel, { pos: [CELL_X + s * (l / 2 + 0.06), cy, 0], edges: false });
    for (const z of [1.6, -1.6]) addMesh(P, box(1.2, 0.08, 0.9, 0.02), nickel, { pos: [CELL_X + l / 2 + 0.6, cy - 0.5, z], edges: false });
    // THE WIDE NECK at the pack's output (the principle): glass, straight and broad — the flood passes
    neckLiGroup = new THREE.Group();
    neckLiGroup.position.set(CELL_X, cy + d / 2 + 0.1, 0);
    P.add(neckLiGroup);
  }
  // THE CLAMP BOX (the « smart » box on the lead): dark plastic, a grey face, ONE LED, a measuring strip along its edge
  const ledGlow = glow(BRAND.veille, 1.8);
  const probeMat = glow(BRAND.veille, 1.1, { additive: true });
  const probeRun = glow(BRAND.veille, 2.0, { additive: true });
  let probeBead;
  const [sl, sh, sw] = BOOSTER.smart.size; // 9 × 3.2 × 5
  {
    const P = parts.smart;
    const body = solid(new THREE.Color(0.085, 0.088, 0.095), { rough: 0.5, coat: 0.25 });
    const face = solid(new THREE.Color(0.2, 0.2, 0.205), { rough: 0.6 });
    const gland = solid(new THREE.Color(0.05, 0.05, 0.055), { rough: 0.7 });
    addMesh(P, box(sl, sh, sw, 0.9), body);
    addMesh(P, flat(rrect(sl - 2.6, sw - 1.6, 0.6), 0.1, sh / 2 - 0.04, { bevel: 0.04 }), face, { edgeOpacity: 0.45 });
    addMesh(P, cyl(0.85, 0.3, 0.08, 32), solid(new THREE.Color(0.06, 0.06, 0.065), { rough: 0.3 }), { pos: [-2.3, sh / 2 + 0.12, 0], edges: false });
    const led = new THREE.Mesh(cyl(0.62, 0.34, 0.1, 32, 0.4), ledGlow);
    led.position.set(-2.3, sh / 2 + 0.36, 0);
    P.add(led);
    P.userData.part.mats.add(ledGlow);
    addMesh(P, cyl(0.62, 1.0, 0.1, 20).rotateZ(Math.PI / 2), gland, { pos: [-sl / 2 - 0.4, 0, 0], edges: false });
    for (const z of [1.2, -1.2]) addMesh(P, cyl(0.62, 1.0, 0.1, 20).rotateZ(Math.PI / 2), gland, { pos: [sl / 2 + 0.4, 0, z], edges: false });
    const strip = new THREE.Mesh(new THREE.BoxGeometry(sl - 1.8, 0.1, 0.1), probeMat);
    strip.position.set(0, sh / 2 - 0.5, sw / 2 + 0.02);
    probeBead = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.14, 0.14), probeRun);
    probeBead.position.copy(strip.position);
    P.add(strip, probeBead);
    P.userData.part.mats.add(probeMat).add(probeRun);
  }

  /* ── THE LEADS: booster → box (black), box → red clamp (red), box → black clamp (black) ── */
  const lead = makeRope(BOOSTER.cableR, 40, 10);
  const redLeg = makeRope(BOOSTER.cableR, 64, 10);
  const blackLeg = makeRope(BOOSTER.cableR, 64, 10);
  const sheathK = solid(new THREE.Color(0.055, 0.055, 0.06), { rough: 0.45, coat: 0.4 });
  const sheathR = solid(SIGNAL.clone().multiplyScalar(0.8), { rough: 0.45, coat: 0.5 });
  const sheathB = solid(new THREE.Color(0.055, 0.055, 0.06), { rough: 0.45, coat: 0.4 });
  const leadMesh = put(root, lead.geo, sheathK);
  const redMesh = put(root, redLeg.geo, sheathR);
  const blackMesh = put(root, blackLeg.geo, sheathB);
  for (const m of [leadMesh, redMesh, blackMesh]) m.frustumCulled = false;
  const mk = (color, k, o) => flowMat(color, k, o);
  const leadFlow = mk(BRAND.veille, 1.7, { period: 3.2 }), redFlow = mk(BRAND.veille, 1.7, { period: 3.2 });
  const leadBack = mk(BRAND.signal, 1.9, { span: 7, dash: 0, comet: 2.2, inflate: 0.12 });
  const redBack = mk(BRAND.signal, 1.9, { span: 7, dash: 0, comet: 2.2, inflate: 0.12 });
  const leadLive = mk(BRAND.veille, 0.55, { duty: 1, comet: 0, inflate: 0.04 });
  const redLive = mk(BRAND.veille, 0.55, { duty: 1, comet: 0, inflate: 0.04 });
  const blackLive = mk(BRAND.veille, 0.55, { duty: 1, comet: 0, inflate: 0.04 });
  for (const m of [leadFlow, leadBack, leadLive]) sleeve(root, lead.geo, m);
  for (const m of [redFlow, redBack, redLive]) sleeve(root, redLeg.geo, m);
  sleeve(root, blackLeg.geo, blackLive);

  /* ── THE CLAMPS ── */
  const red = makeClamp(SIGNAL.clone().multiplyScalar(0.85));
  const blk = makeClamp(new THREE.Color(0.06, 0.062, 0.068));
  root.add(red.group, blk.group);
  A.booster = booster;
  A.smart = anchor(parts.smart, 0, sh / 2, 0);
  A.board = anchor(parts.board, 3.8, 1, 0);
  A.gate = anchor(parts.gate, GATE_X, 2, 0);
  A.cells = anchor(parts.cells, CELL_X, 1.5, 0);
  A.redClamp = red.group;
  A.blackClamp = blk.group;

  /* ── THE PRINCIPLE: a « goulet » at each pack's output ── */
  const neckGlass = (prof) => {
    const geo = lathe(prof, 64, { crease: 30 });
    const mat = glass(BRAND.ink, { base: 0.01, rim: 0.32, power: 2.4, edge: 0.55, spec: 0.3, through: 0.18 });
    const mesh = new THREE.Mesh(geo, mat);
    asShell([mesh], 16);
    const e = edgesOf(geo, { width: 2, opacity: 0.75 });
    mesh.add(e);
    return { mesh, mat, edge: e.material };
  };
  const NH = 15; // the necks' height (cm)
  const leadProf = [[5.0, 0], [4.9, 0.8], [1.6, 4.8], [BATTERY.neck.lead, NH]];
  const liProf = [[4.6, 0], [BATTERY.neck.li, 1.8], [BATTERY.neck.li, NH]];
  const neckLeadGroup = new THREE.Group();
  neckLeadGroup.position.set(AX - 1, AY + bh + 0.05, AZ - 2);
  root.add(neckLeadGroup);
  const nLead = neckGlass(leadProf);
  const nLi = neckGlass(liProf);
  neckLeadGroup.add(nLead.mesh);
  neckLiGroup.add(nLi.mesh);
  A.neckLead = anchor(neckLeadGroup, 0, 4.8, 0);
  A.neckLi = anchor(neckLiGroup, 0, NH * 0.5, 0);
  const radiusAt = (prof, s) => {
    for (let i = 1; i < prof.length; i++) if (s <= prof[i][1]) return prof[i - 1][0] + (prof[i][0] - prof[i - 1][0]) * clamp01((s - prof[i - 1][1]) / (prof[i][1] - prof[i - 1][1]));
    return prof[prof.length - 1][0];
  };
  // the rush: streaks of current — red, piling up at the narrow throat; green, a flood through the wide one
  const streakGeo = new THREE.CapsuleGeometry(0.2, 1, 3, 8);
  const jamMat = glow(BRAND.signal, 2.0, { additive: true });
  const floodMat = glow(BRAND.veille, 1.5, { additive: true });
  const JAM_N = 48, FLOOD_N = 46;
  const jam = new THREE.InstancedMesh(streakGeo, jamMat, JAM_N);
  const flood = new THREE.InstancedMesh(streakGeo, floodMat, FLOOD_N);
  jam.frustumCulled = false;
  flood.frustumCulled = false;
  neckLeadGroup.add(jam);
  neckLiGroup.add(flood);
  const jamS = Array.from({ length: JAM_N }, (_, i) => ({ f: R(), a: R() * 6.283, r: 0.25 + 0.7 * Math.sqrt(R()), pass: i % 9 === 0 }));
  const floodS = Array.from({ length: FLOOD_N }, () => ({ f: R(), a: R() * 6.283, r: 0.15 + 0.8 * Math.sqrt(R()) }));
  // frost on the narrow neck (the cold lead battery): flakes on the glass
  const NECK_N = 60;
  const neckFrost = new THREE.InstancedMesh(flakeGeo, frostMat, NECK_N);
  neckFrost.frustumCulled = false;
  neckLeadGroup.add(neckFrost);
  const neckFl = [];
  for (let i = 0; i < NECK_N; i++) {
    const s = 0.4 + R() * (NH - 1), a = R() * 6.283, r = radiusAt(leadProf, s) + 0.05;
    const nrm = new THREE.Vector3(Math.cos(a), 0, Math.sin(a));
    neckFl.push({ p: new THREE.Vector3(r * Math.cos(a), s, r * Math.sin(a)), q: new THREE.Quaternion().setFromUnitVectors(UP, nrm), s: 0.16 + R() * 0.26, h: R() });
  }

  /* ── where things stand ── */
  const yaw0 = BOOSTER.rest.yaw;
  const restP = new THREE.Vector3(...BOOSTER.rest.at);
  const heldP = new THREE.Vector3(...BOOSTER.held.at);
  const restQ = new THREE.Quaternion().setFromAxisAngle(UP, yaw0);
  const boxRestP = new THREE.Vector3(...OPEN.smart.rest).applyQuaternion(restQ).add(restP);
  const boxQ = restQ.clone().multiply(new THREE.Quaternion().setFromAxisAngle(UP, Math.PI)); // its legs toward the nose and the bay
  const toBox = (from) => new THREE.Vector3().subVectors(boxRestP, from).setY(0).normalize();
  // the bites: the post between the jaws, handles up toward the box; the earth eye; the hover; lying on the wing
  const bitePose = (at, rise, lean = 0.55) => {
    const h = toBox(at).multiplyScalar(1 - lean * 0.4).add(new THREE.Vector3(0, lean, 0)).normalize();
    const side = new THREE.Vector3().crossVectors(h, UP);
    const q = clampQ(h, side);
    const p = at.clone().setY(at.y - rise).sub(new THREE.Vector3(0, 0, BITE).applyQuaternion(q));
    return { p, q };
  };
  const P_PLUS = bitePose(plusP, 1.0);
  const P_MINUS = bitePose(minusP, 1.0);
  const earthP = new THREE.Vector3(...ENGINE.earth);
  const P_EARTH = bitePose(earthP.clone().setY(earthP.y + 0.6), 0, 0.7);
  const hoverH = new THREE.Vector3(0.12, 1, 0.18).normalize();
  const hoverQ = clampQ(hoverH, new THREE.Vector3().crossVectors(hoverH, new THREE.Vector3(1, 0, 0)).add(new THREE.Vector3(0, 0, 0.001)));
  const P_HOVER = { p: new THREE.Vector3(...CLAMP.hover), q: hoverQ };
  const lyingH = new THREE.Vector3(1, 0, 0.12).normalize();
  const lyingQ = clampQ(lyingH, UP);
  const lyingTip = new THREE.Vector3(...BOOSTER.rest.at).add(new THREE.Vector3(24, 2.05, -4)); // on the wing, behind the booster: out of the lens → battery axis of POSE0
  const P_LYING = { p: lyingTip, q: lyingQ };
  const swayDir = new THREE.Vector3().subVectors(earthP, minusP).setY(0).normalize();
  const swayAxis = new THREE.Vector3().crossVectors(UP, swayDir).normalize();

  // scratch (update allocates nothing)
  const tA = new THREE.Vector3(), tB = new THREE.Vector3(), tC = new THREE.Vector3(), tD = new THREE.Vector3(), tE = new THREE.Vector3();
  const qA = new THREE.Quaternion(), qB = new THREE.Quaternion(), qRide = new THREE.Quaternion(), qSway = new THREE.Quaternion();
  const eul = new THREE.Euler(0, 0, 0, "YXZ");
  const bx = new THREE.Vector3(), bz = new THREE.Vector3(); // the box's axes in the world
  const redP = new THREE.Vector3(), blkP = new THREE.Vector3(), redQ = new THREE.Quaternion(), blkQ = new THREE.Quaternion();
  const rear = new THREE.Vector3(), hdir = new THREE.Vector3(), headP = new THREE.Vector3(), headT = new THREE.Vector3();
  const plugP = new THREE.Vector3(), boxIn = new THREE.Vector3(), exitR = new THREE.Vector3(), exitB = new THREE.Vector3();
  const mtx = new THREE.Matrix4(), scl = new THREE.Vector3(), sP = new THREE.Vector3(), sQ = new THREE.Quaternion();
  let lastFrost = -1, lastNeckFrost = -1;

  const flakes = (mesh, list, amount, k = 1) => {
    for (let i = 0; i < list.length; i++) {
      const f = list[i];
      const s = f.h < amount ? f.s * k * Math.min(1, (amount - f.h) * 6) : 0;
      scl.set(s, s, s);
      mtx.compose(f.p, f.q, scl);
      mesh.setMatrixAt(i, mtx);
    }
    mesh.instanceMatrix.needsUpdate = true;
  };
  flakes(lidFrost, lidFl, 0);
  flakes(neckFrost, neckFl, 0);

  /** Seat a clamp on its rope: the clamp's rear (boot end) rides the rope's head until it settles on its pose. */
  const ride = (clampObj, rope, k, poseP, poseQ, open) => {
    if (k >= 0.999) {
      clampObj.group.position.copy(poseP);
      clampObj.group.quaternion.copy(poseQ);
    } else {
      rope.at(k, headP, headT);
      qRide.setFromUnitVectors(ZAX, tA.copy(headT).negate());
      const settle = ease(seg(0.8, 1, k));
      clampObj.group.quaternion.copy(qRide).slerp(poseQ, settle);
      clampObj.group.position.copy(headP).sub(tA.set(0, 0, CL).applyQuaternion(clampObj.group.quaternion));
    }
    clampObj.upper.rotation.x = open;
    clampObj.lower.rotation.x = -open;
    clampObj.group.visible = k > 0.01;
  };
  const legPath = (rope, exit, pose, k, dive) => {
    rear.set(0, 0, CL).applyQuaternion(pose.q).add(pose.p);
    hdir.set(0, 0, 1).applyQuaternion(pose.q);
    const dist = exit.distanceTo(rear);
    const rise = Math.min(2.5, 0.15 * dist) + Math.max(0, dist - 40) * 0.08; // a long lead is carried over what it crosses
    // a lead bound for the bay drops over the wing's inner edge at once, behind the box: it never crosses the hero
    tC.copy(exit).addScaledVector(bx, Math.min(7, 0.4 * dist) * (1 - 0.6 * dive)).add(tE.set(0, rise * (1 - dive) - 2 * dive, -9 * dive));
    tD.copy(rear).addScaledVector(hdir, Math.min(9, 0.4 * dist)).add(tE.set(0, rise * 0.6, 0));
    rope.set(exit, tC, tD, rear);
    rope.draw(k);
  };
  const poseR = { p: redP, q: redQ }, poseB = { p: blkP, q: blkQ };
  const LIVES = [leadLive, redLive, blackLive];
  const NECKS = [nLead, nLi], NECK_G = [neckLeadGroup, neckLiGroup];
  const win = (o, e) => ease(seg(o.win[0], o.win[1], e));
  const segFlow = (m, D, d0, L, f, phase) => {
    const h = clamp01((D - d0) / L);
    m.uniforms.uLen.value = L;
    m.uniforms.uHead.value = h;
    m.uniforms.uAmount.value = f > 0 && h > 0 ? 1 : 0;
    m.uniforms.uPhase.value = phase;
    m.uniforms.uComet.value = 1.4 * (1 - seg(0.97, 1, h));
  };
  const segBack = (m, DB, bk, d0, L, stop) => {
    const h = clamp01((DB - d0) / L);
    m.uniforms.uLen.value = L;
    m.uniforms.uDir.value = -1;
    m.uniforms.uHead.value = 1 - h * (1 - stop);
    m.uniforms.uAmount.value = bk > 0 && h > 0 && (h < 1 || stop > 0) ? 1 : 0;
  };

  return {
    root, parts, A,
    update(p, time, px) {
      void px; void p.crank; void p.mood;
      /* the booster: on the wing → raised in your hand */
      const lift = ease(clamp01(p.lift));
      booster.position.lerpVectors(restP, heldP, lift);
      eul.set(BOOSTER.held.tilt * lift, yaw0 + (BOOSTER.held.yaw - yaw0) * lift, 0);
      booster.quaternion.setFromEuler(eul);

      /* the éclaté, in cascade */
      const e = clamp01(p.explode);
      const eTop = win(OPEN.shellTop, e), eBox = win(OPEN.smart, e), eBoard = win(OPEN.board, e), eGate = win(OPEN.gate, e);
      const uCells = seg(OPEN.cells.win[0], OPEN.cells.win[1], e);
      parts.shellTop.position.set(0, OPEN.shellTop.to[1] * out2(eTop), 0);
      parts.shellTop.rotation.set(OPEN.shellTop.tilt * eTop, 0, 0.05 * Math.sin(Math.PI * eTop)); // it lifts off a hair unevenly
      parts.board.position.set(OPEN.board.to[0] * eBoard, OPEN.board.to[1] * eBoard, 0);
      parts.gate.position.set(OPEN.board.to[0] * eBoard, OPEN.board.to[1] * eBoard + OPEN.gate.lift * eGate, 0);
      parts.cells.position.set(OPEN.cells.to[0] * ease(seg(0.3, 1, uCells)), OPEN.cells.to[1] * ease(seg(0, 0.5, uCells)), 0);
      // the box stays on the wing, on its lead: it rises a hair, in its turn
      parts.smart.position.copy(boxRestP);
      parts.smart.position.y += OPEN.smart.lift * eBox;
      parts.smart.quaternion.copy(boxQ);
      bx.set(1, 0, 0).applyQuaternion(parts.smart.quaternion);
      bz.set(0, 0, 1).applyQuaternion(parts.smart.quaternion);

      /* the gate */
      const g = clamp01(p.gate);
      leaf.rotation.y = -1.5 * ease(g);
      const hit = seg(0.9, 1, p.back) * (1 - g); // the return butts on the shut door
      leafMat.emissive.copy(SIGNAL).multiplyScalar(0.9 * hit);
      setGlow(sillMat, 1.3 * g);
      sillMat.visible = g > 0.02;

      /* the cells */
      const c = clamp01(p.cells);
      setGlow(cellsGlow, 1.2 * c);
      filmMat.emissive.copy(VEILLE).multiplyScalar(0.05 * c);
      // retouche vendeur 10/12: the booster's own LED breathes while it is live (the subject moves by itself)
      for (let i = 0; i < ledMats.length; i++) ledMats[i].emissive.copy(VEILLE).multiplyScalar(1.6 * clamp01(p.live) * (0.72 + 0.28 * Math.sin(time * 2 * Math.PI * 0.9 - 0.5 * i)));

      /* the clamp box: its LED, its measuring strip */
      const led = Math.max(-1, Math.min(1, p.led));
      setGlow(ledGlow, 1.8 * Math.abs(led), led < 0 ? SIGNAL : VEILLE);
      ledGlow.visible = Math.abs(led) > 0.02;
      const pr = clamp01(p.probe);
      setGlow(probeMat, 0.9 * pr);
      setGlow(probeRun, 2.0 * pr);
      probeBead.position.x = (sl / 2 - 1.6) * Math.sin(time * 1.7);
      probeBead.visible = pr > 0.02;

      /* the leads and the clamps */
      const k = clamp01(p.cable);
      const kLead = seg(0, 0.25, k), kLeg = seg(0.25, 1, k);
      parts.smart.visible = k > 0.2;
      // the lead: from the plug, out along the booster, into the box's −x gland
      plugP.set(kl / 2 + 1.55, 1.05, 0).applyQuaternion(booster.quaternion).add(booster.position);
      tC.set(1, 0, 0).applyQuaternion(booster.quaternion);
      boxIn.copy(parts.smart.position).addScaledVector(bx, -sl / 2 - 0.9);
      tB.copy(plugP).addScaledVector(tC, 4.5);
      tD.copy(boxIn).addScaledVector(bx, -4.5);
      lead.set(plugP, tB, tD, boxIn);
      lead.draw(kLead);
      leadMesh.visible = kLead > 0.01;
      exitR.copy(parts.smart.position).addScaledVector(bx, sl / 2 + 0.9).addScaledVector(bz, 1.2);
      exitB.copy(parts.smart.position).addScaledVector(bx, sl / 2 + 0.9).addScaledVector(bz, -1.2);
      // where each clamp should be
      const swapped = p.swap > 0.5;
      const cl = clamp01(p.clamp);
      if (swapped) { redP.copy(P_MINUS.p); redQ.copy(P_MINUS.q); } else { redP.copy(P_PLUS.p); redQ.copy(P_PLUS.q); }
      redP.y += 3 * (1 - cl);
      if (swapped) {
        blkP.copy(P_PLUS.p); blkQ.copy(P_PLUS.q);
      } else {
        const d = ease(clamp01(p.doubt)), b = ease(clamp01(p.black));
        const sway = Math.sin(time * 1.1) * d;
        tA.copy(P_HOVER.p).addScaledVector(swayDir, 6 * sway);
        qSway.setFromAxisAngle(swayAxis, 0.16 * sway);
        qA.copy(P_HOVER.q).premultiply(qSway);
        blkP.lerpVectors(P_LYING.p, tA, d);
        blkQ.copy(P_LYING.q).slerp(qA, d);
        if (b > 0) {
          blkP.lerp(P_EARTH.p, b);
          blkP.y += 9 * Math.sin(Math.PI * b);
          blkQ.slerp(P_EARTH.q, b);
        }
      }
      legPath(redLeg, exitR, poseR, kLeg, 1);
      legPath(blackLeg, exitB, poseB, kLeg, swapped ? 1 : clamp01(Math.max(p.doubt, p.black)));
      redMesh.visible = blackMesh.visible = kLeg > 0.01;
      const openR = 0.2 + 0.28 * (1 - cl); //  0.2: the jaws round the post
      let openB;
      if (swapped) openB = 0.2;
      else {
        const d = clamp01(p.doubt), b = clamp01(p.black);
        openB = 0.34 * clamp01(d + b) * (1 - seg(0.82, 1, b)) + 0.2 * seg(0.82, 1, b);
      }
      ride(red, redLeg, kLeg, redP, redQ, openR);
      ride(blk, blackLeg, kLeg, blkP, blkQ, openB);
      const live = clamp01(p.live);
      red.steel.emissive.copy(VEILLE).multiplyScalar(0.25 * live);
      blk.steel.emissive.copy(VEILLE).multiplyScalar(0.25 * live);

      /* the flows */
      const Lb = TRACE[1] - TRACE[0], Ll = lead.length, Lr = redLeg.length, Ls = starterW.length;
      blackLive.uniforms.uLen.value = blackLeg.length;
      leadLive.uniforms.uLen.value = Ll;
      redLive.uniforms.uLen.value = Lr;
      const f = clamp01(p.flow);
      const D = f * (Lb + Ll + Lr + Ls);
      const phase = time * 9;
      segFlow(boardFlow, D, 0, Lb, f, phase);
      segFlow(leadFlow, D, Lb, Ll, f, phase);
      segFlow(redFlow, D, Lb + Ll, Lr, f, phase);
      segFlow(starterFlow, D, Lb + Ll + Lr, Ls, f, phase);
      // the return: up the red leg, up the lead, into the booster — it butts on the gate
      const bk = clamp01(p.back);
      const Lg = Lb * (1 - GATE_S);
      const DB = bk * (Lr + Ll + Lg);
      segBack(redBack, DB, bk, 0, Lr, 0);
      segBack(leadBack, DB, bk, Lr, Ll, 0);
      segBack(boardBack, DB, bk, Lr + Ll, Lg, GATE_S);
      // the dead battery's own feeble current: it leaves the + post and stalls
      const tr = clamp01(p.trickle);
      starterTrickle.uniforms.uHead.value = 0.24 * out2(tr);
      starterTrickle.uniforms.uPhase.value = tr * 12;
      starterTrickle.uniforms.uAmount.value = tr > 0 ? 1 - 0.45 * seg(0.7, 1, tr) : 0;
      // the alternator, charging the battery back
      const ch = clamp01(p.charging);
      altCharge.uniforms.uHead.value = Math.min(1, ch * 1.6);
      altCharge.uniforms.uPhase.value = time * 6;
      altCharge.uniforms.uAmount.value = ch;
      altCharge.uniforms.uComet.value = 1.2 * (1 - seg(0.6, 0.65, ch));
      // live: the leads alive, a steady veille under the dashes
      for (let i = 0; i < 3; i++) {
        LIVES[i].uniforms.uAmount.value = live * (leadMesh.visible ? 1 : 0);
        LIVES[i].uniforms.uHead.value = 1;
      }

      /* the battery: dead, its gauge, its frost */
      const dead = clamp01(p.dead);
      deadMat.opacity = dead;
      deadMat.visible = dead > 0.01;
      const lv = clamp01(p.charge + 0.012 * Math.sin(time * 3.2) * ch);
      fill.scale.y = Math.max(0.001, lv * gaugeH);
      fill.visible = lv > 0.005;
      level.position.y = 0.7 + lv * gaugeH;
      level.visible = lv > 0.005;
      fillMat.uniforms.uAmount.value = 1;
      setGlow(levelMat, 1.75 + 0.4 * ch * Math.sin(time * 2.4) ** 2); // 1.1 did not read at 270 px (B01-acte1)
      A.gauge.position.y = 0.7 + lv * gaugeH;
      const fr = clamp01(p.frost);
      if (fr !== lastFrost) { flakes(lidFrost, lidFl, fr); lastFrost = fr; }

      /* the principle: the necks, the rush */
      const nk = clamp01(p.neck);
      const ng = ease(nk);
      for (let i = 0; i < 2; i++) {
        NECKS[i].mat.uniforms.uAmount.value = nk;
        NECKS[i].edge.opacity = 0.75 * nk;
        NECKS[i].mesh.scale.set(1, Math.max(0.001, ng), 1);
        NECK_G[i].visible = nk > 0.01;
      }
      const nf = nk * Math.max(fr, 0.5);
      if (nf !== lastNeckFrost) { flakes(neckFrost, neckFl, nf); lastNeckFrost = nf; }
      const rush = clamp01(p.rush);
      jam.visible = flood.visible = rush > 0.01 && nk > 0.5;
      if (jam.visible) {
        setGlow(jamMat, 2.0 * rush);
        setGlow(floodMat, 1.5 * rush);
        for (let i = 0; i < JAM_N; i++) {
          const s0 = jamS[i];
          const u = (s0.f + time * (s0.pass ? 0.07 : 0.2)) % 1;
          let s, r, len;
          if (s0.pass) { s = 4.8 + u * (NH - 5.5); r = 0.5 * s0.r; len = 1.1; }
          else { s = 0.5 + 4.1 * (1 - (1 - u) ** 2.4); r = radiusAt(leadProf, s) * 0.85 * s0.r; len = 1.3 * (1 - 0.55 * u); }
          const vis = Math.min(1, u * 8, (1 - u) * 8) * rush;
          sP.set(r * Math.cos(s0.a + u * 0.6), s, r * Math.sin(s0.a + u * 0.6));
          scl.set(vis * 1.5, vis * len, vis * 1.5);
          mtx.compose(sP, sQ.identity(), scl);
          jam.setMatrixAt(i, mtx);
        }
        jam.instanceMatrix.needsUpdate = true;
        for (let i = 0; i < FLOOD_N; i++) {
          const s0 = floodS[i];
          const u = (s0.f + time * 0.85) % 1;
          const s = 0.3 + u * (NH - 0.6);
          const r = (BATTERY.neck.li - 0.6) * s0.r;
          const vis = Math.min(1, u * 7, (1 - u) * 7) * rush;
          sP.set(r * Math.cos(s0.a), s, r * Math.sin(s0.a));
          scl.set(vis, vis * 2.1, vis);
          mtx.compose(sP, sQ.identity(), scl);
          flood.setMatrixAt(i, mtx);
        }
        flood.instanceMatrix.needsUpdate = true;
      }
    },
  };
}
