// DOSSIER 066 — Pneus hiver : THE TYRE (the system, solid). Brief: docs/066-decors.md › pneu.js; journal:
// docs/journal/066-pneu.md.
//
//   buildTyre() → { root, A, parts, update(P, time, px) }
//     root    added by world.js to the bench at its origin — the BENCH frame (plan.js): the contact point at the origin,
//             the tyre's centre at y = TYRE.r, its axle along x, its outer sidewall (the mark) facing −x
//     A       anchors (Object3D): centre, tread (the band's top), patch (the bottom of the band, on the snow), sipe (a
//             sipe in the patch, on the mid-plane), mark (the pictogram's centre on the sidewall), rim, disc, caliper,
//             twin (the twin's mark place), carcass (the risen carcass, exploded)
//     parts   { carcass, flankOut, flankIn, tread, rim, disc, caliper, twin } — each with ITS OWN materials
//   update  sixteen times a frame, nothing allocated. P is the world's state; this file reads ONLY:
//             tyre explode litTread rim rolled clamp press sipes hug lean cutaway frame mark twin
//
// HOW IT IS MADE. Every rubber piece is a lathe (the band under the blocks, the two sidewalls, the carcass and its
// belt) or the blocks themselves; all of them share one vertex program that knows the state of the contact patch:
//   · rolling: `rolled` turns the tyre by −100·rolled / r about x (its bottom moves +z, as the snow does: contact.js
//     slides its bumps by bumpAt(x, z − 100·rolled));
//   · `press`: the centre comes down and the bottom is flattened on a plane over PATCH.l (the sidewalls bulge), so that
//     the blocks rest on the bumps' tops of the crushed snow (contact.js: snow at bumpAt − CRUSH.depth·press);
//   · the blocks are 66 × 5 × 4 SLICES (each block cut by TREAD.sipes zig-zag sipes) drawn as one instanced box: the
//     vertex program bends them onto the tyre, shears them into the directional V of a winter tread, and — only for
//     the blocks in the contact patch — fans the slices apart (`sipes`: the sipes open, their walls veille), lies them
//     down toward +z (`lean`) and lowers their rubber into every bump (`hug`, plan.js's bumpAt in GLSL, the same
//     formula contact.js draws the snow with);
//   · `cutaway`: a plane sweeps from the outer sidewall to the mid-plane (x = 0) and everything on its −x side is
//     discarded; the inside of each closed solid, seen through the cut, is painted as its section (three greys: the
//     band's rubber, the belt, the carcass) and lit as a face turned toward −x; the cut's contour is an ink line.
// The rim, the disc and the caliper are plain solids (metal ≤ 0.5); the twin (summer) is a plain lathe, smooth flank,
// four longitudinal grooves, no sipe, a signal line round its flank.
import * as THREE from "three";
import { BRAND } from "@kit/brand.js";
import { solid, glow, setGlow, lathe, box, plate, mergeGeometries, fatLine, anchor, makePart, addMesh, setPartOpacity } from "@kit/build3d.js";
import { TYRE, TREAD, SIPE, PATCH, EXPLODE, DISC, CALIPER, MARK, TWIN, BUMP, CRUSH } from "./plan.js";

const DEG = Math.PI / 180;
const clamp01 = (x) => Math.min(1, Math.max(0, x));
const ease = (u) => (u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2);
const f = (n) => (Number.isInteger(n) ? n.toFixed(1) : String(+n.toFixed(6)));

/* ─────────────────────────────── dimensions (cm) ─────────────────────────────── */
const RT = TYRE.r; // the blocks' top
const HB = TREAD.block.h; // a block's height (the tread's depth)
const RB = RT - HB; // the band's floor (the grooves' bottom)
const BW = TREAD.block.w; // a block across (x)
const BL = TREAD.block.l; // a block along the travel
const NS = TREAD.sipes + 1; // slices per block
const SLP = BL / NS; // slice pitch
const SL = SLP - SIPE.w; // a slice's own length (the closed sipe between two)
const ROWS = Array.from({ length: TREAD.rows }, (_, k) => (k - (TREAD.rows - 1) / 2) * (BW + TREAD.grooveC));
const PITCH = (2 * Math.PI * RT) / TREAD.pitches;
const KAPPA = 0.32; // the directional V: a transverse groove runs along s = κ·|x|
const ZSEG = 6; // zig-zag segments across a block
const SAG = RT - Math.sqrt(RT * RT - (PATCH.l / 2) ** 2); // how far the round bottom is flattened for a PATCH.l chord
const LEAN = 0.45; // how far a block's face is sheared toward +z at `lean` 1
/** The exploded view slides along the axle (coaxial rings cannot rise out of one another): the band stays on the
 *  snow, the outer sidewall goes −x, the carcass and the inner sidewall +x, all rise by EXPLODE.rise. */
const SLIDE = { out: -(11 + EXPLODE.part), carcass: 25, in: 25 + 11 + EXPLODE.part };

/** The sidewall's outer face: its half-width (x) at radius ρ — bulged, a rim protector over the bead, a fine frieze. */
const flankX = (rho, frieze = 1) => {
  const t = clamp01((rho - 24.6) / (33.0 - 24.6));
  return 10.45 + 1.3 * Math.pow(Math.sin(Math.PI * t), 0.7) + 0.38 * Math.exp(-(((rho - 25.75) / 0.42) ** 2)) + frieze * 0.14 * Math.exp(-(((rho - 31.7) / 0.16) ** 2));
};
const span = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n);
/** A closed profile ([ρ, a] points, a along the axle) turned about the axle (x), counter-clockwise so it faces out. */
function ccw(profile) {
  let area = 0;
  for (let i = 0; i < profile.length; i++) {
    const [r0, a0] = profile[i];
    const [r1, a1] = profile[(i + 1) % profile.length];
    area += r0 * a1 - r1 * a0;
  }
  const pts = area < 0 ? [...profile].reverse() : profile;
  return [...pts, pts[0]];
}
/** A closed profile turned about its own y (a metal part: the mesh is turned onto the axle, its machining stays round). */
const turned = (profile, segments, o) => lathe(ccw(profile), segments, o);
function ring(profile, segments = 160, o = {}) {
  return lathe(ccw(profile), segments, o).rotateZ(-Math.PI / 2);
}

