// DOSSIER 082 — small tools shared by the sets (081's own, exported): matter, textures, halos, lamps. Finished: import, do not edit.
import * as THREE from "three";
import { solid, box, cyl, lathe, plate } from "@kit/build3d.js";
import { rng } from "@kit/rng.js";
export { rng, box, cyl, lathe, plate };

export const AMBER = 0xffb060;
export const clamp01 = (x) => Math.min(1, Math.max(0, x));
export const smooth = (a, b, x) => { const u = clamp01((x - a) / (b - a)); return u * u * (3 - 2 * u); };
export const mix = (a, b, k) => a + (b - a) * k;

/* ───────────────────────────────────────────── matter */

/** Painted, wooden, woven: no machining marks on it. */
export const matte = (color, o = {}) => { const m = solid(color, { rough: 0.8, env: 0.5, ...o }); m.userData.finish = false; if (o.map) m.map = o.map; return m; };
export function put(to, geo, mat, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z); m.rotation.set(rx, ry, rz);
  m.castShadow = m.receiveShadow = !!mat.isMeshStandardMaterial;
  to.add(m);
  return m;
}
/** A lamp of one place. `shadow`: only one per place casts. */
export function lamp(to, color, at, k, { aim, angle = 0.8, soft = 0.8, shadow = 0, near = 4, far = 400 } = {}) {
  const l = aim ? new THREE.SpotLight(color, k, 0, angle, soft, 2) : new THREE.PointLight(color, k, 0, 2);
  l.position.set(...at);
  if (aim) { l.target.position.set(...aim); to.add(l.target); }
  if (shadow) {
    l.castShadow = true; l.shadow.mapSize.setScalar(shadow); l.shadow.radius = 5;
    l.shadow.camera.near = near; l.shadow.camera.far = far; l.shadow.bias = -0.0006; l.shadow.normalBias = 0.25;
  }
  to.add(l);
  return l;
}
export function canvasTex(w, h, draw, { srgb = true, repeat } = {}) {
  const c = document.createElement("canvas"); c.width = w; c.height = h;
  draw(c.getContext("2d"), w, h);
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat); }
  return t;
}
/** Planks, their grain along u. `tone`: [r, g, b] of the middle value. */
export const planks = (seed, rows, tone, repeat) => canvasTex(1024, 512, (g, w, h) => {
  const R = rng(seed), H = h / rows;
  for (let i = 0; i < rows; i++) {
    let x = -R() * w * 0.6;
    while (x < w) {
      const L = w * (rows > 2 ? 0.45 + R() * 0.4 : 3), k = 0.84 + R() * 0.3;
      g.save(); g.beginPath(); g.rect(x, i * H, L, H); g.clip();
      g.fillStyle = `rgb(${tone.map((c) => Math.round(c * k)).join()})`; g.fillRect(x, i * H, L, H);
      for (let n = 0; n < 46; n++) {
        const y = i * H + R() * H, a = 0.04 + R() * 0.13, b = R() * H * 0.08;
        g.strokeStyle = R() < 0.7 ? `rgba(20,10,4,${a})` : `rgba(255,225,180,${a * 0.6})`; g.lineWidth = 0.6 + R() * 2.2;
        g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + L * 0.3, y + b, x + L * 0.6, y - b, x + L, y + b * 0.4); g.stroke();
      }
      if (rows > 2) { g.fillStyle = "rgba(8,4,2,0.45)"; g.fillRect(x, i * H, 2.5, H); g.fillRect(x, i * H, L, 2.5); }
      g.restore(); x += L;
    }
  }
}, { repeat });
/** Plaster: large quiet clouds, no pattern. */
export const plaster = (seed, tone) => canvasTex(512, 512, (g, w, h) => {
  const R = rng(seed);
  g.fillStyle = `rgb(${tone.join()})`; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 90; i++) {
    const x = R() * w, y = R() * h, r = 40 + R() * 130, k = R() < 0.5 ? "255,240,220" : "10,8,6";
    const s = g.createRadialGradient(x, y, 0, x, y, r); s.addColorStop(0, `rgba(${k},0.05)`); s.addColorStop(1, `rgba(${k},0)`);
    g.fillStyle = s; g.fillRect(0, 0, w, h);
  }
});
/** Light out of focus, or the halo of a bulb: soft points that keep their size in centimetres ([x, y, z, size]). */
export function halos(list, color, k) {
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(list.flatMap((p) => [p[0], p[1], p[2]]), 3));
  g.setAttribute("aSize", new THREE.Float32BufferAttribute(list.map((p) => p[3]), 1));
  const m = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { uColor: { value: new THREE.Color(color) }, uK: { value: k }, uPx: { value: 1920 }, uFlat: { value: 0 } },
    vertexShader: "attribute float aSize; uniform float uPx; void main() { vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * mv; gl_PointSize = clamp(aSize * uPx * 0.5 * projectionMatrix[1][1] / max(-mv.z, 1.0), 1.0, 900.0); }",
    fragmentShader: "uniform vec3 uColor; uniform float uK, uFlat; void main() { float r = clamp(length(gl_PointCoord - 0.5) * 2.0, 0.0, 1.0); float s = (0.9 * exp(-r * r * 40.0) + 0.3 * exp(-r * 5.0)) * (1.0 - r); float d = 1.0 - smoothstep(0.55, 1.0, r); gl_FragColor = vec4(uColor * uK * mix(s, d, uFlat), 1.0); }",
  });
  const o = new THREE.Points(g, m); o.renderOrder = 4; o.frustumCulled = false;
  return o;
}
/** A lit lampshade: brightest where the bulb is, quieter where the cloth turns away. */
export const shadeMat = () => new THREE.ShaderMaterial({
  side: THREE.DoubleSide,
  vertexShader: "varying vec2 v; varying vec3 n; varying vec3 e; void main() { v = uv; vec4 m = modelViewMatrix * vec4(position, 1.0); n = normalize(normalMatrix * normal); e = normalize(-m.xyz); gl_Position = projectionMatrix * m; }",
  fragmentShader: "varying vec2 v; varying vec3 n; varying vec3 e; void main() { float f = abs(dot(normalize(n), normalize(e))); float q = (v.y - 0.42) * 2.1; gl_FragColor = vec4(vec3(1.0, 0.58, 0.26) * (0.2 + 0.85 * exp(-q * q)) * (0.35 + 0.65 * f), 1.0); }",
});
export function roundRect(w, h, r) {
  const s = new THREE.Shape(), x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
  return s;
}
export function tube(to, mat, a, b, r) {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), m = put(to, cyl(r, A.distanceTo(B), 0.05, 20), mat);
  m.position.copy(A).add(B).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.sub(A).normalize());
  return m;
}

/** Small bulbs and their halo ([x, y, z, halo size]). Returns the halos (their `uK`). */
export function bulbSet(to, list, r, k) {
  const m = new THREE.InstancedMesh(new THREE.SphereGeometry(r, 14, 10), new THREE.MeshBasicMaterial({ color: new THREE.Color(0xffc27a).multiplyScalar(2) }), list.length), o = new THREE.Object3D();
  list.forEach((p, i) => { o.position.set(p[0], p[1], p[2]); o.updateMatrix(); m.setMatrixAt(i, o.matrix); });
  m.frustumCulled = false; to.add(m);
  const h = halos(list, AMBER, k); to.add(h);
  return h;
}

