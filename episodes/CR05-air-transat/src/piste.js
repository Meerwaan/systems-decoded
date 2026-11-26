// CR05 — Air Transat 236 : THE PLANE'S WORLD (piste.js) — docs/CR05-decors.md § piste.js, journal docs/journal/CR05-piste.md.
// A MODEL AT THE SCALE OF THE SUBJECT, in the noir chaud (kit/lib/reconstitution.js): clay maquettes, amber lights, never X-ray glass.
// From 023/avion.js (the 023 does not move): the sea read by its crests at infinity (anchored on the island, it slides with `ahead`
// and turns with the 360°), the dome, the island and its runway; from 023/habillage.js (copied here: stars, cloud deck, villages).
//   · THE ATLANTIC (site 2): the sea, brown-black, its crests barely amber; Terceira as a TERRACED CLAY MAQUETTE (each terrace a
//     contour line, its edge a fine light line), three hills off the runway, Lajes's runway on the top — its lamps amber, breathing
//     slowly (`runway`: the lights the crew asked for), the threshold bar, the approach lights —, a few hangars and the tower; the
//     island's light (A.light) where the glide line ends; the crash tenders (`trucks`) driving in, amber beacons turning.
//   · TORONTO (site 1): a plain of city lights (a grid of streets turned to the runway, two highways, downtown and the lake's dark
//     shore), the glow the streets spill on the ground, the takeoff runway under the wheels, the airfield dark around it.
//   · THE AMBER LINES (screen-wide ribbons, never under 3.6 px, a brighter head where they are being drawn): `glide` the glide
//     line from the nose to the island's light · `route` the line « vers Lisbonne » (0 → 0.2 drawn) that pales while the line
//     « vers les Açores » bends right, −z (0.2 → 1) · the 360°'s loop, on the sea under the plane's track, drawn with `orbit`.
//   · THE SLIDES (`slides`), on the plane's four LEFT doors (plan.js DOORS): they unfurl and swell down to the runway; light clay.
//
//   buildPiste({ plane }) → { group, A, update(S, place, time, px) }
//   plane   the plane's group (avion.js): the slides hang from its left doors, in the plane's frame
//   group   the world, in the plane's frame: world.js shows it in CIEL; its sites are toggled inside by S.site (0 studio: all
//           hidden but the slides · 1 Toronto · 2 the Atlantic and Terceira)
//   place   world.js placeOf(S): { ground, threshold, yaw, x, z } — the world turned by yaw about +y and moved by (x, 0, z); inside,
//           the ground (the runway's surface) at y = ground, the threshold at x = threshold
//   A       anchors (inside the moving world: re-read them with getWorldPosition every frame): island (Terceira's hills, off the
//           runway) · threshold (piste 33's) · runway (its middle) · light (the island's light the glide line ends on) · loop (the
//           360° loop's centre, on the sea) · toronto (the takeoff runway) · truck (the first tender's roof) · slide (the forward
//           slide's foot) — and: sea (a point on the sea, ahead-left) · lisbon / azores (the two route lines' far ends) · city
//           (Toronto's downtown) · tower (Lajes's tower)
//   S       world.js FIRST; read here: site alt ahead orbit dawn glide route runway trucks slides pitch — and `time` (the runway's
//           breathing, the beacons)
// Not one length, not one figure is written on any of it (`sources`: the image reconstitutes). Everything depends on S and time;
// update() allocates nothing (it runs sixteen times per frame).
import * as THREE from "three";
import { LineSegments2 } from "three/addons/lines/LineSegments2.js";
import { LineSegmentsGeometry } from "three/addons/lines/LineSegmentsGeometry.js";
import { rng } from "@kit/rng.js";
import { clay, clayEdges, RECON } from "@kit/reconstitution.js";
import { box, cyl, plate, lineMat } from "@kit/build3d.js";
import { ISLAND, ALT, TORONTO, LOOP, TRUCKS, DOORS, FUSE, GEAR } from "./plan.js";
import { dressAvion, isleR, ISLE_Z, ISLE_GLSL, WARM } from "./habillage.js";

const DEG = Math.PI / 180;
const clamp01 = (x) => Math.min(1, Math.max(0, x));
const smooth = (a, b, x) => {
  const u = clamp01((x - a) / (b - a));
  return u * u * (3 - 2 * u);
};
const lerp = (a, b, u) => a + (b - a) * u;
const AMBER = new THREE.Color(RECON.ambre);
const PAPER = new THREE.Color(RECON.papier);
const L = ISLAND.len;
const H = ISLAND.h;
const R = ISLAND.r;
const RWY_W = ISLAND.w;
const LIGHT_Y = 170; // the island's light, over the threshold's middle
const NOSE = FUSE.nose - 140; // where the amber lines leave the plane: just ahead of its nose
const LINE_Y = -60;
const ROUTE = { lisbon: 64000, p1: 21000, p2: [24000, 42000] }; // the straight line's length; the bend's Bézier (ahead, then right)
const ALT_OF = (ground) => Math.max(0, ((-(FUSE.r + GEAR.h) - ground) * ALT.cruise) / ALT.depth);

/* ───────────────────────────────────────────────────────────── materials */

