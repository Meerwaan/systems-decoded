// DOSSIER L09 — THE BOX: the small vault that grows, layer by layer, in the hangar. docs/L09-decors.md › boite.js, docs/journal/L09-boite.md.
//   buildBoite({ makePersonne, makeElephant, POSES, marche }) → { group, A, update(N, time, px), lumiere(N, time) }
//     A      mur sol plafond coin capteur infra aimant fil trou coup elephant (labels; mur, sol, plafond follow their panel when the box comes apart). The door itself: porte.js, stood by world.js
//   reads    couche (3 → 4 the panels are craned in: floor, back, right, left + the cabinets, front, roof; 4 → 5 the three watchers) · coupe (0 whole → 1 everything left of x = −202 slides away: the section) · bEclate ·
//            bFers (a window in the front skin: bars, stones) · onde capte infra aimant fil · bTrou · bGens · elephant · sombre · bCote (1 the walls, 2 the floor, 3 the roof: a notch further out) · bFaible (one panel of the back wall in signal)
//   space    every panel is modelled in the box's own coordinates (its group only carries the offset): so `vMat` in a shader IS the point of the box, in cm, and one function draws the layers, the wave, the hole
//   layers   from outside in, 28 cm: 3 fair concrete · 2 steel · 20.4 concrete with its stones, its shards and two mats of bars · 2.6 steel. They are boxes: every edge of every panel shows them
//   matter   a camera that goes INTO the front wall sees the wall sliced where it is (`tranche`): fair concrete, steel, stones that open and close, bars, steel — the crossing (VIEW.traverse)
import * as THREE from "three";
import { mergeGeometries } from "@kit/build3d.js";
import { BOITE, SET, DEG, ss, clamp01, mix } from "./plan.js";
import { beton, betonCoupe, acier, acierSombre, poli, laiton, peint, platre, bois, verre, lueur, mesh, barre, anchor, matiere, box, cyl, rng } from "./matieres.js";

const { X, Z, H, ep } = BOITE, CX = -202; //            the plane of the section: just before the small seismic box, which then sits on the lip of the cut
const [TX, TY, , TR] = BOITE.trou, [PX] = BOITE.porteAt, OA = PX - 92, OB = PX + 92, OH = ep + 230; // the hole · the opening for the door's frame
const COUCHES = [["pare", 0, 3], ["peau", 3, 5], ["coeur", 5, 25.4], ["peau2", 25.4, 28]], NAPPES = [9.4, 20], RB = 1.8, PAS = 16;
const HALL = { x0: -1500, x1: 1700, z0: -1700, z1: 1500, h: 640 };
const SIGNAL = 0xff5b2e, VEILLE = 0x5cffb0, n1 = (v) => v.toFixed(3);

/* ═════════ SHADERS: pieces added to the shared matters (vMat = the point of the box) ═════════ */
const HASH = /* glsl */ `
  vec3 bH(vec3 p) { p = vec3(dot(p, vec3(127.1, 311.7, 74.7)), dot(p, vec3(269.5, 183.3, 246.1)), dot(p, vec3(113.5, 271.9, 124.6))); return fract(sin(p) * 43758.5453); }
  // the nearest stone: x how far from its edge, y its number, z distance to its heart
  vec3 bCell(vec3 p) { vec3 i = floor(p), f = p - i; float a = 9.0, b = 9.0, id = 0.0;
    for (int x = -1; x <= 1; x++) for (int y = -1; y <= 1; y++) for (int z = -1; z <= 1; z++) { vec3 g = vec3(x, y, z), h = bH(i + g), r = g + 0.15 + 0.7 * h - f; float d = length(r) - 0.16 * h.x; if (d < a) { b = a; a = d; id = h.y; } else b = min(b, d); }
    return vec3(b - a, id, a); }`;
// the sawn heart of the wall: big stones, small ones between, a few splinters of steel. rgb, and in a: how much it is steel
const COEUR = /* glsl */ `
  vec4 bCoeur(vec3 p, float w) {
    float g = 1.0 - smoothstep(0.35, 1.1, w / 6.4), h = 1.0 - smoothstep(0.35, 1.1, w / 2.1); vec3 pate = vec3(0.225, 0.227, 0.226), c = pate; float fer = 0.0;
    if (g > 0.01) { vec3 s = bCell(p / 6.4); vec3 t = mix(vec3(0.10, 0.105, 0.112), vec3(0.52, 0.51, 0.485), s.y * s.y); t = s.y > 0.86 ? vec3(0.40, 0.33, 0.26) : t; c = mix(c, t, smoothstep(0.05, 0.12, s.x) * step(0.12, fract(s.y * 7.0)) * g); }
    if (h > 0.01) { vec3 s = bCell(p.yzx / 2.1 + 7.0); float m = smoothstep(0.1, 0.2, s.x) * step(0.62, s.y) * h; c = mix(c, mix(vec3(0.12), vec3(0.44, 0.435, 0.42), fract(s.y * 13.0)), m * 0.8);
      vec3 q = vec3(dot(p, vec3(0.80, 0.42, 0.42)) * 0.16, dot(p, vec3(-0.5, 0.86, 0.1)), dot(p, vec3(-0.32, -0.29, 0.9))) / 1.5; vec3 e = bCell(q + 3.0); fer = smoothstep(0.3, 0.2, e.z) * step(0.72, e.y) * h; }
    return vec4(mix(c, vec3(0.72, 0.73, 0.73), fer), fer); }`;
// the wave: a ripple that leaves the blow and runs through everything that is the front wall. It reaches the small box at 0.55
const ONDE = /* glsl */ `
  uniform float uOnde;
  vec3 oDir; float oPente;
  float bOnde(vec3 p) { vec3 q = p - vec3(${BOITE.coup.map(n1).join(", ")}); float d = length(q), x = 150.0 * uOnde - d, on = smoothstep(0.0, 0.03, uOnde) * (1.0 - smoothstep(0.84, 1.0, uOnde));
    float env = smoothstep(-5.0, 3.0, x) * exp(-max(x, 0.0) / 24.0) / (1.0 + d / 120.0) * on, ph = x * 0.4189; oDir = q / max(d, 1.0); oPente = sin(ph) * env; return pow(0.5 + 0.5 * cos(ph), 2.0) * env; }`;
const TROU = /* glsl */ `
  uniform float uTrou, uFers, uNuit;
  float bBord(float a, float f) { return 1.0 + 0.07 * sin(3.0 * a + 1.0 + f) + 0.05 * sin(5.0 * a + 2.1 + f * 2.0) + 0.06 * sin(7.0 * a + 0.4 - f) + 0.035 * sin(13.0 * a + 3.0 + f * 3.0) + 0.025 * sin(23.0 * a + 1.7); }
  bool bTroue(vec3 p, float k, float f) { vec2 q = p.xy - vec2(${n1(TX)}, ${n1(TY)}); return uTrou > 0.01 && length(q) < ${n1(TR)} * uTrou * k * bBord(atan(q.y, q.x), f); }
  bool bFenetre(vec3 p) { vec2 q = abs(p.xy - vec2(-122.0, 142.0)) - vec2(66.0, 74.0) * uFers; return uFers > 0.01 && max(q.x, q.y) < 0.0; }`;
const bord = (a, f) => 1 + 0.07 * Math.sin(3 * a + 1 + f) + 0.05 * Math.sin(5 * a + 2.1 + f * 2) + 0.06 * Math.sin(7 * a + 0.4 - f) + 0.035 * Math.sin(13 * a + 3 + f * 3) + 0.025 * Math.sin(23 * a + 1.7);
// the high windows of the hangar, and the same ones mirrored in the waxed floor (b: how blurred)
const FEN = /* glsl */ `
  float bVitre(float s, float y, float b) { float q = mod(s + 210.0, 420.0) - 210.0, m = smoothstep(168.0 + b, 168.0 - b, abs(q)) * smoothstep(118.0 - b, 118.0 + b, y) * smoothstep(568.0 + b, 568.0 - b, y);
    float mx = abs(mod(q + 28.0, 56.0) - 28.0), my = abs(mod(y - 118.0 + 45.0, 90.0) - 45.0), k = 1.0 / (1.0 + b * 0.16); return m * (1.0 - k * (1.0 - smoothstep(2.0, 2.4 + b, mx))) * (1.0 - k * (1.0 - smoothstep(2.0, 2.4 + b, my))); }
  vec3 bCiel(float s, float y) { float t = 0.5 + 0.5 * sin(s * 0.011) * sin(s * 0.027 + 2.0), a = smoothstep(150.0 + 90.0 * t, 260.0 + 120.0 * t, y); return mix(vec3(0.56, 0.62, 0.60), vec3(0.95, 1.0, 1.04), a); }`;

/** Adds to a shared matter, after its own grain. Parts: decl, color (diffuseColor), rough, metal, normal (view space), emit. `u` its uniforms. */
function plus(m, key, { decl = "", color = "", rough = "", metal = "", normal = "", emit = "", u = {} }) {
  const own = m.onBeforeCompile;
  m.onBeforeCompile = (sh, r) => {
    own?.call(m, sh, r); Object.assign(sh.uniforms, u);
    sh.fragmentShader = sh.fragmentShader.replace("void main() {", `${decl}\nvoid main() {`).replace("#include <roughnessmap_fragment>", `{ ${color} }\n#include <roughnessmap_fragment>\n${rough}`)
      .replace("#include <metalnessmap_fragment>", `#include <metalnessmap_fragment>\n${metal}`).replace("#include <normal_fragment_maps>", `#include <normal_fragment_maps>\n${normal}`).replace("#include <emissivemap_fragment>", `#include <emissivemap_fragment>\n${emit}`);
  };
  m.customProgramCacheKey = () => "L09-boite-" + key; return m;
}
/** The light of a point: a heart, a long tail, always facing us. */
function halo(to, color, r, at) {
  const u = { uC: { value: new THREE.Color(color) }, uK: { value: 0 }, uR: { value: r } };
  const m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexShader: "uniform float uR; varying vec2 vU; void main() { vU = position.xy; vec4 p = modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0); p.xy += position.xy * uR; gl_Position = projectionMatrix * p; }",
    fragmentShader: "uniform vec3 uC; uniform float uK; varying vec2 vU; void main() { float d = length(vU), a = clamp(1.0 - d, 0.0, 1.0); gl_FragColor = vec4(uC * uK * (a * a * a * 0.45 + 0.9 * exp(-d * d * 60.0)), 1.0); }" }));
  m.frustumCulled = false; m.renderOrder = 30; if (at) m.position.set(...at); to.add(m); return { m, regle(k) { u.uK.value = k; m.visible = k > 0.004; } };
}

