// DOSSIER 064 — THE HELICOPTER AROUND THE SYSTEM: an Airbus AS350 B2 « Écureuil » at ≈ its true size. Helicopter frame
// (plan.js): origin on the skids' plane under the mast, nose −x, up +y, its LEFT side +z.
//
//   buildHelico() → { group, A, update(P, time, px) }
//   group   added by world.js inside `craft` (turned by `nose`)
//   A       anchors: nose, cabin, pilot, hand (the pilot's left hand, on the collective), door, skids, exhaust, tail
//   update  P = { shell, skin, crew, door, out, smoke, blast, flow, lever, nr, rotor, alt, mood }
//
// THE AIRFRAME IS ONE SMOOTH SKIN: a loft of super-elliptic sections from the bubble's tip to the boom's root, its faces
// sorted by where they lie in (x, angle around the axis): paint, glass, and the left front door (paint, glass) — so
// every window's edge falls on the grid and its frame is one clean line, not a staircase. On it: the deck cowlings (a
// second loft), the boom, the fin with its ventral fin, the stabiliser and its end plates, the tail rotor on the LEFT
// of the fin (two blades), the skids with their upturned toes on two arched cross tubes.
//   skin 1  the paint: light grey, matt, lit by the key plus a little light of its own (`lift`) and a clear rim (ink):
//           outside, it is what makes the frame's light. The bubble and the windows stay glass: we see the four inside.
//   skin 0  the very same surfaces in glass (asShell, fine lines): the X-ray that shows the system (model.js) inside.
//   shell   doses that glass (0: nothing left of the airframe).
// The four people are solid, mid grey, matt (kit figure, its glass trunk swapped for a solid): the pilot on the RIGHT
// (−z), his LEFT hand closed on the collective's grip (LEVER, the same geometry as model.js), leaning left as it goes
// down. `out` walks them out to stand in the grass on the left (+z), 1.4 to 2.4 m from the cabin.
// The smoke: instanced soft quads in the helicopter's frame, streaming aft and up from the cowling (COWL.exhaust), their
// root lit signal; the detonation: a light with a place (a sprite and the cowling lit signal around it), never a veil.
// The rising air: seven veille arrows (a head and its trail) climbing from under the skids up through the disc, their
// travel driven by `rotor` (faster when nr is high, still when the rotor is). Never downward.
// Nothing here is allocated in `update` (called sixteen times a frame).
import * as THREE from "three";
import { LineSegments2 } from "three/addons/lines/LineSegments2.js";
import { LineSegmentsGeometry } from "three/addons/lines/LineSegmentsGeometry.js";
import { BRAND } from "@kit/brand.js";
import { solid, glow, glass, asShell, lineMat, edgesOf, fatLine, plate, box, cyl, anchor } from "@kit/build3d.js";
import { makeFigure } from "@kit/figure.js";
import { rng } from "@kit/rng.js";
import { DEG, AIRFRAME, SKIDS, TAIL_ROTOR, SEATS, DOOR, COWL, LEVER } from "./plan.js";

const F = AIRFRAME;
const clamp01 = (x) => Math.min(1, Math.max(0, x));
const mix = (a, b, u) => a + (b - a) * u;
const smooth = (a, b, x) => {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
/** A quarter ellipse: 0 at u = 0, 1 from u = R on. */
const ell = (u, R) => {
  const t = 1 - clamp01(u / R);
  return Math.sqrt(Math.max(0, 1 - t * t));
};
const spow = (v, e) => Math.sign(v) * Math.pow(Math.abs(v), e);

// three greys and the people's: the airframe light, the cowlings mid, the tubes and the tail rotor dark
const LIGHT = 0xdcddd8;
const MIDG = 0xa3a7a8;
const DARK = 0x51575c;
const CREW = 0x7c8186;
const CREW_HEAD = 0x8b8f93;
const SEAT_G = 0x3d4247;
const LINE_DARK = new THREE.Color(0x1f2428);
const LINE_INK = new THREE.Color(BRAND.ink);

/* ─────────────────────────────────────────────────────────── the paint
   A matt solid with two things of its own: `uLift`, a little of its own colour given back in the shade (a belly seen
   from below stays a light grey, not a hole), and `uRim`, a clear line where it turns away from the eye (the low sun's
   edge on the silhouette). And the fire: around `uFlashAt` (world), the cowling lit signal — the smoke's root, the
   detonation. One set of uniforms for every paint. */
const PAINT_U = {
  uLift: { value: 0.24 },
  uRim: { value: 0.45 },
  uRimC: { value: new THREE.Color(BRAND.ink) },
  uHot: { value: new THREE.Color(BRAND.signal) },
  uFlash: { value: 0 },
  uFlashR: { value: 80 },
  uFlashAt: { value: new THREE.Vector3() },
};
function paint(color, o = {}) {
  const m = solid(color, { rough: o.rough ?? 0.52, metal: o.metal ?? 0.04, env: 0.75 });
  m.userData.finish = false; // paint, not a machined face
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, PAINT_U);
    sh.vertexShader = sh.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vHW;")
      .replace("#include <project_vertex>", "#include <project_vertex>\n  vHW = (modelMatrix * vec4(transformed, 1.0)).xyz;");
    sh.fragmentShader = sh.fragmentShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vHW;\nuniform float uLift, uRim, uFlash, uFlashR;\nuniform vec3 uRimC, uHot, uFlashAt;")
      .replace(
        "#include <emissivemap_fragment>",
        `#include <emissivemap_fragment>
  float sdRim = pow(clamp(1.0 - abs(dot(normal, normalize(vViewPosition))), 0.0, 1.0), 3.0);
  totalEmissiveRadiance += diffuseColor.rgb * uLift + uRimC * (uRim * sdRim);
  vec3 sdD = vHW - uFlashAt;
  totalEmissiveRadiance += uHot * (uFlash * exp(-dot(sdD, sdD) / max(uFlashR * uFlashR, 1.0)));`,
      );
  };
  m.customProgramCacheKey = () => "sd064-paint";
  return m;
}

