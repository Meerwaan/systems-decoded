// DOSSIER 082 — THE PLACES: your living room, the neighbour's, the test's two corners, the corridor. docs/082-decors.md › salon.js
//   buildSalon() → { salon, voisin, labo, couloir, rig, A, update(p, time, px), light(stage, p, time) }    four groups, world.js shows one
//   reads   set lights lamp bench days burn · contour · door leave out
// THE LIGHTS: one rig for the whole film (KEY with the shadow, STAND, GA, GB), always there, moved and dosed by set in `light`:
// their number never changes (no shader is compiled again on a cut). feu.js adds its two.
// THE FLOORS (`sheen`): a varnished floor mirrors what burns or shines above it, worked out in a sheet laid over it: the fire is a
// column, the lamp a ball, seen by the reflected ray. The sun of `days` comes through the window's panes the same way. No extra pass.
import * as THREE from "three";
import { SET, ROOM, WINDOW, LAMP, LAB, HALL } from "./plan.js";
import { matte, put, box, cyl, tube, lamp, plaster, planks, shadeMat, halos, AMBER, canvasTex, rng, smooth, mix } from "./outils.js";
import { DESK_LAMP } from "./chaise.js";

const TAU = Math.PI * 2, WORLD_V = "varying vec3 vW; varying vec2 v; void main() { v = uv; vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }";
const NOISE = `float h2(vec2 p) { p = fract(p * vec2(0.1031, 0.1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); }
  float ns(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h2(i), h2(i + vec2(1.0, 0.0)), f.x), mix(h2(i + vec2(0.0, 1.0)), h2(i + vec2(1.0, 1.0)), f.x), f.y); }`;

/* ───────────────────────────────────────────── tools of this file */

/** What a place's floors reflect and receive. One object per place, its values set in update. */
const lightUniforms = () => ({
  uCol0: { value: new THREE.Vector4(0, 0, 40, 200) }, uCol1: { value: new THREE.Vector4(0, 0, 40, 200) }, uColC0: { value: new THREE.Color(0, 0, 0) }, uColC1: { value: new THREE.Color(0, 0, 0) }, // x, z, radius, height
  uBall: { value: new THREE.Vector4(0, 150, 0, 20) }, uBallC: { value: new THREE.Color(0, 0, 0) },
  uSun: { value: new THREE.Vector3(0, -0.6, 1) }, uSunC: { value: new THREE.Color(0, 0, 0) }, uWin: { value: new THREE.Vector4(WINDOW.x, WINDOW.y, WINDOW.w / 2, WINDOW.h / 2) }, uPool: { value: 0 },
});
/** Laid over a floor `mesh` (same geometry, same map): one thin additive sheet, premultiplied. Its own shader: inside a lit matter the compiler took 7 s. */
function sheen(mesh, U, gloss, wob = 0.05) {
  const m = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
    uniforms: { ...U, uMap: { value: mesh.material.map }, uRep: { value: mesh.material.map.repeat }, uGloss: { value: gloss }, uWob: { value: wob } },
    vertexShader: "uniform vec2 uRep; varying vec2 vU; varying vec3 vW; void main() { vU = uv * uRep; vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }",
    fragmentShader: `uniform sampler2D uMap; uniform vec4 uCol0, uCol1, uBall, uWin; uniform vec3 uColC0, uColC1, uBallC, uSun, uSunC; uniform float uGloss, uWob, uPool; varying vec2 vU; varying vec3 vW;
      float column(vec4 k, vec3 p, vec3 R, float a) { vec2 o = k.xy - p.xz; float t = max((o.x * R.x + o.y * R.z) / a, 0.0), h = min((p.y + R.y * t) / k.w, 3.0), w = k.z * (1.0 - 0.6 * min(h, 1.0)) + 6.0 + 0.1 * t; vec2 q = (R.xz * t - o) / w; return exp(-dot(q, q) - h * h * 1.6); }
      void main() { vec3 V = normalize(vW - cameraPosition), base = texture2D(uMap, vU).rgb, add = vec3(0.0); float lum = dot(base, vec3(0.4));
        vec3 R = reflect(V, normalize(vec3((lum - 0.1) * uWob, 1.0, (0.12 - lum) * uWob))); float fr = 0.05 + 0.95 * pow(clamp(1.0 + V.y, 0.0, 1.0), 4.0), a = max(dot(R.xz, R.xz), 1e-4);
        add = column(uCol0, vW, R, a) * uColC0 + column(uCol1, vW, R, a) * uColC1; float tb = max(dot(uBall.xyz - vW, R), 0.0), qb = length(vW + R * tb - uBall.xyz) / (uBall.w + 0.09 * tb); add += uBallC * exp(-qb * qb);
        vec3 c = add * fr * uGloss * (0.6 + 2.0 * lum);
        vec3 p = vW - uSun * ((vW.z + 149.0) / uSun.z); vec2 e = abs(p.xy - uWin.xy); float s = 2.0 + 0.012 * max(vW.z + 149.0, 0.0);
        float pane = (1.0 - smoothstep(uWin.z - s, uWin.z + s, e.x)) * (1.0 - smoothstep(uWin.w - s, uWin.w + s, e.y)) * smoothstep(2.0, 2.0 + 2.0 * s, e.x) * smoothstep(1.6, 1.6 + 2.0 * s, abs(p.y - 150.0));
        c += base * uSunC * pane; float r = length(vW.xz) / 210.0, dark = uPool * 0.98 * (1.0 - exp(-r * r * r));
        gl_FragColor = vec4(c * (1.0 - dark), dark); }`,
  });
  const o = new THREE.Mesh(mesh.geometry, m); o.position.copy(mesh.position); o.position.y += 0.12; o.renderOrder = 1; mesh.parent.add(o);
  return o;
}
/** Everything still in `g` that shares a matter becomes one mesh: a furnished room stays cheap to draw sixteen times. */
function bake(g) {
  g.updateMatrixWorld(true);
  const by = new Map(), back = g.matrixWorld.clone().invert(), drop = [];
  g.traverse((o) => { if (o.isMesh && !o.isInstancedMesh && o.material.isMeshStandardMaterial) { const k = o.material.uuid + o.castShadow; if (!by.has(k)) by.set(k, []); by.get(k).push(o); drop.push(o); } });
  const M = new THREE.Matrix4(), v = new THREE.Vector3(), N = new THREE.Matrix3();
  for (const list of by.values()) {
    const P = [], Q = [], T = [];
    for (const o of list) {
      const { position: ap, normal: an, uv: au } = o.geometry.attributes, idx = o.geometry.index, n = idx ? idx.count : ap.count; M.multiplyMatrices(back, o.matrixWorld); N.getNormalMatrix(M);
      for (let j = 0; j < n; j++) { const i = idx ? idx.getX(j) : j; v.fromBufferAttribute(ap, i).applyMatrix4(M); P.push(v.x, v.y, v.z); v.fromBufferAttribute(an, i).applyMatrix3(N).normalize(); Q.push(v.x, v.y, v.z); T.push(au ? au.getX(i) : 0, au ? au.getY(i) : 0); }
    }
    const q = new THREE.BufferGeometry(); q.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); q.setAttribute("normal", new THREE.Float32BufferAttribute(Q, 3)); q.setAttribute("uv", new THREE.Float32BufferAttribute(T, 2));
    const m = new THREE.Mesh(q, list[0].material); m.castShadow = list[0].castShadow; m.receiveShadow = true; g.add(m);
  }
  for (const o of drop) o.parent.remove(o);
  return g;
}
const quiet = (m) => { m.castShadow = false; return m; }; // a wall receives, it never casts
const wire = (to, mat, pts, r = 0.45) => put(to, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))), pts.length * 14, r, 8), mat);
/** A moulding: four thin bars, on a wall that faces +z. */
const mould = (to, mat, x, y, w, h, z) => { for (const q of [-1, 1]) { put(to, box(w + 1.6, 1.6, 1.4, 0.5), mat, x, y + (q * h) / 2, z); put(to, box(1.6, h, 1.4, 0.5), mat, x + (q * w) / 2, y, z); } };

