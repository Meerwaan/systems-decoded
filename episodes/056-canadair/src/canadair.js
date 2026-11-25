// DOSSIER 056 — Canadair : THE PLANE, the system — a CL-415 (today DHC-515) at about its true size (plan.js).
//
//   buildCanadair() → { root, A, parts, update(P, time, px) }
//   P      bench shell prop scoops intake water brim unlatch doors release floor explode section stream
//          litHull litWings litFloor litTanks litStep litScoops litFloats litDoors      (their meaning: FIRST, world.js)
//   A      anchors: nose cockpit hull step wingL wingR engineL engineR floatL floatR floor tanks scoopL scoopR scoops
//          doors curtain tail centre
//   parts  hull fuselage wingL wingR floor tankL tankR scoopL scoopR doors — each with ITS materials
//
// THE PLANE'S FRAME (plan.js): nose −z, right wing +x, y 0 the keel at the step. world.js tilts it and slides the map
// under it: nothing here moves the plane. Every number that moves is read in `update` and written into uniforms,
// positions and rotations: NO allocation there (it runs sixteen times per image).
//
// THE DA (docs/056-decors.md § canadair.js). SOLID, three greys, metal ≤ 0.5: the boat hull in bands (the V bottom,
// the light chines, the sides, the light step) with the four door holes, the two floats on their pylons, the floor, the
// two scoops (housing + sliding probe, the dark mouth facing −z, its lip veille), their ducts, the four doors on their
// outboard hinges, their dampers and latches. X-RAY, one shell of glass and a few lines: the upper fuselage (the
// cockpit's panes drawn, the wing's fairing on the roof, the tail cone), the straight wing and its winglets, the
// nacelles, the T-tail and its finlets. The propellers: a soft disc and four ghost blades turning slowly (solid blades
// when stopped). THE TANKS: thick glass, the water a solid volume cut at its level in the shader (veille; signal when it
// brims). THE WATER THAT MOVES, all shaders: the intake's heads of light up the probe and the duct, the plume into the
// tank, the overflow, the curtain (dense white under the doors, tearing into drops, trailing aft to the ground), the
// bench's streamlines rushing under the hull into the mouths.
//
// Recopied (never imported): spline / skin / foil from episodes/L05-hudson/src/avion.js (l. 62–107), the streak quad of
// episodes/023-eolienne-de-secours/src/avion.js makeSpray (l. 277–340).
import * as THREE from "three";
import { BRAND } from "@kit/brand.js";
import { makePart, addMesh, solid, glass, glow, setGlow, asShell, edgesOf, fatLine, anchor, box, cyl, lathe, plate, mergeGeometries, setPartOpacity } from "@kit/build3d.js";
import { rng } from "@kit/rng.js";
import { PLANE, HULL, STEP, afterY, bottomY, FLOOR, TANKS, SCOOP, DOORS, WING, ENGINE, TAIL, FLOAT, EXPLODE } from "./plan.js";

