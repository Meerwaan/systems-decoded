// DOSSIER 078 — THE WASH BAY (decor agent, 15/12; journal docs/journal/078-lavage.md). Brief: docs/078-decors.md › lavage.js.
//
//   buildLavage() → { group, env, A, update(p, time, px) }
//     group   added to the scene at the origin by world.js, never moved: the plan.js frame (the car's, at exit 0)
//     env     the bay's panorama as an equirect texture (tube lights, the bright exit, the wet floor) for the car's paint
//             and glass (world.js: scene.environment, 0.6; voiture.js: its own materials)
//     A       anchors (Object3D, they follow what they mark): brush (the top brush's axis, centre), brushLow (its strips'
//             contact on the car), jets (the jet arch's middle), sideL (the left side brush), exit (the door's middle), sun
//     update  sixteen times a frame, nothing allocated. Reads ONLY:
//               gantry  the top brush's axis z (cm; world.js: plan.js gantryZ(clock)) — the gantry, its brushes, its jets
//               exit    cm the car has rolled out (the top brush rides profileY(z + exit); past the car it drops to its rest)
//               spin    the brushes turning (0–1, × GANTRY.rps; the angle runs on `time`)
//               jets    the jet arch spraying (0–1) · foam the foam (0–1) · mist the lit spray in the air (0–1)
//               bay     the bay's light: 1 … 0.45 dimmed (never 0)
//
// A rollover car-wash bay, true scale (standard 064: a real place under a real light — never a grey wall, never a grid):
//   · THE FLOOR is wet resin concrete: a transparent skin (0.9 dry, 0.5 in the puddles, less at grazing angles) over a
//     MIRRORED WORLD (a group scaled −1 in y: the walls in the dark, the tube lights, the open door and the day beyond, a
//     plain gantry) — exact planar reflections for any camera, no extra pass. The car is not mirrored: under it, its shadow.
//   · THE LIGHT has places: four rows of white tube lights along the walls (cores that glow, a soft halo on the steel, a
//     RectAreaLight per row so the paint and the glass carry long highlights), the gantry's own tubes under its beam, and
//     THE DAY at the open exit (−z): a RectAreaLight the door's size, the sky, and A LOW SUN ahead-right — a SpotLight far
//     outside that only gets in through the door (unseen screens cast for it alone), its patch on the floor and the car,
//     and its shaft in the spray (a ray-marched prism: brightest looking into it, the 064's contre-jour).
//   · THE TOP BRUSH (signal: THE threat, the only coloured thing of the set) is ≈ 400 foam strips, never a cylinder: each
//     its own value, dark at the root, foamy at the tip (`foam`), curled back against the spin; a vertex shader lays the
//     strips flat on the body (plan.js PROFILE, crowned across x) and drags them forward. Its axis ROLLS on the car: the
//     highest point a circle of radius r can sit on the profile, minus the squash; never under its rest height.
//   · Two side brushes (dark grey strips), the jet arch (14 nozzles, fans of water that run, cut by the body), water flung
//     off the strips in streaks (GPU, ballistic), foam heaps that the brush leaves on the car and that slide down the glass.
//   · OUTSIDE is baked once (074's idiom): a low day sky, the sun's disc and glory, the forecourt's wet asphalt with the
//     sun's glare, a kerb, a road, low buildings and trees kept out of the sun's line.
// Three colours: signal = the top brush; ink = everything else (white tubes, warm-white sun). No brand, no text, no sign.
import * as THREE from "three";
import { RectAreaLightUniformsLib } from "three/addons/lights/RectAreaLightUniformsLib.js";
import { anchor, mergeGeometries } from "@kit/build3d.js";
import { rng } from "@kit/rng.js";
import { BAY, GANTRY, PROFILE, profileY, SUN } from "./plan.js";
import { dressLavage } from "./habillage.js";

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const mix = (a, b, u) => a + (b - a) * u;
const clamp01 = (x) => Math.min(1, Math.max(0, x));
const smooth = (a, b, x) => { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); };

/* ── tuning (the planche decides) ── */
const TUBE_K = 2.3; //    the tube cores (bloom from 1; above 3 it smears)
const AREA_K = 3.5; //      each wall row's area light
const BEAM_K = 4; //      the gantry beam's area light (straight down on the brush)
const DAY_K = 1.5; //     the open door's area light (the day, warm white)
const SUN_K = 2.4; //       the sun spot (decay 0)
const SHAFT_K = 0.00022; // the sun's shaft in the spray
const ORANGE = 0xff5b2e; // signal: the top brush
const SUN_COL = 0xffdcb4;
const TO_SUN = V(...SUN.dir).normalize(); // from the bay toward the sun (ahead, a little right, 8° up)
const EYE = V(0, 120, -400); //           where the baked haze is seen from
const W0 = BAY.x[1], ZB = BAY.z[0], ZK = BAY.z[1], HY = BAY.y; // 260, −760, 640, 470
const DOOR = BAY.exit; //                 w 340, h 400, z −760
const R = GANTRY.top.r, REST = 106; //     the top brush's radius (strips out) and its axis at rest (no car under it)
const SIDE_X = 142; //                    the side brushes' axes (x): their strips GANTRY.side.gap off the flanks

/* ─────────────────────────────────────────────── the car's top, for the strips, the jets, the foam */

/** The car's top at (x, z car-local): the centreline profile, crowned across x (bonnet wide and flat, cabin narrower). */
function carTop(x, zc) {
  const y = profileY(zc);
  if (y <= 0 || Math.abs(x) > 94) return -1000;
  const cab = smooth(-110, -70, zc) * (1 - smooth(170, 215, zc));
  const d = Math.max(Math.abs(x) - mix(74, 52, cab), 0);
  return y - d * d * mix(0.012, 0.03, cab);
}
const CAR_GLSL = /* glsl */ `
  uniform vec2 uProf[${PROFILE.length}];
  uniform float uExit;
  float carTop(float x, float z) {
    float zc = z + uExit;
    if (zc <= uProf[0].x || zc >= uProf[${PROFILE.length - 1}].x || abs(x) > 94.0) return -1000.0;
    float y = uProf[0].y;
    for (int i = 1; i < ${PROFILE.length}; i++) {
      if (zc <= uProf[i].x) { vec2 a = uProf[i - 1]; vec2 b = uProf[i]; y = mix(a.y, b.y, (zc - a.x) / max(b.x - a.x, 0.001)); break; }
    }
    float cab = smoothstep(-110.0, -70.0, zc) * (1.0 - smoothstep(170.0, 215.0, zc));
    float d = max(abs(x) - mix(74.0, 52.0, cab), 0.0);
    return y - d * d * mix(0.012, 0.03, cab);
  }`;
const NOISE_GLSL = /* glsl */ `
  float h3(vec3 p) { p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
  float vnoise(vec3 x) {
    vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
    return mix(mix(mix(h3(i), h3(i + vec3(1, 0, 0)), f.x), mix(h3(i + vec3(0, 1, 0)), h3(i + vec3(1, 1, 0)), f.x), f.y),
               mix(mix(h3(i + vec3(0, 0, 1)), h3(i + vec3(1, 0, 1)), f.x), mix(h3(i + vec3(0, 1, 1)), h3(i + vec3(1, 1, 1)), f.x), f.y), f.z);
  }`;
/** How much of a point is in the sun's beam (the door's rectangle projected along the sun): 0 … 1. */
const SHAFT_GLSL = /* glsl */ `
  uniform vec3 uSun;
  float inSun(vec3 p) {
    if (p.z < ${ZB.toFixed(1)}) return 1.0;
    float s = (${ZB.toFixed(1)} - p.z) / uSun.z;
    vec3 q = p + uSun * s;
    return smoothstep(${(DOOR.w / 2).toFixed(1)}, ${(DOOR.w / 2 - 30).toFixed(1)}, abs(q.x)) * smoothstep(-5.0, 25.0, q.y) * smoothstep(${DOOR.h.toFixed(1)}, ${(DOOR.h - 30).toFixed(1)}, q.y);
  }`;
const CAR_U = {
  uProf: { value: PROFILE.map(([z, y]) => new THREE.Vector2(z, y)) },
  uExit: { value: 0 },
};
const SUN_U = { value: TO_SUN.clone() };
const TIME_U = { value: 0 };

/* ─────────────────────────────────────────────── the sky (one function: the dome, the env, the haze) */

function skyAt(x, y, z, out) {
  // a clear day with a low sun: blue overhead, a pale horizon away from the sun, amber and a glory toward it
  const c = Math.max(0, x * TO_SUN.x + y * TO_SUN.y + z * TO_SUN.z);
  const t = smooth(0, 0.6, Math.max(0, y));
  const hz = Math.hypot(x, z) || 1, hs = Math.hypot(TO_SUN.x, TO_SUN.z);
  const toward = smooth(-0.4, 1, (x * TO_SUN.x + z * TO_SUN.z) / (hz * hs));
  let r = mix(mix(0.42, 1.0, toward * toward), 0.12, t);
  let g = mix(mix(0.5, 0.74, toward), 0.24, t);
  let b = mix(mix(0.62, 0.52, toward), 0.48, t);
  const glow = 1.6 * c ** 60 + 0.45 * c ** 8 * (1 - t) + 0.12 * c ** 2;
  r += glow; g += glow * 0.74; b += glow * 0.46;
  if (y < 0) { const k = smooth(0, 0.15, -y); r = mix(r, 0.05, k); g = mix(g, 0.05, k); b = mix(b, 0.052, k); }
  out[0] = r; out[1] = g; out[2] = b;
}