/* ─────────────────────────────────────────────────────────── a light that has a place (the idiom of 031/cockpit.js)
   A quad facing the eye, its size in the world but clamped in pixels; a gaussian heart, a long tail. Additive. */
const QUAD = new THREE.PlaneGeometry(2, 2);
function glowSprite({ color, k = 2, world = 100, min = 4, max = 200, core = 0.16, tail = 0.5, order = 31 }) {
  const mat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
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
  const mesh = new THREE.Mesh(QUAD, mat);
  mesh.frustumCulled = false;
  mesh.renderOrder = order;
  return mesh;
}
function lightSprite(mesh, amount, px) {
  mesh.visible = amount > 0.002;
  mesh.material.uniforms.uAmount.value = amount;
  mesh.material.uniforms.uFocal.value = px;
}

/* ─────────────────────────────────────────────────────────── the loft
   `xs` stations along x; `sec(x)` → { top, bot, hw, n } (a super-ellipse: n 2 round, 3 boxy); `segs` around, starting
   at the BOTTOM (the seam where nobody looks): angle 0 is the left (+z) side at mid-height, 90 the top. `classify(x, a)`
   (a in degrees, −180…180) sorts each face. Returns one geometry per class (shared positions and normals) and the
   lines where two classes meet (`lineSets(c1, c2)` says into which sets). */
function loft(xs, sec, segs, classify, nClass, lineSets) {
  const nS = xs.length;
  const nR = segs + 1;
  const pos = new Float32Array(nS * nR * 3);
  for (let i = 0; i < nS; i++) {
    const s = sec(xs[i]);
    const mid = (s.top + s.bot) / 2;
    const half = (s.top - s.bot) / 2;
    const e = 2 / s.n;
    for (let j = 0; j < nR; j++) {
      const t = (270 + (j * 360) / segs) * DEG;
      const k = (i * nR + j) * 3;
      pos[k] = xs[i];
      pos[k + 1] = mid + half * spow(Math.sin(t), e);
      pos[k + 2] = s.hw * spow(Math.cos(t), e);
    }
  }
  const lists = Array.from({ length: nClass }, () => []);
  const all = [];
  const cls = new Int8Array((nS - 1) * segs);
  for (let i = 0; i < nS - 1; i++) {
    const xc = (xs[i] + xs[i + 1]) / 2;
    for (let j = 0; j < segs; j++) {
      let a = (270 + ((j + 0.5) * 360) / segs) % 360;
      if (a > 180) a -= 360;
      const c = classify(xc, a);
      cls[i * segs + j] = c;
      const A0 = i * nR + j, B0 = (i + 1) * nR + j, C0 = (i + 1) * nR + j + 1, D0 = i * nR + j + 1;
      lists[c].push(A0, B0, D0, B0, C0, D0);
      all.push(A0, B0, D0, B0, C0, D0);
    }
  }
  const posAttr = new THREE.BufferAttribute(pos, 3);
  const full = new THREE.BufferGeometry();
  full.setAttribute("position", posAttr);
  full.setIndex(all);
  full.computeVertexNormals();
  const nrm = full.getAttribute("normal");
  const geos = lists.map((l) => {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", posAttr);
    g.setAttribute("normal", nrm);
    g.setIndex(l);
    g.computeBoundingSphere();
    return g;
  });
  const sets = {};
  const P = (v) => [pos[v * 3] + nrm.getX(v) * 0.5, pos[v * 3 + 1] + nrm.getY(v) * 0.5, pos[v * 3 + 2] + nrm.getZ(v) * 0.5];
  const push = (c1, c2, v1, v2) => {
    if (c1 === c2 || !lineSets) return;
    for (const name of lineSets(c1, c2)) (sets[name] ??= []).push(...P(v1), ...P(v2));
  };
  for (let i = 0; i < nS - 1; i++) {
    for (let j = 0; j < segs; j++) {
      const c = cls[i * segs + j];
      if (i + 1 < nS - 1) push(c, cls[(i + 1) * segs + j], (i + 1) * nR + j, (i + 1) * nR + j + 1);
      push(c, cls[i * segs + ((j + 1) % segs)], i * nR + j + 1, (i + 1) * nR + j + 1);
    }
  }
  return { geos, sets };
}
function segLines(arr, width = 1.8) {
  const g = new LineSegmentsGeometry().setPositions(arr);
  const l = new LineSegments2(g, lineMat(LINE_DARK, width, { opacity: 0.85 }));
  l.renderOrder = 2;
  return l;
}

