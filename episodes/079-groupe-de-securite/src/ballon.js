// DOSSIER 079 — THE WATER HEATER in 069's laundry room, at night: the 200 L tank SOLID AND PAINTED (white enamel), its
// copper, the PVC drain, the bare bulb that lights the room, the tank seen in X-ray (only to look INSIDE), the
// principle's props (the piston, the 3 L bottle, the cross of the shut taps), and two painted hands.
// docs/079-decors.md « ballon.js »; journal docs/journal/079-ballon.md. The ROOM itself is 069's buildBuanderie.
//
//   buildBallon() → { group, A, update(P, time, px) }
//   group   ROOM coordinates (plan.js): world.js adds it to the scene (hidden on the bench)
//   A       tank (its middle), element, dome (the water's top, under the piston), cold (the cold inlet), shut (the cross
//           on the hot riser), bulb, bottle (its neck), hand (the lever's tip), plug (the hose's end)
//   P       room skin heat warm swell push press bottle litres shut bulb hand plug lever bar mood
//   update  allocates nothing.
//
// THE LIGHT. The bulb is the light that has a place: a warm SpotLight (soft shadows, inverse-square fall-off) aimed down
// at the heater, plus its glass that glows and a halo. The studio key comes from nearly the same side (−x +y +z) and
// would flatten the enamel into one white: on the painted parts it is turned down (`uKey`, 069's recipe), so the
// enamel's gradient — bright under the bulb, grey toward the floor — is the bulb's. The tiles' bounce lights the ENAMEL
// only (`FILL`, in its shader: the underside reads light grey from the floor, the walls get none and stay dark); a
// narrow spot under the group lights the brass from below. The bulb's light is warm WHITE (an orange one browned it all).
// THE X-RAY (`skin` 1 → 0). The paint thins from the BOTTOM up (a soft cut in world y, fragments discarded below it);
// before it opens (skin 1 → 0.74: the paint stays whole) the element’s heat shows THROUGH the shell as an ACCENT: a
// narrow warm band (signal) on the cylinder just above the bottom dome — never the dome itself, ≈ 10–15 % of the tank seen. Where the paint is gone: a glass shell (outer jacket) and a fainter inner one (the
// steel tank: the insulation between), and solid inside: the element (steatite, red with `heat`, heat wisps rising),
// the thermostat rod, the anode, the cold dip tube and its deflector (low), the hot draw tube (high), the water
// (stratified by `warm`: the hot layer grows from the top down; swollen by `swell`), the pressure arrows (`push`),
// the piston (`press`).
import * as THREE from "three";
import { BRAND } from "@kit/brand.js";
import { solid, glow, glass, asShell, setGlow, anchor, box, cyl, lathe, makePart, addMesh } from "@kit/build3d.js";
import { BALLON, UNION, COLD, HOT, SHUT, BULB, BOTTLE, PISTON, DRAIN, GROUP, DEG } from "./plan.js";

const clamp01 = (x) => Math.min(1, Math.max(0, x));
const smooth = (a, b, x) => { const u = clamp01((x - a) / (b - a)); return u * u * (3 - 2 * u); };
const V3 = (q) => new THREE.Vector3(...q);

/* ─────────────────────────────────────────── tuning (measured on the planches, journal) */
const BULB_I = 1.5e4; //   the bulb's spot, candela (cm): ≈ 1.3 of irradiance at the tank's middle
const KEY_ON_PAINT = 0.5; // how much of the studio key the enamel takes (the bulb does the gradient)
const BOUNCE = 0.3; //     the bounce off the tiles onto the GROUP (a narrow spot under it), a fraction of the bulb
const FILL = 0.24; //      the tiles' bounce on the ENAMEL only (in its shader: no light on the walls — they stay dark)
const SPILL = 0.025; //    the bulb's shadowless spill (a fraction): low, or the ceiling and the walls veil the frame in amber
const BULB_C = 0xffe6c8; // the bulb's light: warm white (an orange one tints the white enamel brown)
// THE HEAT THROUGH THE PAINT (skin 1 → 0.74): an ACCENT, never the dome — a warm band on the SHELL'S CYLINDER only, just
// above the bottom dome (the radial gate keeps it off the domes and the cover), ≈ 15 % of the tank seen from the tiles.
const BURN = { y: 99, sigma: 5, peak: 0.75 };
const LEVER_MAX = 0.5; //  rad: how far model.js turns the lever about its hinge at lever 1 (the hand follows its tip)

/* ─────────────────────────────────────────── the painted enamel: key turned down, the X-ray cut, the heat through */
const KEYED = THREE.ShaderChunk.lights_fragment_begin.replace(
  "getDirectionalLightInfo( directionalLight, directLight );",
  "getDirectionalLightInfo( directionalLight, directLight );\n\t\tdirectLight.color *= uKey;",
);
const E = BALLON.element;
const E_MID = (E.from + E.to) / 2;
const PAINT = { uCut: { value: -1e4 }, uBand: { value: 9 }, uBurn: { value: 0 }, uFill: { value: 0 }, uFillC: { value: new THREE.Color(0xfff4ea) }, uBurnC: { value: new THREE.Color(BRAND.signal) }, uSlice: { value: 0 }, uSliceDir: { value: new THREE.Vector2() } };
// retouche 2: the cutaway's wedge has ONE direction (the principle's cameras stand at az −19 … −28), so the cut faces —
// the insulation, the steel, the water's section — are real geometry on its two edges, not a hole that follows the lens
const SLICE_AZ = -23 * DEG, SLICE_COS = 0.62;
PAINT.uSliceDir.value.set(Math.sin(SLICE_AZ), Math.cos(SLICE_AZ));
/** A painted surface of the heater: it takes `key` of the studio key, and the X-ray cut and the heat through. */
function paint(color, o = {}, key = KEY_ON_PAINT) {
  const mat = solid(color, o);
  mat.transparent = true; // the cut fades it: always sorted with the see-through things (its alpha stays 1 until then)
  mat.userData.transparent = true;
  mat.userData.finish = false;
  mat.side = THREE.DoubleSide; // the cutaway (uSlice) shows the inside of the back half; whole, the back faces are discarded
  const uKey = { value: key };
  mat.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, PAINT, { uKey });
    s.vertexShader = "varying vec3 vSdW;\n" + s.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\n  vSdW = (modelMatrix * vec4(transformed, 1.0)).xyz;");
    s.fragmentShader =
      "uniform float uCut, uBand, uBurn, uKey, uFill, uSlice; uniform vec2 uSliceDir; uniform vec3 uBurnC, uFillC; varying vec3 vSdW;\n" +
      s.fragmentShader
        .replace(
          "#include <map_fragment>",
          `#include <map_fragment>
  // the CUTAWAY (the principle, retouche 15/12): a wedge toward the camera is gone, the inside dark enamel behind the water
  if (uSlice > 0.5) {
    vec2 sdAx = vec2(${BALLON.axis[0].toFixed(1)}, ${BALLON.axis[1].toFixed(1)});
    vec2 sdC = uSliceDir;
    if (dot(normalize(vSdW.xz - sdAx), sdC) > ${SLICE_COS.toFixed(2)}) discard; // a wedge ≈ 100° wide toward the camera: the white shell wraps both sides
  } else if (!gl_FrontFacing) discard;
  if (!gl_FrontFacing) diffuseColor.rgb *= vec3(0.26, 0.29, 0.32);
  float sdA = uSlice > 0.5 ? 1.0 : smoothstep(uCut - uBand, uCut + uBand, vSdW.y);
  if (sdA < 0.03) discard;
  diffuseColor.a *= sdA;
  float sdDy = (vSdW.y - ${BURN.y.toFixed(1)}) / ${BURN.sigma.toFixed(1)};
  float sdR = length(vSdW.xz - vec2(${BALLON.axis[0].toFixed(1)}, ${BALLON.axis[1].toFixed(1)}));
  float sdG = uBurn * exp(-sdDy * sdDy) * smoothstep(${(BALLON.r - 2).toFixed(1)}, ${(BALLON.r - 0.3).toFixed(1)}, sdR);
  diffuseColor.rgb *= 1.0 - 0.3 * clamp(sdG, 0.0, 1.0);`,
        )
        .replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\n  totalEmissiveRadiance += uBurnC * sdG;\n  float sdUp = clamp(-inverseTransformDirection(normal, viewMatrix).y, 0.0, 1.0);\n  totalEmissiveRadiance += diffuseColor.rgb * uFillC * uFill * (0.3 + 0.7 * sdUp);")
        .replace("#include <lights_fragment_begin>", KEYED);
  };
  mat.customProgramCacheKey = () => "sd079-paint";
  return mat;
}

