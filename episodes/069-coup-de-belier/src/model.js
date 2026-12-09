// DOSSIER 069 — THE ANTI-BÉLIER, a Caleffi-525-like water hammer arrester at true size (84.5 × Ø 46 mm). Solid and painted.
// docs/069-decors.md « model.js ». What it is, from the bottom up (the tee's centre is the root, +y the body's axis):
//   · the TEE: raw brass, its passage along z — the 3/4" female SWIVEL NUT on −z (it screws on the tap), the 3/4" male
//     thread on +z (it takes the hose); a boss rises from it into the body
//   · the BODY: polished brass, a wrench hex at its foot, a can Ø 4.6 standing up; the CAP on top (a band and a dome)
//   · inside: the OPEN CHAMBER at the bottom (the line's water), the PISTON (grey polymer) and its two black O-RINGS,
//     the CLOSED CHAMBER above it (the AIR, veille), the stainless SPRING between the piston and the cap
// `inside` turns the body and the cap to glass (the tee stays solid). `explode` takes it apart along its axis, top first:
// the cap, then the spring (which springs out to its free length), then the piston and its rings; the swivel nut backs
// off along z last; the body and the tee stay put. `compare` lays a capped copper tube, cut open, beside it (the chute).
//
//   buildSystem() → { root, parts, A, update(p, time, px) }
//   parts   tee nut body cap piston seals spring air water rigid — each its own materials
//   A       tee nut body piston seals air spring cap top rigid rigidEnd
//   p       bench fitted inside explode piston air litBody litPiston litSpring front surge compare mood   (world.js FIRST)
import * as THREE from "three";
import { makePart, addMesh, solid, glass, asShell, cyl, lathe, placed, anchor, setPartOpacity } from "@kit/build3d.js";
import { BRAND } from "@kit/brand.js";
import { AB, RIGID, BENCH, FRONT, PATH } from "./plan.js";

const TAU = Math.PI * 2;
const clamp01 = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);
const smooth = (a, b, x) => {
  const u = clamp01((x - a) / (b - a));
  return u * u * (3 - 2 * u);
};
const easeInOut = (u) => (u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2);
const easeOut = (u) => 1 - (1 - u) * (1 - u) * (1 - u);
// the kit's settle (build3d.js explode): leaves fast, arrives with a slight overshoot — parts have weight
const settle = (u) => easeInOut(u) + Math.sin(Math.PI * u) * Math.sin(Math.PI * u) * 0.055 * (u > 0.5 ? 1 : 0.25);

/* ── the cotes, local cm (the tee's centre at 0) ── */
const TEE_R = 1.28; //                    the tee's core, along z
const PASS = (AB.passage[1] - AB.passage[0]) / 2; // 2.5: the passage runs z −2.5 (tap) … +2.5 (hose)
const BOSS = 1.45; //                      top of the boss = foot of the body's hex
const HEX = [1.45, 2.15]; //               the body's wrench hex
const CAN = [2.15, 6.3]; //                the can
const R = AB.bodyR; //                     2.3
const BORE = 1.82; //                      inside the can
const CAP = [6.2, 6.85]; //                the cap's band (a cup over the can's top)
const TOP = AB.height - TEE_R; //          7.17: the dome's crown (84.5 mm from the tee's underside)
const CEIL = 6.15; //                      underside of the cap: the closed chamber's roof
const PIS = { bot: 3.2, h: 0.85, stroke: 1.3, grooves: [3.4, 3.83] };
const SPR = { r: 1.42, wire: 0.095, turns: 4.5, dead: 0.45, free: 2.3 };
// exploded (k = 1): every part with air around it — and (retouche 08/12, « Alors… on l'ouvre » the most careful shot of
// the film) no longer a narrow column: the parts climb out of the can, then step sideways along LAT (screen-right from the
// bench's usual az −40…−54), a rising diagonal — piston and its two seals, spring, cap — while the swivel nut backs off far
// along the tee the other way. Cap higher (5.45 → 6.3), seals apart (0.55 → 1.0), nut 2.2 → 4.6.
const EXP = { cap: 6.3, springBot: 9.6, piston: 4.0, sealGap: 1.0, sealScale: 1.14, nut: 4.6 };
const LAT = { dir: [Math.SQRT1_2, Math.SQRT1_2], piston: 1.5, spring: 2.6, cap: 3.6 };
// each part's window in `explode` (top first, ≈ 0.08 s apart under a 1.2 s power2.out)
const WIN = { cap: [0, 0.55], spring: [0.08, 0.55], piston: [0.16, 0.55], seals: [0.2, 0.55], nut: [0.3, 0.55] };
// the sideways step: once the part is out of the can (a later window), so nothing slides through the brass wall
const WLAT = { cap: [0.08, 0.5], spring: [0.38, 0.45], piston: [0.46, 0.45] };
const win = (k, [d, s]) => settle(clamp01((k - d) / s));

