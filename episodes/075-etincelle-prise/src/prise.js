// DOSSIER 075 — THE SYSTEM (docs/075-decors.md « prise.js »; journal docs/journal/075-prise.md). True scale, SOLID, painted, lit:
//   · THE DOUBLE SOCKET: a white satin polycarbonate frame (a cushioned top shell over a skirt, two round windows 7.1 apart);
//     each post: the face (enjoliveur: a square flange, THE WELL Ø 3.9 × 1.5, its bottom with the two alvéoles and the hole of
//     the earth pin), the SHUTTER behind (a notched slide: it drops to line its holes up with the alvéoles when the pins push in),
//     the insulating BASE (two contact cavities, the terminal slot), THE SOCKET'S EARTH PIN (brass, top of the well, 1.3 proud),
//     the galvanised SUPPORT and its two CLAWS (screws), the grey FLUSH BOX in the wall. Post A only: THE TWO CONTACTS (brass
//     spring clips: two leaves hinged at their root, a flared lip at the front, a steel spring band, a tail down to the
//     terminal), THE THREE TERMINALS (brass cage, steel blade, grey lever, the bare copper in it), and the installation's
//     cable (grey sheath up the wall's cavity into the box, three conductors brown / green-yellow / blue). Post B stays whole.
//   · THE PLUG of the vacuum: class II, round, anthracite, a ribbed grip, the strain relief; two nickel pins; the hole in its
//     face facing the socket's earth pin; inside (seen in section) the pins' crimps and their conductors. THE CORD, a live tube
//     from the relief down to CORD.drop (salon.js goes on from there, same radius, same colour 0x2b2d30).
//   · THE SECTION (`half`): every cut material drops what lies at x < plane and paints its back faces flat in its own colour —
//     solid cut faces, never glass. The plane sweeps from x −12 to SECTION.x as `half` goes 0 → 1. The wall block in
//     SECTION.box (paint, plaster, the cavity, the blockwork) is drawn here, cut by the same plane.
//   · THE EVENT, all on `flick` (never `time`): the contact patch (dark signal heat) shrinking to the point, the hot point
//     (`heat`), the bead and the molten bridge (`melt`), the burst of metal vapour (`burst`), THE ARC (a white-hot living core,
//     a tight signal halo, its light on the brass, the pin, the well, and spilling out of the gap round the plug — the only
//     neon of the film), the droplets (`spray`: inside, from the point; outside, out of the gap), the wear and the soot.
//   · `flow`: veille pulses along the phase path (wall cable → terminal → contact → point → pin → plug → cord), seen in section.
//
//   buildPrise({ plug = "vacuum" }) → { group, A, update(P, time, px) }
//   A  socket socketB plug point lip contact alveole terminal wallCable cord (they follow the exploded view)
//   P  pull explode half heat melt burst arc spray flick flow wear soot tug room mood
// Nothing allocated in update; nothing random outside kit/lib/rng.js; only P and time.
import * as THREE from "three";
import { BRAND } from "@kit/brand.js";
import { solid, glow, setGlow, anchor, box, cyl, lathe, plate, makePart, addMesh, mergeGeometries, setPartOpacity } from "@kit/build3d.js";
import { rng } from "@kit/rng.js";
import { SOCKET, PLUG, PULL, CORD, SECTION, EXPLODE, explodeOf, patchOf, ZERO_MS, currentAt } from "./plan.js";

const V3 = THREE.Vector3;
const TAU = Math.PI * 2;
const clamp01 = (x) => Math.min(1, Math.max(0, x));
const sm = (a, b, x) => { const u = clamp01((x - a) / (b - a)); return u * u * (3 - 2 * u); };
const mix = (a, b, t) => a + (b - a) * t;
const fract = (x) => x - Math.floor(x);

const AY = SOCKET.y;
const HX = SOCKET.span / 2; // 0.95: the alvéoles, the pins, the contacts
const WB = SOCKET.well.bottom;
const LIP = SOCKET.lip;
const PIN_R = PLUG.pin.r;
const PIN_L = PLUG.pin.len;
const XB = SOCKET.b[0];
const EARTH_Y = AY + SOCKET.earth.dy;

/** Real colours, matte (the brand's three only glow). */
const C = {
  white: 0xe6e1d7, face: 0xdfd9ce, base: 0xa9a296, shutter: 0x7c8085, brass: 0xc79d55, steel: 0x5a5e63, zinc: 0x9da1a4,
  box: 0x6c7075, plug: 0x35383c, nickel: 0xc4c7c6, copper: 0xc4744a, brown: 0x6b4733, blue: 0x35577f, gy: 0x86973f,
  sheath: 0xb3b5b6, plaster: 0xefebe3, paint: 0xc9bdaa, block: 0x8d8b86, char: 0x16120f, lever: 0xd2cdc4, cord: 0x2b2d30,
};

/* ─────────────────────────────────────────────────────────── the section, in the shaders */
const CUT = { uPlane: { value: -60 }, uCut: { value: 0 }, uCapL: { value: 0.62 } };
const GLSL_HEAD = /* glsl */ `uniform float uPlane, uCut, uCapL, uCapK, uBurnK; uniform vec4 uB0, uB1; uniform vec3 uBurnS, uCapC; varying vec3 vPrW; varying vec3 vPrO;`;
// soot / wear: darken toward two points (object space), a little grain so it reads as burnt, not painted
const GLSL_BURN = /* glsl */ `
  if (uBurnK > 0.001) {
    float bd0 = length((vPrO - uB0.xyz) * uBurnS) / max(uB0.w, 0.001);
    float bd1 = length((vPrO - uB1.xyz) * uBurnS) / max(uB1.w, 0.001);
    float bb = max(1.0 - smoothstep(0.15, 1.0, bd0), 1.0 - smoothstep(0.15, 1.0, bd1));
    float bn = fract(sin(dot(floor(vPrO * 36.0), vec3(12.9898, 78.233, 37.719))) * 43758.5453);
    diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.045, 0.038, 0.032), clamp(uBurnK * bb * (0.78 + 0.3 * bn), 0.0, 0.96));
  }`;

/** A solid that the section cuts: x < plane dropped, back faces painted flat (the cut face). `burn`: { b0, b1, s } object-space. */
function cutMat(mat, burn) {
  mat.side = THREE.DoubleSide;
  const U = {
    uPlane: CUT.uPlane, uCut: burn?.whole ? { value: 0 } : CUT.uCut, uCapL: CUT.uCapL, uBurnK: { value: 0 },
    uCapK: { value: mat.metalness > 0.2 ? 1 : 0.3 }, // the cut plastics and plaster a quiet dark grey (retouche p3: 0.5 read as big grey blocks): the metal, the gap and the arc read first // `whole`: never cut (a pin, as in a drawing)
    uB0: { value: new THREE.Vector4(...(burn?.b0 ?? [0, 0, 0, 1])) }, uB1: { value: new THREE.Vector4(...(burn?.b1 ?? [0, 0, 0, 1])) },
    uBurnS: { value: new V3(...(burn?.s ?? [1, 1, 1])) },
    uCapC: { value: new THREE.Color(burn?.cap ?? -1) }, // the cut face's own colour (a nickel-plated pin is brass inside); -1: the piece's
  };
  if (burn?.cap === undefined) U.uCapC.value.setRGB(-1, -1, -1);
  mat.userData.cut = U;
  const prior = mat.onBeforeCompile;
  mat.onBeforeCompile = (sh, r) => {
    if (prior) prior.call(mat, sh, r);
    Object.assign(sh.uniforms, U);
    sh.vertexShader = sh.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vPrW; varying vec3 vPrO;")
      .replace("#include <fog_vertex>", "#include <fog_vertex>\nvPrO = transformed; vPrW = (modelMatrix * vec4(transformed, 1.0)).xyz;");
    sh.fragmentShader = sh.fragmentShader
      .replace("#include <common>", `#include <common>\n${GLSL_HEAD}`)
      .replace("#include <clipping_planes_fragment>", "#include <clipping_planes_fragment>\nif (uCut > 0.5 && vPrW.x < uPlane) discard;")
      .replace("#include <color_fragment>", `#include <color_fragment>\n${GLSL_BURN}`)
      .replace("#include <opaque_fragment>", "if (uCut > 0.5 && !gl_FrontFacing) outgoingLight = (uCapC.r < 0.0 ? diffuseColor.rgb : uCapC) * uCapL * uCapK * (0.9 + 0.1 * clamp((vPrW.y - 14.0) / 12.0, 0.0, 1.0));\n#include <opaque_fragment>");
  };
  mat.customProgramCacheKey = () => "sd075-cut";
  return mat;
}
/** The shadow of a cut piece: its dropped half casts none. */
const DEPTH = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking });
DEPTH.onBeforeCompile = (sh) => {
  sh.uniforms.uPlane = CUT.uPlane;
  sh.uniforms.uCut = CUT.uCut;
  sh.vertexShader = sh.vertexShader
    .replace("#include <common>", "#include <common>\nvarying float vPrX;")
    .replace("#include <project_vertex>", "#include <project_vertex>\nvPrX = (modelMatrix * vec4(transformed, 1.0)).x;");
  sh.fragmentShader = sh.fragmentShader
    .replace("#include <common>", "#include <common>\nuniform float uPlane, uCut; varying float vPrX;")
    .replace("#include <clipping_planes_fragment>", "#include <clipping_planes_fragment>\nif (uCut > 0.5 && vPrX < uPlane) discard;");
};
DEPTH.customProgramCacheKey = () => "sd075-depth";

