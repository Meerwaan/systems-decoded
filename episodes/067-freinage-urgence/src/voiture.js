// DOSSIER 067 — Freinage d'urgence : THE CARS. Brief: docs/067-decors.md › voiture.js; journal docs/journal/067-voiture.md.
// YOUR car is the hero of the whole film: a modern five-door compact, solid, painted a matte warm white under a light
// varnish, that dives on its nose and stops by itself on the wet road. The parked cars are the same body in dark greys,
// without a cabin, that turn to glass when we must see the pedestrian behind them.
//
//   buildVoiture({ role = "hero" | "parked", scale = 1 }) → { root, body, A, update(S, time, px) }
//     root    in the STREET's frame. hero: update() sets root.position.z = carZ(S.drive). parked: world.js places it.
//             The wheels, the calipers, the spray and the contact shadow live here: they stay on the road.
//     body    the CAR's frame (plan.js: origin at the car's centre on the ground, nose −z, +x its right). It pivots about
//             the front axle line for the dive (and sinks a little with it). world.js parents systeme.js's root to it.
//     A       anchors: nose grille bonnet screenTop cabin roof head foot pedal dash warn hubFL hubFR caliperFL stopL
//     update  sixteen times a frame, nothing allocated. hero reads ONLY:
//               drive dive lamps clamp spray xray driver pedalMark warn screen toggle headlamps explode
//             parked reads ONLY: parked parkedXray fleet
//
// THE SKIN is 011's lofted sections (curve + half, its idiom, not its file), redrawn for a painted compact: an upright
// nose with the bonnet's edge at 80 cm, the windscreen from SCREEN.bottom to SCREEN.top, a 146 cm roof, a steep
// hatch; and CLOSED underneath (floor rows, wheel wells). One loft, cut into three pieces (body, bonnet, front cover —
// the explode) and five materials (paint, glass, sill trim, underside, intake). The paint and the glass mirror a
// street of their own (an equirectangular sky computed once: dark zenith, warm horizon toward SUN, façades on both
// sides, the wet asphalt): with the studio's environment the varnish mirrors a black room.
import * as THREE from "three";
import { LineSegments2 } from "three/addons/lines/LineSegments2.js";
import { LineSegmentsGeometry } from "three/addons/lines/LineSegmentsGeometry.js";
import { solid, glow, glass, asShell, lineMat, box, lathe, plate, anchor, setGlow, edgesOf } from "@kit/build3d.js";
import { makeDriver } from "./personnages.js";
import { makeContact } from "@kit/atmo.js";
import { rng } from "@kit/rng.js";
import { CAR, HUBS, DIVE, DRIVER, PEDALS, DASH, EYE, EXPLODE, SUN, carZ } from "./plan.js";

const DEG = Math.PI / 180;
const INK = 0xe9e4d8, VEILLE = 0x5cffb0, SIGNAL = 0xff5b2e;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const clamp01 = (x) => Math.min(1, Math.max(0, x));
const mix = (a, b, u) => a + (b - a) * u;
const smooth = (a, b, x) => {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const SINK = 3.5; // how far the body sinks at dive = 1 (cm), on top of the pitch about the front axle

/* ═══════════════════════════════ THE SKIN ═══════════════════════════════ */

/** A smooth function through [z, value] points (a monotone cubic: it never overshoots between two of them). 011's. */
function curve(pts) {
  const n = pts.length;
  const xs = pts.map((p) => p[0]);
  const ys = pts.map((p) => p[1]);
  const d = [];
  for (let i = 0; i < n - 1; i++) d.push((ys[i + 1] - ys[i]) / (xs[i + 1] - xs[i]));
  const m = ys.map((_, i) => {
    if (i === 0) return d[0];
    if (i === n - 1) return d[n - 2];
    if (d[i - 1] * d[i] <= 0) return 0;
    const w1 = 2 * (xs[i + 1] - xs[i]) + (xs[i] - xs[i - 1]);
    const w2 = xs[i + 1] - xs[i] + 2 * (xs[i] - xs[i - 1]);
    return (w1 + w2) / (w1 / d[i - 1] + w2 / d[i]);
  });
  return (x) => {
    if (x <= xs[0]) return ys[0];
    if (x >= xs[n - 1]) return ys[n - 1];
    let i = 0;
    while (x > xs[i + 1]) i++;
    const h = xs[i + 1] - xs[i];
    const t = (x - xs[i]) / h;
    const t2 = t * t;
    const t3 = t2 * t;
    return (2 * t3 - 3 * t2 + 1) * ys[i] + (t3 - 2 * t2 + t) * h * m[i] + (-2 * t3 + 3 * t2) * ys[i + 1] + (t3 - t2) * h * m[i + 1];
  };
}

// The centre line (nose → bonnet → windscreen → roof → hatch → tail), the shoulder, the lower edge, the half-width.
// Both ends close on a line (the loft converges there): the nose at y 40, the tail at y 60.
const TOP = curve([[-235, 40], [-234.6, 47], [-234, 52], [-233, 57], [-231, 62.5], [-228, 67], [-224, 71], [-218, 74.5], [-205, 78.5], [-180, 83.5], [-150, 88], [-125, 92.5], [-112, 96.5], [-100, 104], [-80, 116], [-60, 128.5], [-40, 139.5], [-20, 144.2], [10, 146], [60, 145], [110, 142.5], [150, 138.5], [180, 133.5], [200, 129], [208, 124.5], [217, 115.5], [224, 107], [228.5, 101], [231.5, 95], [233.8, 82], [234.7, 70], [235, 60]]);
const SH = curve([[-235, 40], [-234.6, 46], [-234, 51], [-233, 55.5], [-231, 60.5], [-228, 64.5], [-224, 68.5], [-218, 72], [-205, 76], [-180, 80.5], [-150, 84.5], [-125, 88.5], [-105, 92], [-80, 94.2], [-40, 95.4], [0, 96], [60, 97.5], [120, 99.5], [170, 101.5], [200, 102.5], [215, 103], [224, 102.4], [229, 100], [232.5, 93], [234.3, 80], [234.8, 70], [235, 60]]);
const BOT = curve([[-235, 40], [-234.6, 34], [-234, 30], [-233, 27], [-231, 24], [-228, 22], [-222, 20.5], [-205, 19.5], [-150, 18.5], [150, 18.5], [205, 20], [220, 23], [227, 28], [231, 34], [233.5, 42], [234.6, 52], [235, 60]]);
const WID = curve([[-235, 58], [-234.6, 66], [-234, 71], [-233, 75.5], [-231, 80], [-228, 83.5], [-222, 86.5], [-210, 88.5], [-180, 90.5], [-140, 91.8], [-60, 92], [60, 92], [150, 91.6], [200, 90], [218, 88], [227, 85], [231.5, 80], [233.8, 73], [234.7, 66], [235, 60]]);

// one half section, from the floor's centre line: the floor and the wheel well · the flank · the side glass · the
// rail (A-pillar, cant rail, C-pillar) · the roof, to the centre line
const NB = 6, NF = 9, NG = 6, NR = 5, NT = 7;
const ROWS = NB + NF + NG + NR + NT;
const R_SILL = NB; //            the lowest row of the flank
const R_SH = NB + NF - 1; //     the shoulder (the belt line)
const R_P1 = R_SH + NG; //       the top of the side glass
const R_P2 = R_P1 + NR; //       the edge of the roof
const R_TOP = ROWS - 1; //       the centre line
const ARCH = 39.5; //            a wheel arch's radius
const Z_COVER = -222; //         the front cover (bumper, grille, lamps) is everything ahead of this
const Z_SCUTTLE = -106; //       the bonnet's back edge
const R_BONNET = R_P1 + 2; //    the bonnet's shut line, on the rail rows

function archOver(z) {
  let y = -1;
  for (const zc of [CAR.front, CAR.rear]) {
    const d = Math.abs(z - zc);
    if (d <= ARCH) y = Math.max(y, CAR.wheel + Math.sqrt(ARCH * ARCH - d * d));
  }
  return y;
}
const flankF = (a) => (a < 0.5 ? 1 - 0.07 * (1 - a / 0.5) ** 2 : 1 - 0.02 * ((a - 0.5) / 0.5) ** 2);

/** The half section at `z`: ROWS points [x, y] into `out`. */
function half(z, out) {
  const w = WID(z);
  const hb = SH(z);
  const top = Math.max(TOP(z), hb);
  const bot = Math.min(BOT(z), hb);
  const low = Math.min(hb, Math.max(bot, archOver(z)));
  const aOf = (y) => clamp01((y - bot) / Math.max(1, hb - bot));
  const x0 = w * flankF(aOf(low));
  const xi = Math.min(64, x0 - 3); // the wheel well's inner wall: 5 cm inside the tyre
  let o = 0;
  const put = (x, y) => {
    out[o++] = Math.max(0, x);
    out[o++] = y;
  };
  put(0, bot);
  put(xi * 0.5, bot);
  put(xi, bot);
  put(xi, mix(bot, low, 0.5));
  put(xi, low);
  put(mix(xi, x0, 0.5), low);
  for (let i = 0; i < NF; i++) {
    const y = mix(low, hb, i / (NF - 1));
    put(w * flankF(aOf(y)), y);
  }
  const rise = top - hb;
  const g = smooth(6, 34, rise); // 0: a bonnet, a deck · 1: the cabin
  const xs = w * 0.98;
  const xr = xs - (0.26 * rise + 4); // the tumblehome
  const p1x = mix(xs, xr + 1, g);
  const p1y = mix(hb, top - 9, g);
  const p2x = Math.max(0, xr - mix(7, 10, g));
  const p2y = top - mix(0.42 * rise, 2.4, g);
  const kx = p1x - mix(2.5, 1.5, g);
  const ky = p2y - mix(0.7, 0.9, g) * Math.min(1, rise / 2);
  for (let i = 1; i <= NG; i++) {
    const u = i / NG;
    put(mix(xs, p1x, u) + 1.4 * g * Math.sin(Math.PI * u), mix(hb, p1y, u));
  }
  for (let i = 1; i <= NR; i++) {
    const u = i / NR;
    const v = 1 - u;
    put(v * v * p1x + 2 * u * v * kx + u * u * p2x, v * v * p1y + 2 * u * v * ky + u * u * p2y);
  }
  for (let i = 1; i <= NT; i++) {
    const u = i / NT;
    put(p2x * (1 - u), p2y + (top - p2y) * (1 - (1 - u) * (1 - u)));
  }
}

const SIDE_PANES = [[-90, 39], [49, 122], [131, 182]]; // front door, rear door, rear quarter (the B and C pillars between)
const KEY_Z = [Z_COVER, Z_SCUTTLE, -96, -90, -41, 39, 44, 49, 122, 131, 134, 182, 199, 203, 225];

/** Where the sections are cut: fine at both ends and round each arch, every 5 cm elsewhere, and on every edge. */
function stations() {
  const zs = [];
  for (const d of [0, 0.35, 0.9, 1.7, 2.8, 4.2, 6]) zs.push(CAR.nose + d, CAR.tail - d);
  for (let d = 7.5; d < 22; d += 1.5) zs.push(CAR.nose + d, CAR.tail - d);
  for (let z = CAR.nose + 22; z < CAR.tail - 22; z += 5) zs.push(z);
  for (const zc of [CAR.front, CAR.rear]) {
    for (let i = 0; i <= 28; i++) zs.push(zc + ARCH * Math.cos((Math.PI * i) / 28));
    zs.push(zc - ARCH - 0.8, zc + ARCH + 0.8);
  }
  zs.push(...KEY_Z);
  zs.sort((a, b) => a - b);
  const out = [];
  for (const z of zs) if (!out.length || z - out.at(-1) > 0.05) out.push(z);
  return out;
}

const CLS = { paint: 0, glass: 1, trim: 2, under: 3 };
const inPane = (z) => SIDE_PANES.some(([a, b]) => z > a && z < b);

/** Built once, shared by every car: the three pieces of the skin, their seams, and a probe to stand things on it. */
let SKIN = null;
function skin() {
  if (SKIN) return SKIN;
  const ZS = stations();
  const COLS = ROWS * 2 - 1;
  const SEC = new Float32Array(ROWS * 2);
  let secZ = NaN;
  const sect = (z) => {
    if (z !== secZ) half(z, SEC);
    secZ = z;
    return SEC;
  };
  /** A point of the skin at `z`, row `r` (fractions welcome), side −1 / +1. */
  const pt = (z, r, side) => {
    const s = sect(z);
    const i = Math.min(ROWS - 2, Math.floor(r));
    const u = r - i;
    return [side * mix(s[i * 2], s[i * 2 + 2], u), mix(s[i * 2 + 1], s[i * 2 + 3], u), z];
  };
  const pos = new Float32Array(ZS.length * COLS * 3);
  ZS.forEach((z, s) => {
    const sec = sect(z);
    for (let j = 0; j < COLS; j++) {
      const r = ROWS - 1 - Math.abs(j - (ROWS - 1)); // from the floor's centre, up your flank, over the roof, down the other
      pos.set([(j < ROWS - 1 ? -1 : 1) * sec[r * 2], sec[r * 2 + 1], z], (s * COLS + j) * 3);
    }
  });
  // every quad, sorted into a piece and a material
  const buckets = { body: [[], [], [], []], bonnet: [[], [], [], []], cover: [[], [], [], []] };
  const all = [];
  for (let s = 0; s < ZS.length - 1; s++) {
    const zc = (ZS[s] + ZS[s + 1]) / 2;
    const rise = TOP(zc) - SH(zc);
    for (let j = 0; j < COLS - 1; j++) {
      const r = Math.min(ROWS - 1 - Math.abs(j - (ROWS - 1)), ROWS - 1 - Math.abs(j + 1 - (ROWS - 1))); // the quad's lower row
      const k = s * COLS + j;
      const tri = [k, k + COLS, k + 1, k + 1, k + COLS, k + COLS + 1];
      const piece = zc < Z_COVER ? "cover" : zc < Z_SCUTTLE && r >= R_BONNET ? "bonnet" : "body";
      let cls = CLS.paint;
      if (r < NB) cls = zc < -226 || zc > 228 ? CLS.paint : CLS.under; // the nose's and the tail's lower faces are bumper
      else if (r === R_SILL && Math.abs(zc) < 205 && archOver(zc) < 0) cls = CLS.trim;
      else if (r >= R_SH && r < R_P1 && rise > 14 && inPane(zc)) cls = CLS.glass;
      else if (r >= R_P2 - 1 && ((zc > -104 && zc < -41) || (zc > 203 && zc < 225))) cls = CLS.glass;
      buckets[piece][cls].push(...tri);
      all.push(...tri);
    }
  }
  const position = new THREE.BufferAttribute(pos, 3);
  const probeGeo = new THREE.BufferGeometry();
  probeGeo.setAttribute("position", position);
  probeGeo.setIndex(all);
  probeGeo.computeVertexNormals();
  // the loft must face out: on the roof's centre line the normal points up
  const jTop = ROWS - 1;
  const sMid = ZS.findIndex((z) => z > 0);
  if (probeGeo.attributes.normal.getY(sMid * COLS + jTop) < 0) {
    for (const list of [all, ...Object.values(buckets).flat()]) for (let i = 0; i < list.length; i += 3) [list[i + 1], list[i + 2]] = [list[i + 2], list[i + 1]];
    probeGeo.setIndex(all);
    probeGeo.computeVertexNormals();
  }
  const normal = probeGeo.attributes.normal;
  const pieces = {};
  for (const [name, lists] of Object.entries(buckets)) {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", position);
    geo.setAttribute("normal", normal);
    const index = [];
    lists.forEach((list, m) => {
      if (list.length) geo.addGroup(index.length, list.length, m);
      index.push(...list);
    });
    geo.setIndex(index);
    geo.computeBoundingSphere();
    pieces[name] = geo;
  }

  /* ── the seams: dark hairlines where the panels meet ── */
  const L = { body: [], bonnet: [], cover: [] };
  const run = (l, pts) => {
    for (let i = 0; i < pts.length - 1; i++) l.push(...pts[i], ...pts[i + 1]);
  };
  const between = (z0, z1) => [z0, ...ZS.filter((z) => z > z0 + 0.2 && z < z1 - 0.2), z1];
  const along = (l, r, z0, z1, side) => run(l, between(z0, z1).map((z) => pt(z, r, side)));
  const across = (l, z, r0, r1, side) => {
    const pts = [];
    for (let r = r0; r < r1 - 1e-6; r += 0.5) pts.push(pt(z, r, side));
    pts.push(pt(z, r1, side));
    run(l, pts);
  };
  for (const s of [-1, 1]) {
    along(L.bonnet, R_BONNET, Z_COVER, Z_SCUTTLE, s); // the bonnet's shut lines
    across(L.bonnet, Z_COVER + 0.3, R_BONNET, R_TOP, s);
    across(L.bonnet, Z_SCUTTLE - 0.3, R_BONNET, R_TOP, s);
    across(L.cover, Z_COVER + 0.3, R_SILL, R_BONNET, s); // the bumper against the wing
    across(L.body, -96, R_SILL + 0.6, R_SH, s); // the front door
    across(L.body, 44, R_SILL + 0.6, R_SH, s); // …the rear door
    across(L.body, 134, R_SILL, R_SH, s); // …which the arch cuts
    along(L.body, R_SILL + 0.6, -96, CAR.rear - ARCH - 1, s);
    across(L.body, 199, R_P1 + 1, R_TOP, s); // the hatch
    along(L.body, R_SH - 1, 199, 231, s);
  }
  // a probe to stand things on the skin (lamps, mirrors, handles, the grille)
  const probe = new THREE.Mesh(probeGeo, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }));
  probe.updateMatrixWorld(true);
  const ray = new THREE.Raycaster();
  /** Where a ray from `o` along `d` meets the skin: the point and the outward normal (facing the ray). */
  const hit = (o, d) => {
    ray.set(V(...o), V(...d).normalize());
    const h = ray.intersectObject(probe, false)[0];
    if (!h) return { p: V(...o), n: V(...d).negate() };
    const n = h.face.normal.clone();
    if (n.dot(ray.ray.direction) > 0) n.negate();
    return { p: h.point.clone(), n };
  };
  SKIN = { pieces, lines: L, pt, sect, hit };
  return SKIN;
}

