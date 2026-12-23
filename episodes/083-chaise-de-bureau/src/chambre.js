// DOSSIER 083 — THE PLACE: a bedroom with its desk, at night, the week of Christmas; the street of the next file; and ALL THE LIGHTS. docs/083-decors.md › chambre.js
//   buildChambre() → { chambre, rue, rig, A, update(p, time, px), light(stage, p, time) }
//   reads    set · lampe the room's lamps 0–1 · ecran the screen 0–1 · nuit 0 the room → 1 the autopsy: the furniture gone, the same parquet in a pool of
//            light · trait two short marks at the height of the seat (assiseY of `traitY`), before and behind the body · phares the car's headlights · cle the light on the key (RUE)
//   A        cle, voiture (RUE), ecran, chevet: Object3D, for the labels
// THE LIGHT HAS A PLACE: the bedside lamp on the far side of the chair (it warms the wall the chair and the sitter stand out on), the screen in front of them, the tree.
// ONE rig for the film: KEY (shadow), SCR, CHEVET, ARB, SOL, plus the stage's own rim — always there, dosed in `light`, never switched off with `visible`.
// The tree is the 082's, the car the 067's: imported as they are.
import * as THREE from "three";
import { SET, BUREAU, ECRAN, PIECE, FENETRE, SAPIN, PIED, BRANCHE0, DEG, assiseY } from "./plan.js";
import { rng, matte, put, box, cyl, lathe, plate, roundRect, lamp, planks, plaster, canvasTex, halos, shadeMat, bulbSet, tube, AMBER } from "./outils.js";
import { buildSapin } from "../../082-sapin-qui-s-embrase/src/sapin.js";
import { buildVoiture } from "../../067-freinage-urgence/src/voiture.js";

const ARBRE = { set: 2, dry: 0, deco: 1, lights: 1, hang: 0, gifts: 1, shed: 0, xray: 0, sap: 0, water: 0.9, burn: 0, explode: 0, section: 0 };
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const CHEVET_AT = [186, 86, 27]; // the bulb of the bedside lamp

/* ═════════════ THE PARQUET: it mirrors the screen, the lamp, the tree (worked out in the shader: no second rendering); under the chair, its contact shadow; in the autopsy, a pool. */
function parquet() {
  const m = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.46, metalness: 0, envMapIntensity: 0.25, map: planks(83, 8, [142, 98, 62], [2.6, 3.6]) });
  const U = { uNuit: { value: 0 }, uScr: { value: 1 }, uLamp: { value: 1 }, uFade: { value: 1 } };
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vWp;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvWp = (modelMatrix * vec4(position, 1.0)).xyz;");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>
      varying vec3 vWp; uniform float uNuit, uScr, uLamp, uFade;
      float seg(vec2 p, vec2 b) { float h = clamp(dot(p, b) / dot(b, b), 0.0, 1.0); return length(p - b * h); }
      float rim(float x, float a, float b, float s) { return smoothstep(a - s, a + s, x) * (1.0 - smoothstep(b - s, b + s, x)); }`)
      .replace("#include <opaque_fragment>", `
      vec3 I = normalize(vWp - cameraPosition), R = vec3(I.x, max(-I.y, 0.002), I.z);
      float plank = floor(vWp.z / 22.9); R.x += 0.012 * sin(plank * 12.9); R.z += 0.014 * sin(plank * 7.7 + 1.0); R = normalize(R);
      float F = 0.05 + 0.75 * pow(clamp(1.0 - abs(I.y), 0.0, 1.0), 3.0), grain = 0.75 + 0.5 * diffuseColor.r;
      vec3 mir = vec3(0.0);
      if (R.z < -0.02) { float t = (-90.0 - vWp.z) / R.z; vec3 q = vWp + R * t; float b = 3.0 + 0.05 * t; float over = smoothstep(74.0, 84.0, vWp.y + R.y * max((-34.0 - vWp.z) / R.z, 0.0));
        mir += vec3(0.62, 0.70, 0.72) * uScr * rim(q.x, -41.0, 41.0, b) * rim(q.y, 103.0, 139.0, b) * over * step(0.0, t); }
      if (R.x > 0.02) { float t = (188.0 - vWp.x) / R.x; vec3 q = vWp + R * t; vec2 d = (q.yz - vec2(92.0, 27.0)); mir += uLamp * step(0.0, t) * (vec3(1.0, 0.62, 0.30) * 0.95 * exp(-dot(d, d) / 420.0) + vec3(0.55, 0.32, 0.15) * 0.45 * exp(-dot(d, d) / 5200.0));
        t = (${SAPIN.x.toFixed(1)} - vWp.x) / R.x; q = vWp + R * t; float hw = 50.0 * clamp(1.0 - (q.y - 18.0) / 150.0, 0.0, 1.0); mir += vec3(0.85, 0.50, 0.20) * 0.34 * step(0.0, t) * smoothstep(12.0, 34.0, q.y) * (1.0 - smoothstep(hw * 0.4, hw + 8.0, abs(q.z + 48.0))); }
      outgoingLight += mir * F * grain * (1.0 - uNuit);
      float c = exp(-dot(vWp.xz, vWp.xz) / 90.0) * 0.5;
      for (int i = 0; i < 5; i++) { float a = radians(${BRANCHE0.toFixed(1)} + 72.0 * float(i)); vec2 e = vec2(sin(a), cos(a)) * ${PIED.r.toFixed(1)}, d = vWp.xz - e; c += 0.62 * exp(-dot(d, d) / 16.0) + 0.26 * exp(-pow(seg(vWp.xz, e) / 5.5, 2.0)); }
      outgoingLight *= 1.0 - min(c, 0.8) * uFade;
      outgoingLight *= min(1.0, 0.34 / max(dot(outgoingLight, vec3(0.3333)), 0.001)) * (1.0 - 0.88 * smoothstep(70.0, 165.0, dot(vWp.xz, vec2(-0.78, 0.62)))); // the low lamp stands there, by the lens: its own hot spot is not in the picture
      float r = length(vWp.xz), pool = exp(-pow(r / 74.0, 2.0) * 0.85) * 0.92 + 0.02;
      outgoingLight = mix(outgoingLight, (vec3(dot(outgoingLight, vec3(0.35, 0.5, 0.15))) * vec3(1.16, 0.97, 0.76) * 0.45 + outgoingLight * vec3(1.0, 0.95, 0.82) * 0.55) * pool, uNuit);
      #include <opaque_fragment>`);
  };
  m.userData.U = U;
  return m;
}

