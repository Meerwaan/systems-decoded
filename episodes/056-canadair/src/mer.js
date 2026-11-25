// DOSSIER 056 — Canadair : THE SEA, THE EVENING SKY, THE SPRAY, THE WAKE, THE MARKS ON THE WATER.
//   buildMer() → { group, wash, A, update(P, time, px, camera) }
//   group  in the MAP's frame (plan.js; world.js puts it under the map, which slides by `run`, turns by `over`, sinks
//          by `alt`): the sky dome at infinity, the sea (a disc that follows the eye, opaque: it hides what is under the
//          surface), the glass skin of the two windows (`seethru` under the hull, `clear` round the diver), the marks
//   wash   in the PLANE's place at the sea's level, without its attitude (world.js sets it at y −alt·100): the sheets of
//          spray from the hull, the two rooster tails behind the scoops, a float's spray — sheets with a core and
//          droplets drawn as streaks, all moved by the STORY's time (`run` / the run's speed): `run` held, they freeze
//   P: sea run over alt pitch bank spray floatL floatR wake strip axis gap500 clear seethru fire boatX
//
// HOW THE SEA IS DRAWN (after 015/carrier.js « at infinity », L05/hudson.js « uToGeo »): every pixel of water is where
// the eye's ray meets the map's plane y 0, computed in the MAP's frame (the inverse of the group's world matrix), so
// the pattern slides with `run` exactly as the map does and stays right when `over` turns the map. The waves are
// slopes, not heights: each size leaves (into a statistical roughness) before it gets under six pixels — the sea
// melts into a smooth grey toward the horizon and never shimmers. The chop is made of WIND STREAKS along the run (the
// plane scoops into the wind): moving along their own length at 36 m/s, they slide, they never hop. The light is a
// mirror of the evening sky (dark above, the air pale where the sun has set, map −z), of the dark hill (it hides the
// sky's glow from the water) and of the FIRE on its flank: a column of signal light on the water under the front,
// broken by the waves. The dome is drawn first (opaque, no depth): the sea disc and the plane draw over it; past the
// disc's edge, the dome draws the same water, so there is no seam.
//
// COLOURS: ink (the sky, the water, the foam, the spray, the 400 m and the axis) · veille (the 500 m to your boat) ·
// signal (the fire, its glow, its reflection). No blue anywhere.
import * as THREE from "three";
import { BRAND } from "@kit/brand.js";
import { rng } from "@kit/rng.js";
import {
  DEG, PIVOT, HULL, STEP, afterY, SCOOP, FLOAT, WATER, TOUCH, STRIP, AXIS, SAFE, BOAT, DIVER, HILL, hillY, FRONT, DROP,
} from "./plan.js";

const INK = new THREE.Color(BRAND.ink);
const SIGNAL = new THREE.Color(BRAND.signal);
const VEILLE = new THREE.Color(BRAND.veille);
const BG = new THREE.Color(BRAND.bg);
const MPS = WATER.run / WATER.seconds; //    m/s: the story's speed on the run (≈ 34)
const AIRV = MPS * 100; //                    cm/s: the air, in the plane's frame, goes aft at it
const DISC_R = 1200000; //                    12 km of real water round the eye (the camera sees 15 km)
const FLAME_Y = hillY((FRONT.x0 + FRONT.x1) / 2, FRONT.z) + 1500; // the flames' height over the sea (the front's foot + ≈ 15 m)
const SEETHRU_R = 1500; //                    the window under the hull (≈ 15 m round the step)
const CLEAR_R = 1300; //                      the window round the diver
const clamp01 = (x) => Math.min(1, Math.max(0, x));
const smooth = (a, b, x) => { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); };

