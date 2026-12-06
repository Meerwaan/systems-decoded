// DOSSIER 067 — Freinage d'urgence : THE STREET'S LIFE (the decorator's file, docs/recette-decorateur.md).
// The street of rue.js is a real place, painted and lit by a low sun (docs/standard-064.md): what it lacked is what a
// French city street after the rain has on its pavements. Three touches, each with its reason:
//
//   1. STREET LAMPS (« lanternes » on cast-iron columns), both pavements, every 30 m: the city's rhythm, the scale of
//      a person (4.8 m), and the lines that run to the vanishing point. Late afternoon: they are OFF — their glass
//      mirrors the sky like the windows do (only what changes state glows: point 4 of the 064 standard).
//   2. PRUNED PLANE TREES (« taillés en rideau », the French street's curtain-cut alignment), on the lit right
//      pavement only, in their iron grilles: they say « a city where people live », they cut the long lit façade into
//      bays, and the low sun throws their shadows onto it (they cast; the street's own façades do not).
//   3. SHOP AWNINGS (stores bannes) over a few ground-floor shops of the right row, rolled out against the shower:
//      the street has shops, and people under them a minute ago.
//
// WHERE NOTHING GOES (the brief): nothing on the sun's line on the left (the square, z 1 000 → 20 000: the left row
// has lamps only up to z = PLACE.from), nothing behind the gap the child comes out of nor behind your stopped car (z −250 → +1 900 on the
// right: `shapes`, `front`, `wideLow`, `chase`; no lamp in z −3 000 → −800, which stands behind the gap in `bonnet`), nothing in front of the car or
// the child in POSE0 (they all stand outside its narrow frame, or far and small at its right edge).
//
// MATTER: solid and painted like the street (not X-ray glass: the 064 standard, « un vrai lieu »), dark wet iron, bark,
// dark foliage — always darker than the hero. Every material shares rue.js's air and camera's eye through its uniforms
// (`U`: uInk, uSun, uSeen): far things melt into the warm haze, and under `seen` everything turns to the camera's own grey picture.
//
//   dressRue(U) → { group }     rue.js adds `group` to its own; no update: it reads the street's uniforms, nothing else.
import * as THREE from "three";
import { mergeGeometries, mergeVertices } from "three/addons/utils/BufferGeometryUtils.js";
import { rng } from "@kit/rng.js";
import { STREET } from "./plan.js";

const RK = STREET.right.walk[0]; //  380: the right kerb
const RF = STREET.right.face; //     700: the right row's façade line
const LK = STREET.left.walk[1]; //   −700: the left kerb
const PLACE_FROM = 700; //           rue.js PLACE.from: the left row stops here, the square opens toward the sun
const HAZE = 15000; //               rue.js PLACE.haze

/** Right pavement: nothing in z ∈ CLEAR (the gap and the façade behind your stopped car). */
const CLEAR = [-250, 1900]; // documents the gap left in the rows below
const LAMP_STEP = 3000;
const TREE_STEP = 1500;

const GL = /* glsl */ `
  uniform vec3 uInk, uSun; uniform float uSeen;
  varying vec3 vWp; varying vec3 vNw;
  float h21(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
  float vn(vec2 p) {
    vec2 i = floor(p); vec2 f = fract(p); f = f * f * (3.0 - 2.0 * f);
    return mix(mix(h21(i), h21(i + vec2(1.0, 0.0)), f.x), mix(h21(i + vec2(0.0, 1.0)), h21(i + vec2(1.0, 1.0)), f.x), f.y);
  }
  float hazeAt(vec3 d) {
    float e = asin(clamp(d.y, -1.0, 1.0)) * 57.29578;
    float s = acos(clamp(dot(d, uSun), -1.0, 1.0)) * 57.29578;
    // 07/12 rallume: the air toward the low sun glows (x2 overall, its wide warm lobe x2.5): the hook's halo
    float warm = 1.0 + 17.5 * exp(-s / 22.0) + 7.0 * exp(-s / 6.0);
    return (0.028 + 0.08 * exp(-abs(e) / 4.0)) * warm;
  }
  vec3 skyAt(vec3 d) {
    float e = asin(clamp(d.y, -1.0, 1.0)) * 57.29578;
    float s = acos(clamp(dot(d, uSun), -1.0, 1.0)) * 57.29578;
    float sky = hazeAt(d) * exp(-max(e, 0.0) / 6.0) + 0.003 + 0.012 * exp(-max(e, 0.0) / 22.0);
    float halo = (0.6 * exp(-s / 2.24) + 0.5 * exp(-s / 6.3) + 0.07 * exp(-s / 16.8)) / 1.4;
    vec3 gold = uInk * uInk * uInk;
    return mix(uInk, gold, exp(-s / 18.0)) * sky + gold * halo;
  }
  // the camera's eye (rue.js GL_EYE, the same function)
  vec3 eyeCam(vec3 c) {
    float Y = dot(c, vec3(0.2126, 0.7152, 0.0722));
    float m = 0.006 + 1.75 * pow(Y, 1.1) / (1.0 + 0.45 * Y);
    m *= 1.0 + 0.045 * (step(0.5, fract(gl_FragCoord.y * 0.25)) - 0.5);
    return vec3(m) * vec3(0.97, 1.0, 1.0);
  }`;

