// DOSSIER 066 — Pneus hiver : THE ROAD. A small mountain road on a frozen morning, and the braking test that is run on
// it. The frame is still: the cars move, not the road (the other way round from 014 and 025).
//
//   buildRoute({ other = true, walker = true } = {}) → { group, A, update(P, time, px) }
//     group   added to the scene by world.js, never moved by it: the ROAD's frame (plan.js) — the origin on the road's
//             axis at the crosswalk's near edge, the cars drive toward −z, +x is their right
//     A       anchors (Object3D, they follow what they mark): mine, other (each car's centre, at its height),
//             mineFL, otherFL (each front-left hub: it follows the wheel's travel, not its spin), walker (the
//             pedestrian's chest), cross (the crosswalk's centre), rulerEnd (the ruler's far tick), station
//   update  sixteen times a frame, nothing allocated. P is the world's state; this file reads ONLY:
//             shell mine other kmh dipMine dipOther lamps skid gripMine otherOn walk walker ruler rulerA rulerB
//             discs patches markMine flakes fx fz fs
//   (067 — one car, one pedestrian — imports it with { other: false } and leaves `otherOn` at 0.)
//
// THE SNOW is read by its light, not as a grey floor: a lit material (it takes the key's shadows — the solid tyres
// stand on theirs) retouched in its shader — the packed lanes a mid grey with two darker ruts each, the crosswalk's
// bands half-buried, the verges and the ploughed banks fresh and clear, a fine grain gone before four pixels, all of it
// bright around what is filmed (fx, fz) and around your car, falling to a fifth of that far away; a soft shade under
// each body; the headlamps' pools and your signal trails in its emission.
// THE CARS are 011's glass body imported as it is (buildCar), wrapped: a root set on the road and its slope, a pivot on
// the front axle for the dive, 011's glass wheels hidden. THE EIGHT TYRES are the only solids of the road, with your
// discs: a turned carcass, 330 tread blocks in a V (one geometry for the eight), a solid five-spoke rim drawn without
// edge lines (nothing fine that spins), and the rim of light on the outer shoulder that says summer (signal) or winter
// (veille).
import * as THREE from "three";
import { BRAND } from "@kit/brand.js";
import { rng } from "@kit/rng.js";
import { makeFigure } from "@kit/figure.js";
import { solid, glow, setGlow, lathe, cyl, plate, box, fatLine, anchor, makePart, addMesh, setPartOpacity, mergeGeometries } from "@kit/build3d.js";
import { buildCar } from "../../011-fusible-pyro/src/car.js";
import { CAR, HUBS, MINE, OTHER, ROAD, CROSS, STOP, WALKER, STATION, TYRE, MARK, DISC, CALIPER, roadY, carZ } from "./plan.js";

const DEG = Math.PI / 180;
const INK = new THREE.Color(BRAND.ink);
const VEILLE = new THREE.Color(BRAND.veille);
const SIGNAL = new THREE.Color(BRAND.signal);
const RES = new THREE.Vector2(BRAND.W, BRAND.H);
const clamp01 = (x) => Math.min(1, Math.max(0, x));
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);

/** Far ahead the road bends left (never reached by a car): its axis drifts by bendX(z). */
const BEND_K = 4e-6;
export const bendX = (z) => (z < ROAD.bendAt ? -BEND_K * (ROAD.bendAt - z) ** 2 : 0);
/** Across the road (u = distance from its axis): packed lanes, a soft lip to the fresh verge, the ploughed bank, the land. */
const ss = (a, b, x) => {
  const u = clamp01((x - a) / (b - a));
  return u * u * (3 - 2 * u);
};
const lip = (u) => 5 * ss(296, 330, u) + 62 * ss(452, 548, u) - 34 * ss(612, 730, u) + 10 * ss(900, 2600, u);
/** The snow's height at (x, z), in the road's frame. */
export const groundAt = (x, z) => roadY(z) + lip(Math.abs(x - bendX(z)));

const RULER_X = MINE.x - CAR.half - 34; // the ruler runs in your lane, along your car's left side
// just outside the skin: the shell writes its depth (only its nearest surface lights), a lamp inside it would be hidden
const LAMP = { x: 62, y: 58, z: CAR.nose - 4 }; // a headlamp, in the car's frame (each side)
const STOPL = { x: 68, y: 84, z: CAR.tail + 3 }; // a brake light

/* ───────────────────────────────────────────────────────────── shared GLSL */

// a streak drawn in screen space between two points, never thinner than minPx (an end-on streak is a soft dot)
const GL_STREAK = /* glsl */ `
  uniform float uScale; uniform vec2 uRes; varying vec2 vQ;
  void streak(vec3 p0, vec3 p1, float widthCm, float minPx, float maxPx) {
    vec4 a = projectionMatrix * modelViewMatrix * vec4(p0, 1.0);
    vec4 b = projectionMatrix * modelViewMatrix * vec4(p1, 1.0);
    vQ = position.xy;
    if (a.w < 1.0 || b.w < 1.0) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
    vec2 run = (b.xy / b.w - a.xy / a.w) * uRes;
    float len = length(run);
    run = len > 1e-4 ? run / len : vec2(1.0, 0.0); // seen end-on it has no direction: never divide by its length
    vec4 p = position.x < 0.0 ? a : b;
    float wide = clamp(widthCm * uScale / max(p.w, 1.0), minPx, maxPx);
    p.xy += run * position.x * (0.5 * wide / uRes) * p.w;
    p.xy += vec2(-run.y, run.x) * position.y * (wide / uRes) * p.w;
    gl_Position = p;
  }
`;
const GL_STREAK_FRAG = /* glsl */ `
  uniform vec3 uColor; uniform float uAmount; varying vec2 vQ; varying float vA;
  void main() {
    if (uAmount < 0.003 || vA < 0.002) discard;
    float a = (1.0 - vQ.y * vQ.y) * pow(clamp(1.0 - abs(vQ.x) * 0.7, 0.0, 1.0), 0.8);
    gl_FragColor = vec4(uColor * a * vA * uAmount, 1.0);
  }
`;
// a car's headlamps on the snow: L = (lane x, nose z, on, 0); the pool opens ahead (−z) and dies off
const GL_POOL = /* glsl */ `
  float pool(vec4 L, vec3 w) {
    float ahead = L.y - w.z;
    if (L.z < 0.003 || ahead < 0.0) return 0.0;
    float hw = 70.0 + ahead * 0.24;
    return L.z * smoothstep(0.0, 90.0, ahead) * (exp(-ahead / 1100.0) + 0.7 * exp(-ahead / 320.0)) * (1.0 - smoothstep(0.45 * hw, hw, abs(w.x - L.x)));
  }
`;

function quad() {
  const geo = new THREE.InstancedBufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); // x: along · y: across
  geo.setIndex([0, 1, 2, 0, 2, 3]);
  return geo;
}

/* ───────────────────────────────────────────────────────────── the snow */