/** An amber line drawn across the screen: ≥ `minPx` half-wide however far, a bright head where it is being drawn (uDraw). */
function ribbonMat({ color = AMBER, k = 1.2, width = 55, minPx = 1.8, head = 1.1, ghost = 0 } = {}) {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    uniforms: {
      uColor: { value: color.clone().multiplyScalar(k) }, uAmount: { value: 1 }, uDraw: { value: 1 }, uWidth: { value: width },
      uMinPx: { value: minPx }, uPx: { value: 3000 }, uHead: { value: head }, uLen: { value: 1 }, uGhost: { value: ghost },
    },
    vertexShader: /* glsl */ `
      uniform float uWidth, uMinPx, uPx; attribute float aU; attribute float aSide; attribute vec3 aTan;
      varying float vU; varying float vSide;
      void main() {
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vec3 t = mat3(modelViewMatrix) * aTan;
        vec3 sd = cross(t, mv.xyz);
        float l = length(sd);
        sd = l > 1e-6 ? sd / l : vec3(0.0, 1.0, 0.0);
        float dist = max(-mv.z, 1.0);
        mv.xyz += sd * aSide * max(uWidth, uMinPx * dist / max(uPx, 1.0));
        vU = aU; vSide = aSide;
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor; uniform float uAmount, uDraw, uHead, uLen, uGhost; varying float vU; varying float vSide;
      void main() {
        float behind = uDraw - vU;
        float ghost = behind < 0.0 ? uGhost : 1.0; // what is still to be drawn: nothing, or a faint ghost of the path (the loop)
        if (ghost < 0.003 || uAmount < 0.003) discard;
        float s = clamp(abs(vSide), 0.0, 1.0);
        float core = 1.0 - smoothstep(0.32, 0.62, s);
        float halo = (1.0 - s) * (1.0 - s) * 0.3;
        float head = behind < 0.0 ? 0.0 : uHead * exp(-behind * uLen / 2600.0) * (1.0 - smoothstep(0.985, 1.0, uDraw));
        gl_FragColor = vec4(uColor * (core + halo) * (1.0 + 1.3 * head) * uAmount * ghost, 1.0);
      }`,
  });
}
/** A ribbon of `n` points along a path: its buffers, written by trace() (once, or every frame for the glide: no allocation). */
function ribbon(n, mat) {
  const pos = new Float32Array(n * 6);
  const tan = new Float32Array(n * 6);
  const u = new Float32Array(n * 2);
  const side = new Float32Array(n * 2);
  const idx = [];
  for (let i = 0; i < n; i++) {
    side[2 * i] = -1;
    side[2 * i + 1] = 1;
    if (i < n - 1) idx.push(2 * i, 2 * i + 1, 2 * i + 2, 2 * i + 1, 2 * i + 3, 2 * i + 2);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  geo.setAttribute("aTan", new THREE.BufferAttribute(tan, 3));
  geo.setAttribute("aU", new THREE.BufferAttribute(u, 1));
  geo.setAttribute("aSide", new THREE.BufferAttribute(side, 1));
  geo.setIndex(idx);
  const mesh = new THREE.Mesh(geo, mat);
  mesh.frustumCulled = false;
  mesh.renderOrder = 9;
  return { mesh, geo, mat, n, pos, tan, u, len: 1 };
}
const P0 = new THREE.Vector3();
const P1 = new THREE.Vector3();
/** Writes the path f(t, out) into the ribbon: positions, tangents (by finite differences), the length run along it (0 … 1). */
function trace(rb, f) {
  const { n, pos, tan, u } = rb;
  let len = 0;
  for (let i = 0; i < n; i++) {
    f(i / (n - 1), P1);
    if (i) len += P1.distanceTo(P0);
    for (let s = 0; s < 2; s++) {
      pos[6 * i + 3 * s] = P1.x;
      pos[6 * i + 3 * s + 1] = P1.y;
      pos[6 * i + 3 * s + 2] = P1.z;
      u[2 * i + s] = len;
    }
    P0.copy(P1);
  }
  for (let i = 0; i < n; i++) {
    const a = Math.max(0, i - 1);
    const b = Math.min(n - 1, i + 1);
    let tx = pos[6 * b] - pos[6 * a];
    let ty = pos[6 * b + 1] - pos[6 * a + 1];
    let tz = pos[6 * b + 2] - pos[6 * a + 2];
    const l = Math.hypot(tx, ty, tz) || 1;
    tx /= l;
    ty /= l;
    tz /= l;
    for (let s = 0; s < 2; s++) {
      tan[6 * i + 3 * s] = tx;
      tan[6 * i + 3 * s + 1] = ty;
      tan[6 * i + 3 * s + 2] = tz;
      u[2 * i + s] /= Math.max(len, 1);
    }
  }
  rb.len = Math.max(len, 1);
  rb.mat.uniforms.uLen.value = rb.len;
  rb.geo.attributes.position.needsUpdate = true;
  rb.geo.attributes.aTan.needsUpdate = true;
  rb.geo.attributes.aU.needsUpdate = true;
}

/** Runway lamps: never smaller than three pixels (from the far sea the island is a line of points), a soft disc. */
const lampMat = (color = AMBER) =>
  new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: { uColor: { value: color.clone() }, uAmount: { value: 0 }, uScale: { value: 2000 } },
    vertexShader: /* glsl */ `
      uniform float uScale; attribute float aK; varying float vK;
      void main() {
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        gl_Position = projectionMatrix * mv;
        gl_PointSize = clamp(uScale * 60.0 / max(-mv.z, 1.0), 3.0, 15.0);
        vK = aK;
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor; uniform float uAmount; varying float vK;
      void main() {
        if (uAmount < 0.003) discard;
        vec2 q = gl_PointCoord * 2.0 - 1.0;
        float r = dot(q, q);
        if (r > 1.0) discard;
        gl_FragColor = vec4(uColor * exp(-r * 3.2) * vK * uAmount, 1.0);
      }`,
  });

/** A light seen from afar: a bright heart and a long soft tail (sized in pixels), turning beacons by aPhase (< 0: steady). */
function glowMat({ color = AMBER, size = 120, min = 6, max = 44, rate = 4.7, near = 0 } = {}) {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uColor: { value: color.clone() }, uAmount: { value: 0 }, uPx: { value: 3000 }, uSize: { value: size }, uMin: { value: min },
      uMax: { value: max }, uTime: { value: 0 }, uRate: { value: rate }, uNear: { value: near },
    },
    vertexShader: /* glsl */ `
      uniform float uPx, uSize, uMin, uMax, uTime, uRate, uNear; attribute float aPhase; varying float vA;
      void main() {
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        gl_Position = projectionMatrix * mv;
        float dist = max(-mv.z, 1.0);
        gl_PointSize = clamp(uSize * uPx / dist, uMin, uMax);
        float turn = 0.5 + 0.5 * cos(uTime * uRate + aPhase);
        float beat = aPhase < -0.5 ? 1.0 : 0.3 + 0.7 * turn * turn * turn;
        vA = beat * smoothstep(uNear * 0.4, uNear + 1.0, dist);
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor; uniform float uAmount; varying float vA;
      void main() {
        vec2 q = gl_PointCoord * 2.0 - 1.0;
        float r2 = dot(q, q);
        if (r2 > 1.0 || uAmount < 0.003) discard;
        float a = exp(-r2 * 14.0) * 1.2 + 0.28 * exp(-r2 * 3.0) * (1.0 - r2);
        gl_FragColor = vec4(uColor * a * vA * uAmount, 1.0);
      }`,
  });
}

/** City lights: a point per lamp, sized by the distance between `min` and `max` pixels, amber or white (aCol), faded far away. */
function cityMat() {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uAmber: { value: AMBER.clone().multiplyScalar(1.15) }, uWhite: { value: PAPER.clone().multiplyScalar(0.9) }, uAmount: { value: 1 },
      uPx: { value: 3000 }, uFade: { value: 95000 },
    },
    vertexShader: /* glsl */ `
      uniform float uPx, uFade; attribute float aK; attribute float aCol; varying float vA; varying float vC;
      void main() {
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        gl_Position = projectionMatrix * mv;
        float dist = max(-mv.z, 1.0);
        gl_PointSize = clamp(70.0 * uPx / dist, 2.4, 7.0);
        vA = aK * exp(-dist / uFade);
        vC = aCol;
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uAmber, uWhite; uniform float uAmount; varying float vA; varying float vC;
      void main() {
        vec2 q = gl_PointCoord * 2.0 - 1.0;
        float r2 = dot(q, q);
        if (r2 > 1.0) discard;
        float a = exp(-r2 * 5.0) + 0.2 * (1.0 - r2);
        gl_FragColor = vec4(mix(uAmber, uWhite, vC) * a * vA * uAmount, 1.0);
      }`,
  });
}

