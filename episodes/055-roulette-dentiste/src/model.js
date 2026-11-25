// DOSSIER 055 — Roulette du dentiste : THE SYSTEM, full. The dental air-turbine handpiece (« la roulette »), maquette ×10.
// The architect's API is kept: the exports, update's signature, the numbers it reads, the parts and the anchors
// (docs/055-decors.md § model.js). Three greys and fine edges: the housing and the handle dark satin, the bearings' rings,
// the cap and the nozzles mid, the TURBINE (the heart) and the balls light. What surrounds the conduits (the neck and the
// handle, `skin` 0; the housing, `explode` or `skin` 0) turns to glass (`glass` + `asShell`).
//
// Frame (plan.js PIECE): origin at the bur's TIP, +y up the bur's axis, the neck toward +x, the handle rising, the hose on.
//   buildPiece() → { root, parts, A, update(p, time, px) }
//   parts  head cap bearingTop rotor bearingLow chuck bur nozzles neck handle hose block — each its OWN materials
//   A      tip bur chuck rotor cups bearingTop bearingLow nozzles nozzle0 nozzle1 nozzle2 jet head cap neck handle air water hose block
//          (+ airHead: follows the head of the air while it runs, for a label that rides it)
//   update(p): p.bench (1 on the bench), and the state's numbers —
//     explode 0–1 (bench: the cap rises and steps back −x, the top bearing rises, the TURBINE STAYS in the glass housing in
//       front of the inlet, the low bearing goes down, the nozzles go down and open into a crown, the chuck goes down with
//       the bur in it — short and wide: the bearings step aside to the turbine's left)
//     spin 0–1 (1 = free, 400 000 rpm: above 0.08 the cups, the balls and the diamond end melt into a lit blur, never a
//       strobe) · turn (turns: the angle the acts drive for the slow turns — the stage's sixteen samples smear it)
//     air 0–2 (AIR_SPLIT → 1: the head of the air runs hose → handle → neck → inlet → the cups; 1 dashes run and the air
//       swirls round the wheel, the exhaust breathes; 1+AIR_SPLIT → 2 its tail runs the same way and the conduit empties)
//     water 0–1 (the water still in its conduit, veille) · spray 0–1 (the three jets' reach; 1 they hit the bur's end, the
//       water's dashes run to the nozzles) · mist 0–1 (droplets in streaks round the bite, the cone opening) · cool 0–1
//       (jets and mist ink → veille) · carry 0–1 (signal droplets leaving the tip with the mist: the heat taken away)
//     skin 0–1 (1 neck and handle full; 0 glass, and inside the conduits side by side: AIR (ink, the big one) above, WATER
//       (veille) below, the spray air and the exhaust thin and pale behind — they never meet in the head)
//     block 0–1 (bench: the enamel block rises under the tip) · litRotor litBur litNozzles litBearings 0–1 (a liseré veille)
import * as THREE from "three";
import { BRAND } from "@kit/brand.js";
import { makePart, addMesh, solid, glow, glass, asShell, setGlow, setPartOpacity, lathe, cyl, box, fatLine, anchor, edgesOf } from "@kit/build3d.js";
import { rng } from "@kit/rng.js"; // the droplets' seeds
import { PIECE, HANDLE_END, AIR_SPLIT } from "./plan.js";

const { bur, head, cap, rotor, bearings, nozzles, neck, handle, hose } = PIECE;
const DEG = Math.PI / 180;
const HALF = [BRAND.W / 2, BRAND.H / 2];
const clamp01 = (x) => Math.min(1, Math.max(0, x));
const smooth = (a, b, x) => {
  const u = clamp01((x - a) / (b - a));
  return u * u * (3 - 2 * u);
};
const easeInOut = (u) => (u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2);
// leaves fast, lands with a slight overshoot: parts have weight (kit/lib/build3d.js `settle`)
const settle = (u) => easeInOut(u) + Math.sin(Math.PI * u) * Math.sin(Math.PI * u) * 0.055 * (u > 0.5 ? 1 : 0.25);
const INK = new THREE.Color(BRAND.ink);
const VEILLE = new THREE.Color(BRAND.veille);
const SIGNAL = new THREE.Color(BRAND.signal);

/* ─────────────────────────────── the three greys ─────────────────────────────── */
const M = {
  dark: (o = {}) => solid(0x646d74, { rough: 0.4, metal: 0.4, ...o }), // the housing, the handle: satin, dark
  mid: (o = {}) => solid(0x9aa2a8, { rough: 0.32, metal: 0.42, ...o }), // rings, cap, collar, nozzles
  light: (o = {}) => solid(0xdadee1, { rough: 0.3, metal: 0.32, ...o }), // THE TURBINE
};

/* ─────────────────────────────── shaders ─────────────────────────────── */
// a tube built at radius 1 round its axis (position − normal), drawn at max(uR, uMinPx): never thinner than a few pixels
const INFLATE = /* glsl */ `
  vec3 inflate(vec3 axis, vec3 n, float rad, float minPx) {
    vec4 c = modelViewMatrix * vec4(axis, 1.0);
    float sc = length(modelViewMatrix[0].xyz);
    float cmPerPx = max(0.01, -c.z) / (projectionMatrix[1][1] * ${HALF[1].toFixed(1)});
    vec3 nv = normalize(normalMatrix * n);
    return c.xyz + nv * max(rad * sc, 0.5 * minPx * cmPerPx);
  }`;
// bars of light, their ends softened over a pixel — and melted into their mean once too small to count (008)
const BARS = /* glsl */ `
  float bars(float x, float duty) {
    float w = clamp(fwidth(x) * 1.5, 0.004, 0.5);
    float q = fract(x);
    float b = smoothstep(0.0, w, q) * (1.0 - smoothstep(duty, duty + w, q));
    return mix(b, duty, smoothstep(0.12, 0.4, w));
  }`;

/** The light that runs in a conduit: lit between its tail and its head, dashes that run, a bright head while it travels. */
function flowMaterial(color, r, minPx) {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uColor: { value: new THREE.Color(color) }, uR: { value: r }, uMinPx: { value: minPx }, uTime: { value: 0 },
      uHead: { value: 0 }, uTail: { value: 0 }, uEnd: { value: 1e4 }, uFill: { value: 0 }, uDash: { value: 0 },
      uSpeed: { value: 20 }, uPeriod: { value: 6 }, uGlow: { value: 0 },
    },
    vertexShader: /* glsl */ `
      attribute float aS; uniform float uR, uMinPx; varying float vS; varying vec3 vN; varying vec3 vV;
      ${INFLATE}
      void main() {
        vec3 mv = inflate(position - normal, normal, uR, uMinPx);
        vN = normalize(normalMatrix * normal); vV = normalize(-mv); vS = aS;
        gl_Position = projectionMatrix * vec4(mv, 1.0);
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor; uniform float uTime, uHead, uTail, uEnd, uFill, uDash, uSpeed, uPeriod, uGlow;
      varying float vS; varying vec3 vN; varying vec3 vV;
      ${BARS}
      void main() {
        float body = pow(clamp(dot(normalize(vN), normalize(vV)), 0.0, 1.0), 1.1);
        float on = smoothstep(uTail - 2.5, uTail + 2.5, vS) * (1.0 - smoothstep(uHead - 2.5, uHead + 1.0, vS)) * (1.0 - smoothstep(uEnd - 1.5, uEnd, vS));
        float dash = mix(1.0, 0.3 + 1.15 * bars((vS - uTime * uSpeed) / uPeriod, 0.5), uDash);
        float g = vS - uHead;
        float head = uGlow * exp(-g * g / 14.0) * (1.0 - smoothstep(uEnd - 1.5, uEnd, vS));
        gl_FragColor = vec4(uColor * min(uFill * on * dash + head, 3.0) * body, 1.0);
      }`,
  });
}

