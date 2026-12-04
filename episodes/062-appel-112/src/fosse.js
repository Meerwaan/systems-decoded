// DOSSIER 062 — Appel au 112 : THE DITCH (docs/062-decors.md › fosse.js). A country road at night, in the mist:
// 025's road imported as it is (never touched: it is online), its car of glass taken out of its frame and laid on its
// roof across the ditch, its headlamps still on — two beams that light the mist (the hook's halo); the wet grass of
// the field; you upside down in your belt, your left arm out of your window, your hand in the grass by the phone; the
// rear wheel spinning in the air; far down the empty road, the rescue's lights. For the like (`flip` 0), the same car
// upright in its lane, driving alone through the mist.
//
//   buildFosse() → { group, road, A, update(p, time, px) }
//     group   add it to the scene (the ditch's frame: the origin on the ditch's axis under the car, the road on +x)
//     road    025's buildRoute() result, turned 180° about y and slid +ROAD_X (its RIGHT ditch runs along z at x 0)
//     A       grass (the phone's home in the grass, screen up), seat (the phone's home on the passenger seat, flip 0),
//             car, you (your head), hand, wheel (the spinning rear wheel), beams (where the headlamps meet the mist),
//             rescue (the lights far down the road)
//   p = { shell, flip, drive, you, reach, taps, wheel, beams, mist, rescue, high }
//
// 025's road shader draws its headlamps' beams for a car upright in its lane: here its "car frame" (`uCar`) is moved
// onto the overturned car, so the beams it lays on the grid start from the real lamps; a uniform of ours (`uBeamK`,
// spliced into its shader before it compiles) scales them with `beams`. The light in the air is ours: camera-facing
// slices through a volume of mist (`makeMist`), lit by the two beams and a little scattered back around the car.
// Three colours: ink (the mist, the beams, the grass's wet glint, the rescue's headlamps), veille (the rescue's
// beacons: help is coming), nothing signal here (the night's signal is the world's `mood`).
import * as THREE from "three";
import { BRAND } from "@kit/brand.js";
import { rng } from "@kit/rng.js";
import { makeFigure } from "@kit/figure.js";
import { solid, box, anchor, asShell } from "@kit/build3d.js";
import { buildRoute } from "../../025-esp/src/route.js";
import { CAR, ROAD, ROAD_X, CRASH, GRASS, SPIN_WHEEL, RESCUE, SEAT } from "./plan.js";
import { dressFosse } from "./habillage.js";

const DEG = Math.PI / 180;
const TAU = Math.PI * 2;
const INK = new THREE.Color(BRAND.ink);
const VEILLE = new THREE.Color(BRAND.veille);
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const clamp01 = (x) => Math.min(1, Math.max(0, x));
const smooth = (a, b, x) => {
  const u = clamp01((x - a) / (b - a));
  return u * u * (3 - 2 * u);
};

/** How the car lies (tuned on the real ditch, docs/journal/062-fosse.md): its roof bridges the ditch's two lips —
 *  a car 1,84 m wide does not sink into a trough 1,40 m wide —, the driver's side a little lower (`bank` < 0), on the
 *  field. Read from plan.js once « À changer ailleurs » is applied; identical to it then. */
const LIE = { at: [CRASH.at[0], 142, CRASH.at[2]], yaw: CRASH.yaw, bank: -5 };
/** The phone in the grass and your hand beside it, within reach of your shoulder through the window (an arm is 57 cm):
 *  read from plan.js once « À changer ailleurs » is applied. */
const GR = { ...GRASS, at: [-92, 1, 18] };
const HAND = [-84, 2, 0];
/** The lamps in the car's own frame (025: its two headlamps, x ±70, y 62, at its nose). */
const LAMP = [[-66, 62, CAR.nose + 4], [66, 62, CAR.nose + 4]];
const DITCH = ROAD.ditch;
const groundAt = (x) => (Math.abs(x) < DITCH.w / 2 ? -DITCH.depth * 0.5 * (1 + Math.cos((TAU * x) / DITCH.w)) : 0);