/* ─────────────────────────────────────────── the water in the tank: an X-ray volume, stratified */
function waterMat() {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    uniforms: {
      uAmt: { value: 0 }, uLayer: { value: 1e4 }, uLine: { value: 0 }, uRim: { value: 0.7 }, uTop: { value: 0 },
      uCold: { value: new THREE.Color(BRAND.ink).multiplyScalar(0.42) }, uHot: { value: new THREE.Color(BRAND.signal) },
      uSoft: { value: 6 }, uConv: { value: 0 }, uTime: { value: 0 }, uSlice: { value: 0 }, uBase: { value: 0.07 }, uSliceDir: PAINT.uSliceDir,
    },
    vertexShader: /* glsl */ `
      varying vec3 vN; varying vec3 vV; varying vec3 vW;
      void main() {
        vec4 w = modelMatrix * vec4(position, 1.0);
        vW = w.xyz;
        vec4 mv = viewMatrix * w;
        vN = normalize(normalMatrix * normal);
        vV = normalize(-mv.xyz);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */ `
      uniform float uAmt, uLayer, uLine, uRim, uTop, uSoft, uConv, uTime, uSlice, uBase; uniform vec2 uSliceDir; uniform vec3 uCold, uHot;
      varying vec3 vN; varying vec3 vV; varying vec3 vW;
      void main() {
        if (uAmt < 0.003) discard;
        if (uSlice > 0.5 && uBase < 0.2 && dot(normalize(vW.xz - vec2(${BALLON.axis[0].toFixed(1)}, ${BALLON.axis[1].toFixed(1)})), uSliceDir) > ${SLICE_COS.toFixed(2)}) discard;
        float g = clamp(1.0 - abs(dot(normalize(vN), normalize(vV))), 0.0, 1.0);
        float hot = smoothstep(uLayer - uSoft, uLayer + uSoft, vW.y);
        vec3 c = mix(uCold, uHot * 0.55, hot);
        // convection (the cutaway): warm streaks rise over the element in the middle, cooler ones sink along the walls
        vec2 cvP = vW.xz - vec2(${BALLON.axis[0].toFixed(1)}, ${BALLON.axis[1].toFixed(1)});
        float cvUp = 1.0 - smoothstep(7.0, 17.0, length(cvP));
        float cvS = mix(-1.0, 1.0, cvUp);
        float cv = (0.5 + 0.5 * sin((vW.y - cvS * uTime * 11.0) * 0.2)) * (0.5 + 0.5 * sin(atan(cvP.y, cvP.x) * 5.0));
        float streak = uConv * smoothstep(0.45, 0.9, cv);
        float dy = (vW.y - uLayer) / 1.3;
        float line = uLine * exp(-dy * dy);
        float top = uTop * smoothstep(0.92, 1.0, abs(normalize(vN).y)) * step(${(PISTON.y - 3).toFixed(1)}, vW.y);
        float l = uBase + uRim * g * g;
        vec3 sc = mix(uCold * 0.9, uHot * 0.7, smoothstep(uLayer - 2.0 * uSoft, uLayer + uSoft, vW.y + cvS * 6.0));
        gl_FragColor = vec4((c * (l + 0.05 * uConv) + sc * 0.16 * streak + uHot * (0.5 * line + 0.6 * top)) * uAmt, 1.0);
      }`,
  });
}

/** A polyline with rounded corners (radius r): the copper's soldered elbows. Also returns where each elbow starts/ends. */
function bent(pts, r) {
  const path = new THREE.CurvePath();
  const V = pts.map(V3);
  const joints = [];
  let start = V[0].clone();
  for (let i = 1; i < V.length; i++) {
    const a = V[i];
    if (i === V.length - 1) { path.add(new THREE.LineCurve3(start, a)); break; }
    const inD = a.clone().sub(V[i - 1]).normalize();
    const outD = V[i + 1].clone().sub(a).normalize();
    const p0 = a.clone().addScaledVector(inD, -r);
    const p1 = a.clone().addScaledVector(outD, r);
    path.add(new THREE.LineCurve3(start, p0));
    path.add(new THREE.QuadraticBezierCurve3(p0, a.clone(), p1));
    joints.push([p0, inD], [p1, outD]);
    start = p1;
  }
  return { path, joints };
}
const UP = new THREE.Vector3(0, 1, 0);
/** A short cylinder (r, len) centred at p along dir. */
function sleeve(part, p, dir, r, len, mat) {
  const m = addMesh(part, cyl(r, len, 0.12, 24), mat, { edges: false });
  m.position.copy(p);
  m.quaternion.setFromUnitVectors(UP, dir);
  return m;
}

/* ─────────────────────────────────────────── a painted forearm and hand — retouche 2 (15/12): 076's (douche.js « THE
   CHILD'S FOREARM AND HAND », passe 3: tapered phalanges swollen at the knuckle, soft pads, nails, a skin whose tone changes
   over the hand and the light THROUGH it at the silhouette), grown to an adult's (×1.45) and mirrored to a right hand, a
   dark rolled sleeve at the elbow. Returned in the frame the rigs below expect: the wrist at the origin, the fingers along
   +x, the palm toward −y, the thumb on −z. `curl`: per finger (index … little) 0 open … 1 a fist; `thumb` 0 … 1.
   Markers: `pad` / `pad2` (the index's / the middle finger's middle phalanx, on its pad), `base` (the index's first
   phalanx, its pad), `tip` (the thumb's tip). */
const ADULT = 1.45;
const SKIN = 0xd6b8a6; // an adult's light skin: the warm comes from the bulb and the blood under it, never a burnt pink
function skinMat() {
  const m = new THREE.MeshPhysicalMaterial({
    color: SKIN, vertexColors: true, roughness: 0.55, metalness: 0, clearcoat: 0.3, clearcoatRoughness: 0.35,
    sheen: 0.2, sheenRoughness: 0.5, sheenColor: 0xf0e0d6,
  });
  m.userData.finish = false;
  m.onBeforeCompile = (sh) => {
    sh.fragmentShader = sh.fragmentShader.replace("#include <dithering_fragment>", `#include <dithering_fragment>
      { float ndv = clamp(abs(dot(normalize(normal), normalize(vViewPosition))), 0.0, 1.0);
        float rim = pow(1.0 - ndv, 2.2);
        gl_FragColor.rgb += 0.3 * vec3(0.95, 0.36, 0.24) * rim * 0.55;
        gl_FragColor.rgb *= mix(vec3(1.0), vec3(1.0, 0.93, 0.9), 0.5 * (1.0 - ndv)); }`);
  };
  m.customProgramCacheKey = () => "sd079-skin";
  return m;
}
/** Paint a geometry's vertex colours: f(x, y, z, c) multiplies the skin's tone (r, g, b). */
function tone(geo, f) {
  const p = geo.attributes.position, col = new Float32Array(p.count * 3), c = [1, 1, 1];
  for (let i = 0; i < p.count; i++) {
    c[0] = c[1] = c[2] = 1;
    f(p.getX(i), p.getY(i), p.getZ(i), c);
    col[i * 3] = c[0]; col[i * 3 + 1] = c[1]; col[i * 3 + 2] = c[2];
  }
  geo.setAttribute("color", new THREE.BufferAttribute(col, 3));
  return geo;
}
const FLUSHED = (k, c) => { c[0] *= 1 - 0.02 * k; c[1] *= 1 - 0.13 * k; c[2] *= 1 - 0.14 * k; }; // blood under the skin
function ellipsoid(sx, sy, sz, boxy = 0.6, seg = 28) {
  const g = new THREE.SphereGeometry(1, seg, Math.round(seg * 0.7));
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const f = (v) => Math.sign(v) * Math.pow(Math.abs(v), boxy);
    const v = new THREE.Vector3(f(p.getX(i)), f(p.getY(i)), f(p.getZ(i)));
    const n = Math.max(1, v.length() / 1.25);
    p.setXYZ(i, (v.x / n) * sx, (v.y / n) * sy, (v.z / n) * sz);
  }
  g.computeVertexNormals();
  return g;
}
function makeArm(sleeveMat, { curl = [0.3, 0.35, 0.6, 0.7], thumb = 0.2, oppose = null } = {}) {
  const out = new THREE.Group();
  // 076's frame (fingers −x, palm +y, thumb +z: a left hand) → ours: turned half a turn about z and mirrored in z
  const g = new THREE.Group();
  g.rotation.z = Math.PI;
  g.scale.set(ADULT, ADULT, -ADULT);
  out.add(g);
  const skin = skinMat();
  const nail = new THREE.MeshStandardMaterial({ color: 0xe8d2c6, roughness: 0.25 });
  nail.userData.finish = false;
  const add = (parent, geo, mat, pos) => {
    if (mat !== nail && !geo.attributes.color) tone(geo, () => {});
    const m = new THREE.Mesh(geo, mat);
    if (pos) m.position.set(...pos);
    m.castShadow = true;
    parent.add(m);
    return m;
  };
  const fa = [[1.62, -1.6], [1.86, -0.4], [1.92, 0.4], [2.1, 2.5], [2.36, 5.5], [2.6, 8.5], [2.74, 11], [2.82, 14], [2.9, 17], [2.95, 20]].map(([r, y]) => new THREE.Vector2(r, y));
  add(g, tone(new THREE.LatheGeometry(fa, 48).rotateZ(-Math.PI / 2).scale(1, 0.86, 1.16), (x, y, z, c) => {
    const crease = Math.exp(-Math.pow((x - 0.1) / 0.45, 2));
    FLUSHED(0.5 * crease, c);
    c[0] *= 1 - 0.1 * crease; c[1] *= 1 - 0.12 * crease; c[2] *= 1 - 0.12 * crease;
    const under = clamp01(y / 2.2);
    c[0] *= 1 + 0.03 * under; c[1] *= 1 + 0.04 * under; c[2] *= 1 + 0.05 * under;
  }), skin);
  const hand = new THREE.Group();
  g.add(hand);
  const PALM_C = -3.8;
  add(hand, tone(ellipsoid(4.0, 1.12, 3.0, 0.62), (x, y, z, c) => FLUSHED(0.3 + 0.35 * clamp01(y / 1.1) * (1 - Math.abs(z) / 3), c)), skin, [PALM_C, 0, 0]);
  add(hand, tone(ellipsoid(2.5, 1.05, 1.55, 0.8), (x, y, z, c) => FLUSHED(0.45, c)), skin, [-2.4, 0.35, 1.85]).rotation.y = 0.35;
  add(hand, ellipsoid(2.9, 0.9, 1.1, 0.8), skin, [-3.6, 0.25, -1.95]);
  const FING = [
    { z: 2.0, x: -7.1, L: [2.2, 1.35, 1.1], r: 0.74, yaw: 4 },
    { z: 0.68, x: -7.5, L: [2.45, 1.5, 1.2], r: 0.77, yaw: 1 },
    { z: -0.66, x: -7.3, L: [2.3, 1.42, 1.1], r: 0.72, yaw: -3 },
    { z: -1.9, x: -6.7, L: [1.8, 1.1, 0.95], r: 0.63, yaw: -7 },
  ];
  const seg = (L, r0, r1, tip) => {
    const P = tip
      ? [[0, -0.5 * r0], [0.72 * r0, -0.3 * r0], [r0 * 1.04, 0.12 * L], [r0 * 0.95, 0.45 * L], [r1 * 1.02, 0.82 * L], [r1 * 0.9, L + 0.2 * r1], [r1 * 0.62, L + 0.62 * r1], [0, L + 0.86 * r1]]
      : [[0, -0.55 * r0], [0.75 * r0, -0.32 * r0], [r0 * 1.06, 0.14 * L], [r0 * 0.93, 0.5 * L], [r1 * 1.0, 0.92 * L], [r1 * 0.78, L + 0.3 * r1], [0, L + 0.55 * r1]];
    return new THREE.LatheGeometry(P.map(([a, b]) => new THREE.Vector2(a, b)), 18).rotateZ(Math.PI / 2).scale(1, 0.84, 1.04);
  };
  const SPREAD = [0.68, 0.78, 0.9, 1.0];
  const marks = {};
  for (const [fi, f] of FING.entries()) {
    let parent = new THREE.Group();
    parent.position.set(f.x, 0.05, f.z);
    parent.rotation.y = f.yaw * DEG;
    hand.add(parent);
    add(hand, tone(new THREE.SphereGeometry(f.r * 1.12, 16, 12), (x, y, z, c) => FLUSHED(0.4, c)), skin, [f.x + 0.35, 0.02, f.z]);
    const k0 = clamp01(curl[fi] ?? 0);
    for (let k = 0; k < 3; k++) {
      const rr = f.r * [1.04, 0.95, 0.88][k], rn = f.r * [0.95, 0.88, 0.8][k];
      add(parent, tone(seg(f.L[k], rr, rn, k === 2), (x, y, z, c) => FLUSHED(k === 2 ? 0.25 + 0.45 * clamp01(-x / f.L[2]) : 0.12 + 0.3 * Math.exp(-x * x), c)), skin);
      const rest = [0.15, 0.2, 0.12][k] + 0.04 * fi, fist = [0.95, 1.15, 0.7][k] * SPREAD[fi];
      parent.rotation.z = -(rest + (fist - rest) * k0);
      if (k === 2) add(parent, new THREE.SphereGeometry(1, 14, 8).scale(f.L[2] * 0.34, 0.13, rn * 0.66), nail, [-f.L[2] * 0.6, -rn * 0.8, 0]);
      if (fi < 2 && k < 2) { const m = new THREE.Object3D(); m.position.set(-f.L[k] * 0.5, rr * 0.84, 0); parent.add(m); marks[fi === 0 ? (k === 0 ? "base" : "pad") : (k === 1 ? "pad2" : "base2")] = m; }
      if (fi === 0 && k === 2) { const m = new THREE.Object3D(); m.position.set(-f.L[2] * 0.62, rn * 0.8, 0); parent.add(m); marks.itip = m; } // retouche 3: the index's fingertip pad (the pinch)
      const next = new THREE.Group();
      next.position.set(-f.L[k], 0, 0);
      parent.add(next);
      parent = next;
    }
  }
  let tp = new THREE.Group();
  tp.position.set(-2.6, 0.15, 2.7);
  tp.rotation.set(0, 48 * DEG, 0);
  hand.add(tp);
  const thumbJ = [];
  for (const [L, rr] of [[2.2, 0.78], [1.75, 0.72]]) {
    add(tp, tone(seg(L, rr, rr * 0.9, thumbJ.length === 1), (x, y, z, c) => FLUSHED(0.2 + 0.3 * clamp01(-x / L), c)), skin);
    thumbJ.push(tp);
    const next = new THREE.Group();
    next.position.set(-L, 0, 0);
    tp.add(next);
    tp = next;
  }
  add(thumbJ[1], new THREE.SphereGeometry(1, 14, 8).scale(0.62, 0.14, 0.5), nail, [-1.0, -0.66, 0]);
  const th = clamp01(thumb);
  thumbJ[0].rotation.z = -(0.05 + 0.45 * th);
  thumbJ[0].rotation.x = -0.6 * th;
  thumbJ[1].rotation.z = -(0.1 + 0.6 * th);
  // retouche 3 — `oppose` { y, x, z0, z1 } (radians): the thumb swung round to meet the index's tip (a real pinch)
  if (oppose) {
    thumbJ[0].position.x = -2.6 - (oppose.fwd ?? 0); // the thumb's root a little forward (its metacarpal, under the thenar)
    thumbJ[0].rotation.y = oppose.y;
    thumbJ[0].rotation.x = oppose.x;
    thumbJ[0].rotation.z = oppose.z0;
    thumbJ[1].rotation.z = oppose.z1;
  }
  marks.tip = new THREE.Object3D();
  marks.tip.position.set(-1.6, 0.3, 0);
  thumbJ[1].add(marks.tip);
  // the sleeve, rolled up to the middle of the forearm (dark, matt): the arm runs out of the frame in it
  const cuff = new THREE.Mesh(cyl(5.3, 32, 0.8, 28, 5.0).rotateZ(Math.PI / 2), sleeveMat);
  cuff.position.set(-41, 0, 0);
  const roll = new THREE.Mesh(new THREE.TorusGeometry(5.1, 1.0, 12, 32).rotateY(Math.PI / 2), sleeveMat);
  roll.position.set(-25.4, 0, 0);
  cuff.castShadow = roll.castShadow = true;
  out.add(cuff, roll);
  return { group: out, ...marks };
}

/** retouche 3 — turn and place an arm (`m`, its group, no parent) so that its key pinch (the thumb's tip, the index's
 *  middle phalanx) sits at the origin: thumb → index along `axisW`, the hand's radial side along `outW`. Returns the
 *  direction back along the forearm (where the hand withdraws). */
function pinch(arm, m, axisW, outW) {
  m.updateMatrixWorld(true);
  const tip = m.worldToLocal(arm.tip.getWorldPosition(new THREE.Vector3()));
  const pad = m.worldToLocal(arm.pad.getWorldPosition(new THREE.Vector3()));
  const G = tip.clone().add(pad).multiplyScalar(0.5);
  const a = pad.clone().sub(tip).normalize();
  // the object leaves the pinch on the index's radial side (the thumb's side, −z), across the hand — never through a finger
  const o = new THREE.Vector3(0, 0, -1).addScaledVector(a, a.z).normalize();
  const A = axisW.clone().normalize();
  const O = outW.clone().addScaledVector(A, -outW.dot(A)).normalize();
  const mL = new THREE.Matrix4().makeBasis(a, o, new THREE.Vector3().crossVectors(a, o));
  const mW = new THREE.Matrix4().makeBasis(A, O, new THREE.Vector3().crossVectors(A, O));
  m.quaternion.setFromRotationMatrix(mW.multiply(mL.transpose()));
  m.position.copy(G).applyQuaternion(m.quaternion).negate();
  return new THREE.Vector3(-1, 0, 0).applyQuaternion(m.quaternion).normalize();
}
/** The same, the pinch axis chosen (turned about `outW`) so that the forearm leaves toward `elbowW`. */
function pinchToward(arm, m, outW, elbowW) {
  const O = outW.clone().normalize(), want = elbowW.clone().normalize();
  const u = new THREE.Vector3(0, 1, 0).addScaledVector(O, -O.y);
  if (u.lengthSq() < 1e-4) u.set(0, 0, 1).addScaledVector(O, -O.z);
  u.normalize();
  const v = new THREE.Vector3().crossVectors(O, u);
  let best = 0, score = -2;
  for (let th = 0; th < 360; th += 5) {
    const A = u.clone().multiplyScalar(Math.cos(th * DEG)).addScaledVector(v, Math.sin(th * DEG));
    const k = pinch(arm, m, A, O).dot(want);
    if (k > score) { score = k; best = th; }
  }
  return pinch(arm, m, u.clone().multiplyScalar(Math.cos(best * DEG)).addScaledVector(v, Math.sin(best * DEG)), O);
}

/** A tiny soft glow texture (no DOM): the bulb's halo. */
function haloTexture() {
  const n = 64, data = new Uint8Array(n * n * 4);
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const x = (i + 0.5) / n * 2 - 1, y = (j + 0.5) / n * 2 - 1;
    const r = Math.sqrt(x * x + y * y);
    const v = Math.max(0, 1 - r);
    const a = Math.min(1, 0.55 * Math.exp(-r * r * 22) + 0.45 * v * v * v);
    const k = (j * n + i) * 4;
    data[k] = 255; data[k + 1] = 255; data[k + 2] = 255; data[k + 3] = Math.round(255 * a);
  }
  const tex = new THREE.DataTexture(data, n, n);
  tex.needsUpdate = true;
  tex.magFilter = THREE.LinearFilter;
  tex.minFilter = THREE.LinearFilter;
  return tex;
}

export function buildBallon() {
  const group = new THREE.Group();
  group.name = "ballon";
  const [AX, AZ] = BALLON.axis;
  const R = BALLON.r, Y0 = BALLON.y0, Y1 = BALLON.y1;

  /* ── the painted heater ── */
  const enamel = paint(0xebe7de, { rough: 0.4, coat: 0.5, coatRough: 0.25, env: 0.55 });
  const coverMat = paint(0xc9c6bf, { rough: 0.55 });
  const capMat = paint(0xd3d0c8, { rough: 0.42, coat: 0.3 });
  const labelMat = paint(0xa9adaf, { rough: 0.38, metal: 0.35 });
  const labelInk = paint(0x3c4144, { rough: 0.6 });
  const slotMat = paint(0x2a2d30, { rough: 0.7 });
  const painted = makePart("painted");
  const PROFILE = [
    [0, Y0], [9, Y0 + 0.6], [16, Y0 + 2.2], [22, Y0 + 5], [26, Y0 + 8.6], [R, Y0 + 13],
    [R, Y1 - 12], [26.2, Y1 - 7.8], [22.5, Y1 - 4.2], [16, Y1 - 1.6], [8, Y1 - 0.4], [0, Y1],
  ];
  const shellMesh = addMesh(painted, lathe(PROFILE, 96, { crease: 25 }), enamel, { pos: [AX, 0, AZ], edgeOpacity: 0.45 });
  // the top cap: a moulded ring where the jacket meets the top dome
  addMesh(painted, lathe([[R + 0.25, Y1 - 13.5], [R + 0.25, Y1 - 11.2], [R - 0.2, Y1 - 10.6]], 96, { crease: 30 }), capMat, { pos: [AX, 0, AZ], edgeOpacity: 0.4 });
  // the bottom cover (plastic): the element's flange and the thermostat behind it; slots; the thermostat's lamp, off
  const CV0 = 74, CV1 = 90;
  addMesh(painted, lathe([[0, CV0], [17.6, CV0], [19.2, CV0 + 1.3], [19.6, CV0 + 9], [21.6, CV1], [0, CV1]], 72, { bevel: 0.4, round: 2 }), coverMat, { pos: [AX, 0, AZ], edgeOpacity: 0.55 });
  for (let k = -3; k <= 3; k++) {
    const a = 0.22 * k - 0.25;
    addMesh(painted, box(0.9, 5.2, 1.2, 0.3), slotMat, { pos: [AX + Math.sin(a) * 19.4, CV0 + 5.4, AZ + Math.cos(a) * 19.4], rot: [0, a, 0], edges: false });
  }
  // THE HEATING LAMP (passe 3): a real heater's « chauffe » voyant, Ø 0.8, in the cover's flat underside near its rim,
  // on the side toward D's camera (az +15, from below) — lit signal when heat > 0.5, else a dark plastic lens; a small warm
  // halo ON the cover around it (a flat additive disc just under the plastic, Ø ≈ 6, faint at its rim: never a red dome).
  const LAMP = V3([AX + 15 * Math.sin(1.4), CV0, AZ + 15 * Math.cos(1.4)]); // az 80° on r 15: in D' at ≈ (600, 820), clear of the title and of the soupape; in A' just above the soupape
  const bezel = new THREE.Mesh(cyl(0.78, 0.35, 0.1, 24), slotMat);
  bezel.position.set(LAMP.x, CV0 - 0.12, LAMP.z);
  const lensOff = new THREE.Mesh(new THREE.SphereGeometry(0.4, 16, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), solid(0x3a1d17, { rough: 0.35 }));
  lensOff.position.set(LAMP.x, CV0 - 0.28, LAMP.z);
  const lampMat = glow(BRAND.signal, 3);
  const lensOn = new THREE.Mesh(lensOff.geometry, lampMat);
  lensOn.position.copy(lensOff.position);
  const lampHaloMat = new THREE.MeshBasicMaterial({ map: haloTexture(), color: new THREE.Color(BRAND.signal), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, opacity: 0 });
  const lampHalo = new THREE.Mesh(new THREE.PlaneGeometry(6, 6).rotateX(Math.PI / 2), lampHaloMat); // faces −y
  lampHalo.position.set(LAMP.x, CV0 - 0.04, LAMP.z);
  const lampG = new THREE.Group();
  lampG.add(bezel, lensOff, lensOn, lampHalo);
  // the rating plate: a curved strip, no readable text (a dark band and three faint rules)
  const LBL_A = -0.32, LBL_W = 0.36;
  addMesh(painted, new THREE.CylinderGeometry(R + 0.12, R + 0.12, 8.5, 18, 1, true, LBL_A - LBL_W / 2, LBL_W), labelMat, { pos: [AX, 168, AZ], edges: false });
  addMesh(painted, new THREE.CylinderGeometry(R + 0.16, R + 0.16, 1.6, 18, 1, true, LBL_A - LBL_W / 2 + 0.02, LBL_W - 0.04), labelInk, { pos: [AX, 170.9, AZ], edges: false });
  for (const [dy, w] of [[-0.6, 0.26], [-2.0, 0.22], [-3.2, 0.28]]) {
    addMesh(painted, new THREE.CylinderGeometry(R + 0.16, R + 0.16, 0.42, 12, 1, true, LBL_A - LBL_W / 2 + 0.03, w), labelInk, { pos: [AX, 168 + dy, AZ], edges: false });
  }
  const paintEdges = [];
  painted.traverse((o) => { if (o.isLineSegments || o.type === "LineSegments2" || o.material?.isLineMaterial) paintEdges.push(o.material); });

  // the cold and hot exits under the cover: coloured rings (muted: they are paint, not signals)
  const nipples = makePart("nipples");
  const steel = solid(0x9ba1a6, { rough: 0.34, metal: 0.5 });
  const ringCold = solid(0x52646f, { rough: 0.5 });
  const ringHot = solid(0x86453a, { rough: 0.5 });
  addMesh(nipples, cyl(2.7, 0.6, 0.15, 32), ringCold, { pos: [BALLON.cold[0], CV0 - 0.3, AZ] });
  addMesh(nipples, cyl(2.7, 0.6, 0.15, 32), ringHot, { pos: [BALLON.hot[0], CV0 - 0.3, AZ] });
  addMesh(nipples, cyl(1.15, 1.6, 0.1, 24), steel, { pos: [BALLON.hot[0], CV0 - 1.0, AZ] });

  // the wall brackets
  const bracket = solid(0x8a8f93, { rough: 0.45, metal: 0.45 });
  const straps = makePart("straps");
  for (const y of BALLON.straps) {
    addMesh(straps, box(38, 5, 1.2, 0.3), bracket, { pos: [AX, y, 0.6] });
    for (const s of [-1, 1]) addMesh(straps, box(1.6, 4.4, 9, 0.3), bracket, { pos: [AX + s * 16.5, y, 4.4] });
  }

  /* ── the X-ray of the tank: glass jacket, glass tank wall, the insides ── */
  const xrayG = new THREE.Group();
  const jacketGlass = glass(BRAND.ink, { base: 0.0, rim: 0.34, power: 2.6, edge: 0.55, spec: 0.3, through: 0.22 });
  const jacket = new THREE.Mesh(lathe(PROFILE, 96), jacketGlass);
  jacket.position.set(AX, 0, AZ);
  const r0 = BALLON.inner;
  const INNER = [[0, Y0 + 2], [10, Y0 + 2.6], [20, Y0 + 5.4], [r0, Y0 + 13], [r0, Y1 - 12], [20, Y1 - 4.6], [10, Y1 - 2.4], [0, Y1 - 2]];
  const tankGlass = glass(BRAND.ink, { base: 0.0, rim: 0.2, power: 2.2, edge: 0.32 });
  const tankWall = new THREE.Mesh(lathe(INNER, 96), tankGlass);
  tankWall.position.set(AX, 0, AZ);
  asShell(tankWall, 16);
  asShell(jacket, 20);
  xrayG.add(tankWall, jacket);

  const inside = makePart("inside");
  const ceramic = solid(0xb7b0a6, { rough: 0.6 });
  const flangeMat = solid(0x9aa0a5, { rough: 0.35, metal: 0.45 });
  const anodeMat = solid(0x8d9296, { rough: 0.55, metal: 0.35 });
  const tubeMat = solid(0xa4aaaf, { rough: 0.3, metal: 0.45 });
  addMesh(inside, cyl(7, 1.6, 0.3, 48), flangeMat, { pos: [AX, E.from - 1.2, AZ] });
  addMesh(inside, cyl(E.r, E.to - E.from, 0.6, 28), ceramic, { pos: [AX, (E.from + E.to) / 2, AZ], edges: false });
  const heatMat = glow(BRAND.signal, 1.8);
  const heatMesh = new THREE.Mesh(cyl(E.r + 0.12, E.to - E.from + 0.2, 0.6, 28), heatMat);
  heatMesh.position.set(AX, (E.from + E.to) / 2, AZ);
  inside.add(heatMesh);
  const TH = BALLON.thermo, AN = BALLON.anode;
  addMesh(inside, cyl(0.55, TH.len, 0.1, 16), tubeMat, { pos: [TH.at[0], TH.at[1] + TH.len / 2, AZ], edges: false });
  addMesh(inside, cyl(1.1, AN.len, 0.4, 20), anodeMat, { pos: [AN.at[0], AN.at[1] + AN.len / 2, AZ], edges: false });
  addMesh(inside, cyl(1.0, BALLON.dip - CV0, 0.05, 20), tubeMat, { pos: [BALLON.cold[0], (BALLON.dip + CV0) / 2, AZ], edges: false });
  addMesh(inside, cyl(3.2, 0.5, 0.15, 28), tubeMat, { pos: [BALLON.cold[0], BALLON.dip + 0.6, AZ] }); // the deflector
  addMesh(inside, cyl(1.0, BALLON.draw - CV0, 0.05, 20), tubeMat, { pos: [BALLON.hot[0], (BALLON.draw + CV0) / 2, AZ], edges: false });
  // the heat rising off the element: wisps that climb and fade (each its own material)
  const wisps = [];
  for (let k = 0; k < 5; k++) {
    const pts = [];
    for (let i = 0; i <= 12; i++) {
      const t = i / 12;
      pts.push(new THREE.Vector3(Math.sin(t * 5.5 + k * 1.7) * (0.6 + 1.6 * t), t * 16, Math.cos(t * 4.3 + k) * (0.5 + 1.2 * t)));
    }
    const mat = glow(BRAND.signal, 1.1, { additive: true, opacity: 0 });
    const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, 0.32, 6), mat);
    const a = k * 1.26;
    m.userData.x = AX + Math.cos(a) * 2.4;
    m.userData.z = AZ + Math.sin(a) * 2.4;
    m.userData.phase = k / 5;
    inside.add(m);
    wisps.push(m);
  }
  // the water: up to the piston's level, swells with `swell`
  const water = waterMat();
  const WTOP = PISTON.y;
  const WP = [[0, Y0 + 3], [10, Y0 + 3.6], [19, Y0 + 6.4], [r0 - 1.1, Y0 + 13.5], [r0 - 1.1, WTOP], [0, WTOP]];
  const waterMesh = new THREE.Mesh(lathe(WP, 72), water);
  const WMID = (Y0 + 3 + WTOP) / 2;
  waterMesh.geometry.translate(0, -WMID, 0);
  waterMesh.position.set(AX, WMID, AZ);
  waterMesh.renderOrder = 4;
  inside.add(waterMesh);
  // THE CUTAWAY'S FACES (retouche 2, the principle only: `coupe`): on the wedge's two edges, the jacket's section — the
  // white enamel, the insulation (pale foam), the steel tank — and the water's section, stratified like the water and
  // flat (the same shader, full instead of a rim). A cut, not a glass shell.
  const sliceG = new THREE.Group();
  const YM = (Y0 + Y1) / 2, HM2 = (Y1 - Y0) / 2;
  const ringAt = (k) => PROFILE.map(([r, y]) => new THREE.Vector2(r * k, YM + (y - YM) * (1 - ((1 - k) * R) / HM2)));
  const band = (k0, k1) => new THREE.ShapeGeometry(new THREE.Shape([...ringAt(k0), ...ringAt(k1).reverse()]), 2);
  const wf = ringAt(0.875).filter((v) => v.y < WTOP);
  const waterFaceGeo = new THREE.ShapeGeometry(new THREE.Shape([...wf, new THREE.Vector2(wf[wf.length - 1].x, WTOP), new THREE.Vector2(0, WTOP)]), 2);
  const faceMats = [solid(0xebe7de, { rough: 0.4, double: true }), solid(0xd9c690, { rough: 0.92, double: true }), solid(0x4c535a, { rough: 0.5, metal: 0.3, double: true })];
  for (const m of faceMats) m.userData.finish = false;
  const faceGeos = [band(1, 0.982), band(0.982, 0.9), band(0.9, 0.885)];
  const waterFace = waterMat();
  waterFace.uniforms.uBase.value = 0.46;
  waterFace.uniforms.uCold.value.set(BRAND.ink).multiplyScalar(0.14); // cold low: dark; hot high: signal — a gradient that reads
  waterFace.uniforms.uRim.value = 0;
  const sAlpha = Math.atan2(Math.cos(SLICE_AZ), Math.sin(SLICE_AZ)), sTheta = Math.acos(SLICE_COS);
  for (const sgn of [1, -1]) {
    const a = sAlpha + sgn * sTheta; // the edge's direction in the floor plane (x, z) = (cos a, sin a)
    const face = new THREE.Group();
    face.position.set(AX, 0, AZ);
    face.rotation.y = Math.atan2(-Math.sin(a), Math.cos(a));
    faceGeos.forEach((g, i) => { const m = new THREE.Mesh(g, faceMats[i]); m.receiveShadow = true; face.add(m); });
    const w = new THREE.Mesh(waterFaceGeo, waterFace);
    w.renderOrder = 4;
    face.add(w);
    sliceG.add(face);
  }
  sliceG.visible = false;
  // the pressure: arrows on the inner walls and toward the bottom (signal)
  const pushMat = glow(BRAND.signal, 1.4);
  const arrows = [];
  const ARROW = [
    [0.4, 128, 0], [2.5, 128, 0], [4.6, 128, 0], [1.45, 168, 0], [3.55, 168, 0], [5.6, 168, 0], [0.9, 100, -0.75], [3.9, 100, -0.75],
  ];
  for (const [a, y, down] of ARROW) {
    const dir = new THREE.Vector3(Math.sin(a), down, Math.cos(a)).normalize();
    const g = new THREE.Group();
    const shaft = new THREE.Mesh(cyl(0.55, 4.2, 0.05, 12), pushMat);
    shaft.position.y = 2.1;
    const head = new THREE.Mesh(new THREE.ConeGeometry(1.7, 3.2, 16), pushMat);
    head.position.y = 5.8;
    g.add(shaft, head);
    g.quaternion.setFromUnitVectors(UP, dir);
    const base = new THREE.Vector3(AX, y, AZ).addScaledVector(new THREE.Vector3(dir.x, 0, dir.z).normalize(), r0 - 11);
    if (down) base.y = y;
    g.userData.base = base;
    g.userData.dir = dir;
    inside.add(g);
    arrows.push(g);
  }
  // the piston: grey, solid, it comes down on the water in the top dome and stops dead
  const pistonG = new THREE.Group();
  const pistonMat = solid(0xb4b9bd, { rough: 0.34, metal: 0.35 });
  const rodMat = solid(0xaab0b5, { rough: 0.3, metal: 0.45 });
  const pistonPart = makePart("piston");
  addMesh(pistonPart, cyl(PISTON.r, 4.2, 0.6, 64), pistonMat, { pos: [0, 2.1, 0], edgeWidth: 2.4, edgeOpacity: 1 });
  addMesh(pistonPart, cyl(1.6, 34, 0.2, 20), rodMat, { pos: [0, 4.2 + 17, 0] });
  addMesh(pistonPart, cyl(5, 2.2, 0.5, 32), pistonMat, { pos: [0, 4.2 + 34 + 1.1, 0] });
  pistonG.add(pistonPart);
  inside.add(pistonG);
  xrayG.add(inside);

  /* ── the copper, the union, the cross, the PVC drain ── */
  const copper = solid(0xa4664a, { rough: 0.3, metal: 0.45, env: 1.2 });
  const solder = solid(0x8c6646, { rough: 0.42, metal: 0.42 });
  const brass = solid(0xb39159, { rough: 0.32, metal: 0.45 });
  const clipMat = solid(0x5a5f63, { rough: 0.6 });
  const pvc = solid(0xdedbd3, { rough: 0.55 });
  const pipes = makePart("pipes");
  for (const run of [COLD, [[HOT[0][0], CV0 - 1, HOT[0][2]], ...HOT.slice(1)]]) {
    const { path, joints } = bent(run, 2.5);
    const len = path.getLength();
    addMesh(pipes, new THREE.TubeGeometry(path, Math.ceil(len / 1.2), 0.9, 14), copper, { edges: false });
    for (const [p, dir] of joints) sleeve(pipes, p, dir, 1.06, 1.3, solder);
  }
  // collars on the wall (the vertical runs, z 3)
  const clip = (x, y) => {
    addMesh(pipes, box(2.6, 2.2, 2.4, 0.4), clipMat, { pos: [x, y, 1.2], edges: false });
    addMesh(pipes, new THREE.TorusGeometry(1.08, 0.32, 8, 20), clipMat, { pos: [x, y, 3], rot: [Math.PI / 2, 0, 0], edges: false });
  };
  for (const y of [18, 44]) clip(COLD[0][0], y);
  for (const y of [112, 162, 214]) clip(HOT[3][0], y);
  // where the copper leaves the slab: a rosette
  addMesh(pipes, cyl(2.6, 0.5, 0.15, 32), clipMat, { pos: [COLD[0][0], 0.25, COLD[0][2]], edges: false });
  // the dielectric union: two brass nuts, a dark insulating ring between them
  const U0 = UNION.y0, U1 = UNION.y1;
  addMesh(pipes, cyl(UNION.r, (U1 - U0) * 0.42, 0.2, 6), brass, { pos: [UNION.x, U1 - (U1 - U0) * 0.21, UNION.z] });
  addMesh(pipes, cyl(UNION.r * 0.92, (U1 - U0) * 0.18, 0.1, 32), solid(0x26292c, { rough: 0.6 }), { pos: [UNION.x, (U0 + U1) / 2, UNION.z], edges: false });
  addMesh(pipes, cyl(UNION.r * 0.95, (U1 - U0) * 0.4, 0.2, 6), brass, { pos: [UNION.x, U0 + (U1 - U0) * 0.2, UNION.z] });
  // the PVC drain from the trap's foot into the wall, its rosette on the wall
  const dlen = DRAIN.from[2] - DRAIN.to[2];
  // retouche 3: the drain hidden in the like (the hand alone, nothing pale under the captions)
  const drainG = [addMesh(pipes, cyl(DRAIN.r, dlen, 0.12, 32).rotateX(Math.PI / 2), pvc, { pos: [DRAIN.from[0], DRAIN.from[1], (DRAIN.from[2] + DRAIN.to[2]) / 2], edgeOpacity: 0.5 }),
    addMesh(pipes, cyl(DRAIN.r + 0.25, 2.2, 0.15, 32).rotateX(Math.PI / 2), pvc, { pos: [DRAIN.from[0], DRAIN.from[1], DRAIN.from[2] - 1.1], edgeOpacity: 0.5 }),
    addMesh(pipes, cyl(DRAIN.r + 2.2, 0.5, 0.15, 32).rotateX(Math.PI / 2), pvc, { pos: [DRAIN.to[0], DRAIN.to[1], 0.25], edgeOpacity: 0.5 })];

  // « le ballon est fermé »: a signal cross on a dark badge, on the hot riser
  const shut = new THREE.Group();
  shut.position.set(SHUT.at[0], SHUT.at[1], SHUT.at[2] + 1.4);
  const badgeMat = solid(0x15181b, { rough: 0.6, opacity: 0.9 });
  const badge = new THREE.Mesh(cyl(6.2, 0.5, 0.2, 40).rotateX(Math.PI / 2), badgeMat);
  const shutMat = glow(BRAND.signal, 1.6);
  shut.add(badge);
  for (const s of [1, -1]) {
    const bar = new THREE.Mesh(box(9.4, 1.6, 0.7, 0.35), shutMat);
    bar.position.z = 0.45;
    bar.rotation.z = (s * Math.PI) / 4;
    shut.add(bar);
  }

  /* ── the bare bulb: cord, socket, glass, halo, and its light ── */
  const bulbG = new THREE.Group();
  bulbG.position.set(...BULB.at);
  const bakelite = solid(0x1c1e20, { rough: 0.5 });
  const glassMat = glow(0xffd9a6, 2.4);
  const bulbGlass = new THREE.Mesh(lathe([[0, -5.6], [1.8, -5.3], [2.9, -4.1], [3.1, -2.4], [2.6, -0.4], [1.6, 1.4], [1.35, 2.6], [0, 2.6]], 40), glassMat);
  const socket = new THREE.Mesh(cyl(1.75, 4.6, 0.3, 28), bakelite);
  socket.position.y = 4.9;
  const cord = new THREE.Mesh(cyl(0.28, BULB.cord - BULB.at[1] - 7, 0.02, 8), bakelite);
  cord.position.y = 7.2 + (BULB.cord - BULB.at[1] - 7) / 2;
  const rose = new THREE.Mesh(cyl(4, 1.6, 0.4, 32), solid(0xd8d4ca, { rough: 0.6 }));
  rose.position.y = BULB.cord - BULB.at[1] - 0.8;
  const haloMat = new THREE.SpriteMaterial({ map: haloTexture(), color: 0xffcf96, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, opacity: 0.5 });
  const halo = new THREE.Sprite(haloMat);
  halo.scale.setScalar(44);
  halo.position.y = -2;
  bulbG.add(bulbGlass, socket, cord, rose, halo);
  const light = new THREE.SpotLight(BULB_C, 0, 0, 0.62, 1, 2);
  light.position.set(...BULB.at);
  light.target.position.set(AX - 6, 96, AZ + 6);
  light.castShadow = true;
  light.shadow.mapSize.setScalar(1024);
  light.shadow.bias = -0.0006;
  light.shadow.normalBias = 0.6;
  light.shadow.camera.near = 4;
  light.shadow.camera.far = 600;
  // a little of the bulb goes everywhere (the ceiling, behind the cone): no shadow
  const spill = new THREE.PointLight(BULB_C, 0, 0, 2);
  spill.position.set(BULB.at[0], BULB.at[1] - 3, BULB.at[2]);

  // the bulb off the tiles: a soft fill from below, aimed up at the tank's underside and the group (no shadow)
  const bounce = new THREE.SpotLight(0xfff2e6, 0, 0, 0.3, 1, 2);
  bounce.position.set(AX + 10, 4, AZ + 70);
  bounce.target.position.set(GROUP.at[0], GROUP.at[1] + 4, GROUP.at[2]);

  // retouche 2 — the chute (room > 0.5, ROOM_LIT): the bulb's light grazes past the heater's front onto the wall behind
  // the drain — a warm pool behind the drop, out of focus: the laundry is a lit place, the drop stands out against it
  const pool = new THREE.SpotLight(0xffc48e, 0, 0, 0.2, 1, 2);
  pool.position.set(...BULB.at);
  pool.target.position.set(112, 30, 0);

  /* ── the 3 L bottle on the machine's top ── */
  const bottle = new THREE.Group();
  bottle.position.set(...BOTTLE.at);
  const BR = BOTTLE.r, BH = BOTTLE.h;
  const BP = [[0, 0], [BR - 0.9, 0], [BR, 0.9], [BR, BH * 0.66], [BR - 0.4, BH * 0.72], [BR * 0.66, BH * 0.84], [BR * 0.36, BH * 0.92], [BR * 0.24, BH * 0.95], [BR * 0.24, BH], [0, BH]];
  const pet = solid(0xdde5e8, { rough: 0.06, env: 1.8, opacity: 0.16 });
  pet.depthWrite = false;
  pet.userData.depthWrite = false;
  pet.userData.finish = false;
  const petMesh = new THREE.Mesh(lathe(BP, 48), pet);
  petMesh.renderOrder = 6;
  const petGlass = glass(BRAND.ink, { base: 0, rim: 0.42, power: 2.2, edge: 0.6, spec: 0.55 });
  const petShell = new THREE.Mesh(lathe(BP, 48), petGlass);
  asShell(petShell, 22);
  const capB = new THREE.Mesh(cyl(BR * 0.3, 2.3, 0.3, 24), solid(0x5d6266, { rough: 0.45 }));
  capB.position.y = BH + 1.1;
  capB.castShadow = true;
  // the water in it: the inner profile, cut at its level (a world-y discard), its surface a disc with a bright rim
  const IP = BP.map(([r, y]) => [Math.max(0, r - 0.35), Math.min(Math.max(y, 0.4), BH - 0.4)]);
  const LEVEL = { value: -1 };
  const bw = solid(0x9fb3bd, { rough: 0.1, env: 1.4, opacity: 0.62, double: true });
  bw.depthWrite = false;
  bw.userData.depthWrite = false;
  bw.userData.finish = false;
  bw.onBeforeCompile = (s) => {
    s.uniforms.uLevel = LEVEL;
    s.vertexShader = "varying float vSdY;\n" + s.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\n  vSdY = transformed.y;");
    s.fragmentShader = "uniform float uLevel; varying float vSdY;\n" + s.fragmentShader.replace("#include <map_fragment>", "#include <map_fragment>\n  if (vSdY > uLevel) discard;");
  };
  bw.customProgramCacheKey = () => "sd079-bottlewater";
  const bwMesh = new THREE.Mesh(lathe(IP, 48), bw);
  bwMesh.renderOrder = 5;
  const surf = new THREE.Mesh(new THREE.CircleGeometry(1, 40).rotateX(-Math.PI / 2), bw);
  surf.renderOrder = 5;
  const rimMat = glow(BRAND.ink, 1.1);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(1, 0.035, 6, 48).rotateX(Math.PI / 2), rimMat);
  bottle.add(bwMesh, surf, rim, petMesh, petShell, capB);
  // litres → level: the inner volume, integrated once
  const rAt = (y) => {
    for (let i = 1; i < IP.length; i++) {
      const [ra, ya] = IP[i - 1], [rb, yb] = IP[i];
      if (y <= yb && yb > ya) return ra + ((rb - ra) * (y - ya)) / (yb - ya);
    }
    return IP[IP.length - 2][0];
  };
  const LV = new Float32Array(121); // the level (cm) for 0, 0.025 … 3 L
  {
    let v = 0, y = 0.4;
    const dy = 0.05;
    for (let i = 0; i <= 120; i++) {
      const want = (i / 40) * 1000;
      while (v < want && y < BH - 1) { const r = rAt(y + dy / 2); v += Math.PI * r * r * dy; y += dy; }
      LV[i] = y;
    }
  }

  /* ── the hands: 076's painted skin (makeArm), sleeves dark ── */
  const sleeveMat = solid(0x2f3438, { rough: 0.85 });
  sleeveMat.userData.finish = false;
  // (comment) the hand at the lever: palm up, fingers hooked under the lever's tip, from the front-right
  const [GX, GY, GZ] = GROUP.at;
  const MH = GROUP.manette;
  const hinge = new THREE.Vector3(GX + MH.hinge[0], GY + MH.hinge[1], GZ + MH.hinge[2]);
  // retouche 3: the hand SEIZES the lever — a key pinch (the thumb's pad on top of the lever's tip, the side of the curled
  // index under it, the other fingers folded), the lever running out of the pinch toward its hinge; the hand turns with it
  const handRig = new THREE.Group();
  const handA = makeArm(sleeveMat, { curl: [1, 0.9, 0.95, 0.97], thumb: 0, oppose: { fwd: 1.5, y: -10 * DEG, x: 0, z0: -20 * DEG, z1: 0 } });
  const handM = handA.group;
  // the lever leaves the pinch toward its hinge (−x); the forearm comes from the front right, a little below, as before
  const handOut = pinchToward(handA, handM, new THREE.Vector3(-1, 0, 0), new THREE.Vector3(0.45, -0.35, 0.82));
  handRig.add(handM);
  // (like) the hand with a plug: thumb on top, the stopper's tip toward the hose's mouth; it STOPS 3 cm short
  const mouth = new THREE.Vector3(GX + 8, GY - 33, GZ + 4);
  // retouche 3: ONE hand, the forearm from the right (no longer hanging over the funnel, which is hidden in the like): the
  // stopper's wide end in a key pinch (the thumb's pad, the curled index's side), its tip up toward the mouth
  const plugDir = new THREE.Vector3(0.4, -0.9, 0.2).normalize(); // from the mouth toward the hand: under it, a little right
  const plugRig = new THREE.Group();
  const plugA = makeArm(sleeveMat, { curl: [1, 0.9, 0.95, 0.97], thumb: 0, oppose: { fwd: 0, y: -5 * DEG, x: 0, z0: -10 * DEG, z1: 0 } });
  const plugM = plugA.group;
  const stopper = new THREE.Mesh(lathe([[0, 0], [1.55, 0], [1.75, 0.5], [1.2, 3.6], [0, 3.6]], 32, { crease: 30 }).rotateZ(-Math.PI / 2), solid(0x2b2e31, { rough: 0.7 }));
  stopper.castShadow = true;
  {
    const toMouth = plugDir.clone().negate();
    pinchToward(plugA, plugM, toMouth, new THREE.Vector3(0.85, -0.15, 0.5)); // the forearm out to the right, toward us
    // the stopper's wide end in the pinch (the rig's origin), its tip 3.0 on toward the mouth; then the stopper's tip at the origin
    stopper.quaternion.setFromUnitVectors(new THREE.Vector3(1, 0, 0), toMouth);
    stopper.position.copy(toMouth).multiplyScalar(-0.6);
    const tip = toMouth.clone().multiplyScalar(3.0);
    plugM.position.sub(tip);
    stopper.position.sub(tip);
  }
  plugRig.add(plugM, stopper);
  const plugHome = mouth.clone().addScaledVector(plugDir, 3); // 3 cm short of the mouth

  group.add(painted, sliceG, lampG, nipples, straps, xrayG, pipes, shut, bulbG, light, light.target, spill, bounce, bounce.target, pool, pool.target, bottle, handRig, plugRig);

  const A = {
    tank: anchor(group, AX, (Y0 + Y1) / 2, AZ),
    element: anchor(group, AX, E_MID, AZ),
    dome: anchor(group, AX, PISTON.y, AZ),
    cold: anchor(group, BALLON.cold[0], BALLON.cold[1], AZ),
    shut: anchor(group, ...SHUT.at),
    bulb: anchor(group, ...BULB.at),
    bottle: anchor(group, BOTTLE.at[0], BOTTLE.at[1] + BOTTLE.h, BOTTLE.at[2]),
    hand: anchor(group, hinge.x + MH.len, hinge.y, hinge.z),
    plug: anchor(group, mouth.x, mouth.y, mouth.z),
  };

  const H = Y1 - Y0;
  return {
    group, A,
    update(p, time) {
      /* the paint and the X-ray */
      const skinK = clamp01(p.skin);
      const open = clamp01((0.74 - skinK) / 0.74); // 0 painted (down to skin 0.74: the first image stays white) … 1 gone
      const coupe = clamp01(p.coupe || 0); // the cutaway (the principle): the back half painted, the inside seen
      PAINT.uSlice.value = coupe;
      PAINT.uCut.value = open > 0 && coupe < 0.5 ? Y0 - 12 + open * (H + 26) : -1e4;
      PAINT.uBurn.value = (1 - coupe) * p.heat * BURN.peak * smooth(1, 0.84, skinK) * (1 - smooth(0.6, 0.2, skinK) * 0.7) * (0.92 + 0.08 * Math.sin(time * 1.7));
      painted.visible = skinK > 0.02 || coupe > 0.5;
      /* the heating lamp: on above heat 0.5, gone as soon as the cut reaches the cover */
      lampG.visible = painted.visible && open < 0.04;
      const lit = smooth(0.45, 0.55, p.heat);
      lensOn.visible = lit > 0.01;
      lensOff.visible = lit < 0.99;
      setGlow(lampMat, 3 * lit);
      lampHaloMat.opacity = 0.9 * lit;
      nipples.visible = coupe < 0.5; // the cutaway is a diagram of the tank: nothing hangs under it (y < 1 600 stays clear)
      pipes.visible = coupe < 0.5;
      sliceG.visible = coupe > 0.5;
      for (const m of paintEdges) m.opacity = (m.userData.base ?? 0.45) * (1 - open);
      const xr = smooth(0.76, 0.42, skinK);
      jacketGlass.uniforms.uAmount.value = xr * (1 - coupe); // the cutaway is opaque enamel: no glass shell over it
      tankGlass.uniforms.uAmount.value = xr * 0.85 * (1 - coupe);
      xrayG.visible = skinK < 0.76;
      inside.visible = skinK < 0.76;

      /* the element, its heat */
      const heat = clamp01(p.heat);
      heatMesh.visible = heat > 0.01;
      setGlow(heatMat, (0.35 + 1.6 * heat) * (0.9 + 0.1 * Math.sin(time * 2.1)));
      for (let k = 0; k < wisps.length; k++) {
        const w = wisps[k];
        const ph = (time * 0.34 + w.userData.phase) % 1;
        w.position.set(w.userData.x, E.to - 8 + ph * 34, w.userData.z);
        w.material.opacity = heat * xr * Math.sin(Math.PI * ph) * 0.55;
        w.visible = w.material.opacity > 0.01;
      }

      /* the water */
      const warm = clamp01(p.warm), swell = clamp01(p.swell);
      const u = water.uniforms;
      u.uAmt.value = xr;
      u.uLayer.value = WTOP + 2 - warm * (WTOP - Y0 + 6);
      u.uLine.value = (warm > 0.02 && warm < 0.98 ? 1 : 0) * (1 - 0.7 * coupe);
      u.uSoft.value = 6 + 12 * coupe; u.uConv.value = coupe; u.uTime.value = time;
      u.uRim.value = 0.55 + 0.6 * swell;
      u.uSlice.value = coupe;
      { const f = waterFace.uniforms; f.uAmt.value = xr; f.uLayer.value = u.uLayer.value; f.uSoft.value = u.uSoft.value; f.uConv.value = coupe; f.uTime.value = time; f.uLine.value = u.uLine.value; }
      waterMesh.scale.set(1 + 0.04 * swell, 1 + 0.025 * swell, 1 + 0.04 * swell);

      /* the pressure */
      const push = clamp01(p.push);
      const barK = 0.5 + 0.5 * clamp01((p.bar - 4) / 3);
      setGlow(pushMat, 1.5 * push);
      for (let k = 0; k < arrows.length; k++) {
        const a = arrows[k];
        a.visible = push > 0.01;
        const s = (1.6 + 1.2 * Math.sin(time * 2.4 + k * 0.9)) * barK * push;
        a.position.copy(a.userData.base).addScaledVector(a.userData.dir, s);
        a.scale.setScalar(0.4 + 0.6 * push);
      }

      /* the piston: down onto the water, then dead still */
      const press = clamp01(p.press);
      pistonG.visible = press > 0.01;
      const pu = clamp01(press / 0.8);
      pistonG.position.set(AX, WTOP + 0.15 + 11 * (1 - pu * pu) + (press > 0.8 ? 0 : 0), AZ);
      u.uTop.value = press > 0.79 ? 1 : 0.25 * pu;

      /* the shut taps */
      const sh = clamp01(p.shut);
      shut.visible = sh > 0.01;
      shut.scale.setScalar(Math.max(0.01, sh < 1 ? 1.25 * Math.sin(sh * 2.0) / Math.sin(2.0) : 1));

      /* the bulb */
      const b = clamp01(p.bulb);
      const room = 0.7 + 0.3 * clamp01(p.room); // the room (its walls: uDim) recedes far more than the bulb on the heater
      setGlow(glassMat, 2.4 * b);
      haloMat.opacity = 0.5 * b;
      light.intensity = BULB_I * b * room;
      spill.intensity = BULB_I * SPILL * b * room;
      bounce.intensity = BULB_I * BOUNCE * b * room;
      pool.intensity = 6e4 * b * smooth(0.5, 0.6, p.room);
      PAINT.uFill.value = FILL * b * room;

      /* the bottle */
      const bo = clamp01(p.bottle);
      bottle.visible = bo > 0.01;
      bottle.scale.setScalar(0.6 + 0.4 * bo);
      const li = Math.min(3, Math.max(0, p.litres)) * 40;
      const i0 = Math.floor(Math.min(119, li));
      const lev = LV[i0] + (LV[i0 + 1] - LV[i0]) * (li - i0);
      const wet = li > 0.05;
      LEVEL.value = wet ? lev : -1;
      bwMesh.visible = wet;
      surf.visible = wet;
      rim.visible = wet;
      const rs = rAt(lev);
      surf.position.y = lev;
      surf.scale.set(rs, 1, rs);
      rim.position.y = lev;
      rim.scale.set(rs, 1, rs);

      /* the hand at the lever: its fingers under the lever's tip, which rises as the lever turns */
      const hk = clamp01(p.hand);
      handRig.visible = hk > 0.01;
      const ang = LEVER_MAX * clamp01(p.lever);
      const back = 26 * (1 - hk) * (1 - hk);
      handRig.position.set(
        hinge.x + (MH.len - 0.9) * Math.cos(ang) + handOut.x * back,
        hinge.y + (MH.len - 0.9) * Math.sin(ang) + handOut.y * back,
        hinge.z + handOut.z * back,
      );
      handRig.rotation.z = ang; // the pinch turns with the lever

      /* the like's hand: the plug comes, and stops 3 cm short */
      const pk = clamp01(p.plug);
      plugRig.visible = pk > 0.01;
      for (const m of drainG) m.visible = !(p.plug > 0.001);
      const pe = 1 - (1 - pk) * (1 - pk) * (1 - pk);
      const off = 24 * (1 - pe);
      plugRig.position.set(plugHome.x + plugDir.x * off, plugHome.y + plugDir.y * off, plugHome.z + plugDir.z * off);
    },
  };
}