function makeSnow() {
  // the mesh: across (x) dense where the lip and the banks are, along (z) dense around the crosswalk, a row at climbAt
  const us = [0, 40, 80, 120, 150, 180, 220, 260, 285, 298, 310, 322, 335, 360, 400, 440, 460, 480, 500, 520, 545, 575, 610, 650, 690, 730, 800, 900, 1100, 1400, 1900, 2600, 3600, 5000];
  const xs = [...us.slice(1).reverse().map((u) => -u), ...us];
  const zs = [];
  for (let z = ROAD.len[1]; z > 3000; z -= 500) zs.push(z);
  for (let z = 3000; z > -3000; z -= 100) zs.push(z);
  zs.push(ROAD.climbAt);
  for (let z = -3000; z >= ROAD.len[0]; z -= 500) zs.push(z);
  zs.sort((a, b) => b - a);
  const pos = [];
  for (const z of zs) for (const x of xs) {
    const bx = x + bendX(z);
    pos.push(bx, groundAt(bx, z), z);
  }
  const W = xs.length;
  const index = [];
  for (let j = 0; j < zs.length - 1; j++) for (let i = 0; i < W - 1; i++) {
    const a = j * W + i;
    index.push(a, a + 1, a + W, a + 1, a + W + 1, a + W);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  geo.setIndex(index);
  geo.computeVertexNormals();

  const uniforms = {
    uHaloA: { value: new THREE.Vector4(MINE.x, 0, 900, 0) }, // what is filmed: x, z, radius
    uHaloB: { value: new THREE.Vector4(MINE.x, 0, 650, 0) }, // your car
    uSkid: { value: new THREE.Vector4(MINE.x + HUBS.FL[0], MINE.x + HUBS.FR[0], 0, 0) }, // trails: x left, x right, z from, z to
    uSkidK: { value: 0 },
    uLampA: { value: new THREE.Vector4(MINE.x, 0, 1, 0) },
    uLampB: { value: new THREE.Vector4(OTHER.x, 0, 1, 0) },
    uSig: { value: SIGNAL.clone() },
    uInkC: { value: INK.clone() },
    uSun: { value: V(0.64, 0.05, -0.77).normalize() }, // = SUN (the sky's): the glare runs toward it
    uMood: { value: 1 },
  };
  const mat = new THREE.MeshStandardMaterial({ color: 0xeef1f3, roughness: 1, metalness: 0, envMapIntensity: 0.12 }); // the studio's softboxes would streak a rough plane: the snow takes the key, not the boxes
  mat.userData.finish = false;
  const C = (v) => v.toFixed(2);
  mat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, uniforms);
    sh.vertexShader = sh.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vWp;")
      .replace("#include <project_vertex>", "#include <project_vertex>\n  vWp = (modelMatrix * vec4(transformed, 1.0)).xyz;");
    sh.fragmentShader = sh.fragmentShader
      .replace(
        "#include <common>",
        /* glsl */ `#include <common>
        varying vec3 vWp;
        uniform vec4 uHaloA, uHaloB, uSkid, uLampA, uLampB; uniform float uSkidK, uMood; uniform vec3 uSig, uInkC, uSun;
        float h21(vec2 p) { vec3 p3 = fract(vec3(p.xyx) * 0.1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); } // (a hash with x·y nearly equal weights streaks the snow along the diagonals)
        float vnoise(vec2 p) {
          vec2 i = floor(p); vec2 f = fract(p); f = f * f * (3.0 - 2.0 * f);
          return mix(mix(h21(i), h21(i + vec2(1.0, 0.0)), f.x), mix(h21(i + vec2(0.0, 1.0)), h21(i + vec2(1.0, 1.0)), f.x), f.y);
        }
        float bendX(float z) { float b = max(0.0, ${C(ROAD.bendAt)} - z); return -${BEND_K.toExponential()} * b * b; }
        float under(vec4 L, vec3 w) { // the soft shade under a car whose nose is at L.y
          float bx = abs(w.x - L.x); float bz = w.z - L.y - ${C(CAR.tail - CAR.nose)} * 0.5;
          return (1.0 - smoothstep(70.0, 118.0, bx)) * (1.0 - smoothstep(190.0, 265.0, abs(bz)));
        }
        ${GL_POOL}`,
      )
      .replace(
        "#include <color_fragment>",
        /* glsl */ `#include <color_fragment>
        vec3 w = vWp;
        float bx = w.x - bendX(w.z);
        float u = abs(bx);
        float road = 1.0 - smoothstep(296.0, 322.0, u);
        float alb = mix(0.64, 0.36, road); // a dim morning: the light comes from the sun's glare and the lamps' pools
        // two ruts in each lane, packed darker, wandering a little
        float rut = 0.0;
        for (int i = 0; i < 4; i++) {
          float cx = (i < 2 ? ${C(MINE.x)} : ${C(OTHER.x)}) + (i == 0 || i == 2 ? -80.0 : 80.0);
          float d = abs(bx - cx - 5.0 * sin(w.z * 0.0017 + float(i) * 1.7));
          rut = max(rut, 1.0 - smoothstep(8.0, 17.0, d));
        }
        alb *= 1.0 - 0.36 * rut * road;
        // the crosswalk: its bands run along the road, half-buried in the packed snow (the ruts have cleared them most)
        float inZ = smoothstep(${C(CROSS.z1)} - 1.5, ${C(CROSS.z1)} + 1.5, w.z) * (1.0 - smoothstep(${C(CROSS.z0)} - 1.5, ${C(CROSS.z0)} + 1.5, w.z));
        float q = (bx - ${C(CROSS.from)}) / ${C(CROSS.band + CROSS.gap)};
        float bw = max(fwidth(q), 1e-4) * 1.2;
        float fq = fract(q);
        float stripe = smoothstep(0.0, bw, fq) * (1.0 - smoothstep(${C(CROSS.band / (CROSS.band + CROSS.gap))} - bw, ${C(CROSS.band / (CROSS.band + CROSS.gap))}, fq))
          * step(0.0, q) * step(q, ${C((CROSS.to - CROSS.from) / (CROSS.band + CROSS.gap))});
        float bury = smoothstep(0.2, 0.46, 0.68 * vnoise(w.xz / 42.0) + 0.32 * vnoise(w.xz / 11.0) + 0.45 * rut);
        float band = stripe * inZ * bury * road;
        alb = mix(alb, 1.0, band);
        // the grain, gone before four pixels; the mantle's broad patches
        vec2 gq = w.xz / 3.5;
        float gf = clamp(1.6 - max(fwidth(gq.x), fwidth(gq.y)) * 1.2, 0.0, 1.0);
        alb *= 1.0 + 0.14 * (vnoise(gq) - 0.5) * gf;
        alb *= 0.9 + 0.12 * vnoise(w.xz / 170.0);
        // your skid trails: from where you braked (z) to your front tyres now (w)
        float along = smoothstep(uSkid.w - 6.0, uSkid.w + 14.0, w.z) * (1.0 - smoothstep(uSkid.z - 80.0, uSkid.z, w.z));
        float dT = min(abs(w.x - uSkid.x), abs(w.x - uSkid.y));
        float groove = (1.0 - smoothstep(9.0, 12.5, dT)) * along * uSkidK;
        float trail = (1.0 - smoothstep(2.5, 5.5, dT)) * along * uSkidK;
        alb *= 1.0 - 0.45 * groove - 0.3 * trail;
        // what is filmed, and your car, stand in the light; the rest falls to a fifth
        float hA = exp(-pow(length(w.xz - uHaloA.xy) / max(uHaloA.z, 1.0), 1.6));
        float hB = exp(-pow(length(w.xz - uHaloB.xy) / max(uHaloB.z, 1.0), 1.6));
        float lit = 0.13 + 0.87 * max(hA, hB);
        float far = exp(-max(0.0, length(w - cameraPosition) - 1500.0) / 5000.0); // far snow sinks into the dark before it reaches the header
        lit *= far;
        // the low sun's glare: a path of light on the snow toward it (contre-jour), broken by the mantle's patches
        vec3 vv = normalize(cameraPosition - w);
        float sg = clamp(dot(reflect(-vv, vec3(0.0, 1.0, 0.0)), uSun), 0.0, 1.0);
        float glare = (0.05 * pow(sg, 4.0) + 0.55 * pow(sg, 40.0) + 1.1 * pow(sg, 220.0)) * (0.6 + 0.8 * vnoise(w.xz / 90.0)) * mix(0.75, 1.15, alb) * mix(far, 1.0, 0.35)
          * smoothstep(500.0, 1800.0, length(w - cameraPosition)); // the path lies far up the road: at the lens's foot it was a milky veil behind the tyre
        float shade = 1.0 - 0.42 * max(under(uLampA, w), under(uLampB, w) * step(0.003, uLampB.z));
        diffuseColor.rgb *= alb * lit * shade * 0.52; // the morning is still dim: the key only models, the light is the sun's and the lamps'
        float pools = pool(uLampA, w) + pool(uLampB, w);
        vec3 snowGlow = uSig * trail * (0.6 + 0.5 * exp(-(w.z - uSkid.w) / 500.0)) * 1.1
          + uInkC * pools * 0.75 * (0.45 + 0.55 * alb) * mix(far, 1.0, 0.5)
          + mix(uInkC, uSig, 0.2 * uMood) * glare * 0.8;`,
      )
      .replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\n  totalEmissiveRadiance += snowGlow;");
  };
  mat.customProgramCacheKey = () => "066-snow";
  const mesh = new THREE.Mesh(geo, mat);
  mesh.receiveShadow = true;
  return { mesh, uniforms };
}

