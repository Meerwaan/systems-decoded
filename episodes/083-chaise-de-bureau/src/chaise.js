// DOSSIER 083 — THE HERO: the gaming chair, solid and painted. docs/083-decors.md › chaise.js
//   buildChaise() → { group, lift, A, update(p, time, px) }
//     group   the whole chair, standing on the origin, facing −z · lift the group that goes down (seat, back, arms, plate, lever): world.js hangs nothing on it
//     A       anchors for the labels: manette, assise, pied, castor
//   reads    descente (assiseY) · eclate (PIECES.assise, .mecanisme) · xray 0 solid → 1 glass (a plane sweeps the chair from the headrest to the floor; the lever stays solid)
//            · manette 0 let go → 1 pulled · personne (the foam gives under the sitter) · elan (the back and the arms have a degree or two of play)
// The COLUMN (sleeve, tube, inside) is verin.js's, closed or open: never drawn here, a cylinder of radius 3.3 stays free from the floor to the plate.
//
// HOW IT IS MADE: the upholstery is a distance field turned into a mesh once (`skinOf`), its panels, seams and stitches are painted on a canvas
// projected flat on it (`paint`): crisp borders, no facets. Everything hard is baked: one mesh per moving node and per matter.
import * as THREE from "three";
import { toCreasedNormals } from "three/addons/utils/BufferGeometryUtils.js";
import { glass, asShell, fatLine } from "@kit/build3d.js";
import { DEG, PIED, BRANCHE0, assiseY, tubeHaut, PIECES, clamp01, smooth, mix } from "./plan.js";
import { matte, box, cyl, lathe, plate, roundRect, canvasTex, rng } from "./outils.js";

/** « On l'ouvre »: the travels of plan.js › PIECES, on a gentler start and a longer run than its `part` (half the speed at the worst frame: no trail).
 *  The seat stays ahead of the plate, the plate ahead of the valve, at every instant. */
const COURSES = { assise: { at: 0, span: 0.76 }, mecanisme: { at: 0.02, span: 0.76 } };
const run = (k, e) => PIECES[k].by[1] * (1 - Math.pow(1 - Math.pow(clamp01((e - COURSES[k].at) / COURSES[k].span), 1.25), 2.1));

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const CREAM = "#e6dcc6", BLACK = "#3b3c3b", THREAD = "#efe6d2";

/* ───────────────────────────────────────────── soft shapes: a distance field, meshed once */

/** A closed outline through half of its points [half width, along], mirrored, sampled fine. */
function outline(half, n = 110) {
  const right = half.map(([w, y]) => V(w, y, 0)), left = half.filter(([w]) => w > 0.01).reverse().map(([w, y]) => V(-w, y, 0));
  return new THREE.CatmullRomCurve3([...right, ...left], true, "centripetal").getSpacedPoints(n).slice(0, n).map((p) => [p.x, p.y]);
}
/** Signed distance to a closed outline: negative inside. While a field is being sampled (`rough`), read off a grid: ten times faster, the exact one then places the vertices. */
let rough = false;
function toOutline(P, x, y) {
  if (!rough) return exactly(P, x, y);
  const n = 160, x0 = -32, y0 = -32, h = 0.76, g = P.grid ??= Float32Array.from({ length: n * n }, (_, i) => exactly(P, x0 + (i % n) * h, y0 + Math.floor(i / n) * h));
  const u = Math.min(n - 1.01, Math.max(0, (x - x0) / h)), v = Math.min(n - 1.01, Math.max(0, (y - y0) / h)), i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j, q = i + n * j;
  return (g[q] * (1 - a) + g[q + 1] * a) * (1 - b) + (g[q + n] * (1 - a) + g[q + n + 1] * a) * b;
}
function exactly(P, x, y) {
  let d = 1e9, s = 1;
  for (let i = 0, j = P.length - 1; i < P.length; j = i++) {
    const [ax, ay] = P[i], [bx, by] = P[j], ex = bx - ax, ey = by - ay, wx = x - ax, wy = y - ay, k = Math.min(1, Math.max(0, (wx * ex + wy * ey) / (ex * ex + ey * ey)));
    const qx = wx - ex * k, qy = wy - ey * k; d = Math.min(d, qx * qx + qy * qy);
    const a = y >= ay, b = y < by, c = ex * wy > ey * wx; if ((a && b && c) || (!a && !b && !c)) s = -s;
  }
  return s * Math.sqrt(d);
}
/** An outline given a thickness, its border rolled with a radius `r`. */
const rolled = (d, t, r) => { const a = d + r, b = t + r; return Math.min(Math.max(a, b), 0) + Math.hypot(Math.max(a, 0), Math.max(b, 0)) - r; };
const slot = (x, y, w, h, r) => { const a = Math.abs(x) - w + r, b = Math.abs(y) - h + r; return Math.min(Math.max(a, b), 0) + Math.hypot(Math.max(a, 0), Math.max(b, 0)) - r; };
const bell = (x, w) => Math.exp(-(x * x) / (w * w));

