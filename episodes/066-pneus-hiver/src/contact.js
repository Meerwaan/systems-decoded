// DOSSIER 066 — Pneus hiver : THE CONTACT — the snow, the blocks, the principle. Everything that plays at the scale
// of a tread block, on the bench, around the contact point. Brief: docs/066-decors.md › contact.js; journal:
// docs/journal/066-contact.md.
//
//   buildContact() → { root, A, update(P, time, px) }
//     root    added by world.js to the bench at its origin — the BENCH frame (plan.js): the plaque's top at y = 0, the
//             tyre's contact point at the origin, z along the travel (the tyre rolls toward −z)
//     A       anchors (Object3D): slab (the plaque's top, under the patch), blocks (the strip's centre), groove (a
//             transverse groove of the strip), hero (the hero block's top), sipe (one of its sipes), core (the
//             compound cube), winter, summer (the principle's two blocks), thermo (the thermometer's mark), bump (a
//             bump's top under the summer block)
//   update  sixteen times a frame, nothing allocated. P is the world's state; this file reads:
//             slab rolled press strip spread solo litSipes core pair squeeze cold slip temp
//           and `cutaway` (the section: the plaque is cut along the same plane as the tyre, x = 0, its section shown)
//
// THE SNOW. One shader for the whole plaque: plan.js's bumpAt ported to GLSL (same formula, same BUMP constants), the
// relief truly displaced where the mesh is dense (around the contact patch; the principle's band) and carried by
// per-pixel normals everywhere else; a three-scale grain that fades out before it gets finer than four pixels. `rolled`
// slides relief and grain along +z (bumpAt(x, z − 100·rolled)); the plaque itself stays. `press` sinks the patch by
// CRUSH.depth (the bumps kept: pneu.js's `hug` molds onto bumpAt lowered by the same depth), darker inside, a lip of
// snow pushed up round it, a few clods driven out. `slab` spreads the plaque out from under the patch; its ragged
// border sinks 3 cm: the bench's floor must sink under it (world.js, docs/journal/066-contact.md « À changer
// ailleurs »), or what lies under y = 0 (the depression, the border) is hidden by the floor. The two cut faces (the
// section, `cutaway`; the principle's notch, `pair`) are drawn over the floor whatever it does.
// THE PRINCIPLE is a maquette at PAIR.grow: the bumps under the pair are grown by the same factor (and nearly constant
// across x, so that in profile the summer block's daylight runs through) — at true scale its gap would be 3 px wide.
import * as THREE from "three";
import { BRAND } from "@kit/brand.js";
import { solid, glow, setGlow, glass, asShell, anchor, plate, box, lathe, mergeGeometries, makePart, addMesh, setPartOpacity, lineMat } from "@kit/build3d.js";
import { LineSegments2 } from "three/addons/lines/LineSegments2.js";
import { LineSegmentsGeometry } from "three/addons/lines/LineSegmentsGeometry.js";
import { rng } from "@kit/rng.js";
import { SLAB, TREAD, STRIP, SOLO, CORE, PAIR, PATCH, CRUSH, BUMP, SIPE, bumpAt } from "./plan.js";
import { RAKE_GLSL } from "./pneu.js";

