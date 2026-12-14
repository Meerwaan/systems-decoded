// DOSSIER 075 — THE PLACE: a living room on an autumn evening. Oak parquet, white skirting, the back wall painted warm greige, the
// french window in the left wall and its LOW SUN raking in (along the back wall to the socket, a band on the parquet), the floor
// lamp lit, the sofa; and THE VACUUM CLEANER (canister), solid and painted, running on the parquet, its cord to the socket; inside
// it, in X-ray only for the « repos » (`see`), its universal motor and the copper field coils. docs/075-decors.md « salon.js »;
// journal docs/journal/075-salon.md.
//
//   buildSalon({ vacuum = true }) → { group, A, update(P, time, px), env }
//   group   plan.js coordinates; world.js adds it to the scene
//   A       window, sunWall (the patch round the socket), lamp, sofa, vac (the body's centre), motor, coil, pedal, vacRear (where
//           the cord leaves the vacuum), brush, cordMid (the floor cord's middle)
//   P       room sun lamp run see coil pedal flow half mood   (world.js FIRST says what each does; `half`: the wall is taken away
//           inside SECTION.box — prise.js draws the cut wall there; `mood`: unused)
//   env     the living room as an HDR panorama (the french window bright, the lamp, the warm half-light): what every glossy
//           surface of the scene mirrors (the vacuum's lacquer, the varnish of the parquet, the socket's polycarbonate)
//
// THE LIGHT (idiom of 069/buanderie.js). The sun is a real light that has a place: a warm spot standing far outside along
// SUN.dir, that enters ONLY through the french window — unseen screens (`sunOnly`) pierced at the window's size, and the frame,
// the leaves and their glazing bars cast their shadow in the patch. It rakes the back wall from the corner to past the socket and
// lies in a band on the parquet; the vacuum's rear and the socket's left flank catch it. The studio key lights the solids fully
// (the vacuum's lacquer, the sofa, the lamp); on the room's surfaces a `uKey` turns it down (the room in its half-light: the sun
// and the lamp are what shine), and the walls darken toward the ceiling (`uTop`): the top of the frame stays dark under the header.
// The side walls and the ceiling are planes facing in (seen from outside they vanish) and cast nothing.
import * as THREE from "three";
import { mergeVertices } from "three/addons/utils/BufferGeometryUtils.js";
import { BRAND } from "@kit/brand.js";
import { solid, glow, glass, asShell, setGlow, anchor, box, cyl, lathe, plate, makePart, addMesh, setPartOpacity, fatLine } from "@kit/build3d.js";
import { makeMotes } from "@kit/atmo.js";
import { rng } from "@kit/rng.js";
import { ROOM, PLINTHE, WINDOW, SUN, LAMP, SOFA, VAC, CORD, SECTION, FLOOR, SOCKET, PLUG } from "./plan.js";
import { dressSalon } from "./habillage.js"; // the living room's life (decorator)

const clamp01 = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);
const smooth = (a, b, x) => {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};

const W0 = ROOM.x0, W1 = ROOM.x1, H = ROOM.ceiling, ZF = ROOM.zFront, FAR = 900;
const WZ0 = WINDOW.z[0], WZ1 = WINDOW.z[1], WY0 = WINDOW.sill, WY1 = WINDOW.sill + WINDOW.h, WZC = (WZ0 + WZ1) / 2;
const REV = 20; // the left wall's thickness: the window's reveal
const LAMP_Z = Math.max(LAMP.at[2], LAMP.shade.r[1] + 6); // the shade (Ø 40) clear of the wall (journal: plan.js LAMP z 16 → 26)
const BULB = [LAMP.at[0], LAMP.h - 4, LAMP_Z];

const SUN_DIR = new THREE.Vector3(...SUN.dir).normalize();
const SUN_K = 3.4; // the sun's strength (decay 0: irradiance = SUN_K × cos of incidence)
const SKY_K = 1.6; // the evening sky through the glass (≤ 2: it is a light, not a neon)
const LAMP_K = 70; // the lamp's two cones (decay 1.2)
const KEY_DIR = new THREE.Vector3(-30, 52, 38).normalize(); // kit/lib/stage.js: where the studio key stands

/* ─────────────────────────────────────────── the sun's screens (069) */

const SUN_DEPTH = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking });
/** A mesh that only the sun's shadow sees: invisible to the camera, a caster for `spot` and for no other light. */
function sunOnly(m, spot) {
  m.material = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false, side: THREE.DoubleSide });
  m.castShadow = true;
  m.receiveShadow = false;
  m.customDepthMaterial = SUN_DEPTH;
  m.onBeforeShadow = (renderer, object, camera, shadowCamera, geometry, depthMaterial) => {
    const on = shadowCamera === spot.shadow.camera;
    depthMaterial.colorWrite = on;
    depthMaterial.depthWrite = on;
  };
  return m;
}

/* ─────────────────────────────────────────── textures (seeded canvases) */

function canvasTex(w, h, draw, srgb = true) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  draw(c.getContext("2d"), w, h);
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 8;
  return t;
}
/** Soft blots that wrap around the tile (no seam). */
function blots(g, W, Hh, r, n, [rmin, rmax], [amin, amax], light, dark) {
  for (let i = 0; i < n; i++) {
    const x = r() * W, y = r() * Hh, rad = rmin + r() * (rmax - rmin), a = amin + r() * (amax - amin);
    const col = r() < 0.5 ? light : dark;
    for (const dx of [-W, 0, W]) for (const dy of [-Hh, 0, Hh]) {
      const cx = x + dx, cy = y + dy;
      if (cx + rad < 0 || cx - rad > W || cy + rad < 0 || cy - rad > Hh) continue;
      const gr = g.createRadialGradient(cx, cy, 0, cx, cy, rad);
      gr.addColorStop(0, `rgba(${col},${a})`);
      gr.addColorStop(1, `rgba(${col},0)`);
      g.fillStyle = gr;
      g.fillRect(cx - rad, cy - rad, 2 * rad, 2 * rad);
    }
  }
}
/** The oak's figure, grey around 128: long wavy streaks along u (periodic across the tile), pores, the medullary flecks. Each
 *  board of the floor samples its own band of it (a quarter of the height = one board width). */
