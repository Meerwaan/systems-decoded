// DOSSIER 055 — Roulette du dentiste : THE CABINET, true scale — the dental chair and you lying in it, the dentist on his
// stool, the delivery unit, all seen like an X-ray; and FULL the one thing of the system that lives here: the pedal (the
// foot control), its tube to the chair and the hose (the cordon) up to the handpiece. A few touches of life (the operating
// lamp, the cuspidor and its suction hoses, the tray, your bib). dressMouth: nothing (see its comment).
//
// Frame (plan.js CAB): origin at the foot of the chair's column; you lie along x, head −x, face up; the dentist at +z.
//   dressCabinet() → { group, A, hoseTo(v), update(p, time, px) }
//   hoseTo(v)  called once by world.js: v, a THREE.Vector3 in this frame, the handpiece's hose end in your mouth —
//              the cordon from the unit (CAB.unit) ends there
//   A          pedal foot tube unit chair patient mouth dentist
//   update(p): room 0–1 (the X-ray: chair, you, the dentist, the stool, the unit, the touches) · press 0–1 (the pedal's
//     plate down) · foot 0–1 (the dentist's shoe on the plate; 0 lifted ≈ 8 cm above it, his leg follows) · air 0–2
//     (plan.js: 0 → AIR_SPLIT is this file's stretch — a head of light runs the tube (0 → 0.55 × AIR_SPLIT) then the cordon;
//     between AIR_SPLIT and 1 both are full and their dashes run; 1 → 1 + AIR_SPLIT the tail leaves the pedal and the
//     trace empties the same way) · calm 0–1 (you: 0 your fists clenched on the front of the armrests, your feet flexed;
//     1 your hands laid back on them, your feet fallen open) · mood 0–1 if world.js passes it (the pedal's pool, veille → signal)
//   dressMouth() → { group, update(p, time, px) } — empty, on purpose.
//
// How it is lit: the pedal is the only solid thing on the floor, on a small pool of veille; the tube and the cordon are
// mid-grey solids that the air lights from inside (an additive sleeve: a hot head while it travels, dashes that run).
// The pedal's shoe is the VACMA's (021/model.js, shoeUpper/shoeSole, recopied): every foot in the room wears it.
import * as THREE from "three";
import { mergeVertices } from "three/addons/utils/BufferGeometryUtils.js";
import { LineSegments2 } from "three/addons/lines/LineSegments2.js";
import { LineSegmentsGeometry } from "three/addons/lines/LineSegmentsGeometry.js";
import { BRAND } from "@kit/brand.js";
import { glass, asShell, solid, lineMat, box, cyl, lathe, mergeGeometries, anchor } from "@kit/build3d.js";
import { makeSurface, makePool } from "@kit/atmo.js";
import { makeFigure } from "@kit/figure.js";
import { makeDresser } from "@kit/details.js";
import { CAB, AIR_SPLIT, HAND_CAB, PIECE, MAQ } from "./plan.js";

const clamp01 = (x) => Math.min(1, Math.max(0, x));
const DEG = Math.PI / 180;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const ONE = V(1, 1, 1);
const lerp = (a, b, t) => a + (b - a) * t;
const ramp = (x, a, b) => clamp01((x - a) / (b - a));
const smooth = (u) => u * u * (3 - 2 * u);

/** Draw order of the shells (asShell): a lower order is seen through a higher one. You first, the chair last. */
const ORD = { pedalShoe: 12, you: 18, dentist: 20, chair: 24, gear: 24, dress: 26 };
/** The air's stretch here: the tube is the first 55 % of it (plan.js CAB.tube), the cordon the rest. */
const TUBE_END = AIR_SPLIT * 0.55;

/* ─────────────────────────────────────────────────────────── small helpers */

/** Position and normal only: every baked piece carries the same attributes to merge. */
function bare(g) {
  const n = g.index ? g.toNonIndexed() : g;
  const o = new THREE.BufferGeometry();
  o.setAttribute("position", n.getAttribute("position"));
  o.setAttribute("normal", n.getAttribute("normal"));
  return o;
}
/** A placement: a position, Euler angles in degrees and their order. */
function at(pos, rot = [0, 0, 0], order = "XYZ") {
  return new THREE.Matrix4().compose(V(...pos), new THREE.Quaternion().setFromEuler(new THREE.Euler(rot[0] * DEG, rot[1] * DEG, rot[2] * DEG, order)), ONE);
}
/** A placement whose local x runs along `ax` and local y along `ay` (made square to it), centred at `pos`. */
function along(pos, ax, ay) {
  const x = ax.clone().normalize();
  const y = ay.clone().addScaledVector(x, -ay.dot(x)).normalize();
  return new THREE.Matrix4().makeBasis(x, y, new THREE.Vector3().crossVectors(x, y)).setPosition(pos);
}
/** world.js's hand: the handpiece's +y onto `axis`, its +x onto `handle`. */
function handQuat(axis, handle) {
  const y = V(...axis).normalize();
  const h = V(...handle);
  const x = h.addScaledVector(y, -h.dot(y)).normalize();
  const z = V().crossVectors(x, y);
  return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z));
}
const curveOf = (pts) => new THREE.CatmullRomCurve3(pts.map((p) => (p.isVector3 ? p.clone() : V(...p))), false, "centripetal");

/**
 * One X-ray shell baked from many pieces: one glass mesh, one family of edge lines. `add` takes a geometry and its
 * placement (a Matrix4); `edge` false for round things, whose rim is their outline. `fade(a)` follows the room.
 */
function glassSet(mat, order, [width, opacity] = [1.8, 0.4]) {
  const geos = [];
  const segs = [];
  let lm = null;
  const set = {
    mat,
    add(geometry, m, edge = true) {
      const g = geometry.clone().applyMatrix4(m);
      if (edge) {
        const e = new THREE.EdgesGeometry(g.userData.edges ?? g, 28).attributes.position;
        for (let i = 0; i < e.count; i++) segs.push(e.getX(i), e.getY(i), e.getZ(i));
      }
      geos.push(bare(g));
      return set;
    },
    tube(pts, r, segments = 32, radial = 10) {
      return set.add(new THREE.TubeGeometry(curveOf(pts), segments, r, radial, false), new THREE.Matrix4(), false);
    },
    line(a, b) {
      segs.push(...a, ...b);
      return set;
    },
    build(parent) {
      const mesh = new THREE.Mesh(geos.length > 1 ? mergeGeometries(geos) : geos[0], mat);
      mesh.frustumCulled = false;
      asShell([mesh], order);
      parent.add(mesh);
      if (segs.length) {
        lm = lineMat(BRAND.ink, width, { opacity });
        const lines = new LineSegments2(new LineSegmentsGeometry().setPositions(segs), lm);
        lines.frustumCulled = false;
        lines.renderOrder = order + 1; // behind the nearest glass of the room, they go: the chair's far edges do not cross you
        parent.add(lines);
      }
      return set;
    },
    fade(a) {
      mat.uniforms.uAmount.value = a;
      if (lm) lm.opacity = opacity * a;
    },
  };
  return set;
}

