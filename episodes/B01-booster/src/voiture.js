// DOSSIER B01 — THE CAR AND THE PLACE. docs/B01-decors.md « voiture.js ».
//
//   buildVoiture() → { group, A, light(stage, on), update(p, time, px) } — world.js calls light() every frame, after setMood
//   group   in plan.js coordinates (the car's frame: origin on the ground under the front axle, nose −x, left +z)
//   A       anchors: bay, starter, flywheel, alternator, earth (the steel lifting eye: THE MASS), cluster, warn, key,
//           exhaust, boot, hand (your right hand: where the booster sits when `lift` is 1), sun, pinion, ring, solenoid
//   update  p = { skin, bonnet, boot, slot, frost, breath, you, lift, dash, warn, key, crank, pinion, idle, street, mood }
//           — sixteen times a frame: nothing allocated.
//
// THE CAR is SOLID and PAINTED: one skin lofted through sections along x (the 011's idea — monotone curves for the
// centre line, the shoulder, the lower edge, the half-width; a tumblehome; arches cut over the wheels — copied, not
// imported, and turned to run along x). The skin is cut on its own grid lines into the body, the bonnet (top rows,
// x −84 → 66, hinged at the windscreen's foot), the windscreen (69 → 152), the side windows, the tailgate and its rear
// screen (x > 300, hinged at the roof's end): every cut is a clean grid line. The headlamps, the grille, the dark
// lower cladding, the tail lamps, the door lines and handles are drawn in the paint's shader (sharp up close, melted
// by fwidth from afar). FROST whitens the faces that look up (the object's normal: it stays on the opened bonnet),
// in soft plates, never in glitter; on the windscreen it grows in ferns from the edges (`frost`).
// `skin` 1 → 0 takes the car to X-ray: the paint fades, the same skin in glass (`asShell`) and fine lines come up;
// the bay's walls and the cabin go, the crankcase and the gearbox turn to glass — the pistons, the crank, the
// flywheel and its 120-tooth ring (teeth in the shader: they melt to grey when they spin fast), the starter and its
// pinion, the alternator, the belt, the head and the lifting eye stay SOLID.
// THE PLACE: frosted asphalt to the horizon (it melts into the dome's horizon air), the kerb and the pavement on the
// right, a low wall beyond, the far kerb; the dome of a cold dawn (068 ciel.js makeDome idiom, without the cloud
// sea: blue-black above, a warm band on the horizon, the LOW SUN — white-warm core, tight halo, soft corona, a trail
// along the horizon; DARK above ≈ 8°: the header lives there); the car's long shadow toward the lens (the sun is
// behind it). The parked cars (`street`): the same skin, frosted, dark windows. YOU: the kit's glass figure, dark
// gloves; your breath and the exhaust's steam are soft puffs lit from behind by the low sun.
import * as THREE from "three";
import { BRAND } from "@kit/brand.js";
import { rng } from "@kit/rng.js";
import { makeFigure } from "@kit/figure.js";
import { makeContact } from "@kit/atmo.js";
import { solid, glow, glass, asShell, setGlow, fatLine, box, cyl, lathe, plate, anchor, mergeGeometries, placed } from "@kit/build3d.js";
import { DEG, CAR, ENGINE, DASH, STREET, SUN, EXHAUST, YOU, BOOT, BOOSTER } from "./plan.js";
import { dressRue } from "./habillage.js";

const INK = new THREE.Color(BRAND.ink);
const SIGNAL = new THREE.Color(BRAND.signal);
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const clamp01 = (x) => Math.min(1, Math.max(0, x));
const mix = (a, b, u) => a + (b - a) * u;
const smooth = (a, b, x) => {
  const u = clamp01((x - a) / (b - a));
  return u * u * (3 - 2 * u);
};
const g = (x) => (+x).toFixed(6); // a number written into GLSL
const grey = (v) => new THREE.Color(v, v, v * 1.02); // linear values
const SUN_DIR = V(...SUN.dir).normalize();
const FPS = 30;
const STUDIO = { key: 2.5, hemi: 0.22, fill: 0.2, env: 0.55 }; // kit/lib/stage.js's own
const DAWN = { key: 0.7, hemi: 0.26, fill: 0.04, env: 0.2, rim: 0.25 }; // hemi: the sky from above, the gradient down the flanks //  the frost dawn: a cold sky, the low sun behind
// qualité 10/12: the grade of the car set — deeper blacks, franker lights (the house grade is 1.16 / 0.36 / 0.22)
const DAWN_GRADE = { contrast: 1.3, pivot: 0.34, vignette: 0.3 };
const SUN_I = 2.9; //                        the low sun's light (warm, from SUN.dir)
const SUN_AIM = new THREE.Vector3(110, 50, 0); // what its shadow box stands around (the car)
const SUN_REACH = 4000;
const SUN_U = new THREE.Vector3().crossVectors(new THREE.Vector3(...SUN.dir).normalize(), new THREE.Vector3(0, 1, 0)).normalize();
const SUN_V = new THREE.Vector3().crossVectors(SUN_U, new THREE.Vector3(...SUN.dir).normalize()).normalize();
const SUN_DISC = Array.from({ length: 16 }, (_, k) => { // the same 16 points every frame
  const r = Math.sqrt((k + 0.5) / 16) * SUN_REACH * Math.tan(0.8 * Math.PI / 180);
  const a = k * 2.399963;
  return [r * Math.cos(a), r * Math.sin(a)];
});
const SHUTTER = 0.5 / FPS; // the stage's shutter: what one frame's samples cover (s)

/* ───────────────────────────────────────────────────────────── the body: sections along x */

/** A smooth function through [x, value] points (a monotone cubic: it never overshoots between two of them). 011's. */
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

const NOSE = CAR.nose;
const TAIL = CAR.tail;
const WB = CAR.wheelbase;
const WR = CAR.wheelR;
const ARCH = 36; // the radius of a wheel arch
const HINGE = [CAR.bonnet.hinge[0], 97.4, 0]; // the bonnet's hinge, on the skin at the windscreen's foot
const GATE_X = 300; // the tailgate's hinge, at the roof's end

// A short bonnet, a raked screen, a long roof, a steep hatch: the centre line, the shoulder (wing tops, waist), the
// lower edge, the half-width. A compact five-door, ≈ 4.25 m, 1.46 m high.
const TOP = curve([[-88, 50], [-87.6, 57], [-86.8, 64], [-85.4, 70], [-83.4, 74.5], [-80, 78.2], [-72, 82.8], [-56, 87.4], [-30, 92.2], [0, 94.4], [30, 96], [50, 96.9], [66, 97.6], [69, 99.6], [90, 109.4], [110, 119.6], [132, 130.2], [152, 139], [166, 143], [190, 145.6], [225, 146], [262, 144.2], [288, 140.6], [300, 137.6], [308, 132.5], [316, 123.5], [322, 113.5], [327, 104], [331, 96], [334, 88], [335.8, 79], [336.7, 69], [337, 60]]);
const SH = curve([[-88, 50], [-87.6, 54], [-86.8, 60], [-85.4, 66], [-83.4, 71], [-80, 75.6], [-72, 80.8], [-56, 86], [-30, 91], [0, 92], [40, 92.4], [66, 92.7], [110, 94], [160, 95.8], [220, 98.2], [280, 101], [305, 102], [318, 101], [326, 97.5], [331, 93.5], [334, 86.5], [335.8, 77.5], [336.7, 68], [337, 60]]);
const BOT = curve([[-88, 50], [-87.6, 44], [-86.6, 37], [-85, 31], [-82, 26.5], [-76, 23], [-62, 21], [-40, 20], [300, 20.5], [318, 23], [328, 28], [333, 35], [335.6, 44], [336.7, 53], [337, 60]]);
const WID = curve([[-88, 52], [-87.6, 62], [-86.8, 70], [-85.4, 76.5], [-83.4, 80.5], [-80, 83.5], [-72, 86.2], [-56, 87.8], [-30, 88.7], [20, 89], [240, 89], [290, 88.2], [310, 86.8], [322, 84.5], [330, 81], [334, 76.5], [335.8, 71], [336.7, 64], [337, 56]]);

// one half section, from the lower edge to the centre line: the flank · the side glass · the rail (pillars) · the top
const NF = 9;
const NG = 6;
const NR = 5;
const NT = 7;
const ROWS = NF + NG + NR + NT;
const R_SH = NF - 1; //  the row of the shoulder
const R_P1 = R_SH + NG; // …of the top of the side glass
const R_P2 = R_P1 + NR; // …of the edge of the top (bonnet, screen, roof, hatch)
const R_TOP = ROWS - 1; // …of the centre line
const C = 2 * ROWS - 1; //  a full section: right sill → centre → left sill

/** How high the body is cut away over a wheel (−1: not over one). */
function archOver(x) {
  let y = -1;
  for (const xc of [0, WB]) {
    const d = Math.abs(x - xc);
    if (d <= ARCH) y = Math.max(y, WR + Math.sqrt(ARCH * ARCH - d * d));
  }
  return y;
}

/** The half section at `x`: ROWS points [lateral, y] into `out`. 011's, the car along x. */
function half(x, out) {
  const w = WID(x);
  const hb = SH(x);
  const top = Math.max(TOP(x), hb);
  const bot = Math.min(BOT(x), hb);
  const low = Math.min(hb, Math.max(bot, archOver(x)));
  for (let i = 0; i < NF; i++) {
    const y = mix(low, hb, i / (NF - 1));
    const a = clamp01((y - bot) / Math.max(1, hb - bot));
    const f = a < 0.5 ? 1 - 0.07 * (1 - a / 0.5) ** 2 : 1 - 0.02 * ((a - 0.5) / 0.5) ** 2; // tucked in at the sill
    out[i * 2] = w * f;
    out[i * 2 + 1] = y;
  }
  const rise = top - hb;
  const gg = smooth(6, 34, rise); // 0: a bonnet, a deck · 1: the cabin
  const xs = w * 0.98;
  const xr = xs - (0.26 * rise + 4); // the tumblehome
  const p1x = mix(xs, xr + 1, gg);
  const p1y = mix(hb, top - 9, gg);
  const p2x = Math.max(0, xr - mix(7, 10, gg));
  const p2y = top - mix(0.42 * rise, 2.4, gg);
  const kx = p1x - mix(2.5, 1.5, gg);
  const ky = p2y - mix(0.7, 0.9, gg) * Math.min(1, rise / 2);
  let o = NF * 2;
  for (let i = 1; i <= NG; i++, o += 2) {
    const u = i / NG;
    out[o] = mix(xs, p1x, u) + 1.4 * gg * Math.sin(Math.PI * u);
    out[o + 1] = mix(hb, p1y, u);
  }
  for (let i = 1; i <= NR; i++, o += 2) {
    const u = i / NR;
    const v = 1 - u;
    out[o] = v * v * p1x + 2 * u * v * kx + u * u * p2x;
    out[o + 1] = v * v * p1y + 2 * u * v * ky + u * u * p2y;
  }
  for (let i = 1; i <= NT; i++, o += 2) {
    const u = i / NT;
    out[o] = p2x * (1 - u);
    out[o + 1] = p2y + (top - p2y) * (1 - (1 - u) * (1 - u));
  }
}

/** Where the sections are cut: fine at both ends, on the circle of each arch, every 4 cm elsewhere, and on every cut. */
function stations() {
  const xs = [];
  for (const d of [0, 0.4, 1.2, 2.6, 4.6, 7, 10]) xs.push(NOSE + d, TAIL - d);
  for (let x = NOSE + 13; x < TAIL - 12; x += 4) xs.push(x);
  for (const xc of [0, WB]) {
    for (let i = 0; i <= 28; i++) xs.push(xc + ARCH * Math.cos((Math.PI * i) / 28));
    xs.push(xc - ARCH - 0.6, xc + ARCH + 0.6);
  }
  xs.push(-84, 66, 69, 72, 76, 152, 158, 163, 166, 254, 282, 300, 303, 324);
  xs.sort((a, b) => a - b);
  const out = [];
  for (const x of xs) if (!out.length || x - out.at(-1) > 0.05) out.push(x);
  return out;
}

const XS = stations();
const S = XS.length;
const rowOf = (j) => (j <= R_TOP ? j : 2 * R_TOP - j);
const GP = new Float32Array(S * C * 3); // every point of the skin
const EDGE = new Float32Array(S * C); //   how far (cm) a point of the windscreen is from its edge
{
  const sec = new Float32Array(ROWS * 2);
  for (let i = 0; i < S; i++) {
    const x = XS[i];
    half(x, sec);
    for (let j = 0; j < C; j++) {
      const r = rowOf(j);
      const sg = j < R_TOP ? -1 : 1;
      const k = i * C + j;
      GP[k * 3] = x;
      GP[k * 3 + 1] = sec[r * 2 + 1];
      GP[k * 3 + 2] = sg * sec[r * 2];
      EDGE[k] = Math.min(sec[R_P2 * 2] - sec[r * 2], (x - 69) * 1.1, (152 - x) * 1.1);
    }
  }
}