/* ─────────────────────────────────────────────────────────── the airframe's shape */
const Y_TIP = 112; //             the bubble's tip height
const ROOF = F.roof + 3; //       the cabin's top
const BELLY = SKIDS.belly; //     the flat belly
const BOOM0 = [196, F.boomY]; //  the boom's root (the skin's last section matches it)
const BOOM1 = [778, F.boomY + 27];
function hullSec(x) {
  const u = x - F.nose;
  const s = smooth(20, BOOM0[0], x);
  const top = mix(Y_TIP + (ROOF - Y_TIP) * ell(u, 150), BOOM0[1] + F.boomR[0], s);
  const bot = mix(Y_TIP - (Y_TIP - BELLY) * ell(u, 85), BOOM0[1] - F.boomR[0], s);
  const hw = mix(F.halfWidth * ell(u, 110), F.boomR[0], s);
  const n = mix(mix(2.15, 3.0, ell(u, 130)), 2.0, s);
  return { top, bot, hw, n };
}
// faces: 0 paint, 1 glass, 2 the left front door's paint, 3 its window
const PAINT = 0, GLASS = 1, DOOR_P = 2, DOOR_G = 3;
const X_BUBBLE = -158, X_PILLAR = -150, X_DOORWIN = -72, X_DOOR = -64, X_REAR0 = -56, X_REAR1 = 36;
function hullClass(x, a) {
  const left = Math.abs(a) <= 90;
  const w = left ? a : a > 0 ? 180 - a : -180 - a; // the angle up from mid-height, on either side
  if (x < X_BUBBLE) {
    if (a > 87.5 && a < 92.5) return PAINT; // the windscreen's centre post
    return a > -30 || a < -150 ? GLASS : PAINT; // all glass but the keel under the pedals
  }
  if (left && x < X_DOOR && w > -35 && w < 67.5) return x > X_PILLAR && x < X_DOORWIN && w > -15 && w < 62.5 ? DOOR_G : DOOR_P;
  if (!left && x > X_PILLAR && x < X_DOORWIN && w > -15 && w < 62.5) return GLASS;
  if (x > X_REAR0 && x < X_REAR1 && w > -5 && w < 57.5) return GLASS;
  return PAINT;
}
const hullLines = (c1, c2) => {
  const door = (c) => c >= DOOR_P;
  const out = [];
  if (!door(c1) || !door(c2)) out.push("hull");
  if (door(c1) || door(c2)) out.push("door");
  return out;
};
function deckSec(x) {
  // the transmission fairing stands a little prouder around the mast (it covers the gearbox)
  const crown = 9 * Math.exp(-((x - 2) * (x - 2)) / (2 * 40 * 40)); // the swashplate (SWASH.y ≥ 250) stays clear
  const top = mix(ROOF - 2, F.deckTop + crown, ell(x + 72, 62)) - (F.deckTop - 222) * smooth(160, 248, x);
  const bot = mix(ROOF - 12, 212, smooth(150, 250, x));
  const hw = Math.max(3, mix(26, 56, ell(x + 72, 70)) - 53 * Math.pow(smooth(165, 250, x), 1.6));
  return { top: Math.max(top, bot + 2), bot, hw, n: 2.6 };
}
/** Where the deck's side stands at height y (its super-ellipse), at station x. */
function deckSide(x, y) {
  const s = deckSec(x);
  const mid = (s.top + s.bot) / 2;
  const half = (s.top - s.bot) / 2;
  return s.hw * Math.pow(Math.max(0, 1 - Math.pow(Math.abs((y - mid) / half), s.n)), 1 / s.n);
}

