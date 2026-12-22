// DOSSIER 082 — THE FIRE: a real volume that climbs the tree, the little flame that dies on the watered one, the vapour, their light.
//   buildFeu() → { sec, vert, lights, A, update(p, time, px), light(p, time) }   two groups, world.js puts each on its tree
//   reads   burn (0 → 1 the whole tree · 1 → 2 it falls back, embers) · lick · steam · set
//
// THE RECIPE. 046's volume (a turbulence that climbs, marched) is not marched here but SLICED: SLICES quads that face the camera, back to
// front, each tested against the depth of the scene. So a bough hides the fire behind it and is hidden by the fire in front of it: the tree is
// read IN its fire, which a marched box (one depth for all its thickness) cannot do. The slices slide by one spacing over the shutter
// (SWEEP): sixteen instants × SLICES layers, no banding. Laid OVER one another (a heat, a thickness), never added: orange on orange stays
// orange. The half nearest to us is thinner. The noise is stretched upward and climbs at 1.5 to 2.5 m/s.
import * as THREE from "three";
import { TREE, IGN, SPREAD, radiusAt, SET } from "./plan.js";
import { lamp, rng, mix, smooth, clamp01 } from "./outils.js";

const SLICES = 44, SWEEP = 60; // 60 = the shutter is open 1/60 s
const f = (x) => Number(x).toFixed(5);

/** Two independent tileable noises (three octaves each) in one texture. */
function noiseVolume(size) {
  const ease = (t) => t * t * (3 - 2 * t), data = new Uint8Array(size * size * size * 2);
  for (let c = 0; c < 2; c++) {
    const R = rng(41 + c * 17);
    const lattice = (n) => {
      const g = Float32Array.from({ length: n * n * n }, () => R()), at = (x, y, z) => g[((x % n) * n + (y % n)) * n + (z % n)], l = (p, q, t) => p + (q - p) * t;
      return (u, v, w) => {
        const x = u * n, y = v * n, z = w * n, a = Math.floor(x), b = Math.floor(y), d = Math.floor(z), i = ease(x - a), j = ease(y - b), k = ease(z - d);
        return l(l(l(at(a, b, d), at(a, b, d + 1), k), l(at(a, b + 1, d), at(a, b + 1, d + 1), k), j), l(l(at(a + 1, b, d), at(a + 1, b, d + 1), k), l(at(a + 1, b + 1, d), at(a + 1, b + 1, d + 1), k), j), i);
      };
    };
    const o1 = lattice(4), o2 = lattice(8), o3 = lattice(16);
    let i = c;
    for (let z = 0; z < size; z++) for (let y = 0; y < size; y++) for (let x = 0; x < size; x++, i += 2) {
      const u = (x + 0.5) / size, v = (y + 0.5) / size, w = (z + 0.5) / size;
      data[i] = Math.round(255 * clamp01(0.5 + ((o1(u, v, w) + 0.5 * o2(u, v, w) + 0.25 * o3(u, v, w)) / 1.75 - 0.5) * 2.1));
    }
  }
  const t = new THREE.Data3DTexture(data, size, size, size);
  t.format = THREE.RGFormat; t.type = THREE.UnsignedByteType; t.minFilter = t.magFilter = THREE.LinearFilter;
  t.wrapS = t.wrapT = t.wrapR = THREE.RepeatWrapping; t.unpackAlignment = 1; t.needsUpdate = true;
  return t;
}

const COMMON = /* glsl */ `
  // the header's zone stays dark: v = 1 − y/1920
  float head(float v) { return 1.0 - 0.94 * smoothstep(0.725, 0.79, v); }
  // a black body, held inside the film's warm range: ember → signal → amber → pale amber
  vec3 heat(float T) {
    vec3 c = mix(vec3(0.20, 0.018, 0.003), vec3(0.80, 0.115, 0.014), smoothstep(0.0, 0.3, T));
    c = mix(c, vec3(1.12, 0.33, 0.045), smoothstep(0.25, 0.55, T));
    c = mix(c, vec3(1.45, 0.72, 0.16), smoothstep(0.5, 0.78, T));
    return mix(c, vec3(1.9, 1.32, 0.52), smoothstep(0.76, 1.0, T));
  }`;

