// DOSSIER 065 — the store. The exit of a supermarket on a December night, seen like an X-ray: a grid for a floor, fine
// ink lines for the walls, the glass doors, the tills, the shelves; the night beyond the doors (the pavement, a street
// lamp, the dark façades across the street). Over the exit, a ceiling spot: its pool on the floor is the halo the bag
// walks through, and what the pool sends back up lights the bag — and the tag under the box — FROM BELOW.
// The people are glass (kit/lib/figure.js): the queue at the tills (paler), the cashier, the guard (a cap: he counts),
// a passer-by, and YOU walking out. Solid, besides the system: the BAG (kraft, light, lit: the hook's subject) with
// its X-ray window, the BOX in it (a gift box, dark, light edges), the hero till's top and its deactivation PAD.
//
// buildMagasin() → { group, A, update(p, time, px) }
//   A       anchors (Object3D): bag (the bag's centre), box (the box's centre), tagMount (under the box, turned over:
//           the tag hangs from it face down), pocket (the bag's side pocket: the other store's tag), receipt, you (your
//           head), guard (his head), crowd (the queue's middle), till (the hero till), pad, door, exit (the passage at
//           bag height)
//   update  sixteen times a frame, nothing allocated. p = { shell, walk, peek, glassBox, receipt, crowd, guard, door,
//           atTill, slide, zap, passer } (docs/065-decors.md → magasin.js)
import * as THREE from "three";
import { LineSegments2 } from "three/addons/lines/LineSegments2.js";
import { LineSegmentsGeometry } from "three/addons/lines/LineSegmentsGeometry.js";
import { BRAND } from "@kit/brand.js";
import { solid, glow, glass, asShell, lineMat, edgesOf, fatLine, box } from "@kit/build3d.js";
import { makeFigure } from "@kit/figure.js";
import {
  GATE, STORE, DOOR, EXITLIGHT, COUNTER, TILLS, HERO_TILL, PAD, TILLBOX0, CASHIER, QUEUE, SHELVES,
  YOU, BAG, BOX, GUARD, PASSER,
} from "./plan.js";
import { dressMagasin } from "./habillage.js";

const INK = new THREE.Color(BRAND.ink);
const WARM = 0xfff1e0; // the colour of the lamps (the studio's key): light, not a fourth hue
const DEG = Math.PI / 180;
const TAU = Math.PI * 2;
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const clamp01 = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);
const smooth = (a, b, x) => {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const v3 = (c) => `vec3(${c.r.toFixed(4)}, ${c.g.toFixed(4)}, ${c.b.toFixed(4)})`;

/* ───────────────────────────── shaders ───────────────────────────── */
const GRID_VS = /* glsl */ `
  varying vec3 vW;
  void main() { vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`;
// a floor drawn as a grid only (an X-ray set has no solid floor); the lines melt before they would alias; under the
// exit light they burn brighter and the pool itself glows faintly between them (a light that has a place)
const GRID_FS = /* glsl */ `
  uniform vec3 uColor; uniform float uAmount, uCell, uFade, uPoolK; uniform vec4 uRect, uPool; varying vec3 vW;
  void main() {
    vec2 g = vW.xz / uCell;
    vec2 fw = max(fwidth(g), vec2(1e-5));
    vec2 d = abs(fract(g - 0.5) - 0.5) / fw;
    vec2 l = (1.0 - smoothstep(0.9, 1.9, d)) * (1.0 - smoothstep(0.06, 0.26, fw));
    float e = smoothstep(uRect.x, uRect.x + uFade, vW.x) * smoothstep(uRect.z, uRect.z - uFade, vW.x)
            * smoothstep(uRect.y, uRect.y + uFade, vW.z) * smoothstep(uRect.w, uRect.w - uFade, vW.z);
    float pd = length(vW.xz - uPool.xy) / max(uPool.z, 1.0);
    float pool = pow(clamp(1.0 - pd, 0.0, 1.0), 1.6);
    float c = max(l.x, l.y) * e * (1.0 + uPoolK * pool) + uPool.w * pool * pool;
    gl_FragColor = vec4(uColor * c * uAmount, 1.0);
  }`;
// a lamp: a bright heart and a long soft tail (billboards, one per lamp); it fades when the lens comes close
const HALO_VS = /* glsl */ `
  attribute vec4 aC; uniform float uNear; varying vec2 vQ; varying float vK;
  void main() {
    vec4 mv = modelViewMatrix * vec4(aC.xyz, 1.0);
    mv.xy += position.xy * aC.w;
    gl_Position = projectionMatrix * mv;
    vQ = position.xy;
    vK = smoothstep(uNear, uNear * 3.0, -mv.z);
  }`;
const HALO_FS = /* glsl */ `
  uniform vec3 uColor; uniform float uAmount; varying vec2 vQ; varying float vK;
  void main() {
    float r = clamp(length(vQ), 0.0, 1.0);
    float a = pow(1.0 - r, 7.0) * 1.1 + pow(1.0 - r, 2.2) * 0.13;
    gl_FragColor = vec4(uColor * a * uAmount * vK, 1.0);
  }`;

/* ───────────────────────────── helpers ───────────────────────────── */
/** Fine ink lines (segments), in pixels, never under 2 px. `done` registers them with the X-ray fade. */
function lineSet(xr) {
  const a = [];
  const seg = (x1, y1, z1, x2, y2, z2) => a.push(x1, y1, z1, x2, y2, z2);
  const poly = (pts, closed = false) => {
    for (let i = 0; i < pts.length - 1; i++) seg(...pts[i], ...pts[i + 1]);
    if (closed) seg(...pts[pts.length - 1], ...pts[0]);
  };
  const boxE = (x0, x1, y0, y1, z0, z1) => {
    for (const y of [y0, y1]) poly([[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]], true);
    for (const [x, z] of [[x0, z0], [x1, z0], [x1, z1], [x0, z1]]) seg(x, y0, z, x, y1, z);
  };
  const rectX = (x, y0, y1, z0, z1) => poly([[x, y0, z0], [x, y1, z0], [x, y1, z1], [x, y0, z1]], true);
  const rectZ = (z, x0, x1, y0, y1) => poly([[x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]], true);
  const done = (width, opacity, color = BRAND.ink, track = true) => {
    const geo = new LineSegmentsGeometry();
    geo.setPositions(a);
    const obj = new LineSegments2(geo, lineMat(color, width, { opacity }));
    obj.renderOrder = 2;
    obj.frustumCulled = false;
    if (track) xr.push({ mat: obj.material, base: opacity, glass: false });
    return obj;
  };
  return { a, seg, poly, boxE, rectX, rectZ, done };
}

function gridPlane(rect, cell, fade, amount, pool = null) {
  const [x0, z0, x1, z1] = rect;
  const geo = new THREE.PlaneGeometry(x1 - x0, z1 - z0).rotateX(-Math.PI / 2).translate((x0 + x1) / 2, 0, (z0 + z1) / 2);
  const mat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: {
      uColor: { value: INK.clone() }, uAmount: { value: amount }, uCell: { value: cell }, uFade: { value: fade },
      uRect: { value: new THREE.Vector4(x0, z0, x1, z1) }, uPoolK: { value: pool ? pool.k : 0 },
      uPool: { value: new THREE.Vector4(pool ? pool.x : 0, pool ? pool.z : 0, pool ? pool.r : 1, pool ? pool.glow : 0) },
    },
    vertexShader: GRID_VS, fragmentShader: GRID_FS,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.y = 0.3;
  mesh.renderOrder = 1;
  return mesh;
}

function haloSet(list, color, near = 0) {
  const geo = new THREE.InstancedBufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3));
  geo.setIndex([0, 1, 2, 0, 2, 3]);
  geo.setAttribute("aC", new THREE.InstancedBufferAttribute(new Float32Array(list.flat()), 4));
  geo.instanceCount = list.length;
  const mat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { uColor: { value: new THREE.Color(color) }, uAmount: { value: 1 }, uNear: { value: near } },
    vertexShader: HALO_VS, fragmentShader: HALO_FS,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.frustumCulled = false;
  mesh.renderOrder = 7;
  return mesh;
}

