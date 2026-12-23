// DOSSIER L09 — THE VAULT ROOM, from inside: one room, dressed four times. docs/L09-decors.md › salle.js.
//   buildSalle({ makePersonne, POSES, marche, travail }) → { group, A, count, update(N, time, px), lumiere(N, time) }
//     A      ton (your little door) dedans (the bottom of your box) mur trou porte archives phrase poste (Object3D)
//   reads    habit (plan.js · HABIT) · vague 0 → 1 the doors open in a wave that runs from the hole along the walls, and throws the trays on the floor · force the share of the boxes that open (0–1) ·
//            ton 0 → 1 yours · tonDedans what it holds · sTrou 0 → 1 · sDebris · sPoussiere · sLampes the ceiling 0–1 · sBeam the light through the hole · sEau (cm) ·
//            sGens (0 nobody · 1 the one at your box, against the light · 2 the band at work · 3 the staff who find it) · sPoste (Londres: the cabinet, pushed in, and it holds) ·
//            sMot (Nice: the sentence on the wall, letter by letter) · nSoude (Nice: the weld runs round the door, 0 → 1)
//   THE HOLE is traced on the police photograph (assets/pieces/police-trou.jpg, 1200 × 800): `photo(px, py)` lays a point of the print on the wall. The pose `trouPhoto` (journal) puts the camera where the photographer stood.
//   LIGHT    besides lumiere.js, two rows of ceiling lights are integrated in the shader of every matter of the room (`eclaire`): walls, floor and doors get their gradient, the people do not — they stay silhouettes.
import * as THREE from "three";
import { SALLE, HABIT, DEG, ss, clamp01 } from "./plan.js";
import { beton, betonCoupe, acier, acierSombre, poli, peint, platre, papier, bois, terre, tissu, matiere, lueur, mesh, bloc, anchor, box, cyl, rng, laiton, toile } from "./matieres.js";

const { X, Z, H, col, ton } = SALLE, [TX, TY, , TR] = SALLE.trou, DX = SALLE.porteAt[0];
const EP = 84, FOND = -1820; //            the end wall is thick (the photograph says so); how deep the archives go
const RIM = 4, D_MUR = 105, F_PX = 753, VPX = 560, VPY = 349, K_PX = D_MUR / F_PX; // the photograph solved: the lens stood 105 cm from the wall, 3.2 left of the bore's axis, 5.2 above it
const photo = (px, py) => [TX - 3.18 + (px - VPX) * K_PX, TY + 5.21 - (py - VPY) * K_PX];
/** The torn plaster, traced on the print. */
const DECHIRE = [[285, 120], [300, 85], [330, 60], [375, 42], [415, 20], [450, 18], [480, 30], [500, 55], [512, 82], [545, 88], [580, 84], [620, 89], [665, 101], [700, 114], [728, 124], [740, 98], [790, 100], [850, 104], [898, 122], [896, 160], [890, 182], [915, 200], [935, 225], [952, 250], [945, 268], [918, 282], [925, 300], [915, 318], [890, 325], [880, 345], [885, 375], [883, 420], [888, 460], [875, 490], [868, 530], [873, 570], [865, 592], [840, 600], [820, 598], [800, 615], [770, 640], [750, 655], [748, 680], [735, 700], [700, 705], [660, 700], [630, 705], [610, 715], [610, 735], [590, 755], [560, 785], [540, 792], [510, 785], [480, 768], [440, 760], [400, 755], [385, 735], [395, 705], [360, 715], [330, 700], [318, 680], [315, 640], [325, 605], [290, 590], [262, 570], [252, 540], [262, 505], [285, 490], [275, 455], [280, 420], [285, 395], [262, 370], [243, 345], [255, 330], [285, 325], [290, 300], [305, 270], [318, 240], [300, 215], [288, 190], [292, 160]];
const SPOT = [TX + 30, 235, -960]; //      the light that comes through the hole: high in the archives, it falls on the floor three metres into the room

/* ═════════ THE LIGHT OF EACH HABIT. `neon`: the ceiling rows [colour, force] · `arch`: the archives' own row ═════════ */
const base = (o) => ({ brume: { color: 0x9aa3a4, density: 0.00012 }, appoint: { az: 25, el: 18, color: 0xcfe0ea, force: 0.18 }, expo: 1, contraste: 1.12, vignette: 0.24, bloom: 0.4, ...o });
const omb = { at: [0, 40, -80], r: 720 };
const LUM = {
  [HABIT.GELSEN]: base({ ciel: { haut: 0x20282b, milieu: 0x3a4447, bas: 0x4b5557, sol: 0x2c2f2f }, soleil: { az: 12, el: 76, color: 0xeaf3f6, force: 1.15, doux: 7, ombre: omb }, ambiance: { ciel: 0xc9d8de, sol: 0x8d857a, force: 0.5 }, contre: { az: 128, el: 24, color: 0xe6f1f6, force: 0.55 }, reflets: { force: 0.6, panneaux: [[0, 80, 26, 90, 0xf2f8ff, 5], [180, 10, 26, 26, 0xffe9c8, 4], [90, 30, 60, 20, 0xffffff, 1.6]] }, lampes: [{ at: [-150, 214, -1000], color: 0xffe2b8, force: 2.2, portee: 620 }], projecteur: { at: SPOT, vers: [TX, TY, -Z], angle: 19, doux: 0.35, color: 0xffe6c2, force: 60 }, contraste: 1.18, neon: [0xe3eff4, 2.1], arch: [0xffe2ba, 5] }),
  [HABIT.NICE]: base({ ciel: { haut: 0x1d1710, milieu: 0x3a2c1c, bas: 0x4d3a25, sol: 0x2b231a }, soleil: { az: 40, el: 66, color: 0xffc98a, force: 0.5, doux: 7, ombre: omb }, ambiance: { ciel: 0xd9b98a, sol: 0x6a5338, force: 0.72 }, contre: { az: 150, el: 16, color: 0xffd9a0, force: 0.55 }, reflets: { force: 0.55, panneaux: [[-30, 40, 40, 40, 0xffd9a0, 5]] }, lampes: [{ at: [-60, 196, -330], color: 0xffb765, force: 6, portee: 1300 }, { at: [170, 190, 170], color: 0xffb765, force: 5, portee: 1300 }], neon: [0xffc98a, 0.95], arch: [0, 0] }),
  [HABIT.ANVERS]: base({ ciel: { haut: 0x4b5a63, milieu: 0x8fa2ac, bas: 0xb7c4ca, sol: 0x7d8588 }, soleil: { az: 10, el: 78, color: 0xf2f8ff, force: 1.1, doux: 7, ombre: omb }, ambiance: { ciel: 0xe6f0f6, sol: 0x9aa2a6, force: 0.5 }, contre: { az: 140, el: 18, color: 0xeaf4ff, force: 0.35 }, reflets: { force: 0.9, panneaux: [[0, 80, 26, 90, 0xffffff, 4]] }, neon: [0xeef6fb, 1.75], arch: [0, 0] }),
  [HABIT.LONDRES]: base({ ciel: { haut: 0x1a1c22, milieu: 0x2c3138, bas: 0x3a4048, sol: 0x24262a }, soleil: { az: -30, el: 66, color: 0xffe0b0, force: 0.5, doux: 6, ombre: omb }, ambiance: { ciel: 0xc4c6c6, sol: 0x655a4e, force: 0.68 }, contre: { az: 150, el: 18, color: 0xffcf96, force: 0.6 }, reflets: { force: 0.65, panneaux: [[-20, 70, 40, 60, 0xffe6c0, 5]] }, lampes: [{ at: [-20, 212, -300], color: 0xffcf98, force: 7.5, portee: 1500 }], neon: [0xffdcb0, 1.15], arch: [0, 0] }),
};
/** The colours of each habit: little doors, uprights, wall, ceiling, floor · then the floor's shine, its joints (cm), painted brick 0–1. */
const TEINTES = {
  [HABIT.GELSEN]: { porte: 0xcac5b8, montant: 0x262c4e, mur: 0xf3dfbe, plafond: 0xd6d6d0, sol: 0xa09c92, luit: 0.55, joint: 60, brique: 0 },
  [HABIT.NICE]: { porte: 0x7d9180, montant: 0x44574a, mur: 0xa89a7f, plafond: 0x9b917e, sol: 0x6b6253, luit: 1.5, joint: 0, brique: 0 },
  [HABIT.ANVERS]: { porte: 0xdde1e2, montant: 0x9aa4a9, mur: 0xe3e7e8, plafond: 0xe8ebeb, sol: 0xb9bfc2, luit: 0.9, joint: 90, brique: 0 },
  [HABIT.LONDRES]: { porte: 0x837458, montant: 0x352d25, mur: 0xb9ad94, plafond: 0x9d9585, sol: 0x594638, luit: 0.6, joint: 45, brique: 1 },
};

/* ═════════ small tools ═════════ */
const h1 = (n) => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); };
const vn = (x, y, z = 0) => { const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z), f = x - i, g = y - j, e = z - k, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g), w = e * e * (3 - 2 * e), q = (a, b, c) => h1(i + a + (j + b) * 57.3 + (k + c) * 131.7), m = (a, b, t) => a + (b - a) * t; return m(m(m(q(0, 0, 0), q(1, 0, 0), u), m(q(0, 1, 0), q(1, 1, 0), u), v), m(m(q(0, 0, 1), q(1, 0, 1), u), m(q(0, 1, 1), q(1, 1, 1), u), v), w); };
const fbm = (x, y, z = 0) => vn(x, y, z) * 0.55 + vn(x * 2.3 + 7, y * 2.3 + 3, z * 2.3) * 0.3 + vn(x * 5.1 + 1, y * 5.1 + 9, z * 5.1) * 0.15;
/** Flat faces, one draw call: quads, boxes, a box with its front edges broken, discs. `part` is what the face is made of (read by the shader). */
class Faces {
  p = []; n = []; a = [];
  quad(a, b, c, d, part = 0) { const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [d[0] - a[0], d[1] - a[1], d[2] - a[2]]; let n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; const l = Math.hypot(...n) || 1; n = n.map((k) => k / l); for (const q of c === d ? [a, b, c] : [a, b, c, a, c, d]) { this.p.push(...q); this.n.push(...n); this.a.push(part); } return this; }
  box([x0, x1], [y0, y1], [z0, z1], part = 0, c = 0, back = true) { // c: the chamfer of the four front (+z) edges
    const A = [x0, y0], B = [x1, y0], C = [x1, y1], D = [x0, y1], zc = z1 - c, at = (q, z) => [q[0], q[1], z], In = [[x0 + c, y0 + c], [x1 - c, y0 + c], [x1 - c, y1 - c], [x0 + c, y1 - c]], O = [A, B, C, D];
    this.quad(at(In[0], z1), at(In[1], z1), at(In[2], z1), at(In[3], z1), part);
    for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; if (c) this.quad(at(O[i], zc), at(O[j], zc), at(In[j], z1), at(In[i], z1), part); this.quad(at(O[i], z0), at(O[j], z0), at(O[j], zc), at(O[i], zc), part); }
    if (back) this.quad(at(B, z0), at(A, z0), at(D, z0), at(C, z0), part); return this;
  }
  disc(x, y, z, r, h, k, part) { for (let i = 0; i < k; i++) { const a = (i / k) * 6.28319, b = ((i + 1) / k) * 6.28319, p = [x + r * Math.cos(a), y + r * Math.sin(a)], q = [x + r * Math.cos(b), y + r * Math.sin(b)]; this.quad([...p, z], [...q, z], [...q, z + h], [...p, z + h], part); { const e = [...q, z + h]; this.quad([x, y, z + h], [...p, z + h], e, e, part); } } return this; }
  geo() { const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(this.n, 3)); g.setAttribute("aP", new THREE.Float32BufferAttribute(this.a, 1)); return g; }
}
const pose = (to, geo, mat, cast = true) => { const m = mesh(to, geo, mat); m.castShadow = cast; return m; };

/* ═════════ THE SHADER SIDE. Shared uniforms; every matter of the room goes through `eclaire` ═════════ */
const U = { uV: { value: 0 }, uF: { value: 1 }, uCache: { value: new THREE.Vector3(0, 0, 0) }, uNe: { value: new THREE.Color() }, uNa: { value: new THREE.Color() }, uTr: { value: new THREE.Color() }, uLuit: { value: 0.5 }, uJoint: { value: 60 }, uBrique: { value: 0 }, uTon: { value: 0 }, uTonL: { value: new THREE.Color() }, uMot: { value: 0 }, uT: { value: 0 }, uDent: { value: 0 }, uSoude: { value: 0 } };
const LIGNE = /* glsl */ `
  varying vec3 vPW; uniform vec3 uNe, uNa;
  float ligne(vec3 P, vec3 N, float x0, float y0, float z0, float z1) { // a row of lights along z, integrated: what falls on a point, exactly
    vec2 v = vec2(x0 - P.x, y0 - P.y); float r2 = dot(v, v) + 900.0, s1 = z0 - P.z, s2 = z1 - P.z, R1 = sqrt(r2 + s1 * s1), R2 = sqrt(r2 + s2 * s2);
    return max(0.0, dot(N.xy, v) * (s2 / R2 - s1 / R1) / r2 + N.z * (1.0 / R1 - 1.0 / R2)) * 100.0; }
  vec3 plafonnier(vec3 P, vec3 N) {
    float kr = P.z > -640.0 ? 1.0 : exp((P.z + 640.0) / 26.0), ka = P.z < ${(-Z - EP).toFixed(1)} ? 1.0 : exp(-(P.z + ${(Z + EP).toFixed(1)}) / 26.0); vec3 c = vec3(0.0);
    if (kr > 0.01) c += uNe * kr * (ligne(P, N, -200.0, 252.0, -585.0, 630.0) + ligne(P, N, 200.0, 252.0, -585.0, 630.0));
    c += (kr * uNe + (1.0 - kr) * uNa * ka * 0.5) * 0.34 * max(0.0, -N.y); // what the floor gives back to the ceiling
    if (ka > 0.01) c += uNa * ka * ligne(P, N, -157.0, 252.0, ${FOND}.0, -870.0);
    return c; }`;