/** A water jet, from its nozzle (s 0) to the bur's end (s uLen): a soft clear thread, cut at its reach, droplets running. */
function jetMaterial() {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: { uColor: { value: INK.clone() }, uLen: { value: 1 }, uReach: { value: 0 }, uTime: { value: 0 }, uGain: { value: 0 }, uMinPx: { value: 3 } },
    vertexShader: /* glsl */ `
      uniform float uLen, uMinPx; varying float vS; varying vec3 vN; varying vec3 vV;
      ${INFLATE}
      void main() {
        vec3 radial = vec3(position.x, 0.0, position.z);
        float rad = max(length(radial), 1e-4);
        vec3 mv = inflate(vec3(0.0, position.y, 0.0), radial / rad, rad, uMinPx);
        vN = normalize(normalMatrix * (radial / rad)); vV = normalize(-mv); vS = uLen * 0.5 - position.y;
        gl_Position = projectionMatrix * vec4(mv, 1.0);
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor; uniform float uLen, uReach, uTime, uGain; varying float vS; varying vec3 vN; varying vec3 vV;
      ${BARS}
      void main() {
        float body = pow(clamp(dot(normalize(vN), normalize(vV)), 0.0, 1.0), 0.7);
        float front = uReach * uLen;
        float on = 1.0 - smoothstep(front - 0.7, front + 0.15, vS);
        float run = 0.62 + 0.38 * bars((vS - uTime * 11.0) / 2.6, 0.55);
        float near = 1.15 - 0.35 * clamp(vS / uLen, 0.0, 1.0);
        gl_FragColor = vec4(uColor * min(uGain * on * run * near * body, 2.6), 1.0);
      }`,
  });
}

/** A ball of light with no edge (003 `softGlow`): brightest where it faces the eye, nothing at its rim. */
const softGlow = (power = 2.2) =>
  new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: { uColor: { value: new THREE.Color(0, 0, 0) }, uPower: { value: power } },
    vertexShader: /* glsl */ `
      varying vec3 vN; varying vec3 vV;
      void main() {
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor; uniform float uPower; varying vec3 vN; varying vec3 vV;
      void main() {
        float f = pow(clamp(dot(normalize(vN), normalize(vV)), 0.0, 1.0), uPower);
        gl_FragColor = vec4(uColor * f, 1.0);
      }`,
  });

/**
 * Droplets in streaks (instanced quads, drawn in screen space): each is born on a ring round `origin`, flies out along
 * the radius and up at an angle that opens with `uOpen`, and dies — periodic, alive from the first frame. `uAmount` is
 * the share of them alive. The streak is the droplet's path over `streak` seconds: a trail, never a dot.
 */
function makeDrops({ count, seed, origin = [0, 0, 0], r: [r0, r1], y: [y0, y1], speed: [s0, s1], lift: [l0, l1], life, streak, size, minPx, grav = 3 }) {
  // one quad per droplet, its four corners carrying the same seed (a plain buffer: it always draws)
  const geo = new THREE.BufferGeometry();
  const R = rng(seed);
  const corner = new Float32Array(count * 8);
  const sd = new Float32Array(count * 16);
  const index = [];
  const C = [-1, 0, 1, 0, 1, 1, -1, 1];
  for (let i = 0; i < count; i++) {
    const q = [R(), R(), R(), R()];
    for (let v = 0; v < 4; v++) {
      corner.set([C[v * 2], C[v * 2 + 1]], (i * 4 + v) * 2);
      sd.set(q, (i * 4 + v) * 4);
    }
    index.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3);
  }
  geo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(count * 12), 3));
  geo.setAttribute("corner", new THREE.BufferAttribute(corner, 2));
  geo.setAttribute("aSeed", new THREE.BufferAttribute(sd, 4));
  geo.setIndex(index);
  const mat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide, // the quad is built in screen space: its winding follows the streak
    uniforms: {
      uColor: { value: INK.clone() }, uGain: { value: 0 }, uTime: { value: 0 }, uAmount: { value: 0 }, uOpen: { value: 0 },
      uOrigin: { value: new THREE.Vector3(...origin) }, uRes: { value: new THREE.Vector2(HALF[0], HALF[1]) }, // half the frame, in px
    },
    vertexShader: /* glsl */ `
      attribute vec2 corner; attribute vec4 aSeed;
      uniform float uTime, uAmount, uOpen; uniform vec3 uOrigin; uniform vec2 uRes;
      varying vec2 vC; varying float vA;
      vec3 at(float age, vec3 spawn, vec3 dir, float speed) { return spawn + dir * speed * age - vec3(0.0, ${grav.toFixed(2)} * age * age * 0.5, 0.0); }
      void main() {
        vec4 sd = aSeed;
        float life = ${life.toFixed(3)} * (0.7 + 0.6 * sd.y);
        float ph = fract(uTime / life + sd.z);
        float age = ph * life;
        float th = sd.w * 6.2831853;
        vec3 radial = vec3(cos(th), 0.0, sin(th));
        vec3 spawn = uOrigin + radial * mix(${r0.toFixed(3)}, ${r1.toFixed(3)}, fract(sd.x * 7.13 + sd.y * 3.7)) + vec3(0.0, mix(${y0.toFixed(3)}, ${y1.toFixed(3)}, fract(sd.z * 5.3 + sd.w * 1.7)), 0.0);
        float lift = mix(${l0.toFixed(3)}, ${l1.toFixed(3)}, fract(sd.y * 9.1 + sd.w * 2.3)) * (0.35 + 0.65 * uOpen);
        vec3 dir = radial * cos(lift) + vec3(0.0, sin(lift), 0.0);
        float speed = mix(${s0.toFixed(2)}, ${s1.toFixed(2)}, fract(sd.x * 3.3 + sd.z * 7.7)) * (0.55 + 0.45 * uOpen);
        vec3 h = at(age, spawn, dir, speed);
        vec3 t = at(max(age - ${streak.toFixed(3)}, 0.0), spawn, dir, speed);
        vec4 mvh = modelViewMatrix * vec4(h, 1.0);
        vec4 ch = projectionMatrix * mvh;
        vec4 ct = projectionMatrix * modelViewMatrix * vec4(t, 1.0);
        float ok = step(0.01, ch.w) * step(0.01, ct.w) * step(sd.x, uAmount);
        vec2 sh = ch.xy / max(ch.w, 0.01) * uRes;
        vec2 st = ct.xy / max(ct.w, 0.01) * uRes;
        vec2 dv = sh - st; float L = length(dv);
        vec2 dirp = L > 0.01 ? dv / L : vec2(0.0, 1.0);
        vec2 perp = vec2(-dirp.y, dirp.x);
        float sc = length(modelViewMatrix[0].xyz);
        float pxPerCm = projectionMatrix[1][1] * uRes.y / max(0.01, -mvh.z);
        float w = max(${size.toFixed(3)} * sc * pxPerCm, ${minPx.toFixed(2)});
        vec2 p = mix(st, sh, corner.y) + dirp * (corner.y * 2.0 - 1.0) * w * 0.5 + perp * corner.x * w * 0.5;
        float cw = mix(ct.w, ch.w, corner.y);
        float cz = mix(ct.z / max(ct.w, 0.01), ch.z / max(ch.w, 0.01), corner.y);
        gl_Position = vec4(p / uRes * cw, cz * cw, cw) * ok;
        vA = ok * smoothstep(0.0, 0.1, ph) * (1.0 - smoothstep(0.5, 1.0, ph));
        vC = corner;
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor; uniform float uGain; varying vec2 vC; varying float vA;
      void main() {
        float across = 1.0 - smoothstep(0.25, 1.0, abs(vC.x));
        float along = mix(0.2, 1.0, clamp(vC.y, 0.0, 1.0));
        gl_FragColor = vec4(uColor * min(uGain * vA * across * along, 2.4), 1.0);
      }`,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.frustumCulled = false;
  mesh.renderOrder = 5;
  return { mesh, mat };
}