/* ───────────────────────────────────────────── shared GLSL: the light of the two beams at a point of the world */
const BEAM_GLSL = /* glsl */ `
  uniform vec3 uLampA, uLampB, uDir, uC; uniform float uBeams;
  float beamOne(vec3 p, vec3 L) {
    vec3 v = p - L;
    float a = dot(v, uDir);
    float r2 = max(dot(v, v) - a * a, 0.0);
    float w = 22.0 + 0.17 * max(a, 0.0);
    return exp(-r2 / (w * w)) * smoothstep(-40.0, 90.0, a) * exp(-max(a, 0.0) / 2300.0);
  }
  float beamAt(vec3 p) { return uBeams * (beamOne(p, uLampA) + beamOne(p, uLampB)); }`;

/* ───────────────────────────────────────────── the mist: slices facing the camera through a lit volume */
/**
 * N planes, each drawn straight in clip space at its own depth around the car (from `uSpan.x` before it to `uSpan.y`
 * beyond it, seen from the camera): each pixel of a slice is a point of the world, where a slow 3D noise gives the
 * density (thick near the ground, drifting) and the beams the light. Added up, the slices are the air: bright where
 * the lamps cut it, a soft glow scattered back around the car, black elsewhere. Depth-tested against what is solid.
 */
function makeMist(slices = 14) {
  const pos = [];
  const sl = [];
  const index = [];
  for (let i = 0; i < slices; i++) {
    const t = (i + 0.5) / slices;
    pos.push(-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0);
    sl.push(t, t, t, t);
    const o = i * 4;
    index.push(o, o + 1, o + 2, o, o + 2, o + 3);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute("aSlice", new THREE.Float32BufferAttribute(sl, 1));
  geo.setIndex(index);
  const uniforms = {
    uLampA: { value: V() }, uLampB: { value: V() }, uDir: { value: V(0, 0, 1) }, uC: { value: V() }, uBeams: { value: 1 },
    uMist: { value: 1 }, uTime: { value: 0 }, uDrift: { value: 0 }, uGain: { value: 0.6 }, uScatter: { value: 1 },
    uSpan: { value: new THREE.Vector2(2600, 3400) }, uStep: { value: 6000 / slices }, uColor: { value: INK.clone() },
    uResc: { value: new THREE.Vector4(0, 0, 0, 0) }, uRescCol: { value: VEILLE.clone() },
  };
  const mat = new THREE.ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    depthTest: true,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    vertexShader: /* glsl */ `
      attribute float aSlice;
      uniform vec3 uC; uniform vec2 uSpan;
      varying vec3 vW; varying float vFade;
      void main() {
        float dc = -(viewMatrix * vec4(uC, 1.0)).z;
        float zn = max(25.0, dc - uSpan.x);
        float z = mix(zn, dc + uSpan.y, aSlice);
        vec4 c = projectionMatrix * vec4(0.0, 0.0, -z, 1.0);
        float ndcZ = c.z / c.w;
        vec4 vp = inverse(projectionMatrix) * vec4(position.xy, ndcZ, 1.0);
        vp /= vp.w;
        vW = (inverse(viewMatrix) * vp).xyz;
        vFade = smoothstep(25.0, 140.0, z); // a slice a hand from the lens is not a veil
        gl_Position = vec4(position.xy, ndcZ, 1.0);
      }`,
    fragmentShader: /* glsl */ `
      uniform float uMist, uTime, uDrift, uGain, uScatter, uStep; uniform vec3 uColor, uRescCol; uniform vec4 uResc;
      varying vec3 vW; varying float vFade;
      ${BEAM_GLSL}
      float hash(vec3 p) { p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
      float noise(vec3 x) {
        vec3 i = floor(x); vec3 f = fract(x); f = f * f * (3.0 - 2.0 * f);
        return mix(mix(mix(hash(i), hash(i + vec3(1, 0, 0)), f.x), mix(hash(i + vec3(0, 1, 0)), hash(i + vec3(1, 1, 0)), f.x), f.y),
                   mix(mix(hash(i + vec3(0, 0, 1)), hash(i + vec3(1, 0, 1)), f.x), mix(hash(i + vec3(0, 1, 1)), hash(i + vec3(1, 1, 1)), f.x), f.y), f.z);
      }
      void main() {
        if (uMist < 0.003) discard;
        vec3 p = vW;
        if (p.y < -70.0) discard;
        // the density: banks of mist that drift slowly across the field, thick near the ground
        vec3 q = vec3(p.x + 14.0 * uTime, p.y * 2.2, p.z + uDrift - 6.0 * uTime) / 340.0;
        float n = 0.62 * noise(q) + 0.38 * noise(q * 2.3 + vec3(0.0, 0.11 * uTime, 3.7));
        float low = exp(-max(p.y + 20.0, 0.0) / 130.0);
        float dens = uMist * mix(0.3, 1.0, smoothstep(0.25, 0.8, n)) * (0.12 + 0.88 * low) * exp(-length(p.xz - uC.xz) / 5200.0);
        // the light: the two beams, and what they scatter back around the car (the halo it stands on)
        vec3 d = p - uC;
        float back = uScatter * uBeams * 0.09 * exp(-dot(d, d) / (380.0 * 380.0));
        float light = beamAt(p) + back + 0.025; // + the faintest night: the banks are there, far off, in the dark
        vec3 col = uColor * dens * light;
        // the rescue's beacons, far down the road: a glow in the air around them
        if (uResc.w > 0.002) {
          vec3 e = p - uResc.xyz;
          col += uRescCol * uResc.w * uMist * 0.5 * exp(-dot(e, e) / (900.0 * 900.0));
        }
        gl_FragColor = vec4(col * uGain * vFade * uStep / 430.0, 1.0);
      }`,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.frustumCulled = false;
  mesh.renderOrder = 2;
  return { mesh, uniforms };
}

/* ───────────────────────────────────────────── lights with a place: billboards (a bright heart, a long soft tail) */
function makeGlows(count) {
  const pos = new Float32Array(count * 4 * 3);
  const corner = new Float32Array(count * 4 * 2);
  const col = new Float32Array(count * 4 * 4); // rgb, intensity
  const size = new Float32Array(count * 4);
  const index = [];
  for (let i = 0; i < count; i++) {
    corner.set([-1, -1, 1, -1, 1, 1, -1, 1], i * 8);
    const o = i * 4;
    index.push(o, o + 1, o + 2, o, o + 2, o + 3);
  }
  const geo = new THREE.BufferGeometry();
  const aPos = new THREE.BufferAttribute(pos, 3);
  const aCol = new THREE.BufferAttribute(col, 4);
  const aSize = new THREE.BufferAttribute(size, 1);
  geo.setAttribute("position", aPos);
  geo.setAttribute("aCorner", new THREE.BufferAttribute(corner, 2));
  geo.setAttribute("aCol", aCol);
  geo.setAttribute("aSize", aSize);
  geo.setIndex(index);
  const mat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    vertexShader: /* glsl */ `
      attribute vec2 aCorner; attribute vec4 aCol; attribute float aSize;
      varying vec2 vQ; varying vec4 vCol;
      void main() {
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        mv.xy += aCorner * aSize;
        vQ = aCorner; vCol = aCol;
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */ `
      varying vec2 vQ; varying vec4 vCol;
      void main() {
        if (vCol.a < 0.002) discard;
        float r2 = dot(vQ, vQ);
        if (r2 > 1.0) discard;
        float k = exp(-r2 * 60.0) * 1.6 + exp(-r2 * 9.0) * 0.4 + 0.08 * (1.0 - r2) * (1.0 - r2); // a heart, a long tail
        gl_FragColor = vec4(vCol.rgb * vCol.a * k, 1.0);
      }`,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.frustumCulled = false;
  mesh.renderOrder = 6;
  return {
    mesh,
    put(i, x, y, z, c, k, s) {
      for (let j = 0; j < 4; j++) {
        const o = (i * 4 + j) * 3;
        pos[o] = x;
        pos[o + 1] = y;
        pos[o + 2] = z;
        col[(i * 4 + j) * 4] = c.r;
        col[(i * 4 + j) * 4 + 1] = c.g;
        col[(i * 4 + j) * 4 + 2] = c.b;
        col[(i * 4 + j) * 4 + 3] = k;
        size[i * 4 + j] = s;
      }
    },
    flush() {
      aPos.needsUpdate = aCol.needsUpdate = aSize.needsUpdate = true;
    },
  };
}

/* ───────────────────────────────────────────── the wet grass: tufts of blades, dark, that catch the beams */
function makeGrass(seed, avoid) {
  const R = rng(seed);
  const pos = [];
  const tip = [];
  const sd = [];
  const blade = (x, z, h, w, lean, dir) => {
    const y = groundAt(x) - 1;
    const c = Math.cos(dir);
    const s = Math.sin(dir);
    const wx = -s * w * 0.5;
    const wz = c * w * 0.5;
    const lx = c * lean * h;
    const lz = s * lean * h;
    const k = R();
    pos.push(x - wx, y, z - wz, x + wx, y, z + wz, x + lx, y + h, z + lz);
    tip.push(0, 0, 1);
    sd.push(k, k, k);
  };
  const tuft = (cx, cz, n, hMax) => {
    for (let i = 0; i < n; i++) {
      const a = R() * TAU;
      const r = 14 * Math.sqrt(R());
      const x = cx + r * Math.cos(a);
      const z = cz + r * Math.sin(a);
      let h = hMax * (0.45 + 0.55 * R());
      for (const [ax, az, ar, ah] of avoid) {
        const d = Math.hypot(x - ax, z - az);
        if (d < ar) h = Math.min(h, ah); // nothing tall between the lens and the phone, the hand
      }
      if (Math.abs(z) < 262 && x > -122) h = Math.min(h, x > -96 ? 0 : 9); // nothing grows through the car
      if (h < 3) continue;
      blade(x, z, h, 1.6 + 1.6 * R(), 0.15 + 0.35 * R(), R() * TAU);
    }
  };
  // the field side, where the camera stands, and up the near wall of the ditch
  for (let i = 0; i < 260; i++) tuft(-74 - 900 * R() ** 1.4, -1800 + 3400 * R(), 10 + Math.floor(16 * R()), 28 + 26 * R());
  // the ditch's walls and the verge toward the road
  for (let i = 0; i < 150; i++) {
    const x = (R() < 0.5 ? -1 : 1) * (30 + 45 * R());
    tuft(x, -2200 + 4000 * R(), 8 + Math.floor(10 * R()), 22 + 18 * R());
  }
  for (let i = 0; i < 90; i++) tuft(80 + 100 * R(), -2200 + 4000 * R(), 8 + Math.floor(10 * R()), 18 + 14 * R());
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute("aTip", new THREE.Float32BufferAttribute(tip, 1));
  geo.setAttribute("aSeed", new THREE.Float32BufferAttribute(sd, 1));
  const uniforms = {
    uLampA: { value: V() }, uLampB: { value: V() }, uDir: { value: V(0, 0, 1) }, uC: { value: V() }, uBeams: { value: 1 },
    uTime: { value: 0 }, uAmount: { value: 1 }, uColor: { value: INK.clone() },
  };
  const mat = new THREE.ShaderMaterial({
    uniforms,
    side: THREE.DoubleSide,
    transparent: true,
    vertexShader: /* glsl */ `
      attribute float aTip; attribute float aSeed;
      uniform float uTime;
      varying vec3 vW; varying float vTip;
      void main() {
        vec3 p = position;
        float sway = sin(uTime * (0.9 + 0.5 * aSeed) + aSeed * 6.2832 + p.z * 0.004) * (1.2 + 2.0 * aSeed);
        p.x += sway * aTip; p.z += 0.5 * sway * aTip;
        vW = (modelMatrix * vec4(p, 1.0)).xyz;
        vTip = aTip;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
      }`,
    fragmentShader: /* glsl */ `
      uniform float uAmount; uniform vec3 uColor;
      varying vec3 vW; varying float vTip;
      ${BEAM_GLSL}
      void main() {
        if (uAmount < 0.003) discard;
        vec3 d = vW - uC;
        float near = uBeams * 0.25 * exp(-dot(d.xz, d.xz) / (520.0 * 520.0));
        float lit = min(1.4, beamAt(vW) + near);
        // dark, wet: the blades are shapes against the lit mist, their tips catch the light
        vec3 col = uColor * (0.018 + lit * (0.10 + 0.5 * vTip * vTip));
        gl_FragColor = vec4(col, uAmount);
      }`,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.frustumCulled = false;
  mesh.renderOrder = 1;
  return { mesh, uniforms };
}

/* ═══════════════════════════════════════════════════════════════════════════════════════════════════════════════ */

export function buildFosse() {
  const group = new THREE.Group();
  const road = buildRoute();
  road.group.rotation.y = Math.PI;
  road.group.position.x = ROAD_X;
  group.add(road.group);
  const A = {};

  // 025's car, out of its frame (its roll group): ours to place, upright or on its roof
  const car = road.A.nose.parent;
  group.add(car);
  // 025's headlamp light goes with the car
  let lamp = null;
  road.group.traverse((o) => {
    if (o.isSpotLight && !lamp) lamp = o;
  });
  if (lamp) car.add(lamp, lamp.target);
  // 025's shaders that draw the beams from their "car frame" (uCar): moved onto the car where it lies
  const carFramed = [];
  road.group.traverse((o) => {
    const u = o.material?.uniforms;
    if (u?.uCar) carFramed.push(u);
  });
  // 025's edge of the wood: its trunks stood between the lens and the car on the field side — the mist replaces it
  const wood = road.group.children[0]?.children[0]?.children[2];
  // the road's own beams scaled by `beams` (spliced in before it compiles: 025's file stays as it is)
  let roadU = null;
  road.group.traverse((o) => {
    const m = o.material;
    if (!roadU && m?.uniforms?.uWheel && m.fragmentShader?.includes("float beam = 0.5")) {
      m.uniforms.uBeamK = { value: 1 };
      m.fragmentShader = m.fragmentShader
        .replace("uniform vec4 uCar;", "uniform vec4 uCar; uniform float uBeamK;")
        .replace(/(float beam = 0\.5 \* \(exp[^;]*;)/, "$1 beam *= uBeamK;")
        // seen from beyond 100 m (the wide, the maquette) the strip read as a black slab with square ends: gone, the
        // maquette's ground takes its place (campagne.js stops cutting it at the same distance)
        .replace("void main() {", `void main() {\n        if (length(vCam - vec3(${ROAD_X.toFixed(1)}, 0.0, 0.0)) > 10000.0) discard;`);
      roadU = m.uniforms;
    }
  });

  // where the car lies (the crash), as a matrix: scene ← car
  const lie = new THREE.Matrix4().compose(
    V(...LIE.at),
    new THREE.Quaternion().setFromEuler(new THREE.Euler(0, LIE.yaw * DEG, Math.PI + LIE.bank * DEG, "YXZ")),
    V(1, 1, 1),
  );
  const unlie = lie.clone().invert();
  const upright = new THREE.Matrix4().compose(V(ROAD_X, 0, 0), new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), Math.PI), V(1, 1, 1));

  /* ── you, upside down in your belt: 025's pose (the belt is laid for it), your arms ours ── */
  const fig = makeFigure({ shell: true, hands: "real", order: 10, glassK: 1.8, through: 0.2 });
  fig.group.rotation.y = Math.PI;
  car.add(fig.group);
  const SEAT_AT = V(-37, 48, 14 - 31); // 025: YOU.head[0], 48, YOU.head[2] − 31
  const gx = SEAT_AT.x;
  const gy = SEAT_AT.y - fig.HIP;
  const gz = SEAT_AT.z;
  fig.group.position.set(gx, gy, gz);
  const mine = (v, out) => out.set(-(v.x - gx), v.y - gy, -(v.z - gz)); // car → figure
  const mineDir = (v, out) => out.set(-v.x, v.y, -v.z);
  const t1 = V();
  const t2 = V();
  fig.leg("L", mine(V(-56, 38.5, -44), t1), V(0.45, 1, 0.2), V(0, 0.12, 1).normalize());
  fig.leg("R", mine(V(-22, 38.5, -52), t1), V(-0.4, 1, 0.3), V(0, 0.12, 1).normalize());
  fig.lean(-24, 6, -4);
  fig.head.position.set(0, 76.5, 1);
  fig.head.rotation.set(-0.18, 0.1, 0.32); // sonné: the head rolls on its shoulder
  // the right hand hangs toward the roof (in the scene: down)
  fig.reach("R", mine(V(-26, 136, -24), t1), V(-0.6, 0.2, 0.4));
  // the left arm, out of the window: where it rests, where the phone is (scene → car → figure), how the palm lies
  const handRest = V(...HAND);
  // on the phone: the wrist on the grass short of it (toward your shoulder), the fingers on its near edge, the thumb
  // over the screen — the screen stays in sight
  const handOn = V(GR.at[0] + 12.5, GR.at[1] + 7.5, GR.at[2] - 3.5);
  const sceneToFig = (p, out) => mine(t2.copy(p).applyMatrix4(unlie), out);
  const dirToFig = (d, out) => {
    t2.copy(d).transformDirection(unlie);
    return mineDir(t2, out);
  };
  const bendL = dirToFig(V(-0.9, 0.5, 0.1).normalize(), V()); // the elbow, out and up (outside the window)
  const palmDown = dirToFig(V(0, -1, 0), V());
  const fingersOut = dirToFig(V(-0.93, -0.3, 0.2).normalize(), V());
  const handFig = V();
  const handScene = V();
  const lay = { dir: fingersOut, palm: palmDown };
  const last = { reach: NaN, taps: NaN };
  const poseHand = (reach, taps) => {
    const r = smooth(0, 1, reach);
    const f = taps - Math.floor(taps);
    const dip = taps >= 0.5 ? 1 - smooth(0, 0.35, f) : 0; // on each integer the thumb is down, then lifts
    handScene.copy(handRest).lerp(handOn, r);
    handScene.y -= 1.4 * dip * r;
    fig.reach("L", sceneToFig(handScene, handFig), bendL, lay);
    fig.grip("L", 0.15 + 0.25 * r + 0.2 * dip * r);
  };
  poseHand(0, 0);
  A.you = anchor(fig.head, 0, 0, 0);
  A.hand = anchor(fig.arms.L.hand, 0, 0, 0);
  // your belt and the figure's glass: 025's own figure is hidden (`you` 0 to its update), this one takes its place

  // seen from close, glass from head to hands — but what the story is about stays solid: your head (« la tête en
  // bas ») and the hand on the phone
  fig.ghost(true);
  const under = (o, root) => {
    for (let q = o; q; q = q.parent) if (q === root) return true;
    return false;
  };
  for (const m of fig.skin) {
    if (under(m, fig.head) || under(m, fig.arms.L.hand)) {
      m.material = fig.flesh;
      asShell(m, false);
    }
  }

  /* ── the spinning rear wheel: 025's driver-side rear wheel turned about its axle, a painted mark on it ── */
  const spin = road.fx.wheels.wheelRL;
  const paint = solid(0xd8d3c6, { rough: 0.6 });
  const mark = new THREE.Mesh(box(2.2, 9, 5, 0.6), paint);
  mark.position.set(-11.8, 28, 0); // on the outer sidewall (s −1), near the tread
  spin.add(mark);
  A.wheel = anchor(car, ...SPIN_WHEEL);

  /* ── the phone's homes ── */
  const grass = new THREE.Group();
  grass.position.set(...GR.at);
  grass.rotation.set(-90 * DEG + GR.tilt * DEG, GR.turn * DEG, 0, "YXZ");
  group.add(grass);
  A.grass = grass;
  const seat = new THREE.Group();
  seat.position.set(SEAT[0], SEAT[1] + 1, SEAT[2]);
  seat.rotation.set(-90 * DEG, 0, 0); // lying on the cushion, screen up
  car.add(seat);
  A.seat = seat;
  A.car = anchor(car, 0, 70, 0);
  A.beams = anchor(car, 0, 62, CAR.nose - 600);

  /* ── the air, the grass, the lights ── */
  const mist = makeMist(14);
  group.add(mist.mesh);
  const gr = makeGrass(62, [[GR.at[0], GR.at[2], 42, 4], [HAND[0], HAND[2], 30, 6]]);
  group.add(gr.mesh);
  const glows = makeGlows(8);
  group.add(glows.mesh);
  const rescue = new THREE.Object3D();
  group.add(rescue);
  A.rescue = rescue;
  const dress = dressFosse(); group.add(dress.group); // habillage.js: the poles along the road

  const lampA = V();
  const lampB = V();
  const dir = V();
  const centre = V();
  const m4 = new THREE.Matrix4();
  const HEAD = INK.clone().multiplyScalar(1.3);
  const RP = { shell: 1, gap: 18, lane: 0, kmh: 0, rolled: 0, rain: 0, you: 0, boar: 0, moose: 0, rocket: 0, arrows: 0 };
  const LIT = [mist.uniforms, gr.uniforms]; // the shaders lit by the beams (nothing allocated per call)

  return {
    group, road, A,
    update({ shell = 1, flip = 1, drive = 0, you = 1, reach = 0, taps = 0, wheel = 0, beams = 1, mist: mi = 1, rescue: rs = 0, high = 0 } = {}, time = 0, px = 1600) {
      group.visible = high < 0.999;
      if (!group.visible) return;
      const sh = clamp01(shell);
      const bm = clamp01(beams);
      const ms = clamp01(mi);
      const down = flip > 0.5;
      // the car: on its roof in the ditch, or upright in its lane
      m4.copy(down ? lie : upright);
      m4.decompose(car.position, car.quaternion, car.scale);
      RP.shell = sh;
      RP.gap = 18 + (down ? 0 : drive);
      RP.kmh = down ? 0 : 80;
      RP.rolled = down ? 0 : drive;
      RP.you = down ? 0 : you; // upright (the like): 025's own driver, hands on the wheel
      road.update(RP, time, px);
      if (down) {
        // 025's "car frame" onto the car where it lies: the road frame is the scene turned 180° and slid
        const d = (LIE.yaw - 180) * DEG;
        for (let i = 0; i < carFramed.length; i++) carFramed[i].uCar.value.set(-ROAD_X + LIE.at[0], Math.cos(d), Math.sin(d), 0);
      }
      if (roadU) roadU.uBeamK.value = bm;
      if (wood) wood.visible = false;
      if (lamp) lamp.intensity *= bm;
      spin.rotation.x = down ? -wheel * TAU : 0;
      mark.visible = down;

      // you (on your roof: ours; upright, 025's driver drives)
      fig.group.visible = down && you > 0.01;
      fig.body.uniforms.uAmount.value = sh * you;
      fig.flesh.opacity = clamp01(you);
      fig.flesh.transparent = you < 0.999;
      if (reach !== last.reach || taps !== last.taps) {
        poseHand(reach, taps);
        last.reach = reach;
        last.taps = taps;
      }

      // the lamps, in the scene
      lampA.set(LAMP[0][0], LAMP[0][1], LAMP[0][2]).applyMatrix4(m4);
      lampB.set(LAMP[1][0], LAMP[1][1], LAMP[1][2]).applyMatrix4(m4);
      dir.set(0, 0, -1).transformDirection(m4);
      centre.set(0, 70, 0).applyMatrix4(m4);
      for (let k = 0; k < LIT.length; k++) {
        const u = LIT[k];
        u.uLampA.value.copy(lampA);
        u.uLampB.value.copy(lampB);
        u.uDir.value.copy(dir);
        u.uC.value.copy(centre);
        u.uBeams.value = bm * sh;
        u.uTime.value = time;
      }
      const mu = mist.uniforms;
      mu.uMist.value = ms;
      mu.uDrift.value = down ? 0 : drive * 100; // the mist is the road's: the upright car drives through it
      mist.mesh.visible = ms > 0.003;
      gr.uniforms.uAmount.value = sh;
      gr.mesh.visible = down && sh > 0.003;

      // the lamps' glare: a heart at each lamp, larger when they face the lens
      for (let i = 0; i < 2; i++) {
        const L = i ? lampB : lampA;
        glows.put(i, L.x + dir.x * 6, L.y, L.z + dir.z * 6, HEAD, 0.9 * bm * sh, 46);
      }
      // the rescue, far down the empty road: two headlamps low, two veille beacons turning slowly on its roof
      const r = clamp01(rs);
      const rx = RESCUE.from[0] + (RESCUE.to[0] - RESCUE.from[0]) * r;
      const rz = RESCUE.from[2] + (RESCUE.to[2] - RESCUE.from[2]) * r;
      rescue.position.set(rx, 150, rz);
      const on = smooth(0, 0.08, r) * (down ? 1 : 0);
      for (let i = 0; i < 2; i++) {
        const s = i ? 1 : -1;
        glows.put(2 + i, rx + s * 75, 70, rz - 220, HEAD, 1.1 * on, 420 + 260 * r);
        const turn = 0.5 + 0.5 * Math.cos(time * 3.4 + i * Math.PI); // a rotation, never a dry blink
        glows.put(4 + i, rx + s * 45, 205, rz, VEILLE, on * (0.25 + 1.1 * turn * turn * turn), 260 + 260 * turn);
      }
      glows.put(6, rx, 120, rz, VEILLE, 0.12 * on, 2400);
      glows.put(7, 0, 0, 0, HEAD, 0, 1);
      glows.flush();
      mu.uResc.value.set(rx, 180, rz, on * 0.5);
      dress.update({ shell: sh, flip }, time, px);
    },
  };
}
