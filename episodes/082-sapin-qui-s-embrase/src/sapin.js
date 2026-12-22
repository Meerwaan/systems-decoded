// DOSSIER 082 — THE HERO: the two firs (yours, dry · the neighbour's, watered). 081's own tree (same outline, garland, balls, star, gifts), its boughs made for the close-up.
//   buildSapin() → { sec, vert, A, update(p, time, px) }      two groups, world.js places and shows them; docs/082-decors.md › sapin.js
//   buildRameau({ L, seed, dense }) → the geometry of ONE bough (1 long, along +x; made for L cm): coupe.js draws the hero bough with it, `fir(u)` its matter
//   reads   dry deco lights hang gifts shed xray sap burn explode section set
// The foot and the bark belong to coupe.js (buildPied, ecorce): imported, never redrawn here.
// A bough is WOOD (stem, side twigs, their twigs) and NEEDLES, one by one: narrow at the stalk, blunt, dark and glossy above, pale below.
// Everything the tree does is done in the vertex shader (`placed`): the droop of a dry bough, the needles it loses, the fire's passage, the opening.
import * as THREE from "three";
import { SET, TREE, TRUNK, OPEN_GLSL, ARRIVE, radiusAt } from "./plan.js";
import { matte, put, box, rng, halos, AMBER } from "./outils.js";
import { buildPied, ecorce, buildSap } from "./coupe.js";

const mix = (a, b, k) => a + (b - a) * k;
const clamp01 = (x) => Math.min(1, Math.max(0, x));
const step = (a, b, x) => { const u = clamp01((x - a) / (b - a)); return u * u * (3 - 2 * u); };

/* ───────────────────────────────────────────── one bough */

/** Attributes: position, normal (the needle's upper face), aL = (how near its twig's tip, across −1..1, random, 0 wood · 1 needle).
 *  Index: the wood first, then the needles SHUFFLED: a shorter draw range is the same bough, thinner (the back of the tree, the shadows). */
export function buildRameau({ L = 40, seed = 31, dense = 5, len = 2.7, wide = 0.36 } = {}) {
  const R = rng(seed), pos = [], nor = [], aL = [], wood = [], leaf = [], V = () => new THREE.Vector3();
  const Q = V(), D = V(), S = V(), W = V(), N = V(), U = new THREE.Vector3(0, 1, 0), F = V();
  const vert = (x, y, z, n, a, b, c, d) => { pos.push(x / L, y / L, z / L); nor.push(n.x, n.y, n.z); aL.push(a, b, c, d); return pos.length / 3 - 1; };
  // a twig: from o along d, `rise` its curve; wood of three sides, then its needles
  const at = (o, d, l, rise, s, out) => out.copy(o).addScaledVector(d, s * l).addScaledVector(U, rise(s) * l);
  const twig = (o, d, l, r, rise, seg, k0) => {
    S.crossVectors(d, U).normalize();
    let last = null;
    for (let i = 0; i <= seg; i++) {
      const s = i / seg, ring = []; at(o, d, l, rise, s, Q);
      for (let j = 0; j < 3; j++) { const a = (j / 3) * 6.283 + 0.5, c = Math.cos(a), e = Math.sin(a), q = r * (1 - 0.75 * s); N.copy(S).multiplyScalar(c).addScaledVector(U, e); ring.push(vert(Q.x + N.x * q, Q.y + N.y * q, Q.z + N.z * q, N, s, 0, 0.5, 0)); }
      if (last) for (let j = 0; j < 3; j++) { const m = (j + 1) % 3; wood.push(last[j], ring[j], last[m], last[m], ring[j], ring[m]); }
      last = ring;
    }
    const n = Math.max(6, Math.round(l * dense));
    for (let i = 0; i < n; i++) {
      const s = k0 + (1 - k0) * ((i + R()) / n), q = R(), side = i % 2 ? 1 : -1, end = step(0.86, 1, s);
      at(o, d, l, rise, Math.max(0, s - 0.05), F); at(o, d, l, rise, s, Q); D.copy(Q).sub(F).normalize(); S.crossVectors(D, U).normalize(); W.crossVectors(S, D).normalize();
      // flat rows on both sides, a third stands above, a few hang below
      const up = q < 0.55 ? (R() - 0.3) * 0.5 : q < 0.9 ? 0.55 + R() * 0.75 : -0.35 - R() * 0.4, fan = mix(1.05, 0.3, end) * (0.85 + R() * 0.3), ln = len * (0.72 + 0.4 * R()) * mix(1, 0.72, s * s), wd = wide * (0.8 + 0.4 * R()) * 0.5;
      N.copy(S).multiplyScalar(side * Math.cos(up)).addScaledVector(W, Math.sin(up)); // away from the twig
      F.copy(D).multiplyScalar(Math.cos(fan)).addScaledVector(N, Math.sin(fan)).addScaledVector(U, 0.12).normalize(); // the needle
      N.copy(U).addScaledVector(D, 0.25); N.addScaledVector(F, -N.dot(F)).normalize(); W.crossVectors(F, N).normalize(); // its upper face, its width
      const rd = R(), e = Math.pow(s, 1.5), m = ln * 0.55, b = r * 0.5;
      const A = vert(Q.x + F.x * b, Q.y + F.y * b, Q.z + F.z * b, N, e * 0.7, 0, rd, 1);
      const B = vert(Q.x + F.x * m + W.x * wd, Q.y + F.y * m + W.y * wd, Q.z + F.z * m + W.z * wd, N, e * 0.85, 1, rd, 1);
      const C = vert(Q.x + F.x * m - W.x * wd, Q.y + F.y * m - W.y * wd, Q.z + F.z * m - W.z * wd, N, e * 0.85, -1, rd, 1);
      const E = vert(Q.x + F.x * ln, Q.y + F.y * ln, Q.z + F.z * ln, N, e, 0, rd, 1);
      leaf.push([A, B, C, C, B, E]);
    }
  };
  const X = new THREE.Vector3(1, 0, 0), O = V(), stem = (s) => -0.2 * s + 0.2 * s * s, up = (s) => 0.1 * s * s;
  twig(O, X, L * 0.95, 0.42 + L * 0.011, stem, 9, 0.12);
  const n = Math.max(4, Math.round(L / 5)), o = V(), d = V(), o2 = V(), d2 = V();
  for (let i = 0; i < n; i++) for (const q of [-1, 1]) {
    const s = 0.1 + 0.83 * ((i + 0.25 + 0.25 * q + R() * 0.3) / n), a = mix(1.08, 0.7, s) + (R() - 0.5) * 0.22;
    const l = L * 0.95 * (0.4 * Math.pow(1 - s, 0.75) + 0.05) * (0.5 + 0.5 * step(0, 0.3, s)) * (0.85 + R() * 0.3);
    at(O, X, L * 0.95, stem, s, o); d.set(Math.cos(a), (R() - 0.42) * 0.55, q * Math.sin(a)).normalize();
    twig(o, d, l, 0.16 + l * 0.011, up, 3, 0.08);
    for (let j = 0, m = Math.floor(l / 4.6); j < m; j++) for (const w of [-1, 1]) {
      const z = 0.18 + 0.7 * ((j + 0.3 + 0.2 * w + R() * 0.2) / m), b = w * (0.75 + R() * 0.25), y = l * 0.42 * (1 - z) + 2;
      at(o, d, l, up, z, o2); d2.set(d.x * Math.cos(b) - d.z * Math.sin(b), d.y + (R() - 0.5) * 0.35, d.x * Math.sin(b) + d.z * Math.cos(b)).normalize();
      twig(o2, d2, y, 0.13, up, 1, 0.05);
    }
  }
  for (let i = leaf.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)), t = leaf[i]; leaf[i] = leaf[j]; leaf[j] = t; }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute("aL", new THREE.Float32BufferAttribute(aL, 4));
  g.setIndex(wood.concat(leaf.flat())); g.userData = { wood: wood.length, leaf: leaf.length * 6 };
  return g;
}
/** The same bough with a share of its needles (the buffers are shared). */
const thinned = (g, k) => {
  const q = new THREE.BufferGeometry(); for (const a in g.attributes) q.setAttribute(a, g.attributes[a]);
  q.setIndex(g.index); q.setDrawRange(0, g.userData.wood + 6 * Math.round((g.userData.leaf * k) / 6)); return q;
};