/** The slices of a box (uC its centre, uB its half sizes, in the group's frame), from the farthest to the nearest. */
function sliced(count, uniforms, field) {
  const g = new THREE.InstancedBufferGeometry(), q = new THREE.PlaneGeometry(2, 2);
  g.index = q.index; g.setAttribute("position", q.attributes.position);
  g.setAttribute("aI", new THREE.InstancedBufferAttribute(Float32Array.from({ length: count }, (_, i) => i), 1)); g.instanceCount = count;
  const m = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms,
    blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, // premultiplied « over »
    vertexShader: /* glsl */ `
      attribute float aI; uniform vec3 uC, uB; uniform float uTime; varying vec3 vP, vEye; varying float vV; varying float vDs;
      void main() {
        mat3 R = transpose(mat3(viewMatrix));
        vec3 r = R[0], u = R[1], f = -R[2];
        float half_ = dot(abs(f), uB), k = (aI + fract(uTime * ${SWEEP.toFixed(1)})) / ${count.toFixed(1)};
        vDs = 2.0 * half_ / ${count.toFixed(1)};
        vec3 origin = modelMatrix[3].xyz;
        vP = uC + f * (half_ * (1.0 - 2.0 * k)) + r * (position.x * dot(abs(r), uB)) + u * (position.y * dot(abs(u), uB));
        vEye = cameraPosition - origin;
        gl_Position = projectionMatrix * viewMatrix * vec4(origin + vP, 1.0);
        vV = gl_Position.y / max(gl_Position.w, 0.001) * 0.5 + 0.5;
      }`,
    fragmentShader: /* glsl */ `
      precision highp float; precision highp sampler3D;
      uniform sampler3D uNoise; uniform vec3 uC, uB; uniform float uTime; varying vec3 vP, vEye; varying float vV; varying float vDs;
      ${COMMON}
      ${field}
      void main() {
        if (any(greaterThan(abs(vP - uC), uB))) discard;
        vec2 d = field(vP); // how much fire · how hot
        if (d.x < 0.002) discard;
        float a = 1.0 - exp(-d.x * vDs);
        a *= head(vV);
        gl_FragColor = vec4(heat(clamp(d.y, 0.0, 1.0)) * a, a * mix(0.3, 0.95, smoothstep(0.05, 0.6, d.y))); // a cool edge lets the room through: no soot round it
      }`,
  });
  const mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false; mesh.renderOrder = 6;
  return mesh;
}

/* ───────────────────────────────────────────── the tree's fire */

