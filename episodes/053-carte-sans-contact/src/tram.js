// DOSSIER 053 — Carte sans contact : THE TRAM, seen like an X-ray — one module of a low-floor city tram (12 m): its
// glass walls and windows drawn by fine tubes of light, its poles and overhead rails of glass, its two double doors,
// the line map over the first door, a grid for a floor; outside, the street streaming past (`run`), then the quay;
// the people of glass — you, the stranger and his bag, eighteen passengers, the passer-by — and, solid in all that
// glass, only what the world hangs on the anchors (your card, the terminal in the bag, the passer-by's reader) and
// the other passengers' cards, small and dark (`cards`). Tram frame: plan.js (origin on the floor at the module's
// middle, +x the way it goes, +z the doors' side, y up). Centimetres.
//
//   buildTram() → { group, A, update(p, time, px) }
//   p = { shell, crowd, you, pocket, stranger, bag, cards, run, brake, gap, press, typing, leave, doors, quay, passant, nextStop, arrive }
//   A (Object3D, tram frame; world.js parents the card on A.card, the terminal on A.term, the reader on A.reader):
//     card    the card's centre in your right pocket — its local +z (the card's FRONT) looks to world −z (your thigh)
//     term    the terminal's coil centre in the bag, at POCKET + n·gap + rise — its local +z (the face) looks to world −z;
//             it moves with gap, press, leave (it is in the bag, which turns with the stranger when he gets off)
//     reader  the passer-by's reader, in his hand on the quay — its face looks to world −z (the window, the tram)
//     hip (your right hip) · head (yours) · stranger (his head) · hand (his gloved fingertip) · bag (the bag's centre)
//     lineMap (the line map's centre) · nextStop (the next stop's dot on it) · door (the first door's centre) · window
//
// How it reads. Everything of the tram is ink and dim: the walls are planes of glass that only catch a grazing light,
// the frames are tubes of light never thinner than 1.9 px; every glass and light of this file melts into the dark
// before it reaches the header (a fade on the screen's height, `uTop`) and before it grazes the lens. The people are
// ONE shell each (asShell): the crowd is a single baked mesh, two poses per body (upright, leaned) mixed by `brake`
// in its vertex shader; you are drawn last, so the stranger, the bag and the tram show through your body.
// The street is periodic (72 m, the vertex shader wraps it with `run`); the stage's sixteen sub-frames blur it.
// Nothing here is allocated per frame: update() only writes uniforms and transforms.
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { BRAND } from "@kit/brand.js";
import { glass, asShell, anchor } from "@kit/build3d.js";
import { makeFigure } from "@kit/figure.js";
import { rng } from "@kit/rng.js";
import { TRAM, YOU, POCKET, STRANGER, BAG, CROWD, QUAY, PASSANT, PAIR, TERMINAL } from "./plan.js";
import { dressTram } from "./habillage.js";

const DEG = Math.PI / 180;
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const clamp01 = (x) => Math.min(1, Math.max(0, x));
const smooth = (a, b, x) => {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const mix = (a, b, t) => a + (b - a) * t;
const [PX, PY, PZ] = POCKET.at;
const HX = TRAM.len / 2;
const HZ = TRAM.w / 2;
const SKIRT = -28; // the body goes a little below the low floor
const STREET = -35; // the road
const WRAP = 7200; // the street repeats every 72 m
// The pole by the first door that you hold with both hands (plan.js has none within reach of YOU): see the journal.
const YOUR_POLE = [-200, 2];
const POLES = TRAM.poles.some(([x, z]) => x === YOUR_POLE[0] && z === YOUR_POLE[1]) ? TRAM.poles : [...TRAM.poles, YOUR_POLE];
// Shell order: what is drawn first is seen through what is drawn after (kit asShell). You last: everything shows through you.
const ORDER = { crowd: 13, passant: 14, stranger: 15, bag: 16, you: 18 };
// The four keys the gloved finger taps, [row, col] of TERMINAL.keypad; tap i peaks at typing = (i + 0.35) / 4.
const TAPS = [[2, 0], [3, 1], [2, 2], [3, 1]]; // the lower rows: below the card's edge, the finger stays in sight

/* ─────────────────────────────────────────────────────────── glass that melts at the top and near the lens */
const FADE = /* glsl */ `
  uniform vec3 uTop; uniform vec2 uNear; uniform vec3 uFar;
  varying vec2 vClip; varying float vEye;
  float sdFade() {
    float sy = vClip.x / max(vClip.y, 1e-4);
    float top = 1.0 - (1.0 - uTop.z) * smoothstep(uTop.x, uTop.y, sy);
    float nr = smoothstep(uNear.x, uNear.y, vEye);
    float fr = 1.0 - (1.0 - uFar.z) * smoothstep(uFar.x, uFar.y, vEye);
    return top * nr * fr;
  }`;
/** The kit's glass (rim, lip, softbox), plus: the fade at the top of the screen, near the lens and far away; `decl` /
 *  `body` GLSL that moves the vertex (`pos`, `nrm`). It keeps the uniforms asShell needs (its clones share them). */
function xray(U, o = {}) {
  const mat = glass(BRAND.ink, o);
  Object.assign(mat.uniforms, {
    uTop: U.uTop, uTime: U.uTime, uLean: U.uLean,
    uNear: { value: new THREE.Vector2(...(o.near ?? [5, 24])) },
    uFar: { value: new THREE.Vector3(...(o.far ?? [1800, 5200, 0.3])) },
    ...(o.uniforms ?? {}),
  });
  const vs = mat.vertexShader
    .replace("varying vec3 vN; varying vec3 vV;", `varying vec3 vN; varying vec3 vV; varying vec2 vClip; varying float vEye;\n uniform float uTime; uniform float uLean;\n ${o.decl ?? ""}`)
    .replace("vec4 mv = modelViewMatrix * vec4(position, 1.0);", `vec3 pos = position; vec3 nrm = normal;\n ${o.body ?? ""}\n vec4 mv = modelViewMatrix * vec4(pos, 1.0);`)
    .replace("normalMatrix * normal", "normalMatrix * nrm")
    .replace("gl_Position = projectionMatrix * mv;", "gl_Position = projectionMatrix * mv; vClip = gl_Position.yw; vEye = length(mv.xyz);");
  const fs = mat.fragmentShader
    .replace("void main() {", `${FADE}\n void main() {\n float sdF = sdFade(); if (sdF < 0.04) discard;`)
    .replace("gl_FragColor = vec4(uColor * light * uAmount * uGain, 1.0);", "gl_FragColor = vec4(uColor * light * uAmount * uGain * sdF, 1.0);");
  if (!vs.includes("vClip = gl_Position.yw") || !fs.includes("sdF, 1.0")) throw new Error("tram.js: the kit's glass shader changed, xray() no longer patches it");
  mat.vertexShader = vs;
  mat.fragmentShader = fs;
  return mat;
}

const TOP_GLSL = /* glsl */ `
  float topFade(vec2 clip, vec3 t) { float sy = clip.x / max(clip.y, 1e-4); return 1.0 - (1.0 - t.z) * smoothstep(t.x, t.y, sy); }`;

/* ─────────────────────────────────────────────────────────── tubes of light (the frames, the street) */
/** Segments [{ a, b, r, k, x0 }] as thin open tubes in one geometry; `x0`: where the piece is, for the street's wrap. */
function rodGeometry(segs, radial = 6) {
  const pos = [];
  const nrm = [];
  const aR = [];
  const aK = [];
  const aX0 = [];
  const idx = [];
  const A0 = V(0, 0, 0);
  const B0 = V(0, 0, 0);
  const D = V(0, 0, 0);
  const U1 = V(0, 0, 0);
  const U2 = V(0, 0, 0);
  for (const s of segs) {
    A0.set(...s.a);
    B0.set(...s.b);
    D.subVectors(B0, A0);
    const L = D.length();
    if (L < 1e-3) continue;
    D.divideScalar(L);
    const r = s.r ?? 0.6;
    A0.addScaledVector(D, -r); // overlap at the joints: no gap where a polyline turns
    B0.addScaledVector(D, r);
    U1.set(0, 1, 0);
    if (Math.abs(D.y) > 0.9) U1.set(1, 0, 0);
    U1.cross(D).normalize();
    U2.crossVectors(D, U1);
    const base = pos.length / 3;
    for (let e = 0; e < 2; e++) {
      const P = e ? B0 : A0;
      for (let i = 0; i < radial; i++) {
        const th = (i / radial) * Math.PI * 2;
        const nx = U1.x * Math.cos(th) + U2.x * Math.sin(th);
        const ny = U1.y * Math.cos(th) + U2.y * Math.sin(th);
        const nz = U1.z * Math.cos(th) + U2.z * Math.sin(th);
        pos.push(P.x + nx * r, P.y + ny * r, P.z + nz * r);
        nrm.push(nx, ny, nz);
        aR.push(r);
        aK.push(s.k ?? 1);
        aX0.push(s.x0 ?? 0);
      }
    }
    for (let i = 0; i < radial; i++) {
      const j = (i + 1) % radial;
      idx.push(base + i, base + j, base + radial + i, base + j, base + radial + j, base + radial + i);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("normal", new THREE.Float32BufferAttribute(nrm, 3));
  g.setAttribute("aR", new THREE.Float32BufferAttribute(aR, 1));
  g.setAttribute("aK", new THREE.Float32BufferAttribute(aK, 1));
  g.setAttribute("aX0", new THREE.Float32BufferAttribute(aX0, 1));
  g.setIndex(idx);
  return g;
}

const WRAP_GLSL = /* glsl */ `
  uniform float uRun; uniform float uWrap;
  // a piece of the street, wrapped as a whole around the tram (its anchor x0), and faded before it jumps
  float wrapX(inout vec3 p, float x0) {
    if (uWrap <= 0.0) return 1.0;
    float x = mod(x0 - uRun + uWrap * 0.5, uWrap) - uWrap * 0.5;
    p.x += x - x0;
    return 1.0 - smoothstep(0.34, 0.48, abs(x) / uWrap);
  }`;

function rods(U, segs, { gain = 1, minPx = 1.9, wrap = 0, near = [14, 60], far = [2200, 7000, 0.3] } = {}) {
  const mat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uColor: { value: new THREE.Color(BRAND.ink).multiplyScalar(gain) }, uAmount: { value: 1 }, uMinPx: { value: minPx },
      uNear: { value: new THREE.Vector2(...near) }, uFar: { value: new THREE.Vector3(...far) }, uWrap: { value: wrap },
      uTop: U.uTop, uPx: U.uPx, uRun: U.uRun,
    },
    vertexShader: /* glsl */ `
      attribute float aR; attribute float aK; attribute float aX0;
      uniform float uPx; uniform float uMinPx; uniform vec2 uNear; uniform vec3 uFar;
      ${WRAP_GLSL}
      varying float vK; varying vec3 vN; varying vec3 vV; varying vec2 vClip;
      void main() {
        vec3 p = position;
        float k = aK * wrapX(p, aX0);
        vec4 w0 = modelMatrix * vec4(p, 1.0);
        float depth = max(1.0, -(viewMatrix * w0).z);
        float rr = max(aR, 0.5 * uMinPx * depth / max(uPx, 1.0)); // never thinner than uMinPx pixels…
        vec4 mv = viewMatrix * modelMatrix * vec4(p + normal * (rr - aR), 1.0);
        k *= sqrt(aR / rr); // …and dimmer as it would be thinner
        float dEye = length(mv.xyz);
        k *= 1.0 - (1.0 - uFar.z) * smoothstep(uFar.x, uFar.y, dEye);
        k *= smoothstep(uNear.x, uNear.y, dEye); // a tube grazing the lens is a white bar
        vK = k;
        vN = normalMatrix * normal;
        vV = -mv.xyz;
        gl_Position = projectionMatrix * mv;
        vClip = gl_Position.yw;
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor; uniform float uAmount; uniform vec3 uTop;
      varying float vK; varying vec3 vN; varying vec3 vV; varying vec2 vClip;
      ${TOP_GLSL}
      void main() {
        float k = vK * uAmount * topFade(vClip, uTop);
        if (k < 0.002) discard;
        float f = clamp(abs(dot(vN / max(length(vN), 1e-5), vV / max(length(vV), 1e-5))), 0.0, 1.0);
        gl_FragColor = vec4(uColor * k * (0.45 + 0.55 * f), 1.0);
      }`,
  });
  const mesh = new THREE.Mesh(rodGeometry(segs), mat);
  mesh.frustumCulled = false;
  mesh.renderOrder = 3;
  return mesh;
}