const DEG = Math.PI / 180;
const clamp01 = (x) => Math.min(1, Math.max(0, x));
const sstep = (a, b, x) => {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const lerp = (a, b, t) => a + (b - a) * t;
const easeInOut = (u) => (u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2);
// parts have weight: they leave fast and settle with a hair of overshoot (build3d's settle)
const settle = (u) => easeInOut(u) + Math.sin(Math.PI * u) ** 2 * 0.05 * (u > 0.5 ? 1 : 0.25);
const win = (k, delay, span) => settle(clamp01((k - delay) / span));
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const INK = new THREE.Color(BRAND.ink);
const VEILLE = new THREE.Color(BRAND.veille);
const SIGNAL = new THREE.Color(BRAND.signal);
const RES = new THREE.Vector2(BRAND.W, BRAND.H);
const grey = (c, o) => solid(c, { rough: 0.6, metal: 0.18, ...o });

/* ───────────────────────────────────────────────────────────── shapes (L05 avion.js l. 62–107) */

/** A smooth curve through [x, value] knots (Hermite, tangents from the neighbours). */
function spline(knots) {
  const p = [...knots].sort((a, b) => a[0] - b[0]);
  const m = p.map((_, i) => {
    const a = p[Math.max(0, i - 1)];
    const b = p[Math.min(p.length - 1, i + 1)];
    return (b[1] - a[1]) / (b[0] - a[0]);
  });
  return (x) => {
    if (x <= p[0][0]) return p[0][1];
    if (x >= p.at(-1)[0]) return p.at(-1)[1];
    let i = 0;
    while (p[i + 1][0] < x) i++;
    const h = p[i + 1][0] - p[i][0];
    const u = (x - p[i][0]) / h;
    return (2 * u ** 3 - 3 * u * u + 1) * p[i][1] + (u ** 3 - 2 * u * u + u) * h * m[i] + (3 * u * u - 2 * u ** 3) * p[i + 1][1] + (u ** 3 - u * u) * h * m[i + 1];
  };
}

/** A skin through rows of points (`rows[i][j]` = [x, y, z]). `wrap`: each row closes on itself; `keep(i, j)`: a hole. */
function skin(rows, { wrap = false, keep } = {}) {
  const n = rows[0].length;
  const pos = new Float32Array(rows.length * n * 3);
  rows.forEach((row, i) => row.forEach((p, j) => pos.set(p, (i * n + j) * 3)));
  const index = [];
  for (let i = 0; i < rows.length - 1; i++) {
    for (let j = 0; j < (wrap ? n : n - 1); j++) {
      if (keep && !keep(i, j)) continue;
      const a = i * n + j;
      const b = i * n + ((j + 1) % n);
      index.push(a, b, b + n, a, b + n, a + n);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  geo.setIndex(index);
  geo.computeVertexNormals();
  return geo;
}

const FOIL = 24;
/** A point of a foil section: [along the chord from `lead`, across]; `thick` its true greatest thickness (at ≈ 30 %). */
function foil(lead, chord, thick, j) {
  const a = (2 * Math.PI * j) / FOIL;
  const c = Math.cos(a);
  const u = 0.5 - 0.5 * c;
  return [lead + u * chord, (Math.sin(a) * (0.62 + 0.38 * c) * thick * 0.5) / 0.71];
}
/** A closed fan over a loop of [x, y] points at z (a bow or a stern cap). */
function capFan(loop, z) {
  const c = loop.reduce((s, p) => [s[0] + p[0] / loop.length, s[1] + p[1] / loop.length], [0, 0]);
  const pos = [];
  for (let i = 0; i < loop.length - 1; i++) pos.push(c[0], c[1], z, loop[i][0], loop[i][1], z, loop[i + 1][0], loop[i + 1][1], z);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  geo.setIndex([...Array(pos.length / 3).keys()]); // indexed, like the skins it is merged with
  geo.computeVertexNormals();
  return geo;
}
/** A round bar from a to b (built once). */
function strutGeo(a, b, r) {
  const A = V(...a);
  const d = V(...b).sub(A);
  const L = d.length();
  const q = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.clone().normalize());
  return cyl(r, L, Math.min(0.6, r * 0.3), 16).applyMatrix4(new THREE.Matrix4().compose(A.add(d.multiplyScalar(0.5)), q, V(1, 1, 1)));
}

/* ───────────────────────────────────────────────────────────── the hull's lines (cm, plane frame) */

const NOSE = PLANE.nose;
const TAILZ = PLANE.tail;
// the keel: the bow's forefoot curving down to the keel line, flat to the step; behind it, plan.js's afterbody
const keelFore = spline([[NOSE, HULL.forefoot], [-1030, 66], [-985, 38], [-920, 17], [-840, 6], [-760, 1.2], [-680, 0], [-400, 0], [0, 0]]);
const keelAt = (z, aft) => (aft ? (z <= 700 ? afterY(z) : afterY(700) + ((z - 700) / (TAILZ - 700)) * 52) : Math.max(0, keelFore(z)));
// the chines' half-width (125 exactly over the doors and the tanks: plan.js's bottomY), the deadrise (46 there too)
const hwAt = spline([[NOSE, 9], [-1048, 40], [-1010, 68], [-940, 94], [-850, 112], [-730, 121], [-600, 125], [-500, 125], [0, 125], [100, 125], [260, 123], [420, 114], [580, 96], [730, 70], [850, 44], [TAILZ, 22]]);
const drAt = spline([[NOSE, 12], [-1000, 32], [-900, 46], [-700, 46], [0, 46], [200, 46], [400, 40], [600, 30], [800, 18], [TAILZ, 9]]);
// the boat hull's top (the seam with the fuselage, HULL.split amidships), rising to the stern
const gunAt = spline([[NOSE, 140], [-960, 134], [-820, HULL.split], [-600, HULL.split], [300, HULL.split], [450, 140], [600, 170], [760, 208], [TAILZ, 244]]);
// the roof: the nose, the windscreen's slope (z −880 → −760), the cabin, the tail cone — and the wing's fairing on top
const roofS = spline([[NOSE, 154], [-1040, 176], [-995, 198], [-935, 215], [-880, 226], [-820, 255], [-760, 283], [-700, 296], [-640, HULL.deck], [500, HULL.deck], [650, 294], [800, 281], [TAILZ, 264]]);
const humpAt = (z) => sstep(-480, -300, z) * (1 - sstep(130, 300, z));
const roofAt = (z) => roofS(z) + humpAt(z) * (WING.y + 14 - HULL.deck);
const upperW = (z) => Math.min(HULL.beam / 2 - 7.5, hwAt(z) * 0.95);
function sect(z, aft) {
  const k = keelAt(z, aft);
  const g = gunAt(z);
  return { k, g, w: hwAt(z), d: Math.min(drAt(z), (g - k) * 0.45) };
}
// the bottom's columns: x = 17 and 95 are the doors' inboard edge and hinge (DOORS: centre 56, width 78)
const BOT_U = [0, 17 / 125, 36 / 125, 56 / 125, 75 / 125, 95 / 125, 110 / 125, 1];
const RAIL = 8;
const botProf = (z, aft) => {
  const s = sect(z, aft);
  return BOT_U.map((u) => [u * s.w, s.k + u * s.d]);
};
const railProf = (z, aft) => {
  const s = sect(z, aft);
  const c = s.k + s.d;
  return [[s.w, c], [s.w + 2.4, c + 2.6], [s.w + 2.8, c + RAIL]];
};
const sideProf = (z, aft) => {
  const s = sect(z, aft);
  const lo = s.k + s.d + RAIL;
  const uw = upperW(z);
  const hi = Math.max(lo, s.g - 7);
  return [[s.w + 2.8, lo], [s.w + 2.4, lo + (hi - lo) * 0.45], [lerp(s.w + 1.5, uw, 0.55), lo + (hi - lo) * 0.82], [uw, hi]];
};
// the gunwale: a light strip along the boat's top edge — its sheer line, what says « a boat » under the glass
const gunProf = (z) => {
  const g = gunAt(z);
  const uw = upperW(z);
  return [[uw, Math.min(g, Math.max(sect(z, z > 0).k + sect(z, z > 0).d + RAIL, g - 7))], [uw + 0.8, g - 3.5], [uw, g]];
};
const band = (zs, prof, aft, side, keep) => skin(zs.map((z) => prof(z, aft).map(([x, y]) => [side * x, y, z])), { keep });

const FORE_Z = [NOSE, -1052, -1040, -1022, -1000, -972, -940, -900, -855, -805, -750, -690, -620, -545, -470, -395, -320, -300, -250, -200, -164, -150, -100, -50, -14, 0];
const AFT_Z = [0, 30, 70, 110, 140, 200, 280, 360, 440, 520, 600, 680, 760, 840, TAILZ];
const CUT = [-320, 140]; // the principle's window in the left flank: from before the tanks to behind the scoop
const DOOR_Z = [...new Set(DOORS.list.map((d) => d[1]))].map((z) => [z - DOORS.l / 2, z + DOORS.l / 2]);
const zsIn = (zs, a, b) => zs.filter((z) => z >= a - 1e-6 && z <= b + 1e-6);
const holes = (zs) => (i, j) => !(j >= 1 && j <= 4 && DOOR_Z.some(([a, b]) => zs[i] >= a - 0.01 && zs[i + 1] <= b + 0.01));

// the glass arch over the boat hull: from the seam up over the roof, a ring per station
const ARCH_Z = [NOSE, -1052, -1040, -1022, -1000, -972, -940, -905, -880, -850, -820, -790, -760, -730, -700, -640, -560, -480, -430, -380, -330, -280, -200, -100, 0, 100, 160, 220, 290, 380, 480, 580, 680, 780, 860, TAILZ];
function archHalf(z) {
  const g = gunAt(z);
  const r = roofAt(z);
  const uw = upperW(z);
  const h = r - g;
  const n = 1 - 0.32 * humpAt(z);
  return [[uw, g], [uw + 1, g + h * 0.42], [uw * 0.975, g + h * 0.7], [uw * 0.87 * n, g + h * 0.875], [uw * 0.64 * n, g + h * 0.965], [uw * 0.33 * n, r - 0.3], [0, r]];
}
const archRow = (z) => {
  const h = archHalf(z);
  return [...h.map(([x, y]) => [-x, y, z]), ...h.slice(0, -1).reverse().map(([x, y]) => [x, y, z])];
};
/** A point on the arch's surface: `t` 0 at the seam → 1 at the crown, on side `side`; lifted a hair off the glass. */
function archPoint(z, t, side = 1) {
  const h = archHalf(z);
  const seg = h.slice(1).map((p, i) => Math.hypot(p[0] - h[i][0], p[1] - h[i][1]));
  let want = t * seg.reduce((a, b) => a + b, 0);
  for (let i = 0; i < seg.length; i++) {
    if (want <= seg[i] || i === seg.length - 1) {
      const u = Math.min(1, want / seg[i]);
      return [side * lerp(h[i][0], h[i + 1][0], u) * 1.006, lerp(h[i][1], h[i + 1][1], u) + 0.6, z];
    }
    want -= seg[i];
  }
  return [0, 0, z];
}
function paneLoop(z0, z1, t0, t1, side) {
  const pts = [];
  const N = 6;
  for (let i = 0; i <= N; i++) pts.push(archPoint(lerp(z0, z1, i / N), t0, side));
  for (let i = 1; i <= N; i++) pts.push(archPoint(z1, lerp(t0, t1, i / N), side));
  for (let i = 1; i <= N; i++) pts.push(archPoint(lerp(z1, z0, i / N), t1, side));
  for (let i = 1; i <= N; i++) pts.push(archPoint(z0, lerp(t1, t0, i / N), side));
  return pts;
}

/* ───────────────────────────────────────────────────────────── the wing, the tail (glass) */

const MEAN = WING.y + WING.thick / 2;
const TIP = PLANE.span / 2;
const wTaper = (x) => clamp01((Math.abs(x) - 560) / (TIP - 560));
const wLE = (x) => WING.le + 28 * wTaper(x);
const wCH = (x) => WING.chord - (WING.chord - WING.tipChord) * wTaper(x);
const wTH = (x) => WING.thick - 20 * wTaper(x);
const WING_X = [36, 140, 300, 360, 420, 480, 540, 720, 900, 1080, 1210, 1330, TIP - 4, TIP];
const wingGeo = (s) =>
  skin(WING_X.map((x, i) => Array.from({ length: FOIL }, (_, j) => {
    const [z, t] = foil(wLE(x), wCH(x), wTH(x) * (i === WING_X.length - 1 ? 0.04 : 1), j);
    return [s * x, MEAN + t, z];
  })), { wrap: true });
/** A vertical foil (fin, winglet, finlet, pylon): stations along y, the section in (z, x) about `x0`. */
function upright(ys, x0, at) {
  return skin(ys.map((y, i) => {
    const { le, ch, th } = at(y);
    return Array.from({ length: FOIL }, (_, j) => {
      const [z, t] = foil(le, ch, th * (i === 0 || i === ys.length - 1 ? 0.04 : 1), j);
      return [x0 + t, y, z];
    });
  }), { wrap: true });
}
const FIN_Y0 = 230;
const finAt = (y) => {
  const f = clamp01((y - FIN_Y0) / (TAIL.fin.top - FIN_Y0));
  return { le: TAIL.fin.z0 + 205 * f ** 1.1, ch: TAIL.fin.chord - 165 * f, th: 34 - 16 * f };
};
const stabGeo = () => {
  const XS = [-TAIL.stab.span / 2, -TAIL.stab.span / 2 + 4, -420, -300, -150, 0, 150, 300, 420, TAIL.stab.span / 2 - 4, TAIL.stab.span / 2];
  return skin(XS.map((x, i) => Array.from({ length: FOIL }, (_, j) => {
    const f = Math.abs(x) / (TAIL.stab.span / 2);
    const [z, t] = foil(TAIL.stab.z - TAIL.stab.chord / 2 + 25 * f, TAIL.stab.chord - 45 * f, (22 - 6 * f) * (i === 0 || i === XS.length - 1 ? 0.04 : 1), j);
    return [x, TAIL.stab.y + t, z];
  })), { wrap: true });
};

/* ───────────────────────────────────────────────────────────── the floats (solid) */

function floatGeo(s) {
  const { x, y0, z, len, w, h } = FLOAT;
  const F = [0, 0.015, 0.05, 0.1, 0.17, 0.26, 0.38, 0.5, 0.62, 0.74, 0.84, 0.92, 0.975, 1];
  return skin(F.map((f) => {
    const ws = f >= 1 ? 0 : f < 0.4 ? Math.sin((Math.min(1, f / 0.4) * Math.PI) / 2) ** 0.75 : f > 0.72 ? 1 - 0.6 * ((f - 0.72) / 0.28) ** 1.4 : 1;
    const kl = f < 0.32 ? 0.5 * h * (1 - f / 0.32) ** 2 : f > 0.62 ? 0.3 * h * ((f - 0.62) / 0.38) ** 1.5 : 0;
    const top = y0 + h * (0.93 + 0.07 * ws);
    const bot = y0 + kl;
    const hw = (w / 2) * ws;
    const zz = z - len / 2 + f * len;
    const half = [[0, bot], [hw, bot + Math.min(14, (top - bot) * 0.3)], [hw * 1.02, bot + (top - bot) * 0.55], [hw * 0.92, bot + (top - bot) * 0.86], [hw * 0.55, top], [0, top + 2]];
    return [...half.map(([px, py]) => [s * x + px, py, zz]), ...half.slice(1, -1).reverse().map(([px, py]) => [s * x - px, py, zz])];
  }), { wrap: true });
}

/* ───────────────────────────────────────────────────────────── the system's inside: tanks, scoops, doors */

const TZ0 = TANKS.z0;
const TZ1 = Math.min(TANKS.z1, STEP.z - 10); // the tanks stop at the step: behind it live the scoops (journal)
const tankFloor = (x) => Math.max(TANKS.y0, bottomY(x, -100) + 5);
/** The tank's section on side s (a loop, each corner twice: flat faces), `inset` cm inside its walls. */
function tankLoop(s, inset) {
  const x0 = TANKS.x0 + inset;
  const x1 = TANKS.x1 - inset;
  const y1 = TANKS.y1 - inset;
  const kx = Math.max(x0 + 1, ((TANKS.y0 - 5) / HULL.chine) * (HULL.beam / 2));
  const pts = [[x0, y1], [x1, y1], [x1, tankFloor(x1) + inset], [kx, TANKS.y0 + inset], [x0, TANKS.y0 + inset]];
  return pts.flatMap((p) => [p, p]).map(([x, y]) => [s * x, y]);
}
function prism(loop, z0, z1) {
  const c = loop.reduce((a, p) => [a[0] + p[0] / loop.length, a[1] + p[1] / loop.length], [0, 0]);
  const ring = (z) => loop.map(([x, y]) => [x, y, z]);
  const point = (z) => loop.map(() => [c[0], c[1], z]);
  return skin([point(z0), ring(z0), ring(z0), ring(z1), ring(z1), point(z1)], { wrap: true }); // the ends' rows doubled: flat caps
}

const YB = afterY(SCOOP.z) - SCOOP.drop; //   the probe's bottom when out (≈ −7): its mouth under the keel line
const Y_IN = bottomY(SCOOP.x, SCOOP.z) - 2.5; // retracted: its bottom flush with the V
const TRAVEL = Y_IN - YB;
const MOUTH = { y: YB + 9, z: SCOOP.z - 20 }; // the mouth's centre, on the head's front face
const duct = (s) => [[s * SCOOP.x, 72, 44], [s * SCOOP.x, 87, 30], [s * SCOOP.x, 92, 8], [s * SCOOP.x, 89, -14], [s * SCOOP.x, 82, -26]];
const SPOUT = { y: 82, z: -28 };

// the doors: hinge on the outboard edge (x 95, on the V), the plate down to the inboard edge (x 17)
const SLOPE = Math.atan2(HULL.chine, HULL.beam / 2);
const HINGE_X = Math.abs(DOORS.list[0][0]) + DOORS.w / 2;
const INBD_X = Math.abs(DOORS.list[0][0]) - DOORS.w / 2;
const HINGE_Y = bottomY(HINGE_X, -100);
const DOOR_V = [INBD_X - HINGE_X, bottomY(INBD_X, -100) - HINGE_Y]; // from the hinge to the inboard edge (right side)
const DOOR_W = Math.hypot(...DOOR_V);
const N_IN = [-Math.sin(SLOPE), Math.cos(SLOPE)]; // into the hull (right side)
// the damper: from a keel beam UNDER the tanks to the middle of the door's inner face — it stays out of the tanks, and
// from below it is seen stretching across the opening (≈ 45 cm shut → 87 cm open: body and rod 45 cm each)
const DAMP = { x: 10, y: 22, body: 45, rod: 44.5 };
const DAMP_ON = [DOOR_V[0] * 0.5 + N_IN[0] * 4, DOOR_V[1] * 0.5 + N_IN[1] * 4]; // where it holds the door (its inner face)

/* ───────────────────────────────────────────────────────────── shaders */

// the streak quad (023 makeSpray): a segment a → b in clip space, `wide` px across, capped round at both ends
const STREAK = /* glsl */ `
  vec2 sRun = (b.xy / b.w - a.xy / a.w) * uRes;
  float sLen = length(sRun);
  sRun = sLen > 1e-4 ? sRun / sLen : vec2(1.0, 0.0);
  vec4 sP = position.x < 0.0 ? a : b;
  float sPx = max(uMinPx, wide * uScale / max(sP.w, 1.0));
  sP.xy += (vec2(-sRun.y, sRun.x) * position.y + sRun * position.x * 0.5) * (sPx / uRes) * sP.w;
  gl_Position = sP;`;
const QUAD = () => {
  const geo = new THREE.InstancedBufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3));
  geo.setIndex([0, 1, 2, 0, 2, 3]);
  return geo;
};