// Toronto's light density (the same law in JS for the lamps and in GLSL for the glow they spill on the ground)
const DOWNTOWN = [-34000, -19000];
const shoreZ = (x) => -37000 + 5000 * Math.sin(x / 17000 + 0.5); // Lake Ontario's shore: no light south of it (−z)
function density(x, z) {
  let d = 0.62 + 0.28 * Math.sin(x / 8300 + 1.3) * Math.sin(z / 6100 + 0.4) + 0.18 * Math.sin(x / 2900 - z / 4100 + 2.0);
  d += 0.6 * Math.exp(-((x - DOWNTOWN[0]) ** 2 + (z - DOWNTOWN[1]) ** 2) / 16000 ** 2);
  d *= smooth(-1500, 1500, z - shoreZ(x));
  // the airfield: dark round the takeoff runway
  const field = (1 - smooth(2700, 4300, Math.abs(z))) * (1 - smooth(0, 2000, Math.max(1500 - x, x - 16500)));
  return Math.max(0, d * (1 - field));
}
const DENSITY_GLSL = /* glsl */ `
  float dens(vec2 p) {
    float d = 0.62 + 0.28 * sin(p.x / 8300.0 + 1.3) * sin(p.y / 6100.0 + 0.4) + 0.18 * sin(p.x / 2900.0 - p.y / 4100.0 + 2.0);
    vec2 q = p - vec2(${DOWNTOWN[0].toFixed(1)}, ${DOWNTOWN[1].toFixed(1)});
    d += 0.6 * exp(-dot(q, q) / ${(16000 ** 2).toFixed(1)});
    d *= smoothstep(-1500.0, 1500.0, p.y - (-37000.0 + 5000.0 * sin(p.x / 17000.0 + 0.5)));
    float field = (1.0 - smoothstep(2700.0, 4300.0, abs(p.y))) * (1.0 - smoothstep(0.0, 2000.0, max(1500.0 - p.x, p.x - 16500.0)));
    return max(0.0, d * (1.0 - field));
  }`;
/** Toronto's ground: warm black, and the glow its streets spill on it (it writes depth: the dome's sea never shows under the city). */
function cityGroundMat() {
  return new THREE.ShaderMaterial({
    uniforms: { uAmber: { value: AMBER.clone() }, uAmount: { value: 1 }, uR: { value: TORONTO.r } },
    vertexShader: /* glsl */ `
      varying vec2 vP; varying float vD;
      void main() {
        vP = position.xz;
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vD = -mv.z;
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uAmber; uniform float uAmount, uR; varying vec2 vP; varying float vD;
      ${DENSITY_GLSL}
      void main() {
        float e = length(vP) / uR;
        float fade = (1.0 - smoothstep(0.72, 1.05, e)) * exp(-max(vD, 0.0) / 110000.0);
        vec3 c = vec3(0.0032, 0.0019, 0.0013) + uAmber * (0.045 * dens(vP)) * fade;
        gl_FragColor = vec4(c * uAmount, 1.0);
      }`,
  });
}

/* ─────────── the sea and the sky: the 023's dome, in the noir chaud, turning with the world (the 360°) ───────────
   Drawn at infinity, after everything: the sea is where each ray of the eye meets the plane `uSeaY` — the swell as broken crests in
   four sizes, each leaving before its lines get too close to draw (never a grey slab toward the horizon), anchored on the island
   (`uIsle`, `uYaw`): it slides when the world comes to the plane and turns with it; a thin surf where the sea meets the island. The
   sky: warm black, a thin horizon, three strata of cloud; ahead (−x, in the world) the first light, a low amber band (`uDawn`).
   Toronto (`uSea` 0, `uCity` 1): no sea, the city's glow low all round the horizon. */
