// DOSSIER 069 — THE LAUNDRY ROOM. A real laundry room at the end of an afternoon: grey-beige porcelain tiles, the back
// wall in painted plaster board on a cavity on concrete blocks, the window in the left wall and its LOW SUN, a 60 cm
// front-loading washing machine SOLID AND PAINTED (white enamel), the neighbour's side behind the blocks (the like).
// docs/069-decors.md « buanderie.js »; journal docs/journal/069-buanderie.md.
//
//   buildBuanderie() → { group, A, update(P, time, px) }
//   group   plan.js coordinates; world.js adds it to the scene (hidden on the bench)
//   A       window, sunFloor, wall (the X-ray window's centre), tiles (floor in front of the machine), porthole,
//           display (the fill light), corner (the machine's back-right corner, where the valve is), neighbour
//   P       room sun machine see xray filling voisin jolt mood   (world.js FIRST says what each does; mood: unused)
//
// THE LIGHT. The sun is a real light that has a place: a warm spot (the studio key's colour, no decay) standing far
// outside along SUN_DIR, that enters ONLY through the window — an unseen screen (it writes its depth into the spot's
// shadow map alone: `sunOnly`) is pierced at the window's size, and the frame and its glazing bars cast their shadow in the
// patch. The patch lands on the back wall over C1 and the left of the X-ray window, and on the machine's left flank; when `xray`
// opens the board, the board stops casting: the sun falls on the blocks, and the tube and its collars lay their
// shadows on them. The spot follows the studio key's softbox jitter (the same sixteen points every frame): a soft edge.
// The studio key (2.5, from −x +y +z) lights the machine fully — the enamel's gradient, top > front > left flank —;
// on the room's surfaces a `uKey` turns it down (the room stays in the half-light: the sun patch and the machine are
// what shines) and the walls darken toward the ceiling (`uTop`): the top of the frame stays dark under the header.
// The left wall, the right wall and the ceiling are planes facing in: seen from outside they vanish (a wide pose that
// leaves the room sees in), and they cast no shadow (the key would otherwise be stopped by them).
import * as THREE from "three";
import { solid, glow, glass, asShell, setGlow, anchor, box, cyl, lathe, plate, makePart, addMesh, setPartOpacity, edgesOf, fatLine } from "@kit/build3d.js";
import { makeMotes } from "@kit/atmo.js";
import { rng } from "@kit/rng.js";
import { BRAND } from "@kit/brand.js";
import { ROOM, WALL, WINDOW, MACHINE, NEIGHBOUR } from "./plan.js";
import { dressBuanderie } from "./habillage.js"; // the decorator: what a laundry room has on a washing day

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
const KEY_DIR = new THREE.Vector3(-30, 52, 38).normalize(); // kit/lib/stage.js: where the studio key stands
// The sun's direction: a touch more along the wall than plan.js SUN.dir, so that one window lights the X-ray window's
// blocks (C1 and the run) AND the machine's left flank, and the machine lays its shadow on the wall behind it
// (journal: « À changer ailleurs » carries it back to plan.js).
const SUN_DIR = [0.7, -0.45, -0.55];
const SUN_K = 3.4; // the sun's strength in the patch (decay 0: irradiance = SUN_K × cos)
const smooth = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

/* ─────────────────────────────────────────── textures (seeded canvases, in centimetres of the world) */