function oakGrainTex(seed) {
  const r = rng(seed);
  return canvasTex(2048, 1024, (g, W, Hh) => {
    g.fillStyle = "rgb(128,128,128)";
    g.fillRect(0, 0, W, Hh);
    blots(g, W, Hh, r, 90, [60, 260], [0.05, 0.12], "170,170,170", "92,92,92"); // the board's broad cloud
    for (let i = 0; i < 1100; i++) {
      const y0 = r() * Hh, n1 = 1 + Math.floor(r() * 3), n2 = 2 + Math.floor(r() * 5), a1 = 2 + r() * 10, a2 = r() * 3, p1 = r() * 6.28, p2 = r() * 6.28;
      const dark = r() < 0.62, alpha = 0.04 + r() * (dark ? 0.16 : 0.1);
      g.strokeStyle = dark ? `rgba(48,48,48,${alpha})` : `rgba(215,215,215,${alpha})`;
      g.lineWidth = 0.6 + Math.pow(r(), 2) * 3.4;
      for (const dy of [-Hh, 0, Hh]) {
        g.beginPath();
        for (let x = 0; x <= W; x += 16) {
          const y = y0 + dy + a1 * Math.sin((x / W) * n1 * 6.2832 + p1) + a2 * Math.sin((x / W) * n2 * 6.2832 + p2);
          if (x === 0) g.moveTo(x, y);
          else g.lineTo(x, y);
        }
        g.stroke();
      }
    }
    for (let i = 0; i < 9000; i++) { // pores: short dark dashes along the grain
      g.fillStyle = `rgba(40,40,40,${0.06 + r() * 0.12})`;
      g.fillRect(r() * W, r() * Hh, 2 + r() * 5, 1);
    }
    for (let i = 0; i < 1400; i++) { // the oak's silver flecks
      g.fillStyle = `rgba(230,230,230,${0.05 + r() * 0.1})`;
      g.fillRect(r() * W, r() * Hh, 6 + r() * 22, 1 + r() * 1.5);
    }
  }, false);
}
/** The greige paint's colour: the roller's soft blots. */
function paintTex(seed) {
  const r = rng(seed);
  return canvasTex(1024, 1024, (g, W, Hh) => {
    g.fillStyle = "rgb(184,173,158)";
    g.fillRect(0, 0, W, Hh);
    blots(g, W, Hh, r, 420, [30, 150], [0.02, 0.05], "214,205,190", "140,130,116");
  });
}
/** The paint's relief (grey): the roller's stipple — what the raking sun reads. */
function stippleTex(seed) {
  const r = rng(seed);
  return canvasTex(1024, 1024, (g, W, Hh) => {
    g.fillStyle = "rgb(128,128,128)";
    g.fillRect(0, 0, W, Hh);
    blots(g, W, Hh, r, 260, [8, 40], [0.05, 0.12], "190,190,190", "70,70,70");
    for (let i = 0; i < 60000; i++) {
      const v = r() < 0.5 ? 70 : 200;
      g.fillStyle = `rgba(${v},${v},${v},${0.08 + r() * 0.12})`;
      const d = 1 + r() * 2.5;
      g.fillRect(r() * W, r() * Hh, d, d);
    }
  }, false);
}
/** The sofa's fabric: a soft weave. */
function fabricTex(seed) {
  const r = rng(seed);
  return canvasTex(512, 512, (g, W, Hh) => {
    g.fillStyle = "rgb(200,200,200)";
    g.fillRect(0, 0, W, Hh);
    for (let y = 0; y < Hh; y += 4) {
      g.fillStyle = `rgba(120,120,120,${0.12 + r() * 0.1})`;
      g.fillRect(0, y, W, 1.5);
    }
    for (let x = 0; x < W; x += 4) {
      g.fillStyle = `rgba(240,240,240,${0.06 + r() * 0.08})`;
      g.fillRect(x, 0, 1.2, Hh);
    }
    blots(g, W, Hh, r, 60, [20, 90], [0.03, 0.07], "230,230,230", "110,110,110");
  });
}
// the sky plane outside the french window (z-y), and where the sun's disc stands in it, seen from the socket
const SKY = { x: W0 - 70, z: [-120, 330], y: [-30, 330] };
/** The evening beyond the glass: a warm low sky, the sun's glow near the horizon, a dark hedge and treetops (no city). */
function skyTex() {
  const r = rng(752);
  return canvasTex(1024, 1024, (g, W, Hh) => {
    const v = (y) => (1 - (y - SKY.y[0]) / (SKY.y[1] - SKY.y[0])) * Hh; // world y → canvas y
    const u = (z) => ((SKY.z[1] - z) / (SKY.z[1] - SKY.z[0])) * W; // the plane faces +x: its u runs toward −z
    const lin = g.createLinearGradient(0, 0, 0, Hh);
    lin.addColorStop(0, "rgb(96,84,80)");
    lin.addColorStop(0.45, "rgb(196,160,124)");
    lin.addColorStop(0.72, "rgb(255,214,160)");
    lin.addColorStop(1, "rgb(255,226,182)");
    g.fillStyle = lin;
    g.fillRect(0, 0, W, Hh);
    // the sun, low: where a ray from the socket back along SUN.dir meets the plane
    const t = (SKY.x - 0) / -SUN_DIR.x;
    const sy = 20 - SUN_DIR.y * t, sz = 0 - SUN_DIR.z * t;
    const cx = u(sz), cy = v(sy);
    let gr = g.createRadialGradient(cx, cy, 0, cx, cy, W * 0.55);
    gr.addColorStop(0, "rgba(255,236,200,0.9)");
    gr.addColorStop(1, "rgba(255,236,200,0)");
    g.fillStyle = gr;
    g.fillRect(0, 0, W, Hh);
    gr = g.createRadialGradient(cx, cy, 0, cx, cy, W * 0.05);
    gr.addColorStop(0, "rgba(255,255,250,1)");
    gr.addColorStop(0.5, "rgba(255,250,236,0.9)");
    gr.addColorStop(1, "rgba(255,246,226,0)");
    g.fillStyle = gr;
    g.fillRect(0, 0, W, Hh);
    // the hedge and the treetops against the light (warm dark, soft tops)
    g.fillStyle = "rgb(58,44,34)";
    g.beginPath();
    g.moveTo(0, Hh);
    for (let x = 0; x <= W; x += 8) {
      const y = v(50 + 6 * Math.sin(x * 0.02) + 4 * Math.sin(x * 0.051 + 1) + (r() - 0.5) * 3);
      g.lineTo(x, y);
    }
    g.lineTo(W, Hh);
    g.fill();
    // a few soft treetops far off, low against the glow
    for (const [z, y, rx, ry] of [[250, 66, 60, 26], [190, 60, 44, 18], [-40, 70, 70, 30], [30, 58, 40, 14]]) {
      const tr = g.createRadialGradient(u(z), v(y), 0, u(z), v(y), (rx / (SKY.z[1] - SKY.z[0])) * W);
      tr.addColorStop(0, "rgba(64,50,40,0.9)");
      tr.addColorStop(0.75, "rgba(64,50,40,0.75)");
      tr.addColorStop(1, "rgba(64,50,40,0)");
      g.save();
      g.translate(u(z), v(y));
      g.scale(1, ry / rx);
      g.translate(-u(z), -v(y));
      g.fillStyle = tr;
      g.beginPath();
      g.arc(u(z), v(y), (rx / (SKY.z[1] - SKY.z[0])) * W, 0, Math.PI * 2);
      g.fill();
      g.restore();
    }
    // the terrace's stone under the hedge, lit
    const ter = g.createLinearGradient(0, v(30), 0, Hh);
    ter.addColorStop(0, "rgb(120,98,76)");
    ter.addColorStop(1, "rgb(70,58,48)");
    g.fillStyle = ter;
    g.fillRect(0, v(28), W, Hh - v(28));
  });
}

/** The living room as an HDR panorama (equirectangular, half floats, linear): the french window very bright with its bars, the
 *  sun's patch on the wall and the floor, the lamp's shade a warm spot, the walls in their warm half-light, the ceiling dark. */
function salonEnv() {
  const Wd = 256, Hh = 128, data = new Uint16Array(Wd * Hh * 4);
  const C = new THREE.Vector3(0, 60, 150);
  const d = new THREE.Vector3();
  const lampD = new THREE.Vector3(BULB[0], BULB[1], BULB[2]).sub(C).normalize();
  const patchD = new THREE.Vector3(-60, 40, 0).sub(C).normalize();
  const floorD = new THREE.Vector3(-140, 0, 60).sub(C).normalize();
  const h = THREE.DataUtils.toHalfFloat;
  for (let j = 0; j < Hh; j++) for (let i = 0; i < Wd; i++) {
    const phi = ((i + 0.5) / Wd - 0.5) * 2 * Math.PI, lat = ((j + 0.5) / Hh - 0.5) * Math.PI;
    d.set(Math.cos(phi) * Math.cos(lat), Math.sin(lat), Math.sin(phi) * Math.cos(lat));
    let r = 0.075, g = 0.062, b = 0.05; // greige walls in the half-light
    if (d.y > 0.55) { r *= 0.4; g *= 0.4; b *= 0.4; } // the ceiling
    else if (d.y < -0.2) { r = 0.08; g = 0.05; b = 0.028; } // the oak floor
    if (d.z > 0.6) { r *= 0.5; g *= 0.5; b *= 0.5; } // the room's open side, darker
    const pa = Math.max(0, d.dot(patchD)), fl = Math.max(0, d.dot(floorD)), la = Math.max(0, d.dot(lampD));
    const s1 = Math.pow(pa, 14) * 0.55, s2 = Math.pow(fl, 18) * 0.5, s3 = Math.pow(la, 220) * 2.4 + Math.pow(la, 12) * 0.12;
    r += s1 + s2 * 1.0 + s3; g += s1 * 0.86 + s2 * 0.72 + s3 * 0.8; b += s1 * 0.68 + s2 * 0.45 + s3 * 0.55;
    if (d.x < -0.2) { // the french window, on the left wall's plane as seen from the middle of the room
      const t = (W0 - C.x) / d.x, y = C.y + d.y * t, z = C.z + d.z * t, e = 3;
      const m = smooth(-e, e, y - WY0) * smooth(-e, e, WY1 - y) * smooth(-e, e, z - WZ0) * smooth(-e, e, WZ1 - z);
      const bars = Math.abs(z - WZC) < 5 || Math.abs(y - 75) < 1.5 || Math.abs(y - 145) < 1.5 ? 0.2 : 1;
      const k = y < 52 ? 0.5 : 1;
      r += m * bars * k * 3.4; g += m * bars * k * 2.9; b += m * bars * k * 2.2;
    }
    const o = (j * Wd + i) * 4;
    data[o] = h(r);
    data[o + 1] = h(g);
    data[o + 2] = h(b);
    data[o + 3] = h(1);
  }
  const t = new THREE.DataTexture(data, Wd, Hh, THREE.RGBAFormat, THREE.HalfFloatType);
  t.mapping = THREE.EquirectangularReflectionMapping;
  t.colorSpace = THREE.LinearSRGBColorSpace;
  t.magFilter = t.minFilter = THREE.LinearFilter;
  t.needsUpdate = true;
  return t;
}

/* ─────────────────────────────────────────── the room's materials: key turned down, top darkened, the section's hole */

