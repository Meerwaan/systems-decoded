// DOSSIER 054 — Démolition : THE SITE around the tower, at true scale — the perimeter, the barrier, you, the residents,
// the shot-firer's post, the 200 m firing cable, the two neighbours, and L06's neighbourhood as the town behind.
// Centimetres, y up, the tower's frame (plan.js). AN ENVELOPE: L06's buildQuartier is imported as is (its habillage
// comes with it, its ground grid and its night horizon are the site's), kit/figure.js gives the people.
// Brief: docs/054-decors.md § site.js. Journal: docs/journal/054-site.md.
//
//   buildSite() → {
//     group,
//     A: { you (your head), barrier (the barrier's middle, top rail), police (the middle officer's head),
//          crowd (the residents' middle, head height), circle (the perimeter's line on the ground, in front of the
//          barrier, on your line of sight), post (the table top), box (Object3D: where world.js mounts model.js's box),
//          cable (the cable's middle on the ground), cableEnd (where it reaches the tower), left, right (each
//          neighbour's top front corner on the tower's side), firer (the shot-firer's head, at his table) },
//     update(p, time, px)  — p: plain numbers, every frame, sixteen times (no allocation):
//       shell      the X-ray of the neighbours (0–1)
//       town       L06's neighbourhood behind (0 hidden → 1): its windows stay dark (evacuated, daytime); the ground
//                  grid and the horizon it brings stay whatever `town` says (they are the site's floor)
//       barrier    the steel barriers, their tape, the three officers and the shot-firer (0–1)
//       you        you behind it, a body of glass (0–1)
//       crowd      the residents (0–1), standing behind and beside you, a few filming with their phones
//       perimeter  the 200 m circle on the ground (0 → 1 it draws itself round from your line of sight, both ways,
//                  and the radius from the barrier to the tower's foot with it), ink
//       safe       0 → 1 the two neighbours' outline turns veille: intact (« pas un mur chez les voisins »)
//       cable      the firing cable on the ground (0–1), a dark line with a fine ink edge
//       run        0 → 1 a head of light along it, from the exploder to the tower's foot (veille, a long trail; the
//                  line it has passed stays lit veille; at 1 the head is there and gone)
//   }
//
// HOW IT IS DRAWN
//   · lines (the circle, the radius, the neighbours' storeys, the cable) are ribbons drawn in screen space: a width in
//     centimetres near the eye, never under their minimum in pixels far away ("the brightest wins": Max blending)
//   · the steel barriers are solid (light grey, the foreground); their thin bars and rails fade out before they get
//     under two pixels, and a line of ink takes their place far away
//   · the people are kit figures; the residents, the officers and the shot-firer are baked into one shell each (one
//     draw for twenty-two figures, and they hide each other like solids instead of adding up)
import * as THREE from "three";
import { BRAND } from "@kit/brand.js";
import { makeFigure } from "@kit/figure.js";
import { glass, asShell, solid, glow, box, cyl, anchor } from "@kit/build3d.js";
import { rng } from "@kit/rng.js";
import { buildQuartier } from "../../L06-blackout/src/terrain.js";
import { PERIMETER, BARRIER, YOU, CROWD, POST, CABLE, NEIGHBOURS, NEIGHBOUR_STOREY, QUARTER, TOWER } from "./plan.js";

