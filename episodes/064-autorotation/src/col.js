// DOSSIER 064 — THE COL, like an X-ray: a grassy saddle of the Alps at ≈ 2 000 m at the end of a September day (the
// Col de Véry, reconstituted — no road, no beacon, no village: nothing that says another place). The ground's frame
// (plan.js): the origin is the landing spot; world.js never moves `group` — this file puts the ground at y = −alt·100
// and slides it +x by travel·100 (travel 0: the mast stands over COL.spot). docs/064-decors.md « src/col.js ».
//
//   buildCol() → { group, A, update(P, time, px) }
//   A       anchors (they move with the ground): spot (the landing spot, on the grass), wall (the rock wall, mid-height)
//   update  P = { shell, alt, travel, threat, skid, nr, rotor, mood } — plain numbers, sixteen times a frame: nothing
//           allocated. shell: every line and the sky (0–1) · alt, travel: where the ground is · threat: the ground's
//           lines round the point of touchdown turn signal · skid: the slide (the furrows, the stones thrown) · nr: the
//           rotor's wash on the grass (with alt) · rotor, mood: read, unused (the light is the stage's).
//
// THE GROUND IS A MASK (027): nothing is a lit floor. The saddle, the slopes, the cliff and the mountain are drawn black
// and write their depth; the light comes from their lines — contours by absolute altitude (every 5 m, stronger every
// 25 and 125 m; brighter on the faces the low sun reaches, dim on the wall in shadow), cracks down the rock, a fine grid
// on the saddle floor round the helicopter (it slides with `travel`) — and from the grass. The far mountains gain a
// little haze with distance (aerial perspective, ink only): ranges stand one behind the other.
//
// THE FIRST FRAME RULES THE MOUNTAIN. The low sun (COL.sun: azimuth −56.5°, 7° up) sits right behind the helicopter as
// the hook sees it, on the same side (−z) as the rock wall. A mountain there would hide it: so the massif's crest has
// a NOTCH exactly at the sun's azimuth, as seen from EYE (where the hook's candidates stand). Left of it the summit
// climbs to ≈ 38° of elevation, right of it a second peak to ≈ 19°: from below, a dark V rising either side of the
// helicopter, the helicopter in the V, on the halo. The massif is written in polar coordinates round EYE (the skyline
// table SKY: azimuth → elevation, crest distance): from the col its skyline is set to the degree; from above it is a
// cirque standing over the col. The cliff (COL.wall) drops to a gully at the foot of the notch.
//
// THE GRASS: ≈ 60 k blades in tufts, each a quadratic curve drawn as a ribbon 1.8–2.6 px wide (screen-space, like a
// fat line). They lean a little in the breeze; under the rotor (alt < 25 m, full under 8, with nr) they lie down
// OUTWARD in a ring round the point under the mast, ripples running out through them — what moves on the first frame.
// Backlit by the low sun, their tips catch a little more light. Under and behind the skids (skid > 0) they lie flat.
// THE SLIDE (skid): two furrows trailing the skids (COL.slide), their edges a fine ink line; stones and clods thrown
// forward and out from the skids' toes, that land and stay (pure function of `skid`: the acts may hold it or rewind it).
// THE SKY: a dome at infinity (037's domeMat idiom): black above, a band of air at the horizon warmer toward the sun,
// the low sun's halo (a core and a wide soft corona, ink — never a lamp: the helicopter stays the brightest thing in
// the frame), three far ranges (the farthest the palest), their crests a fine line, backlit near the sun.
import * as THREE from "three";
import { Line2 } from "three/addons/lines/Line2.js";
import { LineGeometry } from "three/addons/lines/LineGeometry.js";
import { BRAND } from "@kit/brand.js";
import { rng } from "@kit/rng.js";
import { dressCol } from "./habillage.js"; // the decorator: névés, larches, the rotor wash
import { lineMat, anchor } from "@kit/build3d.js";
import { COL, SKIDS, ROTOR } from "./plan.js";

const DEG = Math.PI / 180;
const TAU = Math.PI * 2;
const INK = new THREE.Color(BRAND.ink);
const SIGNAL = new THREE.Color(BRAND.signal);
const clamp01 = (x) => Math.min(1, Math.max(0, x));
const smooth = (a, b, x) => {
  const u = clamp01((x - a) / (b - a));
  return u * u * (3 - 2 * u);
};
const g = (x) => (+x).toFixed(6); // a number written into GLSL

