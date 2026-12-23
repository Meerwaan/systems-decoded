// DOSSIER 087 — THE BREAD AND THE SMOKE. docs/087-decors.md › tranche.js
//   buildTranche() → { group, A, update(p, time, px) }
//     p   slice 0 none · 1 yours, jammed in the front slot · 2 yours, out, lying on the worktop (plan.js SLICE.side)
//         thin 0/1 the golden slice of a normal cycle, in the same slot (it rides `chariot`; never with slice 1)
//         char 0 golden → 0.7 black edge, brown crumb → 1 black over two thirds · tremble the spring knocks it, in small damped shocks
//         strain 0 → 1 it twists against the grids under the push, a crack opens near its top, three crumbs fall
//         fumee 0 → 1 the smoke that rises from its black edge (0.45: a thread) · nappe 0 → 1 the smoke spread under the cabinet
//         chariot carries both slices · room dims the smoke with the kitchen
//     A   haut (its top corner), bord (its charred edge), fumee (where it meets the cabinet)
//
// THE BREAD is one closed mesh (rings that follow the outline), its crumb, crust, pits and char worked out in the shader from the place on the
// slice, never from a picture. THE SMOKE is a real volume, SLICED (082/src/feu.js): quads that face the camera, back to front, tested against
// the depth of the scene, so it comes out of the slot BEHIND what stands before it. It is lit from the window: each point asks how much smoke
// stands between it and the light. No flame, ever.
import * as THREE from "three";
import { solid, anchor } from "@kit/build3d.js";
import { rng } from "@kit/rng.js";
import { SLICE, THIN, CABINETS, DEG, sliceY, thinY } from "./plan.js";

const CEIL = CABINETS.upper.y0, FRONT = CABINETS.upper.z1;
const SLICES = 40, SWEEP = 60; // the slices slide by one spacing over the shutter (1/60 s): sixteen instants, no banding
const RISE = 24; // cm/s, the smoke's climb
/** Yours stands taller than its cote (its foot stays on the arm): what is out of the slot must read as bread, not as a lump. */
const YOURS = { ...SLICE, h: SLICE.h + 2.6 }, RAISE = 1.3;
const f = (x) => Number(x).toFixed(4);
const clamp01 = (x) => Math.min(1, Math.max(0, x));

/* ───────────────────────────────────────────── one tileable volume: two fbm (r, g), two sizes of bubbles (b, a) */
function noiseVolume(size) {
  const data = new Uint8Array(size ** 3 * 4), ease = (t) => t * t * (3 - 2 * t);
  const lattice = (R, n) => {
    const g = Float32Array.from({ length: n ** 3 }, () => R()), at = (x, y, z) => g[((x % n) * n + (y % n)) * n + (z % n)], l = (p, q, t) => p + (q - p) * t;
    return (u, v, w) => {
      const x = u * n, y = v * n, z = w * n, a = Math.floor(x), b = Math.floor(y), d = Math.floor(z), i = ease(x - a), j = ease(y - b), k = ease(z - d);
      return l(l(l(at(a, b, d), at(a, b, d + 1), k), l(at(a, b + 1, d), at(a, b + 1, d + 1), k), j), l(l(at(a + 1, b, d), at(a + 1, b, d + 1), k), l(at(a + 1, b + 1, d), at(a + 1, b + 1, d + 1), k), j), i);
    };
  };
  const bubbles = (R, n) => { // a round hollow per cell, of its own size: 1 at its middle, 0 at its lip
    const g = Float32Array.from({ length: n ** 3 * 4 }, () => R());
    return (u, v, w) => {
      const x = u * n, y = v * n, z = w * n, a = Math.floor(x), b = Math.floor(y), d = Math.floor(z); let m = 0;
      for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (let k = -1; k < 2; k++) {
        const o = (((a + i + n) % n) * n + ((b + j + n) % n)) * n + ((d + k + n) % n), r = 0.25 + 0.6 * g[o * 4 + 3] ** 2;
        const q = Math.hypot(a + i + g[o * 4] - x, b + j + g[o * 4 + 1] - y, d + k + g[o * 4 + 2] - z) / r; if (q < 1) m = Math.max(m, 1 - q * q);
      }
      return m;
    };
  };
  const F = [rng(41), rng(58)].map((R) => [lattice(R, 4), lattice(R, 8), lattice(R, 16)]), B = [bubbles(rng(12), 7), bubbles(rng(77), 13)];
  let i = 0;
  for (let z = 0; z < size; z++) for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const u = (x + 0.5) / size, v = (y + 0.5) / size, w = (z + 0.5) / size;
    for (const [a, b, c] of F) data[i++] = Math.round(255 * clamp01(0.5 + ((a(u, v, w) + 0.5 * b(u, v, w) + 0.25 * c(u, v, w)) / 1.75 - 0.5) * 2.1));
    for (const b of B) data[i++] = Math.round(255 * clamp01(b(u, v, w)));
  }
  const t = new THREE.Data3DTexture(data, size, size, size);
  t.format = THREE.RGBAFormat; t.type = THREE.UnsignedByteType; t.minFilter = t.magFilter = THREE.LinearFilter;
  t.wrapS = t.wrapT = t.wrapR = THREE.RepeatWrapping; t.unpackAlignment = 1; t.needsUpdate = true;
  return t;
}

