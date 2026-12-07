// DOSSIER 068 — THE SKY (the place) and THE NEXT FILE'S VIGNETTE. docs/068-decors.md « src/ciel.js ».
//
//   buildCiel() → { group, A, update(P, time, px) }
//   group   the SKY set's surroundings, in world coordinates: the dome at infinity (blue-black above, the low sun and its
//           warm halo on the horizon, plan.js · SUN), the cloud deck far below (CLOUDS: drawn at infinity like the dome,
//           it slides +x by `flown`), the streaks and wisps passing close. world.js never moves it.
//   A       anchors: sun (a point far along SUN.dir — for `air`, the lens flare, the acts' framing)
//   update  P = { flown, streak, turb, mood } — sixteen times a frame: nothing allocated.
//
//   buildNext() → { group, A, update(P, time, px) }
//   group   the NEXT file's vignette, on the kit's bench (world.js adds it to the bench): a car battery (X-ray), dead;
//           a pocket booster (solid, generic, no brand, no screen text); a red cable from it, its clamp on the + terminal
//   A       anchors: battery, plus (the + terminal), booster, clamp
//   update  P = { cable, clamp, dead, mood }
//
// THE DOME (064 col.js makeSky / 037 domeMat idiom: copied, not imported) follows the eye and is drawn behind
// everything. Its sky is a late-day sky a few kilometres up: blue-black overhead, a band of warm air at the horizon
// (warmer and brighter toward the sun), the low sun — a small white-warm core, a tight halo, a soft corona and a long
// trail along the horizon. Warm INK, never signal. ABOVE ≈ 8° IT IS DARK: the header lives up there (its labels must
// read on it: the 25.6 s and 46.1 s contrast failures of the stub).
// THE CLOUD SEA is drawn in the same shader: each ray going down meets a sphere of the Earth's radius 1.8 km below the
// aircraft, so the deck's horizon sits where it truly does (1.36° under the level) — a sharp line, the band of air
// above it brighter than the haze over the far clouds. Stratocumulus in rows (value-noise fbm stretched across the
// wind, cells ≈ 1.15 km): each octave melts to its mean before its step falls under a pixel (fwidth), so the sea slides
// without crawling. Lit from the low sun: the slopes that face it warm, the gaps blue-grey, a path of forward-scattered
// light under the sun; hazed with distance. It slides +x by `flown` (metres: the tanker's frame flies −x).
// THE AIR GOING BY (037 makeStreaks, turned to run along x): fine ink streaks, 2.6 px, a bright head and a fading
// tail, wrapped round the camera so every shot has them (none within 1.5 m of the lens, none behind the header), and
// soft pale wisps 2–7 m wide. `streak` sets how many and how bright; `turb` shakes them (its phase read off `flown`:
// frozen when time stops).
import * as THREE from "three";
import { BRAND } from "@kit/brand.js";
import { rng } from "@kit/rng.js";
import { solid, glow, glass, asShell, edgesOf, box, cyl } from "@kit/build3d.js";
import { SUN, CLOUDS, FLIGHT, NEXT } from "./plan.js";

const DEG = Math.PI / 180;
const g = (x) => (+x).toFixed(6); // a number written into GLSL
const INK = new THREE.Color(BRAND.ink);
const SIGNAL = new THREE.Color(BRAND.signal);
const VIEWPORT = new THREE.Vector2(BRAND.W, BRAND.H);
const smooth = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

/* ───────────────────────────────────────────────────────────── the dome and the cloud sea */

const EARTH = 6371; //                      km
const ALT = -CLOUDS.top / 100000; //        km from the aircraft down to the cloud tops (1.8)
const C0 = 2 * EARTH * ALT + ALT * ALT; //  |o|² − R², written so float32 keeps it
const HOR_Y = -Math.sqrt(C0) / (EARTH + ALT); // d.y of the deck's horizon (≈ −0.0238)
const HOR_DEG = Math.asin(HOR_Y) / DEG; //  ≈ −1.36°

