// DOSSIER 071 — THE KITCHEN. A real kitchen at the end of a winter afternoon: an anthracite quartz worktop, a splashback of
// white metro tiles, sage-grey cabinets above and below, a tiled floor, the window in the left wall and its LOW SUN, the
// socket and the kettle's cord, and you, the glass figure, phone at the ear, who leaves by the right.
// docs/071-decors.md « cuisine.js »; journal docs/journal/071-cuisine.md.
//
//   buildCuisine() → { group, A, update(p, time, px) }
//   group   plan.js coordinates (origin: the kettle's stand on the worktop); world.js adds it to the scene
//   A       window (the glazing's centre), socket, you (above your head)
//   p       room sun you leave mood   (world.js FIRST; mood: unused — the kitchen is lit, never tinted)
//
// THE LIGHT. The stage's key IS the low sun (from −x, +y, +z, warm white, sixteen softbox points: soft shadows). The room's
// surfaces take only a part of it (`uKey`: the kitchen in its half-light) EXCEPT inside the SUN PATCH — the window's
// aperture projected along the key's own direction, its two glazing bars as shadow lines, its edge softening with distance.
// So the patch lies around and behind the kettle on the worktop and runs up the splashback (plan.js SUN.worktopPatch,
// SUN.wallPatch), and it receives the kettle's real shadow (the key's shadow map): one light, one shadow, one direction.
// A warm spill (a point light just inside the window) brightens the window's corner of the worktop and the tiles, the
// window itself glows (a low golden sky, ≤ 2.2), dust turns in the beam. The walls darken toward the ceiling and the
// base cabinets toward the floor: the frame's light is where the kettle stands. Nothing of the room casts a shadow except
// the worktop's nose (on the base cabinets): the upper cabinets would otherwise blank the splashback's patch.
// `room` dims every surface of the kitchen together (0.3: the autopsy's backdrop — the window still a glow, the tiles
// still read); `sun` the patch, the spill, the window's glow and the dust.
import * as THREE from "three";
import { BRAND } from "@kit/brand.js";
import { glow, setGlow, anchor, box, cyl } from "@kit/build3d.js";
import { makeFigure } from "@kit/figure.js";
import { makeMotes } from "@kit/atmo.js";
import { rng } from "@kit/rng.js";
import { dressCuisine } from "./habillage.js"; // the decorator: what a kitchen has at teatime (mug, herbs, crock, towel)
import { FLOOR, WORKTOP, WALL, LEFT, WINDOW, CABINETS, SOCKET, CORD, YOU } from "./plan.js";

/* ─────────────────────────────────────────── the sun patch: the key's direction, a virtual aperture on the plane x = LEFT.x */

const KEY_FROM = new THREE.Vector3(-30, 52, 38).normalize(); // kit/lib/stage.js KEY_DIR: where the key stands
const SUN_D = KEY_FROM.clone().negate(); //                     the way the light travels
// The aperture, in (z, y) of the plane x = LEFT.x, measured back along SUN_D: [z0, z1, y0, y1]. Chosen so that the patch
// covers the worktop from x ≈ −45 (front) to x ≈ +53, the kettle in it, and climbs the splashback over x ≈ −6 … +43.
const AP = [110, 172, 130, 300];
const BARS = [141, 250]; // the window's mullion (in z) and transom (in y): their shadow lines cross the patch near the kettle
const ROOM_H = 159; //       the ceiling (2.50 m above the floor)
const RIGHT_X = 262; //      the right wall, its doorway where you leave
const DOOR = { z0: 44, z1: 134, h: 204 };
const smooth = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

