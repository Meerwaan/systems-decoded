// DOSSIER 072 — Feu rouge : THE CROSSROADS AT NIGHT (the place). Brief: docs/072-decors.md › carrefour.js;
// journal: docs/journal/072-carrefour.md.
//
//   buildCarrefour() → { group, A, lights, update(S, time, px) }
//     group   added to the scene by world.js at the origin, never moved: the CROSSROADS' frame (plan.js)
//     A       anchors (Object3D): head (the hero head's centre), red, green (the hero head's two lenses), repeater
//             (the small head at eye height), mast (the hero mast at 2 m), line (the stop line's centre), rect (the
//             loop's centre on the road), corner (the cabinet's corner of pavement), lamp (LAMPS[0]'s lamp), junction
//     lights  the real lights the place owns: one SpotLight per street lamp (LAMPS, pointing down, warm white; the
//             two nearest your car cast shadows) and the hero head's light thrown forward and down on the asphalt
//     update  sixteen times a frame, nothing allocated. Reads ONLY:
//               go     your approach's heads: 0 red → 1 green (the lenses, their glow, their pool on the asphalt and
//                      on whatever stands under them); the three other approaches stay red
//               place  1 the whole place → 0 everything but the plug's surroundings sinks into the dark (close-ups,
//                      the principle, the section): the road, the façades, the lamps' pools fade; the head keeps its
//                      lens (it is what changes state). It also raises the stage's key (LIGHT, read by world.js right
//                      after): at night the key is a faint moon, in the dark it is the light the plug stands in.
//               dig    the DIG corridors (plan.js) of road and pavement turn to X-ray (glass + its cut edges) from
//                      0.7 to 1 (FIRST.dig = 0.6 is the plug's alone, detection.js: the pavement stays solid then)
//
//   asphaltMaterial({ worn = 0 }) → a material: THE asphalt of this street, exported so that detection.js paints its
//     plug with exactly the same surface (grain, wheel tracks, paint, lamp pools all drawn in WORLD x z: the plug
//     vanishes into the road when explode = 0). `worn` adds scuffing on top (0 = the road itself).
//
// THE NIGHT. One in the morning, dry. The modelling comes from the street lamps (LED, warm white, never orange: orange
// is the threat): real spot lights down on the road, the pavements and the lower floors of the façades, which glow
// under them; upper floors black but for a few lit windows. Further down the streets, the lamps that repeat are decor:
// their pools are computed in the shaders of the ground and the walls (`farLamps`), not real lights. The hero head
// throws its red (then green) on the asphalt and on the car's bonnet; the three other heads tint the road before them.
// The road has a HOLE the size of plan.js BLOCK: detection.js's plug fills it.
import * as THREE from "three";
import { BRAND } from "@kit/brand.js";
import { rng } from "@kit/rng.js";
import { glass, asShell, edgesOf, box, anchor, mergeGeometries } from "@kit/build3d.js";
import { ROAD, JUNCTION, LOOP, BLOCK, MASTS, HEAD, LAMPS, DIG, CABINET } from "./plan.js";

/** The night's light, read by world.js every frame (the stage's key, hemisphere and fill turned down to a night sky).
 *  `update` moves key / hemi / fill with `place` (the plug on its halo in the dark). */
export const LIGHT = { key: 0.3, hemi: 0.3, sky: 0x26303c, ground: 0x14130f, fill: 0.1, fog: 0.00004 };

