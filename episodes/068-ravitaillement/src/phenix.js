// DOSSIER 068 — THE PHÉNIX: an Airbus A330 MRTT (A330-200 airframe), SOLID and PAINTED (light grey, matt), true size.
//
//   buildPhenix() → { group, A, update(P, time, px) }
//   group   its own frame (plan.js · PHENIX): origin on the fuselage axis at the wing root, nose −x, its LEFT wing +z.
//           world.js puts it at PHENIX.at and never moves it. The two wing pods are NOT here (model.js builds both):
//           this file stops at the pylons' feet (A.pylonL, A.pylonR), which dip a little into the pods' backs.
//   A       anchors: nose, cockpit, wingL (the left wing half-way out), tipL (the left winglet), pylonL, pylonR (where
//           the pods hang), feed (half-way along the feed line in the left wing), boom (the stowed boom), tail
//   update  P = { skin, shell, feed, flow, flown, mood } — plain numbers, sixteen times a frame: nothing allocated.
//
// THE AIRFRAME IS SMOOTH SKINS (the idiom of L03/L05 avion.js, recopied: spline, skin, foil, lifting; the Airbus nose,
// tail cone, nacelle and cockpit panes as knots in half-widths — the A320's and the A330's noses are the same family):
//   the fuselage loft (Ø 5.64 m, 58.82 m), the belly fairing, the low wing swept 30° with its kink, dihedral and raked
//   winglets, four flap-track canoes a side, two Trent 772B long-duct nacelles on their pylons (polished lips, dark fan
//   faces), the fin, the tailplane, the stowed flying boom under the tail (hinge fairing, tube, its two V ruddervators),
//   the two pod pylons, six dark cockpit panes a side, the cabin windows, the doors' seams, the flaps' hinge lines.
//   skin 1  the paint (the 064's helico idiom): one light grey, matt, three greys in all (paint, polished lips, dark
//           glass/intakes); lit by the key (from above-ahead-left) and, in the shader, by the two lights of this sky:
//           the LOW SUN ahead (warm, on every face turned toward SUN.dir: the nose, the leading edges) and the CLOUD SEA
//           below (warm bounce on every face turned down: the belly and the wings' undersides never go black).
//   skin 0  the same surfaces in glass (asShell, fine ink lines): inside, solid and dark, the wing tanks and the centre
//           tank, and the FEED line (veille): a head of light that runs from the wing root to the left pod with `feed`,
//           then dashes that run the same way with `flow` (≤ 1/7 of their period per frame).
//   shell   doses everything (0: nothing left).
// No shadows cast or received: the key's shadow box is framed on the drogue (fs ≈ 6 m), it would cut a 60 m airframe.
import * as THREE from "three";
import { LineSegments2 } from "three/addons/lines/LineSegments2.js";
import { LineSegmentsGeometry } from "three/addons/lines/LineSegmentsGeometry.js";
import { BRAND } from "@kit/brand.js";
import { solid, glass, asShell, lineMat, lathe, plate } from "@kit/build3d.js";
import { PHENIX, SUN } from "./plan.js";
import { dressSky } from "./habillage.js"; // the far sky: two contrails (habillage)

const DEG = Math.PI / 180;
const clamp01 = (x) => Math.min(1, Math.max(0, x));
const lerp = (a, b, u) => a + (b - a) * u;
const smooth = (a, b, x) => {
  const u = clamp01((x - a) / (b - a));
  return u * u * (3 - 2 * u);
};

/* ───────────────────────────────────────────────────────────── the three greys */
const LIGHT = 0x959ba1; // the Phénix's light grey, matt
const LEAD = 0xd3d6d8; //  polished lips (the nacelles' intakes), the spinners
const DARK = 0x1e2328; //  the panes, the fan faces, the exhausts
const MIDG = 0x5d636a; //  the boom's nozzle, the exhaust sleeves
const SEAM = 0x2b3036;

/* ───────────────────────────────────────────────────────────── the paint
   A matt solid with three lights of its own, all in the shader (one set of uniforms for every paint):
   · uLift   a little of its own colour given back in the shade
   · uBounce the cloud sea's light from BELOW, warm: on every face turned down (world normal), the belly reads
   · uSun    the low sun AHEAD (SUN.dir), warm, on every face that looks at it: the nose and the leading edges glow gold
   · uRim    a faint clear line where the skin turns away from the eye (kept low: the volume reads by its gradient). */