/** Oak laid in a herringbone, seamless. */
const herringbone = (seed, tone) => canvasTex(1024, 1024, (g, w, h) => {
  const R = rng(seed), B = 64, L = 256; g.fillStyle = "#1a120a"; g.fillRect(0, 0, w, h);
  const plank = (x, y, a) => {
    const k = 0.82 + R() * 0.34, c = tone.map((t) => Math.round(t * k)).join(), lines = Array.from({ length: 16 }, () => [R(), R(), R()]);
    for (const dx of [-w, 0, w]) for (const dy of [-h, 0, h]) {
      g.save(); g.translate(x + dx, y + dy); if (a) { g.translate(B, 0); g.rotate(Math.PI / 2); } g.fillStyle = `rgb(${c})`; g.fillRect(1.5, 1.5, L - 3, B - 3);
      for (const q of lines) { g.strokeStyle = `rgba(20,10,4,${0.05 + q[1] * 0.12})`; g.lineWidth = 0.6 + q[2] * 2; g.beginPath(); g.moveTo(2, 4 + q[0] * (B - 8)); g.lineTo(L - 2, 4 + q[1] * (B - 8)); g.stroke(); }
      g.restore();
    }
  };
  // one step of the stair: a plank along x, a plank along y under its left end; two stairs side by side
  for (let i = 0; i < 16; i++) for (let j = 0; j < 2; j++) { const x = i * B + j * 512, y = i * B; plank(x % w, y % h, 0); plank(x % w, (y + B) % h, 1); }
}, { repeat: [1, 1] });
/** The neighbour's wallpaper: small sprigs in staggered rows, a stripe between. */
const wallpaper = (a, b) => canvasTex(256, 256, (g, w, h) => {
  g.fillStyle = a; g.fillRect(0, 0, w, h); g.strokeStyle = g.fillStyle = b; g.lineCap = "round";
  for (const [x, y] of [[64, 64], [192, 192]]) {
    g.lineWidth = 6; g.beginPath(); g.moveTo(x, y + 48); g.lineTo(x, y - 40); g.stroke();
    for (let k = 0; k < 4; k++) for (const s of [-1, 1]) { g.beginPath(); g.ellipse(x + s * 19, y + 26 - k * 20, 17 - k * 2, 7, -s * 0.6, 0, TAU); g.fill(); }
    g.beginPath(); g.arc(x, y - 48, 7, 0, TAU); g.fill();
  }
  g.globalAlpha = 0.5; for (const x of [0, 128]) g.fillRect(x - 2, 0, 4, h);
}, { repeat: [1, 1] });
const weave = (draw, size = 1024) => canvasTex(size, size, (g, w, h) => { draw(g, w, h); const R = rng(91); for (let i = 0; i < 26000; i++) { g.fillStyle = R() < 0.5 ? "rgba(10,7,4,0.10)" : "rgba(255,240,215,0.07)"; g.fillRect(R() * w, R() * h, 5, 2); } });
const roundRug = () => weave((g, w) => {
  const c = w / 2; for (const [r, k] of [[1, "#5d4c3a"], [0.95, "#b7a88c"], [0.88, "#7c5a3e"], [0.84, "#b7a88c"], [0.62, "#9d8a6c"], [0.6, "#b7a88c"], [0.3, "#7c5a3e"], [0.275, "#b7a88c"]]) { g.fillStyle = k; g.beginPath(); g.arc(c, c, c * r, 0, TAU); g.fill(); }
  g.fillStyle = "#6b4d36"; for (let i = 0; i < 40; i++) { g.save(); g.translate(c, c); g.rotate((i * TAU) / 40); g.beginPath(); g.moveTo(c * 0.8, 0); g.lineTo(c * 0.73, 16); g.lineTo(c * 0.66, 0); g.lineTo(c * 0.73, -16); g.fill(); g.restore(); }
});
const squareRug = () => weave((g, w) => {
  g.fillStyle = "#28373a"; g.fillRect(0, 0, w, w); g.strokeStyle = "#a9a48f"; g.lineWidth = 14; g.strokeRect(46, 46, w - 92, w - 92); g.lineWidth = 5; g.strokeRect(84, 84, w - 168, w - 168);
  for (let i = 0; i < 7; i++) for (let j = 0; j < 7; j++) { g.save(); g.translate(164 + i * 116, 164 + j * 116); g.rotate(Math.PI / 4); g.strokeRect(-26, -26, 52, 52); g.restore(); }
});
const plaidTex = () => canvasTex(128, 128, (c, w, h) => {
  c.fillStyle = "#8d3c22"; c.fillRect(0, 0, w, h); c.fillStyle = "rgba(233,228,216,0.75)"; for (const q of [18, 82]) { c.fillRect(q, 0, 9, h); c.fillRect(0, q, w, 9); }
  c.fillStyle = "rgba(20,14,10,0.45)"; for (const q of [40, 104]) { c.fillRect(q, 0, 16, h); c.fillRect(0, q, w, 16); }
});

/** An armchair, its back to −z. `leather`: rolled arms and buttons. */
function armchair(cloth, pad, wood, { leather = false, plaid = null } = {}) {
  const c = new THREE.Group();
  put(c, box(76, 17, 70, 6), cloth, 0, 22, 0); put(c, box(60, 15, 60, 6.5), pad, 0, 37, 5);
  if (leather) {
    put(c, box(80, 58, 17, 8), cloth, 0, 62, -30, -0.16); put(c, cyl(9.5, 82, 3, 40), cloth, 0, 90, -36, 0, 0, Math.PI / 2);
    for (const q of [-1, 1]) { put(c, box(12, 30, 70, 5), cloth, q * 37, 34, 2); put(c, cyl(9.5, 72, 3, 40), cloth, q * 39, 53, 2, Math.PI / 2); }
    for (let i = 0; i < 5; i++) for (let j = 0; j < 2; j++) put(c, new THREE.SphereGeometry(1.5, 12, 8), wood, -27 + i * 13.5 + (j ? 6.7 : 0), 56 + j * 15, -22 - j * 2.5);
  } else {
    put(c, box(78, 66, 19, 9), cloth, 0, 62, -30, -0.15); for (const q of [-1, 1]) { put(c, box(15, 32, 72, 7), cloth, q * 38, 40, 1); put(c, box(17, 34, 24, 8), cloth, q * 34, 78, -26, -0.15, -q * 0.4); }
  }
  for (const x of [-32, 32]) for (const z of [-29, 30]) put(c, cyl(1.7, 14, 0.3, 20, 2.6), wood, x, 7, z);
  if (plaid) { put(c, box(26, 2.4, 64, 1.1), plaid, 21, 46, 6); put(c, box(26, 46, 2.4, 1.1), plaid, 21, 70, -17, -0.15); put(c, box(26, 24, 2.2, 1), plaid, 21, 34, 38.5, 0.04); }
  return c;
}

/* ───────────────────────────────────────────── the living rooms */

const NIGHT = /* glsl */ `uniform float uDay, uFire; varying vec3 vW; varying vec2 v; ${NOISE}
  void main() { vec3 d = normalize(vW - cameraPosition); vec2 a = d.xy / max(abs(d.z), 0.15);
    float roof = 0.10 + 0.10 * h2(vec2(floor(a.x * 5.0 + 9.0), 3.0)), town = 1.0 - smoothstep(roof - 0.004, roof + 0.004, a.y - 0.02), snow = town * smoothstep(roof - 0.028, roof - 0.012, a.y - 0.02);
    vec3 night = mix(vec3(0.030, 0.037, 0.050), vec3(0.012, 0.016, 0.026), clamp(a.y * 2.0, 0.0, 1.0)); night = mix(night, vec3(0.013, 0.014, 0.017), town) + snow * vec3(0.05, 0.055, 0.062);
    vec2 g = a * vec2(17.0, 13.0), c = floor(g), f = fract(g) - 0.5; float lit = step(0.66, h2(c + 7.0)) * town * (1.0 - snow) * (1.0 - smoothstep(0.17, 0.23, abs(f.x))) * (1.0 - smoothstep(0.24, 0.30, abs(f.y))); night += lit * vec3(0.85, 0.46, 0.17) * (0.35 + 0.65 * h2(c));
    vec3 day = mix(vec3(0.80, 0.70, 0.56), vec3(0.50, 0.55, 0.58), clamp(a.y * 1.6, 0.0, 1.0)); day = mix(day, vec3(0.34, 0.32, 0.30), town * 0.8) + snow * 0.35;
    vec3 col = mix(night, day, uDay); float frost = (1.0 - smoothstep(0.0, 0.30, min(min(v.x, 1.0 - v.x) * 1.3, v.y))) * ns(v * vec2(30.0, 46.0)); col += frost * mix(vec3(0.05, 0.055, 0.06), vec3(0.25), uDay);
    float r = length((v - vec2(0.12, 0.34)) * vec2(1.0, 1.5)); col += uFire * vec3(1.0, 0.32, 0.08) * 0.42 * exp(-r * r * 5.0); gl_FragColor = vec4(col, 1.0); }`;