/* ───────────────────────────────────────────────────────────── the sky */

/** A dark dome at infinity that follows the eye, painted (it hides the studio's background): dark at the top, a
 *  shade lighter at the horizon, and THE LOW SUN in contre-jour, half behind the crests far up the road — a core, a
 *  long soft halo along the horizon, the crests' rims lit where it stands (029's idiom for the crests). Under `mood` 1
 *  the horizon warms toward signal (the threat), at 0 it is pure ink (the relief). */
export const SUN = V(0.64, 0.05, -0.77).normalize(); // 40° right of the road ahead, in the col at its end
function makeSky() {
  const uniforms = { uInk: { value: INK.clone() }, uSig: { value: SIGNAL.clone() }, uSun: { value: SUN.clone() }, uMood: { value: 1 }, uAmount: { value: 1 } };
  const mesh = new THREE.Mesh(
    new THREE.SphereGeometry(1, 64, 32),
    new THREE.ShaderMaterial({
      uniforms,
      transparent: true,
      depthWrite: false,
      side: THREE.BackSide,
      vertexShader: /* glsl */ `
        varying vec3 vDir;
        void main() {
          vDir = position;
          vec4 p = projectionMatrix * vec4(mat3(viewMatrix) * position * 1000.0, 1.0);
          gl_Position = vec4(p.xy, p.w * 0.99995, p.w);
        }`,
      fragmentShader: /* glsl */ `
        uniform vec3 uInk, uSig, uSun; uniform float uAmount, uMood; varying vec3 vDir;
        float ridge(float az, float base, float amp, float f1, float f2, float f3, float ph) {
          return base + amp * (0.55 * sin(az * f1 + ph) + 0.3 * sin(az * f2 + ph * 1.7) + 0.25 * abs(sin(az * f3 + ph * 2.3)) - 0.12);
        }
        float ln(float v) { float w = max(fwidth(v), 1e-6); return 1.0 - smoothstep(0.5, 1.4, abs(v) / w); }
        void main() {
          vec3 d = normalize(vDir);
          float e = d.y;
          float az = atan(d.x, d.z + 1e-6);
          float rFar = ridge(az, 0.11, 0.05, 3.0, 8.0, 19.0, 0.4);
          float rMid = ridge(az, 0.075, 0.05, 2.0, 7.0, 15.0, 2.2);
          float rNear = ridge(az, 0.04, 0.04, 4.0, 11.0, 23.0, 4.1);
          float azS = atan(uSun.x, uSun.z);
          float da = az - azS; da = da - 6.2832 * floor(da / 6.2832 + 0.5);
          float sil = max(max(rFar, rMid), rNear) - 0.11 * exp(-da * da / 0.09); // the col where the sun stands
          float sky = step(sil, e);
          float above = max(e - sil, 0.0);
          float sd = clamp(dot(d, uSun), 0.0, 1.0);
          float sdH = clamp(dot(normalize(vec3(d.x, 0.0, d.z) + 1e-5), normalize(vec3(uSun.x, 0.0, uSun.z))), 0.0, 1.0); // along the horizon
          vec3 hz = mix(uInk, uSig, 0.3 * uMood);
          float horizon = exp(-max(e, 0.0) / 0.08);
          float halo = 0.2 * pow(sd, 4.0) + 0.75 * pow(sd, 45.0) + 0.14 * pow(sdH, 8.0) * horizon;
          vec3 col = uInk * (0.010 + 0.028 * horizon) + hz * halo;
          col += uInk * 2.6 * smoothstep(0.99972, 0.99986, sd); // the sun's core, half under the crest
          col *= sky;
          // the crests: fine ink lines, their rims lit toward the sun; the land under them a whisper of its scatter
          float col_ = 0.11 * exp(-da * da / 0.09);
          float lines = ln(e - rNear + col_) * 0.3 + ln(e - rMid + col_) * 0.2 * step(rNear - col_, e) + ln(e - rFar + col_) * 0.12 * step(max(rNear, rMid) - col_, e);
          col += mix(uInk, hz, 0.5) * lines * (0.5 + 2.2 * pow(sd, 10.0));
          col += (1.0 - sky) * hz * (0.006 + 0.05 * pow(sd, 6.0));
          gl_FragColor = vec4(col * uAmount, 1.0);
        }`,
    }),
  );
  mesh.frustumCulled = false;
  mesh.renderOrder = -1000;
  return { mesh, uniforms };
}

/* ───────────────────────────────────────────────────────────── lights that have a place */

