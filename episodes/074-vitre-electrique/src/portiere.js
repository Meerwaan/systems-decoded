// DOSSIER 074 — THE HERO DOOR: the right door of a compact, painted and whole, seen mostly from inside. Brief:
// docs/074-decors.md › portiere.js; journal docs/journal/074-portiere.md.
//
//   buildPortiere() → { group, A, update(p, time, px) }
//     group   added to the scene by world.js; world.js sets group.position.z = SLOT[slot] each frame. Inside it: DOOR-LOCAL
//             coordinates (plan.js DOOR): x and y the world's, z = u (0 the door's front edge, the hinges … 96 its rear edge).
//     A       anchors (Object3D): switch (the rocker's top), handle (the inner handle), frameTop (the top seal over u 45),
//             armrest, card (the door card's centre) — the card's ride the explode
//     update  sixteen times a frame, nothing allocated. Reads ONLY:
//               slot card xray press litSwitch frost explode cabin sun mood
//
// What it is (outside → in): the SKIN (pearl white, varnished, a character line, rolled edges; the outside handle; the
// mirror on the front opening only), the belt finisher and the two belt strips; THE FRAME above the belt (front post, top
// rail, slanted rear post) holding the RUN CHANNEL (black EPDM, two lips that grip the glass — where a finger gets caught)
// and the body-side bulb seal. Inside the skin: the anti-drum pad and the intrusion beam (a dark ground for the regulator).
// THE INNER PANEL (sheet metal, painted, its three big pressed access holes A B C, the speaker in its hole, clip holes).
// THE MOISTURE FILM (milky polythene on a butyl bead). THE DOOR CARD (grained plastic, cloth insert, the armrest in
// leatherette with its stitching, THE SWITCH PACK — a rocker with a pull lip in a piano-black bezel —, the chrome inner
// handle, the pull cup, the speaker grille, the door pocket, the sill cap at the belt).
//
//   xray       the card, the inner panel and the skin below the belt turn to X-ray glass (kit glass + asShell, ONE shell);
//              the frame, the seals, the belt strips and the switch pack stay solid
//   card       1 → 0: the card (and the film) fade, never at once; the inner panel stays, solid
//   explode    the card leaves toward the camera and up (FLY: out of the frame 0.3 s after « ouvre », solid, then hidden),
//              its bottom swinging out first; the film follows it (passe 3 of 13/12)
//   press      the rocker: PULL × press × SWITCH.tilt about x (front edge up as press grows)
//   litSwitch  the switch's glyph and the light ring round the rocker glow veille (the chute's « bouton »)
//   frost      frost on the top run channel (the « repos »)
//   sun        the low sun on the outside faces (skin, frame, mirror, handle): a light term in their shader, no light
//   slot       the mirror stands on the FRONT door only
// Exactitude: nothing on the glass, nothing in the seal — no sensor anywhere (« elle ne sent pas ton doigt »). No logo.
import * as THREE from "three";
import { toCreasedNormals } from "three/addons/utils/BufferGeometryUtils.js";
import { solid, glass, asShell, plate, box, cyl, lathe, chamfer, edgesOf, fatLine } from "@kit/build3d.js";
import { BRAND } from "@kit/brand.js";
import { rng } from "@kit/rng.js";
import { DOOR, CARD, SWITCH, glassX, SUN, CAR, SLOT } from "./plan.js";

const DEG = Math.PI / 180;
/** The rocker: +1 its front edge (the pull lip) rises as `press` grows (closing = pull up). −1 flips it. */
const PULL = 1;
const TILT = SWITCH.tilt * DEG;
const clamp01 = (x) => Math.min(1, Math.max(0, x));
const smooth = (a, b, x) => {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const mix = (a, b, t) => a + (b - a) * t;
const VEILLE = new THREE.Color(BRAND.veille);

/** The card's flight on « ouvre » (retouche 13/12, passe 3): out of the frame in FLY.e of `explode` (0.3 s: acte2 runs it
 *  0 → 1 over 1.4 s), toward the camera (−x), up and forward; the film FLY.lag later. */
const FLY = { e: 0.21, lag: 0.035, dx: -95, dy: 150, du: -40 };
function flight(e, lag) {
  const t = clamp01((e - lag) / FLY.e);
  return 1 - (1 - t) * (1 - t);
}

/* ─────────────────────────────────────────── textures (seeded canvases; UVs are in centimetres) */

function canvasTex(n, draw, { srgb = false, tile = 1 } = {}) {
  const c = document.createElement("canvas");
  c.width = c.height = n;
  draw(c.getContext("2d"), n);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 8;
  t.repeat.set(1 / tile, 1 / tile); // one tile = `tile` cm
  return t;
}
/** A tileable noise field 0…1, blurred `passes` times. */
function field(R, n, passes) {
  const a = new Float32Array(n * n);
  const b = new Float32Array(n * n);
  for (let i = 0; i < a.length; i++) a[i] = R();
  for (let p = 0; p < passes; p++) {
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) b[y * n + x] = (a[y * n + ((x + n - 1) % n)] + a[y * n + x] + a[y * n + ((x + 1) % n)]) / 3;
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) a[y * n + x] = (b[((y + n - 1) % n) * n + x] + b[y * n + x] + b[((y + 1) % n) * n + x]) / 3;
  }
  let lo = 1e9, hi = -1e9;
  for (const v of a) { lo = Math.min(lo, v); hi = Math.max(hi, v); }
  for (let i = 0; i < a.length; i++) a[i] = (a[i] - lo) / Math.max(1e-6, hi - lo);
  return a;
}
function paint(ctx, n, f) {
  const img = ctx.createImageData(n, n);
  const px = [0, 0, 0, 255];
  for (let i = 0; i < n * n; i++) {
    f(i, px);
    img.data.set(px, i * 4);
  }
  ctx.putImageData(img, 0, 0);
}
let TEX = null;
function textures() {
  if (TEX) return TEX;
  const R = rng(74);
  const grey = (v) => (i, px) => { const g = Math.round(255 * clamp01(v(i))); px[0] = px[1] = px[2] = g; px[3] = 255; };
  // the moulded plastic's pebble grain (a tile of 4 cm)
  const g1 = field(R, 256, 2), g0 = field(R, 256, 0);
  const grain = canvasTex(256, (c, n) => paint(c, n, grey((i) => 0.75 * smooth(0.25, 0.75, g1[i]) + 0.25 * g0[i])), { tile: 4 });
  // the leatherette's finer grain (2.5 cm)
  const f1 = field(R, 256, 1);
  const hide = canvasTex(256, (c, n) => paint(c, n, grey((i) => smooth(0.2, 0.8, f1[i]))), { tile: 2.5 });
  // the cloth insert: a basket weave (1.2 cm) and a heathered colour (6 cm)
  const w0 = field(R, 128, 0);
  const weave = canvasTex(128, (c, n) => paint(c, n, grey((i) => {
    const x = i % n, y = (i / n) | 0;
    const across = (((x >> 3) + (y >> 3)) & 1) === 0;
    const k = across ? Math.sin(Math.PI * ((y % 8) + 0.5) / 8) : Math.sin(Math.PI * ((x % 8) + 0.5) / 8);
    return 0.15 + 0.7 * k + 0.15 * w0[i];
  })), { tile: 1.2 });
  const h1 = field(R, 256, 1);
  const heather = canvasTex(256, (c, n) => paint(c, n, grey((i) => 0.8 + 0.2 * h1[i])), { srgb: true, tile: 6 });
  // the speaker grille's perforations (0.5 cm pitch)
  const perf = canvasTex(64, (c, n) => paint(c, n, grey((i) => {
    const x = (i % n) + 0.5 - n / 2, y = ((i / n) | 0) + 0.5 - n / 2;
    return smooth(0.26 * n, 0.32 * n, Math.hypot(x, y)) * 0.85 + 0.15;
  })), { srgb: true, tile: 0.5 });
  // frost: patches and specks (5 cm)
  const r1 = field(R, 256, 8), r2 = field(R, 256, 1);
  const frost = canvasTex(256, (c, n) => paint(c, n, grey((i) => 0.62 + 0.38 * smooth(0.2, 0.7, r1[i]) * (0.75 + 0.25 * r2[i]))), { tile: 12 });
  const rime = canvasTex(256, (c, n) => paint(c, n, grey((i) => (R() > 0.9 ? 1 : 0.35 * r2[i]))), { tile: 1.5 }); // its crystals (bump)
  // the moisture film's creases (40 cm)
  const wrinkle = canvasTex(256, (c, n) => {
    c.fillStyle = "#808080";
    c.fillRect(0, 0, n, n);
    c.filter = "blur(5px)";
    for (let k = 0; k < 9; k++) {
      c.strokeStyle = k % 2 ? "#b8b8b8" : "#4a4a4a";
      c.lineWidth = 3 + 6 * R();
      c.beginPath();
      const x = R() * n, y = R() * n, a = (-60 + 30 * R()) * DEG, l = 60 + 120 * R();
      c.moveTo(x, y);
      c.quadraticCurveTo(x + Math.cos(a) * l * 0.5 + 20 * (R() - 0.5), y + Math.sin(a) * l * 0.5, x + Math.cos(a) * l, y + Math.sin(a) * l);
      c.stroke();
    }
  }, { tile: 40 });
  // the switch's glyph: a window and its two arrows (not tiled)
  const icon = canvasTex(128, (c, n) => {
    c.clearRect(0, 0, n, n);
    c.strokeStyle = "#ffffff";
    c.fillStyle = "#ffffff";
    c.lineWidth = 9;
    c.lineJoin = "round";
    c.beginPath(); // the window: square front, slanted rear
    c.moveTo(18, 100); c.lineTo(18, 40); c.lineTo(70, 40); c.lineTo(84, 100); c.closePath();
    c.stroke();
    for (const [y, s] of [[22, -1], [106, 1]]) { // ▲ above, ▼ below
      c.beginPath(); c.moveTo(102, y + 12 * s); c.lineTo(116, y - 10 * s); c.lineTo(88, y - 10 * s); c.closePath(); c.fill();
    }
  });
  icon.wrapS = icon.wrapT = THREE.ClampToEdgeWrapping;
  icon.repeat.set(1, 1);
  icon.colorSpace = THREE.SRGBColorSpace;
  TEX = { grain, hide, weave, heather, perf, frost, rime, wrinkle, icon };
  return TEX;
}