const clamp01 = (x) => Math.min(1, Math.max(0, x));
const sstep = (a, b, x) => { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const g = (x) => (Number.isInteger(x) ? `${x}.0` : String(x));
const INK = new THREE.Color(BRAND.ink), SIG = new THREE.Color(BRAND.signal), VEI = new THREE.Color(BRAND.veille);
const LAMP_C = new THREE.Color(0xfff1df); //   LED warm white (3000 K read as cream, not amber)
const LAMP_I = 1.5e6;  //                    a street lamp's intensity (cd, scene in cm): ≈ 2 at the foot of its mast
const HEAD_I = 0.7e5; //                     the hero head's throw on the asphalt (chef 10/12: 4.5e5 washed the white car salmon / green)
const C0 = [-175, -1000]; //                 the junction's centre (x, z): both streets are 700 wide round it
const HALF = 350, CORNER = JUNCTION.corner, WALK = 300;

/* ───────────────────────────────────────────────────────────── where the lamps stand */

/** A lamp's arm points at the road: along x on your street, along z on the cross street. */
function armDir([x, , z]) {
  const qx = x - C0[0], qz = z - C0[1];
  const onCross = Math.abs(qz) > HALF && Math.abs(qz) < HALF + WALK + 60 && Math.abs(qx) > HALF + WALK;
  return onCross ? [0, -Math.sign(qz)] : [-Math.sign(qx), 0];
}
/** The lamps further down the streets: decor only (their pools are drawn by the shaders). */
const FAR = [
  ...[2300, 3200, 4100, 5000, 5900, -2550, -3450, -4350].map((z) => [445, 14, z]),
  ...[1850, 2750, 3650, 4550, -2600, -3500, -4400].map((z) => [-795, 14, z]),
  ...[2400, 3300].map((x) => [x, 14, -1380]), ...[-2800, -3700].map((x) => [x, 14, -1380]),
  [2850, 14, -620], [-2900, 14, -620],
];
const lanternOf = (foot, h = 800, arm = 150) => {
  const [dx, dz] = armDir(foot);
  return [foot[0] + dx * (arm - 10), h - 9, foot[2] + dz * (arm - 10)];
};

/* ───────────────────────────────────────────────────────────── shared GLSL */

const U = {
  uPlace: { value: 1 }, uDig: { value: 0 }, uLampI: { value: LAMP_I }, uWorn: { value: 0 },
  uInk: { value: INK.clone() }, uLampC: { value: LAMP_C.clone() }, uSig: { value: SIG.clone() },
  uX: { value: FAR.map((f) => new THREE.Vector3(...lanternOf(f))) },
  uHd: { value: MASTS.slice(1).map((m) => { const a = (m.yaw * Math.PI) / 180; return new THREE.Vector3(m.foot[0] + 260 * Math.sin(a), m.foot[2] + 260 * Math.cos(a), 0.55); }) },
};
const rect4 = ([x0, x1, z0, z1]) => `vec4(${g(x0)}, ${g(x1)}, ${g(z0)}, ${g(z1)})`;
const GL = /* glsl */ `
  uniform float uPlace; uniform float uDig; uniform float uLampI; uniform float uWorn;
  uniform vec3 uInk; uniform vec3 uLampC; uniform vec3 uSig;
  uniform vec3 uX[${FAR.length}];
  uniform vec3 uHd[3];
  float h21(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
  float vn(vec2 p) {
    vec2 i = floor(p), f = fract(p); vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(mix(h21(i), h21(i + vec2(1.0, 0.0)), u.x), mix(h21(i + vec2(0.0, 1.0)), h21(i + vec2(1.0, 1.0)), u.x), u.y);
  }
  // > 0 on the pavements, < 0 on the roads: cm from the kerb line (the corners rounded, radius ${CORNER})
  float paveD(vec2 p) {
    vec2 a = abs(p - vec2(${g(C0[0])}, ${g(C0[1])})) - ${g(HALF)};
    if (a.x > 0.0 && a.y > 0.0 && a.x < ${g(CORNER)} && a.y < ${g(CORNER)}) return ${g(CORNER)} - length(a - vec2(${g(CORNER)}));
    return min(a.x, a.y);
  }
  // the place sinks into the dark but round the plug
  float sinkAt(vec3 P) {
    float r = length(P.xz - vec2(${g(LOOP.centre[0])}, ${g(LOOP.centre[2])}));
    return mix(1.0 - smoothstep(260.0, 680.0, r), 1.0, clamp(uPlace, 0.0, 1.0));
  }
  float inR(vec2 p, vec4 r) { return step(r.x - 0.5, p.x) * step(p.x, r.y + 0.5) * step(r.z - 0.5, p.y) * step(p.y, r.w + 0.5); }
  float digIn(vec2 p) { return max(inR(p, ${rect4(DIG[0])}), inR(p, ${rect4(DIG[1])})); }
  // the lamps further down the streets (decor): street optics, a cone down, inverse square
  vec3 farLamps(vec3 P, vec3 N) {
    float E = 0.0;
    for (int i = 0; i < ${FAR.length}; i++) {
      vec3 L = uX[i] - P; float d2 = max(dot(L, L), 400.0); vec3 l = L * inversesqrt(d2);
      E += smoothstep(0.36, 0.62, l.y) * max(dot(N, l), 0.0) / d2;
    }
    return E * uLampI * uLampC;
  }
  // the three other approaches' red, laid on the road before each head
  vec3 headPools(vec3 P) {
    float E = 0.0;
    for (int i = 0; i < 3; i++) { vec2 d = (P.xz - uHd[i].xy) / 230.0; E += uHd[i].z * exp(-dot(d, d)); }
    return E * uSig * uPlace;
  }`;

/** Patch a lit material: world position and normal as varyings, hooks after the colour, roughness, metalness and
 *  normal chunks, and at the end what every surface of the place shares — the far lamps, the sink into the dark. */
function patch(mat, key, o = {}) {
  mat.userData.finish = false;
  Object.assign(mat.userData, { base: 1, transparent: mat.transparent, depthWrite: mat.depthWrite }); // setPartOpacity-ready (detection.js)
  mat.customProgramCacheKey = () => `x072-${key}`;
  mat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, U);
    sh.vertexShader = sh.vertexShader
      .replace("#include <common>", `#include <common>\nvarying vec3 vWp; varying vec3 vNw;\n${o.vhead || ""}`)
      .replace("#include <fog_vertex>", `#include <fog_vertex>\nvWp = (modelMatrix * vec4(transformed, 1.0)).xyz;\nvNw = normalize(mat3(modelMatrix) * objectNormal);\n${o.vert || ""}`);
    let f = sh.fragmentShader.replace("#include <common>", `#include <common>\nvarying vec3 vWp; varying vec3 vNw;\n${GL}\n${o.head || ""}`);
    if (o.color) f = f.replace("#include <color_fragment>", `#include <color_fragment>\n${o.color}`);
    if (o.rough) f = f.replace("#include <roughnessmap_fragment>", `#include <roughnessmap_fragment>\n${o.rough}`);
    if (o.metal) f = f.replace("#include <metalnessmap_fragment>", `#include <metalnessmap_fragment>\n${o.metal}`);
    if (o.normal) f = f.replace("#include <normal_fragment_maps>", `#include <normal_fragment_maps>\n${o.normal}`);
    f = f.replace(
      "#include <fog_fragment>",
      /* glsl */ `{
        vec3 Nf = normalize(vNw);
        gl_FragColor.rgb += diffuseColor.rgb * farLamps(vWp, Nf) * RECIPROCAL_PI;
        ${o.post || ""}
        gl_FragColor.rgb = clamp(gl_FragColor.rgb, 0.0, 3.0) * sinkAt(vWp);
      }
      #include <fog_fragment>`,
    );
    sh.fragmentShader = f;
  };
  return mat;
}
const std = (color, rough, metal = 0, env = 0, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal, envMapIntensity: env, ...o });

/* ───────────────────────────────────────────────────────────── the ground */

/** The asphalt: fine aggregate in a dark binder, darker smoother wheel tracks, the joints of past works, the gutter of
 *  granite setts along each kerb, the manhole covers, the white paint (stop lines, crosswalks, axes), worn. All in world
 *  coordinates. `plane`: the road plane itself (it hides under the pavements and opens in the DIG corridors). */