/* ─────────────────────────────── the shared programs ─────────────────────────────── */
/** The section's raking light (contact.js lights the snow's section with the same): a source along the low sun's
 *  way (lieu.js SUN, az −45, a few degrees up), close to the cut, low over the snow — the light comes in from the
 *  right of the section seen from the cut side, skims the snow, dies away to the left and up into the tyre. `cap`:
 *  a face of the section (normal −x); otherwise a surface behind the cut, darker the deeper it lies. */
export const RAKE = { src: [-8, 1.4, 6], ref: [0, 0.5, -2], up: 0.7, fall: 2.2, deep: 5 };
export const RAKE_GLSL = /* glsl */ `
float sdRake(vec3 p, float cap) {
  vec3 S = vec3(${RAKE.src.map(f).join(", ")});
  vec3 R = vec3(${RAKE.ref.map(f).join(", ")});
  vec3 L = S - vec3(0.0, p.yz); vec3 L0 = S - R;
  float raw = (-L.x / length(L)) / dot(L, L);
  float ref = (-L0.x / length(L0)) / dot(L0, L0);
  float g = raw / ref;
  g *= exp(-max(p.y - ${f(RAKE.up)}, 0.0) / ${f(RAKE.fall)}); // up into the tyre, away from the snow's bounce
  g *= mix(exp(-max(p.x, 0.0) / ${f(RAKE.deep)}), 1.0, cap); // deep behind the cut: only the light through it
  return clamp(g, mix(0.08, 0.25, cap), 2.4);
}
vec3 sdTint(float g) { return mix(vec3(0.86, 0.92, 1.0), vec3(1.04, 1.0, 0.93), smoothstep(0.3, 1.4, g)); }
`;
const ink = new THREE.Color(BRAND.ink);
const veille = new THREE.Color(BRAND.veille);
const U = {
  uSpin: { value: 0 }, // the tyre's turn about x (rad)
  uPlane: { value: -RT }, // the flattening plane, in the centre's frame
  uCut: { value: -1e4 }, // the section plane (x, bench frame): −x of it is discarded
  uCutOn: { value: 0 },
  uRootX: { value: 0 },
  uRoot: { value: new THREE.Vector3() }, // the root's world position: vSdP is in the bench frame
  uSipes: { value: 0 },
  uLean: { value: 0 },
  uHug: { value: 0 },
  uLit: { value: 0 },
  uRoll: { value: 0 }, // 100·rolled: the snow's slide (cm)
  uInk: { value: ink },
  uVeille: { value: veille },
};

const COMMON_V = /* glsl */ `
uniform float uSpin; uniform float uPlane; uniform float uRootX; uniform vec3 uRoot;
varying float vSdCut; varying vec3 vSdP; varying float vSdRho;
float sdPush(vec3 q) { // how far a point of the bottom is pushed up onto the plane (cm)
  float zz = clamp(q.z, ${f(-RT + 0.01)}, ${f(RT - 0.01)});
  float yout = -sqrt(max(${f(RT * RT)} - zz * zz, 0.0));
  return max(uPlane - yout, 0.0) * step(q.y, 0.0);
}
`;
const COMMON_F = /* glsl */ `
uniform float uCut; uniform float uCutOn; uniform vec3 uCap; uniform vec3 uInk; uniform float uInner;
varying float vSdCut; varying vec3 vSdP; varying float vSdRho;
${RAKE_GLSL}
`;
// the section's light: the low sun rakes in from the right, the light dies away from it and up into the tyre
const RAKE_F = /* glsl */ `#include <lights_fragment_end>
  // the section's faces, and the inside of the tyre seen through it (a face toward the cavity: under the carcass's
  // outer radius); the outer faces keep the sun
  if (uCutOn > 0.5 && (!gl_FrontFacing || vSdRho < 32.1)) {
    float sdG = sdRake(vSdP, gl_FrontFacing ? 0.0 : 1.0);
    vec3 sdT = sdTint(sdG);
    reflectedLight.directDiffuse *= sdG * sdT;
    reflectedLight.directSpecular *= sdG * sdT;
    reflectedLight.indirectDiffuse *= (0.25 + 0.75 * min(sdG, 1.0)) * sdT;
    reflectedLight.indirectSpecular *= 0.6 * min(sdG, 1.0);
  }`;
const CUT_F = /* glsl */ `#include <clipping_planes_fragment>
  if (vSdCut < uCut) discard;
  // a layer's face lying on the next layer's (band on belt, belt on carcass): seen through the cut, they fight
  if (uCutOn > 0.5 && gl_FrontFacing && vSdRho < uInner) discard;`;
const CAP_NORMAL = /* glsl */ `#include <normal_fragment_maps>
  if (uCutOn > 0.5 && !gl_FrontFacing) normal = normalize((viewMatrix * vec4(-1.0, 0.0, 0.0, 0.0)).xyz);`;
const CONTOUR = /* glsl */ `
  float sdFw = max(fwidth(vSdCut), 1e-4);
  if (uCutOn > 0.5 && gl_FrontFacing) {
    totalEmissiveRadiance += uInk * 0.55 * (1.0 - smoothstep(sdFw * 0.8, sdFw * 2.2, vSdCut - uCut));
  }`;