/* ───────────────────────────────────────────── the bread */

/** The outline everyone knows: a straight foot, a waist, two shoulders that overhang, a dome that is not quite even. */
function outline(w, h, seed, M = 232) {
  const s = new THREE.Shape(), a = w / 2, b = h / 2, R = rng(seed), ph = [R() * 6.28, R() * 6.28, R() * 6.28];
  s.moveTo(-a * 0.8, -b); s.lineTo(a * 0.8, -b); s.quadraticCurveTo(a * 0.9, -b, a * 0.9, -b * 0.86);
  s.lineTo(a * 0.87, b * 0.3); s.bezierCurveTo(a * 1.1, b * 0.42, a * 1.08, b * 0.86, a * 0.62, b * 0.93); s.bezierCurveTo(a * 0.3, b * 1.03, -a * 0.25, b * 1.04, -a * 0.6, b * 0.95);
  s.bezierCurveTo(-a * 1.1, b * 0.88, -a * 1.12, b * 0.44, -a * 0.87, b * 0.28); s.lineTo(-a * 0.9, -b * 0.86); s.quadraticCurveTo(-a * 0.9, -b, -a * 0.8, -b);
  return s.getSpacedPoints(M).slice(0, M).map((p, i) => {
    const u = (i / M) * 6.2832, k = 1 + 0.008 * Math.sin(3 * u + ph[0]) + 0.006 * Math.sin(7 * u + ph[1]) + 0.004 * Math.sin(17 * u + ph[2]);
    return [p.x * k, p.y * k];
  });
}