const K = { BODY: 0, BONNET: 1, SCREEN: 2, SIDE: 3, GATE: 4, REAR: 5 };
function classOf(xm, band) {
  if (band >= R_P2) {
    if (xm > -84 && xm < 66) return K.BONNET;
    if (xm > 69 && xm < 152) return K.SCREEN;
    if (xm > GATE_X) return xm > 303 && xm < 324 ? K.REAR : K.GATE;
    return K.BODY;
  }
  if (band >= R_SH && band < R_P1 && ((xm > 76 && xm < 158) || (xm > 166 && xm < 282))) return K.SIDE;
  return K.BODY;
}

/** The quads of one class, as one smooth geometry (its points moved by −`off`). */
function patch(cls, off = [0, 0, 0]) {
  const map = new Int32Array(S * C).fill(-1);
  const pos = [];
  const edge = [];
  const idx = [];
  const vert = (i, j) => {
    const k = i * C + j;
    if (map[k] < 0) {
      map[k] = pos.length / 3;
      pos.push(GP[k * 3] - off[0], GP[k * 3 + 1] - off[1], GP[k * 3 + 2] - off[2]);
      edge.push(EDGE[k]);
    }
    return map[k];
  };
  for (let i = 0; i < S - 1; i++) {
    const xm = (XS[i] + XS[i + 1]) / 2;
    for (let j = 0; j < C - 1; j++) {
      if (classOf(xm, Math.min(rowOf(j), rowOf(j + 1))) !== cls) continue;
      const a = vert(i, j);
      const b = vert(i + 1, j);
      const c = vert(i + 1, j + 1);
      const d = vert(i, j + 1);
      idx.push(a, d, c, a, c, b); // outward
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute("aEdge", new THREE.Float32BufferAttribute(edge, 1));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  return geo;
}

/** A line along one row of the skin, on one side, between two stations — lifted a hair off the skin. */
function rowLine(row, sg, x0, x1, off = [0, 0, 0]) {
  const j = sg < 0 ? row : 2 * R_TOP - row;
  const pts = [];
  for (let i = 0; i < S; i++) {
    if (XS[i] < x0 - 0.01 || XS[i] > x1 + 0.01) continue;
    const k = (i * C + j) * 3;
    pts.push([GP[k] - off[0], GP[k + 1] + 0.15 - off[1], GP[k + 2] + sg * 0.35 - off[2]]);
  }
  return pts;
}
/** A line across the skin at the station nearest `x`, from column j0 to j1. */
function crossLine(x, j0, j1, off = [0, 0, 0]) {
  let i = 0;
  while (i < S - 1 && Math.abs(XS[i + 1] - x) < Math.abs(XS[i] - x)) i++;
  const pts = [];
  for (let j = j0; j <= j1; j++) {
    const k = (i * C + j) * 3;
    const out = j < R_TOP ? -1 : j > R_TOP ? 1 : 0;
    pts.push([GP[k] - off[0], GP[k + 1] + 0.2 - off[1], GP[k + 2] + out * 0.3 - off[2]]);
  }
  return pts;
}

/* ───────────────────────────────────────────────────────────── shaders: noise, the sky's air */

const NOISE_GLSL = /* glsl */ `
  float sdH21(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
  float sdVn(vec2 p) {
    vec2 i = floor(p); vec2 f = fract(p); f = f * f * (3.0 - 2.0 * f);
    return mix(mix(sdH21(i), sdH21(i + vec2(1.0, 0.0)), f.x), mix(sdH21(i + vec2(0.0, 1.0)), sdH21(i + vec2(1.0, 1.0)), f.x), f.y);
  }
  // fbm whose octaves melt to their mean before their step falls under a pixel (fp: a pixel, in first-octave cells)
  float sdFbm(vec2 p, float fp) {
    float n = 0.0, w = 0.5, f = 1.0, tot = 0.0;
    for (int k = 0; k < 4; k++) {
      float keep = 1.0 - smoothstep(0.25, 0.6, fp * f);
      n += w * mix(0.5, sdVn(p + float(k) * 17.31), keep);
      tot += w; w *= 0.5; f *= 2.03;
      p = mat2(0.8, -0.6, 0.6, 0.8) * p * 2.03;
    }
    return n / tot;
  }
  float sdBox(vec2 p, vec2 b, float r) { vec2 q = abs(p) - b + r; return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r; }
  float sdFill(float d) { float w = max(fwidth(d), 1e-4); return 1.0 - smoothstep(-w, w, d); }`;

// The dawn air (068 ciel.js makeDome, without the cloud sea): blue-black overhead, a warm band on the horizon, the low
// sun's halo and its trail. `sdAir(d)` is the sky (and, under the horizon, the haze the far road melts into).
const SKY_GLSL = /* glsl */ `
  uniform vec3 uSun; uniform vec3 uInk;
  vec3 sdAir(vec3 d) {
    float e = asin(clamp(d.y, -1.0, 1.0)) / ${g(DEG)};
    float s = acos(clamp(dot(d, uSun), -1.0, 1.0)) / ${g(DEG)};
    vec2 sxz = normalize(uSun.xz);
    vec2 dxz = d.xz / max(length(d.xz), 1e-4);
    float toward = dot(dxz, sxz);
    float side = 0.5 + 0.5 * toward;
    float daz = acos(clamp(toward, -1.0, 1.0)) / ${g(DEG)};
    float ec = max(e, 0.0);
    // qualité 10/12: a real dawn dome — night blue overhead, a paler cold blue lower down, and on the horizon the
    // amber band, hottest under the sun, turning to a dusty rose on the far side of the sky
    vec3 zen = vec3(0.006, 0.011, 0.032);
    vec3 low = vec3(0.034, 0.058, 0.125);
    vec3 sky = mix(zen, low, exp(-ec / 16.0));
    vec3 amber = vec3(0.64, 0.27, 0.065);
    vec3 rose = vec3(0.075, 0.052, 0.07);
    vec3 band = mix(rose, amber, side * side * side) + amber * 0.45 * exp(-daz / 42.0);
    sky += band * (0.6 * exp(-ec / 3.0) + 0.4 * exp(-ec / 10.0));
    sky += amber * 0.06 * exp(-s / 18.0) * exp(-ec / 14.0);
    return sky;
  }
  vec3 sdVeil(vec3 d) {
    float e = asin(clamp(d.y, -1.0, 1.0)) / ${g(DEG)};
    float s = acos(clamp(dot(d, uSun), -1.0, 1.0)) / ${g(DEG)};
    vec2 sxz = normalize(uSun.xz);
    vec2 dxz = d.xz / max(length(d.xz), 1e-4);
    float daz = acos(clamp(dot(dxz, sxz), -1.0, 1.0)) / ${g(DEG)};
    vec3 warm = uInk * vec3(1.0, 0.86, 0.7);
    float halo = 2.4 * exp(-(s / 0.55) * (s / 0.55)) + 0.55 * exp(-s / 1.5) + 0.16 * exp(-s / 5.0) + 0.02 * exp(-s / 12.0);
    float trail = 0.2 * exp(-daz / 26.0) * exp(-abs(e - 0.6) / 1.5) + 0.03 * exp(-daz / 55.0) * exp(-abs(e) / 3.0);
    return warm * (halo + trail);
  }`;

function makeDome() {
  const mat = new THREE.ShaderMaterial({
    uniforms: { uSun: { value: SUN_DIR }, uInk: { value: INK } },
    depthWrite: false,
    side: THREE.BackSide,
    fog: false,
    vertexShader: /* glsl */ `
      varying vec3 vDir;
      void main() {
        vDir = position; // the dome follows the eye: always behind everything, the horizon level
        vec4 p = projectionMatrix * vec4(mat3(viewMatrix) * position * 1000.0, 1.0);
        gl_Position = vec4(p.xy, p.w * 0.99995, p.w);
      }`,
    fragmentShader: /* glsl */ `
      ${SKY_GLSL}
      varying vec3 vDir;
      void main() {
        vec3 d = normalize(vDir);
        gl_FragColor = vec4(sdAir(d) + sdVeil(d), 1.0);
      }`,
  });
  const dome = new THREE.Mesh(new THREE.SphereGeometry(1, 96, 64), mat);
  dome.frustumCulled = false;
  dome.renderOrder = -20;
  return dome;
}

/* ───────────────────────────────────────────────────────────── materials of our own */

/** Anything that can fade: its own materials, their base opacity kept. */
function fadeMat(mat, a) {
  const base = mat.userData.base ?? 1;
  mat.opacity = base * a;
  const tr = mat.userData.transparent || a < 0.999;
  if (mat.transparent !== tr) {
    mat.transparent = tr;
    mat.needsUpdate = true;
  }
  mat.depthWrite = (mat.userData.depthWrite ?? true) && a > 0.55;
}

/**
 * A lit solid that frosts. `kind` 0: an object — the frost whitens the faces that look up (object normal), in soft
 * plates; `part` says which details its shader draws (0 the body: lamps, grille, cladding, door lines, handles, tail
 * lamps · 1 the bonnet: none · 2 the tailgate: tail lamps · 3 none). `kind` 1: the road — asphalt, its grain, frost
 * patches, the low sun's sheen. Both melt into the horizon's air with distance (they ignore the stage's fog).
 */
function frostMat(color, { rough = 0.62, metal = 0, env = 0.7, part = 3, kind = 0, offset = [0, 0, 0], double = false, frostK = 1, sky = 0, coat = 0, coatRough = 0.2 } = {}) {
  const mat = solid(color, { rough, metal, env, double, coat, coatRough });
  mat.fog = false;
  mat.userData.finish = false; // paint, stone, asphalt: no machining grain
  const u = {
    uFrost: { value: 0 }, uFrostK: { value: frostK }, uPart: { value: part }, uKind: { value: kind },
    uOffset: { value: V(...offset) }, uSun: { value: SUN_DIR }, uInk: { value: INK }, uSky: { value: sky }, uLamp: { value: 0 },
  };
  mat.userData.u = u;
  mat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, u);
    sh.vertexShader = sh.vertexShader
      .replace("#include <common>", "#include <common>\nuniform vec3 uOffset; varying vec3 vOP; varying vec3 vON; varying vec3 vWP;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvOP = position + uOffset; vON = normal; vWP = (modelMatrix * vec4(transformed, 1.0)).xyz;");
    sh.fragmentShader = sh.fragmentShader
      .replace(
        "#include <common>",
        `#include <common>
        uniform float uFrost, uFrostK, uPart, uKind, uSky, uLamp; varying vec3 vOP; varying vec3 vON; varying vec3 vWP;
        ${NOISE_GLSL}
        ${SKY_GLSL}`,
      )
      .replace(
        "#include <color_fragment>",
        `#include <color_fragment>
        float frAmt = 0.0; float glossAmt = 0.0; float lampOn = 0.0;
        if (uKind > 2.5) {
          // the hedge (qualité 10/12): dark clipped leaves in clumps, rime on their tips and thick on the top
          vec3 hp = vWP;
          float clump = sdFbm(hp.xy * 0.09 + hp.z * 0.05, length(fwidth(hp.xy * 0.09)));
          float leaf = sdFbm(hp.xy * 0.7 + hp.z * 0.3 + 4.1, length(fwidth(hp.xy * 0.7)));
          diffuseColor.rgb = vec3(0.012, 0.022, 0.012) * (0.45 + 1.1 * leaf) * (0.6 + 0.8 * clump);
          float top = smoothstep(0.2, 0.8, vON.y);
          frAmt = clamp(uFrost * uFrostK * (0.25 * smoothstep(0.5, 0.75, leaf) + 0.8 * top * (0.5 + 0.6 * clump)), 0.0, 1.0);
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.42, 0.45, 0.5) * (0.7 + 0.4 * leaf), frAmt * 0.8);
        } else if (uKind > 1.5) {
          // the gardens beyond the wall (qualité 10/12): dark winter grass, white with rime — the frost reads at a glance
          vec2 q = vWP.xz;
          float big = sdFbm(q * 0.003, length(fwidth(q * 0.003)));
          float tuft = sdFbm(q * 0.25 + 1.3, length(fwidth(q * 0.25)));
          float blade = sdFbm(q * 1.6, length(fwidth(q * 1.6)));
          diffuseColor.rgb = vec3(0.016, 0.024, 0.014) * (0.6 + 0.8 * blade);
          frAmt = clamp(uFrost * uFrostK * (0.55 + 0.6 * big) + 0.45 * (tuft - 0.5) + 0.25 * (blade - 0.5), 0.0, 1.0);
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.3, 0.32, 0.36) * (0.75 + 0.45 * blade), frAmt * 0.85);
        } else if (uKind > 0.5) {
          // the road: asphalt, its aggregate, frost patches (≈ 2.5 m and ≈ 20 cm), never glitter
          vec2 q = vWP.xz;
          float big = sdFbm(q * 0.004, length(fwidth(q * 0.004)));
          float mid = sdFbm(q * 0.05 + 3.7, length(fwidth(q * 0.05)));
          float grain = sdFbm(q * 0.8, length(fwidth(q * 0.8)));
          frAmt = clamp(uFrost * uFrostK * (0.3 + 1.0 * big) + 0.5 * (mid - 0.5), 0.0, 1.0);
          // qualité 10/12: the tracks of the cars that already left — two dark bands down the lane, rime between them
          float tw = max(fwidth(q.y), 0.5);
          float tr = 0.0;
          for (int k = 0; k < 4; k++) {
            float zc = k == 0 ? 318.0 : (k == 1 ? 468.0 : (k == 2 ? 548.0 : 698.0));
            tr = max(tr, 1.0 - smoothstep(9.0 - tw, 13.0 + tw + 6.0 * mid, abs(q.y - zc + 6.0 * sin(q.x * 0.0011))));
          }
          frAmt *= 1.0 - 0.85 * tr * step(-112.0, q.y) * step(q.y, 760.0);
          diffuseColor.rgb *= 0.7 + 0.6 * grain;
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.085, 0.092, 0.11) * (0.8 + 0.4 * grain), frAmt * 0.85);
        } else {
          vec3 P = vOP; float az = abs(P.z);
          float dark = 0.0; float chrome = 0.0;
          if (uPart < 0.5) {
            dark = max(dark, 0.9 * (1.0 - smoothstep(25.0, 25.6, P.y))); // the lower cladding: bumpers, sills
            float lamp = sdFill(sdBox(vec2(az - 62.0, P.y - 73.6 + 0.08 * (az - 62.0)), vec2(16.0, 4.2), 3.0)) * (1.0 - smoothstep(-70.0, -66.0, P.x));
            dark = max(dark, lamp); glossAmt = max(glossAmt, lamp);
            lampOn = lamp; // retouche vendeur 10/12: the headlamps light when the engine catches (uLamp = idle)
            chrome = max(chrome, lamp * sdFill(length(vec2(az - 51.5, P.y - 73.8)) - 2.3)) ;
            chrome = max(chrome, lamp * 0.6 * sdFill(abs(length(vec2(az - 66.0, P.y - 73.2)) - 2.6) - 0.35));
            float front = 1.0 - smoothstep(-82.5, -79.5, P.x);
            dark = max(dark, front * sdFill(sdBox(vec2(P.z, P.y - 67.2), vec2(27.0, 2.4), 1.2)));
            dark = max(dark, front * sdFill(sdBox(vec2(P.z, P.y - 41.0), vec2(45.0, 7.0), 3.0)));
            float side = smoothstep(62.0, 72.0, az) * step(P.y, 99.0) * step(26.0, P.y);
            float lines = sdFill(abs(P.x - 72.0) - 0.22) + sdFill(abs(P.x - 163.0) - 0.22) + sdFill(abs(P.x - 254.0) - 0.22);
            lines += sdFill(sdBox(vec2(P.x - 140.0, P.y - 89.0), vec2(5.5, 1.0), 0.9)) + sdFill(sdBox(vec2(P.x - 232.0, P.y - 90.5), vec2(5.5, 1.0), 0.9));
            dark = max(dark, 0.85 * side * clamp(lines, 0.0, 1.0));
          }
          if (uPart < 0.5 || (uPart > 1.5 && uPart < 2.5)) {
            float tl = sdFill(sdBox(vec2(az - 71.0, P.y - 92.0), vec2(13.0, 4.6), 2.4)) * smoothstep(323.0, 327.0, P.x);
            dark = max(dark, 0.94 * tl); glossAmt = max(glossAmt, tl);
          }
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.012, 0.013, 0.015), dark);
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.32, 0.32, 0.33), chrome);
          // the frost (qualité 10/12): a thin rime over every face that looks up — the paint shows through it — and
          // thick crystalline plates on it, feathered by veins; never a uniform veil
          float up = smoothstep(0.32, 0.85, vON.y);
          vec2 q = P.xz + P.y * 0.3;
          float nz = sdFbm(q * 0.06, length(fwidth(q * 0.06)));
          vec2 qc = P.xz * 0.55 + P.y * 0.2;
          float cr = sdFbm(qc, length(fwidth(qc)));
          float fern = 1.0 - abs(2.0 * cr - 1.0);
          vec2 qv = P.xz * 2.3 + P.y * 0.7 + 9.3;
          float cv = sdFbm(qv, length(fwidth(qv)));
          float vein = 1.0 - abs(2.0 * cv - 1.0);
          float plate = smoothstep(0.4, 0.62, nz + 0.22 * fern - 0.1);
          frAmt = clamp(uFrost * uFrostK * up * (0.32 + 0.8 * plate), 0.0, 1.0) * (1.0 - 0.55 * glossAmt);
          vec3 rime = vec3(0.76, 0.8, 0.87) * (0.7 + 0.3 * fern) * (0.82 + 0.3 * vein * vein);
          diffuseColor.rgb = mix(diffuseColor.rgb, rime, frAmt * 0.86);
        }`,
      )
      .replace(
        "#include <roughnessmap_fragment>",
        `#include <roughnessmap_fragment>
        roughnessFactor = mix(roughnessFactor, 0.12, glossAmt);
        roughnessFactor = mix(roughnessFactor, 0.93, frAmt);`,
      )
      .replace(
        "#include <lights_physical_fragment>",
        `#include <lights_physical_fragment>
        #ifdef USE_CLEARCOAT
        material.clearcoat *= 1.0 - 0.9 * frAmt; // the varnish under the rime does not shine
        #endif`,
      )
      .replace(
        "#include <fog_fragment>",
        `{
          vec3 toP = vWP - cameraPosition; float dist = length(toP); vec3 dd = toP / max(dist, 1e-3);
          if (uKind > 0.5) {
            // the frosted road toward the low sun: a sheen, forward-scattered (soft, never sparks)
            float gl = pow(clamp(dot(reflect(dd, vec3(0.0, 1.0, 0.0)), uSun), 0.0, 1.0), 26.0);
            float rimeK = uKind > 2.5 ? 0.25 : (uKind > 1.5 ? 0.6 : 1.0); // the grass and the hedge: a duller sheen than the glazed asphalt
            gl_FragColor.rgb += uInk * vec3(1.0, 0.82, 0.62) * gl * (0.02 + 0.2 * frAmt * frAmt) * rimeK; // a path of light toward the sun, broken by the rime's patches
            // the rime's crystals: one cell in eight is a tilted facet that flashes when it mirrors the low sun. Only
            // where a cell spans ≥ 3 px (melted to nothing further out: no sub-pixel twinkle) and under the bloom
            vec2 gc = vWP.xz * 1.1; vec2 gi = floor(gc);
            float h1 = sdH21(gi); float h2 = sdH21(gi + 7.7); float h3 = sdH21(gi + 3.1);
            float vis = 1.0 - smoothstep(0.18, 0.34, length(fwidth(gc)));
            vec3 nG = normalize(vec3(h1 - 0.5, 1.6, h2 - 0.5));
            float spark = pow(clamp(dot(reflect(dd, nG), uSun), 0.0, 1.0), 220.0) * step(0.87, h3)
                        * (1.0 - smoothstep(0.18, 0.34, length(fract(gc) - 0.5)));
            gl_FragColor.rgb += vec3(1.0, 0.9, 0.76) * spark * vis * frAmt * 1.6 * rimeK;
          } else if (uSky > 0.0) {
            // the paint mirrors the dawn: dark sky on its top, the warm band and the sun's halo on its grazing edges, the
            // horizon line across the doors (qualité 10/12: a varnish — stronger, it is what says « car paint »), dulled
            // where the frost is thick
            vec3 nV = normalize(normal); vec3 vV = normalize(vViewPosition);
            float ndv = clamp(dot(nV, vV), 0.0, 1.0);
            vec3 rW = normalize((vec4(reflect(-vV, nV), 0.0) * viewMatrix).xyz);
            float F = 0.05 + 0.6 * pow(1.0 - ndv, 4.0);
            vec3 sk = min(sdAir(rW) + 0.3 * sdVeil(rW), vec3(0.75)) * smoothstep(-0.05, 0.02, rW.y); // the sun's core held under the bloom
            sk += vec3(0.004, 0.0045, 0.005) * (1.0 - smoothstep(-0.05, 0.02, rW.y)); // under the horizon: the dark street
            gl_FragColor.rgb += sk * F * uSky * (1.0 - 0.85 * frAmt) * (1.0 + 0.6 * glossAmt);
            // the frost on the paint, toward the low sun: a soft forward sheen (the rime catching the light)
            vec3 nW = normalize((vec4(nV, 0.0) * viewMatrix).xyz);
            float fs = pow(clamp(dot(reflect(dd, nW), uSun), 0.0, 1.0), 6.0);
            gl_FragColor.rgb += uInk * vec3(1.0, 0.84, 0.66) * fs * frAmt * 0.34 * uSky;
            // …and its crystals (cells of 3 mm; melted when they fall under 3 px)
            vec2 gc = vOP.xz * 3.0 + vOP.y * 1.3; vec2 gi = floor(gc);
            float h1 = sdH21(gi); float h2 = sdH21(gi + 7.7); float h3 = sdH21(gi + 3.1);
            float vis = 1.0 - smoothstep(0.18, 0.34, length(fwidth(gc)));
            vec3 nG = normalize(nW + 0.55 * vec3(h1 - 0.5, 0.0, h2 - 0.5));
            float spark = pow(clamp(dot(reflect(dd, nG), uSun), 0.0, 1.0), 160.0) * step(0.82, h3)
                        * (1.0 - smoothstep(0.16, 0.34, length(fract(gc) - 0.5)));
            gl_FragColor.rgb += vec3(1.0, 0.92, 0.8) * spark * vis * smoothstep(0.35, 0.7, frAmt) * 1.4 * uSky;
          }
          gl_FragColor.rgb += vec3(1.0, 0.93, 0.8) * lampOn * uLamp * 2.4; // the headlamps, lit (a real lamp with a place)
          gl_FragColor.rgb = mix(gl_FragColor.rgb, sdAir(dd), smoothstep(1500.0, 26000.0, dist));
        }
        #include <fog_fragment>`,
      );
  };
  mat.customProgramCacheKey = () => "sd-b01-frost";
  return mat;
}

