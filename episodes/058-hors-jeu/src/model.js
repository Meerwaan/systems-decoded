// DOSSIER 058 — Hors-jeu : THE SYSTEM, solid. Centimetres, Y up (plan.js). docs/058-decors.md, « ## model.js ».
//
//   buildModel()      the connected ball: its envelope (32 panels of a truncated icosahedron — 12 dark pentagons,
//                     20 light hexagons, pillowed, their seams sunk), the bladder (glass, its cap lifts open), the
//                     suspension (eight filaments from the bladder wall to the module) and at its centre the
//                     inertial sensor (the light module, its veille light). Centre on the origin, radius BALL.r.
//                     The kicked side is local −x (a pentagon is centred there): the boot comes from −x.
//                     Also its TRACE: the sensor's acceleration against time, drawn by one shader on a plane the
//                     world hangs above the ball; it turns to face the camera (yaw only), never spins with the ball.
//   buildLab()        act 2 on the bench around the ball: the kicker (a glass figure in two boots), ONE tracking
//                     camera on its mast, the strobe (a runner twice, two camera images 16 cm apart, the line, the
//                     ten samples) and the video referee's booth (SET.BOOTH: desk, two screens of our own, the
//                     referee seated with his headset).
//   makeBoot()        a football boot (glass upper, solid sole and studs, its toe light): the kicker's, the
//                     strobe's, and every player's in stade.js.
//   makeTrackCam()    a tracking camera (solid body ≈ 70 cm, veille lens, its cone of view in fine lines): the lab's,
//                     and the ten under the roof in stade.js.
//
// The envelope's panels are drawn by two shaders of our own (a lit one patched on MeshPhysicalMaterial, a glass one):
// they bend the kicked side flat (`squash`) and carry the front of the acceleration (`wave`) in the vertex and
// fragment programs, so the seams, the flat and the light stay on the panels whatever turns or lifts them.
// Nothing is allocated in pose() / update() / set(): uniforms and transforms only.
import * as THREE from "three";
import { LineSegments2 } from "three/addons/lines/LineSegments2.js";
import { LineSegmentsGeometry } from "three/addons/lines/LineSegmentsGeometry.js";
import { BRAND } from "@kit/brand.js";
import { makePart, addMesh, solid, glow, glass, asShell, setGlow, setPartOpacity, box, cyl, anchor, fatLine, lineMat, edgesOf } from "@kit/build3d.js";
import { makeFigure } from "@kit/figure.js";
import { makeSurface, makePool } from "@kit/atmo.js";
import { BALL, LAB } from "./plan.js";

export const MODEL = { radius: BALL.r, sensor: 2.2, bladder: BALL.r - 1.1 };

const DEG = Math.PI / 180;
const clamp01 = (u) => Math.min(1, Math.max(0, u));
const smooth = (a, b, x) => {
  const u = clamp01((x - a) / (b - a));
  return u * u * (3 - 2 * u);
};
const easeIO = (u) => (u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2);
// leaves fast, arrives with a slight overshoot and settles: the panels have weight
const settle = (u) => easeIO(u) + Math.sin(Math.PI * u) ** 2 * 0.05 * (u > 0.5 ? 1 : 0.25);
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const Y = V(0, 1, 0);
const FRONT = V(0, 0, 1);
const INK = new THREE.Color(BRAND.ink);
const VEILLE = new THREE.Color(BRAND.veille);
const SIGNAL = new THREE.Color(BRAND.signal);
/** The direction the bench camera opens the ball from (VIEW.exploded: az −40, el 16): the panels part away from it,
 *  a crown around a window on the bladder. Orbit within ≈ 40° of it while the ball is open. */
const OPEN = V(Math.sin(-40 * DEG) * Math.cos(16 * DEG), Math.sin(16 * DEG), Math.cos(-40 * DEG) * Math.cos(16 * DEG));
/** What the lab reads of the ball: pose() runs before update() every frame (world.js), on one ball. */
const BALL_NOW = { contactX: -BALL.r, contactY: BALL.r };

function setAlpha(mat, a) {
  if (mat.opacity === a) return;
  mat.opacity = a;
  const tr = a < 0.999;
  if (mat.transparent !== tr) {
    mat.transparent = tr;
    mat.needsUpdate = true;
  }
  mat.depthWrite = a > 0.55;
}

/** A soft ball of light: bright where it faces the eye, nothing at its rim — a light that has a place. */
function softDot(color, k = 1, power = 2.6) {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: { uColor: { value: new THREE.Color(color) }, uK: { value: k }, uP: { value: power } },
    vertexShader: /* glsl */ `varying vec3 vN; varying vec3 vV;
      void main(){ vec4 mv = modelViewMatrix * vec4(position, 1.0); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }`,
    fragmentShader: /* glsl */ `uniform vec3 uColor; uniform float uK, uP; varying vec3 vN; varying vec3 vV;
      void main(){ float f = clamp(dot(normalize(vN), normalize(vV)), 0.0, 1.0); gl_FragColor = vec4(uColor * uK * pow(f, uP), 1.0); }`,
  });
}

/* ───────────────────────────────────────────────────────── the envelope's programs */

// shared by every panel: the flat of the kicked side, the front of the acceleration (ball space, unspun)
const U = {
  uSquash: { value: new THREE.Vector4(-1, 0, 0, 0) }, // xyz: toward the boot · w: how flat
  uWave: { value: new THREE.Vector4(-1, 0, 0, 99) }, // WORLD space: xyz toward the boot · w: the front's height along it
  uCentre: { value: new THREE.Vector3() }, // the ball's centre, world
  uWaveK: { value: 0 },
  uWaveColor: { value: VEILLE.clone() },
  uR: { value: BALL.r },
};
const DEFORM = /* glsl */ `
  uniform vec4 uSquash; uniform float uR;
  // the kicked side pressed flat against a plane, the rest bulging a little around it
  vec3 squashed(vec3 p) {
    float s = uSquash.w;
    if (s <= 0.0) return p;
    vec3 d = uSquash.xyz;
    float r = length(p);
    float cut = r * (1.0 - 0.36 * s);
    p -= d * max(0.0, dot(p, d) - cut);
    float h = dot(p, d);
    p += (p - d * h) * (0.07 * s * smoothstep(-0.2 * uR, uR, h));
    return p;
  }
  float flatness(vec3 p) {
    float s = uSquash.w;
    if (s <= 0.0) return 0.0;
    float cut = length(p) * (1.0 - 0.36 * s);
    return smoothstep(cut - 0.5, cut, dot(p, uSquash.xyz));
  }`;
// the front: a band of veille where it passes, a faint wash where it has been — in world space, so that it sweeps
// the parts where they ARE (the ball open or closed): from the boot's side to the centre
const WAVE = /* glsl */ `
  float waveLight(vec3 b) {
    float h = dot(b - uCentre, uWave.xyz);
    float q = (h - uWave.w) / 2.2;
    return uWaveK * (exp(-q * q) + 0.08 * smoothstep(uWave.w - 0.5, uWave.w + 2.5, h));
  }`;
const WAVE_KEYS = ["uSquash", "uR", "uWave", "uCentre", "uWaveK", "uWaveColor"];

/** A lit panel (clear-coated, like the moulded skin of a ball), its seam sunk dark. */
function panelSolid(color) {
  const mat = new THREE.MeshPhysicalMaterial({ color, roughness: 0.44, metalness: 0, clearcoat: 0.55, clearcoatRoughness: 0.3, envMapIntensity: 0.9 });
  mat.userData.finish = false;
  mat.onBeforeCompile = (sh) => {
    for (const k of WAVE_KEYS) sh.uniforms[k] = U[k];
    sh.vertexShader = sh.vertexShader
      .replace("#include <common>", `#include <common>\nattribute float aT;\nvarying float vT;\nvarying vec3 vBall;\n${DEFORM}`)
      .replace(
        "#include <beginnormal_vertex>",
        `#include <beginnormal_vertex>\n{ float fl = flatness(position); float sd = dot(objectNormal, position) >= 0.0 ? 1.0 : -1.0; objectNormal = normalize(mix(objectNormal, uSquash.xyz * sd, fl)); }`,
      )
      .replace("#include <begin_vertex>", `#include <begin_vertex>\ntransformed = squashed(position); vT = aT; vBall = (modelMatrix * vec4(transformed, 1.0)).xyz;`);
    sh.fragmentShader = sh.fragmentShader
      .replace("#include <common>", `#include <common>\nuniform vec4 uWave; uniform vec3 uCentre; uniform float uWaveK; uniform vec3 uWaveColor;\nvarying float vT;\nvarying vec3 vBall;\n${WAVE}`)
      .replace("#include <color_fragment>", `#include <color_fragment>\ndiffuseColor.rgb *= mix(1.0, 0.16, smoothstep(0.93, 1.0, vT));`)
      .replace("#include <emissivemap_fragment>", `#include <emissivemap_fragment>\ntotalEmissiveRadiance += uWaveColor * waveLight(vBall);`);
  };
  mat.customProgramCacheKey = () => "sd058-panel";
  return mat;
}