/** A billboard of light that has a place: a white core, a tight halo; never smaller than `min` px on screen. */
function flareMat(core, halo, coreW = 0.22) {
  return new THREE.ShaderMaterial({
    uniforms: {
      uR: { value: 1 }, uMin: { value: 6 }, uK: { value: 0 }, uCoreW: { value: coreW },
      uCore: { value: new THREE.Color(core) }, uHalo: { value: new THREE.Color(halo) }, uRes: { value: new THREE.Vector2(BRAND.W, BRAND.H) },
    },
    vertexShader: /* glsl */ `uniform float uR, uMin; uniform vec2 uRes; varying vec2 vQ;
      void main() {
        vec4 c = projectionMatrix * modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0);
        float w = max(abs(c.w), 1e-4);
        float rpx = max(uR * projectionMatrix[1][1] * 0.5 * uRes.y / w, uMin);
        gl_Position = c + vec4(position.xy * rpx / (0.5 * uRes) * w, 0.0, 0.0);
        vQ = position.xy;
      }`,
    fragmentShader: /* glsl */ `uniform float uK, uCoreW; uniform vec3 uCore, uHalo; varying vec2 vQ;
      void main() {
        float r = clamp(length(vQ), 0.0, 1.0);
        float halo = (1.0 - r) * (1.0 - r) * exp(-3.2 * r);
        float core = exp(-(r * r) / max(uCoreW * uCoreW, 1e-4));
        gl_FragColor = vec4((uHalo * halo + uCore * core) * uK, 1.0);
      }`,
    transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, depthTest: true, fog: false,
  });
}

/* ─────────────────────────────────────────────────────────── shapes */
function rrect(p, w, h, r, cx = 0, cy = 0) {
  const x0 = cx - w / 2, x1 = cx + w / 2, y0 = cy - h / 2, y1 = cy + h / 2;
  p.moveTo(x0 + r, y0);
  p.lineTo(x1 - r, y0); p.absarc(x1 - r, y0 + r, r, -Math.PI / 2, 0, false);
  p.lineTo(x1, y1 - r); p.absarc(x1 - r, y1 - r, r, 0, Math.PI / 2, false);
  p.lineTo(x0 + r, y1); p.absarc(x0 + r, y1 - r, r, Math.PI / 2, Math.PI, false);
  p.lineTo(x0, y0 + r); p.absarc(x0 + r, y0 + r, r, Math.PI, 1.5 * Math.PI, false);
  return p;
}
const circle = (x, y, r) => new THREE.Path().absarc(x, y, r, 0, TAU, false);
const onZ = (g) => g.rotateX(Math.PI / 2); // a lathe's axis (y) turned onto +z
/** A closed outline around a centreline ([u, v] points), `t` thick. */
function strip(pts, t) {
  const L = [], R = [];
  pts.forEach((p, i) => {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)];
    const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1;
    L.push([p[0] - (dy / l) * t / 2, p[1] + (dx / l) * t / 2]);
    R.push([p[0] + (dy / l) * t / 2, p[1] - (dx / l) * t / 2]);
  });
  return [...L, ...R.reverse()];
}
/** A profile drawn in the (z, y) plane, `w` wide in x, centred on x = xc. */
const zyPlate = (outline, w, xc, bevel = 0.03) => plate(outline, w, { bevel, round: 2 }).rotateY(-Math.PI / 2).translate(xc + w / 2, 0, 0);
/** A rod from a to b (build time). */
const M4 = new THREE.Matrix4();
const Y = new V3(0, 1, 0);
function rodGeo(a, b, r, seg = 16) {
  const A = new V3(...a), B = new V3(...b), d = B.clone().sub(A), len = d.length();
  const g = new THREE.CylinderGeometry(r, r, len, seg, 1);
  M4.compose(A.clone().add(B).multiplyScalar(0.5), new THREE.Quaternion().setFromUnitVectors(Y, d.normalize()), new V3(1, 1, 1));
  return g.applyMatrix4(M4);
}

/** A tube whose centreline is rewritten every frame (the cord, the arc): fixed vertex count, nothing allocated. */
function dynTube(nSeg, nRad, mat) {
  const nv = (nSeg + 1) * (nRad + 1);
  const pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), idx = [];
  for (let i = 0; i < nSeg; i++) for (let j = 0; j < nRad; j++) { const a = i * (nRad + 1) + j, b = a + nRad + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  geo.setAttribute("normal", new THREE.BufferAttribute(nor, 3));
  geo.setIndex(idx);
  const mesh = new THREE.Mesh(geo, mat);
  mesh.frustumCulled = false;
  const pts = new Float32Array((nSeg + 1) * 3), rad = new Float32Array(nSeg + 1);
  const T = new V3(), N = new V3(), B = new V3(), Q = new V3();
  function commit() {
    for (let i = 0; i <= nSeg; i++) {
      const i0 = Math.max(0, i - 1), i1 = Math.min(nSeg, i + 1);
      T.set(pts[i1 * 3] - pts[i0 * 3], pts[i1 * 3 + 1] - pts[i0 * 3 + 1], pts[i1 * 3 + 2] - pts[i0 * 3 + 2]);
      if (T.lengthSq() < 1e-12) T.set(0, 0, 1);
      T.normalize();
      if (i === 0) { Q.set(0, 1, 0); if (Math.abs(T.y) > 0.9) Q.set(1, 0, 0); N.crossVectors(T, Q).normalize(); }
      else { N.addScaledVector(T, -N.dot(T)); if (N.lengthSq() < 1e-10) { Q.set(0, 1, 0); N.crossVectors(T, Q); } N.normalize(); }
      B.crossVectors(T, N);
      for (let j = 0; j <= nRad; j++) {
        const a = (j / nRad) * TAU, c = Math.cos(a), s = Math.sin(a), k = (i * (nRad + 1) + j) * 3;
        const nx = c * N.x + s * B.x, ny = c * N.y + s * B.y, nz = c * N.z + s * B.z;
        nor[k] = nx; nor[k + 1] = ny; nor[k + 2] = nz;
        pos[k] = pts[i * 3] + nx * rad[i]; pos[k + 1] = pts[i * 3 + 1] + ny * rad[i]; pos[k + 2] = pts[i * 3 + 2] + nz * rad[i];
      }
    }
    geo.attributes.position.needsUpdate = true;
    geo.attributes.normal.needsUpdate = true;
  }
  return { mesh, pts, rad, commit, nSeg };
}
/** Cubic Bézier into a dynTube's points. */
function bezier(t, p0, p1, p2, p3) {
  const n = t.nSeg;
  for (let i = 0; i <= n; i++) {
    const u = i / n, v = 1 - u, a = v * v * v, b = 3 * v * v * u, c = 3 * v * u * u, d = u * u * u;
    t.pts[i * 3] = a * p0.x + b * p1.x + c * p2.x + d * p3.x;
    t.pts[i * 3 + 1] = a * p0.y + b * p1.y + c * p2.y + d * p3.y;
    t.pts[i * 3 + 2] = a * p0.z + b * p1.z + c * p2.z + d * p3.z;
  }
}

