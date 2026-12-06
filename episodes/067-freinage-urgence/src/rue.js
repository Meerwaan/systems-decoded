// DOSSIER 067 — Freinage d'urgence : THE STREET. A city street just after a shower, late afternoon: wet asphalt that
// mirrors a low sun standing at the +z end, façades with depth, a square opening on the left toward the sun, light
// rain lit against the light; the pedestrian (a child's silhouette in a signal raincoat), the ball, the shopping bag.
// Brief: docs/067-decors.md › rue.js. Journal: docs/journal/067-rue.md.
//
//   buildRue() → { group, sun, A, update(S, time, px) }
//     group   added to the scene by world.js at the origin: the STREET's frame (plan.js)
//     sun     the low sun: a DirectionalLight from SUN.dir (it casts the long shadows; its shadow box follows fx fz fs)
//     A       anchors (Object3D, they follow what they mark): kid (the child's chest), kidHead, ball, bag, gap (the
//             gap's mouth at the lane's edge), sun (a point far along SUN.dir: the halo, `air`'s source)
//     update  sixteen times a frame, nothing allocated. This file reads ONLY:
//             rain kid kidX kidZ kidYaw kidStep ball ballX bag seen fx fz fs
//   LIGHT   the stage's lights as the street wants them (world.js applies them): key, hemi, sky, ground, fill, fog
//
// WHY A SQUARE ON THE LEFT. The sun stands 6° up, 22° toward −x (SUN). A row of 20 m façades 10 m from the lane hides
// it from every point of the street (it would take ≈ 190 m of open ground). So from z = PLACE.from on, the left side
// opens onto a square, closed far away (PLACE.far) by a lower row of houses and a bell tower: the sun sets just above
// their roofs, seen from anywhere in the scene. The façades cast no shadow (they would put the whole street in shade);
// the cars, the child, the ball and the bag do. The sun, on the −x side, takes the RIGHT row (+x) face-on; the left
// row stands against the light.
//
// THE AIR. Ground, façades and sky melt into one function, `hazeAt` (warmer toward the sun), not into the scene's fog
// (which pulls toward black): far things turn to the colour of the air in their direction, like the 066's field.
// Only ink: the sun's warmth is ink × ink (the cream squared), the grade does the rest.
//
// THE CAMERA'S EYE (`seen`): every surface of this file drops to a flat low grey, the reflections and the rain go; the
// child, the ball and the bag lose colour and relief (their colour → black, an even ink-grey emission).
import * as THREE from "three";
import { BRAND } from "@kit/brand.js";
import { rng } from "@kit/rng.js";
import { solid, anchor } from "@kit/build3d.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { STREET, KID, BALL, BAG, SUN, GAP } from "./plan.js";
import { makeChild } from "./personnages.js"; // the child, sculpted
import { dressRue } from "./habillage.js"; // the street's life: lamps, trees, awnings (decorator)

/** The lights (world.js applies key, hemi, fill, fog; this file the sun). The sun does the modelling, the stage's key
 *  is a soft light from above, the hemisphere the wet sky above and the dark street's bounce below. */
export const LIGHT = { sun: 3.4, key: 0.35, hemi: 0.8, sky: 0x93a0ae, ground: 0x5d5952, fill: 0.15, fog: 0.00001 };
/** The square on the left (from z = from to the street's end), its far row of lower houses (x = far, ≤ farH high),
 *  the distance over which things melt into the air (cm). */
export const PLACE = { from: 700, far: -8000, farH: 1400, haze: 15000 };

const DEG = Math.PI / 180;
const g = (x) => (+x).toFixed(4);
const clamp01 = (x) => Math.min(1, Math.max(0, x));
const INK = new THREE.Color(BRAND.ink);
const SIGNAL = new THREE.Color(BRAND.signal);
const RF = STREET.right.face; //  700: the right row's façade line (lit by the sun)
const LF = STREET.left.face; //  −1020: the left row's (against the light)
const RK = STREET.right.walk[0]; // 380: the right kerb
const LK = STREET.left.walk[1]; // −700: the left kerb
const [Z0, Z1] = STREET.len;
const SUN_DIR = new THREE.Vector3(...SUN.dir).normalize();

/* ───────────────────────────────────────────────────────────── shared GLSL */

const GL_NOISE = /* glsl */ `
  float h21(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
  float vn(vec2 p) {
    vec2 i = floor(p); vec2 f = fract(p); f = f * f * (3.0 - 2.0 * f);
    return mix(mix(h21(i), h21(i + vec2(1.0, 0.0)), f.x), mix(h21(i + vec2(0.0, 1.0)), h21(i + vec2(1.0, 1.0)), f.x), f.y);
  }
  // value noise and its gradient (per unit of p): normals without extra samples
  vec3 vng(vec2 p) {
    vec2 i = floor(p); vec2 f = fract(p); vec2 u = f * f * (3.0 - 2.0 * f); vec2 du = 6.0 * f * (1.0 - f);
    float a = h21(i), b = h21(i + vec2(1.0, 0.0)), c = h21(i + vec2(0.0, 1.0)), d = h21(i + vec2(1.0, 1.0));
    return vec3(a + (b - a) * u.x + (c - a) * u.y + (a - b - c + d) * u.x * u.y, du * (vec2(b - a, c - a) + (a - b - c + d) * u.yx));
  }`;

const GL_SKY = /* glsl */ `
  // the far air in a direction (×ink): the dome's horizon band, and what every far surface melts into
  float hazeAt(vec3 d) {
    float e = asin(clamp(d.y, -1.0, 1.0)) * 57.29578;
    float s = acos(clamp(dot(d, uSun), -1.0, 1.0)) * 57.29578;
    // 07/12 rallume: the air toward the low sun glows (x2 overall, its wide warm lobe x2.5): the hook's halo
    float warm = 1.0 + 17.5 * exp(-s / 22.0) + 7.0 * exp(-s / 6.0);
    return (0.028 + 0.08 * exp(-abs(e) / 4.0)) * warm;
  }
  // the sky in a direction: dark up high, the band of air, the sun's halo (a core and a wide soft corona). blur widens
  // the halo (a rough mirror), core weighs the sun's own disc (0 in a mirror: the lit specular draws it, shadowed)
  vec3 skyAt(vec3 d, float blur, float core) {
    float e = asin(clamp(d.y, -1.0, 1.0)) * 57.29578;
    float s = acos(clamp(dot(d, uSun), -1.0, 1.0)) * 57.29578;
    float hz = hazeAt(d);
    float sky = hz * exp(-max(e, 0.0) / 6.0) + 0.003 + 0.012 * exp(-max(e, 0.0) / 22.0);
    float w = 1.0 + blur;
    float a = s / (1.0 * w);
    float halo = core * 1.1 * exp(-a * a) + (0.6 * exp(-s / (1.6 * w)) + 0.5 * exp(-s / (4.5 * w)) + 0.07 * exp(-s / (12.0 * w))) / w + 0.008 * exp(-s / 30.0);
    vec3 gold = uInk * uInk * uInk;
    return mix(uInk, gold, exp(-s / 18.0)) * sky + mix(gold, uInk, exp(-s / 0.8)) * halo;
  }`;

