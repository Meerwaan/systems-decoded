// DOSSIER 076 — THE PLACE: the bathroom, the glass screen, the water around the system (docs/076-decors.md « douche.js »;
// journal docs/journal/076-douche.md). The bathroom itself is the 073's (salle.js + its dressing + the WC of siphon.js),
// imported as it is, never edited: this file wraps it.
//
//   buildDouche() → { group, A, env, salle, siphon, update(p, time, px) }
//   group   plan.js coordinates (the 073's frame); world.js adds it to the scene
//   env     the bathroom's HDR panorama (salle.env): world.js gives it to scene.environment (the chrome and the glass reflect it)
//   A       window, tray, wc, cistern (inside, its water's surface), angleValve, tee (the cold riser's tee), hotRiser,
//           coldRiser (both at the mixer's height, in the wall), screen (the glass's middle), jet (mid-spray), jetFoot (where
//           it hits the tray), hand (the child's palm), steam (the steam's heart, above the jet)
//   p       room sun flush xwall cold hot heat flow steam kid reach safe mood
//   LIGHT   (passe 2) the frosted pane as an area light (cold day), a cold hemisphere, the sun patch's warm bounce; the
//           073 mirror and faience softened on their own uniforms (no direct specular in the mirror) — salle.js untouched
//
// What it builds, plein and painted unless said:
//   THE SCREEN   8 mm toughened glass on the tray's left edge: a reflecting skin (black, additive: only the room's panorama
//                and the window mirrored in it, with the glass's own Fresnel; no direct light: a glint is a bulb), a mist that climbs from the foot with
//                `steam` (irregular top, droplets, two or three runs that wiped it), lit where the low sun crosses it and
//                glowing when the eye looks through it toward the window (contre-jour); its 8 mm edges pale green; the chrome
//                wall profile and the top stabiliser bar.
//   THE WALL     `xwall`: the copper risers, the tee, the branch behind the basin, drawn THROUGH the faience (see PIERCE): a thin
//                glass shell (two lines), a soft dark groove behind it, and inside, the water — cold ink, hot signal — with
//                streaks that run with the flow; the cold one thins and slows with `cold`, the hot one swells with `hot`. The
//                chrome angle valve and the braided flexible are in the room: always there, solid.
//   THE CISTERN  `xwall`: the porcelain turns to dark glass (a dark fill, its edges as lines), and inside, solid: the water
//                (its level is cisternLevel(flush)), the fill valve and its float riding the water, the flush valve and its bell;
//                while it refills, the fill valve's jet pours in — « le réservoir boit » — fed by the flexible's core.
//   THE JET      a rain of ≈ 380 fine streams from the head's plate (plan.js HEAD, tilted 8°) to the tray, lit warm where the low
//                sun crosses their foot, brighter seen against the window; splashes on the tray and on the child's palm (the
//                streams stop on the hand); `flow` → 0: the streams break into drops, then only drips fall off the plate.
//                `heat` tints the water toward signal (a little: 0.45 at most, never a figure); `safe` turns it veille.
//   THE STEAM    soft volutes (procedural, no texture) rising from the jet and the tray, drifting toward the window; they take the
//                sun's beam and glow in contre-jour; they fade near the walls and near the lens (never a flat veil).
//   THE HAND     a child's (5–6 years) left forearm and hand, palm up, entering from the right of the shower toward the jet:
//                painted skin with a wet coat, a chubby palm, five fingers in three phalanges, nails; bare, the forearm dissolving
//                into the steam before the elbow (never the body); light THROUGH the skin at its silhouette. `reach` 1 the fingers under the
//                spray … 0 pulled back along the arm, fingers curling (the flinch).
//
// PIERCE (the X-ray through the wall): a vertex shader moves a point TOWARD THE EYE along its own ray by b cm — it stays on
// the same pixel, only its depth changes — so it wins over the faience in front of it but not over what stands further in
// front (the mixer's bar, the basin, the hand). b = A / |ray.z| + B: the wall pipes (A 8.5: 6 cm of lining, and the bar is
// 10–13 cm in front), the cistern's inside (B 28), the flexible's core (B 3). depthTest stays on.
import * as THREE from "three";
import { BRAND } from "@kit/brand.js";
import { solid, anchor, box, cyl } from "@kit/build3d.js";
import { rng } from "@kit/rng.js";
import { RectAreaLightUniformsLib } from "three/addons/lights/RectAreaLightUniformsLib.js";
import { buildSalle } from "../../073-siphon/src/salle.js";
import { dressSalle } from "../../073-siphon/src/habillage.js";
import { buildSiphon } from "../../073-siphon/src/siphon.js";
import { OLD_COLUMN, SCREEN, PIPES, CISTERN, JET, HEAD, HAND, cisternLevel, FLUSH, WINDOW, TRAY, WC } from "./plan.js";