const SUN = new THREE.Vector3(...COL.sun).normalize();
const SUN_AZ = Math.atan2(SUN.z, SUN.x) / DEG; //  −56.5°: the notch's azimuth
const FLAT = COL.flat; //                           1 800: the saddle floor's half-width
const [RIDGE_Z, RIDGE_H] = COL.ridge; //            the low ridge on the +z side
const [WALL_Z, WALL_H] = COL.wall; //               the cliff's foot (−z) and its height
const WALL_TOP = WALL_Z - 350; //                   the cliff's lip (it leans back 3.5 m)
const EYE = [-1200, 1500]; //                       where the hook's cameras stand (x, z): the massif is set from here
const SLIDE = COL.slide; //                         the slide on the grass (cm)
const SKID_Z = SKIDS.z; //                          the skids' half-track
const SKID_FROM = SKIDS.from; //                    the skids' toes (x, helicopter frame)
const SKID_TO = SKIDS.to; //                        the skids' heels
const WASH_R = ROTOR.r; //                          the rotor's radius: the wash's ring

/* ───────────────────────────────────────────────────────────── the relief */

function makeNoise(seed) {
  const rand = rng(seed);
  const perm = new Uint16Array(512);
  const val = new Float32Array(256);
  for (let i = 0; i < 256; i++) {
    perm[i] = i;
    val[i] = rand() * 2 - 1;
  }
  for (let i = 255; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [perm[i], perm[j]] = [perm[j], perm[i]];
  }
  for (let i = 0; i < 256; i++) perm[i + 256] = perm[i];
  const at = (ix, iz) => val[perm[(perm[ix & 255] + (iz & 255)) & 511]];
  const n = (x, z) => {
    const ix = Math.floor(x);
    const iz = Math.floor(z);
    const fx = x - ix;
    const fz = z - iz;
    const sx = fx * fx * (3 - 2 * fx);
    const sz = fz * fz * (3 - 2 * fz);
    const a = at(ix, iz);
    const b = at(ix + 1, iz);
    const c = at(ix, iz + 1);
    const d = at(ix + 1, iz + 1);
    return a + (b - a) * sx + (c - a) * sz + (a - b - c + d) * sx * sz;
  };
  return (x, z) => 0.6 * n(x, z) + 0.3 * n(2.03 * x + 17.1, 2.03 * z - 5.3) + 0.1 * n(4.1 * x - 3.7, 4.1 * z + 9.2);
}
const fbm = makeNoise(64);

/** The massif's skyline seen from EYE: [azimuth°, elevation° of the crest, crest distance cm]. The notch at SUN_AZ. */
const SKY = [
  [-178, 2, 30000],
  [-150, 10, 34000],
  [-125, 24, 38000],
  [-100, 38, 42000], //   the summit
  [-88, 36, 36000],
  [-78, 29, 28000],
  [-70, 18, 22000],
  [-63.5, 8, 17500],
  [SUN_AZ - 3, 3.0, 15000],
  [SUN_AZ, 2.4, 15000], // the notch: the sun sets in it
  [SUN_AZ + 3, 4.2, 15000],
  [-48, 11, 16000],
  [-42, 17, 18000],
  [-36, 19.5, 20000], //  the second peak
  [-29, 14, 22000],
  [-20, 8, 26000],
  [-10, 3, 30000],
  [0, 0, 34000],
];
function skyline(phi) {
  let i = 0;
  while (i < SKY.length - 2 && phi > SKY[i + 1][0]) i++;
  const [a0, e0, r0] = SKY[i];
  const [a1, e1, r1] = SKY[i + 1];
  const t = clamp01((phi - a0) / (a1 - a0));
  const s = t * t * (3 - 2 * t);
  const near = Math.exp(-(((phi - SUN_AZ) / 5) ** 2)); // the notch keeps a clean edge
  const rag = 0.9 * (1 - 0.75 * near) * fbm(phi * 0.55, 3.7) + 0.35 * fbm(phi * 2.1, 11.3) * (1 - near);
  return [Math.max(0, e0 + (e1 - e0) * s + rag), r0 + (r1 - r0) * t];
}