function makeAsphalt({ worn = 0, plane = false } = {}) {
  const mat = std(0xffffff, 0.85);
  const key = `asph${plane ? "P" : ""}${worn > 0 ? "W" : ""}`;
  const W = worn > 0 ? `${g(worn)}` : "0.0";
  return patch(mat, key, {
    head: /* glsl */ `
      float gR; float gP; vec3 gN;
      float bandAA(float d, float hw) { float w = max(fwidth(d), 1e-3); return 1.0 - smoothstep(hw - 0.6 * w, hw + 0.6 * w, abs(d)); }
      float rectAA(vec2 p, vec2 lo, vec2 hi) {
        vec2 w = max(fwidth(p), vec2(1e-3)) * 0.6;
        vec2 a = smoothstep(lo - w, lo + w, p) * (1.0 - smoothstep(hi - w, hi + w, p)); return a.x * a.y;
      }
      // one approach's paint, in its frame: q.x across (0 → 350 its lane), q.y out from the junction's centre
      float marks(vec2 q) {
        float m = rectAA(q, vec2(0.0, 950.0), vec2(350.0, 1000.0)); //            the stop line, 50 wide
        if (q.y > 450.0 && q.y < 850.0 && q.x > -330.0 && q.x < 330.0) { //       the crosswalk: bars 50 wide every 100
          float c = abs(mod(q.x + 350.0, 100.0) - 50.0);
          float w = max(fwidth(q.x), 1e-3);
          m = max(m, (1.0 - smoothstep(25.0 - w, 25.0 + w, c)) * rectAA(q, vec2(-330.0, 450.0), vec2(330.0, 850.0)));
        }
        float along = q.y > 850.0 ? (q.y < 3000.0 ? 1.0 : 1.0 - smoothstep(0.0, max(fwidth(q.y), 1.0), abs(mod(q.y - 3000.0, 1300.0) - 150.0) - 150.0)) : 0.0;
        return max(m, bandAA(q.x, 6.0) * along); //                                   the axis: continuous by the line, then 3 m dashes
      }`,
    color: /* glsl */ `{
      vec2 P = vWp.xz;
      ${plane ? "if (paveD(P) > 1.0) discard; if (uDig > 0.5 && digIn(P) > 0.5) discard;" : ""}
      float lod = max(length(fwidth(vWp)), 1e-3);
      float fine = 1.0 - smoothstep(0.45, 1.1, lod);
      vec3 Nw = normalize(vNw);
      float alb; float rough; gP = 0.0; gN = vec3(0.0, 1.0, 0.0);
      if (Nw.y > 0.5) {
        float n = 0.55 * vn(P / 310.0) + 0.3 * vn(P / 90.0 + 3.1) + 0.15 * vn(P / 27.0 + 7.7);
        alb = 0.15 * (0.84 + 0.32 * n);
        vec2 q = P - vec2(${g(C0[0])}, ${g(C0[1])});
        // the wheel tracks of every lane: darker, polished (the lamps draw long glints in them)
        float tx = (abs(abs(q.x) - 175.0) - 85.0) / 36.0, tz = (abs(abs(q.y) - 175.0) - 85.0) / 36.0;
        float trk = max(abs(q.y) > 350.0 ? exp(-tx * tx) : 0.0, abs(q.x) > 350.0 ? exp(-tz * tz) : 0.0);
        trk *= 0.7 + 0.3 * vn(P / vec2(40.0, 300.0));
        alb *= 1.0 - 0.2 * trk;
        rough = mix(0.86, 0.56, trk);
        // the aggregate: pale chips in the binder, gone before they turn to noise
        float chip = vn(P / 1.15 + 11.0);
        alb *= 1.0 + (0.5 * (chip - 0.5) + 0.7 * smoothstep(0.82, 0.95, vn(P / 0.8 + 4.0))) * fine;
        // joints of past works: a longitudinal one near your axis, a transverse one behind you, a trench across the
        // cross street (fresher, darker asphalt, its edges sealed with bitumen)
        float seam = max(bandAA(P.x + 168.0 + 7.0 * sin(P.y / 530.0), 2.2), bandAA(P.y - 1480.0 - 5.0 * sin(P.x / 310.0), 2.2) * step(-525.0, P.x) * step(P.x, 175.0));
        float trench = rectAA(P, vec2(690.0, -1352.0), vec2(785.0, -648.0));
        float tEdge = trench * (1.0 - rectAA(P, vec2(694.0, -1352.0), vec2(781.0, -648.0)));
        alb *= 1.0 - 0.22 * trench;
        seam = max(seam, tEdge);
        alb = mix(alb, 0.045, seam); rough = mix(rough, 0.42, seam);
        // the gutter along each kerb: granite setts, three rows
        float gx = -paveD(P);
        vec2 ak = abs(q) - ${g(HALF)};
        float alongK = ak.x > ak.y ? P.x : P.y;
        if (gx < 33.0 && gx > -1.0) {
          vec2 sq = vec2(gx / 11.0, alongK / 15.0); vec2 sf = abs(fract(sq) - 0.5);
          float stone = 1.0 - smoothstep(0.38, 0.48, max(sf.x, sf.y)) * fine;
          alb = 0.17 * mix(0.45, 1.0, stone) * (0.8 + 0.4 * h21(floor(sq)));
          rough = mix(0.9, 0.62, stone);
          gP = 1.0;
        }
        // the gully grate in your gutter, the manhole covers (cast iron, a raised grid, a polished rim)
        vec2 gq = P - vec2(158.0, 640.0);
        if (abs(gq.x) < 16.0 && abs(gq.y) < 32.0) {
          float slot = 1.0 - smoothstep(1.4, 2.2, abs(mod(gq.y, 6.0) - 3.0));
          alb = mix(0.07, 0.012, slot * (1.0 - step(13.0, abs(gq.x))) * step(abs(gq.y), 29.0)); rough = 0.45;
        }
        for (int k = 0; k < 2; k++) {
          vec2 mc = k == 0 ? vec2(-345.0, 430.0) : vec2(-40.0, -1180.0);
          float r = length(P - mc);
          if (r < 33.0) {
            vec2 gr = abs(fract((P - mc) / 6.0) - 0.5);
            float stud = (1.0 - smoothstep(0.22, 0.32, max(gr.x, gr.y))) * fine;
            alb = mix(0.06 + 0.05 * stud, 0.13, smoothstep(29.0, 30.0, r)); rough = mix(0.5 - 0.15 * stud, 0.32, smoothstep(29.0, 30.0, r));
            alb *= 1.0 - 0.6 * bandAA(r - 29.5, 0.6);
          }
        }
        // the paint, worn by the tyres
        float paint = max(max(marks(q), marks(-q)), max(marks(vec2(-q.y, q.x)), marks(vec2(q.y, -q.x))));
        float wear = smoothstep(0.18, 0.62, 0.6 * vn(P / 6.5) + 0.4 * vn(P / 55.0 + 1.3) + 0.1);
        paint *= mix(1.0, wear, 0.55) * (1.0 - 0.5 * trk) * (1.0 - gP);
        alb = mix(alb, 0.6, paint); rough = mix(rough, 0.62, paint);
        // the bump of the aggregate (grazing lamp light reads it)
        vec2 e = vec2(0.45, 0.0);
        float b0 = vn(P / 1.15 + 11.0);
        vec2 gb = vec2(vn((P + e.xy) / 1.15 + 11.0) - b0, vn((P + e.yx) / 1.15 + 11.0) - b0) * (0.35 * fine * (1.0 - paint));
        gN = normalize(vec3(-gb.x, 1.0, -gb.y));
      } else {
        // the cut face of the wearing course (the hole's walls, the plug's sides): coarse aggregate in section
        vec2 S = vec2(dot(P, vec2(0.7071)), vWp.y);
        alb = 0.1 * (0.75 + 0.5 * vn(S / 1.4)) * (1.0 + 0.8 * smoothstep(0.8, 0.95, vn(S / 0.9 + 3.0)));
        rough = 0.95;
      }
      alb *= 1.0 - 0.3 * ${W} * vn(P / 18.0);
      gR = rough;
      diffuseColor.rgb = vec3(alb) * vec3(1.0, 0.99, 0.975);
    }`,
    rough: "roughnessFactor = gR;",
    normal: "if (normalize(vNw).y > 0.5) normal = normalize((viewMatrix * vec4(gN, 0.0)).xyz);",
    post: "gl_FragColor.rgb += diffuseColor.rgb * headPools(vWp);",
  });
}

export function asphaltMaterial({ worn = 0 } = {}) {
  return makeAsphalt({ worn });
}