/** A lit material patched like rue.js's surfaces: the street's air, the camera's eye, a ceiling. */
function street(mat, U, key, o = {}) {
  mat.fog = false;
  mat.userData.finish = false;
  mat.customProgramCacheKey = () => `hab067-${key}`;
  mat.onBeforeCompile = (sh) => {
    sh.uniforms.uInk = U.uInk;
    sh.uniforms.uSun = U.uSun;
    sh.uniforms.uSeen = U.uSeen;
    sh.vertexShader = sh.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vWp; varying vec3 vNw;")
      .replace("#include <fog_vertex>", "#include <fog_vertex>\nvWp = (modelMatrix * vec4(transformed, 1.0)).xyz;\nvNw = normalize(mat3(modelMatrix) * objectNormal);");
    let f = sh.fragmentShader.replace("#include <common>", `#include <common>\n${GL}`);
    if (o.color) f = f.replace("#include <color_fragment>", `#include <color_fragment>\n${o.color}`);
    f = f.replace(
      "#include <dithering_fragment>",
      /* glsl */ `{
        vec3 toP = vWp - cameraPosition;
        float dist = max(length(toP), 1e-3);
        vec3 eyeDir = toP / dist;
        ${o.post || ""}
        float airK = 1.0 - exp(-dist / ${HAZE.toFixed(1)});
        gl_FragColor.rgb = mix(gl_FragColor.rgb, uInk * hazeAt(eyeDir), airK);
        gl_FragColor.rgb = clamp(gl_FragColor.rgb, 0.0, 2.0);
        gl_FragColor.rgb = mix(gl_FragColor.rgb, eyeCam(gl_FragColor.rgb), uSeen);
      }
      #include <dithering_fragment>`,
    );
    sh.fragmentShader = f;
  };
  return mat;
}

/** Position and normal only, non-indexed: every piece merges with every other. */
function bare(g) {
  const n = g.index ? g.toNonIndexed() : g;
  const o = new THREE.BufferGeometry();
  o.setAttribute("position", n.getAttribute("position"));
  o.setAttribute("normal", n.getAttribute("normal"));
  return o;
}
const at = (g, x, y, z) => bare(g).translate(x, y, z);

/* ───────────────────────────────────────────────── 1. the street lamp (feet at the origin) */

function lampGeo() {
  const iron = [], glass = [];
  const prof = [[0, 0], [17, 0], [17, 8], [14, 12], [13, 38], [10, 46], [8, 58], [6.5, 68], [5, 368], [7, 372], [7, 380], [5, 384], [5, 392], [0, 392]];
  iron.push(bare(new THREE.LatheGeometry(prof.map(([r, y]) => new THREE.Vector2(r, y)), 14)));
  iron.push(bare(new THREE.BoxGeometry(56, 4, 4)).translate(0, 360, 0)); //            the ladder bar
  const sq = (rt, rb, h, y) => bare(new THREE.CylinderGeometry(rt, rb, h, 4, 1).rotateY(Math.PI / 4)).translate(0, y, 0);
  iron.push(sq(16, 11, 8, 396)); //         the lantern's foot
  glass.push(sq(25, 16, 58, 429)); //       its four panes
  iron.push(sq(27, 27, 5, 460)); //         the top ring
  iron.push(sq(6, 33, 24, 474)); //         the roof
  iron.push(bare(new THREE.SphereGeometry(5, 10, 6)).translate(0, 490, 0));
  return { iron: mergeGeometries(iron), glass: mergeGeometries(glass) };
}

