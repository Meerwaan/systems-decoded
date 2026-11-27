// DOSSIER 059 — Canon à neige : THE PLUME, in the piste's frame (plan.js: plumeAt, plumeR, LAND). The drops the fan
// throws downhill — dark water near the ring, white where they have frozen — the hero drop and its close-up (vapour,
// ice), the drop that stays water and splashes on the grass, the beads of « 1 g / 7 g », the comment's two piles.
// The brief: docs/059-decors.md « gerbe.js ». Journal: docs/journal/059-gerbe.md.
//
// buildGerbe() → { group, A, update(P, time, px) }
//   group   added to the piste set by world.js (plan.js coordinates), never moved; hidden on the bench
//   A       anchors (Object3D): drop (the hero drop, where it is now), splash (where the water drop lands),
//           land (the middle of where the plume falls), beads (the row of beads), grains, flakes (the two piles' tops)
//   update  sixteen times a frame, no allocation; P plain numbers (world.js hands them over):
//     spray   0 nothing → 1 the front runs from plumeAt(NEAR) to the ground, the plume full → 2 the void leaves the ring
//             and chases the last drops down (2 ≡ 0). Drops ride the curve in time (seeded phases): nothing pops.
//     frozen  1 the drops whiten along their flight and fall as snow · 0 they stay dark and fall as rain (signal streaks
//             under the plume) · in between, the share that stays water
//     nucl    the nucleators' seeds (model.js `nucl` × water × valves): tiny white grains in the first metres
//     fan     the fan's speed: how far the plume throws (it droops and shortens as the fan winds down)
//     hero    the hero drop shown (0–1) · flight its place, plumeAt(flight) + DROP.off · vapor its vapour torn off toward
//             the dry air · ice its ice, skin → core (scale model: DROP.r ≈ 3 cm, never a size shown)
//     splash  the drop that stays water: 0 in the plume → 0.8 on the grass at SPLASH → 1 its splash spread (signal)
//     beads   « 1 g / 7 g » beside the hero drop: 0 none → 0.5 eight water beads in a row → 1 the first leaves as vapour
//             (it rises and thins away, toward the dry air), the seven others whiten one after the other
//     piles   the comment's two piles at PILES: round grains (the cannon's) | branched flakes (the sky's) (0–1)
//     fog     the fog bank (piste.js draws it): the plume's far end melts into it
//
// THE TRAP OF THIS FILE (029/pente.js said it first): a cloud of points that fly scintillates. So everything that flies
// is a STREAK — the line it covers while the shutter is open (stage.js: half a frame), never shorter than 6 px, never
// thinner than 2 px (thinner, it pales instead) — and everything that flies is computed in the vertex shader from
// `time` and a seed: no loop over the drops on the CPU, nothing allocated per call. Each drop rides τ = fract(phase +
// time·RATE) along the curve: `fan` never touches RATE (τ would jump), it folds the curve instead. Every pow / sqrt /
// division in a shader is bounded. What emits stays under 3 (the plume's core: ≈ 1.5).
import * as THREE from "three";
import { BRAND } from "@kit/brand.js";
import { rng } from "@kit/rng.js";
import { solid, mergeGeometries } from "@kit/build3d.js";
import { DEG, SLOPE, groundAt, MOUTH, plumeAt, plumeR, NEAR, DROP, SPLASH, BEADS, PILES, LAND, FOG } from "./plan.js";

const INK = new THREE.Color(BRAND.ink);
const SIG = new THREE.Color(BRAND.signal);
const RES = new THREE.Vector2(BRAND.W, BRAND.H);
const TAN = Math.tan(SLOPE * DEG);

/** τ per second: a drop's flight from the ring to the ground takes 1 / RATE = 4 s. */
const RATE = 0.25;
/** The stretch a streak covers: the shutter (stage.js: 0.5 of a frame at 30 fps). */
const DT = 0.5 / 30;

// the plume's curve, rebuilt from plan.js (P1 is not exported: plumeAt(0.5) gives it back exactly)
const MID = plumeAt(0.5);
const P0 = new THREE.Vector3(...MOUTH);
const P1 = new THREE.Vector3(2 * MID[0] - 0.5 * (MOUTH[0] + LAND[0]), 2 * MID[1] - 0.5 * (MOUTH[1] + LAND[1]), 2 * MID[2] - 0.5 * (MOUTH[2] + LAND[2]));
const P2 = new THREE.Vector3(...LAND);
const R0 = plumeR(0);
const R1 = plumeR(1) - R0;
const REXP = Math.log(Math.max(1e-3, (plumeR(0.5) - R0) / R1)) / Math.log(0.5);
/** Where the plume falls when the fan has stopped: at the tower's foot, under the ring. */
const SHORT = new THREE.Vector3(MOUTH[0] - 240, groundAt(MOUTH[0] - 240), 0);

/** plumeAt without allocating: into `out` (a 3-array). */
function curveInto(out, u) {
  const a = (1 - u) * (1 - u), b = 2 * u * (1 - u), c = u * u;
  out[0] = a * P0.x + b * P1.x + c * P2.x;
  out[1] = a * P0.y + b * P1.y + c * P2.y;
  out[2] = a * P0.z + b * P1.z + c * P2.z;
  return out;
}
/** Its tangent (unit), into `out`. */
function tangentInto(out, u) {
  const x = 2 * (1 - u) * (P1.x - P0.x) + 2 * u * (P2.x - P1.x);
  const y = 2 * (1 - u) * (P1.y - P0.y) + 2 * u * (P2.y - P1.y);
  const l = Math.max(1e-3, Math.hypot(x, y));
  out[0] = x / l;
  out[1] = y / l;
  out[2] = 0;
  return out;
}
const sstep = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
const clamp01 = (x) => Math.min(1, Math.max(0, x));

/* ───────────────────────────────────────────────────────────── shaders */