/** The pavements: pale concrete slabs, the granite kerb along their edge (its top and its 14 cm face). */
function makePavement() {
  return patch(std(0xffffff, 0.85), "pave", {
    head: "float gR;",
    color: /* glsl */ `{
      vec2 P = vWp.xz;
      if (uDig > 0.5 && digIn(P) > 0.5) discard;
      float lod = max(length(fwidth(vWp)), 1e-3);
      float fine = 1.0 - smoothstep(0.6, 1.6, lod);
      vec3 Nw = normalize(vNw);
      float d = paveD(P);
      vec2 ak = abs(P - vec2(${g(C0[0])}, ${g(C0[1])})) - ${g(HALF)};
      float alongK = ak.x < ak.y ? P.y : P.x;
      float alb; float rough;
      if (Nw.y > 0.5 && d > 24.0) {
        vec2 sl = P / vec2(50.0, 50.0); vec2 sf = abs(fract(sl) - 0.5) * 50.0;
        float joint = (1.0 - smoothstep(0.5, 0.5 + 1.2 * lod, min(sf.x, sf.y) - 0.0)) * (1.0 - smoothstep(1.5, 3.0, lod));
        alb = 0.4 * (0.9 + 0.2 * h21(floor(sl))) * (0.86 + 0.28 * vn(P / 70.0)) * (1.0 - 0.45 * joint);
        alb *= 1.0 - 0.2 * smoothstep(0.62, 0.8, vn(P / 140.0 + 9.0)); //   stains
        alb *= 1.0 + 0.25 * (vn(P / 0.9) - 0.5) * fine;
        rough = 0.88;
      } else {
        // granite: the kerb's top band and its face; a joint every metre
        float dj = abs(fract(alongK / 100.0 + 0.5) - 0.5) * 100.0;
        alb = 0.3 * (0.82 + 0.36 * vn(vec2(alongK, vWp.y + d) / 9.0)) * (1.0 + 0.4 * (vn(vec2(alongK, vWp.y + d) / 0.8) - 0.5) * fine);
        alb *= 1.0 - 0.6 * (1.0 - smoothstep(0.6, 1.4, dj)) * (1.0 - smoothstep(1.0, 2.5, lod));
        alb *= Nw.y > 0.5 ? 1.0 : 0.85;
        rough = 0.6;
      }
      gR = rough;
      diffuseColor.rgb = vec3(alb) * vec3(1.0, 0.985, 0.96);
    }`,
    rough: "roughnessFactor = gR;",
    post: "gl_FragColor.rgb += diffuseColor.rgb * headPools(vWp);",
  });
}

/** One pavement block per quadrant, its corner rounded, extruded from y −40 to the kerb's top (14). */
function pavementGeo(sx, sz) {
  const L = 8700, R = CORNER, pts = [];
  const w = (ax, ay) => new THREE.Vector2(C0[0] + sx * (HALF + ax), -(C0[1] + sz * (HALF + ay)));
  pts.push(w(L, 0), w(R, 0));
  for (let i = 1; i < 24; i++) { const a = -Math.PI / 2 - (i / 24) * (Math.PI / 2); pts.push(w(R + R * Math.cos(a), R + R * Math.sin(a))); }
  pts.push(w(0, R), w(0, L), w(L, L));
  const geo = new THREE.ExtrudeGeometry(new THREE.Shape(pts), { depth: ROAD.kerbH + 40, bevelEnabled: false });
  geo.rotateX(-Math.PI / 2).translate(0, -40, 0);
  return geo;
}

/* ───────────────────────────────────────────────────────────── the façades */

/** The walls: dressed stone in courses, the windows cut IN the stone (the eye's ray meets the jamb, the sill, the head
 *  or the glass 24 cm back), a few of them lit warm white from inside, curtains drawn; the ground floor's shops shut
 *  behind their steel roller shutters, a carriage door here and there. aB (seed, floors, G, —), aC (the building's
 *  box: cx, cz, hx, hz). */
function makeWall() {
  return patch(std(0xffffff, 0.85, 0, 0), "wall", {
    vhead: "attribute vec4 aB; attribute vec4 aC; varying vec4 vB; varying vec4 vC;",
    vert: "vB = aB; vC = aC;",
    head: /* glsl */ `
      varying vec4 vB; varying vec4 vC;
      vec3 gN; float gR; float gM; vec3 gE;`,
    color: /* glsl */ `{
      vec3 n = normalize(vNw);
      gN = n; gR = 0.85; gM = 0.0; gE = vec3(0.0);
      float seed = vB.x, floors = vB.y, G = vB.z;
      float lod = max(length(fwidth(vWp)), 1e-3);
      float alb = 0.52 + 0.16 * h21(vec2(seed, 3.1));
      vec3 tint = mix(vec3(1.0), vec3(1.0, 0.965, 0.92), h21(vec2(seed, 7.7)));
      if (abs(n.y) < 0.5) {
        vec3 t; float u; float W;
        if (abs(n.x) > 0.5) { t = vec3(0.0, 0.0, 1.0); u = vWp.z - (vC.y - vC.w); W = 2.0 * vC.w; }
        else { t = vec3(1.0, 0.0, 0.0); u = vWp.x - (vC.x - vC.z); W = 2.0 * vC.z; }
        float v = vWp.y;
        float course = v < G ? 45.0 : 38.0;
        float dj = abs(fract(v / course + 0.5) - 0.5) * course;
        float jw = max(lod, 1.0);
        alb *= 1.0 - (v < G ? 0.45 : 0.14) * (1.0 - smoothstep(jw, 2.0 * jw, dj)) * (1.0 - smoothstep(1.0, 3.0, lod));
        alb *= 0.9 + 0.18 * vn(vec2(u, v) / 70.0 + seed);
        float k = max(1.0, floor(W / 190.0 + 0.5));
        float pitch = W / k;
        float col = floor(u / pitch);
        float cu = (col + 0.5) * pitch;
        float fl = floor((v - G) / 300.0);
        vec4 rect = vec4(0.0); float depth = 0.0; float kind = 0.0;
        float fascia = (v > G - 105.0 && v < G - 45.0 && u > 10.0 && u < W - 10.0) ? 1.0 : 0.0;
        if (v < G - 105.0 && u > 10.0 && u < W - 10.0) {
          rect = vec4(cu - 0.5 * pitch + 24.0, cu + 0.5 * pitch - 24.0, 0.0, G - 112.0); depth = 10.0; kind = 1.0;
          if (h21(vec2(seed, col)) > 0.8) { rect = vec4(cu - 62.0, cu + 62.0, 0.0, G - 125.0); depth = 22.0; kind = 2.0; }
        } else if (v >= G && fl < floors && u > 30.0 && u < W - 30.0) {
          float base = G + fl * 300.0;
          bool tall = (fl > 0.5 && fl < 1.5) || fl > floors - 1.5;
          rect = vec4(cu - 52.0, cu + 52.0, base + (tall ? 10.0 : 90.0), base + 262.0); depth = 24.0; kind = 3.0;
        }
        vec2 pu = vec2(u, v);
        if (kind > 0.0 && pu.x > rect.x && pu.x < rect.y && pu.y > rect.z && pu.y < rect.w) {
          vec3 V = normalize(vWp - cameraPosition);
          float dn = max(-dot(V, n), 0.06), dt = dot(V, t), db = V.y;
          float s = depth; vec3 hn = n;
          float su = dt > 1e-4 ? (rect.y - pu.x) * dn / dt : (dt < -1e-4 ? (rect.x - pu.x) * dn / dt : 1e9);
          float sv = db > 1e-4 ? (rect.w - pu.y) * dn / db : (db < -1e-4 ? (rect.z - pu.y) * dn / db : 1e9);
          if (su < s) { s = su; hn = -sign(dt) * t; }
          if (sv < s) { s = sv; hn = vec3(0.0, -sign(db), 0.0); }
          vec2 hp = pu + s * vec2(dt, db) / dn;
          gN = hn;
          float inner = 1.0 - 0.35 * (s / max(depth, 1.0)); //   the recess is darker deep in
          if (s >= depth - 0.01) {
            float fw = max(lod, 0.7);
            float edge = min(min(hp.x - rect.x, rect.y - hp.x), min(hp.y - rect.z, rect.w - hp.y));
            if (kind > 2.5) {
              float rows = (rect.w - rect.z) / 3.0;
              float dr = abs(fract((hp.y - rect.z) / rows + 0.5) - 0.5) * rows;
              float bars = max(1.0 - smoothstep(2.5, 2.5 + fw, abs(hp.x - cu)), 1.0 - smoothstep(1.6, 1.6 + fw, dr));
              float frame = max(bars * (1.0 - smoothstep(1.5, 3.0, lod)), 1.0 - smoothstep(5.0, 5.0 + fw, edge));
              float lit = step(0.8, h21(vec2(seed * 3.0 + col, fl * 17.0 + 2.0)));
              float curtain = step(0.45, h21(vec2(seed * 5.0, col + fl * 13.0)));
              float yy = (hp.y - rect.z) / (rect.w - rect.z);
              vec3 room = uInk * (curtain > 0.5 ? 0.55 + 0.25 * yy : 0.22 + 0.5 * smoothstep(0.55, 1.0, yy));
              gE = room * lit * (1.0 - frame) * (0.85 + 0.3 * h21(vec2(seed, col * 7.0 + fl)));
              alb = mix(0.015, 0.5, frame); gR = mix(0.08, 0.5, frame);
            } else if (kind > 1.5) {
              float panel = 1.0 - smoothstep(1.0, 1.0 + fw, min(abs(fract((hp.x - rect.x) / 62.0) - 0.5) * 62.0, abs(fract((hp.y) / 70.0) - 0.5) * 70.0));
              alb = 0.07 * (1.0 - 0.4 * panel * (1.0 - smoothstep(1.5, 3.0, lod))); gR = 0.55;
            } else {
              // the steel roller shutter: ribs 8 cm apart, a bottom rail; the slats catch the lamps from below
              float ph = hp.y / 8.0;
              float rib = 0.5 + 0.5 * cos(6.2832 * ph);
              float fade = 1.0 - smoothstep(0.8, 2.0, lod);
              alb = 0.24 * (0.78 + 0.3 * mix(0.5, rib, fade)) * (0.85 + 0.3 * vn(hp / vec2(40.0, 300.0) + seed));
              alb *= 1.0 - 0.5 * (1.0 - smoothstep(0.0, 1.5, edge)) ;
              gN = normalize(n + vec3(0.0, -0.55 * sin(6.2832 * ph) * fade, 0.0));
              gR = 0.42; gM = 0.35;
              float shop = step(0.9, h21(vec2(seed, col + 5.0)));
              gE = uInk * 0.06 * shop * rib * fade; //                       a night light behind the slats, now and then
            }
            tint = vec3(1.0);
          } else alb *= 0.9 * inner;
        }
        alb = mix(alb, 0.06, fascia);
      } else alb *= 0.45;
      diffuseColor.rgb = uInk * tint * alb;
    }`,
    rough: "roughnessFactor = gR;",
    metal: "metalnessFactor = gM;",
    normal: "normal = normalize((viewMatrix * vec4(gN, 0.0)).xyz);",
    post: "gl_FragColor.rgb += gE;",
  });
}

