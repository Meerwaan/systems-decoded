// DOSSIER 059 — Canon à neige : THE PISTE AT NIGHT, X-ray. The slope still in grass (its grid, its tufts), the
// floodlights and their halos behind the cannon, the piste's sign, the far crests and the night sky (a dome at
// infinity), the low horizon that warms with `mood` (the threat behind the cannon), the snow that powders the grass
// where the plume lands, the fog bank that rolls up from the valley.
// The brief: docs/059-decors.md « piste.js ». Journal: docs/journal/059-piste.md.
//
// buildPiste() → { group, A, update(P, time, px) }
//   group   added to the piste set by world.js (plan.js coordinates), never moved; hidden on the bench
//   A       anchors (Object3D): lamp (the floodlight's head), sign (the board's face: the chip « Ouverture / Samedi »),
//           fog (the fog bank's front, at the piste's middle), land (where the plume falls), crest (the piste's top)
//   update  sixteen times a frame, no allocation; P plain numbers (world.js hands them over):
//     shell   the X-ray of the place: grid, grass, sign, masts, crests, sky (0–1)
//     flood   the floodlights: their lenses, their beams, their pools on the grass, the halos the cannon stands black on
//     fog     the fog bank's front at x = mix(FOG.from, FOG.to, fog): 0 far down the valley, unseen → 0.45 the bank
//             rising 30 m below the cannon → 0.8 rolling round the tower → 1 past it, the cannon inside (FOG)
//     powder  the snow on the grass under the plume, around LAND, growing up the piste toward the cannon (0–1)
//     mood    the stage's mood (0 veille → 1 signal): the low horizon over the valley warms with it
//
// HOW IT IS DRAWN. No floor: the slope is a grid of lines (fading where it is seen grazing, and far), and the grass is
// ≈ 90 000 blades in tufts (a dense lawn where the close-ups look), dark ink strokes never thinner than 1.9 px that do not move; it is by their shape that one
// reads « still grass », not by a colour. Two floodlights (a mast of glass, a solid head, a lens, a faint beam, a pool
// of light on the grass, a halo with a bright heart and a long tail that shows where the lamp looks at you): LAMP up
// the piste (the halo behind the head seen from the valley side, candidate b), LAMP2 down the piste on its −z edge
// (the halo behind the cannon seen from behind it, candidate a, the first frame). The fog is ≈ 1 400 soft puffs of one
// grey in three layers (dense at the grass, billows on top), a ragged front that rolls slowly uphill; lit where the
// beams cross it; every puff that comes near the lens fades, the camera can go through.
import * as THREE from "three";
import { BRAND } from "@kit/brand.js";
import { rng } from "@kit/rng.js";
import { solid, glow, glass, asShell, edgesOf, setGlow } from "@kit/build3d.js";
import { SLOPE, DEG, groundAt, PISTE, LAMP, LAMP2, SIGN, FOG, LAND } from "./plan.js";
import { dressPiste } from "./habillage.js"; // the decorator's file: the firs of the forest edge, the piste's poles

const TAN = Math.tan(SLOPE * DEG);
const INK = new THREE.Color(BRAND.ink);
const SIGNAL = new THREE.Color(BRAND.signal);
const VIEWPORT = new THREE.Vector2(BRAND.W, BRAND.H);
const V3 = (a) => new THREE.Vector3(a[0], a[1], a[2]);
const f = (x) => x.toFixed(6);
const sst = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

/** Where each floodlight looks: LAMP down the piste under the plume, LAMP2 up at the cannon's foot. (LAMP verified on
 *  planche at [3000, 1347, −1560], pole on the ground below: from candidate b its halo frames the top of the cowling —
 *  « À changer ailleurs » in the journal.) */
const LAMPS = [
  { ...LAMP, aim: [-1700, groundAt(-1700), 300], halo: 1300 },
  { ...LAMP2, aim: [-300, groundAt(-300), 0], halo: 1700 },
];
const BEAM = { inner: 11, outer: 24, reach: 4200 }; // degrees (half-angles), cm: the pool fades past `reach`
const COSIN = Math.cos(BEAM.inner * DEG);
const COSOUT = Math.cos(BEAM.outer * DEG);

