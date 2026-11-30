// DOSSIER 060 — Heures creuses : THE GRID. Two sets and a piece of the third (plan.js says where they stand):
//
//   buildReseau() → { group, rows, siren, A, update(P, time, px) }
//   group  the MAP set. France: L02's outline (L02-poste-haute-tension/src/ligne.js · buildMap, imported, NEVER
//          edited — its substations and lines stay hidden: they are substations, not homes), and over it the HOMES,
//          ≈ 15 000 seeded points, denser in the cities. Each point has ONE colour at a time: faint ink at rest ·
//          veille when `moved` reaches it (plate by plate, west to east: « peu à peu ») · signal when `heat` reaches
//          it (from Paris outward, with some disorder) · and `wave`, a veille ring from Paris: behind it the heating
//          is gone and the points are ink again (France stays drawn, nothing goes black).
//          The grid's curve: ONE plane standing over the map at CURVE.z, everything drawn in its shader in pixels
//          (the 4 px curve, the red line, the ghost of the old peak, the veille gap, the 12:30 stroke, the pen).
//   rows   a Group in the HOME frame, its origin the film's board (world.js puts it at ROWS.origin): ≈ 2 300 other
//          consumer units, floor after floor, deeper and wider with the distance — a glass box (its edges drawn with
//          fwidth, melted away once the box gets small), its row of solid modules (a mipmapped face: far, it melts
//          to grey) and the contactor's marker AT REST (dark veille), which a point carries on when the box is tiny.
//   siren  a Group, the ROOF set: a ridge and its tiles in glass lines, the mast, an electromechanical siren (motor,
//          stator and its eight ports, the solid rotor that turns with `cycles`); its sound as bands of rings —
//          one band per cycle, rising and falling, travelling out: one at 1, three at 3; from 3 to 4 the last rings
//          keep travelling out and die (hold the end of the shot in motion: 3 → 3.8). The rotor spins up and down per cycle.
//   A      paris (the film's home on the map) · peak (the curve at 12:30, follows `drop`) · limit (the red line,
//          right of the peak) · siren (the siren's head)
//   P      france moved heat wave curve drop rows siren cycles   (world.js · FIRST says what each one means)
//
// No number, no graduation, no text anywhere: a maquette (the voice and the giant figures give 9.3 M, 4.3 M, 2.4 GW).
// update() allocates nothing: uniforms, a few positions, a rotation.
import * as THREE from "three";
import { LineSegments2 } from "three/addons/lines/LineSegments2.js";
import { LineSegmentsGeometry } from "three/addons/lines/LineSegmentsGeometry.js";
import { BRAND } from "@kit/brand.js";
import { anchor, solid, glass, asShell, lineMat, lathe, cyl, box, makePart, addMesh, setPartOpacity } from "@kit/build3d.js";
import { rng } from "@kit/rng.js";
import { buildMap } from "../../L02-poste-haute-tension/src/ligne.js";
import { MAP, CURVE, ROWS, SIREN, BOARD, MODULE } from "./plan.js";

const INK = new THREE.Color(BRAND.ink);
const VEILLE = new THREE.Color(BRAND.veille);
const SIGNAL = new THREE.Color(BRAND.signal);
const clamp01 = (x) => Math.min(1, Math.max(0, x));
const smooth = (a, b, x) => {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const MAXBLEND = { blending: THREE.CustomBlending, blendEquation: THREE.MaxEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor };
const ADD = { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending };

/* ───────────────────────────── France (L02's outline, copied: ligne.js does not export it) ───────────────────────────── */
const FRANCE = [
  [2.37, 51.05], [2.55, 51.09], [2.63, 50.95], [2.9, 50.7], [3.1, 50.78], [3.3, 50.52], [3.65, 50.37], [4.03, 50.36], [4.15, 50.25],
  [4.2, 49.96], [4.45, 49.94], [4.8, 50.15], [4.86, 49.8], [5.1, 49.62], [5.47, 49.5], [5.8, 49.55], [6.37, 49.46], [6.6, 49.2],
  [7.0, 49.12], [7.5, 49.17], [8.0, 49.02], [8.23, 48.97], [7.95, 48.6], [7.75, 48.3], [7.6, 47.95], [7.55, 47.6], [7.2, 47.45],
  [6.95, 47.3], [6.75, 47.1], [6.45, 46.95], [6.12, 46.6], [6.15, 46.4], [5.97, 46.2], [6.3, 46.4], [6.8, 46.39], [6.85, 46.15],
  [6.86, 45.83], [7.05, 45.7], [7.15, 45.45], [6.95, 45.25], [6.65, 45.05], [6.95, 44.8], [6.9, 44.45], [7.0, 44.25], [7.65, 44.15],
  [7.5, 43.78], [7.27, 43.7], [7.12, 43.58], [6.9, 43.42], [6.65, 43.2], [6.2, 43.1], [5.93, 43.1], [5.6, 43.18], [5.37, 43.3],
  [5.0, 43.38], [4.85, 43.4], [4.55, 43.45], [4.25, 43.46], [3.9, 43.5], [3.6, 43.33], [3.3, 43.22], [3.1, 43.1], [3.05, 42.8],
  [3.17, 42.44], [2.85, 42.4], [2.5, 42.36], [2.05, 42.38], [1.75, 42.48], [1.45, 42.6], [1.0, 42.75], [0.65, 42.8], [0.3, 42.7],
  [0.0, 42.7], [-0.5, 42.8], [-0.9, 42.95], [-1.4, 43.05], [-1.78, 43.37], [-1.56, 43.48], [-1.45, 43.75], [-1.38, 44.1],
  [-1.27, 44.5], [-1.25, 44.65], [-1.2, 45.1], [-1.15, 45.5], [-1.05, 45.6], [-1.2, 45.85], [-1.15, 46.15], [-1.4, 46.35],
  [-1.78, 46.5], [-2.1, 46.8], [-2.15, 47.05], [-2.2, 47.27], [-2.5, 47.3], [-2.95, 47.5], [-3.37, 47.73], [-3.9, 47.82],
  [-4.35, 47.82], [-4.73, 48.03], [-4.5, 48.25], [-4.78, 48.4], [-4.78, 48.55], [-4.3, 48.68], [-3.9, 48.72], [-3.55, 48.82],
  [-3.0, 48.82], [-2.7, 48.55], [-2.3, 48.65], [-2.0, 48.65], [-1.5, 48.64], [-1.58, 48.95], [-1.6, 49.3], [-1.85, 49.7],
  [-1.6, 49.65], [-1.25, 49.7], [-1.2, 49.4], [-0.8, 49.35], [-0.2, 49.3], [0.1, 49.45], [0.2, 49.7], [0.6, 49.85],
  [1.0, 49.92], [1.45, 50.1], [1.6, 50.35], [1.6, 50.73], [1.85, 50.96],
];
const CORSE = [[9.4, 43.0], [9.47, 42.8], [9.55, 42.6], [9.55, 42.1], [9.38, 41.7], [9.2, 41.38], [8.85, 41.55], [8.6, 41.9], [8.6, 42.25], [8.7, 42.57], [9.0, 42.65], [9.3, 42.7]];
const LON0 = 2.5;
const LAT0 = 46.5;
const KM = Math.cos((LAT0 * Math.PI) / 180);
const SCALE = MAP.w / ((9.6 + 4.8) * KM);
const proj = ([lon, lat]) => [(lon - LON0) * KM * SCALE, (LAT0 - lat) * SCALE];
const inside = (poly, x, z) => {
  let c = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, zi] = poly[i];
    const [xj, zj] = poly[j];
    if (zi > z !== zj > z && x < ((xj - xi) * (z - zi)) / (zj - zi) + xi) c = !c;
  }
  return c;
};
const PARIS = proj([2.35, 48.85]); // ≈ (−208, −4743)

