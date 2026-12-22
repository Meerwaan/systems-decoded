// DOSSIER 080 — THE ROAD AND THE TURRET RADAR (beat `abo` alone, 4 s). Brief: docs/080-decors.md › route.js.
//   buildRoute() → { group, A, update(p, time, px) }
//     group   its own frame (plan.js ROUTE): shown alone (set ROUTE)     A   turret mast car
//     p       car   (metres before the mast, the car's NOSE: 45 arriving → −6 gone; the car drives toward −z)
//   lightRoute(stage)   the light of this place, called by world.js every frame when `onRoad` (the room sets its own back)
//   buildTurret({ env }) → { group, A }   the turret radar alone: 4.2 m, origin at the mast's foot, its window toward −z and
//     the road (−x). Nothing on it ever lights up.
// A country road on a winter evening, against the light: the sun touches the horizon at the end of the road (+z), a row
// of bare plane trees, two lines of hills, a guard rail. The car is 067's hero, repainted. One light casts shadows: `sun`, ours.
import * as THREE from "three";
import { solid, anchor, box, cyl, plate, edgesOf, mergeGeometries } from "@kit/build3d.js";
import { rng } from "@kit/rng.js";
import { buildVoiture } from "../../067-freinage-urgence/src/voiture.js";
import { ROUTE } from "./plan.js";

const LANE = -265; // plan.js still says −330 (journal, « À changer ailleurs »): at −330 the car leaves the frame before it reaches the mast
const CX = LANE - 175; // the axis of the road
const SUN = new THREE.Vector3(-0.045, 0.03, 1).normalize(); // where the disc is seen
const LIGHT = new THREE.Vector3(-0.3, 0.27, 1).normalize(); // where the light comes from: a little higher and to the side, so that it rakes
const HAZE = new THREE.Color(0.27, 0.2, 0.138); // the air at the horizon, linear

export function lightRoute(stage) {
  const { key, hemi, rim, fill } = stage.lights;
  key.intensity = 0; // the sun is ours (a low one: the kit's key stands at 47°)
  hemi.intensity = 0.75;
  rim.color.setHex(0xdfe3e6); rim.intensity = 2.1; // the pale sky behind the camera: it models what faces us
  fill.intensity = 0.25;
  stage.scene.fog.color.copy(HAZE);
  stage.scene.fog.density = 0.000075;
}

const NOISE = /* glsl */ `
  float h21(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
  float vn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
    return mix(mix(h21(i), h21(i + vec2(1, 0)), f.x), mix(h21(i + vec2(0, 1)), h21(i + vec2(1, 1)), f.x), f.y); }
  float fbm(vec2 p) { return 0.5 * vn(p) + 0.27 * vn(p * 2.1 + 7.0) + 0.15 * vn(p * 4.3 + 3.0) + 0.08 * vn(p * 8.7); }`;

/* ───────────────────────────────────────────────────────────── the sky */
function makeSky() {
  const m = new THREE.Mesh(new THREE.SphereGeometry(26000, 48, 32), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { uSun: { value: SUN }, uHaze: { value: HAZE } },
    vertexShader: "varying vec3 vD; void main() { vD = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
    fragmentShader: /* glsl */ `
      varying vec3 vD; uniform vec3 uSun; uniform vec3 uHaze; ${NOISE}
      void main() {
        vec3 d = normalize(vD);
        float el = max(d.y, 0.0), a = distance(d.xz, uSun.xz);
        float side = exp(-a * a * 5.0);
        // warm at the horizon, then a slate that closes toward the header
        vec3 c = mix(vec3(0.013, 0.015, 0.019), vec3(0.075, 0.078, 0.084), exp(-el * 9.0));
        c += vec3(0.60, 0.42, 0.265) * exp(-el * 16.0) * (0.35 + 0.65 * side);
        // long flat clouds, lit from under
        float cl = fbm(vec2(d.x * 5.0 + 3.0, el * 62.0));
        float band = smoothstep(0.02, 0.06, el) * (1.0 - smoothstep(0.17, 0.3, el));
        float k = smoothstep(0.46, 0.68, cl) * band;
        c = mix(c, c * 0.45 + vec3(0.20, 0.125, 0.075) * exp(-el * 8.0) * side, k * 0.75);
        // the sun: a small core, a long tail
        float r = distance(d, uSun);
        c += vec3(1.0, 0.76, 0.5) * (2.2 * exp(-pow(r / 0.016, 2.0)) + 0.5 * exp(-r / 0.045) + 0.16 * exp(-r / 0.16));
        c += (h21(gl_FragCoord.xy) - 0.5) * 0.004;
        gl_FragColor = vec4(max(c, 0.0), 1.0);
      }`,
  }));
  m.renderOrder = -20; m.frustumCulled = false;
  return m;
}