/** One closed mesh. `aE` : the distance to the crust (cm), and 1 on the crust itself. */
function breadGeometry(w, h, t, seed) {
  const O = outline(w, h, seed), M = O.length, K = 36, S = 10, c = [0, -h * 0.03], pos = [], aE = [], idx = [], rows = [];
  const gap = (x, y) => { let m = 1e9; for (let i = 0; i < M; i++) { const [ax, ay] = O[i], [bx, by] = O[(i + 1) % M], dx = bx - ax, dy = by - ay, k = clamp01(((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy)); m = Math.min(m, Math.hypot(x - ax - dx * k, y - ay - dy * k)); } return m; };
  const row = (k, z, e, side) => { const r = []; for (let i = 0; i < M; i++) { r.push(pos.length / 3); const x = c[0] + (O[i][0] - c[0]) * k, y = c[1] + (O[i][1] - c[1]) * k; pos.push(x, y, z); aE.push(e ?? gap(x, y), side); } rows.push(r); };
  const at = (j) => 0.02 + 0.98 * (1 - (1 - j / K) ** 1.35); // finer near the crust
  const edge = Math.min(0.32, t * 0.2), lip = 1 - 0.18 / (w / 2);
  for (let j = 0; j <= K; j++) row(at(j) * lip, t / 2, undefined, 0);
  for (let j = 0; j <= S; j++) { const a = (j / S) * Math.PI, z = Math.cos(a), q = Math.sign(z) * Math.abs(z) ** 0.55; row(1 + 0.1 * Math.sin(a) / (w / 2), q * (t / 2 - edge * 0.25), 0, 1); }
  for (let j = K; j >= 0; j--) row(at(j) * lip, -t / 2, undefined, 0);
  for (let j = 0; j < rows.length - 1; j++) for (let i = 0; i < M; i++) { const n = (i + 1) % M, a = rows[j][i], b = rows[j][n], d = rows[j + 1][i], e = rows[j + 1][n]; idx.push(a, d, b, b, d, e); }
  for (const [r, z] of [[rows[0], t / 2], [rows[rows.length - 1], -t / 2]]) { const m = pos.length / 3; pos.push(c[0], c[1], z); aE.push(gap(...c), 0); for (let i = 0; i < M; i++) { const a = r[i], b = r[(i + 1) % M]; z > 0 ? idx.push(m, a, b) : idx.push(m, b, a); } }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("aE", new THREE.Float32BufferAttribute(aE, 2)); g.setIndex(idx); g.computeVertexNormals();
  return g;
}

const CRACK = 3.0; // the crack's height on the slice (cm above its middle): just over the grids, on the lever's side
const BEND = /* glsl */ `
  uniform float uStrain;
  float crackAt(vec3 p) { return ${f(CRACK)} + 0.22 * sin(p.x * 0.9 + p.z * 0.8) + 0.08 * sin(p.x * 2.9 - p.z * 1.7) + 0.035 * sin(p.x * 7.1 + p.z * 4.0) - 0.20 * p.x; }
  vec3 bend(vec3 p) {
    float v = p.y / 10.0, s = uStrain;
    p.z += s * (0.95 * sin(v * 2.7 + 0.5) - 0.35) + s * 0.085 * p.x * v; // an S between the grids, and a twist
    p.y += s * 0.75 * smoothstep(-0.35, 0.35, p.y - crackAt(p)) * smoothstep(-1.5, 6.2, p.x);
    return p;
  }`;
/** The crumb, the crust, the char. Everything is read at vB, the place on the slice before it bends. */
const BREAD = /* glsl */ `
  precision highp sampler3D;
  uniform sampler3D uNoise; uniform float uChar, uH, uGlow, uStrain; varying vec3 vB; varying vec2 vE;
  float crackAt(vec3 p) { return ${f(CRACK)} + 0.22 * sin(p.x * 0.9 + p.z * 0.8) + 0.08 * sin(p.x * 2.9 - p.z * 1.7) + 0.035 * sin(p.x * 7.1 + p.z * 4.0) - 0.20 * p.x; }
  float crustOf() { return max(vE.y, 1.0 - smoothstep(0.22, 0.55, vE.x + 0.5 * (texture(uNoise, vB * 0.16).g - 0.5))); }
  float holes(vec3 p) { return (1.0 - crustOf()) * (0.95 * texture(uNoise, p * vec3(0.115, 0.135, 0.11)).b + 0.5 * texture(uNoise, p * 0.17 + 0.3).a); }
  float heightOf(vec3 p) { float k = crustOf(); return -0.34 * holes(p) + 0.10 * (texture(uNoise, p * 0.22).r - 0.5) * (1.0 + 1.6 * k) + 0.05 * (texture(uNoise, p * 0.62).g - 0.5); }
  // how far under the black front: > 0 burnt
  float burnt(vec3 p) {
    float n = texture(uNoise, p * 0.055 + 0.17).r - 0.5, m = texture(uNoise, p * 0.19).g - 0.5;
    float top = uH * 0.5 - p.y + 0.10 * p.x, D = 12.5 * pow(clamp(uChar, 0.0, 1.0), 5.0);
    float d = min(top, 1.6 + vE.x * 2.6 + 0.42 * top);
    return D - d + (n * 2.6 + m * 0.8) * smoothstep(0.1, 0.6, uChar);
  }`;

function breadMaterial(uNoise, H, tone) {
  const U = { uNoise, uChar: { value: 0 }, uStrain: { value: 0 }, uGlow: { value: 0 }, uH: { value: H }, uTone: { value: tone } };
  const m = solid(0xffffff, { rough: 0.92, env: 0.55 }); m.userData.finish = false;
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader.replace("#include <common>", `#include <common>\nattribute vec2 aE; varying vec3 vB; varying vec2 vE; ${BEND}`).replace("#include <begin_vertex>", "vB = position; vE = aE; vec3 transformed = bend(position);");
    s.fragmentShader = s.fragmentShader
      .replace("#include <common>", `#include <common>\nuniform float uTone; ${BREAD}`)
      .replace("#include <map_fragment>", /* glsl */ `
        float bk = crustOf(), bh = holes(vB), bb = burnt(vB), n1 = texture(uNoise, vB * 0.07 + 0.5).g, n2 = texture(uNoise, vB * 0.33).r;
        // toasted: gold, browner on what stands out and near the black, paler in the hollows
        float toast = clamp(uTone + 0.34 * (n1 - 0.5) + 0.16 * (n2 - 0.5) - 0.12 * bh + 0.75 * smoothstep(-5.0, 0.0, bb) * smoothstep(0.1, 0.6, uChar), 0.0, 1.0);
        vec3 bc = mix(vec3(0.82, 0.585, 0.315), vec3(0.56, 0.27, 0.085), smoothstep(0.1, 0.55, toast)); bc = mix(bc, vec3(0.17, 0.055, 0.016), smoothstep(0.55, 1.0, toast));
        vec3 rind = mix(vec3(0.43, 0.165, 0.045), vec3(0.19, 0.062, 0.018), clamp(0.35 + 1.1 * (n1 - 0.5) + 0.8 * (n2 - 0.5) + 0.4 * uChar, 0.0, 1.0));
        bc = mix(bc, rind, bk); bc *= 1.0 - 0.38 * smoothstep(0.2, 0.85, bh);
        float black = smoothstep(-0.7, 0.5, bb);
        // charcoal: crazed, its plates a little ashen, so that it never is a hole in the picture
        float crz = texture(uNoise, vB * 0.10 + 0.6).b, ash = 0.55 * smoothstep(0.3, 0.8, n1) + 0.3 * smoothstep(0.3, 0.8, n2) + 0.15 * smoothstep(0.0, 0.6, crz);
        bc = mix(bc, mix(vec3(0.014, 0.011, 0.009), vec3(0.052, 0.043, 0.036), ash), black);
        float cr = uStrain * smoothstep(-2.6, 4.5, vB.x), dc = abs(vB.y - crackAt(vB));
        bc = mix(bc, vec3(0.86, 0.60, 0.30), 0.8 * step(0.02, cr) * (1.0 - smoothstep(0.30, 0.52, dc / max(cr, 0.02)))); // the torn crumb, pale
        bc = mix(bc, vec3(0.012, 0.006, 0.004), step(0.02, cr) * (1.0 - smoothstep(0.20, 0.27, dc / max(cr, 0.02))));
        diffuseColor.rgb = bc;`)
      .replace("#include <normal_fragment_maps>", /* glsl */ `
        { const float E = 0.05; float h0 = heightOf(vB); vec3 gr = (vec3(heightOf(vB + vec3(E, 0.0, 0.0)), heightOf(vB + vec3(0.0, E, 0.0)), heightOf(vB + vec3(0.0, 0.0, E))) - h0) / E;
          vec3 gv = (viewMatrix * vec4(mat3(uModel) * gr, 0.0)).xyz; gv -= normal * dot(gv, normal);
          float far = clamp(length(fwidth(vB)) / 0.22, 0.0, 1.0); normal = normalize(normal - gv * mix(0.9, 0.35, far)); }`)
      .replace("#include <roughnessmap_fragment>", "float roughnessFactor = mix(roughness, 0.62, black);")
      .replace("#include <emissivemap_fragment>", /* glsl */ `
        { float e = (1.0 - smoothstep(0.0, 0.35, abs(bb - 0.55))) * smoothstep(0.80, 0.97, texture(uNoise, vB * 0.11 + 0.8).a); e *= black * (1.0 - smoothstep(1.5, 4.0, uH * 0.5 - vB.y)); // only along the top edge
          totalEmissiveRadiance += vec3(0.95, 0.11, 0.02) * e * uGlow; }`)
      .replace("uniform float uTone;", "uniform float uTone; uniform mat4 uModel;");
    s.uniforms.uModel = U.uModel;
  };
  U.uModel = { value: null }; m.customProgramCacheKey = () => "087-bread";
  const depth = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking });
  depth.onBeforeCompile = (s) => { s.uniforms.uStrain = U.uStrain; s.vertexShader = s.vertexShader.replace("#include <common>", `#include <common>\n${BEND}`).replace("#include <begin_vertex>", "vec3 transformed = bend(position);"); };
  depth.customProgramCacheKey = () => "087-bread-depth";
  return { m, U, depth };
}