// shared by every material of the room: its light (`room`) and the section (`half`)
const SHARED = { uDim: { value: 1 }, uHalf: { value: 0 } };
const LIGHTS = THREE.ShaderChunk.lights_fragment_begin.replace(
  "getDirectionalLightInfo( directionalLight, directLight );",
  "getDirectionalLightInfo( directionalLight, directLight );\n\t\tdirectLight.color *= uKey;",
);
const WORLD_POS = "#include <begin_vertex>\n  vSdW = (modelMatrix * vec4(transformed, 1.0)).xyz;";
/**
 * A lit surface of the room (paint, skirting, reveal). `key`: how much of the studio's directional lights it takes (the sun and
 * the lamp always at full) · `top` [y0, y1, k]: darkened toward k between y0 and y1 · `fade` [a, b, sign]: to black along sign·z
 * (the floor's open side) · `cut`: the back wall, taken away inside SECTION.box when `half` > 0.
 */
function roomMat(map, o = {}) {
  const mat = new THREE.MeshStandardMaterial({
    color: o.color ?? 0xffffff, map, roughness: o.rough ?? 0.92, metalness: 0, envMapIntensity: o.env ?? 0.6,
    bumpMap: o.bump ?? null, bumpScale: o.bumpScale ?? 1,
  });
  const B = SECTION.box;
  const u = {
    uKey: { value: o.key ?? 0.35 },
    uTop: { value: new THREE.Vector3(...(o.top ?? [1e4, 2e4, 1])) },
    uFade: { value: new THREE.Vector3(...(o.fade ?? [1e5, 2e5, 1])) },
    uCut: { value: new THREE.Vector4(B.x[0], B.x[1], B.y[0], B.y[1]) },
  };
  const cut = !!o.cut;
  mat.userData.u = u;
  mat.userData.finish = false;
  mat.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u, SHARED);
    s.vertexShader = "varying vec3 vSdW;\n" + s.vertexShader.replace("#include <begin_vertex>", WORLD_POS);
    s.fragmentShader =
      (cut ? "#define SD_CUT\n" : "") +
      "uniform float uDim, uKey, uHalf; uniform vec3 uTop, uFade; uniform vec4 uCut; varying vec3 vSdW;\n" +
      s.fragmentShader
        .replace(
          "#include <clipping_planes_fragment>",
          `#include <clipping_planes_fragment>
  #ifdef SD_CUT
    if (uHalf > 0.5 && vSdW.x > uCut.x && vSdW.x < uCut.y && vSdW.y > uCut.z && vSdW.y < uCut.w) discard;
    // the two posts' holes (Ø ${(2 * SOCKET.box.r).toFixed(1)}): the flush boxes (prise.js) show through them, never the plaster
    if (length(vSdW.xy - vec2(${SOCKET.a[0].toFixed(2)}, ${SOCKET.a[1].toFixed(2)})) < ${SOCKET.box.r.toFixed(3)} || length(vSdW.xy - vec2(${SOCKET.b[0].toFixed(2)}, ${SOCKET.b[1].toFixed(2)})) < ${SOCKET.box.r.toFixed(3)}) discard;
  #endif`,
        )
        .replace(
          "#include <map_fragment>",
          `#include <map_fragment>
  diffuseColor.rgb *= mix(1.0, uTop.z, smoothstep(uTop.x, uTop.y, vSdW.y)) * uDim * (1.0 - smoothstep(uFade.x, uFade.y, uFade.z * vSdW.z));`,
        )
        .replace("#include <lights_fragment_begin>", LIGHTS);
  };
  mat.customProgramCacheKey = () => "sd075-room" + (cut ? "-cut" : "") + (o.bump ? "-bump" : "");
  return mat;
}
/**
 * THE PARQUET, drawn in the shader: oak boards 14 wide along x, one length per row, the rows staggered; each board its honey tone
 * and its own band of the oak's figure; the joints a hair wide, anti-aliased (`fwidth`: far away they melt into a faint line);
 * a satin varnish (each board a touch rougher or glossier). Sharp at 50 cm from the lens, no repeat.
 */
function parquetMat(grain) {
  const mat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.4, metalness: 0, envMapIntensity: 0.7 });
  const u = { uKey: { value: 0.4 }, uGrain: { value: grain }, uFade: { value: new THREE.Vector3(ZF + 20, FAR, 1) } };
  mat.userData.finish = false;
  mat.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u, SHARED);
    s.vertexShader = "varying vec3 vSdW;\n" + s.vertexShader.replace("#include <begin_vertex>", WORLD_POS);
    s.fragmentShader =
      `uniform float uDim, uKey; uniform vec3 uFade; uniform sampler2D uGrain; varying vec3 vSdW;
float sdH(float n) { return fract(sin(n * 91.3458) * 47453.5453); }
float sdJoint = 0.0, sdBoard = 0.5;
` +
      s.fragmentShader
        .replace(
          "#include <map_fragment>",
          `#include <map_fragment>
  {
    const float B = ${FLOOR.board.toFixed(1)};
    float row = floor(vSdW.z / B);
    float rl = 95.0 + 85.0 * sdH(row + 3.7);
    float ux = vSdW.x + sdH(row + 11.1) * rl;
    float col = floor(ux / rl);
    float h1 = sdH(row * 17.0 + col * 3.1 + 0.5), h2 = sdH(row * 5.3 + col * 13.7 + 1.7), h3 = sdH(row * 7.9 + col * 2.3 + 4.1);
    float fz = fract(vSdW.z / B), fx = fract(ux / rl);
    vec2 gu = vec2(ux / 150.0 + h1 * 7.0, (0.04 + 0.92 * fz + floor(h2 * 4.0)) * 0.25);
    float gr = texture2D(uGrain, gu).r;
    vec3 oak = vec3(0.50, 0.275, 0.11) * (0.8 + 0.34 * h1) * vec3(1.0, 0.97 + 0.06 * h3, 0.9 + 0.16 * h3);
    oak *= mix(0.7, 1.25, gr);
    float e = min(min(fz, 1.0 - fz) * B, min(fx, 1.0 - fx) * rl);
    float fw = max(fwidth(e), 1e-4);
    float j = (1.0 - smoothstep(0.04, 0.04 + 1.5 * fw, e)) * clamp(0.1 / fw, 0.3, 1.0);
    float bev = 1.0 - smoothstep(0.0, 0.3, e);
    oak *= (1.0 - 0.62 * j) * (1.0 - 0.1 * bev);
    sdJoint = j; sdBoard = h3;
    diffuseColor.rgb = oak * uDim * (1.0 - smoothstep(uFade.x, uFade.y, uFade.z * vSdW.z));
  }`,
        )
        .replace(
          "#include <roughnessmap_fragment>",
          "#include <roughnessmap_fragment>\n  roughnessFactor = clamp(roughnessFactor + (sdBoard - 0.5) * 0.14 + sdJoint * 0.45, 0.05, 1.0);",
        )
        .replace("#include <lights_fragment_begin>", LIGHTS);
  };
  mat.customProgramCacheKey = () => "sd075-parquet";
  return mat;
}

/** Glowing veille loops / pulses along a tube (its uv.x runs along it): a bright head with its tail, a faint trace behind, the
 *  core brighter than the rim (it reads as a lit wire). `uAmount` 0 hides it; `uTime` in seconds, `uLen` the tube's length. */
