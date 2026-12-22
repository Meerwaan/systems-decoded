// DOSSIER 081 — THE ROAD AT DUSK (the whole story and the autopsy's background). Brief: docs/081-decors.md › voie.js.
//   buildVoie() → { group, A, update(p, time, px), light(stage, p), infrared(on) }
//     A     sign (the « 90 »), rail, verge
//     p     you him (metres before the line) · traceYou traceHim (0–1) · guilt (0 veille → 1 signal) · line · ir · dark · bench ·
//           at (the z everything endless is centred on: sky, hills, ground, grass, rails, and the sun's shadow)
// From 080's country road (its sky, its sun, its asphalt), made into a dual carriageway seen BOTH WAYS: +z the sunset, −z the slate
// side of the sky, its woods and fields lit from the front. Nothing endless ever stops: ground, rails, posts and grass are periodic
// and slide by whole periods with `at`; trees, sign and shrubs stand still in the world.
// What the voice shows on the ground (ribbons, line, infrared) is painted in the ground's shader, over its lighting and its fog.
import * as THREE from "three";
import { solid, anchor, mergeGeometries } from "@kit/build3d.js";
import { rng } from "@kit/rng.js";
import { ROAD, LINE, MAST, HEAD, SUN as SUN_, LIGHT as LIGHT_ } from "./plan.js";

const SUN = new THREE.Vector3(...SUN_).normalize(), LIGHT = new THREE.Vector3(...LIGHT_).normalize();
const HAZE = new THREE.Color(0.27, 0.2, 0.138), COLD = new THREE.Color(0.05, 0.051, 0.055); // the air toward the sun, and away from it
const SIGN = [610, 0, -900];

// shared by every material of the place
const U = {
  uSun: { value: SUN }, uHaze: { value: HAZE }, uCold: { value: COLD },
  uAir: { value: 1 }, uTone: { value: 1 }, uIR: { value: 0 }, uAt: { value: 0 }, uTime: { value: 0 }, uPx: { value: 1 }, uBench: { value: 0 },
};

const NOISE = /* glsl */ `
  float h21(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
  float vn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
    return mix(mix(h21(i), h21(i + vec2(1, 0)), f.x), mix(h21(i + vec2(0, 1)), h21(i + vec2(1, 1)), f.x), f.y); }
  float fbm(vec2 p) { return 0.5 * vn(p) + 0.27 * vn(p * 2.1 + 7.0) + 0.15 * vn(p * 4.3 + 3.0) + 0.08 * vn(p * 8.7); }`;
/** The lie of the land: flat under the road, a ditch, the bank on each side, then fields that rise a little. Same in JS below. */
const LAND = /* glsl */ `
  float ss(float a, float b, float x) { float t = clamp((x - a) / (b - a), 0.0, 1.0); return t * t * (3.0 - 2.0 * t); }
  float land(vec2 p) {
    float x = p.x, l = -x;
    float w = 150.0 + 42.0 * sin(p.y / 1900.0) + 24.0 * sin(p.y / 730.0 + 1.0);
    return ss(840.0, 1560.0, x) * w - 26.0 * ss(600.0, 700.0, x) * (1.0 - ss(740.0, 860.0, x)) + 620.0 * ss(1700.0, 13000.0, x)
         + ss(1450.0, 2150.0, l) * w * 0.9 + 560.0 * ss(2300.0, 13000.0, l);
  }`;
const ss = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const rise = (x) => 620 * ss(1700, 13000, x) + 560 * ss(2300, 13000, -x);
const land = (x, z) => {
  const w = 150 + 42 * Math.sin(z / 1900) + 24 * Math.sin(z / 730 + 1);
  return ss(840, 1560, x) * w - 26 * ss(600, 700, x) * (1 - ss(740, 860, x)) + ss(1450, 2150, -x) * w * 0.9 + rise(x);
};

/** The air of the place: warm toward the sun, slate away from it; `uTone` (the autopsy) and the camera's night over all. */
const AIR = /* glsl */ `
  uniform vec3 uSun, uHaze, uCold; uniform float uAir, uTone, uIR;
  vec3 breathe(vec3 c, vec3 toP, float much) {
    float L = length(toP); vec3 d = toP / max(L, 1.0);
    float a = distance(normalize(d.xz + 1e-5), normalize(uSun.xz));
    float w = 0.12 + 0.88 * exp(-a * a * 1.7);
    float k = 1.0 - exp(-pow(L * 0.000078, 2.0) - 0.16 * smoothstep(1800.0, 9000.0, L));
    c = mix(c, mix(uCold, uHaze, w) * uAir, clamp(k * much, 0.0, 1.0));
    return c * uTone * mix(1.0, 0.8, uIR);
  }`;