/** A patch laid ON the skin (a lamp, a grille): a grid of rays, each meeting the skin, lifted `lift` cm. */
function decal(nu, nv, ray, lift = 0.5) {
  const S0 = skin();
  const pos = new Float32Array((nu + 1) * (nv + 1) * 3);
  const uv = new Float32Array((nu + 1) * (nv + 1) * 2);
  const idx = [];
  let n0 = null;
  // passe qualité 07/12: a ray that grazes the skin (the headlamp's top outer corner, over the wing's crown) met the
  // bonnet far behind — a dark fin stood between bonnet and wing. A ray that lands more than 6 cm further along than
  // the same column one row down is folded onto that row.
  const reach = new Float32Array(nu + 1);
  for (let j = 0; j <= nv; j++)
    for (let i = 0; i <= nu; i++) {
      const { o, d } = ray(i / nu, j / nv);
      const h = S0.hit(o, d);
      const t = h.p.distanceTo(V(...o));
      const k0 = (j * (nu + 1) + i) * 3;
      uv.set([i / nu, j / nv], (j * (nu + 1) + i) * 2);
      if (j > 0 && t > reach[i] + 6) {
        pos.set(pos.subarray(k0 - (nu + 1) * 3, k0 - (nu + 1) * 3 + 3), k0);
      } else {
        reach[i] = t;
        if (!n0 && i === nu >> 1 && j === nv >> 1) n0 = h.n;
        h.p.addScaledVector(h.n, lift);
        pos.set([h.p.x, h.p.y, h.p.z], k0);
      }
      if (i < nu && j < nv) {
        const k = j * (nu + 1) + i;
        idx.push(k, k + 1, k + nu + 1, k + 1, k + nu + 2, k + nu + 1);
      }
    }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  geo.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  const c = ((nv >> 1) * (nu + 1) + (nu >> 1)) * 3;
  if (n0 && geo.attributes.normal.array[c] * n0.x + geo.attributes.normal.array[c + 1] * n0.y + geo.attributes.normal.array[c + 2] * n0.z < 0) {
    for (let i = 0; i < idx.length; i += 3) [idx[i + 1], idx[i + 2]] = [idx[i + 2], idx[i + 1]];
    geo.setIndex(idx);
    geo.computeVertexNormals();
  }
  return geo;
}
const straight = (x, y, front = true) => ({ o: [x, y, front ? CAR.nose - 50 : CAR.tail + 50], d: [0, 0, front ? 1 : -1] });
/** A ray toward a vertical axis inside a corner: `deg` 0 straight from the front (or the back), 90 from the side. */
const corner = (s, deg, y, zAxis, front = true) => {
  const ux = s * Math.sin(deg * DEG), uz = (front ? -1 : 1) * Math.cos(deg * DEG);
  return { o: [s * 38 + 160 * ux, y, zAxis + 160 * uz], d: [-ux, 0, -uz] };
};
let DECALS = null;
/** The face and the tail, laid on the skin once for every car: swept headlamps joined by a slim grille band, the
 *  big lower intake and its slats, the corner vents; the wrap-round tail lamps and the bar between them. */
function decals() {
  if (DECALS) return DECALS;
  const S0 = skin();
  const D = { head: [], drl: [], cups: [], tail: [], stop: [] };
  for (const s of [-1, 1]) {
    const hl = (u, v) => corner(s, mix(8, 64, u), mix(mix(54, 63.5, u), mix(60.6, 71.2, u), v), -190);
    D.head.push(decal(22, 5, hl, 0.45));
    D.drl.push(decal(22, 1, (u, v) => hl(mix(0.04, 0.98, u), mix(0.74, 0.93, v)), 0.8));
    for (const u of [0.3, 0.52]) {
      const r = hl(u, 0.4);
      const h = S0.hit(r.o, r.d);
      D.cups.push({ p: h.p.addScaledVector(h.n, 0.3), n: h.n });
    }
    const tl = (u, v) => corner(s, mix(6, 58, u), mix(mix(92.4, 93.6, u), mix(99, 99.6, u), v), 190, false);
    D.tail.push(decal(20, 4, tl, 0.45));
    D.stop.push(decal(20, 1, (u, v) => tl(mix(0.12, 0.96, u), mix(0.36, 0.64, v)), 0.8));
  }
  D.band = decal(24, 3, (u, v) => straight(mix(-46, 46, u), mix(50, 58.8, v)), 0.45);
  D.intake = decal(24, 6, (u, v) => straight(mix(-1, 1, u) * mix(53, 43, v), mix(25, 43, v)), 0.45);
  D.slats = [0.3, 0.55, 0.8].map((v0) => decal(24, 1, (u, v) => straight(mix(-1, 1, u) * mix(53, 43, v0) * 0.97, mix(25, 43, v0) + mix(-0.7, 0.7, v)), 0.9));
  D.diffuser = decal(20, 3, (u, v) => straight(mix(-1, 1, u) * mix(50, 56, v), mix(23, 33, v), false), 0.45);
  D.bar = decal(16, 1, (u, v) => straight(mix(-42, 42, u), mix(95.2, 96.8, v), false), 0.45);
  const b = S0.hit([0, 54.4, CAR.nose - 50], [0, 0, 1]);
  D.badge = { p: b.p.addScaledVector(b.n, 0.4), n: b.n };
  DECALS = D;
  return D;
}