/** 081's living room, without its tree, finished. `v`: whose it is. The neighbour's is built mirrored (scale x −1). */
function room(v) {
  const g = new THREE.Group(), walls = new THREE.Group(), stuff = new THREE.Group(), U = lightUniforms(), WALL = ROOM.wall, CEIL = ROOM.ceil, SIDE = ROOM.side, LEFT = -265, his = v.his;
  g.add(walls, stuff);
  const wall = matte(0xffffff, { rough: 0.95, map: v.wallMap }), trim = matte(v.trim, { rough: 0.55 }), brass = matte(0xb0833c, { rough: 0.3, metal: 0.5, env: 1.4 }), dark = matte(0x3a2718, { rough: 0.5 });
  const oak = matte(0xffffff, { rough: his ? 0.42 : 0.36, map: v.floor }); oak.bumpMap = v.floor; oak.bumpScale = 1.4;
  quiet(put(g, new THREE.PlaneGeometry(1000, 1000).rotateX(-Math.PI / 2).rotateY(Math.PI / 2), oak, 0, 0, 180)); sheen(g.children[g.children.length - 1], U, 1.5, 0.9);
  // walls, their UVs in tiles of `tile` cm (the pattern keeps its size)
  wall.map.wrapS = wall.map.wrapT = THREE.RepeatWrapping;
  const face = (w, h, x, y, z, ry) => { const q = new THREE.PlaneGeometry(w, h), t = q.attributes.uv; for (let i = 0; i < t.count; i++) t.setXY(i, (t.getX(i) * w) / v.tile, (t.getY(i) * h) / v.tile); return quiet(put(walls, q, wall, x, y, z, 0, ry)); };
  face(SIDE - LEFT, CEIL, (SIDE + LEFT) / 2, CEIL / 2, WALL, 0); face(760, CEIL, SIDE, CEIL / 2, 180, -Math.PI / 2); face(760, CEIL, LEFT, CEIL / 2, 180, Math.PI / 2);
  quiet(put(walls, new THREE.PlaneGeometry(1000, 760).rotateX(Math.PI / 2), matte(0x9c9484, { rough: 1 }), 0, CEIL, 180));
  const W = SIDE - LEFT, X = (SIDE + LEFT) / 2;
  put(walls, box(W, 14, 2.6, 0.8), trim, X, 7, WALL + 1.3); put(walls, box(W, 2, 3.6, 0.8), trim, X, 14.4, WALL + 1.8); const crown = matte(his ? 0x8b8a7f : 0xa89e8c, { rough: 0.6 }); put(walls, box(W, 8, 9, 3), crown, X, CEIL - 4, WALL + 4.5); put(walls, box(W, 3, 5, 1.2), crown, X, CEIL - 13, WALL + 2.5);
  for (const q of [-1, 1]) { quiet(put(walls, box(2.6, 14, 740, 0.8), trim, q < 0 ? LEFT + 1.3 : SIDE - 1.3, 7, 220)); quiet(put(walls, box(8, 8, 740, 3), crown, q < 0 ? LEFT + 4 : SIDE - 4, CEIL - 4, 220)); }
  if (his) { // a painted wainscot, waist high
    const panel = matte(0xb9b6a6, { rough: 0.6 }); put(walls, box(W, 92, 1.6, 0.4), panel, X, 46, WALL + 0.9); put(walls, box(W, 4, 5, 1.4), trim, X, 94, WALL + 2.5);
    for (let x = LEFT + 34; x < SIDE; x += 50) if (Math.abs(x - WINDOW.x) > 52) mould(walls, trim, x, 53, 38, 58, WALL + 2);
    for (const q of [-1, 1]) { quiet(put(walls, box(1.6, 92, 740, 0.4), panel, q < 0 ? LEFT + 0.9 : SIDE - 0.9, 46, 220)); quiet(put(walls, box(5, 4, 740, 1.4), trim, q < 0 ? LEFT + 2.5 : SIDE - 2.5, 94, 220)); }
  } else { // tall mouldings painted with the wall
    const same = matte(v.mould, { rough: 0.8 }); put(walls, box(W, 3, 2.4, 0.8), same, X, 88, WALL + 1.2);
    for (const [x, w] of [[-212, 84], [-116, 84], [-24, 78], [200, 46]]) { mould(walls, same, x, 168, w, 134, WALL + 0.9); mould(walls, same, x, 51, w, 56, WALL + 0.9); }
  }
  // the window, its night (or its day), its curtains
  const glassMat = new THREE.ShaderMaterial({ uniforms: { uDay: { value: 0 }, uFire: { value: 0 } }, vertexShader: WORLD_V, fragmentShader: NIGHT });
  put(walls, new THREE.PlaneGeometry(96, 150), glassMat, 104, 138, WALL + 2);
  for (const [x, y, w, h, d] of [[104, 215, 112, 7, 8], [104, 61, 118, 5, 15], [52, 138, 7, 158, 8], [156, 138, 7, 158, 8], [104, 138, 6, 150, 6], [104, 150, 98, 3.2, 5], [80, 100, 2, 98, 4], [128, 100, 2, 98, 4]]) put(walls, box(w, h, d, 0.8), trim, x, y, WALL + d / 2);
  const fold = (w, h, s) => { const q = new THREE.PlaneGeometry(w, h, 110, 8), p = q.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i) / h + 0.5, k = 0.75 + 0.45 * (1 - y); p.setZ(i, k * (3.4 * Math.sin(x * 0.72 + s) + 1.7 * Math.sin(x * 0.29 + 1 + s))); p.setX(i, x * (1 + 0.12 * (1 - y))); } q.computeVertexNormals(); return q; };
  const drape = matte(v.drape, { rough: 0.95, double: true }); drape.emissive.setHex(0xffd9a8); drape.emissiveIntensity = 0;
  put(stuff, fold(46, 222, 0), drape, 38, 117, WALL + 15); put(stuff, fold(42, 222, 2), drape, 170, 117, WALL + 15); tube(stuff, brass, [8, 230, WALL + 15], [200, 230, WALL + 15], 1.3); for (const x of [8, 200]) put(stuff, new THREE.SphereGeometry(3.2, 24, 16), brass, x, 230, WALL + 15);
  for (let i = 0; i < 9; i++) put(stuff, box(8.4, 40, 11, 3.6), trim, 68 + i * 9, 33, WALL + 14); for (const y of [16, 50]) tube(stuff, trim, [64, y, WALL + 14], [144, y, WALL + 14], 1.6); // the radiator under it
  // the wall socket, and the garland's lead running to it
  const lead = matte(0x23301f, { rough: 0.6 }); put(stuff, box(9, 9, 1.4, 1.2), trim, 22, 27, WALL + 3); put(stuff, cyl(2.4, 3.4, 0.6, 24), lead, 22, 27, WALL + 5, Math.PI / 2);
  wire(stuff, lead, [[22, 27, WALL + 7], [23, 18, WALL + 12], [27, 2, WALL + 20], [44, 0.8, -96], [30, 0.8, -70], [40, 0.8, -52], [20, 2.4, -26]], 0.5);
  // a picture on the wall
  const art = canvasTex(360, 500, v.art);
  if (his) { put(stuff, box(74, 54, 3, 0.8), brass, -104, 168, WALL + 3); put(stuff, new THREE.PlaneGeometry(64, 44), matte(0xffffff, { map: art, rough: 0.7 }), -104, 168, WALL + 4.8); }
  else { put(stuff, box(48, 64, 3, 0.8), dark, -120, 172, WALL + 3); put(stuff, new THREE.PlaneGeometry(39, 54.5), matte(0xffffff, { map: art, rough: 0.8 }), -120, 172, WALL + 4.8); }
  // the armchair
  const cloth = matte(v.seat, { rough: his ? 0.42 : 0.98, env: his ? 0.9 : 0.5 }), pad = matte(v.pad, { rough: his ? 0.45 : 0.98 });
  const seat = armchair(cloth, pad, dark, his ? { leather: true } : { plaid: matte(0xffffff, { rough: 1, map: plaidTex() }) });
  seat.position.set(-112, 0, -58); seat.rotation.y = 0.55; stuff.add(seat); if (!his) put(seat, box(38, 34, 12, 5.5), matte(0xb9ab92, { rough: 0.98 }), -12, 60, -12, -0.35, 0.1, 0.12);
  // the lamp behind it: yours a cloth shade, his a paper globe
  put(stuff, cyl(13, 2.4, 0.6, 48), his ? dark : brass, LAMP[0], 1.2, LAMP[2]); tube(stuff, his ? dark : brass, [LAMP[0], 2, LAMP[2]], [LAMP[0], 136, LAMP[2]], 1.2);
  put(stuff, his ? new THREE.SphereGeometry(23, 48, 32).scale(1, 0.92, 1) : new THREE.CylinderGeometry(16, 26, 34, 72, 1, true), shadeMat(), LAMP[0], 150, LAMP[2]);
  const lit = halos([[LAMP[0], 148, LAMP[2] + 6, 190]], AMBER, 0.14); stuff.add(lit);
  // a low bookcase against the left of the wall
  const R = rng(his ? 5 : 41), books = [0x7a4a2c, 0x4a4238, 0xa9997c, 0x5d2c1c, 0x39444a, 0x8c7a56].map((h) => matte(h, { rough: 0.8 })); put(stuff, box(74, 3, 28, 0.6), dark, -212, 118, WALL + 15); put(stuff, box(74, 3, 28, 0.6), dark, -212, 6, WALL + 15);
  for (const x of [-248, -176]) put(stuff, box(3, 118, 28, 0.6), dark, x, 59, WALL + 15);
  for (let s = 0; s < 3; s++) { if (s) put(stuff, box(70, 2.4, 27, 0.4), dark, -212, 6 + s * 37, WALL + 15); let x = -244; while (x < -186) { const w = 2.4 + R() * 3.4, h = 20 + R() * 11; put(stuff, box(w, h, 18, 0.4), books[Math.floor(R() * 6)], x + w / 2, 8 + s * 37 + h / 2, WALL + 15); x += w + 0.25; } }
  // on the floor, near us
  if (his) {
    for (let i = 0; i < 4; i++) put(stuff, box(25 - i * 2, 3.4, 18 - i, 0.7), books[(i * 2 + 1) % 6], 74, 3 + i * 3.5, 92, 0, 0.3 + i * 0.22);
  } else { // slippers by the armchair, a book left open, a little wooden train
    const felt = matte(0x6f5a48, { rough: 1 }), wool = matte(0xcfc3ab, { rough: 1 }), paper = matte(0xd9cfb8, { rough: 0.9 }), wood = matte(0xb07a45, { rough: 0.55 }), red = matte(0x93341f, { rough: 0.45 });
    for (const [x, z, a] of [[-86, 62, 0.5], [-72, 70, 0.75]]) { const s = new THREE.Group(); s.position.set(x, 0, z); s.rotation.y = a; stuff.add(s); put(s, box(10, 2.4, 26, 1.1), felt, 0, 1.4, 0); put(s, new THREE.SphereGeometry(5.4, 32, 20, 0, TAU, 0, Math.PI / 2).scale(1, 1.05, 1.7), felt, 0, 2, 5); put(s, new THREE.TorusGeometry(4.3, 1.3, 12, 32).scale(1.05, 1, 1), wool, 0, 4, -1.4, 1.25); }
    for (const q of [-1, 1]) put(stuff, box(15, 1.8, 21, 0.6), paper, -96 + q * 7.4, 1.6, 112, 0, 0.9, q * 0.09); put(stuff, box(32, 0.7, 23, 0.3), red, -96, 0.4, 112, 0, 0.9);
    const train = new THREE.Group(); train.position.set(30, 0, 116); train.rotation.y = -0.5; stuff.add(train);
    for (let i = 0; i < 3; i++) {
      put(train, box(15, 3, 8, 0.8), i ? wood : red, i * 18, 4.2, 0); for (const x of [-4.6, 4.6]) for (const z of [-4.6, 4.6]) put(train, cyl(2.4, 1.4, 0.3, 28), dark, i * 18 + x, 2.6, z, Math.PI / 2);
      if (i) { put(train, box(13, 4.6, 6.6, 0.8), i === 1 ? red : wood, i * 18, 8, 0); tube(train, brass, [i * 18 - 11, 4, 0], [i * 18 - 7, 4, 0], 0.4); }
    }
    put(train, cyl(3.4, 9, 0.6, 36), wood, -1.5, 8.6, 0, 0, 0, Math.PI / 2); put(train, box(5, 9.5, 7.4, 0.8), red, 5, 10, 0); put(train, cyl(1.1, 4, 0.3, 24, 1.7), dark, -3.6, 13.2, 0);
  }
  // the rug the tree stands on
  const rug = matte(0xffffff, { rough: 1, map: his ? squareRug() : roundRug() }), lay = new THREE.Group(); g.add(lay);
  if (his) { put(stuff, box(214, 1.1, 176, 0.4), matte(0x28373a, { rough: 1 }), 0, 0.55, 14); put(lay, new THREE.PlaneGeometry(214, 176).rotateX(-Math.PI / 2), rug, 0, 1.25, 14); }
  else { put(stuff, cyl(94, 1.2, 0.5, 120), matte(0x5d4c3a, { rough: 1 }), 0, 0.6, 6); put(lay, new THREE.CircleGeometry(93.4, 120).rotateX(-Math.PI / 2), rug, 0, 1.35, 6); }
  sheen(lay.children[0], U, 0);
  bake(walls); bake(stuff); stuff.add(lay);
  if (his) { // a paper star hung in his window, lit
    const star = new THREE.Group(), o = new THREE.Object3D(), d = new THREE.Vector3(), m = new THREE.InstancedMesh(new THREE.ConeGeometry(3.4, 15, 4).translate(0, 9, 0), matte(0xd9c19a, { rough: 0.9 }), 18); m.material.emissive.setHex(0xff9a3c); m.material.emissiveIntensity = 0.75;
    for (let i = 0; i < 18; i++) { const y = 1 - (2 * i + 1) / 18, a = i * 2.39996, r = Math.sqrt(1 - y * y); o.quaternion.setFromUnitVectors(o.up, d.set(r * Math.cos(a), y, r * Math.sin(a))); o.updateMatrix(); m.setMatrixAt(i, o.matrix); }
    star.add(m, halos([[0, 0, 4, 90]], AMBER, 0.1)); star.position.set(84, 176, WALL + 24); tube(star, dark, [0, 12, 0], [0, 54, -6], 0.3); stuff.add(star);
  }
  return { g, U, walls, stuff, lit, drape, glassMat };
}