function airy(mat, more, haze = 1) {
  mat.fog = false;
  mat.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, U);
    s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>\n${AIR}`)
      .replace("#include <opaque_fragment>", "#include <opaque_fragment>\ngl_FragColor.rgb = breathe(gl_FragColor.rgb, (vec4(-vViewPosition, 0.0) * viewMatrix).xyz, HAZE_SHARE);".replace("HAZE_SHARE", haze.toFixed(2)));
    more?.(s);
  };
  mat.customProgramCacheKey = () => haze + (more ? more.toString() : "airy");
  return mat;
}

/* ───────────────────────────────────────────────────────────── the sky */
function makeSky() {
  const m = new THREE.Mesh(new THREE.SphereGeometry(26000, 48, 32), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false, uniforms: U,
    vertexShader: "varying vec3 vD; void main() { vD = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
    fragmentShader: /* glsl */ `
      varying vec3 vD; uniform vec3 uSun; uniform float uAir, uTone, uIR; ${NOISE}
      void main() {
        vec3 d = normalize(vD);
        float el = max(d.y, 0.0), a = distance(normalize(d.xz + 1e-5), normalize(uSun.xz));
        float side = exp(-a * a * 5.0), wide = exp(-a * a * 0.9);
        vec3 c = mix(vec3(0.013, 0.015, 0.019), vec3(0.075, 0.078, 0.084), exp(-el * 9.0));
        c += vec3(0.60, 0.42, 0.265) * exp(-el * 16.0) * (0.35 * wide + 0.65 * side);
        // away from the sun: the earth's shadow, a slate band, a breath of rose above it
        c += (1.0 - wide) * (vec3(0.05, 0.043, 0.043) * exp(-el * 6.0) + vec3(0.056, 0.038, 0.032) * exp(-pow((el - 0.13) / 0.075, 2.0)) - vec3(0.018, 0.016, 0.012) * exp(-el * 20.0));
        float cl = fbm(vec2(d.x * 5.0 + 3.0 + (d.z < 0.0 ? 9.0 : 0.0), el * 62.0));
        float band = smoothstep(0.02, 0.06, el) * (1.0 - smoothstep(0.17, 0.3, el));
        float k = smoothstep(0.46, 0.68, cl) * band;
        c = mix(c, c * 0.45 + vec3(0.20, 0.125, 0.075) * exp(-el * 8.0) * side + vec3(0.034, 0.025, 0.021) * (1.0 - side), k * 0.75);
        float r = distance(d, uSun);
        vec3 s = vec3(1.0, 0.76, 0.5) * (2.2 * exp(-pow(r / 0.016, 2.0)) + 0.5 * exp(-r / 0.045) + 0.16 * exp(-r / 0.16));
        c = c * uAir + s * uAir * uAir;
        c = mix(c, vec3(0.012), uIR * 0.85) * uTone;
        c += (h21(gl_FragCoord.xy) - 0.5) * 0.004;
        gl_FragColor = vec4(max(c, 0.0), 1.0);
      }`,
  }));
  m.renderOrder = -20; m.frustumCulled = false;
  return m;
}

/* ───────────────────────────────────────────────────────────── the ground: one sheet, the road painted in it */
function makeGround(T) {
  const xs = [-26000, -20000, -15000, -11000, -8000, -6000, -4600, -3600, -2900, -2400];
  for (let x = -2200; x <= -1400; x += 100) xs.push(x);
  xs.push(-700, 0, 560);
  for (let x = 600; x <= 1700; x += 36) xs.push(x);
  xs.push(2000, 2500, 3200, 4200, 5500, 7000, 9000, 12000, 16000, 21000, 26000);
  const pos = [], idx = [], nz = 130, L = 52000, w = xs.length;
  for (let j = 0; j <= nz; j++) for (const x of xs) pos.push(x, 0, -L / 2 + (L * j) / nz);
  for (let j = 0; j < nz; j++) for (let i = 0; i < w - 1; i++) { const a = j * w + i; idx.push(a, a + w, a + 1, a + 1, a + w, a + w + 1); }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute("normal", new THREE.Float32BufferAttribute(new Float32Array(pos.length), 3)); geo.setIndex(idx);
  const f1 = (x) => x.toFixed(1);
  const mat = airy(new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.9, metalness: 0, envMapIntensity: 0.25 }), (s) => {
    Object.assign(s.uniforms, T);
    s.vertexShader = s.vertexShader.replace("#include <common>", `#include <common>\nvarying vec3 vWp; ${LAND}`)
      .replace("#include <beginnormal_vertex>", /* glsl */ `vec2 wp = (modelMatrix * vec4(position, 1.0)).xz; float h0 = land(wp);
        vec3 objectNormal = normalize(vec3(h0 - land(wp + vec2(12.0, 0.0)), 12.0, h0 - land(wp + vec2(0.0, 12.0))));`)
      .replace("#include <begin_vertex>", "vec3 transformed = vec3(position.x, h0, position.z); vWp = vec3(wp.x, h0, wp.y);");
    s.fragmentShader = s.fragmentShader
      .replace("#include <common>", /* glsl */ `#include <common>
        varying vec3 vWp; uniform float uBench; float gR; vec2 gN; ${NOISE}
        uniform vec4 uYou, uHim; uniform vec3 uCy; uniform vec4 uLn; uniform vec4 uBeam;
        float bar(float x, float half_, float w) { return 1.0 - smoothstep(half_ - w, half_ + w, abs(x)); }
        // a ribbon: x the lane, y where it starts, z its length, w how much
        vec4 ribbon(vec4 r, vec3 hue, vec2 P, vec2 fw) {
          float d = P.x - r.x, u = P.y - r.y;
          float k = bar(d, max(29.0, 1.6 * fw.x), 0.5 + 0.7 * fw.x) * smoothstep(-2.0 - fw.y, 2.0 + fw.y, u) * (1.0 - smoothstep(r.z * 0.72, r.z, u)) * r.w;
          float head = exp(-max(u, 0.0) / 260.0);
          vec3 c = hue * (0.52 + 0.2 * exp(-d * d / 170.0) + 0.42 * head) + vec3(0.2) * head * exp(-d * d / 170.0);
          return vec4(c, k * (0.74 + 0.2 * head));
        }`)
      .replace("#include <color_fragment>", /* glsl */ `{
        vec2 P = vWp.xz; float x = P.x, z = P.y;
        vec2 fw = max(fwidth(P), 1e-3);
        float fine = 1.0 - smoothstep(0.7, 2.4, max(fw.x, fw.y));
        float mid = 1.0 - smoothstep(12.0, 60.0, max(fw.x, fw.y));
        float other = step(x, -540.0), ox = other > 0.5 ? x + 945.0 : x, ax = abs(ox); // the other roadway is the same road
        // asphalt: aggregate, the paver's long bands, the polished tracks of each lane
        float grain = vn(P / 1.25);
        float al = 0.082 * (0.78 + 0.44 * vn(P / vec2(55.0, 300.0)));
        al *= mix(1.0, 0.5 + 1.0 * grain, fine) * mix(1.0, 0.82 + 0.36 * vn(P / 5.5), mid);
        float lane = abs(ax - 175.0), trk = exp(-pow((lane - 76.0) / 25.0, 2.0));
        al *= 1.0 - 0.27 * trk;
        // repairs: darker rectangles sealed at the edge; the joint between the lanes; a crack that wanders
        vec2 cell = vec2(ox > 0.0 ? 1.0 : 0.0, floor(z / 2300.0)); float pick = h21(cell + 3.7);
        vec2 q = vec2(ax - 175.0 - 60.0 * (pick - 0.5), mod(z, 2300.0) - 1150.0 - 700.0 * (h21(cell) - 0.5));
        vec2 hs = vec2(118.0, 240.0 + 420.0 * h21(cell + 9.0));
        float patchK = bar(q.x, hs.x, 0.8 + fw.x) * bar(q.y, hs.y, 0.8 + fw.y) * step(0.5, pick) * step(ax, 350.0);
        float seam = patchK * (1.0 - bar(q.x, hs.x - 3.5, 0.6 + fw.x) * bar(q.y, hs.y - 3.5, 0.6 + fw.y));
        al *= 1.0 - 0.3 * patchK - 0.28 * seam;
        float cr = abs(ox - 40.0 - 90.0 * (vn(vec2(z / 340.0, 2.0)) - 0.5) - 12.0 * vn(vec2(z / 26.0, 5.0)));
        al *= 1.0 - 0.5 * bar(cr, 1.8, 0.6 + fw.x) * step(0.45, vn(vec2(z / 700.0, 9.0)));
        al *= 1.0 - 0.4 * bar(ox - 9.0, 1.2, 0.5 + fw.x);
        // somebody braked here once: two dark strokes that drift
        float sk = abs(abs(ox + 150.0 + 24.0 * sin(z / 900.0)) - 74.0), sz = mod(z, 7000.0);
        al *= 1.0 - 0.42 * bar(sk, 8.0, 4.0 + fw.x) * smoothstep(700.0, 1100.0, sz) * (1.0 - smoothstep(2100.0, 2500.0, sz));
        float ro = 0.6 - 0.17 * trk + 0.14 * vn(P / vec2(30.0, 90.0)) - 0.06 * patchK;
        // the hard shoulder: older, paler, dusty, a rime along its edge
        float sh = smoothstep(346.0, 352.0, ox) * (1.0 - other);
        al = mix(al, al * 1.12 + 0.012, sh);
        float rime = smoothstep(395.0, 470.0, ox + 60.0 * (vn(P / 24.0) - 0.5)) * (1.0 - other) * (0.35 + 0.65 * vn(P / 9.0));
        // the paint: the axis 3 m every 13 · right edge 39 m every 52 · left edge unbroken; worn where the tyres cross it
        float wear = smoothstep(0.16, 0.52, vn(P / 4.5) * 0.55 + 0.45 * vn(P / 28.0) + 0.05) * mix(1.0, 0.7 + 0.45 * grain, fine);
        float dA = bar(mod(z, 1300.0) - 650.0, 150.0, 1.0 + fw.y) * bar(ox, 7.5, 0.4 + 0.6 * fw.x);
        float dR = bar(mod(z, 5200.0) - 2600.0, 1950.0, 1.0 + fw.y) * bar(ox - 338.0, 11.0, 0.4 + 0.6 * fw.x);
        float dL = bar(ox + 336.0, 11.0, 0.4 + 0.6 * fw.x);
        float paint = max(max(dA, dR), dL) * mix(1.0, wear, 0.8);
        al = mix(al, 0.42, paint);
        vec3 road = mix(vec3(al) * vec3(1.0, 0.985, 0.96), vec3(0.19, 0.2, 0.215), 0.42 * rime);
        // the verges: gravel, winter grass whitened on the bank, then the ploughed field and its drills
        float gn = fbm(P / 26.0), g2 = vn(P / 210.0), g3 = fbm(P / vec2(900.0, 1300.0));
        vec3 grass = mix(vec3(0.058, 0.06, 0.034), vec3(0.142, 0.13, 0.076), gn * 0.75 + 0.35 * g2);
        vec3 gravel = vec3(0.085, 0.079, 0.071) * mix(1.0, 0.45 + 1.1 * vn(P / 2.4), fine);
        float frost = smoothstep(0.42, 0.7, 0.55 * gn + 0.5 * vn(P / 70.0)) * mix(1.0, 0.45 + 1.1 * vn(P / 1.7), fine);
        grass = mix(grass, vec3(0.2, 0.208, 0.215), 0.5 * frost);
        float fur = sin((x * 0.95 + z * 0.2) / 17.0) * 0.5 + 0.5, far = max(smoothstep(2.0, 11.0, fw.x + 0.2 * fw.y), 0.9 * uBench); // the autopsy wants a plain field
        float plot = h21(floor(vec2(x + 0.18 * z, z - 0.12 * x) / vec2(2100.0, 3400.0)) + 5.0);
        vec3 field = mix(vec3(0.034, 0.029, 0.023), vec3(0.1, 0.086, 0.067), mix(fur, 0.45, far)) * (0.7 + 0.6 * g2) * (0.7 + 0.5 * plot);
        field = mix(field, vec3(0.19, 0.162, 0.108) * (0.75 + 0.5 * g2), step(0.7, plot)); // stubble
        field = mix(field, vec3(0.07, 0.074, 0.04), step(plot, 0.34) * smoothstep(0.3, 0.45, g3)); // winter wheat
        field = mix(field, vec3(0.15, 0.156, 0.163), 0.32 * frost * mix(1.0 - fur, 0.6, far));
        float right = step(0.0, x), e = right > 0.5 ? x - ${f1(ROAD.shoulder)} : -x - 1365.0;
        float n1 = 22.0 * (vn(vec2(z / 34.0, right * 3.0 + 1.0)) - 0.5) + 7.0 * (vn(vec2(z / 7.0, 8.0)) - 0.5) * mid;
        vec3 off = mix(gravel, grass, smoothstep(12.0, 62.0, e + 34.0 * (gn - 0.5)));
        off = mix(off, field, smoothstep(1130.0, 1290.0, e + 90.0 * (g2 - 0.5)));
        float kOff = smoothstep(n1 - 1.0 - fw.x, n1 + 1.0 + fw.x, e);
        // the central strip, under the rails
        float c0 = abs(x + 483.0) - 72.0 + n1 * 0.5, strip = 1.0 - smoothstep(-1.0 - fw.x, 1.0 + fw.x, c0);
        off = mix(off, mix(gravel * 0.8, grass, smoothstep(6.0, 34.0, -c0 + 24.0 * (gn - 0.5))), strip);
        kOff = max(kOff, strip);
        diffuseColor.rgb = mix(road, off, kOff);
        gR = mix(mix(ro, 0.96, max(paint * 0.35, sh * 0.35)), 1.0, kOff);
        // the stones of the asphalt catch the low sun one by one; the furrows have two sides
        gN = (vec2(vn(P / 1.6 + 31.0), vn(P / 1.6 + 77.0)) - 0.5) * (0.5 + 0.5 * kOff) * fine
           + vec2(0.0, vn(P / vec2(34.0, 16.0)) - 0.5) * 0.10 * mid + vec2(cos((x * 0.95 + z * 0.2) / 17.0), 0.0) * 0.32 * (1.0 - far) * kOff * step(1200.0, abs(x));
      }`)
      .replace("#include <roughnessmap_fragment>", "float roughnessFactor = gR;")
      .replace("#include <normal_fragment_maps>", "normal = normalize(normal + mat3(viewMatrix) * vec3(gN.x, 0.0, gN.y));")
      // the grazing light would turn every far verge into a mirror: no sheen on what is not road
      .replace("#include <lights_fragment_end>", `#include <lights_fragment_end>\nfloat sheen = 1.0 - smoothstep(0.97, 1.0, gR); vec3 hot = reflectedLight.directSpecular * sheen; reflectedLight.directSpecular = 0.42 * dot(hot, vec3(0.4, 0.4, 0.2)) / (1.0 + 1.5 * max(hot.r, 0.0)) * vec3(1.12, 0.94, 0.72);
        reflectedLight.directDiffuse.b = min(reflectedLight.directDiffuse.b, reflectedLight.directDiffuse.r);
        { // the low sun runs along the asphalt toward an eye near the ground: a path of light, stone by stone, cut by the shadows
          vec3 toP = normalize((vec4(-vViewPosition, 0.0) * viewMatrix).xyz);
          float da = distance(normalize(toP.xz + 1e-5), normalize(uSun.xz)), low = exp(-abs(toP.y) * 5.5);
          float lit = smoothstep(0.1, 0.3, dot(reflectedLight.directDiffuse, vec3(0.6, 0.4, 0.0)) / max(diffuseColor.g, 0.01));
          float path = (0.75 * exp(-da * da * 34.0) + 0.2 * exp(-da * da * 5.0)) * low * lit * sheen;
          reflectedLight.directSpecular += vec3(1.0, 0.74, 0.47) * path * clamp(1.55 - 1.6 * gR + 1.1 * gN.y + 0.5 * gN.x, 0.0, 1.3) * 0.75;
        }
        reflectedLight.indirectSpecular *= sheen * vec3(1.0, 0.94, 0.84); reflectedLight.indirectDiffuse *= vec3(1.12, 1.0, 0.84);`)
      .replace("#include <dithering_fragment>", /* glsl */ `#include <dithering_fragment>
        if (uIR < 0.5) {
          vec2 P = vWp.xz, fw = max(fwidth(P), 1e-3);
          // the infrared, in false colour: a brush from the turret to your car
          if (uBeam.w > 0.003) {
            vec2 A = vec2(${f1(MAST[0])}, ${f1(MAST[2])}), v = uBeam.xy - A, q = P - A;
            float t = dot(q, v) / max(dot(v, v), 1.0), perp = abs(q.x * v.y - q.y * v.x) / max(length(v), 1.0);
            float w = 34.0 + 215.0 * max(t, 0.0), e = perp / w;
            float k = exp(-e * e * 1.5) * smoothstep(0.03, 0.2, t) * (1.0 - smoothstep(0.92, 1.2, t)) * (1.0 - smoothstep(uBeam.w * 1.3 - 0.25, uBeam.w * 1.3, t));
            float core = exp(-e * e * 9.0);
            gl_FragColor.rgb = gl_FragColor.rgb * (1.0 - 0.35 * k) + k * mix(vec3(0.5, 0.028, 0.008), vec3(0.95, 0.12, 0.035), core) * (0.3 + 0.5 * t) * (0.72 + 0.5 * vn(vec2(e * 9.0, 3.0))) * clamp(uBeam.w * 1.4, 0.0, 1.0);
          }
          vec4 b = uHim.w > 0.003 ? ribbon(uHim, vec3(0.107, 1.0, 0.434), P, fw) : vec4(0.0);
          gl_FragColor.rgb = mix(gl_FragColor.rgb, b.rgb, b.a);
          b = uYou.w > 0.003 ? ribbon(uYou, uCy, P, fw) : vec4(0.0);
          gl_FragColor.rgb = mix(gl_FragColor.rgb, b.rgb, b.a);
          // the line: light only, thin, drawn from left to right, its head brighter while it runs
          if (uLn.w > 0.003) {
            float hd = mix(${f1(LINE.x0)}, ${f1(LINE.x1)} + 60.0, uLn.w);
            float on = smoothstep(${f1(LINE.x0 - 2)}, ${f1(LINE.x0 + 2)}, P.x) * (1.0 - smoothstep(${f1(LINE.x1 - 2)}, ${f1(LINE.x1 + 2)}, P.x)) * (1.0 - smoothstep(hd - 40.0, hd, P.x));
            float d = P.y - (${f1(LINE.z)}), tip = exp(-pow((P.x - hd + 40.0) / 46.0, 2.0)) * (1.0 - smoothstep(0.9, 1.0, uLn.w));
            float k = bar(d, max(${f1(LINE.w / 2)}, 2.1 * fw.y), 0.4 + 0.6 * fw.y) * on;
            float hal = exp(-abs(d) / 24.0) * on;
            gl_FragColor.rgb += vec3(0.82, 0.77, 0.69) * hal * (0.3 + 0.4 * tip);
            gl_FragColor.rgb = mix(gl_FragColor.rgb, vec3(0.92, 0.87, 0.78) * (1.0 + 0.7 * tip), k);
          }
        }`);
  });
  const m = new THREE.Mesh(geo, mat);
  m.receiveShadow = true; m.frustumCulled = false;
  return m;
}

