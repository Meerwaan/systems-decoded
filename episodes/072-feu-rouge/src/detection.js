// DOSSIER 072 — Feu rouge : THE SYSTEM, solid — the induction loop under your lane, its lead, the draw pit, the duct,
// and the grey cabinet at the corner with the DETECTOR card (the heart) and the CONTROLLER. Plus what the principle
// draws: the current in the wire, the field's rings, the eddy currents in the metal above, the detector's trace.
// Brief: docs/072-decors.md › detection.js; journal: docs/journal/072-detection.md.
//
//   buildDetection() → { group, A, update(S, time, px) }
//     group   added to the scene by world.js at the origin, never moved: the CROSSROADS' frame (plan.js)
//     A       anchors (Object3D): plug (the plug's top centre), wire (the loop's near-right corner, in its groove — it
//             rises with the wire), lead (where the lead dives under the kerb), chamber (the draw pit's lid), cabinet (the
//             cabinet's door centre), heart (the detector card's front), ctrl (the controller's front), trace (the
//             trace's centre — it moves with the trace, see `trace`), field (the top of the field's rings over the loop)
//     update  sixteen times a frame, nothing allocated. Reads ONLY:
//               explode  0 in place → 1 the plug opens upward in cascade, along its assembly axis (outer → heart): the
//                        mastic lifts out of its cuts (to 125), the wearing course rises carrying the wire in its groove
//                        (to 42), the copper wire rises out of the groove as a rectangle of its own (to 85), the lead
//                        peels out of its cut after it, still hooked to the wire, down to the kerb (the base course
//                        stays). Gaps ≈ 0.06–0.08 s under the act's power3.out over 1.2 s; no overshoot
//               cut      0 the plug whole → 1 its half toward the junction (z < SECTION.z) gone: the face shows the base
//                        course, the wearing course, the two grooves with the wire's three turns in section (copper
//                        cores), the mastic on top, the soil under it; a dark soil floor at the bottom of the hole
//               dig      the plug's asphalt turns to X-ray (glass + edges), so do the mastic, the pit's walls and lid and
//                        the duct: the wire, the lead and the cable inside stay solid (carrefour.js does the road: DIG)
//               loop     the wire alive: lit veille, and through its mastic from above (the rectangle « s'allume ») (0–1);
//                        when the wire is lifted out (explode) it glows a little on its own, so the heart of the plug
//                        is the brightest thing of the exploded view
//               flow     the current: veille dashes going back and forth round the wire (AC), the copper cores of the
//                        section pulsing (0–1, how visible)
//               field    the field's rings round the wire's two sides, breathing with the current (0–1, how visible)
//               sense    what the metal above does to the loop (0 nothing → 1 the threshold → 1.3 a car; a bike ≈ 0.15):
//                        the rings squash under `eddyY`, the eddy whirls light in that plane (∝ sense × field), the
//                        trace's waves tighten, its gauge crosses the threshold at 1 (signal under, veille from it), the
//                        detector card's « présence » LED lights from 1
//               eddyY    the height (cm) of the plane where the eddy whirls turn: a car's floor ≈ 25 (whirls spread
//                        over the loop), a bike's rims ≈ 34 (a few small whirls on the wheel's line, plan.js BIKE.x)
//               link     a pulse runs the lead, the pit, the duct, up into the cabinet: 0 at the loop → 1 at the card
//                        (hidden at 0 and at 1); a short trail of light follows its head
//               cab      the cabinet: 0 solid painted grey → 1 X-ray shell, the rack inside solid and lit (its lamp)
//               heart    the detector card lit, outlined veille, its light on the rack: the heart (0–1)
//               trace    the detector's trace shown (0–1). ONE trace: over the section when `cut` ≥ 0.5, else in the
//                        cabinet just above the detector card
//               notify   a pulse from the detector card to the controller: 0 → 1 (hidden at 0 and 1)
//               tempo    the controller's computed delay running out: its bar empties 0 → 1, then its lamp turns veille
//               place    (read for the light only) the plug's own key comes up as the place sinks into the dark
// Dimensions are plausible, not sourced: never a number on screen (docs/faits/072-feu-rouge.md).
import * as THREE from "three";
import { solid, glow, glass, asShell, box, cyl, anchor, edgesOf, fatLine, setGlow, mergeGeometries, placed } from "@kit/build3d.js";
import { BRAND } from "@kit/brand.js";
import { rng } from "@kit/rng.js";
import { asphaltMaterial } from "./carrefour.js";
import { LOOP, BLOCK, EXPLODE, CHAMBER, DUCT, CABINET, SECTION, BIKE } from "./plan.js";

const clamp01 = (x) => Math.min(1, Math.max(0, x));
const ease = (u) => u * u * (3 - 2 * u);
const win = (k, a, b) => ease(clamp01((k - a) / (b - a)));
const smooth = (a, b, x) => ease(clamp01((x - a) / (b - a)));
const TAU = Math.PI * 2;

// the cascade, in cm (see the journal: the physical order, mastic on top, the wire above the course that held it)
const RISE = EXPLODE.wire > EXPLODE.wear ? EXPLODE : { mastic: 125, wire: 85, wear: 42, base: 0 };

/** A matte material without the machining grain (asphalt, concrete, paint, rubber). */
const matte = (c, o = {}) => {
  const m = solid(c, { rough: 0.85, ...o });
  m.userData.finish = false;
  return m;
};

/* ───────────────────────────────────────── geometry helpers */