const FIRE = /* glsl */ `
  uniform float uBurn, uDie, uRoll; // uRoll: the climax, the fire runs along the hood toward us
  float radiusAt(float y) { return ${f(TREE.r)} * pow(clamp(1.0 - (y - 12.0) / ${f(TREE.h - 10)}, 0.0, 1.0), 0.88) + 2.0; }
  vec2 field(vec3 p) {
    vec3 e = p - vec3(${IGN.map(f).join()});
    // the flames stand over the needles that have caught (plan.js › arrive): they run ahead of the front, upward
    float front = uBurn - length(e.xz) * ${f(SPREAD[0])} - max(e.y, 0.0) * ${f(SPREAD[1] * 0.74)} - max(-e.y - 2.0, 0.0) * mix(0.02, ${f(SPREAD[2])}, smoothstep(0.1, 0.5, uBurn));
    front += 0.22 * smoothstep(0.7, 1.0, uBurn) * smoothstep(110.0, 190.0, p.y); // at the end it stands well over the star
    if (front < -0.1) return vec2(0.0);
    // what leaves the wide boughs rises straight up: the fire is wider than the tree above them, then a plume, then the ceiling
    float R = mix(radiusAt(p.y), radiusAt(p.y - 46.0), 0.62) + 9.0 + 9.0 * uBurn;
    R = mix(R, 31.0 + (70.0 + 48.0 * uRoll) * smoothstep(222.0 - 14.0 * uRoll, 262.0, p.y), smoothstep(150.0, 215.0, p.y));
    float r = length(p.xz) / R;
    if (r > 1.6) return vec2(0.0);
    vec2 to = normalize(vEye.xz + vec2(1e-4));
    float near = smoothstep(-0.25, 0.75, dot(p.xz, to) / R); // the half that stands before the tree lets it be read
    near *= smoothstep(0.12, 0.4, uBurn);
    float t = uTime;
    vec2 w = texture(uNoise, p * vec3(0.0060, 0.0030, 0.0060) - vec3(0.0, t * 0.46, 0.0)).rg - 0.5;
    vec3 q = p; q.xz += w * 40.0; q.y += w.x * 26.0;
    vec2 a = texture(uNoise, q * vec3(0.0125, 0.0036, 0.0125) - vec3(0.0, t * 0.68, 0.3)).rg;
    q.xz += (a - 0.5) * 9.0;
    vec2 b = texture(uNoise, q * vec3(0.0340, 0.0092, 0.0340) - vec3(0.4, t * 2.0, 0.0)).rg;
    float n = a.r * 0.56 + b.r * 0.44;
    // 1 in the heart, 0 at the skin: near it only the strongest licks stand out, as points
    float up = clamp(front / mix(0.05, 0.13, smoothstep(0.03, 0.3, uBurn)), -1.0, 1.0);
    float skin = min(min(up, clamp((1.12 - r) / 0.5, -1.0, 1.0)), clamp((p.y - 13.0) / 22.0, -1.0, 1.0)); // (it stands on the lowest boughs)
    float young = 1.0 - smoothstep(0.08, 0.3, uBurn); // a fire that starts has one body, no holes
    float hold = n + 0.05 * smoothstep(0.35, 0.9, uBurn) + 0.42 * (skin - 1.0) + 0.24 * young * smoothstep(-0.2, 0.9, up) - 0.30 * uDie;
    float close = 1.0 - smoothstep(110.0, 260.0, length(vEye - p)); // from near, finer licks and a crisper edge
    if (close > 0.01) hold += 0.16 * close * (texture(uNoise, q * vec3(0.085, 0.024, 0.085) - vec3(0.7, t * 4.6, 0.2)).r - 0.5);
    float body = smoothstep(0.46, mix(0.525, 0.497, close), hold - (mix(0.05, 0.075, close) + 0.045 * smoothstep(0.5, 1.0, uBurn)) * near);
    if (body < 0.002) return vec2(0.0);
    // folds: the fire is sheets, bright where they turn to us
    float fold = 1.0 - abs(2.0 * b.g - 1.0);
    float T = smoothstep(0.44, 0.74, hold) * (0.30 + 0.92 * fold * fold) + 0.22 * (a.g - 0.5);
    T *= 1.0 - 0.35 * smoothstep(195.0, 262.0, p.y);
    return vec2(body * (0.07 + 0.18 * T) * mix(1.0, 0.36, near), T);
  }`;

/* ───────────────────────────────────────────── the little flame */

