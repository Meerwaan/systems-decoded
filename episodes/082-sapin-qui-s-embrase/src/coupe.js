// DOSSIER 082 — THE AUTOPSY: the foot, the trunk, the cut, the hero bough, the giant needles.
//   buildCoupe() → { arbre, aiguilles, A, update(p, time, px) }   two groups: SET.COUPE (inside the watered tree) and SET.AIGUILLE
//   buildPied() → { group, update({ water, section, loose, bare }) }   the foot, the same everywhere (sapin.js stands its trees in it)
//   ecorce() → the bark's matter        buildSap(h) → { group, update(sap, k, time) }   the water in a trunk seen through (xray)
//   reads   explode section water sap clog mark hiSap hiBough hiNeedle hiCut · test heat steam ember bend snap set
// docs/082-decors.md › coupe.js. THE WATER GOES BY THE SAPWOOD (the pale ring under the bark), NEVER BY THE CENTRE.
import * as THREE from "three";
import { PIED, TRUNK, TREE, PIECES, BOUGH, NEEDLE, SET, ease3, waterY } from "./plan.js";
import { matte, put, canvasTex, rng, box, cyl, mix, clamp01, smooth, tube } from "./outils.js";

const RED = TRUNK.heart, SAPWOOD = TRUNK.sap, H = TREE.h, Y0 = TRUNK.y0;
const rAt = (y) => mix(TRUNK.r0, TRUNK.r1, (y - Y0) / (H - Y0));
const WINDOW = 28; //                             the trunk is opened over this height, above its cut
const DUCTS = [0.61, 0.665, 0.72, 0.775, 0.83]; // the threads of water, in shares of the radius: all in the sapwood
/** The courses of the opening, on plan.js's own (same order, same start): what this file corrects. docs/journal/082-coupe.md */
const GO = {
  trunk: { ...PIECES.trunk, by: [0, 47, 0], grow: 2.4, tall: 1.3 },
  front: { ...PIECES.front, by: [-2.6, 0, 0], yaw: -2.58 }, // hinged on its left edge: the log opens like a book, both halves show their wood
  slice: { ...PIECES.slice, by: [0, 33, 8], tilt: 1.12, yaw: -0.2, grow: 2.8 },
  bough: { ...PIECES.bough, by: [16, -1, 8], size: 1 },
  needle: { ...PIECES.needle, by: [-3, -2.6, 4], turn: -1.38, grow: 13 },
};
const NOISE = /* glsl */ `
  float sq(float x) { return x * x; }
  float h21(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
  float vn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h21(i), h21(i + vec2(1, 0)), f.x), mix(h21(i + vec2(0, 1)), h21(i + vec2(1, 1)), f.x), f.y); }
  float fbm(vec2 p) { return 0.55 * vn(p) + 0.28 * vn(p * 2.1 + 7.0) + 0.17 * vn(p * 4.3 + 3.0); }`;

/* ───────────────────────────────────────────── bark */
let barkTex = null;
/** Scales and their crevices, one tile that repeats both ways. The green channel is also the relief. */
const barkMap = () => barkTex ??= canvasTex(512, 512, (g, w, h) => {
  const R = rng(5), nx = 14, ny = 12, P = [], img = g.createImageData(w, h);
  for (let i = 0; i < nx * ny; i++) P.push([R(), R(), R()]);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const wob = 0.2 * Math.sin((y / h) * 6.283 * 3 + (x / w) * 6.283 * 2) + 0.1 * Math.sin((y / h) * 6.283 * 7 + (x / w) * 6.283 * 5), u = (x / w) * nx + wob, v = (y / h) * ny + 0.3 * Math.sin((x / w) * 6.283 * 5) + 0.15 * Math.sin((x / w) * 6.283 * 11 + (y / h) * 6.283 * 2), iu = Math.floor(u), iv = Math.floor(v);
    let a = 9, b = 9, id = 0;
    for (let q = -1; q < 2; q++) for (let r = -1; r < 2; r++) {
      const c = P[((iv + q + ny) % ny) * nx + ((iu + r + nx) % nx)], d = Math.hypot(iu + r + c[0] - u, (iv + q + c[1] - v) * 0.6);
      if (d < a) { b = a; a = d; id = c[2]; } else if (d < b) b = d;
    }
    const scale = Math.min(1, Math.max(0, (b - a) * 2.2)), k = (0.52 + 0.48 * Math.pow(scale, 0.8)) * (0.74 + 0.36 * id * id) * (0.86 + 0.28 * R()) * (0.86 + 0.16 * Math.sin((x / w) * 6.283 * 4 + 2 * Math.sin((y / h) * 6.283 * 2))), n = (y * w + x) * 4;
    img.data[n] = 148 * k; img.data[n + 1] = 114 * k + 7 * id; img.data[n + 2] = 86 * k + 14 * id; img.data[n + 3] = 255;
  }
  g.putImageData(img, 0, 0);
}, { repeat: [1, 1] });
export const ecorce = () => {
  const m = matte(0xffffff, { rough: 0.92, env: 0.35 }), map = barkMap();
  m.onBeforeCompile = (s) => { // mapped from the point itself: any cylinder round the y axis wears it, whatever its uv
    s.uniforms.uBark = { value: map };
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vBk;").replace("#include <begin_vertex>", "#include <begin_vertex>\n vBk = position;");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nuniform sampler2D uBark; varying vec3 vBk;")
      .replace("#include <map_fragment>", `vec2 bk = vec2(atan(vBk.x, vBk.z) / 3.14159, vBk.y / 15.0); vec2 bx = dFdx(bk), by = dFdy(bk);
        if (abs(bx.x) > 0.5) bx.x = 0.0; if (abs(by.x) > 0.5) by.x = 0.0;
        vec3 bc = textureGrad(uBark, bk, bx, by).rgb; diffuseColor.rgb *= bc * 1.25;`)
      .replace("#include <normal_fragment_maps>", `vec3 sx = dFdx(-vViewPosition), sy = dFdy(-vViewPosition), r1 = cross(sy, normal), r2 = cross(normal, sx); float dt = dot(sx, r1);
        float b0 = bc.g, b1 = textureGrad(uBark, bk + bx, bx, by).g - b0, b2 = textureGrad(uBark, bk + by, bx, by).g - b0;
        vec3 gr = sign(dt) * (b1 * r1 + b2 * r2) * 0.9; normal = normalize(max(abs(dt), 1e-6) * normal - gr);`);
  };
  m.customProgramCacheKey = () => "ecorce082";
  return m;
};
/** A bark sheet round the trunk, a little uneven (outward only: the wood never shows through). */
const swell = (a, y) => 1.012 + 0.007 * Math.sin(a * 3 + y * 0.6) + 0.006 * Math.sin(a * 11 - y * 1.1);
function sheet(a0, span, y0, y1, seg = 72, rows = 24) {
  const g = new THREE.CylinderGeometry(1, 1, 1, seg, rows, true, a0, span), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const y = mix(y0, y1, p.getY(i) + 0.5), a = Math.atan2(p.getX(i), p.getZ(i)), r = rAt(y) * swell(a, y);
    p.setXYZ(i, Math.sin(a) * r, y, Math.cos(a) * r);
  }
  g.computeVertexNormals();
  return g;
}