/* ───────────────────────────────────────────────────────────── the water and the sky (GLSL, shared) */
const SEA_GLSL = /* glsl */ `
  uniform mat4 uToGeo;
  uniform vec3 uInk, uSignal, uVeille, uBg;
  uniform float uSea, uTs, uFire, uShore, uWashK, uPool, uDiscR;
  uniform vec4 uFireSeg, uHill, uPlane, uHull, uFloat, uWake, uWinA, uWinB, uStrip, uAxis, uGap;
  #define PI 3.14159265
  float hash1(float n) { return fract(sin(n * 12.9898 + 4.1414) * 43758.5453); }
  float sq(float x) { return x * x; }

  /* the slopes of the sea: long waves across the run, wind streaks along it; what the pixel cannot hold goes to v */
  vec2 wave(vec2 p, vec2 k, float lam, float s, float c, float fp, inout float v) {
    float keep = 1.0 - smoothstep(lam / 16.0, lam / 6.0, fp);
    v += (1.0 - keep) * 0.5 * s * s;
    float ph = (dot(k, p) - c * uTs) * (6.2831853 / lam);
    float grp = 0.65 + 0.35 * sin(dot(vec2(k.y, -k.x), p) * (6.2831853 / (lam * 4.7)) + lam);
    return k * (s * keep * grp * cos(ph));
  }
  vec2 streak(vec2 p, float lamX, float lamZ, float s, float seed, float fx, inout float v) {
    float keep = 1.0 - smoothstep(lamX / 16.0, lamX / 6.0, fx);
    v += (1.0 - keep) * 0.5 * s * s;
    float ph = p.x * (6.2831853 / lamX) + 2.4 * sin(p.y / lamZ + seed) + 1.1 * sin(p.y / (lamZ * 0.41) + seed * 2.3);
    float grp = 0.55 + 0.45 * sin(p.y / (lamZ * 1.9) + p.x / (lamX * 6.3) + seed * 3.1);
    return vec2(s * keep * grp * cos(ph), 0.0);
  }
  vec2 seaSlope(vec2 p, float fx, float fp, out float v) {
    v = 0.0008; // the capillaries: never drawn, always there
    vec2 g = wave(p, vec2(0.28, 0.96), 4200.0, 0.05, 900.0, fp, v);
    g += wave(p, vec2(-0.47, 0.883), 2600.0, 0.04, 700.0, fp, v);
    g += wave(p, vec2(0.6, 0.8), 1500.0, 0.03, 520.0, fp, v);
    g += wave(p, vec2(0.87, 0.5), 520.0, 0.025, 300.0, fp, v); // short, crossing the run at 60°: they break the glints, slow across it
    g += wave(p, vec2(-0.8, 0.6), 340.0, 0.02, 250.0, fp, v);
    g += streak(p, 820.0, 2600.0, 0.022, 1.7, fx, v);
    g += streak(p, 330.0, 1700.0, 0.026, 4.1, fx, v);
    g += streak(p, 140.0, 950.0, 0.026, 2.9, fx, v);
    return g;
  }

  /* the evening sky, a direction d of the map seen from e: dark above; the air pale low where the sun has set (−z);
     two thin strata of cloud; low over the front, the fire's glow, and the clouds above it lit from under */
  vec3 skyCol(vec3 d, vec3 e, float glowK) {
    float up = max(d.y, 0.0);
    float azS = atan(d.x, -d.z + 1e-6);
    float sunset = sq(0.5 + 0.5 * cos(azS));
    float air = (0.008 + 0.11 * sunset) * exp(-up / 0.07) + (0.018 + 0.15 * sunset) * exp(-up / 0.01);
    float azD = atan(d.x, d.z + 1e-6);
    float w1 = smoothstep(0.4, 0.95, 0.5 + 0.5 * sin(azD * 9.0 + 0.6) * sin(azD * 23.0 + 1.6));
    float w2 = smoothstep(0.35, 0.9, 0.5 + 0.5 * sin(azD * 6.0 + 2.1) * sin(azD * 15.0 + 3.9));
    float c1 = exp(-sq((up - 0.03) / 0.007)) * w1;
    float c2 = exp(-sq((up - 0.075) / 0.014)) * w2;
    vec3 tf = vec3(0.5 * (uFireSeg.x + uFireSeg.y), uFireSeg.w, uFireSeg.z) - e;
    float dist = max(length(tf.xz), 100.0);
    float dAz = abs(mod(azD - atan(tf.x, tf.z + 1e-6) + PI, 2.0 * PI) - PI);
    float wAz = clamp(atan(0.5 * (uFireSeg.y - uFireSeg.x) + 20000.0, dist), 0.2, 3.0);
    float near = exp(-sq(dAz / wAz));
    float elF = clamp(atan(tf.y, dist), 0.0, 0.5);
    float glow = uFire * near * exp(-max(up - elF, 0.0) / 0.03) * smoothstep(-0.004, 0.004, d.y);
    vec3 col = uBg + uInk * (air + (c1 * 0.045 + c2 * 0.03) * (0.25 + 0.75 * sunset));
    col += uSignal * glowK * (glow * 0.13 + (c1 * 0.4 + c2 * 0.5) * near * uFire * 0.12);
    return col;
  }

  /* the fire as the water mirrors it: the front's flames, brightest a little east of its middle, breathing slowly
     (story time: they freeze with the run) — the dark hill above them hides the sky's glow from the water */
  float flameAt(float x) {
    float c = ${DROP.x.toFixed(1)}; // the hottest flames: where the water will land (cote.js puts its tallest there)
    float k = 0.04 + 0.12 * exp(-sq((x - c) / 12000.0)) + 0.9 * exp(-sq((x - c) / 3200.0));
    k *= 0.78 + 0.22 * sin(x / 6100.0 + uTs * 0.9) * sin(x / 2300.0 - uTs * 1.4 + 1.0);
    return k * smoothstep(uFireSeg.x - 3000.0, uFireSeg.x + 6000.0, x) * (1.0 - smoothstep(uFireSeg.y - 6000.0, uFireSeg.y + 3000.0, x));
  }
  float fireRefl(vec3 p, vec3 r, float sig) {
    float dz = uFireSeg.z - p.z;
    if (dz <= 0.0 || r.z <= 0.01) return 0.0;
    vec3 hit = p + r * (dz / r.z);
    float tolY = 1800.0 + dz * (0.004 + 1.4 * sig);
    float ey = (hit.y - uFireSeg.w) / tolY;
    float energy = clamp((1800.0 + dz * 0.004) / tolY, 0.0, 1.0);
    return exp(-ey * ey) * flameAt(hit.x) * mix(energy, sqrt(energy), 0.5);
  }
  float hillBlock(vec3 p, vec3 r) {
    float dz = uHill.y - p.z;
    if (dz <= 0.0 || r.z <= 0.01) return 0.0;
    vec3 hit = p + r * (dz / r.z);
    float span = smoothstep(uHill.z, uHill.z + 20000.0, hit.x) * (1.0 - smoothstep(uHill.w - 20000.0, uHill.w, hit.x));
    float top = uHill.x * (1.0 + 0.12 * sin(hit.x / 37000.0) + 0.07 * sin(hit.x / 14000.0 + 1.3));
    return span * (1.0 - smoothstep(top * 0.85, top * 1.05, hit.y));
  }

  /* lines painted by the picture on the water: never thinner than px pixels, thinner far away than near */
  float bar(float dist, float halfW, float fw, float px) {
    float hw = max(halfW, 0.5 * px * fw);
    return 1.0 - smoothstep(hw - 0.7 * fw, hw + 0.7 * fw, abs(dist));
  }
  float within(float x, float a, float b, float fw) {
    return smoothstep(a - fw, a + fw, x) * (1.0 - smoothstep(b - fw, b + fw, x));
  }
  float windowAt(vec2 q) {
    float a = uWinA.w * (1.0 - smoothstep(uWinA.z - 250.0, uWinA.z, length(q - uWinA.xy)));
    float b = uWinB.w * (1.0 - smoothstep(uWinB.z - 250.0, uWinB.z, length(q - uWinB.xy)));
    return max(a, b);
  }
  /* foam is made of filaments along the run, fixed on the water (they slide along themselves) */
  float filament(vec2 q, float cell, float lz, float seed, float fx) {
    float c = q.x / cell;
    float r = hash1(floor(c) + seed);
    float fw = max(fx / cell, 1e-4);
    float f = abs(fract(c) - 0.5) * 2.0;
    float w = 0.25 + 0.4 * r;
    float line = (1.0 - smoothstep(w - 2.0 * fw, w + 2.0 * fw, f)) * smoothstep(0.15, 0.65, 0.5 + 0.5 * sin(q.y / (lz * (0.7 + 0.6 * r)) + r * 6.2831));
    return mix(0.3, line, 1.0 - smoothstep(0.12, 0.4, fw));
  }

  /* the water at p (map, y 0) seen from e above it; full: with the foam, the pool of light and the marks */
  vec3 seaAbove(vec3 p, vec3 e, float fx, float fz, float full) {
    vec3 d = normalize(p - e);
    float fp = max(fx, fz);
    float hd = uPlane.z;
    float right = -hd * (p.x - uPlane.x);
    float aft = -hd * (p.z - uPlane.y);
    float v;
    vec2 g = seaSlope(p.xz, fx, fp, v);
    v += 0.012 * uWashK * exp(-sq(right / 1700.0) - sq((aft - 900.0) / 1900.0)); // the propellers' wash, flying low
    float sig = sqrt(v);
    vec3 n = normalize(vec3(-g.x, 1.0, -g.y));
    vec3 r = reflect(d, n);
    r.y = abs(r.y);
    vec3 rr = normalize(vec3(r.x, r.y + 0.002 + 0.8 * sig, r.z)); // the facets a grazing eye sees lean toward it: they mirror higher
    float cosT = clamp(dot(-d, n), 0.0, 1.0);
    float F = 0.02 + 0.98 * pow(1.0 - cosT, 5.0);
    vec3 sky = mix(skyCol(rr, p, 0.25), uBg * 1.15, hillBlock(p, rr)); // the water carries the fire's own light, not the sky's glow
    vec3 col = uBg * 0.5 + F * sky;
    col += uSignal * (uFire * F * 2.6 * fireRefl(p, rr, sig));
    if (full < 0.5) return col;

    float fil = max(filament(p.xz, 70.0, 900.0, 1.3, fx), filament(p.xz, 260.0, 2300.0, 5.1, fx));
    float foam = 0.0;
    // the wake: from where the hull touched to the plane, pale, widening and fading with its age
    if (uWake.x > 0.001) {
      float a = p.z - uWake.z;
      float hw = 170.0 + 0.045 * max(a, 0.0);
      float inW = smoothstep(uWake.z - 200.0, uWake.z + 700.0, p.z) * (1.0 - smoothstep(uWake.y - 1500.0, uWake.y + 400.0, p.z));
      float lat = 1.0 - smoothstep(hw * 0.5, hw, abs(p.x - uPlane.x));
      float age = 0.7 * exp(-max(a, 0.0) / 32000.0) + 0.3 * exp(-max(a, 0.0) / 140000.0);
      foam += uWake.x * inW * lat * age * (0.16 + 0.62 * fil);
    }
    float c = uHull.z;
    if (c > 0.001) {
      float ar = abs(right);
      // churned water right behind the step
      float ab = aft - uPlane.w;
      foam += c * exp(-max(ab, 0.0) / 1100.0) * step(-60.0, ab) * (1.0 - smoothstep(130.0, 300.0 + 0.06 * max(ab, 0.0), ar)) * (0.55 + 0.45 * fil) * 1.1;
      // the wetted footprint's rim, from the bow's touch to the step
      float t = clamp((aft - uHull.x) / max(uPlane.w - uHull.x, 1.0), 0.0, 1.0);
      float hwF = uHull.y * sqrt(t);
      float inF = smoothstep(uHull.x - 80.0, uHull.x + 40.0, aft) * (1.0 - smoothstep(uPlane.w + 40.0, uPlane.w + 200.0, aft));
      foam += c * inF * exp(-sq((ar - hwF) / (30.0 + 50.0 * t))) * 1.2;
      // the two arms of the bow wave, opening aft
      float ao = aft - uHull.x;
      float arm = 40.0 + 0.19 * max(ao, 0.0);
      foam += c * step(0.0, ao) * exp(-sq((ar - arm) / (45.0 + 0.035 * max(ao, 0.0)))) * exp(-ao / 3600.0) * (0.45 + 0.55 * fil) * 0.9;
      // where the rooster tails fall back
      foam += c * uHull.w * 0.4 * exp(-sq((aft - 2700.0) / 1500.0) - sq(right / 380.0)) * fil;
    }
    // a float in the water: its own patch and its own small wave
    for (int i = 0; i < 2; i++) {
      float k = i == 0 ? uFloat.x : uFloat.y;
      if (k > 0.001) {
        float xf = (i == 0 ? -1.0 : 1.0) * uFloat.z;
        float ax = abs(right - xf), ao = aft - uFloat.w;
        foam += k * exp(-sq(ax / 70.0) - sq(ao / 190.0)) * 0.9;
        foam += k * step(0.0, ao) * exp(-sq((ax - 40.0 - 0.16 * ao) / (35.0 + 0.04 * ao))) * exp(-ao / 1700.0) * (0.45 + 0.55 * fil) * 0.8;
      }
    }
    // the shore
    foam += 0.22 * exp(-sq((uShore - p.z - 300.0) / max(320.0, 2.0 * fz))) * (0.5 + 0.5 * fil);
    col += uInk * clamp(foam, 0.0, 1.3) * 0.36;
    // a pool of light on the water round the plane (the spray lights it): the dark hull reads on it
    col += uInk * uPool * 0.03 * exp(-sq(right / 2400.0) - sq((aft - 400.0) / 2600.0));

    // the marks
    float px = mix(4.5, 10.0, smoothstep(4000.0, 160000.0, e.y));
    float ink = 0.0, fill = 0.0, veil = 0.0;
    if (uStrip.x > 0.001) { // the 400 m: two lines, their ends, a tick every 100 m, the band faintly filled
      float k = uStrip.x, z0 = uStrip.y, z1 = uStrip.z, hw = uStrip.w;
      float zd = mix(z0, z1, smoothstep(0.0, 0.8, k));
      float along = within(p.z, zd, z0, fz);
      float lines = bar(abs(p.x) - hw, 45.0, fx, px) * along;
      float across = within(p.x, -hw, hw, fx);
      float ends = max(bar(p.z - z0, 35.0, fz, px), bar(p.z - z1, 35.0, fz, px) * smoothstep(0.75, 0.95, k)) * across;
      float tz = (fract(p.z / 10000.0 + 0.5) - 0.5) * 10000.0;
      float ticks = bar(tz, 25.0, fz, px * 0.8) * within(abs(p.x), hw, hw + 700.0, fx) * within(p.z, zd + 200.0, z0 - 200.0, fz) * (1.0 - smoothstep(800.0, 2500.0, fz));
      ink = max(ink, max(max(lines, ends), ticks * 0.8) * smoothstep(0.0, 0.2, k));
      fill += 0.05 * k * within(abs(p.x), -1.0, hw, fx) * along;
    }
    if (uAxis.x > 0.001) { // the whole axis (> 1 km): a line drawing itself, its ends, the corridor faintly filled
      float k = uAxis.x, a0 = uAxis.y, a1 = uAxis.z, hw = uAxis.w;
      float zd = mix(a0, a1, smoothstep(0.0, 1.0, k));
      float along = within(p.z, zd, a0, fz);
      float across = within(p.x, -hw, hw, fx);
      float line = bar(p.x, 45.0, fx, px) * along;
      float ends = max(bar(p.z - a0, 45.0, fz, px), bar(p.z - a1, 45.0, fz, px) * smoothstep(0.96, 1.0, k)) * across;
      float head = exp(-sq(p.x / (2.5 * px * fx + 60.0)) - sq((p.z - zd) / (2.5 * px * fz + 60.0))) * (1.0 - smoothstep(0.97, 1.0, k));
      ink = max(ink, max(line, ends) * smoothstep(0.0, 0.1, k));
      fill += 0.022 * k * across * along + head * 0.9;
    }
    if (uGap.x > 0.001 && uGap.y > 20.0) { // the 500 m: a dimension line from the axis to your boat, its arrows, its ticks
      float k = uGap.x, xb = uGap.y, zb = uGap.z;
      float La = min(max(900.0, 26.0 * fx), xb * 0.3);
      float Wa = La * 0.4;
      float dz = abs(p.z - zb);
      float line = bar(p.z - zb, 28.0, fz, px) * within(p.x, La * 0.5, xb - La * 0.5, fx);
      float a1 = within(p.x, 0.0, La, fx) * (1.0 - smoothstep(-fz, fz, dz - Wa * clamp(p.x / La, 0.0, 1.0)));
      float a2 = within(p.x, xb - La, xb, fx) * (1.0 - smoothstep(-fz, fz, dz - Wa * clamp((xb - p.x) / La, 0.0, 1.0)));
      float Le = max(1800.0, 34.0 * fz);
      float ext = max(bar(p.x, 28.0, fx, px), bar(p.x - xb, 28.0, fx, px)) * within(p.z, zb - Le, zb + Le, fz);
      veil = max(max(line, max(a1, a2)), ext * 0.85) * smoothstep(0.0, 0.25, k);
    }
    col += uInk * fill;
    col = mix(col, uInk * 0.85, clamp(ink, 0.0, 1.0));
    col = mix(col, uVeille * 0.95, clamp(veil, 0.0, 1.0));
    return col;
  }

  /* under the surface, looking up at p: the sky through Snell's window, the dark mirror outside it, the murk */
  vec3 seaBelow(vec3 p, vec3 e, float fx, float fz) {
    vec3 d = normalize(p - e);
    float v;
    vec2 g = seaSlope(p.xz, fx, max(fx, fz), v);
    float ripple = clamp(length(g) * 9.0, 0.0, 1.0); // the surface's undulations, lit from above
    float snell = smoothstep(0.62, 0.72, d.y);
    vec3 col = mix(uBg * 0.5 + uInk * (0.022 + 0.035 * ripple), skyCol(d, e, 1.0) * 0.8 + uInk * 0.05, snell);
    vec3 haze = uBg * 0.5 + uInk * 0.024;
    return mix(col, haze, 1.0 - exp(-length(p - e) / 2400.0));
  }
`;