/** A chamfered box (build3d) moved to its place, with its own fine edges. */
function slab(w, h, d, mat, pos, parent, { r = 0.15, edge = 0.5, width = 1.8 } = {}) {
  const geo = box(w, h, d, r);
  const m = new THREE.Mesh(geo, mat);
  m.position.set(...pos);
  m.castShadow = true;
  m.receiveShadow = true;
  if (edge > 0) {
    const e = edgesOf(geo, { opacity: edge, width });
    m.add(e);
    m.userData.edge = e;
  }
  parent.add(m);
  return m;
}

/** A ring of `n` points (unit radius, horizontal), drawn as a fat line: scale it to its radius. */
function ringLine(width, opacity) {
  const pts = [];
  for (let i = 0; i <= 64; i++) pts.push([Math.cos((i / 64) * TAU), 0, Math.sin((i / 64) * TAU)]);
  const line = fatLine(pts, { width, opacity, additive: true });
  line.frustumCulled = false;
  return line;
}

/* ─────────────────────────── a person walking ───────────────────────────
   The figure faces its own +z. `ph` the phase of the stride (a full cycle is two steps), `amp` half a step (cm):
   the swing foot lifts while it moves forward, the hips drop a little when the legs are apart. */
const tv = new THREE.Vector3();
function stride(fig, ph, amp) {
  const s = Math.sin(ph);
  const c = Math.cos(ph);
  const lift = Math.min(7, amp * 0.24);
  fig.leg("L", tv.set(8.6, 8 + lift * Math.max(0, c), amp * s));
  fig.leg("R", tv.set(-8.6, 8 + lift * Math.max(0, -c), -amp * s));
  fig.group.position.y = -3.4 * s * s * (amp / 30);
  return s;
}
/** The shortest turn from angle a to angle b (radians). */
const turnTo = (a, b) => {
  let d = (b - a) % TAU;
  if (d > Math.PI) d -= TAU;
  if (d < -Math.PI) d += TAU;
  return d;
};

/* ───────────────────────────── the bag ─────────────────────────────
   Its own frame: the floor's centre at the origin, the broad faces looking ±x (17 cm apart), the long side along z
   (34 cm), 36 cm tall; the handles meet 14 cm over the rim, in your hand. The lower part of its −x face and its floor
   are the X-ray window (`peek`): their kraft fades, a bright frame says where the window is. */
const HANDLE = 14; // the handles' apex over the rim
const WIN = { y0: 2.2, y1: 23, z: 13.2 }; // the window in the −x face