/* ───────────────────────────────────────────── the foot */
export function buildPied() {
  const g = new THREE.Group();
  const shell = matte(0xb9ad98, { rough: 0.38, coat: 0.55, env: 0.9 }), iron = matte(0x3b3a37, { rough: 0.45, metal: 0.35, env: 1 }), steel = matte(0xc9c2b4, { rough: 0.3, metal: 0.5, env: 1.2 }), rubber = matte(0x1c1c1b, { rough: 0.9 });
  const R = PIED.r, T = PIED.rim, I = PIED.inside, L = PIED.low, v2 = (l) => l.map((p) => new THREE.Vector2(...p));
  // outside: a coved bowl with a rolled rim; inside: `inside` at the bottom, 1.4 thick at the rim
  const prof = v2([[0, 2.2], [11.6, 2.2], [12.8, 2.7], [13.6, 4], [R - 1, 13], [R - 0.7, T - 1.6], [R + 0.5, T - 1.3], [R + 0.8, T - 0.5], [R + 0.3, T + 0.1], [R - 0.9, T], [R - 1.4, T - 1], [I - 0.9, L + 1.2], [I - 2.4, L], [0, L]]);
  const halfBowl = (a) => put(g, new THREE.LatheGeometry(prof, 72, a, Math.PI), shell);
  halfBowl(Math.PI / 2); const front = halfBowl(-Math.PI / 2); // the lathe starts on +z
  // the cut faces of the metal, seen in `section` only
  const lip = new THREE.ShapeGeometry(new THREE.Shape(prof)), faces = new THREE.Group(), raw = matte(0xe9e1d0, { rough: 0.6, double: true }); g.add(faces);
  put(faces, lip, raw, 0, 0, 0.02); put(faces, lip, raw, 0, 0, 0.02).scale.x = -1;
  const wallAt = (y) => mix(I - 0.9, R - 1.4, clamp01((y - L - 1.2) / (T - 1 - L - 1.2)));
  put(g, new THREE.TorusGeometry(wallAt(14.6), 0.16, 8, 72, Math.PI).rotateX(-Math.PI / 2), matte(0x3a3a36, { rough: 0.6 }), 0, 14.6, 0); // the level to keep, on the far wall
  // three low legs, three butterfly screws: one of each in front, gone in `section`
  const thread = [[0, 4.9], [1.35, 4.9], [1.35, 5.8], [0.6, 5.9]]; for (let k = 0; k < 14; k++) thread.push([0.6, 6 + k * 0.64], [0.78, 6.3 + k * 0.64]); thread.push([0.6, 15.2], [0.6, 19], [1.15, 19.1], [1.15, 21], [0, 21.1]);
  const screwG = new THREE.LatheGeometry(v2(thread), 24).rotateX(Math.PI / 2), screws = [], frontOnes = [front];
  for (let i = 0; i < 3; i++) {
    const leg = new THREE.Group(); leg.rotation.y = (i * Math.PI * 2) / 3; g.add(leg);
    put(leg, box(3.6, 1.7, 15, 0.5), iron, 0, 2.4, 17, 0.07); put(leg, cyl(2.3, 1.2, 0.3, 28), rubber, 0, 1.2, 24.2);
    put(leg, box(4.4, 5.6, 1.9, 0.5), iron, 0, T + 0.7, R - 0.1);
    const s = new THREE.Group(); s.position.set(0, T + 2.2, 0); leg.add(s); put(s, screwG, steel);
    for (const q of [-1, 1]) put(s, new THREE.SphereGeometry(1, 24, 16), steel, q * 1.9, 0.5, 20.4, 0, 0, q * 0.5).scale.set(1.7, 1.15, 0.42);
    screws.push(s); if (!i) frontOnes.push(leg);
  }
  // the water: a clear dark sheet; cut away, its body is seen on the section
  const wet = new THREE.MeshPhysicalMaterial({ color: 0x1c5a44, emissive: 0x0d3a2a, emissiveIntensity: 0.55, roughness: 0.04, clearcoat: 1, clearcoatRoughness: 0.03, transparent: true, opacity: 0.86, envMapIntensity: 1.5, side: THREE.DoubleSide }); wet.userData.finish = false;
  const top = put(g, new THREE.CircleGeometry(1, 96).rotateX(-Math.PI / 2), wet), topHalf = put(g, new THREE.CircleGeometry(1, 64, 0, Math.PI).rotateX(-Math.PI / 2), wet); top.castShadow = topHalf.castShadow = false;
  const rimMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(0x9fdcc2).multiplyScalar(0.55), transparent: true, opacity: 0.7 });
  const ring = (a) => put(g, new THREE.TorusGeometry(1, 0.012, 6, 96, a).rotateX(-Math.PI / 2), rimMat), edge = ring(Math.PI * 2), edgeHalf = ring(Math.PI);
  const meniscus = put(g, new THREE.LatheGeometry(v2([[5.1, 0.75], [5.25, 0.4], [5.6, 0.12], [6.3, 0]]), 64), wet); meniscus.castShadow = false;
  const bodyShape = new THREE.Shape(v2([[-wallAt(L + 1.2), L + 1.2], [-(I - 2.4), L], [I - 2.4, L], [wallAt(L + 1.2), L + 1.2], [wallAt(T - 1), T - 1], [-wallAt(T - 1), T - 1]]));
  const body = put(g, new THREE.ShapeGeometry(bodyShape), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { uTop: { value: 16 } },
    vertexShader: "varying vec3 p; void main() { p = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
    fragmentShader: "uniform float uTop; varying vec3 p; void main() { float d = uTop - p.y; if (d < 0.0) discard; float k = exp(-d * 0.16); vec3 c = mix(vec3(0.010, 0.055, 0.040), vec3(0.030, 0.165, 0.115), k); c += vec3(0.42, 0.85, 0.66) * 0.55 * (1.0 - smoothstep(0.10, 0.26, d)); gl_FragColor = vec4(c, mix(0.9, 0.74, k)); }" }), 0, 0, 0.05);
  body.renderOrder = 2;
  return {
    group: g,
    update({ water: w, section, loose = 0, bare = false }) {
      const y = waterY(w), cut = section > 0.5, on = w > 0.01, r = wallAt(y);
      top.visible = edge.visible = on && !cut; topHalf.visible = edgeHalf.visible = body.visible = on && cut; faces.visible = cut;
      for (const o of frontOnes) o.visible = !cut;
      top.position.y = topHalf.position.y = y; edge.position.y = edgeHalf.position.y = y + 0.02; top.scale.set(r, 1, r); topHalf.scale.set(r, 1, r); edge.scale.set(r, 5, r); edgeHalf.scale.set(r, 5, r);
      meniscus.visible = on && !bare && !cut && y > Y0; meniscus.position.y = y + 0.01;
      body.material.uniforms.uTop.value = y;
      for (const s of screws) { s.position.z = 7.2 * loose; s.rotation.z = 9 * loose; }
    },
  };
}

/* ───────────────────────────────────────────── the water that climbs */
/** Threads of water in the two bands of sapwood; `sap` how far their heads have gone, `k` how much they show. */
export function buildSap(h, { through = true, r = 0.12, glow = 1 } = {}) { // `glow` < 1: fine threads, not neon (the tree in glass)
  const g = new THREE.Group(), u = { uSap: { value: 0 }, uK: { value: 1 }, uTime: { value: 0 } };
  const m = new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthTest: !through, depthWrite: false,
    vertexShader: "attribute float aO; varying vec2 v; varying float o, f; void main() { v = uv; o = aO; f = abs(normalize(normalMatrix * normal).z); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
    fragmentShader: `uniform float uSap, uK, uTime; varying vec2 v; varying float o, f; void main() {
      float s = uSap * (1.0 - 0.13 * o * (1.0 - smoothstep(0.9, 1.0, uSap))) + 0.02 * step(0.99, uSap), d = s - v.y; if (d < 0.0 || uK < 0.01) discard;
      float bead = pow(0.5 + 0.5 * sin(v.y * ${(h * 0.9).toFixed(1)} - uTime * 7.0 + o * 9.0), 6.0), head = exp(-d * ${(h * 0.55).toFixed(1)});
      vec3 c = vec3(0.05, 0.62, 0.34) * (0.55 + 0.45 * f) + vec3(0.30, 0.9, 0.6) * 0.55 * bead + vec3(0.55, 1.5, 1.05) * head;
      gl_FragColor = vec4(c * ${glow.toFixed(2)}, uK * ${glow.toFixed(2)} * (0.86 + 0.14 * head)); }` });
  for (const q of [-1, 1]) DUCTS.forEach((k, i) => {
    const t = new THREE.Mesh(new THREE.TubeGeometry(new THREE.LineCurve3(new THREE.Vector3(q * k * TRUNK.r0, Y0, 0), new THREE.Vector3(q * k * rAt(Y0 + h), Y0 + h, 0)), 60, r, 8), m), p = t.geometry.attributes.uv, o = new Float32Array(p.count).fill(((i * 3 + (q > 0 ? 1 : 0)) % 5) / 4);
    for (let j = 0; j < p.count; j++) p.setXY(j, p.getY(j), p.getX(j));
    t.geometry.setAttribute("aO", new THREE.BufferAttribute(o, 1)); t.renderOrder = through ? 9 : 3; g.add(t);
  });
  return { group: g, update(sap, k, time = 0) { g.visible = k > 0.01 && sap > 0.005; u.uSap.value = sap; u.uK.value = k; u.uTime.value = time; } };
}