/** The same panel seen like an X-ray: its lip and its seam drawn, the pentagons a shade fuller. */
function panelGlass(fill) {
  const uniforms = { uAmount: { value: 0 }, uFill: { value: fill }, uInk: { value: INK.clone() } };
  for (const k of WAVE_KEYS) uniforms[k] = U[k];
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms,
    vertexShader: /* glsl */ `attribute float aT; varying float vT; varying vec3 vBall; varying vec3 vN; varying vec3 vV;
      ${DEFORM}
      void main(){
        vec3 n = normalize(mix(normal, uSquash.xyz, flatness(position)));
        vec3 sp = squashed(position);
        vT = aT; vBall = (modelMatrix * vec4(sp, 1.0)).xyz;
        vec4 mv = modelViewMatrix * vec4(sp, 1.0);
        vN = normalize(normalMatrix * n); vV = normalize(-mv.xyz);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */ `uniform vec3 uInk, uWaveColor, uCentre; uniform float uAmount, uFill, uWaveK; uniform vec4 uWave;
      varying float vT; varying vec3 vBall; varying vec3 vN; varying vec3 vV;
      ${WAVE}
      void main(){
        if (uAmount < 0.003) discard;
        float g = clamp(1.0 - abs(dot(normalize(vN), normalize(vV))), 0.0, 1.0);
        float rim = 0.36 * pow(g, 2.4) + 0.3 * smoothstep(0.62, 0.97, g);
        float w = max(fwidth(vT), 1e-4);
        float seam = smoothstep(0.9 - w, 0.97, vT);
        vec3 col = uInk * (uFill + rim + 1.3 * seam) + uWaveColor * waveLight(vBall);
        gl_FragColor = vec4(col * uAmount, 1.0);
      }`,
  });
}

/* ───────────────────────────────────────────────────────── the envelope's geometry */

/** The 32 faces of a truncated icosahedron on the unit sphere, a pentagon centred on −x, the bottom on a seam. */
function footballFaces() {
  const phi = (1 + Math.sqrt(5)) / 2;
  const P = [];
  for (const a of [-1, 1]) for (const b of [-1, 1]) P.push(V(0, a, b * phi), V(a, b * phi, 0), V(b * phi, 0, a));
  P.forEach((p) => p.normalize().applyAxisAngle(Y, Math.atan(-1 / phi)));
  const near = (i, j) => i !== j && P[i].dot(P[j]) > 0.4;
  const faces = [];
  for (let i = 0; i < 12; i++) {
    const v = P[i];
    const t1 = V(0, 1, 0).cross(v);
    if (t1.lengthSq() < 1e-4) t1.set(1, 0, 0).cross(v);
    t1.normalize();
    const t2 = v.clone().cross(t1);
    const nb = P.filter((_, j) => near(i, j)).sort((a, b) => Math.atan2(a.dot(t2), a.dot(t1)) - Math.atan2(b.dot(t2), b.dot(t1)));
    faces.push({ kind: "pent", corners: nb.map((n) => v.clone().lerp(n, 1 / 3).normalize()) });
  }
  const L = (p, q, u) => p.clone().lerp(q, u).normalize();
  for (let i = 0; i < 12; i++)
    for (let j = i + 1; j < 12; j++)
      for (let k = j + 1; k < 12; k++) {
        if (!(near(i, j) && near(j, k) && near(i, k))) continue;
        const [a, b, c] = [P[i], P[j], P[k]];
        faces.push({ kind: "hex", corners: [L(a, b, 1 / 3), L(a, b, 2 / 3), L(b, c, 1 / 3), L(b, c, 2 / 3), L(c, a, 1 / 3), L(c, a, 2 / 3)] });
      }
  for (const f of faces) {
    f.n = f.corners.reduce((s, p) => s.add(p), V(0, 0, 0)).normalize();
    const [p0, p1, p2] = f.corners;
    if (p1.clone().sub(p0).cross(p2.clone().sub(p0)).dot(f.n) < 0) f.corners.reverse();
  }
  return faces;
}

const RINGS = [0, 0.3, 0.55, 0.74, 0.86, 0.93, 0.97, 1];
/** One panel: a pillowed spherical tile with a thickness (outer skin, inner side, the wall of its seam). `aT`: 0 at
 *  its centre → 1 on its border (the seam). `shell`: the outer skin alone, for the glass. */
function panelGeometry(face, R, { groove = 0.42, thick = 0.42, gap = 0.024, sub = 7 } = {}) {
  const c = face.n;
  const n = face.corners.length;
  const edge = [];
  for (let i = 0; i < n; i++)
    for (let s = 0; s < sub; s++) edge.push(face.corners[i].clone().lerp(face.corners[(i + 1) % n], s / sub).normalize().lerp(c, gap).normalize());
  const M = edge.length;
  const rOf = (t) => R + 0.1 * (1 - t * t) - groove * Math.pow(smooth(0.6, 1, t), 1.4);
  const d = V(0, 0, 0);
  const dir = (t, m) => d.copy(c).multiplyScalar(1 - t).addScaledVector(edge[m], t).normalize();
  const surface = (depth, flip) => {
    const pos = [...c.clone().multiplyScalar(rOf(0) - depth).toArray()];
    const at = [0];
    const idx = [];
    for (let r = 1; r < RINGS.length; r++)
      for (let m = 0; m < M; m++) {
        pos.push(...dir(RINGS[r], m).multiplyScalar(rOf(RINGS[r]) - depth).toArray());
        at.push(RINGS[r]);
      }
    const ring = (r, m) => 1 + (r - 1) * M + (m % M);
    const tri = (a, b, e) => (flip ? idx.push(a, e, b) : idx.push(a, b, e));
    for (let m = 0; m < M; m++) tri(0, ring(1, m), ring(1, m + 1));
    for (let r = 1; r < RINGS.length - 1; r++)
      for (let m = 0; m < M; m++) {
        tri(ring(r, m), ring(r + 1, m), ring(r + 1, m + 1));
        tri(ring(r, m), ring(r + 1, m + 1), ring(r, m + 1));
      }
    return { pos, at, idx };
  };
  const wall = { pos: [], at: [], idx: [] };
  for (let m = 0; m < M; m++) {
    dir(1, m);
    wall.pos.push(d.x * rOf(1), d.y * rOf(1), d.z * rOf(1), d.x * (rOf(1) - thick), d.y * (rOf(1) - thick), d.z * (rOf(1) - thick));
    wall.at.push(1, 1);
  }
  for (let m = 0; m < M; m++) {
    const o = 2 * m;
    const o2 = 2 * ((m + 1) % M);
    wall.idx.push(o, o + 1, o2 + 1, o, o2 + 1, o2);
  }
  const merge = (parts) => {
    const g = new THREE.BufferGeometry();
    const pos = [];
    const at = [];
    const idx = [];
    let base = 0;
    for (const p of parts) {
      pos.push(...p.pos);
      at.push(...p.at);
      for (const k of p.idx) idx.push(k + base);
      base += p.pos.length / 3;
    }
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute("aT", new THREE.Float32BufferAttribute(at, 1));
    g.setIndex(idx);
    g.computeVertexNormals();
    return g;
  };
  const outer = surface(0, false);
  return { solid: merge([outer, surface(thick, true), wall]), shell: merge([outer]) };
}

/* ───────────────────────────────────────────────────────── the trace */

// the sensor's acceleration: a ball rolling (a small wobble), the contact (a sharp peak and its ringing)
const TRACE_GLSL = /* glsl */ `
  float tsig(float x) { return 0.34 * sin(x * 1.31 + 0.4) * sin(x * 0.37 + 2.1) + 0.17 * sin(x * 2.3 + 1.3); }
  float tspike(float x, float h) { float a = x / 0.55; float b = (x - 1.3) / 0.75; return h * (exp(-a * a) - 0.2 * exp(-b * b)); }
  float tval(float x, float off, float h) { return tsig(x + off) + tspike(x, h); }
  float curveD(vec2 p, float off, float h) {
    float y = tval(p.x, off, h);
    float dy = (tval(p.x + 0.05, off, h) - tval(p.x - 0.05, off, h)) * 10.0;
    return abs(p.y - y) / sqrt(1.0 + dy * dy);
  }
  float dotsD(vec2 p, float off, float h, float sp) {
    float k = floor((p.x + off) / sp + 0.5);
    float xk = k * sp - off;
    return length(vec2(p.x - xk, p.y - tval(xk, off, h)));
  }
  float ink(float d, float w, float px) { return 1.0 - smoothstep(w - px, w + px, d); }
  // the date mark: a fine upright through the peak, a caret above it
  float dateMark(vec2 p, float h, float px) {
    float mw = max(0.12, 0.8 * px);
    float stem = ink(abs(p.x), mw, px) * step(-2.6, p.y) * (1.0 - smoothstep(h + 1.0, h + 1.0 + px, p.y));
    float y = p.y - h - 1.3;
    float caret = step(0.0, y) * step(y, 1.2) * ink(abs(p.x), y * 0.55, px);
    return max(stem, caret);
  }`;

function traceMaterial() {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    uniforms: { uAmount: { value: 0 }, uSpike: { value: 0 }, uStream: { value: 0 }, uScroll: { value: 0 }, uInk: { value: INK.clone() }, uVeille: { value: VEILLE.clone() } },
    vertexShader: /* glsl */ `varying vec2 vP; void main(){ vP = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: /* glsl */ `uniform float uAmount, uSpike, uStream, uScroll; uniform vec3 uInk, uVeille; varying vec2 vP;
      ${TRACE_GLSL}
      void main(){
        if (uAmount < 0.003) discard;
        vec2 p = vec2(vP.x, vP.y + 4.0); // the curve's rest line at y = −4
        float px = max(fwidth(vP.x), 1e-4);
        float H = 11.0 * uSpike;
        float hw = max(0.22, px), dr = max(0.44, 1.7 * px);
        float curve = mix(ink(curveD(p, 3.7, H), hw, px), ink(curveD(p, uScroll, H), hw, px), uStream);
        float dots = mix(ink(dotsD(p, 3.7, H, 1.6), dr, px), ink(dotsD(p, uScroll, H, 1.6), dr, px), uStream);
        float axis = ink(abs(p.y + 1.7), max(0.07, 0.8 * px), px) * 0.3;
        float mark = dateMark(p, H, px) * smoothstep(0.05, 0.3, uSpike);
        float edge = smoothstep(17.0, 13.0, abs(p.x));
        vec3 col = uVeille * (0.95 * curve + 1.25 * dots) + uInk * (axis + 0.9 * mark);
        gl_FragColor = vec4(col * edge * uAmount, 1.0);
      }`,
  });
}