/* ───────────────────────────────────────────── the test */

const slabTex = () => canvasTex(1024, 1024, (c, w, h) => {
  const R = rng(12); c.fillStyle = "#6b6a66"; c.fillRect(0, 0, w, h);
  for (let i = 0; i < 260; i++) { const x = R() * w, y = R() * h, r = 20 + R() * 120, k = R() < 0.5 ? "255,246,230" : "8,8,8", s = c.createRadialGradient(x, y, 0, x, y, r); s.addColorStop(0, `rgba(${k},0.07)`); s.addColorStop(1, `rgba(${k},0)`); c.fillStyle = s; c.fillRect(0, 0, w, h); }
  for (let i = 0; i < 5000; i++) { c.fillStyle = R() < 0.6 ? "rgba(10,10,10,0.16)" : "rgba(255,250,235,0.12)"; c.fillRect(R() * w, R() * h, 2 + R() * 2, 2); }
  c.fillStyle = "rgba(10,10,10,0.6)"; c.fillRect(0, 0, w, 5); c.fillRect(0, 0, 5, h);
}, { repeat: [5, 5] });

/** Two identical corners, a wall between them, open to a dark hall. Signs of measurement, no name. */
function testBay() {
  const g = new THREE.Group(), S = new THREE.Group(), U = lightUniforms(), W = LAB.half, H = LAB.h, Z = LAB.wall, F = LAB.front, D = F - Z, zm = (F + Z) / 2; g.add(S);
  const white = matte(0xffffff, { rough: 0.95, map: plaster(5, [148, 140, 125]) }), board = matte(0x8f877a, { rough: 0.95 }), stud = matte(0x8a653f, { rough: 0.75 }), steel = matte(0x747b7d, { rough: 0.42, metal: 0.45, env: 1.1 }), dim = matte(0x2b3032, { rough: 0.55, metal: 0.3 }), trim = matte(0xb7ae9c, { rough: 0.6 }), rubber = matte(0x15181a, { rough: 0.7 }), dark = matte(0x3a2718, { rough: 0.5 });
  quiet(put(g, new THREE.PlaneGeometry(1500, 1500).rotateX(-Math.PI / 2), matte(0xffffff, { rough: 0.5, map: slabTex() }), 0, -5, 250)); sheen(g.children[g.children.length - 1], U, 0.5, 0.25);
  quiet(put(g, new THREE.PlaneGeometry(D, W * 2).rotateX(-Math.PI / 2).rotateY(Math.PI / 2), matte(0xffffff, { rough: 0.4, map: planks(33, 8, [128, 84, 50], [D / 260, (W * 2) / 96]) }), 0, 0, zm)); sheen(g.children[g.children.length - 1], U, 0.8, 0.5);
  put(S, box(W * 2 + 12, 4.8, 2, 0.3), stud, 0, -2.5, F); // the raised floor's edge
  const art = canvasTex(200, 260, (c, w, h) => { c.fillStyle = "#b9ae98"; c.fillRect(0, 0, w, h); c.fillStyle = "#5d5345"; c.beginPath(); c.arc(100, 118, 52, 0, TAU); c.fill(); }), print = matte(0xffffff, { map: art }), cloth = matte(0x77706a, { rough: 0.98 }), pad = matte(0x8d857b, { rough: 0.98 }), hoodM = matte(0x4f5658, { rough: 0.5, metal: 0.4, double: true });
  for (const q of [-1, 1]) {
    quiet(put(S, new THREE.PlaneGeometry(W, H), white, (q * W) / 2, H / 2, Z)); put(S, box(W, 12, 2.4, 0.6), trim, (q * W) / 2, 6, Z + 1.3); put(S, box(W, 5, 4, 1), trim, (q * W) / 2, H - 2.5, Z + 2);
    quiet(put(S, new THREE.PlaneGeometry(D, H), white, q * W, H / 2, zm, 0, (-q * Math.PI) / 2)); put(S, box(9, H, 1.6, 0.3), board, q * (W + 5), H / 2, F); put(S, box(4.4, H, 3, 0.3), stud, q * (W + 5), H / 2, F + 1);
    const c = armchair(cloth, pad, dark); c.position.set(q * 72 + 50, 0, -72); c.rotation.y = -0.5; c.scale.setScalar(0.74); S.add(c); // the same armchair, the same side
    put(S, box(30, 40, 2.4, 0.6), dark, q * 72 - 46, 158, Z + 2); put(S, new THREE.PlaneGeometry(24, 34), print, q * 72 - 46, 158, Z + 3.4);
    // two poles of sensors, on the outer side, looking at the tree
    for (const z of [F - 14, -84]) {
      put(S, cyl(7, 1.6, 0.4, 32), dim, q * (W - 9), 0.8, z); tube(S, steel, [q * (W - 9), 1, z], [q * (W - 9), H - 24, z], 0.9);
      for (let y = 34; y < H - 26; y += 34) { put(S, box(9, 3, 3, 0.6), dim, q * (W - 13), y, z); put(S, cyl(1.7, 2.6, 0.3, 20), steel, q * (W - 18), y, z, 0, 0, Math.PI / 2); }
    }
    wire(S, rubber, [[q * (W - 9), 3, F - 14], [q * (W - 14), -3, F + 14], [q * (W - 46), -4, F + 46], [q * 62, -4, F + 40], [q * 34, -4, F + 74], [q * 14, -4, F + 60]], 1);
    // the hood: a steel lip, its sloping sides, the duct
    const x = q * (W / 2 + 1), y = H + 30;
    for (const [w, h, d, X, Zz] of [[W - 4, 15, 3, 0, F + 14], [W - 4, 15, 3, 0, Z + 4], [3, 15, D + 10, -W / 2 + 2, zm + 7], [3, 15, D + 10, W / 2 - 2, zm + 7]]) quiet(put(S, box(w, h, d, 0.8), steel, x + X, y, Zz));
    quiet(put(S, new THREE.CylinderGeometry(30, 104, 74, 4, 1, true).rotateY(Math.PI / 4), hoodM, x, y + 44, zm + 7)); quiet(put(S, cyl(21, 130, 0.6, 48), dim, x, y + 140, zm + 7));
    for (const s of [-1, 1]) quiet(tube(S, dim, [x + s * (W / 2 - 5), H, F + 2], [x + s * (W / 2 - 5), y, F + 12], 1.2));
  }
  // the wall between them: two boards on a wooden frame, its raw edge toward us
  for (const q of [-1, 1]) quiet(put(S, new THREE.PlaneGeometry(D, H), white, q * 3, H / 2, zm, 0, (q * Math.PI) / 2));
  put(S, box(4.2, H, 2, 0.2), stud, 0, H / 2, F - 0.4); for (const q of [-1, 1]) put(S, box(1.3, H, 1.6, 0.2), board, q * 2.6, H / 2, F); put(S, box(W * 2 + 14, 4, 4, 0.4), stud, 0, H + 2, F - 1);
  // the flux gauge on its tripod, between the two, and tape on the slab
  const gz = F + 44; for (let i = 0; i < 3; i++) { const a = i * 2.0944 + 0.5; tube(S, dim, [0, 40, gz], [Math.sin(a) * 19, -4, gz + Math.cos(a) * 19], 0.9); } tube(S, steel, [0, 38, gz], [0, 56, gz], 1); put(S, box(16, 2, 4, 0.5), dim, 0, 55, gz);
  for (const q of [-1, 1]) { put(S, cyl(3.4, 8, 0.6, 32), steel, q * 6, 58, gz - 2, Math.PI / 2, 0, q * 0.45); put(S, cyl(2.3, 1, 0.2, 28), rubber, q * 7.6, 58, gz - 5.8, Math.PI / 2, 0, q * 0.45); }
  const tape = matte(0xb9b19d, { rough: 0.9 }); for (const q of [-1, 1]) { put(S, box(46, 0.3, 4, 0.1), tape, q * (W - 24), -4.8, F + 128); put(S, box(4, 0.3, 46, 0.1), tape, q * W, -4.8, F + 107); }
  // the two glows of « lequel ? »: warm behind the dry one, quiet green behind the other, dark at the edges
  const glowMat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uK: { value: 0 } }, vertexShader: "varying vec3 p; void main() { p = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
    fragmentShader: "uniform float uK; varying vec3 p; void main() { float r = length(vec2((abs(p.x) - 74.0) / 74.0, (p.y + 22.0) / 104.0)); vec3 c = p.x < 0.0 ? mix(vec3(0.95, 0.20, 0.05), vec3(1.0, 0.42, 0.14), exp(-r * r * 2.0)) : mix(vec3(0.08, 0.30, 0.19), vec3(0.26, 0.60, 0.42), exp(-r * r * 2.0)); gl_FragColor = vec4(c * (0.015 + 1.0 * exp(-r * r * 1.7)), uK); }" });
  const back = new THREE.Mesh(new THREE.PlaneGeometry(W * 2, H), glowMat); back.position.set(0, H / 2, Z + 5.5); g.add(back);
  bake(S);
  return { g, glowMat, U };
}

/* ───────────────────────────────────────────── the corridor */