const GL_UNI = /* glsl */ `uniform vec3 uInk, uSun; uniform float uSeen, uTime, uRain;`;

/** THE CAMERA'S EYE (`seen`): what the car's camera records of the same lit street — one channel (no colour), its own
 *  exposure (it lifts what the eye leaves in the shade and rolls off the glare: the sun, the shadows, the wet road's
 *  sheen all stay), and the still rows of its sensor (fixed on the screen, never moving from one frame to the next). */
const GL_EYE = /* glsl */ `
  vec3 eyeCam(vec3 c) {
    float Y = dot(c, vec3(0.2126, 0.7152, 0.0722));
    float m = 0.006 + 1.75 * pow(Y, 1.1) / (1.0 + 0.45 * Y);
    m *= 1.0 + 0.045 * (step(0.5, fract(gl_FragCoord.y * 0.25)) - 0.5);
    return vec3(m) * vec3(0.97, 1.0, 1.0);
  }`;

/**
 * Patch a lit material: world position and normal as varyings, optional code after the colour, roughness and normal
 * chunks, and at the end what every surface of the street shares — the air (far things take the colour of the air in
 * their direction), the camera's eye (`seen`: a flat low grey), a ceiling (no pixel above 4: nothing for the bloom to
 * smear). `key` names the program (three caches programs by onBeforeCompile's text: each variant needs its own).
 */
function shade(mat, U, key, o = {}) {
  mat.fog = false;
  mat.userData.finish = false;
  mat.customProgramCacheKey = () => `rue-${key}`;
  mat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, U);
    sh.vertexShader = sh.vertexShader
      .replace("#include <common>", `#include <common>\nvarying vec3 vWp; varying vec3 vNw;\n${o.vhead || ""}`)
      .replace("#include <fog_vertex>", `#include <fog_vertex>\nvWp = (modelMatrix * vec4(transformed, 1.0)).xyz;\nvNw = normalize(mat3(modelMatrix) * objectNormal);\n${o.vert || ""}`);
    let f = sh.fragmentShader.replace("#include <common>", `#include <common>\nvarying vec3 vWp; varying vec3 vNw;\n${GL_UNI}\n${GL_NOISE}\n${GL_SKY}\n${GL_EYE}\n${o.head || ""}`);
    if (o.color) f = f.replace("#include <color_fragment>", `#include <color_fragment>\n${o.color}`);
    if (o.rough) f = f.replace("#include <roughnessmap_fragment>", `#include <roughnessmap_fragment>\n${o.rough}`);
    if (o.normal) f = f.replace("#include <normal_fragment_maps>", `#include <normal_fragment_maps>\n${o.normal}`);
    if (o.spec) f = f.replace("#include <lights_physical_fragment>", `#include <lights_physical_fragment>\n${o.spec}`);
    f = f.replace(
      "#include <dithering_fragment>",
      /* glsl */ `{
        vec3 toP = vWp - cameraPosition;
        float dist = max(length(toP), 1e-3);
        vec3 eyeDir = toP / dist;
        ${o.post || ""}
        float airK = 1.0 - exp(-dist / ${g(PLACE.haze)});
        gl_FragColor.rgb = mix(gl_FragColor.rgb, uInk * hazeAt(eyeDir), airK);
        gl_FragColor.rgb = clamp(gl_FragColor.rgb, 0.0, ${g(o.ceil ?? 4)});
        gl_FragColor.rgb = mix(gl_FragColor.rgb, eyeCam(gl_FragColor.rgb), uSeen);
      }
      #include <dithering_fragment>`,
    );
    sh.fragmentShader = f;
  };
  return mat;
}

/* ───────────────────────────────────────────────────────────── the ground */

/**
 * The wet ground, read by what it mirrors. kind 0 the roadway (kerb to kerb: your lane, the oncoming one, both
 * parking strips), 1 the pavements, 2 the square's stabilised sand. Puddles gather in the wheel ruts, in the gutters
 * and in the low spots; they are darker, smoother (the sun's specular draws a sharp, shadowed glare in them) and mirror
 * the sky — the façades' tops cut it off, only the slot of sky down the street and over the square shows. Rings open
 * on them while it rains. Every fine thing (the aggregate, the setts' joints, the rings) is gone before four pixels.
 */