/* ─────────────────────────────────────────────────────────── the four people */
// where they stand once out, on the left (+z): x, z, the way they face (yaw: 0 faces +z, away from the cabin)
const STAND = { pilot: [-235, 250, -0.35], front: [-130, 300, -0.15], rearL: [-25, 235, 0.2], rearR: [80, 290, 0.4] };

export function buildHelico() {
  const group = new THREE.Group();
  const r = rng(64);

  /* ── the glass: the windows always, the airframe when skin goes to 0 ── */
  const winGlass = glass(BRAND.ink, { base: 0, rim: 0.3, power: 2.6, edge: 0.5, spec: 0.75, through: 0.22 });
  const bodyGlass = glass(BRAND.ink, { base: 0.004, rim: 0.3, power: 2.8, edge: 0.42, through: 0.25 });
  const shells = [];
  const paints = [];
  const lineMats = [];
  const light = paint(LIGHT);
  const mid = paint(MIDG);
  const dark = paint(DARK, { rough: 0.45, metal: 0.3 });
  paints.push(light, mid, dark);
  /** A piece of the airframe: painted, and the same surface in glass for the X-ray. */
  const piece = (geo, mat, parent = group, o = {}) => {
    const m = new THREE.Mesh(geo, mat);
    m.castShadow = true;
    m.receiveShadow = true;
    const g = new THREE.Mesh(geo, bodyGlass);
    shells.push(g);
    if (o.pos) {
      m.position.set(...o.pos);
      g.position.set(...o.pos);
    }
    if (o.rot) {
      m.rotation.set(...o.rot);
      g.rotation.set(...o.rot);
    }
    if (o.edges) {
      const l = edgesOf(geo, { color: LINE_DARK, width: 1.8, opacity: 0.85, threshold: o.threshold ?? 30 });
      lineMats.push(l.material);
      m.add(l);
    }
    parent.add(m, g);
    return m;
  };

  /* ── the skin: nose bubble → cabin → the rear fuselage into the boom's root ── */
  const xs = [F.nose, F.nose + 0.15, F.nose + 0.5, F.nose + 1, F.nose + 1.6];
  for (let x = -248; x <= BOOM0[0]; x += 2) xs.push(x);
  const hull = loft(xs, hullSec, 144, hullClass, 4, hullLines);
  piece(hull.geos[PAINT], light);
  const win = new THREE.Mesh(hull.geos[GLASS], winGlass);
  shells.push(win);
  group.add(win);
  const hullL = segLines(hull.sets.hull);
  lineMats.push(hullL.material);
  group.add(hullL);
  // the left front door: the same faces, hung on their hinge (its front edge), opening forward
  const doorPivot = new THREE.Group();
  const HINGE = [X_BUBBLE, 0, DOOR.hinge[2]];
  doorPivot.position.set(...HINGE);
  group.add(doorPivot);
  const doorBody = new THREE.Group();
  doorBody.position.set(-HINGE[0], -HINGE[1], -HINGE[2]);
  doorPivot.add(doorBody);
  piece(hull.geos[DOOR_P], light, doorBody);
  const doorWin = new THREE.Mesh(hull.geos[DOOR_G], winGlass);
  shells.push(doorWin);
  doorBody.add(doorWin);
  const doorL = segLines(hull.sets.door);
  lineMats.push(doorL.material);
  doorBody.add(doorL);

  /* ── the deck: the transmission fairing, the engine cowling, its intakes, the exhaust ── */
  const dxs = [];
  for (let x = -72; x <= 250; x += 3) dxs.push(x);
  const deck = loft(dxs, deckSec, 72, () => 0, 1);
  piece(deck.geos[0], mid);
  for (const s of [-1, 1]) {
    for (let k = 0; k < 2; k++) {
      const x0 = 52 + k * 62;
      const z = deckSide(x0, 220);
      const grille = box(48, 16, 3, 1.2);
      piece(grille, dark, group, { pos: [x0, 220, s * (z - 0.4)], rot: [0, 0, 0], edges: true });
    }
  }
  const exhaustGeo = cyl(12, 34, 1.5, 32, 15).rotateZ(-70 * DEG);
  piece(exhaustGeo, dark, group, { pos: [COWL.exhaust[0] - 4, COWL.exhaust[1] - 4, 0], edges: true });

  /* ── the boom, the fin, the stabiliser ── */
  const bl = Math.hypot(BOOM1[0] - BOOM0[0], BOOM1[1] - BOOM0[1]);
  const ba = Math.atan2(BOOM1[1] - BOOM0[1], BOOM1[0] - BOOM0[0]);
  const boomGeo = cyl(F.boomR[0], bl, 0.6, 48, F.boomR[1]).rotateZ(ba - Math.PI / 2);
  piece(boomGeo, light, group, { pos: [(BOOM0[0] + BOOM1[0]) / 2, (BOOM0[1] + BOOM1[1]) / 2, 0] });
  const finGeo = plate(
    [[686, 200], [722, 236], [748, 288], [760, 304], [792, 304], [806, 262], [808, 214], [812, 168], [800, 128], [786, 122], [772, 150], [752, 188], [722, 206]],
    9, { bevel: 2.5 },
  ).translate(0, 0, -4.5);
  piece(finGeo, light, group, { edges: true, threshold: 40 });
  const stabGeo = box(50, 5, 2 * F.stab.half, 2);
  const stabY = F.boomY + 20;
  piece(stabGeo, light, group, { pos: [F.stab.x, stabY, 0], edges: true });
  for (const s of [-1, 1]) {
    const endGeo = plate([[-20, -16], [16, -12], [22, 24], [-8, 26]], 4, { bevel: 1.2 }).translate(0, 0, -2);
    piece(endGeo, mid, group, { pos: [F.stab.x + 6, stabY, s * (F.stab.half + 2)], edges: true });
  }

  /* ── the tail rotor, on the LEFT of the fin: two blades, a hub, its disc's rim ── */
  const tail = new THREE.Group();
  tail.position.set(...TAIL_ROTOR.at);
  group.add(tail);
  const tr = new THREE.Group();
  tail.add(tr);
  piece(cyl(9, 14, 1.5, 32).rotateX(Math.PI / 2), dark, tail, { pos: [0, 0, -4] });
  piece(box(13, 2 * TAIL_ROTOR.r, 3, 1.2), dark, tr, { pos: [0, 0, 4] });
  const ringPts = [];
  for (let k = 0; k <= 64; k++) ringPts.push([Math.cos((k / 64) * Math.PI * 2) * TAIL_ROTOR.r, Math.sin((k / 64) * Math.PI * 2) * TAIL_ROTOR.r, 4]);
  const trRing = fatLine(ringPts, { color: BRAND.ink, width: 1.8, opacity: 0.25 });
  tail.add(trRing);

  /* ── the skids: two tubes with upturned toes, two arched cross tubes ── */
  const tube = (pts, rad) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(([x, y, z]) => new THREE.Vector3(x, y, z)), false, "centripetal"), 64, rad, 14);
  for (const s of [-1, 1]) {
    const z = s * SKIDS.z;
    piece(tube([[SKIDS.to, SKIDS.r, z], [0, SKIDS.r, z], [SKIDS.from + 20, SKIDS.r, z], [SKIDS.from - 4, SKIDS.r + 7, z], [SKIDS.from - 16, SKIDS.r + 24, z], [SKIDS.from - 18, SKIDS.r + 34, z]], SKIDS.r), dark);
  }
  for (const x of SKIDS.cross) {
    const zs = [-1, -0.94, -0.8, -0.55, 0, 0.55, 0.8, 0.94, 1];
    const ys = [SKIDS.r, 24, 41, 50, 53, 50, 41, 24, SKIDS.r];
    piece(tube(zs.map((u, k) => [x, ys[k], u * SKIDS.z]), 4.6), dark);
  }

  /* ── inside: the console under the glareshield, the seats ── */
  const inside = solid(SEAT_G, { rough: 0.8 });
  inside.userData.finish = false;
  const insideMeshes = [];
  const fit = (geo, pos, rot = [0, 0, 0]) => {
    const m = new THREE.Mesh(geo, inside);
    m.position.set(...pos);
    m.rotation.set(...rot);
    group.add(m);
    insideMeshes.push(m);
  };
  fit(box(30, 30, 118, 3), [-226, 114, 0], [0, 0, -18 * DEG]);
  for (const [, [x, y, z]] of Object.entries(SEATS)) {
    fit(box(44, 9, 44, 3), [x + 2, y - 8, z]);
    fit(box(8, 60, 42, 3), [x + 26, y + 24, z], [0, 0, 10 * DEG]);
  }

  /* ── the four people: solid, mid grey ── */
  const crewBody = solid(CREW, { rough: 0.82 });
  crewBody.userData.finish = false;
  const crewMats = [crewBody, inside];
  // in the X-ray (skin → 0) the people turn to glass with the airframe: the system stays the most legible thing
  const crewGlass = glass(BRAND.ink, { base: 0.004, rim: 0.34, power: 2.4, edge: 0.3, through: 0.12 });
  const crewShells = [];
  const BEND_SEAT = new THREE.Vector3(0, 1, 0.5);
  const FRONTV = new THREE.Vector3(0, 0, 1);
  const people = Object.entries(SEATS).map(([name, seat], i) => {
    const pilot = name === "pilot";
    const fig = makeFigure({ skin: CREW_HEAD, hands: pilot ? "real" : "flat" });
    fig.flesh.userData.finish = false;
    const meshes = [];
    fig.group.traverse((o) => {
      if (!o.isMesh) return;
      if (o.material === fig.body) o.material = crewBody;
      o.castShadow = false;
      o.receiveShadow = false;
      if (o.material === crewBody || o.material === fig.flesh) meshes.push(o);
    });
    for (const o of meshes) {
      const g = new THREE.Mesh(o.geometry, crewGlass);
      o.add(g);
      crewShells.push(g);
    }
    crewMats.push(fig.flesh);
    group.add(fig.group);
    // seated: the hips a hair into the cushion; the pilot a little inboard, toward his lever
    const home = [seat[0], seat[1] - fig.HIP - (pilot ? 7 : 4), seat[2] + (pilot ? 4 : 0)];
    return { fig, pilot, home, stand: STAND[name], i, rest: (r() - 0.5) * 6 };
  });
  const pilot = people[0];
  const tv = new THREE.Vector3();
  const ta = new THREE.Vector3();
  const grip = new THREE.Vector3();
  /** Where the collective's grip is (helicopter frame), lever 0 … 1: the hand closes on its last 14 cm. */
  const gripAt = (lever) => {
    const a = LEVER.down + clamp01(lever) * (LEVER.up - LEVER.down);
    const g = LEVER.len - LEVER.grip / 2;
    return grip.set(LEVER.pivot[0] - g * Math.cos(a), LEVER.pivot[1] + g * Math.sin(a), LEVER.pivot[2]);
  };
  function pose(p, k, lever) {
    const { fig, home, stand } = p;
    const e = k * k * (3 - 2 * k);
    const kx = smooth(0.3, 1, k);
    const kz = smooth(0, 0.6, k);
    fig.group.position.set(mix(home[0], stand[0], kx), mix(home[1], 0, smooth(0.05, 0.5, k)), mix(home[2], stand[1], kz));
    fig.group.rotation.y = mix(-Math.PI / 2, stand[2], smooth(0, 0.7, k));
    const seated = 1 - e;
    const floor = 62 + 6 - home[1];
    const ankY = mix(8, floor, seated);
    const ankZ = mix(0, p.pilot ? 50 : 44, seated);
    fig.leg("L", tv.set(mix(8.6, 11, seated), ankY, ankZ), seated > 0.5 ? BEND_SEAT : FRONTV);
    fig.leg("R", tv.set(mix(-8.6, -11, seated), ankY, ankZ), seated > 0.5 ? BEND_SEAT : FRONTV);
    if (p.pilot && k < 0.02) {
      const lv = clamp01(lever);
      fig.lean(7 + (1 - lv) * 5, 10 + (1 - lv) * 12, 0);
      const a = LEVER.down + lv * (LEVER.up - LEVER.down);
      const g = gripAt(lv);
      const gp = fig.group.position;
      fig.hold("L", tv.set(g.z - gp.z, g.y - gp.y, -(g.x - gp.x)), ta.set(0, Math.sin(a), Math.cos(a)), { k: 0.95, bar: 2.4 });
      fig.reach("R", tv.set(-3, 100, 30));
      fig.grip("R", 0.6);
      return;
    }
    fig.lean(mix(-4 + p.rest * 0.3, 0, e), mix(p.rest * 0.4, 0, e), 0);
    fig.reach("L", tv.set(mix(20.5, 13, seated), mix(92, 99, seated), mix(3, 27, seated)));
    fig.reach("R", tv.set(mix(-20.5, -13, seated), mix(92, 99, seated), mix(3, 27, seated)));
    if (p.pilot) fig.grip("L", 0.2);
  }
  let lastOut = NaN;
  let lastLever = NaN;
  const poseAll = (out, lever) => {
    for (const p of people) {
      const k = clamp01((out - p.i * 0.1) / 0.7);
      pose(p, k, lever);
      p.fig.shadow.visible = k > 0.9;
    }
  };

  /* ── the smoke: soft dark puffs streaming aft and up from the cowling, their root lit signal ── */
  const SMOKE_N = 30;
  const phases = new Float32Array(SMOKE_N);
  const jit = new Float32Array(SMOKE_N * 3);
  for (let k = 0; k < SMOKE_N; k++) {
    phases[k] = (k + r() * 0.6) / SMOKE_N;
    jit[k * 3] = r() * 2 - 1;
    jit[k * 3 + 1] = r() * 2 - 1;
    jit[k * 3 + 2] = r() * 2 - 1;
  }
  const sg = new THREE.InstancedBufferGeometry();
  sg.index = QUAD.index;
  sg.setAttribute("position", QUAD.getAttribute("position"));
  sg.setAttribute("aPhase", new THREE.InstancedBufferAttribute(phases, 1));
  sg.setAttribute("aJit", new THREE.InstancedBufferAttribute(jit, 3));
  sg.instanceCount = SMOKE_N;
  const smokeMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: {
      uTime: { value: 0 }, uSmoke: { value: 0 }, uBlast: { value: 0 },
      uFrom: { value: new THREE.Vector3(COWL.exhaust[0] + 12, COWL.exhaust[1] + 8, 0) },
      uWind: { value: new THREE.Vector3(980, 0, 40) }, uRise: { value: new THREE.Vector3(0, 300, 0) },
      uDark: { value: new THREE.Color(0x15110f) }, uHot: { value: new THREE.Color(BRAND.signal) },
    },
    vertexShader: /* glsl */ `
      uniform float uTime, uBlast; uniform vec3 uFrom, uWind, uRise;
      attribute float aPhase; attribute vec3 aJit;
      varying vec2 vQ; varying float vU; varying float vSeed;
      void main() {
        float u = fract(uTime * 0.42 + aPhase);
        vU = u;
        vSeed = aPhase * 37.0;
        vec3 c = uFrom + uWind * u + uRise * (0.35 * u + 0.65 * u * u) + aJit * (8.0 + 150.0 * u);
        vec4 mv = modelViewMatrix * vec4(c, 1.0);
        float size = mix(20.0, 190.0, pow(clamp(u, 0.0, 1.0), 0.75)) * (1.0 + 1.6 * uBlast * (1.0 - u));
        vQ = position.xy;
        mv.xy += position.xy * size;
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */ `
      uniform float uSmoke, uBlast; uniform vec3 uDark, uHot;
      varying vec2 vQ; varying float vU; varying float vSeed;
      void main() {
        float r = length(vQ);
        float lump = sin(vQ.x * 4.3 + vSeed) * sin(vQ.y * 3.7 - vSeed * 0.7);
        float a = 1.0 - smoothstep(0.25, 1.0, r * (1.0 + 0.16 * lump));
        float env = smoothstep(0.0, 0.06, vU) * pow(clamp(1.0 - vU, 0.0, 1.0), 1.4);
        float alpha = a * env * clamp(uSmoke + uBlast, 0.0, 1.0) * 0.82;
        if (alpha < 0.004) discard;
        float hot = (1.0 - smoothstep(0.02, 0.26, vU)) * (0.6 + 0.9 * uBlast);
        // the low sun catches the puffs' upper side: a dark smoke that still reads on a dark sky
        vec3 body = uDark + vec3(0.16, 0.145, 0.13) * smoothstep(0.1, 0.85, vQ.y + 0.25 * lump) * (1.0 - r * 0.6);
        gl_FragColor = vec4(mix(body, uHot * 0.9, clamp(hot, 0.0, 1.0)), alpha);
      }`,
  });
  const smoke = new THREE.Mesh(sg, smokeMat);
  smoke.frustumCulled = false;
  smoke.renderOrder = 30;
  group.add(smoke);
  const root = glowSprite({ color: BRAND.signal, k: 1.3, world: 34, min: 4, max: 90, core: 0.22, tail: 0.45 });
  root.position.set(COWL.exhaust[0] + 10, COWL.exhaust[1] + 4, 0);
  const blastGlow = glowSprite({ color: BRAND.signal, k: 2.4, world: 150, min: 10, max: 420, core: 0.16, tail: 0.6, order: 32 });
  blastGlow.position.set(...COWL.exhaust);
  group.add(root, blastGlow);

  /* ── the rising air: seven arrows, a head and its trail, from under the skids up through the disc ── */
  const headMat = glow(BRAND.veille, 1.7, { additive: true });
  const trailMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: { uColor: { value: new THREE.Color(BRAND.veille) }, uAmount: { value: 0 } },
    vertexShader: /* glsl */ `varying float vY; void main() { vY = uv.y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: /* glsl */ `uniform vec3 uColor; uniform float uAmount; varying float vY;
      void main() { float a = pow(clamp(vY, 0.0, 1.0), 1.15) * uAmount; if (a < 0.003) discard; gl_FragColor = vec4(uColor * a * 1.25, 1.0); }`,
  });
  const headGeo = new THREE.ConeGeometry(14, 42, 20);
  const trailGeo = new THREE.CylinderGeometry(4.2, 4.2, 210, 10, 1, true).translate(0, -21 - 105, 0);
  // x, z: a column across the disc's middle, most of them on the camera's side of a profile (+z), two behind the cabin;
  // their phases spread by the golden ratio: at any instant five to eight heads in the frame, at every height
  const ARROWS = [[-270, 170], [-200, -140], [-135, 240], [-65, 130], [5, 210], [70, -120], [140, 150], [205, 230], [270, 120]];
  const arrows = ARROWS.map(([x, z], i) => {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    const h = new THREE.Mesh(headGeo, headMat);
    const t = new THREE.Mesh(trailGeo, trailMat);
    h.renderOrder = t.renderOrder = 33;
    g.add(h, t);
    group.add(g);
    return { g, phase: (i * 0.618) % 1 };
  });

  asShell(shells, 20);
  asShell(crewShells, 10);

  const A = {
    nose: anchor(group, F.nose, Y_TIP, 0),
    cabin: anchor(group, -90, 130, 0),
    pilot: anchor(group, SEATS.pilot[0], SEATS.pilot[1] + 60, SEATS.pilot[2]),
    hand: anchor(group, ...gripAt(0.55).toArray()),
    door: anchor(doorBody, -110, 135, DOOR.hinge[2]),
    skids: anchor(group, -20, 0, SKIDS.z),
    exhaust: anchor(group, ...COWL.exhaust),
    tail: anchor(group, ...TAIL_ROTOR.at),
  };
  const flashAt = PAINT_U.uFlashAt.value;
  let lastPaint = -1;

  return {
    group, A,
    update(P, time, px = 1000) {
      const sh = clamp01(P.shell ?? 1);
      const sk = clamp01(P.skin ?? 1);
      /* the airframe: paint or glass */
      winGlass.uniforms.uAmount.value = sh;
      bodyGlass.uniforms.uAmount.value = sh * (1 - sk);
      const pa = sk * clamp01(sh * 3);
      if (pa !== lastPaint) {
        lastPaint = pa;
        for (const m of paints) {
          m.opacity = pa;
          const tr = pa < 0.999;
          if (m.transparent !== tr) {
            m.transparent = tr;
            m.needsUpdate = true;
          }
          m.depthWrite = pa > 0.55;
          m.visible = pa > 0.004;
        }
      }
      for (const m of lineMats) {
        m.color.copy(LINE_DARK).lerp(LINE_INK, 1 - sk);
        m.opacity = mix(0.55 * sh, 0.85 * pa, sk);
        m.visible = m.opacity > 0.004;
      }
      /* the people, the seats */
      const cr = clamp01(P.crew ?? 1);
      const cs = cr * smooth(0.25, 1, sk); // solid outside; glass in the X-ray
      crewGlass.uniforms.uAmount.value = cr * (1 - sk) * clamp01(sh * 1.6);
      for (const m of crewMats) {
        m.opacity = cs;
        m.visible = cs > 0.004;
        const tr = cs < 0.999;
        if (m.transparent !== tr) {
          m.transparent = tr;
          m.needsUpdate = true;
        }
        m.depthWrite = cs > 0.55;
      }
      for (const p of people) p.fig.group.visible = cr > 0.004;
      for (const m of insideMeshes) m.visible = cr > 0.004;
      const out = clamp01(P.out ?? 0);
      const lever = clamp01(P.lever ?? 0.55);
      if (out !== lastOut || (lever !== lastLever && out < 0.02)) {
        lastOut = out;
        lastLever = lever;
        poseAll(out, lever);
        A.hand.position.copy(gripAt(lever));
      }
      /* the door */
      doorPivot.rotation.y = -clamp01(P.door ?? 0) * 72 * DEG;
      /* the tail rotor turns with the main one (≈ 5.3 times faster: a blur, never a strobe) */
      tr.rotation.z = -(P.rotor ?? 0) * 5.3 * Math.PI * 2;
      trRing.material.opacity = 0.25 * sh * smooth(0.05, 0.4, P.nr ?? 1);
      /* the smoke, the detonation, the fire's light on the cowling */
      const sm = clamp01(P.smoke ?? 0);
      const bl = clamp01(P.blast ?? 0);
      smokeMat.uniforms.uTime.value = time;
      smokeMat.uniforms.uSmoke.value = sm;
      smokeMat.uniforms.uBlast.value = bl;
      smoke.visible = sm + bl > 0.004;
      lightSprite(root, 0.6 * sm + 0.5 * bl, px);
      lightSprite(blastGlow, bl, px);
      A.exhaust.getWorldPosition(flashAt);
      PAINT_U.uFlash.value = 0.3 * sm + 2.2 * bl;
      PAINT_U.uFlashR.value = 62 + 110 * bl;
      /* the rising air */
      const fl = clamp01(P.flow ?? 0);
      headMat.opacity = fl;
      trailMat.uniforms.uAmount.value = fl;
      const lo = Math.max(-420, -(P.alt ?? 0) * 100 + 30);
      const hi = 660;
      const run = (P.rotor ?? 0) * 0.4;
      for (const a of arrows) {
        a.g.visible = fl > 0.004;
        if (!a.g.visible) continue;
        const u = (((run + a.phase) % 1) + 1) % 1;
        a.g.position.y = lo + u * (hi - lo);
        a.g.scale.setScalar(Math.max(0.001, smooth(0, 0.1, u) * (1 - smooth(0.86, 1, u))));
      }
    },
  };
}