const DISC_VS = /* glsl */ `
  uniform vec3 uOff;
  varying vec3 vMap;
  void main() {
    vMap = position + uOff;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }`;

const DISC_FS = /* glsl */ `
  ${SEA_GLSL}
  varying vec3 vMap;
  void main() {
    vec3 e = (uToGeo * vec4(cameraPosition, 1.0)).xyz;
    vec3 p = vec3(vMap.x, 0.0, vMap.z);
    float fx = max(fwidth(p.x), 0.01), fz = max(fwidth(p.z), 0.01);
    if (p.z > uShore) discard;          // the land: the coast (cote.js) draws it
    if (windowAt(p.xz) > 0.5) discard;  // the glass windows: what is under the surface shows
    vec3 col = e.y >= 0.0 ? seaAbove(p, e, fx, fz, 1.0) : seaBelow(p, e, fx, fz);
    gl_FragColor = vec4(mix(uBg, col, uSea), 1.0);
  }`;

const SKIN_FS = /* glsl */ `
  ${SEA_GLSL}
  varying vec3 vMap;
  void main() {
    vec3 e = (uToGeo * vec4(cameraPosition, 1.0)).xyz;
    vec3 p = vec3(vMap.x, 0.0, vMap.z);
    float fw = max(max(fwidth(p.x), fwidth(p.z)), 0.01);
    float win = windowAt(p.xz);
    float rim = max(uWinA.w * bar(length(p.xz - uWinA.xy) - uWinA.z + 125.0, 14.0, fw, 2.4),
                    uWinB.w * bar(length(p.xz - uWinB.xy) - uWinB.z + 125.0, 14.0, fw, 2.4));
    if (win < 0.02 && rim < 0.01) discard;
    vec3 col; float alpha;
    if (e.y >= 0.0) {
      vec3 d = normalize(p - e);
      float F = 0.02 + 0.98 * pow(1.0 - clamp(-d.y, 0.0, 1.0), 5.0);
      vec3 r = normalize(vec3(d.x, abs(d.y) + 0.05, d.z));
      col = F * skyCol(r, p, 0.25) + uSignal * (uFire * F * 1.6 * fireRefl(p, r, 0.06));
      alpha = win * (0.16 + 0.38 * F);
    } else {
      col = uInk * 0.02;
      alpha = win * 0.16;
    }
    col = mix(col, uInk * 0.55, rim);
    alpha = max(alpha, rim * 0.8);
    gl_FragColor = vec4(col, alpha * uSea);
  }`;