/* ═══════════════════════════════ THE STREET IT MIRRORS ═══════════════════════════════ */

let ENV = null;
/** An equirectangular sky for the paint and the glass: dark slate up high, a warm band toward the low sun and the
 *  sun itself, the façades on both sides of the street, the wet asphalt mirroring all of it. Computed once. */
function streetEnv() {
  if (ENV) return ENV;
  const W = 512, H = 256;
  const data = new Uint16Array(W * H * 4);
  const s = V(...SUN.dir).normalize();
  const c3 = [0, 0, 0];
  const sky = (x, y, z) => {
    const c = Math.max(0, x * s.x + y * s.y + z * s.z);
    const t = smooth(0, 0.55, Math.max(0, y));
    let r = mix(0.22, 0.03, t), g = mix(0.2, 0.04, t), b = mix(0.19, 0.058, t);
    const warm = 2.0 * c ** 10 + 0.4 * c ** 2 * (1 - t);
    const core = 9 * c ** 900; // passe qualité 07/12 (was 30): the sun in a rear window at grazing bloomed into a blot
    r += warm + core;
    g += warm * 0.56 + core * 0.86;
    b += warm * 0.26 + core * 0.7;
    const bld = smooth(0.42, 0.66, Math.abs(x)) * (1 - smooth(0.3, 0.56, y)); // the façades, on both sides
    c3[0] = mix(r, 0.05, bld);
    c3[1] = mix(g, 0.046, bld);
    c3[2] = mix(b, 0.043, bld);
  };
  for (let j = 0; j < H; j++) {
    const th = ((j + 0.5) / H - 0.5) * Math.PI;
    for (let i = 0; i < W; i++) {
      const ph = ((i + 0.5) / W - 0.5) * 2 * Math.PI;
      const x = Math.cos(th) * Math.cos(ph), y = Math.sin(th), z = Math.cos(th) * Math.sin(ph);
      sky(x, Math.abs(y), z);
      if (y < 0) for (let k = 0; k < 3; k++) c3[k] = 0.016 + 0.3 * c3[k] * (1 - smooth(0.05, 0.6, -y) * 0.6); // the wet road
      const o = (j * W + i) * 4;
      for (let k = 0; k < 3; k++) data[o + k] = THREE.DataUtils.toHalfFloat(c3[k]);
      data[o + 3] = THREE.DataUtils.toHalfFloat(1);
    }
  }
  ENV = new THREE.DataTexture(data, W, H, THREE.RGBAFormat, THREE.HalfFloatType);
  ENV.mapping = THREE.EquirectangularReflectionMapping;
  ENV.colorSpace = THREE.LinearSRGBColorSpace;
  ENV.magFilter = ENV.minFilter = THREE.LinearFilter;
  ENV.needsUpdate = true;
  return ENV;
}

let SKY = null;
/** The hero's clearcoat mirrors THIS street (passe qualité 07/12: on the old dark env the white paint read as modelling
 *  clay): a dusk sky warm at the horizon toward the low sun and slate up high, the sun's disc, the façades on both
 *  sides with their rows of windows (the lit side warm, the other in shade), the wet asphalt mirroring it all, dimmer. */
function skyEnv() {
  if (SKY) return SKY;
  const W = 1024, H = 512;
  const data = new Uint16Array(W * H * 4);
  const s = V(...SUN.dir).normalize();
  const c3 = [0, 0, 0];
  const hash = (a, b) => {
    const h = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
    return h - Math.floor(h);
  };
  const sky = (x, y, z) => {
    const c = Math.max(0, x * s.x + y * s.y + z * s.z);
    const t = smooth(0, 0.5, y);
    const toward = smooth(-0.2, 1, x * s.x + z * s.z); // the half of the horizon the sun stands in
    let r = mix(mix(0.2, 0.62, toward), 0.035, t), g = mix(mix(0.2, 0.46, toward), 0.042, t), b = mix(mix(0.21, 0.3, toward), 0.056, t);
    const warm = 1.6 * c ** 14 + 0.5 * c ** 3 * (1 - t);
    const core = 12 * c ** 1400; // the sun's disc: a liseré on the varnish, never a blot
    r += warm + core;
    g += warm * 0.6 + core * 0.88;
    b += warm * 0.3 + core * 0.72;
    // the façades: 7 m from the centre line, 16 m high, beyond 26° from the street's axis
    const ax = Math.abs(x), hor = Math.hypot(x, z);
    const side = smooth(0.4, 0.48, ax / Math.max(hor, 1e-4)) * (1 - smooth(1.9, 2.3, y / Math.max(ax, 1e-4)));
    if (side > 0) {
      const k = 700 / Math.max(ax, 1e-4);
      const hz = z * k, hy = y * k + 100; // where on the façade (cm), from the road
      const lit = x * s.x < 0 ? 1 : 0; // the façade that faces the sun
      const bay = Math.floor(hz / 320), floor = Math.floor(hy / 300);
      const wx = (((hz / 320) % 1) + 1) % 1, wy = (((hy / 300) % 1) + 1) % 1;
      const win = hy > 320 && wx > 0.22 && wx < 0.78 && wy > 0.3 && wy < 0.84 ? 1 : 0;
      let fr = lit ? 0.3 : 0.07, fg = lit ? 0.21 : 0.064, fb = lit ? 0.14 : 0.06; // the wall
      if (hy < 320) { fr *= 0.55; fg *= 0.55; fb *= 0.55; } // the shop fronts, darker
      if (win) {
        const on = hash(bay, floor) > 0.86 ? 1 : 0; // a few windows lit
        fr = on ? 0.5 : 0.03 + 0.25 * r; fg = on ? 0.34 : 0.03 + 0.25 * g; fb = on ? 0.18 : 0.035 + 0.25 * b;
      }
      r = mix(r, fr, side); g = mix(g, fg, side); b = mix(b, fb, side);
    }
    c3[0] = r; c3[1] = g; c3[2] = b;
  };
  for (let j = 0; j < H; j++) {
    const th = ((j + 0.5) / H - 0.5) * Math.PI;
    for (let i = 0; i < W; i++) {
      const ph = ((i + 0.5) / W - 0.5) * 2 * Math.PI;
      const x = Math.cos(th) * Math.cos(ph), y = Math.sin(th), z = Math.cos(th) * Math.sin(ph);
      sky(x, Math.abs(y), z);
      if (y < 0) for (let k = 0; k < 3; k++) c3[k] = 0.012 + 0.32 * c3[k] * (1 - smooth(0.05, 0.6, -y) * 0.7); // the wet road
      const o = (j * W + i) * 4;
      for (let k = 0; k < 3; k++) data[o + k] = THREE.DataUtils.toHalfFloat(c3[k]);
      data[o + 3] = THREE.DataUtils.toHalfFloat(1);
    }
  }
  SKY = new THREE.DataTexture(data, W, H, THREE.RGBAFormat, THREE.HalfFloatType);
  SKY.mapping = THREE.EquirectangularReflectionMapping;
  SKY.colorSpace = THREE.LinearSRGBColorSpace;
  SKY.magFilter = SKY.minFilter = THREE.LinearFilter;
  SKY.needsUpdate = true;
  return SKY;
}

/** A tileable grille mesh (diamonds: the dark holes, the lighter webs), for the band and the intake. */
let MESH = null;
function meshTexture() {
  if (MESH) return MESH;
  const N = 64;
  const d = new Uint8Array(N * N * 4);
  for (let j = 0; j < N; j++)
    for (let i = 0; i < N; i++) {
      const u = (i + 0.5) / N, v = (j + 0.5) / N;
      const dd = Math.abs(u - 0.5) + Math.abs(v - 0.5); // 0 at the hole's centre, 1 at the corners
      const web = smooth(0.36, 0.44, dd) * (1 - smooth(0.9, 0.98, dd)) + smooth(0.9, 0.98, dd); // the web round each hole
      const top = smooth(0.3, 0.46, dd) * smooth(0.5, 0.35, v); // the web's upper lip catches the light
      const c = Math.round(255 * Math.min(1, 0.05 + 0.32 * web + 0.25 * top));
      d.set([c, c, c, 255], (j * N + i) * 4);
    }
  MESH = new THREE.DataTexture(d, N, N, THREE.RGBAFormat);
  MESH.wrapS = MESH.wrapT = THREE.RepeatWrapping;
  MESH.colorSpace = THREE.SRGBColorSpace;
  MESH.magFilter = THREE.LinearFilter;
  MESH.minFilter = THREE.LinearMipmapLinearFilter;
  MESH.generateMipmaps = true;
  MESH.anisotropy = 8;
  MESH.needsUpdate = true;
  return MESH;
}

/** A number plate's face: off-white, a slim dark border, a darker band each end, and a row of pseudo-characters
 *  (blocky glyphs drawn from a seeded 3 × 5 grid: they read as « a plate » and spell nothing). */
let PLATE = null;
function plateTexture() {
  if (PLATE) return PLATE;
  const Wt = 256, Ht = 56;
  const d = new Uint8Array(Wt * Ht * 4);
  const R = rng(1067);
  const glyphs = [];
  for (let k = 0; k < 7; k++) {
    let bits;
    do bits = Array.from({ length: 15 }, () => (R() < 0.58 ? 1 : 0));
    while (bits.reduce((a, b) => a + b, 0) < 8);
    glyphs.push(bits);
  }
  const slots = [36, 56, 98, 118, 138, 180, 200]; // AB-123-CD: two, a dash, three, a dash, two
  for (let j = 0; j < Ht; j++)
    for (let i = 0; i < Wt; i++) {
      let c = [222, 217, 204];
      if (i < 3 || i > Wt - 4 || j < 3 || j > Ht - 4) c = [40, 42, 46];
      else if (i < 24 || i > Wt - 25) c = [58, 62, 70];
      else {
        for (let k = 0; k < 7; k++) {
          const gx = i - slots[k], gy = j - 12;
          if (gx >= 0 && gx < 15 && gy >= 0 && gy < 32) {
            const cx = Math.floor(gx / 5), cy = Math.floor(gy / 6.4);
            if (glyphs[k][cy * 3 + cx] && gx % 5 < 4 && gy % 6.4 < 5.2) c = [28, 29, 32];
          }
        }
        for (const x0 of [80, 162]) if (i >= x0 && i < x0 + 8 && j >= 26 && j < 30) c = [28, 29, 32];
      }
      d.set([...c, 255], (j * Wt + i) * 4);
    }
  PLATE = new THREE.DataTexture(d, Wt, Ht, THREE.RGBAFormat);
  PLATE.colorSpace = THREE.SRGBColorSpace;
  PLATE.magFilter = THREE.LinearFilter;
  PLATE.minFilter = THREE.LinearMipmapLinearFilter;
  PLATE.generateMipmaps = true;
  PLATE.anisotropy = 8;
  PLATE.needsUpdate = true;
  return PLATE;
}