/** The surface f = 0 in a box, one vertex per cell it crosses, each then slid onto it: smooth at a coarse step. */
function skinOf(f, lo, hi, h, uv) {
  const n = lo.map((a, i) => Math.ceil((hi[i] - a) / h) + 1), [nx, ny, nz] = n, S = new Float32Array(nx * ny * nz), id = new Int32Array(nx * ny * nz).fill(-1), at = (i, j, k) => i + nx * (j + ny * k);
  rough = true;
  for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) S[at(i, j, k)] = f(lo[0] + i * h, lo[1] + j * h, lo[2] + k * h);
  rough = false;
  const pos = [], nor = [], tex = [], idx = [], g = [0, 0, 0], e = 0.12;
  const grad = (x, y, z) => { g[0] = f(x + e, y, z) - f(x - e, y, z); g[1] = f(x, y + e, z) - f(x, y - e, z); g[2] = f(x, y, z + e) - f(x, y, z - e); const l = Math.hypot(...g) || 1; g[0] /= l; g[1] /= l; g[2] /= l; return l / (2 * e); };
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    let x = 0, y = 0, z = 0, c = 0;
    const cross = (a, b, p, q) => { const u = S[a], v = S[b]; if (u < 0 !== v < 0) { const t = u / (u - v); x += p[0] + (q[0] - p[0]) * t; y += p[1] + (q[1] - p[1]) * t; z += p[2] + (q[2] - p[2]) * t; c++; } };
    for (let m = 0; m < 4; m++) { const a = m & 1, b = m >> 1; cross(at(i, j + a, k + b), at(i + 1, j + a, k + b), [0, a, b], [1, a, b]); cross(at(i + a, j, k + b), at(i + a, j + 1, k + b), [a, 0, b], [a, 1, b]); cross(at(i + a, j + b, k), at(i + a, j + b, k + 1), [a, b, 0], [a, b, 1]); }
    if (!c) continue;
    let X = lo[0] + (i + x / c) * h, Y = lo[1] + (j + y / c) * h, Z = lo[2] + (k + z / c) * h;
    for (let s = 0; s < 2; s++) { const v = f(X, Y, Z), l = Math.max(0.3, grad(X, Y, Z)), m = Math.max(-h * 0.4, Math.min(h * 0.4, v / l)); X -= g[0] * m; Y -= g[1] * m; Z -= g[2] * m; }
    grad(X, Y, Z); id[at(i, j, k)] = pos.length / 3; pos.push(X, Y, Z); nor.push(g[0], g[1], g[2]); tex.push(...uv(X, Y, Z));
  }
  const quad = (a, b, c, d, flip) => { if (Math.min(a, b, c, d) < 0) return; if (flip) idx.push(a, c, b, a, d, c); else idx.push(a, b, c, a, c, d); };
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
    const o = S[at(i, j, k)] < 0;
    if (o !== S[at(i + 1, j, k)] < 0) quad(id[at(i, j - 1, k - 1)], id[at(i, j, k - 1)], id[at(i, j, k)], id[at(i, j - 1, k)], !o);
    if (o !== S[at(i, j + 1, k)] < 0) quad(id[at(i - 1, j, k - 1)], id[at(i - 1, j, k)], id[at(i, j, k)], id[at(i, j, k - 1)], !o);
    if (o !== S[at(i, j, k + 1)] < 0) quad(id[at(i - 1, j - 1, k)], id[at(i, j - 1, k)], id[at(i, j, k)], id[at(i - 1, j, k)], !o);
  }
  const geo = new THREE.BufferGeometry(); geo.setIndex(idx);
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3)); geo.setAttribute("uv", new THREE.Float32BufferAttribute(tex, 2));
  return geo;
}

/* ───────────────────────────────────────────── the upholsterer's canvas: colour and relief drawn together, in centimetres */
function paint(x0, x1, y0, y1, k, seed, draw) {
  const w = Math.round((x1 - x0) * k), h = Math.round((y1 - y0) * k);
  const both = (relief) => canvasTex(w, h, (g) => {
    g.fillStyle = relief ? "#808080" : BLACK; g.fillRect(0, 0, w, h);
    if (relief) { const R = rng(seed); for (let i = 0; i < w * h / 26; i++) { const c = R() < 0.5 ? 104 : 148; g.fillStyle = `rgba(${c},${c},${c},0.5)`; g.fillRect(R() * w, R() * h, 1 + R() * 2.4, 1 + R() * 2.4); } }
    g.setTransform(k, 0, 0, -k, -x0 * k, y1 * k); g.lineJoin = g.lineCap = "round";
    const line = (P, close) => { g.beginPath(); P.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); if (close) g.closePath(); };
    draw({
      panel: (P, color) => { line(P, true); if (!relief) { g.fillStyle = color; g.fill(); } g.lineWidth = 0.42; g.strokeStyle = relief ? "#282828" : "rgba(8,9,10,0.75)"; g.stroke(); },
      seam: (P, close) => { line(P, close); g.lineWidth = 0.42; g.strokeStyle = relief ? "#282828" : "rgba(8,9,10,0.6)"; g.stroke(); },
      stitch: (P, color = THREAD, close = false, wide = 0.2) => { line(P, close); g.setLineDash([0.62, 0.42]); g.lineCap = "butt"; g.lineWidth = wide; g.strokeStyle = relief ? "#c8c8c8" : color; g.stroke(); g.setLineDash([]); g.lineCap = "round"; },
      stripe: (P, wide, color) => { line(P); if (!relief) { g.lineWidth = wide; g.strokeStyle = color; g.lineCap = "butt"; g.stroke(); g.lineCap = "round"; } },
      groove: (P, wide, dark) => { if (!relief) return; line(P); g.lineWidth = wide; g.strokeStyle = dark; g.stroke(); },
    });
  }, { srgb: !relief });
  return { map: both(false), bump: both(true), uv: (a, b) => [(a - x0) / (x1 - x0), (b - y0) / (y1 - y0)] };
}
const mirrored = (P) => P.map(([x, y]) => [-x, y]);
const sample = (a, b, n, f) => Array.from({ length: n + 1 }, (_, i) => f(a + ((b - a) * i) / n));

/* ───────────────────────────────────────────── hard parts */