const fill4 = (n, a, b, c, d) => {
  const arr = new Float32Array(n * 4);
  for (let i = 0; i < n; i++) arr.set([a, b, c, d], i * 4);
  return new THREE.Float32BufferAttribute(arr, 4);
};

/** The four corners' buildings, two rows each (one on your street, one on the cross street). Each building is laid
 *  out in its own frame (lx into the block from the façade, lz along the street) then turned into place. */
function city() {
  const rand = rng(72);
  const walls = [], stone = [], roofs = [], rails = [];
  const ey = new THREE.Vector3(0, 1, 0);
  function building(M, za, zb, floors, G, mansard, seed) {
    const w = zb - za, zc = (za + zb) / 2;
    const H = G + floors * 300 + 50;
    const put = (geo, list) => list.push(geo.applyMatrix4(M));
    const B = (sx, sy, sz, x, y, z) => put(new THREE.BoxGeometry(sx, sy, sz).translate(x, y, z), stone);
    const wall = new THREE.BoxGeometry(1200, H, w).translate(600, H / 2, zc).applyMatrix4(M);
    wall.computeBoundingBox();
    const bb = wall.boundingBox;
    const n = wall.attributes.position.count;
    wall.setAttribute("aB", fill4(n, seed, floors, G, 0));
    wall.setAttribute("aC", fill4(n, (bb.min.x + bb.max.x) / 2, (bb.min.z + bb.max.z) / 2, (bb.max.x - bb.min.x) / 2, (bb.max.z - bb.min.z) / 2));
    walls.push(wall);
    B(16, 24, w, -8, G - 2, zc); //               the string course over the shops
    B(52, 26, w + 4, -26, H - 13, zc); //         the cornice
    B(30, 22, w, -15, H - 37, zc);
    for (const f of [1, floors - 1]) {
      const y = G + f * 300;
      B(74, 14, w - 30, -37, y - 1, zc); //       the balcony's slab, and its railing
      const len = w - 36;
      const geo = new THREE.PlaneGeometry(len, 100).rotateY(-Math.PI / 2).translate(-70, y + 56, zc);
      const uv = geo.attributes.uv, ay = new Float32Array(uv.count), au = new Float32Array(uv.count);
      for (let i = 0; i < uv.count; i++) { ay[i] = uv.getY(i); au[i] = uv.getX(i) * len; }
      geo.setAttribute("aY", new THREE.Float32BufferAttribute(ay, 1));
      geo.setAttribute("aU", new THREE.Float32BufferAttribute(au, 1));
      put(geo, rails);
    }
    if (mansard) {
      const sh = new THREE.Shape([new THREE.Vector2(20, 0), new THREE.Vector2(1180, 0), new THREE.Vector2(1180, 330), new THREE.Vector2(140, 330)]);
      put(new THREE.ExtrudeGeometry(sh, { depth: w - 8, bevelEnabled: false }).translate(0, H, za + 4), roofs);
      for (let c = 0; c < 2; c++) B(70, 190, 130, 340, H + 330 + 85, za + w * (0.18 + 0.64 * rand()));
    } else B(1200, 40, w, 600, H + 20, zc);
  }
  // a row: its façade line (origin), the way into the block (ex), the world range along the street
  function row(origin, ex, w0, w1) {
    const ez = new THREE.Vector3().crossVectors(ex, ey);
    const M = new THREE.Matrix4().makeBasis(ex, ey, ez).setPosition(origin);
    const s = ez.x + ez.z; //                       ±1: world coordinate along the street = s · lz
    let [l0, l1] = [w0 * s, w1 * s].sort((a, b) => a - b);
    // start from the junction's end (so the corner building is whole): walk away from it
    const fromLow = Math.abs(w0 * s - l0) < 1;
    let z = fromLow ? l0 : l1;
    while (fromLow ? z < l1 - 300 : z > l0 + 300) {
      let w = 900 + Math.floor(rand() * 5) * 200;
      const za = fromLow ? z : z - w, zb = fromLow ? z + w : z;
      const floors = 4 + Math.floor(rand() * 3);
      building(M, za, zb, floors, 420, rand() < 0.72, Math.floor(rand() * 1000));
      z = fromLow ? z + w : z - w;
    }
  }
  const reach = 7600;
  for (const sx of [1, -1]) for (const sz of [1, -1]) {
    const xf = C0[0] + sx * (HALF + WALK), zf = C0[1] + sz * (HALF + WALK);
    row(new THREE.Vector3(xf, 0, 0), new THREE.Vector3(sx, 0, 0), zf, zf + sz * reach); //       on your street
    row(new THREE.Vector3(0, 0, zf), new THREE.Vector3(0, 0, sz), xf + sx * 1200, xf + sx * reach); // on the cross street
  }
  return { walls: mergeGeometries(walls), stone: mergeGeometries(stone), roofs: mergeGeometries(roofs), rails: mergeGeometries(rails) };
}