/** A soft round sprite (the halo of a lamp, of a sensor). */
let DOT = null;
function dotTexture() {
  if (DOT) return DOT;
  const N = 64;
  const d = new Uint8Array(N * N * 4);
  for (let j = 0; j < N; j++)
    for (let i = 0; i < N; i++) {
      const r = Math.hypot(i + 0.5 - N / 2, j + 0.5 - N / 2) / (N / 2);
      const a = Math.round(255 * clamp01(1 - r) ** 2.2);
      d.set([255, 255, 255, a], (j * N + i) * 4);
    }
  DOT = new THREE.DataTexture(d, N, N, THREE.RGBAFormat);
  DOT.needsUpdate = true;
  return DOT;
}
function halo(color, size, opacity) {
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: dotTexture(), color, transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
  sp.scale.setScalar(size);
  sp.material.userData.base = opacity;
  return sp;
}

/* ═══════════════════════════════ THE WHEELS ═══════════════════════════════ */

const TYRE = [[23.4, -10.6], [26, -11.4], [29.5, -11.6], [32.3, -10.7], [33.6, -8.6], [34, -5], [34, 5], [33.6, 8.6], [32.3, 10.7], [29.5, 11.6], [26, 11.4], [23.4, 10.6]];
let WHEEL = null;
/** The wheel's pieces, axis along local z, the outer face toward +z. Built once. */
function wheelGeos() {
  if (WHEEL) return WHEEL;
  const axisZ = (g) => g.rotateX(Math.PI / 2);
  const face = new THREE.Shape();
  face.absarc(0, 0, 22.4, 0, Math.PI * 2, false);
  for (let k = 0; k < 5; k++) {
    // the window between two spokes: spokes 4.8 cm wide at the rim, 6 cm at the hub
    const c = (k + 0.5) * ((2 * Math.PI) / 5);
    const ho = Math.PI / 5 - 2.4 / 19.6;
    const hi = Math.PI / 5 - 3 / 8.4;
    const pts = [];
    for (let i = 0; i <= 10; i++) {
      const a = c - ho + (2 * ho * i) / 10;
      pts.push(new THREE.Vector2(19.6 * Math.cos(a), 19.6 * Math.sin(a)));
    }
    for (let i = 0; i <= 4; i++) {
      const a = c + hi - (2 * hi * i) / 4;
      pts.push(new THREE.Vector2(8.4 * Math.cos(a), 8.4 * Math.sin(a)));
    }
    face.holes.push(new THREE.Path(pts));
  }
  WHEEL = {
    tyre: axisZ(lathe(TYRE, 72)),
    barrel: axisZ(lathe([[21.8, -9.6], [23.5, -10.2], [23.5, 9.2], [22.0, 9.8]], 72)),
    face: plate(face, 2.4, { bevel: 0.6, curveSegments: 40 }).translate(0, 0, 6.2),
    cap: axisZ(lathe([[0, 0], [5.2, 0], [5.5, 0.8], [4.7, 1.8], [0, 2.0]], 40, { bevel: 0.2 })).translate(0, 0, 8.4),
    disc: axisZ(lathe([[7.5, -1.4], [17, -1.4], [17, 1.4], [7.5, 1.4]], 64, { bevel: 0.35 })),
    hat: axisZ(lathe([[0, -1.6], [8, -1.6], [8, 3.4], [0, 3.4]], 40, { bevel: 0.4 })),
    shield: axisZ(new THREE.CylinderGeometry(21, 21, 0.6, 48)).translate(0, 0, -5.5),
    jaw: box(15, 7.6, 3.4, 1.6),
    bridge: box(13, 3, 10.4, 1.2),
    pad: box(13, 6.2, 1.1, 0.4),
  };
  return WHEEL;
}

/* ═══════════════════════════════ THE SPRAY ═══════════════════════════════ */

// passe qualité 07/12: the old spray (1 400 additive drops a side, doubled against the light, plus 60 mist sprites
// growing to 1.3 m) burnt into white granular snow and two big halos on the front corners, eating the wheels. Now each
// tyre throws a VEIL: a sheet made of trajectories (one per launch angle), streaked along its flight and torn at its
// end, that rises and falls back to the road beside the wheel; a few fine drops fall from its edge. Normal blending,
// never above ink: lit against the light, it shines without burning.
const SPRAY_NOISE = /* glsl */ `
  float h2(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float vn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
    return mix(mix(h2(i), h2(i + vec2(1.0, 0.0)), f.x), mix(h2(i + vec2(0.0, 1.0)), h2(i + vec2(1.0, 1.0)), f.x), f.y); }`;
const VEIL_VS = /* glsl */ `
  uniform float uSide, uSpeed, uZ, uX; uniform vec3 uSun;
  varying vec2 vUv; varying float vBack; varying float vY;
  void main() {
    float u = uv.x, v = uv.y;
    float t = u * 0.62;                                 // the flight time (s)
    float el = mix(0.10, 0.80, v);                      // the launch angle: the low edge skims, the high one arcs
    float az = mix(0.30, 0.95, v);                      // and turns back along the flank as it rises
    vec3 dir = vec3(uSide * cos(az) * cos(el), sin(el), sin(az) * cos(el));
    float sp = uSpeed * mix(0.85, 1.0, v);
    vec3 p = vec3(uX, 2.0, uZ + 6.0) + dir * sp * t;
    p.y -= 490.0 * t * t;
    vY = p.y;
    p.y = max(p.y, 0.4);
    vUv = uv;
    vec4 wp = modelMatrix * vec4(p, 1.0);
    vBack = pow(clamp(dot(normalize(wp.xyz - cameraPosition), uSun), 0.0, 1.0), 4.0);
    gl_Position = projectionMatrix * viewMatrix * wp;
  }`;
const VEIL_FS = /* glsl */ `
  uniform float uTime, uAmount, uK; uniform vec3 uColor;
  varying vec2 vUv; varying float vBack; varying float vY;
  ${SPRAY_NOISE}
  void main() {
    if (vY < 0.0) discard;                              // under the road: it has landed
    float u = vUv.x, v = vUv.y;
    float s = 0.62 * vn(vec2(v * 38.0, u * 3.5 - uTime * 6.5)) + 0.38 * vn(vec2(v * 95.0, u * 8.0 - uTime * 11.0));
    float streak = smoothstep(0.26, 0.72, s);
    float tear = mix(1.0, smoothstep(0.42, 0.7, vn(vec2(v * 140.0, u * 30.0 - uTime * 18.0))), smoothstep(0.45, 0.95, u));
    float shape = smoothstep(0.02, 0.1, u) * (1.0 - smoothstep(0.55, 1.0, u)) * smoothstep(0.0, 0.18, v) * (1.0 - smoothstep(0.75, 1.0, v));
    float a = uAmount * uK * shape * (0.28 + 0.72 * streak) * tear * (0.26 + 0.3 * vBack); // a sheet, streaked
    if (a < 0.003) discard;
    gl_FragColor = vec4(uColor * (0.5 + 0.48 * vBack), a);
  }`;
const DROP_VS = /* glsl */ `
  uniform float uTime, uAmount, uPx, uSpeed; uniform vec3 uSun;
  attribute vec4 aSeed; attribute vec4 aInfo;
  varying float vA; varying float vBack;
  void main() {
    float side = aInfo.x;
    float T = 0.45 + 0.25 * aSeed.x;
    float age = fract(uTime / T + aSeed.y) * T;
    float life = age / T;
    float el = mix(0.25, 0.85, aSeed.w), az = mix(0.35, 0.95, aSeed.w);
    vec3 dir = vec3(side * cos(az) * cos(el), sin(el), sin(az) * cos(el));
    vec3 p = vec3(aInfo.z, 2.0, aInfo.w + 6.0) + dir * uSpeed * (0.8 + 0.3 * aSeed.z) * age;
    p.y -= 490.0 * age * age;
    vec4 wp = modelMatrix * vec4(p, 1.0);
    vBack = pow(clamp(dot(normalize(wp.xyz - cameraPosition), uSun), 0.0, 1.0), 4.0);
    vec4 mv = viewMatrix * wp;
    float ps = (0.9 + 0.9 * aSeed.z) * uPx / max(-mv.z, 1.0);
    gl_PointSize = clamp(ps, 1.5, 6.0);
    vA = uAmount * aInfo.y * smoothstep(0.25, 0.45, life) * (1.0 - smoothstep(0.75, 1.0, life)) * step(0.0, p.y) * clamp(ps / 1.5, 0.0, 1.0) * 0.5;
    gl_Position = projectionMatrix * mv;
  }`;
const DROP_FS = /* glsl */ `
  uniform vec3 uColor; varying float vA; varying float vBack;
  void main() {
    float r = length(gl_PointCoord - 0.5) * 2.0;
    float a = vA * (1.0 - smoothstep(0.4, 1.0, r));
    if (a < 0.003) discard;
    gl_FragColor = vec4(uColor * (0.5 + 0.45 * vBack), a);
  }`;
function makeSpray() {
  const group = new THREE.Group();
  const U = {
    uTime: { value: 0 }, uAmount: { value: 0 }, uPx: { value: 1000 },
    uSun: { value: V(...SUN.dir).normalize() }, uColor: { value: new THREE.Color(INK) },
  };
  const WHEELS = [["FL", 1, 430], ["FR", 1, 430], ["RL", 0.55, 360], ["RR", 0.55, 360]];
  const veilGeo = new THREE.PlaneGeometry(1, 1, 28, 14);
  const mats = [];
  for (const [k, gain, speed] of WHEELS) {
    const [x, , z] = HUBS[k];
    const s = Math.sign(x);
    const mat = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, side: THREE.DoubleSide,
      uniforms: { ...U, uSide: { value: s }, uSpeed: { value: speed }, uZ: { value: z }, uX: { value: x + s * 11 }, uK: { value: gain * 1.2 } }, // retouche 3 (07/12): 0.9 → 1.2, the climax's spray reads at 270 px
      vertexShader: VEIL_VS, fragmentShader: VEIL_FS,
    });
    const veil = new THREE.Mesh(veilGeo, mat);
    veil.frustumCulled = false;
    veil.renderOrder = 4;
    group.add(veil);
    mats.push(mat);
  }
  // the fine drops falling from the veils' edge
  const PER = 160;
  const n = PER * WHEELS.length;
  const seed = new Float32Array(n * 4), info = new Float32Array(n * 4);
  const R = rng(67);
  let i = 0;
  for (const [k, gain] of WHEELS) {
    const [x, , z] = HUBS[k];
    const s = Math.sign(x);
    for (let j = 0; j < PER; j++, i++) {
      seed.set([R(), R(), R(), R()], i * 4);
      info.set([s, gain, x + s * 11, z], i * 4);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(n * 3), 3));
  geo.setAttribute("aSeed", new THREE.BufferAttribute(seed, 4));
  geo.setAttribute("aInfo", new THREE.BufferAttribute(info, 4));
  const dropMat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false,
    uniforms: { ...U, uSpeed: { value: 430 } },
    vertexShader: DROP_VS, fragmentShader: DROP_FS,
  });
  const drops = new THREE.Points(geo, dropMat);
  drops.frustumCulled = false;
  drops.renderOrder = 4;
  group.add(drops);
  group.userData.u = U; // shared: amount, time, px
  return group;
}

