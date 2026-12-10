// DOSSIER 070 — THE TRACTOR, ITS PLOUGH, THE PEOPLE: you (the farmer), the démineurs and their van, the stake.
// Field frame of plan.js (cm, Y up): the tractor drives toward −x, its left is +z (the land still to plough).
//
//   buildTracteur() → { group, A, update(P, time, px) }
//   A       anchors (they move with `advance`): share (the rear body's share point), exhaust (the pipe's top), cab (the
//           seat), wheel (the left rear hub), you (your chest), hand (your right hand), van (the van's side), stake (its flag)
//   update  P = { advance, engine, spray, tractor, you, reach, call, stake, squad, site, cut, dusk, mood } — plain
//           numbers, sixteen times a frame: nothing allocated.
//
// THE TRACTOR is SOLID AND PAINTED: a mid-size farm tractor of today, very dark green, matt with a light clear coat,
// field dust on everything low; big rear wheels with chevron lugs (black tyres, light grey dished rims), small front
// wheels, a bonnet with its grille and a stack of front weights, a glazed cab (dark glass, four pillars, roof, mirrors),
// the vertical exhaust with its rain flap. No make, no logo. Every paint carries the LOW SUN (plan.js → SUN) as a warm
// light of its own on the faces turned to it and a clear rim where they turn away from the eye: in contre-jour the
// silhouette cuts out on the sky and its edges take the sun. Nothing in it glows.
// THE PLOUGH: a mounted plough, three bodies on a diagonal beam (front body right, −z; rear body left), its headstock
// on the three-point linkage (no reversible twins: upside down on top they cluttered every low frame). Each body: the share (steel polished by the
// soil, streaked along the travel: the brightest thing after the shell), the twisted mouldboard (polished working face
// toward −z, painted back toward the hook's camera), the landside, the leg. At `advance` ≥ −40 the frame rides up about
// its hitch until the rear share's point sits exactly on HIT at 0 (the shell heaved up under it); the middle and front
// bodies stay at work depth (their legs give) — readable before exact. Nothing ever touches
// the fuse; nothing of the fuse moves (the share's blow never arms the shell).
// THE SPRAY (`spray`): lumpy clods on ballistic arcs out of the share's point, mostly up and to the right (−z, behind the
// fuse from the hook's side), the dust gilded when it stands between the eye and the sun, three small sparks along the
// share's cutting edge — at the steel, never at the fuse. It is a fountain: every clod has its own threshold, so as the
// act lets `spray` fall the clods drop out one by one and fly lower.
// THE SMOKE (`engine`): puffs out of the pipe, warm grey, pulsed by the engine's beat; as `engine` falls the last two
// puffs rise (their height is tied to how far `engine` has fallen) and are gone at 0. The tractor shivers ≤ 0.35 cm.
// YOU: the kit's figure of glass. `you` 0 seated in the cab at the wheel (seen behind the glass); 1 standing in the
// furrow beside the shell; `reach` crouches you and brings your right hand to 6 cm above the rust — never on it; `call`
// stands you up and walks you two steps back, phone at your ear.
// THE DÉMINEURS (`squad`): their van parked on the field ≈ 27 m away toward the sun (dark, no lettering, no beacon), two
// solid mid-grey figures (glass vanished at that distance) with helmet and vest (one carries a case) walking from its side door to 2 m from the stake.
// THE STAKE (`stake`): a wooden post driven in 0.9 m from the shell, its little pennant in signal, fluttering.
// `cut` 1: a side elevation — the tractor stays whole and rolls on the section's surface line; the people and the van
// out (the paint can still clip at FIELD.cut.z through `uCut`, unused). `site` 1: everything here is hidden.
import * as THREE from "three";
import { BRAND } from "@kit/brand.js";
import { solid, glow, edgesOf, box, cyl, lathe, plate, anchor, mergeGeometries } from "@kit/build3d.js";
import { makeFigure } from "@kit/figure.js";
import { rng } from "@kit/rng.js";
import { DEG, TRACTOR, PLOUGH, HIT, FIELD, FIELD_SHELL, SUN } from "./plan.js";

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const clamp01 = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);
const sstep = (a, b, x) => {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const UP = V3(0, 1, 0);

/* ─────────────────────────────────────────────────────────── the paint (one program for everything solid here)
   A lit solid with: the low sun as a warm light of its own on the faces turned to it (`uSunK`, no shadow: the studio key
   does the shadows), a little of its own colour given back in the shade (`uLift`), a clear rim where it turns away from
   the eye, stronger on the sun's side (`uRim`); field dust on what is low (`uDustK` under `uDustH` cm); streaks along the
   travel on the steel polished by the soil (`uStreak`); and the soil's cutaway plane (`uCut`): the far side kept, the
   inside dark. */
const SUN_W = V3(...SUN).normalize();
const U = {
  uSun: { value: SUN_W },
  uSunK: { value: 0.5 },
  uWarm: { value: new THREE.Color(0xfff0dc) },
  uRimC: { value: new THREE.Color(BRAND.ink) },
  uDustC: { value: new THREE.Color(0x6e5c48) },
  uCut: { value: 0 },
  uCutZ: { value: FIELD.cut.z },
  uSecC: { value: new THREE.Color(0x191b1a) },
};
const PAINTS = [];
function paint(color, { rough = 0.55, metal = 0.08, env = 0.8, lift = 0.14, rim = 0.4, dust = 0, dustH = 60, streak = 0, glint = 0, coat = 0, opacity = 1, cut = 1, side = THREE.DoubleSide } = {}) {
  const m = solid(color, { rough, metal, env, coat, opacity });
  m.side = side;
  m.userData.finish = false; // paint and soil-polished steel, not a machined face
  const own = { uLift: { value: lift }, uRim: { value: rim }, uDustK: { value: dust }, uDustH: { value: dustH }, uStreak: { value: streak }, uGlint: { value: glint }, uCutOn: { value: cut } };
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, U, own);
    sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vHW;\nvarying vec3 vNW;").replace(
      "#include <project_vertex>",
      `#include <project_vertex>
  #ifdef USE_INSTANCING
    mat4 sdM = modelMatrix * instanceMatrix;
  #else
    mat4 sdM = modelMatrix;
  #endif
  vHW = (sdM * vec4(transformed, 1.0)).xyz;
  vNW = normalize(mat3(sdM) * objectNormal);`,
    );
    sh.fragmentShader = sh.fragmentShader
      .replace(
        "#include <common>",
        `#include <common>
varying vec3 vHW;
varying vec3 vNW;
uniform vec3 uSun, uWarm, uRimC, uDustC, uSecC;
uniform float uSunK, uLift, uRim, uDustK, uDustH, uStreak, uGlint, uCut, uCutZ, uCutOn;`,
      )
      .replace("void main() {", "void main() {\n  if (uCut * uCutOn > 0.5 && vHW.z > uCutZ) discard;")
      .replace(
        "#include <color_fragment>",
        `#include <color_fragment>
  float sdH = clamp((uDustH - vHW.y) / max(uDustH, 1.0), 0.0, 1.0);
  float sdN = 0.5 + 0.5 * sin(vHW.x * 0.23 + 2.0 * sin(vHW.z * 0.19) + vHW.y * 0.31);
  diffuseColor.rgb = mix(diffuseColor.rgb, uDustC, clamp(uDustK * sdH * (0.4 + 0.6 * sdN), 0.0, 1.0));
  diffuseColor.rgb *= 1.0 + uStreak * (0.5 * sin(vHW.z * 7.0 + 3.0 * sin(vHW.y * 1.3)) + 0.3 * sin(vHW.z * 23.0 + vHW.y * 2.0));`,
      )
      .replace(
        "#include <emissivemap_fragment>",
        `#include <emissivemap_fragment>
  vec3 sdNW = normalize(vNW) * (gl_FrontFacing ? 1.0 : -1.0);
  float sdSun = max(dot(sdNW, uSun), 0.0);
  float sdRim = pow(clamp(1.0 - abs(dot(normal, normalize(vViewPosition))), 0.0, 1.0), 3.0);
  totalEmissiveRadiance += diffuseColor.rgb * uWarm * (uLift + uSunK * sdSun) + uRimC * (uRim * sdRim * (0.25 + 0.75 * sdSun));
  // contre-jour: looking toward the low sun, the edges take its warm light (the sun is guessed round the silhouette);
  // the soil-polished steel throws the sun back where its mirror sends it to the eye (the share's glint)
  vec3 sdV = normalize(vHW - cameraPosition);
  float sdBack = pow(max(dot(sdV, uSun), 0.0), 3.0);
  float sdGl = pow(max(dot(reflect(sdV, sdNW), uSun), 0.0), 14.0);
  totalEmissiveRadiance += uWarm * (uRim * 1.0 * sdRim * sdBack + uGlint * sdGl);`,
      )
      .replace("#include <dithering_fragment>", "#include <dithering_fragment>\n  if (uCut * uCutOn > 0.5 && !gl_FrontFacing) gl_FragColor.rgb = uSecC;");
  };
  m.customProgramCacheKey = () => "sd070-tracteur";
  PAINTS.push(m);
  return m;
}