// where people live: a floor everywhere, the cities on it (seeded, never uniform — the « diagonale du vide » shows)
const CITIES = [
  [2.35, 48.85, 0.42, 3.2], [2.35, 48.85, 1.1, 0.7], [4.85, 45.76, 0.3, 1.5], [5.37, 43.3, 0.26, 1.3], [3.06, 50.63, 0.3, 1.4],
  [1.44, 43.6, 0.26, 1.0], [-0.58, 44.84, 0.26, 1.0], [-1.55, 47.22, 0.26, 0.9], [7.26, 43.7, 0.22, 1.0], [7.75, 48.58, 0.22, 0.9],
  [-1.68, 48.11, 0.22, 0.7], [3.88, 43.61, 0.22, 0.7], [5.72, 45.19, 0.2, 0.6], [1.1, 49.44, 0.22, 0.6], [6.18, 48.69, 0.22, 0.5],
  [6.17, 49.12, 0.2, 0.5], [3.08, 45.78, 0.2, 0.45], [0.69, 47.39, 0.2, 0.45], [5.04, 47.32, 0.2, 0.4], [-4.49, 48.39, 0.18, 0.35],
  [0.11, 49.49, 0.18, 0.4], [4.03, 49.26, 0.18, 0.4], [-0.55, 47.47, 0.18, 0.4], [1.9, 47.9, 0.18, 0.4], [1.26, 45.83, 0.18, 0.35],
  [2.9, 42.7, 0.16, 0.35], [5.93, 43.12, 0.18, 0.6], [4.8, 43.95, 0.18, 0.45], [-0.37, 49.18, 0.18, 0.4], [6.02, 47.24, 0.16, 0.35],
  [8.74, 41.93, 0.12, 0.35], [9.45, 42.7, 0.12, 0.35], [2.3, 49.9, 0.18, 0.35], [4.4, 45.43, 0.16, 0.4], [-1.15, 46.16, 0.16, 0.3],
  [0.34, 46.58, 0.16, 0.3], [2.4, 46.2, 0.5, 0.12], [3.5, 50.2, 0.6, 0.45], [7.3, 47.75, 0.15, 0.4], [6.13, 45.9, 0.18, 0.4],
];
const density = (lon, lat) => {
  let w = 0.3 + 0.12 * clamp01((lat - 43) / 7);
  for (const [x0, y0, s, k] of CITIES) w += k * Math.exp(-((lon - x0) ** 2 + (lat - y0) ** 2) / (2 * s * s));
  return w;
};

/* ───────────────────────────── the grid's curve (also in the shader below: keep them equal) ───────────────────────────── */
// the demand from 11:00 (u 0) to 14:00 (u 1), in fractions of CURVE.h: lunch lifts the base, the water heaters that
// start at noon make the hump (it rides the red line from ≈ 12:19 to 12:30), `drop` takes most of the hump away.
const HUMP = 0.28;
const DROP = 0.8; // the share of the hump that goes (2022: the contactors at rest)
const baseF = (u) => 0.4 + 0.13 * smooth(0, 0.4, u) - 0.05 * smooth(0.58, 1, u) + 0.006 * Math.sin(u * 47) + 0.004 * Math.sin(u * 113 + 1.3);
const humpF = (u) => smooth(0.31, 0.44, u) * (1 - 0.5 * smooth(0.5, 0.98, u));
const curveF = (u, k) => Math.min(baseF(u) + HUMP * k * humpF(u), CURVE.limit);
const CURVE_GLSL = /* glsl */ `
  float sm(float a, float b, float x) { return smoothstep(a, b, x); }
  float baseF(float u) { return 0.4 + 0.13 * sm(0.0, 0.4, u) - 0.05 * sm(0.58, 1.0, u) + 0.006 * sin(u * 47.0) + 0.004 * sin(u * 113.0 + 1.3); }
  float humpF(float u) { return sm(0.31, 0.44, u) * (1.0 - 0.5 * sm(0.5, 0.98, u)); }
  float curveF(float u, float k) { return min(baseF(u) + ${HUMP.toFixed(3)} * k * humpF(u), uLimit); }
`;

/* ───────────────────────────── billboards (the siren's halo and its sound) ───────────────────────────── */
const BILLBOARD_VS = /* glsl */ `
  uniform vec3 uCenter; uniform float uSize; uniform float uBack;
  varying vec2 vP;
  void main() {
    vec4 mv = modelViewMatrix * vec4(uCenter, 1.0);
    vP = position.xy * uSize;
    mv.xy += vP;
    mv.z -= uBack;
    gl_Position = projectionMatrix * mv;
  }`;