/* ───────────────────────────────────────────────── 2. the plane tree of the alignment (feet at the origin) */

// A real alignment plane: a clear trunk with its flared foot, a fork at 3 m, four or five main limbs climbing and
// spreading ALONG the street (the curtain cut keeps the crown flat, parallel to the façade: x ≤ XMAX, 612 off the
// street's axis, clear of the balconies), secondary branches, and the foliage in separate masses at their ends — gaps
// between them where the low sun and the lit façade come through. Each mass is a few soft clumps whose normals bend
// toward the mass and the crown (a painted volume, never a crumpled faceting); nothing moves.
const XMAX = 92;
const UP = new THREE.Vector3(0, 1, 0);
const v3 = (x, y, z) => new THREE.Vector3(x, y, z);

/** A tapered branch from a to b (radii ra → rb), with a ball at its root to close the joint. */
function branch(a, b, ra, rb, seg) {
  const d = new THREE.Vector3().subVectors(b, a);
  const len = d.length();
  const g = new THREE.CylinderGeometry(rb, ra, len, seg, 1, true).translate(0, len / 2, 0);
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(UP, d.normalize()));
  const j = new THREE.SphereGeometry(ra, seg, 4);
  return mergeGeometries([bare(g).translate(a.x, a.y, a.z), bare(j).translate(a.x, a.y, a.z)]);
}

/** One clump of leaves: a soft, slightly squashed ball; its normals lean toward its mass and its crown. */
function clump(c, r, massC, crownC, rand, detail) {
  let g = new THREE.IcosahedronGeometry(1, detail);
  g.deleteAttribute("uv");
  g.deleteAttribute("normal");
  g = mergeVertices(g);
  const p = g.attributes.position;
  const nrm = new Float32Array(p.count * 3);
  const ph = rand() * 6.283, sq = 0.74 + 0.12 * rand();
  const v = v3(0, 0, 0), n = v3(0, 0, 0), t = v3(0, 0, 0);
  for (let k = 0; k < p.count; k++) {
    v.fromBufferAttribute(p, k);
    n.copy(v).multiplyScalar(0.4);
    const bump = 1 + 0.09 * Math.sin(2.2 * v.x + ph) * Math.cos(2.0 * v.z - ph) + 0.05 * Math.sin(2.9 * v.y + 2 * ph);
    v.multiplyScalar(r * bump);
    v.y *= sq;
    v.add(c);
    p.setXYZ(k, v.x, v.y, v.z);
    n.add(t.subVectors(v, massC).normalize().multiplyScalar(0.38));
    t.subVectors(v, crownC);
    t.y *= 1.5;
    n.add(t.normalize().multiplyScalar(0.22)).normalize();
    nrm[3 * k] = n.x; nrm[3 * k + 1] = n.y; nrm[3 * k + 2] = n.z;
  }
  g.setAttribute("normal", new THREE.BufferAttribute(nrm, 3));
  return bare(g);
}

