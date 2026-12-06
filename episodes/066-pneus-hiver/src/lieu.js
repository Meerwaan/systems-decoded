// DOSSIER 066 — Pneus hiver : the bench's PLACE. The tyre is no longer filmed in a black studio on a grid: it stands
// on a field of packed snow up a mountain pass, early morning, under a LOW SUN that has a place in the sky.
//
//   buildLieu() → { group, sun, U, update(S, time) }
//     group   in the bench's frame (origin = the tyre's contact point, the plaque's top at y = 0); world.js adds it to
//             the bench, so it shows and hides with it
//     sun     the low sun: a DirectionalLight that casts the long shadows (the stage's key is turned down to a sky
//             light on the bench: world.js)
//     update  reads   slab (the ground sinks under the plaque, so the plaque stands proud of the field)
//                     rolled (the field's relief and tracks slide along +z with the plaque's: contact.js's convention)
//                     tyre, twin (the contact shade under each, and the tyre's own track behind it)
//                     pair (the field falls into a cloud's shade behind the principle's two blocks)
//             nothing allocated: uniforms only.
//
// THE FIELD: a disc of snow 300 m across that RECEIVES the shadows. Its matter is in the normals, lit by the raking
// sun: long drifts (metres), wind ripples (half a metre, fading before they get under four pixels), a fine grain (two
// centimetres, close-ups only). The tyre's own track runs from under it to the far distance behind (+z: it came from
// there): a rut the width of the tread, its blocks printed in it; two old car ruts cross the field on the right,
// lines that run into depth. Far away the field melts into the haze of the horizon: the same function the dome's
// lowest band uses — no seam.
//
// THE SKY: a dome at infinity (064 col.js idiom): dark up high (the header stays readable), a band of air at the
// horizon, warmer toward the sun; the sun's halo (a core and a wide soft corona: a halo, never a lamp); three ranges
// of snowy mountains, the farthest the palest, their faces turned to the sun lit, the others in shade, rock ribs down
// the slopes, a fine bright crest near the sun. Only ink: the grade gives the cool shadows and the warm lights.
import * as THREE from "three";
import { BRAND } from "@kit/brand.js";
import { TYRE, TWIN } from "./plan.js";

/** Where the sun stands, seen from the tyre: `az` in the camera's convention (a camera at this azimuth stands between
 *  the sun and the tyre: 0 = +z, −90 = −x), `el` its height in degrees. Low: long shadows, raking light. */
export const SUN = { az: -45, el: 11 };
/** The bench's light (world.js reads it): the sun, the stage's key turned into a soft sky light, the hemisphere (sky
 *  above, the snow's bounce below — the tyre's underside is never black), the rim and fill turned down. */
export const LIGHT = { sun: 8, key: 0.6, hemi: 0.55, sky: 0xb4c0cb, ground: 0x9a968d, rim: 0.35, fill: 0.12 };
/** The patch of sun the bench stands in (cm) and how dark the field lies beyond it, in the clouds' shade. */
export const POOL = { r: 320, shade: 0.36, dim: 0.55 };
/** The ground sinks this much (cm) under the snow plaque (contact.js), as the old bench floor did. */
export const SINK = 2.5;

const DEG = Math.PI / 180;
const TAU = Math.PI * 2;
const g = (x) => x.toFixed(6);
/** The snow's albedo: the ink without its cream (a white that the grade cools in the shade). */
const SNOW = new THREE.Color(BRAND.ink).lerp(new THREE.Color(0xe4e6e8), 0.7);
const PITCH = (TAU * TYRE.r) / 66; // the tread's pitch (cm): the blocks printed in the track

/* ───────────────────────────────────────────────────────────── shared GLSL */

const GLSL_HAZE = /* glsl */ `
  // the far air in a direction (×ink): the field's horizon and the dome's lowest band share it
  float hazeAt(vec3 d, vec3 sun) {
    float e = asin(clamp(d.y, -1.0, 1.0)) / ${g(DEG)};
    float s = acos(clamp(dot(d, sun), -1.0, 1.0)) / ${g(DEG)};
    float warm = 1.0 + 1.6 * exp(-s / 28.0) + 1.2 * exp(-s / 7.0);
    return (0.03 + 0.03 * exp(-abs(e) / 2.5)) * warm;
  }`;

const GLSL_NOISE = /* glsl */ `
  float h21(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
  float vn(vec2 p) {
    vec2 i = floor(p); vec2 f = fract(p); f = f * f * (3.0 - 2.0 * f);
    return mix(mix(h21(i), h21(i + vec2(1.0, 0.0)), f.x), mix(h21(i + vec2(0.0, 1.0)), h21(i + vec2(1.0, 1.0)), f.x), f.y);
  }`;

/* ───────────────────────────────────────────────────────────── the field */