function groundMat(U, kind) {
  const mat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1, metalness: 0, envMapIntensity: 0 });
  return shade(mat, U, `ground${kind}`, {
    head: /* glsl */ `
      #define KIND ${kind}
      vec3 gN; float gR; float gP; float gF; float gK;
      float band(float d, float hw) { float w = max(fwidth(d), 1e-4); float h = max(hw, 0.9 * w); return (hw / h) * (1.0 - smoothstep(h - 0.6 * w, h + 0.6 * w, abs(d))); }
      float dashes(float s, float period, float len) { float d = abs(mod(s, period) - 0.5 * period); float e = max(fwidth(s), 1e-3); return 1.0 - smoothstep(0.5 * len - e, 0.5 * len + e, d); }
      // rain rings on a puddle: one per cell, opening and dying; returns the water's slope (for the normal)
      vec2 ripples(vec2 P, float lod) {
        vec2 gr = vec2(0.0);
        if (uRain < 0.01 || lod > 2.4) return gr;
        vec2 i0 = floor(P / 38.0);
        for (int a = -1; a <= 1; a++) for (int b = -1; b <= 1; b++) {
          vec2 id = i0 + vec2(float(a), float(b));
          float h = h21(id);
          vec2 ctr = (id + 0.2 + 0.6 * vec2(h21(id + 3.7), h21(id + 9.1))) * 38.0;
          float ph = fract(uTime * 0.85 + h);
          vec2 dv = P - ctr; float r = length(dv);
          float d = r - ph * 24.0;
          float e = exp(-d * d / 6.0);
          float dh = 0.09 * (1.0 - ph) * (1.0 - ph) * e * (-d / 3.0 * cos(d * 1.3) - 1.3 * sin(d * 1.3));
          gr += dh * dv / max(r, 1e-3);
        }
        return gr * uRain * (1.0 - smoothstep(1.2, 2.4, lod));
      }
      // the sky a ground point mirrors, the façades' tops cutting it (right row lit, left row against the light,
      // beyond the corner the square and its far low row)
      vec3 canyon(vec3 P, vec3 R, float blur) {
        // (+ the overcast a mirror shows overhead: bright, broken into soft clouds — a puddle seen from a window)
        float up = smoothstep(0.12, 0.85, R.y);
        vec3 c = skyAt(R, blur, 0.0) + uInk * (0.03 + up * (0.55 + 0.25 * vn(R.xz / max(R.y, 0.2) * 1.7 + 4.0)));
        if (R.y <= 1e-4) return c;
        float t = 1e9; float top = 0.0; vec3 wall = vec3(0.0);
        if (R.x > 1e-4) { t = (${g(RF)} - P.x) / R.x; top = 2150.0; wall = uInk * 0.12; }
        else if (R.x < -1e-4) {
          t = (${g(LF)} - P.x) / R.x; top = 2150.0; wall = uInk * 0.02;
          if (P.z + R.z * t > ${g(PLACE.from)}) { t = (${g(PLACE.far)} - P.x) / R.x; top = ${g(PLACE.farH)}; wall = uInk * hazeAt(R) * 0.5; }
        }
        float y = P.y + R.y * t;
        float soft = 60.0 + 0.015 * t * blur;
        return mix(c, wall, 1.0 - smoothstep(top - soft, top + soft, y));
      }`,
    color: /* glsl */ `{
      float lod = max(length(fwidth(vWp.xz)), 1e-3);
      vec2 P = vWp.xz;
      float fine = 1.0 - smoothstep(0.35, 0.9, lod);
      float n = 0.55 * vn(P / 260.0) + 0.3 * vn(P / 80.0 + 3.1) + 0.15 * vn(P / 24.0 + 7.7);
      #if KIND == 0
        vec2 rr = (vec2(abs(P.x), abs(P.x + 320.0)) - 85.0) / 36.0;
        float ruts = exp(-rr.x * rr.x) + exp(-rr.y * rr.y);
        float gx = min(${g(RK)} - P.x, P.x - ${g(LK)});
        // puddles where water lies: long and thin in the wheel ruts, a run along each gutter, a few low spots
        float wr = ruts * (0.55 * vn(vec2(P.x / 50.0, P.y / 380.0) + 2.3) + 0.45 * vn(P / 140.0 + 8.0));
        float wg = (1.0 - smoothstep(14.0, 62.0, gx)) * (0.6 * vn(vec2(gx / 30.0, P.y / 560.0) + 7.1) + 0.4 * n);
        float wet = max(max(wr, wg), n - 0.15);
        float pud = smoothstep(0.585, 0.6, wet);
        float damp = smoothstep(0.55, 0.585, wet) * (1.0 - pud);
        float alb = 0.1 * (0.88 + 0.24 * vn(P / 55.0));
        // repairs: patches of fresher, darker asphalt
        vec2 fp = fract(P / vec2(300.0, 900.0));
        float inPatch = step(0.8, h21(floor(P / vec2(300.0, 900.0)) + 17.0)) * step(0.12, fp.x) * step(fp.x, 0.86) * step(0.1, fp.y) * step(fp.y, 0.62);
        alb *= 1.0 - 0.3 * inPatch;
        alb *= 1.0 + 0.5 * (vn(P / 1.3) - 0.5) * fine; // the aggregate
        // the gutter: a strip of setts along each kerb
        float sett = 1.0 - step(34.0, gx);
        vec2 sq = vec2(gx, P.y) / vec2(17.0, 14.0); vec2 sf = abs(fract(sq) - 0.5);
        float stone = 1.0 - smoothstep(0.4, 0.48, max(sf.x, sf.y));
        alb = mix(alb, 0.1 * mix(1.0, mix(0.5, 1.0, stone), fine) * (0.85 + 0.3 * h21(floor(sq))), sett);
        // the paint, worn: the axis in dashes, the lines along both parking strips
        float wear = smoothstep(0.25, 0.6, 0.6 * vn(P / 9.0) + 0.4 * vn(P / 70.0 + 1.3) + 0.12);
        float paint = band(P.x + 160.0, 6.0) * dashes(P.y, 1000.0, 300.0) + band(P.x - 160.0, 6.0) * dashes(P.y + 150.0, 600.0, 300.0) + band(P.x + 480.0, 6.0) * dashes(P.y, 600.0, 300.0);
        paint *= mix(1.0, wear, 0.8) * (1.0 - sett);
        alb = mix(alb, 0.5, paint);
        float rough = mix(0.36 + 0.14 * vn(P / 140.0 + 5.0), 0.05, pud);
        rough = mix(rough, 0.5, paint * (1.0 - pud));
        float mirror = mix(0.45, 1.0, pud);
        alb *= 1.0 - 0.2 * damp; // the damp rim round each puddle, darker
      #elif KIND == 1
        float pud = smoothstep(0.73, 0.75, n);
        float alb = 0.1 * (0.85 + 0.3 * vn(P / 40.0)) * (1.0 + 0.4 * (vn(P / 1.0) - 0.5) * fine);
        float rough = mix(0.5, 0.07, pud);
        float mirror = mix(0.3, 1.0, pud);
      #else
        float pud = smoothstep(0.78, 0.8, n);
        float alb = 0.19 * (0.9 + 0.2 * vn(P / 90.0)) * (1.0 + 0.5 * (vn(P / 1.5) - 0.5) * fine);
        float rough = mix(0.75, 0.08, pud);
        float mirror = mix(0.12, 1.0, pud);
      #endif
      alb *= mix(1.0, 0.75, pud);
      gP = pud; gR = rough; gF = mirror; gK = mix(0.16, 0.45, pud);
      diffuseColor.rgb = vec3(alb) * vec3(1.0, 0.985, 0.96);
    }`,
    rough: "roughnessFactor = gR;",
    // the sun's own glare (the lit specular, shadowed by the cars): dosed, or it whitens the frame
    spec: "material.specularColor *= gK; material.specularF90 *= gK;",
    ceil: 2.2,
    normal: /* glsl */ `{
      vec2 Pn = vWp.xz;
      float lodN = max(length(fwidth(vWp.xz)), 1e-3);
      vec3 g1 = vng(Pn / 1.3); vec3 g2 = vng(Pn / 7.0);
      vec2 grad = (0.05 * g1.yz / 1.3 * (1.0 - smoothstep(0.35, 0.9, lodN)) + 0.1 * g2.yz / 7.0 * (1.0 - smoothstep(1.5, 4.0, lodN))) * (1.0 - 0.9 * gP);
      grad += ripples(Pn, lodN) * gP;
      gN = normalize(vec3(-grad.x, 1.0, -grad.y));
      normal = normalize((viewMatrix * vec4(gN, 0.0)).xyz);
    }`,
    post: /* glsl */ `{
      float F = 0.02 + 0.98 * pow(clamp(1.0 - dot(-eyeDir, gN), 0.0, 1.0), 5.0);
      gl_FragColor.rgb += canyon(vWp, reflect(eyeDir, gN), mix(6.0, 0.5, gP)) * mix(F, max(F, 0.3), gP) * gF;
    }`,
  });
}