/* ─────────────────────────────────────────── textures (seeded canvases, in centimetres of the world) */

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
/** The metro tiles: 4 tiles × 8 courses (60 × 60 cm), running bond, bevelled, grey joints. `bump`: the height map. */
const METRO_SPAN = 60;
function metroTex(seed, bump = false) {
  const r = rng(seed);
  const [tw, th] = WALL.tile;
  return canvasTex(1024, 1024, (g, W) => {
    const k = W / METRO_SPAN, j = Math.max(3, WALL.joint * k), bev = 0.55 * k;
    g.fillStyle = bump ? "rgb(0,0,0)" : "rgb(150,146,139)";
    g.fillRect(0, 0, W, W);
    for (let row = 0; row < METRO_SPAN / th; row++) {
      const y0 = W - (row + 1) * th * k; // row 0 sits on the worktop (v = 0 at the bottom of the canvas)
      const off = (row % 2) * tw * k / 2;
      for (let c = -1; c < METRO_SPAN / tw + 1; c++) {
        const x0 = c * tw * k + off + j / 2, y = y0 + j / 2, w = tw * k - j, h = th * k - j;
        if (bump) {
          // a flat face, its bevel falling to the joint
          g.fillStyle = "rgb(255,255,255)";
          g.fillRect(x0, y, w, h);
          for (let s = 0; s < 6; s++) {
            const v = Math.round(90 + (165 * s) / 6), inset = (bev * (6 - s)) / 6;
            g.strokeStyle = `rgb(${v},${v},${v})`;
            g.lineWidth = bev / 6 + 0.5;
            g.strokeRect(x0 + bev - inset, y + bev - inset, w - 2 * (bev - inset), h - 2 * (bev - inset));
          }
          continue;
        }
        const v = 0.95 + r() * 0.06;
        g.fillStyle = `rgb(${Math.round(236 * v)},${Math.round(231 * v)},${Math.round(220 * v)})`;
        g.fillRect(x0, y, w, h);
        // the glaze: a faint cloud, then the bevels — the upper and left ones catch the low sun, the lower ones do not
        const cx = x0 + r() * w, cy = y + r() * h, gr = g.createRadialGradient(cx, cy, 0, cx, cy, w * 0.7);
        gr.addColorStop(0, `rgba(255,252,244,${0.08 + r() * 0.06})`);
        gr.addColorStop(1, "rgba(255,252,244,0)");
        g.fillStyle = gr;
        g.fillRect(x0, y, w, h);
        g.fillStyle = "rgba(255,255,250,0.32)";
        g.fillRect(x0, y, w, bev);
        g.fillRect(x0, y, bev * 0.8, h);
        g.fillStyle = "rgba(70,64,56,0.22)";
        g.fillRect(x0, y + h - bev, w, bev);
        g.fillRect(x0 + w - bev * 0.8, y, bev * 0.8, h);
      }
    }
  }, !bump);
}
/** Painted plaster: a warm off-white, the roller's marks. */
function plasterTex(seed) {
  const r = rng(seed);
  return canvasTex(1024, 1024, (g, W, H) => {
    g.fillStyle = "rgb(226,219,206)";
    g.fillRect(0, 0, W, H);
    blots(g, W, H, r, 480, [24, 140], [0.015, 0.04], "255,252,244", "140,130,116");
    for (let i = 0; i < 22000; i++) {
      g.fillStyle = r() < 0.5 ? "rgba(120,112,100,0.05)" : "rgba(255,255,250,0.05)";
      g.fillRect(r() * W, r() * H, 1.5, 1.5);
    }
  });
}
/** Anthracite quartz: a near-black ground, fine light grains (the quartz), a few darker clouds. 100 cm span. */
const QUARTZ_SPAN = 100;
function quartzTex(seed) {
  const r = rng(seed);
  return canvasTex(2048, 2048, (g, W, H) => {
    g.fillStyle = "rgb(60,62,65)";
    g.fillRect(0, 0, W, H);
    blots(g, W, H, r, 160, [40, 220], [0.04, 0.09], "86,88,90", "28,29,31");
    for (let i = 0; i < 60000; i++) {
      const lt = r() < 0.6;
      g.fillStyle = lt ? `rgba(190,190,186,${0.12 + r() * 0.3})` : `rgba(18,18,20,${0.2 + r() * 0.3})`;
      const d = 1 + r() * 2.4;
      g.fillRect(r() * W, r() * H, d, d);
    }
    for (let i = 0; i < 900; i++) {
      g.fillStyle = `rgba(225,224,218,${0.35 + r() * 0.4})`; // the odd bright grain
      g.fillRect(r() * W, r() * H, 2.5, 2.5);
    }
  });
}
/** The floor: 45 × 45 porcelain tiles, warm grey, 4 × 4 over 180 cm. */
const FLOOR_SPAN = 180;
function floorTex(seed) {
  const r = rng(seed);
  return canvasTex(1024, 1024, (g, W) => {
    const k = W / FLOOR_SPAN, t = 45 * k, j = Math.max(2.5, 0.3 * k);
    g.fillStyle = "rgb(104,99,92)";
    g.fillRect(0, 0, W, W);
    for (let i = 0; i < 4; i++) for (let m = 0; m < 4; m++) {
      const x0 = i * t + j / 2, y0 = m * t + j / 2, s = t - j;
      const v = 0.94 + r() * 0.1, warm = (r() - 0.5) * 6;
      g.fillStyle = `rgb(${Math.round(150 * v + warm)},${Math.round(144 * v)},${Math.round(134 * v - warm)})`;
      g.fillRect(x0, y0, s, s);
      g.save();
      g.beginPath();
      g.rect(x0, y0, s, s);
      g.clip();
      for (let c = 0; c < 3; c++) {
        const cx = x0 + r() * s, cy = y0 + r() * s, rad = s * (0.3 + r() * 0.5);
        const gr = g.createRadialGradient(cx, cy, 0, cx, cy, rad);
        const lt = r() < 0.5;
        gr.addColorStop(0, lt ? `rgba(255,250,240,${0.05 + r() * 0.05})` : `rgba(70,64,56,${0.05 + r() * 0.05})`);
        gr.addColorStop(1, "rgba(128,128,128,0)");
        g.fillStyle = gr;
        g.fillRect(x0, y0, s, s);
      }
      for (let p = 0; p < 300; p++) {
        g.fillStyle = r() < 0.55 ? `rgba(58,54,48,${0.08 + r() * 0.12})` : `rgba(240,234,222,${0.06 + r() * 0.1})`;
        g.fillRect(x0 + r() * s, y0 + r() * s, 1.5, 1.5);
      }
      g.restore();
    }
  });
}
/** The sky through the window: low and golden, the sun's glare low on the left as seen from inside (toward +z). */
function skyTex() {
  return canvasTex(256, 512, (g, W, H) => {
    const lin = g.createLinearGradient(0, 0, 0, H);
    lin.addColorStop(0, "rgb(150,150,152)");
    lin.addColorStop(0.45, "rgb(214,198,170)");
    lin.addColorStop(0.75, "rgb(250,222,176)");
    lin.addColorStop(1, "rgb(255,236,200)");
    g.fillStyle = lin;
    g.fillRect(0, 0, W, H);
    const gr = g.createRadialGradient(W * 0.2, H * 0.62, 0, W * 0.2, H * 0.62, W * 0.95);
    gr.addColorStop(0, "rgba(255,248,232,1)");
    gr.addColorStop(0.35, "rgba(255,236,200,0.55)");
    gr.addColorStop(1, "rgba(255,236,200,0)");
    g.fillStyle = gr;
    g.fillRect(0, 0, W, H);
    // a far, soft line of roofs and bare trees, barely darker than the sky (no city: the decorator dresses it)
    const rr = rng(7101);
    g.fillStyle = "rgba(120,104,86,0.35)";
    g.beginPath();
    g.moveTo(0, H);
    let y = H * 0.83;
    for (let x = 0; x <= W; x += 8) {
      y = Math.min(H * 0.9, Math.max(H * 0.76, y + (rr() - 0.5) * 10));
      g.lineTo(x, y);
    }
    g.lineTo(W, H);
    g.fill();
  });
}