function makeField(U) {
  const mat = new THREE.MeshStandardMaterial({ color: SNOW, roughness: 1, metalness: 0, envMapIntensity: 0 }); // no studio softboxes mirrored at grazing angles: a white band across the horizon
  mat.userData.finish = false;
  mat.fog = false; // it melts into the horizon's haze itself
  mat.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, U);
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vWp;")
      .replace("#include <worldpos_vertex>", "#include <worldpos_vertex>\nvWp = (modelMatrix * vec4(transformed, 1.0)).xyz;");
    shader.fragmentShader = shader.fragmentShader
      .replace(
        "#include <common>",
        /* glsl */ `#include <common>
        varying vec3 vWp;
        uniform vec3 uInk, uSun; uniform float uRoll, uTyre, uTwin, uDim;
        ${GLSL_HAZE}
        ${GLSL_NOISE}
        // the tyre's track (x across, z along, snow coords zs): a rut the tread's width, its blocks printed in it
        float track(float x, float zw, float zs, float lod) {
          float on = smoothstep(4.0, 22.0, zw) * uTyre;
          float ax = abs(x);
          float rut = -2.2 * (1.0 - smoothstep(${g(TYRE.w / 2 - 1.5)}, ${g(TYRE.w / 2 + 0.5)}, ax));
          float lip = 1.0 * exp(-pow((ax - ${g(TYRE.w / 2 + 2.5)}) / 2.2, 2.0));
          float v = (x + ${g(TYRE.w / 2)}) / 4.4;
          float row = floor(v);
          float u = zs / ${g(PITCH)} + 0.5 * row + 0.12 * sin(v * 6.283);
          float blk = smoothstep(0.1, 0.22, fract(u)) * (1.0 - smoothstep(0.78, 0.9, fract(u)))
                    * smoothstep(0.08, 0.2, fract(v)) * (1.0 - smoothstep(0.8, 0.92, fract(v)));
          float print = -0.5 * blk * (1.0 - smoothstep(0.35, 0.8, lod)) * (1.0 - smoothstep(${g(TYRE.w / 2 - 1.0)}, ${g(TYRE.w / 2)}, ax));
          return on * (rut + lip + print);
        }
        // two old car ruts across the field, on the right: lines into depth
        float ruts(vec2 q) {
          vec2 dir = vec2(${g(Math.sin(22 * DEG))}, ${g(Math.cos(22 * DEG))});
          float o = dot(q - vec2(330.0, 0.0), vec2(dir.y, -dir.x));
          float r = 0.0;
          r -= 1.1 * (1.0 - smoothstep(6.0, 11.0, abs(o - 80.0)));
          r -= 1.1 * (1.0 - smoothstep(6.0, 11.0, abs(o + 80.0)));
          r += 0.4 * exp(-pow((abs(o - 80.0) - 13.0) / 3.0, 2.0)) + 0.4 * exp(-pow((abs(o + 80.0) - 13.0) / 3.0, 2.0));
          return r;
        }
        // the snow's height (cm) at a world point: drifts, wind ripples, grain — each fades before four pixels
        float snowH(vec2 w, float lod) {
          vec2 q = vec2(w.x, w.y - uRoll);
          float h = 3.0 * vn(q / 460.0) + 1.4 * vn(q / 170.0 + 7.3);
          vec2 wd = vec2(0.8, 0.6);
          float a = dot(q, wd), b = dot(q, vec2(-wd.y, wd.x));
          h += 0.45 * sin(a / 8.0 + 4.0 * vn(q / 70.0)) * vn(vec2(a / 90.0, b / 35.0) + 3.1) * (1.0 - smoothstep(4.0, 11.0, lod));
          h += (0.16 * vn(q / 2.4) + 0.07 * vn(q / 1.1 + 5.0)) * (1.0 - smoothstep(0.18, 0.5, lod));
          h += track(w.x, w.y, q.y, lod) + ruts(q);
          return h;
        }`,
      )
      .replace(
        "#include <color_fragment>",
        /* glsl */ `#include <color_fragment>
        float lodC = max(length(fwidth(vWp.xz)), 1e-3);
        vec2 qC = vec2(vWp.x, vWp.z - uRoll);
        float inTrack = smoothstep(4.0, 22.0, vWp.z) * uTyre * (1.0 - smoothstep(${g(TYRE.w / 2 - 1.5)}, ${g(TYRE.w / 2 + 0.5)}, abs(vWp.x)));
        float albedo = 0.88 - 0.07 * vn(qC / 95.0) - 0.07 * inTrack - 0.05 * clamp(-ruts(qC), 0.0, 1.0);
        float ao = 1.0 - 0.62 * uTyre * exp(-(vWp.x * vWp.x / 256.0 + vWp.z * vWp.z / 700.0))
                       - 0.55 * uTwin * exp(-(vWp.x * vWp.x / 256.0 + (vWp.z - ${g(TWIN.at[2])}) * (vWp.z - ${g(TWIN.at[2])}) / 700.0));
        diffuseColor.rgb *= albedo * clamp(ao, 0.0, 1.0);`,
      )
      .replace(
        "#include <normal_fragment_maps>",
        /* glsl */ `#include <normal_fragment_maps>
        {
          float lod = max(length(fwidth(vWp.xz)), 1e-3);
          float e = max(0.25, 0.7 * lod);
          float hx = snowH(vWp.xz + vec2(e, 0.0), lod) - snowH(vWp.xz - vec2(e, 0.0), lod);
          float hz = snowH(vWp.xz + vec2(0.0, e), lod) - snowH(vWp.xz - vec2(0.0, e), lod);
          vec3 nW = normalize(vec3(-hx / (2.0 * e), 1.0, -hz / (2.0 * e)));
          normal = normalize((viewMatrix * vec4(nW, 0.0)).xyz);
        }`,
      )
      .replace(
        "#include <dithering_fragment>",
        /* glsl */ `{
          vec3 toP = vWp - cameraPosition;
          // the sun breaks through on the bench: the field around the tyre is lit, beyond it lies in the clouds' shade
          gl_FragColor.rgb *= mix(${g(POOL.shade)}, 1.0, exp(-dot(vWp.xz, vWp.xz) / ${g(POOL.r * POOL.r)})) * (1.0 - uDim);
          float far = 1.0 - exp(-length(toP) / 2600.0);
          gl_FragColor.rgb = mix(gl_FragColor.rgb, uInk * hazeAt(normalize(toP), uSun), far);
        }
        #include <dithering_fragment>`,
      );
  };
  const mesh = new THREE.Mesh(new THREE.CircleGeometry(30000, 128).rotateX(-Math.PI / 2), mat);
  mesh.receiveShadow = true;
  mesh.renderOrder = -10;
  return mesh;
}