const JOUR = {
  ciel: { haut: 0x46565d, milieu: 0x8b9da0, bas: 0xb9c0bc, sol: 0x6f6e6a }, brume: { color: 0xb4bec0, density: 0.00017 },
  soleil: { az: -64, el: 41, color: 0xffedd6, force: 4.5, doux: 1.5, ombre: { at: [-10, 100, 20], r: 600 } }, ambiance: { ciel: new THREE.Color(0xd5e2ea), sol: new THREE.Color(0x88847c), force: 0.55 },
  contre: { az: 142, el: 30, color: 0xcfe2ee, force: 0.9 }, appoint: { az: 24, el: 10, color: 0xffe9d0, force: 0.28 },
  reflets: { force: 0.85, panneaux: [[-60, 44, 60, 24, 0xffffff, 5], [36, 40, 26, 34, 0xf2f7ff, 3], [150, 24, 40, 30, 0xe8f2ff, 2.4], [-130, 20, 40, 26, 0xe8f2ff, 1.8]] },
  lampes: [{ at: [30, 240, -20], color: 0xfff0d8, force: 0, portee: 470 }, { at: [-230, 110, 250], color: 0xffe2b0, force: 0, portee: 330 }],
  projecteur: { at: [TX + 16, 215, 0], vers: [TX - 23, 0, 489], angle: 15, doux: 0.5, color: 0xffb566, force: 0 }, expo: 1, contraste: 1.14, vignette: 0.2, bloom: 0.26, sature: 0.98,
};
const CHAUD = new THREE.Color(0xdde3e4), FROID = new THREE.Color(0x2c66ad), CHAUD2 = new THREE.Color(0x88847c), FROID2 = new THREE.Color(0x12305c);