/* ─────────────────────────────────────────── the room's material: the key turned down outside the sun patch */

const SHARED = {
  uDim: { value: 1 }, //  `room`
  uSun: { value: 1 }, //  `sun`: the patch
  uSunD: { value: SUN_D.clone() },
  uAp: { value: new THREE.Vector4(...AP) },
  uBars: { value: new THREE.Vector2(...BARS) },
};
const LIGHTS = THREE.ShaderChunk.lights_fragment_begin.replace(
  "getDirectionalLightInfo( directionalLight, directLight );",
  // the key (the only shadow-casting directional light: three.js puts it first) takes the patch; the rim and fill, nothing
  // (the rim turns signal with `mood`: it painted the worktop pink)
  "getDirectionalLightInfo( directionalLight, directLight );\n\t\tdirectLight.color *= ( UNROLLED_LOOP_INDEX == 0 ) ? ( uKey + uPatchK * sdPatch ) : 0.0;",
);
const PATCH_GLSL = `
uniform float uDim, uSun, uKey, uPatchK; uniform vec3 uSunD, uTop, uLow, uFade; uniform vec4 uAp; uniform vec2 uBars;
varying vec3 vSdW;
float sdSunPatch(vec3 p) {
  float t = max(0.0, (p.x - (${LEFT.x.toFixed(1)})) / max(uSunD.x, 0.05));
  vec2 q = vec2(p.z, p.y) - vec2(uSunD.z, uSunD.y) * t; // back along the light, onto the window's plane
  float s = 1.5 + 0.02 * t; // the penumbra widens with the distance from the aperture
  float m = smoothstep(uAp.x - s, uAp.x + s, q.x) * (1.0 - smoothstep(uAp.y - s, uAp.y + s, q.x))
          * smoothstep(uAp.z - s, uAp.z + s, q.y) * (1.0 - smoothstep(uAp.w - s, uAp.w + s, q.y));
  m *= smoothstep(3.0, 3.0 + s, abs(q.x - uBars.x)); // the mullion's shadow
  m *= smoothstep(2.2, 2.2 + s, abs(q.y - uBars.y)); // the transom's
  return m * uSun;
}
`;