const DOME_VS = /* glsl */ `
  varying vec3 vDir;
  void main() {
    vDir = position; // the map's frame: the dome follows the eye, turns with the map, never with the camera
    vec4 c = projectionMatrix * vec4(mat3(viewMatrix) * (mat3(modelMatrix) * position) * 1000.0, 1.0);
    gl_Position = vec4(c.xy, c.w * 0.99999, c.w);
  }`;

const DOME_FS = /* glsl */ `
  ${SEA_GLSL}
  varying vec3 vDir;
  void main() {
    vec3 e = (uToGeo * vec4(cameraPosition, 1.0)).xyz;
    vec3 d = normalize(vDir);
    float t = clamp(abs(e.y) / max(abs(d.y), 1e-6), 0.0, 4.0e7);
    vec3 p = vec3(e.x + d.x * t, 0.0, e.z + d.z * t);
    float fx = max(fwidth(p.x), 0.01), fz = max(fwidth(p.z), 0.01);
    vec3 col;
    if (e.y < 0.0) {
      // under the surface: the window round the diver shows the sky; elsewhere the murk, lighter upward
      vec3 murk = uBg * 0.45 + uInk * (0.006 + 0.022 * smoothstep(-0.3, 0.5, d.y));
      col = d.y > 0.0 ? mix(murk, skyCol(d, e, 1.0) * 0.55, windowAt(p.xz) * exp(-t / 6000.0)) : murk;
    } else if (d.y >= 0.0) {
      col = skyCol(d, e, 1.0);
    } else {
      float hidden = step(t * length(d.xz), uDiscR * 0.97) * (1.0 - step(uShore, p.z)) * (1.0 - step(0.5, windowAt(p.xz)));
      if (hidden > 0.5) col = uBg; // the disc draws this water
      else if (p.z > uShore) col = uBg; // the land under the coast
      else if (windowAt(p.xz) > 0.5) col = uBg * 0.55 + uInk * 0.006; // under the glass: the dark water
      else col = seaAbove(p, e, fx, fz, 0.0);
    }
    gl_FragColor = vec4(mix(uBg, col, uSea), 1.0);
  }`;