/* ───────────────────────────────────────────────────────── shared GLSL ── */
const GL_BASE = /* glsl */ `
  float sst(float a, float b, float x) { float t = clamp((x - a) / (b - a), 0.0, 1.0); return t * t * (3.0 - 2.0 * t); }
  uniform vec3 uLampP[2]; uniform vec3 uLampD[2]; uniform float uFlood;
  // the light of the two floodlights at a point: a cone each, softly bordered, fading with distance
  float lampAt(vec3 p) {
    float s = 0.0;
    for (int i = 0; i < 2; i++) {
      vec3 v = p - uLampP[i];
      float d = max(length(v), 1.0);
      s += sst(${f(COSOUT)}, ${f(COSIN)}, dot(v / d, uLampD[i])) / (1.0 + d * d * ${f(1 / (BEAM.reach * BEAM.reach))});
    }
    return s * uFlood;
  }
  uniform sampler2D uNoise; uniform float uPowder;
  // the snow under the plume: an ellipse round LAND that grows up the piste toward the cannon, its rim broken by noise
  float snowAt(vec2 xz) {
    float p = uPowder;
    if (p < 0.002) return 0.0;
    float lx = ${f(LAND[0])};
    float xf = mix(lx + 1150.0, -150.0, p);
    float xt = mix(lx - 800.0, -5600.0, p);
    float w = mix(320.0, 840.0, p) * (0.4 + 0.6 * sst(xf, lx, xz.x));
    float ex = xz.x > lx ? (xz.x - lx) / max(xf - lx, 1.0) : (lx - xz.x) / max(lx - xt, 1.0);
    float D = clamp(1.0 - length(vec2(ex, xz.y / w)), 0.0, 1.0);
    float n = texture2D(uNoise, xz / 2300.0).r * 0.6 + texture2D(uNoise, xz / 620.0 + 0.37).g * 0.4;
    return sst(0.16, 0.42, D * (0.15 + 1.0 * p) + (n - 0.5) * 0.7);
  }`;

/** A tileable value noise, four independent channels (seeded: the same on every frame and every machine). */
function noiseTexture(seed) {
  const N = 256;
  const R = rng(seed);
  const acc = new Float32Array(N * N * 4);
  for (let ch = 0; ch < 4; ch++) {
    for (const [cells, amp] of [[8, 0.5], [16, 0.3], [32, 0.2]]) {
      const g = new Float32Array(cells * cells);
      for (let i = 0; i < g.length; i++) g[i] = R();
      const k = cells / N;
      for (let y = 0; y < N; y++) {
        const gy = y * k, y0 = Math.floor(gy), ty = gy - y0, sy = ty * ty * (3 - 2 * ty), y1 = (y0 + 1) % cells;
        for (let x = 0; x < N; x++) {
          const gx = x * k, x0 = Math.floor(gx), tx = gx - x0, sx = tx * tx * (3 - 2 * tx), x1 = (x0 + 1) % cells;
          const a = g[y0 * cells + x0], b = g[y0 * cells + x1], c = g[y1 * cells + x0], d = g[y1 * cells + x1];
          acc[(y * N + x) * 4 + ch] += amp * (a + (b - a) * sx + (c - a) * sy + (a - b - c + d) * sx * sy);
        }
      }
    }
  }
  const data = new Uint8Array(N * N * 4);
  for (let ch = 0; ch < 4; ch++) {
    let lo = 1e9, hi = -1e9;
    for (let i = ch; i < acc.length; i += 4) { lo = Math.min(lo, acc[i]); hi = Math.max(hi, acc[i]); }
    for (let i = ch; i < acc.length; i += 4) data[i] = Math.round((255 * (acc[i] - lo)) / (hi - lo));
  }
  const tex = new THREE.DataTexture(data, N, N, THREE.RGBAFormat);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.magFilter = THREE.LinearFilter;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.generateMipmaps = true;
  tex.needsUpdate = true;
  return tex;
}

/* ───────────────────────────────────────────────────────── the sky ── */
/** The night at infinity: a dome that follows the eye, three planes of far crests in ink lines (each hides the ones
 *  behind it) — high up the piste (+x), low across the valley (−x) — and over the valley, just above its far ridge,
 *  the warm horizon (signal × mood). Nothing is drawn where the piste's own plane stands in the way. */