/* ═════════════ THE SCREEN: a game seen from behind its hero, moving slowly. No word, no make. */
const ecranMat = () => new THREE.ShaderMaterial({
  uniforms: { uK: { value: 1 }, uT: { value: 0 } },
  vertexShader: "varying vec2 v; void main() { v = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
  fragmentShader: `uniform float uK, uT; varying vec2 v;
    float ridge(float x, float s) { return 0.5 * sin(x * 3.1 + s) + 0.28 * sin(x * 7.3 + s * 2.1) + 0.14 * abs(sin(x * 17.0 + s)) + 0.05 * sin(x * 41.0); }
    float cap(vec2 p, vec2 a, vec2 b, float r) { vec2 d = b - a; return length(p - a - d * clamp(dot(p - a, d) / dot(d, d), 0.0, 1.0)) - r; }
    float on(float d) { return 1.0 - smoothstep(-0.004, 0.004, d); }
    float bx(vec2 p, vec2 b) { vec2 d = abs(p) - b; return max(d.x, d.y); }
    vec3 sky(vec2 q) { float s = length(q - vec2(1.42, 0.56)); return mix(vec3(0.74, 0.76, 0.70), vec3(0.20, 0.32, 0.37), smoothstep(0.42, 1.05, q.y)) + vec3(1.0, 0.72, 0.38) * (0.75 * exp(-s * 5.0) + 1.0 * (1.0 - smoothstep(0.055, 0.065, s))); }
    vec3 land(vec2 q) { vec3 c = sky(q); float t = uT * 0.02;
      c = mix(c, vec3(0.46, 0.56, 0.57), on(q.y - 0.55 - 0.10 * ridge(q.x * 0.9 + t * 0.4, 1.0)));
      c = mix(c, vec3(0.25, 0.37, 0.39), on(q.y - 0.44 - 0.08 * ridge(q.x * 1.2 + t, 4.0)));
      return mix(c, vec3(0.10, 0.19, 0.20), on(q.y - 0.345 - 0.045 * ridge(q.x * 1.7 + t * 2.0, 7.0))); }
    void main() { vec2 q = vec2(v.x * 2.21, v.y); vec3 c;
      if (q.y > 0.29) c = land(q); else { float w = 0.29 - q.y; c = land(vec2(q.x + 0.012 * sin(q.y * 190.0 + uT * 1.6) * (0.4 + 4.0 * w), 0.29 + w * 1.5)) * vec3(0.62, 0.72, 0.74); }
      float hill = q.y - 0.13 - 0.07 * sin(q.x * 1.5 + 0.7) - 0.006 * sin(q.x * 90.0); c = mix(c, vec3(0.030, 0.045, 0.043), on(hill));
      vec2 h = q - vec2(0.80, 0.19 + 0.004 * sin(uT * 2.0)); float cape = max(abs(h.x + 0.012) - 0.050 - 0.18 * (0.24 - h.y) - 0.010 * sin(h.y * 26.0 + uT * 2.4), max(h.y - 0.24, 0.02 - h.y));
      float man = min(min(length(h - vec2(0.0, 0.305)) - 0.042, cape), min(cap(h, vec2(-0.025, -0.04), vec2(-0.02, 0.1), 0.021), cap(h, vec2(0.03, -0.04), vec2(0.022, 0.1), 0.021)));
      man = min(man, cap(h, vec2(0.05, 0.2), vec2(0.115, 0.13), 0.015)); man = min(man, cap(h, vec2(0.115, -0.03), vec2(0.115, 0.42), 0.006));
      float lit = smoothstep(-0.02, 0.0, man) * smoothstep(-0.02, 0.05, h.x); c = mix(c, mix(vec3(0.05, 0.055, 0.052), vec3(0.95, 0.70, 0.42), lit * 0.8), on(man));
      vec2 m = q - vec2(2.03, 0.84); float r = length(m); c = mix(c, vec3(0.05, 0.08, 0.08), 0.65 * on(r - 0.105)); c = mix(c, vec3(0.80, 0.79, 0.74), on(abs(r - 0.105) - 0.006)); c = mix(c, vec3(1.0, 0.70, 0.34), on(length(m - vec2(0.02, -0.02)) - 0.014)); c = mix(c, vec3(0.34, 0.42, 0.41), 0.8 * on(max(r - 0.09, m.y + 0.02 - 0.05 * sin(m.x * 14.0 + 1.0))) * step(0.016, length(m - vec2(0.02, -0.02))));
      vec2 l = q - vec2(0.30, 0.90); c = mix(c, vec3(0.05, 0.07, 0.07), 0.7 * on(bx(l, vec2(0.215, 0.022)))); c = mix(c, vec3(0.86, 0.84, 0.77), on(bx(l + vec2(0.045, 0.0), vec2(0.160, 0.012)))); l.y += 0.05; c = mix(c, vec3(1.0, 0.68, 0.32), on(bx(l + vec2(0.10, 0.0), vec2(0.105, 0.007))));
      for (int i = 0; i < 4; i++) { vec2 b = q - vec2(0.93 + 0.115 * float(i), 0.075); c = mix(c, vec3(0.06, 0.09, 0.09), 0.75 * on(bx(b, vec2(0.046)))); c = mix(c, vec3(0.75, 0.74, 0.69) * (i == 1 ? 1.2 : 0.7), on(abs(bx(b, vec2(0.046))) - 0.0035)); c = mix(c, vec3(0.62, 0.62, 0.58), on(length(b) - 0.017)); }
      gl_FragColor = vec4(c * uK, 1.0); }`,
});

/* ═════════════ THE NIGHT OUTSIDE, painted once: a row of houses under the snow. The window and the street show the same one. */
const facades = () => canvasTex(2048, 1024, (g, w, h) => {
  const R = rng(5), sky = g.createLinearGradient(0, 0, 0, h * 0.8); sky.addColorStop(0, "#0b1013"); sky.addColorStop(0.65, "#28312f"); sky.addColorStop(1, "#4a3c2c"); g.fillStyle = sky; g.fillRect(0, 0, w, h);
  const ground = h * 0.93, tones = [[92, 80, 64], [72, 70, 64], [104, 88, 68], [64, 62, 58], [86, 76, 64]]; let x = -60, i = 0;
  while (x < w) {
    const W = 300 + R() * 130, H = 470 + R() * 170, top = ground - H, t = tones[i++ % 5], roof = 95 + R() * 40;
    const f = g.createLinearGradient(0, top, 0, ground); f.addColorStop(0, `rgb(${t.map((c) => c * 0.4 | 0).join()})`); f.addColorStop(1, `rgb(${t.map((c) => c * 1.0 | 0).join()})`); g.fillStyle = f; g.fillRect(x, top, W, H);
    g.fillStyle = "#23282a"; g.beginPath(); g.moveTo(x - 10, top); g.lineTo(x + 34, top - roof); g.lineTo(x + W - 34, top - roof); g.lineTo(x + W + 10, top); g.fill();
    g.fillStyle = "#8d9290"; g.beginPath(); g.moveTo(x + 22, top - roof + 26); g.lineTo(x + 34, top - roof - 5); g.lineTo(x + W - 34, top - roof - 5); g.lineTo(x + W - 22, top - roof + 26); for (let k = 0; k < 9; k++) g.lineTo(x + W - 30 - (k * (W - 60)) / 8, top - roof + 20 + 12 * R()); g.fill();
    g.fillStyle = "#33332f"; g.fillRect(x + W * 0.7, top - roof - 44, 34, 60); g.fillStyle = "#a2a5a0"; g.fillRect(x + W * 0.7 - 3, top - roof - 52, 40, 9); // the chimney, its snow
    g.fillStyle = "#777871"; g.fillRect(x - 6, top - 3, W + 12, 9);
    const cols = 3, ww = 46, hh = 82; // the windows: shutters, a cross, some lit
    for (let r = 0; r < 4; r++) for (let c = 0; c < cols; c++) {
      const wx = x + (W / cols) * (c + 0.5) - ww / 2, wy = top + 38 + r * 130; if (wy + hh > ground - 40) continue;
      const on = R() < 0.42; g.fillStyle = "#1c2122"; g.fillRect(wx - 26, wy, 22, hh); g.fillRect(wx + ww + 4, wy, 22, hh); g.fillStyle = "#6a6458"; g.fillRect(wx - 4, wy - 4, ww + 8, hh + 8);
      if (on) { const q = g.createRadialGradient(wx + ww / 2, wy + 26, 4, wx + ww / 2, wy + 40, 74); q.addColorStop(0, "#ffcf8c"); q.addColorStop(1, "#a8642c"); g.fillStyle = q; } else g.fillStyle = "#12181a"; g.fillRect(wx, wy, ww, hh);
      if (on) { g.fillStyle = "rgba(90,48,20,0.45)"; g.fillRect(wx, wy, 9, hh); g.fillRect(wx + ww - 9, wy, 9, hh); }
      g.fillStyle = "#6a6458"; g.fillRect(wx + ww / 2 - 2, wy, 4, hh); g.fillRect(wx, wy + hh * 0.42, ww, 3); g.fillStyle = "#b4b6b0"; g.fillRect(wx - 7, wy + hh + 3, ww + 14, 7);
    }
    const dx = x + W * (i % 2 ? 0.5 : 0.26), dy = ground - 104; g.fillStyle = "#8a8374"; g.fillRect(dx - 38, dy - 12, 76, 118); g.fillStyle = "#2b2420"; g.fillRect(dx - 29, dy, 58, 104); const dq = g.createLinearGradient(0, dy, 0, dy + 62); dq.addColorStop(0, "#ffce8a"); dq.addColorStop(1, "#a9662e"); g.fillStyle = dq; g.fillRect(dx - 20, dy + 8, 18, 50); g.fillRect(dx + 2, dy + 8, 18, 50); // the door, lit from inside, a wreath on it
    g.strokeStyle = "#3f5a44"; g.lineWidth = 7; g.beginPath(); g.arc(dx, dy + 34, 13, 0, 7); g.stroke(); g.fillStyle = "#b4b6b0"; g.fillRect(dx - 44, dy - 20, 88, 9);
    x += W + (R() < 0.3 ? 46 : 0);
  }
  for (let k = 0; k < 3; k++) { const lx = 330 + k * 680, s = g.createRadialGradient(lx, 520, 2, lx, 640, 330); s.addColorStop(0, "rgba(255,190,110,0.55)"); s.addColorStop(0.25, "rgba(255,170,90,0.2)"); s.addColorStop(1, "rgba(255,170,90,0)"); g.fillStyle = s; g.fillRect(lx - 340, 260, 680, 720); }
  const sn = g.createLinearGradient(0, ground - 14, 0, h); sn.addColorStop(0, "#8c8172"); sn.addColorStop(1, "#5d5a54"); g.fillStyle = sn; g.fillRect(0, ground - 8, w, h);
}, { repeat: [1, 1] });