// a lathe's rubber: turned with the tyre (uSpin), flattened on the patch, the sidewalls bulging over it
const LATHE_V = /* glsl */ `#include <begin_vertex>
  {
    float ca = cos(uSpin); float sa = sin(uSpin);
    vec3 q = vec3(transformed.x, transformed.y * ca - transformed.z * sa, transformed.y * sa + transformed.z * ca);
    float rho = length(q.yz);
    vSdRho = rho;
    float d = sdPush(q);
    q.y += d * smoothstep(25.0, 33.0, rho);
    float e = (rho - 29.0) / 2.6;
    q.x += sign(q.x) * d * 0.9 * exp(-e * e) * smoothstep(8.0, 10.5, abs(q.x));
    transformed = vec3(q.x, q.y * ca + q.z * sa, -q.y * sa + q.z * ca);
  }
  vSdP = (modelMatrix * vec4(transformed, 1.0)).xyz - uRoot;
  vSdCut = vSdP.x + uRoot.x - uRootX;`;

// the blocks: one box per slice, placed by its instance (row x, arc position s0, slice index)
const TREAD_V_HEAD = /* glsl */ `
attribute vec4 iA;
uniform float uSipes; uniform float uLean; uniform float uHug; uniform float uRoll;
varying vec3 vSdLoc; varying float vSdSl; varying float vSdW;
float sdBump(vec2 p) { // plan.js bumpAt, the same formula (contact.js draws the snow with it)
  float k = 6.2831853 / ${f(BUMP.len)};
  float h = sin(k * p.x * 0.83 + 0.7) * sin(k * p.y) + 0.6 * sin(k * 1.7 * p.y + 1.9 + 0.4 * sin(k * 0.5 * p.x)) + 0.35 * sin(k * 2.9 * (p.x + p.y) + 0.3);
  return ${f(BUMP.amp)} * (0.5 + h / 3.9);
}
`;
const TREAD_V_NORMAL = /* glsl */ `#include <beginnormal_vertex>
  vec3 sdP;
  {
    float lx = position.x; float ls = position.y; float h = position.z;
    float sl = iA.z;
    float u = (lx + ${f(BW / 2)}) / ${f(BW / ZSEG)};
    float zig = (1.0 - 2.0 * abs(mod(u, 2.0) - 1.0)) * ${f(SIPE.zig / 2)};
    float wz = sl < 0.5 ? clamp((ls + ${f(SL / 2)}) / ${f(SL)}, 0.0, 1.0) : (sl > ${f(NS - 1.5)} ? clamp((${f(SL / 2)} - ls) / ${f(SL)}, 0.0, 1.0) : 1.0);
    float x = iA.x + lx;
    float sc = iA.y + ${f(KAPPA)} * abs(iA.x);
    float phic = mod(sc / ${f(RT)} - uSpin + 3.14159265, 6.2831853) - 3.14159265;
    float w = 1.0 - smoothstep(${f(PATCH.half * 0.5 * DEG)}, ${f((PATCH.half + 10) * DEG)}, abs(phic));
    float hh = h / ${f(HB)};
    float s = iA.y + (sl - ${f((NS - 1) / 2)}) * ${f(SLP)} + ls + zig * wz + ${f(KAPPA)} * abs(x);
    s += (sl - ${f((NS - 1) / 2)}) * uSipes * ${f(SIPE.open)} * w * hh;
    s += uLean * w * ${f(LEAN)} * hh;
    float phi = s / ${f(RT)} - uSpin;
    float cp = cos(phi); float sp = sin(phi);
    float rho = ${f(RB)} + h;
    vec3 q = vec3(x, -rho * cp, rho * sp);
    float d = sdPush(q);
    q.y += d;
    if (uHug > 0.0) q.y += uHug * smoothstep(0.02, 0.3, d) * (sdBump(vec2(q.x, q.z - uRoll)) - ${f(BUMP.amp)}) * hh * hh;
    sdP = q;
    objectNormal = normal.x * vec3(1.0, 0.0, 0.0) + normal.y * vec3(0.0, sp, cp) + normal.z * vec3(0.0, -cp, sp);
    vSdLoc = vec3(lx, ls, hh); vSdSl = sl; vSdW = w; vSdRho = rho;
  }`;
const TREAD_V_POS = /* glsl */ `#include <begin_vertex>
  transformed = sdP;
  vSdP = (modelMatrix * vec4(transformed, 1.0)).xyz - uRoot;
  vSdCut = vSdP.x + uRoot.x - uRootX;`;