/* ═══════════════════════════════ THE SCREENS ═══════════════════════════════ */

const SDF = /* glsl */ `
  float rbox(vec2 p, vec2 b, float r) { vec2 q = abs(p) - b + r; return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r; }
  float fill(float d, float aa) { return 1.0 - smoothstep(-aa, aa, d); }`;
/** The centre screen: the menu « freinage d'urgence », its switch (veille « activée » → signal « coupée »). No word:
 *  grey bars stand for the lines of text; the words are HTML chips. 26 × 15 cm. */
function screenMat() {
  return new THREE.ShaderMaterial({
    uniforms: { uOn: { value: 0 }, uToggle: { value: 1 }, uVeille: { value: new THREE.Color(VEILLE) }, uSignal: { value: new THREE.Color(SIGNAL) }, uInk: { value: new THREE.Color(INK) } },
    vertexShader: /* glsl */ `varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: /* glsl */ `
      uniform float uOn, uToggle; uniform vec3 uVeille, uSignal, uInk; varying vec2 vUv;
      ${SDF}
      void main() {
        vec2 p = (vUv - 0.5) * vec2(26.0, 15.0);
        float aa = max(fwidth(p.x), 1e-3) * 0.75;
        vec3 c = vec3(0.035, 0.040, 0.048);
        c += uInk * 0.05 * fill(rbox(p - vec2(0.0, 5.9), vec2(11.5, 0.18), 0.1), aa);         // the header's rule
        c += uInk * 0.28 * fill(rbox(p - vec2(-6.0, 3.6), vec2(4.2, 0.45), 0.45), aa);          // a line of the menu
        c += uInk * 0.28 * fill(rbox(p - vec2(-10.6, 3.6), vec2(0.8, 0.8), 0.3), aa);
        c += uInk * 0.04 * fill(rbox(p - vec2(0.0, -0.4), vec2(12.0, 2.3), 0.8), aa);          // THE line: lifted
        c += uInk * 0.3 * fill(rbox(p - vec2(-4.2, -0.4), vec2(5.4, 0.6), 0.6), aa);
        c += uInk * 0.3 * fill(rbox(p - vec2(-10.6, -0.4), vec2(1.0, 1.0), 0.35), aa);
        c += uInk * 0.28 * fill(rbox(p - vec2(-6.8, -4.4), vec2(3.4, 0.45), 0.45), aa);         // another line
        c += uInk * 0.28 * fill(rbox(p - vec2(-10.6, -4.4), vec2(0.8, 0.8), 0.3), aa);
        // the switch: a pill, its knob right (on) or left (off)
        vec2 q = p - vec2(7.4, -0.4);
        float t = clamp(uToggle, 0.0, 1.0);
        vec3 track = mix(uSignal * 0.95, uVeille * 1.15, smoothstep(0.35, 0.65, t));
        float pill = fill(rbox(q, vec2(3.3, 1.7), 1.7), aa);
        float rim = fill(abs(rbox(q, vec2(3.3, 1.7), 1.7)) - 0.22, aa);
        c = mix(c, track * mix(0.35, 1.0, t), pill * mix(0.55, 1.0, t));
        c = mix(c, track, rim * (1.0 - t));
        float knob = fill(length(q - vec2(mix(-1.6, 1.6, t), 0.0)) - 1.3, aa);
        c = mix(c, uInk * 1.1, knob);
        gl_FragColor = vec4(c * uOn, 1.0);
      }`,
  });
}
/** The cluster behind the wheel: two dim dials and, between them, the alert lamp (a signal triangle). 22 × 8 cm. */
function clusterMat() {
  return new THREE.ShaderMaterial({
    uniforms: { uWarn: { value: 0 }, uLit: { value: 1 }, uSignal: { value: new THREE.Color(SIGNAL) }, uInk: { value: new THREE.Color(INK) } },
    vertexShader: /* glsl */ `varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: /* glsl */ `
      uniform float uWarn, uLit; uniform vec3 uSignal, uInk; varying vec2 vUv;
      ${SDF}
      float tri(vec2 p, float r) {
        const float k = 1.7320508;
        p.x = abs(p.x) - r; p.y = p.y + r / k;
        if (p.x + k * p.y > 0.0) p = vec2(p.x - k * p.y, -k * p.x - p.y) / 2.0;
        p.x -= clamp(p.x, -2.0 * r, 0.0);
        return -length(p) * sign(p.y);
      }
      void main() {
        vec2 p = (vUv - 0.5) * vec2(22.0, 8.0);
        float aa = max(fwidth(p.x), 1e-3) * 0.75;
        vec3 c = vec3(0.01, 0.011, 0.013);
        c += uInk * 0.09 * uLit * fill(abs(length(p - vec2(-6.6, 0.0)) - 3.1) - 0.2, aa);
        c += uInk * 0.09 * uLit * fill(abs(length(p - vec2(6.6, 0.0)) - 3.1) - 0.2, aa);
        float d = tri(p - vec2(0.0, -0.3), 1.9);
        float w = fill(abs(d) - 0.28, aa) + fill(rbox(p - vec2(0.0, 0.05), vec2(0.2, 0.75), 0.2), aa) + fill(length(p - vec2(0.0, -1.2)) - 0.26, aa);
        c += uSignal * 2.2 * uWarn * clamp(w, 0.0, 1.0);
        gl_FragColor = vec4(c, 1.0);
      }`,
  });
}

/* ═══════════════════════════════ BUILD ═══════════════════════════════ */

const PARKED_PAINT = [0x3a3d41, 0x53575c, 0x1f2022, 0x4d5157]; // passe qualité 07/12: the light one (was 0x686d73), nearest the camera at 4.9 s, burnt to a white corner
let parkedN = 0;
let PARKED_MATS = null; // the parked cars fade together (parkedXray): one set of materials, a paint per shade

function fadeMats(mats, a) {
  for (const m of mats) {
    const op = m.userData.base * a;
    if (m.opacity === op) continue;
    m.opacity = op;
    const tr = m.userData.transparent || a < 0.999;
    if (m.transparent !== tr) {
      m.transparent = tr;
      m.needsUpdate = true;
    }
    m.depthWrite = m.userData.depthWrite && a > 0.55;
  }
}
// The stage's cool lights (the blue fill, the veille rim) left blue-violet and green highlights on the warm paint, the
// glass and the lenses: on the car they light without shining (diffuse only, greyed). The sun and the key (warm) shine.
const DIR_MARK = "getDirectionalLightInfo( directionalLight, directLight );";
const RE_CALL = "RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );";
let LIGHTS_WARM = null;
function warmLights() {
  if (LIGHTS_WARM) return LIGHTS_WARM;
  const src = THREE.ShaderChunk.lights_fragment_begin;
  const at = src.indexOf(DIR_MARK);
  const tail = src.slice(at).replace(
    RE_CALL,
    `if ( directLight.color.r < max( directLight.color.g, directLight.color.b ) ) {
      reflectedLight.directDiffuse += saturate( dot( geometryNormal, directLight.direction ) ) * dot( directLight.color, vec3( 0.2126, 0.7152, 0.0722 ) ) * BRDF_Lambert( material.diffuseColor );
    } else { ${RE_CALL} }`,
  );
  // passe qualité 07/12: the low sun, grazing a rounded corner in contre-jour, gave a specular peak in the hundreds:
  // the bloom turned it into a halo on each front corner (« headlamps on », 0.04 s, 5 s, 60.5 s). The direct
  // highlights are capped: the glint stays a thin bright line, it no longer blooms into a blot.
  const cap = `
    reflectedLight.directSpecular = min( reflectedLight.directSpecular, vec3( 0.42 ) );
    #ifdef USE_CLEARCOAT
      clearcoatSpecularDirect = min( clearcoatSpecularDirect, vec3( 0.42 ) );
    #endif`;
  LIGHTS_WARM = at < 0 ? src : src.slice(0, at) + tail + cap;
  return LIGHTS_WARM;
}
/** A body solid that mirrors the street, never takes the machined finish. */
function painted(color, o) {
  const m = solid(color, o);
  m.envMap = o.sky ? skyEnv() : streetEnv();
  m.envMapIntensity = o.env ?? 1;
  m.userData.finish = false;
  m.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace("#include <lights_fragment_begin>", warmLights());
  };
  m.customProgramCacheKey = () => "sd067-warm-lights";
  return m;
}
/** Turn `obj` so its +z looks along `n` (level: its +x stays horizontal). */
const orient = (obj, n) => {
  const z = n.clone().normalize();
  const x = V(0, 1, 0).cross(z);
  if (x.lengthSq() < 1e-6) x.set(1, 0, 0);
  x.normalize();
  const y = z.clone().cross(x);
  obj.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z));
  return obj;
};