/* ─────────────────────────────────────────────── the env: the bay seen from the car (computed once) */

const _c = [0, 0, 0];
/** What a ray from (o) along (d) sees in the bay (cheap: the box, its tubes, its door and the day). depth: one mirror bounce. */
function bayRay(ox, oy, oz, dx, dy, dz, out, depth) {
  const tx = dx > 0 ? (W0 - ox) / dx : dx < 0 ? (-W0 - ox) / dx : 1e9;
  const ty = dy > 0 ? (HY - oy) / dy : dy < 0 ? -oy / dy : 1e9;
  const tz = dz > 0 ? (ZK - oz) / dz : dz < 0 ? (ZB - oz) / dz : 1e9;
  const t = Math.min(tx, ty, tz);
  const hx = ox + dx * t, hy = oy + dy * t, hz = oz + dz * t;
  if (t === tz && dz < 0 && Math.abs(hx) < DOOR.w / 2 && hy < DOOR.h) { // the door: the day
    skyAt(dx, dy, dz, out);
    if (dy < 0.02) { const k = smooth(0.02, -0.05, dy); out[0] = mix(out[0], 0.16, k); out[1] = mix(out[1], 0.15, k); out[2] = mix(out[2], 0.14, k); }
    const c = Math.max(0, dx * TO_SUN.x + dy * TO_SUN.y + dz * TO_SUN.z);
    const core = 22 * c ** 900;
    out[0] += core; out[1] += core * 0.86; out[2] += core * 0.7;
    return;
  }
  if (t === ty && dy < 0) { // the wet floor: dark, and the bay mirrored in it
    if (depth > 0) { out[0] = out[1] = out[2] = 0.03; return; }
    bayRay(hx, 0.01, hz, dx, -dy, dz, out, 1);
    const k = 0.42;
    out[0] = 0.025 + out[0] * k; out[1] = 0.026 + out[1] * k; out[2] = 0.028 + out[2] * k;
    return;
  }
  if (t === ty) { // the ceiling, its beams
    const beam = Math.abs(((hz % 200) + 200) % 200 - 100) > 92 ? 0.6 : 1;
    out[0] = out[1] = out[2] = 0.05 * beam;
    return;
  }
  if (t === tx) { // the steel walls, their tube rows
    let v = 0.13 + 0.05 * smooth(80, 0, hy);
    if (Math.abs(((hz % 100) + 100) % 100 - 50) > 48) v *= 0.6;
    for (const [, ty0] of BAY.tubes) {
      const dyT = Math.abs(hy - ty0);
      v += 7 * smooth(5, 2, dyT) + 0.25 * Math.exp(-dyT / 20);
    }
    out[0] = v; out[1] = v * 1.01; out[2] = v * 1.04;
    return;
  }
  // the front wall round the door, the back roller door
  const v = dz < 0 ? 0.11 : 0.09 * (0.8 + 0.2 * Math.sin(hy * 0.8));
  out[0] = v; out[1] = v; out[2] = v * 1.03;
}
function bayEnv() {
  const W = 512, H = 256;
  const data = new Uint16Array(W * H * 4);
  for (let j = 0; j < H; j++) {
    const th = ((j + 0.5) / H - 0.5) * Math.PI;
    for (let i = 0; i < W; i++) {
      const ph = ((i + 0.5) / W - 0.5) * 2 * Math.PI;
      const x = Math.cos(th) * Math.cos(ph), y = Math.sin(th), z = Math.cos(th) * Math.sin(ph);
      bayRay(0, 120, -80, x, y, z, _c, 0);
      const o = (j * W + i) * 4;
      for (let q = 0; q < 3; q++) data[o + q] = THREE.DataUtils.toHalfFloat(Math.min(_c[q], 30));
      data[o + 3] = THREE.DataUtils.toHalfFloat(1);
    }
  }
  const tex = new THREE.DataTexture(data, W, H, THREE.RGBAFormat, THREE.HalfFloatType);
  tex.mapping = THREE.EquirectangularReflectionMapping;
  tex.colorSpace = THREE.LinearSRGBColorSpace;
  tex.magFilter = tex.minFilter = THREE.LinearFilter;
  tex.needsUpdate = true;
  return tex;
}

/* ─────────────────────────────────────────────── textures (seeded canvases) */

function canvasTex(w, h, draw, { srgb = true, repeat = [1, 1] } = {}) {
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  draw(c.getContext("2d"), w, h);
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(...repeat);
  t.anisotropy = 8;
  return t;
}
/** Soft blobs of a value on a canvas (puddles, stains). */
function blobs(g, r, n, w, h, rad, rgba) {
  for (let i = 0; i < n; i++) {
    const x = r() * w, y = r() * h, rr = rad[0] + r() * (rad[1] - rad[0]);
    const gr = g.createRadialGradient(x, y, 0, x, y, rr);
    gr.addColorStop(0, rgba); gr.addColorStop(0.65, rgba); gr.addColorStop(1, rgba.replace(/[\d.]+\)$/, "0)"));
    g.fillStyle = gr;
    g.save(); g.translate(x, y); g.scale(1, 0.5 + r() * 1.4); g.translate(-x, -y);
    g.beginPath(); g.arc(x, y, rr, 0, Math.PI * 2); g.fill(); g.restore();
  }
}

/* ─────────────────────────────────────────────── materials */

const dimmed = []; // [material, its colour at bay 1]: `bay` dims them together (the autopsy's half-light)
function mat(color, o = {}) {
  const m = new THREE.MeshStandardMaterial();
  m.color.set(color);
  m.roughness = o.rough ?? 0.7;
  m.metalness = o.metal ?? 0;
  if (o.map) m.map = o.map;
  if (o.rmap) m.roughnessMap = o.rmap;
  if (o.bump) { m.bumpMap = o.bump; m.bumpScale = o.bumpScale ?? 1; }
  if (o.env != null) m.envMapIntensity = o.env;
  if (o.double) m.side = THREE.DoubleSide;
  m.userData.finish = false;
  return m;
}
const SUN_DEPTH = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking });
const HIDDEN = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false, side: THREE.DoubleSide });
let SPOT = null;
/** Unseen, casts for the sun only: the bay's walls and roof, so the sun gets in by the door alone. */
function sunOnly(geo) {
  const m = new THREE.Mesh(geo, HIDDEN);
  m.castShadow = true;
  m.customDepthMaterial = SUN_DEPTH;
  m.onBeforeShadow = (r, o, cam, shadowCamera, g, depthMaterial) => {
    const on = shadowCamera === SPOT.shadow.camera;
    depthMaterial.colorWrite = on;
    depthMaterial.depthWrite = on;
  };
  return m;
}
const boxAt = (w, h, d, x, y, z) => new THREE.BoxGeometry(w, h, d).translate(x, y, z);

/* ─────────────────────────────────────────────── outside: baked (074's idiom) */

const _n = V(), _p = V(), _v = V();
const SKY3 = [0, 0, 0];
function bake(geo, albedo, o = {}) {
  const pos = geo.attributes.position, nor = geo.attributes.normal;
  const col = new Float32Array(pos.count * 3);
  const sunK = o.sun ?? 1, haze = o.haze ?? 3200;
  for (let i = 0; i < pos.count; i++) {
    _p.fromBufferAttribute(pos, i);
    _n.fromBufferAttribute(nor, i);
    const s = Math.max(0, _n.dot(TO_SUN)) * sunK;
    const up = 0.5 + 0.5 * _n.y;
    let r = albedo[0] * (0.12 + 0.2 * up + 2.2 * s);
    let g = albedo[1] * (0.14 + 0.26 * up + 2.2 * s * 0.8);
    let b = albedo[2] * (0.18 + 0.36 * up + 2.2 * s * 0.6);
    _v.subVectors(_p, EYE);
    const dist = _v.length();
    _v.divideScalar(dist || 1);
    if (o.glare) { // the low sun on the wet asphalt
      const sp = Math.max(0, _v.x * TO_SUN.x - _v.y * TO_SUN.y + _v.z * TO_SUN.z);
      const k = o.glare * sp ** 30;
      r += k; g += k * 0.78; b += k * 0.55;
    }
    skyAt(_v.x, Math.max(0.03, _v.y), _v.z, SKY3);
    const f = (1 - Math.exp(-dist / haze)) * 0.85;
    col[i * 3] = mix(r, SKY3[0], f);
    col[i * 3 + 1] = mix(g, SKY3[1], f);
    col[i * 3 + 2] = mix(b, SKY3[2], f);
  }
  geo.setAttribute("color", new THREE.BufferAttribute(col, 3));
  return geo;
}
function tree(r, x, z, h, out) {
  const trunk = new THREE.CylinderGeometry(h * 0.025, h * 0.04, h * 0.55, 8).translate(x, h * 0.275, z);
  out.push(bake(trunk.toNonIndexed(), [0.2, 0.17, 0.14], { sun: 0.6 }));
  const n = 4 + ((r() * 4) | 0);
  for (let i = 0; i < n; i++) {
    const rad = h * (0.16 + r() * 0.12);
    const g = new THREE.IcosahedronGeometry(rad, 3);
    const p = g.attributes.position;
    const s1 = r() * 10, s2 = r() * 10;
    for (let k = 0; k < p.count; k++) {
      _p.fromBufferAttribute(p, k).normalize();
      const w = 1 + 0.12 * Math.sin(_p.x * 7 + s1) * Math.sin(_p.y * 6 + s2) + 0.07 * Math.sin(_p.z * 13 + s1 * 2);
      p.setXYZ(k, _p.x * rad * w, _p.y * rad * w * 0.85, _p.z * rad * w);
      g.attributes.normal.setXYZ(k, _p.x, _p.y, _p.z);
    }
    const a = r() * Math.PI * 2, d = h * 0.18 * r();
    g.translate(x + Math.cos(a) * d, h * (0.62 + r() * 0.22), z + Math.sin(a) * d);
    out.push(bake(g, [0.17, 0.19, 0.12], { sun: 0.7 }));
  }
}

