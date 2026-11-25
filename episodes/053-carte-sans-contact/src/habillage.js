// DOSSIER 053 — Carte sans contact : the dressing of the tram (the decorator's file — docs/recette-decorateur.md).
// What a city tram at night really has around it, drawn like the rest of tram.js — fine tubes of light and soft
// panels of ink, never solid, never on your pocket, the bag, the card or the terminal, never behind the header (every
// light here melts into the dark on the screen's height with tram.js's own `uTop`):
//   · THE NOTICES on the panes beside the doors: a frame, a faint sheet, a pictogram's place — no letters.
//   · THE STRAPS: the hanging handles along the two overhead rails, swinging forward when the tram brakes (`brake`)
//     — the jolt has its witnesses. None over you and the stranger (the vestibule of the first door).
//   · THE STOP: on the quay, a shelter of light lines and its lit panel (no text) — the tram is at a stop, the
//     stranger gets off there. It slides in with the quay (`quay`), away from the passer-by's shot.
// Everything is in tram.js coordinates (plan.js: origin on the floor at the module's middle, +x the way it goes,
// +z the doors' side). It shares tram.js's uniforms `U` (the header fade, the street's run, the brake, the time).
//
//   dressTram(U) → { group, update(p, time, px) }   group: added to tram.js's group · p: tram.js's own p
//   p = { shell, brake, quay }
// Nothing blinks: the straps sway slowly, the rest is still. Tried and taken out (docs/journal/053-habillage.md): the
// street's lit shops (big pale blocks under the header, a blob by the bag in the first frame).
import * as THREE from "three";
import { BRAND } from "@kit/brand.js";
import { rng } from "@kit/rng.js";
import { TRAM, QUAY } from "./plan.js";

const clamp01 = (x) => Math.min(1, Math.max(0, x));
const smooth = (a, b, x) => {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};

const TOP_GLSL = /* glsl */ `
  float topFade(vec2 clip, vec3 t) { float sy = clip.x / max(clip.y, 1e-4); return 1.0 - (1.0 - t.z) * smoothstep(t.x, t.y, sy); }`;
const WRAP_GLSL = /* glsl */ `
  uniform float uRun; uniform float uWrap;
  float wrapX(inout vec3 p, float x0) {
    if (uWrap <= 0.0) return 1.0;
    float x = mod(x0 - uRun + uWrap * 0.5, uWrap) - uWrap * 0.5;
    p.x += x - x0;
    return 1.0 - smoothstep(0.34, 0.48, abs(x) / uWrap);
  }`;