function makeSprites(count) {
  const pos = new Float32Array(count * 3);
  const col = new Float32Array(count * 3);
  const size = new Float32Array(count);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  geo.setAttribute("aColor", new THREE.BufferAttribute(col, 3));
  geo.setAttribute("aSize", new THREE.BufferAttribute(size, 1));
  const uniforms = { uScale: { value: 1600 } };
  const points = new THREE.Points(
    geo,
    new THREE.ShaderMaterial({
      uniforms,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      vertexShader: /* glsl */ `
        uniform float uScale; attribute vec3 aColor; attribute float aSize; varying vec3 vColor;
        void main() {
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          vColor = aColor;
          gl_Position = aSize > 0.0 ? projectionMatrix * mv : vec4(2.0, 2.0, 2.0, 1.0);
          gl_PointSize = clamp(aSize * uScale / max(1.0, -mv.z), 6.0, 260.0);
        }`,
      fragmentShader: /* glsl */ `
        varying vec3 vColor;
        void main() {
          float n = clamp(1.0 - length(gl_PointCoord - 0.5) * 2.0, 0.0, 1.0);
          gl_FragColor = vec4(vColor * (0.75 * pow(n, 7.0) + 0.25 * n * n), 1.0);
        }`,
    }),
  );
  points.frustumCulled = false;
  points.renderOrder = 7;
  return {
    points, uniforms,
    put(i, x, y, z, colour, k, across) {
      pos[i * 3] = x; pos[i * 3 + 1] = y; pos[i * 3 + 2] = z;
      col[i * 3] = colour.r * k; col[i * 3 + 1] = colour.g * k; col[i * 3 + 2] = colour.b * k;
      size[i] = k > 0.004 ? across : 0;
    },
    flush() {
      geo.attributes.position.needsUpdate = true;
      geo.attributes.aColor.needsUpdate = true;
      geo.attributes.aSize.needsUpdate = true;
    },
  };
}

/* ───────────────────────────────────────────────────────────── snow that flies */

/** The spray your front tyres throw, forward and outward: streaks, periodic (alive from the first frame), in the car's
 *  frame. All of it in the shader. */
function makeSpray(count, seed) {
  const rand = rng(seed);
  const geo = quad();
  const a = new Float32Array(count * 4); // origin, phase
  const b = new Float32Array(count * 4); // velocity, life
  const c = new Float32Array(count); // width (cm)
  const puffs = Math.round(count * 0.22); // the last 22 %: slow soft puffs of powder that swell (width > 8 cm) — few: a veil of them washed the first frame's tyre grey
  for (let i = 0; i < count; i++) {
    const s = i % 2 ? 1 : -1;
    const hx = s > 0 ? HUBS.FR[0] : HUBS.FL[0];
    const puff = i >= count - puffs;
    a.set([hx + s * (rand() * 14 - 4) - (puff ? s * 10 : 0), 1 + rand() * 6, HUBS.FL[2] - 22 - rand() * 14 - (puff ? 20 + rand() * 40 : 0), rand()], i * 4); // the puffs rise ahead of the tread, not on the sidewall
    const k = puff ? 0.3 : 1;
    const out = (30 + Math.pow(rand(), 0.8) * 200) * (puff ? 0.12 : 1);
    b.set([s * out, (50 + Math.pow(rand(), 1.3) * 240) * (puff ? 0.18 : 1), -(70 + rand() * 330) * k, puff ? 0.6 + rand() * 0.5 : 0.3 + rand() * 0.4], i * 4);
    c[i] = puff ? 9 + rand() * 13 : 1.8 + rand() * 2.6;
  }
  geo.setAttribute("aA", new THREE.InstancedBufferAttribute(a, 4));
  geo.setAttribute("aB", new THREE.InstancedBufferAttribute(b, 4));
  geo.setAttribute("aW", new THREE.InstancedBufferAttribute(c, 1));
  geo.instanceCount = count;
  const uniforms = { uTime: { value: 0 }, uAmount: { value: 0 }, uScale: { value: 1600 }, uRes: { value: RES }, uColor: { value: new THREE.Color(0xeef1f3).multiplyScalar(0.42) } };
  const mesh = new THREE.Mesh(
    geo,
    new THREE.ShaderMaterial({
      uniforms,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      vertexShader: /* glsl */ `
        uniform float uTime; attribute vec4 aA; attribute vec4 aB; attribute float aW; varying float vA;
        ${GL_STREAK}
        void main() {
          float life = aB.w;
          float t = fract(uTime / life + aA.w) * life;
          float t0 = max(t - 0.03, 0.0);
          vec3 g = vec3(0.0, -980.0, 0.0);
          vec3 p1 = aA.xyz + aB.xyz * t + 0.5 * g * t * t;
          vec3 p0 = aA.xyz + aB.xyz * t0 + 0.5 * g * t0 * t0;
          p1.y = max(p1.y, 0.6); p0.y = max(p0.y, 0.6);
          bool puff = aW > 8.0;
          vA = (1.0 - t / life) * smoothstep(0.0, puff ? 0.12 : 0.04, t) * (0.5 + 0.5 * fract(aA.w * 13.7)) * (puff ? 0.3 : 0.7);
          float dc = length(cameraPosition - (modelMatrix * vec4(p1, 1.0)).xyz);
          vA *= smoothstep(160.0, 320.0, dc); // nothing flies into the lens: close to it, a grain is a milky veil
          streak(p0, p1, puff ? aW * (0.5 + 0.6 * t / life) : aW, 2.2, puff ? 120.0 : 14.0);
        }`,
      fragmentShader: GL_STREAK_FRAG,
    }),
  );
  mesh.frustumCulled = false;
  mesh.renderOrder = 6;
  return { mesh, uniforms };
}

/** A few flakes falling around the cars, in streaks, bright in the headlamps' light; held still in the world while
 *  their box follows your car. */
function makeFlakes(count, seed, lampA, lampB) {
  const rand = rng(seed);
  const geo = quad();
  const a = new Float32Array(count * 4);
  for (let i = 0; i < count; i++) a.set([rand(), rand(), rand(), rand()], i * 4);
  geo.setAttribute("aA", new THREE.InstancedBufferAttribute(a, 4));
  geo.instanceCount = count;
  const uniforms = {
    uTime: { value: 0 }, uAmount: { value: 1 }, uScale: { value: 1600 }, uRes: { value: RES }, uColor: { value: INK.clone() },
    uC: { value: V(0, 220, 0) }, uB: { value: V(1900, 440, 3000) }, uLampA: lampA, uLampB: lampB,
  };
  const mesh = new THREE.Mesh(
    geo,
    new THREE.ShaderMaterial({
      uniforms,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      vertexShader: /* glsl */ `
        uniform float uTime; uniform vec3 uC, uB; uniform vec4 uLampA, uLampB; attribute vec4 aA; varying float vA;
        ${GL_STREAK}
        float lampAt(vec4 L, vec3 p) {
          float ahead = L.y - p.z;
          if (L.z < 0.003 || ahead < 0.0) return 0.0;
          float hw = 80.0 + ahead * 0.25;
          return L.z * smoothstep(0.0, 120.0, ahead) * exp(-ahead / 900.0) * (1.0 - smoothstep(0.45 * hw, hw, abs(p.x - L.x))) * (1.0 - smoothstep(70.0, 260.0, p.y));
        }
        void main() {
          vec3 drift = vec3(16.0 * sin(uTime * 0.5 + aA.w * 6.283), -64.0 - 30.0 * fract(aA.w * 7.3), 8.0);
          vec3 lo = uC - 0.5 * uB;
          vec3 q = aA.xyz * uB + drift * uTime - lo;
          vec3 f = q / uB - floor(q / uB);
          vec3 p = lo + f * uB;
          vec3 edge = smoothstep(0.0, 0.06, f) * (1.0 - smoothstep(0.94, 1.0, f));
          float near = smoothstep(70.0, 260.0, length(p - cameraPosition));
          vA = (0.14 + 1.1 * (lampAt(uLampA, p) + lampAt(uLampB, p))) * edge.x * edge.y * edge.z * near;
          streak(p - drift * 0.08, p, 0.55, 1.8, 4.0);
        }`,
      fragmentShader: GL_STREAK_FRAG,
    }),
  );
  mesh.frustumCulled = false;
  mesh.renderOrder = 6;
  return { mesh, uniforms };
}