function makeSky(SH) {
  const uniforms = { uInk: { value: INK.clone() }, uSignal: { value: SIGNAL.clone() }, uAmount: SH, uMood: { value: 1 } };
  const mesh = new THREE.Mesh(
    new THREE.SphereGeometry(1, 64, 32),
    new THREE.ShaderMaterial({
      uniforms,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.BackSide,
      vertexShader: /* glsl */ `
        varying vec3 vDir;
        void main() {
          vDir = position;
          vec4 p = projectionMatrix * vec4(mat3(viewMatrix) * position * 1000.0, 1.0);
          gl_Position = vec4(p.xy, p.w * 0.99995, p.w);
        }`,
      fragmentShader: /* glsl */ `
        uniform vec3 uInk, uSignal; uniform float uAmount, uMood;
        varying vec3 vDir;
        float sst(float a, float b, float x) { float t = clamp((x - a) / (b - a), 0.0, 1.0); return t * t * (3.0 - 2.0 * t); }
        float ridge(float a, float base, float amp, float f1, float f2, float f3, float ph) {
          return base + amp * (0.55 * sin(a * f1 + ph) + 0.3 * sin(a * f2 + ph * 1.7) + 0.25 * abs(sin(a * f3 + ph * 2.3)) - 0.12);
        }
        float ln(float v) { float w = max(fwidth(v), 1e-6); return 1.0 - sst(0.7, 1.7, abs(v) / w); }
        void main() {
          if (uAmount < 0.002) discard;
          vec3 d = normalize(vDir);
          vec3 o = cameraPosition;
          float h0 = o.y - o.x * ${f(TAN)};
          float dh = d.y - d.x * ${f(TAN)};
          if (dh < 0.0 && h0 > 0.0 && o.x - h0 / dh * d.x <= ${f(PISTE.x1)}) discard; // the piste's plane: ground
          float e = d.y;
          float a = atan(d.z, d.x);                     // 0 up the piste (+x), ±π the valley (−x)
          float up = 0.5 + 0.5 * cos(a);
          float lift = mix(0.002, 0.105, up * up);
          float rNear = lift + ridge(a, 0.010, 0.020, 4.0, 11.0, 23.0, 4.1);
          float rMid = lift + ridge(a, 0.026, 0.028, 2.0, 7.0, 15.0, 2.2);
          float rFar = lift + ridge(a, 0.046, 0.030, 3.0, 8.0, 19.0, 0.4);
          float sil = max(max(rFar, rMid), rNear);
          float lines = ln(e - rNear) * 0.30 + ln(e - rMid) * 0.19 * step(rNear, e) + ln(e - rFar) * 0.12 * step(max(rNear, rMid), e);
          float above = max(e - sil, 0.0);
          float sky = step(sil, e);
          float air = sky * (0.040 * exp(-above / 0.05) + 0.006);
          float off = 3.14159265 - abs(a);              // how far from straight down the valley
          float sector = exp(-off * off / 0.62);
          float warm = uMood * sector * sky * (0.66 * exp(-above / 0.020) + 0.15 * exp(-above / 0.06));
          float hot = uMood * sector;
          vec3 col = uInk * (lines * (1.0 - 0.7 * hot) + air) + uSignal * (warm + lines * 0.75 * hot);
          gl_FragColor = vec4(col * uAmount, 1.0);
        }`,
    }),
  );
  mesh.frustumCulled = false;
  mesh.renderOrder = -1000;
  return { mesh, uniforms };
}

/* ───────────────────────────────────────────────────────── the grid ── */
/** The slope as an X-ray: lines every metre (dim) and every five (brighter), the piste's two edges, all fading far,
 *  where they are seen grazing, and where they would crowd under the pixel; brighter in the floodlights' pools. */