/* ───────────────────────────────────────────────────────────── what grows */
/** Tufts on the verges, tips white with rime. Periodic along z (LG): the vertex shader brings each tuft round to where `at` is. */
function makeGrass() {
  const R = rng(81), pos = [], col = [], nor = [], LG = 13000;
  for (let i = 0; i < 6; i++) {
    const a = R() * 6.28, r = R() * 4, x = Math.cos(a) * r, z = Math.sin(a) * r, h = 0.55 + 0.45 * R(), w = 0.5, lx = (R() - 0.5) * 9, lz = (R() - 0.5) * 7;
    pos.push(x - w, 0, z, x + w, 0, z, x + lx, h, z + lz);
    for (let k = 0; k < 3; k++) { nor.push(0, 1, 0); if (k === 2) col.push(1.45, 1.55, 1.85); else col.push(0.6, 0.6, 0.6); }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3));
  geo.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
  const mat = airy(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), (s) => {
    s.vertexShader = s.vertexShader.replace("#include <common>", `#include <common>\nuniform float uAt; ${LAND}`)
      .replace("#include <begin_vertex>", /* glsl */ `#include <begin_vertex>
        vec3 root = instanceMatrix[3].xyz;
        float gz = uAt + mod(root.z - uAt + ${(LG / 2).toFixed(1)}, ${LG.toFixed(1)}) - ${(LG / 2).toFixed(1)};
        vec3 slide = vec3(0.0, land(vec2(root.x, gz)), gz - root.z);
        transformed *= 1.0 - smoothstep(${(LG * 0.36).toFixed(1)}, ${(LG * 0.5).toFixed(1)}, abs(gz - uAt));`)
      .replace("#include <project_vertex>", "vec4 mvPosition = viewMatrix * modelMatrix * vec4((instanceMatrix * vec4(transformed, 1.0)).xyz + slide, 1.0); gl_Position = projectionMatrix * mvPosition;")
      .replace("#include <worldpos_vertex>", "vec4 worldPosition = modelMatrix * vec4((instanceMatrix * vec4(transformed, 1.0)).xyz + slide, 1.0);");
  });
  const N = 62000, inst = new THREE.InstancedMesh(geo, mat, N);
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0), C = new THREE.Color(), S = new THREE.Vector3(), T = new THREE.Vector3();
  for (let i = 0; i < N; i++) {
    const k = R(), u = Math.pow(R(), 1.3);
    const x = k < 0.7 ? 484 + u * 1180 : k < 0.8 ? -483 + (R() - 0.5) * 84 : -1385 - u * 900;
    const strip = k >= 0.7 && k < 0.8, tall = R() < 0.06 ? 2.1 : 1, s = 0.75 + 0.7 * R();
    Q.setFromAxisAngle(Y, R() * 6.28);
    M.compose(T.set(x, -0.3, R() * LG), Q, S.set(s, (strip ? 5 + 8 * R() : (6 + 14 * R()) * tall) * (0.6 + 0.6 * Math.min(1, u * 5)), s));
    inst.setMatrixAt(i, M);
    const t = R();
    inst.setColorAt(i, C.setRGB(0.12 + 0.13 * t, 0.12 + 0.11 * t, 0.068 + 0.065 * t));
  }
  inst.receiveShadow = true; inst.frustumCulled = false;
  return inst;
}