/* ───────────────────────────────────────────────────────────── the sky */

function makeSky(U) {
  const mat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.BackSide,
    uniforms: U,
    vertexShader: /* glsl */ `
      varying vec3 vDir;
      void main() {
        vDir = position; // the dome follows the eye: always behind everything, the horizon level
        vec4 p = projectionMatrix * vec4(mat3(viewMatrix) * position * 1000.0, 1.0);
        gl_Position = vec4(p.xy, p.w * 0.99995, p.w);
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uInk, uSun;
      varying vec3 vDir;
      ${GLSL_HAZE}
      float hash(float n) { return fract(sin(n * 12.9898 + 4.1) * 43758.5453); }
      float vnoise(float x, float p, float seed) {
        float i = floor(x); float f = fract(x); f = f * f * (3.0 - 2.0 * f);
        return mix(hash(mod(i, p) + seed * 37.0), hash(mod(i + 1.0, p) + seed * 37.0), f);
      }
      float crest(float a, float p, float seed) {
        float n = 0.0, w = 0.55;
        for (int k = 0; k < 5; k++) { float r = 1.0 - abs(2.0 * vnoise(a * p, p, seed + float(k)) - 1.0); n += w * r * r; w *= 0.5; p *= 2.0; }
        return n;
      }
      float rim(float d) { float w = max(fwidth(d), 1e-4); return 1.0 - smoothstep(0.9 * w, 1.8 * w, abs(d)); }
      // one range: its crest p(a) (degrees), lit on the faces turned to the sun, rock ribs, its foot in the haze
      vec3 range(vec3 col, float a, float e, float base, float amp, float per, float seed, float lit0, float side, float hz, float near) {
        float p = base + amp * crest(a, per, seed);
        if (e >= p) return col;
        float da = 0.0015;
        float slope = (base + amp * crest(a + da, per, seed) - p) / (da * 360.0);
        float lit = clamp(0.5 - 0.9 * slope * side, 0.0, 1.0);
        float snow = smoothstep(p - 3.5, p - 0.2, e);
        float aw = max(fwidth(a) * 900.0, 1e-4);
        float rib = smoothstep(0.62, 0.8, vnoise(a * 900.0, 900.0, seed + 5.0)) * smoothstep(p - 0.25, p - 1.4, e) * (1.0 - smoothstep(0.25, 0.6, aw));
        float face = lit0 * (0.22 + 0.78 * lit) * (1.0 - 0.45 * rib) * (0.35 + 0.65 * snow);
        return uInk * mix(hz, face, mix(0.35, 1.0, near) * smoothstep(-1.5, p, e));
      }
      void main() {
        vec3 d = normalize(vDir);
        float e = asin(clamp(d.y, -1.0, 1.0)) / ${g(DEG)};
        float a = atan(d.z, d.x) / ${g(TAU)} + 0.5;
        float aS = atan(uSun.z, uSun.x) / ${g(TAU)} + 0.5;
        float side = sign(sin((aS - a) * ${g(TAU)}));
        float s = acos(clamp(dot(d, uSun), -1.0, 1.0)) / ${g(DEG)};
        float hz = hazeAt(d, uSun);
        // the air: dark up high, the horizon's band, warmer toward the sun
        float sky = hz * exp(-max(e, 0.0) / 7.0) + 0.006 + 0.02 * exp(-max(e, 0.0) / 30.0);
        float halo = 0.9 * exp(-(s / 0.75) * (s / 0.75)) + 0.22 * exp(-s / 2.2) + 0.08 * exp(-s / 8.0) + 0.03 * exp(-s / 24.0);
        vec3 col = uInk * (sky + halo);
        float glow = 0.5 + 2.5 * exp(-s / 12.0);
        // three ranges, the farthest first (palest, flattest contrast); each hides what lies behind it
        col = range(col, a, e, 1.2, 7.5, 16.0, 1.0, 0.13, side, hz, 0.0);
        col += uInk * rim(e - (1.2 + 7.5 * crest(a, 16.0, 1.0))) * 0.04 * glow;
        col = range(col, a, e, 0.3, 5.0, 26.0, 7.0, 0.17, side, hz, 0.5);
        col += uInk * rim(e - (0.3 + 5.0 * crest(a, 26.0, 7.0))) * 0.05 * glow;
        col = range(col, a, e, -0.7, 2.4, 38.0, 13.0, 0.22, side, hz, 1.0);
        if (e < 0.0) col = uInk * hz; // under the horizon: the field's far haze (the field covers it anyway)
        gl_FragColor = vec4(col, 1.0);
      }`,
  });
  const sky = new THREE.Mesh(new THREE.SphereGeometry(1, 64, 32), mat);
  sky.frustumCulled = false;
  sky.renderOrder = -20;
  return sky;
}