/**
 * A surface of the room. `key`: how much of the studio's directional lights it takes outside the patch · `patch`: how much
 * more the key gives inside it · `top` [y0, y1, k]: darkened toward k between y0 and y1 (y0 < y1) · `low` [y0, y1, k]: darkened
 * toward k BELOW, from y1 down to y0 · `fade` [a, b]: fades to black along +z from a to b (the floor toward the camera).
 */
function roomMat(map, o = {}) {
  const mat = new THREE.MeshStandardMaterial({
    color: o.color ?? 0xffffff, map: map ?? null, roughness: o.rough ?? 0.9, metalness: o.metal ?? 0, envMapIntensity: o.env ?? 0.6,
    side: o.double ? THREE.DoubleSide : THREE.FrontSide,
  });
  if (o.bump) {
    mat.bumpMap = o.bump;
    mat.bumpScale = o.bumpScale ?? 1;
  }
  const u = {
    uKey: { value: o.key ?? 0.35 },
    uPatchK: { value: o.patch ?? 1.4 },
    uTop: { value: new THREE.Vector3(...(o.top ?? [70, ROOM_H, 0.35])) },
    uLow: { value: new THREE.Vector3(...(o.low ?? [-1e5, -1e5 + 1, 1])) },
    uFade: { value: new THREE.Vector3(...(o.fade ?? [1e5, 2e5, 0])) },
  };
  mat.userData.u = u;
  mat.userData.finish = false;
  mat.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u, SHARED);
    s.vertexShader = "varying vec3 vSdW;\n" + s.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\n  vSdW = (modelMatrix * vec4(transformed, 1.0)).xyz;");
    s.fragmentShader = PATCH_GLSL + s.fragmentShader
      .replace(
        "#include <map_fragment>",
        `#include <map_fragment>
  float sdPatch = sdSunPatch(vSdW);
  diffuseColor.rgb *= mix(1.0, uTop.z, smoothstep(uTop.x, uTop.y, vSdW.y)) * mix(uLow.z, 1.0, smoothstep(uLow.x, uLow.y, vSdW.y))
                    * uDim * (1.0 - smoothstep(uFade.x, uFade.y, vSdW.z));`,
      )
      .replace("#include <lights_fragment_begin>", LIGHTS);
  };
  mat.customProgramCacheKey = () => "sd071-room";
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
/** A box between two corners, its edges rounded by r. */
const boxAt = ([x0, y0, z0], [x1, y1, z1], r = 0.3) => box(x1 - x0, y1 - y0, z1 - z0, r).translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);

/* ─────────────────────────────────────────── the kitchen */