/* ───────────────────────────────────────────────────────────── lights that have a place */

/** A soft round glow (a lamp's glare, a lens's halo): a bright core and a long tail. */
function haloTexture() {
  const N = 64, data = new Uint8Array(N * N * 4);
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const r = Math.hypot(i + 0.5 - N / 2, j + 0.5 - N / 2) / (N / 2);
    const a = r >= 1 ? 0 : (0.7 * Math.exp(-r * r * 14) + 0.3 * Math.exp(-r * 4.5)) * (1 - r) ** 1.5;
    data.set([255, 255, 255, Math.round(255 * clamp01(a))], (j * N + i) * 4);
  }
  const tex = new THREE.DataTexture(data, N, N);
  tex.magFilter = THREE.LinearFilter; tex.minFilter = THREE.LinearFilter;
  tex.needsUpdate = true;
  return tex;
}
const HALO = haloTexture();
const haloMat = (hue) => {
  const m = new THREE.MeshBasicMaterial({ map: HALO, color: hue.clone(), blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, fog: false });
  m.userData.hue = hue.clone();
  return m;
};

/** A traffic-light lens: an LED behind a Fresnel lens — a hot core, faint concentric rings; off, a dark tinted glass. */
function lensMat(hue) {
  return new THREE.ShaderMaterial({
    uniforms: { uC: { value: hue.clone() }, uOn: { value: 0 } },
    vertexShader: "varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
    fragmentShader: /* glsl */ `
      uniform vec3 uC; uniform float uOn; varying vec2 vUv;
      void main() {
        vec2 p = vUv * 2.0 - 1.0; float r = min(length(p), 1.0);
        float w = max(fwidth(r), 1e-4);
        float rings = 1.0 - 0.12 * (0.5 + 0.5 * cos(r * 44.0)) * (1.0 - smoothstep(0.03, 0.08, w));
        vec3 on = uC * (1.15 + 0.85 * pow(1.0 - r, 2.0)) * rings;
        vec3 off = uC * 0.007 + vec3(0.012) * pow(1.0 - r, 3.0);
        gl_FragColor = vec4(mix(off, on, clamp(uOn, 0.0, 1.0)), 1.0);
      }`,
  });
}

/* ───────────────────────────────────────────────────────────── the build */