/* ───────────────────────────────────────────────────────────── the spray (GLSL)
   A SOURCE is a launch line on the water (L0 → L1, wash frame, cm) and the velocities it throws water at (V0 → V1,
   cm/s, the plane's frame). A drop flies with the air's drag (k) toward the air, which goes aft at AIRV, and falls
   (g): traj(). The SHEET is that flight drawn as a surface (u along the line, v the time of flight): a bright core at
   the root, filaments further out, flowing outward with the story's time. The DROPS fly the same paths, scattered,
   and are drawn as streaks (where they were 0.03 s before → where they are), at least two pixels wide. */
const TRAJ_GLSL = /* glsl */ `
  uniform vec3 uL0, uL1, uV0, uV1, uInk;
  uniform vec4 uDrag; // k (1/s), T (s), the air's speed aft (cm/s), g (cm/s²)
  uniform float uTs, uAmt, uGain, uSize;
  uniform vec2 uRes, uSpread;
  float hash1(float n) { return fract(sin(n * 12.9898 + 4.1414) * 43758.5453); }
  vec3 traj(vec3 L, vec3 V, float a) {
    float f = (1.0 - exp(-uDrag.x * a)) / uDrag.x;
    return vec3(L.x + V.x * f, L.y + V.y * f - 0.5 * uDrag.w * a * a, L.z + uDrag.z * a + (V.z - uDrag.z) * f);
  }`;

const SHEET_VS = /* glsl */ `
  ${TRAJ_GLSL}
  varying vec2 vUV; varying vec3 vW; varying float vY;
  void main() {
    float u = position.x, v = position.y;
    vec3 L = mix(uL0, uL1, u);
    vec3 V = mix(uV0, uV1, u) * (1.0 + 0.1 * sin(u * 11.0 + 1.3) + 0.06 * sin(u * 27.0 + 0.4));
    vec3 p = traj(L, V, v * uDrag.y);
    vUV = vec2(u, v); vY = p.y;
    vec4 w = modelMatrix * vec4(p, 1.0);
    vW = w.xyz;
    gl_Position = projectionMatrix * viewMatrix * w;
  }`;

const SHEET_FS = /* glsl */ `
  ${TRAJ_GLSL}
  varying vec2 vUV; varying vec3 vW; varying float vY;
  void main() {
    float u = vUV.x, v = vUV.y;
    float edge = smoothstep(0.0, 0.16, u) * (1.0 - smoothstep(0.84, 1.0, u));
    float tail = 1.0 - smoothstep(0.5, 1.0, v);
    float core = 1.0 - smoothstep(0.0, 0.35, v);
    core *= core;
    float fu = u * 38.0;
    float rnd = hash1(floor(fu));
    float fw = max(fwidth(fu), 1e-3);
    float f = abs(fract(fu) - 0.5) * 2.0;
    float wid = 0.35 + 0.4 * rnd;
    float fil = mix(0.45, 1.0 - smoothstep(wid - fw, wid + fw, f), 1.0 - smoothstep(0.25, 0.6, fw));
    float flow = 0.55 + 0.45 * sin((v - uTs / uDrag.y) * (8.0 + 5.0 * rnd) + rnd * 6.2831);
    float body = core + (1.0 - core) * fil * flow * 0.55;
    vec3 c = cross(dFdx(vW), dFdy(vW));
    float l = length(c);
    vec3 nrm = l > 1e-8 ? c / l : vec3(0.0, 1.0, 0.0);
    float graze = 1.0 - abs(dot(nrm, normalize(cameraPosition - vW)));
    float I = uAmt * edge * tail * body * (0.6 + 0.4 * graze) * smoothstep(-5.0, 25.0, vY);
    gl_FragColor = vec4(uInk * (I * uGain), 1.0);
  }`;

