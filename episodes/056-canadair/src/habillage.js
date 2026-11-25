// DOSSIER 056 — Canadair : THE DRESSING — the life of the coast round the burning hill (docs/recette-decorateur.md)
//
//   dressCote() → { group, update({ hill }, time) }      the group lives in cote.js's group: MAP centimetres (plan.js)
//
// Two touches, and why (nothing on the plane, nothing on its track, nothing that disputes the fire):
//   · the hamlet under the fire — four houses by the water, their windows lit, at the foot of the hill, LEFT of the
//     plane in the hook (under the fire's core, never behind the plane): the burning hill is a place where people live.
//     Their lights stretch on the water (a grazing reflection), the image everyone knows of « lights by the sea ».
//   · the houses of the coast — a few lit windows scattered along the shore and the lower slopes, away from the hook's
//     frame and from the burnt flank (no lit house where the fire has passed): the coast goes on beyond the frame,
//     the wide shots (the hill, the take-off, the like) get their scale.
// Left out, on purpose: a second Canadair (the noria), a helicopter, buoys, moored boats — each would ask « what is
// that? » (a label) or be taken for your boat; embers over the water — the decor's wind blows inland (+z).
//
// Everything follows `hill` (cote.js: 0 on the bench, so the dressing goes with the coast). Nothing moves, nothing
// blinks: a lit window is still, its reflection is still (the sea's own ripples are mer.js's).
import * as THREE from "three";
import { BRAND } from "@kit/brand.js";
import { rng } from "@kit/rng.js";
import { hillY, FRONT } from "./plan.js";

const RES = new THREE.Vector2(BRAND.W, BRAND.H);
const FOG = 0.0000032; // world.js FOG_SEA: the lights fade like the hill they stand on

/** The hamlet under the fire (map cm): x, z of each house, `w` its lit windows facing the sea, `up` one upstairs.
 *  In the hook (POSE0) they stand at X ≈ 80–230 px, Y ≈ 990–1 070, 5 to 20 m up the slope (off the shore's bright line):
 *  left of the left float, under the fire's core, on the unburnt foot of the hill (z ≤ 1 040 m). */
const HAMLET = [
  { x: 3200, z: 99200, w: 2 },
  { x: 4300, z: 100400, w: 3, up: 1 },
  { x: 5400, z: 98800, w: 2 },
  { x: 6300, z: 101800, w: 2 },
  { x: 4900, z: 104000, w: 1, up: 1 },
  { x: 6600, z: 99400, w: 1 },
];
/** Where no scattered house stands: the hook's frame on the hill (map x −260 m … +80 m: the plane stands in front of
 *  it) and the burnt flank under the front (it starts ≈ 190 m under FRONT.z: no lit house where the fire has passed). */
const HOOK = [-26000, 8000];
const BURNT_Z = FRONT.z - 32000;