function canvasTex(w, h, draw) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  draw(c.getContext("2d"), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 8;
  return t;
}
/** Soft blots that wrap around the tile of the texture (no seam). */
function blots(g, W, H, r, n, [rmin, rmax], [amin, amax], light, dark) {
  for (let i = 0; i < n; i++) {
    const x = r() * W, y = r() * H, rad = rmin + r() * (rmax - rmin), a = amin + r() * (amax - amin);
    const col = r() < 0.5 ? light : dark;
    for (const dx of [-W, 0, W]) for (const dy of [-H, 0, H]) {
      const cx = x + dx, cy = y + dy;
      if (cx + rad < 0 || cx - rad > W || cy + rad < 0 || cy - rad > H) continue;
      const gr = g.createRadialGradient(cx, cy, 0, cx, cy, rad);
      gr.addColorStop(0, `rgba(${col},${a})`);
      gr.addColorStop(1, `rgba(${col},0)`);
      g.fillStyle = gr;
      g.fillRect(cx - rad, cy - rad, 2 * rad, 2 * rad);
    }
  }
}
const TILE_SPAN = 240; // the floor texture: 8 × 8 tiles of 30 cm
function tilesTex(seed, base) {
  const r = rng(seed);
  return canvasTex(2048, 2048, (g, W) => {
    const k = W / TILE_SPAN, t = ROOM.tile * k, j = Math.max(2.2, ROOM.joint * k);
    g.fillStyle = "rgb(92,88,82)";
    g.fillRect(0, 0, W, W);
    for (let i = 0; i < 8; i++) for (let m = 0; m < 8; m++) {
      const x0 = i * t + j / 2, y0 = m * t + j / 2, s = t - j;
      const v = 0.93 + r() * 0.11, warm = (r() - 0.5) * 7;
      g.fillStyle = `rgb(${Math.round(base[0] * v + warm)},${Math.round(base[1] * v)},${Math.round(base[2] * v - warm)})`;
      g.fillRect(x0, y0, s, s);
      g.save();
      g.beginPath();
      g.rect(x0, y0, s, s);
      g.clip();
      // porcelain stoneware: a faint cloud in the body of the tile, then its speckle
      for (let c = 0; c < 3; c++) {
        const cx = x0 + r() * s, cy = y0 + r() * s, rad = s * (0.3 + r() * 0.5);
        const gr = g.createRadialGradient(cx, cy, 0, cx, cy, rad);
        const lt = r() < 0.5;
        gr.addColorStop(0, lt ? `rgba(255,250,240,${0.05 + r() * 0.05})` : `rgba(70,64,56,${0.04 + r() * 0.05})`);
        gr.addColorStop(1, "rgba(128,128,128,0)");
        g.fillStyle = gr;
        g.fillRect(x0, y0, s, s);
      }
      for (let p = 0; p < 420; p++) {
        g.fillStyle = r() < 0.55 ? `rgba(58,54,48,${0.08 + r() * 0.14})` : `rgba(240,234,222,${0.06 + r() * 0.12})`;
        const d = 1 + r() * 2.2;
        g.fillRect(x0 + r() * s, y0 + r() * s, d, d);
      }
      g.restore();
      // the tile's softened edge: a hair darker along its border
      g.strokeStyle = "rgba(40,36,32,0.22)";
      g.lineWidth = 3;
      g.strokeRect(x0 + 1.5, y0 + 1.5, s - 3, s - 3);
    }
  });
}
function plasterTex(seed) {
  const r = rng(seed);
  return canvasTex(1024, 1024, (g, W, H) => {
    g.fillStyle = "rgb(228,222,210)";
    g.fillRect(0, 0, W, H);
    blots(g, W, H, r, 520, [24, 140], [0.015, 0.045], "255,252,244", "140,130,116"); // the roller's marks
    for (let i = 0; i < 26000; i++) {
      g.fillStyle = r() < 0.5 ? "rgba(120,112,100,0.06)" : "rgba(255,255,250,0.06)";
      g.fillRect(r() * W, r() * H, 1.5, 1.5);
    }
  });
}
const BLOCK_SPAN = [200, 100]; // the blocks' texture: 4 blocks of 50 × 5 courses of 20 cm
function blockTex(seed) {
  const r = rng(seed);
  return canvasTex(1024, 512, (g, W, H) => {
    const k = W / BLOCK_SPAN[0];
    g.fillStyle = "rgb(168,163,153)"; // the mortar
    g.fillRect(0, 0, W, H);
    for (let row = 0; row < 5; row++) {
      const y0 = row * 20 * k, off = (row % 2) * 25 * k;
      for (let c = -1; c < 5; c++) {
        const x0 = c * 50 * k + off + 0.5 * k, y = y0 + 0.5 * k, w = 49 * k, h = 19 * k;
        const v = 0.9 + r() * 0.16;
        g.fillStyle = `rgb(${Math.round(166 * v)},${Math.round(161 * v)},${Math.round(151 * v)})`;
        g.fillRect(x0, y, w, h);
        // (retouche 08/12: 260 dark squares at 0.15–0.5 + 160 light ones read as a « semis de carrés » at 270 px — now
        // fewer, fainter, round pores, and a soft cloud in the block's body)
        for (let p = 0; p < 6; p++) {
          const cx = x0 + r() * w, cy = y + r() * h, rad = (6 + r() * 14) * k / 5;
          const gr = g.createRadialGradient(cx, cy, 0, cx, cy, rad);
          const dark = r() < 0.5;
          gr.addColorStop(0, dark ? "rgba(70,66,60,0.06)" : "rgba(220,216,206,0.06)");
          gr.addColorStop(1, "rgba(0,0,0,0)");
          g.fillStyle = gr;
          g.fillRect(cx - rad, cy - rad, 2 * rad, 2 * rad);
        }
        for (let p = 0; p < 70; p++) {
          g.fillStyle = `rgba(60,57,52,${0.06 + r() * 0.12})`; // the pores of the concrete
          g.beginPath();
          g.arc(x0 + r() * w, y + r() * h, 0.5 + r() * 0.9, 0, 2 * Math.PI);
          g.fill();
        }
        for (let p = 0; p < 40; p++) {
          g.fillStyle = `rgba(214,210,200,${0.05 + r() * 0.08})`;
          g.beginPath();
          g.arc(x0 + r() * w, y + r() * h, 0.6, 0, 2 * Math.PI);
          g.fill();
        }
        g.fillStyle = "rgba(255,255,255,0.07)"; // the block's upper lip catches the light, its lower one does not
        g.fillRect(x0, y, w, 1.2 * k);
        g.fillStyle = "rgba(0,0,0,0.14)";
        g.fillRect(x0, y + h - 1.2 * k, w, 1.2 * k);
      }
    }
  });
}
/** The sky seen through the window, toward the low sun: warm, brightest low toward +z (where the sun stands). */
function skyTex() {
  return canvasTex(256, 256, (g, W, H) => {
    const lin = g.createLinearGradient(0, 0, 0, H);
    lin.addColorStop(0, "rgb(170,166,160)");
    lin.addColorStop(0.65, "rgb(236,228,214)");
    lin.addColorStop(1, "rgb(255,246,230)");
    g.fillStyle = lin;
    g.fillRect(0, 0, W, H);
    const gr = g.createRadialGradient(W * 0.85, H * 0.8, 0, W * 0.85, H * 0.8, W * 0.9);
    gr.addColorStop(0, "rgba(255,250,240,1)");
    gr.addColorStop(1, "rgba(255,250,240,0)");
    g.fillStyle = gr;
    g.fillRect(0, 0, W, H);
  });
}

/* ─────────────────────────────────────────── the room's material: the key turned down, the top darkened */

