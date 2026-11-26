// CR05 — Air Transat 236 : the dressing of the night, from 023/habillage.js (the 023 does not move), turned to the noir chaud by
// piste.js's agent (docs/CR05-decors.md § piste.js; no decorator on this film). Nothing here is the system, nothing stands in
// front of the plane. What the bare world does not have — the life of the Atlantic at night, then of the Azores before sunrise:
//   · THE STARS: a moonless night over the ocean — sparse, still, dim warm points at infinity, hazed out at the horizon; they go
//     with the dawn. They turn with the world (the 360°): drawn in the world group's frame.
//   · THE CLOUDS BELOW: a deck of broken cloud in streets along the wind, far under the plane — what gives the lower half of the
//     night shots their depth. Soft streaked bodies, NO outline, barely amber. They lie at ≈ 6 000 true metres (on the
//     altimeter's scale): the plane comes down through their level in the glide, so they leave before it gets there (`alt`).
//     None over the island, none along the plane's track toward it: the island has to read.
//   · TERCEIRA LIVES: its villages strung along the coast road, two towns (Praia, by the runway; Angra, across the island) —
//     still amber points, never on the runway nor on its approach. They pale with the dawn.
//   (The 023's rows of seats are gone: in this film the cabin is opaque clay.)
//
//   dressAvion({ island, group }) → { update(P, time, px) }
//   island: the island's group (its origin the island's centre, its top at y = 0: clouds and villages ride with it)
//   group: the world's frame (the stars, at infinity) · P: { ground (the runway's y in the plane's frame), dawn, stars (0 … 1) }
// Also the island's outline, shared with piste.js (isleR, ISLE_Z, ISLE_GLSL).
import * as THREE from "three";
import { RECON } from "@kit/reconstitution.js";
import { rng } from "@kit/rng.js";
import { FUSE, GEAR, ALT, ISLAND } from "./plan.js";

const PAPER = new THREE.Color(RECON.papier);
const AMBER = new THREE.Color(RECON.ambre);
/** The warm white of the night: the crests, the clouds, the stars (papier, a third of the way to ambre). */
export const WARM = PAPER.clone().lerp(AMBER, 0.35);
const clamp01 = (x) => Math.min(1, Math.max(0, x));
const smooth = (a, b, x) => {
  const u = clamp01((x - a) / (b - a));
  return u * u * (3 - 2 * u);
};
/** Terceira's outline: the radius (× ISLAND.r) by angle about its centre, z squeezed by ISLE_Z (the island lies east–west, longer
 *  than wide). Both ends ≥ 1.02: the runway (ISLAND.len, through the middle) lies whole on the top (0.84 of the outline). */
export const ISLE_Z = 0.62;
export const isleR = (th) => 1.06 + 0.04 * Math.sin(2 * th + 0.5) + 0.03 * Math.sin(3 * th + 1.2) + 0.025 * Math.sin(5 * th + 2.0) + 0.015 * Math.sin(9 * th + 0.3);
export const ISLE_GLSL = /* glsl */ `
  float isleR(float th) { return 1.06 + 0.04 * sin(2.0 * th + 0.5) + 0.03 * sin(3.0 * th + 1.2) + 0.025 * sin(5.0 * th + 2.0) + 0.015 * sin(9.0 * th + 0.3); }`;
const RWY_W = ISLAND.w;
// the cloud deck's height above the runway (island frame, y = 0 at its top): ≈ 6 000 true metres on the altimeter's scale
const DECK = (ALT.depth * 6000) / ALT.cruise;

