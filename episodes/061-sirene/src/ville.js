// DOSSIER 061 — Sirène : THE TOWN, aux rayons X. Centimetres, y up, the street is y = 0 (plan.js BLDG … PREFECTURE).
// Brief: docs/061-decors.md § ville.js. Journal: docs/journal/061-ville.md.
//
//   buildVille() → {
//     group,                   world coordinates (no transform of its own)
//     A: { roof, parapet, you, door, school, parent, prefecture, street },   anchors (Object3D; you, parent follow them)
//     quartier,                L06's neighbourhood (buildQuartier), the town beyond and its lights to the horizon
//     update(p, time, px)      every frame, sixteen times: plain numbers, no allocation
//   }
//   p = { shell, day, pigeons, you, look, leave, home, crowd, school, parent, murk }   (each one: world.js · FIRST)
//
// WHAT IT IS
//   · a street of Rouen: two rows of façades along x (the siren's side, z ≤ 500; yours, z ≥ 1700), slate gables and
//     zinc mansards, dormers, chimney stacks on the party walls, a few half-timbered fronts (colombages); behind them
//     more rows and streets out to ≈ 90 m, then lower blocks of glass out to the prefecture, ≈ 500 m to the west.
//     Everything there is glass (one shell per family) and fine lines (pixel-wide, fogged with distance)
//   · the siren's building: six storeys, a flat roof — the terrace (a fine grid) and its parapet, a zinc coping on the
//     street side where the nine pigeons perch
//   · the street: kerbs, parked cars of glass, a lantern on your façade (its pool of light: you stand in it), your
//     door (solid, it opens inward on a lit hall and slams), the school closing the street (its windows: veille)
//   · the people (kit figures of glass): you, the parent, six passers-by at noon
//   · the day (`day` 1): windows and lanterns off, the sunlit strip of the street with the hard stepped shadow of the
//     siren's row (sun at ≈ 62°, noon), your row's façades in the sun
//   · the murk: smoke come down over the street, dark from above, signal from underneath; never up at the head
import * as THREE from "three";
import { BRAND } from "@kit/brand.js";
import { glass, asShell, solid, glow, setGlow, box, anchor, lineMat, mergeGeometries } from "@kit/build3d.js";
import { LineSegments2 } from "three/addons/lines/LineSegments2.js";
import { LineSegmentsGeometry } from "three/addons/lines/LineSegmentsGeometry.js";
import { makeFigure } from "@kit/figure.js";
import { makePool } from "@kit/atmo.js";
import { rng } from "@kit/rng.js";
import { buildQuartier } from "../../L06-blackout/src/terrain.js";
import { BLDG, STREET, ACROSS, DOOR, YOU, SCHOOL, PARENT, PIGEONS, PREFECTURE, HEADAT } from "./plan.js";
import { dressVille } from "./habillage.js";

const INK = new THREE.Color(BRAND.ink);
const VEILLE = new THREE.Color(BRAND.veille);
const SIGNAL = new THREE.Color(BRAND.signal);
const clamp01 = (x) => Math.min(1, Math.max(0, x));
const smooth = (a, b, x) => {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const lerp = (a, b, u) => a + (b - a) * u;
const F = 300; // a storey
/** Where L06's neighbourhood stands: north-east, beyond our rows (its blocks at z ≈ 111–155 m), lights all around. */
const QUARTER_AT = [1500, 0, 15500];
/** The sun at noon (« un mercredi à midi »): straight from the south-west side of the street, ≈ 62° high. */
const SUN_TAN = 1.9;
/** The hook's camera (docs/061-actes.md, candidate A): the pigeons' paths are laid through its frame. */
const HOOKCAM = { tx: -320, ty: 2140, tz: 320, d: 330, az: -28, el: -24, fov: 46 };
/** A point of the hook's frame: sx, sy in −1…1 across / up the portrait frame, at `depth` cm from its camera. */
function toHook(sx, sy, depth) {
  const { tx, ty, tz, d, az, el, fov } = HOOKCAM;
  const ra = (az * Math.PI) / 180;
  const re = (el * Math.PI) / 180;
  const c = new THREE.Vector3(tx + d * Math.sin(ra) * Math.cos(re), ty + d * Math.sin(re), tz + d * Math.cos(ra) * Math.cos(re));
  const f = new THREE.Vector3(tx, ty, tz).sub(c).normalize();
  const r = new THREE.Vector3().crossVectors(f, new THREE.Vector3(0, 1, 0)).normalize();
  const u = new THREE.Vector3().crossVectors(r, f);
  const ty2 = Math.tan(((fov / 2) * Math.PI) / 180);
  const tx2 = ty2 * (1080 / 1920);
  return c.addScaledVector(f, depth).addScaledVector(r, sx * tx2 * depth).addScaledVector(u, sy * ty2 * depth).toArray();
}
/** The main street's ends: it runs from the west into the school at +x. */
const MAIN = { x0: -9600, x1: 6000 };

/* ───────────────────────────── shaders ───────────────────────────── */

// THE WINDOWS: quads on the façades. aLit 1: lit (uLitC × uLit), else a faint pane (uDimC × uDim) with its croisée.
const WIN_VS = /* glsl */ `
  attribute float aLit; varying float vLit; varying vec2 vUv; varying float vDepth; varying vec3 vV;
  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vLit = aLit; vUv = uv; vDepth = -mv.z; vV = mv.xyz;
    gl_Position = projectionMatrix * mv;
  }`;
const WIN_FS = /* glsl */ `
  uniform vec3 uLitC, uDimC; uniform float uLit, uDim, uFar;
  varying float vLit; varying vec2 vUv; varying float vDepth; varying vec3 vV;
  void main() {
    // seen edge-on, a whole row of panes piles up into a sheet: they fade as the façade turns away
    vec3 n = normalize(cross(dFdx(vV), dFdy(vV)));
    float facing = abs(dot(n, normalize(-vV)));
    vec2 q = abs(vUv - 0.5);
    float fw = max(fwidth(vUv.x), 1e-4);
    float frame = smoothstep(0.5, 0.42, max(q.x, q.y));
    float mull = 1.0 - 0.55 * (1.0 - smoothstep(0.025, 0.06, min(q.x, abs(vUv.y - 0.62)))) * (1.0 - smoothstep(0.06, 0.2, fw));
    vec3 c = vLit > 0.5 ? uLitC * uLit * (0.75 + 0.25 * (1.0 - vUv.y)) : uDimC * uDim;
    gl_FragColor = vec4(c * frame * mull * smoothstep(0.12, 0.45, facing) * exp(-max(vDepth, 0.0) / uFar), 1.0);
  }`;

// A FINE GRID on a plane (the terrace's slabs): lines faded before they get under a pixel.
const GRID_VS = /* glsl */ `
  varying vec3 vW;
  void main() { vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`;
const GRID_FS = /* glsl */ `
  uniform vec3 uColor; uniform float uAmount, uCell; varying vec3 vW;
  void main() {
    vec2 g = vW.xz / uCell;
    vec2 fw = max(fwidth(g), vec2(1e-5));
    vec2 d = abs(fract(g - 0.5) - 0.5) / fw;
    vec2 l = (1.0 - smoothstep(0.9, 1.9, d)) * (1.0 - smoothstep(0.08, 0.3, fw));
    gl_FragColor = vec4(uColor * max(l.x, l.y) * uAmount, 1.0);
  }`;

// THE SUN ON THE STREET (day): sunlit where the siren's row (its heights in uRow) casts no shadow, a hard stepped edge.
const SUN_FS = /* glsl */ `
  uniform vec3 uColor; uniform float uAmount, uTan; uniform vec3 uRow[24]; varying vec3 vW;
  void main() {
    float h = 0.0;
    for (int i = 0; i < 24; i++) {
      vec3 r = uRow[i];
      h = max(h, (vW.x >= r.x && vW.x < r.y) ? r.z : 0.0);
    }
    float shade = h / uTan + 500.0;
    float lit = smoothstep(shade - 6.0, shade + 6.0, vW.z);
    float edge = smoothstep(${STREET.z1.toFixed(1)}, ${(STREET.z1 - 30).toFixed(1)}, vW.z);
    gl_FragColor = vec4(uColor * lit * edge * uAmount, 1.0);
  }`;

// THE MURK: smoke come down over the street. Dark from above (normal blending), patchy, drifting; gone near the eye.
const MURK_VS = /* glsl */ `
  varying vec3 vW; varying float vDepth;
  void main() { vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; vec4 mv = viewMatrix * w; vDepth = -mv.z; gl_Position = projectionMatrix * mv; }`;
const NOISE = /* glsl */ `
  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float vnoise(vec2 p) {
    vec2 i = floor(p); vec2 f = fract(p); f = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
  }
  float fbm(vec2 p) { return 0.55 * vnoise(p) + 0.3 * vnoise(p * 2.1 + 3.7) + 0.15 * vnoise(p * 4.3 + 9.1); }`;
const MURK_FS = /* glsl */ `
  uniform vec3 uColor; uniform float uAmount, uTime, uSeed, uLit; varying vec3 vW; varying float vDepth;
  ${NOISE}
  void main() {
    vec2 p = vW.xz / 1100.0 + vec2(uSeed, uSeed * 0.7) + vec2(-0.012, 0.035) * uTime;
    float n = fbm(p);
    float a = uLit > 0.0 ? smoothstep(0.3, 0.7, n) : smoothstep(0.4, 0.74, n);
    float edge = smoothstep(-7200.0, -5200.0, vW.x) * smoothstep(6200.0, 4800.0, vW.x) * smoothstep(-600.0, 400.0, vW.z) * smoothstep(3200.0, 2400.0, vW.z);
    float nearK = smoothstep(250.0, 1100.0, vDepth);
    a = clamp(a * edge * nearK * uAmount, 0.0, 1.0);
    if (uLit > 0.0) gl_FragColor = vec4(uColor * a * uLit, 1.0);
    else gl_FragColor = vec4(uColor, a);
  }`;

/* ───────────────────────────── the line sets ───────────────────────────── */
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
  const done = (width, opacity, fog = true) => {
    const geo = new LineSegmentsGeometry();
    geo.setPositions(a);
    const obj = new LineSegments2(geo, lineMat(BRAND.ink, width, { opacity, fog }));
    obj.renderOrder = 2;
    obj.frustumCulled = false;
    obj.userData.base = opacity;
    return obj;
  };
  return { a, seg, poly, boxE, done };
}