/** `m` also takes the ceiling lights. `o` adds GLSL: vTete, vBegin (vertex) · fTete, fColor, fRough, fMetal, fNormal, fFin (fragment). `key` names the variant. */
function eclaire(m, key = "", o = {}) {
  const was = m.onBeforeCompile;
  m.onBeforeCompile = (sh, r) => {
    was.call(m, sh, r); Object.assign(sh.uniforms, U, o.uniforms);
    let v = sh.vertexShader.replace("#include <common>", `#include <common>\nvarying vec3 vPW;\n${o.vTete ?? ""}`).replace("#include <worldpos_vertex>", "#include <worldpos_vertex>\n{ vec4 pw = vec4(transformed, 1.0);\n#ifdef USE_INSTANCING\npw = instanceMatrix * pw;\n#endif\nvPW = (modelMatrix * pw).xyz; }");
    if (o.vNormal) v = v.replace("#include <beginnormal_vertex>", `#include <beginnormal_vertex>\n${o.vNormal}`);
    if (o.vBegin) v = v.replace("#include <begin_vertex>", `#include <begin_vertex>\n${o.vBegin}`);
    let f = sh.fragmentShader.replace("#include <common>", `#include <common>\n${LIGNE}\n${o.fTete ?? ""}`);
    const add = (chunk, code) => { if (code) f = f.replace(`#include <${chunk}>`, `#include <${chunk}>\n${code}`); };
    add("color_fragment", o.fColor); add("roughnessmap_fragment", o.fRough); add("metalnessmap_fragment", o.fMetal); add("normal_fragment_maps", o.fNormal);
    add("lights_fragment_end", `vec3 nW = inverseTransformDirection(normal, viewMatrix); ${o.fAvant ?? ""} reflectedLight.directDiffuse += BRDF_Lambert(material.diffuseColor) * plafonnier(vPW, nW)${o.k ?? ""}; ${o.fFin ?? ""}`);
    sh.vertexShader = v; sh.fragmentShader = f;
  };
  m.customProgramCacheKey = () => `L09-salle-${key}`; return m;
}
/** What opens: aO = [when the wave comes, its chance, the side of its hinge]. */
const HW = col / 2 - 0.4;
const ROCHE = (k) => ({ fColor: `{ float c = mN(vPW * 0.9) * 0.6 + mN(vPW * 2.3 + 5.0) * 0.4; diffuseColor.rgb *= 0.5 + 0.95 * c; }`, fNormal: `{ float b = ${k.toFixed(2)} * (0.9 * mN(vPW * 0.55 + 3.0) + 0.5 * mN(vPW * 1.3) + 0.22 * mN(vPW * 3.1 + 7.0)); vec3 sx = dFdx(-vViewPosition), sy = dFdy(-vViewPosition), r1 = cross(sy, normal), r2 = cross(normal, sx); float det = dot(sx, r1) * faceDirection; vec3 g = sign(det) * (dFdx(b) * r1 + dFdy(b) * r2); normal = normalize(max(abs(det), 1e-7) * normal - g); }` });
const OUVRE = /* glsl */ `
  attribute vec3 aO; uniform float uV, uF; uniform vec3 uCache;
  float fr(float k) { return fract(aO.y * k); }
  float oU() { return (1.0 - step(uF, aO.y)) * clamp((uV * 1.25 - aO.x) * 5.0, 0.0, 1.0); }
  float oS(float u) { return 1.0 - (1.0 - u) * (1.0 - u) * cos(7.0 * u); }
  float oA() { float s = oS(oU()); return s * (fr(29.0) < 0.12 ? 0.25 + 0.5 * fr(13.0) : 1.2 + 0.9 * fr(17.0)); }
  bool cache(vec3 c) { return uCache.z > 0.5 && c.x > 400.0 && c.z > uCache.x && c.z < uCache.y; }
  vec3 oP(vec3 p, float a) { float s = aO.z, q = p.x - s * ${HW.toFixed(2)}, e = q / ${(2 * HW).toFixed(2)}; p.z += a * ((fr(41.0) - 0.5) * 3.4 * e * e + (fr(53.0) - 0.5) * 0.14 * p.y * abs(e)); p.y -= a * step(0.94, fr(71.0)) * abs(q) * 0.12; float c = cos(a), n = sin(a) * s; return vec3(s * ${HW.toFixed(2)} + q * c + p.z * n, p.y, -q * n + p.z * c); }
  vec3 oN(vec3 v, float a) { float c = cos(a), n = sin(a) * aO.z; return vec3(v.x * c + v.z * n, v.y, -v.x * n + v.z * c); }`;
/** What flies: from its box (aD) to where it lies (its instance), when the wave comes. aS: its size · aW: axis and angle of its tumble. */
const VOLE = /* glsl */ `
  attribute vec2 aO; attribute vec3 aD, aS; attribute vec4 aW; uniform float uV, uF;
  float vT() { return (1.0 - step(uF, aO.y)) * clamp((uV * 1.25 - aO.x - 0.05) * 5.5, 0.0, 1.0); }
  vec3 vR(vec3 p, float a) { vec3 k = aW.xyz; float c = cos(a), s = sin(a); return p * c + cross(k, p) * s + k * dot(k, p) * (1.0 - c); }
  vec3 vP3(vec3 p) { float t = vT(); if (t <= 0.0) return vec3(0.0); p = vR(p * aS, aW.w * (1.0 - t)); vec3 o = aD - instanceMatrix[3].xyz; o = vec3(o.x * (1.0 - t), o.y * (1.0 - t * t) + 60.0 * t * (1.0 - t), o.z * (1.0 - t)); return p + transpose(mat3(instanceMatrix)) * o; }`;
const ombre = (tete, begin) => { const d = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking }); d.onBeforeCompile = (sh) => { Object.assign(sh.uniforms, U); sh.vertexShader = sh.vertexShader.replace("#include <common>", `#include <common>\n${tete}`).replace("#include <begin_vertex>", `#include <begin_vertex>\n${begin}`); }; d.customProgramCacheKey = () => "L09-ombre-" + begin.length + tete.length; return d; };
/** Inside your box, the only light is the one the little door lets in: the opening is sampled, the leaf stops what it stops; the steel mirrors it. */
const COFFRE = /* glsl */ `
  uniform float uTon; uniform vec3 uTonL; const vec3 TON = vec3(${ton.x}.0, ${ton.y}.0, ${ton.z}.0); const vec2 TB = vec2(${ton.w / 2}, ${ton.h / 2});
  vec3 enBoite(vec3 w) { return vec3(-w.z, w.y, w.x); }
  float passe(float sx, vec3 d) { float c = cos(uTon), s = sin(uTon), k = c + s * d.x / max(d.z, 1e-3); if (k <= 0.0) return 1.0; float u = (TB.x - sx) / k; return u > 0.0 && u < 2.0 * TB.x ? 0.05 : 1.0; }
  vec3 coffre(vec3 pw, vec3 nw, vec3 alb, vec3 spec, float rough) {
    vec3 p = enBoite(pw - TON), n = enBoite(nw); float e = 0.0;
    for (int i = 0; i < 6; i++) for (int j = 0; j < 3; j++) { vec2 s = (vec2((float(i) + 0.5) / 6.0, (float(j) + 0.5) / 3.0) * 2.0 - 1.0) * TB; vec3 d = vec3(s, 0.6) - p; float r2 = dot(d, d) + 2.0; d /= sqrt(r2); e += max(dot(n, d), 0.0) * max(d.z, 0.0) / r2 * passe(s.x, d) * (1.0 + 0.7 * d.y); }
    e *= ${((ton.w * ton.h) / 18).toFixed(2)};
    vec3 r = enBoite(reflect(normalize(pw - cameraPosition), nw)); float m = 0.0;
    if (r.z > 0.02) { float t = (0.6 - p.z) / r.z; vec2 q = p.xy + r.xy * t; float b = 1.2 + rough * t * 0.42; m = smoothstep(TB.x + b, TB.x - b, abs(q.x)) * smoothstep(TB.y + b, TB.y - b, abs(q.y)) * passe(clamp(q.x, -TB.x, TB.x), r); }
    return uTonL * (alb * (e + 0.05) * 0.45 + spec * m * 0.5); }`;
const dansLeCoffre = (m, key) => eclaire(m, `coffre-${key}`, { fTete: COFFRE, k: " * 0.0", fFin: "reflectedLight.directDiffuse *= 0.0; reflectedLight.directSpecular *= 0.0; reflectedLight.indirectDiffuse *= 0.1; reflectedLight.indirectSpecular *= 0.16; reflectedLight.directDiffuse += coffre(vPW, nW, mix(material.diffuseColor, diffuseColor.rgb, 0.35), material.specularColor, material.roughness);" });

