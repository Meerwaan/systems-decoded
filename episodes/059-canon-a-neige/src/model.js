// DOSSIER 059 — Canon à neige : THE SYSTEM, solid — a fan gun on its tower. Centimetres, y up, in plan.js's frame
// (the tower's foot at the origin, the barrel pointing −x, raised ELEV). The brief: docs/059-decors.md « model.js ».
// Journal: docs/journal/059-model.md.
//
// What it is (a TechnoAlpin / Demaclenko-type fan gun, no make, no logo): a concrete pad and its pit (regard) where the
// water hose and the power cable come up; a steel mast Ø 18 with its control cabinet on the −x face (one veille lamp);
// a slewing ring (tourelle) and a cradle frame on top; on the cradle's two saddles the COWLING (capot, Ø 124, 1.5 m),
// its rear GRILLE, the MOTOR on four struts and the seven-bladed PROPELLER; at the mouth the NOZZLE RING (couronne) in
// THREE ARCS — three ramps, one solenoid valve each, 8 water nozzles per arc —, and on its lower half, outside it, the
// SIX NUCLEATORS (bigger pods) fed with air by the onboard COMPRESSOR (+z side of the cradle); the THREE VALVES on a
// header under the barrel; the PROBE (a radiation shield of stacked cups) on an arm toward +z, its cable to the cabinet.
// Water: the hose → up the mast (+z face) → through the swivel → the header → each valve → its feed → its arc.
//
// buildCanon() → { root, A, update(P, time, px) }
//   root    world.js parents it to the piste's mount or to the bench (both at the origin): never moved by world.js
//   A       anchors (Object3D, they follow the exploded parts): mouth (the ring's centre), ring (its top), nucl (the
//           nucleators' lowest point), valves (the middle valve), fan (the propeller's hub), probe, cabinet, lamp (the
//           cabinet's lamp), compressor, head (the barrel's middle), foot (the tower on the pad)
//   update  sixteen times a frame, no allocation; P plain numbers (world.js hands them over):
//     bench     1 on the bench (the pad, the pit, the hose and the cable hide), 0 on the piste
//     explode   0 assembled → 1 apart: the cowling (and its grille) rises, fan + motor back, the ring (nozzles,
//               nucleators, feeds) forward, the valves down, compressor and probe out toward +z; mast, cradle and
//               cabinet stay. The hoses between moving parts stretch: the water's way stays one line.
//     turns     the fan's cumulative turns (its angle, used while fan < 0.6) · fan 0 stopped, blades sharp → 1 full:
//               the blades melt (0.55 → 0.85) into a soft disc whose seven shadows turn slowly
//     water     0 → 0.5 a veille head climbs the mast (0.03: the hose is full) to the header: valve 0 (middle) is
//               reached a little before 0.5, valves 1 and 2 (the sides) at 0.5 — each coil's ring lights as the
//               water reaches it, if it is open → 1 the water runs down each feed and round each arc, its nozzles
//               lit one by one, each jet growing out as the head passes it
//     valves    1 open → 0 shut, one after the other: valve k (0 bottom arc, 1 the −z arc, 2 the +z arc) shuts while
//               `valves` falls through [(k + 0.5)/3 − 0.16, (k + 0.5)/3]: at 0.5 the +z arc is dark, the two others
//               on. The dark leaves the valve and chases the water to the nozzles; their jets come away
//     nucl      the compressed air: from the compressor along its line, to the block under the ring, up the six
//               flexibles, the nucleators' tips (veille), then their short white jets (they whiten with the water)
//     sense     slow veille pulses from the probe down its cable to the cabinet (0–1)
//     ready     the cabinet's lamp, veille (0–1)
//     litValves litRing litNucl litFan litProbe   the part the voice names glows faintly veille
//   The near jets (from each lit nozzle to ≈ 60 cm out, plan.js NEAR) are drawn HERE: dark glassy water cones, the
//   nucleators' ones white. gerbe.js draws the plume beyond.
import * as THREE from "three";
import { BRAND } from "@kit/brand.js";
import { solid, glow, setGlow, box, cyl, lathe, plate, placed, makePart, addMesh, setPartOpacity } from "@kit/build3d.js";
import { PAD, TOWER, PIVOT, ELEV, FAN, RING, NUCL, VALVES, COMPRESSOR, PROBE, CABINET, HYDRANT, DEG } from "./plan.js";