/** Ground height (cm, ground frame) at (x, z). */
function height(x, z) {
  const az = Math.abs(z);
  // the saddle floor: near-flat, a soft swell away from the skids' lane
  let h = 28 * fbm(x / 1700, z / 1700) * smooth(600, 1500, az);
  if (z >= 0) {
    // the left (+z) side: grass up to the low ridge (COL.ridge), then on up to a rounded crest ≈ 70 m above the col
    h += RIDGE_H * smooth(FLAT, RIDGE_Z, z);
    h += 6400 * smooth(RIDGE_Z, 30000, z) - 9000 * smooth(36000, 70000, z);
    h += 700 * fbm(x / 9000, z / 9000) * smooth(RIDGE_Z, 9000, z);
  } else {
    // the right (−z) side: scree, the rock wall in shadow, and the massif above it
    h += 150 * smooth(-FLAT, WALL_Z, z);
    const dx = x - EYE[0];
    const dz = z - EYE[1];
    const r = Math.hypot(dx, dz);
    const phi = Math.atan2(dz, dx) / DEG; // (−180, 0)
    const ends = smooth(-178, -150, phi) * (1 - smooth(-24, -6, phi));
    const cliff = WALL_H * (1 - 0.82 * Math.exp(-(((phi - SUN_AZ) / 6.5) ** 2))) * ends;
    h += cliff * smooth(WALL_Z, WALL_TOP, z);
    const [eps, rc] = skyline(phi);
    const sinp = Math.max(0.12, -Math.sin(phi * DEG));
    const rw = Math.min((EYE[1] - WALL_TOP) / sinp, rc * 0.6);
    const u = (r - rw) / (rc - rw);
    if (u > 0) {
      const hm = Math.max(0, rc * Math.tan(eps * DEG) - 150 - cliff);
      const m = u < 1 ? Math.pow(u, 1.35) : Math.max(0.12, 1 - 0.88 * smooth(1, 1.9, u));
      h += hm * m + 0.07 * hm * fbm(x / 2600, z / 2600) * Math.min(u, 1);
    }
  }
  // the valleys falling away at both ends of the col
  h -= 46000 * Math.pow(smooth(13000, 140000, Math.abs(x)), 1.1);
  // far mountains beyond ≈ 900 m — never in the sun's cone: the valley opens toward the sunset
  const R0 = Math.hypot(x, z);
  if (R0 > 80000) {
    const phi0 = Math.atan2(z, x) / DEG;
    const cone = Math.exp(-(((phi0 - SUN_AZ) / 22) ** 2));
    const rid = 1 - Math.abs(fbm(x / 52000 + 3.3, z / 52000 - 1.7));
    h += 80000 * rid * rid * smooth(90000, 180000, R0) * (1 - 0.94 * cone);
  }
  return h;
}

/** n + 1 positions from −half to +half, fine near 0 and coarse far out (a sinh map). */
function sinhSpan(half, core, n) {
  const U = Math.asinh(half / core);
  return Array.from({ length: n + 1 }, (_, i) => core * Math.sinh(-U + (2 * U * i) / n));
}

/* ───────────────────────────────────────────────────────────── GLSL shared */

const GLSL_LINES = /* glsl */ `
  // one family of lines, 1.8 px wide, gone before they crowd (027)
  float lines(float x, float cell) {
    float q = x / cell;
    float f = fwidth(q);
    float w = max(f * 1.8, 1e-5);
    float d = abs(fract(q - 0.5) - 0.5);
    return (1.0 - smoothstep(0.0, w, d)) * (1.0 - smoothstep(0.12, 0.4, f));
  }
  // a band halfW cm each side of d = 0, never under 1.8 px — thinner, it keeps its light and loses its strength
  float band(float d, float halfW) {
    float w = max(fwidth(d), 1e-4);
    float h = max(halfW, 0.9 * w);
    return (halfW / h) * (1.0 - smoothstep(h - 0.6 * w, h + 0.6 * w, abs(d)));
  }`;
// the haze of the far air in a direction: the dome's lowest range and the terrain far away share it (no seam)
const GLSL_HAZE = /* glsl */ `
  float hazeAt(vec3 d, vec3 sun) {
    float e = asin(clamp(d.y, -1.0, 1.0)) / ${g(DEG)};
    float s = acos(clamp(dot(d, sun), -1.0, 1.0)) / ${g(DEG)};
    return 0.016 * (1.0 + 3.2 * exp(-s / 15.0)) * smoothstep(-32.0, -1.0, e) + 0.004;
  }`;

/* ───────────────────────────────────────────────────────────── the pieces */