/** A prism: a profile in (z, y) pushed along x from x0 to x1 (roofs, gables, the pediment). */
function prism(profile, x0, x1) {
  const shape = new THREE.Shape(profile.map(([z, y]) => new THREE.Vector2(z, y)));
  const g = new THREE.ExtrudeGeometry(shape, { depth: x1 - x0, bevelEnabled: false });
  g.applyMatrix4(new THREE.Matrix4().set(0, 0, 1, x0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 0, 0, 1));
  g.deleteAttribute("uv");
  return g;
}
const boxGeo = (x0, x1, y0, y1, z0, z1) => {
  const g = new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0).translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2).toNonIndexed();
  g.deleteAttribute("uv");
  return g;
};

/* ───────────────────────────── a pigeon (solid, light grey) ───────────────────────────── */
function makePigeon(bodyM, wingM, darkM) {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), bodyM);
  body.scale.set(7, 7, 15);
  body.position.set(0, 0, 0);
  const head = new THREE.Mesh(new THREE.SphereGeometry(4.6, 16, 12), darkM);
  head.position.set(0, 6, 13);
  const beak = new THREE.Mesh(new THREE.ConeGeometry(1.2, 4, 8).rotateX(Math.PI / 2), wingM);
  beak.position.set(0, 5.4, 18.5);
  const tail = new THREE.Mesh(new THREE.BoxGeometry(9, 1.2, 12), darkM);
  tail.position.set(0, 1, -17);
  g.add(body, head, beak, tail);
  const wings = [];
  for (const s of [1, -1]) {
    const pivot = new THREE.Group();
    pivot.position.set(s * 5, 3, 1);
    // a wing: broad at the shoulder, a point at the tip (outline in its own plane, x out, z forward)
    const shape = new THREE.Shape([new THREE.Vector2(0, 8), new THREE.Vector2(14, 7), new THREE.Vector2(32, -4), new THREE.Vector2(18, -9), new THREE.Vector2(0, -8)]);
    const geo = new THREE.ExtrudeGeometry(shape, { depth: 1.2, bevelEnabled: false }).rotateX(Math.PI / 2);
    if (s < 0) geo.scale(-1, 1, 1);
    const w = new THREE.Mesh(geo, wingM);
    pivot.add(w);
    g.add(pivot);
    wings.push(pivot);
  }
  for (const m of [body, head, tail]) m.castShadow = true;
  return { group: g, wings, side: [1, -1] };
}

/* ───────────────────────────── the walk of a figure (no allocation) ───────────────────────────── */
const _a = new THREE.Vector3();
const _b = new THREE.Vector3();
const _c = new THREE.Vector3();
const _d = new THREE.Vector3();
/** ph: the gait's phase (radians, from the distance walked), amp 0 standing → 1 walking, run 0 → 1 running. */
function gait(f, ph, amp, run = 0) {
  const s = Math.sin(ph);
  const c = Math.cos(ph);
  const stride = amp * lerp(20, 36, run);
  const lift = amp * lerp(7, 18, run);
  f.leg("L", _a.set(8.6, 8 + lift * Math.max(0, c), stride * s));
  f.leg("R", _b.set(-8.6, 8 + lift * Math.max(0, -c), -stride * s));
  const swing = amp * lerp(16, 26, run);
  const hy = lerp(92, 112, run);
  const hz = lerp(3, 16, run);
  f.reach("L", _c.set(lerp(20.5, 17, run), hy + 4 * run * s, hz - swing * s));
  f.reach("R", _d.set(lerp(-20.5, -17, run), hy - 4 * run * s, hz + swing * s));
}