/** What a varnish and a window mirror in a street at night: a dark sky, warm houses at the horizon, one street lamp, the snow. */
function nightEnv() {
  const W = 512, H = 256, data = new Uint16Array(W * H * 4), c = [0, 0, 0];
  for (let j = 0; j < H; j++) { const th = ((j + 0.5) / H - 0.5) * Math.PI, y = Math.sin(th);
    for (let i = 0; i < W; i++) { const ph = ((i + 0.5) / W - 0.5) * 2 * Math.PI;
      if (y > 0) { const b = Math.exp(-y * 5), win = y < 0.34 && y > 0.07 && Math.sin(ph * 22) > 0.72 && Math.sin(y * 46) > 0.1 ? 1.1 : 0; c[0] = 0.03 + 0.34 * b + win; c[1] = 0.036 + 0.24 * b + win * 0.62; c[2] = 0.042 + 0.15 * b + win * 0.3;
        const l = 2.6 * Math.exp(-(((y - 0.66) / 0.10) ** 2)) * (0.45 + 0.55 * Math.cos(ph * 2 + 0.6) ** 2); c[0] += l * 0.42; c[1] += l * 0.38; c[2] += l * 0.33; } // the porch and the street lamps: the long light along the bonnet
      else { const g = 0.1 + 0.2 * Math.exp(y * 3); c[0] = g; c[1] = g * 0.86; c[2] = g * 0.7; }
      const o = (j * W + i) * 4; for (let k = 0; k < 3; k++) data[o + k] = THREE.DataUtils.toHalfFloat(c[k]); data[o + 3] = THREE.DataUtils.toHalfFloat(1); } }
  const t = new THREE.DataTexture(data, W, H, THREE.RGBAFormat, THREE.HalfFloatType);
  return Object.assign(t, { mapping: THREE.EquirectangularReflectionMapping, colorSpace: THREE.LinearSRGBColorSpace, magFilter: THREE.LinearFilter, minFilter: THREE.LinearFilter, needsUpdate: true });
}

/* ═════════════ small makers */
/** A soft dark or light patch laid on a surface: [x, z] its half sizes. */
function patch(to, x, y, z, a, b, color, k, add = false) {
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending, uniforms: { uC: { value: new THREE.Color(color) }, uK: { value: k } },
    vertexShader: "varying vec2 v; void main() { v = uv * 2.0 - 1.0; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
    fragmentShader: "uniform vec3 uC; uniform float uK; varying vec2 v; void main() { float r = clamp(1.0 - dot(v, v), 0.0, 1.0); gl_FragColor = vec4(uC, uK * r * r); }" });
  const o = new THREE.Mesh(new THREE.PlaneGeometry(a * 2, b * 2).rotateX(-Math.PI / 2), m); o.position.set(x, y, z); o.renderOrder = 1; to.add(o); return o;
}
/** A cloth hung in folds, W wide, H high. */
function drape(W, H, folds, seed) {
  const g = new THREE.PlaneGeometry(W, H, folds * 10, 6), p = g.attributes.position, R = rng(seed), f = Array.from({ length: 4 }, () => R() * 6);
  for (let i = 0; i < p.count; i++) { const u = p.getX(i) / W + 0.5, v = 0.5 - p.getY(i) / H; p.setZ(i, (1.6 + 1.6 * v) * Math.sin(u * folds * 6.283 + f[0] + 0.5 * Math.sin(v * 3 + f[1])) + 0.8 * Math.sin(u * 5 + f[2])); }
  g.computeVertexNormals(); return g;
}
/** A duvet: flat on the bed, hanging on both sides, thrown back, creased. */
function duvet(half, L, top) {
  const g = new THREE.PlaneGeometry(1, 1, 90, 90), p = g.attributes.position, full = half + 30;
  for (let i = 0; i < p.count; i++) {
    const s = p.getX(i) * 2 * full, w = p.getY(i) + 0.5, over = Math.max(0, Math.abs(s) - half), e = Math.min(1, over / 7);
    const f = 2.1 * Math.sin(s * 0.075 + w * 5 + 1.2 * Math.sin(w * 9)) + 1.3 * Math.sin(w * 21 + s * 0.09 + Math.sin(s * 0.11)) + 0.8 * Math.sin(s * 0.21 - w * 13) + 5 * Math.exp(-(((w - 0.05) / 0.05) ** 2));
    p.setXYZ(i, Math.sign(s) * (Math.min(Math.abs(s), half) + 6 * Math.sin((e * Math.PI) / 2) + e * f * 0.8), top + 5 + (1 - e) * f - over * 0.92, (w - 0.5) * L + 7 * Math.sin(s * 0.05) * (1 - w));
  }
  g.computeVertexNormals(); return g;
}
const wire = (to, mat, pts, r = 0.45) => put(to, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => V(...p))), 60, r, 8), mat);