function treeGeo(rand, detail = 2) {
  const bark = [], leaf = [], iron = [];
  const fork = v3(-4 + (rand() - 0.5) * 10, 300 + 40 * rand(), (rand() - 0.5) * 24);
  const mid = v3(0.45 * fork.x + (rand() - 0.5) * 6, 170, 0.4 * fork.z);
  bark.push(branch(v3(0, -2, 0), v3(0, 34, 0), 21, 14.5, 12)); // the flared foot
  bark.push(branch(v3(0, 32, 0), mid, 14.5, 13, 12));
  bark.push(branch(mid, fork, 13, 11.5, 12));
  const crownC = v3(-20, 600, 0);
  const masses = [];
  const nL = 4 + (rand() < 0.5 ? 1 : 0);
  for (let i = 0; i < nL; i++) {
    const u = i / (nL - 1) - 0.5; // −0.5 … 0.5 along the street
    const dir = v3(-0.08 - 0.22 * rand(), 0.72 + 0.4 * rand() * (1 - Math.abs(u)), 2.1 * u + (rand() - 0.5) * 0.3).normalize();
    const end = fork.clone().addScaledVector(dir, 200 + 70 * rand());
    end.x = Math.min(end.x, XMAX - 75);
    bark.push(branch(fork, end, 8.5, 4.5, 8));
    masses.push([end, 50 + 18 * rand()]);
    const nS = 2 + (rand() < 0.4 ? 1 : 0);
    for (let j = 0; j < nS; j++) {
      const a = fork.clone().lerp(end, 0.45 + 0.4 * (j + rand()) / nS);
      const d2 = dir.clone().add(v3((rand() - 0.65) * 0.9, 0.35 + 0.45 * rand(), (rand() - 0.5) * 1.1 + 0.7 * u)).normalize();
      const b = a.clone().addScaledVector(d2, 85 + 65 * rand());
      b.x = Math.min(Math.max(b.x, -200), XMAX - 60);
      bark.push(branch(a, b, 4.2, 1.8, 6));
      masses.push([b, 40 + 22 * rand()]);
    }
  }
  for (const [T, R] of masses) {
    const nC = 4 + Math.floor(3 * rand());
    for (let k = 0; k < nC; k++) {
      const r = 0.3 * R + 0.36 * R * rand();
      const c = v3((rand() - 0.5) * 1.3 * R, (rand() - 0.4) * 1.0 * R, (rand() - 0.5) * 1.7 * R).add(T);
      c.x = Math.min(c.x, XMAX - r);
      leaf.push(clump(c, r, T, crownC, rand, detail));
    }
  }
  iron.push(bare(new THREE.BoxGeometry(130, 3, 130)).translate(0, 1.5, 0)); // the iron grille at its foot
  return { bark: mergeGeometries(bark), leaf: mergeGeometries(leaf), iron: mergeGeometries(iron) };
}

/* ───────────────────────────────────────────────── 3. a shop awning on the right façade (centred at z = 0) */

function awningGeo(w) {
  const cloth = [], iron = [];
  const out = 170, drop = 55, y0 = 365;
  const len = Math.hypot(out, drop);
  const slope = Math.atan2(drop, out);
  cloth.push(bare(new THREE.BoxGeometry(len, 2.5, w).rotateZ(slope)).translate(RF - out / 2 - 4, y0 - drop / 2, 0));
  cloth.push(bare(new THREE.BoxGeometry(2, 28, w)).translate(RF - out - 4, y0 - drop - 13, 0)); // the valance
  iron.push(bare(new THREE.BoxGeometry(8, 8, w + 4)).translate(RF - 6, y0 + 4, 0)); //        the roller box
  for (const s of [-1, 1]) {
    const arm = new THREE.CylinderGeometry(1.6, 1.6, len, 6).rotateZ(Math.PI / 2 + slope);
    iron.push(bare(arm).translate(RF - out / 2 - 4, y0 - drop / 2 - 3, s * (w / 2 - 25)));
  }
  return { cloth: mergeGeometries(cloth), iron: mergeGeometries(iron) };
}

/* ───────────────────────────────────────────────── the street, dressed */

