// DOSSIER 053 — Carte sans contact : THE TERMINAL, its coil, ITS FIELD and the ruler (docs/053-decors.md).
// Terminal frame (plan.js → TERMINAL): origin at the centre of its contactless coil, on its face; the face looks along
// +z (the field goes out along +z, toward the card); long side y, keypad below (−y); the body behind (−z).
// world.js builds it TWICE: the stranger's terminal (in the bag, then on the bench) and the passer-by's reader
// (`reader: true`, on the quay, the fall: a smaller handheld reader, same field, no ruler).
//
// Solid, three greys and no brand: the dark moulded shell (a slab, the printer's hump behind its top, the ticket slot
// and a stub of paper, a seam down the flanks), a darker bezel round the screen and under the keypad, twelve light grey
// keys. The screen: the amount MASKED (« ••,•• € »: a dash per empty case, a dot per typed one — never a figure),
// its whole part streaming when `digits` > 1; paid: a ring and a tick, veille. The coil: three copper turns just
// under the face, and on them the terminal's own current (signal comets, swinging with the field).
// THE FIELD, the one phenomenon of the film: closed loops round the coil's wire (out of the face, back behind it),
// denser near the wire, dead at `reach`; rounded rings that leave the face and die at `reach`; the slowed oscillation
// (one reversal a second: the comets on the loops turn back) that `wave` pushes until it blurs; the command (`pulse`)
// a train of bright pulses from the face to the card; THE ANSWER (`dip`, the bits of carte.js) the field and the
// coil's current braked in sharp jolts, deepest at the coil, while the bits read line up above the screen.
// The ruler: graduated 0 (the face) → 10 cm along +z, beside the coil, its reach (veille), the card at `gap`.
//
//   buildTerminal({ reader = false } = {}) → { root, parts, A, update(p, time, px) }
//   p = { term, see, screen, digits, typing, field, reach, wave, tone, pulse, dip, ruler, gap, lit }
//   A (anchors, terminal frame): coil (the origin), screen, keypad, top, ruler0, limit (the ruler at `reach`), card (the ruler at `gap`)
import * as THREE from "three";
import { BRAND } from "@kit/brand.js";
import { makePart, addMesh, solid, glow, glass, asShell, setGlow, box, anchor, setPartOpacity } from "@kit/build3d.js";
import { TERMINAL, PAIR } from "./plan.js";
import { BITS, BIT_ON } from "./carte.js";

const TAU = Math.PI * 2;
const INK = new THREE.Color(BRAND.ink);
const VEILLE = new THREE.Color(BRAND.veille);
const SIGNAL = new THREE.Color(BRAND.signal);
const clamp01 = (x) => Math.min(1, Math.max(0, x));
const smooth = (a, b, x) => {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};

/** The passer-by's reader: a plain handheld (no keypad, no printer), the same coil and field, a little smaller. */
const READER = {
  w: 6.6, top: 3.2, bottom: -9.4, t: 2.6,
  screen: { w: 5.0, h: 3.6, y: 0 },
  coil: { w: 5.0, h: 4.6, turns: 3 },
};
/** The same taps as tram.js (the gloved index): [row, col] of the keypad; tap i peaks at typing = (i + 0.35) / 4. */
const TAPS = [[2, 0], [3, 1], [2, 2], [3, 1]];
const Z_COIL = -0.32; // the coil's plane, just under the face
const RULER_Y = -PAIR.rise; // the ruler runs at the card's mid-height: out of every plane of field loops

const C = {
  shell: 0x2c3238, bezel: 0x15181b, seam: 0x0f1113, key: 0x8f969d, screen: 0x050607, paper: 0xa9a59c, copper: 0x9a6a43,
};

/** How deep the reply brakes the field at `dip`: 0, or 1 inside a « 1 » bit (sharp fronts) — the very motif of carte.js. */
function dipAt(dip) {
  const q = dip * BITS.length;
  const b = Math.floor(q);
  if (b < 0 || b >= BITS.length || !BITS[b]) return 0;
  const u = q - b;
  return smooth(BIT_ON[0], BIT_ON[0] + 0.025, u) * (1 - smooth(BIT_ON[1] - 0.025, BIT_ON[1], u));
}

/* ─────────────────────────────────────────────────────────── the field's light
   ONE shader for every conductor of light here (the loops, the coil's current, the rings, the pulses). uv.x is in cm
   along the tube. Its centre line is rebuilt from the normal, so the tube is never thinner than uMinPx on screen.
   In the terminal's frame (vZ): it dies between 0.7·reach and reach; the reply's dip is deepest at the coil; it
   brightens where it reaches the card (uTouch at uGap); the command's pulses are four bright bands from the face to uGap. */