const COMMON = /* glsl */ `
  uniform vec3 uP0, uC1, uC2, uDrop, uInk, uSig;
  uniform float uTime, uRate, uDt, uR0, uR1, uRexp, uRk, uNear, uFront, uTail, uFrozen, uFogX, uClear, uPx;
  uniform vec2 uRes;
  vec3 bez(float u) { float a = (1.0 - u) * (1.0 - u), b = 2.0 * u * (1.0 - u), c = u * u; return a * uP0 + b * uC1 + c * uC2; }
  vec3 bezT(float u) { vec3 d = 2.0 * (1.0 - u) * (uC1 - uP0) + 2.0 * u * (uC2 - uC1); return d / max(length(d), 1e-3); }
  float radius(float u) { return (uR0 + uR1 * pow(clamp(u, 0.0, 1.0), uRexp)) * uRk; }
  // fast out of the ring, slow where it lands
  float warp(float tau) { float w = 0.4 * tau + 0.6 * (1.0 - (1.0 - tau) * (1.0 - tau)); return uNear + (1.0 - uNear) * w; }
  // the spray's front and its tail (the void after the water is cut), soft
  float gate(float tau) { return (1.0 - smoothstep(uFront - 0.05, uFront, tau)) * smoothstep(uTail, uTail + 0.05, tau); }
  // inside the fog bank (x under its front) the plume melts into it
  float fogged(float x) { return mix(0.12, 1.0, smoothstep(uFogX - 500.0, uFogX + 250.0, x)); }
  // close to the hero drop, seen from close, the plume makes room (its companions fly with it instead)
  float cleared(vec3 p) {
    float close = 1.0 - smoothstep(350.0, 1100.0, distance(cameraPosition, uDrop));
    return 1.0 - uClear * close * (1.0 - smoothstep(70.0, 260.0, distance(p, uDrop)));
  }
  // a quad stretched from a to b on screen, in pixels: never shorter than minLen, round-ended
  vec4 streak(vec4 a, vec4 b, float wide, float minLen) {
    vec2 h = uRes * 0.5;
    vec2 sa = a.xy / a.w * h, sb = b.xy / b.w * h;
    vec2 run = sb - sa;
    float len = length(run);
    vec2 dir = len > 1e-3 ? run / len : vec2(0.0, 1.0); // seen end-on it has no direction: never divide by its length
    float grow = max(0.0, minLen - len) * 0.5 + wide * 0.5;
    bool head = position.x > 0.0;
    vec4 c = head ? b : a;
    vec2 s = (head ? sb + dir * grow : sa - dir * grow) + vec2(-dir.y, dir.x) * position.y * wide * 0.5;
    return vec4(s / h * c.w, c.z, c.w);
  }
`;
const HIDE = "gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return;";

const STREAK_FRAG = /* glsl */ `
  varying vec2 vQ; varying vec4 vC;
  void main() {
    float e = 1.0 - vQ.y * vQ.y;
    float along = mix(0.3, 1.0, 0.5 + 0.5 * vQ.x); // bright head, fading tail
    vec4 c = vC * e * along;
    if (c.a + c.r + c.g < 0.002) discard;
    gl_FragColor = c;
  }`;

// the drops of the plume (uMode 0) and the nucleators' seeds (uMode 1)
const DROPS_VERT = /* glsl */ `
  ${COMMON}
  attribute vec4 aSeed; // τ phase · θ round the axis · radial (0–1) · freeze threshold
  attribute vec4 aMore; // whitening lag · width · · ·
  uniform float uMode, uW, uNucl;
  varying vec2 vQ; varying vec4 vC;
  float uOf(float tau) { return uMode < 0.5 ? warp(tau) : uNear + 0.15 * tau; }
  vec3 at(float tau) {
    float u = uOf(tau);
    float R = radius(u);
    float r;
    if (uMode < 0.5) r = mix(uR0 * uRk * (0.9 + 0.1 * aSeed.z), R * 0.85 * aSeed.z, smoothstep(0.0, 0.22, u)); // from the ring's nozzles, filling the cone
    else r = mix(uR0 * uRk, R * 0.55 * (0.35 + 0.65 * aSeed.z), smoothstep(0.0, 1.0, tau)); //                     from the lower ring, drawn inward
    vec3 T = bezT(u);
    vec3 up = normalize(cross(T, vec3(0.0, 0.0, 1.0)));
    return bez(u) + r * (cos(aSeed.y) * up + sin(aSeed.y) * vec3(0.0, 0.0, 1.0));
  }
  void main() {
    vQ = position.xy;
    vC = vec4(0.0);
    float rate = uMode < 0.5 ? uRate : uRate * 2.0;
    float tau = fract(aSeed.x + uTime * rate);
    float g = uMode < 0.5 ? gate(tau) : gate(0.08 * tau) * uNucl;
    if (g < 0.002) { ${HIDE} }
    vec3 b = at(tau), a = at(max(0.0, tau - rate * uDt));
    vec4 cb = projectionMatrix * modelViewMatrix * vec4(b, 1.0);
    vec4 ca = projectionMatrix * modelViewMatrix * vec4(a, 1.0);
    if (cb.w < 8.0 || ca.w < 8.0) { ${HIDE} }
    float truePx = uW * (0.7 + 0.6 * aMore.y) * uPx / cb.w;
    float u = uOf(tau);
    float life = smoothstep(0.0, 0.02, tau) * (1.0 - smoothstep(uMode < 0.5 ? 0.9 : 0.7, 1.0, tau));
    float k = g * life * clamp(truePx / 2.0, 0.22, 1.0) * smoothstep(30.0, 140.0, cb.w) * fogged(b.x) * cleared(b);
    k *= (0.5 + 0.5 * clamp(uRk * 1.667 - 0.667, 0.0, 1.0)) * (1.0 - smoothstep(9.0, 22.0, truePx)); // a weaker fan, a thinner jet; a drop as wide as a finger in front of the lens is a veil
    if (k < 0.002) { ${HIDE} }
    gl_Position = streak(ca, cb, max(2.0, truePx), 6.0);
    vec3 col; float add;
    if (uMode < 0.5) {
      float ice = 1.0 - smoothstep(uFrozen - 0.06, uFrozen + 0.06, aSeed.w); // this drop freezes, or stays water
      float white = ice * smoothstep(0.04 + 0.1 * aMore.x, 0.26 + 0.22 * aMore.x, u);
      float wet = (1.0 - ice) * smoothstep(0.1, 0.5, u);
      col = mix(uInk * 0.03, uInk * 1.1, white);
      col = mix(col, uSig * 0.42, wet); // the water that will not freeze: dark, then the threat's colour
      add = max(0.62 * white, 0.35 * wet); // the white ones add light, the dark ones hide what is behind them
    } else {
      col = uInk * 1.45;
      add = 0.7;
    }
    vC = vec4(col * k * 0.85, k * 0.85 * (1.0 - add));
  }`;

