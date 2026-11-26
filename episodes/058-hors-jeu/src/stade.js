// DOSSIER 058 — Hors-jeu : THE PLACE, seen like an X-ray — the pitch, the attacked goal and its net, the bowl of stands
// and its roof, the ten tracking cameras under the roof rim, the twenty-two players (glass figures in boots) and their
// skeletons of 29 points, the referee, the offside line and the old margin. Centimetres, Y up (plan.js).
// The ball is NOT here: it is the system (model.js); world.js carries it along ballAt(clock).
//
// What is solid: the goal frame, the boots' soles, the ten cameras (model.js). Everything else is glass, fine lines or
// light. The pitch is near black, mown in two dark values, its lines painted in ink by a shader that never lets a line
// get thinner than 1.8 px (thinner, it gets fainter instead): no line crawls, near or far. The players run as a
// function of the story clock: a stride drawn from their speed, the planted foot fixed on the grass, phased so that the
// leading toe lands on its `toe` (plan.js) at clock 0 — a frozen clock is a frozen stadium, a clock run back rewinds it.
// The life of the place (no separate decorator): the crown of floodlights under the rim, the crowd as fine points that
// breathe slowly (never a flash), the corner flags in a slow wind, the glass dugouts, the boards without a word on them.
import * as THREE from "three";
import { LineSegments2 } from "three/addons/lines/LineSegments2.js";
import { LineSegmentsGeometry } from "three/addons/lines/LineSegmentsGeometry.js";
import { BRAND } from "@kit/brand.js";
import { glass, asShell, edgesOf, solid, cyl, anchor, fatLine, lineMat } from "@kit/build3d.js";
import { makeFigure } from "@kit/figure.js";
import { PITCH, GOAL, STADIUM, CAMS, CAM_AIM, LINE, lineX, ROSTER, REF, ballAt, BALL, T, CONTACT_BALL, KICK_DIR } from "./plan.js";
import { makeBoot, makeTrackCam } from "./model.js";

const DEG = Math.PI / 180;
const HALF = (BRAND.H / 2).toFixed(1); // pixels from the centre of the frame to its top: what a centimetre is worth on screen
const f1 = (x) => Number(x).toFixed(1);
const clamp01 = (u) => Math.min(1, Math.max(0, u));
const smooth = (u) => {
  const x = clamp01(u);
  return x * x * (3 - 2 * x);
};
const mix = (a, b, u) => a + (b - a) * u;
const frac = (x) => x - Math.floor(x);
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const INK = new THREE.Color(BRAND.ink);
const VEILLE = new THREE.Color(BRAND.veille);
const FRONT = V(0, 0, 1);
const CX = (PITCH.goal + PITCH.back) / 2; // the centre spot, along x
const L2 = PITCH.length / 2;
const W2 = PITCH.half;

/** A seeded generator (mulberry32): the same crowd, the same grass, every frame and every render. */
function seeded(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* ── shader pieces ── */
const AA = /* glsl */ `
  // a painted line: \`d\` the distance to its axis, \`hw\` its half width, \`fw\` that unit per pixel. Never thinner than
  // 1.8 px: thinner than that it gets fainter instead (the same light spread on a pixel and a bit) — nothing crawls.
  float paint(float d, float hw, float fw) {
    fw = max(fw, 1e-4);
    float draw = max(hw, 0.9 * fw);
    return (1.0 - smoothstep(draw - 0.5 * fw, draw + 0.5 * fw, d)) * clamp(hw / draw, 0.0, 1.0);
  }
  // lines \`cell\` apart along one coordinate; once the cells get under five pixels they melt into their mean (no moiré)
  float grid1(float x, float cell, float hw) {
    float fw = max(fwidth(x), 1e-4);
    float d = abs(fract(x / cell + 0.5) - 0.5) * cell;
    float mean = clamp(2.0 * hw / cell, 0.0, 1.0);
    return mix(paint(d, hw, fw), mean, smoothstep(5.0, 2.5, cell / fw));
  }`;

/** The pitch: a lit, near-black floor (it takes the ball's shadow), mown in two dark values that fade far away, its
 *  lines painted in ink as light of their own. No green: green is the system's. */
function pitchMaterial() {
  const mat = new THREE.MeshStandardMaterial({ color: 0x181c1d, roughness: 0.93, metalness: 0, envMapIntensity: 0.3 });
  mat.userData.finish = false;
  const U = { uLineK: { value: 0.34 }, uInk: { value: INK.clone() } };
  const pa = PITCH.box;
  const ga = PITCH.small;
  const hw = f1(PITCH.mark / 2);
  const glsl = /* glsl */ `
    uniform float uLineK; uniform vec3 uInk;
    varying vec2 vPitch;
    ${AA}
    float sdBox(vec2 p, vec2 b) { vec2 d = abs(p) - b; return length(max(d, 0.0)) + min(max(d.x, d.y), 0.0); }
    float markings(vec2 w) {
      vec2 p = vec2(w.x - ${f1(CX)}, w.y);
      vec2 q = abs(p);
      float d = abs(sdBox(p, vec2(${f1(L2)}, ${f1(W2)})));                                  // touchlines, goal lines
      d = min(d, length(vec2(q.x, max(q.y - ${f1(W2)}, 0.0))));                               // halfway line
      d = min(d, abs(length(p) - ${f1(PITCH.circle)}));                                       // centre circle
      d = min(d, max(length(p) - 5.0, 0.0));                                                 // centre spot
      d = min(d, abs(sdBox(q - vec2(${f1(L2 - pa.depth / 2)}, 0.0), vec2(${f1(pa.depth / 2)}, ${f1(pa.half)})))); // penalty areas
      d = min(d, abs(sdBox(q - vec2(${f1(L2 - ga.depth / 2)}, 0.0), vec2(${f1(ga.depth / 2)}, ${f1(ga.half)})))); // goal areas
      vec2 s = q - vec2(${f1(L2 - PITCH.spot)}, 0.0);
      d = min(d, max(length(s) - 5.0, 0.0));                                                 // penalty spots
      d = min(d, q.x < ${f1(L2 - pa.depth)} ? abs(length(s) - ${f1(PITCH.circle)}) : 1e5);    // the arcs, outside the area
      vec2 c = q - vec2(${f1(L2)}, ${f1(W2)});
      d = min(d, (c.x < 0.0 && c.y < 0.0) ? abs(length(c) - 100.0) : 1e5);                  // corner arcs
      float fw = min(fwidth(d), 2.0 * length(fwidth(w)) + 1e-3);
      return paint(d, ${hw}, fw);
    }
    float sqInt(float x) { return floor(x * 0.5) + max(fract(x * 0.5) * 2.0 - 1.0, 0.0); }
    float mowing(vec2 w, float dist) {
      float s = (w.x - ${f1(PITCH.back)}) / ${f1(PITCH.stripe)};
      float h = max(fwidth(s) * 0.75, 1e-4);
      float band = (sqInt(s + h) - sqInt(s - h)) / (2.0 * h); // box-filtered: far stripes melt into their mean
      float amp = 1.0 - smoothstep(2500.0, 9000.0, dist);
      return mix(1.0, 0.6, band * amp);
    }`;
  mat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, U);
    sh.vertexShader = sh.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec2 vPitch;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvPitch = (modelMatrix * vec4(transformed, 1.0)).xz;");
    sh.fragmentShader = sh.fragmentShader
      .replace("#include <common>", `#include <common>\n${glsl}`)
      .replace("#include <color_fragment>", "#include <color_fragment>\ndiffuseColor.rgb *= mowing(vPitch, length(vViewPosition));")
      .replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\ntotalEmissiveRadiance += uInk * uLineK * markings(vPitch);");
  };
  mat.customProgramCacheKey = () => "sd058-pitch";
  return mat;
}

/** Blades of glass grass, only where the camera goes down to the grass: around the pass, the line, the shot. Gone before
 *  they get thinner than a pixel and a bit, and near the lens. */