/* ── the front: the same band as tuyau.js (FRONT.len, a sharp head, a fading tail) ── */
const JUNCTION = (PATH.flex + PATH.tee) / 2; // 69.5: where the passage meets the body's well (the tee's centre)

const INK = new THREE.Color(BRAND.ink);
const VEILLE = new THREE.Color(BRAND.veille);
const SIGNAL = new THREE.Color(BRAND.signal);

/** The water in the open chamber: dark, a pale lip, ink filets while it fills, the signal front rising in it. */
function waterMaterial() {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTop: { value: 3 }, uHead: { value: -1 }, uLen: { value: 2.6 }, uHot: { value: 0 },
      uFill: { value: 0 }, uInk: { value: INK }, uSignal: { value: SIGNAL },
    },
    vertexShader: /* glsl */ `
      varying vec3 vN; varying vec3 vV; varying float vY; varying float vAng;
      void main() {
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz);
        vY = position.y; vAng = atan(position.z, position.x);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */ `
      uniform float uTop, uHead, uLen, uHot, uFill; uniform vec3 uInk, uSignal;
      varying vec3 vN; varying vec3 vV; varying float vY; varying float vAng;
      void main() {
        if (vY > uTop) discard;
        float f = clamp(1.0 - abs(dot(normalize(vN), normalize(vV))), 0.0, 1.0);
        vec3 col = vec3(0.022, 0.03, 0.038) + uInk * (0.03 + 0.5 * pow(f, 3.0));
        // the lip of the water: a fine pale line at its surface
        col += uInk * 0.6 * smoothstep(uTop - 0.1, uTop - 0.02, vY);
        // filets while it fills: eight lanes, their dashes ride up with the surface
        float lane = abs(fract(vAng * 8.0 / 6.2831853) - 0.5);
        float filet = (1.0 - smoothstep(0.015, 0.045, lane)) * smoothstep(0.1, 0.3, fract((uTop - vY) / 0.9)) * (1.0 - smoothstep(0.75, 0.95, fract((uTop - vY) / 0.9)));
        col += uInk * 0.4 * filet * uFill;
        // the front: a band of pressure in the water, its head sharp (held under the piston), its tail fading down
        if (uHot > 0.0) {
          float d = uHead - vY;
          float band = smoothstep(-0.08, 0.04, d) * pow(clamp(1.0 - d / uLen, 0.0, 1.0), 1.5);
          col += uSignal * band * uHot;
        }
        gl_FragColor = vec4(col, 1.0);
      }`,
  });
}

/** The air in the closed chamber: a lit volume, brighter at its rim, veille. Additive: the spring shows through it. */
function airMaterial() {
  return new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { uK: { value: 0 }, uColor: { value: VEILLE } },
    vertexShader: /* glsl */ `
      varying vec3 vN; varying vec3 vV; varying float vY;
      void main() {
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); vY = position.y;
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */ `
      uniform float uK; uniform vec3 uColor; varying vec3 vN; varying vec3 vV; varying float vY;
      void main() {
        if (uK < 0.002) discard;
        float f = clamp(1.0 - abs(dot(normalize(vN), normalize(vV))), 0.0, 1.0);
        float light = 0.07 + 0.93 * pow(f, 2.2);
        light *= 0.75 + 0.25 * smoothstep(0.0, 1.0, vY); // a little denser under the cap
        gl_FragColor = vec4(uColor * light * uK, 1.0);
      }`,
  });
}