// the plume's body: soft puffs riding the same curve — the white mass, the halo of the first frame
const MIST_VERT = /* glsl */ `
  ${COMMON}
  attribute vec4 aSeed; // τ phase · θ · radial · freeze threshold
  attribute vec4 aMore; // roll · size · · ·
  uniform float uMist;
  varying vec2 vQ; varying vec4 vC;
  void main() {
    vQ = position.xy;
    vC = vec4(0.0);
    float tau = fract(aSeed.x + uTime * uRate);
    float g = gate(tau);
    if (g < 0.002) { ${HIDE} }
    float u = warp(tau);
    float R = radius(u);
    vec3 T = bezT(u);
    vec3 up = normalize(cross(T, vec3(0.0, 0.0, 1.0)));
    float th = aSeed.y + uTime * 0.25 * (aMore.x - 0.5); // it rolls, slowly, round the axis
    float r = mix(uR0 * uRk * 0.85, R * 0.6 * aSeed.z, smoothstep(0.0, 0.3, u));
    vec3 p = bez(u) + r * (cos(th) * up + sin(th) * vec3(0.0, 0.0, 1.0));
    p.y -= 0.15 * R * smoothstep(0.45, 1.0, u); // the cloud sags as it slows
    float size = mix(0.35, 0.65, aMore.y) * mix(uR0 * uRk * 1.1, R * 1.05, smoothstep(0.0, 0.45, u));
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    float depth = -mv.z;
    mv.xy += position.xy * size;
    gl_Position = projectionMatrix * mv;
    float ice = 1.0 - smoothstep(uFrozen - 0.08, uFrozen + 0.08, aSeed.w);
    float white = ice * smoothstep(0.05, 0.42, u);
    float wet = (1.0 - ice) * smoothstep(0.2, 0.7, u);
    // never a veil over the lens: a puff wider than its distance fades
    float k = uMist * g * smoothstep(0.0, 0.04, tau) * (1.0 - smoothstep(0.8, 1.0, tau)) * smoothstep(size * 0.6, size * 1.8 + 60.0, depth) * fogged(p.x) * cleared(p);
    // seen from close to the hero drop, nothing of the cloud stands between it and the lens
    float dd = -(modelViewMatrix * vec4(uDrop, 1.0)).z;
    float close = 1.0 - smoothstep(350.0, 1100.0, distance(cameraPosition, uDrop));
    k *= 1.0 - uClear * close * (1.0 - smoothstep(dd + 40.0, dd + 40.0 + size * 1.2, depth));
    // seen along its axis the cloud stacks thirty metres of puffs: each one thins so that the plume keeps its grain
    float across = length(cross(T, normalize(p - cameraPosition)));
    k *= mix(0.2, 1.0, across * across);
    k *= 1.0 - smoothstep(650.0, 1500.0, size * uPx / max(depth, 1.0)); // a puff wider than the picture is a veil, never a cloud
    vec3 col = mix(uInk * 0.02, uInk, white);
    float dens = k * (0.35 + 0.65 * smoothstep(0.0, 1.0, uRk * 1.667 - 0.667)) * mix(0.12, 0.03, white) * (1.0 - 0.5 * wet) * (1.0 - 0.6 * smoothstep(0.55, 1.0, u)); // it thins as its snow falls out
    vC = vec4(col * dens, dens * mix(1.0, 0.4, white));
  }`;
const MIST_FRAG = /* glsl */ `
  varying vec2 vQ; varying vec4 vC;
  void main() {
    float r2 = dot(vQ, vQ);
    if (r2 > 1.0) discard;
    float f = exp(-3.2 * r2) * (1.0 - r2);
    gl_FragColor = vC * f;
  }`;

// what falls out of the plume: snow (uKind 0, slow, ink, wavering) or rain (uKind 1, fast, signal, straight)
const FALL_VERT = /* glsl */ `
  ${COMMON}
  attribute vec3 aTop;  // where it leaves the plume (fan at full speed)
  attribute vec4 aFall; // phase · fall duration (s) · source τ · share threshold
  attribute vec4 aMore; // waver phase · drift (cm/s) · width · ·
  uniform float uKind, uShare, uW, uTan, uFall;
  varying vec2 vQ; varying vec4 vC;
  vec3 fallPos(float f) {
    float t = f * aFall.y;
    vec3 p = aTop;
    p.x -= aMore.y * t;
    if (uKind < 0.5) {
      p.x += sin(t * 1.9 + aMore.x * 6.2832) * 7.0;
      p.z += cos(t * 1.4 + aMore.x * 6.2832) * 7.0;
    }
    p.y = mix(aTop.y, p.x * uTan + 2.0, f);
    return p;
  }
  void main() {
    vQ = position.xy;
    vC = vec4(0.0);
    float share = 1.0 - smoothstep(uShare - 0.06, uShare + 0.06, aFall.w);
    float src = aFall.z;
    float g = uFall * share * (1.0 - smoothstep(uFront - 0.08, uFront, src + 0.04)) * smoothstep(uTail - 0.32, uTail - 0.06, src);
    if (g < 0.002) { ${HIDE} }
    float f = fract(aFall.x + uTime / aFall.y);
    vec3 b = fallPos(f), a = fallPos(max(0.0, f - uDt / aFall.y));
    vec4 cb = projectionMatrix * modelViewMatrix * vec4(b, 1.0);
    vec4 ca = projectionMatrix * modelViewMatrix * vec4(a, 1.0);
    if (cb.w < 8.0 || ca.w < 8.0) { ${HIDE} }
    float truePx = uW * aMore.z * uPx / cb.w;
    float k = g * smoothstep(0.0, 0.08, f) * (1.0 - smoothstep(0.88, 1.0, f)) * clamp(truePx / 2.0, 0.25, 1.0) * smoothstep(25.0, 120.0, cb.w) * fogged(b.x);
    k *= 1.0 - smoothstep(6.0, 16.0, truePx); // through a long lens, the flakes just in front would be a veil
    if (k < 0.002) { ${HIDE} }
    gl_Position = streak(ca, cb, max(2.0, truePx), uKind < 0.5 ? 5.0 : 16.0);
    vec3 col = uKind < 0.5 ? uInk * 0.95 : uSig * 1.15;
    vC = vec4(col * k * 0.9, k * 0.9 * (uKind < 0.5 ? 0.45 : 0.3));
  }`;

// the drops seen from close (hero, companions, beads, the drop that stays water, its splash): a sphere traced in the
// fragment shader — dark glossy water at the core, white ice growing from the skin, seen through as a shell
const BALL_VERT = /* glsl */ `
  attribute vec4 aProps; // ice · alpha · signal tint · 1 a companion (fades when the camera is far from the hero drop), −1 the hero
  uniform vec3 uDrop;
  varying vec3 vP, vC; varying float vR, vIce, vA, vTint, vHero;
  void main() {
    mat4 m = modelMatrix * instanceMatrix;
    vR = length((m * vec4(1.0, 0.0, 0.0, 0.0)).xyz);
    vec4 wc = m * vec4(0.0, 0.0, 0.0, 1.0);
    vC = (viewMatrix * wc).xyz;
    vec4 mv = viewMatrix * m * vec4(position, 1.0);
    vP = mv.xyz;
    vIce = aProps.x;
    vTint = aProps.z;
    vHero = aProps.w < -0.5 ? 1.0 : 0.0;
    float far = aProps.w > 0.5 ? 1.0 - smoothstep(420.0, 1100.0, distance(cameraPosition, uDrop)) : 1.0;
    vA = aProps.y * far;
    gl_Position = projectionMatrix * mv;
  }`;
