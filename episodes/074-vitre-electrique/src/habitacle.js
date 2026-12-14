// DOSSIER 074 — THE CABIN, THE STREET, THE PEOPLE (decor agent, 13/12; journal docs/journal/074-habitacle.md).
//
//   buildHabitacle() → { group, A, env, update(p, time, px) }
//     group   added to the scene at the origin by world.js, never moved: the CAR's frame (plan.js).
//     A       anchors (Object3D): wrist (your child's wrist), finger (your index's tip), knee (the child's knee on the
//             switch), mirror (the rear-view mirror's glass), sun (the sun's disc, far)
//     env     the street at sunset as an equirect texture (world.js: scene.environment, 0.6) — the glass and the paint
//             mirror THIS street, and the cabin takes its warm bounce from it
//     update  sixteen times a frame, nothing allocated. Reads ONLY:
//               cabin sun strip kid kneel arm wrist driver hand handAt pinch glass glass2 lit2 slot mood
//
// A five-door compact, parked at the kerb on an evening street (standard 064: a real place, a real light):
//   · THE SUN is a real light that has a place (073's idiom): a SpotLight far outside along SUN.dir that only gets in
//     through the glass — body, roof, pillars, dashboard and two unseen screens over the right doors below the belt cast
//     its shadow, so its warm patches fall by themselves on the seat backs, the bench, the left door cards, the carpet.
//   · THE STUDIO KEY still lights the right door cards (the hero) but an unseen screen over the roof's left half stops it
//     for the rest of the cabin: the bench and the carpet stay in a warm half-light, the people read as silhouettes.
//   · OUTSIDE is baked once (sun, shade, haze in the vertex colours, MeshBasic): it never depends on the studio's lights.
//     The sun is low (11.5°) ahead-right: ahead-right is an open square (trees in contre-jour, far roofs), the right-hand
//     façades only start behind the car; across the road the façades face the sun (warm, seen through the left windows).
//   · THE PEOPLE are painted, never wood (p2, 13/12): warm skin (sheen, the low sun through the fingers and the ears in
//     contre-jour), hands of a palm, two mounds, knuckles and twelve phalanges with their nails (built at their length,
//     never stretched), clothes in their cloth (a slate jacket, the child's tee and jeans), hair that catches the sun.
//     What is threatened turns signal by a Fresnel rim (a liseré), never a neon fill. Never hurt.
//   · THE SKY is blue-amber (a deep blue away from the sun, amber toward it) and the sun a disc with a halo, a glory and
//     a thin flare: it is seen; the cabin's shadows take the sky's blue (a cool hemisphere light), never sepia.
//   · `strip` takes away what stands between an outside camera and the right doors (roof and headliner, left side, front
//     seats, steering wheel); `cabin` 1 → 0.35 dims the cabin (the autopsy), never to black.
// No brand, no logo. Three colours: signal on the finger / wrist, veille on the plain door's switch (`lit2`), ink the rest.
import * as THREE from "three";
import { box, plate, mergeGeometries } from "@kit/build3d.js";
import { rng } from "@kit/rng.js";
import { SLOT, DOOR, CARD, SWITCH, GLASS, topY, glassX, HAND, KID, DRIVER, STREET, SUN } from "./plan.js";
import { dressHabitacle } from "./habillage.js"; // the dressing (décorateur): pollen, dust, lit windows, the booster

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const mix = (a, b, u) => a + (b - a) * u;
const clamp01 = (x) => Math.min(1, Math.max(0, x));
const smooth = (a, b, x) => { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const DEG = Math.PI / 180;
const SIT_KEYS = ["H", "C", "Hd", "LS", "RS", "LH", "RH", "LK", "RK", "LA", "RA", "LT", "RT", "LW", "RW"];

const VEILLE = 0x5cffb0;
const TO_SUN = V(...SUN.dir).negate().normalize(); // from the car toward the sun
const LEAN = Math.atan(GLASS.lean);
const EYE = V(0, 110, 0); //                        where the baked haze is seen from

/* ── tuning (the planche decides) ── */
const SUN_K = 5.5; //      the sun spot's strength (decay 0)
const SUN_COL = 0xffdcb4; // a warm white, never a fourth colour
const BOUNCE = 1.3; //   the cabin's warm bounce (lower: the inside stays darker than the street, the sun draws its edges)
const HEMI = 0.55; //  the sky's cool fill (blue from above, near black from below): the shadows go cold, never sepia
const KEY_BLOCK = true; // the studio key stopped over the roof's left half (the hero door card keeps it)
const PAINT = 0xd9d3c6; //  the car: a warm white, clear-coated (aligned with portiere.js)

/* ─────────────────────────────────────────────── the sky (one function: the dome, the env, the haze) */

function skyAt(x, y, z, out) {
  // blue-amber: a deep evening blue at the zenith and away from the sun, amber low toward it, the glory around the disc
  const c = Math.max(0, x * TO_SUN.x + y * TO_SUN.y + z * TO_SUN.z);
  const t = smooth(0, 0.55, Math.max(0, y));
  const hz = Math.hypot(x, z) || 1, hs = Math.hypot(TO_SUN.x, TO_SUN.z);
  const toward = smooth(-0.3, 1, (x * TO_SUN.x + z * TO_SUN.z) / (hz * hs));
  const low = 1 - smooth(0, 0.35, Math.max(0, y)); //                 the band along the horizon
  let r = mix(mix(0.2, 0.95, toward * toward), 0.035, t);
  let g = mix(mix(0.3, 0.6, toward), 0.07, t);
  let b = mix(mix(0.5, 0.36, toward), 0.17, t);
  r += 0.05 * low * (1 - toward); g += 0.07 * low * (1 - toward); b += 0.1 * low * (1 - toward);
  const glow = 1.1 * c ** 28 + 0.3 * c ** 7 * (1 - t) + 0.08 * c ** 2 * low;
  r += glow; g += glow * 0.66; b += glow * 0.36;
  if (y < 0) { const k = smooth(0, 0.2, -y); r = mix(r, 0.03, k); g = mix(g, 0.03, k); b = mix(b, 0.034, k); }
  out[0] = r; out[1] = g; out[2] = b;
}

/** The street's panorama for the reflections (half floats, equirect). The sun's core is tight: the cabin's bounce stays a
 *  bounce, the paint and the glass still catch a hot point. */
function streetEnv() {
  const W = 512, H = 256;
  const data = new Uint16Array(W * H * 4);
  const c3 = [0, 0, 0];
  for (let j = 0; j < H; j++) {
    const th = ((j + 0.5) / H - 0.5) * Math.PI;
    for (let i = 0; i < W; i++) {
      const ph = ((i + 0.5) / W - 0.5) * 2 * Math.PI;
      const x = Math.cos(th) * Math.cos(ph), y = Math.sin(th), z = Math.cos(th) * Math.sin(ph);
      skyAt(x, Math.max(0.01, y), z, c3);
      const c = Math.max(0, x * TO_SUN.x + y * TO_SUN.y + z * TO_SUN.z);
      const core = 14 * c ** 1200;
      c3[0] += core; c3[1] += core * 0.86; c3[2] += core * 0.7;
      // the façades across the road (lit) and behind on the right (in shade), low on the horizon
      if (y > -0.05 && y < 0.3) {
        if (x < -0.55) { const k = smooth(0.3, 0.2, y); c3[0] = mix(c3[0], 0.42, k); c3[1] = mix(c3[1], 0.29, k); c3[2] = mix(c3[2], 0.18, k); }
        else if (x > 0.5 && z > 0.2) { const k = smooth(0.26, 0.16, y); c3[0] = mix(c3[0], 0.07, k); c3[1] = mix(c3[1], 0.07, k); c3[2] = mix(c3[2], 0.075, k); }
      }
      if (y < 0) { const k = smooth(0, 0.5, -y); for (let q = 0; q < 3; q++) c3[q] = mix(c3[q] * 0.35, 0.02, k); }
      const o = (j * W + i) * 4;
      for (let q = 0; q < 3; q++) data[o + q] = THREE.DataUtils.toHalfFloat(c3[q]);
      data[o + 3] = THREE.DataUtils.toHalfFloat(1);
    }
  }
  const tex = new THREE.DataTexture(data, W, H, THREE.RGBAFormat, THREE.HalfFloatType);
  tex.mapping = THREE.EquirectangularReflectionMapping;
  tex.colorSpace = THREE.LinearSRGBColorSpace;
  tex.magFilter = tex.minFilter = THREE.LinearFilter;
  tex.needsUpdate = true;
  return tex;
}

/* ─────────────────────────────────────────────── textures (seeded canvases) */

function canvasTex(size, draw, { srgb = true, repeat = [1, 1] } = {}) {
  const c = document.createElement("canvas");
  c.width = c.height = size;
  draw(c.getContext("2d"), size);
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(...repeat);
  t.anisotropy = 8;
  return t;
}
/** Grey noise around `base` (0–255), `amp` its spread, plus a woven grid every `weave` px (0: none). */
function noiseTex(seed, base, amp, weave = 0, repeat = [1, 1], srgb = false) {
  return canvasTex(128, (g, n) => {
    const r = rng(seed), img = g.createImageData(n, n);
    for (let i = 0; i < n * n; i++) {
      const x = i % n, y = (i / n) | 0;
      let v = base + (r() - 0.5) * amp;
      if (weave) v += ((x % weave < weave / 2) !== (y % weave < weave / 2) ? 1 : -1) * amp * 0.35;
      v = Math.max(0, Math.min(255, v));
      img.data[i * 4] = img.data[i * 4 + 1] = img.data[i * 4 + 2] = v;
      img.data[i * 4 + 3] = 255;
    }
    g.putImageData(img, 0, 0);
  }, { srgb, repeat });
}

/* ─────────────────────────────────────────────── materials */

const dimmed = []; // [material, its colour at cabin 1]: `cabin` dims them together
function mat(color, o = {}) {
  if (o.dim !== false && o.env == null) o = { ...o, env: 1.5 };
  const m = o.coat ? new THREE.MeshPhysicalMaterial({ clearcoat: o.coat, clearcoatRoughness: o.coatRough ?? 0.2 }) : new THREE.MeshStandardMaterial();
  m.color.set(color);
  m.roughness = o.rough ?? 0.85;
  m.metalness = o.metal ?? 0;
  if (o.map) m.map = o.map;
  if (o.bump) { m.bumpMap = o.bump; m.bumpScale = o.bumpScale ?? 1; }
  if (o.env != null) m.envMapIntensity = o.env;
  if (o.double) m.side = THREE.DoubleSide;
  if (o.emissive != null) { m.emissive.set(o.emissive); m.emissiveIntensity = o.ei ?? 0; }
  m.userData.finish = false;
  if (o.dim !== false) dimmed.push([m, m.color.clone()]);
  return m;
}
function glassMat(opacity = 0.3) {
  const m = new THREE.MeshStandardMaterial({ color: 0x1a1f21, roughness: 0.04, metalness: 0, transparent: true, opacity, depthWrite: false, side: THREE.DoubleSide, envMapIntensity: 1.7 });
  m.userData.finish = false;
  return m;
}
/* ─────────────────────────────────────────────── shadows: who casts for whom */

const SUN_DEPTH = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking });
const KEY_DEPTH = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking });
let SPOT = null;
/** Casts for the sun only (the key goes through the car's shell: it lights the hero door card). */
function sunCast(m) {
  m.castShadow = true;
  m.customDepthMaterial = SUN_DEPTH;
  m.onBeforeShadow = (r, o, cam, shadowCamera, g, depthMaterial) => {
    const on = shadowCamera === SPOT.shadow.camera;
    depthMaterial.colorWrite = on;
    depthMaterial.depthWrite = on;
  };
  return m;
}
const HIDDEN = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false, side: THREE.DoubleSide });
/** Unseen, casts for the sun only. */
function sunOnly(geo) {
  const m = sunCast(new THREE.Mesh(geo, HIDDEN));
  m.receiveShadow = false;
  return m;
}
/** Unseen, casts for the studio key only (an orthographic shadow camera). */
function keyOnly(geo) {
  const m = new THREE.Mesh(geo, HIDDEN);
  m.castShadow = true;
  m.customDepthMaterial = KEY_DEPTH;
  m.onBeforeShadow = (r, o, cam, shadowCamera, g, depthMaterial) => {
    const on = !!shadowCamera.isOrthographicCamera;
    depthMaterial.colorWrite = on;
    depthMaterial.depthWrite = on;
  };
  return m;
}