export function dressRue(U) {
  const group = new THREE.Group();
  group.name = "habillage";
  const rand = rng(6701);
  const [Z0, Z1] = STREET.len;
  const out = { iron: [], glass: [], bark: [], leaf: [], cloth: [] };
  const put = (parts, x, z, rotY = 0) => {
    for (const k in parts) out[k].push(parts[k].clone().rotateY(rotY).translate(x, STREET.kerb, z)); // on the pavement
  };

  // 1. the lamps: right pavement 42 cm off the kerb, left pavement only up to the square (never on the sun's side
  //    beyond). On the right, none between z −3 000 and −800: seen from above the bonnet (`bonnet`, the scene), a
  //    column there stands right behind the gap the child comes out of. One at −250, beside the gap (a real street's).
  const lamp = lampGeo();
  for (let z = 2850; z < Z1 - 2000; z += LAMP_STEP) put(lamp, RK + 42, z);
  put(lamp, RK + 42, -250);
  for (let z = -4350; z > Z0 + 2000; z -= LAMP_STEP) put(lamp, RK + 42, z);
  for (let z = 300; z > Z0 + 2000; z -= LAMP_STEP) put(lamp, LK - 42, z);

  // 2. the trees: right pavement only, every 15 m; none in z ∈ CLEAR (behind the child in `shapes`, behind your
  //    stopped car in `front` / `wideLow`, behind the hero in `chase`): their crowns stand above those frames anyway
  for (let z = 2100; z < Z1 - 2000; z += TREE_STEP) put(treeGeo(rand, z < 9000 ? 2 : 1), RK + 140, z + (rand() - 0.5) * 120);
  for (let z = -900; z > Z0 + 2000; z -= TREE_STEP) put(treeGeo(rand, z > -9000 ? 2 : 1), RK + 140, z + (rand() - 0.5) * 120);

  // 3. the awnings: a few shops of the right row, away from the clear stretch
  for (const [z, w] of [[3600, 520], [4200, 380], [7900, 600], [-2600, 480], [-5200, 560], [-9400, 520]]) {
    const a = awningGeo(w);
    for (const k in a) out[k].push(a[k].translate(0, 0, z));
  }

  // the materials: dark wet painted iron, the lantern's glass mirroring the sky, bark, dark foliage, an awning's cloth
  const mats = {
    iron: street(new THREE.MeshStandardMaterial({ color: 0x17191a, roughness: 0.32, metalness: 0.35, envMapIntensity: 0.35 }), U, "iron"),
    glass: street(new THREE.MeshStandardMaterial({ color: 0x0b0c0d, roughness: 0.08, envMapIntensity: 0 }), U, "glass", {
      post: /* glsl */ `{
        vec3 nP = normalize(vNw);
        float F = 0.06 + 0.94 * pow(clamp(1.0 - dot(-eyeDir, nP), 0.0, 1.0), 5.0);
        gl_FragColor.rgb += skyAt(reflect(eyeDir, nP)) * F * 1.3;
      }`,
    }),
    bark: street(new THREE.MeshStandardMaterial({ color: 0x4a463e, roughness: 0.85, envMapIntensity: 0.15 }), U, "bark", {
      color: /* glsl */ `{
        float pb = vn(vWp.xy / vec2(11.0, 16.0) + vWp.z * 0.06) * 0.7 + vn(vWp.zy / 5.0) * 0.3;
        diffuseColor.rgb *= mix(0.62, 1.5, smoothstep(0.5, 0.58, pb));
      }`,
    }),
    leaf: street(new THREE.MeshStandardMaterial({ color: 0x353a27, roughness: 0.78, envMapIntensity: 0.2 }), U, "leaf", {
      color: /* glsl */ `{
        float lv = vn(vWp.xz / 46.0 + vWp.y * 0.021) * 0.55 + vn(vWp.zy / 16.0 + vWp.x * 0.05) * 0.45;
        diffuseColor.rgb *= 0.62 + 0.62 * lv;
        // the leaves themselves: small dark hollows between them, gone before they could shimmer (fwidth)
        float fineL = 1.0 - smoothstep(1.2, 3.5, length(fwidth(vWp)));
        diffuseColor.rgb *= 1.0 - 0.38 * fineL * smoothstep(0.55, 0.78, vn(vWp.xy / 5.5 + vWp.z * 0.17));
      }`,
      // the low sun through the leaves: the rim of each mass glows gold when the eye looks toward the sun
      post: /* glsl */ `{
        vec3 nL = normalize(vNw);
        float back = pow(max(dot(eyeDir, uSun), 0.0), 3.0);
        float rim = pow(1.0 - abs(dot(eyeDir, nL)), 2.0);
        gl_FragColor.rgb += uInk * uInk * uInk * vec3(0.62, 0.7, 0.32) * (0.06 + 0.5 * back) * rim;
      }`,
    }),
    cloth: street(new THREE.MeshStandardMaterial({ color: 0x3b3833, roughness: 0.7, envMapIntensity: 0.2, side: THREE.DoubleSide }), U, "cloth"),
  };
  for (const k in out) {
    if (!out[k].length) continue;
    const m = new THREE.Mesh(mergeGeometries(out[k]), mats[k]);
    m.castShadow = k === "leaf" || k === "bark" || k === "cloth";
    m.receiveShadow = true;
    m.frustumCulled = false;
    group.add(m);
  }
  void PLACE_FROM;
  return { group };
}
