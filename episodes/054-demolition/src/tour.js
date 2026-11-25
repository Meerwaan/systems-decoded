// DOSSIER 054 — Démolition : THE TOWER, at true scale, seen like an X-ray — and its fall. Centimetres, y up, the origin
// on the ground under its axis, its main front facing +z (plan.js). Brief: docs/054-decors.md § tour.js; journal:
// docs/journal/054-tour.md.
//
// A bar of 30 × 16 m, 28 levels of 3.30 m, the roof at 92.4 m, the parapet and the lift room up to 95 m. The glass is
// ONE shell (`asShell`, order 40) drawn by its own shader: the slabs, the columns' faces, the windows and the face
// borders are all drawn IN the glass, at least two pixels wide, and each family melts into the grey it averages to
// before its lines get too close to draw. Solid inside it, only what counts: the columns of the ten mined levels, their
// charges, the firing risers, the delay rings beside them.
//
// THE FALL — one number, `fall`, and ONE map shared by the CPU and every shader (`crush` / `fallMap`): the tower is 29
// storeys (28 levels + the roof storey). A crush front `n` climbs from the ground: a storey under it is crushed to
// RATIO of its height (PILE.h / TOWER.top: crushed, the whole tower is its pile), the storeys inside the front — FRONT
// deep — are being crushed, those above it are untouched and come down rigidly. So the top drops last, the tower never
// tilts, and the storeys pile up (an accordion of slab lines, then the slabs themselves, solid, stacked). The storeys
// being crushed fold inward a little (BOW: « la tour plie »), the crushed ones spread a little (the pile goes a few
// metres past the footprint). Crushed glass fades as the solid slabs land.
//
// Three colours. signal: the charges while they are a threat, the flashes' tails, the ghost of the wrong fall, the
// ring and level that would fire too early, the cut lines of the weakened walls. veille: the ten mined levels and their
// delays, the impulse up the risers. ink: the glass, the concrete, the dust, the « 95 m ».
// Everything is a function of the state and of `time`; update() is called sixteen times a frame: no allocation in it.
//
// Draw orders: solids 0 · lines 2-3 · charges 6 · rings 7 · the tower's shell 40 (hold 39, veil 38) · the ghost's glass
// 44 · the dust 46 (normal blending, after the shell: the tower in front of the dust hides it, the dust in front of the
// tower covers it) · the flashes 47 (additive, never hidden: light).
import * as THREE from "three";
import { LineSegments2 } from "three/addons/lines/LineSegments2.js";
import { LineSegmentsGeometry } from "three/addons/lines/LineSegmentsGeometry.js";
import { BRAND } from "@kit/brand.js";
import { rng } from "@kit/rng.js";
import { solid, glow, glass, asShell, edgesOf, fatLine, lineMat, anchor, box } from "@kit/build3d.js";
import { makeContact } from "@kit/atmo.js";
import { TOWER, levelY, COLUMNS, MINED, HOLE_Y, HERO, PILE, CRATE, COTE, GHOST, RINGS } from "./plan.js";

const INK = new THREE.Color(BRAND.ink);
const VEILLE = new THREE.Color(BRAND.veille);
const SIGNAL = new THREE.Color(BRAND.signal);
const TAU = Math.PI * 2;
const DEG = Math.PI / 180;
const clamp01 = (x) => Math.min(1, Math.max(0, x));
const smooth = (a, b, x) => {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};

const S = TOWER.storey; //               330
const NL = TOWER.levels; //              28
const NS = NL + 1; //                    29 storeys: the 28 levels and the roof storey (parapet, lift room)
const ROOFS = TOWER.top - TOWER.roof; // 260
const sOf = (k) => (k < NL ? S : ROOFS);
const RATIO = PILE.h / TOWER.top; //     a crushed storey keeps this share of its height (≈ 0.105)
const FRONT = 4; //                      the crush front is four storeys deep
const BOW = 0.08; //                     how far the storeys being crushed fold inward (share of the half-width)
const HW = TOWER.w / 2;
const HD = TOWER.d / 2;
const PARAPET = TOWER.roof + 100;
const LIFT = { w: 900, d: 700, z: -100 }; // the lift room on the roof
const COLH = S - TOWER.slab; //          a column's clear height, 305
const NR = MINED.length;
const RISER = { x: HERO.at[0] + 52, z: HERO.at[2] - 50, top: levelY(MINED[NR - 1]) + 40 };

/* ───────────────────────────────────────────────────────────── the fall map, CPU side */
const C = new Float32Array(NS); //       each storey's crush, 0 → 1
const Y = new Float32Array(NS + 1); //   each storey's floor, mapped
const H = new Float32Array(NS); //       each storey's height, mapped
const SX = new Float32Array(NS); //      each storey's horizontal scale, at its middle
const F = new Float32Array(NS); //       each storey's glass, 1 → 0 as it is crushed
const LV = new Float32Array(NS); //      veille on a storey (mined)
const LS = new Float32Array(NS); //      signal on a storey (early)

function crush(fall) {
  const n = fall * (NS + FRONT + 0.4);
  Y[0] = 0;
  for (let k = 0; k < NS; k++) {
    const c = clamp01((n - k) / FRONT);
    C[k] = c;
    H[k] = sOf(k) * (1 - (1 - RATIO) * c);
    Y[k + 1] = Y[k] + H[k];
    SX[k] = 1 - BOW * 4 * c * (1 - c) + 0.1 * smooth(0.6, 1, c);
    F[k] = 1 - smooth(0.7, 0.97, c);
  }
}
const storeyOf = (y0) => Math.min(NL, Math.max(0, Math.floor(y0 / S)));
function mapY(y0) {
  const k = storeyOf(y0);
  return Y[k] + clamp01((y0 - k * S) / sOf(k)) * H[k];
}
function mapS(y0) {
  const k = storeyOf(y0);
  const t = Math.min(NL, Math.max(0, k + clamp01((y0 - k * S) / sOf(k)) - 0.5));
  const a = Math.floor(t);
  const b = Math.min(a + 1, NL);
  return SX[a] + (SX[b] - SX[a]) * (t - a);
}

/* ───────────────────────────────────────────────────────────── the same map, GPU side */
const f1 = (x) => x.toFixed(1);
const MAP = /* glsl */ `
  uniform float uY[${NS + 1}]; uniform float uH[${NS}]; uniform float uS[${NS}];
  vec2 fallMap(float y0) {
    float k = clamp(floor(y0 / ${f1(S)}), 0.0, ${f1(NL)});
    float s = k > ${f1(NL - 0.5)} ? ${f1(ROOFS)} : ${f1(S)};
    int i = int(k);
    float phi = clamp((y0 - k * ${f1(S)}) / s, 0.0, 1.0);
    float t = clamp(k + phi - 0.5, 0.0, ${f1(NL)});
    int a = int(floor(t));
    int b = min(a + 1, ${NL});
    return vec2(uY[i] + phi * uH[i], mix(uS[a], uS[b], t - floor(t)));
  }`;

// shared by every material that moves with the fall (the uniform objects themselves: one write reaches them all)
const U = {
  uY: { value: Y }, uH: { value: H }, uS: { value: SX },
  uFire: { value: 0 }, uDust: { value: 0 }, uFall: { value: 0 }, uTop: { value: TOWER.top }, uTime: { value: 0 }, uPx: { value: 1000 },
};