const INK = new THREE.Color(BRAND.ink);
const VEILLE = new THREE.Color(BRAND.veille);
const SIGNAL = new THREE.Color(BRAND.signal);
const clamp01 = (x) => Math.min(1, Math.max(0, x));
const smooth = (a, b, x) => {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const lerp = (a, b, u) => a + (b - a) * u;
const onCircle = (x, r = PERIMETER.r) => Math.sqrt(r * r - x * x);
const V = (x, y, z) => new THREE.Vector3(x, y, z);

/** The circle's line runs 80 cm inside the barrier's feet (in front of them, seen from you): under them it is lost. */
const R_LINE = PERIMETER.r - 80;

/* ───────────────────────────── the ribbon: a line drawn in screen space (idiom of L06/terrain.js) ───────────────────────────── */

const RIBBON_VS = /* glsl */ `
  uniform float uPx, uMinPx, uHaloPx, uHaloK; uniform vec2 uView;
  attribute vec3 aOther; attribute float aEnd; attribute float aSide; attribute float aDist; attribute float aR; attribute float aTag;
  varying float vX; varying float vMax; varying float vDist; varying float vDepth; varying float vTag;
  void main() {
    vec4 wa = modelMatrix * vec4(position, 1.0);
    vec4 wb = modelMatrix * vec4(aOther, 1.0);
    vTag = aTag; vDist = aDist;
    vec4 a = viewMatrix * wa;
    vec4 b = viewMatrix * wb;
    const float NEAR = 8.0;
    vX = 0.0; vMax = 2.0; vDepth = 1.0;
    if (a.z > -NEAR && b.z > -NEAR) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
    // a line that passes beside the camera: each end slid along its segment to the near plane, never projected behind
    if (a.z > -NEAR) a = mix(a, b, (a.z + NEAR) / (a.z - b.z));
    if (b.z > -NEAR) b = mix(b, a, (b.z + NEAR) / (b.z - a.z));
    vec4 ca = projectionMatrix * a;
    vec4 cb = projectionMatrix * b;
    vec2 run = (cb.xy / cb.w - ca.xy / ca.w) * uView * (aEnd > 0.5 ? -1.0 : 1.0);
    float l = length(run);
    vec2 n = l > 1e-4 ? vec2(-run.y, run.x) / l : vec2(0.0, 1.0);
    float depth = max(-a.z, NEAR);
    float core = max(aR * uPx / depth, uMinPx);
    float total = core + uHaloPx + core * uHaloK;
    ca.xy += n * aSide * total * 2.0 / uView * ca.w;
    gl_Position = ca;
    vX = aSide * total / core;
    vMax = total / core;
    vDepth = depth;
  }`;

// A PLAIN LINE: uColor × its own brightness (vTag). Drawn up to uDraw along its length (vDist), a bright head where it is
// being drawn (uHeadK); dashes (uDashP, gone before a period gets under a few pixels); faded in with distance
// (uNear0 → uNear1: a far stand-in for what is solid near the eye) and out with it (uFar).
const LINE_FS = /* glsl */ `
  uniform vec3 uColor; uniform float uAmount, uFar, uDraw, uHeadK, uHeadL, uNear0, uNear1, uDashP, uHalo;
  varying float vX; varying float vMax; varying float vDist; varying float vDepth; varying float vTag;
  void main() {
    if (vDist > uDraw) discard;
    float a = abs(vX);
    float aa = max(fwidth(vX), 1e-3);
    float inCore = 1.0 - smoothstep(1.0 - aa, 1.0 + aa, a);
    float h = clamp((a - 1.0) / max(vMax - 1.0, 1e-3), 0.0, 1.0);
    float halo = (1.0 - inCore) * uHalo * pow(1.0 - h, 2.4);
    float dash = 1.0;
    if (uDashP > 0.0) {
      float perPx = max(fwidth(vDist), 1e-3);
      float res = smoothstep(5.0, 12.0, uDashP / perPx);
      float ph = fract(vDist / uDashP);
      dash = mix(0.55, smoothstep(0.0, 0.05, ph) * (1.0 - smoothstep(0.55, 0.6, ph)), res);
    }
    float head = uHeadK * exp(-max(uDraw - vDist, 0.0) / uHeadL);
    float nearK = uNear1 > 0.0 ? smoothstep(uNear0, uNear1, vDepth) : 1.0;
    vec3 c = uColor * vTag * (inCore + halo) * dash * (1.0 + head);
    gl_FragColor = vec4(c * uAmount * nearK * exp(-vDepth / uFar), 1.0);
  }`;

// THE FIRING CABLE: a dark tube with a fine ink edge. uRun: how far the impulse has gone (cm from the exploder); behind
// it the line is lit veille (uHold), brighter close behind the head (a trail uTail long, while it moves: uMove).
const CABLE_FS = /* glsl */ `
  uniform vec3 uInk, uVei; uniform float uAmount, uFar, uRun, uOn, uTail, uHold, uMove;
  varying float vX; varying float vMax; varying float vDist; varying float vDepth; varying float vTag;
  void main() {
    float a = abs(vX);
    float aa = max(fwidth(vX), 1e-3);
    float inCore = 1.0 - smoothstep(1.0 - aa, 1.0 + aa, a);
    float tube = sqrt(clamp(1.0 - a * a, 0.0, 1.0));
    float rim = pow(clamp(a, 0.0, 1.0), 3.0);
    float centre = 1.0 - smoothstep(0.0, 0.6, a);
    float behind = uRun - vDist;
    float passed = smoothstep(-30.0, 0.0, behind) * uOn;
    float trail = exp(-max(behind, 0.0) / uTail) * uMove;
    vec3 dead = uInk * (0.07 + 0.08 * tube + 0.45 * rim);
    vec3 live = uVei * (0.55 + 0.45 * tube) * (uHold + 1.7 * trail) + vec3(0.85, 1.0, 0.92) * centre * trail * trail * 0.9;
    vec3 col = mix(dead, live, passed);
    float h = clamp((a - 1.0) / max(vMax - 1.0, 1e-3), 0.0, 1.0);
    float halo = (1.0 - inCore) * passed * (0.12 * uHold + 0.75 * trail) * pow(1.0 - h, 2.0);
    gl_FragColor = vec4((col * inCore + uVei * halo) * uAmount * exp(-vDepth / uFar), 1.0);
  }`;

function ribbonMat(fs, uniforms, { minPx = 1.4, haloPx = 0.8, haloK = 0 } = {}) {
  return new THREE.ShaderMaterial({
    uniforms: {
      uPx: { value: 2600 }, uView: { value: new THREE.Vector2(BRAND.W, BRAND.H) },
      uMinPx: { value: minPx }, uHaloPx: { value: haloPx }, uHaloK: { value: haloK },
      ...Object.fromEntries(Object.entries(uniforms).map(([k, v]) => [k, { value: v }])),
    },
    vertexShader: RIBBON_VS,
    fragmentShader: fs,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.CustomBlending,
    blendEquation: THREE.MaxEquation,
    blendSrc: THREE.OneFactor,
    blendDst: THREE.OneFactor,
  });
}
const lineMat = (color, o = {}) =>
  ribbonMat(
    LINE_FS,
    {
      uColor: new THREE.Color(color), uAmount: 1, uFar: o.far ?? 120000, uDraw: 1e9, uHeadK: 0, uHeadL: o.headL ?? 900,
      uNear0: o.near?.[0] ?? 0, uNear1: o.near?.[1] ?? 0, uDashP: o.dashP ?? 0, uHalo: o.halo ?? 0.3,
    },
    o,
  );

/** Collects polylines into one ribbon mesh: `add(points, radius cm, brightness, dist0, dists?)` → the distance at its end. */
function makeRibbons() {
  const P = [];
  const O = [];
  const E = [];
  const S = [];
  const D = [];
  const R = [];
  const T = [];
  const index = [];
  let n = 0;
  return {
    add(pts, r, tag = 1, dist0 = 0, dists = null) {
      let dist = dist0;
      for (let i = 0; i + 1 < pts.length; i++) {
        const a = pts[i];
        const b = pts[i + 1];
        const l = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
        const da = dists ? dists[i] : dist;
        const db = dists ? dists[i + 1] : dist + l;
        for (const [end, side] of [[0, -1], [0, 1], [1, -1], [1, 1]]) {
          P.push(...(end ? b : a));
          O.push(...(end ? a : b));
          E.push(end);
          S.push(side);
          D.push(end ? db : da);
          R.push(r);
          T.push(tag);
        }
        index.push(n, n + 1, n + 2, n + 1, n + 3, n + 2);
        n += 4;
        dist += l;
      }
      return dist;
    },
    done(material, order = 5) {
      const geo = new THREE.BufferGeometry();
      geo.setAttribute("position", new THREE.Float32BufferAttribute(P, 3));
      geo.setAttribute("aOther", new THREE.Float32BufferAttribute(O, 3));
      geo.setAttribute("aEnd", new THREE.Float32BufferAttribute(E, 1));
      geo.setAttribute("aSide", new THREE.Float32BufferAttribute(S, 1));
      geo.setAttribute("aDist", new THREE.Float32BufferAttribute(D, 1));
      geo.setAttribute("aR", new THREE.Float32BufferAttribute(R, 1));
      geo.setAttribute("aTag", new THREE.Float32BufferAttribute(T, 1));
      geo.setIndex(index);
      const mesh = new THREE.Mesh(geo, material);
      mesh.frustumCulled = false;
      mesh.renderOrder = order;
      return mesh;
    },
  };
}
const edgeBox = (rb, x0, x1, y0, y1, z0, z1, k, r) => {
  for (const y of [y0, y1]) rb.add([[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1], [x0, y, z0]], r, k);
  for (const [x, z] of [[x0, z0], [x1, z0], [x1, z1], [x0, z1]]) rb.add([[x, y0, z], [x, y1, z]], r, k);
};

/** A camera-facing light: a bright core, a long tail, never smaller than `minPx` (the idiom of L06's makeGlow). */
function makeGlow({ core = [1, 1, 0.95], tail = VEILLE, size = 50, minPx = 14, k = 1.5 } = {}) {
  const mat = new THREE.ShaderMaterial({
    uniforms: {
      uCore: { value: new THREE.Color(...core).multiplyScalar(k) }, uTail: { value: new THREE.Color(tail).multiplyScalar(k * 0.75) },
      uSize: { value: size }, uMinPx: { value: minPx }, uPx: { value: 2600 }, uAmount: { value: 0 },
    },
    vertexShader: /* glsl */ `
      uniform float uSize, uMinPx, uPx; varying vec2 vQ;
      void main() {
        vQ = position.xy * 2.0;
        vec4 mv = modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0);
        float s = max(uSize, uMinPx * max(-mv.z, 1.0) / uPx);
        mv.xy += position.xy * s;
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uCore, uTail; uniform float uAmount; varying vec2 vQ;
      void main() {
        float r2 = clamp(dot(vQ, vQ), 0.0, 1.0);
        float r = sqrt(r2);
        vec3 c = uCore * exp(-r2 * 60.0) + uTail * (0.55 * exp(-r * 6.0) + 0.12 * exp(-r * 2.2)) * (1.0 - r2);
        gl_FragColor = vec4(c * uAmount, 1.0);
      }`,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mat);
  mesh.frustumCulled = false;
  mesh.renderOrder = 8;
  return { mesh, u: mat.uniforms };
}

/** A solid whose thin parts fade out before they get under ~2 px (they would crawl): `thick` cm, the eye's distance. */
function fading(mat, thick) {
  mat.transparent = true;
  mat.userData.transparent = true;
  const u = { uPxB: { value: 2600 }, uFadeB: { value: 1 }, uThickB: { value: thick } };
  mat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, u);
    sh.fragmentShader = sh.fragmentShader
      .replace("void main() {", "uniform float uPxB, uFadeB, uThickB;\nvoid main() {")
      .replace("#include <dithering_fragment>", "#include <dithering_fragment>\n  gl_FragColor.a *= uFadeB * smoothstep(1.1, 2.3, uThickB * uPxB / max(vViewPosition.z, 1.0));");
  };
  mat.customProgramCacheKey = () => "sd054-fading";
  return u;
}