/* ───────────────────────────────────────────── the smoke */

const SMOKE = /* glsl */ `
  uniform sampler3D uNoise; uniform float uTime, uK, uN, uLie, uE; uniform vec4 uO; // uO: the black edge, x y z, and its slope along x
  vec4 N3(vec3 p) { return texture(uNoise, p); }
  float FAR() { return smoothstep(115.0, 190.0, distance(cameraPosition, vec3(0.0, 30.0, 0.0))); }`; // seen from across the kitchen (0 → 1): a soft veil, its clumps melted;
/** From the black edge: a sheet as wide as the slice, that narrows, winds on itself, frays, and leans back to the cabinet's underside. */
const COLUMN = /* glsl */ `
  float field(vec3 p, float fine) {
    float H = ${f(CEIL)} - uO.y, y = p.y - uO.y, h = y - uO.w * (p.x - uO.x) * (1.0 - smoothstep(0.0, 9.0, y));
    if (h < -0.4 || p.y > ${f(CEIL)}) return 0.0;
    float u = clamp(h / H, 0.0, 1.0), t = uTime, far = smoothstep(0.0, 0.3, u);
    vec3 q = p; q.y -= t * ${f(RISE)};
    vec2 w = N3(q * vec3(0.030, 0.019, 0.030)).rg - 0.5;
    vec2 c = vec2(1.5 * sin(h * 0.13 - t * 2.3) + 0.8 * sin(h * 0.29 - t * 4.6 + 1.0), 0.9 * cos(h * 0.15 - t * 2.5)) * far - vec2(1.5 * u, 9.0 * u * u);
    vec2 a = p.xz - uO.xz - c + w * (0.8 + 11.0 * u);
    float turn = far * (0.085 * h + 1.15 * sin(h * 0.12 - t * 1.9) + 0.5 * sin(h * 0.05 - t * 0.83)), cs = cos(turn), sn = sin(turn); a = mat2(cs, -sn, sn, cs) * a;
    float s = mix(0.42, 1.0, uK), W = mix(5.6, 3.6, smoothstep(0.0, 0.32, u)) + 4.4 * u * u, T = 1.0 + 1.5 * smoothstep(0.0, 0.3, u) + 3.6 * u * u;
    W *= 1.0 + uE * mix(0.35, 1.5, smoothstep(0.0, 0.5, u)); T *= 1.0 + uE * mix(0.5, 1.7, smoothstep(0.0, 0.5, u));
    float r = length(a / (vec2(W, T) * s));
    if (r > 1.9) return 0.0;
    float away = FAR(), n = (N3(q * vec3(0.062, 0.042, 0.062) + 0.2).r - 0.5) * (1.0 - 0.6 * away), d = 1.0 - r + n * (0.35 + 1.8 * smoothstep(0.0, 0.8, u));
    if (fine > 0.5) d += (N3(q * vec3(0.165, 0.105, 0.165)).g - 0.5) * (0.32 + 0.7 * u) * (1.0 - away);
    float b = smoothstep(0.0, mix(0.75, 0.4, u) + 0.5 * away, d) * (1.0 - 0.5 * away * u);
    return b * smoothstep(-0.4, 1.4, h) * mix(0.62, 0.30, smoothstep(0.0, 0.7, u)) * uK * (1.0 + 0.9 * uE);
  }`;