/** The capped tube's water: a front that bounces end to end without fading (the unfolded path, period 2L). */
function rigidWaterMaterial(L) {
  return new THREE.ShaderMaterial({
    uniforms: { uHead: { value: 0 }, uL: { value: L }, uLen: { value: 6 }, uHot: { value: 0 }, uInk: { value: INK }, uSignal: { value: SIGNAL } },
    vertexShader: /* glsl */ `
      varying vec3 vN; varying vec3 vV; varying float vS;
      void main() {
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); vS = position.z;
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */ `
      uniform float uHead, uL, uLen, uHot; uniform vec3 uInk, uSignal; varying vec3 vN; varying vec3 vV; varying float vS;
      float band(float d) { return smoothstep(-0.1, 0.05, d) * pow(clamp(1.0 - d / uLen, 0.0, 1.0), 1.5); }
      void main() {
        float f = clamp(1.0 - abs(dot(normalize(vN), normalize(vV))), 0.0, 1.0);
        vec3 col = vec3(0.028, 0.036, 0.044) + uInk * (0.07 + 0.2 * pow(f, 2.0));
        float P = 2.0 * uL;
        float a = band(mod(uHead - vS, P));            // the wave going one way
        float b = band(mod(uHead - (P - vS), P));      // … and its reflection coming back
        col += uSignal * max(a, b) * uHot;
        gl_FragColor = vec4(col, 1.0);
      }`,
  });
}

/** A coil spring whose length changes without allocating: only the y of its vertices is rewritten. */
function makeSpring(mat) {
  const N = Math.round(SPR.turns * 44);
  const M = 10;
  const count = (N + 1) * (M + 1);
  const pos = new Float32Array(count * 3);
  const nor = new Float32Array(count * 3);
  const frac = new Float32Array(count); // where along the active length each ring sits (0 … 1)
  const dy = new Float32Array(count); //   the wire's own offset in y
  for (let i = 0; i <= N; i++) {
    const t = (i / N) * SPR.turns; // turns from the bottom
    const th = t * TAU;
    // dead coils at both ends (ground flat), the active ones evenly pitched between
    const u = clamp01((t - SPR.dead) / (SPR.turns - 2 * SPR.dead));
    for (let j = 0; j <= M; j++) {
      const ph = (j / M) * TAU;
      const k = i * (M + 1) + j;
      const r = SPR.r + SPR.wire * Math.cos(ph);
      pos[k * 3] = r * Math.cos(th);
      pos[k * 3 + 2] = r * Math.sin(th);
      nor[k * 3] = Math.cos(ph) * Math.cos(th);
      nor[k * 3 + 1] = Math.sin(ph);
      nor[k * 3 + 2] = Math.cos(ph) * Math.sin(th);
      frac[k] = u + (t < SPR.dead ? (t / SPR.dead) * 0.012 : t > SPR.turns - SPR.dead ? -((SPR.turns - t) / SPR.dead) * 0.012 : 0);
      dy[k] = SPR.wire * Math.sin(ph);
    }
  }
  const index = [];
  for (let i = 0; i < N; i++) {
    for (let j = 0; j < M; j++) {
      const a = i * (M + 1) + j;
      const b = a + M + 1;
      index.push(a, b, a + 1, b, b + 1, a + 1);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  geo.setAttribute("normal", new THREE.BufferAttribute(nor, 3));
  geo.setIndex(index);
  const mesh = new THREE.Mesh(geo, mat);
  mesh.frustumCulled = false;
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  let lastB = NaN;
  let lastT = NaN;
  return {
    mesh,
    /** Stretch it between y `bot` and `top` (its coil centres sit one wire radius inside). */
    set(bot, top) {
      if (bot === lastB && top === lastT) return;
      lastB = bot;
      lastT = top;
      const span = Math.max(0.2, top - bot - 2 * SPR.wire);
      for (let k = 0; k < count; k++) pos[k * 3 + 1] = bot + SPR.wire + frac[k] * span + dy[k];
      geo.attributes.position.needsUpdate = true;
    },
  };
}

export function buildSystem() {
  const root = new THREE.Group();
  root.name = "antibelier";

  /* ── materials: three greys of brass-and-steel, every part its own ── */
  const brassBody = solid(0xd8b56a, { rough: 0.28, metal: 0.5, coat: 0.15, coatRough: 0.35 }); // polished brass, the hero
  // what faces up takes the key full on: a shade darker, or it blooms into a blob
  // (the bench's rim light comes from behind and above: a shiny face looking up mirrors it straight into the lens)
  const brassCap = solid(0xc4a05a, { rough: 0.58, metal: 0.32 });
  const brassHex = solid(0xc9a75f, { rough: 0.45, metal: 0.42 });
  const brassFace = solid(0x8e7642, { rough: 0.62, metal: 0.35 }); // the can's turned top face, under the cap
  brassBody.userData.finish = false; // polished: no turning rings
  brassCap.userData.finish = false;
  const brassTee = solid(0xb8924c, { rough: 0.36, metal: 0.45 }); //  raw brass, a shade darker
  const brassThread = solid(0xb08a46, { rough: 0.4, metal: 0.45 });
  const brassNut = solid(0xc29c55, { rough: 0.32, metal: 0.45 });
  const bore = solid(0x0d0f11, { rough: 0.9 });
  bore.userData.finish = false;
  const polymer = solid(0x7b838b, { rough: 0.62, metal: 0 }); // the piston: grey polymer
  polymer.emissive = new THREE.Color(BRAND.veille);
  polymer.emissiveIntensity = 0;
  const rubber = solid(0x141619, { rough: 0.55, metal: 0 });
  const steel = solid(0xb7bec4, { rough: 0.4, metal: 0.35 }); //       the spring: stainless
  steel.emissive = new THREE.Color(BRAND.veille);
  steel.emissiveIntensity = 0;
  const stoneMat = solid(0x202327, { rough: 0.7, metal: 0.25 }); //  the bench's pin (dark, matte: it melts into the bench)

  /* ── the tee (stays solid) ── */
  const tee = makePart("tee");
  const alongZ = (g) => placed(g, { rotX: Math.PI / 2 });
  addMesh(tee, alongZ(cyl(TEE_R, 2.3, 0.12)), brassTee, { edgeOpacity: 0.5 });
  addMesh(tee, cyl(1.3, BOSS, 0.1), brassTee, { pos: [0, BOSS / 2, 0], edgeOpacity: 0.5 });
  // the male end, +z: a 3/4" thread (pitch 1.8 mm) around a bore
  const thread = [[0.82, 1.15], [1.22, 1.15]];
  for (let y = 1.3; y < PASS - 0.12; y += 0.18) thread.push([1.21, y], [1.31, y + 0.09]);
  thread.push([1.21, PASS - 0.1], [1.12, PASS], [0.82, PASS], [0.82, 1.15]);
  addMesh(tee, alongZ(lathe(thread, 64, { crease: 30 })), brassThread, { edges: false });
  addMesh(tee, alongZ(cyl(0.83, 0.05, 0, 32)), bore, { pos: [0, 0, PASS - 0.9], edges: false });
  // the spigot the swivel nut turns on, −z
  addMesh(tee, alongZ(cyl(1.08, 0.6, 0.05)), brassTee, { pos: [0, 0, -1.3], edges: false });

  /* ── the swivel nut (−z), its own part: it turns as it screws on, it backs off in the exploded view ── */
  const nut = makePart("nut");
  const nutL = PASS - 1.15;
  addMesh(nut, alongZ(cyl(1.92, nutL, 0.14, 6)), brassNut, { edgeOpacity: 0.55 });
  addMesh(nut, alongZ(cyl(1.16, 0.05, 0, 32)), bore, { pos: [0, 0, -nutL / 2 - 0.01], edges: false });
  const nutHome = -(1.15 + nutL / 2);
  nut.position.z = nutHome;

  /* ── the body: hex foot, can (solid ↔ glass) ── */
  const body = makePart("body");
  addMesh(body, cyl(2.06, HEX[1] - HEX[0], 0.1, 6), brassHex, { pos: [0, (HEX[0] + HEX[1]) / 2, 0], edgeOpacity: 0.5 });
  const can = [[0, CAN[0]], [R - 0.06, CAN[0]], [R, CAN[0] + 0.08], [R, 2.5], [R - 0.07, 2.55], [R - 0.07, 2.65], [R, 2.7], [R, CAN[1] - 0.06], [R - 0.06, CAN[1]]];
  addMesh(body, lathe(can, 96, { bevel: 0.05, round: 2 }), brassBody, { edgeOpacity: 0.45 });
  addMesh(body, lathe([[R - 0.055, CAN[1]], [0, CAN[1]]], 96), brassFace, { edges: false });
  const glassBody = glass(BRAND.ink, { base: 0, rim: 0.22, power: 3, edge: 0.45, spec: 0.3, through: 0.22 });
  const bodyShell = new THREE.Mesh(new THREE.CylinderGeometry(R + 0.005, R + 0.005, CAN[1] - HEX[0], 64, 1, true), glassBody);
  bodyShell.position.y = (HEX[0] + CAN[1]) / 2;
  // the glass lives beside the solid part, not in it: a faded part hides its children
  const glassGroup = new THREE.Group();
  glassGroup.add(bodyShell);
  // the part the voice names: a faint veille rim around the can
  const rimBody = glass(BRAND.veille, { base: 0.02, rim: 0.85, power: 2.2, edge: 0.5 });
  const bodyRim = new THREE.Mesh(new THREE.CylinderGeometry(R + 0.04, R + 0.04, CAN[1] - HEX[0] + 0.05, 64, 1, true), rimBody);
  bodyRim.position.y = bodyShell.position.y;
  bodyRim.renderOrder = 6;
  glassGroup.add(bodyRim);

  /* ── the cap: a band and a dome ── */
  const cap = makePart("cap");
  const dome = [[0, CAP[0]], [R + 0.03, CAP[0]], [R + 0.03, CAP[1]]];
  const a = 2.05;
  const h = TOP - CAP[1];
  const Rs = (a * a + h * h) / (2 * h);
  for (let i = 0; i <= 10; i++) {
    const r = a * (1 - i / 10);
    dome.push([r, CAP[1] + (Math.sqrt(Rs * Rs - r * r) - (Rs - h))]);
  }
  dome.splice(3, 0, [a + 0.1, CAP[1]]);
  addMesh(cap, lathe(dome, 96, { bevel: 0.05, round: 2 }), brassCap, { edgeOpacity: 0.45 });
  const glassCap = glass(BRAND.ink, { base: 0, rim: 0.22, power: 3, edge: 0.45, spec: 0.3, through: 0.22 });
  const capShell = new THREE.Mesh(lathe(dome, 64), glassCap);
  glassGroup.add(capShell);

  /* ── the piston and its O-rings ── */
  const piston = makePart("piston");
  const [g1, g2] = PIS.grooves;
  const pp = [[0, 0], [BORE - 0.06, 0], [BORE, 0.06], [BORE, g1 - 0.09 - PIS.bot], [BORE - 0.16, g1 - 0.09 - PIS.bot], [BORE - 0.16, g1 + 0.09 - PIS.bot],
    [BORE, g1 + 0.09 - PIS.bot], [BORE, g2 - 0.09 - PIS.bot], [BORE - 0.16, g2 - 0.09 - PIS.bot], [BORE - 0.16, g2 + 0.09 - PIS.bot], [BORE, g2 + 0.09 - PIS.bot],
    [BORE, PIS.h - 0.06], [BORE - 0.06, PIS.h], [SPR.r + 0.2, PIS.h], [SPR.r + 0.2, PIS.h - 0.12], [0, PIS.h - 0.12]];
  addMesh(piston, lathe(pp, 96, { bevel: 0.03 }), polymer, { edgeOpacity: 0.35 });
  const seals = makePart("seals");
  const ringA = addMesh(seals, new THREE.TorusGeometry(BORE - 0.07, 0.1, 14, 72), rubber, { rot: [Math.PI / 2, 0, 0], edges: false });
  const ringB = addMesh(seals, new THREE.TorusGeometry(BORE - 0.07, 0.1, 14, 72), rubber, { rot: [Math.PI / 2, 0, 0], edges: false });

  /* ── the spring ── */
  const spring = makePart("spring");
  const coil = makeSpring(steel);
  spring.add(coil.mesh);
  spring.userData.part.mats.add(steel);
  spring.userData.part.meshes.push(coil.mesh);

  /* ── the air, the water ── */
  const airMat = airMaterial();
  const air = makePart("air");
  const airMesh = new THREE.Mesh(new THREE.CylinderGeometry(BORE - 0.04, BORE - 0.04, 1, 48, 1, false).translate(0, 0.5, 0), airMat);
  airMesh.renderOrder = 5;
  air.add(airMesh);
  const waterMat = waterMaterial();
  const water = makePart("water");
  const waterMesh = new THREE.Mesh(new THREE.CylinderGeometry(BORE - 0.03, BORE - 0.03, CEIL - BOSS, 48, 1, false).translate(0, (CEIL + BOSS) / 2, 0), waterMat);
  water.add(waterMesh);

  /* ── the bench's V-block: on the bench the anti-bélier rests on something ── */
  const floorY = -BENCH.lift + 0.41;
  const stand = new THREE.Group();
  const standPart = makePart("stand");
  const vh = -TEE_R - floorY;
  // (retouche 08/12: the 3.4 × 2.8 × 1.9 block read as a box set on the bench) — a slim dark pin on a thin disc, no edges
  addMesh(standPart, cyl(0.42, vh, 0.04), stoneMat, { pos: [0, floorY + vh / 2, 0], edges: false });
  addMesh(standPart, cyl(1.9, 0.1, 0.03), stoneMat, { pos: [0, floorY + 0.05, 0], edges: false });
  stand.add(standPart);

  /* ── the chute's comparison: a capped copper tube, cut open along its length (bench) ── */
  const rigid = makePart("rigid");
  // laid on the bench from RIGID.from to RIGID.to (any horizontal direction): its axis is local z
  const rdx = RIGID.to[0] - RIGID.from[0];
  const rdz = RIGID.to[2] - RIGID.from[2];
  const L = Math.hypot(rdx, rdz);
  const heading = Math.atan2(rdx, rdz);
  const copper = solid(0xbd7a4e, { rough: 0.33, metal: 0.45 });
  const copperCap = solid(0xb06e45, { rough: 0.36, metal: 0.45 });
  // the cut faces up and toward the usual camera (−x, +z): the shell is the half away from it. Shape x turns into
  // (cos h, 0, −sin h) once the axis is laid along the heading h
  const OPEN = [-0.45, 0.75, 0.5];
  const open = Math.atan2(OPEN[1], OPEN[0] * Math.cos(heading) - OPEN[2] * Math.sin(heading));
  const half = (r0, r1) => {
    const s = new THREE.Shape();
    const a0 = open + Math.PI / 2;
    const a1 = open + (3 * Math.PI) / 2;
    s.absarc(0, 0, r1, a0, a1, false);
    if (r0 > 0) s.absarc(0, 0, r0, a1, a0, true);
    else s.lineTo(0, 0);
    return s;
  };
  const tubeGeo = new THREE.ExtrudeGeometry(half(RIGID.r - 0.1, RIGID.r), { depth: L, curveSegments: 32, bevelEnabled: false });
  const tubeMesh = addMesh(rigid, tubeGeo, copper, { edgeOpacity: 0.5, threshold: 40 });
  const rwMat = rigidWaterMaterial(L);
  const rwMesh = new THREE.Mesh(new THREE.ExtrudeGeometry(half(0, RIGID.r - 0.1), { depth: L, curveSegments: 32, bevelEnabled: false }), rwMat);
  const capA = addMesh(rigid, cyl(RIGID.r + 0.08, 0.32, 0.06), copperCap, { rot: [Math.PI / 2, 0, 0], pos: [0, 0, -0.16], edgeOpacity: 0.5 });
  const capB = addMesh(rigid, cyl(RIGID.r + 0.08, 0.32, 0.06), copperCap, { rot: [Math.PI / 2, 0, 0], pos: [0, 0, L + 0.16], edgeOpacity: 0.5 });
  const rigidAxis = new THREE.Group(); // its axis is z, turned along the heading
  rigidAxis.rotation.y = heading;
  rigidAxis.position.set(RIGID.from[0], -BENCH.lift + Math.max(RIGID.from[1], 0.41 + RIGID.r + 0.08), RIGID.from[2]);
  for (const m of [tubeMesh, capA, capB]) rigidAxis.add(m);
  rigidAxis.add(rwMesh);
  rigid.add(rigidAxis);
  const rigidY = rigidAxis.position.y;

  asShell([bodyShell], 20);
  asShell([capShell], 21);

  root.add(tee, nut, body, cap, piston, seals, spring, air, water, stand, rigid, glassGroup);
  const parts = { tee, nut, body, cap, piston, seals, spring, air, water, rigid };
  const solids = [tee, nut, body, cap, piston, seals, spring, standPart];

  const A = {
    tee: anchor(tee, 0, -0.4, 0.6), nut: anchor(nut, 0, -1.2, 0), body: anchor(body, -R * 0.7, 4.3, R * 0.7),
    piston: anchor(piston, -BORE * 0.7, PIS.h / 2, BORE * 0.7), seals: anchor(seals, -BORE * 0.72, 0, BORE * 0.72),
    air: anchor(body, 0, 5.2, 0), spring: anchor(spring, -SPR.r * 0.7, 0, SPR.r * 0.7), cap: anchor(cap, -R * 0.7, 6.6, R * 0.7),
    top: anchor(cap, 0, TOP, 0), rigid: anchor(rigid, (RIGID.from[0] + RIGID.to[0]) / 2, rigidY, (RIGID.from[2] + RIGID.to[2]) / 2),
    rigidEnd: anchor(rigid, RIGID.from[0], rigidY, RIGID.from[2]),
  };
  const springAnchor = A.spring;

  return {
    root, parts, A,
    update(p, time) {
      const onBench = p.bench > 0.5;
      root.visible = onBench || p.fitted > 0.01;
      if (!root.visible) return;

      /* the fitting (scene): it comes in along +z, then the swivel nut turns one turn as it screws on */
      const fit = onBench ? 1 : clamp01(p.fitted);
      const show = smooth(0, 0.3, fit);
      const screw = easeOut(clamp01((fit - 0.2) / 0.65));
      root.position.z = onBench ? 0 : 3 * (1 - screw) + 4 * (1 - show) * (1 - show);
      const pulse = onBench ? 0 : Math.sin(Math.PI * clamp01((fit - 0.8) / 0.2)) * 0.8; // it lights up, once

      /* the chute's loop on the bench: a front enters, climbs, pushes the piston, dies in the air (1.6 s) */
      const cmp = onBench ? clamp01(p.compare) : 0;
      const c = (((time / 1.6) % 1) + 1) % 1;
      const cyclePiston = cmp * 0.65 * (smooth(0.42, 0.62, c) - smooth(0.66, 1.0, c));
      const front = cmp > 0.01 ? 64 + 16 * c : p.front;
      const surge = cmp > 0.01 ? 1 - smooth(0.72, 0.94, c) : p.surge;

      /* the exploded view (bench), top first */
      const k = onBench ? clamp01(p.explode) : 0;
      const eCap = win(k, WIN.cap);
      const eSpr = win(k, WIN.spring);
      const ePis = win(k, WIN.piston);
      const eSeal = win(k, WIN.seals);
      const eNut = win(k, WIN.nut);
      const stroke = Math.max(clamp01(p.piston), cyclePiston) * PIS.stroke;

      // the open parts float (a slow bob, ≤ 0.12 cm, each its own phase): the exploded view is alive while it is held
      const bob = (ph) => k * k * 0.12 * Math.sin(TAU * 0.4 * time + ph);
      const lCap = LAT.cap * win(k, WLAT.cap);
      const lSpr = LAT.spring * win(k, WLAT.spring);
      const lPis = LAT.piston * win(k, WLAT.piston);
      cap.position.set(LAT.dir[0] * lCap, EXP.cap * eCap + bob(0), LAT.dir[1] * lCap);
      capShell.position.copy(cap.position);
      piston.position.set(LAT.dir[0] * lPis, PIS.bot + stroke + EXP.piston * ePis + bob(2.1), LAT.dir[1] * lPis);
      seals.position.copy(piston.position);
      spring.position.set(LAT.dir[0] * lSpr, bob(4.2), LAT.dir[1] * lSpr);
      ringA.position.y = g1 - PIS.bot - EXP.sealGap * eSeal;
      ringB.position.y = g2 - PIS.bot + EXP.sealGap * eSeal;
      const ss = 1 + (EXP.sealScale - 1) * eSeal;
      ringA.scale.set(ss, ss, 1);
      ringB.scale.set(ss, ss, 1);
      nut.position.z = nutHome - EXP.nut * eNut;
      nut.rotation.z = -TAU * (1 - screw) - Math.PI * eNut;

      // the spring sits on the piston and under the cap; once the cap is off it springs out to its free length
      const pisTop = piston.position.y + PIS.h - 0.12;
      const capUnder = CEIL + cap.position.y;
      const sBot = pisTop + (EXP.springBot - pisTop) * eSpr;
      const sTop0 = Math.min(capUnder, pisTop + SPR.free);
      const sTop = sTop0 + (EXP.springBot + SPR.free - sTop0) * eSpr;
      coil.set(sBot, sTop);
      springAnchor.position.y = (sBot + sTop) / 2;

      /* solid ↔ glass: the body and the cap turn to glass, the tee stays solid */
      const ins = clamp01(p.inside);
      const opened = k > 0.01;
      setPartOpacity(tee, show);
      setPartOpacity(nut, show);
      setPartOpacity(body, show * (1 - ins));
      setPartOpacity(cap, show * (1 - ins));
      bodyShell.visible = ins > 0.01;
      capShell.visible = ins > 0.01;
      glassBody.uniforms.uAmount.value = ins * show;
      glassCap.uniforms.uAmount.value = ins * show;
      const inner = ins > 0.01 || opened;
      setPartOpacity(piston, inner ? show : 0);
      setPartOpacity(seals, inner ? show : 0);
      setPartOpacity(spring, inner ? show : 0);
      setPartOpacity(standPart, onBench ? 1 : 0);
      stand.visible = onBench;

      /* the water: under the piston (on the bench it fills with `inside`; in the scene the line keeps it full) */
      const level = onBench && cmp < 0.01 ? smooth(0.15, 1, ins) : 1;
      const pisBot = piston.position.y;
      const wTop = BOSS + (Math.min(pisBot, CAN[1]) - BOSS) * level;
      water.visible = ins > 0.01 && level > 0.01;
      waterMat.uniforms.uTop.value = wTop;
      waterMat.uniforms.uFill.value = onBench ? 1 - smooth(0.85, 1, level) : 0;
      // the front climbs from the tee's centre (PATH 69.5) and stops under the piston; it pales as the piston recedes,
      // and fades as the blow runs on upstream (over one FRONT.len past the piston)
      const pistonNow = stroke / PIS.stroke;
      const climb = (front - JUNCTION) * (PIS.bot / (PATH.tee - JUNCTION)); // at PATH.tee (72) it reaches the piston at rest
      const past = clamp01((front - PATH.tee) / FRONT.len);
      waterMat.uniforms.uHead.value = climb >= PIS.bot - 0.01 ? wTop : Math.min(climb, wTop); // once there, it rides the piston
      waterMat.uniforms.uHot.value = front >= 0 && climb > 0 ? 1.7 * Math.max(0, surge) * (1 - 0.6 * pistonNow) * (1 - past) : 0;

      /* the air: from the piston's top to the cap; denser and brighter as the piston squeezes it */
      const airOn = ins * (1 - smooth(0.04, 0.25, k));
      air.visible = airOn > 0.01;
      airMesh.position.y = pisTop + 0.02;
      airMesh.scale.y = Math.max(0.05, CEIL - pisTop - 0.04);
      const airK = airOn * (0.12 + 0.75 * clamp01(p.air) + 0.4 * cyclePiston) * (1 + 0.7 * pistonNow);
      airMat.uniforms.uK.value = Math.min(1.8, airK);

      /* the part the voice names: faintly veille (≤ 1.2) */
      const lb = Math.max(clamp01(p.litBody), pulse);
      bodyRim.visible = lb > 0.01;
      rimBody.uniforms.uAmount.value = lb * 0.9 * show;
      polymer.emissiveIntensity = 0.55 * clamp01(p.litPiston);
      steel.emissiveIntensity = 0.45 * clamp01(p.litSpring);

      /* the capped tube */
      rigid.visible = cmp > 0.01;
      setPartOpacity(rigid, cmp);
      rwMesh.visible = cmp > 0.01;
      rwMat.uniforms.uHead.value = ((((time / 0.8) % 1) + 1) % 1) * 2 * L;
      rwMat.uniforms.uHot.value = 2.4 * cmp;
    },
  };
}
