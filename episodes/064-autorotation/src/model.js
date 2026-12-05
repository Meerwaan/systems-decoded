// DOSSIER 064 — THE SYSTEM, SOLID: the collective lever, the linkage, the swashplate, the rotor head (Starflex star) and
// its three blades, the mast, the main gearbox (BTP), the drive shaft, the freewheel (cut open), the engine, the dual
// tachometer, the blades' energy ring. Helicopter frame of plan.js (origin under the mast on the skids' plane, nose −x,
// y up, the pilot's left +z). docs/064-decors.md « src/model.js ».
//
//   buildSystem() → { root, A, parts, update(P, time, px) }
//   root    re-parented by world.js between the helicopter (craft) and the bench (BENCH.at)
//   A       anchors (Object3D): grip, lever, swash, head, tip (a blade tip, turning), box, wheel, engine, gauge, centre
//   parts   { lever, linkage, swash, head, blades, mast, box, shaft, wheel, engine, gauge, ghost, ring } — own materials each
//   update  P = { bench, shell, lever, ghost, ghostAt, rotor, nr, n2, slip, clutch, section, gauge, explode,
//                 litLever, litBlades, litBox, litWheel, litEngine, ring, energy, mood }
//
// THREE GREYS AND TWO HEROES. Dark cast (the gearbox, the engine), mid steel (the linkage, the blades, the swashplate),
// machined (the mast, the head, the shaft) — and the two parts the film is about, the lightest of all: the LEVER (a pale
// tube, a white twist-grip) and the FREEWHEEL (pale housing, paler rings, the rollers lightest). Each on a soft ink halo.
//
// THE FREEWHEEL (the heart). Its axis along x, between the shaft from the BTP (−x) and the engine (+x). Outside, the
// rotor side's ring (turned by the shaft); inside, the engine side's cam, ten flat ramps; between them ten rollers. Seen
// from the BTP's side (−x), the cameras at az −30…−60 see its end face. `section` takes away the front half of its housing
// and the end bell: the rings and the rollers appear. `clutch` 1: each roller wedged at the narrow end of its ramp, the
// rollers veille and a veille light between the rings (a light that has a place); 0: the rollers drop back into the deep
// of their ramps, grey, the light gone. The rotor side turns with `rotor` × FW_RATIO, the engine side the same minus
// `slip` turns: a dark witness mark on each ring, in line while it drives, apart when it lets go.
//
// THE ROTOR is turned by the acts (`rotor`, turns; turnsOver in world.js): nothing here moves with `time`. The stage's
// sixteen instants a frame smear the blades into a readable blur; the disc (ink, signal under NR_LOW) gives it body.
import * as THREE from "three";
import { BRAND } from "@kit/brand.js";
import { makePart, addMesh, solid, glow, setGlow, cyl, box, lathe, plate, anchor, setPartOpacity } from "@kit/build3d.js";
import { toCreasedNormals } from "three/addons/utils/BufferGeometryUtils.js";
import { ROTOR, MAST, SWASH, BTP, SHAFT, FREEWHEEL, ENGINE, COWL, LEVER, LINKAGE, GAUGE, BENCH, SYSTEM } from "./plan.js";

const DEG = Math.PI / 180;
const TAU = Math.PI * 2;
const INK = new THREE.Color(BRAND.ink);
const VEI = new THREE.Color(BRAND.veille);
const SIG = new THREE.Color(BRAND.signal);
/** world.js NR_LOW (this file cannot import world.js, which imports it): under it the disc and the NR needle go signal. */
const NR_LOW = 0.88;
/** The freewheel's visual ratio to the rotor (turns of its rings per rotor turn). 1, not 3: at 3 the shutter smears the
 *  rollers 27° a frame and they become streaks; at 1 they read. */
const FW_RATIO = 1;
/** The blades' pitch is shown exaggerated (plan.js says ×≈1.6; ×2.2 reads at 270 px between lever 0.55 and 0 — never stated). */
const PITCH_SHOW = 2.2;

// three greys and the heroes
const G = {
  dark: 0x4a5259, //    the gearbox, the engine: cast, dark but never a hole
  dark2: 0x3b4249, //   the exhaust, the elastomer
  mid: 0x737b83, //     the linkage, the swashplate's fixed ring, the blades
  steel: 0x8b939a, //   bands, couplings
  mach: 0xa3aab0, //    machined: the mast, the head, the shaft, the swash's turning ring
  hero: 0xbcc2c7, //    the lever's tube, the freewheel's housing
  light: 0xd2d6d9, //   the freewheel's outer ring, the grip
  white: 0xe3e6e8, //   the rollers
  cam: 0xb2b9be, //     the freewheel's inner cam (a shade under the outer ring: the two rings part)
  mark: 0x1d2226, //    witness marks
  face: 0x1a1f23, //    the gauge's face
};
const steel = (c, o = {}) => {
  const m = solid(c, { rough: 0.56, metal: 0.22, ...o });
  if (o.flat) m.userData.finish = false; // big flat faces: the hand smudges read as dirt at 270 px
  return m;
};
/** On the bench the tachometer floats in front of the engine's nose, beside the freewheel (plan.js GAUGE.bench is
 *  higher: out of the wheelBench frame — see the journal, « À changer ailleurs »). */
const GAUGE_BENCH = { at: [88, 253, 26], r: 15 };

const clamp01 = (x) => Math.min(1, Math.max(0, x));
const lerp = (a, b, u) => a + (b - a) * u;
const ease = (u) => (u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2);
// leaves fast, settles with a slight overshoot: parts have weight
const settle = (u) => ease(u) + Math.sin(Math.PI * u) ** 2 * 0.05 * (u > 0.5 ? 1 : 0.25);
const win = (k, a, b) => settle(clamp01((k - a) / (b - a)));

/** A y-axis geometry turned onto +x. */
const alongX = (geo) => geo.rotateZ(-Math.PI / 2);
/** A lathe around x: profile [r, x]. */
const latheX = (profile, seg = 64, o = {}) => alongX(lathe(profile, seg, o));
/** A ring around x, from x0 to x1, radii rin → rout. */
const ringX = (rin, rout, x0, x1, bevel = 0.35, seg = 72) => latheX([[rin, x0], [rout, x0], [rout, x1], [rin, x1], [rin, x0]], seg, { bevel });
/** A ring around y. */
const ringY = (rin, rout, y0, y1, bevel = 0.35, seg = 72) => lathe([[rin, y0], [rout, y0], [rout, y1], [rin, y1], [rin, y0]], seg, { bevel });