/* ─────────────────────────────────────────────── geometry helpers */

/** A rounded box between two corners. */
const rb = (x0, x1, y0, y1, z0, z1, r = 1) => box(x1 - x0, y1 - y0, z1 - z0, r).translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
/** An outline in (z, y) — or (u, y) in a door — given a thickness along x, from x0 to x1. */
const slabX = (pts, x0, x1, bevel = 0.4) => plate(pts, x1 - x0, { bevel, round: 2 }).rotateY(-Math.PI / 2).translate(x1, 0, 0);
/** An outline in (x, z) given a thickness along y, from y1 − d to y1. */
const slabY = (pts, y1, d, bevel = 0.4) => plate(pts, d, { bevel, round: 2 }).rotateX(Math.PI / 2).translate(0, y1, 0);
/** Points on a circle (centre cu, cy; radius r) from θ0 to θ1 (degrees). */
function arc(cu, cy, r, th0, th1, n = 14) {
  const out = [];
  for (let i = 0; i <= n; i++) { const t = (th0 + ((th1 - th0) * i) / n) * DEG; out.push([cu + r * Math.cos(t), cy + r * Math.sin(t)]); }
  return out;
}
const _d = V(), UP = V(0, 1, 0);
/** A box w × d (its section) laid from a to b. */
function beam(a, b, w, d, r = 0.8) {
  _d.subVectors(b, a);
  const l = _d.length();
  const g = box(w, l, d, r).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(UP, _d.clone().normalize()));
  return g.translate((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2);
}
function add(parent, geo, material, { cast = true, receive = true } = {}) {
  const m = new THREE.Mesh(geo, material);
  m.receiveShadow = receive;
  if (cast) sunCast(m);
  parent.add(m);
  return m;
}

/* ─────────────────────────────────────────────── the people's bones */

const BALL = new THREE.SphereGeometry(1, 20, 14);
function bone(parent, m, r0, r1) { // r0 at the first joint, r1 at the second
  const me = new THREE.Mesh(new THREE.CylinderGeometry(r1, r0, 1, 18, 1, true), m);
  me.castShadow = true; me.receiveShadow = true;
  parent.add(me);
  return me;
}
function ball(parent, m, rx, ry = rx, rz = rx) {
  const me = new THREE.Mesh(BALL, m);
  me.scale.set(rx, ry, rz);
  me.castShadow = true; me.receiveShadow = true;
  parent.add(me);
  return me;
}
function lay(me, a, b) {
  _d.subVectors(b, a);
  const l = _d.length();
  me.position.copy(a).addScaledVector(_d, 0.5);
  if (l > 1e-4) me.quaternion.setFromUnitVectors(UP, _d.divideScalar(l));
  me.scale.y = Math.max(0.01, l);
}
const _t = V(), _al = V(), _po = V();
/** Where the middle joint goes between a fixed joint and a target (a, b the two bone lengths, `pole` the side to bend to). */
function twoBones(from, target, a, b, pole, mid) {
  const d = Math.min(a + b - 0.4, Math.max(Math.abs(a - b) + 0.4, _t.subVectors(target, from).length()));
  _al.copy(_t).normalize();
  const foot = (a * a - b * b + d * d) / (2 * d);
  const out = Math.sqrt(Math.max(0, a * a - foot * foot));
  _po.copy(pole).addScaledVector(_al, -pole.dot(_al));
  if (_po.lengthSq() < 1e-6) _po.set(_al.z, 0, -_al.x);
  _po.normalize();
  mid.copy(from).addScaledVector(_al, foot).addScaledVector(_po, out);
}

/* ─────────────────────────────────────────────── the people: skin, cloth, hair, a hand that is a hand */

const SUN_W = { value: TO_SUN.clone() }; // the skin and the hair glow at their edges against the low sun (contre-jour)
const SSS = { value: 1 };
const FRONT_CUT = 0.85; // how much of a light from the camera's side the people lose (1: none of it)
/** Living matter: skin, cloth or hair. `sss` the low sun through its thin parts (fingers, ears, hair) when it stands
 *  behind; `u.uRim.value` 0–1 the threat as a Fresnel liseré (signal), the body never glowing. */
function liveMat(color, { rough = 0.5, sheen = 0.8, sheenColor = 0xd9785a, sheenRough = 0.5, coat = 0, map = null, bump = null, bumpScale = 1, sss = [1, 0.42, 0.26], sssK = 1 } = {}) {
  const m = new THREE.MeshPhysicalMaterial({ color, roughness: rough, metalness: 0, sheen, sheenColor: new THREE.Color(sheenColor), sheenRoughness: sheenRough, clearcoat: coat, clearcoatRoughness: 0.45, envMapIntensity: 0.55 });
  if (map) m.map = map;
  if (bump) { m.bumpMap = bump; m.bumpScale = bumpScale; }
  const u = { uRim: { value: 0 }, uFront: { value: new THREE.Vector4(0.05, 0.6, 2, 3) } }; // uFront.xy: the cone (cos) where a light counts as frontal; .zw: looking that close into the sun, the cut fades (2, 3: never)
  m.userData.u = u;
  m.userData.finish = false;
  const tint = `vec3(${sss.map((v) => (v * sssK).toFixed(3)).join(", ")})`;
  m.onBeforeCompile = (s) => {
    s.uniforms.uRim = u.uRim; s.uniforms.uSunW = SUN_W; s.uniforms.uSSS = SSS; s.uniforms.uFront = u.uFront;
    // retouche passe 3 (13/12): the people are NEVER lit from the front — a direct light that comes from the camera's side
    // (studio key, bounce, the sun at our back) is taken off them; side and back light stay (contre-jour, pénombre)
    s.fragmentShader = s.fragmentShader
      .replace("#include <lights_physical_pars_fragment>", `#include <lights_physical_pars_fragment>
      void sdNoFront( IncidentLight dl, const in vec3 gp, const in vec3 gn, const in vec3 gv, const in vec3 gc, const in PhysicalMaterial mt, inout ReflectedLight rl ) {
        float intoSun = dot( -gv, normalize( ( viewMatrix * vec4( uSunW, 0.0 ) ).xyz ) );
        dl.color *= 1.0 - ${FRONT_CUT.toFixed(2)} * smoothstep( uFront.x, uFront.y, dot( dl.direction, gv ) ) * ( 1.0 - smoothstep( uFront.z, uFront.w, intoSun ) );
        RE_Direct( dl, gp, gn, gv, gc, mt, rl );
      }`)
      .replace("#include <lights_fragment_begin>", THREE.ShaderChunk.lights_fragment_begin.replaceAll("RE_Direct( directLight", "sdNoFront( directLight"));
    s.fragmentShader = "uniform float uRim;\nuniform vec3 uSunW;\nuniform float uSSS;\nuniform vec4 uFront;\n" + s.fragmentShader.replace(
      "#include <emissivemap_fragment>",
      `#include <emissivemap_fragment>
      { vec3 vv = normalize(vViewPosition);
        float fr = 1.0 - clamp(abs(dot(vv, normal)), 0.0, 1.0);
        vec3 sd = normalize((viewMatrix * vec4(uSunW, 0.0)).xyz);
        float back = pow(clamp(dot(-vv, sd), 0.0, 1.0), 8.0);
        totalEmissiveRadiance += diffuseColor.rgb * ${tint} * uSSS * back * (0.03 + 1.5 * pow(fr, 2.5));
        totalEmissiveRadiance += vec3(1.0, 0.105, 0.028) * uRim * (0.025 + 1.7 * pow(fr, 3.5)); }`, // an edge, never a salmon arm
    );
  };
  m.customProgramCacheKey = () => `sd074-live2-${tint}`;
  return m;
}
// the skin (passe 3, « gant » en lumière directe): pores in the bump, a mottled albedo (never one flat colour), less sheen
let MOTTLE = null;
const skinMat = (color = 0xb88066) => {
  MOTTLE ??= noiseTex(43, 236, 16, 0, [1, 1], true);
  return liveMat(color, { rough: 0.6, sheen: 0.12, sheenColor: 0xc89a86, sheenRough: 0.6, coat: 0.12, map: MOTTLE, sss: [0.95, 0.36, 0.2], sssK: 1.2 });
};

/** One phalanx: a tapered round, its two ends domed (built at its length, never stretched), flattened back to front. */
function phalanx(L, r0, r1, flat = 0.84) {
  const pts = [];
  for (let i = 0; i <= 6; i++) { const a = (i / 6) * Math.PI / 2; pts.push(new THREE.Vector2(r0 * Math.sin(a) + 1e-4, -0.75 * r0 * Math.cos(a))); }
  pts.push(new THREE.Vector2(mix(r0, r1, 0.5) * 1.02, L * 0.5));
  for (let i = 0; i <= 7; i++) { const a = Math.PI / 2 + (i / 7) * Math.PI / 2; pts.push(new THREE.Vector2(r1 * Math.sin(a) + 1e-4, L - r1 * Math.cos(a))); }
  return new THREE.LatheGeometry(pts, 18).scale(1, 1, flat);
}
/** The palm: a soft slab (a sphere pushed square), wider at the knuckles, lower on the little finger's side, hollow inside. */
const PALM = (() => {
  const g = new THREE.SphereGeometry(1, 40, 28), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const sx = Math.sign(x) * Math.abs(x) ** 0.6, sy = Math.sign(y) * Math.abs(y) ** 0.75;
    let yy = 4.8 + 4.6 * sy;
    if (sy > 0) yy -= 0.9 * sy * clamp01(-sx);
    const u = clamp01(yy / 9.4);
    const w = mix(2.7, 3.65, smooth(0.05, 0.75, u));
    let zz = z * mix(1.3, 1.05, u);
    if (z > 0) zz -= 0.45 * (1 - x * x) * (1 - sy * sy);
    p.setXYZ(i, 0.3 + w * sx, yy, zz);
  }
  g.computeVertexNormals();
  return g;
})();
const NAIL = new THREE.SphereGeometry(1, 16, 10);
// the fingers (hand coordinates: origin the wrist, +y toward the fingers, +z the palm's normal, +x the thumb):
// [x and y of the knuckle, the three phalanges, the radius at the knuckle]: index, middle, ring, little
const FING = [[2.45, 8.7, [4.5, 2.6, 2.0], 0.8], [0.7, 9.0, [4.9, 2.9, 2.1], 0.82], [-1.05, 8.75, [4.5, 2.7, 2.0], 0.77], [-2.65, 8.05, [3.6, 2.15, 1.8], 0.67]];
const SPLAY = [0.05, 0, -0.06, -0.12];
// the poses: each finger's three flexions toward the palm, cumulative (degrees)
// over the glass's edge (passe 3): the proximal phalanx up and out to the edge, the middle one over it, the tip down OUTSIDE;
// the hand itself tilted HOOK_TILT outward (palm out and down, the back of the hand up toward the camera inside)
const HOOK = [[8, 98, 150], [10, 96, 146], [14, 100, 150], [6, 74, 128]]; // the little one rests on the glass's inside face
const HOOK_TILT = 30 * DEG;
const PRESS = [[10, 28, 45], [22, 100, 168], [26, 105, 170], [30, 108, 170]]; // the index on the switch, the others curled
const LOOSE = [[14, 40, 66], [16, 46, 74], [19, 50, 80], [22, 56, 86]]; //   a child's hand, hanging
const FLAT = [[4, 12, 20], [3, 10, 18], [5, 12, 20], [8, 16, 24]]; //            a child's hand, flat on the sill
const XAX = V(1, 0, 0), THX = V(0.6, 0, 0.8).normalize();
const _bx = V(), _by = V(), _bz = V(), _bm = new THREE.Matrix4(), _hd = V();
/** Put a mesh built along +y at `a`, its y toward `b` (never scaled), its x as near `xRef` as it can be. */
function place(me, a, b, xRef) {
  _by.subVectors(b, a).normalize();
  _bx.copy(xRef).addScaledVector(_by, -xRef.dot(_by));
  if (_bx.lengthSq() < 1e-6) _bx.set(_by.y, -_by.x, 0);
  _bx.normalize();
  _bz.crossVectors(_bx, _by);
  _bm.makeBasis(_bx, _by, _bz);
  me.quaternion.setFromRotationMatrix(_bm);
  me.position.copy(a);
}
/** Orient a group from its y (up) and its z (front), both world vectors (rewritten). */
function face(g, y, z) {
  y.normalize();
  z.addScaledVector(y, -z.dot(y)).normalize();
  _bx.crossVectors(y, z);
  _bm.makeBasis(_bx, y, z);
  g.quaternion.setFromRotationMatrix(_bm);
}
function live(parent, geo, m) {
  const me = new THREE.Mesh(geo, m);
  me.castShadow = true; me.receiveShadow = true;
  parent.add(me);
  return me;
}
/** A hand: palm, its two mounds and the knuckles, four fingers of three phalanges each with its nail, the thumb.
 *  `index` its own matter (the liseré). `pose(P, bend)` folds it; `tip` the index's tip in hand coordinates. */