/** Bare trees: three drawn, instanced; the same, small, are the shrubs of the bank. */
function treeGeo(seed, depth0 = 6) {
  const R = rng(seed), out = [], up = new THREE.Vector3(0, 1, 0), q = new THREE.Quaternion();
  const limb = (from, dir, len, r, depth) => {
    const to = from.clone().addScaledVector(dir, len);
    const g = new THREE.CylinderGeometry(r * 0.68, r, len, depth === depth0 ? 9 : depth > 3 ? 5 : 3, 1, true).translate(0, len / 2, 0);
    g.applyQuaternion(q.setFromUnitVectors(up, dir)).translate(from.x, from.y, from.z);
    out.push(g);
    if (!depth) return;
    const n = depth === depth0 ? 4 : R() < 0.5 ? 3 : 2, a0 = R() * 6.28;
    for (let i = 0; i < n; i++) {
      const a = a0 + (i / n) * 6.28 + (R() - 0.5) * 0.8, t = 0.4 + 0.36 * R();
      const d = dir.clone().add(new THREE.Vector3(Math.cos(a) * t, 0.12, Math.sin(a) * t)).normalize();
      limb(to, d, len * (depth === depth0 ? 0.52 : 0.68 + 0.17 * R()), Math.max(r * 0.6, 0.9), depth - 1);
    }
  };
  limb(new THREE.Vector3(0, -8, 0), up.clone(), 250, 22, depth0);
  return mergeGeometries(out);
}
function makeTrees() {
  const g = new THREE.Group(), mat = airy(new THREE.MeshStandardMaterial({ color: 0x5a5147, roughness: 0.95, metalness: 0, envMapIntensity: 0.3 }), null, 0.45);
  const R = rng(23), at = [];
  // the right bank: broken rows, none behind the turret's head
  for (let z = -15000; z < 25000; z += 900 + 900 * R()) if (z < -5200 || z > -1300) at.push([1620 + 340 * R(), z, 0.8 + 0.4 * R()]);
  for (let z = -15000; z < 25000; z += 1500 + 1500 * R()) if (z < -8500 || z > -1300) at.push([3600 + 1500 * R(), z, 0.8 + 0.4 * R()]);
  // the left one, beyond the other roadway
  for (let z = -15000; z < 25000; z += 1000 + 1100 * R()) at.push([-2150 - 400 * R(), z, 0.85 + 0.4 * R()]);
  // shrubs on the bank
  for (let i = 0; i < 90; i++) { const z = -14000 + 38000 * R(); if (z < -4400 || z > -1500) at.push([(R() < 0.65 ? 1 : -1.62) * (1080 + 420 * R()), z, 0.16 + 0.13 * R()]); }
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0);
  for (let k = 0; k < 3; k++) {
    const mine = at.filter((_, i) => i % 3 === k), inst = new THREE.InstancedMesh(treeGeo(31 + k * 7), mat, mine.length);
    mine.forEach(([x, z, s], i) => inst.setMatrixAt(i, M.compose(new THREE.Vector3(x, land(x, z), z), Q.setFromAxisAngle(Y, R() * 6.28), new THREE.Vector3(s, s * (0.9 + 0.2 * R()), s))));
    inst.castShadow = true; inst.frustumCulled = false;
    g.add(inst);
  }
  return g;
}