const SUN_DIR = new THREE.Vector3(...SUN.dir).normalize();
const PAINT_U = {
  uLift: { value: 0.04 },
  uRim: { value: 0.16 },
  uRimC: { value: new THREE.Color(BRAND.ink) },
  uBounce: { value: 0.5 },
  uBounceC: { value: new THREE.Color(1.0, 0.84, 0.68) },
  uSun: { value: 0.55 },
  uSunC: { value: new THREE.Color(1.0, 0.72, 0.48) },
  uSunDir: { value: SUN_DIR },
};
function paint(color, o = {}) {
  const m = solid(color, { rough: o.rough ?? 0.56, metal: o.metal ?? 0.05, env: o.env ?? 0.7, double: o.double });
  m.userData.finish = false; // paint, not a machined face
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, PAINT_U);
    sh.vertexShader = sh.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vSdN;")
      .replace("#include <project_vertex>", "#include <project_vertex>\n  vSdN = normalize(mat3(modelMatrix) * objectNormal);");
    sh.fragmentShader = sh.fragmentShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vSdN;\nuniform float uLift, uRim, uBounce, uSun;\nuniform vec3 uRimC, uBounceC, uSunC, uSunDir;")
      .replace(
        "#include <emissivemap_fragment>",
        `#include <emissivemap_fragment>
  vec3 sdN = normalize(vSdN) * (gl_FrontFacing ? 1.0 : -1.0);
  float sdRim = pow(clamp(1.0 - abs(dot(normal, normalize(vViewPosition))), 0.0, 1.0), 3.0);
  float sdUnder = clamp(-sdN.y, 0.0, 1.0);
  float sdSun = pow(clamp(dot(sdN, uSunDir), 0.0, 1.0), 2.0);
  totalEmissiveRadiance += diffuseColor.rgb * (uLift + uBounceC * (uBounce * sdUnder) + uSunC * (uSun * sdSun)) + uRimC * (uRim * sdRim);`,
      );
  };
  m.customProgramCacheKey = () => "sd068-paint";
  return m;
}

/* ───────────────────────────────────────────────────────────── shapes (L05 avion.js l. 61–120, recopied) */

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

/** A skin through rows of points (`rows[i][j]` = [x, y, z]). `wrap`: each row closes on itself. Its normals point OUT
 *  (checked on the middle row against its centroid, or against `inside(p)` for an open patch). */