/* ───────────────────────────── the textures of the rows (built once, deterministic) ───────────────────────────── */
// the front of a row of ten modules: slot −1 the contactor (its marker at rest), 0–1 the differential, 2–8 breakers
function moduleFace() {
  const W = 160;
  const H = 64;
  const col = new Uint8Array(W * H * 4);
  const emi = new Uint8Array(W * H * 4);
  for (let y = 0; y < H; y++) {
    const v = (y + 0.5) / H;
    for (let x = 0; x < W; x++) {
      const slot = Math.floor(x / 16) - 1;
      const wide = slot === 0 || slot === 1; // the differential is two modules wide
      const u = wide ? (x - 16) / 32 : (x % 16) / 16;
      const gap = u < 0.07 || u > 0.93 || v < 0.03 || v > 0.97;
      let g = 172;
      if (v > 0.8 && v < 0.9) g = 148; //                       the label strip
      if (Math.abs(u - 0.5) < (wide ? 0.13 : 0.19) && v > 0.4 && v < 0.62) g = 78; // the toggle
      if (gap) g = 38;
      let r = g;
      let gg = g;
      let b = g + 3;
      // the face glows a little of its own (sRGB): far from the stage's lights, a row still reads as a light bar
      let er = Math.round(g * 0.42);
      let eg = er;
      let eb = er;
      if (slot === -1 && !gap && v > 0.58 && v < 0.8 && Math.abs(u - 0.5) < 0.34) {
        r = 34; gg = 92; b = 68; // the contactor's marker, at rest: dark veille
        er = 40; eg = 128; eb = 88;
      }
      const i = (y * W + x) * 4;
      col[i] = r; col[i + 1] = gg; col[i + 2] = b; col[i + 3] = 255;
      emi[i] = er; emi[i + 1] = eg; emi[i + 2] = eb; emi[i + 3] = 255;
    }
  }
  const tex = (data, srgb) => {
    const t = new THREE.DataTexture(data, W, H, THREE.RGBAFormat);
    t.generateMipmaps = true;
    t.minFilter = THREE.LinearMipmapLinearFilter;
    t.magFilter = THREE.LinearFilter;
    t.anisotropy = 4;
    if (srgb) t.colorSpace = THREE.SRGBColorSpace;
    t.needsUpdate = true;
    return t;
  };
  return { map: tex(col, true), emissive: tex(emi, true) };
}

// France filled, for the ring (it lights the land, barely the sea)
function landMask(polys, x0, z0, w, h, N = 256) {
  const data = new Uint8Array(N * N * 4);
  for (let j = 0; j < N; j++) {
    const z = z0 + ((j + 0.5) / N) * h;
    for (let i = 0; i < N; i++) {
      const x = x0 + ((i + 0.5) / N) * w;
      let v = 0;
      for (const p of polys) if (inside(p, x, z)) v = 255;
      const k = (j * N + i) * 4;
      data[k] = data[k + 1] = data[k + 2] = v;
      data[k + 3] = 255;
    }
  }
  const t = new THREE.DataTexture(data, N, N, THREE.RGBAFormat);
  t.magFilter = t.minFilter = THREE.LinearFilter;
  t.needsUpdate = true;
  return t;
}