/* ───────────────────────────────────────────────────────────── the tower's glass */
/**
 * The shell's geometry: the four fronts in rows at every storey's floor and middle (the fold bends them there), the
 * roof, the lift room. Per vertex: `aQ` (along the face in cm, height in cm — the ORIGINAL coordinates: the lines are
 * drawn there and follow the fall), `aE` (the face's half-width, its bay, where its bays start, what is drawn on it:
 * 1 slabs and windows · 0 borders only), `aT` (the face's bottom and top).
 */
function towerGeometry() {
  const P = [], N = [], Q = [], E = [], T = [], I = [];
  const face = (pt, n, half, rows, e, t) => {
    const b = P.length / 3;
    for (const y of rows) {
      for (const u of [-half, half]) {
        P.push(...pt(u, y));
        N.push(...n);
        Q.push(u, y);
        E.push(half, e[0], e[1], e[2]);
        T.push(t[0], t[1]);
      }
    }
    for (let i = 0; i < rows.length - 1; i++) {
      const a = b + 2 * i;
      I.push(a, a + 1, a + 3, a, a + 3, a + 2);
    }
  };
  const lid = (y, hx, hz, cz) => {
    const b = P.length / 3;
    for (const [x, z] of [[-hx, cz - hz], [hx, cz - hz], [-hx, cz + hz], [hx, cz + hz]]) {
      P.push(x, y, z);
      N.push(0, 1, 0);
      Q.push(x, y);
      E.push(hx, 1, 0, 0);
      T.push(-1e5, -1e5);
    }
    I.push(b, b + 1, b + 3, b, b + 3, b + 2);
  };
  const rows = [];
  for (let k = 0; k < NL; k++) rows.push(k * S, k * S + S / 2);
  rows.push(TOWER.roof, TOWER.roof + 50, PARAPET);
  const yr = [0, PARAPET];
  const bx = [COLUMNS.xs[1] - COLUMNS.xs[0], COLUMNS.xs[0], 1];
  const bz = [COLUMNS.zs[1] - COLUMNS.zs[0], COLUMNS.zs[0], 1];
  face((u, y) => [u, y, HD], [0, 0, 1], HW, rows, bx, yr);
  face((u, y) => [u, y, -HD], [0, 0, -1], HW, rows, bx, yr);
  face((u, y) => [HW, y, u], [1, 0, 0], HD, rows, bz, yr);
  face((u, y) => [-HW, y, u], [-1, 0, 0], HD, rows, bz, yr);
  lid(PARAPET, HW, HD, 0);
  const lr = [TOWER.roof, TOWER.roof + ROOFS / 2, TOWER.top];
  const lt = [TOWER.roof, TOWER.top];
  const hx = LIFT.w / 2, hz = LIFT.d / 2, cz = LIFT.z;
  face((u, y) => [u, y, cz + hz], [0, 0, 1], hx, lr, [1, 0, 0], lt);
  face((u, y) => [u, y, cz - hz], [0, 0, -1], hx, lr, [1, 0, 0], lt);
  face((u, y) => [hx, y, cz + u], [1, 0, 0], hz, lr, [1, 0, 0], lt);
  face((u, y) => [-hx, y, cz + u], [-1, 0, 0], hz, lr, [1, 0, 0], lt);
  lid(TOWER.top, hx, hz, cz);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(P, 3));
  geo.setAttribute("normal", new THREE.Float32BufferAttribute(N, 3));
  geo.setAttribute("aQ", new THREE.Float32BufferAttribute(Q, 2));
  geo.setAttribute("aE", new THREE.Float32BufferAttribute(E, 4));
  geo.setAttribute("aT", new THREE.Float32BufferAttribute(T, 2));
  geo.setIndex(I);
  geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, TOWER.top / 2, 0), TOWER.top);
  return geo;
}

/**
 * The tower's glass: the kit's (a rim, a lip, only the nearest surface once handed to `asShell`), and drawn in it —
 * the slab under each floor (a band 25 cm thick near, a two-pixel line far, the even grey they average to farther),
 * the columns' faces between the windows, a window per bay (its frame and mullion, its glazing: both go with `gut`),
 * the borders of each face. A mined storey's slabs turn veille (`uLv`), the one that would fire early signal (`uLs`).
 */
function towerGlass() {
  const mat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    uniforms: {
      ...U,
      uInk: { value: INK }, uVeille: { value: VEILLE }, uSignal: { value: SIGNAL },
      uBase: { value: 0.006 }, uRim: { value: 0.16 }, uPower: { value: 2.4 }, uAmount: { value: 1 }, uEdge: { value: 0.2 },
      uSpec: { value: 0 }, uGain: { value: 1 }, uLines: { value: 0.3 }, uWin: { value: 0.12 }, uGut: { value: 0 }, uDim: { value: 1 },
      uF: { value: F }, uLv: { value: LV }, uLs: { value: LS },
    },
    vertexShader: /* glsl */ `
      attribute vec2 aQ; attribute vec4 aE; attribute vec2 aT;
      varying vec3 vN; varying vec3 vV; varying vec2 vQ; varying vec4 vE; varying vec2 vT; varying vec2 vClip;
      ${MAP}
      void main() {
        vec2 m = fallMap(position.y);
        vec4 mv = modelViewMatrix * vec4(position.x * m.y, m.x, position.z * m.y, 1.0);
        vN = normalize(normalMatrix * normal);
        vV = normalize(-mv.xyz);
        vQ = aQ; vE = aE; vT = aT;
        gl_Position = projectionMatrix * mv;
        vClip = gl_Position.yw;
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uInk, uVeille, uSignal;
      uniform float uBase, uRim, uPower, uAmount, uEdge, uGain, uLines, uWin, uGut, uDim;
      uniform float uF[${NS}]; uniform float uLv[${NS}]; uniform float uLs[${NS}];
      varying vec3 vN; varying vec3 vV; varying vec2 vQ; varying vec4 vE; varying vec2 vT; varying vec2 vClip;
      float hair(float d, float fw) { return 1.0 - smoothstep(fw * 0.55, fw * 1.55, d); } // two pixels wide
      void main() {
        if (uAmount < 0.003) discard; // faded out, a shell must not hide the ones behind it
        float u = vQ.x; float y0 = vQ.y;
        int k = int(clamp(floor(y0 / ${f1(S)}), 0.0, ${f1(NL)}));
        float fade = uF[k];
        if (fade < 0.01) discard; // crushed: the solid slabs have it
        vec3 n = normalize(vN); vec3 v = normalize(vV);
        float g = clamp(1.0 - abs(dot(n, v)), 0.0, 1.0);
        float shellL = uBase + uRim * pow(g, uPower) + uEdge * smoothstep(0.6, 0.97, g);
        float fu = max(fwidth(u), 1e-3); float fy = max(fwidth(y0), 1e-3); float fw = max(fu, fy);
        float border = max(hair(vE.x - abs(u), fu), max(hair(abs(vT.y - y0), fy), hair(abs(y0 - vT.x), fy)));
        float ink = shellL + uLines * 1.4 * border;
        float slabL = 0.0; float lv = 0.0; float ls = 0.0;
        if (vE.w > 0.5) {
          // the slabs: under floor kn, [kn·S − 25, kn·S]
          float ys = y0 / ${f1(S)};
          float show = smoothstep(2.5, 8.0, 1.0 / max(fwidth(ys), 1e-5)); // pixels per storey
          float kn = floor(ys + 0.5);
          float dS = abs(y0 - (kn * ${f1(S)} - 12.5));
          float fill = 1.0 - smoothstep(12.5 - fy * 0.5, 12.5 + fy * 0.6, dS);
          float edges = hair(abs(dS - 12.5), fy) * smoothstep(5.0, 10.0, 25.0 / fy);
          float slab = max(max(fill * 0.5, edges), hair(dS, fy));
          slabL = mix(0.075, slab, show);
          int kk = int(clamp(kn, 0.0, ${f1(NL)})); int km = int(clamp(kn - 1.0, 0.0, ${f1(NL)}));
          lv = max(uLv[kk], uLv[km]) * slab; ls = max(uLs[kk], uLs[km]) * slab;
          if (k < ${NL}) {
            // the columns' faces and the windows of each bay
            float bay = vE.y;
            float xin = fract((u - vE.z) / bay) * bay;
            float dCol = min(xin, bay - xin);
            float showC = smoothstep(3.0, 8.0, 60.0 / fu);
            float col = hair(abs(dCol - 30.0), fu) * showC;
            float colFill = (1.0 - smoothstep(30.0 - fu * 0.5, 30.0 + fu * 0.5, dCol)) * mix(0.03, 0.18, showC);
            float yf = y0 - float(k) * ${f1(S)};
            vec2 wc = vec2(xin - bay * 0.5, yf - 175.0);
            vec2 dq = abs(wc) - vec2(bay * 0.5 - 45.0, 80.0);
            float sd = max(dq.x, dq.y);
            float inside = 1.0 - smoothstep(-fw * 0.5, fw * 0.5, sd);
            float frame = max(hair(abs(sd), fw), hair(abs(wc.x), fu) * inside);
            float showW = smoothstep(9.0, 22.0, 160.0 / fy); // a window's height in pixels
            float keep = 1.0 - uGut;
            ink += uLines * (0.55 * col * (1.0 + 0.8 * uGut) + colFill * (1.0 + uGut))
                 + uWin * showW * keep * (frame + 0.3 * inside)
                 + uWin * mix(0.12, 0.0, showW) * keep;
          }
        }
        float tint = clamp(lv + ls, 0.0, 1.0);
        ink += uLines * slabL * (1.0 - tint);
        vec3 col = uInk * ink * uDim + uVeille * (lv * 1.6 * uLines + uLv[k] * 0.025) + uSignal * (ls * 1.8 * uLines + uLs[k] * 0.03);
        float sy = 0.5 + 0.5 * vClip.x / max(vClip.y, 1e-3); // 0 at the bottom of the screen, 1 at the top
        fade *= 1.0 - 0.7 * smoothstep(0.76, 0.84, sy); // under the header, it melts into the dark
        gl_FragColor = vec4(col * uAmount * uGain * fade, 1.0);
      }`,
  });
  mat.userData.through = 0.32;
  return mat;
}

