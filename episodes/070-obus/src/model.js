// DOSSIER 070 — L'obus : THE SYSTEM, a maquette of a French 75 mm HE shell of the Great War and its nose fuse,
// solid and painted: rusted steel, a copper driving band gone dull, a brass fuse, the cast charge inside.
// The API is FINAL (docs/070-decors.md « model.js »):
//
//   buildModel() → { root, parts, A, update(P, time, px) }
//   root   the shell's frame: axis +Y, the base on the origin, the nose up (world.js places it in the field or on the bench)
//   parts  body · band · charge · relay · det · locks · striker · fuse (each a makePart, its own materials)
//   A      anchors (they move with their part): base, body, band, charge, relay, det, locks, striker, fuse, tip, pin,
//          twin (the new twin's middle), muzzle (the gun tube's mouth)
//   update P = { bench, explode, xray, section, rust, age, setback, swing, spin, fire, burst, warn, twin, barrel, bore,
//          flash, crate, rattle, mantel, litBody, litCharge, litFuse, litStriker, litDet, litRelay, litLocks, mood }
//          — plain numbers, sixteen times a frame: nothing allocated.
//
// HOW IT IS BUILT. Every round piece is a closed profile turned about the axis. The pieces that can be cut open (body,
// band, charge, fuse, the inertia sleeve) are two halves — z < 0 kept, z > 0 the one that goes — and a solid cut face in
// the plane z = 0 (fine hatching on metal). `section` slides the z > 0 halves 4.5 cm toward +z and fades them; the cut
// never turns with `spin`: `spin` turns the surface marks (rust, stencil, the fuse's pin and notches) through a uniform.
// The exploded view opens the body the same way (explode 0.02 → 0.15) before the charge comes out of it; the inner
// pieces are PUSHED by the one under them (charge → relay → detonator → locks → striker), so nothing ever passes
// through anything; each piece eases power3.out in its own window, no bounce (the act drives `explode` linearly).
// The fuse is open underneath (its plug carries the detonator): it rises over the inner pieces without touching them.
// EXACTITUDE: at 0 `setback` and `swing` the locks are ENGAGED (sleeve round the arms' heads, the striker's collar on
// the arms' hooks); nothing in this file moves them but those two numbers.
import * as THREE from "three";
import { LineSegments2 } from "three/addons/lines/LineSegments2.js";
import { LineSegmentsGeometry } from "three/addons/lines/LineSegmentsGeometry.js";
import { toCreasedNormals } from "three/addons/utils/BufferGeometryUtils.js";
import { BRAND } from "@kit/brand.js";
import { makePart, addMesh, solid, glow, setGlow, anchor, box, chamfer, glass, asShell, lineMat, plate, mergeGeometries, setPartOpacity } from "@kit/build3d.js";
import { SHELL, EXPLODE, BENCH } from "./plan.js";