function terrainMaterial(U) {
  return new THREE.ShaderMaterial({
    side: THREE.DoubleSide, // a mask from either side
    uniforms: U,
    vertexShader: /* glsl */ `
      varying vec3 vL; varying vec3 vW; varying vec3 vN;
      void main() {
        vL = position;
        vec4 w = modelMatrix * vec4(position, 1.0);
        vW = w.xyz; vN = normalize(mat3(modelMatrix) * normal);
        gl_Position = projectionMatrix * viewMatrix * w;
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uInk, uSig, uSun; uniform float uAmount, uThreat, uSkid; uniform vec2 uMast;
      varying vec3 vL; varying vec3 vW; varying vec3 vN;
      ${GLSL_LINES}
      ${GLSL_HAZE}
      void main() {
        vec3 N = normalize(vN);
        vec3 toEye = cameraPosition - vW;
        float eye = length(toEye);
        vec3 dir = -toEye / max(eye, 1.0);
        float level = smoothstep(0.975, 0.995, abs(N.y));
        float steep = 1.0 - smoothstep(0.32, 0.55, abs(N.y));
        float sunlit = clamp(dot(N, uSun) * 1.6 + 0.12, 0.0, 1.0);
        float shade = 0.3 + 0.7 * sunlit; // the wall turned from the sun keeps faint lines: in shadow
        float y = vL.y + 37.0; // a floor never sits on a contour
        float contour = (0.5 * lines(y, 500.0) + 0.8 * lines(y, 2500.0) + lines(y, 12500.0)) * (1.0 - level);
        float fade = 0.15 + 0.85 * exp(-eye / 80000.0);
        // cracks down the rock: faint, along the fall line
        float crack = steep * lines(vL.x + 60.0 * sin(vL.y / 140.0) + 23.0 * sin(vL.z / 57.0), 330.0);
        vec2 q = vL.xz;
        vec2 m = q - uMast;
        // the saddle's grid round the helicopter (X-ray floor): 2 m, stronger every 10 m, gone before it reads as a plain
        float near = exp(-dot(m, m) / (4200.0 * 4200.0));
        float grid = (0.4 * max(lines(q.x, 200.0), lines(q.y, 200.0)) + max(lines(q.x, 1000.0), lines(q.y, 1000.0))) * level * near;
        // the furrows trailing the skids: their torn edges catch the light
        float x0 = uMast.x + ${g(SKID_FROM)};
        float x1 = uMast.x + ${g(SKID_TO)} + ${g(SLIDE)} * uSkid;
        float along = step(0.001, uSkid) * smoothstep(x0 - 10.0, x0 + 10.0, q.x) * (1.0 - smoothstep(x1 - 80.0, x1, q.x));
        float dz = abs(abs(q.y) - ${g(SKID_Z)});
        float furrow = along * (band(dz - 17.0, 2.5) + 0.05 * (1.0 - smoothstep(14.0, 17.0, dz)));
        // the ground coming at you: round the point of touchdown (just ahead of the mast) every line turns signal
        float th = uThreat * (1.0 - smoothstep(800.0, 2300.0, length(m + vec2(150.0, 0.0))));
        // a breath of fill on the slopes the low sun reaches: the relief reads from above, the wall stays black
        float fill = 0.016 * sunlit * (1.0 - level) * (1.0 - steep);
        float ink = (contour * 0.3 * shade + crack * 0.06 + fill) * fade;
        float lit = ink + grid * 0.14 + furrow * 0.32;
        vec3 col = uInk * lit * (1.0 - th) + uSig * (lit * 2.2 + 0.012 * level * near) * th;
        col += uInk * hazeAt(dir, uSun) * (1.0 - exp(-eye / 140000.0));
        gl_FragColor = vec4(col * uAmount, 1.0);
      }`,
  });
}

function makeTerrain(U) {
  const xs = sinhSpan(260000, 5200, 280);
  const zs = sinhSpan(260000, 5200, 250);
  const nx = xs.length;
  const nz = zs.length;
  const pos = new Float32Array(nx * nz * 3);
  for (let j = 0; j < nz; j++)
    for (let i = 0; i < nx; i++) pos.set([xs[i], height(xs[i], zs[j]), zs[j]], (j * nx + i) * 3);
  const index = [];
  for (let j = 0; j < nz - 1; j++)
    for (let i = 0; i < nx - 1; i++) {
      const a = j * nx + i;
      index.push(a, a + nx, a + 1, a + 1, a + nx, a + nx + 1);
    }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  geo.setIndex(index);
  geo.computeVertexNormals();
  const mesh = new THREE.Mesh(geo, terrainMaterial(U));
  mesh.frustumCulled = false;
  return mesh;
}

