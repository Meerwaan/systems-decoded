// DOSSIER 071 — THE KETTLE, solid and painted (docs/071-decors.md « bouilloire.js »). A 1.7 L cordless jug kettle at true
// size, ≈ 25 cm on its stand, the shape everyone knows in a third of a second. Centimetres, Y up, plan.js frame: the spout
// toward the window (−x), the handle at +x.
//   · the BODY: one closed lathe (plan.js BODY.profile, smoothed) in warm white lacquer — the underside ring, the flank, the
//     rolled rim that takes the lid, the cuve's inner wall, the ledge the plate sits on, the skirt. A stainless foot band
//   · the SPOUT: a loft from the wall to SPOUT.lip, OPEN, its mesh filter in the throat (steam leaves there, always)
//   · the LID: domed, hinged at LID.hinge; `lid` 0 shut · 0.12 ajar (front edge ≈ 1.3 cm up) · 1 wide (75°)
//   · the HANDLE (anthracite, satin): the arm and grip (a swept super-ellipse), the column against the body (the steam
//     conduit of controle.js runs in it), the foot pod that hides the controller, the lid's release button, the hinge block
//   · the ROCKER: a lever under the handle that glows veille when pressed (on), pops up dark (off); its light at ROCKER.led
//   · the two LEVEL WINDOWS (GAUGE): smoked strips where the water, its surface and its boil read without X-rays; MIN/MAX ticks
//   · the STAND: the 360° base, its centre connector
//   · INSIDE (`see`: the lacquer turns to glass): the water (a clear volume, its surface heaving), the bubbles (pearls on the
//     plate → a rolling boil), the stainless PLATE (it glows signal along the element's ring with `hot`), the last drop
//   · the STEAM out in the kitchen: from the spout always, from the lid's gap when ajar (then it dominates), a thread at the
//     seam when shut; it climbs, widens and spreads under the cabinets, lit from behind by the window; `lost` tints the gap's
//     plume signal
// API: buildBouilloire() → { group, parts, A, update(p, time, px) }
//   p: { see, water, boil, steam, lost, lid, rocker, hot, drop, explode, section, room, mood, inside? } — nothing allocated.
//   parts: { stand, body, lid, floor } — the exploded groups (plan.js EXPLODE, explodeOf); the controller is controle.js'.
//   A: anchors { top, lid, lidGap, spout, gauge, rocker, led, plate, water, handle, base }.
import * as THREE from "three";
import { BRAND } from "@kit/brand.js";
import { makePart, addMesh, solid, glass, asShell, lathe, box, anchor, setPartOpacity } from "@kit/build3d.js";
import { rng } from "@kit/rng.js";
import { DEG, STAND, BODY, GAUGE, WATER, SPOUT, LID, ROCKER, ELEMENT, WINDOW, CABINETS, EXPLODE, explodeOf, around } from "./plan.js";

const clamp01 = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);
const smooth = (a, b, x) => {
  const u = clamp01((x - a) / (b - a));
  return u * u * (3 - 2 * u);
};

/* ── the body's outer profile, smoothed (Catmull-Rom through plan.js BODY.profile) ── */
const OUT = new THREE.SplineCurve(BODY.profile.map(([r, y]) => new THREE.Vector2(r, y))).getPoints(64).map((v) => [v.x, v.y]);
function rOut(y) {
  if (y <= OUT[0][1]) return OUT[0][0];
  for (let i = 1; i < OUT.length; i++) {
    if (OUT[i][1] >= y) {
      const [r0, y0] = OUT[i - 1];
      const [r1, y1] = OUT[i];
      return r0 + ((r1 - r0) * (y - y0)) / Math.max(1e-6, y1 - y0);
    }
  }
  return OUT[OUT.length - 1][0];
}
const rIn = (y) => rOut(y) - BODY.wall;
const FY = BODY.floorY;
const RIM = BODY.rim;
const PLATE_T = 0.3; //                 the plate: from FY − 0.3 to FY (its top is the cuve's floor)
const PLATE_R = rIn(FY) - 0.03;
const RIN_Y0 = 4.5; //                   the inner radius, sampled every 0.5 cm for the shaders (water, bubbles)
const RIN_N = 42;
const RIN = new Float32Array(RIN_N);
for (let i = 0; i < RIN_N; i++) RIN[i] = rIn(Math.min(RIM - 0.8, RIN_Y0 + i * 0.5));
const CEIL = CABINETS.upper.y0 - 0.5; // the steam flattens under the upper cabinets
const WIN = new THREE.Vector3(WINDOW.x, (WINDOW.y0 + WINDOW.y1) / 2, (WINDOW.z0 + WINDOW.z1) / 2); // the sun's window
const DROP = [-2.4, FY, 1.8]; //         where the last drop dances on the dry plate
const LID_GAP = 5; //                  exploded: the lid's flange this far over the body's lip (the cascade stays in frame)

/* ── shader snippets ── */
const NOISE = /* glsl */ `
  float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
  float noise2(vec2 p) {
    vec2 i = floor(p); vec2 f = fract(p); vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
  }`;
const RIN_GLSL = /* glsl */ `
  uniform float uRin[${RIN_N}];
  float rIn(float y) {
    float t = clamp((y - ${RIN_Y0.toFixed(2)}) / 0.5, 0.0, ${(RIN_N - 1.001).toFixed(3)});
    int i = int(floor(t));
    return mix(uRin[i], uRin[i + 1], t - float(i));
  }`;
const light = (uniforms, vertexShader, fragmentShader, order) => {
  const mat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms, vertexShader, fragmentShader });
  return mat;
};
const lightMesh = (geometry, material, order) => {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.frustumCulled = false;
  mesh.renderOrder = order;
  mesh.visible = false;
  return mesh;
};

/** `count` squares that face the eye; the shader places each where its seed (four numbers, 0–1) says. (018's idiom) */
function sprites(count, seed) {
  const rand = rng(seed);
  const corner = [];
  const seeds = [];
  const index = [];
  for (let i = 0; i < count; i++) {
    const s = [(i + rand()) / count, rand(), rand(), rand()];
    for (const c of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
      corner.push(...c);
      seeds.push(...s);
    }
    index.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(new Float32Array(count * 12), 3));
  geo.setAttribute("aCorner", new THREE.Float32BufferAttribute(corner, 2));
  geo.setAttribute("aSeed", new THREE.Float32BufferAttribute(seeds, 4));
  geo.setIndex(index);
  return geo;
}

/**
 * THE STEAM LET OUT: soft puffs with no edge. Each leaves its mouth (a point, or a point on an arc: the lid's gap), with an
 * invisible first centimetre (true: steam is clear until it condenses), then slows, climbs by buoyancy, widens, sways and
 * melts; above `uCeil` it spreads sideways (the underside of the cabinets). Lit by forward scattering toward the window:
 * seen against the sun it has a bright heart, seen from the sun's side it is a faint grey veil.
 * uShape: x the jet's length · y how wide it ends · z the root's radius · w how high it climbs.
 */