const DEG = Math.PI / 180;
const TAU = Math.PI * 2;
const { r: R, body: B, band: BAND, cavity: CAV, relay: RL } = SHELL;
const clamp01 = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);
const smooth = (a, b, x) => {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const out3 = (u) => 1 - (1 - u) * (1 - u) * (1 - u);
const hash = (i) => {
  const s = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};

/* ───────────────────────────────────────────── profiles ([radius, y], counter-clockwise, closed) */
const GROOVE = 3.6; //  the band's seat in the body
const BORE = 1.15; //   the fuse well
const RHO = ((R - B.mouth) ** 2 + (B.ogive - B.cyl) ** 2) / (2 * (R - B.mouth)); // a tangent ogive
const ogiveR = (y) => (y <= B.cyl ? R : R - RHO + Math.sqrt(Math.max(0, RHO * RHO - (y - B.cyl) ** 2)));
const innerR = (y) => (y <= B.cyl ? CAV.r : ogiveR(y) - (0.9 - 0.05 * clamp01((y - B.cyl) / (CAV.y[1] - B.cyl))));
// the fuse: its seat, the top of its flange, the foot of its cap, its tip
const F0 = 26;
const FL = 26.55;
const FC = 31.2;
const FTOP = 32;
const fo = (y) => 0.95 + 0.7 * (1 - Math.pow(clamp01((y - FL) / (FC - FL)), 1.8));
const FWALL = 0.18;
const CEIL = 31.15; //  the cavity's ceiling under the cap
const PIN_Y = 31.5; //  the transport pin crosses the solid cap (above the cavity: it never meets the striker)

function bodyOuter() {
  const p = [[0, 0], [R - 0.35, 0], [R, 0.35], [R, BAND.y[0] - 0.1], [GROOVE, BAND.y[0] - 0.02], [GROOVE, BAND.y[1] + 0.02], [R, BAND.y[1] + 0.1], [R, B.cyl]];
  for (let i = 1; i <= 16; i++) {
    const y = B.cyl + ((B.ogive - B.cyl) * i) / 16;
    p.push([ogiveR(y), y]);
  }
  return p;
}
function bodyLoop() {
  const p = bodyOuter();
  p.push([BORE, B.ogive], [BORE, CAV.y[1]]);
  for (let i = 0; i <= 12; i++) {
    const y = CAV.y[1] - ((CAV.y[1] - B.cyl) * i) / 12;
    p.push([innerR(y), y]);
  }
  p.push([CAV.r, CAV.y[0]], [0, CAV.y[0]]);
  return p;
}
function bandLoop() {
  const [y0, y1] = BAND.y;
  const ro = BAND.r;
  const rg = ro - 0.07;
  const p = [[GROOVE + 0.01, y0], [ro - 0.06, y0], [ro, y0 + 0.06]];
  for (const f of [0.34, 0.67]) {
    const y = y0 + (y1 - y0) * f;
    p.push([ro, y - 0.08], [rg, y - 0.04], [rg, y + 0.04], [ro, y + 0.08]);
  }
  p.push([ro, y1 - 0.06], [ro - 0.06, y1], [GROOVE + 0.01, y1]);
  return p;
}
function chargeLoop() {
  const s = 0.015; // a hair inside the cavity
  const p = [[0, CAV.y[0] + s], [CAV.r - s, CAV.y[0] + s], [CAV.r - s, B.cyl]];
  for (let i = 1; i <= 12; i++) {
    const y = B.cyl + ((CAV.y[1] - B.cyl) * i) / 12;
    p.push([innerR(y) - s, y - (i === 12 ? s : 0)]);
  }
  p.push([RL.r + 0.02, CAV.y[1] - s], [RL.r + 0.02, RL.y[0]], [0, RL.y[0]]);
  return p;
}
function relayLoop() {
  const [y0, y1] = RL.y;
  const r = RL.r;
  return [[0, y0], [r - 0.08, y0], [r, y0 + 0.08], [r, 25.15], [r - 0.06, 25.22], [r - 0.06, 25.36], [r, 25.43], [r, y1 - 0.06], [r - 0.06, y1], [0, y1]];
}
function fuseOuter() {
  const p = [[1.72, F0], [1.72, FL], [1.65, FL + 0.03]];
  for (let i = 1; i <= 12; i++) {
    const y = FL + ((FC - FL) * i) / 12;
    p.push([fo(y), y]);
  }
  p.push([0.88, 31.52], [0.74, 31.8], [0.48, 31.95], [0, FTOP]);
  return p;
}
function fuseLoop() {
  const p = [[0.83, 24.8], [1.12, 24.8]];
  for (let y = 24.92; y < 25.86; y += 0.18) p.push([1.04, y], [1.12, y + 0.09]);
  p.push([1.12, F0], ...fuseOuter(), [0, CEIL]);
  for (let i = 0; i <= 10; i++) {
    const y = CEIL - ((CEIL - FL) * i) / 10;
    p.push([fo(y) - FWALL, y]);
  }
  p.push([fo(FL) - FWALL, F0 + 0.15], [0.83, F0 + 0.15]);
  return p;
}
const sleeveLoop = () => [[0.5, 28.3], [0.78, 28.3], [0.78, 28.92], [0.72, 29.0], [0.5, 29.0]];
const strikerLoop = () => [[0, 27.65], [0.14, 27.95], [0.14, 29.3], [0.42, 29.3], [0.42, 29.5], [0.14, 29.5], [0.14, 30.5], [0.6, 30.5], [0.6, 30.86], [0.44, 31.05], [0, 31.05]];

/* ───────────────────────────────────────────── turned pieces, halves, cut faces, rings */
const SEG = 72;
const clean = (loop) => loop.filter((p, i) => !i || Math.abs(p[0] - loop[i - 1][0]) + Math.abs(p[1] - loop[i - 1][1]) > 1e-4);
function turnGeo(loop, a0, len, seg) {
  const pts = [...loop, loop[0]].map(([r, y]) => new THREE.Vector2(r, y));
  return toCreasedNormals(new THREE.LatheGeometry(pts, seg, a0, len), 38 * DEG);
}
/** Fine lines on the crest of each corner of the profile, over an arc. */
function rings(loop, a0, len, o) {
  const pos = [];
  const n = Math.max(8, Math.round((64 * len) / TAU));
  for (let i = 0; i < loop.length; i++) {
    const [r, y] = loop[i];
    if (r < 0.2) continue;
    const a = loop[(i - 1 + loop.length) % loop.length];
    const b = loop[(i + 1) % loop.length];
    const ux = r - a[0], uy = y - a[1], vx = b[0] - r, vy = b[1] - y;
    if (Math.abs(Math.atan2(ux * vy - uy * vx, ux * vx + uy * vy)) < (o.turn ?? 32) * DEG) continue;
    for (let k = 0; k < n; k++) {
      const p0 = a0 + (len * k) / n;
      const p1 = a0 + (len * (k + 1)) / n;
      pos.push(r * Math.sin(p0), y, r * Math.cos(p0), r * Math.sin(p1), y, r * Math.cos(p1));
    }
  }
  if (!pos.length) return null;
  const g = new LineSegmentsGeometry();
  g.setPositions(pos);
  const l = new LineSegments2(g, lineMat(o.color, o.width ?? 1.8, { opacity: o.opacity ?? 0.4 }));
  l.renderOrder = 2;
  return l;
}
/** The cut face of a profile in the plane z = 0 (both sides of the axis), and its outline. */
function capGeo(loop) {
  const half = (sx) => {
    const s = new THREE.Shape();
    loop.forEach(([r, y], i) => (i ? s.lineTo(sx * r, y) : s.moveTo(sx * r, y)));
    return new THREE.ShapeGeometry(s);
  };
  return mergeGeometries([half(1), half(-1)]);
}
function capLines(loop, o) {
  const pos = [];
  for (const sx of [1, -1])
    for (let i = 0; i < loop.length; i++) {
      const a = loop[i];
      const b = loop[(i + 1) % loop.length];
      if (a[0] < 1e-3 && b[0] < 1e-3) continue;
      pos.push(sx * a[0], a[1], 0.004, sx * b[0], b[1], 0.004);
    }
  const g = new LineSegmentsGeometry();
  g.setPositions(pos);
  const l = new LineSegments2(g, lineMat(o.color, 1.8, { opacity: o.capOpacity ?? 0.55 }));
  l.renderOrder = 2;
  return l;
}
/**
 * A turned piece in `part`, added to `parent`. mats { keep, gone?, cap? }: with `gone`, two halves and a cut face.
 * Returns { keep, slide, gone, cap, goneLine } — the half that goes lives in `slide`.
 */
function turned(part, parent, loop, mats, o = {}) {
  const L = clean(o.bevel ? chamfer(loop, o.bevel, o.round ?? 2) : loop);
  const seg = o.seg ?? SEG;
  const line = o.line ?? { color: BRAND.ink, opacity: 0.3 };
  const reg = (l, mesh) => {
    if (!l) return null;
    mesh.add(l);
    part.userData.part.mats.add(l.material);
    return l;
  };
  const out = {};
  if (!mats.gone) {
    out.keep = addMesh(part, turnGeo(L, 0, TAU, seg), mats.keep, { edges: false });
    parent.add(out.keep);
    reg(rings(loop, 0, TAU, line), out.keep);
    return out;
  }
  out.keep = addMesh(part, turnGeo(L, Math.PI / 2, Math.PI, seg / 2), mats.keep, { edges: false });
  parent.add(out.keep);
  reg(rings(loop, Math.PI / 2, Math.PI, line), out.keep);
  out.slide = new THREE.Group();
  parent.add(out.slide);
  out.gone = addMesh(part, turnGeo(L, -Math.PI / 2, Math.PI, seg / 2), mats.gone, { edges: false });
  out.slide.add(out.gone);
  out.goneLine = reg(rings(loop, -Math.PI / 2, Math.PI, line), out.gone)?.material ?? null;
  out.cap = addMesh(part, capGeo(L), mats.cap, { edges: false });
  parent.add(out.cap);
  reg(capLines(L, line), out.cap);
  out.cap.visible = false;
  return out;
}
/** The exploded view's clamshell: the piece in two halves split by the plane x = 0, each with its cut face. */
function splitHalves(part, loop, mat, cap, o = {}) {
  const L = clean(o.bevel ? chamfer(loop, o.bevel, o.round ?? 2) : loop);
  const seg = o.seg ?? SEG;
  const line = o.line ?? LINE_INK;
  const g = new THREE.Group();
  part.add(g);
  const halves = [];
  for (const a0 of [0, Math.PI]) {
    const h = new THREE.Group();
    g.add(h);
    const m = addMesh(part, turnGeo(L, a0, Math.PI, seg / 2), mat, { edges: false });
    h.add(m);
    const rl = rings(loop, a0, Math.PI, line);
    if (rl) {
      m.add(rl);
      part.userData.part.mats.add(rl.material);
    }
    const c = addMesh(part, capGeo(L).rotateY(Math.PI / 2), cap, { edges: false });
    h.add(c);
    const cl = capLines(L, line);
    cl.rotation.y = Math.PI / 2;
    c.add(cl);
    part.userData.part.mats.add(cl.material);
    halves.push(h);
  }
  g.visible = false;
  return { g, halves };
}
function fadeMat(m, a) {
  const base = m.userData.base ?? 1;
  m.opacity = base * a;
  const tr = !!m.userData.transparent || a < 0.999;
  if (m.transparent !== tr) {
    m.transparent = tr;
    m.needsUpdate = true;
  }
  m.depthWrite = (m.userData.depthWrite ?? true) && a > 0.55;
}
/** A half that goes: `a` 0 in place → 1 gone; `s` the solid's own opacity (X-ray). */
function setCut(c, a, s) {
  c.slide.visible = a < 0.995 && s > 0.004;
  c.slide.position.z = 4.5 * a * a;
  fadeMat(c.gone.material, (1 - a) * s);
  if (c.goneLine) c.goneLine.opacity = (c.goneLine.userData.base ?? 0.4) * (1 - a) * s;
  c.cap.visible = a > 0.002 && s > 0.004;
}

/* ───────────────────────────────────────────── matter */
const INK = new THREE.Color(BRAND.ink);
const SIG = new THREE.Color(BRAND.signal);
const VEI = new THREE.Color(BRAND.veille);
const SIG_U = { value: SIG };
const INK_U = { value: INK };

let hatchTex = null;
function hatch() {
  if (hatchTex) return hatchTex;
  const c = document.createElement("canvas");
  c.width = c.height = 64;
  const g = c.getContext("2d");
  g.fillStyle = "#dcdcdc";
  g.fillRect(0, 0, 64, 64);
  g.strokeStyle = "#a9a9a9";
  g.lineWidth = 5;
  for (let i = -2; i <= 2; i++) {
    g.beginPath();
    g.moveTo(i * 32 - 4, 68);
    g.lineTo(i * 32 + 68, -4);
    g.stroke();
  }
  hatchTex = new THREE.CanvasTexture(c);
  hatchTex.wrapS = hatchTex.wrapT = THREE.RepeatWrapping;
  hatchTex.repeat.set(3, 3); // the cap's UVs are its centimetres: a hatch every ≈ 0.17 cm
  hatchTex.colorSpace = THREE.SRGBColorSpace;
  hatchTex.anisotropy = 4;
  return hatchTex;
}
let softTex = null;
function soft() {
  if (softTex) return softTex;
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const g = c.getContext("2d");
  const grd = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  grd.addColorStop(0, "rgba(255,255,255,1)");
  grd.addColorStop(0.18, "rgba(255,255,255,0.75)");
  grd.addColorStop(0.45, "rgba(255,255,255,0.2)");
  grd.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = grd;
  g.fillRect(0, 0, 128, 128);
  softTex = new THREE.CanvasTexture(c);
  softTex.colorSpace = THREE.SRGBColorSpace;
  return softTex;
}
function sprite(color, k, order = 42) {
  const m = new THREE.SpriteMaterial({ map: soft(), color: new THREE.Color(color).multiplyScalar(k), blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, fog: false });
  const s = new THREE.Sprite(m);
  s.renderOrder = order;
  return s;
}
/** A cut face: the piece's metal, bare and bright, finely hatched. */
const capMat = (hex, o = {}) => {
  const m = solid(hex, { rough: o.rough ?? 0.42, metal: o.metal ?? 0.35, double: true });
  m.map = o.plain ? null : hatch();
  m.userData.finish = false;
  return m;
};

/* The painted / rusted surface, procedural (no texture, no UV), in the shell's own centimetres; every detail fades
   before it gets finer than a few pixels. uKind 0 steel (stencil, the inside of the cavity), 1 copper, 2 brass. */
const AG_VERT_HEAD = /* glsl */ `varying vec3 vAgP; varying vec3 vAgN;\n`;
const AG_HEAD = /* glsl */ `
uniform float uRust, uSpin, uHeat, uBump, uEarthAmt, uKind;
uniform vec3 uFresh, uOld, uOld2, uPit, uFlake, uEarth, uInner, uStripe, uSig;
uniform vec2 uRough, uMetal;
varying vec3 vAgP; varying vec3 vAgN;
float agH(vec3 p) { p = fract(p * 0.3183099 + vec3(0.71, 0.113, 0.419)); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float agN(vec3 x) {
  vec3 i = floor(x); vec3 f = fract(x); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(agH(i), agH(i + vec3(1.0, 0.0, 0.0)), f.x), mix(agH(i + vec3(0.0, 1.0, 0.0)), agH(i + vec3(1.0, 1.0, 0.0)), f.x), f.y),
             mix(mix(agH(i + vec3(0.0, 0.0, 1.0)), agH(i + vec3(1.0, 0.0, 1.0)), f.x), mix(agH(i + vec3(0.0, 1.0, 1.0)), agH(i + vec3(1.0, 1.0, 1.0)), f.x), f.y), f.z);
}
float agF(vec3 p) { return 0.5 * agN(p) + 0.3 * agN(p * 2.03 + 3.1) + 0.2 * agN(p * 4.01 + 7.7); }
`;
const AG_COLOR = /* glsl */ `#include <color_fragment>
  vec3 agP = vAgP;
  float agCs = cos(uSpin); float agSn = sin(uSpin);
  agP.xz = vec2(agCs * vAgP.x - agSn * vAgP.z, agSn * vAgP.x + agCs * vAgP.z);
  float agFoot = length(fwidth(agP));
  float agFineK = 1.0 - smoothstep(0.07, 0.18, agFoot);
  float agMidK = 1.0 - smoothstep(0.2, 0.5, agFoot);
  float agBig = agF(agP * 0.45);
  float agMid = mix(0.5, agN(agP * 1.8 + 11.0), agMidK);
  float agFine = agN(agP * 5.5 + 3.0);
  float agFlake = smoothstep(0.37, 0.31, agBig);
  float agPit = smoothstep(0.7, 0.84, agFine) * agFineK;
  vec3 agRust = mix(uOld, uOld2, smoothstep(0.25, 0.8, agMid));
  agRust = mix(agRust, uFlake, agFlake * 0.9);
  agRust = mix(agRust, uPit, agPit * 0.75);
  float agDirt = clamp(smoothstep(4.5, 0.3, vAgP.y) * 0.75 + smoothstep(0.58, 0.74, agBig) * smoothstep(0.45, 0.7, agMid) * 0.6, 0.0, 1.0) * uEarthAmt;
  agRust = mix(agRust, uEarth, agDirt);
  vec3 agNew = uFresh * (0.93 + 0.14 * agBig);
  float agIn = 0.0;
  if (uKind < 0.5) {
    float agAng = abs(agP.x) + abs(agP.z) < 1e-4 ? 0.0 : atan(agP.x, agP.z);
    float agDash = step(0.2, fract(agAng * 1.909859));
    float agBand = (smoothstep(7.0, 7.06, vAgP.y) - smoothstep(7.74, 7.8, vAgP.y)) * agDash + (smoothstep(8.12, 8.16, vAgP.y) - smoothstep(8.32, 8.36, vAgP.y));
    agNew = mix(agNew, uStripe, clamp(agBand, 0.0, 1.0) * 0.9);
    float agR = length(vAgP.xz);
    agIn = step(dot(vAgN.xz, vAgP.xz), -0.02 * agR);
    agIn = max(agIn, step(0.5, vAgN.y) * step(agR, 2.9) * step(1.2, vAgP.y) * step(vAgP.y, 25.9));
    agIn = max(agIn, step(vAgN.y, -0.5) * step(4.5, vAgP.y));
  }
  float agRuK = uRust * (1.0 - agIn);
  vec3 agCol = mix(agNew, agRust, uRust);
  agCol = mix(agCol, uInner * (0.9 + 0.2 * agBig), agIn);
  diffuseColor.rgb = agCol;`;
const AG_ROUGH = /* glsl */ `#include <roughnessmap_fragment>
  roughnessFactor *= mix(uRough.x, uRough.y, agRuK) + agPit * 0.05 * agRuK;
  roughnessFactor = mix(roughnessFactor, 0.62, agIn);`;
const AG_METAL = /* glsl */ `#include <metalnessmap_fragment>
  metalnessFactor *= mix(uMetal.x, uMetal.y, agRuK) * (1.0 - 0.6 * agDirt * agRuK);
  metalnessFactor = mix(metalnessFactor, 0.2, agIn);`;
const AG_NORMAL = /* glsl */ `#include <normal_fragment_maps>
  if (uBump > 0.0 && agRuK > 0.01) {
    float agHt = (-agPit + (agMid - 0.5) * 0.5 + agFlake * 0.4) * agRuK;
    vec3 agSx = dFdx(-vViewPosition); vec3 agSy = dFdy(-vViewPosition);
    vec2 agD = vec2(dFdx(agHt), dFdy(agHt)) * uBump;
    vec3 agR1 = cross(agSy, normal); vec3 agR2 = cross(normal, agSx);
    float agDet = dot(agSx, agR1);
    vec3 agNN = abs(agDet) * normal - sign(agDet) * (agD.x * agR1 + agD.y * agR2);
    float agL = length(agNN);
    if (agL > 1e-12) normal = agNN / agL;
  }`;
const AG_EMIT = /* glsl */ `#include <emissivemap_fragment>
  totalEmissiveRadiance += uSig * uHeat * (0.3 + 0.8 * agPit + 0.4 * smoothstep(0.5, 0.9, agMid)) * (1.0 - agIn);`;

function aged(U, c) {
  const m = solid(0xffffff, { rough: 1, metal: 1 });
  m.userData.finish = c.finish ?? false;
  const u = {
    uRust: U.uRust, uSpin: c.spin ?? U.uSpin, uHeat: U.uHeat,
    uKind: { value: c.kind }, uBump: { value: c.bump }, uEarthAmt: { value: c.earthAmt ?? 1 },
    uFresh: { value: new THREE.Color(c.fresh) }, uOld: { value: new THREE.Color(c.old) }, uOld2: { value: new THREE.Color(c.old2) },
    uPit: { value: new THREE.Color(c.pit) }, uFlake: { value: new THREE.Color(c.flake) }, uEarth: { value: new THREE.Color(c.earth) },
    uInner: { value: new THREE.Color(c.inner) }, uStripe: { value: new THREE.Color(c.stripe ?? 0) }, uSig: SIG_U,
    uRough: { value: new THREE.Vector2(...c.rough) }, uMetal: { value: new THREE.Vector2(...c.metal) },
  };
  m.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, u);
    shader.vertexShader = AG_VERT_HEAD + shader.vertexShader
      .replace("#include <beginnormal_vertex>", "#include <beginnormal_vertex>\n  vAgN = objectNormal;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\n  vAgP = position;");
    shader.fragmentShader = AG_HEAD + shader.fragmentShader
      .replace("#include <color_fragment>", AG_COLOR)
      .replace("#include <roughnessmap_fragment>", AG_ROUGH)
      .replace("#include <metalnessmap_fragment>", AG_METAL)
      .replace("#include <normal_fragment_maps>", AG_NORMAL)
      .replace("#include <emissivemap_fragment>", AG_EMIT);
  };
  m.customProgramCacheKey = () => "sd070-aged";
  return m;
}
// rust is LIGHT orange-brown (it must read on the soil); the new paint a matt grey-green with a stencilled band, no text
const STEEL = { kind: 0, fresh: 0x5b634e, old: 0xab6c44, old2: 0x8c5434, pit: 0x4e2e1d, flake: 0x74765f, earth: 0x8d7859, inner: 0x4f4a45, stripe: 0xcfc6a8, rough: [0.72, 0.94], metal: [0.15, 0.05], bump: 0.05 };
const COPPER = { kind: 1, fresh: 0xba744a, old: 0x8a5a3c, old2: 0x704a33, pit: 0x3f2b1f, flake: 0x8a958d, earth: 0x8d7859, inner: 0x704a33, rough: [0.36, 0.78], metal: [0.5, 0.28], bump: 0.025, earthAmt: 0.35 };
const BRASS = { kind: 2, fresh: 0xc6a465, old: 0x9a8352, old2: 0x7d6941, pit: 0x463a27, flake: 0xbca066, earth: 0x8d7859, inner: 0x7d6941, rough: [0.32, 0.66], metal: [0.5, 0.36], bump: 0.02, earthAmt: 0.4, finish: true };