const SHARED = { uDim: { value: 1 } };
const LIGHTS = THREE.ShaderChunk.lights_fragment_begin.replace(
  "getDirectionalLightInfo( directionalLight, directLight );",
  "getDirectionalLightInfo( directionalLight, directLight );\n\t\tdirectLight.color *= uKey;",
);
/**
 * A lit surface of the room (plaster, tiles, blocks). `key`: how much of the studio's directional lights it takes
 * (the sun spot always at full) · `top` [y0, y1, k]: darkened toward k between y0 and y1 · `fade` [a, b, sign]: fades
 * to black along sign·z from a to b (the floor's open side) · `rect`: the X-ray window (its alpha follows uXr).
 */
function roomMat(map, o = {}) {
  const rect = o.rect ?? null;
  const mat = new THREE.MeshStandardMaterial({ color: o.color ?? 0xffffff, map, roughness: o.rough ?? 0.92, metalness: 0, transparent: !!rect });
  const u = {
    uKey: { value: o.key ?? 0.42 },
    uTop: { value: new THREE.Vector3(...(o.top ?? [90, 205, 0.2])) },
    uFade: { value: new THREE.Vector3(...(o.fade ?? [1e5, 2e5, 1])) },
    uRect: { value: new THREE.Vector4(rect?.x0 ?? 0, rect?.x1 ?? 0, rect?.y0 ?? 0, rect?.y1 ?? 0) },
    uFeather: { value: rect?.feather ?? 1 },
    uXr: { value: 0 },
  };
  mat.userData.u = u;
  mat.userData.finish = false;
  mat.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u, SHARED);
    s.vertexShader = "varying vec3 vSdW;\n" + s.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\n  vSdW = (modelMatrix * vec4(transformed, 1.0)).xyz;");
    s.fragmentShader =
      (rect ? "#define SD_RECT\n" : "") +
      "uniform float uDim, uKey, uXr, uFeather; uniform vec3 uTop, uFade; uniform vec4 uRect; varying vec3 vSdW;\n" +
      s.fragmentShader
        .replace(
          "#include <map_fragment>",
          `#include <map_fragment>
  diffuseColor.rgb *= mix(1.0, uTop.z, smoothstep(uTop.x, uTop.y, vSdW.y)) * uDim * (1.0 - smoothstep(uFade.x, uFade.y, uFade.z * vSdW.z));
  #ifdef SD_RECT
    float sdIn = min(min(vSdW.x - uRect.x, uRect.y - vSdW.x), uRect.w - vSdW.y);
    diffuseColor.a *= 1.0 - uXr * smoothstep(0.0, uFeather, sdIn);
  #endif`,
        )
        .replace("#include <lights_fragment_begin>", LIGHTS);
  };
  mat.customProgramCacheKey = () => (rect ? "sd069-room-rect" : "sd069-room");
  return mat;
}

/* ─────────────────────────────────────────── geometry helpers (transforms baked, UVs from world centimetres) */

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
/** A wall in x-y at depth z, facing +z (face 1) or −z (face −1). */
const planeXY = (x0, x1, y0, y1, z, face = 1) => {
  const g = new THREE.PlaneGeometry(x1 - x0, y1 - y0);
  if (face < 0) g.rotateY(Math.PI);
  return g.translate((x0 + x1) / 2, (y0 + y1) / 2, z);
};
/** A wall in z-y at x, facing +x (face 1) or −x (face −1). */
const planeZY = (z0, z1, y0, y1, x, face = 1) => {
  const g = new THREE.PlaneGeometry(z1 - z0, y1 - y0);
  g.rotateY(face > 0 ? Math.PI / 2 : -Math.PI / 2);
  return g.translate(x, (y0 + y1) / 2, (z0 + z1) / 2);
};
/** A floor (face 1, up) or a ceiling (face −1, down) in x-z at height y. */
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
/** A box between two corners, its edges rounded by r. */
const boxAt = ([x0, y0, z0], [x1, y1, z1], r = 0.3) => box(x1 - x0, y1 - y0, z1 - z0, r).translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
/** A lathe profile ([r, h] points) turned around z, standing at [x, y, z]. */
const turnedZ = (profile, at, o = {}) => lathe(profile, o.segments ?? 72, { bevel: o.bevel ?? 0.15, round: 2 }).rotateX(Math.PI / 2).translate(...at);

/* ─────────────────────────────────────────── the washing machine (solid, painted) */