/* ───────────────────────────────────────────────────────────── the ground: one plane, the road painted in it */
function makeGround() {
  const mat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.9, metalness: 0, envMapIntensity: 0.25 });
  mat.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vWp;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvWp = (modelMatrix * vec4(position, 1.0)).xyz;");
    s.fragmentShader = s.fragmentShader
      .replace("#include <common>", `#include <common>\nvarying vec3 vWp; float gR; vec2 gB; ${NOISE}
        float bar(float x, float half_, float w) { return 1.0 - smoothstep(half_ - w, half_ + w, abs(x)); }`)
      .replace("#include <color_fragment>", /* glsl */ `{
        vec2 P = vWp.xz;
        float x = P.x - (${CX.toFixed(1)}), ax = abs(x);
        vec2 fw = max(fwidth(P), 1e-3);
        float fine = 1.0 - smoothstep(0.8, 3.0, max(fw.x, fw.y));
        float mid = 1.0 - smoothstep(12.0, 60.0, max(fw.x, fw.y));
        // asphalt: aggregate, patches, the two polished tracks of each lane
        float al = 0.075 * (0.8 + 0.4 * vn(P / vec2(60.0, 260.0)));
        al *= mix(1.0, 0.55 + 0.9 * vn(P / 1.3), fine);
        float lane = abs(ax - 175.0);
        float trk = exp(-pow((lane - 76.0) / 26.0, 2.0));
        al *= 1.0 - 0.22 * trk;
        // a sealed crack or two, wandering
        float cr = abs(x - 60.0 - 70.0 * (vn(vec2(P.y / 340.0, 2.0)) - 0.5) - 10.0 * vn(vec2(P.y / 26.0, 5.0)));
        al *= 1.0 - 0.45 * bar(cr, 2.2, 0.6 + fw.x) * step(0.5, vn(vec2(P.y / 700.0, 9.0)));
        float ro = 0.62 - 0.14 * trk + 0.12 * vn(P / 40.0);
        // the paint: the axis 3 m every 13, the edges 3 m every 6.5
        float wear = smoothstep(0.12, 0.5, vn(P / 5.0) * 0.6 + 0.4 * vn(P / 30.0) + 0.06);
        float dA = bar(mod(P.y, 1300.0) - 650.0, 150.0, 1.0 + fw.y) * bar(x, 6.5, 0.4 + 0.6 * fw.x);
        float dE = bar(mod(P.y, 650.0) - 325.0, 150.0, 1.0 + fw.y) * bar(ax - 318.0, 8.0, 0.4 + 0.6 * fw.x);
        float paint = max(dA, dE) * mix(1.0, wear, 0.5);
        al = mix(al, 0.62, paint);
        vec3 road = vec3(al) * vec3(1.0, 0.985, 0.96);
        // the verge: gravel, then winter grass, then the ploughed field
        float edge = 350.0 + 16.0 * (vn(vec2(P.y / 34.0, x > 0.0 ? 1.0 : 4.0)) - 0.5) + 6.0 * (vn(vec2(P.y / 7.0, 8.0)) - 0.5) * mid;
        float gn = fbm(P / 26.0), g2 = vn(P / 210.0);
        vec3 grass = mix(vec3(0.105, 0.108, 0.058), vec3(0.23, 0.21, 0.115), gn * 0.75 + 0.35 * g2);
        vec3 gravel = vec3(0.13, 0.12, 0.105) * mix(1.0, 0.5 + vn(P / 2.4), fine);
        float fur = sin((x * 0.92 + P.y * 0.16) / 14.0) * 0.5 + 0.5;
        float far = smoothstep(2.0, 9.0, fw.x + 0.25 * fw.y);
        vec3 field = mix(vec3(0.05, 0.042, 0.032), vec3(0.13, 0.108, 0.08), mix(fur, 0.5, far)) * (0.8 + 0.4 * g2);
        vec3 land = mix(gravel, grass, smoothstep(24.0, 62.0, ax - 350.0 + 26.0 * (gn - 0.5)));
        land = mix(land, field, smoothstep(980.0, 1080.0, ax + 60.0 * (g2 - 0.5)));
        float off = smoothstep(edge - 1.0 - fw.x, edge + 1.0 + fw.x, ax);
        diffuseColor.rgb = mix(road, land, off);
        gR = mix(ro, 0.96, max(off, paint * 0.4));
      }`)
      .replace("#include <roughnessmap_fragment>", "float roughnessFactor = gR;");
  };
  const m = new THREE.Mesh(new THREE.PlaneGeometry(50000, 34000).rotateX(-Math.PI / 2).translate(0, 0, 11000), mat);
  m.receiveShadow = true;
  return m;
}