/* ───────────────────────────────────────────────────────────── light and dust */
const QUAD = new THREE.PlaneGeometry(2, 2);
function sprites(count, attrs, material, order) {
  const geo = new THREE.InstancedBufferGeometry();
  geo.index = QUAD.index;
  geo.setAttribute("position", QUAD.getAttribute("position"));
  for (const [name, arr] of Object.entries(attrs)) geo.setAttribute(name, new THREE.InstancedBufferAttribute(arr, 4));
  geo.instanceCount = count;
  const mesh = new THREE.Mesh(geo, material);
  mesh.frustumCulled = false;
  mesh.renderOrder = order;
  return mesh;
}

/** The firing: for each mined level, a white-hot core at every column of the front and the gables, its signal halo,
 *  and a signal tail along the level. Big for the two frames after `fire` passes the level's rank, then small, gone. */
function flashMaterial() {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    depthTest: false,
    blending: THREE.AdditiveBlending,
    uniforms: { ...U, uSignal: { value: SIGNAL }, uAmount: { value: 1 } },
    vertexShader: /* glsl */ `
      attribute vec4 aP; attribute vec4 aK; // aP: x, y, z, rank · aK: kind (0 core, 1 halo, 2 tail), half-width, half-height, seed
      uniform float uFire, uFall, uPx, uAmount;
      varying vec2 vUv; varying float vK; varying float vKind;
      ${MAP}
      void main() {
        float u = uFire * 10.0 - aP.w;
        float big = 1.0 - smoothstep(0.35, 0.7, u);
        float life = (1.0 - smoothstep(2.4, 5.0, u)) * step(0.0001, u) * (1.0 - smoothstep(0.05, 0.22, uFall));
        vec2 m = fallMap(aP.y);
        vec3 c = vec3(aP.x * m.y, m.x, aP.z * m.y);
        vec2 size = aK.yz; float k;
        if (aK.x < 0.5) { size *= mix(0.5, 1.0, big) * (0.65 + 0.35 * life); k = mix(1.1, 2.8, big) * life; }
        else if (aK.x < 1.5) { size *= 1.0 + 0.3 * min(u, 2.0); k = mix(0.2, 0.85, big) * life; }
        else { size *= vec2(1.0, mix(0.6, 1.1, big)); k = mix(0.16, 0.6, big) * life; }
        vec4 mv = modelViewMatrix * vec4(c, 1.0);
        float z = max(1.0, -mv.z);
        float res = uPx * 2.0 / projectionMatrix[1][1] / 1920.0;
        size = max(size, vec2((aK.x < 0.5 ? 3.0 : 6.0) * res * z / uPx));
        mv.xy += position.xy * size;
        gl_Position = k * uAmount < 0.002 ? vec4(0.0, 0.0, 2.0, 1.0) : projectionMatrix * mv;
        vUv = position.xy; vK = k * uAmount; vKind = aK.x;
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uSignal;
      varying vec2 vUv; varying float vK; varying float vKind;
      void main() {
        float r = length(vUv);
        vec3 col;
        if (vKind < 0.5) {
          float f = pow(clamp(1.0 - r, 0.0, 1.0), 1.4);
          col = mix(uSignal, vec3(1.0), smoothstep(0.2, 0.75, f)) * f;
        } else if (vKind < 1.5) {
          col = uSignal * pow(clamp(1.0 - r, 0.0, 1.0), 2.6);
        } else {
          col = uSignal * pow(clamp(1.0 - abs(vUv.y), 0.0, 1.0), 2.0) * (1.0 - pow(clamp(abs(vUv.x), 0.0, 1.0), 6.0));
        }
        gl_FragColor = vec4(col * vK, 1.0);
      }`,
  });
}

/** The dust: lit puffs (a sphere's shading on each, lumpy rims), never a veil — three families that each have a place:
 *  out of each fired level (`fire`), rolling round the base (`dust`), climbing round the tower as it comes down. */