/* ───────────────────────────────────────────────────────────── the place */

export function buildLieu() {
  const group = new THREE.Group();
  const U = {
    uInk: { value: new THREE.Color(BRAND.ink) },
    uSun: { value: new THREE.Vector3() },
    uRoll: { value: 0 },
    uTyre: { value: 1 },
    uTwin: { value: 0 },
    uDim: { value: 0 },
  };
  const field = makeField(U);
  const sky = makeSky(U);
  group.add(sky, field);

  // the sun: its shadows run long across the field (a box stretched along the sun's way on the ground)
  const sun = new THREE.DirectionalLight(0xfff3e6, LIGHT.sun);
  sun.castShadow = true;
  sun.shadow.mapSize.setScalar(2048);
  sun.shadow.bias = -0.0004;
  sun.shadow.normalBias = 0.6;
  Object.assign(sun.shadow.camera, { left: -230, right: 230, top: 140, bottom: -140, near: 400, far: 3200 });
  sun.shadow.camera.updateProjectionMatrix();
  group.add(sun, sun.target);

  let az = NaN, el = NaN;
  function aim(a, e) {
    if (a === az && e === el) return;
    az = a; el = e;
    const ce = Math.cos(e * DEG);
    U.uSun.value.set(Math.sin(a * DEG) * ce, Math.sin(e * DEG), Math.cos(a * DEG) * ce);
    const s = U.uSun.value;
    // the shadow box centred a little down the sun's way: the tyre's long shadow stays inside it
    const k = 90 / Math.max(0.2, ce);
    sun.target.position.set(-s.x * k, TYRE.r * 0.5, -s.z * k);
    sun.position.set(sun.target.position.x + s.x * 1800, sun.target.position.y + s.y * 1800, sun.target.position.z + s.z * 1800);
    sun.target.updateMatrixWorld();
  }
  aim(SUN.az, SUN.el);

  return {
    group, sun, U, field, sky,
    /** Every frame (several times per frame): the state only. */
    update(S) {
      aim(S.sunAz ?? SUN.az, S.sunEl ?? SUN.el); // sunAz / sunEl: trial frames only (look --file … "state")
      field.position.y = -SINK * Math.min(1, (S.slab || 0) * 4);
      U.uRoll.value = 100 * (S.rolled || 0);
      U.uTyre.value = Math.min(1, Math.max(0, S.tyre ?? 1));
      U.uTwin.value = Math.min(1, Math.max(0, S.twin || 0));
      // the principle is filmed at snow level: the lit field behind it would swallow the white of the snow strip and
      // the thermometer — a cloud's shade passes over the field while the pair is shown
      U.uDim.value = POOL.dim * Math.min(1, Math.max(0, S.pair || 0));
    },
  };
}