/* ───────────────────────────────────────────────────────────── the tyre (one geometry for the eight) */

const circle = (r, x, n = 96) => {
  const pts = [];
  for (let i = 0; i <= n; i++) {
    const a = (2 * Math.PI * i) / n;
    pts.push([x, r * Math.cos(a), r * Math.sin(a)]);
  }
  return pts;
};

let SHARED = null;
function tyreGeometries() {
  if (SHARED) return SHARED;
  // the carcass, turned: profile [radius, across]; rotateZ(−90°) lays its axis along x
  const carcass = lathe(
    [[24.6, -10.1], [26.4, -10.9], [26.9, -11.25], [28.8, -11.35], [30.6, -11.15], [32.1, -10.4], [33.0, -9.0], [33.35, -6.8],
      [33.35, 6.8], [33.0, 9.0], [32.1, 10.4], [30.6, 11.15], [28.8, 11.35], [26.9, 11.25], [26.4, 10.9], [24.6, 10.1]],
    120,
  ).rotateZ(-Math.PI / 2);
  // the tread: five rows of blocks across, 66 pitches around, laid in a V (winter's directional pattern)
  const blocks = [];
  const pitch = (2 * Math.PI) / 66;
  const OFF = [0.0, 0.32, 0.6, 0.32, 0.0];
  const CHEV = [24, 16, 0, -16, -24];
  const m = new THREE.Matrix4();
  for (let row = 0; row < 5; row++) {
    const x = (row - 2) * 4.3;
    const outer = row === 0 || row === 4;
    const h = outer ? 2.4 : 1.5;
    const R = 34.15 - h / 2;
    const proto = new THREE.BoxGeometry(3.4, h, 2.6).rotateY(CHEV[row] * DEG).translate(x, R, 0);
    for (let p = 0; p < 66; p++) blocks.push(proto.clone().applyMatrix4(m.makeRotationX((p + OFF[row]) * pitch)));
  }
  const tread = mergeGeometries(blocks);
  // the rim: a dish with five broad spokes (holes), extruded along z then turned to face ±x
  const shape = new THREE.Shape();
  shape.absarc(0, 0, 24.4, 0, 2 * Math.PI, false);
  for (let k = 0; k < 5; k++) {
    const a0 = (2 * Math.PI * k) / 5 + 0.3;
    const a1 = a0 + (2 * Math.PI) / 5 - 0.42;
    const hole = new THREE.Path();
    hole.absarc(0, 0, 21.2, a0, a1, false);
    hole.absarc(0, 0, 10.5, a1 - 0.3, a0 + 0.3, true);
    shape.holes.push(hole);
  }
  const rimFace = plate(shape, 2.2, { bevel: 0.5, curveSegments: 40 });
  const barrel = new THREE.CylinderGeometry(24.5, 24.5, 18, 64, 1, true).rotateZ(Math.PI / 2);
  const back = new THREE.CircleGeometry(23.5, 48);
  const cap = cyl(6.2, 3.2, 0.6, 32).rotateZ(Math.PI / 2);
  const disc = cyl(DISC.r, DISC.thick, 0.4, 64).rotateZ(Math.PI / 2);
  const caliper = box(DISC.thick + 6, CALIPER.h, CALIPER.d, 1.4);
  SHARED = { carcass, tread, rimFace, barrel, back, cap, disc, caliper };
  return SHARED;
}

/* ───────────────────────────────────────────────────────────── what lights on a car */

/** THE BITE: what grips, when it grips. A band of veille around the tread, lit only on its lower arc (where the tyre
 *  meets the snow), and a spill of the same light on the snow under it. Off unless the tyre brakes on winter rubber
 *  (uBite); uFlare lights the whole band for the instant your tyres change (summer → winter). One material per car. */
function makeBite() {
  const u = { uBite: { value: 0 }, uFlare: { value: 0 }, uColor: { value: VEILLE.clone() } };
  const band = new THREE.ShaderMaterial({
    uniforms: u,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    vertexShader: /* glsl */ `varying vec3 vL; void main() { vL = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: /* glsl */ `
      uniform float uBite, uFlare; uniform vec3 uColor; varying vec3 vL;
      void main() {
        if (uBite + uFlare < 0.003) discard;
        float yn = vL.y / 34.7;
        float low = 1.0 - smoothstep(-0.97, -0.6, yn);
        float across = 1.0 - smoothstep(0.55, 1.0, abs(vL.x) / 10.8);
        float a = (uBite * (0.35 + 1.25 * low) * low + 0.55 * uFlare) * across;
        gl_FragColor = vec4(uColor * a, 1.0);
      }`,
  });
  const spill = new THREE.ShaderMaterial({
    uniforms: u,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
    vertexShader: /* glsl */ `varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: /* glsl */ `
      uniform float uBite; uniform vec3 uColor; varying vec2 vUv;
      void main() {
        if (uBite < 0.003) discard;
        float r = length((vUv - 0.5) * 2.0);
        float a = exp(-r * r * 5.0) * (1.0 - smoothstep(0.8, 1.0, r));
        gl_FragColor = vec4(uColor * a * 0.55 * uBite, 1.0);
      }`,
  });
  return { u, band, spill };
}
const BITE_BAND = new THREE.CylinderGeometry(34.7, 34.7, 21.6, 96, 1, true).rotateZ(Math.PI / 2);
const BITE_SPILL = new THREE.PlaneGeometry(70, 110).rotateX(-Math.PI / 2);

/** THE HEADLAMPS' BEAMS: two long cones of light in the morning air, ahead of the car (−z), dipped a little; brighter
 *  where they face the eye (their core), gone at their rims and at their far end. In the car's frame: they dive with it. */
const BEAM_LEN = 1100;
const BEAM_GEO = new THREE.CylinderGeometry(190, 7, BEAM_LEN, 32, 1, true)
  .rotateX(-Math.PI / 2)
  .translate(0, 0, -BEAM_LEN / 2)
  .rotateX(-3.5 * DEG);