function makeDome(U) {
  const mat = new THREE.ShaderMaterial({
    uniforms: U,
    depthWrite: false,
    side: THREE.BackSide,
    fog: false,
    vertexShader: /* glsl */ `
      varying vec3 vDir;
      void main() {
        vDir = position; // the dome follows the eye: always behind everything, the horizon level
        vec4 p = projectionMatrix * vec4(mat3(viewMatrix) * position * 1000.0, 1.0);
        gl_Position = vec4(p.xy, p.w * 0.99995, p.w);
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uSun, uInk; uniform float uFlown;
      varying vec3 vDir;
      float hash2(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
      float vnoise(vec2 p) {
        vec2 i = floor(p); vec2 f = fract(p); f = f * f * (3.0 - 2.0 * f);
        return mix(mix(hash2(i), hash2(i + vec2(1.0, 0.0)), f.x), mix(hash2(i + vec2(0.0, 1.0)), hash2(i + vec2(1.0, 1.0)), f.x), f.y);
      }
      // fbm whose octaves melt to their mean before their step falls under a pixel: fp = a pixel, in first-octave cells
      float fbm(vec2 p, float fp) {
        float n = 0.0, w = 0.5, f = 1.0, tot = 0.0;
        for (int k = 0; k < 5; k++) {
          float keep = 1.0 - smoothstep(0.2, 0.5, fp * f);
          n += w * mix(0.5, vnoise(p + float(k) * 17.31), keep);
          tot += w; w *= 0.5; f *= 2.03;
          p = mat2(0.8, -0.6, 0.6, 0.8) * p * 2.03;
        }
        return n / tot;
      }
      vec2 toQ(vec2 pk) { vec2 q = pk / 0.8; return vec2(q.x * 0.92 + q.y * 0.2, q.y * 1.15 - q.x * 0.08); } // rows across the wind
      void main() {
        vec3 d = normalize(vDir);
        float e = asin(clamp(d.y, -1.0, 1.0)) / ${g(DEG)};
        float s = acos(clamp(dot(d, uSun), -1.0, 1.0)) / ${g(DEG)};
        vec2 sxz = normalize(uSun.xz);
        vec2 dxz = d.xz / max(length(d.xz), 1e-4);
        float toward = dot(dxz, sxz); //            1: the sun's azimuth, −1: behind
        float side = 0.5 + 0.5 * toward;
        float daz = acos(clamp(toward, -1.0, 1.0)) / ${g(DEG)};
        vec3 warm = uInk * vec3(1.0, 0.87, 0.72); //  the low sun's light: ink, warmed (kept for what is bright)
        vec3 pale = uInk * vec3(1.0, 0.93, 0.84); //  the cloud tops it lights: barely warm (dim gold reads khaki)
        vec3 cool = uInk * vec3(0.5, 0.58, 0.76); //  the air away from it, the shaded flanks

        /* ── the air: ONE colour at the deck's horizon, which the sky rises from and the far clouds melt into ── */
        float es = e - ${g(HOR_DEG)}; //                 degrees above (+) or under (−) the deck's horizon
        float eu = max(es, 0.0);
        float ec = max(e, 0.0);
        // blue-black overhead, a little lighter down to ≈ 15° (a gradient, never a slab), dark by the header
        vec3 base = vec3(0.0025, 0.0038, 0.008) + vec3(0.02, 0.03, 0.058) * exp(-ec / 22.0)
                  + pale * 0.022 * exp(-s / 24.0) * exp(-ec / 14.0); // the sun side stays lit a little higher
        // the horizon's air: warm glow of the low sun all along it (the 064's horizon halo), cool-peach away from it
        vec3 airH = mix(cool * 0.05 + warm * 0.018, warm * 0.15, side * side) + warm * 0.07 * exp(-daz / 40.0);
        vec3 sky = base + airH * (0.75 * exp(-eu / 2.4) + 0.25 * exp(-eu / 7.0));
        vec3 haze = base + airH;
        // in the air on both sides of the line (the far deck is veiled by them too): the sun's halo and its trail
        float halo = 2.4 * exp(-(s / 0.5) * (s / 0.5)) + 0.55 * exp(-s / 1.5) + 0.16 * exp(-s / 5.0) + 0.02 * exp(-s / 12.0);
        float trail = 0.22 * exp(-daz / 26.0) * exp(-abs(es - 0.6) / 1.5) + 0.035 * exp(-daz / 55.0) * exp(-abs(es) / 3.0);
        vec3 veil = warm * (halo + trail);

        /* ── the cloud sea: where the ray meets the deck (a sphere, the Earth's radius) ── */
        float H = ${g(EARTH + ALT)};
        float b = H * d.y;
        float disc = b * b - ${g(C0)};
        float t = max(-b - sqrt(max(disc, 0.0)), ${g(ALT)}); // km
        vec2 pk = dxz * sqrt(max(t * t - ${g(ALT * ALT)}, 0.0));
        pk.x -= uFlown * 0.001; //                    the deck slides +x: we fly −x
        vec2 q = toQ(pk);
        float fp = length(fwidth(q));
        float w = max(fwidth(d.y), 1e-5);
        float onSky = smoothstep(${g(HOR_Y)} - 0.8 * w, ${g(HOR_Y)} + 0.8 * w, d.y);
        vec3 col = sky;
        if (onSky < 1.0) {
          // the cells have a height: the ray enters the layer at its top and goes down through it until a cell stops it.
          // Seen at a grazing angle the near cells hide the gaps behind them — the tops in relief, not patches on water
          float sinI = sqrt(max(disc, 0.0)) / ${g(EARTH)}; //       the ray's angle to the deck, where it meets it
          float slope = sinI / sqrt(max(1.0 - sinI * sinI, 1e-6));
          float gz = 1.0 - smoothstep(0.04, 0.3, sinI); //          1 at a grazing angle
          float macro = vnoise(pk / 7.5 + 3.7) * 0.65 + vnoise(pk / 2.9 - 1.3) * 0.35; // thicker banks, broken patches
          float thr = 0.41 + 0.14 * (1.0 - macro) - 0.07 * gz;
          const float RELIEF = 0.2; //                              km: the tallest cell over the floor of the layer (soft domes, not cliffs)
          float L = min(RELIEF / max(slope, 1e-4), 2.6); //         km of deck the ray crosses inside the layer
          float x0 = 0.0, x1 = L, hitH = 0.0;
          bool hit = false;
          for (int k = 0; k < 11; k++) {
            float x = L * float(k) / 10.0;
            float hc = smoothstep(thr - 0.1, thr + 0.3, fbm(toQ(pk + dxz * x), fp));
            if (hc >= 1.0 - slope * x / RELIEF) { x1 = x; hitH = hc; hit = true; break; }
            x0 = x;
          }
          // where the ray met the cell's flank, between the last step above and the first below (halved three times:
          // a step left as it is draws terraces on the flanks)
          if (hit && x1 > 0.0) {
            for (int k = 0; k < 3; k++) {
              float x = 0.5 * (x0 + x1);
              float hc = smoothstep(thr - 0.1, thr + 0.3, fbm(toQ(pk + dxz * x), fp));
              if (hc >= 1.0 - slope * x / RELIEF) { x1 = x; hitH = hc; } else { x0 = x; }
            }
          }
          vec2 qh = toQ(pk + dxz * x1);
          float c = fbm(qh, fp);
          float c2 = fbm(qh + vec2(sxz.x * 0.92 + sxz.y * 0.2, sxz.y * 1.15 - sxz.x * 0.08) * 0.12, fp);
          float cov = hit ? max(smoothstep(thr, thr + 0.15, c), 0.6 * gz) : 0.0;
          // lit: the slopes that face the low sun, and the crowns (where the cell is highest)
          float lit = clamp(0.3 + (c - c2) * 9.0 + (c - thr - 0.11) * 2.2, 0.0, 1.0);
          lit = mix(lit, 0.18 + 0.45 * lit, side); //           toward the sun we see the shaded flanks
          float ao = mix(0.68, 1.0, hit ? hitH : 0.0); //         low on a flank, in the cells' shade
          vec3 gap = cool * mix(0.12, 0.15, gz); //              blue-grey between the cells, never black
          vec3 body = mix(cool * 0.17, pale * 0.52, lit * lit * (3.0 - 2.0 * lit)) * ao;
          vec3 deck = mix(gap, body, cov);
          // toward the sun: forward-scattered light, a silver lining on the thin edges of the cells, a glint path
          float cs = clamp(dot(d, uSun), 0.0, 1.0);
          float fwd = pow(cs, 9.0);
          float glint = pow(cs, 80.0);
          float rimEdge = cov * (1.0 - cov) * 4.0;
          deck += pale * (fwd * (0.07 + 0.22 * rimEdge + 0.05 * cov) + glint * (0.12 + 0.5 * rimEdge));
          // the haze: far clouds melt into the horizon's air — all of it AT the line, so nothing steps there
          float hz = 1.0 - exp(-t / 38.0) * smoothstep(0.0, 1.4, -es);
          deck = mix(deck, haze, hz);
          col = mix(deck, sky, onSky);
        }
        col += veil;
        gl_FragColor = vec4(col, 1.0);
      }`,
  });
  const dome = new THREE.Mesh(new THREE.SphereGeometry(1, 96, 64), mat);
  dome.frustumCulled = false;
  dome.renderOrder = -20;
  return dome;
}