function makeGrass(patches) {
  const rand = seeded(5801);
  const n = patches.reduce((s, p) => s + p[4], 0);
  const a1 = new Float32Array(n * 4);
  const a2 = new Float32Array(n * 3);
  let k = 0;
  for (const [cx, cz, rx, rz, count] of patches) {
    for (let i = 0; i < count; i++, k++) {
      const r = Math.sqrt(rand());
      const t = rand() * Math.PI * 2;
      a1.set([cx + rx * r * Math.cos(t), cz + rz * r * Math.sin(t), rand() * Math.PI * 2, 1.9 + 1.7 * rand()], k * 4);
      a2.set([0.2 + 0.16 * rand(), (rand() - 0.25) * 1.1, rand() * 6.283], k * 3);
    }
  }
  const geo = new THREE.InstancedBufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute([-0.5, 0, 0, 0.5, 0, 0, -0.3, 0.5, 0, 0.3, 0.5, 0, 0, 1, 0], 3));
  geo.setIndex([0, 1, 2, 1, 3, 2, 2, 3, 4]);
  geo.setAttribute("aBlade", new THREE.InstancedBufferAttribute(a1, 4));
  geo.setAttribute("aBend", new THREE.InstancedBufferAttribute(a2, 3));
  geo.instanceCount = n;
  const U = { uColor: { value: INK.clone() }, uK: { value: 0.42 }, uTime: { value: 0 } };
  const mat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, uniforms: U,
    vertexShader: /* glsl */ `
      attribute vec4 aBlade; attribute vec3 aBend; uniform float uTime; varying float vY; varying float vFade;
      void main() {
        float y = position.y;
        float lean = aBend.y + 0.05 * sin(uTime * 1.1 + aBend.z);
        float c = cos(aBlade.z), s = sin(aBlade.z);
        vec3 across = vec3(c, 0.0, -s);
        vec3 dir = vec3(s, 0.0, c);
        float bend = lean * y * y;
        vec3 p = vec3(aBlade.x, 0.0, aBlade.y) + across * (position.x * aBend.x) + vec3(0.0, y * aBlade.w * cos(bend), 0.0) + dir * (y * aBlade.w * sin(bend));
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        float pxPerCm = projectionMatrix[1][1] * ${HALF} / max(-mv.z, 1.0);
        vFade = smoothstep(0.8, 2.0, aBend.x * pxPerCm) * smoothstep(22.0, 55.0, -mv.z);
        vY = y;
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor; uniform float uK; varying float vY; varying float vFade;
      void main() {
        if (vFade < 0.003) discard;
        gl_FragColor = vec4(uColor * (uK * vFade * (0.1 + 0.9 * vY * vY)), 1.0);
      }`,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.frustumCulled = false;
  mesh.renderOrder = 3;
  return { mesh, U };
}

/** The net: the back slopes from the bar's height 80 cm behind the line down to 2 m behind it, the sides follow. Its
 *  cords are lines of a shader (12 cm mesh) that melt into a faint veil when they get too fine; the back bulges where
 *  the ball meets it (`uBulge`, read from the clock), pinned at its borders. */
function makeNet() {
  const GX = GOAL.x + GOAL.post;
  const ZH = GOAL.half + GOAL.post;
  const H = GOAL.height;
  const SL = Math.hypot(120, H);
  const pos = [];
  const cell = [];
  const pin = [];
  const idx = [];
  const surf = (nu, nv, at) => {
    const base = pos.length / 3;
    for (let j = 0; j <= nv; j++) {
      for (let i = 0; i <= nu; i++) {
        const [x, y, z, cu, cv, pn] = at(i / nu, j / nv);
        pos.push(x, y, z);
        cell.push(cu, cv);
        pin.push(pn);
      }
    }
    for (let j = 0; j < nv; j++) {
      for (let i = 0; i < nu; i++) {
        const a = base + j * (nu + 1) + i;
        idx.push(a, a + nu + 1, a + 1, a + 1, a + nu + 1, a + nu + 2);
      }
    }
  };
  // the back: u across, v up
  surf(48, 24, (u, v) => [GX + 200 - 120 * v, H * v, (u * 2 - 1) * ZH, (u * 2 - 1) * ZH, SL * v, (1 - (u * 2 - 1) ** 2) * Math.sin(Math.PI * v)]);
  // the roof of the net: from the bar to the top of the back
  surf(48, 4, (u, v) => [GX + 80 * v, H, (u * 2 - 1) * ZH, (u * 2 - 1) * ZH, 80 * v, 0]);
  // the two sides
  for (const side of [-1, 1]) surf(10, 12, (u, v) => [GX + u * (200 - 120 * v), H * v, side * ZH, u * (200 - 120 * v), H * v, 0]);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute("aCell", new THREE.Float32BufferAttribute(cell, 2));
  geo.setAttribute("aPin", new THREE.Float32BufferAttribute(pin, 1));
  geo.setIndex(idx);
  const hit = ballAt(T.goal, [0, 0, 0]);
  const U = {
    uColor: { value: INK.clone() }, uK: { value: 1.25 }, uAmount: { value: 1 }, uBulge: { value: 0 },
    uHit: { value: V(GX + 200 - 120 * (hit[1] / H), hit[1], hit[2]) }, uDir: { value: V(H, 120, 0).normalize() },
  };
  const mat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, uniforms: U,
    vertexShader: /* glsl */ `
      attribute vec2 aCell; attribute float aPin; uniform vec3 uHit; uniform vec3 uDir; uniform float uBulge; varying vec2 vCell;
      void main() {
        vec3 p = position;
        vec3 d = p - uHit;
        p += uDir * (uBulge * aPin * exp(-dot(d, d) / 11250.0));
        vCell = aCell;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor; uniform float uK, uAmount; varying vec2 vCell;
      ${AA}
      void main() {
        float a = max(grid1(vCell.x, 12.0, 0.3), grid1(vCell.y, 12.0, 0.3));
        gl_FragColor = vec4(uColor * (uK * uAmount * a), 1.0);
      }`,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.renderOrder = 4;
  mesh.frustumCulled = false;
  // its borders, pinned: the bar to the back, the back's foot, the sides
  const edges = [];
  for (const z of [-ZH, ZH]) edges.push([[GX, H, z], [GX + 80, H, z], [GX + 200, 0, z], [GX, 0, z]]);
  edges.push([[GX + 80, H, -ZH], [GX + 80, H, ZH]], [[GX + 200, 0, -ZH], [GX + 200, 0, ZH]]);
  return { mesh, U, edges: edges.map((e) => fatLine(e, { color: BRAND.ink, width: 2, opacity: 0.5 })) };
}
/** How far the back of the net is pushed out by the ball (cm), from the story clock: it meets the ball at T.goal,
 *  swells, rings down. Pure arithmetic. */
function netBulge(clock) {
  const t = clock - T.goal;
  if (t < -0.06) return 0;
  const after = Math.max(0, t - 0.07);
  return 30 * smooth((t + 0.06) / 0.13) * Math.exp(-2.6 * after) * (0.72 + 0.28 * Math.cos(10 * after));
}

/* ── the bowl's plan: a rounded rectangle around the pitch. RING[i] = [x, z, nx, nz] on a core rectangle; the outline
   `o` cm outside the lines is RING + (CORE.r + o)·n (exact: the corners stay concentric arcs). ── */
const CORE = { a: L2 - 1300, b: W2 - 1300, r: 1300 };
const RING = (() => {
  const pts = [];
  const { a, b } = CORE;
  const arc = (x, z, from) => {
    for (let k = 0; k < 15; k++) {
      const t = (from + k * 6) * DEG;
      pts.push([x, z, Math.cos(t), Math.sin(t)]);
    }
  };
  const run = (x0, z0, x1, z1, nx, nz, n) => {
    for (let k = 0; k < n; k++) pts.push([mix(x0, x1, k / n), mix(z0, z1, k / n), nx, nz]);
  };
  arc(CX + a, -b, -90);
  run(CX + a, -b, CX + a, b, 1, 0, 7);
  arc(CX + a, b, 0);
  run(CX + a, b, CX - a, b, 0, 1, 12);
  arc(CX - a, b, 90);
  run(CX - a, b, CX - a, -b, -1, 0, 7);
  arc(CX - a, -b, 180);
  run(CX - a, -b, CX + a, -b, 0, -1, 12);
  pts.push(pts[0]);
  return pts;
})();
const ringXZ = (i, o, out) => {
  const q = RING[i];
  out[0] = q[0] + (CORE.r + o) * q[2];
  out[1] = q[1] + (CORE.r + o) * q[3];
  return out;
};
/** Distance around the bowl, measured at mid-depth (what the aisles and the trusses are spaced by). */
const RING_S = (() => {
  const s = [0];
  const p = [0, 0];
  const q = [0, 0];
  for (let i = 1; i < RING.length; i++) {
    ringXZ(i - 1, 2400, p);
    ringXZ(i, 2400, q);
    s.push(s[i - 1] + Math.hypot(q[0] - p[0], q[1] - p[1]));
  }
  return s;
})();
const { stands: ST, roof: RF } = STADIUM;
const standY = (o) => 120 + (ST.top - 120) * Math.pow(clamp01((o - ST.from) / (ST.to - ST.from)), 1.15);
const roofY = (o) => RF.y + (RF.slope * (o - RF.rim)) / (RF.back - RF.rim);