/* The cast charge: one pale block (age 0) → grains, cracked, turning signal (age 1); the fire's front through it. */
const CH_VERT_HEAD = /* glsl */ `uniform float uRattle, uTime; varying vec3 vChP;\n`;
const CH_HEAD = /* glsl */ `
uniform float uAge, uFire, uBurst, uLit;
uniform vec3 uPale, uOldC, uCrack, uSig, uInk;
varying vec3 vChP;
float chH(vec3 p) { p = fract(p * 0.3183099 + vec3(0.71, 0.113, 0.419)); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
`;
const CH_COLOR = /* glsl */ `#include <color_fragment>
  vec3 chG = vChP * 2.1;
  vec3 chI = floor(chG); vec3 chFr = fract(chG);
  float chD1 = 8.0; float chD2 = 8.0; float chId = 0.0;
  for (int z = -1; z <= 1; z++) for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
    vec3 o = vec3(float(x), float(y), float(z));
    vec3 c = chI + o;
    vec3 h = vec3(chH(c), chH(c + 17.31), chH(c + 41.7));
    vec3 r = o + h - chFr;
    float d = dot(r, r);
    if (d < chD1) { chD2 = chD1; chD1 = d; chId = h.x; } else if (d < chD2) { chD2 = d; }
  }
  float chEdge = sqrt(chD2) - sqrt(chD1);
  float chFoot = length(fwidth(chG));
  float chCrack = (1.0 - smoothstep(0.035, 0.09 + chFoot, chEdge)) * (1.0 - smoothstep(0.25, 0.6, chFoot));
  vec3 chCol = mix(uPale * (0.97 + 0.05 * chId), mix(uPale, uOldC, 0.35 + 0.65 * chId), uAge);
  chCol = mix(chCol, uCrack, chCrack * uAge * 0.85);
  diffuseColor.rgb = chCol;`;