function buildOutside() {
  const up = new THREE.Group(); //  sky, sun, buildings, trees: mirrored in the wet floor too
  const ground = new THREE.Group(); // the asphalt: never mirrored (it would fight the floor)
  up.name = "outside"; ground.name = "forecourt";
  const baked = new THREE.MeshBasicMaterial({ vertexColors: true, fog: false });
  const r = rng(78);
  // the sky: a dome
  const dome = new THREE.SphereGeometry(7000, 96, 48);
  const dp = dome.attributes.position;
  const dc = new Float32Array(dp.count * 3);
  for (let i = 0; i < dp.count; i++) {
    _p.fromBufferAttribute(dp, i).normalize();
    skyAt(_p.x, _p.y, _p.z, SKY3);
    dc[i * 3] = SKY3[0]; dc[i * 3 + 1] = SKY3[1]; dc[i * 3 + 2] = SKY3[2];
  }
  dome.setAttribute("color", new THREE.BufferAttribute(dc, 3));
  const skyMat = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false, depthWrite: false });
  const sky = new THREE.Mesh(dome, skyMat);
  sky.renderOrder = -10;
  up.add(sky);
  // the sun: a disc with an edge, its hot halo, a glory, a thin flare along the horizon
  const glowTex = canvasTex(128, 128, (g, n) => {
    const gr = g.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n / 2);
    gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.15, "rgba(255,255,255,0.55)");
    gr.addColorStop(0.45, "rgba(255,255,255,0.12)"); gr.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = gr; g.fillRect(0, 0, n, n);
  });
  const discTex = canvasTex(128, 128, (g, n) => {
    const gr = g.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n / 2);
    gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.36, "rgba(255,255,255,1)");
    gr.addColorStop(0.45, "rgba(255,255,255,0.3)"); gr.addColorStop(0.5, "rgba(255,255,255,0)"); gr.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = gr; g.fillRect(0, 0, n, n);
  });
  const sunAt = TO_SUN.clone().multiplyScalar(6000);
  const suns = [];
  const sprite = (map, [cr, cg, cb], sx, sy = sx) => {
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map, color: new THREE.Color(cr, cg, cb), blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
    sp.scale.set(sx, sy, 1); sp.position.copy(sunAt); sp.renderOrder = -5; sp.userData.rgb = [cr, cg, cb];
    up.add(sp); suns.push(sp);
    return sp;
  };
  sprite(discTex, [5.5, 4.8, 3.9], 230);
  sprite(glowTex, [1.2, 0.8, 0.45], 700);
  sprite(glowTex, [0.3, 0.19, 0.09], 2400);
  sprite(glowTex, [0.36, 0.22, 0.1], 3400, 40);

  // the ground: the forecourt's wet asphalt (in front of the station and on its sides; never under the bay's floor)
  const asphalt = [];
  const plane = (x0, x1, z0, z1) => new THREE.PlaneGeometry(x1 - x0, z1 - z0, Math.ceil((x1 - x0) / 300), Math.ceil((z1 - z0) / 300)).rotateX(-Math.PI / 2).translate((x0 + x1) / 2, -0.3, (z0 + z1) / 2);
  asphalt.push(bake(plane(-8000, 8000, -9000, ZB - 20), [0.1, 0.1, 0.1], { glare: 1.6, sun: 0.9 }));
  asphalt.push(bake(plane(-8000, -830, ZB - 20, 2400), [0.1, 0.1, 0.1], { glare: 1.2 }));
  asphalt.push(bake(plane(830, 8000, ZB - 20, 2400), [0.1, 0.1, 0.1], { glare: 1.2 }));
  ground.add(new THREE.Mesh(mergeGeometries(asphalt.map((g) => g.toNonIndexed())), baked));
  // painted guide lines to the bay (white, worn), a kerb and a pavement, the road, the far pavement
  const lines = [];
  for (const x of [-185, 185]) for (let z = ZB - 60; z > -1650; z -= 140) lines.push(bake(boxAt(10, 0.4, 80, x, 0.1, z - 40).toNonIndexed(), [0.55, 0.55, 0.53], { sun: 0.8 }));
  lines.push(bake(boxAt(16000, 15, 12, 0, 7.5, -1800).toNonIndexed(), [0.6, 0.58, 0.55]));
  lines.push(bake(boxAt(16000, 14, 300, 0, 7, -1956).toNonIndexed(), [0.42, 0.4, 0.37], { sun: 0.9 }));
  for (let x = -7600; x < 7600; x += 900) lines.push(bake(boxAt(450, 0.4, 14, x, 0.1, -2450).toNonIndexed(), [0.6, 0.6, 0.58], { sun: 0.8 }));
  lines.push(bake(boxAt(16000, 14, 300, 0, 7, -2960).toNonIndexed(), [0.42, 0.4, 0.37], { sun: 0.9 }));
  ground.add(new THREE.Mesh(mergeGeometries(lines), baked));

  // beyond the road: low buildings (a shop, a garage, houses) and trees, kept low in the sun's line
  const sunAz = Math.atan2(TO_SUN.x, -TO_SUN.z);
  const blocks = [];
  for (let x = -6000; x < 6000; ) {
    const w = 500 + r() * 900, zz = -3200 - r() * 600;
    const az = Math.atan2(x + w / 2, -zz + EYE.z);
    const near = Math.abs(az - sunAz) < 0.2;
    const h = near ? 240 + r() * 120 : 380 + r() * 520;
    const tone = 0.42 + r() * 0.3;
    blocks.push(bake(boxAt(w, h, 500 + r() * 400, x + w / 2, h / 2, zz - 300).toNonIndexed(), [tone, tone * 0.96, tone * 0.9]));
    if (!near && r() < 0.6) blocks.push(bake(boxAt(w + 30, 18, 520, x + w / 2, h + 9, zz - 300).toNonIndexed(), [tone * 0.7, tone * 0.7, tone * 0.72])); // a cornice
    x += w + (r() < 0.3 ? 300 + r() * 500 : 40);
  }
  // the station's neighbours along the forecourt's sides: a low wall, a hedge
  blocks.push(bake(boxAt(30, 90, 1500, -1500, 45, -1000).toNonIndexed(), [0.5, 0.48, 0.45]));
  blocks.push(bake(boxAt(30, 90, 1500, 1500, 45, -1000).toNonIndexed(), [0.5, 0.48, 0.45]));
  const leaves = [];
  const spots = [];
  for (let i = 0; i < 30; i++) {
    const x = -4500 + r() * 9000, zz = -2650 - r() * 500, h = 500 + r() * 400;
    const az = Math.atan2(x, -zz + EYE.z);
    if (Math.abs(az - sunAz) < 0.24) continue;
    spots.push([x, zz, h]);
  }
  for (const [x, zz] of [[-1200, -1300], [1250, -1150], [-1300, -600], [1350, -450]]) spots.push([x, zz, 650]);
  for (const [x, zz, h] of spots) tree(r, x, zz, h, leaves);
  up.add(new THREE.Mesh(mergeGeometries([...blocks, ...leaves.map((g) => (g.index ? g.toNonIndexed() : g))]), baked));
  return { up, ground, baked, skyMat, suns, sunAt };
}

/* ─────────────────────────────────────────────── the strips (instanced, folded on the body by the shader) */

/** One foam strip: width w (along the axis), from r0 to r0 + len (local +y radial), curled back (−z) by `curl` at its tip. */
function stripGeo(w, len, r0, curl, thick) {
  const g = new THREE.BoxGeometry(w, len, thick, 1, 8, 1).translate(0, r0 + len / 2, 0);
  const pos = g.attributes.position;
  const tip = new Float32Array(pos.count);
  for (let i = 0; i < pos.count; i++) {
    const s = clamp01((pos.getY(i) - r0) / len);
    pos.setZ(i, pos.getZ(i) - curl * s * s);
    pos.setX(i, pos.getX(i) * (1 - 0.45 * s * s)); // the tip narrower: torn foam, never a plank
    tip[i] = s;
  }
  g.setAttribute("aTip", new THREE.BufferAttribute(tip, 1));
  g.computeVertexNormals();
  return g;
}
const PROJECT_FOLD = /* glsl */ `
  vec4 mvPosition = vec4(transformed, 1.0);
  #ifdef USE_INSTANCING
    mvPosition = instanceMatrix * mvPosition;
  #endif
  vec4 fw = modelMatrix * mvPosition;
  if (uFold > 0.5) {
    float ct = max(carTop(fw.x, fw.z), 1.5);
    float pen = ct - fw.y;
    if (pen > 0.0) { fw.y = ct + pen * 0.12; fw.z -= pen * 0.8; }
  }
  mvPosition = viewMatrix * fw;
  gl_Position = projectionMatrix * mvPosition;`;
