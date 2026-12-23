// DOSSIER 083 — THE COLUMN: the gas spring, closed or cut open. docs/083-decors.md › verin.js
//   buildVerin() → { group, A, update(p, time, px) }        the whole column, everywhere in the film: sleeve, tube, ring, rod, piston, seal, valve, gas
//     A       anchors: piston, joint, tige, tigeBas, tube, valve, haut (the gas above), bas (the gas under)
//   reads    descente (tubeBas) · coupe 0 closed → 1 open in place (a cutting plane comes down the front halves) · eclate (PIECES) · gaz the overpressure above: 0 the same on
//            both sides → 1 the top holds you (green, full) · valve 0 shut → 1 open · usure 0 the seal is whole → 1 a gap at its edge · rouge the gas in signal · fleches the two
//            arrows · hiPiston hiTige hiTube hiValve hiJoint the part the voice names · xray (the sleeve drops a tone)
// THE ROD AND THE PISTON NEVER MOVE. THE GAS NEVER LEAVES THE TUBE. How much is under the piston: gazDessous(descente), nothing else. By where it passes:
// `valve` > 0.5 the channel in the wall, else the edge of the piston.
import * as THREE from "three";
import { mergeGeometries, chamfer } from "@kit/build3d.js";
import { DEG, FOURREAU, TIGE, PISTON, TUBE, CUT, tubeBas, tubeHaut, gazDessous, PIECES, part } from "./plan.js";
import { matte, put, lathe, canvasTex, rng } from "./outils.js";

const N = 1700, FAR = 1e5;

/* ───────────── matter: one patch for every metal here. A round piece of metal is read by the bands of light along its axis, and they follow the CAMERA, not the piece:
 * they are painted from the normal, in view (`band`). `clip` cuts it above a world height; `tone` and `hot` are the part's own (the voice names one, the others step back). */