function makeGrid(shared) {
  const xa = PISTE.x0 - 3500, xb = PISTE.x1, zw = 3400;
  const geo = new THREE.BufferGeometry();
  const pos = [];
  for (const [x, z] of [[xa, -zw], [xb, -zw], [xb, zw], [xa, zw]]) pos.push(x, groundAt(x) + 0.5, z);
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  geo.setIndex([0, 2, 1, 0, 3, 2]);
  const N = new THREE.Vector3(-Math.sin(SLOPE * DEG), Math.cos(SLOPE * DEG), 0);
  const mesh = new THREE.Mesh(
    geo,
    new THREE.ShaderMaterial({
      uniforms: { ...shared, uInk: { value: INK.clone() } },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      vertexShader: /* glsl */ `
        varying vec3 vW;
        void main() { vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
      fragmentShader: /* glsl */ `
        uniform vec3 uInk; uniform float uAmount;
        varying vec3 vW;
        ${GL_BASE}
        float lines(float q) {
          float fw = max(fwidth(q), 1e-5);
          float d = abs(fract(q - 0.5) - 0.5);
          return sst(2.5, 9.0, 1.0 / fw) * (1.0 - sst(fw * 0.7, fw * 1.7, d));
        }
        float level(vec2 q) { return max(lines(q.x), lines(q.y)); }
        void main() {
          if (uAmount < 0.002) discard;
          vec2 q = vW.xz;
          float g = max(level(q / 100.0) * 0.38, level(q / 500.0));
          float ez = abs(abs(q.y) - ${f(PISTE.halfWidth)});
          float few = max(fwidth(q.y), 1e-3);
          float edge = 1.0 - sst(few * 0.8, few * 1.9, ez);
          vec3 toEye = cameraPosition - vW;
          float dist = length(toEye);
          float graze = abs(dot(toEye / max(dist, 1.0), vec3(${f(N.x)}, ${f(N.y)}, 0.0)));
          float fade = exp(-dist / 5600.0) * sst(0.035, 0.17, graze)
            * (1.0 - sst(2300.0, 3300.0, abs(q.y))) * (1.0 - sst(${f(PISTE.x1 - 500)}, ${f(PISTE.x1)}, q.x))
            * sst(${f(PISTE.x0 - 3400)}, ${f(PISTE.x0 + 400)}, q.x);
          float lit = lampAt(vW);
          float k = (g * 0.17 + edge * 0.2) * (1.0 + 1.5 * min(lit, 1.2));
          gl_FragColor = vec4(uInk * k * fade * uAmount, 1.0);
        }`,
    }),
  );
  mesh.frustumCulled = false;
  mesh.renderOrder = 1;
  return mesh;
}

/* ───────────────────────────────────────────────────────── the powder ── */
/** The snow on the grass where the plume lands: white ink, mat, a faint relief, lit in the pools. */
function makePowder(shared) {
  const xa = -6400, xb = 400, zw = 1500;
  const geo = new THREE.BufferGeometry();
  const pos = [];
  for (const [x, z] of [[xa, -zw], [xb, -zw], [xb, zw], [xa, zw]]) pos.push(x, groundAt(x) + 1.5, z);
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  geo.setIndex([0, 2, 1, 0, 3, 2]);
  const mesh = new THREE.Mesh(
    geo,
    new THREE.ShaderMaterial({
      uniforms: { ...shared, uInk: { value: INK.clone() } },
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      vertexShader: /* glsl */ `
        varying vec3 vW;
        void main() { vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
      fragmentShader: /* glsl */ `
        uniform vec3 uInk; uniform float uAmount;
        varying vec3 vW;
        ${GL_BASE}
        void main() {
          if (uAmount < 0.002) discard;
          float s = snowAt(vW.xz);
          if (s < 0.01) discard;
          float relief = texture2D(uNoise, vW.xz / 380.0 + 0.61).b;
          float k = 0.40 + 0.2 * relief + 0.32 * min(lampAt(vW), 1.0);
          gl_FragColor = vec4(uInk * k, s * 0.94 * uAmount);
        }`,
    }),
  );
  mesh.frustumCulled = false;
  mesh.renderOrder = 2;
  return mesh;
}

/* ───────────────────────────────────────────────────────── the grass ── */
/** Tufts of 3 to 6 blades, ≈ 6 cm, each blade a two-segment curve drawn as a strip at least 1.9 px wide; dark ink
 *  (lighter at the tip), brighter in the pools; buried from the root up where the snow lies; faded where a blade
 *  would be shorter than ≈ 4 px on screen (a carpet of dots shimmers), and near the lens. They never move. */
function makeGrass(shared) {
  const R = rng(5903);
  const roots = [], blades = [], shades = [];
  const tuft = (x, z) => {
    if (Math.abs(x) < 95 && Math.abs(z) < 95) return; // the tower's pad
    const n = 3 + Math.floor(R() * 4);
    const big = 0.8 + R() * 0.5;
    for (let i = 0; i < n; i++) {
      const bx = x + (R() - 0.5) * 3, bz = z + (R() - 0.5) * 3;
      roots.push(bx, groundAt(bx), bz);
      blades.push(R() * Math.PI * 2, 0.15 + R() * 0.6, PISTE.grassH * big * (0.55 + R() * 0.8), 0);
      shades.push(R());
    }
  };
  const field = (x0, x1, z0, z1, cell) => {
    for (let x = x0; x < x1; x += cell) for (let z = z0; z < z1; z += cell) tuft(x + R() * cell, z + R() * cell);
  };
  field(-1750, -1050, -420, 520, 13); //   a lawn where the close-ups look: under the plume, the splash (SPLASH)
  field(-3800, 1800, -2300, 2300, 46); //  where the cameras look: the cannon, under the plume, the sign
  field(-6500, -3800, -2300, 2300, 80); // down the valley
  field(1800, 5200, -2300, 2300, 80); //   up to the crest
  const count = shades.length;
  const geo = new THREE.InstancedBufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(new Float32Array(18), 3));
  geo.setAttribute("aT", new THREE.Float32BufferAttribute([0, 0, 0.55, 0.55, 1, 1], 1));
  geo.setAttribute("aSide", new THREE.Float32BufferAttribute([-1, 1, -1, 1, -1, 1], 1));
  geo.setIndex([0, 1, 2, 1, 3, 2, 2, 3, 4, 3, 5, 4]);
  geo.setAttribute("aRoot", new THREE.InstancedBufferAttribute(new Float32Array(roots), 3));
  geo.setAttribute("aBlade", new THREE.InstancedBufferAttribute(new Float32Array(blades), 4));
  geo.setAttribute("aShade", new THREE.InstancedBufferAttribute(new Float32Array(shades), 1));
  geo.instanceCount = count;
  const mesh = new THREE.Mesh(
    geo,
    new THREE.ShaderMaterial({
      uniforms: { ...shared, uInk: { value: INK.clone() }, uView: { value: VIEWPORT } },
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide, // the strips turn clockwise on screen
      vertexShader: /* glsl */ `
        attribute float aT, aSide, aShade; attribute vec3 aRoot; attribute vec4 aBlade;
        uniform vec3 uInk; uniform vec2 uView; uniform float uAmount;
        varying float vA, vSide, vEdge, vCut; varying vec3 vCol;
        ${GL_BASE}
        void main() {
          float L = aBlade.z, lean = aBlade.y;
          vec3 h = vec3(cos(aBlade.x), 0.0, sin(aBlade.x));
          vec3 p1 = vec3(0.0, L * 0.55, 0.0) + h * (L * lean * 0.25);
          vec3 p2 = vec3(0.0, L * cos(lean), 0.0) + h * (L * sin(lean));
          float t = aT, it = 1.0 - t;
          vec3 off = 2.0 * t * it * p1 + t * t * p2;
          vec3 tg = 2.0 * it * p1 + 2.0 * t * (p2 - p1);
          vec3 wp = aRoot + off;
          vec4 c = projectionMatrix * viewMatrix * modelMatrix * vec4(wp, 1.0);
          vec4 c2 = projectionMatrix * viewMatrix * modelMatrix * vec4(wp + normalize(tg) * 0.5, 1.0);
          vA = 0.0; vSide = aSide; vEdge = 0.5; vCut = 1.0; vCol = vec3(0.0);
          if (c.w < 5.0 || c2.w < 5.0 || uAmount < 0.002) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
          vec2 run = (c2.xy / c2.w - c.xy / c.w) * uView;
          float len = length(run);
          vec2 n = len > 1e-5 ? vec2(-run.y, run.x) / len : vec2(1.0, 0.0);
          float ppu = projectionMatrix[1][1] * uView.y * 0.5 / c.w; // px per cm at this depth
          float wpx = max(0.34 * (1.0 - 0.6 * t) * ppu, 1.9);
          float full = wpx + 1.2;
          c.xy += n * aSide * full / uView * c.w;
          gl_Position = c;
          vEdge = wpx / full;
          float depth = snowAt(aRoot.xz) * L * 1.25 * (0.35 + 0.65 * uPowder);
          vCut = off.y - depth;
          float lit = lampAt(aRoot);
          float shade = mix(0.07, 0.21, t) * (0.75 + 0.5 * aShade) + min(lit, 1.0) * 0.15 * (0.3 + 0.7 * t);
          vCol = uInk * shade;
          vA = uAmount * sst(5.0, 13.0, L * ppu) * sst(10.0, 40.0, c.w); // a blade under ≈ 9 px is not drawn: no speckle
        }`,
      fragmentShader: /* glsl */ `
        varying float vA, vSide, vEdge, vCut; varying vec3 vCol;
        float sst(float a, float b, float x) { float t = clamp((x - a) / (b - a), 0.0, 1.0); return t * t * (3.0 - 2.0 * t); }
        void main() {
          float a = vA * (1.0 - sst(vEdge, 1.0, abs(vSide))) * sst(-0.35, 0.35, vCut);
          if (a < 0.004) discard;
          gl_FragColor = vec4(vCol, a * 0.94);
        }`,
    }),
  );
  mesh.frustumCulled = false;
  mesh.renderOrder = 3;
  return { mesh, count };
}