/** Somebody seen from behind, whole, dressed for the cold: `h` cm, a coat to `hem`, `head`: "short" | "long" | "beanie" | "hood". */
function walker({ h, coat, legs, hair, head, hem = 74, wide = 1, hold = 0, reach = null }) {
  const g = new THREE.Group(), s = h / 176, body = new THREE.Group(), cloth = matte(coat, { rough: 0.95 }), trous = matte(legs, { rough: 0.95 }), boot = matte(0x17130f, { rough: 0.6 }), hairM = matte(hair, { rough: 0.9 }), skin = matte(0x9a7a62, { rough: 0.8 });
  g.scale.setScalar(s); g.add(body);
  const prof = [[0.1, hem + 1], [19.5, hem], [20.4, hem + 2], [18.6, 92], [16.8, 106], [18.4, 120], [20.6, 133], [20.4, 140], [17.6, 146], [11.5, 150], [7.4, 152.5], [6.6, 156], [0.1, 157]].map(([r, y]) => new THREE.Vector2(r * (y > 125 ? 1 : wide), y));
  const torso = new THREE.LatheGeometry(new THREE.SplineCurve(prof).getPoints(60), 48); torso.scale(1, 1, 0.62); torso.computeVertexNormals(); put(body, torso, cloth);
  const skull = new THREE.SphereGeometry(1, 36, 28), ball = (m, x, y, z, a, b, c) => put(body, skull, m, x, y, z).scale.set(a, b, c);
  put(body, cyl(5.2, 9, 1, 28), skin, 0, 153, -1); ball(skin, 0, 164.5, 0.5, 7.4, 10.6, 9.2);
  if (head === "hood") { ball(cloth, 0, 164, 1.5, 10.4, 13.2, 11.6); put(body, new THREE.TorusGeometry(9, 3.4, 14, 36).rotateX(Math.PI / 2).scale(1.15, 0.9, 0.85), cloth, 0, 152, 1); }
  else {
    put(body, new THREE.TorusGeometry(7.4, 2.7, 14, 36).rotateX(Math.PI / 2).scale(1.1, 1.1, 0.95), matte(0x6d5f4c, { rough: 1 }), 0, 152.5, 0);
    if (head === "beanie") { ball(matte(0x8a3a24, { rough: 1 }), 0, 168, 0.6, 8.6, 9.2, 10); ball(matte(0xcfc3ab, { rough: 1 }), 0, 179, 0.6, 3.4, 3.4, 3.4); }
    else { ball(hairM, 0, 166.6, 1.2, 8.3, 10.2, 10); if (head === "long") put(body, box(15, 25, 8.5, 4), hairM, 0, 154, 5.6, 0.06); }
  }
  // legs from the hip, two bones each; arms from the shoulder, bent at the elbow
  const leg = (q) => {
    const hip = new THREE.Group(), knee = new THREE.Group(); hip.position.set(q * 8.4, 90, 0); knee.position.y = -42; hip.add(knee); g.add(hip);
    put(hip, new THREE.CylinderGeometry(8.4, 6.3, 44, 28), trous, 0, -21, 0); put(hip, new THREE.SphereGeometry(6.3, 24, 16), trous, 0, -42, 0); put(knee, new THREE.CylinderGeometry(6.4, 5.2, 38, 28), trous, 0, -19, 0); put(knee, cyl(5.8, 13, 1.4, 28), boot, 0, -38, 0); put(knee, box(9.2, 6.4, 26, 2.8), boot, 0, -44.6, -5);
    return [hip, knee];
  };
  const arm = (q) => {
    const sh = new THREE.Group(), el = new THREE.Group(); sh.position.set(q * 19.4, 141, 0); sh.rotation.z = q * 0.14; el.position.y = -27; sh.add(el); body.add(sh);
    put(sh, new THREE.CapsuleGeometry(5.9, 22, 10, 24), cloth, 0, -12.5, 0); put(el, new THREE.CapsuleGeometry(5, 19, 10, 24), cloth, 0, -10.5, 0); put(el, box(6.4, 11, 7.6, 3), skin, 0, -26.5, -0.5);
    return [sh, el];
  };
  return { g, body, L: [leg(-1), leg(1)], A: [arm(-1), arm(1)], hold, reach, stride: 142 * s };
}
/** One instant of a walk toward −z, `x` cm from the start: the feet follow the ground covered. */
function stepWalker(w, x, ph) {
  const f = (x / w.stride) * TAU + ph;
  for (let i = 0; i < 2; i++) {
    const a = f + i * Math.PI, hip = w.L[i][0], knee = w.L[i][1], sh = w.A[i][0], el = w.A[i][1];
    hip.rotation.x = 0.44 * Math.sin(a) + 0.04; knee.rotation.x = -0.12 - 0.85 * Math.pow(Math.max(0, Math.cos(a)), 1.6);
    if (w.hold === (i ? 1 : -1)) { sh.rotation.set(w.reach[0] + 0.04 * Math.sin(f * 2), 0, w.reach[1]); el.rotation.x = 0.06; } else { sh.rotation.x = -0.34 * Math.sin(a); el.rotation.x = 0.3 + 0.16 * Math.sin(a + 0.6); }
  }
  w.body.position.y = 1.4 * Math.cos(f * 2) - 1.5; w.body.rotation.set(-0.05, 0.05 * Math.sin(f), 0.018 * Math.sin(f));
}

const runnerTex = () => {
  const t = weave((c, w) => { c.fillStyle = "#5a2a1b"; c.fillRect(0, 0, w, w); c.fillStyle = "#b19c78"; for (const x of [60, w - 84]) c.fillRect(x, 0, 24, w); c.strokeStyle = "#b19c78"; c.lineWidth = 12; for (let i = 0; i < 4; i++) { c.save(); c.translate(w / 2, (w * (i + 0.5)) / 4); c.scale(2, 0.55); c.rotate(Math.PI / 4); c.strokeRect(-70, -70, 140, 140); c.restore(); } });
  t.wrapT = THREE.RepeatWrapping; t.repeat.set(1, 4); return t;
};