export function buildCuisine() {
  const group = new THREE.Group();
  group.name = "cuisine";
  const roomG = new THREE.Group(); // what `room` dims
  group.add(roomG);
  const add = (geo, mat, { cast = false, receive = true, parent = roomG } = {}) => {
    const m = new THREE.Mesh(geo, mat);
    m.castShadow = cast;
    m.receiveShadow = receive;
    parent.add(m);
    return m;
  };

  const metro = metroTex(7102), metroBump = metroTex(7102, true), plaster = plasterTex(7103), quartz = quartzTex(7104), floorT = floorTex(7105);
  const PS = 200; // the plaster's span

  /* the materials */
  const tileMat = roomMat(metro, { key: 0.3, patch: 1.35, rough: 0.32, env: 0.5, bump: metroBump, bumpScale: 1.2, top: [26, 62, 0.62] });
  const wallMat = roomMat(plaster, { key: 0.32, patch: 1.2, top: [60, ROOM_H, 0.3] });
  const sideMat = roomMat(plaster, { key: 0.3, patch: 1.2, color: 0xf2eee6, top: [60, ROOM_H, 0.3], low: [FLOOR, 0, 0.45] });
  const ceilMat = roomMat(plaster, { key: 0.3, color: 0x77726a, top: [1e4, 2e4, 1] });
  const topMat = roomMat(quartz, { key: 0.7, patch: 2.3, rough: 0.4, env: 0.8 });
  const floorMat = roomMat(floorT, { key: 0.32, rough: 0.8, top: [1e4, 2e4, 1], fade: [150, 430, 0] });
  const FRONT = 0x75847b; // sage grey, matt
  const upperMat = roomMat(null, { color: FRONT, key: 0.42, patch: 0.9, rough: 0.75, top: [100, 140, 0.75] });
  const underMat = roomMat(null, { color: 0x66726a, key: 0.4, rough: 0.8, env: 1 }); //     the upper cabinets' underside: where the steam spreads
  const lowerMat = roomMat(null, { color: FRONT, key: 0.42, patch: 0.9, rough: 0.75, low: [FLOOR, -10, 0.35] });
  const carcassMat = roomMat(null, { color: 0x3a3f3c, key: 0.3, rough: 0.8 });
  const plinthMat = roomMat(null, { color: 0x2a2d2c, key: 0.3, rough: 0.7 });
  const steelMat = roomMat(null, { color: 0xb8b8b4, key: 0.55, patch: 1.4, rough: 0.32, metal: 0.5, env: 1 }); // the handles: brushed steel
  const whiteMat = roomMat(null, { color: 0xe8e4da, key: 0.5, patch: 1.3, rough: 0.45, env: 0.6 }); //          window frame, sill, socket, casings
  const cordMat = roomMat(null, { color: 0x2b2d30, key: 0.6, patch: 1.6, rough: 0.45, env: 0.7 }); //            the cord and its plug

  /* the floor */
  add(worldUV(planeXZ(LEFT.x, RIGHT_X, WALL.z, 450, FLOOR), FLOOR_SPAN, FLOOR_SPAN, LEFT.x, 0), floorMat);

  /* the back wall: the splashback in metro tiles from the worktop to the cabinets, painted plaster above */
  const [s0, s1] = WALL.splash;
  add(worldUV(planeXY(LEFT.x, RIGHT_X, s0, s1, WALL.z), METRO_SPAN, METRO_SPAN, LEFT.x, s0), tileMat);
  add(worldUV(planeXY(LEFT.x, RIGHT_X, s1, ROOM_H, WALL.z), PS), wallMat);
  add(worldUV(planeXY(RIGHT_X - 2, RIGHT_X, FLOOR, s0, WALL.z), PS), wallMat);

  /* the left wall and its window: tiles where the worktop runs, plaster elsewhere, the opening and its reveal */
  const W = WINDOW, X = LEFT.x, WZ1 = WORKTOP.z1;
  for (const [z0, z1, y0, y1] of [[WALL.z, WZ1, s0, W.y0], [WALL.z, W.z0, W.y0, s1]]) add(worldUV(planeZY(z0, z1, y0, y1, X, 1), METRO_SPAN, METRO_SPAN, WALL.z, s0), tileMat);
  for (const [z0, z1, y0, y1] of [[WALL.z, 450, FLOOR, s0], [WZ1, 450, s0, W.y0], [W.z1, 450, W.y0, W.y1], [WALL.z, 450, W.y1, ROOM_H], [WALL.z, W.z0, s1, W.y1]]) {
    add(worldUV(planeZY(z0, z1, y0, y1, X, 1), PS), sideMat);
  }
  const REV = 20; // the wall's thickness: the reveal
  add(worldUV(planeXZ(X - REV, X, W.z0, W.z1, W.y1, -1), PS), sideMat);
  add(worldUV(planeXY(X - REV, X, W.y0, W.y1, W.z0, 1), PS), sideMat);
  add(worldUV(planeXY(X - REV, X, W.y0, W.y1, W.z1, -1), PS), sideMat);
  // the frame: white, two leaves (the meeting stiles in the middle), a glazing bar across each, the handle
  const FX = [X - 12, X - 7], zc = (W.z0 + W.z1) / 2, f = W.frame;
  for (const [z0, z1, y0, y1] of [
    [W.z0, W.z1, W.y0, W.y0 + f], [W.z0, W.z1, W.y1 - f, W.y1], [W.z0, W.z0 + f, W.y0, W.y1], [W.z1 - f, W.z1, W.y0, W.y1], // the fixed frame
    [zc - 4, zc + 4, W.y0, W.y1], //                                                                                         the meeting stiles
    [W.z0 + f, zc - 4, W.y0 + 66, W.y0 + 69], [zc + 4, W.z1 - f, W.y0 + 66, W.y0 + 69], //                                    the glazing bars
  ]) add(boxAt([FX[0], y0, z0], [FX[1], y1, z1], 0.5), whiteMat);
  add(boxAt([X - 7, W.y0 + 50, zc - 0.9], [X - 4.6, W.y0 + 52, zc + 0.9], 0.4), steelMat); // the espagnolette's handle
  add(boxAt([X - 6.2, W.y0 + 38, zc - 0.7], [X - 5, W.y0 + 52, zc + 0.7], 0.3), steelMat);
  // the sill: a stone ledge into the room
  add(boxAt([X - 12, W.sill - 2.4, W.z0 - 4], [X + 5, W.sill, W.z1 + 4], 0.5), whiteMat, { cast: true });
  // the sky behind the glass (it emits: the window IS the source one sees)
  const skyMat = glow(BRAND.ink, 1.8);
  skyMat.map = skyTex();
  const SKY = [W.z0 - 30, W.z1 + 50, W.y0 - 40, W.y1 + 60];
  add(new THREE.PlaneGeometry(SKY[1] - SKY[0], SKY[3] - SKY[2]).rotateY(Math.PI / 2).translate(X - 60, (SKY[2] + SKY[3]) / 2, (SKY[0] + SKY[1]) / 2), skyMat, { receive: false });

  /* the ceiling, the right wall and its doorway (where you leave) */
  add(worldUV(planeXZ(LEFT.x, RIGHT_X, WALL.z, 450, ROOM_H, -1), PS), ceilMat);
  for (const [z0, z1, y0, y1] of [[WALL.z, DOOR.z0, FLOOR, ROOM_H], [DOOR.z1, 450, FLOOR, ROOM_H], [DOOR.z0, DOOR.z1, FLOOR + DOOR.h, ROOM_H]]) {
    add(worldUV(planeZY(z0, z1, y0, y1, RIGHT_X, -1), PS), sideMat);
  }
  for (const [z0, z1, y0, y1] of [[DOOR.z0 - 7, DOOR.z0, FLOOR, FLOOR + DOOR.h + 7], [DOOR.z1, DOOR.z1 + 7, FLOOR, FLOOR + DOOR.h + 7], [DOOR.z0, DOOR.z1, FLOOR + DOOR.h, FLOOR + DOOR.h + 7]]) {
    add(boxAt([RIGHT_X - 1.5, y0, z0], [RIGHT_X + 0.5, y1, z1], 0.4), whiteMat); // the casings
  }

  /* the worktop: anthracite quartz, its nose rounded */
  add(worldUV(boxAt([WORKTOP.x0, -WORKTOP.thick, WORKTOP.z0], [WORKTOP.x1 + 2, 0, WORKTOP.z1], 0.9), QUARTZ_SPAN, QUARTZ_SPAN, WORKTOP.x0, WORKTOP.z0), topMat, { cast: true });

  /* the base cabinets: carcass, plinth, a drawer and a door per unit, bar handles */
  const LZ = CABINETS.lower.z1, yTop = -WORKTOP.thick - 0.4, yPl = FLOOR + 10;
  add(boxAt([CABINETS.lower.x0, yPl, WALL.z], [RIGHT_X, yTop, LZ - 1.8], 0.2), carcassMat);
  add(boxAt([CABINETS.lower.x0, FLOOR, WALL.z], [RIGHT_X, yPl, LZ - 6], 0.2), plinthMat);
  const UNITS = [-120, -60, 0, 60, 120, 180, RIGHT_X];
  const gap = 0.3;
  for (let i = 0; i < UNITS.length - 1; i++) {
    const x0 = UNITS[i] + gap, x1 = UNITS[i + 1] - gap, xm = (x0 + x1) / 2;
    add(boxAt([x0, yTop - 16, LZ - 1.8], [x1, yTop, LZ], 0.25), lowerMat); // the drawer
    add(boxAt([x0, yPl + gap, LZ - 1.8], [x1, yTop - 16 - gap, LZ], 0.25), lowerMat); // the door
    const hw = Math.min(16, (x1 - x0) / 2 - 8);
    add(boxAt([xm - hw, yTop - 8.6, LZ], [xm + hw, yTop - 7.4, LZ + 2.6], 0.5), steelMat); // the drawer's bar
    for (const x of [xm - hw + 0.6, xm + hw - 0.6]) add(boxAt([x - 0.5, yTop - 8.5, LZ], [x + 0.5, yTop - 7.5, LZ + 2.0], 0.3), steelMat);
  }

  /* the upper cabinets: carcass (its underside where the steam spreads), five doors, bar handles low */
  const U = CABINETS.upper;
  add(boxAt([U.x0, U.y0, U.z0], [RIGHT_X, U.y1, U.z1 - 1.8], 0.2), carcassMat);
  add(planeXZ(U.x0, RIGHT_X, U.z0, U.z1, U.y0 - 0.05, -1), underMat);
  add(planeZY(U.z0, U.z1, U.y0, U.y1, U.x0 - 0.05, -1), upperMat); // the end panel, seen from the window side
  const DOORS = [U.x0, 20, 80, 140, 200, RIGHT_X];
  for (let i = 0; i < DOORS.length - 1; i++) {
    const x0 = DOORS[i] + gap, x1 = DOORS[i + 1] - gap;
    add(boxAt([x0, U.y0, U.z1 - 1.8], [x1, U.y1, U.z1], 0.25), upperMat);
    const hx = i % 2 ? x0 + 4 : x1 - 4; // pairs: the handles meet in the middle
    add(boxAt([hx - 0.6, U.y0 + 4, U.z1], [hx + 0.6, U.y0 + 20, U.z1 + 2.6], 0.5), steelMat);
  }

  /* the socket on the splashback, the stand's cord plugged in it */
  const [sx, sy] = SOCKET.at, sz = WALL.z;
  add(boxAt([sx - 4, sy - 4, sz], [sx + 4, sy + 4, sz + 0.9], 0.8), whiteMat);
  add(cyl(2.6, 0.4, 0.15, 48).rotateX(Math.PI / 2).translate(sx, sy, sz + 1.0), carcassMat); // the recess's shadow ring
  add(cyl(2.2, 3.4, 0.5, 48).rotateX(Math.PI / 2).translate(sx, sy, sz + 2.6), cordMat, { cast: true }); // the plug's body
  add(boxAt([sx - 1.1, sy - 3.4, sz + 1.6], [sx + 1.1, sy - 1.4, sz + 3.4], 0.5), cordMat); //               its cord exit, downward
  const cord = new THREE.CatmullRomCurve3([
    CORD.from, [0.6, 0.6, -12.5], [2.2, 0.36, -17], [5.5, 0.36, -22.5], [10.5, 0.36, -27.2], [18, 0.36, -29.1],
    [26.5, 0.5, -29.3], [31.2, 2.4, -29.0], [33.4, 6.8, -28.6], [34, 10.4, -28.2], [sx, sy - 3.2, sz + 2.4],
  ].map((p) => new THREE.Vector3(...p)), false, "centripetal");
  add(new THREE.TubeGeometry(cord, 220, CORD.r, 12, false), cordMat, { cast: true });

  /* the light: the warm spill just inside the window; the dust turning in the beam */
  const spill = new THREE.PointLight(0xffe6c4, 0, 0, 2);
  spill.position.set(X + 14, W.y0 + 34, zc - 6);
  group.add(spill);
  const beam = makeMotes({ count: 130, seed: 7106, min: [0, -30, -26], size: [150, 60, 52], psize: [0.14, 0.34], color: BRAND.ink, drift: [1.1, -0.5, 0.3] });
  beam.points.quaternion.setFromUnitVectors(new THREE.Vector3(1, 0, 0), new THREE.Vector3(0.86, -0.34, -0.38).normalize());
  beam.points.position.set(X, W.y0 + 46, zc + 4);
  roomG.add(beam.points);
  const dress = dressCuisine(roomMat); roomG.add(dress.group); // habillage.js: painted with this room's own material

  /* YOU: the glass figure, phone at the ear, who walks out by the right (never close, never in front of the kettle) */
  const you = makeFigure({ hands: "flat", shell: true, glassK: 2, through: 0.25 });
  you.ghost(true);
  you.shadow.visible = true;
  group.add(you.group);
  const phoneMat = roomMat(null, { color: 0x1d1f22, key: 0.8, rough: 0.35, env: 1 });
  const phone = new THREE.Mesh(boxAt([-0.4, -7, -3.6], [0.4, 7, 3.6], 0.35), phoneMat);
  phone.position.set(8.2, 160, 4.5);
  phone.rotation.set(0.25, 0, -0.18);
  you.group.add(phone);
  // the walk: YOU.from → (YOU.to, kept off the cabinets' fronts) → through the doorway, out
  const P0 = new THREE.Vector3(YOU.from[0], FLOOR, YOU.from[2]);
  const P1 = new THREE.Vector3(YOU.to[0], FLOOR, Math.max(YOU.to[2], 60));
  const P2 = new THREE.Vector3(RIGHT_X + 50, FLOOR, (DOOR.z0 + DOOR.z1) / 2);
  const L01 = P0.distanceTo(P1), L12 = P1.distanceTo(P2);
  const STRIDE = 140; // one full gait cycle, cm
  const ankL = new THREE.Vector3(), ankR = new THREE.Vector3(), hand = new THREE.Vector3(), PHONE_HAND = new THREE.Vector3(9.5, 156, 6);
  const ELBOW_OUT = new THREE.Vector3(1, -0.7, 0.5).normalize(), ELBOW_BACK = new THREE.Vector3(0, -0.3, -1).normalize();

  const A = {
    window: anchor(group, X - 9, (W.y0 + W.y1) / 2, zc),
    socket: anchor(group, sx, sy, sz + 1),
    you: anchor(you.group, 0, 186, 0),
  };

  let lastLeave = -1, lastYou = -1;
  return {
    group, A,
    update(p, time, px = 1) {
      const room = Math.max(0, p.room);
      roomG.visible = room > 0.01;
      SHARED.uDim.value = room;
      SHARED.uSun.value = p.sun;
      const sun = p.sun * room;
      spill.intensity = 900 * sun;
      // the light thrown back up by the worktop and the tiles onto the cabinets' underside (the steam spreads there: never a black slab)
      const bounce = (0.35 + 0.65 * p.sun) * room;
      underMat.emissive.setRGB(0.055 * bounce, 0.052 * bounce, 0.045 * bounce);
      setGlow(skyMat, 1.85 * (0.3 + 0.7 * p.sun) * Math.max(room, 0.4));
      beam.uniforms.uAmount.value = 0.3 * sun;
      beam.update(time, px, 1 / 30);

      // you
      const seen = p.you;
      you.group.visible = seen > 0.01;
      if (!you.group.visible) return;
      const k = Math.min(1, Math.max(0, p.leave));
      if (k === lastLeave && seen === lastYou) return;
      lastLeave = k;
      lastYou = seen;
      const d = k * (L01 + L12); // the walk at an even pace: `leave` is the distance walked
      let dx, dz;
      if (d <= L01) {
        const u = d / L01;
        you.group.position.lerpVectors(P0, P1, u);
        dx = P1.x - P0.x; dz = P1.z - P0.z;
      } else {
        const u = (d - L01) / L12;
        you.group.position.lerpVectors(P1, P2, u);
        dx = P2.x - P1.x; dz = P2.z - P1.z;
      }
      you.group.rotation.y = Math.atan2(dx, dz);
      const ph = (d / STRIDE) * 2 * Math.PI;
      const sw = Math.sin(ph), cw = Math.cos(ph);
      ankL.set(8.6, 8 + 5 * Math.max(0, cw), 15 * sw);
      ankR.set(-8.6, 8 + 5 * Math.max(0, -cw), -15 * sw);
      you.leg("L", ankL);
      you.leg("R", ankR);
      you.group.position.y = FLOOR + 1.2 * Math.abs(Math.sin(ph));
      you.lean(3, 0, 4 * sw);
      you.reach("L", PHONE_HAND, ELBOW_OUT); //                    the phone at the ear
      you.reach("R", hand.set(-20, 92, 10 * sw), ELBOW_BACK); //   the free arm swings against the right leg
      const out = 1 - smooth(0.9, 1, k); // gone through the doorway
      you.body.uniforms.uAmount.value = seen * out;
      phone.visible = seen * out > 0.4;
      you.shadow.visible = seen * out > 0.3;
    },
  };
}