const clamp01 = (x) => Math.min(1, Math.max(0, x));
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, x) => {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const f2 = (v) => v.toFixed(2);
const DEG = Math.PI / 180;

/* ── the 073's window and sun (salle.js constants, read-only copies: the beam test of the 073's rain) ── */
const WX = -102, WY0 = WINDOW.sill, WY1 = WINDOW.sill + WINDOW.h, WZ0 = WINDOW.centre[2] - WINDOW.w / 2, WZ1 = WINDOW.centre[2] + WINDOW.w / 2;
const SUN_DIR = new THREE.Vector3(1, -0.69, -0.05).normalize();
const WIN_C = new THREE.Vector3(WX, (WY0 + WY1) / 2, WINDOW.centre[2]);
const BEAM_GLSL = /* glsl */ `
float sdInBeam(vec3 p, vec3 sd) {
  float tt = max((p.x - (${f2(WX)})) / max(sd.x, 0.05), 0.0);
  vec3 q = p - sd * tt;
  return smoothstep(${f2(WY0 - 3)}, ${f2(WY0 + 3)}, q.y) * (1.0 - smoothstep(${f2(WY1 - 3)}, ${f2(WY1 + 3)}, q.y))
       * smoothstep(${f2(WZ0 - 3)}, ${f2(WZ0 + 3)}, q.z) * (1.0 - smoothstep(${f2(WZ1 - 3)}, ${f2(WZ1 + 3)}, q.z));
}
`;
const NOISE_GLSL = /* glsl */ `
float h12(vec2 p) { vec3 p3 = fract(vec3(p.xyx) * 0.1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
float vnoise(vec2 p) {
  vec2 i = floor(p), f = fract(p); vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(h12(i), h12(i + vec2(1.0, 0.0)), u.x), mix(h12(i + vec2(0.0, 1.0)), h12(i + vec2(1.0, 1.0)), u.x), u.y);
}
float fbm(vec2 p) { float a = 0.5, s = 0.0; for (int k = 0; k < 4; k++) { s += a * vnoise(p); p = p * 2.03 + vec2(1.7, 9.2); a *= 0.5; } return s; }
`;
const PIERCE_GLSL = /* glsl */ `
uniform vec2 uPierce;
vec4 pierceMV(vec4 mv, vec3 wp) {
  float dz = abs(normalize(wp - cameraPosition).z);
  float b = uPierce.x / max(dz, 0.3) + uPierce.y;
  float L = length(mv.xyz);
  mv.xyz *= max(L - b, 0.55 * L) / max(L, 1.0);
  return mv;
}
`;

const INK = new THREE.Color(BRAND.ink), SIGNAL = new THREE.Color(BRAND.signal), VEILLE = new THREE.Color(BRAND.veille);
const SUN_COL = new THREE.Color(0xffe2bc);

/** A built-in material (solid) drawn through what stands a little in front of it (PIERCE). */
function pierced(mat, A, B) {
  const u = { value: new THREE.Vector2(A, B) };
  mat.onBeforeCompile = (sh) => {
    sh.uniforms.uPierce = u;
    sh.vertexShader = sh.vertexShader
      .replace("#include <common>", "#include <common>\n" + PIERCE_GLSL)
      .replace("#include <project_vertex>", "#include <project_vertex>\n{ vec4 wpP = modelMatrix * vec4(transformed, 1.0); mvPosition = pierceMV(mvPosition, wpP.xyz); gl_Position = projectionMatrix * mvPosition; }");
  };
  mat.customProgramCacheKey = () => "sd076-pierce";
  return mat;
}

/** Hide every mesh of the 073 salle that lies wholly inside the old column's box (its bar mixer, rail, arm, round head). */
function hideOldColumn(group) {
  const box3 = new THREE.Box3(
    new THREE.Vector3(OLD_COLUMN.x[0], OLD_COLUMN.y[0], OLD_COLUMN.z[0]),
    new THREE.Vector3(OLD_COLUMN.x[1], OLD_COLUMN.y[1], OLD_COLUMN.z[1]),
  );
  const b = new THREE.Box3();
  group.updateMatrixWorld(true);
  const hidden = [];
  group.traverse((o) => {
    if (!o.isMesh) return;
    b.setFromObject(o);
    if (!b.isEmpty() && box3.containsBox(b)) hidden.push(o);
  });
  for (const o of hidden) o.visible = false;
  return hidden.length;
}

/** A polyline with rounded corners (radius rb), as a curve (arc-length parametrised by TubeGeometry). */
function polyCurve(pts, rb = 2.5) {
  const path = new THREE.CurvePath();
  const P = pts.map((p) => new THREE.Vector3(...p));
  let start = P[0].clone();
  for (let i = 1; i < P.length; i++) {
    const a = P[i - 1], b = P[i];
    if (i < P.length - 1) {
      const c = P[i + 1];
      const r = Math.min(rb, a.distanceTo(b) / 2, b.distanceTo(c) / 2);
      const p1 = b.clone().addScaledVector(a.clone().sub(b).normalize(), r);
      const p2 = b.clone().addScaledVector(c.clone().sub(b).normalize(), r);
      path.add(new THREE.LineCurve3(start, p1));
      path.add(new THREE.QuadraticBezierCurve3(p1, b.clone(), p2));
      start = p2;
    } else path.add(new THREE.LineCurve3(start, b.clone()));
  }
  return path;
}

/* ─────────────────────────────────────────── THE X-RAY PIPES (water core, dark groove, glass shell) */
const XR0 = 1; // the tubes are built at radius 1 and pushed to their radius in the vertex shader
function coreMat(color, pierce) {
  return new THREE.ShaderMaterial({
    uniforms: {
      uColor: { value: new THREE.Color(color) }, uK: { value: 1 }, uAmt: { value: 0 }, uR: { value: 0.6 }, uLen: { value: 100 },
      uTime: { value: 0 }, uSpeed: { value: 20 }, uPeriod: { value: 9 }, uDash: { value: 0.45 }, uBase: { value: 0.35 },
      uPierce: { value: new THREE.Vector2(...pierce) },
    },
    transparent: true,
    depthWrite: false,
    vertexShader: /* glsl */ `
      uniform float uR, uLen; varying float vU; varying vec3 vN; varying vec3 vV;
      ${PIERCE_GLSL}
      void main() {
        vec3 p = position + normal * (uR - ${f2(XR0)});
        vU = uv.x * uLen;
        vec4 wp = modelMatrix * vec4(p, 1.0);
        vec4 mv = viewMatrix * wp;
        vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz);
        gl_Position = projectionMatrix * pierceMV(mv, wp.xyz);
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor; uniform float uK, uAmt, uTime, uSpeed, uPeriod, uDash, uBase; varying float vU; varying vec3 vN; varying vec3 vV;
      void main() {
        float facing = abs(dot(normalize(vN), normalize(vV)));
        float body = 0.45 + 0.55 * facing;
        float s = fract((vU - uTime * uSpeed) / uPeriod);
        float dash = smoothstep(0.0, 0.1, s) * (1.0 - smoothstep(uDash, uDash + 0.1, s));
        float k = uK * body * (uBase + (1.0 - uBase) * dash);
        gl_FragColor = vec4(uColor * k, uAmt);
      }`,
  });
}
function grooveMat(pierce) {
  return new THREE.ShaderMaterial({
    uniforms: { uAmt: { value: 0 }, uPierce: { value: new THREE.Vector2(...pierce) } },
    transparent: true,
    depthWrite: false,
    vertexShader: /* glsl */ `
      varying vec3 vN; varying vec3 vV;
      ${PIERCE_GLSL}
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vec4 mv = viewMatrix * wp;
        vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz);
        gl_Position = projectionMatrix * pierceMV(mv, wp.xyz);
      }`,
    fragmentShader: /* glsl */ `
      uniform float uAmt; varying vec3 vN; varying vec3 vV;
      void main() {
        float facing = clamp(abs(dot(normalize(vN), normalize(vV))), 0.0, 1.0);
        gl_FragColor = vec4(0.0, 0.0, 0.0, uAmt * 0.62 * pow(facing, 1.4));
      }`,
  });
}
/** Glass shell: Fresnel rim (a tube → its two lines), or a box's edges as lines (`half`: the box's half sizes). */
function shellMat(pierce, half = null) {
  return new THREE.ShaderMaterial({
    uniforms: { uAmt: { value: 0 }, uK: { value: 0.9 }, uColor: { value: INK.clone() }, uHalf: { value: half ?? new THREE.Vector3() }, uPierce: { value: new THREE.Vector2(...pierce) } },
    defines: half ? { BOX: 1 } : {},
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    vertexShader: /* glsl */ `
      varying vec3 vN; varying vec3 vV; varying vec3 vL;
      ${PIERCE_GLSL}
      void main() {
        vL = position;
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vec4 mv = viewMatrix * wp;
        vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz);
        gl_Position = projectionMatrix * pierceMV(mv, wp.xyz);
      }`,
    fragmentShader: /* glsl */ `
      uniform float uAmt, uK; uniform vec3 uColor, uHalf; varying vec3 vN; varying vec3 vV; varying vec3 vL;
      void main() {
        float g = clamp(1.0 - abs(dot(normalize(vN), normalize(vV))), 0.0, 1.0);
        float light = 0.9 * pow(g, 3.0);
      #ifdef BOX
        vec3 d = uHalf - abs(vL);
        float a = min(d.x, min(d.y, d.z)), c = max(d.x, max(d.y, d.z));
        float b = d.x + d.y + d.z - a - c;
        float fw = max(fwidth(b), 1e-3);
        float lw = max(0.22, 1.2 * fw);
        light = 0.08 * pow(g, 2.0) + (1.0 - smoothstep(lw, lw + fw, b)) * (gl_FrontFacing ? 1.0 : 0.45);
      #endif
        gl_FragColor = vec4(uColor * uK * light * uAmt, 1.0);
      }`,
  });
}

/** One pipe in the wall: three tubes on the same curve (the water core, the dark groove, the glass shell). */
function xPipe(parent, pts, color, { r = PIPES.r, pierce = [8.5, 0], rb = 2.5, segs = 120 } = {}) {
  const curve = polyCurve(pts, rb);
  const len = curve.getLength();
  const tube = (rad) => new THREE.TubeGeometry(curve, segs, rad, 12, false);
  const core = new THREE.Mesh(tube(XR0), coreMat(color, pierce));
  core.material.uniforms.uLen.value = len;
  core.renderOrder = 33;
  const groove = new THREE.Mesh(tube(r * 3.2), grooveMat(pierce));
  groove.renderOrder = 31;
  const shell = new THREE.Mesh(tube(r), shellMat(pierce));
  shell.renderOrder = 35;
  for (const m of [core, groove, shell]) { m.frustumCulled = false; parent.add(m); }
  return { core, groove, shell, len, cu: core.material.uniforms, gu: groove.material.uniforms, su: shell.material.uniforms };
}

/* ─────────────────────────────────────────── THE JET */
const HEAD_N = new THREE.Vector3(0, -Math.cos(HEAD.tilt * DEG), Math.sin(HEAD.tilt * DEG)); // the plate's normal (down, a little toward the room)
const G = 981;
const TRAY_EDGE = TRAY.top + 0.5;
const DX = 155, DZ = -23; // the 073's drain: the tray slopes toward it
const trayY = (x, z) => TRAY_EDGE - 0.5 * (1 - clamp01(Math.max(Math.abs(x - DX), Math.abs(z - DZ)) / 43));

function makeJet() {
  const r = rng(7604);
  const NJ = 380, NDR = 34, NTS = 140, NHS = 70, N = NJ + NDR + NTS + NHS;
  const base = new THREE.PlaneGeometry(1, 1);
  const geo = new THREE.InstancedBufferGeometry();
  geo.index = base.index;
  geo.setAttribute("position", base.attributes.position);
  geo.instanceCount = N;
  const O = new Float32Array(N * 3), V = new Float32Array(N * 3), T = new Float32Array(N * 4), X = new Float32Array(N * 2);
  const u = new THREE.Vector3(1, 0, 0), w = new THREE.Vector3().crossVectors(HEAD_N, u).normalize();
  u.crossVectors(w, HEAD_N).normalize();
  const face = new THREE.Vector3(...HEAD.at).addScaledVector(HEAD_N, 1.3);
  const foot = new THREE.Vector3(...JET.to);
  const o = new THREE.Vector3(), d = new THREE.Vector3(), tgt = new THREE.Vector3();
  const PLATE = HEAD.r - 2.2;
  const land = [], keepOf = [];
  const nozzles = [];
  for (let i = 0; i < NJ; i++) {
    const a = r() * 2 * Math.PI, rr = Math.sqrt(r()) * PLATE;
    o.copy(face).addScaledVector(u, Math.cos(a) * rr).addScaledVector(w, Math.sin(a) * rr);
    nozzles.push(o.clone());
    // aim at the foot, opened to the spray's radius there, with a little scatter
    tgt.set(foot.x + Math.cos(a) * rr * (JET.spread / PLATE), foot.y, foot.z + Math.sin(a) * rr * (JET.spread / PLATE));
    d.copy(tgt).sub(o).normalize();
    d.x += (r() - 0.5) * 0.03; d.z += (r() - 0.5) * 0.03;
    d.normalize();
    const speed = 150 + r() * 50;
    const vy = d.y * speed;
    const floorY = trayY(tgt.x, tgt.z);
    const tauL = (vy + Math.sqrt(vy * vy + 2 * G * (o.y - floorY))) / G; // vy < 0: the time to fall to the tray
    O.set([o.x, o.y, o.z], i * 3);
    V.set([d.x * speed, vy, d.z * speed], i * 3);
    const th = r();
    T.set([tauL, r(), 0.55 + 0.45 * r(), 0], i * 4);
    X.set([th, r()], i * 2);
    const lx = o.x + d.x * speed * tauL, lz = o.z + d.z * speed * tauL;
    land.push([lx, trayY(lx, lz) + 0.15, lz]);
    keepOf.push(th);
  }
  // drips: off the plate, one by one, once the water is cut
  for (let k = 0; k < NDR; k++) {
    const i = NJ + k;
    const n = nozzles[Math.floor(r() * NJ)];
    const tf = Math.sqrt((2 * (n.y - trayY(n.x, n.z))) / G);
    O.set([n.x, n.y - 0.4, n.z], i * 3);
    V.set([0, -8, 0], i * 3);
    T.set([0.9 + 1.4 * r(), r(), 0.6 + 0.4 * r(), 1], i * 4);
    X.set([tf, r()], i * 2);
  }
  // splashes on the tray (each tied to the stream that lands there)
  for (let k = 0; k < NTS; k++) {
    const i = NJ + NDR + k;
    const j = Math.floor(r() * NJ);
    const L = land[j];
    const a = r() * 2 * Math.PI, h = 14 + r() * 36, vy = 40 + r() * 60;
    O.set(L, i * 3);
    V.set([Math.cos(a) * h, vy, Math.sin(a) * h], i * 3);
    T.set([(2 * vy) / G, r(), 0.4 + 0.4 * r(), 2], i * 4);
    X.set([keepOf[j], r()], i * 2);
  }
  // splashes off the child's fingers (placed in the shader along the hand)
  for (let k = 0; k < NHS; k++) {
    const i = NJ + NDR + NTS + k;
    const a = r() * 2 * Math.PI, h = 10 + r() * 30, vy = 25 + r() * 55;
    O.set([r(), (r() - 0.5) * 3.2, (r() - 0.5) * 3.2], i * 3);
    V.set([Math.cos(a) * h, vy, Math.sin(a) * h], i * 3);
    T.set([(2 * vy) / G + 0.06, r(), 0.35 + 0.4 * r(), 3], i * 4);
    X.set([r(), r()], i * 2);
  }
  geo.setAttribute("aO", new THREE.InstancedBufferAttribute(O, 3));
  geo.setAttribute("aV", new THREE.InstancedBufferAttribute(V, 3));
  geo.setAttribute("aT", new THREE.InstancedBufferAttribute(T, 4));
  geo.setAttribute("aX", new THREE.InstancedBufferAttribute(X, 2));
  const uniforms = {
    uTime: { value: 0 }, uAmount: { value: 0 }, uDrip: { value: 0 }, uKeep: { value: 1 }, uDt: { value: 0.03 }, uW: { value: 0.13 },
    uSun: { value: 0 }, uSunDir: { value: SUN_DIR.clone() }, uWin: { value: WIN_C.clone() },
    uView: { value: new THREE.Vector2(BRAND.W, BRAND.H) },
    uColor: { value: INK.clone().multiplyScalar(1.2) }, uSunCol: { value: SUN_COL.clone().multiplyScalar(2.4) },
    uHandA: { value: new THREE.Vector4(0, -1e4, 0, 0) }, uHandB: { value: new THREE.Vector3(0, -1e4, 0) }, uHandK: { value: 0 },
  };
  const mat = new THREE.ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    vertexShader: /* glsl */ `
      uniform float uTime, uAmount, uDrip, uKeep, uDt, uW, uSun, uHandK; uniform vec2 uView; uniform vec3 uSunDir, uWin, uHandB; uniform vec4 uHandA;
      attribute vec3 aO, aV; attribute vec4 aT; attribute vec2 aX;
      varying float vA; varying float vX; varying float vY; varying float vS; varying float vB;
      ${BEAM_GLSL}
      float h11(float n) { return fract(sin(n) * 43758.5453); }
      void main() {
        float kind = aT.w;
        float life = max(aT.x, 0.02);
        float cyc = uTime / life + aT.y;
        float tau = fract(cyc) * life;
        float k = tau / life;
        vec3 o = aO;
        float amt = uAmount * aT.z;
        float dt = uDt;
        float env = smoothstep(0.0, 0.08, k) * (1.0 - smoothstep(0.82, 1.0, k));
        float on = step(aX.x, uKeep * 1.05) * step(h11(floor(cyc) * 12.9898 + aX.y * 78.233), 0.3 + 0.7 * uKeep);
        if (kind < 0.5) {
          amt *= on;
        } else if (kind < 1.5) { // a drip: it hangs, then falls in its last tf seconds
          float tf = aX.x;
          float tl = tau - (life - tf);
          amt = 3.0 * uDrip * aT.z * step(0.0, tl);
          tau = max(tl, 0.0);
          k = tau / tf;
          env = smoothstep(0.0, 0.05, k) * (1.0 - smoothstep(0.9, 1.0, k));
          dt = 0.034;
        } else if (kind < 2.5) {
          amt *= 0.7 * on;
          dt = 0.025;
        } else { // off the fingers
          o = mix(uHandA.xyz, uHandB, 0.15 + 0.85 * aO.x) + vec3(aO.y, 1.1, aO.z);
          amt *= 0.8 * uHandK * on;
          dt = 0.025;
          env = smoothstep(0.0, 0.1, k) * (1.0 - smoothstep(0.7, 1.0, k));
        }
        vec3 p1 = o + aV * tau + vec3(0.0, -490.5 * tau * tau, 0.0);
        float t0 = max(tau - dt, 0.0);
        vec3 p0 = o + aV * t0 + vec3(0.0, -490.5 * t0 * t0, 0.0);
        // the streams stop on the child's hand
        if (kind < 1.5 && uHandK > 0.5) {
          vec2 ab = uHandB.xz - uHandA.xz;
          float tt = clamp(dot(p1.xz - uHandA.xz, ab) / max(dot(ab, ab), 1e-3), 0.0, 1.0);
          float dxz = length(p1.xz - (uHandA.xz + ab * tt));
          float hy = mix(uHandA.y, uHandB.y, tt) + 1.2;
          if (dxz < uHandA.w) {
            if (p0.y < hy) amt = 0.0;
            else p1.y = max(p1.y, hy);
          }
        }
        float along = position.x + 0.5;
        vec4 m0 = modelViewMatrix * vec4(p0, 1.0);
        vec4 m1 = modelViewMatrix * vec4(p1, 1.0);
        vec4 c0 = projectionMatrix * m0;
        vec4 c1 = projectionMatrix * m1;
        float ok = (c0.w > 1.0 && c1.w > 1.0) ? 1.0 : 0.0;
        vec2 s0 = c0.xy / max(c0.w, 1.0) * uView * 0.5;
        vec2 s1 = c1.xy / max(c1.w, 1.0) * uView * 0.5;
        vec2 dd = s1 - s0;
        float L = length(dd);
        vec2 dir = L > 0.01 ? dd / L : vec2(0.0, 1.0);
        vec2 perp = vec2(-dir.y, dir.x);
        vec4 c = mix(c0, c1, along);
        float depth = max(-mix(m0.z, m1.z, along), 1.0);
        float wpx = max(2.0, uW * (kind > 0.5 && kind < 1.5 ? 2.6 : 1.0) * projectionMatrix[1][1] * uView.y * 0.5 / depth);
        c.xy += perp * position.y * wpx / (uView * 0.5) * c.w;
        gl_Position = c;
        vA = amt * ok * env * min(1.0, 2.0 / wpx + 0.35);
        vS = uSun * sdInBeam(p1, uSunDir);
        vB = uSun * pow(clamp(dot(normalize(p1 - cameraPosition), normalize(uWin - p1)), 0.0, 1.0), 16.0);
        vX = along;
        vY = position.y * 2.0;
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor, uSunCol; varying float vA; varying float vX; varying float vY; varying float vS; varying float vB;
      void main() {
        float a = vA * (1.0 - vY * vY) * (0.25 + 0.75 * vX);
        gl_FragColor = vec4((uColor * (1.0 - 0.5 * vS) * (1.0 + 0.55 * vB) + uSunCol * vS) * a, 1.0); // retouche v2: 0.9 → 0.55 (the streams against the window)
      }`,
  });
  const m = new THREE.Mesh(geo, mat);
  m.frustumCulled = false;
  m.renderOrder = 6;
  return { mesh: m, uniforms };
}