const TAU = Math.PI * 2;
const VEI = new THREE.Color(BRAND.veille);
const H2 = (BRAND.H / 2).toFixed(1);
const CE = Math.cos(ELEV * DEG);
const SE = Math.sin(ELEV * DEG);
const clamp01 = (x) => Math.min(1, Math.max(0, x));
const smooth = (a, b, x) => {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const easeIO = (u) => (u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2);
// parts leave fast and settle with a little weight (as build3d's explode)
const settle = (u) => easeIO(u) + Math.sin(Math.PI * u) * Math.sin(Math.PI * u) * 0.05 * (u > 0.5 ? 1 : 0.25);

/* ───────────── the barrel's frame ─────────────
   `head` sits at PIVOT, turned −ELEV about z: its local −x is AXIS (toward the mouth), local +y is UPV, z is z.
   A point s along the axis, r off it, θ round it (0 up, 90° toward +z) is L(s, r, θ). */
const L = (s, r = 0, th = 0) => [-s, r * Math.cos(th), r * Math.sin(th)];
const v3 = (p) => new THREE.Vector3(p[0], p[1], p[2]);
/** A lathe / cylinder built along y, laid along the barrel: its y becomes s (local x = −s). */
const axial = (geo) => geo.rotateZ(Math.PI / 2);
/** A torus (XY plane) turned into the barrel's cross-section (YZ): its angle φ becomes θ. */
const TO_YZ = new THREE.Matrix4().set(0, 0, 1, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1);
const ringGeo = (R, tube, arc = TAU, rs = 14, ts = 72) => new THREE.TorusGeometry(R, tube, rs, ts, arc).applyMatrix4(TO_YZ);

/* ───────────── matters: three greys (the tower darkest, the cowling mid, the ring lightest — the hero), metal ≤ 0.5.
   A factory per matter: every part gets its own materials (a part that fades never takes its neighbour along). */
const MAT = {
  tower: () => solid(0x535b62, { rough: 0.5, metal: 0.35 }),
  frame: () => solid(0x5e666d, { rough: 0.46, metal: 0.38 }),
  concrete: () => solid(0x57595b, { rough: 0.92, metal: 0 }),
  cowl: () => solid(0x89939a, { rough: 0.38, metal: 0.4 }),
  band: () => solid(0xa2abb1, { rough: 0.34, metal: 0.42 }),
  plateLight: () => solid(0xc3c9cd, { rough: 0.3, metal: 0.3 }),
  grille: () => solid(0x6d767d, { rough: 0.42, metal: 0.42 }),
  ring: () => solid(0xd5dadd, { rough: 0.26, metal: 0.42 }),
  nozzle: () => solid(0xc3c9cd, { rough: 0.3, metal: 0.45 }),
  nucl: () => solid(0xe3e6e8, { rough: 0.28, metal: 0.34 }),
  dark: () => solid(0x20252a, { rough: 0.72, metal: 0.1 }),
  pipe: () => solid(0x6b747b, { rough: 0.42, metal: 0.4 }),
  hose: () => solid(0x2b3135, { rough: 0.8, metal: 0 }),
  valve: () => solid(0xb4bbc0, { rough: 0.3, metal: 0.45 }),
  coil: () => solid(0x394046, { rough: 0.55, metal: 0.2 }),
  blade: () => solid(0xaeb5ba, { rough: 0.34, metal: 0.4, double: true }),
  hub: () => solid(0xcbd0d3, { rough: 0.28, metal: 0.42 }),
  motor: () => solid(0x4d545a, { rough: 0.5, metal: 0.35 }),
  comp: () => solid(0x636b71, { rough: 0.45, metal: 0.35 }),
  guard: () => solid(0xa3abb1, { rough: 0.35, metal: 0.4 }),
  cup: () => solid(0xdde1e3, { rough: 0.42, metal: 0.08 }),
  cabinet: () => solid(0x7d868d, { rough: 0.42, metal: 0.3 }),
  door: () => solid(0x8e979e, { rough: 0.38, metal: 0.3 }),
};

/* ───────────── light that runs in a pipe ─────────────
   A sheath round a pipe, additive veille. Its coordinate vS (cm from where the flow enters) comes from the uv:
   uv.x along a TubeGeometry or a TorusGeometry, uv.y along a unit cylinder (uAlongY); uRev runs it backwards, uMid
   from the middle out to both ends (a header fed in its middle, an arc fed in its middle).
     uHead  where the water has got (cm): lit behind it, a head of light ON it — it climbs, never switches on
     uTail  where the void has got (a valve shut): dark behind it
     uDash  1: bars of light running downstream (the water moving) · 0: a still glow (the pipe full, nothing flows)
     uPulse 1: instead, slow round pulses on a dark cable (the probe's signal)
   Bars run at most a seventh of their period per frame: they run, they do not strobe. */
const flowMat = ({ len = 1, alongY = false, mid = false, rev = false, period = 18, speed = 60, gain = 1 } = {}) =>
  new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uColor: { value: VEI.clone() }, uTime: { value: 0 }, uLen: { value: len }, uS0: { value: 0 },
      uHead: { value: -100 }, uTail: { value: -100 }, uOn: { value: 0 }, uDash: { value: 1 }, uPulse: { value: 0 },
      uAlongY: { value: alongY ? 1 : 0 }, uMid: { value: mid ? 1 : 0 }, uRev: { value: rev ? 1 : 0 },
      uPeriod: { value: period }, uSpeed: { value: speed }, uGain: { value: gain }, uFront: { value: 0 },
    },
    vertexShader: /* glsl */ `
      uniform float uLen, uAlongY, uMid, uRev;
      varying float vS; varying float vF; varying vec3 vN; varying vec3 vV;
      void main() {
        vF = normal.x;
        float a = mix(uv.x, uv.y, uAlongY);
        a = mix(a, 1.0 - a, uRev);
        vS = mix(a * uLen, abs(a - 0.5) * uLen, uMid);
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vN = normalize(normalMatrix * normal);
        vV = normalize(-mv.xyz);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor; uniform float uTime, uS0, uHead, uTail, uOn, uDash, uPulse, uPeriod, uSpeed, uGain, uFront;
      varying float vS; varying float vF; varying vec3 vN; varying vec3 vV;
      float bars(float x, float duty) {
        float w = clamp(fwidth(x) * 1.5, 0.004, 0.5);
        float q = fract(x);
        float b = smoothstep(0.0, w, q) * (1.0 - smoothstep(duty, duty + w, q));
        return mix(b, duty, smoothstep(0.12, 0.4, w));
      }
      void main() {
        if (uOn < 0.002) discard;
        float body = 0.3 + 0.7 * pow(clamp(dot(normalize(vN), normalize(vV)), 0.0, 1.0), 1.2);
        float lit = smoothstep(uTail - 2.5, uTail + 2.5, vS) * (1.0 - smoothstep(uHead - 2.5, uHead + 2.5, vS));
        float x = (vS + uS0 - uTime * uSpeed) / uPeriod;
        float g = vS - uHead;
        float head = 1.7 * exp(-g * g / 50.0) * step(uTail + 4.0, uHead);
        float flow = lit * (0.17 + 0.27 * mix(0.5, bars(x, 0.5), uDash)) + head;
        float q = fract(x) - 0.5;
        float pulse = 0.05 + 1.6 * exp(-q * q * 130.0);
        float k = uOn * uGain * mix(flow, pulse, uPulse) * mix(1.0, 1.0 - smoothstep(-0.55, 0.3, vF), uFront);
        gl_FragColor = vec4(uColor * min(k, 2.6) * body, 1.0);
      }`,
  });

/** The water just out of a nozzle: a thin glassy cone, dark in its core, its two edges catching the light; it fades
 *  where the plume (gerbe.js) takes over. uFrom / uTo (0 at the nozzle → 1 at the end): the part of the cone that
 *  has water in it — it grows out when the water arrives, comes away when it is cut. */
const waterJetMat = () =>
  new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    uniforms: {
      uCore: { value: new THREE.Color(0x273036) }, uRim: { value: new THREE.Color(0xb1bac0) },
      uFrom: { value: 0 }, uTo: { value: 0 }, uAmt: { value: 1 }, uTime: { value: 0 },
    },
    vertexShader: /* glsl */ `
      varying float vT; varying vec3 vN; varying vec3 vV;
      void main() {
        vT = uv.y;
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vN = normalize(normalMatrix * normal);
        vV = normalize(-mv.xyz);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uCore, uRim; uniform float uFrom, uTo, uAmt, uTime;
      varying float vT; varying vec3 vN; varying vec3 vV;
      void main() {
        float on = smoothstep(uFrom, uFrom + 0.06, vT) * (1.0 - smoothstep(uTo - 0.06, uTo + 0.001, vT));
        float a = uAmt * on;
        if (a < 0.003) discard;
        float rim = pow(clamp(1.0 - abs(dot(normalize(vN), normalize(vV))), 0.0, 1.0), 1.6);
        float thin = 1.0 - smoothstep(0.45, 1.0, vT);
        float band = 0.84 + 0.16 * sin(6.2832 * (vT * 10.0 - uTime * 4.0));
        gl_FragColor = vec4(mix(uCore, uRim, rim), a * thin * (0.16 + 0.42 * rim) * band);
      }`,
  });

/** A nucleator's jet: white (ink), additive — the first grains — bright at the tip, gone in half a metre. */
const nuclJetMat = () =>
  new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    uniforms: { uColor: { value: new THREE.Color(BRAND.ink) }, uFrom: { value: 0 }, uTo: { value: 0 }, uAmt: { value: 1 }, uTime: { value: 0 } },
    vertexShader: /* glsl */ `
      varying float vT; varying vec3 vN; varying vec3 vV;
      void main() {
        vT = uv.y;
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vN = normalize(normalMatrix * normal);
        vV = normalize(-mv.xyz);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor; uniform float uFrom, uTo, uAmt, uTime;
      varying float vT; varying vec3 vN; varying vec3 vV;
      void main() {
        float on = smoothstep(uFrom, uFrom + 0.06, vT) * (1.0 - smoothstep(uTo - 0.06, uTo + 0.001, vT));
        float a = uAmt * on;
        if (a < 0.003) discard;
        float core = pow(clamp(abs(dot(normalize(vN), normalize(vV))), 0.0, 1.0), 1.4);
        float fall = pow(clamp(1.0 - vT, 0.0, 1.0), 1.4);
        float grain = 0.78 + 0.22 * sin(6.2832 * (vT * 7.0 - uTime * 3.0)) * sin(6.2832 * (vT * 3.0 + uTime * 1.3));
        gl_FragColor = vec4(uColor * a * (0.18 + 1.5 * fall) * core * grain, 1.0);
      }`,
  });