/** Tufts along both verges: normals up (they take the light of the ground), tips paler: the sun goes through them. */
function makeGrass() {
  const R = rng(80), pos = [], col = [], nor = [];
  for (let i = 0; i < 6; i++) {
    const a = R() * 6.28, r = R() * 4, x = Math.cos(a) * r, z = Math.sin(a) * r, h = 0.55 + 0.45 * R(), w = 0.55, lx = (R() - 0.5) * 9, lz = (R() - 0.5) * 7;
    pos.push(x - w, 0, z, x + w, 0, z, x + lx, h, z + lz);
    for (let k = 0; k < 3; k++) { nor.push(0, 1, 0); const v = k === 2 ? 1.45 : 0.75; col.push(v, v, v); }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3));
  geo.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
  const N = 46000, inst = new THREE.InstancedMesh(geo, new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), N);
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0), C = new THREE.Color(), S = new THREE.Vector3(), T = new THREE.Vector3();
  for (let i = 0; i < N; i++) {
    const near = R() < 0.72, u = Math.pow(R(), 1.25);
    const far = Math.pow(R(), 2.3), z = -760 + far * 11000;
    const x = near ? CX + 384 + u * (600 + far * 700) : CX - 385 - u * 520;
    const s = (0.7 + 0.6 * R()) * (1 + 2.2 * far);
    Q.setFromAxisAngle(Y, R() * 6.28);
    M.compose(T.set(x, -0.3, z), Q, S.set(s, (6 + 13 * R()) * (0.6 + 0.6 * Math.min(1, u * 5)), s));
    inst.setMatrixAt(i, M);
    const t = R();
    inst.setColorAt(i, C.setRGB(0.2 + 0.2 * t, 0.2 + 0.165 * t, 0.108 + 0.092 * t));
  }
  inst.receiveShadow = true; inst.frustumCulled = false;
  return inst;
}