const DROP_VS = /* glsl */ `
  ${TRAJ_GLSL}
  attribute vec4 aSeed; // u on the line, the phase, the speed, the scatter
  varying float vI; varying float vQ;
  void main() {
    float life = uDrag.y * (1.15 + 0.5 * fract(aSeed.z * 7.31));
    float a = life * fract(uTs / life + aSeed.y);
    vec3 L = mix(uL0, uL1, aSeed.x);
    vec3 V = mix(uV0, uV1, aSeed.x) * (0.7 + 0.6 * aSeed.z);
    V.x += (aSeed.w - 0.5) * uSpread.x;
    V.y *= 0.75 + 0.5 * fract(aSeed.w * 5.17);
    V.z += (fract(aSeed.w * 3.7) - 0.5) * uSpread.y;
    vec3 p1 = traj(L, V, a);
    vec3 p0 = traj(L, V, max(a - 0.015, 0.0));
    float alive = smoothstep(0.03, 0.14, a / life) * (1.0 - smoothstep(0.65, 1.0, a / life)) * step(-2.0, p1.y);
    vec4 c0 = projectionMatrix * modelViewMatrix * vec4(p0, 1.0);
    vec4 c1 = projectionMatrix * modelViewMatrix * vec4(p1, 1.0);
    vI = 0.0; vQ = 0.0;
    if (c0.w < 1.0 || c1.w < 1.0 || alive * uAmt < 0.002) { gl_Position = vec4(0.0, 0.0, 2.0, 1.0); return; }
    vec2 s0 = c0.xy / c0.w * 0.5 * uRes, s1 = c1.xy / c1.w * 0.5 * uRes;
    vec2 dv = s1 - s0;
    float len = length(dv);
    vec2 dir = len > 0.01 ? dv / len : vec2(0.0, 1.0);
    vec2 nr = vec2(-dir.y, dir.x);
    float wpx = uSize * projectionMatrix[1][1] * 0.5 * uRes.y / c1.w;
    float px = max(wpx, 2.0);
    vec2 s = mix(s0, s1, position.x) + dir * (position.x * 2.0 - 1.0) * px * 0.5 + nr * position.y * px * 0.5;
    vec4 c = mix(c0, c1, position.x);
    gl_Position = vec4(s / (0.5 * uRes) * c.w, c.z, c.w);
    vI = uAmt * alive * clamp(wpx / 2.0, 0.3, 1.0) * clamp(sqrt(12.0 * px / max(len, 1.0)), 0.35, 1.0) * (0.8 + 0.4 * fract(aSeed.y * 13.7));
    vQ = position.y;
  }`;

const DROP_FS = /* glsl */ `
  ${TRAJ_GLSL}
  varying float vI; varying float vQ;
  void main() {
    float a = vI * (1.0 - smoothstep(0.35, 1.0, abs(vQ)));
    if (a < 0.001) discard;
    gl_FragColor = vec4(uInk * (a * uGain * 0.45), 1.0);
  }`;

const MIST_VS = /* glsl */ `
  ${TRAJ_GLSL}
  attribute vec4 aSeed; // u on the line, v the time of flight, its size, its brightness
  varying vec2 vQ; varying float vI;
  void main() {
    vec3 c = traj(mix(uL0, uL1, aSeed.x), mix(uV0, uV1, aSeed.x), aSeed.y * uDrag.y);
    c.y = max(c.y, 0.0) + 20.0;
    vec4 mv = modelViewMatrix * vec4(c, 1.0);
    mv.xy += position.xy * aSeed.z * (80.0 + 240.0 * aSeed.y);
    gl_Position = projectionMatrix * mv;
    vQ = position.xy;
    vI = uAmt * aSeed.w * (1.0 - 0.6 * aSeed.y);
  }`;
const MIST_FS = /* glsl */ `
  ${TRAJ_GLSL}
  varying vec2 vQ; varying float vI;
  void main() {
    float d2 = dot(vQ, vQ);
    if (d2 > 1.0) discard;
    gl_FragColor = vec4(uInk * (max(exp(-d2 * 3.5) - 0.03, 0.0) * vI * uGain * 0.09), 1.0);
  }`;
/** The mist round a sheet: a few soft lights along its flight (a fixed cloud: it reads the same when the run stops). */
function mistGeo(n, seed) {
  const g = new THREE.InstancedBufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, -1, 1, 0, 1, 1, 0], 3));
  g.setIndex([0, 1, 2, 1, 3, 2]);
  const r = rng(seed);
  const s = new Float32Array(n * 4);
  for (let i = 0; i < n; i++) s.set([0.15 + 0.8 * r(), 0.12 + 0.6 * r(), 0.7 + 0.6 * r(), 0.6 + 0.4 * r()], i * 4);
  g.setAttribute("aSeed", new THREE.InstancedBufferAttribute(s, 4));
  g.instanceCount = n;
  return g;
}

/** The sheet's grid: (u, v) in position.xy, the flight computed in the shader. */
function sheetGeo(nu = 22, nv = 30) {
  const pos = [];
  const idx = [];
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) pos.push(i / nu, j / nv, 0);
  for (let j = 0; j < nv; j++)
    for (let i = 0; i < nu; i++) {
      const a = j * (nu + 1) + i;
      idx.push(a, a + 1, a + nu + 1, a + 1, a + nu + 2, a + nu + 1);
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  return g;
}
/** N drops: one quad each (instanced), its seed in aSeed. */
function dropGeo(n, seed) {
  const g = new THREE.InstancedBufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute([0, -1, 0, 1, -1, 0, 0, 1, 0, 1, 1, 0], 3));
  g.setIndex([0, 1, 2, 1, 3, 2]);
  const r = rng(seed);
  const s = new Float32Array(n * 4);
  for (let i = 0; i < n * 4; i++) s[i] = r();
  g.setAttribute("aSeed", new THREE.InstancedBufferAttribute(s, 4));
  g.instanceCount = n;
  return g;
}

const SHEET = sheetGeo();
function makeSource(o) {
  const u = {
    uL0: { value: new THREE.Vector3() }, uL1: { value: new THREE.Vector3() },
    uV0: { value: new THREE.Vector3() }, uV1: { value: new THREE.Vector3() },
    uDrag: { value: new THREE.Vector4(o.k, o.T, AIRV, 981) },
    uTs: { value: 0 }, uAmt: { value: 0 }, uGain: { value: o.gain }, uSize: { value: o.size },
    uInk: { value: INK.clone() }, uRes: { value: new THREE.Vector2(BRAND.W, BRAND.H) },
    uSpread: { value: new THREE.Vector2(o.spread[0], o.spread[1]) },
  };
  const mat = (vs, fs) =>
    new THREE.ShaderMaterial({
      uniforms: u, vertexShader: vs, fragmentShader: fs, transparent: true, depthWrite: false,
      blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    });
  const sheet = new THREE.Mesh(SHEET, mat(SHEET_VS, SHEET_FS));
  const drops = new THREE.Mesh(dropGeo(o.count, o.seed), mat(DROP_VS, DROP_FS));
  const mist = new THREE.Mesh(mistGeo(o.mist ?? 0, o.seed + 100), mat(MIST_VS, MIST_FS));
  mist.visible = !!o.mist;
  for (const m of [sheet, drops, mist]) {
    m.frustumCulled = false;
    m.renderOrder = 40;
  }
  if (o.sheet === false) sheet.visible = false;
  return { sheet, drops, mist, u, hasSheet: o.sheet !== false, hasMist: !!o.mist };
}