/**
 * Car glass that frosts. `mode` 0: the windscreen — see-through, its black frit band, frost ferns growing from its
 * edges (`aEdge`, cm) as `uFrost` rises, a faint cold glow where it is thick (it reads lit from inside the cabin).
 * `mode` 1: side and rear windows — dark, opaque, frost in soft patches.
 */
function glassMat(mode) {
  const mat = new THREE.MeshStandardMaterial({
    color: grey(0.02), roughness: 0.08, metalness: 0.2, envMapIntensity: 1.3, transparent: mode === 0, depthWrite: mode !== 0,
    side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1,
  });
  mat.fog = false;
  mat.userData.base = 1;
  mat.userData.finish = false;
  mat.userData.transparent = mode === 0;
  mat.userData.depthWrite = mode !== 0;
  const u = { uFrost: { value: 0 }, uMode: { value: mode }, uInk: { value: INK } };
  mat.userData.u = u;
  mat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, u);
    sh.vertexShader = sh.vertexShader
      .replace("#include <common>", "#include <common>\nattribute float aEdge; varying float vEdge; varying vec3 vOP;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvEdge = aEdge; vOP = position;");
    sh.fragmentShader = sh.fragmentShader
      .replace("#include <common>", `#include <common>\nuniform float uFrost, uMode; uniform vec3 uInk; varying float vEdge; varying vec3 vOP;\n${NOISE_GLSL}`)
      .replace(
        "#include <color_fragment>",
        `#include <color_fragment>
        vec2 q = vOP.xz * 0.11 + vOP.y * 0.05;
        float n1 = sdFbm(q, length(fwidth(q)));
        vec2 q2 = q * 2.7 + 5.1;
        float n2 = sdFbm(q2, length(fwidth(q2)));
        float ridge = 1.0 - abs(2.0 * n2 - 1.0); // feathery veins
        float m;
        float frit = 0.0;
        if (uMode < 0.5) {
          float reach = uFrost * 50.0 * (0.4 + 0.8 * n1 + 0.35 * ridge);
          float w = max(fwidth(vEdge), 0.05);
          m = 1.0 - smoothstep(reach - 2.0 - w, reach + 1.0 + w, vEdge);
          m = max(m, uFrost * uFrost * 0.3 * ridge * ridge);
          frit = 1.0 - smoothstep(2.2 - w, 2.8 + w, vEdge);
        } else {
          m = uFrost * smoothstep(0.42, 0.72, n1 + 0.3 * ridge) * 0.85;
        }
        m = clamp(m, 0.0, 1.0);
        float glossAmt = 1.0 - m;
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.0), frit);
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.62, 0.66, 0.72), m);
        diffuseColor.a *= uMode < 0.5 ? max(mix(0.26, 0.94, m), frit) : 1.0;`,
      )
      .replace(
        "#include <roughnessmap_fragment>",
        `#include <roughnessmap_fragment>
        roughnessFactor = mix(0.9, roughnessFactor, glossAmt);`,
      )
      .replace("#include <emissivemap_fragment>", `#include <emissivemap_fragment>\ntotalEmissiveRadiance += uInk * m * (gl_FrontFacing ? 0.03 : 0.24) * (1.0 - uMode); // lit through, seen from the cabin`);
  };
  mat.customProgramCacheKey = () => "sd-b01-glass";
  return mat;
}