function fieldMat({ minPx = 3, r0 = 0.03, period = 1.2, width = 0.22, base = 0.2, flat = 0 } = {}) {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    fog: false,
    uniforms: {
      uColor: { value: new THREE.Color(BRAND.signal) }, uK: { value: 0 }, uPhase: { value: 0 }, uDir: { value: 1 },
      uPeriod: { value: period }, uWidth: { value: width }, uBase: { value: base }, uFlat: { value: flat },
      uFront: { value: 1 }, uPxInv: { value: 0.001 }, uMinPx: { value: minPx }, uR0: { value: r0 }, uZ0: { value: 0 },
      uReach: { value: PAIR.reach }, uShow: { value: 1e3 }, uDip: { value: 0 }, uGap: { value: PAIR.rest }, uTouch: { value: 0 },
      uHead: { value: 0 }, uStep: { value: 0.6 }, uPulse: { value: 0 }, uTone: { value: 0 },
    },
    vertexShader: /* glsl */ `
      uniform float uFront, uPxInv, uMinPx, uR0, uZ0;
      varying float vM; varying float vZ; varying vec3 vN; varying vec3 vV;
      void main() {
        vec3 c = position - normal * uR0;            // the tube's centre line
        if (c.z > 0.0) c.z *= uFront;                // the front of the field stretches with its reach
        vec4 mv = modelViewMatrix * vec4(c, 1.0);
        vec3 n = normalize(normalMatrix * normal);
        float r = max(uR0, 0.5 * uMinPx * max(-mv.z, 0.5) * uPxInv);
        mv.xyz += n * r;
        vM = uv.x; vZ = c.z + uZ0; vN = n; vV = -mv.xyz;
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor;
      uniform float uK, uPhase, uDir, uPeriod, uWidth, uBase, uFlat, uReach, uShow, uDip, uGap, uTouch, uHead, uStep, uPulse, uTone;
      varying float vM; varying float vZ; varying vec3 vN; varying vec3 vV;
      void main() {
        if (uK < 0.002 || vZ > uShow) discard;
        float band = 1.0;
        if (uFlat < 0.5) {
          // comets along the conductor: a bright head where the field goes, a tail behind (the sense reads on a still)
          float f = fract(uDir * (vM / max(uPeriod, 0.01) - uPhase));
          float b = smoothstep(1.0 - 3.0 * uWidth, 0.95, f) * (1.0 - smoothstep(0.95, 1.0, f));
          band = uBase + (1.0 - uBase) * b;
        }
        float z = vZ;
        float fade = 1.0 - smoothstep(uReach * 0.7, uReach, z);
        // the fall (veille): it only lives in the gap — past the card it is gone
        fade *= 1.0 - 0.9 * uTone * smoothstep(uGap, uGap + 0.45, z);
        float grow = 1.0 - smoothstep(uShow - 0.6, uShow, z);
        fade *= 1.0 - 0.35 * smoothstep(0.4, uReach, z); // denser near the coil, thinner out toward its death
        float dip = 1.0 - uDip * (0.82 - 0.42 * smoothstep(0.0, max(uReach, 0.1), max(z, 0.0)));
        float dz = z - uGap;
        float touch = uTouch * exp(-dz * dz / 0.3);
        float pl = 0.0;
        for (int k = 0; k < 4; k++) {
          float zk = uHead - float(k) * uStep;
          float d = z - zk;
          pl += step(0.0, zk) * step(zk, uGap + 0.1) * exp(-d * d / 0.05);
        }
        pl *= uPulse;
        vec3 n = normalize(vN);
        vec3 v = normalize(vV);
        float core = 0.35 + 0.65 * clamp(abs(dot(n, v)), 0.0, 1.0);
        float I = uK * core * fade * grow * (band * dip * (1.0 + 0.9 * touch) + 2.4 * pl);
        vec3 col = mix(uColor, vec3(1.0), clamp(0.45 * pl + 0.18 * touch, 0.0, 0.6));
        gl_FragColor = vec4(col * I, 1.0);
      }`,
  });
}

/** A tube whose uv.x runs in cm along it (bands keep their size from one conductor to the next). */
function tubeCm(curve, seg, r, radial = 6, closed = false) {
  const geo = new THREE.TubeGeometry(curve, seg, r, radial, closed);
  const L = curve.getLength();
  const uv = geo.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) * L);
  return geo;
}