const BALL_FRAG = /* glsl */ `
  uniform vec3 uKey, uInk, uSig;
  varying vec3 vP, vC; varying float vR, vIce, vA, vTint, vHero;
  vec3 waterAt(vec3 n, vec3 rd, vec3 key, float tint) {
    float fr = pow(clamp(1.0 + dot(rd, n), 0.0, 1.0), 2.2);
    float l = clamp(dot(n, key), 0.0, 1.0);
    return mix(uInk * (0.012 + 0.035 * l + 0.5 * fr), uSig * (0.3 + 0.45 * l + 0.7 * fr), tint);
  }
  void main() {
    if (vA < 0.003 || vR < 1e-3) discard;
    vec3 rd = normalize(vP);
    float bq = dot(rd, vC);
    float h = bq * bq - (dot(vC, vC) - vR * vR);
    if (h <= 0.0) discard;
    float t0 = bq - sqrt(h);
    vec3 key = normalize((viewMatrix * vec4(uKey, 0.0)).xyz);
    float ice = clamp(vIce, 0.0, 1.0);
    vec3 p = rd * t0 - vC; // where the ray enters, from the centre
    vec3 n = p / vR;
    // THE HERO DROP IS CUT OPEN as its ice sets in: a corner taken out of it (an eighth at most, its point toward the
    // lens), and on its three faces the section — the white shell of ice, the dark water still inside, the freezing
    // front in needles between them. The knife goes in with the ice: at 0 nothing is cut, from 0.15 the eighth is out.
    float open = smoothstep(0.0, 0.15, ice) * vHero;
    if (open > 0.01) {
      vec3 dv = normalize(-vC + vec3(0.25, 0.3, 0.0) * length(vC)); // the corner points at the lens, a little up and right
      vec3 ea = normalize(vec3(0.0, 1.0, 0.0) - dv * dv.y);
      vec3 eb = cross(dv, ea);
      vec3 e0 = dv * 0.57735 + 0.8165 * ea;
      vec3 e1 = dv * 0.57735 + 0.8165 * (-0.5 * ea + 0.866 * eb);
      vec3 e2 = dv * 0.57735 + 0.8165 * (-0.5 * ea - 0.866 * eb);
      float c = (1.0 - open) * vR * 0.57735;
      if (dot(p, e0) > c && dot(p, e1) > c && dot(p, e2) > c) {
        float te = 1e9;
        vec3 fn = e0;
        float r0 = dot(rd, e0), r1 = dot(rd, e1), r2 = dot(rd, e2);
        if (r0 < -1e-6) { float t = (c + dot(vC, e0)) / r0; if (t > t0 && t < te) { te = t; fn = e0; } }
        if (r1 < -1e-6) { float t = (c + dot(vC, e1)) / r1; if (t > t0 && t < te) { te = t; fn = e1; } }
        if (r2 < -1e-6) { float t = (c + dot(vC, e2)) / r2; if (t > t0 && t < te) { te = t; fn = e2; } }
        vec3 pe = rd * te - vC;
        float r = length(pe);
        if (te > 1e8 || r > vR) discard; // through the notch: nothing there
        float lf = clamp(dot(fn, key), 0.0, 1.0) * 0.65 + 0.35;
        vec3 q = pe - fn * dot(pe, fn);
        float ang = atan(dot(q, cross(fn, dv)), dot(q, dv) + 1e-4);
        float ri = vR * (1.0 - ice) * (1.0 + ice * (1.0 - ice) * (0.22 * sin(ang * 13.0 + 1.7) + 0.12 * sin(ang * 29.0 + 0.3)));
        float needles = 0.86 + 0.14 * sin(ang * 46.0 + r / vR * 9.0);
        vec3 shell = uInk * (0.3 + 0.62 * lf) * needles;
        vec3 core = mix(uInk * (0.025 + 0.06 * lf), uSig * (0.25 + 0.35 * lf), vTint);
        vec3 col = mix(core, shell, smoothstep(ri - 0.05 * vR, ri + 0.05 * vR, r));
        col = mix(col, uInk * 0.95, smoothstep(0.92 * vR, vR, r) * 0.5); // the lip of the cut catches the light
        gl_FragColor = vec4(col * vA, vA);
        return;
      }
    }
    // the outer skin: dark glossy water, whitening as it freezes
    float lam = clamp(dot(n, key), 0.0, 1.0);
    float rim = pow(clamp(1.0 + dot(rd, n), 0.0, 1.0), 3.0);
    vec3 frost = uInk * (0.2 + 0.58 * lam + 0.28 * rim);
    vec3 col = mix(waterAt(n, rd, key, vTint), frost, smoothstep(0.0, 0.3, ice));
    float glint = pow(clamp(dot(reflect(rd, n), key), 0.0, 1.0), mix(60.0, 25.0, ice));
    col += uInk * glint * mix(2.4, 0.5, ice);
    gl_FragColor = vec4(col * vA, vA);
  }`;

// the vapour torn off the hero drop (and off the first bead): fine strands, a pulse running out along each
const VAPOR_VERT = /* glsl */ `
  attribute float aS, aSide, aEmit; attribute vec4 aSeed;
  uniform vec3 uHC, uBC, uHT; uniform float uHR, uBR, uHV, uBV, uTime, uPx;
  varying float vA, vX;
  vec3 strand(float s, vec3 C, float R, vec3 wind, vec3 n, vec3 side) {
    float L = R * mix(4.5, 7.5, aSeed.z);
    float curl = sin(s * 5.0 + aSeed.w * 6.2832 - uTime * 1.1) * R * 0.6 * s;
    return C + n * R * (1.02 + 0.7 * s) + wind * L * s * (0.55 + 0.45 * s) + side * curl;
  }
  void main() {
    bool hero = aEmit < 0.5;
    vec3 C = hero ? uHC : uBC;
    float R = hero ? uHR : uBR;
    float amt = hero ? uHV : uBV;
    vec3 wind = hero ? -uHT : vec3(0.0, 1.0, 0.0);
    float ct = aSeed.x * 2.0 - 1.0;
    float st = sqrt(max(0.0, 1.0 - ct * ct));
    float ph = aSeed.y * 6.2832;
    vec3 n = normalize(vec3(st * cos(ph), ct, st * sin(ph)) + wind * 0.9 + vec3(0.0, 1e-3, 0.0));
    vec3 side = cross(n, wind);
    side = side / max(length(side), 1e-3);
    float s = aS;
    float s2 = s < 0.97 ? s + 0.03 : s - 0.03;
    vec4 mp = modelViewMatrix * vec4(strand(s, C, R, wind, n, side), 1.0);
    vec4 mq = modelViewMatrix * vec4(strand(s2, C, R, wind, n, side), 1.0);
    vec3 d = (mq.xyz - mp.xyz) * (s < 0.97 ? 1.0 : -1.0);
    d = d / max(length(d), 1e-4);
    vec3 off = cross(d, normalize(mp.xyz));
    off = off / max(length(off), 1e-4);
    float w = R * 0.05 * (1.0 + 2.5 * s);
    float wpx = w * uPx / max(-mp.z, 1.0);
    float grow = max(1.0, 2.0 / max(wpx, 1e-3)); // never under 2 px: thinner, it pales
    mp.xyz += off * aSide * w * grow;
    gl_Position = projectionMatrix * mp;
    vX = aSide;
    float flow = 0.5 + 0.5 * sin(s * 15.0 - uTime * 4.0 + aSeed.w * 6.2832); // the pulse runs outward: it is leaving
    vA = amt * 0.55 * pow(1.0 - s, 1.3) * smoothstep(0.0, 0.08, s) * (0.35 + 0.65 * flow) / grow;
  }`;