/** Seen toward the front door: the living room's door on the left, the night at the end. */
function hall() {
  const g = new THREE.Group(), S = new THREE.Group(), U = lightUniforms(), [x0, x1] = HALL.x, E = HALL.end, L = -E + 160, zm = (E + 160) / 2, [dz0, dz1] = HALL.door.z, W = x1 - x0, xm = (x0 + x1) / 2, C = HALL.ceil; g.add(S);
  const wall = matte(0xffffff, { rough: 0.95, map: plaster(8, [150, 132, 108]) }), low = matte(0x8d8371, { rough: 0.7 }), trim = matte(0xcbc1ae, { rough: 0.6 }), door = matte(0xcdc3b0, { rough: 0.5 }), brass = matte(0xb0833c, { rough: 0.3, metal: 0.5 }), dark = matte(0x3a2718, { rough: 0.5 });
  quiet(put(g, new THREE.PlaneGeometry(L, W).rotateX(-Math.PI / 2).rotateY(Math.PI / 2), matte(0xffffff, { rough: 0.42, map: planks(12, 8, [122, 80, 48], [L / 260, W / 96]) }), xm, 0, zm)); sheen(g.children[g.children.length - 1], U, 0.6, 0.4);
  quiet(put(S, new THREE.PlaneGeometry(66, 440).rotateX(-Math.PI / 2), matte(0xffffff, { rough: 1, map: runnerTex() }), 5, 0.8, -190));
  quiet(put(S, new THREE.PlaneGeometry(L, C), wall, x1, C / 2, zm, 0, -Math.PI / 2)); quiet(put(S, new THREE.PlaneGeometry(W, L).rotateX(Math.PI / 2), matte(0x9c9484, { rough: 1 }), xm, C, zm));
  const left = (a, b, y0, y1) => quiet(put(S, new THREE.PlaneGeometry(b - a, y1 - y0), wall, x0, (y0 + y1) / 2, (a + b) / 2, 0, Math.PI / 2));
  left(E, dz0, 0, C); left(dz1, 160, 0, C); left(dz0, dz1, HALL.door.h, C);
  for (const [x, q] of [[x0, 1], [x1, -1]]) {
    for (const [a, b] of q > 0 ? [[E, dz0 - 5], [dz1 + 5, 160]] : [[E, 160]]) { put(S, box(1.4, 92, b - a, 0.3), low, x + q * 0.8, 46, (a + b) / 2); put(S, box(4, 3.4, b - a, 1.2), trim, x + q * 2, 93, (a + b) / 2); put(S, box(2.6, 13, b - a, 0.8), trim, x + q * 2, 6.5, (a + b) / 2); }
    put(S, box(7, 7, L, 2.4), trim, x + q * 3.5, C - 3.5, zm);
  }
  // the room behind the door: the fire's light, and nothing of what burns
  const fire = new THREE.ShaderMaterial({ uniforms: { uT: { value: 0 } }, vertexShader: WORLD_V, fragmentShader: `uniform float uT; varying vec3 vW; varying vec2 v; ${NOISE} void main() { float n = ns(vec2(v.x * 5.0, v.y * 3.0 - uT * 1.5)) * 0.6 + ns(vec2(v.x * 11.0 + 4.0, v.y * 6.0 - uT * 2.4)) * 0.4, h = clamp(1.2 - clamp(vW.y, 0.0, 400.0) / 230.0 + (n - 0.5) * 0.7, 0.0, 1.0); vec3 c = mix(vec3(0.16, 0.035, 0.008), vec3(1.0, 0.24, 0.045), smoothstep(0.15, 0.6, h)); c = mix(c, vec3(1.25, 0.66, 0.24), smoothstep(0.62, 1.0, h) * (0.4 + 0.6 * n)); gl_FragColor = vec4(c, 1.0); }` });
  put(g, new THREE.PlaneGeometry(420, 460), fire, x0 - 110, 200, -70, 0, Math.PI / 2); put(g, new THREE.PlaneGeometry(112, 420).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ vertexShader: "varying vec2 v; void main() { v = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }", fragmentShader: "varying vec2 v; void main() { float j = smoothstep(0.0, 0.03, abs(fract(v.x * 9.0) - 0.5)); gl_FragColor = vec4(mix(vec3(0.42, 0.12, 0.03), vec3(1.0, 0.36, 0.10), 1.0 - v.x) * (0.75 + 0.25 * j), 1.0); }" }), x0 - 57, -0.6, -70);
  const leaf = new THREE.Group(), DW = dz1 - dz0 - 1; leaf.position.set(x0, 0, dz0); g.add(leaf); put(leaf, box(4, HALL.door.h - 2.4, DW, 0.5), door, 0, HALL.door.h / 2 + 1.4, DW / 2 + 0.5);
  for (const [y, h] of [[50, 72], [148, 92]]) for (const q of [-1, 1]) { put(leaf, box(1.2, 1.6, DW - 22, 0.4), trim, 2.3, y + (q * h) / 2, DW / 2); put(leaf, box(1.2, h, 1.6, 0.4), trim, 2.3, y, DW / 2 + (q * (DW - 22)) / 2); }
  put(leaf, cyl(1.1, 11, 0.4, 20), brass, 6, 102, DW - 11, Math.PI / 2); put(leaf, cyl(1, 5, 0.2, 20), brass, 4, 102, DW - 7, 0, 0, Math.PI / 2); put(leaf, box(0.8, 18, 4.4, 0.3), brass, 2.4, 99, DW - 7);
  for (const z of [dz0 - 3, dz1 + 3]) put(S, box(4.5, HALL.door.h + 7, 8, 1), trim, x0 + 1.6, HALL.door.h / 2 + 3, z); put(S, box(4.5, 8, dz1 - dz0 + 14, 1), trim, x0 + 1.6, HALL.door.h + 4, (dz0 + dz1) / 2);
  const under = new THREE.Mesh(new THREE.PlaneGeometry(90, DW + 60).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uK: { value: 1 }, uT: { value: 0 } }, vertexShader: "varying vec2 v; void main() { v = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
    fragmentShader: `uniform float uK, uT; varying vec2 v; ${NOISE} void main() { float w = 0.30 + 0.16 * v.x, e = 1.0 - smoothstep(w - 0.03 - 0.22 * v.x, w + 0.02 + 0.10 * v.x, abs(v.y - 0.5)), n = 0.7 + 0.5 * ns(vec2(v.y * 9.0, uT * 2.2)); gl_FragColor = vec4((vec3(1.0, 0.30, 0.07) * exp(-v.x * 5.0) + vec3(0.6, 0.30, 0.09) * exp(-v.x * 40.0)) * uK * e * n * (1.0 - v.x), 1.0); }` })); under.position.set(x0 + 45.5, 1.1, (dz0 + dz1) / 2); g.add(under);
  // smoke, thin and grey, along the ceiling
  const smokes = []; for (let i = 0; i < 4; i++) {
    const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { uT: { value: 0 }, uK: { value: 0 }, uS: { value: i * 7.3 } }, vertexShader: WORLD_V,
      fragmentShader: `uniform float uT, uK, uS; varying vec3 vW; varying vec2 v; ${NOISE} void main() { vec2 p = vec2(vW.x * 0.02 - uT * 0.22, vW.z * 0.014 + uT * 0.16) + uS; float n = ns(p) * 0.6 + ns(p * 2.3 + uT * 0.1) * 0.4, q = (vW.z + 70.0) / 190.0, o = (vW.z + 50.0) / 70.0, a = smoothstep(0.30, 0.8, n) * exp(-q * q) * uK; vec3 c = mix(vec3(0.20, 0.19, 0.18), vec3(0.75, 0.30, 0.12), exp(-(vW.x + 58.0) * 0.045) * exp(-o * o)); gl_FragColor = vec4(c, clamp(a, 0.0, 1.0) * 0.5); }` });
    const q = new THREE.Mesh(new THREE.PlaneGeometry(W - 2, L - 20).rotateX(Math.PI / 2), m); q.position.set(xm, C - 9 - i * 7, zm); q.renderOrder = 6 - i; g.add(q); smokes.push(m);
  }
  // on the walls: a sconce, frames, coats left on their hooks, shoes under them
  const sconce = [x0 + 13, 164, -262]; put(S, cyl(5, 2, 0.5, 32), brass, x0 + 1.4, 156, sconce[2], 0, 0, Math.PI / 2); tube(S, brass, [x0 + 2, 156, sconce[2]], [x0 + 13, 154, sconce[2]], 0.9); put(g, new THREE.CylinderGeometry(7, 11.5, 17, 48, 1, true), shadeMat(), ...sconce); g.add(halos([[sconce[0] + 2, 163, sconce[2] + 3, 110]], AMBER, 0.2));
  const paper = matte(0xb7aa91, { rough: 0.8 }), ink = matte(0x5c5142, { rough: 0.8 });
  for (const [z, w, h, y] of [[-150, 34, 44, 160], [-200, 26, 34, 156], [-330, 40, 30, 158]]) { put(S, box(2.4, h, w, 0.6), dark, x0 + 1.6, y, z); put(S, new THREE.PlaneGeometry(w - 7, h - 7), paper, x0 + 2.95, y, z, 0, Math.PI / 2); put(S, new THREE.PlaneGeometry(w * 0.4, h * 0.34), ink, x0 + 3.15, y - 2, z, 0, Math.PI / 2); }
  put(S, box(2.6, 9, 120, 0.7), dark, x1 - 1.6, 168, -330); [0x5a4430, 0x3b4246, 0x7c6a4e].forEach((c, i) => { const z = -290 - i * 40, m = matte(c, { rough: 1 }); tube(S, brass, [x1 - 2, 168, z], [x1 - 9, 170, z], 0.8); put(S, box(13, 82, 30, 6), m, x1 - 9, 122, z); put(S, box(11, 64, 10, 5), m, x1 - 9, 122, z + 18, 0.06); });
  for (let i = 0; i < 4; i++) for (const q of [-1, 1]) { put(S, box(22, 5, 8, 2.2), dark, x0 + 15, 3.4, -286 - i * 28 + q * 5); put(S, box(11, 9, 8, 3), dark, x0 + 10, 7, -286 - i * 28 + q * 5); }
  // the end wall and the front door, open against the wall
  const [ex0, ex1] = HALL.exit.x, eh = HALL.exit.h, end = (a, b, y0, y1) => quiet(put(S, new THREE.PlaneGeometry(b - a, y1 - y0), wall, (a + b) / 2, (y0 + y1) / 2, E));
  end(x0, ex0, 0, C); end(ex1, x1, 0, C); end(ex0, ex1, eh, C); for (const x of [ex0 - 3, ex1 + 3]) put(S, box(8, eh + 7, 5, 1), trim, x, eh / 2 + 3, E + 2); put(S, box(ex1 - ex0 + 14, 8, 5, 1), trim, 5, eh + 4, E + 2); for (const x of [ex0 + 0.5, ex1 - 0.5]) put(S, box(1, eh, 22, 0.2), trim, x, eh / 2, E - 11); put(S, box(ex1 - ex0, 2.4, 24, 0.5), dark, 5, 0.6, E - 10);
  const paint = matte(0x2f3d38, { rough: 0.5 }), panel = matte(0x3b4c46, { rough: 0.5 }), front = new THREE.Group(); front.position.set(ex1 + 4, 0, E + 5); front.rotation.y = 0.1; S.add(front); put(front, box(4.5, eh - 2, 84, 0.6), paint, 0, eh / 2 + 1, 42); for (const y of [54, 150]) put(front, box(1.4, 76, 58, 0.5), panel, -2.4, y, 42); put(front, new THREE.SphereGeometry(3, 24, 16), brass, -6, 102, 77);
  // a bough of fir over it, with its little bulbs
  const R = rng(77), n = 900, needles = new THREE.InstancedMesh(new THREE.ConeGeometry(0.42, 8.5, 4).translate(0, 4, 0), matte(0x2c4028, { rough: 1 }), n), o = new THREE.Object3D(), bulbs = [], arc = (u) => [mix(ex0 - 8, ex1 + 8, u), eh + 8 - 9 * Math.sin(u * TAU * 1.5) ** 2, E + 8];
  for (let i = 0; i < n; i++) { o.position.set(...arc(R())); o.rotation.set(R() * TAU, R() * TAU, R() * TAU); o.updateMatrix(); needles.setMatrixAt(i, o.matrix); } g.add(needles); for (let i = 0; i < 13; i++) { const p = arc((i + 0.5) / 13); bulbs.push([p[0], p[1] - 2 + 4 * R(), p[2] + 6, 13]); } g.add(halos(bulbs, AMBER, 0.75));
  /* ── outside: the porch, the snow, the street ── */
  const sky = new THREE.ShaderMaterial({ uniforms: { uK: { value: 1 } }, vertexShader: "varying vec3 p; void main() { p = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }", fragmentShader: "uniform float uK; varying vec3 p; void main() { float y = clamp((p.y + 60.0) / 700.0, 0.0, 1.0); vec3 c = mix(vec3(0.105, 0.112, 0.118), vec3(0.016, 0.022, 0.031), pow(y, 0.55)); float r = length((p.xy - vec2(60.0, 140.0)) / vec2(300.0, 260.0)); c += uK * vec3(0.80, 0.62, 0.40) * exp(-r * r * 2.0); gl_FragColor = vec4(c, 1.0); }" });
  put(g, new THREE.PlaneGeometry(2600, 1500), sky, 0, 200, -1700);
  const snowM = matte(0xb9bfc2, { rough: 0.95 }), sg = new THREE.PlaneGeometry(1600, 1150, 90, 70).rotateX(-Math.PI / 2), sp = sg.attributes.position; for (let i = 0; i < sp.count; i++) { const x = sp.getX(i), z = sp.getZ(i); sp.setY(i, smooth(46, 120, Math.abs(x - 5)) * (9 + 5 * Math.sin(x * 0.021 + z * 0.013) + 3 * Math.sin(x * 0.05 - z * 0.041))); } sg.computeVertexNormals(); quiet(put(S, sg, snowM, 0, -7, E - 22 - 575));
  put(S, box(190, 6, 190, 1), matte(0x6b665d, { rough: 0.9 }), 5, -3.4, E - 118); quiet(put(S, new THREE.PlaneGeometry(188, 188).rotateX(-Math.PI / 2), matte(0x9ea3a4, { rough: 1 }), 5, 0.1, E - 118));
  const far = matte(0x1b1e20, { rough: 1 }), white = matte(0x8f9699, { rough: 1 }), pane = new THREE.MeshBasicMaterial({ color: new THREE.Color(0xffa850).multiplyScalar(0.8) });
  for (const [x, z, w, h] of [[-330, -1420, 260, 230], [20, -1560, 230, 200], [330, -1380, 250, 250]]) { quiet(put(S, new THREE.BoxGeometry(w, h, 120), far, x, h / 2 - 10, z)); quiet(put(S, new THREE.CylinderGeometry(1, w * 0.62, 90, 4).rotateY(Math.PI / 4).scale(1, 1, 0.6), white, x, h + 32, z)); for (const [a, b] of [[-0.28, 0.35], [0.1, 0.35], [0.3, 0.7], [-0.1, 0.7]]) put(g, new THREE.PlaneGeometry(24, 32), pane, x + a * w, b * h, z + 62); }
  for (let i = 0; i < 16; i++) { const x = -420 + i * 56, z = -960 - 14 * Math.sin(i * 2.1); if (Math.abs(x - 5) < 60) continue; quiet(put(S, new THREE.SphereGeometry(42, 20, 14).scale(1, 0.8, 0.7), far, x, 22, z)); quiet(put(S, new THREE.SphereGeometry(38, 20, 10, 0, TAU, 0, Math.PI / 2).scale(1, 0.45, 0.7), snowM, x, 40, z)); }
  quiet(tube(S, far, [66, -6, -1050], [66, 292, -1050], 3.4)); put(g, new THREE.SphereGeometry(11, 24, 16), new THREE.MeshBasicMaterial({ color: new THREE.Color(0xffc080).multiplyScalar(1.7) }), 66, 296, -1050); const street = halos([[66, 296, -1040, 460]], 0xffb266, 0.5); g.add(street);
  const foot = new THREE.Mesh(new THREE.PlaneGeometry(150, 130).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, vertexShader: "varying vec2 v; void main() { v = uv * 2.0 - 1.0; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }", fragmentShader: "varying vec2 v; void main() { gl_FragColor = vec4(0.02, 0.018, 0.016, 0.8 * exp(-dot(v, v) * 3.2)); }" })); foot.position.set(HALL.tree[0], 0.6, HALL.tree[2]); g.add(foot);
  // the porch lantern, hung where the door frames it
  const lan = [-24, 190, E - 62], cage = matte(0x16191a, { rough: 0.5, metal: 0.4 }), cg = new THREE.Group(); S.add(cg); tube(cg, cage, [lan[0], 204, lan[2]], [lan[0], 262, lan[2]], 0.6); put(cg, cyl(9, 4, 0.6, 6, 3), cage, lan[0], 203, lan[2]); put(cg, cyl(7.4, 1.6, 0.4, 6), cage, lan[0], 180, lan[2]);
  for (let i = 0; i < 6; i++) { const a = (i * TAU) / 6, x = Math.sin(a), z = Math.cos(a); tube(cg, cage, [lan[0] + 6.6 * x, 181, lan[2] + 6.6 * z], [lan[0] + 7.6 * x, 202, lan[2] + 7.6 * z], 0.5); } cg.traverse((m) => { m.castShadow = false; });
  put(g, new THREE.SphereGeometry(3.6, 24, 18), new THREE.MeshBasicMaterial({ color: new THREE.Color(0xffc27a).multiplyScalar(2) }), ...lan); const porch = halos([[lan[0], 190, lan[2] + 9, 150]], AMBER, 0.42); g.add(porch);
  // snow falling, slowly
  const fl = [], Rs = rng(303); for (let i = 0; i < 520; i++) fl.push(-190 + Rs() * 390, Rs() * 340, E - 40 - Rs() * 560); const fg = new THREE.BufferGeometry(); fg.setAttribute("position", new THREE.Float32BufferAttribute(fl, 3));
  const flakes = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uT: { value: 0 } }, vertexShader: "uniform float uT; varying float vA; void main() { vec3 p = position; float s = fract(p.x * 12.7 + p.z * 3.1); p.y = mod(p.y - uT * (38.0 + 22.0 * s), 340.0) - 8.0; p.x += 9.0 * sin(uT * 0.8 + s * 40.0); vec4 m = modelViewMatrix * vec4(p, 1.0); gl_Position = projectionMatrix * m; gl_PointSize = clamp((1.5 + 1.6 * s) * 2600.0 / max(-m.z, 1.0), 3.0, 22.0); vA = 0.35 + 0.4 * s; }", fragmentShader: "varying float vA; void main() { float r = length(gl_PointCoord - 0.5) * 2.0; gl_FragColor = vec4(vec3(0.86, 0.87, 0.86), vA * (1.0 - smoothstep(0.3, 1.0, r))); }" });
  const snow = new THREE.Points(fg, flakes); snow.frustumCulled = false; snow.renderOrder = 3; g.add(snow);
  bake(S);
  /* ── four people, whole, from behind, against the light ── */
  const people = new THREE.Group(); g.add(people);
  const crowd = [
    [walker({ h: 168, coat: 0x6a4a30, legs: 0x23262a, hair: 0x2e1c10, head: "long", hem: 66, hold: -1, reach: [0.1, -0.3] }), 30, -176, 0.4],
    [walker({ h: 112, coat: 0xa89a7e, legs: 0x3a3a3c, hair: 0x4a3018, head: "beanie", hem: 78, wide: 1.12, hold: 1, reach: [0.25, 1.05] }), -6, -178, 2.2],
    [walker({ h: 160, coat: 0x39444a, legs: 0x20242a, hair: 0x1f1610, head: "hood", hem: 82 }), -30, -236, 4.1],
    [walker({ h: 181, coat: 0x2c2f33, legs: 0x1d2024, hair: 0x221812, head: "short", hem: 76, wide: 1.05 }), 6, -318, 1.3],
  ];
  for (const [w, x, z] of crowd) { w.g.position.set(x, 0, z); people.add(w.g); }
  return { g, leaf, under, people, crowd, U, fire, smokes, sky, flakes, street, porch, sconce, lan, foot };
}