function makeBenchUniforms() {
  return { uTime: { value: 0 }, uScale: { value: 3000 }, uRes: { value: RES } };
}

/** Drops that leave fixed points over and over (each its own way), fall under `g`, die under `uFloorY` (local y). */
function makeDrops(SH, count, seed, emit, { period, g, len, width, color, k = 1.2, order = 6 }) {
  const rand = rng(seed);
  const geo = QUAD();
  const base = new Float32Array(count * 3);
  const vel = new Float32Array(count * 3);
  const seeds = new Float32Array(count * 2);
  for (let i = 0; i < count; i++) {
    const e = emit(rand);
    base.set(e.slice(0, 3), i * 3);
    vel.set(e.slice(3, 6), i * 3);
    seeds.set([rand(), lerp(0.75, 1.25, rand())], i * 2);
  }
  geo.setAttribute("aBase", new THREE.InstancedBufferAttribute(base, 3));
  geo.setAttribute("aVel", new THREE.InstancedBufferAttribute(vel, 3));
  geo.setAttribute("aSeed", new THREE.InstancedBufferAttribute(seeds, 2));
  geo.instanceCount = count;
  const uniforms = {
    ...SH, uPeriod: { value: period }, uG: { value: g }, uFloorY: { value: -1e6 }, uAmount: { value: 0 }, uLen: { value: len }, uWide: { value: width },
    uMinPx: { value: 1.8 }, uColor: { value: new THREE.Color(color).multiplyScalar(k) },
  };
  const mesh = new THREE.Mesh(geo, new THREE.ShaderMaterial({
    uniforms, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    vertexShader: /* glsl */ `
      uniform float uTime, uPeriod, uG, uFloorY, uLen, uWide, uMinPx, uScale; uniform vec2 uRes;
      attribute vec3 aBase; attribute vec3 aVel; attribute vec2 aSeed; varying vec2 vQ; varying float vA;
      void main() {
        float T = uPeriod * aSeed.y;
        float life = fract(aSeed.x + uTime / T);
        float tau = life * T;
        vec3 c = aBase + aVel * tau + vec3(0.0, -0.5 * uG * tau * tau, 0.0);
        vec3 v = aVel + vec3(0.0, -uG * tau, 0.0);
        float sp = length(v);
        vec3 dir = sp > 1e-3 ? v / sp : vec3(0.0, -1.0, 0.0);
        float h = max(uLen, sp * 0.03) * 0.5;
        vec4 a = projectionMatrix * modelViewMatrix * vec4(c - dir * h, 1.0);
        vec4 b = projectionMatrix * modelViewMatrix * vec4(c + dir * h, 1.0);
        vQ = position.xy;
        vA = smoothstep(0.0, 0.08, life) * (1.0 - smoothstep(0.78, 1.0, life)) * smoothstep(uFloorY - 0.5, uFloorY + 1.5, c.y);
        if (a.w < 1.0 || b.w < 1.0 || vA < 0.002) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
        float wide = uWide;
        ${STREAK}
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor; uniform float uAmount; varying vec2 vQ; varying float vA;
      void main() {
        if (uAmount < 0.003) discard;
        float a = (1.0 - vQ.y * vQ.y) * (1.0 - smoothstep(0.4, 1.0, abs(vQ.x)));
        gl_FragColor = vec4(uColor * a * vA * uAmount, 1.0);
      }`,
  }));
  mesh.frustumCulled = false;
  mesh.renderOrder = order;
  return { mesh, uniforms };
}

/** A soft light that stays a few pixels wide however far: a scoop's mouth seen from 300 m. */
function makeBeacon(SH, { size = 14, minPx = 12, color = BRAND.veille, k = 2.2 } = {}) {
  const uniforms = { ...SH, uSize: { value: size }, uMinPx: { value: minPx }, uAmount: { value: 0 }, uColor: { value: new THREE.Color(color).multiplyScalar(k) } };
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
    uniforms, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: /* glsl */ `
      uniform float uSize, uMinPx, uScale; varying vec2 vQ; varying float vFar;
      void main() {
        vec4 mv = modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0);
        float depth = max(1.0, -mv.z);
        float held = uMinPx * depth / uScale; // the size that keeps it uMinPx wide
        mv.xy += position.xy * max(uSize, held);
        vFar = smoothstep(1.2, 3.0, held / uSize); // close by, the mouth's own lip says it: the beacon goes
        vQ = position.xy;
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor; uniform float uAmount; varying vec2 vQ; varying float vFar;
      void main() {
        float r = length(vQ);
        if (r > 1.0 || uAmount * vFar < 0.003) discard;
        float k = exp(-r * r * 12.0) + 0.3 * exp(-r * 3.4) * (1.0 - r);
        gl_FragColor = vec4(uColor * k * uAmount * vFar, 1.0);
      }`,
  }));
  mesh.frustumCulled = false;
  mesh.renderOrder = 8;
  return { mesh, uniforms };
}

/** Heads of light running along a path (the water up the probe and the duct): a tube a hair wider than the solids it
 *  wraps, additive, its near side only. */