function buildMachine() {
  const M = MACHINE;
  const part = makePart("machine");
  const corner = makePart("machine-corner"); // the block that turns to glass (`see`): its own materials
  part.add(corner);
  const enamel = solid(0xefece5, { rough: 0.34, coat: 0.55, coatRough: 0.22 });
  const enamelC = solid(0xefece5, { rough: 0.34, coat: 0.55, coatRough: 0.22 });
  const trim = solid(0xd9d5cd, { rough: 0.42, coat: 0.3 }); // the moulded plastic of the panel band and the kick panel
  const dark = solid(0x24272a, { rough: 0.22, coat: 0.6 }); // the display window, glossy anthracite
  const chrome = solid(0xb9bdc1, { rough: 0.16, metal: 0.5 });
  const rubber = solid(0x34373a, { rough: 0.75 });
  const drumM = solid(0x8e9397, { rough: 0.32, metal: 0.45, double: true });
  const back = solid(0x9fa19e, { rough: 0.55, metal: 0.3 }); // galvanised back panel
  const plastic = solid(0xc8c5be, { rough: 0.5 });
  const glassM = solid(0x15191c, { rough: 0.04, opacity: 0.55, coat: 1 });
  for (const m of [enamel, enamelC, trim, dark, chrome, glassM]) m.userData.finish = false;
  const soft = { edgeOpacity: 0.32, edgeWidth: 1.8 };
  const z0 = M.z0, z1 = M.z1, y1 = 83.6; // y1: under the top
  // the cabinet: side, top and back panels, each cut so the back-right corner (M.see) is its own piece
  addMesh(part, boxAt([M.x0, 2.5, z0], [M.x0 + 0.8, y1, z1], 0.35), enamel, soft);
  addMesh(part, boxAt([M.x1 - 0.8, 2.5, z0], [M.x1, M.see.y0, z1], 0.35), enamel, { edges: false });
  addMesh(part, boxAt([M.x1 - 0.8, M.see.y0, M.see.z1], [M.x1, y1, z1], 0.35), enamel, { edges: false });
  addMesh(corner, boxAt([M.x1 - 0.8, M.see.y0, z0], [M.x1, y1, M.see.z1], 0.35), enamelC, { edges: false });
  addMesh(part, boxAt([M.x0 - 0.2, y1, z0], [M.see.x0, 85, z1 + 0.4], 0.5), enamel, { edges: false });
  addMesh(part, boxAt([M.see.x0, y1, M.see.z1], [M.x1 + 0.2, 85, z1 + 0.4], 0.5), enamel, { edges: false });
  addMesh(corner, boxAt([M.see.x0, y1, z0], [M.x1 + 0.2, 85, M.see.z1], 0.5), enamelC, { edges: false });
  addMesh(part, boxAt([M.x0, 2.5, z0], [M.x1, M.see.y0, z0 + 0.8], 0.2), back, { edges: false });
  addMesh(part, boxAt([M.x0, M.see.y0, z0], [M.see.x0, y1, z0 + 0.8], 0.2), back, { edges: false });
  addMesh(corner, boxAt([M.see.x0, M.see.y0, z0], [M.x1, y1, z0 + 0.8], 0.2), plastic, { edges: false });
  // the outlines of the right side and of the top, whole (their pieces carry none: no seam where there is none)
  for (const g of [boxAt([M.x1 - 0.8, 2.5, z0], [M.x1, y1, z1], 0.35), boxAt([M.x0 - 0.2, y1, z0], [M.x1 + 0.2, 85, z1 + 0.4], 0.5)]) {
    const lines = edgesOf(g, { color: 0x1d2226, width: 1.8, opacity: 0.32 });
    part.userData.part.mats.add(lines.material);
    part.add(lines);
  }
  // the front: the panel with the porthole's opening, the kick panel and its filter hatch, the panel band
  const front = new THREE.Shape([new THREE.Vector2(M.x0, 10.2), new THREE.Vector2(M.x1, 10.2), new THREE.Vector2(M.x1, 74.6), new THREE.Vector2(M.x0, 74.6)]);
  const hole = new THREE.Path();
  hole.absarc(M.porthole[0], M.porthole[1], 16.6, 0, Math.PI * 2, true);
  front.holes.push(hole);
  addMesh(part, plate(front, 0.8, { bevel: 0.3, curveSegments: 48 }).translate(0, 0, z1 - 0.8), enamel, soft);
  addMesh(part, boxAt([M.x0 + 0.8, 2.5, z1 - 1.6], [M.x1 - 0.8, 10.2, z1 - 0.8], 0.3), trim, soft);
  addMesh(part, boxAt([18.5, 4, z1 - 0.9], [27.5, 8.8, z1 - 0.5], 0.4), trim, soft);
  addMesh(part, boxAt([M.x0 + 0.3, 74.6, z1 - 2.2], [M.x1 - 0.3, y1, z1], 0.4), trim, soft);
  // the control panel: detergent drawer, programme knob, display (the FILL light), three buttons
  addMesh(part, boxAt([-29, 75.6, z1 - 0.2], [-10.5, 82.6, z1 + 0.6], 0.35), enamel, soft);
  addMesh(part, boxAt([-23.5, 76.2, z1 + 0.4], [-16, 77.2, z1 + 0.8], 0.25), dark, { edges: false });
  addMesh(part, turnedZ([[0, 0], [4.5, 0], [4.5, 1.4], [4.1, 2.1], [0, 2.1]], [-2, 79.1, z1 - 0.1]), chrome, { edges: false });
  addMesh(part, turnedZ([[0, 0], [3.7, 0], [3.6, 2.7], [0, 2.9]], [-2, 79.1, z1]), trim, { edges: false });
  addMesh(part, boxAt([-2.35, 80.4, z1 + 2.6], [-1.65, 82.2, z1 + 3.1], 0.15), dark, { edges: false });
  addMesh(part, boxAt([3, 77.2, z1 - 0.1], [18, 82.4, z1 + 0.35], 0.35), dark, { edges: false });
  for (const x of [21.2, 24.4, 27.6]) addMesh(part, turnedZ([[0, 0], [1.05, 0], [1.05, 0.6], [0, 0.7]], [x, 79.6, z1]), trim, { edges: false });
  const ledMat = glow(BRAND.veille, 0);
  const led = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 1.1), ledMat);
  led.position.set(M.panel.display[0], M.panel.display[1], z1 + 0.4);
  part.add(led);
  part.userData.part.mats.add(ledMat);
  // the door: white ring, chrome trim, the domed tinted glass, the latch; behind it the seal, the drum and the washing
  const [px, py] = M.porthole;
  addMesh(part, turnedZ([[15.4, 0], [M.ringR, 0], [M.ringR, 2.4], [20.2, 3.5], [17.6, 3.7], [15.9, 2.4], [15.4, 1.2]], [px, py, z1], { segments: 96, bevel: 0.3 }), enamel, { edgeOpacity: 0.25, edgeWidth: 1.8 });
  const rim = new THREE.Mesh(new THREE.TorusGeometry(18.9, 0.55, 14, 96), chrome);
  rim.position.set(px, py, z1 + 3.6);
  part.add(rim);
  part.userData.part.mats.add(chrome);
  rim.castShadow = true;
  const dome = new THREE.SphereGeometry(40, 64, 12, 0, Math.PI * 2, 0, Math.asin(15.8 / 40)).rotateX(Math.PI / 2);
  dome.translate(px, py, z1 + 2.6 - 40);
  const domeMesh = addMesh(part, dome, glassM, { edges: false });
  domeMesh.castShadow = false;
  addMesh(part, boxAt([px + 19.6, py - 4, z1 + 1.2], [px + 20.8, py + 4, z1 + 2.6], 0.3), trim, { edges: false });
  const seal = new THREE.Mesh(new THREE.TorusGeometry(16.6, 1.5, 14, 80), rubber);
  seal.position.set(px, py, z1 - 1.2);
  part.add(seal);
  part.userData.part.mats.add(rubber);
  const drum = new THREE.CylinderGeometry(23, 23, 34, 64, 1, true).rotateX(Math.PI / 2).translate(px, py, z1 - 19);
  addMesh(part, drum, drumM, { edges: false });
  addMesh(part, new THREE.CircleGeometry(23, 64).translate(px, py, z1 - 36), drumM, { edges: false });
  for (let i = 0; i < 3; i++) {
    const a = -Math.PI / 2 + (i * 2 * Math.PI) / 3 + 0.5;
    const lifter = boxAt([-1.4, 20.5, -15], [1.4, 23, 15], 0.6).rotateZ(a - Math.PI / 2).translate(px, py, z1 - 19);
    addMesh(part, lifter, drumM, { edges: false });
  }
  const laundry = [[-7, -15, 0xa29e97, 9, 5.5], [6, -16, 0x6f7479, 8, 5], [0, -12.5, 0xc4c0b8, 7, 4.5], [-12, -10, 0x878c90, 6, 4]];
  for (const [dx, dy, c, r, h] of laundry) {
    const lump = new THREE.SphereGeometry(1, 24, 16).scale(r, h, 11).translate(px + dx, py + dy, z1 - 18);
    addMesh(part, lump, solid(c, { rough: 0.95 }), { edges: false });
  }
  // feet, and the back: screws, the transport bolts' plugs, the water inlet (3/4" male, pointing −z)
  for (const [x, z] of [[-25, 16], [25, 16], [-25, 64], [25, 64]]) addMesh(part, cyl(1.9, 2.6, 0.3, 24).translate(x, 1.3, z), rubber, { edges: false });
  for (const [x, y] of [[-26, 80], [0, 80], [-26, 6], [26, 6], [0, 6]]) addMesh(part, turnedZ([[0, 0], [0.55, 0], [0.5, 0.25], [0, 0.3]], [x, y, z0], { segments: 16, bevel: 0.05 }).rotateY(Math.PI).translate(2 * x, 0, 2 * z0), chrome, { edges: false });
  for (const [x, y] of [[-20, 66], [-20, 28], [16, 28]]) addMesh(part, turnedZ([[0, 0], [1.6, 0], [1.6, 0.5], [0, 0.6]], [x, y, z0], { segments: 32 }).rotateY(Math.PI).translate(2 * x, 0, 2 * z0), plastic, { edges: false });
  const [ix, iy, iz] = M.inlet;
  addMesh(part, cyl(1.7, 0.9, 0.15, 6).rotateX(Math.PI / 2).translate(ix, iy, iz - 0.45), plastic, { edges: false });
  addMesh(part, cyl(1.25, 2.2, 0.15, 32).rotateX(Math.PI / 2).translate(ix, iy, iz - 2), plastic, { edges: false });
  for (let k = 0; k < 4; k++) addMesh(part, new THREE.TorusGeometry(1.27, 0.09, 6, 32).translate(ix, iy, iz - 1.1 - k * 0.42), plastic, { edges: false });

  // the corner seen through: a glass shell of its block and its ink outline (both 0 until `see`)
  const S = M.see;
  const shellMat = glass(BRAND.ink, { base: 0, rim: 0.22, edge: 0.45, power: 2.6 });
  const shell = new THREE.Mesh(new THREE.BoxGeometry(S.x1 - S.x0 + 0.4, 85 - S.y0, S.z1 - S.z0).translate((S.x0 + S.x1) / 2 + 0.2, (S.y0 + 85) / 2, (S.z0 + S.z1) / 2), shellMat);
  asShell(shell, 20);
  part.add(shell);
  const outline = edgesOf(new THREE.BoxGeometry(S.x1 - S.x0 + 0.4, 85 - S.y0, S.z1 - S.z0).translate((S.x0 + S.x1) / 2 + 0.2, (S.y0 + 85) / 2, (S.z0 + S.z1) / 2), { color: BRAND.ink, width: 2, opacity: 0 });
  part.add(outline);
  return { part, corner, ledMat, shellMat, outlineMat: outline.material };
}