/** The fan at full speed: no blade can be drawn turning that fast, so a soft disc, its seven shadows turning slowly. */
const discMat = () =>
  new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    uniforms: { uCol: { value: new THREE.Color(0x7d868c) }, uVei: { value: VEI.clone() }, uAmt: { value: 0 }, uSpin: { value: 0 }, uLit: { value: 0 } },
    vertexShader: /* glsl */ `
      varying vec2 vP;
      void main() { vP = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uCol, uVei; uniform float uAmt, uSpin, uLit;
      varying vec2 vP;
      void main() {
        float r = length(vP); // the ring geometry has no centre vertex: r >= 14, atan is defined
        float a = atan(vP.y, vP.x);
        float lobes = 0.5 + 0.5 * cos(7.0 * (a - uSpin));
        float inner = smoothstep(${FAN.hub.toFixed(1)}, ${(FAN.hub + 2).toFixed(1)}, r);
        float outer = 1.0 - smoothstep(${(FAN.tip - 2.5).toFixed(1)}, ${FAN.tip.toFixed(1)}, r);
        float tipband = smoothstep(30.0, 50.0, r);
        float alpha = uAmt * inner * outer * (0.62 + 0.14 * lobes + 0.1 * tipband);
        if (alpha < 0.003) discard;
        vec3 col = uCol * (0.8 + 0.3 * lobes) + uVei * 0.35 * uLit;
        gl_FragColor = vec4(col, alpha);
      }`,
  });

/** A light seen from anywhere (008's halo): a bright core and a long tail, `uRadius` cm or `uMinPx` pixels. */
const haloMat = () =>
  new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: { uColor: { value: new THREE.Color(0, 0, 0) }, uRadius: { value: 7 }, uMinPx: { value: 9 } },
    vertexShader: /* glsl */ `
      uniform float uRadius, uMinPx; varying vec3 vN; varying vec3 vV;
      void main() {
        vec4 c = modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0);
        float r = max(uRadius, uMinPx * max(1.0, -c.z) / (projectionMatrix[1][1] * ${H2}));
        vec4 mv = modelViewMatrix * vec4(position * r, 1.0);
        vN = normalize(normalMatrix * normal);
        vV = normalize(-mv.xyz);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor; varying vec3 vN; varying vec3 vV;
      void main() {
        float n = clamp(dot(normalize(vN), normalize(vV)), 0.0, 1.0);
        gl_FragColor = vec4(uColor * (0.75 * pow(n, 14.0) + 0.25 * pow(n, 4.0)), 1.0);
      }`,
  });

const UP = new THREE.Vector3(0, 1, 0);
const BARREL_R = 62.2; // the cowling's outer radius where the saddles hold it