/** The sheet of water on the tray around the jet's foot: rings running outward, brighter in the sun's patch. */
function makeFilm() {
  const [cx, , cz] = JET.to;
  const R = 40;
  const geo = new THREE.PlaneGeometry(2 * R, 2 * R, 48, 48).rotateX(-Math.PI / 2).translate(cx, 0, cz);
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = Math.min(TRAY.x[1] - 1.5, Math.max(TRAY.x[0] + 1.5, p.getX(i)));
    const z = Math.min(TRAY.z[1] - 1.5, Math.max(TRAY.z[0] + 1.5, p.getZ(i)));
    p.setXYZ(i, x, trayY(x, z) + 0.07, z);
  }
  const uniforms = {
    uTime: { value: 0 }, uAmount: { value: 0 }, uSun: { value: 0 }, uSunDir: { value: SUN_DIR.clone() },
    uColor: { value: INK.clone() }, uSunCol: { value: SUN_COL.clone() }, uC: { value: new THREE.Vector2(cx, cz) },
  };
  const mat = new THREE.ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
    vertexShader: /* glsl */ `
      varying vec3 vP;
      void main() { vP = (modelMatrix * vec4(position, 1.0)).xyz; gl_Position = projectionMatrix * viewMatrix * vec4(vP, 1.0); }`,
    fragmentShader: /* glsl */ `
      uniform float uTime, uAmount, uSun; uniform vec3 uColor, uSunCol, uSunDir; uniform vec2 uC; varying vec3 vP;
      ${BEAM_GLSL}
      ${NOISE_GLSL}
      void main() {
        vec2 q = vP.xz - uC;
        float r = length(q);
        float th = atan(q.y, q.x);
        // retouche passe 2: no rings (they read as neon circles on the floor at 270 px) — a wet sheen that shivers, and the
        // splash where the streams land; nothing with a contour
        float sheen = fbm(q * 0.22 + vec2(uTime * 0.9, -uTime * 0.7));
        float impact = (1.0 - smoothstep(5.0, 13.0, r)) * pow(clamp(vnoise(q * 0.9 + vec2(uTime * 9.0, -uTime * 7.0)), 0.0, 1.0), 3.0);
        float m = 1.0 - smoothstep(10.0, 30.0, r);
        float s = uSun * sdInBeam(vP, uSunDir);
        gl_FragColor = vec4((uColor * 0.6 + uSunCol * s) * uAmount * (m * 0.05 * (0.5 + sheen) + impact * 0.32), 1.0);
      }`,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.renderOrder = 5;
  return { mesh, uniforms };
}