/* ═════════════ THE ROOM */
function buildPiece(stuff, A) {
  const P = PIECE, B = BUREAU, w = P.cote * 2, depth = P.avant - P.mur, mz = P.mur, mid = (P.mur + P.avant) / 2;
  const wall = matte(0xffffff, { rough: 0.98, map: plaster(9, [138, 131, 117]) }), trim = matte(0xbdb5a3, { rough: 0.6 }), wood = matte(0xffffff, { rough: 0.45, map: planks(21, 1, [146, 106, 74]), env: 0.12 }), dark = matte(0x34383a, { rough: 0.45, env: 0.9 }), steel = matte(0x7a7d7c, { rough: 0.35, metal: 0.4, env: 1 });
  const cream = matte(0xcfc6b3, { rough: 0.7 }), sheet = matte(0x9a8d7b, { rough: 1 }), knit = matte(0x6b4a34, { rough: 1 }), rubber = matte(0x1f2224, { rough: 0.6 });
  sheet.side = knit.side = THREE.DoubleSide;
  const F = FENETRE, x0 = F.x - F.w / 2, x1 = F.x + F.w / 2, y0 = F.y - F.h / 2, y1 = F.y + F.h / 2;
  const pane = (a, b, c, d) => { put(stuff, new THREE.PlaneGeometry(b - a, d - c), wall, (a + b) / 2, (c + d) / 2, mz).castShadow = false; };
  pane(-P.cote, x0, 0, P.plafond); pane(x1, P.cote, 0, P.plafond); pane(x0, x1, 0, y0); pane(x0, x1, y1, P.plafond);
  for (const s of [-1, 1]) { put(stuff, new THREE.PlaneGeometry(depth, P.plafond).rotateY((-s * Math.PI) / 2), wall, s * P.cote, P.plafond / 2, mid).castShadow = false; put(stuff, box(1.8, 10, depth, 0.5), trim, s * (P.cote - 0.9), 5, mid); }
  put(stuff, new THREE.PlaneGeometry(w, P.plafond).rotateY(Math.PI), wall, 0, P.plafond / 2, P.avant).castShadow = false; put(stuff, new THREE.PlaneGeometry(w, depth).rotateX(Math.PI / 2), wall, 0, P.plafond, mid).castShadow = false;
  put(stuff, box(w, 10, 1.8, 0.5), trim, 0, 5, mz + 0.9);
  // the window: the reveal, the frame, the cross-bar, the sill, the snow outside, the curtains; beyond it the street, all round
  for (const [x, y, a, b, d, z] of [[F.x, y0 - 1, F.w + 16, 4, 15, 2], [F.x, y1 + 2, F.w + 10, 5, 5, 0], [x0 - 1, F.y, 5, F.h, 8, -1], [x1 + 1, F.y, 5, F.h, 8, -1], [F.x, F.y, 5, F.h, 4, -4], [F.x, F.y + 18, F.w, 2.4, 3, -4]]) put(stuff, box(a, b, d, 0.7), trim, x, y, mz + z);
  const snow = matte(0xc9ced0, { rough: 0.95 }), sg = new THREE.SphereGeometry(1, 40, 16), sp = sg.attributes.position; for (let i = 0; i < sp.count; i++) sp.setY(i, Math.max(0, sp.getY(i)) * (1 + 0.35 * Math.sin(sp.getX(i) * 9) + 0.2 * Math.sin(sp.getX(i) * 23))); sg.computeVertexNormals(); put(stuff, sg.scale(F.w / 2 + 5, 5.5, 9), snow, F.x, y0 - 1, mz - 9).castShadow = false;
  const tex = facades(); tex.repeat.set(2.4, 1); tex.offset.x = 0.2;
  const out = new THREE.Mesh(new THREE.CylinderGeometry(760, 760, 640, 64, 1, true, Math.PI * 0.42, Math.PI * 1.16), new THREE.MeshBasicMaterial({ map: tex, side: THREE.BackSide, fog: false })); out.position.set(F.x, 215, mz); out.material.color.setScalar(1.75); stuff.add(out);
  const road = new THREE.Mesh(new THREE.CircleGeometry(765, 48).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: canvasTex(512, 512, (g, a) => { g.fillStyle = "#3f3c37"; g.fillRect(0, 0, a, a); const Q = rng(6); for (let i = 0; i < 9; i++) { const t = Q() * 7, x = 256 + 190 * Math.cos(t), y = 256 + 190 * Math.sin(t), q = g.createRadialGradient(x, y, 0, x, y, 120); q.addColorStop(0, "rgba(255,196,124,0.5)"); q.addColorStop(1, "rgba(255,190,110,0)"); g.fillStyle = q; g.fillRect(0, 0, a, a); } g.strokeStyle = "#23262a"; g.lineWidth = 9; for (const q of [120, 138]) { g.beginPath(); g.arc(256, 256, q, 0, 7); g.stroke(); } }) })); road.position.set(F.x, -62, mz - 12); stuff.add(road);
  const frost = canvasTex(256, 384, (g, a, b) => { g.clearRect(0, 0, a, b); const R = rng(4); for (const [cx, cy] of [[0, b], [a, b], [0, 0], [a, 0]]) for (let i = 0; i < 40; i++) { const r = 14 + R() * 44, x = cx + (R() - 0.5) * 110, y = cy + (R() - 0.5) * (cy ? 130 : 50), s = g.createRadialGradient(x, y, 0, x, y, r); s.addColorStop(0, "rgba(214,220,220,0.09)"); s.addColorStop(1, "rgba(214,220,220,0)"); g.fillStyle = s; g.fillRect(0, 0, a, b); } });
  const fm = new THREE.Mesh(new THREE.PlaneGeometry(F.w, F.h), new THREE.MeshBasicMaterial({ map: frost, transparent: true, depthWrite: false })); fm.material.color.setScalar(0.6); fm.position.set(F.x, F.y, mz - 5); stuff.add(fm);
  tube(stuff, steel, [x0 - 30, y1 + 13, mz + 9], [x1 + 30, y1 + 13, mz + 9], 1.2); put(stuff, drape(24, y1 + 10, 5, 3), knit, x0 - 14, (y1 + 14) / 2 + 1, mz + 9); put(stuff, drape(24, y1 + 10, 5, 8), knit, x1 + 14, (y1 + 14) / 2 + 1, mz + 9);
  // a string of small lights round the window
  const string = []; for (let i = 0; i < 15; i++) { const u = i / 14; string.push([x0 - 26 + u * (F.w + 52), y1 + 10 - 9 * Math.sin(Math.PI * ((u * 3) % 1.0001)), mz + 14, 11]); } for (let i = 0; i < 9; i++) string.push([x1 + 27, y1 + 4 - i * 13, mz + 14, 11]);
  wire(stuff, rubber, string.map((p) => [p[0], p[1] + 1.2, p[2]]), 0.22); const bulbs = bulbSet(stuff, string, 0.95, 0.34);

  // the desk: a wooden top on a steel frame, a pad, the keyboard, the mouse, a mug, the lamp, the pad of a console
  const cx = (B.x0 + B.x1) / 2, cz = (B.z0 + B.z1) / 2, T = B.top; put(stuff, box(B.x1 - B.x0, 3.4, B.z0 - B.z1, 0.7), wood, cx, T - 1.7, cz);
  for (const x of [B.x0 + 9, B.x1 - 9]) { put(stuff, box(5, 3, B.z0 - B.z1 - 12, 0.6), dark, x, T - 5, cz); put(stuff, box(5.5, 3, B.z0 - B.z1 - 4, 0.9), dark, x, 1.5, cz); put(stuff, box(6, T - 8, 6, 0.8), dark, x, (T - 6) / 2 + 1, cz - 8); } put(stuff, box(B.x1 - B.x0 - 26, 6, 2.4, 0.5), dark, cx, T - 7, cz - 12);
  put(stuff, box(92, 0.5, 33, 0.2), matte(0x4a4640, { rough: 0.95 }), 3, T + 0.2, -54);
  put(stuff, box(42, 2, 14, 0.7), dark, -8, T + 1.4, -51); const cap = new THREE.InstancedMesh(box(2.35, 1, 2.35, 0.3), cream, 61), o3 = new THREE.Object3D(); let n = 0; for (let r = 0; r < 4; r++) for (let i = 0; i < 15; i++) { o3.position.set(-27.4 + i * 2.72 + (r % 2) * 0.4, T + 2.8, -55.4 + r * 2.75); o3.scale.set(1, 1, 1); o3.updateMatrix(); cap.setMatrixAt(n++, o3.matrix); } o3.position.set(-8, T + 2.8, -44.8); o3.scale.set(7, 1, 0.9); o3.updateMatrix(); cap.setMatrixAt(n, o3.matrix); cap.receiveShadow = true; stuff.add(cap);
  put(stuff, new THREE.SphereGeometry(4, 28, 18).scale(0.78, 0.55, 1.35), dark, 24, T + 0.6, -50); wire(stuff, rubber, [[24, T + 1.2, -55], [26, T + 0.8, -66], [16, T + 0.8, -78], [12, T + 0.8, -96]], 0.2);
  const mug = lathe([[0, 0], [3.6, 0], [4, 0.5], [4.1, 9.4], [3.7, 9.4], [3.6, 1], [0, 1]], 40), MX = -60, MZ = -72; put(stuff, mug, cream, MX, T, MZ); put(stuff, new THREE.TorusGeometry(2.6, 0.55, 10, 24, Math.PI), cream, MX - 3.9, T + 4.8, MZ, 0, 0, Math.PI / 2); put(stuff, new THREE.CircleGeometry(3.7, 30).rotateX(-Math.PI / 2), matte(0x2a1a10, { rough: 0.25 }), MX, T + 8.2, MZ);
  put(stuff, box(15, 2.2, 21, 0.4), knit, -66, T + 1.1, -94, 0, 0.12, 0); put(stuff, box(14, 1.6, 20, 0.4), cream, -65, T + 3, -94, 0, -0.1, 0);
  const E = ECRAN, scr = ecranMat(); put(stuff, box(E.w + 2.4, E.h + 2.6, 2.6, 0.8), dark, E.x, E.y - 0.2, E.z - 1.7); const face = new THREE.Mesh(new THREE.PlaneGeometry(E.w, E.h), scr); face.position.set(E.x, E.y, E.z - 0.35); stuff.add(face); put(stuff, box(26, 16, 5, 2), dark, E.x, E.y - 2, E.z - 5); put(stuff, box(5, 32, 3, 0.8), steel, E.x, T + 17, E.z - 7); put(stuff, box(32, 1.4, 19, 0.6), steel, E.x, T + 0.7, E.z - 3); A.ecran = face;
  // the light of the screen and of the lamp on the wood
  const pools = [patch(stuff, 0, T + 0.62, -66, 62, 30, 0xb9cdd0, 0.26, true), patch(stuff, 62, T + 0.3, -74, 30, 28, 0xffb468, 0.5, true)];
  const L = [68, T, -97]; put(stuff, cyl(7.5, 2, 0.5, 40), dark, L[0], T + 1, L[2]); tube(stuff, dark, [L[0], T + 2, L[2]], [L[0] + 8, T + 30, L[2] - 2], 0.8); tube(stuff, dark, [L[0] + 8, T + 30, L[2] - 2], [L[0] - 4, T + 47, L[2] + 14], 0.8); put(stuff, new THREE.SphereGeometry(1.7, 16, 12), steel, L[0] + 8, T + 30, L[2] - 2);
  const head = new THREE.Group(); head.position.set(L[0] - 4, T + 46, L[2] + 15); head.rotation.set(0.35, 0, 0.25); stuff.add(head); const hm = matte(0x474b4b, { rough: 0.4, env: 0.9 }); hm.side = THREE.DoubleSide; put(head, lathe([[2, 4], [3.2, 3], [8.6, -7.5], [8.1, -7.5], [2.8, 2.2], [0, 2.6]], 40), hm); const disc = new THREE.Mesh(new THREE.CircleGeometry(7.6, 32).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xffc98a })); disc.position.y = -6.4; head.add(disc);
  // under the desk: the computer, the socket strip, the cables that hang; in the wall, the plug
  const PC = [58, -78]; put(stuff, box(21, 43, 42, 0.8), dark, PC[0], 23.5, PC[1]); put(stuff, box(18, 2.5, 38, 0.6), rubber, PC[0], 1.2, PC[1]); put(stuff, box(0.5, 37, 36, 0.3), matte(0x171a1b, { rough: 0.12, env: 1.4 }), PC[0] - 10.7, 24, PC[1]);
  const ring = new THREE.MeshBasicMaterial({ color: new THREE.Color(0xffb468).multiplyScalar(0.55) }); for (const y of [14.5, 32]) { const t = new THREE.Mesh(new THREE.TorusGeometry(6.4, 0.42, 10, 40).rotateY(Math.PI / 2), ring); t.position.set(PC[0] - 11.1, y, PC[1] + 8); stuff.add(t); for (let i = 0; i < 7; i++) put(stuff, box(0.3, 5, 1.7, 0.1), steel, PC[0] - 11, y + 3 * Math.cos(i * 0.9), PC[1] + 8 + 3 * Math.sin(i * 0.9), i * 0.9, 0, 0); }
  put(stuff, box(34, 4, 6, 1), cream, 4, 3, -99); for (let i = 0; i < 5; i++) put(stuff, cyl(1.9, 1, 0.2, 24), rubber, -8.5 + i * 6.2, 5.1, -99); for (const i of [0, 2, 3]) put(stuff, box(3.6, 4.4, 3.6, 0.8), i === 2 ? cream : rubber, -8.5 + i * 6.2, 7.2, -99); put(stuff, box(8, 8, 1.2, 0.6), cream, -34, 24, mz + 0.8); put(stuff, cyl(2, 3, 0.4, 20), cream, -34, 24, mz + 2.6, Math.PI / 2);
  wire(stuff, cream, [[-13, 3.2, -99], [-24, 0.8, -96], [-33, 1, -101], [-37, 8, -108], [-34, 24, -107]], 0.5); wire(stuff, rubber, [[-8.5, 9, -99], [-10, 22, -100], [-3, 40, -101], [0, 74, -103]], 0.45); wire(stuff, rubber, [[3.9, 9, -99], [12, 14, -98], [26, 34, -101], [47, 74, -103]], 0.45); wire(stuff, rubber, [[10.1, 9, -99], [18, 3, -92], [30, 0.8, -84], [40, 1, -95], [54, 18, -100]], 0.5); wire(stuff, rubber, [[-52, 73, -100], [-34, 44, -103], [-16, 56, -103], [4, 72, -102]], 0.35);
  // the shelf and its books, a plant, a frame
  put(stuff, box(84, 2.6, 21, 0.5), wood, -52, 176, mz + 12); const R = rng(12), covers = [0x6d5f4c, 0x3c4443, 0x8f8672, 0x5b3f2c, 0x77736a, 0x2c3234].map((c) => matte(c, { rough: 0.85 })); let bx = -91; for (let i = 0; i < 13; i++) { const t = 2.6 + R() * 3, h = 17 + R() * 9, lean = i === 12 ? 0.2 : 0; put(stuff, box(t, h, 14 + R() * 3, 0.35), covers[i % 6], bx + t / 2 + lean * 9, 177.4 + h / 2, mz + 12, 0, 0, -lean); bx += t + 0.25; }
  put(stuff, lathe([[0, 0], [4.5, 0], [6, 9], [5.4, 9], [4.4, 1], [0, 1]], 32), cream, -18, 177.4, mz + 12); const leaf = matte(0x3d5a44, { rough: 0.7 }); leaf.side = THREE.DoubleSide; for (let i = 0; i < 15; i++) { const g = new THREE.SphereGeometry(1, 12, 8).scale(1.6, 9 + 3 * R(), 0.4).translate(0, 8, 0); put(stuff, g, leaf, -18, 184, mz + 12, 0.35 + 0.75 * R(), i * 2.4, 0).rotation.order = "YXZ"; }
  // the far side: the bedside table and THE LAMP, the bed, a picture, the rug, the slippers
  const C = CHEVET_AT; put(stuff, box(38, 3, 34, 0.6), wood, 188, 50, C[2]); put(stuff, box(35, 17, 31, 0.6), cream, 188, 40, C[2]); put(stuff, new THREE.SphereGeometry(1.5, 14, 10), steel, 169.8, 40, C[2]); for (const a of [-1, 1]) for (const b of [-1, 1]) put(stuff, cyl(1.6, 32, 0.2, 14), wood, 188 + a * 14, 16, C[2] + b * 12);
  put(stuff, lathe([[0, 0], [7, 0], [8.4, 2.5], [8.8, 7], [6.4, 13], [2.6, 17], [1.6, 20], [1.6, 24], [0, 24]], 48, { bevel: 0.2 }), matte(0xa9a192, { rough: 0.3, coat: 0.6 }), C[0], 51.5, C[2]); const shadeG = new THREE.CylinderGeometry(9.5, 16, 24, 48, 1, true), shM = shadeMat(), sh = new THREE.Mesh(shadeG, shM); shM.uniforms = { uK: { value: 1 } }; shM.fragmentShader = shM.fragmentShader.replace("varying vec2 v;", "uniform float uK; varying vec2 v;").replace("(0.35 + 0.65 * f)", "(0.35 + 0.65 * f) * uK"); sh.position.set(C[0], C[1] + 2, C[2]); stuff.add(sh); put(stuff, box(11, 2.4, 16, 0.4), covers[3], 177, 52.7, C[2] + 6, 0, 0.3, 0); A.chevet = sh;
  const bz = 146; put(stuff, box(100, 16, 200, 2), wood, 158, 20, bz); for (const s of [-1, 1]) for (const z of [-92, 92]) put(stuff, box(6, 13, 6, 0.6), wood, 158 + s * 44, 6.5, bz + z); put(stuff, box(96, 17, 194, 5), cream, 158, 36, bz); put(stuff, duvet(50, 158, 44), sheet, 158, 0, bz + 22); const pil = new THREE.SphereGeometry(1, 44, 28), pp = pil.attributes.position; for (let i = 0; i < pp.count; i++) { const x = pp.getX(i), y = pp.getY(i), z = pp.getZ(i), q = (a) => Math.sign(a) * Math.pow(Math.abs(a), 0.55); pp.setXYZ(i, q(x) * 31, y * 9 * (1 + 0.1 * Math.sin(x * 9 + z * 6)), q(z) * 19); } pil.computeVertexNormals(); put(stuff, pil, cream, 156, 52, bz - 72, -0.14, 0.12, 0.05);
  put(stuff, drape(74, 100, 7, 17).rotateX(-Math.PI / 2).rotateY(0.1), knit, 158, 52, bz + 70);
  put(stuff, box(2, 52, 70, 0.5), wood, P.cote - 1.2, 152, 128); put(stuff, new THREE.PlaneGeometry(62, 44).rotateY(-Math.PI / 2), matte(0xffffff, { rough: 0.9, map: canvasTex(496, 352, (g, a, b) => { g.fillStyle = "#b9ae99"; g.fillRect(0, 0, a, b); g.fillStyle = "#d8a86a"; g.beginPath(); g.arc(330, 130, 46, 0, 7); g.fill(); [["#8a8371", 190, 1], ["#5f5f55", 230, 3], ["#393d3a", 280, 6]].forEach(([c, y, s]) => { g.fillStyle = c; g.beginPath(); g.moveTo(0, b); for (let x = 0; x <= a; x += 8) g.lineTo(x, y + 34 * Math.sin(x * 0.012 * s + s) + 12 * Math.sin(x * 0.04 + s)); g.lineTo(a, b); g.fill(); }); }) }), P.cote - 2.4, 152, 128);
  const rugT = canvasTex(1024, 1024, (g, a) => { const Q = rng(8); g.fillStyle = "#837461"; g.fillRect(0, 0, a, a); for (let r = 500; r > 0; r -= 7) { g.strokeStyle = r > 420 && r < 455 ? "#3d3a34" : r > 385 && r < 400 ? "#c3b79f" : `rgba(${Q() < 0.5 ? "30,22,14" : "230,214,186"},${0.10 + 0.12 * Q()})`; g.lineWidth = 4; g.setLineDash([5, 4]); g.beginPath(); g.arc(512, 512, r, 0, 7); g.stroke(); } });
  put(stuff, cyl(70, 1.6, 0.7, 96), sheet, 98, 0.8, 128); put(stuff, new THREE.CircleGeometry(69.6, 96).rotateX(-Math.PI / 2), matte(0xffffff, { rough: 1, map: rugT }), 98, 1.7, 128); patch(stuff, 98, 0.2, 128, 82, 82, 0x000000, 0.5);
  for (const [x, z, a] of [[74, 82, 0.5], [86, 88, 0.15]]) { const s = new THREE.Group(); s.position.set(x, 1.7, z); s.rotation.y = a; stuff.add(s); put(s, plate(roundRect(9, 26, 4.4), 1.6, { bevel: 0.3 }).rotateX(-Math.PI / 2), rubber, 0, 0, 0); put(s, new THREE.SphereGeometry(1, 26, 14, 0, 6.29, 0, Math.PI / 2).scale(4.7, 6, 9), knit, 0, 1.4, -4.6); }
  patch(stuff, 158, 0.35, bz, 66, 118, 0x000000, 0.75); patch(stuff, 188, 0.35, C[2], 30, 26, 0x000000, 0.6); patch(stuff, PC[0], 0.35, PC[1], 18, 30, 0x000000, 0.75); patch(stuff, 4, 0.35, -99, 26, 8, 0x000000, 0.6); for (const x of [B.x0 + 9, B.x1 - 9]) patch(stuff, x, 0.3, cz, 7, 42, 0x000000, 0.7);
  return { scr, bulbs, shade: shM.uniforms.uK, disc, pools };
}

