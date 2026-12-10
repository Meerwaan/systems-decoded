// DOSSIER 070 — THE FIELD (and the démineurs' site), at the end of the day, the low sun on the −z / −x side.
// docs/070-decors.md « champ.js ». Field frame of plan.js: origin = the shell's axis at the surface, y up, centimetres.
//
//   buildChamp() → { group, A, update(P, time, px) }
//   A       anchors: sun (a point far along SUN), edge (the hedge line toward the sun), pit (the site's pit), fall (where
//           our shell lands in 1916, = the origin), steeple (the far village)
//   update  P = { dusk, cut, others, fall, site, donor, blast, engine, mood, sink? } — plain numbers, sixteen times a
//           frame: nothing allocated. The shell itself is NOT here (model.js, placed by world.js); its mound, its hole,
//           the ripples (engine), the soil over it (cut) are. `sink` is read when world.js passes it (journal).
//
// A REAL PLACE, LIT (standard 064). Nothing here is X-ray: the ground is a lit solid (a patched MeshStandardMaterial:
// the key and its shadows fall on it), its colour a matter, not a light — pale chalky grey-beige soil under the stubble
// (the old front's chalk), darker fresh-turned earth in the ploughed band (z −804 … −34). The turned furrows are true
// geometry for ten metres either side of the origin (asymmetric slices, clods), a bump in the shader beyond. The stubble
// is ≈ 50 k instanced ribbons (straight cut straws, ≥ 1.8 px wide), backlit by the low sun: their tips light up when
// the eye looks toward it. Round the shell, the torn mound, the clods and the chalk lumps the share turned up; the
// stubble there lies trampled. Far off: hedges at 90 m (volumes, a gap exactly on the sun's azimuth so the sun is never
// hidden), and painted in the dome at infinity a tree line, a village steeple without a name against the sun's halo.
// Everything far fades into the horizon's air (aerial perspective, ink): the planes stand one behind the other.
// THE LIGHT. The sky is a dome (dark up high, a band of warm air at the horizon, warmer toward the sun); the sun is a
// small core and a soft corona with faint rays (ink, warm white). A warm directional light comes from it (the rim on
// the shell, the sheen on the turned slices); the studio key keeps lighting the face we see. `dusk` 1 (1916): the sun
// lower and a tone warmer, the field darker.
// THE CUT: the ground at z > FIELD.cut.z goes (switch at 0.5); the slice shows topsoil, chalk, flints, roots, and the
// dark pocket where the shell lies. THE SITE: a bare grey plain to a flat horizon, a pit with its spoil, the démineurs'
// charge and its wire running away; `blast`: the flash, a column of earth and fire ≈ 15 m high, clods falling back
// toward the camera, the fire's light on the ground.
import * as THREE from "three";
import { BRAND } from "@kit/brand.js";
import { solid, anchor, box, mergeGeometries } from "@kit/build3d.js";
import { rng } from "@kit/rng.js";
import { FIELD, SUN, SITE, FIELD_SHELL, DEG } from "./plan.js";
import { dressChamp } from "./habillage.js";