/* ─────────────────────────────────────────── the sky the paint mirrors, and the sun on the outside */

let SKY = null;
/** A dusk street seen from the kerb: slate zenith, the horizon hot toward the low sun, a skyline of low roofs, the dark
 *  road below. Computed once; the varnish, the chrome and the belt finisher mirror it. */
function skyEnv() {
  if (SKY) return SKY;
  const W = 512, H = 256;
  const data = new Uint16Array(W * H * 4);
  const s = new THREE.Vector3(-SUN.dir[0], -SUN.dir[1], -SUN.dir[2]).normalize();
  const R = rng(9);
  const roof = new Float32Array(W);
  for (let i = 0; i < W;) {
    const w = 6 + Math.floor(R() * 22), h = 0.03 + 0.1 * R() * R();
    for (let k = 0; k < w && i < W; k++, i++) roof[i] = h;
  }
  const c3 = [0, 0, 0];
  for (let j = 0; j < H; j++) {
    const th = ((j + 0.5) / H - 0.5) * Math.PI;
    for (let i = 0; i < W; i++) {
      const ph = ((i + 0.5) / W - 0.5) * 2 * Math.PI;
      const x = Math.cos(th) * Math.cos(ph), y = Math.sin(th), z = Math.cos(th) * Math.sin(ph);
      const c = Math.max(0, x * s.x + y * s.y + z * s.z);
      const hor = Math.max(1e-4, Math.hypot(x, z));
      const toward = smooth(-0.3, 1, (x * s.x + z * s.z) / hor);
      const t = smooth(0, 0.6, Math.abs(y));
      let r = mix(mix(0.2, 0.75, toward), 0.04, t), g = mix(mix(0.19, 0.5, toward), 0.05, t), b = mix(mix(0.21, 0.32, toward), 0.075, t);
      const warm = 1.5 * c ** 12 + 0.45 * c ** 3 * (1 - t);
      const core = 9 * c ** 1200;
      r += warm + core; g += warm * 0.62 + core * 0.9; b += warm * 0.32 + core * 0.75;
      if (y >= 0 && Math.asin(y) < roof[i]) { // the roofs across the street
        const lit = 0.25 * toward;
        r = 0.05 + lit * 0.5; g = 0.045 + lit * 0.32; b = 0.045 + lit * 0.2;
      }
      if (y < 0) { r = 0.025 + 0.25 * r * (1 - t); g = 0.023 + 0.25 * g * (1 - t); b = 0.022 + 0.25 * b * (1 - t); } // the road
      c3[0] = r; c3[1] = g; c3[2] = b;
      const o = (j * W + i) * 4;
      for (let k = 0; k < 3; k++) data[o + k] = THREE.DataUtils.toHalfFloat(c3[k]);
      data[o + 3] = THREE.DataUtils.toHalfFloat(1);
    }
  }
  SKY = new THREE.DataTexture(data, W, H, THREE.RGBAFormat, THREE.HalfFloatType);
  SKY.mapping = THREE.EquirectangularReflectionMapping;
  SKY.colorSpace = THREE.LinearSRGBColorSpace;
  SKY.magFilter = SKY.minFilter = THREE.LinearFilter;
  SKY.needsUpdate = true;
  return SKY;
}

const SUNU = { uSun: { value: 1 }, uSunDir: { value: new THREE.Vector3(-SUN.dir[0], -SUN.dir[1], -SUN.dir[2]).normalize() }, uSunCol: { value: new THREE.Color(1.0, 0.8, 0.6) } };
// the low sun, grazing a rounded edge, gives specular peaks the bloom turns into blots (067): the direct highlights are capped
const CAP_GLSL = `
  reflectedLight.directSpecular = min( reflectedLight.directSpecular, vec3( 0.45 ) );
  #ifdef USE_CLEARCOAT
    clearcoatSpecularDirect = min( clearcoatSpecularDirect, vec3( 0.45 ) );
  #endif`;
const SUN_GLSL = `
  { vec3 sd = normalize( ( viewMatrix * vec4( uSunDir, 0.0 ) ).xyz );
    float ndl = clamp( dot( geometryNormal, sd ), 0.0, 1.0 );
    reflectedLight.directDiffuse += uSun * ndl * uSunCol * BRDF_Lambert( material.diffuseColor );
    #ifdef USE_CLEARCOAT
      clearcoatSpecularDirect += uSun * 0.35 * uSunCol * pow( clamp( dot( geometryClearcoatNormal, normalize( sd + geometryViewDir ) ), 0.0, 1.0 ), 300.0 ) * ndl;
    #endif
  }`;