/** A soft light that has a place: a billboard, a bright heart and a short fall-off (additive). 036's. */
function softGlow(size, color) {
  const mat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { uColor: { value: new THREE.Color(color) }, uAmount: { value: 0 }, uSize: { value: size } },
    vertexShader: /* glsl */ `
      uniform float uSize; varying vec2 vUv;
      void main() {
        vUv = uv;
        vec4 mv = modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0);
        mv.xy += position.xy * uSize;
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor; uniform float uAmount; varying vec2 vUv;
      void main() {
        float r = clamp(length(vUv - 0.5) * 2.0, 0.0, 1.0);
        float a = exp(-r * r * 5.0) * (1.0 - smoothstep(0.6, 1.0, r));
        gl_FragColor = vec4(uColor * (a * uAmount), 1.0);
      }`,
  });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mat);
  m.renderOrder = 6;
  m.frustumCulled = false;
  return m;
}

/**
 * An arc of light on a torus lying in its local XY plane (additive). `uMode` 0: only the polar angles from uA to uB
 * (a lever's travel); 1: two arcs, centred on the world's +z and −z (the camera's side in VIEW.profile,
 * az 0), each uA either side: the energy ring drains toward the middle of each arc — edge-on, a line shortening to the mast.
 */
function arcMat(color) {
  return new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { uColor: { value: new THREE.Color(color) }, uAmount: { value: 0 }, uA: { value: 0 }, uB: { value: 0 }, uMode: { value: 0 }, uSoft: { value: 0.03 } },
    vertexShader: /* glsl */ `
      varying vec3 vP;
      void main() { vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor; uniform float uAmount, uA, uB, uMode, uSoft; varying vec3 vP;
      void main() {
        float a = atan(vP.y, vP.x);
        float keep;
        float s = max(uSoft, 1e-3);
        if (uMode > 0.5) {
          float d = abs(abs(a) - 1.5707963); // centred on local +-y: the world's front (+z) and back (-z)
          keep = 1.0 - smoothstep(uA - s, uA, d);
        } else {
          keep = smoothstep(uA - s, uA, a) * (1.0 - smoothstep(uB, uB + s, a));
        }
        float k = keep * uAmount;
        if (k < 0.002) discard;
        gl_FragColor = vec4(uColor * k, 1.0);
      }`,
  });
}

/** The rotor's disc: a faint ink blur that thickens towards the tips (additive); signal under NR_LOW. */
function discMat() {
  return new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    uniforms: { uColor: { value: new THREE.Color(BRAND.ink) }, uAmount: { value: 0 }, uIn: { value: ROTOR.root }, uOut: { value: ROTOR.r }, uFade: { value: 1 } },
    vertexShader: /* glsl */ `
      varying vec3 vP;
      void main() { vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor; uniform float uAmount, uIn, uOut, uFade; varying vec3 vP;
      void main() {
        float r = length(vP.xy);
        float u = clamp((r - uIn) / max(uOut - uIn, 1.0), 0.0, 1.0);
        if (r < uIn || r > uOut) discard;
        float a = 0.25 + 0.75 * u * u;                       // the tips sweep the most air
        a += 0.9 * smoothstep(0.955, 0.985, u) * (1.0 - smoothstep(0.985, 1.0, u)); // the tip path, a fine bright band
        a *= 1.0 - smoothstep(uFade, 1.0, u) * step(uFade, 0.999); // on the bench the cut blades fade out
        a *= smoothstep(0.0, 0.08, u);
        gl_FragColor = vec4(uColor * a * uAmount, 1.0);
      }`,
  });
}

/** A symmetric aerofoil (NACA 0012) of chord c: the leading edge at X = −c/4, the trailing edge at +3c/4 (the pitch
 *  axis at the quarter chord). Shape in XY; after `bladeGeo` X becomes −z, so the leading edge faces +z. */
function aerofoil(c, n = 18) {
  const yt = (x) => 0.6 * c * (0.2969 * Math.sqrt(x) - 0.126 * x - 0.3516 * x * x + 0.2843 * x ** 3 - 0.1036 * x ** 4);
  const up = [], lo = [];
  for (let s = 0; s <= n; s++) {
    const x = (1 - Math.cos((Math.PI * s) / n)) / 2;
    const t = Math.max(yt(x), 0.08);
    up.push(new THREE.Vector2(x * c - c / 4, t));
    if (s > 0 && s < n) lo.push(new THREE.Vector2(x * c - c / 4, -t));
  }
  return new THREE.Shape([...up, ...lo.reverse()]);
}

/** A blade from x0, `len` long, along +x; `fade` > 0: a colour alpha that fades out its last `fade` cm (the bench's cut). */
function bladeGeo(x0, len, fade = 0) {
  let geo = new THREE.ExtrudeGeometry(aerofoil(ROTOR.chord), { depth: len, steps: fade ? 14 : 1, bevelEnabled: false, curveSegments: 4 });
  geo.rotateY(Math.PI / 2).translate(x0, 0, 0);
  geo = toCreasedNormals(geo, 35 * DEG);
  if (fade) {
    const pos = geo.attributes.position;
    const col = new Float32Array(pos.count * 4);
    for (let i = 0; i < pos.count; i++) {
      const u = clamp01((pos.getX(i) - (x0 + len - fade)) / fade);
      col.set([1, 1, 1, 1 - u * u * (3 - 2 * u)], i * 4);
    }
    geo.setAttribute("color", new THREE.BufferAttribute(col, 4));
  }
  return geo;
}

// scratch for update(): nothing is allocated there
const _d = new THREE.Vector3();
const _up = new THREE.Vector3(0, 1, 0);
/** Lay a unit cylinder (height 1 along y) from a to b, radius r. */
function stretch(m, ax, ay, az, bx, by, bz, r) {
  _d.set(bx - ax, by - ay, bz - az);
  const len = _d.length() || 1e-3;
  m.position.set((ax + bx) / 2, (ay + by) / 2, (az + bz) / 2);
  m.quaternion.setFromUnitVectors(_up, _d.multiplyScalar(1 / len));
  m.scale.set(r, len, r);
}