const clamp01 = (x) => Math.min(1, Math.max(0, x));
const smooth = (a, b, x) => {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const f = (n) => Number(n).toFixed(5);

/* ─────────────────────────────── shared numbers ─────────────────────────────── */
const B = TREAD.block; // a block: w across (x), l along the travel (z), h deep
const G = PAIR.grow;
const SW = SLAB.w;
const SL = SLAB.l;
const BAND = { z0: 20, z1: 74, x: 43 }; // the principle's dense band of snow
const PZ = { z0: 22, z1: 72 }; // where the grown relief holds (ramps of 8 cm at both ends)
const CENTRE = { x: 14, z: 12 }; // the dense mesh round the contact patch
const NOTCH = { z0: 28, z1: 66 }; // the principle's cut: the snow in front of the pair taken away, its section shown
const SLIT = 0.1; // a sipe's slit, drawn (true 0.04: SIPE.w)
const STRIP_Y = BUMP.amp; // the strip lies on the bumps' tops
const BASE_H = 0.15; // the band's base under the blocks (the grooves' floor)

/** The grown relief of the principle (JS twin of snPairH). */
const GY = 1.6 * G; // the grown relief's height gain: the summer block's daylight must read at 270 px
const XW = 0.12; // and it barely changes across x: ridges across the travel, seen end-on in profile
// smoothed: two samples half a wavelength of bumpAt's finest term apart cancel it (no spikes at 2.6×)
const PD = (0.45 * BUMP.len) / 1.3 / 4;
const pairH = (x, z) => (GY / 2) * (bumpAt((XW * x) / G, z / G - PD) + bumpAt((XW * x) / G, z / G + PD));

/* ─────────────────────────────── the snow's shader ─────────────────────────────── */
const SU = {
  uRoll: { value: 0 },
  uPress: { value: 0 },
  uPair: { value: 0 },
  uCutX: { value: -SW },
  uReveal: { value: 1 },
  uNotch: { value: -SW },
};

const SNOW_GLSL = /* glsl */ `
uniform float uRoll;
uniform float uPress;
uniform float uPair;
uniform float uCutX;
uniform float uReveal;
uniform float uNotch;
float snBump(vec2 p) {
  float k = 6.2831853 / ${f(BUMP.len)};
  float h = sin(k * p.x * 0.83 + 0.7) * sin(k * p.y) + 0.6 * sin(k * 1.7 * p.y + 1.9 + 0.4 * sin(k * 0.5 * p.x)) + 0.35 * sin(k * 2.9 * (p.x + p.y) + 0.3);
  return ${f(BUMP.amp)} * (0.5 + h / 3.9);
}
float snHash(vec2 p) {
  p = mod(p, 289.0);
  vec3 q = fract(vec3(p.xyx) * 0.1031);
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}
float snNoise(vec2 p) {
  vec2 i = floor(p);
  vec2 u = fract(p);
  u = u * u * (3.0 - 2.0 * u);
  return mix(mix(snHash(i), snHash(i + vec2(1.0, 0.0)), u.x), mix(snHash(i + vec2(0.0, 1.0)), snHash(i + vec2(1.0, 1.0)), u.x), u.y);
}
float snPairH(vec2 p) {
  vec2 q = vec2(${f(XW)} * p.x / ${f(G)}, p.y / ${f(G)});
  return ${f(GY / 2)} * (snBump(q - vec2(0.0, ${f(PD)})) + snBump(q + vec2(0.0, ${f(PD)})));
}
float snPairW(float z) { return uPair * smoothstep(${f(PZ.z0)}, ${f(PZ.z0 + 8)}, z) * (1.0 - smoothstep(${f(PZ.z1 - 8)}, ${f(PZ.z1)}, z)); }
float snRect(vec2 p) {
  vec2 q = abs(p) - vec2(${f(PATCH.w / 2 - 2)}, ${f(PATCH.l / 2 - 2)});
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - 2.0;
}
float snPatch(vec2 p) { return 1.0 - smoothstep(-0.6, 0.6, snRect(p)); }
// cm inside the plaque's ragged border (> 0 inside); uReveal (slab) spreads it out from under the patch
float snEdge(vec2 p) {
  vec2 q = abs(p) - vec2(${f(SW / 2)}, ${f(SL / 2)}) * uReveal;
  float d = -(length(max(q, 0.0)) + min(max(q.x, q.y), 0.0));
  return d + (snNoise(p / 9.0 + 5.0) - 0.5) * 5.0 * smoothstep(0.0, 0.4, uReveal) - 2.5;
}
// its border sinks into the bench's floor, softly
float snRound(vec2 p) {
  float t = clamp(1.0 - snEdge(p) / 3.0, 0.0, 1.0);
  return -3.0 * (1.0 - sqrt(max(1.0 - t * t, 0.0)));
}
float snInner(vec2 p) {
  float w = snPairW(p.y);
  float h = mix(snBump(vec2(p.x, p.y - uRoll)), snPairH(p), w);
  float d = snRect(p) - 0.9;
  return h + uPress * (-${f(CRUSH.depth)} * snPatch(p) + 0.3 * exp(-(d * d) / 0.36));
}
float snFull(vec2 p) { return snInner(p) + snRound(p); }
float snDisp(vec2 p) {
  float c = (1.0 - smoothstep(${f(CENTRE.x - 1.4)}, ${f(CENTRE.x)}, abs(p.x))) * (1.0 - smoothstep(${f(CENTRE.z - 1.4)}, ${f(CENTRE.z)}, abs(p.y)));
  float b = smoothstep(${f(BAND.z0)}, ${f(BAND.z0 + 1)}, p.y) * (1.0 - smoothstep(${f(BAND.z1 - 1)}, ${f(BAND.z1)}, p.y)) * (1.0 - smoothstep(${f(BAND.x - 3)}, ${f(BAND.x)}, abs(p.x)));
  return c * snInner(p) + (1.0 - c) * snPairW(p.y) * snPairH(p) * b + snRound(p);
}
varying vec3 vSnP;
`;

function snowMat(color, kind) {
  const mat = solid(color, { rough: 0.93, metal: 0, env: 0.3, double: kind !== "top" });
  mat.userData.finish = false; // snow is not machined
  // the bench's floor lies 0.04 cm under the plaque: pulled forward, not pushed back (no edge line rides on the snow)
  mat.polygonOffsetFactor = -1;
  mat.polygonOffsetUnits = -2;
  const defs = kind === "top" ? "#define SN_TOP\n" : kind === "section" ? "#define SN_SIDE\n#define SN_SECTION\n" : "#define SN_SIDE\n#define SN_NOTCH\n";
  mat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, SU);
    sh.vertexShader = sh.vertexShader
      .replace("#include <common>", `#include <common>\n${defs}${SNOW_GLSL}`)
      .replace(
        "#include <begin_vertex>",
        `vec3 transformed = vec3(position);
        #ifdef SN_SECTION
          transformed.x = 0.0;
          vec2 snXZ = vec2(uCutX, position.z);
        #elif defined(SN_NOTCH)
          transformed.x = 0.0;
          vec2 snXZ = vec2(uNotch, position.z);
        #else
          vec2 snXZ = position.xz;
        #endif
        if (position.y > -0.001) transformed.y = snDisp(snXZ);
        vSnP = vec3(snXZ.x, transformed.y, snXZ.y);`,
      );
    sh.fragmentShader = sh.fragmentShader
      .replace("#include <common>", `#include <common>\n${defs}${SNOW_GLSL}`)
      .replace(
        "#include <clipping_planes_fragment>",
        `#include <clipping_planes_fragment>
        if (snEdge(vSnP.xz) < 0.0) discard;
        #ifdef SN_TOP
          if (vSnP.x < uCutX - 0.002) discard;
          if (vSnP.x < uNotch - 0.002 && vSnP.z > ${f(NOTCH.z0)} && vSnP.z < ${f(NOTCH.z1)}) discard;
        #endif`,
      )
      .replace(
        "#include <color_fragment>",
        `#include <color_fragment>
        {
          vec2 P = vSnP.xz;
          float w = snPairW(P.y);
        #ifdef SN_TOP
          vec2 q = mix(vec2(P.x, P.y - uRoll), P / ${f(G)}, w);
        #else
          vec2 q = vec2(P.y - uRoll * (1.0 - w), vSnP.y * 1.6);
        #endif
          float fw = max(length(fwidth(q)), 1e-4);
          float n1 = snNoise(q / 0.16);
          float n2 = snNoise(q / 0.7 + 17.0);
          float n3 = snNoise(q / 14.0 + 3.0);
          float w1 = smoothstep(4.0, 8.0, 0.16 / fw);
          float w2 = smoothstep(4.0, 8.0, 0.7 / fw);
          float pm = uPress * snPatch(P);
        #ifdef SN_TOP
          float n4 = snNoise(q / 3.2 + 41.0);
          float n5 = snNoise(P / 38.0 + 9.0);
          float tone = 1.0 + (0.2 * (n1 - 0.5) * w1 + 0.16 * (n2 - 0.5) * w2) * (1.0 - 0.6 * pm) + 0.12 * (n4 - 0.5) + 0.2 * (n3 - 0.5) + 0.14 * (n5 - 0.5);
          tone *= mix(1.0, 0.7, pm);
          tone *= 1.0 - 0.24 * w; // the grown bumps face the low sun: held under the bloom
          tone *= mix(0.78, 1.0, smoothstep(0.0, 5.0, snEdge(P)));
        #else
          // the plaque's inside: packed layers, a grain; under the patch (the section) a dense, darker lens
          float sy = vSnP.y / 1.5 + 0.35 * snNoise(vec2(P.y * 0.12, 1.0));
          float fs = max(fwidth(sy), 1e-4);
          float layer = (1.0 - smoothstep(0.0, 1.5 * fs, abs(fract(sy) - 0.5) - 0.42)) * smoothstep(0.08, 0.2, 0.06 / max(fw, 1e-4));
          float tone = 0.45 * (1.0 + 0.2 * (n1 - 0.5) * w1 + 0.14 * (n2 - 0.5) * w2 + 0.1 * (n3 - 0.5)) * (1.0 - 0.15 * layer);
          #ifdef SN_SECTION
            float t = snDisp(P) - vSnP.y;
            tone *= 1.3; // the section under the tyre: snow lighter than the rubber's black section
            float lens = pm * (1.0 - smoothstep(0.0, 3.4, t));
            tone *= mix(1.0, 0.58, lens);
          #endif
          float tc = snDisp(P) - vSnP.y;
          tone *= 1.0 + 0.15 * (1.0 - smoothstep(0.0, 0.12, tc)); // the cut's lip catches the light: the bumps' profile, drawn
          tone *= mix(1.0, 0.62, smoothstep(0.4, 6.0, tc)); // denser and shaded deeper down
          tone *= mix(1.0, 0.45, smoothstep(6.6, 8.0, tc)); // its foot, in its own contact shade
        #endif
          diffuseColor.rgb *= tone;
        }`,
      )
      .replace(
        "#include <normal_fragment_maps>",
        `#include <normal_fragment_maps>
        #ifdef SN_TOP
        {
          vec2 P = vSnP.xz;
          float e = clamp(length(fwidth(P)) * 1.5, 0.015, 4.0);
          float hx = snFull(P + vec2(e, 0.0)) - snFull(P - vec2(e, 0.0));
          float hz = snFull(P + vec2(0.0, e)) - snFull(P - vec2(0.0, e));
          // the bumps' regular relief is the model's business at the patch and under the pair; elsewhere it only
          // whispers (a sine field shaded in full reads as quilted water), and packed snow takes over: clumps, grain
          float near = (1.0 - smoothstep(1.0, 7.0, snRect(P))) * uPress; // pressed: the patch, where the rubber molds
          near = max(near, snPairW(P.y) * (1.0 - smoothstep(${f(BAND.x - 3)}, ${f(BAND.x)}, abs(P.x))));
          float kb = mix(0.06, 1.0, near); // the low sun rakes: even a fifth of the sines reads as a waffle
          vec2 Q = vec2(P.x, P.y - uRoll * (1.0 - snPairW(P.y)));
          float fq = max(length(fwidth(Q)), 1e-4);
          vec2 gN = vec2(0.0);
          for (int i = 0; i < 3; i++) {
            float sc = i == 0 ? 0.45 : (i == 1 ? 1.8 : 6.0);
            float am = i == 0 ? 0.035 : (i == 1 ? 0.09 : 0.2);
            float wt = am * smoothstep(3.0, 7.0, sc / fq);
            float h = 0.35 * sc;
            vec2 o = vec2(17.3 * float(i), 5.1 * float(i));
            gN += wt * vec2(snNoise((Q + vec2(h, 0.0)) / sc + o) - snNoise((Q - vec2(h, 0.0)) / sc + o),
                            snNoise((Q + vec2(0.0, h)) / sc + o) - snNoise((Q - vec2(0.0, h)) / sc + o)) / (2.0 * h);
          }
          vec3 nW = normalize(vec3(-kb * hx / (2.0 * e) - gN.x, 1.0, -kb * hz / (2.0 * e) - gN.y));
          normal = normalize((viewMatrix * vec4(nW, 0.0)).xyz);
        }
        #endif`,
      );
  };
  if (kind === "section") {
    // the section's raking light, the same as the tyre's (pneu.js RAKE): from the right, along the low sun's way
    const prev = mat.onBeforeCompile;
    mat.onBeforeCompile = (sh) => {
      prev(sh);
      sh.fragmentShader = sh.fragmentShader.replace("#include <common>", `#include <common>
${RAKE_GLSL}`).replace(
        "#include <lights_fragment_end>",
        `#include <lights_fragment_end>
        {
          float sdG = sdRake(vSnP, 1.0) * mix(1.0, 0.2, smoothstep(0.2, 3.8, -vSnP.y)); // dimmer deeper in the snow
          vec3 sdT = sdTint(sdG);
          reflectedLight.directDiffuse *= sdG * sdT;
          reflectedLight.directSpecular *= sdG * sdT;
          reflectedLight.indirectDiffuse *= (0.3 + 0.7 * min(sdG, 1.0)) * sdT;
          reflectedLight.indirectSpecular *= 0.6 * min(sdG, 1.0);
        }`,
      );
    };
  }
  mat.customProgramCacheKey = () => `066-contact-snow-${kind}`;
  return mat;
}