/* ─────────────────────────────────────────────────────────── the shoe (021's VACMA boot, recopied) */

/** The boot's width (cm) along its length (x from the heel, +2, to the toe, −29). */
const SHOE_W = [[2, 6.2], [-5, 6.6], [-12, 7.4], [-19, 9.4], [-24, 8.8], [-27.5, 6.2], [-29, 3]];
const shoeW = (x) => {
  for (let i = 1; i < SHOE_W.length; i++) {
    const [x0, w0] = SHOE_W[i - 1];
    const [x1, w1] = SHOE_W[i];
    if (x >= x1) return lerp(w0, w1, (x0 - x) / (x0 - x1));
  }
  return SHOE_W[SHOE_W.length - 1][1];
};
function shoeUpper() {
  const prof = [[0, 0.4], [0.7, 2.4], [0.5, 6.0], [-2.4, 6.4], [-6.2, 5.4], [-10.2, 5.3], [-14.5, 4.7], [-19.5, 3.6], [-24, 2.7], [-26.6, 1.9], [-27.4, 0.9], [-26.8, 0.1], [-20, 0], [-8, 0], [-1, 0.05]];
  const shape = new THREE.Shape(prof.map(([x, y]) => new THREE.Vector2(x, y)));
  let g = new THREE.ExtrudeGeometry(shape, { depth: 5, bevelEnabled: true, bevelThickness: 2.2, bevelSize: 1.1, bevelSegments: 5, curveSegments: 10 });
  g.deleteAttribute("normal");
  g.deleteAttribute("uv");
  g = mergeVertices(g, 0.02);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i);
    const y = p.getY(i) + 1.1; // the bevel grows the outline: its foot back on 0
    const z = p.getZ(i) - 2.5;
    const w = shoeW(x) / 9.4;
    const top = 1 - 0.24 * smooth(clamp01(y / 7.5));
    p.setXYZ(i, x, y + 1.1 * smooth(ramp(x, -9, -5)) + 1.0, z * w * top); // on its sole; raised on the heel
  }
  g.computeVertexNormals();
  return g;
}
function shoeSole() {
  const side = [];
  for (let x = 2.2; x >= -29.2; x -= 1.4) side.push([x, (shoeW(x) / 2) * 1.05]);
  const back = side.slice().reverse().map(([x, z]) => [x, -z]);
  const shape = new THREE.Shape([...side, ...back].map(([x, z]) => new THREE.Vector2(x, z)));
  const sole = new THREE.ExtrudeGeometry(shape, { depth: 1.1, bevelEnabled: true, bevelThickness: 0.2, bevelSize: 0.3, bevelSegments: 2, curveSegments: 8 });
  sole.rotateX(-Math.PI / 2);
  sole.translate(0, 0.2, 0);
  const heel = box(8, 1.2, 6.4, 0.3);
  heel.translate(-2, 1.9, 0);
  return { sole, heel };
}
const SHOE_S = 0.92; // a 28 cm shoe
const ANKLE021 = [-4, 8.6]; // where the shin enters the 021 boot (its heel's back at x +2.2, its sole at y 0.2)
/** Heel's back, under the sole, seen from the ankle, in a frame whose toe is +x: what the pedal's shoe pivots on. */
const HEEL_FROM_ANKLE = [-(2.2 - ANKLE021[0]) * SHOE_S, (0.2 - ANKLE021[1]) * SHOE_S];
/** The boot, its ankle at the origin, its toe toward +z, its sole toward −y: what a figure's foot becomes. */
function shoeGeometry() {
  const prep = (g) => {
    g.translate(-ANKLE021[0], -ANKLE021[1], 0);
    g.rotateY(Math.PI / 2); // the 021 toe (−x) → +z
    g.scale(SHOE_S, SHOE_S, SHOE_S);
    return g;
  };
  const { sole, heel } = shoeSole();
  return { upper: prep(shoeUpper()), sole: prep(mergeGeometries([bare(sole), bare(heel)])) };
}
const SHOE = shoeGeometry();
const SOLE_EDGES = new LineSegmentsGeometry().fromEdgesGeometry(new THREE.EdgesGeometry(SHOE.sole, 40));
/** A boot of glass. Seen close, a bare glass boot is one long softbox streak (a white band, not a shoe): it gets a faint
 *  body (`base`), wide rims (low `power`), little softbox, and its sole's outline drawn. */
function makeShoe(k, order) {
  const upperGlass = glass(BRAND.ink, { base: 0.02 * k, rim: 0.55 * k, power: 1.9, edge: 0.6 * k, spec: 0.12 * k, through: 0.22 });
  const soleGlass = glass(BRAND.ink, { base: 0.03 * k, rim: 0.5 * k, power: 2.0, edge: 0.8 * k, spec: 0.08 * k, through: 0.25 });
  const group = new THREE.Group();
  const up = new THREE.Mesh(SHOE.upper, upperGlass);
  const so = new THREE.Mesh(SHOE.sole, soleGlass);
  const soleLine = lineMat(BRAND.ink, 2, { opacity: 0.6 * Math.min(1, k) });
  const outline = new LineSegments2(SOLE_EDGES, soleLine);
  outline.renderOrder = 2;
  group.add(up, so, outline);
  asShell([up, so], order);
  return { group, mats: [upperGlass, soleGlass], lines: [soleLine] };
}

/* ─────────────────────────────────────────────────────────── a head (012's) and a figure of glass (017's, via 022) */