/* ─────────────────────────────────────────────────────────── soft puffs (dust, smoke): instanced quads facing the eye
   A lumpy soft disc (never a flat round), lit more where it stands between the eye and the sun (forward scattering). */
function makePuffs(count, color, { base = 0.6, fwd = 1.0, order = 32 } = {}) {
  const q = new THREE.PlaneGeometry(2, 2);
  const g = new THREE.InstancedBufferGeometry();
  g.index = q.index;
  g.setAttribute("position", q.attributes.position);
  const off = new THREE.InstancedBufferAttribute(new Float32Array(count * 3), 3);
  const size = new THREE.InstancedBufferAttribute(new Float32Array(count), 1);
  const alpha = new THREE.InstancedBufferAttribute(new Float32Array(count), 1);
  const seed = new THREE.InstancedBufferAttribute(new Float32Array(count), 1);
  const r = rng(count * 31 + 7);
  for (let i = 0; i < count; i++) seed.setX(i, r());
  for (const a of [off, size, alpha]) a.setUsage(THREE.DynamicDrawUsage);
  g.setAttribute("iOff", off);
  g.setAttribute("iSize", size);
  g.setAttribute("iAlpha", alpha);
  g.setAttribute("iSeed", seed);
  g.instanceCount = count;
  const mat = new THREE.ShaderMaterial({
    uniforms: { uColor: { value: new THREE.Color(color) }, uSun: U.uSun, uBase: { value: base }, uFwd: { value: fwd } },
    vertexShader: `attribute vec3 iOff; attribute float iSize; attribute float iAlpha; attribute float iSeed;
varying vec2 vUv; varying float vA; varying float vS; varying vec3 vView;
void main() {
  vec4 mv = modelViewMatrix * vec4(iOff, 1.0);
  float c = cos(iSeed * 6.2832), s = sin(iSeed * 6.2832);
  mv.xy += mat2(c, s, -s, c) * position.xy * iSize;
  gl_Position = projectionMatrix * mv;
  vUv = position.xy; vA = iAlpha; vS = iSeed;
  vView = normalize((modelMatrix * vec4(iOff, 1.0)).xyz - cameraPosition);
}`,
    fragmentShader: `uniform vec3 uColor, uSun; uniform float uBase, uFwd;
varying vec2 vUv; varying float vA; varying float vS; varying vec3 vView;
void main() {
  float r = length(vUv);
  float a = atan(vUv.y, vUv.x);
  float lump = 0.76 + 0.1 * sin(a * 3.0 + vS * 40.0) + 0.04 * sin(a * 5.0 - vS * 23.0);
  float m = clamp(1.0 - r / max(lump, 0.2), 0.0, 1.0);
  m = m * m * (3.0 - 2.0 * m);
  float f = pow(clamp(dot(vView, uSun), 0.0, 1.0), 5.0);
  float al = m * vA;
  if (al < 0.003) discard;
  gl_FragColor = vec4(uColor * (uBase + uFwd * f) * (0.8 + 0.2 * (1.0 - r)), al);
}`,
    transparent: true,
    depthWrite: false,
  });
  const mesh = new THREE.Mesh(g, mat);
  mesh.frustumCulled = false;
  mesh.renderOrder = order;
  return { mesh, off, size, alpha, count };
}

/* ─────────────────────────────────────────────────────────── building helpers */
const LIGHT = (mat) => {
  const c = mat.color;
  return 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b > 0.3;
};
/** A mesh with its fine edges (dark on light paint, ink on dark), shadows on. */
function put(parent, geo, mat, { pos, rot, edges = 0.45, shadow = true } = {}) {
  const m = new THREE.Mesh(geo, mat);
  if (pos) m.position.set(...pos);
  if (rot) m.rotation.set(...rot);
  m.castShadow = shadow && !mat.transparent;
  m.receiveShadow = true;
  if (edges) {
    const light = LIGHT(mat);
    m.add(edgesOf(geo, { color: light ? 0x1d2226 : BRAND.ink, width: light ? 1.8 : 1.9, opacity: edges, threshold: 32 }));
  }
  parent.add(m);
  return m;
}
/** A bar of section w × d between two points. */
function strut(parent, a, b, w, d, mat, edges = 0.4) {
  const dir = new THREE.Vector3().subVectors(b, a);
  const m = put(parent, box(w, dir.length(), d, Math.min(w, d) * 0.2), mat, { edges });
  m.position.copy(a).add(b).multiplyScalar(0.5);
  m.quaternion.setFromUnitVectors(UP, dir.normalize());
  return m;
}
/** A lathe profile turned about +z (the wheels' axle). */
const latheZ = (profile, seg, o) => lathe(profile, seg, o).rotateX(Math.PI / 2);

/** The chevron lugs of a tyre: two rows staggered by half a pitch, each lug slanted `alpha` from the axle. */
function lugsGeo(R0, W, h, n, alpha, th) {
  const parts = [];
  const L = W / 2 / Math.cos(alpha);
  const X = new THREE.Vector3(), Y = new THREE.Vector3(), Z = new THREE.Vector3(), M = new THREE.Matrix4();
  for (const side of [1, -1]) {
    for (let k = 0; k < n; k++) {
      const rc = R0 + h / 2 - 0.6;
      const ang = ((k + (side < 0 ? 0.5 : 0)) / n) * Math.PI * 2 + ((L / 2) * Math.sin(alpha)) / rc;
      const er = V3(Math.cos(ang), Math.sin(ang), 0);
      const et = V3(-Math.sin(ang), Math.cos(ang), 0);
      X.copy(et).multiplyScalar(Math.sin(alpha)).add(V3(0, 0, side * Math.cos(alpha))).normalize();
      Z.crossVectors(X, er).normalize();
      Y.crossVectors(Z, X);
      M.makeBasis(X, Y, Z).setPosition(er.x * rc, er.y * rc, side * (W / 4 + 0.5));
      parts.push(new THREE.BoxGeometry(L, h, th).applyMatrix4(M));
    }
  }
  return mergeGeometries(parts);
}