function makeFlow(SH, points, radius) {
  const curve = new THREE.CatmullRomCurve3(points.map((p) => V(...p)), false, "centripetal");
  const uniforms = { ...SH, uAmount: { value: 0 }, uLen: { value: curve.getLength() }, uSpeed: { value: 300 }, uGap: { value: 58 }, uColor: { value: VEILLE.clone() } };
  const mesh = new THREE.Mesh(new THREE.TubeGeometry(curve, 90, radius, 14, false), new THREE.ShaderMaterial({
    uniforms, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: /* glsl */ `varying float vU; void main() { vU = uv.x; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: /* glsl */ `
      uniform float uTime, uAmount, uLen, uSpeed, uGap; uniform vec3 uColor; varying float vU;
      void main() {
        if (uAmount < 0.003) discard;
        float f = fract((vU * uLen - uTime * uSpeed) / uGap);
        float head = pow(clamp((f - 0.3) / 0.7, 0.0, 1.0), 2.2) * (1.0 - smoothstep(0.93, 1.0, f));
        float ends = smoothstep(0.0, 0.07, vU) * (1.0 - smoothstep(0.95, 1.0, vU));
        gl_FragColor = vec4(uColor * (0.1 + 1.15 * head) * ends * uAmount, 1.0);
      }`,
  }));
  mesh.renderOrder = 5;
  return { mesh, uniforms };
}

/** The water in a tank: a solid volume cut at its level (a slow chop), its walls lit, the cut seen as its surface. */
function makeWater(geo) {
  const uniforms = { uTime: { value: 0 }, uLevel: { value: 0 }, uAmp: { value: 1 }, uColor: { value: VEILLE.clone() }, uGain: { value: 1.2 } };
  const mesh = new THREE.Mesh(geo, new THREE.ShaderMaterial({
    uniforms, side: THREE.DoubleSide,
    vertexShader: /* glsl */ `
      varying vec3 vP; varying vec3 vN; varying vec3 vV;
      void main() {
        vP = position;
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vN = normalize(normalMatrix * normal);
        vV = normalize(-mv.xyz);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */ `
      uniform float uTime, uLevel, uAmp, uGain; uniform vec3 uColor; varying vec3 vP; varying vec3 vN; varying vec3 vV;
      void main() {
        float lv = uLevel + uAmp * (0.6 * sin(vP.x * 0.07 + uTime * 2.3) + 0.4 * sin(vP.z * 0.045 - uTime * 1.7));
        if (vP.y > lv) discard;
        vec3 n = normalize(vN);
        float fres = pow(clamp(1.0 - abs(dot(n, normalize(vV))), 0.0, 1.0), 2.0);
        float lam = clamp(dot(gl_FrontFacing ? n : -n, normalize(vec3(-0.35, 0.75, 0.55))), 0.0, 1.0);
        float deep = smoothstep(lv - 60.0, lv - 4.0, vP.y);
        float wall = (0.55 + 0.2 * lam + 0.15 * fres) * (0.75 + 0.25 * deep) + 0.5 * smoothstep(lv - 3.0, lv - 0.3, vP.y);
        float surf = 0.88 + 0.22 * smoothstep(0.55, 1.0, sin(vP.x * 0.11 + vP.z * 0.07 + uTime * 2.6) * sin(vP.z * 0.05 - vP.x * 0.04 - uTime * 1.9));
        gl_FragColor = vec4(uColor * (gl_FrontFacing ? wall : surf) * uGain, 1.0);
      }`,
  }));
  return { mesh, uniforms };
}

/** A propeller's disc: a soft gradient denser toward the tips, a tip ring, four ghost blades (the group turns them). */
function propDiscMat() {
  const uniforms = { uAmount: { value: 0 }, uColor: { value: INK.clone().multiplyScalar(0.85) } };
  return new THREE.ShaderMaterial({
    uniforms, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    vertexShader: /* glsl */ `varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: /* glsl */ `
      uniform float uAmount; uniform vec3 uColor; varying vec2 vUv;
      void main() {
        if (uAmount < 0.003) discard;
        vec2 p = (vUv - 0.5) * 2.0;
        float r = length(p);
        if (r > 1.0 || r < 0.15) discard;
        float q = 1.5707963;
        float d = mod(atan(p.y, p.x) + q * 0.5, q) - q * 0.5;
        float bw = 0.05 + 0.06 * (1.0 - r);
        float blade = exp(-pow(d * r / bw, 2.0)) * smoothstep(0.15, 0.3, r) * (1.0 - smoothstep(0.88, 1.0, r));
        float disc = 0.06 + 0.13 * smoothstep(0.3, 0.97, r);
        float ring = exp(-pow((r - 0.955) / 0.02, 2.0));
        gl_FragColor = vec4(uColor * (disc + 0.32 * ring + 0.3 * blade) * (1.0 - smoothstep(0.985, 1.0, r)) * uAmount, 1.0);
      }`,
  });
}

/* ───────────────────────────────────────────────────────────── the plane */

export function buildCanadair() {
  const root = new THREE.Group();
  root.name = "canadair";
  const SH = makeBenchUniforms(); // shared: time, the pixel scale, the frame size
  const lines = []; // [material, part's shell factor] — the X-ray's lines fade with `shell`
  const addLine = (parent, pts, opacity, width = 1.9, color = BRAND.ink) => {
    const l = fatLine(pts, { color, width, opacity });
    parent.add(l);
    lines.push(l.material);
    return l;
  };
  const emissive = (m, c = VEILLE) => {
    m.emissive = c.clone();
    m.emissiveIntensity = 0;
    return m;
  };

  /* ── the boat hull (solid): it stays in the exploded view ── */
  const hull = makePart("hull");
  const sideMat = emissive(grey(0xa7b0b7, { double: true }));
  const botMat = emissive(grey(0x7f8890, { double: true }));
  const railMat = emissive(grey(0xd3d8dc, { double: true }));
  const stepMat = emissive(grey(0xdde1e4, { double: true }));
  const foreA = zsIn(FORE_Z, NOSE, CUT[0]);
  const foreB = zsIn(FORE_Z, CUT[0], 0);
  const aftA = zsIn(AFT_Z, 0, CUT[1]);
  const aftB = zsIn(AFT_Z, CUT[1], TAILZ);
  const kept = (prof, withHoles) => [
    band(FORE_Z, prof, false, 1, withHoles ? holes(FORE_Z) : undefined), band(AFT_Z, prof, true, 1),
    band(foreA, prof, false, -1, withHoles ? holes(foreA) : undefined), band(aftB, prof, true, -1),
  ];
  const cut = (prof, withHoles) => [band(foreB, prof, false, -1, withHoles ? holes(foreB) : undefined), band(aftA, prof, true, -1)];
  const stepFace = (side) => {
    const lo = [...botProf(0, false), ...railProf(0, false).slice(1)];
    const hi = [...botProf(0, true), ...railProf(0, true).slice(1)];
    return skin([lo, hi].map((row) => row.map(([x, y]) => [side * x, y, 0])));
  };
  const capLoop = (z, aft) => {
    const half = [...botProf(z, aft), ...railProf(z, aft).slice(1), ...sideProf(z, aft).slice(1)];
    return [...half.slice(1).map(([x, y]) => [-x, y]).reverse(), ...half];
  };
  const HE = { edgeOpacity: 0.42, threshold: 40 };
  addMesh(hull, mergeGeometries(kept(botProf, true)), botMat, { ...HE, edgeColor: BRAND.ink });
  addMesh(hull, mergeGeometries([...kept(railProf), ...kept(gunProf)]), railMat, { ...HE, edgeOpacity: 0.5 });
  addMesh(hull, mergeGeometries([...kept(sideProf), capFan(capLoop(NOSE + 0.5, false), NOSE + 0.5), capFan(capLoop(TAILZ, true), TAILZ)]), sideMat, { ...HE, edgeColor: BRAND.ink });
  addMesh(hull, stepFace(1), stepMat, { ...HE, edgeOpacity: 0.6 });
  // the window the principle opens in the left flank: its own materials (it fades), slid away to the left
  const hullWin = makePart("hullWindow");
  const winMats = [botMat, railMat, sideMat, stepMat].map((m) => {
    const c = grey(m.color.getHex(), { double: true });
    c.color.copy(m.color);
    return emissive(c);
  });
  addMesh(hullWin, mergeGeometries(cut(botProf, true)), winMats[0], { ...HE, edgeColor: BRAND.ink });
  addMesh(hullWin, mergeGeometries([...cut(railProf), ...cut(gunProf)]), winMats[1], { ...HE, edgeOpacity: 0.5 });
  addMesh(hullWin, mergeGeometries(cut(sideProf)), winMats[2], { ...HE, edgeColor: BRAND.ink });
  addMesh(hullWin, stepFace(-1), winMats[3], { ...HE, edgeOpacity: 0.6 });
  hull.add(hullWin);
  // an open, two-sided skin both casts and receives: it would shadow itself into a grain — it only casts
  hull.traverse((o) => { if (o.isMesh) o.receiveShadow = false; });
  // a 20-metre hull is not a machined part: no grain (it turns to noise on its large faces)
  for (const m of hull.userData.part.mats) m.userData.finish = false;
  for (const m of hullWin.userData.part.mats) hull.userData.part.mats.add(m);
  const hullMats = [botMat, railMat, sideMat, winMats[0], winMats[1], winMats[2]];
  const stepMats = [stepMat, winMats[3]];

  /* ── the fuselage on it (glass): cabin, cockpit, the wing's fairing, the tail cone, the T-tail ── */
  const fuselage = makePart("fuselage");
  const glassOf = (o = {}) => glass(BRAND.ink, { base: 0, rim: 0.22, power: 2.4, edge: 0.42, spec: 0.24, through: 0.14, ...o });
  const fusGlass = glassOf();
  const archRows = [archRow(NOSE).map(() => [0, 152, NOSE - 7]), ...ARCH_Z.map(archRow), archRow(TAILZ).map(() => [0, 256, TAILZ + 9])];
  const shellMeshes = [];
  shellMeshes.push(addMesh(fuselage, skin(archRows), fusGlass, { edges: false }));
  shellMeshes.push(addMesh(fuselage, upright([FIN_Y0, FIN_Y0 + 4, 300, 400, 500, 600, 700, 800, TAIL.fin.top - 4, TAIL.fin.top], 0, finAt), fusGlass, { edges: false }));
  shellMeshes.push(addMesh(fuselage, stabGeo(), fusGlass, { edges: false }));
  for (const s of [-1, 1]) {
    const x0 = (s * TAIL.stab.span) / 2;
    shellMeshes.push(addMesh(fuselage, upright([TAIL.stab.y - 38, TAIL.stab.y - 34, TAIL.stab.y + 10, TAIL.stab.y + 48, TAIL.stab.y + 52], x0, (y) => ({ le: 742 + (y - TAIL.stab.y) * 0.3, ch: 118 - (y - TAIL.stab.y) * 0.25, th: 8 })), fusGlass, { edges: false }));
  }
  // the lines: the cockpit's panes, the side windows, the frames, the crew door; the fin's and the stab's edges
  for (const s of [-1, 1]) {
    addLine(fuselage, paneLoop(-876, -796, 0.6, 0.975, s), 0.75);
    addLine(fuselage, paneLoop(-862, -772, 0.27, 0.53, s), 0.62);
    addLine(fuselage, paneLoop(-735, -680, 0.3, 0.5, s), 0.45);
  }
  addLine(fuselage, paneLoop(360, 445, 0.05, 0.58, -1), 0.45);
  for (const z of [-560, -250, 60, 380, 640]) addLine(fuselage, archRow(z).map(([x, y]) => [x * 1.006, y + 0.6, z]), 0.2);
  addLine(fuselage, [FIN_Y0 + 60, 400, 500, 600, 700, 800, TAIL.fin.top].map((y) => [0, y, finAt(y).le - 1]), 0.55);
  addLine(fuselage, [FIN_Y0 + 30, 400, 500, 600, 700, 800, TAIL.fin.top].map((y) => [0, y, finAt(y).le + finAt(y).ch + 1]), 0.55);
  addLine(fuselage, [[-500, TAIL.stab.y, TAIL.stab.z - 76], [0, TAIL.stab.y, TAIL.stab.z - 101], [500, TAIL.stab.y, TAIL.stab.z - 76]], 0.5);
  addLine(fuselage, [[-500, TAIL.stab.y, TAIL.stab.z + 80], [0, TAIL.stab.y, TAIL.stab.z + 100], [500, TAIL.stab.y, TAIL.stab.z + 80]], 0.5);

  /* ── the wing in two halves: its nacelles, propellers, winglets and floats go with it ── */
  const bladeGeo = (() => {
    const R0 = 30;
    const R1 = ENGINE.r - 3;
    const N = 8;
    const wAt = (u) => 7 + 8 * Math.sin(Math.PI * Math.min(1, u * 1.6)) ** 0.8 - 3 * u;
    const pts = [];
    for (let i = 0; i <= N; i++) pts.push([wAt(i / N), lerp(R0, R1, i / N)]);
    for (let i = N; i >= 0; i--) pts.push([-wAt(i / N) * 0.8, lerp(R0, R1, i / N)]);
    const g = plate(pts, 3, { bevel: 0.6, round: 1 }).translate(0, 0, -1.5).rotateY(34 * DEG);
    return mergeGeometries([0, 1, 2, 3].map((i) => g.clone().rotateZ((i * Math.PI) / 2 + Math.PI / 4)));
  })();
  const NAC = [[0, 0], [26, 2], [36, 10], [44, 34], [47, 90], [48, 200], [47, 330], [43, 450], [34, 540], [18, 590], [0, 600]];
  const wingParts = [];
  const props = [];
  const floats = [];
  const wingGlass = [];
  for (const s of [-1, 1]) {
    const w = makePart(s < 0 ? "wingL" : "wingR");
    const g = glassOf({ spec: 0.22, through: 0.16 });
    wingGlass.push(g);
    shellMeshes.push(addMesh(w, wingGeo(s), g, { edges: false }));
    // the winglet at the square tip
    shellMeshes.push(addMesh(w, upright([MEAN + 8, MEAN + 12, MEAN + 50, MEAN + 88, MEAN + 92], s * (TIP - 5), (y) => ({ le: -178 + (y - MEAN) * 0.5, ch: 150 - (y - MEAN) * 0.55, th: 9 })), g, { edges: false }));
    // the nacelle (taller than wide), on the wing's thrust line
    shellMeshes.push(addMesh(w, lathe(NAC, 36).rotateX(Math.PI / 2).scale(1, 1.18, 1), g, { pos: [s * ENGINE.x, ENGINE.y + 6, ENGINE.propZ + 10], edges: false }));
    // its lines: leading and trailing edges, the tip, the ailerons and flaps
    const xs = WING_X.slice(0, -1).map((x) => (x === 36 ? 125 : x));
    addLine(w, xs.map((x) => [s * x, MEAN, wLE(x) - 1]), 0.5);
    addLine(w, xs.map((x) => [s * x, MEAN, wLE(x) + wCH(x) + 1]), 0.6);
    addLine(w, [[s * TIP, MEAN, wLE(TIP) - 1], [s * TIP, MEAN, wLE(TIP) + wCH(TIP) + 1]], 0.55);
    addLine(w, [880, 1080, 1210, 1400].map((x) => [s * x, MEAN + wTH(x) * 0.18, wLE(x) + wCH(x) * 0.73]), 0.3);
    addLine(w, [150, 360, 540, 720, 860].map((x) => [s * x, MEAN + wTH(x) * 0.2, wLE(x) + wCH(x) * 0.7]), 0.26);
    // the propeller: spinner, four solid blades (stopped), the disc with its ghost blades (turning)
    const prop = new THREE.Group();
    prop.position.set(s * ENGINE.x, ENGINE.y, ENGINE.propZ - 8);
    const spinMat = grey(0xb9c0c6);
    const bladeMat = grey(0x4c545b, { opacity: 0.999 });
    const spinner = addMesh(w, lathe([[0, -44], [9, -41], [19, -31], [26, -17], [29.5, -4], [30, 8], [0, 8]], 32).rotateX(Math.PI / 2), spinMat, { edgeOpacity: 0.5 });
    w.remove(spinner);
    prop.add(spinner);
    const blades = addMesh(w, bladeGeo, bladeMat, { edgeOpacity: 0.35 });
    w.remove(blades);
    prop.add(blades);
    const discMat = propDiscMat();
    const disc = new THREE.Mesh(new THREE.CircleGeometry(ENGINE.r, 72), discMat);
    disc.renderOrder = 8;
    prop.add(disc);
    w.add(prop);
    props.push({ prop, blades, bladeMat, discMat, phase: s < 0 ? 0 : 0.45 });
    // the float on its pylon and brace: its own part (it fades when the principle looks through the left flank)
    const fl = makePart(s < 0 ? "floatL" : "floatR");
    const flMat = emissive(grey(0xa8b0b7, { double: true }));
    addMesh(fl, floatGeo(s), flMat, { edgeOpacity: 0.55, threshold: 35 });
    const pyBot = FLOAT.y0 + FLOAT.h - 3;
    const pyTop = MEAN - wTH(FLOAT.x) * 0.3;
    addMesh(fl, upright([pyBot, pyBot + 2, pyTop - 2, pyTop], s * FLOAT.x, () => ({ le: FLOAT.z - 95, ch: 120, th: 16 })), flMat, { edgeOpacity: 0.5, threshold: 35 });
    addMesh(fl, strutGeo([s * (FLOAT.x - 24), FLOAT.y0 + FLOAT.h - 4, FLOAT.z + 10], [s * (FLOAT.x - 230), MEAN - 18, FLOAT.z + 10], 4), flMat, { edgeOpacity: 0.45 });
    w.add(fl);
    floats.push({ part: fl, mat: flMat });
    wingParts.push(w);
  }
  asShell(shellMeshes, 20);

  /* ── the floor (« le plancher ») over the tanks ── */
  const floor = makePart("floor");
  const floorMat = emissive(grey(0xa3abb2));
  const FZ = (FLOOR.z0 + FLOOR.z1) / 2;
  addMesh(floor, box(FLOOR.w, FLOOR.t, FLOOR.z1 - FLOOR.z0, 1.2), floorMat, { pos: [0, FLOOR.y, FZ], edgeOpacity: 0.6 });
  const trackMat = grey(0x50585f);
  for (const x of [-52, 52]) addMesh(floor, box(3, 1.4, FLOOR.z1 - FLOOR.z0 - 40, 0.4), trackMat, { pos: [x, FLOOR.y + FLOOR.t / 2 + 0.6, FZ], edges: false });

  /* ── the two tanks: thick glass, the water inside, the duct from the scoop, the plume, the overflow ── */
  const tankParts = [];
  const tanks = [];
  for (const s of [-1, 1]) {
    const t = makePart(s < 0 ? "tankL" : "tankR");
    const tg = glass(BRAND.ink, { base: 0.012, rim: 0.34, power: 2, edge: 0.62, spec: 0.3 });
    const geo = prism(tankLoop(s, 0), TZ0, TZ1);
    const shell = addMesh(t, geo, tg, { edges: false });
    asShell(shell, 12);
    const edges = edgesOf(geo, { color: BRAND.ink, width: 1.8, opacity: 0.55, threshold: 30 });
    shell.add(edges);
    t.userData.part.mats.add(edges.material);
    const water = makeWater(prism(tankLoop(s, 2.5), TZ0 + 2.5, TZ1 - 2.5));
    t.add(water.mesh);
    const ductMat = grey(0x8a939a);
    addMesh(t, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(duct(s).map((p) => V(...p)), false, "centripetal"), 40, 7.5, 14, false), ductMat, { edgeOpacity: 0.4, threshold: 50 });
    addMesh(t, new THREE.TorusGeometry(8, 1.6, 8, 20), ductMat, { pos: [s * SCOOP.x, SPOUT.y + 0.6, SPOUT.z + 1.5], rot: [0.5, 0, 0], edges: false });
    const plume = makeDrops(SH, 70, 11 + s, (r) => [s * SCOOP.x + lerp(-4, 4, r()), SPOUT.y + lerp(-2, 2, r()), SPOUT.z + lerp(-2, 2, r()), s * lerp(-14, 14, r()), lerp(-45, -10, r()), lerp(-95, -50, r())], { period: 0.42, g: 900, len: 7, width: 5, color: BRAND.veille, k: 1.3 });
    t.add(plume.mesh);
    const spill = makeDrops(SH, 150, 21 + s, (r) => {
      const e = r();
      const along = lerp(TZ0, TZ1, r());
      if (e < 0.6) return [s * (TANKS.x1 + 1), TANKS.y1 + 0.5, along, s * lerp(15, 45, r()), lerp(10, 40, r()), lerp(-10, 10, r())];
      if (e < 0.75) return [s * (TANKS.x0 - 1), TANKS.y1 + 0.5, along, -s * lerp(8, 20, r()), lerp(10, 30, r()), lerp(-10, 10, r())];
      const z = r() < 0.5 ? TZ0 - 1 : TZ1 + 1;
      return [s * lerp(TANKS.x0, TANKS.x1, r()), TANKS.y1 + 0.5, z, s * lerp(-10, 10, r()), lerp(10, 35, r()), Math.sign(z - (TZ0 + TZ1) / 2) * lerp(15, 40, r())];
    }, { period: 0.6, g: 981, len: 6, width: 4.5, color: BRAND.signal, k: 1.4 });
    spill.uniforms.uFloorY.value = 34;
    t.add(spill.mesh);
    tanks.push({ part: t, glass: tg, edges: edges.material, water, plume, spill, s });
    tankParts.push(t);
  }

  /* ── the two scoops: the housing in the hull, the probe that slides out of it, the mouth facing −z ── */
  const scoopParts = [];
  const scoops = [];
  for (const s of [-1, 1]) {
    const p = makePart(s < 0 ? "scoopL" : "scoopR");
    addMesh(p, box(18, 56, 38, 2), grey(0x8f989f), { pos: [s * SCOOP.x, 62, SCOOP.z], edgeOpacity: 0.5 });
    const probe = new THREE.Group();
    const probeMat = emissive(grey(0xcdd3d8));
    addMesh(p, box(SCOOP.mouth[0], 20, SCOOP.len + 6, 2.5), probeMat, { pos: [s * SCOOP.x, YB + 10, SCOOP.z], edgeOpacity: 0.7 });
    addMesh(p, box(SCOOP.w, 34, SCOOP.len - 4, 2), probeMat, { pos: [s * SCOOP.x, YB + 37, SCOOP.z + 2], edgeOpacity: 0.7 });
    addMesh(p, box(15, 12, 1.2, 0.3), grey(0x0d1013), { pos: [s * SCOOP.x, MOUTH.y, MOUTH.z - 0.4], edges: false });
    const lipMat = glow(BRAND.veille, 1);
    const lip = [[0, 7.2, 19.4, 2.4], [0, -7.2, 19.4, 2.4], [8.6, 0, 2.4, 16.8], [-8.6, 0, 2.4, 16.8]];
    for (const [dx, dy, w, h] of lip) addMesh(p, box(w, h, 2.4, 0.5), lipMat, { pos: [s * SCOOP.x + dx, MOUTH.y + dy, MOUTH.z - 1], edges: false });
    // the probe's meshes move together: re-parent all but the housing into the sliding group
    for (const m of p.children.slice(1)) probe.add(m);
    p.add(probe);
    const beacon = makeBeacon(SH);
    beacon.mesh.position.set(s * SCOOP.x, MOUTH.y, MOUTH.z - 12);
    probe.add(beacon.mesh);
    scoops.push({ part: p, probe, probeMat, lipMat, beacon });
    scoopParts.push(p);
  }
  // the water's way, from the sea ahead of the mouth up the probe, the housing and the duct into the tank
  const flows = [-1, 1].map((s) => {
    const f = makeFlow(SH, [[s * SCOOP.x, 1, -150], [s * SCOOP.x, 1, -40], [s * SCOOP.x, 1, MOUTH.z - 2], [s * SCOOP.x, 6, 38], [s * SCOOP.x, 22, 47], [s * SCOOP.x, 50, 47], [s * SCOOP.x, 74, 44], ...duct(s).slice(1)], 10.5);
    root.add(f.mesh);
    return f;
  });

  /* ── the four doors: outboard hinges, inner ribs, latches on the keel strip, dampers to a frame ── */
  const doors = makePart("doors");
  const doorMat = emissive(grey(0xb3bbc2));
  const ribMat = grey(0x8c959c);
  const knuckleMat = grey(0xd0d6da);
  const bodyMat = grey(0x69727a);
  const rodMat = grey(0xd6dbdf, { metal: 0.45, rough: 0.35 });
  const bodyGeo = cyl(3.6, DAMP.body, 0.5, 18).translate(0, DAMP.body / 2, 0);
  const rodGeo = cyl(1.8, DAMP.rod, 0.4, 14).translate(0, DAMP.rod / 2, 0);
  const doorList = DOORS.list.map(([dx, dz], i) => {
    const s = Math.sign(dx);
    const hinge = new THREE.Group();
    hinge.position.set(s * HINGE_X, HINGE_Y, dz);
    const plateM = addMesh(doors, box(DOOR_W, 5, DOORS.l - 2, 1.2), doorMat, { pos: [s * (DOOR_V[0] / 2 + N_IN[0] * 2.5), DOOR_V[1] / 2 + N_IN[1] * 2.5, 0], rot: [0, 0, s * SLOPE], edgeOpacity: 0.75 });
    hinge.add(plateM);
    for (const u of [0.32, 0.7]) {
      const rib = addMesh(doors, box(3, 4, DOORS.l - 16, 0.6), ribMat, { pos: [s * (DOOR_V[0] * u + N_IN[0] * 6.5), DOOR_V[1] * u + N_IN[1] * 6.5, 0], rot: [0, 0, s * SLOPE], edges: false });
      hinge.add(rib);
    }
    for (const kz of [-52, 0, 52]) {
      const kn = addMesh(doors, cyl(3.4, 14, 0.4, 16).rotateX(Math.PI / 2), knuckleMat, { pos: [0, -1, kz], edges: false });
      hinge.add(kn);
    }
    doors.add(hinge);
    const latchMat = emissive(grey(0xc9cfd4));
    const latch = addMesh(doors, box(9, 6, 18, 1), latchMat, { pos: [s * (INBD_X - 3), bottomY(INBD_X, -100) - 1, dz], edgeOpacity: 0.6 });
    const body = addMesh(doors, bodyGeo, bodyMat, { edgeOpacity: 0.3 });
    const rod = addMesh(doors, rodGeo, rodMat, { edges: false });
    const top = V(s * DAMP.x, DAMP.y, dz);
    addMesh(doors, box(10, 8, 10, 1), ribMat, { pos: [top.x - s * 3, top.y, dz], edges: false });
    return { s, hinge, latch, latchMat, body, rod, top, dz, i };
  });
  // the curtain: dense white under the doors, tearing into drops, falling to the ground and trailing aft
  const curtain = (() => {
    const rand = rng(56);
    const N = 2600;
    const geo = QUAD();
    const emit = new Float32Array(N * 3);
    const seed = new Float32Array(N * 4);
    const kind = new Float32Array(N);
    for (let i = 0; i < N; i++) {
      const [dx, dz] = DOORS.list[i % 4];
      const s = Math.sign(dx);
      const x = lerp(INBD_X + 2, HINGE_X - 4, rand() ** 0.8);
      emit.set([s * x, bottomY(x, -100) - 3, dz + (rand() - 0.5) * (DOORS.l - 10)], i * 3);
      seed.set([rand(), rand() * 2 - 1, rand() * 2 - 1, rand()], i * 4);
      kind[i] = rand() < 0.45 ? 0 : 1;
    }
    geo.setAttribute("aEmit", new THREE.InstancedBufferAttribute(emit, 3));
    geo.setAttribute("aSeed", new THREE.InstancedBufferAttribute(seed, 4));
    geo.setAttribute("aKind", new THREE.InstancedBufferAttribute(kind, 1));
    geo.instanceCount = N;
    const uniforms = {
      ...SH, uPeriod: { value: 2 }, uFloor: { value: 300 }, uTrail: { value: 240 }, uReach: { value: 0 }, uCut: { value: 0 }, uFlow: { value: 0 },
      uAmount: { value: 0 }, uMinPx: { value: 1.8 }, uColor: { value: INK.clone().multiplyScalar(1.6) },
    };
    const mesh = new THREE.Mesh(geo, new THREE.ShaderMaterial({
      uniforms, transparent: true, depthWrite: false, side: THREE.DoubleSide,
      vertexShader: /* glsl */ `
        uniform float uTime, uPeriod, uFloor, uTrail, uReach, uCut, uFlow, uMinPx, uScale; uniform vec2 uRes;
        attribute vec3 aEmit; attribute vec4 aSeed; attribute float aKind; varying vec2 vQ; varying float vA;
        void main() {
          float s = fract(aSeed.x + uTime / uPeriod);
          float side = aEmit.x < 0.0 ? -1.0 : 1.0;
          // pushed out by its weight, then falling; the air slows it: it trails aft (+z); the curtain widens
          float fall = 0.18 * s + 0.82 * s * s;
          float drag = s * s * (0.35 + 0.65 * s);
          vec3 c = aEmit;
          c.y -= uFloor * fall;
          // it spreads as it falls: ≈ ±10 m along the track and ±6 m across by the ground from 40 m (it scales with the fall)
          float spZ = 8.0 + 0.25 * uFloor * s;
          float spX = 4.0 + 0.15 * uFloor * s;
          c.z += uTrail * drag + aSeed.z * spZ;
          c.x += side * 50.0 * s + aSeed.y * spX;
          vec3 v = vec3(side * 50.0 + aSeed.y * 0.15 * uFloor, -uFloor * (0.18 + 1.64 * s), uTrail * (0.7 * s + 1.95 * s * s) + aSeed.z * 0.25 * uFloor);
          vec3 dir = normalize(v + vec3(0.0, -1e-3, 0.0));
          // the sheet: long thin ribbons that overlap into a dense column at the doors; the drops: short streaks
          float len = mix(mix(80.0, 200.0, aSeed.w) * (1.0 + 1.5 * s) + 0.05 * uFloor * s, mix(40.0, 120.0, aSeed.w) * (0.4 + 1.6 * s) + 0.03 * uFloor * s, aKind);
          float wide = mix(mix(8.0, 16.0, aSeed.w) * (1.0 + 0.8 * s) + 0.035 * uFloor * s, mix(3.0, 7.0, aSeed.w) + 0.006 * uFloor * s, aKind);
          vec4 a = projectionMatrix * modelViewMatrix * vec4(c - dir * len * 0.5, 1.0);
          vec4 b = projectionMatrix * modelViewMatrix * vec4(c + dir * len * 0.5, 1.0);
          float aS = 0.26 * (1.0 - smoothstep(0.15, 0.7, s));
          float aD = 0.42 * smoothstep(0.05, 0.25, s) * (1.0 - smoothstep(0.88, 1.0, s));
          vA = mix(aS, aD, aKind) * (1.0 - smoothstep(uReach - 0.05, uReach, s)) * smoothstep(uCut, uCut + 0.05, s)
             * step(fract(aSeed.w * 7.31 + aSeed.x * 3.7), uFlow);
          vQ = position.xy;
          if (a.w < 1.0 || b.w < 1.0 || vA < 0.002) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
          ${STREAK}
        }`,
      fragmentShader: /* glsl */ `
        uniform vec3 uColor; uniform float uAmount; varying vec2 vQ; varying float vA;
        void main() {
          if (uAmount < 0.003) discard;
          float a = pow(1.0 - vQ.y * vQ.y, 1.5) * (1.0 - smoothstep(0.3, 1.0, abs(vQ.x)));
          gl_FragColor = vec4(uColor, clamp(a * vA * uAmount, 0.0, 1.0));
        }`,
    }));
    mesh.frustumCulled = false;
    mesh.renderOrder = 7;
    mesh.visible = false;
    doors.add(mesh);
    return { mesh, uniforms };
  })();

  /* ── the bench's streamlines: the sea rushing aft under the hull; those at the mouth go in ── */
  const stream = (() => {
    // [x, y, kind]: 1 into the mouth, 0.8 in the cut's plane, 0.3 elsewhere under the hull (dim: depth for the 3/4 views)
    const half = [[SCOOP.x, -1, 1], [SCOOP.x, 5, 1], [SCOOP.x, -16, 0.8], [SCOOP.x, -32, 0.8], [SCOOP.x, -50, 0.8], [SCOOP.x, -70, 0.8], [90, -8, 0.3], [90, -26, 0.3], [14, -40, 0.3]];
    const rand = rng(77);
    const HEADS = 5;
    const phases = half.map(() => rand());
    const lanes = [-1, 1].flatMap((s) => half.map(([x, y, kind], i) => [s * x, y, kind, phases[i]]));
    const N = lanes.length * HEADS;
    const geo = QUAD();
    const lane = new Float32Array(N * 4);
    const look = new Float32Array(N * 2);
    lanes.forEach(([x, y, kind, ph], i) => {
      for (let h = 0; h < HEADS; h++) {
        lane.set([x, y, kind, (ph + h / HEADS) % 1], (i * HEADS + h) * 4);
        look.set([130 + 30 * Math.sin(i % half.length + h * 2.1), 1 + 0.06 * Math.sin((i % half.length) * 1.7 + h)], (i * HEADS + h) * 2);
      }
    });
    geo.setAttribute("aLane", new THREE.InstancedBufferAttribute(lane, 4));
    geo.setAttribute("aLook", new THREE.InstancedBufferAttribute(look, 2));
    geo.instanceCount = N;
    const uniforms = {
      ...SH, uAmount: { value: 0 }, uMinPx: { value: 2 }, uSpeed: { value: 900 }, uZ0: { value: -560 }, uZ1: { value: 640 }, uMouth: { value: MOUTH.z },
      uInk: { value: INK.clone().multiplyScalar(0.8) }, uVeille: { value: VEILLE.clone().multiplyScalar(1.3) },
    };
    const mesh = new THREE.Mesh(geo, new THREE.ShaderMaterial({
      uniforms, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
      vertexShader: /* glsl */ `
        uniform float uTime, uMinPx, uScale, uSpeed, uZ0, uZ1, uMouth; uniform vec2 uRes;
        attribute vec4 aLane; attribute vec2 aLook; varying vec2 vQ; varying float vA; varying float vCap;
        bool cap() { return aLane.z > 0.9; }
        float laneY(float z) {
          // the lanes just under the mouth dip round the probe
          return aLane.y - (cap() ? 0.0 : 7.0) * exp(-pow((z - 46.0) / 55.0, 2.0)) * exp(-pow((aLane.y + 16.0) / 9.0, 2.0));
        }
        void main() {
          float end = cap() ? uMouth : uZ1;
          float range = end - uZ0;
          float zh = uZ0 + fract(aLane.w + uTime * uSpeed * aLook.y / range) * range;
          float zt = max(uZ0, zh - aLook.x);
          vec4 a = projectionMatrix * modelViewMatrix * vec4(aLane.x, laneY(zt), zt, 1.0);
          vec4 b = projectionMatrix * modelViewMatrix * vec4(aLane.x, laneY(zh), zh, 1.0);
          vQ = position.xy;
          vCap = cap() ? smoothstep(end - 200.0, end - 30.0, position.x < 0.0 ? zt : zh) : 0.0;
          vA = (cap() ? 1.0 : aLane.z) * smoothstep(uZ0, uZ0 + 120.0, zh) * (1.0 - smoothstep(end - (cap() ? 14.0 : 140.0), end, zh));
          if (a.w < 1.0 || b.w < 1.0) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
          float wide = 3.6;
          ${STREAK}
        }`,
      fragmentShader: /* glsl */ `
        uniform vec3 uInk, uVeille; uniform float uAmount; varying vec2 vQ; varying float vA; varying float vCap;
        void main() {
          if (uAmount < 0.003) discard;
          float along = pow(clamp((vQ.x + 1.0) * 0.5, 0.0, 1.0), 1.5) * (1.0 - smoothstep(0.82, 1.0, vQ.x));
          float a = (1.0 - vQ.y * vQ.y) * (0.12 + 0.88 * along);
          gl_FragColor = vec4(mix(uInk, uVeille, vCap) * a * vA * uAmount, 1.0);
        }`,
    }));
    mesh.frustumCulled = false;
    mesh.renderOrder = 6;
    mesh.visible = false;
    root.add(mesh);
    // the sea's level along the hull when it skims (the keel ≈ 35 cm in the water): a faint line on the left flank
    const sea = fatLine([[-HULL.beam / 2 - 25, 35, -1000], [-HULL.beam / 2 - 25, 35, 900]], { color: BRAND.ink, width: 2, opacity: 0.4 });
    sea.visible = false;
    root.add(sea);
    return { mesh, uniforms, sea };
  })();

  root.add(hull, fuselage, ...wingParts, floor, ...tankParts, ...scoopParts, doors);

  const parts = { hull, fuselage, wingL: wingParts[0], wingR: wingParts[1], floor, tankL: tankParts[0], tankR: tankParts[1], scoopL: scoopParts[0], scoopR: scoopParts[1], doors };
  const DMID = (DOOR_Z[0][0] + DOOR_Z[1][1]) / 2;
  const A = {
    nose: anchor(fuselage, 0, 175, NOSE + 25),
    cockpit: anchor(fuselage, 0, 262, -830),
    hull: anchor(hull, -HULL.beam / 2 - 3, 90, -300),
    step: anchor(hull, -80, 40, STEP.z),
    wingL: anchor(wingParts[0], -700, MEAN + WING.thick / 2, WING.le + WING.chord / 2),
    wingR: anchor(wingParts[1], 700, MEAN + WING.thick / 2, WING.le + WING.chord / 2),
    engineL: anchor(wingParts[0], -ENGINE.x, ENGINE.y, ENGINE.propZ - 30),
    engineR: anchor(wingParts[1], ENGINE.x, ENGINE.y, ENGINE.propZ - 30),
    floatL: anchor(floats[0].part, -FLOAT.x, FLOAT.y0 + FLOAT.h / 2, FLOAT.z),
    floatR: anchor(floats[1].part, FLOAT.x, FLOAT.y0 + FLOAT.h / 2, FLOAT.z),
    floor: anchor(floor, -FLOOR.w / 2, FLOOR.y, -100),
    tanks: anchor(tankParts[0], -TANKS.x1, (TANKS.y0 + TANKS.y1) / 2, (TZ0 + TZ1) / 2),
    scoopL: anchor(scoops[0].probe, -SCOOP.x, MOUTH.y, MOUTH.z),
    scoopR: anchor(scoops[1].probe, SCOOP.x, MOUTH.y, MOUTH.z),
    scoops: anchor(hull, 0, 4, SCOOP.z),
    doors: anchor(doors, 0, 2, DMID),
    curtain: anchor(doors, 0, -200, DMID),
    tail: anchor(fuselage, 0, TAIL.fin.top, TAIL.fin.z0 + TAIL.fin.chord),
    centre: anchor(hull, 0, 150, -60),
  };

  // scratch (update allocates nothing)
  const UP = V(0, 1, 0);
  const tmpE = V();
  const tmpD = V();
  const tmpC = new THREE.Color();
  const tmpC2 = new THREE.Color();

  return {
    root, A, parts,
    update(P, time, px = 3000) {
      SH.uTime.value = time;
      SH.uScale.value = px;
      const k = clamp01(P.explode);
      const sec = clamp01(P.section);
      const shell = clamp01(P.shell);

      /* the exploded view: each part in its own window */
      const eF = win(k, 0, 0.55);
      const eW = win(k, 0.08, 0.6);
      const eL = win(k, 0.22, 0.55);
      const eT = win(k, 0.32, 0.55);
      const eD = win(k, 0.3, 0.55);
      const eS = win(k, 0.4, 0.6);
      fuselage.position.set(EXPLODE.fuselage[0] * eF, EXPLODE.fuselage[1] * eF, EXPLODE.fuselage[2] * eF);
      wingParts[0].position.set(EXPLODE.wing[0] * eW - EXPLODE.wingApart * eW, EXPLODE.wing[1] * eW, EXPLODE.wing[2] * eW);
      wingParts[1].position.set(EXPLODE.wing[0] * eW + EXPLODE.wingApart * eW, EXPLODE.wing[1] * eW, EXPLODE.wing[2] * eW);
      floor.position.set(EXPLODE.floor[0] * eL, EXPLODE.floor[1] * eL, EXPLODE.floor[2] * eL);
      tankParts[0].position.set(EXPLODE.tanks[0] * eT - EXPLODE.tanksApart * eT, EXPLODE.tanks[1] * eT, EXPLODE.tanks[2] * eT);
      tankParts[1].position.set(EXPLODE.tanks[0] * eT + EXPLODE.tanksApart * eT, EXPLODE.tanks[1] * eT, EXPLODE.tanks[2] * eT);
      doors.position.set(EXPLODE.doors[0] * eD, EXPLODE.doors[1] * eD, EXPLODE.doors[2] * eD);
      for (const sc of scoops) sc.part.position.set(EXPLODE.scoops[0] * eS, EXPLODE.scoops[1] * eS, EXPLODE.scoops[2] * eS);
      const together = 1 - sstep(0, 0.12, k); // what only makes sense assembled (the water's way)

      /* the glass and its lines */
      const glassK = shell * (1 - 0.9 * sec); // the principle: the airframe's glass steps back, the cut reads alone
      fusGlass.uniforms.uAmount.value = glassK;
      const lw = clamp01(P.litWings);
      for (const g of wingGlass) {
        g.uniforms.uAmount.value = g === wingGlass[0] ? shell * (1 - sec) : glassK;
        g.uniforms.uColor.value.copy(INK).lerp(VEILLE, lw * 0.75);
      }
      for (const m of lines) m.opacity = m.userData.base * glassK;

      /* the parts the voice names glow faintly veille */
      for (const m of hullMats) m.emissiveIntensity = 0.16 * P.litHull;
      for (const m of stepMats) m.emissiveIntensity = 0.13 * Math.max(P.litStep, P.litHull * 0.5);
      floorMat.emissiveIntensity = 0.14 * P.litFloor;
      doorMat.emissiveIntensity = 0.12 * P.litDoors;
      for (const f of floats) f.mat.emissiveIntensity = 0.14 * P.litFloats;
      setPartOpacity(floor, 1 - 0.85 * clamp01(Math.max(P.litTanks, P.brim))); // the tanks are under it: it steps aside when they are named, or brim

      /* the principle: the window in the left flank slides away; the left float makes way */
      setPartOpacity(hullWin, 1 - sstep(0.15, 0.85, sec));
      hullWin.position.set(-70 * sstep(0, 1, sec), -10 * sec, 0);
      for (const f of floats) setPartOpacity(f.part, 1 - sstep(0, 0.6, sec)); // the left one stands in the way, the right one over the cut
      wingParts[0].visible = sec < 0.97; // the left wing stands between the eye and the cut

      /* the propellers: solid blades while stopped, the disc and its ghost blades turning slowly once running */
      const pr = clamp01(P.prop);
      for (const p of props) {
        p.prop.rotation.z = (time * 0.42 + p.phase) * Math.PI * 2;
        p.discMat.uniforms.uAmount.value = sstep(0.05, 0.55, pr);
        const b = 1 - sstep(0.1, 0.5, pr);
        p.bladeMat.opacity = b;
        p.blades.visible = b > 0.01;
        p.blades.rotation.z = -p.prop.rotation.z + p.phase; // they stand still
      }

      /* the scoops: the probe slides out; its lip and the beacon in front of its mouth */
      const out = clamp01(P.scoops);
      const ls = clamp01(P.litScoops);
      const drink = clamp01(P.intake) * sstep(0.85, 1, out);
      const brimK = sstep(0.25, 0.75, P.brim);
      for (const sc of scoops) {
        sc.probe.position.y = TRAVEL * (1 - out);
        sc.probeMat.emissiveIntensity = 0.1 * ls;
        setGlow(sc.lipMat, 0.5 + 1.6 * Math.max(ls, 0.6 * drink, 0.45 * out));
        sc.beacon.uniforms.uAmount.value = sstep(0.55, 0.95, out) * (0.55 + 0.45 * Math.max(ls, drink));
      }
      tmpC.copy(VEILLE).lerp(SIGNAL, brimK);
      for (const f of flows) {
        f.uniforms.uAmount.value = drink * together;
        f.uniforms.uColor.value.copy(tmpC);
        f.mesh.visible = drink * together > 0.003;
      }

      /* the tanks: their glass, the water's level and chop, the plume, the overflow */
      const lt = clamp01(P.litTanks);
      const w = clamp01(P.water);
      const level = TANKS.y0 + 1 + w * (TANKS.y1 - TANKS.y0 - 3.5) + 1.5 * P.brim;
      const rel = clamp01(P.release);
      tmpC2.copy(INK).lerp(VEILLE, lt * 0.8);
      for (const t of tanks) {
        t.glass.uniforms.uColor.value.copy(tmpC2);
        t.glass.uniforms.uAmount.value = t.s < 0 ? 1 - 0.65 * sec : 1;
        t.edges.color.copy(tmpC2);
        const wu = t.water.uniforms;
        wu.uTime.value = time;
        wu.uLevel.value = level;
        wu.uAmp.value = 0.7 + 0.9 * drink + 2.2 * P.brim + 1.6 * rel * (1 - rel);
        wu.uColor.value.copy(tmpC);
        t.water.mesh.visible = w > 0.004;
        t.plume.uniforms.uAmount.value = drink * together;
        t.plume.uniforms.uFloorY.value = Math.max(level, tankFloor(SCOOP.x));
        t.plume.uniforms.uColor.value.copy(tmpC).multiplyScalar(1.3);
        t.plume.mesh.visible = drink * together > 0.003 && level < SPOUT.y - 2;
        t.spill.uniforms.uAmount.value = clamp01(P.brim) * together;
        t.spill.mesh.visible = P.brim > 0.003 && together > 0.003;
      }

      /* the doors: the latches tick and let go, the doors swing on their outboard hinges, the dampers stretch */
      const th = DOORS.open * DEG * clamp01(P.doors);
      const c = Math.cos(th);
      const sn = Math.sin(th);
      const ex = DAMP_ON[0] * c - DAMP_ON[1] * sn;
      const ey = DAMP_ON[0] * sn + DAMP_ON[1] * c;
      for (const d of doorList) {
        d.hinge.rotation.z = d.s * th;
        const u = clamp01((P.unlatch - d.i * 0.15) / 0.4);
        d.latch.position.x = d.s * (INBD_X - 3 - 7 * sstep(0, 1, u));
        d.latchMat.emissiveIntensity = 1.6 * Math.sin(Math.PI * u) + 0.4 * P.litDoors;
        tmpE.set(d.s * (HINGE_X + ex), HINGE_Y + ey, d.dz);
        tmpD.copy(tmpE).sub(d.top).normalize();
        d.body.position.copy(d.top);
        d.body.quaternion.setFromUnitVectors(UP, tmpD);
        d.rod.position.copy(tmpE);
        tmpD.negate();
        d.rod.quaternion.setFromUnitVectors(UP, tmpD);
      }

      /* the curtain: from the doors to the ground, `floor` cm under the keel */
      const fl = Math.max(60, P.floor + 15);
      const reach = clamp01(rel / 0.55);
      const cu = curtain.uniforms;
      cu.uFloor.value = fl;
      cu.uTrail.value = 0.8 * fl;
      cu.uPeriod.value = Math.min(2.6, Math.max(0.7, 0.55 * Math.sqrt(fl / 100)));
      cu.uReach.value = reach;
      cu.uCut.value = sstep(0.86, 1, rel);
      cu.uFlow.value = sstep(0.08, 0.55, P.doors);
      cu.uAmount.value = sstep(0, 0.04, rel);
      curtain.mesh.visible = rel > 0.001 && P.doors > 0.05;
      A.curtain.position.set(0, -0.45 * fl * reach, DMID + 0.25 * 0.8 * fl * reach * reach);

      /* the bench's streamlines */
      const st = clamp01(P.stream);
      stream.uniforms.uAmount.value = st;
      stream.mesh.visible = st > 0.01;
      stream.sea.visible = st > 0.01;
      stream.sea.material.opacity = 0.4 * st;
    },
  };
}