/** A point at fraction t of the perimeter of a rounded rectangle (half sizes hw, hh, corner r), counter-clockwise from (hw, −). */
function rrPoint(hw, hh, r, t, out) {
  const rr = Math.max(0.01, Math.min(r, hw - 0.01, hh - 0.01));
  const sx = hw - rr;
  const sy = hh - rr;
  const q = (Math.PI * rr) / 2;
  const L = [2 * sy, q, 2 * sx, q, 2 * sy, q, 2 * sx, q];
  let d = ((((t % 1) + 1) % 1) * (4 * q + 4 * (sx + sy)));
  let i = 0;
  while (i < 7 && d > L[i]) d -= L[i++];
  const k = L[i] > 0 ? d / L[i] : 0;
  const arc = (cx, cy, a0) => out.set(cx + rr * Math.cos(a0 + (k * Math.PI) / 2), cy + rr * Math.sin(a0 + (k * Math.PI) / 2));
  switch (i) {
    case 0: return out.set(hw, -sy + 2 * sy * k);
    case 1: return arc(sx, sy, 0);
    case 2: return out.set(sx - 2 * sx * k, hh);
    case 3: return arc(-sx, sy, Math.PI / 2);
    case 4: return out.set(-hw, sy - 2 * sy * k);
    case 5: return arc(-sx, -sy, Math.PI);
    case 6: return out.set(-sx + 2 * sx * k, -hh);
    default: return arc(sx, -sy, 1.5 * Math.PI);
  }
}
/** A closed rounded rectangle at height z, as a curve. */
function ringCurve(hw, hh, r, z = 0, n = 120) {
  const v = new THREE.Vector2();
  const pts = [];
  for (let i = 0; i < n; i++) {
    rrPoint(hw, hh, r, i / n, v);
    pts.push(new THREE.Vector3(v.x, v.y, z));
  }
  return new THREE.CatmullRomCurve3(pts, true, "catmullrom", 0.5);
}

/** A field line round the coil's wire, in the plane through the z axis at azimuth phi: out of the face on the inner
 *  side (toward the axis), over in front, back on the outer side, round behind. (rho0, rho1) its radial span,
 *  (zB, zF) its depth behind and its reach in front, zc the wire's plane. */
class FieldLoop extends THREE.Curve {
  constructor(phi, rho0, rho1, zB, zF, zc) {
    super();
    Object.assign(this, { c: Math.cos(phi), s: Math.sin(phi), rho0, rho1, zB, zF, zc });
  }
  getPoint(u, t = new THREE.Vector3()) {
    const th = u * TAU;
    const e = 0.85; // nearly an ellipse: a field line, not a frame
    const cx = Math.cos(th);
    const sy = Math.sin(th);
    const rc = (this.rho0 + this.rho1) / 2;
    const a = (this.rho1 - this.rho0) / 2;
    const rho = rc - a * Math.sign(cx) * Math.pow(Math.abs(cx), e);
    const z = sy >= 0 ? this.zc + (this.zF - this.zc) * Math.pow(sy, e) : this.zc - (this.zc - this.zB) * Math.pow(-sy, e);
    return t.set(rho * this.c, rho * this.s, z);
  }
}

/** A flat glyph piece on the screen (a dot, a dash), its own glow so each can light alone. */
function screenGlow(part, geo, color, pos, rotZ = 0) {
  const mat = glow(color, 0, { additive: true });
  const mesh = addMesh(part, geo, mat, { pos, rot: [0, 0, rotZ], edges: false });
  mesh.renderOrder = 5;
  return mesh;
}

