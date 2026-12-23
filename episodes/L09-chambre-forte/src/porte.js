// DOSSIER L09 — THE HERO: the door. Seven tonnes, enamel petrol blue, brushed steel, ten polished bolts. docs/L09-decors.md › porte.js
//   buildPorte() → { group, feuille, A, update(N, time, px) }
//     group  the door's own frame (plan.js · PORTE): x 0 middle, y 0 bottom, z 0 its OUTER face. world.js stands it in the box (HANGAR) or in the vault room's end wall (SALLE).
//     A      volant cadran tole coeur vitre serrure horloge penes capot barre verrou marche gond attaque (+ disques barrette ressort cable doigt) — Object3D that follow the part, exploded or not
//   reads    couche (≥ 1 it is there; 1 → 2 the lock, 2 → 3 the clock, 5 → 6 the glass come in and settle, the enamel turning to smoked glass while they do) · pOuvre pPenes pVolant ·
//            pEclate pOrgane pRayx · pCadran pDisques pBarre pFaux · pHeure pVerrou · pVitre pRessort · pCoupe pAttaque pChauffe pPerce pBeton pFumee pOutil · set · (optional) pGonds the hinges fall, the door stays
//   How it is made — every still piece is baked in the leaf's own centimetres, one mesh per part and per matter (`lot`). One shader wrapper (`P`) on top of matieres.js gives them all: the saw cut
//   (x < uCut is gone), the hole that eats steel then concrete (`cavite`, the same function digs the skin, the section and the bowl), the heat, the light of the sparks, the smoked glass, the dimming.
import * as THREE from "three";
import { mergeGeometries } from "@kit/build3d.js";
import { PORTE, ECLATE, SET, DEG, ss, clamp01, mix } from "./plan.js";
import { email, acier, poli, laiton, acierSombre, betonCoupe, bois, peint, verre, matiere, mesh, anchor, rng, box, cyl, lathe, plate as plaque, toile } from "./matieres.js";

const { w, h, attaque: [ATX, ATY] } = PORTE, W2 = w / 2;
const YDIS = 150; // the second spring bolt: between two bolts (plan.js says 170: a bolt is already there)

/* ═════════ geometry, baked ═════════ */
const plate = (o, d, k = {}) => plaque(o, d, { curveSegments: 8, ...k }); // small radii: eight facets are enough
const nu = (geo) => { // position, normal, uv and nothing else, unindexed: what merges with anything
  const g = geo.index ? geo.toNonIndexed() : geo, o = new THREE.BufferGeometry(), n = g.attributes.position.count;
  o.setAttribute("position", new THREE.BufferAttribute(Float32Array.from(g.attributes.position.array), 3)); o.setAttribute("normal", new THREE.BufferAttribute(Float32Array.from(g.attributes.normal.array), 3));
  o.setAttribute("uv", new THREE.BufferAttribute(g.attributes.uv ? Float32Array.from(g.attributes.uv.array) : new Float32Array(n * 2), 2)); return o;
};
const mx = new THREE.Matrix4(), qx = new THREE.Quaternion(), ex = new THREE.Euler(), px3 = new THREE.Vector3(), sx3 = new THREE.Vector3();
const rr = (wd, hg, r, cx = 0, cy = 0, s = new THREE.Shape()) => { const a = cx - wd / 2, b = cx + wd / 2, c = cy - hg / 2, d = cy + hg / 2; s.moveTo(a + r, c); s.lineTo(b - r, c); s.absarc(b - r, c + r, r, -Math.PI / 2, 0); s.lineTo(b, d - r); s.absarc(b - r, d - r, r, 0, Math.PI / 2); s.lineTo(a + r, d); s.absarc(a + r, d - r, r, Math.PI / 2, Math.PI); s.lineTo(a, c + r); s.absarc(a + r, c + r, r, Math.PI, Math.PI * 1.5); return s; };
const cadre = (W, H, r, w2, h2, r2, cx = 0, cy = 0, cx2 = cx, cy2 = cy) => { const s = rr(W, H, r, cx, cy); s.holes.push(rr(w2, h2, r2, cx2, cy2, new THREE.Path())); return s; };
/** A toothed wheel (or a fluted knob): n teeth between r0 and r1. */
const denture = (n, r0, r1, flat = 0.5, hole = 0) => { const s = new THREE.Shape(); for (let i = 0; i < n; i++) { const a = (i / n) * 6.28319, p = 6.28319 / n; for (const [k, r] of [[0, r0], [(1 - flat) * 0.4, r1], [(1 - flat) * 0.4 + flat, r1], [(1 - flat) * 0.8 + flat, r0]]) { const t = a + k * p; s[i + k ? "lineTo" : "moveTo"](Math.cos(t) * r, Math.sin(t) * r); } } s.closePath(); if (hole) { const p = new THREE.Path(); p.absarc(0, 0, hole, 0, 6.28319, true); s.holes.push(p); } return s; };
/** Crushed stones lying flat in the plane x, y (facing +z): fans of 5 to 8 sides. `keep(x, y)` says where. */
function eclats(n, W, H, r0, r1, seed, long = 1) {
  const R = rng(seed), P = [];
  for (let i = 0; i < n; i++) {
    const cx = (R() - 0.5) * W, cy = (R() - 0.5) * H, r = r0 + (r1 - r0) * R() ** 2.4, k = 5 + Math.floor(R() * 4), t0 = R() * 6.28, el = long * (0.7 + 0.6 * R()), ca = Math.cos(t0), sa = Math.sin(t0), pts = [];
    if (Math.abs(cx) + r * long > W / 2 || Math.abs(cy) + r * long > H / 2) continue;
    for (let j = 0; j < k; j++) { const a = (j / k) * 6.28 + (R() - 0.5) * 0.5, q = r * (0.75 + 0.4 * R()), x = Math.cos(a) * q * el, y = (Math.sin(a) * q) / Math.sqrt(long); pts.push([cx + x * ca - y * sa, cy + x * sa + y * ca]); }
    for (let j = 1; j < k - 1; j++) P.push(...pts[0], 0, ...pts[j], 0, ...pts[j + 1], 0);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); g.computeVertexNormals(); return g;
}

/* ═════════ the shader every matter of the door wears ═════════ */
const U = { uInv: { value: new THREE.Matrix4() }, uCut: { value: -999 }, uGauche: { value: new THREE.Vector3(-1, 0, 0) }, uPt: { value: new THREE.Vector2(ATX, ATY) }, uPerce: { value: 0 }, uBeton: { value: 0 }, uChauffe: { value: 0 }, uCuit: { value: 0 }, uFeu: { value: 0 }, uFeuP: { value: new THREE.Vector3(ATX, ATY, 16) }, uFiss: { value: 0 } };
const CAVITE = /* glsl */ `
  uniform vec2 uPt; uniform float uPerce, uBeton;
  float bordure(float a, float z) { return 1.0 + 0.085 * sin(a * 3.0 + 1.0) + 0.05 * sin(a * 7.0 + z * 0.4) + 0.028 * sin(a * 13.0 - z * 0.9); }
  /** Radius of what is gone at the depth z, in the direction a: a melted funnel in the steel, a wider bowl in the concrete behind it. */
  float cavite(float z, float a) {
    float st = 9.2 * uPerce * bordure(a, z);
    if (z > -6.1) return st * (1.0 + 0.035 * (min(z, 1.0) + 6.0));
    float D = 24.2 * uBeton; if (D < 0.08) return 0.0;
    float t = (-6.1 - z) / D; if (t >= 1.0) return 0.0;
    return st * (1.0 + 1.05 * sqrt(t) * (1.0 - t)) * sqrt(max(0.0, 1.0 - t * t)) * (1.0 + 0.05 * sin(a * 9.0 + z * 1.3) + 0.04 * sin(z * 2.1 + a * 4.0));
  }`;
const HEAD_V = "uniform mat4 uInv; varying vec3 vP, vPn;", POS_V = `
      { vec4 pw = vec4(transformed, 1.0);
      #ifdef USE_INSTANCING
        pw = instanceMatrix * pw;
      #endif
        vP = (uInv * modelMatrix * pw).xyz; vPn = mat3(uInv) * mat3(modelMatrix) * objectNormal; }`;
const HEAD_F = /* glsl */ `
  uniform float uCut; uniform float uChauffe, uCuit, uFeu, uFiss, uDim, uVif, uX, uXa, uA; uniform vec3 uGauche, uFeuP, uVifC; varying vec3 vP, vPn; float dTrou = 99.0;
  ${CAVITE}
  vec3 braise(float T) { T = clamp(T, 0.0, 1.0); return vec3(0.42, 0.02, 0.001) * smoothstep(0.04, 0.3, T) * (0.3 + T) + vec3(1.0, 0.24, 0.01) * smoothstep(0.24, 0.62, T) * 0.95 + vec3(1.1, 0.75, 0.17) * smoothstep(0.62, 0.98, T) * 1.7; }
  float hF(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  vec2 vF(vec2 x) { vec2 n = floor(x), f = fract(x); float a = 9.0, b = 9.0; for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) { vec2 g = vec2(float(i), float(j)); vec2 r = g + 0.15 + 0.7 * vec2(hF(n + g), hF(n + g + 7.3)) - f; float d = length(r); if (d < a) { b = a; a = d; } else if (d < b) b = d; } return vec2(a, b); }`;