/* ─────────────────────────────────────────────────────────── flat things of light (lamps, lit windows, ceiling strips) */
/** Quads [{ c, u, v, k, kind, size, sharp }]: kind 0 a soft rectangle (u, v its half axes), 1 a round glow facing the eye (`size`). */
function quads(U, items, { wrap = 0 } = {}) {
  const pos = [];
  const uv = [];
  const aK = [];
  const aKind = [];
  const aSize = [];
  const aX0 = [];
  const aSharp = [];
  const idx = [];
  for (const q of items) {
    const base = pos.length / 3;
    for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
      if (q.kind === 1) pos.push(...q.c);
      else pos.push(q.c[0] + a * q.u[0] + b * q.v[0], q.c[1] + a * q.u[1] + b * q.v[1], q.c[2] + a * q.u[2] + b * q.v[2]);
      uv.push(a, b);
      aK.push(q.k);
      aKind.push(q.kind ?? 0);
      aSize.push(q.size ?? 0);
      aX0.push(q.c[0]);
      aSharp.push(q.sharp ?? 0);
    }
    idx.push(base, base + 1, base + 2, base, base + 2, base + 3);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("aUv", new THREE.Float32BufferAttribute(uv, 2));
  g.setAttribute("aK", new THREE.Float32BufferAttribute(aK, 1));
  g.setAttribute("aKind", new THREE.Float32BufferAttribute(aKind, 1));
  g.setAttribute("aSize", new THREE.Float32BufferAttribute(aSize, 1));
  g.setAttribute("aX0", new THREE.Float32BufferAttribute(aX0, 1));
  g.setAttribute("aSharp", new THREE.Float32BufferAttribute(aSharp, 1));
  g.setIndex(idx);
  const mat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    uniforms: { uColor: { value: new THREE.Color(BRAND.ink) }, uAmount: { value: 1 }, uWrap: { value: wrap }, uTop: U.uTop, uRun: U.uRun },
    vertexShader: /* glsl */ `
      attribute vec2 aUv; attribute float aK; attribute float aKind; attribute float aSize; attribute float aX0; attribute float aSharp;
      ${WRAP_GLSL}
      varying vec2 vUv; varying float vK; varying float vKind; varying float vSharp; varying vec2 vClip;
      void main() {
        vec3 p = position;
        vK = aK * wrapX(p, aX0);
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        if (aKind > 0.5) mv.xy += aUv * aSize;
        vUv = aUv; vKind = aKind; vSharp = aSharp;
        gl_Position = projectionMatrix * mv;
        vClip = gl_Position.yw;
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor; uniform float uAmount; uniform vec3 uTop;
      varying vec2 vUv; varying float vK; varying float vKind; varying float vSharp; varying vec2 vClip;
      ${TOP_GLSL}
      void main() {
        float a;
        if (vKind > 0.5) {
          float r2 = dot(vUv, vUv);
          a = (exp(-r2 * 16.0) + 0.2 * exp(-r2 * 3.5)) * (1.0 - smoothstep(0.7, 1.0, sqrt(r2))); // a heart and a short tail
        } else {
          vec2 q = abs(vUv);
          a = (1.0 - smoothstep(mix(0.5, 0.94, vSharp), 1.0, q.x)) * (1.0 - smoothstep(mix(0.4, 0.8, vSharp), 1.0, q.y));
        }
        float o = a * vK * uAmount * topFade(vClip, uTop);
        if (o < 0.002) discard;
        gl_FragColor = vec4(uColor * o, 1.0);
      }`,
  });
  const mesh = new THREE.Mesh(g, mat);
  mesh.frustumCulled = false;
  mesh.renderOrder = 4;
  return mesh;
}

/* ─────────────────────────────────────────────────────────── a floor that is only a grid */
function gridFloor(U, w, d, { cell = 25, k = 0.15, border = 0.35 } = {}) {
  const mat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    uniforms: { uColor: { value: new THREE.Color(BRAND.ink) }, uAmount: { value: 1 }, uCell: { value: cell }, uK: { value: k }, uBorder: { value: border }, uHalf: { value: new THREE.Vector2(w / 2, d / 2) }, uTop: U.uTop },
    vertexShader: /* glsl */ `
      varying vec2 vP; varying vec2 vClip; varying float vEye;
      void main() {
        vP = position.xy;
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vEye = length(mv.xyz);
        gl_Position = projectionMatrix * mv;
        vClip = gl_Position.yw;
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor; uniform float uAmount, uCell, uK, uBorder; uniform vec2 uHalf; uniform vec3 uTop;
      varying vec2 vP; varying vec2 vClip; varying float vEye;
      ${TOP_GLSL}
      void main() {
        vec2 c = vP / uCell;
        vec2 fw = max(fwidth(c), vec2(1e-4));
        vec2 g = abs(fract(c + 0.5) - 0.5) / fw;
        float line = (1.0 - smoothstep(0.5, 1.5, min(g.x, g.y))) * (1.0 - smoothstep(0.1, 0.28, max(fw.x, fw.y))); // melts before its cells get too small
        vec2 e = (uHalf - abs(vP)) / max(fwidth(vP), vec2(1e-4));
        float edge = 1.0 - smoothstep(1.0, 2.6, min(e.x, e.y));
        float o = (line * uK + edge * uBorder) * uAmount * topFade(vClip, uTop) * smoothstep(8.0, 40.0, vEye);
        if (o < 0.002) discard;
        gl_FragColor = vec4(uColor * o, 1.0);
      }`,
  });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, d), mat);
  mesh.rotation.x = -Math.PI / 2;
  mesh.renderOrder = 2;
  return mesh;
}