const OMBRE_BOITE = { at: [-10, 100, 20], r: 600 }, OMBRE_PORTE = { at: [60, 130, 200], r: 300 };
export function buildBoite({ makePersonne, makeElephant, POSES }) {
  const group = new THREE.Group(), r = rng ? rng(909) : Math.random;
  const u = { uOnde: { value: 0 }, uTrou: { value: 0 }, uFers: { value: 0 }, uPlein: { value: 0 }, uTrace: { value: 0 }, uPouls: { value: 0 }, uT: { value: 0 }, uFaible: { value: 0 }, uSombre: { value: 0 }, uNuit: { value: 0 } };

  /* ═════════ THE MATTERS OF THE BOX ═════════ */
  const RIDE = "normal = normalize(normal - mat3(viewMatrix) * (oDir * oPente * 1.15));", LUIT = `{ float o = bOnde(vMat); totalEmissiveRadiance += vec3(1.0, 0.085, 0.010) * o * 0.95; }`, TEINT = "diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.30, 0.018, 0.002), clamp(bOnde(vMat) * 2.2, 0.0, 0.97));";
  const COUPE_C = "vec3 fw = fwidth(vMat); vec4 c = bCoeur(vMat, max(fw.x, max(fw.y, fw.z))); bFer = c.a; diffuseColor.rgb = c.rgb * (1.0 + 0.35 * matG);";
  const AO = "vec3 a = vec3(210.0, 0.0, 170.0) - abs(vec3(vMat.x, 0.0, vMat.z)); a.y = min(vMat.y - 28.0, 268.0 - vMat.y); a = max(a, 0.0); float lo = min(a.x, min(a.y, a.z)), hi = max(a.x, max(a.y, a.z)), mi = a.x + a.y + a.z - lo - hi; diffuseColor.rgb *= (1.0 - 0.5 * exp(-mi / 15.0)) * (1.0 - 0.28 * exp(-hi / 40.0)) * mix(1.0, 0.24, uNuit);";
  const gateau = (key, o = {}) => plus(betonCoupe(0x8f8e8a, { grain: 0.3, pore: 0.15, side: o.side ?? THREE.FrontSide }), key, { decl: `${HASH}${COEUR}float bFer = 0.0;\n${o.decl ?? ""}`, color: (o.avant ?? "") + COUPE_C, rough: "roughnessFactor = mix(roughnessFactor, 0.28, bFer);", metal: "metalnessFactor = mix(metalnessFactor, 0.9, bFer);", normal: o.normal, emit: o.emit, u });
  const tole = (o = {}) => matiere(0xdfe3e4, { rough: 0.4, metal: 0.3, env: 1.1, cell: 0.5, cloud: 0.04, grain: 0.14, rugo: 0.4, fil: [1, 0.04, 1], ...o }), rond = () => tole({ fil: [1, 1, 1], grain: 0.06, metal: 0.4, rough: 0.34 });
  const pareO = { cell: 1.3, cloud: 0.035, grain: 0.07, pore: 0.22, teinte: [0.97, 0.98, 0.985] }, PARE = 0xb7bfc4;
  // fair concrete: the holes of the formwork ties, and (front) the wave, the window, the hole
  const TIES = "{ vec2 q = abs(vMat.z) > 197.5 ? vMat.xy : (abs(vMat.x) > 237.5 ? vMat.zy : vec2(999.0)); vec2 t = vec2(mod(q.x + 27.0, 108.0) - 54.0, mod(q.y - 64.0 + 36.0, 72.0) - 36.0); float d = length(t), w = fwidth(d) + 0.05; if (q.x < 900.0) { diffuseColor.rgb *= 1.0 - 0.42 * smoothstep(2.0 + w, 2.0 - w, d); diffuseColor.rgb *= 1.0 - 0.12 * smoothstep(0.7 + w, 0.7 - w, abs(vMat.y - 208.0)); } }";
  const FISSURES = `if (uTrou > 0.01) { vec2 q = vMat.xy - vec2(${n1(TX)}, ${n1(TY)}); float d = length(q), a = atan(q.y, q.x) / 6.28318 * 11.0, i = floor(a), h = fract(sin(i * 91.7 + 4.0) * 437.5), c = i + 0.25 + 0.5 * h + 0.10 * sin(d * 0.21 + h * 9.0) + 0.05 * sin(d * 0.63 + h * 20.0), L = ${n1(TR)} * uTrou * (1.35 + 1.5 * h * h), e = abs(a - c) * 0.5712 * d, w = 0.75 * (1.0 - smoothstep(${n1(TR * 0.8)}, L, d)); diffuseColor.rgb *= 1.0 - 0.8 * smoothstep(w + 0.35, w, e) * step(d, L); float s = smoothstep(1.55, 1.18, d / (${n1(TR)} * uTrou)); diffuseColor.rgb *= 1.0 - 0.16 * s; }`;
  const D = `${TROU}${ONDE}`, dis = (k, f, win = true) => `if (bTroue(vMat, ${k}, ${n1(f)})${win ? " || bFenetre(vMat)" : ""}) discard;`;
  const M = {
    pare: plus(beton(PARE, pareO), "pare", { color: TIES }), peau: tole(), coeur: gateau("coeur"), peau2: tole(), fer: rond(),
    dedans: plus(peint(0xc6cac8, { rough: 0.6 }), "dedans", { decl: "uniform float uNuit;", color: AO, u }), solClair: plus(peint(0x8b8b87, { rough: 0.45, coat: 0.25 }), "dedans", { decl: "uniform float uNuit;", color: AO, u }), bead: acier({ rough: 0.42, cell: 1, fil: [1, 1, 1], grain: 0.35 }),
  };
  const F = { // the front wall's own
    pare: plus(beton(PARE, pareO), "pareAv", { decl: D, color: dis("1.26", 1.3) + TIES + FISSURES + TEINT, normal: `bOnde(vMat); ${RIDE}`, emit: LUIT, u }), peau: plus(tole(), "peauAv", { decl: D, color: dis("1.05", 0), u }),
    coeur: gateau("coeurAv", { decl: D, avant: `if (bTroue(vMat, mix(0.98, 1.12, (vMat.z - 172.6) / 20.4), 0.0) || (vMat.z > 184.0 && bFenetre(vMat))) discard;`, emit: LUIT }),
    peau2: plus(tole(), "peau2Av", { decl: D, color: dis("1.0", 0, false), u }), fer: plus(rond(), "ferAv", { decl: D, color: dis("1.02", 0, false), emit: LUIT, u }),
    dedans: plus(peint(0xc6cac8, { rough: 0.6 }), "dedansAv", { decl: D, color: dis("1.07", 0.6, false) + AO + TEINT, normal: `bOnde(vMat); ${RIDE}`, emit: LUIT, u }),
  };
  M.pareFond = plus(beton(PARE, pareO), "pareFond", { decl: "uniform float uFaible;", color: TIES + "diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.85, 0.12, 0.03), uFaible * step(abs(vMat.x + 60.0), 92.0) * step(abs(vMat.y - 118.0), 88.0) * step(vMat.z, -197.5));", emit: "totalEmissiveRadiance += vec3(0.5, 0.06, 0.01) * uFaible * step(abs(vMat.x + 60.0), 92.0) * step(abs(vMat.y - 118.0), 88.0) * step(vMat.z, -197.5);", u });
  const ombreTrouee = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking }); // the sun and the lamp inside go through the hole
  ombreTrouee.onBeforeCompile = (sh) => { Object.assign(sh.uniforms, u); sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vMat;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvMat = position;");
    sh.fragmentShader = sh.fragmentShader.replace("#include <common>", `#include <common>\nvarying vec3 vMat;\n${TROU}`).replace("#include <map_fragment>", "#include <map_fragment>\nif (bTroue(vMat, 1.0, 0.0) || (vMat.z > 192.6 && bFenetre(vMat))) discard;"); };

  /* ═════════ THE SIX SIDES. A lot gathers the pieces of one matter, baked in the box's coordinates ═════════ */
  const lots = () => { const L = {}; return { add(k, g, x = 0, y = 0, z = 0) { g.deleteAttribute?.("uv"); if (x || y || z) g.translate(x, y, z); (L[k] ??= []).push(g.index ? g.toNonIndexed() : g); }, pose(to, mats, trouee) { for (const k in L) { const m = mesh(to, mergeGeometries(L[k]), mats[k]); if (trouee) m.customDepthMaterial = ombreTrouee; } } }; };
  const pave = (lot, k, a, b, c) => lot.add(k, new THREE.BoxGeometry(a[1] - a[0], b[1] - b[0], c[1] - c[0]), (a[0] + a[1]) / 2, (b[0] + b[1]) / 2, (c[0] + c[1]) / 2);
  const AXES = { x: [1, 2], y: [0, 2], z: [0, 1] }, IDX = { x: 0, y: 1, z: 2 };
  /** One slab: `axis` its thickness, `o` its outer plane, `s` which way is in, over rectangles of the two other axes. */
  function dalle(lot, axis, o, s, rects) {
    const k = IDX[axis], [ia, ib] = AXES[axis], B = [0, 0, 0];
    for (const [a0, a1, b0, b1] of rects) {
      for (const [name, t0, t1] of COUCHES) { const e = name.startsWith("peau") ? 0.6 : 0; B[k] = [Math.min(o + s * t0, o + s * t1), Math.max(o + s * t0, o + s * t1)]; B[ia] = [a0 - e, a1 + e]; B[ib] = [b0 - e, b1 + e]; pave(lot, name, ...B); }
      const pi = o + s * 28.15; B[k] = [Math.min(o + s * 28, pi), Math.max(o + s * 28, pi)]; B[ia] = [a0, a1]; B[ib] = [b0, b1]; pave(lot, "dedans", ...B);
      for (const [n, t] of NAPPES.entries()) for (const [i, j, i0, i1, j0, j1, dt] of [[ia, ib, a0, a1, b0, b1, 0], [ib, ia, b0, b1, a0, a1, 3.6]]) // two mats of bars, crossed, tied
        for (let q = Math.ceil((j0 + 5) / PAS) * PAS; q <= j1 - 5; q += PAS) { const g = new THREE.CylinderGeometry(RB, RB, i1 - i0 + 2, 14); if (i === 0) g.rotateZ(Math.PI / 2); else if (i === 2) g.rotateX(Math.PI / 2); const c = [0, 0, 0]; c[i] = (i0 + i1) / 2; c[j] = q; c[k] = o + s * (t + dt); lot.add("fer", g, ...c); }
    }
  }
  const panels = [];
  /** `dir` where it is craned in from · `out` where it goes in the exploded view · `pivot` how the cap on its outer edges draws back when the box comes apart */
  function panneau(name, slot, dir, out, mats, trouee, rects, axis, o, s, caps, pivot) {
    const g = new THREE.Group(); group.add(g); const main = new THREE.Group(), bout = new THREE.Group(); g.add(main, bout);
    const cut = AXES[axis][0] === 0, L = lots(), S = lots(), R = cut ? rects.flatMap(([a, b, c, d]) => (a < CX ? [[CX, b, c, d]] : [[a, b, c, d]])) : name === "gauche" ? [] : rects;
    if (R.length) { dalle(L, axis, o, s, R); L.pose(main, mats, trouee); }
    const Rb = cut ? rects.filter((q) => q[0] < CX).map(([a, , c, d]) => [a, CX, c, d]) : name === "gauche" ? rects : []; if (Rb.length) { dalle(S, axis, o, s, Rb); S.pose(bout, M); }
    const cap = [main, bout].map((to, i) => { const C = lots(); for (const [x, y, z] of caps) { const lim = i ? [-999, CX] : [CX, 999], a = [Math.max(x[0], lim[0]), Math.min(x[1], lim[1])]; if (a[1] - a[0] > 0.5) { const q = [a, y, z].map((v, k) => [v[0] - (k === pivot?.[0] ? pivot[1] : 0), v[1] - (k === pivot?.[0] ? pivot[1] : 0)]); pave(C, "pare", ...q); } } const c = new THREE.Group(); if (pivot) c.position.setComponent(pivot[0], pivot[1]); to.add(c); C.pose(c, { pare: M.capot }); return c; });
    const p = { name, g, bout, cap, slot, dir, out, pivot }; panels.push(p); return p;
  }
  M.capot = beton(PARE, pareO); const c = 1.6; // the caps: they hide the layers on the outer edges as long as the box is one piece
  const sol = panneau("sol", 0, [1250, 0, 0], [0, 0, 0], { ...M, dedans: M.solClair }, false, [[-X, X, -Z, Z]], "y", 0, 1, [[[-X - c, X + c], [0, ep], [Z, Z + c]], [[-X - c, X + c], [0, ep], [-Z - c, -Z]], [[X, X + c], [0, ep], [-Z, Z]], [[-X - c, -X], [0, ep], [-Z, Z]]], [1, 0]);
  const fond = panneau("fond", 1, [0, 460, 0], [0, 0, -215], { ...M, pare: M.pareFond }, false, [[-X, X, ep, H - ep]], "z", -Z, 1, [[[X, X + c], [ep, H - ep], [-Z, -Z + ep]], [[-X - c, -X], [ep, H - ep], [-Z, -Z + ep]]], [2, -Z]);
  const droite = panneau("droite", 2, [0, 460, 0], [235, 0, 0], M, false, [[ep, H - ep, -Z + ep, Z - ep]], "x", X, -1, []);
  const gauche = panneau("gauche", 3, [0, 460, 0], [-235, 0, 0], M, false, [[ep, H - ep, -Z + ep, Z - ep]], "x", -X, 1, []);
  const avant = panneau("avant", 4, [0, 460, 0], [-104, 0, 112], F, true, [[-X, OA, ep, H - ep], [OB, X, ep, H - ep], [OA, OB, OH, H - ep]], "z", Z, -1, [[[X, X + c], [ep, H - ep], [Z - ep, Z]], [[-X - c, -X], [ep, H - ep], [Z - ep, Z]]], [2, Z]);
  const plafond = panneau("plafond", 5, [0, 460, 0], [0, 180, 0], M, false, [[-X, X, -Z, Z]], "y", H, -1, [[[-X - c, X + c], [H - ep, H], [Z, Z + c]], [[-X - c, X + c], [H - ep, H], [-Z - c, -Z]], [[X, X + c], [H - ep, H], [-Z, Z]], [[-X - c, -X], [H - ep, H], [-Z, Z]]], [1, H]);

  // the welds: one clean bead at every joint seen from outside · the lifting eyes · the slings of the crane
  const bead = (p, a, b, rr = 0.9) => barre(p, M.bead, a, b, rr, 10), eye = new THREE.TorusGeometry(4.2, 1.1, 10, 24);
  for (const [p, y] of [[avant.g, ep], [avant.g, H - ep]]) { bead(p, [CX, y, Z + 0.2], [y > 99 ? X : OA, y, Z + 0.2]); if (y < 99) bead(p, [OB, y, Z + 0.2], [X, y, Z + 0.2]); }
  bead(fond.g, [CX, ep, -Z - 0.2], [X, ep, -Z - 0.2]); bead(fond.g, [CX, H - ep, -Z - 0.2], [X, H - ep, -Z - 0.2]);
  for (const [p, x, to] of [[droite, X + 0.2, droite.g], [gauche, -X - 0.2, gauche.bout]]) { for (const y of [ep, H - ep]) bead(to, [x, y, -Z + ep], [x, y, Z - ep]); for (const z of [-Z + ep, Z - ep]) bead(to, [x, ep, z], [x, H - ep, z]); void p; }
  for (const x of [-79, 79]) bead(plafond.g, [x, H + 0.1, -Z], [x, H + 0.1, Z], 0.7);
  for (const x of [-150, 150]) for (const z of [-120, 120]) mesh(plafond.g, eye, M.bead, x, H + 3.6, z);
  const EL = [[sol, -120, 120, 60, ep], [fond, -110, 130, -184, H - ep], [droite, 224, 224, 0, H - ep, 90], [gauche, -224, -224, 0, H - ep, 90], [avant, -120, 195, 184, H - ep], [plafond, -150, 150, 0, H]];
  const elingues = EL.map(([p, x0, x1, z, y, dz = 0], i) => { const g = new THREE.Group(); (i === 3 ? gauche.bout : p.g).add(g); for (const [x, s] of [[x0, -1], [x1, 1]]) barre(g, M.cable ??= acierSombre({ rough: 0.6 }), [x, y, z + s * dz], [(x0 + x1) / 2 + s * 14, y + 900, z], 0.9, 8); return g; }); elingues[0].visible = false;

  /* ── inside: two banks of small boxes, a strip of light ── */
  const meuble = new THREE.Group(); group.add(meuble);
  { const nuit = (m) => plus(m, "meuble", { decl: "uniform float uNuit;", color: "diffuseColor.rgb *= mix(1.0, 0.24, uNuit);", u }), corps = nuit(peint(0x6f7678)), facade = nuit(peint(0x9aa1a2, { rough: 0.45 })), L = lots(); pave(L, "corps", [-150, 160], [28, 224], [-170, -130]); pave(L, "corps", [170, 210], [28, 224], [-126, 126]); L.pose(meuble, { corps });
    const portes = new THREE.InstancedMesh(box(28.4, 17.8, 2.6, 0.7, 2), facade, 10 * 10 + 8 * 10), serr = new THREE.InstancedMesh(cyl(1.7, 1.6, 0.3, 20), laiton(), portes.count), m = new THREE.Matrix4(), e = new THREE.Euler(), q = new THREE.Quaternion(), v = new THREE.Vector3(), un = new THREE.Vector3(1, 1, 1), col = new THREE.Color(); let i = 0;
    const pose = (x, y, z, ry) => { q.setFromEuler(e.set(0, ry, 0)); portes.setMatrixAt(i, m.compose(v.set(x, y, z), q, un)); portes.setColorAt(i, col.setScalar(0.86 + 0.24 * r())); const s = Math.sin(ry), k = Math.cos(ry); q.setFromEuler(e.set(Math.PI / 2, 0, -ry, "YXZ")); q.setFromEuler(e.set(Math.PI / 2, ry, 0, "YXZ")); serr.setMatrixAt(i, m.compose(v.set(x + 8 * k + 1.6 * s, y, z - 8 * s + 1.6 * k), q, un)); i++; };
    for (let c0 = 0; c0 < 10; c0++) for (let l = 0; l < 10; l++) pose(-134.5 + c0 * 31, 38 + l * 19.4, -129, 0);
    for (let c0 = 0; c0 < 8; c0++) for (let l = 0; l < 10; l++) pose(169, 38 + l * 19.4, -109 + c0 * 31, -Math.PI / 2);
    for (const o of [portes, serr]) { o.castShadow = o.receiveShadow = true; o.frustumCulled = false; meuble.add(o); } }
  const tube = mesh(plafond.g, new THREE.BoxGeometry(220, 1.4, 12), lueur(0xfff4e2, 1.05), 20, H - ep - 1.4, -20);

  /* ═════════ THE WINDOW IN THE SKIN (bFers) ═════════ */
  const niche = new THREE.Group(); avant.g.add(niche); niche.position.set(-122, 142, 0);
  { const L = lots(), w = 66, h = 74, quad = (k, z0, z1) => { for (const s of [-1, 1]) { const a = new THREE.PlaneGeometry(z1 - z0, 2 * h); a.rotateY(-s * Math.PI / 2); L.add(k, a, s * w, 0, (z0 + z1) / 2); const b = new THREE.PlaneGeometry(2 * w, z1 - z0); b.rotateX(s * Math.PI / 2); L.add(k, b, 0, s * h, (z0 + z1) / 2); } };
    quad("pare", 195, 198); quad("peau", 193, 195); quad("coeur", 182.4, 193); L.add("coeur", new THREE.PlaneGeometry(2 * w, 2 * h), 0, 0, 182.4); L.pose(niche, { pare: M.capot, peau: M.peau, coeur: gateau("niche", { decl: ONDE, emit: "{ float o = bOnde(vMat + vec3(-122.0, 142.0, 0.0)); totalEmissiveRadiance += vec3(1.0, 0.20, 0.055) * o * 0.95; }" }) }); }

  /* ═════════ THE HOLE (bTrou) ═════════ */
  const trou = new THREE.Group(); avant.g.add(trou); trou.position.set(TX, TY, 0); const casse = gateau("casse", { side: THREE.DoubleSide });
  { const N = 84, anneau = (z0, z1, k0, k1, f, mat, steps = 1, amp = 0) => { const P = [], pt = (i, j) => { const a = (i / N) * 2 * Math.PI, t = j / steps, b = Math.sin(Math.PI * t), n = Math.sin(i * 5.3 + j * 2.1) * Math.sin(i * 1.7 - j * 3.3), R = TR * mix(k0, k1, t) * bord(a, f) - amp * b * (0.5 + n * 0.9); return [Math.cos(a) * R, Math.sin(a) * R, mix(z0, z1, t) + amp * 0.18 * b * n]; };
      for (let j = 0; j < steps; j++) for (let i = 0; i < N; i++) { const A = pt(i, j), B = pt(i + 1, j), C = pt(i + 1, j + 1), E = pt(i, j + 1); P.push(...A, ...B, ...C, ...A, ...C, ...E); }
      const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); g.computeVertexNormals(); mesh(trou, g, mat); };
    const p2 = beton(PARE, { ...pareO, side: THREE.DoubleSide }), a2 = tole({ side: THREE.DoubleSide });
    anneau(195, 198.05, 1.2, 1.26, 1.3, p2, 2, 1.5); anneau(193, 195.05, 1.05, 1.05, 0, a2); anneau(172.6, 193, 0.98, 1.12, 0, casse, 9, 6.5); anneau(169.8, 172.6, 1, 1, 0, a2);
    const brun = acierSombre({ rough: 0.82 }); brun.color?.setHex(0x3a2f29);
    for (let i = 0; i < 9; i++) { const a = (i / 9) * 6.2832 + 0.5 * r(), z = 198 - NAPPES[i % 2] - 1.8, R0 = TR * 1.08, L = 9 + 9 * r(), s = i % 3 ? 1 : -1, tw = 0.5 * (r() - 0.5), P = (k, dz) => new THREE.Vector3(Math.cos(a + tw * k) * (R0 - L * k), Math.sin(a + tw * k) * (R0 - L * k), z + dz); mesh(trou, new THREE.TubeGeometry(new THREE.CatmullRomCurve3([P(-0.4, 0), P(0.2, 0), P(0.65, s * 4), P(0.92, s * 11), P(1.0, s * (15 + 6 * r()))]), 18, RB * 0.8, 10), brun); } }
  const rocher = new THREE.IcosahedronGeometry(1, 1); { const p = rocher.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 0.72 + 0.34 * Math.sin(x * 4.1 + y * 2.3) * Math.sin(z * 3.7 - x * 1.9) + 0.16 * Math.sin(y * 7.3 + z * 5); p.setXYZ(i, x * k * 1.15, y * k * 0.8, z * k); } rocher.computeVertexNormals(); }
  const NG = 120, gravats = new THREE.InstancedMesh(rocher, gateau("gravats"), NG); gravats.castShadow = gravats.receiveShadow = true; gravats.frustumCulled = false; group.add(gravats);
  { const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), s = new THREE.Vector3(); for (let i = 0; i < NG; i++) { const big = r() ** 3, a = r() * 6.2832, d = Math.sqrt(r()), z = 1.8 + 10 * big, out = i % 7 !== 0; v.set(TX + Math.cos(a) * d * (out ? 78 : 50), (out ? 0 : ep) + z * (0.45 + 0.5 * (1 - d) * (1 - big)), out ? Z + 14 + Math.abs(Math.sin(a)) * d * 74 : 150 - 40 * r()); m.compose(v, q.setFromEuler(e.set(r() * 6, r() * 6, r() * 6)), s.setScalar(z)); gravats.setMatrixAt(i, m); } }
  // the ray of warm light that comes out of it
  const rai = (() => { const dir = new THREE.Vector3(-39, -215, 489).normalize(), L = 330, g = new THREE.CylinderGeometry(74, 37, L, 48, 1, true); g.translate(0, L / 2, 0); const k = { value: 0 };
    const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: { uK: k }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, vertexShader: "varying vec3 vN, vV; varying float vH; void main() { vec4 p = modelViewMatrix * vec4(position, 1.0); vN = normalize(normalMatrix * vec3(normal.x, 0.0, normal.z)); vV = normalize(-p.xyz); vH = uv.y; gl_Position = projectionMatrix * p; }",
      fragmentShader: "uniform float uK; varying vec3 vN, vV; varying float vH; void main() { float f = clamp(abs(dot(normalize(vN), normalize(vV))), 0.0, 1.0); gl_FragColor = vec4(vec3(1.0, 0.62, 0.28) * uK * f * f * pow(clamp(1.0 - vH, 0.0, 1.0), 1.6), 1.0); }" }));
    m.position.set(TX, TY, Z - 6); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir); m.renderOrder = 20; avant.g.add(m); return { m, k }; })();

  /* ═════════ THE WATCHERS ═════════ */
  const capteurs = new THREE.Group(); group.add(capteurs); const blanc = peint(0xe6e5df), gris = peint(0xaeb3b2), noirci = peint(0x2a2e30), LED = () => lueur(VEILLE, 0);
  // the small seismic box: opens by its lid; inside, a clear crystal pressed between two plates
  const sis = new THREE.Group(); capteurs.add(sis); sis.position.set(BOITE.sismique[0], BOITE.sismique[1], 170);
  mesh(sis, box(10, 12, 1, 0.3), gris, 0, 0, -0.5); for (const s of [-1, 1]) { mesh(sis, box(0.7, 12, 8, 0.25), blanc, s * 4.65, 0, -5); mesh(sis, box(10, 0.7, 8, 0.25), blanc, 0, s * 5.65, -5); }
  const lid = new THREE.Group(); sis.add(lid); lid.position.set(0, -6, -9.2); mesh(lid, box(10.4, 12.4, 0.9, 0.4), blanc, 0, 6, 0); mesh(lid, box(5.2, 0.5, 0.3, 0.1), gris, 0, 8.6, -0.5); mesh(lid, box(5.2, 0.5, 0.3, 0.1), gris, 0, 7.4, -0.5);
  const plaques = [-1, 1].map((s) => mesh(sis, box(6.4, 0.9, 5, 0.2), laiton(), 0, s * 3.2, -5)); mesh(sis, cyl(1.1, 2, 0.2, 24), poli(), 0, 4.6, -5); mesh(sis, cyl(1.1, 2, 0.2, 24), poli(), 0, -4.6, -5);
  const cristal = mesh(sis, cyl(2, 5.4, 0.35, 6), verre({ color: 0xe9f6f4, opacity: 0.62 }), 0, 0, -5, 0, 0.3), etincelle = halo(sis, VEILLE, 4.2, [0.4, 0.4, -7.4]), ledS = mesh(sis, new THREE.SphereGeometry(0.55, 14, 10), LED(), 3, 6.3, -7), hS = halo(sis, VEILLE, 6, [3, 6.6, -7.2]);
  // the heat watcher: a wedge in the corner, its domed lens
  const inf = new THREE.Group(); capteurs.add(inf); inf.position.set(...BOITE.infra); inf.rotation.set(0, -42 * DEG, 0, "YXZ"); mesh(inf, box(10, 15, 6, 1.4), blanc, 0, 0, 0); { const g = new THREE.SphereGeometry(5, 32, 20, 0, 6.2832, 0, 1.75); g.rotateX(Math.PI / 2); const l = mesh(inf, g, peint(0xf4f3ee, { rough: 0.3, coat: 0.6 }), 0, -2.6, 1.6); l.scale.set(0.86, 0.86, 0.62); for (const y of [-4.8, -2.6, -0.4]) mesh(inf, new THREE.TorusGeometry(4.25, 0.09, 6, 40, Math.PI), gris, 0, y, 1.7, Math.PI / 2).scale.setScalar(y === -2.6 ? 1 : 0.88); }
  const bras = mesh(inf, box(3, 3, 12, 0.6), gris, 0, 3, -7), ledI = mesh(inf, new THREE.SphereGeometry(0.6, 14, 10), lueur(SIGNAL, 0), 0, 5.2, 3), hI = halo(inf, SIGNAL, 12, [0, 5.2, 3.6]); void bras;
  // the contact on the frame, its glass tube and its two blades; the magnet on the leaf (it leaves with the door)
  const [ax, ay] = BOITE.aimant, az0 = 151.4, con = new THREE.Group(); capteurs.add(con); con.position.set(ax + 2, ay, az0); con.scale.setScalar(1.5); mesh(con, box(9, 4.4, 1, 0.3), noirci, 0, 0, 0); for (const s of [-1, 1]) mesh(con, box(1.2, 4.4, 3.4, 0.3), blanc, s * 3.9, 0, -1.4);
  const ampoule = mesh(con, cyl(1.05, 6.6, 0.4, 24), verre({ color: 0xe8f4f0, opacity: 0.3 }), 0, 0, -1.8, 0, 0, Math.PI / 2), lameL = lueur(VEILLE, 0.5); ampoule.renderOrder = 4; const lame1 = new THREE.Group(), lame2 = new THREE.Group(); con.add(lame1, lame2); lame1.position.set(-3.2, 0.16, -1.8); lame2.position.set(3.2, -0.16, -1.8); mesh(lame1, box(3.7, 0.24, 0.8, 0.05), laiton(), 1.85, 0, 0); mesh(lame2, box(3.7, 0.24, 0.8, 0.05), laiton(), -1.85, 0, 0);
  const bout = mesh(con, new THREE.SphereGeometry(0.95, 20, 14), lameL, -3.9, 0, -3), hA = halo(con, SIGNAL, 7, [-3.9, 0, -4.2]), gond = new THREE.Group(), AX = BOITE.porteAt; void bout; capteurs.add(gond); gond.position.set(AX[0] + 80, AX[1], AX[2] + 4);
  const aim0 = new THREE.Group(); gond.add(aim0); aim0.scale.setScalar(1.5); aim0.position.set(ax + 13.8 - AX[0] - 80, ay - AX[1], az0 - AX[2] - 4); mesh(aim0, box(8, 4.4, 3, 0.4), noirci, 0, 0, -0.6); mesh(aim0, box(16, 2.4, 0.8, 0.2), gris, 10, 0, 0.9);
  // the wire: up the inner face, through the roof, across the hangar, out by a window. uv.x runs along it
  const V3 = (a) => new THREE.Vector3(...a), [fx, fy, fz] = BOITE.filVers, route = new THREE.CatmullRomCurve3([[-196, 182, 166], [-196, 214, 167], [-196, 262, 166], [-196, 292, 162], [-198, 303, 148], [-214, 304, 128], [-300, 288, 66], [-520, 280, -62], [-740, 302, -178], [fx, fy, fz], [-1210, 402, -470], [-1492, 470, -628]].map(V3), false, "centripetal");
  const mFil = peint(0x26292b, { rough: 0.5 }), own = mFil.onBeforeCompile; mFil.onBeforeCompile = (sh) => { own(sh); Object.assign(sh.uniforms, u); sh.vertexShader = sh.vertexShader.replace("void main() {", "varying float vL; void main() { vL = uv.x;");
    sh.fragmentShader = sh.fragmentShader.replace("void main() {", "varying float vL; uniform float uTrace, uPouls, uT; void main() { if (vL > uTrace) discard;").replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\n{ float q = fract(vL * 3.0 - uT * 0.45), p = exp(-pow((q - 0.5) * 7.0, 2.0)), t = smoothstep(uTrace - 0.05, uTrace, vL) * step(uTrace, 0.995); totalEmissiveRadiance += vec3(0.107, 1.0, 0.434) * (uPouls * (0.16 + 1.3 * p) + 1.4 * t); }"); }; mFil.customProgramCacheKey = () => "L09-boite-fil";
  const wire = mesh(capteurs, new THREE.TubeGeometry(route, 260, 1.6, 12), mFil), manchon = mesh(capteurs, cyl(3.2, 3, 0.6, 32), poli(), -196, H + 1.4, 161);
  const cone = (() => { const g = new THREE.ConeGeometry(150, 330, 40, 1, true); g.translate(0, -165, 0); const k = { value: 0 }, m = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: { uK: k }, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, vertexShader: "varying float vH, vF; varying vec3 vN, vV; void main() { vF = smoothstep(70.0, 170.0, length(cameraPosition - (modelMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz)); vec4 p = modelViewMatrix * vec4(position, 1.0); vH = uv.y; vN = normalize(normalMatrix * normal); vV = normalize(-p.xyz); gl_Position = projectionMatrix * p; }", fragmentShader: "uniform float uK; varying float vH, vF; varying vec3 vN, vV; void main() { float f = clamp(abs(dot(normalize(vN), normalize(vV))), 0.0, 1.0); gl_FragColor = vec4(vec3(1.0, 0.30, 0.10) * uK * vF * f * f * pow(clamp(vH, 0.0, 1.0), 1.5), 1.0); }" })); m.position.set(...BOITE.infra); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), new THREE.Vector3(-150, -150, 215).normalize()); m.renderOrder = 20; capteurs.add(m); return { m, k }; })();

  /* ═════════ WHAT MOVES THE AIR: dust where a panel lands (and where the blow lands), the running weld ═════════ */
  const NP = 7, dust = (() => { const lignes = [[[238, 2, 199], [-238, 2, 199]], [[-200, 30, -170], [238, 30, -199]], [[210, 30, -160], [240, 30, 170]], [[-210, 30, -160], [-240, 30, 170]], [[-200, 30, 200], [-34, 30, 200]], [[-202, 268, 200], [238, 268, 200]], [[TX - 4, TY - 4, Z + 1], [TX + 4, TY + 4, Z + 1]]], per = 22, n = NP * per, a = new Float32Array(n * 3), b = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { const p = (i / per) | 0, [A, B] = lignes[p], t = p === 0 ? r() : ((i % per) + r()) / per; for (let k = 0; k < 3; k++) a[i * 3 + k] = mix(A[k], B[k], t); b.set([p, r(), r()], i * 3); }
    const g = new THREE.InstancedBufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.setAttribute("aP", new THREE.InstancedBufferAttribute(a, 3)); g.setAttribute("aS", new THREE.InstancedBufferAttribute(b, 3)); g.instanceCount = n; const K = new Float32Array(NP);
    const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: { uP: { value: K }, uL: { value: 1 } }, transparent: true, depthWrite: false, vertexShader: `attribute vec3 aP, aS; uniform float uP[${NP}]; varying vec2 vU; varying float vA; void main() { int i = int(aS.x + 0.5); float p = uP[i]; float e = 1.0 - (1.0 - p) * (1.0 - p); vU = position.xy; vA = p <= 0.0 || p >= 1.0 ? 0.0 : (1.0 - p) * smoothstep(0.0, 0.08, p) * (0.6 + 0.4 * aS.z);
      vec3 o = aP + vec3((aS.y - 0.5) * 50.0, 5.0 + 24.0 * aS.z, (aP.z > 0.0 ? 1.0 : -0.5) * 46.0 * (0.4 + aS.y)) * e * (i == 6 ? 0.45 : 1.0); vec4 q = modelViewMatrix * vec4(o, 1.0); q.xy += position.xy * (7.0 + 26.0 * e * (0.6 + 0.6 * aS.z)) * (i == 6 ? 0.55 : 1.0); if (vA <= 0.0) q = vec4(0.0, 0.0, 10.0, 1.0); gl_Position = projectionMatrix * q; }`,
      fragmentShader: "uniform float uL; varying vec2 vU; varying float vA; void main() { float d = clamp(1.0 - dot(vU, vU), 0.0, 1.0); gl_FragColor = vec4(vec3(0.80, 0.79, 0.75) * uL, d * d * vA * 0.5); }" })); m.frustumCulled = false; m.renderOrder = 22; group.add(m); return { K, m }; })();
  const SOUDE = [[[238, 2, 200], [-200, 2, 200]], [[-196, 30, -168], [200, 30, -168]], [[208, 30, -160], [208, 30, 160]], null, [[-200, ep, 201], [-36, ep, 201]], [[-200, H - ep, 201], [238, H - ep, 201]]], arc = new THREE.Group(); group.add(arc);
  const hArc = halo(arc, 0xfff0d6, 46), gerbe = (() => { const n = 46, s = new Float32Array(n * 4); for (let i = 0; i < n; i++) s.set([r(), r(), r(), r()], i * 4); const g = new THREE.InstancedBufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute([0, -1, 0, 1, -1, 0, 1, 1, 0, 0, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.setAttribute("aS", new THREE.InstancedBufferAttribute(s, 4)); g.instanceCount = n; const k = { value: 0 };
    const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: { uK: k, uT: u.uT }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, vertexShader: `attribute vec4 aS; uniform float uT; varying float vA; varying vec2 vU; vec3 P(float t) { float a = aS.x * 6.2832, v = 60.0 + 150.0 * aS.y; return vec3(cos(a) * v * 0.7 * t, (30.0 + 130.0 * aS.z) * t - 300.0 * t * t, abs(sin(a)) * v * t); }
      void main() { float T = 0.34 + 0.3 * aS.w, t = fract(uT / T + aS.x * 7.0) * T; vec4 a = modelViewMatrix * vec4(P(t), 1.0), b = modelViewMatrix * vec4(P(max(t - 0.03, 0.0)), 1.0); vec2 d = a.xy - b.xy; d = length(d) > 0.001 ? normalize(d) : vec2(1.0, 0.0); vec4 q = mix(b, a, position.x); q.xy += vec2(-d.y, d.x) * position.y * 1.1; vA = 1.0 - t / T; vU = position.xy; gl_Position = projectionMatrix * q; }`,
      fragmentShader: "uniform float uK; varying float vA; varying vec2 vU; void main() { gl_FragColor = vec4(mix(vec3(1.0, 0.42, 0.12), vec3(1.0, 0.86, 0.6), vA) * uK * vA * (0.25 + 0.75 * vU.x) * (1.0 - vU.y * vU.y) * 2.4, 1.0); }" })); m.frustumCulled = false; m.renderOrder = 31; arc.add(m); return { m, k }; })();

  /* ═════════ THE WALL FROM INSIDE ITS MATTER: a slice held before the lens, only while the camera stands in the front wall ═════════ */
  const tranche = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, transparent: true, uniforms: { uIn: { value: 0 }, uSens: { value: 1 }, uC: { value: new THREE.Vector3() } }, vertexShader: "varying vec3 vW; varying vec2 vU; void main() { vU = position.xy; vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }",
    fragmentShader: `uniform float uIn, uSens; uniform vec3 uC; varying vec3 vW; varying vec2 vU; ${HASH}${COEUR}
      // a bar at depth D, whole wherever the hollow is deeper than it, gone once we are past it. x: is it there, y: its round
      vec2 barreau(float x, float D, float T, float T0, float w) { float u = clamp((T - D) / ${n1(RB)}, -1.0, 0.0), h = ${n1(RB)} * sqrt(max(1.0 - u * u, 0.0)), q = abs(mod(x + 8.0, 16.0) - 8.0); return vec2(smoothstep(h + w, h - w, q) * step(0.05, h) * (1.0 - smoothstep(D - 1.0, D + 1.5, T0)), sqrt(clamp(1.0 - q * q / ${n1(RB * RB)}, 0.0, 1.0))); }
      void main() { if (uIn < 0.5) discard; float r2 = dot(vU * vec2(1.25, 0.72), vU * vec2(1.25, 0.72)), t0 = 198.0 - uC.z, env = smoothstep(0.0, 6.0, t0) * (1.0 - smoothstep(22.0, 28.0, t0)), t = clamp(t0 + uSens * env * (8.0 * exp(-r2 * 1.5) - 1.5), 0.0, 28.0);
        vec3 p = vec3(uC.xy + (vW.xy - uC.xy) * 30.0, 198.0 - t); float w = fwidth(p.x) + fwidth(p.y), b = fwidth(t) + 0.03; vec4 c = bCoeur(p, w); vec3 k = mix(c.rgb, vec3(0.34, 0.345, 0.34), c.a * 0.7);
        float T = uSens > 0.0 ? t : 28.0 - t, T0 = uSens > 0.0 ? t0 : 28.0 - t0; vec4 D = uSens > 0.0 ? vec4(9.4, 13.0, 20.0, 23.6) : vec4(18.6, 15.0, 8.0, 4.4);
        for (int i = 3; i >= 0; i--) { int n = uSens > 0.0 ? i : 3 - i; vec2 m = barreau(n == 0 || n == 2 ? p.y : p.x, D[n], T, T0, w); float ombre = barreau((n == 0 || n == 2 ? p.y : p.x) + 1.6, D[n] + 0.6, T, T0, 1.4).x; k *= 1.0 - 0.55 * ombre; k = mix(k, vec3(0.50, 0.52, 0.53) * (0.22 + 0.95 * m.y), m.x); }
        vec3 fer = vec3(0.50, 0.525, 0.535) * (0.85 + 0.08 * sin(p.y * 2.3 + sin(p.x * 0.05)) + 0.07 * sin(p.y * 5.1)), pare = vec3(0.46, 0.48, 0.49) * (0.9 + 0.14 * bCell(p / 2.2).y);
        k = mix(k, fer, max(smoothstep(5.0 + b, 5.0 - b, t), smoothstep(25.4 - b, 25.4 + b, t))); k = mix(k, pare, smoothstep(3.0 + b, 3.0 - b, t)); gl_FragColor = vec4(k * (0.10 + 0.98 * exp(-r2 * 1.35)) * mix(1.0, 0.7, env), 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` }));
  tranche.frustumCulled = false; tranche.renderOrder = 999; group.add(tranche); { const q = new THREE.Matrix4(), e = tranche.material.uniforms;
    tranche.onBeforeRender = (_, __, cam) => { const w = cam.matrixWorld.elements, nr = (cam.near ?? 1) * 1.25, x = w[12], y = w[13], z = w[14], dedans = cam.isPerspectiveCamera && avant.g.visible && avant.g.position.lengthSq() < 1 && z > 170 - nr && z < 198 + nr && y > ep && y < H - ep && x > -X && x < X && !(x > OA && x < OB); e.uIn.value = dedans ? 1 : 0; tranche.material.uniformsNeedUpdate = true; if (!dedans) return;
      e.uC.value.set(x, y, z); e.uSens.value = w[10] > 0 ? 1 : -1; const h = nr * Math.tan((cam.fov / 2) * DEG) * 1.05; tranche.matrixWorld.multiplyMatrices(cam.matrixWorld, q.makeScale(h * cam.aspect, h, 1).setPosition(0, 0, -nr)); }; }

  /* ═════════ THE HANGAR ═════════ */
  const hall = new THREE.Group(); group.add(hall); const { x0, x1, z0, z1, h } = HALL, plan2 = (w, hh, rx, ry, x, y, z) => { const g = new THREE.PlaneGeometry(w, hh); if (rx) g.rotateX(rx); if (ry) g.rotateY(ry); return g.translate(x, y, z); }, fixe = (m, recoit = false) => { m.castShadow = false; m.receiveShadow = recoit; return m; };
  const mSol = plus(beton(0x7b7a75, { cell: 9, cloud: 0.1, grain: 0.05, pore: 0, rough: 0.5, rugo: 0.35, teinte: [0.86, 0.86, 0.85] }), "sol", { u, decl: `${FEN}uniform float uPlein, uSombre;`, color: `
      vec2 p = vMat.xz; float zc = mod(p.y + 262.0, 710.0), jour = smoothstep(0.0, 70.0, zc) * (1.0 - smoothstep(480.0, 560.0, zc)); diffuseColor.rgb *= mix(mix(0.62, 0.8, uSombre), 1.0, jour) * mix(1.0, 0.94, smoothstep(9.0, 0.0, abs(mod(p.x + 40.0, 240.0) - 120.0)) * jour);
      vec2 j = abs(mod(p + vec2(130.0, 90.0), 400.0) - 200.0), w = fwidth(p) + 0.02; float l = max(smoothstep(0.8 + w.x, 0.8, j.x), smoothstep(0.8 + w.y, 0.8, j.y)); diffuseColor.rgb *= 1.0 - 0.38 * l / (1.0 + 0.4 * max(w.x, w.y));
      vec2 q = abs(p) - vec2(240.0, 200.0); float d = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0); diffuseColor.rgb *= 1.0 - uPlein * (0.46 * exp(-max(d, 0.0) / 13.0) + 0.2 * exp(-max(d, 0.0) / 60.0));
      vec2 e = abs(q); float mg = mN(vec3(p * 0.9, 3.0)) * mN(vec3(p * 0.17, 9.0)), ligne = max(step(q.y, 24.0) * smoothstep(2.6, 1.6, e.x), step(q.x, 24.0) * smoothstep(2.6, 1.6, e.y)); vec2 g = p - vec2(140.0, 206.0); float arcs = smoothstep(2.0, 1.2, abs(length(g) - 160.0)) * step(0.0, g.y) * step(g.x, 30.0) * step(0.5, fract(atan(g.y, g.x) * 9.0));
      ligne = max(ligne, arcs * (1.0 - uPlein)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.86, 0.86, 0.83), ligne * clamp(0.35 + 1.6 * mg, 0.0, 0.92) * jour); float bande = max(smoothstep(6.0, 5.0, abs(p.y + 560.0)), smoothstep(6.0, 5.0, abs(p.x - 620.0)) * step(-560.0, p.y)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.62, 0.42, 0.10), bande * 0.45);`,
    emit: `{ vec3 v = normalize(vMat - cameraPosition), R = vec3(v.x, -v.y, v.z); float tx = ((R.x > 0.0 ? ${n1(x1)} : ${n1(x0)}) - vMat.x) / (abs(R.x) < 1e-4 ? 1e-4 : R.x), tz = ((R.z > 0.0 ? ${n1(z1)} : ${n1(z0)}) - vMat.z) / (abs(R.z) < 1e-4 ? 1e-4 : R.z), t = min(tx, tz); vec3 k = vMat + R * t; float s = tx < tz ? k.z : k.x;
      vec3 iv = 1.0 / (abs(R) + 1e-4) * sign(R + 1e-6), a = (vec3(-239.0, 0.0, -199.0) - vMat) * iv, b = (vec3(239.0, 296.0, 199.0) - vMat) * iv, lo = min(a, b), hi = max(a, b); float n0 = max(lo.x, max(lo.y, lo.z)), n9 = min(hi.x, min(hi.y, hi.z)), cache = uPlein * step(n0, n9) * step(0.0, n9);
      float f = 0.05 + 0.75 * pow(clamp(1.0 - abs(v.y), 0.0, 1.0), 5.0), b2 = 10.0 + t * 0.035; totalEmissiveRadiance += (bVitre(s, k.y, b2) * bCiel(s, k.y) * (1.0 - cache) * 0.5 + cache * 0.16) * f * (1.0 - 0.75 * uSombre) * (0.75 + 0.5 * mN(vMat * 0.012)); }` });
  fixe(mesh(hall, plan2(x1 - x0, z1 - z0, -Math.PI / 2, 0, (x0 + x1) / 2, 0, (z0 + z1) / 2), mSol), true);
  const mMur = plus(platre(0xa9aeab, { cell: 9, cloud: 0.12 }), "mur", { u, decl: `${FEN}uniform float uSombre; float bV = 0.0; float bS = 0.0;`, color: `bool cote = vMat.x < ${n1(x0 + 1)} || vMat.x > ${n1(x1 - 1)}; bS = cote ? vMat.z : vMat.x; float b = fwidth(bS) + fwidth(vMat.y) + 0.3; bV = bVitre(bS, vMat.y, b); float q = abs(mod(bS + 210.0, 420.0) - 210.0);
      float cadre = smoothstep(184.0 + b, 184.0 - b, q) * smoothstep(100.0 - b, 100.0 + b, vMat.y) * smoothstep(584.0 + b, 584.0 - b, vMat.y); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.13, 0.145, 0.15), cadre); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.20, 0.21, 0.205), smoothstep(97.0 + b, 97.0 - b, vMat.y) * (1.0 - cadre)); diffuseColor.rgb *= mix(1.0, 0.5, smoothstep(80.0, 640.0, vMat.y)) * 0.62; diffuseColor.rgb *= 1.0 - bV;`, emit: `totalEmissiveRadiance += bV * bCiel(bS, vMat.y) * mix(1.3, 0.22, uSombre);` });
  { const w = x1 - x0, d = z1 - z0, mx = (x0 + x1) / 2, mz = (z0 + z1) / 2; fixe(mesh(hall, mergeGeometries([plan2(w, h, 0, 0, mx, h / 2, z0), plan2(w, h, 0, Math.PI, mx, h / 2, z1), plan2(d, h, 0, Math.PI / 2, x0, h / 2, mz), plan2(d, h, 0, -Math.PI / 2, x1, h / 2, mz)]), mMur)); }
  { // steel frame, crane, saw-tooth roof, and what a workshop leaves along its walls
    const acierG = peint(0x59625f + 0x000606, { rough: 0.7 }), ocre = peint(0xa67d32, { rough: 0.6 }), caisse = bois(0x7d6044, { cell: 0.5, cloud: 0.12, grain: 0.2 }), L = lots();
    for (let x = x0 + 40; x <= x1; x += 420) { pave(L, "acierG", [x - 13, x + 13], [0, h], [z0 + 2, z0 + 34]); pave(L, "acierG", [x - 13, x + 13], [0, h], [z1 - 34, z1 - 2]); } for (let z = -1470; z <= z1; z += 420) { pave(L, "acierG", [x0 + 2, x0 + 34], [0, h], [z - 13, z + 13]); pave(L, "acierG", [x1 - 34, x1 - 2], [0, h], [z - 13, z + 13]); }
    for (const [a, b] of [[x0 + 34, x0 + 62], [x1 - 62, x1 - 34]]) pave(L, "acierG", [a, b], [452, 492], [z0, z1]); for (const z of [-960, -880]) pave(L, "ocre", [x0 + 40, x1 - 40], [494, 548], [z - 12, z + 12]); pave(L, "ocre", [470, 610], [548, 590], [-975, -865]); pave(L, "acierG", [537, 541], [330, 548], [-922, -918]); pave(L, "acierG", [541.5, 545.5], [330, 548], [-922, -918]); pave(L, "ocre", [520, 562], [292, 334], [-934, -906]);
    const tas = (x, z, w, hh, d, y = 0) => { pave(L, "caisse", [x, x + w], [y + 8, y + hh], [z, z + d]); for (const q of [0.02, 0.48, 0.94]) pave(L, "caisse", [x + w * q - 1, x + w * q + 7], [y, y + hh + 3], [z - 3, z + d + 3]); };
    tas(420, -1240, 170, 130, 130); tas(612, -1270, 130, 96, 120); tas(450, -1230, 110, 84, 100, 133); tas(-620, -1420, 190, 120, 130); tas(-700, -980, 120, 90, 110); tas(980, -760, 150, 118, 130); tas(1150, -700, 120, 80, 110);
    for (let i = 0; i < 5; i++) { const g = new THREE.BoxGeometry(24, 230, 190); g.rotateZ(-0.16); L.add("pan", g, -1010 + i * 32, 122, -1180); } pave(L, "acierG", [-1060, -840], [0, 14], [-1290, -1070]); for (let i = 0; i < 9; i++) pave(L, "acierG", [80 + (i % 3) * 7, 86 + (i % 3) * 7], [20 + ((i / 3) | 0) * 7, 26 + ((i / 3) | 0) * 7], [-1500, -1120]);
    pave(L, "caisse", [70, 112], [0, 18], [-1420, -1400]); pave(L, "caisse", [70, 112], [0, 18], [-1220, -1200]);
    L.pose(hall, { acierG, ocre, caisse, pan: M.capot }); hall.children.forEach((o) => o.isMesh && (o.castShadow = false));
    const toit = [], verriere = []; for (let k = 0; k < 5; k++) { const z = z1 - k * 640, quad = (y2, z2, y3, z3) => { const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute([x0, y2, z2, x1, y2, z2, x1, y3, z3, x0, y2, z2, x1, y3, z3, x0, y3, z3], 3)); g.computeVertexNormals(); return g; }; toit.push(quad(h, z, h + 230, z - 520)); verriere.push(quad(h + 230, z - 520, h, z - 640)); }
    fixe(mesh(hall, mergeGeometries(toit), platre(0x343a3a, { side: THREE.DoubleSide }))); const v = lueur(0xdfeaf0, 0.6); v.side = THREE.DoubleSide; mesh(hall, mergeGeometries(verriere), v); hall.userData.v = v; }

  /* ═════════ PEOPLE, THE ELEPHANT ═════════ */
  const voleur = makePersonne({ habit: "capuche" }), garde = makePersonne({ habit: "vigile" }), banquier = makePersonne({ habit: "banquier" }), el = makeElephant(); group.add(voleur.group, garde.group, banquier.group, el.group);
  voleur.group.position.set(-70, 0, 405); voleur.group.rotation.y = Math.PI; garde.group.position.set(-330, 0, 430); garde.group.rotation.y = 146 * DEG; banquier.group.position.set(22, 0, 264); banquier.group.rotation.y = Math.PI; el.group.rotation.y = 62 * DEG;
  // the watcher's own picture: someone, warm, in a cold room
  const chaud = makePersonne({ habit: "chaud" });
  chaud.group.position.set(36, ep, 70); chaud.group.rotation.y = 150 * DEG; group.add(chaud.group);
  const main = garde.A?.mainD ?? garde.group, lampe = mesh(main, cyl(2.2, 13, 0.4, 20), acierSombre(), 0, 0, 6, Math.PI / 2), hLampe = halo(main, 0xffe6b8, 26, [0, 0, 14]); void lampe;

  const A = { mur: anchor(avant.g, -170, 200, Z), sol: anchor(sol.g, -120, ep, 60), plafond: anchor(plafond.g, -60, H, 60), coin: anchor(avant.g, CX, H - ep, Z), capteur: anchor(sis, -5, 0, -5), infra: anchor(inf, 0, 0, 4), aimant: anchor(con, 0, 0, -2), fil: anchor(capteurs, -420, 284, -4), trou: anchor(avant.g, ...BOITE.trou.slice(0, 3)), coup: anchor(avant.g, ...BOITE.coup), elephant: el.A.dos };

  /* ═════════ THE STATE ═════════ */
  const DUR = 0.2, START = (i) => i * 0.12, LAND = (i) => START(i) + DUR;
  const pose = (k) => { if (k < 0.76) { const e = 1 - k / 0.76; return 0.03 + 0.97 * e * e * e; } const e = (k - 0.76) / 0.24; return 0.03 * (1 - e * e); }; // the crane brings it, holds it a hand above its place, lets it down: weight
  const pose2 = (k) => { const e = 1 - k; return e * e * e; };
  return {
    group, A,
    update(N, time) {
      const m = clamp01(N.couche - 3), cp = clamp01(N.coupe), ec = clamp01(N.bEclate), slide = cp < 0.12 ? 3 * ss(0, 0.12, cp) : 3 + 900 * Math.pow((cp - 0.12) / 0.88, 2.2);
      u.uOnde.value = N.onde; u.uTrou.value = clamp01(N.bTrou); u.uFers.value = ss(0, 1, N.bFers); u.uTrace.value = clamp01(N.fil) * (1 - ss(0, 0.3, ec)); u.uPouls.value = clamp01(N.capte); u.uT.value = time; u.uFaible.value = N.bFaible ?? 0; u.uSombre.value = N.sombre; u.uNuit.value = ss(0.86, 0.94, m) * (1 - ss(0, 0.5, cp)) * (1 - ss(0, 0.3, ec)) * mix(0.55, 1, clamp01(N.bTrou)); u.uPlein.value = ss(START(0) + DUR * 0.8, LAND(0), m) * (1 - 0.8 * ec);
      let arcI = -1, arcK = 0;
      for (let i = 0; i < panels.length; i++) {
        const p = panels[i], k = clamp01((m - START(i)) / DUR), h0 = i === 0 ? pose2(k) : pose(k), d = clamp01((m - LAND(i)) / 0.2), sw = i ? (1 - k) * k : 0; p.g.visible = k > 0.002;
        // the exploded view goes in a cascade: roof, front, sides, back, floor
        const rang = i === 5 ? 0 : i === 4 ? 0.1 : i === 2 || i === 3 ? 0.2 : i === 1 ? 0.3 : 0.36, e = ec >= 1 ? 1 : ss(rang, rang + 0.64, ec), o = p.out, cran = N.bCote ? Math.max(0, 1 - Math.abs(N.bCote - (i === 0 ? 2 : i === 5 ? 3 : 1))) : 0, ex = e * (1 + 0.2 * cran);
        p.g.position.set(p.dir[0] * h0 + o[0] * ex - (i ? 0 : 60 * cran * e), p.dir[1] * h0 + o[1] * ex, p.dir[2] * h0 + o[2] * ex + (i ? 0 : 60 * cran * e)); p.g.rotation.z = sw * 0.03 * Math.sin(9 * k); p.g.rotation.x = 0;
        p.bout.visible = cp < 0.985; p.bout.position.x = -slide;
        if (p.pivot) for (let q = 0; q < 2; q++) { const c1 = p.cap[q], s = 1 - ss(0, 0.45, e); c1.visible = s > 0.01; c1.scale.setComponent(p.pivot[0], Math.max(0.01, s)); }
        if (i) { const g = elingues[i]; g.visible = k > 0.002 && d < 0.6 && m < 0.999; g.position.y = 700 * d * d; }
        dust.K[i] = m <= 0 || m >= 1 ? 0 : d; if (SOUDE[i] && m > LAND(i) && m < LAND(i) + 0.13 && m < 1) { arcI = i; arcK = (m - LAND(i)) / 0.13; }
      }
      if (N.pEclate > 0.5) { for (const p of panels) p.g.visible = false; arcI = -1; } // the exploded DOOR: cut on it with pEclate already past 0.5
      dust.K[6] = clamp01(N.onde / 0.3); dust.m.material.uniforms.uL.value = 1 - 0.55 * N.sombre;
      meuble.visible = m > START(3) && N.pEclate <= 0.5; { const k = clamp01((m - START(3)) / DUR); meuble.position.y = 460 * pose(k); }
      arc.visible = arcI >= 0; if (arcI >= 0) { const S = SOUDE[arcI], a = Math.sin(Math.PI * arcK), f = 0.85 + 0.15 * Math.sin(time * 23) * Math.sin(time * 37); arc.position.set(mix(S[0][0], S[1][0], arcK), mix(S[0][1], S[1][1], arcK), mix(S[0][2], S[1][2], arcK)); hArc.regle(2.6 * Math.min(1, 3 * a) * f); gerbe.k.value = Math.min(1, 3 * a); }
      const whole = 1 - ss(0, 0.2, ec); tube.material.userData.regle(mix(0.35, 1.05, clamp01(N.couche - 3.9)) * whole + 0.25);

      niche.visible = N.bFers > 0.01; { const k = Math.max(0.01, u.uFers.value); niche.scale.set(k, k, 1); }
      const bt = u.uTrou.value; trou.visible = bt > 0.01; trou.scale.set(Math.max(0.01, bt), Math.max(0.01, bt), 1); gravats.visible = bt > 0.02 && m > 0.99; gravats.count = Math.max(1, Math.round(NG * bt)); rai.m.visible = bt > 0.05; rai.k.value = bt * (0.55 + 0.35 * N.sombre);

      const s = N.couche - 4; capteurs.visible = (s > 0.01 || N.fil > 0.01) && N.pEclate <= 0.5;
      const a1 = ss(0.02, 0.26, s), a2 = ss(0.34, 0.58, s), a3 = ss(0.62, 0.9, s), p1 = a1 * (1 - ss(0.3, 0.42, s)), p2 = a2 * (1 - ss(0.62, 0.74, s)), p3 = a3 * (1 - ss(0.92, 1, s));
      sis.visible = a1 > 0.01; sis.position.set(BOITE.sismique[0] + avant.g.position.x, BOITE.sismique[1], 170 + avant.g.position.z - 60 * (1 - a1) * (1 - a1)); inf.visible = a2 > 0.01; inf.position.y = BOITE.infra[1] - 50 * (1 - a2) * (1 - a2); inf.position.z = BOITE.infra[2] + fond.g.position.z; con.visible = gond.visible = a3 > 0.01; con.position.z = az0 - 40 * (1 - a3) * (1 - a3);
      const ca = clamp01(N.capte), o = ss(0, 0.35, ca); lid.rotation.x = -118 * DEG * o; plaques[0].position.y = -3.2 + 0.32 * o; plaques[1].position.y = 3.2 - 0.32 * o; cristal.scale.y = 1 - 0.1 * o; etincelle.regle(1.5 * ss(0.3, 0.55, ca) * (0.8 + 0.2 * Math.sin(time * 5)));
      ledS.material.userData.regle(0.25 + 2 * Math.max(p1, ca)); hS.regle(0.5 * Math.max(p1, ca)); const nf = clamp01(N.infra); ledI.material.color.set(nf > 0.02 ? SIGNAL : VEILLE).multiplyScalar(0.25 + 2 * Math.max(p2, nf)); hI.regle(0.7 * nf); cone.m.visible = nf > 0.02; cone.k.value = 0.55 * nf;
      const ai = clamp01(N.aimant); lame1.rotation.z = 0.16 * ai; lame2.rotation.z = 0.10 * ai; lameL.color.set(ai > 0.02 ? SIGNAL : VEILLE).multiplyScalar(0.35 + 0.75 * Math.max(p3, ai)); hA.regle(0.6 * ai); gond.rotation.y = 105 * DEG * N.pOuvre;
      wire.visible = u.uTrace.value > 0.004; manchon.visible = u.uTrace.value > 0.08 && m > 0.99; chaud.group.visible = nf > 0.02;

      const bg = Math.round(N.bGens); voleur.group.visible = bg === 1; garde.group.visible = bg === 2; banquier.group.visible = bg === 3; if (bg === 3) banquier.pose(POSES.ouvre); if (bg === 2) garde.pose(POSES.bras); if (bg === 1) voleur.pose(POSES.debout); hLampe.regle(bg === 2 ? 1.6 : 0);
      const ep1 = clamp01(N.elephant); el.group.visible = ep1 > 0.01; el.group.position.set(-330 - 420 * (1 - ep1), 0, 250 - 60 * (1 - ep1)); el.pose(0.5 + 0.5 * Math.sin(ep1 * 12.57 + time * 0.9 * ep1));
      hall.userData.v.userData.regle(0.6 - 0.42 * N.sombre);
    },
    lumiere(N) {
      const pres = N.couche <= 3.2 || N.pEclate > 0.5 || N.pCoupe > 0.5; JOUR.soleil.ombre = pres && !N.elephant ? OMBRE_PORTE : OMBRE_BOITE; // tight on the door (a cut only)
      const L = JOUR, k = N.sombre, f = clamp01(N.infra), plein = clamp01((N.couche - 3.8) * 6), bt = clamp01(N.bTrou);
      L.soleil.force = 4.5 * (1 - 0.66 * k) * (1 - 0.94 * f); L.ambiance.force = 0.55 * (1 - 0.5 * k) * (1 + 0.5 * f); L.ambiance.ciel.lerpColors(CHAUD, FROID, f); L.ambiance.sol.lerpColors(CHAUD2, FROID2, f); L.contre.force = 0.9 * (1 - 0.2 * k) * (1 - 0.8 * f); L.appoint.force = 0.28 * (1 - 0.6 * k) * (1 - f);
      L.lampes[0].color = bt > 0.02 ? 0xffb36a : 0xfff0d8; L.lampes[0].force = mix(1.15, 0.07, bt) * plein * (1 - 0.92 * f) * (1 - 0.7 * clamp01(N.bEclate)); L.lampes[1].force = Math.round(N.bGens) === 2 ? 0.7 : 0; L.projecteur.force = bt * plein * 30; L.expo = 1 - 0.1 * k; return L;
    },
  };
}
export const LIEUX_BOITE = [SET.HANGAR];