const LICK = /* glsl */ `
  uniform float uH, uUp;
  vec2 field(vec3 p) {
    float u = (p.y - uUp) / max(uH, 0.5);
    if (u < 0.0 || u > 1.0) return vec2(0.0);
    float t = uTime, k = 17.0 / max(uH, 6.0);
    vec2 w = texture(uNoise, vec3(0.31, u * 0.13 - t * 0.55, 0.7)).rg - 0.5; // its axis bends, the bend climbs
    vec2 q = p.xz / uH - w * 0.40 * u * u - vec2(0.045 * sin(u * 6.0 - t * 10.0) * u, 0.0);
    vec2 n = texture(uNoise, vec3(q.x * 0.62, u * 0.26 - t * 1.15, q.y * 0.62)).rg - 0.5; // slow folds…
    vec2 m = texture(uNoise, vec3(q.x * 1.7 + 0.4, u * 0.52 - t * 1.9, q.y * 1.7)).rg - 0.5; // …and quick licks
    q.x += (n.g * 0.34 + m.g * 0.10) * u;
    // a drop: closed at its foot, widest low, hollow shoulders, a long point
    float W = 0.255 * pow(max(sin(3.1416 * pow(u, 0.52)), 0.0), 1.25) + 0.002;
    float r = length(q) / W + (n.r * 0.8 + m.r * 1.15) * smoothstep(0.08, 0.7, u);
    float body = (1.0 - smoothstep(0.84, 0.99, r)) * mix(0.35, 1.9, smoothstep(0.2, 0.85, r)); // a flame is a skin round a clear heart: its edge is crisp
    // clear and thin at its foot (the needles are read through it), its light in the middle, amber then ember toward the point
    float T = mix(0.16, 1.02, smoothstep(0.05, 0.42, u)) * (1.0 - 0.50 * smoothstep(0.5, 1.0, u)) * (1.0 - 0.50 * smoothstep(0.45, 1.0, r)) + 0.75 * m.r + 0.10;
    return vec2(body * mix(0.025, 0.38, smoothstep(0.06, 0.42, u)) * k, T);
  }`;

/* ───────────────────────────────────────────── streaks: embers, needles that fly off burning */

function buildEmbers(uTime, uBurn, { seed = 5, n = 150, big = 1 } = {}) {
  const R = rng(seed), g = new THREE.InstancedBufferGeometry(), a = [], b = [];
  g.setAttribute("position", new THREE.Float32BufferAttribute([0, -1, 0, 0, 1, 0, 1, -1, 0, 1, 1, 0], 3)); g.setIndex([0, 2, 1, 1, 2, 3]);
  for (let i = 0; i < n; i++) { a.push(R(), R(), R(), R()); b.push(R(), R(), R(), R() < 0.22 ? 1 : 0); }
  g.setAttribute("aA", new THREE.InstancedBufferAttribute(new Float32Array(a), 4)); g.setAttribute("aB", new THREE.InstancedBufferAttribute(new Float32Array(b), 4)); g.instanceCount = n;
  const m = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { uTime, uBurn },
    vertexShader: /* glsl */ `
      attribute vec4 aA, aB; uniform float uTime, uBurn; varying vec2 v; varying float vK, vV;
      float y0, r0, an;
      vec3 at(float t) {
        float s = 1.0 + aB.w * 0.6, c = 5.0 + 6.0 * aB.y;
        return vec3(sin(an) * r0, y0, cos(an) * r0) + vec3(sin(t * c + aA.x * 20.0) * 7.0 * s * t + (aB.x - 0.5) * 60.0 * t, (95.0 + 110.0 * aA.w) * t * (1.0 - 0.16 * t), cos(t * c * 0.8 + aB.z * 20.0) * 7.0 * s * t + (aB.z - 0.35) * 60.0 * t);
      }
      void main() {
        float life = 0.9 + 1.1 * aA.y, age = fract(uTime / life + aA.x), t = age * life;
        float top = clamp((uBurn + 0.02) / 0.0042, 0.0, 135.0);
        y0 = ${f(IGN[1])} + (aB.x * 1.15 - 0.15) * top; an = mix(-0.51, aA.z * 6.283, smoothstep(0.1, 0.6, uBurn) * 0.9 + 0.1);
        r0 = 62.0 * clamp(1.0 - (y0 - 12.0) / 180.0, 0.05, 1.0) * (0.6 + 0.5 * aB.z);
        vec4 h = projectionMatrix * modelViewMatrix * vec4(at(t), 1.0), l = projectionMatrix * modelViewMatrix * vec4(at(max(t - 0.035 - 0.02 * aB.w, 0.0)), 1.0);
        vK = sin(3.1416 * age) * smoothstep(0.03, 0.35, uBurn) * step(aA.w, 0.25 + 0.75 * uBurn);
        gl_Position = vec4(2.0, 2.0, 2.0, 1.0); v = position.xy; vV = 0.0;
        if (vK < 0.01 || h.w < 8.0 || l.w < 8.0) return;
        vec2 S = vec2(540.0, 960.0), ph = h.xy / h.w * S, pl = l.xy / l.w * S, d = ph - pl; float len = length(d); d = len > 0.4 ? d / len : vec2(0.0, 1.0);
        float w = clamp(mix(0.32, 0.55, aB.w) * ${(960 * big).toFixed(1)} * projectionMatrix[1][1] / h.w, 1.3, ${(5 * big).toFixed(1)});
        vec2 P = mix(pl, ph, position.x) + d * (position.x * 2.0 - 1.0) * w + vec2(-d.y, d.x) * position.y * w;
        gl_Position = vec4(P / S, h.z / h.w, 1.0); vV = P.y / S.y * 0.5 + 0.5;
      }`,
    fragmentShader: `varying vec2 v; varying float vK, vV; ${COMMON} void main() { float c = 1.0 - v.y * v.y; gl_FragColor = vec4(mix(vec3(1.0, 0.2, 0.03), vec3(2.0, 0.95, 0.28), v.x) * c * c * mix(0.2, 1.0, v.x) * vK * head(vV), 1.0); }`,
  });
  const o = new THREE.Mesh(g, m); o.frustumCulled = false; o.renderOrder = 7;
  return o;
}