/* ───────────────────────────────────────────── wood */
const woodFace = () => canvasTex(1024, 2048, (g, w, h) => { // the trunk opened lengthwise: bark, pale sapwood, browner heart
  const R = rng(9), c = w / 2, wave = (y, k) => 7 * Math.sin((y / h) * 7 + 1) + 5 * Math.sin((y / h) * 17 + k * 2);
  const fill = (k, col) => { g.fillStyle = col; g.beginPath(); g.moveTo(c - k * c + wave(0, k), 0); for (let y = 0; y <= h; y += 32) g.lineTo(c - k * c + wave(y, k), y); for (let y = h; y >= 0; y -= 32) g.lineTo(c + k * c + wave(y, k), y); g.fill(); };
  const vein = (k, col, lw) => { g.strokeStyle = col; g.lineWidth = lw; g.beginPath(); for (let y = 0; y <= h; y += 24) { const x = c + k * c + wave(y, Math.abs(k)); y ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); };
  g.fillStyle = "#4a3524"; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(${R() < 0.5 ? "20,12,7" : "140,100,68"},${0.15 + R() * 0.25})`; const s = R() < 0.5 ? 0 : 1; g.fillRect(s * w + (s ? -1 : 1) * R() * w * 0.05, R() * h, 4 + R() * 12, 8 + R() * 50); }
  fill(SAPWOOD + 0.012, "#7a5533"); fill(SAPWOOD, "#f0dcb2");
  for (let i = 0; i < 10; i++) fill(RED + 0.03 - i * 0.006, `rgba(176,118,70,${0.12 + i * 0.03})`);
  fill(RED - 0.03, "#a1764f"); fill(0.3, "rgba(150,92,52,0.35)");
  for (let i = 1; i < 17; i++) { const k = (i / 17) * SAPWOOD; for (const q of [-1, 1]) { vein(q * k, `rgba(92,48,20,${k > RED ? 0.3 : 0.42})`, 2 + R() * 3); vein(q * (k - 0.012), "rgba(92,48,20,0.12)", 9); } }
  for (let i = 0; i < 1500; i++) { const x = c + (R() * 2 - 1) * SAPWOOD * c * 0.99, y = R() * h, L = 40 + R() * 240; g.strokeStyle = R() < 0.6 ? `rgba(70,36,14,${0.05 + R() * 0.1})` : `rgba(255,240,205,${0.05 + R() * 0.12})`; g.lineWidth = 0.8 + R() * 1.6; g.beginPath(); g.moveTo(x + wave(y, 0.5), y); g.lineTo(x + wave(y + L, 0.5), y + L); g.stroke(); }
  g.fillStyle = "rgba(74,40,20,0.75)"; g.beginPath(); g.ellipse(c - 40, h * 0.3, 26, 52, 0.1, 0, 7); g.fill(); // a knot, in the heart
  for (let i = 1; i < 6; i++) { g.strokeStyle = `rgba(74,40,20,${0.4 - i * 0.06})`; g.lineWidth = 3; g.beginPath(); g.ellipse(c - 40, h * 0.3, 26 + i * 12, 52 + i * 34, 0.1, 0, 7); g.stroke(); }
  for (const q of [-1, 1]) for (let i = 0; i < 10; i++) { const k = q * mix(DUCTS[0], DUCTS[4], i / 9); vein(k, "rgba(96,58,28,0.62)", 5); vein(k + 0.009, "rgba(255,248,226,0.75)", 3); } // THE DUCTS
});
const ringFace = () => canvasTex(1024, 1024, (g, w) => { // the cut: bark, pale sapwood, browner heart, rings, fine checks, the saw's trace
  const R = rng(4), c = w / 2, rim = (a, k) => 1 + 0.02 * Math.sin(a * 3 + 1 + k) + 0.012 * Math.sin(a * 2 + k * 3) + 0.004 * Math.sin(a * 7 + k * 4) + 0.003 * Math.sin(a * 13), at = (a, r) => [c + Math.cos(a) * r * c, c + Math.sin(a) * r * c];
  const loop = (k) => { g.beginPath(); for (let i = 0; i <= 180; i++) { const a = (i / 180) * 6.28318; g.lineTo(...at(a, k * rim(a, k))); } g.closePath(); };
  const disc = (k, col) => { g.fillStyle = col; loop(k); g.fill(); };
  g.fillStyle = "#4a3524"; g.fillRect(0, 0, w, w);
  for (let i = 0; i < 900; i++) { const a = R() * 6.283, r = 0.91 + R() * 0.09; g.fillStyle = `rgba(${R() < 0.5 ? "22,13,8" : "150,108,72"},${0.2 + R() * 0.3})`; g.beginPath(); g.ellipse(...at(a, r), 5 + R() * 14, 2 + R() * 4, a + 1.57, 0, 7); g.fill(); }
  disc(SAPWOOD + 0.012, "#7a5533"); disc(SAPWOOD - 0.004, "#f3e0b8");
  for (let i = 0; i < 10; i++) disc(RED + 0.025 - i * 0.006, `rgba(182,122,72,${0.12 + i * 0.03})`);
  disc(RED - 0.035, "#ab7c55"); disc(0.26, "rgba(140,84,46,0.35)");
  for (let i = 1; i < 17; i++) { const k = (i / 17) * SAPWOOD; g.strokeStyle = `rgba(98,52,22,${k > RED ? 0.42 : 0.5})`; g.lineWidth = 2.4 + R() * 2; loop(k); g.stroke(); g.strokeStyle = "rgba(98,52,22,0.12)"; g.lineWidth = 10; loop(k - 0.012); g.stroke(); }
  for (let i = 0; i < 260; i++) { const a = R() * 6.283, r0 = R() * 0.7, r1 = Math.min(0.88, r0 + 0.08 + R() * 0.16); g.strokeStyle = `rgba(${R() < 0.5 ? "90,50,22" : "255,244,214"},${0.06 + R() * 0.12})`; g.lineWidth = 1 + R(); g.beginPath(); g.moveTo(...at(a, r0)); g.lineTo(...at(a, r1)); g.stroke(); }
  for (const [a, r0, r1, l] of [[0.7, 0.02, 0.5, 0.02], [2.5, 0.05, 0.36, 0.03], [4.4, 0.02, 0.44, 0.02], [5.5, 0.1, 0.3, 0.03]]) { g.fillStyle = "rgba(56,28,12,0.8)"; g.beginPath(); g.moveTo(...at(a, r0)); g.lineTo(...at(a + l, (r0 + r1) / 2)); g.lineTo(...at(a, r1)); g.lineTo(...at(a - l, (r0 + r1) / 2)); g.fill(); }
  g.save(); loop(SAPWOOD); g.clip(); for (let i = 0; i < 60; i++) { g.strokeStyle = `rgba(${i % 2 ? "255,246,220" : "80,44,20"},${0.04 + R() * 0.06})`; g.lineWidth = 2 + R() * 4; g.beginPath(); g.arc(-w * 0.9, w * 1.3, w * 0.75 + i * 26 + R() * 10, 0, 7); g.stroke(); } g.restore();
});

/* ───────────────────────────────────────────── needles */
/** A fir's needle, `L` along x: flat, blunt, grooved on top (+z), its two pale lines underneath, a short stalk with its sucker.
 *  `a` the span of its section (radians), `x` the share of its length, `jag` broken ends. */
const wide = (t, e = 0.3) => mix(t < 0.05 ? mix(0.62, 0.36, smooth(0, 0.05, t)) : 0.36, 1, smooth(0.05, e, t)) * (1 - 0.16 * smooth(0.45, 0.95, t)) * (t > 0.86 ? Math.sqrt(Math.max(0, 1 - Math.pow((t - 0.86) / 0.14, 2.4))) : 1);
const thick = (t, e) => Math.max(wide(t, e), t < 0.2 ? 0.7 : 0) * 0.95;
function blade({ L, W, T, nx = 90, ns = 36, a = [0, Math.PI * 2], x = [0, 1], jag = 0, e = 0.18 }) {
  const pos = [], col = [], idx = [], full = a[1] - a[0] > 6, cols = full ? ns : ns + 1;
  for (let i = 0; i <= nx; i++) for (let j = 0; j < cols; j++) {
    const k = i / nx, t = x[1] === 1 && x[0] === 0 ? 0.5 - 0.5 * Math.cos(Math.PI * k) : x[1] === 1 ? mix(x[0], 1, Math.sin((k * Math.PI) / 2)) : mix(x[0], x[1], 1 - Math.cos((k * Math.PI) / 2)), th = a[0] + ((a[1] - a[0]) * j) / ns, c = Math.cos(th), s = Math.sin(th);
    const end = jag && ((x[1] < 1 && i === nx) || (x[0] > 0 && i === 0)) ? jag * (Math.sin(j * 2.4) + 0.6 * Math.sin(j * 5.1 + 1)) : 0;
    const groove = s > 0 ? s - 0.5 * Math.exp(-c * c * 26) * smooth(0.08, 0.2, t) : s * 0.72 - 0.2 * Math.exp(-c * c * 30);
    pos.push(t * L + end, W * wide(t, e) * c, T * thick(t, e) * groove);
    const under = s < -0.12, white = under && Math.abs(Math.abs(c) - 0.42) < 0.17 && t > 0.14 && t < 0.96, mid = s > 0 && Math.abs(c) < 0.14, m = white ? [2.3, 2.1, 2.6] : under ? [1.35, 1.3, 1.25] : mid ? [1.35, 1.25, 1.1] : [1, 1, 1], q = mix(1.2, 0.95, smooth(0, 0.3, t)) + 0.12 * smooth(0.85, 1, t);
    col.push(m[0] * q, m[1] * q, m[2] * q);
  }
  for (let i = 0; i < nx; i++) for (let j = 0; j < ns; j++) { const p = i * cols + j, q = i * cols + ((j + 1) % cols), r = p + cols, s = q + cols; idx.push(p, q, r, q, s, r); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals();
  return g;
}
const LN = NEEDLE.L, BEND = /* glsl */ `
  uniform float uBend, uRoll;
  vec3 bendAt(vec3 q) { float cr = cos(uRoll), sr = sin(uRoll); q.yz = vec2(cr * q.y - sr * q.z, sr * q.y + cr * q.z); float a = uBend * q.x / ${LN.toFixed(1)}, R = ${LN.toFixed(1)} / max(uBend, 0.001);
    return uBend > 0.001 ? vec3(sin(a) * (R + q.y), -(1.0 - cos(a)) * R + cos(a) * q.y, q.z) : q; }`;
/** The skin: waxy; `uFill` the water that comes, `uEmber` the fire that takes it from the left, `uHeat` the glow it receives. */
function skin(color, u) {
  const m = matte(color, { rough: 0.36, env: 0.9, double: true }); m.vertexColors = true;
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader.replace("#include <common>", `#include <common>\n varying vec3 vQ; ${BEND}`)
      .replace("#include <beginnormal_vertex>", `vec3 objectNormal = normal; { float cr = cos(uRoll), sr = sin(uRoll); objectNormal.yz = vec2(cr * normal.y - sr * normal.z, sr * normal.y + cr * normal.z); float a = uBend * position.x / ${LN.toFixed(1)}, y = objectNormal.y, x = objectNormal.x; objectNormal.x = cos(a) * x + sin(a) * y; objectNormal.y = cos(a) * y - sin(a) * x; }`)
      .replace("#include <begin_vertex>", "vec3 transformed = bendAt(position); vQ = position;");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>\n uniform float uFill, uEmber, uHeat, uTime; varying vec3 vQ; ${NOISE}`)
      .replace("#include <color_fragment>", `#include <color_fragment>
        float qt = vQ.x / ${LN.toFixed(1)}; diffuseColor.rgb *= 0.86 + 0.28 * fbm(vec2(vQ.x * 0.7, vQ.y * 5.0));
        float ef = uEmber * 1.3 - 0.12 + 0.05 * (fbm(vec2(vQ.y * 0.7, vQ.z * 0.7 + 4.0)) - 0.5), gone = smoothstep(0.0, 0.1, ef - qt) * step(0.001, uEmber); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.018, 0.013, 0.011), gone * 0.92);`)
      .replace("#include <emissivemap_fragment>", `#include <emissivemap_fragment>
        float fl = uFill * 1.06 - qt; totalEmissiveRadiance += step(0.001, uFill) * step(0.0, fl) * (vec3(0.05, 0.42, 0.22) * 0.55 * exp(-vQ.y * vQ.y * 0.22) + vec3(0.36, 1.0, 0.69) * 1.1 * exp(-max(fl, 0.0) * 16.0));
        float line = exp(-sq((ef - qt) * 15.0)), vein = fbm(vec2(vQ.x * 0.9 - uTime * 0.5, vQ.y * 1.1 + vQ.z)); totalEmissiveRadiance += step(0.001, uEmber) * (vec3(1.0, 0.36, 0.08) * 1.1 * line + vec3(1.0, 0.2, 0.05) * 0.8 * gone * smoothstep(0.4, 0.75, vein));
        totalEmissiveRadiance += diffuseColor.rgb * vec3(1.0, 0.36, 0.12) * uHeat * 1.5 * exp(-qt * 2.6);`);
  };
  m.customProgramCacheKey = () => "skin082";
  return m;
}
/** The needle opened lengthwise: its cells, seen on the cut. `uWet` 1 full · 0 empty but for a film at the bottom. */
function inside(u) {
  const nx = 100, ny = 12, pos = [], uv = [], idx = [], g = new THREE.BufferGeometry();
  for (let i = 0; i <= nx; i++) for (let j = 0; j <= ny; j++) { const t = 0.5 - 0.5 * Math.cos((Math.PI * i) / nx), k = (j / ny) * 2 - 1; pos.push(t * LN, NEEDLE.r * 0.84 * wide(t) * k, 0.05); uv.push(t, k); }
  for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) { const p = i * (ny + 1) + j, r = p + ny + 1; idx.push(p, r, p + 1, p + 1, r, r + 1); }
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
  return new THREE.Mesh(g, new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: u, vertexShader: "varying vec3 p; varying vec2 v; void main() { p = position; v = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
    fragmentShader: `uniform float uWet, uEmber, uHeat, uTime; varying vec3 p; varying vec2 v; ${NOISE}
      vec2 cell(vec2 i) { return i + 0.5 + 0.36 * vec2(h21(i) * 2.0 - 1.0, h21(i + 17.3) * 2.0 - 1.0); }
      void main() {
        float t = p.x / ${LN.toFixed(1)}, side = abs(v.y);
        vec2 q = vec2(p.x * 0.52, p.y * 0.72) + 40.0, i = floor(q), best = vec2(0.0); float d1 = 9.0, d2 = 9.0;
        for (int a = -1; a < 2; a++) for (int b = -1; b < 2; b++) { vec2 c = cell(i + vec2(a, b)); float d = length(q - c); if (d < d1) { d2 = d1; d1 = d; best = c; } else if (d < d2) d2 = d; }
        float wall = 1.0 - smoothstep(0.05, 0.16, d2 - d1), dome = clamp(1.0 - d1 * d1 * 2.2, 0.0, 1.0), id = h21(floor(best * 3.0));
        vec2 l = q - best - vec2(-0.17, 0.19); float shine = exp(-dot(l, l) * (50.0 + 130.0 * id)) * (0.25 + 0.55 * id), under = smoothstep(0.1, -0.5, (q - best).y);
        float ef = uEmber * 1.3 - 0.12, on = step(0.001, uEmber), gone = smoothstep(0.0, 0.1, ef - t) * on;
        float has = max(uWet, step((best.y - 40.0) / 0.72, -${(NEEDLE.r * 0.4).toFixed(2)}) * step(0.25, id) * (1.0 - on * smoothstep(-0.16, -0.06, ef - t)));
        vec3 water = mix(vec3(0.012, 0.10, 0.055), vec3(0.040, 0.34, 0.17), dome * (0.6 + 0.5 * id)) + vec3(0.10, 0.36, 0.20) * under * dome * 0.5 + vec3(0.8, 1.0, 0.9) * 1.1 * shine;
        vec3 hole = mix(vec3(0.115, 0.060, 0.026), vec3(0.030, 0.015, 0.007), dome) * (0.7 + 0.6 * id);
        vec3 c = mix(hole, water, has);
        c = mix(c, mix(vec3(0.36, 0.21, 0.085), vec3(0.20, 0.40, 0.15), uWet), wall);
        float core = 1.0 - smoothstep(0.10, 0.14, side); vec3 fibre = mix(vec3(0.40, 0.25, 0.11), vec3(0.42, 0.52, 0.24), uWet) * (0.75 + 0.5 * vn(vec2(p.x * 0.6, p.y * 9.0) + 50.0));
        c = mix(c, fibre, core * smoothstep(0.02, 0.1, t) * (1.0 - smoothstep(0.93, 0.97, t)));
        c = mix(c, mix(vec3(0.44, 0.25, 0.09), vec3(0.16, 0.36, 0.11), uWet), max(smoothstep(0.86, 0.9, side), 1.0 - smoothstep(0.05, 0.1, t)));
        c += c * vec3(1.0, 0.4, 0.15) * uHeat * 1.4 * exp(-t * 2.8);
        float glow = fbm(vec2(p.x * 0.8 - uTime * 0.5, p.y * 0.9) + 60.0); c = mix(c, vec3(0.03, 0.016, 0.012), gone * 0.9);
        c += on * (vec3(1.0, 0.36, 0.08) * 1.15 * exp(-sq((ef - t) * 15.0)) + gone * vec3(1.0, 0.2, 0.05) * (0.75 * wall * (0.3 + glow) + 0.6 * smoothstep(0.45, 0.75, glow)));
        gl_FragColor = vec4(c, 1.0); }` }));
}

/** What the cut drinks: flecks of water drawn from both sides into the two pale bands, on the plane of the section. `uFlow` 1 they go in and up · 0 they stop short and die. */
function buildSoif(n) {
  const g = new THREE.InstancedBufferGeometry(), q = new THREE.PlaneGeometry(1, 1), R = rng(41), s = []; g.index = q.index; g.setAttribute("position", q.attributes.position); g.setAttribute("uv", q.attributes.uv);
  for (let i = 0; i < n; i++) { const a = (i + R() * 0.6) / n, b = R(), e = i % 2 ? 1 : -1; for (let k = 0; k < 5; k++) s.push(a - k * 0.013, b, e, k); }
  g.setAttribute("aS", new THREE.InstancedBufferAttribute(new Float32Array(s), 4)); g.instanceCount = n * 5;
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uTime: { value: 0 }, uFlow: { value: 0 }, uTop: { value: 10 }, uK: { value: 1 } },
    vertexShader: `attribute vec4 aS; uniform float uTime, uFlow, uTop, uK; varying vec2 v; varying float a; void main() { v = uv; float t = fract(uTime * 0.62 + aS.x + 1.0), go = smoothstep(0.0, 0.78, t) , x = mix(13.0, mix(7.6, 3.75, uFlow), go), y = mix(mix(5.4, 14.6, aS.y), mix(7.0, 9.0, aS.y), smoothstep(0.1, 0.75, t)) + mix(-1.6, 5.0, uFlow) * smoothstep(0.76, 1.0, t);
      a = uK * smoothstep(0.0, 0.14, t) * (1.0 - smoothstep(mix(0.6, 0.9, uFlow), mix(0.85, 1.0, uFlow), t)) * (1.0 - aS.w * 0.18) * step(y, uTop - 0.3);
      vec4 mv = modelViewMatrix * vec4(aS.z * x, y, 0.55, 1.0); mv.xy += position.xy * (0.62 - 0.08 * aS.w); gl_Position = projectionMatrix * mv; }`,
    fragmentShader: "varying vec2 v; varying float a; void main() { vec2 p = v * 2.0 - 1.0; float r = clamp(1.0 - dot(p, p), 0.0, 1.0); gl_FragColor = vec4(vec3(0.42, 1.0, 0.74), a * smoothstep(0.0, 0.7, r)); }" });
  const o = new THREE.Mesh(g, m); o.frustumCulled = false; o.renderOrder = 7;
  return { o, u: m.uniforms };
}

/** The hero bough, in centimetres along +x: a woody stem opened on its face (+z), side twigs, flat needles in three greens. */
function buildBranche(L, u) {
  const g = new THREE.Group(), R = rng(12), V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), at = (t) => V(t * L, -3.4 * t * t + 0.5 * Math.sin(t * 5), 0.7 * Math.sin(t * 4)), bark = matte(0x9a7452, { rough: 0.85 }), pale = matte(0xf0dcb2, { rough: 0.6 });
  const stem = (f, r0, r1, n = 40) => {
    const c = new THREE.CatmullRomCurve3(Array.from({ length: 7 }, (_, i) => f(i / 6))), geo = new THREE.TubeGeometry(c, n, 1, 12), p = geo.attributes.position, q = V();
    for (let i = 0; i <= n; i++) { c.getPointAt(i / n, q); const r = mix(r0, r1, i / n) * (1 + 0.07 * Math.sin(i * 1.7)); for (let j = 0; j <= 12; j++) { const m = i * 13 + j; p.setXYZ(m, q.x + (p.getX(m) - q.x) * r, q.y + (p.getY(m) - q.y) * r, q.z + (p.getZ(m) - q.z) * r); } }
    geo.computeVertexNormals(); return geo;
  };
  put(g, stem(at, 1.45, 0.42), bark);
  // the window on its wood, and the threads of water in it
  const ribbon = (w0, w1, z, m, b = 0.93) => {
    const pos = [], uv = [], idx = [], n = 50, geo = new THREE.BufferGeometry();
    for (let i = 0; i <= n; i++) { const t = (b * i) / n, c = at(t), r = mix(1.45, 0.42, t), h = mix(w0, w1, t); for (const q of [-1, 1]) { pos.push(c.x, c.y + q * h, c.z + r * z); uv.push(q * 0.5 + 0.5, i / n); } if (i < n) idx.push(2 * i, 2 * i + 2, 2 * i + 1, 2 * i + 1, 2 * i + 2, 2 * i + 3); }
    geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(idx); geo.computeVertexNormals(); return put(g, geo, m);
  };
  ribbon(0.98, 0.26, 1.0, pale);
  ribbon(0.6, 0.17, 1.06, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { uSap: u.uSapB, uTime: u.uTime }, vertexShader: "varying vec2 v; void main() { v = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
    fragmentShader: "uniform float uSap, uTime; varying vec2 v; void main() { float d = uSap * 1.02 - v.y; if (d < 0.0 || uSap < 0.004) discard; float k = abs(v.x - 0.5) * 2.0, th = (1.0 - smoothstep(0.7, 0.98, k)) * smoothstep(0.12, 0.4, k), head = exp(-d * 18.0); vec3 c = vec3(0.05, 0.62, 0.34) + vec3(0.3, 0.9, 0.6) * 0.5 * pow(0.5 + 0.5 * sin(v.y * 34.0 - uTime * 7.0), 6.0) + vec3(0.5, 1.3, 0.95) * head; gl_FragColor = vec4(c, max(th, head)); }" })).renderOrder = 3;
  put(g, new THREE.CircleGeometry(1.42, 28), matte(0xffffff, { rough: 0.6, map: ringFace(), double: true }), -0.02, 0, 0, 0, -Math.PI / 2);
  const spots = [], twigs = [[0.1, 1, 13.5], [0.14, -1, 14], [0.27, 1, 12], [0.31, -1, 12], [0.44, 1, 9.8], [0.48, -1, 9.6], [0.61, 1, 7.4], [0.65, -1, 7], [0.78, 1, 4.6], [0.82, -1, 4.4]];
  const dress = (f, n, l0, clear) => {
    for (let i = 0; i < n; i++) { // two combs, left and right, raked toward the tip
      const t = mix(0.06, 1, (i + R() * 0.5) / n), e = Math.min(1, t + 0.02), d = f(e).sub(f(e - 0.02)).normalize(), s = V(0, 0, 1).cross(d).normalize(), up = d.clone().cross(s).normalize();
      const q = i % 2 ? 1 : -1, a = (R() - 0.5) * (clear ? 1.0 : 1.3) + (clear ? -0.35 : 0.2), rake = mix(0.75, 0.3, t * t) + 0.35 * (R() - 0.5);
      spots.push([f(t).addScaledVector(s, q * (clear ? mix(1.2, 0.35, t) : 0.3)).add(V(0, 0, clear ? -0.3 : 0)), V().addScaledVector(d, Math.sin(rake) * 0.8).addScaledVector(s, q * Math.cos(a)).addScaledVector(up, Math.sin(a) * 0.8).normalize(), l0 * (0.8 + 0.35 * R()) * mix(1, 0.72, t), R(), t]);
    }
  };
  dress(at, 130, 2.9, true);
  for (const [t0, q, l] of twigs) { const o = at(t0), f = (t) => V(o.x + l * t * 0.76, o.y + q * l * t * 0.62 - 1.2 * t * t, o.z + (q > 0 ? -1 : 1) * 1.5 * t); put(g, stem(f, 0.5, 0.2, 16), bark); dress(f, Math.round(l * 5.2), 2.7, false); }
  const mat = matte(0xffffff, { rough: 0.42, env: 0.8, double: true }); mat.vertexColors = true;
  const leaf = new THREE.InstancedMesh(blade({ L: 1, W: 0.075, T: 0.03, nx: 12, ns: 8 }), mat, spots.length), o = new THREE.Object3D(), M = new THREE.Matrix4(), Y = V(), Z = V(), greens = [0x2f6430, 0x43803a, 0x5f9a48].map((c) => new THREE.Color(c));
  spots.forEach(([p, d, l, r, t], i) => {
    Z.set(0, 0.35, 1); Z.addScaledVector(d, -Z.dot(d)).normalize(); Y.crossVectors(Z, d).normalize(); M.makeBasis(d, Y, Z); o.quaternion.setFromRotationMatrix(M);
    o.position.copy(p); o.scale.set(l, l * (0.9 + 0.3 * r), l); o.updateMatrix(); leaf.setMatrixAt(i, o.matrix); leaf.setColorAt(i, greens[Math.min(2, Math.floor(r * 1.7 + t * 1.3))]);
  });
  leaf.castShadow = leaf.receiveShadow = true; leaf.frustumCulled = false; g.add(leaf);
  return { group: g, tip: at(1), mats: [bark, pale, mat] };
}
const uniforms = () => ({ uBend: { value: 0 }, uRoll: { value: 0 }, uFill: { value: 0 }, uEmber: { value: 0 }, uHeat: { value: 0 }, uTime: { value: 0 } });

/** Vapour: soft puffs that leave a line and rise, grey, never a ball. */
function buildVapeur(n) {
  const g = new THREE.InstancedBufferGeometry(), q = new THREE.PlaneGeometry(1, 1), R = rng(77), s = []; g.index = q.index; g.setAttribute("position", q.attributes.position); g.setAttribute("uv", q.attributes.uv);
  for (let i = 0; i < n; i++) s.push(R(), R(), R(), (i % 6) / 6 + 0.06);
  g.setAttribute("aS", new THREE.InstancedBufferAttribute(new Float32Array(s), 4)); g.instanceCount = n;
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uTime: { value: 0 }, uK: { value: 0 } },
    vertexShader: `attribute vec4 aS; uniform float uTime, uK; varying vec2 v; varying float a, id; void main() { v = uv; id = aS.x * 40.0; float t = fract(uTime * (0.55 + 0.25 * aS.y) + aS.x);
      vec3 o = vec3((aS.w - 0.42) * 33.0 + (aS.z - 0.5) * 2.0, ${(NEEDLE.wet + 3.4).toFixed(1)} + 19.0 * t * (0.75 + 0.5 * aS.y), 1.5); o.x += sin(t * 5.0 + aS.w * 30.0) * 1.5 * t + 5.0 * t * t; float s = mix(1.6, 8.5, sqrt(t)); a = uK * smoothstep(0.0, 0.08, t) * pow(1.0 - t, 1.6);
      vec4 mv = modelViewMatrix * vec4(o, 1.0); mv.xy += position.xy * vec2(s * 0.75, s * 1.35); gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `varying vec2 v; varying float a, id; uniform float uTime; ${NOISE} void main() { vec2 p = v * 2.0 - 1.0; float r = clamp(1.0 - dot(p, p), 0.0, 1.0), n = fbm(v * vec2(3.0, 2.2) + vec2(id, id - uTime * 0.6 + 50.0)); gl_FragColor = vec4(vec3(0.72, 0.74, 0.70), a * 0.5 * r * smoothstep(0.28, 0.72, n)); }` });
  const o = new THREE.Mesh(g, m); o.frustumCulled = false; o.renderOrder = 6;
  return { o, u: m.uniforms };
}