function steamMaterial() {
  const U = {
    uFrom: { value: new THREE.Vector3() }, uDir: { value: new THREE.Vector3(0, 1, 0) }, uArcC: { value: new THREE.Vector3() },
    uArc: { value: new THREE.Vector2(0, 0) }, uLift: { value: 0 }, uShape: { value: new THREE.Vector4(1, 4, 0.5, 20) },
    uTime: { value: 0 }, uSpeed: { value: 0.5 }, uCeil: { value: CEIL }, uAmount: { value: 0 }, uSun: { value: 1 },
    uTint: { value: new THREE.Color(0xf4ead8) }, uWin: { value: WIN.clone() }, uSoft: { value: 0 },
  };
  const mat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, uniforms: U });
  mat.vertexShader = /* glsl */ `
    attribute vec2 aCorner; attribute vec4 aSeed;
    uniform vec3 uFrom, uDir, uArcC, uWin; uniform vec2 uArc; uniform vec4 uShape; uniform float uTime, uSpeed, uCeil, uLift;
    varying vec2 vUv; varying float vAmount; varying vec2 vSeed; varying float vFwd; varying vec2 vToL;
    void main() {
      float u = fract(aSeed.x + uTime * uSpeed * (0.8 + 0.4 * aSeed.w));
      vec3 o = uFrom;
      if (uArc.x > 0.0) {
        float ph = (aSeed.z * 2.0 - 1.0) * uArc.y;
        o = uArcC + vec3(-cos(ph) * uArc.x, uLift * cos(ph) * cos(ph), sin(ph) * uArc.x);
      }
      float s = 1.0 - exp(-3.2 * u);
      vec3 c = o + normalize(uDir) * (uShape.x * s);
      c.y += uShape.w * (0.3 * u + 0.7 * u * u);
      float a = aSeed.y * 6.28319;
      float wide = uShape.z * 0.4 + uShape.y * pow(max(u, 0.0001), 0.85) * (0.3 + 0.7 * aSeed.z);
      c.x += cos(a) * wide; c.z += sin(a) * wide; c.y += sin(a * 1.7) * wide * 0.3;
      float sw = uTime * 0.55 + aSeed.w * 6.28319;
      c.x += sin(sw + u * 3.0) * 1.5 * u; c.z += cos(sw * 0.8 + u * 2.4) * 1.1 * u;
      float over = c.y - uCeil;
      if (over > 0.0) {
        vec2 h = c.xz - o.xz; float l = length(h);
        h = l > 0.001 ? h / l : vec2(-1.0, 0.0);
        c.xz += h * over * 0.9;
        c.y = uCeil + over * 0.1;
      }
      float size = mix(uShape.z * 0.5 + 0.25, uShape.y * 0.75, sqrt(u)) * (0.65 + 0.6 * aSeed.w);
      vAmount = smoothstep(0.015, 0.1, u) * (1.0 - smoothstep(0.55, 1.0, u)) * mix(0.95, 0.22, u); // dense at the root, thin where it climbs (under the header)
      vec3 wc = (modelMatrix * vec4(c, 1.0)).xyz;
      vFwd = max(dot(normalize(wc - cameraPosition), normalize(uWin - wc)), 0.0);
      vec4 mv = modelViewMatrix * vec4(c, 1.0);
      vec2 tl = (viewMatrix * vec4(uWin, 1.0)).xy - mv.xy;
      vToL = length(tl) > 0.001 ? normalize(tl) : vec2(-1.0, 0.0);
      mv.xy += aCorner * size;
      vUv = aCorner;
      vSeed = aSeed.yz * 17.0;
      gl_Position = projectionMatrix * mv;
    }`;
  mat.fragmentShader = /* glsl */ `
    uniform float uAmount, uTime, uSun, uSoft; uniform vec3 uTint;
    varying vec2 vUv; varying float vAmount; varying vec2 vSeed; varying float vFwd; varying vec2 vToL;
    ${NOISE}
    void main() {
      float r = length(vUv);
      if (r > 1.0) discard;
      float fall = exp(-r * r * 2.6) * (1.0 - smoothstep(0.75, 1.0, r));
      float n = 0.65 * noise2(vUv * 1.6 + vSeed + vec2(0.0, -uTime * 0.3)) + 0.35 * noise2(vUv * 3.4 - vSeed);
      // tighter: volutes, not a veil; tinted by lost (uSoft) the band widens and a radial mask rounds the puff: the value
      // noise's square cells no longer cut hard edges on the bright splashback (retouche 09/12)
      float dens = fall * smoothstep(0.38 - 0.2 * uSoft, 0.74 + 0.1 * uSoft, n + (0.25 + 0.3 * uSoft) * (1.0 - r)) * vAmount * uAmount;
      dens *= mix(1.0, 1.0 - smoothstep(0.35, 0.95, r), uSoft);
      float side = 0.5 + 0.5 * dot(vUv, vToL); // the puff's side toward the window is the bright one: it has a volume
      float lit = 0.32 + 0.5 * uSun * side + 1.6 * uSun * pow(clamp(vFwd, 0.0, 1.0), 3.0) * (0.6 + 0.4 * side);
      gl_FragColor = vec4(uTint * lit * dens, dens);
    }`;
  return { mat, U };
}

/** A small round glow facing the eye (the rocker's light): a hot heart, a soft tail. */
function makeHalo(color, size) {
  const U = { uColor: { value: new THREE.Color(color) }, uAmount: { value: 0 }, uSize: { value: size } };
  const mesh = lightMesh(
    new THREE.PlaneGeometry(2, 2),
    light(
      U,
      /* glsl */ `
      uniform float uSize; varying vec2 vUv;
      void main() {
        vUv = position.xy;
        vec4 c = modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0);
        c.xy += position.xy * uSize;
        gl_Position = projectionMatrix * c;
      }`,
      /* glsl */ `
      uniform vec3 uColor; uniform float uAmount; varying vec2 vUv;
      void main() {
        float r2 = dot(vUv, vUv);
        float a = (exp(-r2 * 14.0) * 0.9 + 0.14 * exp(-r2 * 3.0)) * (1.0 - smoothstep(0.6, 1.0, sqrt(r2)));
        gl_FragColor = vec4(uColor * a * uAmount, 1.0);
      }`,
    ),
    9,
  );
  return { mesh, U };
}

/* ── geometry helpers ── */

/** Make sure the faces of a built surface look the right way: the normal at vertex `i` must agree with `dir`. */
function orient(geo, i, dir) {
  geo.computeVertexNormals();
  const n = geo.attributes.normal;
  if (n.getX(i) * dir[0] + n.getY(i) * dir[1] + n.getZ(i) * dir[2] < 0) {
    const ix = geo.index.array;
    for (let k = 0; k < ix.length; k += 3) {
      const t = ix[k + 1];
      ix[k + 1] = ix[k + 2];
      ix[k + 2] = t;
    }
    geo.index.needsUpdate = true;
    geo.computeVertexNormals();
  }
  return geo;
}

const sexp = (c, e) => Math.sign(c) * Math.pow(Math.abs(c), 2 / e);

/**
 * A rounded section swept along a path in the xy-plane (z = 0): the handle. `hn` the half-size in the plane (across the
 * path), `hz` the half-size along z — numbers, or one per point. Ends open (they are buried in the body or the foot).
 */