/* ───────────────────────────────────────────── smoke under the ceiling, vapour over the wet needles */

function buildSmoke(uTime, uNoise) {
  const R = rng(9), n = 22, g = new THREE.InstancedBufferGeometry(), q = new THREE.PlaneGeometry(2, 2), a = [];
  for (let i = 0; i < n; i++) a.push(R(), R(), R(), R());
  g.index = q.index; g.setAttribute("position", q.attributes.position); g.setAttribute("aA", new THREE.InstancedBufferAttribute(new Float32Array(a), 4)); g.instanceCount = n;
  const m = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: { uTime, uNoise, uK: { value: 0 } },
    vertexShader: "attribute vec4 aA; uniform float uTime, uK; varying vec2 v; varying vec3 s; varying float k; void main() { float u = fract(aA.x + uTime * 0.16 * (0.7 + 0.6 * aA.y)), an = aA.z * 6.283; vec4 mv = modelViewMatrix * vec4(sin(an) * (14.0 + 150.0 * u), 226.0 + 26.0 * smoothstep(0.0, 0.25, u) - 8.0 * aA.w, cos(an) * (14.0 + 110.0 * u), 1.0); mv.xy += position.xy * vec2(62.0, 26.0) * (0.45 + 0.9 * u); v = position.xy; s = vec3(aA.yz, aA.w + uTime * 0.05); k = uK * smoothstep(0.0, 0.2, u) * (1.0 - u); gl_Position = projectionMatrix * mv; }",
    fragmentShader: "precision highp sampler3D; uniform sampler3D uNoise; varying vec2 v; varying vec3 s; varying float k; void main() { float n = texture(uNoise, vec3(v * vec2(0.3, 0.16), 0.0) + s).r; float d = 1.0 - smoothstep(0.1, 1.0, length(v) + (n - 0.5) * 0.9); float a = k * d * 0.4; gl_FragColor = vec4(mix(vec3(0.075, 0.068, 0.06), vec3(0.2, 0.085, 0.04), smoothstep(0.2, -0.8, v.y) * n), a); }",
  });
  const o = new THREE.Mesh(g, m); o.frustumCulled = false; o.renderOrder = 5;
  return o;
}