/* ───────────────────────────────────────────────────────── the floodlights ── */
/** A halo with a place: a bright heart, a body, a long tail, a faint horizontal streak — strong where the lamp looks
 *  at the lens, a small glint from the side; in the fog it spreads (uMist). Drawn at the lamp's depth: what stands in
 *  front of it (the cannon) is black on it. */
function makeHalo(center, dir, radius) {
  const uniforms = {
    uCenter: { value: center.clone() }, uDir: { value: dir.clone() }, uRadius: { value: radius }, uAmount: { value: 1 },
    uMist: { value: 0 }, uInk: { value: INK.clone() }, uView: { value: VIEWPORT },
  };
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(2, 2),
    new THREE.ShaderMaterial({
      uniforms,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      vertexShader: /* glsl */ `
        uniform vec3 uCenter, uDir; uniform float uRadius, uMist; uniform vec2 uView;
        varying vec2 vUv; varying float vFace, vHud;
        float sst(float a, float b, float x) { float t = clamp((x - a) / (b - a), 0.0, 1.0); return t * t * (3.0 - 2.0 * t); }
        void main() {
          vec4 c = projectionMatrix * viewMatrix * vec4(uCenter, 1.0);
          float ppu = projectionMatrix[1][1] * uView.y * 0.5 / max(c.w, 1.0);
          float r = clamp(uRadius * (1.0 + 0.6 * uMist) * ppu, 150.0, 1150.0);
          // a halo that rises behind the header (y < ≈ 410 px) melts into the dark before it gets there
          vHud = 1.0 - sst(0.55, 0.7, c.y / max(c.w, 1.0));
          vFace = dot(normalize(cameraPosition - uCenter), uDir);
          vUv = position.xy;
          c.xy += position.xy * r * 2.0 / uView * c.w;
          gl_Position = c.w > 1.0 ? c : vec4(2.0, 2.0, 2.0, 1.0);
        }`,
      fragmentShader: /* glsl */ `
        uniform vec3 uInk; uniform float uAmount, uMist;
        varying vec2 vUv; varying float vFace, vHud;
        float sst(float a, float b, float x) { float t = clamp((x - a) / (b - a), 0.0, 1.0); return t * t * (3.0 - 2.0 * t); }
        void main() {
          float r2 = dot(vUv, vUv);
          if (r2 > 1.0 || uAmount < 0.002) discard;
          float face = 0.14 + 0.86 * sst(0.5, 0.95, vFace);
          float heart = exp(-r2 / 0.0011) * 1.7 * (1.0 - 0.45 * uMist);
          float body = exp(-r2 / 0.04) * (0.46 + 0.25 * uMist);
          float tail = exp(-sqrt(r2) / 0.24) * 0.24 * (1.0 - r2) * (1.0 + 0.6 * uMist);
          float streak = exp(-abs(vUv.y) / 0.011) * (1.0 - abs(vUv.x)) * 0.09;
          float k = (heart * (0.4 + 0.6 * face) + (body + tail + streak) * face) * uAmount * vHud;
          gl_FragColor = vec4(uInk * k, 1.0);
        }`,
    }),
  );
  mesh.frustumCulled = false;
  mesh.renderOrder = 7;
  return { mesh, uniforms };
}