/** Bake posed figures (and what they hold) into ONE geometry: the meshes whose material is `pick(fig)`. Each triangle is
 *  read through the index and the attributes' accessors (never a raw array: an interleaved or partly used buffer would
 *  throw stray vertices across the site), visible meshes only. */
function bake(figs, pick) {
  const P = [];
  const N = [];
  const v = new THREE.Vector3();
  const nm = new THREE.Matrix3();
  for (const f of figs) {
    f.group.updateMatrixWorld(true);
    const want = pick(f);
    f.group.traverse((o) => {
      if (!o.isMesh || o.userData.shell || o.material !== want || !o.visible) return;
      const g = o.geometry;
      const pos = g.getAttribute("position");
      let nor = g.getAttribute("normal");
      if (!pos) return;
      if (!nor || nor.count !== pos.count) {
        const c = g.clone();
        c.computeVertexNormals();
        nor = c.getAttribute("normal");
      }
      nm.getNormalMatrix(o.matrixWorld);
      const idx = g.index;
      const start = g.drawRange.start;
      const total = Math.min(idx ? idx.count : pos.count, g.drawRange.count === Infinity ? Infinity : start + g.drawRange.count);
      const n = Math.floor((total - start) / 3) * 3;
      for (let k = start; k < start + n; k++) {
        const i = idx ? idx.getX(k) : k;
        v.fromBufferAttribute(pos, i).applyMatrix4(o.matrixWorld);
        P.push(v.x, v.y, v.z);
        v.fromBufferAttribute(nor, i).applyMatrix3(nm).normalize();
        N.push(v.x, v.y, v.z);
      }
    });
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(P, 3));
  geo.setAttribute("normal", new THREE.Float32BufferAttribute(N, 3));
  geo.computeBoundingSphere();
  return geo;
}
/** A figure of glass standing at (x, z), turned by `yaw` (0 looks toward +z), head and hands of glass. */
function person(x, z, yaw, { scale = 1, glassK = 0.5, order = 16 } = {}) {
  const f = makeFigure({ shell: true, glassK, order, through: 0.1 });
  f.ghost(true);
  f.group.position.set(x, 0, z);
  f.group.rotation.y = yaw;
  f.group.scale.setScalar(scale);
  return f;
}
const facing = (x, z) => Math.atan2(-x, -z); // the yaw that turns a figure at (x, z) toward the tower