/* ───────────────────────────────────────────────────────────── the façades */

/**
 * The walls of the buildings, one material for every box: stone in courses (rusticated on the ground floor, a little
 * weathering, each building its own shade), the windows cut IN the stone — the eye's ray goes into the opening and
 * meets the jamb, the sill, the head or the glass 24 cm back; the sun's ray goes out of it the same way, so the low sun
 * lays a deep shadow into each recess. The glass has a light-painted frame, a mullion and glazing bars, now and then a
 * pale curtain, and mirrors the sky (the warm halo, on the right row). The ground floor: shopfronts (dark glass, a dark
 * fascia, no sign, no text) and a door here and there. Per building (attributes): aB (seed, floors, z start, width),
 * aC (façade line, side: +1 the building extends toward +x, ground-floor height).
 */
function wallMat(U) {
  const mat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.85, metalness: 0, envMapIntensity: 0.2 });
  return shade(mat, U, "wall", {
    vhead: "attribute vec4 aB; attribute vec4 aC; varying vec4 vB; varying vec4 vC;",
    vert: "vB = aB; vC = aC;",
    head: /* glsl */ `
      varying vec4 vB; varying vec4 vC;
      vec3 gN; vec3 gNf; float gR; float gG; float gS;
      float rectIn(vec2 p, vec4 r, float e) { vec2 a = smoothstep(r.xz - e, r.xz + e, p) * (1.0 - smoothstep(r.yw - e, r.yw + e, p)); return a.x * a.y; }`,
    color: /* glsl */ `{
      vec3 n = normalize(vNw);
      gN = n; gNf = n; gR = 0.85; gG = 0.0; gS = 1.0;
      float seed = vB.x, floors = vB.y, zA = vB.z, wid = vB.w;
      float face = vC.x, side = vC.y, G = vC.z;
      float lod = max(length(fwidth(vWp)), 1e-3);
      float alb = 0.44 + 0.2 * h21(vec2(seed, 3.1));
      vec3 tint = mix(vec3(1.0), vec3(1.0, 0.965, 0.92), h21(vec2(seed, 7.7)));
      if (abs(n.y) < 0.5) {
        vec3 t; float u; float W;
        if (abs(n.x) > 0.5) { t = vec3(0.0, 0.0, 1.0); u = vWp.z - zA; W = wid; }
        else { t = vec3(side, 0.0, 0.0); u = (vWp.x - face) * side; W = 600.0; }
        float v = vWp.y;
        // the ashlar: courses, deep grooves on the ground floor
        float course = v < G ? 45.0 : 38.0;
        float dj = abs(fract(v / course + 0.5) - 0.5) * course;
        float jw = max(lod, 1.0);
        alb *= 1.0 - (v < G ? 0.45 : 0.14) * (1.0 - smoothstep(jw, 2.0 * jw, dj)) * (1.0 - smoothstep(1.0, 3.0, lod));
        alb *= 0.9 + 0.18 * vn(vec2(u, v) / 70.0 + seed);
        // the openings
        float k = max(1.0, floor(W / 190.0 + 0.5));
        float pitch = W / k;
        float col = floor(u / pitch);
        float cu = (col + 0.5) * pitch;
        float fl = floor((v - G) / 300.0);
        vec4 rect = vec4(0.0); float depth = 0.0; float kind = 0.0;
        float fascia = (v > G - 105.0 && v < G - 45.0 && u > 10.0 && u < W - 10.0) ? 1.0 : 0.0;
        if (v < G - 105.0 && u > 10.0 && u < W - 10.0) {
          rect = vec4(cu - 0.5 * pitch + 24.0, cu + 0.5 * pitch - 24.0, 22.0, G - 112.0); depth = 16.0; kind = 1.0;
          if (h21(vec2(seed, col)) > 0.78) { rect = vec4(cu - 62.0, cu + 62.0, 0.0, G - 125.0); kind = 2.0; }
        } else if (v >= G && fl < floors && u > 30.0 && u < W - 30.0) {
          float base = G + fl * 300.0;
          bool tall = (fl > 0.5 && fl < 1.5) || fl > floors - 1.5;
          rect = vec4(cu - 52.0, cu + 52.0, base + (tall ? 10.0 : 90.0), base + 262.0); depth = 24.0; kind = 3.0;
        }
        vec2 pu = vec2(u, v);
        if (kind > 0.0 && pu.x > rect.x && pu.x < rect.y && pu.y > rect.z && pu.y < rect.w) {
          vec3 V = normalize(vWp - cameraPosition);
          float dn = max(-dot(V, n), 0.06), dt = dot(V, t), db = V.y;
          float s = depth; vec3 hn = n;
          float su = dt > 1e-4 ? (rect.y - pu.x) * dn / dt : (dt < -1e-4 ? (rect.x - pu.x) * dn / dt : 1e9);
          float sv = db > 1e-4 ? (rect.w - pu.y) * dn / db : (db < -1e-4 ? (rect.z - pu.y) * dn / db : 1e9);
          if (su < s) { s = su; hn = -sign(dt) * t; }
          if (sv < s) { s = sv; hn = vec3(0.0, -sign(db), 0.0); }
          vec2 hp = pu + s * vec2(dt, db) / dn;
          // the sun's way out of the opening: what it reaches is lit, the rest lies in the recess's shadow
          float ln = dot(uSun, n);
          float lit = ln > 0.03 ? rectIn(hp + s * vec2(dot(uSun, t), uSun.y) / ln, rect, 1.5) : 0.0;
          gS = mix(0.32, 1.0, lit);
          gN = hn;
          if (s >= depth - 0.01) {
            float fw = max(lod, 0.7);
            float edge = min(min(hp.x - rect.x, rect.y - hp.x), min(hp.y - rect.z, rect.w - hp.y));
            float frame;
            if (kind > 2.5) {
              float rows = (rect.w - rect.z) / 3.0;
              float dr = abs(fract((hp.y - rect.z) / rows + 0.5) - 0.5) * rows;
              float bars = max(1.0 - smoothstep(2.5, 2.5 + fw, abs(hp.x - cu)), 1.0 - smoothstep(1.6, 1.6 + fw, dr));
              frame = max(bars * (1.0 - smoothstep(1.5, 3.0, lod)), 1.0 - smoothstep(5.0, 5.0 + fw, edge));
            } else frame = 1.0 - smoothstep(6.0, 6.0 + fw, edge);
            float curtain = step(0.6, h21(vec2(seed * 3.0, col + fl * 17.0))) * smoothstep(rect.w - 140.0, rect.w - 30.0, hp.y) * 0.1;
            if (kind > 1.5 && kind < 2.5) { alb = 0.05 + 0.02 * frame; gR = 0.6; }
            else { alb = mix(0.02 + curtain, kind > 2.5 ? 0.62 : 0.07, frame); gR = mix(0.07, 0.5, frame); gG = 1.0 - frame; }
            tint = vec3(1.0);
          } else alb *= 0.92;
        }
        alb = mix(alb, 0.07, fascia);
      } else alb *= 0.5;
      diffuseColor.rgb = uInk * tint * alb * gS;
    }`,
    rough: "roughnessFactor = gR;",
    normal: "normal = normalize((viewMatrix * vec4(gN, 0.0)).xyz);",
    post: /* glsl */ `if (gG > 0.01) {
      float F = 0.04 + 0.96 * pow(clamp(1.0 - dot(-eyeDir, gNf), 0.0, 1.0), 5.0);
      gl_FragColor.rgb += skyAt(reflect(eyeDir, gNf), 0.4, 0.0) * F * gG * 1.3 * gS;
    }`,
  });
}