export function buildCarrefour() {
  const group = new THREE.Group();
  group.name = "carrefour";
  const A = {};

  // the road: one plane, holed for the plug; it hides under the pavements (shader) and opens in the DIG corridors
  const L = 9000;
  const shape = new THREE.Shape([new THREE.Vector2(-L, -L), new THREE.Vector2(L, -L), new THREE.Vector2(L, L), new THREE.Vector2(-L, L)]);
  shape.holes.push(new THREE.Path([new THREE.Vector2(BLOCK.x[0], -BLOCK.z[0]), new THREE.Vector2(BLOCK.x[0], -BLOCK.z[1]), new THREE.Vector2(BLOCK.x[1], -BLOCK.z[1]), new THREE.Vector2(BLOCK.x[1], -BLOCK.z[0])]));
  const road = new THREE.Mesh(new THREE.ShapeGeometry(shape).rotateX(-Math.PI / 2), makeAsphalt({ plane: true }));
  road.receiveShadow = true;
  group.add(road);
  // the hole's walls (wearing course over base course) and its floor (the sub-base), seen when the plug lifts
  const wear = asphaltMaterial(), baseMat = patch(std(0x6d665c, 0.95), "base"), subMat = patch(std(0x7d776c, 1), "sub");
  const [x0, x1] = BLOCK.x, [z0, z1] = BLOCK.z, D1 = BLOCK.wear, D2 = BLOCK.wear + BLOCK.base;
  for (const [y0, y1, mat] of [[0, -D1, wear], [-D1, -D2, baseMat]]) {
    const h = y0 - y1, yc = (y0 + y1) / 2;
    for (const [w, ry, x, z] of [[z1 - z0, Math.PI / 2, x0, (z0 + z1) / 2], [z1 - z0, -Math.PI / 2, x1, (z0 + z1) / 2], [x1 - x0, 0, (x0 + x1) / 2, z0], [x1 - x0, Math.PI, (x0 + x1) / 2, z1]]) {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h).rotateY(ry).translate(x, yc, z), mat);
      m.receiveShadow = true;
      group.add(m);
    }
  }
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, z1 - z0).rotateX(-Math.PI / 2).translate((x0 + x1) / 2, -D2, (z0 + z1) / 2), subMat);
  floor.receiveShadow = true;
  group.add(floor);

  // the pavements, their kerbs
  const pave = makePavement();
  for (const sx of [1, -1]) for (const sz of [1, -1]) {
    const m = new THREE.Mesh(pavementGeo(sx, sz), pave);
    m.receiveShadow = true; m.castShadow = true;
    group.add(m);
  }

  // the façades
  const C = city();
  const wallM = new THREE.Mesh(C.walls, makeWall());
  wallM.receiveShadow = true;
  const stoneM = new THREE.Mesh(C.stone, patch(std(INK.clone().multiplyScalar(0.5), 0.8), "stone"));
  stoneM.receiveShadow = true;
  const roofM = new THREE.Mesh(C.roofs, patch(std(0x3e4248, 0.45, 0.3), "zinc"));
  const railM = new THREE.Mesh(C.rails, patch(std(0x18191b, 0.45, 0.4, 0, { side: THREE.DoubleSide, alphaHash: true }), "rail", {
    vhead: "attribute float aY; attribute float aU; varying float vY; varying float vU;",
    vert: "vY = aY; vU = aU;",
    head: "varying float vY; varying float vU;",
    color: /* glsl */ `{
      float lodR = max(fwidth(vU), 1e-3);
      float b = abs(fract(vU / 11.0 + 0.5) - 0.5) * 11.0;
      float bars = mix(1.0 - smoothstep(0.9, 0.9 + lodR, b), 0.24, smoothstep(1.0, 3.5, lodR));
      float h = vY * 100.0;
      float rails = max(max(1.0 - smoothstep(4.0, 4.0 + lodR, 100.0 - h), 1.0 - smoothstep(3.0, 3.0 + lodR, h)), 1.0 - smoothstep(2.0, 2.0 + lodR, abs(h - 16.0)));
      diffuseColor.a = max(bars, rails);
    }`,
  }));
  group.add(wallM, stoneM, roofM, railM);

  // the night sky: black overhead, the city's faint glow low on the horizon (the roofs stand against it)
  const skyMat = new THREE.ShaderMaterial({
    uniforms: { uP: U.uPlace, uInk: U.uInk },
    side: THREE.BackSide, depthWrite: false, fog: false,
    vertexShader: "varying vec3 vD; void main() { vD = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
    fragmentShader: /* glsl */ `
      uniform float uP; uniform vec3 uInk; varying vec3 vD;
      void main() {
        float y = vD.y;
        vec3 zen = vec3(0.007, 0.010, 0.016), hor = uInk * vec3(0.12, 0.125, 0.14);
        vec3 c = mix(hor, zen, smoothstep(-0.02, 0.95, y));
        gl_FragColor = vec4(c * clamp(uP, 0.0, 1.0), 1.0);
      }`,
  });
  const sky = new THREE.Mesh(new THREE.SphereGeometry(45000, 32, 16), skyMat);
  sky.renderOrder = -10;
  sky.frustumCulled = false;
  group.add(sky);

  // ── the street lamps: an 8 m mast, its crook, an LED lantern (a lit pane under it, a glare), a real light under each
  const metal = patch(std(0x4d5054, 0.5, 0.4, 0.15), "lampmetal");
  const lampG = [], emitG = [];
  const lampAt = (foot, h = 800, arm = 150) => {
    const [dx, dz] = armDir(foot);
    const P = (a, y) => new THREE.Vector3(foot[0] + dx * a, y, foot[2] + dz * a);
    const th = Math.atan2(-dz, dx);
    lampG.push(new THREE.CylinderGeometry(6, 9.5, h - 80, 14).translate(foot[0], 14 + (h - 80) / 2, foot[2]));
    lampG.push(new THREE.CylinderGeometry(15, 17, 70, 16).translate(foot[0], 14 + 35, foot[2]));
    const curve = new THREE.CubicBezierCurve3(P(0, h - 100), P(0, h - 10), P(arm * 0.4, h + 10), P(arm - 30, h + 2));
    lampG.push(new THREE.TubeGeometry(curve, 16, 4.5, 8, false));
    const lan = lanternOf(foot, h, arm);
    lampG.push(box(74, 11, 32, 2).rotateY(th).translate(lan[0], lan[1] + 4, lan[2]));
    emitG.push(new THREE.PlaneGeometry(58, 24).rotateX(Math.PI / 2).rotateY(th).translate(lan[0], lan[1] - 1.8, lan[2]));
    return lan;
  };
  const emitMat = new THREE.MeshBasicMaterial({ color: LAMP_C.clone().multiplyScalar(2.6), fog: false });
  const glareMat = new THREE.SpriteMaterial({ map: HALO, color: LAMP_C.clone(), blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, fog: false });
  const lights = [], spots = [], glares = [];
  LAMPS.forEach((l, i) => {
    const lan = lampAt(l.foot, l.h);
    const [dx, dz] = armDir(l.foot);
    const spot = new THREE.SpotLight(LAMP_C, LAMP_I, 0, 1.15, 0.75, 2);
    spot.position.set(lan[0], lan[1] - 3, lan[2]);
    spot.target.position.set(lan[0] + dx * 220, 0, lan[2] + dz * 220);
    if (i < 2) {
      spot.castShadow = true;
      spot.shadow.mapSize.setScalar(2048);
      spot.shadow.camera.near = 80; spot.shadow.camera.far = 2600;
      spot.shadow.bias = -0.0006; spot.shadow.normalBias = 0.6;
    }
    group.add(spot, spot.target);
    lights.push(spot); spots.push(spot);
    if (i === 0) A.lamp = anchor(group, lan[0], lan[1], lan[2]);
  });
  for (const f of FAR) lampAt(f);
  for (const f of [...LAMPS.map((l) => l.foot), ...FAR]) {
    const lan = lanternOf(f);
    const s = new THREE.Sprite(glareMat);
    s.position.set(lan[0], lan[1] - 8, lan[2]);
    s.scale.setScalar(150);
    glares.push(s);
    group.add(s);
  }
  const lampM = new THREE.Mesh(mergeGeometries(lampG.map((q) => (q.index ? q.toNonIndexed() : q))), metal);
  lampM.castShadow = true; lampM.receiveShadow = true;
  group.add(lampM, new THREE.Mesh(mergeGeometries(emitG), emitMat));

  // ── the traffic lights: four masts; the hero (yours) and its repeater driven by `go`, the others red
  const housingMat = () => patch(std(0x26282a, 0.55, 0.3, 0.25), "housing");
  const visorMat = patch(std(0x1c1d1f, 0.6, 0.2, 0.2, { side: THREE.DoubleSide }), "visor");
  const mastMat = patch(std(0x3b3e42, 0.5, 0.4, 0.2), "mast");
  const plateBlack = patch(std(0x0b0b0c, 0.7, 0, 0.15), "plate");
  const plateRim = patch(std(INK.clone().multiplyScalar(0.8), 0.5, 0, 0.1), "plateRim");
  const hero = { red: [], green: [], redHalo: [], greenHalo: [] };
  const otherRed = [];
  // the visor: a hood over the top half, full length on top, tapering to a lip on the sides (no notch across the lens)
  const visorGeo = (r, len) => {
    const geo = new THREE.CylinderGeometry(r, r, len, 24, 1, true, Math.PI / 2 - 0.2, Math.PI + 0.4).rotateX(Math.PI / 2).translate(0, 0, len / 2);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) if (pos.getZ(i) > len / 2) pos.setZ(i, len * (0.12 + 0.88 * clamp01(pos.getY(i) / r) ** 0.8));
    geo.computeVertexNormals();
    return geo;
  };
  function signalHead(g, y, z, scale, isHero, haloSize) {
    const w = HEAD.w * scale, h = HEAD.h * scale, d = HEAD.d * scale, lr = (HEAD.lens / 2) * scale, sp = 30 * scale;
    const hm = housingMat();
    const body = new THREE.Mesh(box(w, h, d, 2 * scale), hm);
    body.position.set(0, y, z + d / 2);
    body.castShadow = true; body.receiveShadow = true;
    g.add(body);
    if (scale > 0.6) {
      const rim = new THREE.Mesh(box(w + 26, h + 30, 1.6, 0.6), plateRim);
      rim.position.set(0, y, z - 1.2);
      const plate = new THREE.Mesh(box(w + 20, h + 24, 2, 0.6), plateBlack);
      plate.position.set(0, y, z - 0.6);
      g.add(rim, plate);
    }
    const lensGeo = new THREE.CircleGeometry(lr, 40);
    for (const [k, hue] of [[1, SIG], [0, null], [-1, VEI]]) {
      const ly = y + k * sp, lz = z + d + 0.4;
      const lens = new THREE.Mesh(lensGeo, lensMat(hue ?? new THREE.Color(0x2a2620)));
      lens.position.set(0, ly, lz);
      const visor = new THREE.Mesh(visorGeo(lr + 2 * scale, HEAD.visor * scale), visorMat);
      visor.position.set(0, ly, lz - 0.3);
      visor.castShadow = true;
      g.add(lens, visor);
      if (!hue) continue;
      const halo = new THREE.Mesh(new THREE.PlaneGeometry(haloSize, haloSize), haloMat(hue));
      halo.position.set(0, ly, lz + 1.5);
      g.add(halo);
      if (isHero) { (k > 0 ? hero.red : hero.green).push(lens); (k > 0 ? hero.redHalo : hero.greenHalo).push(halo); }
      else if (k > 0) { lens.material.uniforms.uOn.value = 1; otherRed.push(halo); }
      else halo.visible = false;
    }
  }
  for (const m of MASTS) {
    const isHero = m.id === "hero";
    const g = new THREE.Group();
    g.position.set(m.foot[0], 0, m.foot[2]);
    g.rotation.y = (m.yaw * Math.PI) / 180;
    const top = m.head[1] + HEAD.h / 2 + 12;
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(5.5, 6.5, top - 14, 18), mastMat);
    pole.position.y = 14 + (top - 14) / 2;
    const cap = new THREE.Mesh(new THREE.SphereGeometry(6, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), mastMat);
    cap.position.y = top;
    const foot = new THREE.Mesh(new THREE.CylinderGeometry(9, 10, 30, 18), mastMat);
    foot.position.y = 14 + 15;
    pole.castShadow = foot.castShadow = true;
    g.add(pole, cap, foot);
    // the head on its brackets, collars round the mast
    for (const dy of [-38, 38]) {
      const collar = new THREE.Mesh(new THREE.CylinderGeometry(7.2, 7.2, 6, 18), mastMat);
      collar.position.y = m.head[1] + dy;
      const arm = new THREE.Mesh(box(7, 5, 12, 1), mastMat);
      arm.position.set(0, m.head[1] + dy, 6);
      g.add(collar, arm);
    }
    signalHead(g, m.head[1], 12, 1, isHero, isHero ? 64 : 96);
    // the repeater at eye height, for whoever is stopped at the line
    const ry = m.repeater ? m.repeater[1] : 135;
    const rc = new THREE.Mesh(new THREE.CylinderGeometry(7, 7, 5, 18), mastMat);
    rc.position.y = ry;
    g.add(rc);
    signalHead(g, ry, 7, 0.36, isHero, 26);
    if (isHero) {
      A.head = anchor(g, 0, m.head[1], 12 + HEAD.d);
      A.red = anchor(g, 0, m.head[1] + 30, 12 + HEAD.d + 1);
      A.green = anchor(g, 0, m.head[1] - 30, 12 + HEAD.d + 1);
      A.repeater = anchor(g, 0, ry, 7 + HEAD.d * 0.36);
      A.mast = anchor(g, 0, 200, 0);
    }
    group.add(g);
  }
  // the hero head's light, thrown forward and down: a pool on the asphalt before the line, and on the car's bonnet
  const heroLens = [MASTS[0].head[0], MASTS[0].head[1], MASTS[0].head[2] + 12 + HEAD.d];
  const headSpot = new THREE.SpotLight(SIG, 0, 0, 0.95, 1, 2);
  headSpot.position.set(heroLens[0] - 4, heroLens[1] + 8, heroLens[2] + 14);
  headSpot.target.position.set(heroLens[0] - 160, 0, heroLens[2] + 330);
  group.add(headSpot, headSpot.target);
  lights.push(headSpot);

  // ── the DIG corridors in X-ray: glass blocks of road and pavement, their cut edges
  const digMeshes = [], digEdges = [];
  DIG.forEach(([ax0, ax1, az0, az1], i) => {
    const top = i === 0 ? 0 : ROAD.kerbH, bot = -80;
    const geo = new THREE.BoxGeometry(ax1 - ax0, top - bot, az1 - az0).translate((ax0 + ax1) / 2, (top + bot) / 2, (az0 + az1) / 2);
    const gm = new THREE.Mesh(geo, glass(BRAND.ink, { base: 0.004, rim: 0.22, edge: 0.45, through: 0.25 }));
    asShell(gm, 20);
    const e = edgesOf(geo, { color: BRAND.ink, width: 2, opacity: 0.8 });
    gm.visible = e.visible = false;
    digMeshes.push(gm); digEdges.push(e);
    group.add(gm, e);
  });

  A.line = anchor(group, 0, 0, -25);
  A.rect = anchor(group, LOOP.centre[0], 0, LOOP.centre[2]);
  A.corner = anchor(group, CABINET.pos[0], CABINET.pos[1], CABINET.pos[2]);
  A.junction = anchor(group, C0[0], 0, JUNCTION.z);

  const EMIT = LAMP_C.clone().multiplyScalar(2.6);
  return {
    group, A, lights,
    update(S) {
      const place = clamp01(S.place ?? 1), go = clamp01(S.go ?? 0);
      const digK = sstep(0.7, 1, S.dig ?? 0);
      U.uPlace.value = place;
      U.uDig.value = digK;
      U.uLampI.value = LAMP_I * place;
      for (const s of spots) s.intensity = LAMP_I * place;
      emitMat.color.copy(EMIT).multiplyScalar(place);
      glareMat.color.copy(LAMP_C).multiplyScalar(0.42 * place);
      glareMat.visible = place > 0.02;
      // the hero head: red → green (LEDs switch; a tenth of the `go` range to cross)
      const rOn = clamp01((0.55 - go) / 0.1), gOn = clamp01((go - 0.45) / 0.1);
      for (const l of hero.red) l.material.uniforms.uOn.value = rOn;
      for (const l of hero.green) l.material.uniforms.uOn.value = gOn;
      for (const h of hero.redHalo) { h.material.color.copy(h.material.userData.hue).multiplyScalar(0.6 * rOn); h.visible = rOn > 0.01; }
      for (const h of hero.greenHalo) { h.material.color.copy(h.material.userData.hue).multiplyScalar(0.38 * gOn); h.visible = gOn > 0.01; }
      for (const h of otherRed) h.material.color.copy(h.material.userData.hue).multiplyScalar(0.85 * (0.25 + 0.75 * place));
      headSpot.color.copy(gOn > rOn ? VEI : SIG);
      headSpot.intensity = HEAD_I * Math.max(rOn, gOn) * (0.35 + 0.65 * place);
      // X-ray corridors
      for (let i = 0; i < digMeshes.length; i++) {
        digMeshes[i].visible = digEdges[i].visible = digK > 0.002;
        digMeshes[i].material.uniforms.uAmount.value = digK;
        digEdges[i].material.opacity = 0.8 * digK;
      }
      // the stage's key: a faint moon at night; the light the plug stands in when the place has sunk
      LIGHT.key = 0.3 + 1.9 * (1 - place);
      LIGHT.hemi = 0.3 + 0.2 * (1 - place);
      LIGHT.fill = 0.1 + 0.25 * (1 - place);
    },
  };
}