/** A solid whose 120-tooth ring (object axis y, past radius 12.45) is drawn in its shader; `uTeeth` fades them. */
function ringMat() {
  const mat = solid(grey(0.3), { rough: 0.42, metal: 0.42 });
  const u = { uTeeth: { value: 1 } };
  mat.userData.u = u;
  mat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, u);
    sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vLP;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvLP = position;");
    sh.fragmentShader = sh.fragmentShader
      .replace("#include <common>", "#include <common>\nuniform float uTeeth; varying vec3 vLP;")
      .replace(
        "#include <color_fragment>",
        `#include <color_fragment>
        float rad = length(vLP.xz);
        float ring = smoothstep(12.35, 12.55, rad);
        float ph = fract(atan(vLP.z, vLP.x) / 6.2831853 * ${ENGINE.flywheel.teeth}.0 + 0.5);
        float fa = min(fwidth(atan(vLP.z, vLP.x)), fwidth(atan(-vLP.z, -vLP.x))) * ${ENGINE.flywheel.teeth}.0 / 6.2831853;
        float w = fa * 1.2 + 0.02;
        float tooth = smoothstep(0.22 - w, 0.22 + w, ph) * (1.0 - smoothstep(0.78 - w, 0.78 + w, ph));
        tooth = mix(0.55, tooth, uTeeth * (1.0 - smoothstep(0.12, 0.3, fa)));
        diffuseColor.rgb = mix(diffuseColor.rgb, mix(vec3(0.06), vec3(0.62), tooth), ring);`,
      );
  };
  mat.customProgramCacheKey = () => "sd-b01-ring";
  return mat;
}

/**
 * Soft puffs (your breath, the exhaust's steam): `n` billboards, all moved in the vertex shader — nothing to do per
 * frame but uniforms. Lit from behind: brighter where they stand between the eye and the low sun.
 * `mode` 0: one puff of age `uAge` (0 → 1) from `uOrigin` (world, or view space when `uView` is 1: the frame's edge)
 * `mode` 1: a steady stream from `uOrigin`, periodic in `uTime`, as strong as `uAmount`.
 */