/** A path through points, its corners rounded by `round` cm. */
function pathOf(points, round = 0) {
  const P = points.map((p) => new THREE.Vector3(...p));
  const path = new THREE.CurvePath();
  let prev = P[0].clone();
  for (let i = 1; i < P.length; i++) {
    const a = P[i], next = P[i + 1];
    if (next && round > 0) {
      const din = a.clone().sub(P[i - 1]), dout = next.clone().sub(a);
      const k = Math.min(round, din.length() * 0.45, dout.length() * 0.45);
      const p1 = a.clone().addScaledVector(din.normalize(), -k), p2 = a.clone().addScaledVector(dout.normalize(), k);
      path.add(new THREE.LineCurve3(prev, p1));
      path.add(new THREE.QuadraticBezierCurve3(p1, a.clone(), p2));
      prev = p2;
    } else {
      path.add(new THREE.LineCurve3(prev, a.clone()));
      prev = a.clone();
    }
  }
  return path;
}
/** A tube along points, with an `arc` attribute (cm from the start + arc0) for the flow shaders. */
function tube(points, r, { round = 0, radial = 10, per = 0.6, arc0 = 0 } = {}) {
  const path = pathOf(points, round);
  const L = path.getLength();
  const g = new THREE.TubeGeometry(path, Math.max(8, Math.ceil(L * per)), r, radial, false);
  const uv = g.attributes.uv;
  const arc = new Float32Array(uv.count);
  for (let i = 0; i < uv.count; i++) arc[i] = arc0 + uv.getX(i) * L;
  g.setAttribute("arc", new THREE.BufferAttribute(arc, 1));
  g.userData.length = L;
  return g;
}
/** Box UVs in centimetres (a texture tile of `tile` cm), offset by the box's own place so neighbours line up. */
function cmUV(geo, tile, [ox, oy, oz] = [0, 0, 0]) {
  const p = geo.attributes.position, n = geo.attributes.normal, uv = geo.attributes.uv;
  for (let i = 0; i < uv.count; i++) {
    const x = p.getX(i) + ox, y = p.getY(i) + oy, z = p.getZ(i) + oz;
    const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i));
    if (ax > 0.5) uv.setXY(i, z / tile, y / tile);
    else if (ay > 0.5) uv.setXY(i, x / tile, z / tile);
    else uv.setXY(i, x / tile, y / tile);
  }
  return geo;
}
/** A sawn face's matter, drawn once: binder and stones, seeded. */
function grain(seed, { bg, stones, n, r: [r0, r1] }) {
  const c = document.createElement("canvas");
  c.width = c.height = 256;
  const g = c.getContext("2d");
  const R = rng(seed);
  g.fillStyle = bg;
  g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < n; i++) {
    const x = R() * 256, y = R() * 256, r = r0 + (r1 - r0) * R() ** 2;
    g.fillStyle = stones[Math.floor(R() * stones.length)];
    const k = 5 + Math.floor(R() * 3), a0 = R() * TAU, pts = [];
    for (let j = 0; j < k; j++) {
      const a = a0 + (j / k) * TAU, rr = r * (0.7 + 0.3 * R());
      pts.push([Math.cos(a) * rr, Math.sin(a) * rr * 0.8]);
    }
    // a stone near the border is drawn again on the other side: the tile repeats
    for (const dx of [-256, 0, 256]) for (const dy of [-256, 0, 256]) {
      if (x + dx < -r || x + dx > 256 + r || y + dy < -r || y + dy > 256 + r) continue;
      g.beginPath();
      for (const [u, v] of pts) g.lineTo(x + dx + u, y + dy + v);
      g.fill();
    }
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

/* ───────────────────────────────────────── light materials */

/** A conductor's light, along its `arc`: a steady glow, dashes that go back and forth (AC), a head that runs. */
function flowMat(color = BRAND.veille) {
  const mat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: {
      uColor: { value: new THREE.Color(color) }, uAmount: { value: 0 }, uOn: { value: 0 }, uDash: { value: 0 }, uPhase: { value: 0 },
      uPeriod: { value: 24 }, uHead: { value: -1e4 }, uHeadOn: { value: 0 }, uTrail: { value: 110 },
    },
    vertexShader: /* glsl */ `
      attribute float arc; varying float vArc; varying float vFace;
      void main() {
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vFace = abs(dot(normalize(normalMatrix * normal), normalize(-mv.xyz)));
        vArc = arc;
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor; uniform float uAmount, uOn, uDash, uPhase, uPeriod, uHead, uHeadOn, uTrail;
      varying float vArc; varying float vFace;
      void main() {
        if (uAmount < 0.003) discard;
        float core = pow(clamp(vFace, 0.0, 1.0), 1.4);
        float d = fract(vArc / max(uPeriod, 1.0) - uPhase);
        float dash = smoothstep(0.0, 0.12, d) * (1.0 - smoothstep(0.42, 0.56, d));
        float b = uHead - vArc;
        float head = exp(-b * b / 60.0);
        float trail = b > 0.0 ? exp(-b / max(uTrail, 1.0)) : 0.0;
        float k = uOn * (1.0 - 0.55 * uDash) + 1.5 * uDash * dash + uHeadOn * (2.2 * head + 0.8 * trail);
        gl_FragColor = vec4(uColor * (min(k, 2.6) * uAmount * (0.28 + 0.72 * core)), 1.0);
      }`,
  });
  mat.userData.noFade = true;
  return mat;
}
/** The field's rings (tori in the xy plane): squashed above y = 0 under the metal (uH), a highlight that swings. */
function ringMat(side) {
  const mat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { uColor: { value: new THREE.Color(BRAND.veille) }, uAmount: { value: 0 }, uH: { value: 1e5 }, uBreath: { value: 0 }, uSpin: { value: 0 }, uSide: { value: side } },
    vertexShader: /* glsl */ `
      uniform float uH, uBreath; varying float vA; varying float vSq; varying float vFace;
      void main() {
        vec3 p = position * (1.0 + uBreath);
        vA = atan(position.y, position.x);
        vec4 wp = modelMatrix * vec4(p, 1.0);
        vSq = 1.0;
        if (wp.y > 0.0) {
          float t = exp(-2.0 * wp.y / max(uH, 4.0));
          float ny = max(uH, 4.0) * (1.0 - t) / (1.0 + t);
          vSq = ny / max(wp.y, 0.001);
          wp.y = ny;
        }
        vec4 mv = viewMatrix * wp;
        vec3 n = normalize(mat3(viewMatrix) * mat3(modelMatrix) * normal);
        vFace = abs(dot(n, normalize(-mv.xyz)));
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor; uniform float uAmount, uSpin, uSide; varying float vA; varying float vSq; varying float vFace;
      void main() {
        if (uAmount < 0.003) discard;
        float h = pow(clamp(0.5 + 0.5 * cos(2.0 * (vA - uSpin * uSide)), 0.0, 1.0), 8.0);
        float k = (0.5 + 1.0 * h) * (1.0 + 1.3 * (1.0 - clamp(vSq, 0.0, 1.0)));
        float core = 0.35 + 0.65 * pow(clamp(vFace, 0.0, 1.0), 1.2);
        gl_FragColor = vec4(uColor * (min(k, 2.4) * uAmount * core), 1.0);
      }`,
  });
  mat.userData.noFade = true;
  return mat;
}
/** A soft light that has a place: a billboard, a bright heart and a short fall-off (additive). 036's, via 064. */
function softGlow(size, color) {
  const mat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { uColor: { value: new THREE.Color(color) }, uAmount: { value: 0 }, uSize: { value: size } },
    vertexShader: /* glsl */ `
      uniform float uSize; varying vec2 vUv;
      void main() {
        vUv = uv;
        vec4 mv = modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0);
        mv.xy += position.xy * uSize;
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor; uniform float uAmount; varying vec2 vUv;
      void main() {
        float r = clamp(length(vUv - 0.5) * 2.0, 0.0, 1.0);
        float a = exp(-r * r * 5.0) * (1.0 - smoothstep(0.6, 1.0, r));
        gl_FragColor = vec4(uColor * (a * uAmount), 1.0);
      }`,
  });
  mat.userData.noFade = true;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mat);
  m.renderOrder = 6;
  m.frustumCulled = false;
  return m;
}
/** The detector's trace, a schematic: a wave that tightens, a gauge with its threshold. No number, no maker's screen. */
function traceMat() {
  const v = new THREE.Color(BRAND.veille), s = new THREE.Color(BRAND.signal), k = new THREE.Color(BRAND.ink);
  const mat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false,
    uniforms: {
      uAmount: { value: 0 }, uFreq: { value: 3 }, uPhase: { value: 0 }, uLevel: { value: 0 }, uThresh: { value: 1 / 1.3 }, uAspect: { value: 2.4 },
      uV: { value: v }, uS: { value: s }, uK: { value: k },
    },
    vertexShader: /* glsl */ `varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: /* glsl */ `
      uniform float uAmount, uFreq, uPhase, uLevel, uThresh, uAspect; uniform vec3 uV, uS, uK; varying vec2 vUv;
      float line(float d, float w) { float f = max(fwidth(d), 1e-4); return 1.0 - smoothstep(w - f, w + f, abs(d)); }
      void main() {
        if (uAmount < 0.003) discard;
        vec2 p = vUv;
        vec2 q = (p - 0.5) * vec2(uAspect, 1.0);
        vec2 dq = abs(q) - vec2(uAspect * 0.5 - 0.07, 0.43);
        float sd = length(max(dq, 0.0)) + min(max(dq.x, dq.y), 0.0) - 0.05;
        float fw = max(fwidth(sd), 1e-4);
        float inside = 1.0 - smoothstep(-fw, fw, sd);
        vec3 c = vec3(0.012, 0.014, 0.013); float a = 0.7 * inside;
        float fr = line(sd, 0.012); c = mix(c, uK * 0.9, fr); a = max(a, fr * 0.9);
        // the wave: the loop's oscillation, its frequency rises with what is over it
        float x0 = 0.07, x1 = 0.93;
        float u = (p.x - x0) / (x1 - x0);
        float ends = smoothstep(0.0, 0.04, u) * (1.0 - smoothstep(0.96, 1.0, u));
        float A = 0.17, y0 = 0.63;
        float ph = 6.2831853 * uFreq * u - uPhase;
        float yw = y0 + A * sin(ph);
        float slope = A * 6.2831853 * uFreq * cos(ph) / ((x1 - x0) * uAspect);
        float dist = (p.y - yw) / sqrt(1.0 + slope * slope);
        float wv = line(dist, 0.026) * ends;
        float ax = line(p.y - y0, 0.006) * ends * 0.35;
        c = mix(c, uK * 0.6, ax); a = max(a, ax);
        c = mix(c, uV * 1.8, wv); a = max(a, wv);
        // the gauge: how far the frequency has moved, against the detector's threshold
        float g0 = 0.1, g1 = 0.9, gy = 0.2;
        float inBar = step(g0, p.x) * step(p.x, g1) * line(p.y - gy, 0.035);
        c = mix(c, uK * 0.18, inBar * 0.8); a = max(a, inBar * 0.8);
        float xf = g0 + (g1 - g0) * clamp(uLevel, 0.0, 1.0);
        float fill = step(g0, p.x) * (1.0 - smoothstep(xf - 0.004, xf + 0.004, p.x)) * line(p.y - gy, 0.03);
        vec3 fc = uLevel >= uThresh ? uV * 1.9 : uS * 1.6;
        c = mix(c, fc, fill); a = max(a, fill);
        float xt = g0 + (g1 - g0) * uThresh;
        float tick = line(p.x - xt, 0.007) * step(abs(p.y - gy), 0.085);
        c = mix(c, uK * 1.4, tick); a = max(a, tick);
        gl_FragColor = vec4(c, a * uAmount);
      }`,
  });
  mat.userData.noFade = true;
  return mat;
}

/* ───────────────────────────────────────── fading groups */

/** Everything a group holds fades together (solids: opacity; glass: uAmount). Shared with no other group. */
function fader(group) {
  const mats = new Set();
  const shadows = [];
  group.traverse((o) => {
    if (o.userData.shell || !o.material) return;
    for (const m of [o.material].flat()) if (!m.userData.noFade) mats.add(m);
    if (o.castShadow) shadows.push(o);
  });
  return { group, mats: [...mats], shadows, a: -1 };
}
function fade(f, a) {
  if (Math.abs(f.a - a) < 1e-4) return;
  f.a = a;
  f.group.visible = a > 0.004;
  for (const o of f.shadows) o.castShadow = a > 0.6;
  for (const m of f.mats) {
    if (m.uniforms?.uAmount) {
      m.uniforms.uAmount.value = a;
      continue;
    }
    const base = m.userData.base ?? 1;
    m.opacity = base * a;
    const tr = (m.userData.transparent ?? false) || a < 0.999;
    if (m.transparent !== tr) {
      m.transparent = tr;
      m.needsUpdate = true;
    }
    m.depthWrite = (m.userData.depthWrite ?? true) && a > 0.55;
  }
}
/** A mesh, shadows on, edges if asked. */
function mesh(parent, geo, mat, pos, o = {}) {
  const m = new THREE.Mesh(geo, mat);
  if (pos) m.position.set(...pos);
  if (o.rot) m.rotation.set(...o.rot);
  const lit = !(Array.isArray(mat) ? mat[0] : mat).isShaderMaterial && !(Array.isArray(mat) ? mat[0] : mat).isMeshBasicMaterial;
  m.castShadow = lit && o.cast !== false;
  m.receiveShadow = lit;
  if (o.edges) {
    const light = !Array.isArray(mat) && mat.color && 0.2126 * mat.color.r + 0.7152 * mat.color.g + 0.0722 * mat.color.b > 0.3;
    m.add(edgesOf(geo, { color: o.edgeColor ?? (light ? 0x1d2226 : BRAND.ink), width: o.edgeWidth ?? (light ? 1.8 : 2), opacity: o.edges === true ? 0.6 : o.edges }));
  }
  parent.add(m);
  return m;
}

/* ───────────────────────────────────────── the system */

export function buildDetection() {
  const group = new THREE.Group();
  group.name = "detection";
  const A = {};
  const W = BLOCK.x[1] - BLOCK.x[0], cx = (BLOCK.x[0] + BLOCK.x[1]) / 2;
  const ZS = SECTION.z;
  const halves = [["B", ZS, BLOCK.z[1]], ["F", BLOCK.z[0], ZS]]; // back (stays), front (goes with `cut`)

  // ── the sawn faces' matter
  const tex = {
    wear: grain(11, { bg: "#211f1c", stones: ["#6d6a63", "#8a867d", "#55524c", "#9b968b", "#3e3b36"], n: 900, r: [1.5, 7] }),
    base: grain(23, { bg: "#3a342c", stones: ["#7d7468", "#948a7b", "#5e564b", "#a69c8b", "#4a433a"], n: 420, r: [3, 13] }),
    soil: grain(37, { bg: "#2a241d", stones: ["#4a4036", "#5c5145", "#3a3129"], n: 300, r: [1, 5] }),
  };
  const sawn = (t, c, tile) => {
    const m = matte(c, { rough: 0.9 });
    m.map = t;
    m.userData.tile = tile;
    return m;
  };

  // ── the plug: groups that rise (mastic, wearing course with the wire), the base course that stays, the soil
  const M = new THREE.Group(), Wc = new THREE.Group(), Wi = new THREE.Group(), Bc = new THREE.Group();
  group.add(M, Wc, Bc);
  Wc.add(Wi);
  const F = {}; // faders
  const solids = { wear: {}, base: {}, mastic: {}, wire: {} };
  const glassy = { wear: {}, base: {} };
  const plugEdges = [];
  const glints = []; // retouche 10/12

  // the loop's path, its corners cut at 45° (as they are sawn, so the wire does not bend sharp); split at the section
  const [x0, x1] = LOOP.x, [z0, z1] = LOOP.z, ch = 14;
  const loopPts = {
    B: [[x1, ZS], [x1, z1 - ch], [x1 - ch, z1], [x0 + ch, z1], [x0, z1 - ch], [x0, ZS]],
    F: [[x0, ZS], [x0, z0 + ch], [x0 + ch, z0], [x1 - ch, z0], [x1, z0 + ch], [x1, ZS]],
  };
  const tailOnPlug = [[x1, LOOP.tail[0][1]], [BLOCK.x[1], LOOP.tail[0][1]]];
  const at = (pts, y) => pts.map(([x, z]) => [x, y, z]);
  const STRANDS = [-5.6, -4.2, -2.8];
  const YW = -4.2; // the wire bundle's centre in its groove
  const flow = { wireB: flowMat(), wireF: flowMat(), masB: flowMat(), masF: flowMat(), path: flowMat(), notify: flowMat() };
  let arcB = 0;

  for (const [h, za, zb] of halves) {
    const l = zb - za, zc = (za + zb) / 2;
    // the wearing course: its top is THE street's asphalt; its sawn sides show the enrobé's stones
    const top = asphaltMaterial();
    const side = sawn(tex.wear, 0x9a958c, 30);
    const gW = new THREE.Group();
    Wc.add(gW);
    const wg = cmUV(new THREE.BoxGeometry(W, BLOCK.wear, l), 30, [cx, -BLOCK.wear / 2, zc]);
    mesh(gW, wg, [side, side, top, side, side, side], [cx, -BLOCK.wear / 2, zc]);
    // the open saw cut (seen once the mastic has lifted, and once the wire has left it)
    const cutMat = matte(0x070707, { rough: 1 });
    const grooves = h === "B" ? [loopPts.B] : [loopPts.F, tailOnPlug];
    for (const pts of grooves) {
      for (let i = 0; i < pts.length - 1; i++) {
        const [ax, az] = pts[i], [bx, bz] = pts[i + 1];
        const len = Math.hypot(bx - ax, bz - az);
        const g = mesh(gW, new THREE.BoxGeometry(2.6, 0.06, len + 2.6), cutMat, [(ax + bx) / 2, 0.04, (az + bz) / 2], { cast: false });
        g.rotation.y = Math.atan2(bx - ax, bz - az);
      }
    }
    solids.wear[h] = gW;
    // its X-ray twin
    const gWg = new THREE.Group();
    Wc.add(gWg);
    const wGlass = mesh(gWg, new THREE.BoxGeometry(W, BLOCK.wear, l), glass(BRAND.ink, { rim: 0.35, edge: 0.55, base: 0.01 }), [cx, -BLOCK.wear / 2, zc]);
    asShell([wGlass]);
    const wl = edgesOf(new THREE.BoxGeometry(W, BLOCK.wear, l), { opacity: 0.5, width: 1.8 });
    wl.position.copy(wGlass.position);
    gWg.add(wl);
    glassy.wear[h] = gWg;

    // the base course: coarser, browner; it stays in its hole
    const btop = sawn(tex.base, 0x8c857a, 40), bside = sawn(tex.base, 0x9a9387, 40);
    const gB = new THREE.Group();
    Bc.add(gB);
    const yb = -BLOCK.wear - BLOCK.base / 2;
    mesh(gB, cmUV(new THREE.BoxGeometry(W, BLOCK.base, l), 40, [cx, yb, zc]), [bside, bside, btop, bside, bside, bside], [cx, yb, zc]);
    solids.base[h] = gB;
    const gBg = new THREE.Group();
    Bc.add(gBg);
    const bGlass = mesh(gBg, new THREE.BoxGeometry(W, BLOCK.base, l), glass(BRAND.ink, { rim: 0.25, edge: 0.4, base: 0.006 }), [cx, yb, zc]);
    asShell([bGlass]);
    glassy.base[h] = gBg;

    // the mastic: a black glossy bead that closes the cut, flush with the road
    const gM = new THREE.Group();
    M.add(gM);
    const masMat = matte(0x161718, { rough: 0.16, coat: 1, coatRough: 0.08 }); // retouche 10/12: glossier, it reads black AND shiny
    for (const pts of grooves) mesh(gM, tube(at(pts, -1.0), 1.45, { radial: 10 }), masMat, null);
    if (h === "B") for (const s of [x0, x1]) mesh(gM, new THREE.CircleGeometry(1.45, 16), masMat, [s, -1.0, ZS - 0.15], { rot: [0, Math.PI, 0], cast: false });
    solids.mastic[h] = gM;
    // retouche 10/12: the glint along the bead's crown, only once it has lifted (black on the dark place, it vanished)
    for (const pts of grooves) {
      const gl = fatLine(at(pts, 0.5), { color: BRAND.ink, width: 2.2, opacity: 0 });
      M.add(gl);
      glints.push([h, gl.material]);
    }
    // the light through the mastic (from above: the rectangle « s'allume »)
    const mf = h === "B" ? flow.masB : flow.masF;
    for (const pts of h === "B" ? [loopPts.B] : [loopPts.F]) M.add(Object.assign(new THREE.Mesh(tube(at(pts, 0.05), 0.95, { radial: 8, arc0: h === "B" ? 0 : arcB }), mf), { renderOrder: 7 }));

    // the wire: three turns of insulated copper in the groove's bottom, and its light
    const gI = new THREE.Group();
    Wi.add(gI);
    const ins = matte(0x26282b, { rough: 0.45, coat: 0.3 });
    for (const y of STRANDS) mesh(gI, tube(at(loopPts[h], y), 0.72, { radial: 8 }), ins, null);
    solids.wire[h] = gI;
    const wgeo = tube(at(loopPts[h], YW), 2.1, { radial: 10, arc0: h === "B" ? 0 : arcB });
    if (h === "B") arcB = wgeo.userData.length;
    Wi.add(Object.assign(new THREE.Mesh(wgeo, h === "B" ? flow.wireB : flow.wireF), { renderOrder: 7 }));
  }

  // the section's face (back half, z = SECTION.z): the grooves' voids, the copper cores in section, pulsing
  const caps = new THREE.Group();
  Wi.add(caps);
  const copper = solid(0xc0743e, { rough: 0.32, metal: 0.45 });
  const coreGlow = glow(BRAND.veille, 0, { additive: true });
  const insCap = matte(0x2b2d30, { rough: 0.5 });
  for (const s of [x0, x1]) {
    for (const y of STRANDS) {
      mesh(caps, new THREE.CircleGeometry(0.72, 20), insCap, [s, y, ZS - 0.2], { rot: [0, Math.PI, 0], cast: false });
      mesh(caps, new THREE.CircleGeometry(0.44, 20), copper, [s, y, ZS - 0.3], { rot: [0, Math.PI, 0], cast: false });
      const g = new THREE.Mesh(new THREE.CircleGeometry(0.62, 20), coreGlow);
      g.position.set(s, y, ZS - 0.4);
      g.rotation.y = Math.PI;
      g.renderOrder = 7;
      caps.add(g);
    }
  }
  const voids = new THREE.Group(); // in the wearing course's face (it rises with it)
  Wc.add(voids);
  for (const s of [x0, x1]) mesh(voids, new THREE.PlaneGeometry(2.6, 6.6), matte(0x050505, { rough: 1 }), [s, -3.3, ZS - 0.1], { rot: [0, Math.PI, 0], cast: false });

  // the plug's outline (one piece while whole; the back half's once cut) — it appears as the place sinks and as it opens
  const edgeMats = [];
  const outline = (w, h, l, pos, parent) => {
    const e = edgesOf(new THREE.BoxGeometry(w, h, l), { opacity: 0.7, width: 1.8 });
    e.position.set(...pos);
    parent.add(e);
    edgeMats.push(e.material);
    return e;
  };
  const wearWhole = outline(W, BLOCK.wear, BLOCK.z[1] - BLOCK.z[0], [cx, -BLOCK.wear / 2, (BLOCK.z[0] + BLOCK.z[1]) / 2], Wc);
  const wearBack = outline(W, BLOCK.wear, BLOCK.z[1] - ZS, [cx, -BLOCK.wear / 2, (ZS + BLOCK.z[1]) / 2], Wc);
  const baseWhole = outline(W, BLOCK.base, BLOCK.z[1] - BLOCK.z[0], [cx, -BLOCK.wear - BLOCK.base / 2, (BLOCK.z[0] + BLOCK.z[1]) / 2], Bc);
  const baseBack = outline(W, BLOCK.base, BLOCK.z[1] - ZS, [cx, -BLOCK.wear - BLOCK.base / 2, (ZS + BLOCK.z[1]) / 2], Bc);
  plugEdges.push(wearWhole, wearBack, baseWhole, baseBack);

  // the soil under the plug: its face in the section; the hole's floor once the front half is gone
  const soilMat = sawn(tex.soil, 0x7a6e60, 35);
  const ys = -BLOCK.wear - BLOCK.base;
  mesh(group, cmUV(new THREE.BoxGeometry(W, 45, BLOCK.z[1] - ZS), 35, [cx, ys - 22.5, (ZS + BLOCK.z[1]) / 2]), soilMat, [cx, ys - 22.5, (ZS + BLOCK.z[1]) / 2], { cast: false });
  mesh(group, cmUV(new THREE.BoxGeometry(W, 2, ZS - BLOCK.z[0]), 35, [cx, ys - 1, ZS / 2]), soilMat, [cx, ys - 1, (BLOCK.z[0] + ZS) / 2], { cast: false });

  A.plug = anchor(group, cx, 0, (BLOCK.z[0] + BLOCK.z[1]) / 2);
  A.wire = anchor(Wi, x1, YW, z0);
  A.field = anchor(group, LOOP.centre[0], 60, LOOP.centre[2]);

  // ── the lead: from the loop's right side, in its own cut to the kerb, under it, into the pit (it bends when lifted)
  const leadPts = [[x1, YW, LOOP.tail[0][1]], [LOOP.tail[1][0] + 3, YW, LOOP.tail[0][1]], [LOOP.tail[1][0] + 15, -22, LOOP.tail[0][1]], [CHAMBER.pos[0] - 3, -22, CHAMBER.pos[2]]];
  const leadG = new THREE.Group();
  group.add(leadG);
  const leadSolid = mesh(leadG, tube(leadPts, 0.95, { round: 8, radial: 8, per: 1 }), matte(0x232528, { rough: 0.5, coat: 0.3 }), null);
  const leadGeo = tube(leadPts, 2.1, { round: 8, radial: 10, per: 1 });
  const leadGlow = new THREE.Mesh(leadGeo, flow.path);
  leadGlow.renderOrder = 7;
  leadG.add(leadGlow);
  const LEAD = leadGeo.userData.length;
  const bendables = [leadSolid, leadGlow].map((m) => {
    m.frustumCulled = false;
    return { pos: m.geometry.attributes.position, rest: Float32Array.from(m.geometry.attributes.position.array) };
  });
  // the tail's cut and mastic on the road beyond the plug (carrefour's asphalt): they never move
  const tailRoad = [[BLOCK.x[1], LOOP.tail[0][1]], [LOOP.tail[1][0], LOOP.tail[0][1]]];
  {
    const len = tailRoad[1][0] - tailRoad[0][0];
    mesh(group, new THREE.BoxGeometry(len, 0.06, 2.6), matte(0x070707, { rough: 1 }), [(tailRoad[0][0] + tailRoad[1][0]) / 2, 0.12, tailRoad[0][1]], { cast: false });
    mesh(group, tube(at(tailRoad, -0.9), 1.45, { radial: 10 }), matte(0x18191a, { rough: 0.28, coat: 0.7 }), null, { cast: false });
  }
  A.lead = anchor(group, LOOP.tail[1][0], YW, LOOP.tail[1][1]);

  // ── the draw pit: concrete walls, a gravel floor, a cast-iron lid flush with the pavement; inside, the splice
  const [px, py, pz] = CHAMBER.pos, [pw, , pd] = CHAMBER.size, pDepth = CHAMBER.size[1] + 12, wall = 6;
  const pit = new THREE.Group(), pitG = new THREE.Group();
  group.add(pit, pitG);
  const conc = sawn(grain(53, { bg: "#8d887f", stones: ["#7a756c", "#a19c92", "#6c675f"], n: 500, r: [0.6, 2.5] }), 0xb0aba1, 40);
  const pyc = py - pDepth / 2;
  const walls = [[px - pw / 2 + wall / 2, pyc, pz, wall, pDepth, pd], [px + pw / 2 - wall / 2, pyc, pz, wall, pDepth, pd], [px, pyc, pz - pd / 2 + wall / 2, pw - 2 * wall, pDepth, wall], [px, pyc, pz + pd / 2 - wall / 2, pw - 2 * wall, pDepth, wall]];
  for (const [x, y, z, a, b, c] of walls) mesh(pit, cmUV(new THREE.BoxGeometry(a, b, c), 40, [x, y, z]), conc, [x, y, z]);
  mesh(pit, new THREE.BoxGeometry(pw - 2 * wall, 3, pd - 2 * wall), matte(0x3b3732, { rough: 1 }), [px, py - pDepth + 1.5, pz]);
  const iron = solid(0x2d2c2a, { rough: 0.6, metal: 0.35 });
  iron.userData.finish = false;
  mesh(pit, box(pw, 2.4, pd, 0.4), iron, [px, py - 0.9, pz], { edges: 0.35 });
  const ribs = [];
  for (let i = -3; i <= 3; i++) for (const r of [0, Math.PI / 2]) ribs.push(placed(new THREE.BoxGeometry(pw - 14, 0.5, 1.2), { pos: [0, 0, i * 5.4], rotY: r }));
  mesh(pit, mergeGeometries(ribs), iron, [px, py + 0.55, pz], { cast: false });
  for (const [x, y, z, a, b, c] of walls) {
    const g = mesh(pitG, new THREE.BoxGeometry(a, b, c), glass(BRAND.ink, { rim: 0.3, edge: 0.5, base: 0.008 }), [x, y, z]);
    asShell([g]);
  }
  const lidG = mesh(pitG, new THREE.BoxGeometry(pw, 2.4, pd), glass(BRAND.ink, { rim: 0.3, edge: 0.6, base: 0.01 }), [px, py - 0.9, pz]);
  asShell([lidG]);
  // the splice (an epoxy sleeve) and the coil of slack left in the pit; copper shows at the joint
  const rubber = matte(0x1d1e20, { rough: 0.55, coat: 0.2 });
  const splice = mesh(group, cyl(2.6, 12, 0.8, 24), rubber, [px - 3 + 6, -22, pz], { rot: [0, 0, Math.PI / 2] });
  splice.castShadow = false;
  for (const s of [-1, 1]) mesh(group, cyl(0.55, 1.6, 0.1, 12), copper, [px + 3 + s * 7, -22, pz], { rot: [0, 0, Math.PI / 2], cast: false });
  mesh(group, new THREE.TorusGeometry(13, 1.4, 8, 40), rubber, [px - 2, py - pDepth + 5, pz], { rot: [Math.PI / 2, 0, 0], cast: false });
  A.chamber = anchor(group, px, py, pz);

  // ── the duct (PVC) from the pit to the cabinet's foot, and the feeder cable inside it, up to the detector card
  const duct = new THREE.Group(), ductG = new THREE.Group();
  group.add(duct, ductG);
  const [hx, hy, hz] = CABINET.heart;
  const ductPts = [[px + pw / 2 - 2, DUCT[0][1], pz], ...DUCT.slice(1), [DUCT[DUCT.length - 1][0], CABINET.pos[1] + 6, DUCT[DUCT.length - 1][2]]];
  const pvc = matte(0x7f8387, { rough: 0.55 });
  mesh(duct, tube(ductPts, 5.5, { round: 30, radial: 20, per: 0.25 }), pvc, null);
  const dg = mesh(ductG, tube(ductPts, 5.5, { round: 30, radial: 20, per: 0.25 }), glass(BRAND.ink, { rim: 0.45, edge: 0.6, base: 0.01 }), null);
  asShell([dg]);
  const [cX, cY, cZ] = CABINET.pos;
  const feederPts = [[px + 9, -22, pz], [px + pw / 2 - 6, -44, pz], ...ductPts.slice(0, -1), [cX, cY + 30, cZ], [cX - 6, cY + 52, cZ + 10], [hx - 1, cY + 66, hz - 3], [hx - 1, hy - 14, hz - 1], [hx - 1, hy - 10, hz]];
  const feeder = tube(feederPts, 1.5, { round: 12, radial: 8, per: 0.35, arc0: LEAD });
  mesh(group, feeder, rubber, null, { cast: false });
  const feederGlow = new THREE.Mesh(tube(feederPts, 3, { round: 12, radial: 10, per: 0.35, arc0: LEAD }), flow.path);
  feederGlow.renderOrder = 7;
  group.add(feederGlow);
  const PATH = LEAD + feeder.userData.length;
  // the path, sampled every 2 cm (the pulse's head rides it; the lead's samples bend with the wire)
  const samples = [];
  for (const [g, off] of [[pathOf(leadPts, 8), 0], [pathOf(feederPts, 12), LEAD]]) {
    const L = g.getLength(), n = Math.ceil(L / 2);
    for (let i = 0; i <= n; i++) {
      const p = g.getPointAt(i / n);
      samples.push(off + (i / n) * L, p.x, p.y, p.z);
    }
  }
  const SAMP = Float32Array.from(samples);
  const NS = SAMP.length / 4;
  const bead = new THREE.Group();
  group.add(bead);
  const beadHalo = softGlow(30, BRAND.veille);
  const beadCore = new THREE.Mesh(new THREE.SphereGeometry(1.8, 16, 10), glow(BRAND.veille, 2.4));
  bead.add(beadHalo, beadCore);

  // ── the grey cabinet: concrete plinth, painted body, door on −x, lock, hinges, louvres, a blank plate
  const [sx, sh, sz] = CABINET.size;
  const yb0 = cY + CABINET.plinth, ybc = yb0 + sh / 2, xf = cX - sx / 2;
  mesh(group, cmUV(box(sx + 10, CABINET.plinth, sz + 10, 1), 40, [cX, cY + CABINET.plinth / 2, cZ]), conc, [cX, cY + CABINET.plinth / 2, cZ], { edges: 0.3 });
  const body = new THREE.Group();
  group.add(body);
  const paint = matte(0xb9bcb7, { rough: 0.5, metal: 0.15, coat: 0.25 });
  const paintDark = matte(0x8c908c, { rough: 0.55, metal: 0.15 });
  const black = matte(0x1f2022, { rough: 0.45, metal: 0.3 });
  mesh(body, box(sx, sh, sz, 1.2), paint, [cX, ybc, cZ], { edges: 0.5 });
  mesh(body, box(sx + 4, 3, sz + 4, 1), paint, [cX, yb0 + sh + 1.5, cZ], { edges: 0.6 }); // the roof's lip
  const doorZ = [cZ - sz / 2 + 4, cZ + sz / 2 - 4], doorY = [yb0 + 4, yb0 + sh - 5];
  const dzc = (doorZ[0] + doorZ[1]) / 2, dyc = (doorY[0] + doorY[1]) / 2;
  mesh(body, box(1.2, doorY[1] - doorY[0], doorZ[1] - doorZ[0], 0.5), paint, [xf - 0.6, dyc, dzc], { edges: 0.75 });
  for (const y of [doorY[0] + 18, dyc, doorY[1] - 18]) mesh(body, cyl(1.1, 7, 0.2, 16), paintDark, [xf - 1.2, y, doorZ[0] + 1], { cast: false });
  mesh(body, cyl(1.8, 1.6, 0.3, 24), black, [xf - 1.7, dyc + 6, doorZ[1] - 8], { rot: [0, 0, Math.PI / 2], cast: false }); // the lock
  mesh(body, box(1.6, 12, 2.4, 0.6), black, [xf - 2, dyc - 4, doorZ[1] - 8], { cast: false }); // its handle
  mesh(body, box(0.5, 8, 14, 0.2), paintDark, [xf - 1.4, doorY[1] - 30, dzc], { cast: false, edges: 0.4 }); // the blank plate
  for (const yc of [doorY[0] + 14, doorY[1] - 12]) {
    mesh(body, new THREE.BoxGeometry(0.3, 13, 46), matte(0x262729, { rough: 0.9 }), [xf - 1.25, yc, dzc], { cast: false });
    for (let i = 0; i < 5; i++) mesh(body, box(1.4, 0.9, 46, 0.3), paint, [xf - 1.6, yc - 5 + i * 2.5, dzc], { rot: [0, 0, -0.5], cast: false });
  }
  // its X-ray shell
  const shell = new THREE.Group();
  group.add(shell);
  const sMesh = mesh(shell, box(sx, sh, sz, 1.2), glass(BRAND.ink, { rim: 0.3, edge: 0.6, base: 0.008, spec: 0.35 }), [cX, ybc, cZ]);
  asShell([sMesh]);
  for (const [geo, pos, op] of [[new THREE.BoxGeometry(sx, sh, sz), [cX, ybc, cZ], 0.55], [new THREE.BoxGeometry(1, doorY[1] - doorY[0], doorZ[1] - doorZ[0]), [xf - 0.6, dyc, dzc], 0.35]]) {
    const e = edgesOf(geo, { opacity: op, width: 1.8 });
    e.position.set(...pos);
    shell.add(e);
  }
  A.cabinet = anchor(group, xf, ybc, cZ);

  // ── the rack inside: mounting plate, terminal strip, lamp relays, the card cage (DETECTOR: the heart), the CONTROLLER
  const rack = new THREE.Group();
  group.add(rack);
  const xb = cX + sx / 2 - 3; // the mounting plate's face
  const galv = solid(0x9fa29f, { rough: 0.6, metal: 0.35 });
  galv.userData.finish = false;
  mesh(rack, new THREE.BoxGeometry(1.2, sh - 12, sz - 10), galv, [xb + 0.6, ybc, cZ], { cast: false });
  const rail = solid(0xc4c6c2, { rough: 0.35, metal: 0.5 });
  // the terminal strip (bornier) on its rail, the cable trunking above it
  const yT = yb0 + 24;
  mesh(rack, new THREE.BoxGeometry(1, 3.5, sz - 16), rail, [xb - 0.5, yT, cZ], { cast: false });
  const slices = [];
  for (let z = cZ - sz / 2 + 10; z < cZ + sz / 2 - 10; z += 1.25) slices.push(placed(box(5.5, 6, 1.0, 0.2, 1), { pos: [0, 0, z - cZ] }));
  mesh(rack, mergeGeometries(slices), matte(0x8e908c, { rough: 0.5 }), [xb - 3.8, yT, cZ], { cast: false });
  mesh(rack, box(5, 4.5, sz - 14, 0.4), matte(0x9c9e9a, { rough: 0.6 }), [xb - 3.5, yT + 10, cZ], { cast: false, edges: 0.3 });
  // the lamps' relays (one per light group), on their rail
  const yR = yb0 + 46;
  mesh(rack, new THREE.BoxGeometry(1, 3.5, 54), rail, [xb - 0.5, yR, hz - 4], { cast: false });
  for (let i = 0; i < 6; i++) {
    const z = hz - 28 + i * 9.5;
    mesh(rack, box(9, 8, 7.5, 0.6), matte(0x2f3134, { rough: 0.45 }), [xb - 5.5, yR, z], { cast: false, edges: 0.35 });
    mesh(rack, box(0.6, 1.6, 3, 0.2), matte(0x9c9e9a, { rough: 0.5 }), [xb - 10.2, yR + 2, z], { cast: false });
  }
  // the card cage: rails, side plates, three cards; the detector card is the one at CABINET.heart
  const cageZ = [hz - 26, hz + 18], cageY = [hy - 15, hy + 15], depth = 22;
  const cxCage = hx + depth / 2;
  for (const y of cageY) mesh(rack, box(depth, 1.6, cageZ[1] - cageZ[0], 0.3), rail, [cxCage, y, (cageZ[0] + cageZ[1]) / 2], { cast: false, edges: 0.35 });
  for (const z of cageZ) mesh(rack, box(depth, cageY[1] - cageY[0] + 1.6, 1, 0.3), rail, [cxCage, hy, z], { cast: false });
  const panelMat = matte(0x3a3e43, { rough: 0.4, metal: 0.3 });
  const otherMat = matte(0x2c2f33, { rough: 0.45, metal: 0.3 });
  const handle = matte(0xa9aba7, { rough: 0.4, metal: 0.3 });
  const cardW = 8.5, cardH = cageY[1] - cageY[0] - 2;
  for (const [dz, mat] of [[-cardW - 1, otherMat], [cardW + 1, otherMat], [-2 * cardW - 4.5, otherMat]]) {
    mesh(rack, box(1, cardH, cardW, 0.3), mat, [hx + 0.5, hy, hz + dz], { cast: false, edges: 0.4 });
    mesh(rack, box(0.8, 0.8, 0.8, 0.2), glow(BRAND.veille, 0.9), [hx - 0.3, hy + cardH / 2 - 4, hz + dz], { cast: false });
  }
  // THE DETECTOR CARD: its front, two LEDs (power, presence), two sensitivity knobs, the terminal plug at its foot,
  // its board behind (only seen in X-ray from aside)
  const heartG = new THREE.Group();
  rack.add(heartG);
  mesh(heartG, box(1.2, cardH, cardW, 0.35), panelMat, [hx + 0.6, hy, hz], { edges: 0.55 });
  mesh(heartG, new THREE.BoxGeometry(depth - 2, cardH - 3, 0.25), matte(0x30332f, { rough: 0.6 }), [hx + depth / 2 + 1, hy, hz], { cast: false });
  for (const s of [-1, 1]) mesh(heartG, box(2, 1.6, 4.5, 0.4), handle, [hx - 0.8, hy + s * (cardH / 2 - 1.6), hz], { cast: false });
  for (const dy of [-1.5, -5]) mesh(heartG, cyl(1, 1.2, 0.2, 16), handle, [hx - 0.5, hy + dy, hz], { rot: [0, 0, Math.PI / 2], cast: false });
  mesh(heartG, box(2.4, 3.4, 6, 0.4), matte(0x232528, { rough: 0.5 }), [hx - 0.9, hy - cardH / 2 + 3.6, hz], { cast: false }); // the plug
  const ledPower = glow(BRAND.veille, 0.8), ledSense = glow(BRAND.veille, 0);
  mesh(heartG, new THREE.SphereGeometry(0.75, 12, 8), ledPower, [hx - 0.2, hy + 6.5, hz - 2], { cast: false });
  mesh(heartG, new THREE.SphereGeometry(0.75, 12, 8), ledSense, [hx - 0.2, hy + 6.5, hz + 2], { cast: false });
  // its veille outline and its own light
  const rimMat = glow(BRAND.veille, 0, { additive: true });
  for (const [w, hh, dy, dz] of [[cardW + 1.4, 0.45, cardH / 2 + 0.5, 0], [cardW + 1.4, 0.45, -cardH / 2 - 0.5, 0], [0.45, cardH + 1.4, 0, cardW / 2 + 0.5], [0.45, cardH + 1.4, 0, -cardW / 2 - 0.5]]) {
    const r = new THREE.Mesh(new THREE.BoxGeometry(0.5, hh, w === 0.45 ? 0.45 : w), rimMat);
    r.position.set(hx - 0.2, hy + dy, hz + dz);
    r.renderOrder = 7;
    heartG.add(r);
  }
  const heartHalo = softGlow(30, BRAND.veille);
  heartHalo.position.set(hx - 2, hy, hz);
  heartG.add(heartHalo);
  const heartLight = new THREE.PointLight(BRAND.veille, 0, 120, 2);
  heartLight.position.set(hx - 18, hy + 2, hz);
  group.add(heartLight);
  // THE CONTROLLER: a chassis, its delay bar (empties as the green is computed), its « vert » lamp, vents, handles
  const [kx, ky, kz] = CABINET.ctrl;
  const ctrlG = new THREE.Group();
  rack.add(ctrlG);
  const kw = 30, kh = 40, kd = xb - kx;
  mesh(ctrlG, box(kd, kh, kw, 0.8), matte(0x5b5f64, { rough: 0.45, metal: 0.3 }), [kx + kd / 2, ky, kz], { edges: 0.5 });
  mesh(ctrlG, box(0.6, 5.4, 23.5, 0.2), matte(0x0c0d0e, { rough: 0.6 }), [kx - 0.2, ky + 10, kz], { cast: false, edges: 0.5 });
  const tempoMat = glow(BRAND.ink, 0.75); // retouche 10/12: was 2.2, burnt white next to the card
  const tempoBar = new THREE.Mesh(new THREE.BoxGeometry(0.3, 3.6, 1), tempoMat);
  tempoBar.position.set(kx - 0.65, ky + 10, kz - 10.6);
  ctrlG.add(tempoBar);
  const vertMat = glow(BRAND.veille, 0);
  mesh(ctrlG, cyl(2.2, 0.8, 0.2, 20), black, [kx - 0.3, ky + 2, kz - 7], { rot: [0, 0, Math.PI / 2], cast: false });
  mesh(ctrlG, new THREE.CircleGeometry(1.7, 20), vertMat, [kx - 0.75, ky + 2, kz - 7], { rot: [0, -Math.PI / 2, 0], cast: false });
  const vertHalo = softGlow(16, BRAND.veille);
  vertHalo.position.set(kx - 1.5, ky + 2, kz - 7);
  ctrlG.add(vertHalo);
  for (let i = 0; i < 6; i++) mesh(ctrlG, new THREE.BoxGeometry(0.3, 0.8, 16), matte(0x16171a, { rough: 0.9 }), [kx - 0.1, ky - 8 - i * 1.8, kz + 3], { cast: false });
  for (const s of [-1, 1]) mesh(ctrlG, box(2, 6, 1.6, 0.4), handle, [kx - 1, ky, kz + s * (kw / 2 - 2)], { cast: false });
  A.heart = anchor(group, hx, hy, hz);
  A.ctrl = anchor(group, kx, ky, kz);
  // the bus from the detector to the controller (a flat cable on the front): the notify pulse runs it
  const busPts = [[hx - 2.4, hy - cardH / 2 + 2, hz + 2.2], [hx - 2.4, ky, hz + 2.2], [hx - 2.4, ky, kz + kw / 2 + 3], [kx - 0.8, ky, kz + kw / 2 - 4]];
  mesh(rack, tube(busPts, 0.7, { round: 3, radial: 6, per: 1 }), matte(0x48494c, { rough: 0.6 }), null, { cast: false });
  const busGlow = new THREE.Mesh(tube(busPts, 1.6, { round: 3, radial: 8, per: 1 }), flow.notify);
  busGlow.renderOrder = 7;
  rack.add(busGlow);
  const BUS = busGlow.geometry.userData.length;
  // a few cables from the floor up to the strip and the relays
  for (let i = 0; i < 5; i++) {
    const z = cZ - 36 + i * 15;
    mesh(rack, tube([[cX + 4, yb0 + 2, z], [cX + 4, yT - 6, z], [xb - 4, yT - 3, z + 1]], 0.9, { round: 4, radial: 6, per: 0.4 }), rubber, null, { cast: false });
  }
  // the cabinet's lamp (it comes on with the X-ray: the rack reads solid and lit)
  const cabLamp = new THREE.PointLight(0xfff1dd, 0, 240, 2);
  cabLamp.position.set(cX - 12, yb0 + sh - 14, cZ);
  group.add(cabLamp);

  // ── the field: the true lines of two opposite currents (Apollonius circles, off-centre outward), in the section plane
  const RINGS = [9, 20, 34, 52, 76, 108];
  const ringMats = [ringMat(-1), ringMat(1)];
  const rings = [];
  for (const [i, s] of [x0, x1].entries()) {
    const a = Math.abs(s);
    for (const r of RINGS) {
      const c = Math.sqrt(a * a + r * r);
      const m = new THREE.Mesh(new THREE.TorusGeometry(r, 0.75, 6, Math.max(48, Math.round(r * 1.6))), ringMats[i]);
      m.position.set(Math.sign(s) * c, YW, ZS - 1.2);
      m.renderOrder = 7;
      m.frustumCulled = false;
      group.add(m);
      rings.push(m);
    }
  }
  // the eddy whirls in the metal above (horizontal rings); their place is set from eddyY every frame
  const eddyMat = ringMat(1);
  const EDDY = [];
  for (const x of [-56, 0, 56]) for (const z of [70, 120, 200, 250]) EDDY.push([x, z]);
  const eddies = EDDY.map(() => {
    const m = new THREE.Mesh(new THREE.TorusGeometry(14, 0.85, 6, 40), eddyMat);
    m.rotation.x = Math.PI / 2;
    m.renderOrder = 7;
    m.frustumCulled = false;
    group.add(m);
    return m;
  });

  // ── the trace (one): over the section, or in the cabinet above the card
  const traceMesh = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1), traceMat());
  traceMesh.renderOrder = 8;
  traceMesh.frustumCulled = false;
  group.add(traceMesh);
  A.trace = anchor(group, hx - 3, hy + 22, hz);
  const TRACE = {
    section: { pos: [0, 108, ZS - 2], rotY: Math.PI, scale: 34 },
    cabinet: { pos: [hx - 3.5, cageY[1] + 9, hz], rotY: -Math.PI / 2, scale: 11 },
  };

  // ── the plug's own key: a soft spot from front-left-high, up as the place sinks (and from the junction for the section)
  const key = new THREE.SpotLight(0xfff0dc, 0, 1800, 0.5, 0.75, 1.4);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.camera.near = 80;
  key.shadow.camera.far = 1500;
  key.shadow.bias = -0.0004;
  key.target.position.set(0, 20, LOOP.centre[2]);
  group.add(key, key.target);
  const KEY = { plug: [-330, 520, 560], section: [-260, 300, -300] };

  // faders
  for (const h of ["B", "F"]) {
    F["wear" + h] = fader(solids.wear[h]);
    F["wearG" + h] = fader(glassy.wear[h]);
    F["base" + h] = fader(solids.base[h]);
    F["baseG" + h] = fader(glassy.base[h]);
    F["mastic" + h] = fader(solids.mastic[h]);
  }
  F.wireF = fader(solids.wire.F);
  F.pit = fader(pit);
  F.pitG = fader(pitG);
  F.duct = fader(duct);
  F.ductG = fader(ductG);
  F.body = fader(body);
  F.shell = fader(shell);

  return {
    group, A,
    update(S, time) {
      const e = S.explode, cut = smooth(0.1, 0.9, S.cut), dig = clamp01(S.dig);
      const front = 1 - cut;
      // the cascade
      // windows wide enough that the mastic (first, highest) never blurs out under the act's power3.out
      const kM = win(e, 0, 0.88), kW = win(e, 0.15, 0.94), kI = win(e, 0.3, 1);
      M.position.y = RISE.mastic * kM;
      Wc.position.y = RISE.wear * kW;
      Wi.position.y = (RISE.wire - RISE.wear) * kI;
      const wy = Wc.position.y + Wi.position.y;
      for (const b of bendables) {
        const p = b.pos.array, r = b.rest;
        for (let i = 0; i < p.length; i += 3) {
          const x = r[i], w = x <= 118 ? 1 : x >= 178 ? 0 : 1 - ease((x - 118) / 60);
          p[i + 1] = r[i + 1] + wy * w;
        }
        b.pos.needsUpdate = true;
      }
      // solid ↔ X-ray, whole ↔ cut
      fade(F.wearB, 1 - dig);
      fade(F.wearF, (1 - dig) * front);
      fade(F.wearGB, dig);
      fade(F.wearGF, dig * front);
      fade(F.baseB, 1 - dig);
      fade(F.baseF, (1 - dig) * front);
      fade(F.baseGB, dig);
      fade(F.baseGF, dig * front);
      fade(F.masticB, 1 - dig);
      fade(F.masticF, (1 - dig) * front);
      for (const [h, m] of glints) m.opacity = 0.8 * smooth(0.04, 0.3, kM) * (1 - dig) * (h === "F" ? front : 1);
      fade(F.wireF, front);
      leadG.visible = cut < 0.5;
      caps.visible = voids.visible = cut > 0.02;
      wearWhole.visible = baseWhole.visible = cut < 0.5;
      wearBack.visible = baseBack.visible = cut >= 0.5;
      const edgeA = 0.75 * Math.max(smooth(0, 0.08, e), smooth(0.7, 0.2, S.place), cut) * (1 - dig);
      for (const m of edgeMats) m.opacity = edgeA;
      fade(F.pit, 1 - dig);
      fade(F.pitG, dig);
      fade(F.duct, 1 - dig);
      fade(F.ductG, dig);

      // the wire alive, the current
      const ac = Math.sin(TAU * 0.7 * time);
      const lift = smooth(0.3, 0.9, e);
      const on = Math.min(1.2, S.loop + 0.45 * lift);
      const dash = clamp01(S.flow), phase = 0.32 * ac;
      for (const [m, k] of [[flow.wireB, 1], [flow.wireF, front]]) {
        const u = m.uniforms;
        u.uAmount.value = k * Math.max(on, dash) > 0.01 ? k : 0;
        u.uOn.value = on;
        u.uDash.value = dash;
        u.uPhase.value = phase;
      }
      for (const [m, k] of [[flow.masB, 1 - dig], [flow.masF, (1 - dig) * front]]) {
        const u = m.uniforms;
        const a = k * (1 - smooth(0, 0.25, e));
        u.uAmount.value = a * Math.max(S.loop, dash) > 0.01 ? a * 0.75 : 0;
        u.uOn.value = S.loop;
        u.uDash.value = dash;
        u.uPhase.value = phase;
      }
      setGlow(coreGlow, 0.4 * on + 2.2 * dash * (0.35 + 0.65 * Math.abs(ac)));

      // the link pulse, along the lead and the feeder, up to the card
      const pu = flow.path.uniforms;
      const linkOn = S.link > 0.001 && S.link < 0.999;
      pu.uAmount.value = linkOn ? 1 : 0;
      pu.uHeadOn.value = linkOn ? smooth(0, 0.04, S.link) * smooth(1, 0.96, S.link) : 0;
      pu.uHead.value = S.link * PATH;
      pu.uOn.value = 0.22 * smooth(0, 0.08, S.link) * smooth(1, 0.9, S.link); // the whole route, faint: where the head goes
      bead.visible = linkOn;
      if (linkOn) {
        const s = S.link * PATH;
        let lo = 0, hi = NS - 1;
        while (hi - lo > 1) {
          const mid = (lo + hi) >> 1;
          if (SAMP[mid * 4] < s) lo = mid;
          else hi = mid;
        }
        const a0 = SAMP[lo * 4], a1 = SAMP[hi * 4], f = a1 > a0 ? clamp01((s - a0) / (a1 - a0)) : 0;
        const X = SAMP[lo * 4 + 1] + (SAMP[hi * 4 + 1] - SAMP[lo * 4 + 1]) * f;
        let Y = SAMP[lo * 4 + 2] + (SAMP[hi * 4 + 2] - SAMP[lo * 4 + 2]) * f;
        const Z = SAMP[lo * 4 + 3] + (SAMP[hi * 4 + 3] - SAMP[lo * 4 + 3]) * f;
        if (s < LEAD) Y += wy * (X <= 118 ? 1 : X >= 178 ? 0 : 1 - ease((X - 118) / 60));
        bead.position.set(X, Y, Z);
        beadHalo.material.uniforms.uAmount.value = 1.3 * pu.uHeadOn.value;
      }

      // the cabinet: solid → X-ray, its lamp, the rack
      const cab = clamp01(S.cab);
      fade(F.body, 1 - cab);
      fade(F.shell, cab);
      rack.visible = cab > 0.01 || S.heart > 0.01;
      cabLamp.intensity = 5200 * cab;
      // the heart
      const heart = clamp01(S.heart);
      setGlow(rimMat, 1.7 * heart);
      heartHalo.material.uniforms.uAmount.value = 0.28 * heart;
      heartLight.intensity = 500 * heart;
      setGlow(ledPower, 0.6 + 1.6 * heart);
      setGlow(ledSense, heart * (S.sense >= 1 ? 2.6 : 0.08));
      // the controller: notify, tempo
      const nu = flow.notify.uniforms;
      const nOn = S.notify > 0.001 && S.notify < 0.999;
      nu.uAmount.value = nOn ? 1 : 0;
      nu.uHeadOn.value = nOn ? smooth(0, 0.08, S.notify) * smooth(1, 0.92, S.notify) : 0;
      nu.uHead.value = S.notify * BUS;
      nu.uTrail.value = 18;
      const left = 1 - clamp01(S.tempo);
      tempoBar.visible = left > 0.005;
      tempoBar.scale.z = Math.max(0.01, 21.2 * left);
      tempoBar.position.z = kz - 10.6 + 10.6 * left;
      const vert = smooth(0.94, 1, S.tempo);
      setGlow(vertMat, 1.2 * vert); // retouche 10/12: was 2.4
      vertHalo.material.uniforms.uAmount.value = 0.35 * vert;

      // the field, squashed under the metal; the eddy whirls in it
      const sn = clamp01(S.sense / 1.3);
      const fieldA = clamp01(S.field);
      const H = 400 * Math.pow(Math.max(4, S.eddyY * 0.85) / 400, sn);
      for (const m of ringMats) {
        const u = m.uniforms;
        u.uAmount.value = fieldA;
        u.uH.value = H;
        u.uBreath.value = 0.05 * ac;
        u.uSpin.value = 0.9 * ac;
      }
      for (const r of rings) r.visible = fieldA > 0.003;
      const eu = eddyMat.uniforms;
      const eddyA = sn * fieldA;
      eu.uAmount.value = 1.2 * eddyA;
      eu.uSpin.value = -0.9 * ac;
      const bike = smooth(29, 32, S.eddyY);
      for (let i = 0; i < eddies.length; i++) {
        const m = eddies[i], [ex, ez] = EDDY[i];
        const z = ez + (ez - LOOP.centre[2]) * -0.1 * bike;
        m.visible = eddyA > 0.003 && !(cut > 0.5 && z < ZS) && !(bike > 0.5 && ex !== 0);
        m.position.set(ex + (BIKE.x - ex) * bike, S.eddyY, z);
        m.scale.setScalar(1 - 0.55 * bike);
      }

      // the trace
      const tr = clamp01(S.trace);
      const tu = traceMesh.material.uniforms;
      tu.uAmount.value = tr;
      traceMesh.visible = tr > 0.003;
      tu.uFreq.value = 3 + 3.6 * Math.min(1.3, Math.max(0, S.sense));
      tu.uPhase.value = TAU * 0.45 * time;
      tu.uLevel.value = sn;
      const home = S.cut >= 0.5 ? TRACE.section : TRACE.cabinet;
      traceMesh.position.set(home.pos[0], home.pos[1], home.pos[2]);
      traceMesh.rotation.y = home.rotY;
      traceMesh.scale.setScalar(home.scale);
      A.trace.position.copy(traceMesh.position);

      // the plug's key
      const sec = smooth(0.3, 0.7, S.cut);
      const kp = KEY.plug, ks = KEY.section;
      key.position.set(kp[0] + (ks[0] - kp[0]) * sec, kp[1] + (ks[1] - kp[1]) * sec, kp[2] + (ks[2] - kp[2]) * sec);
      key.intensity = 1.5e4 * Math.max(smooth(0.85, 0.15, S.place), cut) * (1 - 0.5 * sec); // chef 10/12: on the section it washed the ground under the captions
    },
  };
}