const clipVert = (s) => { s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying float vWy; attribute float aWorn; varying float vWorn;").replace("#include <project_vertex>", "#include <project_vertex>\nvWy = (modelMatrix * vec4(transformed, 1.0)).y; vWorn = aWorn;"); };
function metal(color, P, { band = 0, clip = null, glow = 0, ...o } = {}) {
  const m = matte(color, { rough: 0.35, metal: 0.4, env: 1.1, ...o }), own = { uBand: { value: band }, uClip: clip ?? { value: FAR }, uTone: P.tone, uHot: P.hot, uGlow: { value: glow }, uSignal: P.signal ?? { value: 0 } };
  m.userData.own = own;
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, own); clipVert(s);
    s.fragmentShader = s.fragmentShader
      .replace("#include <common>", "#include <common>\nvarying float vWy; varying float vWorn; uniform float uBand, uClip, uTone, uHot, uGlow, uSignal; float hump(float x, float c, float w) { float k = (x - c) / w; return exp(-k * k); }")
      .replace("#include <map_fragment>", "if (vWy > uClip) discard;\n#include <map_fragment>")
      .replace("#include <emissivemap_fragment>", `#include <emissivemap_fragment>
        { vec3 ax = normalize((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz), sd = cross(ax, normalize(vViewPosition)); sd /= max(length(sd), 1e-3);
          float s = clamp(dot(normal, sd), -1.0, 1.0), side = 1.0 - smoothstep(0.35, 0.8, abs(dot(normal, ax)));
          float c = 0.5 + 1.25 * hump(s, -0.46, 0.13) - 0.3 * hump(s, -0.12, 0.16) + 0.1 * hump(s, 0.25, 0.2) + 0.55 * hump(s, 0.68, 0.08); c *= mix(1.0, 0.3, smoothstep(0.78, 1.0, abs(s)));
          diffuseColor.rgb *= mix(1.0, c, uBand * side) * uTone;
          totalEmissiveRadiance += diffuseColor.rgb * (uGlow + uHot) + vec3(1.0, 0.3, 0.12) * uSignal * (0.05 + 0.75 * vWorn); }`)
      .replace("#include <opaque_fragment>", "outgoingLight *= 0.88 / max(0.88, max(outgoingLight.r, max(outgoingLight.g, outgoingLight.b))); // lit, never glowing: under the bloom\n#include <opaque_fragment>");
  };
  m.customProgramCacheKey = () => "083-verin-metal";
  return m;
}
/** The shadow of a piece that is being cut: cut as well. */
function cutShadow(clip) {
  const d = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking });
  d.onBeforeCompile = (s) => { s.uniforms.uClip = clip; clipVert(s); s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying float vWy; uniform float uClip;").replace("#include <map_fragment>", "if (vWy > uClip) discard;\n#include <map_fragment>"); };
  d.customProgramCacheKey = () => "083-verin-cut";
  return d;
}
/** Half a turned piece, from its closed profile ([r, y], counter-clockwise: up the outside, down the inside). `m`: { out, inn, cut } matters. The section is two flat cream faces. */
function half(to, profile, m, front = false, { bevel = 0.05, shadow = null, faces = true } = {}) {
  const pts = chamfer([...profile, profile[0]], bevel, 2), sets = { out: [], inn: [] }, from = front ? -Math.PI / 2 : Math.PI / 2;
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1], b = pts[i], dy = b[1] - a[1], dr = b[0] - a[0]; if (Math.hypot(dy, dr) < 1e-5) continue;
    sets[dy < 0 && -dy > Math.abs(dr) ? "inn" : "out"].push(new THREE.LatheGeometry([new THREE.Vector2(...a), new THREE.Vector2(...b)], 56, from, Math.PI));
  }
  for (const k of ["out", "inn"]) if (sets[k].length) { const o = put(to, mergeGeometries(sets[k]), m[k]); if (shadow) o.customDepthMaterial = shadow; }
  if (!faces) return;
  const face = (s) => new THREE.ShapeGeometry(new THREE.Shape(pts.map(([r, y]) => new THREE.Vector2(r * s, y))));
  const f = put(to, mergeGeometries([face(1), face(-1)]), m.cut, 0, 0, front ? -0.002 : 0.002); if (front) f.rotation.y = Math.PI; f.castShadow = false;
}
/** `n` places in a cylinder ([height, r², turn], 0–1), each one the farthest of a few from all those before it: even whatever number of them is shown. */
function spread(n, R) {
  const out = [], xyz = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    let best = -1, keep = null, X = 0, Y = 0, Z = 0;
    for (let c = 0; c < 9; c++) {
      const h = R(), q = R(), t = R(), r = 1.6 * Math.sqrt(q), x = Math.sin(t * 2 * Math.PI) * r, y = h * 11, z = Math.cos(t * 2 * Math.PI) * r; let near = 1e9;
      for (let j = 0; j < i * 3; j += 3) { const a = xyz[j] - x, b = xyz[j + 1] - y, d = xyz[j + 2] - z, l = a * a + b * b + d * d; if (l < near) { near = l; if (l < best) break; } }
      if (near > best) { best = near; keep = [h, q, t]; X = x; Y = y; Z = z; }
    }
    xyz.set([X, Y, Z], i * 3); out.push(keep);
  }
  return out;
}
const ringProfile = (r0, r1, y0, y1) => [[r1, y0], [r1, y1], [r0, y1], [r0, y0]];