function dustMaterial() {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: {
      ...U, uAmount: { value: 1 },
      uLight: { value: new THREE.Vector3(-0.55, 0.7, 0.45).normalize() },
      uLo: { value: INK.clone().multiplyScalar(0.07) }, uHi: { value: INK.clone().multiplyScalar(0.44) },
    },
    vertexShader: /* glsl */ `
      attribute vec4 aP; attribute vec4 aD; attribute vec4 aR; // aP: x, y, z, family · aD: out x, out z, rank, size · aR: seeds
      uniform float uFire, uDust, uFall, uTop, uTime, uAmount; uniform vec3 uLight;
      varying vec2 vUv; varying float vA; varying vec3 vL; varying float vSeed;
      void main() {
        vec3 dir = vec3(aD.x, 0.0, aD.y); float sz = aD.w; float s1 = aR.x; float s2 = aR.y;
        vec3 c = aP.xyz; float rad; float a;
        float settle = smoothstep(0.55, 1.0, uDust); // past the swell, it comes down and thins
        float swell = smoothstep(0.0, 0.55, uDust);
        if (aP.w < 0.5) {
          // a jet out of a fired level: small, swallowed once the tower comes down (the lowest four stay longer)
          float u = uFire * 10.0 - aD.z;
          float g = clamp(u / 2.2, 0.0, 1.0); g = 1.0 - (1.0 - g) * (1.0 - g);
          rad = (55.0 + 185.0 * g) * sz * (1.0 + 0.5 * swell);
          c += dir * (rad * 0.6 + 120.0 * g + 300.0 * swell * s1);
          c.y += 90.0 * g * s2 - 60.0 * g;
          float low = step(aD.z, 3.5);
          a = smoothstep(0.0, 0.15, u) * (1.0 - smoothstep(mix(0.04, 0.25, low), mix(0.22, 0.6, low), uFall));
        } else if (aP.w < 1.5) {
          // rolling round the base along the ground, then away, low and thin
          float front = smoothstep(0.3, 0.9, dir.z); // the side you look from: a low skirt — the storeys piling up stay in sight
          rad = (200.0 + 1150.0 * swell) * sz * (1.0 - 0.55 * front);
          c += dir * (100.0 + (1600.0 * swell + 4200.0 * settle) * (0.45 + 0.55 * s1));
          c.y = rad * (0.36 + 0.18 * s2) * (1.0 - 0.5 * settle) * (1.0 - 0.35 * front);
          a = smoothstep(0.02, 0.14, uDust) * (1.0 - 0.88 * settle) * (1.0 - 0.4 * front);
        } else {
          // climbing by the gables and behind, never above the falling top, gone as it settles
          float ceil = min(6500.0 * smoothstep(0.12, 0.6, uDust), uTop * 0.9 + 600.0);
          float k = clamp((ceil - aP.y) / 1100.0, 0.0, 1.0);
          rad = (300.0 + 800.0 * swell) * sz * (0.55 + 0.45 * k);
          c += dir * (220.0 + 1300.0 * swell * s1);
          c.y = aP.y * (1.0 - 0.55 * settle) + 200.0 * k;
          a = k * (1.0 - smoothstep(0.6, 0.9, uDust));
        }
        c += vec3(sin(uTime * 0.37 + s1 * 6.3), 0.6 * sin(uTime * 0.29 + s2 * 5.1), cos(uTime * 0.33 + s1 * 4.7)) * rad * 0.06;
        rad *= 1.0 + 0.05 * sin(uTime * 0.5 + s2 * 9.0);
        a *= (1.0 - smoothstep(6000.0, 7800.0, c.y)) * uAmount;
        vec4 mv = modelViewMatrix * vec4(c, 1.0);
        a *= smoothstep(rad * 1.2, rad * 3.0, -mv.z); // never over the lens: a puff the camera is in is not drawn
        mv.xyz += normalize(-mv.xyz) * rad * 0.8; // its front, not its middle: it never cuts into the face it leaves
        mv.xy += position.xy * rad;
        gl_Position = a < 0.002 ? vec4(0.0, 0.0, 2.0, 1.0) : projectionMatrix * mv;
        vUv = position.xy; vA = a; vSeed = s1;
        vL = normalize((viewMatrix * vec4(uLight, 0.0)).xyz);
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uLo, uHi; uniform float uTime;
      varying vec2 vUv; varying float vA; varying vec3 vL; varying float vSeed;
      void main() {
        float r = length(vUv);
        float ang = atan(vUv.y, vUv.x);
        float lump = 1.0 + 0.07 * sin(ang * 5.0 + vSeed * 31.0 + uTime * 0.2) + 0.05 * sin(ang * 9.0 - vSeed * 17.0);
        float rr = r / lump;
        if (rr > 1.0) discard;
        vec3 n = normalize(vec3(vUv / lump, sqrt(max(0.0, 1.0 - rr * rr))));
        float diff = clamp(dot(n, vL), 0.0, 1.0);
        gl_FragColor = vec4(mix(uLo, uHi, 0.15 + 0.85 * diff), vA * 0.88 * smoothstep(1.0, 0.55, rr));
      }`,
  });
}

/** A ball of light that dims from its middle to its rim (a sphere of one colour reads as a disc). */
const softGlow = (color, k, power = 2.2) =>
  new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: { uColor: { value: new THREE.Color(color).multiplyScalar(k) }, uPower: { value: power }, uAmount: { value: 0 } },
    vertexShader: /* glsl */ `
      varying vec3 vN; varying vec3 vV;
      void main() { vec4 mv = modelViewMatrix * vec4(position, 1.0); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor; uniform float uPower, uAmount; varying vec3 vN; varying vec3 vV;
      void main() { gl_FragColor = vec4(uColor * pow(clamp(dot(normalize(vN), normalize(vV)), 0.0, 1.0), uPower) * uAmount, 1.0); }`,
  });

/** A ground of lines only, fading away from the tower and when seen grazing (020's). */
function gridMaterial({ cell, major = 5, reach = 7000 }) {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    uniforms: { uColor: { value: INK }, uCell: { value: cell }, uMajor: { value: major }, uReach: { value: reach }, uAmount: { value: 0 } },
    vertexShader: /* glsl */ `
      varying vec2 vP;
      void main() { vP = position.xz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor; uniform float uCell, uMajor, uReach, uAmount; varying vec2 vP;
      float lines(float q) {
        float fw = max(fwidth(q), 1e-5);
        float d = abs(fract(q - 0.5) - 0.5);
        return smoothstep(3.0, 11.0, 1.0 / fw) * (1.0 - smoothstep(fw * 0.5, fw * 1.6, d));
      }
      float level(vec2 q) { return max(lines(q.x), lines(q.y)); }
      void main() {
        if (uAmount < 0.002) discard;
        float g = max(level(vP / uCell) * 0.42, level(vP / (uCell * uMajor)));
        vec2 r = vP / uReach;
        gl_FragColor = vec4(uColor * (g * exp(-dot(r, r)) * uAmount), 1.0);
      }`,
  });
}