/* ───────────────────────────────────────────── the four of them, and the light */

const artMine = (g, w, h) => { g.fillStyle = "#c7bca6"; g.fillRect(0, 0, w, h); g.fillStyle = "#6d6353"; g.beginPath(); g.arc(w / 2, 210, 92, 0, TAU); g.fill(); g.fillStyle = "#94553a"; g.fillRect(60, 330, w - 120, 16); g.fillStyle = "#6d6353"; g.fillRect(60, 366, w - 190, 10); };
const artHis = (g, w, h) => {
  const s = g.createLinearGradient(0, 0, 0, h); s.addColorStop(0, "#c9c2ae"); s.addColorStop(0.55, "#a89a80"); s.addColorStop(1, "#5a5a4c"); g.fillStyle = s; g.fillRect(0, 0, w, h);
  for (const [y, c, k] of [[230, "#7f8678", 60], [300, "#5d665a", 46], [370, "#39423a", 34]]) { g.fillStyle = c; g.beginPath(); g.moveTo(0, h); for (let x = 0; x <= w; x += 6) g.lineTo(x, y - k * Math.sin(x * 0.013 + y) - k * 0.4 * Math.sin(x * 0.04 + y)); g.lineTo(w, h); g.fill(); }
  g.fillStyle = "#e9e4d8"; g.beginPath(); g.arc(250, 120, 26, 0, TAU); g.fill();
};