/* ───────────────────────────────────────────────────────────── the distance: hills, woods, villages in December */
function makeFar() {
  const g = new THREE.Group();
  const matOf = (back, lit, wood) => new THREE.ShaderMaterial({
    fog: false, side: THREE.DoubleSide,
    uniforms: { ...U, uBack: { value: new THREE.Color(...back) }, uLit: { value: new THREE.Color(...lit) }, uWood: { value: wood } },
    vertexShader: "attribute float aUp; varying vec3 vP; varying float vUp; void main() { vP = position; vUp = aUp; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
    fragmentShader: /* glsl */ `
      varying vec3 vP; varying float vUp; uniform vec3 uSun, uBack, uLit; uniform float uAir, uTone, uIR, uWood; ${NOISE}
      void main() {
        vec2 d = normalize(vP.xz), s = normalize(uSun.xz);
        float a = distance(d, s), ang = atan(d.x, d.y), w = exp(-a * a * 1.7);
        float n = fbm(vec2(ang * 90.0, vP.y / 150.0)), trunk = vn(vec2(ang * 1500.0, vP.y / 90.0));
        vec3 lit = uLit * mix(0.55 + 0.9 * n, (0.45 + 0.6 * n) * (0.62 + 0.6 * trunk) * (0.55 + 0.6 * vUp), uWood);
        vec3 c = mix(lit, uBack * (0.9 + 0.2 * n), w);
        gl_FragColor = vec4(mix(c * uAir, vec3(0.006), uIR * 0.8) * uTone, 1.0);
      }` });
  const ring = (r, height, back, lit, wood, n = 2600) => {
    const p = [], up = [], idx = [];
    for (let i = 0; i <= n; i++) {
      const a = (i / n) * Math.PI * 2, X = Math.sin(a) * r, Z = Math.cos(a) * r, y0 = rise(X);
      p.push(X, y0 - 160, Z, X, y0 + height(a), Z); up.push(0, 1);
      if (i < n) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 2, i * 2 + 1, i * 2 + 3);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); geo.setAttribute("aUp", new THREE.Float32BufferAttribute(up, 1)); geo.setIndex(idx);
    const m = new THREE.Mesh(geo, matOf(back, lit, wood)); m.frustumCulled = false; g.add(m);
  };
  const S = Math.sin;
  ring(22000, (a) => 760 + 330 * S(a * 9 + 1.3) + 190 * S(a * 23 + 4) + 30 * S(a * 230), [0.155, 0.112, 0.078], [0.062, 0.058, 0.056], 0);
  ring(17000, (a) => 330 + 170 * S(a * 7 + 4) + 90 * S(a * 19 + 2) + 16 * S(a * 310), [0.092, 0.068, 0.05], [0.074, 0.063, 0.05], 0);
  // woods: ragged tops, broken by fields
  const R = rng(5);
  ring(12500, (a) => { const w = ss(-0.25, 0.35, S(a * 11 + 0.6) + 0.5 * S(a * 27)); return -150 + w * (330 + 60 * S(a * 90) + 34 * S(a * 410) + 58 * R()); }, [0.05, 0.039, 0.031], [0.105, 0.083, 0.058], 1, 5200);
  return g;
}