/* ─────────────────────────────── helpers ─────────────────────────────── */
const v3 = (p) => new THREE.Vector3(...p);
/** Fade one material the way setPartOpacity fades a part (its base opacity × a). */
function fadeMat(mat, a) {
  mat.opacity = (mat.userData.base ?? 1) * a;
  const tr = mat.userData.transparent || a < 0.999;
  if (mat.transparent !== tr) {
    mat.transparent = tr;
    mat.needsUpdate = true;
  }
  mat.depthWrite = (mat.userData.depthWrite ?? true) && a > 0.55;
}
/** A mesh and its edge lines faded together. */
function fadeMesh(mesh, a) {
  mesh.visible = a > 0.004;
  fadeMat(mesh.material, a);
  for (const c of mesh.children) if (c.material?.isLineMaterial) fadeMat(c.material, a);
  mesh.castShadow = a > 0.6 && mesh.userData.casts !== false;
}
/** A circle of points (for a liseré drawn with fatLine). */
const circle = (r, y, n = 72) => Array.from({ length: n + 1 }, (_, i) => [Math.cos((i / n) * Math.PI * 2) * r, y, Math.sin((i / n) * Math.PI * 2) * r]);
/** The part's edge lines, to light them veille when the voice names it. */
const edgeMats = (part) => [...part.userData.part.mats].filter((m) => m.isLineMaterial).map((m) => ({ m, c: m.color.clone() }));
function lightEdges(list, k) {
  for (const e of list) e.m.color.copy(e.c).lerp(VEILLE, k).multiplyScalar(1 + 0.9 * k);
}

/** A tube of light along `points` (radius 1 round its axis; the shader draws it at max(r, minPx)), and its length. */
function flowTube(points, { r, minPx, color, seg = 220, radial = 10, closed = false }) {
  const curve = new THREE.CatmullRomCurve3(points.map(v3), closed, "centripetal");
  const geo = new THREE.TubeGeometry(curve, seg, 1, radial, closed);
  const L = curve.getLength();
  const aS = new Float32Array((seg + 1) * (radial + 1));
  for (let i = 0; i <= seg; i++) for (let j = 0; j <= radial; j++) aS[i * (radial + 1) + j] = (i / seg) * L;
  geo.setAttribute("aS", new THREE.BufferAttribute(aS, 1));
  const mat = flowMaterial(color, r, minPx);
  const mesh = new THREE.Mesh(geo, mat);
  mesh.renderOrder = 4;
  mesh.frustumCulled = false;
  return { mesh, mat, L, curve };
}