const TREAD_F_HEAD = /* glsl */ `
uniform float uSipes; uniform float uLit; uniform vec3 uVeille; uniform vec3 uTop;
varying vec3 vSdLoc; varying float vSdSl; varying float vSdW;
`;
// the block's top lighter than its sides; its outline an ink line, its sipes dark slits that open veille
const TREAD_F_COLOR = /* glsl */ `#include <color_fragment>
  if (uCutOn > 0.5 && vSdLoc.z < 0.1) discard; // a block's foot lies in the band's face: seen through the cut, they fight
  float sdTop = step(0.995, vSdLoc.z);
  bool sdInner = vSdLoc.y < 0.0 ? vSdSl > 0.5 : vSdSl < ${f(NS - 1.5)};
  float sdFz = max(fwidth(vSdLoc.y), 1e-4);
  float sdFx = max(fwidth(vSdLoc.x), 1e-4);
  float sdDz = ${f(SL / 2)} - abs(vSdLoc.y);
  float sdLz = 1.0 - smoothstep(sdFz * 0.7, sdFz * 1.9, sdDz);
  float sdLx = 1.0 - smoothstep(sdFx * 0.7, sdFx * 1.9, ${f(BW / 2)} - abs(vSdLoc.x));
  float sdOpen = uSipes * vSdW;
  float sdSipeL = (sdInner ? sdLz : 0.0) * (1.0 - smoothstep(0.08, 0.16, sdFz)) * sdTop;
  float sdBlockL = max(sdLx, sdInner ? 0.0 : sdLz) * (1.0 - smoothstep(0.3, 0.55, sdFz)) * sdTop;
  diffuseColor.rgb = mix(diffuseColor.rgb, uTop * (1.0 + 0.45 * uLit), sdTop); // named, the tops catch the key light
  diffuseColor.rgb *= 1.0 - 0.8 * sdSipeL * (1.0 - sdOpen);
  if (uCutOn > 0.5 && !gl_FrontFacing) {
    // a slice in section: its edge toward the sun (+z) catches the raking light, the far edge sinks into a crease,
    // and the rubber lightens toward the snow it stands on (the snow's bounce)
    float sdE = vSdLoc.y / ${f(SL / 2)};
    diffuseColor.rgb = uCap * (1.0 + 1.1 * smoothstep(0.7, 0.97, sdE)) * (1.0 - 0.45 * (1.0 - smoothstep(-0.97, -0.75, sdE)));
    diffuseColor.rgb *= mix(0.8, 1.2, vSdLoc.z);
  }`;
const TREAD_F_EMISSIVE = /* glsl */ `#include <emissivemap_fragment>
  if (uCutOn > 0.5 && !gl_FrontFacing) {
    // the section seen through the far end of a slice: its sipe's lips light up as the sipe opens
    float sdEdge = (sdInner ? 1.0 - smoothstep(0.02, 0.06, sdDz) : 0.0) * step(${f(BW / 2 - 0.01)}, abs(vSdLoc.x));
    totalEmissiveRadiance += uVeille * 1.4 * sdOpen * sdEdge;
  } else {
    float sdNear = uCutOn > 0.5 ? 1.0 - smoothstep(${f(BW / 2 + 0.1)}, ${f(BW / 2 + 0.8)}, vSdCut - uCut) : 1.0;
    sdOpen *= sdNear;
    float sdWall = (sdInner ? step(${f(SL / 2 - 0.004)}, abs(vSdLoc.y)) : 0.0) * (1.0 - sdTop);
    // a shoulder block seen from the side: the lips of its sipes on its end face, veille as they open
    float sdLip = (sdInner ? 1.0 - smoothstep(0.02, 0.07, sdDz) : 0.0) * step(${f(BW / 2 - 0.01)}, abs(vSdLoc.x)) * (1.0 - sdTop);
    totalEmissiveRadiance += uVeille * 1.4 * sdOpen * sdLip;
    totalEmissiveRadiance += uInk * sdBlockL * (0.12 + 0.22 * uLit); // lit (named): a fine ink outline, never green
    totalEmissiveRadiance += uVeille * (1.7 * sdOpen * sdSipeL + 0.6 * sdOpen * sdWall);
    totalEmissiveRadiance += uVeille * sdTop * 0.2 * sdOpen;
  }`;

const CUT_MATS = new Set(); // the materials whose side flips to double while the section is on
/** A rubber of the hero: the shared program, its own section colour. */
function rubber(color, cap, o = {}) {
  const mat = solid(color, { rough: o.rough ?? 0.72, metal: 0, env: o.env ?? 0.8 });
  mat.userData.finish = false; // no machining grain on rubber
  const capColor = new THREE.Color(cap);
  const tread = !!o.tread;
  const top = new THREE.Color(o.top ?? color);
  mat.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, U, { uCap: { value: capColor }, uTop: { value: top }, uInner: { value: o.inner ?? 0 } });
    let v = COMMON_V + (tread ? TREAD_V_HEAD : "") + shader.vertexShader;
    if (tread) v = v.replace("#include <beginnormal_vertex>", TREAD_V_NORMAL).replace("#include <begin_vertex>", TREAD_V_POS);
    else v = v.replace("#include <begin_vertex>", LATHE_V);
    shader.vertexShader = v;
    let fr = COMMON_F + (tread ? TREAD_F_HEAD : "") + shader.fragmentShader;
    fr = fr.replace("#include <clipping_planes_fragment>", CUT_F).replace("#include <normal_fragment_maps>", CAP_NORMAL).replace("#include <lights_fragment_end>", RAKE_F);
    if (tread) fr = fr.replace("#include <color_fragment>", TREAD_F_COLOR).replace("#include <emissivemap_fragment>", TREAD_F_EMISSIVE + CONTOUR);
    else fr = fr.replace("#include <color_fragment>", "#include <color_fragment>\n  if (uCutOn > 0.5 && !gl_FrontFacing) diffuseColor.rgb = uCap;").replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>" + CONTOUR);
    shader.fragmentShader = fr;
  };
  mat.customProgramCacheKey = () => (tread ? "sd066-tread" : "sd066-lathe");
  CUT_MATS.add(mat);
  return mat;
}

/** Map a flat piece drawn in (u along the sidewall, v outward along the radius, w its relief) onto the outer
 *  sidewall: centred at radius `rad`, `at` radians from the top toward the front (−z), raised by `lift`. */
function onFlank(geo, rad, at, lift = 0) {
  const p = geo.attributes.position;
  const ry = Math.sin(at), rz = Math.cos(at); // the sidewall's "right", seen from −x
  const uy = Math.cos(at), uz = -Math.sin(at); // its "up" (outward)
  const cy = rad * uy, cz = rad * uz;
  for (let i = 0; i < p.count; i++) {
    const u = p.getX(i), v = p.getY(i), w = p.getZ(i);
    const y = cy + u * ry + v * uy;
    const z = cz + u * rz + v * uz;
    p.setXYZ(i, -(flankX(Math.hypot(y, z)) + lift + w), y, z);
  }
  p.needsUpdate = true;
  geo.computeVertexNormals();
  return geo;
}