/** Instanced streaks (droplets, pulses): a unit cylinder from y 0 to 1. */
function streaks(n, mat) {
  const g = new THREE.CylinderGeometry(1, 1, 1, 6, 1).translate(0, 0.5, 0);
  const m = new THREE.InstancedMesh(g, mat, n);
  m.frustumCulled = false;
  m.renderOrder = 12;
  const col = new THREE.Color(1, 1, 1);
  for (let i = 0; i < n; i++) { m.setColorAt(i, col); m.setMatrixAt(i, new THREE.Matrix4().makeScale(0, 0, 0)); }
  return m;
}

export function buildPrise({ plug: plugKind = "vacuum" } = {}) {
  void plugKind; // the vacuum's class II plug; other appliances (077) can branch here
  const group = new THREE.Group();
  group.name = "prise";

  /* ── materials (each part that fades or burns has its own) ── */
  const S = (c, o) => cutMat(solid(c, o));
  const M = {
    // (retouche 13/12) the frame burns too, round post A only (`soot`): a smudge round the well's mouth that climbs above it —
    // the « noir » of the duel reads on the frame, not only at the bottom of the well (in its shadow). Post B's well is 4.6 away.
    white: cutMat(solid(C.white, { rough: 0.36, coat: 0.3, coatRough: 0.4 }), { b0: [-0.6, AY + 0.2, SOCKET.face, 5.4], b1: [0, AY + 3.4, SOCKET.face, 4.4], s: [0.75, 0.6, 1] }),
    faceA: cutMat(solid(C.face, { rough: 0.38, coat: 0.25, coatRough: 0.4 }), { b0: [-HX, AY, WB, 2.6], b1: [HX, AY, WB, 2.6], s: [1, 1, 0.38] }),
    faceB: S(C.face, { rough: 0.38, coat: 0.25, coatRough: 0.4 }),
    base: S(C.base, { rough: 0.55 }),
    shutter: S(C.shutter, { rough: 0.5 }),
    brass: S(C.brass, { rough: 0.27, metal: 0.5 }),
    brassWorn: null, // the upper leaf of the left contact: its lip burns (set below, in leaf-local space)
    earth: S(C.brass, { rough: 0.3, metal: 0.5 }),
    steel: S(C.steel, { rough: 0.34, metal: 0.5 }),
    zinc: S(C.zinc, { rough: 0.42, metal: 0.45 }),
    box: S(C.box, { rough: 0.62 }),
    plug: S(C.plug, { rough: 0.48, coat: 0.18, coatRough: 0.45 }),
    nickel: cutMat(solid(C.nickel, { rough: 0.2, metal: 0.5 }), { cap: 0xb08a48 }),
    // the left pin stays WHOLE in the section (ISO 128: pins and shafts are not cut lengthwise): nickel against the contact's brass
    nickelWorn: cutMat(solid(C.nickel, { rough: 0.2, metal: 0.5 }), { b0: [-HX, PIN_R * 0.8, -PIN_L + 0.05, 0.32], b1: [-HX, PIN_R * 0.8, -PIN_L + 0.05, 0.32], cap: 0xb08a48, whole: true }),
    copper: S(C.copper, { rough: 0.3, metal: 0.5 }),
    brown: S(C.brown, { rough: 0.6 }), blue: S(C.blue, { rough: 0.6 }), gy: S(C.gy, { rough: 0.6 }),
    sheath: S(C.sheath, { rough: 0.62 }),
    lever: S(C.lever, { rough: 0.5 }),
    char: S(C.char, { rough: 0.9 }),
    hole: solid(0x0b0b0c, { rough: 0.95 }),
    plaster: S(C.plaster, { rough: 0.9 }), paint: S(C.paint, { rough: 0.85 }), block: S(C.block, { rough: 0.95 }),
    cord: solid(C.cord, { rough: 0.62, coat: 0.12 }),
  };
  M.hole.userData.finish = false;
  // the tool's grain is for metal: plastics, plaster, rubber stay smooth
  for (const k of ["zinc", "white", "faceA", "faceB", "base", "shutter", "box", "plug", "brown", "blue", "gy", "sheath", "lever", "char", "plaster", "paint", "block", "cord"]) M[k].userData.finish = false;
  const cutLines = []; // the edge lines of what the section cuts: they fade as it opens

  const put = (part, geo, mat, o = {}) => {
    const mesh = addMesh(part, geo, mat, { edges: o.edges ?? false, edgeOpacity: o.edgeOpacity ?? 0.3, edgeWidth: o.edgeWidth });
    if (mat.userData.cut) mesh.customDepthMaterial = DEPTH;
    if (o.edges && mesh.children[0]) { const lm = mesh.children[0].material; lm.userData.base = lm.opacity; cutLines.push(lm); }
    return mesh;
  };

  /* ── the parts of post A (explode moves them along +z) ── */
  const parts = {};
  for (const name of Object.keys(EXPLODE)) if (name !== "span") { parts[name] = makePart(name); group.add(parts[name]); }
  const postB = makePart("postB");
  const wall = makePart("wall"); // the box, the cable, the conductors: in the wall, never exploded
  const wallCut = makePart("wallCut"); // the cut wall block: only with the section
  group.add(postB, wall, wallCut);

  /* ── THE FRAME (both posts): a cushioned top shell over a skirt to the wall ── */
  const FW = SOCKET.frame[0], FH = SOCKET.frame[1], FCX = XB / 2;
  {
    const top = rrect(new THREE.Shape(), FW, FH, 1.15, FCX, AY);
    top.holes.push(circle(0, AY, 2.47), circle(XB, AY, 2.47));
    put(parts.frame, plate(top, 0.47, { bevel: 0.22, round: 4, curveSegments: 40 }).translate(0, 0, SOCKET.face - 0.47), M.white, { edges: true, edgeOpacity: 0.22 });
    const skirt = rrect(new THREE.Shape(), FW - 0.1, FH - 0.1, 1.1, FCX, AY);
    skirt.holes.push(rrect(new THREE.Path(), FW - 0.7, FH - 0.7, 0.8, FCX, AY));
    put(parts.frame, plate(skirt, 0.6, { bevel: 0.04, round: 1 }), M.white);
  }

  /* ── one post (A or B) ── */
  const shutters = {};
  function post(xc, P, faceMat, withCut) {
    const pFace = P.face, pShut = P.shutter, pBase = P.base, pSup = P.support;
    // the face: the well (a lathe, its mouth flush with the frame), the flange behind the frame, the bottom with its holes
    put(pFace, onZ(lathe([[1.95, WB], [1.95, 0.86], [2.05, 0.96], [2.45, 0.96], [2.45, 0.6], [2.22, 0.6], [2.22, WB - 0.25], [1.95, WB - 0.25], [1.95, WB]], 96, { bevel: 0.035, round: 2 })).translate(xc, AY, 0), faceMat, { edges: withCut, edgeOpacity: 0.18 });
    const flange = rrect(new THREE.Shape(), 5.2, 5.2, 0.45, xc, AY);
    flange.holes.push(circle(xc, AY, 2.22));
    put(pFace, plate(flange, 0.24, { bevel: 0.05 }).translate(0, 0, 0.33), faceMat);
    const bottom = new THREE.Shape().absarc(xc, AY, 2.0, 0, TAU, false);
    bottom.holes.push(circle(xc - HX, AY, 0.27), circle(xc + HX, AY, 0.27), circle(xc, EARTH_Y, 0.27));
    put(pFace, plate(bottom, 0.25, { bevel: 0.03, curveSegments: 32 }).translate(0, 0, WB - 0.25), faceMat);
    // the shutter: a slide with two holes and a notch for the earth pin; closed, it stands 0.6 lower (its holes off the alvéoles)
    const sh = new THREE.Shape([[-1.75, -0.92], [1.75, -0.92], [1.75, 0.92], [0.38, 0.92], [0.38, 0.42], [-0.38, 0.42], [-0.38, 0.92], [-1.75, 0.92]].map(([x, y]) => new THREE.Vector2(xc + x, y)));
    sh.holes.push(circle(xc - HX, 0, 0.28), circle(xc + HX, 0, 0.28));
    const shutter = new THREE.Group();
    pShut.add(shutter);
    const shMesh = put(pShut, plate(sh, 0.15, { bevel: 0.03 }).translate(0, 0, SOCKET.shutter - 0.3), M.shutter);
    shMesh.removeFromParent(); shutter.add(shMesh);
    shutter.position.y = AY - 0.6;
    // the base: a moulded insulating body — a front plate, a narrower stepped back, side ribs, the earth pin's boss; two
    // contact cavities and the terminals' slot run through it
    const holes = (p) => { p.holes.push(rrect(new THREE.Path(), 1.22, 1.7, 0.12, xc - HX, AY), rrect(new THREE.Path(), 1.22, 1.7, 0.12, xc + HX, AY), rrect(new THREE.Path(), 3.1, 1.0, 0.1, xc, AY - 2.05)); return p; };
    put(pBase, plate(holes(rrect(new THREE.Shape(), 4.8, 4.8, 0.55, xc, AY)), 0.55, { bevel: 0.1 }).translate(0, 0, -1.6), M.base, { edges: withCut, edgeOpacity: 0.25 });
    put(pBase, plate(holes(rrect(new THREE.Shape(), 4.1, 4.4, 0.7, xc, AY)), 2.25, { bevel: 0.16, round: 3 }).translate(0, 0, -3.85), M.base, { edges: withCut, edgeOpacity: 0.2 });
    const ribs = [];
    for (const sx of [-1, 1]) for (const dy of [-1.3, 0, 1.3]) ribs.push(box(0.32, 0.3, 2.0, 0.06).translate(xc + sx * 2.1, AY + dy, -2.65));
    ribs.push(onZ(cyl(0.36, 0.3, 0.05, 32)).translate(xc, EARTH_Y, -1.15));
    put(pBase, mergeGeometries(ribs), M.base);
    // THE SOCKET'S EARTH PIN (France): brass, from the base through the shutter's notch and the well's bottom, 1.3 proud
    put(pBase, mergeGeometries([
      onZ(lathe([[0, -2.6], [0.24, -2.6], [0.24, 0.66], [0.2, 0.77], [0.1, 0.81], [0, 0.81]], 32, { bevel: 0.02 })),
      onZ(cyl(0.33, 0.2, 0.04, 32)).translate(0, 0, -1.0),
    ]).translate(xc, EARTH_Y, 0), M.earth);
    // the support (galvanised steel) on the wall, its two claws in the box, their screws
    const sup = rrect(new THREE.Shape(), 6.9, 7.2, 0.35, xc, AY);
    sup.holes.push(rrect(new THREE.Path(), 5.0, 5.0, 0.3, xc, AY));
    put(pSup, plate(sup, 0.18, { bevel: 0.03 }).translate(0, 0, 0.05), M.zinc, { edges: withCut, edgeOpacity: 0.2 });
    for (const s of [-1, 1]) {
      put(pSup, box(0.42, 1.8, 2.3, 0.06).translate(xc + s * 2.72, AY, -1.05), M.zinc);
      put(pSup, box(0.1, 1.5, 1.0, 0.03).rotateY(s * 0.42).translate(xc + s * 2.98, AY, -1.7), M.zinc);
      put(pSup, onZ(cyl(0.3, 0.14, 0.04, 24)).translate(xc + s * 2.72, AY, 0.3), M.steel);
      put(pSup, box(0.06, 0.42, 0.08, 0.01).translate(xc + s * 2.72, AY, 0.37), M.hole);
      put(pSup, onZ(cyl(0.1, 2.3, 0.02, 12)).translate(xc + s * 2.72, AY + 0.62, -1.0), M.steel);
    }
    return shutter;
  }
  shutters.A = post(0, parts, M.faceA, true);
  const PB = { face: postB, shutter: postB, base: postB, support: postB };
  shutters.B = post(XB, PB, M.faceB, false);

  /* ── THE FLUSH BOXES (in the wall) ── */
  const boxGeo = onZ(lathe([[0, -4.0], [3.35, -4.0], [3.35, 0.0], [3.6, 0.0], [3.6, 0.08], [3.2, 0.08], [3.2, -3.86], [0, -3.86], [0, -4.0]], 96, { bevel: 0.03 }));
  put(wall, boxGeo.clone().translate(0, AY, 0), M.box);
  put(wall, boxGeo.clone().translate(XB, AY, 0), M.box);

  /* ── THE CONTACTS (post A): two leaves hinged at their root, a spring band, the U, the tail ── */
  const LEAF_UP = [[-2.72, 0.66], [-2.5, 0.52], [-2.28, 0.305], [-1.36, 0.305], [-1.12, 0.5]]; // (z, y − AY), inner face at 0.245
  const HINGE = [-2.62, 0.6];
  const CLOSE_ANG = 0.14;
  const leaves = []; // [mesh, sign]
  let crater = null;
  // (retouche 13/12) the burn wider (0.5 → 0.85, and back toward the hinge): the whole lip eaten black, not a gold ring
  M.brassWorn = cutMat(solid(C.brass, { rough: 0.27, metal: 0.5 }), { b0: [0, -0.35, LIP - HINGE[0], 0.85], b1: [0, -0.25, LIP - HINGE[0] - 0.45, 0.6] });
  M.slag = cutMat(solid(0x2b2118, { rough: 0.62, metal: 0.35 })); // the metal that ran and froze on the lip: burnt, dark
  for (const xc of [-HX, HX]) {
    for (const s of [1, -1]) {
      const pts = LEAF_UP.map(([z, y]) => [z - HINGE[0], s * y - s * HINGE[1]]);
      const g = zyPlate(strip(pts, 0.12), 0.7, 0);
      const worn = xc < 0 && s > 0;
      const leaf = put(parts.contacts, g, worn ? M.brassWorn : M.brass);
      leaf.position.set(xc, AY + s * HINGE[1], HINGE[0]);
      leaves.push([leaf, s]);
      if (worn) {
        // the crater on the lip: a dark pit and a rim of metal that ran and froze (`wear`)
        crater = new THREE.Group();
        const pit = new THREE.Mesh(new THREE.SphereGeometry(0.2, 20, 12), M.char);
        pit.scale.set(1, 0.55, 1.3);
        const rim = new THREE.Mesh(new THREE.TorusGeometry(0.21, 0.045, 8, 24).rotateX(Math.PI / 2), M.slag);
        for (const m of [pit, rim]) { m.customDepthMaterial = DEPTH; crater.add(m); }
        crater.position.set(0, -0.36, LIP + 0.02 - HINGE[0]);
        leaf.add(crater);
        parts.contacts.userData.part.mats.add(M.char).add(M.slag);
      }
    }
    put(parts.contacts, box(0.7, 1.5, 0.22, 0.05).translate(xc, AY, -2.78), M.brass);
    put(parts.contacts, zyPlate(strip([[-2.85, -0.7], [-2.98, -0.95], [-2.98, -1.62]], 0.12), 0.5, xc), M.brass).position.y = AY;
  }
  const springs = [];
  for (const xc of [-HX, HX]) {
    const ring = rrect(new THREE.Shape(), 0.96, 0.95, 0.14, xc, 0);
    ring.holes.push(rrect(new THREE.Path(), 0.76, 0.75, 0.07, xc, 0));
    const m = put(parts.contacts, plate(ring, 0.35, { bevel: 0.03 }).translate(0, 0, -2.06), M.steel);
    m.position.y = AY;
    springs.push(m);
  }

  /* ── THE TERMINALS (post A): phase x −0.95 (cut through its middle), earth x 0, neutral x +0.95 ── */
  const TERM_Y = AY - 2.1, TERM_Z = -3.3;
  const termX = [-HX, 0, HX];
  for (const x of termX) {
    put(parts.terminals, box(0.75, 0.8, 1.0, 0.06).translate(x, TERM_Y, TERM_Z), M.brass);
    put(parts.terminals, box(0.5, 0.05, 0.78, 0.015).translate(x, TERM_Y + 0.16, TERM_Z), M.steel); // the blade pressing the copper
    put(parts.terminals, box(0.62, 0.14, 0.85, 0.05).rotateX(-0.18).translate(x, TERM_Y + 0.5, TERM_Z - 0.08), M.lever);
    put(parts.terminals, rodGeo([x, TERM_Y - 0.42, TERM_Z], [x, TERM_Y + 0.12, TERM_Z], 0.075, 12), M.copper); // the bare end
  }

  /* ── THE CABLE OF THE INSTALLATION: up the cavity from below, into the box through its back; three conductors ── */
  const SHEATH_END = new V3(1.2, AY - 2.65, -3.5);
  put(wall, new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new V3(1.9, 3, -5.0), new V3(1.9, 14.5, -5.0), new V3(1.45, AY - 3.0, -4.5), new V3(1.25, AY - 2.7, -3.95), SHEATH_END.clone()]), 48, 0.42, 14, false), M.sheath);
  const unitRod = new THREE.CylinderGeometry(1, 1, 1, 14, 1).translate(0, 0.5, 0);
  const conductors = [
    { mat: M.brown, x: -HX, off: [-0.12, 0.1] }, { mat: M.gy, x: 0, off: [0, 0.14] }, { mat: M.blue, x: HX, off: [0.12, 0.1] },
  ].map((c) => {
    const ins = put(wall, unitRod, c.mat);
    const core = put(wall, unitRod, M.copper);
    return { ...c, ins, core, a: new V3(SHEATH_END.x + c.off[0], SHEATH_END.y + c.off[1], SHEATH_END.z + 0.1) };
  });

  /* ── THE CUT WALL (SECTION.box, with `half` only): paint skin, plaster board with the box's bite, the blockwork ── */
  {
    const [x0, x1] = SECTION.box.x, [y0, y1] = SECTION.box.y, R = SOCKET.box.r, h = Math.sqrt(R * R - x1 * x1);
    const a0 = Math.atan2(-h, x1), a1 = Math.atan2(h, x1);
    const sh = new THREE.Shape();
    sh.moveTo(x0, y0); sh.lineTo(x1, y0); sh.lineTo(x1, AY - h);
    sh.absarc(0, AY, R, a0 + TAU, a1, true);
    sh.lineTo(x1, y1); sh.lineTo(x0, y1); sh.lineTo(x0, y0);
    put(wallCut, plate(sh, 0.04, { bevel: 0.005, round: 1 }).translate(0, 0, -0.045), M.paint);
    put(wallCut, plate(sh, 1.25, { bevel: 0.01, round: 1 }).translate(0, 0, -1.3), M.plaster);
    put(wallCut, box(x1 - x0 + 16, y1 - y0 + 10, 2.0, 0.02).translate((x0 + x1 + 16) / 2, AY, -7.1), M.block);
  }

  /* ── THE PLUG: class II, round, ribbed grip, strain relief, two nickel pins; inside, the crimps and the conductors ── */
  const plugAt = new THREE.Group();
  parts.plug.add(plugAt);
  const plugPart = makePart("plugBody");
  plugAt.add(plugPart);
  plugPart.userData.part.mats = parts.plug.userData.part.mats;
  put(plugPart, onZ(lathe([[0, 0], [1.7, 0], [1.8, 0.1], [1.8, 1.5], [1.87, 1.62], [2.02, 1.76], [2.06, 1.98], [2.06, 3.22], [1.92, 3.74], [1.56, 4.08], [0.86, 4.24], [0, 4.24]], 96, { bevel: 0.05, round: 2 })), M.plug, { edges: true, edgeOpacity: 0.28 });
  {
    const ribs = [];
    for (let i = 0; i < 14; i++) ribs.push(box(0.3, 0.16, 1.1, 0.06).translate(0, 2.08, 2.58).rotateZ((i / 14) * TAU + 0.11));
    put(plugPart, mergeGeometries(ribs), M.plug);
    const relief = [onZ(lathe([[0, 4.0], [0.86, 4.0], [0.8, 4.6], [0.73, 5.3], [0.64, 6.0], [0.54, 6.7], [0.47, 7.1], [0, 7.1]], 48, { bevel: 0.03 }))];
    for (const [z, r] of [[4.7, 0.8], [5.3, 0.73], [5.9, 0.65], [6.5, 0.57]]) relief.push(new THREE.TorusGeometry(r, 0.055, 8, 40).translate(0, 0, z));
    put(plugPart, mergeGeometries(relief.map((g) => (g.index ? g.toNonIndexed() : g)).map((g) => { g.deleteAttribute("uv"); return g; })), M.plug);
  }
  put(plugPart, onZ(cyl(0.3, 0.03, 0.005, 24)).translate(0, SOCKET.earth.dy, -0.01), M.hole); // the hole facing the earth pin
  const pinGeo = onZ(lathe([[0, -PIN_L], [0.16, -PIN_L], [PIN_R, -PIN_L + 0.09], [PIN_R, 0.7], [0, 0.7]], 40, { bevel: 0.02 }));
  put(plugPart, pinGeo.clone().translate(-HX, 0, 0), M.nickelWorn);
  put(plugPart, pinGeo.clone().translate(HX, 0, 0), M.nickel);
  for (const [x, ins] of [[-HX, M.brown], [HX, M.blue]]) {
    put(plugPart, onZ(cyl(0.31, 0.9, 0.04, 24)).translate(x, 0, 0.95), M.brass); // the crimp
    put(plugPart, rodGeo([x, 0, 1.3], [x, 0, 2.8], 0.14), ins);
    put(plugPart, rodGeo([x, 0, 2.8], [x * 0.3, 0, 4.1], 0.14), ins);
    put(plugPart, rodGeo([x, 0, 1.2], [x, 0, 2.8], 0.075, 12), M.copper);
    put(plugPart, rodGeo([x, 0, 2.8], [x * 0.3, 0, 4.1], 0.075, 12), M.copper);
  }
  const RELIEF_END = 6.9;

  /* ── THE CORD: from the relief down to CORD.drop (salon.js goes on from there) ── */
  const cord = dynTube(44, 12, M.cord);
  cord.rad.fill(PLUG.cord);
  cord.mesh.castShadow = true;
  cord.mesh.receiveShadow = true;
  group.add(cord.mesh);
  const DROP = new V3(...CORD.drop), TAN = new V3(...CORD.tangent).normalize();

  /* ── THE EVENT (world coordinates, recomputed every frame) ── */
  const fx = new THREE.Group();
  fx.name = "event";
  group.add(fx);
  const SIGNAL = new THREE.Color(BRAND.signal);
  const HOT = new THREE.Color(1.0, 0.9, 0.74);
  // the contact patch, in the cut plane: top and bottom interfaces leaf/pin (dark signal: a heat, not a neon)
  const patchMat = glow(BRAND.signal, 0.6);
  const patchGeo = new THREE.PlaneGeometry(1, 1).rotateY(-Math.PI / 2);
  const patches = [1, -1].map(() => { const m = new THREE.Mesh(patchGeo, patchMat); m.renderOrder = 6; fx.add(m); return m; });
  // the hot point, the bead / molten bridge, the burst
  const heatFl = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), flareMat(0xfff0dc, BRAND.signal, 0.3));
  const moltenMat = glow(0xff9a50, 2.2);
  const bead = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 12), moltenMat);
  const neckPts = [];
  for (let i = 0; i <= 16; i++) { const t = i / 16; neckPts.push(new THREE.Vector2(Math.max(0.001, Math.sin((Math.PI / 2) * Math.min(1, Math.min(t, 1 - t) * 8)) * (1 - 0.6 * Math.sin(Math.PI * t))), t)); }
  const neck = new THREE.Mesh(new THREE.LatheGeometry(neckPts, 16), moltenMat);
  const burstFl = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), flareMat(0xfff4e6, BRAND.signal, 0.35));
  // THE ARC: a white-hot core, a signal sheath, a halo; and outside, the light out of the gap round the plug
  const arcCore = dynTube(14, 6, glow(0xfff1de, 2.7));
  const arcSheath = dynTube(14, 8, glow(BRAND.signal, 1.3, { additive: true }));
  const arcFl = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), flareMat(0xfff4e8, BRAND.signal, 0.16));
  const spillFl = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), flareMat(0xfff0dc, BRAND.signal, 0.12));
  for (const m of [heatFl, bead, neck, burstFl, arcCore.mesh, arcSheath.mesh, arcFl, spillFl]) { m.frustumCulled = false; m.renderOrder = 10; fx.add(m); }
  arcSheath.mesh.renderOrder = 11;
  const arcLight = new THREE.PointLight(0xffb07a, 0, 5, 2);
  const spillLight = new THREE.PointLight(0xff9c62, 0, 90, 2);
  const heartLight = new THREE.PointLight(0xfff2e2, 0, 6, 2); // short reach: the contacts, never the white frame and face exploded toward the lens
  fx.add(arcLight, spillLight, heartLight);
  // the droplets: inside (from the point, small) and outside (out of the gap, larger)
  const dropMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(1, 1, 1).multiplyScalar(2.4), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false });
  const N_IN = 30, N_OUT = 48;
  const dropsIn = streaks(N_IN, dropMat), dropsOut = streaks(N_OUT, dropMat);
  fx.add(dropsIn, dropsOut);
  const R = rng(75);
  const mkDrops = (n, inner) => Array.from({ length: n }, () => {
    const a = inner ? mix(-0.5, 3.6, R()) : mix(1.85, 4.2, R()); // around the gap: the −x side, toward the camera of the hook
    const d = inner
      ? new V3(Math.cos(a) * 0.55 - 0.45 * R(), Math.sin(a) * 0.6 + 0.5, 0.6 + 0.8 * R()).normalize()
      : new V3(Math.cos(a) * 0.75 - 0.2, Math.sin(a) * 0.55 + 0.45, 0.55 + 0.7 * R()).normalize();
    return { a, d, ph: R(), per: inner ? mix(45, 120, R()) : mix(70, 170, R()), sp: inner ? mix(0.006, 0.02, R()) : mix(0.03, 0.08, R()), w: inner ? mix(0.012, 0.022, R()) : mix(0.07, 0.11, R()), rank: R() };
  });
  const DIN = mkDrops(N_IN, true), DOUT = mkDrops(N_OUT, false);
  // the current (`flow`): veille pulses along the phase path
  const pulseMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(BRAND.veille).multiplyScalar(1.9), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false });
  const N_PULSE = 40;
  const pulses = streaks(N_PULSE, pulseMat);
  fx.add(pulses);
  const PATH_N = 18;
  const path = Array.from({ length: PATH_N }, () => new V3());
  const pathS = new Float32Array(PATH_N);
  const setPt = (n, x, y, z) => { path[n].set(x, y, z); return n + 1; };

  /* ── anchors (they follow the exploded view) ── */
  const A = {
    socket: anchor(parts.face, 0, AY, WB),
    socketB: anchor(postB, XB, AY, 0.5),
    plug: anchor(plugAt, 0, 0, PLUG.body),
    point: anchor(parts.contacts, -HX, AY + 0.25, LIP),
    lip: anchor(parts.contacts, -HX, AY + 0.3, LIP),
    contact: anchor(parts.contacts, -HX, AY + 0.5, -1.8),
    alveole: anchor(parts.face, -HX, AY, WB),
    terminal: anchor(parts.terminals, -HX, TERM_Y, TERM_Z),
    wallCable: anchor(wall, 1.6, AY - 4.5, -4.8),
    cord: anchor(group, CORD.drop[0], CORD.drop[1] + 3, CORD.drop[2] - 4),
  };

  /* ── scratch (nothing allocated in update) ── */
  const v0 = new V3(), v1 = new V3(), v2 = new V3(), v3 = new V3(), vT = new V3(), vL = new V3(), vP = new V3(), vD = new V3();
  const q = new THREE.Quaternion(), qRest = new THREE.Quaternion(), qTug = new THREE.Quaternion();
  const eul = new THREE.Euler();
  const mtx = new THREE.Matrix4(), scl = new V3(), col = new THREE.Color();
  qRest.setFromUnitVectors(new V3(0, 0, 1), new V3(0.42, 0, 0.9).normalize());
  qRest.multiply(new THREE.Quaternion().setFromAxisAngle(new V3(0, 0, 1), 0.5));
  const REST = new V3(-2.6, 2.06, 8.5);
  const setStreak = (mesh, i, tail, head, w, k, c) => {
    vD.subVectors(head, tail);
    const len = vD.length();
    if (len < 1e-5 || w <= 0 || k <= 0.002) { mtx.makeScale(0, 0, 0); mesh.setMatrixAt(i, mtx); return; }
    q.setFromUnitVectors(Y, vD.multiplyScalar(1 / len));
    scl.set(w, len, w);
    mtx.compose(tail, q, scl);
    mesh.setMatrixAt(i, mtx);
    col.copy(c).multiplyScalar(k);
    mesh.setColorAt(i, col);
  };
  const placeRod = (mesh, a, b, r) => {
    vD.subVectors(b, a);
    const len = Math.max(1e-4, vD.length());
    mesh.quaternion.setFromUnitVectors(Y, vD.multiplyScalar(1 / len));
    mesh.position.copy(a);
    mesh.scale.set(r, len, r);
  };
  const cHot = new THREE.Color(), cTmp = new THREE.Color();
  const EARTH_C = M.earth.color.clone(), EARTH_DIM = new THREE.Color(0x2e2820);
  // (retouche p3) what is not the subject steps back: in section the plastics and the support darken (the pin, the brass lips
  // and the arc read alone); in the exploded view the white plastics go satin (no clear coat glare, a touch less white)
  const QUIET = ["white", "faceA", "faceB", "base", "shutter", "zinc"].map((k) => ({ m: M[k], c: M[k].color.clone(), r: M[k].roughness, cc: M[k].clearcoat ?? 0, white: k === "white" || k.startsWith("face") }));

  return {
    group, A,
    /** P: pull explode half heat melt burst arc spray flick flow wear soot tug room mood (world.js FIRST). */
    update(P, time, px) {
      void px;
      const pull = Math.max(0, P.pull), ex = clamp01(P.explode), half = clamp01(P.half), flick = P.flick || 0;
      const arc = clamp01(P.arc), spray = clamp01(P.spray), heat = clamp01(P.heat), melt = clamp01(P.melt), burst = clamp01(P.burst);

      /* the exploded view */
      for (const name in parts) parts[name].position.z = explodeOf(ex, name);
      const zPlug = explodeOf(ex, "plug"), zC = explodeOf(ex, "contacts"), zT = explodeOf(ex, "terminals"), zSh = explodeOf(ex, "shutter");
      parts.plug.position.z = 0;
      // (retouche 13/12) the white frame flies at the lens on « l'ouvre »: it leaves as it passes the camera (ex 0.06 → 0.1,
      // ≈ 0.07 s, as it lifts), never a white blur over half the picture; back whole as soon as the view closes
      setPartOpacity(parts.frame, 1 - sm(0.06, 0.1, ex));

      /* the section: the plane sweeps in from the left; the edge lines of what it cuts fade */
      const hs = half * half * (3 - 2 * half);
      CUT.uCut.value = half > 0.002 ? 1 : 0;
      CUT.uPlane.value = mix(-12, SECTION.x, hs);
      wallCut.visible = half > 0.002;
      for (const lm of cutLines) lm.opacity = lm.userData.base * (1 - sm(0, 0.35, half));

      /* the plug: out along +z, tilted by the tug, falling to the parquet past the socket's face */
      const fall = sm(PULL.face, PULL.out, pull);
      const fallY = fall * fall;
      const axial = WB + pull + zPlug;
      eul.set(0.13 * clamp01(P.tug), 0.09 * clamp01(P.tug), 0);
      qTug.setFromEuler(eul);
      q.copy(qTug).slerp(qRest, sm(0, 0.8, fall));
      plugAt.quaternion.copy(q);
      plugAt.position.set(mix(0, REST.x, fall), mix(AY, REST.y, fallY), mix(axial, REST.z, fall));
      const tipZ = axial - PIN_L; // the pins' tips (the plug on its axis)
      const inside = fall < 0.002;

      /* the contacts: the leaves open round the pin, close when it leaves; the spring follows */
      const open = inside ? sm(-1.2, -1.42, tipZ - zC) : 0;
      for (const [leaf, s] of leaves) leaf.rotation.x = s * CLOSE_ANG * (1 - open);
      for (const m of springs) m.scale.y = 1 - 0.12 * (1 - open);
      /* the shutter: down (closed) unless the pins push through */
      const shOpen = inside ? sm(-0.55, -0.95, tipZ - zSh) : 0;
      shutters.A.position.y = AY - 0.6 * (1 - shOpen); // the shutter's outline is drawn round y 0
      shutters.B.position.y = AY - 0.6;

      /* the conductors of the wall: from the sheath, stretched to their terminals */
      for (const c of conductors) {
        v1.set(c.x, TERM_Y - 0.42, TERM_Z + zT);
        placeRod(c.ins, c.a, v1, 0.14);
        placeRod(c.core, c.a, v1, 0.075);
      }

      /* the cord: a Bézier from the relief to the drop; taut and kinked with the tug */
      const tug = clamp01(P.tug);
      v0.set(0, 0, RELIEF_END).applyQuaternion(q).add(plugAt.position);
      vT.set(0, 0, 1).applyQuaternion(q);
      v1.copy(v0).addScaledVector(vT, mix(3.2, 0.5, tug)); v1.y -= mix(1.0, 0, tug);
      v2.copy(DROP).addScaledVector(TAN, -mix(5.5, 1.2, tug));
      v3.copy(DROP);
      if (tug > 0) { vP.lerpVectors(v0, v3, 0.34); v1.lerp(vP, tug * 0.85); vP.lerpVectors(v0, v3, 0.68); v2.lerp(vP, tug * 0.85); }
      bezier(cord, v0, v1, v2, v3);
      cord.commit();
      const mid = cord.nSeg >> 1;
      A.cord.position.set(cord.pts[mid * 3], cord.pts[mid * 3 + 1], cord.pts[mid * 3 + 2]);

      /* THE EVENT — the lip of the left contact's upper leaf, the pin's tip */
      const patch = patchOf(pull);
      const touching = inside && pull < PULL.part;
      vL.set(-HX, AY + 0.25, LIP + zC); // the lip (the last point of contact)
      vT.set(-HX, AY + PIN_R - 0.02, tipZ + 0.03); // the pin's tip, its upper rim
      const gap = Math.max(0, vT.z - vL.z);
      const fk = 0.8 + 0.12 * Math.sin(flick * 0.83) * Math.sin(flick * 0.31 + 1.7) + 0.08 * Math.sin(flick * 2.3 + 0.4);
      const iNow = Math.abs(currentAt(flick)); // 50 Hz: the arc breathes with the current
      void ZERO_MS;

      // the contact patch (in the cut plane), shrinking to the point; hot as it narrows
      const showPatch = touching && half > 0.5 && ex < 0.02;
      const zb = Math.max(tipZ + 0.05, -2.3 + zC), zf = LIP + zC;
      for (let i = 0; i < 2; i++) {
        const m = patches[i], s = i === 0 ? 1 : -1;
        m.visible = showPatch && (i === 0 || patch > 0.02);
        const len = Math.max(0.03, zf - zb);
        m.scale.set(1, 0.05, len);
        m.position.set(CUT.uPlane.value - 0.012, AY + s * (PIN_R + 0.012), zf - len / 2);
      }
      setGlow(patchMat, 0.45 + 1.6 * heat * (1 - patch));
      // the hot point
      heatFl.visible = heat > 0.01 && (touching || melt > 0.01) && ex < 0.02;
      heatFl.position.copy(vL);
      heatFl.material.uniforms.uR.value = 0.05 + 0.07 * heat;
      heatFl.material.uniforms.uMin.value = 3;
      heatFl.material.uniforms.uK.value = mix(0.5, 2.2, heat * heat) * (1 - burst);
      heatFl.material.uniforms.uCoreW.value = 0.12 + 0.3 * heat;
      // the bead (still touching) and the molten bridge (across the gap)
      const molten = melt > 0.01 && burst < 0.35 && inside && ex < 0.02;
      bead.visible = molten && gap < 0.03;
      bead.position.copy(vL);
      bead.scale.setScalar(0.025 + 0.06 * Math.min(1, melt / 0.4));
      neck.visible = molten && gap >= 0.03;
      if (neck.visible) {
        const st = sm(0.4, 1, melt);
        placeRod(neck, vL, vT, 0.05 * (1 - 0.35 * st));
        neck.scale.x = neck.scale.z = 0.055 * (1 - 0.3 * st) * (1 - burst * 2);
      }
      setGlow(moltenMat, 2.0 + 0.5 * heat);
      // the burst of metal vapour
      burstFl.visible = burst > 0.01 && ex < 0.02;
      vP.lerpVectors(vL, vT, 0.5);
      burstFl.position.copy(vP);
      // (retouche 13/12) a hard white pin-point, never a ball: the sheaf of droplets (`spray`) is what bursts
      burstFl.material.uniforms.uR.value = 0.05 + 0.16 * burst;
      burstFl.material.uniforms.uMin.value = 4 + 8 * burst;
      burstFl.material.uniforms.uK.value = 2.4 * Math.sin(Math.PI * Math.min(1, burst * 1.1 + 0.05)) * (0.6 + 0.4 * fk) + 1.2 * burst;

      // THE ARC: between the lip and the pin's tip, bowed up and alive on `flick`
      const arcOn = arc > 0.01 && inside && ex < 0.02;
      arcCore.mesh.visible = arcSheath.mesh.visible = arcFl.visible = arcOn;
      const glowK = arc * fk * (0.75 + 0.25 * iNow);
      if (arcOn) {
        const span = Math.max(0.06, gap);
        for (let i = 0; i <= arcCore.nSeg; i++) {
          const u = i / arcCore.nSeg, env = Math.sin(Math.PI * u);
          const j1 = Math.sin(flick * 0.9 + i * 1.7) * Math.sin(flick * 0.37 + i * 0.6);
          const j2 = Math.sin(flick * 1.3 + i * 2.3 + 1.1);
          const x = mix(vL.x, vT.x, u) + env * (0.05 + 0.25 * span) * j2 * 0.5;
          const y = mix(vL.y, vT.y, u) + env * (0.06 + 0.35 * span) * (0.8 + 0.3 * j1);
          const z = mix(vL.z, vT.z, u) + env * 0.08 * span * j1;
          arcCore.pts[i * 3] = arcSheath.pts[i * 3] = x; arcCore.pts[i * 3 + 1] = arcSheath.pts[i * 3 + 1] = y; arcCore.pts[i * 3 + 2] = arcSheath.pts[i * 3 + 2] = z;
          arcCore.rad[i] = (0.017 + 0.016 * env) * (0.7 + 0.3 * arc);
          arcSheath.rad[i] = (0.05 + 0.07 * env) * arc;
        }
        arcCore.commit(); arcSheath.commit();
        setGlow(arcCore.mesh.material, 2.8 * Math.min(1, 0.4 + glowK));
        setGlow(arcSheath.mesh.material, 1.4 * glowK);
        vP.set(arcCore.pts[21], arcCore.pts[22], arcCore.pts[23]);
        arcFl.position.copy(vP);
        arcFl.material.uniforms.uR.value = 0.22 + 0.2 * arc;
        arcFl.material.uniforms.uMin.value = 22;
        arcFl.material.uniforms.uK.value = 1.25 * glowK;
      }
      arcLight.position.set(vL.x - 0.15, vL.y + 0.15, vL.z + 0.1);
      arcLight.intensity = arcOn ? 5 * glowK + 4 * burst : 4 * burst * (inside ? 1 : 0);
      // what escapes out of the gap round the plug (the spark seen from the room); not in section
      const outK = (arcOn ? glowK : 0) * (1 - hs) * (1 - sm(PULL.alveole, PULL.face, pull) * 0.5);
      spillFl.visible = outK > 0.01;
      spillFl.position.set(-1.75, AY + 0.55, SOCKET.face + 0.12);
      const big = sm(0.7, 1, spray); // the full burst (the climax, spray 1) throws a bigger flash out of the gap; the hook's 0.6 is untouched
      spillFl.material.uniforms.uR.value = 0.32 + 0.18 * arc + 0.14 * big;
      spillFl.material.uniforms.uMin.value = 9;
      spillFl.material.uniforms.uK.value = 1.6 * outK * (1 + 0.25 * big);
      spillLight.position.set(-2.4, AY + 0.9, SOCKET.face + 1.2 + 1.6 * big); // the burst's light stands off the plate: an orange wash, not a burnt pool
      spillLight.intensity = 45 * outK * (1 + 0.6 * big);
      heartLight.position.set(-2.5, AY + 2.6, zC + 1.6);
      heartLight.intensity = 28 * sm(0.3, 0.9, ex);
      // in section the socket's earth pin (brass, right above the phase pin) steps back: the pin and its contact read alone
      M.earth.color.copy(EARTH_C).lerp(EARTH_DIM, Math.max(0.8 * hs, 0.45 * ex));
      // satin: the exploded view, the section, and the climax's full burst (spray > 0.7: the plate's sun side seen grazing
      // would glare); the hook's spray 0.6 is untouched
      const satin = Math.max(ex, hs, sm(0.7, 1, spray));
      for (const w of QUIET) {
        w.m.color.copy(w.c).multiplyScalar((1 - 0.6 * hs * (1 - ex)) * (w.white ? 1 - 0.2 * satin : 1));
        w.m.roughness = w.r + (0.66 - w.r) * satin;
        if (w.cc > 0) w.m.clearcoat = w.cc + (0.04 - w.cc) * satin;
      }

      // the droplets, on `flick`: frozen when it holds (the freeze-frame of « lequel ? »)
      const nIn = spray * N_IN * (inside && ex < 0.02 ? 1 : 0);
      vP.lerpVectors(vL, vT, 0.5);
      for (let i = 0; i < N_IN; i++) {
        const d = DIN[i];
        if (d.rank * N_IN >= nIn) { setStreak(dropsIn, i, vP, vP, 0, 0, HOT); continue; }
        const age = fract(flick / d.per + d.ph), t = age * d.per;
        v1.copy(vP).addScaledVector(d.d, d.sp * t); v1.y -= 0.00002 * t * t;
        v2.copy(d.d).multiplyScalar(d.sp); v2.y -= 0.00004 * t;
        v0.copy(v1).addScaledVector(v2, -11);
        cHot.copy(HOT).lerp(SIGNAL, sm(0.1, 0.8, age));
        setStreak(dropsIn, i, v0, v1, d.w, (1 - age) * (1 - age) * 1.1, cHot);
      }
      const nOut = spray * N_OUT * (1 - 0.35 * hs) * (inside ? 1 : 0) * (pull > PULL.part ? 1 : 0); // the burst flies out of the cut too (climax)
      for (let i = 0; i < N_OUT; i++) {
        const d = DOUT[i];
        if (d.rank * N_OUT >= nOut) { setStreak(dropsOut, i, vP, vP, 0, 0, HOT); continue; }
        const age = fract(flick / d.per + d.ph), t = age * d.per;
        v3.set(Math.cos(d.a) * 1.88, AY + Math.sin(d.a) * 1.88, SOCKET.face + 0.05);
        v1.copy(v3).addScaledVector(d.d, d.sp * t); v1.y -= 0.00018 * t * t;
        v2.copy(d.d).multiplyScalar(d.sp); v2.y -= 0.00036 * t;
        v0.copy(v1).addScaledVector(v2, -13);
        cHot.copy(HOT).lerp(SIGNAL, sm(0.05, 0.7, age));
        setStreak(dropsOut, i, v0, v1, d.w, (1 - age) * 1.1, cHot);
      }
      dropsIn.instanceMatrix.needsUpdate = dropsOut.instanceMatrix.needsUpdate = true;
      if (dropsIn.instanceColor) dropsIn.instanceColor.needsUpdate = true;
      if (dropsOut.instanceColor) dropsOut.instanceColor.needsUpdate = true;

      /* the current (`flow`): pulses along the phase path, seen in section only */
      const fl = clamp01(P.flow) * sm(0.6, 1, half) * (1 - 0.88 * arc); // while the arc burns it is the one neon: the current fades to a trace
      pulses.visible = fl > 0.01;
      if (pulses.visible) {
        const xp = CUT.uPlane.value - 0.02;
        let n = 0;
        n = setPt(n, 1.5, 6, -5.0); n = setPt(n, 1.5, 14.5, -5.0); n = setPt(n, 1.0, AY - 3.0, -4.5); n = setPt(n, 0.8, AY - 2.65, -3.6);
        n = setPt(n, xp, TERM_Y - 0.42, TERM_Z + zT); n = setPt(n, xp, TERM_Y + 0.1, TERM_Z + zT);
        n = setPt(n, xp, AY - 1.62, -2.98 + zC); n = setPt(n, xp, AY - 0.7, -2.85 + zC); n = setPt(n, xp, AY, -2.7 + zC); n = setPt(n, xp, AY + 0.45, -2.4 + zC);
        if (touching) { n = setPt(n, xp, AY + 0.3, mix(-1.8, LIP, 1 - patch) + zC); n = setPt(n, xp, AY + 0.1, mix(-1.8, LIP, 1 - patch) + zC); }
        else { n = setPt(n, xp, AY + 0.3, LIP + zC); n = setPt(n, xp, vT.y, vT.z); }
        n = setPt(n, xp, AY, axial + 0.4); n = setPt(n, xp, AY, axial + 2.8); n = setPt(n, -0.5, AY, axial + 4.1); n = setPt(n, -0.45, AY, axial + RELIEF_END);
        while (n < PATH_N) { path[n].copy(path[n - 1]); n++; }
        pathS[0] = 0;
        for (let i = 1; i < PATH_N; i++) pathS[i] = pathS[i - 1] + path[i].distanceTo(path[i - 1]);
        const total = pathS[PATH_N - 1];
        for (let k = 0; k < N_PULSE; k++) {
          const s = fract(k / N_PULSE + time * 0.09) * total;
          let i = 1;
          while (i < PATH_N - 1 && pathS[i] < s) i++;
          const segL = Math.max(1e-4, pathS[i] - pathS[i - 1]);
          const u = clamp01((s - pathS[i - 1]) / segL);
          v1.lerpVectors(path[i - 1], path[i], u);
          v2.subVectors(path[i], path[i - 1]).normalize();
          v0.copy(v1).addScaledVector(v2, -0.22);
          const near = Math.exp(-v1.distanceToSquared(vL) / 0.15);
          cTmp.setRGB(1, 1, 1);
          setStreak(pulses, k, v0, v1, 0.03 + 0.012 * near, fl * (0.8 + 1.2 * near), cTmp);
        }
        pulses.instanceMatrix.needsUpdate = true;
        if (pulses.instanceColor) pulses.instanceColor.needsUpdate = true;
      }

      /* the wear: the lip's crater, the pin's blackened tip; the soot round post A's alvéoles */
      const wear = clamp01(P.wear);
      crater.visible = wear > 0.01;
      crater.scale.setScalar(0.2 + 0.8 * wear);
      M.brassWorn.userData.cut.uBurnK.value = wear;
      M.nickelWorn.userData.cut.uBurnK.value = 0.85 * wear;
      M.faceA.userData.cut.uBurnK.value = clamp01(P.soot);
      M.white.userData.cut.uBurnK.value = clamp01(P.soot);
      void P.room; void P.mood;
    },
  };
}