const TAU = Math.PI * 2;
const clamp01 = (x) => Math.min(Math.max(x, 0), 1);
const sstep = (a, b, x) => {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const g = (x) => (Number.isInteger(x) ? x.toFixed(1) : String(x)); // a JS number as a GLSL float

/* ── where things are ── */
const SUN0 = new THREE.Vector3(...SUN).normalize();
const SUN_AZ = Math.atan2(SUN0.z, SUN0.x); // the sun's azimuth in the xz plane (radians)
const SUN_EL = Math.asin(SUN0.y); //         ≈ 6°
const SUN_EL_DUSK = 2.2 * DEG;
const RZ0 = -34; //                          the ploughed band: z from RZ1 to RZ0 (−z of the shell)
const RZ1 = -34 - 22 * FIELD.ridge;
const NEAR_X = 1000; //                      the furrows are geometry for |x| < NEAR_X
const STEEPLE_AZ = SUN_AZ + 4.5 * DEG; //    the village steeple, just right of the sun as the hook sees it
const MOUND = { c: [-20, -11], r: 50 }; //   the torn earth heaped behind the shell's base

/* ── seeded value noise for the geometry (no Math.random) ── */
function hash2(i, j, seed) {
  let h = (Math.imul(i, 374761393) + Math.imul(j, 668265263) + Math.imul(seed, 982451653)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}
function noise2(x, z, seed = 0) {
  const i = Math.floor(x), j = Math.floor(z);
  let fx = x - i, fz = z - j;
  fx = fx * fx * (3 - 2 * fx);
  fz = fz * fz * (3 - 2 * fz);
  const a = hash2(i, j, seed), b = hash2(i + 1, j, seed), c = hash2(i, j + 1, seed), d = hash2(i + 1, j + 1, seed);
  return a + (b - a) * fx + (c - a) * fz + (a - b - c + d) * fx * fz;
}

/* ── GLSL shared by every shader of the set ── */
const GLSL_UNI = /* glsl */ `
  uniform float uTime, uDusk, uCut, uCutZ, uSite, uEngine, uTorn;
  uniform vec3 uInk, uSun, uSignal;`;
const GLSL_NOISE = /* glsl */ `
  float hash12(vec2 p) { vec3 p3 = fract(vec3(p.xyx) * 0.1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
  float vnoise(vec2 p) {
    vec2 i = floor(p); vec2 f = fract(p); f = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash12(i), hash12(i + vec2(1.0, 0.0)), f.x), mix(hash12(i + vec2(0.0, 1.0)), hash12(i + vec2(1.0, 1.0)), f.x), f.y);
  }
  float fbm(vec2 p) { float n = 0.0; float w = 0.5; for (int k = 0; k < 4; k++) { n += w * vnoise(p); p = p * 2.03 + 17.1; w *= 0.5; } return n; }`;
// the air: dark up high, a band at the horizon, warmer toward the sun; dusk lowers it and warms it a tone (ink only)
const GLSL_SKY = /* glsl */ `
  const float DEGR = 0.01745329;
  vec3 skyAt(vec3 d) {
    float e = asin(clamp(d.y, -1.0, 1.0)) / DEGR;
    float s = acos(clamp(dot(d, uSun), -1.0, 1.0)) / DEGR;
    float eh = max(e, 0.0);
    float warm = exp(-s / 38.0);
    float band = exp(-eh / 7.0);
    float k = 0.016 + 0.09 * exp(-eh / 20.0) + band * (0.2 + 0.26 * warm) + 0.7 * warm * exp(-eh / 9.0); // the sun's side of the sky glows: it is guessed even when the plough hides it
    k *= 1.0 + 2.2 * band; // the air at the horizon is the brightest of the land: the field stands dark against it
    k *= mix(1.0, 0.5 + 0.35 * warm, uDusk);
    k *= mix(1.0, 0.8, uSite);
    vec3 tint = mix(vec3(0.74, 0.84, 1.06), vec3(1.12, 0.82, 0.56), clamp(0.6 * band + 0.9 * warm, 0.0, 1.0)); // the end of the day: the whole horizon gold
    tint *= mix(vec3(1.0), vec3(1.06, 0.84, 0.66), uDusk * (0.3 + 0.7 * warm));
    return uInk * tint * k;
  }
  // the land's air at that azimuth: what everything far fades into
  vec3 hazeAt(vec3 d) {
    vec3 h = normalize(vec3(d.x, 0.0, d.z) + vec3(1e-4, 0.0, 0.0));
    return skyAt(normalize(vec3(h.x, 0.012, h.z))) * 0.8;
  }
  vec3 airOver(vec3 col, vec3 w) {
    vec3 toP = w - cameraPosition; float dist = length(toP);
    return mix(col, hazeAt(toP / max(dist, 1e-3)), 1.0 - exp(-dist / 26000.0));
  }`;

/* ── the soil: a lit MeshStandardMaterial, patched (albedo, furrow bump, the cut, the air) ── */
const SOIL_ALBEDO = /* glsl */ `
  float fwx = max(fwidth(vW.x) + fwidth(vW.z), 1e-3); // cm per pixel
  float fine = 1.0 - smoothstep(0.8, 3.0, fwx);
  float mid = 1.0 - smoothstep(4.0, 14.0, fwx);
  vec3 alb;
  #if defined(SLICE)
    float wav = 4.0 * vnoise(vec2(vW.x * 0.03, 1.0)) + 2.0 * vnoise(vec2(vW.x * 0.11, 5.0));
    float top = smoothstep(-31.0 - wav, -25.0 - wav, vW.y); // the dark topsoil over the chalk
    alb = mix(vec3(0.44, 0.40, 0.32), vec3(0.12, 0.088, 0.058), top);
    alb *= 0.85 + 0.3 * vnoise(vW.xy * vec2(0.08, 0.12)) + 0.16 * (vnoise(vW.xy * 0.45) - 0.5) * fine;
    float st = vnoise(vW.xy * 0.2 + 3.0);
    alb = mix(alb, vec3(0.15, 0.14, 0.13) * (0.7 + 0.6 * vnoise(vW.xy * 1.3)), (1.0 - top) * smoothstep(0.9, 0.93, st)); // flints in the chalk
    alb = mix(alb, vec3(0.42, 0.40, 0.34), top * smoothstep(0.88, 0.92, vnoise(vW.xy * 0.3 + 9.0))); // chalk lumps
    // roots: pale threads down from the stubble, gone before they get finer than two pixels
    float rx = vW.x + 3.0 * vnoise(vec2(vW.y * 0.12, vW.x * 0.07));
    float rc = abs(fract(rx / 7.0) - 0.5) * 7.0;
    float rootOn = step(0.45, hash12(vec2(floor(rx / 7.0), 3.0)));
    float rLen = 12.0 + 30.0 * hash12(vec2(floor(rx / 7.0), 8.0));
    float root = rootOn * (1.0 - smoothstep(0.16, 0.16 + 1.2 * fwidth(rx), rc)) * smoothstep(-rLen, -rLen + 6.0, vW.y) * (1.0 - smoothstep(0.15, 0.4, fwidth(rx)));
    alb = mix(alb, vec3(0.40, 0.36, 0.28), 0.8 * root);
    // the pocket where the shell lies, and the edges of the slice fading to the dark
    vec2 pk = (vW.xy - uPocket.xy) / uPocket.z;
    alb *= 1.0 - 0.55 * exp(-dot(pk, pk));
    alb *= smoothstep(-170.0, -110.0, vW.y) * (1.0 - smoothstep(250.0, 400.0, abs(vW.x)));
  #elif defined(SITE)
    float rr = length(vW.xz);
    alb = vec3(0.115, 0.104, 0.09) * (0.8 + 0.4 * fbm(vW.xz * 0.004));
    alb *= 1.0 + mid * 0.25 * (vnoise(vW.xz * 0.06) - 0.5) + fine * 0.3 * (vnoise(vW.xz * 0.4) - 0.5);
    alb = mix(alb, vec3(0.10, 0.078, 0.058) * (0.8 + 0.4 * vnoise(vW.xz * 0.09)), 1.0 - smoothstep(105.0, 140.0, rr)); // the spoil
    #ifdef PIT
      alb = vec3(0.10, 0.076, 0.054) * (0.75 + 0.4 * vnoise(vW.xz * 0.12 + vW.y * 0.1));
      alb *= 0.45 + 0.55 * smoothstep(-46.0, -5.0, vW.y);
    #endif
  #else
    float pl = 1.0;
    #ifndef TURNED
      pl = smoothstep(${g(RZ1 - 30)}, ${g(RZ1 + 10)}, vW.z) * (1.0 - smoothstep(${g(RZ0 - 10)}, ${g(RZ0 + 6)}, vW.z));
    #endif
    #ifdef PATCH
      vec2 tq = (vW.xz - vec2(-6.0, 2.0)) * vec2(0.85, 1.25);
      pl = max(pl, uTorn * (1.0 - smoothstep(22.0, 62.0, length(tq) + 14.0 * (vnoise(vW.xz * 0.08) - 0.5))));
    #endif
    vec3 stub = vec3(0.17, 0.14, 0.10); //  pale chalky soil under the stubble
    vec3 turned = vec3(0.115, 0.083, 0.056); // fresh turned earth
    alb = mix(stub, turned, pl);
    alb *= 0.8 + 0.4 * fbm(vW.xz * 0.004);
    alb *= 1.0 + mid * 0.24 * (vnoise(vW.xz * 0.06) - 0.5) + fine * 0.32 * (vnoise(vW.xz * 0.38) - 0.5);
    alb = mix(alb, vec3(0.52, 0.50, 0.45), fine * smoothstep(0.86, 0.92, vnoise(vW.xz * 0.9 + 7.0)) * 0.3 * (1.0 - pl)); // chalk crumbs
    alb *= mix(1.0, 0.55, uDusk);
  #endif
  diffuseColor.rgb *= alb;`;
const SOIL_BUMP = /* glsl */ `
  #ifdef BASE
  {
    float plb = smoothstep(${g(RZ1)}, ${g(RZ1 + 20)}, vW.z) * (1.0 - smoothstep(${g(RZ0 - 20)}, ${g(RZ0)}, vW.z));
    float wv = 3.2 * sin(vW.x / 170.0) + 2.2 * sin(vW.x / 61.0 + 1.3);
    float ph = (${g(RZ0)} - vW.z + wv) / ${g(FIELD.ridge)};
    float amt = plb * (1.0 - smoothstep(2.5, 9.0, fwidth(vW.z)));
    float dh = -cos(6.2831853 * ph + 0.9 * sin(6.2831853 * ph)) * 0.9;
    vec3 nW = normalize(vec3(0.0, 1.0, dh * amt));
    normal = normalize((viewMatrix * vec4(nW, 0.0)).xyz);
  }
  #endif`;
const SOIL_CUT = /* glsl */ `
  #if defined(BASE) || defined(TURNED) || defined(PATCH)
    if (uCut > 0.5 && vW.z > uCutZ) discard;
  #endif
  #ifdef BASE
    if (abs(vW.x) < ${g(NEAR_X - 6)} && vW.z > ${g(RZ1 + 4)} && vW.z < ${g(RZ0 - 4)}) discard; // the furrows' mesh is there
  #endif
  #if defined(SITE) && !defined(PIT)
    if (length(vW.xz) < ${g(SITE.pit.r)}) discard;
  #endif`;

function soilMat(U, kind, { rough = 0.93 } = {}) {
  const m = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: rough, metalness: 0, side: kind === "PIT" ? THREE.DoubleSide : THREE.FrontSide });
  m.userData.finish = false;
  m.fog = false;
  const defs = { BASE: ["BASE"], PATCH: ["PATCH"], TURNED: ["TURNED"], SLICE: ["SLICE"], PLAIN: ["SITE"], PIT: ["SITE", "PIT"] }[kind];
  m.defines = Object.fromEntries(defs.map((d) => [d, ""]));
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, U);
    sh.vertexShader = sh.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vW;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvW = (modelMatrix * vec4(transformed, 1.0)).xyz;");
    sh.fragmentShader = sh.fragmentShader
      .replace("#include <common>", `#include <common>\nvarying vec3 vW;\nuniform vec3 uPocket;\n${GLSL_UNI}\n${GLSL_NOISE}\n${GLSL_SKY}`)
      .replace("#include <clipping_planes_fragment>", `#include <clipping_planes_fragment>\n${SOIL_CUT}`)
      .replace("#include <map_fragment>", `#include <map_fragment>\n${SOIL_ALBEDO}`)
      .replace("#include <normal_fragment_maps>", `#include <normal_fragment_maps>\n${SOIL_BUMP}`)
      .replace("#include <dithering_fragment>", "gl_FragColor.rgb = airOver(gl_FragColor.rgb, vW);\n#include <dithering_fragment>");
  };
  m.customProgramCacheKey = () => "sd070-soil-" + kind;
  return m;
}