export function buildReseau() {
  const group = new THREE.Group();
  group.name = "reseau";
  const A = {};

  /* ══════════════════════════════ FRANCE ══════════════════════════════ */
  const map = buildMap();
  group.add(map.group);
  map.set({ dots: 0, links: 0, here: 0 }, 0, 2000);
  // L02's substations and lines are not homes: hidden. Its outline (the first two lines) is kept and faded by `france`.
  const outlines = [];
  for (const child of map.group.children) {
    if (child.isLine2 && outlines.length < 2) outlines.push(child);
    else if (child.isPoints || (child.isMesh && !child.isLine2 && child.material?.uniforms?.uLinks)) child.visible = false;
  }
  for (const o of outlines) o.userData.base = o.material.opacity;

  // the homes
  const main = FRANCE.map(proj);
  const corse = CORSE.map(proj);
  const R = rng(60);
  const N = 15000;
  const pts = [];
  for (let guard = 0; pts.length < N && guard < N * 600; guard++) {
    const lon = -4.9 + R() * 14.6;
    const lat = 41.3 + R() * 9.9;
    if (R() * 4.6 > density(lon, lat)) continue;
    const [x, z] = proj([lon, lat]);
    if (!inside(main, x, z) && !inside(corse, x, z)) continue;
    pts.push([x, z]);
  }
  // `moved`: plates (a few dozen regions) that switch one after the other, roughly west to east
  const seeds = [];
  while (seeds.length < 64) {
    const x = -10200 + R() * 20000;
    const z = -9400 + R() * 19800;
    if (inside(main, x, z) || inside(corse, x, z)) seeds.push([x, z, 0]);
  }
  for (const s of seeds) s[2] = 0.72 * clamp01((s[0] + 10200) / 18400) + 0.28 * R();
  let reach = 1;
  for (const [x, z] of pts) reach = Math.max(reach, Math.hypot(x - PARIS[0], z - PARIS[1]));
  const pos = new Float32Array(pts.length * 3);
  const aMove = new Float32Array(pts.length);
  const aHeat = new Float32Array(pts.length);
  const aDist = new Float32Array(pts.length);
  const aSize = new Float32Array(pts.length);
  pts.forEach(([x, z], i) => {
    pos[i * 3] = x;
    pos[i * 3 + 1] = 3;
    pos[i * 3 + 2] = z;
    let best = Infinity;
    let plate = 0;
    for (const s of seeds) {
      const d = (s[0] - x) ** 2 + (s[1] - z) ** 2;
      if (d < best) {
        best = d;
        plate = s[2];
      }
    }
    aMove[i] = plate * 0.9 + R() * 0.1;
    const dn = Math.hypot(x - PARIS[0], z - PARIS[1]) / reach;
    aDist[i] = dn;
    aHeat[i] = Math.min(1, dn * 1.25) * 0.74 + R() * 0.26;
    aSize[i] = 0.8 + 0.45 * R();
  });
  const homeGeo = new THREE.BufferGeometry();
  homeGeo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  homeGeo.setAttribute("aMove", new THREE.BufferAttribute(aMove, 1));
  homeGeo.setAttribute("aHeat", new THREE.BufferAttribute(aHeat, 1));
  homeGeo.setAttribute("aDist", new THREE.BufferAttribute(aDist, 1));
  homeGeo.setAttribute("aSize", new THREE.BufferAttribute(aSize, 1));
  const HU = {
    uAmount: { value: 0 }, uMoved: { value: 0 }, uHeat: { value: 0 }, uWave: { value: 0 }, uSize: { value: 3.3 },
    uInk: { value: INK }, uVeille: { value: VEILLE }, uSignal: { value: SIGNAL },
  };
  const homeMat = new THREE.ShaderMaterial({
    uniforms: HU,
    vertexShader: /* glsl */ `
      uniform float uAmount, uMoved, uHeat, uWave, uSize;
      uniform vec3 uInk, uVeille, uSignal;
      attribute float aMove; attribute float aHeat; attribute float aDist; attribute float aSize;
      varying vec3 vC;
      void main() {
        float m = clamp((uMoved * 1.12 - aMove) / 0.12, 0.0, 1.0);
        float h = clamp((uHeat * 1.12 - aHeat) / 0.12, 0.0, 1.0);
        // the ring: its front at r, the points it has passed lose their heating (back to ink, or veille if moved)
        float r = uWave * 1.1;
        float past = step(0.0005, uWave) * clamp((r - aDist) / 0.008, 0.0, 1.0);
        float band = past * (1.0 - smoothstep(0.0, 0.06, r - aDist)) * (1.0 - smoothstep(0.98, 1.1, r));
        h *= 1.0 - past;
        float fm = m * (1.0 - m) * 4.0;
        float fh = h * (1.0 - h) * 4.0;
        vec3 c = uInk * 0.28;
        c = mix(c, uVeille * (0.82 + 0.5 * fm), m);
        c = mix(c, uSignal * (0.95 + 0.5 * fh), h);
        c = mix(c, uVeille * 1.2, band);
        vC = c * uAmount;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        gl_PointSize = uSize * aSize * (1.0 + 0.4 * max(fm, fh) + 0.3 * band) * step(0.002, uAmount);
      }`,
    fragmentShader: /* glsl */ `
      varying vec3 vC;
      void main() {
        vec2 q = gl_PointCoord * 2.0 - 1.0;
        float r2 = dot(q, q);
        if (r2 > 1.0) discard;
        gl_FragColor = vec4(vC * (1.0 - r2 * r2 * 0.85), 1.0);
      }`,
    transparent: true,
    depthWrite: false,
    ...MAXBLEND,
  });
  const homes = new THREE.Points(homeGeo, homeMat);
  homes.frustumCulled = false;
  homes.renderOrder = 6;
  group.add(homes);

  // the ring of `wave`: a veille line ≥ 2 px and the band that fades behind it, bright on the land, faint on the sea
  const MB = [-10800, -9800, 21000, 20600]; // x0, z0, w, h of the mask
  const WU = {
    uWave: { value: 0 }, uAmount: { value: 0 }, uR: { value: reach }, uParis: { value: new THREE.Vector2(PARIS[0], PARIS[1]) },
    uLand: { value: landMask([main, corse], ...MB) }, uBox: { value: new THREE.Vector4(...MB) }, uColor: { value: VEILLE },
  };
  const ringGeo = new THREE.PlaneGeometry(MB[2], MB[3]).rotateX(-Math.PI / 2).translate(MB[0] + MB[2] / 2, 6, MB[1] + MB[3] / 2);
  const ring = new THREE.Mesh(
    ringGeo,
    new THREE.ShaderMaterial({
      uniforms: WU,
      vertexShader: /* glsl */ `
        varying vec2 vXZ;
        void main() {
          vec4 w = modelMatrix * vec4(position, 1.0);
          vXZ = w.xz;
          gl_Position = projectionMatrix * viewMatrix * w;
        }`,
      fragmentShader: /* glsl */ `
        uniform float uWave, uAmount, uR; uniform vec2 uParis; uniform sampler2D uLand; uniform vec4 uBox; uniform vec3 uColor;
        varying vec2 vXZ;
        void main() {
          float dn = length(vXZ - uParis) / uR;
          float r = uWave * 1.1;
          float px = max(fwidth(dn), 1e-6);
          float line = 1.0 - smoothstep(1.2, 2.4, abs(dn - r) / px);
          float behind = step(dn, r) * (1.0 - smoothstep(0.0, 0.07, r - dn));
          float land = texture2D(uLand, (vXZ - uBox.xy) / uBox.zw).r;
          float fade = smoothstep(0.0, 0.02, uWave) * (1.0 - smoothstep(0.96, 1.08, r));
          float a = (line * 0.85 + behind * 0.22) * (0.07 + 0.93 * land) * fade * uAmount;
          gl_FragColor = vec4(uColor * a, 1.0);
        }`,
      side: THREE.DoubleSide,
      ...ADD,
    }),
  );
  ring.renderOrder = 7;
  ring.frustumCulled = false;
  group.add(ring);

  /* ══════════════════════════════ THE CURVE ══════════════════════════════ */
  const CW = CURVE.x1 - CURVE.x0;
  const CU = {
    uCurve: { value: 0 }, uDrop: { value: 0 }, uAmount: { value: 0 }, uH: { value: CURVE.h }, uW: { value: CW }, uLimit: { value: CURVE.limit },
    uInk: { value: INK }, uVeille: { value: VEILLE }, uSignal: { value: SIGNAL },
  };
  const chartGeo = new THREE.PlaneGeometry(CW * 1.06, CURVE.h).translate((CURVE.x0 + CURVE.x1) / 2, CURVE.h / 2, CURVE.z);
  const chart = new THREE.Mesh(
    chartGeo,
    new THREE.ShaderMaterial({
      uniforms: CU,
      vertexShader: /* glsl */ `
        uniform float uW;
        varying float vU; varying float vY;
        void main() {
          vU = (position.x - (${CURVE.x0.toFixed(1)})) / uW;
          vY = position.y;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }`,
      fragmentShader: /* glsl */ `
        uniform float uCurve, uDrop, uAmount, uH, uW, uLimit;
        uniform vec3 uInk, uVeille, uSignal;
        varying float vU; varying float vY;
        ${CURVE_GLSL}
        // distance (px) from this fragment to a curve, along its normal
        float off(float u, float k, float px) {
          float e = 0.0015;
          float s = (curveF(u + e, k) - curveF(u - e, k)) * uH / (2.0 * e * uW);
          return abs(vY - curveF(u, k) * uH) / sqrt(1.0 + s * s) / px;
        }
        float stroke(float d, float w) { return 1.0 - smoothstep(w * 0.5 - 0.6, w * 0.5 + 0.6, d); }
        void main() {
          float px = max(length(vec2(dFdx(vY), dFdy(vY))), 1e-3); // cm per pixel
          float on = step(0.0, vU) * step(vU, 1.0);
          float drawn = on * (1.0 - smoothstep(uCurve - 0.0015, uCurve, vU));
          float k = 1.0 - ${DROP.toFixed(2)} * uDrop;
          float fNow = curveF(vU, k);
          float fOld = curveF(vU, 1.0);
          float gap = fOld - fNow;
          float ghost = smoothstep(0.0, 0.2, uDrop);
          float touch = smoothstep(uLimit - 0.03, uLimit - 0.003, fNow);
          float lowered = ghost * smoothstep(0.004, 0.03, gap);
          vec3 col = vec3(0.0);
          // the area under the curve: a faint ink, brighter toward the line
          float under = drawn * step(vY, fNow * uH) * step(0.0, vY);
          col += uInk * under * (0.025 + 0.055 * clamp(vY / (fNow * uH), 0.0, 1.0));
          // the gap the heaters left (veille), the ghost of the old peak (ink), the stroke at 12:30
          float inGap = drawn * step(fNow * uH, vY) * step(vY, fOld * uH) * lowered;
          col += uVeille * inGap * 0.2;
          col += uInk * drawn * stroke(off(vU, 1.0, px), 2.6) * 0.5 * lowered;
          float at1230 = 1.0 - smoothstep(0.9, 1.7, abs(vU - 0.5) * uW / px);
          col += uVeille * at1230 * step(0.5, uCurve) * step(fNow * uH, vY) * step(vY, curveF(0.5, 1.0) * uH) * ghost * 0.95;
          // the curve itself: ink, signal where it rides the red line, veille where it was lowered
          vec3 lineC = mix(mix(uInk * 0.95, uSignal * 1.25, touch), uVeille * 1.05, lowered);
          col += lineC * drawn * stroke(off(vU, k, px), 4.2);
          // the red line, and where the curve touches it, a hot spot
          float dl = abs(vY - uLimit * uH) / px;
          col += uSignal * on * stroke(dl, 3.2) * 0.85 * smoothstep(0.0, 0.04, uCurve);
          col += uSignal * drawn * touch * (1.0 - ghost) * exp(-dl * dl / 260.0) * 0.45;
          // the pen at the head of the curve
          float fh = curveF(uCurve, k);
          float dh = length(vec2((vU - uCurve) * uW, vY - fh * uH)) / px;
          float pen = step(0.001, uCurve) * step(uCurve, 0.999);
          vec3 penC = mix(uInk, uSignal, smoothstep(uLimit - 0.03, uLimit - 0.003, fh));
          col += penC * pen * ((1.0 - smoothstep(4.0, 6.0, dh)) * 1.3 + exp(-dh * dh / 220.0) * 0.45);
          // the foot of the chart, on the map
          col += uInk * on * stroke(vY / px, 2.0) * 0.28;
          gl_FragColor = vec4(col * uAmount, 1.0);
        }`,
      side: THREE.DoubleSide,
      ...ADD,
    }),
  );
  chart.renderOrder = 8;
  chart.frustumCulled = false;
  group.add(chart);

  A.paris = anchor(group, PARIS[0], 0, PARIS[1]);
  const xAt = (u) => CURVE.x0 + CW * u;
  A.peak = anchor(group, xAt(0.5), curveF(0.5, 1) * CURVE.h, CURVE.z);
  A.limit = anchor(group, xAt(0.62), CURVE.limit * CURVE.h, CURVE.z);

  /* ══════════════════════════════ THE ROWS OF OTHER BOARDS ══════════════════════════════ */
  const rows = new THREE.Group();
  rows.name = "rows";
  // ROWS gives the spacing and the block around the film's board; deeper than it, the rows go on and widen with
  // the distance (a city of floors seen through): ≈ 2 300 boards, the film's own (0, 0, 0) left out.
  const RR = rng(61);
  const spots = [];
  const near = Math.floor(ROWS.nz / 2);
  const DEPTH = 26;
  for (let l = 0; l < DEPTH; l++) {
    const z = (near - l) * ROWS.dz;
    const half = Math.floor((ROWS.nx - 1) / 2) + Math.floor(Math.max(0, -z) / (2 * ROWS.dz));
    for (let j = 0; j < ROWS.ny; j++)
      for (let i = -half; i <= half; i++) {
        const x = i * ROWS.dx;
        const y = (j - 1) * ROWS.dy;
        // the film's own board, and the boards straight in front of it: the camera's corridor when it pulls back
        if (x === 0 && y === 0 && z >= 0) continue;
        const far = Math.hypot(x, y, z) > ROWS.dz * 1.5;
        // far from the film's board, homes are not aligned to the centimetre
        spots.push([x + (far ? (RR() - 0.5) * 90 : 0), y, z + (far ? (RR() - 0.5) * 160 : 0)]);
      }
  }
  const NB = spots.length;
  const order = new Float32Array(NB);
  let farthest = 1;
  for (const [x, y, z] of spots) farthest = Math.max(farthest, Math.hypot(x, y, z));
  spots.forEach(([x, y, z], i) => (order[i] = clamp01(Math.hypot(x, y, z) / farthest) * 0.82 + RR() * 0.18));
  const RU = { uRows: { value: 0 }, uAmount: { value: 0 }, uPx: { value: 2000 } };

  // the glass boxes
  const caseGeo = new THREE.BoxGeometry(BOARD.w, BOARD.h, BOARD.d).translate(0, 0, BOARD.d / 2);
  caseGeo.setAttribute("aOrder", new THREE.InstancedBufferAttribute(order, 1));
  const caseMat = new THREE.ShaderMaterial({
    uniforms: THREE.UniformsUtils.merge([THREE.UniformsLib.fog, { uColor: { value: INK } }]),
    vertexShader: /* glsl */ `
      #include <common>
      #include <fog_pars_vertex>
      attribute float aOrder; uniform float uRows;
      varying vec2 vUv; varying vec3 vN; varying vec3 vV; varying float vK;
      void main() {
        vUv = uv;
        vec4 mvPosition = modelViewMatrix * instanceMatrix * vec4(position, 1.0);
        vN = normalize(normalMatrix * mat3(instanceMatrix) * normal);
        vV = normalize(-mvPosition.xyz);
        vK = clamp((uRows * 1.25 - aOrder) / 0.25, 0.0, 1.0);
        gl_Position = projectionMatrix * mvPosition;
        #include <fog_vertex>
      }`,
    fragmentShader: /* glsl */ `
      #include <common>
      #include <fog_pars_fragment>
      uniform vec3 uColor; uniform float uAmount;
      varying vec2 vUv; varying vec3 vN; varying vec3 vV; varying float vK;
      void main() {
        vec2 fw = max(fwidth(vUv), vec2(1e-5));
        vec2 e2 = min(vUv, 1.0 - vUv) / fw;
        float edge = 1.0 - smoothstep(0.9, 1.9, min(e2.x, e2.y));
        float facePx = min(1.0 / fw.x, 1.0 / fw.y);
        float keep = smoothstep(4.0, 12.0, facePx);
        float g = clamp(1.0 - abs(dot(normalize(vN), normalize(vV))), 0.0, 1.0);
        float light = (edge * 0.55 + 0.012 + 0.08 * g * g * g) * keep;
        float fogK = 1.0;
        #ifdef FOG_EXP2
          fogK = exp(-fogDensity * fogDensity * vFogDepth * vFogDepth);
        #endif
        gl_FragColor = vec4(uColor * light * vK * uAmount * fogK, 1.0);
      }`,
    fog: true,
    ...ADD,
  });
  caseMat.uniforms.uRows = RU.uRows;
  caseMat.uniforms.uAmount = RU.uAmount;
  const cases = new THREE.InstancedMesh(caseGeo, caseMat, NB);

  // the row of solid modules, its face mipmapped (far, it melts to grey); grown from nothing when its turn comes
  const face = moduleFace();
  const rowW = MODULE.w * 10;
  const stripGeo = new THREE.BoxGeometry(rowW, MODULE.h, MODULE.d).translate(-MODULE.w / 2, 0, 0.5 + MODULE.d / 2); // slots −1…8: x −9.9 → 8.1 around the board's centre
  stripGeo.setAttribute("aOrder", new THREE.InstancedBufferAttribute(order, 1));
  const grow = (mat) => {
    mat.userData.finish = false;
    mat.onBeforeCompile = (sh) => {
      sh.uniforms.uRows = RU.uRows;
      sh.vertexShader = sh.vertexShader
        .replace("#include <common>", "#include <common>\nattribute float aOrder;\nuniform float uRows;")
        .replace("#include <begin_vertex>", "#include <begin_vertex>\ntransformed *= clamp((uRows * 1.25 - aOrder) / 0.25, 0.0, 1.0);");
    };
    mat.customProgramCacheKey = () => "sd060-rows-strip";
    return mat;
  };
  const side = grow(solid(0x8d9397, { rough: 0.6 }));
  const front = grow(solid(0xffffff, { rough: 0.55 }));
  front.map = face.map;
  front.emissiveMap = face.emissive;
  front.emissive = new THREE.Color(0xffffff); // the colours are in the emissive map: grey modules, the veille marker
  front.emissiveIntensity = 1.0;
  const strips = new THREE.InstancedMesh(stripGeo, [side, side, side, side, front, side], NB);

  // the contactors at rest, as points once their box is tiny
  const markPos = new Float32Array(NB * 3);
  const mx = -9; // slot −1 (local: −189 − (−180))
  spots.forEach(([x, y, z], i) => markPos.set([x + mx, y + 2.6, z + 7.8], i * 3));
  const markGeo = new THREE.BufferGeometry();
  markGeo.setAttribute("position", new THREE.BufferAttribute(markPos, 3));
  markGeo.setAttribute("aOrder", new THREE.BufferAttribute(order, 1));
  const markMat = new THREE.ShaderMaterial({
    uniforms: THREE.UniformsUtils.merge([THREE.UniformsLib.fog, { uColor: { value: VEILLE } }]),
    vertexShader: /* glsl */ `
      #include <common>
      #include <fog_pars_vertex>
      attribute float aOrder; uniform float uRows, uPx, uAmount;
      varying float vA;
      void main() {
        vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
        float k = clamp((uRows * 1.25 - aOrder) / 0.25, 0.0, 1.0);
        float s = 3.4 * uPx / max(-mvPosition.z, 1.0);
        vA = k * uAmount * (1.0 - smoothstep(5.0, 10.0, s));
        gl_PointSize = max(s, 4.0) * step(0.001, vA);
        gl_Position = projectionMatrix * mvPosition;
        #include <fog_vertex>
      }`,
    fragmentShader: /* glsl */ `
      #include <common>
      #include <fog_pars_fragment>
      uniform vec3 uColor; varying float vA;
      void main() {
        vec2 q = gl_PointCoord * 2.0 - 1.0;
        float r2 = dot(q, q);
        if (r2 > 1.0) discard;
        float fogK = 1.0;
        #ifdef FOG_EXP2
          fogK = exp(-fogDensity * fogDensity * vFogDepth * vFogDepth);
        #endif
        gl_FragColor = vec4(uColor * 0.85 * (1.0 - r2 * r2) * vA * fogK, 1.0);
      }`,
    fog: true,
    ...ADD,
  });
  markMat.uniforms.uRows = RU.uRows;
  markMat.uniforms.uAmount = RU.uAmount;
  markMat.uniforms.uPx = RU.uPx;
  const marks = new THREE.Points(markGeo, markMat);
  marks.frustumCulled = false;
  marks.renderOrder = 4;

  const m4 = new THREE.Matrix4();
  spots.forEach(([x, y, z], i) => {
    m4.makeTranslation(x, y, z);
    cases.setMatrixAt(i, m4);
    strips.setMatrixAt(i, m4);
  });
  for (const o of [cases, strips]) {
    o.frustumCulled = false;
    o.castShadow = o.receiveShadow = false;
  }
  cases.renderOrder = 22;
  rows.add(strips, cases, marks);

  /* ══════════════════════════════ THE SIREN, ON ITS ROOF ══════════════════════════════ */
  const siren = new THREE.Group();
  siren.name = "siren";
  siren.position.set(...SIREN.at);

  // the ridge and its tiles, in glass lines: courses parallel to the ridge on both slopes, the eaves, the gables,
  // and the ridge tiles (a half-round of glass, its joints)
  const RIDGE_Y = -8;
  const SLOPE = (33 * Math.PI) / 180;
  const RUN = 470;
  const half = SIREN.ridge / 2;
  const segs = [];
  const atS = (s, sideZ) => [RIDGE_Y - s * Math.sin(SLOPE), sideZ * s * Math.cos(SLOPE)];
  for (const sz of [-1, 1]) {
    for (let s = 34; s <= RUN; s += 48) {
      const [y, z] = atS(Math.min(s, RUN), sz);
      segs.push(-half, y, z, half, y, z);
    }
    const [ye, ze] = atS(RUN, sz);
    segs.push(-half, ye, ze, half, ye, ze);
    for (const x of [-half, half]) segs.push(x, RIDGE_Y, 0, x, ye, ze);
  }
  for (let x = -half; x <= half + 0.1; x += 50) {
    for (let a = 0; a < 8; a++) {
      const a0 = (a / 8) * Math.PI;
      const a1 = ((a + 1) / 8) * Math.PI;
      segs.push(x, RIDGE_Y + 12 * Math.sin(a0), 12 * Math.cos(a0), x, RIDGE_Y + 12 * Math.sin(a1), 12 * Math.cos(a1));
    }
  }
  const roofLines = new LineSegments2(new LineSegmentsGeometry().setPositions(segs), lineMat(BRAND.ink, 1.8, { opacity: 0.34 }));
  roofLines.renderOrder = 3;
  roofLines.frustumCulled = false;
  const ridgeTile = new THREE.Mesh(
    new THREE.CylinderGeometry(12, 12, SIREN.ridge, 32, 1, true, 0, Math.PI).rotateZ(Math.PI / 2).rotateX(-Math.PI / 2).translate(0, RIDGE_Y, 0),
    glass(BRAND.ink, { base: 0, rim: 0.22, edge: 0.45, through: 0.25 }),
  );
  asShell(ridgeTile, 20);
  siren.add(roofLines, ridgeTile);

  // the siren: three greys — the motor and the cap dark, the mast, flanges and stator mid, the rotor (the hero) light
  const DARK = 0x3b4146;
  const MID = 0x6d757b;
  const LIGHT = 0xbfc5c9;
  const body = makePart("siren-body");
  siren.add(body);
  const TOP = SIREN.mast;
  addMesh(body, box(34, 6, 34, 1), solid(MID, { rough: 0.55, metal: 0.35 }), { pos: [0, 3, 0] }); //   the saddle on the ridge
  addMesh(body, cyl(3.5, TOP, 0.4, 32), solid(MID, { rough: 0.45, metal: 0.4 }), { pos: [0, TOP / 2, 0] }); // the mast
  addMesh(body, cyl(14, 34, 0.8, 48), solid(DARK, { rough: 0.5, metal: 0.3 }), { pos: [0, TOP + 17, 0] }); // the motor
  for (const y of [8, 16, 24]) addMesh(body, cyl(16, 1.6, 0.3, 48), solid(MID, { rough: 0.5, metal: 0.35 }), { pos: [0, TOP + y, 0] });
  addMesh(body, cyl(31, 3, 0.6, 64), solid(MID, { rough: 0.5, metal: 0.35 }), { pos: [0, TOP + 35.5, 0] }); // lower flange
  addMesh(body, cyl(31, 3, 0.6, 64), solid(MID, { rough: 0.5, metal: 0.35 }), { pos: [0, TOP + 60.5, 0] }); // upper flange
  const POSTS = 8;
  for (let i = 0; i < POSTS; i++) {
    const a = (i / POSTS) * Math.PI * 2;
    addMesh(body, box(10, 22, 5, 0.6), solid(MID, { rough: 0.5, metal: 0.35 }), { pos: [Math.cos(a) * 28.5, TOP + 48, Math.sin(a) * 28.5], rot: [0, Math.PI / 2 - a, 0] });
  }
  const capProfile = [[0, 0], [32, 0], [31, 2.5], [26, 8], [16, 13], [5, 15.5], [0, 16]];
  addMesh(body, lathe(capProfile, 64, { bevel: 0.4 }), solid(DARK, { rough: 0.45, metal: 0.3 }), { pos: [0, TOP + 62, 0] }); // the cap
  addMesh(body, cyl(1.6, 8, 0.2, 16), solid(MID, { rough: 0.5, metal: 0.35 }), { pos: [0, TOP + 81, 0] });
  // the rotor, behind the ports
  const rotor = makePart("siren-rotor");
  rotor.position.set(0, TOP + 48, 0);
  siren.add(rotor);
  const rotorMat = solid(LIGHT, { rough: 0.42, metal: 0.3 });
  addMesh(rotor, cyl(25.5, 1.6, 0.3, 64), rotorMat, { pos: [0, -9.6, 0] });
  addMesh(rotor, cyl(25.5, 1.6, 0.3, 64), rotorMat, { pos: [0, 9.6, 0] });
  addMesh(rotor, cyl(8, 19, 0.4, 32), rotorMat);
  for (let i = 0; i < 8; i++) {
    const a = ((i + 0.5) / 8) * Math.PI * 2;
    addMesh(rotor, box(2.4, 17.6, 16, 0.4), rotorMat, { pos: [Math.cos(a) * 16, 0, Math.sin(a) * 16], rot: [0, Math.PI / 2 - a, 0] });
  }
  const HEAD = [0, TOP + 48, 0];

  // its halo: the siren sits on a light, never dark on dark
  const quad = new THREE.PlaneGeometry(2, 2);
  const HAU = { uCenter: { value: new THREE.Vector3(...HEAD) }, uSize: { value: 190 }, uBack: { value: 160 }, uAmount: { value: 0 }, uColor: { value: INK } };
  const halo = new THREE.Mesh(
    quad,
    new THREE.ShaderMaterial({
      uniforms: HAU,
      vertexShader: BILLBOARD_VS,
      fragmentShader: /* glsl */ `
        uniform float uAmount, uSize; uniform vec3 uColor; varying vec2 vP;
        void main() {
          float r = length(vP) / uSize;
          gl_FragColor = vec4(uColor * exp(-r * r * 4.5) * 0.17 * uAmount, 1.0);
        }`,
      ...ADD,
    }),
  );
  halo.frustumCulled = false;
  halo.renderOrder = 1;

  // its sound: for cycle k, the sound sent at phase φ of that cycle (0 its start, 1 its end) is now at
  // r = R0 + RS·(cycles − k − φ); its loudness rises and falls over the cycle (a soft band), then a silence before
  // the next. Each cycle's loudest moment is ONE crisp ring: one cycle, one ring — three cycles, three rings.
  const R0 = 38;
  const RS = 22;
  const SU = {
    uCenter: { value: new THREE.Vector3(...HEAD) }, uSize: { value: R0 + RS * 4.3 }, uBack: { value: 0 }, uCycles: { value: 0 }, uTime: { value: 0 },
    uAmount: { value: 0 }, uColor: { value: VEILLE },
  };
  const sound = new THREE.Mesh(
    quad,
    new THREE.ShaderMaterial({
      uniforms: SU,
      vertexShader: BILLBOARD_VS,
      fragmentShader: /* glsl */ `
        uniform float uCycles, uTime, uAmount; uniform vec3 uColor; varying vec2 vP;
        const float R0 = ${R0.toFixed(1)};
        const float RS = ${RS.toFixed(1)};
        void main() {
          float r = length(vP);
          float px = max(fwidth(r), 1e-4) / RS;
          float x = (r - R0) / RS;
          if (x < -0.02) discard;
          float band = 0.0;
          float crest = 0.0;
          for (int k = 0; k < 3; k++) {
            float c = uCycles - float(k);
            if (c <= 0.0) continue;
            float phi = c - x;
            band += step(0.0, phi) * step(phi, min(c, 1.0)) * sin(3.14159 * clamp(phi / 0.78, 0.0, 1.0));
            float at = max(c - 0.39, 0.0);
            float d = abs(x - at) / px;
            crest += (1.0 - smoothstep(1.1, 2.3, d)) * sin(3.14159 * clamp(min(c, 0.39) / 0.78, 0.0, 1.0)) / (1.0 + 0.5 * at);
          }
          // past 3 cycles (up to 4) the last rings keep travelling out and die before the quad's edge (x 4.3)
          float a = (band * 0.26 / (1.0 + 0.5 * max(x, 0.0)) + crest) * (1.0 - smoothstep(3.0, 4.0, x)) * uAmount;
          gl_FragColor = vec4(uColor * a * 0.95, 1.0);
        }`,
      ...ADD,
    }),
  );
  sound.frustumCulled = false;
  sound.renderOrder = 9;
  siren.add(halo, sound);
  A.siren = anchor(siren, ...HEAD);

  /* ══════════════════════════════ every frame ══════════════════════════════ */
  function update(P, time, px) {
    // France
    const fr = clamp01(P.france);
    for (let i = 0; i < outlines.length; i++) {
      const o = outlines[i];
      o.visible = fr > 0.002;
      o.material.opacity = o.userData.base * 0.85 * fr;
    }
    homes.visible = fr > 0.002;
    HU.uAmount.value = fr;
    HU.uMoved.value = clamp01(P.moved);
    HU.uHeat.value = clamp01(P.heat);
    const wv = clamp01(P.wave);
    HU.uWave.value = wv;
    WU.uWave.value = wv;
    WU.uAmount.value = fr;
    ring.visible = fr > 0.002 && wv > 0.0005 && wv < 0.999;
    // the curve
    const cv = clamp01(P.curve);
    const dr = clamp01(P.drop);
    CU.uCurve.value = cv;
    CU.uDrop.value = dr;
    CU.uAmount.value = smooth(0, 0.03, cv);
    chart.visible = cv > 0.0005;
    A.peak.position.y = curveF(0.5, 1 - DROP * dr) * CURVE.h;
    // the rows
    const rw = clamp01(P.rows);
    RU.uRows.value = rw;
    RU.uAmount.value = smooth(0, 0.08, rw);
    RU.uPx.value = px;
    // the siren
    const sr = clamp01(P.siren);
    setPartOpacity(body, sr);
    setPartOpacity(rotor, sr);
    roofLines.material.opacity = 0.34 * sr;
    ridgeTile.material.uniforms.uAmount.value = sr;
    HAU.uAmount.value = sr;
    const cy = Math.max(0, Math.min(4, P.cycles));
    SU.uCycles.value = cy;
    SU.uTime.value = time;
    SU.uAmount.value = sr;
    sound.visible = sr > 0.002 && cy > 0.0005;
    // the rotor spins up and down with each cycle's loudness (the integral of the sound's envelope), still after the third
    const c3 = Math.min(cy, 3);
    const ph = Math.min(c3 - Math.floor(c3), 0.78);
    rotor.rotation.y = 18 * (Math.floor(c3) * ((2 * 0.78) / Math.PI) + (0.78 / Math.PI) * (1 - Math.cos((Math.PI * ph) / 0.78)));
  }

  return { group, rows, siren, A, update };
}