export function buildTerminal({ reader = false } = {}) {
  const T = reader ? READER : TERMINAL;
  const root = new THREE.Group();
  root.name = reader ? "reader" : "terminal";
  const parts = {
    body: makePart("body"), screen: makePart("screen"), keys: makePart("keys"),
    coil: makePart("coil"), field: makePart("field"), ruler: makePart("ruler"),
  };
  const len = T.top - T.bottom;
  const midY = (T.top + T.bottom) / 2;
  const S = T.screen;

  /* ── the housing ── */
  const shellMat = solid(C.shell, { rough: 0.56, metal: 0.15, env: 0.8 });
  const bezelMat = solid(C.bezel, { rough: 0.32, metal: 0.2, env: 0.9 });
  const seamMat = solid(C.seam, { rough: 0.7 });
  const slabT = reader ? T.t : 2.7;
  const shellGeos = [];
  const slabGeo = box(T.w, len, slabT, reader ? 0.75 : 0.6, 4);
  addMesh(parts.body, slabGeo, shellMat, { pos: [0, midY, -slabT / 2], edgeOpacity: 0.55 });
  shellGeos.push([slabGeo, [0, midY, -slabT / 2]]);
  addMesh(parts.body, box(T.w + 0.06, len - 1.3, 0.1, 0.04), seamMat, { pos: [0, midY, -slabT * 0.42], edges: false }); // the seam of the two shells, down the flanks
  // the bezel round the screen (a dark glossy frame, proud of the face by a hair)
  addMesh(parts.body, box(S.w + 0.7, S.h + 0.7, 0.06, 0.25), bezelMat, { pos: [0, S.y, 0.02], edgeOpacity: 0.45 });
  if (!reader) {
    // the printer's hump behind the top, the ticket slot across the top end, a stub of paper in it
    const humpH = 6.9;
    const humpT = T.t - slabT + 0.5;
    const humpGeo = box(T.w - 0.5, humpH, humpT, 0.75, 4);
    const humpPos = [0, T.top - humpH / 2, -T.t + humpT / 2];
    addMesh(parts.body, humpGeo, shellMat, { pos: humpPos, edgeOpacity: 0.55 });
    shellGeos.push([humpGeo, humpPos]);
    addMesh(parts.body, box(T.w - 1.8, 0.1, 0.24, 0.03), seamMat, { pos: [0, T.top + 0.01, -2.85], edges: false });
    const paper = solid(C.paper, { rough: 0.9, env: 0.4 });
    paper.userData.finish = false;
    addMesh(parts.body, box(T.w - 2.3, 0.4, 0.03, 0.01), paper, { pos: [0, T.top + 0.18, -2.86], edgeOpacity: 0.4 });
    // the keypad's dark panel
    const K = T.keypad;
    addMesh(parts.body, box(3 * K.pitch + 0.5, 4 * K.pitch + 0.4, 0.05, 0.3), bezelMat, { pos: [0, K.y0 - 1.5 * K.pitch, 0.0], edgeOpacity: 0.35 });
  } else {
    // the reader's grip: a dark band round its lower half
    addMesh(parts.body, box(T.w + 0.04, 4.2, T.t + 0.04, 0.6), bezelMat, { pos: [0, T.bottom + 2.6, -T.t / 2], edgeOpacity: 0.4 });
  }
  // its glass twin (`see`): only the nearest surface lights, drawn before the bag (order 11)
  const shellGlass = glass(BRAND.ink, { base: 0, rim: 0.24, power: 2.6, edge: 0.32, spec: 0.14, through: 0.25 });
  const glassGroup = new THREE.Group();
  const glassMeshes = shellGeos.map(([g, pos]) => {
    const m = new THREE.Mesh(g, shellGlass);
    m.position.set(...pos);
    glassGroup.add(m);
    return m;
  });
  asShell(glassMeshes, 11);

  /* ── the screen: black glass, the masked amount, the tick ── */
  const screenMat = solid(C.screen, { rough: 0.16, metal: 0.3, coat: 0.7, env: 1.1 });
  screenMat.userData.finish = false;
  addMesh(parts.screen, box(S.w, S.h, 0.06, 0.08), screenMat, { pos: [0, S.y, 0.05], edgeOpacity: 0.35 });
  const ZS = 0.095; // the glyphs, just over the glass
  const backlight = screenGlow(parts.screen, new THREE.PlaneGeometry(S.w - 0.3, S.h - 0.3), INK, [0, S.y, ZS - 0.01]);
  const header = screenGlow(parts.screen, new THREE.PlaneGeometry(S.w - 1.4, 0.07), INK, [0, S.y + S.h / 2 - 0.55, ZS]);
  const AY = S.y + 1.0; // the amount's line (the bits read come under it)
  const SLOT = [-1.8, -1.05, -0.17, 0.58]; // two cases whole, two cents
  const dotGeo = new THREE.CircleGeometry(0.2, 28);
  const dashGeo = new THREE.PlaneGeometry(0.5, 0.08);
  const dots = [];
  const dashes = [];
  const amount = [];
  if (!reader) {
    SLOT.forEach((x) => {
      dots.push(screenGlow(parts.screen, dotGeo, INK, [x, AY, ZS]));
      dashes.push(screenGlow(parts.screen, dashGeo, INK, [x, AY - 0.27, ZS]));
    });
    amount.push(screenGlow(parts.screen, new THREE.PlaneGeometry(0.1, 0.3), INK, [-0.61, AY - 0.3, ZS], -0.35)); // the comma
    // the euro: an open ring and its two bars
    const euroArc = new THREE.TorusGeometry(0.36, 0.06, 8, 40, TAU * 0.74).rotateZ(TAU * 0.13);
    amount.push(screenGlow(parts.screen, euroArc, INK, [1.62, AY, ZS]));
    amount.push(screenGlow(parts.screen, new THREE.PlaneGeometry(0.5, 0.075), INK, [1.42, AY + 0.09, ZS]));
    amount.push(screenGlow(parts.screen, new THREE.PlaneGeometry(0.5, 0.075), INK, [1.42, AY - 0.09, ZS]));
  } else {
    // the reader asks for a card: a card's outline
    const cardIcon = new THREE.Mesh(tubeCm(ringCurve(1.25, 0.8, 0.2, 0), 120, 0.05, 4, true), glow(INK, 0, { additive: true }));
    cardIcon.position.set(0, AY - 0.15, ZS);
    cardIcon.renderOrder = 5;
    parts.screen.add(cardIcon);
    parts.screen.userData.part.mats.add(cardIcon.material);
    amount.push(cardIcon);
  }
  // the whole part streams (`digits` > 1): dots running right to left through its window
  const RUN_PITCH = 0.75;
  const RUN_N = 4;
  const runners = [];
  if (!reader) for (let k = 0; k < RUN_N; k++) runners.push(screenGlow(parts.screen, dotGeo, INK, [0, AY, ZS]));
  // paid: a ring and a tick, veille
  const tickY = S.y + 0.95; // where the amount was: over the card's edge in the hook
  const tickParts = [
    screenGlow(parts.screen, new THREE.TorusGeometry(0.82, 0.08, 8, 64), VEILLE, [0, tickY, ZS]),
    screenGlow(parts.screen, new THREE.PlaneGeometry(0.5, 0.15), VEILLE, [-0.2, tickY - 0.1, ZS], -TAU / 8),
    screenGlow(parts.screen, new THREE.PlaneGeometry(0.95, 0.15), VEILLE, [0.17, tickY + 0.05, ZS], TAU / 7.2),
  ];

  /* ── the keys ── */
  const keyMat = solid(C.key, { rough: 0.6, metal: 0.1, env: 0.8 });
  const keys = [];
  const KEY_Z = 0.17;
  if (!reader) {
    const K = T.keypad;
    const keyGeo = box(K.key, K.key * 0.8, 0.34, 0.13);
    for (let r = 0; r < K.rows; r++) {
      for (let c = 0; c < K.cols; c++) {
        const m = addMesh(parts.keys, keyGeo, keyMat, { pos: [(c - 1) * K.pitch, K.y0 - r * K.pitch, KEY_Z], edgeOpacity: 0.6 });
        keys.push(m);
      }
    }
    // the nub on the 5, for the thumb
    const nub = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.06, 0.05), keyMat);
    nub.position.set(0, -0.3, 0.18);
    keys[4].add(nub);
  } else {
    const keyGeo = box(1.9, 0.9, 0.3, 0.3);
    for (const x of [-1.3, 1.3]) keys.push(addMesh(parts.keys, keyGeo, keyMat, { pos: [x, -3.4, 0.15], edgeOpacity: 0.6 }));
  }

  /* ── the coil: three copper turns under the face, and on them the terminal's current ── */
  const CW = T.coil.w / 2;
  const CH = T.coil.h / 2;
  const TURNS = 3;
  const PITCH = 0.2;
  const v2 = new THREE.Vector2();
  const coilPts = [];
  const NS = 220 * TURNS;
  for (let i = 0; i <= NS; i++) {
    const s = (i / NS) * TURNS;
    const inset = s * PITCH;
    rrPoint(CW - inset, CH - inset, 0.9 - 0.5 * inset, s % 1 + 0.06, v2);
    coilPts.push(new THREE.Vector3(v2.x, v2.y, Z_COIL));
  }
  // its two ends dive back into the electronics
  const first = coilPts[0].clone();
  const last = coilPts[coilPts.length - 1].clone();
  coilPts.unshift(first.clone().setZ(Z_COIL - 1.4), first.clone().setZ(Z_COIL - 0.5));
  coilPts.push(last.clone().setZ(Z_COIL - 0.5), last.clone().setZ(Z_COIL - 1.4));
  const coilCurve = new THREE.CatmullRomCurve3(coilPts, false, "centripetal");
  const copper = solid(C.copper, { rough: 0.42, metal: 0.45, env: 1.0 });
  copper.userData.finish = false;
  addMesh(parts.coil, new THREE.TubeGeometry(coilCurve, 900, 0.06, 6, false), copper, { edges: false });
  const current = fieldMat({ minPx: 2.6, r0: 0.075, period: 0.9, width: 0.22, base: 0.18 });
  const currentMesh = new THREE.Mesh(tubeCm(coilCurve, 900, 0.075, 6, false), current);
  currentMesh.renderOrder = 6;
  parts.coil.add(currentMesh);

  /* ── THE FIELD ── */
  const loopsA = fieldMat({ minPx: 3.4, r0: 0.03, period: 1.5, width: 0.12, base: 0.16 });
  const loopsB = fieldMat({ minPx: 2.6, r0: 0.03, period: 1.5, width: 0.12, base: 0.16 });
  const rhoC = (phi) => Math.min(CW / Math.max(1e-3, Math.abs(Math.cos(phi))), CH / Math.max(1e-3, Math.abs(Math.sin(phi))));
  // nested loops round the wire: [inner, outer] about the wire, [behind, ahead] — the largest reaches PAIR.reach
  const NEST = [
    (rc) => [rc - 0.55, rc + 0.55, -0.95, 0.85],
    (rc) => [rc - 1.25, rc + 1.3, -1.7, 1.9],
    (rc) => [Math.max(0.6, rc - 1.95), rc + 2.2, -2.5, 3.0],
    (rc) => [0.45, rc + 3.1, -3.2, PAIR.reach - 0.02],
  ];
  // two planes only (x–z and y–z), four loops each side: from the face it is a cross in its rings, from the side
  // (VIEW.profile) and from the bench (VIEW.pair) a clean set of nested loops — no tangle
  for (let i = 0; i < 4; i++) {
    const phi = (i / 4) * TAU;
    const rc = rhoC(phi);
    for (let n = 0; n < NEST.length; n++) {
      const [r0, r1, zB, zF] = NEST[n](rc);
      const m = new THREE.Mesh(tubeCm(new FieldLoop(phi, r0, r1, zB, zF, Z_COIL), 160, 0.03, 6, true), n === 0 ? loopsB : loopsA);
      m.renderOrder = 7;
      parts.field.add(m);
    }
  }
  // rings that leave the face and die at the reach; then the command's pulses
  const N_RINGS = 5;
  const ringGeo = tubeCm(ringCurve(CW + 0.25, CH + 0.25, 1.1, 0), 140, 0.03, 6, true);
  const rings = [];
  for (let i = 0; i < N_RINGS; i++) {
    const m = new THREE.Mesh(ringGeo, fieldMat({ minPx: reader ? 4.6 : 3.4, flat: 1 }));
    m.renderOrder = 7;
    parts.field.add(m);
    rings.push(m);
  }
  const pulses = [];
  for (let k = 0; k < 4; k++) {
    const m = new THREE.Mesh(ringGeo, fieldMat({ minPx: 5, flat: 1 }));
    m.renderOrder = 8;
    parts.field.add(m);
    pulses.push(m);
  }
  const fieldMats = [loopsA, loopsB, current, ...rings.map((m) => m.material), ...pulses.map((m) => m.material)];
  // the bits read, on the screen's second line (the terminal reads them; over the card's edge in VIEW.macro): tall = 1, short = 0
  const bits = [];
  const bitGeo = new THREE.PlaneGeometry(0.24, 1).translate(0, 0.5, 0);
  BITS.forEach((bit, b) => {
    const m = screenGlow(parts.screen, bitGeo, INK, [(b - (BITS.length - 1) / 2) * 0.4, AY - 1.0, ZS]);
    m.userData.h = bit ? 0.56 : 0.2;
    m.visible = false;
    bits.push(m);
  });

  /* ── the ruler: 0 at the face, along +z, beside the coil (in the y–z plane, toward VIEW.profile's camera) ── */
  const R = TERMINAL.ruler;
  const rulerG = new THREE.Group();
  rulerG.position.set(R.side, RULER_Y, 0);
  parts.ruler.add(rulerG);
  const zoneMat = glow(BRAND.veille, 1.5);
  const restMat = glow(BRAND.ink, 1.15);
  const tickMat = glow(BRAND.ink, 1.25);
  const limitMat = glow(BRAND.veille, 2.2);
  const cardMat = glow(BRAND.ink, 1.8);
  const unitZ = new THREE.BoxGeometry(0.15, 0.15, 1).translate(0, 0, 0.5);
  const zone = new THREE.Mesh(unitZ, zoneMat);
  const rest = new THREE.Mesh(unitZ, restMat);
  const cardMark = new THREE.Mesh(new THREE.BoxGeometry(0.17, 1.9, 0.17), cardMat);
  const limitMark = new THREE.Mesh(new THREE.BoxGeometry(0.17, 1.5, 0.17), limitMat);
  if (!reader) {
    for (const [m, mat] of [[zone, zoneMat], [rest, restMat], [cardMark, cardMat], [limitMark, limitMat]]) {
      rulerG.add(m);
      parts.ruler.userData.part.mats.add(mat);
    }
    parts.ruler.userData.part.mats.add(tickMat);
    for (let c = 0; c <= R.len; c++) {
      const L = c % 5 === 0 ? 0.95 : 0.5;
      const t = new THREE.Mesh(new THREE.BoxGeometry(0.15, L, 0.13).translate(0, -L / 2, 0), tickMat);
      t.position.z = c;
      rulerG.add(t);
    }
  }

  for (const p of Object.values(parts)) root.add(p);
  root.add(glassGroup);
  const K = TERMINAL.keypad;
  const A = {
    coil: anchor(root, 0, 0, 0),
    screen: anchor(parts.screen, 0, S.y, 0.1),
    keypad: anchor(parts.keys, 0, reader ? -3.4 : K.y0 - 1.5 * K.pitch, 0.3),
    top: anchor(parts.body, 0, T.top, -T.t / 2),
    ruler0: anchor(parts.ruler, R.side, RULER_Y, 0),
    limit: anchor(parts.ruler, R.side, RULER_Y, PAIR.reach),
    card: anchor(parts.ruler, R.side, RULER_Y, PAIR.rest),
  };

  const col = new THREE.Color();
  const tmp = new THREE.Color();
  const lit = new THREE.Color();

  return {
    root, parts, A,
    update(p, time, px) {
      const term = clamp01(p.term ?? 1);
      root.visible = term > 0.01;
      if (!root.visible) return;
      const see = clamp01(p.see ?? 0);
      setPartOpacity(parts.body, term * (1 - see));
      shellGlass.uniforms.uAmount.value = term * see;
      glassGroup.visible = see * term > 0.01;
      setPartOpacity(parts.keys, term * (1 - 0.75 * see));
      setPartOpacity(parts.screen, term * (1 - 0.55 * see));
      setPartOpacity(parts.coil, term);
      const named = clamp01(p.lit ?? 0);
      copper.emissive.copy(VEILLE).multiplyScalar(0.5 * named);

      /* the screen */
      const sc = p.screen ?? 0;
      const on = smooth(0.05, 0.7, sc);
      const paid = smooth(1.25, 1.85, sc);
      lit.copy(INK).lerp(VEILLE, paid);
      setGlow(backlight.material, 0.045 * on, lit);
      setGlow(header.material, 0.55 * on * (1 - paid), INK);
      const typing = clamp01(p.typing ?? 0);
      const digits = p.digits ?? 0;
      const roll = reader ? 0 : smooth(1.0, 1.12, digits);
      const kA = on * (1 - paid);
      for (let i = 0; i < dots.length; i++) {
        const typed = typing >= (i + 0.35) / 4 ? smooth(i + 0.55, i + 0.95, 4 * clamp01(digits)) : 0;
        const whole = i < 2 ? 1 - roll : 1;
        setGlow(dots[i].material, 1.75 * kA * typed * whole, INK);
        setGlow(dashes[i].material, 0.55 * kA * (1 - typed), INK);
      }
      for (let i = 0; i < amount.length; i++) setGlow(amount[i].material, (reader ? 1.3 : 1.6) * kA, INK);
      if (runners.length) {
        const off = Math.max(0, digits - 1) * 2.4; // ≤ 1/7 of a pitch per frame while digits climbs by one a second
        const xR = SLOT[1] + 0.42;
        const span = RUN_N * RUN_PITCH;
        for (let k = 0; k < RUN_N; k++) {
          const u = (((k * RUN_PITCH + off) % span) + span) % span;
          const x = xR + 0.3 - u;
          runners[k].position.x = x;
          const a = smooth(SLOT[0] - 0.5, SLOT[0] - 0.05, x) * (1 - smooth(SLOT[1] + 0.05, xR, x));
          setGlow(runners[k].material, 1.75 * kA * roll * a, INK);
        }
      }
      for (let i = 0; i < tickParts.length; i++) setGlow(tickParts[i].material, 2.0 * paid * on, VEILLE);

      /* the keys: the one under the gloved index goes down at the very instants of tram.js */
      if (!reader) {
        for (let i = 0; i < keys.length; i++) keys[i].position.z = KEY_Z;
        const kTap = typing * 4;
        const ki = Math.min(3, Math.floor(kTap));
        const kf = kTap - ki;
        const tap = Math.pow(Math.sin(Math.PI * clamp01(kf / 0.7)), 2);
        keys[TAPS[ki][0] * 3 + TAPS[ki][1]].position.z = KEY_Z - 0.17 * tap;
      }

      /* the field */
      const f = clamp01(p.field ?? 0) * term;
      const reach = Math.max(0.1, p.reach ?? PAIR.reach);
      const gap = p.gap ?? PAIR.rest;
      const tone = clamp01(p.tone ?? 0);
      col.copy(SIGNAL).lerp(VEILLE, tone);
      const wave = p.wave ?? 0;
      const phase = 0.5 * time + wave; // the slowed strobe: one reversal a second; `wave` adds cycles
      const B = Math.cos(TAU * phase);
      const swing = 0.55 * Math.sin(TAU * phase);
      const dir = B >= 0 ? 1 : -1;
      const beat = 0.74 + 0.26 * Math.abs(B);
      const dip = p.dip ?? 0;
      const dipK = dipAt(dip);
      const pulse = p.pulse ?? 0;
      const pulseK = smooth(0, 0.03, pulse) * (1 - smooth(0.97, 1, pulse));
      const step = Math.min(0.7, Math.max(0.3, gap / 5));
      const head = pulse * (gap + 3 * step + 0.3);
      const touch = smooth(reach + 0.3, reach - 0.6, gap);
      const show = f >= 0.999 ? 1e3 : -0.4 + f * (reach + 1.6); // the field grows out of the face as it is switched on
      const pxInv = 1 / Math.max(1, px ?? 1000);
      for (let i = 0; i < fieldMats.length; i++) {
        const u = fieldMats[i].uniforms;
        u.uColor.value.copy(col);
        u.uPhase.value = swing;
        u.uDir.value = dir;
        u.uFront.value = reach / PAIR.reach;
        u.uPxInv.value = pxInv;
        u.uReach.value = reach;
        u.uShow.value = show;
        u.uDip.value = dipK;
        u.uGap.value = gap;
        u.uTouch.value = touch;
        u.uHead.value = head;
        u.uStep.value = step;
        u.uPulse.value = pulseK;
        u.uTone.value = tone;
      }
      const calm = f * beat * (1 - 0.45 * pulseK) * (1 - 0.3 * tone); // veille reads brighter than signal
      loopsA.uniforms.uK.value = 1.5 * calm;
      loopsB.uniforms.uK.value = 0.95 * calm;
      current.uniforms.uK.value = 1.2 * calm;
      current.uniforms.uShow.value = f > 0.01 ? 1e3 : -10;
      parts.field.visible = f > 0.003 || dip > 0;
      for (let i = 0; i < N_RINGS; i++) {
        const u = (((0.6 * time + (i + wave) / N_RINGS) % 1) + 1) % 1;
        const z = u * reach;
        const m = rings[i];
        m.position.z = z;
        const s = 1 + 0.16 * u;
        m.scale.set(s, s, 1);
        m.material.uniforms.uZ0.value = z;
        m.material.uniforms.uHead.value = -10; // the command has its own rings
        m.material.uniforms.uK.value = 1.15 * calm * smooth(0, 0.18, u);
      }
      for (let k = 0; k < pulses.length; k++) {
        const z = head - k * step;
        const m = pulses[k];
        const live = pulseK > 0 && z > 0.02 && z < gap;
        m.visible = live;
        if (!live) continue;
        m.position.z = z;
        const s = 1 + 0.16 * Math.min(1, z / reach);
        m.scale.set(s, s, 1);
        const mu = m.material.uniforms;
        mu.uZ0.value = z;
        mu.uHead.value = -10; // a pulse ring is its own pulse: no bands on it
        mu.uK.value = 2.3 * f * pulseK * smooth(0, 0.3, z);
        tmp.copy(col).lerp(INK, 0.35);
        mu.uColor.value.copy(tmp);
      }
      const q = dip * BITS.length;
      const now = Math.floor(q);
      for (let b = 0; b < bits.length; b++) {
        const pop = dip > 0 ? smooth(b + BIT_ON[0], b + BIT_ON[0] + 0.2, q) : 0;
        const m = bits[b];
        m.visible = pop > 0.001;
        if (!m.visible) continue;
        m.scale.y = m.userData.h * pop;
        setGlow(m.material, Math.max(0.6, on) * (1 - paid) * (1.4 + (b === now ? 1.2 * dipK : 0)), INK);
      }

      /* the ruler */
      if (!reader) {
        const rl = clamp01(p.ruler ?? 0) * term;
        setPartOpacity(parts.ruler, rl);
        if (rl > 0.004) {
          zone.scale.z = Math.min(R.len, reach);
          rest.position.z = Math.min(R.len, reach);
          rest.scale.z = Math.max(0.001, R.len - reach);
          limitMark.position.z = reach;
          A.limit.position.z = reach;
          const inside = gap <= reach + 0.05;
          setGlow(cardMat, inside ? 2.1 : 1.8, inside ? SIGNAL : INK);
          cardMark.visible = gap <= R.len + 0.5;
          cardMark.position.z = gap;
        }
      }
      A.card.position.z = gap;
    },
  };
}