/** A surface of the bowl, front row to back: `rows` = [[o, y, v]…] (v: the coordinate its lines are spaced along). */
function bowlSurface(rows) {
  const n = RING.length;
  const pos = new Float32Array(n * rows.length * 3);
  const uv = new Float32Array(n * rows.length * 2);
  const idx = [];
  const xz = [0, 0];
  rows.forEach(([o, y, v], j) => {
    for (let i = 0; i < n; i++) {
      ringXZ(i, o, xz);
      const k = j * n + i;
      pos.set([xz[0], y, xz[1]], k * 3);
      uv.set([RING_S[i], v ?? o], k * 2);
    }
  });
  for (let j = 0; j < rows.length - 1; j++) {
    for (let i = 0; i < n - 1; i++) {
      const a = j * n + i;
      idx.push(a, a + n, a + 1, a + 1, a + n, a + n + 1);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  geo.setAttribute("aUV", new THREE.BufferAttribute(uv, 2));
  geo.setIndex(idx);
  return geo;
}
/** The X-ray of a big surface: a whisper of glass and two families of fine lines (shader-drawn, so they never crawl),
 *  sinking into the dark with distance. `grid`: [spacing around, half width, spacing across, half width] (cm). */
function xrayMat({ base = 0.01, k = 0.4, grid = [0, 0, 0, 0], near = 3000, far = 15000 } = {}) {
  return new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    uniforms: { uColor: { value: INK.clone() }, uAmount: { value: 1 }, uBase: { value: base }, uK: { value: k }, uGrid: { value: new THREE.Vector4(...grid) }, uNear: { value: near }, uFar: { value: far } },
    vertexShader: /* glsl */ `
      attribute vec2 aUV; varying vec2 vUV; varying float vDist;
      void main() { vUV = aUV; vec4 mv = modelViewMatrix * vec4(position, 1.0); vDist = -mv.z; gl_Position = projectionMatrix * mv; }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor; uniform float uAmount, uBase, uK, uNear, uFar; uniform vec4 uGrid; varying vec2 vUV; varying float vDist;
      ${AA}
      void main() {
        if (uAmount < 0.003) discard;
        float a = 0.0;
        if (uGrid.x > 0.0) a = max(a, grid1(vUV.x, uGrid.x, uGrid.y));
        if (uGrid.z > 0.0) a = max(a, grid1(vUV.y, uGrid.z, uGrid.w));
        float fade = 1.0 - 0.7 * smoothstep(uNear, uFar, vDist);
        gl_FragColor = vec4(uColor * ((uBase + uK * a) * fade * uAmount), 1.0);
      }`,
  });
}

/** Points that keep a size on screen: `size` cm, never under `min` px nor over `max`. `kind`: the skeleton's dots, the
 *  crowd's seats, the floodlights (a core and a long soft trail). */
function pointsMat({ color, size, min, max, kind, additive = true, depthTest = true }) {
  const frag = {
    dot: "float body = 1.0 - smoothstep(0.62, 1.0, r); float core = 1.0 - smoothstep(0.0, 0.45, r); float a = 0.55 * body + 0.6 * core;",
    seat: "float a = 1.0 - r * r;",
    lamp: "float a = 1.7 * exp(-r * r * 70.0) + 0.38 * exp(-r * 5.0) * (1.0 - r);",
  }[kind];
  return new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, depthTest, blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending,
    uniforms: { uColor: { value: new THREE.Color(color) }, uK: { value: 0 }, uBoost: { value: 0 }, uTime: { value: 0 } },
    vertexShader: /* glsl */ `
      attribute float aBoost; uniform float uBoost, uTime; varying float vB;
      void main() {
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        float px = ${f1(size)} * projectionMatrix[1][1] * ${HALF} / max(-mv.z, 1.0);
        ${kind === "seat" ? "vB = 0.82 + 0.18 * sin(uTime * 0.7 + aBoost * 6.2832);" : "vB = 1.0 + uBoost * aBoost;"}
        gl_PointSize = clamp(px, ${f1(min)}, ${f1(max)}) * (1.0 + 0.3 * uBoost * aBoost);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor; uniform float uK; varying float vB;
      void main() {
        vec2 q = gl_PointCoord * 2.0 - 1.0;
        float r = length(q);
        if (r > 1.0) discard;
        ${frag}
        gl_FragColor = vec4(uColor * (uK * vB * a), 1.0);
      }`,
  });
}
function pointsOf(positions, boost, mat, order) {
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geo.setAttribute("aBoost", new THREE.BufferAttribute(boost, 1));
  const pts = new THREE.Points(geo, mat);
  pts.frustumCulled = false;
  pts.renderOrder = order;
  return pts;
}
/** Fine segments drawn in pixels (LineSegments2): `pairs` a Float32Array of [x0,y0,z0,x1,y1,z1]… */
function segments(pairs, o) {
  const geo = new LineSegmentsGeometry();
  geo.setPositions(pairs);
  if (o.colors) geo.setColors(o.colors);
  const obj = new LineSegments2(geo, lineMat(o.color, o.width ?? 2, { opacity: o.opacity ?? 1, additive: o.additive, vertexColors: !!o.colors }));
  obj.frustumCulled = false;
  obj.renderOrder = o.order ?? 2;
  return obj;
}

/* ── the skeleton: 29 points (docs/058-decors.md, in this order) and its bones ── */
// in the trunk's frame (its origin on the line of the hips, kit/lib/figure.js): the head, the neck, the sternum, the navel
const HEAD = { crown: V(0, 86.9, 1), nose: V(0, 75.6, 11.2), earL: V(10.4, 76.5, 0.5), earR: V(-10.4, 76.5, 0.5), chin: V(0, 67.4, 7.2), neck: V(0, 63, -0.5), sternum: V(0, 40, 8.4), navel: V(0, 17, 7.2) };
const PELVIS = V(0, 87, 0);
const BONES = [[0, 1], [1, 4], [2, 3], [4, 5], [5, 6], [5, 7], [6, 8], [8, 10], [10, 12], [7, 9], [9, 11], [11, 13], [5, 14], [14, 15], [15, 16], [16, 17], [16, 18], [6, 17], [7, 18], [17, 19], [19, 21], [18, 20], [20, 22], [21, 23], [23, 25], [21, 25], [25, 27], [23, 27], [22, 24], [24, 26], [22, 26], [26, 28], [24, 28]];
const NJ = 29;

/**
 * `update(p, time)` every frame (16 times a frame: no allocation), p:
 *   clock   story seconds (0 = the passer's contact): where every player is, his stride, the net's bulge
 *   shell   the stands, the roof, the boards, the dugouts, the flags, the crowd and the floodlights seen (0 → 1)
 *   cams    the ten cameras alive: lenses lit (0 → 1); above ≈ 0.3 their cones of view come in, fine lines to the grass
 *   bodies  the players' glass bodies seen (1) → gone (0)    skel    their skeletons of 29 points (0 → 1)
 *   toe     your teammate's leading toe lights signal (0 → 1) — whatever `bodies` and `skel` say
 *   second  the second-last defender stands out: brighter glass, a brighter skeleton (0 → 1)
 *   line    the offside line: 0 hidden · 0 → 0.7 a sheet of light comes down from the sky on the second-last defender ·
 *           0.7 → 1 it lands: the line on the grass, and a low curtain (≈ 30 cm, fading upward) that reads it at grass level
 *   sweep   its reach across the pitch: 0 a short stroke at the second-last defender → 1 touchline to touchline
 *   band    the old margin: a translucent ink band 5 cm wide on the line's goal side, over the teammate's toe (0 → 1)
 *   refEar  the referee's right hand up to his earpiece (0 → 1)
 * A: passer, mate, mateToe, you, second, secondToe, keeper, ref, refEar, goal, net, line, roof, cams[10] (lenses).
 */