/* ─────────────────────────────────────────────────────────── lines of light (≥ 1.9 px), optionally swinging */
/** Segments [{ a, b, r, k, x0, piv }]: `piv` [x, y, z, phase] — the segment swings about the z axis through that point. */
function lineGeometry(segs, radial = 6) {
  const pos = [];
  const nrm = [];
  const aR = [];
  const aK = [];
  const aX0 = [];
  const aPiv = [];
  const idx = [];
  const A0 = new THREE.Vector3();
  const B0 = new THREE.Vector3();
  const D = new THREE.Vector3();
  const U1 = new THREE.Vector3();
  const U2 = new THREE.Vector3();
  for (const s of segs) {
    A0.set(...s.a);
    B0.set(...s.b);
    D.subVectors(B0, A0);
    const L = D.length();
    if (L < 1e-3) continue;
    D.divideScalar(L);
    const r = s.r ?? 0.6;
    A0.addScaledVector(D, -r);
    B0.addScaledVector(D, r);
    U1.set(0, 1, 0);
    if (Math.abs(D.y) > 0.9) U1.set(1, 0, 0);
    U1.cross(D).normalize();
    U2.crossVectors(D, U1);
    const base = pos.length / 3;
    const piv = s.piv ?? [0, 0, 0, -1];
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
        aPiv.push(...piv);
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
  g.setAttribute("aPiv", new THREE.Float32BufferAttribute(aPiv, 4));
  g.setIndex(idx);
  return g;
}

function lines(U, segs, { gain = 1, minPx = 1.9, wrap = 0, near = [14, 60], far = [2200, 7000, 0.3], swing = 0 } = {}) {
  const mat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uColor: { value: new THREE.Color(BRAND.ink).multiplyScalar(gain) }, uAmount: { value: 1 }, uMinPx: { value: minPx },
      uNear: { value: new THREE.Vector2(...near) }, uFar: { value: new THREE.Vector3(...far) }, uWrap: { value: wrap },
      uSwing: { value: swing }, uTop: U.uTop, uPx: U.uPx, uRun: U.uRun, uLean: U.uLean, uTime: U.uTime,
    },
    vertexShader: /* glsl */ `
      attribute float aR; attribute float aK; attribute float aX0; attribute vec4 aPiv;
      uniform float uPx; uniform float uMinPx; uniform vec2 uNear; uniform vec3 uFar;
      uniform float uSwing; uniform float uLean; uniform float uTime;
      ${WRAP_GLSL}
      varying float vK; varying vec3 vN; varying vec3 vV; varying vec2 vClip;
      void main() {
        vec3 p = position;
        vec3 n = normal;
        if (aPiv.w > -0.5) {
          // a strap: forward (+x) when the tram brakes, and a slow sway of its own
          float th = uSwing * (uLean + 0.12 * sin(uTime * 1.25 + aPiv.w));
          float c = cos(th); float s = sin(th);
          vec3 q = p - aPiv.xyz;
          p = aPiv.xyz + vec3(q.x * c - q.y * s, q.x * s + q.y * c, q.z);
          n = vec3(n.x * c - n.y * s, n.x * s + n.y * c, n.z);
        }
        float k = aK * wrapX(p, aX0);
        vec4 w0 = modelMatrix * vec4(p, 1.0);
        float depth = max(1.0, -(viewMatrix * w0).z);
        float rr = max(aR, 0.5 * uMinPx * depth / max(uPx, 1.0));
        vec4 mv = viewMatrix * modelMatrix * vec4(p + n * (rr - aR), 1.0);
        k *= sqrt(aR / rr);
        float dEye = length(mv.xyz);
        k *= 1.0 - (1.0 - uFar.z) * smoothstep(uFar.x, uFar.y, dEye);
        k *= smoothstep(uNear.x, uNear.y, dEye);
        vK = k;
        vN = normalMatrix * n;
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
  const mesh = new THREE.Mesh(lineGeometry(segs), mat);
  mesh.frustumCulled = false;
  mesh.renderOrder = 3;
  return mesh;
}

/* ─────────────────────────────────────────────────────────── soft panels of light (the notices' sheets, the stop's panel) */
/** [{ c, u, v, k, sharp }]: a soft rectangle, `u`, `v` its half axes. */
function panels(U, items, { wrap = 0 } = {}) {
  const pos = [];
  const uv = [];
  const aK = [];
  const aX0 = [];
  const aSharp = [];
  const idx = [];
  for (const q of items) {
    const base = pos.length / 3;
    for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
      pos.push(q.c[0] + a * q.u[0] + b * q.v[0], q.c[1] + a * q.u[1] + b * q.v[1], q.c[2] + a * q.u[2] + b * q.v[2]);
      uv.push(a, b);
      aK.push(q.k);
      aX0.push(q.x0 ?? q.c[0]); // what streams (wrap > 0) wraps with its anchor
      aSharp.push(q.sharp ?? 0);
    }
    idx.push(base, base + 1, base + 2, base, base + 2, base + 3);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("aUv", new THREE.Float32BufferAttribute(uv, 2));
  g.setAttribute("aK", new THREE.Float32BufferAttribute(aK, 1));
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
      attribute vec2 aUv; attribute float aK; attribute float aX0; attribute float aSharp;
      ${WRAP_GLSL}
      varying vec2 vUv; varying float vK; varying float vSharp; varying vec2 vClip;
      void main() {
        vec3 p = position;
        vK = aK * wrapX(p, aX0);
        vUv = aUv; vSharp = aSharp;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
        vClip = gl_Position.yw;
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor; uniform float uAmount; uniform vec3 uTop;
      varying vec2 vUv; varying float vK; varying float vSharp; varying vec2 vClip;
      ${TOP_GLSL}
      void main() {
        vec2 q = abs(vUv);
        float a = (1.0 - smoothstep(mix(0.5, 0.94, vSharp), 1.0, q.x)) * (1.0 - smoothstep(mix(0.4, 0.88, vSharp), 1.0, q.y));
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

export function dressTram(U) {
  const group = new THREE.Group();
  group.name = "habillage";

  /* ── THE NOTICES: why — the glass beside a tram's doors carries its small notices (« ne pas gêner la fermeture »,
     a pictogram): the door that the like's shot watches is a tram's door. A frame, a faint sheet, a pictogram's soft
     square — no letters. Low on the panes (≈ 1.1 m): under the header's fade in the door's shot, out of the hook's. ── */
  const N = [];
  const sheets = [];
  for (const D of TRAM.doors) {
    for (const e of [-1, 1]) {
      const x = D.x + e * (D.w / 2 + 36);
      const z = TRAM.w / 2 - 1.5;
      const [w, h, y] = [21, 30, 112];
      N.push(
        { a: [x - w / 2, y - h / 2, z], b: [x + w / 2, y - h / 2, z], r: 0.6, k: 0.36 },
        { a: [x + w / 2, y - h / 2, z], b: [x + w / 2, y + h / 2, z], r: 0.6, k: 0.36 },
        { a: [x + w / 2, y + h / 2, z], b: [x - w / 2, y + h / 2, z], r: 0.6, k: 0.36 },
        { a: [x - w / 2, y + h / 2, z], b: [x - w / 2, y - h / 2, z], r: 0.6, k: 0.36 },
      );
      sheets.push({ c: [x, y, z - 0.3], u: [w / 2 - 1, 0, 0], v: [0, h / 2 - 1, 0], k: 0.07, sharp: 0.85 });
      sheets.push({ c: [x, y + 5, z - 0.4], u: [5, 0, 0], v: [0, 5, 0], k: 0.16, sharp: 0.6 }); // the pictogram's place
    }
  }
  const noticeRods = lines(U, N, { gain: 0.7, near: [20, 90] });
  const noticeSheets = panels(U, sheets);
  group.add(noticeRods, noticeSheets);

  /* ── THE STRAPS: why — a tram has them, and a jolt is read on them before anyone moves. Along both overhead rails,
     every 36 cm; none in the first door's vestibule over you and the stranger (his head is under the +z rail), none
     where a pole or a rail's drop is. A band and a rounded triangle, in the plane of the rail. ── */
  const rp = rng(5307);
  const straps = [];
  const rail = TRAM.rail;
  const busy = (x, z) =>
    (z > 0 && x > -330 && x < -130) ||
    TRAM.poles.some(([px, pz]) => Math.abs(px - x) < 14 && Math.abs(pz - z) < 16) ||
    Math.abs(((x + 540 + 135) % 270) - 135) < 10;
  for (const z of rail.z) {
    for (let x = -522; x <= 522; x += 36) {
      if (busy(x, z)) continue;
      const piv = [x, rail.y, z, rp() * 6.28];
      const yb = rail.y - 2; // the band's top, on the rail
      const yh = rail.y - 17; // the handle's top
      const seg = (a, b, r = 0.75) => straps.push({ a, b, r, k: 0.42, piv });
      seg([x, yb, z], [x, yh, z], 1.1);
      const loop = [[0, yh], [-5.2, yh - 10.5], [-4.2, yh - 13], [4.2, yh - 13], [5.2, yh - 10.5]];
      for (let i = 0; i < loop.length; i++) {
        const [ax0, ay0] = loop[i];
        const [ax1, ay1] = loop[(i + 1) % loop.length];
        seg([x + ax0, ay0, z], [x + ax1, ay1, z]);
      }
    }
  }
  const strapRods = lines(U, straps, { gain: 0.7, near: [20, 90], swing: 0.32 });
  group.add(strapRods);

  /* ── THE STOP: why — the tram stands at a stop (« il descend au prochain arrêt »): a shelter of light lines on the
     quay, its back to the street, and its lit panel facing the tram (no text). Placed right of the door's shot, out of
     the passer-by's (VIEW.quay looks at x ≈ −360…−130 there). It slides in with the quay. ── */
  const stop = new THREE.Group();
  const [sx0, sx1] = [-110, 190];
  const zf = QUAY.z + 215; // its front posts
  const zb = QUAY.z + 268; // its back wall
  const y0 = QUAY.y;
  const yr = y0 + 238; // the roof
  const S = [];
  const seg = (a, b, r = 1.4, k = 0.62) => S.push({ a, b, r, k });
  for (const x of [sx0, sx1]) {
    seg([x, y0, zf], [x, yr, zf]);
    seg([x, y0, zb], [x, yr, zb]);
    seg([x, y0 + 15, zf + 6], [x, y0 + 15, zb], 0.8, 0.3); // the side panes' lower rail
    seg([x, yr - 14, zf + 6], [x, yr - 14, zb], 0.8, 0.3);
  }
  seg([sx0 - 12, yr, zf - 14], [sx1 + 12, yr, zf - 14], 1.3, 0.55); // the roof, overhanging the quay
  seg([sx0 - 12, yr, zb + 4], [sx1 + 12, yr, zb + 4], 1.3, 0.45);
  seg([sx0 - 12, yr, zf - 14], [sx0 - 12, yr, zb + 4], 1.3, 0.45);
  seg([sx1 + 12, yr, zf - 14], [sx1 + 12, yr, zb + 4], 1.3, 0.45);
  seg([sx0, y0 + 15, zb], [sx1, y0 + 15, zb], 0.8, 0.3); // the back pane's rails
  seg([sx0, yr - 14, zb], [sx1, yr - 14, zb], 0.8, 0.3);
  seg([sx0 + 150, y0 + 46, zb - 22], [sx1 - 20, y0 + 46, zb - 22], 1.2, 0.4); // the bench
  seg([sx0 + 150, y0 + 46, zb - 22], [sx0 + 150, y0, zb - 22], 1, 0.3);
  seg([sx1 - 20, y0 + 46, zb - 22], [sx1 - 20, y0, zb - 22], 1, 0.3);
  const [px0, px1, py0, py1] = [sx0 + 14, sx0 + 134, y0 + 22, y0 + 198]; // the lit panel, at the end nearer the door
  seg([px0, py0, zb - 3], [px1, py0, zb - 3], 1, 0.45);
  seg([px1, py0, zb - 3], [px1, py1, zb - 3], 1, 0.45);
  seg([px1, py1, zb - 3], [px0, py1, zb - 3], 1, 0.45);
  seg([px0, py1, zb - 3], [px0, py0, zb - 3], 1, 0.45);
  const stopRods = lines(U, S, { gain: 0.75, near: [30, 120] });
  const stopLight = panels(U, [
    { c: [(px0 + px1) / 2, (py0 + py1) / 2, zb - 4], u: [(px1 - px0) / 2 - 3, 0, 0], v: [0, (py1 - py0) / 2 - 3, 0], k: 0.11, sharp: 0.8 },
    { c: [(sx0 + sx1) / 2, yr - 3, (zf + zb) / 2], u: [(sx1 - sx0) / 2 - 20, 0, 0], v: [0, 0, 8], k: 0.25, sharp: 0.7 }, // its light under the roof
  ]);
  stop.add(stopRods, stopLight);
  group.add(stop);

  return {
    group,
    update(p, time, px) {
      const shell = p.shell ?? 1;
      noticeRods.material.uniforms.uAmount.value = shell;
      noticeSheets.material.uniforms.uAmount.value = shell;
      strapRods.material.uniforms.uAmount.value = shell;
      // the stop comes with the quay, as tram.js moves it (x = 1800·(1 − q)²), and shows as it does
      const q = p.quay ?? 0;
      stop.visible = q > 0.002 && shell > 0.003;
      stop.position.x = 1800 * (1 - q) * (1 - q);
      const qa = smooth(0, 0.3, q) * shell;
      stopRods.material.uniforms.uAmount.value = qa;
      stopLight.material.uniforms.uAmount.value = qa;
      group.visible = shell > 0.003;
    },
  };
}