/** Small lights seen from afar: a small core, a long soft tail. Sprites (aV: x size in cm, y what it is: 0 fixed, 1 headlamp, 2 tail lamp). */
function makeLights(list) {
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(list.flatMap((l) => l.at), 3));
  geo.setAttribute("aV", new THREE.Float32BufferAttribute(list.flatMap((l) => [l.size, l.kind ?? 0]), 2));
  geo.setAttribute("color", new THREE.Float32BufferAttribute(list.flatMap((l) => l.color), 3));
  const m = new THREE.Points(geo, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, uniforms: U,
    vertexShader: /* glsl */ `attribute vec2 aV; attribute vec3 color; uniform float uPx, uTime, uTone, uIR; varying vec3 vC;
      void main() {
        vec3 p = position; float k = 1.0;
        if (aV.y > 0.5) { // the other roadway's traffic, far away only: it drives toward +z
          p.z = mod(p.z + uTime * 700.0, 26000.0) - 13000.0;
          float d = aV.y < 1.5 ? -p.z : p.z; k = smoothstep(4200.0, 7000.0, d) * (1.0 - smoothstep(10500.0, 13000.0, d));
        }
        vec4 mv = modelViewMatrix * vec4(p, 1.0); gl_Position = projectionMatrix * mv;
        gl_PointSize = clamp(aV.x * uPx / max(-mv.z, 1.0), 2.0, 120.0) * step(0.001, k); vC = color * k * mix(uTone, 1.0, 0.4) * (1.0 - 0.8 * uIR);
      }`,
    fragmentShader: "varying vec3 vC; void main() { float r = length(gl_PointCoord * 2.0 - 1.0), k = clamp(1.0 - r, 0.0, 1.0); gl_FragColor = vec4(vC * (1.3 * exp(-r * r * 26.0) + 0.16 * exp(-r * 4.0)) * k, 1.0); }",
  }));
  m.frustumCulled = false; m.renderOrder = 4;
  return m;
}

/** Villages: gabled houses, a church, a lit fir on the square, strings of lamps; each on its own rise, placed by its azimuth. */
function makeVillages(lights) {
  const K = 1.75, pos = [], col = [], amber = [1.0, 0.62, 0.3], n = new THREE.Vector3(), B = new THREE.Vector3(), C = new THREE.Vector3();
  const tri = (a, b, c, base, sunny, haze) => {
    n.crossVectors(B.subVectors(b, a), C.subVectors(c, a)).normalize();
    const l = Math.max(0, n.dot(LIGHT)) * 1.15 * sunny + 0.2;
    for (const v of [a, b, c]) { pos.push(v.x, v.y, v.z); for (let i = 0; i < 3; i++) col.push(base[i] * l * [1, 0.8, 0.58][i] * (1 - haze.k) + haze.c[i] * haze.k); }
  };
  const house = (M, w, h, d, roof, wall, slate, haze, spire = false) => {
    w *= K; h *= K; d *= K; roof *= K;
    const v = (x, y, z) => new THREE.Vector3(x, y, z).applyMatrix4(M), a = w / 2, b = d / 2;
    const P = [v(-a, -80, b), v(a, -80, b), v(a, -80, -b), v(-a, -80, -b), v(-a, h, b), v(a, h, b), v(a, h, -b), v(-a, h, -b)];
    for (const [i, j] of [[0, 1], [1, 2], [2, 3], [3, 0]]) { tri(P[i], P[j], P[j + 4], wall, 1, haze); tri(P[i], P[j + 4], P[i + 4], wall, 1, haze); }
    if (spire) { const t = v(0, h + roof, 0); for (const [i, j] of [[4, 5], [5, 6], [6, 7], [7, 4]]) tri(P[i], P[j], t, slate, 1, haze); return; }
    const r0 = v(-a * 1.04, h + roof, 0), r1 = v(a * 1.04, h + roof, 0);
    tri(P[4], P[5], r1, slate, 1, haze); tri(P[4], r1, r0, slate, 1, haze); tri(P[6], P[7], r0, slate, 1, haze); tri(P[6], r0, r1, slate, 1, haze);
    tri(P[5], P[6], r1, wall, 1, haze); tri(P[7], P[4], r0, wall, 1, haze);
  };
  const village = (deg, dist, hill, count, seed, spread) => {
    const R = rng(seed), a0 = (deg * Math.PI) / 180, back = Math.cos(a0) > 0, haze = back ? { k: 0.5, c: [0.12, 0.088, 0.062] } : { k: 0.35, c: [0.05, 0.05, 0.053] };
    const put = (u, v) => { const a = a0 + (u * spread) / dist, r = dist + v, x = Math.sin(a) * r; return [x, rise(x) + hill * Math.exp(-u * u * 1.6) - 30 + v * 0.12, Math.cos(a) * r, a]; };
    const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0), one = new THREE.Vector3(1, 1, 1);
    const ground = back ? [0.05, 0.04, 0.03] : [0.12, 0.1, 0.07], slate = [0.14, 0.13, 0.13], stone = [0.36, 0.32, 0.27], fir = [0.02, 0.026, 0.02];
    for (let i = -24; i < 24; i++) { // the hill it stands on
      const [p, q] = [i / 14, (i + 1) / 14].map((u) => { const [x, y, z] = put(u, 0); return [new THREE.Vector3(x, y - 900, z), new THREE.Vector3(x, y + 6, z)]; });
      tri(p[0], q[0], q[1], ground, 0.6, haze); tri(p[0], q[1], p[1], ground, 0.6, haze);
    }
    for (let i = 0; i < count; i++) {
      const [x, y, z, a] = put((R() + R() - 1) * 1.15, -140 - R() * 240), w = 95 + 70 * R(), h = 62 + 44 * R(), t = 0.75 + 0.5 * R();
      M.compose(new THREE.Vector3(x, y, z), Q.setFromAxisAngle(Y, a + Math.PI + (R() - 0.5) * 1.5), one);
      house(M, w, h, 72, 42 + 14 * R(), [0.33 * t, 0.29 * t, 0.24 * t], slate, haze);
      for (let j = 1 + Math.floor(R() * 3); j > 0; j--) lights.push({ at: new THREE.Vector3((R() - 0.5) * w * 0.7 * K, h * (R() < 0.5 ? 0.35 : 0.72) * K, 40 * K).applyMatrix4(M).toArray(), size: 105, color: amber.map((c) => c * (0.8 + 0.6 * R())) });
    }
    const [cx, cy, cz, ca] = put(0.12, -120);
    M.compose(new THREE.Vector3(cx, cy, cz), Q.setFromAxisAngle(Y, ca + 0.4), one);
    house(M, 190, 120, 84, 62, stone, slate, haze);
    M.setPosition(cx - 90 * K, cy, cz);
    house(M, 62, 215, 62, 175, stone, slate, haze, true);
    // the fir on the square: a cone of lamps and its star; the strings across the street
    const [fx, fy, fz, fa] = put(-0.3, -420), ex = Math.cos(fa), ez = -Math.sin(fa);
    M.compose(new THREE.Vector3(fx, fy + 20, fz), Q.setFromAxisAngle(Y, fa), one);
    house(M, 105, -60, 105, 290, fir, fir, haze, true);
    for (let i = 0; i < 70; i++) { const h = Math.pow(R(), 1.4), s = (R() - 0.5) * 112 * K * (1 - h); lights.push({ at: [fx + ex * s, fy - 70 + 460 * h, fz + ez * s - Math.cos(fa) * 60 * K], size: 58, color: amber.map((c) => c * (0.75 + 0.5 * R())) }); }
    lights.push({ at: [fx, fy + 425, fz], size: 230, color: [1.2, 0.95, 0.68] });
    for (let g = 0; g < 4; g++) {
      const a = put(-0.75 + g * 0.42, -300), b = put(-0.45 + g * 0.42, -300);
      for (let i = 0; i <= 13; i++) { const t = i / 13; lights.push({ at: [a[0] + (b[0] - a[0]) * t, a[1] + 235 - 230 * t * (1 - t) + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t], size: 55, color: amber.map((c) => c * 0.8) }); }
    }
  };
  village(23, 11800, 430, 24, 7, 1700); //    toward the sun, left of it in the picture
  village(-15, 12200, 460, 20, 12, 1700); //  the other side of the sun
  village(172, 11800, 400, 24, 3, 1700); //   ahead of the cars, past the turret
  village(203, 12200, 480, 20, 19, 1700);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
  const m = new THREE.Mesh(geo, new THREE.ShaderMaterial({ fog: false, side: THREE.DoubleSide, uniforms: U,
    vertexShader: "attribute vec3 color; varying vec3 vC; void main() { vC = color; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
    fragmentShader: "varying vec3 vC; uniform float uAir, uTone, uIR; void main() { gl_FragColor = vec4(vC * uAir * uTone * (1.0 - 0.85 * uIR), 1.0); }" }));
  m.frustumCulled = false;
  return m;
}