export function buildSalon() {
  const mine = room({ wallMap: plaster(14, [164, 140, 110]), tile: 330, trim: 0xcbc1ae, mould: 0x9f896c, floor: planks(33, 8, [132, 84, 48], [1000 / 260, 1000 / 96]), drape: 0x7d4a30, seat: 0x77706a, pad: 0x8d857b, art: artMine });
  const oakH = herringbone(9, [150, 112, 72]); oakH.repeat.set(1000 / 176, 1000 / 176);
  const his = room({ his: true, wallMap: wallpaper("#5b7069", "#7d9085"), tile: 34, trim: 0xc9c7ba, floor: oakH, drape: 0x9b998b, seat: 0x8a5230, pad: 0x9c6038, art: artHis }); his.g.scale.x = -1;
  const L = testBay(), C = hall();
  // THE AUTOPSY (`bench`): the furniture is gone, the same parquet lies in a pool of warm light, the room falls into the dark. The glow
  // stands behind the tree wherever the camera is. Very far, out of focus, a garland.
  const poolMat = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, vertexShader: "varying vec3 vW; void main() { vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }",
    uniforms: { uOpen: { value: 0 } }, fragmentShader: "uniform float uOpen; varying vec3 vW; void main() { float was = pow(1.0 - clamp(uOpen, 0.0, 1.0), 1.7), now = pow(clamp(uOpen, 0.0, 1.0), 1.7); vec2 c = normalize(-cameraPosition.xz + 1e-4), f = normalize(vW.xz); float a = acos(clamp(dot(c, f), -1.0, 1.0)), y = (vW.y - 70.0) / 175.0; float r2 = a * a * 3.4 + y * y * (y > 0.0 ? 1.0 : 0.7); vec3 col = ((vec3(0.33, 0.165, 0.055) * was + vec3(0.060, 0.255, 0.105) * now) * exp(-r2 * 2.4) + (vec3(0.085, 0.045, 0.020) * was + vec3(0.012, 0.050, 0.024) * now) * exp(-r2 * 0.7)) * smoothstep(-40.0, 95.0, vW.y) + vec3(0.007, 0.0075, 0.0075); gl_FragColor = vec4(col, 1.0); }" });
  const bench = new THREE.Group(), cyc = new THREE.Mesh(new THREE.CylinderGeometry(440, 440, 1100, 96, 1, true), poolMat); cyc.position.y = 400; cyc.renderOrder = -2; bench.add(cyc);
  const Rb = rng(64), dots = []; for (let i = 0; i < 46; i++) { const a = (i / 46) * TAU + Rb() * 0.08; dots.push([425 * Math.sin(a), 92 + 26 * Math.sin(a * 6) + 78 * Rb() * (i % 3 === 0 ? 1 : 0.2), 425 * Math.cos(a), 11 + 12 * Rb()]); }
  const far = halos(dots, AMBER, 0.2); far.material.uniforms.uFlat.value = 0.85; bench.add(far); mine.g.add(bench);

  const rig = new THREE.Group(), KEY = lamp(rig, 0xffd3a2, [-210, 250, 250], 0, { aim: [0, 80, 0], angle: 0.6, soft: 1, shadow: 2048, near: 60, far: 1100 }); KEY.shadow.normalBias = 0.8;
  const STAND = lamp(rig, 0xffc488, [-72, 148, -112], 0), GA = lamp(rig, 0xffab58, [-30, 70, 96], 0), GB = lamp(rig, 0xffa048, [30, 130, -90], 0);
  const key = (x, y, z, tx, ty, tz, k, hex, angle = 0.6) => { KEY.position.set(x, y, z); KEY.target.position.set(tx, ty, tz); KEY.intensity = k; KEY.color.setHex(hex); KEY.angle = angle; };
  const at = (l, x, y, z, k, hex) => { l.position.set(x, y, z); l.intensity = k; l.color.setHex(hex); };
  const NIGHTC = new THREE.Color(0xffc992), DAYC = new THREE.Color(0xfff0dc), SKYC = new THREE.Color(0xf4efe6);
  const dayOf = (d) => { const x = 0.5 - 0.5 * Math.cos(d * 3 * TAU); return x * x * (3 - 2 * x); }; // three days, night at every whole third
  const flick = (t) => 1 + 0.05 * Math.sin(t * 7.3) + 0.04 * Math.sin(t * 12.1 + 1);

  const furnish = (R, p, side, day, time) => {
    const u = R.U, b = p.bench > 0.5, burn = side > 0 ? p.burn : 0; R.walls.visible = R.stuff.visible = !b; u.uPool.value = b ? 1 : 0;
    u.uCol0.value.set(0, 0, 34 + 22 * burn, 70 + 190 * burn); u.uColC0.value.setRGB(1, 0.33, 0.09).multiplyScalar(3.4 * Math.min(1, burn * 2.2) * flick(time)); u.uCol1.value.set(0, 0, 46, 150); u.uColC1.value.setRGB(1, 0.6, 0.27).multiplyScalar(b ? 0.12 * p.lights : 0.3 * p.lights * (1 - 0.8 * burn));
    u.uBall.value.set(LAMP[0] * side, LAMP[1], LAMP[2], 24); u.uBallC.value.setRGB(1, 0.6, 0.28).multiplyScalar(b ? 0 : 1.3 * p.lamp);
    const h = (p.days * 3) % 1; u.uSun.value.set(mix(0.55, -0.85, h), -(0.5 + 0.35 * Math.sin(Math.PI * h)), 1); u.uSunC.value.setRGB(1, 0.8, 0.56).multiplyScalar(1.25 * day);
    R.lit.material.uniforms.uK.value = 0.15 * p.lamp * (1 - 0.6 * day); R.drape.emissiveIntensity = 0.16 * day; R.glassMat.uniforms.uDay.value = day; R.glassMat.uniforms.uFire.value = burn;
  };

  return {
    salon: mine.g, voisin: his.g, labo: L.g, couloir: C.g, rig, A: { door: C.leaf },
    update(p, time = 0) {
      if (p.set === SET.SALON || p.set === SET.COUPE) { bench.visible = p.bench > 0.5; poolMat.uniforms.uOpen.value = p.set === SET.COUPE ? smooth(0.15, 0.55, p.explode) : 0; furnish(mine, p, 1, p.set === SET.SALON ? dayOf(p.days) : 0, time); }
      else if (p.set === SET.VOISIN) furnish(his, p, -1, 0, time);
      else if (p.set === SET.LABO) {
        const u = L.U, c = p.contour, b = Math.min(1, p.burn * 2.2) * (1 - c), k = c > 0.5; L.glowMat.uniforms.uK.value = c;
        u.uCol0.value.set(LAB.sec[0], k ? LAB.wall : 0, k ? 62 : 34 + 20 * p.burn, k ? 110 : 70 + 190 * p.burn); u.uColC0.value.setRGB(1, 0.31, 0.09).multiplyScalar(2 * b * flick(time) + 0.75 * c);
        u.uCol1.value.set(LAB.vert[0], LAB.wall, 62, 110); u.uColC1.value.setRGB(0.18, 0.46, 0.31).multiplyScalar(0.75 * c);
      } else if (p.set === SET.COULOIR) {
        const inside = p.out < 0.5 ? 1 : 0, u = C.U; C.leaf.rotation.y = -1.15 * (1 - p.door); C.fire.uniforms.uT.value = C.under.material.uniforms.uT.value = C.flakes.uniforms.uT.value = time; C.under.material.uniforms.uK.value = 0.5 + 1.2 * smooth(0.5, 1, p.door); C.under.visible = !!inside;
        for (const m of C.smokes) { m.uniforms.uT.value = time; m.uniforms.uK.value = inside; } C.people.visible = !!inside; C.foot.visible = !inside; C.sky.uniforms.uK.value = inside ? 1 : 0.12; C.street.material.uniforms.uK.value = inside ? 0.5 : 0.16; C.porch.material.uniforms.uK.value = inside ? 0.3 : 0.5;
        if (inside) for (let i = 0; i < 4; i++) { const c = C.crowd[i], x = 285 * p.leave; c[0].g.position.z = c[2] - x; stepWalker(c[0], x, c[3]); }
        u.uBall.value.set(C.sconce[0], C.sconce[1], C.sconce[2], 14); u.uBallC.value.setRGB(1, 0.6, 0.28).multiplyScalar(0.8); u.uCol0.value.set(HALL.x[0] - 60, -50, 46, 200); u.uColC0.value.setRGB(1, 0.33, 0.09).multiplyScalar(1.3 * (1 - p.door) * inside); u.uCol1.value.set(5, HALL.end - 200, 34, 230); u.uColC1.value.setRGB(0.5, 0.42, 0.3).multiplyScalar(inside ? 0.8 : 0.25);
      }
    },
    light(stage, p, time = 0) {
      const l = stage.lights, b = p.burn, s = p.set, side = s === SET.VOISIN ? -1 : 1, macro = s === SET.COUPE || s === SET.AIGUILLE || s === SET.CHAISE;
      l.key.intensity = 0; l.rim.intensity = s === SET.COUPE || s === SET.AIGUILLE ? (s === SET.COUPE && p.section < 0.5 ? 0.1 : 1.6) : 0; l.fill.intensity = 0; stage.scene.fog.color.setHex(0x070a0c); stage.scene.fog.density = 0.00002;
      if (s === SET.LABO) {
        const on = 1 - p.contour, dim = 1 - 0.6 * Math.min(1, b * 1.3); l.hemi.intensity = 0.12 * on + 0.015;
        key(-60, 330, 420, 0, 70, -20, 470000 * on * dim, 0xffecd4); at(GA, -72, 224, 26, 12000 * on * dim, 0xffe6c4); at(GB, 72, 224, 26, 12000 * on * (1 - 0.3 * Math.min(1, b)), 0xffe6c4); STAND.intensity = 0;
      } else if (s === SET.COULOIR) {
        const inside = p.out < 0.5; l.hemi.intensity = 0.1;
        if (inside) key(30, 250, HALL.end - 330, 5, 30, -200, 380000, 0xffd9ae, 0.5); else key(C.lan[0] - 6, 246, HALL.end - 4, 8, 62, HALL.tree[2], 62000, 0xffd6a2, 0.95);
        at(STAND, HALL.x[0] + 38, mix(96, 30, p.door), -50, inside ? (9000 * (1 - p.door) + 1100 * p.door) * flick(time) : 0, 0xff6a28); at(GA, C.sconce[0] + 6, C.sconce[1], C.sconce[2] + 2, 12000, 0xffb468); at(GB, C.lan[0], 184, C.lan[2] + 4, inside ? 9000 : 5000, 0xffb870);
      } else if (macro) {
        l.hemi.intensity = 0.16; const g = s === SET.COUPE ? 3600 * p.lights : 0; STAND.intensity = 0; at(GA, -30, 70, 96, g, 0xffab58); at(GB, 30, 130, -90, g, 0xffa048);
        if (s === SET.COUPE) { key(-190, 230, 260, 0, 60, 0, 420000, 0xffe9cf); at(STAND, -80, 78, 210, 30000 * smooth(0.2, 0.7, p.explode), 0xfff0dc); } // the lifted needles shade the parts: a low lamp takes over else if (s === SET.AIGUILLE) key(-120, 190, 190, 0, 0, 0, 230000, 0xffefd9); else { l.hemi.intensity = 0.08; key(-170, 220, 210, 0, 60, 0, 330000, 0xffdcb4); at(STAND, DESK_LAMP[0], DESK_LAMP[1] - 4, DESK_LAMP[2] + 4, 15000, 0xffb872); at(GA, -120, 130, -100, 7000, 0xffc890); }
      } else {
        const day = s === SET.SALON ? dayOf(p.days) : 0, his = side < 0, fire = 1 - 0.72 * Math.min(1, b * 1.3); l.hemi.intensity = (his ? 0.2 : 0.1) + 0.1 * day;
        key(-210 * side, 246, 250, 0, 80, 0, (his ? 330000 : 270000) * (0.2 + 0.8 * p.lamp) * fire * (1 + 0.25 * day), 0xf4efe4); if (!his) KEY.color.copy(NIGHTC).lerp(DAYC, day);
        at(STAND, LAMP[0] * side, 148, -112, (his ? 26000 : 34000) * p.lamp * (1 - 0.5 * day) * (1 - 0.75 * Math.min(1, p.burn * 1.3)), his ? 0xffdcb4 : 0xffb872);
        const k = 9000 * p.lights * (1 - 0.7 * b); at(GA, -30 * side, 70, 96, k, 0xffab58);
        at(GB, mix(30, 104, day), mix(130, 165, day), mix(-90, -62, day), mix(k, 13000, day), 0xffa048); GB.color.lerp(SKYC, day); // by day, the window lights the room
      }
    },
  };
}