function makeHand(parent, skin, index, nailM) {
  const g = new THREE.Group(); parent.add(g);
  live(g, PALM, skin);
  const thenar = ball(g, skin, 1.9, 3.1, 1.45); thenar.position.set(2.5, 3.5, 0.45); thenar.rotation.z = -0.4;
  ball(g, skin, 1.5, 3.2, 1.2).position.set(-2.4, 3.9, 0.35);
  ball(g, skin, 2.75, 2.2, 1.85); //                                                  the wrist
  const fingers = FING.map(([x, y, L, r], n) => {
    const m = n === 0 ? index : skin;
    const rs = [r, r * 0.9, r * 0.81, r * 0.72];
    const ph = L.map((l, i) => live(g, phalanx(l, rs[i], rs[i + 1]), m));
    const nail = new THREE.Mesh(NAIL, nailM);
    nail.scale.set(rs[3] * 0.78, L[2] * 0.42, 0.18);
    nail.position.set(0, L[2] - L[2] * 0.42 + 0.15, -rs[3] * 0.84 + 0.04);
    ph[2].add(nail);
    // the knuckles: a bulge on the back at each joint (a hand, not a glove's sausages)
    const kn = [ball(g, m, r * 1.04, r * 0.95, r * 0.9), ball(g, m, rs[1] * 1.08, rs[1] * 1.0, rs[1] * 0.95), ball(g, m, rs[2] * 1.05, rs[2] * 0.98, rs[2] * 0.92)];
    kn[0].position.set(x, y + 0.2, -0.35);
    return { L, ph, kn, p: [V(x, y, 0.15), V(), V(), V()], s: SPLAY[n] };
  });
  // the thumb, along the palm's edge (it never leaves the palm's plane: the glass is there)
  const T = [V(2.8, 2.4, 0.05), V(), V(), V()], TL = [4.0, 3.0, 2.5], TD = [[0.5, 0.86, 0.02], [0.17, 0.98, 0.03], [0.03, 1, 0]];
  const tr = [1.15, 1.0, 0.9, 0.8];
  for (let i = 0; i < 3; i++) {
    T[i + 1].copy(T[i]).addScaledVector(_hd.set(...TD[i]).normalize(), TL[i]);
    place(live(g, phalanx(TL[i], tr[i], tr[i + 1], 0.86), skin), T[i], T[i + 1], THX);
  }
  const tn = new THREE.Mesh(NAIL, nailM);
  tn.scale.set(0.66, 1.1, 0.18); tn.position.set(0, TL[2] - 0.9, -0.72);
  g.children[g.children.length - 1].add(tn);
  const tip = V(), pip = V();
  return {
    g, tip, pip,
    pose(P, bend = 0) {
      for (let n = 0; n < 4; n++) {
        const f = fingers[n], a = P[n];
        for (let i = 0; i < 3; i++) {
          const c = (a[i] + (n === 0 && i > 0 ? 6 * bend : 0)) * DEG;
          _hd.set(f.s * Math.cos(c), Math.cos(c), Math.sin(c)).normalize();
          f.p[i + 1].copy(f.p[i]).addScaledVector(_hd, f.L[i]);
          place(f.ph[i], f.p[i], f.p[i + 1], XAX);
          if (i > 0) { f.kn[i].position.copy(f.p[i]); f.kn[i].quaternion.copy(f.ph[i].quaternion); }
        }
      }
      tip.copy(fingers[0].p[3]);
      pip.copy(fingers[0].p[2]);
    },
  };
}
/** A torso in its clothes, hips at y 0, shoulders near y 28 (a child; an adult is this, scaled). x the shoulders. */
const TORSO = (() => {
  const prof = [[0, -3.5], [5.6, -3], [7.2, -1], [7.6, 2], [7.1, 6], [6.8, 10], [7.3, 15], [7.9, 20], [8.2, 24], [7.7, 27.2], [5.8, 29.4], [3.4, 30.5], [3.0, 31], [0, 31.2]];
  return new THREE.LatheGeometry(prof.map(([r, y]) => new THREE.Vector2(r + 1e-4, y)), 36).scale(1, 1, 0.68);
})();
/** A head: skull and jaw, the nose, the ears, the hair (a cap swept back, its volume at the nape). Face toward +z. */
function makeHead(parent, skin, hair, s = 1) {
  const g = new THREE.Group(); g.scale.setScalar(s); parent.add(g);
  ball(g, skin, 7.2, 8.2, 7.9).position.set(0, 0.6, 0);
  ball(g, skin, 5.3, 4.6, 5.6).position.set(0, -4.2, 1.5);
  const nose = ball(g, skin, 0.95, 1.5, 1.15); nose.position.set(0, -1.7, 7.6); nose.rotation.x = -0.3;
  for (const x of [-7.0, 7.0]) ball(g, skin, 1.0, 2.2, 1.5).position.set(x, -0.6, -0.6);
  const cap = live(g, new THREE.SphereGeometry(1, 48, 24, 0, Math.PI * 2, 0, Math.PI * 0.6), hair);
  cap.scale.set(7.75, 8.75, 8.35); cap.position.set(0, 0.9, -0.6); cap.rotation.x = -0.3;
  ball(g, hair, 7.35, 6.5, 6.3).position.set(0, -1.2, -2.6);
  const fringe = ball(g, hair, 5.6, 2.1, 2.6); fringe.position.set(0.8, 5.3, 5.2); fringe.rotation.set(0.5, 0, 0.12);
  return g;
}

/* ─────────────────────────────────────────────── a plain door (door-local: x, y the world's, z = u) */

/** The door's outline below the belt in (u, y); `arch`: the rear door's cut around the rear wheel. */
function doorOutline(arch, u0 = 0, u1 = DOOR.length, y0 = DOOR.bottom, y1 = DOOR.belt) {
  if (!arch) return [[u0, y0], [u1, y0], [u1, y1], [u0, y1]];
  const cu = 106, cy = 31, r = 37;
  const ua = cu - Math.sqrt(r * r - (y0 - cy) ** 2);
  const thA = Math.acos((ua - cu) / r) / DEG, thB = Math.acos((u1 - cu) / r) / DEG;
  return [[u0, y0], [ua, y0], ...arc(cu, cy, r, thA, thB, 10).slice(1), [u1, y1], [u0, y1]];
}

/** A painted door like the hero (skin, frame, seals, door card, armrest, switch, handle, speaker, pocket, glass). */
function buildDoor(M, { arch = false, lit = false }) {
  const g = new THREE.Group();
  // outside: the skin, its handle, the belt strip
  add(g, slabX(doorOutline(arch), 85.6, 88.6, 0.9), M.paint);
  add(g, rb(87.8, 88.8, 84.8, 90.2, 64, 84, 0.5), M.black);
  add(g, rb(88.4, 90.6, 86, 88.8, 66, 82, 0.9), M.paint);
  add(g, rb(84.6, 89.2, 95.2, 97.6, 3, 93, 0.6), M.black);
  // the window frame (sash) and its seals
  add(g, rb(78, 87.2, 134, 139.5, 1.5, 78.5, 0.9), M.black);
  add(g, rb(78, 87.2, 95.5, 139.5, 0, 4.6, 0.7), M.black);
  const rear = V(0, 115, 84 + 2.4), dir = Math.atan2(-16, 38);
  const post = box(9.2, 46, 4.6, 0.7).rotateX(dir).translate(82.6, rear.y, rear.z);
  add(g, post, M.black);
  add(g, rb(79.2, 84.4, 132.4, 134.6, 4, 76, 0.6), M.rubber);
  add(g, rb(79.2, 84.4, 96, 134.6, 3.6, 6, 0.6), M.rubber);
  add(g, box(5.2, 41, 2.2, 0.6).rotateX(dir).translate(81.8, 115, 84 - 0.4), M.rubber);
  // inside: the door card (dark lower, grained sill cap, cloth insert), armrest, switch pod, pull, handle, speaker, pocket
  add(g, slabX(doorOutline(arch, 2, 94, 37, 94.5), 68, 73.5, 1.4), M.doorCard);
  add(g, rb(65.8, 78.6, 92.6, 97.4, 2.5, 93.5, 1.4), M.cap);
  add(g, slabX([[10, 75], [90, 75], [90, 91.5], [10, 91.5]], 66.8, 68.6, 0.8), M.cloth);
  add(g, rb(57.6, 68.6, 62, 70, 24, 82, 2.6), M.arm);
  add(g, rb(58.4, 66.4, 69.2, 70.7, 27, 40, 0.8), M.pod);
  const sw = add(g, rb(SWITCH.x - 2.1, SWITCH.x + 2.1, SWITCH.y - 0.6, SWITCH.y + 0.6, SWITCH.u - 1.1, SWITCH.u + 1.1, 0.4),
    mat(0x1c1d1f, { rough: 0.35, emissive: VEILLE, dim: false }));
  add(g, rb(66.4, 68.6, 70.6, 79.4, 56, 76, 1), M.black);
  add(g, rb(63.6, 68.2, 78.4, 80.2, 55, 77, 0.7), M.arm);
  add(g, rb(67, 68.7, 82.6, 89.4, 8.6, 19.4, 0.9), M.black);
  add(g, rb(66, 67.6, 85, 87.2, 10.4, 17.6, 0.7), M.chrome);
  add(g, new THREE.CylinderGeometry(8, 8, 1.2, 40).rotateZ(Math.PI / 2).translate(67.6, CARD.speaker.y, CARD.speaker.u), M.grille);
  add(g, new THREE.TorusGeometry(8.4, 0.7, 8, 40).rotateY(Math.PI / 2).translate(67.6, CARD.speaker.y, CARD.speaker.u), M.cap);
  add(g, rb(61.4, 68.2, 46.6, 51, 32, arch ? 70 : 90, 1.2), M.arm);
  // the glass (its own group: it slides along its lean)
  const pane = new THREE.Group();
  const outline = [[5, 85], [91, 85], [91, 96], [75.6, 135], [5, 135]];
  const lean = new THREE.Group(); // leaning inward toward its top, about (x0, belt)
  lean.rotation.z = LEAN;
  lean.position.set(GLASS.x0, DOOR.belt, 0);
  const gm = new THREE.Mesh(slabX(outline, -GLASS.thick / 2, GLASS.thick / 2, 0.15), M.glass);
  gm.position.set(0, -DOOR.belt, 0);
  gm.renderOrder = 2;
  lean.add(gm);
  pane.add(lean);
  g.add(pane);
  void lit;
  return { g, pane, sw };
}
/** Slide a door's glass to `glass` (0 down … 1 shut): along its lean. */
function setPane(pane, glass) {
  const dy = topY(glass) - 135;
  pane.position.set(-GLASS.lean * dy, dy, 0);
}

/* ─────────────────────────────────────────────── outside: baked */