/** A polygon drawn in by `t` (mitred), for the mountain's outline stroke. */
function inset(poly, t) {
  const n = poly.length;
  let area = 0;
  for (let i = 0; i < n; i++) area += poly[i][0] * poly[(i + 1) % n][1] - poly[(i + 1) % n][0] * poly[i][1];
  const s = area > 0 ? 1 : -1;
  const lines = poly.map((a, i) => {
    const b = poly[(i + 1) % n];
    const dx = b[0] - a[0], dy = b[1] - a[1];
    const l = Math.hypot(dx, dy);
    const nx = (-dy / l) * s, ny = (dx / l) * s; // inward normal
    return { p: [a[0] + nx * t, a[1] + ny * t], d: [dx, dy] };
  });
  return lines.map((L1, i) => {
    const L0 = lines[(i - 1 + n) % n];
    const den = L0.d[0] * L1.d[1] - L0.d[1] * L1.d[0];
    if (Math.abs(den) < 1e-9) return L1.p;
    const k = ((L1.p[0] - L0.p[0]) * L1.d[1] - (L1.p[1] - L0.p[1]) * L1.d[0]) / den;
    return [L0.p[0] + L0.d[0] * k, L0.p[1] + L0.d[1] * k];
  });
}

/** The pictogram (generic: no brand, no text): a three-peak mountain drawn as a raised outline, a six-armed snowflake
 *  inside it. Flat, in (u, v, w) — size S is its height. */
function pictogram(S) {
  const m = [
    [-0.52, -0.42], [-0.3, 0.06], [-0.17, -0.1], [0.02, 0.42], [0.2, 0.02], [0.31, 0.16], [0.52, -0.42],
  ].map(([u, v]) => [u * S, v * S]);
  const shape = new THREE.Shape(m.map(([u, v]) => new THREE.Vector2(u, v)));
  shape.holes.push(new THREE.Path(inset(m, 0.055 * S).reverse().map(([u, v]) => new THREE.Vector2(u, v))));
  const pieces = [plate(shape, 0.22, { bevel: 0.05, round: 1 })];
  const c = [0.01 * S, -0.12 * S];
  const arm = 0.235 * S, wArm = 0.075 * S;
  for (let k = 0; k < 3; k++) {
    const a = (k * Math.PI) / 3 + Math.PI / 2;
    const bar = box(2 * arm, wArm, 0.22, 0.04, 1).translate(0, 0, 0.11);
    bar.rotateZ(a).translate(c[0], c[1], 0);
    pieces.push(bar);
  }
  for (let k = 0; k < 6; k++) {
    const a = (k * Math.PI) / 3 + Math.PI / 2;
    const at = [c[0] + Math.cos(a) * arm * 0.62, c[1] + Math.sin(a) * arm * 0.62];
    for (const side of [-1, 1]) {
      const b = a + side * 0.75;
      const twig = box(0.085 * S, wArm * 0.85, 0.22, 0.03, 1).translate(0.0425 * S, 0, 0.11);
      twig.rotateZ(b).translate(at[0], at[1], 0);
      pieces.push(twig);
    }
  }
  return mergeGeometries(pieces.map((g) => (g.index ? g.toNonIndexed() : g)));
}