/** Plain lit stone (cornices, string courses, balconies, chimneys, dormers, the far tower), wet zinc roofs with their
 *  standing seams, the dormers' panes, the wrought-iron railings, the granite kerbs. */
function trimMats(U) {
  const stone = shade(new THREE.MeshStandardMaterial({ color: INK.clone().multiplyScalar(0.55), roughness: 0.8, envMapIntensity: 0.2 }), U, "stone");
  const zinc = shade(new THREE.MeshStandardMaterial({ color: 0x4a4f55, roughness: 0.34, metalness: 0.3, envMapIntensity: 0.15 }), U, "zinc", {
    color: /* glsl */ `{
      float lodZ = max(length(fwidth(vWp)), 1e-3);
      float dz = abs(fract(vWp.z / 45.0 + 0.5) - 0.5) * 45.0;
      diffuseColor.rgb *= 1.0 - 0.4 * (1.0 - smoothstep(1.0, 2.5, dz)) * (1.0 - smoothstep(1.0, 3.0, lodZ));
    }`,
  });
  const pane = shade(new THREE.MeshStandardMaterial({ color: 0x0b0c0d, roughness: 0.08, envMapIntensity: 0 }), U, "pane", {
    post: /* glsl */ `{
      vec3 nP = normalize(vNw);
      float F = 0.04 + 0.96 * pow(clamp(1.0 - dot(-eyeDir, nP), 0.0, 1.0), 5.0);
      gl_FragColor.rgb += skyAt(reflect(eyeDir, nP), 0.4, 0.0) * F * 1.3;
    }`,
  });
  const rail = shade(new THREE.MeshStandardMaterial({ color: 0x1a1b1d, roughness: 0.45, metalness: 0.4, envMapIntensity: 0.3, side: THREE.DoubleSide, alphaHash: true }), U, "rail", {
    vhead: "attribute float aY; varying float vY;",
    vert: "vY = aY;",
    head: "varying float vY;",
    color: /* glsl */ `{
      float lodR = max(length(fwidth(vWp)), 1e-3);
      float b = abs(fract(vWp.z / 11.0 + 0.5) - 0.5) * 11.0;
      float bars = mix(1.0 - smoothstep(0.9, 0.9 + lodR, b), 0.24, smoothstep(1.0, 3.5, lodR));
      float h = vY * 100.0;
      float rails = max(max(1.0 - smoothstep(4.0, 4.0 + lodR, 100.0 - h), 1.0 - smoothstep(3.0, 3.0 + lodR, h)), 1.0 - smoothstep(2.0, 2.0 + lodR, abs(h - 16.0)));
      diffuseColor.a = max(bars, rails);
    }`,
  });
  const kerb = shade(new THREE.MeshStandardMaterial({ color: INK.clone().multiplyScalar(0.42), roughness: 0.4, envMapIntensity: 0.2 }), U, "kerb", {
    color: /* glsl */ `{
      float lodK = max(length(fwidth(vWp)), 1e-3);
      float dk = abs(fract(vWp.z / 100.0 + 0.5) - 0.5) * 100.0;
      diffuseColor.rgb *= (1.0 - 0.55 * (1.0 - smoothstep(0.8, 2.0, dk)) * (1.0 - smoothstep(1.0, 3.0, lodK))) * (0.85 + 0.3 * vn(vWp.xz / vec2(30.0, 90.0)));
    }`,
  });
  return { stone, zinc, pane, rail, kerb };
}

const fill4 = (n, a, b, c, d) => {
  const arr = new Float32Array(n * 4);
  for (let i = 0; i < n; i++) arr.set([a, b, c, d], i * 4);
  return new THREE.Float32BufferAttribute(arr, 4);
};

/** The rows of buildings: the right one (lit), the left one up to the square's corner, the square's far low row and
 *  its bell tower. Seeded: the same city every time. Returns merged geometries, one per material. */