function buildBag(xr) {
  const W = BAG.d / 2; // half-width (x)
  const L = BAG.w / 2; // half-length (z)
  const H = BAG.h;
  const T = 0.28; // the paper, thick enough to cast a shadow and hold a bevel
  const bag = new THREE.Group();
  const kraft = solid(0xd8ccb2, { rough: 0.86, double: true, env: 0.7 });
  const kraftDark = solid(0xa89c84, { rough: 0.8, env: 0.6 });
  const pane = solid(0xd8ccb2, { rough: 0.86, double: true, env: 0.7, opacity: 0.999 });
  const floor = solid(0xb7ac95, { rough: 0.86, double: true, env: 0.7, opacity: 0.999 });
  const e = { r: 0.08, edge: 0.32, width: 1.8 };
  // the walls: +x whole; −x around its window; the two gussets (±z)
  slab(T, H, BAG.w, kraft, [W - T / 2, H / 2, 0], bag, e);
  slab(T, H - WIN.y1, BAG.w, kraft, [-W + T / 2, (H + WIN.y1) / 2, 0], bag, e);
  for (const s of [-1, 1]) slab(T, WIN.y1, L - WIN.z, kraft, [-W + T / 2, WIN.y1 / 2, s * (L + WIN.z) / 2], bag, e);
  slab(T, WIN.y0, WIN.z * 2, kraft, [-W + T / 2, WIN.y0 / 2, 0], bag, e);
  for (const s of [-1, 1]) slab(BAG.d - 2 * T, H, T, kraft, [0, H / 2, s * (L - T / 2)], bag, e);
  // the window and the floor: what `peek` fades
  const paneMesh = slab(T * 0.9, WIN.y1 - WIN.y0, WIN.z * 2, pane, [-W + T / 2, (WIN.y0 + WIN.y1) / 2, 0], bag, { r: 0.06, edge: 0 });
  const floorMesh = slab(BAG.d - 2 * T, T, BAG.w - 2 * T, floor, [0, T / 2, 0], bag, { r: 0.06, edge: 0 });
  // the folds: on each gusset a crease down the middle and two to the bottom corners; across the floor the square fold
  const folds = lineSet(xr);
  for (const s of [-1, 1]) {
    const z = s * (L + 0.05);
    folds.poly([[0, H - 0.4, z], [0, W, z]]);
    folds.seg(0, W, z, -W + 0.3, 0.3, z);
    folds.seg(0, W, z, W - 0.3, 0.3, z);
  }
  folds.seg(-W - 0.05, 0.1, -L + W, -W - 0.05, 0.1, L - W);
  const foldLines = folds.done(1.8, 0.42, 0x4a463f, false);
  bag.add(foldLines);
  // the rim, folded over: a darker band inside the top edge (read from above and against the light)
  for (const s of [-1, 1]) slab(T * 1.6, 3.2, BAG.w - 0.6, kraftDark, [s * (W - T * 1.4), H - 1.7, 0], bag, { r: 0.05, edge: 0 });
  // the handles: twisted paper cord, both drawn up into your hand at the apex (0, H + HANDLE, 0)
  const cord = solid(0xa1957c, { rough: 0.75 });
  for (const m of [kraft, kraftDark, pane, floor, cord]) m.userData.finish = false;
  for (const s of [-1, 1]) {
    const pts = [[-6.6, 0], [-6.2, 5], [-3.4, 12.5], [-0.8, HANDLE + 2.6], [0.8, HANDLE + 2.6], [3.4, 12.5], [6.2, 5], [6.6, 0]].map(
      ([z, y]) => V(s * (W - 0.9) * (1 - y / (HANDLE + 5)) + s * 0.3, H - 3 + y, z),
    );
    const curve = new THREE.CatmullRomCurve3(pts, false, "centripetal");
    const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 48, 0.42, 8, false), cord);
    tube.castShadow = true;
    bag.add(tube);
  }
  // the window's frame: four bright lines, as open as the window is
  const frame = lineSet(xr);
  frame.rectX(-W - 0.12, WIN.y0, WIN.y1, -WIN.z, WIN.z);
  frame.poly([[-W + 0.4, 0.12, -L + 0.4], [W - 0.4, 0.12, -L + 0.4], [W - 0.4, 0.12, L - 0.4], [-W + 0.4, 0.12, L - 0.4]], true);
  const frameLines = frame.done(2.2, 0, BRAND.ink, false);
  bag.add(frameLines);

  // inside, in glass: a baguette standing out of the rim, a bottle, a carton (the X-ray sees them, nobody else)
  const art = glass(BRAND.ink, { base: 0.0, rim: 0.55, power: 2.2, edge: 0.5, through: 0.18 });
  const baguette = new THREE.Mesh(new THREE.CapsuleGeometry(2.5, 50, 6, 18), art);
  baguette.position.set(4.6, 27, -10.5);
  baguette.rotation.set(0.16, 0, -0.08);
  const bottle = new THREE.Mesh(
    new THREE.LatheGeometry([[0.01, 0], [3.5, 0], [3.7, 0.6], [3.7, 19], [3.1, 22], [1.4, 25.5], [1.3, 29], [0.01, 29]].map(([x, y]) => new THREE.Vector2(x, y)), 28),
    art,
  );
  bottle.position.set(4.3, 0.3, 9.8);
  const carton = new THREE.Mesh(new THREE.BoxGeometry(6.2, 19, 6.2), art);
  carton.position.set(4.6, 9.8, 1.2);
  const goods = [baguette, bottle, carton];
  bag.add(...goods);
  asShell(goods, 12);
  const artAmount = art.uniforms.uAmount;

  for (const o of bag.children) if (o.isMesh && o.material === kraft) o.castShadow = true;
  return { bag, pane, floor, paneMesh, floorMesh, frameLines, foldLines, artAmount };
}

/* ───────────────────────────── the box ─────────────────────────────
   A gift box, 9 × 14 × 20 cm (its long side along z), standing on its own floor at y 0.6: the tag is stuck under it
   (tagMount, turned over). Dark, its lid lighter, a pale ribbon across; `glassBox` crossfades it to glass. */