/** Dress a matter for the door. G: its group's numbers. flags: MANGE the hole eats it · CHAUD it is steel, it glows · PEAU the enamel, it chars · FUME turns to smoked glass · PLAN lies in the cut itself · FISSURE the pane. */
function P(m, G, ...flags) {
  const base = m.onBeforeCompile, key = flags.join("+");
  m.defines = { ...m.defines }; for (const f of flags) m.defines[f] = ""; m.defines.GARDE = G === garniture ? "+ 1.6" : ""; // the dial leaves whole with its half
  m.shadowSide = THREE.BackSide;
  m.onBeforeCompile = (sh, r) => {
    base.call(m, sh, r); Object.assign(sh.uniforms, U, G);
    const creux = flags.includes("CREUX");
    sh.vertexShader = sh.vertexShader.replace("#include <common>", `#include <common>\n${HEAD_V}${creux ? CAVITE + "float hB(vec3 p) { return fract(sin(dot(p, vec3(12.9898, 78.233, 37.719))) * 43758.5453); } float vB(vec3 x) { vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f); return mix(mix(mix(hB(i), hB(i + vec3(1, 0, 0)), f.x), mix(hB(i + vec3(0, 1, 0)), hB(i + vec3(1, 1, 0)), f.x), f.y), mix(mix(hB(i + vec3(0, 0, 1)), hB(i + vec3(1, 0, 1)), f.x), mix(hB(i + vec3(0, 1, 1)), hB(i + vec3(1, 1, 1)), f.x), f.y), f.z); }" : ""}`).replace("vMat = position *", "vMat = transformed *")
      .replace("#include <begin_vertex>", `#include <begin_vertex>${creux ? `
      { float a = position.x, s = position.y; // the hollow itself: an angle, a depth
        #ifdef CHAUD
          float z = mix(1.0, -6.1, s), r = cavite(z, a);
        #else
          float D = max(0.1, 24.2 * uBeton), z = -6.12 - D * s, r = cavite(z, a); vec2 c = vec2(cos(a), sin(a)); r *= 1.0 + smoothstep(0.0, 0.08, s) * (0.3 * (vB(vec3(c * r, z) * 0.55) - 0.5) + 0.16 * (vB(vec3(c * r, z) * 1.3 + 9.0) - 0.5));
        #endif
        transformed = vec3(uPt + vec2(cos(a), sin(a)) * r, z); }` : ""}${POS_V}`);
    sh.fragmentShader = sh.fragmentShader.replace("#include <common>", `#include <common>\n${HEAD_F}`)
      .replace("#include <clipping_planes_fragment>", `#include <clipping_planes_fragment>
      #ifndef PLAN
        if (vP.x < uCut GARDE) discard;
      #endif
      #if defined(MANGE) || defined(CREUX)
        if (uPerce > 0.001 || uChauffe > 0.001) { vec2 q = vP.xy - uPt; float r = length(q), R = r < 60.0 ? cavite(vP.z, atan(q.y, q.x)) : 0.0; dTrou = r - R;
        #ifdef MANGE
          if (r < R) discard;
        #endif
        }
      #endif`)
      .replace("#include <color_fragment>", `#include <color_fragment>
      diffuseColor.rgb *= uDim;`)
      .replace("#include <emissivemap_fragment>", `#include <emissivemap_fragment>
      #ifdef DOUBLE_SIDED
        if (!gl_FrontFacing && uCut > -200.0) { normal = normalize((viewMatrix * vec4(uGauche, 0.0)).xyz); totalEmissiveRadiance += diffuseColor.rgb * 0.16; } // the inside of a sawn solid is its section
      #endif
      #ifdef PEAU
        { vec2 g = vec2(sin(vP.x * 0.083 + vP.y * 0.031) + 0.6 * sin(vP.y * 0.061 + 2.0 + vP.x * 0.12), sin(vP.y * 0.071 + vP.x * 0.043 + 1.0) + 0.6 * sin(vP.x * 0.127 + vP.y * 0.1)) * 0.0045; // a real sheet is never a mirror
          vec3 bump = (viewMatrix * vec4(-uGauche * g.x + vec3(0.0, g.y, 0.0), 0.0)).xyz; normal = normalize(normal + bump);
          #ifdef USE_CLEARCOAT
            clearcoatNormal = normalize(clearcoatNormal + bump * 1.3);
          #endif
          if (uCuit > 0.001) { vec2 q = vP.xy - uPt; float n = mN(vec3(vP.xy * 0.9, 3.0)) * 2.6 + mN(vec3(vP.xy * 0.28, 9.0)) * 4.0, up = max(0.0, q.y);
            float nu_ = 1.0 - smoothstep(-0.6, 0.8, dTrou + n - 9.5 * uCuit), cloque = 1.0 - smoothstep(0.0, 6.0, dTrou + n - 11.0 * uCuit), suie = uCuit * exp(-q.x * q.x / (90.0 + 5.0 * up) - (q.y < 0.0 ? q.y * q.y / 120.0 : up / 34.0));
            diffuseColor.rgb *= 1.0 - 0.72 * max(cloque * 0.9, suie); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.115, 0.095, 0.08) * (0.7 + 0.25 * n * 0.3), nu_); roughnessFactor = mix(roughnessFactor, 0.62, max(nu_, cloque)); metalnessFactor = mix(metalnessFactor, 0.7, nu_); } }
      #endif
      #if defined(CHAUD) || defined(PEAU)
        if (uChauffe > 0.001) totalEmissiveRadiance += braise(pow(clamp(uChauffe, 0.0, 1.0), 0.62) * exp(-max(0.0, dTrou) / (2.2 + 3.4 * uChauffe)) * (0.8 + 0.2 * mN(vP * 1.1)));
      #elif defined(MANGE) || defined(CREUX)
        { float c = exp(-max(0.0, dTrou) / 5.0) * uCuit; diffuseColor.rgb *= 1.0 - 0.3 * c * smoothstep(-22.0, -6.0, vP.z); totalEmissiveRadiance += vec3(0.7, 0.09, 0.015) * uChauffe * c * smoothstep(-13.0, -6.0, vP.z); }
      #endif
      #ifdef FISSURE
        { float av = uFiss * 215.0 - length(vP.xy - uPt); if (av > 0.0) { vec2 c = vF(vP.xy / 3.1), e = vF(vP.xy / 3.1 + 40.0); float w = fwidth(vP.x) + fwidth(vP.y), l = 1.0 - smoothstep(0.05, 0.05 + 0.35 * w + 0.05, c.y - c.x); l = max(l, 0.16) * smoothstep(0.0, 10.0, av);
          totalEmissiveRadiance += vec3(0.62, 0.8, 0.74) * l * 0.5; diffuseColor.a = mix(diffuseColor.a, 0.96, l); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.85, 0.95, 0.92), l); } }
      #endif
      { vec3 fl = uFeuP - vP; float fd = dot(fl, fl); totalEmissiveRadiance += diffuseColor.rgb * vec3(1.0, 0.46, 0.17) * uFeu * (1.0 - 0.6 * metalnessFactor) * max(dot(normalize(vPn), fl) / sqrt(fd + 1.0), 0.0) * 700.0 / (fd + 260.0); } // the sparks light the door
      totalEmissiveRadiance += uVifC * uVif * (0.1 + 0.9 * pow(clamp(1.0 - abs(dot(normal, normalize(vViewPosition))), 0.0, 1.0), 2.0));`)
      .replace("#include <opaque_fragment>", `{ float f = pow(clamp(1.0 - abs(dot(normal, normalize(vViewPosition))), 0.0, 1.0), 3.0); diffuseColor.a *= uA;
      #ifdef FUME
        #ifdef PIERRE
          diffuseColor.a *= 1.0 - uX; if (uX > 0.985) discard;
        #else
          diffuseColor.a *= mix(1.0, mix(uXa, 0.55, f), uX);
        #endif
      #endif
      }
      #include <opaque_fragment>`);
    if (!sh.fragmentShader.includes("float mN(")) sh.fragmentShader = sh.fragmentShader.replace("uniform float uCut;", "float mN(vec3 p) { return 0.5; }\n  uniform float uCut;");
  };
  m.customProgramCacheKey = () => "L09-porte-" + m.type + key + m.defines.GARDE;
  return m;
}
let garniture = null; // the trim's group (set when the door is built)
/** Shadows are sawn too: what is taken away casts nothing. */
const ombre = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking });
ombre.onBeforeCompile = (sh) => { Object.assign(sh.uniforms, U); sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nuniform mat4 uInv; varying float vPx;").replace("#include <begin_vertex>", "#include <begin_vertex>\n vPx = (uInv * modelMatrix * vec4(transformed, 1.0)).x;"); sh.fragmentShader = sh.fragmentShader.replace("#include <common>", "#include <common>\nuniform float uCut; varying float vPx;").replace("#include <clipping_planes_fragment>", "#include <clipping_planes_fragment>\n if (vPx < uCut) discard;"); };

export function buildPorte() {
  const group = new THREE.Group(), corps = new THREE.Group(), axe = new THREE.Group(), feuille = new THREE.Group(); group.add(corps); corps.add(axe); // axe: the hinge
  axe.position.set(PORTE.gondX, 0, PORTE.gondZ); feuille.position.set(-PORTE.gondX, 0, -PORTE.gondZ); axe.add(feuille);

  /* ── matters: one set per part, so that each can step back, glow, turn to glass on its own ── */
  const G = {}, MATS = {}, groupe = (k) => (G[k] ??= { uDim: { value: 1 }, uVif: { value: 0 }, uVifC: { value: new THREE.Color(0x5cffb0) }, uX: { value: 0 }, uXa: { value: 0.1 }, uA: { value: 1 } });
  garniture = groupe("garniture");
  const usure = toile(1024, 1024, (c, W, H) => { // the enamel after twenty years: hands around the wheel, a few chips along the edge, boots at the bottom
    const R = rng(907); c.fillStyle = "#ffffff"; c.fillRect(0, 0, W, H); const X = (x) => (x / 140 + 0.5) * W, Y = (y) => H - ((y - 8) / 200) * H;
    for (const [x, y, r, a] of [[24, 106, 40, 0.13], [-20, 122, 24, 0.1], [0, 14, 60, 0.12], [-60, 110, 18, 0.07]]) { const g = c.createRadialGradient(X(x), Y(y), 0, X(x), Y(y), (r / 140) * W); g.addColorStop(0, `rgba(30,26,20,${a})`); g.addColorStop(0.55, `rgba(30,26,20,${a * 0.6})`); g.addColorStop(1, "rgba(30,26,20,0)"); c.fillStyle = g; c.fillRect(0, 0, W, H); }
    c.lineCap = "round"; for (let i = 0; i < 90; i++) { const a = R() * 6.28, r = 27 + 10 * R(), x = 24 + Math.cos(a) * r, y = 106 + Math.sin(a) * r, l = 1 + 5 * R(); c.strokeStyle = `rgba(${R() > 0.5 ? "255,255,255" : "18,30,34"},${0.05 + 0.1 * R()})`; c.lineWidth = 0.8 + R(); c.beginPath(); c.moveTo(X(x), Y(y)); c.lineTo(X(x - Math.sin(a) * l), Y(y + Math.cos(a) * l)); c.stroke(); }
    for (let i = 0; i < 46; i++) { const x = (R() - 0.5) * 130, y = 10 + 16 * R() ** 2; c.strokeStyle = `rgba(14,20,22,${0.06 + 0.14 * R()})`; c.lineWidth = 1 + 2 * R(); c.beginPath(); c.moveTo(X(x), Y(y)); c.lineTo(X(x + 9 * (R() - 0.3)), Y(y + 1.5 * R())); c.stroke(); }
    for (let i = 0; i < 70; i++) { const e = Math.floor(R() * 4), t = R(), x = e < 2 ? (e ? 1 : -1) * (68 - 0.9 * R()) : (t - 0.5) * 136, y = e < 2 ? 10 + 194 * t : e === 2 ? 10 + R() : 206 - R(); c.fillStyle = `rgba(${R() > 0.4 ? "236,240,240" : "12,18,20"},${0.35 + 0.4 * R()})`; c.beginPath(); c.ellipse(X(x), Y(y), 1 + 3.2 * R() ** 2, 1 + 2 * R(), R() * 3, 0, 6.3); c.fill(); }
  });
  usure.wrapS = usure.wrapT = THREE.RepeatWrapping; usure.repeat.set(1 / 140, 1 / 200); usure.offset.set(0.5, -8 / 200);
  const heures = toile(256, 256, (c) => { c.fillStyle = "#f3efe4"; c.fillRect(0, 0, 256, 256); c.translate(128, 128); c.strokeStyle = "#1c1d1e"; c.lineCap = "butt"; for (let i = 0; i < 60; i++) { const big = i % 5 === 0; c.lineWidth = big ? (i % 15 ? 9 : 14) : 2.4; c.beginPath(); c.moveTo(0, -118); c.lineTo(0, big ? (i % 15 ? -88 : -78) : -106); c.stroke(); c.rotate(Math.PI / 30); } c.lineWidth = 2; c.beginPath(); c.arc(0, 0, 60, 0, 6.3); c.stroke(); });
  const gris = (o) => matiere(0x8b9194, { rough: 0.42, metal: 0.8, env: 1.15, cell: 0.6, cloud: 0.07, grain: 0.07, rugo: 0.3, ...o }), DOUX = { cell: 0.32, grain: 0.1, cloud: 0.035, rugo: 0.45 }, V = { fil: [1, 0.03, 1] };
  const FAIRE = {
    acierH: () => acier({ ...DOUX }), acierV: () => acier({ ...DOUX, ...V }), grisH: () => gris({ fil: [0.03, 1, 1] }), grisV: () => gris(V), poli: () => poli(), laiton: () => { const m = laiton({ rough: 0.3, metal: 0.82 }); m.color.set(0xc4a266); return m; }, sombre: () => acierSombre({ rough: 0.55 }), platine: () => matiere(0x4b5356, { rough: 0.6, metal: 0.3, cell: 0.7, cloud: 0.1, grain: 0.14, fil: [0.05, 1, 1] }),
    noir: () => matiere(0x0d0f10, { rough: 0.9, env: 0.3 }), email: () => email(undefined, { map: usure }), nickel: () => matiere(0xc3c2ba, { rough: 0.32, metal: 0.8, env: 1.2, cell: 0.35, grain: 0.12, fil: [0.05, 1, 1] }), tole: () => matiere(0xb7bcba, { rough: 0.5, metal: 0.25, coat: 0.12, cell: 3, cloud: 0.05, grain: 0.03 }),
    beton: () => betonCoupe(0x9d968a), clair: () => matiere(0xc9c2b2, { rough: 0.8, cell: 0.8, cloud: 0.1, grain: 0.2 }), fonce: () => matiere(0x565550, { rough: 0.75, cell: 0.8, cloud: 0.1, grain: 0.2 }), eclat: () => poli({ rough: 0.2 }), tranche: () => acier({ ...DOUX, ...V, rough: 0.3 }), emailCoupe: () => email(), vert: () => matiere(0x3f9a80, { rough: 0.12, coat: 0.8, env: 1.6, cloud: 0, grain: 0 }),
    cadran: () => { const m = matiere(0xffffff, { rough: 0.5, coat: 0.3, cloud: 0, grain: 0, map: heures }); return m; }, blanc: () => peint(0xece8dc), forge: () => matiere(0x767c7f, { rough: 0.46, metal: 0.72, env: 1.1, cell: 1.6, cloud: 0.16, grain: 0.14, rugo: 0.35 }),
    creuxAcier: () => { const m = matiere(0x5d5a57, { rough: 0.5, metal: 0.6 }); m.side = THREE.DoubleSide; m.flatShading = true; return m; }, creuxBeton: () => { const m = betonCoupe(0x8f897d); m.side = THREE.DoubleSide; m.flatShading = true; return m; },
  };
  const CHAUD = new Set(["acierH", "acierV", "poli", "sombre", "tranche", "creuxAcier"]), FUME = { tole: 1, coeur: 1, dormant: 1 };
  const M = (k, name) => (MATS[k + name] ??= (() => {
    const f = []; if (FUME[k]) f.push("FUME");
    if (name.startsWith("creux")) f.push("CREUX", ...(name === "creuxAcier" ? ["CHAUD"] : []));
    else if (k === "tole" || k === "coeur") { f.push("MANGE"); if (name === "email" || name === "emailCoupe") f.push("PEAU"); else if (CHAUD.has(name)) f.push("CHAUD"); }
    if (["beton", "clair", "fonce", "eclat", "noir"].includes(name) && FUME[k]) f.push("PIERRE");
    if (["tranche", "emailCoupe", "vert"].includes(name) || (k.endsWith("Coupe"))) f.push("PLAN");
    const m = P(FAIRE[name](), groupe(k.replace("Coupe", "")), ...f); m.userData.k = k; return m; })());
  // the section's own matters: same group, but they lie in the cut
  const MC = (k, name) => (MATS["#" + k + name] ??= P(FAIRE[name](), groupe(k), ...(FUME[k] ? ["FUME"] : []), "PLAN", ...(k === "tole" || k === "coeur" ? ["MANGE"] : []), ...(CHAUD.has(name) && k !== "meca" && k !== "capot" ? ["CHAUD"] : []), ...(name === "emailCoupe" ? ["PEAU"] : [])));

  /** A batch: add(matter, geometry, x, y, z, rx, ry, rz, scale) … then done(): one mesh per matter. */
  const lot = (to, k, mats = M) => { const L = {}; const o = {
    add(name, geo, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, s = 1) { const g = nu(geo); g.applyMatrix4(mx.compose(px3.set(x, y, z), qx.setFromEuler(ex.set(rx, ry, rz)), typeof s === "number" ? sx3.setScalar(s) : sx3.set(...s))); (L[name] ??= []).push(g); return o; },
    bloc: (name, X, Y, Z, r = 0) => o.add(name, r ? box(X[1] - X[0], Y[1] - Y[0], Z[1] - Z[0], r, 2) : new THREE.BoxGeometry(X[1] - X[0], Y[1] - Y[0], Z[1] - Z[0]), (X[0] + X[1]) / 2, (Y[0] + Y[1]) / 2, (Z[0] + Z[1]) / 2),
    /** Four members butted like a real frame: posts full height, rails between them. outer [x, y0, y1], inner [x, y0, y1] */
    quatre(H, Vv, [a, b, c], [i, j, k2], Z, r) { o.bloc(Vv, [-a, -i], [b, c], Z, r); o.bloc(Vv, [i, a], [b, c], Z, r); o.bloc(H, [-i, i], [b, j], Z, r); o.bloc(H, [-i, i], [k2, c], Z, r); return o; },
    done(order = 0) { const out = {}; for (const n in L) { const m = mesh(to, mergeGeometries(L[n]), mats(k, n)); m.customDepthMaterial = ombre; m.renderOrder = order; m.userData.porte = k; out[n] = m; } return out; } }; return o; };
  const Z = 90 * DEG;
  // small hardware, made once
  const VIS = lathe([[0, 0], [1.5, 0], [1.5, 0.35], [1.1, 0.75], [0, 0.85]], 14, { bevel: 0.08 }), HEXA = cyl(1, 0.3, 0.02, 6), BOULON = cyl(1, 1, 0.14, 6), BAGUE = (r, R, ep) => lathe([[r, 0], [R, 0], [R, ep], [r, ep], [r, 0]], 40, { bevel: 0.25 });
  const vis = (L, x, y, z, s = 1, m = "poli", back = 1) => { L.add(m, VIS, x, y, z, Z * back, 0, 0, s); L.add("noir", HEXA, x, y, z + 0.86 * s * back, Z * back, 0, (x * 7 + y * 3) % 1, [0.62 * s, 0.3 * s, 0.62 * s]); };
  const boulon = (L, x, y, z, s = 1.6, m = "poli") => { L.add("poli", cyl(1.45 * s, 0.4, 0.1, 18), x, y, z + 0.2, Z); L.add(m, BOULON, x, y, z + 0.4 + s * 0.4, Z, 0, (x * 3 + y) % 1, [s, s * 0.85, s]); };
  /** A weld: a row of small scales. */
  const cordon = (L, m, a, b, r) => { const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / (r * 0.75)), g = new THREE.SphereGeometry(r, 7, 4); for (let i = 0; i <= n; i++) L.add(m, g, mix(a[0], b[0], i / n), mix(a[1], b[1], i / n), mix(a[2], b[2], i / n), 0, 0, 0, 1 + 0.12 * Math.sin(i * 2.7)); };

  const parts = {}; for (const n of ["garniture", "tole", "coeur", "vitre", "meca", "capot"]) feuille.add((parts[n] = new THREE.Group()));
  const coupes = []; const plan = (part) => { const g = new THREE.Group(); parts[part].add(g); coupes.push(g); return lot(g, part, MC); }; // a section lies in the plane x = 0 of its group, which follows the saw
  const lame = (L, m, [y0, y1], [z0, z1], x = 0) => L.add(m, new THREE.PlaneGeometry(z1 - z0, y1 - y0), x, (y0 + y1) / 2, (z0 + z1) / 2, 0, -Z, 0);

  /* ═════════ 1 · the skin: a screwed steel border, the enamel in two tiers ═════════ */
  { const L = lot(parts.tole, "tole");
    L.quatre("acierH", "acierV", [W2, 0, h], [W2 - 9, 9, h - 9], [-6, 0], 0.9);
    L.bloc("sombre", [-W2 + 8, W2 - 8], [8, h - 8], [-5.9, -1.2]);
    L.add("email", plate(rr(137.2, 197.2, 2.4, 0, h / 2), 2.9, { bevel: 1.1, round: 4 }), 0, 0, -2);
    L.add("email", plate(rr(112, 172, 3, 0, h / 2), 1.8, { bevel: 0.88, round: 4 }), 0, 0, 0);
    for (const s of [-1, 1]) { for (const y of [14, 50, 86, 130, 166, 202]) if (s < 0 || (y !== 50 && y !== 166)) vis(L, s * (W2 - 4.5), y, -0.35, 1.05); for (const x of [-52, -18, 18, 52]) vis(L, x, s < 0 ? 4.5 : h - 4.5, -0.35, 1.05); }
    for (const [x, y, r] of [[PORTE.cadran[0], PORTE.cadran[1], 1.6], [PORTE.volant[0], PORTE.volant[1], 2.6]]) { L.add("poli", BAGUE(r, r + 1.6, 0.6), x, y, 1.6, Z); L.add("noir", cyl(r, 0.4, 0.02, 32), x, y, 1.7, Z); } // where the spindles go in: seen when the trim has left
    L.done(5);
    const C = plan("tole"); lame(C, "tranche", [0.5, h - 0.5], [-6, -0.3]); lame(C, "emailCoupe", [9.6, h - 9.6], [-0.3, 0.85]); lame(C, "emailCoupe", [22, h - 22], [0.85, 1.75]); C.done(5);
  }
  /* ═════════ 2 · the core: a stepped steel tray, the special concrete cast in it ═════════ */
  { const L = lot(parts.coeur, "coeur");
    L.quatre("acierH", "acierV", [W2, 0, h], [66, 12, 204], [-10, -6.35], 0.5); L.quatre("acierH", "acierV", [W2 - 4, 4, h - 4], [66, 12, 204], [-20, -10.35], 0.6); L.quatre("acierH", "acierV", [W2 - 8, 8, h - 8], [66, 12, 204], [-30, -20.35], 0.6);
    for (const [e, z] of [[1.2, -6.35], [5, -10.35], [9, -20.35]]) L.quatre("noir", "noir", [W2 - e, e, h - e], [W2 - e - 1.6, e + 1.6, h - e - 1.6], [z - 0.1, z + 0.33], 0); // the thin black joints
    L.bloc("beton", [-66, 66], [12, 204], [-29.8, -6.3]);
    L.add("clair", eclats(620, 131, 191, 0.7, 3.4, 11), 0, 108, -6.18); L.add("fonce", eclats(460, 131, 191, 0.6, 3, 12), 0, 108, -6.12); L.add("eclat", eclats(260, 131, 191, 0.35, 0.95, 13, 2.6), 0, 108, -6.06);
    L.add("clair", eclats(500, 131, 191, 0.7, 3.2, 14), 0, 108, -29.9, 0, Math.PI); L.add("fonce", eclats(300, 131, 191, 0.6, 2.8, 15), 0, 108, -29.95, 0, Math.PI);
    for (const [x, y, r] of [[PORTE.cadran[0], PORTE.cadran[1], 1.7], [PORTE.volant[0], PORTE.volant[1], 2.7]]) { L.add("poli", BAGUE(r, r + 2.2, 0.8), x, y, -6.4, Z); L.add("noir", cyl(r, 0.4, 0.02, 32), x, y, -5.95, Z); }
    // a boss on each side where the leaf is lifted
    for (const s of [-1, 1]) for (const y of [70, 150]) { L.add("poli", BAGUE(1.3, 2.4, 0.5), s * (W2 - 4), y, -15.2, 0, 0, -Z * s); L.add("noir", cyl(1.3, 0.3, 0.02, 24), s * (W2 - 4), y, -15.2, 0, 0, -Z * s); }
    L.done(4);
    const C = plan("coeur"); lame(C, "beton", [12, 204], [-29.8, -6.15]);
    for (const [e, z0, z1] of [[0.4, -10, -6.35], [4.4, -20, -10.35], [8.4, -30, -20.35]]) { lame(C, "tranche", [e, 12], [z0, z1]); lame(C, "tranche", [204, h - e], [z0, z1]); }
    C.add("clair", eclats(230, 23, 191, 0.7, 2.6, 21), -0.05, 108, -18, 0, -Z, 0); C.add("fonce", eclats(170, 23, 191, 0.6, 2.4, 22), -0.08, 108, -18, 0, -Z, 0); C.add("eclat", eclats(150, 23, 191, 0.35, 0.8, 23, 2.8), -0.11, 108, -18, 0, -Z, 0);
    C.done(4);
  }
  /* ═════════ 3 · the glass, its clips, the pieces it bursts into ═════════ */
  const V0 = [22, 192], pane = new THREE.Group(), des = [];
  { parts.vitre.add(pane); groupe("vitre");
    const S = rr(100, 170, 3, 0, 107); for (const [x, y, r] of [[PORTE.cadran[0], PORTE.cadran[1], 2.2], [PORTE.volant[0], PORTE.volant[1], 3.2]]) { const p = new THREE.Path(); p.absarc(x, y, r, 0, 6.28319, true); S.holes.push(p); }
    const verreM = P(verre({ opacity: 0.22 }), G.vitre, "FISSURE"), vertM = P(new THREE.MeshPhysicalMaterial({ color: 0x2f9478, roughness: 0.1, clearcoat: 1, envMapIntensity: 1.8, transparent: true, opacity: 0.92, emissive: 0x0d3a2d }), G.vitre);
    const g = new THREE.ExtrudeGeometry(S, { depth: 1, bevelEnabled: false, curveSegments: 20 }); const m = new THREE.Mesh(g, [verreM, vertM]); m.position.z = -32.4; m.renderOrder = 3; pane.add(m); MATS.verre = verreM; MATS.vert = vertM;
    const c = plan("vitre"); lame(c, "vert", V0, [-32.4, -31.4], -0.02); des.push(...Object.values(c.done(3)));
    const L = lot(parts.vitre, "vitre"); for (const [x, y, s] of [[-32, V0[1], 1], [32, V0[1], 1], [-32, V0[0], -1], [32, V0[0], -1]]) { L.bloc("poli", [x - 4, x + 4], s > 0 ? [y - 4, y + 2] : [y - 2, y + 4], [-31.3, -30.2], 0.3); L.bloc("poli", [x - 4, x + 4], s > 0 ? [y - 4, y + 2] : [y - 2, y + 4], [-33.6, -32.5], 0.3); L.bloc("sombre", [x - 4, x + 4], s > 0 ? [y + 0.2, y + 2] : [y - 2, y - 0.2], [-33.4, -30.4]); vis(L, x, y - s * 1.6, -30.3, 0.8, "laiton"); }
    L.done();
  }
  // tempered glass does not break into blades: into dice. Each knows its place, its moment, its heap.
  const Ud = { uP: { value: 0 }, uSol: { value: 20.4 }, uOuv: { value: 0 } }; let pluie;
  { const R = rng(4242), nx = 36, ny = 61, n = nx * ny, sh = new THREE.Shape([[-1.32, -0.9], [0.1, -1.42], [1.36, -0.72], [1.18, 1.02], [-0.3, 1.38], [-1.3, 0.7]].map(([a, b]) => new THREE.Vector2(a, b))), g = nu(plate(sh, 1, { bevel: 0.2, round: 1 }).translate(0, 0, -0.5)); g.computeVertexNormals();
    const ig = new THREE.InstancedBufferGeometry(); for (const k of ["position", "normal", "uv"]) ig.setAttribute(k, g.attributes[k]); ig.instanceCount = n;
    const H = new Float32Array(n * 4), Q = new Float32Array(n * 4), T = new Float32Array(n * 4); let o = 0;
    for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) { const x = -50 + ((i + 0.5) / nx) * 100 + (R() - 0.5) * 0.5, y = V0[0] + ((j + 0.5) / ny) * 170 + (R() - 0.5) * 0.5, d = Math.hypot(x - ATX, y - ATY); H.set([x, y, 0.02 + d / 620 + 0.06 * R(), R()], o); Q.set([R(), R(), R(), R()], o); T.set([(R() - 0.5) * 2, (R() - 0.5) * 2, (R() - 0.5) * 2, R()], o); o += 4; }
    ig.setAttribute("aH", new THREE.InstancedBufferAttribute(H, 4)); ig.setAttribute("aQ", new THREE.InstancedBufferAttribute(Q, 4)); ig.setAttribute("aT", new THREE.InstancedBufferAttribute(T, 4));
    const m = P(matiere(0xcfeee3, { rough: 0.07, metal: 0.1, coat: 1, coatRough: 0.03, env: 1.9, cloud: 0, grain: 0, opacity: 0.86 }), G.vitre, "PLAN", "DES"), base = m.onBeforeCompile; m.depthWrite = true;
    m.onBeforeCompile = (s, r) => { base.call(m, s, r); Object.assign(s.uniforms, Ud);
      s.vertexShader = s.vertexShader.replace("#include <common>", `#include <common>
        attribute vec4 aH, aQ, aT; uniform float uP, uSol, uOuv, uCut;
        mat3 tour(vec3 a, float t) { a = normalize(a + 1e-4); float c = cos(t), s = sin(t), k = 1.0 - c; return mat3(k*a.x*a.x + c, k*a.x*a.y + s*a.z, k*a.x*a.z - s*a.y, k*a.x*a.y - s*a.z, k*a.y*a.y + c, k*a.y*a.z + s*a.x, k*a.x*a.z + s*a.y, k*a.y*a.z - s*a.x, k*a.z*a.z + c); }`)
        .replace("#include <beginnormal_vertex>", `#include <beginnormal_vertex>
        float t = max(0.0, (uP - 0.08) * 1.32 - aH.z), bord = uCut > -200.0 ? smoothstep(46.0, 0.0, aH.x - uCut) * step(0.35, aH.w) : 0.0; // sawn open, the leaf lets them pour out of its section
        vec3 v = vec3(aT.x * 26.0 - bord * (30.0 + 150.0 * aQ.x), 24.0 * aQ.y - 8.0, aT.z * mix(8.0, 70.0, uOuv) + 10.0 * aT.y);
        float haut = aH.y - uSol, tf = (v.y + sqrt(v.y * v.y + 1960.0 * haut)) / 980.0, xf = aH.x + v.x * tf, dehors = uCut > -200.0 ? smoothstep(uCut, uCut - 3.0, xf) : 0.0;
        float tas = mix(17.0 * (0.25 + 0.75 * (aH.y - 22.0) / 170.0) * (0.75 + 0.5 * sin(xf * 0.13 + 2.0)) * aQ.w, (4.5 * aQ.w * exp(-abs(xf) / 40.0)), max(uOuv, dehors)), bas = mix(uSol, -0.4, dehors) + tas + 0.5;
        float tb = (v.y + sqrt(max(0.0, v.y * v.y + 1960.0 * (aH.y - bas)))) / 980.0, tt = min(t, tb), rest = max(0.0, t - tb), rebond = max(0.0, (3.0 + 34.0 * aQ.z) * rest - 490.0 * rest * rest) * step(0.4, aQ.x);
        mat3 rot = tour(aT.xyz, tt * (4.0 + 17.0 * aQ.y) + min(rest, 0.12) * 9.0 * aQ.z); objectNormal = rot * objectNormal;`)
        .replace("#include <begin_vertex>", `#include <begin_vertex>
        transformed = rot * (transformed * (0.92 + 0.1 * aQ.z) * step(uCut, aH.x));
        transformed += vec3(aH.x + v.x * (tt + min(rest, 0.2) * 0.35), max(bas, aH.y + v.y * tt - 490.0 * tt * tt) + rebond, clamp(-31.9 + v.z * tt, mix(-43.5, -300.0, uOuv), mix(-31.0, 300.0, uOuv)));`); };
    m.customProgramCacheKey = () => "L09-porte-des"; pluie = new THREE.Mesh(ig, m); pluie.frustumCulled = false; pluie.renderOrder = 2; parts.vitre.add(pluie); MATS.des = m;
  }

  /* ═════════ 4 · the works: a dark plate, everything bright stands on it ═════════ */
  const zP = -45; // the plate's front
  { const L = lot(parts.meca, "meca");
    L.quatre("acierH", "acierV", [66, 12, 204], [54, 20, 196], [-40, -30.4], 0.6); L.quatre("acierH", "acierV", [62, 16, 200], [54, 20, 196], [-45.9, -40.35], 0.6); L.quatre("noir", "noir", [65, 13, 203], [55, 19, 197], [-40.4, -39.9], 0);
    L.bloc("platine", [-54, 54], [20, 196], [-46, zP]);
    for (const s of [-1, 1]) for (const y of [26, 108, 190]) vis(L, s * 50, y, zP, 0.9);
    // the sleeves the bolts slide in, standing in the steps
    for (const [s, k] of PORTE.penes) { const g = BAGUE(PORTE.peneR + 0.12, 6.6, 3.2); if (s === "g") L.add("poli", g, -63.6, k, PORTE.peneZ, 0, 0, Z); else L.add("poli", g, k, s === "h" ? 201.6 : 14.4, PORTE.peneZ, s === "h" ? 0 : Math.PI); }
    // guides of the racks, bearing of the wheel's shaft
    for (const [x, y, a] of [[-8, 115, 0], [32.4, 132, 1], [32.4, 150, 1], [15.6, 66, 1], [15.6, 84, 1]]) L.bloc("sombre", a ? [x - 4, x + 4] : [x - 2.4, x + 2.4], a ? [y - 2.4, y + 2.4] : [y - 4.4, y + 4.4], [zP, -40.6], 0.4);
    L.add("poli", cyl(3.4, 3, 0.3, 40), PORTE.volant[0], PORTE.volant[1], -39.6, Z);
    L.done(); const C = plan("meca"); for (const [a, b, z0, z1] of [[12, 20, -40, -30.4], [196, 204, -40, -30.4], [16, 20, -45.9, -40.35], [196, 200, -45.9, -40.35], [20, 196, -46, zP]]) lame(C, "tranche", [a, b], [z0, z1]); C.done();
  }
  // the ten bolts and the frame that carries them: a pinion on the wheel's shaft drives three racks (left, up, down) — the movement reads
  const chariots = [];
  { const PENE = lathe([[0, -13], [4.2, -13], [4.2, 11.2], [2.7, 13], [0, 13]], 48, { bevel: 0.35, round: 2 }), GORGE = lathe([[4.22, 0], [4.34, 0.2], [4.22, 0.4]], 40), DENTS = (n) => { const s = new THREE.Shape(); s.moveTo(0, 0); s.lineTo(0, 3.2); s.lineTo(n * 1.885, 3.2); s.lineTo(n * 1.885, 0); for (let i = n; i > 0; i--) { const x = i * 1.885; s.lineTo(x - 0.5, 0); s.lineTo(x - 0.75, -1.25); s.lineTo(x - 1.35, -1.25); s.lineTo(x - 1.6, 0); } return plate(s, 1.7, { bevel: 0.1, round: 1 }); };
    const chariot = (vx, vy, draw) => { const g = new THREE.Group(); parts.meca.add(g); const L = lot(g, "penes"); draw(L); L.done(); chariots.push({ g, vx, vy }); };
    chariot(-1, 0, (L) => { for (const [s, k] of PORTE.penes) if (s === "g") { L.add("poli", PENE, -51, k, PORTE.peneZ, 0, 0, Z); L.add("noir", GORGE, -47, k, PORTE.peneZ, 0, 0, Z); boulon(L, -38, k, -37.4, 1.5, "laiton"); }
      L.bloc("acierV", [-41.5, -34.5], [40, 176], [-43, -37.4], 0.7); L.add("acierH", DENTS(46), -40.5, 113.2, -44.8); L.bloc("acierH", [22, 34], [116.6, 124], [-44.6, -36.2], 0.5); L.bloc("noir", [26.2, 29.8], [118.6, 124.05], [-44.7, -36.1]); });
    chariot(0, 1, (L) => { for (const [s, k] of PORTE.penes) if (s === "h") { L.add("poli", PENE, k, 189, PORTE.peneZ); L.add("noir", GORGE, k, 186, PORTE.peneZ); boulon(L, k, 179, -37.4, 1.5, "laiton"); } L.bloc("acierH", [-46, 46], [176, 182], [-43, -37.4], 0.7); L.add("acierV", DENTS(48), 31.2, 91, -42.9, 0, 0, Z, [1, -1, 1]); });
    chariot(0, -1, (L) => { for (const [s, k] of PORTE.penes) if (s === "b") { L.add("poli", PENE, k, 27, PORTE.peneZ, Math.PI); L.add("noir", GORGE, k, 30, PORTE.peneZ); boulon(L, k, 37, -37.4, 1.5, "laiton"); } L.bloc("acierH", [-46, 46], [34, 40], [-43, -37.4], 0.7); L.add("acierV", DENTS(44), 16.8, 36, -42.9, 0, 0, Z); });
  }
  const pignon = new THREE.Group(); pignon.position.set(PORTE.volant[0], PORTE.volant[1], 0); parts.meca.add(pignon);
  { const L = lot(pignon, "penes"); L.add("laiton", plate(denture(20, 5.6, 7, 0.34), 3.7, { bevel: 0.14, round: 1 }), 0, 0, -44.8); L.add("poli", cyl(3.6, 1.2, 0.2, 40), 0, 0, -40.6, Z); for (let i = 0; i < 5; i++) L.add("noir", cyl(0.75, 0.2, 0.02, 16), 4.6 * Math.cos(i * 1.2566), 4.6 * Math.sin(i * 1.2566), -41.05, Z); L.done(); }

  // the lock: three brass wheels on the dial's spindle, one notch each; above, the small bar
  const [sx, sy, sz] = PORTE.serrure, serrure = new THREE.Group(), disques = [], levier = new THREE.Group(); parts.meca.add(serrure);
  { const e = 1.8, prof = 4, a0 = Math.asin(e / PORTE.disqueR), s = new THREE.Shape(); s.absarc(0, 0, PORTE.disqueR, Math.PI / 2 + a0, Math.PI * 2.5 - a0); s.lineTo(e, PORTE.disqueR - prof); s.lineTo(-e, PORTE.disqueR - prof); s.closePath(); for (let i = 0; i < 6; i++) { const p = new THREE.Path(), a = Math.PI / 2 + ((i + 0.5) / 6) * 6.28319; p.absarc(Math.cos(a) * 4, Math.sin(a) * 4, 0.72, 0, 6.28319, true); s.holes.push(p); }
    const ROUE = plate(s, 1.5, { bevel: 0.16, round: 2, curveSegments: 30 }), RAIN = lathe([[5.7, 0], [5.9, 0.1], [6.1, 0]], 48);
    for (let i = 0; i < 3; i++) { const g = new THREE.Group(); g.position.set(sx, sy, sz + 4.2 - i * 4.2 - 0.75); serrure.add(g); const L = lot(g, i === 1 ? "milieu" : "serrure"); L.add("laiton", ROUE); L.add("laiton", cyl(2.1, 2.6, 0.2, 40), 0, 0, 0.75, Z); L.add("noir", RAIN, 0, 0, 1.46, Z); L.done(); disques.push(g); }
    const L = lot(serrure, "serrure"); L.add("poli", cyl(1.05, 11.6, 0.2, 28), sx, sy, -39.4, Z);
    for (const x of [sx - 9.6, sx + 9.6]) { L.add("poli", cyl(0.85, 9.4, 0.15, 20), x, sy - 5.5, -40.3, Z); vis(L, x, sy - 5.5, -35.8, 0.75, "laiton"); } L.add("laiton", plate(rr(22.5, 3.2, 1.5), 0.9, { bevel: 0.18 }), sx, sy - 5.5, -36.6); // the cage
    L.bloc("sombre", [sx + 13, sx + 19], [sy + 8.5, sy + 16.5], [zP, -42.4], 0.4); L.add("poli", cyl(1.3, 12, 0.2, 24), sx + 16, sy + 12.5, -38.6, Z); L.done();
    levier.position.set(sx + 16, sy + 12.5, 0); serrure.add(levier); const B = lot(levier, "barrette"); // the lever and its bar, across the three wheels
    B.add("poli", plate(rr(19.4, 3, 1.45, -7.7, 0), 1.6, { bevel: 0.25 }), 0, 0, -34.2); B.add("poli", plate(rr(19.4, 3, 1.45, -7.7, 0), 1.6, { bevel: 0.25 }), 0, 0, -44.1); B.bloc("acierH", [-17.45, -14.55], [-3.3, 1.5], [-43.9, -32.4], 0.3); vis(B, 0, 0, -32.7, 0.85, "laiton"); B.done(); }

  // the time lock: three movements side by side, dial, two hands, a balance that beats (front, and again behind the window of the back: what the banker reads)
  const [hx, hy] = PORTE.horloge, aigH = [], aigM = [], bal = [];
  const montre = (to, z, dos) => { const g = new THREE.Group(); g.position.set(hx, hy, z); if (dos) { g.rotation.y = Math.PI; g.scale.set(1, 1, 0.5); } to.add(g); const L = lot(g, "horloge");
    L.add("laiton", plate(cadre(48, 27, 2.8, 44.4, 23.4, 1.6), 6.4, { bevel: 0.45, round: 3 })); L.add("platine", plate(rr(45, 24, 1.6), 0.7, { bevel: 0.05 }));
    const COQ = plate(rr(6.6, 1.7, 0.8, -1.7, 0), 0.6, { bevel: 0.14 }), CADRAN = new THREE.CircleGeometry(5.35, 48);
    for (let i = 0; i < 3; i++) { const x = (i - 1) * 13.6; L.add("nickel", plate(rr(12.7, 22.4, 1), 0.9, { bevel: 0.18 }), x, 0, 0.7); L.add("laiton", lathe([[5.3, 0], [6, 0], [6, 1.5], [5.45, 1.7], [5.3, 1.3]], 56, { bevel: 0.12 }), x, -4.9, 1.6, Z); L.add("blanc", cyl(5.4, 0.8, 0.05, 48), x, -4.9, 2, Z); L.add("cadran", CADRAN, x, -4.9, 2.46);
      if (!dos) L.add("laiton", plate(denture(26, 2.5, 2.85, 0.4, 0.6), 0.5, { bevel: 0.05, round: 1 }), x + 3.7, 2.4, 1.7); if (!dos) L.add("laiton", plate(denture(18, 1.5, 1.8, 0.4), 0.5, { bevel: 0.05, round: 1 }), x - 4.4, 2.2, 1.7); L.add("poli", COQ, x + 3.4, 8.6, 4, 0, 0, 0.52); vis(L, x + 5, 9.5, 4.5, 0.42, "laiton"); L.add("laiton", cyl(0.55, 0.5, 0.1, 16), x, 6.4, 4.8, Z); vis(L, x - 5.2, 9.9, 1.6, 0.42); vis(L, x + 5.2, -10, 1.6, 0.42);
      const b = new THREE.Group(); b.position.set(x, 6.4, 3.3); g.add(b); bal.push(b); const B = lot(b, "horloge"); B.add("laiton", new THREE.TorusGeometry(3.7, 0.36, 8, dos ? 24 : 36)); B.add("laiton", box(7.2, 0.6, 0.4, 0.1, 1)); B.add("laiton", box(0.6, 7.2, 0.4, 0.1, 1)); for (let j = 0; j < 8; j++) B.add("poli", new THREE.CylinderGeometry(0.32, 0.32, 0.5, 8), 4.05 * Math.cos(j * 0.785 + 0.39), 4.05 * Math.sin(j * 0.785 + 0.39), 0, 0, 0, j * 0.785 + 0.39 - Z); if (!dos) B.add("poli", new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: 40 }, (_, j) => new THREE.Vector3(Math.cos(j * 0.6) * (0.5 + j * 0.045), Math.sin(j * 0.6) * (0.5 + j * 0.045), 0.35))), 80, 0.06, 3)); B.done();
      const a = new THREE.Group(), m = new THREE.Group(); a.position.set(x, -4.9, 2.7); m.position.set(x, -4.9, 2.95); g.add(a, m); aigH.push(a); aigM.push(m); lot(a, "horloge").add("noir", plate([[-0.42, -0.9], [0.42, -0.9], [0.5, 2.2], [0, 3.1], [-0.5, 2.2]], 0.16, { bevel: 0.03, round: 1 })).done(); lot(m, "horloge").add("noir", plate([[-0.2, -1.2], [0.2, -1.2], [0.14, 4.5], [-0.14, 4.5]], 0.14, { bevel: 0.03, round: 1 })).add("laiton", cyl(0.55, 0.4, 0.08, 16), 0, 0, 0.15, Z).done(); }
    for (const x of [-21.6, 21.6]) for (const y of [-11.1, 11.1]) { L.add("poli", cyl(0.95, 5.2, 0.1, 20), x, y, 3.2, Z); L.add("poli", cyl(1.5, 0.9, 0.2, 24), x, y, 6.1, Z); L.bloc("noir", [x - 1.3, x + 1.3], [y - 0.16, y + 0.16], [6.3, 6.6]); }
    L.done(); return g; };
  const horloge = new THREE.Group(); parts.meca.add(horloge); montre(horloge, -41.1); const dosH = montre(horloge, -46.1, true);
  const doigt = new THREE.Group(); horloge.add(doigt); lot(doigt, "horloge").bloc("poli", [hx - 1.7, hx + 1.7], [118.9, 150], [-40.4, -36.8], 0.45).bloc("laiton", [hx - 3.6, hx + 3.6], [140, 143.5], [-41, -36.2], 0.4).done(); // its finger, in the frame of the bolts

  // the spring bolts the glass holds back, and their cables
  const armes = PORTE.verrous.map(([x, y], i) => { const s = Math.sign(x), g = new THREE.Group(); g.position.set(x, i === 1 ? YDIS : y, -36.2); g.scale.x = s; parts.meca.add(g); const L = lot(g, "verrou");
    L.bloc("laiton", [-10.5, 8.5], [-4.2, 4.2], [-3.4, -2.6], 0.25); for (const k of [-9.6, 7.6]) L.bloc("laiton", [k - 0.9, k + 0.9], [-3.6, 3.6], [-3, 3], 0.35); L.bloc("sombre", [-10.5, 8.5], [-3.4, 3.4], [-8.7, -3.4]); for (const k of [-6, 4]) for (const v of [-3.3, 3.3]) vis(L, k, v, -2.6, 0.5); L.done();
    const pin = new THREE.Group(); g.add(pin); lot(pin, "verrou").add("poli", lathe([[0, -11.5], [1.55, -11.5], [1.55, 11], [0.9, 12.2], [0, 12.2]], 32, { bevel: 0.15 }), -3.2, 0, 0, 0, 0, -Z).add("poli", cyl(2.7, 1.2, 0.2, 32), -3.6, 0, 0, 0, 0, -Z).add("laiton", new THREE.TorusGeometry(1.2, 0.34, 8, 20), -15.6, 0, 0, Z).done();
    const pts = []; for (let k = 0; k <= 150; k++) { const u = k / 150, a = u * 6.28319 * 6.5; pts.push(new THREE.Vector3(u, Math.cos(a) * 2.5, Math.sin(a) * 2.5)); }
    const ress = new THREE.Group(); ress.position.x = -8.6; g.add(ress); const tube = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => p.clone().multiply(new THREE.Vector3(9, 1, 1)))), 170, 0.42, 6); lot(ress, "verrou").add("acierV", tube, 0, 0, 0, 0, 0, 0, [1 / 9, 1, 1]).done();
    return { g, pin, ress, s, x, y: g.position.y }; });
  const OEIL = [[-13, 92], [-34, 176], [10, 84]], NS = 26, NR = 7, cables = armes.map((a, i) => { const n = (NS + 1) * NR, geo = new THREE.BufferGeometry(), idx = []; for (let k = 0; k < NS; k++) for (let j = 0; j < NR; j++) { const p = k * NR + j, q = k * NR + ((j + 1) % NR); idx.push(p, p + NR, q, q, p + NR, q + NR); } geo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(n * 3), 3)); geo.setAttribute("normal", new THREE.BufferAttribute(new Float32Array(n * 3), 3)); geo.setIndex(idx);
    const m = mesh(feuille, geo, M("verrou", "nickel")); m.frustumCulled = false; const o = lot(pane, "verrou"); o.add("laiton", new THREE.TorusGeometry(1.5, 0.4, 8, 24), OEIL[i][0], OEIL[i][1], -33.3, 0, Z); o.add("poli", cyl(1.9, 0.7, 0.12, 24), OEIL[i][0], OEIL[i][1], -32.6, Z).done(); return { m, geo, sig: NaN }; });
  /** The cable from the glass to the spring bolt's tail: straight while the glass holds, limp once it has gone. Written only when it moves. */
  const fil = (c, i, ax, ay, az, bx, by, bz, mou) => { const sig = ax * 3.1 + ay * 7.7 + az * 1.3 + bx * 11.9 + mou * 1013.7; if (sig === c.sig) return; c.sig = sig; const p = c.geo.attributes.position.array, n = c.geo.attributes.normal.array, dx = bx - ax, dy = by - ay, dz = bz - az, l = Math.hypot(dx, dy, dz) || 1, ux = dy / Math.hypot(dx, dy, 0.001), uy = -dx / Math.hypot(dx, dy, 0.001);
    const vx = (uy * dz) / l, vy = (-ux * dz) / l, vz = (ux * dy - uy * dx) / l; let o = 0;
    for (let k = 0; k <= NS; k++) { const t = k / NS, sag = 4 * t * (1 - t), cx = ax + dx * t + mou * 3 * Math.sin(t * 9 + i) * (1 - t), cy = ay + dy * t - mou * 13 * sag, cz = az + dz * t + mou * 1.2 * Math.sin(t * 7); for (let j = 0; j < NR; j++) { const a = (j / NR) * 6.28319, C = Math.cos(a), S = Math.sin(a), nx = ux * C + vx * S, ny = uy * C + vy * S, nz = vz * S; p[o] = cx + nx * 0.42; p[o + 1] = cy + ny * 0.42; p[o + 2] = cz + nz * 0.42; n[o] = nx; n[o + 1] = ny; n[o + 2] = nz; o += 3; } }
    c.geo.attributes.position.needsUpdate = c.geo.attributes.normal.needsUpdate = true; };

  // the fixed bar, hinge side, full height: with the hinges gone, the door still cannot come out
  { const L = lot(parts.meca, "barre"); L.bloc("acierV", [59, 71], [22, 194], [-48.8, -41.6], 0.8); for (const y of [34, 71, 108, 145, 182]) vis(L, 65, y, -48.8, 1, "poli", -1); L.done(); }

  /* ═════════ 5 · the back: a pale sheet, a window on the clock ═════════ */
  const FEN = [hx, hy, 52, 31];
  { const L = lot(parts.capot, "capot"), k = (x, y) => vis(L, x, y, -49.7, 1, "poli", -1);
    const S = rr(107, 167, 1.6, 0, 108); S.holes.push(rr(FEN[2], FEN[3], 3, FEN[0], FEN[1], new THREE.Path()));
    L.quatre("acierH", "acierV", [62, 16, 200], [54, 24, 192], [-50, -46.3], 0.7); L.add("tole", plate(S, 2.6, { bevel: 0.35, round: 2 }), 0, 0, -49.2);
    for (const y of [48, 72, 96]) L.add("tole", plate(rr(92, 9, 4.2, 0, y), 1.5, { bevel: 0.7, round: 4 }), 0, 0, -50.4); // pressed ribs
    L.add("poli", plate(cadre(FEN[2] + 6, FEN[3] + 6, 5, FEN[2] - 1, FEN[3] - 1, 2.6, FEN[0], FEN[1]), 1.7, { bevel: 0.5, round: 3 }), 0, 0, -50.6);
    for (const s of [-1, 1]) { for (const y of [22, 64, 108, 152, 194]) k(s * 58, y); for (const x of [-30, 0, 30]) k(x, s < 0 ? 20 : 196); for (const a of [-1, 1]) vis(L, FEN[0] + s * (FEN[2] / 2 + 1.2), FEN[1] + a * (FEN[3] / 2 + 1.2), -50.5, 0.6, "laiton", -1); }
    L.add("acierH", cyl(11, 2.4, 0.6, 56), -26, 128, -50, Z); L.add("laiton", cyl(6.4, 1, 0.3, 48), -26, 128, -51.5, Z); for (let i = 0; i < 6; i++) vis(L, -26 + 8.8 * Math.cos(i * 1.047), 128 + 8.8 * Math.sin(i * 1.047), -51.1, 0.7, "poli", -1); // the lock's cover
    for (const y of [96, 124]) L.add("acierV", cyl(1.7, 5, 0.3, 24), -47, y + 6, -51.4, Z); L.add("acierV", cyl(1.6, 36, 0.7, 28), -47, 116, -54.2); // a handle to pull it from inside
    L.done(); const vf = new THREE.Mesh(new THREE.PlaneGeometry(FEN[2], FEN[3]), P(verre({ opacity: 0.12 }), groupe("capot"))); vf.position.set(FEN[0], FEN[1], -50.1); vf.rotation.y = Math.PI; vf.renderOrder = 3; parts.capot.add(vf); MATS.hublot = vf.material;
    const C = plan("capot"); lame(C, "tranche", [16.4, FEN[1] - FEN[3] / 2], [-49.8, -46.4]); lame(C, "tranche", [FEN[1] + FEN[3] / 2, 199.6], [-49.8, -46.4]); C.done();
  }

  /* ═════════ 6 · the trim: the dial, the wheel, and the spindles that go through everything ═════════ */
  const zF = 1.8, volant = new THREE.Group(), cadran = new THREE.Group(); parts.garniture.add(volant, cadran); volant.position.set(PORTE.volant[0], PORTE.volant[1], 0); cadran.position.set(PORTE.cadran[0], PORTE.cadran[1], 0);
  { const L = lot(parts.garniture, "garniture"), [cx, cy] = PORTE.cadran, [vx, vy] = PORTE.volant;
    L.add("acierH", lathe([[9.7, 0], [13, 0], [13, 1.2], [12.2, 2.2], [10.6, 2.5], [9.7, 2]], 96, { bevel: 0.2, round: 2 }), cx, cy, zF, Z); L.add("noir", cyl(9.8, 0.5, 0.02, 64), cx, cy, zF + 0.3, Z); L.add("blanc", plate([[-0.75, 0], [0.75, 0], [0, -1.7]], 0.3, { bevel: 0.05, round: 1 }), cx, cy + 12, zF + 2.35);
    for (let i = 0; i < 6; i++) vis(L, cx + 11.6 * Math.cos(i * 1.0472 + 0.52), cy + 11.6 * Math.sin(i * 1.0472 + 0.52), zF + 2, 0.5);
    L.add("acierH", lathe([[0, 0], [11, 0], [11, 1.3], [9.8, 1.9], [7.4, 2.2], [6, 4.5], [5.1, 9], [5.1, 11], [0, 11]], 96, { bevel: 0.25, round: 2 }), vx, vy, zF, Z); L.add("laiton", lathe([[5.1, 0], [5.6, 0.2], [5.6, 1], [5.1, 1.2]], 64, { bevel: 0.1 }), vx, vy, zF + 9.4, Z);
    for (let i = 0; i < 8; i++) boulon(L, vx + 8.9 * Math.cos(i * 0.7854), vy + 8.9 * Math.sin(i * 0.7854), zF + 1.4, 0.8);
    L.done(); }
  { const L = lot(cadran, "garniture"); L.add("laiton", lathe([[0, 0], [9.4, 0], [9.4, 0.7], [7.1, 2], [0, 2.1]], 96, { bevel: 0.1 }), 0, 0, zF + 0.5, Z); L.add("laiton", lathe([[4.9, 0], [5.6, 0], [5.6, 0.5], [4.9, 0.5]], 72, { bevel: 0.1 }), 0, 0, zF + 2.5, Z);
    const T = [[0.4, 2.1], [0.29, 1.6], [0.17, 1.05]].map(([a, l]) => new THREE.BoxGeometry(a, l, 0.08).rotateX(-Math.atan(1.3 / 2.3))); for (let i = 0; i < 100; i++) { const a = (i / 100) * 6.28319, q = i % 10 === 0 ? 0 : i % 5 === 0 ? 1 : 2, r = 9.2 - [2.1, 1.6, 1.05][q] * 0.435; L.add("noir", T[q], Math.sin(a) * r, Math.cos(a) * r, zF + 1.21 + ((9.4 - r) / 2.3) * 1.3, 0, 0, -a); } // engraved on the slope of the dial
    L.add("acierH", plate(denture(40, 3.75, 4.15, 0.5), 5.4, { bevel: 0.3, round: 2 }), 0, 0, zF + 2.6); L.add("poli", lathe([[0, 0], [3.7, 0], [3.7, 0.5], [2.9, 0.9], [0, 1]], 56, { bevel: 0.12 }), 0, 0, zF + 7.8, Z); L.add("laiton", cyl(1.5, 0.5, 0.15, 32), 0, 0, zF + 8.9, Z); L.add("noir", box(0.5, 2.4, 0.2, 0.05), 0, 2.4, zF + 8.72);
    L.add("poli", cyl(0.95, 46, 0.2, 24), 0, 0, -22, Z); L.done(); }
  { const L = lot(volant, "garniture"), z = 15.5; L.add("poli", new THREE.TorusGeometry(16.6, 1.5, 20, 96), 0, 0, z); L.add("laiton", lathe([[0, -3.2], [4.6, -3.2], [5.2, -2.4], [5.2, 1.4], [4.4, 2.6], [2.6, 3.3], [2.4, 4.4], [1.5, 5.4], [0, 5.7]], 64, { bevel: 0.25, round: 3 }), 0, 0, z, Z); L.add("noir", lathe([[5.21, 0], [5.28, 0.15], [5.21, 0.3]], 64), 0, 0, z - 0.6, Z);
    const RAI = lathe([[0, 4], [1.75, 4], [1.35, 6.5], [1.15, 13.2], [1.7, 14.6], [1.95, 15], [1.95, 18.2], [1.3, 18.8], [1.05, 19.4], [1.5, 21.4], [1.72, 23.6], [1.45, 25.6], [0.7, 26.5], [0, 26.6]], 28, { bevel: 0.1 }), COL = lathe([[1.98, 0], [2.15, 0.15], [2.15, 0.65], [1.98, 0.8]], 28, { bevel: 0.05 });
    for (let i = 0; i < 5; i++) { const a = i * 1.25664 + 0.18, c = -Math.sin(a), d = Math.cos(a); L.add("poli", RAI, 0, 0, z, 0, 0, a); for (const r of [14.6, 17.8]) L.add("laiton", COL, c * r, d * r, z, 0, 0, a); }
    L.add("poli", cyl(1.9, 58, 0.3, 32), 0, 0, -14, Z); L.done(); }

  /* ═════════ 7 · the frame it shuts in, its keeps, the two forged hinges, the timber it waits on ═════════ */
  const dormant = new THREE.Group(), cales = new THREE.Group(), gonds = []; corps.add(dormant, cales);
  { const L = lot(dormant, "dormant"), j = 0.9;
    L.quatre("grisH", "grisV", [101, -6.4, h + 23], [W2 + j, -j, h + j], [-6, -1], 1); // the flange over the wall
    for (const [z0, z1, e] of [[-10, -6.1, 0], [-20, -10.1, 4], [-30, -20.1, 8], [-35, -30.1, 12]]) L.quatre("acierH", "acierV", [92, -6, h + 14], [W2 - e + j, e - j, h - e + j], [z0, z1], 0.5);
    L.quatre("acierH", "acierV", [92, -6, h + 14], [72.5, 5.5, 210.5], [-52, -35.1], 0.9);
    for (const s of [-1, 1]) { for (const y of [12, 62, 108, 154, 204]) boulon(L, s * 93.5, y, -1, 1.7, "acierH"); for (const x of [-66, -22, 22, 66]) boulon(L, x, h + 15, -1, 1.7, "acierH"); }
    for (const [s, k] of PORTE.penes) { const R = BAGUE(4.6, 6.8, 1.2), T = cyl(4.6, 0.4, 0.02, 32); if (s === "g") { L.add("poli", R, -72.5, k, PORTE.peneZ, 0, 0, -Z); L.add("noir", T, -72.4, k, PORTE.peneZ, 0, 0, Z); } else { const y = s === "h" ? 210.5 : 5.5; L.add("poli", R, k, y, PORTE.peneZ, s === "h" ? Math.PI : 0); L.add("noir", T, k, y - (s === "h" ? 0.1 : -0.1), PORTE.peneZ); } }
    for (const s of [-1, 1]) for (const y of [-j + 0.2, h + j]) cordon(L, "acierH", [s * (W2 + j), y > 0 ? h + 1.6 : -5.6, -0.9], [s * (W2 + j), y > 0 ? h + 22 : -1.4, -0.9], 0.62); // the welds of the flange's corners
    const barrel = (n) => lathe([[0, -n], [7, -n], [7, n], [0, n]], 56, { bevel: 0.7, round: 3 });
    for (const y of [42, 174]) { const g = new THREE.Group(), K = lot(g, "dormant"); dormant.add(g); gonds.push([g, y]); K.add("poli", cyl(3.6, 40, 0.3, 32)); for (const s of [-1, 1]) { K.add("forge", barrel(6.2), 0, s * 13); K.add("poli", lathe([[0, 0], [5, 0], [5, 1.4], [3.2, 3], [0, 3.6]], 40, { bevel: 0.3, round: 2 }), 0, s * 19.1, 0, s > 0 ? 0 : Math.PI); L.add("forge", plate(rr(20, 12, 1.4, 91, y + s * 13), 4.4, { bevel: 0.8, round: 3 }), 0, 0, -1.2); cordon(L, "acierH", [82, y + s * 13 - s * 6.1, 3.1], [99, y + s * 13 - s * 6.1, 0], 0.6); boulon(L, 95.6, y + s * 13, 3.1, 2.1); }
      K.done(2); }
    L.done(2);
    const F = lot(parts.tole, "tole"); for (const y of [42, 174]) { const g = new THREE.Group(); parts.tole.add(g); gonds.push([g, y]); lot(g, "tole").add("forge", barrel(6.4)).done(5); F.add("forge", plate([[40, y - 3.4], [47, y - 6], [72, y - 6.2], [82, y - 6.2], [82, y + 6.2], [72, y + 6.2], [47, y + 6], [40, y + 3.4]], 5, { bevel: 0.9, round: 3 }), 0, 0, -0.4); for (const x of [47, 58, 69]) boulon(F, x, y, 4.5, 2.1); } F.done(5);
    const T = lot(cales, "cales", (k, n) => (MATS[k + n] ??= P(n === "bois" ? bois(0x8a6a45, { fil: [1, 1, 0.05] }) : FAIRE[n](), groupe(k)))); for (const x of [-86, 86]) { T.bloc("bois", [x - 14, x + 14], [-28, -6.5], [-104, 58], 0.8); T.bloc("forge", [x + 9 * Math.sign(x) - 4, x + 9 * Math.sign(x) + 4], [-6.4, -4.9], [-100, -20], 0.3); T.add("forge", box(6, 82, 4, 0.5), x + 9 * Math.sign(x), 28, -74, 33 * DEG); T.bloc("forge", [x + 7 * Math.sign(x) - 3.5, x + 7 * Math.sign(x) + 5.5], [54, 72], [-54, -44], 0.4); } T.bloc("bois", [-72, 72], [-26, -10], [-100, -84], 0.8); T.done(); // seven tonnes do not stand on a hangar floor by themselves
  }

  /* ═════════ 8 · the attack: the hollow, the drips, the head, the sparks, the smoke. Nothing here is a tool ═════════ */
  const creux = [], coulures = [];
  { const grille = (na, ns) => { const g = new THREE.PlaneGeometry(6.28319, 1, na, ns); g.translate(Math.PI, 0.5, 0); g.rotateX(0); return g; };
    for (const [to, k, n, ns] of [[parts.tole, "tole", "creuxAcier", 14], [parts.coeur, "coeur", "creuxBeton", 40]]) { const m = mesh(to, grille(84, ns), M(k, n)); m.castShadow = false; m.frustumCulled = false; creux.push(m); }
    const G1 = lathe([[0, 0.9], [0.55, 0.6], [0.8, -0.4], [0.95, -1.6], [0.6, -2.4], [0, -2.7]], 14, { crease: 0 }); for (const [a, s] of [[-1.95, 0.9], [-1.6, 1.5], [-1.25, 1.15], [-1.02, 0.7], [-2.25, 0.6]]) { const g = new THREE.Group(); g.position.set(ATX + Math.cos(a) * 11, ATY + Math.sin(a) * 11, 1.5); g.userData.s = s; parts.tole.add(g); const o = nu(G1), m = mesh(g, o, M("tole", "sombre")); m.castShadow = false; coulures.push(g); }
  }
  const tete = new THREE.Group(), tiede = { value: 0 }; feuille.add(tete); // a head of steel, no mark, no shank worth looking at: it goes away into the smoke
  { const prof = (o) => lathe([[0, 0], [mix(0.5, 2.7, o), mix(0.25, 0.1, o)], [mix(1.5, 3, o), mix(2.2, 0.5, o)], [3.15, mix(5.6, 2.4, o)], [3.15, mix(6.4, 5, o)], [2.5, 7.2], [2.5, 24], [2.5, 60]], 40, { crease: 50 }), a = nu(prof(0)), b = nu(prof(1)); a.morphAttributes.position = [b.attributes.position]; a.morphAttributes.normal = [b.attributes.normal]; a.rotateX(Z); for (const m of [...a.morphAttributes.position, ...a.morphAttributes.normal]) m.applyMatrix4(new THREE.Matrix4().makeRotationX(Z));
    const m = matiere(0x9da2a3, { rough: 0.34, metal: 0.7, env: 1.3, cell: 0.5, grain: 0.12 }), base = m.onBeforeCompile; m.transparent = true; m.onBeforeCompile = (s, r) => { base.call(m, s, r); s.uniforms.uTiede = tiede; s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying float vZ;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvZ = position.z;"); s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying float vZ; uniform float uTiede;").replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\n{ float T = uTiede * exp(-vZ / 4.2); totalEmissiveRadiance += vec3(0.95, 0.08, 0.012) * smoothstep(0.05, 0.5, T) + vec3(1.3, 0.45, 0.06) * smoothstep(0.45, 0.9, T) * 1.5; diffuseColor.a *= 1.0 - smoothstep(9.0, 27.0, vZ); }"); }; m.customProgramCacheKey = () => "L09-porte-tete";
    const t = mesh(tete, a, m); t.castShadow = false; t.renderOrder = 6; tete.userData.m = t; }
  const inst = (n, seed) => { const g = new THREE.InstancedBufferGeometry(), q = new THREE.PlaneGeometry(1, 1); g.setAttribute("position", q.attributes.position); g.setAttribute("uv", q.attributes.uv); g.setIndex(q.index); g.instanceCount = n; const R = rng(seed), a = new Float32Array(n * 4), b = new Float32Array(n * 4); for (let i = 0; i < n * 4; i++) { a[i] = R(); b[i] = R(); } g.setAttribute("aA", new THREE.InstancedBufferAttribute(a, 4)); g.setAttribute("aB", new THREE.InstancedBufferAttribute(b, 4)); return g; };
  const Ug = { uT: { value: 0 }, uK: { value: 0 }, uO: { value: new THREE.Vector3(ATX, ATY, 2) }, uCouleur: { value: new THREE.Color(0xa8a29a) }, uChaud: { value: 0 }, uPous: { value: 0 } };
  const gerbe = new THREE.Mesh(inst(230, 77), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: Ug, vertexShader: /* glsl */ `attribute vec4 aA, aB; uniform float uT, uK; uniform vec3 uO; varying vec2 vU; varying float vH, vA;
      vec3 ou(float t, vec3 v) { return uO + v * t * (1.0 - 0.25 * t) + vec3(0.0, -430.0 * t * t, 0.0); }
      void main() { float vie = 0.32 + 0.62 * aA.x, cy = uT / vie + aA.y, n = floor(cy), t = fract(cy) * vie; float h1 = fract(sin(n * 12.9 + aA.z * 78.2) * 43758.5), h2 = fract(sin(n * 39.3 + aA.w * 11.1) * 24634.6), h3 = fract(sin(n * 73.1 + aB.x * 51.7) * 13758.5);
        float a = 6.28319 * h1, o = 0.25 + 1.05 * h2; vec3 d = normalize(vec3(cos(a) * sin(o) - 0.42, sin(a) * sin(o) + 0.12, cos(o) + 0.12)); vec3 v = d * (90.0 + 330.0 * h3 * h3);
        vec4 p = modelViewMatrix * vec4(ou(t, v), 1.0), q = modelViewMatrix * vec4(ou(max(0.0, t - 0.017), v), 1.0); vec2 dir = p.xy - q.xy; float L = length(dir); dir = L > 1e-4 ? dir / L : vec2(1.0, 0.0);
        float w = max(0.2, 1.7 * -p.z / (projectionMatrix[1][1] * 540.0)) * (0.6 + 0.8 * aB.y); vec4 c = mix(q, p, uv.x); c.xy += dir * (uv.x - 0.5) * w * 2.0 + vec2(-dir.y, dir.x) * (uv.y - 0.5) * w * 2.0; gl_Position = projectionMatrix * c; vU = uv; vH = t / vie; vA = step(aB.z, uK) * smoothstep(0.0, 0.03, t); }`,
    fragmentShader: `varying vec2 vU; varying float vH, vA; void main() { float e = 1.0 - abs(vU.y - 0.5) * 2.0; e = smoothstep(0.0, 0.7, e) * smoothstep(0.0, 0.5, vU.x); vec3 c = mix(vec3(3.4, 2.3, 1.1), mix(vec3(2.6, 0.9, 0.16), vec3(0.8, 0.12, 0.02), smoothstep(0.5, 1.0, vH)), smoothstep(0.0, 0.4, vH)); gl_FragColor = vec4(c * e * vA * (1.0 - vH * vH), 1.0); }` })); gerbe.frustumCulled = false; gerbe.renderOrder = 8; feuille.add(gerbe);
  const fumee = new THREE.Mesh(inst(34, 78), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: Ug, vertexShader: /* glsl */ `attribute vec4 aA, aB; uniform float uT, uK, uPous; uniform vec3 uO; varying vec2 vU; varying float vA, vV, vS;
      void main() { float vie = 2.6 + 1.8 * aA.x, u = fract(uT / vie + aA.y), t = u * vie; float g = step(0.62, aB.w) * uPous; vec3 c = uO + vec3(-6.0 * t + (aA.z - 0.5) * 9.0 * (0.4 + t) + sin(t * 1.7 + aB.x * 6.0) * 3.0, mix(24.0 * t + 6.0 * t * t, -14.0 * t - 5.0 * t * t, g), 5.0 + 9.0 * t * aA.w + 4.0 * aB.y);
        float R = (6.0 + 15.0 * t) * (0.7 + 0.6 * aB.z), a = aB.x * 6.28 + t * 0.35 * (aB.y - 0.5); vec2 q = (uv - 0.5) * R * 2.0; q = vec2(q.x * cos(a) - q.y * sin(a), q.x * sin(a) + q.y * cos(a)); vec4 p = modelViewMatrix * vec4(c, 1.0); p.xy += q; gl_Position = projectionMatrix * p; vU = uv - 0.5; vV = u; vS = aB.x * 40.0; vA = smoothstep(0.0, 0.08, u) * pow(1.0 - u, 1.4); }`,
    fragmentShader: `varying vec2 vU; varying float vA, vV, vS; uniform vec3 uCouleur; uniform float uChaud, uK2; float h(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); } float n(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
      void main() { float r = length(vU) * 2.0; vec2 q = vU * 3.2 + vS; float f = n(q) * 0.55 + n(q * 2.3 + 5.0) * 0.3 + n(q * 5.1) * 0.15; float a = smoothstep(1.0, 0.15, r + (0.5 - f) * 0.9) * vA * uK2 * 0.62; vec3 c = uCouleur * (0.62 + 0.6 * f + 0.25 * vU.y) + vec3(1.0, 0.36, 0.09) * uChaud * pow(1.0 - vV, 6.0) * 0.7; gl_FragColor = vec4(c, clamp(a, 0.0, 1.0)); }` })); fumee.material.uniforms = { ...Ug, uK2: { value: 0 } }; fumee.frustumCulled = false; fumee.renderOrder = 9; feuille.add(fumee);

  /* ═════════ labels ═════════ */
  const A = { volant, cadran, tole: anchor(parts.tole, -60, 180, 2), coeur: anchor(parts.coeur, -48, 186, -6), vitre: anchor(parts.vitre, -40, 178, -31), serrure: anchor(serrure, sx, sy + 10, sz + 4), horloge: anchor(horloge, hx, hy + 13, -35), penes: anchor(parts.meca, -70, 130, PORTE.peneZ), capot: anchor(parts.capot, 40, 40, -51), barre: anchor(parts.meca, 66, 160, -45), verrou: anchor(parts.meca, -46, YDIS, -34), marche: anchor(parts.coeur, -W2 + 6, 60, -20), gond: anchor(corps, PORTE.gondX, 174, 8), attaque: anchor(parts.tole, ATX, ATY, 2),
    disques: anchor(serrure, sx - 5, sy + 5, sz + 5), barrette: anchor(levier, -16, 1.4, -33), ressort: anchor(parts.meca, -46, 66, -34), cable: anchor(pane, -20, 84, -34), doigt: anchor(doigt, hx, 132, -37) };

  /* ═════════ every sample ═════════ */
  const fumables = Object.values(MATS).filter((m) => FUME[m.userData.k]); for (const k in MATS) if (k[0] === "#" && /^#(tole|coeur)/.test(k)) { MATS[k].userData.k = k.slice(1).startsWith("tole") ? "tole" : "coeur"; fumables.push(MATS[k]); }
  const portants = []; corps.traverse((o) => { if (o.isMesh && FUME[o.userData.porte] && o.castShadow) portants.push(o); }); for (const g of coupes) g.traverse((o) => { if (o.isMesh) o.castShadow = false; });
  const sciables = Object.values(MATS).filter((m) => !m.defines?.PLAN && !m.defines?.CREUX && !m.transparent && m.isMeshStandardMaterial && !["dormant", "cales"].includes(m.userData.k)), garde = sciables.map((m) => m.side);
  const etats = { fume: false, scie: false }, ORG = ["", "penes", "serrure", "horloge", "vitre", "coeur", "barre"], inv = U.uInv.value, bell = (f) => ss(0.02, 0.22, f) * (1 - ss(0.86, 1, f)), pose = (f) => ss(0.5, 0.7, f) * (1 - ss(0.84, 1, f)), sortie = (e, d) => ss(d, d + 0.62, e);
  return {
    group, feuille, A,
    update(N, time) {
      const { couche } = N, e = N.pEclate; group.visible = couche > 0.01; if (!group.visible) return;
      const a1 = clamp01(couche), a2 = clamp01(couche - 1), a3 = clamp01(couche - 2), a6 = clamp01(couche - 5), ouvert = ss(0.05, 0.3, e);
      corps.position.y = 46 * (1 - ss(0, 0.9, a1)); corps.position.z = 120 * (1 - ss(0, 0.62, a1)); cales.visible = couche < 3.2 && e < 0.12; cales.position.y = -44 * ss(0, 0.12, e); // it is brought in, then let down
      axe.rotation.y = N.pOuvre * 105 * DEG; feuille.updateWorldMatrix(true, false); inv.copy(feuille.matrixWorld).invert(); U.uGauche.value.set(-1, 0, 0).transformDirection(feuille.matrixWorld);
      // ── apart, along the axis: the trim leaves first, then slab after slab; the pack of works slides off its plate last
      const oe = sortie(e, 0.38), org = N.pOrgane, on = clamp01(org); parts.garniture.position.z = ECLATE.garniture * sortie(e, 0); parts.capot.position.z = ECLATE.capot * sortie(e, 0.05); parts.tole.position.z = ECLATE.tole * sortie(e, 0.12); parts.meca.position.z = ECLATE.meca * sortie(e, 0.2); parts.coeur.position.z = ECLATE.coeur * sortie(e, 0.28);
      for (let k = 1; k < 7; k++) { const f = Math.max(0, 1 - Math.abs(org - k)); G[ORG[k]].uDim.value = 1 - 0.62 * on * (1 - f); G[ORG[k]].uVif.value = k === 6 ? 1.15 * f : 0; if (k === 4) parts.vitre.position.z = 12 * f * e; else if (k === 5) parts.coeur.position.z += 14 * f * e; else if (k === 2) serrure.position.z = 16 * f * e + 11 * oe; else if (k === 3) horloge.position.z = 16 * f * e + 11 * oe; }
      const reste = 1 - 0.62 * on; G.tole.uDim.value = G.meca.uDim.value = G.capot.uDim.value = G.garniture.uDim.value = G.dormant.uDim.value = reste; G.verrou.uDim.value = Math.max(G.vitre.uDim.value, reste);
      // ── the layers that come: from in front, through an enamel gone to glass for the time it takes; exploded, the pane comes down into its slot
      const rx = Math.max(N.pRayx, bell(a2), bell(a3), bell(a6) * (1 - ouvert)), k2 = 1 - ss(0, 0.62, a2), k3 = 1 - ss(0, 0.62, a3), k6 = 1 - ss(0, 0.62, a6);
      serrure.visible = a2 > 0.01; horloge.visible = a3 > 0.01; parts.vitre.visible = a6 > 0.01; serrure.position.z += 190 * k2; serrure.position.y = 26 * k2; horloge.position.z += 190 * k3; horloge.position.y = 26 * k3; parts.vitre.position.z += 190 * k6 * (1 - ouvert); parts.vitre.position.y = 230 * k6 * ouvert + 14 * k6 * (1 - ouvert);
      G.serrure.uVif.value += 0.7 * pose(a2); G.horloge.uVif.value += 0.7 * pose(a3); G.vitre.uVif.value += 0.8 * pose(a6); dosH.visible = a3 > 0.98;
      // ── smoked glass
      const parti = couche > 3.5 ? ss(0.28, 0.5, e) : ss(0, 0.14, e); G.tole.uX.value = G.coeur.uX.value = G.dormant.uX.value = rx; G.tole.uXa.value = 0.17; G.coeur.uXa.value = 0.035; G.dormant.uXa.value = 0.12; G.dormant.uA.value = 1 - parti; dormant.visible = parti < 0.99;
      const fume = rx > 0.004 || (parti > 0.004 && parti < 0.996); if (fume !== etats.fume) { etats.fume = fume; for (const m of fumables) { m.transparent = fume; m.depthWrite = !fume; m.needsUpdate = true; } } const porte = rx < 0.3; for (let i = 0; i < portants.length; i++) portants[i].castShadow = porte && (portants[i].userData.porte !== "dormant" || parti < 0.5);
      // ── the hinges: cut (out of frame), their barrels fall; the door does not move
      for (let i = 0; i < 4; i++) { const [g, y] = gonds[i], t = clamp01(((N.pGonds ?? 0) - 0.12 * (i % 2)) / 0.88) * 1.05, tf = Math.sqrt((y + 20.8) / 490), u = Math.min(t, tf), q = Math.max(0, t - tf); g.position.set(PORTE.gondX + (i % 2 ? 26 : 9) * (u + Math.min(q, 0.1) * 0.5), Math.max(-20.8, y - 490 * t * t) + Math.max(0, 60 * q - 490 * q * q), PORTE.gondZ + 52 * (u + Math.min(q, 0.12) * 0.6)); g.rotation.set((90 * DEG * u) / tf, 0, (i % 2 ? 0.5 : -0.3) * (u / tf)); }
      // ── the bolts, the wheel, the dial
      const c = 12 * N.pPenes; for (let i = 0; i < 3; i++) chariots[i].g.position.set(chariots[i].vx * c, chariots[i].vy * c, 0); pignon.rotation.z = c / 6.3; volant.rotation.z = -N.pVolant * 6.28319; cadran.rotation.z = -N.pCadran * 6.28319;
      for (let i = 0; i < 3; i++) { const k = ss(i / 3, (i + 1) / 3 - 0.02, N.pDisques); disques[i].rotation.z = (1 - k) * (1.25 + 1.55 * i) * (i === 1 ? -1 : 1) + (i === 1 ? N.pFaux * 25 * DEG : 0); }
      levier.rotation.z = N.pBarre * 16.2 * DEG; const Q = G.serrure; G.milieu.uDim.value = G.barrette.uDim.value = Q.uDim.value; G.milieu.uVif.value = Math.max(Q.uVif.value, 0.85 * N.pFaux * ss(0.9, 1, N.pDisques)); G.milieu.uVifC.value.setHex(N.pFaux > 0.02 ? 0xff5b2e : 0x5cffb0); G.barrette.uVif.value = Math.max(Q.uVif.value, 0.8 * ss(0.86, 1, N.pBarre)); // yes, in green; the one that is off, in orange
      // ── the clock
      const hr = N.pHeure, nb = bal.length; for (let i = 0; i < nb; i++) { const dec = (i % 3) * 0.02; aigH[i].rotation.z = -(hr + dec) * 0.523599; aigM[i].rotation.z = -(hr + dec) * 6.283185; bal[i].rotation.z = 2.1 * Math.sin(time * 8.2 + (i % 3) * 2.1); } doigt.position.y = 8 * (1 - N.pVerrou);
      // ── the glass, what it holds
      const pv = N.pVitre, casse = pv > 0.08; U.uFiss.value = clamp01(pv / 0.08) * (pv > 0 ? 1 : 0); pane.visible = !casse; for (let i = 0; i < des.length; i++) des[i].visible = !casse; pluie.visible = casse; MATS.verre.opacity = mix(0.22, 0.42, ouvert); Ud.uP.value = pv; Ud.uOuv.value = ouvert; Ud.uSol.value = mix(20.4, -27.6, ouvert);
      for (let i = 0; i < 3; i++) { const a = armes[i], k = ss(0.1 + i * 0.24, 0.24 + i * 0.24, N.pRessort), o = OEIL[i], lach = casse ? Math.max(ss(0.08, 0.3, pv), N.pRessort) : N.pRessort; a.pin.position.x = 9 * k; a.ress.scale.x = 4.4 + 9 * k; const bx = a.x + a.s * (-15.6 + 9 * k), zm = parts.meca.position.z - 36.2, zv = parts.vitre.position.z - 33.6; cables[i].m.visible = parts.vitre.visible && a6 > 0.6;
        fil(cables[i], i, mix(o[0], bx - a.s * 7, lach), mix(o[1], a.y - 34, lach), mix(zv, zm + 1.5, lach), bx, a.y, zm, lach); }
      // ── the saw
      const cut = N.pCoupe > 0.002 ? mix(-W2 - 2, ATX, N.pCoupe) : -999, scie = cut > -200; U.uCut.value = cut; if (scie !== etats.scie) { etats.scie = scie; for (let i = 0; i < sciables.length; i++) { sciables[i].side = scie ? THREE.DoubleSide : garde[i]; sciables[i].needsUpdate = true; } } for (let i = 0; i < coupes.length; i++) { coupes[i].visible = scie; coupes[i].position.x = cut + 0.03; }
      // ── the attack
      const flot = 0.78 + 0.14 * Math.sin(time * 31) * Math.sin(time * 19.3 + 1) + 0.08 * Math.sin(time * 53), at = N.pAttaque, fond = 0.9 - 7 * ss(0.3, 1, N.pPerce) - 24.2 * N.pBeton * ss(0.5, 1, N.pPerce);
      U.uPerce.value = N.pPerce; U.uBeton.value = N.pPerce > 0.05 ? N.pBeton : 0; U.uChauffe.value = N.pChauffe; U.uCuit.value = Math.max(N.pChauffe, N.pPerce); U.uFeu.value = (1.5 * at + 0.35 * N.pChauffe) * flot; creux[0].visible = N.pPerce > 0.01; creux[1].visible = N.pPerce > 0.05 && N.pBeton > 0.003;
      for (let i = 0; i < coulures.length; i++) { const k = ss(0.25 + 0.08 * i, 0.75 + 0.05 * i, N.pPerce) * coulures[i].userData.s; coulures[i].visible = k > 0.02; coulures[i].scale.set(k, k * 1.3, k * 0.8); }
      tete.visible = N.pOutil > 0.001; tete.position.set(ATX, ATY, fond + 0.4 + at * 0.12 * Math.sin(time * 97)); tete.userData.m.morphTargetInfluences[0] = ss(0.15, 1, N.pOutil); tiede.value = Math.max(0.25 * at, ss(0.2, 0.9, N.pOutil)) * (0.35 + 0.65 * Math.max(at, 0.3));
      Ug.uT.value = time; Ug.uK.value = at; Ug.uO.value.set(ATX, ATY, fond + 1.5); gerbe.visible = at > 0.004; fumee.visible = N.pFumee > 0.004; fumee.material.uniforms.uK2.value = N.pFumee; Ug.uChaud.value = Math.max(N.pChauffe * 0.8, at) * flot; Ug.uPous.value = ss(0, 0.05, N.pBeton); parts.garniture.visible = !(N.set === SET.SALLE);
    },
  };
}