/* ─────────────────────────────────────────── THE STEAM */
function makeSteam() {
  const r = rng(7611);
  const N = 84;
  const base = new THREE.PlaneGeometry(1, 1);
  const geo = new THREE.InstancedBufferGeometry();
  geo.index = base.index;
  geo.setAttribute("position", base.attributes.position);
  geo.instanceCount = N;
  const S = new Float32Array(N * 3), P = new Float32Array(N * 4), R = new Float32Array(N * 3);
  const [fx, , fz] = JET.to;
  for (let i = 0; i < N; i++) {
    let x, y, z;
    if (i % 5 < 2) { // off the tray, around the jet's foot
      const a = r() * 2 * Math.PI, rr = 4 + r() * 24;
      x = fx + Math.cos(a) * rr; z = fz + Math.sin(a) * rr * 0.8; y = 8 + r() * 14;
    } else { // off the jet itself
      const a = r() * 2 * Math.PI, rr = r() * 15;
      x = 136 + Math.cos(a) * rr; z = -33 + Math.sin(a) * rr; y = 30 + r() * 130;
    }
    S.set([x, y, Math.max(-52, Math.min(5, z))], i * 3);
    P.set([r(), 7 + 5 * r(), 34 + 36 * r(), r()], i * 4); // phase, life (s), size (cm), the threshold to exist
    R.set([8 + 8 * r(), 1.5 + 3 * r(), r()], i * 3); //       rise (cm/s), drift toward the window (cm/s), seed
  }
  geo.setAttribute("aS", new THREE.InstancedBufferAttribute(S, 3));
  geo.setAttribute("aP", new THREE.InstancedBufferAttribute(P, 4));
  geo.setAttribute("aR", new THREE.InstancedBufferAttribute(R, 3));
  const uniforms = {
    uTime: { value: 0 }, uSteam: { value: 0 }, uRoom: { value: 1 }, uSun: { value: 1 },
    uSunDir: { value: SUN_DIR.clone() }, uWin: { value: WIN_C.clone() }, uInk: { value: INK.clone() }, uSunCol: { value: SUN_COL.clone() },
  };
  const mat = new THREE.ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    blending: THREE.CustomBlending,
    blendSrc: THREE.OneFactor,
    blendDst: THREE.OneMinusSrcAlphaFactor,
    vertexShader: /* glsl */ `
      uniform float uTime, uSteam; attribute vec3 aS, aR; attribute vec4 aP;
      varying vec2 vUv; varying vec3 vW; varying float vA; varying float vSeed; varying float vDepth;
      void main() {
        float life = aP.y;
        float k = fract(uTime / life + aP.x);
        float age = k * life;
        vec3 c = aS + vec3(-aR.y * age + 3.0 * sin(age * 0.7 + aR.z * 6.0), aR.x * age, 4.0 * sin(age * 0.5 + aR.z * 3.0));
        float size = aP.z * (0.5 + 0.9 * k) * (0.75 + 0.35 * uSteam);
        vec3 right = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]);
        vec3 up = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]);
        float rot = aR.z * 6.283 + age * 0.12;
        vec2 q = mat2(cos(rot), sin(rot), -sin(rot), cos(rot)) * position.xy;
        vec3 wp = (modelMatrix * vec4(c, 1.0)).xyz + (right * q.x + up * q.y) * size;
        vW = wp;
        vUv = position.xy * 2.0;
        vSeed = aR.z;
        float exist = smoothstep(aP.w - 0.12, aP.w + 0.12, uSteam * 1.15);
        vA = exist * smoothstep(0.0, 0.18, k) * (1.0 - smoothstep(0.55, 1.0, k));
        vec4 mv = viewMatrix * vec4(wp, 1.0);
        vDepth = -mv.z;
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */ `
      uniform float uTime, uSteam, uRoom, uSun; uniform vec3 uSunDir, uWin, uInk, uSunCol;
      varying vec2 vUv; varying vec3 vW; varying float vA; varying float vSeed; varying float vDepth;
      ${BEAM_GLSL}
      ${NOISE_GLSL}
      void main() {
        float r2 = dot(vUv, vUv);
        vec2 w = vUv * vec2(1.1, 0.55) + vSeed * 13.0;
        vec2 warp = vec2(fbm(w + vec2(0.0, -uTime * 0.05)), fbm(w + vec2(5.2, 1.3 - uTime * 0.05)));
        float n = fbm(w * 1.4 + 2.2 * warp);
        float d = exp(-2.6 * r2) * clamp(1.9 * (n - 0.43), 0.0, 1.0) * (1.0 - smoothstep(0.75, 1.0, sqrt(r2)));
        d *= vA * (0.09 + 0.13 * uSteam);
        d *= smoothstep(-68.0, -54.0, vW.z) * smoothstep(4.5, 14.0, vW.y) * (1.0 - smoothstep(228.0, 248.0, vW.y)) * (1.0 - smoothstep(186.0, 199.0, vW.x));
        d *= smoothstep(40.0, 110.0, vDepth);
        float beam = sdInBeam(vW, uSunDir);
        // passe 2: the contre-jour lobe was cos⁴ (a round white blob over the hand in every pose toward the window): a narrow
        // halo around the window's own direction + a faint broad one — the light has a place, the steam a shape
        float cb = clamp(dot(normalize(vW - cameraPosition), normalize(uWin - vW)), 0.0, 1.0);
        // retouche v2: the tight halo was a white point at the bar's left end in the wide climax (47.25–48.8 s): it gives
        // way to the broad one (the contre-jour stays, warm, never a flash brighter than the jet and the hand)
        float back = 0.22 * pow(cb, 28.0) + 0.16 * pow(cb, 4.0);
        float lit = uSun * (0.8 * beam + back);
        // retouche 13/12: the steam's own grey was a milky veil over the whole frame (image 0): it now reads by the light it
        // takes (the sun's beam, the window behind it), its own grey a third of what it was — the volutes, not a fog
        vec3 col = min(uInk * (0.10 + 0.12 * uRoom) + uSunCol * lit, vec3(1.25));
        gl_FragColor = vec4(col * d, d * 0.4);
      }`,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.frustumCulled = false;
  mesh.renderOrder = 9;
  return { mesh, uniforms };
}

/* ─────────────────────────────────────────── THE SCREEN */
function makeScreen(chrome) {
  const g = new THREE.Group();
  const [z0, z1] = SCREEN.z, [y0, y1] = SCREEN.y;
  const W = z1 - z0, H = y1 - y0, zc = (z0 + z1) / 2, yc = (y0 + y1) / 2;
  const plane = new THREE.PlaneGeometry(W, H, 1, 1).rotateY(Math.PI / 2).translate(SCREEN.x, yc, zc);
  // the reflecting skin: black and additive, only what the glass mirrors (the panorama, the window, the key's glint)
  const reflect = new THREE.MeshStandardMaterial({
    color: 0x000000, roughness: 0.05, metalness: 0, envMapIntensity: 1.6,
    transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide,
  });
  // passe 2: no direct light in the glass (the key's and the sun's glints were white discs with bloom, sitting on the hand
  // in every contre-jour pose): it mirrors the room's panorama only — the window is in it, where it should be
  reflect.onBeforeCompile = (sh) => {
    sh.fragmentShader = sh.fragmentShader.replace("#include <lights_fragment_end>", "#include <lights_fragment_end>\nreflectedLight.directSpecular = vec3(0.0); reflectedLight.directDiffuse = vec3(0.0);");
  };
  reflect.customProgramCacheKey = () => "sd076-screen-env";
  const skin = new THREE.Mesh(plane, reflect);
  skin.renderOrder = 3;
  // the mist, the droplets, the runs
  const mu = {
    uSteam: { value: 0 }, uRoom: { value: 1 }, uSun: { value: 1 }, uTime: { value: 0 },
    uSunDir: { value: SUN_DIR.clone() }, uWin: { value: WIN_C.clone() }, uInk: { value: INK.clone() }, uSunCol: { value: SUN_COL.clone() },
  };
  const mistMat = new THREE.ShaderMaterial({
    uniforms: mu,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.CustomBlending,
    blendSrc: THREE.OneFactor,
    blendDst: THREE.OneMinusSrcAlphaFactor,
    vertexShader: /* glsl */ `
      varying vec3 vW;
      void main() { vW = (modelMatrix * vec4(position, 1.0)).xyz; gl_Position = projectionMatrix * viewMatrix * vec4(vW, 1.0); }`,
    fragmentShader: /* glsl */ `
      uniform float uSteam, uRoom, uSun, uTime; uniform vec3 uSunDir, uWin, uInk, uSunCol; varying vec3 vW;
      ${BEAM_GLSL}
      ${NOISE_GLSL}
      void main() {
        vec2 q = vec2(vW.z, vW.y);
        float st = clamp(uSteam, 0.0, 1.0);
        float H = 14.0 + 150.0 * pow(st, 0.8);
        float edgeN = fbm(q * vec2(0.05, 0.03) + vec2(3.1, uTime * 0.015));
        float m = 1.0 - smoothstep(H - 46.0, H + 8.0, q.y + 30.0 * (edgeN - 0.5));
        m *= smoothstep(0.02, 0.2, st);
        float tex = fbm(q * vec2(0.09, 0.06) + 11.0);
        float fine = fbm(q * 0.35 + 4.0);
        // condensation in blotches, thicker toward the foot, finer grain inside
        float dens = m * smoothstep(0.3, 0.72, tex + 0.25 * (1.0 - q.y / max(H, 1.0))) * (0.75 + 0.25 * fine);
        // runs: a drop slid down and wiped a clear line through the mist
        float cw = 5.5;
        float ci = floor((q.x + 68.0) / cw);
        float cx = (ci + 0.2 + 0.6 * h12(vec2(ci, 3.0))) * cw - 68.0 + 0.45 * sin(q.y * 0.19 + ci * 2.1);
        float has = step(0.62, h12(vec2(ci, 7.0)));
        float top = H * (0.3 + 0.6 * h12(vec2(ci, 9.0)));
        float fwx = fwidth(q.x);
        float dist = abs(q.x - cx);
        float trail = has * (1.0 - smoothstep(0.22, 0.22 + max(1.2 * fwx, 0.12), dist)) * step(q.y, top) * smoothstep(5.0, 9.0, q.y);
        dens *= 1.0 - 0.85 * trail;
        // droplets: small lenses in and just above the mist
        vec2 gq = q / 0.75;
        vec2 gi = floor(gq);
        vec2 gf = fract(gq) - 0.5;
        vec2 off = (vec2(h12(gi + 5.3), h12(gi + 9.1)) - 0.5) * 0.45;
        float hr = h12(gi);
        float rr = 0.1 + 0.26 * hr * hr;
        float dd = length(gf - off);
        float ffw = fwidth(dd);
        float dropOn = step(0.4, h12(gi + 2.7)) * clamp(m * 1.4 + 0.12 * st, 0.0, 1.0);
        float drop = dropOn * (1.0 - smoothstep(rr - ffw, rr + ffw, dd));
        float spark = dropOn * (1.0 - smoothstep(0.0, rr * 0.35 + ffw, length(gf - off - vec2(-rr * 0.35, rr * 0.4))));
        float sub = clamp(ffw * 2.5 - 0.2, 0.0, 1.0);
        drop = mix(drop, dropOn * 0.15, sub);
        spark = mix(spark, dropOn * 0.03, sub);
        // light: the room, the sun's beam crossing the glass, the window behind it
        float beam = sdInBeam(vW, uSunDir);
        float back = pow(clamp(dot(normalize(vW - cameraPosition), normalize(uWin - vW)), 0.0, 1.0), 5.0);
        float L = 0.07 + 0.24 * uRoom + uSun * (0.75 * beam + 0.38 * back);
        vec3 col = mix(uInk, uSunCol, clamp(beam + 0.6 * back, 0.0, 1.0)) * L;
        float a = 0.035 + dens * 0.62 * (1.0 - 0.6 * drop);
        vec3 rgb = col * a * 1.1 + uSunCol * spark * (0.25 + 1.6 * uSun * (beam + back)) * (0.4 + 0.6 * uRoom) + uInk * trail * m * 0.06 * L;
        gl_FragColor = vec4(rgb, a);
      }`,
  });
  const mist = new THREE.Mesh(plane.clone().translate(0.45, 0, 0), mistMat);
  mist.renderOrder = 3;
  // the 8 mm edges: toughened glass is green in its thickness
  const edgeMat = solid(0x86b09c, { rough: 0.12, env: 1.8 });
  edgeMat.transparent = true; edgeMat.opacity = 0.85; edgeMat.userData.finish = false;
  const front = new THREE.Mesh(new THREE.BoxGeometry(SCREEN.thick, H, SCREEN.thick), edgeMat);
  front.position.set(SCREEN.x, yc, z1 - SCREEN.thick / 2);
  const topE = new THREE.Mesh(new THREE.BoxGeometry(SCREEN.thick, SCREEN.thick, W), edgeMat);
  topE.position.set(SCREEN.x, y1 - SCREEN.thick / 2, zc);
  // the chrome wall profile, the bottom seal, the stabiliser bar along the top to the back wall
  const prof = new THREE.Mesh(box(2.4, H + 1, 3.2, 0.35), chrome);
  prof.position.set(SCREEN.x, yc, z0 + 1.6);
  const seal = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.9, W - 2), solid(0x2a2c2c, { rough: 0.5 }));
  seal.position.set(SCREEN.x, y0 + 0.45, zc + 1);
  const bx = SCREEN.x + 1.8, by = SCREEN.bar.y;
  const bar = new THREE.Mesh(cyl(0.8, W - 4, 0.15, 24).rotateX(Math.PI / 2), chrome);
  bar.position.set(bx, by, zc - 1);
  const flange = new THREE.Mesh(cyl(2.4, 0.8, 0.2, 32).rotateX(Math.PI / 2), chrome);
  flange.position.set(bx, by, z0 + 0.4);
  const clamp = new THREE.Mesh(box(4.4, 3.4, 4.2, 0.5), chrome);
  clamp.position.set(SCREEN.x + 0.6, by, z1 - 5);
  for (const m of [front, topE, prof, bar, flange, clamp]) m.castShadow = true;
  g.add(skin, mist, front, topE, prof, seal, bar, flange, clamp);
  return { group: g, mu, reflect, edgeMat };
}

/* ─────────────────────────────────────────── THE CHILD'S FOREARM AND HAND */
// Its frame: x from the fingers (−x) to the elbow (+x), y the palm's normal (palm up), z across (the thumb at +z: a left
// hand, the thumb toward the cameras of the shower, which stand at +x +z). Origin: the wrist.
const ARM_X = new THREE.Vector3(0.85, -0.3, -0.43).normalize(); // toward the elbow: in from the right of the shower
const ARM_Y = new THREE.Vector3(0, 1, 0).addScaledVector(ARM_X, -ARM_X.y).normalize();
const ARM_Z = new THREE.Vector3().crossVectors(ARM_X, ARM_Y);
const PALM_C = -3.8; //   the palm's centre, from the wrist (the HAND anchor: plan.js HAND.under is this point)
const HAND_PULL = 15; //  reach 0: pulled back along the arm by this much (cm), and 4 cm lower
const SKIN = 0xe4d0c6; // a child's light skin, not tanned: the warm comes from the light and the blood under it

/** Skin: a wet physical coat + what makes it read as skin, not plastic — a tone that changes over the hand (vertex colours:
 *  the palm and the fingertips flushed, the wrist's crease, the forearm paler underneath), and the light THROUGH it: a warm
 *  red at the silhouette (the low sun and the window behind the hand), never a flat front light. `fade`: the arm dissolves
 *  toward the body (local x, cm from the wrist) — the body is never drawn. */
function skinMat(fade) {
  const m = new THREE.MeshPhysicalMaterial({
    color: SKIN, vertexColors: true, roughness: 0.52, metalness: 0, clearcoat: 0.55, clearcoatRoughness: 0.22,
    sheen: 0.2, sheenRoughness: 0.5, sheenColor: 0xf4e4de, transparent: true,
    polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1,
  });
  m.userData.finish = false;
  m.userData.sss = { value: 0.5 };
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uSss = m.userData.sss;
    sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nvarying float vSx;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvSx = position.x;");
    sh.fragmentShader = sh.fragmentShader
      .replace("#include <common>", "#include <common>\nvarying float vSx; uniform float uSss;")
      .replace("#include <color_fragment>", fade ? `#include <color_fragment>\ndiffuseColor.a *= 1.0 - smoothstep(${f2(fade[0])}, ${f2(fade[1])}, vSx);` : "#include <color_fragment>")
      .replace("#include <dithering_fragment>", `#include <dithering_fragment>
        { float ndv = clamp(abs(dot(normalize(normal), normalize(vViewPosition))), 0.0, 1.0);
          float rim = pow(1.0 - ndv, 2.2);
          gl_FragColor.rgb += uSss * vec3(0.95, 0.36, 0.24) * rim * 0.55;
          gl_FragColor.rgb *= mix(vec3(1.0), vec3(1.0, 0.93, 0.9), 0.5 * (1.0 - ndv)); }`);
  };
  m.customProgramCacheKey = () => "sd076-skin" + (fade ? "-fade" : "");
  return m;
}
/** Paint a geometry's vertex colours: f(x, y, z) → a multiplier of the skin's tone (r, g, b), written into `c`. */
function paint(geo, f) {
  const p = geo.attributes.position, col = new Float32Array(p.count * 3), c = [1, 1, 1];
  for (let i = 0; i < p.count; i++) {
    c[0] = c[1] = c[2] = 1;
    f(p.getX(i), p.getY(i), p.getZ(i), c);
    col[i * 3] = c[0]; col[i * 3 + 1] = c[1]; col[i * 3 + 2] = c[2];
  }
  geo.setAttribute("color", new THREE.BufferAttribute(col, 3));
  return geo;
}
const FLUSHED = (k, c) => { c[0] *= 1 - 0.02 * k; c[1] *= 1 - 0.13 * k; c[2] *= 1 - 0.14 * k; }; // blood under the skin