/* ── geometry helpers ── */
/** A height field on a rectangle: h(x, z) → y. */
function heightGrid(x0, x1, nx, z0, z1, nz, h) {
  const pos = new Float32Array((nx + 1) * (nz + 1) * 3);
  let p = 0;
  for (let j = 0; j <= nz; j++) {
    const z = z0 + ((z1 - z0) * j) / nz;
    for (let i = 0; i <= nx; i++) {
      const x = x0 + ((x1 - x0) * i) / nx;
      pos[p++] = x;
      pos[p++] = h(x, z);
      pos[p++] = z;
    }
  }
  const idx = new Uint32Array(nx * nz * 6);
  let q = 0;
  for (let j = 0; j < nz; j++)
    for (let i = 0; i < nx; i++) {
      const a = j * (nx + 1) + i, b = a + 1, c = a + nx + 1, d = c + 1;
      idx[q++] = a; idx[q++] = c; idx[q++] = b;
      idx[q++] = b; idx[q++] = c; idx[q++] = d;
    }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  geo.setIndex(new THREE.BufferAttribute(idx, 1));
  geo.computeVertexNormals();
  return geo;
}
/** A height field on a disc (or a ring from r0 to r1, radii spaced geometrically): h(x, z, r) → y. */
function heightDisc(cx, cz, r0, r1, nr, na, h, geometric = false) {
  const pos = new Float32Array((nr + 1) * na * 3 + 3);
  let p = 0;
  for (let j = 0; j <= nr; j++) {
    const r = geometric ? r0 * Math.pow(r1 / r0, j / nr) : r0 + ((r1 - r0) * j) / nr;
    for (let i = 0; i < na; i++) {
      const a = (i / na) * TAU;
      const x = cx + Math.cos(a) * r, z = cz + Math.sin(a) * r;
      pos[p++] = x;
      pos[p++] = h(x, z, r);
      pos[p++] = z;
    }
  }
  pos[p++] = cx; pos[p++] = h(cx, cz, 0); pos[p++] = cz; // the centre (used when r0 = 0)
  const centre = (nr + 1) * na;
  const idx = [];
  for (let j = 0; j < nr; j++)
    for (let i = 0; i < na; i++) {
      const a = j * na + i, b = j * na + ((i + 1) % na), c = a + na, d = b + na;
      idx.push(a, b, c, b, d, c);
    }
  if (r0 === 0) for (let i = 0; i < na; i++) idx.push(centre, (i + 1) % na, i);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  return geo;
}

/** The turned slices of the ploughed band: asymmetric ridges, wavering, with clods. Never below the plane. */
function ridgeH(x, z) {
  const P = FIELD.ridge;
  const w = 3.2 * Math.sin(x / 170) + 2.2 * Math.sin(x / 61 + 1.3) + 2.5 * (noise2(x / 90, z / 90, 4) - 0.5);
  const u = ((((RZ0 - z + w) / P) % 1) + 1) % 1;
  const crest = 0.42;
  const prof = u < crest ? Math.sin(((u / crest) * Math.PI) / 2) : Math.cos((((u - crest) / (1 - crest)) * Math.PI) / 2);
  let h = 11.5 * Math.pow(prof, 1.3);
  h += 3.0 * (noise2(x / 8, z / 8, 3) - 0.5) + 1.6 * (noise2(x / 3.2, z / 3.2, 5) - 0.5) + 3.5 * (noise2(x / 140, z / 140, 7) - 0.5);
  const edge = sstep(0, 50, z - RZ1) * sstep(0, 30, RZ0 - z) * sstep(0, 60, NEAR_X - Math.abs(x));
  return 1.0 + Math.max(h, 0) * edge;
}

/** A shell's silhouette (calibre r): body, ogive, a stub of fuse. Model frame: axis +y, base at 0. */
function shellGeo(r, fuse = true) {
  const pts = [new THREE.Vector2(0, 0), new THREE.Vector2(r * 0.94, 0), new THREE.Vector2(r, r * 0.08), new THREE.Vector2(r, r * 4.53)];
  for (let i = 1; i <= 10; i++) {
    const t = i / 10;
    pts.push(new THREE.Vector2(r * Math.sqrt(1 - 0.81 * t * t), r * (4.53 + 2.4 * t)));
  }
  if (fuse) pts.push(new THREE.Vector2(r * 0.42, r * 7.0), new THREE.Vector2(r * 0.4, r * 7.9), new THREE.Vector2(r * 0.2, r * 8.4), new THREE.Vector2(0, r * 8.5));
  else pts.push(new THREE.Vector2(0, r * 6.95));
  const geo = new THREE.LatheGeometry(pts, 28);
  geo.computeVertexNormals();
  return geo;
}

/** A crater: a dark hole and a rim of thrown earth (radius ≈ 1 at scale 1 → scale it in cm). */
function makeCrater(U, holeMat) {
  const grp = new THREE.Group();
  const rim = new THREE.Mesh(heightDisc(0, 0, 0.18, 1, 10, 40, (x, z, r) => 0.1 * Math.sin(Math.PI * clamp01((r - 0.18) / 0.82)) * (0.7 + 0.6 * noise2(x * 6, z * 6, 11)) - 0.01), soilMat(U, "TURNED"));
  rim.receiveShadow = true;
  grp.add(rim);
  if (holeMat) {
    const hole = new THREE.Mesh(new THREE.CircleGeometry(0.22, 24), holeMat);
    hole.rotation.x = -Math.PI / 2;
    hole.position.y = 0.012;
    grp.add(hole);
  }
  grp.visible = false;
  return grp;
}

/* ── the sky ── */
function makeSky(U) {
  const mat = new THREE.ShaderMaterial({
    depthWrite: false,
    depthTest: false,
    side: THREE.BackSide,
    uniforms: U,
    vertexShader: /* glsl */ `
      varying vec3 vDir;
      void main() {
        vDir = position; // the dome follows the eye: behind everything, the horizon level
        vec4 p = projectionMatrix * vec4(mat3(viewMatrix) * position * 1000.0, 1.0);
        gl_Position = vec4(p.xy, p.w * 0.99995, p.w);
      }`,
    fragmentShader: /* glsl */ `
      ${GLSL_UNI}
      ${GLSL_SKY}
      varying vec3 vDir;
      float h1(float n) { return fract(sin(n * 12.9898 + 4.1) * 43758.5453); }
      float pn(float x, float p, float seed) { float i = floor(x); float f = fract(x); f = f * f * (3.0 - 2.0 * f); return mix(h1(mod(i, p) + seed * 37.0), h1(mod(i + 1.0, p) + seed * 37.0), f); }
      float crest(float a01, float p, float seed) { float n = 0.0, w = 0.55; for (int k = 0; k < 4; k++) { n += w * pn(a01 * p, p, seed + float(k)); w *= 0.5; p *= 2.0; } return n; }
      float rim(float d) { float w = max(fwidth(d), 1e-4); return 1.0 - smoothstep(0.9 * w, 2.2 * w, abs(d)); }
      void main() {
        vec3 d = normalize(vDir);
        float e = asin(clamp(d.y, -1.0, 1.0)) / DEGR;
        float s = acos(clamp(dot(d, uSun), -1.0, 1.0)) / DEGR;
        vec3 col = skyAt(d);
        vec3 sunC = uInk * mix(vec3(1.0, 0.95, 0.86), vec3(1.0, 0.8, 0.6), uDusk);
        // the sun: a small core and a soft corona — a halo, never a lamp
        float disc = 1.0 - smoothstep(0.24, 0.31, s);
        col += sunC * (1.25 * disc + 0.42 * exp(-s / 0.9) + 0.15 * exp(-s / 3.5) + 0.05 * exp(-s / 12.0));
        // its rays, low and long
        vec3 tA = normalize(cross(uSun, vec3(0.0, 1.0, 0.0)));
        vec3 tB = cross(tA, uSun);
        float ang = atan(dot(d, tB), dot(d, tA));
        float ray = 0.55 * pow(0.5 + 0.5 * sin(ang * 9.0 + 1.7 * sin(ang * 4.0 + 1.0)), 5.0) + 0.45 * pow(0.5 + 0.5 * sin(ang * 23.0 + 2.0), 8.0);
        col += sunC * ray * 0.12 * exp(-s / 18.0) * smoothstep(-0.3, 1.2, e);
        // the land at infinity: a tree line, a village and its steeple against the sun (the field) — a flat line (the site)
        float a = atan(d.z, d.x);
        float a01 = a / 6.2831853 + 0.5;
        float tl;
        if (uSite < 0.5) {
          tl = 0.25 + 1.15 * crest(a01, 140.0, 2.0) * (0.55 + 0.45 * crest(a01, 9.0, 5.0));
          float da = (mod(a - ${g(STEEPLE_AZ)} + 3.14159265, 6.2831853) - 3.14159265) / DEGR; // degrees from the steeple
          float spire = abs(da) < (e < 2.1 ? 0.13 : 0.13 * clamp((3.6 - e) / 1.5, 0.0, 1.0)) ? 3.6 : 0.0;
          float nave = abs(da + 0.55) < 0.75 ? 1.05 - abs(da + 0.55) * 0.35 : 0.0;
          float roofs = abs(da) < 3.2 ? 0.55 + 0.25 * step(0.5, h1(floor(da * 2.5) + 3.0)) : 0.0;
          tl = max(tl, max(spire, max(nave, roofs)));
        } else {
          tl = 0.12 + 0.18 * crest(a01, 24.0, 9.0);
        }
        float near = exp(-s / 10.0);
        vec3 land = hazeAt(d) * (0.5 + 0.1 * near);
        if (e < tl) col = land;
        col += sunC * rim(e - tl) * 0.22 * near * step(0.0, e);
        if (e < 0.0) col = hazeAt(d);
        gl_FragColor = vec4(col, 1.0);
      }`,
  });
  const sky = new THREE.Mesh(new THREE.SphereGeometry(1, 64, 32), mat);
  sky.frustumCulled = false;
  sky.renderOrder = -20;
  return sky;
}