/**
 * The ball. `pose(p, time)` every frame, p (all 0 → 1 unless said):
 *   explode  the panels part away from the bench camera's side (OPEN) and lift into a crown, the half toward the
 *            camera first (≈ 0.6: that half is open); the kicked pentagon only lifts off along −x (first, done by
 *            0.45: the boot hits it there); the bladder's cap lifts off: the suspension and the sensor in the clear
 *   xray     the envelope turns to glass (its seams stay drawn): the sensor seen inside the whole ball (the hook)
 *   squash   the kicked side (−x) presses flat against the boot (0.5–0.6: a flat of ≈ 6 cm across)
 *   wave     the front of the acceleration, a band of veille from the kicked side (0) to the centre (0.7: the
 *            sensor flares), on through the far side as it fades (1)
 *   heart    the sensor's light (0.3 at rest … 2.4 at its peak; never above 3), breathing slowly
 *   trace    the acceleration trace is drawn (0 none → 1 whole)
 *   spike    its contact peak rises, and the upright that dates it (0 flat → 1 the peak) — with stream 0
 *   stream   0 the trace stands still, 1 it scrolls (the samples flowing past, 5 cm/s)
 * A: centre, contact (the kicked side's surface), panel (the kicked pentagon), bladder, suspension, sensor (the
 *    module's top), peak (the top of the trace's date mark).
 */