function stripMaterials(color, fold, foamU) {
  const U = { ...CAR_U, uFold: { value: fold ? 1 : 0 }, uFoam: foamU };
  const m = mat(color, { rough: 0.6, env: 0.7 });
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, U);
    sh.vertexShader = sh.vertexShader
      .replace("#include <common>", `#include <common>\n${CAR_GLSL}\nuniform float uFold;\nattribute float aTip;\nattribute vec2 aInst;\nvarying float vTip;\nvarying vec2 vInst;`)
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvTip = aTip; vInst = aInst;")
      .replace("#include <project_vertex>", PROJECT_FOLD);
    sh.fragmentShader = sh.fragmentShader
      .replace("#include <common>", "#include <common>\nuniform float uFoam;\nvarying float vTip;\nvarying vec2 vInst;")
      .replace("#include <color_fragment>", `#include <color_fragment>
        diffuseColor.rgb *= vInst.x * mix(0.3, 1.0, smoothstep(0.0, 0.6, vTip));
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.88, 0.88, 0.86), clamp(uFoam * vInst.y * smoothstep(0.4, 0.95, vTip), 0.0, 1.0));`);
  };
  const d = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking });
  d.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, U);
    sh.vertexShader = sh.vertexShader
      .replace("#include <common>", `#include <common>\n${CAR_GLSL}\nuniform float uFold;`)
      .replace("#include <project_vertex>", PROJECT_FOLD);
  };
  return { m, d };
}
/** A brush: rings of strips round an axis (local x for the top brush, y for the side ones after `orient`). */
function brushMesh(r, { rings, around, span, r0, w, curl, thick, mats, orient, seed }) {
  const geo = stripGeo(w, r - r0, r0, curl, thick);
  const n = rings * around;
  const inst = new THREE.InstancedMesh(geo, mats.m, n);
  inst.customDepthMaterial = mats.d;
  inst.castShadow = true;
  inst.receiveShadow = true;
  inst.frustumCulled = false;
  const ai = new Float32Array(n * 2);
  const rr = rng(seed), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), P = V(), S = V(1, 1, 1);
  let k = 0;
  for (let i = 0; i < rings; i++) {
    const x = -span / 2 + (i + 0.5) * (span / rings);
    for (let j = 0; j < around; j++) {
      const th = ((j + (i % 2) * 0.5) / around) * Math.PI * 2 + (rr() - 0.5) * 0.12;
      E.set(th, (rr() - 0.5) * 0.25, (rr() - 0.5) * 0.3);
      Q.setFromEuler(E);
      P.set(x + (rr() - 0.5) * 1.5, 0, 0);
      S.set(0.8 + rr() * 0.5, 0.74 + rr() * 0.3, 1);
      M.compose(P, Q, S);
      if (orient) M.premultiply(orient);
      inst.setMatrixAt(k, M);
      ai[k * 2] = 0.72 + rr() * 0.4; //    its value
      ai[k * 2 + 1] = rr() < 0.55 ? 0.35 + rr() * 0.65 : 0; // its foam
      k++;
    }
  }
  geo.setAttribute("aInst", new THREE.InstancedBufferAttribute(ai, 2));
  inst.instanceMatrix.needsUpdate = true;
  return inst;
}

/* ─────────────────────────────────────────────── water: the jets' fans, the flung drops, the sun's shaft */