/* ── the hedges at 90 m: dark leafy volumes, hazed, backlit; a gap on the sun's azimuth ── */
function makeHedges(U) {
  const rand = rng(7071);
  const unit = new THREE.IcosahedronGeometry(1, 2);
  const geos = [];
  for (let a = 0; a < 360; a += 1.5) {
    const t = a * DEG;
    const dA = Math.abs(((t - SUN_AZ + Math.PI * 3) % TAU) - Math.PI) / DEG;
    if (dA < 3.4) continue; // the gap the sun shines through
    if (noise2(a / 9, 0.5, 21) < 0.24) continue; // the other gaps
    const low = dA < 28 ? 0.5 + (0.5 * dA) / 28 : 1;
    const n = 3 + Math.floor(rand() * 3);
    for (let k = 0; k < n; k++) {
      const tree = rand() < 0.12 && dA > 14;
      const rad = (tree ? 280 + rand() * 140 : 110 + rand() * 110) * low;
      const R = FIELD.edge + (rand() - 0.5) * 320;
      const tt = t + (rand() - 0.5) * 1.4 * DEG;
      const y = tree ? 560 + rand() * 300 : rad * (0.6 + rand() * 1.1);
      const geo = unit.clone();
      const p = geo.attributes.position;
      const nn = new Float32Array(p.count * 3);
      for (let i = 0; i < p.count; i++) {
        const x = p.getX(i), yy = p.getY(i), z = p.getZ(i);
        const s = 0.82 + 0.36 * noise2(x * 2.5 + k * 7 + a, z * 2.5 + yy * 3, 31);
        p.setXYZ(i, x * rad * s, yy * rad * s * 0.85, z * rad * s);
        nn.set([x, yy, z], i * 3); // a round lump's normal: smooth shading, no facets
      }
      geo.setAttribute("normal", new THREE.BufferAttribute(nn, 3));
      geo.translate(Math.cos(tt) * R, y, Math.sin(tt) * R);
      geos.push(geo);
      if (tree) {
        const trunk = new THREE.CylinderGeometry(22, 30, y, 6);
        trunk.translate(Math.cos(tt) * R, y / 2, Math.sin(tt) * R);
        geos.push(trunk);
      }
    }
  }
  const nonIdx = geos.map((g0) => {
    const n = g0.index ? g0.toNonIndexed() : g0;
    for (const k of Object.keys(n.attributes)) if (k !== "position" && k !== "normal") n.deleteAttribute(k);
    return n;
  });
  const geo = mergeGeometries(nonIdx);
  const mat = new THREE.ShaderMaterial({
    uniforms: U,
    vertexShader: /* glsl */ `
      varying vec3 vN; varying vec3 vW;
      void main() {
        vN = normalize(mat3(modelMatrix) * normal);
        vec4 w = modelMatrix * vec4(position, 1.0);
        vW = w.xyz;
        gl_Position = projectionMatrix * viewMatrix * w;
      }`,
    fragmentShader: /* glsl */ `
      ${GLSL_UNI}
      ${GLSL_SKY}
      varying vec3 vN; varying vec3 vW;
      void main() {
        vec3 V = normalize(vW - cameraPosition);
        vec3 N = normalize(vN);
        float lit = max(dot(N, uSun), 0.0);
        float rimK = pow(clamp(1.0 - abs(dot(N, V)), 0.0, 1.0), 3.0) * pow(clamp(dot(V, uSun), 0.0, 1.0), 6.0);
        vec3 col = uInk * vec3(0.13, 0.15, 0.11) * (0.09 + 0.6 * lit) + uInk * vec3(1.0, 0.88, 0.72) * rimK * 0.4;
        col *= mix(1.0, 0.5, uDusk);
        gl_FragColor = vec4(airOver(col, vW), 1.0);
      }`,
  });
  return new THREE.Mesh(geo, mat);
}

/* ── the stubble: ≈ 50 k straight cut straws, ribbons ≥ 1.8 px wide, backlit by the low sun ── */
function makeStubble(U) {
  const rand = rng(1907);
  const base = [];
  const prop = [];
  const ROW = 15, STEP = 3.6;
  for (let x = -2400; x <= 2400; x += ROW)
    for (let z = -2600; z <= 2600; z += STEP) {
      const inBand = z > RZ1 - 12 && z < RZ0 + 6;
      const r = Math.hypot(x, z);
      const keep = inBand ? 0 : r < 450 ? 1 : r < 1100 ? 0.33 : 0.09;
      const u = rand();
      const v = rand();
      const w = rand();
      if (u > keep) continue;
      const bx = x + (v - 0.5) * 3.5;
      const bz = z + (w - 0.5) * 2.2;
      base.push(bx, 0, bz);
      prop.push(FIELD.stubble * (0.6 + 0.5 * rand()), rand() * TAU, 0.03 + 0.14 * rand(), rand());
    }
  const geo = new THREE.InstancedBufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute([0, -1, 0, 0, 1, 0, 0.5, -1, 0, 0.5, 1, 0, 1, -1, 0, 1, 1, 0], 3));
  geo.setIndex([0, 1, 2, 1, 3, 2, 2, 3, 4, 3, 5, 4]);
  geo.setAttribute("iBase", new THREE.InstancedBufferAttribute(new Float32Array(base), 3));
  geo.setAttribute("iProp", new THREE.InstancedBufferAttribute(new Float32Array(prop), 4));
  geo.instanceCount = base.length / 3;
  const mat = new THREE.ShaderMaterial({
    side: THREE.DoubleSide,
    uniforms: U,
    vertexShader: /* glsl */ `
      ${GLSL_UNI}
      uniform vec2 uRes; uniform float uTrample;
      attribute vec3 iBase; attribute vec4 iProp;
      varying float vS; varying vec3 vW;
      void main() {
        float s = position.x;
        float side = position.y;
        vec3 b = iBase;
        // trampled flat in the torn ground round the shell (while the plough's mark is there)
        vec2 q = (b.xz - vec2(-6.0, 8.0)) / vec2(75.0, 48.0);
        float flatK = uTrample * (1.0 - smoothstep(0.75, 1.0, length(q)));
        float h = iProp.x * mix(1.0, 0.32, flatK);
        // nothing against the lens (the camera stands in the stubble), nothing far (the soil's tone says it)
        float dc = distance(b, cameraPosition);
        h *= smoothstep(55.0, 110.0, dc) * (1.0 - smoothstep(2300.0, 3300.0, dc));
        if (uCut > 0.5 && b.z > uCutZ) h = 0.0;
        float th = mix(iProp.z, 0.55, flatK) + 0.025 * sin(uTime * 1.1 + iProp.w * 6.283 + b.x * 0.01);
        vec2 dd = vec2(cos(iProp.y), sin(iProp.y));
        vec3 tip = b + h * vec3(dd.x * sin(th), cos(th), dd.y * sin(th));
        vec3 wp = mix(b, tip, s);
        vec4 c0 = projectionMatrix * viewMatrix * vec4(wp, 1.0);
        vec4 cb = projectionMatrix * viewMatrix * vec4(b, 1.0);
        vec4 ct = projectionMatrix * viewMatrix * vec4(tip, 1.0);
        vec2 tg = (ct.xy / max(ct.w, 1e-3) - cb.xy / max(cb.w, 1e-3)) * uRes;
        float tl = length(tg);
        tg = tl > 1e-5 ? tg / tl : vec2(0.0, 1.0);
        float wpx = max(0.34 * projectionMatrix[1][1] * uRes.y * 0.5 / max(c0.w, 1e-3), 1.8) * mix(1.0, 0.75, s);
        c0.xy += vec2(-tg.y, tg.x) * side * wpx / uRes * c0.w;
        gl_Position = h > 0.01 ? c0 : vec4(2.0, 2.0, 2.0, 1.0);
        vS = s; vW = wp;
      }`,
    fragmentShader: /* glsl */ `
      ${GLSL_UNI}
      ${GLSL_SKY}
      varying float vS; varying vec3 vW;
      void main() {
        vec3 V = normalize(vW - cameraPosition);
        float back = pow(clamp(dot(V, uSun), 0.0, 1.0), 5.0);
        float k = (0.12 + 0.2 * vS) + 0.6 * back * (0.25 + 0.75 * vS);
        k *= mix(1.0, 0.45, uDusk);
        vec3 col = uInk * vec3(0.66, 0.53, 0.36) * k;
        gl_FragColor = vec4(airOver(col, vW), 1.0);
      }`,
  });
  mat.uniforms = { ...U, uRes: { value: new THREE.Vector2(BRAND.W, BRAND.H) }, uTrample: { value: 1 } };
  const mesh = new THREE.Mesh(geo, mat);
  mesh.frustumCulled = false;
  return mesh;
}