function makeBeams(frame) {
  const u = { uK: { value: 1 }, uColor: { value: INK.clone() } };
  const mat = new THREE.ShaderMaterial({
    uniforms: u,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    vertexShader: /* glsl */ `
      varying vec3 vN; varying vec3 vW; varying float vT; varying vec3 vF;
      void main() {
        vF = normalize(mat3(modelMatrix) * vec3(0.0, 0.0, -1.0));
        vT = clamp(-position.z / ${BEAM_LEN.toFixed(1)}, 0.0, 1.0);
        vec4 w = modelMatrix * vec4(position, 1.0);
        vW = w.xyz;
        vN = normalize(mat3(modelMatrix) * normal);
        gl_Position = projectionMatrix * viewMatrix * w;
      }`,
    fragmentShader: /* glsl */ `
      uniform float uK; uniform vec3 uColor; varying vec3 vN; varying vec3 vW; varying float vT; varying vec3 vF;
      void main() {
        if (uK < 0.003) discard;
        vec3 toEye = normalize(cameraPosition - vW);
        float face = abs(dot(normalize(vN), toEye)) * smoothstep(-0.2, 0.6, dot(toEye, normalize(vF))); // the air scatters forward: seen from behind, a beam is nearly nothing
        float a = uK * smoothstep(0.0, 0.05, vT) * pow(1.0 - vT, 2.2) * face * face * 0.16;
        a *= smoothstep(180.0, 520.0, length(cameraPosition - vW)); // the lens inside the cone: a white veil, not a beam
        gl_FragColor = vec4(uColor * a, 1.0);
      }`,
  });
  for (const s of [-1, 1]) {
    const m = new THREE.Mesh(BEAM_GEO, mat);
    m.position.set(s * LAMP.x, LAMP.y, LAMP.z);
    m.renderOrder = 5;
    m.frustumCulled = false;
    frame.add(m);
  }
  return u;
}

/** THE HEADLAMPS' FLARE, when they face the lens: a core, a soft halo and a long horizontal streak, in screen pixels,
 *  growing as the lamp turns to the eye (nothing from behind). Not depth-tested: a light is seen through the glass. */
function makeFlares(frame) {
  const geo = quad();
  const p = new Float32Array([-LAMP.x, LAMP.y, LAMP.z + 2, LAMP.x, LAMP.y, LAMP.z + 2]);
  geo.setAttribute("aP", new THREE.InstancedBufferAttribute(p, 3));
  geo.instanceCount = 2;
  const u = { uK: { value: 1 }, uRes: { value: RES }, uColor: { value: INK.clone() } };
  const mesh = new THREE.Mesh(
    geo,
    new THREE.ShaderMaterial({
      uniforms: u,
      transparent: true,
      depthWrite: false,
      depthTest: false,
      blending: THREE.AdditiveBlending,
      vertexShader: /* glsl */ `
        uniform float uK; uniform vec2 uRes; attribute vec3 aP; varying vec2 vP; varying float vF;
        void main() {
          vec4 c = projectionMatrix * modelViewMatrix * vec4(aP, 1.0);
          vec3 wp = (modelMatrix * vec4(aP, 1.0)).xyz;
          vec3 fwd = normalize(mat3(modelMatrix) * vec3(0.0, -0.06, -1.0));
          float f = clamp(dot(normalize(cameraPosition - wp), fwd), 0.0, 1.0);
          vF = uK * f * sqrt(f);
          if (vF < 0.004 || c.w < 1.0) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
          vec2 half_ = vec2(300.0, 70.0);
          vP = position.xy * half_;
          c.xy += position.xy * half_ * 2.0 / uRes * c.w;
          gl_Position = c;
        }`,
      fragmentShader: /* glsl */ `
        uniform vec3 uColor; varying vec2 vP; varying float vF;
        void main() {
          if (vF < 0.004) discard;
          float r = length(vP);
          float core = exp(-r * r / 420.0);
          float halo = exp(-r / 34.0) * 0.32;
          float streak = exp(-abs(vP.y) / 4.5) * exp(-abs(vP.x) / (70.0 + 120.0 * vF)) * 0.85;
          float edge = (1.0 - smoothstep(240.0, 300.0, abs(vP.x))) * (1.0 - smoothstep(50.0, 70.0, abs(vP.y)));
          gl_FragColor = vec4(uColor * (1.6 * core + halo + 1.3 * streak) * vF * edge, 1.0);
        }`,
    }),
  );
  mesh.frustumCulled = false;
  mesh.renderOrder = 8;
  frame.add(mesh);
  return u;
}

/* ───────────────────────────────────────────────────────────── a car: 011's glass body + four solid tyres */