function ellipsoid(sx, sy, sz, boxy = 0.6, seg = 28) {
  const g = new THREE.SphereGeometry(1, seg, Math.round(seg * 0.7));
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const f = (v) => Math.sign(v) * Math.pow(Math.abs(v), boxy);
    const v = new THREE.Vector3(f(x), f(y), f(z));
    const n = Math.max(1, v.length() / 1.25);
    p.setXYZ(i, (v.x / n) * sx, (v.y / n) * sy, (v.z / n) * sz);
  }
  g.computeVertexNormals();
  return g;
}

function makeArm() {
  const g = new THREE.Group();
  g.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(ARM_X, ARM_Y, ARM_Z));
  // passe 2: no sleeve (a pyjama tube in a running shower read as a mannequin's) — a bare forearm that dissolves into the
  // steam before the elbow: less arm, truer
  const skin = skinMat(null);
  const armSkin = skinMat([9, 19]);
  const nail = new THREE.MeshStandardMaterial({ color: 0xf2dcd2, roughness: 0.25, transparent: true });
  nail.userData.finish = false;
  const mats = [skin, armSkin, nail];
  const add = (parent, geo, mat, pos) => {
    if (mat !== nail && !geo.attributes.color) paint(geo, () => {});
    const m = new THREE.Mesh(geo, mat);
    if (pos) m.position.set(...pos);
    m.castShadow = true;
    parent.add(m);
    return m;
  };

  // the forearm: a child's, round and soft, oval in section, swelling a little toward the elbow; the wrist's crease, the
  // underside paler, the top a touch warmer
  const fa = [[1.62, -1.6], [1.86, -0.4], [1.92, 0.4], [2.1, 2.5], [2.36, 5.5], [2.6, 8.5], [2.74, 11], [2.82, 14], [2.9, 17], [2.95, 20]].map(([rr, y]) => new THREE.Vector2(rr, y));
  const forearm = paint(new THREE.LatheGeometry(fa, 48).rotateZ(-Math.PI / 2).scale(1, 0.86, 1.16), (x, y, z, c) => {
    const crease = Math.exp(-Math.pow((x - 0.1) / 0.45, 2));
    FLUSHED(0.5 * crease, c);
    c[0] *= 1 - 0.1 * crease; c[1] *= 1 - 0.12 * crease; c[2] *= 1 - 0.12 * crease;
    const under = clamp01(y / 2.2); // the inner side of the forearm (+y: the palm faces up)
    c[0] *= 1 + 0.03 * under; c[1] *= 1 + 0.04 * under; c[2] *= 1 + 0.05 * under;
  });
  add(g, forearm, armSkin);

  // the hand: pivots at the wrist
  const hand = new THREE.Group();
  g.add(hand);
  add(hand, paint(ellipsoid(4.0, 1.12, 3.0, 0.62), (x, y, z, c) => FLUSHED(0.3 + 0.35 * clamp01(y / 1.1) * (1 - Math.abs(z) / 3), c)), skin, [PALM_C, 0, 0]); //               the palm
  add(hand, paint(ellipsoid(2.5, 1.05, 1.55, 0.8), (x, y, z, c) => FLUSHED(0.45, c)), skin, [-2.4, 0.35, 1.85]).rotation.y = 0.35; // the thumb's mound
  add(hand, ellipsoid(2.9, 0.9, 1.1, 0.8), skin, [-3.6, 0.25, -1.95]); //             the little finger's edge
  const FING = [
    { z: 2.0, x: -7.1, L: [2.2, 1.35, 1.1], r: 0.74, yaw: 4 },
    { z: 0.68, x: -7.5, L: [2.45, 1.5, 1.2], r: 0.77, yaw: 1 },
    { z: -0.66, x: -7.3, L: [2.3, 1.42, 1.1], r: 0.72, yaw: -3 },
    { z: -1.9, x: -6.7, L: [1.8, 1.1, 0.95], r: 0.63, yaw: -7 },
  ];
  const joints = []; // [group, rest curl, fist curl]
  // passe 3: a phalanx is a tapered, flattened shaft (wider than deep), swollen at its knuckle, the last one ending on a
  // soft pad — capsules of one radius read as a mannequin's fingers at 270 px
  const seg = (L, r0, r1, tip) => {
    const P = tip
      ? [[0, -0.5 * r0], [0.72 * r0, -0.3 * r0], [r0 * 1.04, 0.12 * L], [r0 * 0.95, 0.45 * L], [r1 * 1.02, 0.82 * L], [r1 * 0.9, L + 0.2 * r1], [r1 * 0.62, L + 0.62 * r1], [0, L + 0.86 * r1]]
      : [[0, -0.55 * r0], [0.75 * r0, -0.32 * r0], [r0 * 1.06, 0.14 * L], [r0 * 0.93, 0.5 * L], [r1 * 1.0, 0.92 * L], [r1 * 0.78, L + 0.3 * r1], [0, L + 0.55 * r1]];
    return new THREE.LatheGeometry(P.map(([a, b]) => new THREE.Vector2(a, b)), 18).rotateZ(Math.PI / 2).scale(1, 0.84, 1.04);
  };
  const SPREAD = [0.68, 0.78, 0.9, 1.0]; // the recoil curls the little finger most, the index least
  for (const [fi, f] of FING.entries()) {
    let parent = new THREE.Group();
    parent.position.set(f.x, 0.05, f.z);
    parent.rotation.y = f.yaw * DEG;
    hand.add(parent);
    add(hand, paint(new THREE.SphereGeometry(f.r * 1.12, 16, 12), (x, y, z, c) => FLUSHED(0.4, c)), skin, [f.x + 0.35, 0.02, f.z]); // the knuckle joins the palm
    for (let k = 0; k < 3; k++) {
      const rr = f.r * [1.04, 0.95, 0.88][k], rn = f.r * [0.95, 0.88, 0.8][k];
      add(parent, paint(seg(f.L[k], rr, rn, k === 2), (x, y, z, c) => FLUSHED(k === 2 ? 0.25 + 0.45 * clamp01(-x / f.L[2]) : 0.12 + 0.3 * Math.exp(-x * x), c)), skin);
      joints.push([parent, [0.15, 0.2, 0.12][k] + 0.04 * fi, [0.95, 1.15, 0.7][k] * SPREAD[fi]]);
      if (k === 2) add(parent, new THREE.SphereGeometry(1, 14, 8).scale(f.L[2] * 0.34, 0.13, rn * 0.66), nail, [-f.L[2] * 0.6, -rn * 0.8, 0]);
      const next = new THREE.Group();
      next.position.set(-f.L[k], 0, 0);
      parent.add(next);
      parent = next;
    }
  }
  // the thumb: out of its mound, forward and out, in the palm's plane
  let tp = new THREE.Group();
  tp.position.set(-2.6, 0.15, 2.7);
  tp.rotation.set(0, 48 * DEG, 0);
  hand.add(tp);
  const thumbJ = [];
  for (const [L, rr] of [[2.2, 0.78], [1.75, 0.72]]) {
    add(tp, paint(seg(L, rr, rr * 0.9, thumbJ.length === 1), (x, y, z, c) => FLUSHED(0.2 + 0.3 * clamp01(-x / L), c)), skin);
    thumbJ.push(tp);
    const next = new THREE.Group();
    next.position.set(-L, 0, 0);
    tp.add(next);
    tp = next;
  }
  add(thumbJ[1], new THREE.SphereGeometry(1, 14, 8).scale(0.62, 0.14, 0.5), nail, [-1.0, -0.66, 0]);

  const under = new THREE.Vector3(...HAND.under);
  const pulled = under.clone().addScaledVector(ARM_X, HAND_PULL).add(new THREE.Vector3(0, -4, 0));
  const wrist = new THREE.Vector3();
  return {
    group: g, hand, mats,
    /** reach 1 under the spray … 0 pulled back, fingers curling; kid: its opacity. Writes the hand's footprint (palm, tips). */
    update(reach, kid, safe, room, lit, A, B) {
      const r = clamp01(reach);
      wrist.lerpVectors(pulled, under, r).addScaledVector(ARM_X, -PALM_C);
      g.position.copy(wrist);
      const curl = 1 - r;
      for (let i = 0; i < joints.length; i++) joints[i][0].rotation.z = -lerp(joints[i][1], joints[i][2], curl);
      thumbJ[0].rotation.z = -lerp(0.05, 0.5, curl);
      thumbJ[0].rotation.x = -lerp(0, 0.6, curl);
      thumbJ[1].rotation.z = -lerp(0.1, 0.7, curl);
      hand.rotation.z = -0.32 * curl;
      const o = clamp01(kid);
      for (const m of mats) m.opacity = o;
      for (let i = 0; i < 2; i++) {
        const m = mats[i];
        // retouche v2: the arm stays a painted, solid arm in the chute (`safe` no longer turns it veille: the neon is for
        // what changes state — the water — never the skin)
        m.emissive.setRGB(0.012, 0.008, 0.006);
        m.color.setHex(SKIN).multiplyScalar(0.5 + 0.5 * room);
        m.userData.sss.value = 0.25 + 0.75 * lit;
      }
      // the footprint the streams stop on: the palm's centre and the fingertips (straight, or curled in)
      const reachLen = 9.4 * (1 - 0.55 * curl);
      A.set(wrist.x + ARM_X.x * PALM_C + ARM_Y.x * 1.1, wrist.y + ARM_X.y * PALM_C + ARM_Y.y * 1.1, wrist.z + ARM_X.z * PALM_C + ARM_Y.z * 1.1, 3.4);
      B.set(A.x - ARM_X.x * reachLen, A.y - ARM_X.y * reachLen, A.z - ARM_X.z * reachLen);
    },
  };
}