/* ───────────────────────────────────────────────────────────── the air going by */

/**
 * Streaks of air along x (037 makeStreaks, turned and wrapped round the camera). Each is a quad from its head `a` to its
 * tail `b` = a − len·x̂ (the air goes +x past us), `width` px across (or, `world`, cm across: the wisps). `uTravel` cm.
 */
function makeAir({ count, seed, half, yRange, len, width, world, alpha, near }) {
  const rand = rng(seed);
  const base = [], seeds = [], corner = [], shape = [], index = [];
  for (let i = 0; i < count; i++) {
    const p = [(rand() * 2 - 1) * half[0], yRange[0] + rand() * (yRange[1] - yRange[0]), (rand() * 2 - 1) * half[1]];
    const s = [rand(), 0.4 + rand() * 0.6, rand()];
    const sh = [len[0] + rand() * (len[1] - len[0]), width[0] + rand() * (width[1] - width[0])];
    for (const c of [[0, -1], [0, 1], [1, -1], [1, 1]]) {
      base.push(...p);
      seeds.push(...s);
      corner.push(...c);
      shape.push(...sh);
    }
    index.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4 + 1, i * 4 + 3, i * 4 + 2);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(base, 3));
  geo.setAttribute("aSeed", new THREE.Float32BufferAttribute(seeds, 3));
  geo.setAttribute("aCorner", new THREE.Float32BufferAttribute(corner, 2));
  geo.setAttribute("aShape", new THREE.Float32BufferAttribute(shape, 2));
  geo.setIndex(index);
  const uniforms = {
    uTravel: { value: 0 }, uAmount: { value: 0 }, uShare: { value: 1 }, uTurb: { value: 0 }, uPhase: { value: 0 },
    uFocal: { value: 1000 }, uColor: { value: INK.clone() }, uView: { value: VIEWPORT },
    uHalf: { value: new THREE.Vector2(...half) },
  };
  const mesh = new THREE.Mesh(
    geo,
    new THREE.ShaderMaterial({
      uniforms,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      vertexShader: /* glsl */ `
        uniform float uTravel, uAmount, uShare, uTurb, uPhase, uFocal; uniform vec2 uView, uHalf;
        attribute vec3 aSeed; attribute vec2 aCorner; attribute vec2 aShape;
        varying float vA; varying vec2 vUV;
        void main() {
          float k = 0.9 + 0.2 * aSeed.x;
          vec3 p = position;
          p.x += uTravel * k;
          // wrapped round the eye (x, z): every shot has its air, wherever the camera stands
          vec2 lo = cameraPosition.xz - uHalf;
          p.xz = lo + mod(p.xz - lo, 2.0 * uHalf);
          vec2 q = (p.xz - lo) / (2.0 * uHalf);
          float inside = smoothstep(0.0, 0.18, q.x) * smoothstep(1.0, 0.82, q.x) * smoothstep(0.0, 0.18, q.y) * smoothstep(1.0, 0.82, q.y);
          // the turbulence shakes the air (its phase read off the distance flown: frozen when time stops)
          p.y += uTurb * 28.0 * sin(uPhase * 2.1 + aSeed.z * 40.0);
          p.z += uTurb * 22.0 * sin(uPhase * 1.6 + aSeed.x * 31.0);
          vec4 a = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
          vec4 b = projectionMatrix * modelViewMatrix * vec4(p - vec3(aShape.x * k, 0.0, 0.0), 1.0);
          vUV = vec2(aCorner.x, aCorner.y);
          vA = 0.0;
          gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
          if (aSeed.z < uShare && a.w > ${g(near)} && b.w > ${g(near)}) {
            vec2 run = (b.xy / b.w - a.xy / a.w) * uView * 0.5;
            float l = length(run);
            vec2 n = l > 1e-3 ? vec2(-run.y, run.x) / l : vec2(0.0, 1.0);
            vec4 c = mix(a, b, aCorner.x);
            float px = ${world ? "aShape.y * uFocal / max(c.w, 1.0)" : "aShape.y"};
            c.xy += n * aCorner.y * (px / uView) * c.w;
            gl_Position = c;
            // behind the header it melts into the black; a streak seen end-on (a dot) is not drawn
            float header = 1.0 - 0.85 * smoothstep(0.42, 0.58, c.y / c.w);
            vA = ${g(alpha)} * aSeed.y * inside * uAmount * smoothstep(6.0, 40.0, l) * clamp(${g(near * 4)} / c.w, 0.25, 1.0)
               * smoothstep(${g(near)}, ${g(near * 3)}, min(a.w, b.w)) * header;
          }
        }`,
      fragmentShader: /* glsl */ `
        uniform vec3 uColor; varying float vA; varying vec2 vUV;
        void main() {
          float across = 1.0 - vUV.y * vUV.y;
          float along = ${world ? "sin(3.14159 * clamp(vUV.x, 0.0, 1.0))" : "1.0 - vUV.x"};
          gl_FragColor = vec4(uColor * vA * across * along, 1.0);
        }`,
    }),
  );
  mesh.frustumCulled = false;
  mesh.renderOrder = 6;
  return { mesh, uniforms };
}