function makePuffs(n, seed, mode) {
  const r = rng(seed);
  const corner = [];
  const rnd = [];
  const pos = [];
  const idx = [];
  for (let k = 0; k < n; k++) {
    const a = r();
    const b = r();
    const c = r();
    for (const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
      corner.push(u, v);
      rnd.push(a, b, c, k / n);
      pos.push(0, 0, 0);
    }
    const o = k * 4;
    idx.push(o, o + 1, o + 2, o, o + 2, o + 3);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute("aCorner", new THREE.Float32BufferAttribute(corner, 2));
  geo.setAttribute("aRnd", new THREE.Float32BufferAttribute(rnd, 4));
  geo.setIndex(idx);
  const u = {
    uOrigin: { value: V() }, uWind: { value: V(1, 0.15, 0) }, uAge: { value: 0 }, uAmount: { value: 0 }, uTime: { value: 0 },
    uView: { value: 0 }, uScale: { value: 1 }, uSun: { value: SUN_DIR }, uInk: { value: INK }, uGain: { value: mode ? 0.2 : 0.11 },
  };
  const mat = new THREE.ShaderMaterial({
    uniforms: u,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    vertexShader: /* glsl */ `
      uniform vec3 uOrigin, uWind, uSun; uniform float uAge, uAmount, uTime, uView, uScale;
      attribute vec2 aCorner; attribute vec4 aRnd;
      varying vec2 vC; varying float vA; varying float vLit; varying vec4 vR;
      void main() {
        vec3 jit = vec3(aRnd.y - 0.5, aRnd.z - 0.5, aRnd.x - 0.5);
        vec3 off; float size; float alpha;
        ${mode === 0 ? `
        float a = clamp(uAge * 1.3 - 0.3 * aRnd.x, 0.0, 1.0);
        off = uWind * a * (0.75 + 0.5 * aRnd.y) * 40.0 * uScale + jit * (2.0 + 12.0 * a) * uScale + vec3(0.0, 4.0 * a * uScale, 0.0);
        size = (3.0 + 17.0 * a * (0.7 + 0.6 * aRnd.z)) * uScale;
        alpha = smoothstep(0.0, 0.1, a) * pow(1.0 - a, 1.3) * step(0.001, uAge) * (1.0 - step(0.999, uAge));` : `
        float a = fract(uTime / 2.4 + aRnd.w + 0.11 * aRnd.x);
        off = vec3(10.0 + 120.0 * a, 2.0 + 26.0 * a + 40.0 * a * a, (aRnd.y - 0.5) * 26.0 * a - 16.0 * a) + jit * (2.0 + 14.0 * a);
        size = 5.0 + 58.0 * a * (0.7 + 0.6 * aRnd.z);
        alpha = smoothstep(0.0, 0.12, a) * pow(1.0 - a, 1.5) * uAmount;`}
        vec3 vc = uView > 0.5 ? uOrigin + off : (viewMatrix * vec4(uOrigin + off, 1.0)).xyz;
        vc.xy += aCorner * size;
        gl_Position = projectionMatrix * vec4(vc, 1.0);
        vec3 sunV = normalize((viewMatrix * vec4(uSun, 0.0)).xyz);
        float fwd = clamp(dot(normalize(vc), sunV), 0.0, 1.0);
        vLit = 0.85 + 1.1 * pow(fwd, 4.0);
        vC = aCorner; vA = alpha; vR = aRnd;
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uInk; uniform float uGain;
      varying vec2 vC; varying float vA; varying float vLit; varying vec4 vR;
      ${NOISE_GLSL}
      void main() {
        float r2 = dot(vC, vC);
        if (r2 > 1.0 || vA < 0.002) discard;
        vec2 q = vC * 1.6 + vR.xy * 17.0;
        float wisp = sdFbm(q, length(fwidth(q)));
        float a = (1.0 - r2) * (1.0 - r2) * smoothstep(0.3, 0.75, wisp + 0.25 * (1.0 - r2)) * vA;
        gl_FragColor = vec4(uInk * vLit * a * uGain, 1.0);
      }`,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.frustumCulled = false;
  mesh.renderOrder = 6;
  return { mesh, u };
}

/** The long soft shadow the car lays toward the lens (the low sun is behind it): a band on the road, fading. */
function makeSunShadow() {
  const dir = V(-SUN.dir[0], 0, -SUN.dir[2]).normalize();
  const mat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { uAmount: { value: 0.28 } },
    vertexShader: /* glsl */ `varying vec2 vP; void main(){ vP = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: /* glsl */ `
      uniform float uAmount; varying vec2 vP;
      void main() {
        float u = vP.x; float v = abs(vP.y);
        float width = 205.0 + 0.06 * max(u, 0.0);
        float across = 1.0 - smoothstep(width - 40.0 - 0.08 * max(u, 0.0), width + 30.0 + 0.1 * max(u, 0.0), v);
        float along = smoothstep(-260.0, -120.0, u) * (1.0 - smoothstep(250.0, 980.0, u));
        gl_FragColor = vec4(0.0, 0.0, 0.0, clamp(uAmount * across * along, 0.0, 1.0));
      }`,
  });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1400, 700).translate(380, 0, 0), mat);
  mesh.rotation.order = "YXZ";
  mesh.rotation.y = Math.atan2(-dir.z, dir.x);
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.set(124, 0.25, 0);
  mesh.renderOrder = 1;
  return mesh;
}

/* ───────────────────────────────────────────────────────────── the build */

export function buildVoiture() {
  const group = new THREE.Group();
  group.name = "voiture";
  const A = {};
  const frostables = []; // every material whose uFrost follows `frost`
  const fadeSkin = []; //   materials that fade with the paint as `skin` goes to 0
  const frost = (m) => (frostables.push(m), m);

  /* ── THE PLACE ── */
  group.add(makeDome());
  A.sun = anchor(group, ...SUN_DIR.clone().multiplyScalar(15000).toArray());
  // THE LOW SUN's own light, with its shadow: the raised bonnet shades the bay, the car lays its long shadow toward the
  // lens, the wing and the booster on it catch the sun. Its position walks a small disc over the shutter's samples (a
  // sun ≈ 1.6° wide: soft-edged shadows). The stage's rim (unshadowed) is turned down to a trace by light().
  const sunLight = new THREE.DirectionalLight(new THREE.Color(...SUN.warm), SUN_I);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.setScalar(2048);
  Object.assign(sunLight.shadow.camera, { left: -340, right: 340, top: 200, bottom: -200, near: 500, far: 7000 });
  sunLight.shadow.camera.updateProjectionMatrix();
  sunLight.shadow.bias = -0.0005;
  sunLight.shadow.normalBias = 1.4;
  sunLight.target.position.copy(SUN_AIM);
  sunLight.position.copy(SUN_AIM).addScaledVector(SUN_DIR, SUN_REACH);
  group.add(sunLight, sunLight.target);

  const road = new THREE.Mesh(new THREE.PlaneGeometry(80000, 80000), frost(frostMat(grey(0.02), { rough: 0.9, env: 0.35, kind: 1 })));
  road.rotation.x = -Math.PI / 2;
  road.receiveShadow = true;
  group.add(road);
  const LONG = 40000;
  const kerbMat = frost(frostMat(grey(0.2), { rough: 0.8, frostK: 1.1 }));
  const paveMat = frost(frostMat(grey(0.11), { rough: 0.88, frostK: 1.2 }));
  const wallMat = frost(frostMat(grey(0.15), { rough: 0.85, frostK: 1.2 })); // qualité 10/12: a pale stone, it reads
  const slab = (w, h, d, x, y, z, mat, r = 1.2) => {
    const m = new THREE.Mesh(box(w, h, d, r, 2), mat);
    m.position.set(x, y, z);
    m.receiveShadow = true;
    m.castShadow = h > 10;
    group.add(m);
    return m;
  };
  // the kerb and the pavement on the right (−z), a low wall beyond; the far kerb and its pavement across the street
  slab(LONG, 14, 16, 0, 7, STREET.kerb - 8, kerbMat, 2);
  slab(LONG, 12, STREET.pavement - 16, 0, 6, STREET.kerb - 16 - (STREET.pavement - 16) / 2, paveMat, 0.5);
  slab(LONG, 64, 22, 0, 32, STREET.kerb - STREET.pavement - 11, wallMat, 3);
  const far = 760;
  slab(LONG, 14, 16, 0, 7, far + 8, kerbMat, 2);
  slab(LONG, 12, 300, 0, 6, far + 16 + 150, paveMat, 0.5);
  // qualité 10/12 — THE GARDENS beyond the wall, white with rime up to the houses (habillage.js), and A CLIPPED HEDGE
  // behind the wall: its frosted top stays under the eye of every pose (≤ 98 cm), the sun and the amber band above it
  const wallBack = STREET.kerb - STREET.pavement - 22;
  const lawn = new THREE.Mesh(new THREE.PlaneGeometry(40000, 12000), frost(frostMat(grey(0.02), { rough: 0.95, kind: 2 })));
  lawn.rotation.x = -Math.PI / 2;
  lawn.position.set(0, 0.6, wallBack - 6000);
  lawn.receiveShadow = true;
  group.add(lawn);
  {
    const r = rng(311);
    const top = [];
    for (let x = -5000; x <= 7000; x += 22) top.push([x, 84 + 6 * Math.sin(x * 0.013) + 5 * (r() - 0.5)]);
    const outline = [[-5000, 0], ...top, [7000, 0]].map(([x, y]) => new THREE.Vector2(x, y));
    const hedgeGeo = new THREE.ExtrudeGeometry(new THREE.Shape(outline), { depth: 56, bevelEnabled: true, bevelThickness: 6, bevelSize: 6, bevelSegments: 2, curveSegments: 1 });
    const hedge = new THREE.Mesh(hedgeGeo, frost(frostMat(grey(0.02), { rough: 0.9, kind: 3 })));
    hedge.position.set(0, 0, wallBack - 70);
    hedge.castShadow = hedge.receiveShadow = true;
    group.add(hedge);
  }

  // the car's grounding: a soft contact patch, and its long shadow toward the lens
  const contact = makeContact({ amount: 0.62 });
  contact.scale.set(470, 205, 1);
  contact.position.set((NOSE + TAIL) / 2, 0.3, 0);
  group.add(contact, makeSunShadow());
  const dress = dressRue(); group.add(dress.group);

  /* ── THE CAR: the skin, cut on its grid lines ── */
  // qualité 10/12: a real car's paint, sober — a deep steel blue under a varnish (the cold of the morning against the
  // amber sun; never green, never red: those colours mean something here). Linear values.
  const PAINT = new THREE.Color(0.05, 0.078, 0.122);
  const GATE_HINGE = [GATE_X, TOP(GATE_X) - 0.6, 0];
  const G = {
    body: patch(K.BODY),
    bonnet: patch(K.BONNET, HINGE),
    screen: patch(K.SCREEN),
    side: patch(K.SIDE),
    gate: patch(K.GATE, GATE_HINGE),
    rear: patch(K.REAR, GATE_HINGE),
  };
  // the wheels (static: parked), with their arch liners
  const tyreGeo = lathe([[20.5, -10], [26.5, -10.2], [30, -9.6], [31.6, -7.8], [32, -5], [32, 5], [31.6, 7.8], [30, 9.6], [26.5, 10.2], [20.5, 10]], 72, { crease: 30 });
  const rimShape = new THREE.Shape();
  rimShape.absarc(0, 0, 18.6, 0, Math.PI * 2, false);
  for (let k = 0; k < 5; k++) {
    const a0 = (k / 5) * Math.PI * 2 + 0.2;
    const a1 = a0 + (Math.PI * 2) / 5 - 0.42;
    const hole = new THREE.Path();
    for (let i = 0; i <= 8; i++) {
      const a = mix(a0, a1, i / 8);
      i === 0 ? hole.moveTo(16.2 * Math.cos(a), 16.2 * Math.sin(a)) : hole.lineTo(16.2 * Math.cos(a), 16.2 * Math.sin(a));
    }
    for (let i = 8; i >= 0; i--) {
      const a = mix(a0 + 0.12, a1 - 0.12, i / 8);
      hole.lineTo(7.6 * Math.cos(a), 7.6 * Math.sin(a));
    }
    rimShape.holes.push(hole);
  }
  const rimGeo = plate(rimShape, 1.6, { bevel: 0.3, round: 2, curveSegments: 36 });
  const barrelGeo = cyl(19.6, 15, 0.3, 48);
  const discGeo = cyl(14, 1.4, 0.15, 48);
  const hubGeo = cyl(3.6, 2.4, 0.4, 24);
  const linerGeo = new THREE.CylinderGeometry(ARCH - 0.8, ARCH - 0.8, 24, 40, 1, true, -Math.PI / 2, Math.PI);

  /** One car's meshes on these geometries. `own`: materials made for this car (parked ones fade on their own). */
  function carMeshes(paint, { hero = false } = {}) {
    const c = new THREE.Group();
    const M = {
      body: frost(frostMat(paint, { rough: 0.4, metal: 0.22, env: 0.3, sky: 1.5, coat: 0.65, coatRough: 0.16, part: 0, double: true })),
      bonnet: frost(frostMat(paint, { rough: 0.4, metal: 0.22, env: 0.3, sky: 1.5, coat: 0.65, coatRough: 0.16, part: 1, offset: HINGE })),
      gate: frost(frostMat(paint, { rough: 0.4, metal: 0.22, env: 0.3, sky: 1.5, coat: 0.65, coatRough: 0.16, part: 2, offset: GATE_HINGE, double: true })),
      screen: frost(glassMat(0)),
      side: frost(glassMat(1)),
      rear: frost(glassMat(1)),
      tyre: solid(grey(0.03), { rough: 0.78, env: 0.4 }),
      rim: solid(grey(0.42), { rough: 0.3, metal: 0.45 }),
      inner: solid(grey(0.012), { rough: 0.9, double: true }),
      disc: solid(grey(0.22), { rough: 0.45, metal: 0.4 }),
      under: solid(grey(0.03), { rough: 0.95 }),
    };
    for (const m of [M.screen, M.side, M.rear]) m.userData.u.uFrost.value = 0;
    const mesh = (geo, mat, parent = c, shadow = true) => {
      const m = new THREE.Mesh(geo, mat);
      m.castShadow = shadow;
      m.receiveShadow = true;
      parent.add(m);
      return m;
    };
    const body = mesh(G.body, M.body);
    const side = mesh(G.side, M.side);
    const screen = mesh(G.screen, M.screen, c, false);
    const bonnet = new THREE.Group();
    bonnet.position.set(...HINGE);
    // the raised bonnet casts no shadow on the hero car: the low sun still reaches the bay, the wing and the booster on it
    // (it would shade them all from behind; at 270 px nobody misses that shadow, everybody misses the sun)
    const lid = mesh(G.bonnet, M.bonnet, bonnet, !hero);
    const lidUnder = mesh(G.bonnet, solid(grey(0.2), { rough: 0.8, double: false }), bonnet, false);
    lidUnder.material.side = THREE.BackSide;
    const gate = new THREE.Group();
    gate.position.set(...GATE_HINGE);
    const gateSkin = mesh(G.gate, M.gate, gate);
    const rear = mesh(G.rear, M.rear, gate);
    c.add(bonnet, gate);
    const wheels = [];
    for (const [x, sg] of [[0, 1], [0, -1], [WB, 1], [WB, -1]]) {
      const w = new THREE.Group();
      w.position.set(x, WR, (sg * CAR.track) / 2);
      const tyre = mesh(tyreGeo, M.tyre, w);
      tyre.rotation.x = Math.PI / 2;
      const rim = mesh(rimGeo, M.rim, w);
      rim.position.z = sg > 0 ? 6.4 : -6.4 - 1.6;
      const barrel = mesh(barrelGeo, M.inner, w, false);
      barrel.rotation.x = Math.PI / 2;
      const disc = mesh(discGeo, M.disc, w, false);
      disc.rotation.x = Math.PI / 2;
      disc.position.z = -sg * 1.5;
      const hub = mesh(hubGeo, M.rim, w, false);
      hub.rotation.x = Math.PI / 2;
      hub.position.z = sg * 7.6;
      const liner = mesh(linerGeo, M.inner, c, false);
      liner.rotation.x = Math.PI / 2;
      liner.position.set(x, WR, sg * (CAR.width / 2 - 14));
      c.add(w);
      wheels.push(w, tyre);
    }
    // mirrors, wipers, the exhaust's tail pipe
    for (const sg of [1, -1]) {
      const mir = mesh(box(13, 8.5, 9, 3, 3), M.body);
      mir.position.set(80, 101.5, sg * 92);
      mir.rotation.y = sg * 0.12;
      const glassM = mesh(box(0.6, 6.6, 7, 0.3, 2), M.side, c, false);
      glassM.position.set(86.4, 101.5, sg * 92.5);
      const stalk = mesh(box(6, 2.4, 4, 0.8, 2), M.under);
      stalk.position.set(78, 98, sg * 87);
    }
    if (hero) {
      for (const [zc, len] of [[14, 54], [-32, 46]]) {
        const wiper = mesh(box(1.4, 0.9, len, 0.35, 2), M.under, c, false);
        wiper.position.set(72.5, 101.6, zc);
        wiper.rotation.set(0, 0.1, -0.43, "YXZ");
      }
    }
    const pipe = mesh(lathe([[2.1, -7], [2.6, -7], [2.6, 7], [2.1, 7]], 32, { crease: 40 }), solid(grey(0.12), { rough: 0.4, metal: 0.45 }), c, false);
    pipe.rotation.z = Math.PI / 2;
    pipe.position.set(EXHAUST.at[0] - 6, EXHAUST.at[1], EXHAUST.at[2]);
    return { c, M, body, side, screen, bonnet, lid, lidUnder, gate, gateSkin, rear, wheels, pipe };
  }

  const car = carMeshes(PAINT, { hero: true });
  group.add(car.c);
  const paintMats = [car.M.body, car.M.bonnet, car.M.gate, car.M.screen, car.M.side, car.M.rear, car.M.tyre, car.M.rim, car.M.inner, car.M.disc, car.M.under, car.lidUnder.material, car.pipe.material];

  // the same skin in glass (X-ray) and its fine lines
  const shell = glass(BRAND.ink, { base: 0, rim: 0.3, power: 2.5, edge: 0.42, spec: 0.3, through: 0.2 });
  const twins = [];
  const twin = (geo, parent, rot) => {
    const m = new THREE.Mesh(geo, shell);
    if (rot) m.rotation.x = rot;
    parent.add(m);
    twins.push(m);
    return m;
  };
  twin(G.body, car.c);
  twin(G.side, car.c);
  twin(G.screen, car.c);
  twin(G.bonnet, car.bonnet);
  twin(G.gate, car.gate);
  twin(G.rear, car.gate);
  for (let k = 0; k < 4; k++) twin(tyreGeo, car.wheels[k * 2], Math.PI / 2);
  asShell(twins, 20);
  const lineList = [];
  const line = (pts, parent) => {
    if (pts.length < 2) return;
    const l = fatLine(pts, { color: BRAND.ink, width: 2, opacity: 0.5 });
    l.material.userData.base = 0.5;
    parent.add(l);
    lineList.push(l);
  };
  for (const sg of [1, -1]) {
    line(rowLine(0, sg, NOSE, TAIL), car.c);
    line(rowLine(R_SH, sg, NOSE, TAIL), car.c);
    line(rowLine(R_P1, sg, 69, GATE_X), car.c);
    line(rowLine(R_P2, sg, 66, GATE_X), car.c);
    line(rowLine(R_P2, sg, -84, 66, HINGE), car.bonnet);
    line(rowLine(R_P2, sg, GATE_X, TAIL, GATE_HINGE), car.gate);
    const jl = sg < 0 ? [0, R_SH] : [2 * R_TOP - R_SH, 2 * R_TOP];
    for (const x of [72, 163, 254]) line(crossLine(x, jl[0], jl[1]), car.c);
  }
  line(crossLine(-84, R_P2, 2 * R_TOP - R_P2, HINGE), car.bonnet);
  line(crossLine(66, R_P2, 2 * R_TOP - R_P2, HINGE), car.bonnet);
  line(crossLine(152, R_P2, 2 * R_TOP - R_P2), car.c);
  line(crossLine(303, R_P2, 2 * R_TOP - R_P2, GATE_HINGE), car.gate);
  line(crossLine(324, R_P2, 2 * R_TOP - R_P2, GATE_HINGE), car.gate);

  // the bonnet's prop rod: from the slam panel to the lid's underside, when it is open
  const rodMat = solid(grey(0.3), { rough: 0.4, metal: 0.45 });
  const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 1, 10).translate(0, 0.5, 0), rodMat);
  const ROD_FOOT = V(-74, 81.5, -52);
  const ROD_TIP = V(-50 - HINGE[0], -1.6, -52); // on the lid, its own frame
  car.c.add(rod);

  /* ── THE BAY: its walls (they go with the paint), the battery tray ── */
  const bay = new THREE.Group();
  car.c.add(bay);
  // qualité 10/12: the bay under the light — black plastics with a sheen, painted steel, a pale reservoir: three greys
  const bayDark = solid(grey(0.06), { rough: 0.58, double: true });
  const bayMid = solid(grey(0.17), { rough: 0.5, metal: 0.32 });
  const bayPale = solid(grey(0.46), { rough: 0.45 });
  const trayMat = solid(grey(0.085), { rough: 0.5 });
  const hoseMat = solid(grey(0.05), { rough: 0.4, env: 0.6 }); // rubber hoses: they catch the low sun along their backs
  // the inner wings in the body's paint, a shade down (retouche 09/12: the near one's top, near-black, was the dark slab
  // across the bottom of POSE0 — painted, it reads as the wing's own flange)
  const innerWing = solid(PAINT.clone().multiplyScalar(0.7), { rough: 0.6, double: true });
  fadeSkin.push(bayDark, bayMid, bayPale, trayMat, innerWing, hoseMat);
  bayDark.userData.finish = false;
  const part = (geo, mat, x, y, z, parent = bay, shadow = true) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    m.castShadow = shadow;
    m.receiveShadow = true;
    parent.add(m);
    return m;
  };
  part(box(4, 62, 160, 1), bayDark, 61, 66, 0); //                          the bulkhead
  part(box(130, 4, 160, 1), bayDark, -6, 22, 0, bay, false); //          the undertray
  for (const sg of [1, -1]) {
    part(box(128, 46, 3, 1), innerWing, -6, 64, sg * 80); //              the inner wings
    part(cyl(8.5, 16, 0.6, 32), bayMid, 40, 82, sg * 66); //              the strut towers
    part(cyl(2.4, 2, 0.3, 16), bayPale, 40, 90.8, sg * 66);
  }
  part(box(6, 44, 140, 1), bayDark, -75, 56, 0); //                         the radiator
  part(box(10, 4, 150, 1.2), bayMid, -74, 79.5, 0); //                      the slam panel
  part(box(26, 15, 24, 3), bayDark, -46, 80, -62); //                       the air box (right front)
  part(box(12, 11, 11, 2.5), bayPale, 30, 84, -60); //                      the coolant tank (pale: the third grey)
  part(box(29.5, 1.5, 19.5, 0.4), trayMat, -30, 57.25, 44); //              the battery's tray (the battery: model.js)
  part(box(30, 2.2, 1.4, 0.3), trayMat, -30, 58.6, 53.6);
  part(box(30, 2.2, 1.4, 0.3), trayMat, -30, 58.6, 34.4);
  part(box(14, 6, 14, 1), trayMat, -30, 53.6, 44);
  // the hoses (qualité 10/12): radiator → head, the heater pair → bulkhead; a brake fluid reservoir by the bulkhead
  const hose = (pts, r) => {
    const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => V(...p))), 28, r, 12), hoseMat);
    m.castShadow = true;
    m.receiveShadow = true;
    bay.add(m);
  };
  hose([[-73, 76, -22], [-60, 84, -24], [-40, 86, -26], [-24, 82, -26]], 2.1);
  hose([[18, 80, 14], [34, 86, 18], [50, 84, 22], [59, 78, 24]], 1.3);
  hose([[18, 76, 19], [34, 81, 24], [50, 79, 28], [59, 73, 30]], 1.3);
  part(cyl(4.2, 8, 0.8, 24), bayPale, 48, 84, 46);
  part(cyl(2.2, 2, 0.5, 20), bayDark, 48, 89, 46);
  A.bay = anchor(group, -12, 78, 10);

  /* ── THE ENGINE: it rocks on its mounts (`idle`); the starter, the flywheel, the belt with it ── */
  const [CX, CY] = [ENGINE.crank.x, ENGINE.crank.y];
  const eng = new THREE.Group(); // pivots on the crank's axis
  eng.position.set(CX, CY, 0);
  const engIn = new THREE.Group();
  engIn.position.set(-CX, -CY, 0);
  eng.add(engIn);
  car.c.add(eng);
  const castDark = solid(grey(0.07), { rough: 0.62, metal: 0.3 });
  const castMid = solid(grey(0.2), { rough: 0.56, metal: 0.34 });
  const plastic = solid(grey(0.05), { rough: 0.5 });
  const steel = solid(grey(0.42), { rough: 0.46, metal: 0.4 });
  const pale = solid(grey(0.42), { rough: 0.5, metal: 0.35 });
  const crankcaseMat = solid(grey(0.08), { rough: 0.55, metal: 0.35 });
  const gearboxMat = solid(grey(0.11), { rough: 0.5, metal: 0.38 });
  const engGlass = glass(BRAND.ink, { base: 0.004, rim: 0.26, power: 2.6, edge: 0.36, through: 0.15 });
  const engTwins = [];
  const ep = (geo, mat, x, y, z, parent = engIn) => part(geo, mat, x, y, z, parent);
  // the cylinder block (it turns to glass with `skin`: the pistons inside), the head, the cam cover and its coils
  const crankcase = ep(box(34, 40, 62, 2.5), crankcaseMat, -2, 54, -9);
  const sump = ep(box(28, 10, 54, 2), crankcaseMat, -1, 30, -9);
  for (const m of [crankcase, sump]) {
    const t = new THREE.Mesh(m.geometry, engGlass);
    m.add(t);
    engTwins.push(t);
  }
  ep(box(38, 12, 60, 1.5), castMid, -2, 80, -9); //                           the head
  // the cam cover in cast metal with its ribs, and ONE coil rail along it (retouche 09/12: a black cover with pale-capped
  // coil packs read, at 270 px, as a second battery with its two posts next to the lifting eye)
  ep(box(25, 7.5, 56, 3), castMid, -5, 89.6, -9); //                           the cam cover
  ep(box(3.4, 2.2, 62, 1), castMid, -5, 94.4, -9); //                          the coil rail
  for (const z of ENGINE.cylinders) ep(box(1.6, 1.6, 3.2, 0.5), plastic, -8.2, 94.4, z); // its plugs, on its side
  ep(cyl(1.6, 1.6, 0.3, 20), pale, -12, 94.2, 12); //                         the oil filler cap
  ep(box(4, 18, 44, 1.2), castMid, -23, 70, -6); //                           the heat shield (front)
  ep(box(8, 16, 42, 2), plastic, 21, 78, -12); //                             the intake plenum (rear)
  // THE MASS: a steel lifting eye bolted on the head, far from the battery
  const [EX, EY, EZ] = ENGINE.earth;
  const eyeShape = new THREE.Shape();
  eyeShape.moveTo(-3.2, -10.2);
  eyeShape.lineTo(3.2, -10.2);
  eyeShape.lineTo(3.2, 0);
  eyeShape.absarc(0, 0, 3.2, 0, Math.PI, false);
  eyeShape.lineTo(-3.2, -10.2);
  const eyeHole = new THREE.Path();
  eyeHole.absarc(0, 0, 1.55, 0, Math.PI * 2, true);
  eyeShape.holes.push(eyeHole);
  const eyeGeo = plate(eyeShape, 0.9, { bevel: 0.2, round: 2, curveSegments: 28 });
  const eyeMat = solid(grey(0.5), { rough: 0.4, metal: 0.42 });
  const eye = ep(eyeGeo, eyeMat, EX - 0.45, EY, EZ);
  eye.rotation.y = Math.PI / 2;
  ep(cyl(1.1, 1.2, 0.2, 6), steel, EX + 0.9, EY - 7, EZ).rotation.z = Math.PI / 2; // its bolt
  // the gearbox (under the battery, on the left) and its bell housing round the flywheel — glass with `skin`
  const gearbox = ep(box(46, 24, 28, 4), gearboxMat, -21, 42, 46);
  const bell = ep(lathe([[17.5, -3.5], [17.5, 3.5], [13, 7.5], [10, 7.5]], 64, { bevel: 0.4 }), gearboxMat, CX, CY, 30);
  bell.rotation.x = Math.PI / 2;
  for (const m of [gearbox, bell]) {
    const t = new THREE.Mesh(m.geometry, engGlass);
    m.add(t);
    engTwins.push(t);
  }
  asShell(engTwins, 14);
  // the crankshaft, the pistons and their rods (seen when the block is glass)
  const crankShaft = ep(cyl(2.2, 66, 0.2, 24), steel, CX, CY, -9);
  crankShaft.rotation.x = Math.PI / 2;
  const STROKE_R = 4.3;
  const ROD_L = 13;
  const pistonGeo = cyl(3.6, 5.2, 0.3, 32);
  const rodGeo = box(1.3, 1, 2.2, 0.3).translate(0, 0.5, 0);
  const pistons = [];
  const rods = [];
  for (const z of ENGINE.cylinders) {
    pistons.push(ep(pistonGeo, pale, CX, 66, z));
    rods.push(ep(rodGeo, steel, CX, CY, z));
  }
  // the crank pulley, the alternator, the belt (in the plane z = −42)
  const PZ = ENGINE.pulley.at[2];
  const pulleyGeo = lathe([[0, -1.3], [6.4, -1.3], [7, -1.0], [6.3, -0.55], [7, -0.1], [6.3, 0.35], [7, 0.8], [7, 1.3], [2.5, 1.3], [2.5, 2.4], [0, 2.4]], 64, { crease: 35 });
  const crankPulley = new THREE.Group();
  crankPulley.position.set(CX, CY, PZ);
  engIn.add(crankPulley);
  const cp = part(pulleyGeo, steel, 0, 0, 0, crankPulley);
  cp.rotation.x = -Math.PI / 2;
  const mark = part(box(1.2, 0.6, 0.4, 0.1), pale, 0, 5.4, -1.45, crankPulley, false);
  const [AXx, AXy] = ENGINE.alternator.at;
  const AR = ENGINE.alternator.r;
  const altBody = ep(lathe([[0, -4.6], [AR - 0.8, -4.6], [AR, -3.6], [AR, 3.6], [AR - 0.8, 4.6], [0, 4.6]], 48, { bevel: 0.3 }), pale, AXx, AXy, PZ + 7.2);
  altBody.rotation.x = Math.PI / 2;
  ep(box(10, 3, 6, 0.6), castMid, AXx + 8, AXy - 3, PZ + 6); //               its bracket on the block
  const altRotor = new THREE.Group();
  altRotor.position.set(AXx, AXy, PZ);
  engIn.add(altRotor);
  const ap = part(lathe([[0, -1.3], [2.6, -1.3], [3.1, -1.0], [2.6, -0.4], [3.1, 0.2], [3.1, 1.3], [0, 1.3]], 40, { crease: 35 }), steel, 0, 0, 0, altRotor);
  ap.rotation.x = -Math.PI / 2;
  const fanBlades = new THREE.Group();
  for (let k = 0; k < 9; k++) {
    const b = part(box(0.5, 4.6, 1.6, 0.15), castMid, 0, 0, 0, fanBlades, false);
    const a = (k / 9) * Math.PI * 2;
    b.position.set(3.4 * Math.cos(a), 3.4 * Math.sin(a), 0);
    b.rotation.z = a - Math.PI / 2 + 0.5;
  }
  fanBlades.position.z = 2.2;
  altRotor.add(fanBlades);
  const fanDisc = part(cyl(5.9, 1.4, 0.2, 40), castMid, 0, 0, 2.2, altRotor, false);
  fanDisc.rotation.x = Math.PI / 2;
  {
    // the belt: the two external tangents and the two wrapped arcs, as a band 2 cm wide, 0.6 thick
    const c1 = [CX, CY];
    const c2 = [AXx, AXy];
    const r1 = ENGINE.pulley.r;
    const r2 = ENGINE.alternator.pulleyR + 0.1;
    const dx = c2[0] - c1[0];
    const dy = c2[1] - c1[1];
    const d = Math.hypot(dx, dy);
    const th = Math.atan2(dy, dx);
    const ph = Math.acos((r1 - r2) / d);
    const loop = (off) => {
      const pts = [];
      for (let i = 0; i <= 40; i++) {
        const a = th + ph + ((Math.PI * 2 - 2 * ph) * i) / 40;
        pts.push(new THREE.Vector2(c1[0] + (r1 + off) * Math.cos(a), c1[1] + (r1 + off) * Math.sin(a)));
      }
      for (let i = 0; i <= 24; i++) {
        const a = th - ph + (2 * ph * i) / 24;
        pts.push(new THREE.Vector2(c2[0] + (r2 + off) * Math.cos(a), c2[1] + (r2 + off) * Math.sin(a)));
      }
      return pts;
    };
    const shape = new THREE.Shape(loop(0.6));
    shape.holes.push(new THREE.Path(loop(0).reverse()));
    const beltGeo = new THREE.ExtrudeGeometry(shape, { depth: 2, bevelEnabled: false, curveSegments: 4 }).translate(0, 0, PZ - 1);
    ep(beltGeo, solid(grey(0.02), { rough: 0.85 }), 0, 0, 0);
  }
  // the flywheel and its ring gear (z 26), turning with the crank
  const fw = ENGINE.flywheel;
  const fly = new THREE.Group();
  fly.position.set(CX, CY, fw.z);
  engIn.add(fly);
  const flyMat = ringMat();
  const flyDisc = part(lathe([[0, -0.8], [12.2, -0.8], [12.4, -1.2], [fw.r, -1.2], [fw.r, 1.2], [12.4, 1.2], [12.2, 0.8], [3.4, 0.8], [3.2, 1.8], [0, 1.8]], 120, { bevel: 0.08 }), flyMat, 0, 0, 0, fly);
  flyDisc.rotation.x = Math.PI / 2;
  for (let k = 0; k < 6; k++) {
    const a = (k / 6) * Math.PI * 2;
    const b = part(cyl(0.75, 0.9, 0.15, 6), pale, 6 * Math.cos(a), 6 * Math.sin(a), 1.9, fly, false);
    b.rotation.x = Math.PI / 2;
  }
  A.flywheel = anchor(group, CX, CY, fw.z);
  A.ring = anchor(fly, 0, fw.r, 0);
  // THE STARTER: its axis 15.2 cm from the crank's (ring 14 + pinion 1.2), at −40°; body along +z, behind the gearbox;
  // its pinion slides −z from 29.6 (rest) into the ring at 26 (`pinion`) and turns crank × 12, the other way
  const SA = -40 * DEG;
  const SD = fw.r + ENGINE.starter.pinionR;
  const SX = CX + SD * Math.cos(SA);
  const SY = CY + SD * Math.sin(SA);
  const SR = ENGINE.starter.r;
  const starterBody = ep(lathe([[0, 31.2], [3.0, 31.2], [3.4, 32.6], [3.6, 33], [SR, 33.4], [SR, 46], [SR - 0.6, 47.2], [2.2, 47.6], [0, 47.6]], 48, { bevel: 0.25 }), pale, SX, SY, 0);
  starterBody.rotation.x = Math.PI / 2;
  const SOL = [SX + 6.9 * Math.cos(SA + Math.PI / 2), SY + 6.9 * Math.sin(SA + Math.PI / 2)];
  const solenoid = ep(lathe([[0, 33.6], [2.6, 33.6], [2.6, 42.2], [1.8, 42.8], [0, 42.8]], 36, { bevel: 0.25 }), steel, SOL[0], SOL[1], 0);
  solenoid.rotation.x = Math.PI / 2;
  ep(cyl(0.6, 2.2, 0.1, 12), pale, SOL[0], SOL[1], 43.8).rotation.x = Math.PI / 2; // its terminal stud
  ep(box(3.4, 1.4, 6, 0.4), castMid, (SX + SOL[0]) / 2, (SY + SOL[1]) / 2, 35); //  its yoke
  ep(cyl(0.5, 6, 0.1, 12), steel, SX, SY, 29).rotation.x = Math.PI / 2; //           the drive shaft
  const pinion = new THREE.Group();
  pinion.position.set(SX, SY, 29.6);
  engIn.add(pinion);
  const pinShape = new THREE.Shape();
  const NTP = ENGINE.starter.teeth;
  for (let k = 0; k < NTP; k++) {
    const a = (k / NTP) * Math.PI * 2;
    const st = (Math.PI * 2) / NTP;
    const pts = [[1.0, a - st * 0.5], [1.0, a - st * 0.28], [1.5, a - st * 0.14], [1.5, a + st * 0.14], [1.0, a + st * 0.28]];
    for (const [r, b] of pts) (k === 0 && r === 1.0 && b === a - st * 0.5 ? pinShape.moveTo : pinShape.lineTo).call(pinShape, r * Math.cos(b), r * Math.sin(b));
  }
  pinShape.closePath();
  part(plate(pinShape, 1.8, { bevel: 0.08, round: 1 }).translate(0, 0, -0.9), pale, 0, 0, 0, pinion);
  A.pinion = pinion;
  A.starter = anchor(group, SX, SY, 39);
  A.solenoid = anchor(group, SOL[0], SOL[1], 44.9);
  A.alternator = anchor(group, AXx, AXy, PZ + 4);
  A.earth = anchor(engIn, EX, EY, EZ);

  /* ── THE CABIN: what the close-ups see (it goes with the paint) ── */
  const cabin = new THREE.Group();
  car.c.add(cabin);
  const trim = solid(grey(0.022), { rough: 0.8 });
  const trimMid = solid(grey(0.05), { rough: 0.6 });
  const seatMat = solid(grey(0.03), { rough: 0.95 });
  const faceMat = solid(grey(0.006), { rough: 0.3 });
  fadeSkin.push(trim, trimMid, seatMat, faceMat);
  for (const m of [trim, trimMid, seatMat, faceMat]) m.userData.finish = false;
  const dashGeo = plate([[68, 97], [94, 100.8], [102, 99.4], [107, 92], [116.5, 88.5], [118, 84], [117, 72], [110, 58], [90, 50], [70, 52], [64, 72]], 160, { bevel: 1.2, round: 2 }).translate(0, 0, -80);
  part(dashGeo, trim, 0, 0, 0, cabin);
  const [QX, QY, QZ] = DASH.cluster;
  part(box(12, 3.4, 27, 1.6), trimMid, QX - 3, QY + 2.4, QZ, cabin); //        the cluster's hood
  part(box(2.4, 10.4, 23, 0.8), faceMat, QX + 0.6, QY - 3.9, QZ, cabin, false); // its face (x = QX + 1.8)
  const FX = QX + 1.95;
  const dialMat = glow(INK, 0.75);
  const clockMat = glow(INK, 1.5);
  const warnMat = glow(BRAND.signal, 1.8);
  for (const z of [QZ + 6.8, QZ - 6.8]) {
    const dial = part(new THREE.TorusGeometry(3.3, 0.17, 8, 48), dialMat, FX, QY - 3.7, z, cabin, false);
    dial.rotation.y = Math.PI / 2;
    const needle = part(box(0.12, 2.6, 0.24, 0.05).translate(0, 1.3, 0), dialMat, FX + 0.05, QY - 3.7, z, cabin, false);
    needle.rotation.x = -2.3;
  }
  {
    // « 7:52 », seven segments, on the face (the viewer looks −x: his right is −z)
    const W = 1.25;
    const H = 2.3;
    const t = 0.3;
    const SEG = { a: [0, H / 2 - t / 2, 1], b: [W / 2 - t / 2, H / 4, 0], c: [W / 2 - t / 2, -H / 4, 0], d: [0, -H / 2 + t / 2, 1], e: [-W / 2 + t / 2, -H / 4, 0], f: [-W / 2 + t / 2, H / 4, 0], g: [0, 0, 1] };
    const DIG = { 7: "abc", 5: "afgcd", 2: "abged" };
    const yc = QY - 1.2;
    const geos = [];
    const put = (u, v, horiz) => geos.push(placed(horiz ? box(0.12, t, W - 0.12, 0.05) : box(0.12, H / 2 - 0.08, t, 0.05), { pos: [FX, yc + v, QZ - u] }));
    for (const [ch, u0] of [["7", -2.05], ["5", 0.15], ["2", 1.9]]) for (const s of DIG[ch]) put(u0 + SEG[s][0], SEG[s][1], SEG[s][2]);
    for (const v of [-0.45, 0.45]) geos.push(placed(box(0.12, t, t, 0.05), { pos: [FX, yc + v, QZ + 0.95] }));
    part(mergeGeometries(geos), clockMat, 0, 0, 0, cabin, false);
    // the battery warning: a battery, its two posts, − and + (a pictogram, nothing written)
    const wy = QY - 4.9;
    const wg = [];
    const pw = (w, h, z, y) => wg.push(placed(box(0.12, h, w, 0.04), { pos: [FX, wy + y, QZ - z] }));
    pw(2.6, 0.22, 0, 0.75);
    pw(2.6, 0.22, 0, -0.75);
    pw(0.22, 1.72, -1.19, 0);
    pw(0.22, 1.72, 1.19, 0);
    pw(0.5, 0.32, -0.72, 1.02);
    pw(0.5, 0.32, 0.72, 1.02);
    pw(0.62, 0.16, -0.55, 0);
    pw(0.62, 0.16, 0.55, 0);
    pw(0.16, 0.62, 0.55, 0);
    A.warn = part(mergeGeometries(wg), warnMat, 0, 0, 0, cabin, false);
  }
  A.cluster = anchor(group, FX, QY - 3, QZ);
  // the steering wheel, its column; the ignition and the key; the seats; the mirror
  const [WX, WY, WZ] = DASH.wheel;
  const sw = new THREE.Group();
  sw.position.set(WX, WY, WZ);
  sw.quaternion.setFromUnitVectors(V(0, 0, 1), V(Math.cos(25 * DEG), Math.sin(25 * DEG), 0));
  cabin.add(sw);
  part(new THREE.TorusGeometry(DASH.wheelR, 1.5, 14, 64), trimMid, 0, 0, 0, sw);
  part(cyl(6, 4, 0.8, 32), trim, 0, 0, -1, sw).rotation.x = Math.PI / 2;
  for (const a of [0, Math.PI, -Math.PI / 2]) {
    const sp = part(box(2, DASH.wheelR - 5, 1.6, 0.6).translate(0, (DASH.wheelR - 5) / 2 + 5, 0), trimMid, 0, 0, -1.2, sw);
    sp.rotation.z = a + Math.PI / 2;
  }
  const column = part(cyl(3, 26, 0.5, 24), trim, (WX + 104) / 2, (WY + 84) / 2, WZ, cabin);
  column.rotation.z = Math.PI / 2 + 25 * DEG;
  const [KX, KY, KZ] = DASH.key;
  const barrel = part(cyl(1.8, 1.6, 0.3, 32), trimMid, KX + 0.4, KY, KZ, cabin, false);
  barrel.rotation.z = Math.PI / 2;
  part(new THREE.TorusGeometry(1.8, 0.28, 8, 32), steel, KX + 1.2, KY, KZ, cabin, false).rotation.y = Math.PI / 2;
  const key = new THREE.Group();
  key.position.set(KX + 1.2, KY, KZ);
  cabin.add(key);
  const keyHead = part(box(1.0, 4.2, 3.0, 0.45), solid(grey(0.025), { rough: 0.45, coat: 0.4 }), 3.4, 0, 0, key);
  keyHead.rotation.y = 0;
  part(box(3.4, 0.9, 0.24, 0.1), steel, 1.2, 0, 0, key, false);
  part(new THREE.TorusGeometry(0.75, 0.2, 8, 20), steel, 4.5, 2.4, 0, key, false);
  fadeSkin.push(keyHead.material);
  A.key = key;
  for (const sz of [1, -1]) {
    const seat = new THREE.Group();
    seat.position.set(...DASH.seat);
    seat.position.z = sz * Math.abs(DASH.seat[2]);
    cabin.add(seat);
    part(box(46, 12, 48, 5), seatMat, 0, 2, 0, seat);
    const back = part(box(11, 62, 48, 5), seatMat, 26, 36, 0, seat);
    back.rotation.z = -0.2;
    part(box(9, 15, 26, 4), seatMat, 33, 74, 0, seat).rotation.z = -0.2;
  }
  part(box(3, 6, 22, 1.4), trim, 148, 130.5, 0, cabin); //                     the rear-view mirror
  part(box(1.5, 6, 2, 0.5), trim, 149, 135, 0, cabin, false);

  /* ── THE BOOT: empty, carpeted; the booster's place in dots ── */
  const boot = new THREE.Group();
  car.c.add(boot);
  const carpet = solid(new THREE.Color(0.05, 0.052, 0.058), { rough: 0.95 }); // qualité 10/12: an anthracite boot carpet (the beige one was a nappe)
  const bootTrim = solid(grey(0.06), { rough: 0.85, double: true });
  fadeSkin.push(carpet, bootTrim);
  carpet.userData.finish = bootTrim.userData.finish = false;
  part(box(78, 2.5, 126, 0.8), carpet, 296, 62.8, 0, boot);
  for (const sg of [1, -1]) part(box(60, 40, 3, 1), bootTrim, 292, 84, sg * 66, boot);
  const seatBack = part(box(7, 52, 130, 2), bootTrim, 256, 88, 0, boot);
  seatBack.rotation.z = -0.1;
  const [BXs, , BZs] = BOOT.slot;
  const [SLW, SLD] = BOOT.slotSize;
  const sy = 64.3;
  const slot = fatLine([[BXs - SLW / 2, sy, BZs - SLD / 2], [BXs + SLW / 2, sy, BZs - SLD / 2], [BXs + SLW / 2, sy, BZs + SLD / 2], [BXs - SLW / 2, sy, BZs + SLD / 2], [BXs - SLW / 2, sy, BZs - SLD / 2]], { color: BRAND.veille, width: 2.6, dashed: true, dashSize: 1.3, gapSize: 1.0, opacity: 0 });
  slot.material.worldUnits = false;
  boot.add(slot);
  // the courtesy lamp: it comes on when the tailgate opens (a real light with a place, not a neon)
  const lampLens = part(box(5, 1, 2.4, 0.4), glow(INK, 1.2), 300, 104.2, 0, boot, false);
  const bootLight = new THREE.PointLight(0xffe2c4, 0, 0, 2);
  bootLight.position.set(300, 101, 0);
  boot.add(bootLight);
  // retouche vendeur 10/12: a second lamp over the floor (the boot read black at 270 px), and the booster's GHOST in its
  // place: a veille silhouette that pulses with `slot` — the film never sets the booster down in it (the duel is open)
  const bootFill = new THREE.PointLight(0xffe8d0, 0, 0, 2);
  bootFill.position.set(326, 96, 20);
  boot.add(bootFill);
  const ghostMat = new THREE.MeshBasicMaterial({ color: BRAND.veille, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending });
  const ghostGeo = box(BOOSTER.size[0], BOOSTER.size[1], BOOSTER.size[2], 1.2);
  const ghost = new THREE.Mesh(ghostGeo, ghostMat);
  ghost.position.set(BOOT.slot[0], BOOT.slot[1] + 0.6 + BOOSTER.size[1] / 2, BOOT.slot[2]);
  const ghostEdge = new THREE.LineSegments(new THREE.EdgesGeometry(ghostGeo, 30), new THREE.LineBasicMaterial({ color: BRAND.veille, transparent: true, opacity: 0, depthWrite: false }));
  ghost.add(ghostEdge);
  ghost.visible = false;
  boot.add(ghost);
  A.boot = anchor(group, ...BOOT.slot);

  /* ── THE OTHER PARKED CARS (`street`): the same skin, frosted, dark windows ── */
  // qualité 10/12: real car colours — a pale silver, an anthracite, a pearl white
  const PARKED_PAINT = [new THREE.Color(0.2, 0.205, 0.21), new THREE.Color(0.022, 0.024, 0.027), new THREE.Color(0.5, 0.5, 0.48)];
  const parked = STREET.parked.map(([x, z], k) => {
    const pc = carMeshes(PARKED_PAINT[k % PARKED_PAINT.length]);
    pc.c.position.set(x, 0, z);
    const sh = makeContact({ amount: 0.55 });
    sh.scale.set(470, 205, 1);
    sh.position.set((NOSE + TAIL) / 2, 0.3, 0);
    pc.c.add(sh);
    pc.mats = Object.values(pc.M).concat([pc.lidUnder.material, pc.pipe.material, sh.material]);
    pc.c.visible = false;
    group.add(pc.c);
    return pc;
  });

  // qualité 10/12: two cars always parked further along the kerb (the street lives in every oblique shot)
  for (const [x, z, k] of [[-1520, 2, 0], [2060, -3, 1]]) {
    const pc = carMeshes(PARKED_PAINT[k]);
    pc.c.position.set(x, 0, z);
    const sh = makeContact({ amount: 0.55 });
    sh.scale.set(470, 205, 1);
    sh.position.set((NOSE + TAIL) / 2, 0.3, 0);
    pc.c.add(sh);
    group.add(pc.c);
  }

  /* ── YOU: the glass figure, dark gloves; your breath; the exhaust's steam ── */
  const fig = makeFigure({ skin: 0x4a4643, hands: "flat", shell: true, order: 18, through: 0.12 });
  fig.head.material = fig.body;
  asShell(fig.head, 18);
  fig.group.position.set(...YOU.at);
  fig.group.rotation.y = YOU.face;
  fig.shadow.visible = true;
  fig.group.visible = false;
  group.add(fig.group);
  fig.flesh.userData.base = 1;
  const toLocal = new THREE.Matrix4().makeRotationY(-YOU.face);
  const facing = V(Math.sin(YOU.face), 0, Math.cos(YOU.face));
  const [HX, HY, HZ] = BOOSTER.held.at;
  const wristLift = V(HX, HY - BOOSTER.size[1] / 2 - 1.3, HZ).addScaledVector(facing, -8).sub(V(...YOU.at)).applyMatrix4(toLocal);
  const wristRest = V(-20.5, 92, 3);
  const handLay = { dir: V(0, 0, 1), palm: V(0, 1, 0) };
  const wristNow = V();
  const ELBOW = V(-0.45, -1, -0.25);
  A.hand = anchor(group, HX, HY, HZ);
  // the glove's cuff, up the forearm (the mitten alone reads as a puck)
  const cuff = new THREE.Mesh(lathe([[3.1, 0], [3.5, 2], [3.9, 9], [3.6, 9.6], [0.1, 9.6]], 24, { crease: 50 }), fig.flesh);
  cuff.castShadow = true;
  fig.group.add(cuff);
  const FACE = V(...YOU.at).add(V(0, 160, 0)).addScaledVector(facing, 12);
  const breath = makePuffs(8, 71, 0);
  group.add(breath.mesh);
  const steam = makePuffs(12, 23, 1);
  steam.u.uOrigin.value.set(EXHAUST.at[0] + 2, EXHAUST.at[1], EXHAUST.at[2]);
  group.add(steam.mesh);
  A.exhaust = anchor(group, ...EXHAUST.at);
  // retouche vendeur 10/12: the headlamps' light on the frosted road ahead, and the cabin lit from the dash (both `idle`)
  const headBeams = [1, -1].map((sg) => {
    const L = new THREE.PointLight(0xfff0dc, 0, 0, 2);
    L.position.set(CAR.nose - 30, 62, sg * 60);
    L.visible = false;
    group.add(L);
    return L;
  });
  const cabinGlow = new THREE.PointLight(0xffe6c8, 0, 0, 2);
  cabinGlow.position.set(DASH.cluster[0] - 8, DASH.cluster[1] + 6, DASH.cluster[2] - 10);
  cabinGlow.visible = false;
  group.add(cabinGlow);

  /* ── the state ── */
  let lastT = NaN;
  let lastC = 0;
  let spin = 0; // crank turns per second, from the samples (the teeth and the fan melt when it is fast)
  const tipW = V();
  const rodDir = V();
  const UPV = V(0, 1, 0);
  const st = { skin: -1, street: -1, you: -1 };

  const api = {
    group, A,
    /**
     * The light of the place, on the stage (world.js, every frame, AFTER setMood): `on` 1 the frost dawn — the studio's
     * key and its softboxes turned down to a cold sky's light, the rim become the LOW SUN (warm, strong, from behind the
     * car) — 0 the studio as kit/lib/stage.js makes it (the next file's kitchen).
     */
    light(stage, on, fs = 0) {
      const L = stage.lights;
      // retouche vendeur 10/12: on the whole-car shots (the light's size fs ≥ 200) the key drops: the car stands in
      // contre-jour, its volume read by the low sun's liseré and the sky's gradient, not lit flat from the front
      const wide = smooth(150, 250, fs) * on;
      L.key.intensity = mix(STUDIO.key, DAWN.key, on) * (1 - 0.65 * wide);
      L.hemi.intensity = mix(STUDIO.hemi, DAWN.hemi, on) * (1 - 0.25 * wide);
      L.fill.intensity = mix(STUDIO.fill, DAWN.fill, on);
      stage.scene.environmentIntensity = mix(STUDIO.env, DAWN.env, on);
      stage.grade.contrast = mix(1.16, DAWN_GRADE.contrast, on);
      stage.grade.pivot = mix(0.36, DAWN_GRADE.pivot, on);
      stage.grade.vignette = mix(0.22, DAWN_GRADE.vignette, on);
      if (on > 0) {
        L.rim.color.setRGB(...SUN.warm);
        L.rim.intensity = DAWN.rim;
      }
    },
    update(p, time, px) {
      dress.update(p, time, px);
      void px;
      /* the sun: its disc, sample by sample (the stage's 16 samples sit 1/960 s apart) */
      {
        const d = SUN_DISC[Math.floor(time * 960 + 0.5) & 15];
        sunLight.position.copy(SUN_AIM).addScaledVector(SUN_DIR, SUN_REACH).addScaledVector(SUN_U, d[0]).addScaledVector(SUN_V, d[1]);
      }
      /* skin: the paint fades, the glass and the lines come up; the bay and the cabin go; the block turns to glass */
      if (p.skin !== st.skin) {
        st.skin = p.skin;
        const a = smooth(0.3, 1, p.skin);
        const xr = 1 - smooth(0, 0.75, p.skin);
        for (const m of paintMats) fadeMat(m, a);
        for (const m of fadeSkin) fadeMat(m, a);
        fadeMat(crankcaseMat, a);
        fadeMat(gearboxMat, a);
        bay.visible = cabin.visible = boot.visible = a > 0.004;
        shell.uniforms.uAmount.value = xr;
        engGlass.uniforms.uAmount.value = xr;
        for (const t of twins) t.visible = xr > 0.003;
        for (const t of engTwins) t.visible = xr > 0.003;
        for (const l of lineList) {
          l.material.opacity = 0.5 * xr;
          l.visible = xr > 0.01;
        }
        const seeIn = p.skin < 0.98;
        for (let k = 0; k < 4; k++) pistons[k].visible = rods[k].visible = seeIn;
        crankShaft.visible = seeIn;
      }
      /* frost */
      const fr = p.frost;
      for (let k = 0; k < frostables.length; k++) frostables[k].userData.u.uFrost.value = fr;
      /* the bonnet, its prop rod; the tailgate; the place in the boot */
      car.bonnet.rotation.z = -CAR.bonnet.open * p.bonnet;
      rod.visible = p.bonnet > 0.97 && p.skin > 0.3;
      if (rod.visible) {
        car.bonnet.updateMatrix();
        tipW.copy(ROD_TIP).applyMatrix4(car.bonnet.matrix);
        rodDir.subVectors(tipW, ROD_FOOT);
        const len = rodDir.length();
        rod.position.copy(ROD_FOOT);
        rod.quaternion.setFromUnitVectors(UPV, rodDir.multiplyScalar(1 / len));
        rod.scale.set(1, len, 1);
      }
      car.gate.rotation.z = CAR.boot.open * p.boot;
      bootLight.intensity = 6000 * p.boot;
      bootFill.intensity = 5000 * p.boot;
      setGlow(lampLens.material, 1.2 * p.boot);
      const beat = 0.5 + 0.5 * Math.sin(time * 2 * Math.PI * 0.8); // the ghost and its place breathe, slow
      slot.material.opacity = p.slot * (0.7 + 0.3 * beat);
      slot.visible = p.slot > 0.01;
      ghost.visible = p.slot > 0.01 && p.skin > 0.5;
      ghostMat.opacity = p.slot * (0.06 + 0.1 * beat);
      ghostEdge.material.opacity = p.slot * (0.35 + 0.4 * beat);
      /* the dashboard, the warning light, the key */
      setGlow(dialMat, 0.75 * p.dash);
      setGlow(clockMat, 1.5 * p.dash);
      setGlow(warnMat, 1.8 * p.warn * p.dash);
      A.warn.visible = p.warn * p.dash > 0.01;
      key.rotation.x = -70 * DEG * p.key;
      /* the crank: flywheel, ring, pistons, rods, pulleys, alternator; the starter's pinion */
      const dt = time - lastT;
      if (dt > 1e-5 && dt < 0.25) spin = Math.abs(p.crank - lastC) / dt;
      lastT = time;
      lastC = p.crank;
      const phi = -p.crank * Math.PI * 2;
      fly.rotation.z = phi;
      crankPulley.rotation.z = phi;
      crankShaft.rotation.y = phi;
      altRotor.rotation.z = (phi * 7) / 3;
      const fast = spin * SHUTTER; // turns covered by one frame's shutter
      flyMat.userData.u.uTeeth.value = 1 - smooth(0.006, 0.02, fast);
      fanBlades.visible = mark.visible = fast * 7 / 3 < 0.06;
      fanDisc.visible = !fanBlades.visible;
      for (let k = 0; k < 4; k++) {
        const ph = k === 0 || k === 3 ? phi : phi + Math.PI;
        const pxn = CX - STROKE_R * Math.sin(ph);
        const pyn = CY + STROKE_R * Math.cos(ph);
        const sx = STROKE_R * Math.sin(ph);
        const yp = pyn + Math.sqrt(ROD_L * ROD_L - sx * sx);
        pistons[k].position.y = yp + 2.6;
        rods[k].position.set(pxn, pyn, ENGINE.cylinders[k]);
        rods[k].rotation.z = Math.atan2(-(CX - pxn), yp - pyn);
        rods[k].scale.y = Math.hypot(CX - pxn, yp - pyn);
      }
      pinion.position.z = mix(29.6, 26, smooth(0, 1, p.pinion));
      pinion.rotation.z = -phi * 12;
      /* idle: the engine rocks on its mounts, slowly; the steam rolls out into the sun */
      const id = p.idle;
      eng.rotation.z = id * 0.006 * (0.7 * Math.sin(time * 2 * Math.PI * 1.9) + 0.3 * Math.sin(time * 2 * Math.PI * 3.1 + 1));
      eng.position.y = CY + id * 0.12 * Math.sin(time * 2 * Math.PI * 2.6);
      steam.u.uAmount.value = id;
      steam.u.uTime.value = time;
      // retouche vendeur 10/12: the reward made visible — the headlamps and the dash light up as the engine catches
      car.M.body.userData.u.uLamp.value = id; // ours only: the parked cars stay dark
      for (const L of headBeams) { L.intensity = 9000 * id; L.visible = id > 0.01; }
      cabinGlow.intensity = 2200 * id * p.dash;
      cabinGlow.visible = id * p.dash > 0.01;
      steam.mesh.visible = id > 0.01;
      /* you, your gloved hand under the booster, your breath */
      if (p.you !== st.you) {
        st.you = p.you;
        fig.group.visible = p.you > 0.01;
        fig.body.uniforms.uAmount.value = p.you;
        fadeMat(fig.flesh, p.you);
      }
      if (fig.group.visible) {
        wristNow.lerpVectors(wristRest, wristLift, smooth(0, 1, p.lift));
        fig.reach("R", wristNow, p.lift > 0.02 ? ELBOW : null, p.lift > 0.02 ? handLay : undefined);
        const arm = fig.arms.R;
        rodDir.subVectors(arm.elbow, arm.at).normalize();
        cuff.position.copy(arm.at).addScaledVector(rodDir, -0.5);
        cuff.quaternion.setFromUnitVectors(UPV, rodDir);
      }
      const b = breath.u;
      b.uAge.value = p.breath;
      breath.mesh.visible = p.breath > 0.001 && p.breath < 0.999;
      if (p.you > 0.5) {
        b.uView.value = 0;
        b.uOrigin.value.copy(FACE);
        b.uWind.value.set(facing.x * 0.8, 0.12, facing.z * 0.8 - 0.2);
        b.uScale.value = 1;
        b.uGain.value = 0.11;
      } else {
        b.uView.value = 1; // no one in the frame: the puff enters from its left edge, close to the lens
        // retouche 09/12: at 150 cm the wing in the foreground hid it (seen on no frame of the hook) — now IN FRONT of the
        // nearest bodywork, mid-low on the left, a little brighter
        // retouche vendeur 10/12: at 0,3 s it read as a white ball at the left edge — larger, fainter, entering from
        // outside the frame: a veil that crosses, never a blob
        b.uOrigin.value.set(-27, -7, -70);
        b.uWind.value.set(1, 0.3, 0);
        b.uScale.value = 0.8;
        b.uGain.value = 0.15;
      }
      /* the street: the other parked cars */
      if (p.street !== st.street) {
        st.street = p.street;
        const a = p.street;
        for (const pc of parked) {
          pc.c.visible = a > 0.01;
          for (const m of pc.mats) if (m.isMeshStandardMaterial) fadeMat(m, a);
        }
      }
    },
  };
  return api;
}