/* ─────────────────────────────── the tyre ─────────────────────────────── */
export function buildTyre() {
  const root = new THREE.Group();
  const hub = new THREE.Group(); // the tyre's centre (does not turn; comes down with `press`)
  hub.position.y = RT;
  root.add(hub);
  const spins = []; // the groups that turn with `rolled`
  const edgeLines = []; // the lathes' outlines, hidden while the section is on
  const casters = []; // the meshes that cast a shadow (none while the section is on: the removed half would)
  const rubberMeshes = []; // receive no shadow while the section is on (the section is the inside of a solid: in its own shadow)
  const turning = (part) => {
    const g = new THREE.Group();
    part.add(g);
    spins.push(g);
    part.userData.turn = g;
    return part;
  };
  const put = (part, geo, mat, o = {}) => {
    const mesh = addMesh(part, geo, mat, { edgeOpacity: 0.2, edgeWidth: 1.8, ...o });
    (part.userData.turn ?? part).add(mesh);
    if (mesh.castShadow) casters.push(mesh);
    if (CUT_MATS.has(mat)) rubberMeshes.push(mesh);
    for (const c of mesh.children) edgeLines.push(c);
    return mesh;
  };

  /* the tread band: its floor (a lathe), and the blocks (instanced slices) */
  const tread = turning(makePart("tread"));
  const bandMat = rubber(0x202428, 0x272b2f, { rough: 0.62, env: 0.8, inner: 32.6 });
  const bandProfile = [
    [32.4, -10.9], [32.75, -11.0], [33.0, -10.85], [RB, -10.5], [RB, 10.5], [33.0, 10.85], [32.75, 11.0], [32.4, 10.9],
  ];
  put(tread, ring(bandProfile, 200, { crease: 30 }), bandMat);

  const sliceBase = new THREE.BoxGeometry(BW, SL, HB, ZSEG, 4, 2).translate(0, 0, HB / 2);
  const sliceGeo = new THREE.InstancedBufferGeometry().copy(sliceBase);
  const count = TREAD.pitches * TREAD.rows * NS;
  const iA = new Float32Array(count * 4);
  let n = 0;
  for (let j = 0; j < TREAD.pitches; j++) {
    for (let r = 0; r < TREAD.rows; r++) {
      const stagger = (r - (TREAD.rows - 1) / 2) % 2 !== 0 ? PITCH / 2 : 0;
      for (let s = 0; s < NS; s++) {
        iA.set([ROWS[r], j * PITCH + stagger, s, r], 4 * n++);
      }
    }
  }
  sliceGeo.setAttribute("iA", new THREE.InstancedBufferAttribute(iA, 4));
  sliceGeo.instanceCount = count;
  const blockMat = rubber(0x272b30, 0x2c3035, { tread: true, top: 0x4a5057, rough: 0.56, env: 0.8 });
  const blocks = addMesh(tread, sliceGeo, blockMat, { edges: false });
  blocks.frustumCulled = false;
  blocks.castShadow = false;
  rubberMeshes.push(blocks);
  tread.userData.part.meshes.length = 0; // the slices never cast (the shadow pass would not bend them)
  for (let i = casters.length - 1; i >= 0; i--) if (casters[i] === blocks) casters.splice(i, 1);

  /* the carcass and its belt (seen when exploded, and in section) */
  const carcass = turning(makePart("carcass"));
  const cIn = (rho) => flankX(rho) - 0.8;
  const side = span(24.7, 31.6, 12);
  const carcassProfile = [
    ...side.map((r) => [r, -cIn(r)]),
    [32.0, -9.7], [32.0, 9.7],
    ...[...side].reverse().map((r) => [r, cIn(r)]),
    ...span(24.7, 30.8, 10).map((r) => [r, cIn(r) - 0.9]),
    [31.2, 8.9], [31.2, -8.9],
    ...span(30.8, 24.7, 10).map((r) => [r, -(cIn(r) - 0.9)]),
  ];
  put(carcass, ring(carcassProfile, 160, { crease: 35 }), rubber(0x50565d, 0x2b3035, { rough: 0.7 }));
  put(carcass, ring([[32.0, -9.6], [32.4, -9.5], [32.4, 9.5], [32.0, 9.6]], 160, { bevel: 0.08 }), rubber(0x8a9096, 0x575d63, { rough: 0.5, inner: 32.2 }));

  /* the two sidewalls (outer: the mark, the frieze, the flutes) */
  const flankProfile = (sgn) => {
    const up = span(24.6, 32.75, 28);
    return [...up.map((r) => [r, sgn * flankX(r)]), ...[...up].reverse().map((r) => [r, sgn * (flankX(r) - 0.8)])];
  };
  const flankOut = turning(makePart("flankOut"));
  const flankOutMat = rubber(0x34393f, 0x41474d, { rough: 0.5, env: 0.85 });
  put(flankOut, ring(flankProfile(-1), 200, { crease: 40 }), flankOutMat);
  const flankIn = turning(makePart("flankIn"));
  put(flankIn, ring(flankProfile(1), 200, { crease: 40 }), rubber(0x34393f, 0x3c4248, { rough: 0.5, env: 0.85 }));
  // the flutes: 48 short radial ribs just above the rim protector — mute reliefs, nothing that reads as text
  const flutes = [];
  for (let k = 0; k < 48; k++) flutes.push(onFlank(box(0.42, 0.9, 0.16, 0.05, 1).translate(0, 0, 0.08).toNonIndexed(), 26.25, (k * 2 * Math.PI) / 48, -0.04));
  put(flankOut, mergeGeometries(flutes), flankOutMat, { edges: false });

  // the mark: the empty frame (ink), then the pictogram (raised, veille)
  const at = MARK.at * DEG;
  const S = MARK.size;
  const markGeo = onFlank(pictogram(S), MARK.r, at, -0.02);
  const markMat = solid(0x30363c, { rough: 0.5 });
  markMat.userData.finish = false;
  markMat.emissive = veille.clone();
  markMat.emissiveIntensity = 0;
  const markMesh = new THREE.Mesh(markGeo, markMat);
  markMesh.visible = false;
  flankOut.userData.turn.add(markMesh);
  const fh = 0.66 * S;
  const corners = [[-fh, -fh], [fh, -fh], [fh, fh], [-fh, fh], [-fh, -fh]];
  const framePts = [];
  for (let i = 0; i < 4; i++) {
    for (let k = 0; k < 8; k++) {
      const t = k / 8;
      framePts.push([corners[i][0] + (corners[i + 1][0] - corners[i][0]) * t, corners[i][1] + (corners[i + 1][1] - corners[i][1]) * t, 0]);
    }
  }
  framePts.push(framePts[0]);
  const fgeo = new THREE.BufferGeometry().setAttribute("position", new THREE.Float32BufferAttribute(framePts.flat(), 3));
  onFlank(fgeo, MARK.r, at, 0.12);
  const fp = fgeo.attributes.position;
  const frameLine = fatLine(Array.from({ length: fp.count }, (_, i) => [fp.getX(i), fp.getY(i), fp.getZ(i)]), { color: BRAND.ink, width: 2.2, opacity: 0 });
  frameLine.visible = false;
  flankOut.userData.turn.add(frameLine);

  /* the rim (five spokes), the hub's barrel, the disc, the caliper — the repos only */
  const AXLE = [0, 0, -Math.PI / 2]; // a lathe's own y onto the axle (x): the machining rings stay round
  const rim = turning(makePart("rim"));
  const rimMat = solid(0x666d74, { rough: 0.42, metal: 0.45 }); // under the low sun: lighter than the rubber, never a white blot
  const rimProfile = [
    [22.7, -11.1], [25.0, -11.1], [25.0, -10.5], [24.1, -10.0], [24.1, -5.0], [21.5, -3.4], [21.5, 3.4], [24.1, 5.0], [24.1, 10.0],
    [25.0, 10.5], [25.0, 11.1], [22.7, 11.1], [22.7, 5.0], [20.5, 3.3], [20.5, -3.3], [22.7, -5.0],
  ];
  put(rim, turned(rimProfile, 128, { bevel: 0.15 }), rimMat, { rot: AXLE });
  put(rim, turned([[0, 6.0], [7.3, 6.0], [7.3, 9.4], [6.6, 10.1], [3.6, 10.1], [3.3, 10.5], [0, 10.5]].map(([r, a]) => [r, -a]), 64, { bevel: 0.15 }), rimMat, { rot: AXLE });
  const spokes = [];
  for (let k = 0; k < 5; k++) {
    const psi = (k * 2 * Math.PI) / 5 + Math.PI / 10;
    const outline = [[6.2, -2.4], [14, -1.5], [21.2, -1.9], [23.0, -2.4], [23.0, 2.4], [21.2, 1.9], [14, 1.5], [6.2, 2.4]];
    const g = plate(outline, 2.0, { bevel: 0.25, round: 2 });
    const rad = new THREE.Vector3(0, Math.cos(psi), Math.sin(psi));
    const tan = new THREE.Vector3(0, -Math.sin(psi), Math.cos(psi));
    g.applyMatrix4(new THREE.Matrix4().makeBasis(rad, tan, new THREE.Vector3(1, 0, 0)).setPosition(-9.7, 0, 0));
    spokes.push(g);
  }
  put(rim, mergeGeometries(spokes), rimMat);
  const bolts = [];
  for (let k = 0; k < 5; k++) {
    const psi = (k * 2 * Math.PI) / 5;
    bolts.push(turned([[0, 0], [0.85, 0], [0.85, 0.7], [0.6, 0.95], [0, 0.95]], 16, { bevel: 0.1 }).rotateZ(Math.PI / 2).translate(-10.4, 4.6 * Math.cos(psi), 4.6 * Math.sin(psi)));
  }
  put(rim, mergeGeometries(bolts), solid(0x6c7279, { rough: 0.4, metal: 0.45 }));

  const disc = turning(makePart("disc"));
  const discMat = solid(0x666c73, { rough: 0.45, metal: 0.45 });
  const di = DISC.inset;
  const t2 = DISC.thick / 2;
  put(disc, turned([[5.6, -6.0], [5.6, di - t2 - 1.5], [9.6, di - t2 - 1.5], [9.6, di - t2], [DISC.r, di - t2], [DISC.r, di + t2], [8.8, di + t2], [8.8, di - t2 - 0.6], [5.0, di - t2 - 0.6], [5.0, -6.0]], 96, { bevel: 0.12 }), discMat, { rot: AXLE });
  const discGlow = glow(BRAND.signal, 0, { additive: true, double: true });
  const glowRing = new THREE.RingGeometry(DISC.r - 3.6, DISC.r - 0.6, 64).rotateY(-Math.PI / 2);
  put(disc, glowRing.clone().translate(di - t2 - 0.03, 0, 0), discGlow, { edges: false });
  put(disc, glowRing.clone().translate(di + t2 + 0.03, 0, 0), discGlow, { edges: false });

  const caliper = makePart("caliper"); // fixed: it does not turn
  const cr = Math.hypot(CALIPER.up, CALIPER.back);
  const calMat = solid(0x4f555c, { rough: 0.5, metal: 0.3 });
  // a curved caliper astride the disc's rim: an annular sector (radial CALIPER.h, tangential CALIPER.d), CALIPER.w wide
  const psiC = Math.atan2(CALIPER.back, CALIPER.up); // from the top (+y) toward the rear (+z)
  const half = CALIPER.d / 2 / cr;
  const sector = [];
  for (const [r, from, to] of [[cr + CALIPER.h / 2 - 0.3, -half, half], [cr - CALIPER.h / 2 + 1.2, half, -half]]) {
    for (let i = 0; i <= 10; i++) {
      const t = psiC + from + ((to - from) * i) / 10;
      sector.push([-r * Math.sin(t), r * Math.cos(t)]);
    }
  }
  const calGeo = plate(sector, CALIPER.w, { bevel: 0.9, round: 3 }).rotateY(Math.PI / 2).translate(di - CALIPER.w / 2, 0, 0);
  put(caliper, calGeo, calMat);
  const padMat = solid(0x2c3035, { rough: 0.7 });
  const pads = [-1, 1].map((sg) => put(caliper, box(0.9, 5.5, 9.5, 0.2, 1), padMat, { pos: [di, CALIPER.up * 0.93, CALIPER.back * 0.93], rot: [Math.atan2(CALIPER.back, CALIPER.up), 0, 0], edges: false }));
  pads.forEach((p, i) => (p.userData.side = i ? 1 : -1));

  hub.add(tread, carcass, flankOut, flankIn, rim, disc, caliper);

  /* the twin: a summer tyre, same size, smooth sidewall, ribs and no sipe, a signal line round its flank */
  const twin = makePart("twin");
  const twinRubber = solid(0x272b30, { rough: 0.7 });
  twinRubber.userData.finish = false;
  const g1 = [-7.6, -2.7, 1.7, 6.6]; // its four grooves' starts (1 cm wide)
  const top = [[32.4, -10.9], [33.2, -10.95], [33.8, -10.55], [RT, -10.0]];
  for (const a of g1) top.push([RT, a], [RT - 0.75, a + 0.1], [RT - 0.75, a + 0.9], [RT, a + 1.0]);
  top.push([RT, 10.0], [33.8, 10.55], [33.2, 10.95], [32.4, 10.9]);
  addMesh(twin, ring(top, 200, { bevel: 0.06, round: 1 }), twinRubber, { edgeOpacity: 0.5 });
  const twinFlank = solid(0x383e44, { rough: 0.58 });
  twinFlank.userData.finish = false;
  for (const sgn of [-1, 1]) {
    const up = span(24.6, 32.75, 28);
    addMesh(twin, ring([...up.map((r) => [r, sgn * flankX(r, 0)]), ...[...up].reverse().map((r) => [r, sgn * (flankX(r, 0) - 0.8)])], 200, { crease: 40 }), twinFlank, { edgeOpacity: 0.5 });
  }
  const twinLine = glow(BRAND.signal, 1.3);
  addMesh(twin, new THREE.TorusGeometry(31.3, 0.32, 8, 160).rotateY(Math.PI / 2).translate(-(flankX(31.3, 0) + 0.12), 0, 0), twinLine, { edges: false });
  twin.position.set(...TWIN.at);
  root.add(twin);

  const A = {
    centre: anchor(hub, 0, 0, 0),
    tread: anchor(hub, 0, RT, 0),
    patch: anchor(root, 0, 0.4, 0),
    sipe: anchor(root, 0, 0.4, 0.6),
    mark: anchor(flankOut.userData.turn, -(flankX(MARK.r) + 0.3), MARK.r * Math.cos(at), -MARK.r * Math.sin(at)),
    rim: anchor(rim, -10.6, 0, 0),
    disc: anchor(disc, di - t2, -DISC.r + 3, -4),
    caliper: anchor(caliper, di - CALIPER.w / 2, CALIPER.up, CALIPER.back),
    twin: anchor(twin, -(flankX(MARK.r, 0) + 0.3), MARK.r * Math.cos(at), -MARK.r * Math.sin(at)),
    carcass: anchor(carcass, 0, RT - 2, 0),
  };
  const parts = { carcass, flankOut, flankIn, tread, rim, disc, caliper, twin };
  const hero = [tread, carcass, flankOut, flankIn];
  let cutWas = -1;

  return {
    root, A, parts,
    update(P, time, px) {
      const on = clamp01(P.tyre);
      const press = clamp01(P.press);
      const cut = clamp01(P.cutaway);
      const cutOn = cut > 0.001 && on > 0.003 ? 1 : 0;

      // rolling: the bottom moves +z with the snow
      const turn = (-100 * (P.rolled || 0)) / RT;
      for (const g of spins) g.rotation.x = turn;
      U.uSpin.value = turn;
      U.uRoll.value = 100 * (P.rolled || 0);

      // pressed: the centre comes down, the bottom flattens on the bumps' tops of the crushed snow
      const plane = press * (BUMP.amp - CRUSH.depth);
      hub.position.y = RT + plane - SAG * press;
      U.uPlane.value = plane - hub.position.y;
      A.patch.position.y = plane + 0.4;
      A.sipe.position.y = plane + 0.4;

      // the contact patch
      U.uSipes.value = clamp01(P.sipes);
      U.uLean.value = clamp01(P.lean);
      U.uHug.value = clamp01(P.hug) * press;
      U.uLit.value = clamp01(P.litTread);

      // exploded, along the axle: the band stays on the snow
      const k = clamp01(P.explode);
      const ux = ease(clamp01(k / 0.6));
      const uy = ease(clamp01((k - 0.3) / 0.7));
      const uc = ease(clamp01((k - 0.5) / 0.5)); // the carcass rises once it is out of the band
      flankOut.position.set(SLIDE.out * ux, EXPLODE.rise * uy, 0);
      carcass.position.set(SLIDE.carcass * ux, EXPLODE.rise * uc, 0);
      flankIn.position.set(SLIDE.in * ux, EXPLODE.rise * uy, 0);

      // the section: a plane sweeping from the outer sidewall to the mid-plane
      U.uCut.value = cutOn ? -13 + 13 * ease(cut) : -1e4;
      U.uCutOn.value = cutOn;
      root.updateWorldMatrix(true, false);
      U.uRootX.value = root.matrixWorld.elements[12];
      U.uRoot.value.setFromMatrixPosition(root.matrixWorld);
      if (cutOn !== cutWas) {
        cutWas = cutOn;
        for (const m of CUT_MATS) {
          m.side = cutOn ? THREE.DoubleSide : THREE.FrontSide;
          m.needsUpdate = true;
        }
        for (const l of edgeLines) l.visible = !cutOn;
        for (const m of rubberMeshes) m.receiveShadow = !cutOn;
      }

      for (const p of hero) setPartOpacity(p, on);
      const r = clamp01(P.rim) * on;
      for (const p of [rim, disc, caliper]) setPartOpacity(p, r);
      for (const m of casters) m.castShadow = !cutOn && m.parent && m.material.opacity > 0.6;

      // the brakes: the pads close on the disc, which glows faintly signal
      const c = clamp01(P.clamp);
      setGlow(discGlow, 0.32 * c);
      for (const p of pads) p.position.x = di + p.userData.side * (t2 + 0.45 + 0.35 * (1 - c));

      // the mark: the empty frame, then the pictogram
      const fr = clamp01(P.frame) * on;
      frameLine.visible = fr > 0.003 && !cutOn;
      frameLine.material.opacity = 0.9 * fr;
      const mk = clamp01(P.mark) * on;
      markMesh.visible = mk > 0.003 && !cutOn;
      markMat.opacity = mk;
      const tr = mk < 0.999;
      if (markMat.transparent !== tr) {
        markMat.transparent = tr;
        markMat.needsUpdate = true;
      }
      markMat.emissiveIntensity = 1.05 * mk;

      // the twin
      setPartOpacity(twin, clamp01(P.twin));
      void time;
      void px;
    },
  };
}