function sweep(path, hn, hz, { around = 28, ex = 2.6 } = {}) {
  const n = path.length;
  const pos = [];
  const idx = [];
  for (let i = 0; i < n; i++) {
    const a = path[Math.max(0, i - 1)];
    const b = path[Math.min(n - 1, i + 1)];
    let tx = b[0] - a[0];
    let ty = b[1] - a[1];
    const l = Math.hypot(tx, ty) || 1;
    tx /= l;
    ty /= l;
    const h1 = Array.isArray(hn) ? hn[i] : hn;
    const h2 = Array.isArray(hz) ? hz[i] : hz;
    for (let j = 0; j < around; j++) {
      const th = (j / around) * Math.PI * 2;
      const cu = sexp(Math.cos(th), ex);
      const su = sexp(Math.sin(th), ex);
      pos.push(path[i][0] - ty * h1 * cu, path[i][1] + tx * h1 * cu, h2 * su);
    }
  }
  for (let i = 0; i < n - 1; i++) {
    for (let j = 0; j < around; j++) {
      const a = i * around + j;
      const b = i * around + ((j + 1) % around);
      idx.push(a, a + around, b, b, a + around, b + around);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  geo.setIndex(idx);
  // vertex `around` (ring 1, θ 0) sits on the +N side of the path
  const [x0, y0] = path[0];
  const [x2, y2] = path[2];
  const l = Math.hypot(x2 - x0, y2 - y0) || 1;
  return orient(geo, around, [-(y2 - y0) / l, (x2 - x0) / l, 0]);
}

/**
 * A loft through rings (the spout): each ring { c: [x, y], hy, hz, t } lies across the spout's axis, which leaves the
 * body toward −x and tilts up by `t` degrees. `inward`: the surface is seen from inside (the throat).
 */
function loft(rings, { segs = 40, ex = 2.4, inward = false } = {}) {
  const pos = [];
  const idx = [];
  for (const { c, hy, hz, t } of rings) {
    const ux = Math.sin(t * DEG);
    const uy = Math.cos(t * DEG);
    for (let j = 0; j < segs; j++) {
      const ph = (j / segs) * Math.PI * 2;
      const s = sexp(Math.sin(ph), ex) * hy;
      pos.push(c[0] + ux * s, c[1] + uy * s, sexp(Math.cos(ph), ex) * hz);
    }
  }
  for (let i = 0; i < rings.length - 1; i++) {
    for (let j = 0; j < segs; j++) {
      const a = i * segs + j;
      const b = i * segs + ((j + 1) % segs);
      idx.push(a, a + segs, b, b, a + segs, b + segs);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  geo.setIndex(idx);
  // vertex segs/4 of ring 1: the top of the ring (+u)
  const r = rings[1];
  const d = [Math.sin(r.t * DEG), Math.cos(r.t * DEG), 0];
  return orient(geo, segs + Math.round(segs / 4), inward ? [-d[0], -d[1], 0] : d);
}

/** A flat fan closing a loft ring (the filter in the throat). */
function fan(ring, { segs = 40, ex = 2.4 } = {}) {
  const { c, hy, hz, t } = ring;
  const ux = Math.sin(t * DEG);
  const uy = Math.cos(t * DEG);
  const pos = [c[0], c[1], 0];
  const uv = [0.5, 0.5];
  const idx = [];
  for (let j = 0; j < segs; j++) {
    const ph = (j / segs) * Math.PI * 2;
    const sy = sexp(Math.sin(ph), ex);
    const sz = sexp(Math.cos(ph), ex);
    pos.push(c[0] + ux * sy * hy, c[1] + uy * sy * hy, sz * hz);
    uv.push(0.5 + 0.5 * sz, 0.5 + 0.5 * sy);
    idx.push(0, 1 + j, 1 + ((j + 1) % segs));
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  geo.setIndex(idx);
  return orient(geo, 0, [-Math.cos(t * DEG), Math.sin(t * DEG), 0]); // facing out of the spout
}

/** A canvas texture, drawn once at build (deterministic). Null where there is no document (a build without a page). */
function canvasTexture(size, draw) {
  if (typeof document === "undefined") return null;
  const cv = document.createElement("canvas");
  cv.width = cv.height = size;
  const ctx = cv.getContext("2d");
  draw(ctx, size);
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function buildBouilloire() {
  const group = new THREE.Group();
  group.name = "kettle";
  // the exploded groups (moved by `explode`, and trembling with the boil); each holds its solid part(s) and its glass
  const parts = { stand: new THREE.Group(), body: new THREE.Group(), lid: new THREE.Group(), floor: new THREE.Group() };
  for (const [k, g] of Object.entries(parts)) {
    g.name = `kettle-${k}`;
    group.add(g);
  }

  /* ══ materials (each fading piece its own) ══ */
  const paint = solid(BODY.paint, { rough: 0.3, coat: 0.6, coatRough: 0.22 }); //            the body's lacquer
  const paintIn = solid(0xbdb6aa, { rough: 0.42, coat: 0.3, double: true }); //             the spout's throat, in its shade
  // the lid's lacquer, satin and uncoated (retouche 09/12): glossy and coated, its dome caught the low sun's specular in
  // full and the bloom made it a white glow floating over the shut lid (18.6 → 19.4, 8.5, 44.5); rough 0.55 + coat still glowed
  const lidPaint = solid(BODY.paint, { rough: 0.8 });
  const steelBand = solid(0xb4b9bd, { rough: 0.34, metal: 0.45 }); //                         the foot band, brushed
  const anthracite = solid(0x34383d, { rough: 0.46, coat: 0.3, coatRough: 0.45 }); //          the handle, satin
  const anthraciteBtn = solid(0x4a4f56, { rough: 0.4, coat: 0.3 }); //                         the lid's release button
  const standMat = solid(0x2e3236, { rough: 0.5, coat: 0.25 }); //                             the stand
  const pinMat = solid(0xa9aeb3, { rough: 0.3, metal: 0.45 }); //                              its connector
  const plateMat = solid(0xaab0b5, { rough: 0.45, metal: 0.35 }); //                           the bottom plate, stainless
  const filterMat = solid(0x8d9296, { rough: 0.45, metal: 0.4 }); //                           the spout's mesh filter
  const leverMat = solid(0x2c3034, { rough: 0.32, coat: 0.6 }); //                             the rocker: smoked, lit from inside
  const lensMat = solid(0x121416, { rough: 0.2, coat: 0.8 }); //                               its light's lens
  const dropMat = solid(0xdfe6ea, { rough: 0.06, coat: 1, metal: 0.2 }); //                    the last drop
  // lacquer and moulded plastic carry no machining grain (stage `finish`): only the steel keeps it
  for (const m of [paint, paintIn, lidPaint, anthracite, anthraciteBtn, standMat, leverMat, lensMat, dropMat]) m.userData.finish = false;
  leverMat.emissive.set(BRAND.veille);
  leverMat.emissiveIntensity = 0;
  lensMat.emissive.set(BRAND.veille);
  lensMat.emissiveIntensity = 0;
  // the plate glows along the element's ring (the element is brazed under it): an emission map, radial
  const ringTex = canvasTexture(256, (ctx, s) => {
    const img = ctx.createImageData(s, s);
    const ring = ELEMENT.r / PLATE_R;
    for (let y = 0; y < s; y++) {
      for (let x = 0; x < s; x++) {
        const r = Math.hypot(x - s / 2 + 0.5, y - s / 2 + 0.5) / (s / 2);
        const v = r > 1 ? 0 : 0.28 + 0.72 * Math.exp(-(((r - ring) / 0.13) ** 2)) - 0.1 * r * r;
        const k = (y * s + x) * 4;
        img.data[k] = img.data[k + 1] = img.data[k + 2] = Math.round(255 * clamp01(v));
        img.data[k + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  });
  plateMat.emissive.set(0x000000);
  plateMat.emissiveIntensity = 0;
  if (ringTex) plateMat.emissiveMap = ringTex;
  plateMat.needsUpdate = true;
  const filterTex = canvasTexture(64, (ctx, s) => {
    ctx.fillStyle = "#9aa0a4";
    ctx.fillRect(0, 0, s, s);
    ctx.fillStyle = "#1a1c1e";
    for (let y = 2; y < s; y += 6) for (let x = 2 + ((y / 6) % 2) * 3; x < s; x += 6) ctx.fillRect(x, y, 3, 3);
  });
  if (filterTex) {
    filterTex.wrapS = filterTex.wrapT = THREE.RepeatWrapping;
    filterTex.repeat.set(2, 2);
    filterMat.map = filterTex;
    filterMat.needsUpdate = true;
  }

  /* ══ THE STAND (stays on the worktop) ══ */
  const standPart = makePart("stand");
  parts.stand.add(standPart);
  addMesh(
    standPart,
    lathe([[0, 0], [STAND.r - 0.3, 0], [STAND.r, 0.35], [STAND.r - 0.06, 1.7], [STAND.r - 0.6, STAND.h], [2.1, STAND.h], [1.75, STAND.h + 0.3], [1.62, STAND.h + 0.75], [0.95, STAND.h + 0.78], [0.62, STAND.h + 0.4], [0, STAND.h + 0.4]], 96, { crease: 30 }),
    standMat,
    { edgeOpacity: 0.5 },
  );
  addMesh(standPart, lathe([[0.36, STAND.h + 0.3], [0.36, STAND.h + 1.05], [0.22, STAND.h + 1.2], [0, STAND.h + 1.2]], 32, { crease: 30 }), pinMat, { edges: false });
  addMesh(standPart, box(2.4, 1.2, 1.6, 0.35), standMat, { pos: [0, 0.75, -STAND.r + 0.5], edgeOpacity: 0.4 });

  /* ══ THE BODY (lifts with EXPLODE.body) ══ */
  const bodyPart = makePart("body");
  parts.body.add(bodyPart);
  const W = BODY.wall;
  const outer = OUT.filter(([, y]) => y >= 2.66 && y <= RIM - 0.03);
  const inner = OUT.filter(([, y]) => y >= FY - PLATE_T + 0.05 && y <= RIM - 0.75).reverse().map(([r, y]) => [r - W, y]);
  const rr = rOut(RIM);
  const bodyProfile = [
    [3.4, 2.8], [3.4, 2.4], [7.62, 2.4],
    ...outer,
    [rr, RIM], [rr + 0.06, RIM + 0.18], [rr - 0.08, RIM + 0.36], [6.32, RIM + 0.34], [6.2, RIM + 0.16], [6.24, RIM - 0.32],
    ...inner,
    [rIn(FY - PLATE_T), FY - PLATE_T], [rIn(FY - PLATE_T) - 0.45, FY - PLATE_T], [rOut(2.8) - 0.32, 2.8], [3.4, 2.8],
  ];
  const bodyGeo = lathe(bodyProfile, 128, { crease: 30 });
  addMesh(bodyPart, bodyGeo, paint, { edgeOpacity: 0.5 });
  // the stainless foot band
  const band = [];
  for (let y = 2.62; y <= 3.86; y += 0.31) band.push([rOut(y) + 0.035, y]);
  addMesh(bodyPart, lathe(band, 128), steelBand, { edgeOpacity: 0.55 });

  // the spout: from the wall to its open lip, a mesh filter in its throat
  const SP = [
    { c: [-5.6, 20.4], hy: 3.2, hz: 2.7, t: 0 },
    { c: [-7.4, 21.3], hy: 2.5, hz: 2.45, t: 14 },
    { c: [-9.0, 22.5], hy: 1.75, hz: 2.25, t: 28 },
    { c: [SPOUT.lip[0], SPOUT.lip[1]], hy: 1.25, hz: SPOUT.w / 2, t: 38 },
  ];
  const lipOut = SP[3];
  const lipMid = { c: [lipOut.c[0] - 0.1 * Math.cos(38 * DEG), lipOut.c[1] + 0.1 * Math.sin(38 * DEG)], hy: lipOut.hy * 0.92, hz: lipOut.hz * 0.93, t: 38 };
  const shrink = (r, k) => ({ ...r, hy: r.hy * k, hz: r.hz * k });
  const spoutGeo = loft([...SP, lipMid]);
  addMesh(bodyPart, spoutGeo, paint, { edgeOpacity: 0.55 });
  const throat = [lipMid, shrink(lipOut, 0.84), shrink(SP[2], 0.84), shrink(SP[1], 0.84)];
  addMesh(bodyPart, loft(throat, { inward: true }), paintIn, { edges: false });
  addMesh(bodyPart, fan(shrink(SP[1], 0.84)), filterMat, { edges: false });

  /* ══ THE HANDLE: arm and grip, the column against the body, the foot pod, the button, the hinge block ══ */
  const handlePart = makePart("handle");
  parts.body.add(handlePart);
  const armCurve = new THREE.CatmullRomCurve3([[5.6, 22.7], [8.5, 23.0], [12.2, 22.7], [14.9, 21.4], [16.0, 18.4], [16.2, 13.0], [15.8, 9.6], [14.6, 7.2]].map(([x, y]) => new THREE.Vector3(x, y, 0)));
  const armPath = armCurve.getPoints(56).map((v) => [v.x, v.y]);
  const armGeo = sweep(armPath, 1.5, 1.8);
  const colPath = [];
  const colHn = [];
  for (let y = 23.0; y >= 4.6; y -= 0.46) {
    const inner = rOut(y) - 0.3;
    colPath.push([(11.0 + inner) / 2, y]);
    colHn.push((11.0 - inner) / 2);
  }
  const colGeo = sweep(colPath, colHn, 1.65);
  const footGeo = box(8.3, 5.6, 5.3, 1.7, 4);
  const FOOT = [11.55, 5.1, 0];
  addMesh(handlePart, armGeo, anthracite, { edges: false });
  addMesh(handlePart, colGeo, anthracite, { edges: false });
  addMesh(handlePart, footGeo, anthracite, { pos: FOOT, edgeOpacity: 0.45 });
  addMesh(handlePart, box(2.4, 1.5, 2.4, 0.5), anthraciteBtn, { pos: [LID.button[0], LID.button[1] - 0.85, 0], edgeOpacity: 0.45 });
  addMesh(handlePart, box(1.9, 1.0, 2.8, 0.35), anthracite, { pos: [LID.hinge[0] + 0.75, LID.hinge[1] - 0.15, 0], edgeOpacity: 0.4 });

  /* ══ THE ROCKER and its light (outside, at the foot of the handle) ══ */
  const rockerPart = makePart("rocker");
  parts.body.add(rockerPart);
  const leverPivot = new THREE.Group();
  leverPivot.position.set(...ROCKER.at);
  rockerPart.add(leverPivot);
  addMesh(rockerPart, box(2.1, 0.8, ROCKER.w, 0.3), leverMat, { edgeOpacity: 0.5 });
  const lever = rockerPart.children[rockerPart.children.length - 1];
  rockerPart.remove(lever);
  lever.position.set(1.0, 0, 0);
  leverPivot.add(lever);
  const lens = addMesh(rockerPart, lathe([[0, -0.2], [0.34, -0.2], [0.34, 0.08], [0.22, 0.2], [0, 0.2]], 32, { crease: 30 }), lensMat, { edges: false });
  lens.position.set(...ROCKER.led);
  lens.rotation.z = -Math.PI / 2;
  const halo = makeHalo(BRAND.veille, 1.5);
  halo.mesh.position.set(ROCKER.led[0] + 0.3, ROCKER.led[1], ROCKER.led[2]);
  parts.body.add(halo.mesh);

  /* ══ THE LEVEL WINDOWS: smoked strips, the water and its boil seen through ══ */
  const GW = GAUGE.w;
  const gaugeU = { uLevel: { value: WATER.y1 }, uBoil: { value: 0 }, uTime: { value: 0 }, uAmount: { value: 1 }, uRoom: { value: 1 }, uSun: { value: new THREE.Vector3(-0.72, 0.42, 0.55).normalize() } };
  const gaugeMat = new THREE.ShaderMaterial({
    transparent: true,
    uniforms: gaugeU,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
    vertexShader: /* glsl */ `
      varying vec2 vUv; varying vec3 vNw; varying vec3 vPw;
      void main() {
        vUv = uv;
        vec4 w = modelMatrix * vec4(position, 1.0);
        vPw = w.xyz;
        vNw = normalize(mat3(modelMatrix) * normal);
        gl_Position = projectionMatrix * viewMatrix * w;
      }`,
    fragmentShader: /* glsl */ `
      uniform float uLevel, uBoil, uTime, uAmount, uRoom; uniform vec3 uSun;
      varying vec2 vUv; varying vec3 vNw; varying vec3 vPw;
      ${NOISE}
      void main() {
        float y = mix(${GAUGE.y0.toFixed(2)}, ${GAUGE.y1.toFixed(2)}, vUv.y);
        float x = vUv.x * ${GW.toFixed(2)};
        float lvl = uLevel + uBoil * (0.16 * sin(x * 2.3 + uTime * 12.0) + 0.1 * sin(x * 4.1 - uTime * 9.0));
        float aa = fwidth(y) * 1.2;
        float below = 1.0 - smoothstep(lvl - aa, lvl + aa, y);
        vec3 n = normalize(vNw);
        vec3 v = normalize(vPw - cameraPosition);
        float lam = max(dot(n, uSun), 0.0);
        float depth = clamp((lvl - y) / 12.0, 0.0, 1.0);
        vec3 water = vec3(0.70, 0.67, 0.60) * (0.40 + 0.2 * (1.0 - depth)) * (0.6 + 0.4 * uRoom);
        float b = 0.0;
        for (int k = 0; k < 2; k++) {
          float fk = float(k);
          vec2 g = vec2(x * 1.6 + fk * 0.5, (y - uTime * (1.5 + 4.5 * uBoil) * (1.0 + 0.35 * fk)) * 1.5);
          vec2 id = floor(g);
          vec2 f = fract(g) - 0.5;
          float h = hash(id + fk * 7.13);
          vec2 o = vec2(hash(id + 3.1) - 0.5, hash(id + 5.7) - 0.5) * 0.45;
          float r = mix(0.13, 0.32, hash(id + 9.2)) * smoothstep(0.05, 0.6, uBoil);
          float d = length(f - o);
          float on = step(1.0 - 0.85 * uBoil, h);
          b += on * (smoothstep(r, r * 0.7, d) - 0.6 * smoothstep(r * 0.62, r * 0.3, d));
        }
        vec3 smoke = vec3(0.05, 0.048, 0.045) + vec3(0.9, 0.85, 0.75) * 0.05 * lam;
        vec3 col = mix(smoke, water + vec3(0.95, 0.93, 0.88) * b * 0.55, below);
        col += vec3(0.95, 0.9, 0.82) * 0.5 * exp(-pow((y - lvl) / 0.1, 2.0)) * step(${GAUGE.y0.toFixed(2)} + 0.1, lvl);
        float tick = 0.0;
        float tw = 0.07 + fwidth(y);
        for (int i = 0; i <= 6; i++) {
          float ty = ${GAUGE.min.toFixed(2)} + ${(GAUGE.max - GAUGE.min).toFixed(2)} * float(i) / 6.0;
          float len = (i == 0 || i == 6) ? 0.6 : 0.3;
          tick = max(tick, (1.0 - smoothstep(tw * 0.5, tw, abs(y - ty))) * step(0.88 - len, vUv.x) * step(vUv.x, 0.88));
        }
        col = mix(col, mix(vec3(0.75, 0.73, 0.69), vec3(0.07), below), tick * 0.9);
        float fr = pow(clamp(1.0 - abs(dot(n, v)), 0.0, 1.0), 3.0);
        col += vec3(1.0, 0.95, 0.86) * (0.03 + 0.22 * fr);
        float bez = smoothstep(0.0, 0.1, vUv.x) * smoothstep(1.0, 0.9, vUv.x) * smoothstep(0.0, 0.025, vUv.y) * smoothstep(1.0, 0.975, vUv.y);
        col *= mix(0.2, 1.0, bez);
        gl_FragColor = vec4(col, uAmount);
      }`,
  });
  const gauges = GAUGE.at.map((a) => {
    const pts = [];
    for (let i = 0; i <= 14; i++) {
      const y = GAUGE.y0 + ((GAUGE.y1 - GAUGE.y0) * i) / 14;
      pts.push(new THREE.Vector2(rOut(y) + 0.035, y));
    }
    const half = GW / 2 / rOut((GAUGE.y0 + GAUGE.y1) / 2);
    const mesh = new THREE.Mesh(new THREE.LatheGeometry(pts, 10, a * DEG - half, 2 * half), gaugeMat);
    mesh.renderOrder = 1;
    parts.body.add(mesh);
    return mesh;
  });

  /* ══ THE LID (hinged at LID.hinge, lifts with EXPLODE.lid) ══ */
  const lidPivot = new THREE.Group();
  lidPivot.position.set(...LID.hinge);
  parts.lid.add(lidPivot);
  const lidPart = makePart("lid");
  lidPart.position.set(-LID.hinge[0], -LID.hinge[1], 0);
  lidPivot.add(lidPart);
  // its two poles off the axis by 0.002 (retouche 09/12): at r 0 the lathe's degenerate faces gave NaN normals, a white point
  // at the top of the dome that the bloom spread into a burn (« Alors… », 18.6 → 19.4)
  const lidProfile = [[0.002, 23.9], [5.3, 23.9], [5.6, 24.1], [5.85, 24.45], [LID.r - 0.02, 24.6], [LID.r, 24.78], [LID.r - 0.15, 24.92], [5.2, 25.18], [4.0, 25.45], [2.5, 25.65], [0.002, 25.75]];
  const lidGeo = lathe(lidProfile, 96, { crease: 30 });
  addMesh(lidPart, lidGeo, lidPaint, { edgeOpacity: 0.5 });

  /* ══ THE FLOOR: the bottom plate (lifts with EXPLODE.floor) ══ */
  const platePart = makePart("plate");
  parts.floor.add(platePart);
  const plateTop = new THREE.CircleGeometry(PLATE_R, 96).rotateX(-Math.PI / 2).translate(0, FY, 0);
  const plateBot = new THREE.CircleGeometry(PLATE_R, 96).rotateX(Math.PI / 2).translate(0, FY - PLATE_T, 0);
  addMesh(platePart, plateTop, plateMat, { edges: false });
  addMesh(platePart, plateBot, plateMat, { edges: false });
  addMesh(platePart, lathe([[PLATE_R, FY - PLATE_T], [PLATE_R, FY]], 96), plateMat, { edgeOpacity: 0.5 });
  const drop = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 12), dropMat);
  drop.position.set(...DROP);
  drop.visible = false;
  parts.floor.add(drop);

  /* ══ GLASS (X-ray): beside the solids, not in them (a faded part hides its children) ══ */
  const gBody = glass(BRAND.ink, { base: 0.004, rim: 0.34, power: 2.6, edge: 0.75, spec: 0.45, through: 0.22 });
  const gLid = glass(BRAND.ink, { base: 0.004, rim: 0.34, power: 2.6, edge: 0.75, spec: 0.45, through: 0.22 });
  const gHandle = glass(BRAND.ink, { base: 0, rim: 0.26, power: 2.6, edge: 0.55, spec: 0.3, through: 0.25 });
  const shellBody = [new THREE.Mesh(bodyGeo, gBody), new THREE.Mesh(spoutGeo, gBody)];
  const shellLid = new THREE.Mesh(lidGeo, gLid);
  shellLid.position.copy(lidPart.position);
  lidPivot.add(shellLid);
  const shellFoot = new THREE.Mesh(footGeo, gHandle);
  shellFoot.position.set(...FOOT);
  const shellHandle = [new THREE.Mesh(armGeo, gHandle), new THREE.Mesh(colGeo, gHandle), shellFoot];
  parts.body.add(...shellBody, ...shellHandle);
  asShell([...shellBody, shellLid], 20);
  asShell(shellHandle, 22);
  for (const m of [...shellBody, shellLid, ...shellHandle]) m.visible = false;

  /* ══ THE WATER (seen with `see`): its flank, its heaving surface, its bubbles ══ */
  const WU = {
    uRin: { value: RIN }, uLevel: { value: WATER.y1 }, uY0: { value: FY }, uBoil: { value: 0 }, uTime: { value: 0 }, uAmount: { value: 0 },
    uSun: { value: 1 }, uWin: { value: WIN.clone() },
  };
  const sideGeo = new THREE.CylinderGeometry(1, 1, 1, 96, 6, true).translate(0, 0.5, 0);
  const waterSide = lightMesh(
    sideGeo,
    light(
      WU,
      /* glsl */ `
      uniform float uLevel, uY0; varying vec3 vNw; varying vec3 vPw;
      ${RIN_GLSL}
      void main() {
        float y = mix(uY0, uLevel, position.y);
        float r = rIn(y) - 0.04;
        vec3 p = vec3(position.x * r, y, position.z * r);
        vec4 w = modelMatrix * vec4(p, 1.0);
        vPw = w.xyz;
        vNw = normalize(mat3(modelMatrix) * vec3(position.x, 0.0, position.z));
        gl_Position = projectionMatrix * viewMatrix * w;
      }`,
      /* glsl */ `
      uniform float uAmount, uLevel; varying vec3 vNw; varying vec3 vPw;
      void main() {
        vec3 v = normalize(vPw - cameraPosition);
        float g = clamp(1.0 - abs(dot(normalize(vNw), v)), 0.0, 1.0);
        float top = exp(-pow((uLevel - vPw.y) / 0.25, 2.0));
        vec3 col = vec3(0.62, 0.66, 0.68) * (0.012 + 0.26 * pow(g, 2.6) + 0.18 * top);
        gl_FragColor = vec4(col * uAmount, 1.0);
      }`,
    ),
    10,
  );
  waterSide.material.side = THREE.DoubleSide;
  const surfGeo = new THREE.RingGeometry(0.001, 1, 96, 16).rotateX(-Math.PI / 2);
  const waterTop = lightMesh(
    surfGeo,
    light(
      WU,
      /* glsl */ `
      uniform float uLevel, uBoil, uTime; varying vec3 vNw; varying vec3 vPw;
      ${RIN_GLSL}
      float heave(vec2 q) {
        float h = 0.22 * sin(q.x * 0.9 + uTime * 5.1) * sin(q.y * 1.1 - uTime * 4.3) + 0.12 * sin(q.x * 2.1 - uTime * 7.7 + q.y * 1.3);
        for (int i = 0; i < 4; i++) {
          float fi = float(i);
          float ph = fract(uTime * (0.9 + 0.23 * fi) + fi * 0.37);
          vec2 c = vec2(cos(fi * 2.4 + floor(uTime * (0.9 + 0.23 * fi) + fi * 0.37) * 1.7), sin(fi * 2.4 + floor(uTime * (0.9 + 0.23 * fi) + fi * 0.37) * 1.7)) * (2.0 + 2.5 * fract(fi * 0.61));
          h += 0.35 * sin(3.14159 * ph) * exp(-dot(q - c, q - c) / 1.6);
        }
        return h * uBoil;
      }
      void main() {
        float R = rIn(uLevel) - 0.04;
        vec2 q = position.xz * R;
        float pin = 1.0 - smoothstep(0.75, 1.0, length(position.xz));
        float h = heave(q) * pin;
        float e = 0.25;
        float hx = heave(q + vec2(e, 0.0)) * pin - h;
        float hz = heave(q + vec2(0.0, e)) * pin - h;
        vec3 n = normalize(vec3(-hx / e, 1.0, -hz / e));
        vec4 w = modelMatrix * vec4(q.x, uLevel + h, q.y, 1.0);
        vPw = w.xyz;
        vNw = normalize(mat3(modelMatrix) * n);
        gl_Position = projectionMatrix * viewMatrix * w;
      }`,
      /* glsl */ `
      uniform float uAmount, uBoil, uTime, uSun; uniform vec3 uWin; varying vec3 vNw; varying vec3 vPw;
      ${NOISE}
      void main() {
        vec3 n = normalize(vNw);
        vec3 v = normalize(vPw - cameraPosition);
        float fr = pow(clamp(1.0 - abs(dot(n, v)), 0.0, 1.0), 3.0);
        vec3 rf = reflect(v, n);
        float gl = pow(clamp(dot(rf, normalize(uWin - vPw)), 0.0, 1.0), 24.0);
        float foam = uBoil * smoothstep(0.55, 0.9, noise2(vPw.xz * 2.2 + vec2(uTime * 1.3, -uTime * 0.9)));
        vec3 col = vec3(0.62, 0.66, 0.68) * (0.02 + 0.3 * fr + 0.2 * foam) + vec3(1.0, 0.93, 0.8) * gl * 0.9 * uSun;
        gl_FragColor = vec4(col * uAmount, 1.0);
      }`,
    ),
    10,
  );
  waterTop.material.side = THREE.DoubleSide;
  const BU = { uRin: { value: RIN }, uLevel: WU.uLevel, uY0: WU.uY0, uBoil: WU.uBoil, uTime: WU.uTime, uAmount: { value: 0 } };
  const bubbles = lightMesh(
    sprites(140, 21),
    light(
      BU,
      /* glsl */ `
      attribute vec2 aCorner; attribute vec4 aSeed;
      uniform float uLevel, uY0, uBoil, uTime; varying vec2 vUv; varying float vAmount;
      ${RIN_GLSL}
      void main() {
        float rise = smoothstep(0.35, 0.8, uBoil);
        float sp = mix(0.22, 1.5, rise) * (0.7 + 0.6 * aSeed.w);
        float u = fract(aSeed.x + uTime * sp * 0.6);
        float y0 = uY0 + 0.1;
        float top = max(uLevel - 0.2, y0);
        float y = mix(y0, top, u * rise);
        float size = mix(0.075, 0.4, rise) * (0.45 + 0.8 * aSeed.w) * mix(smoothstep(0.0, 0.7, u) + 0.15, 0.6 + 0.6 * u, rise);
        float rad = sqrt(aSeed.y) * 0.86;
        float ang = aSeed.z * 6.28319;
        float R = max(rIn(y) - 0.25 - size, 0.0);
        vec3 c = vec3(cos(ang) * rad * R, y + size * 0.6, sin(ang) * rad * R);
        c.x += sin(uTime * 7.0 + aSeed.w * 30.0) * 0.12 * rise * u;
        c.z += cos(uTime * 6.1 + aSeed.y * 30.0) * 0.12 * rise * u;
        float on = step(fract(aSeed.y * 7.31 + aSeed.w * 3.1), mix(0.35, 1.0, uBoil)) * step(0.02, uBoil);
        vAmount = on * smoothstep(0.0, 0.06, u) * (1.0 - smoothstep(0.9, 1.0, u)) * step(uY0 + 0.4, uLevel);
        vec4 mv = modelViewMatrix * vec4(c, 1.0);
        mv.xy += aCorner * size;
        vUv = aCorner;
        gl_Position = projectionMatrix * mv;
      }`,
      /* glsl */ `
      uniform float uAmount; varying vec2 vUv; varying float vAmount;
      void main() {
        float r = length(vUv);
        if (r > 1.0) discard;
        float ring = smoothstep(1.0, 0.8, r) * smoothstep(0.45, 0.85, r);
        float hi = exp(-dot(vUv - vec2(-0.35, 0.38), vUv - vec2(-0.35, 0.38)) * 28.0);
        gl_FragColor = vec4(vec3(0.9, 0.92, 0.92) * (ring * 0.7 + hi * 0.9 + 0.05) * vAmount * uAmount, 1.0);
      }`,
    ),
    11,
  );
  parts.body.add(waterSide, waterTop, bubbles);

  /* ══ THE STEAM: from the spout, from the lid's gap (or its seam), from the last drop ══ */
  const jet = (count, seed, parent) => {
    const { mat, U } = steamMaterial();
    const mesh = lightMesh(sprites(count, seed), mat, 8);
    parent.add(mesh);
    return { mesh, U };
  };
  const spoutJet = jet(170, 3, parts.body);
  spoutJet.U.uFrom.value.set(SPOUT.lip[0] - 0.4, SPOUT.lip[1] + 0.45, 0);
  // out along the spout, leaning toward the window (+z: the window's centre is at z 17): from the first frame's handle side
  // the plume clears the body's shoulder and reads in contre-jour on the tiles, under the title card
  spoutJet.U.uDir.value.set(-0.8, 0.45, 0.55).normalize();
  spoutJet.U.uShape.value.set(15, 8, 1.0, 20);
  spoutJet.U.uSpeed.value = 0.45;
  const lidJet = jet(170, 4, parts.body);
  lidJet.U.uDir.value.set(-0.25, 1, 0).normalize();
  lidJet.U.uShape.value.set(1.5, 6.5, 0.5, 30);
  lidJet.U.uSpeed.value = 0.5;
  const wisp = jet(26, 5, parts.floor);
  wisp.U.uFrom.value.set(DROP[0], DROP[1] + 0.3, DROP[2]);
  wisp.U.uDir.value.set(0, 1, 0);
  wisp.U.uShape.value.set(0.3, 1.4, 0.2, 7);
  wisp.U.uSpeed.value = 0.45;
  wisp.U.uCeil.value = 22.5;
  const WHITE = new THREE.Color(0xf4ead8);
  const SIGNAL = new THREE.Color(BRAND.signal);
  const DULL = new THREE.Color(0x7a1a08); //   the plate, dry and hot, before it glows
  const scratch = new THREE.Color();

  /* ══ anchors ══ */
  const ga = around(GAUGE.at[0], rOut(13) + 0.1, 13);
  const A = {
    top: anchor(parts.body, 0, RIM, 0),
    lid: anchor(lidPivot, -LID.hinge[0], 25.75 - LID.hinge[1], 0),
    lidGap: anchor(parts.body, -LID.r, RIM + 0.4, 0),
    spout: anchor(parts.body, ...SPOUT.lip),
    gauge: anchor(parts.body, ...ga),
    rocker: anchor(parts.body, ...ROCKER.at),
    led: anchor(parts.body, ...ROCKER.led),
    plate: anchor(parts.floor, 0, FY, 0),
    water: anchor(parts.body, 0, WATER.y1, 0),
    handle: anchor(parts.body, 15.6, 14, 0),
    base: anchor(parts.stand, 0, STAND.h, 0),
  };

  const place = (g, key, jx, jz, k) => {
    const d = EXPLODE[key].d;
    const f = explodeOf(k, key);
    g.position.set(d[0] * f + jx, d[1] * f, d[2] * f + jz);
  };

  return {
    group, parts, A,
    /** Every frame, several times per frame: depends on `p` and `time` only, nothing allocated. */
    update(p, time) {
      const show = 1 - clamp01(p.section);
      group.visible = show > 0.004;
      if (!group.visible) return;
      const k = clamp01(p.explode);
      const apart = k > 0.02;
      const see = clamp01(p.see);
      // (retouche 09/12, ouverture) the handle turns to glass as the stack comes apart: the conduit in its column is seen
      const ins = Math.max(clamp01(p.inside ?? 0), smooth(0.3, 0.85, clamp01(p.explode)));
      const boil = clamp01(p.boil);
      const room = p.room ?? 1;

      // the rolling boil makes it tremble (≈ 0.05 cm), never when it is apart
      const tr = apart ? 0 : 0.05 * boil * boil;
      const jx = tr * (0.6 * Math.sin(time * 97.3) + 0.4 * Math.sin(time * 61.7 + 1.3));
      const jz = tr * (0.6 * Math.sin(time * 83.1 + 0.7) + 0.4 * Math.sin(time * 71.9 + 2.1));
      place(parts.body, "body", jx, jz, k);
      // the lid rides 7 cm over the body's lip (not EXPLODE.lid's 28: it left the frame under the header); its own cascade timing
      const fl = explodeOf(k, "lid");
      parts.lid.position.set(jx, (EXPLODE.body.d[1] + LID_GAP) * fl, jz);
      place(parts.floor, "floor", jx, jz, k);

      // the lid: 0 shut (a rattle at the rolling boil) · 0.12 ajar · 1 wide
      const lidA = clamp01(p.lid);
      const rattle = apart ? 0 : 0.4 * DEG * boil * boil * (1 - smooth(0, 0.08, lidA)) * Math.max(0, Math.sin(time * 37.0) * Math.sin(time * 5.3 + 0.4));
      // apart, the lid dips its front a little (10°): the camera of the exploded view, above and on the spout's side, reads its dome
      const th = -LID.open * DEG * Math.pow(lidA, 1.15) - rattle + 10 * DEG * explodeOf(k, "lid");
      lidPivot.rotation.z = th;

      // the rocker: pressed (tip down, glowing veille) … popped (tip up, dark)
      const on = clamp01(p.rocker);
      leverPivot.rotation.z = (12 - 30 * on) * DEG;
      leverMat.emissiveIntensity = 0.9 * on;
      lensMat.emissiveIntensity = 2.4 * on;
      halo.U.uAmount.value = 0.55 * on * show;
      halo.mesh.visible = on * show > 0.01;

      // solid ↔ glass
      setPartOpacity(standPart, show);
      setPartOpacity(bodyPart, show * (1 - see));
      setPartOpacity(lidPart, show * (1 - see));
      setPartOpacity(handlePart, show * (1 - ins));
      setPartOpacity(rockerPart, show);
      setPartOpacity(platePart, show);
      gBody.uniforms.uAmount.value = see * show;
      gLid.uniforms.uAmount.value = see * show;
      gHandle.uniforms.uAmount.value = ins * show;
      // apart, its glass outline steps back: the conduit inside is what reads (24.5 s: the outline dominated)
      gHandle.uniforms.uRim.value = apart ? 0.14 : 0.26; gHandle.uniforms.uEdge.value = apart ? 0.26 : 0.55;
      for (const m of shellBody) m.visible = see > 0.01;
      shellLid.visible = see > 0.01;
      for (const m of shellHandle) m.visible = ins > 0.01;

      // the water and its boil
      const level = WATER.y0 + clamp01(p.water) * (WATER.y1 - WATER.y0);
      WU.uLevel.value = level;
      WU.uBoil.value = boil;
      WU.uTime.value = time;
      WU.uSun.value = room;
      const wet = p.water > 0.005 && !apart;
      const wa = see * show * (wet ? 1 : 0);
      WU.uAmount.value = wa;
      waterSide.visible = waterTop.visible = wa > 0.01;
      BU.uAmount.value = wa;
      bubbles.visible = wa > 0.01 && boil > 0.02;
      gaugeU.uLevel.value = level;
      gaugeU.uBoil.value = boil;
      gaugeU.uTime.value = time;
      gaugeU.uRoom.value = room;
      gaugeU.uAmount.value = show * (1 - see);
      gaugeMat.depthWrite = show * (1 - see) > 0.6;
      for (const g of gauges) g.visible = show * (1 - see) > 0.01;

      // the plate: stainless, then dull red, then glowing signal along the element's ring
      const hot = clamp01(p.hot);
      scratch.copy(DULL).lerp(SIGNAL, smooth(0.4, 1, hot));
      plateMat.emissive.copy(scratch);
      plateMat.emissiveIntensity = 2.2 * Math.pow(smooth(0.12, 1, hot), 1.3);

      // the last drop: a bead that dances on the hot plate and shrinks, a thread of steam, then nothing
      const dr = clamp01(p.drop);
      const live = dr > 0.001 && dr < 0.999 && see > 0.3 && !apart;
      drop.visible = live;
      if (live) {
        const r = 0.62 * Math.pow(1 - dr, 0.6);
        drop.scale.set(r, r * 0.48, r);
        drop.position.set(DROP[0] + 0.07 * Math.sin(time * 23.0), DROP[1] + r * 0.3, DROP[2] + 0.06 * Math.sin(time * 17.0 + 1.0));
      }
      wisp.U.uTime.value = time;
      wisp.U.uAmount.value = live ? 0.5 * Math.sqrt(Math.sin(Math.PI * dr)) * show : 0;
      wisp.U.uSun.value = room;
      wisp.mesh.visible = live;

      // the steam out in the kitchen
      const steam = apart ? 0 : clamp01(p.steam) * show;
      const ajar = smooth(0.02, 0.1, lidA);
      spoutJet.U.uTime.value = time;
      spoutJet.U.uSun.value = room;
      spoutJet.U.uAmount.value = 0.7 * steam * (1 - 0.45 * ajar);
      spoutJet.mesh.visible = steam > 0.005;
      const cth = Math.cos(th);
      const sth = Math.sin(th);
      const hx = LID.hinge[0];
      // shut or ajar: out of the seam / the gap at the lid's front edge; wide open: straight out of the mouth
      const wide = smooth(0.15, 0.45, lidA);
      lidJet.U.uArcC.value.set((hx - hx * cth - 0.15 * sth) * (1 - wide), (LID.hinge[1] - hx * sth + 0.15 * cth) * (1 - wide) + (RIM + 0.3) * wide, 0);
      lidJet.U.uLift.value = -(hx + LID.r) * sth * 0.5 * (1 - wide);
      lidJet.U.uArc.value.set((LID.r + 0.05) * (1 - wide) + 3.2 * wide, 0.35 + 0.75 * ajar + 2.0 * wide);
      lidJet.U.uDir.value.set(-0.25 * (1 - wide), 1, 0).normalize();
      lidJet.U.uTime.value = time;
      lidJet.U.uSun.value = room;
      lidJet.U.uAmount.value = 0.3 * steam * (0.18 + 0.82 * ajar);
      lidJet.U.uTint.value.copy(WHITE).lerp(SIGNAL, clamp01(p.lost));
      lidJet.U.uSoft.value = clamp01(p.lost);
      lidJet.mesh.visible = steam > 0.005;
    },
  };
}