/* ───────────────────────────────────────────── what the tree does (shared by the needles, their shadow, and all that hangs on it) */

const SAG = { t: 0.2434, w: 0.0135, drop: 8 }; // where the string has failed: the middle, the half length (in t), how low it hangs
const LIVE = SAG.t + SAG.w; //                    under it, the string is dead
const TREE_GLSL = /* glsl */ `
  ${OPEN_GLSL} ${ARRIVE}
  uniform float uBurn, uDry, uTree, uTime, uHang;
  float hash1(vec2 p) { return fract(sin(dot(p, vec2(12.98, 78.23))) * 43758.5); }
  float radiusAt(float y) { return 62.0 * pow(clamp(1.0 - (y - 12.0) / 180.0, 0.0001, 1.0), 0.88) + 2.0; }
  float wave(vec3 p) { return 0.5 + 0.25 * sin(p.x * 0.13 + 1.7 * sin(p.y * 0.071)) + 0.25 * sin(p.z * 0.11 + p.y * 0.093 + 1.3 * sin(p.x * 0.083)); }
  float droop(vec3 p) { return -uTree * uDry * 0.42 * dot(p.xz, p.xz) / max(radiusAt(p.y), 8.0); }
  float rushing(float y) { float x = (uOpen - (5.0 - clamp(floor((y - 14.0) / 32.0), 0.0, 5.0)) * 0.06) / 0.3; return smoothstep(0.02, 0.12, x) * (1.0 - smoothstep(0.55, 0.9, x)); } // this whorl is on its way up
  float burnt(vec3 p) { return uBurn - arrive(p) - 0.045 * sin(p.x * 0.31 + p.y * 0.23) - 0.045; }
  float bulbLight(vec3 p) { // the pool of light each little bulb of the garland leaves on the needles around it
    float R = radiusAt(p.y), a = pow(clamp((p.y - 18.4 + R * 0.1) / 156.0, 0.0001, 1.0), 1.1628) * 47.124 + 0.4, th = atan(p.x, p.z);
    float t = clamp((th + 6.28319 * floor((a - th) / 6.28319 + 0.5) - 0.4) / 47.124, 0.001, 1.0);
    float dy = p.y - (18.4 + 156.0 * pow(t, 0.86) - R * 0.1), dr = length(p.xz) - R * 0.9 - 1.6, i = 170.0 * pow(t, 1.25) - 0.5;
    float ds = (i - floor(i + 0.5)) * R * 47.124 / (212.0 * pow(t, 0.25)), q = dy * dy + dr * dr + ds * ds;
    return (exp(-q / 26.0) + 0.3 * exp(-q / 170.0)) * mix(1.0, step(${LIVE.toFixed(4)}, t), uHang);
  }`;