/* ═════════════════════════════════════════════════════════════ the tower ═════════════ */
export function buildTour() {
  const group = new THREE.Group();
  const R = rng(54);

  /* ── the shell ── */
  const shellMat = towerGlass();
  const shell = new THREE.Mesh(towerGeometry(), shellMat);
  shell.frustumCulled = false;
  asShell([shell], 40);
  group.add(shell);

  /* ── the ground: a grid round the tower, and its footprint (« sur place ») ── */
  const gridMat = gridMaterial({ cell: S, major: 5, reach: 7500 });
  const grid = new THREE.Mesh(new THREE.PlaneGeometry(26000, 26000).rotateX(-Math.PI / 2), gridMat);
  grid.position.y = 1;
  grid.renderOrder = 1;
  grid.visible = false; // the site (L06 quartier) brings the only ground grid: two offset grids moiré
  group.add(grid);
  const footprint = fatLine([[-HW, 3, HD], [HW, 3, HD], [HW, 3, -HD], [-HW, 3, -HD], [-HW, 3, HD]], { color: BRAND.ink, width: 2, opacity: 0, dashed: true, dashSize: 160, gapSize: 110 });
  group.add(footprint);

  /* ── the columns of the ten mined levels: two stubs each (the slice between the holes goes when the level fires) ── */
  const colGeo = box(COLUMNS.size, COLH, COLUMNS.size, 3).translate(0, COLH / 2, 0);
  const grid21 = [];
  for (const x of COLUMNS.xs) for (const z of COLUMNS.zs) grid21.push([x, z]);
  const levels = MINED.map((k, r) => {
    const mat = solid(0x8d8980, { rough: 0.8, metal: 0.05 });
    mat.emissive.set(BRAND.veille);
    mat.emissiveIntensity = 0;
    const mesh = new THREE.InstancedMesh(colGeo, mat, grid21.length * 2);
    mesh.frustumCulled = false;
    group.add(mesh);
    const hero = grid21.findIndex(([x, z]) => k === HERO.level && x === HERO.at[0] && z === HERO.at[2]);
    return { k, r, mat, mesh, hero };
  });

  /* ── the charges: a point at every hole of every mined column (the hero's three are model.js's while it stands) ── */
  const cp = [], cr = [], ch = [];
  MINED.forEach((k, r) => {
    for (const [x, z] of grid21) {
      for (const y of HOLE_Y) {
        cp.push(x, levelY(k) + y, z + (z < 0 ? -1 : 1) * (COLUMNS.size / 2 + 4));
        cr.push(r);
        ch.push(k === HERO.level && x === HERO.at[0] && z === HERO.at[2] ? 1 : 0);
      }
    }
  });
  const chargeGeo = new THREE.BufferGeometry();
  chargeGeo.setAttribute("position", new THREE.Float32BufferAttribute(cp, 3));
  chargeGeo.setAttribute("aR", new THREE.Float32BufferAttribute(cr, 1));
  chargeGeo.setAttribute("aHero", new THREE.Float32BufferAttribute(ch, 1));
  const chargeMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: { ...U, uCharges: { value: 0 }, uHero: { value: 0 }, uMood: { value: 1 }, uVeille: { value: VEILLE }, uSignal: { value: SIGNAL } },
    vertexShader: /* glsl */ `
      attribute float aR; attribute float aHero;
      uniform float uFire, uCharges, uHero, uPx;
      varying float vA;
      ${MAP}
      void main() {
        vec2 m = fallMap(position.y);
        vec4 mv = modelViewMatrix * vec4(position.x * m.y, m.x, position.z * m.y, 1.0);
        gl_Position = projectionMatrix * mv;
        float res = uPx * 2.0 / projectionMatrix[1][1] / 1920.0;
        gl_PointSize = max(9.0 * res, 15.0 * uPx / max(1.0, -mv.z));
        vA = uCharges * (1.0 - step(aR + 0.1, uFire * 10.0)) * (1.0 - aHero * uHero);
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uVeille, uSignal; uniform float uMood; varying float vA;
      void main() {
        float d = length(gl_PointCoord - 0.5) * 2.0;
        if (d > 1.0 || vA < 0.003) discard;
        vec3 col = mix(uVeille, uSignal, uMood) * 2.4 * smoothstep(1.0, 0.3, d) + vec3(0.6) * smoothstep(0.4, 0.0, d);
        gl_FragColor = vec4(col * vA, 1.0);
      }`,
  });
  const charges = new THREE.Points(chargeGeo, chargeMat);
  charges.frustumCulled = false;
  charges.renderOrder = 6;
  group.add(charges);

  /* ── the firing risers: from the hero column's foot up to the top mined level, a branch along each mined level ── */
  const riserTrack = fatLine([[0, 0, 0], [0, 1, 0]], { color: BRAND.ink, width: 2, opacity: 0.3 });
  const riserLit = fatLine([[0, 0, 0], [0, 1, 0]], { color: BRAND.veille, width: 3.2, opacity: 0, hdr: 1.6 });
  for (const l of [riserTrack, riserLit]) {
    l.position.set(RISER.x, 0, RISER.z);
    group.add(l);
  }
  const branches = MINED.map(() => {
    const b = fatLine([[COLUMNS.xs[0], 0, 0], [COLUMNS.xs[COLUMNS.xs.length - 1], 0, 0]], { color: BRAND.veille, width: 2.6, opacity: 0, hdr: 1.4 });
    group.add(b);
    return b;
  });
  const headCore = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 12), softGlow(0xd8fff0, 2.6, 1.2));
  const headHalo = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), softGlow(BRAND.veille, 1.4, 2.6));
  headCore.scale.setScalar(55);
  headHalo.scale.setScalar(200);
  for (const m of [headCore, headHalo]) {
    m.renderOrder = 8;
    group.add(m);
  }

  /* ── the delay rings beside each mined level: a dim track, an arc as long as its turn, a leader to the level ── */
  const ringGeo = new THREE.RingGeometry(RINGS.r * 0.6, RINGS.r, 72, 1);
  const rings = MINED.map((k, r) => {
    const g = new THREE.Group();
    const trackMat = new THREE.MeshBasicMaterial({ color: BRAND.ink, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide });
    const track = new THREE.Mesh(ringGeo, trackMat);
    const arcMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      uniforms: { uColor: { value: VEILLE.clone().multiplyScalar(1.6) }, uLen: { value: 0 }, uAlpha: { value: 0 } },
      vertexShader: /* glsl */ `varying vec2 vP; void main() { vP = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
      fragmentShader: /* glsl */ `
        uniform vec3 uColor; uniform float uLen, uAlpha; varying vec2 vP;
        void main() {
          float t = atan(vP.x, vP.y) / 6.2831853; t = t < 0.0 ? t + 1.0 : t; // from twelve o'clock, clockwise
          if (t > uLen || uAlpha < 0.003) discard;
          gl_FragColor = vec4(uColor * uAlpha, 1.0);
        }`,
    });
    const arc = new THREE.Mesh(ringGeo, arcMat);
    const leader = fatLine([[HW - RINGS.x + 20, 0, -RINGS.z + HD - 30], [-RINGS.r - 25, 0, 0]], { color: BRAND.ink, width: 1.8, opacity: 0 });
    track.renderOrder = 7;
    arc.renderOrder = 7;
    g.add(track, arc, leader);
    g.position.set(RINGS.x, levelY(k) + 160, RINGS.z);
    group.add(g);
    return { g, trackMat, arcMat, leader, frac: (r + 1) / NR };
  });

  /* ── the flashes ── */
  const fp = [], fk = [];
  const flashAt = (x, y, z, r, kind, w, h) => {
    fp.push(x, y, z, r);
    fk.push(kind, w, h, R());
  };
  MINED.forEach((k, r) => {
    const y = levelY(k) + 150;
    for (const x of COLUMNS.xs) {
      flashAt(x, y, HD + 70, r, 1, 300, 300);
      flashAt(x, y, HD + 70, r, 0, 48, 100);
    }
    for (const sx of [-1, 1]) {
      for (const z of [COLUMNS.zs[0], COLUMNS.zs[1]]) {
        flashAt(sx * (HW + 70), y, z, r, 1, 300, 300);
        flashAt(sx * (HW + 70), y, z, r, 0, 48, 100);
      }
      flashAt(sx * (HW + 60), y, -HD * 0.4, r, 2, 600, 110);
    }
    flashAt(0, y, HD + 60, r, 2, 1700, 120);
  });
  const nFlash = fp.length / 4;
  const flashes = sprites(nFlash, { aP: new Float32Array(fp), aK: new Float32Array(fk) }, flashMaterial(), 47);
  group.add(flashes);

  /* ── the dust: three families, sorted back to front (the camera is on the +z side) ── */
  const puffs = [];
  MINED.forEach((k, r) => {
    const y = levelY(k) + 150;
    for (let i = 0; i < 9; i++) puffs.push([-1350 + 337 * i + (R() - 0.5) * 120, y, HD, 0, (R() - 0.5) * 0.5, 1, r, 0.8 + 0.5 * R()]);
    for (const sx of [-1, 1]) for (let i = 0; i < 3; i++) puffs.push([sx * HW, y, -500 + 500 * i + (R() - 0.5) * 120, 0, sx, (R() - 0.5) * 0.4, r, 0.8 + 0.5 * R()]);
  });
  for (let i = 0; i < 44; i++) {
    // round the footprint: along its border, pushed out (the corners diagonally)
    const t = i / 44 + R() * 0.015;
    const per = 2 * (TOWER.w + TOWER.d);
    let s = t * per, x, z, dx, dz;
    if (s < TOWER.w) [x, z, dx, dz] = [-HW + s, HD, 0, 1];
    else if ((s -= TOWER.w) < TOWER.d) [x, z, dx, dz] = [HW, HD - s, 1, 0];
    else if ((s -= TOWER.d) < TOWER.w) [x, z, dx, dz] = [HW - s, -HD, 0, -1];
    else [x, z, dx, dz] = [-HW, -HD + (s - TOWER.w), -1, 0];
    const cx = Math.abs(x) > HW - 300 ? Math.sign(x) * 0.7 : 0;
    const cz = Math.abs(z) > HD - 300 ? Math.sign(z) * 0.7 : 0;
    const l = Math.hypot(dx + cx, dz + cz);
    puffs.push([x, 0, z, 1, (dx + cx) / l, (dz + cz) / l, 0, 0.75 + 0.6 * R()]);
  }
  for (let i = 0; i < 64; i++) {
    // by the gables and behind: from the front, the storeys piling up stay in sight
    const side = i % 3;
    const sx = i % 2 ? 1 : -1;
    const [x, z, dx, dz] = side < 2 ? [sx * HW, -HD + R() * TOWER.d * 0.9, sx, (R() - 0.6) * 0.5] : [(R() - 0.5) * TOWER.w, -HD, (R() - 0.5) * 0.4, -1];
    const l = Math.hypot(dx, dz);
    puffs.push([x, 300 + R() * 6200, z, 2, dx / l, dz / l, 0, 0.7 + 0.6 * R()]);
  }
  puffs.sort((a, b) => a[2] + a[5] * 800 - (b[2] + b[5] * 800));
  const nPuff = puffs.length;
  const dP = new Float32Array(nPuff * 4), dD = new Float32Array(nPuff * 4), dR = new Float32Array(nPuff * 4);
  puffs.forEach((q, i) => {
    dP.set([q[0], q[1], q[2], q[3]], i * 4);
    dD.set([q[4], q[5], q[6], q[7]], i * 4);
    dR.set([R(), R(), 0, 0], i * 4);
  });
  const dustMat = dustMaterial();
  const dust = sprites(nPuff, { aP: dP, aD: dD, aR: dR }, dustMat, 46);
  group.add(dust);

  /* ── the pile: the slabs stacked (one per floor, solid), the rubble skirt round them, chunks on it ── */
  const plateMat = solid(0xa39e93, { rough: 0.85, metal: 0.04 });
  const plates = new THREE.InstancedMesh(box(TOWER.w, TOWER.slab, TOWER.d, 5), plateMat, NL);
  plates.frustumCulled = false;
  const jit = Array.from({ length: NL }, () => [(R() - 0.5) * 280, (R() - 0.5) * 180, (R() - 0.5) * 0.05, (R() - 0.5) * 0.06]);
  group.add(plates);
  const MW = TOWER.w + 2 * PILE.spill + 700, MD = TOWER.d + 2 * PILE.spill + 700;
  const skirtH = (x, z) => {
    const dx = Math.max(Math.abs(x) - HW, 0), dz = Math.max(Math.abs(z) - HD, 0);
    const e = Math.hypot(dx, dz) / (PILE.spill + 300);
    const core = Math.pow(1 - smooth(0, 1, e), 1.3);
    const lump = 0.1 * (Math.sin(x * 0.0041 + 1.3) * Math.sin(z * 0.0063 - 0.7) + 0.6 * Math.sin(x * 0.011 + z * 0.0087 + 2.1));
    return Math.max(0, PILE.h * (0.55 + lump) * core);
  };
  const skirtGeo = new THREE.PlaneGeometry(MW, MD, 64, 40).rotateX(-Math.PI / 2);
  const sp = skirtGeo.attributes.position;
  for (let i = 0; i < sp.count; i++) sp.setY(i, skirtH(sp.getX(i), sp.getZ(i)));
  skirtGeo.computeVertexNormals();
  const skirt = new THREE.Mesh(skirtGeo, solid(0x7f7a71, { rough: 0.95, metal: 0.02 }));
  group.add(skirt);
  const chunkMat = solid(0x6f6b64, { rough: 0.9, metal: 0.03 });
  const NC = 46;
  const chunks = new THREE.InstancedMesh(box(1, 1, 1, 0.06), chunkMat, NC);
  chunks.frustumCulled = false;
  const chunk = Array.from({ length: NC }, () => {
    const x = (R() - 0.5) * (TOWER.w + PILE.spill * 1.6), z = (R() - 0.5) * (TOWER.d + PILE.spill * 1.6);
    return { x, z, y: skirtH(x, z), s: [120 + R() * 280, 25 + R() * 35, 90 + R() * 220], q: new THREE.Quaternion().setFromEuler(new THREE.Euler((R() - 0.5) * 0.7, R() * TAU, (R() - 0.5) * 0.7)) };
  });
  group.add(chunks);

  /* ── the ghost of the wrong fall: the tower in signal lines, tipping about its right foot toward the neighbour ── */
  const ghost = new THREE.Group();
  ghost.position.set(...GHOST.pivot);
  const gBox = new THREE.BoxGeometry(TOWER.w, TOWER.top, TOWER.d).translate(-HW, TOWER.top / 2, 0);
  const ghostEdges = edgesOf(gBox, { color: BRAND.signal, width: 3, opacity: 0 });
  const gl = [];
  for (let k = 2; k < NL; k += 2) {
    const y = k * S;
    gl.push(-TOWER.w, y, HD, 0, y, HD, 0, y, HD, 0, y, -HD);
  }
  const gLinesGeo = new LineSegmentsGeometry();
  gLinesGeo.setPositions(gl);
  const ghostLines = new LineSegments2(gLinesGeo, lineMat(BRAND.signal, 1.8, { opacity: 0 }));
  ghostLines.renderOrder = 2;
  const ghostFillMat = glass(BRAND.signal, { base: 0.012, rim: 0.3, power: 2, edge: 0.3 });
  const ghostFill = new THREE.Mesh(gBox, ghostFillMat);
  ghostFill.renderOrder = 44;
  ghost.add(ghostFill, ghostEdges, ghostLines);
  group.add(ghost);
  const arcPts = [];
  const NA = 32;
  for (let i = 0; i <= NA; i++) {
    const a = (GHOST.deg * DEG * i) / NA;
    arcPts.push([GHOST.pivot[0] + TOWER.top * Math.sin(a), TOWER.top * Math.cos(a), HD]);
  }
  const ghostPath = fatLine(arcPts, { color: BRAND.signal, width: 2.2, opacity: 0, dashed: true, dashSize: 200, gapSize: 150 });
  group.add(ghostPath);

  /* ── the « 95 m » line: a trait with its two heels, drawn upward; an extension from the lift room's top ── */
  const coteLine = fatLine([[0, 0, 0], [0, 1, 0]], { color: BRAND.ink, width: 2.4, opacity: 0 });
  coteLine.position.set(COTE.x, COTE.y0, COTE.z);
  const heel0 = fatLine([[COTE.x - 140, COTE.y0 + 2, COTE.z], [COTE.x + 140, COTE.y0 + 2, COTE.z]], { color: BRAND.ink, width: 2.4, opacity: 0 });
  const heel1 = fatLine([[COTE.x - 140, COTE.y1, COTE.z], [COTE.x + 140, COTE.y1, COTE.z]], { color: BRAND.ink, width: 2.4, opacity: 0 });
  const coteExt = fatLine([[LIFT.w / 2 + 40, COTE.y1, LIFT.z + LIFT.d / 2], [COTE.x - 160, COTE.y1, COTE.z]], { color: BRAND.ink, width: 1.8, opacity: 0, dashed: true, dashSize: 90, gapSize: 70 });
  group.add(coteLine, heel0, heel1, coteExt);

  /* ── the crate « 800 kilos »: solid, small, a signal band — its smallness is the picture ── */
  const crate = new THREE.Group();
  const [cw, chh, cd] = CRATE.size;
  const crateGeo = box(cw, chh, cd, 2.5).translate(0, chh / 2, 0);
  crate.add(new THREE.Mesh(crateGeo, solid(0x9a958a, { rough: 0.75, metal: 0.05 })));
  crate.add(edgesOf(crateGeo, { color: BRAND.ink, width: 1.8, opacity: 0.85 }));
  const band = new THREE.Mesh(new THREE.BoxGeometry(cw + 1.5, 12, cd + 1.5).translate(0, chh * 0.62, 0), glow(BRAND.signal, 1.3));
  crate.add(band);
  const contact = makeContact({ amount: 0.6 });
  contact.scale.set(cw * 2.2, cd * 2.4, 1);
  crate.add(contact);
  crate.position.set(...CRATE.at);
  group.add(crate);

  /* ── weaken: wall panels of the four lowest mined levels, cut (signal outline) and lifted out through the front ── */
  const panelGeo = box(20, 250, 600, 2);
  const panels = [];
  MINED.slice(0, 4).forEach((k, li) => {
    [COLUMNS.xs[1], COLUMNS.xs[3], COLUMNS.xs[5]].forEach((x, j) => {
      const mat = solid(0x96928a, { rough: 0.8, metal: 0.04 });
      mat.transparent = true;
      const g = new THREE.Group();
      const mesh = new THREE.Mesh(panelGeo, mat);
      const edge = edgesOf(panelGeo, { color: BRAND.signal, width: 2.4, opacity: 0 });
      g.add(mesh, edge);
      g.visible = false;
      group.add(g);
      panels.push({ g, mat, edge, x: x + 45, y: levelY(k) + 30 + 125, z: 400, i: li * 3 + j });
    });
  });

  /* ── anchors ── */
  const A = {
    base: anchor(group, 0, 0, HD),
    hero: anchor(group, HERO.at[0], 150, HERO.at[2] + COLUMNS.size / 2),
    top: anchor(group, 0, TOWER.roof, HD),
    crate: anchor(group, CRATE.at[0], CRATE.size[1], CRATE.at[2]),
    cote: anchor(group, COTE.x, (COTE.y0 + COTE.y1) / 2, COTE.z),
    ghost: anchor(ghost, -HW, TOWER.top, 0),
    levels: MINED.map((k) => anchor(group, HW, levelY(k) + 160, HD)),
    rings: rings.map((q) => anchor(group, q.g.position.x, q.g.position.y, q.g.position.z)),
    pile: anchor(group, 0, PILE.h, HD),
  };
  A.early = A.rings[NR - 1];

  const m4 = new THREE.Matrix4();
  const v3 = new THREE.Vector3();
  const s3 = new THREE.Vector3();
  const q4 = new THREE.Quaternion();
  const e3 = new THREE.Euler();
  const ZERO = new THREE.Matrix4().makeScale(0, 0, 0);

  function update(p, time = 0, px = 1000) {
    const shellA = clamp01(p.shell ?? 1);
    const fall = clamp01(p.fall ?? 0);
    const fire = clamp01(p.fire ?? 0);
    const mined = clamp01(p.mined ?? 0);
    const early = clamp01(p.early ?? 0);
    const mood = clamp01(p.mood ?? 1);
    const gut = clamp01(p.gut ?? 0);
    const heroIn = (p.hero ?? 0) > 0.5;
    const pulse = 0.55 + 0.45 * (0.5 + 0.5 * Math.sin(time * TAU * 0.55));
    crush(fall);
    U.uFire.value = fire;
    U.uDust.value = clamp01(p.dust ?? 0);
    U.uTime.value = time;
    U.uFall.value = fall;
    U.uTop.value = Y[NS];
    U.uPx.value = px || 1000;

    /* the storeys' colours: the ten mined veille, the top one signal when it would go early */
    LV.fill(0);
    LS.fill(0);
    for (let r = 0; r < NR; r++) LV[MINED[r]] = clamp01(mined * 1.9 - r * 0.1) * (r === NR - 1 ? 1 - early : 1);
    LS[MINED[NR - 1]] = early * pulse;

    /* the shell */
    const su = shellMat.uniforms;
    su.uAmount.value = shellA;
    su.uGut.value = gut;
    su.uDim.value = 1 - 0.3 * mined;
    gridMat.uniforms.uAmount.value = 0.5 * shellA;
    footprint.material.opacity = (0.12 + 0.55 * smooth(0.82, 1, fall)) * shellA;

    /* the columns: stubs that follow the map, cut when their level fires, gone once crushed */
    for (let li = 0; li < NR; li++) {
      const L = levels[li];
      const u = fire * 10 - L.r;
      const cut = smooth(0.1, 0.45, u);
      const crushed = C[L.k] > 0.85;
      const yb = levelY(L.k), yt = yb + COLH;
      const hs = COLH * (0.5 - 0.27 * cut);
      const y0a = mapY(yb), y1a = mapY(yb + hs), y0b = mapY(yt - hs), y1b = mapY(yt);
      const sx = mapS(yb + COLH / 2);
      for (let i = 0; i < grid21.length; i++) {
        const x = grid21[i][0], z = grid21[i][1];
        if (crushed || (i === L.hero && heroIn)) {
          L.mesh.setMatrixAt(2 * i, ZERO);
          L.mesh.setMatrixAt(2 * i + 1, ZERO);
          continue;
        }
        m4.makeScale(1, Math.max(1e-3, (y1a - y0a) / COLH), 1).setPosition(x * sx, y0a, z * sx);
        L.mesh.setMatrixAt(2 * i, m4);
        m4.makeScale(1, Math.max(1e-3, (y1b - y0b) / COLH), 1).setPosition(x * sx, y0b, z * sx);
        L.mesh.setMatrixAt(2 * i + 1, m4);
      }
      L.mesh.instanceMatrix.needsUpdate = true;
      const isEarly = L.r === NR - 1 && early > 0.01;
      L.mat.emissive.copy(isEarly ? SIGNAL : VEILLE);
      L.mat.emissiveIntensity = isEarly ? 0.55 * early * pulse : 0.32 * clamp01(mined * 1.9 - L.r * 0.1);
    }

    /* the charges */
    const cu = chargeMat.uniforms;
    cu.uCharges.value = clamp01(p.charges ?? 0);
    cu.uHero.value = heroIn ? 1 : 0;
    cu.uMood.value = mood;
    charges.visible = cu.uCharges.value > 0.003;

    /* the risers and the head that climbs them */
    const climb = clamp01(p.climb ?? 0);
    const keepR = (1 - smooth(0.08, 0.2, fall)) * shellA;
    const head = climb * RISER.top;
    const rsx = mapS(head);
    riserTrack.scale.y = mapY(RISER.top);
    riserTrack.position.x = RISER.x * mapS(RISER.top * 0.5);
    riserTrack.material.opacity = 0.3 * keepR;
    riserLit.scale.y = Math.max(1, mapY(head));
    riserLit.position.x = riserTrack.position.x;
    riserLit.material.opacity = (climb > 0.001 ? 0.95 : 0) * keepR;
    const moving = climb > 0.001 && climb < 0.999 ? keepR : 0;
    headCore.position.set(RISER.x * rsx, mapY(head), RISER.z * rsx);
    headHalo.position.copy(headCore.position);
    headCore.material.uniforms.uAmount.value = moving;
    headHalo.material.uniforms.uAmount.value = moving * 0.8;
    headCore.visible = headHalo.visible = moving > 0.003;
    for (let r = 0; r < NR; r++) {
      const k = MINED[r], y = levelY(k) + 30;
      const b = branches[r];
      const lit = smooth(y - 60, y + 120, head) * (1 - smooth(0.4, 0.75, C[k])) * shellA;
      b.material.opacity = 0.9 * lit * (1 - 0.6 * smooth(0.2, 0.8, fire * 10 - r));
      b.visible = b.material.opacity > 0.003;
      const sx = mapS(y);
      b.position.set(0, mapY(y), RISER.z * sx);
      b.scale.x = sx;
    }

    /* the delay rings */
    const delays = clamp01(p.delays ?? 0);
    for (let r = 0; r < NR; r++) {
      const q = rings[r];
      const k = MINED[r];
      const t0 = r * 0.06;
      const shown = smooth(t0, t0 + 0.3, delays) * (fire * 10 > r + 1 ? 0.25 : 1) * (1 - smooth(0.3, 0.7, C[k]));
      const isEarly = r === NR - 1 && early > 0.01;
      q.arcMat.uniforms.uLen.value = q.frac * smooth(t0 + 0.08, t0 + 0.45, delays);
      q.arcMat.uniforms.uAlpha.value = shown * (isEarly ? 0.5 + 0.5 * pulse : 1);
      q.arcMat.uniforms.uColor.value.copy(isEarly ? SIGNAL : VEILLE).multiplyScalar(isEarly ? 1.9 : 1.6);
      q.trackMat.opacity = 0.2 * shown;
      q.leader.material.opacity = 0.45 * shown;
      q.g.visible = shown > 0.003;
      const y = mapY(levelY(k) + 160);
      q.g.position.y = y;
      A.rings[r].position.y = y;
    }

    /* the pile: the slabs that have landed, the skirt, the chunks */
    let stack = 0;
    for (let k = 0; k < NS; k++) if (C[k] > 0.98) stack += H[k];
    const prog = clamp01(stack / PILE.h);
    for (let k = 1; k <= NL; k++) {
      const t = smooth(0.85, 1, C[k - 1]);
      if (t <= 0) {
        plates.setMatrixAt(k - 1, ZERO);
        continue;
      }
      const J = jit[k - 1];
      const jx = J[0], jz = J[1], rx = J[2], rz = J[3];
      const w = 1 + 0.16 * (1 - k / NL);
      e3.set(rx * t, 0, rz * t);
      q4.setFromEuler(e3);
      s3.set(0.97 + (w - 0.97) * t, 1, 0.97 + (w - 0.97) * t);
      v3.set(jx * t, Y[k] - TOWER.slab / 2, jz * t);
      m4.compose(v3, q4, s3);
      plates.setMatrixAt(k - 1, m4);
    }
    plates.instanceMatrix.needsUpdate = true;
    plates.visible = fall > 0.02;
    skirt.visible = prog > 0.005;
    skirt.scale.set(0.8 + 0.2 * prog, Math.max(1e-3, prog), 0.8 + 0.2 * prog);
    const cs = smooth(0.25, 0.85, prog);
    for (let i = 0; i < NC; i++) {
      const c = chunk[i];
      if (cs <= 0) {
        chunks.setMatrixAt(i, ZERO);
        continue;
      }
      v3.set(c.x * (0.8 + 0.2 * prog), c.y * prog + 10, c.z * (0.8 + 0.2 * prog));
      s3.set(c.s[0] * cs, c.s[1] * cs, c.s[2] * cs);
      m4.compose(v3, c.q, s3);
      chunks.setMatrixAt(i, m4);
    }
    chunks.instanceMatrix.needsUpdate = true;
    chunks.visible = cs > 0;

    /* the dust and the flashes read U */
    dust.visible = U.uDust.value > 0.002 || fire > 0.001;
    flashes.visible = fire > 0.001;

    /* the ghost */
    const gh = clamp01(p.ghost ?? 0);
    ghost.visible = gh > 0.003;
    ghost.rotation.z = -GHOST.deg * DEG * gh;
    const ga = smooth(0, 0.12, gh);
    ghostEdges.material.opacity = 0.95 * ga;
    ghostLines.material.opacity = 0.4 * ga;
    ghostFillMat.uniforms.uAmount.value = ga;
    ghostPath.visible = gh > 0.02;
    ghostPath.material.opacity = 0.8 * ga;
    ghostPath.geometry.instanceCount = Math.max(1, Math.round(gh * NA));

    /* the « 95 m » */
    const cote = clamp01(p.cote ?? 0);
    coteLine.visible = heel0.visible = cote > 0.001;
    coteLine.scale.y = Math.max(1, (COTE.y1 - COTE.y0) * cote);
    coteLine.material.opacity = 0.95 * smooth(0, 0.05, cote);
    heel0.material.opacity = 0.95 * smooth(0, 0.05, cote);
    heel1.material.opacity = 0.95 * smooth(0.94, 1, cote);
    coteExt.material.opacity = 0.55 * smooth(0.94, 1, cote);
    heel1.visible = coteExt.visible = cote > 0.94;

    /* the crate */
    const cr = clamp01(p.crate ?? 0);
    crate.visible = cr > 0.005;
    crate.scale.setScalar(Math.max(1e-3, smooth(0, 1, cr)));

    /* weaken */
    const wk = clamp01(p.weaken ?? 0);
    for (let pi = 0; pi < panels.length; pi++) {
      const P = panels[pi];
      const w = clamp01((wk - P.i * 0.022) / 0.72);
      const there = smooth(0, 0.12, w) * (1 - smooth(0.8, 1, w)) * (1 - smooth(0.2, 0.5, C[MINED[0]]));
      P.g.visible = there > 0.003;
      if (!P.g.visible) continue;
      P.mat.opacity = there;
      P.mat.depthWrite = there > 0.98;
      P.edge.material.opacity = 0.95 * there;
      const out = smooth(0.3, 0.78, w);
      const sx = mapS(P.y);
      P.g.position.set(P.x * sx, mapY(P.y) + 40 * out, P.z + 1100 * out);
    }

    /* the anchors that move with the fall */
    const st = mapS(TOWER.roof);
    A.top.position.set(0, mapY(TOWER.roof), HD * st);
    for (let r = 0; r < NR; r++) {
      const y = levelY(MINED[r]) + 160;
      const sx = mapS(y);
      A.levels[r].position.set(HW * sx, mapY(y), HD * sx);
    }
  }

  return { group, A, update };
}