/** The beam in the air: a faint cone, brightest near the lamp and along its axis; it fades near the lens and when the
 *  camera stands inside it (the halo then says the light). */
function makeBeam(apex, dir, length) {
  const r1 = length * Math.tan(BEAM.outer * 0.8 * DEG);
  const geo = new THREE.CylinderGeometry(22, r1, length, 48, 1, true).translate(0, -length / 2, 0);
  const uniforms = { uApex: { value: V3(apex) }, uDir: { value: dir.clone() }, uAmount: { value: 1 }, uInk: { value: INK.clone() } };
  const mesh = new THREE.Mesh(
    geo,
    new THREE.ShaderMaterial({
      uniforms,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      vertexShader: /* glsl */ `
        varying vec3 vW, vN; varying float vT;
        void main() {
          vT = -position.y / ${f(length)};
          vec4 w = modelMatrix * vec4(position, 1.0);
          vW = w.xyz;
          vN = normalize(mat3(modelMatrix) * normal);
          gl_Position = projectionMatrix * viewMatrix * w;
        }`,
      fragmentShader: /* glsl */ `
        uniform vec3 uApex, uDir, uInk; uniform float uAmount;
        varying vec3 vW, vN; varying float vT;
        float sst(float a, float b, float x) { float t = clamp((x - a) / (b - a), 0.0, 1.0); return t * t * (3.0 - 2.0 * t); }
        void main() {
          if (uAmount < 0.002) discard;
          vec3 toEye = cameraPosition - vW;
          float dist = length(toEye);
          float facing = abs(dot(normalize(vN), toEye / max(dist, 1.0)));
          float along = pow(clamp(1.0 - vT, 0.0, 1.0), 1.7);
          float inBeam = sst(${f(COSOUT)}, ${f(COSIN)}, dot(normalize(cameraPosition - uApex), uDir));
          float a = 0.05 * along * pow(clamp(facing, 0.0, 1.0), 1.4) * sst(400.0, 1500.0, dist) * (1.0 - inBeam);
          gl_FragColor = vec4(uInk * a * uAmount, 1.0);
        }`,
    }),
  );
  mesh.position.copy(V3(apex));
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), dir);
  mesh.frustumCulled = false;
  mesh.renderOrder = 6;
  return { mesh, uniforms };
}

/* ───────────────────────────────────────────────────────── the fog bank ── */
/** ≈ 1 400 puffs of one grey, camera-facing, in three layers: low and dense on the grass, a middle, thin billows on
 *  top. Behind the front everything is fog (down to the valley); the front is ragged (each puff has its own lead) and
 *  shreds over ≈ 12 m; the puffs drift slowly uphill and turn their texture: it rolls. Alpha of one colour composes in
 *  any order. Lit where the beams cross it. */