/** Under the cabinet: a layer that spreads from where the column strikes, its front thick and rolling, and that curls up over the edge. */
const LAYER = /* glsl */ `
  float field(vec3 p, float fine) {
    vec2 a = p.xz - vec2(uO.x - 1.0, -5.0); float r = length(a), R = mix(7.0, 66.0, uN), t = uTime;
    if (r > R + 9.0) return 0.0;
    float out_ = max(p.z - ${f(FRONT)}, 0.0), up = p.y - ${f(CEIL)};
    if (up > 0.0 && out_ <= 0.0) return 0.0;
    vec2 dir = a / max(r, 0.5); float g = 0.0, e = 0.0; // the layer slides outward: two copies of the noise, each carried a while, cross-faded
    for (int i = 0; i < 2; i++) { float k = fract(t * 0.42 + 0.5 * float(i)), m = 1.0 - abs(2.0 * k - 1.0); vec3 q = vec3(p.x, p.y * 1.3, p.z); q.xz -= dir * (k - 0.5) * 34.0; q.y -= t * 5.0 + 17.0 * float(i);
      g += m * N3(q * 0.030).r; if (fine > 0.5) e += m * N3(q * 0.078).g; }
    float away = FAR(); g = (g - 0.5) * (1.0 - 0.6 * away); e = fine > 0.5 ? (e - 0.5) * (1.0 - away) : 0.0;
    float roll = exp(-(r - R + 6.0) * (r - R + 6.0) / 40.0), th = 3.4 + 4.6 * roll + 4.0 * exp(-r * r / 70.0) + g * 11.0 + e * 5.0;
    float d = up <= 0.0 ? th + up : 0.75 * th - 0.16 * up;
    d = min(d, (R - r) * 0.6 + g * 16.0 + e * 5.0); d = min(d, (0.55 * th + 1.5 - out_) * 1.0);
    d *= smoothstep(-47.0, -36.0, p.x);
    return smoothstep(0.0, 3.0 + 6.0 * away, d) * mix(0.23, 0.09, away) * smoothstep(0.0, 0.12, uN) * (1.0 - 0.45 * r / 66.0);
  }`;