const CH_EMIT = /* glsl */ `#include <emissivemap_fragment>
  float chR = length(vChP.xz);
  float chAx = max(0.0, max(19.6 - vChP.y, vChP.y - 26.0));
  float chDist = length(vec2(chR, chAx));
  float chFront = uFire * 22.0;
  float chBurn = uFire > 0.0 ? 1.0 - smoothstep(chFront - 0.6, chFront + 0.6, chDist) : 0.0;
  float chRim = chBurn * (1.0 - smoothstep(0.0, 2.0, chFront - chDist)) * (1.0 - smoothstep(0.85, 1.0, uFire));
  vec3 chE = uSig * (uAge * (0.2 + 0.7 * chId) * (1.0 - chCrack) + chBurn * 0.75 + chRim * 0.6 + uBurst * 1.3) + uInk * uLit * 0.14;
  totalEmissiveRadiance += min(chE, vec3(1.5));`;
function chargeMat(CU) {
  const m = solid(0xffffff, { rough: 0.9, metal: 0 });
  m.userData.finish = false;
  m.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, CU);
    shader.vertexShader = CH_VERT_HEAD + shader.vertexShader.replace(
      "#include <begin_vertex>",
      "#include <begin_vertex>\n  vChP = position;\n  if (uRattle > 0.0) transformed += objectNormal * (uRattle * 0.06 * sin(uTime * 47.0 + position.y * 7.0 + position.x * 11.0 + position.z * 5.0));",
    );
    shader.fragmentShader = CH_HEAD + shader.fragmentShader.replace("#include <color_fragment>", CH_COLOR).replace("#include <emissivemap_fragment>", CH_EMIT);
  };
  m.customProgramCacheKey = () => "sd070-charge";
  return m;
}
const chargeUniforms = () => ({
  uAge: { value: 0 }, uRattle: { value: 0 }, uTime: { value: 0 }, uFire: { value: 0 }, uBurst: { value: 0 }, uLit: { value: 0 },
  uPale: { value: new THREE.Color(0xdcd0b0) }, uOldC: { value: new THREE.Color(0xc29a5e) }, uCrack: { value: new THREE.Color(0x5a4636) },
  uSig: SIG_U, uInk: INK_U,
});

/* the inner pieces: three greys and two metals */
const STEEL_IN = (hex, o = {}) => solid(hex, { rough: o.rough ?? 0.42, metal: o.metal ?? 0.42 });
const LINE_DARK = { color: 0x1d2226, opacity: 0.55 };
const LINE_INK = { color: BRAND.ink, opacity: 0.32 };