/* ─────────────────────────────────────────── THE CISTERN'S INSIDE */
function makeCistern(chromeLike) {
  const g = new THREE.Group();
  const C = WC.cistern;
  const hx = C.w / 2, zc = (C.z[0] + C.z[1]) / 2, hz = (C.z[1] - C.z[0]) / 2, yc = (C.y[0] + C.y[1]) / 2, hy = (C.y[1] - C.y[0]) / 2;
  const PC = [0, 28];
  // the porcelain turns to dark glass: a dark fill (its front faces only: one layer), then its edges as lines
  const darkMat = grooveMat(PC);
  darkMat.fragmentShader = /* glsl */ `uniform float uAmt; void main() { gl_FragColor = vec4(0.012, 0.012, 0.014, uAmt * 0.86); }`;
  const dark = new THREE.Mesh(new THREE.BoxGeometry(2 * hx - 1.6, 2 * hy - 1.6, 2 * hz - 1.6), darkMat);
  dark.position.set(WC.x, yc, zc);
  dark.renderOrder = 30;
  const shell = new THREE.Mesh(new THREE.BoxGeometry(2 * hx, 2 * hy, 2 * hz), shellMat(PC, new THREE.Vector3(hx, hy, hz)));
  shell.position.copy(dark.position);
  shell.renderOrder = 36;
  // the water: its body, its bright surface
  const wu = { uAmt: { value: 0 }, uTop: { value: CISTERN.full }, uTime: { value: 0 }, uStir: { value: 0 }, uColor: { value: INK.clone() }, uPierce: { value: new THREE.Vector2(...PC) } };
  const waterMat = new THREE.ShaderMaterial({
    uniforms: wu,
    transparent: true,
    depthWrite: false,
    vertexShader: /* glsl */ `
      varying vec3 vW; varying vec3 vN; varying vec3 vV;
      ${PIERCE_GLSL}
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0); vW = wp.xyz;
        vec4 mv = viewMatrix * wp;
        vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz);
        gl_Position = projectionMatrix * pierceMV(mv, wp.xyz);
      }`,
    fragmentShader: /* glsl */ `
      uniform float uAmt, uTop, uTime, uStir; uniform vec3 uColor; varying vec3 vW; varying vec3 vN; varying vec3 vV;
      void main() {
        float top = smoothstep(uTop - 1.0, uTop - 0.15, vW.y);
        float rip = 0.75 + 0.25 * sin(vW.x * 0.9 + vW.z * 0.6 - uTime * 7.0) * uStir;
        float g = clamp(1.0 - abs(dot(normalize(vN), normalize(vV))), 0.0, 1.0);
        vec3 col = uColor * (0.3 + 1.5 * top * rip + 0.35 * g);
        gl_FragColor = vec4(col, uAmt * (0.5 + 0.4 * top));
      }`,
  });
  const water = new THREE.Mesh(new THREE.BoxGeometry(2 * hx - 3, 1, 2 * hz - 3).translate(0, 0.5, 0), waterMat);
  water.position.set(WC.x, C.y[0] + 1.5, zc);
  water.renderOrder = 33;
  // the mechanism, solid (grey plastic), drawn through the porcelain
  const plastic = pierced(solid(0xa9aca8, { rough: 0.5 }), 0, 28);
  const plasticDark = pierced(solid(0x5d605e, { rough: 0.55 }), 0, 28);
  const float = pierced(solid(0xc4c6c0, { rough: 0.45 }), 0, 28);
  const mats = [plastic, plasticDark, float];
  for (const m of mats) { m.transparent = true; m.userData.finish = false; }
  const [fvx, fvy, fvz] = CISTERN.fillValve;
  const body = new THREE.Mesh(cyl(1.25, 34, 0.15, 24), plastic);
  body.position.set(fvx, fvy + 17, fvz);
  const head = new THREE.Mesh(cyl(2.1, 4, 0.3, 28), plastic);
  head.position.set(fvx, fvy + 35, fvz);
  const floatM = new THREE.Mesh(cyl(3.1, 5.5, 0.4, 32), float);
  floatM.position.set(fvx, CISTERN.full - 1.5, fvz);
  const [flx, fly, flz] = CISTERN.flushValve;
  const seat = new THREE.Mesh(cyl(4.6, 2.2, 0.3, 32), plasticDark);
  seat.position.set(flx, C.y[0] + 2.2, flz);
  const over = new THREE.Mesh(cyl(1.5, 30, 0.2, 24), plastic);
  over.position.set(flx, fly + 15, flz);
  const bell = new THREE.Mesh(cyl(3.3, 8, 0.3, 32), plasticDark);
  bell.position.set(flx, fly + 4.5, flz);
  const rod = new THREE.Mesh(cyl(0.35, 22, 0.05, 10), plastic);
  rod.position.set(flx, fly + 19, flz);
  const parts = [body, head, floatM, seat, over, bell, rod];
  for (const m of parts) m.renderOrder = 32;
  // the fill valve's jet pouring in while it drinks
  const jetCurve = new THREE.LineCurve3(new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, -1, 0));
  const pour = new THREE.Mesh(new THREE.TubeGeometry(jetCurve, 8, XR0, 10, false), coreMat(BRAND.ink, PC));
  pour.renderOrder = 34;
  pour.frustumCulled = false;
  g.add(dark, shell, water, ...parts, pour);
  void chromeLike;
  return {
    group: g, mats,
    shellU: shell.material.uniforms, darkU: darkMat.uniforms, wu, pour, pu: pour.material.uniforms, floatM, bell, rod, water,
  };
}