/** Four threads of vapour: ribbons that face us, born one after the other on the licked needles; thin, they waver and fray as they climb. */
function buildSteam(uTime, uNoise) {
  const N = 40, pos = [], idx = [], g = new THREE.InstancedBufferGeometry();
  for (let i = 0; i <= N; i++) pos.push(-1, i / N, 0, 1, i / N, 0);
  for (let i = 0; i < N; i++) idx.push(2 * i, 2 * i + 1, 2 * i + 2, 2 * i + 2, 2 * i + 1, 2 * i + 3);
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx);
  g.setAttribute("aS", new THREE.InstancedBufferAttribute(new Float32Array([-9, 1, 34, 0.1, -3, 4, 47, 2.3, 3.5, 0, 40, 4.1, 9, 3, 29, 5.6]), 4)); g.instanceCount = 4;
  const m = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { uTime, uNoise, uK: { value: 0 } },
    vertexShader: "attribute vec4 aS; uniform float uTime, uK; varying vec2 v; varying float s; void main() { float u = position.y, h = aS.z * (0.35 + 0.65 * uK); vec3 p = vec3(aS.x, aS.y + u * h, 0.0); p.x += u * (3.2 * sin(u * 5.0 - uTime * 2.6 + aS.w * 3.0) + 1.6 * sin(u * 11.0 - uTime * 4.1 + aS.w)); p.z += u * 2.5 * cos(u * 6.0 - uTime * 2.2 + aS.w); vec4 mv = modelViewMatrix * vec4(p, 1.0); mv.x += position.x * mix(0.45, 3.4, u); v = position.xy; s = aS.w; gl_Position = projectionMatrix * mv; }",
    fragmentShader: "precision highp sampler3D; uniform sampler3D uNoise; uniform float uTime, uK; varying vec2 v; varying float s; void main() { float n = texture(uNoise, vec3(v.x * 0.12 + s, v.y * 0.42 - uTime * 0.36, s * 0.7)).r; float c = max(1.0 - v.x * v.x, 0.0); float a = uK * c * c * smoothstep(0.0, 0.08, v.y) * pow(max(1.0 - v.y, 0.0), 1.15) * smoothstep(0.18, 0.75, n + 0.25 * (1.0 - v.y)); gl_FragColor = vec4(vec3(0.74, 0.75, 0.70), a * 0.5); }",
  });
  const o = new THREE.Mesh(g, m); o.position.set(IGN[0], IGN[1] + 5, IGN[2] + 3); o.frustumCulled = false; o.renderOrder = 8;
  return o;
}