/* ── points that keep their size on screen (≥ 2.4 px: below that a point crawls), still, never a twinkle ── */
function pointsMat({ color = WARM, k = 1, fade = 1e9, far = 165000, infinity = false } = {}) {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: { uColor: { value: color.clone().multiplyScalar(k) }, uAmount: { value: 1 }, uFade: { value: fade }, uFar: { value: far } },
    vertexShader: /* glsl */ `
      uniform float uFade, uFar; attribute float aK; attribute float aPx; varying float vA;
      void main() {
        ${infinity
          ? `// at infinity, like the dome: the eye's position does not move them (the world's turn does), the horizon hazes them out
             vec3 d = normalize(position);
             vA = aK * smoothstep(0.02, 0.16, d.y);
             vec4 p = projectionMatrix * vec4(mat3(modelViewMatrix) * d * 1000.0, 1.0);
             gl_Position = vec4(p.xy, p.w * 0.99993, p.w);`
          : `vec4 mv = modelViewMatrix * vec4(position, 1.0);
             float dist = max(1.0, -mv.z);
             vA = aK * exp(-dist / max(uFade, 1.0)) * (1.0 - smoothstep(uFar * 0.75, uFar, dist));
             gl_Position = projectionMatrix * mv;`}
        gl_PointSize = aPx;
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor; uniform float uAmount; varying float vA;
      void main() {
        vec2 q = gl_PointCoord - 0.5;
        float d = clamp(length(q) * 2.0, 0.0, 1.0);
        float a = (1.0 - d * d) * (1.0 - d * d);
        gl_FragColor = vec4(uColor * a * vA * uAmount, 1.0);
      }`,
  });
}
function pointCloud(list, mat, order) {
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(list.flatMap((p) => p.at), 3));
  geo.setAttribute("aK", new THREE.Float32BufferAttribute(list.map((p) => p.k), 1));
  geo.setAttribute("aPx", new THREE.Float32BufferAttribute(list.map((p) => p.px), 1));
  const pts = new THREE.Points(geo, mat);
  pts.frustumCulled = false;
  pts.renderOrder = order;
  return pts;
}

/* ── the cloud deck: flat sheets, a faint body streaked along x, no outline ── */
function cloudMat() {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    uniforms: { uColor: { value: WARM.clone() }, uAmount: { value: 1 } },
    vertexShader: /* glsl */ `
      attribute float aSeed; varying vec2 vQ; varying float vS; varying vec3 vW;
      void main() {
        vQ = uv * 2.0 - 1.0; vS = aSeed;
        vec4 w = modelMatrix * vec4(position, 1.0);
        vW = w.xyz;
        gl_Position = projectionMatrix * viewMatrix * w;
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor; uniform float uAmount; varying vec2 vQ; varying float vS; varying vec3 vW;
      void main() {
        float s = vS * 37.0;
        // a few lobes on an ellipse: never more than ±0.12, so the quad's own edge is always outside the cloud
        float n = 0.07 * sin(vQ.x * 6.0 + s) * sin(vQ.y * 4.0 + s * 1.7) + 0.05 * sin(vQ.x * 13.0 + vQ.y * 3.0 + s * 0.6);
        float e = length(vQ) + n;
        // a soft body streaked along its length (the streets of a deck), no outline
        float body = smoothstep(0.88, 0.15, e) * (0.6 + 0.4 * sin(vQ.y * 6.0 + s * 2.3) * sin(vQ.x * 2.0 + s));
        float dist = length(vW - cameraPosition);
        float far = exp(-dist / 420000.0) * (1.0 - smoothstep(150000.0, 172000.0, dist)); // gone before the far plane: never a cut edge
        vec3 V = (cameraPosition - vW) / max(dist, 1.0);
        float graze = smoothstep(0.012, 0.09, abs(V.y)); // seen edge-on a sheet would be a line across the frame
        float a = body * 0.5 * far * graze * uAmount;
        gl_FragColor = vec4(uColor * a, 1.0);
      }`,
  });
}