export function buildCiel() {
  const group = new THREE.Group();
  group.name = "ciel";
  const sunDir = new THREE.Vector3(...SUN.dir).normalize();
  const U = {
    uSun: { value: sunDir },
    uInk: { value: INK.clone().convertSRGBToLinear() },
    uFlown: { value: 0 },
  };
  group.add(makeDome(U));
  // the fine streaks: close air, fast (≈ 12 per 100 m² of picture round the eye)
  const streaks = makeAir({ count: 520, seed: 68, half: [3200, 3200], yRange: [-1400, 1500], len: [500, 1400], width: [2.8, 3.4], world: false, alpha: 0.6, near: 600 });
  // the wisps: pale veils of cloud passing near the aircraft, a little under them
  const wisps = makeAir({ count: 70, seed: 680, half: [9000, 9000], yRange: [-2600, 300], len: [1800, 4500], width: [35, 120], world: true, alpha: 0.32, near: 1100 });
  group.add(streaks.mesh, wisps.mesh);

  const A = {};
  A.sun = new THREE.Object3D();
  A.sun.position.copy(sunDir).multiplyScalar(80000);
  group.add(A.sun);

  return {
    group, A,
    update(P, time, px) {
      U.uFlown.value = P.flown;
      const travel = P.flown * 100; // cm
      const phase = P.flown / FLIGHT.ms; // seconds of flight
      const su = streaks.uniforms;
      su.uTravel.value = travel;
      su.uAmount.value = smooth(0, 0.35, P.streak);
      su.uShare.value = 0.25 + 0.75 * P.streak;
      su.uTurb.value = P.turb;
      su.uPhase.value = phase;
      su.uFocal.value = px;
      const wu = wisps.uniforms;
      wu.uTravel.value = travel * 0.98;
      wu.uAmount.value = smooth(0.1, 0.6, P.streak);
      wu.uShare.value = 0.3 + 0.7 * P.streak;
      wu.uTurb.value = P.turb * 2;
      wu.uPhase.value = phase * 0.6;
      wu.uFocal.value = px;
      void time;
    },
  };
}