/** The massif's crest from the summit to the notch and on: a fine ink line, brighter where the sun is behind it. */
function makeCrest() {
  const pts = [];
  const cols = [];
  for (let phi = -176; phi <= -4; phi += 0.3) {
    const [, rc] = skyline(phi);
    const x = EYE[0] + rc * Math.cos(phi * DEG);
    const z = EYE[1] + rc * Math.sin(phi * DEG);
    pts.push(x, height(x, z) + 70, z);
    const k = 0.1 + 0.36 * Math.exp(-Math.abs(phi - SUN_AZ) / 16);
    cols.push(INK.r * k, INK.g * k, INK.b * k);
  }
  const geo = new LineGeometry();
  geo.setPositions(pts);
  geo.setColors(cols);
  const mat = lineMat(0xffffff, 2.2, { vertexColors: true, opacity: 1 });
  const line = new Line2(geo, mat);
  line.computeLineDistances();
  line.frustumCulled = false;
  line.renderOrder = 4;
  return line;
}

/** The grass: tufts of blades, each a curve drawn as a ribbon in screen space (≥ 1.8 px). */
function makeGrass(U) {
  const rand = rng(6407);
  const base = [];
  const prop = [];
  const STEP = 55;
  for (let x = -9000; x <= 9000; x += STEP)
    for (let z = WALL_Z + 120; z <= 6000; z += STEP) {
      const r = Math.hypot(x, z);
      const keep = r < 3200 ? 1 : r < 5000 ? 0.45 : 0.14;
      if (rand() > keep) {
        rand(); // keep the draws aligned
        continue;
      }
      const bx = x + (rand() - 0.5) * STEP;
      const bz = z + (rand() - 0.5) * STEP;
      const n = 4 + Math.floor(rand() * 4);
      const lean = rand() * TAU;
      const tall = 0.8 + 0.5 * rand();
      for (let k = 0; k < n; k++) {
        const px = bx + (rand() - 0.5) * STEP;
        const pz = bz + (rand() - 0.5) * STEP;
        base.push(px, height(px, pz) - 1, pz);
        prop.push((11 + rand() * 15) * tall, lean + (rand() - 0.5) * 1.8, 0.1 + rand() * 0.32, rand());
      }
    }
  const SEG = 3;
  const geo = new THREE.InstancedBufferGeometry();
  const p = [];
  for (let i = 0; i <= SEG; i++) p.push(i / SEG, -1, 0, i / SEG, 1, 0);
  const idx = [];
  for (let i = 0; i < SEG; i++) {
    const a = i * 2;
    idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
  }
  geo.setAttribute("position", new THREE.Float32BufferAttribute(p, 3));
  geo.setIndex(idx);
  geo.setAttribute("iBase", new THREE.InstancedBufferAttribute(new Float32Array(base), 3));
  geo.setAttribute("iProp", new THREE.InstancedBufferAttribute(new Float32Array(prop), 4));
  geo.instanceCount = base.length / 3;
  const mat = new THREE.ShaderMaterial({
    side: THREE.DoubleSide,
    uniforms: U,
    vertexShader: /* glsl */ `
      uniform float uTime, uWash, uSkid, uAmount;
      uniform vec2 uMast, uRes;
      uniform vec3 uSun;
      attribute vec3 iBase; attribute vec4 iProp;
      varying float vK;
      vec3 bez(float s, vec3 b, vec3 m, vec3 t) { float u = 1.0 - s; return u * u * b + 2.0 * u * s * m + s * s * t; }
      void main() {
        float s = position.x;
        float side = position.y;
        float seed = iProp.w;
        vec2 L = vec2(cos(iProp.y), sin(iProp.y)) * (iProp.z + 0.07 * sin(uTime * 1.3 + seed * 6.283 + iBase.x * 0.003));
        // the rotor's wash: outward, a ring round the point under the mast, ripples running out
        vec2 rv = iBase.xz - uMast;
        float r = length(rv);
        vec2 outw = rv / max(r, 1.0);
        float R = ${g(WASH_R)};
        float prof = smoothstep(0.06 * R, 0.55 * R, r) * exp(-max(r - 0.9 * R, 0.0) / (3.2 * R)); // the outwash reaches ≈ 3 diameters
        float ripple = 0.7 + 0.3 * sin(r / 85.0 - uTime * 9.0 + seed * 1.7);
        float flutter = 0.12 * sin(uTime * 15.0 + seed * 41.0);
        float wl = 1.5 * uWash * prof * (ripple + flutter);
        L += outw * wl;
        // under and behind the skids: flat, pushed forward
        float x0 = uMast.x + ${g(SKID_FROM)};
        float x1 = uMast.x + ${g(SKID_TO)} + ${g(SLIDE)} * uSkid;
        float inF = step(0.001, uSkid) * step(x0, iBase.x) * step(iBase.x, x1) * (1.0 - smoothstep(16.0, 34.0, abs(abs(iBase.z) - ${g(SKID_Z)})));
        L = mix(L, vec2(-1.6, 0.0), inF);
        float th = min(length(L), 1.48);
        vec2 dd = L / max(length(L), 1e-4);
        vec3 D = vec3(dd.x, 0.0, dd.y);
        float ln = iProp.x * (1.0 - 0.22 * th);
        vec3 b = iBase;
        vec3 m = b + ln * 0.5 * (vec3(0.0, cos(th * 0.4), 0.0) + D * sin(th * 0.4));
        vec3 t = b + ln * (vec3(0.0, cos(th), 0.0) + D * sin(th));
        float s1 = s < 0.95 ? s + 0.05 : s - 0.05;
        vec4 w0 = modelMatrix * vec4(bez(s, b, m, t), 1.0);
        vec4 c0 = projectionMatrix * viewMatrix * w0;
        vec4 c1 = projectionMatrix * viewMatrix * modelMatrix * vec4(bez(s1, b, m, t), 1.0);
        vec2 tg = (c1.xy / max(c1.w, 1e-3) - c0.xy / max(c0.w, 1e-3)) * uRes;
        tg *= s < 0.95 ? 1.0 : -1.0;
        float tl = length(tg);
        tg = tl > 1e-5 ? tg / tl : vec2(0.0, 1.0);
        float wpx = mix(2.6, 1.8, s);
        c0.xy += vec2(-tg.y, tg.x) * side * wpx / uRes * c0.w;
        gl_Position = c0;
        vec3 V = normalize(w0.xyz - cameraPosition);
        float back = pow(clamp(dot(V, uSun), 0.0, 1.0), 6.0);
        float eye = distance(w0.xyz, cameraPosition);
        // laid down by the wash, the blades show their length and their sheen: the ring reads, its ripples run out
        // (a light of its own, whatever the view: the backlit field must not outshine the ring)
        float near = 0.3 + 0.7 * exp(-eye / 5000.0);
        float sheen = 0.095 * smoothstep(0.25, 1.1, wl) * (0.55 + 0.45 * s) * (0.65 + 0.35 * sin(r / 85.0 - uTime * 9.0 + 1.2));
        vK = ((0.045 + 0.13 * s) * (1.0 + 0.6 * back) * near + sheen) * uAmount;
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uInk; varying float vK;
      void main() { gl_FragColor = vec4(uInk * vK, 1.0); }`,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.frustumCulled = false;
  mesh.renderOrder = 1;
  return mesh;
}

/** Stones on the saddle, boulders fallen at the cliff's foot: small solids, dark, lit by the key. */
function makeStones() {
  const rand = rng(911);
  const geo = new THREE.DodecahedronGeometry(1, 0);
  const mat = new THREE.MeshStandardMaterial({ color: 0x3c3d3f, roughness: 0.95, metalness: 0, flatShading: true });
  const N = 170;
  const mesh = new THREE.InstancedMesh(geo, mat, N);
  const M = new THREE.Matrix4();
  const Q = new THREE.Quaternion();
  const E = new THREE.Euler();
  const S = new THREE.Vector3();
  const P = new THREE.Vector3();
  let i = 0;
  while (i < N) {
    const foot = i < 60; // boulders at the cliff's foot
    const x = (rand() - 0.5) * (foot ? 9000 : 14000);
    const z = foot ? WALL_Z + 80 + rand() * 500 : -3000 + rand() * 7500;
    if (!foot && Math.abs(z) < 320 && x > -2200 && x < 600) continue; // the slide's lane stays clear
    const size = foot ? 25 + rand() * 70 : 6 + rand() * 16;
    E.set(rand() * TAU, rand() * TAU, rand() * TAU);
    Q.setFromEuler(E);
    S.set(size, size * (0.5 + 0.3 * rand()), size * (0.7 + 0.3 * rand()));
    P.set(x, height(x, z) + size * 0.25, z);
    mesh.setMatrixAt(i++, M.compose(P, Q, S));
  }
  mesh.frustumCulled = false;
  return mesh;
}

/** The stones and clods the skids throw: a pure function of `skid` (spawned along the slide, they land and stay). */
function makeThrown() {
  const rand = rng(1717);
  const N = 70;
  const geo = new THREE.DodecahedronGeometry(1, 0);
  const mat = new THREE.MeshStandardMaterial({ color: 0x8a8b8d, roughness: 0.85, metalness: 0, flatShading: true });
  const mesh = new THREE.InstancedMesh(geo, mat, N);
  mesh.frustumCulled = false;
  const K = 1.9; // seconds of flight per unit of skid
  const bits = Array.from({ length: N }, () => {
    const side = rand() < 0.5 ? -1 : 1;
    const vy = 150 + rand() * 210;
    return {
      u: rand() * 0.6,
      side,
      v: [-(120 + rand() * 380), vy, side * (40 + rand() * 230)],
      T: (2 * vy) / 981,
      size: 3 + rand() * 7,
      spin: [rand() * 9, rand() * 9, rand() * 9],
    };
  });
  const M = new THREE.Matrix4();
  const Q = new THREE.Quaternion();
  const E = new THREE.Euler();
  const S = new THREE.Vector3();
  const P = new THREE.Vector3();
  const ZERO = new THREE.Vector3(0, 0, 0);
  return {
    mesh,
    update(skid, mastX) {
      mesh.visible = skid > 0.001;
      if (!mesh.visible) return;
      for (let i = 0; i < N; i++) {
        const b = bits[i];
        const tau = (skid - b.u) * K;
        if (tau <= 0) {
          mesh.setMatrixAt(i, M.compose(P.set(0, -1e4, 0), Q.identity(), ZERO));
          continue;
        }
        const t = Math.min(tau, b.T);
        const x0 = mastX + SKID_FROM + SLIDE * (skid - b.u);
        P.set(x0 + b.v[0] * t, b.size * 0.4 + b.v[1] * t - 490.5 * t * t, b.side * (SKID_Z + 15) + b.v[2] * t);
        E.set(b.spin[0] * t, b.spin[1] * t, b.spin[2] * t);
        Q.setFromEuler(E);
        S.set(b.size, b.size * 0.7, b.size * 0.85);
        mesh.setMatrixAt(i, M.compose(P, Q, S));
      }
      mesh.instanceMatrix.needsUpdate = true;
    },
  };
}

/** The sky at infinity: black above, the band of air, the low sun's halo, three far ranges (the farthest the palest). */
function makeSky(U) {
  const mat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.BackSide,
    uniforms: U,
    vertexShader: /* glsl */ `
      varying vec3 vDir;
      void main() {
        vDir = position; // the dome follows the eye: always behind everything, the horizon level
        vec4 p = projectionMatrix * vec4(mat3(viewMatrix) * position * 1000.0, 1.0);
        gl_Position = vec4(p.xy, p.w * 0.99995, p.w);
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uInk, uSun; uniform float uAmount;
      varying vec3 vDir;
      ${GLSL_HAZE}
      float hash(float n) { return fract(sin(n * 12.9898 + 4.1) * 43758.5453); }
      // value noise round the horizon, periodic over p cells (no seam behind)
      float vnoise(float x, float p, float seed) {
        float i = floor(x); float f = fract(x); f = f * f * (3.0 - 2.0 * f);
        return mix(hash(mod(i, p) + seed * 37.0), hash(mod(i + 1.0, p) + seed * 37.0), f);
      }
      // a range's crest: ridged noise, 0 … ≈ 1
      float crest(float a, float p, float seed) {
        float n = 0.0, w = 0.55;
        for (int k = 0; k < 4; k++) { n += w * (1.0 - abs(2.0 * vnoise(a * p, p, seed + float(k)) - 1.0)); w *= 0.5; p *= 2.0; }
        return n;
      }
      float rim(float d) { float w = max(fwidth(d), 1e-4); return 1.0 - smoothstep(0.9 * w, 1.8 * w, abs(d)); }
      void main() {
        vec3 d = normalize(vDir);
        float e = asin(clamp(d.y, -1.0, 1.0)) / ${g(DEG)};
        float a = atan(d.z, d.x) / ${g(TAU)} + 0.5; // 0 … 1 round the horizon
        float s = acos(clamp(dot(d, uSun), -1.0, 1.0)) / ${g(DEG)};
        float warm = 1.0 + 1.8 * exp(-s / 35.0);
        // the air: black up high, a band at the horizon, warmer toward the sun
        float sky = (0.004 + 0.045 * exp(-max(e, 0.0) / 5.0) + 0.018 * exp(-max(e, 0.0) / 22.0)) * warm;
        // the sun: a core and a wide soft corona — a halo, never a lamp
        float halo = 0.34 * exp(-(s / 0.8) * (s / 0.8)) + 0.15 * exp(-s / 2.3) + 0.07 * exp(-s / 8.0) + 0.025 * exp(-s / 26.0);
        float glow = 0.4 + 2.6 * exp(-s / 11.0);
        vec3 col = uInk * (sky + halo);
        // three far ranges, the farthest first; each hides what lies behind it
        float p0 = 1.1 + 3.4 * crest(a, 18.0, 1.0);
        float p1 = 0.1 + 3.0 * crest(a, 26.0, 7.0);
        float p2 = -1.3 + 2.9 * crest(a, 34.0, 13.0);
        float sunHaze = 1.0 + 2.4 * exp(-s / 14.0);
        if (e < p0) col = uInk * (0.046 * sunHaze * (0.75 + 0.25 * smoothstep(p0 - 5.0, p0, e)) + 0.35 * halo);
        col += uInk * rim(e - p0) * 0.07 * glow;
        if (e < p1) col = uInk * (0.03 * sunHaze * (0.75 + 0.25 * smoothstep(p1 - 5.0, p1, e)) + 0.3 * halo);
        col += uInk * rim(e - p1) * 0.06 * glow;
        if (e < p2) col = uInk * (hazeAt(d, uSun) + 0.25 * halo);
        col += uInk * rim(e - p2) * 0.05 * glow;
        gl_FragColor = vec4(col * uAmount, 1.0);
      }`,
  });
  const sky = new THREE.Mesh(new THREE.SphereGeometry(1, 64, 32), mat);
  sky.frustumCulled = false;
  sky.renderOrder = -20;
  return sky;
}