/* ───────────────────────────── the site ───────────────────────────── */

export function buildSite() {
  const group = new THREE.Group();
  const PX = []; //  every uPx to feed
  const track = (mat) => (PX.push(mat.uniforms.uPx), mat);

  /* ── L06's neighbourhood, behind the tower: as is. Its windows dark (lights 0), its lift dark (shed 1: the cabin's
        light follows its feeder), no room, no poste, no cables. Its ground grid and horizon are the site's. ── */
  const quartier = buildQuartier();
  const town = new THREE.Group();
  town.position.set(...QUARTER.at);
  town.rotation.y = QUARTER.yaw;
  town.add(quartier.group);
  group.add(town);
  const Q = { town: 1, lights: 0, shed: 1, relit: 0, tv: 0, lift: 0, feed: 0, poste: 0, room: 0, you: 0, socket: 0, prio: 0 };

  /* ── the two neighbours: glass, their storeys and windows drawn in it, an outline that turns veille ── */
  const nGlass = glass(BRAND.ink, { base: 0, rim: 0.17, power: 2.6, edge: 0.24, through: 0.25 });
  const rbOut = makeRibbons();
  const rbFine = makeRibbons();
  const rbSafe = makeRibbons();
  const NA = {};
  for (const b of NEIGHBOURS) {
    const S = NEIGHBOUR_STOREY;
    const h = b.floors * S;
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(b.x1 - b.x0, h, b.z1 - b.z0).translate((b.x0 + b.x1) / 2, h / 2, (b.z0 + b.z1) / 2), nGlass);
    asShell(mesh, 38);
    group.add(mesh);
    edgeBox(rbOut, b.x0, b.x1, 0, h, b.z0, b.z1, 0.75, 7);
    edgeBox(rbSafe, b.x0, b.x1, 0, h, b.z0, b.z1, 1, 9);
    rbOut.add([[b.x0, h + 110, b.z0 + 60], [b.x1, h + 110, b.z0 + 60], [b.x1, h + 110, b.z1 - 60], [b.x0, h + 110, b.z1 - 60], [b.x0, h + 110, b.z0 + 60]], 4, 0.35); // the parapet
    for (let f = 1; f < b.floors; f++) rbFine.add([[b.x0, f * S, b.z0], [b.x1, f * S, b.z0], [b.x1, f * S, b.z1], [b.x0, f * S, b.z1], [b.x0, f * S, b.z0]], 4, 0.34);
    // the bays: piers and a window in each, floor after floor, on the two long fronts; piers only on the gables
    const front = (z) => {
      const n = Math.round((b.x1 - b.x0) / 300);
      const w = (b.x1 - b.x0) / n;
      for (let k = 1; k < n; k++) rbFine.add([[b.x0 + k * w, 0, z], [b.x0 + k * w, h, z]], 3, 0.13);
      for (let f = 0; f < b.floors; f++)
        for (let k = 0; k < n; k++) {
          const x0 = b.x0 + k * w + 55;
          const x1 = b.x0 + (k + 1) * w - 55;
          const y0 = f * S + 85;
          const y1 = f * S + 225;
          rbFine.add([[x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z], [x0, y0, z]], 2.5, 0.17);
        }
    };
    front(b.z1);
    front(b.z0);
    for (const x of [b.x0, b.x1]) {
      const n = Math.round((b.z1 - b.z0) / 300);
      for (let k = 1; k < n; k++) rbFine.add([[x, 0, b.z0 + (k * (b.z1 - b.z0)) / n], [x, h, b.z0 + (k * (b.z1 - b.z0)) / n]], 3, 0.13);
    }
    NA[b.id] = anchor(group, b.id === "left" ? b.x1 : b.x0, h, b.z1);
  }
  const nOutMat = track(lineMat(BRAND.ink, { minPx: 1.8, halo: 0.25 }));
  const nFineMat = track(lineMat(BRAND.ink, { minPx: 1.4, halo: 0.15, far: 90000 }));
  const nSafeMat = track(lineMat(BRAND.veille, { minPx: 2.4, haloPx: 4, haloK: 0.4, halo: 0.45 }));
  group.add(rbOut.done(nOutMat, 4), rbFine.done(nFineMat, 3), rbSafe.done(nSafeMat, 6));

  /* ── the perimeter: the circle of 200 m on the ground, and its radius from the barrier to the tower's foot ── */
  const rbCircle = makeRibbons();
  {
    const N = 720; // the circle starts and ends behind the tower; its middle vertex is on your line of sight
    const pts = [];
    const ds = [];
    for (let k = 0; k <= N; k++) {
      const a = -Math.PI / 2 + (k / N) * Math.PI * 2;
      pts.push([Math.cos(a) * R_LINE, 3, Math.sin(a) * R_LINE]);
      ds.push(Math.abs(a - Math.PI / 2) * R_LINE);
    }
    rbCircle.add(pts, 0.5, 0.82, 0, ds);
  }
  const circleMat = track(lineMat(BRAND.ink, { minPx: 2.2, haloPx: 2.5, halo: 0.3, headL: 1800 }));
  const circle = rbCircle.done(circleMat, 6);
  const rbRadius = makeRibbons();
  const RX = YOU.at[0];
  const RZ0 = R_LINE - 60;
  const RZ1 = TOWER.d / 2 + 120;
  const radiusLen = RZ0 - RZ1;
  rbRadius.add([[RX, 3, RZ0], [RX, 3, RZ1]], 1, 0.6, 0);
  rbRadius.add([[RX - 260, 3, RZ1], [RX + 260, 3, RZ1]], 1, 0.6, radiusLen); //  its two ends, a tick across
  rbRadius.add([[RX - 260, 3, RZ0], [RX + 260, 3, RZ0]], 1, 0.6, 0);
  const radiusMat = track(lineMat(BRAND.ink, { minPx: 1.8, halo: 0.25, dashP: 600, headL: 1400 }));
  const radius = rbRadius.done(radiusMat, 6);
  group.add(circle, radius);

  /* ── the barrier: a row of steel crowd barriers (« barrières Vauban ») on the circle, across your line of sight ── */
  const barrier = new THREE.Group();
  const railM = solid(0xb7bbbe, { rough: 0.56, metal: 0.35, env: 0.6 }); // galvanised: a soft sheen, not a line of light along the foot
  const barM = solid(0xa9adb1, { rough: 0.56, metal: 0.35, env: 0.65 });
  const fadeU = [fading(railM, 4), fading(barM, 1.6)];
  const L = 200; // one barrier: 2 m long, 1.10 m high
  const H = BARRIER.h;
  const railGeo = (() => {
    const g = [];
    const tubeX = (y, r) => cyl(r, L - 8, 0.4, 14).rotateZ(Math.PI / 2).translate(0, y, 0);
    g.push(tubeX(H - 6, 2.1), tubeX(24, 2.1));
    for (const s of [-1, 1]) {
      g.push(cyl(2.1, H - 4, 0.4, 14).translate(s * (L / 2 - 4), (H - 4) / 2 + 2, 0)); // the end tubes, down to the feet
      g.push(box(5, 1.4, 62, 0.4).translate(s * (L / 2 - 4), 0.7, 0)); //                  a flat foot across
      g.push(box(7, 3, 3, 0.4).translate(s * (L / 2 + 0.5), H - 18, 0)); //               the hook to the next one
    }
    return mergeAll(g);
  })();
  const barGeo = (() => {
    const g = [];
    const n = 15;
    for (let k = 1; k <= n; k++) g.push(cyl(0.8, H - 30, 0.2, 10).translate(-L / 2 + 4 + (k * (L - 8)) / (n + 1), 24 + (H - 30) / 2, 0));
    return mergeAll(g);
  })();
  const spots = [];
  for (let x = BARRIER.x0 + L / 2; x <= BARRIER.x1 - L / 2 + 1; x += L + 2) spots.push(x);
  const rails = new THREE.InstancedMesh(railGeo, railM, spots.length);
  const bars = new THREE.InstancedMesh(barGeo, barM, spots.length);
  const tapePts = [];
  const far = makeRibbons();
  {
    const d = new THREE.Object3D();
    spots.forEach((x, i) => {
      const z = onCircle(x);
      d.position.set(x, 0, z);
      d.rotation.set(0, Math.atan2(x, z), 0);
      d.updateMatrix();
      rails.setMatrixAt(i, d.matrix);
      bars.setMatrixAt(i, d.matrix);
    });
    // the tape: tied at each end tube, a little above the top rail, sagging between
    const x0 = spots[0] - L / 2 + 4;
    const x1 = spots[spots.length - 1] + L / 2 - 4;
    const n = Math.round((x1 - x0) / 10);
    for (let k = 0; k <= n; k++) {
      const x = lerp(x0, x1, k / n);
      const u = ((x - x0) / (L + 2)) % 1; // where it is between two ties
      tapePts.push([x, H + 5 - 5 * Math.sin(Math.PI * u), onCircle(x) - 3]);
    }
    // far away the barrier is a band of ink: its top and bottom rails as lines, faded in as the solids fade out
    const line = (y) => {
      const p = [];
      for (let k = 0; k <= 60; k++) {
        const x = lerp(x0 - 4, x1 + 4, k / 60);
        p.push([x, y, onCircle(x)]);
      }
      return p;
    };
    far.add(line(H - 6), 2, 0.62);
    far.add(line(24), 2, 0.38);
  }
  rails.frustumCulled = bars.frustumCulled = false;
  const farMat = track(lineMat(BRAND.ink, { minPx: 1.8, halo: 0.2, near: [2600, 7000] }));
  barrier.add(rails, bars, far.done(farMat, 4));
  // the tape (« rubalise »): signal and ink stripes, fluttering a little; gone before it gets under two pixels
  const tapeU = { uTime: { value: 0 }, uAmount: { value: 1 }, uPx: { value: 2600 }, uSig: { value: SIGNAL.clone().multiplyScalar(0.9) }, uInk: { value: INK.clone().multiplyScalar(0.8) } };
  PX.push(tapeU.uPx);
  {
    const pos = [];
    const aU = [];
    const aV = [];
    const idx = [];
    let s = 0;
    for (let i = 0; i < tapePts.length; i++) {
      if (i) s += Math.hypot(tapePts[i][0] - tapePts[i - 1][0], tapePts[i][1] - tapePts[i - 1][1], tapePts[i][2] - tapePts[i - 1][2]);
      for (const v of [-1, 1]) {
        pos.push(tapePts[i][0], tapePts[i][1] + v * 3.2, tapePts[i][2]);
        aU.push(s);
        aV.push(v);
      }
      if (i) idx.push(2 * i - 2, 2 * i - 1, 2 * i, 2 * i - 1, 2 * i + 1, 2 * i);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute("aU", new THREE.Float32BufferAttribute(aU, 1));
    geo.setAttribute("aV", new THREE.Float32BufferAttribute(aV, 1));
    geo.setIndex(idx);
    const tape = new THREE.Mesh(
      geo,
      new THREE.ShaderMaterial({
        uniforms: tapeU,
        vertexShader: /* glsl */ `
          uniform float uTime; attribute float aU; attribute float aV; varying float vU; varying float vV; varying float vDepth;
          void main() {
            vec3 p = position;
            float w = sin(uTime * 1.9 + aU * 0.021) * 0.6 + sin(uTime * 3.1 + aU * 0.047) * 0.35;
            p.y += w * 1.3;
            p.z += w * 0.9 * aV; // it twists a little
            vU = aU; vV = aV;
            vec4 mv = modelViewMatrix * vec4(p, 1.0);
            vDepth = -mv.z;
            gl_Position = projectionMatrix * mv;
          }`,
        fragmentShader: /* glsl */ `
          uniform vec3 uSig, uInk; uniform float uAmount, uPx; varying float vU; varying float vV; varying float vDepth;
          void main() {
            float ph = (vU + vV * 3.2) / 22.0; // diagonal stripes, 22 cm
            float fw = max(fwidth(ph), 1e-4);
            float st = smoothstep(0.25 - fw, 0.25 + fw, abs(fract(ph) - 0.5));
            st = mix(0.45, st, 1.0 - smoothstep(0.12, 0.3, fw));
            float a = smoothstep(1.3, 2.8, 6.4 * uPx / max(vDepth, 1.0)) * uAmount;
            if (a < 0.003) discard;
            gl_FragColor = vec4(mix(uSig, uInk, st), a);
          }`,
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
      }),
    );
    tape.frustumCulled = false;
    tape.renderOrder = 2;
    barrier.add(tape);
  }
  group.add(barrier);

  /* ── the people: three officers at the barrier (facing the residents), the shot-firer at his table, you, the residents ── */
  const capOf = (f) => {
    const cap = new THREE.Mesh(cyl(10.2, 5.5, 0.6, 24, 10.9), f.body);
    cap.position.set(0, 8.2, -0.5);
    const peak = new THREE.Mesh(box(15, 1.2, 8, 0.4), f.body);
    peak.position.set(0, 5.6, 9.5);
    peak.rotation.x = 0.18;
    f.head.add(cap, peak);
  };
  const staff = [];
  for (const [x, z] of BARRIER.police) {
    const f = person(x, z, Math.atan2(x, z), { glassK: 0.8 });
    f.reach("L", V(5, 104, 13));
    f.reach("R", V(-5, 101, 14));
    capOf(f);
    staff.push(f);
  }
  // the shot-firer: standing a step left of his table, turned toward the tower (out of the exploder's close-up)
  const FIRER = [POST.at[0] - 150, POST.at[2] + 20];
  const firer = person(FIRER[0], FIRER[1], facing(FIRER[0], FIRER[1]) + 0.25, { glassK: 0.8 });
  firer.reach("L", V(9, 100, 12));
  firer.reach("R", V(-9, 97, 12));
  staff.push(firer);
  const staffMat = glass(BRAND.ink, { base: 0.003, rim: 0.34, power: 2.4, edge: 0.3, through: 0.1 });
  const staffMesh = new THREE.Mesh(bake(staff, (f) => f.body), staffMat);
  asShell(staffMesh, 17);
  group.add(staffMesh);

  // you: a real figure (brighter than everybody), facing the tower
  const you = makeFigure({ shell: true, glassK: 1, order: 14, through: 0.15 });
  you.ghost(true);
  you.group.position.set(YOU.at[0], 0, YOU.at[2]);
  you.group.rotation.y = Math.PI + 0.04;
  you.reach("L", V(19, 95, 6));
  you.reach("R", V(-19, 95, 6));
  group.add(you.group);

  // the residents: behind and beside you, never in the corridor behind you (the cameras stand there), never between
  // the first frame's candidates and the barrier; a few filming
  const R = rng(CROWD.seed);
  const crowd = [];
  const phoneM = solid(0x34373b, { rough: 0.5, metal: 0.2 });
  const screenM = glow(BRAND.ink, 0.85);
  const taken = [];
  for (let tries = 0; crowd.length < CROWD.n && tries < 4000; tries++) {
    const x = lerp(CROWD.x0, CROWD.x1, R());
    const z = lerp(CROWD.z0, CROWD.z1, R());
    if (Math.abs(x - YOU.at[0]) < 430 && z < 21050) continue; //   the corridor behind you
    if (Math.abs(x + 1440) < 190 && z < 20700) continue; //        candidate A's eye
    if (taken.some(([a, b]) => Math.hypot(a - x, b - z) < 78)) continue;
    taken.push([x, z]);
    const kid = R() < 0.1;
    const f = person(x, z, facing(x, z) + (R() - 0.5) * 0.45, { scale: kid ? 0.7 : 0.93 + R() * 0.12, glassK: 0.5 });
    const kind = R();
    if (kind < 0.18) {
      // filming: the phone up in front of the face, its screen toward them
      f.reach("R", V(-6, 146, 31));
      f.reach("L", V(4, 140, 30));
      const phone = new THREE.Mesh(box(7.2, 14.5, 0.9, 0.4), phoneM);
      phone.position.set(-1, 150, 33);
      phone.rotation.x = -0.12;
      const screen = new THREE.Mesh(new THREE.PlaneGeometry(6.2, 12.6), screenM);
      screen.position.set(-1, 150, 32.4);
      screen.rotation.set(-0.12, Math.PI, 0);
      f.group.add(phone, screen);
    } else if (kind < 0.42) {
      f.reach("L", V(-10, 117, 13)); // arms crossed
      f.reach("R", V(10, 112, 15));
    } else if (kind < 0.6) {
      f.reach("L", V(17, 97, -3)); //   hands on the hips
      f.reach("R", V(-17, 97, -3));
    } else if (kind < 0.68) {
      f.reach("L", V(19, 152, 46)); //  pointing at it
    }
    f.lean((R() - 0.4) * 7, (R() - 0.5) * 4, (R() - 0.5) * 16);
    crowd.push(f);
  }
  const crowdMat = glass(BRAND.ink, { base: 0.002, rim: 0.21, power: 2.4, edge: 0.17, through: 0.08 });
  const crowdMesh = new THREE.Mesh(bake(crowd, (f) => f.body), crowdMat);
  asShell(crowdMesh, 18);
  const phones = new THREE.Mesh(bake(crowd, () => phoneM), phoneM);
  const screens = new THREE.Mesh(bake(crowd, () => screenM), screenM);
  group.add(crowdMesh, phones, screens);
  // far away a figure of glass is a few pixels of rim: each person gets a stroke of ink that takes over with distance
  // (an architect's figure), the residents paler than the officers, you the brightest
  const stroke = (rb, f, k) => {
    const s = f.group.scale.x;
    const { x, z } = f.group.position;
    rb.add([[x, 22 * s, z], [x, 152 * s, z]], 15 * s, k);
  };
  const rbFarYou = makeRibbons();
  const rbFarStaff = makeRibbons();
  const rbFarCrowd = makeRibbons();
  stroke(rbFarYou, you, 1);
  for (const f of staff) stroke(rbFarStaff, f, 0.72);
  for (const f of crowd) stroke(rbFarCrowd, f, 0.5);
  const farPeople = { near: [2400, 8000], minPx: 2.2, halo: 0.2 };
  const farYouMat = track(lineMat(BRAND.ink, farPeople));
  const farStaffMat = track(lineMat(BRAND.ink, farPeople));
  const farCrowdMat = track(lineMat(BRAND.ink, farPeople));
  const farYou = rbFarYou.done(farYouMat, 7);
  const farStaff = rbFarStaff.done(farStaffMat, 7);
  const farCrowd = rbFarCrowd.done(farCrowdMat, 7);
  group.add(farYou, farStaff, farCrowd);
  let cx = 0;
  let cz = 0;
  for (const [x, z] of taken) {
    cx += x / taken.length;
    cz += z / taken.length;
  }

  /* ── the shot-firer's post: a folding table on the perimeter's edge; model.js's exploder stands on it ── */
  const post = new THREE.Group();
  post.position.set(POST.at[0], 0, POST.at[2]);
  const topM = solid(0x8c9095, { rough: 0.55, metal: 0.25 });
  const legM = solid(0x4e5257, { rough: 0.5, metal: 0.4 });
  const T = POST.table;
  const top = new THREE.Mesh(box(120, 3, 70, 0.6), topM);
  top.position.y = T - 1.5;
  const apron = new THREE.Mesh(box(112, 5, 62, 0.4), legM);
  apron.position.y = T - 5.5;
  post.add(top, apron);
  for (const sx of [-1, 1]) {
    // the folding legs: two tubes in an A on each side, a stretcher between
    for (const sz of [-1, 1]) {
      const leg = new THREE.Mesh(cyl(1.5, T - 6, 0.3, 12), legM);
      leg.position.set(sx * 52, (T - 6) / 2, sz * 26);
      leg.rotation.x = sz * -0.08;
      post.add(leg);
    }
    const bar = new THREE.Mesh(cyl(1.1, 50, 0.2, 10), legM);
    bar.rotation.x = Math.PI / 2;
    bar.position.set(sx * 52, 18, 0);
    post.add(bar);
  }
  for (const m of [top, apron]) m.castShadow = m.receiveShadow = true;
  group.add(post);
  const boxMount = new THREE.Object3D();
  boxMount.position.set(...POST.box);
  group.add(boxMount);

  /* ── the firing cable: out of the exploder, over the table's edge, down to the ground, 190 m to the tower's foot ── */
  const path = [];
  {
    const [bx, by, bz] = CABLE[0];
    const edgeZ = POST.at[2] - 35;
    const topY = T + 1.1;
    path.push([bx + 6, by + 5, bz - 13], [bx + 8, topY, bz - 20], [bx + 9, topY, edgeZ + 0.5]);
    // it slides off the far edge and lands a little further on (a chute, not a loop hanging under the table)
    const g = [CABLE[1][0] + 4, CABLE[1][1], CABLE[1][2] - 130];
    for (let k = 1; k <= 12; k++) {
      const u = k / 12;
      path.push([lerp(bx + 9, g[0], u), Math.max(g[1], topY * Math.pow(1 - u, 1.6)), lerp(edgeZ, g[2], u)]);
    }
    const curve = new THREE.CatmullRomCurve3([g, ...CABLE.slice(2)].map((p) => V(...p)), false, "centripetal");
    const len = curve.getLength();
    const N = 300;
    const pts = curve.getSpacedPoints(N);
    for (let k = 1; k <= N; k++) {
      const s = (k / N) * len;
      const t = curve.getTangentAt(k / N);
      const wig = (28 * Math.sin(s / 730 + 0.7) + 16 * Math.sin(s / 1900 + 2.1)) * smooth(0, 400, s) * (1 - smooth(len - 500, len - 60, s));
      path.push([pts[k].x - t.z * wig, 2, pts[k].z + t.x * wig]);
    }
  }
  const CS = new Float64Array(path.length);
  for (let i = 1; i < path.length; i++) CS[i] = CS[i - 1] + Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1], path[i][2] - path[i - 1][2]);
  const TOTAL = CS[path.length - 1];
  const rbCable = makeRibbons();
  rbCable.add(path, 1.0, 1, 0);
  const cableMat = track(ribbonMat(CABLE_FS, { uInk: INK.clone(), uVei: VEILLE.clone(), uAmount: 1, uFar: 90000, uRun: 0, uOn: 0, uTail: 1800, uHold: 0.42, uMove: 0 }, { minPx: 1.9, haloPx: 4, haloK: 0.8 }));
  const CU = cableMat.uniforms;
  const cable = rbCable.done(cableMat, 6);
  const head = makeGlow({ size: 70, minPx: 26, k: 1.9 });
  PX.push(head.u.uPx);
  group.add(cable, head.mesh);
  const at = (s, out) => {
    let lo = 0;
    let hi = path.length - 1;
    while (hi - lo > 1) {
      const m = (lo + hi) >> 1;
      if (CS[m] > s) hi = m;
      else lo = m;
    }
    const u = clamp01((s - CS[lo]) / Math.max(CS[hi] - CS[lo], 1e-6));
    const a = path[lo];
    const b = path[hi];
    return out.set(lerp(a[0], b[0], u), lerp(a[1], b[1], u) + 3, lerp(a[2], b[2], u));
  };
  const mid = at(TOTAL * 0.5, new THREE.Vector3());

  const A = {
    you: anchor(group, YOU.at[0], 172, YOU.at[2]),
    barrier: anchor(group, 0, BARRIER.h, onCircle(0)),
    police: anchor(group, BARRIER.police[1][0], 176, BARRIER.police[1][1]),
    crowd: anchor(group, cx, 168, cz),
    circle: anchor(group, 0, 3, R_LINE),
    post: anchor(group, POST.at[0], T, POST.at[2]),
    box: boxMount,
    cable: anchor(group, mid.x, 2, mid.z),
    cableEnd: anchor(group, ...CABLE[CABLE.length - 1]),
    left: NA.left,
    right: NA.right,
    firer: anchor(group, FIRER[0], 172, FIRER[1]),
  };

  return {
    group, A, quartier,
    update(p, time, px) {
      for (let i = 0; i < PX.length; i++) PX[i].value = px;
      const shell = clamp01(p.shell ?? 1);
      const safe = clamp01(p.safe ?? 0);

      // the neighbours: glass and storeys with `shell`; `safe` turns their outline (and their glass, a little) veille
      nGlass.uniforms.uAmount.value = shell;
      nGlass.uniforms.uColor.value.copy(INK).lerp(VEILLE, 0.7 * safe);
      nOutMat.uniforms.uAmount.value = shell * (1 - 0.5 * safe);
      nFineMat.uniforms.uAmount.value = shell;
      nFineMat.uniforms.uColor.value.copy(INK).lerp(VEILLE, 0.55 * safe);
      nSafeMat.uniforms.uAmount.value = safe * (0.4 + 0.6 * shell);

      // L06's town
      Q.town = clamp01(p.town ?? 0);
      quartier.update(Q, time, px);

      // the barrier, its tape, the officers and the shot-firer
      const bk = clamp01(p.barrier ?? 1);
      barrier.visible = staffMesh.visible = bk > 0.003;
      for (let i = 0; i < fadeU.length; i++) {
        fadeU[i].uPxB.value = px;
        fadeU[i].uFadeB.value = bk;
      }
      tapeU.uAmount.value = bk;
      tapeU.uTime.value = time;
      farMat.uniforms.uAmount.value = bk;
      staffMat.uniforms.uAmount.value = bk;
      farStaffMat.uniforms.uAmount.value = bk;
      farStaff.visible = bk > 0.003;

      // you, the residents
      const yk = clamp01(p.you ?? 1);
      you.group.visible = yk > 0.003;
      you.body.uniforms.uAmount.value = yk;
      farYouMat.uniforms.uAmount.value = yk;
      farYou.visible = yk > 0.003;
      const ck = clamp01(p.crowd ?? 1);
      crowdMesh.visible = phones.visible = screens.visible = ck > 0.003;
      crowdMat.uniforms.uAmount.value = ck;
      farCrowdMat.uniforms.uAmount.value = ck;
      farCrowd.visible = ck > 0.003;

      // the perimeter: drawn both ways from your line of sight, the radius with it
      const per = clamp01(p.perimeter ?? 0);
      circle.visible = radius.visible = per > 0.0005;
      const drawing = smooth(0, 0.02, per) * (1 - smooth(0.96, 1, per));
      circleMat.uniforms.uDraw.value = per >= 1 ? 1e9 : per * Math.PI * R_LINE;
      circleMat.uniforms.uHeadK.value = 1.6 * drawing;
      radiusMat.uniforms.uDraw.value = per >= 1 ? 1e9 : Math.min(1, per * 1.6) * (radiusLen + 1);
      radiusMat.uniforms.uHeadK.value = 1.2 * drawing * (1 - smooth(0.55, 0.63, per));

      // the cable and the head of light along it
      const cab = clamp01(p.cable ?? 1);
      const run = clamp01(p.run ?? 0);
      cable.visible = cab > 0.003;
      CU.uAmount.value = cab;
      CU.uOn.value = run > 0.0005 ? 1 : 0;
      CU.uRun.value = run >= 1 ? TOTAL + 100 : run * TOTAL;
      const move = smooth(0, 0.012, run) * (1 - smooth(0.965, 1, run));
      CU.uMove.value = move;
      head.u.uAmount.value = move * cab;
      head.mesh.visible = move * cab > 0.003;
      if (head.mesh.visible) at(run * TOTAL, head.mesh.position);
    },
  };
}

/** Merge chamfered pieces that share one material (position + normal only). */
function mergeAll(geos) {
  let count = 0;
  const flat = geos.map((g) => (g.index ? g.toNonIndexed() : g));
  for (const g of flat) count += g.getAttribute("position").count;
  const pos = new Float32Array(count * 3);
  const nor = new Float32Array(count * 3);
  let at = 0;
  for (const g of flat) {
    if (!g.getAttribute("normal")) g.computeVertexNormals();
    pos.set(g.getAttribute("position").array, at * 3);
    nor.set(g.getAttribute("normal").array, at * 3);
    at += g.getAttribute("position").count;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  geo.setAttribute("normal", new THREE.BufferAttribute(nor, 3));
  geo.computeBoundingSphere();
  return geo;
}