const _n = V(), _p = V(), _v = V();
const SKY3 = [0, 0, 0];
/** Sun, shade, sky and haze in the vertex colours (the geometry in world coordinates). */
function bake(geo, albedo, o = {}) {
  const pos = geo.attributes.position, nor = geo.attributes.normal;
  const col = new Float32Array(pos.count * 3);
  const sunK = o.sun ?? 1, haze = o.haze ?? 2300; // the street's depth: the far end goes into the sky's blue-amber
  for (let i = 0; i < pos.count; i++) {
    _p.fromBufferAttribute(pos, i);
    _n.fromBufferAttribute(nor, i);
    const s = Math.max(0, _n.dot(TO_SUN)) * sunK;
    const up = 0.5 + 0.5 * _n.y;
    let r = albedo[0] * (0.05 + 0.09 * up + 2.4 * s); //   the shade takes the blue of the sky, the sun its amber
    let g = albedo[1] * (0.065 + 0.13 * up + 2.4 * s * 0.74);
    let b = albedo[2] * (0.1 + 0.22 * up + 2.4 * s * 0.48);
    _v.subVectors(_p, EYE);
    const dist = _v.length();
    _v.divideScalar(dist || 1);
    if (o.glare) { // the low sun on the asphalt, seen from the car
      const sp = Math.max(0, _v.x * TO_SUN.x - _v.y * TO_SUN.y + _v.z * TO_SUN.z);
      const k = o.glare * sp ** 40;
      r += k; g += k * 0.7; b += k * 0.45;
    }
    skyAt(_v.x, Math.max(0.03, _v.y), _v.z, SKY3);
    const f = (1 - Math.exp(-dist / haze)) * 0.92;
    col[i * 3] = mix(r, SKY3[0], f);
    col[i * 3 + 1] = mix(g, SKY3[1], f);
    col[i * 3 + 2] = mix(b, SKY3[2], f);
  }
  geo.setAttribute("color", new THREE.BufferAttribute(col, 3));
  return geo;
}
/** A box (corners) for a façade: its uvs in 3 m bays. */
function facadeBox(x0, x1, y1, z0, z1) {
  const g = new THREE.BoxGeometry(x1 - x0, y1, z1 - z0).translate((x0 + x1) / 2, y1 / 2, (z0 + z1) / 2);
  const uv = g.attributes.uv;
  const w = x1 - x0, d = z1 - z0;
  for (let i = 0; i < uv.count; i++) {
    const f = (i / 4) | 0;
    const su = f < 2 ? d / 320 : f < 4 ? 0 : w / 320, sv = f < 2 || f >= 4 ? y1 / 300 : 0;
    uv.setXY(i, uv.getX(i) * su, uv.getY(i) * sv);
  }
  return g;
}
function tree(r, x, z, h, out) {
  const trunk = new THREE.CylinderGeometry(h * 0.025, h * 0.04, h * 0.55, 8).translate(x, h * 0.275, z);
  out.trunks.push(bake(trunk.toNonIndexed(), [0.18, 0.15, 0.12], { sun: 0.6 }));
  const n = 4 + ((r() * 4) | 0);
  for (let i = 0; i < n; i++) {
    const rad = h * (0.16 + r() * 0.12);
    const g = new THREE.IcosahedronGeometry(rad, 3);
    const p = g.attributes.position;
    const s1 = r() * 10, s2 = r() * 10;
    for (let k = 0; k < p.count; k++) {
      _p.fromBufferAttribute(p, k).normalize();
      const w = 1 + 0.12 * Math.sin(_p.x * 7 + s1) * Math.sin(_p.y * 6 + s2) + 0.07 * Math.sin(_p.z * 13 + s1 * 2);
      p.setXYZ(k, _p.x * rad * w, _p.y * rad * w * 0.85, _p.z * rad * w);
      g.attributes.normal.setXYZ(k, _p.x, _p.y, _p.z);
    }
    const a = r() * Math.PI * 2, d = h * 0.18 * r();
    g.translate(x + Math.cos(a) * d, h * (0.62 + r() * 0.22), z + Math.sin(a) * d);
    out.leaves.push(bake(g, [0.15, 0.14, 0.11], { sun: 0.7 }));
  }
}