/** Where a point of a bough ends up, in the tree's space. A needle that has fallen, or burnt, is a point. */
const PLACED = /* glsl */ `
  attribute vec4 aL;
  vec3 placed(vec3 p, out float b) {
    vec3 q = (instanceMatrix * vec4(p, 1.0)).xyz; float h = hash1(instanceMatrix[3].xy + instanceMatrix[0].xy);
    b = burnt(q);
    if (aL.w > 0.5 && (aL.z < uTree * uDry * (0.22 + 0.5 * h) || 1.0 - aL.z < 0.92 * smoothstep(0.03, 0.14, b))) q = instanceMatrix[3].xyz;
    q += 0.35 * exp(-min(b * b * 90.0, 20.0)) * step(0.001, uBurn) * aL.w * vec3(sin(uTime * 13.0 + q.y * 0.4), sin(uTime * 17.0 + q.x * 0.5), sin(uTime * 11.0 + q.z * 0.4));
    q.y += droop(q) + openLift(instanceMatrix[3].y);
    return q;
  }`;
const PROJECT = "vec4 mvPosition = modelViewMatrix * vec4(transformed, 1.0); gl_Position = projectionMatrix * mvPosition;", WORLD = "vec4 worldPosition = modelMatrix * vec4(transformed, 1.0);";
const NAMES = ["uBurn", "uDry", "uOpen", "uGhost", "uTree", "uTime", "uHang", "uLights"];

/** The needles. `u`: uniforms { uBurn, uDry, uOpen, uGhost } — alone (coupe.js), a bough is evenly lit; in a tree (`uTree` 1) it is dark inside, holds the garland's light, droops, burns. */
export function fir(u) {
  for (const k of NAMES) u[k] ??= { value: 0 };
  const m = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.5, side: THREE.DoubleSide, envMapIntensity: 0.4, transparent: true });
  m.userData.finish = false;
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader.replace("#include <common>", `#include <common>\n${TREE_GLSL}\n${PLACED}
        uniform float uLights; varying float vBurn, vHeat, vLit, vLeaf, vAcross, vWave; varying vec3 vCol, vTop;`)
      .replace("#include <defaultnormal_vertex>", `#include <defaultnormal_vertex>
        vTop = transformedNormal;
        vec3 ip = (instanceMatrix * vec4(position, 1.0)).xyz; float R0 = radiusAt(ip.y), rad = length(ip.xz) / R0;
        vec3 outw = normalize(normalMatrix * vec3(ip.x, 0.3 * R0 + 4.0, ip.z));
        transformedNormal = normalize(mix(normalize(transformedNormal), outw, 0.62 * uTree));`)
      .replace("#include <begin_vertex>", `vec3 transformed = placed(position, vBurn);
        float h = hash1(instanceMatrix[3].xy + instanceMatrix[0].xy), tip = aL.x, ao = mix(1.0, smoothstep(0.12, 1.02, rad), uTree);
        vWave = wave(ip * 2.1); vLeaf = aL.w; vAcross = aL.y;
        vec3 green = mix(vec3(0.010, 0.062, 0.030), vec3(0.030, 0.150, 0.052), clamp(0.25 + 0.5 * h + 0.5 * (aL.z - 0.5), 0.0, 1.0));
        green = mix(green, vec3(0.120, 0.330, 0.095), tip * tip * (0.35 + 0.5 * ao));
        float d = smoothstep(0.0, 0.15, uDry) * clamp(uDry * 1.55 - 0.5 + 0.85 * (wave(ip) - 0.5) + 0.55 * (h - 0.5) + 0.3 * (aL.z - 0.5) + 0.12 * tip, 0.0, 1.0);
        vec3 brown = mix(vec3(0.105, 0.044, 0.015), vec3(0.250, 0.132, 0.046), aL.z * aL.z);
        green = mix(green * mix(vec3(1.0), vec3(1.35, 0.95, 0.7), uDry), mix(vec3(0.105, 0.100, 0.030), brown, smoothstep(0.35, 0.85, d)), smoothstep(0.0, 0.5, d));
        vCol = mix(vec3(0.085, 0.050, 0.030), green, aL.w) * mix(0.16, 1.0, ao);
        vHeat = uTree * step(0.001, uBurn) * exp(-pow(min(abs(vBurn + 0.03) / 0.1, 6.0), 2.0)) * (0.4 + 0.6 * ao);
        vLit = uTree * uLights * bulbLight(ip);`)
      .replace("#include <project_vertex>", PROJECT).replace("#include <worldpos_vertex>", WORLD);
    s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nuniform float uGhost, uTime; varying float vBurn, vHeat, vLit, vLeaf, vAcross, vWave; varying vec3 vCol, vTop;")
      .replace("#include <color_fragment>", `
        float under = vLeaf * smoothstep(-0.05, 0.25, -dot(normalize(vTop), normalize(vViewPosition)));
        vec3 leaf = vCol * (1.0 - 0.3 * vLeaf * (1.0 - smoothstep(0.0, 0.3, abs(vAcross))) * (1.0 - under));
        leaf = mix(leaf, dot(leaf, vec3(0.3, 0.6, 0.1)) * vec3(1.05, 1.5, 1.2), 0.42 * under);
        float soot = smoothstep(0.0, 0.06, vBurn);
        diffuseColor.rgb = mix(mix(leaf, vec3(0.006, 0.005, 0.0045), soot), vec3(0.30, 0.42, 0.36), uGhost);
        diffuseColor.a = mix(1.0, mix(0.16, 0.035, vLeaf), uGhost);`)
      .replace("#include <roughnessmap_fragment>", "float roughnessFactor = mix(0.9, mix(0.52, 0.8, under), vLeaf * (1.0 - soot));")
      .replace("#include <normal_fragment_begin>", "vec3 normal = normalize(vNormal); vec3 nonPerturbedNormal = normal;")
      .replace("#include <emissivemap_fragment>", `#include <emissivemap_fragment>
        totalEmissiveRadiance += leaf * vec3(1.0, 0.56, 0.24) * 3.6 * vLit * (1.0 - soot) * (1.0 - uGhost);
        totalEmissiveRadiance += (leaf * 1.3 + 0.004) * vec3(1.0, 0.40, 0.12) * vHeat * (1.0 - soot);
        float edge = smoothstep(-0.005, 0.012, vBurn) * (1.0 - smoothstep(0.018, 0.05, vBurn));
        float smoulder = soot * (1.0 - vLeaf) * smoothstep(0.62, 0.95, vWave + 0.1 * sin(uTime * 1.7 + vWave * 9.0));
        totalEmissiveRadiance += vec3(1.0, 0.25, 0.05) * (0.7 * edge * step(0.35, fract(vWave * 7.0)) + 0.9 * smoulder);`)
      .replace("#include <opaque_fragment>", "outgoingLight /= 1.0 + 0.9 * max(0.0, dot(outgoingLight, vec3(0.3, 0.6, 0.1)) - 0.45); // a lamp close by never burns the needles white\n#include <opaque_fragment>");
  };
  return m;
}
/** A shadow that follows (three's own would leave the lifted whorls' shadow behind). `body`: the GLSL that sets `transformed`, in the tree's space. */
const shadowOf = (u, head, body) => {
  const m = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, side: THREE.DoubleSide });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader.replace("#include <common>", `#include <common>\n${TREE_GLSL}\n${head}`).replace("#include <begin_vertex>", body).replace("#include <project_vertex>", PROJECT);
  };
  m.customProgramCacheKey = () => `sapin-shadow${body}`;
  return m;
};
/** Anything hung on the tree (instances, or a whole mesh when `soft`): it droops, sags, rises with its whorl, and blackens where the fire has passed.
 *  aHang = (its place t on the string, how far it hangs when the string has failed). */