function lightsMaterial() {
  const uniforms = {
    uRes: { value: RES },
    uColor: { value: new THREE.Color(BRAND.ink).multiplyScalar(1.3) }, // ≤ 2: a window must not bleed
    uAmount: { value: 1 },
    uFog: { value: FOG },
    uPx: { value: 6 }, //  a window's halo never under 6 px of radius (its core ≈ 4.4 px across: no crawling point)
    uCm: { value: 70 }, // …nor under 70 cm in the world
  };
  return new THREE.ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    vertexShader: /* glsl */ `
      uniform vec2 uRes; uniform float uPx, uCm, uFog;
      attribute vec3 aAt; attribute float aK; attribute float aKind;
      varying vec2 vQ; varying float vA; varying float vKind; varying float vSeed;
      void main() {
        vKind = aKind;
        vSeed = fract(aK * 37.17 + aAt.x * 0.0013);
        vQ = position.xy;
        float a = aK;
        vec4 w = modelMatrix * vec4(aAt, 1.0);
        if (aKind > 0.5) {
          // the reflection: the window's mirror under the sea (map y 0), drawn where the eye's ray meets the water —
          // only at grazing views (from high, a lit window does not stretch on the sea)
          float seaY = (modelMatrix * vec4(aAt.x, 0.0, aAt.z, 1.0)).y;
          vec3 m = (modelMatrix * vec4(aAt.x, -aAt.y, aAt.z, 1.0)).xyz;
          vec3 c = cameraPosition;
          float den = min(m.y - c.y, -1.0);
          float t = clamp((seaY - c.y) / den, 0.0, 1.0) * 0.996;
          w = vec4(c + (m - c) * t, 1.0);
          vec3 ray = normalize(m - c);
          a *= (1.0 - smoothstep(0.03, 0.12, -ray.y)) * step(seaY + 30.0, c.y);
        }
        vec4 p = projectionMatrix * viewMatrix * w;
        float dist = max(p.w, 1.0);
        float f = min(dist * uFog, 4.0);
        vA = a * exp(-f * f);
        float rcm = uCm * projectionMatrix[1][1] * 0.5 * uRes.y / dist;
        vec2 s = aKind > 0.5 ? vec2(max(uPx * 0.45, rcm * 0.5), max(uPx * 7.0, rcm * 8.0) * (0.6 + 0.7 * fract(aK * 37.17 + aAt.x * 0.0013))) : vec2(max(uPx, rcm));
        vec2 off = position.xy * s;
        if (aKind > 0.5) off.y -= 0.6 * s.y; // the streak runs down from the mirror point, toward you
        p.xy += off * 2.0 / uRes * p.w;
        gl_Position = p;
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor; uniform float uAmount;
      varying vec2 vQ; varying float vA; varying float vKind; varying float vSeed;
      void main() {
        float k = vA * uAmount;
        if (k < 0.002) discard;
        float a;
        if (vKind > 0.5) {
          float u = clamp((vQ.y + 1.0) * 0.5, 0.0, 1.0); // 0 the streak's foot (toward you) … 1 its head
          a = exp(-vQ.x * vQ.x * 5.0) * smoothstep(0.0, 0.7, u) * (1.0 - smoothstep(0.78, 1.0, u));
          // broken by the ripples into two or three soft, still dashes (each light its own length and phase): not a comb
          a *= 0.45 + 0.55 * smoothstep(-0.3, 0.7, sin(u * 17.0 + vSeed * 6.28));
        } else {
          float r = clamp(length(vQ), 0.0, 1.0);
          a = exp(-r * r * 9.0) * 0.8 + exp(-r * 3.2) * 0.2 * (1.0 - smoothstep(0.7, 1.0, r));
        }
        gl_FragColor = vec4(uColor * a * k, 1.0);
      }`,
  });
}

export function dressCote() {
  const rand = rng(5600);
  const group = new THREE.Group();
  group.name = "habillage";
  const at = [];
  const ks = [];
  const kinds = [];
  // one lit window (and its reflection, dimmer) at a map point (cm)
  const window_ = (x, y, z, k, refl) => {
    at.push(x, y, z); ks.push(k); kinds.push(0);
    if (refl > 0) { at.push(x, y, z); ks.push(k * refl); kinds.push(1); }
  };
  // a house facing the sea (−z): `w` windows 3 m apart, 2.5 m up; `up` one more upstairs
  const house = (x, z, w, up, refl) => {
    const g = hillY(x, z);
    for (let i = 0; i < w; i++) window_(x + (i - (w - 1) / 2) * 300, g + 250, z, 0.5 + 0.35 * rand(), refl);
    if (up) window_(x + 150, g + 560, z, 0.45 + 0.25 * rand(), refl * 0.8);
  };

  // the hamlet under the fire: its lights stretch on the water
  for (const h of HAMLET) house(h.x, h.z, h.w, h.up, 0.3);

  // the houses of the coast: mostly by the water, a few up the lower slopes
  let placed = 0;
  for (let tries = 0; placed < 28 && tries < 400; tries++) {
    const x = (rand() * 2 - 1) * 240000;
    const z = 96500 + Math.pow(rand(), 1.8) * 60000;
    if (x > HOOK[0] && x < HOOK[1]) continue;
    if (x > FRONT.x0 - 5000 && x < FRONT.x1 + 5000 && z > BURNT_Z - 6000) continue;
    if (z > 165000) continue;
    house(x, z, 1 + Math.floor(rand() * 3), rand() < 0.3, z < 101000 ? 0.22 : 0);
    placed++;
  }

  const n = ks.length;
  const geo = new THREE.InstancedBufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3));
  geo.setIndex([0, 1, 2, 0, 2, 3]);
  geo.setAttribute("aAt", new THREE.InstancedBufferAttribute(new Float32Array(at), 3));
  geo.setAttribute("aK", new THREE.InstancedBufferAttribute(new Float32Array(ks), 1));
  geo.setAttribute("aKind", new THREE.InstancedBufferAttribute(new Float32Array(kinds), 1));
  geo.instanceCount = n;
  const mat = lightsMaterial();
  const lights = new THREE.Mesh(geo, mat);
  lights.frustumCulled = false;
  lights.renderOrder = 9;
  group.add(lights);

  return {
    group,
    /** hill: the coast shown (cote.js's `hill`: 0 on the bench) */
    update(P) {
      const hill = Math.min(1, Math.max(0, P.hill ?? 0));
      group.visible = hill > 0.01;
      mat.uniforms.uAmount.value = hill;
    },
  };
}