const SKULL = [
  { c: [0, 2.2, -1.5], r: [7.6, 8.5, 9.7] },
  { c: [0, -3.8, 2.0], r: [6.5, 7.4, 6.5], k: 1.8 },
  { c: [0, -8.4, 4.4], r: [2.8, 2.1, 2.3], k: 2.2 },
  { c: [0, 2.6, 6.3], r: [5.9, 1.4, 2.4], k: 1.0 },
  { c: [4.8, -1.6, 3.3], r: [2.0, 1.8, 2.6], k: 2.4 },
  { c: [-4.8, -1.6, 3.3], r: [2.0, 1.8, 2.6], k: 2.4 },
  { c: [0, 0.2, 7.3], r: [0.95, 3.0, 1.55], k: 0.8 },
  { c: [0, -2.7, 8.1], r: [1.3, 1.35, 2.3], k: 1.0 },
  { c: [0, -6.5, 6.5], r: [2.6, 1.1, 1.7], k: 1.8 },
];
let HEAD_GEO = null;
function headGeometry() {
  if (HEAD_GEO) return HEAD_GEO;
  const far = (d, c, r) => {
    const ax = d.x / r[0], ay = d.y / r[1], az = d.z / r[2];
    const bx = c[0] / r[0], by = c[1] / r[1], bz = c[2] / r[2];
    const a = ax * ax + ay * ay + az * az;
    const b = ax * bx + ay * by + az * bz;
    const disc = b * b - a * (bx * bx + by * by + bz * bz - 1);
    return disc > 0 ? Math.max(0, (b + Math.sqrt(disc)) / a) : 0;
  };
  const smax = (a, b, k) => {
    const h = Math.max(k - Math.abs(a - b), 0) / k;
    return Math.max(a, b) + h * h * k * 0.25;
  };
  const ico = new THREE.IcosahedronGeometry(1, 20);
  ico.deleteAttribute("uv");
  ico.deleteAttribute("normal");
  const g = mergeVertices(ico, 1e-5);
  const pos = g.attributes.position;
  const d = V();
  for (let i = 0; i < pos.count; i++) {
    d.fromBufferAttribute(pos, i).normalize();
    let r = far(d, SKULL[0].c, SKULL[0].r);
    for (let j = 1; j < SKULL.length; j++) r = smax(r, far(d, SKULL[j].c, SKULL[j].r), SKULL[j].k);
    pos.setXYZ(i, d.x * r, d.y * r, d.z * r);
  }
  g.computeVertexNormals();
  HEAD_GEO = g;
  return g;
}
const HEADY = 76.5; // the head's centre above the hips, in the trunk's frame
function glassFigure({ order, k, through = 0.2 }) {
  const fig = makeFigure({ shell: true, hands: "real", order, glassK: k, through, skin: BRAND.ink });
  fig.ghost(true);
  const headGeo = headGeometry();
  const head = glass(BRAND.ink, { base: 0.006 * k, rim: 0.5 * k, power: 2.4, edge: 0.42 * k, spec: 0.65 * k, through: 0.06 });
  fig.head.geometry = headGeo;
  fig.head.material = head;
  fig.head.position.set(0, HEADY, 2);
  asShell(fig.head, order);
  for (const layer of fig.head.children) if (layer.userData.shell) layer.geometry = headGeo;
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(4.0, 4.6, 9, 24, 1, true), fig.body);
  neck.position.set(0, HEADY - 12.5, 0.7);
  neck.rotation.x = 10 * DEG;
  neck.scale.z = 0.92;
  fig.torso.add(neck);
  asShell(neck, order);
  // every foot wears the VACMA boot (the figure's own foot is a bare egg)
  const shoes = {};
  for (const s of ["L", "R"]) {
    fig.legs[s].foot.visible = false;
    shoes[s] = makeShoe(k * 0.9, order);
    fig.group.add(shoes[s].group);
  }
  /** The boots onto the feet the figure has just placed (call after `leg`). */
  const shod = () => {
    for (const s of ["L", "R"]) {
      shoes[s].group.position.copy(fig.legs[s].ankle);
      shoes[s].group.quaternion.copy(fig.legs[s].foot.quaternion);
    }
  };
  const mats = [fig.body, head, ...shoes.L.mats, ...shoes.R.mats];
  const lines = [...shoes.L.lines, ...shoes.R.lines];
  return { fig, head, shoes, shod, mats, lines };
}

/* ─────────────────────────────────────────────────────────── the air in a hose: a sleeve of light */

/**
 * The light the air makes inside a solid hose, as one additive sleeve around it: lit between `uTail` and `uHead` (0–1 of
 * its length, measured in cm by the tube's own arc length), a hot head while it travels (a long trail behind it), wide
 * dashes in cm that run with the air (≤ 1/13 of their period per frame), brighter where the hose faces the eye (a core).
 */
function airSleeve(curve, r) {
  const len = curve.getLength();
  const mat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    fog: false,
    uniforms: { uColor: { value: new THREE.Color(BRAND.ink) }, uHead: { value: 0 }, uTail: { value: 0 }, uLen: { value: len }, uPhase: { value: 0 }, uK: { value: 1 } },
    vertexShader: /* glsl */ `
      varying float vS; varying float vF;
      void main() {
        vS = uv.x;
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vF = abs(dot(normalize(normalMatrix * normal), normalize(-mv.xyz)));
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor; uniform float uHead, uTail, uLen, uPhase, uK; varying float vS; varying float vF;
      void main() {
        float s = vS * uLen; float h = uHead * uLen; float t = uTail * uLen;
        float on = smoothstep(t - 0.5, t + 2.5, s) * (1.0 - smoothstep(h - 0.6, h + 0.6, s));
        if (uHead <= uTail + 0.0001 || on * uK < 0.002) discard;
        float travel = step(0.0005, uHead) * (1.0 - step(0.9995, uHead));
        float hot = travel * exp(-max(h - s, 0.0) / 9.0);
        float d = fract((s - uPhase) / 7.0);
        float dash = smoothstep(0.0, 0.1, d) * (1.0 - smoothstep(0.45, 0.55, d));
        float core = clamp(vF, 0.0, 1.0);
        core *= core;
        float light = (0.42 + 0.3 * dash + 1.2 * hot) * (0.3 + 0.7 * core);
        gl_FragColor = vec4(uColor * light * on * uK, 1.0);
      }`,
  });
  const mesh = new THREE.Mesh(new THREE.TubeGeometry(curve, Math.max(24, Math.round(len / 2)), r * 1.18, 10, false), mat);
  mesh.renderOrder = 4;
  mesh.frustumCulled = false;
  return { mesh, mat, len };
}
/** A solid hose along a curve: the tube from the pedal, the cordon to the handpiece. */
function solidHose(curve, r, color) {
  const len = curve.getLength();
  const mesh = new THREE.Mesh(new THREE.TubeGeometry(curve, Math.max(24, Math.round(len / 2)), r, 14, false), solid(color, { rough: 0.55, metal: 0.1, env: 0.7 }));
  mesh.castShadow = true;
  return mesh;
}