const RIDE = {
  inst: "vec3 at = instanceMatrix[3].xyz; vec3 transformed = (instanceMatrix * vec4(position, 1.0)).xyz; transformed.y += droop(at) + openLift(at.y) - uHang * aHang.y; transformed.xz *= 1.0 + 0.55 * uHang * aHang.y / max(length(at.xz), 6.0); vBurn = burnt(at); vT = aHang.x; vRush = rushing(at.y);",
  soft: "vec3 at = position; vec3 transformed = position; transformed.y += droop(at) + openLiftSoft(at.y) - uHang * aHang.y; transformed.xz *= 1.0 + 0.55 * uHang * aHang.y / max(length(at.xz), 6.0); vBurn = burnt(at); vT = aHang.x; vRush = rushing(at.y);",
};
const rides = (m, u, how, more = "") => {
  const old = m.onBeforeCompile;
  m.transparent = true;
  m.onBeforeCompile = (s, r) => {
    old?.call(m, s, r);
    Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader.replace("#include <common>", `#include <common>\n${TREE_GLSL}\nattribute vec2 aHang; varying float vBurn, vT, vRush;`)
      .replace("#include <begin_vertex>", RIDE[how]).replace("#include <project_vertex>", PROJECT).replace("#include <worldpos_vertex>", WORLD);
    s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nuniform float uGhost, uHang, uLights, uBurn; varying float vBurn, vT, vRush;")
      .replace("#include <color_fragment>", `#include <color_fragment>\n float soot = smoothstep(0.02, 0.16, vBurn); diffuseColor.a *= (1.0 - 0.72 * uGhost) * (1.0 - 0.6 * vRush); diffuseColor.rgb *= 1.0 - 0.55 * vRush; ${more || "diffuseColor.rgb *= 1.0 - 0.9 * soot;"}`);
    if (how === "inst" && !more) s.fragmentShader = s.fragmentShader.replace("#include <roughnessmap_fragment>", "float roughnessFactor = mix(roughness, 0.75, soot);")
      .replace("#include <emissivemap_fragment>", `#include <emissivemap_fragment>
        vec3 seen = reflect(-normalize(vViewPosition), normalize(vNormal)); // the garland, in the ball: rows of tiny warm points
        vec2 cell = vec2(atan(seen.x, seen.z) * 1.5, seen.y * 2.3 + 0.35 * atan(seen.x, seen.z)), gap = fract(cell) - 0.5; float one = fract(sin(dot(floor(cell), vec2(12.98, 78.23)) + floor(vT * 40.0)) * 43758.5);
        totalEmissiveRadiance += vec3(1.0, 0.52, 0.2) * 1.1 * uLights * (1.0 - soot) * exp(-dot(gap - 0.25 * (vec2(one, fract(one * 7.3)) - 0.5), gap - 0.25 * (vec2(one, fract(one * 7.3)) - 0.5)) * 75.0) * step(0.66, one) * smoothstep(-0.75, -0.2, seen.z) * (1.0 - smoothstep(0.5, 0.95, abs(seen.y)));`);
  };
  m.customProgramCacheKey = () => `sapin-rides${how}${more}`;
  return m;
};
const cast = (o, u, how) => { o.customDepthMaterial = shadowOf(u, "attribute vec2 aHang; float vBurn, vT, vRush;", RIDE[how]); o.castShadow = o.receiveShadow = true; };

