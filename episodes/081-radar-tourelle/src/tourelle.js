// DOSSIER 081 — THE TURRET, shut and apart: one model, cut once. At `explode` 0 it is 080's turret (4.2 m, painted, smoked panes);
// nothing is swapped when it opens. Brief: docs/081-decors.md › tourelle.js.
//   buildTourelle() → { group, A, update(p, time, px), light(stage, p) }     group: in the ROAD's frame, at MAST, turned by HEAD.yaw
//     A  head window antenna camera projector computer back cap trace (Object3D, they ride with their part)
//     p  explode · hiAnt hiCam hiPro hiCpu (the organ named) · feed keep (what enters the computer) · guilt · burst · bench
// Head frame: origin at y = HEAD.cy, +z the front (the cars that come), −x the road. ASSEMBLY AXIS z: the front leaves first, the heart last.
import * as THREE from "three";
import { box, cyl, lathe, plate, solid, edgesOf, anchor, mergeGeometries } from "@kit/build3d.js";
import { toCreasedNormals } from "three/addons/utils/BufferGeometryUtils.js";
import { rng } from "@kit/rng.js";
import { MAST, HEAD, DEG } from "./plan.js";

const INK = 0xe9e4d8, EDGE = 0x1d2226;
/** Where each part goes (cm, at `explode` 1), when it leaves, how long it travels (fractions of `explode`). */
const GO = {
  window: { z: 148, y: 4, at: 0, span: 0.6 }, cap: { y: 14, at: 0.05, span: 0.5 }, back: { z: -8, at: 0.1, span: 0.5 },
  antenna: { z: 126, y: -27, at: 0.13, span: 0.57 }, camera: { z: 106, y: 41, at: 0.23, span: 0.56 },
  projector: { z: 86, y: 28, at: 0.33, span: 0.55 }, computer: { z: 70, at: 0.43, span: 0.55 },
};
const T = HEAD.w, Y0 = HEAD.y0 - HEAD.cy; // the head's foot in its own frame (−52)

const rrect = (w, d, r) => {
  const s = new THREE.Shape(), a = w / 2, b = d / 2;
  s.moveTo(-a + r, -b); s.lineTo(a - r, -b); s.quadraticCurveTo(a, -b, a, -b + r); s.lineTo(a, b - r); s.quadraticCurveTo(a, b, a - r, b);
  s.lineTo(-a + r, b); s.quadraticCurveTo(-a, b, -a, b - r); s.lineTo(-a, -b + r); s.quadraticCurveTo(-a, -b, -a + r, -b);
  return s;
};
const smooth = (g) => toCreasedNormals(g, 0.6); // the rounded corners turn without facets
const slab = (w, d, r, h, bevel) => smooth(plate(rrect(w, d, r), h, { bevel, round: 3, curveSegments: 14 })).rotateX(-Math.PI / 2);
/** A rectangular ring in the xy plane, from z 0 to `depth`. */
const ring = (w, h, r, t, depth, bevel = 0.3) => {
  const s = rrect(w, h, r); s.holes.push(new THREE.Path(rrect(w - 2 * t, h - 2 * t, Math.max(0.3, r - t)).getPoints(6).reverse()));
  return smooth(plate(s, depth, { bevel, round: 2, curveSegments: 8 }));
};
const at = (g, x = 0, y = 0, z = 0) => g.translate(x, y, z);
const fz = (g) => g.rotateX(Math.PI / 2); // an axis along y → along z
const plain = (g) => (g.index ? g.toNonIndexed() : g);