export function buildModel() {
  const root = new THREE.Group();
  const R = MODEL.radius;
  const BL = MODEL.bladder;

  // ── the envelope
  const envelope = makePart("envelope");
  const mats = {
    pent: { solid: panelSolid(0x2b3034), glass: panelGlass(0.13) },
    hex: { solid: panelSolid(0xc4bfb3), glass: panelGlass(0.02) },
    hit: { solid: panelSolid(0x2b3034), glass: panelGlass(0.13) },
  };
  const faces = footballFaces();
  const hitIdx = faces.reduce((best, f, i) => (f.n.x < faces[best].n.x ? i : best), 0);
  const panels = faces.map((f, i) => {
    const hit = i === hitIdx;
    const m = hit ? mats.hit : mats[f.kind];
    const geo = panelGeometry(f, R);
    const group = new THREE.Group();
    const skin = new THREE.Mesh(geo.solid, m.solid);
    skin.castShadow = skin.receiveShadow = true;
    const shell = new THREE.Mesh(geo.shell, m.glass);
    shell.renderOrder = 22;
    group.add(skin, shell);
    envelope.add(group);
    const th = Math.acos(Math.min(1, Math.max(-1, f.n.dot(OPEN))));
    const axis = OPEN.clone().cross(f.n);
    if (axis.lengthSq() < 1e-6) axis.set(0, 1, 0).cross(f.n);
    axis.normalize();
    // a crown: every panel slides to between 72° and 128° from the camera's side, the front AND the back left open
    return hit
      ? { group, skin, n: f.n, axis, turn: 0, lift: 6, delay: 0, span: 0.45 }
      : { group, skin, n: f.n, axis, turn: (72 + 0.31 * (th / DEG)) * DEG - th, lift: 6.5, delay: 0.42 * (th / Math.PI), span: 0.5 };
  });
  const hitPanel = panels[hitIdx];

  // ── the bladder: a bowl and a cap, the cut at y 6.5
  const bladder = makePart("bladder");
  const CUT = 6.5;
  const CAP = Math.acos(CUT / BL);
  const bladderMat = glass(BRAND.ink, { base: 0.006, rim: 0.34, edge: 0.45, spec: 0.35, through: 0.2 });
  const capMat = glass(BRAND.ink, { base: 0.006, rim: 0.34, edge: 0.45, spec: 0.35, through: 0.2 });
  const bowl = new THREE.Mesh(new THREE.SphereGeometry(BL, 64, 36, 0, Math.PI * 2, CAP, Math.PI - CAP), bladderMat);
  const cap = new THREE.Mesh(new THREE.SphereGeometry(BL, 64, 12, 0, Math.PI * 2, 0, CAP), capMat);
  asShell([bowl], 18);
  asShell([cap], 18);
  const lipR = Math.sqrt(BL * BL - CUT * CUT);
  const lip = (y) => fatLine(Array.from({ length: 65 }, (_, i) => [lipR * Math.cos((i / 64) * Math.PI * 2), y, lipR * Math.sin((i / 64) * Math.PI * 2)]), { color: BRAND.ink, width: 2, opacity: 0.55 });
  const capPivot = new THREE.Group();
  capPivot.add(cap, lip(CUT));
  bladder.add(bowl, lip(CUT), capPivot);
  const CAP_AXIS = V(OPEN.z, 0, -OPEN.x).normalize(); // the cap tips back, away from the camera's side

  // ── the suspension: eight filaments from the module's corners to the bladder wall
  const suspension = makePart("suspension");
  const filMat = solid(0xd6d0c4, { rough: 0.42 });
  const padMat = solid(0xa9a398, { rough: 0.5 });
  const tube = (a, b, r, mat) => {
    const len = a.distanceTo(b);
    const mesh = addMesh(suspension, new THREE.CylinderGeometry(r, r, len, 8, 1), mat, { edges: false });
    mesh.position.copy(a).add(b).multiplyScalar(0.5);
    mesh.quaternion.setFromUnitVectors(Y, b.clone().sub(a).normalize());
    return mesh;
  };
  let susMid = V(0, 0, 0);
  let best = -2;
  for (const sx of [-1, 1])
    for (const sy of [-1, 1])
      for (const sz of [-1, 1]) {
        const a = V(sx * 1.9, sy * 0.62, sz * 1.15);
        const b = V(sx, sy * 0.72, sz).normalize().multiplyScalar(BL - 0.08);
        tube(a, b, 0.1, filMat);
        const pad = addMesh(suspension, cyl(0.55, 0.2, 0.06, 24), padMat, { edges: false });
        pad.position.copy(b);
        pad.quaternion.setFromUnitVectors(Y, b.clone().normalize());
        const facing = b.clone().normalize().dot(OPEN);
        if (facing > best) {
          best = facing;
          susMid = a.clone().lerp(b, 0.55);
        }
      }

  // ── the inertial sensor: a light module, its window and its light
  const sensor = makePart("sensor");
  addMesh(sensor, box(4.2, 1.5, 2.6, 0.34), solid(0xdcd7cc, { rough: 0.36, metal: 0.08, coat: 0.5 }), { edgeOpacity: 0.55 });
  addMesh(sensor, box(2.7, 0.14, 1.6, 0.06), solid(0x262b2f, { rough: 0.3, coat: 0.6 }), { pos: [-0.3, 0.74, 0], edges: false });
  const ledMat = glow(BRAND.veille, 1);
  addMesh(sensor, box(0.9, 0.1, 0.34, 0.04), ledMat, { pos: [0.55, 0.82, 0], edges: false });
  const haloMat = softDot(BRAND.veille, 0.1, 2.8);
  const halo = new THREE.Mesh(new THREE.SphereGeometry(2.2, 32, 16), haloMat);
  halo.position.set(0.55, 0.85, 0);
  halo.renderOrder = 8;
  sensor.add(halo);

  // opened on the bench, the whole ball rises off it (RISE): the crown clears the floor
  const RISE = 10;
  const lifted = new THREE.Group();
  lifted.add(envelope, bladder, suspension, sensor);
  root.add(lifted);
  const parts = { envelope, bladder, suspension, sensor, panels: panels.map((p) => p.group) };

  // ── the trace: hung by the world above the ball; it turns to the camera, every draw
  const trace = new THREE.Group();
  const traceMat = traceMaterial();
  const traceMesh = new THREE.Mesh(new THREE.PlaneGeometry(36, 20).translate(0, 3, 0), traceMat);
  traceMesh.renderOrder = 6;
  const eye = V(0, 0, 0);
  traceMesh.onBeforeRender = (renderer, scene, camera) => {
    eye.setFromMatrixPosition(camera.matrixWorld);
    trace.worldToLocal(eye);
    traceMesh.rotation.y = Math.atan2(eye.x, eye.z);
    traceMesh.updateMatrixWorld();
  };
  trace.add(traceMesh);

  const A = {
    centre: anchor(sensor, 0, 0, 0),
    contact: anchor(root, -R, 0, 0),
    panel: anchor(hitPanel.group, -R - 0.2, 0, 0),
    bladder: anchor(bowl, OPEN.x * BL, Math.min(CUT - 1, OPEN.y * BL), OPEN.z * BL),
    suspension: anchor(suspension, susMid.x, susMid.y, susMid.z),
    sensor: anchor(sensor, 0, 0.8, 0),
    peak: anchor(traceMesh, 0, 9.6, 0),
  };

  const q = new THREE.Quaternion();
  const w = V(0, 0, 0);
  const SOLIDS = [mats.pent.solid, mats.hex.solid, mats.hit.solid];
  const GLASSES = [mats.pent.glass, mats.hex.glass, mats.hit.glass];

  return {
    root, parts, A, trace,
    pose({ explode: k = 0, xray = 0, squash = 0, wave = 0, heart: h = 0.3, trace: tr = 0, spike = 0, stream = 0 } = {}, time = 0) {
      // the kicked side, in ball space (the world spins the ball in the stadium: the flat stays toward the boot)
      const rz = root.rotation.z;
      const kx = -Math.cos(rz);
      const ky = Math.sin(rz);
      U.uSquash.value.set(kx, ky, 0, squash);
      // the front, in world space: from the boot's side (the panels where they are) to the centre at 0.7
      const rise = RISE * settle(clamp01(k / 0.55));
      lifted.position.y = rise;
      const mount = root.parent;
      const yaw = mount ? mount.rotation.y : 0;
      if (mount) U.uCentre.value.set(mount.position.x, mount.position.y + rise, mount.position.z);
      const reach = R + 6.5 * settle(clamp01(k));
      const front = reach * (1 - wave / 0.7);
      const wk = smooth(0, 0.04, wave) * (1 - smooth(0.72, 1, wave));
      U.uWave.value.set(-Math.cos(yaw), 0, Math.sin(yaw), front);
      U.uWaveK.value = 2 * wk;

      // the panels: parted, lifted, kept off the bench floor
      for (const P of panels) {
        const e = settle(clamp01((k - P.delay) / P.span));
        q.setFromAxisAngle(P.axis, P.turn * e);
        P.group.quaternion.copy(q);
        const out = P.lift * e;
        w.copy(P.n).applyQuaternion(q);
        const yc = w.y * (R + out);
        P.group.position.copy(w).multiplyScalar(out);
        if (k > 0) P.group.position.y += Math.max(0, 2.6 - R - rise - yc);
      }
      // glass or solid
      const aS = 1 - smooth(0.02, 0.5, xray);
      const aG = smooth(0.04, 0.5, xray);
      for (const m of SOLIDS) setAlpha(m, aS);
      for (const m of GLASSES) m.uniforms.uAmount.value = aG;
      for (const P of panels) {
        P.skin.visible = aS > 0.004;
        P.skin.castShadow = aS > 0.6;
      }

      // the bladder opens; the front tints it as it crosses
      const eCap = settle(clamp01((k - 0.15) / 0.6));
      capPivot.position.y = 7 * eCap;
      capPivot.quaternion.setFromAxisAngle(CAP_AXIS, 0.42 * eCap);
      const wb = wk * smooth(BL + 1, BL - 1.5, front);
      for (const m of [bladderMat, capMat]) {
        m.uniforms.uColor.value.copy(INK).lerp(VEILLE, 0.75 * wb);
        m.uniforms.uAmount.value = 1 + 0.5 * wb;
      }
      filMat.emissive.copy(VEILLE).multiplyScalar(0.9 * wk * smooth(6.5, 1.5, front));

      // the sensor: a slow breath, the flare when the front reaches the centre
      const flare = wk * Math.exp(-(((wave - 0.7) / 0.08) ** 2));
      const he = Math.min(3, h * (0.9 + 0.1 * Math.sin(time * 2.4)) + 1.6 * flare);
      setGlow(ledMat, Math.min(3, 0.5 + he));
      haloMat.uniforms.uK.value = 0.16 * he;
      halo.scale.setScalar(0.8 + 0.2 * he);

      // the trace (it rises with the opened ball)
      traceMesh.position.y = rise;
      traceMesh.visible = tr > 0.004;
      traceMat.uniforms.uAmount.value = tr;
      traceMat.uniforms.uSpike.value = spike;
      traceMat.uniforms.uStream.value = stream;
      traceMat.uniforms.uScroll.value = time * 5;

      // where the kicked side is now (the anchor, and the lab's boot)
      const reff = R * (1 - 0.36 * squash);
      A.contact.position.set(kx * reff, ky * reff, 0);
      BALL_NOW.contactX = -(reff + hitPanel.lift * settle(clamp01((k - hitPanel.delay) / hitPanel.span)));
      BALL_NOW.contactY = BALL.r + rise;
    },
  };
}

/* ───────────────────────────────────────────────────────── the boot */