export function buildMer() {
  const group = new THREE.Group();
  group.name = "mer";

  /* ── the sea and the sky: one set of uniforms for the dome, the disc and the skin ── */
  const U = {
    uToGeo: { value: new THREE.Matrix4() },
    uInk: { value: INK.clone() }, uSignal: { value: SIGNAL.clone() }, uVeille: { value: VEILLE.clone() }, uBg: { value: BG.clone() },
    uSea: { value: 1 }, uTs: { value: 0 }, uFire: { value: 1 }, uShore: { value: HILL.shore }, uWashK: { value: 0 }, uPool: { value: 0 },
    uDiscR: { value: DISC_R }, uOff: { value: new THREE.Vector3() },
    uFireSeg: { value: new THREE.Vector4(FRONT.x0, FRONT.x1, FRONT.z, FLAME_Y) },
    uHill: { value: new THREE.Vector4(HILL.crestY, HILL.crestZ, HILL.x0, HILL.x1) },
    uPlane: { value: new THREE.Vector4(0, 0, -1, 0) }, //  map x, z of the plane; its heading along map z; the step's aft
    uHull: { value: new THREE.Vector4() }, //               the bow's touch (aft), the wetted half-width, contact, spray
    uFloat: { value: new THREE.Vector4(0, 0, FLOAT.x, FLOAT.z) },
    uWake: { value: new THREE.Vector4(0, TOUCH.z, 0, 0) }, // amount, where it starts (the touch), the plane's z
    uWinA: { value: new THREE.Vector4(0, 0, SEETHRU_R, 0) }, uWinB: { value: new THREE.Vector4(DIVER.x, DIVER.z, CLEAR_R, 0) },
    uStrip: { value: new THREE.Vector4(0, STRIP.z0, STRIP.z1, STRIP.w / 2) },
    uAxis: { value: new THREE.Vector4(0, AXIS.from, AXIS.to, AXIS.w / 2) },
    uGap: { value: new THREE.Vector4(0, SAFE.d, BOAT.z, 0) },
  };
  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(1, 64, 32),
    new THREE.ShaderMaterial({ uniforms: U, vertexShader: DOME_VS, fragmentShader: DOME_FS, side: THREE.BackSide, depthWrite: false, depthTest: false }),
  );
  dome.frustumCulled = false;
  dome.renderOrder = -100; // first: everything draws over it
  const discGeo = new THREE.CircleGeometry(DISC_R, 128).rotateX(-Math.PI / 2);
  const disc = new THREE.Mesh(discGeo, new THREE.ShaderMaterial({ uniforms: U, vertexShader: DISC_VS, fragmentShader: DISC_FS, side: THREE.DoubleSide }));
  disc.frustumCulled = false;
  disc.renderOrder = -50;
  const skin = new THREE.Mesh(
    discGeo,
    new THREE.ShaderMaterial({ uniforms: U, vertexShader: DISC_VS, fragmentShader: SKIN_FS, side: THREE.DoubleSide, transparent: true, depthWrite: false }),
  );
  skin.frustumCulled = false;
  skin.renderOrder = 4;
  group.add(dome, disc, skin);

  /* ── the wash: the spray, in the plane's place at the sea's level ── */
  const wash = new THREE.Group();
  wash.name = "wash";
  const SRC = {
    hullL: makeSource({ k: 2.4, T: 0.95, gain: 1.0, size: 3.5, spread: [450, 300], count: 1100, seed: 11, mist: 9 }),
    hullR: makeSource({ k: 2.4, T: 0.95, gain: 1.0, size: 3.5, spread: [450, 300], count: 1100, seed: 12, mist: 9 }),
    tailL: makeSource({ k: 1.5, T: 1.6, gain: 0.8, size: 5, spread: [300, 260], count: 700, seed: 13, mist: 7 }),
    tailR: makeSource({ k: 1.5, T: 1.6, gain: 0.8, size: 5, spread: [300, 260], count: 700, seed: 14, mist: 7 }),
    floatL: makeSource({ k: 2.6, T: 0.7, gain: 0.4, size: 4, spread: [260, 160], count: 380, seed: 15 }),
    floatR: makeSource({ k: 2.6, T: 0.7, gain: 0.4, size: 4, spread: [260, 160], count: 380, seed: 16 }),
  };
  for (const s of Object.values(SRC)) wash.add(s.sheet, s.drops, s.mist);

  /* ── where the acts pin their labels (map frame) ── */
  const pin = (x, z) => { const o = new THREE.Object3D(); o.position.set(x, 0, z); group.add(o); return o; };
  const A = {
    stripMid: pin(STRIP.w / 2, (STRIP.z0 + STRIP.z1) / 2), // the right-hand line of the 400 m, at its middle
    stripEnd: pin(0, STRIP.z1), //                           the far end of the 400 m
    axisEnd: pin(0, AXIS.to), //                             the far end of the axis
    axisMid: pin(0, (AXIS.from + AXIS.to) / 2), //           the axis at its middle
    safe: pin(SAFE.d, BOAT.z), //                            your boat's end of the 500 m (follows boatX)
    gapMid: pin(SAFE.d / 2, BOAT.z), //                      the 500 m line at its middle (follows boatX)
  };

  /* ── per frame (no allocation) ── */
  const eye = new THREE.Vector3();
  const w = new THREE.Vector3();
  let pc = 1, ps = 0, bc = 1, bs = 0, lift = 0; // the attitude, for toWash
  /** A point of the plane (its frame) → the wash's frame (the sea at y 0), through pitch, bank and alt. */
  const toWash = (x, y, z) => {
    const vx = x - PIVOT[0], vy = y - PIVOT[1], vz = z - PIVOT[2];
    const x1 = vx * bc - vy * bs, y1 = vx * bs + vy * bc; //  Rz(−bank)
    const y2 = y1 * pc - vz * ps, z2 = y1 * ps + vz * pc; //  Rx(pitch)
    return w.set(x1 + PIVOT[0], y2 + PIVOT[1] + lift, z2 + PIVOT[2]);
  };
  const setSrc = (s, amt, ts, x0, z0, x1, z1, v0x, v0y, v0z, v1x, v1y, v1z) => {
    s.u.uAmt.value = amt;
    s.u.uTs.value = ts;
    s.u.uL0.value.set(x0, 0, z0);
    s.u.uL1.value.set(x1, 0, z1);
    s.u.uV0.value.set(v0x, v0y, v0z);
    s.u.uV1.value.set(v1x, v1y, v1z);
    s.sheet.visible = s.hasSheet && amt > 0.003;
    s.drops.visible = amt > 0.003;
    s.mist.visible = s.hasMist && amt > 0.003;
  };

  return {
    group, wash, A,
    update(P, time, px, camera) {
      const sea = clamp01(P.sea ?? 1);
      group.visible = sea > 0.01;
      wash.visible = sea > 0.01;
      if (!group.visible) return;
      const over = (P.over ?? 0) >= 0.5 ? 1 : 0;
      const run = P.run ?? 0;
      const ts = run / MPS; // the story's seconds: everything here moves with it, nothing with the clock
      void time; void px;

      // the eye, in the map's frame (the shaders redo it from cameraPosition: always this very sample's)
      group.updateWorldMatrix(true, false);
      U.uToGeo.value.copy(group.matrixWorld).invert();
      if (camera) eye.copy(camera.position).applyMatrix4(U.uToGeo.value);
      disc.position.set(eye.x, 0, eye.z);
      skin.position.copy(disc.position);
      U.uOff.value.copy(disc.position);
      U.uSea.value = sea;
      U.uTs.value = ts;
      U.uFire.value = clamp01(P.fire ?? 0);

      // the plane on the map
      const plx = over ? DROP.x : 0;
      const plz = over ? DROP.z + run * 100 : -run * 100;
      const head = over ? 1 : -1;
      const pitch = (P.pitch ?? 0) * DEG, bank = (P.bank ?? 0) * DEG;
      pc = Math.cos(pitch); ps = Math.sin(pitch); bc = Math.cos(-bank); bs = Math.sin(-bank);
      lift = (P.alt ?? 0) * 100;
      const water = over ? 0 : 1; // over the hill there is no sea under the plane

      // the hull in the water: the step's depth, where the bow touches, the wetted width
      const step = toWash(0, 0, STEP.z);
      const imm = -step.y;
      const zS = step.z;
      const contact = water * smooth(0, 16, imm);
      const zFront = zS - Math.min(650, Math.max(0, imm) / Math.max(Math.tan(pitch), 0.03));
      const half = (HULL.beam / 2) * clamp01(imm / HULL.chine);
      const mouth = toWash(SCOOP.x, afterY(SCOOP.z) - SCOOP.drop * clamp01(P.scoops ?? 1), SCOOP.z);
      const scoopC = water * smooth(0, 12, -mouth.y);
      const zM = mouth.z;
      const fl = toWash(-FLOAT.x, FLOAT.y0, FLOAT.z);
      const flC = water * smooth(-4, 8, -fl.y);
      const zFl = fl.z;
      const fr = toWash(FLOAT.x, FLOAT.y0, FLOAT.z);
      const frC = water * smooth(-4, 8, -fr.y);

      const spray = clamp01(P.spray ?? 0) * sea;
      const hullAmt = spray * contact;
      const cv = Math.sqrt(contact); // the sheets rise with the hull's depth, and fall back as it leaves the water
      const cs = 0.6 + 0.4 * contact;
      const kb = (P.bank ?? 0) * 0.12; // the low side throws more
      const aL = hullAmt * Math.min(1.4, Math.max(0.6, 1 - kb)), aR = hullAmt * Math.min(1.4, Math.max(0.6, 1 + kb));
      const zA = zFront * 0.8 + zS * 0.2;
      setSrc(SRC.hullL, aL, ts, -half * 0.35, zA, -half * 1.05, zS + 20, -650 * cs, 1000 * cv, 250, -1500 * cs, 1500 * cv, 500);
      setSrc(SRC.hullR, aR, ts, half * 0.35, zA, half * 1.05, zS + 20, 650 * cs, 1000 * cv, 250, 1500 * cs, 1500 * cv, 500);
      const tailAmt = spray * scoopC;
      const tv = Math.sqrt(scoopC);
      setSrc(SRC.tailL, tailAmt, ts, -SCOOP.x + 10, zM + 10, -SCOOP.x - 12, zM + 50, 40, 1500 * tv, 500, -280, 1750 * tv, 700);
      setSrc(SRC.tailR, tailAmt, ts, SCOOP.x - 10, zM + 10, SCOOP.x + 12, zM + 50, -40, 1500 * tv, 500, 280, 1750 * tv, 700);
      const fL = clamp01(P.floatL ?? 0) * flC * sea, fR = clamp01(P.floatR ?? 0) * frC * sea;
      const xo = FLOAT.x + FLOAT.w * 0.5;
      setSrc(SRC.floatL, fL, ts, -xo, zFl - FLOAT.len * 0.35, -xo, zFl + FLOAT.len * 0.3, -350, 450 * Math.sqrt(flC), 150, -650, 650 * Math.sqrt(flC), 300);
      setSrc(SRC.floatR, fR, ts, xo, zFl - FLOAT.len * 0.35, xo, zFl + FLOAT.len * 0.3, 350, 450 * Math.sqrt(frC), 150, 650, 650 * Math.sqrt(frC), 300);

      // the water round the plane
      U.uPlane.value.set(plx, plz, head, zS);
      U.uHull.value.set(zFront, half, contact, spray);
      U.uFloat.value.set(fL > 0.001 ? clamp01(P.floatL) * flC : 0, fR > 0.001 ? clamp01(P.floatR) * frC : 0, FLOAT.x, zFl);
      U.uWashK.value = water * smooth(900, 80, lift) * (1 - contact);
      U.uPool.value = water * (0.3 + 0.7 * contact * Math.max(spray, 0.4));
      U.uWake.value.set(water * clamp01(P.wake ?? 0) * (run > 0 ? 1 : 0), TOUCH.z, Math.min(plz, TOUCH.z), 0);
      U.uWinA.value.set(plx, plz + head * -zS, SEETHRU_R, water * clamp01(P.seethru ?? 0));
      U.uWinB.value.w = clamp01(P.clear ?? 0);

      // the marks
      const bx = Math.max(0, (P.boatX ?? SAFE.d / 100) * 100);
      U.uStrip.value.x = clamp01(P.strip ?? 0);
      U.uAxis.value.x = clamp01(P.axis ?? 0);
      U.uGap.value.set(clamp01(P.gap500 ?? 0), Math.max(0, bx - BOAT.beam), BOAT.z, 0);
      A.safe.position.x = bx;
      A.gapMid.position.x = bx / 2;
    },
  };
}