export function buildStade() {
  const group = new THREE.Group();
  const shellU = []; // [uniform, base]: faded by `shell`
  const shellLines = []; // line materials faded by `shell`

  /* ── the pitch and its grass ── */
  const pitch = new THREE.Mesh(new THREE.PlaneGeometry(PITCH.length + 1400, PITCH.width + 1400).rotateX(-Math.PI / 2), pitchMaterial());
  pitch.position.set(CX, 0, 0);
  pitch.receiveShadow = true;
  group.add(pitch);
  const strike = ballAt(T.strike, [0, 0, 0]);
  const grass = makeGrass([
    [CONTACT_BALL[0], CONTACT_BALL[2], 230, 230, 15000], // the pass
    [0, -110, 190, 380, 26000], // the line: your team-mate's toe and the second-last defender's
    [strike[0], strike[2], 150, 150, 7000], // your shot
  ]);
  group.add(grass.mesh);

  /* ── the attacked goal: a solid light frame, the net in fine lines ── */
  const postMat = solid(0xd2d5d7, { rough: 0.42, metal: 0.1 });
  const GX = GOAL.x + GOAL.post;
  const ZH = GOAL.half + GOAL.post;
  for (const z of [-ZH, ZH]) {
    const post = new THREE.Mesh(cyl(GOAL.post, GOAL.height + 2 * GOAL.post, 0.8), postMat);
    post.position.set(GX, GOAL.height / 2 + GOAL.post, z);
    post.castShadow = true;
    group.add(post);
  }
  const bar = new THREE.Mesh(cyl(GOAL.post, 2 * ZH, 0.8).rotateX(Math.PI / 2), postMat);
  bar.position.set(GX, GOAL.height + GOAL.post, 0);
  bar.castShadow = true;
  const net = makeNet();
  group.add(bar, net.mesh, ...net.edges);

  /* ── the bowl: the stands (rows and aisles), the roof (trusses and purlins), the rim, all X-ray ── */
  const standRows = Array.from({ length: 9 }, (_, j) => {
    const o = ST.from + ((ST.to - ST.from) * j) / 8;
    return [o, standY(o)];
  });
  const roofRows = Array.from({ length: 6 }, (_, j) => {
    const o = RF.rim + ((RF.back - RF.rim) * j) / 5;
    return [o, roofY(o)];
  });
  const standMat = xrayMat({ base: 0.012, k: 0.34, grid: [1500, 4, (ST.to - ST.from) / 40, 2.5] });
  const roofMat = xrayMat({ base: 0.007, k: 0.3, grid: [1000, 4, 780, 3], near: 4000, far: 16000 });
  const rimMat = xrayMat({ base: 0.03, k: 0, near: 5000, far: 20000 });
  const RIM_LOW = CAMS[0][1] + 60;
  group.add(
    new THREE.Mesh(bowlSurface(standRows), standMat),
    new THREE.Mesh(bowlSurface(roofRows), roofMat),
    new THREE.Mesh(bowlSurface([[RF.rim, RIM_LOW, RIM_LOW], [RF.rim, RIM_LOW + 150, RIM_LOW + 150]]), rimMat),
  );
  for (const m of [standMat, roofMat, rimMat]) shellU.push([m.uniforms.uAmount, 1]);
  const xz = [0, 0];
  const ringLine = (o, y, opacity, width = 2) => {
    const pts = RING.map((_, i) => {
      ringXZ(i, o, xz);
      return [xz[0], y, xz[1]];
    });
    const l = fatLine(pts, { color: BRAND.ink, width, opacity });
    group.add(l);
    shellLines.push(l.material);
  };
  ringLine(ST.from, standY(ST.from), 0.42); // the front of the stands
  ringLine(ST.to, ST.top, 0.3); // their back
  ringLine(RF.rim, RIM_LOW, 0.8, 2.2); // the inner rim of the roof, 37 m up: its lip
  ringLine(RF.rim, RIM_LOW + 150, 0.42);
  ringLine(RF.back, roofY(RF.back), 0.2);
  {
    // the columns at the back of the bowl, holding the roof
    const pairs = [];
    for (let i = 0; i < RING.length - 1; i += 6) {
      ringXZ(i, ST.to, xz);
      pairs.push(xz[0], ST.top, xz[1], xz[0], roofY(ST.to), xz[1]);
    }
    const cols = segments(new Float32Array(pairs), { color: BRAND.ink, width: 2, opacity: 0.26 });
    group.add(cols);
    shellLines.push(cols.material);
  }

  /* ── the crowd: fine points on the rows, breathing slowly (never a flash), and the floodlights under the rim ── */
  let crowdTime = null;
  {
    const rand = seeded(5802);
    const total = RING_S[RING_S.length - 1];
    const seats = [];
    const phase = [];
    for (let k = 0; k < 16000; k++) {
      const s = rand() * total;
      if (s % 1500 < 110) continue; // the aisles
      let i = 0;
      while (RING_S[i + 1] < s) i++;
      const u = (s - RING_S[i]) / (RING_S[i + 1] - RING_S[i]);
      const o = ST.from + 60 + (ST.to - ST.from - 120) * rand();
      const a = RING[i];
      const b = RING[i + 1];
      const nx = mix(a[2], b[2], u);
      const nz = mix(a[3], b[3], u);
      const nl = Math.hypot(nx, nz);
      seats.push(mix(a[0], b[0], u) + ((CORE.r + o) * nx) / nl, standY(o) + 42, mix(a[1], b[1], u) + ((CORE.r + o) * nz) / nl);
      phase.push(rand());
    }
    const crowdMat = pointsMat({ color: BRAND.ink, size: 20, min: 1.6, max: 3.4, kind: "seat" });
    group.add(pointsOf(new Float32Array(seats), new Float32Array(phase), crowdMat, 2));
    shellU.push([crowdMat.uniforms.uK, 0.5]);
    crowdTime = crowdMat.uniforms.uTime;
  }
  {
    const lamps = [];
    const p = [0, 0];
    const q = [0, 0];
    let acc = 0;
    for (let i = 1; i < RING.length; i++) {
      ringXZ(i - 1, RF.rim + 70, p);
      ringXZ(i, RF.rim + 70, q);
      const len = Math.hypot(q[0] - p[0], q[1] - p[1]);
      for (let d = (330 - acc) % 330; d < len; d += 330) {
        const x = mix(p[0], q[0], d / len);
        const z = mix(p[1], q[1], d / len);
        if (CAMS.some((c) => Math.hypot(c[0] - x, c[2] - z) < 280)) continue; // the cameras keep their place
        lamps.push(x, RIM_LOW - 15, z);
      }
      acc = (acc + len) % 330;
    }
    const lampMat = pointsMat({ color: BRAND.ink, size: 150, min: 8, max: 80, kind: "lamp" });
    group.add(pointsOf(new Float32Array(lamps), new Float32Array(lamps.length / 3), lampMat, 2));
    shellU.push([lampMat.uniforms.uK, 1.5]);
  }

  /* ── around the pitch: the boards (no word on them), the dugouts, the corner flags — glass and fine edges ── */
  const glassPiece = (geo, x, y, z, o = {}) => {
    const mat = glass(BRAND.ink, { base: o.base ?? 0.012, rim: 0.22, edge: 0.3 });
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    asShell([m]);
    const l = edgesOf(geo, { color: BRAND.ink, width: 1.8, opacity: o.edge ?? 0.38 });
    m.add(l);
    group.add(m);
    shellU.push([mat.uniforms.uAmount, 1]);
    shellLines.push(l.material);
    return m;
  };
  const BO = STADIUM.boards;
  for (const sz of [-1, 1]) glassPiece(new THREE.BoxGeometry(PITCH.length + 600, BO.height, 16), CX, BO.height / 2, sz * (W2 + BO.out), { base: 0.02 });
  for (const sx of [-1, 1]) glassPiece(new THREE.BoxGeometry(16, BO.height, PITCH.width + 600), CX + sx * (L2 + BO.out), BO.height / 2, 0, { base: 0.02 });
  for (const sx of [-1, 1]) {
    const dug = glassPiece(new THREE.BoxGeometry(620, 200, 170), PITCH.halfway + sx * 820, 100, -(W2 + 250), { edge: 0.45 });
    const seat = new THREE.Mesh(new THREE.BoxGeometry(560, 45, 50), dug.material); // the bench inside
    seat.position.set(0, -55, -40);
    dug.add(seat);
  }
  const flags = [];
  for (const [fx, fz] of [[PITCH.goal, W2], [PITCH.goal, -W2], [PITCH.back, W2], [PITCH.back, -W2]]) {
    const pole = new THREE.Mesh(cyl(1.4, 150, 0.3), solid(0xc9ccce, { rough: 0.5 }));
    pole.position.set(fx, 75, fz);
    const flag = new THREE.Group();
    flag.position.set(fx, 136, fz);
    const cloth = new THREE.PlaneGeometry(38, 26).translate(19, 0, 0);
    const mat = glass(BRAND.ink, { base: 0.05, rim: 0.3, edge: 0.3 });
    const m = new THREE.Mesh(cloth, mat);
    asShell([m]);
    const l = edgesOf(cloth, { color: BRAND.ink, width: 1.8, opacity: 0.55 });
    m.add(l);
    flag.add(m);
    group.add(pole, flag);
    shellU.push([mat.uniforms.uAmount, 1]);
    shellLines.push(l.material);
    flags.push(flag);
  }

  /* ── the ten tracking cameras (solid: the system), on a short bracket under the rim, and their cones in fine lines ── */
  const cams = CAMS.map((p) => {
    const c = makeTrackCam();
    c.group.position.set(...p);
    c.group.lookAt(...CAM_AIM);
    group.add(c.group);
    return c;
  });
  const reach = CAMS.map((p) => Math.hypot(p[0] - CAM_AIM[0], p[1] - CAM_AIM[1], p[2] - CAM_AIM[2]));
  {
    const brackets = new Float32Array(CAMS.flatMap((p) => [p[0], p[1] + 14, p[2], p[0], RIM_LOW, p[2]]));
    const br = segments(brackets, { color: BRAND.ink, width: 2, opacity: 0.6 });
    group.add(br);
  }
  const coneSeg = [];
  const coneCol = [];
  {
    const UP = V(0, 1, 0);
    const aim = V(...CAM_AIM);
    for (const p of CAMS) {
      const o = V(...p);
      const f = aim.clone().sub(o).normalize();
      const r = new THREE.Vector3().crossVectors(f, UP).normalize();
      const u = new THREE.Vector3().crossVectors(r, f);
      const dep = Math.asin(-f.y) / DEG;
      const th = Math.tan(15 * DEG);
      const tv = Math.tan(Math.max(4, Math.min(9, dep - 15)) * DEG);
      const ground = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([sx, sy]) => {
        const d = f.clone().addScaledVector(r, sx * th).addScaledVector(u, sy * tv);
        return o.clone().addScaledVector(d, -o.y / d.y);
      });
      for (let k = 0; k < 4; k++) {
        const g = ground[k];
        const h = ground[(k + 1) % 4];
        coneSeg.push(o.x, o.y, o.z, g.x, 1.5, g.z, g.x, 1.5, g.z, h.x, 1.5, h.z);
        coneCol.push(1, 1, 1, 0.22, 0.22, 0.22, 0.3, 0.3, 0.3, 0.3, 0.3, 0.3);
      }
    }
  }
  const cones = segments(new Float32Array(coneSeg), { color: BRAND.veille, width: 1.9, opacity: 0, additive: true, colors: new Float32Array(coneCol), order: 4 });
  group.add(cones);

  /* ── the players and the referee: glass figures in boots, running on the story clock ── */
  const FL = [0, 0, 0];
  const FR = [0, 0, 0];
  const KS = [0, 0, 0, 0];
  const vA = V(0, 0, 0);
  const vB = V(0, 0, 0);
  const vT = V(0, 0, 0);
  const REACH = 81.4;
  // how low the hips must go so that a foot `a` cm ahead of them and `h` cm up is within the leg's reach
  const reachY = (a, h, dx) => Math.sqrt(Math.max(0, REACH * REACH - dx * dx - a * a)) - 82 + h;
  /** One foot of a stride at phase `phi` (0 = it lands): [ahead of the hips, lift, pitch of the toe]. Planted, it
   *  slides back under the body at exactly the body's speed: it stays put on the grass. */
  function stride(r, phi, out) {
    const { S, beta, H } = r;
    if (phi < beta) {
      out[0] = S * (beta / 2 - phi);
      out[1] = 0;
      out[2] = 0;
      return out;
    }
    const u = (phi - beta) / (1 - beta);
    out[0] = -S * beta * 0.5 + S * beta * smooth(u) - 0.12 * S * Math.sin(Math.PI * u) * (1 - u) * (1 - u);
    out[1] = H * Math.sin(Math.PI * Math.pow(u, 0.7));
    out[2] = -0.8 * Math.sin(Math.PI * Math.min(1, u * 1.3));
    return out;
  }
  const cr = (p0, p1, p2, p3, u) => 0.5 * (2 * p1 + (-p0 + p2) * u + (2 * p0 - 5 * p1 + 4 * p2 - p3) * u * u + (-p0 + 3 * p1 - 3 * p2 + p3) * u * u * u);
  /** A foot along keyframes [t, x, height above the grass, z, pitch] (the figure's frame), Catmull-Rom. */
  function spline(keys, c, out) {
    const n = keys.length;
    let i = 0;
    while (i < n - 2 && c > keys[i + 1][0]) i++;
    const k0 = keys[Math.max(0, i - 1)];
    const k1 = keys[i];
    const k2 = keys[i + 1];
    const k3 = keys[Math.min(n - 1, i + 2)];
    const u = clamp01((c - k1[0]) / (k2[0] - k1[0]));
    for (let j = 0; j < 4; j++) out[j] = cr(k0[j + 1], k1[j + 1], k2[j + 1], k3[j + 1], u);
    return out;
  }
  const boots = { L: null, R: null };
  const bootP = { glow: 0, hot: 0, fade: 1 };

  function makeRunner(p, { glassK, darkSoles }) {
    const fig = makeFigure({ shell: true, glassK });
    fig.ghost(true);
    fig.group.rotation.y = Math.PI / 2 - p.face * DEG;
    const b = {};
    for (const s of ["L", "R"]) {
      fig.legs[s].foot.visible = false;
      b[s] = makeBoot();
      fig.group.add(b[s].group);
      if (darkSoles) b[s].group.traverse((m) => m.isMesh && m.material?.isMeshStandardMaterial && m.material.color.multiplyScalar(0.5));
    }
    const speed = Math.hypot(p.v[0], p.v[1]);
    const mode = p.role === "passer" ? "passer" : speed < 30 ? "ready" : speed < 120 ? "walk" : "run";
    const run = mode === "run";
    const r = {
      ...p, fig, g: fig.group, boots: b, mode, speed, vx: p.v[0], vz: p.v[1], B0x: 0, B0z: 0,
      S: run ? Math.min(270, Math.max(150, 95 + 0.42 * speed)) : 120, beta: run ? 0.34 : 0.6, H: run ? 12 + 0.05 * speed : 5,
      lat: run ? 7 : 9, phi0: 0.12, kick: null, dot: 0,
    };
    r.Tc = r.S / Math.max(speed, 1);
    if (!boots.L) Object.assign(boots, { L: b.L, R: b.R });
    return r;
  }
  const TOE_L = () => boots.R.A.toe.position;
  const HEEL_L = () => boots.R.A.heel.position;

  function placeBoots(r) {
    const legs = r.fig.legs;
    r.boots.L.group.position.copy(legs.L.ankle);
    r.boots.L.group.quaternion.copy(legs.L.foot.quaternion);
    r.boots.R.group.position.copy(legs.R.ankle);
    r.boots.R.group.quaternion.copy(legs.R.foot.quaternion);
  }

  /** Pose a runner at story time `c` (and the referee's `ear`). Allocation-free. */
  function pose(r, c, ear = 0) {
    const fig = r.fig;
    let gy;
    let lean;
    let w = 0;
    if (r.mode === "passer") {
      spline(r.kick, c, KS);
      w = smooth((c + 0.5) / 0.3) * (1 - smooth((c - 0.2) / 0.45));
      gy = Math.min(-5, reachY(2, 0, 0.6), reachY(KS[2], KS[1] - 8, Math.abs(KS[0] + 8)));
      lean = 5 + 4 * w;
      fig.group.position.set(r.B0x, gy, r.B0z);
      fig.lean(lean, 0, 0);
      fig.leg("L", vA.set(8.6, 8 - gy, 2), FRONT, vT.set(0.12, 0, 1));
      fig.leg("R", vA.set(KS[0], KS[1] - gy, KS[2]), FRONT, vT.set(0, KS[3], 1));
      fig.reach("L", vA.set(20.5, 92, 3).lerp(vB.set(38, 116, 14), w), vT.set(0.6, -0.5, 0.1));
      fig.reach("R", vA.set(-20.5, 92, 3).lerp(vB.set(-24, 98, -14), w), vT.set(-0.4, -0.5, -0.6));
    } else if (r.mode === "ready") {
      gy = -13 + 0.8 * Math.sin(c * 5.2); // a keeper on his toes: he barely moves
      fig.group.position.set(r.B0x, gy, r.B0z);
      fig.lean(15, 0, 0);
      fig.leg("L", vA.set(17, 8 - gy, 2), vB.set(0.35, 0, 1), vT.set(0.25, 0, 1));
      fig.leg("R", vA.set(-17, 8 - gy, 2), vB.set(-0.35, 0, 1), vT.set(-0.25, 0, 1));
      fig.reach("L", vA.set(27, 100, 26), vT.set(0.7, -0.6, 0.1));
      fig.reach("R", vA.set(-27, 100, 26), vT.set(-0.7, -0.6, 0.1));
    } else {
      const run = r.mode === "run";
      const phiR = frac(c / r.Tc + r.phi0);
      stride(r, frac(phiR + 0.5), FL);
      stride(r, phiR, FR);
      let xR = -r.lat;
      let yR = 8 + FR[1];
      let zR = FR[0];
      let pR = FR[2];
      if (r.kick && c > r.kick[0][0] && c < r.kick[r.kick.length - 1][0]) {
        spline(r.kick, c, KS);
        xR = KS[0];
        yR = KS[1];
        zR = KS[2];
        pR = KS[3];
        w = smooth((c - r.kick[0][0]) / 0.14) * (1 - smooth((c - T.strike - 0.1) / 0.2));
      }
      const bob = Math.cos(4 * Math.PI * (phiR - r.beta / 2));
      gy = run ? -10.5 - 2.2 * bob : -2.5 + 1.2 * bob;
      gy = Math.min(gy, reachY(FL[0], FL[1], Math.abs(r.lat - 8)), reachY(zR, yR - 8, Math.abs(xR + 8)));
      lean = mix(mix(run ? 6 + 0.024 * r.speed : 3, 3, w), 2, ear);
      fig.group.position.set(r.B0x + r.vx * c, gy, r.B0z + r.vz * c);
      fig.lean(lean, 0, 0);
      fig.leg("L", vA.set(r.lat, 8 + FL[1] - gy, FL[0]), FRONT, vT.set(0, FL[2], 1));
      fig.leg("R", vA.set(xR, yR - gy, zR), FRONT, vT.set(0, pR, 1));
      if (run) {
        vA.set(21, 103 - 0.03 * Math.abs(FL[0]), 9 - 0.6 * FL[0]);
        if (w > 0) vA.lerp(vB.set(36, 118, 14), w);
        fig.reach("L", vA, vT.set(0.3, -0.35, -1));
        vA.set(-21, 103 - 0.03 * Math.abs(FR[0]), 9 - 0.6 * FR[0]);
        if (w > 0) vA.lerp(vB.set(-24, 100, -16), w);
        if (ear > 0) vA.lerp(vB.set(-10.5, 160, 3), ear); // the referee's right hand to his earpiece
        fig.reach("R", vA, vT.set(mix(-0.3, -0.9, ear), mix(-0.35, -0.15, ear), mix(-1, 0.35, ear)));
      } else {
        fig.reach("L", vA.set(19, 88, 3 - 0.45 * FL[0]), vT.set(0.35, -1, -0.1));
        fig.reach("R", vA.set(-19, 88, 3 - 0.45 * FR[0]), vT.set(-0.35, -1, -0.1));
      }
    }
    placeBoots(r);
    fig.group.updateMatrix();
  }

  // the stride is solved so that the leading (right) toe lands on its `toe` at clock 0
  const local = (r, wx, wz, out) => {
    const s = Math.sin(r.face * DEG);
    const c = Math.cos(r.face * DEG);
    out[0] = wx * s - wz * c;
    out[1] = wx * c + wz * s;
    return out;
  };
  const qKick = new THREE.Quaternion().setFromUnitVectors(FRONT, V(0, -0.7, 1).normalize());
  // the point of the boot that meets the ball (the laces, near the toe), for a foot pitched toward the ball
  const strikeOff = () => V(0, TOE_L().y + 2.5, TOE_L().z - 4.5).applyQuaternion(qKick);
  function solveToe(r) {
    r.B0x = 0;
    r.B0z = 0;
    pose(r, 0);
    vA.copy(TOE_L()).applyQuaternion(r.fig.legs.R.foot.quaternion).add(r.fig.legs.R.ankle);
    vA.applyMatrix4(r.g.matrix);
    r.B0x = r.toe[0] - vA.x;
    r.B0z = r.toe[1] - vA.z;
  }
  const att = { glassK: 1, darkSoles: false };
  const def = { glassK: 0.5, darkSoles: true };
  const players = ROSTER.map((p) => makeRunner(p, p.team === "att" ? att : def));
  const by = (id) => players.find((q) => q.id === id);
  const passer = by("passer");
  const mate = by("mate");
  const you = by("you");
  const second = by("second");
  const keeper = by("gkd");
  const rand = seeded(5803);
  for (const r of players) {
    if (r.role === "passer") continue;
    if (r !== mate && r !== second) r.phi0 = 0.03 + 0.25 * rand(); // the others out of step with each other
    if (r === you) r.phi0 = frac(-(T.strike - 0.08) / r.Tc + 0.5); // your left foot lands beside the ball just before the shot
    solveToe(r);
  }
  {
    // the passer: his body set from the ball (it lies at his right foot, a little ahead), his right foot on it at clock 0
    const ball = [-12, 16];
    const s = Math.sin(passer.face * DEG);
    const c = Math.cos(passer.face * DEG);
    passer.B0x = CONTACT_BALL[0] - (ball[0] * s + ball[1] * c);
    passer.B0z = CONTACT_BALL[2] - (-ball[0] * c + ball[1] * s);
    const kd = local(passer, KICK_DIR[0], KICK_DIR[2], [0, 0]);
    const kl = Math.hypot(kd[0], kd[1]);
    const off = strikeOff();
    const ax = ball[0] - ((BALL.r - 1.5) * kd[0]) / kl - off.x;
    const ay = BALL.r - off.y;
    const az = ball[1] - ((BALL.r - 1.5) * kd[1]) / kl - off.z;
    passer.kick = [[-9, -8.6, 8, -2, 0], [-0.6, -8.6, 8, -2, 0], [-0.25, -11, 40, az - 50, -0.9], [0, ax, ay, az, -0.7], [0.18, -6, 40, az + 44, -0.2], [0.5, -8.6, 12, 26, 0], [0.75, -8.6, 8, 26, 0], [9, -8.6, 8, 26, 0]];
  }
  {
    // you: a running shot at T.strike, the right foot through the ball while the left one is planted beside it
    const t0 = T.strike - 0.24;
    const t1 = T.strike + 0.32;
    const px = you.B0x + you.vx * T.strike;
    const pz = you.B0z + you.vz * T.strike;
    const goal = ballAt(T.goal, [0, 0, 0]);
    const bl = local(you, strike[0] - px, strike[2] - pz, [0, 0]);
    const sd = local(you, goal[0] - strike[0], goal[2] - strike[2], [0, 0]);
    const sl = Math.hypot(sd[0], sd[1]);
    const off = strikeOff();
    const ax = bl[0] - ((BALL.r - 1.5) * sd[0]) / sl - off.x;
    const ay = strike[1] - off.y;
    const az = bl[1] - ((BALL.r - 1.5) * sd[1]) / sl - off.z;
    const gaitKey = (t) => {
      stride(you, frac(t / you.Tc + you.phi0), FR);
      return [t, -you.lat, 8 + FR[1], FR[0], FR[2]];
    };
    you.kick = [gaitKey(t0), [T.strike - 0.1, -10, 44, az - 46, -0.9], [T.strike, ax, ay, az, -0.7], [T.strike + 0.1, -6, 46, az + 46, -0.2], gaitKey(t1)];
  }
  const ref = makeRunner({ id: "ref", team: "ref", role: "ref", toe: REF.toe, v: REF.v, face: REF.face }, { glassK: 0.75, darkSoles: true });
  solveToe(ref);
  for (const r of [...players, ref]) group.add(r.g);
  const others = players.filter((r) => r !== second);

  /* ── the skeletons: 29 points (veille dots that keep ≥ 6 px) and their bones in fine lines ── */
  const J = Array.from({ length: NJ }, () => V(0, 0, 0));
  const dotPos = new Float32Array(players.length * NJ * 3);
  const dotBoost = new Float32Array(players.length * NJ);
  players.forEach((r, i) => {
    r.dot = i * NJ;
    if (r === second) dotBoost.fill(1, i * NJ, (i + 1) * NJ);
  });
  const dotMat = pointsMat({ color: BRAND.veille, size: 3.4, min: 6, max: 26, kind: "dot" });
  const dots = pointsOf(dotPos, dotBoost, dotMat, 6);
  const boneMat = (n) => segments(new Float32Array(n * BONES.length * 6), { color: BRAND.veille, width: 2, opacity: 0, additive: true, order: 5 });
  const bonesOthers = boneMat(others.length);
  const bonesSecond = boneMat(1);
  others.forEach((r, i) => Object.assign(r, { boneArr: bonesOthers.geometry.attributes.instanceStart.data.array, boneOff: i * BONES.length * 6 }));
  Object.assign(second, { boneArr: bonesSecond.geometry.attributes.instanceStart.data.array, boneOff: 0 });
  group.add(dots, bonesOthers, bonesSecond);
  const OUTER = V(0, 0, 0);
  function joints(r) {
    const fig = r.fig;
    const Tm = fig.torso.matrix;
    J[0].copy(HEAD.crown).applyMatrix4(Tm);
    J[1].copy(HEAD.nose).applyMatrix4(Tm);
    J[2].copy(HEAD.earL).applyMatrix4(Tm);
    J[3].copy(HEAD.earR).applyMatrix4(Tm);
    J[4].copy(HEAD.chin).applyMatrix4(Tm);
    J[5].copy(HEAD.neck).applyMatrix4(Tm);
    J[6].copy(fig.arms.L.sh);
    J[7].copy(fig.arms.R.sh);
    J[8].copy(fig.arms.L.elbow);
    J[9].copy(fig.arms.R.elbow);
    J[10].copy(fig.arms.L.at);
    J[11].copy(fig.arms.R.at);
    J[12].subVectors(fig.arms.L.at, fig.arms.L.elbow).multiplyScalar(0.32).add(fig.arms.L.at);
    J[13].subVectors(fig.arms.R.at, fig.arms.R.elbow).multiplyScalar(0.32).add(fig.arms.R.at);
    J[14].copy(HEAD.sternum).applyMatrix4(Tm);
    J[15].copy(HEAD.navel).applyMatrix4(Tm);
    J[16].copy(PELVIS);
    J[17].copy(fig.legs.L.hip);
    J[18].copy(fig.legs.R.hip);
    J[19].copy(fig.legs.L.knee);
    J[20].copy(fig.legs.R.knee);
    J[21].copy(fig.legs.L.ankle);
    J[22].copy(fig.legs.R.ankle);
    const qL = fig.legs.L.foot.quaternion;
    const qR = fig.legs.R.foot.quaternion;
    J[23].copy(HEEL_L()).applyQuaternion(qL).add(J[21]);
    J[24].copy(HEEL_L()).applyQuaternion(qR).add(J[22]);
    J[25].copy(TOE_L()).applyQuaternion(qL).add(J[21]);
    J[26].copy(TOE_L()).applyQuaternion(qR).add(J[22]);
    J[27].copy(OUTER.set(4.4, TOE_L().y - 0.8, TOE_L().z * 0.45)).applyQuaternion(qL).add(J[21]);
    J[28].copy(OUTER.set(-4.4, TOE_L().y - 0.8, TOE_L().z * 0.45)).applyQuaternion(qR).add(J[22]);
    const M = r.g.matrix;
    for (let k = 0; k < NJ; k++) {
      J[k].applyMatrix4(M);
      dotPos[(r.dot + k) * 3] = J[k].x;
      dotPos[(r.dot + k) * 3 + 1] = J[k].y;
      dotPos[(r.dot + k) * 3 + 2] = J[k].z;
    }
    const arr = r.boneArr;
    let o = r.boneOff;
    for (let k = 0; k < BONES.length; k++) {
      const a = J[BONES[k][0]];
      const b = J[BONES[k][1]];
      arr[o++] = a.x;
      arr[o++] = a.y;
      arr[o++] = a.z;
      arr[o++] = b.x;
      arr[o++] = b.y;
      arr[o++] = b.z;
    }
  }

  /* ── your team-mate's toe: a signal point of its own, over everything (the fall keeps it when the players go) ── */
  const toePos = new Float32Array(3);
  const toeMat = pointsMat({ color: BRAND.signal, size: 1.8, min: 11, max: 30, kind: "dot", depthTest: false }); // small enough that the 3 cm past the line still shows
  const toeDot = pointsOf(toePos, new Float32Array(1), toeMat, 7);
  group.add(toeDot);
  const TIP = V(0, 0, 0);
  function placeToe() {
    TIP.copy(TOE_L()).add(vB.set(0, 0.3, 0.9)).applyQuaternion(mate.fig.legs.R.foot.quaternion).add(mate.fig.legs.R.ankle).applyMatrix4(mate.g.matrix);
    toePos[0] = TIP.x;
    toePos[1] = TIP.y;
    toePos[2] = TIP.z;
    toeDot.geometry.attributes.position.needsUpdate = true;
  }

  /* ── the offside line: on the grass (never under 2.5 px), a low curtain that reads it at grass level, the sheet that
     falls from the sky; and the old margin, a translucent ink band on its goal side ── */
  const LU = { uColor: { value: VEILLE.clone() }, uX: { value: 0 }, uHalf: { value: LINE.width / 2 }, uK: { value: 0 }, uZ0: { value: -1 }, uZ1: { value: 1 } };
  const lineMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2),
    new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4, uniforms: LU,
      vertexShader: "varying vec3 vW; void main() { vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }",
      fragmentShader: /* glsl */ `
        uniform vec3 uColor; uniform float uX, uHalf, uK, uZ0, uZ1; varying vec3 vW;
        void main() {
          float d = abs(vW.x - (uX - uHalf));
          float fw = max(fwidth(vW.x), 1e-3);
          float draw = max(uHalf, 1.25 * fw);
          float core = 1.0 - smoothstep(draw - 0.6 * fw, draw + 0.6 * fw, d);
          float halo = 0.24 * exp(-max(d - draw, 0.0) / (3.0 * fw + 0.6));
          float e = min(vW.z - uZ0, uZ1 - vW.z);
          // seen from close the line is a wide band: it keeps its light under the bloom instead of flooding the frame
          float wide = clamp(16.0 * fw / (2.0 * uHalf), 0.28, 1.0);
          float a = uK * wide * (core + halo) * smoothstep(0.0, 40.0 + 8.0 * fwidth(vW.z), e);
          if (a < 0.002) discard;
          gl_FragColor = vec4(uColor * a, 1.0);
        }`,
    }),
  );
  lineMesh.renderOrder = 4;
  lineMesh.frustumCulled = false;
  const CU = { uColor: { value: VEILLE.clone() }, uBottom: { value: 0 }, uTrail: { value: 30 }, uEdgeK: { value: 0 }, uTrailK: { value: 0 }, uZ0: { value: -1 }, uZ1: { value: 1 } };
  const curtain = new THREE.Mesh(
    new THREE.PlaneGeometry(1, 1200).translate(0, 600, 0).rotateY(Math.PI / 2),
    new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, uniforms: CU,
      vertexShader: "varying vec3 vW; void main() { vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }",
      fragmentShader: /* glsl */ `
        uniform vec3 uColor; uniform float uBottom, uTrail, uEdgeK, uTrailK, uZ0, uZ1; varying vec3 vW;
        void main() {
          float h = vW.y - uBottom;
          if (h < 0.0) discard;
          float fw = max(fwidth(vW.y), 1e-3);
          float lip = 1.0 - smoothstep(0.0, max(2.5, 2.2 * fw), h);
          float trail = exp(-h / max(uTrail, 1.0));
          float e = min(vW.z - uZ0, uZ1 - vW.z);
          // a curtain is for reading the line from afar, face on: near the lens, or seen edge-on, it would be a veil
          vec3 eye = cameraPosition - vW;
          float dist = length(eye);
          float seen = smoothstep(0.08, 0.4, abs(eye.x) / dist) * smoothstep(180.0, 520.0, dist);
          float a = (uEdgeK * lip + uTrailK * trail) * smoothstep(0.0, 40.0 + 8.0 * fwidth(vW.z), e) * mix(seen, 1.0, uEdgeK / 2.1);
          if (a < 0.002) discard;
          gl_FragColor = vec4(uColor * a, 1.0);
        }`,
    }),
  );
  curtain.renderOrder = 4;
  curtain.frustumCulled = false;
  const BU = { uColor: { value: INK.clone().multiplyScalar(0.42) }, uA: { value: 0 } };
  const bandMat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: BU,
    vertexShader: "varying vec3 vW; void main() { vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }",
    // it fades near the lens: along the line, a band that runs under the camera would be a grey wedge across the frame
    fragmentShader: "uniform vec3 uColor; uniform float uA; varying vec3 vW; void main() { float a = uA * smoothstep(35.0, 95.0, length(cameraPosition - vW)); if (a < 0.003) discard; gl_FragColor = vec4(uColor, a); }",
  });
  const bandMesh = new THREE.Mesh(new THREE.BoxGeometry(LINE.band, 7, 1).translate(LINE.band / 2, 3.5, 0), bandMat);
  bandMesh.renderOrder = 8;
  bandMesh.frustumCulled = false;
  group.add(lineMesh, curtain, bandMesh);
  const SECOND_Z = second.toe[1];

  const A = {
    passer: anchor(passer.g, 0, 120, 0), mate: anchor(mate.g, 0, 120, 0), mateToe: mate.boots.R.A.toe,
    you: anchor(you.g, 0, 120, 0), second: anchor(second.g, 0, 120, 0), secondToe: second.boots.R.A.toe,
    keeper: anchor(keeper.g, 0, 120, 0), ref: anchor(ref.g, 0, 120, 0), refEar: anchor(ref.fig.torso, HEAD.earR.x, HEAD.earR.y, HEAD.earR.z),
    goal: anchor(group, GX, GOAL.height, 0), net: anchor(group, GX + 140, GOAL.height / 2, 0),
    line: anchor(group, LINE.x - LINE.width / 2, 0, SECOND_Z), roof: anchor(group, CAMS[2][0], RIM_LOW + 75, CAMS[2][2]), cams: cams.map((c) => c.A.lens),
  };

  const camP = { lit: 0, cone: 0, flash: 0, reach: 0 };
  let posedAt = NaN;
  let mateAt = NaN;
  let refAt = NaN;
  let refEarAt = NaN;
  return {
    group, A, players, cams, ref: ref.fig,
    update({ clock = 0, shell = 1, cams: cv = 0, bodies = 1, skel = 0, toe = 0, second: sv = 0, line = 0, sweep = 0, band = 0, refEar = 0 } = {}, time = 0) {
      // the bowl and the life of the place
      for (let i = 0; i < shellU.length; i++) shellU[i][0].value = shellU[i][1] * shell;
      for (let i = 0; i < shellLines.length; i++) shellLines[i].opacity = shellLines[i].userData.base * shell;
      crowdTime.value = time;
      grass.U.uTime.value = time;
      for (let i = 0; i < flags.length; i++) flags[i].rotation.y = Math.PI + 0.32 * Math.sin(time * 1.05 + i * 1.7) + 0.12 * Math.sin(time * 2.3 + i);

      // the cameras: lenses, cones
      camP.lit = cv;
      for (let i = 0; i < cams.length; i++) {
        camP.reach = reach[i];
        cams[i].set(camP);
      }
      const cone = smooth((cv - 0.3) / 0.6);
      cones.visible = cone > 0.005;
      cones.material.opacity = 0.75 * cone;

      // the players: posed only when the clock moved and someone is to be seen
      const seen = bodies > 0.01 || skel > 0.01;
      if (seen && posedAt !== clock) {
        for (let i = 0; i < players.length; i++) {
          pose(players[i], clock);
          joints(players[i]);
        }
        posedAt = clock;
        mateAt = clock;
        dots.geometry.attributes.position.needsUpdate = true;
        bonesOthers.geometry.attributes.instanceStart.data.needsUpdate = true;
        bonesSecond.geometry.attributes.instanceStart.data.needsUpdate = true;
      } else if (!seen && mateAt !== clock) {
        pose(mate, clock);
        mateAt = clock;
        posedAt = NaN;
      }
      placeToe();
      for (let i = 0; i < players.length; i++) {
        const r = players[i];
        r.g.visible = bodies > 0.01;
        r.fig.body.uniforms.uAmount.value = bodies * (r === second ? 1 + 0.9 * sv : 1);
        bootP.fade = bodies;
        bootP.hot = r === mate ? 1 : 0;
        bootP.glow = 0;
        r.boots.L.set(bootP);
        bootP.glow = r === mate ? toe * (1 - 0.9 * band) : 0; // the leading (right) boot's tip, under the old margin
        r.boots.R.set(bootP);
      }
      dots.visible = skel > 0.01;
      bonesOthers.visible = bonesSecond.visible = skel > 0.01;
      dotMat.uniforms.uK.value = 1.5 * skel;
      dotMat.uniforms.uBoost.value = 0.9 * sv;
      bonesOthers.material.opacity = 0.62 * skel;
      bonesSecond.material.opacity = 0.62 * skel;
      bonesSecond.material.color.copy(VEILLE).multiplyScalar(1 + 0.9 * sv);
      toeDot.visible = toe > 0.01;
      toeMat.uniforms.uK.value = 2.2 * toe * (1 - 0.85 * band);

      // the referee
      ref.g.visible = bodies > 0.01;
      ref.fig.body.uniforms.uAmount.value = bodies;
      bootP.fade = bodies;
      bootP.glow = 0;
      bootP.hot = 0;
      ref.boots.L.set(bootP);
      ref.boots.R.set(bootP);
      if (bodies > 0.01 && (refAt !== clock || refEarAt !== refEar)) {
        pose(ref, clock, refEar);
        refAt = clock;
        refEarAt = refEar;
      }

      // the line, its curtain, the sheet coming down; the old margin
      const lx = lineX(clock);
      const zA = mix(SECOND_Z - 70, -W2, sweep);
      const zB = mix(SECOND_Z + 70, W2, sweep);
      const fall = clamp01(line / 0.7);
      const land = clamp01((line - 0.7) / 0.3);
      const fadeIn = smooth(line / 0.08);
      A.line.position.x = lx - LINE.width / 2;
      lineMesh.visible = line > 0.7;
      lineMesh.position.set(lx - LINE.width / 2, 1, (zA + zB) / 2);
      lineMesh.scale.set(180, 1, zB - zA + 100);
      LU.uX.value = lx;
      LU.uZ0.value = zA;
      LU.uZ1.value = zB;
      LU.uK.value = (1.3 + 0.7 * Math.sin(Math.PI * land)) * smooth(land / 0.2);
      curtain.visible = line > 0.005;
      curtain.position.set(lx - LINE.width / 2, 0, (zA + zB) / 2);
      curtain.scale.set(1, 1, zB - zA + 100);
      CU.uZ0.value = zA;
      CU.uZ1.value = zB;
      CU.uBottom.value = 650 * (1 - smooth(fall)); // from just above a frame around the defender down to the grass
      CU.uTrail.value = mix(180, 26, smooth(land));
      CU.uEdgeK.value = 2.1 * (1 - smooth(land)) * fadeIn;
      CU.uTrailK.value = mix(0.16, 0.38, land) * fadeIn;
      bandMesh.visible = band > 0.01;
      bandMesh.position.set(lx, 0.2, (zA + zB) / 2);
      bandMesh.scale.set(1, 1, Math.max(1, zB - zA));
      BU.uA.value = 0.62 * band;

      // the net: pushed by the ball
      net.U.uBulge.value = netBulge(clock);
    },
  };
}