/* ───────────────────────────────────────────── one tree */

const SIZES = [{ L: 60, dense: 2.6, len: 3.1, wide: 0.44 }, { L: 38, dense: 3, len: 2.9, wide: 0.42 }, { L: 20, dense: 3.6, len: 2.5, wide: 0.38 }];

function buildTree(boughs, seed) {
  const R = rng(seed), g = new THREE.Group(), H = TREE.h;
  const u = {}; for (const k of NAMES) u[k] = { value: 0 }; u.uTree.value = 1;
  const base = new THREE.Group(), foot = buildPied(); g.add(base); base.add(foot.group);
  const bark = put(base, new THREE.CylinderGeometry(TRUNK.r1, TRUNK.r0, H - TRUNK.y0, 24, 1), ecorce(), 0, (H + TRUNK.y0) / 2, 0).material;
  const sap = buildSap(H * 0.86, { r: 0.065, glow: 0.88 }); base.add(sap.group); // fine threads of water in the sapwood, seen through the needles (xray)
  const INK = new THREE.Color(0xe9e4d8), lit = [bark]; foot.group.traverse((o) => { if (o.isMesh && o.material.isMeshStandardMaterial && !o.material.transparent) lit.push(o.material); }); // in glass, trunk and foot catch the ink
  // the boughs: whorls, and between two whorls shorter ones that fill the tree. [y, angle, length, tilt]
  const spots = [], o = new THREE.Object3D(), N = 13;
  for (let i = 0; i < 2 * N; i++) {
    const t = i / (2 * N - 1), y = mix(TREE.low, H - 13, Math.pow(t, 0.95)), odd = i % 2, n = Math.round(mix(12, 6, t)) - odd, r = radiusAt(y) + 5 * t;
    for (let j = 0; j < n; j++) spots.push([y + (R() - 0.5) * 7, ((j + i * 0.38 + (R() - 0.5) * 0.35) / n) * Math.PI * 2, r * (odd ? 0.74 + R() * 0.2 : 0.96 + R() * 0.14), mix(-0.1, 0.6, t * t) + (R() - 0.5) * 0.3 + odd * 0.12]);
  }
  for (let j = 0; j < 4; j++) spots.push([H - 14 + j * 2, j * 1.7, 15 - j, 1.25 - 0.1 * j]); // the leader, up to the star
  const needles = fir(u), shade = shadowOf(u, PLACED, "float b0; vec3 transformed = placed(position, b0);"), groups = [[], [], [], [], [], []];
  for (const s of spots) groups[(s[2] > 48 ? 0 : s[2] > 27 ? 1 : 2) * 2 + (Math.cos(s[1] + 0.15) > -0.2 ? 0 : 1)].push(s); // the front in full, the back thinner
  for (const k of [0, 2, 4, 1, 3, 5]) { // drawn from the front to the back: what is hidden costs nothing
    const list = groups[k].sort((a, b) => Math.cos(b[1] + 0.15) * b[2] - Math.cos(a[1] + 0.15) * a[2]); if (!list.length) continue;
    const full = boughs[k >> 1], geo = thinned(full, k % 2 ? 0.35 : 1), m = new THREE.InstancedMesh(geo, needles, list.length), all = geo.drawRange.count, some = full.userData.wood + 6 * Math.round(full.userData.leaf * 0.05);
    list.forEach(([y, a, l, tilt], i) => { // along the angle `a` from +z toward +x, like everything hung on the tree
      o.position.set(0, y, 0); o.rotation.set((R() - 0.5) * 0.8, a - Math.PI / 2, tilt, "YXZ"); o.scale.set(l, l, l * (R() < 0.5 ? -1 : 1)); o.updateMatrix(); m.setMatrixAt(i, o.matrix);
    });
    m.customDepthMaterial = shade; m.castShadow = m.receiveShadow = true; m.frustumCulled = false; g.add(m);
    m.onBeforeShadow = () => { geo.drawRange.count = some; }; m.onAfterShadow = () => { geo.drawRange.count = all; }; // the shadow needs fewer needles
  }
  // the garland, the balls, the star
  const deco = new THREE.Group(); g.add(deco);
  const on = (t, out) => { const y = mix(20, H - 14, Math.pow(t, 0.86)), a = t * 7.5 * 6.283 + 0.4, r = radiusAt(y) * (0.9 + 0.06 * Math.sin(t * 90)) + out; return new THREE.Vector3(Math.sin(a) * r, y - 2.5 * Math.abs(Math.sin(t * 100)) - radiusAt(y) * 0.1, Math.cos(a) * r); };
  const sag = (t) => { const k = (t - SAG.t) / SAG.w; return Math.abs(k) < 1 ? SAG.drop * (1 - k * k) : 0; };
  const hangs = (geo, list) => geo.setAttribute("aHang", new THREE.InstancedBufferAttribute(new Float32Array(list.flatMap((t) => [t, sag(t)])), 2));
  let deadWire;
  { // the wire: two twisted strands
    const P = [], NN = [], AH = [], I = [], n = 1500, V = () => new THREE.Vector3(), c = V(), d = V(), e = V(), f = V(), up = new THREE.Vector3(0, 1, 0);
    for (let w = 0; w < 2; w++) for (let i = 0; i <= n; i++) {
      const t = i / n, tw = i * 0.9 + w * Math.PI; c.copy(on(t, 0)); d.copy(on(Math.min(1, t + 0.0004), 0)).sub(on(Math.max(0, t - 0.0004), 0)).normalize(); e.crossVectors(d, up).normalize(); f.crossVectors(e, d);
      c.addScaledVector(e, 0.2 * Math.cos(tw)).addScaledVector(f, 0.2 * Math.sin(tw));
      for (let j = 0; j < 5; j++) {
        const a = (j / 5) * 6.283, x = Math.cos(a), y = Math.sin(a), q = 0.19, nx = e.x * x + f.x * y, ny = e.y * x + f.y * y, nz = e.z * x + f.z * y;
        P.push(c.x + nx * q, c.y + ny * q, c.z + nz * q); NN.push(nx, ny, nz); AH.push(t, sag(t));
        if (i < n) { const v = P.length / 3 - 1, z = j < 4 ? v + 1 : v - 4; I.push(v, z, v + 5, z, z + 5, v + 5); }
      }
    }
    const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); geo.setAttribute("normal", new THREE.Float32BufferAttribute(NN, 3)); geo.setAttribute("aHang", new THREE.Float32BufferAttribute(AH, 2)); geo.setIndex(I);
    const m = put(deco, geo, rides(matte(0x26301f, { rough: 0.5, double: true }), u, "soft")); m.frustumCulled = false; m.castShadow = false;
    // the stretch that has failed, drawn again over the flames: a black line on the fire
    const seg = new THREE.BufferGeometry(), a = Math.floor((SAG.t - SAG.w * 1.3) * n), b = Math.ceil((SAG.t + SAG.w * 1.3) * n); for (const k in geo.attributes) seg.setAttribute(k, geo.attributes[k]);
    seg.setIndex([0, n].flatMap((w) => I.slice((w + a) * 30, (w + b) * 30))); deadWire = new THREE.Mesh(seg, rides(matte(0x1d1712, { rough: 0.7, double: true }), u, "soft")); deadWire.frustumCulled = false; deadWire.renderOrder = 9; deco.add(deadWire);
  }
  const ts = [], pts = []; for (let i = 0; i < 170; i++) { const t = Math.pow((i + 0.5) / 170, 0.8), v = on(t, 1.6); ts.push(t); pts.push([v.x, v.y, v.z, 15]); }
  const bulb = new THREE.MeshBasicMaterial({ color: 0xffc27a }), glassy = new THREE.SphereGeometry(0.95, 14, 10); hangs(glassy, ts);
  const bulbs = new THREE.InstancedMesh(glassy, rides(bulb, u, "inst", `diffuseColor.rgb = mix(vec3(0.05, 0.04, 0.03), diffuseColor.rgb, (1.0 - uHang * (1.0 - step(${LIVE.toFixed(4)}, vT))) * (1.0 - soot));`), pts.length);
  const cap = new THREE.CylinderGeometry(0.6, 0.75, 1.7, 10).translate(0, -1.3, 0); hangs(cap, ts);
  const caps = new THREE.InstancedMesh(cap, rides(matte(0x26301f, { rough: 0.45 }), u, "inst", "diffuseColor.rgb *= 1.0 - 0.8 * soot;"), pts.length);
  pts.forEach((p, i) => { o.position.set(p[0], p[1], p[2]); o.rotation.set(0.5 * Math.sin(i * 2.4), 0, 0.5 * Math.cos(i * 1.7)); o.scale.setScalar(1); o.updateMatrix(); bulbs.setMatrixAt(i, o.matrix); caps.setMatrixAt(i, o.matrix); });
  bulbs.frustumCulled = caps.frustumCulled = false; deco.add(bulbs, caps);
  const shine = halos(pts, AMBER, 1.05), sm = shine.material; Object.assign(sm.uniforms, u); shine.geometry.setAttribute("aHang", new THREE.Float32BufferAttribute(ts.flatMap((t) => [t, sag(t)]), 2)); deco.add(shine);
  sm.vertexShader = sm.vertexShader.replace("void main() {", `${TREE_GLSL}\nattribute vec2 aHang; varying float vOn;\nvoid main() { vOn = (1.0 - 0.85 * rushing(position.y)) * (1.0 - uHang * (1.0 - step(${LIVE.toFixed(4)}, aHang.x))) * (1.0 - smoothstep(0.02, 0.1, burnt(position)));`)
    .replace("vec4(position, 1.0)", "vec4(position + vec3(0.0, droop(position) + openLift(position.y) - uHang * aHang.y, 0.0), 1.0)");
  sm.fragmentShader = sm.fragmentShader.replace("void main() {", "varying float vOn; void main() {").replace("uColor * uK", "uColor * uK * vOn");
  // where it failed: the socket, scorched, at the lowest point of the string
  const fail = new THREE.Group(), low = on(SAG.t, 1.6), out = 1 + (0.55 * SAG.drop) / Math.hypot(low.x, low.z); deco.add(fail);
  put(fail, new THREE.CylinderGeometry(1.15, 1.35, 3.6, 16), matte(0x120e0b, { rough: 0.95 }), 0, -2.2, 0); put(fail, new THREE.CylinderGeometry(1.5, 1.15, 0.7, 16), matte(0x8a7358, { rough: 0.6 }), 0, -4.2, 0); put(fail, new THREE.SphereGeometry(1.05, 16, 12), matte(0x6b5845, { rough: 0.3, coat: 0.6 }), 0, -5.2, 0).scale.y = 1.5;
  for (const m of fail.children) { m.material.transparent = true; m.renderOrder = 9; } fail.rotation.z = 0.35; fail.scale.setScalar(1.05);
  const list = [[], []];
  for (let i = 0; i < 74; i++) { const t = (i + 0.5) / 74, y = mix(24, H - 26, Math.pow(t, 1.25)), a = i * 2.39996, r = radiusAt(y) * 0.97, s = mix(4.6, 3, t); list[i % 2].push([Math.sin(a) * r, y - r * 0.14 - s, Math.cos(a) * r, s]); }
  const crown = [], shiny = [];
  list.forEach((l, k) => {
    const geo = new THREE.SphereGeometry(1, 40, 28), mat = rides(k ? matte(0xb8812f, { rough: 0.2, metal: 0.5, coat: 0.8, env: 1.6 }) : matte(0xe3dac8, { rough: 0.18, metal: 0.15, coat: 1, env: 1.3 }), u, "inst"); hangs(geo, l.map((b, i) => 1 + i * 0.026)); shiny.push(mat);
    const m = new THREE.InstancedMesh(geo, mat, l.length);
    l.forEach((b, i) => { o.position.set(b[0], b[1], b[2]); o.rotation.set(0, 0, 0); o.scale.setScalar(b[3]); o.updateMatrix(); m.setMatrixAt(i, o.matrix); crown.push(o.matrix.clone()); });
    cast(m, u, "inst"); m.frustumCulled = false; deco.add(m);
  });
  const collar = new THREE.LatheGeometry([[0, 1.2], [0.1, 1.2], [0.1, 1.16], [0.24, 1.14], [0.27, 0.95]].map((p) => new THREE.Vector2(...p)), 18), loop = new THREE.TorusGeometry(0.13, 0.03, 8, 20).translate(0, 1.32, 0);
  for (const geo of [collar, loop]) {
    hangs(geo, crown.map(() => 1)); const m = new THREE.InstancedMesh(geo, rides(matte(0xc79a4c, { rough: 0.3, metal: 0.5, env: 1.4, double: true }), u, "inst", "diffuseColor.rgb *= 1.0 - 0.9 * soot;"), crown.length);
    crown.forEach((x, i) => m.setMatrixAt(i, x)); m.frustumCulled = false; deco.add(m);
  }
  const s5 = []; for (let i = 0; i < 10; i++) { const r = i % 2 ? 5 : 12, a = (i * Math.PI) / 5; s5.push([Math.sin(a) * r, Math.cos(a) * r]); }
  const gold = matte(0xd6a04c, { rough: 0.3, metal: 0.4, env: 1.4 }), goldOn = gold.color.clone(), soot = new THREE.Color(0x17120e); gold.emissive.setHex(0xff9a3c); gold.transparent = true;
  gold.flatShading = true; const facets = []; s5.forEach((a, i) => { const b = s5[(i + 1) % 10]; facets.push(0, 0, 3.6, ...b, 0, ...a, 0, 0, 0, -3.6, ...a, 0, ...b, 0); });
  const cut5 = new THREE.BufferGeometry(); cut5.setAttribute("position", new THREE.Float32BufferAttribute(facets, 3)); cut5.computeVertexNormals();
  const star = put(deco, cut5, gold, 0, H + 6, -1.5, 0, -0.28);
  // the presents: the front stays clear, the foot is seen
  const gifts = new THREE.Group(); g.add(gifts);
  const band = matte(0xd9cfba, { rough: 0.5 }), wrap = [matte(0x3d4a45, { rough: 0.6 }), matte(0xa58654, { rough: 0.7 }), matte(0xdcd3c0, { rough: 0.7 }), matte(0x54483d, { rough: 0.6 })];
  for (const [x, z, w, h, d, m, a] of [[-52, 52, 34, 20, 26, 0, 0.35], [-36, 74, 22, 12, 20, 2, -0.3], [44, 58, 30, 26, 28, 1, -0.5], [68, 34, 24, 16, 24, 3, 0.2], [-74, 26, 22, 28, 22, 1, 0.1]]) {
    const b = new THREE.Group(), rib = m === 2 ? wrap[1] : band; b.position.set(x, 1.2, z); b.rotation.y = a; gifts.add(b);
    put(b, box(w, h, d, 0.6), wrap[m], 0, h / 2, 0); put(b, box(3, h + 0.5, d + 0.5, 0.3), rib, 0, h / 2, 0); put(b, box(w + 0.5, h + 0.5, 3, 0.3), rib, 0, h / 2, 0);
    for (const q of [-1, 1]) put(b, new THREE.TorusGeometry(3.4, 0.9, 10, 28), rib, q * 3.4, h + 2.6, 0, 0.3, 0, q * 0.5).scale.set(1.2, 0.8, 1.6);
  }
  // what it drops when it dries: on the floor, more and more (`shed` 0–1), and a few on their way down
  const MAX = 1500, flat = new THREE.BufferGeometry(); flat.setAttribute("position", new THREE.Float32BufferAttribute([-1.4, 0, 0, 0.1, 0.05, 0.2, 0.1, 0.05, -0.2, 1.4, 0.12, 0], 3)); flat.setAttribute("normal", new THREE.Float32BufferAttribute([0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0], 3)); flat.setIndex([0, 1, 2, 2, 1, 3]);
  const shed = new THREE.InstancedMesh(flat, matte(0xffffff, { rough: 0.8, double: true }), MAX), c = new THREE.Color(), tones = [0xb5803f, 0x8a5a2b, 0x7d7434, 0xc79a58];
  for (let i = 0; i < MAX; i++) { const a = R() * 6.283, r = 14 + 74 * Math.pow(R(), 0.8); o.position.set(Math.cos(a) * r, 1.45 + R() * 0.25, 4 + Math.sin(a) * r); o.rotation.set((R() - 0.5) * 0.3, R() * 6.28, (R() - 0.5) * 0.2); o.scale.setScalar(0.75 + R() * 0.6); o.updateMatrix(); shed.setMatrixAt(i, o.matrix); shed.setColorAt(i, c.setHex(tones[i % 4])); }
  shed.frustumCulled = false; shed.receiveShadow = true; g.add(shed);
  const FALL = 42, drops = new THREE.InstancedMesh(flat, matte(0xb5803f, { rough: 0.8, double: true }), FALL), way = [], M = drops.instanceMatrix.array;
  for (let i = 0; i < FALL; i++) { const a = (R() - 0.5) * 3.6 - 0.1, y = 30 + 110 * R(), r = radiusAt(y) * (0.75 + 0.3 * R()); way.push([Math.sin(a) * r, y, Math.cos(a) * r, R(), 38 + 26 * R(), R() * 6.28]); }
  drops.frustumCulled = false; g.add(drops);
  const fall = (f, time) => { // each one leaves its bough, turns as it goes, lands, again (written straight into the matrices: no allocation)
    drops.visible = f > 0.05; if (!drops.visible) return;
    for (let i = 0; i < FALL; i++) {
      const w = way[i], per = w[1] / w[4] + 1.2, q = ((((time / per + w[3]) % 1) + 1) % 1) * per, y = w[1] - w[4] * q * Math.min(1, q * 1.6), k = i * 16;
      const on1 = i < FALL * f && y > 1.6 ? 1.15 : 0, a = w[5] + q * 5, b = w[5] + q * 3.1, ca = Math.cos(a) * on1, sa = Math.sin(a) * on1, cb = Math.cos(b), sb = Math.sin(b);
      M[k] = ca * cb; M[k + 1] = sb * on1; M[k + 2] = sa * cb; M[k + 4] = -ca * sb; M[k + 5] = cb * on1; M[k + 6] = -sa * sb; M[k + 8] = -sa; M[k + 9] = 0; M[k + 10] = ca;
      M[k + 12] = w[0] + 2.2 * Math.sin(b); M[k + 13] = y; M[k + 14] = w[2] + 2.2 * Math.cos(a * 0.7); M[k + 15] = 1;
    }
    drops.instanceMatrix.needsUpdate = true;
  };
  return {
    g, u, base, fail,
    set({ dry, deco: d, lights, hang, gifts: q, shed: f, xray, sap: s, water, burn, open, own }, time) {
      open *= step(0, 0.1, open); // the first hundredths leave the tree where it is
      const full = xray < 0.5;
      u.uDry.value = dry; u.uGhost.value = xray; u.uBurn.value = burn; u.uOpen.value = open; u.uHang.value = hang; u.uTime.value = time; u.uLights.value = lights;
      needles.depthWrite = full; for (const m of shiny) m.depthWrite = full;
      deco.visible = d > 0.5; gifts.visible = q > 0.5; shed.count = Math.round(MAX * clamp01(f)); shed.visible = f > 0.002; fall(f, time);
      deadWire.visible = fail.visible = hang > 0.5; if (fail.visible) fail.position.set(low.x * out, low.y + 1.4 - SAG.drop - (dry * 0.42 * (low.x * low.x + low.z * low.z)) / radiusAt(low.y), low.z * out);
      bulb.color.setHex(0xffc27a).multiplyScalar(0.12 + 1.9 * lights); sm.uniforms.uK.value = 1.05 * lights * (1 - 0.7 * xray);
      const black = step(0.8, 0.95, burn); gold.color.copy(goldOn).lerp(soot, black); gold.emissiveIntensity = 0.35 * (1 - black) * (0.3 + 0.7 * lights); gold.opacity = 1 - 0.7 * xray;
      star.position.y = H + 6 + (open > 0 ? 154 * (1 - Math.pow(1 - clamp01(open / 0.3), 3)) : 0);
      base.visible = own; foot.update({ water, section: 0 }); sap.update(s, Math.min(1, xray * 5), time);
      for (const m of lit) m.emissive.copy(INK).multiplyScalar((m === bark ? 0.2 : 0.14) * xray);
    },
  };
}