function makeCarSet(laneX, mine) {
  const G = tyreGeometries();
  const root = new THREE.Group(); // on the road: position, the slope's pitch
  root.position.x = laneX;
  const pivot = new THREE.Group(); // the dive, about the front axle
  pivot.position.set(0, HUBS.FL[1], HUBS.FL[2]);
  const frame = new THREE.Group(); // back in the car's frame (centre on the road, nose −z)
  frame.position.set(0, -HUBS.FL[1], -HUBS.FL[2]);
  pivot.add(frame);
  root.add(pivot);
  const body = buildCar();
  frame.add(body.group);
  for (const w of body.fx.wheels) w.visible = false; // our solid tyres stand where its glass ones were
  const params = { shell: 1, wall: 0, you: 0, crush: 0, debris: 0, bags: 0, rescuer: 0, reach: 0, live: 0 };

  const part = makePart(mine ? "mineWheels" : "otherWheels");
  root.add(part);
  // the rubber is LIT, not outlined: a satin sidewall that takes the light's gradient, a rougher, darker tread
  const rubber = solid(0x3b4046, { rough: 0.58, metal: 0, double: true });
  const treadMat = solid(0x262a2f, { rough: 0.86, metal: 0 });
  const metal = solid(0xb4b9bf, { rough: 0.3, metal: 0.42 });
  const dark = solid(0x16191c, { rough: 0.9, double: true });
  const bite = makeBite();
  const discMat = solid(0x5d6168, { rough: 0.5, metal: 0.4 });
  discMat.emissive = new THREE.Color(BRAND.signal);
  discMat.emissiveIntensity = 0;
  const caliperMat = solid(0x7d8288, { rough: 0.55, metal: 0.2 });
  const spins = [];
  const hubs = {};
  for (const [key, h] of Object.entries(HUBS)) {
    const s = h[0] < 0 ? -1 : 1; // the outer side
    const hub = new THREE.Group();
    hub.position.set(...h);
    part.add(hub);
    const spin = new THREE.Group();
    hub.add(spin);
    const put = (geo, mat, o, parent = spin) => {
      const mesh = addMesh(part, geo, mat, { edges: false, ...o });
      parent.add(mesh);
      return mesh;
    };
    put(G.carcass, rubber);
    put(G.tread, treadMat);
    put(G.rimFace, metal, { pos: [s * 4.9, 0, 0], rot: [0, (s * Math.PI) / 2, 0] });
    put(G.cap, metal, { pos: [s * 7.2, 0, 0] });
    put(G.barrel, dark);
    put(G.back, dark, { pos: [-s * 7.5, 0, 0], rot: [0, (s * Math.PI) / 2, 0] }, hub);
    const bandM = new THREE.Mesh(BITE_BAND, bite.band);
    bandM.renderOrder = 5;
    hub.add(bandM);
    const spillM = new THREE.Mesh(BITE_SPILL, bite.spill);
    spillM.position.set(h[0], 0.9, h[2] - 8);
    spillM.renderOrder = 4;
    root.add(spillM);
    // fine ink lines, faint: the shoulder and the rim's lip (circles: nothing that spins shows) — the volume is the light's
    for (const [r, x] of [[33.0, s * 9.1], [24.4, s * 7.15]]) {
      const ln = fatLine(circle(r, x), { color: BRAND.ink, width: 1.9, opacity: 0.26 });
      part.userData.part.mats.add(ln.material);
      hub.add(ln);
    }
    if (mine) {
      put(G.disc, discMat, { pos: [-s * 3.2, 0, 0] }, hub);
      put(G.caliper, caliperMat, { pos: [-s * 3.2, CALIPER.up, CALIPER.back] }, hub);
    }
    spins.push(spin);
    hubs[key] = { hub, spin, s };
  }

  // your front-left tyre carries the empty frame where the mark will be (promesse): a square of ink on the sidewall
  let mark = null;
  if (mine) {
    const s = -1;
    const a = MARK.at * DEG;
    const c = [s * 11.6, MARK.r * Math.cos(a), -MARK.r * Math.sin(a)];
    const rd = [0, Math.cos(a), -Math.sin(a)];
    const td = [0, -Math.sin(a), -Math.cos(a)];
    const k = MARK.size / 2;
    const corner = (i, j) => [c[0], c[1] + i * k * rd[1] + j * k * td[1], c[2] + i * k * rd[2] + j * k * td[2]];
    mark = fatLine([corner(-1, -1), corner(1, -1), corner(1, 1), corner(-1, 1), corner(-1, -1)], { color: BRAND.ink, width: 2.6, opacity: 0 });
    hubs.FL.spin.add(mark);
  }

  // the lamps: headlamps, brake lights, and (yours) the four discs' glow — in the body's frame, they dive with it
  const sprites = makeSprites(8);
  frame.add(sprites.points);
  const beams = makeBeams(frame);
  const flares = makeFlares(frame);
  // the contact patches (yours): an ellipse of veille on the snow under each tyre
  const patchU = { uK: { value: 0 }, uColor: { value: VEILLE.clone().multiplyScalar(1.5) } };
  if (mine) {
    const patchMat = new THREE.ShaderMaterial({
      uniforms: patchU,
      transparent: true,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
      vertexShader: /* glsl */ `varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
      fragmentShader: /* glsl */ `
        uniform float uK; uniform vec3 uColor; varying vec2 vUv;
        void main() {
          if (uK < 0.003) discard;
          float r = length((vUv - 0.5) * 2.0);
          float aa = max(fwidth(r), 1e-4) * 1.5;
          float fill = 1.0 - smoothstep(1.0 - aa, 1.0, r);
          float rim = fill * smoothstep(0.74, 0.94, r);
          gl_FragColor = vec4(uColor * (1.0 + 0.5 * rim), (0.62 * fill + 0.38 * rim) * uK);
        }`,
    });
    for (const h of Object.values(HUBS)) {
      const p = new THREE.Mesh(new THREE.PlaneGeometry(36, 46).rotateX(-Math.PI / 2), patchMat);
      p.position.set(h[0], 0.7, h[2]);
      p.renderOrder = 4;
      root.add(p);
    }
  }
  const spray = mine ? makeSpray(560, 17) : null;
  if (spray) root.add(spray.mesh);

  return { root, pivot, body, params, part, bite, beams, flares, discMat, spins, hubs, mark, sprites, patchU, spray };
}

/* ───────────────────────────────────────────────────────────── the road */

export function buildRoute({ other: withOther = true, walker: withWalker = true } = {}) {
  const group = new THREE.Group();
  const A = {};

  const sky = makeSky();
  group.add(sky.mesh);
  // the low sun, far up the road: a light that has a place — it rims the tyres' tread and the bodies from behind
  const sun = new THREE.DirectionalLight(0xfff1e0, 1.7);
  sun.position.copy(SUN).multiplyScalar(20000);
  group.add(sun, sun.target);
  const snow = makeSnow();
  group.add(snow.mesh);
  A.cross = anchor(group, 0, 0, (CROSS.z0 + CROSS.z1) / 2);

  const mine = makeCarSet(MINE.x, true);
  const other = withOther ? makeCarSet(OTHER.x, false) : null;
  group.add(mine.root);
  if (other) group.add(other.root);
  A.mine = anchor(mine.root, 0, 70, 0);
  A.other = anchor(other ? other.root : group, other ? 0 : OTHER.x, 70, 0);
  A.mineFL = anchor(mine.root, ...HUBS.FL);
  A.otherFL = anchor(other ? other.root : group, ...(other ? HUBS.FL : [OTHER.x + HUBS.FL[0], HUBS.FL[1], 0]));

  // the pedestrian: glass from head to hands, crossing along x, never close
  let fig = null;
  const walkerG = new THREE.Group();
  if (withWalker) {
    fig = makeFigure({ hands: "ball", glassK: 1.3 });
    fig.ghost(true);
    walkerG.add(fig.group);
    walkerG.rotation.y = Math.PI / 2; // it looks toward +x: where it walks
    group.add(walkerG);
    A.walker = anchor(fig.group, 0, 132, 0);
  } else A.walker = anchor(group, WALKER.from, 132, WALKER.z);
  const ankL = V();
  const ankR = V();
  const handL = V();
  const handR = V();
  let walked = -1;
  const poseWalker = (k) => {
    const dist = k * (WALKER.to - WALKER.from);
    const ph = (dist / 150) * 2 * Math.PI;
    const c = Math.cos(ph);
    const sn = Math.sin(ph);
    ankL.set(8.6, 8 + 7 * Math.max(0, sn), 21 * c);
    ankR.set(-8.6, 8 + 7 * Math.max(0, -sn), -21 * c);
    fig.leg("L", ankL);
    fig.leg("R", ankR);
    handL.set(20, 91, -13 * c);
    handR.set(-20, 91, 13 * c);
    fig.reach("L", handL);
    fig.reach("R", handR);
    walkerG.position.set(WALKER.from + dist, groundAt(WALKER.from + dist, WALKER.z) - 2.5 * (1 - Math.abs(c)), WALKER.z);
  };

  // the ruler on the snow: a strip along your car's left side, a tick every metre, a bar at its far end
  const rulerU = { uA: { value: 0 }, uK: { value: 0 }, uColor: { value: SIGNAL.clone().multiplyScalar(1.3) } };
  const rulerMat = new THREE.ShaderMaterial({
    uniforms: rulerU,
    transparent: true,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
    vertexShader: /* glsl */ `varying vec3 vW; varying vec2 vUv; void main() { vUv = uv; vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: /* glsl */ `
      uniform float uA, uK; uniform vec3 uColor; varying vec3 vW; varying vec2 vUv;
      void main() {
        if (uK < 0.003) discard;
        float q = (uA - vW.z) / 100.0;
        float w = max(fwidth(q), 1e-4);
        float tick = 1.0 - smoothstep(0.04, 0.04 + 1.5 * w, abs(fract(q + 0.5) - 0.5));
        float strip = 1.0 - smoothstep(0.24, 0.24 + 2.0 * fwidth(vUv.x), abs(vUv.x - 0.5));
        gl_FragColor = vec4(uColor, max(strip * 0.55, tick * 0.9) * uK);
      }`,
  });
  const ruler = new THREE.Mesh(new THREE.PlaneGeometry(40, 1).rotateX(-Math.PI / 2), rulerMat);
  ruler.position.set(RULER_X, 0.9, 0);
  ruler.renderOrder = 4;
  group.add(ruler);
  const endMat = glow(BRAND.signal, 1.5, { opacity: 0 });
  const rulerEnd = new THREE.Mesh(new THREE.BoxGeometry(70, 1.2, 9), endMat);
  rulerEnd.position.set(RULER_X, 1.2, 0);
  group.add(rulerEnd);
  A.rulerEnd = anchor(group, RULER_X, 1, 0);

  // the ski station far up the climb: a cluster of windows lit
  const station = makeSprites(16);
  {
    const rand = rng(29);
    const [sx, sy, sz] = STATION.at;
    for (let i = 0; i < 16; i++) station.put(i, sx + (rand() - 0.5) * 1400, sy + rand() * 260 - 60, sz + (rand() - 0.5) * 900, INK, 0.7 + rand() * 0.7, 150 + rand() * 120);
    station.flush();
  }
  group.add(station.points);
  A.station = anchor(group, ...STATION.at);

  const flakes = makeFlakes(900, 53, snow.uniforms.uLampA, snow.uniforms.uLampB);
  group.add(flakes.mesh);

  const place = (c, pos, dip) => {
    const z = carZ(pos);
    const yF = roadY(z + HUBS.FL[2]);
    const yR = roadY(z + HUBS.RL[2]);
    c.root.position.set(c.root.position.x, (yF + yR) / 2, z);
    c.root.rotation.x = Math.atan2(yF - yR, HUBS.RL[2] - HUBS.FL[2]);
    c.pivot.rotation.x = -1.5 * DEG * dip;
    const turn = (100 * pos) / TYRE.r;
    for (let i = 0; i < 4; i++) c.spins[i].rotation.x = turn;
  };
  const lampsOf = (c, head, brake) => {
    const sp = c.sprites;
    sp.put(0, -LAMP.x, LAMP.y, LAMP.z, INK, 1.4 * head, 70);
    sp.put(1, LAMP.x, LAMP.y, LAMP.z, INK, 1.4 * head, 70);
    sp.put(2, -STOPL.x, STOPL.y, STOPL.z, SIGNAL, 1.7 * brake, 55);
    sp.put(3, STOPL.x, STOPL.y, STOPL.z, SIGNAL, 1.7 * brake, 55);
  };

  return {
    group, A,
    update(P, time, px) {
      const sh = clamp01(P.shell);
      const oo = other ? clamp01(P.otherOn) : 0;

      // the cars on the road
      place(mine, P.mine, P.dipMine);
      mine.params.shell = sh;
      mine.body.update(mine.params, time, px);
      if (other) {
        place(other, P.other, P.dipOther);
        other.root.visible = oo > 0.003;
        setPartOpacity(other.part, oo);
        if (other.root.visible) {
          other.params.shell = sh * oo;
          other.body.update(other.params, time, px);
        }
        lampsOf(other, oo, clamp01(P.lamps) * oo);
        other.bite.u.uBite.value = oo * clamp01(P.dipOther); // winter rubber: it bites while it brakes
        other.beams.uK.value = oo;
        other.flares.uK.value = oo;
        other.sprites.uniforms.uScale.value = px;
        other.sprites.flush();
      }

      // your tyres: lit rubber; veille only where they bite, while they bite (winter, braking) — and a brief flash of
      // the whole band the instant they change (summer → winter). Summer rubber does not bite: the signal is its trail.
      const g = clamp01(P.gripMine);
      const winter = g >= 0.5 ? 1 : 0;
      const bite = winter * clamp01(P.dipMine);
      mine.bite.u.uBite.value = bite;
      mine.bite.u.uFlare.value = Math.exp(-(((g - 0.5) / 0.3) ** 2)) * (g > 0.02 && g < 0.98 ? 1 : 0);
      if (mine.mark) {
        mine.mark.material.opacity = 0.95 * clamp01(P.markMine);
        mine.mark.visible = P.markMine > 0.003;
      }

      // your discs glow where they are: the metal, and a light that has a place
      const dk = clamp01(P.discs);
      mine.discMat.emissiveIntensity = 2.2 * dk;
      lampsOf(mine, 1, clamp01(P.lamps));
      let i = 4;
      for (const key of ["FL", "FR", "RL", "RR"]) {
        const h = HUBS[key];
        mine.sprites.put(i++, h[0] - Math.sign(h[0]) * 3, h[1], h[2], SIGNAL, 1.3 * dk, 62);
      }
      mine.sprites.uniforms.uScale.value = px;
      mine.sprites.flush();
      mine.patchU.uK.value = clamp01(P.patches);

      // the spray your front tyres throw
      // (summer: the slide's spray; winter: the snow the biting tread throws ahead as it brakes)
      const go = Math.max(clamp01(P.skid) * clamp01(P.kmh / 25), 0.75 * bite * Math.sqrt(clamp01(P.kmh / 30)));
      mine.spray.mesh.visible = go > 0.003;
      mine.spray.uniforms.uAmount.value = go;
      mine.spray.uniforms.uTime.value = time;
      mine.spray.uniforms.uScale.value = px;

      // the snow: its light, your trails, the headlamps
      const su = snow.uniforms;
      su.uHaloA.value.set(P.fx ?? MINE.x, P.fz ?? 0, Math.max(600, 1.1 * (P.fs ?? 900)), 0);
      su.uHaloB.value.set(MINE.x, carZ(P.mine), 650, 0);
      const zTo = carZ(P.mine) + HUBS.FL[2];
      const zFrom = carZ(STOP.brakeAt) + HUBS.FL[2];
      su.uSkid.value.z = zFrom;
      su.uSkid.value.w = zTo;
      su.uSkidK.value = zTo < zFrom ? clamp01(P.skid) : 0;
      su.uLampA.value.set(MINE.x, 100 * P.mine, 1, 0);
      su.uLampB.value.set(OTHER.x, 100 * P.other, oo, 0);
      const mood = clamp01(P.mood ?? 1);
      su.uMood.value = mood;
      sky.uniforms.uMood.value = mood;

      // the pedestrian
      if (fig) {
        walkerG.visible = P.walker > 0.003;
        fig.body.uniforms.uAmount.value = clamp01(P.walker);
        if (walkerG.visible && P.walk !== walked) {
          poseWalker(clamp01(P.walk));
          walked = P.walk;
        }
      }

      // the ruler: signal while you are on summer tyres, veille in the answer
      const rk = clamp01(P.ruler);
      const a = 100 * P.rulerA;
      const b = a + (100 * P.rulerB - a) * rk;
      ruler.visible = rk > 0.003;
      ruler.scale.z = Math.max(1, Math.abs(b - a));
      ruler.position.z = (a + b) / 2;
      rulerU.uA.value = a;
      rulerU.uK.value = clamp01(rk * 5);
      rulerU.uColor.value.copy(g >= 0.5 ? VEILLE : SIGNAL).multiplyScalar(0.95);
      rulerEnd.visible = ruler.visible;
      rulerEnd.position.z = b;
      setGlow(endMat, 1.6, g >= 0.5 ? VEILLE : SIGNAL);
      endMat.opacity = clamp01(rk * 5);
      A.rulerEnd.position.z = b;

      // the flakes, around your car
      flakes.mesh.visible = P.flakes > 0.003;
      flakes.uniforms.uAmount.value = clamp01(P.flakes);
      flakes.uniforms.uTime.value = time;
      flakes.uniforms.uScale.value = px;
      flakes.uniforms.uC.value.set(0, 220, carZ(P.mine) - 700);
      station.uniforms.uScale.value = px;
    },
  };
}