function fanMaterial() {
  const m = new THREE.ShaderMaterial({
    uniforms: { ...CAR_U, uSun: SUN_U, uTime: TIME_U, uAmt: { value: 0 }, uBay: { value: 1 } },
    vertexShader: /* glsl */ `
      varying vec2 vUv; varying vec3 vW;
      void main() { vUv = uv; vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: /* glsl */ `
      ${CAR_GLSL}
      ${SHAFT_GLSL}
      uniform float uTime, uAmt, uBay;
      varying vec2 vUv; varying vec3 vW;
      void main() {
        float body = smoothstep(-3.0, 1.0, vW.y - carTop(vW.x, vW.z));
        float lanes = 0.55 + 0.45 * sin(vUv.x * 61.0 + sin(vUv.x * 23.0) * 2.0);
        float flow = 0.5 + 0.5 * sin(vUv.y * 9.0 - uTime * 25.0 + vUv.x * 30.0);
        float edge = smoothstep(0.0, 0.18, vUv.x) * smoothstep(1.0, 0.82, vUv.x);
        float len = smoothstep(0.0, 0.06, vUv.y) * (1.0 - smoothstep(0.55, 1.0, vUv.y));
        float a = uAmt * 0.5 * (0.3 + 0.7 * lanes * flow) * edge * len * body;
        a *= smoothstep(70.0, 220.0, length(vW - cameraPosition)); // never a veil across the lens
        vec3 rd = normalize(vW - cameraPosition);
        float c = clamp(dot(rd, uSun), 0.0, 1.0);
        float lit = 0.85 * uBay + inSun(vW) * uBay * (0.25 + 2.2 * pow(c, 8.0));
        gl_FragColor = vec4(vec3(0.92, 0.95, 1.0) * lit, clamp(a, 0.0, 1.0));
      }`,
    transparent: true, depthWrite: false, side: THREE.DoubleSide,
  });
  return m;
}
/** A fan of water out of a nozzle at p along dir, spread in the plane containing dir and `across`. uv: x across, y along. */
function fanGeo(p, dir, across, spread, len) {
  const nu = 10, nv = 12, pos = [], uv = [], idx = [];
  const d = V(...dir).normalize(), a = V(...across).normalize(), q = V();
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
    const u = i / nu, v = j / nv, ang = (u - 0.5) * spread;
    q.copy(d).multiplyScalar(Math.cos(ang)).addScaledVector(a, Math.sin(ang)).multiplyScalar(len * v);
    pos.push(p[0] + q.x, p[1] + q.y, p[2] + q.z); uv.push(u, v);
  }
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
    const k = j * (nu + 1) + i;
    idx.push(k, k + 1, k + nu + 1, k + 1, k + nu + 2, k + nu + 1);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  return g.toNonIndexed();
}

/** Drops flung off the strips where they leave the body: streaks, ballistic, all on the GPU. */
function makeSpray(count, seed) {
  const base = new THREE.InstancedBufferGeometry();
  base.setAttribute("position", new THREE.Float32BufferAttribute([-0.5, 0, 0, 0.5, 0, 0, 0.5, 1, 0, -0.5, 0, 0, 0.5, 1, 0, -0.5, 1, 0], 3));
  const s = new Float32Array(count * 4), r = rng(seed);
  for (let i = 0; i < s.length; i++) s[i] = r();
  base.setAttribute("aSeed", new THREE.InstancedBufferAttribute(s, 4));
  base.instanceCount = count;
  const U = { ...CAR_U, uSun: SUN_U, uTime: TIME_U, uC: { value: V() }, uLen: { value: GANTRY.top.len }, uR: { value: R }, uW: { value: 0 }, uAmt: { value: 0 }, uPx: { value: 1000 }, uBay: { value: 1 } };
  const m = new THREE.ShaderMaterial({
    uniforms: U,
    vertexShader: /* glsl */ `
      ${CAR_GLSL}
      ${SHAFT_GLSL}
      attribute vec4 aSeed;
      uniform float uTime, uLen, uR, uW, uAmt, uPx, uBay; uniform vec3 uC;
      varying float vA; varying float vX; varying float vLit;
      vec3 at(float a, vec3 e, vec3 v) { return e + v * a + vec3(0.0, -490.0, 0.0) * a * a; }
      void main() {
        float life = mix(0.3, 0.6, aSeed.y);
        float age = fract(uTime / life + aSeed.x) * life;
        float phi = mix(0.35, 1.9, aSeed.z);
        vec3 e = uC + vec3((aSeed.w - 0.5) * uLen, -uR * cos(phi), -uR * sin(phi));
        float sp = uR * uW * mix(0.5, 1.0, fract(aSeed.x * 13.7));
        vec3 v = vec3((fract(aSeed.w * 7.13) - 0.5) * 80.0, sin(phi), -cos(phi) * 1.0) * vec3(1.0, sp, sp);
        vec3 p = at(age, e, v);
        vec3 q = at(max(age - 0.04, 0.0), e, v);
        vec4 A = viewMatrix * vec4(p, 1.0), B = viewMatrix * vec4(q, 1.0);
        vec2 sa = A.xy / max(-A.z, 1.0), sb = B.xy / max(-B.z, 1.0);
        vec2 dd = sa - sb; float dl = length(dd);
        vec2 dir = dl > 1e-5 ? dd / dl : vec2(0.0, 1.0);
        vec2 side = vec2(-dir.y, dir.x);
        vec4 P = mix(B, A, position.y);
        float w = max(0.7, 3.2 * max(-P.z, 1.0) / uPx);
        P.xy += side * position.x * w;
        gl_Position = projectionMatrix * P;
        vX = position.x;
        vA = uAmt * smoothstep(0.0, 0.04, age) * (1.0 - smoothstep(life * 0.55, life, age)) * step(1.0, p.y) * step(carTop(p.x, p.z) + 1.0, p.y) * smoothstep(40.0, 120.0, -A.z);
        vec3 rd = normalize(p - cameraPosition);
        float c = clamp(dot(rd, uSun), 0.0, 1.0);
        vLit = uBay * (0.9 + inSun(p) * (0.3 + 2.6 * pow(c, 8.0)));
      }`,
    fragmentShader: /* glsl */ `
      varying float vA; varying float vX; varying float vLit;
      void main() { float a = vA * (1.0 - abs(vX) * 1.6); gl_FragColor = vec4(vec3(0.92, 0.95, 1.0) * vLit, clamp(a * 0.8, 0.0, 1.0)); }`,
    transparent: true, depthWrite: false,
  });
  const mesh = new THREE.Mesh(base, m);
  mesh.frustumCulled = false;
  mesh.renderOrder = 4;
  return { mesh, U };
}

/** The sun's shaft through the spray: a hull clamped inside the bay, ray-marched (back faces), brightest looking into it. */
function makeShaft() {
  const g = new THREE.BoxGeometry(1, 1, 1, 10, 10, 10);
  const pos = g.attributes.position, L = 1500, toLight = TO_SUN.clone().negate();
  for (let i = 0; i < pos.count; i++) {
    const u = pos.getX(i), v = pos.getY(i) + 0.5, w = pos.getZ(i) + 0.5;
    let x = u * (DOOR.w + 20) + toLight.x * L * w, y = v * (DOOR.h + 10) + toLight.y * L * w, z = ZB + 1 + toLight.z * L * w;
    x = Math.min(W0 - 4, Math.max(-W0 + 4, x)); y = Math.min(HY - 4, Math.max(1, y)); z = Math.min(ZK - 4, Math.max(ZB + 1, z));
    pos.setXYZ(i, x, y, z);
  }
  const U = { ...CAR_U, uSun: SUN_U, uTime: TIME_U, uK: { value: 0 }, uG: { value: 0 }, uSpray: { value: 0 } };
  const m = new THREE.ShaderMaterial({
    uniforms: U,
    vertexShader: /* glsl */ `varying vec3 vW; void main() { vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: /* glsl */ `
      ${CAR_GLSL}
      ${SHAFT_GLSL}
      ${NOISE_GLSL}
      uniform float uK, uG, uSpray, uTime;
      varying vec3 vW;
      float dens(vec3 p) {
        float d = inSun(p);
        if (d <= 0.0 || p.z < ${ZB.toFixed(1)}) return 0.0;
        if (p.y < carTop(p.x, p.z) + 2.0) return 0.0;
        float s = (${ZB.toFixed(1)} - p.z) / uSun.z;
        float n = vnoise(p * 0.011 + vec3(0.0, -uTime * 0.3, uTime * 0.12));
        float spray = exp(-pow((p.z - uG) / 150.0, 2.0)) * smoothstep(300.0, 30.0, p.y);
        return d * exp(-s / 1500.0) * (0.2 + 0.8 * n) * (0.3 + uSpray * spray * 2.2);
      }
      void main() {
        vec3 ro = cameraPosition; vec3 rd = vW - ro; float L = length(rd); rd /= max(L, 0.001);
        float acc = 0.0;
        for (int i = 0; i < 14; i++) acc += dens(ro + rd * ((float(i) + 0.5) / 14.0 * L));
        acc *= L / 14.0;
        float c = clamp(dot(rd, uSun), 0.0, 1.0);
        float ph = 0.1 + 1.4 * pow(c, 6.0) + 2.2 * pow(c, 40.0);
        gl_FragColor = vec4(min(vec3(1.0, 0.86, 0.68) * acc * uK * ph, vec3(1.6)), 1.0);
      }`,
    transparent: true, depthWrite: false, side: THREE.BackSide, blending: THREE.AdditiveBlending,
  });
  const mesh = new THREE.Mesh(g, m);
  mesh.frustumCulled = false;
  mesh.renderOrder = 6;
  return { mesh, U };
}

/* ─────────────────────────────────────────────── the bay */

export function buildLavage() {
  const group = new THREE.Group();
  group.name = "lavage";
  const r = rng(780);
  const env = bayEnv();
  const L = ZK - ZB, zc = (ZB + ZK) / 2;

  /* textures */
  const FW = 384, FH = Math.round((384 * L) / (2 * W0)); // the floor: 1.35 cm a pixel
  const floorMap = canvasTex(FW, FH, (g, w, h) => {
    g.fillStyle = "#5d5f60"; g.fillRect(0, 0, w, h);
    const rr = rng(31);
    for (let i = 0; i < 9000; i++) { const v = 70 + rr() * 50; g.fillStyle = `rgba(${v},${v},${v + 2},0.18)`; g.fillRect(rr() * w, rr() * h, 1 + rr() * 3, 1 + rr() * 3); }
    for (const x of [-78, 78]) { // the tyres' tracks, darker, a little smeared
      const px = ((x + W0) / (2 * W0)) * w;
      const gr = g.createLinearGradient(px - 22, 0, px + 22, 0);
      gr.addColorStop(0, "rgba(30,30,32,0)"); gr.addColorStop(0.5, "rgba(30,30,32,0.45)"); gr.addColorStop(1, "rgba(30,30,32,0)");
      g.fillStyle = gr; g.fillRect(px - 22, 0, 44, h);
    }
    blobs(g, rr, 40, w, h, [10, 40], "rgba(40,41,42,0.35)");
    g.strokeStyle = "rgba(25,25,26,0.7)"; g.lineWidth = 1.5;
    for (let z = 0; z < h; z += (300 / L) * h) { g.beginPath(); g.moveTo(0, z); g.lineTo(w, z); g.stroke(); } // the slabs' joints
  }, { repeat: [1, 1] });
  const wetMap = canvasTex(FW, FH, (g, w, h) => { // green: 1 dry … 0.55 puddle (roughness and opacity both)
    g.fillStyle = "rgb(255,255,255)"; g.fillRect(0, 0, w, h);
    const rr = rng(32);
    blobs(g, rr, 70, w, h, [14, 60], "rgba(140,140,140,1)");
    const gr = g.createLinearGradient(w / 2 - 70, 0, w / 2 + 70, 0); // wetter toward the drain
    gr.addColorStop(0, "rgba(150,150,150,0)"); gr.addColorStop(0.5, "rgba(150,150,150,0.85)"); gr.addColorStop(1, "rgba(150,150,150,0)");
    g.fillStyle = gr; g.fillRect(w / 2 - 70, 0, 140, h);
  }, { srgb: false });
  const steelMap = canvasTex(1024, 512, (g, w, h) => { // four 100 cm steel panels, 470 cm high, brushed, streaked
    g.fillStyle = "#a3a6a9"; g.fillRect(0, 0, w, h);
    const rr = rng(33);
    for (let i = 0; i < 2600; i++) { const v = 140 + rr() * 60; g.fillStyle = `rgba(${v},${v + 2},${v + 4},0.25)`; g.fillRect(rr() * w, rr() * h, 1, 6 + rr() * 50); }
    const kick = h * (1 - 85 / HY);
    g.fillStyle = "rgba(70,72,74,0.55)"; g.fillRect(0, kick, w, h - kick); // the splash zone, darker
    for (let i = 0; i < 90; i++) { // runs of water and grime
      const x = rr() * w, y0 = rr() * h * 0.7, len = 40 + rr() * 260;
      const gr = g.createLinearGradient(0, y0, 0, y0 + len);
      gr.addColorStop(0, "rgba(60,62,64,0)"); gr.addColorStop(0.3, "rgba(60,62,64,0.35)"); gr.addColorStop(1, "rgba(60,62,64,0)");
      g.fillStyle = gr; g.fillRect(x, y0, 1.5 + rr() * 3, len);
    }
    g.fillStyle = "#3b3d40";
    for (let k = 0; k <= 4; k++) g.fillRect((k * w) / 4 - 2, 0, 4, h); //   the panels' joints
    g.fillRect(0, h * (1 - 240 / HY) - 1, w, 2); //                        a horizontal joint
    g.fillRect(0, kick - 1.5, w, 3);
  }, { repeat: [L / 400, 1] });
  const slatMap = canvasTex(64, 256, (g, w, h) => {
    g.fillStyle = "#8a8d91"; g.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 16) { g.fillStyle = "#5b5e62"; g.fillRect(0, y, w, 3); g.fillStyle = "#a9acb0"; g.fillRect(0, y + 3, w, 2); }
  }, { repeat: [6, HY / 60] });
  const grate = canvasTex(64, 64, (g, w, h) => {
    g.fillStyle = "#151617"; g.fillRect(0, 0, w, h);
    g.fillStyle = "#6c6f72"; for (let y = 0; y < h; y += 8) g.fillRect(0, y, w, 4);
    g.fillRect(0, 0, 4, h); g.fillRect(w - 4, 0, 4, h);
  }, { repeat: [1, (BAY.drain.z[1] - BAY.drain.z[0]) / 24] });

  /* the floor: wet, transparent over the mirrored bay */
  // physical, its own specular low: the area lights and the sun would otherwise paint a second, blurred door on the floor
  // (the mirror under it already reflects the door, sharp)
  const floorMat = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.5, map: floorMap, roughnessMap: wetMap, envMapIntensity: 0.4, specularIntensity: 0.22 });
  floorMat.userData.finish = false;
  floorMat.transparent = true; floorMat.opacity = 0.92; floorMat.alphaMap = wetMap; floorMat.depthWrite = true;
  floorMat.onBeforeCompile = (sh) => {
    sh.fragmentShader = sh.fragmentShader.replace("#include <alphamap_fragment>", `#include <alphamap_fragment>
      float nvF = clamp(dot(normalize(-vViewPosition), normalize((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz)), 0.0, 1.0);
      diffuseColor.a *= mix(0.5, 1.0, smoothstep(0.0, 0.6, nvF));
      diffuseColor.rgb *= mix(0.62, 1.0, smoothstep(0.55, 1.0, texture2D(alphaMap, vAlphaMapUv).g)); // wet is darker`);
  };
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(2 * W0, L + 20).rotateX(-Math.PI / 2).translate(0, 0, zc - 10), floorMat); // under the door's sill too
  floor.receiveShadow = true; floor.renderOrder = -2;
  group.add(floor);
  // the drain, the rails
  const drain = new THREE.Mesh(new THREE.PlaneGeometry(BAY.drain.w, BAY.drain.z[1] - BAY.drain.z[0]).rotateX(-Math.PI / 2).translate(0, 0.35, (BAY.drain.z[0] + BAY.drain.z[1]) / 2), mat(0xffffff, { rough: 0.45, metal: 0.4, map: grate }));
  drain.receiveShadow = true; group.add(drain);
  const railMat = mat(0x9a9ea2, { rough: 0.35, metal: 0.5, env: 1.2 });
  for (const x of BAY.rails) {
    const rail = new THREE.Mesh(mergeGeometries([boxAt(10, 1.2, L, x, 0.6, zc), boxAt(3, 6, L, x, 3, zc), boxAt(7, 1.6, L, x, 6.6, zc)]), railMat);
    rail.receiveShadow = true; rail.castShadow = true; group.add(rail);
  }

  /* walls, roof, doors */
  const steel = mat(0xffffff, { rough: 0.36, metal: 0.42, map: steelMap, env: 1.1 });
  const shell = new THREE.Group(); group.add(shell);
  for (const s of [-1, 1]) {
    const wall = new THREE.Mesh(new THREE.PlaneGeometry(L, HY).rotateY(-s * Math.PI / 2).translate(s * W0, HY / 2, zc), steel);
    wall.receiveShadow = true; shell.add(wall);
  }
  const roofMat = mat(0x6b6e72, { rough: 0.75, env: 0.5 });
  const roof = new THREE.Mesh(new THREE.PlaneGeometry(2 * W0, L).rotateX(Math.PI / 2).translate(0, HY, zc), roofMat);
  roof.receiveShadow = true; shell.add(roof);
  const beamMat = mat(0x3d4044, { rough: 0.6, metal: 0.3 });
  const beams = [];
  for (let z = ZB + 100; z < ZK; z += 200) beams.push(boxAt(2 * W0, 24, 12, 0, HY - 12, z), boxAt(2 * W0, 3, 22, 0, HY - 25, z));
  beams.push(boxAt(9, 9, L, -130, HY - 34, zc), boxAt(26, 7, L, 120, HY - 30, zc)); // a water main, a cable tray
  shell.add(new THREE.Mesh(mergeGeometries(beams), beamMat));
  const backDoor = new THREE.Mesh(new THREE.PlaneGeometry(2 * W0, HY).rotateY(Math.PI).translate(0, HY / 2, ZK), mat(0xffffff, { rough: 0.55, metal: 0.3, map: slatMap }));
  backDoor.receiveShadow = true; shell.add(backDoor);
  // the front wall round the exit (inside face steel, a steel frame, the rolled-up door's drum and its box)
  const fw = (2 * W0 - DOOR.w) / 2;
  const frontGeo = [
    boxAt(fw, HY, 20, -(DOOR.w / 2 + fw / 2), HY / 2, ZB - 10), boxAt(fw, HY, 20, DOOR.w / 2 + fw / 2, HY / 2, ZB - 10),
    boxAt(DOOR.w, HY - DOOR.h, 20, 0, (HY + DOOR.h) / 2, ZB - 10),
  ];
  const front = new THREE.Mesh(mergeGeometries(frontGeo), mat(0x8e9195, { rough: 0.5, metal: 0.3, env: 0.9 }));
  front.receiveShadow = true; front.castShadow = true; shell.add(front);
  const frameMat = mat(0x2e3033, { rough: 0.5, metal: 0.4 });
  const frame = new THREE.Mesh(mergeGeometries([
    boxAt(12, DOOR.h, 14, -DOOR.w / 2 - 6, DOOR.h / 2, ZB + 6), boxAt(12, DOOR.h, 14, DOOR.w / 2 + 6, DOOR.h / 2, ZB + 6),
    boxAt(DOOR.w + 24, 12, 14, 0, DOOR.h + 6, ZB + 6), boxAt(DOOR.w + 60, 44, 50, 0, DOOR.h + 34, ZB + 25),
  ]), frameMat);
  frame.castShadow = true; frame.receiveShadow = true; shell.add(frame);

  /* the outside of the station: its skin, two closed neighbour bays, the fascia (no sign) */
  const skinMat = mat(0x9da1a5, { rough: 0.6, metal: 0.15, env: 0.8 });
  const skin = [
    boxAt(20, HY + 20, L + 40, -W0 - 11, (HY + 20) / 2, zc - 20), boxAt(20, HY + 20, L + 40, W0 + 11, (HY + 20) / 2, zc - 20),
    boxAt(2 * W0 + 42, 20, L + 40, 0, HY + 11, zc - 20),
    boxAt(540, HY + 20, L, -W0 - 290, (HY + 20) / 2, zc - 10), boxAt(540, HY + 20, L, W0 + 290, (HY + 20) / 2, zc - 10),
  ];
  const skinM = new THREE.Mesh(mergeGeometries(skin), skinMat);
  skinM.receiveShadow = true; group.add(skinM);
  const nDoors = new THREE.Mesh(mergeGeometries([boxAt(DOOR.w, DOOR.h, 4, -W0 - 290, DOOR.h / 2, ZB - 22), boxAt(DOOR.w, DOOR.h, 4, W0 + 290, DOOR.h / 2, ZB - 22)]), mat(0xffffff, { rough: 0.5, metal: 0.3, map: slatMap }));
  nDoors.receiveShadow = true; group.add(nDoors);
  const fascia = new THREE.Mesh(boxAt(2 * W0 + 1120, 70, 14, 0, HY + 25, ZB - 30), mat(0xe4e5e6, { rough: 0.4, env: 0.9 }));
  fascia.castShadow = true; fascia.receiveShadow = true; group.add(fascia);
  // the screens that make the sun come in by the door only
  group.add(sunOnly(mergeGeometries([boxAt(20, HY, L, W0 + 12, HY / 2, zc), boxAt(20, HY, L, -W0 - 12, HY / 2, zc), boxAt(2 * W0 + 44, 20, L, 0, HY + 12, zc)])));

  /* the tube lights: housings, cores, a soft glow on the steel */
  const tubeMat = new THREE.MeshBasicMaterial({ color: 0xffffff, fog: false });
  tubeMat.color.setScalar(TUBE_K);
  const glowWall = canvasTex(16, 64, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h);
    gr.addColorStop(0, "rgba(255,255,255,0)"); gr.addColorStop(0.5, "rgba(255,255,255,1)"); gr.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
  }, { srgb: false });
  const haloMat = new THREE.MeshBasicMaterial({ color: 0xffffff, map: glowWall, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false });
  haloMat.color.setScalar(0.16);
  const cores = [], housings = [], halos = [];
  for (const [x, y] of BAY.tubes) {
    const s = Math.sign(x);
    for (let z = ZB + 30; z + 150 < ZK - 20; z += 165) {
      housings.push(boxAt(9, 9, 154, s * (W0 - 4.5), y, z + 75));
      cores.push(new THREE.CylinderGeometry(2.6, 2.6, 146, 12).rotateX(Math.PI / 2).translate(s * (W0 - 9), y - 1, z + 75));
      halos.push(new THREE.PlaneGeometry(170, 70).rotateY(-s * Math.PI / 2).translate(s * (W0 - 0.4), y, z + 75));
    }
  }
  const tubeHouse = new THREE.Mesh(mergeGeometries(housings), mat(0xc9ccd0, { rough: 0.35, metal: 0.4 }));
  const tubeCore = new THREE.Mesh(mergeGeometries(cores), tubeMat);
  const tubeHalo = new THREE.Mesh(mergeGeometries(halos), haloMat);
  tubeHalo.renderOrder = 2;
  shell.add(tubeHouse, tubeCore, tubeHalo);

  /* outside */
  const out = buildOutside();
  group.add(out.up, out.ground);

  /* the mirror under the wet floor */
  const mirror = new THREE.Group();
  mirror.scale.y = -1; mirror.name = "mirror";
  const mirWall = new THREE.MeshBasicMaterial({ color: 0x1d1f21, fog: false });
  const mirFloorless = mergeGeometries([
    boxAt(4, HY, L, -W0 - 2, HY / 2, zc), boxAt(4, HY, L, W0 + 2, HY / 2, zc), boxAt(2 * W0, 4, L, 0, HY + 2, zc), boxAt(2 * W0, HY, 4, 0, HY / 2, ZK + 2),
    ...frontGeo,
  ]);
  mirror.add(new THREE.Mesh(mirFloorless, mirWall), tubeCore.clone(), tubeHalo.clone(), out.up.clone());
  group.add(mirror);

  /* the lights */
  RectAreaLightUniformsLib.init();
  const areas = [];
  for (const [x, y] of BAY.tubes) {
    const a = new THREE.RectAreaLight(0xf4f7ff, AREA_K, L - 60, 14);
    a.position.set(Math.sign(x) * (W0 - 10), y, zc);
    group.add(a);
    a.lookAt(0, y - 70, zc);
    areas.push(a);
  }
  const day = new THREE.RectAreaLight(0xffe9d2, DAY_K, DOOR.w, DOOR.h);
  day.position.set(0, DOOR.h / 2, ZB + 2);
  group.add(day);
  day.lookAt(0, DOOR.h / 2 - 60, 0);
  const aim = V(0, 90, -420);
  const spot = new THREE.SpotLight(SUN_COL, SUN_K, 0, 0.21, 0.35, 0);
  spot.position.copy(aim).addScaledVector(TO_SUN, 2600);
  spot.target.position.copy(aim);
  spot.castShadow = true;
  spot.shadow.mapSize.setScalar(2048);
  spot.shadow.bias = -0.0003;
  spot.shadow.normalBias = 0.6;
  spot.shadow.camera.near = 1200;
  spot.shadow.camera.far = 4000;
  SPOT = spot;
  group.add(spot, spot.target);

  /* the gantry */
  const gantry = new THREE.Group(); gantry.name = "gantry"; group.add(gantry);
  const paint = mat(0xd3d5d6, { rough: 0.42, metal: 0.1, env: 1 });
  const paintDark = mat(0x45484c, { rough: 0.55, metal: 0.25 });
  const stainless = mat(0xb4b8bb, { rough: 0.28, metal: 0.5, env: 1.3 });
  const { columns: C, beam: B } = GANTRY;
  const gPaint = [], gDark = [], gSteel = [];
  for (const s of [-1, 1]) {
    const x = s * C.x;
    gPaint.push(boxAt(C.w, B.y - 24, C.d, x, 24 + (B.y - 24) / 2, 0)); //                   the column
    gPaint.push(boxAt(C.w + 4, 120, C.d + 4, x, 210, 0)); //                                its access cover
    gDark.push(boxAt(C.w + 16, 24, C.d + 34, x, 12, 0)); //                                 the foot over the rail
    gDark.push(boxAt(8, B.y - 70, 10, x - s * (C.w / 2 + 1), 40 + (B.y - 70) / 2, 0)); //   the brush's guide (inner face)
    for (let k = 0; k < 6; k++) gDark.push(boxAt(C.w + 5, 2.4, C.d - 14, x, 60 + k * 7, 0)); // vents
    gSteel.push(new THREE.CylinderGeometry(3, 3, B.y - 40, 12).translate(x + s * (C.w / 2 + 5), 20 + (B.y - 40) / 2, -C.d / 2 + 8)); // the water pipe
  }
  gPaint.push(boxAt(2 * C.x + C.w, B.h, C.d, 0, B.y, 0)); //                                 the beam
  gPaint.push(boxAt(2 * C.x - 40, 30, C.d + 10, 0, B.y + B.h / 2 + 15, 0)); //               its motor cover
  gDark.push(boxAt(2 * C.x - 40, 8, 12, 0, B.y - B.h / 2 - 4, 14), boxAt(2 * C.x - 40, 8, 12, 0, B.y - B.h / 2 - 4, -14)); // the tube channels
  const gp = new THREE.Mesh(mergeGeometries(gPaint), paint), gd = new THREE.Mesh(mergeGeometries(gDark), paintDark), gs = new THREE.Mesh(mergeGeometries(gSteel), stainless);
  for (const m of [gp, gd, gs]) { m.castShadow = true; m.receiveShadow = true; gantry.add(m); }
  const beamTubes = new THREE.Mesh(mergeGeometries([-14, 14].map((z) => new THREE.CylinderGeometry(2.4, 2.4, 2 * C.x - 50, 10).rotateZ(Math.PI / 2).translate(0, B.y - B.h / 2 - 9, z))), tubeMat);
  gantry.add(beamTubes);
  const beamLight = new THREE.RectAreaLight(0xf4f7ff, BEAM_K, 2 * C.x - 50, 30);
  beamLight.position.set(0, B.y - B.h / 2 - 10, 0);
  gantry.add(beamLight);
  beamLight.lookAt(0, -1000, 0);

  // the top brush: carriages on the columns' guides, arms, the drive motor, the axle, the strips
  const topC = new THREE.Group(); gantry.add(topC); //   follows the car's top line (y), never turns
  const carr = [];
  for (const s of [-1, 1]) {
    carr.push(boxAt(20, 34, 26, s * (C.x - C.w / 2 - 10), 0, 0));
    carr.push(boxAt(C.x - C.w / 2 - 20 - GANTRY.top.len / 2 - 10, 12, 14, s * ((C.x - C.w / 2 - 20 + GANTRY.top.len / 2 + 10) / 2), 0, 0));
  }
  const carrM = new THREE.Mesh(mergeGeometries(carr), paint);
  carrM.castShadow = true; topC.add(carrM);
  const motor = new THREE.Mesh(mergeGeometries([
    new THREE.CylinderGeometry(15, 15, 34, 24).rotateZ(Math.PI / 2).translate(GANTRY.top.len / 2 + 30, 0, 0),
    new THREE.CylinderGeometry(9, 9, 236, 16).rotateZ(Math.PI / 2),
    new THREE.CylinderGeometry(12, 12, 14, 20).rotateZ(Math.PI / 2).translate(-GANTRY.top.len / 2 - 14, 0, 0),
  ]), paintDark);
  motor.castShadow = true; topC.add(motor);
  const foamU = { value: 0 };
  const topSpin = new THREE.Group(); topC.add(topSpin);
  topSpin.add(brushMesh(R, { rings: 40, around: 22, span: GANTRY.top.len, r0: 8, w: 4.4, curl: 12, thick: 1.2, mats: stripMaterials(ORANGE, true, foamU), seed: 11 }));
  // the side brushes: hung from the beam, motor on top, dark strips
  const sideMats = stripMaterials(0x3d4044, false, foamU);
  const sides = [];
  const toVert = new THREE.Matrix4().makeRotationZ(-Math.PI / 2); // local +y (radial) → +x, the axis (x) → −y
  for (const s of [-1, 1]) {
    const sg = new THREE.Group(); sg.position.set(s * SIDE_X, 10 + GANTRY.side.h / 2, 0); gantry.add(sg);
    const hang = new THREE.Mesh(mergeGeometries([
      new THREE.CylinderGeometry(14, 14, 30, 20).translate(0, GANTRY.side.h / 2 + 15, 0),
      new THREE.CylinderGeometry(5, 5, B.y - 10 - GANTRY.side.h - 30 - B.h / 2, 12).translate(0, GANTRY.side.h / 2 + 30 + (B.y - 10 - GANTRY.side.h - 30 - B.h / 2) / 2 - 10, 0),
      new THREE.CylinderGeometry(7, 7, GANTRY.side.h + 10, 16),
    ]), paintDark);
    hang.castShadow = true; sg.add(hang);
    const spinG = new THREE.Group(); sg.add(spinG);
    spinG.add(brushMesh(GANTRY.side.r, { rings: 34, around: 18, span: GANTRY.side.h, r0: 7, w: 4.4, curl: 10, thick: 1.2, mats: sideMats, orient: toVert, seed: 20 + s }));
    sides.push(spinG);
    if (s < 0) sides.sg = sg;
  }
  // the jet arch on the leading side (+z): a stainless pipe, its nozzles, their fans
  const JZ = GANTRY.jets.dz, AX = 176, AY = 300;
  const arch = [
    new THREE.CylinderGeometry(3.4, 3.4, AY - 16, 12).translate(-AX, 16 + (AY - 16) / 2, JZ), new THREE.CylinderGeometry(3.4, 3.4, AY - 16, 12).translate(AX, 16 + (AY - 16) / 2, JZ),
    new THREE.CylinderGeometry(3.4, 3.4, 2 * AX, 12).rotateZ(Math.PI / 2).translate(0, AY, JZ),
    new THREE.SphereGeometry(4.6, 12, 8).translate(-AX, AY, JZ), new THREE.SphereGeometry(4.6, 12, 8).translate(AX, AY, JZ),
    boxAt(6, 6, JZ - C.d / 2, -AX, 150, (JZ + C.d / 2) / 2), boxAt(6, 6, JZ - C.d / 2, AX, 150, (JZ + C.d / 2) / 2),
    boxAt(6, 6, JZ - C.d / 2, -120, AY, (JZ + C.d / 2) / 2), boxAt(6, 6, JZ - C.d / 2, 120, AY, (JZ + C.d / 2) / 2),
  ];
  const fans = [];
  const nozzle = (p, dir, across, spread, len) => {
    arch.push(new THREE.CylinderGeometry(1.6, 2.2, 5, 8).translate(0, -2.5, 0).applyMatrix4(new THREE.Matrix4().lookAt(V(), V(...dir), V(0, 0, 1)).multiply(new THREE.Matrix4().makeRotationX(-Math.PI / 2))).translate(...p));
    fans.push(fanGeo(p, dir, across, spread, len));
  };
  for (let i = 0; i < 6; i++) { const x = -150 + i * 60; nozzle([x, AY - 4, JZ], [0, -1, 0.12], [1, 0, 0], 0.9, 280); }
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) nozzle([s * (AX - 4), 50 + i * 55, JZ], [-s, -0.12, 0.1], [0, 1, 0], 0.7, 150);
  const archM = new THREE.Mesh(mergeGeometries(arch.map((g) => (g.index ? g.toNonIndexed() : g))), stainless);
  archM.castShadow = true; gantry.add(archM);
  const fanMat = fanMaterial();
  const fanM = new THREE.Mesh(mergeGeometries(fans), fanMat);
  fanM.renderOrder = 3; fanM.frustumCulled = false; gantry.add(fanM);

  // the mirrored gantry (plain: its reflection in the puddles)
  const mGantry = new THREE.Group(); mirror.add(mGantry);
  const mPaint = new THREE.MeshBasicMaterial({ color: 0x5a5c5e, fog: false });
  mGantry.add(new THREE.Mesh(mergeGeometries([...gPaint]), mPaint));
  const mBrush = new THREE.Mesh(new THREE.CylinderGeometry(R - 6, R - 6, GANTRY.top.len, 24).rotateZ(Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x6e2412, fog: false }));
  mGantry.add(mBrush);
  const mSideMat = new THREE.MeshBasicMaterial({ color: 0x18191b, fog: false });
  for (const s of [-1, 1]) { const m = new THREE.Mesh(new THREE.CylinderGeometry(GANTRY.side.r - 6, GANTRY.side.r - 6, GANTRY.side.h, 20), mSideMat); m.position.set(s * SIDE_X, 10 + GANTRY.side.h / 2, 0); mGantry.add(m); }
  mGantry.add(beamTubes.clone());

  /* the foam: heaps on the car, left behind the brush, sliding down the slopes */
  // retouche 15/12: the heaps read as beige popcorn → a thin white lather: a streak of small flat bubbles, long along
  // the slide (z), a few mm high, translucent, no shadow
  const lump = (() => {
    const rb = rng(55), parts = [];
    for (let k = 0; k < 34; k++) {
      const u = rb() * 2 - 1, d = Math.sqrt(rb()) * (1 - 0.55 * Math.abs(u));
      const a = rb() * Math.PI * 2, s = 0.05 + rb() * rb() * 0.13;
      const g = new THREE.IcosahedronGeometry(s, 1);
      parts.push(g.scale(1, 0.45, 1).translate(Math.cos(a) * d * 0.45, s * 0.2, u * 1.6));
    }
    return mergeGeometries(parts);
  })();
  const FOAM_N = 72;
  const foamM = mat(0xf2f5f8, { rough: 0.3, env: 0.6 });
  foamM.transparent = true; foamM.opacity = 0.55; foamM.depthWrite = false;
  const foamMesh = new THREE.InstancedMesh(lump, foamM, FOAM_N);
  foamMesh.castShadow = false; foamMesh.receiveShadow = true; foamMesh.frustumCulled = false;
  group.add(foamMesh);
  const foamSeeds = [];
  for (let i = 0; i < FOAM_N; i++) {
    const zc0 = -228 + r() * 440;
    const x = (r() - 0.5) * 2 * (profileY(zc0) > 130 ? 52 : 74);
    foamSeeds.push({ x, z: zc0, s: 5 + r() * 6, th: r(), ph: r(), q: new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), (r() - 0.5) * 0.6) }); // along the slide
  }

  /* the flung drops, the sun's shaft */
  const spray = makeSpray(1400, 7);
  group.add(spray.mesh);
  const shaft = makeShaft();
  group.add(shaft.mesh);

  /* anchors */
  const A = {
    brush: anchor(topC, 0, 0, 0), brushLow: anchor(topC, 0, -R + GANTRY.top.squash, 0), jets: anchor(gantry, 0, AY, JZ),
    sideL: anchor(sides.sg, 0, 0, 0), exit: anchor(group, 0, DOOR.h / 2, ZB), sun: anchor(group, out.sunAt.x, out.sunAt.y, out.sunAt.z),
  };

  /* what `bay` dims */
  const tubeBase = TUBE_K, haloBase = 0.16;
  const _m = new THREE.Matrix4(), _pos = V(), _sc = V(), _fq = new THREE.Quaternion(), _fx = V(1, 0, 0);
  const dress = dressLavage(group); // the dressing (habillage.js): the forecourt, the pre-wash corner, the chemicals

  return {
    group, env, A,
    update(p, time, px) {
      const bay = p.bay, lit = 0.4 + 0.6 * bay;
      dress.update(p, time, px);
      TIME_U.value = time;
      CAR_U.uExit.value = p.exit;
      foamU.value = p.foam;
      // the gantry, and the top brush riding the car's top line (the highest place a circle of radius R can sit)
      gantry.position.z = p.gantry; mGantry.position.z = p.gantry;
      const zcar = p.gantry + p.exit;
      let top = -1;
      for (let k = 0; k <= 20; k++) {
        const dz = -R + (2 * R * k) / 20, y = profileY(zcar + dz);
        if (y > 0) { const h = y + Math.sqrt(Math.max(0, R * R - dz * dz)); if (h > top) top = h; }
      }
      const axis = Math.max(REST, top - GANTRY.top.squash);
      topC.position.y = axis; mBrush.position.y = axis;
      const ang = time * GANTRY.rps * 2 * Math.PI * p.spin;
      topSpin.rotation.x = ang;
      sides[0].rotation.y = -ang; sides[1].rotation.y = ang;
      // water
      fanMat.uniforms.uAmt.value = p.jets; fanMat.uniforms.uBay.value = bay;
      fanM.visible = p.jets > 0.001;
      spray.U.uC.value.set(0, axis, p.gantry);
      spray.U.uW.value = GANTRY.rps * 2 * Math.PI * p.spin;
      spray.U.uAmt.value = p.spin * (0.35 + 0.65 * Math.max(p.jets, p.mist * 0.7));
      spray.U.uPx.value = px || 1000; spray.U.uBay.value = bay;
      spray.mesh.visible = p.spin > 0.001;
      shaft.U.uK.value = SHAFT_K * p.mist * clamp01((bay - 0.3) / 0.7);
      shaft.U.uG.value = p.gantry; shaft.U.uSpray.value = p.jets;
      shaft.mesh.visible = p.mist > 0.001;
      // the foam heaps
      for (let i = 0; i < FOAM_N; i++) {
        const f = foamSeeds[i];
        const cyc = (time / 7 + f.ph) % 1;
        let zc0 = f.z;
        const slope = profileY(zc0 + 4) - profileY(zc0 - 4); // > 0: the surface rises rearward (the windscreen)
        zc0 -= Math.sign(slope) * Math.min(1, Math.abs(slope) / 6) * 26 * cyc;
        const band = smooth(zcar + 70, zcar + 20, zc0) * smooth(zcar - 420, zcar - 240, zc0);
        const live = f.th < p.foam ? 1 : 0;
        const fade = smooth(0, 0.12, cyc) * smooth(1, 0.85, cyc);
        const y = carTop(f.x, zc0);
        const s = y > 30 ? f.s * band * live * (Math.abs(slope) > 2 ? fade : 1) : 0;
        _pos.set(f.x, y - s * 0.1, zc0 - p.exit);
        _sc.set(s, s * 0.7, s);
        _fq.setFromAxisAngle(_fx, -Math.atan2(slope, 8)).premultiply(f.q); // the streak lies on the slope
        _m.compose(_pos, _fq, _sc);
        foamMesh.setMatrixAt(i, _m);
      }
      foamMesh.instanceMatrix.needsUpdate = true;
      foamMesh.visible = p.foam > 0.001;
      // the light
      for (const a of areas) a.intensity = AREA_K * lit;
      beamLight.intensity = BEAM_K * lit;
      day.intensity = DAY_K * (0.35 + 0.65 * bay);
      spot.intensity = SUN_K * clamp01((bay - 0.3) / 0.7);
      tubeMat.color.setScalar(tubeBase * lit);
      haloMat.color.setScalar(haloBase * lit);
      out.baked.color.setScalar(0.5 + 0.5 * bay);
      out.skyMat.color.setScalar(0.5 + 0.5 * bay);
      for (const sp of out.suns) { const [cr, cg, cb] = sp.userData.rgb, k = 0.4 + 0.6 * bay; sp.material.color.setRGB(cr * k, cg * k, cb * k); }
    },
  };
}