export function buildVoiture({ role = "hero", scale = 1 } = {}) {
  const hero = role === "hero";
  const S0 = skin();
  const root = new THREE.Group();
  root.scale.setScalar(scale);
  const pivot = new THREE.Group(); // the front axle line: the body dives about it
  pivot.position.z = DIVE.pivotZ;
  const body = new THREE.Group();
  body.position.z = -DIVE.pivotZ;
  pivot.add(body);
  root.add(pivot);
  const cover = new THREE.Group(); // the bumper, the grille, the lamps: glide forward in the explode
  const bonnet = new THREE.Group(); // lifts
  body.add(cover, bonnet);

  /* ── materials ── */
  let M;
  if (hero) {
    M = {
      // passe qualité 07/12: a real varnish (coat 1, sharp) over a warm white base, mirroring the street (skyEnv) —
      // on the dark env with coat 0.55 / 0.16 the paint read as modelling clay
      paint: painted(0xdcd6c9, { rough: 0.4, coat: 1, coatRough: 0.06, env: 0.85, sky: true }),
      glass: painted(0x0a0c0e, { rough: 0.04, coat: 1, coatRough: 0.02, env: 1.0, opacity: 0.74, sky: true }),
      trim: painted(0x18191b, { rough: 0.62, env: 0.5 }),
      under: painted(0x111213, { rough: 0.92, env: 0.25 }),
      black: painted(0x0d0e10, { rough: 0.22, coat: 0.8, coatRough: 0.1, env: 0.9 }), // the grille, the lenses' housings
      chrome: painted(0xcbc8c0, { rough: 0.2, metal: 0.5, env: 1.0, sky: true }), // the badge, the projectors
      redLens: painted(0x4a130c, { rough: 0.12, coat: 1, env: 1.1 }),
      tyre: painted(0x1d1e1f, { rough: 0.62, env: 0.45 }),
      rim: painted(0x55585c, { rough: 0.3, metal: 0.45, coat: 0.4, env: 1.1 }),
      wheelDark: painted(0x1a1b1d, { rough: 0.8, env: 0.3 }),
    };
    M.lining = painted(0x1e1f21, { rough: 0.85, env: 0.3 }); // the skin seen from inside: headlining, door cards, the bonnet's underside
    M.lining.side = THREE.BackSide;
  } else {
    if (!PARKED_MATS) {
      PARKED_MATS = {
        // retouche 07/12: a softer clearcoat (was coat 0.7, coatRough 0.14): against the low sun the parked cars burnt white (5.5 s)
        // passe qualité 07/12: a dimmer mirror (env 0.8 → 0.55, the direct glints capped in warmLights)
        paints: PARKED_PAINT.map((c) => painted(c, { rough: 0.45, coat: 0.3, coatRough: 0.3, env: 0.55 })),
        // passe qualité 07/12: the side glass mirrored the warm horizon at grazing and glowed on each car's front
        // corner (« headlamps on », 4.9 s): darker, duller glass for the context cars
        glass: painted(0x07080a, { rough: 0.2, env: 0.3, opacity: 0.999 }),
        trim: painted(0x151618, { rough: 0.62, env: 0.5 }),
        under: painted(0x101112, { rough: 0.92, env: 0.25 }),
        black: painted(0x0c0d0e, { rough: 0.22, coat: 0.8, env: 0.9 }),
        chrome: painted(0xa9a7a0, { rough: 0.25, metal: 0.5, env: 1.1 }),
        redLens: painted(0x3a0f0a, { rough: 0.12, coat: 1, env: 1.1 }),
        tyre: painted(0x1b1c1d, { rough: 0.7, env: 0.4 }),
        rim: painted(0x4a4d51, { rough: 0.32, metal: 0.45, env: 1.0 }),
        wheelDark: painted(0x18191a, { rough: 0.8, env: 0.3, opacity: 0.999 }),
        // retouche 07/12: discreet glass (was rim 0.38, edge 0.52, spec 0.35, through 0.18: white and burnt against the
        // low sun at 14.2–15.9 s, planche acte1 p3) — the parked cars are context, the raincoat behind them the subject
        shell: glass(INK, { base: 0, rim: 0.08, power: 2.8, edge: 0.14, spec: 0.05, through: 0.03 }),
        dot: glow(VEILLE, 2.6),
        dotHalo: null,
      };
      for (const m of Object.values(PARKED_MATS)) if (m && m.isMaterial && !m.isShaderMaterial && !m.isMeshBasicMaterial) m.userData.base = m.userData.base ?? 1;
    }
    M = { ...PARKED_MATS, paint: PARKED_MATS.paints[parkedN++ % PARKED_PAINT.length] };
  }
  const skinMats = [M.paint, M.glass, M.trim, M.under, M.black, M.chrome, M.redLens, ...(hero ? [M.lining] : [])];
  const NOTHING = new THREE.MeshBasicMaterial({ visible: false });
  const fadeAll = hero ? skinMats : [...skinMats, M.tyre, M.rim, M.wheelDark];
  const skinMeshes = [];
  const add = (parent, geo, mat, x = 0, y = 0, z = 0, cast = true) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    m.castShadow = cast;
    m.receiveShadow = true;
    parent.add(m);
    return m;
  };

  /* ── the skin: three pieces, five materials, and its glass twin for the X-ray ── */
  const shellMat = hero ? glass(INK, { base: 0, rim: 0.3, power: 2.2, edge: 0.45, spec: 0.5, through: 0.22 }) : M.shell;
  const shells = [];
  const seamMat = lineMat(0x121416, 1.8, { opacity: hero ? 0.55 : 0 });
  for (const [name, parent] of [["body", body], ["bonnet", bonnet], ["cover", cover]]) {
    const mesh = add(parent, S0.pieces[name], [M.paint, M.glass, M.trim, M.under]);
    skinMeshes.push(mesh);
    if (hero) skinMeshes.push(add(parent, S0.pieces[name], [M.lining, NOTHING, M.lining, M.lining], 0, 0, 0, false)); // (the panes stay clear)
    const sh = new THREE.Mesh(S0.pieces[name], shellMat);
    sh.frustumCulled = false;
    parent.add(sh);
    shells.push(sh);
    if (hero && S0.lines[name].length) {
      const g = new LineSegmentsGeometry().setPositions(S0.lines[name]);
      const seams = new LineSegments2(g, seamMat);
      seams.renderOrder = 2;
      parent.add(seams);
    }
  }
  asShell(shells, hero ? 20 : 22);
  shellMat.uniforms.uAmount.value = 0;

  /* ── the face: the slim grille band between the swept headlamps (the radar behind its badge), the big intake, its
     slats, the corner vents — patches laid on the skin (decals()), so they wrap round the corners ── */
  const DC = decals();
  const pull = (m) => {
    m.polygonOffsetFactor = -2;
    m.polygonOffsetUnits = -2;
    return m;
  };
  // passe qualité 07/12: a parked car's lens is dull — its glossy black caught the low sun on each front corner and
  // read as headlamps switched on (4.6–5.5 s, 14 s); the sun now glints on the paint, not on the optics
  if (!M.lens) M.lens = pull(hero ? painted(0x0a0b0d, { rough: 0.06, coat: 1, coatRough: 0.03, env: 1.6 }) : painted(0x0b0c0e, { rough: 0.55, env: 0.25 }));
  // the grille: a diamond mesh on the band and the intake (they were flat black slabs)
  if (!M.grille) {
    M.grille = pull(painted(0xffffff, { rough: 0.5, metal: 0.3, env: hero ? 0.5 : 0.25 }));
    M.grille.map = meshTexture().clone();
    M.grille.map.repeat.set(hero ? 36 : 30, hero ? 5 : 4);
    M.grille.map.needsUpdate = true;
    M.grille.userData.base = 1;
  }
  const intakeMat = M.grille;
  const bandMat = hero ? pull(M.grille.clone()) : M.grille;
  if (hero) {
    bandMat.map = meshTexture().clone();
    bandMat.map.repeat.set(30, 3);
    bandMat.map.needsUpdate = true;
    bandMat.color.setScalar(0.55); // the upper band, darker: the badge reads on it
    bandMat.onBeforeCompile = M.grille.onBeforeCompile;
    bandMat.customProgramCacheKey = M.grille.customProgramCacheKey;
    bandMat.userData = { ...M.grille.userData };
  }
  if (!M.slat) M.slat = pull(painted(0x2b2d30, { rough: 0.4, env: 0.8 }));
  // retouche 07/12: a parked car's tail lens is darker and duller (its sunlit red read as the raincoat in the wide shots)
  if (!M.tailLens) M.tailLens = pull(hero ? painted(0x3c0f09, { rough: 0.08, coat: 1, coatRough: 0.03, env: 1.3 }) : painted(0x130a08, { rough: 0.6, env: 0.15 })); // (no varnish: its sunlit red read as brake lights, 14 s)
  const grilleMats = bandMat === intakeMat ? [intakeMat] : [intakeMat, bandMat];
  skinMats.push(M.lens, M.slat, M.tailLens, ...grilleMats);
  if (fadeAll !== skinMats) fadeAll.push(M.lens, M.slat, M.tailLens, ...grilleMats);
  for (const g of DC.head) add(cover, g, M.lens, 0, 0, 0, false);
  add(cover, DC.band, bandMat, 0, 0, 0, false);
  add(cover, DC.intake, intakeMat, 0, 0, 0, false);
  for (const g of DC.slats) add(cover, g, M.slat, 0, 0, 0, false);
  // the badge: a FLAT logo, no make — an oval ring and a small diamond on a black lozenge, flush on the radar's cover
  // (passe qualité 07/12: the chrome dome read as a grey ball stuck mid-grille)
  const badge = new THREE.Group();
  orient(badge, DC.badge.n);
  badge.position.copy(DC.badge.p);
  cover.add(badge);
  const oval = (rx, ry, n = 48) => Array.from({ length: n }, (_, k) => new THREE.Vector2(rx * Math.cos((k / n) * 2 * Math.PI), ry * Math.sin((k / n) * 2 * Math.PI)));
  add(badge, plate(new THREE.Shape(oval(7.6, 4.1)), 0.5, { bevel: 0.2 }), M.black, 0, 0, -0.1, false);
  const ringShape = new THREE.Shape(oval(7.2, 3.75));
  ringShape.holes.push(new THREE.Path(oval(6.2, 2.95).reverse()));
  add(badge, plate(ringShape, 0.7, { bevel: 0.2 }), M.chrome, 0, 0, 0.1, false);
  add(badge, plate([[0, 2.0], [2.3, 0], [0, -2.0], [-2.3, 0]], 0.6, { bevel: 0.18 }), M.chrome, 0, 0, 0.1, false);
  for (const c of DC.cups) {
    const cup = add(cover, lathe([[0, 0], [2.4, 0], [2.7, 0.4], [2.2, 1.1], [0, 1.2]], 32, { bevel: 0.15 }).rotateX(Math.PI / 2), hero ? M.chrome : M.lens, 0, 0, 0, false);
    orient(cup, c.n);
    cup.position.copy(c.p);
  }
  const lampGlow = glow(INK, 2.2);
  const headGlows = [];
  for (const g of DC.drl) headGlows.push(add(cover, g, lampGlow, 0, 0, 0, false));
  for (const s of [-1, 1]) {
    const hl = halo(INK, 14, 0.12); // passe qualité 07/12: 30 cm at 0.22 drew a big blot on each front corner
    const r = S0.hit(corner(s, 30, 64, -190).o, corner(s, 30, 64, -190).d);
    hl.position.copy(r.p).addScaledVector(r.n, 4);
    cover.add(hl);
    headGlows.push(hl);
  }

  /* ── the tail: wrap-round lamps (the brake lights), the bar between them, the third light ── */
  const stopMat = glow(SIGNAL, 2.6);
  const stops = [];
  for (const g of [...DC.tail, DC.bar]) add(body, g, M.tailLens, 0, 0, 0, false);
  add(body, DC.diffuser, M.lens, 0, 0, 0, false);
  for (const g of DC.stop) stops.push(add(body, g, stopMat, 0, 0, 0, false));
  for (const s of [-1, 1]) {
    const r = S0.hit(corner(s, 24, 96, 190, false).o, corner(s, 24, 96, 190, false).d);
    const hl = halo(SIGNAL, 60, 0.3);
    hl.position.copy(r.p).addScaledVector(r.n, 6);
    body.add(hl);
    stops.push(hl);
  }
  const stopL = anchor(body, ...S0.hit(corner(-1, 24, 96, 190, false).o, corner(-1, 24, 96, 190, false).d).p.toArray());
  {
    const h = S0.hit([0, TOP(202) - 1.8, CAR.tail + 60], [0, 0, -1]); // the third light, on the hatch's top edge
    const lamp = new THREE.Group();
    orient(lamp, h.n);
    lamp.position.copy(h.p).addScaledVector(h.n, 0.4);
    body.add(lamp);
    add(lamp, box(30, 3.2, 2, 1), M.black);
    stops.push(add(lamp, box(26, 1.4, 0.8, 0.4), stopMat, 0, 0, 1.2, false));
  }

  /* ── mirrors, handles, wipers, the antenna ── */
  for (const s of [-1, 1]) {
    const base = S0.pt(-86, R_SH, s);
    const mirror = new THREE.Group();
    mirror.position.set(base[0] + s * 1, base[1] + 4, base[2]);
    body.add(mirror);
    add(mirror, box(12, 4, 7, 1.6), M.black, s * 5, -1, 2);
    const cap = add(mirror, box(21, 12, 10, 4.4), M.paint, s * 15, 4.5, 3);
    cap.rotation.y = -s * 8 * DEG;
    const lens = add(mirror, box(18, 9.5, 1, 0.5), M.glass, s * 15.5, 4.5, 8.2, false);
    lens.rotation.y = -s * 8 * DEG;
    for (const z of [-22, 82]) {
      const sec = S0.sect(z);
      let x = sec[R_SH * 2];
      for (let r = R_SILL; r < R_SH; r++) if (sec[r * 2 + 1] <= 88 && sec[r * 2 + 3] >= 88) x = mix(sec[r * 2], sec[r * 2 + 2], (88 - sec[r * 2 + 1]) / Math.max(0.01, sec[r * 2 + 3] - sec[r * 2 + 1]));
      add(body, box(17, 2.6, 2.4, 1.1), M.black, s * (x - 0.6), 88, z, false);
    }
  }
  if (hero) {
    for (const [xa, xb] of [[10, -60], [70, 14]]) {
      const a = S0.hit([xa, 220, -101], [0, -1, 0]), b = S0.hit([xb, 220, -103.5], [0, -1, 0]);
      const len = a.p.distanceTo(b.p);
      const arm = add(body, box(len, 1.1, 1.6, 0.4), M.black, 0, 0, 0, false);
      arm.position.copy(a.p).add(b.p).multiplyScalar(0.5).addScaledVector(a.n, 1.1);
      arm.rotation.y = -Math.atan2(b.p.z - a.p.z, b.p.x - a.p.x);
    }
  }
  {
    const h = S0.hit([0, 260, 178], [0, -1, 0]);
    const fin = add(body, plate(new THREE.Shape([[8, 0], [-7, 0], [-6, 1.2], [2, 5.6], [5, 5.2]].map(([x, y]) => new THREE.Vector2(x, y))), 4, { bevel: 0.8 }), M.black, 0, h.p.y - 0.6, h.p.z);
    fin.rotation.y = -Math.PI / 2;
    fin.position.x = 2;
  }
  // the number plates: blank, off-white, a slim dark frame — no character (a plate is a shape, never a text)
  if (!M.plate) M.plate = painted(0xd9d4c7, { rough: 0.5, env: 0.45 });
  if (!M.plateFace) {
    M.plateFace = pull(painted(0xffffff, { rough: 0.45, env: 0.4 }));
    M.plateFace.map = plateTexture();
    M.plateFace.userData.base = 1;
  }
  skinMats.push(M.plate, M.plateFace);
  if (fadeAll !== skinMats) fadeAll.push(M.plate, M.plateFace);
  // (the rear one sits in a dark recess: off-white on a white hatch would not read)
  for (const [parent, o, d, fw, fh] of [[cover, [0, 34, CAR.nose - 50], [0, 0, 1], 53, 12], [body, [0, 72, CAR.tail + 50], [0, 0, -1], 64, 19]]) {
    const h = S0.hit(o, d);
    const plateG = new THREE.Group();
    orient(plateG, h.n);
    plateG.position.copy(h.p).addScaledVector(h.n, 0.9);
    parent.add(plateG);
    add(plateG, box(fw, fh, 1, 0.5), M.black, 0, 0, -0.2, false);
    add(plateG, box(51, 10.4, 1, 0.4), M.plate, 0, 0, 0.35, false);
    add(plateG, new THREE.PlaneGeometry(50.4, 10.0), M.plateFace, 0, 0, 0.88, false); // its face: borders, glyphs
  }
  // passe qualité 07/12: the lamps are NOT skin — the X-ray's « show the skin again » turned them back on: on every
  // parked car the daytime lights (glow 2.2 + a 30 cm halo) and the brake lights lit at the first frame (« headlamps
  // on », 4.6–5.5 s; red bars, 14 s); on yours the stops came back black over the tail lamps
  const lit = new Set([...stops, ...headGlows]);
  for (const parent of [body, cover, bonnet]) for (const m of parent.children) if (m !== cover && m !== bonnet && !shells.includes(m) && !skinMeshes.includes(m) && !lit.has(m)) skinMeshes.push(m);

  /* ── the wheels: they stay on the road (root), the body dives above them ── */
  const W = wheelGeos();
  const discMat = hero ? painted(0xa09e99, { rough: 0.5, metal: 0.25, env: 1.2 }) : M.rim;
  if (hero) discMat.userData.finish = true; // a machined face: the house grain
  const caliperMat = hero ? painted(0xebe6db, { rough: 0.5, metal: 0.08, coat: 0.5, coatRough: 0.2, env: 1.2 }) : M.rim;
  const padMat = hero ? painted(0x2c2d30, { rough: 0.8, env: 0.3 }) : M.wheelDark;
  // the X-ray of the brakes: the tyre and the rim thin to a ghost, the disc and the caliper stay solid, lit by a lamp
  // outside the front-left wheel (the one the film opens)
  const wheelGhost = hero ? [M.tyre, M.rim, M.wheelDark] : [];
  const brakeLamp = new THREE.PointLight(0xfff1dd, 0, 170, 2);
  brakeLamp.position.set(HUBS.FL[0] - 62, HUBS.FL[1] + 44, HUBS.FL[2] - 30);
  if (hero) root.add(brakeLamp);
  const wheels = [];
  for (const k of ["FL", "FR", "RL", "RR"]) {
    const [x, y, z] = HUBS[k];
    const s = Math.sign(x);
    const hub = new THREE.Group();
    hub.position.set(x, y, z);
    hub.rotation.y = s * (Math.PI / 2); // local +z: outward
    root.add(hub);
    const spin = new THREE.Group();
    hub.add(spin);
    add(spin, W.tyre, M.tyre);
    if (hero) {
      // in the X-ray the tyre is glass with the body (its lip only): five near-black ghost layers stacked into a dark
      // disc that hid the caliper and the brake line's end
      const g = new THREE.Mesh(W.tyre, shellMat);
      g.frustumCulled = false;
      spin.add(g);
      asShell(g, 20);
    }
    add(spin, W.barrel, M.wheelDark);
    add(spin, W.face, M.rim);
    add(spin, W.cap, M.chrome, 0, 0, 0, false);
    add(spin, W.shield, M.wheelDark, 0, 0, 0, false);
    const disc = add(spin, W.disc, discMat, 0, 0, 0, false);
    add(spin, W.hat, M.wheelDark, 0, 0, 0, false);
    // the caliper, on the knuckle (it does not turn): 35° above the rear horizontal
    const phi = s > 0 ? Math.PI - 35 * DEG : 35 * DEG;
    const cal = new THREE.Group();
    cal.position.set(15.5 * Math.cos(phi), 15.5 * Math.sin(phi), 0);
    cal.rotation.z = phi - Math.PI / 2;
    hub.add(cal);
    const jawOut = add(cal, W.jaw, caliperMat, 0, 0, 3.6, false);
    add(cal, W.jaw, caliperMat, 0, 0, -3.6, false);
    add(cal, W.bridge, caliperMat, 0, 3.6, 0, false);
    const padOut = add(cal, W.pad, padMat, 0, -0.4, 2.0, false);
    add(cal, W.pad, padMat, 0, -0.4, -2.0, false);
    wheels.push({ hub, spin, s, disc, jawOut, padOut, cal });
  }

  /* ── the shadow it stands on ── */
  const contact = makeContact({ amount: hero ? 0.6 : 0.5 });
  contact.scale.set(196, 500, 1);
  contact.position.y = 0.4;
  root.add(contact);
  for (const k of ["FL", "FR", "RL", "RR"]) {
    const c = makeContact({ amount: 0.7 });
    c.scale.set(34, 46, 1);
    c.position.set(HUBS[k][0], 0.5, HUBS[k][2]);
    root.add(c);
  }

  const A = {
    nose: anchor(body, 0, 60, CAR.nose),
    grille: anchor(cover, ...DC.badge.p.toArray()),
    bonnet: anchor(bonnet, 0, TOP(-160), -160),
    screenTop: anchor(body, ...EYE.pos),
    cabin: anchor(body, 0, 110, 10),
    roof: anchor(body, 0, CAR.roof, 20),
    head: anchor(body, ...DRIVER.head),
    foot: anchor(body, ...DRIVER.foot),
    pedal: anchor(body, ...PEDALS.brake),
    dash: anchor(body, ...DASH.screen),
    warn: anchor(body, ...DASH.warn),
    hubFL: anchor(wheels[0].hub, 0, 0, 0),
    hubFR: anchor(wheels[1].hub, 0, 0, 0),
    caliperFL: anchor(wheels[0].cal, 0, 0, 0),
    stopL,
  };

  /* ═════════════ THE PARKED CARS: two sensors that light, and glass on demand ═════════════ */
  if (!hero) {
    // retouche 07/12: a parked car's brake lights are OFF (they lit red at rest and read as the raincoat in the wide shots)
    for (const m of stops) m.visible = false;
    for (const m of headGlows) m.visible = false; // …and their headlamps (white burnt blobs toward the sun, 5.5 s)
    const dots = [];
    const r = { p: DC.badge.p.clone(), n: DC.badge.n }; // the radar: the badge
    const e = S0.hit([0, 200, 60], [0, -66, -106]); // the camera: the top of the windscreen
    for (const h of [r, e]) {
      const d = add(body, new THREE.SphereGeometry(3.2, 16, 12), M.dot, 0, 0, 0, false);
      d.position.copy(h.p).addScaledVector(h.n, 2.2);
      const hl = halo(VEILLE, 18, 0.5); // chef 07/12: 40 burnt white at 5.5 s
      hl.position.copy(d.position);
      body.add(hl);
      dots.push(d, hl);
    }
    let shown = -1;
    return {
      root, body, A,
      update(S) {
        const vis = S.parked > 0.01;
        root.visible = vis;
        if (!vis) return;
        const x = clamp01(S.parkedXray);
        fadeMats(fadeAll, 1 - x);
        if (shown !== x) {
          shown = x;
          for (const m of skinMeshes) m.visible = x < 0.996;
          for (const w of wheels) w.hub.visible = x < 0.996;
        }
        shellMat.uniforms.uAmount.value = x;
        contact.visible = x < 0.5;
        const f = clamp01(S.fleet);
        setGlow(M.dot, 1.6 * f);
        for (let i = 0; i < dots.length; i++) {
          dots[i].visible = f > 0.01;
          if (dots[i].isSprite) dots[i].material.opacity = 0.35 * f;
        }
      },
    };
  }

  /* ═════════════ THE HERO: the engine bay, the cabin, you ═════════════ */

  // the engine bay (seen when the bonnet lifts): an engine, the radiator, the towers, the inner wings, the scuttle
  // the bay is read at 270 px when opened: mid greys (not black), and a lamp over it that comes on with the explode
  const bayMat = painted(0x8a8d91, { rough: 0.5, metal: 0.25, env: 0.8 });
  const bayDark = painted(0x4c4f54, { rough: 0.7, env: 0.5 });
  const bayLamp = new THREE.PointLight(0xfff1dd, 0, 230, 2);
  bayLamp.position.set(0, 118, -172);
  body.add(bayLamp);
  const bayFrom = body.children.length; // the bay goes in the X-ray: its inner wing hid the brake line and the caliper
  const engine = add(body, box(92, 30, 54, 4), bayMat, 20, 46, -168);
  engine.add(edgesOf(engine.geometry, { opacity: 0.35, width: 1.8 }));
  add(engine, box(70, 6, 40, 2.5), bayDark, 0, 17, 0); // its cover
  add(body, box(136, 44, 4, 1.5), bayDark, 0, 46, -214); // the radiator
  for (const s of [-1, 1]) {
    // inner wings — passe qualité 07/12: their front top corner (y 82 at z −220) pierced the skin where the nose drops,
    // a dark fin between bonnet and wing above the headlamp (20 s); now 71 cm high, back from the nose
    add(body, box(3, 32, 96, 1), bayDark, s * 78, 55, -158);
    add(body, new THREE.CylinderGeometry(7, 8, 30, 24), bayMat, s * 62, 70, -150); // strut towers
  }
  add(body, box(170, 10, 10, 2), bayDark, 0, 90, -108); // the scuttle
  add(body, box(160, 62, 3, 1), bayDark, 0, 60, -110); // the bulkhead
  const bay = body.children.slice(bayFrom).filter((o) => o.isMesh);
  const bayMats = [bayMat, bayDark];

  // the cabin
  const cabin = new THREE.Group();
  body.add(cabin);
  const seatMat = painted(0x4b4d51, { rough: 0.78, env: 0.5 });
  const trimIn = painted(0x3b3d41, { rough: 0.7, env: 0.5 });
  const dashMat = painted(0x26282b, { rough: 0.55, coat: 0.2, env: 0.6 });
  add(cabin, box(176, 3, 260, 1), trimIn, 0, 28, 30); // the floor
  const toe = add(cabin, box(150, 3, 36, 1), trimIn, 0, 40, -100);
  toe.rotation.x = 42 * DEG;
  add(cabin, box(22, 16, 72, 4), trimIn, 0, 40, -38); // the console
  const seat = (x, z, w, rake) => {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    cabin.add(g);
    add(g, box(w, 11, 50, 4.5), seatMat, 0, 40, -2);
    const back = new THREE.Group();
    back.position.set(0, 44, 22);
    back.rotation.x = -rake * DEG;
    g.add(back);
    add(back, box(w, 60, 11, 4.5), seatMat, 0, 30, 4);
    add(back, box(w * 0.5, 17, 10, 4), seatMat, 0, 72, 5);
    return g;
  };
  seat(DRIVER.seat[0], DRIVER.seat[2] - 6, 50, 14);
  seat(-DRIVER.seat[0], DRIVER.seat[2] - 6, 50, 14);
  seat(0, 100, 128, 12);
  add(cabin, box(166, 26, 30, 6), dashMat, 0, 84, -92); // the dashboard
  // the cluster behind the wheel (the alert lamp) and its hood
  const cluster = new THREE.Mesh(new THREE.PlaneGeometry(22, 8), clusterMat());
  cluster.position.set(...DASH.warn);
  cluster.rotation.x = -14 * DEG;
  cabin.add(cluster);
  const hood = add(cabin, box(28, 3, 12, 1.4), dashMat, DASH.warn[0], DASH.warn[1] + 5.4, DASH.warn[2] - 3);
  hood.rotation.x = -8 * DEG;
  // the centre screen (the menu), on its bezel
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(26, 15), screenMat());
  const scr = new THREE.Group();
  scr.position.set(...DASH.screen);
  scr.rotation.set(-12 * DEG, -10 * DEG, 0, "YXZ");
  cabin.add(scr);
  add(scr, box(28, 17, 1.4, 0.7), M.black, 0, 0, -0.8);
  screen.position.z = 0.02;
  scr.add(screen);
  // the steering wheel and its column
  const WHEEL_C = [DRIVER.seat[0], 90, -28];
  const sw = new THREE.Group();
  sw.position.set(...WHEEL_C);
  sw.rotation.x = -25 * DEG;
  cabin.add(sw);
  add(sw, new THREE.TorusGeometry(18.5, 1.9, 14, 64), dashMat);
  add(sw, box(11, 8, 5, 2), dashMat, 0, -1, -1.5);
  for (const a of [0, Math.PI, -Math.PI / 2]) {
    const sp = add(sw, box(15, 3, 1.6, 0.6), dashMat, Math.cos(a) * 10, Math.sin(a) * 10, -1);
    sp.rotation.z = a;
  }
  const col = add(cabin, new THREE.CylinderGeometry(2.6, 3.2, 52, 16), dashMat, WHEEL_C[0], 84, -52);
  col.rotation.x = 65 * DEG;
  add(cabin, box(4, 4, 6, 1), M.black, 0, 125, -36); // the mirror's foot, under the camera
  add(cabin, box(24, 7, 2, 2), M.black, 0, 121, -34);

  // the pedals: solid, light, on their arms — the brake can wear a signal outline
  const pedalMat = painted(0xa8a6a0, { rough: 0.34, metal: 0.45, env: 1 });
  const armMat = painted(0x5a5c60, { rough: 0.5, metal: 0.4, env: 0.8 });
  const brake = new THREE.Group();
  brake.position.set(...PEDALS.brake);
  brake.rotation.x = -18 * DEG;
  cabin.add(brake);
  // passe qualité 07/12: a wide pad (14 × 8.5, an automatic's) under its ribbed rubber, so it reads at 270 px
  const pad = add(brake, box(14, 8.5, 1.6, 0.7), pedalMat);
  const rubberMat = painted(0x26272a, { rough: 0.85, env: 0.3 });
  add(brake, box(12.6, 7.2, 0.7, 0.3), rubberMat, 0, 0, 0.9, false);
  for (let k = 0; k < 5; k++) add(brake, box(11.6, 0.6, 0.5, 0.2), rubberMat, 0, -2.8 + 1.4 * k, 1.35, false); // the ribs
  const markMat = glow(SIGNAL, 1.5);
  // the outline: a rounded ring round the pad, 2.2 cm of stroke, not a slab
  const rrect = (sh, w, h, r) => {
    sh.moveTo(-w / 2 + r, -h / 2);
    sh.lineTo(w / 2 - r, -h / 2);
    sh.absarc(w / 2 - r, -h / 2 + r, r, -Math.PI / 2, 0, false);
    sh.lineTo(w / 2, h / 2 - r);
    sh.absarc(w / 2 - r, h / 2 - r, r, 0, Math.PI / 2, false);
    sh.lineTo(-w / 2 + r, h / 2);
    sh.absarc(-w / 2 + r, h / 2 - r, r, Math.PI / 2, Math.PI, false);
    sh.lineTo(-w / 2, -h / 2 + r);
    sh.absarc(-w / 2 + r, -h / 2 + r, r, Math.PI, 1.5 * Math.PI, false);
    return sh;
  };
  const ring = rrect(new THREE.Shape(), 22.4, 16.8, 4.2);
  const hole = rrect(new THREE.Path(), 18, 12.4, 2.4);
  ring.holes.push(new THREE.Path(hole.getPoints(8).reverse()));
  const mark = new THREE.Mesh(plate(ring, 0.6, { bevel: 0.15, curveSegments: 12 }), markMat);
  mark.position.z = 0;
  brake.add(mark);
  const brakeArm = add(cabin, new THREE.CylinderGeometry(0.9, 0.9, 36, 10), armMat, PEDALS.brake[0], 52, -95);
  brakeArm.rotation.x = -16 * DEG;
  const accel = new THREE.Group();
  accel.position.set(...PEDALS.accel);
  accel.rotation.x = -38 * DEG;
  cabin.add(accel);
  add(accel, box(5.6, 15, 1.4, 0.6), pedalMat);
  add(cabin, new THREE.CylinderGeometry(0.8, 0.8, 30, 10), armMat, PEDALS.accel[0], 50, -97).rotation.x = -8 * DEG;

  // YOU (personnages.js): an adult in a jacket, solid and painted, both hands on the rim, eyes on the road, the right
  // foot flat on the floor AWAY from the pedal. Solid under the X-ray: the glass dummy read as a wooden mannequin.
  const you = makeDriver({ seat: DRIVER.seat, foot: DRIVER.foot, wheel: WHEEL_C, tilt: -25 * DEG, rim: 18.5 });
  const youMats = you.mats;
  cabin.add(you.group);
  A.head = anchor(you.head, 0, 0, 0);

  // the spray
  const spray = makeSpray();
  root.add(spray);

  // the clamp's glint, tweened without allocating
  const DISC_A = new THREE.Color(0xa09e99), DISC_B = new THREE.Color(0xc9c6be);

  // the camera's eye (`seen`): every paint of this car drops to its own grey (rue.js, passe qualité 07/12)
  const eyeMats = [...new Set(fadeAll)].filter((m) => m && m.color);
  for (const m of eyeMats) if (!m.userData.g0) { m.userData.c0 = m.color.clone(); m.userData.g0 = new THREE.Color().setScalar(0.2126 * m.color.r + 0.7152 * m.color.g + 0.0722 * m.color.b); }

  let shownX = -1;
  return {
    root, body, A,
    update(S, time = 0, px = 1000) {
      root.position.z = carZ(S.drive);
      pivot.rotation.x = -S.dive * DIVE.deg * DEG;
      pivot.position.y = -SINK * S.dive;
      const spin = (100 * S.drive) / CAR.wheel;
      const c = clamp01(S.clamp);
      for (let i = 0; i < 4; i++) {
        const w = wheels[i];
        w.spin.rotation.z = w.s * spin;
        w.jawOut.position.z = 3.6 + 0.8 * (1 - c);
        w.padOut.position.z = 2.0 + 0.8 * (1 - c);
      }
      discMat.color.copy(DISC_A).lerp(DISC_B, c);
      discMat.roughness = 0.5 - 0.26 * c;
      // the lights
      const lp = clamp01(S.lamps);
      const solidSkin = S.xray < 0.996;
      const sn = clamp01(S.seen || 0);
      for (const m of eyeMats) m.color.copy(m.userData.c0).lerp(m.userData.g0, sn);
      setGlow(stopMat, 2.6 * lp * (1 - sn));
      for (const m of stops) {
        m.visible = lp > 0.01 && solidSkin;
        if (m.isSprite) m.material.opacity = 0.3 * lp;
      }
      const hd = clamp01(S.headlamps);
      setGlow(lampGlow, 0.15 + 2.05 * hd);
      for (const m of headGlows) {
        m.visible = solidSkin;
        if (m.isSprite) m.material.opacity = 0.12 * hd;
      }
      // the X-ray
      const x = clamp01(S.xray);
      fadeMats(skinMats, 1 - x);
      fadeMats(wheelGhost, 1 - 0.96 * x);
      seamMat.opacity = seamMat.userData.base * (1 - x);
      if (shownX !== x) {
        shownX = x;
        for (const m of skinMeshes) m.visible = x < 0.996;
        for (const m of bay) m.visible = x < 0.996;
      }
      fadeMats(bayMats, 1 - x);
      shellMat.uniforms.uAmount.value = x;
      const dr = clamp01(S.driver) * smooth(0.05, 0.6, x);
      you.group.visible = dr > 0.01;
      fadeMats(youMats, dr);
      // the pedal, the dashboard
      const pm = clamp01(S.pedalMark);
      mark.visible = pm > 0.01;
      setGlow(markMat, 1.8 * pm);
      cluster.material.uniforms.uWarn.value = clamp01(S.warn);
      screen.material.uniforms.uOn.value = clamp01(S.screen);
      screen.material.uniforms.uToggle.value = clamp01(S.toggle);
      // the explode: the cover forward, the bonnet up
      const e = S.explode;
      cover.position.set(EXPLODE.cover[0] * e, EXPLODE.cover[1] * e, EXPLODE.cover[2] * e);
      bonnet.position.set(EXPLODE.bonnet[0] * e, EXPLODE.bonnet[1] * e, EXPLODE.bonnet[2] * e);
      // the lamp stays under the rising bonnet (at explode 0.5 it stood just above its skin: a white blot mid-frame)
      bayLamp.position.y = Math.min(118, 72 + 60 * e);
      bayLamp.intensity = 9000 * smooth(0.3, 1, e);
      brakeLamp.intensity = 5200 * x;
      // the spray
      const sp = clamp01(S.spray);
      spray.visible = sp > 0.01;
      spray.userData.u.uAmount.value = sp;
      spray.userData.u.uTime.value = time;
      spray.userData.u.uPx.value = px;
    },
  };
}