/* ─────────────────────────────────────────── the room */

export function buildBuanderie() {
  const group = new THREE.Group();
  group.name = "buanderie";
  const roomG = new THREE.Group(); // what `room` dims and hides
  group.add(roomG);
  const X = WALL.xray;
  const plaster = plasterTex(69);
  const tiles = tilesTex(691, [178, 170, 158]);
  const blocks = blockTex(692);
  const W0 = ROOM.x0, W1 = ROOM.x1, H = ROOM.h, Z1 = ROOM.z1;
  const FAR = 430; // the floor runs on past the open side, into the dark

  // floor: porcelain tiles, matt
  const floorMat = roomMat(tiles, { key: 0.42, rough: 0.78, top: [1e4, 2e4, 1], fade: [Z1 + 10, FAR, 1] });
  roomG.add(mesh(worldUV(planeXZ(W0, W1, 0, FAR, 0), TILE_SPAN, TILE_SPAN, W0, 0), floorMat));

  // the masonry: concrete blocks, both faces (the neighbour's side reads its back)
  const blockMat = roomMat(blocks, { key: 0.45, top: [140, 250, 0.4] });
  const masonry = mesh(worldUV(new THREE.BoxGeometry(W1 - W0, H, WALL.masonry[1] - WALL.masonry[0]).translate((W0 + W1) / 2, H / 2, (WALL.masonry[0] + WALL.masonry[1]) / 2), BLOCK_SPAN[0], BLOCK_SPAN[1], W0, 0), blockMat, { cast: true });
  masonry.castShadow = false; // its own back faces shadowed its face in the sun's map (acne): it casts nothing
  roomG.add(masonry);

  // the board: painted plaster around the X-ray window, and the window's own pane (it turns to glass with `xray`)
  const board = new THREE.Group();
  roomG.add(board);
  const wallMat = roomMat(plaster, { key: 0.3 });
  const paneMat = roomMat(plaster, { key: 0.3, rect: X });
  const PS = 200; // the plaster texture spans 200 cm
  for (const [x0, x1, y0, y1] of [[W0, X.x0, 0, H], [X.x1, W1, 0, H], [X.x0, X.x1, X.y1, H]]) board.add(mesh(worldUV(planeXY(x0, x1, y0, y1, WALL.face), PS), wallMat, { cast: true }));
  const pane = mesh(worldUV(planeXY(X.x0, X.x1, X.y0, X.y1, WALL.face), PS), paneMat, { cast: true });
  pane.renderOrder = -1;
  board.add(pane);
  // the skirting board (painted wood): the piece inside the X-ray window fades with it
  const skirtMat = solid(0xe4e0d7, { rough: 0.55 });
  const skirtMid = solid(0xe4e0d7, { rough: 0.55 });
  skirtMat.userData.finish = skirtMid.userData.finish = false;
  for (const [x0, x1, m] of [[W0, X.x0, skirtMat], [X.x0, X.x1, skirtMid], [X.x1, W1, skirtMat]]) {
    const s = mesh(boxAt([x0, 0, 0], [x1, ROOM.skirting, 1.2], 0.25), m, { cast: true });
    board.add(s);
    if (m === skirtMid) skirtMid.userData.mesh = s;
  }
  // the X-ray window's cut: the board's edge where it opens (a fine ink line), and a board joint inside
  const cutLine = fatLine([[X.x0, 0, -0.65], [X.x0, X.y1, -0.65], [X.x1, X.y1, -0.65], [X.x1, 0, -0.65]], { color: BRAND.ink, width: 2, opacity: 0 });
  const jointLine = fatLine([[20, ROOM.skirting, -0.65], [20, X.y1, -0.65]], { color: BRAND.ink, width: 1.8, opacity: 0 });
  board.add(cutLine, jointLine);

  // the left wall and its window opening; the right wall; the ceiling — planes facing in, casting nothing
  const sideMat = roomMat(plaster, { key: 0.3, color: 0xf2eee6 });
  const ceilMat = roomMat(plaster, { key: 0.3, color: 0x8a857c, top: [1e4, 2e4, 1] });
  const Wn = WINDOW, wz0 = Wn.centre[2] - Wn.w / 2, wz1 = Wn.centre[2] + Wn.w / 2, wy0 = Wn.sill, wy1 = Wn.sill + Wn.h, REV = 20;
  for (const [z0, z1, y0, y1] of [[0, Z1, 0, wy0], [0, Z1, wy1, H], [0, wz0, wy0, wy1], [wz1, Z1, wy0, wy1]]) roomG.add(mesh(worldUV(planeZY(z0, z1, y0, y1, W0, 1), PS), sideMat));
  roomG.add(mesh(worldUV(planeXZ(W0 - REV, W0, wz0, wz1, wy0, 1), PS), sideMat)); // the reveal: under, over, either side
  roomG.add(mesh(worldUV(planeXZ(W0 - REV, W0, wz0, wz1, wy1, -1), PS), sideMat));
  roomG.add(mesh(worldUV(planeXY(W0 - REV, W0, wy0, wy1, wz0, 1), PS), sideMat));
  roomG.add(mesh(worldUV(planeXY(W0 - REV, W0, wy0, wy1, wz1, -1), PS), sideMat));
  roomG.add(mesh(worldUV(planeZY(0, Z1, 0, H, W1, -1), PS), sideMat));
  roomG.add(mesh(worldUV(planeXZ(W0, W1, 0, Z1, H, -1), PS), ceilMat));
  // THE SUN: a spot far outside along SUN.dir, through the window only (the screen and the frame: sunOnly)
  const sunDir = new THREE.Vector3(...SUN_DIR).normalize();
  const win = new THREE.Vector3(W0 - 10, Wn.centre[1], Wn.centre[2]);
  const sunHome = win.clone().addScaledVector(sunDir, -700);
  const spot = new THREE.SpotLight(0xfff1e0, 0, 0, 0.16, 0.35, 0);
  spot.position.copy(sunHome);
  spot.target.position.copy(win).addScaledVector(sunDir, 200);
  spot.castShadow = true;
  spot.shadow.mapSize.setScalar(2048);
  spot.shadow.bias = -0.0002;
  spot.shadow.normalBias = 0.4;
  spot.shadow.camera.near = 300;
  spot.shadow.camera.far = 1300;
  group.add(spot, spot.target);
  // the window: white frame, two leaves, a glazing bar across each; the sill; the bright sky behind the glass
  const frameMat = solid(0xe6e2da, { rough: 0.45 });
  frameMat.userData.finish = false;
  const FX = [W0 - 13, W0 - 8]; // the frame's depth in the reveal
  const bar = (z0, z1, y0, y1) => {
    const g = boxAt([FX[0], y0, z0], [FX[1], y1, z1], 0.4);
    roomG.add(mesh(g, frameMat)); // seen, casting nothing for the key (it would draw a window with no wall round it) …
    group.add(sunOnly(new THREE.Mesh(g), spot)); // … and its shadow for the sun alone
  };
  bar(wz0, wz1, wy0, wy0 + 5.5);
  bar(wz0, wz1, wy1 - 5, wy1);
  bar(wz0, wz0 + 5, wy0, wy1);
  bar(wz1 - 5, wz1, wy0, wy1);
  bar(Wn.centre[2] - 4, Wn.centre[2] + 4, wy0, wy1);
  bar(wz0 + 5, Wn.centre[2] - 4, wy0 + 47, wy0 + 50);
  bar(Wn.centre[2] + 4, wz1 - 5, wy0 + 47, wy0 + 50);
  const sillMat = solid(0xd6d1c6, { rough: 0.6 });
  sillMat.userData.finish = false;
  roomG.add(mesh(boxAt([W0 - 8, wy0 - 3, wz0 - 5], [W0 + 6, wy0, wz1 + 5], 0.4), sillMat, { cast: true }));
  const skyMat = glow(BRAND.ink, 2.1);
  skyMat.map = skyTex();
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(Wn.w, Wn.h).rotateY(Math.PI / 2).translate(W0 - 15, wy0 + Wn.h / 2, Wn.centre[2]), skyMat);
  roomG.add(sky);

  for (const [z0, z1, y0, y1] of [[-300, 600, -200, wy0], [-300, 600, wy1, 500], [-300, wz0, wy0, wy1], [wz1, 600, wy0, wy1]]) {
    group.add(sunOnly(new THREE.Mesh(planeZY(z0, z1, y0, y1, W0 - 18, 1)), spot));
  }
  // dust turning in the beam (it says where the light is), and plaster dust off the collars on a blow
  const beam = makeMotes({ count: 160, seed: 693, min: [0, -40, -30], size: [175, 80, 60], psize: [0.12, 0.34], color: BRAND.ink, drift: [1.2, -0.6, 0.4] });
  beam.points.quaternion.setFromUnitVectors(new THREE.Vector3(1, 0, 0), sunDir);
  beam.points.position.copy(new THREE.Vector3(W0, Wn.centre[1], Wn.centre[2]));
  roomG.add(beam.points);
  // (retouche 08/12: 70 → 320 motes, 0.1–0.26 → 0.2–0.6 cm, falling 16 → 34 cm/s — the blow must read at 270 px from frame 1)
  // (retouche 08/12, « 10 premières secondes »: 320 → 150 — the knock's own spray, tuyau.js, now carries the blow; 320 motes
  // all over the window read as a semis)
  const dust = makeMotes({ count: 150, seed: 694, min: [-64, 10, -4.6], size: [110, 100, 3.2], psize: [0.2, 0.6], color: BRAND.ink, drift: [0, -34, 0] });
  roomG.add(dust.points);

  const dress = dressBuanderie(); roomG.add(dress.group);
  // the machine
  const mc = buildMachine();
  group.add(mc.part);

  // THE NEIGHBOUR'S SIDE (the like): their board with its own X-ray window, their tiles, their walls, their machine,
  // a bare bulb under their ceiling (no sun there)
  const neighbour = new THREE.Group();
  const nf = NEIGHBOUR.face, NFAR = -FAR;
  const nFloorMat = roomMat(tiles, { key: 0.1, rough: 0.8, color: 0xc9c9c6, top: [1e4, 2e4, 1], fade: [-nf + 200, -NFAR, -1] });
  neighbour.add(mesh(worldUV(planeXZ(W0, W1, NFAR, nf, 0), TILE_SPAN, TILE_SPAN, W0, 0), nFloorMat));
  const nWallMat = roomMat(plaster, { key: 0.15, color: 0xdedcd6 });
  const nPaneMat = roomMat(plaster, { key: 0.15, color: 0xdedcd6, rect: X });
  for (const [x0, x1, y0, y1] of [[W0, X.x0, 0, H], [X.x1, W1, 0, H], [X.x0, X.x1, X.y1, H]]) neighbour.add(mesh(worldUV(planeXY(x0, x1, y0, y1, nf, -1), PS), nWallMat, { cast: true }));
  const nPane = mesh(worldUV(planeXY(X.x0, X.x1, X.y0, X.y1, nf, -1), PS), nPaneMat, { cast: true });
  nPane.renderOrder = -1;
  neighbour.add(nPane);
  neighbour.add(mesh(worldUV(planeZY(NFAR, nf, 0, H, W0, 1), PS), nWallMat), mesh(worldUV(planeZY(NFAR, nf, 0, H, W1, -1), PS), nWallMat), mesh(worldUV(planeXZ(W0, W1, NFAR, nf, H, -1), PS), ceilMat));
  const nCut = fatLine([[X.x0, 0, nf + 0.65], [X.x0, X.y1, nf + 0.65], [X.x1, X.y1, nf + 0.65], [X.x1, 0, nf + 0.65]], { color: BRAND.ink, width: 2, opacity: 0 });
  neighbour.add(nCut);
  const mc2 = buildMachine(); // their machine: the same model, its door toward −z
  mc2.part.scale.z = -1; // their machine is the MIRROR of yours (z -> -25 - z), so their hose lands on their inlet
  mc2.part.position.z = -25;
  neighbour.add(mc2.part);
  const BULB = [-20, 214, -140];
  const bulbMat = glow(BRAND.ink, 2.2);
  neighbour.add(new THREE.Mesh(new THREE.SphereGeometry(2.6, 24, 16).translate(...BULB), bulbMat));
  neighbour.add(mesh(cyl(1.6, 4, 0.2, 24).translate(BULB[0], BULB[1] + 4.2, BULB[2]), solid(0x2a2c2e, { rough: 0.5 })));
  neighbour.add(fatLine([[BULB[0], BULB[1] + 6, BULB[2]], [BULB[0], H, BULB[2]]], { color: 0x1d2226, width: 2, opacity: 1 }));
  const bulb = new THREE.PointLight(BRAND.ink, 0, 0, 2);
  bulb.position.set(...BULB);
  group.add(bulb);
  // retouche 08/12: lit by the bulb from above only, their machine's front took the studio's veille rim (mood 0) and read
  // teal at 80,5 — a soft white fill from their room, in front of it, low: white enamel like yours (light, not neon)
  const nFill = new THREE.PointLight(BRAND.ink, 0, 0, 2);
  nFill.position.set(0, 120, -200);
  group.add(nFill);
  group.add(neighbour);

  const A = {
    window: anchor(group, WINDOW.x, WINDOW.centre[1], WINDOW.centre[2]),
    sunFloor: anchor(group, -70, 0, 120),
    wall: anchor(group, (X.x0 + X.x1) / 2, (X.y0 + X.y1) / 2, 0),
    tiles: anchor(group, 0, 0, 100),
    porthole: anchor(group, MACHINE.porthole[0], MACHINE.porthole[1], MACHINE.z1 + 2),
    display: anchor(group, MACHINE.panel.display[0], MACHINE.panel.display[1], MACHINE.z1 + 0.5),
    corner: anchor(group, MACHINE.x1, MACHINE.y1, MACHINE.z0),
    neighbour: anchor(group, -80, 105, NEIGHBOUR.face),
  };

  const keyOff = new THREE.Vector3();
  let lastXr = -1;
  return {
    group, A,
    update(P, time, px = 1) {
      const room = P.room;
      roomG.visible = room > 0.01;
      SHARED.uDim.value = room;
      // the X-ray window
      const xr = P.xray;
      if (xr !== lastXr) {
        lastXr = xr;
        paneMat.userData.u.uXr.value = xr;
        nPaneMat.userData.u.uXr.value = xr;
        pane.castShadow = nPane.castShadow = xr < 0.5;
        paneMat.depthWrite = nPaneMat.depthWrite = xr < 0.5;
        skirtMid.opacity = 1 - xr;
        if (skirtMid.transparent !== xr > 0.001) {
          skirtMid.transparent = xr > 0.001;
          skirtMid.needsUpdate = true;
        }
        skirtMid.userData.mesh.visible = xr < 0.99;
        skirtMid.userData.mesh.castShadow = xr < 0.5;
      }
      const lines = smooth(0.15, 0.85, xr);
      cutLine.material.opacity = 0.7 * lines;
      jointLine.material.opacity = 0.28 * lines;
      nCut.material.opacity = 0.7 * lines;
      cutLine.visible = jointLine.visible = nCut.visible = lines > 0.01;
      // the sun: through the window, its edge softened with the studio key's softbox
      const sun = P.sun * room;
      spot.intensity = SUN_K * sun;
      spot.position.copy(sunHome);
      const stage = globalThis.SD?.stage;
      if (stage) {
        const k = stage.lights.key;
        keyOff.copy(k.position).sub(k.target.position);
        keyOff.addScaledVector(KEY_DIR, -keyOff.dot(KEY_DIR));
        spot.position.addScaledVector(keyOff, 0.45);
      }
      setGlow(skyMat, 2.1 * (0.25 + 0.75 * P.sun) * Math.max(room, 0.35));
      beam.uniforms.uAmount.value = 0.32 * sun;
      beam.update(time, px, 1 / 30);
      // the blow: plaster dust off the collars, the board shivers (≤ 0.1 cm) — it is the tube that jumps, not the room
      const hit = smooth(0.4, 1, P.jolt);
      dust.uniforms.uAmount.value = 0.9 * hit * xr;
      // the masonry darker (`dark`, retouche 08/12): the copper and the front stand out of the cavity
      blockMat.color.setScalar(1 - 0.4 * Math.min(1, Math.max(0, P.dark ?? 0)));
      dust.update(time, px, 1 / 30);
      board.position.y = hit > 0 ? 0.1 * hit * Math.sin(time * 2 * Math.PI * 31) : 0;
      // the machine: solid, its corner to glass with `see`, the fill light
      const see = smooth(0, 1, P.see);
      setPartOpacity(mc.part, P.machine);
      setPartOpacity(mc.corner, P.machine * (1 - 0.92 * see));
      mc.shellMat.uniforms.uAmount.value = see * P.machine;
      mc.outlineMat.opacity = 0.75 * see * P.machine;
      setGlow(mc.ledMat, 1.7 * P.filling);
      if (P.voisin > 0.01) {
        setPartOpacity(mc2.part, 1);
        setGlow(mc2.ledMat, 1.7 * P.filling);
      }
      dress.update(P);
      // the neighbour's side
      neighbour.visible = P.voisin > 0.01;
      bulb.intensity = 2.4e4 * P.voisin;
      nFill.intensity = 3.2e4 * P.voisin;
      setGlow(bulbMat, 2.2 * P.voisin);
    },
  };
}