/* ─────────────────────────────────────────────────────────── the cabinet */

export function dressCabinet() {
  const group = new THREE.Group();
  group.name = "cabinet";
  const sets = [];
  const tip = V(...HAND_CAB.tip);

  /* ══════ 1 · THE FLOOR: a grid only (an X-ray set has no solid floor), the shadow catcher that grounds the pedal ══════ */
  const floor = makeSurface({ radius: 420, cell: 10, fade: 170, lift: 2 });
  floor.group.children[0].visible = false; // no matt slab: the grid says where the floor is
  group.add(floor.group);

  /* ══════ 2 · YOU, lying: the glass figure, face up, head toward −x, the handpiece's bur on your lower right first molar ══════ */
  const you = glassFigure({ order: ORD.you, k: 1.15, through: 0.2 });
  const yf = you.fig;
  yf.group.name = "cabinet-you";
  const INC = 14 * DEG; // the backrest's slope: your trunk rises 14° toward your head
  const U = V(-Math.cos(INC), Math.sin(INC), 0); // your figure's up → toward your head
  const F = V(Math.sin(INC), Math.cos(INC), 0); // its front → your face, up
  const qYou = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(V().crossVectors(U, F), U, F));
  const qYouInv = qYou.clone().invert();
  yf.group.quaternion.copy(qYou);
  yf.head.rotation.set(-8 * DEG, -20 * DEG, 0, "YXZ"); // turned a little toward the dentist (your right, +z), the chin up
  yf.torso.updateMatrix();
  yf.head.updateMatrix();
  const inHead = (x, y, z) => V(x, y, z).applyMatrix4(yf.head.matrix).applyMatrix4(yf.torso.matrix); // head → figure
  // the lower right first molar, in the head's own frame (its right is −x; the mouth open): it goes where the bur bites
  const molar = inHead(-2.6, -6.8, 2.8);
  yf.group.position.copy(tip).sub(molar.clone().applyQuaternion(qYou));
  yf.group.updateMatrix();
  const youW = (v) => v.clone().applyMatrix4(yf.group.matrix); // figure → cabinet
  const youL = (w) => w.clone().sub(yf.group.position).applyQuaternion(qYouInv); // cabinet → figure
  const dirL = (w) => w.clone().applyQuaternion(qYouInv).normalize(); // a direction, cabinet → figure
  const HIPS = youW(V(0, 90, 0));
  const LIPS = youW(inHead(0, -6.4, 7.6));
  const headBack = youW(inHead(0, 1.5, -11.6));
  group.add(yf.group);

  // the legs: on the contoured leg rest, the knees a little up, the heels down on it (static: only the toes follow calm)
  const SIDE = { L: -1, R: 1 }; // your left is −z
  const ANK = {};
  for (const s of ["L", "R"]) ANK[s] = youL(HIPS.clone().add(V(79, -1.5, SIDE[s] * 9.5)));
  const KNEE_BEND = V(0, 0, 1); // the knees toward your front: up
  const TOE = {
    L: [V(0.06, 0.12, 1).normalize(), V(0.42, -0.5, 0.78).normalize()], // calm 0 flexed, toes up → calm 1 fallen open
    R: [V(-0.06, 0.12, 1).normalize(), V(-0.42, -0.5, 0.78).normalize()],
  };
  const toe = V();
  const poseLegs = (calm) => {
    for (const s of ["L", "R"]) yf.leg(s, ANK[s], KNEE_BEND, toe.lerpVectors(TOE[s][0], TOE[s][1], calm).normalize());
    you.shod();
  };
  poseLegs(0.5);
  const KNEE = youW(yf.legs.L.knee).add(youW(yf.legs.R.knee)).multiplyScalar(0.5);
  const ANKW = youW(yf.legs.L.ankle).add(youW(yf.legs.R.ankle)).multiplyScalar(0.5);

  // the arms: the hands on the armrests — calm 0 the fists shut on their front ends, calm 1 laid back, open
  const ARM_Y = HIPS.y + 1.5; // the armrests' bar (its axis)
  const ARM_Z = 31;
  const HANDS = {};
  for (const s of ["L", "R"]) {
    const side = SIDE[s];
    HANDS[s] = {
      p0: youL(V(HIPS.x + 1, ARM_Y + 0.6, side * ARM_Z)),
      p1: youL(V(HIPS.x - 9, ARM_Y + 0.6, side * (ARM_Z - 0.5))),
      p: V(),
      axis: dirL(V(1, 0, 0)),
      opts: { palm: dirL(V(0, -1, 0)), dir: dirL(V(0, -0.35, side)), bend: dirL(V(0.25, -0.5, side)), k: 1, bar: 2.4 },
    };
  }
  const poseHands = (calm) => {
    for (const s of ["L", "R"]) {
      const h = HANDS[s];
      h.p.lerpVectors(h.p0, h.p1, calm);
      h.opts.k = lerp(1, 0.12, calm);
      yf.hold(s, h.p, h.axis, h.opts);
    }
  };
  poseHands(0.5);
  let calmWas = -1;

  // TOUCH · your bib (the paper towel on its chain): you are a patient in a session, read without a word
  const bibMat = glass(BRAND.ink, { base: 0.002, rim: 0.14, power: 2.6, edge: 0.3, through: 0.12 });
  const bibGeo = new THREE.PlaneGeometry(31, 24, 12, 8);
  {
    const pp = bibGeo.attributes.position;
    for (let i = 0; i < pp.count; i++) pp.setZ(i, -0.011 * pp.getX(i) ** 2 - 0.004 * pp.getY(i) ** 2); // it lies on the chest's curve
    bibGeo.computeVertexNormals();
  }
  const bib = new THREE.Mesh(bibGeo, bibMat);
  bib.position.set(0, 127, 12.4);
  bib.rotation.x = -8 * DEG;
  yf.group.add(bib);
  asShell([bib], ORD.you + 1);
  const bibLine = lineMat(BRAND.ink, 1.8, { opacity: 0.32 });
  const chain = new LineSegments2(
    new LineSegmentsGeometry().setPositions([-14, 138, 11, -7, 147.5, 4.5, -7, 147.5, 4.5, 0, 149.5, 2.5, 0, 149.5, 2.5, 7, 147.5, 4.5, 7, 147.5, 4.5, 14, 138, 11]),
    bibLine,
  );
  chain.renderOrder = ORD.you + 2;
  yf.group.add(chain);

  /* ══════ 3 · THE CHAIR (X-ray), shaped round you: base, column, seat, backrest, headrest, leg rest, armrests ══════ */
  const chairGlass = glass(BRAND.ink, { base: 0, rim: 0.2, power: 2.6, edge: 0.42, spec: 0.22, through: 0.22 });
  const chair = glassSet(chairGlass, ORD.chair, [1.8, 0.42]);
  sets.push(chair);
  // a cushion laid between two points of its top face (x, y), `t` thick, `w` wide (along z)
  const cushion = (a, b, t, w, r = 2.6) => {
    const ax = V(b[0] - a[0], b[1] - a[1], 0);
    const len = ax.length();
    const n = V(-ax.y, ax.x, 0).normalize(); // its top's normal (up)
    if (n.y < 0) n.negate();
    const c = V((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 0).addScaledVector(n, -t / 2);
    chair.add(box(len, t, w, r), along(c, ax, n));
  };
  const seatBack = [HIPS.x - 8, HIPS.y - 9.6];
  const seatFront = [KNEE.x + 1, KNEE.y - 7.6];
  cushion(seatBack, seatFront, 8, 54);
  // the backrest: under your back, along your trunk, the shell under its cushion
  const backA = HIPS.clone().addScaledVector(U, -4).addScaledVector(F, -9.2);
  const backB = HIPS.clone().addScaledVector(U, 60).addScaledVector(F, -10.4);
  cushion([backA.x, backA.y], [backB.x, backB.y], 8, 54);
  const shA = backA.clone().addScaledVector(F, -8.5);
  const shB = backB.clone().addScaledVector(F, -8.5).addScaledVector(U, -6);
  cushion([shA.x, shA.y], [shB.x, shB.y], 3, 46, 1.2);
  // the headrest: under your skull, flatter, narrower; two rails tie it to the backrest
  const hrA = [headBack.x + 13, headBack.y - 1.3];
  const hrB = [headBack.x - 13, headBack.y + 0.6];
  cushion(hrA, hrB, 6.5, 27);
  for (const zz of [-8, 8]) chair.add(box(16, 2.2, 2.2, 0.8), along(V(headBack.x + 16, headBack.y - 8, zz), V(1, -0.32, 0), V(0.32, 1, 0)));
  // the leg rest: from the knees down to past your heels
  const legA = [KNEE.x - 1, KNEE.y - 7.8];
  const legB = [ANKW.x + 17, ANKW.y - 7.4];
  cushion(legA, legB, 7, 50);
  // the body of the chair under the seat, the column, the base plate on the floor
  chair.add(box(56, 7, 32, 2), at([HIPS.x + 22, seatBack[1] - 13, 0], [0, 0, 6]));
  chair.add(box(22, seatBack[1] - 17, 24, 3), at([0, 5 + (seatBack[1] - 17) / 2, 0]));
  chair.add(box(34, 2.6, 30, 1), at([0, 1.3, 0])); // a small foot, not a base plate: seen grazing from the pedal, a wide glass slab is a grey band
  // the armrests: a padded bar each side at your hands, on a post down to the chair's body
  for (const side of [-1, 1]) {
    const zz = side * ARM_Z;
    const x0 = HIPS.x - 30;
    const x1 = HIPS.x + 7;
    chair.add(box(x1 - x0, 4.8, 7, 2.2), at([(x0 + x1) / 2, ARM_Y, zz]));
    chair.add(box(3.4, ARM_Y - seatBack[1] + 6, 3.4, 1), at([HIPS.x - 14, (ARM_Y + seatBack[1] - 8) / 2, side * (ARM_Z - 2)]));
  }
  chair.build(group);

  /* ══════ 4 · THE DENTIST on his stool, at your right (+z): his right hand holds the handpiece, his right foot the pedal ══════ */
  const stoolGlass = glass(BRAND.ink, { base: 0, rim: 0.18, power: 2.6, edge: 0.36, through: 0.2 });
  const stool = glassSet(stoolGlass, ORD.gear, [1.8, 0.36]);
  sets.push(stool);
  const [sx, , sz] = CAB.dentist.stool;
  const seatTop = CAB.dentist.seat;
  stool.add(lathe([[0, -3.5], [19, -3.5], [21, -2], [21.5, 1.2], [20, 3.5], [0, 3.5]], 48, { bevel: 0.8 }), at([sx, seatTop - 3.5, sz]));
  stool.add(cyl(2.8, seatTop - 18, 0.3, 20), at([sx, 9 + (seatTop - 18) / 2 + 2, sz]), false);
  stool.add(cyl(4.2, 8, 0.4, 20), at([sx, seatTop - 11, sz]), false);
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 + 0.4;
    stool.add(box(26, 3, 4.2, 1.2), at([sx + Math.cos(a) * 13, 7, sz + Math.sin(a) * 13], [0, -a / DEG, -6]));
    stool.add(new THREE.SphereGeometry(2.6, 14, 10), at([sx + Math.cos(a) * 27, 2.6, sz + Math.sin(a) * 27]), false);
  }
  stool.build(group);

  const den = glassFigure({ order: ORD.dentist, k: 0.72, through: 0.15 });
  const df = den.fig;
  df.group.name = "cabinet-dentist";
  const PSI = 180 * DEG; // he faces you (−z), beside your head: from the foot end he is seen in profile
  df.group.position.set(sx, seatTop + 9 - df.HIP, sz);
  df.group.rotation.y = PSI;
  df.group.updateMatrix();
  const denInv = df.group.matrix.clone().invert();
  const qDenInv = df.group.quaternion.clone().invert();
  const denL = (w) => w.clone().applyMatrix4(denInv);
  const denDir = (w) => w.clone().applyQuaternion(qDenInv).normalize();
  const denW = (v) => v.clone().applyMatrix4(df.group.matrix);
  df.lean(22, 0, -4);
  df.head.rotation.x = 24 * DEG; // he looks down into your mouth
  // the handpiece, as world.js places it: its handle's axis, the point his fingers hold
  const qh = handQuat(HAND_CAB.axis, HAND_CAB.handle);
  const tilt = PIECE.handle.tilt * DEG;
  const hDir = V(Math.cos(tilt), Math.sin(tilt), 0).applyQuaternion(qh); // along the handle, toward the hose
  const gripAt = V(PIECE.neck.x1 + 30 * Math.cos(tilt), PIECE.neck.y + 30 * Math.sin(tilt), 0).multiplyScalar(1 / MAQ).applyQuaternion(qh).add(tip);
  df.hold("R", denL(gripAt), denDir(hDir), { k: 0.9, bar: PIECE.handle.r / MAQ + 0.15 });
  // his left hand rests on your face's left side (the cheek held open), away from the handpiece
  df.hold("L", denL(LIPS.clone().add(V(-6, 2.5, -2))), denDir(V(0.2, 0, -1)), { k: 0.35, bar: 1.2, palm: denDir(V(0, -1, 0.2)) });
  // his left foot flat on the floor, ahead of him; his right foot goes to the pedal (in update)
  const fwd = V(Math.sin(PSI), 0, Math.cos(PSI));
  const leftHip = denW(V(8, df.HIP, 0));
  df.leg("L", denL(V(leftHip.x, 0, leftHip.z).addScaledVector(fwd, 42).add(V(-2, 7.8, 0))), denDir(V(fwd.x, 0.6, fwd.z)), denDir(fwd));
  den.shod();
  den.shoes.R.group.visible = false; // his right foot wears the pedal's shoe
  const DEN_KNEE_R = denDir(V(fwd.x + 0.5, 0.7, fwd.z + 0.2));
  const DEN_TOE_R = V(0, 0, 1);
  group.add(df.group);
  const denHead = denW(V(0, 0, 0)); // filled below, once the torso has leaned
  df.torso.updateMatrix();
  denHead.copy(denW(df.head.position.clone().applyMatrix4(df.torso.matrix)));

  /* ══════ 5 · THE PEDAL (full, on its pool): a dark round base, a light plate hinged at its back, the dentist's shoe ══════ */
  const pedal = new THREE.Group();
  pedal.name = "cabinet-pedal";
  pedal.position.set(...CAB.pedal);
  // its +x points where the dentist's foot points: from his right hip out to it
  const rightHip = denW(V(-8, df.HIP, 0));
  const PED_YAW = Math.atan2(-(CAB.pedal[2] - rightHip.z), CAB.pedal[0] - rightHip.x);
  pedal.rotation.y = PED_YAW;
  pedal.updateMatrix();
  group.add(pedal);
  const ps = CAB.pedalSize;
  const PR = ps.r; // the plate's radius
  const BASE_H = 3.6;
  const PLATE_T = 2.4;
  const TILT = ps.tilt * DEG;
  const darkMat = solid(0x31363c, { rough: 0.6, metal: 0.3, env: 0.8 });
  const bumperMat = solid(0x24282c, { rough: 0.8, metal: 0 });
  const plateMat = solid(0x9ea5ab, { rough: 0.62, metal: 0.12, env: 0.55 });
  const hingeMat = solid(0x5a6168, { rough: 0.45, metal: 0.4 });
  const pmesh = (geo, mat, pos = [0, 0, 0], rot = [0, 0, 0], parent = pedal) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(...pos);
    m.rotation.set(...rot);
    m.castShadow = true;
    m.receiveShadow = true;
    parent.add(m);
    return m;
  };
  // the base: a low round housing, a rubber bumper at its foot
  pmesh(lathe([[0, 0], [PR + 2.4, 0], [PR + 2.6, 0.6], [PR + 2.2, BASE_H - 0.4], [PR + 1.2, BASE_H], [0, BASE_H]], 72, { bevel: 0.35 }), darkMat);
  pmesh(new THREE.TorusGeometry(PR + 2.5, 0.75, 10, 64), bumperMat, [0, 0.75, 0], [Math.PI / 2, 0, 0]);
  // the plate, on its hinge at the back (−x, under the heel): ribs on its top so the sole holds
  const plate = new THREE.Group();
  plate.position.set(-PR, BASE_H, 0);
  pedal.add(plate);
  const ribs = [[0, 0], [PR, 0], [PR, PLATE_T - 0.5], [PR - 0.5, PLATE_T]];
  for (let i = 0; i < 4; i++) {
    const r0 = PR - 1.8 - i * 2.6;
    ribs.push([r0, PLATE_T], [r0 - 0.35, PLATE_T - 0.45], [r0 - 1.1, PLATE_T - 0.45], [r0 - 1.45, PLATE_T]);
  }
  ribs.push([0, PLATE_T]);
  pmesh(lathe(ribs, 72, { bevel: 0.12 }), plateMat, [PR, 0, 0], [0, 0, 0], plate);
  pmesh(cyl(1.1, PR * 1.1, 0.15, 24), hingeMat, [0, 0.6, 0], [Math.PI / 2, 0, 0], plate);
  // where the tube leaves the base (its −z side), and the tube's first metres to the chair's column
  const port = V(0, 2.2, -(PR + 2.4)).applyMatrix4(pedal.matrix);
  pmesh(cyl(1.6, 4, 0.2, 20), hingeMat, [0, 2.2, -(PR + 3.4)], [Math.PI / 2, 0, 0]);
  // the pool it stands on (veille: the bench's light) — the only solid thing on the floor
  const pool = makePool({ radius: 36, color: BRAND.veille });
  pool.mesh.position.set(CAB.pedal[0], 0.05, CAB.pedal[2]);
  pool.uniforms.uAmount.value = 0.24;
  const VEILLE = new THREE.Color(BRAND.veille);
  const SIGNAL = new THREE.Color(BRAND.signal);
  group.add(pool.mesh);
  // the dentist's right shoe on the plate: its heel on the floor behind the plate, its ball on the ribs
  const pedalShoe = makeShoe(1, ORD.pedalShoe);
  const shoeRig = pedalShoe.group;
  pedal.add(shoeRig);
  const HEEL_X = -PR - 6.5; // where the heel rests (pedal frame)
  const BALL = 19.5 * SHOE_S; // from the heel's back to the ball of the foot
  const HF = [-HEEL_FROM_ANKLE[0], -HEEL_FROM_ANKLE[1]]; // ankle seen from the heel (toe +x)

  /* ══════ 6 · THE UNIT: on its arm from the chair, the instruments in their holders; the tray on top ══════ */
  const gearGlass = glass(BRAND.ink, { base: 0, rim: 0.2, power: 2.6, edge: 0.4, through: 0.2 });
  const gear = glassSet(gearGlass, ORD.gear, [1.8, 0.4]);
  sets.push(gear);
  const [ux, uy, uz] = CAB.unit;
  // the arm, round the tube (the tube runs inside it: X-ray)
  gear.tube([[0, 34, 13], [0, 45, 21.5], [-7, 59, 30], [-14, 68, 37.5], [ux + 1, uy - 3, uz - 1]], 2.8, 40, 12);
  // the console: its front edge (toward the dentist) carries the holders; the hero's holder is at CAB.unit
  const uYaw = -32; // its front faces the dentist
  const uFront = V(Math.cos(uYaw * DEG), 0, -Math.sin(uYaw * DEG)); // along its front edge (the box's local x)
  const uOut = V(-uFront.z, 0, uFront.x); // from its centre toward the dentist… (checked below)
  const toDen = V(sx - ux, 0, sz - uz).normalize();
  if (uOut.dot(toDen) < 0) uOut.negate();
  const uCentre = V(ux, uy + 3, uz).addScaledVector(uOut, -11).addScaledVector(uFront, 9);
  gear.add(box(36, 5, 22, 1.6), at([uCentre.x, uCentre.y, uCentre.z], [0, uYaw, 0]));
  gear.add(box(32, 1.2, 18, 0.5), at([uCentre.x, uCentre.y + 3.4, uCentre.z], [0, uYaw, 0])); // TOUCH · the tray on top
  // the holders, and two more instruments resting in them (an air-water syringe, a slow handpiece), their hoses looping down
  for (let i = 0; i < 3; i++) {
    const h = V(ux, uy, uz).addScaledVector(uFront, i * 8);
    gear.add(box(5, 3, 4, 1), at([h.x, h.y + 0.5, h.z], [0, uYaw, 0]));
    if (i === 0) continue;
    const top = h.clone().add(V(0, 9, 0)).addScaledVector(uOut, -2);
    gear.add(cyl(0.75, 11, 0.2, 14), along(h.clone().addScaledVector(uOut, 1).add(V(0, 5, 0)), V(0, 1, 0).addScaledVector(uOut, 0.35), uFront), false);
    gear.tube([top, h.clone().add(V(0, -6, 0)).addScaledVector(uOut, 4), h.clone().add(V(0, -24, 0)).addScaledVector(uOut, 6 + i), h.clone().add(V(0, -30 - i * 3, 0)).addScaledVector(uOut, 1), h.clone().add(V(0, -18, 0)).addScaledVector(uOut, -7), V(ux, uy - 2, uz).addScaledVector(uOut, -12).addScaledVector(uFront, 4 + i * 5)], 0.6, 44, 8);
  }
  // TOUCH · on the tray: a mirror, a probe, tweezers — the session has begun
  const tray = V(uCentre.x, uCentre.y + 4.3, uCentre.z);
  const lay = (off, len, rot) => gear.add(cyl(0.32, len, 0.1, 10), along(tray.clone().addScaledVector(uFront, off[0]).addScaledVector(uOut, off[1]), uFront.clone().applyAxisAngle(V(0, 1, 0), rot * DEG), V(0, 1, 0)).multiply(at([0, 0, 0], [0, 0, 90])), false);
  lay([-6, -3], 15, 8);
  lay([0, 0], 15, -6);
  lay([6, 2.5], 14, 4);
  gear.add(new THREE.CylinderGeometry(1.2, 1.2, 0.3, 20), at([tray.x + uFront.x * -13, tray.y + 0.3, tray.z + uFront.z * -13 - uOut.z * 3]), false);
  gear.build(group);

  /* ══════ 7 · TOUCHES: the operating lamp, the assistant's side (cuspidor, suction) ══════ */
  const dressGlass = glass(BRAND.ink, { base: 0, rim: 0.15, power: 2.5, edge: 0.3, spec: 0.18, through: 0.16 });
  const dress = glassSet(dressGlass, ORD.dress, [1.8, 0.32]);
  sets.push(dress);
  // TOUCH · the operating lamp (scialytique), from the ceiling over your chest, its dish turned to your mouth — it is what
  // lights the mouth; its heart is a light with a place (no beam: a beam would veil the chair)
  const LAMP = V(-70, 166, 2);
  const aim = tip.clone().sub(LAMP).normalize();
  const lampM = along(LAMP, V(1, 0, 0).addScaledVector(aim, -aim.x).normalize(), aim.clone().negate());
  dress.add(lathe([[0, 0], [9.5, 0.6], [11, 2.6], [11.2, 5.2], [10.2, 6.4], [0, 7]], 48, { bevel: 0.6 }), lampM.clone().multiply(new THREE.Matrix4().makeScale(1.75, 1, 1)));
  dress.add(box(30, 2.4, 2.4, 1), lampM.clone().multiply(at([0, 9, 0])));
  dress.tube([[LAMP.x, LAMP.y + 10, LAMP.z], [LAMP.x + 2, LAMP.y + 24, LAMP.z - 2], [LAMP.x - 6, LAMP.y + 40, LAMP.z - 8], [LAMP.x - 6, 268, LAMP.z - 8]], 1.8, 30, 10);
  const lampHeart = LAMP.clone().addScaledVector(aim, 1.2);
  // TOUCH · the assistant's side (−z, by your chest): the cuspidor and its cup, the two suction hoses in their holders
  const cup = V(-30, 0, -45);
  dress.add(box(8, 64, 8, 2), at([cup.x + 6, 37, cup.z + 8]));
  dress.add(lathe([[0, 0], [5, 0.4], [9.5, 3.2], [11, 7.5], [10.4, 8], [8.8, 4.4], [4, 1.8], [0, 1.6]], 48, { bevel: 0.3 }), at([cup.x, 70, cup.z]), false);
  dress.add(lathe([[0, 0], [3.2, 0], [3.7, 9], [3.3, 9], [2.9, 0.6], [0, 0.6]], 32), at([cup.x + 14, 72, cup.z + 2]), false);
  dress.add(box(9, 1.6, 9, 0.6), at([cup.x + 14, 71, cup.z + 2]));
  dress.tube([[cup.x + 6, 70, cup.z + 8], [cup.x + 8, 84, cup.z + 5], [cup.x + 14, 85, cup.z + 2], [cup.x + 14, 82.5, cup.z + 2]], 0.8, 16, 8);
  dress.add(box(24, 3, 4, 1), at([cup.x + 20, 69, cup.z + 8])); // the suction holders' bar, along the chair, outside your arm
  for (const k of [0, 1]) {
    const hx = cup.x + 16 + k * 7;
    const hz = cup.z + 8;
    dress.add(cyl(1.4, 12, 0.3, 14), at([hx, 74, hz - 1.5], [-18, 0, 0]), false);
    dress.tube([[hx, 68, hz - 3], [hx + 1, 56, hz - 4], [hx + 2 + k * 3, 40 - k * 4, hz - 5], [hx - 4, 37 - k * 3, hz - 3], [cup.x + 8, 30, hz - 1], [cup.x + 6, 10, hz]], 1.1, 40, 10);
  }
  dress.build(group);
  const lamps = makeDresser({ order: ORD.dress, tone: 0.8 });
  lamps.glow({ at: [lampHeart.x, lampHeart.y, lampHeart.z], size: 8, k: 0.85 });
  lamps.done();
  group.add(lamps.group);

  /* ══════ 8 · THE TUBE (pedal → chair → unit) and the CORDON (unit → handpiece): full, the air lights them ══════ */
  const TUBE_R = 1.1;
  const tubePts = [port, port.clone().add(V(0, 0, -6)).setY(2), ...CAB.tube.slice(1).map((p) => V(...p)), V(ux + 1, uy - 2, uz - 1)];
  for (const q of tubePts) if (q.y < 4) q.y = Math.max(q.y, TUBE_R + 0.15); // on the floor, never through it
  const tubeCurve = curveOf(tubePts);
  group.add(solidHose(tubeCurve, TUBE_R, 0x4f575e));
  const tubeAir = airSleeve(tubeCurve, TUBE_R);
  group.add(tubeAir.mesh);
  let hoseAir = null;

  const A = {
    pedal: anchor(pedal, PR * 0.6, BASE_H + 7, 0),
    foot: anchor(shoeRig, 0, 4, 8),
    tube: anchor(group, ...CAB.tube[2]),
    unit: anchor(group, uCentre.x, uCentre.y + 8, uCentre.z),
    chair: anchor(group, HIPS.x + 12, seatBack[1] - 9, 27), // the seat's near flank, under your hips: clear of both figures and of the app's buttons
    patient: anchor(group, ...youW(V(0, 132, 14)).toArray()),
    mouth: anchor(group, ...LIPS.toArray()),
    dentist: anchor(group, denHead.x, denHead.y + 16, denHead.z),
  };

  const ank = V();
  const LAMP_P = { amount: 1, lamp: 1, motes: 0 }; // reused: nothing is allocated in update
  let pedalWas = -1;
  return {
    group,
    A,
    hoseTo(v) {
      // the cordon hangs from its holder, sags over the dentist's thigh and comes up into the handle, continuing it
      const out = (d) => v.clone().addScaledVector(hDir, d);
      const u0 = V(ux, uy, uz);
      const pts = [u0, u0.clone().add(V(0, -12, 0)).addScaledVector(uOut, 4), V((ux + v.x) / 2 + 4, 58, (uz + v.z) / 2 + 12), out(18).add(V(0, -10, 0)), out(6), v.clone()];
      const curve = curveOf(pts);
      group.add(solidHose(curve, 0.95, 0x6b747b));
      hoseAir = airSleeve(curve, 0.95);
      group.add(hoseAir.mesh);
    },
    update(p, time, px) {
      const r = clamp01(p.room ?? 1);
      for (const s of sets) s.fade(r);
      for (const m of you.mats) m.uniforms.uAmount.value = r;
      for (const m of den.mats) m.uniforms.uAmount.value = r;
      for (const l of you.lines) l.opacity = 0.6 * r;
      for (const l of den.lines) l.opacity = 0.6 * 0.72 * r;
      bibMat.uniforms.uAmount.value = r;
      bibLine.opacity = 0.32 * r;
      const seen = r > 0.003;
      yf.group.visible = seen;
      df.group.visible = seen;
      floor.grid.uAmount.value = 0.12 * (0.35 + 0.65 * r);
      LAMP_P.amount = r;
      lamps.update(LAMP_P, time, px);
      // the pool under the pedal follows the mood, like the bench's (held frank by the acts: 0 or 1)
      pool.uniforms.uColor.value.copy(VEILLE).lerp(SIGNAL, clamp01(p.mood ?? 0));

      // you: re-posed only when calm moves (the figure's poses are not free)
      const calm = clamp01(p.calm ?? 1);
      if (Math.abs(calm - calmWas) > 1e-4) {
        calmWas = calm;
        poseLegs(calm);
        poseHands(calm);
      }

      // the pedal: the plate tips down with press; the shoe pivots on its heel, its ball on the ribs; foot 0 lifts it
      const press = clamp01(p.press ?? 0);
      const foot = clamp01(p.foot ?? 1);
      const key = press * 1000 + foot;
      if (key !== pedalWas) {
        pedalWas = key;
        const tau = TILT * (1 - press);
        plate.rotation.z = tau;
        const xBall = HEEL_X + BALL * 0.93;
        const yTop = BASE_H + PLATE_T + (xBall + PR) * Math.tan(tau);
        const bOn = Math.asin(clamp01((yTop - 0.2 * SHOE_S) / BALL));
        const beta = lerp(10 * DEG, bOn, foot);
        const lift = 8 * (1 - foot);
        const cb = Math.cos(beta);
        const sb = Math.sin(beta);
        shoeRig.position.set(HEEL_X + HF[0] * cb - HF[1] * sb, HF[0] * sb + HF[1] * cb + lift, 0);
        shoeRig.rotation.set(0, Math.PI / 2, beta, "ZYX");
        shoeRig.updateMatrix();
        ank.copy(shoeRig.position).applyMatrix4(pedal.matrix).applyMatrix4(denInv);
        df.leg("R", ank, DEN_KNEE_R, DEN_TOE_R);
      }

      // the air: one number from the pedal to the cups; here, the tube then the cordon (plan.js AIR_SPLIT)
      const air = Math.max(0, p.air ?? 0);
      const a = Math.min(air, 1);
      const tail = Math.max(0, air - 1);
      const phase = time * 16; // the dashes run with the air, 16 cm/s: a thirteenth of their period per frame
      const T = tubeAir.mat.uniforms;
      T.uHead.value = clamp01(a / TUBE_END);
      T.uTail.value = clamp01(tail / TUBE_END);
      T.uPhase.value = phase;
      if (hoseAir) {
        const H = hoseAir.mat.uniforms;
        H.uHead.value = clamp01((a - TUBE_END) / (AIR_SPLIT - TUBE_END));
        H.uTail.value = clamp01((tail - TUBE_END) / (AIR_SPLIT - TUBE_END));
        H.uPhase.value = phase - tubeAir.len;
      }
    },
  };
}

/**
 * The mouth's touch: none. The tongue fills the lingual side of bouche.js (GUM.tongue), the buccal side is the camera's;
 * a cotton roll or a saliva ejector would either sit behind the hero molar in the first image or out of every shot.
 * Kept as the API asks, empty.
 */
export function dressMouth() {
  const group = new THREE.Group();
  group.name = "mouth-dress";
  return { group, update() {} };
}