/** Bare plane trees: three of them drawn, one instanced mesh each. */
function treeGeo(seed) {
  const R = rng(seed), out = [], up = new THREE.Vector3(0, 1, 0), q = new THREE.Quaternion();
  const limb = (from, dir, len, r, depth) => {
    const to = from.clone().addScaledVector(dir, len);
    const g = new THREE.CylinderGeometry(r * 0.68, r, len, depth > 3 ? 8 : 4, 1, true).translate(0, len / 2, 0);
    g.applyQuaternion(q.setFromUnitVectors(up, dir)).translate(from.x, from.y, from.z);
    out.push(g);
    if (!depth) return;
    const n = depth === 5 ? 4 : R() < 0.55 ? 3 : 2, a0 = R() * 6.28;
    for (let i = 0; i < n; i++) {
      const a = a0 + (i / n) * 6.28 + (R() - 0.5) * 0.8, t = 0.42 + 0.35 * R();
      const d = dir.clone().add(new THREE.Vector3(Math.cos(a) * t, 0.14, Math.sin(a) * t)).normalize();
      limb(to, d, len * (depth === 5 ? 0.52 : 0.7 + 0.16 * R()), r * 0.6, depth - 1);
    }
  };
  limb(new THREE.Vector3(0, -5, 0), up.clone(), 290, 25, 5);
  return mergeGeometries(out);
}
function makeTrees() {
  const g = new THREE.Group(), mat = new THREE.MeshStandardMaterial({ color: 0x4d463d, roughness: 0.95, metalness: 0, envMapIntensity: 0.3 });
  const at = [];
  for (let i = 0; i < 15; i++) at.push([CX - 660 - (i % 2) * 22, 1500 + i * 860]);
  for (let i = 0; i < 9; i++) at.push([1050 + (i % 3) * 30, 6200 + i * 1250]);
  const R = rng(17), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0);
  for (let k = 0; k < 3; k++) {
    const mine = at.filter((_, i) => i % 3 === k), inst = new THREE.InstancedMesh(treeGeo(31 + k * 7), mat, mine.length);
    mine.forEach(([x, z], i) => { const s = 0.9 + 0.25 * R(); inst.setMatrixAt(i, M.compose(new THREE.Vector3(x, 0, z), Q.setFromAxisAngle(Y, R() * 6.28), new THREE.Vector3(s, s, s))); });
    inst.castShadow = true; inst.frustumCulled = false;
    g.add(inst);
  }
  return g;
}

/** Two lines of hills in the haze. */
function makeFar() {
  const g = new THREE.Group();
  const ridge = (z, h, seed, r, gg, b) => {
    const p = [], idx = [], n = 2400, W = 1.95 * z; // an arc of ±112° around us
    for (let i = 0; i <= n; i++) {
      const x = -W + (2 * W * i) / n;
      const y = h * (0.55 + 0.3 * Math.sin(x / 2300 + seed) + 0.17 * Math.sin(x / 830 + seed * 3) + 0.05 * Math.sin(x / 97 + seed) * Math.sin(x / 41) + 0.03 * Math.sin(x / 23));
      const a = x / z, X = Math.sin(a) * z, Z = Math.cos(a) * z;
      p.push(X, -60, Z, X, Math.max(8, y), Z);
      if (i < n) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 2, i * 2 + 1, i * 2 + 3);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); geo.setIndex(idx);
    const m = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, fog: false }); m.color.setRGB(r, gg, b);
    g.add(new THREE.Mesh(geo, m));
  };
  ridge(21500, 900, 1.3, 0.155, 0.112, 0.078);
  ridge(16500, 420, 4.1, 0.082, 0.062, 0.046);
  return g;
}

/** The guard rail of the far side: a W beam on its posts. */
function makeRail(mat) {
  const g = new THREE.Group(), L = 9600, x = CX - 415;
  const s = [[0, 0], [3, 4], [8, 7], [8, 12], [3, 15.5], [3, 16.5], [8, 20], [8, 25], [3, 28], [0, 32]];
  const out = [...s, ...s.slice().reverse().map(([a, b]) => [a - 0.7, b])];
  const beam = new THREE.Mesh(new THREE.ExtrudeGeometry(new THREE.Shape(out.map(([a, b]) => new THREE.Vector2(a, b))), { depth: L, bevelEnabled: false }).translate(x, 44, -900), mat);
  const n = L / 400, posts = new THREE.InstancedMesh(new THREE.BoxGeometry(8, 74, 10), mat, n), M = new THREE.Matrix4();
  for (let i = 0; i < n; i++) posts.setMatrixAt(i, M.makeTranslation(x - 6, 36, -800 + i * 400));
  for (const m of [beam, posts]) { m.castShadow = m.receiveShadow = true; m.frustumCulled = false; g.add(m); }
  return g;
}