/* ───────────────────────────────────────────────────────────── what is planted: rails, posts, the « 90 » */
const RAIL = 400, POST = 2600; // their periods along z
/** A camera that swings behind the central rail (the low shots from the left strip) looks through it: the rail steps out of the way. */
const STEP_OUT = (s) => { s.vertexShader = s.vertexShader.replace("#include <project_vertex>", "#include <project_vertex>\nif (cameraPosition.x < -425.0 && cameraPosition.x > -1300.0 && cameraPosition.y < 190.0) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);"); };
function makeRails() {
  const mat = airy(solid(0x9a958b, { rough: 0.48, metal: 0.4, env: 1 }), STEP_OUT); mat.userData.finish = false;
  const g = new THREE.Group(), L = 30 * RAIL;
  const s = [[0, 0], [3, 4], [8, 7], [8, 12], [3, 15.5], [3, 16.5], [8, 20], [8, 25], [3, 28], [0, 32]];
  const out = [...s, ...s.slice().reverse().map(([a, b]) => [a - 0.7, b])];
  const beam = new THREE.ExtrudeGeometry(new THREE.Shape(out.map(([a, b]) => new THREE.Vector2(a, b))), { depth: 2 * L, bevelEnabled: false }).translate(6, 44, -L);
  for (const [x, turn] of [[ROAD.rail - 14, 0], [-540, Math.PI]]) {
    const one = new THREE.Group(), n = (2 * L) / RAIL, M = new THREE.Matrix4(); one.position.x = x; one.rotation.y = turn;
    const posts = new THREE.InstancedMesh(new THREE.BoxGeometry(5, 76, 12), mat, n), bolts = new THREE.InstancedMesh(new THREE.CylinderGeometry(1.7, 1.7, 1.6, 8).rotateZ(Math.PI / 2), mat, n * 2);
    for (let i = 0; i < n; i++) {
      const z = -L + i * RAIL + 200;
      posts.setMatrixAt(i, M.makeTranslation(0, 36, z));
      for (const k of [0, 1]) bolts.setMatrixAt(i * 2 + k, M.makeTranslation(10, 60, z + (k ? 12 : -12)));
    }
    for (const m of [new THREE.Mesh(beam, mat), posts, bolts]) { m.castShadow = m.receiveShadow = true; m.frustumCulled = false; one.add(m); }
    g.add(one);
  }
  return g;
}
/** The white marker posts of the hard shoulder, their dark band. */
function makePosts() {
  const g = new THREE.Group(), n = 10, M = new THREE.Matrix4();
  const white = airy(new THREE.MeshStandardMaterial({ color: 0xa6a39b, roughness: 0.6 })), dark = airy(new THREE.MeshStandardMaterial({ color: 0x23262a, roughness: 0.5 }));
  const a = new THREE.InstancedMesh(new THREE.CylinderGeometry(5, 6.5, 96, 14).scale(1, 1, 0.7).translate(0, 46, 0), white, n), b = new THREE.InstancedMesh(new THREE.CylinderGeometry(5.35, 5.6, 17, 14).scale(1, 1, 0.7).translate(0, 76, 0), dark, n);
  for (let i = 0; i < n; i++) { M.makeTranslation(505, 0, (i - n / 2) * POST + 900); a.setMatrixAt(i, M); b.setMatrixAt(i, M); }
  for (const m of [a, b]) { m.castShadow = m.receiveShadow = true; m.frustumCulled = false; g.add(m); }
  return g;
}
function makeSign(galva) {
  const g = new THREE.Group(), R = 52, c = document.createElement("canvas"); c.width = c.height = 1024;
  const x = c.getContext("2d");
  x.fillStyle = "#d9d5cb"; x.fillRect(0, 0, 1024, 1024);
  x.beginPath(); x.arc(512, 512, 432, 0, 7); x.lineWidth = 118; x.strokeStyle = "#b3341c"; x.stroke();
  x.strokeStyle = "#14161a"; x.lineWidth = 62; x.lineJoin = x.lineCap = "round"; // the figures, drawn: no font to wait for
  x.beginPath(); x.ellipse(384, 442, 84, 92, 0, 0, 7); x.stroke();
  x.beginPath(); x.moveTo(468, 442); x.bezierCurveTo(470, 560, 452, 676, 344, 672); x.stroke();
  x.beginPath(); x.ellipse(640, 511, 86, 161, 0, 0, 7); x.stroke();
  const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 16;
  const face = airy(new THREE.MeshStandardMaterial({ map, color: 0xb8b8b8, roughness: 0.6, envMapIntensity: 0.4 }));
  const add = (geo, mat, px, py, pz) => { const m = new THREE.Mesh(geo, mat); m.position.set(px, py, pz); m.castShadow = m.receiveShadow = true; g.add(m); };
  add(new THREE.CylinderGeometry(R, R, 2.4, 72).rotateX(Math.PI / 2), galva, 0, 262, 0);
  add(new THREE.CircleGeometry(R - 0.8, 72), face, 0, 262, 1.5);
  add(new THREE.TorusGeometry(R, 1.5, 10, 72), galva, 0, 262, 0);
  add(new THREE.BoxGeometry(8, 312, 5), galva, 0, 150, -5.5);
  for (const y of [240, 284]) add(new THREE.BoxGeometry(70, 4, 3), galva, 0, y, -2.6);
  add(new THREE.CylinderGeometry(20, 24, 10, 20), galva, 0, -1, -5.5);
  g.position.set(...SIGN); g.rotation.y = -0.1;
  return g;
}