function city() {
  const rand = rng(67);
  const walls = [], stone = [], roofs = [], panes = [], rails = [];
  const B = (w, h, d, x, y, z, list = stone) => list.push(new THREE.BoxGeometry(w, h, d).translate(x, y, z));
  function railing(x, y, za, zb, side) {
    const geo = new THREE.PlaneGeometry(zb - za, 100).rotateY(-side * Math.PI / 2).translate(x, y + 50, (za + zb) / 2);
    const uv = geo.attributes.uv;
    const ay = new Float32Array(uv.count);
    for (let i = 0; i < uv.count; i++) ay[i] = uv.getY(i);
    geo.setAttribute("aY", new THREE.Float32BufferAttribute(ay, 1));
    rails.push(geo);
  }
  function building(face, side, za, zb, floors, G, mansard, seed, far) {
    const w = zb - za, zc = (za + zb) / 2;
    const H = G + floors * 300 + 50;
    const out = (d) => face - side * d; //  d cm out into the street
    const inn = (d) => face + side * d; //  d cm back into the building
    const wall = new THREE.BoxGeometry(600, H, w).translate(inn(300), H / 2, zc);
    const n = wall.attributes.position.count;
    wall.setAttribute("aB", fill4(n, seed, floors, za, w));
    wall.setAttribute("aC", fill4(n, face, side, G, 0));
    walls.push(wall);
    // the string course over the shops, the cornice
    B(16, 24, w, out(8), G - 2, zc);
    B(52, 26, w + 4, out(26), H - 13, zc);
    B(30, 22, w, out(15), H - 37, zc);
    if (!far) {
      // the balconies: second floor and top floor, a slab and its railing
      for (const f of [1, floors - 1]) {
        const y = G + f * 300;
        B(74, 14, w - 30, out(37), y - 1, zc);
        railing(out(70), y + 6, za + 18, zb - 18, side);
      }
    }
    const k = Math.max(1, Math.round(w / 190));
    const pitch = w / k;
    if (mansard) {
      const sh = new THREE.Shape([new THREE.Vector2(side * 20, 0), new THREE.Vector2(side * 600, 0), new THREE.Vector2(side * 600, 330), new THREE.Vector2(side * 140, 330)]);
      roofs.push(new THREE.ExtrudeGeometry(sh, { depth: w - 8, bevelEnabled: false }).translate(face, H, za + 4));
      if (!far) {
        for (let c = 0; c < k; c++) {
          const cz = za + (c + 0.5) * pitch;
          B(110, 150, 84, inn(95), H + 120, cz); //     the dormer
          B(124, 12, 98, inn(92), H + 200, cz); //      its cap
          panes.push(new THREE.PlaneGeometry(54, 100).rotateY(-side * Math.PI / 2).translate(inn(39.5), H + 112, cz));
        }
      }
      for (let c = 0; c < 2; c++) {
        const cz = za + w * (0.18 + 0.64 * rand());
        B(70, 190, 130, inn(340), H + 330 + 85, cz); // a chimney stack
        B(66, 10, 126, inn(340), H + 330 + 185, cz);
      }
    }
  }
  function row(face, side, z0, z1, low) {
    let z = z0;
    while (z < z1 - 300) {
      let w = 900 + Math.floor(rand() * 5) * 200;
      if (z + w > z1 - 700) w = z1 - z;
      const floors = low ? 3 + Math.floor(rand() * 2) : 4 + Math.floor(rand() * 3);
      building(face + side * Math.round((rand() - 0.5) * 14), side, z, z + w, floors, low ? 380 : 420, rand() < 0.72, Math.floor(rand() * 1000), low);
      z += w;
    }
  }
  row(RF, 1, Z0, Z1, false);
  row(LF, -1, Z0, PLACE.from, false);
  row(PLACE.far, -1, PLACE.from - 3000, Z1, true);
  // the bell tower over the far roofs, a little to the right of the sun as the scene sees it
  B(800, 3000, 800, PLACE.far - 900, 1500, 16500);
  B(900, 60, 900, PLACE.far - 900, 3030, 16500);
  stone.push(new THREE.ConeGeometry(520, 2600, 8).translate(PLACE.far - 900, 3060 + 1300, 16500));
  return {
    walls: mergeGeometries(walls),
    stone: mergeGeometries(stone),
    roofs: mergeGeometries(roofs),
    panes: mergeGeometries(panes),
    rails: mergeGeometries(rails),
  };
}

/* ───────────────────────────────────────────────────────────── the sky and the rain */