/* ───────────────────────────────────────────────────────────── THE TURRET */
export function buildTurret({ env = null } = {}) {
  const group = new THREE.Group(), T = ROUTE.turret, H = 104, Y0 = ROUTE.mast;
  const paint = (c, o) => { const m = solid(c, o); m.userData.finish = false; if (env) m.envMap = env; return m; };
  const shell = paint(0xb9b6ae, { rough: 0.42, metal: 0.1, coat: 0.35, env: 0.9 });
  const mast = paint(0x8f8e8a, { rough: 0.5, metal: 0.25, env: 0.9 });
  const dark = paint(0x2b2e32, { rough: 0.55, metal: 0.2 });
  const glassM = paint(0x07090b, { rough: 0.2, metal: 0, env: 1.8 });
  const steel = paint(0xc9c6be, { rough: 0.35, metal: 0.5 });
  const lens = paint(0x20262d, { rough: 0.5, metal: 0.1, env: 1.6 }) /* no varnish: a glint on a lens read as a lamp switched on */;
  const add = (geo, mat, x = 0, y = 0, z = 0, line = 0) => {
    const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; group.add(m);
    if (line) { const e = edgesOf(geo, { color: 0xe9e4d8, width: 1.8, opacity: line }); if (e) m.add(e); }
    return m;
  };
  const rrect = (w, d, r) => { const s = new THREE.Shape(), a = w / 2, b = d / 2;
    s.moveTo(-a + r, -b); s.lineTo(a - r, -b); s.quadraticCurveTo(a, -b, a, -b + r); s.lineTo(a, b - r); s.quadraticCurveTo(a, b, a - r, b);
    s.lineTo(-a + r, b); s.quadraticCurveTo(-a, b, -a, b - r); s.lineTo(-a, -b + r); s.quadraticCurveTo(-a, -b, -a + r, -b); return s; };
  const slab = (w, d, r, h, bevel) => plate(rrect(w, d, r), h, { bevel, round: 3, curveSegments: 10 }).rotateX(-Math.PI / 2);
  // the footing, the base plate and its bolts, the mast: a square section with its corners rounded
  add(slab(96, 96, 5, 16, 1.5), paint(0x8b867c, { rough: 0.95 }), 0, -5, 0);
  add(slab(58, 58, 4, 3, 0.6), steel, 0, 11, 0);
  for (const a of [-1, 1]) for (const b of [-1, 1]) add(cyl(2.4, 5, 0.4, 6), steel, a * 23, 16, b * 23);
  add(slab(30, 30, 5, Y0 - 22, 0.6), mast, 0, 14, 0);
  add(slab(34, 34, 6, 20, 1), mast, 0, 14, 0);
  add(box(16, 58, 1.2, 0.5), mast, 0, 96, -15.4, 0.25); // the hatch in the mast
  add(cyl(1.3, 1.2, 0.2, 20).rotateX(Math.PI / 2), dark, 5, 96, -16.3);
  for (const y of [150, 238]) add(slab(31.4, 31.4, 5.4, 1.2, 0.3), dark, 0, y, 0);
  // the collar the cabin turns on when it is set
  add(cyl(21, 7, 0.8, 48), dark, 0, Y0 - 5, 0);
  add(cyl(25, 4, 0.6, 48, 29), steel, 0, Y0 - 0.5, 0);
  // the cabin: a floor pan, a dark recessed body, four painted corner posts, a deep cap
  add(slab(T, T, 8, 15, 1.4), shell, 0, Y0 + 2, 0, 0.35);
  add(slab(T - 5, T - 5, 7, H - 30, 0.4), dark, 0, Y0 + 15, 0);
  add(slab(T, T, 8, 17, 1.4), shell, 0, Y0 + H - 19, 0, 0.35);
  add(slab(T + 5, T + 5, 9, 3.2, 1.1), shell, 0, Y0 + H - 1, 0, 0.4);
  const post = H - 34 + 4, py = Y0 + 17 + (H - 36) / 2;
  for (const a of [-1, 1]) for (const b of [-1, 1]) add(box(9, post, 9, 3), shell, a * (T / 2 - 4.6), py, b * (T / 2 - 4.6), 0.22);
  // the back (away from the road) is a painted door with its hinges, its lock, its louvres
  add(box(1.6, post - 3, T - 19, 0.6), shell, T / 2 - 1.2, py, 0, 0.3);
  for (const y of [-24, 24]) add(cyl(1.3, 8, 0.3, 16), steel, T / 2 + 0.2, py + y, -T / 2 + 10);
  for (let i = 0; i < 5; i++) add(box(0.8, 1.6, 26, 0.3), dark, T / 2 - 0.2, py - 14 - i * 4, 0);
  // the three dark windows, each in its gasket: toward us, toward the road, toward the cars that come
  const w = T - 19, h = post - 3;
  const win = (x, z, ry) => { const g = new THREE.Group(); g.position.set(x, py, z); g.rotation.y = ry; group.add(g);
    const pane = new THREE.Mesh(box(w, h, 1.4, 0.6), glassM); pane.castShadow = true; g.add(pane);
    // behind it, barely: the shapes of two lenses, unlit
    for (const [yy, r] of [[h * 0.22, 10.5], [-h * 0.2, 7]]) {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(r, 1.1, 14, 56), dark); ring.position.set(0, yy, 0.9); g.add(ring);
      const eye = new THREE.Mesh(new THREE.SphereGeometry(r * 1.35, 40, 20, 0, 6.2832, 0, 0.72).rotateX(Math.PI / 2).translate(0, 0, -r * 0.98).scale(1, 1, 0.35), lens); eye.position.set(0, yy, 0.6); g.add(eye);
    } };
  win(0, -T / 2 + 1.6, Math.PI); win(-T / 2 + 1.6, 0, -Math.PI / 2); win(0, T / 2 - 1.6, 0);
  return { group, A: { turret: anchor(group, 0, Y0 + H / 2, 0), mast: anchor(group, 0, 150, 0) } };
}