function sliced(uniforms, C, B, field, order) {
  const g = new THREE.InstancedBufferGeometry(), q = new THREE.PlaneGeometry(2, 2);
  g.index = q.index; g.setAttribute("position", q.attributes.position);
  g.setAttribute("aI", new THREE.InstancedBufferAttribute(Float32Array.from({ length: SLICES }, (_, i) => i), 1)); g.instanceCount = SLICES;
  const m = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { ...uniforms, uC: { value: C }, uB: { value: B } },
    blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
    vertexShader: /* glsl */ `
      attribute float aI; uniform vec3 uC, uB; uniform float uTime; varying vec3 vP; varying float vV, vDs;
      void main() {
        mat3 R = transpose(mat3(viewMatrix)); vec3 r = R[0], u = R[1], f = -R[2];
        float half_ = dot(abs(f), uB), k = (aI + fract(uTime * ${f(SWEEP)})) / ${f(SLICES)};
        vDs = 2.0 * half_ / ${f(SLICES)};
        vP = uC + f * (half_ * (1.0 - 2.0 * k)) + r * (position.x * dot(abs(r), uB)) + u * (position.y * dot(abs(u), uB));
        gl_Position = projectionMatrix * viewMatrix * vec4(vP, 1.0);
        vV = gl_Position.y / max(gl_Position.w, 0.001) * 0.5 + 0.5;
      }`,
    fragmentShader: /* glsl */ `
      precision highp float; precision highp sampler3D;
      uniform vec3 uC, uB; uniform float uRoom, uTitle; varying vec3 vP; varying float vV, vDs;
      ${SMOKE} ${field}
      const vec3 SUN = vec3(-0.80, 0.36, 0.48);
      void main() {
        if (any(greaterThan(abs(vP - uC), uB))) discard;
        float d = field(vP, 1.0); if (d < 0.003) discard;
        d *= smoothstep(1.0, 9.0, distance(vP, cameraPosition)); // never a wall on the lens
        float a = 1.0 - exp(-d * vDs);
        // the smoke between this point and the window
        float s = 0.45 * field(vP + SUN * 1.6, 1.0) * 2.4 + field(vP + SUN * 4.6, 0.0) * 4.4, lit = exp(-s * 1.15);
        float into = max(dot(normalize(vP - cameraPosition), SUN), 0.0); // against the light it glows through
        vec3 c = mix(vec3(0.085, 0.080, 0.078), vec3(0.80, 0.70, 0.565), lit) * (1.0 + 0.7 * into * into);
        c = mix(c, c * vec3(0.62, 0.66, 0.74), 0.35 * (1.0 - lit));
        a *= 1.0 - 0.90 * smoothstep(0.70, 0.81, vV); // the header's zone stays dark
        gl_FragColor = vec4(c * uRoom * a, a);
      }`,
  });
  const o = new THREE.Mesh(g, m); o.frustumCulled = false; o.renderOrder = order;
  return o;
}