/* ─────────────────────────────────────────────────────────── the line map over the first door */
function lineMapMesh(U) {
  const L = TRAM.lineMap;
  const pitch = (L.w - 24) / (L.stops - 1);
  const mat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uInk: { value: new THREE.Color(BRAND.ink) }, uSig: { value: new THREE.Color(BRAND.signal) }, uAmount: { value: 1 },
      uNext: { value: 0 }, uArrive: { value: 0 }, uTime: U.uTime, uTop: U.uTop,
      uMap: { value: new THREE.Vector4(L.w / 2, L.h / 2, pitch, L.here) }, uStops: { value: L.stops },
    },
    vertexShader: /* glsl */ `
      varying vec2 vP; varying vec2 vClip;
      void main() { vP = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); vClip = gl_Position.yw; }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uInk, uSig; uniform float uAmount, uNext, uArrive, uTime, uStops; uniform vec4 uMap; uniform vec3 uTop;
      varying vec2 vP; varying vec2 vClip;
      ${TOP_GLSL}
      float fill(float d) { float w = max(fwidth(d), 1e-4); return 1.0 - smoothstep(-w, w, d); } // d < 0 inside
      void main() {
        vec2 p = vP;
        float x0 = -uMap.x + 12.0;            // the first stop
        float pitch = uMap.z;
        float lineY = -1.2;
        float here = x0 + pitch * (uMap.w + uArrive); // « ici », gliding to the next stop
        float next = x0 + pitch * (uMap.w + 1.0);
        float ink = 0.0;
        float sig = 0.0;
        // the frame
        vec2 q = abs(p) - (uMap.xy - vec2(1.0));
        float box = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - 0.6;
        ink += 0.32 * fill(abs(box) - 0.22);
        // the route: bright ahead of you, dim behind
        float route = fill(abs(p.y - lineY) - 0.42) * fill(abs(p.x - (x0 + pitch * (uStops - 1.0) * 0.5)) - pitch * (uStops - 1.0) * 0.5);
        ink += route * (p.x < here ? 0.3 : 0.8);
        // the stops
        float i = clamp(floor((p.x - x0) / pitch + 0.5), 0.0, uStops - 1.0);
        vec2 s = p - vec2(x0 + pitch * i, lineY);
        float r = length(s);
        float ring = fill(abs(r - 1.55) - 0.36);
        float disc = fill(r - 1.25);
        float isNext = 1.0 - step(0.5, abs(i - (uMap.w + 1.0)));
        float passed = step(i, uMap.w - 0.5);
        ink += (1.0 - isNext) * (passed > 0.5 ? 0.3 * (ring + disc) : 0.75 * ring);
        // the next stop breathes, slowly (never a flicker): where the stranger gets off
        float breath = 0.5 + 0.5 * sin(uTime * 6.2832 / 1.7);
        vec2 sn = p - vec2(next, lineY);
        float rn = length(sn);
        sig += fill(abs(rn - 1.55) - 0.4) * (0.55 + 0.75 * uNext * breath);
        sig += exp(-rn * rn / 9.0) * uNext * (0.25 + 0.55 * breath) * (1.0 - fill(rn - 1.2) * 0.6);
        sig += fill(abs(rn - 1.55 - 1.6 * uNext * breath) - 0.18) * 0.35 * uNext * (1.0 - breath * 0.5);
        // « ici »: a bright dot on the route and a pointer above it
        vec2 h = p - vec2(here, lineY);
        ink += 1.25 * fill(length(h) - 1.15);
        vec2 t = p - vec2(here, lineY + 3.4);
        float tri = max(abs(t.x) * 1.15 - t.y * 0.62 - 0.9, t.y - 1.4); // pointing down at the dot
        ink += 1.05 * fill(tri);
        float o = uAmount * topFade(vClip, uTop);
        gl_FragColor = vec4((uInk * ink + uSig * sig) * o, 1.0);
      }`,
  });
  const art = new THREE.Mesh(new THREE.PlaneGeometry(L.w, L.h), mat);
  art.renderOrder = 4;
  const plateMat = new THREE.MeshBasicMaterial({ color: 0x0a0d10, transparent: true, opacity: 1 });
  const plate = new THREE.Mesh(new THREE.PlaneGeometry(L.w + 2, L.h + 2), plateMat);
  plate.position.z = -0.4;
  plate.renderOrder = 1;
  const g = new THREE.Group();
  g.add(plate, art);
  g.position.set(L.x, L.y, L.z);
  g.rotation.y = Math.PI; // it faces −z, into the tram: its left (as you read it) is +x
  return { group: g, mat, plateMat, pitch };
}

/* ─────────────────────────────────────────────────────────── geometry helpers (build time only) */
function mergeGeos(list, withUv = false) {
  const pos = [];
  const nrm = [];
  const uvs = [];
  const idx = [];
  for (const g of list) {
    const base = pos.length / 3;
    const P = g.attributes.position;
    const N = g.attributes.normal;
    const T = g.attributes.uv;
    for (let i = 0; i < P.count; i++) {
      pos.push(P.getX(i), P.getY(i), P.getZ(i));
      nrm.push(N.getX(i), N.getY(i), N.getZ(i));
      if (withUv) uvs.push(T.getX(i), T.getY(i));
    }
    if (g.index) for (let i = 0; i < g.index.count; i++) idx.push(base + g.index.getX(i));
    else for (let i = 0; i < P.count; i++) idx.push(base + i);
  }
  const out = new THREE.BufferGeometry();
  out.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  out.setAttribute("normal", new THREE.Float32BufferAttribute(nrm, 3));
  if (withUv) out.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  out.setIndex(idx);
  out.computeBoundingSphere();
  return out;
}
const tube = (a, b, r, radial = 16) => {
  const A0 = V(...a);
  const B0 = V(...b);
  const g = new THREE.CylinderGeometry(r, r, A0.distanceTo(B0), radial, 1, true);
  g.applyMatrix4(new THREE.Matrix4().compose(A0.clone().add(B0).multiplyScalar(0.5), new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), B0.clone().sub(A0).normalize()), V(1, 1, 1)));
  return g;
};
const plane = (w, h, pos, rotY = 0, rotX = 0) => {
  const g = new THREE.PlaneGeometry(w, h);
  if (rotX) g.rotateX(rotX);
  if (rotY) g.rotateY(rotY);
  g.translate(...pos);
  return g;
};
const placement = (x, y, z, yawDeg) => new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), yawDeg * DEG), V(1, 1, 1));

/** Bake every visible mesh of a posed figure, through `M`, into a bucket (`lean`: into its second pose). */
function bakeFigure(fig, M, b, lean, phase) {
  const v = V(0, 0, 0);
  const n = V(0, 0, 0);
  const m = new THREE.Matrix4();
  const nm = new THREE.Matrix3();
  fig.group.updateMatrixWorld(true);
  fig.group.traverse((mesh) => {
    if (!mesh.isMesh || !mesh.visible || mesh.userData.shell) return;
    const g = mesh.geometry;
    const P = g.attributes.position;
    const N = g.attributes.normal;
    m.multiplyMatrices(M, mesh.matrixWorld);
    nm.getNormalMatrix(m);
    const base = b.pos.length / 3;
    for (let i = 0; i < P.count; i++) {
      v.fromBufferAttribute(P, i).applyMatrix4(m);
      n.fromBufferAttribute(N, i).applyMatrix3(nm).normalize();
      if (lean) {
        b.pos1.push(v.x, v.y, v.z);
        b.nrm1.push(n.x, n.y, n.z);
      } else {
        b.pos.push(v.x, v.y, v.z);
        b.nrm.push(n.x, n.y, n.z);
        b.phase.push(phase);
      }
    }
    if (!lean) {
      if (g.index) for (let i = 0; i < g.index.count; i++) b.idx.push(base + g.index.getX(i));
      else for (let i = 0; i < P.count; i++) b.idx.push(base + i);
    }
  });
}

/** Give a live figure our glass (head and hands too: from close, a figure is glass from head to hands) as ONE shell. */
function dress(fig, mat, order) {
  const meshes = [];
  fig.group.traverse((m) => {
    if (!m.isMesh || m.userData.shell || m === fig.shadow) return;
    m.material = mat;
    m.castShadow = false;
    meshes.push(m);
  });
  asShell(meshes, order);
  return meshes;
}