/** The board: pale resin, its copper tracks and pads, its printed marks (no word, no name). */
function boardTexture() {
  const c = document.createElement("canvas"); c.width = 768; c.height = 1152;
  const g = c.getContext("2d"), r = rng(81);
  g.fillStyle = "#d6d1c4"; g.fillRect(0, 0, 768, 1152);
  g.lineCap = g.lineJoin = "round";
  for (let i = 0; i < 92; i++) {
    let x = Math.round(r() * 30) * 25 + 10, y = Math.round(r() * 45) * 25 + 10;
    g.strokeStyle = i % 4 ? "rgba(120,104,78,0.55)" : "rgba(150,98,48,0.8)"; g.lineWidth = i % 4 ? 4 : 7;
    g.beginPath(); g.moveTo(x, y);
    for (let k = 0; k < 3; k++) {
      const v = 50 + Math.round(r() * 6) * 25, s = r() < 0.5 ? -1 : 1, e = r() < 0.5 ? -25 : 25;
      if (r() < 0.6) { y += s * v; g.lineTo(x, y); } else { x += s * v; g.lineTo(x, y); }
      x += e; y += Math.abs(e); g.lineTo(x, y);
    }
    g.stroke();
    g.fillStyle = "#a8713c"; g.beginPath(); g.arc(x, y, 9, 0, 7); g.fill();
    g.fillStyle = "#3a352c"; g.beginPath(); g.arc(x, y, 3.5, 0, 7); g.fill();
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
}

/** A cable that follows its two ends: a tube bent along a Bézier curve in the vertex shader. Its light (`uLit`) runs from its first end. */
function makeCable(color, radius, lit = false) {
  const N = 48, K = 10, pos = [], idx = [];
  for (let i = 0; i <= N; i++) for (let k = 0; k < K; k++) pos.push(i / N, Math.cos((k / K) * 6.28319), Math.sin((k / K) * 6.28319));
  for (let i = 0; i < N; i++) for (let k = 0; k < K; k++) { const a = i * K + k, b = i * K + ((k + 1) % K); idx.push(a, a + K, b, b, a + K, b + K); }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute("normal", new THREE.Float32BufferAttribute(pos, 3)); geo.setIndex(idx);
  const u = { uA: { value: new THREE.Vector3() }, uB: { value: new THREE.Vector3() }, uC: { value: new THREE.Vector3() }, uD: { value: new THREE.Vector3() }, uR: { value: radius }, uLit: { value: 0 }, uRun: { value: 0 }, uHue: { value: new THREE.Color(0x5cffb0) } };
  const mat = solid(color, { rough: 0.5, metal: 0.05, double: true }); mat.userData.finish = false;
  mat.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader.replace("#include <common>", `#include <common>
      uniform vec3 uA, uB, uC, uD; uniform float uR; varying float vAlong;`)
      .replace("#include <beginnormal_vertex>", `
      float q = position.x, w = 1.0 - q; vAlong = q;
      vec3 on = w * w * w * uA + 3.0 * w * w * q * uB + 3.0 * w * q * q * uC + q * q * q * uD;
      vec3 dir = 3.0 * w * w * (uB - uA) + 6.0 * w * q * (uC - uB) + 3.0 * q * q * (uD - uC);
      dir /= max(length(dir), 1e-4);
      vec3 sideways = cross(dir, abs(dir.y) > 0.9 ? vec3(1.0, 0.0, 0.0) : vec3(0.0, 1.0, 0.0)); sideways /= max(length(sideways), 1e-4);
      vec3 above = cross(sideways, dir);
      vec3 objectNormal = sideways * position.y + above * position.z;`)
      .replace("#include <begin_vertex>", "vec3 transformed = on + objectNormal * uR;");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nuniform float uLit, uRun; uniform vec3 uHue; varying float vAlong;")
      .replace("#include <emissivemap_fragment>", `
      float head = uLit * 1.15 - vAlong; // what has been reached
      float beat = 0.5 + 0.5 * cos((vAlong * 5.0 - uRun) * 6.28319);
      totalEmissiveRadiance += uHue * step(0.001, uLit) * smoothstep(0.0, 0.03, head) * (0.16 + 1.2 * beat * beat * beat + 1.4 * exp(-max(head, 0.0) * 14.0) * (1.0 - smoothstep(1.0, 1.15, uLit * 1.15)));`);
  };
  mat.customProgramCacheKey = () => "081-cable";
  const mesh = new THREE.Mesh(geo, mat); mesh.frustumCulled = false; mesh.receiveShadow = true;
  return { mesh, mat, u, lit };
}

const TRACE_V = "varying vec2 vU; void main() { vU = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }";
/** One track on the board's window: a ribbon that draws itself, a bright head, the points it went through. */
function makeTrace(bend) {
  const mat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, fog: false,
    uniforms: { uOn: { value: 0 }, uAmount: { value: 1 }, uBend: { value: bend }, uFat: { value: 0 }, uHue: { value: new THREE.Color(0x5cffb0) } },
    vertexShader: TRACE_V,
    fragmentShader: `uniform float uOn, uAmount, uBend, uFat; uniform vec3 uHue; varying vec2 vU;
      void main() {
        if (uOn * uAmount < 0.004) discard;
        float y = 1.0 - vU.y, x = vU.x - 0.5 - uBend * (y - 0.5) * (y - 0.5) * 1.2 + uBend * 0.12;
        float along = smoothstep(0.03, 0.09, y) * (1.0 - smoothstep(uOn * 0.9, uOn * 0.9 + 0.02, y));
        float core = exp(-x * x * mix(900.0, 420.0, uFat)), halo = exp(-abs(x) * 16.0) * 0.28;
        float cell = (fract(y * 6.0) - 0.5) / 6.0, dots = exp(-(x * x * 0.35 + cell * cell) * 1500.0);
        vec2 e = vec2(x, (y - uOn * 0.9) * 1.7); float head = exp(-dot(e, e) * 260.0) * step(0.05, uOn);
        vec3 c = uHue * (along * (1.15 * core + halo + 0.8 * dots) + 1.7 * head);
        float a = clamp(max(c.r, max(c.g, c.b)), 0.0, 1.0); // it covers what it crosses: it stays red over the pale board
        gl_FragColor = vec4(c / max(a, 1e-3), a * uAmount);
      }` });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(13, 17), mat); mesh.renderOrder = 7;
  return { mesh, mat };
}