/** A piece swept along points: `at(t)` → { c: [x, y, z], s: [across], u: [up], w, h }, the section a list of [−1…1, −1…1]. */
function sweep(section, n, at) {
  const pos = [], idx = [], m = section.length;
  for (let i = 0; i <= n; i++) { const { c, s, u, w, h } = at(i / n); for (const [a, b] of section) pos.push(c[0] + s[0] * a * w + u[0] * b * h, c[1] + s[1] * a * w + u[1] * b * h, c[2] + s[2] * a * w + u[2] * b * h); }
  for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const a = i * m + j, b = i * m + ((j + 1) % m); idx.push(a, b, a + m, b, b + m, a + m); }
  const g = new THREE.BufferGeometry(); g.setIndex(idx); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  return toCreasedNormals(g, 34 * DEG);
}
const quat = new THREE.Quaternion(), eul = new THREE.Euler();
const placeOf = (x, y, z, rx, ry, rz) => new THREE.Matrix4().compose(V(x, y, z), quat.setFromEuler(eul.set(rx, ry, rz, "YXZ")).clone(), V(1, 1, 1));
/** Position and normal alone, unrolled, moved by a matrix. */
function bare(geo, m) {
  const g = geo.index ? geo.toNonIndexed() : geo, o = new THREE.BufferGeometry();
  o.setAttribute("position", g.attributes.position.clone()); o.setAttribute("normal", g.attributes.normal.clone());
  return m ? o.applyMatrix4(m) : o;
}
function joined(list) {
  const o = new THREE.BufferGeometry();
  for (const k of ["position", "normal"]) { const a = new Float32Array(list.reduce((s, g) => s + g.attributes[k].array.length, 0)); let i = 0; for (const g of list) { a.set(g.attributes[k].array, i); i += g.attributes[k].array.length; } o.setAttribute(k, new THREE.BufferAttribute(a, 3)); }
  return o;
}
/** Something that moves in one piece: a list of geometries and their matter, baked at the end. */
class Node extends THREE.Group {
  constructor(to) { super(); this.items = []; to.add(this); }
  put(geo, mat, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) { this.items.push([geo, mat, placeOf(x, y, z, rx, ry, rz)]); return this; }
  rod(mat, a, b, r, bevel = 0.05) { const A = V(...a), B = V(...b), l = A.distanceTo(B); this.items.push([cyl(r, l, bevel, 28), mat, new THREE.Matrix4().compose(A.clone().add(B).multiplyScalar(0.5), new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), B.clone().sub(A).normalize()), V(1, 1, 1))]); return this; }
  /** Several pieces already placed, again elsewhere. */
  copy2(items, x, y, z, ry) { const m = placeOf(x, y, z, 0, ry, 0); for (const [g, mt, q] of items) this.items.push([g, mt, m.clone().multiply(q)]); return this; }
}