const backdropMat = () =>
  new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.BackSide,
    uniforms: {
      uWarm: { value: WARM.clone() }, uAmber: { value: AMBER.clone() }, uAmount: { value: 1 }, uSeaY: { value: -32000 },
      uIsle: { value: new THREE.Vector2(-93000, 0) }, uYaw: { value: 0 }, uIsleR: { value: R }, uDawn: { value: 0 },
      uSea: { value: 1 }, uCity: { value: 0 },
    },
    vertexShader: /* glsl */ `
      varying vec3 vDir;
      void main() {
        vDir = position; // the dome follows the eye: the horizon stays level, and stays far
        vec4 p = projectionMatrix * vec4(mat3(viewMatrix) * position * 1000.0, 1.0);
        gl_Position = vec4(p.xy, p.w * 0.99995, p.w);
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uWarm, uAmber; uniform float uAmount, uSeaY, uIsleR, uDawn, uYaw, uSea, uCity; uniform vec2 uIsle;
      varying vec3 vDir;
      ${ISLE_GLSL}
      float crest(vec2 s, float cell) {
        float bend = min(cell, 3000.0) * (0.16 * sin(s.y / (cell * 2.3) + 1.3) + 0.1 * sin(s.y / (cell * 0.9) + s.x / (cell * 3.1)));
        float q = (s.x * 0.45 + s.y + bend) / cell;
        float fw = max(fwidth(q), 1e-5);
        float id = floor(q + 0.5);
        float gap = smoothstep(0.2, 0.65, 0.5 + 0.5 * sin(s.x / (cell * 1.7) + id * 2.399));
        return smoothstep(5.0, 14.0, 1.0 / fw) * gap * (1.0 - smoothstep(0.0, fw * 2.0, abs(fract(q - 0.5) - 0.5)));
      }
      vec2 wave(vec2 s, float ang, float lambda, float slope, float ph) {
        vec2 dir = vec2(cos(ang), sin(ang));
        vec2 across = vec2(-dir.y, dir.x);
        // the crests bend and break: a slow warp across them, and the train swells and fades in patches
        float warp = sin(dot(across, s) / (lambda * 2.3) + ph) * 1.4 + sin(dot(dir, s) / (lambda * 4.1) + ph * 2.0) * 0.9;
        float q = dot(dir, s) * 6.2831853 / lambda + ph + warp;
        float vis = 1.0 - smoothstep(0.25, 0.7, fwidth(q));
        float patchy = 0.35 + 0.65 * smoothstep(-0.6, 0.8, sin(dot(across, s) / (lambda * 1.3) + ph * 3.1) * sin(dot(dir, s) / (lambda * 2.9) - ph));
        return dir * (slope * vis * patchy * cos(q));
      }
      float stratum(vec3 d, float h, float height, float far, float width, float k1, float k2, float phase) {
        float az = atan(d.x, d.z + 1e-6);
        float wisp = smoothstep(0.35, 0.9, 0.5 + 0.5 * sin(az * k1 + phase) * sin(az * k2 + phase * 1.7));
        float x = (d.y - (height - h) / far) / width;
        return exp(-x * x) * wisp;
      }
      void main() {
        vec3 d0 = normalize(vDir);
        float cy = cos(uYaw), sy = sin(uYaw);
        vec3 d = vec3(d0.x * cy - d0.z * sy, d0.y, d0.x * sy + d0.z * cy); // the world's own direction (it turns by uYaw)
        float h = max(cameraPosition.y - uSeaY, 1.0); // the eye above the water
        float below = smoothstep(0.0, 0.0015, -d.y);
        float t = h / max(-d.y, 1e-4);
        vec2 w = cameraPosition.xz + d0.xz * t - uIsle; // where the ray meets the water, from the island's centre
        vec2 s = vec2(w.x * cy - w.y * sy, w.x * sy + w.y * cy); // in the island's own frame
        float swell = max(crest(s, 2800.0) * 0.6, max(crest(s, 11200.0) * 0.8, crest(s, 44800.0)));
        // the swell as a sculpted relief (a clay sea): five trains of waves, each gone before it gets finer than ≈ 6 px, lit by the
        // studio's key (from −x, up, +z) turned into the island's frame
        vec2 g = vec2(0.0);
        g += wave(s, 0.3, 52000.0, 0.15, 0.0);
        g += wave(s, -0.55, 23000.0, 0.22, 1.7);
        g += wave(s, 1.1, 9000.0, 0.2, 4.1);
        g += wave(s, 2.2, 3800.0, 0.13, 2.6);
        g += wave(s, -1.0, 1500.0, 0.09, 5.3);
        vec3 n = normalize(vec3(-g.x, 1.0, -g.y));
        vec3 Lw = normalize(vec3(-1.0, 0.42, 0.62));
        vec3 Ll = vec3(Lw.x * cy - Lw.z * sy, Lw.y, Lw.x * sy + Lw.z * cy);
        float relief = max(dot(n, Ll) - Ll.y + 0.07, 0.0);
        float graze = 0.45 + 0.55 * pow(clamp(1.0 + d.y, 0.0, 1.0), 6.0);
        float far = exp(-t / 1200000.0);
        float th = atan(s.y / ${ISLE_Z.toFixed(2)}, s.x);
        float e = length(vec2(s.x, s.y / ${ISLE_Z.toFixed(2)})) / (uIsleR * isleR(th));
        float fe = max(fwidth(e), 1e-5);
        float surf = (1.0 - smoothstep(0.0, max(0.008, fe * 2.0), abs(e - 1.006))) * 0.6 + 0.16 * exp(-max(e - 1.0, 0.0) * 30.0) * step(1.0, e);
        float azd = atan(d.z, -d.x);
        float sheen = uDawn * exp(-azd * azd / 0.02) * graze * (0.05 + 0.9 * swell) * exp(-max(-d.y, 0.0) / 0.2);
        vec3 col = (uWarm * (0.006 + relief * 0.2 + swell * 0.07 * graze + surf * 0.32) + uAmber * sheen * 0.6) * far * below * uSea;

        float air = 0.04 * exp(-abs(d.y) / 0.0014) + step(0.0, d.y) * 0.012 * exp(-d.y / 0.09);
        float cloud = stratum(d, h, 30000.0, 500000.0, 0.0026, 9.0, 23.0, 0.6) * 0.05
          + stratum(d, h, 90000.0, 900000.0, 0.004, 7.0, 17.0, 2.1) * 0.04
          + stratum(d, h, 220000.0, 1500000.0, 0.006, 5.0, 13.0, 4.0) * 0.03;
        float sky = step(0.0, d.y);
        float band = uDawn * (0.24 * exp(-azd * azd / 0.3) + 0.04) * exp(-max(d.y, 0.0) / 0.02) * smoothstep(-0.003, 0.002, d.y);
        float glow = uCity * 0.09 * exp(-abs(d.y) / 0.035) * (0.65 + 0.35 * sin(atan(d.z, d.x) * 3.0 + 1.0));
        col += uWarm * (air * (1.0 + 1.2 * uDawn) + cloud * sky * (1.0 + 1.2 * uDawn) * (1.0 - 0.6 * uCity)) + uAmber * (band + glow);
        gl_FragColor = vec4(col * uAmount, 1.0);
      }`,
  });

/* ───────────────────────────────────────────────────────────── helpers */

function segs(list, mat, parent) {
  const geo = new LineSegmentsGeometry();
  geo.setPositions(list);
  const l = new LineSegments2(geo, mat);
  l.frustumCulled = false;
  l.renderOrder = 4;
  parent.add(l);
  return l;
}
function points(pos, attrs, mat, parent, order = 8) {
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  for (const [k, v] of Object.entries(attrs)) geo.setAttribute(k, new THREE.Float32BufferAttribute(v, 1));
  const p = new THREE.Points(geo, mat);
  p.frustumCulled = false;
  p.renderOrder = order;
  parent.add(p);
  return p;
}
function anchorAt(parent, x, y, z) {
  const o = new THREE.Object3D();
  o.position.set(x, y, z);
  parent.add(o);
  return o;
}
/** A clay mesh with its fine light edges; it takes the shadows. */
function clayMesh(geo, mat, parent, { pos, rot, edges = 0.34, cast = false } = {}) {
  const m = new THREE.Mesh(geo, mat);
  if (pos) m.position.set(...pos);
  if (rot) m.rotation.set(...rot);
  m.receiveShadow = true;
  m.castShadow = cast;
  if (edges) m.add(clayEdges(geo, { opacity: edges }));
  parent.add(m);
  return m;
}
/** A horizontal slab whose top is at `top`, its outline [x, z] points, down to `bottom` — its corners broken (they catch the key). */
function slab(outline, top, bottom, bevel = 40) {
  const geo = plate(outline.map(([x, z]) => [x, z]), top - bottom, { bevel, round: 1, curveSegments: 1 });
  // plate: z from 0 to depth → turned so that it hangs from y = 0 down to −depth, the outline's second coordinate along +z
  const turn = (g) => g.rotateX(Math.PI / 2).translate(0, top, 0);
  turn(geo);
  // geo.userData.edges is NOT turned again: plate() turns its edges with it (applyMatrix4); turned twice they stood up across the sky (the back views' « code-barres »)
  return geo;
}