/** Instanced lumps (clods, chalk, stones) from a list of [x, y, z, size, seed], split by the cut plane. */
function makeLumps(list, mat, seed) {
  const unit = new THREE.DodecahedronGeometry(1, 0);
  const rand = rng(seed);
  const parts = [list.filter((l) => l[2] <= FIELD.cut.z), list.filter((l) => l[2] > FIELD.cut.z)];
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), p = new THREE.Vector3(), s = new THREE.Vector3();
  return parts.map((ls) => {
    const im = new THREE.InstancedMesh(unit, mat, Math.max(ls.length, 1));
    ls.forEach(([x, y, z, sz], i) => {
      e.set(rand() * TAU, rand() * TAU, rand() * TAU);
      q.setFromEuler(e);
      s.set(sz * (0.8 + 0.5 * rand()), sz * (0.32 + 0.3 * rand()), sz * (0.8 + 0.5 * rand()));
      p.set(x, y + s.y * 0.35, z);
      im.setMatrixAt(i, m4.compose(p, q, s));
    });
    im.count = ls.length;
    im.castShadow = true;
    im.receiveShadow = true;
    return im;
  });
}

/* ── a burst of earth (and fire): puffs as soft billboards, clods on ballistic paths — a pure function of k ── */
const PUFF_VS = /* glsl */ `
  uniform float uK, uH, uSpread, uSize, uScale;
  uniform vec3 uOrigin;
  attribute vec4 iA; attribute vec4 iB;
  varying vec2 vUv; varying float vK; varying float vLive; varying float vCore; varying float vSeed; varying float vH;
  void main() {
    float k = clamp((uK - iA.w) / max(1.0 - iA.w, 1e-3), 0.0, 1.0);
    float up = 1.0 - pow(1.0 - k, 3.0);
    float sag = smoothstep(0.55, 1.0, k) * 0.18 * iA.z;
    float out_ = 0.15 + 0.85 * k;
    vec3 c = uOrigin + vec3(iA.x * uSpread * out_, uH * iA.z * (up - sag), iA.y * uSpread * out_);
    float sz = uSize * uScale * iB.x * (0.3 + 1.0 * sqrt(k)) * step(0.0001, uK - iA.w);
    vec4 mv = viewMatrix * vec4(c, 1.0);
    float ang = iB.y * 6.283 + k * (iB.y - 0.5) * 2.0;
    vec2 q = mat2(cos(ang), -sin(ang), sin(ang), cos(ang)) * position.xy;
    mv.xy += q * sz;
    gl_Position = projectionMatrix * mv;
    vUv = position.xy; vK = k; vCore = iB.z; vSeed = iB.w;
    vLive = step(0.0001, uK - iA.w) * (1.0 - 0.85 * smoothstep(0.5, 1.0, k));
    vH = clamp((c.y - uOrigin.y) / max(uH, 1.0), 0.0, 1.0);
  }`;
function makeBurst(U, { seed, puffs, clods, height, spread, size, fire, dur, decay = 5, toward = [0.5, 0.866], vUp = [500, 1700] }) {
  const rand = rng(seed);
  const A = [], B = [];
  for (let i = 0; i < puffs; i++) {
    const surge = rand() < 0.28;
    const a = rand() * TAU;
    const rise = surge ? 0.03 + 0.12 * rand() : 0.25 + 0.75 * Math.pow(rand(), 0.7);
    const sp = surge ? 1.3 + 1.2 * rand() : (0.1 + 0.32 * rand()) * (0.4 + rise);
    const core = surge ? 0 : clamp01(1 - sp / 0.5) * (0.4 + 0.6 * rand());
    A.push(Math.cos(a) * sp, Math.sin(a) * sp, rise, rand() * 0.12);
    B.push((surge ? 0.8 : 0.6 + 0.8 * rand()) * (0.7 + 0.6 * rise), rand(), core, rand());
  }
  const geo = new THREE.InstancedBufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3));
  geo.setIndex([0, 1, 2, 0, 2, 3]);
  geo.setAttribute("iA", new THREE.InstancedBufferAttribute(new Float32Array(A), 4));
  geo.setAttribute("iB", new THREE.InstancedBufferAttribute(new Float32Array(B), 4));
  geo.instanceCount = puffs;
  const own = { uK: { value: 0 }, uH: { value: height }, uSpread: { value: spread }, uSize: { value: size }, uOrigin: { value: new THREE.Vector3() }, uFire: { value: fire }, uDecay: { value: decay } };
  const earth = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { ...U, ...own, uScale: { value: 1 } },
    vertexShader: PUFF_VS,
    fragmentShader: /* glsl */ `
      ${GLSL_UNI}
      ${GLSL_NOISE}
      uniform float uFire, uDecay;
      varying vec2 vUv; varying float vK; varying float vLive; varying float vCore; varying float vSeed; varying float vH;
      void main() {
        float r = length(vUv);
        float n = vnoise(vUv * 2.6 + vSeed * 31.0);
        float a = (1.0 - smoothstep(0.25, 1.0, r + (n - 0.5) * 0.55)) * vLive;
        if (a < 0.01) discard;
        float lit = 0.07 + 0.2 * (vUv.y * 0.5 + 0.5) + 0.07 * n;
        vec3 col = uInk * vec3(0.58, 0.43, 0.3) * lit * mix(1.0, 0.6, uDusk);
        float fire = uFire * exp(-vK * uDecay) * (1.0 - 0.8 * vH) * smoothstep(0.3, 0.8, vCore) * (1.0 - r * 0.7);
        col += uSignal * fire * (0.3 + 0.35 * n);
        gl_FragColor = vec4(col, a);
      }`,
  });
  const flame = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: { ...earth.uniforms, uScale: { value: 0.45 } },
    vertexShader: PUFF_VS,
    fragmentShader: /* glsl */ `
      ${GLSL_UNI}
      ${GLSL_NOISE}
      uniform float uFire, uDecay;
      varying vec2 vUv; varying float vK; varying float vLive; varying float vCore; varying float vSeed; varying float vH;
      void main() {
        float r = length(vUv);
        float n = vnoise(vUv * 3.0 + vSeed * 17.0);
        float f = 0.7 * uFire * smoothstep(0.3, 0.8, vCore) * exp(-vK * uDecay * 1.2) * (1.0 - smoothstep(0.1, 0.55, vH)) * exp(-r * r * 3.5) * (0.4 + 0.9 * n) * vLive;
        if (f < 0.003) discard;
        gl_FragColor = vec4(uSignal * f * 1.3, 1.0);
      }`,
  });
  const grp = new THREE.Group();
  const mEarth = new THREE.Mesh(geo, earth);
  const mFire = new THREE.Mesh(geo, flame);
  for (const m of [mEarth, mFire]) {
    m.frustumCulled = false;
    m.renderOrder = 6;
  }
  mFire.renderOrder = 7;
  grp.add(mEarth);
  if (fire > 0) grp.add(mFire);
  // the clods: thrown up and out (biased toward `toward`), they land and stay
  const C = new Float32Array(clods * 8);
  for (let i = 0; i < clods; i++) {
    const bias = rand() < 0.55;
    const a = bias ? Math.atan2(toward[1], toward[0]) + (rand() - 0.5) * 1.3 : rand() * TAU;
    const vh = (bias ? 0.35 : 0.15) * (vUp[0] + rand() * (vUp[1] - vUp[0])) * (0.4 + rand());
    C.set([Math.cos(a) * vh, vUp[0] + rand() * (vUp[1] - vUp[0]), Math.sin(a) * vh, (size / 12) * (0.25 + rand() * rand() * 1.2), rand() * 9 - 4.5, rand() * 9 - 4.5, rand() * 9 - 4.5, rand() * 0.1], i * 8);
  }
  const clodMat = solid(0x4a3a2c, { rough: 0.95, metal: 0 });
  clodMat.userData.finish = false;
  const cm = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(1, 0), clodMat, Math.max(clods, 1));
  cm.castShadow = true;
  cm.frustumCulled = false;
  grp.add(cm);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), p = new THREE.Vector3(), s = new THREE.Vector3();
  const G = -981;
  return {
    group: grp,
    uniforms: earth.uniforms,
    /** k: 0 → 1 over `dur` seconds; origin (x, y, z); floor: the ground's height. */
    set(k, ox, oy, oz, floor = 0) {
      grp.visible = k > 0 && k < 1.6;
      if (!grp.visible) return;
      own.uK.value = k;
      own.uOrigin.value.set(ox, oy, oz);
      for (let i = 0; i < clods; i++) {
        const o = i * 8;
        const tau = Math.max(k * dur - C[o + 7], 0);
        const vy = C[o + 1];
        // landing time: oy + vy t + G t²/2 = floor
        const disc = vy * vy - 2 * G * (oy - floor);
        const tl = (vy + Math.sqrt(Math.max(disc, 0))) / -G;
        const t = Math.min(tau, tl);
        p.set(ox + C[o] * t, oy + vy * t + 0.5 * G * t * t, oz + C[o + 2] * t);
        e.set(C[o + 4] * t, C[o + 5] * t, C[o + 6] * t);
        q.setFromEuler(e);
        const sz = tau > 0 ? C[o + 3] : 0.0001;
        s.set(sz, sz * 0.7, sz * 0.9);
        cm.setMatrixAt(i, m4.compose(p, q, s));
      }
      cm.instanceMatrix.needsUpdate = true;
    },
  };
}