/* ─────────────────────────────── the handpiece ─────────────────────────────── */
export function buildPiece() {
  const root = new THREE.Group();
  root.name = "piece";

  // the handle's frame: B the bend at the neck's end, h along the handle, n its "up" (in the xy plane)
  const tilt = handle.tilt * DEG;
  const B = [neck.x1, neck.y, 0];
  const h = [Math.cos(tilt), Math.sin(tilt), 0];
  const n = [-Math.sin(tilt), Math.cos(tilt), 0];
  const onHandle = (a, dn, dz) => [B[0] + h[0] * a + n[0] * dn, B[1] + h[1] * a + n[1] * dn, dz];
  const onHose = (a, dn, dz) => [HANDLE_END[0] + h[0] * a + n[0] * dn, HANDLE_END[1] + h[1] * a + n[1] * dn, dz];
  const hoseEnd = onHose(hose.stub, 0, 0);
  const alongHandle = [0, 0, tilt - Math.PI / 2]; // a lathe's +y onto h

  /* ── THE HEAD: the housing, satin dark; the bur's exit, dark ── */
  const headP = makePart("head", { lift: 0 });
  const housingProfile = [[0, 10.25], [1.45, 10.25], [1.55, 9.5], [3.9, 9.5], [5.1, 10.2], [5.55, 11.4], [5.75, 13.5], [6, 19.5], [5.76, 19.9], [6, 20.3], [6, 21.7], [5.5, 22.5], [0, 22.5]];
  const housingGeo = lathe(housingProfile, 96, { bevel: 0.32, round: 3 });
  const housingMat = M.dark();
  housingMat.userData.finish = false;
  addMesh(headP, housingGeo, housingMat, { edgeOpacity: 0.5 });
  addMesh(headP, new THREE.TorusGeometry(5.45, 0.24, 12, 96), solid(0xc3c9cd, { rough: 0.22, metal: 0.45 }), { pos: [0, head.y1 + 0.05, 0], rot: [Math.PI / 2, 0, 0], edges: false });
  addMesh(headP, cyl(1.42, 0.06, 0, 32), solid(0x07090b, { rough: 0.9 }), { pos: [0, 10.15, 0], edges: false });
  // the housing in X-ray (explode, or skin 0): glass, its lip, its outline
  const headGlass = new THREE.Group();
  const headGlassMat = glass(BRAND.ink, { base: 0, rim: 0.2, power: 2.8, edge: 0.42, spec: 0.16, through: 0.14 });
  const headGlassMesh = new THREE.Mesh(housingGeo, headGlassMat);
  asShell(headGlassMesh, 20);
  const headGlassEdges = edgesOf(housingGeo, { color: BRAND.ink, width: 1.8, opacity: 0.5 });
  headGlass.add(headGlassMesh, headGlassEdges);

  /* ── the push button (frees the bur) ── */
  const capP = makePart("cap", { lift: 9.5 });
  const capY = head.y1;
  addMesh(capP, lathe([[0, capY], [cap.r - 0.25, capY], [cap.r, capY + 0.15], [cap.r, capY + cap.h - 0.5], [3.9, capY + cap.h + 0.1], [2.4, capY + cap.h + 0.55], [0, capY + cap.h + 0.75]], 96, { bevel: 0.18, round: 2 }), M.mid({ rough: 0.52, metal: 0.3 }), { edgeOpacity: 0.5 });
  addMesh(capP, lathe([[0, capY + cap.h + 0.68], [1.3, capY + cap.h + 0.62], [1.1, capY + cap.h + 0.78], [0, capY + cap.h + 0.82]], 48, { bevel: 0.05 }), solid(0xb9c0c5, { rough: 0.25, metal: 0.45 }), { edgeOpacity: 0.4 });

  /* ── THE TURBINE: a light wheel on its spindle, ten cups (Pelton) round its rim ── */
  const rotorP = makePart("rotor", { lift: 0 });
  const rotorSpin = new THREE.Group();
  rotorSpin.userData.part = rotorP.userData.part; // addMesh files its meshes under the rotor
  rotorP.add(rotorSpin);
  const rotorMat = M.light();
  rotorMat.userData.finish = false;
  const cupMat = M.light({ double: true, rough: 0.3 });
  const ry = rotor.y;
  addMesh(rotorSpin, lathe([[0, 11.4], [1.2, 11.4], [1.2, 14.8], [2.55, 15.15], [2.6, 15.5], [2.6, 16.5], [2.55, 16.85], [1.2, 17.2], [1.2, 20.6], [0, 20.6]], 96, { bevel: 0.12, round: 2 }), rotorMat, { edgeOpacity: 0.85 });
  const cupGeo = new THREE.SphereGeometry(0.8, 18, 12, 0, Math.PI, 0, Math.PI);
  const cups = [];
  for (let i = 0; i < rotor.cups; i++) {
    const a = (i / rotor.cups) * Math.PI * 2;
    const cup = addMesh(rotorSpin, cupGeo, cupMat, { edgeOpacity: 0.9, edgeWidth: 1.8 });
    cup.position.set(Math.cos(a) * 3.05, ry, Math.sin(a) * 3.05);
    cup.scale.set(1.08, 1.38, 0.78);
    cup.rotation.y = Math.PI - a;
    cups.push(cup);
  }
  rotorP.userData.part.mats.add(cupMat);
  // the blur of the spinning wheel: its swept volume, lit, translucent (spin > 0.08)
  const sweptMat = solid(0xc9ced2, { rough: 0.32, metal: 0.3, opacity: 0.999, double: true });
  sweptMat.userData.base = 0.62;
  const swept = new THREE.Mesh(lathe([[2.2, ry - 1.3], [3.82, ry - 1.3], [3.9, ry - 0.9], [3.9, ry + 0.9], [3.82, ry + 1.3], [2.2, ry + 1.3]], 96, { bevel: 0.1, round: 2 }), sweptMat);
  swept.userData.casts = false;
  rotorP.add(swept);
  const rotorLis = [ry - 1.35, ry + 1.35].map((y) => fatLine(circle(3.95, y), { color: BRAND.veille, width: 3, opacity: 0, hdr: 1.6 }));
  rotorP.add(...rotorLis);

  /* ── the two ball bearings: rings, ten balls, the dark O-ring ── */
  const bearingParts = bearings.y.map((y, i) => {
    const part = makePart(i ? "bearingTop" : "bearingLow", { lift: i ? 8.5 : -8 });
    const hh = 0.6;
    addMesh(part, lathe([[2.55, y - hh], [3.0, y - hh], [3.0, y + hh], [2.55, y + hh], [2.55, y - hh]], 96, { bevel: 0.1, round: 2 }), M.mid(), { edgeOpacity: 0.6 });
    const inner = new THREE.Group();
    inner.userData.part = part.userData.part;
    part.add(inner);
    addMesh(inner, lathe([[1.2, y - hh], [1.65, y - hh], [1.65, y + hh], [1.2, y + hh], [1.2, y - hh]], 64, { bevel: 0.08, round: 2 }), M.mid(), { edgeOpacity: 0.6 });
    const balls = new THREE.Group();
    balls.userData.part = part.userData.part;
    inner.add(balls);
    const ballMat = solid(0xe9ebec, { rough: 0.16, metal: 0.5, env: 1.3 });
    const ballGeo = new THREE.SphereGeometry(0.43, 18, 12);
    const ballMeshes = [];
    for (let b = 0; b < 10; b++) {
      const a = (b / 10) * Math.PI * 2;
      ballMeshes.push(addMesh(balls, ballGeo, ballMat, { pos: [Math.cos(a) * 2.1, y, Math.sin(a) * 2.1], edges: false }));
    }
    part.userData.part.mats.add(ballMat);
    const ringMat = solid(0xdfe2e4, { rough: 0.2, metal: 0.45, opacity: 0.999 });
    ringMat.userData.base = 0.85;
    const ballRing = new THREE.Mesh(new THREE.TorusGeometry(2.1, 0.43, 14, 72), ringMat);
    ballRing.rotation.x = Math.PI / 2;
    ballRing.position.y = y;
    ballRing.userData.casts = false;
    part.add(ballRing);
    addMesh(part, new THREE.TorusGeometry(3.12, 0.2, 12, 72), solid(0x15191c, { rough: 0.7 }), { pos: [0, y, 0], rot: [Math.PI / 2, 0, 0], edges: false });
    const lis = [y - hh - 0.02, y + hh + 0.02].map((yy) => fatLine(circle(3.06, yy), { color: BRAND.veille, width: 3, opacity: 0, hdr: 1.6 }));
    part.add(...lis);
    return { part, inner, balls, ballMeshes, ballMat, ballRing, lis };
  });
  const [lowB, topB] = bearingParts;
  const bearingLow = lowB.part;
  const bearingTop = topB.part;

  /* ── the friction chuck (it holds the bur's shank): a slotted collet in the spindle ── */
  const chuckP = makePart("chuck", { lift: -17 });
  addMesh(chuckP, lathe([[0, 13.4], [0.98, 13.4], [1.12, 13.7], [1.12, 18.6], [1.28, 18.9], [1.28, 19.4], [0, 19.4]], 64, { bevel: 0.06, round: 2 }), solid(0xa8afb4, { rough: 0.3, metal: 0.42 }), { edgeOpacity: 0.7 });
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2 + 0.5;
    addMesh(chuckP, box(0.16, 3.2, 0.3, 0.03), solid(0x101417, { rough: 0.8 }), { pos: [Math.cos(a) * 1.08, 15.3, Math.sin(a) * 1.08], rot: [0, -a, 0], edges: false });
  }

  /* ── THE BUR: polished shank, a diamond end, matt and gritty ── */
  const burP = makePart("bur", { lift: -17 });
  const burSpin = new THREE.Group();
  burSpin.userData.part = burP.userData.part;
  burP.add(burSpin);
  addMesh(burSpin, lathe([[0, bur.tipLen - 0.1], [bur.tipR * 0.92, bur.tipLen - 0.1], [bur.tipR, bur.tipLen + 0.2], [bur.shank, bur.tipLen + 1.1], [bur.shank, bur.len], [0, bur.len]], 64, { bevel: 0.08, round: 2 }), solid(0xcdd1d4, { rough: 0.22, metal: 0.5, env: 1.3 }), { edgeOpacity: 0.6 });
  const gritGeo = lathe([[0, 0], [0.26, 0.05], [0.44, 0.22], [0.52, 0.55], [0.52, bur.tipLen], [0, bur.tipLen]], 40, { bevel: 0 }).toNonIndexed();
  {
    // the diamond grit: every facet pushed a little in or out, flat-shaded — it sparkles when still, melts when it spins
    const pos = gritGeo.attributes.position;
    for (let i = 0; i < pos.count; i += 3) {
      for (let j = 0; j < 3; j++) {
        const x = pos.getX(i + j);
        const z = pos.getZ(i + j);
        const rr = Math.hypot(x, z);
        if (rr < 0.05) continue;
        const k = 1 + (Math.sin(x * 91 + pos.getY(i + j) * 37 + z * 53) * 0.5 + 0.5) * 0.09;
        pos.setX(i + j, x * k);
        pos.setZ(i + j, z * k);
      }
    }
    gritGeo.computeVertexNormals();
  }
  const gritMat = solid(0xa29d93, { rough: 0.86, metal: 0.12 });
  gritMat.flatShading = true;
  const grit = addMesh(burSpin, gritGeo, gritMat, { edges: false });
  const tipBlurMat = solid(0xb4afa6, { rough: 0.7, metal: 0.15 });
  const tipBlur = new THREE.Mesh(lathe([[0, 0], [0.3, 0.05], [0.5, 0.25], [0.56, 0.6], [0.56, bur.tipLen], [0, bur.tipLen]], 64, { bevel: 0 }), tipBlurMat);
  tipBlur.userData.casts = false;
  burP.add(tipBlur);
  burP.userData.part.mats.add(gritMat);
  // the motion veil round the spinning diamond end, and the liseré (litBur): rims of light on the bur's silhouette
  const veilMat = glass(BRAND.ink, { base: 0, rim: 0.4, power: 1.6 });
  const veil = new THREE.Mesh(cyl(0.78, bur.tipLen + 0.6, 0.2, 32), veilMat);
  veil.position.y = bur.tipLen / 2 + 0.1;
  burP.add(veil);
  const burLisMat = glass(BRAND.veille, { base: 0, rim: 1.1, power: 2.2, edge: 0.6 });
  const burLis = new THREE.Mesh(lathe([[0, -0.15], [0.5, 0.0], [0.72, 0.5], [0.72, bur.tipLen], [1.0, bur.tipLen + 1.1], [1.0, 9.6], [0, 9.6]], 48, { bevel: 0 }), burLisMat);
  burP.add(burLis);

  /* ── THE THREE NOZZLES on the lower face, at 120°, each aimed at the bur's end; their liseré veille ── */
  const nozzlesP = makePart("nozzles", { lift: -2.5 });
  const AIM = v3(nozzles.aim);
  const rimMats = [];
  const nozzleGroups = nozzles.at.map((deg) => {
    const a = deg * DEG;
    const g = new THREE.Group();
    g.userData.part = nozzlesP.userData.part;
    const base = new THREE.Vector3(Math.cos(a) * nozzles.r, nozzles.y, Math.sin(a) * nozzles.r);
    g.position.copy(base);
    g.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), AIM.clone().sub(base).normalize());
    addMesh(g, lathe([[0, -0.62], [0.55, -0.62], [0.7, -0.25], [0.78, 0.25], [0, 0.25]], 32, { bevel: 0.08, round: 2 }), M.mid(), { edgeOpacity: 0.6 });
    addMesh(g, cyl(0.24, 0.04, 0, 20), solid(0x050607, { rough: 0.9 }), { pos: [0, -0.64, 0], edges: false });
    const rim = glow(BRAND.veille, 1.2);
    rimMats.push(rim);
    addMesh(g, new THREE.TorusGeometry(0.42, 0.11, 10, 40), rim, { pos: [0, -0.64, 0], rot: [Math.PI / 2, 0, 0], edges: false });
    nozzlesP.add(g);
    return { g, base, out: new THREE.Vector3(Math.cos(a), 0, Math.sin(a)) };
  });

  /* ── THE NECK (from the head toward +x), the collar at the bend, THE HANDLE (rising 20°), the hose ── */
  const neckP = makePart("neck", { lift: 0 });
  const neckGeo = lathe([[0, 0], [4.35, 0], [3.75, 2.2], [3.6, 6], [3.75, 14], [3.98, 19.9], [3.72, 20.3], [3.98, 20.7], [4.4, neck.x1 - neck.x0], [0, neck.x1 - neck.x0]], 64, { bevel: 0.16, round: 2 });
  addMesh(neckP, neckGeo, M.dark(), { pos: [neck.x0, neck.y, 0], rot: [0, 0, -Math.PI / 2], edgeOpacity: 0.5 });
  const collarGeo = lathe([[0, -2.2], [4.75, -2.2], [5.05, -1.7], [5.05, 1.7], [4.75, 2.2], [0, 2.2]], 64, { bevel: 0.15, round: 2 });
  addMesh(neckP, collarGeo, M.mid(), { pos: B, rot: [0, 0, tilt / 2 - Math.PI / 2], edgeOpacity: 0.55 });
  const handleP = makePart("handle", { lift: 0 });
  const grip = [];
  for (let i = 0; i < 4; i++) grip.push([5.8, 9 + i * 2.4], [5.42, 9.5 + i * 2.4], [5.8, 10 + i * 2.4]);
  const handleGeo = lathe([[0, 1.6], [4.7, 1.6], [5.45, 4.2], [5.8, 8], ...grip, [5.8, 76], [5.35, 84], [5.05, 88.4], [0, 88.4]], 64, { bevel: 0.14, round: 2 });
  addMesh(handleP, handleGeo, M.dark(), { pos: B, rot: alongHandle, edgeOpacity: 0.5 });
  const couplingGeo = lathe([[0, 88.4], [5.35, 88.4], [5.35, 93.6], [4.7, handle.len], [0, handle.len]], 64, { bevel: 0.15, round: 2 });
  addMesh(handleP, couplingGeo, M.mid(), { pos: B, rot: alongHandle, edgeOpacity: 0.55 });
  const hoseP = makePart("hose", { lift: 0 });
  addMesh(hoseP, lathe([[0, 0], [4.4, 0], [4.1, 2.5], [3.45, 9], [0, 9]], 48, { bevel: 0.12, round: 2 }), solid(0x2b3135, { rough: 0.62 }), { pos: HANDLE_END, rot: alongHandle, edgeOpacity: 0.45 });
  {
    // the hose: dark, sheathed, fading into the dark (vertex colours: black on black is « gone »)
    const g = lathe([[0, 0], [hose.r, 0], [hose.r, hose.stub], [0, hose.stub]], 48, { bevel: 0 });
    const p = g.attributes.position;
    const col = new Float32Array(p.count * 3);
    for (let i = 0; i < p.count; i++) {
      const k = 1 - 0.97 * smooth(0.2, 0.95, p.getY(i) / hose.stub);
      col.set([k, k, k], i * 3);
    }
    g.setAttribute("color", new THREE.BufferAttribute(col, 3));
    const m = solid(0x252a2e, { rough: 0.6 });
    m.vertexColors = true;
    addMesh(hoseP, g, m, { pos: HANDLE_END, rot: alongHandle, edges: false });
  }
  // the neck and the handle in X-ray (skin 0)
  const skinGlass = new THREE.Group();
  const skinMats = [];
  const skinEdges = [];
  for (const [geo, pos, rot] of [[neckGeo, [neck.x0, neck.y, 0], [0, 0, -Math.PI / 2]], [collarGeo, B, [0, 0, tilt / 2 - Math.PI / 2]], [handleGeo, B, alongHandle], [couplingGeo, B, alongHandle]]) {
    const m = glass(BRAND.ink, { base: 0, rim: 0.14, power: 3, edge: 0.32, spec: 0.08, through: 0.08 });
    const mesh = new THREE.Mesh(geo, m);
    mesh.position.set(...pos);
    mesh.rotation.set(...rot);
    asShell(mesh, 20);
    const e = edgesOf(geo, { color: BRAND.ink, width: 1.8, opacity: 0.4 });
    mesh.add(e);
    skinMats.push(m);
    skinEdges.push(e.material);
    skinGlass.add(mesh);
  }

  /* ── THE CONDUITS: air (ink, the big one) above, water (veille) below; spray air and exhaust thin, pale, behind ──
   * Each runs from the hose's stub end to the housing's wall (a lit tube: « outer »), then, inside the head, as light
   * only (« inner »): the air to the inlet and the cups, the water down to the ring over the three nozzles. They never meet. */
  const R_AIR = 1.25;
  const R_WATER = 0.85;
  const airOuter = [onHose(hose.stub, 1.2, 0), onHose(20, 1.2, 0), onHose(2, 1.4, 0), onHandle(88, 1.9, 0), onHandle(60, 1.9, 0), onHandle(20, 1.9, 0), onHandle(5, 1.8, 0), [27.5, 17.5, 0], [20, 17.5, 0], [11, 17.4, -0.3], [7.4, 16.8, -0.8], [6.3, 16.3, -1.1]];
  const airInner = [[5.5, 16.1, -1.35], [4.6, 16.0, -1.55], [3.95, 16, -1.6]];
  const waterOuter = [onHose(hose.stub, -1.3, 0), onHose(20, -1.3, 0), onHose(2, -1.5, 0), onHandle(88, -1.9, 0), onHandle(60, -1.9, 0), onHandle(20, -1.9, 0), onHandle(5, -1.8, 0), [27.5, 14.5, 0], [20, 14.5, 0], [11, 14.6, 0.3], [7.6, 14.4, 0.7], [6.4, 13.9, 0.9]];
  const waterInner = [[5.5, 13.1, 1.0], [5.15, 11.6, 1.05], [4.6, 10.55, 0.95]];
  const sprayAirPath = [onHose(hose.stub, -0.2, -1.5), onHose(2, -0.3, -1.7), onHandle(88, -0.6, -2.4), onHandle(20, -0.6, -2.4), onHandle(5, -0.6, -2.3), [27.5, 15.6, -2.0], [11, 15.6, -2.0], [7.2, 15.2, -2.0], [6.2, 14.6, -1.9]];
  const exhaustPath = [onHose(hose.stub, 0.3, -1.7), onHose(2, 0.4, -1.9), onHandle(88, 0.9, -2.6), onHandle(20, 0.9, -2.6), onHandle(5, 0.9, -2.5), [27.5, 16.4, -2.2], [11, 16.5, -2.2], [7.3, 17.2, -2.0], [6.0, 18.2, -1.7]];
  const conduits = new THREE.Group();
  const tubeOf = (pts, r, mat, seg = 260) => {
    const mesh = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(v3), false, "centripetal"), seg, r, 14, false), mat);
    mesh.receiveShadow = true;
    conduits.add(mesh);
    return mesh;
  };
  tubeOf(airOuter, R_AIR, solid(0x8b867d, { rough: 0.55, metal: 0.1 }));
  tubeOf(waterOuter, R_WATER, solid(0x26302f, { rough: 0.45, metal: 0.1 }));
  const paleMats = [];
  for (const [pts, r] of [[sprayAirPath, 0.5], [exhaustPath, 0.9]]) {
    const m = glass(BRAND.ink, { base: 0, rim: 0.3, power: 2, edge: 0.3 });
    const mesh = tubeOf(pts, r, m, 200);
    asShell(mesh, 12);
    paleMats.push(m);
  }
  const airFlow = flowTube([...airOuter, ...airInner], { r: R_AIR * 1.07, minPx: 3.5, color: BRAND.ink });
  const LA = airFlow.L;
  const LA_IN = airFlow.curve.getLength() - new THREE.CatmullRomCurve3(airOuter.map(v3), false, "centripetal").getLength();
  const waterFlow = flowTube([...waterOuter, ...waterInner], { r: R_WATER * 1.08, minPx: 3, color: BRAND.veille });
  const LW = waterFlow.L;
  const LW_OUT = new THREE.CatmullRomCurve3(waterOuter.map(v3), false, "centripetal").getLength();
  const ring = flowTube(circle(4.45, 10.4, 48).slice(0, 48), { r: 0.5, minPx: 2.5, color: BRAND.veille, seg: 120, closed: true });
  const exhaustFlow = flowTube(exhaustPath.slice().reverse(), { r: 0.95, minPx: 2.5, color: BRAND.ink, seg: 200 });
  const swirl = flowTube(circle(4.75, rotor.y, 48).slice(0, 48), { r: 0.42, minPx: 2.5, color: BRAND.ink, seg: 120, closed: true });
  conduits.add(airFlow.mesh, waterFlow.mesh, ring.mesh, exhaustFlow.mesh, swirl.mesh);
  // where the air strikes the cups: a light that has a place
  const impactMat = softGlow(1.6);
  const impact = new THREE.Mesh(new THREE.SphereGeometry(1.25, 24, 16), impactMat);
  impact.position.set(3.7, rotor.y, -1.7);
  conduits.add(impact);
  // the air's head, sampled once (no allocation when a label rides it)
  const AIR_N = 240;
  const airPts = airFlow.curve.getSpacedPoints(AIR_N).flatMap((p) => [p.x, p.y, p.z]);

  /* ── THE SPRAY: three jets that converge on the bur's end, the mist, the heat carried away ── */
  const sprayG = new THREE.Group();
  const jetMats = nozzleGroups.map(({ base }) => {
    const from = base.clone().add(AIM.clone().sub(base).normalize().multiplyScalar(0.7));
    const len = from.distanceTo(AIM);
    const m = jetMaterial();
    m.uniforms.uLen.value = len;
    const mesh = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.32, len, 16, 24, true), m);
    mesh.position.copy(from).add(AIM).multiplyScalar(0.5);
    mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), from.clone().sub(AIM).normalize());
    mesh.renderOrder = 5;
    mesh.frustumCulled = false;
    sprayG.add(mesh);
    return m;
  });
  const splashMat = softGlow(1.8);
  const splash = new THREE.Mesh(new THREE.SphereGeometry(0.9, 24, 16), splashMat);
  splash.position.copy(AIM);
  const mist = makeDrops({ count: 320, seed: 551, origin: [0, 0, 0], r: [0.5, 2.0], y: [0.2, 2.6], speed: [5, 14], lift: [0.45, 1.35], life: 1.35, streak: 0.06, size: 0.1, minPx: 2.2, grav: 3 });
  const carry = makeDrops({ count: 40, seed: 552, origin: [0, 0, 0], r: [0.15, 0.7], y: [0.0, 0.9], speed: [7, 16], lift: [0.6, 1.42], life: 1.15, streak: 0.08, size: 0.2, minPx: 3, grav: 2 });
  carry.mat.uniforms.uColor.value.copy(SIGNAL);
  sprayG.add(splash, mist.mesh, carry.mesh);

  /* ── the bench's enamel block (« elle n'a presque pas de force ») ── */
  const blockP = makePart("block", { lift: 0 });
  const blockMat = solid(0xe4ddcc, { rough: 0.88 });
  blockMat.userData.finish = false;
  addMesh(blockP, box(10, 5, 8, 0.6), blockMat, { pos: [0, -2.68, 0], edgeOpacity: 0.7 });

  root.add(headP, headGlass, capP, bearingTop, rotorP, bearingLow, chuckP, burP, nozzlesP, neckP, handleP, hoseP, skinGlass, conduits, sprayG, blockP);
  const parts = { head: headP, cap: capP, bearingTop, rotor: rotorP, bearingLow, chuck: chuckP, bur: burP, nozzles: nozzlesP, neck: neckP, handle: handleP, hose: hoseP, block: blockP };

  // the anchors (labels): on the side of a part that faces the usual camera (az ≈ −35: −x, +z)
  const face = (r, y) => [-0.56 * r, y, 0.83 * r];
  const handleMid = onHandle(42, 0, 0);
  const A = {
    tip: anchor(burP, 0, 0, 0),
    bur: anchor(burP, 0, 2.2, 0),
    chuck: anchor(chuckP, ...face(1.15, 16.4)),
    rotor: anchor(rotorP, 0, rotor.y, 0),
    cups: anchor(rotorP, ...face(3.8, rotor.y)),
    bearingTop: anchor(bearingTop, ...face(2.1, bearings.y[1] + 0.3)),
    bearingLow: anchor(bearingLow, ...face(2.1, bearings.y[0] + 0.3)),
    nozzles: anchor(nozzlesP, 0, nozzles.y - 0.7, 0),
    nozzle0: anchor(nozzleGroups[0].g, 0, -0.65, 0),
    nozzle1: anchor(nozzleGroups[1].g, 0, -0.65, 0),
    nozzle2: anchor(nozzleGroups[2].g, 0, -0.65, 0),
    jet: anchor(root, ...nozzles.aim),
    head: anchor(headP, 0, (head.y0 + head.y1) / 2, 0),
    cap: anchor(capP, 0, head.y1 + cap.h + 0.4, 0),
    neck: anchor(neckP, (neck.x0 + neck.x1) / 2, neck.y + 3.8, 0),
    handle: anchor(handleP, handleMid[0] + n[0] * 5.8, handleMid[1] + n[1] * 5.8, 0),
    air: anchor(root, ...onHandle(42, 1.9, 0)),
    water: anchor(root, ...onHandle(42, -1.9, 0)),
    hose: anchor(hoseP, ...hoseEnd),
    block: anchor(blockP, 0, -0.18, 0),
    airHead: anchor(root, ...airOuter[0]),
  };

  // the exploded view, short and wide (the subject band of a vertical frame is ≈ 720 px high): the cap straight up, the two
  // bearings out of the housing (up / down) then aside to its left, framing the turbine; the crown and the chuck-with-bur down
  const exploding = [
    { part: capP, dy: 7.5, dx: 0, out: 0, delay: 0, span: 0.6 },
    { part: bearingTop, dy: 3, dx: -9.8, out: 4.8, delay: 0.06, span: 0.7 },
    { part: bearingLow, dy: -3, dx: -9.8, out: -4.6, delay: 0.1, span: 0.7 },
    { part: chuckP, dy: -10, dx: 0, out: 0, delay: 0.2, span: 0.62 },
    { part: burP, dy: -10, dx: 0, out: 0, delay: 0.2, span: 0.62 },
  ];
  const lit = { rotor: edgeMats(rotorP), bur: edgeMats(burP), low: edgeMats(bearingLow), top: edgeMats(bearingTop) };
  const flows = [airFlow.mat, waterFlow.mat, ring.mat, exhaustFlow.mat, swirl.mat];

  return {
    root, parts, A,
    update(p, time) {
      const bench = !!p.bench;
      const k = bench ? clamp01(p.explode ?? 0) : 0;
      const skin = clamp01(p.skin ?? 1);
      const spin = clamp01(p.spin ?? 0);
      const air = p.air ?? 0;
      const water = clamp01(p.water ?? 0);
      const spray = clamp01(p.spray ?? 0);
      const mistK = clamp01(p.mist ?? 0);
      const cool = clamp01(p.cool ?? 0);
      const carryK = clamp01(p.carry ?? 0);

      /* the exploded view (bench only) */
      for (const e of exploding) {
        const u = clamp01((k - e.delay) / e.span);
        if (!e.out) {
          const w = settle(u);
          e.part.position.set(e.dx * w, e.dy * w, 0);
          continue;
        }
        // out along the axis first (a bearing cannot cross the housing's wall), then aside
        const w1 = easeInOut(clamp01(u / 0.42));
        const w2 = settle(clamp01((u - 0.36) / 0.64));
        e.part.position.set(e.dx * w2, e.out * w1 * (1 - w2) + e.dy * w2, 0);
      }
      const uN = settle(clamp01((k - 0.14) / 0.6));
      for (const z of nozzleGroups) z.g.position.copy(z.base).addScaledVector(z.out, 4.2 * uN).setY(nozzles.y - 2.6 * uN);
      const ex = smooth(0.0, 0.08, k); // what only holds assembled (the water's ring, the jets) leaves at once

      /* the housing turns to glass: exploded, or seen through (skin 0) */
      const gH = Math.max(smooth(0.06, 0.42, k), 1 - smooth(0.08, 0.7, skin));
      setPartOpacity(headP, 1 - smooth(0.0, 0.85, gH));
      headGlassMat.uniforms.uAmount.value = gH;
      headGlassEdges.material.opacity = 0.5 * gH;
      headGlass.visible = gH > 0.003;

      /* the neck and the handle: full (skin 1) → glass (skin 0) */
      const sA = smooth(0.25, 0.95, skin);
      const gS = 1 - smooth(0.05, 0.75, skin);
      setPartOpacity(neckP, sA);
      setPartOpacity(handleP, sA);
      for (const m of skinMats) m.uniforms.uAmount.value = gS;
      for (const m of skinEdges) m.opacity = 0.4 * gS;
      skinGlass.visible = gS > 0.003;
      for (const m of paleMats) m.uniforms.uAmount.value = 0.8 * Math.max(gS, 0.0);

      /* the wheel, the bearings, the bur: slow turns by `turn`; above spin 0.08 a lit blur */
      const ang = (p.turn ?? 0) * Math.PI * 2;
      rotorSpin.rotation.y = ang;
      burSpin.rotation.y = ang;
      for (const b of bearingParts) {
        b.inner.rotation.y = ang;
        b.balls.rotation.y = -ang * 0.58; // the balls roll: their cage turns at a bit under half (seen from the inner ring)
      }
      const blur = smooth(0.05, 0.13, spin);
      fadeMat(cupMat, 1 - 0.93 * blur);
      for (const c of cups) {
        c.visible = blur < 0.995;
        c.castShadow = blur < 0.4;
      }
      fadeMesh(swept, blur);
      for (const b of bearingParts) {
        fadeMat(b.ballMat, 1 - 0.9 * blur);
        for (const m of b.ballMeshes) m.visible = blur < 0.995;
        fadeMesh(b.ballRing, blur);
      }
      fadeMesh(grit, 1 - blur);
      fadeMesh(tipBlur, blur);
      veilMat.uniforms.uAmount.value = 0.55 * blur;
      veil.visible = blur > 0.01;

      /* the liserés of the part the voice names */
      const lR = clamp01(p.litRotor ?? 0);
      const lB = clamp01(p.litBur ?? 0);
      const lN = clamp01(p.litNozzles ?? 0);
      const lG = clamp01(p.litBearings ?? 0);
      lightEdges(lit.rotor, lR);
      for (const l of rotorLis) l.material.opacity = lR;
      lightEdges(lit.bur, lB);
      burLisMat.uniforms.uAmount.value = 0.9 * lB;
      burLis.visible = lB > 0.01;
      lightEdges(lit.low, lG);
      lightEdges(lit.top, lG);
      for (const b of bearingParts) for (const l of b.lis) l.material.opacity = lG;
      for (const m of rimMats) setGlow(m, 0.95 + 1.7 * lN);

      /* THE AIR: its head runs AIR_SPLIT → 1, it flows at 1, its tail runs 1 + AIR_SPLIT → 2 */
      for (const m of flows) m.uniforms.uTime.value = time;
      const into = (air - AIR_SPLIT) / (1 - AIR_SPLIT);
      const sHead = air <= AIR_SPLIT ? -10 : air >= 1 ? LA + 10 : clamp01(into) * LA;
      const out = (air - 1 - AIR_SPLIT) / (1 - AIR_SPLIT);
      const sTail = air <= 1 + AIR_SPLIT ? -10 : air >= 2 ? LA + 10 : clamp01(out) * LA;
      const full = smooth(0.92, 1.0, air) * (1 - smooth(1.9, 2.0, air));
      const AU = airFlow.mat.uniforms;
      AU.uHead.value = sHead;
      AU.uTail.value = sTail;
      AU.uFill.value = air > AIR_SPLIT && air < 2 ? 0.62 : 0;
      AU.uDash.value = full;
      AU.uSpeed.value = 24;
      AU.uPeriod.value = 6.5;
      AU.uGlow.value = air > AIR_SPLIT && air < 1 ? 1.5 * smooth(AIR_SPLIT, AIR_SPLIT + 0.03, air) : 0;
      {
        const s = clamp01(sHead / LA) * AIR_N;
        const i = Math.min(AIR_N - 1, Math.floor(s));
        const f = s - i;
        A.airHead.position.set(
          airPts[i * 3] + (airPts[i * 3 + 3] - airPts[i * 3]) * f,
          airPts[i * 3 + 1] + (airPts[i * 3 + 4] - airPts[i * 3 + 1]) * f,
          airPts[i * 3 + 2] + (airPts[i * 3 + 5] - airPts[i * 3 + 2]) * f,
        );
      }
      // at the cups: the strike, while air reaches them; the swirl round the wheel and the exhaust breathing, in the glass
      const atCups = smooth(LA - 4, LA, sHead) * (1 - smooth(LA - 6, LA, sTail));
      impactMat.uniforms.uColor.value.copy(INK).multiplyScalar(0.95 * atCups * (0.88 + 0.12 * Math.sin(time * 9.0)));
      impact.visible = atCups > 0.002;
      const SW = swirl.mat.uniforms;
      SW.uHead.value = 1e4;
      SW.uTail.value = -10;
      SW.uFill.value = 0.75 * atCups * gH;
      SW.uDash.value = 1;
      SW.uSpeed.value = -13; // the swirl runs the way the wheel turns
      SW.uPeriod.value = 3.7;
      swirl.mesh.visible = SW.uFill.value > 0.002;
      const EX = exhaustFlow.mat.uniforms;
      EX.uHead.value = 1e4;
      EX.uTail.value = -10;
      EX.uFill.value = 0.4 * atCups * gS * (0.75 + 0.25 * Math.sin(time * 2.4));
      EX.uDash.value = 1;
      EX.uSpeed.value = 16;
      EX.uPeriod.value = 7;
      exhaustFlow.mesh.visible = EX.uFill.value > 0.002;
      // inside the head the air is light only: shown where the head is glass (and always outside it, behind the skin)
      AU.uEnd.value = gH > 0.02 ? 1e4 : LA - LA_IN + 0.5;

      /* THE WATER: still in its conduit (veille), running to the nozzles once the spray is on */
      const WU = waterFlow.mat.uniforms;
      WU.uHead.value = 1e4;
      WU.uTail.value = -10;
      WU.uFill.value = 0.8 * water;
      WU.uDash.value = smooth(0.0, 0.12, spray) * water;
      WU.uSpeed.value = 18;
      WU.uPeriod.value = 5;
      WU.uEnd.value = LW_OUT + (LW - LW_OUT + 0.8) * (1 - ex) * (gH > 0.02 ? 1 : 0);
      waterFlow.mesh.visible = water > 0.002;
      const RU = ring.mat.uniforms;
      RU.uHead.value = 1e4;
      RU.uTail.value = -10;
      RU.uFill.value = 0.8 * water * gH * (1 - ex);
      RU.uDash.value = WU.uDash.value;
      RU.uSpeed.value = 9;
      RU.uPeriod.value = 3.5;
      ring.mesh.visible = RU.uFill.value > 0.002;

      /* THE SPRAY: the jets' reach, their colour (ink → veille), the mist, the heat carried off */
      const live = 1 - ex;
      const hue = cool;
      for (const m of jetMats) {
        m.uniforms.uReach.value = spray;
        m.uniforms.uTime.value = time;
        m.uniforms.uGain.value = 0.5 * smooth(0.0, 0.06, spray) * live;
        m.uniforms.uColor.value.copy(INK).lerp(VEILLE, hue);
      }
      sprayG.visible = live > 0.002 && (spray > 0.002 || mistK > 0.002 || carryK > 0.002);
      const hit = smooth(0.9, 1.0, spray) * live;
      splashMat.uniforms.uColor.value.copy(INK).lerp(VEILLE, hue).multiplyScalar(0.32 * hit);
      splash.visible = hit > 0.002;
      const MU = mist.mat.uniforms;
      MU.uTime.value = time;
      MU.uAmount.value = mistK;
      MU.uOpen.value = mistK;
      MU.uGain.value = 0.62 * live * smooth(0.0, 0.1, mistK);
      MU.uColor.value.copy(INK).lerp(VEILLE, hue);
      mist.mesh.visible = mistK > 0.002;
      const CU = carry.mat.uniforms;
      CU.uTime.value = time;
      CU.uAmount.value = carryK;
      CU.uOpen.value = 0.5 + 0.5 * mistK;
      CU.uGain.value = 1.3 * live * smooth(0.0, 0.1, carryK);
      carry.mesh.visible = carryK > 0.002;

      /* the enamel block rises under the tip (bench) */
      const b = bench ? clamp01(p.block ?? 0) : 0;
      setPartOpacity(blockP, smooth(0, 0.4, b));
      blockP.position.y = -7 * (1 - easeInOut(b));
    },
  };
}