/* ───────────────────────────────────────────────────────────── the set */

export function buildPiste({ plane } = {}) {
  const rand = rng(236);
  const group = new THREE.Group(); // turned and moved by place (the 360°)
  const ground = new THREE.Group(); // the ground: y = place.ground
  group.add(ground);
  const A = {};

  /* ── THE ATLANTIC (site 2) ── */
  const ocean = new THREE.Group();
  ground.add(ocean);
  const isle = new THREE.Group(); // its origin: the island's centre, its top at y = 0 (the runway's surface); threshold at x = L/2
  ocean.add(isle);

  // Terceira: a terraced clay maquette — each terrace a contour line (the 023's levels), darker toward the sea
  const NI = 128;
  const ring = (f, cx = 0, cz = 0, rx = R, rz = R * ISLE_Z, shape = isleR) =>
    Array.from({ length: NI }, (_, j) => {
      const th = (2 * Math.PI * j) / NI;
      const r = shape(th) * f;
      return [cx + rx * r * Math.cos(th), cz + rz * r * Math.sin(th)];
    });
  const LEVELS = [[0, 0.84, -0.66], [-0.05 * H, 0.87, -0.8], [-0.3 * H, 0.925, -0.86], [-0.7 * H, 0.975, -0.92], [-H + 60, 1.0, -0.97]];
  const isleMats = [];
  for (const [y, f, tone] of LEVELS) {
    const mat = clay({ tone, rough: 0.85, env: 0.45 });
    mat.color.multiplyScalar(0.42); // the island is the setting, the plane the subject: dark clay, read by its contour lines
    isleMats.push(mat);
    clayMesh(slab(ring(f), y, -H - 60, y === 0 ? 30 : 60), mat, isle, { edges: 0.3 });
  }
  // three hills, off the runway: the western massif (+z), the ridge behind the airfield (−z), a cone by the sea (−z, east)
  const HILLS = [
    { c: [-8000, -5300], r: [3600, 1800], steps: 4, h: 1250, seed: 1.3 },
    { c: [0, -6300], r: [3600, 1400], steps: 3, h: 800, seed: 2.9 },
    { c: [6400, -4600], r: [1300, 900], steps: 3, h: 600, seed: 4.4 },
  ];
  for (const hl of HILLS) {
    const shape = (th) => 1 + 0.1 * Math.sin(3 * th + hl.seed) + 0.06 * Math.sin(5 * th + hl.seed * 2.1) + 0.03 * Math.sin(8 * th + hl.seed * 0.7);
    for (let k = 0; k < hl.steps; k++) {
      const f = 1 - (k / hl.steps) * 0.78;
      const top = ((k + 1) / hl.steps) * hl.h;
      const mat = clay({ tone: -0.7 + 0.12 * k, rough: 0.85, env: 0.45 });
      mat.color.multiplyScalar(0.58);
      isleMats.push(mat);
      clayMesh(slab(ring(f, hl.c[0], hl.c[1], hl.r[0], hl.r[1], shape), top, -20, 40), mat, isle, { edges: 0.28 });
    }
  }
  A.island = anchorAt(isle, HILLS[0].c[0], HILLS[0].h + 150, HILLS[0].c[1]);

  // Lajes's runway: a dark clay strip on the top (it takes the gear's shadows), its paint, its lamps
  const rwMat = clay({ tone: -1, rough: 0.95, env: 0.3 });
  rwMat.color.multiplyScalar(0.5);
  clayMesh(box(L, 8, RWY_W, 3), rwMat, isle, { pos: [0, 0, 0], edges: 0 });
  const paint = [];
  const run = (a, b) => paint.push(...a, ...b);
  run([L / 2, 5, RWY_W / 2 - 60], [-L / 2, 5, RWY_W / 2 - 60]);
  run([L / 2, 5, -RWY_W / 2 + 60], [-L / 2, 5, -RWY_W / 2 + 60]);
  for (const x of [L / 2 - 30, -L / 2 + 30]) run([x, 5, RWY_W / 2 - 60], [x, 5, -RWY_W / 2 + 60]);
  for (let x = L / 2 - 2600; x > -L / 2 + 1500; x -= 3000) run([x, 5, 0], [x - 1500, 5, 0]);
  for (let k = -3; k <= 3; k++) if (k) run([L / 2 - 250, 5, (k * RWY_W) / 8.5], [L / 2 - 1700, 5, (k * RWY_W) / 8.5]); // the keys at the threshold
  for (const z of [-1, 1]) run([L / 2 - 4200, 5, z * 900], [L / 2 - 5600, 5, z * 900]); // the aiming points
  const paintMat = lineMat(RECON.papier, 2, { opacity: 0.34, fog: true });
  segs(paint, paintMat, isle);
  // the lamps: the edges, the threshold bar, the far end, the approach lights out over the top's edge
  const lamps = { pos: [], k: [] };
  const lamp = (x, z, k = 1, y = 14) => {
    lamps.pos.push(x, y, z);
    lamps.k.push(k);
  };
  for (let x = L / 2; x >= -L / 2; x -= 1300) {
    lamp(x, RWY_W / 2 + 70);
    lamp(x, -RWY_W / 2 - 70);
  }
  for (let j = -6; j <= 6; j++) {
    lamp(L / 2 + 50, (j * RWY_W) / 12, 1.6); // the threshold bar
    lamp(-L / 2 - 50, (j * RWY_W) / 12, 0.8);
  }
  for (let i = 1; i <= 5; i++) for (const z of [-300, 0, 300]) lamp(L / 2 + i * 380, z, 1.25);
  for (let j = -4; j <= 4; j++) if (j) lamp(L / 2 + 1150, j * 360, 1.1); // the approach crossbar
  const lampsMat = lampMat(AMBER);
  points(lamps.pos, { aK: lamps.k }, lampsMat, isle);
  A.threshold = anchorAt(isle, L / 2, 0, 0);
  A.runway = anchorAt(isle, 0, 0, 0);
  A.light = anchorAt(isle, L / 2, LIGHT_Y, 0);
  // the island's light: where the glide line ends — a heart and a tail, gone when the eye comes close
  const beaconMat = glowMat({ size: 160, min: 7, max: 46, near: 9000 });
  points([L / 2, LIGHT_Y, 0], { aPhase: [-1] }, beaconMat, isle, 10);

  // the base: a few hangars and the tower, behind the airfield (−z), lighter clay — they give the stopped plane its scale
  const hangarMat = clay({ tone: -0.42, rough: 0.8 });
  const roofMat = clay({ tone: -0.62, rough: 0.8 });
  hangarMat.color.multiplyScalar(0.75);
  roofMat.color.multiplyScalar(0.7);
  for (const [x, w, d, h] of [[1800, 2600, 1500, 1050], [-1400, 2100, 1300, 900], [-4300, 1700, 1200, 800]]) {
    const z = -RWY_W / 2 - 700 - d / 2;
    clayMesh(box(w, h, d, 30), hangarMat, isle, { pos: [x, h / 2, z], edges: 0.32 });
    clayMesh(box(w * 1.02, 60, d * 1.04, 20), roofMat, isle, { pos: [x, h + 20, z], edges: 0.25 });
  }
  const tower = new THREE.Group();
  tower.position.set(-2900, 0, -RWY_W / 2 - 1300);
  isle.add(tower);
  clayMesh(cyl(170, 1500, 20, 24), hangarMat, tower, { pos: [0, 750, 0], edges: 0.3 });
  clayMesh(cyl(330, 260, 30, 8, 380), roofMat, tower, { pos: [0, 1630, 0], edges: 0.32 });
  A.tower = anchorAt(tower, 0, 1800, 0);

  // the crash tenders: four airport fire engines in clay (cab, body, roof monitor, three axles), amber beacons turning
  const truck = new THREE.Group();
  {
    const body = clay({ tone: 0.22, rough: 0.55 });
    const dark = clay({ tone: -1, rough: 0.4 });
    const wheel = clay({ tone: -0.9, rough: 0.9 });
    const metal = clay({ tone: 0.45, rough: 0.5 });
    clayMesh(box(300, 230, 300, 18), body, truck, { pos: [-445, 205, 0], cast: true });
    clayMesh(box(16, 92, 262, 5), dark, truck, { pos: [-596, 262, 0], edges: 0 });
    clayMesh(box(150, 78, 306, 5), dark, truck, { pos: [-470, 262, 0], edges: 0 });
    clayMesh(box(870, 255, 300, 18), body, truck, { pos: [140, 222, 0], cast: true });
    clayMesh(box(880, 34, 306, 6), clay({ tone: -0.55 }), truck, { pos: [140, 112, 0], edges: 0 });
    for (const x of [-120, 180, 480]) clayMesh(box(4, 190, 304, 1), clay({ tone: -0.2 }), truck, { pos: [x, 230, 0], edges: 0 });
    clayMesh(box(34, 52, 292, 8), dark, truck, { pos: [-610, 122, 0], edges: 0 });
    clayMesh(cyl(30, 38, 6, 20), metal, truck, { pos: [-430, 339, 0], edges: 0.3 });
    clayMesh(box(150, 20, 20, 5), metal, truck, { pos: [-505, 360, 0], rot: [0, 0, 0.12], edges: 0.3 });
    clayMesh(box(54, 16, 210, 5), dark, truck, { pos: [-560, 328, 0], edges: 0 });
    const tyre = cyl(62, 46, 8, 24).rotateX(Math.PI / 2);
    for (const x of [-430, 180, 420]) for (const z of [-150, 150]) clayMesh(tyre, wheel, truck, { pos: [x, 62, z], edges: 0 });
  }
  const trucks = [];
  const beacons = { pos: [], phase: [] };
  const truckGroup = new THREE.Group();
  ocean.add(truckGroup);
  for (const [i, [x, z]] of TRUCKS.at.entries()) {
    const t = truck.clone();
    // nose toward the fuselage (front = −x of its own frame)
    const tx = 0.55 * x - 500;
    const dx = tx - x;
    const dz = -z;
    const l = Math.hypot(dx, dz) || 1;
    t.rotation.y = Math.atan2(dz / l, -dx / l);
    truckGroup.add(t);
    trucks.push({ obj: t, x, z, ux: dx / l, uz: dz / l });
    for (const bz of [-95, 95]) {
      beacons.pos.push(-560, 342, bz);
      beacons.phase.push(i * 1.7 + (bz > 0 ? Math.PI : 0));
    }
  }
  // the beacons ride in each truck's frame: one Points per truck, sharing one material
  const beaconsMat = glowMat({ size: 26, min: 4, max: 30, rate: 4.7 }); // max 18 → 30: the beacons read at 270 px (acte3 retouch)
  trucks.forEach((tr, i) => points(beacons.pos.slice(6 * i, 6 * i + 6), { aPhase: beacons.phase.slice(2 * i, 2 * i + 2) }, beaconsMat, tr.obj, 11));
  A.truck = anchorAt(trucks[0].obj, -100, 420, 0);
  A.sea = anchorAt(ocean, -9000, -H, 9000);

  // the 360°'s loop: on the sea under the plane's track (centre LOOP.r to its left, +z), drawn with `orbit` (world.js placeOf)
  const loop = ribbon(180, ribbonMat({ width: 70, minPx: 1.9, k: 1.1, ghost: 0.2 })); // the whole turn faint, the flown part bright
  trace(loop, (t, v) => {
    const f = 2 * Math.PI * t;
    v.set(-LOOP.r * Math.sin(f), -H + 12, LOOP.r - LOOP.r * Math.cos(f));
  });
  ocean.add(loop.mesh);
  A.loop = anchorAt(ocean, 0, -H, LOOP.r);

  /* ── TORONTO (site 1): a plain of city lights, the takeoff runway under the wheels ── */
  const city = new THREE.Group();
  ground.add(city);
  const cityLights = cityMat();
  {
    const disc = new THREE.Mesh(new THREE.CircleGeometry(TORONTO.r * 1.3, 96).rotateX(-Math.PI / 2), cityGroundMat());
    disc.position.y = -6;
    disc.frustumCulled = false;
    city.add(disc);
    const pos = [];
    const k = [];
    const col = [];
    const put = (x, z, kk, c) => {
      pos.push(x, 4, z);
      k.push(kk);
      col.push(c);
    };
    // the streets: a grid turned to the runway (a light every ≈ 380), kept where the city is dense
    const turn = 0.28;
    const c = Math.cos(turn);
    const s = Math.sin(turn);
    const span = TORONTO.r * 1.15;
    for (const fam of [0, 1]) {
      for (let a = -span; a <= span; a += 1200) {
        let keep = false;
        let glow = 1;
        for (let b = -span, n = 0; b <= span; b += 250, n++) {
          if (n % 5 === 0) {
            const bu = fam ? a : b + 600;
            const bw = fam ? b + 600 : a;
            keep = rand() < density(bu * c - bw * s, bu * s + bw * c) * 1.05;
            glow = 0.55 + 0.45 * rand();
          }
          if (!keep) continue;
          const u = fam ? a : b;
          const w = fam ? b : a;
          const x = u * c - w * s;
          const z = u * s + w * c;
          const e = Math.hypot(x, z) / TORONTO.r;
          if (e > 1.05) continue;
          const d = density(x, z) * (1 - smooth(0.8, 1.05, e));
          if (rand() > 0.15 + d) continue;
          put(x, z, glow * (0.8 + 0.2 * rand()) * Math.min(1, d + 0.4), rand() < 0.18 ? 1 : 0);
        }
      }
    }
    // two highways, denser and brighter: one along the runway (north of it, +z), one across (west, −x)
    for (let x = -TORONTO.r; x <= TORONTO.r; x += 140) {
      const z = 9500 + 1600 * Math.sin(x / 21000);
      if (Math.hypot(x, z) < TORONTO.r && rand() < 0.9) put(x, z + (rand() < 0.5 ? -40 : 40), 0.9 + 0.3 * rand(), rand() < 0.45 ? 1 : 0);
    }
    for (let z = -TORONTO.r; z <= TORONTO.r; z += 150) {
      const x = -15500 + 1200 * Math.sin(z / 15000 + 1);
      if (Math.hypot(x, z) < TORONTO.r && z > shoreZ(x) && rand() < 0.9) put(x + (rand() < 0.5 ? -40 : 40), z, 0.85 + 0.3 * rand(), rand() < 0.45 ? 1 : 0);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute("aK", new THREE.Float32BufferAttribute(k, 1));
    geo.setAttribute("aCol", new THREE.Float32BufferAttribute(col, 1));
    const pts = new THREE.Points(geo, cityLights);
    pts.frustumCulled = false;
    pts.renderOrder = 8;
    city.add(pts);
  }
  // the takeoff runway: under the plane and behind it (+x), its edge lamps and threshold bars
  const TRW = { from: 2500, to: 2500 + TORONTO.rwy * 1.45, w: RWY_W };
  const TMID = (TRW.from + TRW.to) / 2;
  const TLEN = TRW.to - TRW.from;
  clayMesh(box(TLEN, 8, TRW.w, 3), rwMat, city, { pos: [TMID, 0, 0], edges: 0 });
  const tpaint = [];
  tpaint.push(TRW.from, 5, TRW.w / 2 - 60, TRW.to, 5, TRW.w / 2 - 60, TRW.from, 5, -TRW.w / 2 + 60, TRW.to, 5, -TRW.w / 2 + 60);
  for (let x = TRW.to - 1800; x > TRW.from + 800; x -= 3000) tpaint.push(x, 5, 0, x - 1500, 5, 0);
  segs(tpaint, paintMat, city);
  const tl = { pos: [], k: [] };
  for (let x = TRW.from; x <= TRW.to; x += 1300) {
    tl.pos.push(x, 14, TRW.w / 2 + 70, x, 14, -TRW.w / 2 - 70);
    tl.k.push(1, 1);
  }
  for (let j = -6; j <= 6; j++) {
    tl.pos.push(TRW.from - 50, 14, (j * TRW.w) / 12, TRW.to + 50, 14, (j * TRW.w) / 12);
    tl.k.push(1.2, 1.2);
  }
  const torontoLamps = lampMat(AMBER);
  points(tl.pos, { aK: tl.k }, torontoLamps, city);
  A.toronto = anchorAt(city, TMID, 0, 0);
  A.city = anchorAt(city, DOWNTOWN[0], 400, DOWNTOWN[1]);

  /* ── the dressing (stars, cloud deck, Terceira's villages) and the dome ── */
  const dress = dressAvion({ island: isle, group });
  const backdrop = backdropMat();
  const dome = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 32), backdrop);
  dome.frustumCulled = false;
  dome.renderOrder = 100; // last: whatever wrote its depth hides the sea and the sky behind it
  group.add(dome);

  /* ── the amber lines in the air: the glide line (its ends move: written every frame), the two routes (from the nose) ── */
  const glide = ribbon(48, ribbonMat({ width: 60, minPx: 1.9, k: 1.25 }));
  group.add(glide.mesh);
  const G = { ax: 0, ay: 0, az: 0, bx: 0, by: 0 }; // its two ends, in the world group's frame (the light's z is 0)
  const glidePath = (t, v) => v.set(G.ax + (G.bx - G.ax) * t, G.ay + (G.by - G.ay) * t, G.az * (1 - t));
  const lisbon = ribbon(32, ribbonMat({ width: 55, minPx: 1.8, k: 1.1 }));
  trace(lisbon, (t, v) => v.set(NOSE - ROUTE.lisbon * t, LINE_Y, 0));
  group.add(lisbon.mesh);
  const azores = ribbon(72, ribbonMat({ width: 60, minPx: 1.9, k: 1.25 }));
  trace(azores, (t, v) => {
    // a quadratic Bézier: straight ahead (−x), then bending right (−z)
    const a = (1 - t) * (1 - t);
    const b = 2 * t * (1 - t);
    const c = t * t;
    v.set(NOSE * (a + b + c) - ROUTE.p1 * b - ROUTE.p2[0] * c, LINE_Y, -ROUTE.p2[1] * c);
  });
  group.add(azores.mesh);
  A.lisbon = anchorAt(group, NOSE - ROUTE.lisbon, LINE_Y, 0);
  A.azores = anchorAt(group, NOSE - ROUTE.p2[0], LINE_Y, -ROUTE.p2[1]);

  /* ── THE SLIDES, on the plane (left doors, +z): they unfurl from the sill and swell down to the ground ── */
  const slideGroup = new THREE.Group();
  plane?.add(slideGroup);
  const slides = [];
  {
    const sill = DOORS.y;
    const zSill = Math.sqrt(Math.max(0, FUSE.r * FUSE.r - sill * sill)) - 6;
    const footY = -(FUSE.r + GEAR.h) + 34; // the foot's tube resting on the runway (alt 0)
    const reach = 860;
    const drop = sill - footY;
    const len = Math.hypot(reach, drop);
    const slope = Math.atan2(drop, reach);
    const tube = clay({ tone: 0.55, rough: 0.5 });
    const bed = clay({ tone: 0.32, rough: 0.6 });
    // in the slide's frame: along +z from the sill, width along x, the tubes' axis at y = 0
    const sideTube = new THREE.CapsuleGeometry(30, len - 60, 6, 16).rotateX(Math.PI / 2).translate(0, 0, len / 2);
    const bedGeo = box(170, 12, len - 40, 4).translate(0, -14, len / 2);
    const toe = new THREE.CapsuleGeometry(34, 200, 6, 16).rotateZ(Math.PI / 2).translate(0, 4, len - 10);
    const headTube = new THREE.CapsuleGeometry(28, 170, 6, 16).rotateZ(Math.PI / 2).translate(0, 6, 14);
    DOORS.x.forEach((x, i) => {
      const hinge = new THREE.Group();
      hinge.position.set(x, sill, zSill);
      hinge.rotation.order = "YXZ";
      hinge.rotation.y = i === 2 ? 40 * DEG : 0; // door 3 is just aft of the wing root: its slide leans aft, clear of the flap
      slideGroup.add(hinge);
      const body = new THREE.Group();
      hinge.add(body);
      for (const zx of [-100, 100]) clayMesh(sideTube, tube, body, { pos: [zx, 0, 0], edges: 0.26, cast: true });
      clayMesh(bedGeo, bed, body, { edges: 0.2 });
      clayMesh(toe, tube, body, { edges: 0.26, cast: true });
      clayMesh(headTube, tube, body, { edges: 0.26 });
      slides.push({ hinge, body, slope, delay: [0.0, 0.1, 0.22, 0.06][i] });
      if (i === 0) A.slide = anchorAt(body, 0, -20, len);
    });
  }

  /* ───────────────────────────────────────────────────────── update (no allocation) */
  const P = { ground: 0, dawn: 0, stars: 1 };
  const TAU = Math.PI * 2;
  function update(S, place, time = 0, px = 3000) {
    const site = Math.round(S.site ?? 2);
    const sea = site === 2;
    group.rotation.y = place.yaw;
    group.position.set(place.x, 0, place.z);
    ground.position.y = place.ground;
    ocean.visible = sea;
    city.visible = site === 1;
    dome.visible = site > 0;
    const alt = ALT_OF(place.ground);
    const dawn = clamp01(S.dawn ?? 0);

    // the island at the threshold, the sea under it, turning with the world
    const isleX = place.threshold - L / 2;
    isle.position.x = isleX;
    const cy = Math.cos(place.yaw);
    const sy = Math.sin(place.yaw);
    const u = backdrop.uniforms;
    u.uSeaY.value = place.ground - H;
    u.uIsle.value.set(isleX * cy + place.x, -isleX * sy + place.z);
    u.uYaw.value = place.yaw;
    u.uDawn.value = dawn;
    u.uSea.value = sea ? 1 : 0;
    u.uCity.value = site === 1 ? 1 : 0;

    // Lajes's lamps: on when the crew asks, breathing slowly (never a flicker); the island's light, the promise
    const runway = clamp01(S.runway ?? 0);
    const breathe = 0.62 + 0.38 * (0.5 + 0.5 * Math.cos((time * TAU) / 1.7));
    lampsMat.uniforms.uAmount.value = runway * 2.0 * breathe;
    lampsMat.uniforms.uScale.value = px;
    paintMat.opacity = paintMat.userData.base * (0.55 + 0.45 * runway);
    const glideK = clamp01(S.glide ?? 0);
    beaconMat.uniforms.uAmount.value = sea ? 0.55 + 0.6 * Math.max(glideK, runway) : 0;
    beaconMat.uniforms.uPx.value = px;

    // the crash tenders drive in (`trucks` 0 → 1), their beacons turning
    const tk = clamp01(S.trucks ?? 0);
    truckGroup.visible = sea && tk > 0.01;
    const inK = 1 - smooth(0, 1, tk);
    for (let i = 0; i < trucks.length; i++) {
      const t = trucks[i];
      t.obj.position.set(t.x - t.ux * inK * 5200, 0, t.z - t.uz * inK * 5200);
    }
    beaconsMat.uniforms.uAmount.value = smooth(0, 0.3, tk) * 1.6;
    beaconsMat.uniforms.uTime.value = time;
    beaconsMat.uniforms.uPx.value = px;

    // the 360°'s loop on the sea, drawn as the plane flies it; it goes when the plane is low (the landing)
    const orbit = clamp01(S.orbit ?? 0);
    loop.mesh.visible = sea && orbit > 0.001;
    loop.mat.uniforms.uDraw.value = orbit;
    loop.mat.uniforms.uAmount.value = smooth(900, 2200, alt);
    loop.mat.uniforms.uPx.value = px;

    // Toronto: the city slides under the plane with `ahead` (1: the runway under the wheels)
    city.position.x = ISLAND.far * (1 - (S.ahead ?? 1));
    torontoLamps.uniforms.uAmount.value = 1.5;
    torontoLamps.uniforms.uScale.value = px;
    cityLights.uniforms.uPx.value = px;

    // the glide line: from the nose (it pitches with the plane) to the island's light, both in the world group's frame
    glide.mesh.visible = sea && glideK > 0.001;
    if (glide.mesh.visible) {
      const p = (S.pitch ?? 0) * DEG;
      const nx = NOSE * Math.cos(p) - place.x;
      const ny = -NOSE * Math.sin(p) + LINE_Y;
      const nz = -place.z;
      // world → group: Ry(−yaw)
      G.ax = nx * cy - nz * sy;
      G.ay = ny;
      G.az = nx * sy + nz * cy;
      G.bx = place.threshold;
      G.by = place.ground + LIGHT_Y;
      trace(glide, glidePath);
      glide.mat.uniforms.uDraw.value = glideK;
      glide.mat.uniforms.uPx.value = px;
    }

    // the routes: « vers Lisbonne » drawn (0 → 0.2), then it pales while « vers les Açores » bends right (0.2 → 1)
    const route = clamp01(S.route ?? 0);
    lisbon.mesh.visible = site > 0 && route > 0.001;
    lisbon.mat.uniforms.uDraw.value = clamp01(route / 0.2);
    lisbon.mat.uniforms.uAmount.value = 1 - 0.78 * smooth(0.22, 0.65, route);
    lisbon.mat.uniforms.uPx.value = px;
    azores.mesh.visible = site > 0 && route > 0.2;
    azores.mat.uniforms.uDraw.value = clamp01((route - 0.2) / 0.8);
    azores.mat.uniforms.uPx.value = px;

    // the slides: each unfurls from its sill (steep, thin) to its slope, swelling as it fills
    const sk = clamp01(S.slides ?? 0);
    slideGroup.visible = sk > 0.01;
    for (let i = 0; i < slides.length; i++) {
      const s = slides[i];
      const k = clamp01((sk - s.delay) / 0.7);
      s.body.visible = k > 0.005;
      const out = smooth(0, 0.75, k);
      const fill = 0.35 + 0.65 * smooth(0.2, 1, k);
      s.body.scale.set(fill, fill, Math.max(0.02, out));
      s.hinge.rotation.x = lerp(72 * DEG, s.slope, smooth(0.1, 0.9, k));
    }

    // the dressing: stars (faint over a lit city, none in the studio), the cloud deck by altitude, the villages
    P.ground = place.ground;
    P.dawn = dawn;
    P.stars = sea ? 1 : site === 1 ? 0.35 : 0;
    dress.update(P, time, px);
  }
  return { group, A, update };
}