export function buildSalle({ makePersonne, POSES, marche, travail }) {
  const group = new THREE.Group(), R = rng(41), o3 = new THREE.Object3D(), pick = (l) => l[Math.floor(R() * l.length) % l.length], between = (a, b) => a + (b - a) * R();
  void marche; void beton; void clamp01;

  /* ─── matters ─── */
  const SOL = eclaire(beton(0xa09c92, { rough: 0.55, cell: 5, pore: 0, cloud: 0.14, grain: 0.05 }), "sol", {
    fTete: `uniform vec3 uTr; uniform float uLuit, uJoint;`,
    fColor: `if (uJoint > 1.0) { vec2 g = vPW.xz / uJoint, w = fwidth(g), a = abs(fract(g - 0.5) - 0.5) / max(w, vec2(1e-5)); float j = 1.0 - min(min(a.x, a.y) * 0.55, 1.0); vec2 id = floor(g); diffuseColor.rgb *= (1.0 - 0.32 * j * (1.0 - smoothstep(0.2, 0.7, max(w.x, w.y)))) * (0.94 + 0.1 * fract(sin(dot(id, vec2(12.7, 78.2))) * 437.5)); }
      { float q = length((vPW.xz - vec2(${TX}.0, -610.0)) * vec2(1.0, 0.75)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.62, 0.57, 0.49), step(1e-4, uTr.r) * 0.55 * smoothstep(190.0, 20.0, q)); }`,
    fFin: `{ vec3 V = normalize(cameraPosition - vPW), r = reflect(-V, normalize(vec3((mN(vPW * 0.06) - 0.5) * 0.05, 1.0, (mN(vPW * 0.07 + 9.0) - 0.5) * 0.05))); float F = (0.05 + 0.95 * pow(clamp(1.0 - V.y, 0.0, 1.0), 4.0)) * uLuit * (0.7 + 0.6 * mN(vPW * 0.03 + 3.0));
      if (r.y > 0.01) { float t = 250.0 / r.y; vec3 q = vPW + r * t; float b = 9.0 + t * 0.09, a = max(smoothstep(14.0 + b, 14.0 - b, abs(q.x - 200.0)), smoothstep(14.0 + b, 14.0 - b, abs(q.x + 200.0))) * smoothstep(-600.0, -380.0, q.z) * smoothstep(640.0, 600.0, q.z); reflectedLight.directSpecular += uNe * a * F * 0.36; }
      if (r.z < -0.01 && vPW.z > -640.0) { float t = (-640.0 - vPW.z) / r.z; vec2 q = vPW.xy + r.xy * t - vec2(${TX}.0, ${TY}.0); float b = 5.0 + t * 0.06; reflectedLight.directSpecular += uTr * smoothstep(42.0 + b, 42.0 - b, length(q)) * F * 0.9; } }` });
  const MUR_GL = { fTete: "uniform float uBrique;", fColor: "if (uBrique > 0.5) { vec2 b = vPW.xy / vec2(23.0, 7.6); b.x += 0.5 * mod(floor(b.y), 2.0); vec2 w = fwidth(b), a = min(fract(b), 1.0 - fract(b)) * vec2(23.0, 7.6); float j = 1.0 - smoothstep(0.3, 0.9, min(a.x, a.y)); diffuseColor.rgb *= (1.0 - 0.3 * j * (1.0 - smoothstep(0.2, 0.6, max(w.x, w.y)))) * (0.9 + 0.2 * fract(sin(dot(floor(b), vec2(12.9, 78.2))) * 437.5)); }" };
  const MUR = eclaire(platre(0xe8dac0, { cloud: 0.1, cell: 5 }), "mur", MUR_GL);
  const M = {
    plafond: eclaire(platre(0xd6d6d0, { cloud: 0.03 })), montant: eclaire(peint(0x20264f, { rough: 0.42, coat: 0.3 }), "coat"), cadre: eclaire(peint(0x8f8d86, { metal: 0.2 }), "coat"), blanc: eclaire(platre(0xe9e6de)), pin: eclaire(bois(0xd9b57f, { fil: [1, 1, 0.05], cloud: 0.16, grain: 0.18, teinte: [0.86, 0.78, 0.66] })),
    gris: eclaire(acierSombre({ rough: 0.5 })), tuyau: eclaire(matiere(0xb9b7ae, { rough: 0.5, metal: 0.3 })), sombre: eclaire(matiere(0x1c1d1e, { rough: 0.8 })), coin: eclaire(terre(0x8d5a2a)),
  };
  const sols = new Faces().box([-X, X], [-20, 0], [FOND, Z]); pose(group, sols.geo(), SOL, false);
  const plaf = new Faces().box([-X, X], [H, H + 6], [-Z, Z]); pose(group, plaf.geo(), M.plafond, false);
  const corn = new Faces(); for (const s of [-1, 1]) corn.box(s < 0 ? [-X, -X + 26] : [X - 26, X], [H - 7, H], [-Z, Z]); corn.box([-X + 26, X - 26], [H - 7, H], [-Z, -Z + 22]); corn.box([-X + 26, X - 26], [H - 7, H], [Z - 22, Z]); pose(group, corn.geo(), M.plafond, false);

  /* ─── THE LITTLE DOORS: groups of five columns between uprights, their rows aligned ─── */
  const HS = [8, 12, 18], murs = []; let count = 0;
  const rangs = (y0, y1) => { const l = []; let s = 0; for (;;) { const k = pick([0, 0, 0, 1, 1, 2]), left = y1 - y0 - s; if (left < 4) break; const n = HS[k] + 0.6 > left ? (left > 12 ? 1 : 0) : k; l.push(n); s += HS[n] + 0.6; } const f = (y1 - y0) / s; let y = y0; return l.map((k) => { const h = (HS[k] + 0.6) * f, r = { k, y: y + h / 2, f: ((HS[k] + 0.6) * f - 0.6) / HS[k] }; y += h; return r; }); };
  const wave = (x, y, z) => Math.hypot(x - TX, (y - TY) * 0.6, z + Z) / 1700;
  const socle = new Faces(), fut = new Faces();
  /** A wall of boxes: `P(u)` the point at u along it, `yaw` its turn, `hand` the side of the hinges, `groupes` where each group of five starts. */
  function mur(P, yaw, hand, groupes) {
    const cells = [[], [], []];
    for (const u0 of groupes) {
      const mine = yaw === 90 && P(u0)[1] === ton.z - col / 2, rows = mine ? [...rangs(12, ton.y - ton.h / 2 - 0.4), null, ...rangs(ton.y + ton.h / 2 + 0.4, H - 8)] : rangs(12, H - 8);
      for (let c = 0; c < 5; c++) for (const r of rows) { if (!r && c === 0) continue; const q = r ?? { k: 2, y: ton.y, f: ton.h / 18 }, [x, z] = P(u0 + (c + 0.5) * col); cells[q.k].push({ x, y: q.y, z, f: q.f, a: wave(x, q.y, z), r: yaw === 90 && Math.abs(z - ton.z) < 50 && Math.abs(q.y - ton.y) < 44 ? 0.96 : R() * 0.99 }); }
    }
    murs.push({ cells, yaw: yaw * DEG, hand });
  }
  const huit = Array.from({ length: 8 }, (_, i) => -Z + i * 160);
  mur((u) => [-X, u], 90, 1, huit); mur((u) => [X, u], -90, -1, huit); mur((u) => [-X + 20 + u, Z], 180, 1, [0, 160, 320, 480, 640]); mur((u) => [u, -Z], 0, -1, [-416, 264]);
  for (const s of [-1, 1]) { const a = s < 0 ? [-X, -X + 3] : [X - 3, X]; for (const z of huit) fut.box(a, [0, H - 7], [z + 151, z + 159]); socle.box(s < 0 ? [-X - 1, -X + 1] : [X - 1, X + 1], [0, 11.6], [-Z, Z]); }
  for (let i = 0; i < 6; i++) fut.box([-X + (i ? 10 + i * 160 : 0), -X + (i < 5 ? 20 : 20) + i * 160], [0, H - 7], [Z - 3, Z]); socle.box([-X, X], [0, 11.6], [Z - 1, Z + 1]);
  for (const x of [-416, 264]) { socle.box([x, x + 150], [0, 11.6], [-Z - 1, -Z + 1]); fut.box(x < 0 ? [-X, x] : [x + 150, X], [0, H - 7], [-Z - 1, -Z + 3]); }
  // the dark blue upright of the photograph, on the left of the hole; the raw edge of its board shows
  const pb = -Z + 1.6, bx = TX - 3.18 - ((VPX - 57) / F_PX) * (D_MUR - 1.6); fut.box([-266, bx], [0, H - 7], [-Z - 1, pb]); fut.box([256, 264], [0, H - 7], [-Z - 1, -Z + 3]); pose(group, new Faces().box([bx, bx + 0.9], [0, H - 7], [-Z - 1, -Z + 0.5]).geo(), M.coin, false);
  pose(group, socle.geo(), M.cadre); pose(group, fut.geo(), M.montant);

  const PORTE = eclaire(peint(0xcac5b8, { metal: 0.25, rough: 0.42 }), "porte", {
    vTete: `${OUVRE}\nattribute float aP; varying float vPart, vHas; varying vec2 vLoc;`,
    vNormal: "float ouvA = oA(); objectNormal = oN(objectNormal, ouvA);", vBegin: "vPart = aP; vHas = aO.y; vLoc = position.xy; transformed = cache(instanceMatrix[3].xyz) ? vec3(0.0) : oP(transformed, ouvA);",
    fTete: "varying float vPart, vHas; varying vec2 vLoc;",
    fColor: "if (vPart > 3.5) { vec2 g = vec2((vLoc.x) * 1.7, vLoc.y); float k = floor(g.x), on = step(0.25, fract(g.x)) * step(0.35, fract(sin(k * 12.9 + vHas * 78.0) * 437.5)); diffuseColor.rgb = mix(vec3(0.62, 0.6, 0.54), vec3(0.1), on * 0.75); } else if (vPart > 2.5) diffuseColor.rgb = vec3(0.17, 0.17, 0.165); else if (vPart > 1.5) diffuseColor.rgb = vec3(0.012); else if (vPart > 0.5) diffuseColor.rgb = vec3(0.5, 0.31, 0.09); else diffuseColor.rgb *= 0.93 + 0.12 * fract(vHas * 97.0);",
    fRough: "if (vPart > 0.5 && vPart < 1.5) roughnessFactor = 0.5; else if (vPart > 2.5 && vPart < 3.5) roughnessFactor = 0.6;", fMetal: "if (vPart > 0.5 && vPart < 1.5) metalnessFactor = 0.5;" });
  const NICHE = eclaire(peint(0xb9b8af, { metal: 0.1, rough: 0.6 }), "niche", {
    vTete: `${OUVRE}\nattribute float aP; varying vec3 vNi, vNm; varying float vPart;`, vBegin: "vPart = aP; vNi = position; vNm = normalize(instanceMatrix[2].xyz); if (cache(instanceMatrix[3].xyz)) transformed = vec3(0.0);", fTete: "varying vec3 vNi, vNm; varying float vPart;", fColor: "if (vPart > 0.5) diffuseColor.rgb *= 0.42;",
    fAvant: "float ni = vPart > 0.5 ? 1.0 : mix(0.1, 1.0, exp(vNi.z * 48.0 / 15.0)) * (0.8 + 0.4 * (0.5 - vNi.y)); if (vPart < 0.5) { nW = vNm; reflectedLight.directDiffuse *= 0.35; reflectedLight.directSpecular *= 0.0; } reflectedLight.directDiffuse *= ni; reflectedLight.indirectDiffuse *= ni; reflectedLight.indirectSpecular *= ni * 0.4;", k: " * ni" });
  const BAC = eclaire(peint(0xb9bbb5, { metal: 0.1, rough: 0.55 }), "bac", { vTete: `${OUVRE}\nattribute float aP; varying float vPart;`, vBegin: "{ float s = oS(oU()); vPart = aP; transformed.z += s * s * step(0.12, fr(29.0)) * (8.0 + 24.0 * fr(61.0)); if (cache(instanceMatrix[3].xyz) || s < 0.02) transformed = vec3(0.0); }", fTete: "varying float vPart;", fColor: "if (vPart > 0.5) diffuseColor.rgb = vec3(0.62, 0.58, 0.46);" });
  const D_PORTE = ombre(OUVRE, "transformed = cache(instanceMatrix[3].xyz) ? vec3(0.0) : oP(transformed, oA());"), D_BAC = ombre(OUVRE, "{ float s = oS(oU()); transformed.z += s * s * step(0.12, fr(29.0)) * (8.0 + 24.0 * fr(61.0)); if (cache(instanceMatrix[3].xyz) || s < 0.02) transformed = vec3(0.0); }");
  const gPorte = (h, s) => { const q = new Faces(), w = HW, l = -s * (w - 5.2), b = h / 2; q.box([-w, w], [-b, b], [-0.1, 1.5], 0, 0.45); q.disc(l, 0, 1.5, 1.9, 0.45, 9, 1); for (const e of [-0.75, 0.75]) q.quad([l + e - 0.22, -0.8, 1.97], [l + e + 0.22, -0.8, 1.97], [l + e + 0.22, 0.8, 1.97], [l + e - 0.22, 0.8, 1.97], 2); q.quad([s * 2 - 2.4, -0.8, 1.52], [s * 2 + 2.4, -0.8, 1.52], [s * 2 + 2.4, 0.8, 1.52], [s * 2 - 2.4, 0.8, 1.52], 4); q.box([l - 1.7, l + 1.7], [-b + 1.4, b - 1.4], [-1.5, -0.1], 3); q.box([l - s * 2.9 - 0.8, l - s * 2.9 + 0.8], [-1.1, 1.1], [-1.4, -0.4], 3); return q.geo(); };
  const gNiche = (() => { const q = new Faces(), a = 0.47, b = 0.45, A = [-a, -b], B = [a, -b], C = [a, b], D = [-a, b], z = (p, k) => [p[0], p[1], k], O = [[-0.5, -0.5], [0.5, -0.5], [0.5, 0.5], [-0.5, 0.5]], I = [A, B, C, D]; q.quad(z(A, -1), z(B, -1), z(C, -1), z(D, -1)); for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; q.quad(z(I[i], 0), z(I[j], 0), z(I[j], -1), z(I[i], -1)); q.quad(z(O[i], 0), z(O[j], 0), z(I[j], 0), z(I[i], 0), 1); } return q.geo(); })();
  const gBac = (w, d) => { const q = new Faces(), e = 0.7, a = w / 2; q.box([-a, a], [0, 1], [-d, 0], 0); const p = []; for (let i = 0; i < q.p.length; i += 18) p.push(i); // the top face is opened below
    const g = new Faces(), O = [[-a, -d], [a, -d], [a, 0], [-a, 0]], I = [[-a + e, -d + e], [a - e, -d + e], [a - e, -e], [-a + e, -e]], v = (c, y) => [c[0], y, c[1]];
    g.quad(v(O[0], 0), v(O[1], 0), v(O[2], 0), v(O[3], 0)); g.quad(v(I[3], 0.08), v(I[2], 0.08), v(I[1], 0.08), v(I[0], 0.08)); for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; g.quad(v(O[j], 0), v(O[i], 0), v(O[i], 1), v(O[j], 1)); g.quad(v(I[i], 0.08), v(I[j], 0.08), v(I[j], 1), v(I[i], 1)); g.quad(v(O[i], 1), v(I[i], 1), v(I[j], 1), v(O[j], 1), 1); } return g.geo(); };
  const inst = (geo, mat, n, cast, depth) => { const m = new THREE.InstancedMesh(geo, mat, n); m.castShadow = cast; m.receiveShadow = true; if (depth) m.customDepthMaterial = depth; group.add(m); return m; };
  const bacs = []; // where trays can fly from
  for (const { cells, yaw, hand } of murs) {
    const all = cells.flat(), ni = inst(gNiche, NICHE, all.length, false), nO = new Float32Array(all.length * 3); count += all.length;
    all.forEach((c, i) => { o3.position.set(c.x, c.y, c.z); o3.rotation.set(0, yaw, 0); o3.translateZ(-0.4); o3.scale.set(col, HS[cells[0].includes(c) ? 0 : cells[1].includes(c) ? 1 : 2] * c.f + 0.6, 48); o3.updateMatrix(); ni.setMatrixAt(i, o3.matrix); nO.set([c.a, c.r, hand], i * 3); });
    ni.geometry = gNiche.clone(); ni.geometry.setAttribute("aO", new THREE.InstancedBufferAttribute(nO, 3)); o3.scale.set(1, 1, 1); const tires = [];
    cells.forEach((list, k) => { if (!list.length) return; const g = gPorte(HS[k], hand), im = inst(g, PORTE, list.length, true, D_PORTE), a = new Float32Array(list.length * 3);
      list.forEach((c, i) => { o3.position.set(c.x, c.y, c.z); o3.rotation.set(0, yaw, 0); o3.scale.set(1, c.f, 1); o3.updateMatrix(); im.setMatrixAt(i, o3.matrix); a.set([c.a, c.r, hand], i * 3); if (R() < 0.34) tires.push({ ...c, h: HS[k] * c.f }); if (R() < 0.3) bacs.push({ ...c, h: HS[k], yaw }); });
      g.setAttribute("aO", new THREE.InstancedBufferAttribute(a, 3)); });
    const gb = gBac(26, 44), tm = inst(gb, BAC, tires.length, true, D_BAC), ta = new Float32Array(tires.length * 3); tires.forEach((c, i) => { o3.position.set(c.x, c.y - c.h / 2 + 0.8, c.z); o3.rotation.set(0, yaw, 0); o3.translateZ(-1.5); o3.scale.set(1, c.h * 0.72, 1); o3.updateMatrix(); tm.setMatrixAt(i, o3.matrix); ta.set([c.a, c.r, hand], i * 3); }); gb.setAttribute("aO", new THREE.InstancedBufferAttribute(ta, 3)); o3.scale.set(1, 1, 1);
  }

  /* ─── THE END WALL, and the hole traced on the photograph ─── */
  const bord = (() => { // the torn edge: the traced points, broken again between them
    const P = DECHIRE.map(([a, b]) => photo(a, b)).reverse(), l = []; let n = 0; for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length], d = Math.hypot(b[0] - a[0], b[1] - a[1]), k = Math.max(1, Math.round(d / 0.85)); for (let j = 0; j < k; j++, n++) { const t = j / k, e = j ? (vn(n * 0.71, 3.3) - 0.5) * 1.5 : 0, x = a[0] + (b[0] - a[0]) * t - ((b[1] - a[1]) / d) * e, y = a[1] + (b[1] - a[1]) * t + ((b[0] - a[0]) / d) * e, q = Math.hypot(x - TX, y - TY), m = Math.max(1, (TR + 0.7) / q); l.push([TX + (x - TX) * m, TY + (y - TY) * m]); } } return l; })();
  const bordArch = Array.from({ length: 220 }, (_, i) => { const a = (i / 220) * 6.28319, q = TR + 1.5 + 13 * Math.pow(vn(Math.cos(a) * 2.2 + 9, Math.sin(a) * 2.2 + 4), 2.2) + 2.4 * vn(i * 0.9, 1); return [TX + q * Math.cos(a), TY + q * Math.sin(a)]; });
  const rimZ = (a) => RIM + (vn(Math.cos(a) * 3 + 5, Math.sin(a) * 3 + 5) - 0.5) * 2.4;
  const trouve = new THREE.Group(); group.add(trouve);
  const V2 = (l) => l.map((p) => new THREE.Vector2(p[0], p[1])), rect = (x0, x1, y0, y1) => V2([[x0, y0], [x1, y0], [x1, y1], [x0, y1]]);
  const face = (shape, z, flip, uvBox) => { const g = new THREE.ShapeGeometry(shape); const p = g.attributes.position, uv = g.attributes.uv, [x0, x1, y0, y1] = uvBox; for (let i = 0; i < p.count; i++) { p.setZ(i, z); uv.setXY(i, (p.getX(i) - x0) / (x1 - x0), (p.getY(i) - y0) / (y1 - y0)); } if (flip) { const ix = g.index.array; for (let i = 0; i < ix.length; i += 3) { const t = ix[i]; ix[i] = ix[i + 1]; ix[i + 1] = t; } for (let i = 0; i < p.count; i++) g.attributes.normal.setXYZ(i, 0, 0, -1); } return g; };
  // the painted wall round the hole carries its stains, its runs, its scratches (as on the print)
  const ZONE = [-236, -10, 0, H], CX = 1024, CY = 1024, cm = (x, y) => [((x - ZONE[0]) / (ZONE[1] - ZONE[0])) * CX, (1 - (y - ZONE[2]) / (ZONE[3] - ZONE[2])) * CY], px = (a, b) => cm(...photo(a, b));
  const taches = toile(CX, CY, (c) => {
    c.fillStyle = "#fff"; c.fillRect(0, 0, CX, CY); const q = rng(77);
    const flou = (a, b, r, t, sy = 1) => { const [x, y] = px(a, b); c.save(); c.translate(x, y); c.scale(1, sy); const g = c.createRadialGradient(0, 0, 0, 0, 0, r); g.addColorStop(0, t); g.addColorStop(1, t.replace(/[\d.]+\)$/, "0)")); c.fillStyle = g; c.fillRect(-r, -r, 2 * r, 2 * r); c.restore(); };
    for (const [a, b, r, k, s] of [[250, 240, 46, 0.3, 2.6], [215, 330, 30, 0.2, 3.2], [960, 440, 34, 0.24, 2.6], [1000, 180, 60, 0.12, 2], [790, 720, 54, 0.26, 2.2], [240, 690, 60, 0.3, 1.5], [860, 660, 70, 0.14, 1.4], [330, 760, 40, 0.24, 2], [120, 420, 50, 0.13, 3], [1060, 640, 60, 0.13, 2]]) flou(a, b, r, `rgba(176,124,58,${k})`, s);
    for (let i = 0; i < 90; i++) flou(-60 + q() * 1300, -100 + q() * 1200, 14 + q() * 60, `rgba(${q() < 0.6 ? "150,118,74" : "110,104,96"},${0.03 + q() * 0.06})`, 0.7 + q() * 1.4);
    for (let i = 0; i < 26; i++) { const a = q() < 0.6 ? 205 + q() * 90 : 760 + q() * 260, b = 180 + q() * 460, l = 60 + q() * 170, [x, y] = px(a, b), g = c.createLinearGradient(0, y, 0, y + l); g.addColorStop(0, "rgba(168,112,48,0)"); g.addColorStop(0.25, `rgba(168,112,48,${0.03 + q() * 0.06})`); g.addColorStop(1, "rgba(168,112,48,0)"); c.fillStyle = g; c.fillRect(x, y, 5 + q() * 12, l); }
    const raye = (l, w, k) => { c.lineCap = "round"; for (const [dx, t] of [[1.1, `rgba(120,96,64,${0.5 * k})`], [0, `rgba(255,255,255,${0.95 * k})`]]) { c.strokeStyle = t; c.lineWidth = w; c.beginPath(); l.forEach((p, i) => { const [x, y] = px(...p); if (i) c.lineTo(x + dx, y + dx); else c.moveTo(x + dx, y + dx); }); c.stroke(); } };
    raye([[60, 768], [95, 738], [130, 712], [178, 672], [186, 640], [180, 585], [166, 532]], 1.5, 0.9); raye([[118, 543], [140, 528], [172, 520], [212, 516]], 1.3, 0.9); raye([[880, 415], [905, 416], [930, 424]], 1.6, 0.7); raye([[985, 700], [1060, 708], [1140, 728]], 1.6, 0.8); raye([[935, 738], [1005, 748]], 1.4, 0.7); raye([[915, 690], [980, 668]], 1.4, 0.6);
    for (let i = 0; i < 34; i++) { const a = 60 + q() * 1200, b = q() * 900, t = q() * 6, l = 4 + q() * 26; raye([[a, b], [a + Math.cos(t) * l, b + Math.sin(t) * l]], 1.2, 0.35 + q() * 0.4); }
    // the flaked edge beside the blue upright
    for (let i = 0; i < 420; i++) { const [x, y] = px(62 + Math.pow(q(), 2) * 44, -120 + q() * 1300); c.fillStyle = q() < 0.5 ? "rgba(150,122,84,.5)" : "rgba(255,255,250,.6)"; c.beginPath(); c.ellipse(x, y, 0.4 + q() * 1.5, 0.7 + q() * 3.4, q() - 0.5, 0, 7); c.fill(); }
  });
  const MURT = eclaire(platre(0xe8dac0, { cloud: 0.1, cell: 5, map: taches }), "mur-map", MUR_GL);
  const autour = new THREE.Shape(rect(...ZONE)); autour.holes.push(new THREE.Path(V2(bord))); pose(group, face(autour, -Z, false, ZONE), MURT);
  const bouche = pose(group, face(new THREE.Shape(V2(bord)), -Z, false, ZONE), MURT); // the wall whole: the same plaster, the same edge
  const reste = [new THREE.Shape(rect(ZONE[1], X, 0, H)), new THREE.Shape(rect(-X, ZONE[0], 0, H))]; reste[0].holes.push(new THREE.Path(rect(DX - 80, DX + 80, 1, 218))); reste[0].holes.push(new THREE.Path(rect(264, 414, 11.6, H - 8))); reste[1].holes.push(new THREE.Path(rect(-416, -266, 11.6, H - 8))); for (const s of reste) pose(group, face(s, -Z, false, ZONE), MUR);

  const CASSE = eclaire(betonCoupe(0xffffff, { grain: 0.3, cell: 0.9, cloud: 0.12 }), "casse", ROCHE(1.5)); CASSE.vertexColors = true;
  /** The torn crater: from the plaster's edge down to the bore. s = +1 the room's side, −1 the archives'. */
  function cratere(edge, zw, s, tint) {
    const J = 11, n = edge.length, p = [], c = [], ix = [], larges = []; let last = Math.atan2(edge[0][1] - TY, edge[0][0] - TX);
    for (let i = 0; i <= n; i++) { const [ox, oy] = edge[i % n]; let a = Math.atan2(oy - TY, ox - TX); while (a - last > Math.PI) a -= 2 * Math.PI; while (a - last < -Math.PI) a += 2 * Math.PI; last = a; const ixx = TX + TR * Math.cos(a), iy = TY + TR * Math.sin(a), large = Math.hypot(ox - ixx, oy - iy); larges.push(large);
      for (let j = 0; j <= J; j++) { const t = j === J ? 1 : j === J - 1 ? 0.985 : j / (J - 1) * 0.96, x = ixx + (ox - ixx) * t, y = iy + (oy - iy) * t, m = Math.min(1, large / 7) * Math.pow(Math.sin(Math.PI * Math.min(1, t * 1.02)), 0.6), f = fbm(x * 0.16, y * 0.16, 2), g = fbm(x * 0.55 + 4, y * 0.55, 7); const deep = j === J ? 0 : 1.5 + (rimZ(a) - 1.5) * (1 - Math.pow(t, 2.6)) + m * ((f - 0.5) * 7 + (g - 0.5) * 4.6);
        p.push(x, y, zw - s * Math.max(j === J ? 0 : 0.7, deep)); const h = vn(x * 0.33 + 20, y * 0.33), e = (j >= J - 1 ? 0.5 : 0.75 + 0.5 * (1 - (deep - 1) / 6)) * (0.8 + 0.4 * g), w = h < 0.45 ? [0.4, 0.265, 0.13] : h < 0.7 ? [0.29, 0.215, 0.135] : [0.47, 0.34, 0.19]; if (s > 0 && j === J) c.push(0.86, 0.8, 0.68); else if (s < 0 && j === J) c.push(0.2, 0.17, 0.13); else c.push(w[0] * e * tint, w[1] * e * tint, w[2] * e * tint); }
      if (i < n) for (let j = 0; j < J; j++) { const a0 = i * (J + 1) + j, b0 = a0 + J + 1; if (s > 0) ix.push(a0, a0 + 1, b0, b0, a0 + 1, b0 + 1); else ix.push(a0, b0, a0 + 1, b0, b0 + 1, a0 + 1); } }
    const g = new THREE.BufferGeometry(); g.userData.larges = larges; g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); g.setAttribute("color", new THREE.Float32BufferAttribute(c, 3)); g.setIndex(ix); g.computeVertexNormals();
    // the edges run clockwise or not: the face must look out of the wall
    if (g.attributes.normal.getZ(Math.floor(p.length / 6)) * s < 0) { for (let i = 0; i < ix.length; i += 3) { const t = ix[i]; ix[i] = ix[i + 1]; ix[i + 1] = t; } g.setIndex(ix); g.computeVertexNormals(); } return g;
  }
  const gc = cratere(bord, -Z, 1, 1), ga = cratere(bordArch, -Z - EP, -1, 0.5); pose(trouve, gc, CASSE, false); pose(trouve, ga, CASSE, false);
  // the bore: round, smooth, its rings, a few grooves, pale where it is dry
  const ALESE = eclaire(matiere(0xffffff, { rough: 0.58, env: 0.16, cell: 0.55, cloud: 0.06, grain: 0.3, rugo: 0.8, fil: [0.05, 0.05, 1] }), "alese"); ALESE.vertexColors = true;
  const NA = 200, NZ = 46, bp = [], bc = [], bi = [], raies = [[-88, 30, 52], [-46, 32, 42], [-14, 6, 24], [92, 4, 24], [128, 2, 26]];
  for (let i = 0; i <= NA; i++) { const a = (i / NA) * 6.28319, sn = Math.sin(a), cs = Math.cos(a), z0 = rimZ(a) - 0.4, z1 = EP - rimZ(a) + 0.4;
    for (let j = 0; j <= NZ; j++) { const s = z0 + ((z1 - z0) * j) / NZ, ring = 0.7 + 0.32 * vn(s * 0.5, cs * 3.4 + 5, sn * 3.4) + 0.28 * vn(s * 2.6, cs * 5 + 5, sn * 5), r = TR + (vn(s * 0.5, 2) - 0.5) * 0.1; bp.push(TX + r * cs, TY + r * sn, -Z - s);
      const sec = ss(33, 7, s + 14 * (vn(cs * 2.2 + 3, sn * 2.2, s * 0.05) - 0.5)) * ss(0.35, -0.55, sn + 0.25 * cs), haut = ss(-0.1, 0.7, sn); const tache = 0.5 + 0.75 * fbm(cs * 2.6 + 4, sn * 2.6 + 4, s * 0.09); let q = [0.075 + 0.055 * haut, 0.092 + 0.018 * haut, 0.112 - 0.055 * haut].map((v) => v * tache); q = q.map((v, k) => (v + ([0.5, 0.41, 0.29][k] - v) * sec) * ring); const g = (a / DEG + 180) % 360 - 180; for (const [w, u, v] of raies) if (Math.abs(g - w) < 1 && s > u && s < v) q = q.map((k) => k * 0.4); bc.push(...q); }
    if (i < NA) for (let j = 0; j < NZ; j++) { const a0 = i * (NZ + 1) + j, b0 = a0 + NZ + 1; bi.push(a0, a0 + 1, b0, b0, a0 + 1, b0 + 1); } }
  const gBore = new THREE.BufferGeometry(); gBore.setAttribute("position", new THREE.Float32BufferAttribute(bp, 3)); gBore.setAttribute("color", new THREE.Float32BufferAttribute(bc, 3)); gBore.setIndex(bi); gBore.computeVertexNormals(); { const n = gBore.attributes.normal; if (n.getX(10) > 0) { for (let i = 0; i < bi.length; i += 3) { const t = bi[i]; bi[i] = bi[i + 1]; bi[i + 1] = t; } gBore.setIndex(bi); gBore.computeVertexNormals(); } } // it looks at its axis
  pose(trouve, gBore, ALESE, false);
  // the pebbles of the concrete, half sunk in the crater; the crumbs of yellow foam
  const GALET = eclaire(matiere(0xffffff, { rough: 0.72, cell: 0.7, cloud: 0.12, grain: 0.14 }), "galet"), galets = [], K = new THREE.Color();
  for (const [g, s, n] of [[gc, 1, 260], [ga, -1, 60]]) { const p = g.attributes.position; for (let i = 0; i < n; i++) { const k = Math.floor(R() * p.count); if (k % 12 > 8 || k % 12 < 2 || g.userData.larges[Math.floor(k / 12)] < 6) continue; const r = 0.3 + Math.pow(R(), 2.6) * 1.35; galets.push([p.getX(k), p.getY(k), p.getZ(k) - s * r * 0.5, r, pick([0x8f7348, 0x7a7063, 0xa89878, 0x5f5344, 0x94683a, 0x6b4a34, 0xb3a588, 0x857a66])]); } }
  for (const [a, b, w] of [[522, 702, 3], [578, 720, 3.2], [430, 672, 2]]) for (let i = 0; i < 44; i++) { const [x, y] = photo(a, b), t = R() * 6.28, q = Math.sqrt(R()) * w; galets.push([x + q * Math.cos(t), y + q * Math.sin(t), -Z - 1.6 + R() * 1.2, 0.14 + R() * 0.34, pick([0xa89d4a, 0x8f8640, 0xb5aa5e])]); }
  const im = inst(new THREE.IcosahedronGeometry(1, 1), GALET, galets.length, false); galets.forEach(([x, y, z, r, c], i) => { o3.position.set(x, y, z); o3.rotation.set(R() * 6, R() * 6, R() * 6); o3.scale.set(r, r * between(0.6, 1), r * between(0.55, 0.9)); o3.updateMatrix(); im.setMatrixAt(i, o3.matrix); im.setColorAt(i, K.set(c)); }); trouve.add(im); o3.scale.set(1, 1, 1);
  // elsewhere than in Gelsenkirchen, what is behind the hole is earth
  const galerie = pose(group, new THREE.BoxGeometry(170, 170, 300), Object.assign(eclaire(terre(0x5d4833)), { side: THREE.BackSide }), false); galerie.position.set(TX, TY - 6, -Z - EP - 149.5);

  /* ─── THE ARCHIVES: pale wood, boxes, paper; warmer and brighter than the room ─── */
  const arch = new THREE.Group(); group.add(arch); const zb = -Z - EP;
  const DOS = eclaire(platre(0x6d6252, { cloud: 0.2, cell: 5 })); const dosMur = new THREE.Shape(rect(-X, 20, 0, H)); dosMur.holes.push(new THREE.Path(V2(bordArch))); pose(arch, face(dosMur, zb, true, ZONE), DOS); const boucheArch = pose(arch, face(new THREE.Shape(V2(bordArch)), zb, true, ZONE), DOS);
  const aw = new Faces(); aw.box([20, 34], [0, H], [FOND, zb]); aw.box([-X - 14, -X], [0, H], [FOND, zb]); aw.box([-X, 34], [0, H], [FOND - 14, FOND]); aw.box([-X, 34], [H, H + 6], [FOND, zb]); pose(arch, aw.geo(), M.blanc, false);
  const rayons = new THREE.Group(); rayons.position.set(TX, 0, zb); rayons.rotation.y = -3.4 * DEG; arch.add(rayons); // the rows of the photograph are not square to the wall
  const pin = new Faces(), rangees = [[-66, -112, -34, -770], [84, 128, -190, -420], [84, 128, -500, -1000]], livres = []; // [face, back, from, to], in the frame of the hole
  for (const [f, b, z0, z1] of rangees) {
    const n = Math.round((z0 - z1) / 92), pas = (z0 - z1) / n, s = Math.sign(b - f), xs = [Math.min(f, b), Math.max(f, b)];
    for (let i = 0; i <= n; i++) for (const x of [f, b - s * 5]) pin.box([Math.min(x, x + s * 5), Math.max(x, x + s * 5)], [0, 236], [z0 - i * pas - 2.5, z0 - i * pas + 2.5]);
    for (let l = 0; l < 7; l++) { const y = 8 + l * 37; pin.box(xs, [y, y + 2.4], [z1, z0]); pin.box(s > 0 ? [f - 0.8, f + 1.4] : [f - 1.4, f + 0.8], [y - 1.4, y + 2.6], [z1, z0]); if (l === 6) continue;
      for (let i = 0; i < n; i++) { let u = 5; while (u < pas - 12) { const k = R(), gros = k < 0.66, w = gros ? between(16, 32) : between(6, 11), h = gros ? between(10, 27) : between(20, 29), d = gros ? 36 : between(24, 32); if (u + w > pas - 4) break; if (R() < 0.95) livres.push([f + s * (d / 2 + between(1, 7)), y + 2.4 + h / 2, z0 - i * pas - u - w / 2, d, h, w * 0.94, gros ? pick([0x8b949b, 0x9aa3a6, 0x757f87, 0xb9b3a2, 0xb08a58]) : pick([0xe4e1d6, 0xc9d0c0, 0xd8d6cc, 0xb8c2b4, 0xc3cbbd, 0xe9e6dc, 0x9c4438, 0x6f7d88]), gros ? 0 : between(-0.05, 0.09)]); u += w + (gros ? 1.5 : 0.6); } } } }
  // on the floor: what was pulled down
  for (let i = 0; i < 210; i++) { const z = -150 - R() * 640, x = -56 + Math.pow(R(), 1.6) * 130, flat = R() < 0.88, e = flat ? 0.4 + Math.pow(R(), 2) * 5 : between(10, 18); livres.push([x, e / 2 + (flat ? R() * 3 : 0), z, flat ? between(20, 31) : 30, e, between(15, 24), pick([0xe9e6dc, 0xe9e6dc, 0xd8d6cc, 0x8b949b, 0xc9d0c0, 0xc79a45, 0x9c4438, 0xb08a58, 0x6a7580]), R() * 3]); }
  for (let i = 0; i < 9; i++) livres.push([between(-10, 70), 15 + (i % 3 === 2 ? 30 : 0), -860 - R() * 130, 38, 30, 34, pick([0xe4e1d6, 0xb98f58, 0xc99c62]), R() * 0.5]);
  pose(rayons, pin.geo(), M.pin); const li = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), eclaire(papier(0xffffff, { cloud: 0.06 }), "galet"), livres.length); li.castShadow = li.receiveShadow = true; livres.forEach(([x, y, z, a, b, c, t, r], i) => { o3.position.set(x, y, z); o3.rotation.set(0, r > 0.1 ? r : 0, r > 0.1 ? 0 : r); o3.scale.set(a, b, c); o3.updateMatrix(); li.setMatrixAt(i, o3.matrix); li.setColorAt(i, K.set(t)); }); rayons.add(li); o3.scale.set(1, 1, 1);
  for (const [x, y, r] of [[34, 236, 5], [48, 240, 3.4]]) mesh(rayons, new THREE.CylinderGeometry(r, r, 1000, 14), M.tuyau, x, y, -540, 90 * DEG).castShadow = false;
  const tube = lueur(0xfff3dc, 2.2); for (let i = 0; i < 5; i++) mesh(arch, new THREE.BoxGeometry(9, 4, 120), tube, -157, H - 6, -880 - i * 200);

  /* ─── YOUR BOX. Its frame: z out of the wall (+x), x toward the hole (−z); the hinge is on the hole's side ─── */
  const moi = new THREE.Group(); moi.position.set(ton.x, ton.y, ton.z); moi.rotation.y = 90 * DEG; group.add(moi); const w = ton.w / 2, h = ton.h / 2, p = ton.prof;
  const TOLE = dansLeCoffre(matiere(0xc2c4c0, { rough: 0.4, metal: 0.5, cell: 0.5, grain: 0.16, cloud: 0.06, rugo: 0.4, fil: [1, 1, 0.04] }), "tole"), coque = new Faces();
  { const e = 0.6, z = -p, a = [-w, -h], b = [w, -h], c = [w, h], d = [-w, h], at = (q, k) => [q[0], q[1], k], L = [a, b, c, d], q = [[-w + e, -h + e], [w - e, -h + e], [w - e, h - e], [-w + e, h - e]]; coque.quad(at(q[0], z), at(q[1], z), at(q[2], z), at(q[3], z)); for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; coque.quad(at(q[i], -0.3), at(q[j], -0.3), at(q[j], z), at(q[i], z)); coque.quad(at(L[i], 0.2), at(L[j], 0.2), at(q[j], -0.3), at(q[i], -0.3)); } for (const x of [-w + 0.62, w - 0.62]) coque.box(x < 0 ? [x, x + 0.5] : [x - 0.5, x], [-h + 3, -h + 3.9], [-p + 1, -3]); }
  const tole = pose(moi, coque.geo(), TOLE, false); for (const x of [-w + 0.6, w - 0.6]) for (const y of [-5.4, 0.6, 6.4]) { const r = mesh(moi, new THREE.SphereGeometry(0.42, 14, 8), TOLE, x, y, -2.6); r.scale.x = 0.45; r.castShadow = false; } tole.receiveShadow = false;
  const gond = new THREE.Group(); gond.position.set(w, 0, 0); moi.add(gond); const FEUILLE = eclaire(peint(0xcac5b8, { metal: 0.25, rough: 0.4 }), "coat"), REVERS = eclaire(acierSombre({ rough: 0.46 }), "revers"), LAITON = eclaire(laiton(), "laiton"), revers0 = new THREE.Color(0x777c7e);
  mesh(gond, box(ton.w - 0.6, ton.h - 0.5, 1.5, 0.35, 3), FEUILLE, -w, 0, 0.85); mesh(gond, box(ton.w - 2.4, ton.h - 2.2, 0.5, 0.2, 2), REVERS, -w, 0, -0.05); mesh(gond, box(6.4, ton.h - 5, 1.5, 0.3, 2), REVERS, -2 * w + 6, 0, -0.9); mesh(gond, box(2.6, 2.4, 1, 0.25, 2), LAITON, -2 * w + 2.4, 0, -0.9); for (const y of [-6, 6]) mesh(gond, cyl(0.55, 3.4, 0.1, 18), LAITON, 0, y, 1);
  mesh(gond, cyl(2.5, 0.7, 0.16, 44), LAITON, -2 * w + 6.4, 0, 1.95, 90 * DEG); mesh(gond, cyl(1.9, 0.5, 0.1, 40), LAITON, -2 * w + 6.4, 0, 2.3, 90 * DEG); for (const e of [-0.8, 0.8]) { mesh(gond, new THREE.CylinderGeometry(0.3, 0.3, 0.1, 14), M.sombre, -2 * w + 6.4 + e, 0.35, 2.56, 90 * DEG); mesh(gond, new THREE.BoxGeometry(0.22, 0.95, 0.1), M.sombre, -2 * w + 6.4 + e, -0.2, 2.56); }
  const numero = toile(256, 96, (c, a, b) => { c.fillStyle = "#cfc6ad"; c.fillRect(0, 0, a, b); c.fillStyle = "#26221c"; c.font = "600 66px 'Barlow Condensed', sans-serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.letterSpacing = "8px"; c.fillText("2417", a / 2, b / 2 + 4); });
  mesh(gond, new THREE.PlaneGeometry(6.4, 2.4), eclaire(matiere(0xffffff, { rough: 0.45, metal: 0.3, map: numero }), "plaque"), -w + 2.4, 0, 1.64).castShadow = false;
  // what you keep there
  const tresor = new THREE.Group(); moi.add(tresor); const fl = -h + 0.62, obj = (m, k) => dansLeCoffre(m, k), VELOURS = obj(tissu(0x96283a, { rough: 0.9 }), "mat"), OR = obj(matiere(0xe0ac4e, { rough: 0.2, metal: 0.8, cell: 0.4, grain: 0.03, cloud: 0.03 }), "mat"), ACIER = obj(matiere(0xc9ccce, { rough: 0.22, metal: 0.8, grain: 0.03 }), "mat"), CUIR = obj(matiere(0x53331f, { rough: 0.6, cell: 0.4, grain: 0.2 }), "mat");
  const ecrin = new THREE.Group(); ecrin.position.set(-8.6, fl, -9.5); ecrin.rotation.y = 9 * DEG; tresor.add(ecrin); mesh(ecrin, box(10.4, 3.1, 7.4, 0.5, 3), VELOURS, 0, 1.55, 0); mesh(ecrin, box(10.4, 1.7, 7.4, 0.5, 3), VELOURS, 0, 4.05, 0); mesh(ecrin, box(10.1, 0.18, 7.1, 0.05, 1), OR, 0, 3.16, 0); for (const z of [-3.75, 3.75]) mesh(ecrin, box(1.5, 1.3, 0.3, 0.1, 2), OR, 0, 3.1, z);
  const bague = mesh(tresor, new THREE.TorusGeometry(1.02, 0.17, 14, 60), OR, 3.4, fl + 0.55, -20, 64 * DEG, 0, 24 * DEG); bague.scale.z = 1.7;
  const image = (seed) => toile(420, 300, (c, a, b) => { const q = rng(seed), g = c.createLinearGradient(0, 0, 0, b); g.addColorStop(0, "#e9cf9c"); g.addColorStop(0.55, "#f3dfb4"); g.addColorStop(0.56, "#8d8a72"); g.addColorStop(0.75, "#c9a878"); g.addColorStop(1, "#b08a5c"); c.fillStyle = "#f4ecda"; c.fillRect(0, 0, a, b); c.fillStyle = g; c.fillRect(16, 16, a - 32, b - 32); c.fillStyle = "rgba(255,248,220,.8)"; c.beginPath(); c.arc(seed > 5 ? 310 : 110, 74, 22, 0, 7); c.fill();
    for (const [x, t, k] of seed > 5 ? [[190, 1, 0], [236, 0.92, 1], [272, 0.58, 0]] : [[210, 1.02, 1], [262, 0.62, 0]]) { const y = 268, H2 = 150 * t; c.fillStyle = `rgb(${62 + k * 34},${46 + k * 16},${38 + k * 8})`; c.beginPath(); c.arc(x, y - H2 + 12 * t, 12 * t, 0, 7); c.fill(); c.beginPath(); c.moveTo(x - 9 * t, y - H2 + 26 * t); c.lineTo(x + 9 * t, y - H2 + 26 * t); c.lineTo(x + (k ? 25 : 16) * t, y - 46 * t); c.lineTo(x - (k ? 25 : 16) * t, y - 46 * t); c.fill(); c.fillRect(x - 11 * t, y - 48 * t, 8 * t, 48 * t); c.fillRect(x + 3 * t, y - 48 * t, 8 * t, 48 * t); } for (let i = 0; i < 40; i++) { c.fillStyle = "rgba(255,240,210,.12)"; c.fillRect(16 + q() * (a - 32), 170 + q() * 110, 20 + q() * 40, 1.5); } });
  const tirage = (seed, x, y, z, rx, ry, rz) => { const g = new THREE.PlaneGeometry(10.6, 7.6, 10, 1), v = g.attributes.position; for (let i = 0; i < v.count; i++) v.setZ(i, 0.022 * v.getX(i) ** 2); g.computeVertexNormals(); const m = matiere(0xffffff, { rough: 0.4, map: image(seed), double: true, grain: 0.02 }), q = new THREE.Group(); q.position.set(x, y, z); q.rotation.set(rx * DEG, ry * DEG, rz * DEG, "YXZ"); tresor.add(q); mesh(q, g, obj(m, "photo")).castShadow = false; };
  tirage(9, -12.6, fl + 3.7, -18.5, -19, 84, 0); tirage(3, 12.8, fl + 3.6, -13, -17, -88, 0); // each leans on its wall, turned to the light
  const lettre = toile(512, 340, (c, a, b) => { c.fillStyle = "#e6d9bb"; c.fillRect(0, 0, a, b); c.strokeStyle = "rgba(120,96,60,.55)"; c.lineWidth = 3; c.beginPath(); c.moveTo(0, 0); c.lineTo(a / 2, b * 0.56); c.lineTo(a, 0); c.stroke(); c.strokeRect(2, 2, a - 4, b - 4); });
  const env = mesh(tresor, box(16, 0.35, 10.6, 0.1, 1), obj(papier(0xffffff), "papier"), -4.2, fl + 0.2, -10.5, 0, -7 * DEG); env.visible = true; mesh(tresor, new THREE.PlaneGeometry(15.8, 10.4), obj(matiere(0xffffff, { rough: 0.9, map: lettre }), "photo"), -4.2, fl + 0.4, -10.5, -90 * DEG, 0, -7 * DEG).castShadow = false; ecrin.position.y += 0.4;
  const montre = new THREE.Group(); montre.position.set(-0.6, fl + 2.1, -17.5); montre.rotation.set(0, 214 * DEG, 0); tresor.add(montre); { const s = new THREE.CylinderGeometry(3.1, 3.1, 1.9, 48, 1, true, 0.25, 5.8), a = s.attributes.position; for (let i = 0; i < a.count; i++) a.setZ(i, a.getZ(i) * 0.68); s.computeVertexNormals(); CUIR.side = THREE.DoubleSide; mesh(montre, s, CUIR, 0, 0, 0, 0, 0, 90 * DEG).castShadow = false; } montre.position.y = fl + 3.1;
  { const c = new THREE.Group(); c.position.set(0, 0, 2.2); montre.add(c); mesh(c, cyl(2.05, 0.8, 0.18, 44), ACIER, 0, 0, 0, 90 * DEG); const cad = toile(256, 256, (k, a) => { k.fillStyle = "#efe8d6"; k.fillRect(0, 0, a, a); k.translate(a / 2, a / 2); k.strokeStyle = "#2a241d"; for (let i = 0; i < 12; i++) { k.save(); k.rotate((i * Math.PI) / 6); k.lineWidth = i % 3 ? 5 : 10; k.beginPath(); k.moveTo(0, -104); k.lineTo(0, -84); k.stroke(); k.restore(); } k.lineCap = "round"; k.lineWidth = 11; k.beginPath(); k.moveTo(0, 0); k.lineTo(-50, -26); k.stroke(); k.lineWidth = 7; k.beginPath(); k.moveTo(0, 0); k.lineTo(82, 4); k.stroke(); }); mesh(c, new THREE.CircleGeometry(1.75, 40), obj(matiere(0xffffff, { rough: 0.3, map: cad }), "photo"), 0, 0, 0.43).castShadow = false; mesh(c, new THREE.CylinderGeometry(0.28, 0.28, 0.5, 14), ACIER, 2.3, 0, 0, 0, 0, 90 * DEG); }

  /* ─── THE CEILING, WHAT LIES ON THE FLOOR ─── */
  const neon = lueur(0xf1f8fb, 1.2), joue = new Faces(), dalles = new Faces(); for (const x of [-200, 200]) for (let i = 0; i < 6; i++) { const z = -580 + i * 205; dalles.box([x - 13, x + 13], [H - 2.2, H - 0.4], [z, z + 165]); joue.box([x - 16, x - 13], [H - 3.4, H], [z - 3, z + 168]).box([x + 13, x + 16], [H - 3.4, H], [z - 3, z + 168]).box([x - 13, x + 13], [H - 3.4, H], [z - 3, z]).box([x - 13, x + 13], [H - 3.4, H], [z + 165, z + 168]); } pose(group, dalles.geo(), neon, false); pose(group, joue.geo(), M.tuyau, false);
  const debris = new THREE.Group(); group.add(debris);
  const seme = (geo, mat, list, cast) => { const m = new THREE.InstancedMesh(geo, mat, list.length); m.castShadow = cast; m.receiveShadow = true; m.frustumCulled = false; list.forEach((l, i) => { o3.position.set(...l.at); o3.rotation.set(...l.rot); o3.scale.set(...(l.s ?? [1, 1, 1])); o3.updateMatrix(); m.setMatrixAt(i, o3.matrix); if (l.c != null) m.setColorAt(i, K.set(l.c)); }); o3.scale.set(1, 1, 1); debris.add(m); return m; };
  // the rubble of the wall, under the hole
  const gravats = Array.from({ length: 300 }, (_, i) => { const r = i < 22 ? between(5, 10.5) : 0.8 + Math.pow(R(), 2) * 6, a = between(-1.45, 1.45), d = Math.pow(R(), 1.5) * (i < 26 ? 120 : 230); return { at: [TX + Math.sin(a) * d * 1.05, r * 0.42, -Z + 9 + Math.cos(a) * d], rot: [R() * 6, R() * 6, R() * 6], s: [r, r * between(0.5, 0.85), r * between(0.6, 1)], c: pick([0xa99c86, 0x8f8473, 0xbfb29a, 0xe2d8c4, 0x7d7365]) }; });
  const gGravat = new THREE.IcosahedronGeometry(1, 1); { const a = gGravat.attributes.position; for (let i = 0; i < a.count; i++) { const k = 0.62 + 0.75 * vn(a.getX(i) * 3 + 5, a.getY(i) * 3 + 5, a.getZ(i) * 3 + 5); a.setXYZ(i, a.getX(i) * k, a.getY(i) * k, a.getZ(i) * k); } gGravat.computeVertexNormals(); }
  seme(gGravat, eclaire(betonCoupe(0xffffff, { cell: 1.4, grain: 0.3 }), "gravat", ROCHE(1.1)), gravats, true);
  // the trays and the papers the wave throws
  const vol = (geo, mat, depth, list, cast) => { const n = list.length, m = new THREE.InstancedMesh(geo, mat, n), a = { aO: [2, []], aD: [3, []], aS: [3, []], aW: [4, []] }; list.forEach((l, i) => { o3.position.set(...l.at); o3.rotation.set(...l.rot); o3.updateMatrix(); m.setMatrixAt(i, o3.matrix); a.aO[1].push(l.a, l.r); a.aD[1].push(...l.de); a.aS[1].push(...l.s); a.aW[1].push(...l.w); }); for (const k in a) geo.setAttribute(k, new THREE.InstancedBufferAttribute(new Float32Array(a[k][1]), a[k][0])); m.castShadow = cast; m.receiveShadow = true; m.frustumCulled = false; if (depth) m.customDepthMaterial = depth; debris.add(m); return m; };
  const libre = (x, z) => Math.hypot(x + 338, z + 139) > 62 && Math.hypot(x - TX, z + 640) > 120 && !(Math.abs(x - DX) < 100 && z < -540), axe = () => { const v = new THREE.Vector3(R() - 0.5, R() - 0.5, R() - 0.5).normalize(); return [v.x, v.y, v.z, between(2.5, 6)]; };
  const jete = (n, far, f) => { const l = []; for (let g = 0; l.length < n && g < n * 12; g++) { const c = bacs[Math.floor(R() * bacs.length)], out = 26 + Math.pow(R(), 1.7) * far, side = between(-50, 50), sx = Math.sin(c.yaw), cz = Math.cos(c.yaw), x = c.x + sx * out + cz * side, z = c.z + cz * out - sx * side; if (Math.abs(x) > X - 16 || Math.abs(z) > Z - 16 || !libre(x, z)) continue; l.push({ a: c.a, r: c.r * 0.86, de: [c.x + sx * 16, c.y, c.z + cz * 16], w: axe(), ...f(x, z, out, c) }); } return l; };
  const pile = (out) => Math.max(0, 1 - out / 105) * 34 * Math.pow(R(), 1.2);
  const VOLB = { vTete: `${VOLE}\nattribute float aP; varying float vPart;`, vNormal: "objectNormal = vR(objectNormal, aW.w * (1.0 - vT()));", vBegin: "vPart = aP; transformed = vP3(transformed);", fTete: "varying float vPart;" };
  const plateaux = jete(280, 200, (x, z, out, c) => { const flat = R() < 0.5, y = pile(out); return { at: [x, y + (flat ? 0.4 : 9), z], rot: flat ? [between(-0.12, 0.12), R() * 6.28, between(-0.12, 0.12)] : [between(-1.6, 1.6), R() * 6.28, between(-0.7, 0.7)], s: [1, Math.max(6, c.h * 0.9), 1] }; });
  const gp = gBac(26, 44); gp.translate(0, 0, 22); const mBacs = vol(gp, eclaire(peint(0xc3c5bf, { metal: 0.1, rough: 0.55, double: true }), "vol-bac", { ...VOLB, fColor: "diffuseColor.rgb *= 0.9; if (vPart > 0.5) diffuseColor.rgb = vec3(0.66, 0.62, 0.49);" }), ombre(VOLE, "transformed = vP3(transformed);"), plateaux, true);
  const gf = new THREE.PlaneGeometry(1, 1, 5, 1); gf.rotateX(-90 * DEG); { const a = gf.attributes.position; for (let i = 0; i < a.count; i++) a.setY(i, 0.16 * a.getX(i) * a.getX(i) + 0.05 * Math.sin(a.getX(i) * 5)); gf.computeVertexNormals(); gf.setAttribute("aP", new THREE.Float32BufferAttribute(new Float32Array(a.count), 1)); }
  const feuilles = jete(210, 330, (x, z, out) => ({ at: [x, 0.5 + pile(out) * 0.7, z], rot: [between(-0.14, 0.14), R() * 6.28, between(-0.14, 0.14)], s: R() < 0.6 ? [21, 12, 29.7] : [15, 8, 10.5] })); const mPapiers = vol(gf, eclaire(papier(0xefe8d8, { double: true }), "vol-papier", VOLB), null, feuilles, false);
  // open cases, chains: what was not worth taking, or was dropped
  const ecrins = [], chaines = []; for (let i = 0; i < 26; i++) { const s = R() < 0.5 ? -1 : 1, x = s * (X - between(48, 190)), z = between(-520, 560); if (!libre(x, z)) continue; const y = 0.2, t = R() * 6.28; ecrins.push({ at: [x, y + 2, z], rot: [0, t, 0], s: [9, 3.4, 7], c: pick([0x5c2830, 0x2d3140, 0x43372f]) }, { at: [x - Math.sin(t) * 4.6, y + 5.2, z - Math.cos(t) * 4.6], rot: [-1.15, t, 0, "YXZ"], s: [9, 1.4, 7], c: pick([0x5c2830, 0x2d3140]) }); if (i % 3 === 0) chaines.push([x + 14, z + 8]); }
  ecrins.push({ at: [-296, 2.2, -108], rot: [0, 0.6, 0], s: [9, 3.4, 7], c: 0x6e1f2c }); seme(box(1, 1, 1, 0.08, 1), eclaire(tissu(0xffffff), "galet"), ecrins, true);
  { const g = new Faces(); void g; const l = chaines.map(([x, z]) => { const pts = Array.from({ length: 9 }, (_, i) => new THREE.Vector3(x + Math.cos(i * 0.75) * (7 + R() * 5), 0.5 + R() * 0.3, z + Math.sin(i * 0.75) * (5 + R() * 5))); return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), 60, 0.36, 6, true); }); for (const t of l) mesh(debris, t, LAITON).castShadow = false; }

  /* ─── THE LIGHT YOU SEE: the shaft through the hole, its dust, the breath of the wave ─── */
  const axeR = new THREE.Vector3(TX - SPOT[0], TY - SPOT[1], -Z - SPOT[2]), kS = axeR.length(), au = axeR.clone().normalize();
  const RAI = { uK: { value: 0 }, uC: { value: new THREE.Color(0xffe3b8) }, uA: { value: au }, uT: U.uT }, longueur = 300, gR = new THREE.CylinderGeometry(TR * (1 + longueur / kS), TR, longueur, 72, 1, true); gR.translate(0, longueur / 2, 0);
  const rai = new THREE.Mesh(gR, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, uniforms: RAI,
    vertexShader: "varying vec3 vW, vN; varying float vL; void main() { vL = uv.y; vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; vN = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * viewMatrix * w; }",
    fragmentShader: `varying vec3 vW, vN; varying float vL; uniform float uK, uT; uniform vec3 uC, uA; float h(vec3 p) { return fract(sin(dot(p, vec3(12.98, 78.23, 37.7))) * 4375.5); } float n(vec3 x) { vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f); return mix(mix(mix(h(i), h(i + vec3(1,0,0)), f.x), mix(h(i + vec3(0,1,0)), h(i + vec3(1,1,0)), f.x), f.y), mix(mix(h(i + vec3(0,0,1)), h(i + vec3(1,0,1)), f.x), mix(h(i + vec3(0,1,1)), h(i + vec3(1,1,1)), f.x), f.y), f.z); }
    void main() { vec3 d = vW - cameraPosition; float r = length(d), c = dot(d / max(r, 1e-3), uA), s = sqrt(max(1.0 - c * c, 0.01)), e = clamp(abs(dot(d / max(r, 1e-3), vN)) / s, 0.0, 1.0); float a = e * e / max(s, 0.36) * (1.0 - 0.82 * vL) * smoothstep(0.0, 34.0, vW.y) * smoothstep(40.0, 260.0, r) * (0.55 + 0.9 * n(vW * 0.018 + vec3(uT * 0.05, -uT * 0.03, uT * 0.04))); gl_FragColor = vec4(uC * a * uK, 1.0); }` }));
  rai.position.set(TX, TY, -Z); rai.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), au); rai.renderOrder = 5; rai.frustumCulled = false; group.add(rai);
  const NG = 620, gG = new THREE.BufferGeometry(), gp0 = new Float32Array(NG * 3), gs = new Float32Array(NG * 3), e1 = new THREE.Vector3(1, 0, 0).cross(au).normalize(), e2 = new THREE.Vector3().crossVectors(au, e1), tv = new THREE.Vector3();
  for (let i = 0; i < NG; i++) { const libreG = i % 4 === 0, t = R() * longueur, r = TR * (1 + t / kS) * Math.sqrt(R()) * 0.96, a = R() * 6.28; if (libreG) tv.set(between(-X, X), between(10, H - 10), between(-Z, 380)); else tv.set(TX, TY, -Z).addScaledVector(au, t).addScaledVector(e1, r * Math.cos(a)).addScaledVector(e2, r * Math.sin(a)); gp0.set([tv.x, tv.y, tv.z], i * 3); gs.set([R() * 6.28, 0.16 + Math.pow(R(), 3) * 0.75, libreG ? 0.22 : 1], i * 3); }
  gG.setAttribute("position", new THREE.BufferAttribute(gp0, 3)); gG.setAttribute("aG", new THREE.BufferAttribute(gs, 3));
  const GR = { uK: { value: 0 }, uPx: { value: 1 }, uT: U.uT }, grains = new THREE.Points(gG, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: GR,
    vertexShader: "attribute vec3 aG; uniform float uT, uPx, uK; varying float vA; void main() { vec3 p = position + vec3(sin(uT * 0.21 + aG.x) * 9.0, sin(uT * 0.17 + aG.x * 2.0) * 7.0 - 2.0, cos(uT * 0.19 + aG.x * 3.0) * 9.0); vec4 m = viewMatrix * modelMatrix * vec4(p, 1.0); gl_Position = projectionMatrix * m; float s = 2.0 * aG.y * uPx / max(-m.z, 1.0); gl_PointSize = clamp(s, 2.2, 9.0); vA = uK * aG.z * clamp(s / 2.2, 0.1, 1.0) * smoothstep(25.0, 90.0, -m.z); }",
    fragmentShader: "varying float vA; void main() { float r = length(gl_PointCoord - 0.5) * 2.0; gl_FragColor = vec4(vec3(1.0, 0.93, 0.8) * vA * smoothstep(1.0, 0.2, r), 1.0); }" })); grains.frustumCulled = false; grains.renderOrder = 6; group.add(grains);
  const NB = 150, gB = new THREE.PlaneGeometry(1, 1), bA = new Float32Array(NB * 4), souffle = new THREE.InstancedMesh(gB, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uV: U.uV, uK: { value: 0 }, uNe: U.uNe },
    vertexShader: "attribute vec4 aB; uniform float uV; varying vec2 vU; varying float vA, vS; void main() { float k = clamp((uV * 1.25 - aB.x) * 2.2, 0.0, 1.0); vU = uv - 0.5; vS = aB.w; vA = k * (1.0 - k) * 4.0 * (1.0 - k * 0.4); vec4 m = viewMatrix * modelMatrix * instanceMatrix * vec4(aB.y * k, -14.0 * k, aB.z * k, 1.0); m.xy += (uv - 0.5) * (34.0 + 86.0 * k); gl_Position = projectionMatrix * m; vA *= smoothstep(40.0, 160.0, -m.z); }",
    fragmentShader: "varying vec2 vU; varying float vA, vS; uniform float uK; uniform vec3 uNe; void main() { float r = length(vU) * 2.0, w = 0.5 + 0.5 * sin(vU.x * 9.0 + vS * 40.0) * sin(vU.y * 8.0 + vS * 23.0); float a = smoothstep(1.0, 0.0, r) * (0.55 + 0.45 * w) * vA * uK; gl_FragColor = vec4(vec3(0.5, 0.47, 0.42) * (0.35 + uNe * 0.22), a); }" }), NB);
  for (let i = 0; i < NB; i++) { const c = bacs[Math.floor(R() * bacs.length)], sx = Math.sin(c.yaw), cz = Math.cos(c.yaw); o3.position.set(c.x + sx * 14, c.y, c.z + cz * 14); o3.rotation.set(0, 0, 0); o3.updateMatrix(); souffle.setMatrixAt(i, o3.matrix); bA.set([c.a, sx * between(30, 80), cz * between(30, 80), R()], i * 4); } gB.setAttribute("aB", new THREE.InstancedBufferAttribute(bA, 4)); souffle.frustumCulled = false; souffle.renderOrder = 7; group.add(souffle);

  /* ─── NICE: the welded door, the sentence, the water, two site lamps ─── */
  const nice = new THREE.Group(); group.add(nice); const PAN = [-384, -4];
  const TRAITS = { N: [[0, 0, 0.02, 1, 0.78, 0.02, 0.8, 1]], I: [[0.2, 0, 0.22, 1]], A: [[0, 0, 0.42, 1, 0.84, 0], [0.14, 0.34, 0.72, 0.36]], R: [[0, 0, 0.02, 1, 0.52, 0.98, 0.7, 0.78, 0.52, 0.54, 0.02, 0.5], [0.34, 0.5, 0.78, 0]], M: [[0, 0, 0.08, 1, 0.46, 0.34, 0.86, 1, 0.96, 0]], E: [[0.66, 1, 0, 0.98, 0.02, 0, 0.7, 0.02], [0, 0.52, 0.54, 0.53]], S: [[0.7, 0.88, 0.4, 1, 0.1, 0.85, 0.12, 0.62, 0.6, 0.42, 0.7, 0.2, 0.42, 0, 0, 0.12]], V: [[0, 1, 0.38, 0, 0.8, 1]], O: [[0.42, 1, 0.1, 0.82, 0, 0.5, 0.12, 0.14, 0.42, 0, 0.72, 0.16, 0.82, 0.5, 0.7, 0.84, 0.42, 1]], L: [[0, 1, 0.02, 0, 0.62, 0.02]], C: [[0.72, 0.84, 0.44, 1, 0.12, 0.84, 0, 0.5, 0.12, 0.14, 0.44, 0, 0.74, 0.16]], T: [[0, 0.98, 0.84, 1], [0.42, 1, 0.4, 0]], H: [[0, 0, 0.02, 1], [0.72, 0, 0.74, 1], [0, 0.5, 0.74, 0.52]] };
  const craie = toile(1024, 512, (c, a, b) => { c.fillStyle = "#000"; c.fillRect(0, 0, a, b); const q = rng(5), L = ["NI ARMES", "NI VIOLENCE", "ET SANS HAINE"], n = L.join("").replace(/ /g, "").length, encre = []; let i = 0; L.forEach((t, l) => { const hh = 104, wl = t.length > 12 ? 62 : 70, y = 40 + l * 152 + hh; let x = 60 + l * 12; for (const k of t) { if (k === " ") { x += wl * 0.62; continue; } i++; c.fillStyle = `rgb(0,${Math.round((i / (n + 1)) * 250)},0)`; c.fillRect(x - 8, y - hh - 26, wl + 2, hh + 52); for (const s of TRAITS[k]) encre.push([s, x + (q() - 0.5) * 5, y + (q() - 0.5) * 10, wl * 0.82, hh * (0.94 + q() * 0.12)]); x += k === "I" ? wl * 0.52 : wl * 1.02; } });
    c.globalCompositeOperation = "lighter"; for (const [s, x, y, ww, hh] of encre) for (let j = 0; j + 3 < s.length; j += 2) { const [x0, y0, x1, y1] = [x + s[j] * ww, y - s[j + 1] * hh, x + s[j + 2] * ww, y - s[j + 3] * hh], d = Math.hypot(x1 - x0, y1 - y0); for (let t = 0; t < d; t += 0.7) for (let m = 0; m < 3; m++) { const e = q() + q() - 1; c.fillStyle = `rgba(255,0,0,${0.12 + q() * 0.34})`; c.fillRect(x0 + ((x1 - x0) * t) / d + e * 6.5, y0 + ((y1 - y0) * t) / d + (q() + q() - 1) * 6.5, 2.4, 2.4); } } }); craie.colorSpace = THREE.NoColorSpace;
  const PANNEAU = eclaire(platre(0x59604f, { cloud: 0.2, cell: 6, rough: 0.9 }), "phrase", { uniforms: { uCraie: { value: craie } }, fTete: "uniform sampler2D uCraie; uniform float uMot;", fColor: `{ vec2 q = vec2((vPW.z - ${PAN[0]}.0) / ${PAN[1] - PAN[0]}.0, (vPW.y - 36.0) / 194.0); if (q.y > 0.0 && q.y < 1.0) { vec3 t = texture2D(uCraie, q).rgb; diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.86, 0.84, 0.77), min(1.0, t.r * 1.15) * step(0.002, uMot) * smoothstep(t.g - 0.01, t.g + 0.01, uMot * 1.02)); } }` });
  pose(nice, new Faces().box([X - 6, X], [0, H - 7], PAN).geo(), PANNEAU); pose(nice, new Faces().box([X - 9, X], [0, H - 7], [PAN[0] - 6, PAN[0]]).box([X - 9, X], [0, H - 7], [PAN[1], PAN[1] + 6]).box([X - 8, X], [0, 14], PAN).geo(), M.montant);
  const cordonPts = [], cw = 68, cy0 = 10, cy1 = 206, zc = -Z + 9; for (const [x0, y0, x1, y1] of [[-cw, cy0, -cw, cy1], [-cw, cy1, cw, cy1], [cw, cy1, cw, cy0], [cw, cy0, -cw, cy0]]) { const d = Math.hypot(x1 - x0, y1 - y0); for (let t = 0; t < d; t += 2.2) cordonPts.push([DX + x0 + ((x1 - x0) * t) / d, y0 + ((y1 - y0) * t) / d, Math.atan2(y1 - y0, x1 - x0)]); }
  const SOUDE = matiere(0x6f6a64, { rough: 0.45, metal: 0.6, cell: 0.6, grain: 0.3 }); eclaire(SOUDE, "soude", { vTete: "attribute float aK; varying float vK;", vBegin: "vK = aK;", fTete: "varying float vK; uniform float uSoude;", fFin: "{ float q = uSoude - vK; if (q < 0.0) discard; if (uSoude < 0.999) reflectedLight.directDiffuse += vec3(2.6, 0.62, 0.12) * exp(-q * 26.0) + vec3(5.0, 3.2, 1.4) * exp(-q * 160.0); }" });
  const gC = new THREE.SphereGeometry(1, 9, 6), cordon = new THREE.InstancedMesh(gC, SOUDE, cordonPts.length); gC.setAttribute("aK", new THREE.InstancedBufferAttribute(new Float32Array(cordonPts.map((_, i) => i / cordonPts.length)), 1)); cordonPts.forEach(([x, y, a], i) => { o3.position.set(x, y + (R() - 0.5) * 0.7, zc - 0.4); o3.rotation.set(0, 0, a); o3.scale.set(1.9, 2.4 + R() * 0.6, 1.5); o3.updateMatrix(); cordon.setMatrixAt(i, o3.matrix); }); o3.scale.set(1, 1, 1); cordon.castShadow = false; cordon.receiveShadow = true; nice.add(cordon);
  const plat = new Faces(); for (const s of [-1, 1]) plat.box(s < 0 ? [DX - 81, DX - 59] : [DX + 59, DX + 81], [1, 215], [zc - 3, zc - 1.4], 0, 0.3); plat.box([DX - 81, DX + 81], [197, 216], [zc - 3, zc - 1.4], 0, 0.3).box([DX - 81, DX + 81], [1, 18], [zc - 3, zc - 1.4], 0, 0.3); pose(nice, plat.geo(), eclaire(acierSombre({ rough: 0.55 }), "revers"));
  const EAU = eclaire(matiere(0x35302a, { rough: 0.2, cell: 20, cloud: 0.1, grain: 0 }), "eau", { fTete: "uniform float uT, uLuit;", fNormal: "{ vec2 q = vPW.xz * 0.045; vec3 e = vec3(sin(q.x * 2.1 + uT * 0.9 + sin(q.y * 1.3)) + 0.6 * sin(q.x * 5.0 - q.y * 3.0 + uT * 1.4), 0.0, cos(q.y * 2.4 - uT * 0.8 + q.x) + 0.6 * cos(q.y * 4.6 + q.x * 3.1 - uT * 1.2)); normal = normalize(normal + (viewMatrix * vec4(e * 0.035, 0.0)).xyz); }", fFin: "reflectedLight.directSpecular *= 0.16;" }); EAU.transparent = true; EAU.opacity = 0.84;
  const eau = mesh(group, new THREE.PlaneGeometry(2 * X, 2 * Z), EAU, 0, 1, 0, -90 * DEG); eau.castShadow = false; eau.receiveShadow = true;
  const feu = lueur(0xffc987, 4), chantier = (to, x, y, z, yaw) => { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = yaw * DEG; to.add(g); mesh(g, box(26, 20, 9, 1.4, 2), M.montant, 0, 0, -4); mesh(g, new THREE.PlaneGeometry(21, 15), feu, 0, 0, 0.7); for (const [a, b] of [[-26, 18], [26, 18], [0, -30]]) { const m = mesh(g, new THREE.CylinderGeometry(1, 1, Math.hypot(a, b, y - 8), 8), M.gris, a / 2, -(y - 8) / 2 - 8, b / 2 - 4); m.rotation.set(-Math.atan2(b, y - 8), 0, Math.atan2(a, y - 8)); } return g; };
  chantier(nice, -60, 176, -360, 150); chantier(nice, 176, 172, 196, -140);

  /* ─── ANVERS: the small boxes · LONDRES: the cabinet that holds, one bulb ─── */
  const anvers = new THREE.Group(); group.add(anvers); const BL = eclaire(peint(0xf0f2f2), "coat"); mesh(anvers, box(16, 11, 6, 1.2, 3), BL, 20, 226, -Z + 4); mesh(anvers, cyl(3, 1.4, 0.3, 28), M.sombre, 20, 225, -Z + 7.2, 90 * DEG); mesh(anvers, cyl(8, 5, 1.2, 40), BL, -40, H - 3, -180); mesh(anvers, cyl(3.4, 2, 0.6, 30), M.sombre, -40, H - 6, -180);
  const londres = new THREE.Group(); group.add(londres); pose(londres, new Faces().box([X, X + 1], [11, H - 7], [-361, -169]).geo(), M.cadre, false); const PO = [-352, -168], px0 = X - 46;
  const BLINDE = eclaire(peint(0x6f8068, { rough: 0.5, metal: 0.15, coat: 0.2 }), "poste", { vTete: "uniform float uDent; float creux(vec2 q) { vec2 d = (q - vec2(-248.0, 118.0)) / vec2(40.0, 46.0); float r = length(d); return -21.0 * exp(-r * r * 1.7) + 1.6 * exp(-(r - 1.35) * (r - 1.35) * 9.0) + 1.3 * exp(-r * r) * sin(d.x * 9.0 + d.y * 5.0); }",
    vNormal: "{ vec2 q = position.zy; float e = 1.5, a = creux(q), k = step(0.5, -normal.x); objectNormal = normalize(objectNormal + k * uDent * vec3(0.0, -(creux(q + vec2(0.0, e)) - a) / e, -(creux(q + vec2(e, 0.0)) - a) / e)); }", vBegin: "transformed.x -= uDent * creux(position.zy) * step(0.5, -normal.x);" });
  { const g = new THREE.PlaneGeometry(PO[1] - PO[0] - 12, 196, 64, 72); g.rotateY(-90 * DEG); g.translate(px0, 106, (PO[0] + PO[1]) / 2); pose(londres, g, BLINDE); const c = new Faces().box([px0 - 3, X], [0, 218], [PO[0], PO[0] + 7]).box([px0 - 3, X], [0, 218], [PO[1] - 7, PO[1]]).box([px0 - 3, X], [204, 218], [PO[0] + 7, PO[1] - 7]).box([px0 - 3, X], [0, 9], [PO[0] + 7, PO[1] - 7]); pose(londres, c.geo(), M.montant); for (const y of [36, 178]) for (const z of [PO[0] + 9, PO[1] - 9]) mesh(londres, cyl(2.6, 22, 0.5, 24), LAITON, px0 - 2.4, y, z); for (const z of [-300, -218]) { mesh(londres, cyl(5, 2.4, 0.5, 36), LAITON, px0 - 1.4, 150, z, 0, 0, 90 * DEG); mesh(londres, box(2.6, 20, 3.4, 0.8, 2), LAITON, px0 - 3.6, 126, z + 2, 0, 0, 0); } }
  const ampoule = lueur(0xffd9a0, 5); mesh(londres, new THREE.SphereGeometry(4, 20, 14), ampoule, -20, 206, -300); mesh(londres, new THREE.CylinderGeometry(0.5, 0.5, 34, 8), M.sombre, -20, 230, -300); mesh(londres, new THREE.CylinderGeometry(5, 17, 9, 36, 1, true), Object.assign(eclaire(peint(0x2c3a30, { double: true }), "coat"), {}), -20, 214, -300);

  /* ─── PEOPLE (gens.js) ─── */
  const moiQui = makePersonne({ habit: "capuche" }), bande = [0, 1, 2].map((i) => makePersonne({ habit: ["terrassier", "capuche", "ouvrier"][i], seed: i + 2 })), staff = [0, 1].map((i) => makePersonne({ habit: ["costume", "police"][i], seed: i + 6 })); group.add(moiQui.group, ...bande.map((b) => b.group), ...staff.map((b) => b.group));

  const A = { ton: anchor(moi, 0, h, 2), dedans: anchor(moi, 0, 0, -p + 4), mur: anchor(group, -X, 200, 0), trou: anchor(group, TX, TY, -Z), porte: anchor(group, DX, 200, -Z), archives: anchor(group, -200, 160, -1000), phrase: anchor(group, X - 8, 140, -194), poste: anchor(group, X - 46, 130, -260) };

  /* ─── every sample: uniforms, visibility, nothing else ─── */
  const couleurs = {}; for (const k in TEINTES) { const t = TEINTES[k]; couleurs[k] = { ...t, porte: new THREE.Color(t.porte), montant: new THREE.Color(t.montant), mur: new THREE.Color(t.mur), plafond: new THREE.Color(t.plafond), sol: new THREE.Color(t.sol), cadre: new THREE.Color(t.porte).multiplyScalar(0.62), neon: new THREE.Color(LUM[k].neon[0]).multiplyScalar(LUM[k].neon[1]), arch: new THREE.Color(LUM[k].arch[0]).multiplyScalar(LUM[k].arch[1]) }; }
  const nPl = plateaux.length, nPa = feuilles.length, blanc = new THREE.Color(0xffffff), froid = new THREE.Color(0xe4eef2);
  return {
    group, A, count,
    update(N, time, pxs) {
      const T = couleurs[N.habit] ?? couleurs[HABIT.GELSEN], gel = N.habit === HABIT.GELSEN, troue = N.sTrou > 0.5, lampe = 0.36 + 0.46 * N.sLampes;
      U.uV.value = N.vague; U.uF.value = N.force; U.uT.value = time; U.uTon.value = N.ton * 112 * DEG; U.uMot.value = N.sMot; U.uDent.value = N.sPoste; U.uSoude.value = N.nSoude > 0 ? N.nSoude : 1;
      U.uCache.value.set(N.habit === HABIT.NICE ? PAN[0] - 6 : PO[0] - 4, N.habit === HABIT.NICE ? PAN[1] + 6 : PO[1] + 4, N.habit === HABIT.NICE || N.habit === HABIT.LONDRES ? 1 : 0);
      U.uNe.value.copy(T.neon).multiplyScalar(lampe); U.uNa.value.copy(T.arch); U.uTr.value.copy(T.arch).multiplyScalar(gel && troue ? 0.32 : 0); U.uLuit.value = T.luit; U.uJoint.value = T.joint; U.uBrique.value = T.brique;
      U.uTonL.value.copy(froid).multiplyScalar(gel || N.habit === HABIT.ANVERS ? 2.2 + 1.6 * N.sLampes : 1.6);
      PORTE.color.copy(T.porte); FEUILLE.color.copy(T.porte); M.montant.color.copy(T.montant); M.cadre.color.copy(T.cadre); MUR.color.copy(T.mur); MURT.color.copy(T.mur); M.plafond.color.copy(T.plafond); SOL.color.copy(T.sol); NICHE.color.copy(T.porte).lerp(blanc, 0.1);
      REVERS.color.copy(revers0).multiplyScalar(0.25 + 0.75 * ss(0, 0.6, N.ton));
      gond.rotation.y = N.ton * 112 * DEG; tresor.visible = N.tonDedans > 0.01;
      bouche.visible = boucheArch.visible = !troue; trouve.visible = troue; arch.visible = gel; galerie.visible = !gel && troue;
      debris.visible = N.sDebris > 0.01; mBacs.count = Math.round(nPl * Math.min(1, N.sDebris)); mPapiers.count = Math.round(nPa * Math.min(1, N.sDebris));
      neon.userData.regle(gel ? 0.5 + 0.95 * N.sLampes : N.habit === HABIT.ANVERS ? 0.4 + 1.2 * N.sLampes : 0.07);
      rai.visible = gel && troue && N.sBeam > 0.01; RAI.uK.value = 0.2 * N.sBeam; grains.visible = N.sPoussiere > 0.01; GR.uK.value = 0.75 * N.sPoussiere * (gel && troue ? 0.35 + 0.65 * N.sBeam : 0.25); GR.uPx.value = pxs ?? 1500;
      souffle.visible = N.vague > 0.001 && N.vague < 0.999 && N.sDebris > 0.01; souffle.material.uniforms.uK.value = 0.3 * N.sDebris;
      nice.visible = N.habit === HABIT.NICE; anvers.visible = N.habit === HABIT.ANVERS; londres.visible = N.habit === HABIT.LONDRES; eau.visible = N.sEau > 0.05; eau.position.y = N.sEau;
      moiQui.group.visible = N.sGens === 1; if (N.sGens === 1) { moiQui.group.position.set(ton.x + 82, 0, ton.z + 6); moiQui.group.rotation.y = -90 * DEG; moiQui.pose(POSES.ouvre); }
      for (let i = 0; i < 3; i++) { const b = bande[i]; b.group.visible = N.sGens === 2; if (N.sGens !== 2) continue; b.group.position.set(i === 1 ? 330 : -330, 0, -380 + i * 200); b.group.rotation.y = (i === 1 ? 90 : -90) * DEG; b.pose(travail(time * 0.8 + i * 0.3)); }
      for (let i = 0; i < 2; i++) { const b = staff[i]; b.group.visible = N.sGens === 3; if (N.sGens !== 3) continue; b.group.position.set(-40 + i * 110, 0, 260 + i * 60); b.group.rotation.y = 180 * DEG; b.pose(i ? POSES.debout : POSES.crie); }
    },
    lumiere(N) {
      const L = LUM[N.habit] ?? LUM[HABIT.GELSEN];
      if (L.projecteur) { L.projecteur.force = N.sTrou > 0.5 ? 60 * N.sBeam : 0; L.soleil.force = 0.55 + 0.6 * N.sLampes; }
      return L;
    },
  };
}