function emit(list, ink, sig, vei) {
  for (let i = 0; i < list.length; i++) list[i].emissive.setRGB(INK.r * ink + SIG.r * sig + VEI.r * vei, INK.g * ink + SIG.g * sig + VEI.g * vei, INK.b * ink + SIG.b * sig + VEI.b * vei);
}

/* ───────────────────────────────────────────── the bench's accessories */
function buildTwin() {
  const U = { uRust: { value: 0 }, uSpin: { value: 0 }, uHeat: { value: 0 } };
  const g = new THREE.Group();
  g.position.set(...BENCH.twin);
  const outer = makePart("twin");
  const inner = makePart("twinInner");
  g.add(outer, inner);
  turned(outer, outer, bodyLoop(), { keep: aged(U, STEEL) }, { bevel: 0.1, line: LINE_INK });
  turned(outer, outer, bandLoop(), { keep: aged(U, COPPER) }, { bevel: 0.03, line: LINE_DARK });
  turned(outer, outer, fuseLoop(), { keep: aged(U, BRASS) }, { line: LINE_DARK });
  const CU = chargeUniforms();
  turned(inner, inner, chargeLoop(), { keep: chargeMat(CU) }, { line: LINE_DARK, seg: 48 });
  turned(inner, inner, relayLoop(), { keep: STEEL_IN(0x7a7d80) }, { line: LINE_DARK, seg: 32 });
  turned(inner, inner, [[0, 26.05], [0.75, 26.05], [0.75, 26.3], [0.45, 26.3], [0.45, 27.1], [0, 27.1]], { keep: STEEL_IN(0xb0784c) }, { line: LINE_DARK, seg: 24 });
  turned(inner, inner, sleeveLoop(), { keep: STEEL_IN(0x9ba1a7) }, { line: LINE_DARK, seg: 32 });
  turned(inner, inner, strikerLoop(), { keep: STEEL_IN(0xc9cbcd, { rough: 0.3 }) }, { line: LINE_DARK, seg: 24 });
  const gl = glass(BRAND.ink, { base: 0, rim: 0.32, power: 2.6, edge: 0.45, spec: 0.5, through: 0.25 });
  const bodyGlass = new THREE.Mesh(new THREE.LatheGeometry([...bodyOuter(), [0, B.ogive]].map(([r, y]) => new THREE.Vector2(r, y)), 72), gl);
  const fuseGlass = new THREE.Mesh(new THREE.LatheGeometry([[0, F0], ...fuseOuter()].map(([r, y]) => new THREE.Vector2(r, y)), 48), gl);
  g.add(bodyGlass, fuseGlass);
  asShell([bodyGlass, fuseGlass], 21);
  return { g, outer, inner, gl, glassMeshes: [bodyGlass, fuseGlass] };
}

function buildBarrel() {
  const g = new THREE.Group();
  const { r, len, grooves } = BENCH.barrel;
  const ri = 3.9;
  const y0 = -3;
  const prof = [[ri, y0], [r, y0], [r, len], [ri, len], [ri, y0]].map(([a, b]) => new THREE.Vector2(a, b));
  const gl = glass(BRAND.ink, { base: 0, rim: 0.3, power: 2.4, edge: 0.4, spec: 0.35, through: 0.3 });
  const tube = new THREE.Mesh(new THREE.LatheGeometry(prof, 72), gl);
  g.add(tube);
  asShell(tube, 22);
  // the rifling: right-hand, half a turn along the tube, on the bore's wall
  const pos = [];
  const N = 64;
  for (let i = 0; i < grooves; i++) {
    const a0 = (i / grooves) * TAU;
    for (let j = 0; j < N; j++) {
      const t0 = j / N;
      const t1 = (j + 1) / N;
      const p = (t) => [ri * Math.sin(a0 + Math.PI * t), y0 + (len - y0) * t, ri * Math.cos(a0 + Math.PI * t)];
      pos.push(...p(t0), ...p(t1));
    }
  }
  const rg = new LineSegmentsGeometry();
  rg.setPositions(pos);
  const rifling = new LineSegments2(rg, lineMat(BRAND.ink, 1.8, { opacity: 0.4 }));
  rifling.renderOrder = 3;
  g.add(rifling);
  const ringPos = [];
  for (const [y, rr] of [[y0, r], [len, r], [len, ri], [y0 + 12, r]]) {
    for (let k = 0; k < 64; k++) {
      const a = (k / 64) * TAU;
      const b = ((k + 1) / 64) * TAU;
      ringPos.push(rr * Math.sin(a), y, rr * Math.cos(a), rr * Math.sin(b), y, rr * Math.cos(b));
    }
  }
  const ringG = new LineSegmentsGeometry();
  ringG.setPositions(ringPos);
  const ringsL = new LineSegments2(ringG, lineMat(BRAND.ink, 2.2, { opacity: 0.75 }));
  ringsL.renderOrder = 3;
  g.add(ringsL);
  return { g, gl, lines: [rifling.material, ringsL.material] };
}

function buildCrate() {
  // lying shell (tilt 90): the model's +x is the world's DOWN, the bench floor at x = 16; the crate's length along y
  const part = makePart("crate");
  const woods = [0x7c6449, 0x6b563f, 0x877155].map((c) => {
    const m = solid(c, { rough: 0.86, metal: 0 });
    m.userData.finish = false;
    return m;
  });
  const E = { edgeColor: 0x21180f, edgeOpacity: 0.4, edgeWidth: 1.8 };
  const X0 = -2.4; // the walls' top: the shell's upper half shows above them
  const X1 = 15.95;
  const Y0 = -3;
  const Y1 = 35;
  const Z = 7.6;
  const T = 1.2;
  const L = Y1 - Y0;
  const YC = (Y0 + Y1) / 2;
  const plank = (w, h, d, pos, i, parent = part) => {
    const m = addMesh(part, box(w, h, d, 0.2, 2), woods[i % 3], { pos, ...E });
    parent.add(m);
    return m;
  };
  plank(T, L, 2 * Z, [X1 - T / 2, YC, 0], 0);
  const hh = (X1 - T - X0) / 3;
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) plank(hh - 0.18, L, T, [X0 + hh * (i + 0.5), YC, s * (Z - T / 2)], i + (s > 0 ? 1 : 0));
  for (const y of [Y0 + T / 2, Y1 - T / 2]) for (let i = 0; i < 3; i++) plank(hh - 0.18, T, 2 * Z - 2 * T, [X0 + hh * (i + 0.5), y, 0], i + 2);
  for (const y of [Y0 - 0.6, Y1 + 0.6]) for (const s of [-1, 1]) plank(X1 - X0, 1.2, 1.8, [(X0 + X1) / 2, y, s * (Z - 0.9)], 1);
  for (const y of [Y0 - 0.6, Y1 + 0.6]) plank(1.8, 1.2, 2 * Z - 3.6, [X0 + 2.2, y, 0], 2); // the end battens
  // two wooden saddles: the shell rests in their notch
  const notch = 3.8;
  const top = 1.6;
  const a = Math.sqrt(notch * notch - top * top);
  const outline = [[-6.3, X1 - T], [6.3, X1 - T], [6.3, top], [a, top]];
  const p0 = Math.atan2(top, a);
  for (let i = 1; i < 16; i++) {
    const t = p0 + ((Math.PI - 2 * p0) * i) / 16;
    outline.push([notch * Math.cos(t), notch * Math.sin(t)]);
  }
  outline.push([-a, top], [-6.3, top]);
  const basis = new THREE.Matrix4().makeBasis(new THREE.Vector3(0, 0, 1), new THREE.Vector3(1, 0, 0), new THREE.Vector3(0, 1, 0));
  for (const ys of [6, 14]) {
    const g = plate(outline, 1.5, { bevel: 0.15 }).applyMatrix4(basis).translate(0, ys - 0.75, 0);
    addMesh(part, g, woods[2], E);
  }
  // the lid, hinged on the back top edge, open
  const lid = new THREE.Group();
  lid.position.set(X0, YC, -Z);
  lid.rotation.y = -104 * DEG;
  part.add(lid);
  const w = (2 * Z) / 3;
  for (let i = 0; i < 3; i++) plank(1.0, L, w - 0.18, [-0.5, 0, w * (i + 0.5)], i, lid);
  for (const s of [-1, 1]) plank(0.9, 1.8, 2 * Z - 0.4, [-1.45, s * (L / 2 - 3.5), Z], 1, lid);
  return part;
}