export function buildFeu() {
  const sec = new THREE.Group(), vert = new THREE.Group();
  const uTime = { value: 0 }, uBurn = { value: 0 }, uNoise = { value: noiseVolume(64) }, V = () => ({ value: new THREE.Vector3(1, 1, 1) });
  const F = { uTime, uNoise, uBurn, uDie: { value: 0 }, uRoll: { value: 0 }, uC: V(), uB: V() }, L = { uTime, uNoise, uH: { value: 1 }, uUp: { value: 0 }, uC: V(), uB: V() };
  const big = sliced(SLICES, F, FIRE), low = sliced(22, L, LICK), embers = buildEmbers(uTime, uBurn), smoke = buildSmoke(uTime, uNoise), steam = buildSteam(uTime, uNoise);
  low.position.set(IGN[0] - 7, IGN[1] - 1, IGN[2] + 3);
  sec.add(big, embers, smoke); vert.add(low, steam);
  // THE CLIMAX (test bay only): a third lamp behind the burning tree (the corner, the wall, the ceiling), and a second flight of embers
  const FC = lamp(new THREE.Group(), 0xff8c3c, [0, 150, -60], 0), storm = buildEmbers(uTime, uBurn, { seed: 23, n: 260, big: 1.7 });
  sec.add(storm);
  const FA = lamp(new THREE.Group(), 0xff8a3a, [0, 60, 74], 0), FB = lamp(new THREE.Group(), 0xff8c45, [0, 60, 60], 0); // always there: only their place and intensity move
  const side = (_, k, lo, hi) => { F.uC.value.setComponent(k, (lo + hi) / 2); F.uB.value.setComponent(k, (hi - lo) / 2); };
  return {
    sec, vert, lights: [FA, FB, FC],
    A: { front: IGN },
    update(p, time) {
      uTime.value = time;
      const b = Math.min(1, p.burn), die = smooth(1, 2, p.burn);
      uBurn.value = b; F.uDie.value = die;
      const roll = F.uRoll.value = p.set === SET.LABO ? smooth(0.75, 1, b) * (1 - die) : 0;
      big.visible = embers.visible = b > 0.002;
      if (big.visible) { // the box follows the fire: while it is small the slices are thin
        const m = (b + 0.1) / SPREAD[0], w = 98 + 34 * roll;
        side(F, 0, Math.max(-w, IGN[0] - m), Math.min(w, IGN[0] + m)); side(F, 2, Math.max(-w, IGN[2] - m), Math.min(w, IGN[2] + m));
        side(F, 1, Math.max(12, IGN[1] - 2 - (b + 0.1) / mix(0.02, SPREAD[2], smooth(0.1, 0.5, b))), Math.min(262, IGN[1] + (b + 0.1 + 0.22 * smooth(0.7, 1, b)) / (SPREAD[1] * 0.74)));
      }
      storm.visible = p.set === SET.LABO && b > 0.3;
      smoke.material.uniforms.uK.value = smooth(0.55, 0.9, b); smoke.visible = b > 0.55;
      // the little flame: shorter, narrower, then off its needles
      const l = clamp01(p.lick), H = 19 * Math.pow(l, 0.7) * (1 + 0.07 * Math.sin(time * 7.3) + 0.05 * Math.sin(time * 11.9 + 1));
      low.visible = l > 0.004;
      if (low.visible) { L.uH.value = H; L.uUp.value = 7 * (1 - l) * (1 - l); L.uC.value.set(0, L.uUp.value + H / 2, 0); L.uB.value.set(0.6 * H, H / 2, 0.6 * H); }
      steam.visible = p.steam > 0.002 && p.set !== SET.AIGUILLE; steam.material.uniforms.uK.value = p.steam;
    },
    /** The fire is the lamp: FA before the tree, FB behind it (the wall, the ceiling) — or, in the test bay and at the neighbour's, on the little flame. */
    light(p, time) {
      const b = Math.min(1, p.burn), dim = 1 - 0.8 * smooth(1, 2, p.burn), on = sec.visible ? dim : 0, x = sec.position.x, z = sec.position.z;
      const beat = 1 + 0.07 * Math.sin(time * 5.1) + 0.05 * Math.sin(time * 8.3 + 1) + 0.03 * Math.sin(time * 13.7 + 2), sway = Math.sin(time * 3.7) + 0.6 * Math.sin(time * 6.1 + 2);
      FA.position.set(x + mix(IGN[0], 0, b) + 5 * sway, mix(58, 112, b) + 4 * Math.sin(time * 4.3), z + mix(88, 122, b));
      FA.intensity = on * (7000 * smooth(0, 0.2, b) + 9000 * smooth(0.2, 1, b)) * beat;
      const lab = sec.visible && vert.visible ? smooth(0.22, 0.85, b) : 0; // both trees: the test
      FA.intensity *= 1 + lab * mix(1.6, -0.75, smooth(1.2, 1.8, p.burn)); // eaten away, the tree stands black before its own glow
      FC.position.set(x + 6 * sway, mix(90, 172, b), z - 48); FC.intensity = lab * mix(1, 0.55, smooth(1, 2, p.burn)) * 30000 * beat;
      if (vert.visible) { FB.position.set(vert.position.x + IGN[0], IGN[1] + 12, vert.position.z + IGN[2] + 26); FB.intensity = 1500 * (1 + 0.9 * lab) * p.lick * beat; }
      else { FB.position.set(x + mix(IGN[0], 0, b) - 6 * sway, mix(70, 165, b), z - 72); FB.intensity = on * 15000 * smooth(0.05, 0.9, b) * beat; }
    },
  };
}