export function buildChaise() {
  const group = new THREE.Group(), lift = new THREE.Group(); group.add(lift);
  /* ── matter: every one of them can be swept away by the X-ray's plane */
  const wipe = { value: 999 }, scan = { value: 0 }, bounce = { value: 0 }, solids = [], glasses = [], lines = [];
  const swept = (m, cut = wipe, front = scan) => {
    m.onBeforeCompile = (s) => {
      s.uniforms.uWipe = cut; s.uniforms.uScan = front; s.uniforms.uBounce = bounce;
      s.vertexShader = "varying float vWy; varying vec2 vWx;\n" + s.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\nvWx = (modelMatrix * vec4(position, 1.0)).xz; vWy = (modelMatrix * vec4(position, 1.0)).y;");
      s.fragmentShader = "varying float vWy; varying vec2 vWx; uniform float uWipe, uScan, uBounce;\n" + s.fragmentShader.replace("#include <clipping_planes_fragment>", "#include <clipping_planes_fragment>\nif (vWy > uWipe) discard;")
        // the parquet sends the lamp back up: what looks at the floor is lit by it, more on the side of the lamp
        .replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\n{ float down = max(0.0, -inverseTransformDirection(normal, viewMatrix).y); totalEmissiveRadiance += diffuseColor.rgb * vec3(1.0, 0.8, 0.58) * uBounce * down * (0.35 + 0.65 * smoothstep(-34.0, 26.0, dot(vWx, vec2(-0.7, 0.7)))); }")
        .replace("#include <opaque_fragment>", "#include <opaque_fragment>\ngl_FragColor.rgb += vec3(0.8, 0.76, 0.66) * uScan * (1.0 - smoothstep(0.0, 2.2, uWipe - vWy));");
    };
    m.customProgramCacheKey = () => "083-wipe"; return m;
  };
  const M = (c, o) => swept(matte(c, o)), kept = (c, o) => swept(matte(c, o), { value: 9999 }, { value: 0 });
  const cast = M(0x596063, { rough: 0.38, metal: 0.4, env: 1.5 }), alu = M(0xa2a8aa, { rough: 0.32, metal: 0.45, env: 1.4 }), aluDark = M(0x71797d, { rough: 0.42, metal: 0.4, env: 1.2 }), steel = M(0xa3a9aa, { rough: 0.4, metal: 0.4, env: 1.2 });
  const plastic = M(0x41484c, { rough: 0.42, env: 1.1 }), hoodM = M(0x4b5358, { rough: 0.25, env: 1.5 }), gum = M(0x2f3538, { rough: 0.55, env: 0.9 }), tray = M(0x868b8a, { rough: 0.55, env: 0.8 }), ribM = M(0xb9b8b0, { rough: 0.5, env: 0.9 });
  const cream = M(0xddd2bb, { rough: 0.5, env: 0.8 }), dark = M(0x23282b, { rough: 0.6, env: 0.7 }), pad = M(0x3b4246, { rough: 0.5, env: 1 });
  const lever = kept(0xe4dac4, { rough: 0.35, env: 1.1 }), leverRod = kept(0xc3c8c8, { rough: 0.28, metal: 0.45, env: 1.5 }); // the lever is never glass: the film speaks of it to the end
  const leather = (T) => M(0xffffff, { rough: 0.44, env: 1, map: T.map }), hide = (T, k = 1.6) => { const m = leather(T); m.bumpMap = T.bump; m.bumpScale = k; return m; };

  const base = new Node(group), seat = new Node(lift), mech = new Node(lift), foam = new Node(seat), back = new Node(seat), arms = [-1, 1].map((s) => { const a = new Node(seat); a.position.set(s * 22, 55, 13); a.userData.s = s; return a; }), hand = new Node(mech), bolts = new Node(lift);
  const skins = []; // [node, geometry, matter]: the painted ones, not baked with the rest

  /* ═════════════ THE BASE: five cast legs, five twin castors */
  const RIB = [[0, 1], [0.3, 1], [0.38, 0.8], [0.6, 0.8], [0.7, 0.9], [0.92, 0.45], [1, -0.1], [0.96, -1], [0.72, -1], [0.62, -0.1], [0, -0.1]], ribs = [...RIB, ...mirrored(RIB).reverse().slice(1, -1)].reverse();
  const legY = (t) => 8.7 + 2.7 * Math.pow(1 - t, 1.6), legH = (t) => mix(3.1, 1.35, smooth(0, 0.95, t)), legW = (t) => mix(3.5, 2.15, smooth(0, 0.8, t));
  const castorKit = (() => {
    const it = [], add = (g, m, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => it.push([g, m, placeOf(x, y, z, rx, ry, rz)]), r = PIED.castor, wy = r, wz = 1.7;
    const tyre = lathe([[2.4, -1.05], [2.95, -1.05], [3.14, -0.8], [r, -0.35], [r - 0.12, -0.28], [r - 0.12, -0.16], [r, -0.09], [r, 0.09], [r - 0.12, 0.16], [r - 0.12, 0.28], [r, 0.35], [3.14, 0.8], [2.95, 1.05], [2.4, 1.05]], 72, { crease: 30 });
    const rim = lathe([[0, -1], [2.42, -1], [2.42, 0.92], [2.2, 1], [2.02, 0.82], [1.9, 0.42], [1.05, 0.34], [0.95, 0.62], [0, 0.62]], 60, { bevel: 0.05 }), ring = lathe([[2.06, 0.9], [2.42, 0.9], [2.42, 1.1], [2.3, 1.18], [2.1, 1.12]], 60, { crease: 40 });
    for (const s of [-1, 1]) {
      const rz = -s * Math.PI / 2, x = s * 1.72;
      add(tyre, gum, x, wy, wz, 0, 0, rz); add(rim, aluDark, x, wy, wz, 0, 0, rz); add(ring, cream, x, wy, wz, 0, 0, rz); add(cyl(0.78, 0.5, 0.12, 32), alu, x + s * 0.72, wy, wz, 0, 0, rz); add(cyl(0.32, 0.2, 0.04, 6), dark, x + s * 0.95, wy, wz, 0, 0, rz);
      for (let i = 0; i < 5; i++) { const a = (i * Math.PI * 2) / 5 + 0.3; add(box(0.34, 1.25, 0.42, 0.08), alu, x + s * 0.56, wy + Math.cos(a) * 1.45, wz + Math.sin(a) * 1.45, a, 0, 0); }
    }
    const arc = new THREE.Shape(); arc.absarc(0, 0, r + 0.6, 0.12, Math.PI * 0.8, false); arc.absarc(0, 0, r + 0.2, Math.PI * 0.8, 0.12, true); arc.closePath();
    add(plate(arc, 5.1, { bevel: 0.16, curveSegments: 40 }), hoodM, -2.55, wy, wz, 0, Math.PI / 2, 0); // the hood, over both wheels, open behind
    const web = new THREE.Shape(); web.absarc(0, 0, r + 0.3, -0.2, Math.PI * 0.84, false); web.lineTo(-1, -0.6); web.lineTo(1, -0.8); web.closePath();
    add(plate(web, 0.9, { bevel: 0.1, curveSegments: 30 }), hoodM, -0.45, wy, wz, 0, Math.PI / 2, 0);
    add(cyl(1.25, 1.5, 0.2, 32), hoodM, 0, 6.9, 0); add(cyl(0.62, 2.4, 0.1, 24), alu, 0, 7.7, 0); add(cyl(0.45, 5.6, 0.08, 20), steel, 0, wy, wz, 0, 0, Math.PI / 2);
    return it;
  })();
  const swivel = [0.87, 2.0, 3.6, 0.7, 1.4];
  for (let i = 0; i < 5; i++) {
    const a = BRANCHE0 * DEG + (i * Math.PI * 2) / 5, x = Math.sin(a), z = Math.cos(a);
    base.put(sweep(ribs, 26, (t) => { const r = mix(4.2, PIED.r - 0.6, t); return { c: [x * r, legY(t), z * r], s: [z, 0, -x], u: [0, 1, 0], w: legW(t), h: legH(t) }; }), cast);
    for (const s of [-1, 1]) base.put(sweep([[-1, -1], [1, -1], [1, 1], [-1, 1]].reverse(), 20, (t) => { const q = mix(0.2, 0.9, t), r = mix(4.2, PIED.r - 0.6, q); return { c: [x * r + z * s * legW(q) * 0.49, legY(q) + legH(q) * 0.82, z * r - x * s * legW(q) * 0.49], s: [z, 0, -x], u: [0, 1, 0], w: 0.2 + 0.12 * Math.sin(Math.PI * t), h: 0.09 }; }), dark); // the inlay in the moulding
    base.put(cyl(2.35, 2.9, 0.4, 44), cast, x * PIED.r, 8.75, z * PIED.r).put(lathe([[1.5, 10.1], [2.0, 10.1], [1.9, 10.42], [0, 10.55]], 36, { crease: 40 }), plastic, x * PIED.r, 0, z * PIED.r);
    base.copy2(castorKit, x * PIED.r, 0, z * PIED.r, a + swivel[i]);
  }
  base.put(lathe([[3.36, 5.4], [5.6, 5.4], [6.6, 6.6], [6.9, 9.4], [6.5, 12.6], [5.4, 14.1], [4.9, 14.3], [4.7, 15.6], [3.36, 15.6], [3.36, 5.4]], 80, { bevel: 0.22, round: 2 }), cast).put(lathe([[4.75, 14.5], [5.1, 14.6], [5.1, 15.2], [4.75, 15.3]], 64, { crease: 30 }), dark);

  /* ═════════════ THE SEAT, drawn at descente 0 */
  const top = assiseY(0), plateY = tubeHaut(0); // 58.5, 52.5
  const rim = outline([[0, -27], [12, -26.8], [20, -25.2], [24.4, -20], [26, -8], [26.2, 4], [25, 14], [21, 20.4], [12, 22], [0, 22]]);
  const bolster = (ax, z) => bell(ax - 21, 4.6) * mix(0.42, 1, smooth(-26, -12, z));
  const seatF = (x, y, z) => { const ax = Math.abs(x), hi = 56.7 + 6.2 * bolster(ax, z) - 0.5 * bell(ax - 15.8, 0.9), lo = 55 + 1.9 * (ax / 26) ** 3; return rolled(toOutline(rim, x, z), Math.abs(y - (hi + lo) / 2) - (hi - lo) / 2, 1.5 + 0.9 * smooth(15, 21, ax)); };
  const inner = (z) => 15.8 + 0.6 * smooth(0, -20, z);
  const seatT = paint(-28, 28, -29, 24, 26, 5, (g) => {
    const side = [...sample(-29, 24, 20, (z) => [inner(z), z]), [28, 24], [28, -29]];
    for (const P of [side, mirrored(side)]) { g.panel(P, CREAM); g.stitch(P.slice(0, 21).map(([x, z]) => [x + Math.sign(x) * 0.75, z]), "#8d8472"); g.stitch(P.slice(0, 21).map(([x, z]) => [x + Math.sign(x) * 1.25, z]), "#8d8472"); }
    for (const s of [-1, 1]) { const Q = [[s * 16.5, -9], [s * 28, -13]]; g.seam(Q); g.stitch(Q.map(([x, z]) => [x, z + 0.7]), "#8d8472"); } // the bolster is sewn of two pieces
  });
  skins.push([seat, skinOf(seatF, [-28, 53, -29], [28, 65.5, 24], 0.85, (x, y, z) => seatT.uv(x, z)), hide(seatT)]);
  const cushion = outline([[0, -27.9], [9, -27.7], [14.6, -26], [16, -20], [15.6, 0], [15.4, 14], [13, 17.6], [0, 18.2]]);
  const quilt = (g, x0, x1, y0, y1, step) => { for (let c = -160; c < 160; c += step) for (const s of [-1, 1]) { const P = [[x0, c + s * x0 * 1.25], [x1, c + s * x1 * 1.25]]; g.groove(P, 1.5, "rgba(70,70,70,0.35)"); g.groove(P, 0.7, "rgba(40,40,40,0.6)"); g.stitch(P, "#b9b09c", false, 0.17); } void y0; void y1; };
  const foamT = paint(-17, 17, -29, 19, 30, 9, (g) => quilt(g, -17, 17, -29, 19, 7));
  skins.push([foam, skinOf((x, y, z) => { const ax = Math.abs(x), hi = top - 0.9 * (ax / 16) ** 2 - 1.7 * smooth(-19, -28, z), lo = 55.2 - 0.8 * smooth(-24, -28, z); return rolled(toOutline(cushion, x, z), Math.abs(y - (hi + lo) / 2) - (hi - lo) / 2, 1.5); }, [-17.5, 53, -29.5], [17.5, 60, 19.5], 0.8, (x, y, z) => foamT.uv(x, z)), hide(foamT)]);
  const pipe = (P, at, r = 0.34) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P.map(at), true), 220, r, 10, true);
  seat.put(pipe(rim, ([x, z]) => { const k = 1 - 0.55 / Math.hypot(x, z), ax = Math.abs(x); return V(x * k, 54.95 + 1.9 * (ax / 26) ** 3, z * k); }), cream);

  // its underside, a shot of the film: a moulded tray, its ribs, its lip, its screws
  const castHue = cast.color.clone();
  const under = (x) => 54.1 + 2.0 * (Math.abs(x) / 25) ** 3, trayRim = outline([[0, -24.6], [12, -24.4], [18.6, -23], [22.6, -18], [24, -6], [24, 5], [22.8, 13], [19, 18.4], [11, 20], [0, 20]]);
  const trayF = (x, y, z) => { const d = toOutline(trayRim, x, z), lip = 0.55 * smooth(-2.2, -1.3, d), lo = under(x) - lip; return rolled(d, Math.abs(y - (lo + 56.4) / 2) - (56.4 - lo) / 2, 0.4); };
  seat.put(skinOf(trayF, [-25.5, 52.5, -26], [25.5, 58, 21.5], 0.7, () => [0, 0]), tray);
  for (const z of [-19.5, -14.5, 12.5, 16.2]) { const w = Math.abs(z) > 17 ? 17.5 : 20.5, P = [...sample(-w, w, 24, (x) => [x, under(x) - 0.75]), ...sample(w, -w, 24, (x) => [x, under(x) + 0.4])]; seat.put(plate(P, 0.7, { bevel: 0.1 }), ribM, 0, 0, z - 0.35); }
  for (const x of [-19, -14.5, 14.5, 19]) seat.put(box(0.7, 1.3, Math.abs(x) > 17 ? 30 : 38, 0.12), ribM, x, under(x) - 0.1, -1.6);
  for (const s of [-1, 1]) for (const z of [-21.8, -8.5, 6, 18.2]) { const x = s * (z < -20 || z > 17 ? 13.5 : 21.4), y = under(x) - 0.55 + (Math.abs(z) > 17 ? 0.2 : 0); seat.put(cyl(1.05, 0.5, 0.1, 28), alu, x, y + 0.15, z).put(cyl(0.72, 0.5, 0.12, 24), steel, x, y - 0.1, z).put(cyl(0.34, 0.12, 0.02, 6), dark, x, y - 0.36, z); }
  seat.put(box(23, 0.5, 27, 0.2), dark, 0, 53.95, -1); // where the plate sits

  // the recliner: a steel ear and its round cover, on each side
  for (const s of [-1, 1]) {
    const ear = new THREE.Shape([[8, 56], [20, 56], [26, 61], [28, 69.5], [24.5, 70.5], [21.5, 65], [16, 61], [8, 60]].map(([a, b]) => new THREE.Vector2(-a, b)));
    seat.put(plate(ear, 0.7, { bevel: 0.12 }), steel, s * 25.9 - 0.35, 0, 0, 0, Math.PI / 2, 0);
    seat.put(lathe([[0, -0.9], [4.5, -0.9], [4.6, 0.2], [3.9, 0.95], [2.2, 1.15], [0, 1.15]], 56, { bevel: 0.12, round: 2 }), plastic, s * 26.7, 61.2, 20.4, 0, 0, -s * Math.PI / 2).put(lathe([[2.5, 1.0], [3.0, 0.95], [3.0, 1.22], [2.5, 1.28]], 48, { crease: 40 }), cream, s * 26.7, 61.2, 20.4, 0, 0, -s * Math.PI / 2);
  }

  /* ═════════════ THE BACK: a bucket, its shoulders, its two openings (x, y up the back, z: − toward the sitter) */
  back.position.set(0, top + 2, 20);
  const W = [[0, 0], [12, 0.2], [18.5, 2.6], [21.6, 10], [21.4, 22], [22, 33], [24.8, 43], [27.4, 50.5], [27, 56.5], [23, 61.5], [18.6, 66], [17.2, 71], [17.4, 77], [15.4, 82], [9.5, 84.8], [0, 85.4]], shell = outline(W, 130);
  const halfAt = (y) => { for (let i = 1; i < W.length; i++) if (y <= W[i][1]) { const a = W[i - 1], b = W[i]; return mix(a[0], b[0], (y - a[1]) / (b[1] - a[1] || 1)); } return 0; };
  const hole = (x, y) => { const X = Math.abs(x) - 9.4, Y = y - 62.3, c = Math.cos(0.42), s = Math.sin(0.42); return slot(X * c - Y * s, X * s + Y * c, 5, 2.5, 2.2); };
  const wrap = (x) => -4.6 * (Math.abs(x) / 27) ** 2.2;
  const rear = (x, y) => { const ax = Math.abs(x); return 4.6 + wrap(x) + 1.1 * (1 - smooth(9.6, 11.4, ax)) * smooth(3, 7, y) * (1 - smooth(54, 57, y)) + 0.7 * bell(ax - 18, 4.5) * (1 - smooth(52, 60, y)); };
  const front = (x, y) => { const ax = Math.abs(x); return -2.6 + wrap(x) - 1.2 * bell(y - 18, 13) * (1 - smooth(8, 14, ax)) - 4.6 * bell(ax - 18.5, 4.2) * (1 - smooth(50, 61, y)) * smooth(0, 9, y) + 0.7 * bell(ax - 13.2, 1) * (1 - smooth(50, 58, y)); };
  const backF = (x, y, z) => { const b = rear(x, y), f = front(x, y); return rolled(Math.max(toOutline(shell, x, y), -hole(x, y)), Math.abs(z - (b + f) / 2) - (b - f) / 2, 2.3); };
  const border = 1.9, wing = (inn, a = 3.5, b = 57.5) => [...sample(a, b, 40, (y) => [halfAt(y) - border, y]), ...sample(b, a, 40, (y) => [inn(y), y])];
  const cap = [...sample(70, 81.5, 14, (y) => [halfAt(y) - border, y]), ...mirrored(sample(70, 81.5, 14, (y) => [halfAt(y) - border, y])).reverse()];
  const rearT = paint(-30, 30, -2, 88, 26, 3, (g) => {
    const inn = (y) => 11.8 + 9 * smooth(44, 58, y) - 1.5 * smooth(18, 2, y), P = wing(inn), S = sample(5, 56, 30, (y) => [inn(y) + 0.8, y]), O = sample(5, 56, 40, (y) => [halfAt(y) - border - 0.75, y]);
    for (const m of [(q) => q, mirrored]) { g.panel(m(P), CREAM); g.stitch(m(S), "#8d8472"); g.stitch(m(O), "#8d8472"); g.stripe(m([[7.2, 6], [7.2, 40], [3.4, 55]]), 1.5, CREAM); g.stitch(m(sample(7, 50, 20, (y) => [9.6, y]))); }
    g.panel(cap, CREAM); g.stitch(cap.map(([x, y]) => [x * 0.95, 75.5 + (y - 75.5) * 0.9]), "#8d8472", true);
  });
  const frontT = paint(-30, 30, -2, 88, 26, 4, (g) => { quilt(g, -14, 14, 0, 60, 7); const inn = (y) => 13.2 + 6 * smooth(48, 58, y), P = wing(inn), S = sample(5, 56, 30, (y) => [inn(y) + 0.8, y]); for (const m of [(q) => q, mirrored]) { g.panel(m(P), CREAM); g.stitch(m(S), "#8d8472"); } });
  const bucket = skinOf(backF, [-30, -2, -14], [30, 88, 8.5], 0.9, (x, y) => rearT.uv(x, y)), cut = { rear: [], front: [] };
  { const p = bucket.attributes.position, ix = bucket.index.array; for (let i = 0; i < ix.length; i += 3) { const a = ix[i], x = p.getX(a), y = p.getY(a); (p.getZ(a) > (rear(x, y) + front(x, y)) / 2 ? cut.rear : cut.front).push(a, ix[i + 1], ix[i + 2]); } }
  for (const [k, T] of [["rear", rearT], ["front", frontT]]) { const g = new THREE.BufferGeometry(); for (const n of ["position", "normal", "uv"]) g.setAttribute(n, bucket.attributes[n]); g.setIndex(cut[k]); skins.push([back, g, hide(T)]); }
  const mid = (x, y) => (rear(x, y) + front(x, y)) / 2, holeRim = (s) => sample(0, Math.PI * 2, 40, (a) => { const c = Math.cos(0.42), q = Math.sin(0.42); let r = 0.5; for (let i = 0; i < 24; i++) r -= slot(Math.cos(a) * r, Math.sin(a) * r, 5, 2.5, 2.2); const X = Math.cos(a) * r, Y = Math.sin(a) * r; return [s * (9.4 + X * c + Y * q), 62.3 - X * q + Y * c]; }).slice(0, 40);
  back.put(pipe(shell, ([x, y]) => V(x, y, mid(x, y)), 0.42), cream);
  for (const s of [-1, 1]) back.put(pipe(holeRim(s), ([x, y]) => V(x, y, mid(x, y) + 0.2), 0.5), alu); // the openings are ringed in metal
  // the head cushion, held by a strap that goes through both openings; the lumbar one
  const pillow = (w, h, d) => skinOf((x, y, z) => { const u = Math.abs(x) / w, v = Math.abs(y) / h, t = d * Math.sqrt(Math.max(0, (1 - u ** 4) * (1 - v ** 3))) * (1 - 0.18 * bell(x, w * 0.4)); return rolled(slot(x, y, w, h, 2.6), Math.abs(z) - Math.max(0.35, t), 0.3); }, [-w - 1.5, -h - 1.5, -d - 1.5], [w + 1.5, h + 1.5, d + 1.5], 0.7, (x, y) => [(x + 18) / 36, (y + 10) / 20]);
  const pillowT = paint(-18, 18, -10, 10, 24, 12, (g) => { g.panel([[-18, -10], [18, -10], [18, 10], [-18, 10]], CREAM); for (const s of [-1, 1]) { g.seam([[s * 8.4, -10], [s * 8.4, 10]]); g.stitch([[s * 7.8, -10], [s * 7.8, 10]], "#8d8472"); } g.stripe([[0, -10], [0, 10]], 4.4, BLACK); });
  const head = new Node(back); head.position.set(0, 70.5, -6); head.rotation.x = -0.05; skins.push([head, pillow(12.6, 5.6, 3.3), hide(pillowT, 1)]);
  const lumbar = new Node(back); lumbar.position.set(0, 15.5, -5.4); skins.push([lumbar, pillow(14, 7.6, 2.8), hide(pillowT, 1)]);
  back.put(sweep([[-1, -1], [1, -1], [1, 1], [-1, 1]].reverse(), 40, (t) => { const x = mix(-11, 11, t), y = 62.6 - 0.05 * Math.abs(x); return { c: [x, y, rear(x, y) + 0.18 - 6 * smooth(8.6, 11, Math.abs(x))], s: [0, 1, 0], u: [0, 0, 1], w: 1.15, h: 0.13 }; }), dark).put(box(3.4, 3, 0.5, 0.2), alu, 0, 62.6, rear(0, 62.6) + 0.4);

  /* ═════════════ THE ARMS: an L of steel under the seat, a sleeve, a notched post, the pad */
  for (const a of arms) {
    const s = a.userData.s, x = s * 8.4;
    a.put(box(17, 0.8, 4.4, 0.2), aluDark, s * 1.6, -1.1, 0); a.put(box(0.8, 9, 4.4, 0.2), steel, x + s * 1.2, 3, 0);
    a.put(box(4.4, 14, 6.6, 1.2), plastic, x + s * 0.4, 9.2, 0).put(box(4.7, 0.7, 6.9, 0.25), cream, x + s * 0.4, 15.8, 0).put(box(2.6, 10, 4.6, 0.6), alu, x + s * 0.4, 18, 0);
    for (let i = 0; i < 4; i++) a.put(box(0.3, 0.55, 2.2, 0.08), dark, x + s * 1.65, 17.2 + i * 1.1, 0);
    a.put(cyl(1.15, 0.7, 0.15, 28), alu, x + s * 2.7, 11.6, 0, 0, 0, Math.PI / 2).put(box(6.4, 1.3, 14, 0.5), aluDark, x + s * 0.4, 22.2, -8);
    a.put(plate(roundRect(9.6, 27, 3.8), 2.9, { bevel: 1.1, round: 5 }), pad, x + s * 0.4, 22.6, -13.5, -Math.PI / 2, 0, 0).put(plate(roundRect(9.2, 26.6, 3.7), 0.6, { bevel: 0.2 }), cream, x + s * 0.4, 22.4, -13.5, -Math.PI / 2, 0, 0);
  }

  /* ═════════════ THE MECHANISM under the seat: folded plate, collar, tilt spring and its knob; the lever */
  const y0 = plateY, folded = roundRect(21, 25, 2.2); { const h = new THREE.Path(); h.absarc(0, 1, 3.5, 0, Math.PI * 2, true); folded.holes.push(h); }
  const sheet = M(0x737b7e, { rough: 0.62, metal: 0.25, env: 0.9 }); // its top faces the lamp when it opens: kept dark, or it burns
  mech.put(plate(folded, 0.7, { bevel: 0.14 }), sheet, 0, y0 + 0.5, 0, -Math.PI / 2, 0, 0); mech.items.at(-1)[2].premultiply(new THREE.Matrix4().makeTranslation(0, 0, 1)); // the hole on the axis
  for (const s of [-1, 1]) mech.put(box(0.8, 3, 20, 0.25), sheet, s * 9.6, y0 - 0.6, 0).put(box(0.8, 2.6, 15, 0.2), aluDark, s * 5.4, y0 - 0.5, 0);
  mech.put(box(18.6, 2.8, 0.8, 0.25), sheet, 0, y0 - 0.5, 9.8).put(box(18.6, 2.8, 0.8, 0.25), sheet, 0, y0 - 0.5, -9.8).put(lathe([[3.42, 0.6], [3.42, -2.2], [4.3, -2.2], [4.9, -1.2], [4.9, 0.6], [3.42, 0.6]], 64, { bevel: 0.15 }), alu, 0, y0, 0);
  const coil = new THREE.CatmullRomCurve3(sample(0, 1, 150, (t) => { const a = t * Math.PI * 2 * 5.5; return V(Math.cos(a) * 2.15, -0.6 - t * 6.2, Math.sin(a) * 2.15); }));
  mech.put(new THREE.TubeGeometry(coil, 300, 0.42, 10), alu, 0, y0, -14.6).put(box(9, 1, 8, 0.4), sheet, 0, y0 + 0.4, -14.2).put(cyl(0.7, 8, 0.1, 24), aluDark, 0, y0 - 3.6, -14.6);
  mech.put(lathe([[0, -9.6], [2.9, -9.6], [3.3, -9.1], [3.3, -7.6], [2.8, -7], [0, -7]], 48, { bevel: 0.2, round: 2 }), plastic, 0, y0, -14.6); for (let i = 0; i < 10; i++) { const a = (i * Math.PI) / 5; mech.put(cyl(0.42, 1.7, 0.1, 14), plastic, Math.cos(a) * 3.2, y0 - 8.35, -14.6 + Math.sin(a) * 3.2); }
  mech.put(lathe([[2.0, -9.62], [2.4, -9.62], [2.4, -9.8], [2.0, -9.8]], 40, { crease: 40 }), cream, 0, y0, -14.6);
  // the lever: its axle in the plate, its inner end over the valve, its paddle out at the right
  hand.position.set(8.4, y0 + 0.1, 3); mech.put(box(2.4, 2.4, 4.6, 0.4), aluDark, 10.6, y0 - 0.4, 3);
  hand.rod(leverRod, [-8.2, 0.9, -2.8], [-1.2, 0.5, -0.4], 0.42).rod(leverRod, [-1.4, 0.45, -0.4], [3, -0.6, 0], 0.62).rod(leverRod, [2.8, -0.55, 0], [18.5, -0.7, 0], 0.62);
  const paddle = new THREE.Shape(); paddle.moveTo(0, -1.1); paddle.bezierCurveTo(3, -1.2, 5, -2.5, 9, -2.5); paddle.quadraticCurveTo(12, -2.4, 12, 0); paddle.quadraticCurveTo(12, 2.4, 9, 2.5); paddle.bezierCurveTo(5, 2.5, 3, 1.2, 0, 1.1); paddle.closePath();
  hand.put(plate(paddle, 1.5, { bevel: 0.6, round: 5 }), lever, 16.6, -1.45, 0, -Math.PI / 2, 0, 0); for (let i = 0; i < 3; i++) hand.put(box(0.4, 0.3, 2.9, 0.1), leverRod, 23.2 + i * 1.1, 0.05, 0);
  // four long bolts: hidden while it is closed, standing between the plate and the seat when it opens
  for (const x of [-8, 8]) for (const z of [-7.5, 7.5]) bolts.put(cyl(0.5, 5, 0.06, 24), alu, x, y0 - 0.2, z).put(cyl(1.05, 1, 0.14, 6), steel, x, y0 - 2.4, z).put(cyl(1.3, 0.25, 0.05, 28), alu, x, y0 - 1.75, z);

  /* ═════════════ baked: one mesh per node and matter; its double in glass, one shell per node */
  const fine = new Set([ribM, dark, cream, steel]); // ribs, screws, piping: in glass they would be a scribble
  const add = (node, geo, mat) => { const m = new THREE.Mesh(geo, mat); m.castShadow = m.receiveShadow = true; node.add(m); if (node !== hand) solids.push(m); return m; };
  for (const node of [base, seat, mech, foam, back, ...arms, hand, bolts, head, lumbar]) {
    const by = new Map(), shellOf = []; for (const [g, m, q] of node.items) { const b = bare(g, q); if (!fine.has(m)) shellOf.push(b); if (!by.has(m)) by.set(m, []); by.get(m).push(b); }
    for (const [m, list] of by) add(node, joined(list), m);
    for (const [n, g, m] of skins) if (n === node) { add(node, g, m); shellOf.push(bare(g)); }
    node.items = null; if (node === hand || node === bolts) continue;
    const m = glass(0xe9e4d8, { base: 0.004, rim: node === base || node === mech ? 0.13 : 0.12, power: 2.6, edge: node === base || node === mech ? 0.4 : 0.32, spec: node === base ? 0.12 : 0.2, through: node === seat || node === foam ? 0 : 0.12 });
    m.uniforms.uWipe = wipe; m.vertexShader = m.vertexShader.replace("varying vec3 vN;", "varying float vWy; varying vec3 vN;").replace("vV = normalize(-mv.xyz);", "vV = normalize(-mv.xyz); vWy = (modelMatrix * vec4(position, 1.0)).y;");
    m.fragmentShader = m.fragmentShader.replace("uniform vec3 uColor,", "varying float vWy; uniform float uWipe; uniform vec3 uColor,").replace("if (uAmount < 0.003) discard;", "if (uAmount < 0.003 || vWy < uWipe) discard;");
    const g = new THREE.Mesh(joined(shellOf), m); asShell(g, 20); node.add(g); glasses.push(g);
  }
  // the few lines that say « a chair » once it is glass
  const line = (node, P, width = 2, close = true) => { const l = fatLine((close ? [...P, P[0]] : P).map((v) => v.toArray()), { width, opacity: 0.6 }); l.visible = false; node.add(l); lines.push(l); };
  line(back, shell.map(([x, y]) => V(x, y, mid(x, y))), 2.4); for (const s of [-1, 1]) line(back, holeRim(s).map(([x, y]) => V(x, y, mid(x, y))));
  line(seat, rim.map(([x, z]) => V(x, 55.4 + 1.9 * (Math.abs(x) / 26) ** 3, z)), 2.2);

  const at = (g, x, y, z) => { const o = new THREE.Object3D(); o.position.set(x, y, z); g.add(o); return o; }, b0 = BRANCHE0 * DEG;
  const A = { manette: at(hand, 24, -0.6, 0), assise: at(seat, -25, top + 1, 0), pied: at(base, 0, 13, 0), castor: at(base, Math.sin(b0) * PIED.r, 4, Math.cos(b0) * PIED.r) };
  return {
    group, lift, A,
    update(p) {
      const e = p.eclate, up = run("assise", e), mid2 = run("mecanisme", e), x = p.xray, sit = p.personne * (1 - Math.max(0, p.elan));
      lift.position.y = assiseY(p.descente) - assiseY(0);
      seat.position.y = up; mech.position.y = mid2; bolts.position.y = mix(mid2, up, 0.5) + 1.2 * smooth(0, 6, up - mid2); bolts.visible = up - mid2 > 0.4 && x < 0.99;
      const s = 1 - 0.4 * sit; foam.scale.y = s; foam.position.y = 55 * (1 - s); // 1.4 cm of foam
      back.rotation.x = 0.16 + 0.03 * p.elan; lumbar.scale.z = 1 - 0.4 * sit; for (const a of arms) a.rotation.z = -a.userData.s * 0.022 * p.elan;
      bounce.value = 0.85 * (p.nuit > 0.5 ? 0.6 : p.lampe);
      cast.color.copy(castHue).multiplyScalar(p.nuit > 0.5 ? 1.9 : 1); // in the autopsy no lamp stands near the base
      hand.rotation.z = 12 * DEG * p.manette;
      const glassy = x > 0.004, solid = x < 0.996, high = 152 + lift.position.y + up;
      wipe.value = !glassy ? 9999 : !solid ? -9999 : mix(high, -3, x); scan.value = glassy && solid ? 1 : 0;
      for (const m of solids) { m.visible = solid; m.castShadow = x < 0.5; }
      for (const g of glasses) g.visible = glassy;
      for (const l of lines) { l.visible = x > 0.5; l.material.opacity = 0.6 * smooth(0.5, 1, x); }
    },
  };
}