function buildBox() {
  const group = new THREE.Group();
  const y0 = 0.6;
  const mats = {
    body: solid(0x3c4247, { rough: 0.72, opacity: 0.999 }),
    lid: solid(0x5a6168, { rough: 0.6, coat: 0.2, opacity: 0.999 }),
    ribbon: solid(0xb4aea0, { rough: 0.45, opacity: 0.999 }),
  };
  for (const m of Object.values(mats)) m.userData.finish = false;
  const solids = [];
  const add = (geo, mat, y) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.y = y;
    m.castShadow = true;
    const e = edgesOf(geo, { opacity: 0.55, width: 1.8 });
    m.add(e);
    group.add(m);
    solids.push({ m, e });
    return m;
  };
  const bodyGeo = box(BOX.w, BOX.h - 2.4, BOX.d, 0.2);
  add(bodyGeo, mats.body, y0 + (BOX.h - 2.4) / 2);
  const lidGeo = box(BOX.w + 0.5, 3.0, BOX.d + 0.5, 0.25);
  add(lidGeo, mats.lid, y0 + BOX.h - 1.5);
  add(box(BOX.w + 0.7, BOX.h - 0.1, 1.6, 0.1), mats.ribbon, y0 + 0.15 + (BOX.h - 0.1) / 2);
  // the glass twin (glassBox): the same volumes, an X-ray shell — the tag under it is seen through, from above
  const gm = glass(BRAND.ink, { base: 0.004, rim: 0.5, power: 2.2, edge: 0.55, through: 0.2 });
  const gBody = new THREE.Mesh(bodyGeo, gm);
  gBody.position.y = y0 + (BOX.h - 2.4) / 2;
  const gLid = new THREE.Mesh(lidGeo, gm);
  gLid.position.y = y0 + BOX.h - 1.5;
  group.add(gBody, gLid);
  asShell([gBody, gLid], 11);
  const tagMount = new THREE.Group();
  tagMount.position.set(0, y0, 0);
  tagMount.rotation.x = Math.PI;
  group.add(tagMount);
  return { group, mats, solids, glassAmount: gm.uniforms.uAmount, glassParts: [gBody, gLid], tagMount, y0 };
}