/* ───────────────────────────────────────────────────────────── the place */
export function buildRoute() {
  const group = new THREE.Group();
  const car = buildVoiture({ role: "hero" });
  const lights = [];
  let env = null;
  car.root.traverse((o) => { if (o.isLight) lights.push(o); for (const m of [o.material].flat()) if (m?.envMap) env = env ?? m.envMap; });
  for (const l of lights) l.removeFromParent();

  const turret = buildTurret({ env });
  const galva = solid(0x8d8e8c, { rough: 0.45, metal: 0.45 }); galva.userData.finish = false; galva.envMap = env;
  group.add(makeSky(), makeGround(), makeGrass(), makeTrees(), makeFar(), makeRail(galva), turret.group, car.root);
  car.root.position.x = LANE;

  const sun = new THREE.DirectionalLight(0xffcf9c, 5);
  sun.target.position.set(-450, 0, 1400);
  sun.position.copy(sun.target.position).addScaledVector(LIGHT, 15000);
  sun.castShadow = true;
  sun.shadow.mapSize.setScalar(4096);
  Object.assign(sun.shadow.camera, { left: -1500, right: 1500, top: 1300, bottom: -3000, near: 500, far: 19000 });
  sun.shadow.bias = -0.0004; sun.shadow.normalBias = 1.2; sun.shadow.radius = 3;
  group.add(sun, sun.target);

  // the headlamps, dipped: a small warm core and a short tail each
  const lampM = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false,
    vertexShader: "varying vec2 vU; void main() { vU = uv * 2.0 - 1.0; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
    fragmentShader: "varying vec2 vU; void main() { float r = length(vU * vec2(1.0, 1.5)); float k = clamp(1.0 - r, 0.0, 1.0); gl_FragColor = vec4(vec3(1.0, 0.9, 0.76) * (1.5 * exp(-r * r * 34.0) + 0.22 * exp(-r * 4.5)) * k, 1.0); }" });
  for (const a of [-1, 1]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(58, 58).rotateY(Math.PI), lampM); m.position.set(a * 65, 66, -240); m.renderOrder = 6; car.body.add(m); }

  const s = { drive: 0, dive: 0, lamps: 0, clamp: 0, spray: 0, xray: 0, driver: 1, pedalMark: 0, warn: 0, screen: 0, toggle: 1, headlamps: 1, explode: 0 };
  return {
    group, A: { turret: turret.A.turret, mast: turret.A.mast, car: anchor(car.root, 0, 90, 0) },
    update(p, time, px) {
      s.drive = p.car;
      car.update(s, time, px);
    },
  };
}