export function buildCoupe() {
  const arbre = new THREE.Group(), aiguilles = new THREE.Group();
  /* ── the trunk, its foot */
  const pied = buildPied(); arbre.add(pied.group);
  const trunk = new THREE.Group(); arbre.add(trunk); const bark = ecorce(), barkF = ecorce(), barkS = ecorce(); bark.side = barkF.side = barkS.side = THREE.DoubleSide;
  const split = Y0 + WINDOW, wood = matte(0xffffff, { rough: 0.62, map: woodFace() }), woodF = matte(0xffffff, { rough: 0.62, map: wood.map }), rings = ringFace(), endF = matte(0xffffff, { rough: 0.6, map: rings, double: true });
  put(trunk, sheet(Math.PI / 2, Math.PI, Y0, split), bark); put(trunk, sheet(0, Math.PI * 2, split, split + 60, 72, 40), bark); put(trunk, new THREE.CylinderGeometry(TRUNK.r1, rAt(split + 60), H - split - 60, 24), bark, 0, (H + split + 60) / 2, 0);
  const faceGeo = new THREE.PlaneGeometry(2, WINDOW, 1, 1), fp = faceGeo.attributes.position;
  for (let i = 0; i < fp.count; i++) { const y = fp.getY(i) + split - WINDOW / 2; fp.setXYZ(i, fp.getX(i) * rAt(y), y, 0); }
  const halfEnd = (y) => new THREE.CircleGeometry(rAt(y) * 1.01, 48, 0, Math.PI).rotateX(Math.PI / 2);
  const plain = (m) => { m.receiveShadow = false; }; plain(put(trunk, faceGeo, wood)); // no ball's shadow on the opened wood: it read as a stain
  put(trunk, halfEnd(split), endF, 0, split + 0.01, 0);
  const front = new THREE.Group(); trunk.add(front); put(front, sheet(-Math.PI / 2, Math.PI, Y0, split), barkF); plain(put(front, faceGeo.clone().rotateY(Math.PI), woodF));
  for (const y of [Y0, split]) put(front, halfEnd(y), endF, 0, y, 0);
  const sap = buildSap(WINDOW, { through: false, r: 0.105 }); trunk.add(sap.group); sap.group.position.z = 0.06;
  const sapF = buildSap(WINDOW, { through: false, r: 0.105 }); front.add(sapF.group); sapF.group.position.z = -0.06;
  /* ── THE HEART: the cut, a slice of the trunk's end */
  const TH = 1.8, ringMat = matte(0xc9c2b8, { rough: 0.6, env: 0.4, map: rings }), slice = new THREE.Group(); arbre.add(slice);
  const round = (g) => { const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); if (Math.hypot(x, z) < 0.5) continue; const a = Math.atan2(x, z), r = TRUNK.r0 * swell(a, Y0); p.setX(i, Math.sin(a) * r); p.setZ(i, Math.cos(a) * r); } g.computeVertexNormals(); return g; };
  for (const q of [1, -1]) put(slice, round(new THREE.CircleGeometry(1, 144).rotateX((-Math.PI / 2) * q)), ringMat, 0, (q * TH) / 2, 0);
  put(slice, round(new THREE.CylinderGeometry(1, 1, TH, 144, 1, true)), barkS);
  // on it: the ring that drinks (its pores), and the veil that shuts it, from the rim to the centre
  const veil = put(slice, new THREE.CircleGeometry(TRUNK.r0 * (SAPWOOD + 0.012), 96).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uClog: { value: 0 }, uGreen: { value: 0 }, uTime: { value: 0 } },
    vertexShader: "varying vec2 p; void main() { p = position.xz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
    fragmentShader: `uniform float uClog, uGreen, uTime; varying vec2 p; ${NOISE} void main() { float r = length(p) / ${TRUNK.r0.toFixed(2)}, a = atan(p.y, p.x + 1e-5), sapw = smoothstep(${RED}, ${(RED + 0.035).toFixed(3)}, r) * (1.0 - smoothstep(${(SAPWOOD - 0.02).toFixed(3)}, ${SAPWOOD}, r));
      float ro = floor((r - ${RED}) * 30.0), n = 74.0 + ro * 5.0, ca = (a / 6.28318 + 0.5) * n + 0.5 * mod(ro, 2.0); vec2 q = vec2(fract(ca) - 0.5, fract((r - ${RED}) * 30.0) - 0.5); float pore = 1.0 - smoothstep(0.22, 0.4, length(q));
      float br = 0.75 + 0.25 * sin(uTime * 3.0 + h21(vec2(mod(floor(ca), n), ro + 9.0)) * 6.28); vec3 green = vec3(0.03, 0.36, 0.20) + vec3(0.12, 0.62, 0.40) * pore * br;
      float edge = ${(SAPWOOD + 0.02).toFixed(3)} * (1.0 - 1.04 * uClog) + 0.035 * (fbm(p * 1.3 + 30.0) - 0.5) * step(uClog, 0.99), shut = smoothstep(edge - 0.02, edge + 0.03, r) * step(0.004, uClog);
      float g = sapw * uGreen * (0.5 + 0.45 * pore); vec3 grey = vec3(0.135, 0.118, 0.10) * (0.85 + 0.35 * fbm(p * 2.2 + 30.0));
      gl_FragColor = vec4(mix(green, grey, shut), max(g * (1.0 - shut), shut * 0.93)); }` }), 0, TH / 2 + 0.03, 0);
  veil.renderOrder = 4;
  // it is wet: drops leave its low edge for the bowl
  const wetM = matte(0x7fd9b4, { rough: 0.05, coat: 1, env: 2 }), drops = [0, 1, 2].map(() => put(arbre, new THREE.SphereGeometry(0.42, 16, 12), wetM));
  /* ── the line on the cut, the watering can's spout and its water */
  const mark = new THREE.Group(), ink = new THREE.MeshBasicMaterial({ color: 0xe9e4d8, transparent: true }); arbre.add(mark); mark.position.set(0, Y0, 0.4);
  for (const q of [-1, 1]) put(mark, box(7.2, 0.28, 0.1, 0.04), ink, q * 9.3, 0, 0);
  const arrosoir = new THREE.Group(); arbre.add(arrosoir); const zinc = matte(0xb8b6ac, { rough: 0.34, metal: 0.5, env: 1.2 });
  tube(arrosoir, zinc, [0, 0, 0], [-17, 34, -5], 1.15); tube(arrosoir, zinc, [0.35, -0.7, 0.1], [-0.5, 1, -0.15], 1.5);
  const jet = put(arbre, new THREE.CylinderGeometry(0.42, 0.3, 1, 16, 1).translate(0, -0.5, 0), new THREE.MeshPhysicalMaterial({ color: 0x9fe6c8, roughness: 0.05, transparent: true, opacity: 0.72, clearcoat: 1, envMapIntensity: 1.6 }));
  const splash = [0, 1].map(() => put(arbre, new THREE.TorusGeometry(1, 0.07, 6, 48).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x9fe6c8, transparent: true })));
  const soif = buildSoif(26); arbre.add(soif.o);
  /* ── the hero bough, one needle at its tip */
  const uB = { uSapB: { value: 0 }, uTime: { value: 0 } }, bough = new THREE.Group(), br = buildBranche(BOUGH.L * 0.86, uB); trunk.add(bough); bough.add(br.group);
  const uN = uniforms(), W = NEEDLE.r * 0.84, tip = new THREE.Group(), tipMat = skin(0x4d8a40, uN); bough.add(tip); put(tip, blade({ L: LN, W: W * 0.6, T: 0.75 }), tipMat);
  /* ── the macro: two needles before the same heat */
  const wet = uniforms(), dry = uniforms(), mW = skin(0x376b35, wet), mD = skin(0x8c6239, dry);
  const nW = new THREE.Group(), nD = new THREE.Group(); aiguilles.add(nW, nD); nW.position.set(-LN / 2, NEEDLE.wet, 0); nD.position.set(-LN / 2, NEEDLE.dry, 0);
  const shell = blade({ L: LN, W: W * 1.03, T: 2.4, e: 0.3, a: [Math.PI, Math.PI * 2] }), openW = new THREE.Group(), openD = new THREE.Group(); nW.add(openW); nD.add(openD);
  put(openW, shell, mW); openW.add(inside({ ...wet, uWet: { value: 1 } })); put(openD, shell, mD); openD.add(inside({ ...dry, uWet: { value: 0 } }));
  const wholeW = put(nW, blade({ L: LN, W: 2.5, T: 0.95 }), mW), near = new THREE.Group(), far = new THREE.Group(); nD.add(near, far);
  put(near, blade({ L: LN, W: 2.3, T: 0.8, x: [0, 0.5], jag: 0.45, nx: 60 }), mD); put(far, blade({ L: LN, W: 2.3, T: 0.8, x: [0.5, 1], jag: 0.45, nx: 60 }), mD);
  // its pale fibres, bared by the break; four splinters
  const fib = matte(0xe9c98d, { rough: 0.8 }), fibres = [near, far].map((g, s) => {
    const o = new THREE.Group(), R = rng(3 + s); g.add(o);
    for (let i = 0; i < 26; i++) { const y = (R() * 2 - 1) * 1.9, l = 0.9 + R() * 2.1; put(o, new THREE.ConeGeometry(0.2, l, 6).rotateZ(s ? Math.PI / 2 : -Math.PI / 2), fib, (s ? -1 : 1) * l * 0.42, y, (R() - 0.5) * 1.1 * (1 - Math.abs(y) / 2.3), 0, 0, (R() - 0.5) * 0.35); }
    return o;
  });
  const chipM = matte(0x9b6a35, { rough: 0.6 }), chips = [0, 1, 2, 3].map((i) => { const c = put(nD, new THREE.TetrahedronGeometry(0.75 - 0.1 * i), i % 2 ? fib : chipM); c.scale.set(1.9, 0.6, 0.45); return c; });
  // each on its twig: a needle never floats
  const twigG = new THREE.CylinderGeometry(1.35, 1.6, 15, 24, 12), tp = twigG.attributes.position; for (let i = 0; i < tp.count; i++) { const k = 1 + 0.09 * Math.sin(tp.getY(i) * 2.3 + Math.atan2(tp.getX(i), tp.getZ(i)) * 3); tp.setX(i, tp.getX(i) * k); tp.setZ(i, tp.getZ(i) * k); } twigG.computeVertexNormals();
  put(nW, twigG, matte(0x86714a, { rough: 0.8 }), -1.2, 0, -0.3, 0, 0, 0.16); put(nD, twigG, matte(0x6d5138, { rough: 0.95 }), -1.2, 0, -0.3, 0, 0, 0.16);
  const steam = buildVapeur(66); aiguilles.add(steam.o);
  const back = new THREE.Mesh(new THREE.PlaneGeometry(900, 900), new THREE.ShaderMaterial({ depthWrite: false, uniforms: { uHeat: { value: 0 }, uHome: { value: 0 } }, vertexShader: "varying vec4 v; varying vec2 w; void main() { w = position.xy; v = gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
    fragmentShader: NOISE + "uniform float uHeat, uHome; varying vec4 v; varying vec2 w; void main() { vec2 q = v.xy / v.w - vec2(0.0, 0.12); float r2 = dot(q * vec2(0.95, 1.05), q * vec2(0.95, 1.05)); gl_FragColor = vec4(vec3(0.20, 0.172, 0.122) * exp(-r2 * 2.3) * (1.0 - 0.35 * uHeat) + vec3(0.010, 0.011, 0.011), 1.0); if (uHome > 0.5) { vec3 h = vec3(0.105, 0.068, 0.034) * exp(-r2 * 1.5) + vec3(0.008, 0.010, 0.009); for (int k = 0; k < 2; k++) { float S = k == 0 ? 23.0 : 34.0; vec2 c = w / S + float(k) * 7.3, i = floor(c); for (int a = -1; a < 2; a++) for (int b = -1; b < 2; b++) { vec2 j = i + vec2(a, b), o = j + 0.5 + 0.5 * (vec2(h21(j), h21(j + 9.7)) - 0.5); float e = h21(j + 3.1), R = 0.17 + 0.13 * e, m = length(c - o); if (e > 0.42) h += vec3(1.0, 0.52, 0.17) * (0.10 + 0.13 * e) * (1.0 - smoothstep(R * 0.8, R, m)) * (0.72 + 0.28 * smoothstep(R * 0.5, R * 0.88, m)); } } gl_FragColor = vec4(h, 1.0); } }" })); back.position.z = -110; aiguilles.add(back);
  const heat = new THREE.Mesh(new THREE.PlaneGeometry(90, 100), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uHeat: { value: 0 }, uTime: { value: 0 } }, vertexShader: "varying vec2 p; void main() { p = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
    fragmentShader: `uniform float uHeat, uTime; varying vec2 p; ${NOISE} void main() { float n = fbm(vec2(p.x * 0.10 - uTime * 1.3, p.y * 0.16 - uTime * 0.9) + 90.0), m = fbm(vec2(p.x * 0.05 - uTime * 0.7, p.y * 0.09) + 40.0);
      float x = p.x - 16.0 - 26.0 * (n - 0.5) - 18.0 * (m - 0.5) - 14.0 * (uHeat - 1.0), k = uHeat * (1.0 - smoothstep(-20.0, 14.0, x)) * exp(-sq(p.y / 30.0)) * smoothstep(-45.0, -30.0, p.x);
      gl_FragColor = vec4((vec3(1.0, 0.22, 0.045) * 0.85 * k * (0.45 + n) + vec3(1.0, 0.42, 0.12) * 0.30 * k * exp(-sq(x / 5.0))), 1.0); }` })); heat.position.set(-34, 0, -7); heat.renderOrder = 1; aiguilles.add(heat);

  const at = (g, x, y, z) => { const o = new THREE.Object3D(); o.position.set(x, y, z); g.add(o); return o; };
  const A = { wood: at(trunk, 0, Y0 + 18, 0), cut: at(slice, 0, 0, 0), bough: at(bough, BOUGH.L * 0.5, 2, 0), needle: at(tip, LN * 0.5, 2, 0), water: at(arbre, 12, 12, 0), wet: at(nW, LN * 0.7, 5, 0), dry: at(nD, LN * 0.7, 5, 0) };
  // the organ the voice names keeps its light, the others go down a tone
  const TONE = [["hiSap", [wood, bark, barkF, woodF, endF]], ["hiBough", br.mats], ["hiNeedle", [tipMat]], ["hiCut", [ringMat, barkS]]].map(([k, l]) => [k, l.map((m) => [m, m.color.clone()])]);
  const leafM = br.mats[2]; tipMat.emissive.set(0x3d7a34); leafM.emissive.set(0x2f6430);
  const go = (P, o) => ease3((o - P.at) / P.span);
  return {
    arbre, aiguilles, A,
    update(p, time) {
      if (p.set === SET.COUPE) {
        const o = p.explode, sec = p.section > 0.5, T = GO.trunk, F = GO.front, S = GO.slice, B = GO.bough, N = GO.needle, kT = go(T, o), kF = go(F, o), kS = go(S, o), kB = go(B, o), kN = go(N, o), fat = mix(1, T.grow, kT), tall = mix(1, T.tall, kT);
        trunk.position.set(0, T.by[1] * kT, 0); trunk.scale.set(fat, tall, fat);
        { const a = F.yaw * kF, h = TRUNK.r0; front.position.set(h * (Math.cos(a) - 1) + (F.by[0] * kF) / fat, 0, -h * Math.sin(a)); front.rotation.y = a; } front.visible = !sec;
        slice.position.set(S.by[0] * kS, Y0 - 0.88 + S.by[1] * kS, S.by[2] * kS); slice.rotation.set(S.tilt * kS, S.yaw * kS, 0, "YXZ"); slice.scale.setScalar(mix(1, S.grow, kS)); slice.visible = o > 0 || sec;
        bough.visible = !sec; bough.position.set((B.by[0] * kB) / fat, BOUGH.y + (B.by[1] * kB) / tall, (B.by[2] * kB) / fat); bough.rotation.set(0.12 * kB, mix(BOUGH.yaw, -0.32, kB), 0.1); { const z = mix(1, B.size, kB); bough.scale.set(z / fat, z / tall, z / fat); }
        tip.scale.setScalar(mix(1, N.grow, kN) * 0.066); tip.rotation.set(-0.35 * kN, 0.25 * kN, N.turn * kN); tip.position.set(br.tip.x + N.by[0] * kN, br.tip.y + N.by[1] * kN, br.tip.z + N.by[2] * kN);
        pied.update({ water: p.water, section: sec ? 1 : 0, loose: sec ? 0 : 0.12 * ease3((o - T.at + 0.12) / 0.2), bare: o > T.at });
        sap.update(Math.min(1, p.sap / 0.6), o > 0.4 || sec ? 1 : 0, time); sapF.update(Math.min(1, p.sap / 0.6), o > 0.4 && !sec ? 1 : 0, time);
        uB.uSapB.value = clamp01((p.sap - 0.6) / 0.2); uB.uTime.value = time; uN.uFill.value = clamp01((p.sap - 0.8) / 0.2); uN.uTime.value = time;
        const V = veil.material.uniforms; V.uClog.value = p.clog; V.uTime.value = time; V.uGreen.value = Math.max(p.hiCut, sec ? Math.min(1, p.sap * 2.5) : 0);
        const hi = Math.max(p.hiSap, p.hiBough, p.hiNeedle, p.hiCut);
        for (const [k, l] of TONE) for (const [m, c] of l) m.color.copy(c).multiplyScalar(1 - 0.5 * (hi - p[k]) + 0.12 * p[k]);
        tipMat.emissiveIntensity = 0.22 + 0.4 * p.hiNeedle; leafM.emissiveIntensity = 0.1 + 0.3 * p.hiBough;
        for (let i = 0; i < 3; i++) { // drops, from the low edge of the slice to the water
          const d = drops[i], u = (time * 0.75 + i / 3) % 1, f = Math.max(0, u - 0.35) / 0.5; d.visible = !sec && o > 0.7 && u < 0.85;
          d.position.set(-0.6 + 0.5 * i, mix(slice.position.y - 12.6, waterY(p.water), f * f), S.by[2] + 5.5); d.scale.setScalar(Math.min(1, u * 3.5)); d.scale.y *= 1 + 0.7 * f;
        }
        soif.o.visible = sec; soif.u.uTime.value = time; soif.u.uTop.value = waterY(p.water); soif.u.uFlow.value = Math.min(1, p.sap * 2.5) * (1 - p.clog); soif.u.uK.value = 0.35 + 0.65 * soif.u.uFlow.value;
        mark.visible = p.mark > 0.01; ink.opacity = p.mark;
        // the watering: a spout comes down, pours, goes back up. No hand.
        const w = p.water, k = p.mark > 0.5 && sec ? smooth(0.1, 0.2, w) * (1 - smooth(0.86, 0.95, w)) : 0, wy = waterY(w), jy = 22 + 34 * (1 - k); arrosoir.visible = k > 0.01; arrosoir.position.set(-9.6, jy, -4.5);
        jet.visible = k > 0.55; jet.position.set(-9.3, jy - 0.8, -4.4); jet.scale.set(1 + 0.07 * Math.sin(time * 31), Math.max(0.1, jy - 0.8 - wy), 1);
        for (let i = 0; i < 2; i++) { const s = splash[i], u = (time * 1.9 + i / 2) % 1; s.visible = jet.visible; s.position.set(-9.3, wy + 0.05, -4.4); s.scale.setScalar(0.6 + 2.6 * u); s.material.opacity = 0.5 * (1 - u); }
      } else if (p.set === SET.AIGUILLE) {
        const t = p.test > 0.5, solo = t && p.hiNeedle > 0.5, b = t ? Math.min(1, p.bend) : 0, bd = b * (solo ? 0.62 : 0.34); // `bend` 0 → 1 they bend, 1 → 2 the dry one breaks (gsap keeps the name `snap` for itself: a tween on it does nothing) · `hiNeedle` 1: the dry one alone
        openW.visible = openD.visible = !t; wholeW.visible = near.visible = far.visible = t;
        wet.uBend.value = b * 0.92; dry.uBend.value = bd; wet.uRoll.value = dry.uRoll.value = t ? -0.75 : 0;
        wet.uHeat.value = dry.uHeat.value = p.heat; wet.uTime.value = dry.uTime.value = time; dry.uEmber.value = p.ember;
        // the break: the outer half swings from the bared fibres, and stays hanging
        const a = bd / 2, bx = bd > 0.001 ? (Math.sin(a) * LN) / bd : LN / 2, by = bd > 0.001 ? (-(1 - Math.cos(a)) * LN) / bd : 0, s = t ? Math.min(1.2, Math.max(p.snap, p.bend - 1, 0)) : 0, f = -0.62 * s, c = Math.cos(f), q = Math.sin(f);
        far.rotation.z = f; far.position.set(bx - (c * bx - q * by) + 2.3 * s, by - (q * bx + c * by) - 1.7 * s, 0);
        for (const o of fibres) { o.visible = s > 0.02; o.position.set(bx, by, 0); o.rotation.set(-0.75, 0, -a); }
        for (let i = 0; i < 4; i++) { const d = chips[i]; d.visible = t && s > 0.02; d.position.set(bx + 1 + (i - 1.2) * 4.2 * s, by + (i === 2 ? -6 : 5.4 - i * 1.3) * s, (3 + i) * s); d.rotation.set(i + 3 * s, i * 2, i * 1.3 + 4 * s); }
        steam.o.visible = p.steam > 0.01 && !t; steam.u.uK.value = p.steam; steam.u.uTime.value = time;
        back.material.uniforms.uHeat.value = heat.material.uniforms.uHeat.value = p.heat; heat.material.uniforms.uTime.value = time; heat.visible = p.heat > 0.01;
        nW.position.y = t ? 11 : NEEDLE.wet; nD.position.y = solo ? 0 : t ? -10 : NEEDLE.dry; nW.visible = !solo; back.material.uniforms.uHome.value = t ? 1 : 0;
      }
    },
  };
}