function skin(rows, { wrap = false, inside = null } = {}) {
  const n = rows[0].length;
  const pos = new Float32Array(rows.length * n * 3);
  rows.forEach((row, i) => row.forEach((p, j) => pos.set(p, (i * n + j) * 3)));
  const index = [];
  for (let i = 0; i < rows.length - 1; i++) {
    for (let j = 0; j < (wrap ? n : n - 1); j++) {
      const a = i * n + j;
      const b = i * n + ((j + 1) % n);
      index.push(a, b, b + n, a, b + n, a + n);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  geo.setIndex(index);
  geo.computeVertexNormals();
  const im = Math.floor(rows.length / 2);
  const mid = rows[im];
  const c = [0, 0, 0];
  for (const p of mid) for (let k = 0; k < 3; k++) c[k] += p[k] / n;
  const nrm = geo.attributes.normal.array;
  let out = 0;
  mid.forEach((p, j) => {
    const q = inside ? inside(p) : c;
    const k = (im * n + j) * 3;
    out += nrm[k] * (p[0] - q[0]) + nrm[k + 1] * (p[1] - q[1]) + nrm[k + 2] * (p[2] - q[2]);
  });
  if (out < 0) {
    for (let t = 0; t < index.length; t += 3) {
      const s = index[t + 1];
      index[t + 1] = index[t + 2];
      index[t + 2] = s;
    }
    geo.setIndex(index);
    geo.computeVertexNormals();
  }
  return geo;
}

const FOIL = 28;
function foil(lead, chord, thick, j) {
  const a = (2 * Math.PI * j) / FOIL;
  const c = Math.cos(a);
  const u = 0.5 - 0.5 * c;
  const t = Math.sin(a) * (0.62 + 0.38 * c) * chord * thick * 0.5;
  return [lead + u * chord, t];
}
/** The upper skin's height over the chord line at a fraction `fr` of the chord. */
function upperT(chord, thick, fr) {
  const a = Math.acos(1 - 2 * clamp01(fr));
  return Math.sin(a) * (0.62 + 0.38 * Math.cos(a)) * chord * thick * 0.5;
}
/** A horizontal lifting surface for one side `s` (+1 left, −1 right): stations along z, closed at the tip. */
function lifting(s, zs, LE, CH, Y, TH) {
  const rows = zs.map((z, i) => {
    const end = i === zs.length - 1;
    const row = [];
    for (let j = 0; j < FOIL; j++) {
      const [x, t] = foil(LE(z), CH(z), TH(z) * (end ? 0.05 : 1), j);
      row.push([x, Y(z) + t, s * z]);
    }
    return row;
  });
  return skin(rows, { wrap: true });
}

// THE AIRBUS SECTION as knots (L05): [distance in half-widths, width, keel, crest] — width in half-widths, keel and crest
// in half-heights about the axis (the A330's section is a circle: half-height = half-width = 2.82 m).
const NOSE = [[0, 0.008, -0.2, -0.13], [0.05, 0.19, -0.4, 0.05], [0.18, 0.37, -0.58, 0.25], [0.4, 0.55, -0.73, 0.45], [0.71, 0.72, -0.85, 0.63], [1.1, 0.86, -0.935, 0.79], [1.56, 0.95, -0.978, 0.9], [2.05, 0.99, -0.996, 0.97], [2.62, 1, -1, 1]];
const TAIL = [[5.6, 1, -1, 1], [4.4, 0.99, -0.94, 1], [3.3, 0.94, -0.77, 0.99], [2.2, 0.84, -0.54, 0.94], [1.25, 0.66, -0.34, 0.82], [0.5, 0.42, -0.18, 0.6], [0.12, 0.24, -0.08, 0.46], [0, 0.12, -0.04, 0.38]];
// The long-duct nacelle (L05's CFM56, the Trent 700's is the same family), normalised: [r / nacelle radius, x / length]
const NAC = [[0.8, 0.12], [0.8, 0.03], [0.84, 0.008], [0.9, -0.002], [0.96, 0.012], [0.995, 0.08], [1, 0.3], [0.99, 0.55], [0.94, 0.78], [0.84, 0.93], [0.74, 0.97], [0.58, 0.975], [0.4, 0.995], [0.14, 1.03], [0, 1.045]];
// The cockpit's panes: [x0, x1 in half-widths from the nose, angle low, angle high (degrees up from the side)]
const PANES = [[0.5, 0.735, 46, 79], [0.745, 0.955, 39, 70], [0.965, 1.17, 36, 64], [1.18, 1.34, 36, 58]]; // narrow posts

export function buildPhenix() {
  const group = new THREE.Group();
  group.name = "phenix";
  const dress = dressSky(); group.add(dress.group); // habillage: drawn at infinity, the group's place does not matter
  const A = {};
  const anchor = (name, x, y, z) => {
    const o = new THREE.Object3D();
    o.position.set(x, y, z);
    group.add(o);
    A[name] = o;
    return o;
  };
  const F = PHENIX;
  const W = F.wing;
  const hw = F.r;
  const HH = F.r;

  /* ── materials: three greys of paint, the X-ray glass, the tanks, the lines ── */
  const paints = [];
  const P_ = (color, o) => {
    const m = paint(color, o);
    paints.push(m);
    return m;
  };
  const body = P_(LIGHT);
  const lip = P_(LEAD, { rough: 0.42, metal: 0.4, env: 0.9 });
  const dark = P_(DARK, { rough: 0.5, metal: 0.08, env: 0.8 }); // matt: a glossy dark pane mirrors the rim light as a green spark
  const mid = P_(MIDG, { rough: 0.45, metal: 0.35 });
  const bodyD = P_(LIGHT, { double: true }); // open lathes (the nacelles' barrels)
  const shellMat = glass(BRAND.ink, { base: 0, rim: 0.3, power: 2.4, edge: 0.5, spec: 0, through: 0.25 });
  const shells = [];
  const tankMat = solid(new THREE.Color(0x6b737b), { rough: 0.6, metal: 0.2, opacity: 0.999 });
  tankMat.transparent = true;
  tankMat.depthWrite = false; // the feed line runs through them: it must show

  const put = (geo, mat, { glassy = true, at = null } = {}) => {
    const mesh = new THREE.Mesh(geo, mat);
    if (at) mesh.position.set(...at);
    group.add(mesh);
    if (glassy) {
      const g = new THREE.Mesh(geo, shellMat);
      if (at) g.position.set(...at);
      g.visible = false;
      group.add(g);
      shells.push(g);
    }
    return mesh;
  };

  /* ── the fuselage: one loft, nose to the APU's cone ── */
  const nose = F.nose;
  const tail = F.tail;
  const knots = [...NOSE.map(([d, ...v]) => [nose + d * hw, ...v]), ...TAIL.map(([d, ...v]) => [tail - d * hw, ...v])];
  const [fw, fk, fc] = [1, 2, 3].map((k) => spline(knots.map((row) => [row[0], row[k]])));
  const section = (x) => {
    const keel = fk(x) * HH;
    const crest = fc(x) * HH;
    return { w: fw(x) * hw, mid: (keel + crest) / 2, hh: (crest - keel) / 2 };
  };
  const onSkin = (x, a, lift = 0) => {
    const s = section(x);
    return [x, s.mid + (s.hh + lift) * Math.sin(a), (s.w + lift) * Math.cos(a)];
  };
  const angleOfY = (x, y) => {
    const s = section(x);
    return Math.asin(Math.max(-1, Math.min(1, (y - s.mid) / s.hh)));
  };
  const sideA = (side, a) => (side > 0 ? a : Math.PI - a);
  const AROUND = 72;
  const ringAt = (x) => Array.from({ length: AROUND }, (_, j) => onSkin(x, (2 * Math.PI * j) / AROUND));
  const xs = [];
  for (let x = nose; x < nose + 2.8 * hw; x += hw / 28) xs.push(x);
  for (let x = nose + 2.8 * hw; x < tail - 5.6 * hw; x += 60) xs.push(x);
  for (let x = tail - 5.6 * hw; x < tail; x += hw / 9) xs.push(x);
  xs.push(tail);
  {
    const tipRing = Array.from({ length: AROUND }, () => [nose - 1, section(nose).mid, 0]); // closed: no hole at the tip
    const hull = skin([tipRing, ...xs.map(ringAt)], { wrap: true });
    // the radome's tip: its first ring is a point, its normals are noise (a black dot) — they look straight ahead
    const nrm = hull.attributes.normal;
    for (let j = 0; j < AROUND; j++) nrm.setXYZ(j, -1, 0, 0);
    put(hull, body);
  }
  // the APU's exhaust, a dark cap on the cone's end
  const apu = section(tail);
  const cap = new THREE.CircleGeometry(apu.w * 0.92, 32).rotateY(Math.PI / 2);
  put(cap, dark, { glassy: false, at: [tail + 0.5, apu.mid, 0] });

  // the belly fairing under the wing box (the A330's long blister)
  const fair = new THREE.SphereGeometry(1, 64, 24).scale(1180, 100, 300);
  put(fair, body, { at: [160, -238, 0] });

  /* ── the wing: 30° at the leading edge, a kink at the engine, dihedral, raked winglets ── */
  const semi = W.semi;
  const tanS = Math.tan(W.sweep * DEG);
  const zk = 1000; // the trailing edge's kink (≈ the engine)
  const LE = (z) => W.rootLE[0] + z * tanS;
  const TEk = W.rootLE[0] + W.rootChord + zk * 0.12;
  const TE = (z) => (z <= zk ? W.rootLE[0] + W.rootChord + z * 0.12 : lerp(TEk, LE(semi) + W.tipChord, (z - zk) / (semi - zk)));
  const CH = (z) => TE(z) - LE(z);
  const WY = (z) => W.rootLE[1] + Math.max(0, z - hw * 0.5) * Math.tan(W.dihedral * DEG);
  const TH = (z) => lerp(0.15, 0.095, z / semi);
  const wingZs = [hw * 0.45, hw, 600, zk, 1400, 1900, 2450, 2800, semi - 20, semi];
  for (const s of [1, -1]) {
    put(lifting(s, wingZs, LE, CH, WY, TH), body);
    // the winglet: ≈ 2.7 m tall, swept back hard, canted out a little, its root blended on the tip
    const rows = [];
    const hs = [-8, 25, 80, 150, 215, 258, W.winglet];
    hs.forEach((h, i) => {
      const end = i === hs.length - 1;
      const lead = LE(semi) + 12 + Math.max(0, h) * 0.95;
      const chord = lerp(W.tipChord - 15, 90, (h + 8) / (W.winglet + 8));
      const row = [];
      for (let j = 0; j < FOIL; j++) {
        const [x, t] = foil(lead, chord, 0.085 * (end ? 0.05 : 1), j);
        row.push([x, WY(semi) + h, s * (semi + Math.max(0, h) * 0.12 + t)]);
      }
      rows.push(row);
    });
    put(skin(rows, { wrap: true }), body);
    // the flap-track canoes, under the trailing edge
    for (const z of [620, 1450, 1950, 2700]) {
      // slim, pointed aft: they run from under the rear spar to well past the trailing edge
      const ch = CH(z);
      const len = lerp(235, 140, z / semi);
      const c = lathe([[0, -len], [7, -0.75 * len], [12, -0.2 * len], [10, 0.4 * len], [4, 0.9 * len], [0, len]], 20).rotateZ(-Math.PI / 2).scale(1, 1.1, 1);
      put(c, body, { at: [TE(z) - 0.05 * ch, WY(z) - upperT(ch, TH(z), 0.7) - 6, s * z] });
    }
  }

  /* ── the engines: two Trent 772B on their pylons (long-duct nacelles, polished lips, dark fan faces) ── */
  const E = F.engines;
  const eLip = LE(E.z) - 420; // the intake lip ≈ 4.2 m ahead of the leading edge
  const eY = WY(E.z) - upperT(CH(E.z), TH(E.z), 0.3) - 30 - E.r; // under the wing, a hand's width of pylon between
  const body10 = NAC.slice(5, 11).map(([r, y]) => [r * E.r, y * E.length]);
  const lipP = NAC.slice(0, 6).map(([r, y]) => [r * E.r, y * E.length]);
  const plugP = NAC.slice(10).map(([r, y]) => [r * E.r * 0.98, y * E.length]);
  const nacGeo = lathe(body10, 72).rotateZ(-Math.PI / 2);
  const lipGeo = lathe(lipP, 72).rotateZ(-Math.PI / 2);
  const plugGeo = lathe(plugP, 48).rotateZ(-Math.PI / 2);
  const fanGeo = new THREE.CircleGeometry(NAC[0][0] * E.r * 1.01, 48).rotateY(-Math.PI / 2);
  const spinGeo = lathe([[0, -40], [16, -22], [30, 8], [0, 8]], 32).rotateZ(-Math.PI / 2);
  const ePyl = [[-120, 0], [200, -6], [470, -2], [610, 20], [640, 40], [560, 80], [380, 84], [150, 82], [10, 62], [-80, 26]]; // its top stays inside the wing
  for (const s of [1, -1]) {
    const at = [eLip, eY, s * E.z];
    put(nacGeo, bodyD, { at });
    put(lipGeo, lip, { at, glassy: false });
    put(plugGeo, mid, { at, glassy: false });
    put(fanGeo, dark, { at: [eLip + NAC[0][1] * E.length, eY, s * E.z], glassy: false });
    put(spinGeo, lip, { at: [eLip + NAC[0][1] * E.length + 2, eY, s * E.z], glassy: false });
    const pg = plate(ePyl.map(([x, y]) => [eLip + 300 + x, eY + E.r - 25 + y]), 40, { bevel: 5 }).translate(0, 0, -20);
    put(pg, body, { at: [0, 0, s * E.z] });
  }

  /* ── the pod pylons (the pods themselves are model.js's): from the wing's underside down into the pod's back ── */
  const pz = F.pods.z;
  const pyY = F.pods.y + F.pods.r; // the pod's top
  const pyW = WY(pz);
  const podPyl = [[F.pods.x - 100, pyY - 22], [F.pods.x + 110, pyY - 22], [F.pods.x + 240, pyW - 8], [F.pods.x + 230, pyW + 6], [LE(pz) + 10, pyW + 8], [F.pods.x - 40, pyY + 40]];
  for (const s of [1, -1]) put(plate(podPyl, 16, { bevel: 3 }).translate(0, 0, s * pz - 8), body);

  /* ── the tail: the fin, the tailplane ── */
  const finY0 = 120;
  const finTop = F.fin.height;
  const finLE = (y) => F.fin.x + (y - 280) * Math.tan(40 * DEG);
  const finCh = (y) => lerp(F.fin.chord, 330, (y - 280) / (finTop - 280));
  {
    const ys = [finY0, 280, 420, 600, 780, 900, finTop - 8, finTop];
    const rows = ys.map((y, i) => {
      const end = i === ys.length - 1;
      const row = [];
      for (let j = 0; j < FOIL; j++) {
        const [x, t] = foil(finLE(y), finCh(y), 0.12 * (end ? 0.05 : 1), j);
        row.push([x, y, t]);
      }
      return row;
    });
    put(skin(rows, { wrap: true }), body);
  }
  const ST = F.stab;
  const stLE = (z) => ST.x + z * Math.tan(33 * DEG);
  const stCH = (z) => lerp(ST.chord + 40, 160, z / ST.semi);
  const stY = (z) => 60 + z * Math.tan(7 * DEG);
  for (const s of [1, -1]) put(lifting(s, [0, 200, 450, 700, 900, ST.semi - 10, ST.semi], stLE, stCH, stY, () => 0.11), body);

  /* ── the flying boom, STOWED under the tail (never used here): its hinge fairing, the tube, the V ruddervators ── */
  const bFrom = new THREE.Vector3(2400, -205, 0);
  const bTo = new THREE.Vector3(3520, -140, 0);
  const bDir = bTo.clone().sub(bFrom);
  const bLen = bDir.length();
  bDir.normalize();
  const bQ = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), bDir);
  put(new THREE.SphereGeometry(1, 40, 16).scale(340, 70, 85), body, { at: [2330, -190, 0] });
  const tubeP = [[0, -10], [26, 0], [24, bLen * 0.62], [17, bLen * 0.66], [15, bLen - 30], [11, bLen]];
  const tube = put(lathe(tubeP, 40).applyQuaternion(bQ), bodyD, { at: bFrom.toArray() });
  void tube;
  const nozz = lathe([[11, 0], [12, 20], [7, 44], [0, 46]], 24).applyQuaternion(bQ);
  put(nozz, mid, { at: bTo.toArray(), glassy: false });
  const rud = plate([[0, 0], [70, 0], [95, 150], [55, 150]], 6, { bevel: 1.5 }).translate(0, 0, -3); // in x–y: chord along x, span along y
  for (const s of [1, -1]) {
    const m = put(rud.clone(), body, { glassy: false });
    const at = bFrom.clone().addScaledVector(bDir, bLen * 0.7);
    m.position.copy(at);
    m.rotateX(Math.PI - s * 40 * DEG); // span down and out: the V under the boom
    m.rotateZ(Math.atan2(bDir.y, bDir.x));
  }

  /* ── the cockpit's six panes a side, the cabin windows, the doors ── */
  const LIFT = 1.2;
  for (const side of [1, -1]) {
    for (const [u0, u1, a0, a1] of PANES) {
      const x0 = nose + u0 * hw;
      const x1 = nose + u1 * hw;
      const lean = 0.04 * hw;
      const rows = [];
      for (let v = 0; v <= 4; v++) {
        const row = [];
        const a = sideA(side, lerp(a0, a1, v / 4) * DEG);
        for (let u = 0; u <= 6; u++) row.push(onSkin(lerp(lerp(x0, x1, u / 6), lerp(x0 + lean, x1 + lean, u / 6), v / 4), a, LIFT));
        rows.push(row);
      }
      put(skin(rows, { inside: (p) => [p[0], section(p[0]).mid, 0] }), dark, { glassy: false });
    }
  }
  const winY = 48;
  const DOORS = [nose + 2.9 * hw, -690, 1030, 2050]; // ≈ the four doors a side (type A, A, I, A)
  const winXs = [];
  for (let x = nose + 3.6 * hw; x < 1900; x += 53) if (DOORS.every((d) => Math.abs(x - d) > 70)) winXs.push(x);
  {
    const shape = new THREE.Shape();
    const [ww, wh, r] = [23, 32, 10];
    shape.moveTo(-ww / 2 + r, -wh / 2);
    shape.lineTo(ww / 2 - r, -wh / 2);
    shape.quadraticCurveTo(ww / 2, -wh / 2, ww / 2, -wh / 2 + r);
    shape.lineTo(ww / 2, wh / 2 - r);
    shape.quadraticCurveTo(ww / 2, wh / 2, ww / 2 - r, wh / 2);
    shape.lineTo(-ww / 2 + r, wh / 2);
    shape.quadraticCurveTo(-ww / 2, wh / 2, -ww / 2, wh / 2 - r);
    shape.lineTo(-ww / 2, -wh / 2 + r);
    shape.quadraticCurveTo(-ww / 2, -wh / 2, -ww / 2 + r, -wh / 2);
    const wins = new THREE.InstancedMesh(new THREE.ShapeGeometry(shape, 4), dark, winXs.length * 2);
    wins.frustumCulled = false;
    const dummy = new THREE.Object3D();
    const Z = new THREE.Vector3(0, 0, 1);
    const n = new THREE.Vector3();
    let k = 0;
    for (const side of [1, -1]) {
      for (const x of winXs) {
        const a = sideA(side, angleOfY(x, winY));
        dummy.position.set(...onSkin(x, a, 0.8));
        dummy.quaternion.setFromUnitVectors(Z, n.set(0, Math.sin(a), Math.cos(a)));
        dummy.updateMatrix();
        wins.setMatrixAt(k++, dummy.matrix);
      }
    }
    group.add(wins);
  }

  /* ── the lines: seams in the paint (doors, flap hinges), ink outlines in the X-ray ── */
  const segs = (polys, color, width) => {
    const pos = [];
    for (const p of polys) for (let i = 0; i < p.length - 1; i++) pos.push(...p[i], ...p[i + 1]);
    const g = new LineSegmentsGeometry();
    g.setPositions(pos);
    const obj = new LineSegments2(g, lineMat(color, width, { opacity: 0 }));
    obj.renderOrder = 2;
    obj.frustumCulled = false;
    group.add(obj);
    return obj;
  };
  const seamP = [];
  const xrayP = [];
  const doorRect = (side, cx, w, h, yc) => {
    const pts = [];
    const r = 18;
    const corners = [[cx + w / 2 - r, yc + h / 2 - r, 0], [cx - w / 2 + r, yc + h / 2 - r, 90], [cx - w / 2 + r, yc - h / 2 + r, 180], [cx + w / 2 - r, yc - h / 2 + r, 270]];
    for (const [qx, qy, a0] of corners) {
      for (let k = 0; k <= 4; k++) {
        const a = (a0 + (k / 4) * 90) * DEG;
        const x = qx + r * Math.cos(a);
        const y = qy + r * Math.sin(a);
        pts.push(onSkin(x, sideA(side, angleOfY(x, y)), 1.5));
      }
    }
    pts.push(pts[0]);
    return pts;
  };
  for (const side of [1, -1]) {
    DOORS.forEach((d, i) => seamP.push(doorRect(side, d, i === 2 ? 76 : 107, i === 2 ? 150 : 193, i === 2 ? 0 : -10)));
    // the flap and aileron hinge line on the upper skin, and the spoilers' front edge
    for (const fr of [0.66, 0.78]) {
      const p = [];
      for (let z = hw + 60; z <= semi - 160; z += 90) p.push([LE(z) + fr * CH(z), WY(z) + upperT(CH(z), TH(z), fr) + 1.5, side * z]);
      seamP.push(p);
    }
    // X-ray: the wing's outline and spars, the tailplane's, the window belt
    const at = (z, fr) => [LE(z) + fr * CH(z), WY(z), side * z];
    xrayP.push([at(hw, 0), at(zk, 0), at(semi, 0), at(semi, 1), at(zk, 1), at(hw, 1)]);
    for (const fr of [0.15, 0.6]) xrayP.push([at(hw + 40, fr), at(zk, fr), at(semi - 60, fr)]);
    const st = (z, fr) => [stLE(z) + fr * stCH(z), stY(z), side * z];
    xrayP.push([st(hw * 0.5, 0), st(ST.semi, 0), st(ST.semi, 1), st(hw * 0.5, 1)]);
    for (const dy of [-26, 26]) {
      const p = [];
      for (let x = nose + 2.6 * hw; x < tail - 2.4 * hw; x += 120) p.push(onSkin(x, sideA(side, angleOfY(x, winY + dy)), 1));
      xrayP.push(p);
    }
  }
  const fn = (y, fr) => [finLE(y) + fr * finCh(y), y, 0];
  xrayP.push([fn(280, 0), fn(finTop, 0), fn(finTop, 1), fn(280, 1)]);
  const seams = segs(seamP, SEAM, 1.8);
  const xLines = segs(xrayP, BRAND.ink, 1.8);

  /* ── inside, seen in the X-ray: the wing tanks, the centre tank (solid, dark) ── */
  const tanks = [];
  for (const s of [1, -1]) {
    const tLE = (z) => LE(z) + 0.15 * CH(z);
    const tCH = (z) => 0.46 * CH(z);
    const tTH = (z) => TH(z) * 1.5;
    const m = new THREE.Mesh(lifting(s, [hw + 20, zk, 1800, 2600, 2700], tLE, tCH, (z) => WY(z) + 2, tTH), tankMat);
    m.visible = false;
    group.add(m);
    tanks.push(m);
  }
  {
    const m = new THREE.Mesh(new THREE.CapsuleGeometry(55, 340, 6, 16).rotateZ(Math.PI / 2).scale(1, 1, 3.4), tankMat);
    m.position.set(90, -205, 0);
    m.visible = false;
    group.add(m);
    tanks.push(m);
  }

  /* ── the feed line (veille): from the wing root along the front spar to the left pylon, down into the pod ── */
  const feedPts = [];
  for (let z = hw + 30; z <= pz - 60; z += 80) feedPts.push(new THREE.Vector3(LE(z) + 0.22 * CH(z), WY(z) + 1, z));
  feedPts.push(new THREE.Vector3(LE(pz) + 0.22 * CH(pz), WY(pz) - 4, pz));
  feedPts.push(new THREE.Vector3(F.pods.x + 40, pyY + 18, pz));
  feedPts.push(new THREE.Vector3(F.pods.x + 40, pyY - 8, pz));
  const feedCurve = new THREE.CatmullRomCurve3(feedPts, false, "centripetal");
  const feedU = {
    uColor: { value: new THREE.Color(BRAND.veille) },
    uAmount: { value: 0 },
    uFeed: { value: 0 },
    uFlow: { value: 0 },
    uPhase: { value: 0 },
  };
  const feedMat = new THREE.ShaderMaterial({
    uniforms: feedU,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor; uniform float uAmount, uFeed, uFlow, uPhase;
      varying vec2 vUv;
      void main() {
        float u = vUv.x;
        // what the head has passed: a steady line; the head itself: a short bright knot that leads it
        float body = 1.0 - smoothstep(uFeed - 0.05, uFeed + 0.004, u); // (edge0 < edge1: ANGLE returns nothing otherwise)
        float dh = (u - uFeed) / 0.03;
        float head = exp(-dh * dh) * smoothstep(0.0, 0.03, uFeed) * (1.0 - smoothstep(0.96, 1.0, uFeed));
        // the fuel running: broad dashes toward the pod
        float d = fract(u * 22.0 - uPhase);
        float dash = smoothstep(0.0, 0.12, d) * (1.0 - smoothstep(0.5, 0.62, d));
        float k = body * (0.75 + 0.9 * uFlow * dash) + head * 1.6;
        if (k * uAmount < 0.002) discard;
        gl_FragColor = vec4(uColor * min(k, 2.6) * uAmount, 1.0);
      }`,
  });
  const feed = new THREE.Mesh(new THREE.TubeGeometry(feedCurve, 160, 7, 8, false), feedMat);
  feed.visible = false;
  feed.renderOrder = 3;
  group.add(feed);

  asShell(shells, 20);
  group.traverse((o) => {
    o.castShadow = false;
    o.receiveShadow = false;
  });

  /* ── anchors ── */
  anchor("nose", nose, -20, 0);
  anchor("cockpit", nose + 0.95 * hw, 150, 0);
  anchor("wingL", LE(1500) + 0.5 * CH(1500), WY(1500) + 20, 1500);
  anchor("tipL", LE(semi) + 150, WY(semi) + 140, semi + 15);
  anchor("pylonL", F.pods.x, pyY, pz);
  anchor("pylonR", F.pods.x, pyY, -pz);
  const fMid = feedCurve.getPointAt(0.5);
  anchor("feed", fMid.x, fMid.y, fMid.z);
  anchor("boom", (bFrom.x + bTo.x) / 2, (bFrom.y + bTo.y) / 2, 0);
  anchor("tail", tail, apu.mid, 0);

  let lastPa = -1;
  let lastXr = -1;
  return {
    group, A,
    update(P, time, px) {
      void px;
      dress.update(P, time, px); // habillage
      const sh = clamp01(P.shell ?? 1);
      const sk = clamp01(P.skin ?? 1);
      group.visible = sh > 0.004;
      if (!group.visible) return;
      /* the paint */
      const pa = sk * clamp01(sh * 3);
      if (pa !== lastPa) {
        lastPa = pa;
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
        seams.material.opacity = 0.42 * pa;
        seams.visible = pa > 0.004;
      }
      /* the X-ray: glass, ink lines, the tanks inside */
      const xr = sh * (1 - sk);
      if (xr !== lastXr) {
        lastXr = xr;
        shellMat.uniforms.uAmount.value = xr;
        for (const g of shells) g.visible = xr > 0.003;
        xLines.material.opacity = 0.55 * xr;
        xLines.visible = xr > 0.004;
        const tk = xr * smooth(0.2, 0.9, 1 - sk);
        tankMat.opacity = 0.92 * tk;
        for (const t of tanks) t.visible = tk > 0.004;
      }
      /* the feed line: a head of light root → pod, then the fuel running */
      const fa = sh * smooth(0.15, 0.85, 1 - sk);
      feedU.uAmount.value = fa;
      feedU.uFeed.value = clamp01(P.feed ?? 0);
      feedU.uFlow.value = clamp01(P.flow ?? 0);
      feedU.uPhase.value = (time ?? 0) * 0.6; // 22 dashes on ≈ 24 m: 0.6 period/s, ≈ 1/40 of a period per frame
      feed.visible = fa > 0.004 && (feedU.uFeed.value > 0.001 || feedU.uFlow.value > 0.001);
    },
  };
}