/* ═════════════ THE STREET, seen from the hall. Its own frame: the camera in the hall (+z), the open door at z = 0, the car nose to us. */
const AUTO = { x: 14, z: -800, yaw: -0.3 };
function buildRue(rue, A) {
  const plas = matte(0xffffff, { rough: 0.95, map: plaster(3, [128, 112, 90]) }), trim = matte(0xb9b09c, { rough: 0.55 }), wood = matte(0xffffff, { rough: 0.4, map: planks(44, 1, [138, 112, 84]) }), dark = matte(0x25282a, { rough: 0.4, env: 1 }), steel = matte(0xb9b6ac, { rough: 0.25, metal: 0.5, env: 1.4 }), snow = matte(0xffffff, { rough: 0.95, map: canvasTex(1024, 1024, (g, a) => {
    const R = rng(77); g.fillStyle = "#a9adad"; g.fillRect(0, 0, a, a); for (let i = 0; i < 260; i++) { const x = R() * a, y = R() * a, r = 20 + 70 * R(), s = g.createRadialGradient(x, y, 0, x, y, r); s.addColorStop(0, `rgba(${R() < 0.5 ? "60,64,66" : "226,228,226"},0.16)`); s.addColorStop(1, "rgba(120,120,120,0)"); g.fillStyle = s; g.fillRect(0, 0, a, a); }
    for (const x of [430, 520]) { g.strokeStyle = "rgba(40,42,44,0.55)"; g.lineWidth = 17; g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + 14, 340, x - 10, 700, x + 6, a); g.stroke(); } }) });
  const out = put(rue, new THREE.PlaneGeometry(2400, 2000).rotateX(-Math.PI / 2), snow, 0, -14, -1002); out.castShadow = false;
  const tex = facades(); tex.repeat.set(1.5, 1); const back = new THREE.Mesh(new THREE.PlaneGeometry(3000, 1000), new THREE.MeshBasicMaterial({ map: tex, fog: false })); back.position.set(100, 420, -1750); back.material.color.setScalar(0.85); rue.add(back);
  // the hall: the jambs, the leaf swung in, the wall, the table
  put(rue, box(16, 260, 18, 1), trim, -62, 116, 0); put(rue, box(16, 260, 18, 1), trim, 28, 116, 0); put(rue, box(150, 40, 18, 1), trim, 2, 236, 0); put(rue, box(120, 3, 24, 0.6), wood, 2, -1, 4);
  put(rue, new THREE.PlaneGeometry(260, 300).rotateY(Math.PI / 2), plas, -70, 130, 138).castShadow = false; put(rue, new THREE.PlaneGeometry(300, 270).rotateX(-Math.PI / 2), matte(0x4a3c30, { rough: 0.6 }), 60, 0.4, 145);
  put(rue, box(56, 4, 96, 0.8), wood, -42, 86, 66); for (const z of [24, 108]) put(rue, box(4, 84, 4, 0.5), wood, -18, 42, z);
  put(rue, lathe([[0, 0], [6, 0], [7.4, 2], [7.4, 7], [4, 13], [1.4, 16], [1.4, 20], [0, 20]], 40), matte(0xa49a88, { rough: 0.3, coat: 0.6 }), -56, 88, 34); const shM = shadeMat(), sh = new THREE.Mesh(new THREE.CylinderGeometry(8, 13, 18, 48, 1, true), shM); sh.position.set(-56, 116, 34); rue.add(sh);
  // THE KEY: a car's remote and its house key on one ring
  const K = new THREE.Group(); K.position.set(-31, 91.6, 84); K.rotation.order = "YXZ"; K.rotation.set(0.5, 0.62, 0); rue.add(K); A.cle = K; // it leans on a wallet, its face to us
  put(rue, box(12, 2.6, 9, 0.8), matte(0x5b3f2c, { rough: 0.7 }), -32.6, 89.3, 80.6, 0, 0.62, 0); patch(rue, -31, 88.12, 84, 11, 11, 0x000000, 0.7);
  const flat = (s, d, b, m, x, y, z, ry = 0) => put(K, plate(s, d, { bevel: b, round: 4 }).rotateX(-Math.PI / 2), m, x, y, z, 0, ry, 0);
  flat(roundRect(4.4, 7.6, 1.7), 1.3, 0.4, dark, 0, 0.5, 0); flat(roundRect(4.75, 7.95, 1.85), 0.28, 0.1, steel, 0, 0.95, 0); const but = matte(0x6d706e, { rough: 0.5 }); for (const [z, s] of [[-2.1, 1], [0.1, 1], [2.1, 0.8]]) flat(roundRect(2.7 * s, 1.55, 0.7), 0.35, 0.12, but, 0, 1.85, z);
  put(K, new THREE.TorusGeometry(1.7, 0.2, 12, 40).rotateX(Math.PI / 2), steel, 0, 0.9, 5.2); flat(roundRect(3.3, 3, 1.2), 0.24, 0.06, steel, 2.6, 0.2, 7.6, 0.7); flat(roundRect(0.95, 5.2, 0.3), 0.24, 0.05, steel, 5.4, 0.2, 10.9, 0.7); for (let i = 0; i < 4; i++) flat(roundRect(0.5, 0.42, 0.1), 0.24, 0.03, steel, 5.6 + i * 0.52, 0.2, 10.2 + i * 0.72, 0.7);
  flat(roundRect(2.3, 6.4, 0.9), 0.35, 0.12, matte(0x8a5a34, { rough: 0.75 }), -2.6, 0.2, 8.2, -0.6);
  // THE CAR: the 067's, empty, under a street lamp, a varnish that mirrors this night
  const car = new THREE.Group(); car.position.set(AUTO.x, -14, AUTO.z); car.rotation.y = Math.PI + AUTO.yaw; rue.add(car); const V7 = buildVoiture({ role: "hero" }), inner = new THREE.Group(); inner.position.z = -235; inner.add(V7.root); car.add(inner); A.voiture = car;
  const env = nightEnv(), seen = new Set(); V7.root.traverse((o) => { for (const m of [o.material].flat()) if (m && m.isMeshStandardMaterial && !seen.has(m)) { seen.add(m); if (m.envMap) m.envMap = env; if (m.color.getHex() === 0xdcd6c9) { m.color.setHex(0x8f9a9c); m.envMapIntensity = 1.1; } } });
  patch(car, 0, 0.5, 0, 118, 262, 0x000000, 0.92);
  const beams = [patch(rue, AUTO.x + 60, -13, AUTO.z + 420, 170, 240, 0xffe2b4, 0.9, true)];
  const c = Math.cos(car.rotation.y), s = Math.sin(car.rotation.y), eye = (x, y, z) => [AUTO.x + x * c + z * s, y - 14, AUTO.z - x * s + z * c]; // a point of the car's frame, in the street's
  const flare = halos([[-66, 71, -256, 150], [66, 71, -256, 150]], 0xffeccb, 1), core = halos([[-66, 71, -252, 21], [66, 71, -252, 21]], 0xfff4e0, 1); core.material.uniforms.uFlat.value = 1; car.add(flare, core); // on the car: they turn with it
  // what the headlights throw in through the door as the car pulls out: one long pool that crosses the table, over the key, and climbs the wall
  const sweep = patch(rue, 0, 88.3, 62, 26, 70, 0xffe9c6, 0, true), onWall = patch(rue, -69.4, 130, 60, 60, 34, 0xffe2b4, 0, true); onWall.rotation.z = -Math.PI / 2;
  sweep.material.vertexShader = "varying vec2 v; varying vec3 vW; void main() { v = uv * 2.0 - 1.0; vW = (modelMatrix * vec4(position, 1.0)).xyz; gl_Position = projectionMatrix * viewMatrix * vec4(vW, 1.0); }"; // on the table top only: past its edge it would hang in the air
  sweep.material.fragmentShader = "uniform vec3 uC; uniform float uK; varying vec2 v; varying vec3 vW; void main() { if (vW.x > -14.6 || vW.x < -69.4 || vW.z < 18.6 || vW.z > 113.4) discard; float r = clamp(1.0 - dot(v, v), 0.0, 1.0); gl_FragColor = vec4(uC, uK * r * r); }";
  // the street lamp behind it, lit windows out of focus, the breath of the exhaust
  const pole = [218, -780]; tube(rue, dark, [pole[0], -14, pole[1]], [pole[0], 400, pole[1]], 5); tube(rue, dark, [pole[0], 398, pole[1]], [pole[0] - 70, 416, pole[1] + 20], 3.4); put(rue, box(50, 9, 20, 3), dark, pole[0] - 86, 416, pole[1] + 24); const lum = halos([[pole[0] - 86, 408, pole[1] + 26, 210]], AMBER, 1.1); rue.add(lum);
  const pg = new THREE.BufferGeometry(); pg.setAttribute("position", new THREE.Float32BufferAttribute(new Float32Array(10 * 3), 3)); pg.setAttribute("aI", new THREE.Float32BufferAttribute(Array.from({ length: 10 }, (_, i) => i / 10), 1)); const ex = eye(58, 26, 240);
  const puff = new THREE.Points(pg, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uT: { value: 0 }, uK: { value: 0 } },
    vertexShader: `attribute float aI; uniform float uT; varying float vA; void main() { float a = fract(aI + uT * 0.22); vA = a; vec3 p = vec3(${ex.map((x) => x.toFixed(1)).join()}) + vec3(70.0 * a + 14.0 * sin(aI * 40.0), 95.0 * a, 18.0 * sin(aI * 23.0)); vec4 mv = modelViewMatrix * vec4(p, 1.0); gl_Position = projectionMatrix * mv; gl_PointSize = (50.0 + 130.0 * a) * 960.0 * projectionMatrix[1][1] / max(-mv.z, 1.0); }`,
    fragmentShader: "uniform float uK; varying float vA; void main() { float r = clamp(1.0 - length(gl_PointCoord - 0.5) * 2.0, 0.0, 1.0); gl_FragColor = vec4(vec3(0.62, 0.52, 0.42), uK * r * r * 0.3 * sin(3.14159 * vA)); }" })); puff.frustumCulled = false; puff.renderOrder = 3; rue.add(puff);
  const S = { drive: 0, dive: 0, lamps: 0, clamp: 0, spray: 0, xray: 0, driver: 0, pedalMark: 0, warn: 0, screen: 0, toggle: 0, headlamps: 0, explode: 0, seen: 0 };
  // phares 0 → 1: the lights come on; 1 → 2: the car pulls out and its beams sweep the hall
  return (p, time, px) => {
    const on = Math.min(1, p.phares), b = Math.max(0, p.phares - 1), yaw = AUTO.yaw + 0.48 * b, face = Math.exp(-(((b - 0.62) / 0.3) ** 2));
    car.rotation.y = Math.PI + yaw; car.position.set(AUTO.x + 52 * b, -14, AUTO.z);
    S.headlamps = on; S.drive = 0.95 * b; V7.update(S, time, px); flare.material.uniforms.uK.value = on * (1.0 + 0.5 * face); core.material.uniforms.uK.value = 1.6 * on; beams[0].material.uniforms.uK.value = 0.32 * on; beams[0].position.x = AUTO.x + 60 - 130 * b;
    puff.material.uniforms.uT.value = time; puff.material.uniforms.uK.value = on;
    sweep.position.x = -92 + 100 * b; sweep.material.uniforms.uK.value = 0.42 * on * Math.min(1, b * 5); onWall.position.z = 130 - 130 * b; onWall.material.uniforms.uK.value = 0.5 * on * Math.min(1, b * 4) * (1 - 0.8 * b);
  };
}