// THE CABIN'S BOUNCE on the door card: the sunlit cabin (the left side, the seats) sends a warm light back at the right
// door, from −x, a little above and ahead. Without it the card stood dark on the dark cabin (planche p7: « whole » 5 %).
// THE AUTOPSY'S SUN (retouche 13/12, passe 3): the cabin dims round the door, and the low sun, in through the windows
// ahead, RAKES the bare door from the front and above — a warm light that has a place: strong high by the belt, falling
// off toward the sill (the gradient), grazing the panel (its pressed flanges catch it), glinting on the varnish. `uRake`
// follows the cabin's dimming (0 in the story, where the real sun does the work).
const FILLU = {
  uFill: { value: 1.8 }, uFillDir: { value: new THREE.Vector3(-1, 0.5, -0.3).normalize() }, uFillCol: { value: new THREE.Color(1.0, 0.88, 0.76) },
  uRake: { value: 0 }, uRakeDir: { value: new THREE.Vector3(-0.42, 0.62, -0.66).normalize() }, uRakeCol: { value: new THREE.Color(0.8, 0.88, 1.0) },
};
const FILL_GLSL = `
  { vec3 fd = normalize( ( viewMatrix * vec4( uFillDir, 0.0 ) ).xyz );
    reflectedLight.directDiffuse += uFill * clamp( dot( geometryNormal, fd ), 0.0, 1.0 ) * uFillCol * BRDF_Lambert( material.diffuseColor );
    vec3 rd = normalize( ( viewMatrix * vec4( uRakeDir, 0.0 ) ).xyz );
    float rl = clamp( dot( geometryNormal, rd ), 0.0, 1.0 ) * mix( 0.25, 1.0, smoothstep( 40.0, 98.0, vSdW.y ) );
    reflectedLight.directDiffuse += uRake * rl * uRakeCol * BRDF_Lambert( material.diffuseColor );
    reflectedLight.directSpecular += uRake * 0.5 * rl * uRakeCol * pow( clamp( dot( geometryNormal, normalize( rd + geometryViewDir ) ), 0.0, 1.0 ), 40.0 ); }`;
/** [floor factor, y where it starts lifting, y where it is 1]: the skin under the belt, the card and the panel. */
const AO = { sun: [0.5, 38, 76], cabin: [0.58, 37, 68], env: null };
/** The rear wheel arch (habitacle.js: arc(110, 31, 37), world z, y): the rear door is cut round it (retouche 13/12). The
 *  front door (z −100 … −4) never reaches the front arch: the cut holds in both slots, in the world's frame. */
const ARCH = { z: CAR.axleR, y: CAR.wheelR, r: 37 };
const ARCH_GLSL = `\n  { vec2 ad = vSdW.zy - vec2( ${ARCH.z.toFixed(1)}, ${ARCH.y.toFixed(1)} ); if ( dot( ad, ad ) < ${(ARCH.r * ARCH.r).toFixed(1)} ) discard; }`;
const HEAD = "uniform float uSun;\nuniform vec3 uSunDir;\nuniform vec3 uSunCol;\nuniform float uFill;\nuniform vec3 uFillDir;\nuniform vec3 uFillCol;\nuniform float uRake;\nuniform vec3 uRakeDir;\nuniform vec3 uRakeCol;\n";
/** How a material is lit beyond the stage: "sun" (outside: the low sun), "env" (outside, in the shade), "cabin" (inside:
 *  the bounce). Highlights capped. Never the machined finish. */
function lit(mat, mode) {
  mat.userData.finish = false;
  // the door darkens toward the ground (the sill, the floor occlude it): the volume reads by its gradient, top to bottom
  const ao = AO[mode];
  mat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, SUNU, FILLU);
    sh.vertexShader = "varying vec3 vSdW;\n" + sh.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\n  vSdW = ( modelMatrix * vec4( transformed, 1.0 ) ).xyz;");
    sh.fragmentShader = HEAD + "varying vec3 vSdW;\n" + sh.fragmentShader
      .replace("#include <map_fragment>", "#include <map_fragment>\n" + ARCH_GLSL + (ao ? `  diffuseColor.rgb *= mix( ${ao[0].toFixed(2)}, 1.0, smoothstep( ${ao[1].toFixed(1)}, ${ao[2].toFixed(1)}, vSdW.y ) );` : ""))
      .replace("#include <lights_fragment_begin>", "#include <lights_fragment_begin>\n" + CAP_GLSL + (mode === "sun" ? SUN_GLSL : mode === "cabin" ? FILL_GLSL : ""));
  };
  mat.customProgramCacheKey = () => "sd074-door-" + mode;
  return mat;
}
/** A material that mirrors the dusk street. */
function street(mat, sun) {
  mat.envMap = skyEnv();
  return lit(mat, sun === true ? "sun" : sun === false ? "env" : sun);
}
/** A plastic / cloth of the cabin: grain or weave in its bump, its own colour map, never the machined finish. */
function trim(color, o) {
  const m = solid(color, o);
  if (o.map) m.map = o.map;
  if (o.bump) { m.bumpMap = o.bump; m.bumpScale = o.bumpScale ?? 0.015; }
  return lit(m, o.out ? "env" : "cabin");
}

/* ─────────────────────────────────────────── shapes */

/** A closed outline with every corner rounded (r cm, `steps` facets). */
function roundLoop(pts, r, steps = 3) {
  return chamfer([pts[pts.length - 1], ...pts, pts[0]], r, steps).slice(1, -1);
}
const rrect = (a0, b0, a1, b1, r, steps = 3) => roundLoop([[a0, b0], [a1, b0], [a1, b1], [a0, b1]], r, steps);
const circle = (ca, cb, r, n = 48) => Array.from({ length: n }, (_, i) => [ca + r * Math.cos((i / n) * 2 * Math.PI), cb + r * Math.sin((i / n) * 2 * Math.PI)]);
const v2 = ([a, b]) => new THREE.Vector2(a, b);
function shapeOf(outer, holes = []) {
  const s = new THREE.Shape(outer.map(v2));
  for (const h of holes) s.holes.push(new THREE.Path(h.map(v2)));
  return s;
}
const RY = new THREE.Matrix4().makeRotationY(-Math.PI / 2); // plate (px, py, pz) → (−pz, py, px)
const PERM = new THREE.Matrix4().set(0, 1, 0, 0, 0, 0, 1, 0, 1, 0, 0, 0, 0, 0, 0, 1); // plate (px, py, pz) → (py, pz, px)
/** An outline in the door's plane ([u, y]) given a thickness toward the skin: its face at x = xFront looks into the cabin. */
function slabUY(outline, xFront, depth, o = {}) {
  return plate(outline, depth, { bevel: o.bevel ?? 0.3, round: o.round ?? 2, curveSegments: 16 }).applyMatrix4(RY).translate(xFront + depth, 0, 0);
}
/** A cross-section ([x, y]) run along the door from u0 to u1. */
function slabXY(outline, u0, u1, o = {}) {
  return plate(outline, u1 - u0, { bevel: o.bevel ?? 0.3, round: o.round ?? 2, curveSegments: 16 }).translate(0, 0, u0);
}
/** A plan outline ([u, x]) given a height from y0 (lying on the armrest). */
function slabTop(outline, y0, h, o = {}) {
  return plate(outline, h, { bevel: o.bevel ?? 0.15, round: o.round ?? 2, curveSegments: 16 }).applyMatrix4(PERM).translate(0, y0, 0);
}
const norm2 = ([a, b]) => { const l = Math.hypot(a, b) || 1; return [a / l, b / l]; };
/**
 * A section swept along a path in the door's plane. path: [u, y] points; section: a closed loop of [a, b] — a across
 * the door (+x outward, from the glass plane at that height when `x` is null), b along the path's outward normal.
 * UVs in cm (along, around).
 */