// stations from the heel to the toe: [z, half width, bottom, top] (ankle frame: the sole under y −6.3)
const BOOT_ST = [
  [-7.7, 0.8, -5.7, 0.2], [-7.2, 2.4, -6.3, 1.6], [-6, 3.3, -6.3, 2.5], [-3.5, 3.7, -6.3, 2.2], [0, 3.9, -6.3, 0.6],
  [4, 4.3, -6.3, -1.1], [8, 4.6, -6.3, -2.2], [12, 4.55, -6.3, -2.9], [15.5, 4.1, -6.3, -3.5], [18, 3.2, -6.25, -4.1],
  [19.4, 2.1, -6.1, -4.7], [20.1, 0.7, -5.9, -5.3],
];
const bootTop = (z) => {
  for (let i = 0; i < BOOT_ST.length - 1; i++) {
    const [z0, , , t0] = BOOT_ST[i];
    const [z1, , , t1] = BOOT_ST[i + 1];
    if (z <= z1) return t0 + (t1 - t0) * ((z - z0) / (z1 - z0));
  }
  return BOOT_ST[BOOT_ST.length - 1][3];
};
/** A closed loft through the stations: superellipse sections, a centre vertex at each end. */
function loft(st, { M = 28, p = 2.8, grow = 0, heel = true } = {}) {
  const pos = [];
  const idx = [];
  for (const [z, hw, yb, yt] of st) {
    const mid = (yb + yt) / 2;
    const hh = (yt - yb) / 2;
    for (let m = 0; m < M; m++) {
      const a = (m / M) * Math.PI * 2;
      const c = Math.cos(a);
      const s = Math.sin(a);
      pos.push((hw + grow) * Math.sign(c) * Math.pow(Math.abs(c), 2 / p), mid + (hh + grow) * Math.sign(s) * Math.pow(Math.abs(s), 2 / p), z);
    }
  }
  const N = st.length;
  for (let i = 0; i < N - 1; i++)
    for (let m = 0; m < M; m++) {
      const a = i * M + m;
      const b = i * M + ((m + 1) % M);
      const c = (i + 1) * M + m;
      const d = (i + 1) * M + ((m + 1) % M);
      idx.push(a, b, c, b, d, c);
    }
  const tip = pos.length / 3;
  const last = st[N - 1];
  pos.push(0, (last[2] + last[3]) / 2, last[0] + 0.2 + grow);
  for (let m = 0; m < M; m++) idx.push(tip, (N - 1) * M + m, (N - 1) * M + ((m + 1) % M));
  if (heel) {
    const h0 = pos.length / 3;
    pos.push(0, (st[0][2] + st[0][3]) / 2, st[0][0] - 0.25);
    for (let m = 0; m < M; m++) idx.push(h0, (m + 1) % M, m);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}
let BOOT_GEO = null;
function bootGeometry() {
  if (BOOT_GEO) return BOOT_GEO;
  const outline = [...BOOT_ST.map(([z, hw]) => [hw + 0.25, z]), ...BOOT_ST.slice().reverse().map(([z, hw]) => [-(hw + 0.25), z])];
  const sole = (() => {
    const shape = new THREE.Shape(outline.map(([x, z]) => new THREE.Vector2(x, z)));
    const g = new THREE.ExtrudeGeometry(shape, { depth: 0.7, bevelEnabled: true, bevelThickness: 0.12, bevelSize: 0.12, bevelSegments: 2, curveSegments: 4 });
    g.rotateX(Math.PI / 2).translate(0, -6.3, 0);
    return g;
  })();
  const laces = [];
  for (const z of [1.5, 3.6, 5.7, 7.8, 9.9]) {
    const y = bootTop(z) + 0.18;
    laces.push(-1.5, y, z, 1.5, y, z + 0.4);
  }
  // the lines that say « boot » from any side: the top line from the collar to the toe, the collar, the toe-cap seam
  const style = [];
  const pt = [];
  for (let z = -3.5; z <= 20; z += 1.5) pt.push([0, bootTop(z) + 0.12, z]);
  for (let i = 0; i < pt.length - 1; i++) style.push(...pt[i], ...pt[i + 1]);
  const loop = (fn, n = 28) => {
    for (let i = 0; i < n; i++) style.push(...fn((i / n) * Math.PI * 2), ...fn(((i + 1) / n) * Math.PI * 2));
  };
  loop((a) => [3.5 * Math.cos(a), 1.9 + 0.5 * Math.sin(a), -4.2 + 2.9 * Math.sin(a)]);
  const [zc, wc, bc, tc] = BOOT_ST[8];
  loop((a) => {
    const c = Math.cos(a);
    const s2 = Math.sin(a);
    return [(wc + 0.06) * Math.sign(c) * Math.pow(Math.abs(c), 2 / 2.8), (bc + tc) / 2 + ((tc - bc) / 2 + 0.06) * Math.sign(s2) * Math.pow(Math.abs(s2), 2 / 2.8), zc];
  });
  BOOT_GEO = {
    upper: loft(BOOT_ST),
    cap: loft(BOOT_ST.slice(8), { grow: 0.14, heel: false }),
    sole,
    stud: cyl(0.55, 1.0, 0.1, 20, 0.85),
    laces: new LineSegmentsGeometry().setPositions(laces),
    style: new LineSegmentsGeometry().setPositions(style),
  };
  return BOOT_GEO;
}

/** A football boot: its origin at the ANKLE joint, the stud tips on y = −8, the toe tip toward +z (as
 *  kit/lib/figure.js's foot: hide the figure's foot, copy its ankle and its quaternion). `set({ glow, hot, fade })`:
 *  `glow` the toe tip's light (the « orteil » point), `hot` 0 ink → 1 signal, `fade` 1 seen → 0 gone. A: toe (the
 *  tip), heel. `tip` (optional, default `fade`): the toe light kept while the boot fades (a past image). */
export function makeBoot() {
  const G = bootGeometry();
  const group = makePart("boot");
  const upperMat = glass(BRAND.ink, { base: 0.045, rim: 0.5, power: 2.2, edge: 0.5, spec: 0.6 });
  const upper = new THREE.Mesh(G.upper, upperMat);
  asShell([upper], 20);
  const capMat = glass(BRAND.ink, { base: 0.12, rim: 0.7, power: 2, edge: 0.4 });
  const toeCap = new THREE.Mesh(G.cap, capMat);
  toeCap.renderOrder = 23;
  const tipMat = softDot(BRAND.ink, 0, 2.2);
  const tip = new THREE.Mesh(new THREE.SphereGeometry(1.9, 24, 12), tipMat);
  tip.position.set(0, -5.75, 19.6);
  tip.renderOrder = 24;
  group.add(upper, toeCap, tip);
  addMesh(group, G.sole, solid(0x454b51, { rough: 0.55, metal: 0.1 }), { edgeOpacity: 0.5, threshold: 40 });
  const studMat = solid(0x2c3136, { rough: 0.5, metal: 0.15 });
  for (const [x, z] of [[2.5, 3.5], [-2.5, 3.5], [2.8, 9.5], [-2.8, 9.5], [0, 15.5], [2.1, -4.5], [-2.1, -4.5]]) addMesh(group, G.stud, studMat, { pos: [x, -7.5, z], edges: false });
  const laceMat = lineMat(BRAND.ink, 2, { opacity: 0.6 });
  const laces = new LineSegments2(G.laces, laceMat);
  laces.renderOrder = 3;
  const styleMat = lineMat(BRAND.ink, 1.8, { opacity: 0.5 });
  const style = new LineSegments2(G.style, styleMat);
  style.renderOrder = 3;
  group.add(laces, style);
  group.userData.part.mats.add(laceMat);
  group.userData.part.mats.add(styleMat);
  const A = { toe: anchor(group, 0, -5.75, 20.2), heel: anchor(group, 0, -4, -7.8) };
  const hue = new THREE.Color();
  return {
    group, A,
    set({ glow: g = 0, hot = 0, fade = 1, tip: tf = fade } = {}) {
      group.visible = fade > 0.01 || g * tf > 0.01;
      upperMat.uniforms.uAmount.value = fade;
      setPartOpacity(group, fade);
      hue.copy(INK).lerp(SIGNAL, hot);
      capMat.uniforms.uColor.value.copy(hue);
      capMat.uniforms.uAmount.value = g * tf;
      toeCap.visible = g * tf > 0.01;
      tipMat.uniforms.uColor.value.copy(hue);
      tipMat.uniforms.uK.value = 1.3 * g * tf;
      tip.visible = g * tf > 0.01;
    },
  };
}

/* ───────────────────────────────────────────────────────── the tracking camera */

const CONE = { h: Math.tan(17 * DEG), v: Math.tan(10 * DEG) };
let CONE_GEO = null;
/** A tracking camera: its origin at the lens, looking along local +z (aim it with group.lookAt), the body ≈ 70 cm
 *  behind it, its yoke under the body (local [0, −21, −40]). `set({ lit, cone, flash, reach })`: `lit` the lens alive
 *  (veille), `cone` its cone of view (four edges and the frame at its far end, fine lines — never a volume), `flash`
 *  one image taken (the lines and the lens a moment brighter), `reach` the cone's length in cm. A: lens. */
export function makeTrackCam() {
  const group = new THREE.Group();
  const body = makePart("trackCam");
  const bodyMat = solid(0x7d848b, { rough: 0.48, metal: 0.25 });
  const darkMat = solid(0x2c3136, { rough: 0.45, metal: 0.25 });
  addMesh(body, box(30, 30, 58, 2.6), bodyMat, { pos: [0, 0, -41] });
  addMesh(body, cyl(10.5, 12, 0.6, 48).rotateX(Math.PI / 2), darkMat, { pos: [0, 0, -6.5] });
  addMesh(body, cyl(11.2, 1.6, 0.4, 48).rotateX(Math.PI / 2), solid(0xa3a9ae, { rough: 0.35, metal: 0.3 }), { pos: [0, 0, -1.2] });
  addMesh(body, box(34, 1.6, 36, 0.5), darkMat, { pos: [0, 16.4, -27] });
  addMesh(body, box(12, 6, 20, 1), darkMat, { pos: [0, -18, -40] });
  const lensMat = glow(BRAND.veille, 0.8);
  addMesh(body, new THREE.CircleGeometry(8.6, 48), lensMat, { pos: [0, 0, -0.3], edges: false });
  const haloMat = softDot(BRAND.veille, 0, 2.6);
  const halo = new THREE.Mesh(new THREE.SphereGeometry(13, 32, 16), haloMat);
  halo.position.z = -0.5;
  halo.renderOrder = 8;
  group.add(body, halo);
  if (!CONE_GEO) {
    const c = [[CONE.h, CONE.v], [-CONE.h, CONE.v], [-CONE.h, -CONE.v], [CONE.h, -CONE.v]];
    const segs = [];
    for (const [x, y] of c) segs.push(0, 0, 0, x, y, 1);
    for (let i = 0; i < 4; i++) segs.push(c[i][0], c[i][1], 1, c[(i + 1) % 4][0], c[(i + 1) % 4][1], 1);
    CONE_GEO = new LineSegmentsGeometry().setPositions(segs);
  }
  const coneMat = lineMat(BRAND.veille, 2.2, { opacity: 0 });
  const cone = new LineSegments2(CONE_GEO, coneMat);
  cone.renderOrder = 3;
  cone.visible = false;
  group.add(cone);
  return {
    group, A: { lens: anchor(group, 0, 0, 0) },
    set({ lit = 0, cone: c = 0, flash = 0, reach = 3000 } = {}) {
      setGlow(lensMat, Math.min(3, 0.5 + 1.5 * lit + flash));
      haloMat.uniforms.uK.value = 0.3 * lit + 0.6 * flash;
      cone.visible = c > 0.01;
      cone.scale.setScalar(Math.max(1, reach));
      coneMat.opacity = Math.min(1, c * (0.62 + 0.5 * flash));
      coneMat.color.copy(VEILLE).multiplyScalar(1 + 0.8 * flash);
    },
  };
}

/* ───────────────────────────────────────────────────────── the booth's screens (our own pictures) */

const SCREEN_HEAD = /* glsl */ `varying vec2 vUv; uniform float uAmount, uSlide; uniform vec3 uInk, uVeille, uSignal;
  float seg(vec2 p, vec2 a, vec2 b) { vec2 pa = p - a, ba = b - a; float h = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0); return length(pa - ba * h); }
  // the four corner marks of a viewfinder: m from the edges, arms l long
  float corners(vec2 p, vec2 size, float m, float l) {
    vec2 c = size * 0.5;
    vec2 q = abs(p - c);
    vec2 k = c - vec2(m);
    float dh = length(vec2(max(abs(q.x - (k.x - l * 0.5)) - l * 0.5, 0.0), q.y - k.y));
    float dv = length(vec2(q.x - k.x, max(abs(q.y - (k.y - l * 0.5)) - l * 0.5, 0.0)));
    return min(dh, dv);
  }`;
function screenMaterial(fragment) {
  return new THREE.ShaderMaterial({
    uniforms: { uAmount: { value: 1 }, uSlide: { value: 0 }, uInk: { value: INK.clone() }, uVeille: { value: VEILLE.clone() }, uSignal: { value: SIGNAL.clone() } },
    vertexShader: /* glsl */ `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: fragment,
  });
}
// the frozen image: a band of grass in perspective, the line that slides onto the defender, the toe past it
const MAIN_SCREEN = /* glsl */ `${SCREEN_HEAD}
  ${TRACE_GLSL}
  void main(){
    vec2 p = vec2(vUv.x * 1.7778, vUv.y);
    float px = max(fwidth(p.x), 1e-4);
    vec3 col = vec3(0.022, 0.03, 0.034);
    vec2 vp = vec2(1.12, 0.94);
    float hz = 0.72;
    float grass = 1.0 - smoothstep(hz - 0.1, hz, p.y);
    float sx = (p.x - vp.x) / max(vp.y - p.y, 0.05);
    float s = sin(sx * 7.0);
    float st = smoothstep(-fwidth(s) - 0.02, fwidth(s) + 0.02, s);
    col += uInk * (0.03 + 0.03 * st) * grass;
    // the line: through the vanishing point, its foot sliding from the left onto the defender
    float xf = 0.86;
    #define LX(Q) (vp.x + (xf - vp.x) * (vp.y - (Q)) / vp.y)
    float bx = mix(0.25, xf, uSlide);
    float lineD = seg(p, vp, vec2(bx, 0.0));
    vec3 lineC = mix(uInk * 0.7, uVeille * 1.25, smoothstep(0.85, 1.0, uSlide));
    col = mix(col, lineC, ink(lineD, 0.007, px) * (1.0 - smoothstep(hz - 0.02, hz, p.y)));
    // the defender (further: smaller), his heel on the line
    float S = 1.4;
    vec2 d0 = vec2(LX(0.2) - 0.015, 0.2);
    float fig = seg(p, d0 + S * vec2(0.0, 0.11), d0 + S * vec2(0.0, 0.21));
    fig = min(fig, length(p - d0 - S * vec2(0.0, 0.245)) - S * 0.02);
    fig = min(fig, seg(p, d0 + S * vec2(0.0, 0.11), d0 + S * vec2(-0.03, 0.0)));
    fig = min(fig, seg(p, d0 + S * vec2(0.0, 0.11), d0 + S * vec2(0.035, 0.0)));
    fig = min(fig, seg(p, d0 + S * vec2(0.0, 0.19), d0 + S * vec2(-0.045, 0.12)));
    fig = min(fig, seg(p, d0 + S * vec2(0.0, 0.19), d0 + S * vec2(0.04, 0.12)));
    // the attacker (nearer), running, his toe past the line
    S = 1.8;
    vec2 a0 = vec2(LX(0.03) - 0.1, 0.03);
    vec2 hip = a0 + S * vec2(0.0, 0.12), knee = a0 + S * vec2(0.045, 0.07), toe = vec2(LX(0.035) + 0.02, 0.035);
    float att = min(min(seg(p, hip, knee), seg(p, knee, toe)), min(seg(p, hip, hip + S * vec2(-0.035, -0.05)), seg(p, hip + S * vec2(-0.035, -0.05), hip + S * vec2(-0.075, -0.03))));
    att = min(att, min(seg(p, hip, hip + S * vec2(0.015, 0.1)), length(p - hip - S * vec2(0.022, 0.135)) - S * 0.02));
    att = min(att, min(seg(p, hip + S * vec2(0.012, 0.085), hip + S * vec2(0.06, 0.05)), seg(p, hip + S * vec2(0.012, 0.085), hip + S * vec2(-0.04, 0.06))));
    col = mix(col, uInk * 0.85, ink(min(fig, att), 0.0075, px));
    col = mix(col, uSignal * (0.7 + 0.8 * smoothstep(0.85, 1.0, uSlide)), ink(length(p - toe), 0.016, px));
    // the viewfinder's corners
    col = mix(col, uInk * 0.5, ink(corners(p, vec2(1.7778, 1.0), 0.045, 0.07), 0.003, px));
    gl_FragColor = vec4(col * uAmount, 1.0);
  }`;
// the second screen: the sensor's trace, its peak dated
const SIDE_SCREEN = /* glsl */ `${SCREEN_HEAD}
  ${TRACE_GLSL}
  void main(){
    vec2 p = vec2((vUv.x - 0.5) * 30.0, (vUv.y - 0.36) * 16.9);
    float px = max(fwidth(p.x), 1e-4);
    vec3 col = vec3(0.022, 0.03, 0.034);
    float H = 9.0;
    float curve = ink(curveD(p, 3.7, H), max(0.22, px), px);
    float dots = ink(dotsD(p, 3.7, H, 1.6), max(0.42, 1.6 * px), px);
    float axis = ink(abs(p.y + 1.7), max(0.07, 0.8 * px), px) * 0.35;
    float mark = dateMark(p, H, px);
    col += uVeille * (0.9 * curve + 1.1 * dots) * smoothstep(14.5, 12.0, abs(p.x)) + uInk * (axis + 0.8 * mark);
    col = mix(col, uInk * 0.5, ink(corners(vUv * vec2(30.0, 16.9), vec2(30.0, 16.9), 0.8, 1.3), 0.06, px));
    gl_FragColor = vec4(col * uAmount, 1.0);
  }`;

/* ───────────────────────────────────────────────────────── the lab */

// the kicker's swing: [kick, ankle x, ankle y, toe angle (deg, in the x–y plane)]; at 1 the toe is solved on the ball
const KICK = [[0, -86, 52, -112], [0.5, -62, 27, -72], [1, -30, 19, -6], [1.3, -16, 31, 56]];
const cr = (p0, p1, p2, p3, u) => 0.5 * (2 * p1 + (p2 - p0) * u + (2 * p0 - 5 * p1 + 4 * p2 - p3) * u * u + (3 * p1 - p0 - 3 * p2 + p3) * u * u * u);

/**
 * The lab, on the bench around the ball (places: plan.js → LAB). `update(p, time)`, p:
 *   kicker  the kicker seen (0 → 1)          kick    his swing: 0 drawn back → 1 the toe on the kicked panel (on the
 *           ball as it is: closed, squashed or with that panel lifted) → 1.3 the follow-through, over the ball
 *   lab     the tracking camera, its cone and the strobe seen (0 → 1)
 *   frames  0 none · 0.25 → 0.5 image 1 (the runner, his toe 8 cm behind the line; the camera takes it) · 0.5 → 0.75
 *           image 2 (16 cm further, his toe 8 cm past it, in signal; image 1 dims) · 0.8 → 1 the signal arrow
 *           between the two toes, measured
 *   ticks   the ten samples of the sensor between the two images, one after the other (0 → 1); the fifth falls on
 *           the line
 *   booth   the video referee's booth seen (SET.BOOTH)          slide   his line slides onto the defender, in veille (0 → 1)
 * A: kickToe (the kicker's boot tip), cam (the lab camera's lens), toeA, toeB (the runner's toe on each image),
 *    line (the strip at the toes), screen (the booth's main screen), operator (above the video referee's head),
 *    arrow (the middle of the 16 cm), tick (the sample on the line).
 */
export function buildLab() {
  const group = new THREE.Group();
  const v = V(0, 0, 0);
  const t = V(0, 0, 0);

  // ── the kicker. His planted (left) foot stands |LAB.kicker z| to the side of the ball, on −z — away from the
  // bench cameras (az −20 … −100 stand on +z): his right leg swings in the plane z = 0, in front of his body
  const kicker = makeFigure({ shell: true, hands: "flat" });
  kicker.ghost(true);
  const KX = LAB.kicker[0] - 6;
  const KZ = -Math.abs(LAB.kicker[2]) + 8.6;
  const KY = -4;
  kicker.group.position.set(KX, KY, KZ);
  kicker.group.rotation.y = Math.PI / 2;
  kicker.legs.L.foot.visible = false;
  kicker.legs.R.foot.visible = false;
  const kickBoot = makeBoot();
  const plantBoot = makeBoot();
  kicker.group.add(kickBoot.group, plantBoot.group);
  kicker.shadow.visible = true;
  kicker.shadow.position.set(8.6, 0.3 - KY, 12);
  kicker.shadow.scale.set(26, 34, 1);
  kicker.leg("L", V(8.6, 8 - KY, 6));
  plantBoot.group.position.copy(kicker.legs.L.ankle);
  plantBoot.group.quaternion.copy(kicker.legs.L.foot.quaternion);
  group.add(kicker.group);
  const kickAt = (k) => {
    // the contact: the toe tip on the kicked side, the foot nearly level
    const a1 = KICK[2][3] * DEG;
    const c = Math.cos(a1);
    const s = Math.sin(a1);
    const tx = BALL_NOW.contactX - 0.15;
    KICK[2][1] = tx - c * 20.2 - s * 5.75;
    KICK[2][2] = BALL_NOW.contactY - s * 20.2 + c * 5.75;
    const kk = Math.min(1.3, Math.max(0, k));
    let i = 0;
    while (i < KICK.length - 2 && kk > KICK[i + 1][0]) i++;
    const u = (kk - KICK[i][0]) / (KICK[i + 1][0] - KICK[i][0]);
    const k0 = KICK[Math.max(0, i - 1)];
    const k1 = KICK[i];
    const k2 = KICK[i + 1];
    const k3 = KICK[Math.min(KICK.length - 1, i + 2)];
    const ax = cr(k0[1], k1[1], k2[1], k3[1], u);
    const ay = cr(k0[2], k1[2], k2[2], k3[2], u);
    const ang = cr(k0[3], k1[3], k2[3], k3[3], u) * DEG;
    // world → the figure's frame (it faces +x): local = (KZ − wz, wy − KY, wx − KX)
    kicker.leg("R", v.set(KZ, ay - KY, ax - KX), FRONT, t.set(0, Math.sin(ang), Math.cos(ang)));
    kickBoot.group.position.copy(kicker.legs.R.ankle);
    kickBoot.group.quaternion.copy(kicker.legs.R.foot.quaternion);
    kicker.lean(-4 - 5 * Math.min(1, kk));
    kicker.reach("L", v.set(34, 116 + 6 * Math.min(1, kk), 16));
    kicker.reach("R", v.set(-32, 108, -24 + 12 * Math.min(1, kk)));
  };
  kickAt(0);

  // ── the strobe: its floor, the line, a runner on two camera images
  const strobe = new THREE.Group();
  strobe.position.set(...LAB.strobe);
  group.add(strobe);
  const surf = makeSurface({ radius: 120, cell: 4, fade: 46, lift: 4 });
  const patch = surf.group.children[1];
  strobe.add(patch);
  const pool = makePool({ radius: 90 });
  pool.mesh.position.y = 0.06;
  strobe.add(pool.mesh);
  const stripMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: { uColor: { value: VEILLE.clone() }, uAmount: { value: 0 } },
    vertexShader: /* glsl */ `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: /* glsl */ `uniform vec3 uColor; uniform float uAmount; varying vec2 vUv;
      void main(){ float a = smoothstep(0.0, 0.35, vUv.y) * smoothstep(1.0, 0.65, vUv.y); gl_FragColor = vec4(uColor * 1.2 * a * uAmount, 1.0); }`,
  });
  const strip = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 110).rotateX(-Math.PI / 2), stripMat);
  strip.position.y = 0.35;
  const curtainMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    uniforms: { uColor: { value: VEILLE.clone() }, uAmount: { value: 0 } },
    vertexShader: /* glsl */ `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: /* glsl */ `uniform vec3 uColor; uniform float uAmount; varying vec2 vUv;
      void main(){ float a = pow(clamp(1.0 - vUv.y, 0.0, 1.0), 2.4) * smoothstep(0.0, 0.25, vUv.x) * smoothstep(1.0, 0.75, vUv.x); gl_FragColor = vec4(uColor * a * 0.55 * uAmount, 1.0); }`,
  });
  const curtain = new THREE.Mesh(new THREE.PlaneGeometry(150, 18).rotateY(Math.PI / 2), curtainMat);
  curtain.position.y = 9;
  strobe.add(strip, curtain);

  const runners = [0, 1].map((i) => {
    const f = makeFigure({ shell: true, hands: "flat", order: i ? 21 : 19 });
    f.ghost(true);
    f.group.rotation.y = Math.PI / 2;
    f.lean(13);
    f.leg("R", V(-8.6, 16, 30), FRONT, V(0, -0.22, 1)); // the leading foot, on the camera's side (+z)
    f.leg("L", V(8.6, 36, -30), FRONT, V(0, -0.8, 0.35)); // the trailing one, pushed off
    f.reach("L", V(18, 124, 24));
    f.reach("R", V(-20, 104, -24));
    f.legs.L.foot.visible = false;
    f.legs.R.foot.visible = false;
    const lead = makeBoot();
    const trail = makeBoot();
    for (const [b, s] of [[lead, "R"], [trail, "L"]]) {
      f.group.add(b.group);
      b.group.position.copy(f.legs[s].ankle);
      b.group.quaternion.copy(f.legs[s].foot.quaternion);
    }
    f.shadow.visible = true;
    f.shadow.scale.set(60, 40, 1);
    f.shadow.material.uniforms.uAmount.value = 0.25;
    strobe.add(f.group);
    // the leading toe exactly where the image puts it: on z = 0, 8 cm on either side of the line (x = 0)
    strobe.updateMatrixWorld(true);
    const toe = strobe.worldToLocal(lead.A.toe.getWorldPosition(V(0, 0, 0)));
    f.group.position.x += (i ? 1 : -1) * (LAB.stride / 2) - toe.x;
    f.group.position.z -= toe.z;
    strobe.updateMatrixWorld(true);
    return { f, lead, trail, toe: strobe.worldToLocal(lead.A.toe.getWorldPosition(V(0, 0, 0))) };
  });
  const [imgA, imgB] = runners;
  const toeY = imgA.toe.y;
  const ZT = 1.4; // the samples and the arrow stand just in front of the toes
  const ticks = [];
  for (let i = 1; i <= LAB.samples; i++) {
    const x = imgA.toe.x + (LAB.stride * i) / LAB.samples;
    const onLine = Math.abs(x) < 0.05;
    const m = glow(BRAND.veille, 0);
    const dot = new THREE.Mesh(new THREE.SphereGeometry(onLine ? 0.55 : 0.38, 16, 10), m);
    dot.position.set(x, toeY, ZT);
    const stem = new THREE.Mesh(box(0.24, Math.max(0.5, toeY - 0.8), 0.24, 0.05), m);
    stem.position.set(x, 0.35 + Math.max(0.5, toeY - 0.8) / 2, ZT);
    strobe.add(dot, stem);
    ticks.push({ m, dot, stem, k: onLine ? 2.4 : 1.5 });
  }
  const arrowMat = glow(BRAND.signal, 1.5);
  const AY = toeY + 4.5;
  const shaft = new THREE.Mesh(box(1, 0.36, 0.36, 0.08), arrowMat);
  const head = new THREE.Mesh(new THREE.ConeGeometry(0.85, 2, 20).rotateZ(-Math.PI / 2), arrowMat);
  const barA = new THREE.Mesh(box(0.3, 2.6, 0.3, 0.06), arrowMat);
  const barB = new THREE.Mesh(box(0.3, 2.6, 0.3, 0.06), arrowMat);
  barA.position.set(imgA.toe.x, AY, ZT);
  barB.position.set(imgB.toe.x, AY, ZT);
  shaft.position.set(imgA.toe.x, AY, ZT);
  head.position.set(imgB.toe.x - 1, AY, ZT);
  strobe.add(shaft, head, barA, barB);

  // ── the tracking camera on its mast, aimed at the strobe
  const cam = makeTrackCam();
  cam.group.position.set(...LAB.cam);
  const aim = V(LAB.strobe[0], 40, LAB.strobe[2]);
  cam.group.lookAt(aim);
  group.add(cam.group);
  group.updateMatrixWorld(true);
  const yoke = cam.group.localToWorld(V(0, -21, -40));
  const mastMat = solid(0x3f454a, { rough: 0.55, metal: 0.2 });
  const mast = new THREE.Group();
  const pole = new THREE.Mesh(cyl(2.2, yoke.y, 0.3), mastMat);
  pole.position.set(yoke.x, yoke.y / 2, yoke.z);
  const foot = new THREE.Mesh(cyl(16, 2.4, 0.4), mastMat);
  foot.position.set(yoke.x, 1.2, yoke.z);
  pole.castShadow = foot.castShadow = true;
  mast.add(pole, foot);
  group.add(mast);
  const camReach = aim.distanceTo(cam.group.position) * 1.06;

  // ── the booth (SET.BOOTH): a desk, two screens of our own, the video referee seated in his headset
  const booth = new THREE.Group();
  booth.position.set(...LAB.booth);
  group.add(booth);
  const boothGlass = [];
  const boothLines = [];
  const xr = (geo, pos) => {
    const mat = glass(BRAND.ink, { base: 0.008, rim: 0.26, edge: 0.4 });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(...pos);
    const e = edgesOf(geo, { color: BRAND.ink, width: 1.8, opacity: 0.4 });
    mesh.add(e);
    booth.add(mesh);
    boothGlass.push(mat);
    boothLines.push(e.material);
    return mesh;
  };
  xr(box(72, 4, 176, 0.8), [0, 74, 0]);
  xr(box(3, 66, 170, 0.5), [-33, 39, 0]);
  xr(box(66, 70, 3, 0.5), [0, 37, 86]);
  xr(box(66, 70, 3, 0.5), [0, 37, -86]);
  xr(box(46, 6, 46, 1.5), [64, 46, 30]);
  xr(box(6, 52, 44, 1.5), [88, 76, 30]);
  xr(cyl(3, 40, 0.3), [64, 23, 30]);
  xr(cyl(24, 2, 0.4), [64, 1, 30]);
  const bezelMat = solid(0x2a2f33, { rough: 0.5, metal: 0.2 });
  const mainMat = screenMaterial(MAIN_SCREEN);
  const sideMat = screenMaterial(SIDE_SCREEN);
  const monitor = (w, h, mat, pos, yaw) => {
    const g = new THREE.Group();
    g.position.set(...pos);
    g.rotation.y = yaw;
    const bezel = new THREE.Mesh(box(w + 3.2, h + 3.2, 2.6, 0.6), bezelMat);
    bezel.position.z = -1.4;
    const screen = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
    screen.position.z = 0.03;
    const neck = new THREE.Mesh(box(4, 16, 2, 0.4), bezelMat);
    neck.position.set(0, -h / 2 - 8, -2.6);
    const stand = new THREE.Mesh(box(20, 1.4, 16, 0.4), bezelMat);
    stand.position.set(0, -h / 2 - 16, -4);
    g.add(bezel, screen, neck, stand);
    booth.add(g);
    return g;
  };
  const mainScreen = monitor(84, 47.25, mainMat, [-22, 76 + 23.6 + 16.7, 0], Math.PI / 2);
  monitor(46, 25.9, sideMat, [-12, 76 + 12.95 + 16.7, -66], Math.atan2(76, 96));
  const op = makeFigure({ shell: true, hands: "flat" });
  op.ghost(true);
  op.group.position.set(64, -40, 30);
  op.group.rotation.y = -Math.PI / 2;
  op.leg("L", V(10, 48, 40));
  op.leg("R", V(-10, 48, 38));
  op.lean(12);
  op.reach("L", V(14, 117, 42), undefined, { dir: V(0.1, -0.2, 1), palm: V(0, -1, 0) });
  op.reach("R", V(-16, 117, 44), undefined, { dir: V(-0.1, -0.2, 1), palm: V(0, -1, 0) });
  const hsMat = solid(0x3a3f44, { rough: 0.5, metal: 0.15 });
  const band = new THREE.Mesh(new THREE.TorusGeometry(11.3, 0.75, 10, 40, Math.PI), hsMat);
  const cupGeo = cyl(3.4, 2.6, 0.4, 32).rotateZ(Math.PI / 2);
  const cupL = new THREE.Mesh(cupGeo, hsMat);
  const cupR = new THREE.Mesh(cupGeo, hsMat);
  cupL.position.set(11.6, 0, 0);
  cupR.position.set(-11.6, 0, 0);
  const micA = V(11.8, -2, 1.5);
  const micB = V(6, -7.5, 9);
  const mic = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, micA.distanceTo(micB), 8), hsMat);
  mic.position.copy(micA).add(micB).multiplyScalar(0.5);
  mic.quaternion.setFromUnitVectors(Y, micB.clone().sub(micA).normalize());
  op.head.add(band, cupL, cupR, mic);
  booth.add(op.group);

  const A = {
    kickToe: kickBoot.A.toe, cam: cam.A.lens,
    toeA: anchor(strobe, imgA.toe.x, imgA.toe.y, imgA.toe.z), toeB: anchor(strobe, imgB.toe.x, imgB.toe.y, imgB.toe.z),
    line: anchor(strobe, 0, 0.4, 0), screen: anchor(mainScreen, 0, 0, 0.5), operator: anchor(op.head, 0, 14, 0),
    arrow: anchor(strobe, 0, AY + 1, ZT), tick: anchor(strobe, 0, toeY + 0.6, ZT),
  };

  return {
    group, A, kicker, cam, strobe, booth,
    update({ kicker: kv = 0, kick = 0, lab = 0, frames = 0, ticks: tk = 0, booth: bv = 0, slide = 0 } = {}, time = 0) {
      // the kicker
      kicker.group.visible = kv > 0.01;
      if (kv > 0.01) {
        kickAt(kick);
        kicker.body.uniforms.uAmount.value = kv;
        kicker.shadow.material.uniforms.uAmount.value = 0.4 * kv;
      }
      kickBoot.set({ glow: 0.45 * Math.exp(-(((kick - 1) / 0.12) ** 2)), fade: kv }); // the toe lights on the instant of the contact
      plantBoot.set({ fade: kv });

      // the camera and the strobe
      const on = lab > 0.01;
      cam.group.visible = mast.visible = strobe.visible = on;
      const f1 = smooth(0.36, 0.46, frames) * (1 - smooth(0.46, 0.5, frames));
      const f2 = smooth(0.61, 0.71, frames) * (1 - smooth(0.71, 0.75, frames));
      cam.set({ lit: lab, cone: lab * 0.9, flash: Math.max(f1, f2), reach: camReach });
      if (on) {
        surf.grid.uAmount.value = 0.13 * lab;
        pool.uniforms.uAmount.value = 0.12 * lab;
        stripMat.uniforms.uAmount.value = lab;
        curtainMat.uniforms.uAmount.value = lab;
        const a0 = smooth(0.25, 0.5, frames) * lab;
        const a = a0 * (1 - 0.55 * smooth(0.5, 0.75, frames));
        const b = smooth(0.5, 0.75, frames) * lab;
        imgA.f.group.visible = a > 0.01;
        imgB.f.group.visible = b > 0.01;
        imgA.f.body.uniforms.uAmount.value = a;
        imgB.f.body.uniforms.uAmount.value = b;
        imgA.lead.set({ glow: 1.3, hot: 0, fade: a, tip: a0 });
        imgA.trail.set({ fade: a });
        imgB.lead.set({ glow: 1, hot: 1, fade: b });
        imgB.trail.set({ fade: b });
        const u = smooth(0.8, 1, frames);
        arrowMat.color.copy(SIGNAL).multiplyScalar(1.5 * lab);
        shaft.visible = head.visible = barA.visible = u > 0.02;
        barB.visible = u > 0.97;
        shaft.scale.x = Math.max(0.01, (LAB.stride - 2) * u);
        shaft.position.x = imgA.toe.x + ((LAB.stride - 2) * u) / 2;
        head.position.x = imgA.toe.x + (LAB.stride - 2) * u + 1;
        for (let i = 0; i < ticks.length; i++) {
          const tc = ticks[i];
          const s = smooth(i, i + 0.6, tk * ticks.length) * lab;
          tc.dot.visible = tc.stem.visible = s > 0.01;
          setGlow(tc.m, tc.k * s);
        }
      }

      // the booth
      booth.visible = bv > 0.01;
      if (bv > 0.01) {
        for (const m of boothGlass) m.uniforms.uAmount.value = bv;
        for (const m of boothLines) m.opacity = 0.4 * bv;
        op.body.uniforms.uAmount.value = bv;
        mainMat.uniforms.uAmount.value = bv;
        mainMat.uniforms.uSlide.value = slide;
        sideMat.uniforms.uAmount.value = bv;
      }
      void time;
    },
  };
}