function makeFog(shared) {
  const R = rng(5917);
  const puffs = [], seeds = [];
  const layers = [
    { h: [70, 150], r: [270, 420] },
    { h: [180, 290], r: [260, 400] },
    { h: [320, 400], r: [170, 270] },
  ];
  const cell = 400;
  for (const L of layers) {
    for (let x = -9800; x < 1600; x += cell) for (let z = -3400; z < 3400; z += cell) {
      puffs.push(x + R() * cell, z + R() * cell, L.h[0] + R() * (L.h[1] - L.h[0]), L.r[0] + R() * (L.r[1] - L.r[0]));
      seeds.push(R(), R(), R());
    }
  }
  const geo = new THREE.InstancedBufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3));
  geo.setIndex([0, 1, 2, 0, 2, 3]);
  geo.setAttribute("aPuff", new THREE.InstancedBufferAttribute(new Float32Array(puffs), 4));
  geo.setAttribute("aSeed", new THREE.InstancedBufferAttribute(new Float32Array(seeds), 3));
  geo.instanceCount = seeds.length / 3;
  const uniforms = { ...shared, uInk: { value: INK.clone() }, uFront: { value: FOG.from }, uTime: { value: 0 }, uAmount: { value: 0 } };
  const mesh = new THREE.Mesh(
    geo,
    new THREE.ShaderMaterial({
      uniforms,
      transparent: true,
      depthWrite: false,
      vertexShader: /* glsl */ `
        attribute vec4 aPuff; attribute vec3 aSeed;
        uniform float uFront, uTime, uAmount;
        varying vec2 vUv; varying vec3 vSeed; varying float vA, vLit, vTop, vGround;
        ${GL_BASE}
        void main() {
          float x = aPuff.x + uTime * (3.0 + 5.0 * aSeed.x);
          float behind = uFront - x + (aSeed.y - 0.5) * 900.0;
          float m = sst(-150.0, 750.0, behind);
          // a tongue at the front, fuller behind it: the bank deepens toward the valley it comes from
          vec3 c = vec3(x, x * ${f(TAN)} + aPuff.z * (0.7 + 0.5 * sst(0.0, 3200.0, behind)), aPuff.y);
          vec4 mv = viewMatrix * modelMatrix * vec4(c, 1.0);
          float r = aPuff.w * (0.7 + 0.3 * m);
          float dist = -mv.z;
          vA = uAmount * m * sst(r * 0.45, r * 1.5, dist) * (0.35 + 0.65 * exp(-aPuff.z / 230.0));
          vLit = lampAt(c);
          vTop = aPuff.z / ${f(FOG.h)};
          vSeed = aSeed;
          vUv = position.xy;
          vec4 q = mv;
          q.xy += position.xy * r;
          vec3 wq = cameraPosition + (vec4(q.xyz, 0.0) * viewMatrix).xyz;
          vGround = wq.y - wq.x * ${f(TAN)};
          gl_Position = vA > 0.001 ? projectionMatrix * q : vec4(2.0, 2.0, 2.0, 1.0);
        }`,
      fragmentShader: /* glsl */ `
        uniform vec3 uInk; uniform float uTime;
        varying vec2 vUv; varying vec3 vSeed; varying float vA, vLit, vTop, vGround;
        uniform sampler2D uNoise;
        float sst(float a, float b, float x) { float t = clamp((x - a) / (b - a), 0.0, 1.0); return t * t * (3.0 - 2.0 * t); }
        void main() {
          float r2 = dot(vUv, vUv);
          if (r2 > 1.0) discard;
          float ang = vSeed.z * 6.2832 + uTime * 0.05 * (vSeed.x - 0.5);
          float ca = cos(ang), sa = sin(ang);
          vec2 uv = mat2(ca, -sa, sa, ca) * vUv;
          float n = texture2D(uNoise, uv * 0.2 + vSeed.xy * 7.0).a * 0.65 + texture2D(uNoise, uv * 0.47 + vSeed.yz * 5.0).r * 0.35;
          float body = (1.0 - r2) * (1.0 - r2);
          float billow = sst(0.3, 0.78, n + body * 0.35 - 0.08);
          float a = vA * body * billow * 0.3 * sst(-25.0, 40.0, vGround);
          if (a < 0.002) discard;
          vec3 col = uInk * ((0.22 + 0.13 * vSeed.y) * (0.8 + 0.4 * n) + 0.14 * vTop + 0.55 * min(vLit, 1.2));
          gl_FragColor = vec4(col, a);
        }`,
    }),
  );
  mesh.frustumCulled = false;
  mesh.renderOrder = 40;
  return { mesh, uniforms, count: seeds.length / 3 };
}