function sweep(path, section, { x = null, crease = 50 } = {}) {
  const N = path.length, M = section.length;
  const per = [0];
  for (let j = 1; j <= M; j++) { const a = section[j - 1], b = section[j % M]; per.push(per[j - 1] + Math.hypot(b[0] - a[0], b[1] - a[1])); }
  const pos = [], uv = [], idx = [];
  let s = 0;
  for (let i = 0; i < N; i++) {
    const p = path[i], q = path[Math.max(0, i - 1)], r = path[Math.min(N - 1, i + 1)];
    if (i > 0) s += Math.hypot(p[0] - q[0], p[1] - q[1]);
    const t1 = norm2(i > 0 ? [p[0] - q[0], p[1] - q[1]] : [r[0] - p[0], r[1] - p[1]]);
    const t2 = i < N - 1 ? norm2([r[0] - p[0], r[1] - p[1]]) : t1;
    const n1 = [t1[1], -t1[0]];
    const n = norm2([n1[0] + t2[1], n1[1] - t2[0]]);
    const k = 1 / Math.max(0.35, n[0] * n1[0] + n[1] * n1[1]);
    for (let j = 0; j <= M; j++) {
      const [a, b] = section[j % M];
      const u = p[0] + n[0] * b * k, y = p[1] + n[1] * b * k;
      pos.push((x ?? glassX(y)) + a, y, u);
      uv.push(s, per[j]);
    }
  }
  for (let i = 0; i < N - 1; i++) for (let j = 0; j < M; j++) {
    const a = i * (M + 1) + j, b = a + 1, c = a + M + 1, d = c + 1;
    idx.push(a, c, b, b, c, d);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  return toCreasedNormals(g, crease * DEG);
}
/** Catmull-Rom through [y, x] points. */
function spline(pts) {
  return (y) => {
    let i = 0;
    while (i < pts.length - 2 && y > pts[i + 1][0]) i++;
    const p0 = pts[Math.max(0, i - 1)][1], p1 = pts[i][1], p2 = pts[i + 1][1], p3 = pts[Math.min(pts.length - 1, i + 2)][1];
    const t = clamp01((y - pts[i][0]) / (pts[i + 1][0] - pts[i][0])), t2 = t * t, t3 = t2 * t;
    return 0.5 * (2 * p1 + (p2 - p0) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 + (3 * p1 - p0 - 3 * p2 + p3) * t3);
  };
}
/** The outer skin below the belt: bulged in section (tumblehome, a character line at y 79), curved in plan, its edges
 *  rolled in (hem), its two bottom corners round. A grid, dense where the edges roll. */
function skinGeometry() {
  const L = DOOR.length, B = DOOR.bottom, T = DOOR.belt;
  const lo = spline([[36, 85.6], [40, 86.7], [46, 87.7], [50, 88.25], [52, 88.15], [58, 88.6], [66, 89.0], [73, 89.25], [77.8, 89.4], [79.2, 90.05]]);
  const hi = spline([[79.2, 90.05], [80.2, 89.3], [84, 89.1], [90, 88.7], [96, 88.1]]);
  const line = (a, b, step, extra = []) => {
    const e = [0, 0.1, 0.3, 0.6, 1.0, 1.5, 2.2, 3.2, 4.6, 6.4];
    const out = e.map((d) => a + d).concat(e.map((d) => b - d), extra);
    for (let v = a + 8; v < b - 8; v += step) out.push(v);
    return out.sort((m, n) => m - n).filter((v, i, arr) => i === 0 || v - arr[i - 1] > 0.05);
  };
  const us = line(0, L, 3), ys = line(B, T, 1.6, [49, 50, 51, 52, 53, 77.6, 78.4, 79.2, 79.7, 80.2, 80.8]);
  const pos = [];
  const RR = 1.3;
  for (let j = 0; j < ys.length; j++) for (let i = 0; i < us.length; i++) {
    let u = us[i], y = ys[j];
    const low = y < (B + T) / 2, front = u < L / 2;
    const R = low ? (front ? 6 : 7) : 1.2;
    const cu = front ? R : L - R, cy = low ? B + R : T - R;
    const inCorner = (front ? u < cu : u > cu) && (low ? y < cy : y > cy);
    let d = Math.min(u, L - u, y - B, T - y);
    if (inCorner) {
      const l = Math.hypot(u - cu, y - cy);
      if (l > R) { u = cu + ((u - cu) / l) * R; y = cy + ((y - cy) / l) * R; }
      d = R - Math.min(R, l);
    }
    const roll = d < RR ? RR - Math.sqrt(Math.max(0, RR * RR - (RR - d) * (RR - d))) : 0;
    const x = (y <= 79.2 ? lo(y) : hi(y)) - 0.9 * ((u - 48) / 48) ** 2 - roll;
    pos.push(x, y, u);
  }
  const idx = [];
  const nu = us.length;
  for (let j = 0; j < ys.length - 1; j++) for (let i = 0; i < nu - 1; i++) {
    const a = j * nu + i, b = a + 1, c = a + nu, d = c + 1;
    idx.push(a, c, b, b, c, d); // faces +x
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

/* ─────────────────────────────────────────── the door */

export function buildPortiere() {
  const group = new THREE.Group();
  group.name = "portiere";
  const A = {};
  const X = textures();

  // what fades with what (opacity lists) and the X-ray twins
  const L = { card: [], keep: [], sheet: [], inner: [], skin: [] };
  const TW = { card: [], inner: [], skin: [] };
  // who casts a shadow while solid: under the X-ray (or once the card is going) they cast none, the regulator stays in the light
  const CAST = { card: [], inner: [], skin: [] };
  const GL = {
    card: glass(BRAND.ink, { base: 0.006, rim: 0.55, power: 2.0, edge: 0.8, spec: 0.3, through: 0.25 }),
    inner: glass(BRAND.ink, { base: 0.004, rim: 0.26, power: 2.4, edge: 0.45, spec: 0.2, through: 0.25 }),
    skin: glass(BRAND.ink, { base: 0.004, rim: 0.3, power: 2.4, edge: 0.5, spec: 0.35, through: 0.25 }),
  };
  const put = (parent, geo, mat, list, o = {}) => {
    const m = new THREE.Mesh(geo, mat);
    if (o.pos) m.position.set(...o.pos);
    if (o.rot) m.rotation.set(...o.rot);
    m.castShadow = o.shadow !== false && !mat.transparent;
    m.receiveShadow = o.recv !== false;
    parent.add(m);
    if (m.castShadow) for (const k of ["card", "inner", "skin"]) if (list === L[k] || (k === "card" && list === L.sheet)) CAST[k].push(m);
    if (list && !list.includes(mat)) list.push(mat);
    if (o.edges) {
      const e = edgesOf(geo, { color: o.edges.color ?? BRAND.ink, width: 1.8, opacity: o.edges.opacity ?? 0.3, threshold: o.edges.threshold ?? 30 });
      m.add(e);
      if (list) list.push(e.material);
    }
    if (o.ghost) {
      const g = new THREE.Mesh(geo, GL[o.ghost]);
      g.position.copy(m.position);
      g.rotation.copy(m.rotation);
      parent.add(g);
      TW[o.ghost].push(g);
    }
    return m;
  };

  /* ── materials: each fading piece has its own ── */
  const M = {
    paint: street(solid(0xd9d3c6, { rough: 0.32, coat: 1, coatRough: 0.06, env: 1, double: true }), true),
    framePaint: street(solid(0xd9d3c6, { rough: 0.34, coat: 1, coatRough: 0.07, env: 0.9 }), true),
    handleOut: street(solid(0xd9d3c6, { rough: 0.3, coat: 1, coatRough: 0.06, env: 1 }), true),
    mirrorPaint: street(solid(0xd9d3c6, { rough: 0.3, coat: 1, coatRough: 0.06, env: 1 }), true),
    satinBlack: street(solid(0x121314, { rough: 0.45, coat: 0.4, coatRough: 0.3, env: 0.6 }), true),
    mirrorGlass: street(solid(0x1a1d20, { rough: 0.04, metal: 0.5, env: 1.4 }), false),
    finisher: street(solid(0xa9a7a1, { rough: 0.3, metal: 0.45, env: 1.1 }), true),
    rubber: solid(0x161616, { rough: 0.6, env: 0.5 }),
    beltRubber: solid(0x141414, { rough: 0.7, env: 0.4 }),
    frost: trim(0xf3f0ea, { rough: 0.5, env: 0.6, opacity: 0.95, out: true }), // + a faint glow of its own: frost scatters, it never reads dark
    // the inner panel and what is behind it
    panel: lit(solid(0xafb1b0, { rough: 0.5, coat: 0.35, coatRough: 0.35, env: 0.45 }), "cabin"),
    pad: trim(0x2e2c29, { rough: 0.92, env: 0.2, bump: X.grain, bumpScale: 0.02, out: true }),
    beam: lit(solid(0x77736d, { rough: 0.42, metal: 0.35, env: 0.6 }), "env"), // lit(): the wheel arch cuts it (slot 1)
    clips: lit(solid(0x0b0b0b, { rough: 0.9 }), "env"),
    cone: solid(0x1e1e1f, { rough: 0.8, env: 0.3, double: true }),
    basket: solid(0x5a5856, { rough: 0.45, metal: 0.4, env: 0.6 }),
    // the film
    film: trim(0xe4e6e2, { rough: 0.62, env: 0.5, opacity: 0.72, bump: X.wrinkle, bumpScale: 0.8, double: true }),
    butyl: lit(solid(0x0e0e0e, { rough: 0.85 }), "env"),
    // the door card: a light grey shell (clear on the dark cabin), a charcoal cloth insert and armrest, a dark sill
    card: trim(0x857f75, { rough: 0.74, env: 0.35, bump: X.grain, bumpScale: 0.016 }),
    sill: trim(0x3a3836, { rough: 0.6, env: 0.45, bump: X.grain, bumpScale: 0.01 }),
    cloth: trim(0x45423e, { rough: 0.96, env: 0.15, map: X.heather, bump: X.weave, bumpScale: 0.03 }),
    hide: trim(0x4a4640, { rough: 0.62, env: 0.4, bump: X.hide, bumpScale: 0.012 }),
    piano: street(solid(0x0e0f10, { rough: 0.15, coat: 1, coatRough: 0.05, env: 0.7 }), "cabin"),
    chrome: street(solid(0xcdcac4, { rough: 0.2, metal: 0.5, env: 1.3 }), "cabin"),
    cup: lit(solid(0x161515, { rough: 0.85, env: 0.2 }), "cabin"),
    grille: trim(0x2c2b2a, { rough: 0.7, env: 0.3, map: X.perf, bump: X.perf, bumpScale: 0.008 }),
    // the switch pack (stays solid under the X-ray)
    bezel: street(solid(0x0f1011, { rough: 0.16, coat: 1, coatRough: 0.05, env: 0.7 }), "cabin"),
    well: solid(0x070707, { rough: 0.9 }),
    rocker: lit(solid(0x2a2a2b, { rough: 0.42, env: 0.6 }), "cabin"),
  };
  for (const m of Object.values(M)) m.userData.finish = false; // paint, rubber, plastic, cloth: never the machined grain
  const iconMat = new THREE.MeshStandardMaterial({ color: 0x9a958c, map: X.icon, roughness: 0.5, transparent: true, emissive: VEILLE, emissiveMap: X.icon, emissiveIntensity: 0, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  iconMat.userData.base = 1; iconMat.userData.transparent = true; iconMat.userData.depthWrite = true; iconMat.userData.finish = false;
  const ringMat = new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false });

  /* ── THE SKIN (outside, below the belt) ── */
  const skinG = new THREE.Group();
  group.add(skinG);
  put(skinG, skinGeometry(), M.paint, L.skin, { ghost: "skin" });
  // the outside handle near the rear edge, in its darker scuff cup
  put(skinG, box(2.4, 3.0, 16, 1.1), M.handleOut, L.skin, { pos: [89.9, 83.6, 80] });
  put(skinG, box(0.2, 5.2, 15.4, 0.09), M.satinBlack, L.skin, { pos: [88.95, 83.6, 80], shadow: false });
  // inside the skin: the anti-drum pad, the intrusion beam and its brackets (the regulator's dark ground)
  put(skinG, slabUY(rrect(34, 54, 60, 78, 5), 86.3, 0.35, { bevel: 0.1 }), M.pad, L.skin); // a patch (passe 3): round it, the skin's painted inside
  {
    const a = new THREE.Vector3(85.2, 49, 4), b = new THREE.Vector3(85.2, 57, 92);
    const dir = b.clone().sub(a);
    const beam = put(skinG, cyl(1.5, dir.length(), 0.3, 24), M.beam, L.skin);
    beam.position.copy(a).add(b).multiplyScalar(0.5);
    beam.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
    put(skinG, box(3, 7, 5, 0.4), M.beam, L.skin, { pos: [84.6, 49, 4.5] });
    put(skinG, box(3, 7, 5, 0.4), M.beam, L.skin, { pos: [84.6, 57, 91.5] });
  }

  /* ── THE FRAME, THE SEALS, THE BELT (always solid) ── */
  const frameG = new THREE.Group();
  group.add(frameG);
  // the opening's edge: from below the belt at the rear, up the slanted post, along the top, down the front post
  const OPEN = chamfer([[93.55, 92.3], [92, 96], [76, 134], [4, 134], [4, 96], [4, 92]], 4.5, 6);
  // the sash around the channel (b 0 the opening's edge, + outward); its cabin face is wide and flat (a −2.8)
  const SASH = roundLoop([[-2.8, 5.2], [-2.8, 0.9], [-2.2, 0.3], [-1.85, 0.3], [-1.85, 3.0], [1.85, 3.0], [1.85, 0.3], [2.2, 0.3], [2.5, 0.8], [2.5, 5.2]], 0.22, 2);
  put(frameG, sweep(OPEN, SASH, { crease: 40 }), M.framePaint, null, { shadow: false, recv: false, edges: { color: 0x1d2226, opacity: 0.35, threshold: 35 } });
  // THE RUN CHANNEL: black EPDM, a slot for the glass and two lips that grip it (b −0.95: what closes on a finger)
  const CHANNEL = [[-1.7, 2.8], [-1.7, 0.2], [-1.25, -0.9], [-0.9, -0.95], [-0.45, 0.0], [-0.3, 1.6], [0.3, 1.6], [0.45, 0.0], [0.9, -0.95], [1.25, -0.9], [1.7, 0.2], [1.7, 2.8]];
  put(frameG, sweep(OPEN, roundLoop(CHANNEL, 0.12, 2), { crease: 55 }), M.rubber, null, { shadow: false, recv: false });
  // the body-side bulb seal on the sash's cabin edge
  put(frameG, sweep(OPEN, circle(-2.1, 6.0, 0.95, 12), { crease: 80 }), M.rubber, null, { shadow: false, recv: false });
  // frost on the top channel (the « repos »): a patchy coat over the lips
  const FROSTC = roundLoop([[-1.95, 0.5], [-1.45, -1.12], [-0.75, -1.12], [-0.32, -0.12], [0.32, -0.12], [0.75, -1.12], [1.45, -1.12], [1.95, 0.5], [1.95, 1.4], [-1.95, 1.4]], 0.15, 2);
  M.frost.alphaMap = X.frost;
  M.frost.emissive = new THREE.Color(0xe9e4d8);
  M.frost.emissiveIntensity = 0.85;
  M.frost.bumpMap = X.rime;
  M.frost.bumpScale = 0.01;
  M.frost.transparent = true;
  M.frost.depthWrite = false;
  M.frost.userData.transparent = true;
  const frostMesh = put(frameG, sweep([[73, 134], [7, 134]], FROSTC, { crease: 55 }), M.frost, null, { shadow: false, recv: false });
  // the belt: the inner strip (felt lip on the glass), the outer strip and its finisher over the skin
  put(frameG, slabXY(roundLoop([[76.6, 94.5], [76.6, 97.1], [77.6, 97.45], [78.6, 97.0], [79.25, 96.2], [78.9, 95.6], [78.0, 95.9], [77.6, 94.5]], 0.15, 2), 3, 93, { bevel: 0.25 }), M.beltRubber, null);
  put(frameG, slabXY(roundLoop([[79.75, 96.2], [80.4, 95.5], [81.0, 95.6], [81.0, 97.2], [80.3, 97.0]], 0.12, 2), 3, 93, { bevel: 0.2 }), M.beltRubber, null);
  put(frameG, slabXY(roundLoop([[80.8, 95.3], [80.8, 97.3], [82.0, 97.65], [88.4, 97.15], [88.9, 96.3], [88.3, 95.2]], 0.3, 3), 2.5, 93.5, { bevel: 0.35 }), M.finisher, null);
  // the mirror (front door only): its black sail on the frame's corner, the arm, the housing, its glass
  const mirror = new THREE.Group();
  frameG.add(mirror);
  put(mirror, slabUY(roundLoop([[0.4, 96.4], [12, 96.4], [1.6, 107]], 0.6, 2), 87.2, 2.0, { bevel: 0.3 }), M.satinBlack, null);
  put(mirror, box(7, 3.4, 6, 1.2), M.satinBlack, null, { pos: [92.5, 100.5, 4] });
  put(mirror, box(13, 11.5, 21, 4.2), M.mirrorPaint, null, { pos: [101.5, 104.5, 0.5] });
  put(mirror, box(10.6, 8.6, 0.5, 1.5), M.mirrorGlass, null, { pos: [101.8, 104.5, 11.0], shadow: false });

  // the rear door's edge round the wheel arch (slot 1 only): a dark band closing the door from the inner panel to the skin
  const archBand = put(skinG, sweep(Array.from({ length: 25 }, (_, i) => {
    const th = (103 + (72 * i) / 24) * DEG;
    return [ARCH.z - SLOT[1] + ARCH.r * Math.cos(th), ARCH.y + ARCH.r * Math.sin(th)];
  }), rrect(0, 0, 15, 0.6, 0.2, 2), { x: 73.5, crease: 60 }), M.rubber, null, { shadow: false });

  /* ── THE INNER PANEL: sheet metal, three pressed access holes, the speaker, the clip holes ── */
  const innerG = new THREE.Group();
  group.add(innerG);
  // ONE big service opening (retouche 13/12: the three holes hid the regulator at the principle and the climax): rails A and
  // B (u 26, 70), the cable's diagonal, the drive. A tongue of the panel rises under the drive (u 40 → 66, up to y 52: the
  // drive is bolted on it), a strap crosses the opening under the ECU (it is bolted on it).
  const HOLE = roundLoop([[18.5, 40.5], [40, 40.5], [40, 52], [66, 52], [66, 40.5], [77.5, 40.5], [77.5, 92.5], [18.5, 92.5]], 3, 3);
  const SPK = { u: CARD.speaker.u, y: CARD.speaker.y };
  const panelShape = shapeOf(rrect(1.5, 37.5, 94.5, 94.5, 5), [HOLE, circle(10, 52, 1.5, 20), circle(88, 41, 1.2, 20)]);
  const panelT = put(innerG, slabUY(panelShape, DOOR.inner, 0.8, { bevel: 0.2 }), M.panel, L.inner, { ghost: "inner", edges: { color: 0x1d2226, opacity: 0.45 } });
  // the pressed flange round the opening, and the ECU's strap
  const HOLE_OUT = roundLoop([[17.1, 39.1], [41.4, 39.1], [41.4, 50.6], [64.6, 50.6], [64.6, 39.1], [78.9, 39.1], [78.9, 93.9], [17.1, 93.9]], 4.4, 3);
  const flangeT = put(innerG, slabUY(shapeOf(HOLE_OUT, [HOLE]), DOOR.inner - 0.45, 0.5, { bevel: 0.2 }), M.panel, L.inner);
  // retouche brouillon (13/12): during the éclaté (explode > 0) the panel has NO tongue under the drive — seen from the
  // éclaté's low camera, the tongue (u 40 → 66, y ≤ 52) stood at the frame's foot as a dark rounded box. Same panel, same
  // flange, the opening square at its foot; swapped in update(), never seen in any other shot
  const HOLE_SQ = roundLoop([[18.5, 40.5], [77.5, 40.5], [77.5, 92.5], [18.5, 92.5]], 3, 3);
  const HOLE_SQ_OUT = roundLoop([[17.1, 39.1], [78.9, 39.1], [78.9, 93.9], [17.1, 93.9]], 4.4, 3);
  const panelSq = put(innerG, slabUY(shapeOf(rrect(1.5, 37.5, 94.5, 94.5, 5), [HOLE_SQ, circle(10, 52, 1.5, 20), circle(88, 41, 1.2, 20)]), DOOR.inner, 0.8, { bevel: 0.2 }), M.panel, L.inner, { edges: { color: 0x1d2226, opacity: 0.45 } });
  const flangeSq = put(innerG, slabUY(shapeOf(HOLE_SQ_OUT, [HOLE_SQ]), DOOR.inner - 0.45, 0.5, { bevel: 0.2 }), M.panel, L.inner);
  panelSq.visible = flangeSq.visible = false;
  put(innerG, slabUY(rrect(57.2, 70.2, 81, 77.8, 1.2), DOOR.inner - 0.9, 0.9, { bevel: 0.2 }), M.beam, L.inner, { edges: { color: 0x1d2226, opacity: 0.4 } }); // galvanised steel (passe 3): never a blank cream label once the ECU has left it
  // the tub's walls (front, rear, bottom) out to the skin
  put(innerG, box(13.2, 57, 0.8, 0.2), M.panel, L.inner, { pos: [79.7, 66, 1.9] });
  put(innerG, box(13.2, 57, 0.8, 0.2), M.panel, L.inner, { pos: [79.7, 66, 94.1] });
  put(innerG, box(11.0, 0.8, 92, 0.2), M.panel, L.inner, { pos: [78.6, 37.9, 48] });
  // the clip holes round the edge (the card's clips go in there)
  {
    const geos = [[6, 45], [6, 70], [6, 88], [30, 38.6], [60, 38.6], [89.5, 47], [90, 70], [90, 89], [40, 93.6], [72, 93.6]].map(([u, y]) => new THREE.BoxGeometry(0.2, 1.6, 1.1).translate(DOOR.inner - 0.06, y, u));
    const merged = geos.reduce((acc, g) => { acc.push(g); return acc; }, []);
    put(innerG, mergeBoxes(merged), M.clips, L.inner, { shadow: false });
  }

  /* ── THE MOISTURE FILM: milky polythene on a butyl bead, cut round the ECU ── */
  const SP = [71.2, 90, 48];
  const sheetPivot = new THREE.Group();
  sheetPivot.position.set(...SP);
  group.add(sheetPivot);
  const sheetG = new THREE.Group();
  sheetG.position.set(-SP[0], -SP[1], -SP[2]);
  sheetPivot.add(sheetG);
  const FILM = rrect(8, 43, 89, 91, 4);
  put(sheetG, slabUY(shapeOf(FILM, [rrect(56.5, 69.8, 67.6, 78.2, 1.5)]), 71.15, 0.1, { bevel: 0.02, round: 1 }), M.film, L.sheet, { shadow: false });
  {
    const pts = FILM.map(([u, y]) => new THREE.Vector3(72.25, y, u));
    const bead = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), 160, 0.5, 8, true);
    put(sheetG, bead, M.butyl, L.sheet);
  }

  /* ── THE DOOR CARD ── */
  const CP = [70, 96, 48]; // the card swings on its top edge (it hangs on the belt when fitted)
  const cardPivot = new THREE.Group();
  cardPivot.position.set(...CP);
  group.add(cardPivot);
  const cardG = new THREE.Group();
  cardG.position.set(-CP[0], -CP[1], -CP[2]);
  cardPivot.add(cardG);
  const F = CARD.face; // 68
  // the shell
  put(cardG, slabUY(rrect(1.2, 37.2, 95, 94.6, 4), F, 2.5, { bevel: 0.8, round: 3 }), M.card, L.card, { ghost: "card", edges: { color: 0x1d2226, opacity: 0.32 } });
  // the sill cap at the belt, sloping to the inner belt strip
  put(cardG, slabXY(roundLoop([[67.6, 91.0], [67.3, 94.8], [68.3, 96.7], [70.5, 97.3], [76.5, 96.7], [76.6, 95.6], [72.5, 93.6], [70.6, 91.0]], 0.8, 3), 1, 95, { bevel: 0.6, round: 3 }), M.sill, L.card, { ghost: "card", edges: { opacity: 0.3 } });
  // the cloth insert (above the armrest, behind the handle)
  put(cardG, slabUY(rrect(22, 80.5, 90, 91.2, 3), F - 0.7, 0.9, { bevel: 0.35, round: 3 }), M.cloth, L.card, { ghost: "card", edges: { opacity: 0.22 } });
  // the armrest in leatherette, its top flat at y 70, its front end round
  const ARM = roundLoop([[26, 63.5], [26.6, 70], [80, 70], [80.8, 63.5], [72, 60], [36, 60.2], [28.6, 61.6]], 2.3, 3);
  put(cardG, slabUY(ARM, CARD.armrest.x[0], CARD.armrest.x[1] - CARD.armrest.x[0] + 0.4, { bevel: 1.4, round: 3 }), M.hide, L.card, { ghost: "card", edges: { opacity: 0.25 } });
  {
    const stitch = fatLine([[59.3, 69.6, 38], [59.3, 69.6, 79]], { color: 0x9a9388, width: 1.8, dashed: true, dashSize: 0.32, gapSize: 0.22, opacity: 0.8 });
    cardG.add(stitch);
    L.card.push(stitch.material);
  }
  // the pull cup above the armrest's back
  put(cardG, slabUY(shapeOf(rrect(55, 70.4, 77, 80.2, 3), [rrect(57, 72, 75, 78.6, 2)]), F - 1.45, 1.5, { bevel: 0.45, round: 3 }), M.card, L.card, { edges: { color: 0x1d2226, opacity: 0.3 } });
  put(cardG, slabUY(rrect(57, 72, 75, 78.6, 2), F - 0.08, 0.1, { bevel: 0.02, round: 1 }), M.cup, L.card, { shadow: false });
  // the speaker on the card's back (it leaves with the card: the panel's opening stays clear), facing the cabin
  {
    const spk = new THREE.Group();
    spk.position.set(F + 4.7, SPK.y, SPK.u);
    spk.rotation.z = Math.PI / 2; // the lathe's +y looks into the cabin (−x)
    cardG.add(spk);
    put(spk, lathe([[7.3, 0.25], [8.8, 0.25], [8.8, -0.25], [7.3, -0.25]], 48, { bevel: 0.08 }), M.basket, L.card);
    put(spk, lathe([[0.01, -0.2], [2.1, -0.25], [6.6, -2.0], [7.3, -1.9], [7.5, -0.1]], 48), M.cone, L.card);
    put(spk, lathe([[0.01, 0.55], [1.2, 0.35], [2.2, -0.25]], 32), M.cone, L.card);
  }
  // the speaker grille and its ring
  put(cardG, slabUY(circle(SPK.u, SPK.y, 7.4), F - 0.7, 0.75, { bevel: 0.25 }), M.grille, L.card);
  put(cardG, slabUY(shapeOf(circle(SPK.u, SPK.y, 8.4), [circle(SPK.u, SPK.y, 7.35)]), F - 1.05, 1.1, { bevel: 0.35 }), M.piano, L.card, { edges: { opacity: 0.25 } });
  // the door pocket: an L-shaped wall run along u, its two ends
  put(cardG, slabXY(roundLoop([[67.0, 37.6], [61.2, 37.6], [60.3, 38.6], [60.1, 50.6], [61.6, 51.4], [62.0, 50.2], [62.1, 40.0], [67.0, 40.0]], 0.5, 2), 32, 90, { bevel: 0.45, round: 3 }), M.card, L.card, { ghost: "card", edges: { color: 0x1d2226, opacity: 0.3 } });
  for (const u0 of [32, 88.7]) put(cardG, slabXY(roundLoop([[67, 39.5], [61.5, 39.5], [61.6, 50.8], [67, 53.5]], 0.6, 2), u0, u0 + 1.3, { bevel: 0.3 }), M.card, L.card);
  // the inner handle: its piano-black recess and the chrome lever
  const handleG = new THREE.Group();
  cardG.add(handleG);
  put(handleG, slabUY(rrect(6.5, 83.2, 21.5, 88.8, 2.2), F - 1.0, 1.1, { bevel: 0.4, round: 3 }), M.piano, L.card, { edges: { opacity: 0.3 } });
  put(handleG, box(1.3, 1.9, 10.5, 0.6), M.chrome, L.card, { pos: [CARD.handle.x - 0.9, CARD.handle.y, CARD.handle.u + 0.5], rot: [0, 0, 0] });
  A.handle = new THREE.Object3D();
  A.handle.position.set(CARD.handle.x - 1.5, CARD.handle.y, CARD.handle.u);
  handleG.add(A.handle);
  // THE SWITCH PACK in the armrest's front end
  const switchPack = new THREE.Group();
  cardG.add(switchPack);
  const WELL = rrect(30.7, 60.75, 35.3, 63.25, 0.5);
  put(switchPack, slabTop(shapeOf(rrect(29, 59.6, 37.6, 64.6, 1.2), [WELL]), 69.95, 0.6, { bevel: 0.18 }), M.bezel, L.keep, { edges: { opacity: 0.35 } });
  put(switchPack, slabTop(WELL, 69.9, 0.15, { bevel: 0.02, round: 1 }), M.well, L.keep, { shadow: false });
  const ring = put(switchPack, slabTop(shapeOf(rrect(30.5, 60.55, 35.5, 63.45, 0.6), [rrect(30.72, 60.77, 35.28, 63.23, 0.5)]), 70.5, 0.07, { bevel: 0.01, round: 1 }), ringMat, null, { shadow: false });
  ring.renderOrder = 4;
  const rocker = new THREE.Group();
  rocker.position.set(SWITCH.x, 70.55, SWITCH.u);
  switchPack.add(rocker);
  put(rocker, box(SWITCH.size[2], 1.5, SWITCH.size[0], 0.35), M.rocker, L.keep, { pos: [0, 0.37, 0], edges: { opacity: 0.3 } });
  put(rocker, box(SWITCH.size[2], 0.55, 0.7, 0.22), M.rocker, L.keep, { pos: [0, 1.22, -1.75] }); // the pull lip (front)
  put(rocker, new THREE.PlaneGeometry(1.5, 1.5), iconMat, L.keep, { pos: [0, 1.125, 0.55], rot: [-Math.PI / 2, 0, Math.PI / 2], shadow: false });
  A.switch = new THREE.Object3D();
  A.switch.position.set(SWITCH.x, SWITCH.y + 0.6, SWITCH.u);
  switchPack.add(A.switch);
  A.armrest = new THREE.Object3D();
  A.armrest.position.set(63, CARD.armrest.top, 52);
  cardG.add(A.armrest);
  A.card = new THREE.Object3D();
  A.card.position.set(F, 66, 48);
  cardG.add(A.card);
  A.frameTop = new THREE.Object3D();
  A.frameTop.position.set(glassX(DOOR.top), DOOR.top, 45);
  group.add(A.frameTop);

  // ONE X-ray shell for the card, the inner panel and the skin: only the surface nearest the eye lights up
  asShell([...TW.card, ...TW.inner, ...TW.skin], 20);

  const fade = (mats, a) => {
    for (const m of mats) {
      const op = m.userData.base * a;
      if (m.opacity === op) continue;
      m.opacity = op;
      const tr = m.userData.transparent || a < 0.999;
      if (m.transparent !== tr) { m.transparent = tr; m.needsUpdate = true; }
      m.depthWrite = m.userData.depthWrite && a > 0.55;
    }
  };
  const showTwins = (list, mat, a) => {
    mat.uniforms.uAmount.value = a;
    for (const t of list) t.visible = a > 0.003;
  };

  return {
    group, A,
    update(p, time, px) {
      mirror.visible = p.slot < 0.5; // the mirror stands on the front door only
      archBand.visible = p.slot >= 0.5; // the wheel arch: rear door only
      SUNU.uSun.value = 1.1 * clamp01(p.sun);
      // the autopsy's light (passe 3/3, out of the brown): a cool daylight from the windows ahead and above (the rake), the
      // cabin's warm bounce turning neutral as the cabin dims; the low sun stays warm, behind (the frame, the rim). On
      // « ouvre » the bare door behind the drive sinks by a third (the hero, lit by the stage's key, stands out of it)
      const au = smooth(0.98, 0.5, p.cabin);
      FILLU.uRake.value = 2.4 * au * clamp01(p.sun) * (1 - 0.35 * smooth(0, 0.2, p.explode));
      FILLU.uFill.value = 1.8 * (1 - 0.6 * smooth(0, 0.3, p.explode));
      { const sq = p.explode > 0; panelSq.visible = flangeSq.visible = sq; panelT.visible = flangeT.visible = !sq; } // retouche brouillon: no tongue in the éclaté
      FILLU.uFillCol.value.setRGB(mix(1.0, 0.86, au), mix(0.88, 0.9, au), mix(0.76, 0.95, au));
      // « on l'ouvre »: the card leaves into the cabin, its bottom swinging out first; the pack and the handle lift off it
      // (retouche 13/12, passe 3) the way a fitter takes it off — its bottom unclipped, then lifted off the belt — but quick:
      // it is OUT OF THE FRAME, toward the camera and up, 0.3 s after « ouvre » (FLY.e of `explode`), solid all the way,
      // never a ghost; the film follows it 0.05 s later. Out of the frame, it is gone (hidden).
      const ca = flight(p.explode, 0), sa = flight(p.explode, FLY.lag);
      cardPivot.position.set(CP[0] + FLY.dx * ca, CP[1] + FLY.dy * ca * ca, CP[2] + FLY.du * ca);
      cardPivot.rotation.z = -0.45 * Math.min(1, 3 * ca);
      switchPack.position.set(0, 0, 0);
      handleG.position.set(0, 0, 0);
      sheetPivot.position.set(SP[0] + FLY.dx * sa, SP[1] + FLY.dy * sa * sa, SP[2] + FLY.du * sa);
      sheetPivot.rotation.z = -0.5 * Math.min(1, 3 * sa);
      // the X-ray and the card's going
      const xr = clamp01(p.xray), cd = clamp01(p.card);
      // the X-ray is a crossfade, 0.3 → 0.5: a half-transparent card is mud (planche p4); below 0.3 the door stays solid
      const sol = 1 - smooth(0.3, 0.5, xr), gl = smooth(0.28, 0.5, xr);
      // « on l'ouvre »: once off the door, the card and the film dissolve in flight (retouche 13/12): never a blank slab
      // over the mechanism, never a slab leaving the frame empty
      const fly = ca < 0.999 ? 1 : 0, flyS = sa < 0.999 ? 1 : 0;
      fade(L.card, cd * sol * fly);
      fade(L.keep, cd * fly);
      fade(L.sheet, cd * sol * flyS);
      fade(L.inner, sol);
      fade(L.skin, sol);
      showTwins(TW.card, GL.card, cd * fly * gl);
      showTwins(TW.inner, GL.inner, gl);
      showTwins(TW.skin, GL.skin, gl);
      cardPivot.visible = cd * fly > 0.004;
      // no shadow from what is turning to glass or going: the regulator inside stays lit
      const castCard = cd * sol * fly > 0.95, castSolid = sol > 0.95;
      for (const m of CAST.card) m.castShadow = castCard;
      for (const m of CAST.inner) m.castShadow = castSolid;
      for (const m of CAST.skin) m.castShadow = castSolid;
      sheetPivot.visible = cd * sol * flyS > 0.004;
      // the switch
      rocker.rotation.x = PULL * TILT * clamp01(p.press);
      const lit = clamp01(p.litSwitch);
      ring.visible = lit > 0.01;
      ringMat.color.copy(VEILLE).multiplyScalar(2.2 * lit);
      iconMat.emissiveIntensity = 2.4 * lit;
      // the frost
      const fr = clamp01(p.frost);
      M.frost.opacity = 0.95 * fr;
      frostMesh.visible = fr > 0.004;
    },
  };
}

/** Several boxes as one geometry (non-indexed, positions and normals only). */
function mergeBoxes(geos) {
  const parts = geos.map((g) => g.toNonIndexed());
  const n = parts.reduce((s, g) => s + g.attributes.position.count, 0);
  const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3);
  let o = 0;
  for (const g of parts) {
    pos.set(g.attributes.position.array, o * 3);
    nor.set(g.attributes.normal.array, o * 3);
    o += g.attributes.position.count;
  }
  const out = new THREE.BufferGeometry();
  out.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  out.setAttribute("normal", new THREE.BufferAttribute(nor, 3));
  return out;
}