function buildMantel() {
  const part = makePart("mantel");
  const { w, d, h } = BENCH.mantel;
  const stone = solid(0x9b9284, { rough: 0.88, metal: 0 });
  stone.userData.finish = false;
  // the shelf the shell stands on (its top at the base, y 0), and its two corbels
  addMesh(part, box(w + 10, h, d + 2, 0.7, 3), stone, { pos: [0, -h / 2, 1], edgeColor: 0x2a2520, edgeOpacity: 0.35 });
  for (const s of [-1, 1]) addMesh(part, box(9, 14, 16, 0.6, 2), stone, { pos: [s * 33, -h - 7, -3], edgeColor: 0x2a2520, edgeOpacity: 0.35 });
  // the chimney breast behind: courses of stone, each its own tone
  const wall = solid(0xffffff, { rough: 0.92, metal: 0 });
  wall.vertexColors = true;
  wall.userData.finish = false;
  const geos = [];
  const tint = new THREE.Color();
  let row = 0;
  for (let y = -62; y < 76; row++) {
    const hh = 8 + hash(row * 3.1) * 5;
    let x = -80 - (row % 2) * 7;
    let i = 0;
    while (x < 80) {
      const ww = Math.min(80 - x, 13 + hash(row * 17 + i * 5.3) * 12);
      const g = box(ww - 0.55, hh - 0.55, 4, 0.7, 2);
      g.translate(x + ww / 2, y + hh / 2, -d / 2 - 2.05);
      tint.set(0x645b51).multiplyScalar(0.78 + 0.34 * hash(row * 7 + i * 13.7));
      const col = new Float32Array(g.attributes.position.count * 3);
      for (let k = 0; k < col.length; k += 3) {
        col[k] = tint.r;
        col[k + 1] = tint.g;
        col[k + 2] = tint.b;
      }
      g.setAttribute("color", new THREE.BufferAttribute(col, 3));
      geos.push(g);
      x += ww;
      i++;
    }
    y += hh;
  }
  addMesh(part, mergeGeometries(geos), wall, { edgeColor: 0x1b1814, edgeOpacity: 0.3 });
  return part;
}

/* ───────────────────────────────────────────── the shell */
// the exploded view: plan.js gives the ORDER (delays); the lifts are re-spaced here. Retouche 09/12: the clamshell
// opens in two, so the charge barely rises (it shows between the halves) and the inner pieces stand ≈ 0.7 cm apart
// (1 cm under the fuse): the column ends at ≈ 44 cm instead of 70, the camera stays close, every piece in 440–1160.
// The relay keeps 3.4 cm in the charge's bore (its own hole: nothing passes through anything).
const LIFT = { fuse: 11.9, band: -2.5, charge: 1, relay: 2.2, det: 2.85, locks: 3.2, striker: 5.65 };
const SPAN = 0.5;
const FUSE_SPAN = 1.0; // the fuse leaves on the word but rises over the whole cascade: the camera's recul keeps it in frame
const EX = {};
for (const e of EXPLODE) EX[e.part] = { lift: LIFT[e.part] ?? e.lift, delay: e.delay, span: e.part === "fuse" ? FUSE_SPAN : SPAN };
const own = (e, k) => e.lift * out3(clamp01((k - e.delay) / e.span));
const SWING = Math.atan2(0.6, 1.0); // the arms' heads move 0.6 cm out (the fuse's cavity is 1.2 cm wide there)
const PIVOT_Y = 28.3;