function pulseMat({ period = 6, speed = 6, k = 2.0, base = 0.2 } = {}) {
  const u = {
    uAmount: { value: 0 }, uTime: { value: 0 }, uLen: { value: 1 }, uPeriod: { value: period }, uSpeed: { value: speed },
    uPhase: { value: 0 }, uBase: { value: base }, uColor: { value: new THREE.Color(BRAND.veille).multiplyScalar(k) },
  };
  return new THREE.ShaderMaterial({
    uniforms: u,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    vertexShader: /* glsl */ `
      uniform float uLen; varying float vS; varying float vF;
      void main() {
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vec3 n = normalize(normalMatrix * normal);
        vF = abs(dot(n, normalize(-mv.xyz)));
        vS = uv.x * uLen;
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */ `
      uniform float uAmount, uTime, uPeriod, uSpeed, uPhase, uBase; uniform vec3 uColor; varying float vS; varying float vF;
      void main() {
        if (uAmount < 0.003) discard;
        float ph = fract((vS - uTime * uSpeed) / max(uPeriod, 0.01) + uPhase);
        float head = smoothstep(0.4, 0.9, ph) * (1.0 - smoothstep(0.9, 1.0, ph));
        float core = pow(clamp(vF, 0.0, 1.0), 1.6);
        gl_FragColor = vec4(uColor * (uBase + head) * (0.3 + 0.7 * core) * uAmount, 1.0);
      }`,
  });
}

/* ─────────────────────────────────────────── geometry helpers (UVs from world centimetres) */

function worldUV(geo, sx, sy = sx, ox = 0, oy = 0) {
  const p = geo.attributes.position, n = geo.attributes.normal, uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) {
    const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)), az = Math.abs(n.getZ(i));
    let a, b;
    if (ay >= ax && ay >= az) [a, b] = [p.getX(i), p.getZ(i)];
    else if (ax >= az) [a, b] = [p.getZ(i), p.getY(i)];
    else [a, b] = [p.getX(i), p.getY(i)];
    uv[i * 2] = (a - ox) / sx;
    uv[i * 2 + 1] = (b - oy) / sy;
  }
  geo.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
  return geo;
}
const planeXY = (x0, x1, y0, y1, z, face = 1) => {
  const g = new THREE.PlaneGeometry(x1 - x0, y1 - y0, Math.max(1, Math.round((x1 - x0) / 40)), Math.max(1, Math.round((y1 - y0) / 40)));
  if (face < 0) g.rotateY(Math.PI);
  return g.translate((x0 + x1) / 2, (y0 + y1) / 2, z);
};
const planeZY = (z0, z1, y0, y1, x, face = 1) => {
  const g = new THREE.PlaneGeometry(z1 - z0, y1 - y0);
  g.rotateY(face > 0 ? Math.PI / 2 : -Math.PI / 2);
  return g.translate(x, (y0 + y1) / 2, (z0 + z1) / 2);
};
const planeXZ = (x0, x1, z0, z1, y, face = 1) => {
  const g = new THREE.PlaneGeometry(x1 - x0, z1 - z0);
  g.rotateX(face > 0 ? -Math.PI / 2 : Math.PI / 2);
  return g.translate((x0 + x1) / 2, y, (z0 + z1) / 2);
};
const mesh = (geo, mat, { cast = false, receive = true } = {}) => {
  const m = new THREE.Mesh(geo, mat);
  m.castShadow = cast;
  m.receiveShadow = receive;
  return m;
};
const boxAt = ([x0, y0, z0], [x1, y1, z1], r = 0.3) => box(x1 - x0, y1 - y0, z1 - z0, r).translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
const Y_UP = new THREE.Vector3(0, 1, 0);
/** A cylinder from a to b (radius r). */
function rodGeo(a, b, r, bevel = 0.1, seg = 32) {
  const A = new THREE.Vector3(...a), Bv = new THREE.Vector3(...b), d = Bv.clone().sub(A);
  const g = cyl(r, d.length(), bevel, seg);
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(Y_UP, d.clone().normalize()));
  return g.translate((A.x + Bv.x) / 2, (A.y + Bv.y) / 2, (A.z + Bv.z) / 2);
}
/** Smooth normals across a geometry's seams (sphere, tube): positions merged, normals recomputed. */
function smoothed(g, keepUV = false) {
  if (!keepUV) g.deleteAttribute("uv");
  g.deleteAttribute("normal");
  const m = mergeVertices(g, 1e-4);
  m.computeVertexNormals();
  return m;
}
const sp = (v, e) => Math.sign(v) * Math.pow(Math.abs(v), e);
/** A superellipsoid (the vacuum's lacquered shell): `s` half-sizes, `e` the x/z squareness, `ey` the y one, `flat` squashes the
 *  underside, `taper` lifts the front (+x). The sphere's poles are turned to ±x (front and back: the hose socket and the cord). */
function blobGeo(o) {
  const g = new THREE.SphereGeometry(1, 72, 48).rotateZ(Math.PI / 2);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const X = o.s[0] * sp(p.getX(i), o.e);
    let Y = o.s[1] * sp(p.getY(i), o.ey);
    if (Y < 0) Y *= o.flat;
    else Y *= 1 + (o.taper * X) / o.s[0];
    p.setXYZ(i, o.c[0] + X, o.c[1] + Y, o.c[2] + o.s[2] * sp(p.getZ(i), o.e));
  }
  return smoothed(g);
}
/** The height of a blob's top at (X, Z) (its own frame). */
function topAt(o, X, Z) {
  const xs = sp((X - o.c[0]) / o.s[0], 1 / o.e), zs = sp((Z - o.c[2]) / o.s[2], 1 / o.e);
  const ys = Math.sqrt(Math.max(0, 1 - xs * xs - zs * zs));
  return o.c[1] + o.s[1] * Math.pow(ys, o.ey) * (1 + (o.taper * (X - o.c[0])) / o.s[0]);
}
/** A corrugated hose along a curve: rings every `pitch` cm, `depth` deep. */
function hoseGeo(curve, r, pitch = 1.5, depth = 0.16) {
  const len = curve.getLength(), segs = Math.ceil((len / pitch) * 6);
  const g = new THREE.TubeGeometry(curve, segs, r, 16, false);
  const p = g.attributes.position, n = g.attributes.normal;
  for (let i = 0; i <= segs; i++) {
    const k = depth * (0.5 + 0.5 * Math.cos((2 * Math.PI * (i / segs) * len) / pitch));
    for (let j = 0; j <= 16; j++) {
      const v = i * 17 + j;
      p.setXYZ(v, p.getX(v) + n.getX(v) * k, p.getY(v) + n.getY(v) * k, p.getZ(v) + n.getZ(v) * k);
    }
  }
  return smoothed(g);
}
/** A closed rounded rectangle in the x-z plane at height y (a coil's turn), as a curve. */
function loopCurve(hx, hz, rc, y, n = 10) {
  const pts = [];
  const corners = [[hx - rc, hz - rc, 0], [-(hx - rc), hz - rc, Math.PI / 2], [-(hx - rc), -(hz - rc), Math.PI], [hx - rc, -(hz - rc), 1.5 * Math.PI]];
  for (const [cx, cz, a0] of corners) for (let i = 0; i <= n; i++) {
    const a = a0 + (i / n) * (Math.PI / 2);
    pts.push(new THREE.Vector3(cx + rc * Math.cos(a), y, cz + rc * Math.sin(a)));
  }
  return new THREE.CatmullRomCurve3(pts, true, "centripetal");
}

/* ─────────────────────────────────────────── THE VACUUM CLEANER (solid, painted; its motor in X-ray) */

// the shell and the chassis, in the vacuum's frame (origin under its centre, on the parquet; nose toward +x)
const SHELL = { c: [0, 13.5, 0], s: [21.5, 16, 14.6], e: 0.62, ey: 0.75, flat: 0.45, taper: 0.07 };
const CHASSIS = { c: [0, 9.2, 0], s: [22.3, 5.6, 15.4], e: 0.5, ey: 0.6, flat: 0.7, taper: 0 };
const VL = (w) => [w[0] - VAC.at[0], w[1], w[2] - VAC.at[2]]; // world → the vacuum's frame

function buildVacuum() {
  const g = new THREE.Group();
  g.position.set(VAC.at[0], 0, VAC.at[2]);
  const shell = makePart("vac-shell"); // everything of the body that turns to glass with `see`: its own materials
  g.add(shell);
  const lacquer = solid(0xaba79f, { rough: 0.3, coat: 0.6, coatRough: 0.14 }); // pearl grey lacquer
  const anthra = solid(0x2a2d31, { rough: 0.42, coat: 0.35, coatRough: 0.3 });
  const rubber = solid(0x232426, { rough: 0.78 });
  const hub = solid(0x6f7378, { rough: 0.38, metal: 0.4 });
  const pedalM = solid(0x8b8e92, { rough: 0.55 });
  const pedalOn = solid(0x8b8e92, { rough: 0.55 });
  for (const m of [lacquer, anthra, rubber, hub, pedalM, pedalOn]) m.userData.finish = false;
  const soft = { edgeOpacity: 0.22, edgeWidth: 1.8 };
  const shellGeo = blobGeo(SHELL), chassisGeo = blobGeo(CHASSIS);
  addMesh(shell, shellGeo, lacquer, { edges: false });
  addMesh(shell, chassisGeo, anthra, { edges: false });
  // the lid's seam over the top (the dust compartment opens there), a fine dark line on the lacquer
  const seam = [];
  for (let i = 0; i <= 48; i++) {
    const a = -0.08 * Math.PI + (i / 48) * 1.16 * Math.PI, c = -0.12, q = Math.sqrt(1 - c * c);
    const y = q * Math.sin(a), z = q * Math.cos(a), X = SHELL.s[0] * sp(c, SHELL.e) * 1.004;
    let Y = SHELL.s[1] * sp(y, SHELL.ey) * 1.004;
    Y = Y < 0 ? Y * SHELL.flat : Y * (1 + (SHELL.taper * X) / SHELL.s[0]);
    seam.push([SHELL.c[0] + X, SHELL.c[1] + Y, SHELL.c[2] + SHELL.s[2] * sp(z, SHELL.e) * 1.004]);
  }
  const seamLine = fatLine(seam, { color: 0x1d2226, width: 2, opacity: 0.55 });
  shell.userData.part.mats.add(seamLine.material);
  shell.add(seamLine);
  // the carry handle on top
  const hc = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-2, topAt(SHELL, -2, 0) - 0.6, 0), new THREE.Vector3(1, topAt(SHELL, 1, 0) + 2.6, 0),
    new THREE.Vector3(8, topAt(SHELL, 8, 0) + 3.0, 0), new THREE.Vector3(13, topAt(SHELL, 13, 0) - 0.6, 0),
  ]);
  addMesh(shell, smoothed(new THREE.TubeGeometry(hc, 40, 1.15, 16)), anthra, { edges: false });
  // the hose socket at the nose (axis +x) and the cord's grommet at the rear
  const socketGeo = lathe([[0, 0], [3.9, 0], [3.9, 3.0], [3.3, 3.8], [3.3, 5.6], [0, 5.6]], 48, { bevel: 0.2 }).rotateZ(-Math.PI / 2).translate(19.2, 14, 0);
  addMesh(shell, socketGeo, anthra, soft);
  addMesh(shell, new THREE.TorusGeometry(1.05, 0.38, 12, 32).rotateY(Math.PI / 2).translate(-21.7, 12, 0), anthra, { edges: false });
  // the two big rear wheels, the swivel caster under the nose
  const tyre = lathe([[0, -1.9], [7.2, -1.9], [8.8, -1.6], [9.5, -0.6], [9.5, 0.6], [8.8, 1.6], [7.2, 1.9], [0, 1.9]], 64, { bevel: 0.15 }).rotateX(Math.PI / 2);
  const hubG = lathe([[0, -2.15], [6.0, -2.15], [6.0, 2.15], [0, 2.15]], 48, { bevel: 0.3 }).rotateX(Math.PI / 2);
  const capG = lathe([[0, -2.4], [2.3, -2.4], [2.3, 2.4], [0, 2.4]], 32, { bevel: 0.25 }).rotateX(Math.PI / 2);
  const wheelGeos = [];
  for (const s of [-1, 1]) {
    const z = s * (CHASSIS.s[2] + 2.0);
    wheelGeos.push(tyre.clone().translate(-9, VAC.wheel, z));
    addMesh(shell, wheelGeos[wheelGeos.length - 1], rubber, { edges: false });
    addMesh(shell, hubG.clone().translate(-9, VAC.wheel, z), hub, { edges: false });
    addMesh(shell, capG.clone().translate(-9, VAC.wheel, z), lacquer, { edges: false });
  }
  addMesh(shell, cyl(3.0, 2.8, 0.4, 32).translate(15, 5.0, 0), anthra, { edges: false });
  addMesh(shell, new THREE.SphereGeometry(2.3, 24, 16).translate(15, 2.3, 0), rubber, { edges: false });
  // the two foot pedals on the back: ON/OFF (`pedal`) toward −z, the cord rewind toward +z
  const PX = VL(VAC.pedal)[0], PZ = Math.abs(VL(VAC.pedal)[2]);
  let pedalCap = null, pedalRest = 0;
  for (const z of [-PZ, PZ]) {
    const y = topAt(SHELL, PX, z), slope = (topAt(SHELL, PX + 0.5, z) - topAt(SHELL, PX - 0.5, z)) / 1;
    const pg = new THREE.Group();
    pg.position.set(PX, y - 0.3, z);
    pg.rotation.z = Math.atan(slope);
    shell.add(pg);
    const well = new THREE.Mesh(cyl(3.2, 1.2, 0.3, 40).scale(1, 1, 0.8), anthra);
    well.castShadow = well.receiveShadow = true;
    pg.add(well);
    const cap = new THREE.Mesh(cyl(2.6, 1.2, 0.4, 40).scale(1, 1, 0.78), z < 0 ? pedalOn : pedalM);
    cap.position.y = 1.0;
    cap.castShadow = cap.receiveShadow = true;
    pg.add(cap);
    if (z < 0) { pedalCap = cap; pedalRest = cap.position.y; }
  }
  shell.userData.part.mats.add(anthra).add(pedalM).add(pedalOn);
  // the X-ray: one glass shell of the body, the chassis and the wheels (0 until `see`)
  const glassM = glass(BRAND.ink, { base: 0, rim: 0.24, edge: 0.5, power: 2.4, spec: 0.35, through: 0.22 });
  // (retouche 13/12) the wheels out of the glass: their rims drew rings over the motor (38.2); in X-ray they simply go
  const glassMeshes = [shellGeo, chassisGeo].map((geo) => new THREE.Mesh(geo, glassM));
  for (const m of glassMeshes) { m.visible = false; g.add(m); }
  asShell(glassMeshes, 20);

  // THE MOTOR (universal motor, axis along x): the stator's laminations, THE TWO FIELD COILS (copper, three strands each), the
  // armature's end windings, the commutator and its carbon brushes, the shaft, the fan's housing toward the nose
  const motor = makePart("vac-motor");
  const ML = VL(VAC.motor.at);
  motor.position.set(ML[0], ML[1], ML[2]);
  g.add(motor);
  const steel = solid(0x9a9fa4, { rough: 0.4, metal: 0.45 });
  const steelDark = solid(0x6e7378, { rough: 0.45, metal: 0.4 });
  const copper = solid(0xc4733f, { rough: 0.3, metal: 0.5, coat: 0.5, coatRough: 0.2 });
  const carbon = solid(0x2c2c2e, { rough: 0.85 });
  const brass = solid(0xb8924c, { rough: 0.35, metal: 0.5 });
  const bracket = solid(0x3c3f44, { rough: 0.5 });
  for (const m of [copper, carbon, bracket]) m.userData.finish = false;
  for (let i = 0; i < 8; i++) addMesh(motor, box(0.52, 11.4, 10, 0.14).translate(-2.0 + i * 0.57, 0, 0), steel, { edges: false });
  const COIL_Y = 3.6;
  for (const sy of [-1, 1]) for (const [dy, dh] of [[-0.6, -0.35], [0, 0], [0.6, -0.35]]) {
    const c = loopCurve(4.1 + dh, 3.5 + dh, 1.5, sy * (COIL_Y + dy));
    addMesh(motor, new THREE.TubeGeometry(c, 64, 0.48, 10, true), copper, { edges: false });
  }
  for (const x of [-3.0, 3.0]) addMesh(motor, new THREE.TorusGeometry(2.2, 0.75, 14, 36).rotateY(Math.PI / 2).translate(x, 0, 0), copper, { edges: false });
  addMesh(motor, cyl(0.42, 16, 0.08, 24).rotateZ(Math.PI / 2).translate(1, 0, 0), steel, { edges: false });
  addMesh(motor, cyl(1.35, 1.7, 0.1, 36).rotateZ(Math.PI / 2).translate(-5.0, 0, 0), copper, { edges: false });
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    addMesh(motor, new THREE.BoxGeometry(1.72, 0.12, 0.12).translate(-5.0, Math.cos(a) * 1.37, Math.sin(a) * 1.37), carbon, { edges: false });
  }
  for (const sy of [-1, 1]) {
    addMesh(motor, box(0.95, 1.6, 0.95, 0.12).translate(-5.0, sy * 2.15, 0), carbon, { edges: false });
    addMesh(motor, box(1.35, 1.3, 1.35, 0.15).translate(-5.0, sy * 3.45, 0), brass, { edges: false });
  }
  addMesh(motor, box(0.7, 9.6, 2.6, 0.2).translate(-6.0, 0, 0), bracket, { edges: false });
  const fan = lathe([[0, 0], [VAC.motor.r, 0], [VAC.motor.r, 2.2], [5.6, 2.9], [1.9, 2.9], [1.9, 3.3], [0, 3.3]], 64, { bevel: 0.2 }).rotateZ(-Math.PI / 2).translate(2.6, 0, 0);
  addMesh(motor, fan, steelDark, { edgeOpacity: 0.3, edgeWidth: 1.8 });
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    addMesh(motor, box(0.3, 3.2, 0.5, 0.1).rotateX(a).translate(5.55, Math.cos(a) * 3.8, Math.sin(a) * 3.8), steel, { edges: false });
  }
  setPartOpacity(motor, 0);
  // the coil holds the current: veille loops running round both field coils (two per coil, a core and a rim)
  const coilMats = [];
  for (const sy of [-1, 1]) for (const [dy, ph] of [[-0.9, 0], [0.9, 0.5]]) {
    const c = loopCurve(4.9, 4.3, 1.8, sy * (COIL_Y + dy), 12);
    const m = pulseMat({ period: c.getLength() / 2, speed: 5, k: 2.0, base: 0.28 });
    m.uniforms.uLen.value = c.getLength();
    m.uniforms.uPhase.value = ph;
    coilMats.push(m);
    const t = new THREE.Mesh(new THREE.TubeGeometry(c, 96, 0.16, 8, true), m);
    t.renderOrder = 4;
    motor.add(t);
  }
  // the current leaves the coil for the cord (inside the body; seen with `see`)
  const inner = new THREE.CatmullRomCurve3([[-8, COIL_Y + 1.2 + 13, 0], [-13, 15.5, -1], [-18.5, 12.6, 0], [-21.9, 12, 0]].map((p) => new THREE.Vector3(...p)));
  const flowIn = pulseMat({ period: 10, speed: 24, k: 2.0, base: 0.15 });
  flowIn.uniforms.uLen.value = inner.getLength();
  const innerMesh = new THREE.Mesh(new THREE.TubeGeometry(inner, 48, 0.3, 8), flowIn);
  innerMesh.renderOrder = 4;
  g.add(innerMesh);

  const A = {
    vac: anchor(g, 0, 16.5, 0),
    motor: anchor(g, ...ML),
    coil: anchor(g, ML[0], ML[1] + COIL_Y + 1.2, ML[2]),
    pedal: anchor(g, ...VL(VAC.pedal)),
    vacRear: anchor(g, ...VL(VAC.rear)),
  };
  return { g, shell, motor, glassM, glassMeshes, pedalCap, pedalRest, coilMats, flowIn, innerLen: inner.getLength(), A };
}

/** The hose (corrugated, from the nose curling onto the parquet), its handle, the telescopic metal tube, the floor brush. */
function buildHoseAndWand() {
  const g = new THREE.Group();
  const hoseM = solid(0x35383c, { rough: 0.5, coat: 0.3 });
  const anthra = solid(0x2a2d31, { rough: 0.42, coat: 0.35 });
  const alu = solid(0xb9bdc2, { rough: 0.3, metal: 0.5 });
  const grey = solid(0x74787d, { rough: 0.5 });
  for (const m of [hoseM, anthra, grey]) m.userData.finish = false;
  const pts = [[144.5, 14, 28], [149, 13.4, 28.6], [152.5, 8.5, 35], [153, 2.3, 48], [147, 2.2, 61], [133, 2.2, 69.5], [117, 2.2, 74]];
  const hose = mesh(hoseGeo(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)), false, "centripetal"), 2.0), hoseM, { cast: true });
  g.add(hose);
  // the hose's cuff at the socket, the handle (a grip arching over the tube's start), the tube in two sections, the brush
  g.add(mesh(rodGeo([143.6, 14, 28], [146.2, 14, 28], 2.6, 0.3), anthra, { cast: true }));
  const hA = [117, 2.4, 74], hB = [127.5, 2.4, 89.5];
  g.add(mesh(rodGeo(hA, hB, 2.25, 0.4), anthra, { cast: true }));
  const grip = new THREE.CatmullRomCurve3([[118.5, 4, 76.5], [120.5, 8.6, 80.5], [124.5, 8.4, 85.5], [126.5, 4, 88]].map((p) => new THREE.Vector3(...p)));
  g.add(mesh(new THREE.TubeGeometry(grip, 24, 1.15, 12), anthra, { cast: true }));
  const end = [VAC.brush[0] - 4.5, 1.9, VAC.brush[2] - 12.5];
  const mid = [(hB[0] + end[0]) / 2, 1.9, (hB[2] + end[2]) / 2];
  g.add(mesh(rodGeo([hB[0], 1.9, hB[2]], mid, 1.75, 0.1), alu, { cast: true }));
  g.add(mesh(rodGeo(mid, end, 1.55, 0.1), alu, { cast: true }));
  g.add(mesh(rodGeo([mid[0] - 1.2, 1.9, mid[2] - 2], [mid[0] + 1.0, 1.9, mid[2] + 1.6], 2.05, 0.3), grey, { cast: true }));
  const dir = new THREE.Vector3(end[0] - hB[0], 0, end[2] - hB[2]).normalize();
  const brush = new THREE.Group();
  brush.position.set(VAC.brush[0], 0, VAC.brush[2]);
  brush.rotation.y = Math.atan2(-dir.z, dir.x); // the brush's length across the tube
  g.add(brush);
  brush.add(mesh(boxAt([-4.2, 1.4, -14], [4.2, 4.6, 14], 1.3), anthra, { cast: true }));
  brush.add(mesh(boxAt([-4.5, 0.3, -14.3], [4.5, 1.6, 14.3], 0.5), grey, { cast: true }));
  brush.add(mesh(cyl(1.9, 5, 0.3, 24).rotateZ(Math.PI / 2 - 0.25).translate(-5.5, 3.6, 0), anthra, { cast: true }));
  return g;
}

/** The floor cord, from the vacuum's rear grommet along the skirting to CORD.drop (prise.js takes it there: same Ø, same matter,
 *  same tangent). `run` makes it tremble (a vertex wave, nothing rebuilt). */
function buildCord() {
  const pts = [VAC.rear, [95.6, 9.2, 28], [92, 3.2, 27.2], [86, CORD.drop[1], 25.2], [68, CORD.drop[1], 21.4], [46, CORD.drop[1], 18.6], [26, CORD.drop[1], 16.6], [12, CORD.drop[1], 14.6], CORD.drop];
  const curve = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)), false, "centripetal");
  const geo = new THREE.TubeGeometry(curve, 260, PLUG.cord, 12, false); // prise.js's cord: same radius, colour, roughness
  const mat = solid(0x2b2d30, { rough: 0.62, coat: 0.12 });
  mat.userData.finish = false;
  const u = { uRun: { value: 0 }, uT: { value: 0 } };
  mat.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u);
    s.vertexShader = "uniform float uRun, uT;\n" + s.vertexShader.replace(
      "#include <begin_vertex>",
      `#include <begin_vertex>
  float sdEnv = smoothstep(0.0, 0.15, uv.x) * (1.0 - smoothstep(0.82, 1.0, uv.x));
  transformed.y += uRun * sdEnv * 0.05 * sin(uT * 157.0 + uv.x * 46.0);`,
    );
  };
  mat.customProgramCacheKey = () => "sd075-cord";
  const cord = mesh(geo, mat, { cast: true });
  // the join with prise.js's cord at CORD.drop: a ball inside both tubes (under their 12 flats, 0.966 r) plugs the open ends
  const capMat = solid(0x2b2d30, { rough: 0.62, coat: 0.12 });
  capMat.userData.finish = false;
  cord.add(mesh(new THREE.SphereGeometry(0.94 * PLUG.cord, 20, 14).translate(...CORD.drop), capMat, { cast: true }));
  const flow = pulseMat({ period: 10, speed: 24, k: 2.0, base: 0.15 });
  flow.uniforms.uLen.value = curve.getLength();
  const over = new THREE.Mesh(new THREE.TubeGeometry(curve, 260, 0.44, 10, false), flow);
  over.renderOrder = 4;
  return { cord, over, u, flow, curve };
}

/* ─────────────────────────────────────────── the floor lamp and the sofa */

function buildLamp() {
  const g = new THREE.Group();
  const [lx] = LAMP.at, lz = LAMP_Z, top = LAMP.h + LAMP.shade.h / 2, bot = LAMP.h - LAMP.shade.h / 2;
  const bronze = solid(0x3d342b, { rough: 0.36, metal: 0.5 });
  const brassM = solid(0xa98a55, { rough: 0.32, metal: 0.5 });
  g.add(mesh(lathe([[0, 0], [13, 0], [13.4, 0.8], [11.5, 2.3], [2, 2.9], [0, 2.9]], 64, { bevel: 0.2 }).translate(lx, 0, lz), bronze, { cast: true }));
  g.add(mesh(cyl(0.9, LAMP.h - 2.9 - 6, 0.1, 24).translate(lx, 2.9 + (LAMP.h - 2.9 - 6) / 2, lz), bronze, { cast: true }));
  g.add(mesh(cyl(1.7, 6, 0.2, 24).translate(lx, LAMP.h - 3, lz), brassM, { cast: true }));
  // the shade: cream fabric lit from inside (outer a soft glow, inner brighter), brass rims, the spider
  const prof = [new THREE.Vector2(LAMP.shade.r[1], bot), new THREE.Vector2(LAMP.shade.r[0], top)];
  const shadeGeo = new THREE.LatheGeometry(prof, 72).translate(lx, 0, lz);
  const outer = new THREE.MeshStandardMaterial({ color: 0xe6dccb, roughness: 0.95, emissive: 0xffcf98, emissiveIntensity: 0, side: THREE.FrontSide });
  const innerM = new THREE.MeshStandardMaterial({ color: 0xf2e8d6, roughness: 0.95, emissive: 0xffd6a4, emissiveIntensity: 0, side: THREE.BackSide });
  g.add(mesh(shadeGeo, outer, { cast: true }), mesh(shadeGeo, innerM));
  for (const [r, y] of [[LAMP.shade.r[1], bot], [LAMP.shade.r[0], top]]) g.add(mesh(new THREE.TorusGeometry(r, 0.28, 8, 72).rotateX(Math.PI / 2).translate(lx, y, lz), brassM));
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2 + 0.4;
    g.add(mesh(rodGeo([lx, LAMP.h + 2, lz], [lx + Math.cos(a) * (LAMP.shade.r[0] - 0.3), top - 0.3, lz + Math.sin(a) * (LAMP.shade.r[0] - 0.3)], 0.22, 0.02, 8), brassM));
  }
  const bulbMat = glow(0xfff0dc, 0);
  g.add(new THREE.Mesh(new THREE.SphereGeometry(3.2, 24, 16).translate(...BULB), bulbMat));
  // its light: a cone down (the warm pool on the parquet and the wall), a cone up (the scallop on the wall above)
  const down = new THREE.SpotLight(0xffc995, 0, 0, 1.02, 0.7, 1.2);
  down.position.set(...BULB);
  down.target.position.set(BULB[0], 0, BULB[2]);
  const up = new THREE.SpotLight(0xffd2a4, 0, 0, 0.82, 0.55, 1.2);
  up.position.set(...BULB);
  up.target.position.set(BULB[0], H, BULB[2]);
  g.add(down, down.target, up, up.target);
  return { g, outer, innerM, bulbMat, down, up };
}

function buildSofa() {
  const g = new THREE.Group();
  const weave = fabricTex(761);
  const fabric = solid(0x6a635c, { rough: 0.95 });
  const fabricDark = solid(0x4e4843, { rough: 0.95 });
  fabric.map = weave;
  fabricDark.map = weave;
  const oak = solid(0x4a3422, { rough: 0.5 });
  for (const m of [fabric, fabricDark, oak]) m.userData.finish = false;
  const add = (geo, m) => g.add(mesh(worldUV(geo, 24), m, { cast: true }));
  const X0 = SOFA.x[0], X1 = SOFA.x[1], Z1 = SOFA.z[1], SEAT = SOFA.seat, BACK = SOFA.back, ARM = 16;
  for (const x of [X0 + 7, X1 - 7]) for (const z of [7, Z1 - 7]) add(cyl(1.7, 5, 0.2, 20, 2.2).translate(x, 2.5, z), oak);
  add(boxAt([X0 + ARM - 2, 5, 3], [X1 - ARM + 2, 25, Z1 - 3], 3), fabricDark);
  add(boxAt([X0 + ARM - 2, 5, 0], [X1 - ARM + 2, 64, 15], 5), fabric);
  for (const [x0, x1] of [[X0, X0 + ARM], [X1 - ARM, X1]]) add(boxAt([x0, 5, 0], [x1, 62, Z1], 6.5), fabric);
  const sw = (X1 - X0 - 2 * ARM) / 2;
  for (let i = 0; i < 2; i++) {
    const x0 = X0 + ARM + i * sw;
    add(boxAt([x0 + 0.6, 24.5, 14], [x0 + sw - 0.6, SEAT, Z1 - 1.5], 6.5), fabric);
    const back = box(sw - 1.8, BACK - SEAT + 8, 19, 7.5);
    back.rotateX(-0.16).translate(x0 + sw / 2, SEAT + (BACK - SEAT + 8) / 2 - 3, 24);
    add(back, fabric);
  }
  return g;
}

/* ─────────────────────────────────────────── the living room */

export function buildSalon({ vacuum = true } = {}) {
  const group = new THREE.Group();
  group.name = "salon";
  const roomG = new THREE.Group(); // what `room` dims
  group.add(roomG);
  const env = salonEnv();

  // the parquet, running on past the open side into the dark
  const floor = mesh(planeXZ(W0, W1, 0, FAR, 0), parquetMat(oakGrainTex(751)));
  roomG.add(floor);
  // the walls: greige paint (the roller's blots, its stipple in relief), darkened toward the ceiling
  const paint = paintTex(753), stipple = stippleTex(754);
  const PS = 120; // the paint's textures span 120 cm
  const wallMat = roomMat(paint, { key: 0.32, bump: stipple, bumpScale: 1.2, top: [95, 235, 0.22], cut: true });
  roomG.add(mesh(worldUV(planeXY(W0, W1, 0, H, 0), PS), wallMat));
  const sideMat = roomMat(paint, { key: 0.32, bump: stipple, bumpScale: 1.2, top: [95, 235, 0.22], color: 0xf4efe8 });
  for (const [z0, z1, y0, y1] of [[0, ZF, WY1, H], [0, WZ0, WY0, WY1], [WZ1, ZF, WY0, WY1]]) roomG.add(mesh(worldUV(planeZY(z0, z1, y0, y1, W0, 1), PS), sideMat));
  roomG.add(mesh(worldUV(planeZY(0, ZF, 0, H, W1, -1), PS), sideMat));
  const ceilMat = roomMat(null, { key: 0.2, color: 0x5d5852, rough: 0.95 });
  roomG.add(mesh(planeXZ(W0, W1, 0, ZF, H, -1), ceilMat));
  // the window's reveal (plaster) and its stone threshold
  const revealMat = roomMat(paint, { key: 0.32, color: 0xf4efe8, top: [95, 235, 0.3] });
  roomG.add(mesh(worldUV(planeXZ(W0 - REV, W0, WZ0, WZ1, WY1, -1), PS), revealMat));
  roomG.add(mesh(worldUV(planeXY(W0 - REV, W0, WY0, WY1, WZ0, 1), PS), revealMat));
  roomG.add(mesh(worldUV(planeXY(W0 - REV, W0, WY0, WY1, WZ1, -1), PS), revealMat));
  const sillMat = roomMat(null, { key: 0.5, color: 0xcfc6b8, rough: 0.6 });
  roomG.add(mesh(boxAt([W0 - REV, -1, WZ0], [W0 + 2, 0.6, WZ1], 0.3), sillMat));
  // the skirting boards: white satin MDF, its top edge rounded, along the three walls
  const sk = new THREE.Shape();
  sk.moveTo(0, 0);
  sk.lineTo(PLINTHE.t, 0);
  sk.lineTo(PLINTHE.t, PLINTHE.h - 1);
  sk.quadraticCurveTo(PLINTHE.t, PLINTHE.h, PLINTHE.t - 0.8, PLINTHE.h);
  sk.lineTo(0, PLINTHE.h);
  sk.closePath();
  const skirtMat = roomMat(null, { key: 0.6, color: 0xeae6dd, rough: 0.42, env: 0.8 });
  roomG.add(mesh(plate(sk, W1 - W0, { bevel: 0.1, curveSegments: 6 }).rotateY(-Math.PI / 2).translate(W1, 0, 0), skirtMat));
  for (const [z0, z1] of [[PLINTHE.t, WZ0], [WZ1, ZF]]) roomG.add(mesh(plate(sk, z1 - z0, { bevel: 0.1, curveSegments: 6 }).translate(W0, 0, z0), skirtMat));
  roomG.add(mesh(plate(sk, ZF - PLINTHE.t, { bevel: 0.1, curveSegments: 6 }).rotateY(Math.PI).translate(W1, 0, ZF), skirtMat));

  // THE SUN: a spot far outside along SUN.dir, through the french window only (the screens and the frame: sunOnly)
  const win = new THREE.Vector3(W0 - 10, (WY0 + WY1) / 2, WZC);
  const sunHome = win.clone().addScaledVector(SUN_DIR, -700);
  const spot = new THREE.SpotLight(0xfff0dc, 0, 0, 0.22, 0.12, 0);
  spot.position.copy(sunHome);
  spot.target.position.copy(win).addScaledVector(SUN_DIR, 200);
  spot.castShadow = true;
  spot.shadow.mapSize.setScalar(2048);
  spot.shadow.bias = -0.0002;
  spot.shadow.normalBias = 0.3;
  spot.shadow.camera.near = 300;
  spot.shadow.camera.far = 1700;
  group.add(spot, spot.target);
  for (const [z0, z1, y0, y1] of [[-400, 700, -300, WY0], [-400, 700, WY1, 600], [-400, WZ0, WY0, WY1], [WZ1, 700, WY0, WY1]]) {
    if (y1 > y0) group.add(sunOnly(new THREE.Mesh(planeZY(z0, z1, y0, y1, W0 - 18, 1)), spot));
  }
  // THE FRENCH WINDOW: white dormant, two glazed leaves, two glazing bars across each, the crémone; each bar casts in the patch
  const frameMat = solid(0xebe7df, { rough: 0.42 });
  const crem = solid(0xb7b3aa, { rough: 0.3, metal: 0.5 });
  frameMat.userData.finish = crem.userData.finish = false;
  const bar = (x0, x1, z0, z1, y0, y1, m = frameMat, r = 0.4) => {
    const gg = boxAt([x0, y0, z0], [x1, y1, z1], r);
    roomG.add(mesh(gg, m));
    group.add(sunOnly(new THREE.Mesh(gg), spot));
  };
  const D = [W0 - 15, W0 - 9], L = [W0 - 13, W0 - 7]; // the dormant's and the leaves' depth in the reveal
  bar(...D, WZ0, WZ1, WY1 - 6, WY1);
  bar(...D, WZ0, WZ0 + 6, WY0, WY1);
  bar(...D, WZ1 - 6, WZ1, WY0, WY1);
  bar(W0 - 16, W0 - 6, WZ0, WZ1, WY0, WY0 + 2.2, sillMat, 0.3);
  const leaves = [[WZ0 + 6, WZC], [WZC, WZ1 - 6]];
  for (const [z0, z1] of leaves) {
    bar(...L, z0, z0 + 6.5, WY0 + 2, WY1 - 6);
    bar(...L, z1 - 6.5, z1, WY0 + 2, WY1 - 6);
    bar(...L, z0 + 6.5, z1 - 6.5, WY1 - 12.5, WY1 - 6);
    bar(...L, z0 + 6.5, z1 - 6.5, WY0 + 2, WY0 + 14);
    for (const y of [75, 145]) bar(L[0] + 1.2, L[1] - 1.2, z0 + 6.5, z1 - 6.5, y - 1.4, y + 1.4, frameMat, 0.3);
  }
  bar(W0 - 7.2, W0 - 5.6, WZC - 1.4, WZC - 0.4, WY0 + 20, WY1 - 20, crem, 0.3);
  bar(W0 - 7.5, W0 - 3.5, WZC - 3.6, WZC - 0.4, 104, 107, crem, 0.5);
  // the evening beyond: a warm sky, the sun's glow, the hedge
  const skyMat = glow(BRAND.ink, SKY_K);
  skyMat.map = skyTex();
  roomG.add(new THREE.Mesh(planeZY(SKY.z[0], SKY.z[1], SKY.y[0], SKY.y[1], SKY.x, 1), skyMat));
  // dust turning in the beam (it says where the light is)
  const beam = makeMotes({ count: 220, seed: 755, min: [0, -50, -40], size: [330, 100, 80], psize: [0.1, 0.3], color: BRAND.ink, drift: [1.0, -0.5, 0.3] });
  beam.points.quaternion.setFromUnitVectors(new THREE.Vector3(1, 0, 0), SUN_DIR);
  beam.points.position.copy(win);
  roomG.add(beam.points);

  // the floor lamp, the sofa
  const lamp = buildLamp();
  group.add(lamp.g);
  group.add(buildSofa());
  const dress = dressSalon(); group.add(dress.group); // the living room's life (habillage.js)

  // THE VACUUM, its hose and tube, its cord along the skirting
  const vac = vacuum ? buildVacuum() : null;
  const cord = vacuum ? buildCord() : null;
  let dust = null;
  if (vac) {
    group.add(vac.g, buildHoseAndWand(), cord.cord, cord.over);
    dust = makeMotes({ count: 50, seed: 756, min: [VAC.brush[0] - 20, 0.3, VAC.brush[2] + 4], size: [40, 3, 10], psize: [0.08, 0.2], color: BRAND.ink, drift: [0, 0.4, -6] });
    group.add(dust.points);
  }

  const cordMid = cord ? cord.curve.getPoint(0.5) : new THREE.Vector3((VAC.rear[0] + CORD.drop[0]) / 2, CORD.drop[1], (VAC.rear[2] + CORD.drop[2]) / 2);
  const A = {
    window: anchor(group, W0, 120, WZC),
    sunWall: anchor(group, 10, 28, 0),
    lamp: anchor(group, LAMP.at[0], LAMP.h, LAMP_Z),
    sofa: anchor(group, (SOFA.x[0] + SOFA.x[1]) / 2, SOFA.seat, SOFA.z[1] / 2),
    vac: vac ? vac.A.vac : anchor(group, VAC.at[0], 16.5, VAC.at[2]),
    motor: vac ? vac.A.motor : anchor(group, ...VAC.motor.at),
    coil: vac ? vac.A.coil : anchor(group, VAC.motor.at[0], VAC.motor.at[1] + 4.8, VAC.motor.at[2]),
    pedal: vac ? vac.A.pedal : anchor(group, ...VAC.pedal),
    vacRear: vac ? vac.A.vacRear : anchor(group, ...VAC.rear),
    brush: anchor(group, ...VAC.brush),
    cordMid: anchor(group, cordMid.x, cordMid.y, cordMid.z),
  };

  const keyOff = new THREE.Vector3();
  let lastSee = -1;
  return {
    group, A, env,
    /** P: room sun lamp run see coil pedal flow half mood (world.js FIRST). Nothing allocated. */
    update(P, time, px = 1) {
      const room = clamp01(P.room);
      SHARED.uDim.value = 0.3 + 0.7 * room;
      SHARED.uHalf.value = P.half > 0.001 ? 1 : 0;
      dress.update(P);
      // the sun: through the window, its edge softened with the studio key's softbox (the same sixteen points every frame)
      // (retouche 13/12) `sun` and `lamp` may go past 1 (≤ 2.5) for the one wide shot of the living room (acte1 « Ton aspirateur
      // tourne »): FIRST keeps 1, the hook and every other shot are unchanged
      const sun = Math.min(2.5, Math.max(0, P.sun)) * (0.3 + 0.7 * room);
      spot.intensity = SUN_K * sun;
      spot.position.copy(sunHome);
      const stage = globalThis.SD?.stage;
      if (stage) {
        const k = stage.lights.key;
        keyOff.copy(k.position).sub(k.target.position);
        keyOff.addScaledVector(KEY_DIR, -keyOff.dot(KEY_DIR));
        spot.position.addScaledVector(keyOff, 0.45);
      }
      setGlow(skyMat, SKY_K * (0.3 + 0.7 * clamp01(P.sun)) * Math.max(room, 0.5));
      beam.uniforms.uAmount.value = 0.3 * sun;
      beam.update(time, px, 1 / 30);
      // the lamp: its shade, its bulb, its two cones (a warm point that stays when the room recedes)
      const lp = Math.min(2.5, Math.max(0, P.lamp)) * (0.45 + 0.55 * room);
      lamp.outer.emissiveIntensity = 1.1 * lp;
      lamp.innerM.emissiveIntensity = 1.8 * lp;
      setGlow(lamp.bulbMat, 2.0 * lp);
      lamp.down.intensity = LAMP_K * lp;
      lamp.up.intensity = 0.8 * LAMP_K * lp;
      if (!vac) return;
      // the vacuum runs: the body hums (a fine vibration; it decays with `run`), the cord trembles, the brush breathes
      const run = clamp01(P.run);
      vac.g.position.set(VAC.at[0] + run * 0.035 * Math.sin(time * 2 * Math.PI * 37 + 1.3), run * 0.07 * Math.sin(time * 2 * Math.PI * 53), VAC.at[2]);
      cord.u.uRun.value = run;
      cord.u.uT.value = time;
      dust.uniforms.uAmount.value = 0.5 * run * room;
      dust.update(time, px, 1 / 30);
      // the foot switch: pressed down 0.65 cm (its top stays above the well's: no fight)
      vac.pedalCap.position.y = vac.pedalRest - 1.2 * clamp01(P.pedal);
      // `see`: the body turns to glass, the motor solid inside
      const see = clamp01(P.see);
      if (see !== lastSee) {
        lastSee = see;
        setPartOpacity(vac.shell, 1 - smooth(0, 0.7, see));
        vac.glassM.uniforms.uAmount.value = smooth(0.1, 0.8, see);
        for (const m of vac.glassMeshes) m.visible = see > 0.05;
        setPartOpacity(vac.motor, smooth(0.05, 0.6, see));
      }
      // the coil holds the current; the current leaves it for the cord, and runs in the floor cord
      const coil = clamp01(P.coil) * smooth(0.05, 0.6, see);
      for (const m of vac.coilMats) { m.uniforms.uAmount.value = coil; m.uniforms.uTime.value = time; }
      const flow = clamp01(P.flow);
      vac.flowIn.uniforms.uAmount.value = flow * smooth(0.2, 0.8, see);
      vac.flowIn.uniforms.uTime.value = time;
      cord.flow.uniforms.uAmount.value = flow * Math.max(smooth(0.2, 0.8, see), smooth(0.45, 0.6, flow));
      cord.flow.uniforms.uTime.value = time;
      cord.flow.uniforms.uPhase.value = vac.innerLen / 10;
      void P.mood;
    },
  };
}