/* ─────────────────────────────────────────────────────────── the crowd: where each one stands */
const CORRIDORS = [
  // [ax, az, bx, bz, r]: the camera's ways in (world.js VIEW), kept free of bodies
  [-484, -117, -224, 33, 40], // wide
  [-350, 76, -224, 35, 38], // aisle (d)
  [-246, -60, -215, 110, 34], // quay
  [-412, -181, -250, 100, 42], // door
  [-230, 74, -252, 120, 36], // the stranger's way out
  [-205, 30, -110, 34, 40], // in front of your hip (hip, profile, macro, the jolt seen wider)
  [-350, 35, -224, 35, 34], // the aisle at az −90
];
function distSeg(px, pz, [ax, az, bx, bz]) {
  const dx = bx - ax;
  const dz = bz - az;
  const t = clamp01(((px - ax) * dx + (pz - az) * dz) / (dx * dx + dz * dz));
  return Math.hypot(px - ax - t * dx, pz - az - t * dz);
}
function crowdPlan() {
  const rand = rng(CROWD.seed);
  const people = [];
  // two of them seated, on the end seats (each seat faces the middle of the module)
  for (const [x, z] of [TRAM.seats[2], TRAM.seats[5]]) people.push({ x, z, yaw: x > 0 ? -90 : 90, seated: true });
  const free = (x, z) => {
    if (Math.abs(z) > 92 || Math.abs(x) > 405) return false;
    if (Math.hypot(x - YOU.at[0], z - YOU.at[2]) < 56) return false;
    if (Math.hypot(x - STRANGER.at[0], z - STRANGER.at[2]) < 52) return false;
    if (x > -335 && x < -165 && z > 46) return false; // the first door's vestibule: the way out
    for (const [px, pz] of POLES) if (Math.hypot(x - px, z - pz) < (px === YOUR_POLE[0] && pz === YOUR_POLE[1] ? 34 : 24)) return false;
    for (const c of CORRIDORS) if (distSeg(x, z, c) < c[4]) return false;
    for (const o of people) if (Math.hypot(x - o.x, z - o.z) < (o.seated ? 60 : 50)) return false;
    return true;
  };
  for (let tries = 0; tries < 6000 && people.length < CROWD.n; tries++) {
    // half the tries around you: the tram is packed where the story is
    const near = tries % 2 === 0;
    const x = near ? -420 + rand() * 420 : -400 + rand() * 800;
    const z = -92 + rand() * 184;
    if (!free(x, z)) continue;
    const r = rand();
    const base = r < 0.32 ? 90 : r < 0.6 ? -90 : r < 0.78 ? (z > 0 ? 180 : 0) : r < 0.9 ? 45 : -135;
    people.push({ x, z, yaw: base + (rand() - 0.5) * 30, seated: false, r1: rand(), r2: rand(), r3: rand(), r4: rand() });
  }
  return people;
}