export function buildTourelle() {
  const group = new THREE.Group(); group.position.set(...MAST); group.rotation.y = HEAD.yaw * DEG;
  const head = new THREE.Group(); head.position.y = HEAD.cy; group.add(head);

  /* a part: its group, its own materials (it steps back or comes forward alone), its pieces */
  const parts = {};
  const part = (name, parent = head) => {
    const g = new THREE.Group(); g.name = name; parent.add(g);
    const P = { g, mats: [], pal: {}, hi: 0 };
    P.mat = (key, color, o = {}) => {
      if (P.pal[key]) return P.pal[key];
      const m = solid(color, o); if (!o.finish) m.userData.finish = false;
      m.userData.tone = m.color.clone(); m.emissive.copy(m.color); m.emissiveIntensity = 0;
      if (o.map) { m.map = m.emissiveMap = o.map; }
      P.mats.push(m); return (P.pal[key] = m);
    };
    /** `geos`: one or several, merged. `line`: opacity of the edges; `ink`: their colour. */
    P.add = (geos, mat, line = 0, { ink = INK, width = 1.8, shadow = true, rough = 28 } = {}) => {
      const list = [geos].flat(), geo = list.length > 1 ? mergeGeometries(list.map(plain)) : list[0];
      const m = new THREE.Mesh(geo, mat); m.castShadow = shadow; m.receiveShadow = true; g.add(m);
      if (line) { const e = edgesOf(geo, { color: ink, width, opacity: line, threshold: rough }); m.add(e); if (ink === INK) edges.push([e.material, line]); }
      return m;
    };
    return (parts[name] = P);
  };
  const paints = (P) => ({
    shell: P.mat("shell", 0xb9b6ae, { rough: 0.42, metal: 0.1, coat: 0.3, coatRough: 0.55, env: 0.9 }),
    dark: P.mat("dark", 0x2d2c2a, { rough: 0.7, metal: 0.05, env: 0.6 }),
    steel: P.mat("steel", 0xc9c6be, { rough: 0.35, metal: 0.5 }),
  });
  const panes = [], edges = []; // what « on l'ouvre » lights: the smoked panes, the edges drawn in ink
  const smoked = () => { const m = solid(0x060809, { rough: 0.16, metal: 0, env: 1.7, opacity: 0.9 }); m.userData.finish = false; m.depthWrite = false; panes.push(m); return m; };
  const bolts = (list, r, h, sides = 6) => list.map(([x, y, z]) => at(fz(cyl(r, h, 0.12, sides)), x, y, z));

  /* ── the mast and what does not move */
  {
    const P = part("mast", group), { dark, steel } = paints(P);
    const mast = P.mat("mast", 0x8f8e8a, { rough: 0.5, metal: 0.25, env: 0.9 });
    const corners = [[-23, -23], [-23, 23], [23, -23], [23, 23]];
    P.add(at(slab(96, 96, 5, 16, 1.5), 0, -5, 0), P.mat("foot", 0x8b867c, { rough: 0.95 }));
    P.add([at(slab(58, 58, 4, 3, 0.6), 0, 11, 0), ...corners.flatMap(([x, z]) => [at(cyl(2.4, 3, 0.4, 6), x, 15.4, z), at(cyl(1.3, 7, 0.3, 14), x, 17, z), at(cyl(3.6, 0.6, 0.1, 20), x, 14.2, z)])], steel);
    // the four gussets that hold the mast on its plate
    const gusset = plate([[0, 0], [12, 0], [0, 20]], 1.2, { bevel: 0.2 }).translate(15, 14, -0.6);
    P.add([0, 1, 2, 3].map((k) => gusset.clone().rotateY(k * Math.PI / 2)), mast);
    P.add([at(slab(30, 30, 5, HEAD.y0 - 22, 0.6), 0, 14, 0), at(slab(33, 33, 6, 14, 1), 0, 14, 0)], mast);
    P.add([at(box(1.2, 58, 16, 0.5), -15.2, 96, 0), at(box(16, 58, 1.2, 0.5), 0, 96, 15.2)], mast, 0.25); // the hatches
    P.add([at(cyl(1.3, 1.2, 0.2, 20).rotateZ(Math.PI / 2), -16, 96, 5), at(fz(cyl(1.3, 1.2, 0.2, 20)), 5, 96, 16),
      ...[150, 238].map((y) => at(slab(31.4, 31.4, 5.4, 1.2, 0.3), 0, y, 0)), at(cyl(21, 7, 0.8, 48), 0, HEAD.y0 - 5, 0)], dark);
    P.add(at(cyl(25, 4, 0.6, 48, 29), 0, HEAD.y0 - 0.5, 0), steel);
    P.add(Array.from({ length: 12 }, (_, i) => at(cyl(1, 1.6, 0.2, 6), 23 * Math.cos(i * 0.5236), HEAD.y0 - 3.2, 23 * Math.sin(i * 0.5236))), steel);
  }
  /* ── the case: floor pan, the two rear posts, the road-side pane, the painted verge side, the dark walls */
  const mid = Y0 + 17 + 34, W = T - 19, post = HEAD.h - 30, hx = T / 2; // mid: the middle of the panes
  {
    const P = part("case"), { shell, dark, steel } = paints(P);
    P.add(at(slab(T, T, 8, 15, 1.4), 0, Y0 + 2, 0), shell, 0.35);
    P.add(at(slab(T + 0.5, T + 0.5, 8.2, 0.9, 0.2), 0, Y0 + 13.4, 0), dark); // the drip joint
    P.add([-1, 1].map((a) => at(box(9, post, 9, 3), a * (hx - 4.6), mid, -hx + 4.6)), shell, 0.22);
    P.add(at(box(1.6, post - 3, W, 0.6), hx - 1.2, mid, 0), shell, 0.3);
    P.add(Array.from({ length: 7 }, (_, i) => at(box(0.8, 1.6, 28, 0.3), hx - 0.2, mid - 10 - i * 3.6, 0)), dark);
    P.add([at(box(W + 6, 70, 1.2, 0.3), 0, mid, -hx + 8), at(box(1.2, 70, T - 12, 0.3), hx - 4, mid, -2), at(box(T - 8, 1.4, T - 8, 0.3), 0, Y0 + 17, 0)], P.mat("wall", 0x22262a, { rough: 0.92, env: 0.5 }));
    // the slides: the outer rails, screwed to the floor
    P.add([-1, 1].map((a) => at(box(3, 2, T - 10, 0.3), a * 15, Y0 + 18.4, 0)), P.mat("rail", 0x7d8287, { rough: 0.7, metal: 0.15, env: 0.5 }));
    // the pane on the road's side, its gasket, the steel lip the front closes on
    const pane = new THREE.Mesh(box(1.4, post - 3, W, 0.5), smoked()); pane.position.set(-hx + 1.8, mid, 0); pane.renderOrder = 5; P.g.add(pane);
    P.add(ring(W + 1.2, post - 2, 2, 1.7, 1.2).rotateY(-Math.PI / 2).translate(-hx + 1.7, mid, 0), dark);
    P.add([at(box(1.6, post - 4, 1.2, 0.3), -hx + 4, mid, W / 2 + 0.4), at(box(1.6, post - 4, 1.2, 0.3), hx - 4, mid, W / 2 + 0.4)], steel);
  }
  /* ── the cap */
  {
    const P = part("cap"), { shell, dark, steel } = paints(P), y = Y0 + HEAD.h;
    P.add(at(slab(T, T, 8, 17, 1.4), 0, y - 19, 0), shell, 0.35);
    P.add(at(slab(T + 5, T + 5, 9, 3.2, 1.1), 0, y - 1, 0), shell, 0.4);
    P.add([at(slab(T - 6, T - 6, 6, 1, 0.2), 0, y - 19.6, 0), at(slab(T + 0.5, T + 0.5, 8.2, 0.9, 0.2), 0, y - 3.6, 0)], dark);
    const s = []; for (const a of [-1, 1]) for (const b of [-1, 1]) s.push(at(cyl(1.5, 1, 0.25, 6), a * 26, y + 2.6, b * 26), at(cyl(1.1, 1, 0.2, 14).rotateZ(Math.PI / 2), -hx, y - 11, b * 22), at(fz(cyl(1.1, 1, 0.2, 14)), a * 22, y - 11, hx));
    P.add(s, steel);
  }
  /* ── the front: two posts, the smoked pane in its gasket */
  {
    const P = part("window"), { shell, dark, steel } = paints(P);
    P.add([-1, 1].map((a) => at(box(9, post, 9, 3), a * (hx - 4.6), mid, hx - 4.6)), shell, 0.3);
    P.add([at(box(W + 2, 4, 3, 0.6), 0, mid - post / 2 + 3, hx - 5), at(box(W + 2, 4, 3, 0.6), 0, mid + post / 2 - 5, hx - 5)], shell, 0.2);
    const pane = new THREE.Mesh(box(W, post - 3, 1.4, 0.5), smoked()); pane.position.set(0, mid, hx - 1.8); pane.renderOrder = 5; P.g.add(pane);
    P.add(at(ring(W + 1.2, post - 2, 2, 1.7, 1.2), 0, mid, hx - 1.7), dark);
    const s = []; for (const a of [-1, 1]) for (const y of [-26, 0, 26]) s.push([a * (hx - 4.6), mid + y, hx - 0.1]);
    P.add(bolts(s, 1, 0.8, 14), steel);
  }
  /* ── the door at the back */
  {
    const P = part("back"), { shell, dark, steel } = paints(P), z = -hx + 1.2;
    // glazed like the other faces (from far off, a turret IS its dark band), in a painted frame, with its hinges and its lock
    P.add(at(ring(W + 1, post - 3, 2.5, 3.6, 1.8, 0.4), 0, mid, z - 0.9), shell, 0.3);
    const pane = new THREE.Mesh(box(W - 5, post - 9, 1, 0.3), smoked()); pane.position.set(0, mid, z); pane.renderOrder = 5; P.g.add(pane);
    P.add(at(ring(W - 5.4, post - 9.4, 1.6, 1.2, 0.6, 0.15), 0, mid, z - 0.9), dark);
    P.add([...[-26, 0, 26].map((y) => at(cyl(1.3, 9, 0.3, 16), W / 2, mid + y, z - 1.2)), at(fz(cyl(1.7, 1.4, 0.3, 24)), -W / 2 + 1.6, mid, z - 1.2), at(box(1.2, 9, 2, 0.4), -W / 2 + 1.6, mid - 6, z - 1.6)], steel);
  }
  /* ── the slides that run out with the front */
  const slides = [0.34, 0.67, 1].map((k, i) => {
    const P = part("slide" + i), { steel, dark } = paints(P), w = 2.2 - i * 0.45;
    P.add([-1, 1].map((a) => at(box(w, 1.5 - i * 0.25, T - 8, 0.2), a * 15, Y0 + 18.5, 0)), i === 1 ? steel : P.mat("mid", 0x8d939a, { rough: 0.4, metal: 0.4 }));
    if (i === 2) P.add(at(box(34, 1.6, 2, 0.3), 0, Y0 + 18.5, T / 2 - 5), dark);
    return { P, k };
  });

  /* ── THE ANTENNA: a flat panel, 8 × 4 square copper patches and the tracks that feed them */
  {
    const P = part("antenna"), Y = -20.5, Z = 21;
    const face = P.mat("face", 0xc9c4b7, { rough: 0.6 }), frame = P.mat("frame", 0x9aa0a6, { rough: 0.4, metal: 0.4, finish: true });
    const copper = P.mat("copper", 0xa87850, { rough: 0.5, metal: 0.35 }), brass = P.mat("brass", 0xc79a4a, { rough: 0.35, metal: 0.5 }), dark = P.mat("dark", 0x33373c, { rough: 0.55, metal: 0.2 });
    P.add(at(box(46, 22, 2.4, 0.4), 0, Y, Z), face);
    P.add(at(ring(49, 25, 2.2, 1.9, 4), 0, Y, Z - 2), frame, 0.55, { ink: INK });
    const patches = [], tracks = [];
    for (let i = 0; i < 8; i++) for (let j = 0; j < 4; j++) {
      const x = (i - 3.5) * 5.3, y = Y + (j - 1.5) * 5;
      patches.push(at(box(3.7, 3.5, 0.5, 0.15, 1), x, y, Z + 1.35));
      if (j) tracks.push(at(box(0.55, 1.6, 0.25, 0.05, 1), x, y - 2.5, Z + 1.25));
    }
    P.add(patches, copper, 0.55, { ink: 0x5a3216, width: 1.5 }); P.add(tracks, copper);
    P.add([at(box(40, 17, 2.6, 0.5), 0, Y, Z - 2.6), ...[-16, -8, 0, 8, 16].map((x) => at(box(1, 16, 2, 0.2), x, Y, Z - 4.6))], dark);
    P.add([-10, 10].flatMap((x) => [at(fz(cyl(1.7, 3, 0.3, 6)), x, Y - 5, Z - 5), at(fz(cyl(1.2, 5, 0.2, 18)), x, Y - 5, Z - 6)]), brass);
    P.add(bolts([-1, 1].flatMap((a) => [-1, 1].map((b) => [a * 22.9, Y + b * 10.9, Z + 2.1])), 0.7, 0.5, 12), dark);
  }
  /* ── THE CAMERA: a machined body, its rings, a deep black lens */
  {
    const P = part("camera"), Y = 22.4, Z = 10;
    const body = P.mat("body", 0xcdd0d0, { rough: 0.42, metal: 0.35, finish: true }), ringM = P.mat("ring", 0xd6d2c6, { rough: 0.35, metal: 0.45, finish: true });
    const black = P.mat("black", 0x24282d, { rough: 0.5, metal: 0.25 }), deep = P.mat("deep", 0x0a0d11, { rough: 0.45, env: 1.3 }), brass = P.mat("brass", 0xc79a4a, { rough: 0.35, metal: 0.5 });
    P.add(at(box(18.5, 18.5, 14, 0.9), 0, Y, Z - 6), body, 0.5);
    P.add([-1, 1].flatMap((a) => Array.from({ length: 5 }, (_, i) => at(box(0.7, 15, 1.1, 0.2), a * 9.4, Y, Z - 11 + i * 2.5))), body);
    P.add(at(box(19.4, 19.4, 1.8, 0.5), 0, Y, Z + 1.6), ringM, 0.4, { ink: EDGE });
    // the barrel: knurled ring, two steps, a hood
    P.add(at(fz(lathe([[0, 0], [8.8, 0], [8.8, 4], [8, 4], [8, 5], [8.8, 5], [8.8, 9.2], [7.4, 9.2]], 72, { bevel: 0.25, round: 2 })), 0, Y, Z + 2.4), black, 0.45);
    P.add(Array.from({ length: 36 }, (_, i) => at(box(0.55, 0.45, 3, 0.12, 1), 0, 8.95, 0).rotateZ(i * 0.174533).translate(0, Y, Z + 4.5)), black);
    P.add(at(fz(lathe([[7.2, 0], [8.9, 0], [8.9, 1.4], [7.2, 1.4], [7.2, 0]], 72, { bevel: 0.2 })), 0, Y, Z + 11.4), ringM);
    // inside: three black steps going down to the glass
    const well = [7.2, 6.4, 5.5].map((r, i) => at(fz(lathe([[r - 0.9, 0], [r, 0], [r, 0.6]], 64, { bevel: 0.05 })), 0, Y, Z + 11.2 - i * 1.6));
    P.add(well, P.mat("well", 0x3b4148, { rough: 0.5, metal: 0.3 }), 0, { shadow: false });
    P.add(plain(new THREE.SphereGeometry(8.4, 48, 20, 0, 6.2832, 0, 0.74).rotateX(Math.PI / 2).translate(0, 0, -6.4)).translate(0, Y, Z + 7.6), deep, 0, { shadow: false });
    P.add([at(box(14, 2, 12, 0.4), 0, Y - 9.6, Z - 6), at(box(9, 3, 2.4, 0.4), 0, Y + 3, Z - 14)], black);
    P.add([at(fz(cyl(1.9, 3, 0.3, 20)), -4, Y - 3, Z - 14.2), at(fz(cyl(1.9, 3, 0.3, 20)), 4, Y - 3, Z - 14.2)], brass);
    P.add(bolts([-1, 1].flatMap((a) => [-1, 1].map((b) => [a * 7.9, Y + b * 7.9, Z + 2.7])), 0.8, 0.5, 14), black);
  }
  /* ── THE PROJECTOR: a finned block, three rows of small dark lenses */
  const PRO = { y: 3.2, z: 14, nx: 8, ny: 3, dx: 5, dy: 4.7 };
  {
    const P = part("projector"), { y: Y, z: Z } = PRO;
    const block = P.mat("block", 0x9da3a8, { rough: 0.45, metal: 0.35, finish: true }), fin = P.mat("fin", 0xc6c9ca, { rough: 0.4, metal: 0.4 });
    const face = P.mat("face", 0x1c2024, { rough: 0.6 }), rim = P.mat("rim", 0xbfbcb2, { rough: 0.35, metal: 0.45 }), eye = P.mat("eye", 0x0b0e12, { rough: 0.35, env: 1.3 }), brass = P.mat("brass", 0xc79a4a, { rough: 0.35, metal: 0.5 });
    P.add(at(box(44, 14.5, 5, 0.6), 0, Y, Z + 1.5), block, 0.4);
    P.add(at(box(40.5, 11, 9, 0.4), 0, Y, Z - 5), block);
    P.add(Array.from({ length: 17 }, (_, i) => at(box(1.05, 15, 10.4, 0.25, 1), (i - 8) * 2.62, Y, Z - 6)), fin, 0.28);
    P.add(at(box(42.4, 14.6, 0.8, 0.3), 0, Y, Z + 4.1), face);
    P.add(at(ring(45, 16.2, 1.4, 1.2, 1.5, 0.25), 0, Y, Z + 3.6), rim, 0.5);
    const cups = [], eyes = [];
    for (let i = 0; i < PRO.nx; i++) for (let j = 0; j < PRO.ny; j++) {
      const x = (i - 3.5) * PRO.dx, y = Y + (j - 1) * PRO.dy;
      cups.push(at(fz(lathe([[1.55, 0], [2.1, 0], [2.1, 1], [1.55, 1], [1.55, 0]], 28, { bevel: 0.1 })), x, y, Z + 4.4));
      eyes.push(plain(new THREE.SphereGeometry(2, 20, 8, 0, 6.2832, 0, 0.9).rotateX(Math.PI / 2).translate(0, 0, -1.2)).translate(x, y, Z + 4.5));
    }
    P.add(cups, rim); P.add(eyes, eye, 0, { shadow: false });
    P.add(at(fz(cyl(1.9, 4, 0.3, 20)), 12, Y, Z - 12.5), brass);
  }
  /* ── THE COMPUTER: the heart. An open rack, a pale board, its cooler, its window where the tracks are drawn */
  const CPU = { z: -12, panel: [0, -12.5, -6.6] };
  {
    const P = part("computer"), Z = CPU.z;
    const rack = P.mat("rack", 0x737a80, { rough: 0.4, metal: 0.4, finish: true }), board = P.mat("board", 0xffffff, { rough: 0.6, map: boardTexture() });
    const cool = P.mat("cool", 0xe4e1d8, { rough: 0.38, metal: 0.4 }), chip = P.mat("chip", 0x24282d, { rough: 0.5 }), pale = P.mat("pale", 0xd8d2c2, { rough: 0.55 });
    const brass = P.mat("brass", 0xcf9f48, { rough: 0.32, metal: 0.5 }), dark = P.mat("dark", 0x14181b, { rough: 0.75 });
    P.add([at(box(4, 63, 11, 0.7), -20.4, -1.5, Z), at(box(4, 63, 11, 0.7), 20.4, -1.5, Z)], rack, 0.5);
    P.add([at(box(37, 3, 11, 0.6), 0, 28.5, Z), at(box(37, 3, 11, 0.6), 0, -31.5, Z), at(box(37, 57, 0.8, 0.2), 0, -1.5, Z - 5)], rack, 0.4);
    // the board (its faces only carry the drawing: uv 0–1 on the front)
    const slabB = new THREE.PlaneGeometry(36.6, 56.6).translate(0, -1.5, Z + 1.55);
    P.add(at(box(36.8, 56.8, 1.4, 0.2), 0, -1.5, Z + 0.8), pale, 0.4, { ink: EDGE }); P.add(slabB, board, 0, { shadow: false });
    // the cooler: a foot, thirteen fins, its fan's round mouth
    P.add(at(box(22, 18, 1.4, 0.3), -4, 14.5, Z + 3), cool);
    P.add(Array.from({ length: 12 }, (_, i) => at(box(0.95, 18, 5.4, 0.2, 1), -4 + (i - 5.5) * 1.92, 14.5, Z + 6)), cool, 0.4, { ink: EDGE, width: 1.5 });
    P.add([at(box(6, 6, 1.4, 0.2), 13, 19.6, Z + 2.2), at(box(6, 6, 1.4, 0.2), 13, 12, Z + 2.2), at(box(12, 1.6, 3, 0.2), 10.4, 26, Z + 3)], chip, 0.35);
    // the window: a dark slate in a pale frame, big enough for two tracks
    P.add(at(box(28, 18.5, 1, 0.3), CPU.panel[0], CPU.panel[1], Z + 2.4), dark);
    P.add(at(ring(29.6, 20, 1.4, 1.2, 2, 0.25), CPU.panel[0], CPU.panel[1], Z + 1.8), cool, 0.5, { ink: EDGE });
    // the two brass inlets under it, where the echoes come in; the others above
    P.add([-10, 10].flatMap((x) => [at(fz(cyl(2, 2.4, 0.3, 6)), x, -27.4, Z + 3), at(fz(cyl(1.35, 5, 0.2, 18)), x, -27.4, Z + 4)]), brass);
    P.add([at(fz(cyl(1.7, 4, 0.3, 18)), 13.5, 5, Z + 3.4), at(fz(cyl(1.7, 4, 0.3, 18)), 7, 5 - 3.4 + 3, Z + 3.4)], brass);
    P.add(Array.from({ length: 5 }, (_, i) => at(fz(cyl(1.25, 3.4, 0.3, 20)), -16.6, 22 - i * 3.4, Z + 3.2)), pale, 0.3, { ink: EDGE });
    P.add(bolts([-1, 1].flatMap((a) => [-27, -9, 9, 25].map((y) => [a * 20.4, y, Z + 5.6])), 0.8, 0.5, 14), chip);
  }
  // the screen itself: a green ground, brighter in the middle, a fine grid. It wakes as the heart comes out
  const screenM = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, fog: false, uniforms: { uK: { value: 0 } }, vertexShader: TRACE_V,
    fragmentShader: `uniform float uK; varying vec2 vU;
      void main() { vec2 p = (vU - 0.5) * 2.0, g = abs(fract(vU * vec2(6.0, 4.0)) - 0.5);
        float edge = (1.0 - smoothstep(0.86, 1.0, abs(p.x))) * (1.0 - smoothstep(0.82, 1.0, abs(p.y)));
        float k = 0.42 * exp(-dot(p, p) * 0.9) + 0.16 + 0.22 * smoothstep(0.45, 0.5, max(g.x, g.y));
        gl_FragColor = vec4(vec3(0.11, 1.0, 0.43) * k * uK * edge, 0.85 * min(uK * 2.0, 1.0)); }` });
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(27, 17.5), screenM); screen.position.set(CPU.panel[0], CPU.panel[1], CPU.z + 3.1); screen.renderOrder = 6; parts.computer.g.add(screen);
  const you = makeTrace(0.42), him = makeTrace(0.42);
  you.mesh.position.set(-6.6, CPU.panel[1], CPU.z + 3.3); him.mesh.position.set(6.6, CPU.panel[1], CPU.z + 3.3);
  parts.computer.g.add(you.mesh, him.mesh);

  /* ── the cables: from each organ's back to the computer's inlets. They unroll as the parts slide */
  const cables = [
    { ...makeCable(0x3a3f45, 1.0, true), from: "antenna", a: [-10, -25.5, 12.5], d: [-10, -27.4, -5.5], sag: -4 },
    { ...makeCable(0x3a3f45, 1.0, true), from: "antenna", a: [10, -25.5, 12.5], d: [10, -27.4, -5.5], sag: -4 },
    { ...makeCable(0x6d7379, 0.9), from: "camera", a: [4, 19.4, -5.5], d: [13.5, 5, -6.6], sag: 5 },
    { ...makeCable(0x6d7379, 0.9), from: "projector", a: [12, 3.2, -0.5], d: [7, 4.6, -6.6], sag: -3 },
  ];
  for (const c of cables) head.add(c.mesh);

  /* ── THE FLASH, in false colour: every small lens a hot core, a tight halo around the block, a light that touches the frame */
  const fireM = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending, uniforms: { uK: { value: 0 } }, vertexShader: TRACE_V,
    fragmentShader: `uniform float uK; varying vec2 vU;
      void main() {
        vec2 p = (vU - 0.5) * vec2(110.0, 84.0), n = vec2(8.0, 3.0), s = vec2(${PRO.dx.toFixed(1)}, ${PRO.dy.toFixed(1)});
        vec2 c = clamp(floor(p / s + n * 0.5), vec2(0.0), n - 1.0), e = p - (c - (n - 1.0) * 0.5) * s;
        float r = length(e), out_ = length(max(abs(p) - n * s * 0.5 + 2.0, 0.0));
        float core = exp(-r * r * 0.55), cup = exp(-r * 0.75) * exp(-out_ * 0.55);
        float halo = exp(-out_ * 0.17) * 0.34 * (1.0 - smoothstep(24.0, 40.0, out_));
        float grow = smoothstep(0.0, 0.7, uK);
        vec3 deep = vec3(1.0, 0.1, 0.02), hot = vec3(1.0, 0.34, 0.12);
        gl_FragColor = vec4(uK * (hot * core * 2.1 + deep * (cup * 0.9 + halo * grow)), 1.0);
      }` });
  const fire = new THREE.Mesh(new THREE.PlaneGeometry(110, 84), fireM); fire.position.set(0, PRO.y, 26.5); fire.renderOrder = 8; parts.projector.g.add(fire);
  const lamp = new THREE.PointLight(0xff3a10, 0, 190, 1.6); lamp.position.set(0, PRO.y, 27); parts.projector.g.add(lamp);

  /* ── the last light in the haze, behind the parts once they are out: what is pale gets an edge, what is dark gets a ground */
  const hazeM = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending, uniforms: { uK: { value: 0 } }, vertexShader: TRACE_V,
    fragmentShader: `uniform float uK; varying vec2 vU;
      void main() { vec2 p = (vU - 0.5) * 2.0; float r = dot(p, p), k = clamp(1.0 - r, 0.0, 1.0);
        float n = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5; // no steps in the gradient
        gl_FragColor = vec4(vec3(0.15, 0.121, 0.09) * uK * k * k * (0.35 + 0.65 * exp(-r * 5.0)) + n * 0.002 * k * uK, 1.0); }` });
  const haze = new THREE.Mesh(new THREE.PlaneGeometry(760, 760), hazeM); haze.position.set(230, 60, -190); haze.rotation.y = -40 * DEG; haze.renderOrder = -1; head.add(haze);

  /* ── « on l'ouvre »: the sun low in the haze, wide and soft, behind the whole picture: the black panes and the camera stand out on it */
  const dawnM = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending, uniforms: { uK: { value: 0 } }, vertexShader: TRACE_V,
    fragmentShader: `uniform float uK; varying vec2 vU;
      void main() { vec2 p = (vU - 0.5) * 2.0; float r = length(p * vec2(1.0, 1.0)), k = 1.0 - smoothstep(0.0, 1.0, r);
        float n = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5;
        vec3 c = mix(vec3(0.6, 0.25, 0.08), vec3(1.0, 0.64, 0.33), k) * (0.34 * k * k + 0.24 * exp(-r * r * 9.0));
        gl_FragColor = vec4(uK * (c + n * 0.006 * k), 1.0); }` });
  const dawn = new THREE.Mesh(new THREE.PlaneGeometry(900, 900), dawnM); dawn.renderOrder = -1; head.add(dawn);
  // the threshold: the same evening haze over the verge, seen when the camera goes round the head on the road's side
  const eveM = dawnM.clone(), eve = new THREE.Mesh(new THREE.PlaneGeometry(2300, 1500), eveM); eve.renderOrder = -1; eve.position.set(900, HEAD.cy - 40, 60); eve.rotation.y = -Math.PI / 2; group.add(eve);
  dawn.position.set(290, 95, -300); dawn.rotation.y = -34 * DEG;

  const A = {
    head: anchor(head, 0, 0, 0), window: anchor(parts.window.g, 0, mid, hx), antenna: anchor(parts.antenna.g, 0, -20.5, 23), camera: anchor(parts.camera.g, 0, 22.4, 20),
    projector: anchor(parts.projector.g, 0, PRO.y, 19), computer: anchor(parts.computer.g, 0, 6, -6), back: anchor(parts.back.g, 0, mid, -hx), cap: anchor(parts.cap.g, 0, 46, 0), trace: anchor(you.mesh, 0, 0, 0),
  };
  // the sun runs along the axis: what flies ahead would leave the heart in its shadow
  for (const n of ["window", "projector"]) for (const m of parts[n].g.children) m.castShadow = false;
  const HI = { antenna: "hiAnt", camera: "hiCam", projector: "hiPro", computer: "hiCpu" };
  const names = Object.keys(parts), moving = Object.keys(GO);
  const WARM = new THREE.Color(0xffb36b), V = new THREE.Color(0x5cffb0), S = new THREE.Color(0xff5b2e);
  const c01 = (x) => Math.min(1, Math.max(0, x));
  // a breath to come unstuck (nothing has moved yet at 0.01), then fast, then a long arrival; no overshoot
  const go = (g, k) => { const u = c01((k - g.at) / g.span), a = c01(u / 0.16), w = 1 - u * a * a * (3 - 2 * a); return 1 - w * w * w * w; };
  // each cable's two inner points, from its ends
  const pull = (c, time) => {
    const f = parts[c.from].g.position, t = parts.computer.g.position, u = c.u;
    u.uA.value.set(c.a[0] + f.x, c.a[1] + f.y, c.a[2] + f.z); u.uD.value.set(c.d[0] + t.x, c.d[1] + t.y, c.d[2] + t.z);
    const L = Math.max(6, u.uA.value.z - u.uD.value.z), r = Math.min(L * 0.4, 26);
    u.uB.value.set(u.uA.value.x, u.uA.value.y + c.sag * 0.4, u.uA.value.z - r); u.uC.value.set(u.uD.value.x, u.uD.value.y + c.sag, u.uD.value.z + r);
    u.uRun.value = time * 1.1;
  };

  return {
    group, A,
    update(p, time) {
      head.rotation.y = -30 * DEG * p.turn;
      const tight = 1 - 0.2 * p.reveal;
      const k = p.explode, any = Math.max(p.hiAnt, p.hiCam, p.hiPro, p.hiCpu);
      for (const n of moving) {
        const g = GO[n], e = go(g, k), o = parts[n].g.position;
        o.z = (g.z ?? 0) * e * (n === "camera" || n === "projector" ? tight - 0.07 * p.reveal : tight) + (HI[n] ? 6 * p[HI[n]] * c01(k) : 0); o.y = (g.y ?? 0) * e;
      }
      for (const s of slides) s.P.g.position.z = s.k * GO.window.z * go(GO.window, k) * tight;
      // the organ named comes up in its own colours, the rest goes down a tone
      for (const n of names) {
        const h = HI[n] ? p[HI[n]] : 0, dim = 1 - 0.5 * any * (1 - h);
        for (const m of parts[n].mats) { m.color.copy(m.userData.tone).multiplyScalar(dim); m.emissiveIntensity = 0.08 * h; }
      }
      const open = k > 0.001;
      for (const c of cables) { c.mesh.visible = open; if (open) pull(c, time); if (c.lit) c.u.uLit.value = c01(p.feed / 0.6) * (1 - p.keep); }
      // the two echoes, drawn on the slate; then yours alone, which leaves it
      const drawn = c01((p.feed - 0.45) / 0.55);
      you.mat.uniforms.uOn.value = him.mat.uniforms.uOn.value = drawn;
      him.mat.uniforms.uAmount.value = 1 - p.keep;
      you.mat.uniforms.uHue.value.copy(V).lerp(S, p.guilt * c01(p.keep * 2));
      const q = p.keep * p.keep * (3 - 2 * p.keep); // it stays on the screen: it comes to the middle, larger and thicker, as his goes out
      you.mesh.position.x = -6.6 * (1 - q); you.mesh.scale.set(1 + 1.05 * q, 1 + 0.06 * q, 1); you.mat.uniforms.uFat.value = q;
      you.mesh.visible = him.mesh.visible = drawn > 0.004;
      const r = p.reveal * (0.3 + 0.7 * c01(k * 2));
      dawnM.uniforms.uK.value = r; dawn.visible = r > 0.004;
      eveM.uniforms.uK.value = 0.9 * p.gold; eve.visible = p.gold > 0.004;
      screenM.uniforms.uK.value = go(GO.computer, k) * (0.3 + 0.7 * p.reveal) * (1 - 0.6 * p.keep); screen.visible = k > GO.computer.at;
      for (const m of panes) m.opacity = 0.9 - 0.2 * p.reveal;
      for (const [m, w] of edges) m.opacity = w + (0.9 - w) * 0.75 * p.reveal;
      hazeM.uniforms.uK.value = p.bench * (0.45 + 0.55 * c01(k * 1.6)); haze.visible = p.bench > 0.01;
      fireM.uniforms.uK.value = p.burst; fire.visible = p.burst > 0.004; lamp.intensity = 2600 * p.burst;
    },
    light(stage, p) {
      if (p.gold > 0.001) { stage.lights.rim.color.lerp(WARM, p.gold); stage.lights.rim.intensity *= 1 + 0.5 * p.gold; stage.lights.hemi.intensity *= 1 + 0.5 * p.gold; }
      if (p.bench < 0.01) return;
      stage.lights.key.intensity = 2.5 * p.bench;
      stage.lights.rim.intensity *= 1 - 0.7 * p.bench; // it grazes the case floor
      stage.lights.fill.intensity *= 1 - p.bench; // its blue shows as a lamp in the panes
      stage.lights.hemi.intensity *= 1 - 0.5 * p.bench;
    },
  };
}