export function buildSapin() {
  const boughs = SIZES.map((s, i) => buildRameau({ ...s, seed: 31 + i })), S = buildTree(boughs, 18), V = buildTree(boughs, 18);
  const at = (g, x, y, z) => { const o = new THREE.Object3D(); o.position.set(x, y, z); g.add(o); return o; };
  const A = { // for the labels
    sec: at(S.g, 0, 120, 0), vert: at(V.g, 0, 120, 0), footSec: at(S.g, 0, 10, 0), footVert: at(V.g, 0, 10, 0),
    garland: S.fail, // where the string has failed (`hang`): the scorched socket itself
  };
  const s = {}, v = {};
  return {
    sec: S.g, vert: V.g, A,
    update(p, time) {
      const cut = p.set === SET.COUPE;
      Object.assign(s, { dry: p.dry, deco: p.deco, lights: p.lights, hang: p.hang, gifts: p.gifts, shed: p.shed, xray: p.xray, sap: p.sap, water: p.water, burn: p.burn, open: 0, own: true });
      Object.assign(v, { dry: 0, deco: p.deco, lights: p.lights, hang: 0, gifts: p.gifts, shed: 0, xray: cut ? 0 : p.xray, sap: 1, water: 0.9, burn: 0, open: cut ? (p.section > 0.5 ? 1 : p.explode) : 0, own: !cut });
      if (S.g.visible) S.set(s, time); if (V.g.visible) V.set(v, time);
    },
  };
}