const lin = (a, b, step) => {
  const out = [];
  const n = Math.round((b - a) / step);
  for (let i = 0; i <= n; i++) out.push(a + ((b - a) * i) / n);
  return out;
};

/** A flat grid at y = 0 over xs × zs (normals up); `skip(cx, cz)` leaves a quad out (where a denser mesh lies). */
function grid(xs, zs, skip = null) {
  const pos = new Float32Array(xs.length * zs.length * 3);
  const nor = new Float32Array(xs.length * zs.length * 3);
  let k = 0;
  for (let j = 0; j < zs.length; j++)
    for (let i = 0; i < xs.length; i++) {
      pos[k] = xs[i];
      pos[k + 2] = zs[j];
      nor[k + 1] = 1;
      k += 3;
    }
  const idx = [];
  const at = (i, j) => j * xs.length + i;
  for (let j = 0; j < zs.length - 1; j++)
    for (let i = 0; i < xs.length - 1; i++) {
      if (skip && skip((xs[i] + xs[i + 1]) / 2, (zs[j] + zs[j + 1]) / 2)) continue;
      const a = at(i, j);
      const b = at(i + 1, j);
      const c = at(i, j + 1);
      const d = at(i + 1, j + 1);
      idx.push(a, c, b, b, c, d);
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  g.setAttribute("normal", new THREE.BufferAttribute(nor, 3));
  g.setIndex(pos.length / 3 > 65535 ? new THREE.Uint32BufferAttribute(idx, 1) : new THREE.Uint16BufferAttribute(idx, 1));
  return g;
}

/** A vertical wall along a polyline of [x, z] points: its top at y = 0 (displaced by the shader), its foot at −h. */
function wall(points, h, normal) {
  const pos = [];
  const nor = [];
  const idx = [];
  points.forEach(([x, z], i) => {
    pos.push(x, 0, z, x, -h, z);
    nor.push(...normal, ...normal);
    if (i) {
      const a = 2 * (i - 1);
      idx.push(a, a + 1, a + 2, a + 2, a + 1, a + 3);
    }
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3));
  g.setIndex(idx);
  return g;
}

/* ─────────────────────────────── the tread block ─────────────────────────────── */
/** A winter block: four slices of rubber parted by three zig-zag sipes running across it (along x), from y = 0 to h. */
function blockGeometry() {
  const W = B.w;
  const L = B.l;
  const a = SIPE.zig / 2;
  const xs = lin(-W / 2, W / 2, W / 8);
  const zig = (j) => (j % 2 ? a : -a);
  const centres = [];
  for (let s = 1; s <= TREAD.sipes; s++) centres.push(-L / 2 + (s * L) / (TREAD.sipes + 1));
  const slices = [];
  for (let k = 0; k <= TREAD.sipes; k++) {
    const low = (j) => (k === 0 ? -L / 2 : centres[k - 1] + zig(j) + SLIT / 2);
    const up = (j) => (k === TREAD.sipes ? L / 2 : centres[k] + zig(j) - SLIT / 2);
    const pts = [];
    // the outline in the plate's plane: X = x, Y = −z (turned flat below)
    xs.forEach((x, j) => pts.push([x, -low(j)]));
    for (let j = xs.length - 1; j >= 0; j--) pts.push([xs[j], -up(j)]);
    const g = plate(pts, B.h, { bevel: 0.035, round: 1 });
    g.rotateX(-Math.PI / 2);
    slices.push(g);
  }
  return { geo: mergeGeometries(slices), centres, xs, zig };
}

/** The glowing lining of the sipes (the hero block's), a zig-zag ribbon standing in each slit. */
function sipeRibbons(centres, xs, zig) {
  const pos = [];
  const idx = [];
  let base = 0;
  for (const c of centres) {
    xs.forEach((x, j) => {
      pos.push(x, 0.06, c + zig(j), x, B.h - 0.03, c + zig(j));
      if (j) idx.push(base + 2 * (j - 1), base + 2 * (j - 1) + 1, base + 2 * j, base + 2 * j, base + 2 * (j - 1) + 1, base + 2 * j + 1);
    });
    base += 2 * xs.length;
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  return g;
}

/** Line segments drawn in pixels: pairs of [x, y, z]. */
function segments(pairs, mat) {
  const g = new LineSegmentsGeometry();
  g.setPositions(pairs.flat(2));
  const l = new LineSegments2(g, mat);
  l.renderOrder = 3;
  return l;
}

/* ─────────────────────────────── the principle's blocks ─────────────────────────────── */
const PB = { w: B.w * G, h: B.h * G, l: B.l * G };

/** The rubber of a principle block: its bottom molds onto the grown relief (uB = [x, yFlat, z, mold]). */
function pairMat(color, { sipes = false, glowing = null } = {}) {
  const mat = glowing ? glow(glowing, 0) : solid(color, { rough: 0.5, metal: 0, env: 0.85 });
  mat.userData.finish = false;
  const uB = { value: new THREE.Vector4(0, 0, 0, 0) };
  mat.userData.uB = uB;
  const key = `066-contact-pair-${sipes ? "s" : "n"}-${glowing ? "g" : "r"}-${color}`;
  mat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, SU, { uB });
    sh.vertexShader = sh.vertexShader
      .replace("#include <common>", `#include <common>\n${SNOW_GLSL}\nuniform vec4 uB;\nvarying vec3 vBL;`)
      .replace(
        "#include <begin_vertex>",
        `vec3 transformed = vec3(position);
        float fr = 1.0 - clamp(position.y / ${f(PB.h)}, 0.0, 1.0);
        transformed.y += fr * uB.w * (snPairH(uB.xz + position.xz) - uB.y);
        vBL = position;`,
      );
    sh.fragmentShader = sh.fragmentShader.replace("#include <common>", `#include <common>\nvarying vec3 vBL;`);
    if (sipes) {
      const a = (SIPE.zig / 2) * G;
      const period = (B.w * G) / 4;
      const half = (SLIT * G) / 2;
      const lines = [];
      for (let s = 1; s <= TREAD.sipes; s++) lines.push(f(-PB.l / 2 + (s * PB.l) / (TREAD.sipes + 1)));
      sh.fragmentShader = sh.fragmentShader.replace(
        "#include <color_fragment>",
        `#include <color_fragment>
        {
          float u = (vBL.x + ${f(PB.w / 2)}) / ${f(period)};
          float zg = ${f(a)} * (4.0 * abs(fract(u) - 0.5) - 1.0) * -1.0;
          float cut = 0.0;
          ${lines.map((c) => `{ float d = abs(vBL.z - (${c} + zg)); float fw = fwidth(d); cut = max(cut, 1.0 - smoothstep(${f(half)}, ${f(half)} + fw, d)); }`).join("\n")}
          diffuseColor.rgb *= 1.0 - 0.8 * cut * step(0.06, vBL.y);
        }`,
      );
    }
  };
  mat.customProgramCacheKey = () => key;
  return mat;
}