/* ───────────────────────────────────────────── */

/** The spring's knocks: a damped ring every `T` seconds. */
const knock = (t, T, at, w) => { const u = (((t + at) % T) + T) % T; return Math.exp(-11 * u) * Math.sin(w * u); };

export function buildTranche() {
  const group = new THREE.Group(), yours = new THREE.Group(), thin = new THREE.Group(); group.add(yours, thin);
  const uNoise = { value: noiseVolume(64) };
  const mk = (S, seed, tone, to) => { const { m, U, depth } = breadMaterial(uNoise, S.h, tone), q = new THREE.Mesh(breadGeometry(S.w, S.h, S.t, seed), m); U.uModel.value = q.matrixWorld; q.customDepthMaterial = depth; q.castShadow = q.receiveShadow = true; q.frustumCulled = false; to.add(q); return U; };
  const Y = mk(YOURS, 5, 0.26, yours), T = mk(THIN, 9, 0.27, thin);
  // three crumbs off the crack
  const crumbs = [], cm = solid(0x9a5f2c, { rough: 0.95 }); cm.userData.finish = false;
  for (let i = 0; i < 3; i++) { const g = new THREE.IcosahedronGeometry([0.34, 0.25, 0.29][i], 1), P = g.attributes.position; for (let j = 0; j < P.count; j++) { const k = 1 + 0.35 * Math.sin(P.getX(j) * 31 + i) * Math.cos(P.getY(j) * 27 + P.getZ(j) * 19); P.setXYZ(j, P.getX(j) * k, P.getY(j) * k * 0.8, P.getZ(j) * k); } g.computeVertexNormals(); const q = new THREE.Mesh(g, cm); q.castShadow = true; group.add(q); crumbs.push(q); }

  const U = { uNoise, uTime: { value: 0 }, uK: { value: 0 }, uN: { value: 0 }, uLie: { value: 0 }, uE: { value: 0 }, uO: { value: new THREE.Vector4() }, uRoom: { value: 1 } };
  const layer = sliced(U, new THREE.Vector3(12, 58, -8), new THREE.Vector3(60, 17, 23), LAYER, 11), column = sliced(U, new THREE.Vector3(), new THREE.Vector3(15, 20, 15), COLUMN, 12);
  const box = column.material.uniforms;
  group.add(layer, column);

  const A = { haut: anchor(yours, -SLICE.w * 0.36, YOURS.h * 0.47, 0), bord: anchor(yours, 0, YOURS.h / 2, SLICE.t / 2), fumee: anchor(group, SLICE.x, CEIL - 3, -4) };
  const sin = Math.sin(SLICE.tilt * DEG), cos = Math.cos(SLICE.tilt * DEG);
  return {
    group, A,
    update(p, time) {
      yours.visible = p.slice > 0.5; thin.visible = p.thin > 0.5;
      const lying = p.slice > 1.5, y = sliceY(p.chariot) + RAISE, strain = lying ? 0 : p.strain;
      const w = p.tremble * (knock(time, 0.61, 0.03, 62) + 0.7 * knock(time, 0.97, 0.42, 71)), lift = 0.35 * strain;
      if (lying) { yours.position.set(SLICE.side[0], SLICE.t / 2, SLICE.side[2]); yours.rotation.set(-Math.PI / 2, 0, 0.5); }
      else { yours.position.set(SLICE.x + 0.12 * w, y + 0.3 * w + lift, SLICE.z); yours.rotation.set(0.035 * w, 4 * DEG, (SLICE.tilt - 3 * strain + 1.5 * w) * DEG); }
      thin.position.set(THIN.x, thinY(p.chariot), THIN.z);
      Y.uChar.value = p.char; Y.uStrain.value = strain; Y.uGlow.value = p.char > 0.4 && p.fumee > 0.1 ? 0.24 + 0.08 * Math.sin(time * 1.7) : 0;
      T.uChar.value = 0;
      for (let i = 0; i < 3; i++) {
        const q = crumbs[i], u = (time * 0.8 + i * 0.37) % 1, s = u * 1.25; q.visible = yours.visible && strain > 0.6 && u < 0.9;
        q.position.set(SLICE.x + 6.4 + 0.5 * i + s * (1.1 + 0.5 * i), y + CRACK + 0.6 - 26 * s * s + 2.5 * s, SLICE.z + (i - 1) * 1.1 + s * 0.8 * (i - 1)); q.rotation.set(time * 5 + i, time * 3, i);
      }
      // the smoke
      const on = p.slice > 0.5 ? 1 : 0, K = p.fumee * on, O = U.uO.value;
      U.uTime.value = time * (1 + 1.5 * p.epais); U.uE.value = p.epais; U.uK.value = K; U.uN.value = p.nappe * on; U.uRoom.value = 0.35 + 0.65 * p.room;
      if (lying) O.set(SLICE.side[0], SLICE.t - 0.4, SLICE.side[2], 0); else O.set(SLICE.x - sin * YOURS.h * 0.46, y + lift + cos * YOURS.h * 0.465, SLICE.z + 0.1, sin / cos);
      const top = CEIL, bot = O.y - 2.2; box.uC.value.set(O.x - 1, (top + bot) / 2, O.z - 5); box.uB.value.set(16 + 14 * p.epais, (top - bot) / 2, (lying ? 17 : 15) + 12 * p.epais);
      column.visible = K > 0.01; layer.visible = U.uN.value > 0.01 && on > 0;
    },
  };
}