/* ───────────────────────────── the town ───────────────────────────── */
export function buildVille() {
  const group = new THREE.Group();
  const R = rng(61);
  const near = lineSet(); // the main street's two rows, the school
  const far = lineSet(); //  the rows and streets beyond
  const hero = lineSet(); // the siren's building, yours, your door
  const pref = lineSet(); // the prefecture (not fogged: it is ≈ 500 m away)
  const roofL = lineSet(); // every roof but the heroes': what makes it Rouen from the parapet
  const blk = lineSet(); //   the lower blocks out to the prefecture (not fogged, faint)
  const G = { near: [], far: [], across: [], hero: [], school: [], blocks: [], pref: [], cars: [] };
  const win = { pos: [], uv: [], lit: [], idx: [] };
  const schoolWin = { pos: [], uv: [], lit: [], idx: [] };
  const sunRow = []; // (x0, x1, shadow height) of the siren's row, for the sun on the street

  /** A window quad on a façade facing ±z (face) at z, or facing −x (face 0) at x = z. */
  const addWin = (W, x0, x1, y0, y1, z, face, lit) => {
    const n = W.pos.length / 3;
    const off = face === 0 ? -3 : face * 3;
    if (face === 0) W.pos.push(z + off, y0, x1, z + off, y0, x0, z + off, y1, x0, z + off, y1, x1);
    else W.pos.push(x0, y0, z + off, x1, y0, z + off, x1, y1, z + off, x0, y1, z + off);
    W.uv.push(0, 0, 1, 0, 1, 1, 0, 1);
    W.lit.push(lit, lit, lit, lit);
    W.idx.push(n, n + 1, n + 2, n, n + 2, n + 3);
  };

  /**
   * One building of a row. b = { x0, x1, z0, z1, h, roof: "flat" | "gable" | "mansard", face (+1: its street front at
   * z1, −1 at z0), level: "near" | "far" | "hero", timber, dormers, chimney }.
   */
  const building = (b, glassList, L) => {
    const { x0, x1, z0, z1, h, face } = b;
    const zf = face > 0 ? z1 : z0;
    const zc = (z0 + z1) / 2;
    const depth = z1 - z0;
    glassList.push(boxGeo(x0, x1, 0, h, z0, z1));
    L.boxE(x0, x1, 0, h, z0, z1);
    const floors = Math.max(2, Math.round(h / F));
    const fh = h / floors;
    const detail = b.level !== "far";
    const RL = b.level === "hero" ? L : roofL; // the roofs read on their own: slopes, ridges, dormers, stacks
    // storeys on the street front, a cornice
    if (detail) for (let f = 1; f < floors; f++) L.seg(x0, f * fh, zf, x1, f * fh, zf);
    // the roof
    let top = h;
    if (b.roof === "gable") {
      const rh = depth * 0.42;
      glassList.push(prism([[z0, h], [z1, h], [zc, h + rh]], x0, x1));
      for (const x of [x0, x1]) RL.poly([[x, h, z0], [x, h + rh, zc], [x, h, z1]]);
      RL.seg(x0, h + rh, zc, x1, h + rh, zc);
      top = h + rh;
      if (b.dormers) {
        const n = Math.max(1, Math.floor((x1 - x0 - 200) / 360));
        for (let i = 0; i < n; i++) {
          const xm = x0 + ((i + 0.5) * (x1 - x0)) / n;
          const dz = face * (depth / 2) * 0.32; // the dormer's front, set back from the eaves
          const fz = zf - dz;
          const yb = h + rh * 0.32;
          const back = zf - face * (depth / 2) * 0.78;
          const [za, zb] = face > 0 ? [back, fz] : [fz, back];
          glassList.push(boxGeo(xm - 55, xm + 55, yb, yb + 140, za, zb));
          RL.poly([[xm - 55, yb, fz], [xm - 55, yb + 140, fz], [xm, yb + 195, fz], [xm + 55, yb + 140, fz], [xm + 55, yb, fz]], true);
          RL.seg(xm, yb + 195, fz, xm, yb + 195, back);
          addWin(win, xm - 34, xm + 34, yb + 18, yb + 120, fz, face, R() < 0.08 ? 1 : 0);
        }
      }
    } else if (b.roof === "mansard") {
      const b1 = 70;
      const mh = 330;
      glassList.push(prism([[z0, h], [z1, h], [z1 - b1, h + mh], [zc, h + mh + 70], [z0 + b1, h + mh]], x0, x1));
      for (const x of [x0, x1]) RL.poly([[x, h, z0], [x, h + mh, z0 + b1], [x, h + mh + 70, zc], [x, h + mh, z1 - b1], [x, h, z1]]);
      RL.seg(x0, h + mh, z0 + b1, x1, h + mh, z0 + b1);
      RL.seg(x0, h + mh, z1 - b1, x1, h + mh, z1 - b1);
      RL.seg(x0, h + mh + 70, zc, x1, h + mh + 70, zc);
      top = h + mh + 70;
      if (b.dormers) {
        const n = Math.max(1, Math.floor((x1 - x0 - 160) / 300));
        for (let i = 0; i < n; i++) {
          const xm = x0 + ((i + 0.5) * (x1 - x0)) / n;
          const fz = zf - face * 28;
          RL.poly([[xm - 50, h + 60, fz], [xm - 50, h + 230, fz], [xm, h + 275, fz], [xm + 50, h + 230, fz], [xm + 50, h + 60, fz]], true);
          addWin(win, xm - 32, xm + 32, h + 75, h + 210, fz, face, R() < 0.1 ? 1 : 0);
        }
      }
    } else {
      top = h;
    }
    // a chimney stack on the party wall
    if (b.chimney && b.roof !== "flat") {
      const cx = b.chimney < 0 ? x0 + 35 : x1 - 35;
      glassList.push(boxGeo(cx - 35, cx + 35, top - 90, top + 120, zc - 50, zc + 50));
      RL.boxE(cx - 35, cx + 35, top - 20, top + 120, zc - 50, zc + 50);
      if (detail) for (const k of [-1, 1]) RL.seg(cx + k * 14, top + 120, zc, cx + k * 14, top + 150, zc);
    }
    // the half-timbered front (Rouen): posts, rails, a cross in every other bay
    if (b.timber) {
      const bay = (x1 - x0) / Math.max(2, Math.round((x1 - x0) / 110));
      for (let f = 1; f < floors; f++) {
        const y0 = f * fh;
        const y1 = (f + 1) * fh;
        L.seg(x0, y0 + 85, zf, x1, y0 + 85, zf);
        for (let x = x0, k = 0; x < x1 - 1; x += bay, k++) {
          L.seg(x, y0, zf, x, y1, zf);
          if ((k + f) % 3 === 0) {
            L.seg(x, y0, zf, x + bay, y0 + 85, zf);
            L.seg(x + bay, y0, zf, x, y0 + 85, zf);
          }
        }
      }
    }
    // the windows of the street front
    if (b.level !== "farfar") {
      const n = Math.max(1, Math.floor((x1 - x0 - 60) / 240));
      const litP = b.level === "far" ? 0.025 : 0.05;
      for (let f = 1; f < floors; f++) {
        for (let i = 0; i < n; i++) {
          const xm = x0 + ((i + 0.5) * (x1 - x0)) / n;
          const lit = R() < litP ? 1 : 0;
          if (detail || lit) addWin(win, xm - 52, xm + 52, f * fh + 70, f * fh + 70 + Math.min(190, fh - 95), zf, face, lit);
        }
      }
      // the ground floor: a shop window, or a door and a window
      if (detail) addWin(win, x0 + 60, x0 + Math.min(x1 - x0 - 60, 330), 40, 240, zf, face, 0);
    }
    return top;
  };

  /** A row of buildings along x, its street front facing `face`. */
  const row = (xa, xb, z0, z1, face, level, gaps = [], fixed = []) => {
    const list = level === "far" ? G.far : G.near;
    const L = level === "far" ? far : near;
    let x = xa;
    while (x < xb - 300) {
      const gap = gaps.find((g) => x >= g[0] - 1 && x < g[1]);
      if (gap) {
        x = gap[1];
        continue;
      }
      const fix = fixed.find((f) => x >= f.x0 - 1 && x < f.x1);
      if (fix) {
        x = fix.x1;
        continue;
      }
      let w = 700 + Math.floor(R() * 8) * 100;
      const nextFix = fixed.find((f) => f.x0 > x);
      const nextGap = gaps.find((g) => g[0] > x);
      const stop = Math.min(xb, nextFix ? nextFix.x0 : Infinity, nextGap ? nextGap[0] : Infinity);
      if (x + w > stop - 400) w = stop - x;
      if (w < 300) {
        x = stop;
        continue;
      }
      const h = (level === "far" ? 1200 : 1350) + Math.floor(R() * 4) * F * 0.5 + (R() < 0.25 ? F : 0);
      const roof = R() < 0.55 ? "gable" : "mansard";
      const b = { x0: x, x1: x + w, z0, z1, h, roof, face, level, dormers: level !== "far" || R() < 0.3, chimney: R() < 0.7 ? (R() < 0.5 ? -1 : 1) : 0, timber: level === "near" && R() < 0.3 && h < 1700 };
      const top = building(b, list, L);
      if (face > 0 && z1 === BLDG.z1) sunRow.push(x, x + w, roof === "gable" ? h + ((z1 - z0) * 0.42) / 2 : h + 200);
      void top;
      x += w;
    }
  };

  /* ── the siren's building: six storeys, the flat roof, its parapet (hero) ── */
  {
    const { x0, x1, z0, z1, h, parapet } = BLDG;
    G.hero.push(boxGeo(x0, x1, 0, h, z0, z1));
    hero.boxE(x0, x1, 0, h, z0, z1);
    for (let f = 1; f < 6; f++) hero.seg(x0, f * F, z1, x1, f * F, z1);
    const t = 25;
    for (const [a0, a1, b0, b1] of [[x0, x1, z1 - t, z1], [x0, x1, z0, z0 + t], [x0, x0 + t, z0, z1], [x1 - t, x1, z0, z1]]) G.hero.push(boxGeo(a0, a1, h, h + parapet, b0, b1));
    hero.poly([[x0, h + parapet, z0], [x1, h + parapet, z0], [x1, h + parapet, z1], [x0, h + parapet, z1]], true);
    hero.poly([[x0 + t, h + parapet, z0 + t], [x1 - t, h + parapet, z0 + t], [x1 - t, h + parapet, z1 - t], [x0 + t, h + parapet, z1 - t]], true);
    for (const [x, z] of [[x0 + t, z0 + t], [x1 - t, z0 + t], [x1 - t, z1 - t], [x0 + t, z1 - t]]) hero.seg(x, h, z, x, h + parapet, z);
    // the stair housing on the terrace (the way up to the siren), far from the mast
    G.hero.push(boxGeo(420, 760, h, h + 240, -560, -260));
    hero.boxE(420, 760, h, h + 240, -560, -260);
    const n = 6;
    for (let f = 1; f < 6; f++) for (let i = 0; i < n; i++) {
      const xm = x0 + ((i + 0.5) * (x1 - x0)) / n;
      addWin(win, xm - 55, xm + 55, f * F + 70, f * F + 255, z1, 1, R() < 0.12 ? 1 : 0);
    }
    addWin(win, -180, 180, 30, 250, z1, 1, 0); // the entrance
    sunRow.push(x0, x1, h + parapet);
  }

  /* ── your building across the street: five storeys, a slate roof, dormers; your door ── */
  {
    const b = { x0: ACROSS.x0, x1: ACROSS.x1, z0: ACROSS.z0, z1: ACROSS.z1, h: ACROSS.h, roof: "gable", face: -1, level: "hero", dormers: true, chimney: 1 };
    building(b, G.across, hero);
    hero.boxE(DOOR.at[0] - DOOR.w / 2 - 12, DOOR.at[0] + DOOR.w / 2 + 12, 0, DOOR.h + 14, DOOR.at[2] - 4, DOOR.at[2] + 2);
  }

  /* ── the main street's rows (near) ── */
  row(MAIN.x0, MAIN.x1, BLDG.z0, BLDG.z1, 1, "near", [[-5400, -4400], [2900, 3900]], [{ x0: BLDG.x0, x1: BLDG.x1 }]);
  row(MAIN.x0, MAIN.x1, ACROSS.z0, ACROSS.z1, -1, "near", [[-4800, -3800], [3600, 4600]], [{ x0: ACROSS.x0, x1: ACROSS.x1 }]);
  // back to back with them, and the rows of the other streets (far)
  row(-9600, 9600, -1900, -900, -1, "far", [[-5400, -4400], [2900, 3900]]);
  row(-9600, 9600, 2900, 3900, 1, "far", [[-4800, -3800], [3600, 4600]]);
  for (const a of [-5500, -9100]) {
    row(-9600, 9600, a, a + 1000, -1, "far", [[-1500, -600], [4200, 5100]]);
    row(-9600, 9600, a + 1200, a + 2400, 1, "far", [[-1500, -600], [4200, 5100]]);
  }
  for (const a of [5100, 8700]) {
    row(-9600, 9600, a, a + 1000, -1, "far", [[-800, 200], [4800, 5700]]);
    row(-9600, 9600, a + 1200, a + 2400, 1, "far", [[-800, 200], [4800, 5700]]);
  }
  // behind the school, the block goes on
  row(7900, 9600, -700, 500, 1, "far");
  row(7900, 9600, 1700, 2700, -1, "far");

  /* ── the school that closes the street: three storeys, a pediment, its façade toward −x (toward you) ── */
  {
    const { x, z0, z1, h } = SCHOOL;
    const x1 = x + 1500;
    G.school.push(boxGeo(x, x1, 0, h, z0, z1));
    near.boxE(x, x1, 0, h, z0, z1);
    G.school.push(boxGeo(x - 1, x1, h, h + 60, z0 - 20, z1 + 20));
    const zc = (z0 + z1) / 2;
    // the pediment over the middle bay, the clock in it, the roof
    near.poly([[x, h + 60, zc - 420], [x, h + 300, zc], [x, h + 60, zc + 420]]);
    near.poly([[x, h + 160, zc - 40], [x, h + 200, zc], [x, h + 160, zc + 40], [x, h + 120, zc]], true);
    G.school.push(prism([[z0, h + 60], [z1, h + 60], [zc, h + 420]], x + 20, x1));
    for (let f = 1; f < 3; f++) near.seg(x, (f * h) / 3, z0, x, (f * h) / 3, z1);
    const cols = 6;
    for (let f = 0; f < 3; f++) for (let i = 0; i < cols; i++) {
      const zm = z0 + ((i + 0.5) * (z1 - z0)) / cols;
      if (f === 0 && (i === 2 || i === 3)) continue; // the gate
      addWin(schoolWin, zm - 80, zm + 80, (f * h) / 3 + 90, (f * h) / 3 + 300, x, 0, 1);
    }
    // the gate and its railing on the pavement
    near.poly([[x - 2, 0, zc - 160], [x - 2, 260, zc - 160], [x - 2, 300, zc], [x - 2, 260, zc + 160], [x - 2, 0, zc + 160]]);
    for (let k = -140; k <= 140; k += 35) near.seg(x - 4, 0, zc + k, x - 4, 240, zc + k);
  }

  /* ── the street: kerbs, cars, the lantern on your façade ── */
  {
    const kz = [STREET.z0 + STREET.walk, STREET.z1 - STREET.walk];
    for (const z of kz) {
      near.seg(MAIN.x0, 14, z, SCHOOL.x, 14, z);
      near.seg(MAIN.x0, 0, z, SCHOOL.x, 0, z);
    }
    // the cross streets' kerbs, where they open
    for (const [g0, g1, z, s] of [[-5400, -4400, BLDG.z1, -1], [2900, 3900, BLDG.z1, -1], [-4800, -3800, ACROSS.z0, 1], [3600, 4600, ACROSS.z0, 1]]) {
      near.seg(g0 + 200, 14, z, g0 + 200, 14, z + s * 1100);
      near.seg(g1 - 200, 14, z, g1 - 200, 14, z + s * 1100);
    }
    // parked cars (glass): along both kerbs, never on your pavement nor the parent's
    const car = (x, z, dir) => {
      const L = 420;
      const W = 176;
      const g = [];
      g.push(boxGeo(-L / 2, L / 2, 22, 82, -W / 2, W / 2));
      g.push(prism([[-W / 2 + 8, 82], [W / 2 - 8, 82], [W / 2 - 20, 140], [-W / 2 + 20, 140]], -L / 2 + 110, L / 2 - 120));
      for (const ax of [-L / 2 + 75, L / 2 - 75]) for (const s of [-1, 1]) {
        const wg = new THREE.CylinderGeometry(31, 31, 18, 18).rotateX(Math.PI / 2).translate(ax, 31, s * (W / 2 - 12)).toNonIndexed();
        wg.deleteAttribute("uv");
        g.push(wg);
      }
      for (const geo of g) {
        geo.rotateY(dir > 0 ? 0 : Math.PI).translate(x, 0, z);
        G.cars.push(geo);
      }
    };
    for (const x of [-3600, -2400, 1300, 2500, 4700]) car(x, STREET.z0 + STREET.walk + 110, 1);
    for (const x of [-6200, -2700, 4900]) car(x, STREET.z1 - STREET.walk - 110, -1);
  }

  /* ── the prefecture, far to the west: a U round its cour d'honneur, a pavilion and its pediment, a flag ── */
  const prefGroup = new THREE.Group();
  {
    const H = 1600;
    const M = 520; // the mansard
    const half = PREFECTURE.w / 2;
    const parts = [
      [-half, half, -900, 0], // the main body
      [-half, -half + 1000, 0, 2600], // the wings
      [half - 1000, half, 0, 2600],
    ];
    for (const [x0, x1, z0, z1] of parts) {
      G.pref.push(boxGeo(x0, x1, 0, H, z0, z1));
      pref.boxE(x0, x1, 0, H, z0, z1);
      for (let f = 1; f < 3; f++) pref.poly([[x0, (f * H) / 3, z0], [x1, (f * H) / 3, z0], [x1, (f * H) / 3, z1], [x0, (f * H) / 3, z1]], true);
    }
    // mansards on the three bodies
    G.pref.push(prism([[-900, H], [0, H], [-90, H + M], [-810, H + M]], -half, half));
    pref.seg(-half, H + M, -90, half, H + M, -90);
    pref.seg(-half, H + M, -810, half, H + M, -810);
    for (const xs of [-half, half - 1000]) {
      const side = prism([[xs, H], [xs + 1000, H], [xs + 910, H + M], [xs + 90, H + M]], 0, 2600);
      // (a prism along x turned to run along z)
      side.applyMatrix4(new THREE.Matrix4().set(0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 0, 0, 1));
      G.pref.push(side);
      pref.seg(xs + 90, H + M, 0, xs + 90, H + M, 2600);
      pref.seg(xs + 910, H + M, 0, xs + 910, H + M, 2600);
    }
    // the central pavilion, its pediment toward the cour (+z), the flag on it
    G.pref.push(boxGeo(-800, 800, 0, H + 260, 0, 180));
    pref.boxE(-800, 800, 0, H + 260, 0, 180);
    pref.poly([[-850, H + 260, 182], [0, H + 720, 182], [850, H + 260, 182]], true);
    pref.poly([[-560, H + 330, 182], [0, H + 620, 182], [560, H + 330, 182]], true);
    for (const x of [-560, -280, 0, 280, 560]) pref.seg(x, 0, 184, x, H + 200, 184); // the columns
    pref.seg(0, H + 720, 90, 0, H + 1500, 90); // the flagpole
    // the railing that closes the cour, its gate
    for (let x = -half + 1000; x <= half - 1000; x += 120) pref.seg(x, 0, 2600, x, x > -350 && x < 350 ? 360 : 260, 2600);
    pref.seg(-half + 1000, 260, 2600, -350, 260, 2600);
    pref.seg(350, 260, 2600, half - 1000, 260, 2600);
    // the windows of the cour, row upon row
    for (let f = 0; f < 3; f++) {
      for (let x = -half + 1150; x < -900; x += 260) addWin(win, x, x + 110, (f * H) / 3 + 120, (f * H) / 3 + 380, 0, 1, 0);
      for (let x = 950; x < half - 1150; x += 260) addWin(win, x, x + 110, (f * H) / 3 + 120, (f * H) / 3 + 380, 0, 1, 0);
    }
  }
  const PREF_YAW = Math.atan2(PREFECTURE.at[0] - HEADAT[0], PREFECTURE.at[2] - HEADAT[2]); // its cour faces away from the siren

  /* ── lower blocks of glass between the town and the prefecture: the town goes on to it ── */
  {
    const R2 = rng(17);
    for (let gx = -46000; gx < 2000; gx += 3200) {
      for (let gz = -30000; gz < 14000; gz += 3000) {
        if (gx > -11000 && gz > -11000) continue; // our rows
        if (Math.abs(gx - PREFECTURE.at[0]) < 6000 && Math.abs(gz - PREFECTURE.at[2]) < 4500) continue;
        if (R2() < 0.2) continue;
        const w = 1600 + R2() * 1000;
        const d = 1200 + R2() * 900;
        const h = 1100 + Math.floor(R2() * 4) * 250;
        const x0 = gx + R2() * 400;
        const z0 = gz + R2() * 400;
        G.blocks.push(boxGeo(x0, x0 + w, 0, h, z0, z0 + d));
        G.blocks.push(prism([[z0, h], [z0 + d, h], [z0 + d / 2, h + d * 0.35]], x0, x0 + w));
        // their roofs only, in lines: enough for « the town goes on » seen from high up
        for (const x of [x0, x0 + w]) blk.poly([[x, h, z0], [x, h + d * 0.35, z0 + d / 2], [x, h, z0 + d]]);
        blk.seg(x0, h + d * 0.35, z0 + d / 2, x0 + w, h + d * 0.35, z0 + d / 2);
        blk.poly([[x0, h, z0], [x0 + w, h, z0], [x0 + w, h, z0 + d], [x0, h, z0 + d]], true);
      }
    }
  }

  /* ── the meshes ── */
  const shells = [];
  const shellMesh = (geos, mat, order = 20) => {
    if (!geos.length) return null;
    const m = new THREE.Mesh(mergeGeometries(geos), mat);
    m.frustumCulled = false;
    asShell(m, order);
    group.add(m);
    shells.push(m);
    return m;
  };
  const nearGlass = glass(BRAND.ink, { base: 0, rim: 0.075, power: 4, edge: 0.07, through: 0.08 });
  const farGlass = glass(BRAND.ink, { base: 0, rim: 0.1, power: 2.8, edge: 0.12, through: 0.08 });
  const blockGlass = glass(BRAND.ink, { base: 0, rim: 0.09, power: 3, edge: 0.1 });
  const acrossGlass = glass(BRAND.ink, { base: 0, rim: 0.09, power: 3.8, edge: 0.09, through: 0.1 });
  const heroGlass = glass(BRAND.ink, { base: 0, rim: 0.1, power: 3.6, edge: 0.1, through: 0.1 });
  const schoolGlass = glass(BRAND.ink, { base: 0, rim: 0.12, power: 3.2, edge: 0.12, through: 0.12 });
  const carGlass = glass(BRAND.ink, { base: 0, rim: 0.22, power: 2.2, edge: 0.3 });
  const prefGlass = glass(BRAND.ink, { base: 0.006, rim: 0.11, power: 3.6, edge: 0.06, through: 0.1 });
  shellMesh(G.hero, heroGlass, 20);
  shellMesh(G.across, acrossGlass, 20);
  shellMesh(G.near, nearGlass, 20);
  shellMesh(G.school, schoolGlass, 20);
  shellMesh(G.cars, carGlass, 20);
  shellMesh(G.far, farGlass, 20);
  shellMesh(G.blocks, blockGlass, 20);
  const prefMesh = new THREE.Mesh(mergeGeometries(G.pref), prefGlass);
  prefMesh.frustumCulled = false;
  asShell(prefMesh, 20);
  prefGroup.add(prefMesh);
  prefGroup.position.set(...PREFECTURE.at);
  prefGroup.rotation.y = PREF_YAW;
  group.add(prefGroup);
  const glassMats = [nearGlass, farGlass, blockGlass, acrossGlass, heroGlass, schoolGlass, carGlass, prefGlass];
  const glassBase = glassMats.map((m) => m.uniforms.uRim.value);

  const lines = [near.done(2, 0.34), far.done(2, 0.13), hero.done(2.2, 0.7), roofL.done(2, 0.4), blk.done(1.8, 0.28, false)];
  for (const l of lines) group.add(l);
  const prefLines = pref.done(2, 0.75, false);
  prefGroup.add(prefLines);
  lines.push(prefLines);

  // the windows (one mesh: the town's; one: the school's; the prefecture's live in its frame)
  const winMesh = (W, litC, dimC, far = 60000) => {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(W.pos, 3));
    g.setAttribute("uv", new THREE.Float32BufferAttribute(W.uv, 2));
    g.setAttribute("aLit", new THREE.Float32BufferAttribute(W.lit, 1));
    g.setIndex(W.idx);
    const mat = new THREE.ShaderMaterial({
      uniforms: { uLitC: { value: litC.clone() }, uDimC: { value: dimC.clone() }, uLit: { value: 1 }, uDim: { value: 0.05 }, uFar: { value: far } },
      vertexShader: WIN_VS,
      fragmentShader: WIN_FS,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
    });
    const m = new THREE.Mesh(g, mat);
    m.renderOrder = 4;
    m.frustumCulled = false;
    return m;
  };
  // split the prefecture's windows (laid last) from the town's
  const prefCount = (() => {
    let n = 0;
    for (let f = 0; f < 3; f++) {
      for (let x = -PREFECTURE.w / 2 + 1150; x < -900; x += 260) n++;
      for (let x = 950; x < PREFECTURE.w / 2 - 1150; x += 260) n++;
    }
    return n;
  })();
  const townN = win.lit.length / 4 - prefCount;
  const PW = { pos: win.pos.slice(townN * 12), uv: win.uv.slice(townN * 8), lit: win.lit.slice(townN * 4), idx: [] };
  for (let i = 0; i < prefCount; i++) PW.idx.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3);
  const TW = { pos: win.pos.slice(0, townN * 12), uv: win.uv.slice(0, townN * 8), lit: win.lit.slice(0, townN * 4), idx: win.idx.slice(0, townN * 6) };
  const townWin = winMesh(TW, INK, INK);
  const schoolWinM = winMesh(schoolWin, VEILLE, INK);
  const prefWinM = winMesh(PW, INK, INK, 400000);
  group.add(townWin, schoolWinM);
  prefGroup.add(prefWinM);
  const WU = townWin.material.uniforms;
  const SWU = schoolWinM.material.uniforms;
  const PWU = prefWinM.material.uniforms;

  // the cour's pool of light, the flag
  const prefPool = makePool({ radius: 2200, color: BRAND.ink });
  prefPool.mesh.position.set(0, 4, 1300);
  prefGroup.add(prefPool.mesh);
  const flag = new THREE.Mesh(new THREE.PlaneGeometry(260, 170), solid(0xb9b4a8, { rough: 0.6, double: true }));
  flag.position.set(130, 2970, 90);
  prefGroup.add(flag);

  // the terrace: its slabs
  const terraceMat = new THREE.ShaderMaterial({
    uniforms: { uColor: { value: INK.clone() }, uAmount: { value: 0.16 }, uCell: { value: 100 } },
    vertexShader: GRID_VS,
    fragmentShader: GRID_FS,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const terrace = new THREE.Mesh(new THREE.PlaneGeometry(BLDG.x1 - BLDG.x0 - 50, BLDG.z1 - BLDG.z0 - 50).rotateX(-Math.PI / 2), terraceMat);
  terrace.position.set((BLDG.x0 + BLDG.x1) / 2, BLDG.h + 1, (BLDG.z0 + BLDG.z1) / 2);
  terrace.renderOrder = 3;
  group.add(terrace);
  // the zinc coping on the street-side parapet: the pigeons' perch (solid, mid grey, it catches the dawn)
  const coping = new THREE.Mesh(box(BLDG.x1 - BLDG.x0 + 8, 6, 34, 1.5), solid(0x55595c, { rough: 0.5, metal: 0.3 }));
  coping.position.set((BLDG.x0 + BLDG.x1) / 2, BLDG.h + BLDG.parapet + 3, BLDG.z1 - 12);
  coping.receiveShadow = true;
  group.add(coping);

  // the sun on the street (day)
  while (sunRow.length < 72) sunRow.push(0, 0, 0);
  const rowU = [];
  for (let i = 0; i < 24; i++) rowU.push(new THREE.Vector3(sunRow[i * 3], sunRow[i * 3 + 1], sunRow[i * 3 + 2]));
  const sunMat = new THREE.ShaderMaterial({
    uniforms: { uColor: { value: INK.clone() }, uAmount: { value: 0 }, uTan: { value: SUN_TAN }, uRow: { value: rowU } },
    vertexShader: GRID_VS,
    fragmentShader: SUN_FS,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const sun = new THREE.Mesh(new THREE.PlaneGeometry(MAIN.x1 - MAIN.x0 + 200, STREET.z1 - STREET.z0).rotateX(-Math.PI / 2), sunMat);
  sun.position.set((MAIN.x0 + SCHOOL.x) / 2, 0.6, (STREET.z0 + STREET.z1) / 2);
  sun.renderOrder = 1;
  group.add(sun);

  // the lantern on your façade, its pool (you stand in it)
  const LANT = [-120, 420, ACROSS.z0 - 40];
  hero.seg(LANT[0], LANT[1] + 30, ACROSS.z0, LANT[0], LANT[1] + 30, LANT[2]);
  const lantern = new THREE.Mesh(new THREE.SphereGeometry(9, 16, 12), glow(BRAND.ink, 2.2));
  lantern.position.set(...LANT);
  group.add(lantern);
  const lampPool = makePool({ radius: 520, color: BRAND.ink });
  lampPool.mesh.position.set(LANT[0] + 160, 0.8, LANT[2] - 140);
  group.add(lampPool.mesh);
  // more lanterns down the street (no pools: far)
  const lanterns = [];
  for (const [x, z] of [[-4300, ACROSS.z0 - 40], [3000, ACROSS.z0 - 40], [-2200, BLDG.z1 + 40], [2000, BLDG.z1 + 40], [5000, BLDG.z1 + 40]]) {
    const m = new THREE.Mesh(new THREE.SphereGeometry(9, 12, 8), glow(BRAND.ink, 2));
    m.position.set(x, 420, z);
    group.add(m);
    lanterns.push(m);
  }

  /* ── your door: solid, hinged at its west edge, it opens inward on a lit hall ── */
  const doorPivot = new THREE.Group();
  doorPivot.position.set(DOOR.at[0] - DOOR.w / 2, 0, DOOR.at[2] + 3);
  const leafGeo = box(DOOR.w - 6, DOOR.h - 4, 7, 1.2).translate((DOOR.w - 6) / 2 + 3, DOOR.h / 2, 0);
  const leaf = new THREE.Mesh(leafGeo, solid(0x5a5f63, { rough: 0.5, metal: 0.2 }));
  leaf.castShadow = true;
  const panel = new THREE.Mesh(box(DOOR.w - 40, 70, 2, 0.6).translate((DOOR.w - 6) / 2 + 3, DOOR.h - 70, -4), solid(0x8d9194, { rough: 0.4, metal: 0.2 }));
  const knob = new THREE.Mesh(new THREE.SphereGeometry(3.2, 12, 8), solid(0xc9c4b7, { rough: 0.35, metal: 0.4 }));
  knob.position.set(DOOR.w - 18, 105, -6);
  doorPivot.add(leaf, panel, knob);
  group.add(doorPivot);
  const hallMat = glow(BRAND.ink, 0, { additive: true });
  const hall = new THREE.Mesh(new THREE.PlaneGeometry(DOOR.w - 6, DOOR.h - 4), hallMat);
  hall.position.set(DOOR.at[0], DOOR.h / 2, DOOR.at[2] + 140);
  group.add(hall);

  /* ── the people ── */
  const you = makeFigure({ shell: true, hands: "flat", glassK: 1.35 });
  you.shadow.visible = true;
  group.add(you.group);
  const parent = makeFigure({ shell: true, hands: "flat", glassK: 1.2 });
  parent.shadow.visible = true;
  group.add(parent.group);
  const CROWD = [];
  {
    const R3 = rng(9);
    const lanes = [[STREET.z0 + 70, 1], [STREET.z0 + 140, -1], [STREET.z1 - 60, -1], [STREET.z1 - 130, 1], [STREET.z0 + 100, 1], [STREET.z1 - 95, -1], [STREET.z0 + 60, -1]];
    for (let i = 0; i < lanes.length; i++) {
      const f = makeFigure({ shell: true, glassK: 0.75 });
      f.ghost(true);
      group.add(f.group);
      CROWD.push({ f, z: lanes[i][0], dir: lanes[i][1], x0: -4600 + R3() * 9000, v: 105 + R3() * 35, phone: R3() < 0.4, ph: R3() * 6 });
    }
  }

  /* ── the pigeons ── */
  const birdBody = solid(0x9ea0a3, { rough: 0.62 });
  const birdWing = solid(0xc3c2bd, { rough: 0.55, double: true });
  const birdDark = solid(0x6d7073, { rough: 0.6 });
  const birds = [];
  {
    const R4 = rng(4);
    for (let i = 0; i < PIGEONS.n; i++) {
      const p = makePigeon(birdBody, birdWing, birdDark);
      const x = PIGEONS.x0 + ((PIGEONS.x1 - PIGEONS.x0) * i) / (PIGEONS.n - 1) + (R4() - 0.5) * 40;
      const home = [x, BLDG.h + BLDG.parapet + 6 + 9, BLDG.z1 - 14];
      // where it goes (a curve through two points of the hook's frame, HOOKCAM): first low beside the mast, close and
      // big, then far up into the sky beside the head — behind it, never in front of it
      const sx = i % 2 === 0 ? -1 : 1;
      const mid = toHook(sx * (0.3 + R4() * 0.6), -0.45 - R4() * 0.4, 260 + R4() * 220);
      const end = toHook(sx * (0.85 + R4() * 0.5), -0.2 + R4() * 1.1, 2400 + R4() * 1600);
      p.group.position.set(...home);
      p.group.rotation.y = Math.PI + (R4() - 0.5) * 1.4; // perched, facing the roof or the street
      group.add(p.group);
      birds.push({ ...p, home, mid, end, off: (R4() - 0.5) * 0.12, rest: p.group.rotation.y, flap: 7.5 + R4() * 2, ph: R4() * 6 });
    }
  }

  /* ── the murk: four drifting layers of smoke over the street, a signal glow on the lowest one's belly ── */
  const murk = [];
  {
    const plane = new THREE.PlaneGeometry(14000, 4200).rotateX(-Math.PI / 2);
    for (let i = 0; i < 4; i++) {
      const mat = new THREE.ShaderMaterial({
        // the smoke's own dull light: brown-black high up, a dull signal low down (the fire under it)
        uniforms: { uColor: { value: new THREE.Color([0x0e0806, 0x170b07, 0x220e08, 0x30120a][i]) }, uAmount: { value: 0 }, uTime: { value: 0 }, uSeed: { value: i * 3.1 }, uLit: { value: 0 } },
        vertexShader: MURK_VS,
        fragmentShader: MURK_FS,
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
      });
      const m = new THREE.Mesh(plane, mat);
      m.position.set(-500, 1550 - i * 260, 1300);
      m.renderOrder = 900 + i;
      m.frustumCulled = false;
      group.add(m);
      murk.push(mat.uniforms);
    }
    const belly = new THREE.ShaderMaterial({
      uniforms: { uColor: { value: SIGNAL.clone() }, uAmount: { value: 0 }, uTime: { value: 0 }, uSeed: { value: 7.7 }, uLit: { value: 0.75 } },
      vertexShader: MURK_VS,
      fragmentShader: MURK_FS,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.BackSide, // seen from under only: from above, the smoke is dark
    });
    const m = new THREE.Mesh(plane, belly);
    m.position.set(-500, 760, 1300);
    m.renderOrder = 910;
    m.frustumCulled = false;
    group.add(m);
    murk.push(belly.uniforms);
  }

  /* ── L06's neighbourhood: the town beyond, its ground grid, its lights out to the horizon ── */
  const quartier = buildQuartier();
  const qGroup = new THREE.Group();
  qGroup.position.set(...QUARTER_AT);
  qGroup.add(quartier.group);
  group.add(qGroup);
  const Q = { town: 1, lights: 0.7, shed: 1, relit: 0, tv: 0, lift: 0, feed: 0, poste: 0, room: 0, you: 0, socket: 0, prio: 0 };

  const A = {
    roof: anchor(group, 0, BLDG.h, 0),
    parapet: anchor(group, HEADAT[0], BLDG.h + BLDG.parapet, BLDG.z1),
    you: anchor(you.group, 0, YOU.height + 12, 0),
    door: anchor(group, DOOR.at[0], DOOR.h, DOOR.at[2]),
    school: anchor(group, SCHOOL.x, 700, (SCHOOL.z0 + SCHOOL.z1) / 2),
    parent: anchor(parent.group, 0, 190, 0),
    prefecture: anchor(prefGroup, 0, 2400, 0),
    street: anchor(group, 2000, 0, (STREET.z0 + STREET.z1) / 2),
  };

  // where you stand, where you face
  const FACE0 = Math.atan2(HEADAT[0] - YOU.at[0], HEADAT[2] - YOU.at[2]); // toward the siren
  const DOORIN = [DOOR.at[0], 0, DOOR.at[2] + 150];
  const DOOROUT = [DOOR.at[0], 0, DOOR.at[2] - 70];
  const angTo = (a, b, u) => {
    let d = b - a;
    while (d > Math.PI) d -= Math.PI * 2;
    while (d < -Math.PI) d += Math.PI * 2;
    return a + d * u;
  };

  const dress = dressVille(group); // the dressing (habillage.js): aerials, soot, bins and bollards
  group.add(dress.group);
  return {
    group, A, quartier,
    update(p, time, px) {
      const shell = clamp01(p.shell);
      const day = clamp01(p.day);
      const night = 1 - day;
      const mk = clamp01(p.murk);

      /* the town: glass, lines, windows */
      for (let i = 0; i < glassMats.length; i++) glassMats[i].uniforms.uAmount.value = shell;
      // at noon your row is in the sun: its glass a little brighter; the siren's row in its own shadow
      acrossGlass.uniforms.uRim.value = glassBase[3] * (1 + 0.5 * day);
      acrossGlass.uniforms.uBase.value = 0.012 * day;
      nearGlass.uniforms.uBase.value = 0.006 * day;
      farGlass.uniforms.uBase.value = 0.004 * day;
      for (let i = 0; i < lines.length; i++) lines[i].material.opacity = lines[i].userData.base * shell * (1 - 0.35 * mk) * (1 + 0.3 * day);
      for (let i = 0; i < shells.length; i++) shells[i].visible = shell > 0.003;
      prefGroup.visible = shell > 0.003;
      WU.uLit.value = 0.5 * night * shell;
      WU.uDim.value = (0.045 + 0.02 * day) * shell;
      PWU.uLit.value = 0;
      PWU.uDim.value = 0.09 * shell;
      SWU.uLit.value = 1.3 * clamp01(p.school) * shell;
      SWU.uDim.value = 0.05 * shell;
      terraceMat.uniforms.uAmount.value = 0.15 * shell;
      prefPool.uniforms.uAmount.value = 0.1 * shell;
      sunMat.uniforms.uAmount.value = 0.13 * day * shell;
      setGlow(lantern.material, 2.2 * night * shell);
      for (let i = 0; i < lanterns.length; i++) setGlow(lanterns[i].material, 1.8 * night * shell);
      lampPool.uniforms.uAmount.value = 0.2 * night * shell;

      /* L06's town beyond: its glass with the shell, its lights at dawn only */
      Q.town = shell * 0.85;
      Q.lights = 0.75 * night * shell;
      quartier.update(Q, time, px);
      dress.update({ shell: p.shell, day: p.day, murk: p.murk }, time, px);

      /* the murk */
      for (let i = 0; i < murk.length; i++) {
        murk[i].uAmount.value = i < 4 ? mk * (0.42 + i * 0.08) : mk; // thin high up, thicker low down: gaps between the puffs
        murk[i].uTime.value = time;
      }

      /* your door: opens inward as you reach it, slams behind you */
      const home = clamp01(p.home);
      const open = smooth(0.22, 0.42, home) * (1 - Math.pow(clamp01((home - 0.82) / 0.12), 2.2));
      doorPivot.rotation.y = -1.45 * open;
      setGlow(hallMat, 0.55 * open * shell);
      hall.visible = open > 0.003;

      /* you */
      const youK = clamp01(p.you);
      you.group.visible = youK > 0.01;
      you.body.uniforms.uAmount.value = youK;
      if (youK > 0.01) {
        const look = clamp01(p.look);
        const leave = clamp01(p.leave);
        // the leave: you turn toward the school and take two steps, head down
        const lx = YOU.at[0] + 150 * smooth(0.15, 1, leave);
        const lz = YOU.at[2];
        let x = lx;
        let z = lz;
        let face = angTo(FACE0, Math.PI / 2, smooth(0, 0.45, leave));
        let walked = 150 * smooth(0.15, 1, leave);
        let amp = Math.sin(Math.PI * smooth(0.1, 1, leave)) * 0.9;
        if (home > 0) {
          // to the door, in, and a step into the hall
          const a = smooth(0.0, 0.5, home);
          const b = smooth(0.5, 0.8, home);
          const ax = lerp(lx, DOOROUT[0], a);
          const az = lerp(lz, DOOROUT[2], a);
          x = lerp(ax, DOORIN[0], b);
          z = lerp(az, DOORIN[2], b);
          const toDoor = Math.atan2(DOOROUT[0] - lx, DOOROUT[2] - lz);
          face = home < 0.5 ? angTo(face, toDoor, smooth(0, 0.12, home)) : angTo(toDoor, 0, smooth(0.5, 0.6, home));
          const d1 = Math.hypot(DOOROUT[0] - lx, DOOROUT[2] - lz);
          walked += d1 * a + 220 * b;
          amp = Math.max(Math.sin(Math.PI * smooth(0, 0.5, home)), Math.sin(Math.PI * smooth(0.5, 0.82, home))) * 0.9;
        }
        you.group.position.set(x, 0, z);
        you.group.rotation.y = face;
        gait(you, (walked / 130) * Math.PI, amp, 0);
        // looking up: the trunk leans back, a hand comes to the brow; going away: head down
        const up = look * (1 - smooth(0, 0.4, leave)) * (1 - smooth(0, 0.2, home));
        if (up > 0.01) you.reach("R", _c.set(-5, lerp(92, 166, up), lerp(3, 17, up)), undefined, { dir: _d.set(0.6, 0.1, 0.8), palm: _b.set(0, -1, 0) });
        you.lean(-15 * up + 9 * smooth(0.2, 0.8, leave) * (1 - smooth(0, 0.3, home)), 0, 0);
      }

      /* the parent: runs along your pavement toward the school, slows, stops */
      const pk = clamp01(p.parent);
      parent.group.visible = pk > 0.01;
      parent.body.uniforms.uAmount.value = smooth(0.0, 0.06, pk);
      if (pk > 0.01) {
        const u = clamp01(pk / 0.85);
        const s = 1 - (1 - u) * (1 - u); // decelerating
        const x = lerp(PARENT.from[0], PARENT.stop[0], s);
        parent.group.position.set(x, 0, PARENT.from[2]);
        parent.group.rotation.y = Math.PI / 2;
        const run = 1 - smooth(0.55, 0.85, pk);
        const amp = 1 - smooth(0.8, 0.9, pk);
        gait(parent, ((x - PARENT.from[0]) / 300) * Math.PI * 2, amp, run);
        parent.lean(14 * run * amp + 4 * smooth(0.88, 1, pk), 0, 0);
      }

      /* the crowd at noon: they walk, heads down, nobody looks up */
      const ck = clamp01(p.crowd) * smooth(0.5, 1, day);
      for (let i = 0; i < CROWD.length; i++) {
        const c = CROWD[i];
        const span = 9000;
        const run = c.v * time;
        const t = (((c.x0 + 4600 + c.dir * run) % span) + span) % span; // 0 → span along the pavement
        const x = -4600 + t;
        const edge = smooth(0, 500, t) * smooth(span, span - 500, t);
        const k = ck * edge;
        c.f.group.visible = k > 0.01;
        c.f.body.uniforms.uAmount.value = k;
        if (k <= 0.01) continue;
        c.f.group.position.set(x, 0, c.z);
        c.f.group.rotation.y = c.dir > 0 ? Math.PI / 2 : -Math.PI / 2;
        gait(c.f, (run / 120) * Math.PI + c.ph, 0.8, 0);
        if (c.phone) c.f.reach("R", _c.set(-4, 128, 24));
        c.f.lean(7, 0, 0);
      }

      /* the pigeons: perched (0), off in one burst on the first frame, gone (1) */
      const pg = clamp01(p.pigeons);
      for (let i = 0; i < birds.length; i++) {
        const b = birds[i];
        // 0 → 0.12 off the perch to `mid` (low in the hook's frame, close: frame 0 finds them there), then out to `end`
        const k = clamp01(pg < 0.12 ? (pg / 0.12) * 0.45 : 0.45 + ((pg - 0.12) / 0.8) * 0.55);
        const e = clamp01(k + b.off * smooth(0, 0.3, k));
        const g = b.group;
        g.visible = pg < 0.995 && e < 0.999;
        if (!g.visible) continue;
        let tx;
        let tz;
        if (e < 0.45) {
          const q = e / 0.45;
          const w = 1 - (1 - q) * (1 - q);
          g.position.set(lerp(b.home[0], b.mid[0], w), lerp(b.home[1], b.mid[1], w) + Math.sin(Math.PI * q) * 30, lerp(b.home[2], b.mid[2], w));
          tx = b.mid[0] - b.home[0];
          tz = b.mid[2] - b.home[2];
        } else {
          const q = Math.pow((e - 0.45) / 0.55, 1.35);
          g.position.set(lerp(b.mid[0], b.end[0], q), lerp(b.mid[1], b.end[1], q), lerp(b.mid[2], b.end[2], q));
          tx = b.end[0] - b.mid[0];
          tz = b.end[2] - b.mid[2];
        }
        const fly = smooth(0, 0.06, e);
        const yaw = Math.atan2(tx, tz);
        g.rotation.set(-0.5 * fly, angTo(b.rest, yaw, fly), 0, "YXZ");
        // the wings: folded perched, beating fast in the burst (the shutter makes them a fan)
        const beat = Math.sin(time * Math.PI * 2 * b.flap + b.ph);
        for (let w = 0; w < 2; w++) {
          const s = b.side[w];
          b.wings[w].rotation.set(0, s * (1 - fly) * 1.35, s * fly * (0.15 + 0.95 * beat), "XYZ");
        }
      }
    },
  };
}