export function buildCanon() {
  const root = new THREE.Group();
  root.name = "canon";
  const A = {};
  const flows = []; // every sheath: their clock is set once a call
  const jets = []; //  every jet material: same
  const anchor = (name, parent, p) => {
    const o = new THREE.Object3D();
    o.position.set(p[0], p[1], p[2]);
    parent.add(o);
    A[name] = o;
    return o;
  };
  /** A rigid pipe through points (CatmullRom), its sheath of light if asked. */
  const tube = (part, pts, r, mat, sheath = null, { seg = 48, rs = 12, pad = 0.55 } = {}) => {
    const curve = new THREE.CatmullRomCurve3(pts.map(v3), false, "catmullrom", 0.35);
    const len = curve.getLength();
    const mesh = addMesh(part, new THREE.TubeGeometry(curve, seg, r, rs, false), mat, { edges: false });
    let flow = null;
    if (sheath) {
      flow = flowMat({ ...sheath, len });
      const sm = new THREE.Mesh(new THREE.TubeGeometry(curve, seg, r + pad, rs, false), flow);
      sm.renderOrder = 4;
      part.add(sm);
      flows.push(flow);
    }
    return { mesh, flow, len, curve };
  };
  /** A straight pipe between two moving points: a unit cylinder set from its ends each call (no allocation). */
  const elastic = (parent, r, mat, sheath, pad = 0.55) => {
    const mesh = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 1, 14, 1, false).translate(0, 0.5, 0), mat);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    parent.add(mesh);
    const flow = flowMat({ ...sheath, alongY: true, len: 1 });
    const sm = new THREE.Mesh(new THREE.CylinderGeometry(r + pad, r + pad, 1, 14, 1, true).translate(0, 0.5, 0), flow);
    sm.renderOrder = 4;
    mesh.add(sm);
    flows.push(flow);
    const dir = new THREE.Vector3();
    const seg = {
      mesh, flow, len: 1, rest: 1,
      set(a, b) {
        dir.subVectors(b, a);
        const l = Math.max(0.01, dir.length());
        mesh.position.copy(a);
        mesh.quaternion.setFromUnitVectors(UP, dir.multiplyScalar(1 / l));
        mesh.scale.set(1, l, 1);
        flow.uniforms.uLen.value = l;
        seg.len = l;
      },
    };
    return seg;
  };

  /* ═════════════ the site: the pad, the pit, the hose, the power cable (hidden on the bench) ═════════════ */
  const siteP = makePart("site");
  root.add(siteP);
  addMesh(siteP, box(PAD.w, PAD.h + 18, PAD.d, 1.2), MAT.concrete(), { pos: [0, -(PAD.h + 18) / 2, 0], edgeOpacity: 0.35 });
  const [HX, HY, HZ] = HYDRANT.at;
  {
    const c = MAT.concrete();
    // the pit: a concrete collar flush with the slope, its lid open, leaning
    for (const [w, d, x, z] of [[54, 7, 0, 23.5], [54, 7, 0, -23.5], [7, 40, 23.5, 0], [7, 40, -23.5, 0]]) {
      addMesh(siteP, box(w, 16, d, 0.8), c, { pos: [HX + x, HY + 1, HZ + z], edgeOpacity: 0.4 });
    }
    addMesh(siteP, box(40, 2.5, 40, 0.5), MAT.dark(), { pos: [HX, HY - 4, HZ] , edges: false });
    addMesh(siteP, box(44, 2.4, 44, 0.6), MAT.frame(), { pos: [HX - 22, HY + 22, HZ], rot: [0, 0, 1.25], edgeOpacity: 0.5 });
  }
  const hose = tube(siteP, [[HX, HY - 2, HZ], [HX + 4, HY + 9, HZ - 6], [-79, -7, 66], [-68, 3.6, 57], [-44, 3.6, 40], [-16, 3.6, 22], [-2, 5, 15], [0, 9, 14]], 3.4, MAT.hose(), { period: 18, speed: 60 });
  tube(siteP, [[HX + 3, HY - 2, HZ - 4], [HX + 8, HY + 8, HZ - 10], [-70, 1.6, 44], [-40, 1.6, 14], [-14, 1.8, -4], [-10.2, 8, -6], [-10.2, 74, -6], [-14, 79.5, -9], [-22, 81.5, -10]], 1.4, MAT.hose());

  /* ═════════════ the mast: tower, slewing ring, cradle frame, the riser (static) ═════════════ */
  const mastP = makePart("mast");
  root.add(mastP);
  const tm = MAT.tower();
  const fm = MAT.frame();
  addMesh(mastP, cyl(24, 3, 0.5, 56), fm, { pos: [0, 1.5, 0], edgeOpacity: 0.5 });
  for (let k = 0; k < 8; k++) {
    const a = (k / 8) * TAU + 0.2;
    addMesh(mastP, cyl(1.5, 2.6, 0.25, 12), fm, { pos: [Math.cos(a) * 19.5, 4.2, Math.sin(a) * 19.5], edges: false });
  }
  const gusset = plate([[TOWER.r - 0.5, 0], [21, 0], [TOWER.r - 0.5, 24]], 1.6, { bevel: 0.3 }).translate(0, 0, -0.8);
  for (let k = 0; k < 4; k++) addMesh(mastP, placed(gusset, { pos: [0, 3, 0], rotY: (k + 0.5) * (TAU / 4) }), fm, { edgeOpacity: 0.45 });
  addMesh(mastP, cyl(TOWER.r, 183, 0.4, 48), tm, { pos: [0, 3 + 91.5, 0], edgeOpacity: 0.4 });
  addMesh(mastP, lathe([[0, 186], [16, 186], [16, 190], [22, 190], [22, 199], [24.5, 199], [24.5, 202], [21, 202], [21, 208], [0, 208]], 72, { bevel: 0.5, round: 2 }), fm, { edgeOpacity: 0.45 });
  addMesh(mastP, box(73, 6, 80, 1), fm, { pos: [9.5, 211, 0], edgeOpacity: 0.5 }); // the cradle's frame
  addMesh(mastP, box(42, 5, 30, 1), fm, { pos: [19, 211.5, 53], edgeOpacity: 0.5 }); // the compressor's shelf
  const riser = tube(mastP, [[0, 4, 14], [0, 60, 14], [0, 140, 14], [0, 186, 14], [0, 190, 13]], 3.2, MAT.pipe(), { period: 18, speed: 60 });
  for (const y of [40, 110, 170]) addMesh(mastP, new THREE.TorusGeometry(3.9, 0.7, 8, 20).rotateX(Math.PI / 2), MAT.dark(), { pos: [0, y, 14], edges: false });
  const elbow = tube(mastP, [[-2, 213, 0], [-3, 222, 0], [-6, 226.5, 0], [-9, 227.5, 0]], 3.2, MAT.pipe(), { period: 18, speed: 60 }, { seg: 16 });
  const GAP = 26; // the water inside the swivel: unseen between the riser's top and the elbow

  /* ═════════════ the cabinet on the tower's −x face, its lamp (static) ═════════════ */
  const cabP = makePart("cabinet");
  root.add(cabP);
  const [KX, KY, KZ] = CABINET.at;
  const [KW, KH, KD] = CABINET.size;
  const cm = MAT.cabinet();
  const dk = MAT.dark();
  addMesh(cabP, box(KW, KH, KD, 1.4), cm, { pos: [KX, KY, KZ], edgeOpacity: 0.55 });
  addMesh(cabP, box(1.2, KH - 6, KD - 6, 0.5), MAT.door(), { pos: [KX - KW / 2 - 0.4, KY - 1, KZ - 1], edgeOpacity: 0.6 });
  addMesh(cabP, box(2.2, 9, 2.4, 0.5), dk, { pos: [KX - KW / 2 - 1.6, KY - 4, KZ - 14], edges: false });
  for (const y of [KY + 16, KY - 18]) addMesh(cabP, cyl(1.1, 5, 0.2, 12), dk, { pos: [KX - KW / 2 - 0.9, y, KZ + 16.8], edges: false });
  addMesh(cabP, box(28, 2.2, KD + 6, 0.6), cm, { pos: [KX - 1, KY + KH / 2 + 1.6, KZ], rot: [0, 0, 0.12], edgeOpacity: 0.5 });
  for (const y of [KY - 16, KY + 16]) {
    addMesh(cabP, new THREE.TorusGeometry(TOWER.r + 0.9, 1.0, 8, 36).rotateX(Math.PI / 2), dk, { pos: [0, y, 0], edges: false });
    addMesh(cabP, box(3, 4, 18, 0.4), dk, { pos: [-TOWER.r - 1.4, y, 0], edges: false });
  }
  for (const z of [-10, 0, 10]) addMesh(cabP, cyl(1.6, 3, 0.2, 12), dk, { pos: [KX, KY - KH / 2 - 1.5, KZ + z - 0], edges: false });
  const [LX, LY, LZ] = CABINET.lamp;
  addMesh(cabP, new THREE.TorusGeometry(3.2, 0.8, 10, 28).rotateY(Math.PI / 2), dk, { pos: [LX - 0.4, LY, LZ], edges: false });
  const lampMat = glow(BRAND.veille, 2.4);
  lampMat.userData.finish = false;
  addMesh(cabP, new THREE.SphereGeometry(2.45, 20, 10, 0, TAU, 0, Math.PI / 2).rotateZ(Math.PI / 2), lampMat, { pos: [LX - 0.2, LY, LZ], edges: false });
  const lampHalo = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 12), haloMat());
  lampHalo.position.set(LX - 2.5, LY, LZ);
  lampHalo.renderOrder = 6;
  cabP.add(lampHalo);
  anchor("cabinet", cabP, CABINET.at);
  anchor("lamp", cabP, CABINET.lamp);
  anchor("foot", mastP, [0, 20, 0]);

  /* ═════════════ the head: everything that sits on the cradle, in the barrel's frame ═════════════ */
  const head = new THREE.Group();
  head.position.set(PIVOT[0], PIVOT[1], PIVOT[2]);
  head.rotation.z = -ELEV * DEG; // local −x → AXIS
  root.add(head);
  // the cradle's two saddles (static: they stay on the tower when the cowling rises) and their legs down to the frame
  const cradleP = makePart("cradle");
  head.add(cradleP);
  for (const s of [-62, 12]) {
    addMesh(cradleP, ringGeo(BARREL_R + 1.6, 2.6, 110 * DEG, 10, 28), fm, { pos: [-s, 0, 0], rot: [125 * DEG, 0, 0], edgeOpacity: 0.4 });
    for (const th of [125, 235]) {
      // the saddle's end, in the root's frame: legs stand plumb to the frame top (y 214)
      const [lx, ly, lz] = L(s, BARREL_R + 1.6, th * DEG);
      const x = lx * CE + ly * SE + PIVOT[0];
      const y = -lx * SE + ly * CE + PIVOT[1];
      const h = y - 214;
      addMesh(mastP, box(5, h, 5, 0.6), fm, { pos: [x, 214 + h / 2, lz], edgeOpacity: 0.45 });
    }
  }

  /* ── the cowling (capot) and its rear grille ── */
  const cowlP = makePart("cowl");
  head.add(cowlP);
  const cw = MAT.cowl();
  addMesh(cowlP, axial(lathe([[55, -76], [65, -76], [65, -72], [62.4, -70.5], [62.4, 63], [64, 64], [64, 69], [55, 69], [55, -76]], 128, { bevel: 0.5, round: 2 })), cw, { edgeOpacity: 0.55 });
  const bm = MAT.band();
  for (const s of [-30, 26]) addMesh(cowlP, axial(lathe([[62.2, s - 2.2], [63.3, s - 1.5], [63.3, s + 1.5], [62.2, s + 2.2]], 128, { bevel: 0.3 })), bm, { edgeOpacity: 0.4 });
  for (const s of [-24, 24]) {
    addMesh(cowlP, box(9, 2.4, 6, 0.5), bm, { pos: L(s, 63.2, 0), edges: false });
    addMesh(cowlP, new THREE.TorusGeometry(3.6, 1.0, 10, 24), bm, { pos: L(s, 67.6, 0), edges: false });
  }
  addMesh(cowlP, box(18, 10, 0.7, 0.3), MAT.plateLight(), { pos: L(-6, 62.6, Math.PI / 2), edgeOpacity: 0.6 });
  {
    const gm = MAT.grille();
    const sg = -73.5;
    for (const R of [12, 22, 32, 42, 52]) addMesh(cowlP, ringGeo(R, 0.95, TAU, 8, 72), gm, { pos: L(sg), edges: false });
    addMesh(cowlP, ringGeo(56.6, 1.7, TAU, 10, 96), gm, { pos: L(sg), edges: false });
    const spoke = new THREE.CylinderGeometry(0.8, 0.8, 49, 8); // along y: radial once turned by θ
    for (let k = 0; k < 12; k++) {
      const th = (k / 12) * TAU;
      addMesh(cowlP, spoke, gm, { pos: L(sg, 32, th), rot: [th, 0, 0], edges: false });
    }
    addMesh(cowlP, axial(cyl(8, 2.6, 0.3, 32)), gm, { pos: L(sg), edgeOpacity: 0.5 });
  }
  anchor("head", cowlP, [0, 0, 0]);

  /* ── the fan unit: motor on its struts, hub, spinner, seven blades, the disc they melt into ── */
  const fanP = makePart("fan");
  head.add(fanP);
  const mm = MAT.motor();
  addMesh(fanP, axial(lathe([[0, -66.5], [8, -66.5], [15, -65], [17, -62], [17, -33], [16.5, -31], [10, -30], [9, -28], [0, -28]], 72, { bevel: 0.5, round: 2 })), mm, { edgeOpacity: 0.5 });
  const fin = box(30, 2.6, 1.1, 0.3);
  for (let k = 0; k < 14; k++) {
    const th = (k / 14) * TAU + 0.11;
    addMesh(fanP, fin, mm, { pos: L(-47.5, 18, th), rot: [th, 0, 0], edges: false });
  }
  addMesh(fanP, box(12, 6, 10, 0.8), mm, { pos: L(-50, 20.5, 0), edgeOpacity: 0.5 });
  const strut = box(4, 38, 3, 0.5);
  for (let k = 0; k < 4; k++) {
    const th = (k + 0.5) * (TAU / 4);
    addMesh(fanP, strut, mm, { pos: L(-48, 36, th), rot: [th, 0, 0], edgeOpacity: 0.45 });
  }
  const hm = MAT.hub();
  addMesh(fanP, axial(cyl(FAN.hub, 8, 0.6, 56)), hm, { pos: L(FAN.s), edgeOpacity: 0.5 });
  addMesh(fanP, axial(lathe([[0, -18], [15, -18], [14.2, -14.5], [11.5, -10.5], [6.5, -6.5], [0, -4.5]], 56, { bevel: 0.3 })), hm, { edgeOpacity: 0.4 });
  const rotorP = makePart("rotor");
  rotorP.position.set(...L(FAN.s));
  fanP.add(rotorP);
  const bladeMat = MAT.blade();
  const bladeGeo = plate([[-5.5, FAN.hub], [5.5, FAN.hub], [8.5, 28], [10, 44], [7, FAN.tip - 1], [-9, FAN.tip - 1], [-9.5, 40], [-6.5, 24]], 1.3, { bevel: 0.35 }).translate(0, 0, -0.65).rotateY(58 * DEG);
  for (let k = 0; k < FAN.blades; k++) addMesh(rotorP, bladeGeo, bladeMat, { rot: [(k / FAN.blades) * TAU, 0, 0], edgeOpacity: 0.6 });
  const disc = new THREE.Mesh(new THREE.RingGeometry(FAN.hub - 1, FAN.tip, 84, 1), discMat());
  disc.position.set(...L(FAN.s));
  disc.rotation.y = Math.PI / 2;
  disc.renderOrder = 3;
  fanP.add(disc);
  const DU = disc.material.uniforms;
  anchor("fan", fanP, L(FAN.s));

  /* ── the nozzle ring (couronne): three arcs = three ramps, 8 water nozzles each; the six nucleators outside its
        lower half; the three feeds from the valves; the air block and its flexibles ── */
  const ringP = makePart("ring");
  head.add(ringP);
  const ARCS = [
    { from: 122, span: 116, mode: "mid", feed: 180 }, //  ramp 0: the lower arc (the nucleators' side), fed in its middle
    { from: 242, span: 116, mode: "fwd", feed: 244 }, //  ramp 1: the −z arc, fed at its lower end, runs up to the top
    { from: 2, span: 116, mode: "rev", feed: 116 }, //    ramp 2: the +z arc, same, mirrored
  ];
  const rmLit = [];
  const nozzles = []; // { tip, jet, arc, vs }
  const nozBody = axial(lathe([[0, 0], [2.5, 0], [2.5, 2.2], [1.95, 2.8], [1.95, 5.6], [1.35, 6.2], [0, 6.2]], 24, { bevel: 0.2 }));
  const nozTip = axial(cyl(1.75, 0.5, 0, 16));
  const JET = 62;
  const jetGeo = (r0, r1, len, at) => axial(new THREE.CylinderGeometry(r1, r0, len, 14, 1, true).translate(0, len / 2, 0)).translate(-at, 0, 0);
  const waterJetGeo = jetGeo(1.0, 5.6, JET, 6.4);
  const nozFwd = new THREE.Vector3(-1, 0, 0);
  for (let k = 0; k < 3; k++) {
    const arc = ARCS[k];
    const m = MAT.ring();
    rmLit.push(m);
    const len = RING.r * arc.span * DEG;
    addMesh(ringP, ringGeo(RING.r, RING.tube, arc.span * DEG, 16, 48), m, { pos: L(RING.s), rot: [arc.from * DEG, 0, 0], edges: false });
    arc.len = len;
    arc.max = arc.mode === "mid" ? len / 2 : len;
    arc.flow = flowMat({ len, mid: arc.mode === "mid", rev: arc.mode === "rev", period: 18, speed: 60 });
    arc.flow.uniforms.uFront.value = 1; // only the ring's front face, where the nozzles are: the grey hero stays grey
    arc.flow.uniforms.uGain.value = 1.35; // …and that stripe says which ramp runs
    flows.push(arc.flow);
    const sm = new THREE.Mesh(ringGeo(RING.r, RING.tube + 0.5, arc.span * DEG, 12, 48), arc.flow);
    sm.position.set(...L(RING.s));
    sm.rotation.x = arc.from * DEG;
    sm.renderOrder = 4;
    ringP.add(sm);
    const nm = MAT.nozzle();
    rmLit.push(nm);
    const per = RING.nozzles / RING.ramps;
    for (let j = 0; j < per; j++) {
      const thd = arc.from + (j + 0.5) * (arc.span / per);
      const th = thd * DEG;
      const g = new THREE.Group();
      g.position.set(...L(RING.s + RING.tube, RING.r, th));
      const inward = 5 * DEG;
      g.quaternion.setFromUnitVectors(nozFwd, new THREE.Vector3(-Math.cos(inward), -Math.sin(inward) * Math.cos(th), -Math.sin(inward) * Math.sin(th)));
      ringP.add(g);
      const gp = makePart("noz");
      g.add(gp);
      gp.userData.part = ringP.userData.part; // its materials belong to the ring
      addMesh(gp, nozBody, nm, { edgeOpacity: 0.5 });
      const tip = glow(BRAND.veille, 0.15);
      tip.userData.finish = false;
      addMesh(gp, nozTip, tip, { pos: [-6.3, 0, 0], edges: false });
      const jm = waterJetMat();
      jets.push(jm);
      const jet = new THREE.Mesh(waterJetGeo, jm);
      jet.renderOrder = 5;
      g.add(jet);
      const vs = arc.mode === "mid" ? Math.abs(thd - arc.feed) * DEG * RING.r : arc.mode === "fwd" ? (thd - arc.from) * DEG * RING.r : (arc.from + arc.span - thd) * DEG * RING.r;
      nozzles.push({ tip, jet: jm, arc: k, vs });
    }
  }
  {
    // the couplings between the arcs and the brackets that hold the ring to the cowling's lip
    const m = MAT.ring();
    rmLit.push(m);
    const coup = cyl(5.7, 7, 0.4, 28);
    for (const thd of [0, 120, 240]) addMesh(ringP, coup, m, { pos: L(RING.s, RING.r, thd * DEG), rot: [(thd + 90) * DEG, 0, 0], edgeOpacity: 0.5 });
    const br = box(4.5, 8, 5, 0.5);
    for (let k = 0; k < 6; k++) {
      const th = (30 + 60 * k) * DEG;
      addMesh(ringP, br, MAT.pipe(), { pos: L(69.2, 63.2, th), rot: [th, 0, 0], edges: false });
    }
  }
  // the three rigid feeds (they move with the ring); each starts where its valve's hose (elastic) arrives
  const pm = MAT.pipe();
  const wrap = (sign) => {
    const pts = [[-52, -84, 15 * sign], [-59, -80, 17.5 * sign]];
    for (const thd of [166, 150, 134, 121]) {
      const th = (sign > 0 ? thd : 360 - thd) * DEG;
      pts.push([-64 - (166 - thd) * 0.04, 73 * Math.cos(th), 73 * Math.sin(th)]);
    }
    const th = (sign > 0 ? 117 : 243) * DEG;
    pts.push([-70, 68 * Math.cos(th), 68 * Math.sin(th)]);
    return pts;
  };
  const FEEDPTS = [[[-56, -84, 0], [-62, -81, 0], [-67, -76, 0], [-70, -71.5, 0]], wrap(-1), wrap(1)];
  const feeds = FEEDPTS.map((pts) => tube(ringP, pts, 3, pm, { period: 18, speed: 60 }, { seg: 40 }));
  // the nucleators: six pods on the ring's lower half, outside it, aimed into the air stream
  const nuclMats = [];
  const nucls = []; // { tip, jet, flex }
  const nuclBody = axial(lathe([[0, 0], [3.6, 0], [4.3, 1], [4.3, 9], [3.1, 10.8], [2.2, 13], [1.5, 14], [0, 14]], 28, { bevel: 0.25 }));
  const nuclCollar = axial(cyl(4.6, 2.2, 0.3, 28));
  const nuclTip = axial(cyl(1.25, 0.4, 0, 16));
  const nuclFit = axial(cyl(1.9, 3.4, 0.2, 14));
  const nuclJetGeo = jetGeo(1.3, 6, 50, 14.6);
  const block = MAT.pipe();
  addMesh(ringP, box(8, 7, 26, 0.8), block, { pos: [-66, -90, 0], edgeOpacity: 0.5 });
  for (let j = 0; j < NUCL.count; j++) {
    const thd = NUCL.from + ((j + 0.5) / NUCL.count) * (NUCL.to - NUCL.from);
    const th = thd * DEG;
    const g = new THREE.Group();
    g.position.set(...L(70, 76, th));
    const inward = 9 * DEG;
    g.quaternion.setFromUnitVectors(nozFwd, new THREE.Vector3(-Math.cos(inward), -Math.sin(inward) * Math.cos(th), -Math.sin(inward) * Math.sin(th)));
    ringP.add(g);
    const gp = makePart("nucl");
    gp.userData.part = ringP.userData.part;
    g.add(gp);
    const m = MAT.nucl();
    nuclMats.push(m);
    addMesh(gp, nuclBody, m, { edgeOpacity: 0.5 });
    addMesh(gp, nuclFit, MAT.pipe(), { pos: [1.7, 0, 0], edges: false });
    addMesh(gp, nuclCollar, MAT.dark(), { pos: [-4.5, 0, 0], edges: false });
    const tip = glow(BRAND.veille, 0.15);
    tip.userData.finish = false;
    addMesh(gp, nuclTip, tip, { pos: [-14.2, 0, 0], edges: false });
    const jm = nuclJetMat();
    jets.push(jm);
    const jet = new THREE.Mesh(nuclJetGeo, jm);
    jet.renderOrder = 5;
    g.add(jet);
    // its bracket to the ring, and its air flexible from the block
    addMesh(ringP, box(5, 6, 4, 0.5), MAT.pipe(), { pos: L(73.5, 71.5, th), rot: [th, 0, 0], edges: false });
    const side = thd < 180 ? 1 : -1;
    const tm2 = (thd + 180) / 2;
    const flex = tube(ringP, [[-66, -87, 8 * side], L(66.2, 87, tm2 * DEG), L(66.6, 81, (thd + (180 - thd) * 0.15) * DEG), L(67.4, 76.6, th)], 1.1, MAT.hose(), { period: 10, speed: 40, gain: 0.32 }, { seg: 24, rs: 8, pad: 0.8 });
    nucls.push({ tip, jet: jm, flex });
  }
  // the air line from the compressor (its first metre is elastic, from the compressor's outlet)
  const airLine = tube(ringP, [[12, -46, 55], [-20, -44, 57], [-48, -50, 52], [-58, -66, 40], [-63, -84, 18], [-65, -88.5, 9]], 1.7, MAT.hose(), { period: 10, speed: 40, gain: 0.55 }, { seg: 40, rs: 8, pad: 0.8 });
  anchor("mouth", ringP, L(RING.s));
  anchor("ring", ringP, L(RING.s + RING.tube, RING.r, 0));
  anchor("nucl", ringP, L(77, 76, Math.PI));

  /* ── the solenoid valves on their header, under the barrel ──
     Three slots ALONG the axis, the water entering the header from behind: the rear valve is reached first, then the
     middle one (VALVES.at), then the front one. Valve k (k: the order they shut in, the contract) sits in VSLOT[k]:
     k 0 the front one → the lower arc (straight ahead), k 1 the rear one → the −z arc (its hose runs beside the others
     at z −15), k 2 the middle one → the +z arc (z +15): at `valves` 0.5 the +z arc, the one the camera faces, is dark. */
  const valvesP = makePart("valves");
  head.add(valvesP);
  const VS = -(VALVES.at[0] - PIVOT[0]) * CE + (VALVES.at[1] - PIVOT[1]) * SE; // s of VALVES.at (= 28)
  const VY = (VALVES.at[0] - PIVOT[0]) * SE + (VALVES.at[1] - PIVOT[1]) * CE; //  its r (= −84)
  const VSLOT = [VS + 18, VS - 18, VS];
  const HS0 = VS - 25; // the header: s from 3 to 53, under the valves
  const HLEN = 50;
  const HDY = VY - 8;
  const header = { flow: flowMat({ len: HLEN, alongY: true, period: 18, speed: 60 }) };
  flows.push(header.flow);
  {
    const hp = MAT.pipe();
    addMesh(valvesP, axial(cyl(3.3, HLEN, 0.3, 24)), hp, { pos: L(HS0 + HLEN / 2, HDY), edgeOpacity: 0.4 });
    const hs = new THREE.Mesh(axial(new THREE.CylinderGeometry(3.7, 3.7, HLEN, 16, 1, true)), header.flow);
    hs.position.set(...L(HS0 + HLEN / 2, HDY));
    hs.renderOrder = 4;
    valvesP.add(hs);
    for (const s of [HS0 - 0.6, HS0 + HLEN + 0.6]) addMesh(valvesP, axial(cyl(3.9, 2, 0.3, 24)), hp, { pos: L(s, HDY), edges: false });
    for (const s of [VS - 9, VS + 9]) addMesh(valvesP, box(3, 26.6, 7, 0.4), MAT.frame(), { pos: [-s, HDY + 3.3 + 13.3, 0], edgeOpacity: 0.4 });
  }
  const valveMats = [];
  const coilRings = [];
  const stubs = [];
  for (let k = 0; k < VALVES.count; k++) {
    const s = VSLOT[k];
    const m = MAT.valve();
    valveMats.push(m);
    addMesh(valvesP, box(12, 9, 11, 1.4), m, { pos: [-s, VY, 0], edgeOpacity: 0.55 });
    addMesh(valvesP, cyl(4.4, 10, 0.5, 32), MAT.coil(), { pos: [-s, VY + 10, 0], edgeOpacity: 0.45 });
    const ringMat = glow(BRAND.veille, 0.1);
    ringMat.userData.finish = false;
    coilRings.push(ringMat);
    addMesh(valvesP, new THREE.TorusGeometry(4.6, 0.7, 8, 32).rotateX(Math.PI / 2), ringMat, { pos: [-s, VY + 12.6, 0], edges: false });
    addMesh(valvesP, box(5.5, 3, 5.5, 0.6), MAT.dark(), { pos: [-s, VY + 16.4, 0], edges: false });
    const side = k === 1 ? -1 : k === 2 ? 1 : 0;
    stubs.push(side ? tube(valvesP, [[-s, VY, 4.5 * side], [-s, VY, 11 * side], [-s - 3.5, VY, 15 * side]], 2.6, MAT.pipe(), { period: 18, speed: 60 }, { seg: 12 }) : null);
  }
  anchor("valves", valvesP, [-VS, VY, 0]);

  // the valves' hoses to the feeds (elastic: valves part → ring part, both in the head's frame)
  const feedHoses = [0, 1, 2].map(() => elastic(head, 3, MAT.pipe(), { period: 18, speed: 60 }));
  const FA = [new THREE.Vector3(-VSLOT[0] - 6.5, VY, 0), new THREE.Vector3(-VSLOT[1] - 3.5, VY, -15), new THREE.Vector3(-VSLOT[2] - 3.5, VY, 15)]; // outlets (valves part)
  const FB = FEEDPTS.map((pts) => v3(pts[0])); //                  a feed's inlet (ring part)

  /* ═════════════ the compressor (cradle, +z side) ═════════════ */
  const compP = makePart("compressor");
  root.add(compP);
  const [CX, CY, CZ] = COMPRESSOR.at;
  {
    const m = MAT.comp();
    const g = MAT.guard();
    addMesh(compP, box(40, 28, 34, 2), m, { pos: [CX + 2, CY, CZ], edgeOpacity: 0.55 });
    for (const [x, z] of [[-14, -12], [16, -12], [-14, 12], [16, 12]]) addMesh(compP, box(4, 8, 4, 0.5), MAT.dark(), { pos: [CX + 2 + x, CY - 18, CZ + z], edges: false });
    addMesh(compP, cyl(11, 0.8, 0, 40).rotateX(Math.PI / 2), MAT.dark(), { pos: [CX + 4, CY, CZ + 17.2], edges: false });
    for (const R of [4, 7.5, 11]) addMesh(compP, new THREE.TorusGeometry(R, 0.55, 8, 40), g, { pos: [CX + 4, CY, CZ + 17.8], edges: false });
    for (const a of [0, Math.PI / 2]) addMesh(compP, box(23, 1.1, 0.9, 0.2), g, { pos: [CX + 4, CY, CZ + 17.9], rot: [0, 0, a], edges: false });
    for (let k = 0; k < 6; k++) addMesh(compP, box(2.2, 22, 1.2, 0.3), m, { pos: [CX + 23.1, CY, CZ - 12.5 + 5 * k], edges: false });
    addMesh(compP, cyl(3.4, 1.4, 0.2, 24).rotateX(Math.PI / 2), g, { pos: [CX - 10, CY + 8, CZ + 17.4], edgeOpacity: 0.6 });
    addMesh(compP, cyl(2.4, 5, 0.2, 16).rotateZ(Math.PI / 2), MAT.pipe(), { pos: [CX - 20, CY - 4, CZ - 6], edges: false });
  }
  anchor("compressor", compP, COMPRESSOR.at);
  const airHose = elastic(root, 1.7, MAT.hose(), { period: 10, speed: 40, gain: 0.55 }, 0.8);
  const AA = new THREE.Vector3(CX - 22, CY - 4, CZ - 6); // the compressor's outlet (compressor part)
  const AB = airLine.curve.points[0].clone(); //               the air line's start (ring part, head frame)

  /* ═════════════ the probe on its arm (+z) and its cable to the cabinet ═════════════ */
  const probeP = makePart("probe");
  root.add(probeP);
  const [PX, PY, PZ] = PROBE.at;
  const cupMats = [];
  {
    const cupGeo = lathe([[3.2, 0.7], [PROBE.r + 0.4, -0.75], [PROBE.r + 0.4, -0.2], [3.2, 1.3]], 48, { bevel: 0.15 });
    for (let k = 0; k < 6; k++) {
      const m = MAT.cup();
      cupMats.push(m);
      addMesh(probeP, cupGeo, m, { pos: [PX, PY - PROBE.h / 2 + 1.5 + k * 2.9, PZ], edgeOpacity: 0.55 });
    }
    const m = MAT.cup();
    cupMats.push(m);
    addMesh(probeP, lathe([[0, -0.4], [PROBE.r + 0.6, -0.8], [PROBE.r + 0.6, 0], [0, 2.6]], 48, { bevel: 0.2 }), m, { pos: [PX, PY + PROBE.h / 2 - 0.6, PZ], edgeOpacity: 0.55 });
    addMesh(probeP, cyl(1.3, PROBE.h - 2, 0, 10), MAT.dark(), { pos: [PX, PY, PZ], edges: false });
    const am = MAT.band();
    addMesh(probeP, cyl(1.5, 15, 0.2, 14), am, { pos: [PX, 221.5, 36], edges: false });
    addMesh(probeP, cyl(1.5, 31, 0.2, 14).rotateX(Math.PI / 2), am, { pos: [PX, 229, 51.5], edges: false });
    addMesh(probeP, cyl(1.5, 5, 0.2, 14), am, { pos: [PX, 226.5, PZ], edges: false });
    addMesh(probeP, box(6, 2, 6, 0.4), am, { pos: [PX, 214.6, 36], edges: false });
  }
  anchor("probe", probeP, PROBE.at);
  const probeCable = tube(probeP, [[PX + 2, PY + PROBE.h / 2 + 1, PZ], [PX + 2.2, 231, PZ - 2], [PX + 2.2, 231.4, 40], [PX + 2.2, 217, 35]], 0.9, MAT.hose(), { period: 70, speed: 30 }, { seg: 32, rs: 8, pad: 0.9 });
  const mastCable = tube(mastP, [[PX + 2.2, 213, 34], [-5, 207, 30], [-8, 197, 26], [-12, 184, 14], [-10.8, 176, 6], [-10.8, 150, 6], [-16, KY + KH / 2 + 2.5, 6]], 0.9, MAT.hose(), { period: 70, speed: 30 }, { seg: 48, rs: 8, pad: 0.9 });
  probeCable.flow.uniforms.uPulse.value = 1;
  mastCable.flow.uniforms.uPulse.value = 1;
  mastCable.flow.uniforms.uS0.value = probeCable.len;

  /* ═════════════ the swivel's link to the header (elastic: mast → valves part, across the head's frame) ═════════════ */
  const link = elastic(root, 3.2, MAT.pipe(), { period: 18, speed: 60 });
  const LA = new THREE.Vector3(-9, 227.5, 0);
  const LB = new THREE.Vector3(-HS0 + 2, HDY, 0); // the header's rear end, in the valves part

  /* ═════════════ rest lengths: where the water is, in cm, whatever the explode ═════════════ */
  const tmpA = new THREE.Vector3();
  const tmpB = new THREE.Vector3();
  const toRoot = (v, out) => out.set(v.x * CE + v.y * SE + PIVOT[0], -v.x * SE + v.y * CE + PIVOT[1], v.z + PIVOT[2]);
  link.set(LA, toRoot(LB, tmpB));
  link.rest = link.len;
  feedHoses.forEach((h, k) => {
    h.set(FA[k], FB[k]);
    h.rest = h.len;
  });
  airHose.set(AA, toRoot(AB, tmpB));
  airHose.rest = airHose.len;
  const UP0 = riser.len + GAP + elbow.len + link.rest; //  the header's rear end
  const UPK = VSLOT.map((s) => UP0 + s - HS0); //            where each valve sits along the way
  const UPTOT = UP0 + HLEN;
  const WV = UPK.map((u) => 0.03 + (0.47 * u) / UPTOT); //  the `water` at which each valve is reached
  const ST = stubs.map((st) => (st ? st.len : 0));
  const FL = [0, 1, 2].map((k) => ST[k] + feedHoses[k].rest + feeds[k].len); //       valve → its arc
  const DL = [0, 1, 2].map((k) => FL[k] + ARCS[k].max); //                             valve → last nozzle
  const AIRL = airHose.rest + airLine.len; //               compressor → block
  const FLEXMAX = Math.max(...nucls.map((n) => n.flex.len));

  // the explode: each part, its way out (cm, in its parent's frame) and its window in `explode`
  const OUT = [
    { part: cowlP, to: [8, 104, 0], delay: 0, span: 0.55 },
    { part: fanP, to: [140, 6, 0], delay: 0.12, span: 0.6 },
    { part: ringP, to: [-104, -4, 0], delay: 0.22, span: 0.6 },
    { part: valvesP, to: [-6, -64, 0], delay: 0.3, span: 0.6 },
    { part: compP, to: [14, 30, 92], delay: 0.34, span: 0.6 },
    { part: probeP, to: [-18, -36, 80], delay: 0.4, span: 0.6 },
  ];
  // segment heads/tails, written into the sheaths
  const setFlow = (flow, headCm, tailCm, on, dash) => {
    const u = flow.uniforms;
    u.uHead.value = headCm;
    u.uTail.value = tailCm;
    u.uOn.value = on;
    u.uDash.value = dash;
  };
  // where a path position (cm) falls in an elastic segment: stretched with it
  const inElastic = (seg, pathCm) => (pathCm <= seg.rest ? (pathCm / seg.rest) * seg.len : pathCm - seg.rest + seg.len);
  const OPEN = [0, 0, 0];
  const HEADK = [0, 0, 0];
  const TAILK = [0, 0, 0];

  return {
    root,
    A,
    update(P, time) {
      /* ── the explode ── */
      const e = clamp01(P.explode);
      for (let i = 0; i < OUT.length; i++) {
        const o = OUT[i];
        const k = settle(clamp01((e - o.delay) / o.span));
        o.part.position.set(o.to[0] * k, o.to[1] * k, o.to[2] * k);
      }
      // the hoses between moving parts follow their two ends
      link.set(LA, toRoot(tmpA.copy(LB).add(valvesP.position), tmpB));
      for (let k = 0; k < 3; k++) feedHoses[k].set(tmpA.copy(FA[k]).add(valvesP.position), tmpB.copy(FB[k]).add(ringP.position));
      airHose.set(tmpA.copy(AA).add(compP.position), toRoot(tmpB.copy(AB).add(ringP.position), tmpB));
      siteP.visible = P.bench < 0.5;

      /* ── the fan ── */
      rotorP.rotation.x = -P.turns * TAU;
      setPartOpacity(rotorP, 1 - smooth(0.55, 0.85, P.fan));
      DU.uAmt.value = smooth(0.4, 0.8, P.fan);
      DU.uSpin.value = time * 0.15 * TAU;
      DU.uLit.value = P.litFan;
      bladeMat.emissive.copy(VEI).multiplyScalar(0.32 * P.litFan);

      /* ── the water ── */
      for (let i = 0; i < flows.length; i++) flows[i].uniforms.uTime.value = time;
      for (let i = 0; i < jets.length; i++) jets[i].uniforms.uTime.value = time;
      const w = Math.max(0, P.water);
      let anyOpen = 0;
      for (let k = 0; k < 3; k++) {
        const th = (k + 0.5) / 3;
        OPEN[k] = smooth(th - 0.16, th, P.valves);
        anyOpen = Math.max(anyOpen, OPEN[k]);
      }
      const on = w > 0.0005 ? 1 : 0;
      const hu = w <= 0.03 ? -10 : ((w - 0.03) / 0.47) * UPTOT; // up the mast (cm)
      const dashUp = anyOpen;
      setFlow(hose.flow, (w / 0.03) * (hose.len + 8), -10, on, dashUp);
      setFlow(riser.flow, hu, -10, on, dashUp);
      setFlow(elbow.flow, hu - riser.len - GAP, -10, on, dashUp);
      setFlow(link.flow, inElastic(link, hu - riser.len - GAP - elbow.len), -10, on, dashUp);
      setFlow(header.flow, hu - UP0, -10, on, dashUp);
      for (let k = 0; k < 3; k++) {
        const reached = clamp01((hu - UPK[k]) / 5);
        setGlow(coilRings[k], 0.1 + 1.7 * reached * OPEN[k]);
        valveMats[k].emissive.copy(VEI).multiplyScalar(0.3 * P.litValves);
        // downstream of valve k: the head runs from the valve to the last nozzle while `water` goes WV → 1
        const wf = WV[k] + 0.08; // the feed is crossed in 0.08 of `water`, the arc in the rest
        const dh = w < wf ? ((w - WV[k]) / 0.08) * FL[k] : FL[k] + ((w - wf) / (1 - wf)) * (ARCS[k].max + 12);
        const dt = (1 - OPEN[k]) * (DL[k] + 24) - 12;
        HEADK[k] = dh;
        TAILK[k] = dt;
        const fh = feedHoses[k];
        if (stubs[k]) setFlow(stubs[k].flow, dh, dt, on, OPEN[k]);
        const e0 = dh - ST[k];
        const t0 = dt - ST[k];
        setFlow(fh.flow, inElastic(fh, e0), t0 <= -10 ? -10 : inElastic(fh, t0), on, OPEN[k]);
        setFlow(feeds[k].flow, e0 - fh.rest, t0 - fh.rest, on, OPEN[k]);
        setFlow(ARCS[k].flow, dh - FL[k], dt - FL[k], on, OPEN[k]);
        rmLit[2 * k].emissive.copy(VEI).multiplyScalar(0.26 * P.litRing);
        rmLit[2 * k + 1].emissive.copy(VEI).multiplyScalar(0.26 * P.litRing);
      }
      rmLit[6].emissive.copy(VEI).multiplyScalar(0.26 * P.litRing);
      // the bottom arc's water at its middle: the nucleators' jets whiten with it
      const wet0 = clamp01((HEADK[0] - FL[0]) / 8) * (1 - clamp01((TAILK[0] - FL[0]) / 8));
      for (let i = 0; i < nozzles.length; i++) {
        const n = nozzles[i];
        const ah = HEADK[n.arc] - FL[n.arc] - n.vs;
        const at = TAILK[n.arc] - FL[n.arc] - n.vs;
        const lit = clamp01(ah / 5) * (1 - clamp01((at + 2) / 5));
        setGlow(n.tip, 0.12 + 2.4 * lit);
        const ju = n.jet.uniforms;
        ju.uTo.value = clamp01(ah / 14);
        ju.uFrom.value = clamp01(at / 14);
      }

      /* ── the air ── */
      const ah = P.nucl * (AIRL + FLEXMAX + 12);
      const airOn = P.nucl > 0.0005 ? 1 : 0;
      setFlow(airHose.flow, inElastic(airHose, ah), -10, airOn, 1);
      setFlow(airLine.flow, ah - airHose.rest, -10, airOn, 1);
      for (let j = 0; j < nucls.length; j++) {
        const n = nucls[j];
        const fh = ah - AIRL;
        setFlow(n.flex.flow, fh, -10, airOn, 1);
        const at = fh - n.flex.len;
        setGlow(n.tip, 0.12 + 1.5 * clamp01(at / 5));
        const ju = n.jet.uniforms;
        ju.uFrom.value = 0;
        ju.uTo.value = clamp01(at / 10);
        ju.uAmt.value = 0.3 + 0.7 * wet0;
        nuclMats[j].emissive.copy(VEI).multiplyScalar(0.3 * P.litNucl);
      }

      /* ── the probe, the cabinet ── */
      probeCable.flow.uniforms.uOn.value = P.sense;
      mastCable.flow.uniforms.uOn.value = P.sense;
      for (let i = 0; i < cupMats.length; i++) cupMats[i].emissive.copy(VEI).multiplyScalar(0.3 * P.litProbe);
      setGlow(lampMat, 0.12 + 2.3 * P.ready);
      lampHalo.material.uniforms.uColor.value.copy(VEI).multiplyScalar(0.9 * P.ready);
    },
  };
}