/* ═════════════════════════════════════════════════════════════ the piste ═════════════ */
export function buildPiste() {
  const group = new THREE.Group();
  const A = {};
  const anchor = (name, pos) => {
    const o = new THREE.Object3D();
    o.position.set(pos[0], pos[1], pos[2]);
    group.add(o);
    A[name] = o;
    return o;
  };

  // the uniforms several materials share (one object each: set once, read by all)
  const SH = { value: 1 }; // shell
  const shared = {
    uAmount: SH,
    uFlood: { value: 1 },
    uPowder: { value: 0 },
    uNoise: { value: noiseTexture(5911) },
    uLampP: { value: LAMPS.map((l) => V3(l.at)) },
    uLampD: { value: LAMPS.map((l) => V3(l.aim).sub(V3(l.at)).normalize()) },
  };

  /* ── the sky, the ground, the snow, the grass ── */
  const sky = makeSky(SH);
  const grid = makeGrid(shared);
  const powder = makePowder(shared);
  const grass = makeGrass(shared);
  group.add(sky.mesh, grid, powder, grass.mesh);

  /* ── the floodlights ── */
  const mastMat = glass(BRAND.ink, { base: 0, rim: 0.55, power: 2.2, edge: 0.55 });
  const headMat = solid(0x30363b, { rough: 0.55, metal: 0.3 });
  const barMat = solid(0x262b2f, { rough: 0.6, metal: 0.3 });
  const faceMat = glow(BRAND.ink, 2.4);
  const headEdges = [];
  const halos = [], beams = [], lampX = [];
  for (const L of LAMPS) {
    const at = V3(L.at);
    const dir = V3(L.aim).sub(at).normalize();
    const H = L.at[1] - L.pole[1];
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(8, 13, H + 30, 20, 1), mastMat);
    mast.position.set(L.pole[0], L.pole[1] + (H + 30) / 2 - 30, L.pole[2]);
    asShell([mast], 21);
    group.add(mast);
    // the head: a crossbar across the beam, two housings that look where the lamp looks, their lenses lit
    const head = new THREE.Group();
    head.position.copy(at);
    const flat = new THREE.Vector3(dir.x, 0, dir.z).normalize();
    head.rotation.y = Math.atan2(-flat.z, flat.x) + Math.PI / 2;
    group.add(head);
    const barGeo = new THREE.BoxGeometry(170, 9, 9);
    const bar = new THREE.Mesh(barGeo, barMat);
    head.add(bar);
    const housingGeo = new THREE.BoxGeometry(50, 36, 24);
    const faceGeo = new THREE.PlaneGeometry(42, 28);
    for (const side of [-1, 1]) {
      const h = new THREE.Group();
      h.position.set(side * 56, 0, 0);
      head.add(h);
      group.updateMatrixWorld(true);
      h.lookAt(V3(L.aim)); // a world point: its +z (the lens) toward where the lamp looks
      const box = new THREE.Mesh(housingGeo, headMat);
      h.add(box);
      const e = edgesOf(housingGeo, { opacity: 0.55, width: 2 });
      h.add(e);
      headEdges.push(e);
      const face = new THREE.Mesh(faceGeo, faceMat);
      face.position.z = 12.4;
      h.add(face);
    }
    const halo = makeHalo(at.clone().add(dir.clone().multiplyScalar(18)), dir, L.halo);
    group.add(halo.mesh);
    halos.push(halo);
    const beam = makeBeam(L.at, dir, BEAM.reach);
    group.add(beam.mesh);
    beams.push(beam);
    lampX.push(L.at[0]);
  }
  anchor("lamp", LAMPS[0].at);

  /* ── the sign: a blank board on two posts (the chip writes « Ouverture / Samedi » on it) ── */
  const signMat = glass(BRAND.ink, { base: 0.05, rim: 0.4, power: 2.4, edge: 0.5 });
  const postMat = glass(BRAND.ink, { base: 0.02, rim: 0.5, power: 2.2, edge: 0.5 });
  const sign = new THREE.Group();
  sign.position.set(SIGN.at[0], SIGN.at[1], SIGN.at[2]);
  sign.rotation.y = SIGN.yaw * DEG;
  group.add(sign);
  const boardGeo = new THREE.BoxGeometry(SIGN.w, SIGN.h, 5);
  const board = new THREE.Mesh(boardGeo, signMat);
  board.position.y = SIGN.post;
  sign.add(board);
  const boardEdges = edgesOf(boardGeo, { opacity: 0.8, width: 2 });
  boardEdges.position.y = SIGN.post;
  sign.add(boardEdges);
  const postH = SIGN.post + SIGN.h / 2 + 18;
  const postGeo = new THREE.CylinderGeometry(3.2, 3.6, postH, 12);
  const posts = [];
  for (const side of [-1, 1]) {
    const p = new THREE.Mesh(postGeo, postMat);
    p.position.set(side * SIGN.w * 0.36, postH / 2 - 18, -4);
    sign.add(p);
    posts.push(p);
  }
  asShell([board], 23);
  asShell(posts, 24);
  anchor("sign", [SIGN.at[0], SIGN.at[1] + SIGN.post, SIGN.at[2]]);

  /* ── the fog bank ── */
  const fog = makeFog(shared);
  group.add(fog.mesh);
  const fogFront = anchor("fog", [FOG.from, groundAt(FOG.from) + FOG.h * 0.55, 0]);

  anchor("land", LAND);
  anchor("crest", [PISTE.x1, groundAt(PISTE.x1), 0]);
  const dress = dressPiste(); group.add(dress.group);

  const solids = [headMat, barMat];
  const glasses = [mastMat, signMat, postMat];
  const edgeLines = [...headEdges, boardEdges];

  return {
    group,
    A,
    /** For the journal / the acts: how much is drawn. */
    counts: { blades: grass.count, puffs: fog.count },
    update(P, time) {
      const sh = P.shell, fl = P.flood;
      SH.value = sh;
      shared.uFlood.value = fl;
      shared.uPowder.value = P.powder;
      sky.uniforms.uMood.value = P.mood;
      for (const m of glasses) m.uniforms.uAmount.value = sh;
      for (const m of solids) {
        m.opacity = sh;
        m.transparent = sh < 0.999;
        m.visible = sh > 0.004;
      }
      for (const e of edgeLines) e.material.opacity = 0.6 * sh;
      setGlow(faceMat, 2.4 * fl);
      faceMat.visible = fl > 0.004 && sh > 0.004;
      // the fog: its front, how much of it there is, and how far it has swallowed each lamp (its halo spreads)
      const front = FOG.from + (FOG.to - FOG.from) * P.fog;
      const amount = sst(0, 0.05, P.fog);
      fog.uniforms.uFront.value = front;
      fog.uniforms.uAmount.value = amount;
      fog.uniforms.uTime.value = time;
      fog.mesh.visible = amount > 0.001;
      fogFront.position.set(front, groundAt(front) + FOG.h * 0.55, 0);
      for (let i = 0; i < halos.length; i++) {
        halos[i].uniforms.uAmount.value = fl;
        halos[i].uniforms.uMist.value = amount * sst(lampX[i] - 600, lampX[i] + 900, front);
        beams[i].uniforms.uAmount.value = fl * sh;
      }
      dress.update(P);
    },
  };
}