/* ───────────────────────────────────────────────────────────── the set */

export function buildCol() {
  const group = new THREE.Group();
  const ground = new THREE.Group(); // moves: y = −alt·100, x = +travel·100
  group.add(ground);

  const U = {
    uInk: { value: INK.clone() },
    uSig: { value: SIGNAL.clone() },
    uSun: { value: SUN.clone() },
    uAmount: { value: 1 },
    uThreat: { value: 0 },
    uSkid: { value: 0 },
    uWash: { value: 0 },
    uTime: { value: 0 },
    uMast: { value: new THREE.Vector2(0, 0) },
    uRes: { value: new THREE.Vector2(BRAND.W, BRAND.H) },
  };

  const terrain = makeTerrain(U);
  const crest = makeCrest();
  const grass = makeGrass(U);
  const stones = makeStones();
  const thrown = makeThrown();
  ground.add(terrain, crest, grass, stones, thrown.mesh);
  const dress = dressCol(ground); ground.add(dress.group);
  const sky = makeSky(U);
  group.add(sky);

  const A = {
    spot: anchor(ground, ...COL.spot),
    wall: anchor(ground, 100, height(100, WALL_Z - 120) + WALL_H * 0.4, WALL_Z - 120),
  };

  return {
    group,
    A,
    update(P, time, px) {
      dress.update(P, time, px);
      ground.position.set(P.travel * 100, -P.alt * 100, 0);
      U.uAmount.value = P.shell;
      U.uThreat.value = clamp01(P.threat);
      U.uSkid.value = clamp01(P.skid);
      U.uTime.value = time;
      U.uMast.value.set(-P.travel * 100, 0);
      U.uWash.value = smooth(25, 8, P.alt) * clamp01(P.nr);
      crest.material.opacity = P.shell;
      crest.visible = P.shell > 0.002;
      grass.visible = P.shell > 0.002 && P.alt < 140;
      thrown.update(U.uSkid.value, -P.travel * 100);
    },
  };
}