/** A wheel (axle along z, the dished face of the rim toward +z): tyre, lugs, rim, hub and its bolts. */
function makeWheel(R, W, rimR, n, mats) {
  const g = new THREE.Group();
  const h = R > 70 ? 6 : 4.5;
  const R0 = R - h;
  const tyre = latheZ(
    [[rimR + 1, -W / 2 + 3], [rimR + 5, -W / 2 + 0.5], [R0 - 9, -W / 2 - 0.5], [R0 - 2.5, -W / 2 + 3.5], [R0, -W / 2 + 9], [R0, W / 2 - 9], [R0 - 2.5, W / 2 - 3.5], [R0 - 9, W / 2 + 0.5], [rimR + 5, W / 2 - 0.5], [rimR + 1, W / 2 - 3]],
    72,
  );
  put(g, tyre, mats.tyre, { edges: 0 });
  put(g, lugsGeo(R0, W - 4, h, n, 50 * DEG, R > 70 ? 7 : 5.5), mats.tyre, { edges: 0 });
  const rim = latheZ(
    [[0.1, 5], [rimR * 0.2, 5], [rimR * 0.24, 2.5], [rimR * 0.62, 0.5], [rimR * 0.86, 3], [rimR - 1.5, W / 2 - 6], [rimR + 2.5, W / 2 - 3.5], [rimR + 2.5, W / 2 - 1.5]],
    56,
    { bevel: 0.6 },
  );
  put(g, rim, mats.rim, { edges: 0.35 });
  // the barrel inside the tyre (seen past the dish)
  put(g, new THREE.CylinderGeometry(rimR - 1, rimR - 1, W - 8, 40, 1, true).rotateX(Math.PI / 2), mats.rimIn, { edges: 0 });
  const bolts = [];
  for (let k = 0; k < 8; k++) {
    const a = (k / 8) * Math.PI * 2;
    bolts.push(cyl(R > 70 ? 1.5 : 1.1, 3, 0.3, 12).rotateX(Math.PI / 2).translate(Math.cos(a) * rimR * 0.16, Math.sin(a) * rimR * 0.16, 6));
  }
  put(g, mergeGeometries(bolts), mats.hub, { edges: 0 });
  put(g, cyl(rimR * 0.11, 6, 0.6, 24).rotateX(Math.PI / 2).translate(0, 0, 7), mats.hub, { edges: 0.3 });
  return g;
}