/* ───────────────────────────────────────────────────────────── the place */
export function buildVoie() {
  const group = new THREE.Group(), far = new THREE.Group();
  const T = { uYou: { value: new THREE.Vector4() }, uHim: { value: new THREE.Vector4() }, uCy: { value: new THREE.Vector3() }, uLn: { value: new THREE.Vector4() }, uBeam: { value: new THREE.Vector4() } };
  const galva = airy(solid(0x8f918f, { rough: 0.48, metal: 0.4, env: 1.1 })); galva.userData.finish = false;
  const lights = [], town = makeVillages(lights);
  for (let i = 0; i < 9; i++) for (const s of [-60, 60]) for (const kind of [1, 2]) {
    const z = i * 2900 + ((i * 977) % 1300), x = i % 3 ? -770 : -1120;
    lights.push({ at: [x + s, 66, z + (kind === 1 ? 0 : 400)], size: kind === 1 ? 150 : 66, kind, color: kind === 1 ? [0.8, 0.7, 0.55] : [0.34, 0.05, 0.02] });
  }
  far.add(makeSky(), makeFar(), town, makeLights(lights));
  const ground = makeGround(T), rails = makeRails(), posts = makePosts(), sign = makeSign(galva);
  group.add(far, ground, makeGrass(), makeTrees(), rails, posts, sign);

  const sun = new THREE.DirectionalLight(0xffcf9c, 5);
  sun.castShadow = true; sun.shadow.mapSize.setScalar(4096);
  Object.assign(sun.shadow.camera, { left: -1900, right: 1900, top: 1500, bottom: -2600, near: 500, far: 24000 });
  sun.shadow.bias = -0.0004; sun.shadow.normalBias = 1.2; sun.shadow.radius = 3;
  // the infrared projector: it stands behind the turret's window; false colour in the story, white for the camera's eye
  const spot = new THREE.SpotLight(0xffffff, 0, 0, 0.3, 0.8, 0);
  spot.position.set(MAST[0] - 12, HEAD.cy, MAST[2] + 45);
  group.add(sun, sun.target, spot, spot.target);

  // the shadow map steps by whole texels: nothing crawls along the edges while the car, and the light with it, move
  const RT = new THREE.Vector3().crossVectors(new THREE.Vector3(0, 1, 0), LIGHT).normalize(), UP = new THREE.Vector3().crossVectors(LIGHT, RT);
  const tu = 3800 / 4096, tv = 4100 / 4096, snap = (v, s) => Math.round(v / s) * s - v;
  const V = new THREE.Color(0x5cffb0), S = new THREE.Color(0xff5b2e), WHITE = new THREE.Color(0xffffff), DEEP = new THREE.Color(0xff3a14), C = new THREE.Color();
  const kept = { sun: 0, hemi: 0, rim: 0, fill: 0, air: 1, tone: 1, spot: 0 };
  let L = null;
  const lay = (u, x, axle, k) => { u.value.set(x, 100 * axle, Math.max(1, 6000 * k), k > 0.002 ? Math.min(1, k * 12) : 0); };

  return {
    group, A: { sign: anchor(sign, 0, 262, 2), rail: anchor(group, ROAD.rail, 60, 0), verge: anchor(group, 700, 0, 0) },
    update(p, time, px) {
      U.uAt.value = p.at; U.uTime.value = time; U.uPx.value = px;
      U.uAir.value = 1 - 0.8 * p.dark; U.uTone.value = 1 - 0.56 * p.bench; U.uBench.value = p.bench;
      far.position.z = p.at;
      ground.position.z = rails.position.z = Math.round(p.at / RAIL) * RAIL;
      posts.position.z = Math.round(p.at / POST) * POST;
      lay(T.uYou, ROAD.you, p.you, p.traceYou); lay(T.uHim, ROAD.him, p.him, p.traceHim);
      C.copy(V).lerp(S, p.guilt); T.uCy.value.set(C.r, C.g, C.b);
      T.uLn.value.w = p.line; T.uBeam.value.set(ROAD.you, 100 * p.you - 90, 0, p.ir);
      const t = sun.target.position; t.set(0, 0, p.at);
      t.addScaledVector(RT, snap(t.dot(RT), tu)).addScaledVector(UP, snap(t.dot(UP), tv));
      sun.position.copy(t).addScaledVector(LIGHT, 15000);
      sun.intensity = 5 * (1 - 0.87 * p.dark) * (1 - 0.55 * p.bench);
      spot.target.position.set(ROAD.you, 70, 100 * p.you - 60);
      spot.color.copy(DEEP); spot.intensity = 2.4 * p.ir;
    },
    light(stage, p) {
      const { key, hemi, rim, fill } = (L = stage.lights);
      key.intensity = 0; // the sun is ours (a low one: the kit's key stands at 47°)
      hemi.intensity = 0.75 * (1 - 0.7 * p.dark);
      rim.color.setHex(0xdfe3e6); rim.intensity = 2.1 * (1 - 0.9 * p.dark); // the pale sky behind the camera
      fill.intensity = 0.25 * (1 - 0.8 * p.dark);
      stage.scene.fog.color.copy(HAZE).multiplyScalar(U.uAir.value * U.uTone.value);
      stage.scene.fog.density = 0.00006;
    },
    /** What the camera sees: the sun filtered out, a slate sky, one hard projector from the turret. `false` puts all back. */
    infrared(on) {
      if (on) {
        kept.sun = sun.intensity; kept.air = U.uAir.value; kept.tone = U.uTone.value; kept.spot = spot.intensity;
        sun.intensity = 0.2; U.uAir.value = 0.4; U.uTone.value = 1; U.uIR.value = 1; spot.color.copy(WHITE); spot.intensity = 2.2;
        if (L) { kept.hemi = L.hemi.intensity; kept.rim = L.rim.intensity; kept.fill = L.fill.intensity; L.hemi.intensity = 0.3; L.rim.intensity = 0.5; L.fill.intensity = 0.1; }
      } else {
        sun.intensity = kept.sun; U.uAir.value = kept.air; U.uTone.value = kept.tone; U.uIR.value = 0; spot.color.copy(DEEP); spot.intensity = kept.spot;
        if (L) { L.hemi.intensity = kept.hemi; L.rim.intensity = kept.rim; L.fill.intensity = kept.fill; }
      }
    },
  };
}