export function buildChambre() {
  const chambre = new THREE.Group(), stuff = new THREE.Group(), rue = new THREE.Group(), rig = new THREE.Group(), A = {}; chambre.add(stuff);
  const wood = parquet(), floor = put(chambre, new THREE.PlaneGeometry(672, 660).rotateX(-Math.PI / 2), wood, 0, 0, 60), U = wood.userData.U; floor.castShadow = false;
  const M = buildPiece(stuff, A), street = buildRue(rue, A);
  let star; // out of the picture until the cut of 6.38 (acte1.js): in profile it hangs beside the sitter's head
  const tree = buildSapin(); tree.sec.visible = false; tree.vert.position.set(SAPIN.x, 0, SAPIN.z); tree.vert.scale.setScalar(SAPIN.k); stuff.add(tree.vert); tree.vert.traverse((o) => { o.castShadow = false; if (o.isMesh && o.position.z === -1.5 && o.position.y > 100) star = o; }); patch(stuff, SAPIN.x, 0.35, SAPIN.z, 58, 58, 0x000000, 0.7);
  // the autopsy's glow, behind the chair wherever the camera is: a warm wall lost in the dark, that meets the floor in the dark
  const glowM = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: { uK: { value: 1 }, uX: { value: 0 } }, vertexShader: "varying vec3 vW; void main() { vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }",
    fragmentShader: "uniform float uK, uX; varying vec3 vW; void main() { vec2 c = normalize(-cameraPosition.xz + 1e-4), f = normalize(vW.xz); float a = acos(clamp(dot(c, f), -1.0, 1.0)), y = (vW.y - 70.0) / 180.0, r = a * a * 3.6 + y * y; gl_FragColor = vec4((vec3(0.34, 0.243, 0.152) * mix(1.0, 0.55, uX) * exp(-r * 2.2) + vec3(0.085, 0.066, 0.046) * exp(-r * 0.7)) * uK * smoothstep(-60.0, 80.0, vW.y) + vec3(0.010, 0.011, 0.011), 1.0); }" });
  const halo = new THREE.Mesh(new THREE.CylinderGeometry(440, 440, 1100, 96, 1, true), glowM); halo.renderOrder = -2; chambre.add(halo);
  // the marks of the question: the height the seat had, before and behind the body
  const lineM = new THREE.MeshBasicMaterial({ color: 0x5cffb0, transparent: true }), line = new THREE.Group(); chambre.add(line); for (const [a, b] of [[-88, -58], [50, 84]]) { put(line, box(0.7, 0.7, b - a, 0.2), lineM, -30, 0, (a + b) / 2); put(line, box(0.7, 6, 0.8, 0.2), lineM, -30, 0, a < 0 ? b : a); }

  const KEY = lamp(rig, 0xffe2bd, [-190, 215, 210], 0, { aim: [0, 60, -10], angle: 0.55, soft: 1, shadow: 2048, near: 60, far: 900 }); KEY.shadow.normalBias = 0.6;
  const SCR = lamp(rig, 0xdfe9ea, [0, 118, -70], 0), CHEVET = lamp(rig, 0xffb872, [110, 70, 60], 0), ARB = lamp(rig, 0xffab58, [118, 80, -4], 0), SOL = lamp(rig, 0xffe9cf, [-95, 26, 105], 0);
  const at = (l, x, y, z, k, hex) => { l.position.set(x, y, z); l.intensity = k; l.color.setHex(hex); };
  const key = (x, y, z, tx, ty, tz, k, hex, angle) => { KEY.position.set(x, y, z); KEY.target.position.set(tx, ty, tz); KEY.intensity = k; KEY.color.setHex(hex); KEY.angle = angle; };
  return {
    chambre, rue, rig, A,
    update(p, time = 0, px) {
      const night = p.nuit > 0.5; stuff.visible = !night; halo.visible = night; glowM.uniforms.uK.value = Math.min(1, p.nuit * 2 - 1); glowM.uniforms.uX.value = p.xray; U.uFade.value = 1 - 0.55 * p.xray; U.uNuit.value = night ? 1 : 0; U.uScr.value = 0.9 * p.ecran; U.uLamp.value = p.lampe;
      if (chambre.visible && !night) { tree.update(ARBRE, time, px); star.visible = time >= 6.36; M.scr.uniforms.uT.value = time; M.scr.uniforms.uK.value = 0.04 + 0.86 * p.ecran; M.shade.value = 1.25 * p.lampe; M.pools[0].material.uniforms.uK.value = 0.26 * p.ecran; M.pools[1].material.uniforms.uK.value = 0.5 * p.lampe; M.disc.material.color.setHex(0xffc98a).multiplyScalar(0.1 + 1.3 * p.lampe); }
      line.visible = p.trait > 0.01; lineM.opacity = p.trait; line.position.y = assiseY(p.traitY) + 1;
      if (rue.visible) street(p, time, px);
    },
    light(stage, p) {
      const l = stage.lights, n = p.nuit > 0.5, L = p.lampe; l.key.intensity = 0; l.fill.intensity = 0; stage.scene.fog.color.setHex(0x070a0c); stage.scene.fog.density = 0.00002; l.rim.color.setHex(0xffd9ae);
      if (p.set === SET.RUE) {
        l.hemi.intensity = 0.28; l.rim.intensity = 0.5; key(AUTO.x + 150, 520, AUTO.z + 230, AUTO.x, 30, AUTO.z + 60, 520000, 0xffcf96, 0.62);
        const on = Math.min(1, p.phares), b = Math.max(0, p.phares - 1), hit = Math.exp(-(((b - 0.58) / 0.22) ** 2)); at(SCR, AUTO.x - 60, 60, AUTO.z + 330, 16000 * on, 0xfff0d8); at(CHEVET, -30, 122, 62, 5200 * (0.25 + 0.75 * p.cle), 0xffd3a4); at(ARB, AUTO.x - 210, 190, AUTO.z + 330, 30000, 0xffe2c0); at(SOL, 14 - 50 * hit, 130 - 12 * hit, 120 - 60 * hit, 5200 * p.cle + 9000 * hit * on, 0xffe9cf); return;
      }
      if (n) { l.hemi.intensity = 0.12; l.rim.intensity = 0.55; key(-190, 215, 210, 0, 60, -10, 330000, 0xffe6c8, 0.2); at(SCR, 0, 118, -66, 0, 0xdfe9ea); at(CHEVET, 160, 80, 60, 0, 0xffb872); at(ARB, 116, 80, -2, 0, 0xffab58); at(SOL, -175, 34, 150, 16000, 0xffe9cf); return; }
      l.hemi.intensity = 0.05 + 0.13 * L; l.rim.intensity = 0.15 + 0.75 * L; key(-150, 226, 215, 0, 60, -10, 290000 * L, 0xffdfb8, 0.55);
      at(SCR, 0, 118, -66, 17000 * p.ecran, 0xcfe1e8); at(CHEVET, 158, 92, 34, 15000 * L, 0xffbb78); at(ARB, 112, 84, -6, 8500, 0xffab58); at(SOL, -190, 30, 150, 38000 * L, 0xffe0bc);
    },
  };
}