export function buildSystem() {
  const root = new THREE.Group();
  root.name = "system";
  const lits = []; // { mat, tag }: the part the voice names glows faintly veille
  const M = (color, tag, o) => {
    const m = steel(color, o);
    if (tag) lits.push({ mat: m, tag });
    return m;
  };
  /** addMesh into a part, then hang the mesh on a sub-group of it (the part keeps its materials). */
  const put = (part, parent, geo, mat, o = {}) => {
    const m = addMesh(part, geo, mat, o);
    if (parent !== part) parent.add(m);
    return m;
  };
  const unitRod = new THREE.CylinderGeometry(1, 1, 1, 14);

  /* ═══════════════════════════════ THE COLLECTIVE LEVER ═══════════════════════════════ */
  const lever = makePart("lever");
  const mTube = M(G.hero, "lever");
  const mGrip = M(G.light, "lever", { rough: 0.62, metal: 0.1 });
  const mLevDark = M(G.dark, "lever", { flat: true });
  const [LX, LY, LZ] = LEVER.pivot;
  // the floor bracket: two cheeks and the pin (fixed)
  for (const s of [-1, 1]) addMesh(lever, box(11, 10, 2, 0.6), mLevDark, { pos: [LX, LY - 3, LZ + s * 4.6] });
  addMesh(lever, box(16, 2.5, 14, 0.8), mLevDark, { pos: [LX, LY - 8, LZ] });
  addMesh(lever, cyl(1.5, 12, 0.3, 16).rotateX(Math.PI / 2), M(G.mach, "lever"), { pos: [LX, LY, LZ], edges: false });
  const leverArm = new THREE.Group();
  leverArm.position.set(LX, LY, LZ);
  lever.add(leverArm);
  const tubeLen = LEVER.len - LEVER.grip;
  const leverGeos = [
    // [geometry, x, y, material key]
    [cyl(4, 6.5, 0.6, 24).rotateX(Math.PI / 2), 0, 0, "dark"], //   the boss on the pin
    [alongX(cyl(2.2, tubeLen, 0.3, 24)), -tubeLen / 2, 0, "tube"],
    [alongX(cyl(3.1, 5, 0.6, 24)), -9, 0, "dark"], //              the friction collar
    [alongX(cyl(3.5, LEVER.grip - 1, 0.9, 28)), -(tubeLen + LEVER.grip / 2), 0, "grip"], // the twist-grip
    [box(6, 6.5, 7, 1.4), -LEVER.len - 2.2, 1.2, "dark"], //        the switch box on its end
  ];
  for (const [g, x, y, k] of leverGeos) put(lever, leverArm, g, k === "tube" ? mTube : k === "grip" ? mGrip : mLevDark, { pos: [x, y, 0] });
  for (let i = 0; i < 3; i++) put(lever, leverArm, alongX(cyl(3.8, 0.9, 0.3, 28)), mLevDark, { pos: [-(tubeLen + 3 + i * 4), 0, 0], edges: false }); // knurl bands
  put(lever, leverArm, box(2.8, 10, 2.8, 0.6), mLevDark, { pos: [0, -5, 0] }); // the crank under the pin: the linkage starts there
  const leverHalo = softGlow(70, BRAND.ink);
  leverHalo.position.set(-LEVER.len * 0.55, 2, 0);
  leverArm.add(leverHalo);

  /* the ghost: the same lever in veille where it should go, and an arrow along the travel */
  const ghost = makePart("ghost");
  const ghostArm = new THREE.Group();
  ghostArm.position.set(LX, LY, LZ);
  ghost.add(ghostArm);
  const mGhost = glow(BRAND.veille, 0.7, { additive: true, opacity: 0 });
  for (const [g, x, y] of leverGeos.slice(1)) put(ghost, ghostArm, g.clone(), mGhost, { pos: [x, y, 0], edges: false });
  const ARC_R = LEVER.len + 9;
  const mArrow = arcMat(BRAND.veille);
  const arrowArc = new THREE.Mesh(new THREE.TorusGeometry(ARC_R, 1.1, 10, 120), mArrow);
  arrowArc.position.set(LX, LY, LZ);
  arrowArc.renderOrder = 7;
  ghost.add(arrowArc);
  const headG = new THREE.Group();
  headG.position.set(LX, LY, LZ);
  ghost.add(headG);
  const mHead = glow(BRAND.veille, 1.4, { additive: true, opacity: 0 });
  const arrowHead = put(ghost, headG, new THREE.ConeGeometry(3, 7, 18), mHead, { pos: [-ARC_R, 0, 0], edges: false });
  arrowHead.renderOrder = 7;
  const HEAD_ANGLE = 3.5 / ARC_R; // the arc stops where the head begins

  /* ═══════════════════════════════ THE LINKAGE ═══════════════════════════════ */
  const linkage = makePart("linkage");
  const mLink = M(G.mid, null);
  const mJoint = M(G.dark, null);
  const rod = (r) => {
    const m = addMesh(linkage, unitRod, mLink, { edges: false });
    m.userData.r = r;
    return m;
  };
  const pushRod = rod(1.6);
  const L = LINKAGE;
  for (let i = 1; i < 3; i++) stretch(rod(1.6), ...L[i], ...L[i + 1], 1.6);
  for (let i = 1; i < 4; i++) addMesh(linkage, new THREE.SphereGeometry(2.4, 18, 12), mJoint, { pos: L[i], edges: false });
  addMesh(linkage, box(9, 9, 2, 0.8), mJoint, { pos: [L[1][0] - 2, L[1][1] + 2, L[1][2] - 2.2] }); // bellcranks
  addMesh(linkage, box(8, 8, 2, 0.8), mJoint, { pos: [L[2][0] - 2, L[2][1] - 1, L[2][2] - 2.2] });
  // the servo: a body from L[3] towards the swashplate, its piston up to the swash's fixed ring (moves with it)
  const SV = new THREE.Vector3(0, SWASH.y[0] + 9, -SWASH.r).sub(new THREE.Vector3(...L[3])).normalize();
  const svTop = [L[3][0] + SV.x * 22, L[3][1] + SV.y * 22, L[3][2] + SV.z * 22];
  const servoBody = addMesh(linkage, unitRod, M(G.dark, null), { edges: false });
  stretch(servoBody, ...L[3], ...svTop, 3.4);
  addMesh(linkage, box(9, 4, 9, 1), mJoint, { pos: [L[3][0], L[3][1] - 1, L[3][2]] });
  const piston = addMesh(linkage, unitRod, M(G.mach, null), { edges: false });
  const pistonEnd = addMesh(linkage, new THREE.SphereGeometry(2.2, 16, 10), mJoint, { edges: false });

  /* ═══════════════════════════════ THE MAST ═══════════════════════════════ */
  const mast = makePart("mast");
  const mMast = M(G.mach, null);
  addMesh(mast, cyl(MAST.r, MAST.to - MAST.from, 0.6, 32), mMast, { pos: [0, (MAST.from + MAST.to) / 2, 0], edges: false });
  addMesh(mast, cyl(MAST.r + 2.2, 7, 0.8, 32), M(G.steel, null), { pos: [0, MAST.to - 12, 0] });

  /* ═══════════════════════════════ THE SWASHPLATE ═══════════════════════════════ */
  // built from its own y = 0 upward (the fixed ring 0–4.5, the turning ring 5.5–9.5): world.js-free, it rides `lever`
  const swash = makePart("swash");
  const mSwFix = M(G.mid, null);
  const mSwTurn = M(G.mach, null);
  addMesh(swash, ringY(MAST.r + 3, SWASH.r, 0, 4.5, 0.6), mSwFix);
  addMesh(swash, box(6, 5, 7, 1), mSwFix, { pos: [0, 2, -SWASH.r - 1.5] }); // the servo's lug
  addMesh(swash, lathe([[MAST.r + 0.5, 1], [MAST.r + 4, 3], [MAST.r + 4, 7], [MAST.r + 0.5, 9]], 48, { bevel: 0.4 }), M(G.dark, null));
  const swashSpin = new THREE.Group();
  swash.add(swashSpin);
  put(swash, swashSpin, ringY(MAST.r + 3, SWASH.r - 2, 5.5, 9.5, 0.5), mSwTurn);
  const EAR = [20, 11]; // arm-local x, z of the pitch rod's foot (the horn is above it, on the leading-edge side)
  for (let i = 0; i < ROTOR.blades; i++) {
    const f = (i / ROTOR.blades) * TAU;
    const x = EAR[0] * Math.cos(f) + EAR[1] * Math.sin(f), z = -EAR[0] * Math.sin(f) + EAR[1] * Math.cos(f);
    put(swash, swashSpin, box(6, 4.5, 6, 1), mSwTurn, { pos: [x, 7.5, z] });
  }

  /* ═══════════════════════════════ THE HEAD (Starflex) ═══════════════════════════════ */
  const head = makePart("head");
  const headSpin = new THREE.Group();
  headSpin.position.set(...ROTOR.hub);
  head.add(headSpin);
  const mStar = M(G.mach, "blades", { flat: true });
  const mElast = M(G.dark2, "blades");
  const star = [];
  for (let i = 0; i < ROTOR.blades; i++) {
    const f = (i / ROTOR.blades) * TAU;
    const P = (r, a) => [r * Math.cos(f + a * DEG), r * Math.sin(f + a * DEG)];
    star.push(P(14, -60), P(13, -36), P(31, -11), P(37, -4), P(37, 4), P(31, 11), P(13, 36));
  }
  put(head, headSpin, plate(star, 5, { bevel: 0.8 }).rotateX(-Math.PI / 2).translate(0, -2.5, 0), mStar);
  put(head, headSpin, lathe([[0, 13], [7, 12.4], [11, 9], [12.5, 4.5], [12.5, 2.5], [0, 2.5]], 48, { bevel: 0.6 }), mStar); // the hub cap
  put(head, headSpin, cyl(13.5, 6, 0.8, 48), M(G.steel, "blades"), { pos: [0, -5.5, 0] }); // the flange on the mast
  for (let i = 0; i < ROTOR.blades; i++) {
    const f = (i / ROTOR.blades) * TAU;
    put(head, headSpin, new THREE.SphereGeometry(4.6, 20, 14), mElast, { pos: [30 * Math.cos(f), 0, -30 * Math.sin(f)], edges: false }); // the spherical bearing
  }

  /* ═══════════════════════════════ THE BLADES ═══════════════════════════════ */
  const blades = makePart("blades");
  const bladeSpin = new THREE.Group();
  bladeSpin.position.set(...ROTOR.hub);
  blades.add(bladeSpin);
  const mSleeve = M(G.mach, "blades", { flat: true });
  const mBlade = M(G.mid, "blades", { rough: 0.74, metal: 0.05, flat: true });
  const mStub = M(G.mid, "blades", { rough: 0.74, metal: 0.05, flat: true });
  mStub.vertexColors = true;
  mStub.transparent = true;
  mStub.userData.transparent = true;
  const BLADE0 = 64; // the blade proper starts past the sleeve
  const STUB_TIP = ROTOR.root + (ROTOR.r - ROTOR.root) * BENCH.span;
  const fullGeo = bladeGeo(BLADE0, ROTOR.r - BLADE0);
  const stubGeo = bladeGeo(BLADE0, STUB_TIP - BLADE0, 42);
  const bladeK = [];
  const HORN = [32, -6, 13]; // in the pitched frame: the horn's tip (the leading-edge side, under the blade's plane)
  for (let i = 0; i < ROTOR.blades; i++) {
    const arm = new THREE.Group();
    arm.rotation.y = (i / ROTOR.blades) * TAU;
    bladeSpin.add(arm);
    const pitchG = new THREE.Group();
    arm.add(pitchG);
    // the sleeve: a fork around the star's arm, closed outboard where the blade bolts on
    for (const s of [-1, 1]) put(blades, pitchG, box(36, 2.6, 15, 0.8), mSleeve, { pos: [44, s * 4.2, 0] });
    put(blades, pitchG, box(9, 11, 17, 1.6), mSleeve, { pos: [60, 0, 0] });
    put(blades, pitchG, box(4, 3, 14, 0.7), mSleeve, { pos: [HORN[0], HORN[1] + 1, HORN[2] / 2 + 1] }); // the pitch horn
    put(blades, pitchG, box(10, 6.5, 30, 1.6), mBlade, { pos: [BLADE0 + 3, 0, -4] }); // the root cuff
    const full = put(blades, pitchG, fullGeo, mBlade, { edgeOpacity: 0.55 });
    const stub = put(blades, pitchG, stubGeo, mStub, { edges: false });
    const pRod = addMesh(blades, unitRod, mSleeve, { edges: false });
    arm.add(pRod);
    bladeK.push({ arm, pitchG, full, stub, rod: pRod });
  }
  const mDisc = discMat();
  const disc = new THREE.Mesh(new THREE.CircleGeometry(ROTOR.r, 160), mDisc);
  disc.rotation.x = -Math.PI / 2;
  disc.position.set(ROTOR.hub[0], ROTOR.hub[1] + 1, ROTOR.hub[2]);
  disc.renderOrder = 5;
  blades.add(disc);

  /* ═══════════════════════════════ THE MAIN GEARBOX (BTP) ═══════════════════════════════ */
  // three quarters and a quarter (x > 0, z > 0: the corner by the freewheel, on the camera's side) that `section` takes
  // away, showing the crown wheel on the mast and the pinion on the shaft. The joints read as the casing's split lines.
  const boxPart = makePart("box");
  const mCase = M(G.dark, "box", { flat: true });
  const mQuad = M(G.dark, "box", { flat: true });
  const [W, H, D] = BTP.size;
  const [BX, BY] = BTP.at;
  addMesh(boxPart, box(W / 2, H, D, 4), mCase, { pos: [BX - W / 4, BY, 0] });
  addMesh(boxPart, box(W / 2, H, D / 2, 4), mCase, { pos: [BX + W / 4, BY, -D / 4] });
  addMesh(boxPart, box(W / 2, H, D / 2, 4), mQuad, { pos: [BX + W / 4, BY, D / 4] });
  for (const z of [-21, -7, 7, 21]) addMesh(boxPart, box(3, H - 10, 2.6, 0.8), mCase, { pos: [BX - W / 2 - 1.2, BY, z] }); // ribs, front face
  for (const x of [-26, -12]) addMesh(boxPart, box(2.6, H - 10, 3, 0.8), mCase, { pos: [x, BY, D / 2 + 1.2] }); //      ribs, left face
  for (const x of [10, 25]) addMesh(boxPart, box(2.6, H - 10, 3, 0.8), mQuad, { pos: [x, BY, D / 2 + 1.2] });
  addMesh(boxPart, box(W - 6, 3, D - 6, 1.2), M(G.steel, "box", { flat: true }), { pos: [BX, BY + H / 2 + 0.5, 0] }); // the top plate
  addMesh(boxPart, alongX(cyl(10, 10, 1, 40)), mCase, { pos: [BX + W / 2 + 4, SHAFT.from[1], 0] }); //    the output nose
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) addMesh(boxPart, box(9, 6, 9, 1.2), mCase, { pos: [BX + sx * 28, BY - H / 2 - 2, sz * 24] }); // the feet
  // inside: the crown wheel (turns with the rotor) and the pinion (with the shaft)
  const inner = new THREE.Group();
  boxPart.add(inner);
  const mGear = M(G.mach, "box");
  const crown = new THREE.Group();
  crown.position.set(0, BY + 7, 0);
  inner.add(crown);
  put(boxPart, crown, ringY(MAST.r + 1, 23, -2.5, 2.5, 0.5, 64), mGear);
  const teeth = [];
  for (let i = 0; i < 28; i++) {
    const a = (i / 28) * TAU;
    teeth.push(new THREE.BoxGeometry(2.2, 3, 3.2).translate(0, -3.5, 0).rotateY(Math.PI / 2 - a).translate(21.5 * Math.cos(a), 0, -21.5 * Math.sin(a)));
  }
  put(boxPart, crown, mergeBoxes(teeth), mGear, { edges: false });
  const pinion = new THREE.Group();
  pinion.position.set(20, SHAFT.from[1], 0);
  inner.add(pinion);
  put(boxPart, pinion, alongX(cyl(8, 7, 0.6, 24)), mGear);
  put(boxPart, pinion, alongX(cyl(SHAFT.r, 18, 0.3, 16)), mGear, { pos: [9, 0, 0], edges: false });
  put(boxPart, inner, cyl(MAST.r, BTP.size[1] - 8, 0.4, 24), mGear, { pos: [0, BY + 2, 0], edges: false });

  /* ═══════════════════════════════ THE SHAFT ═══════════════════════════════ */
  const shaft = makePart("shaft");
  const shaftSpin = new THREE.Group();
  shaftSpin.position.set(0, SHAFT.from[1], 0);
  shaft.add(shaftSpin);
  const mShaft = M(G.mach, null);
  const mLug = M(G.dark, null);
  const sx0 = SHAFT.from[0] + 4, sx1 = FREEWHEEL.at[0] - FREEWHEEL.len / 2 - 6;
  put(shaft, shaftSpin, alongX(cyl(SHAFT.r, sx1 - sx0, 0.3, 24)), mShaft, { pos: [(sx0 + sx1) / 2, 0, 0], edges: false });
  for (const x of [sx0 + 3, sx1 - 1]) {
    put(shaft, shaftSpin, alongX(cyl(7.5, 1.8, 0.4, 36)), M(G.steel, null), { pos: [x, 0, 0] });
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * TAU;
      put(shaft, shaftSpin, box(3.2, 3, 3, 0.5), mLug, { pos: [x, 6.2 * Math.sin(a), 6.2 * Math.cos(a)], edges: false });
    }
  }

  /* ═══════════════════════════════ THE FREEWHEEL (the heart) ═══════════════════════════════ */
  const wheel = makePart("wheel");
  const wheelG = new THREE.Group();
  wheelG.position.set(...FREEWHEEL.at);
  wheel.add(wheelG);
  const HL = FREEWHEEL.len / 2 + 1; //  the housing's half-length
  const RO = 11.5; //                    the outer ring's bore (the rollers' outer track)
  const R_OUT = FREEWHEEL.r + 0.4; //    the outer ring's outside
  const RH = [R_OUT + 0.8, R_OUT + 2.6]; // the housing
  const mHouse = M(G.hero, "wheel");
  const mHouseF = M(G.hero, "wheel");
  const halfTube = (phi0) => {
    const prof = [[RH[0], -HL], [RH[1], -HL], [RH[1], HL], [RH[0], HL], [RH[0], -HL]].map(([r, x]) => new THREE.Vector2(r, x));
    return alongX(new THREE.LatheGeometry(prof, 36, phi0, Math.PI));
  };
  put(wheel, wheelG, halfTube(Math.PI / 2), mHouse, { threshold: 40 }); //  the back half (z < 0): stays
  const houseFront = put(wheel, wheelG, halfTube(-Math.PI / 2), mHouseF, { threshold: 40 }); // the front half: `section` takes it away
  for (const x of [-HL + 1.5, HL - 1.5]) {
    put(wheel, wheelG, new THREE.TorusGeometry(RH[1] + 0.3, 0.9, 10, 64, Math.PI).rotateZ(-Math.PI / 2).rotateY(Math.PI / 2), mHouse, { pos: [x, 0, 0], edges: false });
    put(wheel, wheelG, new THREE.TorusGeometry(RH[1] + 0.3, 0.9, 10, 64, Math.PI).rotateZ(Math.PI / 2).rotateY(Math.PI / 2), mHouseF, { pos: [x, 0, 0], edges: false });
  }
  // the rotor side: the outer ring and its bell to the shaft (the bell goes with `section`)
  const outerSpin = new THREE.Group();
  wheelG.add(outerSpin);
  const mOuter = M(G.light, "wheel", { rough: 0.42 });
  const mBell = M(G.light, "wheel", { rough: 0.42 });
  const mMark = M(G.mark, null, { rough: 0.8, metal: 0 });
  put(wheel, outerSpin, ringX(RO, R_OUT, -FREEWHEEL.len / 2, FREEWHEEL.len / 2, 0.45), mOuter);
  put(wheel, outerSpin, box(0.8, R_OUT - RO + 0.6, 3, 0.2), mMark, { pos: [-FREEWHEEL.len / 2 - 0.25, (RO + R_OUT) / 2, 0], edges: false });
  const bell = put(wheel, outerSpin, latheX([[4.6, -FREEWHEEL.len / 2 - 3], [RO + 0.5, -FREEWHEEL.len / 2 - 3], [RO + 0.5, -FREEWHEEL.len / 2 + 0.2], [4.6, -FREEWHEEL.len / 2 + 0.2]], 64, { bevel: 0.4 }), mBell);
  const bellHub = put(wheel, outerSpin, alongX(cyl(6.5, 4, 0.5, 32)), mBell, { pos: [-FREEWHEEL.len / 2 - 4.5, 0, 0] });
  // the engine side: the cam, ten flat ramps, its stub shaft to the engine; the rollers ride its cage
  const innerSpin = new THREE.Group();
  wheelG.add(innerSpin);
  const NR_ = 10, R_DEEP = 6.6, R_HIGH = 8.5, RAMP = 34, RR = 2.2;
  const camShape = new THREE.Shape();
  for (let k = 0; k < NR_; k++) {
    const a0 = (k * 360) / NR_;
    for (const [a, r] of [[a0, R_DEEP], [a0 + RAMP, R_HIGH]]) {
      const x = r * Math.cos(a * DEG), y = r * Math.sin(a * DEG);
      k === 0 && a === a0 ? camShape.moveTo(x, y) : camShape.lineTo(x, y);
    }
  }
  camShape.closePath();
  const bore = new THREE.Path();
  bore.absarc(0, 0, 3.2, 0, TAU, true);
  camShape.holes.push(bore);
  const mCam = M(G.cam, "wheel", { rough: 0.45 });
  const camLen = FREEWHEEL.len - 2;
  put(wheel, innerSpin, plate(camShape, camLen, { bevel: 0.35, curveSegments: 16 }).translate(0, 0, -camLen / 2).rotateY(Math.PI / 2), mCam, { threshold: 35 });
  put(wheel, innerSpin, box(0.8, 3.4, 2.6, 0.2), mMark, { pos: [-camLen / 2 - 0.25, 4.9, 0], edges: false });
  put(wheel, innerSpin, alongX(cyl(3.2, 22, 0.3, 24)), M(G.mach, "wheel"), { pos: [9, 0, 0], edges: false });
  const mRoller = M(G.white, "wheel", { rough: 0.35 });
  const rollers = [];
  for (let k = 0; k < NR_; k++) rollers.push(put(wheel, innerSpin, alongX(cyl(RR, camLen - 1.5, 0.45, 24)), mRoller, { edges: false }));
  // the light between the rings: an annulus behind the rollers' front ends (it shows in the gaps), veille with `clutch`
  const mGap = glow(BRAND.veille, 0, { double: true });
  const gap = put(wheel, wheelG, new THREE.RingGeometry(R_DEEP + 0.4, RO - 0.1, 64).rotateY(-Math.PI / 2), mGap, { pos: [-2, 0, 0], edges: false });
  const wheelHalo = softGlow(120, BRAND.ink);
  const wheelVeil = softGlow(60, BRAND.veille);
  wheelG.add(wheelHalo, wheelVeil);

  /* ═══════════════════════════════ THE ENGINE ═══════════════════════════════ */
  const engine = makePart("engine");
  const mEng = M(G.dark, "engine");
  const mBand = M(G.steel, "engine");
  const E0 = ENGINE.from[0], EY = ENGINE.from[1], EL = ENGINE.to[0] - ENGINE.from[0], ER = ENGINE.r;
  addMesh(engine, latheX([[0, 0], [9, 0], [12, 2], [12, 13], [16, 15], [21, 18], [ER - 3, 24], [ER - 3, 30], [ER - 0.5, 34], [ER, 44], [ER, 60],
    [ER + 2.5, 66], [ER + 2.5, 86], [ER, 92], [ER - 4, 104], [ER - 6, 116], [ER - 8, EL], [0, EL]], 72, { bevel: 0.8 }).translate(E0, EY, 0), mEng);
  for (const [x, r] of [[30, ER - 0.5], [64, ER + 2.5], [88, ER + 2.5], [104, ER - 4]]) addMesh(engine, alongX(cyl(r + 1, 2.4, 0.5, 64)), mBand, { pos: [E0 + x, EY, 0] });
  addMesh(engine, alongX(cyl(ER - 1, 5, 0.6, 64)), M(G.mid, "engine"), { pos: [E0 + 22, EY, 0] }); // the intake ring
  addMesh(engine, box(20, 9, 22, 2), M(G.mid, "engine", { flat: true }), { pos: [E0 + 16, EY + ER - 2, 0] }); //       the accessory box on top
  for (const x of [40, 100]) addMesh(engine, box(7, 12, 34, 1.2), mEng, { pos: [E0 + x, EY - ER - 3, 0] }); //  the mounts
  // the exhaust: a cone tipped up and aft towards COWL.exhaust, a near-black throat
  const ex = new THREE.Group();
  ex.position.set(ENGINE.to[0] - 2, EY + 4, 0);
  ex.rotation.z = -Math.atan2(COWL.exhaust[0] - ENGINE.to[0], COWL.exhaust[1] - EY);
  engine.add(ex);
  put(engine, ex, lathe([[16, 0], [19, 18], [20.5, 20], [18, 20], [15, 3]], 64, { bevel: 0.5 }), M(G.dark2, "engine", { double: true }));
  put(engine, ex, new THREE.CircleGeometry(15.5, 40).rotateX(-Math.PI / 2).translate(0, 4, 0), steel(0x14181b, { rough: 0.9 }), { edges: false });

  /* ═══════════════════════════════ THE DUAL TACHOMETER ═══════════════════════════════ */
  // unit radius, scaled to GAUGE.panel / GAUGE.bench. Needle angle: 210° at 0 → 60° at 1 (clockwise); green over
  // 0.9–1.06. NR the long one (ink, signal under NR_LOW), N2 the short wide one (dimmer ink). No figure.
  const gauge = makePart("gauge");
  const gaugeG = new THREE.Group();
  gaugeG.rotation.order = "YXZ";
  gauge.add(gaugeG);
  const ang = (v) => (210 - 150 * v) * DEG;
  put(gauge, gaugeG, lathe([[0.9, -0.1], [1.08, -0.1], [1.08, 0.06], [0.96, 0.1], [0.9, 0.1]], 64, { bevel: 0.02 }).rotateX(Math.PI / 2), steel(G.mach, { rough: 0.4 }), { edgeWidth: 1.8 });
  put(gauge, gaugeG, new THREE.CircleGeometry(0.92, 64).translate(0, 0, -0.04), steel(G.face, { rough: 0.85, metal: 0 }), { edges: false });
  put(gauge, gaugeG, new THREE.RingGeometry(0.7, 0.86, 24, 1, ang(1.06), ang(0.9) - ang(1.06)), glow(BRAND.veille, 1.1), { edges: false });
  const tickGeos = [];
  for (let i = 0; i <= 10; i++) tickGeos.push(new THREE.PlaneGeometry(0.13, i % 5 ? 0.035 : 0.05).translate(0.8, 0, 0).rotateZ(ang(i / 10)));
  put(gauge, gaugeG, mergeBoxes(tickGeos), glow(BRAND.ink, 0.55), { pos: [0, 0, -0.03], edges: false });
  const mNR = glow(BRAND.ink, 1.15);
  const mN2 = glow(BRAND.ink, 0.42);
  const n2Needle = put(gauge, gaugeG, new THREE.BoxGeometry(0.74, 0.12, 0.03).translate(0.26, 0, 0.0), mN2, { edges: false });
  const nrNeedle = put(gauge, gaugeG, new THREE.BoxGeometry(1.0, 0.075, 0.03).translate(0.38, 0, 0.04), mNR, { edges: false });
  put(gauge, gaugeG, new THREE.CircleGeometry(0.1, 24).translate(0, 0, 0.07), steel(G.mach), { edges: false });

  /* ═══════════════════════════════ THE ENERGY RING ═══════════════════════════════ */
  const ring = makePart("ring");
  const mRing = arcMat(BRAND.veille);
  mRing.uniforms.uMode.value = 1;
  mRing.uniforms.uSoft.value = 0.06;
  const ringMesh = new THREE.Mesh(new THREE.TorusGeometry(ROTOR.r + 18, 7, 12, 240), mRing);
  ringMesh.rotation.x = -Math.PI / 2;
  ringMesh.position.set(...ROTOR.hub);
  ringMesh.renderOrder = 7;
  ring.add(ringMesh);

  root.add(lever, ghost, linkage, mast, swash, head, blades, boxPart, shaft, wheel, engine, gauge, ring);
  const parts = { lever, linkage, swash, head, blades, mast, box: boxPart, shaft, wheel, engine, gauge, ghost, ring };

  // THE EXPLODED VIEW, in one vertical frame seen from VIEW.exploded (az −38: +z and −x come toward the camera):
  // the head and the blades highest, the swashplate under them, the mast, the gearbox stays, the freewheel out toward
  // the camera and a little up, the shaft half-way, the engine back, the lever and its linkage forward and out.
  const EXPLODE = [
    [head, 0, 90, 0, 0.0, 0.6], [blades, 0, 90, 0, 0.0, 0.6], [ring, 0, 90, 0, 0.0, 0.6],
    [mast, 0, 30, 0, 0.1, 0.7],
    [shaft, 4, 16, 34, 0.2, 0.8], [wheel, -6, 42, 72, 0.2, 0.85],
    [engine, 50, 0, 0, 0.15, 0.75],
    [lever, -22, 0, 45, 0.25, 0.9], [ghost, -22, 0, 45, 0.25, 0.9], [linkage, -10, 0, 22, 0.25, 0.9],
  ];
  const SWASH_LIFT = [55, 0.05, 0.65];

  const A = {
    grip: anchor(leverArm, -(tubeLen + LEVER.grip / 2), 0, 0),
    lever: anchor(leverArm, -LEVER.len / 2, 0, 0),
    swash: anchor(swash, 0, 5, 0),
    head: anchor(headSpin, 0, 0, 0),
    tip: anchor(bladeK[0].arm, ROTOR.r, 0, 0),
    box: anchor(boxPart, ...BTP.at),
    wheel: anchor(wheelG, 0, 0, 0),
    engine: anchor(engine, E0 + EL / 2, EY, 0),
    gauge: anchor(gaugeG, 0, 0, 0),
    centre: anchor(root, ...SYSTEM.centre),
  };

  const tagLit = { lever: 0, blades: 0, box: 0, wheel: 0, engine: 0 };
  const FREE = 3, WEDGED = 9.6; // the rollers' place on their ramp, degrees from its deep end
  let lastSection = -1;

  return {
    root, A, parts,
    update(P, time, px) {
      const bench = P.bench > 0.5;
      const k = bench ? clamp01(P.explode) : 0;

      /* the lever, its ghost, the arrow */
      const a = lerp(LEVER.down, LEVER.up, clamp01(P.lever));
      leverArm.rotation.z = -a;
      const ag = lerp(LEVER.down, LEVER.up, clamp01(P.ghostAt));
      ghostArm.rotation.z = -ag;
      const gk = clamp01(P.ghost);
      ghost.visible = gk > 0.003;
      mGhost.opacity = 0.42 * gk;
      const span = Math.abs(ag - a);
      const showArrow = gk * clamp01((span - 0.03) / 0.05);
      mArrow.uniforms.uAmount.value = 1.5 * showArrow;
      mHead.opacity = showArrow;
      arrowHead.visible = showArrow > 0.003;
      // polar angle of a lever at angle x: π − x. The arc runs from the lever to the ghost, short of the head.
      const down = ag < a;
      const pa = Math.PI - a, pg = Math.PI - ag;
      const pgEnd = down ? pg - HEAD_ANGLE : pg + HEAD_ANGLE;
      mArrow.uniforms.uA.value = Math.min(pa, pgEnd);
      mArrow.uniforms.uB.value = Math.max(pa, pgEnd);
      headG.rotation.z = -ag;
      arrowHead.rotation.z = down ? Math.PI : 0;
      leverHalo.material.uniforms.uAmount.value = (bench ? 0.09 : 0.06) + 0.08 * clamp01(P.litLever);

      /* the linkage: the push rod from the crank's tip; the servo's piston to the swash */
      stretch(pushRod, LX - 10 * Math.sin(a), LY - 10 * Math.cos(a), LZ, ...L[1], 1.6);
      const sy = lerp(SWASH.y[0], SWASH.y[1], clamp01(P.lever));
      stretch(piston, ...svTop, 0, sy + 2, -SWASH.r - 1.5, 1.5);
      pistonEnd.position.set(0, sy + 2, -SWASH.r - 1.5);

      /* the swashplate and the rotor */
      const turn = -P.rotor * TAU;
      swashSpin.rotation.y = turn;
      headSpin.rotation.y = turn;
      bladeSpin.rotation.y = turn;
      crown.rotation.y = turn;
      const pitch = lerp(ROTOR.pitchDown, ROTOR.pitchUp, clamp01(P.lever)) * PITCH_SHOW * DEG;
      const hornY = HORN[1] * Math.cos(pitch) + HORN[2] * Math.sin(pitch);
      const hornZ = -HORN[1] * Math.sin(pitch) + HORN[2] * Math.cos(pitch);
      const footY = sy + 9.5 - ROTOR.hub[1]; // the turning ring's top, in the hub's frame (explode-free: the rods go with the blades)
      for (const b of bladeK) {
        b.pitchG.rotation.x = -pitch; // positive pitch: the leading edge (+z) up
        b.full.visible = !bench;
        b.stub.visible = bench;
        stretch(b.rod, EAR[0], footY, EAR[1], HORN[0], hornY, hornZ, 1.2);
      }
      A.tip.position.x = bench ? STUB_TIP : ROTOR.r;
      const nr = Math.max(0, P.nr);
      const low = nr < NR_LOW;
      const du = mDisc.uniforms;
      du.uOut.value = bench ? STUB_TIP : ROTOR.r;
      du.uFade.value = bench ? 0.62 : 1;
      du.uColor.value.copy(low ? SIG : INK);
      du.uAmount.value = (bench ? 0.05 : 0.1) * clamp01(nr * 1.1) + (low ? 0.07 : 0);

      /* the drive: shaft and outer ring with the rotor, the cam with the engine (minus the slip) */
      const fw = P.rotor * FW_RATIO;
      outerSpin.rotation.x = -fw * TAU;
      shaftSpin.rotation.x = -fw * TAU;
      pinion.rotation.x = -fw * TAU * 2.3;
      innerSpin.rotation.x = -(fw - P.slip) * TAU;
      const c = clamp01(P.clutch);
      const place = lerp(FREE, WEDGED, c);
      const rc = R_DEEP + (R_HIGH - R_DEEP) * (place / RAMP);
      const rr = rc + RR - (1 - c) * 0.25;
      for (let i = 0; i < NR_; i++) {
        const f = ((i * 360) / NR_ + place) * DEG;
        rollers[i].position.set(0, rr * Math.sin(f), -rr * Math.cos(f)); // the cam's shape (X, Y) → (y = Y, z = −X)
      }
      mRoller.emissive.copy(VEI).multiplyScalar(0.8 * c);
      mRoller.color.setHex(G.steel).lerp(VEI, 0.55 * c); // free: steel grey; wedged: veille
      setGlow(mGap, 1.6 * c);
      gap.visible = c > 0.01;
      const s = clamp01(P.section);
      if (s !== lastSection) {
        lastSection = s;
        for (const m of [mHouseF, mBell, mQuad]) {
          m.opacity = 1 - s;
          const tr = s > 0.001;
          if (m.transparent !== tr) { m.transparent = tr; m.needsUpdate = true; }
          m.depthWrite = s < 0.5;
        }
        houseFront.visible = s < 0.995;
        bell.visible = bellHub.visible = s < 0.995;
        for (const ch of boxPart.children) if (ch.material === mQuad) ch.visible = s < 0.995;
        inner.visible = s > 0.005;
      }
      wheelHalo.material.uniforms.uAmount.value = (bench ? 0.26 : 0.12) * (0.6 + 0.4 * s) + 0.15 * clamp01(P.litWheel);
      wheelVeil.material.uniforms.uAmount.value = 0.4 * c * (0.35 + 0.65 * s);

      /* the gauge: on the panel in the helicopter, big beside the freewheel on the bench */
      const g = bench ? GAUGE_BENCH : GAUGE.panel;
      gaugeG.position.set(...g.at);
      gaugeG.scale.setScalar(g.r);
      if (bench) gaugeG.rotation.set(0, -0.62, 0);
      else gaugeG.rotation.set(-0.35, Math.PI / 2, 0); // facing aft and a little up, to the pilot
      setPartOpacity(gauge, bench ? clamp01(P.gauge) : 1);
      nrNeedle.rotation.z = ang(clamp01(nr));
      n2Needle.rotation.z = ang(clamp01(P.n2));
      setGlow(mNR, 1.15 * (bench ? clamp01(P.gauge) : 1), low ? SIG : INK);

      /* the energy ring: two arcs (front, back) that drain toward their middles */
      ring.visible = P.ring > 0.003;
      mRing.uniforms.uAmount.value = 1.2 * clamp01(P.ring) * (0.45 + 0.55 * clamp01(P.energy));
      mRing.uniforms.uA.value = (Math.PI / 2) * clamp01(P.energy) + 0.04;

      /* the part the voice names glows faintly veille */
      tagLit.lever = clamp01(P.litLever); tagLit.blades = clamp01(P.litBlades); tagLit.box = clamp01(P.litBox);
      tagLit.wheel = clamp01(P.litWheel); tagLit.engine = clamp01(P.litEngine);
      for (let i = 0; i < lits.length; i++) {
        const l = lits[i];
        if (l.mat === mRoller) continue;
        l.mat.emissive.copy(VEI).multiplyScalar(0.045 * tagLit[l.tag]);
      }

      /* the exploded view */
      for (let i = 0; i < EXPLODE.length; i++) {
        const [part, ox, oy, oz, w0, w1] = EXPLODE[i];
        const e = win(k, w0, w1);
        part.position.set(ox * e, oy * e, oz * e);
      }
      swash.position.set(0, sy + SWASH_LIFT[0] * win(k, SWASH_LIFT[1], SWASH_LIFT[2]), 0);
    },
  };
}

/** Merge plain geometries (teeth, ticks) into one, non-indexed. */
function mergeBoxes(geos) {
  const parts = geos.map((g) => (g.index ? g.toNonIndexed() : g));
  const n = parts.reduce((s, g) => s + g.attributes.position.count, 0);
  const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), uv = new Float32Array(n * 2);
  let o = 0;
  for (const g of parts) {
    pos.set(g.attributes.position.array, o * 3);
    nor.set(g.attributes.normal.array, o * 3);
    if (g.attributes.uv) uv.set(g.attributes.uv.array, o * 2);
    o += g.attributes.position.count;
  }
  const out = new THREE.BufferGeometry();
  out.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  out.setAttribute("normal", new THREE.BufferAttribute(nor, 3));
  out.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
  return out;
}