/* ───────────────────────────────────────────────────────────── the next file: a dead battery and a booster */

export function buildNext() {
  const group = new THREE.Group();
  group.name = "next";
  const A = {};
  const [bw, bh, bd] = NEXT.battery.size; // 27 × 19 × 17.5
  const lidH = 2;
  const caseH = bh - lidH;

  /* ── the battery, in X-ray: the case and its lid of glass, the six cells solid inside ── */
  const battery = new THREE.Group();
  battery.name = "battery";
  group.add(battery);
  const caseGeo = box(bw, caseH, bd, 0.8);
  const lidGeo = box(bw + 0.5, lidH, bd + 0.5, 0.5);
  const shellMat = glass(BRAND.ink, { base: 0.004, rim: 0.24, power: 2.6, edge: 0.45, spec: 0.35, through: 0.22 });
  const caseMesh = new THREE.Mesh(caseGeo, shellMat);
  caseMesh.position.y = caseH / 2;
  const lidMesh = new THREE.Mesh(lidGeo, shellMat);
  lidMesh.position.y = caseH + lidH / 2;
  battery.add(caseMesh, lidMesh);
  asShell([caseMesh, lidMesh], 20);
  for (const [geo, y] of [[caseGeo, caseH / 2], [lidGeo, caseH + lidH / 2]]) {
    const e = edgesOf(geo, { width: 2, opacity: 0.55 });
    e.position.y = y;
    battery.add(e);
  }
  // the six cells: dark plate stacks, a lead strap across each pair
  const cellMat = solid(new THREE.Color(0.075, 0.08, 0.088), { rough: 0.75 });
  const cellTopMat = solid(new THREE.Color(0.16, 0.165, 0.17), { rough: 0.6 });
  const leadMat = solid(new THREE.Color(0.46, 0.47, 0.48), { rough: 0.45, metal: 0.35 });
  const cw = (bw - 2.2) / 6;
  for (let i = 0; i < 6; i++) {
    const x = -bw / 2 + 1.1 + cw * (i + 0.5);
    const cell = new THREE.Mesh(box(cw - 0.45, caseH - 3.2, bd - 2.2, 0.3), cellMat);
    cell.position.set(x, 1.0 + (caseH - 3.2) / 2, 0);
    const top = new THREE.Mesh(box(cw - 0.6, 0.5, bd - 2.6, 0.15), cellTopMat);
    top.position.set(x, caseH - 1.95, 0);
    battery.add(cell, top);
    if (i < 5) {
      const strap = new THREE.Mesh(box(1.6, 0.8, 2.2, 0.2), leadMat);
      strap.position.set(x + cw / 2, caseH - 1.4, (i % 2 ? -1 : 1) * 4.5);
      battery.add(strap);
    }
  }
  // the terminals: solid lead posts on bosses; + (the first) nearer the booster
  const postMat = solid(new THREE.Color(0.5, 0.5, 0.5), { rough: 0.42, metal: 0.4 });
  const bossMat = solid(new THREE.Color(0.2, 0.205, 0.21), { rough: 0.6 });
  const deadMat = glow(BRAND.signal, 1.4, { additive: true });
  const posts = [];
  NEXT.battery.terminals.forEach(([x, , z]) => {
    const boss = new THREE.Mesh(cyl(1.9, 0.7, 0.15, 40), bossMat);
    boss.position.set(x, bh + 0.35, z);
    const post = new THREE.Mesh(cyl(1.05, 2.6, 0.12, 40, 0.88), postMat);
    post.position.set(x, bh + 0.7 + 1.3, z);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(2.05, 0.2, 10, 48), deadMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.set(x, bh + 0.72, z);
    battery.add(boss, post, ring);
    posts.push(post);
  });
  // the + moulded in the lid, beside the + terminal
  const markMat = solid(new THREE.Color(0.62, 0.6, 0.56), { rough: 0.6 });
  const [px0, , pz0] = NEXT.battery.terminals[0];
  for (const [w, d] of [[2.6, 0.6], [0.6, 2.6]]) {
    const m = new THREE.Mesh(box(w, 0.3, d, 0.1), markMat);
    m.position.set(px0 - 4.2, bh + 0.15, pz0 - 0.5);
    battery.add(m);
  }
  // the charge eye (the built-in hydrometer): its ring signal, its window empty — dead
  const eyeWin = new THREE.Mesh(cyl(1.05, 0.3, 0.08, 32), solid(new THREE.Color(0.04, 0.04, 0.045), { rough: 0.2 }));
  eyeWin.position.set(2, bh + 0.15, -3.5);
  const eyeRing = new THREE.Mesh(new THREE.TorusGeometry(1.25, 0.22, 10, 40), deadMat);
  eyeRing.rotation.x = Math.PI / 2;
  eyeRing.position.set(2, bh + 0.32, -3.5);
  battery.add(eyeWin, eyeRing);

  /* ── the pocket booster: solid, generic, no brand, no text ── */
  const [bx, , bz] = NEXT.booster.at;
  const [kw, kl, kt] = NEXT.booster.size; // 8 wide, 17 long, 3.5 thick: it lies flat, its long side to the camera
  const booster = new THREE.Group();
  booster.name = "booster";
  booster.position.set(bx, 0, bz);
  booster.rotation.y = -0.61; // its long axis (local x) across the picture seen from VIEW.next
  group.add(booster);
  const bodyMat = solid(new THREE.Color(0.085, 0.088, 0.095), { rough: 0.62 });
  const bandMat = solid(new THREE.Color(0.24, 0.245, 0.25), { rough: 0.5, metal: 0.2 });
  const faceMat = solid(new THREE.Color(0.2, 0.205, 0.215), { rough: 0.35, coat: 0.4 });
  const ledMat = solid(new THREE.Color(0.2, 0.21, 0.22), { rough: 0.15 });
  const portMat = solid(new THREE.Color(0.02, 0.02, 0.022), { rough: 0.8 });
  const body = new THREE.Mesh(box(kl, kt, kw, 1.3), bodyMat);
  body.position.y = kt / 2;
  const band = new THREE.Mesh(box(kl + 0.25, 0.7, kw + 0.25, 0.3), bandMat);
  band.position.y = kt * 0.55;
  const face = new THREE.Mesh(box(kl - 3.2, 0.25, kw - 2.4, 0.6), faceMat);
  face.position.y = kt + 0.05;
  booster.add(body, band, face);
  for (const dx of [-5.2, -3.6]) {
    const led = new THREE.Mesh(cyl(0.38, 0.3, 0.05, 20), ledMat);
    led.position.set(dx, kt + 0.2, -1.6);
    booster.add(led);
  }
  const button = new THREE.Mesh(cyl(0.9, 0.45, 0.12, 28), bandMat);
  button.position.set(-4.4, kt + 0.25, 1.4);
  const port = new THREE.Mesh(box(0.6, 1.4, 3.2, 0.2), portMat);
  port.position.set(kl / 2 + 0.05, kt / 2, 0);
  booster.add(button, port);

  /* ── the red cable: a tube from the booster's port to the clamp, drawn from 0 to 1 ── */
  const portWorld = new THREE.Vector3(kl / 2 + 0.8, kt / 2, 0).applyAxisAngle(new THREE.Vector3(0, 1, 0), booster.rotation.y).add(booster.position);
  const [tx, , tz] = NEXT.battery.terminals[0];
  const postTop = bh + 0.7 + 2.6;
  // the clamp: local +z runs from the jaws (z 0) back to the handles (z ≈ 9); it bites the post from the front, tilted up
  const CL = 10;
  const clampTilt = -0.24;
  const clampQ = new THREE.Quaternion().setFromEuler(new THREE.Euler(clampTilt, 0.12, 0));
  const bite = new THREE.Vector3(tx, postTop - 1.1, tz); // where the jaws close: high on the post
  const jawsAt = new THREE.Vector3(0, 0, 1.1).applyQuaternion(clampQ);
  const clampHome = bite.clone().sub(jawsAt);
  const rear = new THREE.Vector3(0, 0, CL).applyQuaternion(clampQ).add(clampHome);
  const curve = new THREE.CatmullRomCurve3([
    // from the port it lies on the bench, curls to the front of the battery and hangs down it from the clamp
    portWorld,
    new THREE.Vector3(portWorld.x + 3, 0.85, portWorld.z + 0.6),
    new THREE.Vector3(-18, 0.85, 17.5),
    new THREE.Vector3(-14.5, 0.95, 12.5),
    new THREE.Vector3(-12.6, 3.2, bd / 2 + 1.1),
    new THREE.Vector3(-11.4, 9.5, bd / 2 + 0.95),
    new THREE.Vector3(-10.2, 16.5, bd / 2 + 1.2),
    new THREE.Vector3(rear.x - 0.4, rear.y - 3.0, rear.z - 0.2),
    rear,
  ], false, "centripetal");
  const TUB = 220, RAD = 12;
  const cableMat = solid(SIGNAL.clone().multiplyScalar(0.8), { rough: 0.45, coat: 0.5 });
  const cableGeo = new THREE.TubeGeometry(curve, TUB, NEXT.cable.r, RAD, false);
  const cable = new THREE.Mesh(cableGeo, cableMat);
  group.add(cable);
  const SAMPLES = 120;
  const along = [], tang = [];
  for (let i = 0; i <= SAMPLES; i++) {
    along.push(curve.getPointAt(i / SAMPLES));
    tang.push(curve.getTangentAt(i / SAMPLES));
  }

  /* ── the clamp: steel jaws, red handles ── */
  const clamp = new THREE.Group();
  clamp.name = "clamp";
  group.add(clamp);
  const steel = solid(new THREE.Color(0.62, 0.6, 0.57), { rough: 0.38, metal: 0.45 });
  const red = solid(SIGNAL.clone().multiplyScalar(0.85), { rough: 0.5, coat: 0.3 });
  const PIV = 5.2; // the pivot, along z
  const upper = new THREE.Group();
  upper.position.set(0, 0.35, PIV);
  const lower = new THREE.Group();
  lower.position.set(0, -0.35, PIV);
  clamp.add(upper, lower);
  for (const [half, sgn] of [[upper, 1], [lower, -1]]) {
    const jaw = new THREE.Mesh(box(2.0, 0.7, 5.4, 0.22), steel);
    jaw.position.set(0, sgn * 0.3, -PIV + 2.6);
    const tooth = new THREE.Mesh(box(1.8, 0.4, 0.6, 0.1), steel);
    tooth.position.set(0, -sgn * 0.15, -PIV + 0.4);
    const handle = new THREE.Mesh(box(2.7, 1.25, 5.0, 0.5), red);
    handle.position.set(0, sgn * 1.05, 2.7);
    handle.rotation.x = sgn * 0.12;
    half.add(jaw, tooth, handle);
  }
  const pivot = new THREE.Mesh(cyl(0.5, 2.8, 0.08, 20), steel);
  pivot.rotation.z = Math.PI / 2;
  pivot.position.z = PIV;
  clamp.add(pivot);

  A.battery = new THREE.Object3D();
  A.battery.position.set(0, bh / 2, 0);
  A.plus = new THREE.Object3D();
  A.plus.position.set(tx, postTop, tz);
  A.booster = booster;
  A.clamp = clamp;
  group.add(A.battery, A.plus);

  const Z = new THREE.Vector3(0, 0, 1);
  const tmp = new THREE.Vector3();
  const qRide = new THREE.Quaternion();
  return {
    group, A,
    update(P, time, px) {
      const k = Math.min(1, Math.max(0, P.cable));
      // the cable unrolls from the booster
      const segs = Math.round(k * TUB);
      cableGeo.setDrawRange(0, segs * RAD * 6);
      cable.visible = segs > 0;
      // the clamp rides the cable's head, jaws first; near the end it turns onto the post
      const f = k * SAMPLES;
      const i = Math.min(SAMPLES - 1, Math.floor(f));
      const u = f - i;
      tmp.lerpVectors(along[i], along[i + 1], u);
      qRide.setFromUnitVectors(Z, tmpNeg.copy(tang[i]).negate()); // local +z (jaws → handles) points back down the cable
      const settle = smooth(0.82, 1, k);
      clamp.quaternion.copy(qRide).slerp(clampQ, settle);
      // the clamp's rear sits on the cable's head
      clamp.position.copy(tmp).sub(tmpNeg.set(0, 0, CL).applyQuaternion(clamp.quaternion));
      // closing on the post: from 3 cm above, the jaws open → shut
      const c = Math.min(1, Math.max(0, P.clamp));
      clamp.position.y += 2 * (1 - c) * settle;
      const open = 0.42 * (1 - c);
      upper.rotation.x = -open;
      lower.rotation.x = open * 0.35;
      clamp.visible = k > 0.01;
      // dead: the terminals' rings and the charge eye (signal); never comes back here
      deadMat.opacity = Math.min(1, Math.max(0, P.dead));
      deadMat.visible = P.dead > 0.01;
      void time; void px;
    },
  };
}
const tmpNeg = new THREE.Vector3();