export function buildModel() {
  const root = new THREE.Group();
  const carrier = new THREE.Group(); // the crate's jolts (the shell and its crate together: the fuse never moves alone)
  const lifter = new THREE.Group(); //  `bore`: up the gun tube
  root.add(carrier);
  carrier.add(lifter);
  const U = { uRust: { value: 1 }, uSpin: { value: 0 }, uHeat: { value: 0 } };
  const fuseSpin = { value: 0 };
  const CU = chargeUniforms();
  const mk = (name) => makePart(name, { lift: EX[name]?.lift ?? 0, delay: EX[name]?.delay ?? 0, span: SPAN });

  /* the body: steel, cut in two halves */
  const body = mk("body");
  const bodyCut = turned(body, body, bodyLoop(), { keep: aged(U, STEEL), gone: aged(U, STEEL), cap: capMat(0xb3aea4) }, { bevel: 0.1, line: LINE_INK });
  const bodySplit = splitHalves(body, bodyLoop(), bodyCut.keep.material, bodyCut.cap.material, { bevel: 0.1, line: LINE_INK });
  /* the driving band */
  const band = mk("band");
  const bandCut = turned(band, band, bandLoop(), { keep: aged(U, COPPER), gone: aged(U, COPPER), cap: capMat(0xc98559, { metal: 0.4 }) }, { bevel: 0.03, line: LINE_DARK });
  const bandSplit = splitHalves(band, bandLoop(), bandCut.keep.material, bandCut.cap.material, { bevel: 0.03, line: LINE_DARK });
  /* the charge */
  const charge = mk("charge");
  const chargeCut = turned(charge, charge, chargeLoop(), { keep: chargeMat(CU), gone: chargeMat(CU), cap: chargeMat(CU) }, { bevel: 0.08, line: { color: 0x2a221a, opacity: 0.4 } });
  chargeCut.cap.material.side = THREE.DoubleSide;
  /* the relay */
  const relay = mk("relay");
  const relayMat = STEEL_IN(0x6f7276);
  relayMat.userData.finish = false; // the machining rings read as a thread on so plain a tube
  turned(relay, relay, relayLoop(), { keep: relayMat }, { line: LINE_INK, seg: 40 });
  /* the detonator: a brass seat, a copper cup, the dark primer */
  const det = mk("det");
  const detSeat = STEEL_IN(0xbf9f60, { metal: 0.45, rough: 0.35 });
  const detCup = STEEL_IN(0xb4704a, { metal: 0.45, rough: 0.38 });
  const detTop = STEEL_IN(0x3a3230, { metal: 0.1, rough: 0.7 });
  turned(det, det, [[0, 26.05], [0.75, 26.05], [0.75, 26.3], [0, 26.3]], { keep: detSeat }, { line: LINE_DARK, seg: 32 });
  turned(det, det, [[0, 26.3], [0.45, 26.3], [0.45, 27.05], [0.38, 27.1], [0, 27.1]], { keep: detCup }, { line: LINE_DARK, seg: 32 });
  addMesh(det, new THREE.CylinderGeometry(0.3, 0.3, 0.04, 24), detTop, { pos: [0, 27.12, 0], edges: false });
  /* the locks: a disc, two posts, two arms on their pivots, the inertia sleeve round their heads */
  const locks = mk("locks");
  const lockSteel = STEEL_IN(0x8f959b);
  const armMat = STEEL_IN(0xb4b9be, { rough: 0.34 });
  const sleeveMat = STEEL_IN(0x9ea4aa, { rough: 0.38 });
  turned(locks, locks, [[0.2, 27.45], [0.75, 27.45], [0.75, 27.6], [0.2, 27.6]], { keep: lockSteel }, { line: LINE_DARK, seg: 40 });
  const arms = [];
  for (const s of [-1, 1]) {
    addMesh(locks, box(0.16, 0.7, 0.3, 0.03, 1), lockSteel, { pos: [s * 0.32, 27.95, -0.15], edgeColor: 0x1d2226, edgeOpacity: 0.6 });
    const pivot = new THREE.Group();
    pivot.position.set(s * 0.32, PIVOT_Y, 0);
    locks.add(pivot);
    const arm = [[-0.1, 0], [0.1, 0], [0.1, 0.86], [0.03, 1.0], [-0.14, 1.0], [-0.14, 0.9], [-0.1, 0.86]].map(([x, y]) => [s * x, y]);
    if (s < 0) arm.reverse();
    const m = addMesh(locks, plate(arm, 0.3, { bevel: 0.03 }), armMat, { pos: [0, 0, -0.3], edgeColor: 0x1d2226, edgeOpacity: 0.65 });
    pivot.add(m);
    const pin = addMesh(locks, new THREE.CylinderGeometry(0.06, 0.06, 0.4, 12), lockSteel, { rot: [Math.PI / 2, 0, 0], pos: [0, 0.05, -0.15], edges: false });
    pivot.add(pin);
    arms.push(pivot);
  }
  const sleeveG = new THREE.Group();
  locks.add(sleeveG);
  const sleeveCut = turned(locks, sleeveG, sleeveLoop(), { keep: sleeveMat, gone: STEEL_IN(0x9ea4aa, { rough: 0.38 }), cap: capMat(0xc2c6ca) }, { line: LINE_DARK, seg: 48 });
  const lockMats = [armMat, sleeveMat, sleeveCut.gone.material];
  /* the striker: needle down on the detonator, its collar on the arms' hooks, its head under the cap */
  const striker = mk("striker");
  const strikerMat = STEEL_IN(0xc9cbcd, { rough: 0.28, metal: 0.48 });
  turned(striker, striker, strikerLoop(), { keep: strikerMat }, { line: LINE_DARK, seg: 32 });
  /* the fuse: brass, open underneath, its flange, its cap, its pin and notches (they turn with it) */
  const fuse = mk("fuse");
  const fuseMats = { keep: aged({ ...U, uSpin: fuseSpin }, { ...BRASS, spin: fuseSpin }), gone: aged(U, { ...BRASS, spin: fuseSpin }), cap: capMat(0xd6b46e, { metal: 0.45 }) };
  const fuseCut = turned(fuse, fuse, fuseLoop(), fuseMats, { line: LINE_DARK, turn: 40 });
  const fuseTurn = new THREE.Group();
  fuse.add(fuseTurn);
  const dark = solid(0x2b251c, { rough: 0.6, metal: 0.2 });
  for (const s of [-1, 1]) fuseTurn.add(addMesh(fuse, box(0.3, 0.32, 0.46, 0.04, 1), dark, { pos: [s * 1.62, 26.36, 0], edges: false }));
  const pinMat = STEEL_IN(0xa7a9a8, { rough: 0.4 });
  fuseTurn.add(addMesh(fuse, new THREE.CylinderGeometry(SHELL.pin.r, SHELL.pin.r, SHELL.pin.len, 16), pinMat, { pos: [0, PIN_Y, 0], rot: [0, 0, Math.PI / 2], edges: false }));
  fuseTurn.add(addMesh(fuse, new THREE.TorusGeometry(0.45, 0.075, 10, 32), pinMat, { pos: [SHELL.pin.len / 2 + 0.38, PIN_Y - 0.08, 0], edges: false }));
  // the warning liseré: two thin rings of signal (the flange, the cap's foot), their front halves go with the cut
  const warnMat = glow(BRAND.signal, 0);
  const warnFront = [];
  for (const [y, r, t] of [[26.28, 1.735, 0.06], [FC, fo(FC) + 0.015, 0.045]]) {
    for (const front of [false, true]) {
      const m = addMesh(fuse, new THREE.TorusGeometry(r, t, 8, 48, Math.PI), warnMat, { pos: [0, y, 0], rot: [front ? Math.PI / 2 : -Math.PI / 2, 0, 0], edges: false });
      if (front) warnFront.push(m);
    }
  }
  // the gun-metal fades to glass: X-ray
  const gl = glass(BRAND.ink, { base: 0, rim: 0.32, power: 2.6, edge: 0.45, spec: 0.5, through: 0.25 });
  const bodyGlass = new THREE.Mesh(new THREE.LatheGeometry([...bodyOuter(), [0, B.ogive]].map(([r, y]) => new THREE.Vector2(r, y)), 96), gl);
  const fuseGlass = new THREE.Mesh(new THREE.LatheGeometry([[0, F0], ...fuseOuter()].map(([r, y]) => new THREE.Vector2(r, y)), 64), gl);
  body.add(bodyGlass);
  fuse.add(fuseGlass);
  asShell([bodyGlass, fuseGlass], 20);

  const parts = { body, band, charge, relay, det, locks, striker, fuse };
  const inner = [charge, relay, det, locks, striker];
  lifter.add(...Object.values(parts));

  /* the fire's path: a core and a halo along the axis, a bright head (drawn over the pieces) */
  const fireG = new THREE.Group();
  lifter.add(fireG);
  const fireCoreMat = glow(BRAND.signal, 2.4);
  const fireHaloMat = glow(BRAND.signal, 0.55, { additive: true });
  for (const m of [fireCoreMat, fireHaloMat]) m.depthTest = false;
  const fireCore = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, 12, 1, true), fireCoreMat);
  const fireHalo = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, 16, 1, true), fireHaloMat);
  fireCore.renderOrder = 40;
  fireHalo.renderOrder = 41;
  const fireHead = sprite(BRAND.signal, 2.2);
  fireG.add(fireCore, fireHalo, fireHead);

  /* the bench's accessories */
  const twin = buildTwin();
  const barrel = buildBarrel();
  const flashG = new THREE.Group();
  const flashCore = sprite(BRAND.ink, 2.6, 44);
  const flashHalo = sprite(BRAND.signal, 1.1, 43);
  flashG.add(flashHalo, flashCore);
  const crate = buildCrate();
  carrier.add(crate);
  const mantel = buildMantel();
  root.add(twin.g, barrel.g, flashG, mantel);

  const mid = (a) => (a[0] + a[1]) / 2;
  const A = {
    base: anchor(body, 0, 0, 0), body: anchor(bodySplit.halves[0], R, 10, 0), band: anchor(band, BAND.r, mid(BAND.y), 0),
    charge: anchor(charge, CAV.r, mid(CAV.y), 0), relay: anchor(relay, RL.r, 25, 0), det: anchor(det, 0.45, 26.7, 0),
    locks: anchor(locks, 0.78, 28.65, 0), striker: anchor(striker, 0.6, 30.8, 0), fuse: anchor(fuse, 1.55, 28.5, 0),
    tip: anchor(fuse, 0, FTOP, 0), pin: anchor(fuse, SHELL.pin.len / 2 + 0.38, PIN_Y, 0), twin: anchor(twin.g, 0, 16, 0),
    muzzle: anchor(barrel.g, 0, BENCH.barrel.len, 0),
    // the exploded view's callouts: the upper half's back (« Corps »), the charge's front (« Explosif »)
    shellUp: anchor(bodySplit.halves[1], -R, 12, 0), chargeFront: anchor(charge, 0, 14, CAV.r),
  };

  const bodyMats = [bodyCut.keep.material, bodyCut.gone.material];
  const fuseLit = [fuseMats.keep, fuseMats.gone];
  const strikerList = [strikerMat];
  const detList = [detSeat, detCup];
  const relayList = [relayMat];

  return {
    root, parts, A,
    update(P, time) {
      /* ── the exploded view: the fuse first (a quarter turn), the band, then the column pushed piece by piece */
      const k = P.explode;
      const uFuse = clamp01((k - EX.fuse.delay) / SPAN);
      fuse.position.y = own(EX.fuse, k);
      const turn = (Math.PI / 2) * smooth(0, 0.45, uFuse);
      const uBand = clamp01((k - EX.band.delay) / SPAN);
      band.position.y = own(EX.band, k);
      const bs = 1 + 0.05 * smooth(0, 0.06, uBand); // it opens a hair before it slides off its seat
      band.scale.set(bs, 1, bs);
      let y = own(EX.charge, k);
      charge.position.y = y;
      y = Math.max(y, own(EX.relay, k));
      relay.position.y = y;
      y = Math.max(y, own(EX.det, k));
      det.position.y = y;
      y = Math.max(y, own(EX.locks, k));
      locks.position.y = y;
      y = Math.max(y, own(EX.striker, k));
      striker.position.y = y;

      /* ── the locks: engaged at 0 */
      sleeveG.position.y = -SHELL.travel.setback * P.setback;
      arms[0].rotation.z = SWING * P.swing; //  x < 0 arm: its head swings toward −x
      arms[1].rotation.z = -SWING * P.swing;

      /* ── the surface */
      U.uRust.value = P.rust;
      U.uSpin.value = P.spin * TAU;
      fuseSpin.value = P.spin * TAU + turn;
      fuseTurn.rotation.y = fuseSpin.value;
      const heat = smooth(0, 0.5, P.burst);
      U.uHeat.value = heat;
      CU.uAge.value = P.age;
      CU.uBurst.value = heat;
      CU.uLit.value = P.litCharge;
      CU.uRattle.value = P.rattle;
      CU.uTime.value = time;

      /* ── X-ray, the cut */
      const xs = 1 - smooth(0.05, 0.55, P.xray);
      const xg = smooth(0.3, 0.9, P.xray);
      const D = smooth(0.02, 0.15, k); // the clamshell opens before the charge comes out
      const splitOn = k > 0.001;
      const sZ = splitOn ? 0 : xs;
      const cI = P.section;
      fadeMat(bodyCut.keep.material, xs);
      fadeMat(bandCut.keep.material, xs);
      fadeMat(fuseCut.keep.material, xs);
      fadeMat(dark, xs);
      fadeMat(pinMat, P.spin > 0.001 || P.bore > 0.01 ? 0 : xs);
      bodyCut.keep.visible = bandCut.keep.visible = sZ > 0.004;
      fuseCut.keep.visible = fuseTurn.visible = xs > 0.004;
      setCut(bodyCut, cI, sZ);
      setCut(bandCut, cI, sZ);
      bodySplit.g.visible = bandSplit.g.visible = splitOn && xs > 0.004;
      bodySplit.halves[0].position.x = bandSplit.halves[0].position.x = 3.0 * D;
      bodySplit.halves[1].position.x = bandSplit.halves[1].position.x = -4.0 * D;
      setCut(fuseCut, cI, xs);
      setCut(chargeCut, cI, 1);
      setCut(sleeveCut, cI, 1);
      gl.uniforms.uAmount.value = xg;
      bodyGlass.visible = fuseGlass.visible = xg > 0.003;
      for (let i = 0; i < warnFront.length; i++) warnFront[i].visible = cI < 0.3;
      const show = k > 0.001 || P.xray > 0.01 || cI > 0.001 || P.fire > 0.001;
      for (let i = 0; i < inner.length; i++) inner[i].visible = show;
      charge.position.x = P.rattle * 0.04 * Math.sin(time * 61);

      /* ── the fire's path: striker → detonator (0.33) → relay (0.66) → the charge (1) */
      const f = P.fire;
      const yTop = 31.0 + striker.position.y;
      const yDet = 26.7 + det.position.y;
      const yBot = RL.y[0] + relay.position.y;
      const head = f < 0.33 ? yTop + (yDet - yTop) * (f / 0.33) : f < 0.66 ? yDet + (yBot - yDet) * ((f - 0.33) / 0.33) : yBot;
      fireG.visible = f > 0.001;
      if (fireG.visible) {
        const len = Math.max(0.01, yTop - head);
        const fade = 1 - smooth(0.9, 1, f) * 0.5;
        fireCore.position.y = fireHalo.position.y = (yTop + head) / 2;
        fireCore.scale.set(0.07, len, 0.07);
        fireHalo.scale.set(0.32, len, 0.32);
        setGlow(fireCoreMat, 2.4 * fade);
        fireHead.position.y = head;
        fireHead.scale.setScalar(1.8 * (1 - smooth(0.66, 0.76, f)) + 0.001);
      }
      CU.uFire.value = smooth(0.66, 1, f);
      const fS = smooth(0, 0.1, f);
      const fD = smooth(0.26, 0.34, f);
      const fR = smooth(0.34, 0.62, f);

      /* ── the light of the part the voice names (ink), the heart (veille), the fire (signal) */
      emit(bodyMats, 0.1 * P.litBody, 0, 0);
      emit(fuseLit, 0.1 * P.litFuse, 0, 0);
      emit(strikerList, 0.12 * P.litStriker, 0.8 * fS, 0);
      emit(detList, 0.12 * P.litDet, 1.0 * fD, 0);
      emit(relayList, 0.12 * P.litRelay, 0.8 * fR, 0);
      emit(lockMats, 0, 0, 0.85 * P.litLocks);
      // (10/12, Merwan: « c'est quoi tous ces clignotements ») — the fuse glows steady, it no longer throbs
      setGlow(warnMat, P.warn * 0.8 * 2.0);

      /* ── the accessories */
      twin.g.visible = P.twin > 0.01;
      if (twin.g.visible) {
        setPartOpacity(twin.outer, P.twin * xs);
        twin.inner.visible = P.xray > 0.01;
        twin.gl.uniforms.uAmount.value = P.twin * xg;
        for (let i = 0; i < twin.glassMeshes.length; i++) twin.glassMeshes[i].visible = xg > 0.003;
      }
      barrel.g.visible = P.barrel > 0.01;
      if (barrel.g.visible) {
        barrel.gl.uniforms.uAmount.value = P.barrel;
        for (let i = 0; i < barrel.lines.length; i++) barrel.lines[i].opacity = barrel.lines[i].userData.base * P.barrel;
      }
      lifter.position.y = P.bore;
      flashG.visible = P.flash > 0.01;
      if (flashG.visible) {
        const muzzle = P.bore > BENCH.barrel.len * 0.5;
        flashG.position.y = muzzle ? BENCH.barrel.len + 3 : -4;
        flashCore.scale.setScalar((muzzle ? 12 : 8) * P.flash);
        flashHalo.scale.setScalar((muzzle ? 30 : 20) * P.flash);
        flashCore.material.opacity = flashHalo.material.opacity = Math.min(1, P.flash * 1.4);
      }
      crate.visible = P.crate > 0.01;
      if (crate.visible) setPartOpacity(crate, P.crate);
      const r = P.rattle;
      const bump = r > 0 ? Math.pow(Math.max(0, Math.sin(time * 9.1)), 8) + 0.6 * Math.pow(Math.max(0, Math.sin(time * 5.3 + 1.7)), 10) : 0;
      carrier.position.x = -r * 0.9 * bump; // at tilt 90 the model's −x is the world's up
      carrier.rotation.z = r * 0.012 * Math.sin(time * 7.9) * bump;
      mantel.visible = P.mantel > 0.01;
      if (mantel.visible) setPartOpacity(mantel, P.mantel);

      root.visible = P.burst < 0.6;
    },
  };
}