/** A twisted mouldboard, body frame (origin at the share's point, +x back, −z toward the cut furrow). */
function mouldboardGeo() {
  // a cylindroid: each height v sweeps from the shin (u 0) to the tail (u 1); the bottom edge sits on the share's back,
  // the top edge flares out to the right (−z) to turn the slice over; the middle is hollowed (concave toward the soil)
  const nu = 28, nv = 16;
  const pos = [];
  const idx = [];
  for (let j = 0; j <= nv; j++) {
    for (let i = 0; i <= nu; i++) {
      const u = i / nu, v = j / nv;
      const bx = 8 + 67 * u, by = 0.28 * bx, bw = 1 + 46 * u;
      const tx = 18 + 74 * u, ty = 48 + 4 * u, tw = -1 + 40 * u + 39 * u * u;
      const hollow = Math.sin(Math.PI * v) * (0.35 + 0.65 * u);
      const x = bx + (tx - bx) * v + 5 * hollow;
      const y = by + (ty - by) * v;
      const w = bw + (tw - bw) * v - 11 * hollow;
      pos.push(x, y, -w);
    }
  }
  for (let j = 0; j < nv; j++) {
    for (let i = 0; i < nu; i++) {
      const a = j * (nu + 1) + i, b = a + 1, c = a + nu + 1, d = c + 1;
      idx.push(a, c, b, b, c, d);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

/** The share: a flat steel blade, point at the origin, its wing to the right (−z), rising toward the back. */
function shareGeo() {
  const g = plate([[0, 0], [4, 4], [28, 30], [36, 40], [48, 38.5], [48, -1], [8, -1]], 1.6, { bevel: 0.35, round: 1 });
  const bend = (geo) => {
    const p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const X = p.getX(i), Y = p.getY(i), Z = p.getZ(i);
      p.setXYZ(i, X, Z + 0.28 * X + 0.05 * Y, -Y);
    }
    p.needsUpdate = true;
  };
  bend(g);
  bend(g.userData.edges);
  g.computeVertexNormals();
  return g;
}

/* ─────────────────────────────────────────────────────────── the build */
export function buildTracteur() {
  const group = new THREE.Group();
  const rig = new THREE.Group(); // the tractor and the plough: slides with `advance`, shivers with `engine`
  group.add(rig);
  const [ax, ay, cz] = TRACTOR.rearAxle;
  const W = TRACTOR.wheel;
  const fx = ax - TRACTOR.wheelbase;

  /* the materials: three values — the very dark green paint, the mid grey of the plough and the chassis, the light
     steel and rims; the tyres black */
  const M = {
    body: paint(0x2c352d, { rough: 0.45, metal: 0.12, lift: 0.16, rim: 0.5, dust: 0.55, dustH: 75 }),
    chassis: paint(0x202422, { rough: 0.6, metal: 0.2, lift: 0.12, rim: 0.35, dust: 0.7, dustH: 110 }),
    tyre: paint(0x151514, { rough: 0.93, metal: 0, env: 0.4, lift: 0.06, rim: 0.28, dust: 0.45, dustH: 400 }),
    rim: paint(0xa8a49a, { rough: 0.45, metal: 0.25, lift: 0.12, rim: 0.3, dust: 0.4, dustH: 120 }),
    rimIn: paint(0x6d6b65, { rough: 0.6, metal: 0.2, lift: 0.08, rim: 0.1, dust: 0.4, dustH: 120 }),
    hub: paint(0x5b5d59, { rough: 0.45, metal: 0.4, lift: 0.1, rim: 0.3 }),
    glass: paint(0x0d1214, { rough: 0.06, metal: 0.35, env: 1.4, lift: 0, rim: 0.55, opacity: 0.58 }),
    inside: paint(0x1c1d1c, { rough: 0.8, metal: 0, lift: 0.05, rim: 0.1 }),
    lens: paint(0xb9bcb7, { rough: 0.55, metal: 0, lift: 0.08, rim: 0.2 }),
    exhaust: paint(0x343533, { rough: 0.5, metal: 0.45, lift: 0.1, rim: 0.4 }),
    shield: paint(0x7b7c77, { rough: 0.45, metal: 0.4, lift: 0.12, rim: 0.4 }),
    plough: paint(0x2a2d2b, { rough: 0.55, metal: 0.2, lift: 0.08, rim: 0.45, dust: 0.45, dustH: 60 }), // dark against the low sun: a silhouette with a warm edge
    steel: paint(0xd6d3cb, { rough: 0.22, metal: 0.6, env: 1.4, lift: 0.14, rim: 0.7, streak: 0.06, glint: 2.6 }),
    mbFace: paint(0xaaa79f, { rough: 0.3, metal: 0.55, env: 1.0, lift: 0.08, rim: 0.6, glint: 1.4, side: THREE.FrontSide }),
    mbBack: paint(0x232624, { rough: 0.55, metal: 0.2, lift: 0.07, rim: 0.6, dust: 0.4, dustH: 60, side: THREE.BackSide }),
    landside: paint(0x4e4d49, { rough: 0.4, metal: 0.45, env: 0.9, lift: 0.08, rim: 0.5 }), // dark: the share alone is the bright steel
  };

  /* ── the wheels ── */
  const wheels = [];
  const wheel = (R, Wd, rimR, n, x, y, z, right) => {
    const w = makeWheel(R, Wd, rimR, n, M);
    w.position.set(x, y, z);
    if (right) w.scale.z = -1;
    w.userData.R = R;
    rig.add(w);
    wheels.push(w);
    return w;
  };
  wheel(W.rear, W.rearW, 50, 21, ax, ay, cz + TRACTOR.track / 2, false);
  wheel(W.rear, W.rearW, 50, 21, ax, ay, cz - TRACTOR.track / 2, true);
  const fTrack = TRACTOR.track / 2 - 10;
  wheel(W.front, W.frontW, 31, 16, fx, W.front, cz + fTrack, false);
  wheel(W.front, W.frontW, 31, 16, fx, W.front, cz - fTrack, true);

  /* ── the fenders (mudguards): an arc over each wheel ── */
  for (const s of [1, -1]) {
    const fr = new THREE.CylinderGeometry(W.rear + 9, W.rear + 9, W.rearW + 8, 40, 1, true, Math.PI - 72 * DEG, 138 * DEG).rotateX(Math.PI / 2);
    put(rig, fr, M.body, { pos: [ax, ay, cz + (s * TRACTOR.track) / 2], edges: 0.5 });
    const ff = new THREE.CylinderGeometry(W.front + 7, W.front + 7, W.frontW + 6, 28, 1, true, Math.PI - 55 * DEG, 100 * DEG).rotateX(Math.PI / 2);
    put(rig, ff, M.body, { pos: [fx, W.front, cz + s * fTrack], edges: 0.5 });
    // the fender's inner wall against the cab
    put(rig, box(150, 30, 2, 0.6), M.body, { pos: [ax, 166, cz + s * 66], edges: 0.4 });
    // the rear axle housing, from the transmission out to the hub
    put(rig, cyl(11, 56, 1, 28).rotateX(Math.PI / 2), M.chassis, { pos: [ax, ay, cz + s * 50], edges: 0.3 });
    // the front axle's ends
    put(rig, cyl(7, 40, 0.8, 20).rotateX(Math.PI / 2), M.chassis, { pos: [fx, W.front, cz + s * (fTrack - 22)], edges: 0.25 });
  }
  put(rig, box(18, 14, 2 * fTrack - 40, 2), M.chassis, { pos: [fx, W.front + 2, cz], edges: 0.3 }); // the front axle beam

  /* ── the block: engine and transmission under the bonnet and the cab ── */
  put(rig, box(260, 44, 54, 4), M.chassis, { pos: [-455, 66, cz], edges: 0.3 });
  put(rig, box(130, 74, 64, 6), M.chassis, { pos: [ax - 20, 98, cz], edges: 0.3 });
  put(rig, box(16, 24, 18, 3), M.chassis, { pos: [-216, 136, cz], edges: 0.3 }); // the top link's bracket
  // the bonnet: a side profile with a rounded nose, given its width
  const bonnet = plate([[-334, 80], [-334, 160], [-540, 156], [-586, 150], [-602, 137], [-607, 114], [-604, 84]], 78, { bevel: 6, round: 3 });
  put(rig, bonnet.translate(0, 0, cz - 39), M.body, { edges: 0.5 });
  for (const s of [1, -1]) put(rig, box(130, 26, 1.2, 0.4), M.chassis, { pos: [-472, 122, cz + s * 39.4], edges: 0.35 }); // the side vents
  // the grille and its slats, the lamps (off: lit, never glowing)
  put(rig, box(3, 46, 58, 1), M.inside, { pos: [-606, 113, cz], edges: 0.3 });
  for (let k = 0; k < 5; k++) put(rig, box(2.5, 2.2, 54, 0.5), M.hub, { pos: [-608, 97 + k * 7.5, cz], edges: 0 });
  for (const s of [1, -1]) put(rig, box(3, 8, 15, 1), M.lens, { pos: [-603, 143, cz + s * 23], edges: 0.4 });
  // the front weights: a stack of plates on their bracket
  put(rig, box(24, 12, 70, 2), M.chassis, { pos: [-618, 58, cz], edges: 0.3 });
  for (let k = 0; k < 8; k++) put(rig, box(5, 38, 66, 1.2), M.chassis, { pos: [-614 - 5.7 * k, 82, cz], edges: 0.45 });
  // the fuel tank on the left, between the wheels
  put(rig, box(90, 44, 26, 6), M.body, { pos: [-400, 92, cz + 50], edges: 0.4 });

  /* ── the cab ── */
  const CAB = { x0: -333, x1: -190, z0: cz - 64, z1: cz + 64, y0: 146, y1: 277 };
  const cxm = (CAB.x0 + CAB.x1) / 2, cw = CAB.z1 - CAB.z0, cl = CAB.x1 - CAB.x0;
  put(rig, box(cl + 4, 22, cw + 4, 3), M.body, { pos: [cxm, CAB.y0 + 9, cz], edges: 0.45 }); // the cab's base
  put(rig, box(cl + 22, 13, cw + 18, 5), M.body, { pos: [cxm - 4, 284, cz], edges: 0.55 }); //    the roof
  for (const x of [CAB.x0, CAB.x1]) for (const z of [CAB.z0, CAB.z1]) put(rig, box(7, CAB.y1 - CAB.y0, 7, 1.5), M.body, { pos: [x, (CAB.y0 + CAB.y1) / 2, z], edges: 0.45 });
  const gy = (CAB.y0 + 20 + CAB.y1) / 2, gh = CAB.y1 - CAB.y0 - 20;
  for (const x of [CAB.x0, CAB.x1]) put(rig, new THREE.BoxGeometry(1.2, gh, cw - 6), M.glass, { pos: [x, gy, cz], edges: 0, shadow: false });
  for (const z of [CAB.z0, CAB.z1]) put(rig, new THREE.BoxGeometry(cl - 6, gh, 1.2), M.glass, { pos: [cxm, gy, z], edges: 0, shadow: false });
  put(rig, box(4, gh, 3, 1), M.body, { pos: [-262, gy, CAB.z1], edges: 0.4 }); // the door's rear edge
  // the mirrors on their arms, the roof lamps
  for (const s of [1, -1]) {
    const z = s > 0 ? CAB.z1 : CAB.z0;
    strut(rig, V3(CAB.x0 - 2, 262, z), V3(CAB.x0 - 14, 252, z + s * 30), 2.4, 2.4, M.chassis, 0);
    put(rig, box(4, 24, 15, 1.5), M.chassis, { pos: [CAB.x0 - 15, 246, z + s * 31], edges: 0.4 });
    put(rig, box(5, 7, 12, 1), M.lens, { pos: [CAB.x0 - 12, 287, cz + s * 40], edges: 0.4 });
  }
  // inside: the seat, the wheel and its column, the dashboard (seen through the dark glass)
  put(rig, box(46, 10, 46, 3), M.inside, { pos: [-262, 190, cz], edges: 0 });
  put(rig, box(10, 56, 44, 3), M.inside, { pos: [-236, 222, cz], edges: 0 });
  put(rig, box(18, 34, cw - 14, 3), M.inside, { pos: [CAB.x0 + 12, 178, cz], edges: 0 });
  const steer = put(rig, new THREE.TorusGeometry(18, 1.7, 10, 40), M.inside, { pos: [-306, 224, cz], edges: 0 });
  steer.rotation.set(0, Math.PI / 2, 0);
  steer.rotateX(-32 * DEG);
  strut(rig, V3(-306, 224, cz), V3(-322, 188, cz), 4, 4, M.inside, 0);
  // the steps up to the door, the handrail
  put(rig, box(4, 92, 4, 1), M.chassis, { pos: [-362, 102, CAB.z1 + 14], edges: 0.3 });
  for (let k = 0; k < 3; k++) put(rig, box(22, 3, 22, 1), M.chassis, { pos: [-352, 66 + k * 30, CAB.z1 + 12], edges: 0.4 });
  strut(rig, V3(-338, 165, CAB.z1 + 5), V3(-338, 252, CAB.z1 + 5), 2.6, 2.6, M.hub, 0.3);

  /* ── the exhaust: pipe, heat shield, the rain flap that bounces on the beat ── */
  const [ex, ey, ez] = TRACTOR.exhaust;
  put(rig, cyl(4.6, ey - 148, 0.4, 24), M.exhaust, { pos: [ex, (ey + 148) / 2, ez], edges: 0.3 });
  put(rig, cyl(7.6, 62, 0.8, 28), M.shield, { pos: [ex, 212, ez], edges: 0.35 });
  const flapPivot = new THREE.Group();
  flapPivot.position.set(ex - 5, ey + 0.5, ez);
  rig.add(flapPivot);
  put(flapPivot, box(11, 0.8, 11, 0.3), M.exhaust, { pos: [5.5, 0, 0], edges: 0.35 });

  /* ── the three-point linkage: lower arms and top link, laid each frame between the tractor and the plough ── */
  const link = (r) => {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 1, 14), M.chassis);
    m.castShadow = m.receiveShadow = true;
    rig.add(m);
    return m;
  };
  const LINKS = [
    { mesh: link(3.4), from: V3(-222, 64, cz + 36), to: V3(-186, 50, cz + 36) },
    { mesh: link(3.4), from: V3(-222, 64, cz - 36), to: V3(-186, 50, cz - 36) },
    { mesh: link(2.8), from: V3(-212, 138, cz), to: V3(-190, 124, cz) },
  ];

  /* ── the plough: headstock, turnover head, diagonal beam, three bodies down and their twins up ── */
  const plough = new THREE.Group(); // its frame = the rig's at work depth; `lift` turns it about the hitch
  rig.add(plough);
  const work = PLOUGH.work;
  // the headstock: an A of plates from the lower pins up to the top pin, the cross shaft
  for (const s of [1, -1]) strut(plough, V3(-186, 50, cz + s * 36), V3(-190, 124, cz + s * 6), 6, 5, M.plough, 0.4);
  put(plough, cyl(2.6, 84, 0.3, 14).rotateX(Math.PI / 2), M.hub, { pos: [-186, 50, cz], edges: 0 });
  put(plough, cyl(13, 34, 1.2, 32).rotateZ(Math.PI / 2), M.plough, { pos: [-166, 84, cz], edges: 0.45 }); // the turnover head
  put(plough, box(30, 30, 40, 3), M.plough, { pos: [-178, 84, cz], edges: 0.4 });
  // the bodies' points (work depth), spaced 85 cm along the travel and 35 cm (one slice) across
  const PTS = [0, 1, 2].map((k) => V3(HIT[0] - 85 * (2 - k), -work, HIT[2] - PLOUGH.slice * (2 - k))); // front, middle, rear
  const YAW = 6 * DEG; // the landside turned a little away from the land (and from the fuse)
  const legOff = V3(40, 0, -6);
  const BEAM_Y = 84;
  const legTop = (p) => V3(p.x + legOff.x, BEAM_Y - 7, p.z + legOff.z);
  const fTop = legTop(PTS[0]), rTop = legTop(PTS[2]);
  const bdir = new THREE.Vector3().subVectors(rTop, fTop).normalize();
  const bA = fTop.clone().addScaledVector(bdir, -34).setY(BEAM_Y), bB = rTop.clone().addScaledVector(bdir, 26).setY(BEAM_Y);
  strut(plough, bA, bB, 13, 13, M.plough, 0.45); // the main beam (a square tube)
  strut(plough, V3(-168, BEAM_Y, cz), bA.clone().setY(BEAM_Y), 12, 12, M.plough, 0.4); // the cross member to the beam
  const mb = mouldboardGeo();
  const shareG = shareGeo();
  const bodies = [];
  const makeBody = () => {
    const b = new THREE.Group();
    put(b, shareG, M.steel, { edges: 0.6 });
    const face = new THREE.Mesh(mb, M.mbFace); // the polished working face (toward −x, −z)
    const back = new THREE.Mesh(mb, M.mbBack); //  the painted back
    face.castShadow = back.castShadow = true;
    face.receiveShadow = back.receiveShadow = true;
    b.add(face, back);
    b.userData.faces = [face, back];
    face.add(edgesOf(mb, { color: BRAND.ink, width: 1.9, opacity: 0.55, threshold: 70 })); // its outline: the top edge takes the light
    put(b, box(80, 11, 1.6, 0.4), M.landside, { pos: [44, 4.5, 0.4], edges: 0.5 }); // the landside
    put(b, box(26, 20, 12, 2), M.plough, { pos: [44, 18, -8], edges: 0.3 }); //          the frog, behind the board
    return b;
  };
  for (let k = 0; k < 3; k++) {
    const p = PTS[k];
    const top = legTop(p);
    // a conventional mounted plough (the reversible's upside-down twins cluttered every low frame)
    const corps = new THREE.Group(); // origin on the beam above the body
    corps.position.copy(top);
    plough.add(corps);
    const body = makeBody();
    body.position.set(p.x - top.x, p.y - top.y, p.z - top.z);
    body.rotation.y = YAW;
    corps.add(body);
    body.updateMatrix();
    const frogTop = V3(40, 28, -8).applyMatrix4(body.matrix);
    const legTopP = V3(frogTop.x - 4, 0, frogTop.z * 0.3);
    const leg = strut(corps, frogTop, legTopP, 7, 15, M.plough, 0.4);
    put(corps, box(18, 12, 20, 2), M.plough, { pos: [legTopP.x, 2, legTopP.z], edges: 0.35 }); // its clamp on the beam
    bodies.push(body);
    // the plough rides up on the shell: the front and middle bodies stay at work depth (their legs give), only the
    // rear one comes up — readable before exact
    body.userData.keep = { y0: body.position.y, leg, foot: frogTop.clone(), top: legTopP, len: frogTop.distanceTo(legTopP), work: p.clone() };
  }
  const rear = bodies[2];
  // the lift: at advance 0 the rear point sits on HIT — a turn φ about the hitch, and a small slide Δ
  const PIV = V3(...TRACTOR.hitch);
  const PHI = 8.5 * DEG;
  const rearWork = PTS[2].clone();
  const rx = rearWork.x - PIV.x, ry = rearWork.y - PIV.y;
  const DX = HIT[0] - (PIV.x + rx * Math.cos(PHI) - ry * Math.sin(PHI));
  const DY = HIT[1] - (PIV.y + rx * Math.sin(PHI) + ry * Math.cos(PHI));
  const DZ = HIT[2] - rearWork.z;

  /* ── the spray: clods, dust, three sparks ── */
  const earth = paint(0x5c4a39, { rough: 1, metal: 0, env: 0.4, lift: 0.14, rim: 0.3, cut: 0 });
  const clodGeo = (() => {
    const g = new THREE.IcosahedronGeometry(1, 1);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
      const k = 0.72 + 0.28 * Math.sin(x * 5.1 + y * 3.7) * Math.cos(z * 4.3 - x * 2.1) + 0.12 * Math.sin(y * 9 + z * 7);
      p.setXYZ(i, x * k, y * k * 0.8, z * k);
    }
    g.computeVertexNormals();
    return g;
  })();
  const NC = 120;
  const clods = new THREE.InstancedMesh(clodGeo, earth, NC);
  clods.castShadow = true;
  clods.frustumCulled = false;
  clods.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  group.add(clods);
  const r1 = rng(7001);
  const CL = Array.from({ length: NC }, (_, i) => {
    // two thirds low and heavy (the gerbe stays round the impact), one third thrown high; nothing thrown at the fuse
    const low = i % 3 !== 0;
    const vx = -85 + 165 * r1();
    const vy = low ? 90 + 120 * r1() : 220 + 170 * r1(); // a real fountain: the high third leaves the frame
    const vz = -150 + (vx < -30 ? 210 : 150) * r1();
    return {
    v: V3(vx, vy, vz),
    o: V3(-3 + 9 * r1(), 1 + 3 * r1(), -2 - 8 * r1()),
    axis: V3(r1() - 0.5, r1() - 0.5, r1() - 0.5).normalize(),
    spin: 3 + 7 * r1(),
    size: 1.2 + 3.6 * r1() * r1(),
    phase: r1(),
    thr: 0.02 + 0.9 * r1(),
  };
  });
  const dust = makePuffs(30, 0xb5a487, { base: 0.55, fwd: 1.4, order: 33 });
  group.add(dust.mesh);
  const r2 = rng(7002);
  const DU = Array.from({ length: dust.count }, () => ({ v: V3(-35 + 75 * r2(), 22 + 55 * r2(), -60 + 52 * r2()), g: 0.6 + 0.8 * r2(), phase: r2(), thr: 0.02 + 0.6 * r2() }));
  const sparkMat = glow(BRAND.ink, 2.4, { additive: true });
  const sparks = [0, 1, 2, 3, 4, 5, 6, 7].map((k) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.42, 1), sparkMat); // ≥ 2 px at 270 px wide from the hook
    m.frustumCulled = false;
    group.add(m);
    const j = k % 3; // along the share's cutting edge, never toward the fuse
    return { m, at: V3(10 + 6 * j, 3.5 + 1.8 * j, -9 - 7 * j), v: V3(-60 + 20 * k, 110 + 18 * k, -70 + 9 * k), phase: k * 0.137 };
  });

  /* ── the smoke ── */
  const smoke = makePuffs(24, 0xa39b8e, { base: 1.0, fwd: 1.2, order: 34 }); // warm grey, lighter than the dusk sky, gilded when backlit // diesel grey, darker than the sky; lit when backlit
  group.add(smoke.mesh);
  const r3 = rng(7003);
  const SM = Array.from({ length: smoke.count }, (_, i) => ({ phase: i / smoke.count, d: V3(18 + 26 * r3(), 34 + 18 * r3(), -10 + 20 * r3()), g: 0.8 + 0.5 * r3(), beat: i % 3 === 0 ? 1.25 : 0.8 }));

  /* ── you ── */
  const you = makeFigure({ hands: "real", shell: true, glassK: 1.5 });
  group.add(you.group);
  const phone = new THREE.Mesh(box(1.2, 14, 7, 0.5), paint(0x1b1c1d, { rough: 0.3, metal: 0.3, lift: 0.08, rim: 0.4, cut: 0 }));
  phone.position.set(-11, -1, 3); // against your right ear (the head's frame: +x is your left)
  phone.rotation.set(0, 0, -0.25);
  you.head.add(phone);
  // where you stand beside the shell, where your hand stops (6 cm off the rust, above the body near the ogive)
  const SH = (() => {
    const [bx, by, bz] = FIELD_SHELL.base;
    const p = FIELD_SHELL.pitch * DEG, yw = FIELD_SHELL.yaw * DEG;
    const a = V3(Math.sin(p) * Math.sin(yw), Math.cos(p), Math.sin(p) * Math.cos(yw));
    const at = (s) => V3(bx + a.x * s, by + a.y * s, bz + a.z * s);
    const n = UP.clone().addScaledVector(a, -a.y).normalize(); // the shell's "up" side
    return { a, at, n };
  })();
  const HAND_W = SH.at(15).addScaledVector(SH.n, 3.75 + 6).add(V3(-1.5, 0, 1.5));
  const STAND = V3(HAND_W.x - 30, 0, HAND_W.z + 40);
  const BACK = V3(STAND.x - 66, 0, STAND.z + 88);
  const FACE = Math.atan2(HAND_W.x - STAND.x, HAND_W.z - STAND.z);
  const SEAT = V3(-262, 196, cz); // your hips in the cab

  /* ── the démineurs and their van ── */
  const van = new THREE.Group();
  van.position.set(1300, 0, -2400); // on the turned land, toward the sun: the démineurs walk out of the light
  van.rotation.y = -45 * DEG;
  group.add(van);
  const vanPaint = paint(0x2a2e31, { rough: 0.38, metal: 0.15, coat: 0.3, lift: 0.14, rim: 0.5, dust: 0.45, dustH: 55, cut: 0 });
  const vanGlass = paint(0x0d1113, { rough: 0.18, metal: 0.1, env: 0.6, lift: 0, rim: 0.35, cut: 0 });
  const vanDark = paint(0x161818, { rough: 0.7, metal: 0.1, lift: 0.05, rim: 0.2, cut: 0 });
  const vanTyre = paint(0x151514, { rough: 0.9, metal: 0, lift: 0.05, rim: 0.25, dust: 0.4, dustH: 300, cut: 0 });
  const vanRim = paint(0x8d8b85, { rough: 0.45, metal: 0.3, lift: 0.1, rim: 0.3, cut: 0 });
  put(van, plate([[-235, 40], [205, 40], [222, 54], [226, 94], [214, 108], [176, 118], [118, 200], [100, 222], [-235, 222]], 196, { bevel: 7, round: 3 }).translate(0, 0, -98), vanPaint, { edges: 0.4 });
  {
    const w = put(van, new THREE.BoxGeometry(1.2, 122, 176), vanGlass, { pos: [146.5, 160, 0], edges: 0, shadow: false });
    w.rotation.z = Math.atan2(76, 104);
    for (const s of [1, -1]) {
      put(van, new THREE.BoxGeometry(50, 48, 1.2), vanGlass, { pos: [142, 162, s * 98.8], edges: 0, shadow: false });
      put(van, box(1.2, 150, 1.2, 0.3), vanDark, { pos: [-40, 125, s * 98.6], edges: 0 }); // the sliding door's seam
      put(van, box(4, 18, 12, 1.5), vanDark, { pos: [178, 150, s * 104], edges: 0.3 }); //       the mirror
      for (const x of [-150, 152]) {
        const wg = new THREE.Group();
        wg.position.set(x, 34, s * 86);
        if (s < 0) wg.scale.z = -1;
        put(wg, cyl(34, 22, 2, 40).rotateX(Math.PI / 2), vanTyre, { edges: 0 });
        put(wg, cyl(20, 23, 1, 32).rotateX(Math.PI / 2), vanRim, { edges: 0.3 });
        van.add(wg);
      }
    }
    put(van, box(8, 16, 190, 3), vanDark, { pos: [224, 50, 0], edges: 0.3 }); // the bumper
    put(van, box(1.2, 170, 1.2, 0.3), vanDark, { pos: [-236, 132, 0], edges: 0 }); // the rear doors' seam
    for (const s of [1, -1]) put(van, box(3, 10, 22, 1.5), M.lens, { pos: [222, 98, s * 72], edges: 0.3 });
  }
  van.updateMatrix();
  const VAN_DOOR = V3(-40, 0, 150).applyMatrix4(van.matrix);
  const crew = [0, 1].map((i) => {
    const f = makeFigure({ shell: true, glassK: 1.0 });
    // seen from 10 to 30 m, glass would vanish in the daylight: the démineurs are solid, mid grey, matt (as the 064's crew)
    const flesh = paint(0x6f716f, { rough: 0.8, metal: 0, lift: 0.16, rim: 0.45, cut: 0 });
    const layers = [];
    f.group.traverse((o) => {
      if (o.userData.shell) layers.push(o);
      else if (o.material === f.body) {
        o.material = flesh;
        o.renderOrder = 0;
        o.castShadow = true;
      }
    });
    for (const l of layers) l.parent.remove(l);
    const kit = paint(0x45494c, { rough: 0.55, metal: 0.1, lift: 0.14, rim: 0.4, cut: 0 });
    const vest = paint(0x33373a, { rough: 0.8, metal: 0, lift: 0.12, rim: 0.35, cut: 0 });
    const helmet = put(f.head, new THREE.SphereGeometry(12.2, 28, 14, 0, Math.PI * 2, 0, Math.PI * 0.55), kit, { edges: 0 });
    helmet.position.set(0, 1.5, 0);
    put(f.head, cyl(13.4, 1.4, 0.4, 32), kit, { pos: [0, 0.6, 0.6], edges: 0 }); // its rim
    const v = put(f.torso, lathe([[12.5, 22], [16.5, 26], [18.5, 40], [18.8, 54], [15, 58]], 32), vest, { edges: 0 });
    v.scale.z = 0.66;
    let kitCase = null;
    if (i === 1) {
      kitCase = put(f.arms.R.hand, box(10, 30, 42, 2), kit, { pos: [0, -17, 0], edges: 0.35 });
    }
    group.add(f.group);
    const end = V3(105 + 52 * i, 0, 150 - 34 * i);
    const start = VAN_DOOR.clone().add(V3(30 * i, 0, -40 * i));
    return { f, kitCase, start, end, len: start.distanceTo(end), head: Math.atan2(end.x - start.x, end.z - start.z) };
  });

  /* ── the stake and its pennant ── */
  const stakeG = new THREE.Group();
  stakeG.position.set(-20, 0, 90);
  group.add(stakeG);
  const wood = paint(0x8a7a62, { rough: 0.85, metal: 0, lift: 0.16, rim: 0.35, dust: 0.3, dustH: 30, cut: 0 });
  const post = put(stakeG, box(4.6, 125, 4.6, 0.5), wood, { edges: 0.4 });
  const flagGeo = (() => {
    const cols = 7;
    const pos = [];
    const idx = [];
    for (let i = 0; i <= cols; i++) {
      const u = i / cols;
      pos.push(u * 26, 8 * (1 - u), 0, u * 26, -8 * (1 - u), 0);
    }
    for (let i = 0; i < cols; i++) idx.push(2 * i, 2 * i + 1, 2 * i + 2, 2 * i + 1, 2 * i + 3, 2 * i + 2);
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    g.setIndex(idx);
    g.computeVertexNormals();
    return g;
  })();
  const flagBase = flagGeo.attributes.position.array.slice();
  const flag = new THREE.Mesh(flagGeo, paint(BRAND.signal, { rough: 0.7, metal: 0, lift: 0.32, rim: 0.3, cut: 0 }));
  flag.position.set(2.3, 92, 0);
  flag.castShadow = true;
  stakeG.add(flag);

  /* ── the anchors ── */
  const A = {
    share: anchor(rear, 0, 0, 0),
    exhaust: anchor(rig, ex, ey, ez),
    cab: anchor(rig, SEAT.x, 200, cz),
    wheel: anchor(rig, ax, ay, cz + TRACTOR.track / 2),
    you: anchor(you.torso, 0, 50, 0),
    hand: anchor(you.arms.R.hand, 0, 0, 0),
    van: anchor(van, 0, 110, 100),
    stake: anchor(stakeG, 14, 92, 0),
  };

  /* ── what fades with `tractor`, what the cut hides ── */
  const rigMats = new Set();
  const rigEdges = [];
  rig.traverse((o) => {
    if (o.isLineSegments2) rigEdges.push(o);
    if (o.material) rigMats.add(o.material);
  });
  for (const m of rigMats) {
    m.userData.fadeBase = m.opacity;
    m.userData.fadeT = m.transparent;
  }
  let faded = false;
  const fade = (k) => {
    const want = k < 0.999;
    if (!want && !faded) return;
    for (const m of rigMats) {
      m.opacity = m.userData.fadeBase * k;
      if (m.transparent !== (want || m.userData.fadeT)) {
        m.transparent = want || m.userData.fadeT;
        m.needsUpdate = true;
      }
    }
    faded = want;
  };

  /* ── scratch (update allocates nothing) ── */
  const tv = new THREE.Vector3(), tw = new THREE.Vector3(), tq = new THREE.Quaternion(), ts = new THREE.Vector3(), tm = new THREE.Matrix4();
  const o = new THREE.Vector3(); // the spray's origin (group frame)
  const ZAX = V3(0, 0, 1);
  const lt = V3(0, 0, 0), rt = V3(0, 0, 0), la = V3(0, 0, 0), ra = V3(0, 0, 0), bend = V3(0, 0, 0), dirV = V3(0, 0, 0), palmV = V3(0, 0, 0);
  const lay = { dir: dirV, palm: palmV };
  const toLocal = (out, w, g, th) => {
    const dx = w.x - g.x, dy = w.y - g.y, dz = w.z - g.z;
    const c = Math.cos(-th), s = Math.sin(-th);
    return out.set(dx * c + dz * s, dy, -dx * s + dz * c);
  };
  const pinOf = (out, p, ca, sa, k) => {
    // a point of the plough frame → the rig frame (turned φ·k about the hitch, slid Δ·k)
    const x = p.x - PIV.x, y = p.y - PIV.y;
    return out.set(PIV.x + x * ca - y * sa + DX * k, PIV.y + x * sa + y * ca + DY * k, p.z + DZ * k);
  };

  return {
    group,
    A,
    update(P, time) {
      const shown = P.site < 0.5;
      const T = P.tractor > 0.01 && shown;
      const cut = P.cut > 0.5;
      // the soil's cutaway is a side elevation: the tractor stays whole and rolls on the section's surface line (clipping
      // it showed a black half-tractor); the shader's own cut (uCut) is kept for a pose that would need it
      U.uCut.value = 0;
      U.uSunK.value = 0.5 * (1 - 0.55 * P.dusk);
      rig.visible = T;
      if (T) fade(clamp01(P.tractor));

      /* the rig: slides, shivers, the wheels roll */
      const eng = clamp01(P.engine);
      const shiver = eng * (0.22 * Math.sin(time * 81.7) + 0.12 * Math.sin(time * 182.2 + 1));
      rig.position.set(-P.advance, shiver, 0);
      for (const w of wheels) w.rotation.z = P.advance / w.userData.R;
      flapPivot.rotation.z = eng * (0.12 + 0.3 * Math.max(0, Math.sin(time * 56.5)));

      /* the plough rides up near the shell */
      const k = sstep(-40, 0, P.advance);
      const ca = Math.cos(PHI * k), sa = Math.sin(PHI * k);
      plough.rotation.set(0, 0, PHI * k);
      plough.position.set(PIV.x + DX * k - (PIV.x * ca - PIV.y * sa), PIV.y + DY * k - (PIV.x * sa + PIV.y * ca), DZ * k);
      for (let i = 0; i < 2; i++) {
        const b = bodies[i], K = b.userData.keep;
        const rise = pinOf(tv, K.work, ca, sa, k).y - K.work.y; // how far the pitch would lift this body
        b.position.y = K.y0 - rise;
        tw.copy(K.foot).y -= rise;
        ts.subVectors(K.top, tw);
        const len = ts.length();
        K.leg.position.copy(tw).addScaledVector(ts, 0.5);
        K.leg.quaternion.setFromUnitVectors(UP, ts.divideScalar(len));
        K.leg.scale.set(1, len / K.len, 1);
      }
      for (const L of LINKS) {
        pinOf(tv, L.to, ca, sa, k);
        tw.subVectors(tv, L.from);
        const len = tw.length();
        L.mesh.position.copy(L.from).addScaledVector(tw, 0.5);
        L.mesh.quaternion.setFromUnitVectors(UP, tw.divideScalar(len));
        L.mesh.scale.set(1, len, 1);
      }

      /* the spray: from the share's point, in the group frame (it does not shiver) */
      const sp = clamp01(P.spray);
      const sprayOn = T && sp > 0.01;
      clods.visible = dust.mesh.visible = sprayOn;
      if (sprayOn) {
        rear.updateWorldMatrix(true, false);
        o.set(6, 2, -6).applyMatrix4(rear.matrixWorld);
        group.worldToLocal(o);
        o.y -= shiver; // the spray is the soil's: it does not shiver with the tractor
        const G = 330, TC = 1.7;
        const vk = 0.45 + 0.55 * sp;
        for (let i = 0; i < NC; i++) {
          const c = CL[i];
          const age = (time / TC + c.phase) % 1;
          const tau = age * TC;
          const on = sp > c.thr;
          const y = c.o.y + c.v.y * vk * tau - 0.5 * G * tau * tau;
          const s = on && o.y + y > -3 ? c.size * (0.55 + 0.45 * sp) * Math.min(1, age * 14) : 0;
          ts.set(o.x + c.o.x + c.v.x * vk * tau, o.y + y, o.z + c.o.z + c.v.z * vk * tau);
          tq.setFromAxisAngle(c.axis, c.spin * tau + c.phase * 6);
          tv.set(s, s, s);
          clods.setMatrixAt(i, tm.compose(ts, tq, tv));
        }
        clods.instanceMatrix.needsUpdate = true;
        const TD = 2.2;
        for (let i = 0; i < dust.count; i++) {
          const d = DU[i];
          const age = (time / TD + d.phase) % 1;
          const tau = age * TD;
          dust.off.setXYZ(i, o.x + d.v.x * tau, o.y + 3 + d.v.y * tau - 9 * tau * tau, o.z + d.v.z * tau);
          dust.size.setX(i, (6 + 34 * age) * d.g);
          dust.alpha.setX(i, sp > d.thr ? 0.38 * sp * Math.pow(Math.sin(Math.PI * Math.min(1, age * 1.15)), 0.8) : 0);
        }
        dust.off.needsUpdate = dust.size.needsUpdate = dust.alpha.needsUpdate = true;
      }
      for (const s of sparks) {
        const life = 0.34;
        const age = (time * 1.1 + s.phase) % 1;
        const tau = age / 1.1;
        const on = sprayOn && sp > 0.3 && tau < life;
        s.m.visible = on;
        if (!on) continue;
        tv.copy(s.at).applyMatrix4(rear.matrixWorld);
        group.worldToLocal(tv);
        s.m.position.set(tv.x + s.v.x * tau, tv.y + s.v.y * tau - 200 * tau * tau, tv.z + s.v.z * tau);
        tw.set(s.v.x, s.v.y - 400 * tau, s.v.z).normalize();
        s.m.quaternion.setFromUnitVectors(ZAX, tw);
        s.m.scale.set(1, 1, 7 * (1 - tau / life) + 1);
      }

      /* the smoke: the engine's beat, then two last puffs as it dies */
      const smokeOn = T && eng > 0.01;
      smoke.mesh.visible = smokeOn;
      if (smokeOn) {
        const ox = ex - P.advance, oy = ey + 2, oz = ez;
        const steady = sstep(0.45, 0.85, eng);
        const TS = 2.4;
        for (let i = 0; i < smoke.count - 2; i++) {
          const s = SM[i];
          const age = (time / TS + s.phase) % 1;
          const tau = age * TS;
          smoke.off.setXYZ(i, ox + s.d.x * tau, oy + s.d.y * tau + 6 * tau * tau, oz + s.d.z * tau);
          smoke.size.setX(i, (8 + 58 * Math.sqrt(age)) * s.g);
          smoke.alpha.setX(i, steady * 0.8 * s.beat * Math.pow(1 - age, 1.6) * Math.min(1, age * 10));
        }
        for (let j = 0; j < 2; j++) {
          const i = smoke.count - 2 + j;
          const top = j === 0 ? 0.75 : 0.4;
          const u = clamp01((top - eng) / top);
          smoke.off.setXYZ(i, ox + 30 * u, oy + 8 + 85 * u, oz + 4 * j);
          smoke.size.setX(i, 14 + 60 * u);
          smoke.alpha.setX(i, eng < top ? 0.85 * Math.sin(Math.PI * u) : 0);
        }
        smoke.off.needsUpdate = smoke.size.needsUpdate = smoke.alpha.needsUpdate = true;
      }

      /* you */
      const youOn = T && !cut;
      you.group.visible = youOn || (T && P.you < 0.5);
      if (you.group.visible) {
        if (P.you < 0.5) {
          // seated at the wheel, behind the glass (moves with the rig)
          you.group.position.set(SEAT.x - P.advance, SEAT.y - you.HIP + shiver, SEAT.z);
          you.group.rotation.set(0, -Math.PI / 2, 0);
          you.leg("L", lt.set(10, 56, 46));
          you.leg("R", rt.set(-10, 56, 46));
          you.reach("L", la.set(16, 126, 38));
          you.reach("R", ra.set(-16, 126, 38));
          you.lean(-6);
          phone.visible = false;
        } else {
          const call = clamp01(P.call);
          const ec = call * call * (3 - 2 * call);
          const rc = sstep(0, 1, P.reach);
          const c = rc * (1 - sstep(0, 0.45, call)); // how far you crouch
          tv.copy(STAND).lerp(BACK, ec);
          tv.y = -46 * c;
          you.group.position.copy(tv);
          you.group.rotation.set(0, FACE, 0);
          // two steps back: the feet swap while `call` runs
          const walk = Math.sin(Math.PI * call);
          const ph = call * Math.PI * 2;
          const up = 46 * c;
          you.leg("L", lt.set(9.5, 8 + up + 6 * walk * Math.max(0, Math.sin(ph)), 14 * c - 15 * walk * Math.sin(ph)));
          you.leg("R", rt.set(-9.5, 8 + up + 6 * walk * Math.max(0, -Math.sin(ph)), -10 * c + 15 * walk * Math.sin(ph)));
          // the right hand: toward the rust (stops 6 cm off), or to the ear with the phone
          const ear = sstep(0.12, 0.6, call);
          toLocal(tw, HAND_W, you.group.position, FACE);
          ra.set(-20.5, 92, 3).lerp(tw, rc * (1 - ear));
          if (ear > 0) ra.lerp(tv.set(-15, 153, 9), ear);
          you.reach("L", la.set(19, 92 - 8 * c, 3 + 30 * c));
          if (ear > 0.5) {
            dirV.set(0.15, 1, 0.1); // the hand cupped on the phone, fingers up
            palmV.set(1, 0, 0);
            you.reach("R", ra, bend.set(-1, -0.4, 0.4), lay);
          } else if (rc > 0.05) {
            dirV.set(tw.x + 20.5, tw.y - 140, tw.z - 3).normalize(); // the fingers toward the shell (from the shoulder), the palm down
            palmV.set(0, -1, 0.2);
            you.reach("R", ra, null, lay);
          } else you.reach("R", ra);
          you.lean(6 + 58 * c);
          phone.visible = call > 0.2;
        }
      }

      /* the démineurs and their van */
      const sq = clamp01(P.squad);
      const squadOn = shown && !cut && sq > 0.01;
      van.visible = squadOn;
      for (const m of crew) {
        m.f.group.visible = squadOn;
        if (!squadOn) continue;
        const e = sq; // the act eases it
        tv.copy(m.start).lerp(m.end, e);
        const stride = 0.8 * (1 - sstep(0.94, 1, e));
        const ph = (e * m.len) / 62 * Math.PI;
        m.f.group.position.set(tv.x, Math.abs(Math.sin(ph)) * 1.6 * stride, tv.z);
        m.f.group.rotation.set(0, m.head, 0);
        const sw = Math.sin(ph) * stride;
        m.f.leg("L", lt.set(8.6, 8 + 7 * Math.max(0, Math.sin(ph)) * stride, 20 * sw));
        m.f.leg("R", rt.set(-8.6, 8 + 7 * Math.max(0, -Math.sin(ph)) * stride, -20 * sw));
        m.f.reach("L", la.set(21, 92, 3 - 16 * sw));
        if (m.kitCase) m.f.reach("R", ra.set(-23, 86, 4));
        else m.f.reach("R", ra.set(-21, 92, 3 + 16 * sw));
        m.f.lean(4 * stride);
      }

      /* the stake */
      const st = clamp01(P.stake);
      stakeG.visible = shown && !cut && st > 0.01;
      if (stakeG.visible) {
        post.position.y = 37.5 + (1 - st) * 34;
        flag.position.y = 92 + (1 - st) * 34;
        flag.scale.setScalar(Math.max(0.01, sstep(0.3, 1, st)));
        const p = flagGeo.attributes.position;
        for (let i = 0; i < p.count; i++) {
          const x = flagBase[3 * i];
          p.setZ(i, Math.sin(x * 0.3 - time * 8.5) * x * 0.09);
        }
        p.needsUpdate = true;
        flagGeo.computeVertexNormals();
      }
    },
  };
}