const VAPOR_FRAG = /* glsl */ `
  uniform vec3 uInk;
  varying float vA, vX;
  void main() {
    float a = vA * (1.0 - vX * vX);
    if (a < 0.002) discard;
    gl_FragColor = vec4(uInk * a, 1.0); // additive: (src alpha, one)
  }`;

// the stain of the drop that stays water, on the grass: a wet patch spreading, a ring running out (signal)
const STAIN_VERT = /* glsl */ `
  varying vec2 vP;
  void main() { vP = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;
const STAIN_FRAG = /* glsl */ `
  uniform vec3 uSig; uniform float uRad, uRing, uRingA;
  varying vec2 vP;
  void main() {
    float r = length(vP);
    float ang = atan(vP.y, vP.x + 1e-4);
    float edge = uRad * (1.0 + 0.07 * sin(ang * 5.0 + 1.3) + 0.05 * sin(ang * 11.0 + 0.4) + 0.03 * sin(ang * 23.0 + 2.1));
    float stain = (1.0 - smoothstep(edge - 3.0, edge, r)) * step(0.01, uRad) * (0.75 + 0.25 * smoothstep(0.0, edge, r));
    float ring = exp(-pow((r - uRing) / 1.4, 2.0)) * uRingA;
    float a = stain * 0.5 + ring * 0.2;
    if (a < 0.002) discard;
    gl_FragColor = vec4(uSig * (stain * 0.16 + ring * 0.45), a); // wet grass: dark, tinted — the ring and the droplets do the talking
  }`;

/* ───────────────────────────────────────────────────────────── geometry helpers */

function quads(n) {
  const geo = new THREE.InstancedBufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3));
  geo.setIndex([0, 1, 2, 0, 2, 3]);
  geo.instanceCount = n;
  return geo;
}
const PREMUL = { transparent: true, depthWrite: false, blending: THREE.NormalBlending, premultipliedAlpha: true, side: THREE.DoubleSide };

/** A snowflake, scale model: six arms with their side branches, in the xz plane (≈ 9.5 cm across). */
function flakeGeometry() {
  const parts = [];
  const m = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const bar = (len, w, from, ang) => {
    const g = new THREE.BoxGeometry(len, 0.32, w);
    const dx = Math.cos(ang), dz = Math.sin(ang);
    q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), -ang);
    m.compose(new THREE.Vector3(from[0] + dx * len * 0.5, 0, from[1] + dz * len * 0.5), q, new THREE.Vector3(1, 1, 1));
    g.applyMatrix4(m);
    parts.push(g);
  };
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3;
    bar(4.7, 0.55, [0, 0], a);
    for (const [at, len] of [[1.9, 1.7], [3.2, 1.2]]) {
      const p = [Math.cos(a) * at, Math.sin(a) * at];
      bar(len, 0.42, p, a + Math.PI / 3);
      bar(len, 0.42, p, a - Math.PI / 3);
    }
  }
  const hub = new THREE.CylinderGeometry(1.05, 1.05, 0.36, 6);
  parts.push(hub);
  return mergeGeometries(parts.map((g) => g.toNonIndexed()));
}

/* ───────────────────────────────────────────────────────────── the plume */

export function buildGerbe() {
  const group = new THREE.Group();
  const A = {};
  const anchor = (name, pos) => {
    const o = new THREE.Object3D();
    o.position.set(...pos);
    group.add(o);
    A[name] = o;
    return o;
  };
  const rand = rng(59);

  // the numbers every plume shader reads: one set of {value} objects, shared
  const U = {
    uP0: { value: P0.clone() }, uC1: { value: P1.clone() }, uC2: { value: P2.clone() }, uDrop: { value: new THREE.Vector3() },
    uInk: { value: INK.clone() }, uSig: { value: SIG.clone() }, uTime: { value: 0 }, uRate: { value: RATE }, uDt: { value: DT },
    uR0: { value: R0 }, uR1: { value: R1 }, uRexp: { value: REXP }, uRk: { value: 1 }, uNear: { value: NEAR },
    uFront: { value: 1.1 }, uTail: { value: -1 }, uFrozen: { value: 1 }, uFogX: { value: FOG.from }, uClear: { value: 0 },
    uPx: { value: 2000 }, uRes: { value: RES },
  };

  /* the drops, in streaks */
  const fillDrops = (n, nucl) => {
    const geo = quads(n);
    const seed = new Float32Array(n * 4);
    const more = new Float32Array(n * 4);
    for (let i = 0; i < n; i++) {
      const th = nucl ? ((120 + 120 * rand()) * DEG) : rand() * Math.PI * 2;
      seed.set([(i + rand()) / n, th, Math.pow(rand(), 0.75), rand()], i * 4);
      more.set([rand(), rand(), rand(), rand()], i * 4);
    }
    geo.setAttribute("aSeed", new THREE.InstancedBufferAttribute(seed, 4));
    geo.setAttribute("aMore", new THREE.InstancedBufferAttribute(more, 4));
    return geo;
  };
  const dropsMat = new THREE.ShaderMaterial({
    ...PREMUL,
    uniforms: { ...U, uMode: { value: 0 }, uW: { value: 1.6 }, uNucl: { value: 0 } },
    vertexShader: DROPS_VERT,
    fragmentShader: STREAK_FRAG,
  });
  const drops = new THREE.Mesh(fillDrops(9000, false), dropsMat);
  const nuclMat = new THREE.ShaderMaterial({
    ...PREMUL,
    uniforms: { ...U, uMode: { value: 1 }, uW: { value: 0.75 }, uNucl: { value: 1 } },
    vertexShader: DROPS_VERT,
    fragmentShader: STREAK_FRAG,
  });
  const nucl = new THREE.Mesh(fillDrops(700, true), nuclMat);

  /* the plume's body */
  const mistGeo = quads(1400);
  {
    const n = 1400;
    const seed = new Float32Array(n * 4);
    const more = new Float32Array(n * 4);
    for (let i = 0; i < n; i++) {
      seed.set([(i + rand()) / n, rand() * Math.PI * 2, Math.pow(rand(), 0.6), rand()], i * 4);
      more.set([rand(), rand(), rand(), rand()], i * 4);
    }
    mistGeo.setAttribute("aSeed", new THREE.InstancedBufferAttribute(seed, 4));
    mistGeo.setAttribute("aMore", new THREE.InstancedBufferAttribute(more, 4));
  }
  const mistMat = new THREE.ShaderMaterial({ ...PREMUL, uniforms: { ...U, uMist: { value: 1 } }, vertexShader: MIST_VERT, fragmentShader: MIST_FRAG });
  const mist = new THREE.Mesh(mistGeo, mistMat);

  /* what falls out of it: snow, rain */
  const p3 = [0, 0, 0];
  const t3 = [0, 0, 0];
  const fillFall = (n, speed, drift, width) => {
    const geo = quads(n);
    const top = new Float32Array(n * 3);
    const fall = new Float32Array(n * 4);
    const more = new Float32Array(n * 4);
    for (let i = 0; i < n; i++) {
      const src = 0.3 + 0.72 * Math.sqrt(rand()); // mostly from the far half, where the drops have slowed and frozen
      const tau = Math.min(1, src);
      const w = 0.4 * tau + 0.6 * (1 - (1 - tau) * (1 - tau));
      const u = NEAR + (1 - NEAR) * w;
      curveInto(p3, u);
      tangentInto(t3, u);
      const R = plumeR(u);
      const upx = t3[1], upy = -t3[0]; // the plume's « up » in the xy plane: cross(T, z)
      const v = -0.45 + 0.5 * rand(); // its underside, mostly
      const z = (rand() * 2 - 1) * 0.8 * R;
      const x = p3[0] + upx * v * R + (rand() - 0.5) * 120;
      const y = Math.max(groundAt(x) + 25, p3[1] + upy * v * R);
      top.set([x, y, z], i * 3);
      const H = Math.max(20, y - groundAt(x));
      fall.set([rand(), H / (speed * (0.8 + 0.4 * rand())), src, rand()], i * 4);
      more.set([rand(), drift * (0.6 + 0.8 * rand()), width * (0.7 + 0.6 * rand()), rand()], i * 4);
    }
    geo.setAttribute("aTop", new THREE.InstancedBufferAttribute(top, 3));
    geo.setAttribute("aFall", new THREE.InstancedBufferAttribute(fall, 4));
    geo.setAttribute("aMore", new THREE.InstancedBufferAttribute(more, 4));
    return geo;
  };
  const snowMat = new THREE.ShaderMaterial({
    ...PREMUL,
    uniforms: { ...U, uKind: { value: 0 }, uShare: { value: 1 }, uW: { value: 1 }, uTan: { value: TAN }, uFall: { value: 1 } },
    vertexShader: FALL_VERT,
    fragmentShader: STREAK_FRAG,
  });
  const snow = new THREE.Mesh(fillFall(2600, 95, 35, 0.95), snowMat);
  const rainMat = new THREE.ShaderMaterial({
    ...PREMUL,
    uniforms: { ...U, uKind: { value: 1 }, uShare: { value: 0 }, uW: { value: 1 }, uTan: { value: TAN }, uFall: { value: 1 } },
    vertexShader: FALL_VERT,
    fragmentShader: STREAK_FRAG,
  });
  const rain = new THREE.Mesh(fillFall(2400, 620, 140, 1.5), rainMat);

  for (const [m, order] of [[mist, 5], [drops, 6], [nucl, 7], [snow, 6], [rain, 6]]) {
    m.frustumCulled = false;
    m.renderOrder = order;
    group.add(m);
  }

  /* ── the drops seen from close: hero, companions, beads, the water drop and its splash ── */
  const HERO = 0;
  const COMP = 1; //           23 companions that fly with the hero drop
  const NCOMP = 23;
  const BEAD = COMP + NCOMP; // 8 beads
  const WET = BEAD + 8; //      the drop that stays water
  const CROWN = WET + 1; //     14 droplets of its splash
  const NCROWN = 14;
  const NBALL = CROWN + NCROWN;
  const ballGeo = new THREE.SphereGeometry(1.06, 40, 28);
  const props = new Float32Array(NBALL * 4);
  ballGeo.setAttribute("aProps", new THREE.InstancedBufferAttribute(props, 4));
  const ballMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: true,
    blending: THREE.NormalBlending,
    premultipliedAlpha: true,
    uniforms: { uDrop: U.uDrop, uKey: { value: new THREE.Vector3(-1, 1.15, 0.95).normalize() }, uInk: U.uInk, uSig: U.uSig },
    vertexShader: BALL_VERT,
    fragmentShader: BALL_FRAG,
  });
  const balls = new THREE.InstancedMesh(ballGeo, ballMat, NBALL);
  balls.frustumCulled = false;
  balls.renderOrder = 3;
  group.add(balls);
  const bm = balls.instanceMatrix.array;
  const propsAttr = ballGeo.attributes.aProps;
  const setBall = (i, x, y, z, r, ice, alpha, tint, comp) => {
    const s = alpha > 0.003 ? r : 0;
    const o = i * 16;
    bm[o] = s; bm[o + 1] = 0; bm[o + 2] = 0; bm[o + 3] = 0;
    bm[o + 4] = 0; bm[o + 5] = s; bm[o + 6] = 0; bm[o + 7] = 0;
    bm[o + 8] = 0; bm[o + 9] = 0; bm[o + 10] = s; bm[o + 11] = 0;
    bm[o + 12] = x; bm[o + 13] = y; bm[o + 14] = z; bm[o + 15] = 1;
    props[i * 4] = ice;
    props[i * 4 + 1] = alpha;
    props[i * 4 + 2] = tint;
    props[i * 4 + 3] = comp;
  };
  for (let i = 0; i < NBALL; i++) setBall(i, 0, 0, 0, 0, 0, 0, 0, 0);

  // the companions: around the hero, never between it and the camera of VIEW.drop (+z), never touching it
  const comp = new Float32Array(NCOMP * 6); // du · dy · dz · r · ice lag · phase
  for (let i = 0; i < NCOMP; i++) {
    let du, dy, dz;
    do {
      du = (rand() * 2 - 1) * 0.055;
      dy = (rand() * 2 - 1) * 75;
      dz = -130 + 160 * rand();
    } while (Math.hypot(du * 2300, dy, dz) < 30);
    comp.set([du, dy, dz, 0.8 + 1.3 * rand(), 0.85 + 0.3 * rand(), rand() * 6.283], i * 6);
  }
  // the splash: its droplets thrown round the impact
  const crown = new Float32Array(NCROWN * 4); // angle · reach · height · r
  for (let i = 0; i < NCROWN; i++) crown.set([((i + 0.4 * rand()) / NCROWN) * Math.PI * 2, 10 + 18 * rand(), 5 + 9 * rand(), 0.55 + 0.45 * rand()], i * 4);
  const WET0 = plumeAt(0.5);
  WET0[1] -= 0.45 * plumeR(0.5);
  WET0[2] = SPLASH[2];

  /* the vapour */
  const NSTR = 40; // 28 off the hero drop, 12 off the first bead
  const SEG = 22;
  const vapGeo = new THREE.BufferGeometry();
  {
    const nv = NSTR * (SEG + 1) * 2;
    const aS = new Float32Array(nv), aSide = new Float32Array(nv), aEmit = new Float32Array(nv), aSeed = new Float32Array(nv * 4);
    const index = [];
    for (let f = 0; f < NSTR; f++) {
      const sd = [rand(), rand(), rand(), rand()];
      if (f < 28) sd[0] = 0.15 + 0.85 * sd[0]; // off the hero: mostly from its upper body, toward the dry air
      for (let k = 0; k <= SEG; k++) {
        for (let j = 0; j < 2; j++) {
          const v = (f * (SEG + 1) + k) * 2 + j;
          aS[v] = k / SEG;
          aSide[v] = j ? 1 : -1;
          aEmit[v] = f < 28 ? 0 : 1;
          aSeed.set(sd, v * 4);
        }
        if (k < SEG) {
          const a = (f * (SEG + 1) + k) * 2;
          index.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
        }
      }
    }
    vapGeo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(nv * 3), 3));
    vapGeo.setAttribute("aS", new THREE.BufferAttribute(aS, 1));
    vapGeo.setAttribute("aSide", new THREE.BufferAttribute(aSide, 1));
    vapGeo.setAttribute("aEmit", new THREE.BufferAttribute(aEmit, 1));
    vapGeo.setAttribute("aSeed", new THREE.BufferAttribute(aSeed, 4));
    vapGeo.setIndex(index);
  }
  const VU = {
    uHC: { value: new THREE.Vector3() }, uBC: { value: new THREE.Vector3() }, uHT: { value: new THREE.Vector3(-1, 0, 0) },
    uHR: { value: DROP.r }, uBR: { value: BEADS.r }, uHV: { value: 0 }, uBV: { value: 0 }, uTime: U.uTime, uPx: U.uPx, uInk: U.uInk,
  };
  const vapor = new THREE.Mesh(
    vapGeo,
    new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, uniforms: VU, vertexShader: VAPOR_VERT, fragmentShader: VAPOR_FRAG }),
  );
  vapor.frustumCulled = false;
  vapor.renderOrder = 8;
  group.add(vapor);

  /* the stain on the grass */
  const SU = { uSig: U.uSig, uRad: { value: 0 }, uRing: { value: 0 }, uRingA: { value: 0 } };
  const stainGeo = new THREE.PlaneGeometry(110, 110);
  const stain = new THREE.Mesh(stainGeo, new THREE.ShaderMaterial({ ...PREMUL, uniforms: SU, vertexShader: STAIN_VERT, fragmentShader: STAIN_FRAG }));
  stain.rotation.order = "ZXY";
  stain.rotation.set(-Math.PI / 2, 0, SLOPE * DEG);
  stain.position.set(SPLASH[0], SPLASH[1] + 0.8, SPLASH[2]);
  stain.renderOrder = 4;
  group.add(stain);

  /* ── the two piles: the cannon's grains | the sky's flakes (scale models) ── */
  const pileOf = (count, geo, mat, at, H, make) => {
    const mesh = new THREE.InstancedMesh(geo, mat, count);
    mesh.frustumCulled = false;
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    const items = [];
    for (let i = 0; i < count; i++) items.push(make(at, H));
    items.sort((a, b) => a.h - b.h); // they settle from the bottom up
    const base = new Float32Array(count * 3);
    const quat = new Float32Array(count * 4);
    const scl = new Float32Array(count);
    items.forEach((it, i) => {
      base.set(it.p, i * 3);
      quat.set(it.q, i * 4);
      scl[i] = it.s;
    });
    group.add(mesh);
    return { mesh, base, quat, scl, count };
  };
  const qq = new THREE.Quaternion();
  const ax = new THREE.Vector3();
  const grainAt = [PILES.at[0], PILES.at[1], PILES.at[2] - PILES.gap / 2];
  const flakeAt = [PILES.at[0], PILES.at[1], PILES.at[2] + PILES.gap / 2];
  const grains = pileOf(420, new THREE.SphereGeometry(1, 14, 10), solid(0xaeaaa0, { rough: 0.55 }), grainAt, PILES.r * 0.78, (c, H) => {
    const rho = PILES.r * Math.sqrt(rand());
    const phi = rand() * Math.PI * 2;
    const s = 1.55 + 0.7 * rand();
    const surf = H * Math.pow(1 - rho / PILES.r, 0.9);
    const h = Math.max(0, surf - rand() * rand() * Math.min(surf, 4));
    const x = c[0] + rho * Math.cos(phi), z = c[2] + rho * Math.sin(phi);
    return { p: [x, groundAt(x) + h + s * 0.8, z], q: [0, 0, 0, 1], s, h };
  });
  const flakes = pileOf(130, flakeGeometry(), solid(0xbdb9af, { rough: 0.6, double: true }), flakeAt, PILES.r * 0.62, (c, H) => {
    const rho = PILES.r * Math.sqrt(rand());
    const phi = rand() * Math.PI * 2;
    const h = H * (1 - (rho / PILES.r) ** 2) * Math.pow(rand(), 0.35);
    const x = c[0] + rho * Math.cos(phi), z = c[2] + rho * Math.sin(phi);
    ax.set(rand() * 2 - 1, rand() * 0.6, rand() * 2 - 1).normalize();
    qq.setFromAxisAngle(ax, (rand() * 1.1 + 0.15) * (rand() < 0.5 ? 1 : -1));
    const spin = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), rand() * Math.PI);
    qq.multiply(spin);
    return { p: [x, groundAt(x) + h + 0.4, z], q: [qq.x, qq.y, qq.z, qq.w], s: 0.85 + 0.3 * rand(), h };
  });
  const mtx = new THREE.Matrix4();
  const vp = new THREE.Vector3();
  const vs = new THREE.Vector3();
  const vq = new THREE.Quaternion();
  const fillPile = (pile, p) => {
    for (let i = 0; i < pile.count; i++) {
      const o = i / pile.count;
      const a = clamp01((p - o * 0.85) / 0.15);
      const e = 1 - (1 - a) * (1 - a);
      vp.set(pile.base[i * 3], pile.base[i * 3 + 1] + 14 * (1 - e), pile.base[i * 3 + 2]);
      vq.set(pile.quat[i * 4], pile.quat[i * 4 + 1], pile.quat[i * 4 + 2], pile.quat[i * 4 + 3]);
      const s = a > 0 ? pile.scl[i] : 0;
      vs.set(s, s, s);
      mtx.compose(vp, vq, vs);
      pile.mesh.setMatrixAt(i, mtx);
    }
    pile.mesh.instanceMatrix.needsUpdate = true;
  };
  fillPile(grains, 0);
  fillPile(flakes, 0);
  let lastPiles = -1;

  anchor("drop", [0, 0, 0]);
  anchor("splash", SPLASH);
  anchor("land", LAND);
  anchor("beads", [0, 0, 0]);
  anchor("grains", [grainAt[0], groundAt(grainAt[0]) + PILES.r * 0.78 + 2, grainAt[2]]);
  anchor("flakes", [flakeAt[0], groundAt(flakeAt[0]) + PILES.r * 0.62 + 4, flakeAt[2]]);

  const hp = [0, 0, 0];
  const ht = [0, 0, 0];
  const cp = [0, 0, 0];

  return {
    group,
    A,
    update(P, time, px) {
      /* ── the plume ── */
      const s = P.spray;
      const on = s > 0 && s < 2;
      U.uTime.value = time;
      U.uPx.value = px || 2000;
      U.uFront.value = !on ? -1 : s < 1 ? s * 1.08 : 1.1;
      U.uTail.value = !on ? 2 : s > 1 ? (s - 1) * 1.08 - 0.04 : -1;
      U.uFrozen.value = P.frozen;
      U.uFogX.value = FOG.from + (FOG.to - FOG.from) * P.fog;
      // the fan folds the curve: a shorter throw, a lower arc, a narrower cone — never a slower clock
      const fan = clamp01(P.fan);
      const k = 0.22 + 0.78 * fan;
      U.uC1.value.set(P0.x + (P1.x - P0.x) * k, P0.y + (P1.y - P0.y) * k - (1 - fan) * 230, 0);
      const kl = Math.pow(fan, 1.2);
      U.uC2.value.set(SHORT.x + (P2.x - SHORT.x) * kl, SHORT.y + (P2.y - SHORT.y) * kl, 0);
      U.uRk.value = 0.4 + 0.6 * fan;
      nuclMat.uniforms.uNucl.value = clamp01(P.nucl);
      const fall = on ? sstep(0.35, 0.85, fan) * (1 - sstep(1.75, 2, s)) : 0;
      snowMat.uniforms.uFall.value = fall;
      rainMat.uniforms.uFall.value = fall;
      snowMat.uniforms.uShare.value = P.frozen;
      rainMat.uniforms.uShare.value = 1 - P.frozen;
      drops.visible = mist.visible = on;
      nucl.visible = on && P.nucl > 0.01;
      snow.visible = fall > 0.002 && P.frozen > 0.01;
      rain.visible = fall > 0.002 && P.frozen < 0.99;

      /* ── the hero drop and its companions ── */
      const hero = clamp01(P.hero);
      const fl = clamp01(P.flight);
      curveInto(hp, fl);
      tangentInto(ht, fl);
      const hx = hp[0] + DROP.off[0], hy = hp[1] + DROP.off[1], hz = hp[2] + DROP.off[2];
      A.drop.position.set(hx, hy, hz);
      U.uDrop.value.set(hx, hy, hz);
      U.uClear.value = hero;
      const ice = clamp01(P.ice);
      setBall(HERO, hx, hy, hz, DROP.r, ice, hero, 0, -1);
      for (let i = 0; i < NCOMP; i++) {
        const o = i * 6;
        curveInto(cp, Math.min(1, Math.max(0, fl + comp[o])));
        const w = Math.sin(time * 0.6 + comp[o + 5]) * 3;
        setBall(COMP + i, cp[0] + DROP.off[0] + w, cp[1] + DROP.off[1] + comp[o + 1] + w * 0.7, cp[2] + DROP.off[2] + comp[o + 2], comp[o + 3], clamp01(ice * comp[o + 4]), hero * (1 - sstep(0, 0.2, P.beads)), 0, 1);
      }
      VU.uHC.value.set(hx, hy, hz);
      VU.uHT.value.set(ht[0], ht[1], ht[2]);
      VU.uHV.value = hero * clamp01(P.vapor);

      /* ── the beads: eight in a row under the drop; the first leaves as vapour, the seven others whiten ── */
      const b = clamp01(P.beads);
      const bx = hx, by = hy - 16, bz = hz;
      A.beads.position.set(bx, by, bz);
      const go = sstep(0.5, 0.66, b);
      for (let i = 0; i < 8; i++) {
        const pop = sstep(i * 0.04, i * 0.04 + 0.14, b);
        const r = BEADS.r * (0.55 + 0.45 * pop);
        const x = bx + (i - 3.5) * BEADS.gap;
        if (i === 0) {
          setBall(BEAD, x, by + 16 * go, bz, r * (1 - 0.8 * go), 0, pop * (1 - sstep(0.75, 1, go)), 0, 0);
          VU.uBC.value.set(x, by + 16 * go, bz);
          VU.uBR.value = BEADS.r * (1 - 0.6 * go);
        } else {
          const st = 0.62 + (i - 1) * 0.048;
          setBall(BEAD + i, x, by, bz, r, sstep(st, st + 0.07, b), pop, 0, 0);
        }
      }
      VU.uBV.value = 1.6 * sstep(0.5, 0.56, b) * (1 - sstep(0.72, 0.88, b));
      vapor.visible = VU.uHV.value > 0.003 || VU.uBV.value > 0.003;

      /* ── the drop that stays water: it falls, splashes on the grass, its splash spreads (signal) ── */
      const sp = clamp01(P.splash);
      const tf = Math.min(1, sp / 0.8);
      const wx = WET0[0] + (SPLASH[0] - WET0[0]) * tf;
      const wy = WET0[1] + (SPLASH[1] + DROP.r - WET0[1]) * tf * tf;
      const wz = WET0[2] + (SPLASH[2] - WET0[2]) * tf;
      const squash = sstep(0.8, 0.835, sp);
      setBall(WET, wx, wy - squash * DROP.r * 0.8, wz, DROP.r * (1 - 0.85 * squash), 0, sp > 0.004 ? 1 - squash : 0, 0.12, 0);
      const tc = clamp01((sp - 0.8) / 0.17);
      for (let i = 0; i < NCROWN; i++) {
        const o = i * 4;
        const reach = crown[o + 1] * Math.sqrt(tc);
        const x = SPLASH[0] + Math.cos(crown[o]) * reach;
        const z = SPLASH[2] + Math.sin(crown[o]) * reach;
        const y = groundAt(x) + crown[o + 3] * 0.7 + 4 * crown[o + 2] * tc * (1 - tc);
        setBall(CROWN + i, x, y, z, crown[o + 3], 0, sp > 0.8 ? sstep(0.8, 0.82, sp) : 0, 0.75, 0);
      }
      const spread = sstep(0.8, 1, sp);
      SU.uRad.value = sp > 0.8 ? 3 + 17 * (1 - (1 - spread) * (1 - spread)) : 0;
      SU.uRing.value = 5 + 38 * spread;
      SU.uRingA.value = sp > 0.8 ? 1 - spread : 0;
      stain.visible = sp > 0.8;
      balls.instanceMatrix.needsUpdate = true;
      propsAttr.needsUpdate = true;

      /* ── the two piles ── */
      const pl = clamp01(P.piles);
      grains.mesh.visible = flakes.mesh.visible = pl > 0.001;
      if (pl !== lastPiles) {
        lastPiles = pl;
        fillPile(grains, pl);
        fillPile(flakes, pl);
      }
    },
  };
}