function buildOutside(group) {
  const outside = new THREE.Group();
  outside.name = "street";
  group.add(outside);
  const baked = new THREE.MeshBasicMaterial({ vertexColors: true, fog: false });
  const r = rng(74);
  // the sky: a dome, the same colours as the env
  const dome = new THREE.SphereGeometry(STREET.far, 128, 64);
  const dp = dome.attributes.position;
  const dc = new Float32Array(dp.count * 3);
  for (let i = 0; i < dp.count; i++) {
    _p.fromBufferAttribute(dp, i).normalize();
    skyAt(_p.x, _p.y, _p.z, SKY3);
    dc[i * 3] = SKY3[0]; dc[i * 3 + 1] = SKY3[1]; dc[i * 3 + 2] = SKY3[2];
  }
  dome.setAttribute("color", new THREE.BufferAttribute(dc, 3));
  const skyMat = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false, depthWrite: false });
  const sky = new THREE.Mesh(dome, skyMat);
  sky.renderOrder = -10;
  outside.add(sky);
  // the sun: a hot core and its glory (sprites: they face the camera), far along −SUN.dir
  const glowTex = canvasTex(128, (g, n) => {
    const gr = g.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n / 2);
    gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.15, "rgba(255,255,255,0.55)");
    gr.addColorStop(0.45, "rgba(255,255,255,0.12)"); gr.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = gr; g.fillRect(0, 0, n, n);
  });
  const discTex = canvasTex(128, (g, n) => { // a disc with an edge (the sun is a thing in the sky, not a smear)
    const gr = g.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n / 2);
    gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.36, "rgba(255,255,255,1)");
    gr.addColorStop(0.45, "rgba(255,255,255,0.3)"); gr.addColorStop(0.5, "rgba(255,255,255,0)"); gr.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = gr; g.fillRect(0, 0, n, n);
  });
  const sunAt = TO_SUN.clone().multiplyScalar(SUN.disc);
  const sprite = (map, [r, g, b], sx, sy = sx) => {
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map, color: new THREE.Color(r, g, b), blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
    sp.scale.set(sx, sy, 1); sp.position.copy(sunAt); sp.renderOrder = -5; sp.userData.rgb = [r, g, b];
    outside.add(sp);
    return sp;
  };
  const core = sprite(discTex, [6, 5.2, 4.1], 170); //            the disc (≈ 2°: bigger than true, it must read at 270 px)
  const halo = sprite(glowTex, [1.3, 0.82, 0.42], 480); //        its hot halo
  const glory = sprite(glowTex, [0.34, 0.19, 0.08], 1700); //    the glory over the sky
  const streak = sprite(glowTex, [0.42, 0.24, 0.11], 2600, 34); // a thin flare along the horizon (a lens, in contre-jour)
  const suns = [core, halo, glory, streak];

  // the ground: asphalt (the sun's glare on it), the kerb, the pavements, the square's lawn beyond a low wall
  const road = new THREE.PlaneGeometry(9000, 9000, 90, 90).rotateX(-Math.PI / 2).translate(0, 0, -1500);
  outside.add(new THREE.Mesh(bake(road, [0.11, 0.105, 0.1], { glare: 2.2, sun: 0.9 }), baked));
  const slabs = canvasTex(256, (g, n) => {
    const rr = rng(11);
    g.fillStyle = "#c9c3b8"; g.fillRect(0, 0, n, n);
    for (let i = 0; i < 900; i++) { const v = 170 + rr() * 60; g.fillStyle = `rgba(${v},${v * 0.97},${v * 0.92},0.25)`; g.fillRect(rr() * n, rr() * n, 2 + rr() * 6, 2 + rr() * 6); }
    g.fillStyle = "#6d675f"; g.fillRect(0, 0, n, 4); g.fillRect(0, 0, 4, n);
  }, { repeat: [1, 1] });
  const paveMat = new THREE.MeshBasicMaterial({ vertexColors: true, map: slabs, fog: false });
  const pave = (x0, x1, z0, z1) => {
    const g = new THREE.BoxGeometry(x1 - x0, 14, z1 - z0, Math.ceil((x1 - x0) / 60), 1, Math.ceil((z1 - z0) / 60)).translate((x0 + x1) / 2, 7, (z0 + z1) / 2);
    const uv = g.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * (x1 - x0) / 60, uv.getY(i) * (z1 - z0) / 60);
    return bake(g, [0.55, 0.52, 0.48], { sun: 0.9 });
  };
  outside.add(new THREE.Mesh(mergeGeometries([pave(STREET.kerb + 8, STREET.facades, -4000, 3000), pave(-760, -600, -4000, 3000)]), paveMat));
  const kerbs = [new THREE.BoxGeometry(10, 15, 7000, 1, 1, 60).translate(STREET.kerb + 3, 7.5, -500), new THREE.BoxGeometry(10, 15, 7000, 1, 1, 60).translate(-605, 7.5, -500)];
  const marks = [];
  for (let z = -3600; z < 2600; z += 900) marks.push(new THREE.BoxGeometry(14, 0.6, 450).translate(-260, 0.3, z));
  outside.add(new THREE.Mesh(mergeGeometries([...kerbs.map((g) => bake(g, [0.62, 0.6, 0.56])), ...marks.map((g) => bake(g, [0.7, 0.68, 0.64], { sun: 0.8 }))]), baked));
  // the square ahead-right: a low wall with its coping, a lawn
  const wall = [new THREE.BoxGeometry(24, 62, 2700, 1, 1, 40).translate(STREET.facades + 12, 31, -1050), new THREE.BoxGeometry(32, 6, 2700, 1, 1, 40).translate(STREET.facades + 12, 64, -1050)];
  const lawn = new THREE.PlaneGeometry(2600, 3200, 30, 30).rotateX(-Math.PI / 2).translate(STREET.facades + 1320, 2, -1100);
  outside.add(new THREE.Mesh(mergeGeometries([...wall.map((g) => bake(g, [0.5, 0.47, 0.43])), bake(lawn, [0.14, 0.15, 0.1], { sun: 0.7 })]), baked));

  // the façades: across the road (they face the sun), behind on the right (in shade), the far end of the street
  const win = canvasTex(128, (g, n) => {
    g.fillStyle = "#e8e2d8"; g.fillRect(0, 0, n, n);
    g.fillStyle = "#cfc8bc"; g.fillRect(0, n * 0.9, n, n * 0.1);
    g.fillStyle = "#3a3d42"; g.fillRect(n * 0.27, n * 0.18, n * 0.46, n * 0.56);
    g.fillStyle = "#5d6066"; g.fillRect(n * 0.27, n * 0.18, n * 0.46, n * 0.08);
    g.fillStyle = "#d9d3c9"; g.fillRect(n * 0.24, n * 0.74, n * 0.52, n * 0.05);
  });
  const facades = [], dress = [];
  // passe 3, « façades moins plates »: each building its stone (never one beige), its floor cornices, its roof cornice, its
  // balconies with their dark railings, its zinc mansard — baked like the rest: the sun draws a light line on every ledge
  const rf = rng(77); // its own dice: the trees and the far roofs keep their places
  const STONE = [[0.66, 0.6, 0.5], [0.58, 0.5, 0.4], [0.7, 0.67, 0.61], [0.54, 0.5, 0.46], [0.63, 0.52, 0.42]];
  const ledge = (x, y, w, h, z0, z1) => { const d = z1 - z0; return new THREE.BoxGeometry(w, h, d, 1, 1, Math.max(1, Math.ceil(d / 200))).translate(x, y, (z0 + z1) / 2); };
  const dressUp = (fx, dir, h, z0, z1, alb, sunK) => {
    const o = { sun: sunK }, a = z0 + 12, b = z1 - 12;
    for (let y = 300; y < h - 120; y += 300) dress.push(bake(ledge(fx + dir * 6, y, 12, 9, a, b), alb, o));
    dress.push(bake(ledge(fx + dir * 16, h - 14, 32, 28, z0 - 6, z1 + 6), alb, o)); //            the roof cornice
    for (const fl of [1, rf() < 0.5 ? 3 : 4]) { //                                                  two balconies, wrought iron
      const by = fl * 300 + 8;
      if (by > h - 200) continue;
      dress.push(bake(ledge(fx + dir * 30, by, 60, 9, a + 30, b - 30), alb, o));
      dress.push(bake(ledge(fx + dir * 59, by + 50, 2.5, 90, a + 30, b - 30), [0.05, 0.05, 0.055], o));
      dress.push(bake(ledge(fx + dir * 59, by + 93, 4, 5, a + 30, b - 30), [0.05, 0.05, 0.055], o));
    }
    const m = ledge(fx - dir * 95, h + 90, 190, 180, z0 + 4, z1 - 4), mp = m.attributes.position; // the mansard, sloped
    for (let i = 0; i < mp.count; i++) if (mp.getY(i) > h + 100 && (mp.getX(i) - fx) * dir > -100) mp.setX(i, mp.getX(i) - dir * 120);
    m.computeVertexNormals();
    dress.push(bake(m.toNonIndexed(), [0.3, 0.32, 0.36], o));
  };
  let z = -3400;
  while (z < 3000) { // across the road
    const w = 700 + r() * 900, h = 650 + r() * 450, alb = STONE[(rf() * STONE.length) | 0];
    facades.push(bake(facadeBox(-1200, -760, h, z, z + w), alb));
    dressUp(-760, 1, h, z, z + w, alb, 1);
    z += w + (r() < 0.2 ? 500 : 0);
  }
  z = 320;
  while (z < 3200) { // behind, on the right
    const w = 600 + r() * 700, h = 600 + r() * 400, alb = STONE[(rf() * STONE.length) | 0].map((v) => v * 0.92);
    facades.push(bake(facadeBox(560, 1100, h, z, z + w), alb));
    dressUp(560, -1, h, z, z + w, alb, 1);
    z += w;
  }
  for (let x = -1600; x < 3400; x += 380 + r() * 300) { // the far end and the roofs beyond the square
    const h = 600 + r() * 900, zz = -3700 - r() * 200;
    facades.push(bake(facadeBox(x, x + 300 + r() * 250, h, zz - 500, zz), [0.5, 0.46, 0.42], { haze: 2400 }));
  }
  outside.add(new THREE.Mesh(mergeGeometries(facades.map((g) => g.toNonIndexed())), new THREE.MeshBasicMaterial({ vertexColors: true, map: win, fog: false })));
  outside.add(new THREE.Mesh(mergeGeometries(dress.map((g) => (g.index ? g.toNonIndexed() : g))), new THREE.MeshBasicMaterial({ vertexColors: true, fog: false })));

  // the trees: in the square (never in front of the sun), along the right pavement, across the road
  const out = { trunks: [], leaves: [] };
  const sunAz = Math.atan2(TO_SUN.x, -TO_SUN.z);
  const spots = [[300, -620, 620], [300, 520, 560], [-680, -900, 640], [-680, 300, 600], [-680, 1500, 620]];
  for (let i = 0; i < 26; i++) {
    const x = 760 + r() * 2000, zz = -400 - r() * 2600, h = 600 + r() * 380;
    const az = Math.atan2(x, -zz), el = Math.atan2(h, Math.hypot(x, zz));
    if (Math.abs(az - sunAz) < 0.2 && el > 0.17) continue;
    spots.push([x, zz, h]);
  }
  for (const [x, zz, h] of spots) tree(r, x, zz, h, out);
  outside.add(new THREE.Mesh(mergeGeometries([...out.trunks, ...out.leaves.map((g) => g.toNonIndexed())]), baked));

  // the car's own shadow: dark under it, long across the road away from the sun
  const blob = canvasTex(128, (g, n) => {
    const gr = g.createRadialGradient(n / 2, n / 2, n * 0.2, n / 2, n / 2, n / 2);
    gr.addColorStop(0, "rgba(0,0,0,0.92)"); gr.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = gr; g.fillRect(0, 0, n, n);
  });
  const under = new THREE.Mesh(new THREE.PlaneGeometry(260, 520).rotateX(-Math.PI / 2).translate(0, 0.6, -48), new THREE.MeshBasicMaterial({ map: blob, transparent: true, depthWrite: false, color: 0x000000, fog: false }));
  outside.add(under);
  const S = V(...SUN.dir).normalize();
  const pts = [];
  for (const [x, y, zz] of [[-86, 0, -248], [86, 0, -248], [86, 0, 154], [-86, 0, 154], [-80, 146, -66], [80, 146, -66], [80, 146, 114], [-80, 146, 114], [-80, 96, -245], [80, 96, -245], [-80, 96, 154], [80, 96, 154]]) {
    const t = y / -S.y;
    pts.push([x + t * S.x, zz + t * S.z]);
  }
  const hull = convexHull(pts);
  const shape = new THREE.Shape(hull.map(([x, zz]) => new THREE.Vector2(x, -zz)));
  const shadowGeo = new THREE.ShapeGeometry(shape).rotateX(-Math.PI / 2).translate(0, 0.4, 0);
  outside.add(new THREE.Mesh(shadowGeo, new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.5, depthWrite: false, fog: false })));
  return { outside, suns, sunAt, skyMat, baked, paveMat };
}
function convexHull(pts) {
  const p = pts.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const cross = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lo = [], hi = [];
  for (const q of p) { while (lo.length >= 2 && cross(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); }
  for (const q of p.reverse()) { while (hi.length >= 2 && cross(hi[hi.length - 2], hi[hi.length - 1], q) <= 0) hi.pop(); hi.push(q); }
  return lo.slice(0, -1).concat(hi.slice(0, -1));
}

/* ─────────────────────────────────────────────── the car's body around the cabin (one side; mirrored for the left) */

function buildSide(M, side) {
  const g = new THREE.Group();
  // front wing with its arch, the sail and the door mirror, the A-pillar
  const wing = [[-100, 36], [-100, 97.5], [-142, 98.5], [-200, 94.5], [-236, 88.5], [-246, 79], [-249, 56], [-247, 40], [-185.9, 40],
    ...arc(-150, 31, 37, 166, 14, 16).slice(1, -1), [-114.1, 40], [-107, 36]];
  add(g, slabX(wing, 83, 88.4, 1.2), M.paint);
  add(g, slabX([[-142, 96], [-100.5, 96], [-100.5, 137]], 80.5, 87.6, 0.6), M.black);
  add(g, slabX([[-142, 96], [-100.5, 96], [-100.5, 137]], 73, 80.5, 0.6), M.cap);
  add(g, rb(87, 104, 98, 110, -118, -104, 3.2), M.paint);
  add(g, rb(87.4, 103.4, 99.2, 108.8, -103.9, -103.2, 0.3), M.mirror);
  add(g, beam(V(73.5, 97.5, -141), V(77.6, 137.5, -97.5), 8, 5, 1.6), M.trim);
  // the B-pillar: the black trim between the two frames, the gap below the belt, its inside trim and the seat belt
  add(g, slabX([[-8.2, 96], [4.2, 96], [4.2, 139.5], [-24.6, 139.5], [-24.6, 134]], 83.6, 88, 0.5), M.black);
  add(g, rb(80, 87.6, 36, 96, -4, 4, 0.4), M.gap);
  add(g, slabX([[-11, 94], [7, 94], [7, 137.8], [-27, 137.8], [-27, 133]], 70.6, 79, 1.6), M.trim);
  add(g, rb(67.6, 79, 33, 94, -7, 7, 2), M.card);
  add(g, beam(V(70.2, 128, 1.5), V(64, 44, -6), 0.35, 4.6, 0.15), M.belt);
  add(g, rb(69.6, 71.6, 125, 131, -1.5, 4.5, 0.6), M.black);
  // the C-pillar (out: paint; in: trim), the rear quarter with its arch, the boot's side trim
  const cp = [[96, 96], [152, 96], [113, 141], [80, 141], [80, 134]];
  add(g, slabX(cp, 83.6, 88.2, 0.8), M.paint);
  add(g, slabX([[94, 94], [150, 94], [112, 137.8], [78, 137.8], [78, 133]], 70.6, 80, 1.4), M.trim);
  const quarter = [[100, 66.6], [100, 96], [152, 96], [156, 86], [157.5, 52], [155, 40], [145.9, 40], ...arc(110, 31, 37, 14, 105.7, 12).slice(1)];
  add(g, slabX(quarter, 83, 88.4, 1.2), M.paint);
  add(g, rb(64, 82, 34, 95, 100, 150, 3), M.card);
  // the sill (out), its kick plate (in); the roof's side rail over the doors and its trim inside
  add(g, rb(82, 89.2, 24, 36.4, -102, 102, 2.2), M.paint);
  add(g, rb(66.5, 80, 28, 37.5, -102, 102, 1.4), M.card);
  add(g, rb(78, 88, 138.6, 146.4, -100, 84, 2.4), M.paint);
  add(g, rb(71, 79, 135.6, 139.8, -100, 100, 1.2), M.trim);
  // the wheels (tyre, alloy, hub), the front and rear in their arches
  for (const z of [-150, 110]) {
    add(g, new THREE.TorusGeometry(23, 7.6, 18, 56).rotateY(Math.PI / 2).translate(78, 31, z), M.tyre);
    add(g, new THREE.CylinderGeometry(17.5, 17.5, 6, 40).rotateZ(Math.PI / 2).translate(80, 31, z), M.rim);
    add(g, new THREE.CylinderGeometry(4, 4, 7, 20).rotateZ(Math.PI / 2).translate(81, 31, z), M.black);
  }
  // the sun's screens over the two openings below the belt (the doors there may not cast: the sun must not leak)
  if (side > 0) g.add(sunOnly(new THREE.BoxGeometry(0.6, 60, 204).translate(89.4, 66, 0)));
  if (side < 0) g.scale.x = -1;
  return g;
}

/* ─────────────────────────────────────────────── the build */

export function buildHabitacle() {
  dimmed.length = 0;
  const group = new THREE.Group();
  group.name = "habitacle";
  const A = {};
  const dress = dressHabitacle(); group.add(dress.group);

  /* materials: three values of grey per family, the cloth and the carpet by their weave, the plastic by its grain */
  const fabric = noiseTex(3, 150, 70, 4, [6, 6]);
  const carpetN = noiseTex(5, 140, 120, 0, [10, 10]);
  const grain = noiseTex(9, 128, 90, 0, [14, 14]);
  const grille = canvasTex(64, (g, n) => {
    g.fillStyle = "#2a2a2a"; g.fillRect(0, 0, n, n);
    g.fillStyle = "#0c0c0c";
    for (let y = 2; y < n; y += 6) for (let x = 2 + ((y / 6) % 2) * 3; x < n; x += 6) { g.beginPath(); g.arc(x, y, 1.6, 0, Math.PI * 2); g.fill(); }
  }, { repeat: [3, 3] });
  const M = {
    paint: mat(PAINT, { rough: 0.32, coat: 1, coatRough: 0.08, env: 1.1, dim: false }),
    black: mat(0x17181a, { rough: 0.45, env: 0.9, dim: false }),
    gap: mat(0x0a0a0b, { rough: 0.9, dim: false }),
    rubber: mat(0x0f0f10, { rough: 0.8, dim: false }),
    mirror: mat(0x2a3036, { rough: 0.05, metal: 0.5, env: 1.6, dim: false }),
    tyre: mat(0x161617, { rough: 0.85, dim: false }),
    rim: mat(0x8f8c86, { rough: 0.32, metal: 0.5, dim: false }),
    card: mat(0x2e2d2b, { rough: 0.8, bump: grain, bumpScale: 0.6 }),
    cap: mat(0x3d3b38, { rough: 0.6, bump: grain, bumpScale: 0.8 }),
    doorCard: mat(0x857f75, { rough: 0.74, bump: grain, bumpScale: 0.4 }),
    cloth: mat(0x45423e, { rough: 1, map: fabric, bump: fabric, bumpScale: 0.8 }),
    arm: mat(0x4a4642, { rough: 0.7, bump: grain, bumpScale: 0.5 }),
    pod: mat(0x121314, { rough: 0.3, env: 1.2 }),
    chrome: mat(0xb9b5ad, { rough: 0.22, metal: 0.5, env: 1.4 }),
    grille: mat(0xffffff, { rough: 0.7, map: grille }),
    trim: mat(0x8a847a, { rough: 0.75, bump: grain, bumpScale: 0.4 }),
    belt: mat(0x2b2b2d, { rough: 0.9, map: fabric }),
    carpet: mat(0x2c2a27, { rough: 1, map: carpetN, bump: carpetN, bumpScale: 1.2 }),
    seat: mat(0x45413d, { rough: 1, map: fabric, bump: fabric, bumpScale: 0.9 }),
    seatIn: mat(0x625c55, { rough: 1, map: fabric, bump: fabric, bumpScale: 1.1 }),
    dash: mat(0x2f2e2c, { rough: 0.72, bump: grain, bumpScale: 0.9 }),
    dashTop: mat(0x3a3835, { rough: 0.8, bump: grain, bumpScale: 0.9 }),
    head: mat(0xc4bdb1, { rough: 1, map: fabric, bump: fabric, bumpScale: 0.5 }),
    glass: glassMat(0.26),
  };

  /* THE SUN: a spot far outside, only through the glass */
  const aim = V(0, 80, 0);
  const spot = new THREE.SpotLight(SUN_COL, 0, 0, 0.21, 0.35, 0);
  spot.position.copy(aim).addScaledVector(TO_SUN, 1400);
  spot.target.position.copy(aim);
  spot.castShadow = true;
  spot.shadow.mapSize.setScalar(2048);
  spot.shadow.bias = -0.00025;
  spot.shadow.normalBias = 0.5;
  spot.shadow.camera.near = 1000;
  spot.shadow.camera.far = 1900;
  SPOT = spot;
  group.add(spot, spot.target);
  // the bounce: the sunlit seats and doors light the cabin back, a warm omni without shadow, gone at 2.6 m
  const bounce = new THREE.PointLight(0xffd6ae, 0, 260, 0);
  bounce.position.set(20, 112, 10);
  group.add(bounce);
  // the sky through every window: a cool light from above, the cabin's shadows take its blue
  const skyFill = new THREE.HemisphereLight(0x86a3d2, 0x17140f, 0);
  group.add(skyFill);

  /* ── the cabin (stays: floor, dashboard, bench, the right side's body) ── */
  const cabin = new THREE.Group(); cabin.name = "cabin"; group.add(cabin);
  add(cabin, rb(-76, 76, 25, 30.6, -136, 96, 1), M.carpet);
  add(cabin, rb(-12, 12, 30, 41, -136, 30, 5), M.carpet);
  add(cabin, beam(V(0, 30, -133), V(0, 58, -149), 146, 6, 2), M.carpet);
  // the dashboard: body, top pad, the face toward you, binnacle, centre stack and its screen, vents, glovebox
  add(cabin, rb(-74, 74, 60, 98, -150, -112, 6), M.dash);
  add(cabin, rb(-74.5, 74.5, 92, 101.5, -148, -103.5, 5), M.dashTop);
  add(cabin, rb(-74, 74, 56, 82, -118, -104.5, 4), M.dash);
  add(cabin, rb(-54, -20, 99, 107.5, -120, -101, 4), M.dashTop);
  add(cabin, rb(-51, -23, 87, 99, -110, -105.4, 1), M.pod);
  add(cabin, rb(-14, 14, 38, 96, -130, -100.5, 3), M.dash);
  add(cabin, rb(-11.5, 11.5, 83, 95, -101.2, -99.6, 0.8), M.pod);
  for (const [x0, x1, y0, y1] of [[-11.5, -1.5, 70, 79.5], [1.5, 11.5, 70, 79.5], [53, 67, 86.5, 95.5], [-67, -53, 86.5, 95.5]]) {
    const zf = x0 > 40 || x1 < -40 ? -104.2 : -100.2;
    add(cabin, rb(x0, x1, y0, y1, zf - 1.6, zf + 0.2, 0.6), M.black);
    for (let y = y0 + 2; y < y1 - 1; y += 2.4) add(cabin, rb(x0 + 0.6, x1 - 0.6, y - 0.35, y + 0.35, zf - 0.6, zf + 0.5, 0.2), M.arm);
  }
  add(cabin, rb(18, 66, 64.5, 84.5, -105.6, -103.2, 2), M.dashTop);
  add(cabin, rb(36, 48, 80, 82, -103.4, -102.6, 0.5), M.black);
  // the centre console, gear lever, handbrake
  add(cabin, rb(-10, 10, 30, 50, -104, -18, 3), M.dash);
  add(cabin, rb(-4, 4, 50, 51.5, -92, -76, 1.5), M.black);
  add(cabin, new THREE.CylinderGeometry(0.9, 1.2, 9, 12).translate(0, 55, -84), M.chrome);
  add(cabin, new THREE.SphereGeometry(2.6, 18, 14).translate(0, 60.5, -84), M.black);
  add(cabin, beam(V(0, 51, -46), V(0, 56, -26), 3.2, 3, 1.4), M.black);
  // the windscreen (curved: its top corners come back to meet the front doors' frames), its cowl
  const ws = new THREE.PlaneGeometry(1, 1, 18, 10);
  const wp = ws.attributes.position;
  for (let i = 0; i < wp.count; i++) {
    const s = wp.getX(i) * 2, t = wp.getY(i) + 0.5, bow = Math.sin(t * Math.PI) * 1.2;
    wp.setXYZ(i, mix(71 * s, 75.5 * s, t), mix(98.5, 139.6 - 3 * s * s, t) + bow * 0.3, mix(-141, -63 - 34 * s * s, t) - bow);
  }
  ws.computeVertexNormals();
  const windscreen = new THREE.Mesh(ws, M.glass);
  windscreen.renderOrder = 2;
  cabin.add(windscreen);
  add(cabin, rb(-74, 74, 95.5, 99.5, -151, -139, 1.2), M.black);
  // the rear-view mirror: stem, housing, its glass (the rear window, and the parent's eyes when `driver`)
  add(cabin, rb(-1.4, 1.4, 130.5, 140, -89, -86, 0.6), M.black);
  add(cabin, rb(-12.5, 12.5, 123.8, 131.6, -88.8, -84.8, 2.2), M.black);
  const mirrorTex = canvasTex(256, (g, n) => {
    const gr = g.createLinearGradient(0, 0, 0, n);
    gr.addColorStop(0, "#1a1816"); gr.addColorStop(0.22, "#3a332b"); gr.addColorStop(0.45, "#d8b48a"); gr.addColorStop(0.7, "#8a6c50"); gr.addColorStop(1, "#1c1a18");
    g.fillStyle = gr; g.fillRect(0, 0, n, n);
    g.fillStyle = "#151412"; g.fillRect(0, 0, n * 0.12, n); g.fillRect(n * 0.88, 0, n * 0.12, n);
    g.fillRect(0, n * 0.72, n, n * 0.28);
  }, { repeat: [1, 1] });
  const parentTex = canvasTex(256, (g, n) => {
    g.clearRect(0, 0, n, n);
    g.fillStyle = "rgba(34,30,27,1)";
    g.beginPath(); g.ellipse(n * 0.66, n * 0.48, n * 0.1, n * 0.15, 0, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.ellipse(n * 0.66, n * 0.92, n * 0.26, n * 0.24, 0, 0, Math.PI * 2); g.fill();
    g.fillRect(n * 0.62, n * 0.58, n * 0.08, n * 0.12);
  }, { repeat: [1, 1] });
  const mirrorMat = new THREE.MeshBasicMaterial({ map: mirrorTex, fog: false });
  mirrorTex.repeat.set(1, 1);
  const mirrorGlass = new THREE.Mesh(new THREE.PlaneGeometry(23, 6.6), mirrorMat);
  mirrorGlass.position.set(0, 127.7, -84.7);
  cabin.add(mirrorGlass);
  const parentMat = new THREE.MeshBasicMaterial({ map: parentTex, transparent: true, opacity: 0, depthWrite: false, fog: false });
  const parentImg = new THREE.Mesh(new THREE.PlaneGeometry(23, 6.6), parentMat);
  parentImg.position.set(0, 127.7, -84.6);
  cabin.add(parentImg);
  A.mirror = new THREE.Object3D(); A.mirror.position.set(0, 127.7, -84.6); group.add(A.mirror);
  // the rear bench: cushion, its two places, the backrest (two backs and their headrests), the parcel shelf
  // the cushion goes in the autopsy without the kid (strip ≥ 0.5, kid < 0.5): it filled the exploded drive's lower frame
  const cushion = new THREE.Group(); cabin.add(cushion);
  add(cushion, rb(-64, 64, 33, 57, 36, 94, 6), M.seat);
  for (const s of [-1, 1]) {
    add(cushion, rb(s > 0 ? 5 : -59, s > 0 ? 59 : -5, 54, 59.4, 40, 88, 4.5), M.seatIn);
    add(cushion, rb(s > 0 ? 3 : -61, s > 0 ? 5 : -59, 55, 59.6, 40, 88, 1), M.seat);
  }
  // the backrest: with `strip` AND the kid there (the climax seen from behind the bench, VIEW.climaxSun) it goes too
  const back = new THREE.Group(); back.position.set(0, 55, 92); back.rotation.x = 13 * DEG; cabin.add(back);
  add(back, rb(-64, 64, 0, 57, 0, 13, 6), M.seat);
  for (const s of [-1, 1]) {
    add(back, rb(s > 0 ? 6 : -58, s > 0 ? 58 : -6, 5, 52, -1.4, 2, 4), M.seatIn);
    add(back, new THREE.CylinderGeometry(0.6, 0.6, 9, 10).translate(s * 32, 59, 6), M.chrome);
    add(back, new THREE.CylinderGeometry(0.6, 0.6, 9, 10).translate(s * 44, 59, 6), M.chrome);
    add(back, rb(s * 38 - 12.5, s * 38 + 12.5, 62, 78, 1.5, 11, 4.5), M.seat);
  }
  const shelf = add(cabin, rb(-72, 72, 94, 96.8, 106, 150, 1), M.dash); // the parcel shelf (goes with the back)
  // the right side's body (the hero doors' neighbours), the hatch's glass and frame, the bonnet and the tail
  cabin.add(buildSide(M, 1));
  const hatch = new THREE.BufferGeometry().setFromPoints([V(-66, 140, 113), V(66, 140, 113), V(66, 97, 150), V(-66, 140, 113), V(66, 97, 150), V(-66, 97, 150)]);
  hatch.computeVertexNormals();
  cabin.add(new THREE.Mesh(hatch, M.glass));
  add(cabin, beam(V(-70, 141, 112), V(70, 141, 112), 4, 5, 1).rotateZ(0), M.black);
  add(cabin, rb(-82, 82, 92, 98, 146, 156, 2), M.black);
  add(cabin, slabX([[150, 96], [158, 92], [159, 40], [150, 28], [108, 28], [108, 94]], -82, 82, 3), M.paint);
  add(cabin, slabX([[-142, 98.5], [-200, 94.5], [-240, 88], [-251, 72], [-252, 36], [-240, 26], [-142, 26]], -82, 82, 3), M.paint);

  /* ── what `strip` takes away: roof and headliner, the left side and its doors, the front seats, the wheel ── */
  const strip = new THREE.Group(); strip.name = "strip"; group.add(strip);
  const roofPts = [[-84, -100], [-75.5, -97], ...Array.from({ length: 11 }, (_, i) => { const s = -1 + (i + 1) / 6; return [75.5 * s, -63 - 34 * s * s]; }), [75.5, -97], [84, -100], [84, 116], [-84, 116]];
  add(strip, slabY(roofPts.map(([x, zz]) => [x, zz]), 147.2, 7, 2.5), M.paint);
  const headliner = new THREE.ShapeGeometry(new THREE.Shape(roofPts.map(([x, zz]) => new THREE.Vector2(x * 0.97, zz + 1)))).rotateX(Math.PI / 2).translate(0, 138.6, 0);
  add(strip, headliner, M.head);
  for (const s of [-1, 1]) {
    add(strip, rb(s > 0 ? 8 : -62, s > 0 ? 62 : -8, 134.6, 137.8, -70, -50, 2), M.head);
  }
  add(strip, rb(-8, 8, 136.6, 138.8, -40, -30, 1), M.trim);
  if (KEY_BLOCK) strip.add(keyOnly(new THREE.BoxGeometry(110, 1, 200).translate(-40, 152, 20)));
  const leftSide = buildSide(M, -1);
  strip.add(leftSide);
  const leftDoors = [];
  for (const z0 of SLOT) {
    const d = buildDoor(M, { arch: z0 > 0 });
    d.g.position.z = z0;
    d.g.scale.x = -1;
    setPane(d.pane, 1);
    strip.add(d.g);
    leftDoors.push(d);
  }
  // the front seats: cushion and bolsters, backrest (tilted) with its insert, the headrest on its posts; the steering wheel
  for (const xc of [-37, 37]) {
    const s = new THREE.Group(); s.position.x = xc; strip.add(s);
    add(s, rb(-20, 20, 28, 36, -60, -20, 1), M.black);
    add(s, rb(-24, 24, 36, 50, -64, -14, 5.5), M.seat);
    for (const k of [-1, 1]) add(s, rb(k * 21 - 4.5, k * 21 + 4.5, 40, 54.5, -62, -16, 4), M.seat);
    add(s, rb(-16, 16, 48.5, 51.8, -60, -18, 3), M.seatIn);
    const b = new THREE.Group(); b.position.set(0, 49, -14); b.rotation.x = 15 * DEG; s.add(b);
    add(b, rb(-24, 24, 0, 66, 0, 13, 5.5), M.seat);
    for (const k of [-1, 1]) add(b, rb(k * 21 - 4.5, k * 21 + 4.5, 4, 56, -4, 10, 4), M.seat);
    add(b, rb(-16, 16, 6, 58, -1.6, 2, 3.5), M.seatIn);
    for (const k of [-1, 1]) add(b, new THREE.CylinderGeometry(0.6, 0.6, 10, 10).translate(k * 7, 70, 6), M.chrome);
    add(b, rb(-13, 13, 73, 91, 1, 11, 4.5), M.seat);
  }
  const wheel = new THREE.Group(); wheel.position.set(DRIVER.seat[0], 92, -92); wheel.rotation.x = -24 * DEG; strip.add(wheel);
  add(wheel, new THREE.TorusGeometry(19, 1.9, 12, 48).rotateX(Math.PI / 2), M.black);
  add(wheel, new THREE.CylinderGeometry(6.5, 6.5, 4, 28).translate(0, -1, 0), M.black);
  for (const a of [0, 120, 240]) add(wheel, beam(V(0, -1, 0), V(18 * Math.cos(a * DEG + Math.PI / 2), -0.4, 18 * Math.sin(a * DEG + Math.PI / 2)), 4.6, 1.6, 0.6), M.black);
  add(strip, beam(V(-37, 90, -94), V(-37, 82, -112), 6, 6, 2.5), M.black);

  /* ── the plain door, in the opening the hero is not in (front: no arch; rear: the arch cut) ── */
  const plainF = buildDoor(M, { arch: false }); plainF.g.position.z = SLOT[0]; group.add(plainF.g);
  const plainR = buildDoor(M, { arch: true }); plainR.g.position.z = SLOT[1]; group.add(plainR.g);

  /* ── outside ── */
  const street = buildOutside(group);
  A.sun = new THREE.Object3D(); A.sun.position.copy(street.sunAt); group.add(A.sun);

  /* ── the people: painted, never wood — warm skin with its nails, clothes in their cloth, hair that catches the sun ── */
  const strands = canvasTex(256, (g, n) => {
    g.fillStyle = "#808080"; g.fillRect(0, 0, n, n);
    const rr = rng(17);
    for (let i = 0; i < 900; i++) {
      const x = rr() * n, v = 70 + rr() * 120;
      g.strokeStyle = `rgb(${v},${v},${v})`; g.lineWidth = 0.6 + rr() * 1.2;
      g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + 6 * (rr() - 0.5), n / 3, x + 8 * (rr() - 0.5), (2 * n) / 3, x + 10 * (rr() - 0.5), n); g.stroke();
    }
  }, { srgb: false, repeat: [3, 1] });
  const hairMat = liveMat(0x3a2a1f, { rough: 0.55, sheen: 1, sheenColor: 0xc08a50, sheenRough: 0.35, map: strands, bump: strands, bumpScale: 1.2, sss: [1, 0.6, 0.3], sssK: 1.6 });
  const nailMat = liveMat(0xd6a796, { rough: 0.28, sheen: 0.3, coat: 0.6, sss: [1, 0.5, 0.4], sssK: 0.6 });
  const cloth = (color, sh) => liveMat(color, { rough: 0.95, sheen: 1, sheenColor: sh, sheenRough: 0.7, map: fabric, bump: fabric, bumpScale: 0.6, sss: [1, 0.7, 0.45], sssK: 0.25 });
  const jacket = cloth(0x3c4552, 0x8c9bb0); //   you, the parent: a slate jacket (cool against the warm skin)
  const tee = cloth(0x5e6b78, 0xaab8c8), jeans = cloth(0x262b33, 0x56606e); // the child
  const shoeMat = liveMat(0x1c1c1e, { rough: 0.6, sheen: 0, coat: 0.3, sssK: 0 });
  const youMat = skinMat(0x9f7a68), fingerMat = skinMat(0x9f7a68);
  const kidSkin = skinMat(0xae8a78), kidArm = skinMat(0xae8a78);
  kidSkin.envMapIntensity = kidArm.envMapIntensity = 0.28; // retouche passe 3: the street's panorama lit the child all round (a salmon tube); its edges now come from the sun behind

  // YOUR HAND: a group in hand coordinates (origin the wrist, +y toward the fingers, +z the palm's normal, +x the thumb)
  const you = new THREE.Group(); group.add(you);
  const yourHand = makeHand(you, youMat, fingerMat, nailMat);
  const hand = yourHand.g;
  yourHand.pose(HOOK);
  // the arm: skin from the wrist into the sleeve, the sleeve and its cuff, the jacket to the shoulder
  const fore = bone(you, youMat, 2.9, 2.45), sleeveF = bone(you, jacket, 4.4, 4.0), upper = bone(you, jacket, 5.0, 4.5);
  const elbow = ball(you, jacket, 4.6), shoulder = ball(you, jacket, 6.2);
  const cuff = live(you, new THREE.TorusGeometry(4.0, 0.6, 10, 30), jacket);
  // contre-jour: the studio key must not light the hand at the window (the sun is behind it): an unseen shade, key only
  const keyShade = keyOnly(new THREE.SphereGeometry(11, 16, 10)); group.add(keyShade);
  const KEY_DIR = V(-0.62, 0.6, 0.5).normalize();
  // the front passenger behind that hand (slot 0 only): you, in the front right seat
  const passenger = new THREE.Group(); you.add(passenger);
  {
    const t = live(passenger, TORSO, jacket); t.scale.set(2.15, 1.62, 1.95);
    place(t, V(37, 60, -27), V(37, 104, -19), XAX);
    lay(bone(passenger, youMat, 5.2, 5.2), V(37, 104, -18), V(37, 120, -16));
    const hd = makeHead(passenger, youMat, hairMat, 1.3); hd.position.set(37, 127, -15);
    face(hd, V(0, 1, 0.05), V(0.55, -0.1, -0.8));
  }
  const _x = V(), _y = V(), _z = V(), _m = new THREE.Matrix4();
  const W = V(), E = V(), Sh = V(), tip = V(), Cf = V(), _a = V(), ZAX = V(0, 0, 1);

  // YOUR CHILD: a child of about six, in a tee and jeans, kneeling on the bench; the right arm its own matter (the liseré)
  const kid = new THREE.Group(); group.add(kid);
  const J = {}; // joints, rewritten each frame
  for (const k of ["H", "C", "N", "Hd", "LS", "RS", "LE", "RE", "LW", "RW", "LH", "RH", "LK", "RK", "LA", "RA", "LT", "RT", "LF", "RF"]) J[k] = V();
  const kb = {
    torso: live(kid, TORSO, tee), pelvis: ball(kid, jeans, 7.9, 6.2, 6.4),
    neck: bone(kid, kidSkin, 2.7, 2.6), head: makeHead(kid, kidSkin, hairMat, 0.95),
    lu: bone(kid, kidSkin, 2.6, 2.2), ru: bone(kid, kidArm, 2.6, 2.2), lsl: bone(kid, tee, 3.3, 3.0), rsl: bone(kid, tee, 3.3, 3.0),
    lf: bone(kid, kidSkin, 2.2, 1.8), rf: bone(kid, kidArm, 2.2, 1.8),
    lsj: ball(kid, tee, 3.5), rsj: ball(kid, tee, 3.5), lej: ball(kid, kidSkin, 2.3), rej: ball(kid, kidArm, 2.3),
    lt: bone(kid, jeans, 5.6, 4.5), rt: bone(kid, jeans, 5.6, 4.5), lkj: ball(kid, jeans, 4.6), rkj: ball(kid, jeans, 4.6),
    ls: bone(kid, jeans, 4.2, 3.3), rs: bone(kid, jeans, 4.2, 3.3), laj: ball(kid, jeans, 3.3), raj: ball(kid, jeans, 3.3),
    lft: ball(kid, shoeMat, 1), rft: ball(kid, shoeMat, 1),
  };
  const kidL = makeHand(kid, kidSkin, kidSkin, nailMat), kidR = makeHand(kid, kidArm, kidArm, nailMat);
  kidL.g.scale.set(-0.58, 0.58, 0.58); kidR.g.scale.setScalar(0.58);
  kidL.pose(FLAT); kidR.pose(LOOSE);
  const KB_BONES = ["neck", "lu", "ru", "lsl", "rsl", "lf", "rf", "lt", "rt", "ls", "rs"];
  A.wrist = new THREE.Object3D(); group.add(A.wrist);
  A.knee = new THREE.Object3D(); group.add(A.knee);
  A.finger = new THREE.Object3D(); group.add(A.finger);
  // THE GLASS'S EDGE in the low sun (passe 3): its polished top edge catches the sun as a clear line where it meets your
  // finger and your child's wrist — the line that squeezes them reads at 270 px (a light, never a fourth colour)
  const glintTex = canvasTex(64, (g, n) => {
    const gr = g.createLinearGradient(0, 0, 0, n);
    gr.addColorStop(0, "#000"); gr.addColorStop(0.3, "#bbb"); gr.addColorStop(0.5, "#fff"); gr.addColorStop(0.7, "#bbb"); gr.addColorStop(1, "#000");
    g.fillStyle = gr; g.fillRect(0, 0, n, n);
  }, { srgb: false });
  const glintMat = new THREE.MeshBasicMaterial({ color: 0xfff1dc, alphaMap: glintTex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, toneMapped: false });
  const glintGeo = new THREE.CylinderGeometry(0.17, 0.17, 30, 8, 1, true).rotateX(Math.PI / 2);
  const glintKidMat = glintMat.clone(); // retouche passe 3: it turns veille when the ECU has reversed (act 3, `wrist` let go)
  const glintYou = new THREE.Mesh(glintGeo, glintMat), glintKid = new THREE.Mesh(glintGeo, glintKidMat);
  for (const m of [glintYou, glintKid]) { m.renderOrder = 6; m.castShadow = false; m.receiveShadow = false; group.add(m); }
  // sitting (facing forward) and kneeling (facing the rear right door, the left knee on its switch)
  const zK = SLOT[1];
  const SIT = { H: [38, 66, 72], C: [38, 90, 77], Hd: [38, 109, 74], LS: [30.5, 95, 76], RS: [45.5, 95, 76], LH: [32, 63, 70], RH: [44, 63, 70],
    LK: [32, 63, 45], RK: [44, 63, 45], LA: [31, 42, 41], RA: [45, 42, 41], LT: [31, 40, 30], RT: [45, 40, 30], LW: [33, 64.5, 55], RW: [43, 64.5, 55] };
  const KNEEL = { H: [47, 84, 51], C: [57, 107, 50], Hd: [60, 122, 44], LS: [59, 113, 44], RS: [60, 114, 60], LH: [45, 81, 46], RH: [45, 81, 56],
    LK: [61, 75.6, zK + SWITCH.u], RK: [47, 62.6, 64], LA: [39, 66.5, 36], RA: [26, 62, 66], LT: [29, 65.5, 36], RT: [16, 61, 66], LW: [66.5, 98.2, 41], RW: [67, 98.4, 58] };
  const lerpJ = (key, k) => { const a = SIT[key], b = KNEEL[key]; J[key].set(mix(a[0], b[0], k), mix(a[1], b[1], k), mix(a[2], b[2], k)); };
  const poleArmSit = V(0.2, -1, 0.6), poleArmOut = V(0.1, -1, 0.25) /* the elbow down, the forearm up over the glass: never over the head */, poleArmIn = V(-0.6, -0.6, 0);
  const foot = (me, a, b) => { // a shoe from the ankle to the toes (an ellipsoid along it)
    _d.subVectors(b, a);
    const l = _d.length();
    me.position.copy(a).addScaledVector(_d, 0.55);
    me.quaternion.setFromUnitVectors(UP, _d.divideScalar(l || 1));
    me.scale.set(3.4, l * 0.62 + 1.6, 2.8);
  };

  // THE PARENT at the wheel: still, in a jacket, seen in the mirror and from behind (built once)
  const driver = new THREE.Group(); group.add(driver);
  {
    const [dx, dy, dz] = DRIVER.seat;
    const hip = V(dx, dy + 8, dz + 10), ch = V(dx, dy + 52, dz + 20), hd = V(dx, dy + 74, dz + 22);
    const t = live(driver, TORSO, jacket); t.scale.set(2.15, 1.55, 1.95);
    place(t, hip, ch.clone().add(V(0, 8, 1)), XAX);
    lay(bone(driver, youMat, 5, 5), V(dx, dy + 56, dz + 21), hd);
    const h = makeHead(driver, skinMat(0xa8735a), hairMat, 1.3); h.position.copy(hd);
    face(h, V(0, 1, 0), V(0, 0, -1));
    for (const s of [-1, 1]) {
      const sh = V(dx + s * 18, dy + 50, dz + 20), hw = V(dx + s * 15, 96, -88), el = V();
      twoBones(sh, hw, 30, 27, V(s, -1, 0.4), el);
      lay(bone(driver, jacket, 5, 4.3), sh, el); lay(bone(driver, jacket, 4.2, 3.4), el, hw);
      ball(driver, jacket, 6).position.copy(sh); ball(driver, jacket, 4.4).position.copy(el); ball(driver, youMat, 3.2, 4.4, 2).position.copy(hw);
      lay(bone(driver, jeans, 6.5, 5), hip.clone().add(V(s * 9, 0, 0)), V(dx + s * 9, dy + 6, dz - 34));
      lay(bone(driver, jeans, 5, 3.8), V(dx + s * 9, dy + 6, dz - 34), V(dx + s * 9, 34, dz - 52));
    }
  }

  /* ── the light's numbers ── */
  const env = streetEnv();

  return {
    group, A, env,
    update(p, time, px) {
      dress.update(p, time, px);
      const slot = p.slot >= 0.5 ? 1 : 0;
      // the cabin's light: 1 its evening … 0.35 a dim backdrop, never black
      const dim = mix(0.42, 1, clamp01((p.cabin - 0.35) / 0.65));
      for (let i = 0; i < dimmed.length; i++) dimmed[i][0].color.copy(dimmed[i][1]).multiplyScalar(dim);
      M.paint.color.set(PAINT).multiplyScalar(mix(0.7, 1, dim));
      street.baked.color.setScalar(mix(0.55, 1, dim));
      street.paveMat.color.setScalar(mix(0.55, 1, dim));
      street.skyMat.color.setScalar(mix(0.6, 1, dim));
      mirrorMat.color.setScalar(dim);
      // the sun
      const sun = clamp01(p.sun);
      spot.intensity = SUN_K * sun;
      bounce.intensity = BOUNCE * mix(0.5, 1, sun) * dim;
      for (let i = 0; i < street.suns.length; i++) {
        const sp = street.suns[i], c = sp.userData.rgb;
        sp.visible = sun > 0.02;
        sp.material.color.setRGB(c[0] * sun, c[1] * sun, c[2] * sun);
      }
      skyFill.intensity = HEMI * dim * mix(0.5, 1, sun);
      SSS.value = sun * dim;
      // strip
      strip.visible = p.strip < 0.5;
      back.visible = shelf.visible = !p.bare && (p.strip < 0.5 || p.kid < 0.5);
      cushion.visible = !p.bare && (p.strip < 0.5 || p.kid >= 0.5);
      // the plain door in the other opening, its glass, its switch
      plainF.g.visible = slot === 1;
      plainR.g.visible = slot === 0;
      const pl = slot === 1 ? plainF : plainR;
      setPane(pl.pane, clamp01(p.glass2));
      pl.sw.material.emissiveIntensity = 1.6 * clamp01(p.lit2);
      // YOUR HAND at the hero door
      const z0 = SLOT[slot];
      const top = topY(p.glass);
      const pin = clamp01(p.pinch);
      you.visible = p.hand > 0.01;
      passenger.visible = slot === 0 && p.strip < 0.5;
      if (p.handAt < 0.5) {
        // hooked over the glass: palm against its inside face, the fingers over the edge, curled down outside
        yourHand.pose(HOOK, pin);
        // passe 4: at the REAR door (the climax only) the hand stays where it was squeezed and the glass goes down from it
        const e = slot === 1 ? HAND.pinch.y - HAND.finger / 2 : Math.min(top, HAND.pinch.y - HAND.finger / 2);
        // the hand tilted outward (palm out and down): its index's middle joint sits ON the glass's edge, squeezed (pinch)
        const ta = LEAN - HOOK_TILT;
        _y.set(-Math.sin(ta), Math.cos(ta), 0); _z.set(Math.cos(ta), Math.sin(ta), 0); _x.crossVectors(_y, _z);
        const pp = yourHand.pip;
        W.set(glassX(e) + 0.15, e + HAND.finger / 2 - 0.25 * pin, z0 + HAND.pinch.u)
          .addScaledVector(_x, -pp.x).addScaledVector(_y, -pp.y).addScaledVector(_z, -pp.z);
        Sh.set(54, 108, z0 + 82);
      } else {
        // the index on the switch's closing edge, the palm over the armrest
        yourHand.pose(PRESS);
        _y.set(0, -0.35, -0.94).normalize(); _z.set(0, -0.94, 0.35).normalize(); _x.crossVectors(_y, _z);
        tip.set(SWITCH.x, SWITCH.y + 1.5, z0 + SWITCH.u);
        const k3 = yourHand.tip;
        W.copy(tip).addScaledVector(_x, -k3.x).addScaledVector(_y, -k3.y).addScaledVector(_z, -k3.z);
        Sh.set(54, 106, z0 + 84);
      }
      _m.makeBasis(_x, _y, _z);
      hand.quaternion.setFromRotationMatrix(_m);
      hand.position.copy(W);
      tip.copy(yourHand.tip).applyMatrix4(hand.matrix.compose(hand.position, hand.quaternion, hand.scale));
      A.finger.position.copy(tip);
      glintYou.visible = you.visible && p.handAt < 0.5 && p.strip < 0.5;
      glintYou.position.set(glassX(top) + 0.05, top - 0.12, z0 + HAND.pinch.u + 3);
      glintKid.visible = p.kid > 0.01 && slot === 1 && p.arm > 0.5;
      glintKid.position.set(glassX(top) + 0.05, top - 0.12, z0 + KID.wrist.u);
      { // passe 4: at the rear door (the climax, your hand hooked there) the edge goes veille when the glass stops (`lit`)
        const k = 0.35 + 0.85 * clamp01(p.sun), v = slot === 1 ? clamp01(p.lit || 0) : 0;
        glintMat.color.setRGB(mix(k, 0.36 * 2.2, v), mix(k * 0.95, 1.0 * 2.2, v), mix(k * 0.87, 0.69 * 2.2, v));
        glintYou.scale.set(1 + 0.6 * v, 1 + 0.6 * v, 1 + v); // retouche brouillon: the veille edge thicker and along the whole top (60 cm), it reads to the cut
      }
      { // the climax (strip 1 with the child there: act 3 only): the edge goes veille as the threat lets go (`wrist` 1 → 0)
        const k = 0.35 + 0.85 * clamp01(p.sun), v = p.strip >= 0.5 && p.kid >= 0.5 ? smooth(0.6, 0.1, p.wrist) : 0;
        glintKidMat.color.setRGB(mix(k, 0.36 * 2.2, v), mix(k * 0.95, 1.0 * 2.2, v), mix(k * 0.87, 0.69 * 2.2, v));
      }
      twoBones(Sh, W, 30, 26, poleArmIn, E);
      _a.subVectors(E, W).normalize();
      Cf.copy(W).addScaledVector(_a, 6.5);
      lay(upper, Sh, E); lay(fore, E, W); lay(sleeveF, E, Cf);
      upper.scale.x = upper.scale.z = fore.scale.x = fore.scale.z = sleeveF.scale.x = sleeveF.scale.z = 1;
      elbow.position.copy(E); shoulder.position.copy(Sh);
      cuff.position.copy(Cf); cuff.quaternion.setFromUnitVectors(ZAX, _a);
      // the hook: shot INTO the sun on the first frame (contre-jour; it must stay ≥ 72 % lit), the key stays as long as the
      // lens looks into the sun, and goes as it turns away (2.0 s, the pinch); anywhere else your hand is like the others
      { const hook = p.handAt < 0.5 && p.strip < 0.5; for (const m of [youMat, fingerMat]) m.userData.u.uFront.value.set(0.05, 0.6, hook ? 0.86 : 2, hook ? 0.95 : 3); }
      fingerMat.userData.u.uRim.value = pin > 0.01 ? 0.4 + 0.6 * pin : 0; // already squeezed on the first frame (pinch 0.3): the liseré reads at once
      keyShade.visible = you.visible && p.handAt < 0.5 && p.strip < 0.5;
      keyShade.position.copy(W).addScaledVector(_y, 7).addScaledVector(KEY_DIR, 24);
      // YOUR CHILD
      kid.visible = p.kid > 0.01;
      if (kid.visible) {
        const k = smooth(0, 1, clamp01(p.kneel));
        for (let i = 0; i < SIT_KEYS.length; i++) lerpJ(SIT_KEYS[i], k);
        J.N.copy(J.C).lerp(J.Hd, 0.55);
        // the right arm: out through the window, the forearm over the glass, the wrist against the top seal
        const a = clamp01(p.arm) * k;
        const wy = Math.min(KID.wrist.y + 0.4, Math.max(top + KID.wrist.r, KID.wrist.y - 30 * (1 - a)));
        const wx = glassX(wy);
        J.RW.lerp(_t.set(wx, wy, zK + KID.wrist.u), a);
        twoBones(J.LS, J.LW, 17, 15, k > 0.5 ? poleArmIn : poleArmSit, J.LE);
        twoBones(J.RS, J.RW, 17, 15, a > 0.5 ? poleArmOut : k > 0.5 ? poleArmIn : poleArmSit, J.RE);
        // the trunk in its tee (x the shoulders), the hips in the jeans, the neck, the head looking where the arm goes
        _a.subVectors(J.RS, J.LS);
        place(kb.torso, J.H, J.C, _a);
        kb.torso.scale.set(1, J.H.distanceTo(J.C) / 25, 1);
        kb.pelvis.position.copy(J.H); kb.pelvis.quaternion.copy(kb.torso.quaternion);
        _t.subVectors(J.Hd, J.C).multiplyScalar(0.25).add(J.C);
        lay(kb.neck, _t, J.Hd);
        kb.head.position.copy(J.Hd);
        _y.subVectors(J.Hd, J.C).normalize().lerp(UP, 0.5);
        _z.set(mix(0, 1, k), mix(0, -0.12, k), mix(-1, 0.15 - 0.25 * a, k));
        face(kb.head, _y, _z);
        // the arms: a short sleeve over the shoulder, then skin
        lay(kb.lu, J.LS, J.LE); lay(kb.ru, J.RS, J.RE); lay(kb.lf, J.LE, J.LW); lay(kb.rf, J.RE, J.RW);
        lay(kb.lsl, J.LS, _t.copy(J.LS).lerp(J.LE, 0.45)); lay(kb.rsl, J.RS, _t.copy(J.RS).lerp(J.RE, 0.45));
        kb.lsj.position.copy(J.LS); kb.rsj.position.copy(J.RS); kb.lej.position.copy(J.LE); kb.rej.position.copy(J.RE);
        // hands: the left one flat on the sill (kneeling) or the thigh; the right one hanging outside, palm to the door
        _y.subVectors(J.LW, J.LE).normalize(); _y.y -= 0.35 * k;
        _z.set(0, -1, 0);
        face(kidL.g, _y, _z); kidL.g.position.copy(J.LW);
        _y.subVectors(J.RW, J.RE).normalize(); _y.x += 0.3 * a; _y.y -= 1.5 * a;
        _z.set(-a, -(1 - a), 0);
        face(kidR.g, _y, _z); kidR.g.position.copy(J.RW);
        // the legs, the shoes
        lay(kb.lt, J.LH, J.LK); lay(kb.rt, J.RH, J.RK); lay(kb.ls, J.LK, J.LA); lay(kb.rs, J.RK, J.RA);
        foot(kb.lft, J.LA, J.LT); foot(kb.rft, J.RA, J.RT);
        kb.lkj.position.copy(J.LK); kb.rkj.position.copy(J.RK); kb.laj.position.copy(J.LA); kb.raj.position.copy(J.RA);
        for (let i = 0; i < KB_BONES.length; i++) kb[KB_BONES[i]].scale.x = kb[KB_BONES[i]].scale.z = 1;
        A.wrist.position.copy(J.RW);
        A.knee.position.copy(J.LK);
        kidArm.userData.u.uRim.value = clamp01(p.wrist);
      }
      driver.visible = p.driver > 0.01 && p.strip < 0.5;
      parentMat.opacity = clamp01(p.driver);
      void leftDoors;
    },
  };
}