function makeSky(U) {
  const mat = new THREE.ShaderMaterial({
    depthWrite: false,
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
      ${GL_UNI}
      ${GL_SKY}
      ${GL_EYE}
      varying vec3 vDir;
      void main() {
        vec3 col = skyAt(normalize(vDir), 0.0, 1.0);
        gl_FragColor = vec4(mix(col, eyeCam(col), uSeen), 1.0);
      }`,
  });
  const sky = new THREE.Mesh(new THREE.SphereGeometry(1, 64, 32), mat);
  sky.frustumCulled = false;
  sky.renderOrder = -20;
  return sky;
}

/**
 * Light rain (a shower under the sun): drops fixed in the street's frame, in a box that stays ahead of the eye, each
 * drawn as the stretch it falls while the shutter is open — never a dot. Silver: dim on the shade, bright against the
 * light (the closer to the sun's direction, the brighter). None within a metre of the lens.
 */
function makeRain(U, count) {
  const rand = rng(670);
  const geo = new THREE.InstancedBufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3));
  geo.setIndex([0, 1, 2, 0, 2, 3]);
  const seeds = new Float32Array(count * 4);
  for (let i = 0; i < count * 4; i++) seeds[i] = rand();
  geo.setAttribute("aSeed", new THREE.InstancedBufferAttribute(seeds, 4));
  geo.instanceCount = count;
  const mat = new THREE.ShaderMaterial({
    uniforms: U,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    vertexShader: /* glsl */ `
      ${GL_UNI}
      uniform float uScale; uniform vec2 uRes; uniform vec3 uBox;
      attribute vec4 aSeed; varying vec2 vQ; varying float vA;
      vec4 streak(vec4 a, vec4 b, float wide, vec2 res) {
        vec2 run = (b.xy / b.w - a.xy / a.w) * res;
        float len = length(run);
        run = len > 1e-4 ? run / len : vec2(1.0, 0.0);
        vec4 c = position.x < 0.0 ? a : b;
        c.xy += vec2(-run.y, run.x) * position.y * (wide / res) * c.w;
        return c;
      }
      void main() {
        vQ = position.xy; vA = 0.0;
        vec3 eye = cameraPosition;
        vec3 look = normalize(vec3(-viewMatrix[0][2], -viewMatrix[1][2], -viewMatrix[2][2]));
        vec3 centre = eye + look * (0.45 * uBox.z);
        float fall = 640.0 * (0.85 + 0.3 * aSeed.w);
        vec3 vel = vec3(55.0, -fall, -20.0);
        vec3 p0 = aSeed.xyz * uBox + vel * uTime;
        vec3 p = centre + mod(p0 - centre + 0.5 * uBox, uBox) - 0.5 * uBox;
        vec3 q = (p - centre) / uBox + 0.5;
        vec3 ed = smoothstep(0.0, 0.08, q) * (1.0 - smoothstep(0.92, 1.0, q));
        vec4 a = projectionMatrix * viewMatrix * vec4(p - vel * 0.018, 1.0);
        vec4 b = projectionMatrix * viewMatrix * vec4(p, 1.0);
        if (a.w < 1.0 || b.w < 1.0 || p.y < 0.0) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
        float truePx = 0.5 * uScale / b.w;
        gl_Position = streak(a, b, clamp(truePx, 1.8, 3.0), uRes);
        float ang = acos(clamp(dot(normalize(p - eye), uSun), -1.0, 1.0)) * 57.29578;
        float back = 0.2 + 1.1 * exp(-ang / 10.0) + 0.3 * exp(-ang / 40.0);
        vA = uRain * ed.x * ed.y * ed.z * smoothstep(100.0, 340.0, b.w) * clamp(truePx / 1.8, 0.15, 1.0) * (0.35 + 0.65 * aSeed.x) * back;
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uInk; varying vec2 vQ; varying float vA;
      void main() {
        if (vA < 0.002) discard;
        gl_FragColor = vec4(uInk * 0.42 * (1.0 - vQ.y * vQ.y) * (0.35 + 0.65 * smoothstep(-1.0, 1.0, vQ.x)) * vA, 1.0);
      }`,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.frustumCulled = false;
  mesh.renderOrder = 6;
  return mesh;
}

/* ───────────────────────────────────────────────────────────── the pedestrian, the ball, the bag */

/** A material that keeps its own colours so `seen` can flatten it and give them back. */
function keep(mat) {
  mat.userData.base = mat.color.clone();
  mat.userData.rough = mat.roughness;
  mat.userData.env = mat.envMapIntensity;
  mat.userData.coat = mat.clearcoat ?? 0;
  return mat;
}

/** The child (personnages.js): about 7 years old, a signal raincoat with the hood up over a face left in its shadow, real
 *  hands, boots of his size; `pose(dist, step)` runs him by the distance run. keep() lets `seen` flatten it. */
function makeKid() {
  const K = makeChild({ coat: BRAND.signal, stride: KID.stride });
  for (const m of K.mats) keep(m);
  return K;
}

/** The ball: ink, two dark lunes so it is seen to turn; it rolls about z. */
function makeBall() {
  const ball = new THREE.Group();
  const spin = new THREE.Group();
  spin.position.y = BALL.r;
  ball.add(spin);
  const skin = keep(solid(0xe0dbd0, { rough: 0.45, coat: 0.35, opacity: 0.999 }));
  const lune = keep(solid(0x2c2d30, { rough: 0.5, coat: 0.35, opacity: 0.999 }));
  for (const [geo, mat] of [
    [new THREE.SphereGeometry(BALL.r, 28, 18), skin],
    [new THREE.SphereGeometry(BALL.r * 1.006, 16, 18, 0, 1.0), lune],
    [new THREE.SphereGeometry(BALL.r * 1.006, 16, 18, Math.PI, 1.0), lune],
  ]) {
    const m = new THREE.Mesh(geo, mat);
    m.castShadow = m.receiveShadow = true;
    spin.add(m);
  }
  return { ball, spin, mats: [skin, lune] };
}

/** The shopping bag: kraft paper, open (its dark inside), a folded rim, two twisted handles, a baguette. */
function makeBag() {
  const bag = new THREE.Group();
  const [bw, bh, bd] = BAG.size;
  const kraft = keep(solid(0x968670, { rough: 0.9, opacity: 0.999 }));
  const inside = keep(solid(0x2b241c, { rough: 0.95, opacity: 0.999 }));
  const crust = keep(solid(0xc0a67c, { rough: 0.7, opacity: 0.999 }));
  const M = (geo, mat, x, y, z, rz = 0) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    m.rotation.z = rz;
    m.castShadow = m.receiveShadow = true;
    bag.add(m);
    return m;
  };
  M(new THREE.BoxGeometry(bw, bh - 4, bd), kraft, 0, (bh - 4) / 2, 0);
  M(new THREE.BoxGeometry(bw + 0.8, 4, bd + 0.8), kraft, 0, bh - 2, 0);
  M(new THREE.BoxGeometry(bw - 2, 0.6, bd - 2), inside, 0, bh - 1.2, 0);
  for (const s of [-1, 1]) M(new THREE.TorusGeometry(7, 0.7, 6, 18, Math.PI), kraft, 0, bh, s * (bd / 2 - 1));
  M(new THREE.CapsuleGeometry(3.7, 34, 6, 14), crust, 5, bh + 10, -2, -0.28);
  bag.rotation.y = 0.35;
  return { bag, mats: [kraft, inside, crust] };
}

/* ───────────────────────────────────────────────────────────── the street */

export function buildRue() {
  const group = new THREE.Group();
  const U = {
    uInk: { value: INK.clone() },
    uSun: { value: SUN_DIR.clone() },
    uSeen: { value: 0 },
    uTime: { value: 0 },
    uRain: { value: 1 },
    uScale: { value: 1600 },
    uRes: { value: new THREE.Vector2(BRAND.W, BRAND.H) },
    uBox: { value: new THREE.Vector3(2600, 1300, 3200) },
  };
  const add = (geo, mat, { cast = false, receive = true } = {}) => {
    const m = new THREE.Mesh(geo, mat);
    m.castShadow = cast;
    m.receiveShadow = receive;
    group.add(m);
    return m;
  };
  const L = Z1 - Z0;
  const flat = (w, len, x, y, z) => new THREE.PlaneGeometry(w, len).rotateX(-Math.PI / 2).translate(x, y, z);
  const k = STREET.kerb;

  // the ground: the roadway kerb to kerb, the pavements, the square, the kerbs
  add(flat(RK - LK, L, (RK + LK) / 2, 0, 0), groundMat(U, 0));
  const walk = groundMat(U, 1);
  add(flat(RF - RK - 20, L, (RF + RK + 20) / 2, k, 0), walk);
  add(flat(LK - 20 - LF, L, (LK - 20 + LF) / 2, k, 0), walk);
  add(flat(LF - PLACE.far, Z1 - PLACE.from, (LF + PLACE.far) / 2, k, (Z1 + PLACE.from) / 2), groundMat(U, 2));
  const M = trimMats(U);
  add(new THREE.BoxGeometry(20, k + 4, L).translate(RK + 10, k / 2 - 2, 0), M.kerb, { cast: false });
  add(new THREE.BoxGeometry(20, k + 4, L).translate(LK - 10, k / 2 - 2, 0), M.kerb, { cast: false });

  // the buildings (they receive the cars' shadows, they cast none: see the head)
  const C = city();
  add(C.walls, wallMat(U));
  add(C.stone, M.stone);
  add(C.roofs, M.zinc);
  add(C.panes, M.pane);
  add(C.rails, M.rail, { receive: false });

  // the sky, the rain
  group.add(makeSky(U));
  const rain = makeRain(U, 3600);
  group.add(rain);
  group.add(dressRue(U).group);

  // the sun: its shadow box follows what is filmed (fx fz fs), stretched along the sun's way on the ground
  const sun = new THREE.DirectionalLight(0xffd3a4, LIGHT.sun); // golden: the last hour of the day
  sun.castShadow = true;
  sun.shadow.mapSize.setScalar(4096);
  sun.shadow.bias = -0.0005;
  sun.shadow.normalBias = 1.5;
  group.add(sun, sun.target);
  let aimed = NaN;
  function aimSun(fx, fz, fs) {
    const key = fx * 1e-3 + fz * 7.1 + fs * 13.3;
    if (key === aimed) return;
    aimed = key;
    const s = Math.max(500, fs || 900);
    const D = 9000;
    sun.target.position.set(fx, 0, fz);
    sun.position.set(fx + SUN_DIR.x * D, SUN_DIR.y * D, fz + SUN_DIR.z * D);
    sun.target.updateMatrixWorld();
    const c = sun.shadow.camera;
    c.left = -2.2 * s; c.right = 2.2 * s; c.top = 0.95 * s; c.bottom = -0.75 * s;
    c.near = Math.max(10, D - 6 * s); c.far = D + 6 * s;
    c.updateProjectionMatrix();
  }

  // the pedestrian, the ball, the bag
  const K = makeKid();
  group.add(K.kid);
  const Bl = makeBall();
  Bl.ball.position.set(BALL.from, 0, BALL.z);
  group.add(Bl.ball);
  const Bg = makeBag();
  Bg.bag.position.set(BAG.pos[0], 0, BAG.pos[2]);
  group.add(Bg.bag);
  // the camera's eye: the child, the ball, the bag keep their volume but lose their colour (a light grey, their own
  // lightness) and take a lift of their own — the brightest shapes of the camera's picture, the ones it classes
  const FLAT = INK.clone().multiplyScalar(0.26);
  const solids = [...K.mats, ...Bl.mats, ...Bg.mats];
  for (const m of solids) {
    const b = m.userData.base || m.color;
    m.userData.grey = new THREE.Color().setScalar(0.25 + 0.6 * (0.2126 * b.r + 0.7152 * b.g + 0.0722 * b.b));
  }
  const SUN_WARM = sun.color.clone();
  const SUN_EYE = new THREE.Color(0xf4f4f4); // the camera sees no gold: the same sun, white

  const sunFar = SUN_DIR.clone().multiplyScalar(40000);
  const A = {
    kid: anchor(K.kid, 0, 75, 0),
    kidHead: anchor(K.kid, 0, 104, 0),
    ball: anchor(Bl.spin, 0, 0, 0),
    bag: anchor(Bg.bag, 0, BAG.size[1] / 2, 0),
    gap: anchor(group, STREET.right.park[0], 60, GAP.z),
    sun: anchor(group, sunFar.x, sunFar.y, sunFar.z),
  };

  return {
    group, sun, A, U,
    /** Sixteen times a frame: the state and the time only, nothing allocated. */
    update(S, time = 0, px = 1600) {
      const seen = clamp01(S.seen || 0);
      U.uSeen.value = seen;
      U.uTime.value = time;
      U.uRain.value = clamp01(S.rain) * (1 - seen);
      U.uScale.value = px;
      rain.visible = U.uRain.value > 0.003;
      aimSun(S.fx, S.fz, S.fs);
      sun.intensity = LIGHT.sun;
      sun.color.copy(SUN_WARM).lerp(SUN_EYE, seen);

      // the camera's eye: colour goes, the volume stays, a lift makes them the brightest shapes in its picture
      for (let i = 0; i < solids.length; i++) {
        const m = solids[i];
        m.color.copy(m.userData.base).lerp(m.userData.grey, seen);
        m.emissive.copy(FLAT).multiplyScalar(seen);
        m.roughness = m.userData.rough + (1 - m.userData.rough) * seen;
        m.envMapIntensity = m.userData.env * (1 - seen);
        if (m.userData.coat) m.clearcoat = Math.max(0.001, m.userData.coat * (1 - seen));
      }

      const kidA = clamp01(S.kid);
      K.kid.visible = kidA > 0.01;
      for (let i = 0; i < K.mats.length; i++) K.mats[i].opacity = 0.999 * kidA;
      K.kid.position.set(S.kidX, 0, S.kidZ);
      K.kid.rotation.y = S.kidYaw * DEG;
      K.pose(Math.abs(KID.from[0] - S.kidX) + Math.abs(S.kidZ - KID.from[1]), clamp01(S.kidStep));

      const ballA = clamp01(S.ball);
      Bl.ball.visible = ballA > 0.01;
      for (let i = 0; i < Bl.mats.length; i++) Bl.mats[i].opacity = 0.999 * ballA;
      Bl.ball.position.x = S.ballX;
      Bl.spin.rotation.z = (BALL.from - S.ballX) / BALL.r;

      const bagA = clamp01(S.bag);
      Bg.bag.visible = bagA > 0.01;
      for (let i = 0; i < Bg.mats.length; i++) Bg.mats[i].opacity = 0.999 * bagA;
    },
  };
}

void SIGNAL;