/* ───────────────────────────────────────────────────────────── the set */

export function buildChamp() {
  const group = new THREE.Group();
  const field = new THREE.Group();
  const site = new THREE.Group();
  group.add(field, site);

  const U = {
    uTime: { value: 0 }, uTorn: { value: 1 }, uDusk: { value: 0 }, uCut: { value: 0 }, uCutZ: { value: FIELD.cut.z }, uSite: { value: 0 }, uEngine: { value: 0 },
    uInk: { value: new THREE.Color(BRAND.ink) }, uSignal: { value: new THREE.Color(BRAND.signal) }, uSun: { value: SUN0.clone() },
    uPocket: { value: new THREE.Vector3(0, -40, 8) },
  };

  /* the sky and the sun's light */
  group.add(makeSky(U));
  const sunLight = new THREE.DirectionalLight(0xffe4c4, 1.6);
  sunLight.position.copy(SUN0).multiplyScalar(10000);
  group.add(sunLight);

  /* the field: the ground, the furrows, the stubble, the hedges */
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(120000, 120000), soilMat(U, "BASE"));
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  const furrows = new THREE.Mesh(heightGrid(-NEAR_X, NEAR_X, 330, RZ1, RZ0, 220, ridgeH), soilMat(U, "TURNED", { rough: 0.72 }));
  furrows.receiveShadow = true;
  // the near ground round the shell: crumbs and clods in relief, for the key to shade (a flat plane reads as a floor)
  const patch = new THREE.Mesh(
    heightGrid(-160, 160, 210, RZ0 + 2, 170, 120, (x, z) => {
      const edge = sstep(0, 30, 160 - Math.abs(x)) * sstep(0, 26, z - RZ0) * sstep(0, 30, 170 - z);
      const lump = (u, v, sd) => Math.pow(noise2(u, v, sd), 2.2);
      const crumbs = 0.3 * lump(x / 1.4, z / 1.4, 81) + 0.35 * lump(x / 3.5, z / 3.5, 83) + 0.15 * noise2(x / 14, z / 14, 85);
      return crumbs * edge + 0.05 - 0.45 * (1 - edge);
    }),
    soilMat(U, "PATCH"),
  );
  patch.receiveShadow = true;
  const stubble = makeStubble(U);
  const hedges = makeHedges(U);
  field.add(ground, furrows, patch, stubble, hedges);

  /* the torn ground round the shell: the mound, the clods, the trail of the share; chalk lumps all over */
  const torn = new THREE.Group();
  const [mcx, mcz] = MOUND.c;
  const moundH = (x, z) => {
    const r = Math.hypot(x - mcx, z - mcz);
    if (r > MOUND.r) return -1;
    const dx = (x - mcx) / 19, dz = (z - mcz) / 15;
    const hump = 7.5 * Math.exp(-(dx * dx + dz * dz));
    const lip = 2.2 * Math.exp(-Math.pow((r - 30) / 8, 2));
    const lump = Math.pow(noise2(x / 1.8, z / 1.8, 43), 2) * 1.4 + Math.pow(noise2(x / 4.5, z / 4.5, 45), 2) * 1.6;
    return (hump + lip) * (0.75 + 0.5 * noise2(x / 6, z / 6, 41)) + lump * (1 - Math.pow(r / MOUND.r, 3)) - 0.6 - 1.2 * Math.pow(r / MOUND.r, 4);
  };
  const mound = new THREE.Mesh(heightDisc(mcx, mcz, 0, MOUND.r, 50, 150, (x, z) => moundH(x, z)), soilMat(U, "TURNED"));
  mound.receiveShadow = true;
  mound.castShadow = true;
  const clodMat = solid(0x45362a, { rough: 0.95, metal: 0 });
  clodMat.userData.finish = false;
  const chalkMat = solid(0xa49c8c, { rough: 0.9, metal: 0 });
  chalkMat.userData.finish = false;
  const rc = rng(5501);
  // the shell's axis in the ground plane (to keep clods from piercing it)
  const sy = FIELD_SHELL.yaw * DEG;
  const ax = [Math.sin(sy), Math.cos(sy)];
  const [bx0, , bz0] = FIELD_SHELL.base;
  const offAxis = (x, z) => {
    const t = Math.min(Math.max((x - bx0) * ax[0] + (z - bz0) * ax[1], 0), 30);
    return Math.hypot(x - bx0 - ax[0] * t, z - bz0 - ax[1] * t);
  };
  const clodList = [];
  for (let i = 0; i < 420 && clodList.length < 170; i++) {
    const a = rc() * TAU, r = Math.sqrt(rc());
    const x = -6 + Math.cos(a) * r * 52, z = -2 + Math.sin(a) * r * 40;
    const sz = 0.5 + 2.4 * rc() * rc();
    if (offAxis(x, z) < 4.5 + sz) continue;
    clodList.push([x, Math.max(moundH(x, z) - 0.3, 0), z, sz]);
  }
  for (let i = 0; i < 140; i++) clodList.push([16 + rc() * 520, 0, -30 + rc() * 34, 0.7 + 3 * rc() * rc()]); // the share's trail
  for (let i = 0; i < 900; i++) {
    const x = -150 + rc() * 300, z = RZ0 + 4 + rc() * 160, sz = 0.25 + 0.9 * rc() * rc();
    if (offAxis(x, z) > 4 + sz) clodList.push([x, Math.max(moundH(x, z) - 0.2, 0.1), z, sz]);
  }
  const chalkList = [];
  for (let i = 0; i < 520; i++) {
    const a = rc() * TAU, r = 20 + Math.pow(rc(), 1.6) * 1100;
    const x = Math.cos(a) * r, z = Math.sin(a) * r;
    const sz = 0.4 + 1.7 * rc() * rc();
    if (offAxis(x, z) < 5 + sz) continue;
    chalkList.push([x, z > RZ1 && z < RZ0 ? ridgeH(x, z) - 0.6 : 0, z, sz]);
  }
  const clods = makeLumps(clodList, clodMat, 61);
  const chalk = makeLumps(chalkList, chalkMat, 67);
  torn.add(mound, ...clods);
  field.add(torn, ...chalk);

  /* the engine: rings running out in the fine earth round the shell, a few grains that hop */
  const ripple = new THREE.Mesh(
    new THREE.RingGeometry(5, 48, 96, 6),
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: U,
      vertexShader: /* glsl */ `varying vec3 vW; void main() { vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
      fragmentShader: /* glsl */ `
        ${GLSL_UNI}
        varying vec3 vW;
        void main() {
          float r = length(vW.xz - vec2(-2.0, -1.0));
          float ph = r / 5.0 - uTime * 2.2;
          float ring = pow(0.5 + 0.5 * sin(ph * 6.2831853), 8.0);
          float fade = smoothstep(5.0, 10.0, r) * (1.0 - smoothstep(16.0, 32.0, r));
          gl_FragColor = vec4(uInk * ring * fade * 0.08 * uEngine, 1.0);
        }`,
    }),
  );
  ripple.rotation.x = -Math.PI / 2;
  ripple.position.set(-2, 0.9, -1);
  ripple.renderOrder = 3;
  const GRAINS = 28;
  const grainMat = solid(0x9a8c78, { rough: 0.9, metal: 0 });
  grainMat.userData.finish = false;
  const grains = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(1, 0), grainMat, GRAINS);
  const grainAt = new Float32Array(GRAINS * 4);
  for (let i = 0; i < GRAINS; i++) {
    let x, z;
    do {
      const a = rc() * TAU, r = 9 + rc() * 22;
      x = -2 + Math.cos(a) * r;
      z = -1 + Math.sin(a) * r;
    } while (offAxis(x, z) < 6);
    grainAt.set([x, z, 0.25 + 0.3 * rc(), rc() * TAU], i * 4);
  }
  torn.add(ripple, grains);

  /* the others: shells of every calibre, rusted, half out of the furrows — they rise out of the soil with `others` */
  const rustMat = solid(0xb06a3c, { rough: 0.85, metal: 0.2 });
  const others = [];
  const ro = rng(3303);
  const othersGrp = new THREE.Group();
  FIELD.others.forEach(([x, z], i) => {
    const sc = [1.9, 1.2, 2.2, 1.0, 1.6, 2.0, 1.3, 1.8, 2.2, 1.5, 1.1, 2.0][i % 12];
    const r = 3.75 * sc * 1.35;
    const m = new THREE.Mesh(shellGeo(r, ro() < 0.6), rustMat);
    m.castShadow = true;
    m.receiveShadow = true;
    const holder = new THREE.Group();
    holder.add(m);
    const pitch = (40 + ro() * 40) * DEG, yaw = ro() * TAU;
    holder.rotation.set(0, yaw, 0);
    m.rotation.set(pitch, 0, 0);
    const L = r * 8.5;
    const y0 = ((z > RZ1 && z < RZ0) ? ridgeH(x, z) : 0) - L * 0.15 * Math.cos(pitch);
    holder.position.set(x, y0, z);
    holder.userData = { y0, L, delay: (i % 6) * 0.06 };
    const ring = makeCrater(U, null); // the earth the shell has pushed up round it: a dark ring that finds it from above
    ring.visible = true;
    ring.position.set(x, y0 + L * 0.15 * Math.cos(pitch) - 0.3, z);
    ring.scale.set(L * 0.7, L * 0.35, L * 0.7);
    othersGrp.add(holder, ring);
    others.push(holder);
  });
  field.add(othersGrp);

  /* 1916: three shells fall obliquely and burst; craters; the hole our shell makes at the origin */
  const holeMat = new THREE.MeshBasicMaterial({ color: 0x0b0806 });
  const newMat = solid(0x4d5245, { rough: 0.6, metal: 0.3 });
  const falls = FIELD.fall.map(([x, z], i) => {
    const end = new THREE.Vector3(x, 0, z);
    const start = end.clone().add(new THREE.Vector3(-360 + i * 60, 720, -300 + i * 40));
    const dir = end.clone().sub(start).normalize();
    const m = new THREE.Mesh(shellGeo(3.75 * 1.6, true), newMat);
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
    m.visible = false;
    const burst = makeBurst(U, { seed: 900 + i, puffs: 60, clods: 18, height: 650, spread: 130, size: 105, fire: 2.2, dur: 0.6 * 1.6, decay: 11, vUp: [300, 900] });
    const crater = makeCrater(U, holeMat);
    crater.position.copy(end);
    crater.scale.setScalar(70);
    field.add(m, burst.group, crater);
    return { m, start, end, burst, crater, at: 0.22 + i * 0.2 };
  });
  const heroHole = makeCrater(U, holeMat);
  heroHole.position.set(-3, 0, -1);
  const heroSplash = makeBurst(U, { seed: 950, puffs: 12, clods: 14, height: 70, spread: 20, size: 9, fire: 0, dur: 0.9, vUp: [180, 420] });
  field.add(heroHole, heroSplash.group);

  /* the cut: the slice of earth at z = FIELD.cut.z */
  const slice = new THREE.Mesh(new THREE.PlaneGeometry(800, 175, 1, 1), soilMat(U, "SLICE", { rough: 0.95 }));
  slice.position.set(0, -87.5, FIELD.cut.z - 0.05);
  slice.receiveShadow = true;
  slice.visible = false;
  field.add(slice);

  /* the site: a bare plain to a flat horizon, a pit and its spoil, the charge and its wire, the blast */
  const spoilH = (x, z, r) => (r < 72 ? 1.2 : 8 * Math.exp(-Math.pow((r - 86) / 13, 2)) * (0.65 + 0.7 * noise2(x / 14, z / 14, 71)) + 1.4 * (noise2(x / 4, z / 4, 73) - 0.5) * Math.exp(-r / 300));
  const plain = new THREE.Mesh(heightDisc(0, 0, SITE.pit.r, 60000, 90, 160, spoilH, true), soilMat(U, "PLAIN"));
  plain.receiveShadow = true;
  const pitPts = [[0.5, -SITE.pit.depth], [36, -SITE.pit.depth + 0.6], [48, -38], [58, -25], [66, -9], [SITE.pit.r, 1.2]].map(([r, y]) => new THREE.Vector2(r, y));
  const pitGeo = new THREE.LatheGeometry(pitPts.map((v) => v), 64);
  {
    const pp = pitGeo.attributes.position;
    for (let i = 0; i < pp.count; i++) {
      const x = pp.getX(i), y = pp.getY(i), z = pp.getZ(i);
      const r = Math.hypot(x, z);
      if (r < 1 || y > 0.5) continue;
      const k = 1 + 0.07 * (noise2(x / 9 + y / 7, z / 9, 77) - 0.5);
      pp.setXYZ(i, x * k, y + 1.5 * (noise2(x / 6, z / 6, 79) - 0.5), z * k);
    }
    pitGeo.computeVertexNormals();
  }
  const pit = new THREE.Mesh(pitGeo, soilMat(U, "PIT"));
  pit.receiveShadow = true;
  const donorGrp = new THREE.Group();
  const donorMat = solid(0x2c2f33, { rough: 0.55, metal: 0.1 });
  const tapeMat = solid(0xb9b2a4, { rough: 0.8, metal: 0 });
  const block = new THREE.Mesh(box(10, 5.5, 6, 0.35), donorMat);
  const tape = new THREE.Mesh(box(1.4, 5.7, 6.2, 0.1), tapeMat);
  tape.position.x = 2.2;
  block.add(tape);
  block.castShadow = true;
  block.position.set(-3, -41.6, 6.9);
  block.rotation.set(0, 0.12, 0.08);
  const wireCurve = new THREE.CatmullRomCurve3(
    [[2, -41, 8], [14, -43.6, 20], [24, -41.5, 33], [33, -26, 47], [39, -5, 55], [45, 8, 63], [60, 3.6, 82], [80, 1.9, 108], [140, 1.6, 190], [320, 2, 420], [900, 1.4, 1150], [2600, 1.2, 3300]].map((a) => new THREE.Vector3(...a)),
  );
  const wireGeo = new THREE.TubeGeometry(wireCurve, 600, 0.38, 6, false);
  const wire = new THREE.Mesh(wireGeo, solid(0xc9c2b4, { rough: 0.6, metal: 0 }));
  wire.castShadow = true;
  const wireCount = wireGeo.index.count;
  donorGrp.add(block, wire);
  const blast = makeBurst(U, { seed: 4242, puffs: 240, clods: 80, height: 1500, spread: 330, size: 175, fire: 5, dur: 2.5, decay: 3.2, vUp: [700, 1750] });
  const flashMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: { ...U, uF: { value: 0 } },
    vertexShader: /* glsl */ `varying vec2 vUv; void main() { vUv = position.xy; vec4 mv = modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0); mv.xy += position.xy * 1300.0; gl_Position = projectionMatrix * mv; }`,
    fragmentShader: /* glsl */ `${GLSL_UNI} uniform float uF; varying vec2 vUv;
      void main() { float r = length(vUv); float f = uF * (exp(-r * r * 30.0) * 2.2 + exp(-r * 5.0) * 0.6) * (1.0 - smoothstep(0.8, 1.0, r));
        gl_FragColor = vec4(mix(uSignal, uInk, exp(-r * 9.0)) * f, 1.0); }`,
  });
  const flash = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), flashMat);
  flash.position.set(0, 60, 0);
  flash.frustumCulled = false;
  flash.renderOrder = 8;
  const fireLight = new THREE.PointLight(BRAND.signal, 0, 0, 2);
  fireLight.position.set(0, 160, 0);
  site.add(plain, pit, donorGrp, blast.group, flash, fireLight);

  const A = {
    sun: anchor(group, SUN0.x * 30000, SUN0.y * 30000, SUN0.z * 30000),
    edge: anchor(field, SUN0.x * FIELD.edge, 300, SUN0.z * FIELD.edge),
    pit: anchor(site, 0, -20, 0),
    fall: anchor(field, 0, 0, 0),
    steeple: anchor(field, Math.cos(STEEPLE_AZ) * FIELD.far, FIELD.far * Math.tan(2.6 * DEG), Math.sin(STEEPLE_AZ) * FIELD.far),
  };

  // the shell's axis crosses the cut plane at s* (for the pocket in the slice)
  const sp = FIELD_SHELL.pitch * DEG;
  const sStar = (FIELD.cut.z - FIELD_SHELL.base[2]) / Math.max(Math.sin(sp) * Math.cos(sy), 1e-3);
  const pocketX = FIELD_SHELL.base[0] + sStar * Math.sin(sp) * Math.sin(sy);
  const pocketY0 = FIELD_SHELL.base[1] + sStar * Math.cos(sp);
  const m4 = new THREE.Matrix4(), q0 = new THREE.Quaternion(), p0 = new THREE.Vector3(), s0 = new THREE.Vector3();

  const dress = dressChamp(); group.add(dress.group);
  return {
    group, A,
    update(P, time, px) {
      const atSite = P.site >= 0.5;
      const dusk = atSite ? 0 : P.dusk;
      const sink = P.sink ?? 0;
      field.visible = !atSite;
      site.visible = atSite;
      U.uTime.value = time;
      dress.update(P, time, px);
      U.uSite.value = atSite ? 1 : 0;
      U.uDusk.value = dusk;
      U.uEngine.value = atSite ? 0 : P.engine;
      // the sun: lower and warmer at dusk
      const el = SUN_EL + (SUN_EL_DUSK - SUN_EL) * dusk;
      const sun = U.uSun.value.set(Math.cos(SUN_AZ) * Math.cos(el), Math.sin(el), Math.sin(SUN_AZ) * Math.cos(el));
      sunLight.position.copy(sun).multiplyScalar(10000);
      sunLight.intensity = 1.6 * (1 - 0.35 * dusk);
      sunLight.color.setRGB(1, 0.89 - 0.1 * dusk, 0.77 - 0.17 * dusk);

      // the cut: the near half of the ground goes
      const cutOn = !atSite && P.cut >= 0.5;
      U.uCut.value = cutOn ? 1 : 0;
      slice.visible = cutOn;
      clods[1].visible = chalk[1].visible = !cutOn;
      U.uPocket.value.set(pocketX, pocketY0 - sink, 9);

      // the plough's mark (present day, the shell not yet buried)
      const marked = dusk < 0.5 && sink < 20;
      torn.visible = marked;
      stubble.material.uniforms.uTrample.value = marked ? 1 : 0;
      U.uTorn.value = marked ? 1 : 0;
      ripple.visible = marked && P.engine > 0.01;
      grains.visible = ripple.visible;
      if (grains.visible) {
        for (let i = 0; i < GRAINS; i++) {
          const o = i * 4;
          const hop = Math.pow(Math.abs(Math.sin(time * TAU * (5 + (i % 4)) + grainAt[o + 3])), 3) * 0.45 * P.engine;
          s0.setScalar(grainAt[o + 2]);
          p0.set(grainAt[o], grainAt[o + 2] * 0.5 + hop, grainAt[o + 1]);
          q0.set(0, Math.sin(grainAt[o + 3]), 0, Math.cos(grainAt[o + 3]));
          grains.setMatrixAt(i, m4.compose(p0, q0, s0));
        }
        grains.instanceMatrix.needsUpdate = true;
      }

      // the others rise out of the soil
      othersGrp.visible = P.others > 0.01;
      if (othersGrp.visible)
        for (let i = 0; i < others.length; i++) {
          const h = others[i];
          const k = sstep(0, 1, (P.others - h.userData.delay) / 0.6);
          h.position.y = h.userData.y0 - (1 - k) * h.userData.L;
        }

      // 1916: three shells fall and burst; our shell's hole opens, then the earth closes over it
      for (let i = 0; i < falls.length; i++) {
        const f = falls[i];
        const tFly = (P.fall - (f.at - 0.12)) / 0.12;
        f.m.visible = !atSite && P.fall > 0 && tFly >= 0 && tFly < 1;
        if (f.m.visible) f.m.position.lerpVectors(f.start, f.end, tFly);
        const kb = (P.fall - f.at) / 0.6;
        f.burst.set(atSite || P.fall <= 0 ? 0 : kb, f.end.x, 0, f.end.z);
        f.crater.visible = !atSite && kb > 0;
        if (f.crater.visible) f.crater.scale.setScalar(70 * sstep(0, 0.12, kb));
      }
      const inHole = !atSite && dusk >= 0.5 && sink > -6;
      const close = 1 - sstep(20, 40, sink);
      heroHole.visible = inHole && close > 0.01;
      if (heroHole.visible) heroHole.scale.setScalar(34 * close * sstep(-6, 2, sink));
      heroSplash.set(inHole ? (sink + 6) / 28 : 0, -3, 0, -1);

      // the site: the démineurs' charge and its wire; the blast
      donorGrp.visible = atSite && P.donor > 0.01;
      if (donorGrp.visible) {
        block.scale.setScalar(sstep(0, 0.35, P.donor) * (P.blast > 0.002 ? 0 : 1) + 1e-4);
        wireGeo.setDrawRange(0, Math.floor((wireCount / 36) * sstep(0.25, 1, P.donor)) * 36);
      }
      const kb = atSite ? P.blast : 0;
      blast.set(kb, -2, -30, 0, 0);
      const fl = kb > 0 ? Math.exp(-kb * 38) : 0;
      flashMat.uniforms.uF.value = fl;
      flash.visible = fl > 0.004;
      fireLight.intensity = kb > 0 ? 9e5 * (0.85 * Math.exp(-kb * 30) + 0.4 * Math.exp(-kb * 5)) * (1 - sstep(0.7, 1, kb)) : 0;
    },
  };
}