export function dressAvion({ island, group }) {
  const rand = rng(23);
  const fx = {};

  /* ── the stars: a moonless night over the ocean ── */
  {
    const list = [];
    while (list.length < 1100) {
      const u = rand() * 2 - 1;
      const th = rand() * Math.PI * 2;
      const r = Math.sqrt(1 - u * u);
      const d = [r * Math.cos(th), Math.abs(u), r * Math.sin(th)];
      if (d[1] < 0.03) continue;
      const b = Math.pow(rand(), 3.2);
      list.push({ at: d, k: 0.18 + 0.7 * b, px: 2.4 + 1.6 * b });
    }
    fx.stars = pointsMat({ k: 0.8, infinity: true });
    group.add(pointCloud(list, fx.stars, 1));
  }

  /* ── the cloud deck, far under the plane (island frame: it rides with the sea) ── */
  {
    const pos = [];
    const uv = [];
    const seed = [];
    let n = 0;
    for (let tries = 0; n < 620 && tries < 12000; tries++) { // a deck: ≈ a third of the sea covered
      const x = -140000 + rand() * 460000;
      const z = (rand() * 2 - 1) * 260000;
      // the island reads: nothing within twice its radius, nor along the track the plane flies toward it
      if (Math.hypot(x, z / ISLE_Z) < ISLAND.r * 2) continue;
      if (Math.abs(z) < 26000 && x > -30000 && x < 150000) continue;
      const len = 10000 + rand() * 30000;
      const wid = len * (0.18 + rand() * 0.22);
      const yaw = (rand() - 0.5) * 0.35;
      const y = DECK + (rand() - 0.5) * 1400;
      const c = Math.cos(yaw);
      const s = Math.sin(yaw);
      const corner = (a, b) => [x + a * c * len * 0.5 - b * s * wid * 0.5, y, z + a * s * len * 0.5 + b * c * wid * 0.5];
      const quad = [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]];
      const sd = rand();
      for (const [a, b] of quad) {
        pos.push(...corner(a, b));
        uv.push((a + 1) / 2, (b + 1) / 2);
        seed.push(sd);
      }
      n++;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
    geo.setAttribute("aSeed", new THREE.Float32BufferAttribute(seed, 1));
    fx.clouds = cloudMat();
    const mesh = new THREE.Mesh(geo, fx.clouds);
    mesh.frustumCulled = false;
    mesh.renderOrder = 5;
    island.add(mesh);
    fx.cloudMesh = mesh;
  }

  /* ── Terceira lives: villages along the coast road, two towns — never on the runway nor its approach ── */
  {
    const R = ISLAND.r;
    const H = ISLAND.h;
    const list = [];
    const ok = (x, z) => Math.abs(z) > RWY_W * 0.8 + 700 && !(x > ISLAND.len / 2 - 600 && Math.abs(z) < 3000);
    // on the terrace between the contour lines at 0.87 and 0.925 of the outline (piste.js's terraced maquette: its top at −0.3 H)
    const coast = (th, f, k, px) => {
      const r = R * isleR(th) * f;
      const x = r * Math.cos(th);
      const z = r * Math.sin(th) * ISLE_Z;
      if (ok(x, z)) list.push({ at: [x, -0.3 * H + 22, z], k, px });
    };
    const VILLAGES = 17;
    for (let v = 0; v < VILLAGES; v++) {
      const th0 = (v / VILLAGES) * Math.PI * 2 + rand() * 0.18;
      const m = 5 + Math.floor(rand() * 9);
      for (let i = 0; i < m; i++) coast(th0 + (rand() - 0.5) * 0.09, 0.878 + rand() * 0.04, 0.7 + rand() * 0.5, 2.8 + rand() * 0.9);
      // the road between this village and the next: a few lone lights
      for (let i = 0; i < 3; i++) coast(th0 + ((i + 1) / 4) * ((Math.PI * 2) / VILLAGES), 0.878 + rand() * 0.04, 0.45 + rand() * 0.25, 2.6);
    }
    // the two towns: a denser grid of lights on the top's edge — Praia beside the runway's threshold, Angra across
    const town = (cx, cz, rad, count) => {
      for (let i = 0; i < count; i++) {
        const a = rand() * Math.PI * 2;
        const rr = Math.sqrt(rand()) * rad;
        let x = cx + Math.cos(a) * rr;
        let z = cz + Math.sin(a) * rr * 0.7;
        if (rand() < 0.5) x = Math.round(x / 260) * 260; else z = Math.round(z / 260) * 260; // streets
        const th = Math.atan2(z / ISLE_Z, x);
        if (Math.hypot(x, z / ISLE_Z) > R * isleR(th) * 0.82 || !ok(x, z)) continue;
        list.push({ at: [x, 8, z], k: 0.4 + rand() * 0.55, px: 2.6 + rand() * 1.0 });
      }
    };
    town(ISLAND.len / 2 - 3200, 6400, 2600, 150);
    town(-ISLAND.len / 2 + 4000, 6000, 3000, 210);
    fx.towns = pointsMat({ color: AMBER, k: 1.25, fade: 320000 });
    island.add(pointCloud(list, fx.towns, 8));
  }

  return {
    update(P = {}, time = 0, px = 1) {
      const ground = P.ground ?? -(FUSE.r + GEAR.h) - ALT.depth;
      const alt = Math.max(0, ((-(FUSE.r + GEAR.h) - ground) * ALT.cruise) / ALT.depth);
      const dawn = clamp01(P.dawn ?? 0);
      // the stars go with the first light (and hide over a lit city: P.stars)
      fx.stars.uniforms.uAmount.value = (1 - smooth(0.05, 0.75, dawn)) * clamp01(P.stars ?? 1);
      // the deck leaves before the plane reaches its level; its tops catch the dawn
      const deck = smooth(6400, 9600, alt) * (1 + 0.7 * dawn);
      fx.clouds.uniforms.uAmount.value = deck;
      fx.cloudMesh.visible = deck > 0.003;
      // the island's lights pale as the day comes
      fx.towns.uniforms.uAmount.value = 1 - 0.4 * dawn;
    },
  };
}