export function buildVerin() {
  const group = new THREE.Group(), g = new THREE.Group(); g.rotation.y = CUT * DEG; group.add(g);
  const named = () => ({ tone: { value: 1 }, hot: { value: 0 } }), PT = { piston: named(), tige: named(), tube: named(), valve: named(), joint: { ...named(), signal: { value: 0 } }, rest: named(), gaine: named() };
  const clip = { value: FAR }, shadow = cutShadow(clip), F = FOURREAU, L = TUBE.L, V = TUBE.valve, B = TUBE.bague;

  /* the sleeve: painted, satin, a collar at its mouth where the tube goes in */
  const paint = (c) => metal(0x626b70, PT.gaine, { glow: 0.05, band: 0.85, rough: 0.38, metal: 0.25, clip: c }), black = (c) => metal(0x454c50, PT.gaine, { glow: 0.05, band: 0.9, rough: 0.3, metal: 0.2, clip: c });
  const inside = (P, c) => metal(0x262b2d, P, { rough: 0.6, metal: 0.2, env: 0.6, clip: c }), cream = (P, c) => metal(0xf0e6d0, P, { rough: 0.7, metal: 0, env: 0.3, glow: 0.25, clip: c });
  const sleeveB = new THREE.Group(), sleeveF = new THREE.Group(), body = ringProfile(F.in, F.r, F.y0, F.y1 - 1.7), collar = [[F.r + 0.25, F.y1 - 1.7], [F.r + 0.25, F.y1 - 0.2], [F.r - 0.1, F.y1 + 0.25], [TUBE.r + 0.05, F.y1 + 0.25], [TUBE.r + 0.05, F.y1 - 1.7]];
  for (const [to, c, front] of [[sleeveB, null, false], [sleeveF, clip, true]]) {
    const o = { shadow: c ? shadow : null }, m = { out: paint(c), inn: inside(PT.gaine, c), cut: cream(PT.gaine, c) };
    half(to, body, m, front, o); half(to, collar, { ...m, out: black(c) }, front, { ...o, bevel: 0.12 });
    half(to, ringProfile(F.r - 0.02, F.r + 0.12, F.y0 + 5.6, F.y0 + 6.1), { ...m, out: paint(c) }, front, { ...o, faces: false });
  }

  /* the tube: chrome. What tells that it goes down: fine scratches along it, two rings of grease, and they go down with it */
  const worn = canvasTex(512, 1024, (x, w, h) => {
    const R = rng(8); x.fillStyle = "#fff"; x.fillRect(0, 0, w, h);
    for (let i = 0; i < 90; i++) { const l = 60 + 420 * R(), a = 0.05 + 0.16 * R(); x.fillStyle = `rgba(20,22,22,${a})`; x.fillRect(R() * w, R() * h, 1 + 1.4 * R(), l); }
    for (const [y, t, a] of [[0.3, 26, 0.4], [0.72, 12, 0.26]]) { const q = x.createLinearGradient(0, h * y - t, 0, h * y + t * 1.8); q.addColorStop(0, "rgba(30,26,18,0)"); q.addColorStop(0.3, `rgba(30,26,18,${a})`); q.addColorStop(0.5, `rgba(30,26,18,${a * 0.7})`); q.addColorStop(1, "rgba(30,26,18,0)"); x.fillStyle = q; x.fillRect(0, h * y - t, w, t * 2.8); for (let i = 0; i < 26; i++) { x.fillStyle = `rgba(30,26,18,${a * 0.35 * R()})`; x.fillRect(R() * w, h * y - 6, 2 + 7 * R(), 20 + 90 * R()); } }
  });
  const chrome = (c) => metal(0xdfe4e6, PT.tube, { glow: 0.22, band: 0.9, rough: 0.22, metal: 0.45, env: 1.3, map: worn, clip: c }), steel = (P, c, k = 0xb9bcba) => metal(k, P, { glow: 0.1, band: 0.8, rough: 0.35, clip: c });
  const tubeB = new THREE.Group(), tubeF = new THREE.Group();
  const outer = [[TUBE.r, 0], [TUBE.r, L - 3], [TUBE.r - 0.16, L - 2.8], [TUBE.r - 0.22, L], [TUBE.in, L], [TUBE.in, 0]], inner = ringProfile(TUBE.bore, TUBE.wall, B + 0.55, L - V);
  for (const [to, c, front] of [[tubeB, null, false], [tubeF, clip, true]]) {
    const o = { shadow: c ? shadow : null }, m = { out: chrome(c), inn: inside(PT.tube, c), cut: cream(PT.tube, c) };
    half(to, outer, m, front, { ...o, bevel: 0.07 }); half(to, inner, { ...m, out: inside(PT.tube, c), inn: metal(0x2c3335, PT.tube, { band: 0.5, rough: 0.5, clip: c }) }, front, { ...o, bevel: 0.02 });
  }

  /* what never moves: the bearing at the bottom, the rod held there, the piston on its top */
  const fixed = new THREE.Group(), T = TIGE.r, py = PISTON.y, ph = PISTON.h / 2, land = 1.57, groove = 1.24, turn = (p, bevel = 0.06) => lathe(p, 72, { bevel, round: 2 });
  put(fixed, turn([[0, F.y0 + 0.05], [F.in - 0.02, F.y0 + 0.05], [F.in - 0.02, F.y0 + 0.95], [0, F.y0 + 0.95]], 0.1), steel(PT.rest, null, 0x8d9290));
  put(fixed, turn([[0, F.y0 + 0.9], [1.75, F.y0 + 0.9], [1.75, TIGE.y0 + 0.02], [0, TIGE.y0 + 0.02]], 0.1), steel(PT.rest, null, 0x767e80));
  const nut = new THREE.CylinderGeometry(1.02, 1.02, 0.72, 6).toNonIndexed(); nut.computeVertexNormals(); put(fixed, nut, metal(0xe2e4e0, PT.tige, { rough: 0.35, glow: 0.3 }), 0, TIGE.y0 + 0.36, 0, 0, 0.3, 0);
  put(fixed, turn([[T, TIGE.y0 + 0.78], [T + 0.24, TIGE.y0 + 0.78], [T + 0.24, TIGE.y0 + 0.95], [T, TIGE.y0 + 0.95]], 0.03), steel(PT.tige, null, 0x6e7577));
  const rodM = metal(0xf0f3f2, PT.tige, { glow: 0.16, band: 0.95, rough: 0.2, env: 1.2 }); put(fixed, turn([[0, TIGE.y0], [T, TIGE.y0], [T, py - ph + 0.05], [0, py - ph + 0.05]], 0.02), rodM);
  const pistonM = metal(0xe6eaea, PT.piston, { glow: 0.2, band: 0.7, rough: 0.3 });
  put(fixed, turn([[0, py - ph], [land - 0.1, py - ph], [land, py - ph + 0.1], [land, py - 0.3], [groove, py - 0.3], [groove, py + 0.3], [land, py + 0.3], [land, py + ph], [0, py + ph]], 0.05), pistonM);
  put(fixed, turn([[T, py - ph - 0.28], [T + 0.32, py - ph - 0.28], [T + 0.32, py - ph], [T, py - ph]], 0.05), pistonM); put(fixed, turn([[0, py + ph], [0.55, py + ph], [0.55, py + ph + 0.24], [0, py + ph + 0.24]], 0.07), pistonM);
  /* the seal: a round of rubber in its groove; worn, it is thin, nicked and lifted on the side of A.joint: a way between it and the wall */
  const sealG = new THREE.TorusGeometry(1.5, 0.28, 22, 180).rotateX(Math.PI / 2), wornG = sealG.clone(), sp = sealG.attributes.position, wp = wornG.attributes.position, amount = new Float32Array(sp.count);
  for (let i = 0; i < sp.count; i++) {
    const x = sp.getX(i), y = sp.getY(i), z = sp.getZ(i), a = Math.atan2(z, x), da = (a - 0.12) / 0.52, w = Math.exp(-da * da), r = Math.hypot(x, z) - 1.5, nick = w * (0.045 * Math.sin(a * 31) + 0.035 * Math.sin(a * 53 + 1)), k = 1 - 0.52 * w, R = 1.5 - 0.11 * w + r * k + (r > 0 ? nick : 0);
    wp.setXYZ(i, Math.cos(a) * R, y * k + 0.07 * w + nick * 0.6, Math.sin(a) * R); amount[i] = w;
  }
  wornG.computeVertexNormals(); sealG.setAttribute("aWorn", new THREE.Float32BufferAttribute(amount, 1)); sealG.morphAttributes.position = [wp]; sealG.morphAttributes.normal = [wornG.attributes.normal];
  const seal = put(g, sealG, metal(0x43494b, PT.joint, { band: 0.55, rough: 0.5, metal: 0, env: 0.8 }), 0, py, 0); seal.updateMorphTargets();

  /* the guide ring at the foot of the tube */
  const ring = put(g, turn([[T + 0.03, 0], [TUBE.in - 0.03, 0], [TUBE.in - 0.03, 0.55], [TUBE.in - 0.22, 0.55], [TUBE.in - 0.22, 0.95], [TUBE.in - 0.03, 0.95], [TUBE.in - 0.03, B], [T + 0.35, B], [T + 0.03, B - 0.25]], 0.05), steel(PT.rest, null, 0x9ba09c));

  /* the valve, y = 0 at the top of the tube: a body with a conical seat, a side way to the channel, and the green pin with its cone that the lever pushes down */
  const valve = new THREE.Group(), valveF = new THREE.Group(), low = [[TUBE.wall, -V], [TUBE.wall, -2.45], [0.5, -2.45], [0.5, -2.72], [0.98, -V]], up = [[TUBE.in - 0.03, -1.9], [TUBE.in - 0.03, -0.15], [TUBE.in - 0.2, 0], [0.34, 0], [0.34, -1.9]];
  for (const [to, c, front] of [[valve, null, false], [valveF, clip, true]]) {
    const m = { out: steel(PT.valve, c, 0xaaa89e), inn: inside(PT.valve, c), cut: cream(PT.valve, c) }, o = { shadow: c ? shadow : null, bevel: 0.05 };
    half(to, low, m, front, o); half(to, up, m, front, o);
    const back = put(to, new THREE.CylinderGeometry(1.45, 1.45, 0.56, 40, 1, true, front ? -1.15 : Math.PI - 1.15, 2.3), inside(PT.valve, c), 0, -2.17, 0); back.material.side = THREE.DoubleSide; if (c) back.customDepthMaterial = shadow;
  }
  valve.add(valveF);
  const pinM = metal(0x46d797, PT.valve, { band: 0.6, rough: 0.35, metal: 0.1, env: 0.8, glow: 0.12 }), pin = put(valve, turn([[0, -3.88], [0.62, -3.88], [0.94, -3.66], [0.94, -3.44], [0.4, -2.8], [0.26, -2.6], [0.26, 0.7], [0.18, 0.85], [0, 0.85]], 0.04), pinM);

  /* the edge of the cutting plane while it comes down: the metal it is going through */
  const caps = [[F.in, F.r], [TUBE.in, TUBE.r], [TUBE.bore, TUBE.wall]].map(([a, b]) => { const m = cream(PT.rest); m.side = THREE.DoubleSide; const o = put(g, new THREE.RingGeometry(a, b, 56, 1, Math.PI, Math.PI).rotateX(-Math.PI / 2), m); o.castShadow = false; return o; });
  g.add(sleeveB, sleeveF, tubeB, tubeF, fixed, valve);

  /* THE GAS: points, always the same ones. Spread evenly (no clumps, no holes), lit like small beads, darker at the back of the tube. Each one changes chamber when the share
   * passes it: valve open, by the seat, the side way and the channel; valve shut, one behind the other, by the edge of the piston at A.joint. */
  const geo = new THREE.BufferGeometry(), a = [], b = [], R = rng(83), above = spread(N, R), below = spread(N, R);
  // under the piston the first ones are used, above it the last ones: any share of them is evenly spread
  for (let i = 0; i < N; i++) { const u = above[N - 1 - i], d = below[i]; a.push((i + 0.5) / N, u[0], u[1], u[2]); b.push(d[0], R(), d[1], d[2]); }
  geo.setAttribute("position", new THREE.Float32BufferAttribute(new Float32Array(N * 3), 3)); geo.setAttribute("aA", new THREE.Float32BufferAttribute(a, 4)); geo.setAttribute("aB", new THREE.Float32BufferAttribute(b, 4));
  const U = { uF: { value: 0 }, uP: { value: py }, uGap: { value: 1 }, uTop: { value: 40 }, uBot: { value: 10 }, uCanal: { value: 0 }, uT: { value: 0 }, uPx: { value: 3000 }, uG: { value: 0 }, uR: { value: 0 }, uTone: { value: 1 } };
  const gas = new THREE.Points(geo, new THREE.ShaderMaterial({ uniforms: U,
    vertexShader: `attribute vec4 aA, aB; uniform float uF, uP, uGap, uTop, uBot, uCanal, uT, uPx, uG; varying float vK, vS;
      vec3 leg(vec3 a, vec3 b, float u, float u0, float u1) { return mix(a, b, clamp((u - u0) / (u1 - u0), 0.0, 1.0)); }
      void main() { float th = aA.w * 6.2832, up = mix(uP + 0.92 * uGap, uTop - 0.14, aA.y), dn = mix(uBot + 0.14, uP - 0.92 * uGap, aB.x), r = sqrt(aA.z), sd = aB.y > 0.5 ? 1.0 : -1.0;
        float ra = mix(1.62 * r, mix(1.02, 1.62, r), smoothstep(uTop - 0.95, uTop - 0.6, up)), rb = mix(0.68, 1.62, sqrt(aB.z)), tb = aB.w * 6.2832;
        vec3 A = vec3(sin(th) * ra, up, cos(th) * ra), B = vec3(sin(tb) * rb, dn, cos(tb) * rb); float u = clamp((uF - aA.x) / 0.034 + 0.5, 0.0, 1.0);
        vec3 j = leg(A, vec3(1.665, uP + 0.86, 0.14), u, 0.0, 0.34); j = leg(j, vec3(1.665, uP - 0.86, 0.14), u, 0.34, 0.68); j = leg(j, B, u, 0.68, 1.0);
        vec3 k = leg(A, vec3(sd * 0.98, uTop - 0.12, 0.06), u, 0.0, 0.14); k = leg(k, vec3(sd * 0.62, uTop + 0.72, 0.06), u, 0.14, 0.2); k = leg(k, vec3(sd * 2.0, uTop + 1.2, 0.06), u, 0.2, 0.28);
        k = leg(k, vec3(sd * 2.0, uBot + 0.26, 0.06), u, 0.28, 0.84); k = leg(k, B, u, 0.84, 1.0);
        float way = step(0.001, u) * step(u, 0.999), way2 = way * step(0.12, u) * step(u, 0.88);
        vec3 p = mix(j, k, uCanal); p += mix(0.075, 0.012, way2) * sin(uT * vec3(3.1, 2.7, 3.7) * (0.7 + 0.6 * aB.z) + aB.w * 40.0 + vec3(0.0, 2.0, 4.0));
        vK = max((1.0 - u) * uG, 0.55 * way2 * uG); vK = mix(0.85 * uG, vK, uGap); vS = max(mix(0.3, 1.0, smoothstep(-1.7, 1.1, p.z)), way2);
        vec4 mv = modelViewMatrix * vec4(p, 1.0); gl_Position = projectionMatrix * mv; float s = mix(0.2, mix(0.165, 0.225, 1.0 - u), uG); s = mix(s, 0.17, way2);
        gl_PointSize = clamp(s * uPx / max(-mv.z, 1.0), 2.0, 64.0); }`,
    fragmentShader: `uniform float uR, uTone; varying float vK, vS; void main() { vec2 d = gl_PointCoord - vec2(0.5); float r = length(d) * 2.0; if (r > 0.96) discard;
        vec3 c = mix(vec3(0.5, 0.66, 0.58), vec3(0.16, 0.8, 0.46), vK); c = mix(c, vec3(1.2, 0.27, 0.08), uR);
        float lit = clamp(1.0 - 1.5 * length(d - vec2(-0.14, -0.16)), 0.0, 1.0); gl_FragColor = vec4(c * vS * uTone * (0.42 + 0.75 * lit), 1.0); }` }));
  gas.frustumCulled = false; g.add(gas);

  /* the two thrusts: flat arrows, in the plane of the section */
  const arrow = (s) => { const o = new THREE.Group(), m = new THREE.MeshBasicMaterial({ color: new THREE.Color(0x5cffb0).multiplyScalar(0.85), side: THREE.DoubleSide }), head = new THREE.Shape([[-0.85, 0], [0, 1.25], [0.85, 0]].map(([x, y]) => new THREE.Vector2(x, y))); o.add(new THREE.Mesh(new THREE.PlaneGeometry(0.42, 1).translate(0, 0.5, 0), m), new THREE.Mesh(new THREE.ShapeGeometry(head), m)); o.position.set(-4.7, 0, 0.4); if (s < 0) o.rotation.z = Math.PI; g.add(o); return o; };
  const aUp = arrow(1), aDn = arrow(-1), size = (o, l) => { o.children[0].scale.y = Math.max(0.01, l); o.children[1].position.y = l - 0.02; };
  const at = (to, x, y, z) => { const o = new THREE.Object3D(); o.position.set(x, y, z); to.add(o); return o; };
  const A = { piston: at(g, 0, py, PISTON.r), joint: at(g, PISTON.r, py, 0.2), tige: at(g, 0, 18, T), tigeBas: at(g, 0, TIGE.y0, 0.5), tube: at(tubeB, TUBE.r, 14, 0.2), valve: at(valve, 0, -2, 1), haut: at(g, 0, py + 6, 0.5), bas: at(g, 0, py - 5, 0.5) };
  const set = (o, k, e, y0) => { const P = PIECES[k], u = part(P, e); o.position.set(P.by[0] * u, y0 + P.by[1] * u, P.by[2] * u); };
  const NAMES = [["piston", "hiPiston", 0.35], ["tige", "hiTige", 0.35], ["tube", "hiTube", 0.3], ["valve", "hiValve", 0.45], ["joint", "hiJoint", 0]];
  return {
    group, A,
    update(p, time = 0, px = 3000) {
      const e = p.eclate, c = p.coupe, y = tubeBas(p.descente), top = tubeHaut(p.descente);
      set(tubeB, "tube", e, y); set(tubeF, "tubeAvant", e, y); set(valve, "valve", e, y + L); set(ring, "bague", e, y); set(seal, "joint", e, py); set(sleeveF, "fourreauAvant", e, 0);
      // the cutting plane: from the top of the tube down to the foot of the sleeve
      const cut = c > 0.002, h = top + 0.2 + (F.y0 - 0.3 - top) * c; clip.value = cut ? h : FAR;
      sleeveF.visible = tubeF.visible = valveF.visible = c < 0.998;
      for (let i = 0; i < 3; i++) { caps[i].position.y = h; caps[i].visible = cut && c < 0.998 && (i ? h > y && h < (i > 1 ? top - V : top) : h < F.y1 - 1.7); }
      pin.position.y = -0.55 * p.valve; pinM.userData.own.uGlow.value = 0.12 + 0.28 * p.valve;
      seal.morphTargetInfluences[0] = p.usure; PT.joint.signal.value = p.hiJoint;
      let most = 0; for (const [, k] of NAMES) most = Math.max(most, p[k]);
      for (const [k, n, hot] of NAMES) { PT[k].tone.value = 1 - 0.4 * (most - p[n]); PT[k].hot.value = hot * p[n]; }
      PT.rest.tone.value = 1 - 0.4 * most; PT.gaine.tone.value = (1 - 0.4 * most) * (1 - 0.12 * p.xray);
      gas.visible = cut || e > 0.3;
      U.uF.value = gazDessous(p.descente); U.uGap.value = 1 - part(PIECES.tube, e); U.uTop.value = top - V; U.uBot.value = y + B; U.uCanal.value = p.valve > 0.5 ? 1 : 0; U.uT.value = time; U.uPx.value = px; U.uG.value = p.gaz; U.uR.value = p.rouge; U.uTone.value = 1 - 0.3 * most;
      gas.position.y = PIECES.tube.by[1] * part(PIECES.tube, e);
      aUp.visible = aDn.visible = p.fleches > 0.01; if (aUp.visible) { aUp.position.y = U.uTop.value - 6; size(aUp, 5.2 * p.fleches); aDn.position.y = U.uBot.value + 3.4; size(aDn, 2.2 * p.fleches); }
    },
  };
}