export function buildDouche() {
  const group = new THREE.Group();
  group.name = "douche";

  /* THE 073 BATHROOM, as it is */
  const salle = buildSalle();
  const dress = dressSalle();
  salle.group.add(dress.group);
  const siphon = buildSiphon();
  group.add(salle.group, siphon.group);
  group.userData.oldColumnHidden = hideOldColumn(salle.group); // the 073's column: hidden (the 076 mixer stands in its place)
  // passe 2: the 073's mirror (metal, rough 0.1) mirrored the studio key and the sun's spot as LIGHT BULBS — a white disc
  // with bloom on the hand in every contre-jour pose (P1, B, C, climaxWide: through the screen). On its material, from here
  // (salle.js untouched): no direct specular, only what a mirror shows — the room's panorama and the window (its glint,
  // a little softer).
  let mirrors = 0;
  salle.group.traverse((o) => {
    const u = o.isMesh && o.material?.userData?.u;
    if (!(u?.uGlint && u.uGlint.value === 3)) return;
    const m = o.material, prev = m.onBeforeCompile, prevKey = m.customProgramCacheKey.bind(m);
    m.onBeforeCompile = (sh, r) => {
      prev(sh, r);
      sh.fragmentShader = sh.fragmentShader.replace("#include <lights_fragment_end>", "#include <lights_fragment_end>\nreflectedLight.directSpecular = vec3(0.0);");
    };
    m.customProgramCacheKey = () => prevKey() + ".sd076mirror";
    u.uGlint.value = 1.8;
    mirrors++;
  });
  // the glossy faience mirrors the window too (glint 1.4), kept, softer. (The warm disc over the bar in the old climaxWide,
  // az 38, is NOT this: passe 3 hid the glint, the area light, the mirror, the screen, the steam, the jet and the 073 salle
  // one by one, it stayed — it follows the view, gone at az ≤ 24 and at az ≥ 56: a hot glint on the mixer's chrome.)
  salle.group.traverse((o) => {
    const u = o.isMesh && o.material?.userData?.u;
    if (u?.uGlint && u.uGlint.value === 1.4) u.uGlint.value = 0.7;
  });
  group.userData.mirrorSoftened = mirrors;
  const RP = { room: 1, sun: 1, under: 0, wall: 0, door: 0, bag: 0, rain: 0, mood: 0, halfWC: 0 };
  const SP = {
    flush: 0, see: 0, halfWC: 0, level: 1, section: 0, explode: 0, push: 0, gas: 0, gasWC: 0, through: 0, vapor: 0, sewer: 0,
    litWC: 0, litShower: 0, litBasin: 0, ruler: 0, xray: 0, rain: 0, under: 0, wall: 0, room: 1, mood: 0,
  };

  /* chrome, like the 073's fittings */
  const CHROME = new THREE.Color(0xd2d6d9);
  const chrome = solid(0xd2d6d9, { rough: 0.14, metal: 0.5, env: 1.7 });
  const BRAID = new THREE.Color(0xa4a8aa);
  const braid = solid(0xa4a8aa, { rough: 0.42, metal: 0.45, env: 1.2 });

  /* THE DAYLIGHT (passe 2): the 073 was set to a half-light (its retouche of 13/12); here the morning comes in. A cold day
   *  through the frosted pane (a light just inside it, falling off across the room: the faience reads, with a gradient from
   *  the window to the shower), and the warm bounce of the sun's patch on the tray up the shower's walls. No shadows. */
  // the pane itself is the light (an area light of its size, facing into the room): the glass and the chrome mirror a
  // window, never a point; a point light here put a white disc on the screen (passe 2, planche p1)
  RectAreaLightUniformsLib.init();
  const day = new THREE.RectAreaLight(0xd2def2, 0, WINDOW.w, WINDOW.h);
  day.position.set(-89, WINDOW.sill + WINDOW.h / 2, WINDOW.centre[2]);
  day.lookAt(200, WINDOW.sill + WINDOW.h / 2 - 25, WINDOW.centre[2]);
  const dayLow = new THREE.HemisphereLight(0xcbd8ec, 0x2a221c, 0); // the cold day everywhere, no glint
  const sunUp = new THREE.PointLight(0xffd2a0, 0, 0, 2);
  sunUp.position.set(150, 20, -12);
  group.add(day, dayLow, sunUp);
  // retouche v2 (standard 064, point 2: a light that has a place): the low sun through the window lands ON THE BACK WALL
  // too — a warm patch on the faience behind the mixer and the shower, the bar and the column casting their shadow in it.
  // It enters by the window's front edge, low, raking the tiles. Story only (room ≥ 0.8): the cuts in the chrome (room 0.65
  // to 0.7) and the X-ray wall (0.45) keep their light.
  const SUN_WALL = new THREE.Color(0xffc68c);
  const sunWall = new THREE.SpotLight(SUN_WALL, 0, 0, 13 * DEG, 0.75, 0);
  sunWall.position.set(-86, 182, 16);
  sunWall.target.position.set(160, 92, -68);
  sunWall.castShadow = true;
  sunWall.shadow.mapSize.setScalar(2048);
  sunWall.shadow.bias = -0.0003;
  sunWall.shadow.normalBias = 0.3;
  sunWall.shadow.camera.near = 30;
  sunWall.shadow.camera.far = 420;
  group.add(sunWall, sunWall.target);
  const DAY_COLD = new THREE.Color(0xd2def2), DAY_WARM = new THREE.Color(0xffe4c6);

  /* THE SCREEN */
  const scr = makeScreen(chrome);
  group.add(scr.group);

  /* THE ANGLE VALVE AND THE FLEXIBLE (in the room: always there, solid) */
  const [avx, avy, avz] = PIPES.angleValve;
  const valve = new THREE.Group();
  const rosette = new THREE.Mesh(cyl(2.7, 0.7, 0.25, 40).rotateX(Math.PI / 2), chrome);
  rosette.position.set(avx, avy, -67.6);
  const stem = new THREE.Mesh(cyl(0.95, 2.4, 0.1, 24).rotateX(Math.PI / 2), chrome);
  stem.position.set(avx, avy, -66);
  const vbody = new THREE.Mesh(cyl(1.45, 3.4, 0.3, 32).rotateX(Math.PI / 2), chrome);
  vbody.position.set(avx, avy, avz);
  const outlet = new THREE.Mesh(cyl(0.85, 2.6, 0.12, 20), chrome);
  outlet.position.set(avx, avy + 2, avz);
  const knob = new THREE.Mesh(cyl(1.3, 1.6, 0.35, 28).rotateX(Math.PI / 2), chrome);
  knob.position.set(avx, avy, avz + 2.4);
  const lever = new THREE.Mesh(box(4.2, 0.9, 0.7, 0.3), chrome);
  lever.position.set(avx + 1.2, avy, avz + 3.2);
  valve.add(rosette, stem, vbody, outlet, knob, lever);
  for (const m of valve.children) m.castShadow = true;
  group.add(valve);
  const flexPts = [[avx, avy + 3.2, avz], [14, 30, -60.5], [12.6, 37.5, -59], [12, 40.6, -59]];
  const flexCurve = new THREE.CatmullRomCurve3(flexPts.map((q) => new THREE.Vector3(...q)));
  const flex = new THREE.Mesh(new THREE.TubeGeometry(flexCurve, 40, 0.55, 14, false), braid);
  flex.castShadow = true;
  const nut1 = new THREE.Mesh(cyl(0.95, 1.4, 0.15, 6), chrome);
  nut1.position.set(avx, avy + 3.6, avz);
  const nut2 = new THREE.Mesh(cyl(0.95, 1.2, 0.15, 6), chrome);
  nut2.position.set(12, 40.2, -59);
  group.add(flex, nut1, nut2);

  /* THE WALL AND THE CISTERN IN X-RAY */
  const xg = new THREE.Group();
  group.add(xg);
  const Z = PIPES.z, EZ = -68.4; // the risers' elbows end at the eccentrics' feet, on the faience
  const [hx] = PIPES.hot[0], [cx] = PIPES.cold[0];
  const yTop = PIPES.hot[1][1], yTee = PIPES.coldTee[1];
  const hotP = xPipe(xg, [[hx, PIPES.hot[0][1], Z], [hx, yTop - 2, Z], [hx, yTop, Z + 2], [hx, yTop, EZ]], BRAND.signal);
  const coldLow = xPipe(xg, [[cx, PIPES.cold[0][1], Z], [cx, yTee, Z]], BRAND.ink, { segs: 30 });
  const coldHigh = xPipe(xg, [[cx, yTee, Z], [cx, yTop - 2, Z], [cx, yTop, Z + 2], [cx, yTop, EZ]], BRAND.ink);
  const wx = PIPES.toWC[1][0];
  const branch = xPipe(xg, [[cx, yTee, Z], [cx - 4, yTee, Z - 4], [wx + 6, yTee, Z - 4], [wx, yTee, Z], [wx, yTee, EZ]], BRAND.ink, { segs: 160, rb: 2.5, pierce: [13, 0] });
  // the flexible's water (in the room: only its own braid to pierce)
  const flexCore = new THREE.Mesh(new THREE.TubeGeometry(flexCurve, 40, XR0, 10, false), coreMat(BRAND.ink, [0, 3]));
  flexCore.material.uniforms.uLen.value = flexCurve.getLength();
  flexCore.renderOrder = 33;
  xg.add(flexCore);
  const teeM = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 10), coreMat(BRAND.ink, [8.5, 0]));
  teeM.position.set(cx, yTee, Z);
  teeM.material.uniforms.uR.value = 1; // a ball: the push in the shader does nothing to a sphere of radius 1
  teeM.renderOrder = 34;
  xg.add(teeM);
  const cist = makeCistern(chrome);
  xg.add(cist.group);
  const coldPipes = [coldLow, coldHigh, branch];
  const allPipes = [hotP, ...coldPipes];

  /* THE JET, THE FILM, THE STEAM */
  const jet = makeJet();
  const film = makeFilm();
  const steam = makeSteam();
  group.add(jet.mesh, film.mesh, steam.mesh);

  /* THE CHILD'S HAND */
  const arm = makeArm();
  group.add(arm.group);
  const palmAnchor = anchor(arm.hand, PALM_C, 1.1, 0);

  const jm = new THREE.Vector3().addVectors(new THREE.Vector3(...JET.from), new THREE.Vector3(...JET.to)).multiplyScalar(0.5);
  const A = {
    window: anchor(group, ...WINDOW.centre),
    tray: anchor(group, (TRAY.x[0] + TRAY.x[1]) / 2, TRAY.top, (TRAY.z[0] + TRAY.z[1]) / 2),
    wc: anchor(group, WC.x, WC.rim, -25),
    cistern: anchor(group, WC.x, CISTERN.full, -59),
    angleValve: anchor(group, ...PIPES.angleValve),
    tee: anchor(group, PIPES.coldTee[0], PIPES.coldTee[1], PIPES.z),
    hotRiser: anchor(group, PIPES.hot[0][0], 90, PIPES.z),
    coldRiser: anchor(group, PIPES.cold[0][0], 90, PIPES.z),
    screen: anchor(group, SCREEN.x, 110, -35),
    jet: anchor(group, jm.x, jm.y, jm.z),
    jetFoot: anchor(group, ...JET.to),
    hand: palmAnchor,
    steam: anchor(group, JET.to[0], 120, JET.to[2]),
  };

  const tint = new THREE.Color(), filmTint = new THREE.Color();
  const handA = jet.uniforms.uHandA.value, handB = jet.uniforms.uHandB.value;
  return {
    group, A, salle, siphon, env: salle.env,
    update(p, time, px) {
      const t = Math.max(0, time);
      const room = clamp01(p.room), sun = clamp01(p.sun);
      RP.room = p.room; RP.sun = p.sun; RP.mood = p.mood;
      salle.update(RP, time, px);
      dress.update(RP, time, px);
      SP.flush = p.flush; SP.room = p.room; SP.mood = p.mood;
      siphon.update(SP, time, px);
      const dim = 0.18 + 0.82 * room;
      const s = sun * room;
      const safe = clamp01(p.safe), heat = clamp01(p.heat);

      // retouche v2: in the story the day turns warm and the flat fill steps back (the light has a side, the shadows depth)
      const warm = smooth(0.75, 0.95, room) * sun;
      day.color.copy(DAY_COLD).lerp(DAY_WARM, 0.65 * warm);
      day.intensity = 15 * room * (0.6 + 0.4 * sun);
      dayLow.intensity = 0.3 * room * (1 - 0.45 * warm);
      sunWall.intensity = 3.2 * warm;
      sunUp.intensity = 0.05e4 * s;

      /* fittings follow the room's light, like the 073's */
      chrome.color.copy(CHROME).multiplyScalar(0.35 + 0.65 * room);
      braid.color.copy(BRAID).multiplyScalar(0.35 + 0.65 * room);

      /* the screen */
      const st = clamp01(p.steam);
      scr.mu.uSteam.value = st; scr.mu.uRoom.value = room; scr.mu.uSun.value = s; scr.mu.uTime.value = t;
      scr.reflect.envMapIntensity = 0.6 + 1.0 * room;
      // retouche 13/12: with the wall in X-ray, the glass edge (green, full height) read as a third riser: it fades
      scr.edgeMat.opacity = 0.85 * (1 - 0.8 * smooth(0, 1, clamp01(p.xwall)));

      /* the wall and the cistern, X-ray */
      const xw = smooth(0, 1, clamp01(p.xwall));
      xg.visible = xw > 0.004;
      if (xg.visible) {
        const hot = clamp01(p.hot), cold = clamp01(p.cold);
        const f = clamp01(p.flush);
        const dr = smooth(FLUSH.press, FLUSH.press + 0.06, f) * (1 - smooth(FLUSH.refill[1] - 0.04, FLUSH.refill[1] + 0.02, f));
        for (const P of allPipes) { P.cu.uTime.value = t; P.gu.uAmt.value = xw; P.su.uAmt.value = xw * 0.85; }
        // hot: swells and brightens with `hot`
        hotP.cu.uAmt.value = xw * smooth(0, 0.08, hot + 0.02);
        hotP.cu.uR.value = 0.36 + 0.3 * hot; hotP.cu.uK.value = 0.5 + 1.4 * hot; hotP.cu.uSpeed.value = 8 + 30 * hot; hotP.cu.uDash.value = 0.5;
        hotP.cu.uBase.value = 0.4;
        // cold to the mixer: thins, slows, fewer streaks as `cold` falls
        const cH = coldHigh.cu;
        cH.uAmt.value = xw * (0.06 + 0.94 * smooth(0.02, 0.25, cold)); cH.uR.value = 0.18 + 0.44 * cold; cH.uK.value = 0.3 + 1.3 * cold; cH.uSpeed.value = 3 + 33 * cold;
        cH.uDash.value = 0.12 + 0.38 * cold; cH.uBase.value = 0.15 + 0.3 * cold;
        // the branch to the WC: the cistern drinking
        const bU = branch.cu;
        // passe 2: low along the floor, bright dashes read as a neon strip — a pipe full of water (shell + a soft core), the
        // flow a gentle pulse, never a dotted light
        bU.uAmt.value = xw; bU.uR.value = 0.3 + 0.3 * dr; bU.uK.value = 0.16 + 0.36 * dr; bU.uSpeed.value = 3 + 22 * dr;
        bU.uDash.value = 0.5; bU.uBase.value = 0.55; bU.uPeriod.value = 16;
        branch.su.uK.value = 1.0;
        // below the tee: both
        const both = clamp01(0.65 * cold + 0.65 * dr);
        const cL = coldLow.cu;
        cL.uAmt.value = xw; cL.uR.value = 0.25 + 0.35 * both; cL.uK.value = 0.25 + 0.6 * both; cL.uSpeed.value = 3 + 22 * both;
        cL.uDash.value = 0.5; cL.uBase.value = 0.55; cL.uPeriod.value = 16;
        const fu = flexCore.material.uniforms;
        fu.uAmt.value = xw; fu.uTime.value = t; fu.uR.value = 0.25 + 0.2 * dr; fu.uK.value = 0.25 + 0.75 * dr; fu.uSpeed.value = 3 + 22 * dr;
        fu.uDash.value = 0.5; fu.uBase.value = 0.5;
        const tu = teeM.material.uniforms;
        tu.uAmt.value = xw; tu.uK.value = 0.4 + 1.2 * both; tu.uBase.value = 1;
        // the cistern
        const lvl = cisternLevel(f);
        cist.darkU.uAmt.value = xw; cist.shellU.uAmt.value = xw;
        cist.wu.uAmt.value = xw; cist.wu.uTop.value = lvl; cist.wu.uTime.value = t; cist.wu.uStir.value = dr;
        cist.water.scale.y = Math.max(0.05, lvl - (WC.cistern.y[0] + 1.5));
        for (const m of cist.mats) m.opacity = xw;
        cist.floatM.position.y = Math.min(CISTERN.full - 1.5, Math.max(WC.cistern.y[0] + 5, lvl - 1.5));
        const lift = 3.2 * smooth(FLUSH.press, FLUSH.press + 0.04, f) * (1 - smooth(FLUSH.empty[1] - 0.05, FLUSH.empty[1] + 0.05, f));
        cist.bell.position.y = CISTERN.flushValve[1] + 4.5 + lift;
        cist.rod.position.y = CISTERN.flushValve[1] + 19 + lift;
        const outY = CISTERN.fillValve[1] + 35.5;
        cist.pour.visible = dr > 0.02 && lvl < outY - 1;
        cist.pour.position.set(CISTERN.fillValve[0] + 2.6, outY, CISTERN.fillValve[2]);
        cist.pour.scale.y = Math.max(0.5, outY - lvl);
        const pu = cist.pu;
        pu.uAmt.value = xw * dr; pu.uTime.value = t; pu.uLen.value = Math.max(0.5, outY - lvl); pu.uR.value = 0.55; pu.uK.value = 1.7;
        pu.uSpeed.value = 34; pu.uDash.value = 0.55; pu.uBase.value = 0.35; pu.uPeriod.value = 5;
      }

      /* the jet */
      const fl = clamp01(p.flow);
      const ju = jet.uniforms;
      ju.uTime.value = t;
      ju.uAmount.value = smooth(0, 0.12, fl) * (0.6 + 0.4 * fl) * (0.55 + 0.45 * dim) * (1 - 0.6 * xw); // retouche 13/12: with the wall in X-ray, the jet steps back (its streaks blurred the risers)
      ju.uKeep.value = Math.pow(fl, 0.6); // fewer streams as the water is cut, and they break into drops
      ju.uDt.value = 0.006 + 0.026 * Math.pow(fl, 0.7); // the streams shorten into drops as the water is cut
      ju.uDrip.value = (1 - smooth(0.15, 0.6, fl)) * 1.5 * (0.55 + 0.45 * dim);
      ju.uSun.value = s;
      tint.copy(INK).lerp(SIGNAL, 0.45 * heat * heat).multiplyScalar(1.15);
      tint.lerp(filmTint.copy(VEILLE).multiplyScalar(1.5), safe);
      ju.uColor.value.copy(tint);
      jet.mesh.visible = fl > 0.003 || ju.uDrip.value > 0.003;
      film.uniforms.uTime.value = t;
      film.uniforms.uAmount.value = smooth(0, 0.5, fl) * dim;
      film.uniforms.uSun.value = s;
      film.uniforms.uColor.value.copy(INK).lerp(VEILLE, safe);
      film.mesh.visible = fl > 0.003;

      /* the steam */
      const su = steam.uniforms;
      su.uTime.value = t; su.uSteam.value = st; su.uRoom.value = room; su.uSun.value = s;
      steam.mesh.visible = st > 0.01;

      /* the child's hand */
      const kid = clamp01(p.kid);
      arm.group.visible = kid > 0.01;
      arm.update(p.reach, kid, safe, room, s, handA, handB);
      ju.uHandK.value = kid > 0.5 && fl > 0.01 ? 1 : 0;
    },
  };
}