/* ─────────────────────────────── the store ─────────────────────────────── */
export function buildMagasin() {
  const group = new THREE.Group();
  const xr = []; // everything the X-ray fade (`shell`) scales: { mat, base, glass }
  const pool = { x: EXITLIGHT.pos[0], z: EXITLIGHT.pos[2], r: EXITLIGHT.pool * 1.25, k: 2.2, glow: 0.05 };

  /* ── the floor: a grid of 60 cm tiles, brighter under the exit light; the pavement outside, finer and dimmer ── */
  const floor = gridPlane([STORE.x0, DOOR.z, STORE.x1, STORE.z1], 60, 260, 0.26, pool);
  const street = gridPlane([STORE.x0 - 200, DOOR.z - 640, STORE.x1 + 200, DOOR.z - 4], 45, 160, 0.09);
  group.add(floor, street);
  xr.push({ mat: floor.material, base: 0.26, grid: true }, { mat: street.material, base: 0.09, grid: true });

  /* ── the walls, the ceiling, the exit front (lines) ── */
  const walls = lineSet(xr);
  const H = STORE.h;
  const dz = DOOR.z;
  const half = DOOR.w / 2;
  // the front: glazed on both sides of the doors (mullions every 115 cm), a header over the doors (their motor)
  walls.poly([[STORE.x0, 0, dz], [STORE.x0, H, dz], [STORE.x1, H, dz], [STORE.x1, 0, dz]]);
  for (const s of [-1, 1]) {
    for (let x = half + 10; x <= STORE.x1; x += 115) walls.seg(s * x, 0, dz, s * x, 262, dz);
    walls.seg(s * (half + 10), 262, dz, s * STORE.x1, 262, dz);
    walls.seg(s * (half + 10), 8, dz, s * STORE.x1, 8, dz);
  }
  walls.boxE(-half - 10, half + 10, DOOR.h, DOOR.h + 32, dz - 4, dz + 18); // the doors' header
  walls.seg(-half - 10, 0, dz, -half - 10, DOOR.h, dz);
  walls.seg(half + 10, 0, dz, half + 10, DOOR.h, dz);
  // the sides and the back, the ceiling's edges and its light rails
  for (const x of [STORE.x0, STORE.x1]) walls.poly([[x, 0, dz], [x, H, dz], [x, H, STORE.z1], [x, 0, STORE.z1]]);
  walls.seg(STORE.x0, H, STORE.z1, STORE.x1, H, STORE.z1);
  const wallLines = walls.done(2, 0.3);
  const rails = lineSet(xr);
  for (const x of [-360, 0, 360]) rails.seg(x, H - 2, dz + 40, x, H - 2, STORE.z1);
  const railLines = rails.done(2, 0.12);
  group.add(wallLines, railLines);

  /* ── the doors: two sliding leaves of glass, their aluminium frames in ink ── */
  const leaves = [-1, 1].map((s) => {
    const leaf = new THREE.Group();
    const l = lineSet(xr);
    const w = half;
    l.rectZ(0, -w / 2 + 1, w / 2 - 1, 2, DOOR.h - 2);
    l.rectZ(0, -w / 2 + 6, w / 2 - 6, 8, DOOR.h - 8);
    l.seg(-w / 2 + 6, 100, 0, w / 2 - 6, 100, 0); // the push rail
    leaf.add(l.done(2, 0.5));
    const gm = glass(BRAND.ink, { base: 0.012, rim: 0, edge: 0 });
    const pane = new THREE.Mesh(new THREE.PlaneGeometry(w - 12, DOOR.h - 16), gm);
    pane.position.y = DOOR.h / 2;
    pane.renderOrder = 4;
    leaf.add(pane);
    xr.push({ mat: gm, base: 1, glass: true });
    leaf.position.set((s * w) / 2, 0, dz + 6);
    group.add(leaf);
    return leaf;
  });

  /* ── the night beyond the doors: the pavement's kerb, the street, the façades across it, a street lamp ── */
  const night = lineSet(xr);
  const kerb = dz - 640;
  night.seg(STORE.x0 - 300, 0, kerb, STORE.x1 + 300, 0, kerb);
  night.seg(STORE.x0 - 300, 14, kerb - 2, STORE.x1 + 300, 14, kerb - 2);
  for (let x = -900; x <= 900; x += 260) night.seg(x, 0.2, kerb - 380, x + 130, 0.2, kerb - 380); // the lane's dashes
  const across = kerb - 760;
  for (const [x0, x1, h] of [[-1100, -420, 900], [-420, 260, 1150], [260, 1100, 820]]) {
    night.rectZ(across, x0, x1, 0, h);
    for (let y = 300; y < h - 80; y += 260) for (let x = x0 + 70; x < x1 - 120; x += 170) night.rectZ(across + 2, x, x + 90, y, y + 140);
  }
  const lampX = -560;
  const lampZ = kerb + 60;
  night.seg(lampX, 0, lampZ, lampX, 470, lampZ);
  night.poly([[lampX, 470, lampZ], [lampX + 40, 490, lampZ], [lampX + 96, 486, lampZ]]);
  const nightLines = night.done(2, 0.16);
  group.add(nightLines);
  // a few windows still lit across the street (dim: the title holds the top of the frame), the street lamp's halo
  const winGeo = new THREE.PlaneGeometry(90, 140);
  const winMat = glow(WARM, 0.5, { additive: true, opacity: 0.1 });
  for (const [x, y] of [[-860, 300], [-180, 560], [430, 300], [600, 560], [-350, 820]]) {
    const w = new THREE.Mesh(winGeo, winMat);
    w.position.set(x + 45, y + 70, across + 3);
    group.add(w);
  }
  xr.push({ mat: winMat, base: 0.1, glass: false });
  const streetHalo = haloSet([[lampX + 92, 480, lampZ, 120]], WARM, 60);
  streetHalo.material.uniforms.uAmount.value = 0.45;
  group.add(streetHalo);
  const streetPool = gridPlane([lampX - 260, lampZ - 260, lampX + 360, lampZ + 260], 45, 10, 0.0, { x: lampX + 92, z: lampZ, r: 230, k: 0, glow: 0.05 });
  group.add(streetPool);

  /* ── the exit light: a ceiling spot over the passage, its pool, and what the pool sends back up ── */
  const [ex, ey, ez] = EXITLIGHT.pos;
  const fixture = slab(36, 6, 36, solid(0x2c3034, { rough: 0.6 }), [ex, H - 3, ez], group, { edge: 0.5 });
  fixture.castShadow = false;
  const lens = new THREE.Mesh(new THREE.CircleGeometry(15, 40), glow(WARM, 1.4));
  lens.rotation.x = Math.PI / 2;
  lens.position.set(ex, H - 6.2, ez);
  group.add(lens);
  const exitHalo = haloSet([[ex, H - 12, ez, 26]], WARM, 80);
  exitHalo.material.uniforms.uAmount.value = 0.3;
  group.add(exitHalo);
  const spot = new THREE.SpotLight(WARM, 0, 900, 0.62, 0.85, 2);
  spot.position.set(ex, H - 8, ez);
  spot.target.position.set(ex, 0, ez);
  group.add(spot, spot.target);
  // the floor's bounce: a warm light low under the bag, as strong as the bag is deep in the pool — it lights the bag's
  // floor, the box's underside and the tag from BELOW (seen from under the bag, never black on black)
  const bounce = new THREE.PointLight(WARM, 0, 220, 2);
  group.add(bounce);

  /* ── the tills: X-ray counters (lines), the hero till's top solid under its own lamp, the pad ── */
  const tills = lineSet(xr);
  const ch = COUNTER.h;
  for (const t of TILLS) {
    const x0 = t.x - COUNTER.w / 2;
    const x1 = t.x + COUNTER.w / 2;
    const z0 = t.z - COUNTER.len / 2;
    const z1 = t.z + COUNTER.len / 2;
    tills.boxE(x0, x1, 0, ch, z0, z1);
    tills.poly([[x0 + 7, ch + 0.5, z0 + 92], [x1 - 7, ch + 0.5, z0 + 92], [x1 - 7, ch + 0.5, z1 - 6], [x0 + 7, ch + 0.5, z1 - 6]], true); // the belt
    tills.seg(x0 + 7, ch + 0.5, z1 - 14, x1 - 7, ch + 0.5, z1 - 14);
    tills.rectZ(z0 + 74, x0 + 14, x1 - 14, ch + 0.4, ch + 0.4); // the scanner's glass
    tills.boxE(x1 - 12, x1 - 2, ch, ch + 34, z0 + 60, z0 + 82); // the scanner's tower
    tills.boxE(x1, x1 + 46, 0, 76, z0 + 20, z0 + 110); // the cashier's desk
    tills.seg(x1 + 12, 76, z0 + 64, x1 + 12, 118, z0 + 64); // the screen on its pole
    tills.poly([[x1 + 2, 112, z0 + 50], [x1 + 2, 134, z0 + 52], [x1 + 24, 136, z0 + 78], [x1 + 24, 114, z0 + 76]], true);
    tills.boxE(x0 - 4, x0 + 6, ch, ch + 16, z0 + 30, z0 + 40); // the card terminal, on the customer's side
    tills.poly([[x0, ch, z0], [x0 - 26, ch - 22, z0 - 30], [x1, ch - 22, z0 - 30], [x1, ch, z0]]); // the bagging tray
  }
  const tillLines = tills.done(2, 0.34);
  group.add(tillLines);
  const hero = TILLS[HERO_TILL];
  const topMat = solid(0x33383d, { rough: 0.7 });
  const beltMat = solid(0x24282c, { rough: 0.85 });
  topMat.userData.finish = beltMat.userData.finish = false; // no hand traces on a counter seen whole
  const top = slab(COUNTER.w, 1.2, COUNTER.len, topMat, [hero.x, ch - 0.6, hero.z], group, { edge: 0.4 });
  const belt = slab(COUNTER.w - 14, 0.8, COUNTER.len - 98, beltMat, [hero.x, ch + 0.4, hero.z + 43], group, { edge: 0.45 });
  const padMat = solid(0x17191c, { rough: 0.4, coat: 0.4 });
  padMat.userData.finish = false;
  const pad = slab(PAD.w, 0.6, PAD.d, padMat, PAD.pos, group, { r: 0.12, edge: 0.85, width: 2 });
  // its coil, under the plate: a rounded rectangle that lights up with the field
  const coilPts = [];
  for (let i = 0; i <= 48; i++) {
    const a = (i / 48) * TAU;
    const c = Math.cos(a);
    const s = Math.sin(a);
    coilPts.push([PAD.pos[0] + Math.sign(c) * Math.pow(Math.abs(c), 0.4) * (PAD.w / 2 - 3.2), PAD.pos[1] + 0.34, PAD.pos[2] + Math.sign(s) * Math.pow(Math.abs(s), 0.4) * (PAD.d / 2 - 3.2)]);
  }
  const coil = fatLine(coilPts, { width: 2.4, opacity: 0.3, additive: true });
  group.add(coil);
  // the field: three wide rings rising slowly from the pad through what lies on it (ink: a question, not a verdict)
  const rings = [0, 1, 2].map(() => {
    const r = ringLine(2.6, 0);
    group.add(r);
    return r;
  });
  // the till's own lamp (the chute): a tight cone on the pad and the end of the belt — the box sits on a halo, the
  // rest of the counter stays dark
  const tillLamp = new THREE.SpotLight(WARM, 0, 420, 0.3, 0.75, 2);
  tillLamp.position.set(hero.x - 40, 260, 440);
  tillLamp.target.position.set(PAD.pos[0], ch, PAD.pos[2] + 25);
  group.add(tillLamp, tillLamp.target);

  /* ── the shelves at the back (lines, faint: depth) ── */
  const shelves = lineSet(xr);
  for (let r = 0; r < SHELVES.rows; r++) {
    const z = SHELVES.z0 + ((SHELVES.z1 - SHELVES.z0) * r) / (SHELVES.rows - 1);
    for (const [x0, x1] of [[-560, -40], [40, 560]]) {
      shelves.boxE(x0, x1, 0, SHELVES.h, z - 20, z + 20);
      for (let y = 40; y < SHELVES.h; y += 36) shelves.seg(x0, y, z - 20, x1, y, z - 20);
      for (let x = x0 + 130; x < x1; x += 130) shelves.seg(x, 0, z - 20, x, SHELVES.h, z - 20);
    }
  }
  const shelfLines = shelves.done(2, 0.15);
  group.add(shelfLines);
  const dress = dressMagasin(); group.add(dress.group); // the dressing: Christmas Eve (habillage.js)

  /* ── the people ── */
  const figs = []; // every glass body: the X-ray fade
  // hair: a dark cap over the back and the top of each head. Glass bodies look the same from the front and from the
  // back; the light face against the dark hair is what says, from across the store, which way a head is turned
  const hairMat = solid(0x24231f, { rough: 0.9 });
  hairMat.userData.finish = false;
  const hairBack = new THREE.SphereGeometry(10.95, 28, 14, Math.PI * 1.02, Math.PI * 0.96, 0, Math.PI * 0.72);
  const hairTop = new THREE.SphereGeometry(10.9, 28, 8, 0, TAU, 0, Math.PI * 0.3);
  const person = (o, hair = true) => {
    const f = makeFigure({ shell: true, through: 0.12, ...o });
    figs.push({ f, k: o.glassK ?? 1 });
    if (hair) f.head.add(new THREE.Mesh(hairBack, hairMat), new THREE.Mesh(hairTop, hairMat));
    group.add(f.group);
    return f;
  };
  // the queue, paler than you; each its own rest (unloading on the belt, a phone, arms down) and heading
  // (at rest they look away from the exit — their carts, the shelves: from the door you see the backs of their heads)
  const REST = [
    { h: 25, pose: "belt" }, { h: -40, pose: "phone" }, { h: 60, pose: "belt" }, { h: 0, pose: "down" },
    { h: -65, pose: "phone" }, { h: 35, pose: "down" }, { h: -20, pose: "belt" }, { h: 50, pose: "phone" },
  ];
  const queue = QUEUE.map((pos, i) => {
    const f = person({ glassK: 0.75, skin: 0xbab3a5, order: 26 });
    f.group.position.set(...pos);
    const h0 = REST[i].h * DEG;
    f.group.rotation.y = h0;
    return { f, h0, pose: REST[i].pose, x: pos[0], z: pos[2], d: Math.hypot(pos[0] - YOU.x, pos[2]) };
  });
  // they turn one after the other, the nearest first: the news goes back through the store
  const order = queue.map((q, i) => i).sort((a, b) => queue[a].d - queue[b].d);
  order.forEach((qi, rank) => (queue[qi].delay = rank * 0.08));
  const cashier = person({ glassK: 0.6, skin: 0x8e887d, order: 26 });
  cashier.group.position.set(...CASHIER);
  cashier.group.rotation.y = -Math.PI / 2; // facing the belt (−x)
  cashier.ghost(true); // from the till's close-ups she is glass from head to hands
  // the guard: a cap and a radio, a little brighter than the queue (he counts)
  const guard = person({ glassK: 0.85, skin: 0x9d978b, order: 24 });
  const capMat = solid(0x2c3035, { rough: 0.6 });
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(10.6, 10.9, 4.6, 28), capMat);
  cap.position.set(0, 7.4, -0.4);
  const brim = new THREE.Mesh(box(15, 0.9, 8, 0.3), capMat);
  brim.position.set(0, 5.4, 9.6);
  brim.rotation.x = 0.12;
  guard.head.add(cap, brim);
  const radio = slab(5, 9, 3, solid(0x2c3035, { rough: 0.5 }), [-9, 52, 6.5], guard.torso, { edge: 0.5 });
  radio.castShadow = false;
  // the passer-by (the like), a glass bag in his right hand
  const passer = person({ glassK: 0.7, skin: 0x9d978b, order: 24 });
  passer.group.rotation.y = Math.PI;
  const pBagMat = glass(BRAND.ink, { base: 0.0, rim: 0.5, power: 2.2, edge: 0.45, through: 0.15 });
  const pBag = new THREE.Mesh(new THREE.BoxGeometry(15, 32, 30), pBagMat);
  passer.group.add(pBag);
  asShell(pBag, 23);
  figs.push({ f: null, mat: pBagMat });
  // YOU, a real hand on the handles
  const you = person({ hands: "real", glassK: 1, order: 22, skin: 0x8f897d });
  you.group.rotation.y = Math.PI; // walking out, toward −z (your left, +x of the figure, is the store's −x)
  // a pocket slit on your left hip, and the receipt in it
  const slit = fatLine([[13.2, 101, -3], [13.6, 101.5, 8]], { width: 2, opacity: 0.5 });
  you.group.add(slit);
  const receipt = new THREE.Group();
  const paper = slab(0.12, 15, 7.4, solid(0xdcd5c6, { rough: 0.9, double: true }), [0, 7.5, 0], receipt, { r: 0.03, edge: 0.4 });
  paper.castShadow = false;
  const print = lineSet(xr);
  for (let i = 0; i < 8; i++) print.seg(-0.1, 12.6 - i * 1.4, -2.6, -0.1, 12.6 - i * 1.4, i % 3 === 2 ? 0.2 : 2.4);
  receipt.add(print.done(1.8, 0.5, 0x3a3833, false));
  receipt.position.set(13.6, 86, 2.5);
  receipt.rotation.z = 0.12;
  you.group.add(receipt);

  /* ── the bag, in your left hand; the box in it ── */
  const B = buildBag(xr);
  const pivot = new THREE.Group(); // the handles' apex, in your hand: the bag swings about it
  B.bag.position.y = -(BAG.h + HANDLE);
  pivot.add(B.bag);
  group.add(pivot);
  const X = buildBox();
  const boxHome = V(-BAG.d / 2 + 0.3 + BOX.w / 2 + 0.25, 0.28 - X.y0 + 0.6, 3.2); // against the window, on the floor
  X.group.position.copy(boxHome);
  B.bag.add(X.group);
  const tillMount = new THREE.Group();
  group.add(tillMount);
  // the side pocket on the −x face, high by the +z edge: the other store's tag stands in it, half out, coque outward
  const pocket = new THREE.Group();
  pocket.position.set(-BAG.d / 2 - 0.34, 29.6, 10.2);
  pocket.rotation.z = Math.PI / 2;
  B.bag.add(pocket);
  const pocketMat = solid(0xb3a78f, { rough: 0.85 });
  pocketMat.userData.finish = false;
  slab(0.3, 6.2, 8.6, pocketMat, [-BAG.d / 2 - 0.6, 26.6, 10.2], B.bag, { r: 0.06, edge: 0.4 });


  /* ── anchors ── */
  const anchor = (parent, x, y, z) => {
    const o = new THREE.Object3D();
    o.position.set(x, y, z);
    parent.add(o);
    return o;
  };
  const A = {
    bag: anchor(B.bag, 0, BAG.h / 2, 0),
    box: anchor(X.group, 0, X.y0 + BOX.h / 2, 0),
    tagMount: X.tagMount,
    pocket,
    receipt: anchor(receipt, 0, 15, 0),
    you: anchor(you.head, 0, 0, 0),
    guard: anchor(guard.head, 0, 0, 0),
    crowd: anchor(group, 0, 150, 700),
    till: anchor(group, hero.x, ch, 420),
    pad: anchor(group, ...PAD.pos),
    door: anchor(group, 0, DOOR.h / 2, dz),
    exit: anchor(group, 0, BAG.bottom + BAG.h / 2, GATE.z),
  };

  /* ── what update reuses (nothing allocated in it) ── */
  const bar = new THREE.Vector3();
  const axisZ = V(0, 0, 1);
  const HOLD = { bar: 0.5, k: 1 };
  const STOP = -8; // where you freeze, between the bornes (acts: walk −8): your feet are together there

  return {
    group, A,
    update(p, time, px = 1) {
      const sh = p.shell;
      for (const x of xr) {
        if (x.grid) x.mat.uniforms.uAmount.value = x.base * sh;
        else if (x.glass) x.mat.uniforms.uAmount.value = x.base * sh;
        else x.mat.opacity = x.base * sh;
      }
      for (const g of figs) {
        if (g.f) g.f.body.uniforms.uAmount.value = sh;
        else g.mat.uniforms.uAmount.value = sh;
      }
      streetHalo.material.uniforms.uAmount.value = 0.45 * sh;
      dress.update(sh, time, px);

      /* YOU: a stride every 70 cm, frozen with your feet together at walk −8 */
      const u = STOP - p.walk; // < 0 while you walk in
      const ph = (u / 140) * TAU;
      const amp = 26 * smooth(0, 36, -u + 4);
      const s = stride(you, ph, amp);
      you.group.position.set(YOU.x, you.group.position.y, p.walk);
      you.lean(3 * smooth(0, 30, -u), 0, 5 * s * (amp / 26));
      you.reach("R", tv.set(-21, 93, 4 + 15 * s * (amp / 26)));
      // the bag hangs where the hand is asked to be (a known place: the acts aim at it), the hand closes on it
      bar.set(24, 80, 3 - 5 * s * (amp / 26));
      you.hold("L", bar, axisZ, HOLD);
      you.group.updateMatrix();
      bar.applyMatrix4(you.group.matrix);
      // the bag hangs from your hand; it swings with the stride, late and damped (never a toy pendulum)
      pivot.position.copy(bar);
      const env = smooth(0, 50, -u);
      pivot.rotation.set(-0.085 * env * Math.sin(ph - 0.9), 0.035 * env * Math.sin(ph), 0.025 * env * Math.sin(2 * ph - 0.6), "YXZ");
      receipt.visible = p.receipt > 0.01;
      receipt.position.y = 86 + 17 * p.receipt;
      receipt.rotation.z = 0.12 + 0.16 * p.receipt;

      /* the bag's X-ray window */
      const k = smooth(0, 0.8, p.peek);
      B.pane.opacity = 1 - k;
      B.floor.opacity = 1 - k;
      B.pane.depthWrite = B.floor.depthWrite = k < 0.02;
      B.paneMesh.visible = k < 0.995;
      B.floorMesh.visible = k < 0.995;
      B.paneMesh.castShadow = B.floorMesh.castShadow = k < 0.5;
      B.frameLines.material.opacity = 0.9 * smooth(0, 0.4, p.peek);
      B.artAmount.value = smooth(0.1, 0.9, p.peek);

      /* the exit light: the spot, and the bounce under the bag as deep as the bag is in the pool */
      spot.intensity = 1.6e5 * sh;
      const bx = pivot.position.x - EXITLIGHT.pos[0];
      const bz = pivot.position.z - EXITLIGHT.pos[2];
      const inPool = clamp01(1 - Math.hypot(bx, bz) / (EXITLIGHT.pool * 1.6));
      bounce.position.set(pivot.position.x - 6, -42, pivot.position.z + 8); // the pool's mirror image, under the floor: an even light from below
      bounce.intensity = (p.atTill > 0.5 ? 0 : 1) * 15000 * (0.25 + 0.75 * inPool);

      /* the box: in the bag, or on the hero till's belt sliding onto the pad (switched on a cut) */
      const atTill = p.atTill > 0.5;
      const home = atTill ? tillMount : B.bag;
      if (X.group.parent !== home) home.add(X.group);
      if (atTill) X.group.position.set(TILLBOX0[0], ch + 1.0 - X.y0, TILLBOX0[2] + (PAD.pos[2] - TILLBOX0[2]) * p.slide);
      else X.group.position.copy(boxHome);
      const g = p.glassBox;
      for (const m of [X.mats.body, X.mats.lid, X.mats.ribbon]) {
        m.opacity = 1 - g;
        m.depthWrite = g < 0.02;
      }
      for (const o of X.solids) {
        o.m.visible = g < 0.995;
        o.m.castShadow = g < 0.5;
        o.e.material.opacity = 0.55 * (1 - g) + 0.2 * g;
      }
      X.glassAmount.value = g;
      for (const gp of X.glassParts) gp.visible = g > 0.005;

      /* the hero till: its lamp (the chute is lit there), the pad's coil, the field's rings */
      tillLamp.intensity = atTill ? 6e4 : 0;
      top.visible = belt.visible = true;
      coil.material.opacity = (0.28 + 0.6 * p.zap) * Math.max(sh, atTill ? 1 : 0);
      for (let i = 0; i < 3; i++) {
        const f = (time * 0.5 + i / 3) % 1;
        const r = rings[i];
        r.visible = p.zap > 0.01;
        r.position.set(PAD.pos[0], PAD.pos[1] + 0.4 + f * 24, PAD.pos[2]);
        const rad = 4 + f * 10;
        r.scale.set(rad, 1, rad * 0.8);
        r.material.opacity = 0.85 * p.zap * Math.sin(Math.PI * f);
      }
      void pad;

      /* the queue: heads and shoulders first, then the feet — one after the other, the nearest first */
      for (const q of queue) {
        const kk = clamp01((p.crowd - q.delay) / 0.44);
        const s1 = smooth(0, 0.55, kk);
        const s2 = smooth(0.3, 1, kk);
        const aim = Math.atan2(YOU.x - q.x, p.walk - q.z);
        const d = turnTo(q.h0, aim);
        q.f.group.rotation.y = q.h0 + d * s2;
        q.f.lean((q.pose === "phone" ? 12 : q.pose === "belt" ? 8 : 0) * (1 - s1), 0, (d * (s1 - s2)) / DEG);
        if (q.pose === "belt") {
          q.f.reach("L", tv.set(16 + 4.5 * s1, 100 - 8 * s1, 30 - 27 * s1));
          q.f.reach("R", tv.set(-16 - 4.5 * s1, 100 - 8 * s1, 30 - 27 * s1));
        } else if (q.pose === "phone") {
          q.f.reach("L", tv.set(20.5, 92, 3));
          q.f.reach("R", tv.set(-4 - 16.5 * s1, 122 - 30 * s1, 24 - 21 * s1));
        } else {
          q.f.reach("L", tv.set(20.5, 92, 3));
          q.f.reach("R", tv.set(-20.5, 92, 3));
        }
      }
      // the cashier turns her head and shoulders too, last
      const kc = clamp01((p.crowd - 0.56) / 0.44);
      cashier.lean(0, 0, -50 * smooth(0, 1, kc));

      /* the guard: two steps toward you, his eyes on you */
      const gk = p.guard;
      const gx = GUARD.from[0] + (GUARD.to[0] - GUARD.from[0]) * gk;
      const gz = GUARD.from[2] + (GUARD.to[2] - GUARD.from[2]) * gk;
      const gs = stride(guard, gk * TAU, 28 * Math.sin(Math.PI * gk));
      guard.group.position.set(gx, guard.group.position.y, gz);
      guard.group.rotation.y = Math.atan2(YOU.x - gx, p.walk - gz);
      guard.reach("L", tv.set(20.5, 93, 3 - 12 * gs));
      guard.reach("R", tv.set(-20.5, 93, 3 + 12 * gs));

      /* the passer-by: crosses the gate, nothing rings */
      const pv = p.passer > 0.001 && p.passer < 0.999;
      passer.group.visible = pv;
      if (pv) {
        const pz = PASSER[0][2] + (PASSER[1][2] - PASSER[0][2]) * p.passer;
        const ps = stride(passer, ((PASSER[0][2] - pz) / 140) * TAU, 26);
        passer.group.position.set(PASSER[0][0], passer.group.position.y, pz);
        passer.reach("L", tv.set(20.5, 93, 3 - 14 * ps));
        const w = passer.reach("R", tv.set(-22, 86, 3 + 6 * ps));
        pBag.position.set(w.x - 1, w.y - 22, w.z + 2);
      }

      /* the doors */
      leaves[0].position.x = -half / 2 - half * 0.92 * p.door;
      leaves[1].position.x = half / 2 + half * 0.92 * p.door;
    },
  };
}