/* ─────────────────────────────────────────────────────────── the build */
export function buildTram() {
  const group = new THREE.Group();
  const A = {};
  const U = {
    uTop: { value: new THREE.Vector3(0.34, 0.55, 0.03) }, // NDC y: the glass melts from there up (the header covers 0.57–0.75)
    uPx: { value: 1200 }, uTime: { value: 0 }, uRun: { value: 0 }, uLean: { value: 0 },
  };
  const shellMats = []; // what fades with p.shell

  /* ── the module: glass walls and their frames ── */
  const wallMat = xray(U, { base: 0, rim: 0.085, power: 3, near: [10, 50] }); // no softbox on a plane: it would light all of it at once
  const paneMat = xray(U, { base: 0, rim: 0.12, power: 3, near: [10, 50] });
  shellMats.push(wallMat, paneMat);
  const W = TRAM.window;
  const [D1, D2] = TRAM.doors;
  const walls = [];
  const panes = [];
  const spansPlus = [[-HX, D1.x - D1.w / 2], [D1.x + D1.w / 2, D2.x - D2.w / 2], [D2.x + D2.w / 2, HX]];
  for (const s of [-1, 1]) {
    const z = s * HZ;
    const spans = s > 0 ? spansPlus : [[-HX, HX]];
    for (const [x0, x1] of spans) {
      const w = x1 - x0;
      walls.push(plane(w, W.y0 - SKIRT, [(x0 + x1) / 2, (W.y0 + SKIRT) / 2, z]));
      panes.push(plane(w, W.y1 - W.y0, [(x0 + x1) / 2, (W.y0 + W.y1) / 2, z]));
    }
    walls.push(plane(TRAM.len, TRAM.h - W.y1, [0, (TRAM.h + W.y1) / 2, z]));
    if (s > 0) for (const D of TRAM.doors) walls.push(plane(D.w, -SKIRT, [D.x, SKIRT / 2, z]));
  }
  walls.push(plane(TRAM.len, TRAM.w, [0, TRAM.h, 0], 0, -Math.PI / 2)); // the ceiling
  const wallMesh = new THREE.Mesh(mergeGeos(walls), wallMat);
  const paneMesh = new THREE.Mesh(mergeGeos(panes), paneMat);
  wallMesh.renderOrder = paneMesh.renderOrder = 8;
  group.add(wallMesh, paneMesh);

  const S = []; // the static tubes of light
  const seg = (a, b, r = 0.7, k = 1) => S.push({ a, b, r, k });
  const poly = (pts, r, k, closed = true) => {
    for (let i = 0; i < pts.length - (closed ? 0 : 1); i++) seg(pts[i], pts[(i + 1) % pts.length], r, k);
  };
  for (const s of [-1, 1]) {
    const z = s * HZ;
    const spans = s > 0 ? spansPlus : [[-HX, HX]];
    seg([-HX, SKIRT, z], [HX, SKIRT, z], 0.8, 0.45);
    seg([-HX, 0, z], [HX, 0, z], 0.8, 0.7);
    seg([-HX, W.y1, z], [HX, W.y1, z], 0.75, 0.55);
    seg([-HX, TRAM.h, z], [HX, TRAM.h, z], 0.8, 0.5);
    for (const [x0, x1] of spans) {
      seg([x0, W.y0, z], [x1, W.y0, z], 0.75, 0.6);
      const n = Math.max(1, Math.round((x1 - x0) / 165));
      for (let i = 0; i <= n; i++) {
        const x = x0 + ((x1 - x0) * i) / n;
        const full = i === 0 || i === n;
        seg([x, full ? SKIRT : W.y0, z], [x, full ? TRAM.h : W.y1, z], 0.75, full ? 0.6 : 0.42);
      }
    }
  }
  // the ends: the frame, and the gangway to the next module with its bellows
  for (const e of [-1, 1]) {
    const x = e * HX;
    seg([x, 0, -HZ], [x, 0, HZ], 0.8, 0.55);
    seg([x, TRAM.h, -HZ], [x, TRAM.h, HZ], 0.8, 0.45);
    const gang = (dx, k, shrink) => {
      const pts = [];
      const zr = 80 - shrink;
      const top = 212 - shrink;
      const rr = 22;
      pts.push([x + dx, 0, -zr], [x + dx, top - rr, -zr]);
      for (let i = 1; i < 6; i++) pts.push([x + dx, top - rr + Math.sin((i / 6) * Math.PI / 2) * rr, -zr + rr - Math.cos((i / 6) * Math.PI / 2) * rr]);
      pts.push([x + dx, top, -zr + rr], [x + dx, top, zr - rr]);
      for (let i = 1; i < 6; i++) pts.push([x + dx, top - rr + Math.cos((i / 6) * Math.PI / 2) * rr, zr - rr + Math.sin((i / 6) * Math.PI / 2) * rr]);
      pts.push([x + dx, top - rr, zr], [x + dx, 0, zr]);
      poly(pts, 0.7, k, false);
    };
    gang(0, 0.5, 0);
    gang(e * 9, 0.28, 4);
    gang(e * 18, 0.18, 6);
    gang(e * 27, 0.1, 6);
  }
  // the rails' drops to the ceiling, the seats' outlines
  for (const zr of TRAM.rail.z) for (let x = -540; x <= 540; x += 270) seg([x, TRAM.rail.y, zr], [x, TRAM.h, zr], 0.6, 0.35);
  const seatGlass = [];
  for (const [x, z] of TRAM.seats) {
    const f = x > 0 ? -1 : 1; // facing the middle
    const back = x - f * 22;
    poly([[x - 22, 44, z - 23], [x + 22, 44, z - 23], [x + 22, 44, z + 23], [x - 22, 44, z + 23]], 0.6, 0.45);
    poly([[back, 46, z - 23], [back - f * 7, 98, z - 22], [back - f * 7, 98, z + 22], [back, 46, z + 23]], 0.6, 0.4);
    seg([x, 0, z], [x, 40, z], 0.9, 0.35);
    seatGlass.push(plane(46, 44, [x, 44, z], 0, -Math.PI / 2));
  }
  const seatMesh = new THREE.Mesh(mergeGeos(seatGlass), wallMat);
  seatMesh.renderOrder = 8;
  group.add(seatMesh);
  // outside: the curbs (a long line does not stream: it stays)
  for (const s of [-1, 1]) seg([-WRAP / 2, STREET, s * 300], [WRAP / 2, STREET, s * 300], 2.2, 0.3);
  const frame = rods(U, S, { gain: 0.6 });
  shellMats.push(frame.material);
  group.add(frame);

  /* ── poles and overhead rails: tubes of glass ── */
  const barMat = xray(U, { base: 0, rim: 0.4, power: 2.2, edge: 0.28, spec: 0.12, near: [25, 110] });
  shellMats.push(barMat);
  const bars = [];
  for (const [x, z] of POLES) bars.push(tube([x, 0, z], [x, TRAM.h, z], 1.9));
  for (const zr of TRAM.rail.z) bars.push(tube([-560, TRAM.rail.y, zr], [560, TRAM.rail.y, zr], 1.6));
  // the grab bars at the door jambs
  for (const D of TRAM.doors) for (const e of [-1, 1]) bars.push(tube([D.x + e * (D.w / 2 + 6), 70, HZ - 8], [D.x + e * (D.w / 2 + 6), 190, HZ - 8], 1.5));
  const barMesh = new THREE.Mesh(mergeGeos(bars), barMat);
  barMesh.renderOrder = 9;
  group.add(barMesh);

  /* ── the floor: a grid; the ceiling's strips of light ── */
  const floor = gridFloor(U, TRAM.len, TRAM.w, { cell: 25, k: 0.13, border: 0 });
  floor.position.y = 0.4;
  shellMats.push(floor.material);
  group.add(floor);
  const strips = [];
  for (const zs of [-56, 56]) for (let x = -560 + 95; x < 560; x += 190) strips.push({ c: [x, TRAM.h - 1.5, zs], u: [84, 0, 0], v: [0, 0, 6], k: 0.55, kind: 0, sharp: 1 });
  const ceiling = quads(U, strips);
  shellMats.push(ceiling.material);
  group.add(ceiling);

  /* ── the doors: double leaves that slide outward along the wall ── */
  const leafMat = xray(U, { base: 0, rim: 0.13, power: 3, near: [10, 50] });
  shellMats.push(leafMat);
  const leaves = [];
  for (const D of TRAM.doors) {
    for (const e of [-1, 1]) {
      const lw = D.w / 2;
      const g = new THREE.Group();
      const glassLeaf = new THREE.Mesh(plane(lw - 1, D.h - 1, [0, D.h / 2, 0]), leafMat);
      glassLeaf.renderOrder = 8;
      const R = [];
      const sx = (lw - 1.5) / 2;
      const loop = (x0, y0, x1, y1, k) => {
        R.push({ a: [x0, y0, 0], b: [x1, y0, 0], r: 0.7, k }, { a: [x1, y0, 0], b: [x1, y1, 0], r: 0.7, k }, { a: [x1, y1, 0], b: [x0, y1, 0], r: 0.7, k }, { a: [x0, y1, 0], b: [x0, y0, 0], r: 0.7, k });
      };
      loop(-sx, 1, sx, D.h - 1, 0.62);
      loop(-sx + 6, 92, sx - 6, D.h - 14, 0.4); // its window
      R.push({ a: [-e * sx, 4, -1], b: [-e * sx, D.h - 4, -1], r: 1.3, k: 0.5 }); // the rubber edge where the leaves meet
      const leafRods = rods(U, R, { gain: 0.6 });
      shellMats.push(leafRods.material);
      g.add(glassLeaf, leafRods);
      group.add(g);
      leaves.push({ g, D, e });
    }
  }
  A.door = anchor(group, D1.x, 110, HZ);
  A.window = anchor(group, YOU.at[0], 150, HZ);

  /* ── the line map ── */
  const map = lineMapMesh(U);
  group.add(map.group);
  const L = TRAM.lineMap;
  const stopX = (i) => L.x + L.w / 2 - 12 - i * map.pitch; // world x of stop i (the map reads from +x to −x)
  A.lineMap = anchor(group, L.x, L.y, L.z - 1);
  A.nextStop = anchor(group, stopX(L.here + 1), L.y - 1.2, L.z - 1);

  /* ── outside: the street (periodic), then the quay ── */
  const rs = rng(531);
  const street = [];
  const lamps = [];
  for (const s of [-1, 1]) {
    for (let x = -WRAP / 2 + (s > 0 ? 260 : 1010); x < WRAP / 2; x += 1500) {
      const z = s * 340;
      street.push({ a: [x, STREET, z], b: [x, 610, z], r: 4, k: 0.5, x0: x }, { a: [x, 610, z], b: [x, 632, s * 236], r: 3, k: 0.45, x0: x });
      lamps.push({ c: [x, 622, s * 242], kind: 1, size: 30, k: 1.3 });
    }
    for (const row of [{ z: 760, k: 1, h0: 900, h1: 2100 }, { z: 1500, k: 0.42, h0: 1500, h1: 3000 }]) {
      let x = -WRAP / 2 + rs() * 300;
      while (x < WRAP / 2 - 500) {
        const w = 600 + rs() * 900;
        const h = row.h0 + rs() * (row.h1 - row.h0);
        const z = s * row.z;
        const c = x + w / 2;
        const k = row.k;
        street.push({ a: [x, STREET, z], b: [x, h, z], r: 2.5, k: 0.4 * k, x0: c }, { a: [x + w, STREET, z], b: [x + w, h, z], r: 2.5, k: 0.4 * k, x0: c }, { a: [x, h, z], b: [x + w, h, z], r: 2.5, k: 0.4 * k, x0: c });
        for (let y = 330; y < h - 120; y += 320) street.push({ a: [x, y, z], b: [x + w, y, z], r: 1.6, k: 0.14 * k, x0: c });
        const bays = Math.max(1, Math.floor(w / 170));
        for (let f = 0; 330 + f * 320 + 260 < h; f++) {
          for (let b = 0; b < bays; b++) if (rs() < 0.28) lamps.push({ c: [x + (b + 0.5) * (w / bays), 330 + f * 320 + 150, z - s * 2], u: [42, 0, 0], v: [0, 62, 0], kind: 0, sharp: 0.6, k: (0.1 + rs() * 0.2) * k });
        }
        x += w + 60 + rs() * 260;
      }
    }
  }
  const streetRods = rods(U, street, { gain: 0.75, wrap: WRAP, near: [40, 120], far: [2500, 9000, 0.25] });
  const streetLights = quads(U, lamps, { wrap: WRAP });
  shellMats.push(streetRods.material, streetLights.material);
  group.add(streetRods, streetLights);
  const dressing = dressTram(U); group.add(dressing.group); // the decorator: shops, straps, the stop (habillage.js)

  const quay = new THREE.Group();
  const quayMat = xray(U, { base: 0, rim: 0.16, power: 2.6, near: [10, 50] });
  const quayFace = new THREE.Mesh(plane(QUAY.len, QUAY.y - STREET, [0, (QUAY.y + STREET) / 2, QUAY.z]), quayMat);
  quayFace.renderOrder = 8;
  const quayTop = gridFloor(U, QUAY.len, QUAY.w, { cell: 50, k: 0.12, border: 0 });
  quayTop.position.set(0, QUAY.y + 0.3, QUAY.z + QUAY.w / 2);
  const quayRods = rods(U, [
    { a: [-QUAY.len / 2, QUAY.y, QUAY.z], b: [QUAY.len / 2, QUAY.y, QUAY.z], r: 1.2, k: 0.75 },
    { a: [-QUAY.len / 2, STREET, QUAY.z], b: [QUAY.len / 2, STREET, QUAY.z], r: 1.2, k: 0.35 },
    { a: [-QUAY.len / 2, QUAY.y, QUAY.z + QUAY.w], b: [QUAY.len / 2, QUAY.y, QUAY.z + QUAY.w], r: 1.2, k: 0.3 },
    ...[-1, 1].map((e) => ({ a: [(e * QUAY.len) / 2, QUAY.y, QUAY.z], b: [(e * QUAY.len) / 2, QUAY.y, QUAY.z + QUAY.w], r: 1.2, k: 0.4 })),
  ], { gain: 0.6 });
  quay.add(quayFace, quayTop, quayRods);
  group.add(quay);
  const quayMats = [quayMat, quayTop.material, quayRods.material];

  /* ── the crowd: 18 bodies of glass (two seated), baked into ONE mesh, two poses mixed by `brake` ── */
  const crowdMat = xray(U, {
    base: 0, rim: 0.22, power: 2.3, edge: 0.18, spec: 0, through: 0.06, near: [10, 70],
    decl: "attribute vec3 aPos1; attribute vec3 aNrm1; attribute float aPhase;",
    body: "float m = uLean + 0.09 * sin(uTime * 1.7 + aPhase); pos = mix(position, aPos1, m); nrm = normalize(mix(normal, aNrm1, clamp(m, 0.0, 1.0)));",
  });
  const cardMat = new THREE.ShaderMaterial({
    transparent: true,
    uniforms: { uInk: { value: new THREE.Color(BRAND.ink) }, uAmount: { value: 0 } },
    vertexShader: /* glsl */ `
      varying vec2 vUv; varying vec3 vN;
      void main() { vUv = uv; vN = normalMatrix * normal; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uInk; uniform float uAmount; varying vec2 vUv; varying vec3 vN;
      void main() {
        if (uAmount < 0.003) discard;
        vec2 d = min(vUv, 1.0 - vUv) / max(fwidth(vUv), vec2(1e-4));
        float e = 1.0 - smoothstep(2.6, 3.8, min(d.x, d.y)); // an ink edge, three to four pixels, whatever the distance
        float shade = 0.06 + 0.06 * clamp(normalize(vN).y * 0.5 + 0.5, 0.0, 1.0);
        gl_FragColor = vec4(mix(vec3(shade), uInk * 0.95, e), uAmount);
      }`,
  });
  const bodyFig = makeFigure({ hands: "flat" });
  const crowdB = { pos: [], nrm: [], pos1: [], nrm1: [], phase: [], idx: [] };
  const cardGeos = [];
  const cardBox = new THREE.BoxGeometry(8.56, 5.4, 0.3);
  const cardMatrix = (M, at, long, normal) => {
    const zA = normal.clone().normalize();
    const xA = long.clone().normalize();
    const yA = zA.clone().cross(xA);
    const m = new THREE.Matrix4().makeBasis(xA, yA, zA).setPosition(at);
    return cardBox.clone().applyMatrix4(new THREE.Matrix4().multiplyMatrices(M, m));
  };
  const people = crowdPlan();
  const pr = rng(CROWD.seed + 7);
  for (const person of people) {
    const { x, z, yaw, seated } = person;
    const M = placement(x, seated ? -44 : 0, z, yaw);
    const inv = M.clone().invert();
    const local = (wx, wy, wz) => V(wx, wy, wz).applyMatrix4(inv);
    bodyFig.lean(0, 0, 0);
    if (seated) {
      bodyFig.leg("L", V(10, 52, 40));
      bodyFig.leg("R", V(-10, 52, 38));
      bodyFig.reach("L", V(12, 99, 27));
      bodyFig.reach("R", V(-12, 99, 25));
    } else {
      const wide = 7 + person.r1 * 6;
      bodyFig.leg("L", V(wide, 8, (person.r2 - 0.5) * 14), undefined, V(0.25, 0, 1));
      bodyFig.leg("R", V(-wide, 8, (0.5 - person.r2) * 14), undefined, V(-0.25, 0, 1));
      bodyFig.reach("L", V(20.5, 92, 3));
      bodyFig.reach("R", V(-20.5, 92, 3));
      // what the hands do: a pole if one is near, else the rail overhead, else a strap, a pocket, nothing
      let held = false;
      let best = null;
      for (const [px, pz] of POLES) {
        const dd = Math.hypot(px - x, pz - z);
        if (dd < 50 && (!best || dd < best.dd)) best = { px, pz, dd };
      }
      if (best && person.r3 < 0.8) {
        const lp = local(best.px, 0, best.pz);
        const s = lp.x > 0 ? "L" : "R";
        const toward = V(lp.x, 0, lp.z).normalize();
        bodyFig.reach(s, V(lp.x - toward.x * 5, 116 + person.r4 * 22, lp.z - toward.z * 5));
        held = true;
      } else {
        const zr = z > 0 ? TRAM.rail.z[1] : TRAM.rail.z[0];
        if (Math.abs(zr - z) < 34 && person.r3 < 0.75) {
          const lp = local(x + (person.r4 - 0.5) * 20, TRAM.rail.y - 6, zr);
          const s = lp.x > 0 ? "L" : "R";
          const sh = V(s === "L" ? 19.5 : -19.5, 144, 0);
          if (sh.distanceTo(lp) < 54) {
            bodyFig.reach(s, lp);
            held = true;
          }
        }
      }
      if (!held && person.r4 < 0.4) bodyFig.reach(person.r1 > 0.5 ? "L" : "R", V(person.r1 > 0.5 ? 9 : -9, 132, 12)); // a strap across the chest
      else if (!held && person.r4 < 0.7) bodyFig.reach(person.r1 > 0.5 ? "L" : "R", V(person.r1 > 0.5 ? 14 : -14, 96, 9)); // a hand at the pocket
    }
    const phase = pr() * 6.283;
    bakeFigure(bodyFig, M, crowdB, false, phase);
    // the second pose: leaned toward +x, the way a braking tram throws you (pitch along your facing, roll across it)
    const amp = (seated ? 3 : 7) * (0.75 + pr() * 0.5);
    bodyFig.lean(amp * Math.sin(yaw * DEG), amp * Math.cos(yaw * DEG), 0);
    bakeFigure(bodyFig, M, crowdB, true, phase);
    // a card in a pocket
    const kind = seated ? 4 : Math.floor(pr() * 4);
    const sgn = kind % 2 === 0 ? -1 : 1;
    if (kind < 2) cardGeos.push(cardMatrix(M, V(sgn * 11, 80, 4.6), V(0, 1, 0), V(sgn * 0.6, 0, 0.8)));
    else if (kind < 4) cardGeos.push(cardMatrix(M, V(sgn * 8.5, 89, -9.6), V(0, 1, 0), V(0, 0, -1)));
    else cardGeos.push(cardMatrix(M, V(pr() > 0.5 ? 9.5 : -9.5, 98.2, 22), V(0, 0, 1), V(0, 1, 0)));
  }
  bodyFig.lean(0, 0, 0);
  const crowdGeo = new THREE.BufferGeometry();
  crowdGeo.setAttribute("position", new THREE.Float32BufferAttribute(crowdB.pos, 3));
  crowdGeo.setAttribute("normal", new THREE.Float32BufferAttribute(crowdB.nrm, 3));
  crowdGeo.setAttribute("aPos1", new THREE.Float32BufferAttribute(crowdB.pos1, 3));
  crowdGeo.setAttribute("aNrm1", new THREE.Float32BufferAttribute(crowdB.nrm1, 3));
  crowdGeo.setAttribute("aPhase", new THREE.Float32BufferAttribute(crowdB.phase, 1));
  crowdGeo.setIndex(crowdB.idx);
  const crowd = new THREE.Mesh(crowdGeo, crowdMat);
  crowd.frustumCulled = false;
  asShell(crowd, ORDER.crowd);
  group.add(crowd);
  const crowdCards = new THREE.Mesh(mergeGeos(cardGeos, true), cardMat);
  crowdCards.renderOrder = 1;
  group.add(crowdCards);

  /* ── you: glass, by the first door, both hands on the pole beside it ── */
  const youMat = xray(U, { base: 0.004, rim: 0.36, power: 2.4, edge: 0.3, spec: 0.1, through: 0.12, near: [6, 62] }); // dims as it nears the lens: the solid card wins
  const you = makeFigure({ hands: "flat" });
  dress(you, youMat, ORDER.you);
  you.group.position.set(...YOU.at);
  you.group.rotation.y = YOU.yaw * DEG;
  group.add(you.group);
  {
    // the pole in your own frame (you face +x: your left is −z)
    const lp = V(YOUR_POLE[0], 0, YOUR_POLE[1]).sub(V(...YOU.at)).applyAxisAngle(V(0, 1, 0), -YOU.yaw * DEG);
    you.leg("L", V(12, 8, 5), undefined, V(0.2, 0, 1));
    you.leg("R", V(-12, 8, -3), undefined, V(-0.25, 0, 1));
    you.reach("L", V(lp.x - 2, 117, lp.z - 6), V(0.6, -0.6, -0.3), { dir: V(-0.25, 0, 1), palm: V(1, 0, 0.2) });
    you.reach("R", V(lp.x - 7, 136, lp.z - 3), V(-0.5, -0.7, 0.1), { dir: V(1, 0.1, 0.35), palm: V(0, 0, 1) });
  }
  A.head = anchor(you.torso, 0, 166.5 - you.HIP, 1);
  A.hip = anchor(group, PX, PY + 6, PZ - 2);

  /* ── your pocket: a jeans pocket of glass on your right thigh, its seams, the card in it ── */
  const pocketMat = xray(U, { base: 0, rim: 0.2, power: 2.2, edge: 0.3, spec: 0.08, near: [4, 14] });
  const PK = { x0: PX - 6.5, x1: PX + 6.5, y0: PY - 3.6, y1: PY + 10.5, z: PZ };
  const pocketShape = new THREE.Shape();
  pocketShape.moveTo(PK.x0, PK.y1);
  pocketShape.lineTo(PK.x0, PK.y0 + 2);
  pocketShape.quadraticCurveTo(PK.x0, PK.y0, PK.x0 + 2.5, PK.y0);
  pocketShape.lineTo(PK.x1 - 2.5, PK.y0);
  pocketShape.quadraticCurveTo(PK.x1, PK.y0, PK.x1, PK.y0 + 2.5);
  pocketShape.lineTo(PK.x1, PK.y1 - 4.5);
  pocketShape.quadraticCurveTo(PK.x1 - 5.5, PK.y1 - 3.6, PK.x0 + 1.5, PK.y1);
  const pocketGeo = new THREE.ExtrudeGeometry(pocketShape, { depth: 1.5, bevelEnabled: true, bevelThickness: 0.3, bevelSize: 0.3, bevelSegments: 2, curveSegments: 10 });
  pocketGeo.translate(0, 0, PK.z - 0.75);
  const pocketMesh = new THREE.Mesh(pocketGeo, pocketMat);
  asShell(pocketMesh, ORDER.you - 1);
  // the seams: the outline on the outer fabric, and a stitch line, in short strokes
  const seams = [];
  const zo = PK.z + 1.15;
  const outline = [[PK.x0, PK.y1], [PK.x0, PK.y0 + 1.5], [PK.x0 + 1.5, PK.y0], [PK.x1 - 1.5, PK.y0], [PK.x1, PK.y0 + 1.5], [PK.x1, PK.y1 - 4.5]];
  for (let i = 0; i < outline.length - 1; i++) seams.push({ a: [outline[i][0], outline[i][1], zo], b: [outline[i + 1][0], outline[i + 1][1], zo], r: 0.09, k: 0.55 });
  for (let i = 0; i <= 10; i++) {
    const t = i / 10;
    const a = [mix(PK.x1, PK.x0 + 1.5, t), PK.y1 - 4.5 + 3.6 * t * t + 0.9 * t, zo];
    const t2 = (i + 1) / 10;
    if (i < 10) seams.push({ a, b: [mix(PK.x1, PK.x0 + 1.5, t2), PK.y1 - 4.5 + 3.6 * t2 * t2 + 0.9 * t2, zo], r: 0.12, k: 0.8 }); // the opening's edge
  }
  for (let y = PK.y0 + 1.6; y < PK.y1 - 1.2; y += 1.1) seams.push({ a: [PK.x0 + 0.7, y, zo + 0.05], b: [PK.x0 + 0.7, y + 0.6, zo + 0.05], r: 0.07, k: 0.5 });
  for (let x = PK.x0 + 1.6; x < PK.x1 - 1.4; x += 1.1) seams.push({ a: [x, PK.y0 + 0.7, zo + 0.05], b: [x + 0.6, PK.y0 + 0.7, zo + 0.05], r: 0.07, k: 0.5 });
  const pocketRods = rods(U, seams, { gain: 0.8, minPx: 1.9, near: [4, 14] });
  group.add(pocketMesh, pocketRods);
  A.card = anchor(group, ...POCKET.at);
  A.card.rotation.y = Math.PI;

  /* ── the stranger: glass, at your right, his right hand on the rail, his left (gloved) in his bag ── */
  const strMat = xray(U, { base: 0.004, rim: 0.34, power: 2.4, edge: 0.3, spec: 0.1, through: 0.1, near: [6, 56] });
  const stranger = makeFigure({ hands: "flat" });
  dress(stranger, strMat, ORDER.stranger);
  stranger.arms.L.hand.visible = false; // his left hand is the glove below
  group.add(stranger.group);
  stranger.group.position.set(...STRANGER.at);
  stranger.group.rotation.y = STRANGER.yaw * DEG;
  A.stranger = anchor(stranger.torso, 0, 166.5 - stranger.HIP, 1);
  const strCard = new THREE.Mesh(cardBox, cardMat);
  strCard.position.set(-8.5, 89, -9.6);
  strCard.rotation.set(0, Math.PI, Math.PI / 2);
  strCard.renderOrder = 1;
  stranger.group.add(strCard);

  // the glove: a mitten with its index finger out (its frame: the wrist at the origin, fingers +z, palm −y)
  const gloveMat = xray(U, { base: 0.006, rim: 0.55, power: 2.2, edge: 0.45, spec: 0.2, through: 0.1, near: [4, 16] });
  const glove = new THREE.Group();
  const gl = (geo, x, y, z, rx = 0) => {
    const m = new THREE.Mesh(geo, gloveMat);
    m.position.set(x, y, z);
    m.rotation.x = rx;
    glove.add(m);
    return m;
  };
  gl(new RoundedBoxGeometry(8.2, 3, 9, 3, 1.3), 0.6, 0, 5.2);
  gl(new RoundedBoxGeometry(5.8, 2.6, 3.4, 3, 1.1), 1.7, -1.3, 10.4, 0.5); // three fingers, folded
  const index1 = new THREE.CapsuleGeometry(0.95, 3.2, 4, 10);
  index1.rotateX(Math.PI / 2);
  gl(index1, -2.5, -0.3, 11.6);
  const index2 = new THREE.CapsuleGeometry(0.88, 2.4, 4, 10);
  index2.rotateX(Math.PI / 2 + 0.35);
  gl(index2, -2.5, -1.0, 15.0);
  const thumb = new THREE.CapsuleGeometry(1.05, 3.6, 4, 10);
  thumb.rotateX(Math.PI / 2);
  gl(thumb, -4.6, -1.3, 6.6).rotation.y = -0.45;
  gl(new THREE.CylinderGeometry(4.6, 4.3, 4.2, 20, 1, true).rotateX(Math.PI / 2), 0.4, 0, -0.6); // the cuff
  asShell(glove.children, ORDER.stranger);
  group.add(glove);
  const TIP = V(-2.5, -1.9, 16.7); // the index fingertip, in the glove's frame
  A.hand = anchor(glove, TIP.x, TIP.y, TIP.z);

  /* ── his bag: glass, on his left hip; the terminal stands in it, its face toward you ── */
  const bagMat = xray(U, { base: 0.004, rim: 0.36, power: 2.3, edge: 0.4, spec: 0.15, through: 0.14, near: [4, 30] });
  const bagRoot = new THREE.Group();
  const bagShape = new THREE.Group();
  const bagMesh = new THREE.Mesh(new RoundedBoxGeometry(BAG.w, BAG.h, BAG.d, 5, 2.6), bagMat);
  asShell(bagMesh, ORDER.bag);
  const bw = BAG.w / 2;
  const bh = BAG.h / 2;
  const bd = BAG.d / 2;
  const bagRods = rods(U, [
    // the opening's rim and the flap's fold, the side seams
    { a: [-bw + 2, bh - 0.6, -bd + 1], b: [bw - 2, bh - 0.6, -bd + 1], r: 0.15, k: 0.6 },
    { a: [-bw + 2, bh - 0.6, bd - 1], b: [bw - 2, bh - 0.6, bd - 1], r: 0.15, k: 0.6 },
    { a: [-bw + 1, bh - 3.5, bd + 0.05], b: [bw - 1, bh - 3.5, bd + 0.05], r: 0.12, k: 0.35 },
    ...[-1, 1].map((e) => ({ a: [e * (bw - 0.4), -bh + 2.5, 0], b: [e * (bw - 0.4), bh - 2.5, 0], r: 0.12, k: 0.4 })),
  ], { gain: 0.7, near: [4, 14] });
  bagShape.add(bagMesh, bagRods);
  bagRoot.add(bagShape);
  const TERM_X = 6; // the terminal stands toward +x in the bag
  A.term = anchor(bagRoot, TERM_X, 0, 0);
  A.term.rotation.y = Math.PI;
  A.bag = anchor(bagRoot, 0, 0, 0);
  group.add(bagRoot);
  // the strap: from the bag over his right shoulder, across his chest and his back
  const strapGeo = new THREE.CylinderGeometry(1, 1, 1, 10, 1, true);
  const straps = [0, 1, 2, 3].map(() => {
    const m = new THREE.Mesh(strapGeo, bagMat);
    m.scale.set(1.5, 1, 0.45);
    asShell(m, ORDER.bag);
    group.add(m);
    return m;
  });

  /* ── the passer-by, on the quay (it slides in with the quay) ── */
  const pasMat = xray(U, { base: 0.004, rim: 0.4, power: 2.4, edge: 0.33, spec: 0.12, through: 0.1, near: [6, 26] });
  const passant = makeFigure({ hands: "flat" });
  dress(passant, pasMat, ORDER.passant);
  passant.group.position.set(...PASSANT.at);
  passant.group.rotation.y = PASSANT.yaw * DEG;
  passant.leg("L", V(10, 8, 2));
  passant.leg("R", V(-10, 8, -4));
  quay.add(passant.group);
  A.reader = anchor(quay, ...PASSANT.reader);
  A.reader.rotation.y = Math.PI;

  /* ── per frame: nothing allocated below ── */
  const tv = V(0, 0, 0);
  const tv2 = V(0, 0, 0);
  const termW = V(0, 0, 0);
  const termL = V(0, 0, 0);
  const bagC = V(0, 0, 0);
  const hipC = V(0, 0, 0);
  const wrist = V(0, 0, 0);
  const behind = V(0, 0, 0);
  const front = V(0, 0, 0);
  const key = V(0, 0, 0);
  const hz = V(0, 0, 0);
  const hy = V(0, 0, 0);
  const hx = V(0, 0, 0);
  const palm = V(0, 0, 0);
  const dirL = V(0, 0, 0);
  const palmL = V(0, 0, 0);
  const bendL = V(0, 0, 0);
  const pts = [V(0, 0, 0), V(0, 0, 0), V(0, 0, 0), V(0, 0, 0), V(0, 0, 0)];
  const qBag = new THREE.Quaternion();
  const qInv = new THREE.Quaternion();
  const inv = new THREE.Matrix4();
  const basis = new THREE.Matrix4();
  const UP = V(0, 1, 0);
  const railR = V(0, 0, 0);
  const hang = V(-20.5, 92, 3);
  const pasHang = V(20.5, 92, 3);
  const pasUp = V(0, 0, 0);
  const pasLow = V(-211, QUAY.y + 92, PASSANT.at[2] - 8);
  const readerUp = V(...PASSANT.reader);
  const toLocal = (fig, v) => {
    inv.copy(fig.group.matrix).invert();
    return v.applyMatrix4(inv);
  };
  const dirToLocal = (fig, v) => {
    qInv.copy(fig.group.quaternion).invert();
    return v.applyQuaternion(qInv);
  };
  const strapSeg = (m, a, b) => {
    m.position.copy(a).add(b).multiplyScalar(0.5);
    tv.subVectors(b, a);
    const len = tv.length();
    m.quaternion.setFromUnitVectors(UP, tv.multiplyScalar(1 / Math.max(len, 1e-4)));
    m.scale.y = len;
  };
  const K = TERMINAL.keypad;

  return {
    group, A,
    update(p, time, px) {
      const shell = p.shell ?? 1;
      const gap = p.gap ?? PAIR.rest;
      const leave = p.leave ?? 0;
      const typing = p.typing ?? 0;
      const quayK = p.quay ?? 0;
      const goneK = smooth(0, 0.14, leave); // the bag leaves your hip for his
      const press = (p.press ?? 0) * (1 - goneK);
      const brake = p.brake ?? 0;
      U.uTime.value = time;
      if (px > 1) U.uPx.value = px;
      U.uRun.value = (p.run ?? 0) * 100;
      U.uLean.value = brake;

      for (const m of shellMats) m.uniforms.uAmount.value = shell;
      map.mat.uniforms.uAmount.value = shell;
      map.plateMat.opacity = shell;
      map.group.visible = shell > 0.003;
      map.mat.uniforms.uNext.value = p.nextStop ?? 0;
      map.mat.uniforms.uArrive.value = p.arrive ?? 0;
      dressing.update(p, time, px);

      // the doors slide open, outward along the wall
      const doors = p.doors ?? 0;
      for (const { g, D, e } of leaves) g.position.set(D.x + e * (D.w / 4 + (D.w / 2) * smooth(0, 1, doors)), 0, HZ + 1.6);

      // the quay slides in and stops (the tram arriving), the passer-by on it
      quay.visible = quayK > 0.002;
      quay.position.x = 1800 * (1 - quayK) * (1 - quayK);
      const qa = smooth(0, 0.3, quayK) * shell;
      for (const m of quayMats) m.uniforms.uAmount.value = qa;

      // the crowd and the cards
      crowdMat.uniforms.uAmount.value = p.crowd ?? 1;
      crowd.visible = (p.crowd ?? 1) > 0.003;
      cardMat.uniforms.uAmount.value = (p.cards ?? 0) * (p.crowd ?? 1);
      crowdCards.visible = strCard.visible = (p.cards ?? 0) > 0.003;

      // you: the brake throws you forward, your hands stay on the pole; the bag pushes you a little
      youMat.uniforms.uAmount.value = p.you ?? 1;
      you.group.visible = (p.you ?? 1) > 0.003;
      you.lean(brake * 6 + 0.5 * Math.sin(time * 0.8), press * 2.2, 0);
      pocketMat.uniforms.uAmount.value = p.pocket ?? 1;
      pocketRods.material.uniforms.uAmount.value = p.pocket ?? 1;
      pocketMesh.visible = pocketRods.visible = (p.pocket ?? 1) > 0.003;

      // the stranger's way: from beside you (closer as he presses, farther while the bag is away), out of the door, onto the quay
      const zPair = STRANGER.at[2] - 5 * press + 0.75 * Math.max(0, gap - PAIR.rest);
      const a1 = smooth(0.1, 0.55, leave);
      const a2 = smooth(0.5, 0.76, leave);
      const a3 = smooth(0.72, 1, leave);
      const sx = STRANGER.at[0] + a1 * (D1.x - STRANGER.at[0]) + a3 * -40;
      const sz = zPair + a1 * (HZ - 8 - zPair) + a2 * 82 + a3 * 52;
      const sy = QUAY.y * a2 + 4 * Math.sin(Math.PI * a2);
      const yaw = STRANGER.yaw - 90 * smooth(0, 0.22, leave) - 35 * smooth(0.6, 0.85, leave);
      stranger.group.position.set(sx, sy, sz);
      stranger.group.rotation.y = yaw * DEG;
      stranger.group.updateMatrix();
      const walk = smooth(0.08, 0.18, leave) * (1 - smooth(0.9, 1, leave));
      const ph = Math.PI * 2 * 4 * smooth(0.08, 1, leave);
      stranger.leg("L", tv.set(10, 8 + Math.max(0, Math.sin(ph)) * 7 * walk, 3 + 17 * Math.sin(ph) * walk));
      stranger.leg("R", tv.set(-10, 8 + Math.max(0, -Math.sin(ph)) * 7 * walk, -2 - 17 * Math.sin(ph) * walk));
      stranger.lean(brake * 6, (2 + 6 * press) * (1 - goneK), 0);
      strMat.uniforms.uAmount.value = gloveMat.uniforms.uAmount.value = p.stranger ?? 1;
      stranger.group.visible = glove.visible = (p.stranger ?? 1) > 0.003;

      // the bag: around the terminal, which the pair holds at POCKET + n·gap + rise; once he leaves, on his left hip
      const handIn = smooth(0, 0.1, typing) * (1 - smooth(0.9, 1, typing)) * (1 - goneK); // his hand between the face and the wall
      const sxB = 1 + 0.07 * press;
      const syB = 1 + 0.05 * press;
      const szB = 1 - 0.38 * press;
      bagShape.scale.set(sxB, syB, szB);
      const wallGap = Math.min(gap * 0.45, 3 + 1.6 * handIn);
      termL.set(TERM_X, PAIR.rise + 4.5 - 2.5 * (1 - syB), -bd * szB + wallGap);
      A.term.position.copy(termL);
      termW.set(PX, PY + PAIR.rise, PZ + gap);
      bagC.copy(termW).sub(termL);
      hipC.set(21.5, 82, 3).applyMatrix4(stranger.group.matrix);
      bagRoot.position.lerpVectors(bagC, hipC, goneK);
      bagRoot.rotation.y = (yaw - STRANGER.yaw) * DEG * goneK;
      bagRoot.updateMatrix();
      termW.copy(termL).applyMatrix4(bagRoot.matrix); // where the terminal really is now
      bagMat.uniforms.uAmount.value = p.bag ?? 1;
      bagRoot.visible = (p.bag ?? 1) > 0.003;
      qBag.copy(bagRoot.quaternion);

      // his left hand: behind the terminal, holding it — or, while he types, on its keypad, the index tapping four times
      const kTap = clamp01(typing * 4);
      const ki = Math.min(3, Math.floor(kTap));
      const kf = kTap - ki;
      const [r0, c0] = TAPS[ki];
      const [r1, c1] = TAPS[Math.min(3, ki + 1)];
      const glide = smooth(0.7, 1, kf);
      const tap = Math.pow(Math.sin(Math.PI * clamp01(kf / 0.7)), 2);
      // a key in the terminal's frame (its local x is world −x): its centre, a little off the face toward you
      key.set(-((mix(c0, c1, glide) - 1) * K.pitch), K.y0 - mix(r0, r1, glide) * K.pitch, -(1.5 - 1.25 * tap));
      key.applyQuaternion(qBag).add(termW);
      hz.set(-0.35, -0.92, 0.14).normalize().applyQuaternion(qBag); // fingers down and back, the tip toward the keys: the hand comes from his front, past the card's edge
      hy.set(0, 0, -1).applyQuaternion(qBag); // the back of the hand toward you, the palm on the keys
      hx.crossVectors(hy, hz);
      front.copy(key).addScaledVector(hx, -TIP.x).addScaledVector(hy, -TIP.y).addScaledVector(hz, -TIP.z - 0.6);
      behind.set(-1, 9.5, 4.6 + 2.4).applyQuaternion(qBag).add(termW);
      wrist.lerpVectors(behind, front, handIn);
      wrist.y += 9 * Math.sin(Math.PI * handIn);
      // the palm turns over the top of the terminal: on its back (−z) behind, on its keys (+z) in front
      palm.set(-Math.sin(Math.PI * handIn), 0, -Math.cos(Math.PI * handIn)).applyQuaternion(qBag);
      dirL.copy(hz);
      palmL.copy(palm);
      dirToLocal(stranger, dirL);
      dirToLocal(stranger, palmL);
      stranger.reach("L", toLocal(stranger, tv2.copy(wrist)), bendL.set(0.9, -0.2, -0.5), { dir: dirL, palm: palmL });
      // the glove at his wrist, laid the way we want it
      tv.copy(stranger.arms.L.at).applyMatrix4(stranger.group.matrix);
      hy.copy(palm).multiplyScalar(-1);
      hy.addScaledVector(hz, -hy.dot(hz)).normalize();
      hx.crossVectors(hy, hz);
      glove.quaternion.setFromRotationMatrix(basis.makeBasis(hx, hy, hz));
      glove.position.copy(tv).addScaledVector(hz, 0.6);

      // his right hand: on the rail while he is at your side, hanging while the bag is away or once he goes
      const onRail = (1 - smooth(14, 32, gap)) * (1 - smooth(0, 0.1, leave));
      railR.set(sx + 10, TRAM.rail.y - 7, TRAM.rail.z[1]);
      toLocal(stranger, railR);
      stranger.reach("R", tv.lerpVectors(hang, railR, onRail));

      // the strap: bag → his chest → his right shoulder → his back → bag
      const tm = stranger.torso.matrix;
      pts[0].set(bw * sxB - 4, bh * syB - 1, bd * szB - 1).applyMatrix4(bagRoot.matrix);
      pts[1].set(-3, 30, 11).applyMatrix4(tm).applyMatrix4(stranger.group.matrix);
      pts[2].set(-16, 57, 0).applyMatrix4(tm).applyMatrix4(stranger.group.matrix);
      pts[3].set(-3, 30, -11).applyMatrix4(tm).applyMatrix4(stranger.group.matrix);
      pts[4].set(-bw * sxB + 4, bh * syB - 1, bd * szB - 1).applyMatrix4(bagRoot.matrix);
      for (let i = 0; i < 4; i++) strapSeg(straps[i], pts[i], pts[i + 1]);
      for (const m of straps) m.visible = bagRoot.visible;

      // the passer-by: he comes, and raises his reader to the window
      const pk = p.passant ?? 0;
      pasMat.uniforms.uAmount.value = smooth(0, 0.35, pk) * shell;
      passant.group.visible = pk > 0.003;
      const raise = smooth(0.3, 1, pk);
      A.reader.position.lerpVectors(pasLow, readerUp, raise);
      pasUp.set(A.reader.position.x, A.reader.position.y - 8, A.reader.position.z + 4.5);
      passant.group.updateMatrix();
      toLocal(passant, pasUp);
      passant.reach("L", tv.lerpVectors(pasHang, pasUp, smooth(0, 0.25, pk)));
    },
  };
}