/** The flat height (y of its flat bottom) a block of the pair rests at, its centre at z: the highest top under it
 *  (rigid), or the mean (pressed in). Nothing allocated. */
function restUnder(zc) {
  let max = -1;
  let sum = 0;
  let n = 0;
  for (let i = 0; i < 5; i++) {
    const x = -PB.w / 2 + 0.2 + ((PB.w - 0.4) * i) / 4;
    for (let j = 0; j <= 34; j++) {
      const h = pairH(x, zc - PB.l / 2 + (PB.l * j) / 34);
      if (h > max) max = h;
      sum += h;
      n++;
    }
  }
  REST.max = max;
  REST.mean = sum / n;
  return REST;
}
const REST = { max: 0, mean: 0 };

/* ═══════════════════════════════════ THE BUILD ═══════════════════════════════════ */
export function buildContact() {
  const root = new THREE.Group();
  const A = {};
  const R = rng(66);

  /* ───── the plaque of packed snow ───── */
  const slab = new THREE.Group();
  root.add(slab);
  const topMat = snowMat(0xc8ced6, "top");
  const secMat = snowMat(0xbcc3cb, "section");
  const inCentre = (x, z) => Math.abs(x) < CENTRE.x && Math.abs(z) < CENTRE.z;
  const inBand = (x, z) => Math.abs(x) < BAND.x && z > BAND.z0 && z < BAND.z1;
  const tops = [
    grid(lin(-CENTRE.x, CENTRE.x, 0.1), lin(-CENTRE.z, CENTRE.z, 0.1)),
    grid(lin(-BAND.x, BAND.x, 1), lin(BAND.z0, BAND.z1, 0.12)),
    grid(lin(-SW / 2, SW / 2, 1), lin(-SL / 2, SL / 2, 1), (x, z) => inCentre(x, z) || inBand(x, z)),
  ];
  for (const g of tops) {
    const m = new THREE.Mesh(g, topMat);
    m.receiveShadow = true;
    m.frustumCulled = false;
    slab.add(m);
  }
  // the section (cutaway): a face standing at the cut, its top following the snow
  const zsS = [...lin(-SL / 2, -30, 1).slice(0, -1), ...lin(-30, 80, 0.1), ...lin(80, SL / 2, 1).slice(1)];
  const section = new THREE.Mesh(wall(zsS.map((z) => [0, z]), SLAB.h, [-1, 0, 0]), secMat);
  section.frustumCulled = false;
  section.receiveShadow = true;
  // the plaque's body lies under the bench's floor: its section is drawn over the floor, after the floor's glows
  secMat.transparent = true;
  secMat.userData.transparent = true;
  secMat.depthFunc = THREE.AlwaysDepth;
  section.renderOrder = 6;
  // the principle's cut: flush with the pair's near faces, the snow in front taken away — the bumps' profile is its lip
  const notchMat = snowMat(0xbcc3cb, "notch");
  notchMat.transparent = true;
  notchMat.userData.transparent = true;
  notchMat.depthFunc = THREE.AlwaysDepth;
  const notch = new THREE.Mesh(wall(lin(NOTCH.z0, NOTCH.z1, 0.1).map((z) => [0, z]), SLAB.h, [-1, 0, 0]), notchMat);
  notch.frustumCulled = false;
  notch.receiveShadow = true;
  notch.renderOrder = 6;
  notch.visible = false;
  slab.add(notch);
  section.visible = false;
  slab.add(section);
  // the clods driven out round the patch (press): buried at 0, pushed up at 1; near (−x) and far halves
  const clodGeo = new THREE.IcosahedronGeometry(1, 0);
  const clodMat = solid(0xe8ecf0, { rough: 0.9, metal: 0 });
  clodMat.userData.finish = false;
  const clods = [new THREE.InstancedMesh(clodGeo, clodMat, 40), new THREE.InstancedMesh(clodGeo, clodMat, 40)];
  const fill = [0, 0];
  const m4 = new THREE.Matrix4();
  const q4 = new THREE.Quaternion();
  const e4 = new THREE.Euler();
  const v4 = new THREE.Vector3();
  const s4 = new THREE.Vector3();
  for (let n = 0; n < 80; n++) {
    // a point on the patch's border, pushed out 1–2.6 cm
    const side = Math.floor(R() * 4);
    const u = R() * 2 - 1;
    const out = 1 + R() * 1.6;
    const x = side < 2 ? (side ? 1 : -1) * (PATCH.w / 2 + out) : u * (PATCH.w / 2 + 0.5);
    const z = side < 2 ? u * (PATCH.l / 2 + 0.5) : (side === 2 ? 1 : -1) * (PATCH.l / 2 + out);
    const k = x < 0 ? 0 : 1;
    if (fill[k] >= 40) continue;
    const r = 0.1 + R() * R() * 0.32;
    m4.compose(v4.set(x, 0.12 + r * 0.3, z), q4.setFromEuler(e4.set(R() * 6, R() * 6, R() * 6)), s4.set(r, r * (0.6 + R() * 0.4), r * (0.8 + R() * 0.4)));
    clods[k].setMatrixAt(fill[k]++, m4);
  }
  const clodGroup = new THREE.Group();
  clods.forEach((c, k) => {
    c.count = fill[k];
    c.castShadow = true;
    c.receiveShadow = true;
    clodGroup.add(c);
  });
  slab.add(clodGroup);
  A.slab = anchor(slab, 0, 0, 0);

  /* ───── the flat strip of tread ───── */
  const { geo: blockGeo, centres, xs: zigXs, zig } = blockGeometry();
  const strip = new THREE.Group();
  strip.position.y = STRIP_Y;
  root.add(strip);
  const others = makePart("strip");
  const heroPart = makePart("hero");
  strip.add(others, heroPart);
  const rubber = solid(0x2a2e33, { rough: 0.55, metal: 0, env: 0.8 });
  rubber.userData.finish = false;
  // the band's base under the blocks: the grooves' floor, a tone lighter
  const rowsW = TREAD.rows * B.w + (TREAD.rows - 1) * TREAD.grooveC;
  const pitch = B.l + TREAD.grooveT;
  const stripL = STRIP.pitches * pitch;
  const baseMat = solid(0x202428, { rough: 0.62, metal: 0, env: 0.8 });
  baseMat.userData.finish = false;
  const baseGeo = box(1, BASE_H, 1, 0.02, 1);
  const basePart = makePart("stripBase");
  strip.add(basePart);
  const base = addMesh(basePart, baseGeo, baseMat, { pos: [0, BASE_H / 2, 0], edgeOpacity: 0.2 });
  const blocks = [];
  const halfR = (TREAD.rows - 1) / 2;
  const halfP = (STRIP.pitches - 1) / 2;
  let hero = null;
  const heroMat = solid(0x2f3439, { rough: 0.52, metal: 0, env: 0.85 });
  heroMat.userData.finish = false;
  const uHole = { value: 0 };
  heroMat.onBeforeCompile = (sh) => {
    sh.uniforms.uHole = uHole;
    sh.vertexShader = sh.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vHP;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvHP = position;");
    sh.fragmentShader = sh.fragmentShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vHP;\nuniform float uHole;")
      .replace(
        "#include <clipping_planes_fragment>",
        `#include <clipping_planes_fragment>
        if (uHole > 0.0 && abs(vHP.x) < uHole && abs(vHP.z) < uHole && vHP.y > ${f(B.h)} - 2.0 * uHole) discard;`,
      );
  };
  heroMat.customProgramCacheKey = () => "066-contact-hero";
  for (let i = 0; i < TREAD.rows; i++)
    for (let j = 0; j < STRIP.pitches; j++) {
      const isHero = i === halfR && j === halfP;
      const x = (i - halfR) * (B.w + TREAD.grooveC);
      const z = (j - halfP) * pitch;
      const holder = new THREE.Group();
      holder.userData.at = [x, z];
      holder.position.set(x, BASE_H, z);
      (isHero ? heroPart : others).add(holder);
      const tmp = makePart("tmp"); // addMesh's bookkeeping, then the mesh moves into its holder
      const mesh = addMesh(tmp, blockGeo, isHero ? heroMat : rubber, { edgeOpacity: isHero ? 0.42 : 0.26 });
      holder.add(mesh);
      const part = (isHero ? heroPart : others).userData.part;
      for (const m of tmp.userData.part.mats) part.mats.add(m);
      part.meshes.push(...tmp.userData.part.meshes);
      blocks.push(holder);
      if (isHero) hero = holder;
    }
  // the hero's sipes, lit
  const ribbonMat = glow(BRAND.veille, 0, { double: true });
  const ribbons = new THREE.Mesh(sipeRibbons(centres, zigXs, zig), ribbonMat);
  hero.add(ribbons);
  heroPart.userData.part.mats.add(ribbonMat);
  // the cavity the compound is cut from: its inner walls (seen through the hero's top, opened by uHole)
  const holeHalf = CORE.size / 2 / SOLO.grow;
  const coreMat = solid(0x3c4147, { rough: 0.6, metal: 0, env: 0.8 });
  coreMat.userData.finish = false;
  const cavity = new THREE.Mesh(new THREE.BoxGeometry(2 * holeHalf, 2 * holeHalf, 2 * holeHalf), solid(0x3a4046, { rough: 0.9, metal: 0, double: false }));
  cavity.material.side = THREE.BackSide;
  cavity.material.userData.finish = false;
  cavity.position.set(0, B.h - holeHalf + 0.001, 0);
  cavity.visible = false;
  hero.add(cavity);
  A.blocks = anchor(root, 0, STRIP_Y + BASE_H + B.h, 0);
  A.groove = anchor(root, 0, STRIP_Y + BASE_H + 0.02, pitch / 2);
  A.hero = anchor(hero, 0, B.h, 0);
  A.sipe = anchor(hero, B.w * 0.18, B.h, centres[0]);

  /* ───── the compound: a cube cut from the hero's heart, its silica ───── */
  const corePart = makePart("core");
  root.add(corePart);
  const cubeGeo = box(CORE.size, CORE.size, CORE.size, 0.03, 2);
  const cube = addMesh(corePart, cubeGeo, coreMat, { edges: false });
  const lisMat = lineMat(BRAND.ink, 2.0, { opacity: 0.6 }); // a fine ink edge: green is for the sipes that open
  const lisHue = new THREE.Color(BRAND.ink);
  const s2 = CORE.size / 2 + 0.004;
  const cubeEdges = [];
  for (const [a, b] of [[0, 1], [1, 2], [2, 3], [3, 0]])
    for (const y of [-s2, s2]) {
      const c = [[-s2, -s2], [s2, -s2], [s2, s2], [-s2, s2]];
      cubeEdges.push([[c[a][0], y, c[a][1]], [c[b][0], y, c[b][1]]]);
    }
  for (const [x, z] of [[-s2, -s2], [s2, -s2], [s2, s2], [-s2, s2]]) cubeEdges.push([[x, -s2, z], [x, s2, z]]);
  const lis = segments(cubeEdges, lisMat);
  cube.add(lis);
  corePart.userData.part.mats.add(lisMat);
  // silica grains: small light points half sunk in the faces (seeded; big enough not to shimmer)
  const grainMat = solid(0xb8bdc3, { rough: 0.92, metal: 0, env: 0.3 });
  grainMat.userData.finish = false;
  // lit, not lit up: under the sun an emissive grain blooms into a star
  const grains = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), grainMat, 6 * 46);
  let g = 0;
  for (let face = 0; face < 6; face++) {
    const axis = face >> 1;
    const sign = face & 1 ? 1 : -1;
    for (let n = 0; n < 46; n++) {
      const r = 0.016 + R() * R() * 0.03;
      const u = (R() - 0.5) * (CORE.size - 0.12);
      const v = (R() - 0.5) * (CORE.size - 0.12);
      const p = [0, 0, 0];
      p[axis] = sign * (CORE.size / 2 - r * 0.72);
      p[(axis + 1) % 3] = u;
      p[(axis + 2) % 3] = v;
      m4.compose(v4.set(...p), q4.identity(), s4.set(r, r, r));
      grains.setMatrixAt(g++, m4);
    }
  }
  grains.castShadow = false;
  cube.add(grains);
  corePart.userData.part.mats.add(grainMat);
  A.core = anchor(cube, 0, 0, 0);

  /* ───── the principle: two grown blocks on the grown bumps, the thermometer between them ───── */
  const pairPart = makePart("pair");
  root.add(pairPart);
  const boxG = new THREE.BoxGeometry(PB.w, PB.h, PB.l, 18, 4, 56).translate(0, PB.h / 2, 0);
  const lisSeg = (lift) => {
    const w = PB.w / 2 - 0.04;
    const l = PB.l / 2 - 0.04;
    const y = PB.h + lift;
    const c = [[-w, -l], [w, -l], [w, l], [-w, l]];
    return c.map((p, i) => [[p[0], y, p[1]], [c[(i + 1) % 4][0], y, c[(i + 1) % 4][1]]]);
  };
  const vEdges = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([sx, sz]) => [[(sx * PB.w) / 2, 0, (sz * PB.l) / 2], [(sx * PB.w) / 2, PB.h, (sz * PB.l) / 2]]);
  const mkBlock = (at, color, hue, sipes) => {
    const grp = new THREE.Group();
    grp.position.set(...at);
    pairPart.add(grp);
    const mat = pairMat(color, { sipes });
    const mesh = new THREE.Mesh(boxG, mat);
    mesh.castShadow = sipes; // the summer block casts none: its daylight between the bumps stays light
    mesh.receiveShadow = true;
    grp.add(mesh);
    const lm = lineMat(hue, sipes ? 2.2 : 3.4, { opacity: sipes ? 0.55 : 1 });
    const em = lineMat(BRAND.ink, 2, { opacity: 0.5 });
    grp.add(segments(lisSeg(0.012), lm), segments(vEdges, em));
    const p = pairPart.userData.part;
    p.mats.add(mat).add(lm).add(em);
    if (sipes) p.meshes.push(mesh);
    return { grp, mat, lm, em, hue: new THREE.Color(hue) };
  };
  const W = mkBlock(PAIR.winter, 0x2c3136, BRAND.ink, true); // black rubber with a sheen; its outline ink
  const S = mkBlock(PAIR.summer, 0x2c3136, BRAND.signal, false); // ink until the cold turns it signal
  // cold, the summer block is a rigid box: its flat underside drawn in signal, the daylight under it
  const underMat = lineMat(BRAND.signal, 3.5, { opacity: 0, hdr: 1.3 });
  const under = segments(lisSeg(-PB.h + 0.01), underMat);
  S.grp.add(under);
  // where the winter block's rubber meets the snow: a veille line along its near foot (molded with it)
  const footMat = pairMat(0, { glowing: BRAND.veille });
  const footGeo = new THREE.PlaneGeometry(PB.l, 0.14, 64, 1).rotateY(-Math.PI / 2).translate(-PB.w / 2 - 0.03, 0.07, 0);
  const foot = new THREE.Mesh(footGeo, footMat);
  W.grp.add(foot);
  pairPart.userData.part.mats.add(footMat);
  const restW = { ...restUnder(PAIR.winter[2]) };
  A.winter = anchor(W.grp, 0, PB.h, 0);
  A.summer = anchor(S.grp, 0, PB.h, 0);
  // a bump's top under the summer block (rigid, before it slips), on its near face
  let best = -1;
  let bz = PAIR.summer[2];
  for (let j = 0; j <= 60; j++) {
    const z = PAIR.summer[2] - PB.l / 2 + 0.4 + ((PB.l - 0.8) * j) / 60;
    const h = pairH(-PB.w / 2, z);
    if (h > best) [best, bz] = [h, z];
  }
  A.bump = anchor(root, -PB.w / 2, best, bz);

  // the thermometer: a glass tube on a small foot, a column that drops under one mark (no figure, no graduation)
  const T = PAIR.thermo;
  const TH = PAIR.thermoH;
  const thermo = new THREE.Group();
  thermo.position.set(T[0], pairH(T[0], T[2]), T[2]);
  pairPart.add(thermo);
  const footT = addMesh(pairPart, box(1.9, 0.32, 1.9, 0.08, 2), solid(0x30353b, { rough: 0.7, metal: 0.2 }), { edgeOpacity: 0.5 });
  footT.position.set(T[0], thermo.position.y + 0.12, T[2]);
  const tubeMat = glass(BRAND.ink, { base: 0.02, rim: 0.55, power: 2.6, edge: 0.6, spec: 0.7 });
  const R0 = 0.42;
  const tube = new THREE.Mesh(
    lathe([[0, 0.25], [0.55, 0.32], [0.7, 0.9], [0.55, 1.5], [R0, 1.75], [R0, TH - R0], [R0 * 0.7, TH - 0.12], [0, TH]], 48),
    tubeMat,
  );
  thermo.add(tube);
  asShell(tube, 20);
  const fluidHue = new THREE.Color(BRAND.ink);
  const INK = new THREE.Color(BRAND.ink);
  const SIG = new THREE.Color(BRAND.signal);
  const SIG_HI = SIG.clone().multiplyScalar(1.8);
  const fluidMat = glow(BRAND.ink, 1.2);
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.5, 24, 16), fluidMat);
  bulb.position.y = 0.9;
  const column = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 1, 16).translate(0, 0.5, 0), fluidMat);
  column.position.y = 1.1;
  const COL = { from: 1.1, low: 0.25 * TH, mark: 0.56 * TH, high: 0.82 * TH };
  const markMat = glow(BRAND.ink, 1.5);
  const mark = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, 2.0), markMat);
  mark.position.y = COL.mark;
  thermo.add(bulb, column, mark);
  // a dark board behind the tube (+x): on the bright snowfield, the ink column needs a ground to read on
  const board = addMesh(pairPart, box(0.22, TH - 0.7, 1.7, 0.06, 2), solid(0x2a2f34, { rough: 0.6, metal: 0 }), { edgeOpacity: 0.3 });
  thermo.add(board);
  board.position.set(0.72, 0.55 + (TH - 0.7) / 2, 0);
  pairPart.userData.part.mats.add(fluidMat).add(markMat);
  A.thermo = anchor(thermo, 0, COL.mark, 0);
  // how far the summer block may slip toward −z: up to the winter block, and short of the tube if it stands in its way
  const front = PAIR.summer[2] - PB.l / 2;
  const clear = T[0] - 0.75 > PB.w / 2;
  const slipMax = Math.max(0.5, Math.min(front - (PAIR.winter[2] + PB.l / 2) - 0.4, clear ? Infinity : front - (T[2] + 0.75)));

  return {
    root,
    A,
    update(P, time, px) {
      /* the snow */
      const sl = clamp01(P.slab);
      slab.visible = sl > 0.003;
      SU.uReveal.value = smooth(0, 1, sl);
      const press = clamp01(P.press);
      const cut = clamp01(P.cutaway ?? 0);
      const pa = clamp01(P.pair);
      SU.uRoll.value = 100 * (P.rolled || 0);
      SU.uPress.value = press;
      SU.uPair.value = smooth(0, 1, pa);
      SU.uCutX.value = cut > 0.003 ? -SW / 2 - 1 + (SW / 2 + 1) * cut : -SW;
      section.visible = cut > 0.003;
      const nx = -SW / 2 - 1 + (-PB.w / 2 - 0.05 + SW / 2 + 1) * smooth(0, 1, pa);
      SU.uNotch.value = pa > 0.003 ? nx : -SW;
      notch.visible = pa > 0.003;
      notch.position.x = nx;
      section.position.x = SU.uCutX.value;
      clodGroup.visible = press > 0.01;
      clodGroup.position.y = -0.7 * (1 - smooth(0, 1, press));
      clods[0].visible = cut < 0.003;

      /* the strip */
      const st = clamp01(P.strip);
      const so = smooth(0, 1, clamp01(P.solo));
      strip.visible = st > 0.003;
      setPartOpacity(others, st * (1 - so));
      setPartOpacity(heroPart, st);
      const sp = 1 + (STRIP.spread - 1) * smooth(0, 1, clamp01(P.spread));
      for (const b of blocks) {
        const [x, z] = b.userData.at;
        b.position.x = x * sp;
        b.position.z = z * sp;
      }
      base.scale.set(rowsW * sp + 0.6, 1, stripL * sp + 0.2);
      A.groove.position.z = (pitch / 2) * sp;
      hero.position.y = BASE_H + SOLO.lift * so;
      hero.scale.setScalar(1 + (SOLO.grow - 1) * so);
      const cOut = smooth(0, 1, clamp01(P.core));
      setPartOpacity(basePart, st * (1 - so) * (1 - smooth(0, 1, clamp01(P.spread)))); // parted, the blocks stand on the snow
      setGlow(ribbonMat, 1.6 * clamp01(P.litSipes) * (1 - cOut)); // the cube out, the sipes go back to rubber
      ribbons.visible = P.litSipes * (1 - cOut) > 0.003;

      /* the compound */
      const c = smooth(0, 1, clamp01(P.core));
      corePart.visible = c > 0.003 && st > 0.003;
      uHole.value = c > 0.003 ? holeHalf : 0;
      cavity.visible = c > 0.003;
      const top = STRIP_Y + BASE_H + SOLO.lift * so + B.h * (1 + (SOLO.grow - 1) * so);
      cube.position.set(CORE.out[0] * c, top - CORE.size / 2 + (CORE.out[1] - (top - CORE.size / 2)) * c, CORE.out[2] * c);
      cube.scale.setScalar(1 + (CORE.grow - 1) * c);
      cube.rotation.y = -0.35 * c;
      lisMat.color.copy(lisHue).multiplyScalar(0.5 + 0.5 * c);

      /* the principle */
      pairPart.visible = pa > 0.003;
      setPartOpacity(pairPart, pa);
      tubeMat.uniforms.uAmount.value = pa;
      const sq = smooth(0, 1, clamp01(P.squeeze));
      const cold = smooth(0, 1, clamp01(P.cold));
      // winter: rests on the tops, pressed in it molds into every hollow and sinks to the mean
      const wy = restW.max + (restW.mean - restW.max) * sq;
      W.grp.position.y = wy;
      W.mat.userData.uB.value.set(PAIR.winter[0], wy, PAIR.winter[2], sq);
      footMat.userData.uB.value.set(PAIR.winter[0], wy, PAIR.winter[2], sq);
      const slp = smooth(0, 1, clamp01(P.slip));
      setGlow(footMat, 1.3 * sq * pa * (1 - cold * (1 - slp))); // one light at a time: the summer hardening, then the winter holding
      W.lm.color.copy(W.hue);
      // summer: molds too while warm; cold, it hardens — flat, rigid, back on the tops only; then it slips
      const zs = PAIR.summer[2] - slipMax * smooth(0, 1, clamp01(P.slip));
      const rs = restUnder(zs);
      const mold = sq * (1 - cold);
      const sy = rs.max + (rs.mean - rs.max) * mold;
      S.grp.position.set(PAIR.summer[0], sy, zs);
      S.mat.userData.uB.value.set(PAIR.summer[0], sy, zs, mold);
      S.mat.roughness = 0.5 - 0.22 * cold;
      S.lm.color.copy(INK).multiplyScalar(0.55).lerp(SIG_HI, cold);
      underMat.opacity = pa * cold;
      under.visible = pa * cold > 0.01;
      S.em.color.copy(INK).lerp(SIG, cold).multiplyScalar(1 + 0.5 * cold);
      // the thermometer: the column drops under the mark; past it, it turns signal
      const tp = clamp01(P.temp ?? 1);
      const level = COL.low + (COL.high - COL.low) * tp;
      column.scale.y = Math.max(0.01, level - COL.from);
      const below = smooth(COL.mark + 0.15, COL.mark - 0.25, level);
      fluidHue.copy(INK).lerp(SIG, below);
      setGlow(fluidMat, 0.95 + 0.3 * below, fluidHue);
      setGlow(markMat, 1.1);
      void time;
      void px;
    },
  };
}
