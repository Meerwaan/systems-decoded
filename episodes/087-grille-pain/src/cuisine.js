// DOSSIER 087 — THE KITCHEN, early morning. The 071's kitchen (its light, its sun patch, its tiles), rebuilt around a toaster:
// slate-blue tiles and dark cabinets so that the CREAM toaster and the PALE SMOKE stand out, an oak worktop that takes the sun, a wider
// window (the person is seen against it), a cutlery drawer that slides. No glass figure: the person is personne.js.
//   buildCuisine() → { group, A, update(p, time, px) }
//     A   window, placard (the cabinet's underside, above the toaster), tiroir (the drawer's bar)
//     p   room (dims everything) · sun (the patch, the window, the dust) · tiroir (0 shut → 1 pulled)
// THE LIGHT: the stage's key IS the sun. Surfaces take a part of it (`key`), more inside the painted SUN PATCH (`patch`): see roomMat.
import * as THREE from "three";
import { BRAND } from "@kit/brand.js";
import { glow, setGlow, anchor, box, cyl, lathe } from "@kit/build3d.js";
import { makeMotes } from "@kit/atmo.js";
import { rng } from "@kit/rng.js";
import { planks } from "../../082-sapin-qui-s-embrase/src/outils.js";
import { FLOOR, WORKTOP, WALL, LEFT, WINDOW, CABINETS, DRAWER, BODY, B_AT } from "./plan.js";

/* ─────────────────────────────────────────── the sun patch: the key's direction, a virtual aperture on the plane x = LEFT.x */

const KEY_FROM = new THREE.Vector3(-30, 52, 38).normalize(); // kit/lib/stage.js KEY_DIR: where the key stands
const SUN_D = KEY_FROM.clone().negate(); //                     the way the light travels
// The aperture, in (z, y) of the plane x = LEFT.x, measured back along SUN_D: [z0, z1, y0, y1]. Chosen so that the patch
// covers the worktop from x ≈ −45 (front) to x ≈ +53, the kettle in it, and climbs the splashback over x ≈ −6 … +43.
const AP = [110, 252, 130, 300];
const BARS = [[146, 181, 216], [186, 243]]; // the glazing bars (in z, in y): their shadows cross the oak in front of the toaster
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
    lin.addColorStop(0, "rgb(128,138,146)");
    lin.addColorStop(0.4, "rgb(172,174,170)");
    lin.addColorStop(0.66, "rgb(226,206,172)");
    lin.addColorStop(0.8, "rgb(250,222,176)");
    lin.addColorStop(1, "rgb(222,190,146)");
    g.fillStyle = lin;
    g.fillRect(0, 0, W, H);
    g.fillStyle = "rgba(20,24,30,0.2)";
    g.fillRect(0, 0, W, H);
    const gr = g.createRadialGradient(W * 0.6, H * 0.6, 0, W * 0.6, H * 0.6, W * 0.95);
    gr.addColorStop(0, "rgba(255,250,238,1)");
    gr.addColorStop(0.07, "rgba(255,248,230,1)");
    gr.addColorStop(0.14, "rgba(255,236,196,0.72)");
    gr.addColorStop(0.4, "rgba(255,222,172,0.26)");
    gr.addColorStop(1, "rgba(255,236,200,0)");
    g.fillStyle = gr;
    g.fillRect(0, 0, W, H);
    // a far, soft line of roofs and bare trees, barely darker than the sky (no city: the decorator dresses it)
    const rr = rng(7101);
    // three planes of a sleeping street: far hills, roofs with their chimneys, a bare tree close by — each one darker, all in the haze
    const roofs = (y0, amp, col, n) => { g.fillStyle = col; let x = -20; while (x < W) { const w = 26 + rr() * 34, y = y0 - rr() * amp, r = 6 + rr() * 9; g.beginPath(); g.moveTo(x, H); g.lineTo(x, y); g.lineTo(x + w * 0.5, y - r); g.lineTo(x + w, y); g.lineTo(x + w, H); g.fill(); if (rr() < n) g.fillRect(x + w * 0.66, y - r - 3, 5, r + 4); x += w - 2; } };
    roofs(H * 0.74, 10, "rgba(168,150,126,0.5)", 0); roofs(H * 0.79, 14, "rgba(120,106,90,0.62)", 0.6);
    g.strokeStyle = "rgba(74,64,54,0.8)"; g.lineCap = "round";
    const branch = (x, y, a, l, w) => { if (w < 0.5) return; const x1 = x + Math.cos(a) * l, y1 = y + Math.sin(a) * l; g.lineWidth = w; g.beginPath(); g.moveTo(x, y); g.lineTo(x1, y1); g.stroke(); for (let i = 0; i < 3; i++) branch(x1, y1, a + (rr() - 0.5) * 1.5, l * (0.62 + rr() * 0.22), w * 0.62); };
    branch(W * 0.8, H * 0.95, -1.65, 74, 7);
  });
}

/* ─────────────────────────────────────────── the room's material: the key turned down outside the sun patch */

const SHARED = {
  uDim: { value: 1 }, //  `room`
  uSun: { value: 1 }, //  `sun`: the patch
  uSunD: { value: SUN_D.clone() },
  uAp: { value: new THREE.Vector4(...AP) },
};
const LIGHTS = THREE.ShaderChunk.lights_fragment_begin.replace(
  "getDirectionalLightInfo( directionalLight, directLight );",
  // the key (the only shadow-casting directional light: three.js puts it first) takes the patch; the rim and fill, nothing
  // (the rim turns signal with `mood`: it painted the worktop pink)
  "getDirectionalLightInfo( directionalLight, directLight );\n\t\tdirectLight.color *= ( UNROLLED_LOOP_INDEX == 0 ) ? ( uKey + uPatchK * sdPatch ) : 0.0;",
);
const PATCH_GLSL = `
uniform float uDim, uSun, uKey, uPatchK; uniform vec3 uSunD, uTop, uLow, uFade; uniform vec4 uAp;
varying vec3 vSdW;
float sdSunPatch(vec3 p) {
  float t = max(0.0, (p.x - (${LEFT.x.toFixed(1)})) / max(uSunD.x, 0.05));
  vec2 q = vec2(p.z, p.y) - vec2(uSunD.z, uSunD.y) * t; // back along the light, onto the window's plane
  float s = 0.8 + 0.007 * t; // the penumbra widens with the distance from the aperture
  float m = smoothstep(uAp.x - s, uAp.x + s, q.x) * (1.0 - smoothstep(uAp.y - s, uAp.y + s, q.x))
          * smoothstep(uAp.z - s, uAp.z + s, q.y) * (1.0 - smoothstep(uAp.w - s, uAp.w + s, q.y));
  ${BARS[0].map((b) => `m *= smoothstep(1.0, 1.4 + s, abs(q.x - ${b}.0));`).join(" ")}
  ${BARS[1].map((b) => `m *= smoothstep(1.0, 1.4 + s, abs(q.y - ${b}.0));`).join(" ")}
  return m * uSun;
}
`;

// THE WAXED OAK sends the two toasters back, dim and soft: each one a box met by the mirrored ray, blurred with the distance.
const MIRROR = { uMirA: { value: new THREE.Vector4(0.5, 0.46, 0.38, 1) }, uMirB: { value: new THREE.Vector4(0.3, 0.3, 0.3, 0) } };
const MIRROR_GLSL = `
uniform vec4 uMirA, uMirB;
float sdBox(vec3 o, vec3 d, vec3 lo, vec3 hi) {
  vec3 a = (lo - o) / d, b = (hi - o) / d, mn = min(a, b), mx = max(a, b);
  float t0 = max(max(mn.x, mn.y), max(mn.z, 0.0)), t1 = min(mx.x, min(mx.y, mx.z));
  float face = mn.z >= mn.x ? 1.0 : 0.5; // the flank in the sun, the lever's face in the shade
  return smoothstep(0.0, 1.5 + 0.5 * t0, t1 - t0) * exp(-t0 * 0.07) * face;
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
  if (o.mirror) Object.assign(u, MIRROR);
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
    if (o.mirror) s.fragmentShader = MIRROR_GLSL + s.fragmentShader.replace("#include <emissivemap_fragment>", `#include <emissivemap_fragment>
  { vec3 I = normalize(vSdW - cameraPosition), D = vec3(I.x, abs(I.y), I.z); D += (1.0 - step(1e-4, abs(D))) * 1e-4;
    float fr = 0.05 + 0.5 * pow(clamp(1.0 - abs(I.y), 0.0, 1.0), 3.0);
    totalEmissiveRadiance += step(-0.5, vSdW.y) * uDim * fr * (uMirA.w * sdBox(vSdW, D, vec3(${BODY.x[0]}.0, 0.6, ${BODY.z[0]}), vec3(${BODY.x[1]}.0, ${BODY.y[1]}.0, ${BODY.z[1]})) * uMirA.rgb
      + uMirB.w * sdBox(vSdW - vec3(${B_AT[0]}.0, 0.0, 0.0), D, vec3(${BODY.x[0]}.0, 0.6, ${BODY.z[0]}), vec3(${BODY.x[1]}.0, ${BODY.y[1]}.0, ${BODY.z[1]})) * uMirB.rgb); }`);
  };
  mat.customProgramCacheKey = () => (o.mirror ? "sd087-oak" : "sd087-room");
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

/* ─────────────────────────────────────────── the breakfast that waits (no knife, no cutlery, anywhere) */
// WHERE NOTHING GOES: behind the toaster seen from az 40 … 70 (at x −70, z < −7), in front of the sockets, x 15 … 80 in front of z −10.
// The coffee pot against the window and the opened loaf on its board stand at the left edge of the first frame.
function breakfast(roomMat) {
  const g = new THREE.Group(), DEG = Math.PI / 180;
  const put = (geo, mat, parent = g) => { const m = new THREE.Mesh(geo, mat); m.castShadow = m.receiveShadow = true; parent.add(m); return m; };
  const at = (x, z, ry = 0) => { const o = new THREE.Group(); o.position.set(x, 0, z); o.rotation.y = ry * DEG; g.add(o); return o; };
  const r = rng(8790), V2 = (l) => l.map(([x, y]) => new THREE.Vector2(x, y));
  /* the coffee pot: eight flat sides, waisted, its handle, its spout, its knob */
  const alu = roomMat(null, { color: 0x9b9d9c, key: 0.55, patch: 1.3, rough: 0.3, metal: 0.45, env: 1 }), black = roomMat(null, { color: 0x1c1d1e, key: 0.6, patch: 1.2, rough: 0.4, env: 0.8 });
  const pot = at(-99, -9, 38), oct = (r0, r1, y0, y1) => new THREE.CylinderGeometry(r1, r0, y1 - y0, 8, 1).toNonIndexed().translate(0, (y0 + y1) / 2, 0);
  for (const q of [oct(5.4, 4.5, 0, 8), oct(4.0, 5.3, 10, 19)]) { q.computeVertexNormals(); put(q, alu, pot); }
  put(cyl(4.7, 2, 0.4, 48).translate(0, 9, 0), alu, pot); const lidG = oct(5.4, 1.1, 19.1, 21.3); lidG.computeVertexNormals(); put(lidG, alu, pot); put(new THREE.SphereGeometry(1.1, 20, 14).translate(0, 22, 0), black, pot);
  put(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[4.6, 18.2, 0], [8.6, 18.6, 0], [9.8, 17, 0], [9.2, 11, 0], [8.6, 8.4, 0]].map((p) => new THREE.Vector3(...p))), 32, 0.85, 12), black, pot);
  put(new THREE.ConeGeometry(1.7, 4.2, 4).rotateZ(1.0).translate(-5.4, 17.6, 0), alu, pot);
  /* the board, the loaf already opened: a crust that rises, two cuts across it, its crumb face, two slices lying in front */
  const wood = roomMat(planks(8791, 1, [150, 112, 74], [1, 1]), { key: 0.5, patch: 1.3, rough: 0.7 });
  const board = at(-73, 5, 14); put(boxAt([-15, 0, -9], [15, 1.7, 9], 0.7), wood, board); put(boxAt([14, 0.1, -2], [21, 1.6, 2], 0.7), wood, board);
  const crust = roomMat(null, { color: 0xffffff, key: 0.55, patch: 1.3, rough: 0.85 }), crumb = roomMat(null, { color: 0xffffff, key: 0.55, patch: 1.3, rough: 1 }); crust.vertexColors = crumb.vertexColors = true;
  const n3 = (x, y, z) => Math.sin(x * 1.7 + Math.sin(y * 2.3 + z)) * Math.sin(y * 1.9 + Math.sin(z * 1.3 + x * 0.7)) * Math.sin(z * 2.1 + x * 0.4);
  const section = (a, w, h) => { const c = Math.cos(a), s = Math.sin(a); return [w * Math.sign(c) * Math.pow(Math.abs(c), 0.8), s > 0 ? h * (0.4 + 0.6 * Math.pow(s, 0.85)) : h * 0.4 * (1 + Math.max(-1, 1.5 * s))]; };
  const loaf = (len, w, h, end) => { // along x, its open face at +x
    const NX = 60, NA = 56, P = [], C = [], I = [];
    for (let i = 0; i <= NX; i++) { const u = i / NX, k = Math.pow(Math.max(0, 1 - Math.pow(Math.max(0, 1 - u / end), 2.4)), 0.5); for (let j = 0; j <= NA; j++) { const a = (j / NA) * 2 * Math.PI, [z, y] = section(a, w * k, h * (0.3 + 0.7 * k)), x = -len / 2 + u * len, b = 0.22 * n3(x * 0.9, y * 0.9, z * 0.9), cutLine = Math.abs(((x + z * 0.5 + 40) % 6.5) - 3.25), split = y > h * 0.66 ? Math.exp(-((cutLine / 0.8) ** 2)) : 0; P.push(x, Math.max(0, y + b - 0.55 * split), z * (1 + 0.02 * b)); const f = Math.min(1, y / h), t = 0.75 + 0.25 * n3(x * 2.3, y * 2, z * 2.6), d = r() < 0.12 ? 1.25 : 1; C.push((0.4 + 0.12 * (1 - f) + 0.4 * split) * t * d, (0.2 + 0.1 * (1 - f) + 0.36 * split) * t * d, (0.085 + 0.06 * (1 - f) + 0.25 * split) * t * d); } }
    for (let i = 0; i < NX; i++) for (let j = 0; j < NA; j++) { const a = i * (NA + 1) + j, b = a + NA + 1; I.push(a, a + 1, b, b, a + 1, b + 1); }
    const q = new THREE.BufferGeometry(); q.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); q.setAttribute("color", new THREE.Float32BufferAttribute(C, 3)); q.setIndex(I); q.computeVertexNormals(); return q;
  };
  const face = (w, h, x) => { // the crumb: a disc of rings, pocked
    const NR = 22, NA = 56, P = [], C = [], I = []; for (let i = 0; i <= NR; i++) for (let j = 0; j <= NA; j++) { const [z, y] = section((j / NA) * 2 * Math.PI, w, h), k = i / NR, zz = z * k, yy = h * 0.42 + (y - h * 0.42) * k, hole = Math.max(0, n3(yy * 2.4, zz * 2.6, 3)) * (k < 0.93 ? 1 : 0), e = k > 0.94 ? 0.45 : 1 - 0.45 * hole; P.push(x - 0.35 * hole, yy, zz); C.push(0.95 * e, 0.72 * e * (k > 0.94 ? 0.7 : 1), 0.42 * e * (k > 0.94 ? 0.5 : 1)); }
    for (let i = 0; i < NR; i++) for (let j = 0; j < NA; j++) { const a = i * (NA + 1) + j, b = a + NA + 1; I.push(a, b, a + 1, b, b + 1, a + 1); } const q = new THREE.BufferGeometry(); q.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); q.setAttribute("color", new THREE.Float32BufferAttribute(C, 3)); q.setIndex(I); q.computeVertexNormals(); return q;
  };
  crust.side = crumb.side = THREE.DoubleSide;
  const bread = new THREE.Group(); bread.position.set(-3, 1.7, -1.5); board.add(bread); put(loaf(18, 5.8, 10, 0.34), crust, bread); put(face(5.8, 10, 9), crumb, bread);
  for (const [x, y, rz] of [[8.4, 1.7, 90], [10.4, 3.0, 78]]) { const s = new THREE.Group(); s.position.set(x + 4, y, 2.5); s.rotation.z = rz * DEG; board.add(s); put(loaf(1.3, 5.5, 9.6, 0.001), crust, s); put(face(5.5, 9.6, 0.65), crumb, s); put(face(5.5, 9.6, -0.65), crumb, s); }
  for (let i = 0; i < 26; i++) put(new THREE.IcosahedronGeometry(0.12 + r() * 0.22, 0).translate(4 + r() * 14, 1.85, -7 + r() * 14), wood, board); // crumbs
  /* the bowl: thick, glazed, a darker foot; the jam: its jar, its cloth-topped lid, its paper label (blank) */
  const glaze = roomMat(null, { color: 0xbfb9ac, key: 0.5, patch: 1.3, rough: 0.28, env: 0.9, double: true }), dark = roomMat(null, { color: 0x2b1a12, key: 0.6, patch: 1.2, rough: 0.2, env: 1 });
  const bowl = at(-97, 13); put(lathe(V2([[0.01, 0.4], [3.4, 0.4], [3.6, 0], [4.1, 0], [4.2, 1], [6.4, 3], [7.4, 5.8], [7.7, 8], [7.3, 8.1], [6.9, 5.9], [5.8, 3.4], [3.6, 1.9], [0.01, 1.7]]), 72), glaze, bowl); put(new THREE.CylinderGeometry(7, 6.8, 0.1, 48).translate(0, 6.3, 0), dark, bowl);
  const jar = at(-50, 17, 20), jam = roomMat(null, { color: 0x3a140c, key: 0.6, patch: 1.5, rough: 0.12, env: 1.3 }), paper = roomMat(null, { color: 0xc9c0ac, key: 0.5, patch: 1.2, rough: 0.9 }), lidM = roomMat(null, { color: 0xb8b2a4, key: 0.5, patch: 1.2, rough: 0.6 });
  put(lathe(V2([[0.01, 0], [3.4, 0], [3.8, 0.5], [3.8, 7.4], [3.3, 8.6], [3.3, 9], [0.01, 9]]), 64), jam, jar); put(cyl(3.65, 1.5, 0.25, 64).translate(0, 9.4, 0), lidM, jar); put(new THREE.CylinderGeometry(3.86, 3.86, 4, 40, 1, true, -0.2, 2).translate(0, 4, 0), paper, jar);
  /* the tea towel on the next drawer's bar: cloth, two woven bands */
  const tw = canvasTex(128, 256, (c, W, H) => { c.fillStyle = "rgb(196,188,172)"; c.fillRect(0, 0, W, H); c.fillStyle = "rgb(84,98,104)"; for (const [y, h] of [[0.8, 0.035], [0.86, 0.012], [0.9, 0.035]]) c.fillRect(0, H * y, W, H * h); for (let i = 0; i < 5000; i++) { c.fillStyle = r() < 0.5 ? "rgba(0,0,0,0.05)" : "rgba(255,255,255,0.05)"; c.fillRect(r() * W, r() * H, 1, 2); } });
  const cloth = new THREE.PlaneGeometry(1, 1, 40, 40), q = cloth.attributes.position; for (let i = 0; i < q.count; i++) { const u = q.getX(i), v = 0.5 - q.getY(i), d = v * 40; q.setXYZ(i, -30 + u * (19 - 2.5 * Math.min(1, v * 4)) + Math.sin(v * 5) * 0.5, -11 - d, 31.6 + (0.4 + 1.1 * v) * Math.sin(u * 13 + v * 1.4) + 0.4 * Math.sin(u * 29 + 1) * v); }
  cloth.computeVertexNormals(); put(cloth, roomMat(tw, { key: 0.42, patch: 0.9, rough: 0.95, double: true, low: [FLOOR, -10, 0.6] })); put(new THREE.CylinderGeometry(1.7, 1.7, 17, 20, 1, false).rotateZ(Math.PI / 2).translate(-30, -12.2, 30.4), roomMat(null, { color: 0xb4ac9c, key: 0.42, rough: 0.95 }));
  return g;
}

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

  const metro = metroTex(7102), metroBump = metroTex(7102, true), plaster = plasterTex(7103), floorT = floorTex(7105), oak = planks(8701, 6, [198, 172, 134], [1, 1]);
  oak.wrapS = oak.wrapT = THREE.RepeatWrapping;
  const PS = 200; // the plaster's span

  /* the materials */
  const tileMat = roomMat(metro, { color: 0x6d8088, key: 0.3, patch: 1.35, rough: 0.32, env: 0.5, bump: metroBump, bumpScale: 1.2, top: [26, 62, 0.62] });
  const wallMat = roomMat(plaster, { key: 0.32, patch: 1.2, top: [60, ROOM_H, 0.3] });
  const sideMat = roomMat(plaster, { key: 0.3, patch: 1.2, color: 0xf2eee6, top: [60, ROOM_H, 0.3], low: [FLOOR, 0, 0.7] });
  const ceilMat = roomMat(plaster, { key: 0.3, color: 0x77726a, top: [1e4, 2e4, 1] });
  const topMat = roomMat(oak, { color: 0xeadfce, key: 0.3, patch: 2.0, rough: 0.42, env: 0.6, mirror: true });
  const floorMat = roomMat(floorT, { key: 0.32, rough: 0.8, top: [1e4, 2e4, 1], fade: [150, 430, 0] });
  const FRONT = 0x4a5a60; // slate, matt
  const upperMat = roomMat(null, { color: FRONT, key: 0.42, patch: 0.9, rough: 0.75, top: [100, 140, 0.75] });
  const underMat = roomMat(null, { color: 0x6b706d, key: 0.4, rough: 0.8, env: 1 }); //     the upper cabinets' underside: where the steam spreads
  const lowerMat = roomMat(null, { color: FRONT, key: 0.42, patch: 0.9, rough: 0.75, low: [FLOOR, -10, 0.35] });
  const carcassMat = roomMat(null, { color: 0x3a3f3c, key: 0.3, rough: 0.8 });
  const plinthMat = roomMat(null, { color: 0x2a2d2c, key: 0.3, rough: 0.7 });
  const steelMat = roomMat(null, { color: 0xb8b8b4, key: 0.55, patch: 1.4, rough: 0.32, metal: 0.5, env: 1 }); // the handles: brushed steel
  const whiteMat = roomMat(null, { color: 0xf0e2c8, key: 0.5, patch: 1.3, rough: 0.5, env: 0.5 }); //          window frame, sill, socket, casings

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
  add(worldUV(boxAt([WORKTOP.x0, -WORKTOP.thick, WORKTOP.z0], [WORKTOP.x1 + 2, 0, WORKTOP.z1], 0.9), 130, 62, WORKTOP.x0, WORKTOP.z0), topMat, { cast: true });

  /* the base cabinets: carcass, plinth, a drawer and a door per unit, bar handles */
  const LZ = CABINETS.lower.z1, yTop = -WORKTOP.thick - 0.4, yPl = FLOOR + 10;
  add(boxAt([CABINETS.lower.x0, yPl, WALL.z], [RIGHT_X, yTop, LZ - 1.8], 0.2), carcassMat);
  add(boxAt([CABINETS.lower.x0, FLOOR, WALL.z], [RIGHT_X, yPl, LZ - 6], 0.2), plinthMat);
  const UNITS = [-120, -60, 0, 60, 120, 180, RIGHT_X];
  const gap = 0.3;
  const drawer = new THREE.Group(); // the cutlery drawer (unit 0): its front, its bar, its box — nothing in it is ever seen
  roomG.add(drawer);
  { const [a, b, c, d, e, h] = [DRAWER.x0 + 3, DRAWER.x1 - 3, yTop - 14, yTop - 5, LZ - 44, LZ - 1.8]; // four thin sides, a dark bottom
    add(boxAt([a, c, e], [a + 1.4, d, h], 0.3), whiteMat, { parent: drawer }); add(boxAt([b - 1.4, c, e], [b, d, h], 0.3), whiteMat, { parent: drawer }); add(boxAt([a, c, e], [b, d, e + 1.4], 0.3), whiteMat, { parent: drawer });
    add(boxAt([a, c, e], [b, c + 1, h], 0.2), carcassMat, { parent: drawer }); }
  for (let i = 0; i < UNITS.length - 1; i++) {
    const parent = i ? roomG : drawer;
    const x0 = UNITS[i] + gap, x1 = UNITS[i + 1] - gap, xm = (x0 + x1) / 2;
    add(boxAt([x0, yTop - 16, LZ - 1.8], [x1, yTop, LZ], 0.25), lowerMat, { parent }); // the drawer
    add(boxAt([x0, yPl + gap, LZ - 1.8], [x1, yTop - 16 - gap, LZ], 0.25), lowerMat); // the door
    const hw = Math.min(16, (x1 - x0) / 2 - 8);
    add(boxAt([xm - hw, yTop - 8.6, LZ], [xm + hw, yTop - 7.4, LZ + 2.6], 0.5), steelMat, { parent }); // the drawer's bar
    for (const x of [xm - hw + 0.6, xm + hw - 0.6]) add(boxAt([x - 0.5, yTop - 8.5, LZ], [x + 0.5, yTop - 7.5, LZ + 2.0], 0.3), steelMat, { parent });
  }

  /* the upper cabinets: carcass (its underside where the steam spreads), five doors, bar handles low */
  const U = CABINETS.upper;
  add(boxAt([U.x0, U.y0, U.z0], [RIGHT_X, U.y1, U.z1 - 1.8], 0.2), carcassMat);
  add(planeXZ(U.x0, RIGHT_X, U.z0, U.z1, U.y0 - 0.05, -1), underMat);
  // what makes it a cabinet from below: the light rail under the doors, the joints between the boxes, a batten along the wall
  add(boxAt([U.x0, U.y0 - 2.6, U.z1 - 4], [RIGHT_X, U.y0, U.z1 - 2], 0.25), upperMat);
  add(boxAt([U.x0, U.y0 - 2.6, U.z0], [U.x0 + 2, U.y0, U.z1 - 2], 0.25), upperMat);
  for (const x of [20, 80, 140, 200]) add(boxAt([x - 0.35, U.y0 - 0.35, U.z0], [x + 0.35, U.y0, U.z1 - 4], 0.1), carcassMat);
  add(boxAt([U.x0, U.y0 - 1.6, U.z0], [RIGHT_X, U.y0, U.z0 + 2], 0.2), carcassMat);
  add(planeZY(U.z0, U.z1, U.y0, U.y1, U.x0 - 0.05, -1), upperMat); // the end panel, seen from the window side
  const DOORS = [U.x0, 20, 80, 140, 200, RIGHT_X];
  for (let i = 0; i < DOORS.length - 1; i++) {
    const x0 = DOORS[i] + gap, x1 = DOORS[i + 1] - gap;
    add(boxAt([x0, U.y0, U.z1 - 1.8], [x1, U.y1, U.z1], 0.25), upperMat);
    const hx = i % 2 ? x0 + 4 : x1 - 4; // pairs: the handles meet in the middle
    add(boxAt([hx - 0.6, U.y0 + 4, U.z1], [hx + 0.6, U.y0 + 20, U.z1 + 2.6], 0.5), steelMat);
  }

  /* the light: the warm spill just inside the window; the dust turning in the beam */
  const spill = new THREE.PointLight(0xffe6c4, 0, 0, 2);
  spill.position.set(X + 14, W.y0 + 34, zc - 6);
  group.add(spill);
  const beam = makeMotes({ count: 130, seed: 7106, min: [0, -30, -26], size: [150, 60, 52], psize: [0.14, 0.34], color: BRAND.ink, drift: [1.1, -0.5, 0.3] });
  beam.points.quaternion.setFromUnitVectors(new THREE.Vector3(1, 0, 0), new THREE.Vector3(0.86, -0.34, -0.38).normalize());
  beam.points.position.set(X, W.y0 + 46, zc + 4);
  roomG.add(beam.points);
  roomG.add(breakfast(roomMat));
  // the linen curtain, drawn to the side of the window: the sky comes through it
  const linen = roomMat(plaster, { color: 0xd9cfbd, key: 0.3, rough: 1, double: true, top: [120, ROOM_H, 0.5] }); linen.emissive.setRGB(1, 0.86, 0.66);
  { const g = new THREE.PlaneGeometry(1, 146, 120, 24), q = g.attributes.position; for (let i = 0; i < q.count; i++) { const u = q.getX(i) + 0.5, v = q.getY(i) / 146 + 0.5, w = u * 44; q.setXYZ(i, X + 5.5 + (1.2 + 1.7 * (1 - v)) * Math.sin(w + 1.3 * Math.sin(u * 7 + v)) + 1.3 * Math.sin(w * 0.43 + 2) + 0.6 * Math.sin(w * 2.1 + v * 3), 134 + (v - 1) * 146, 71 + u * (28 + 5 * (1 - v))); } g.computeVertexNormals(); add(worldUV(g, PS), linen, { cast: true }); }
  add(cyl(1, WZ1 + 106, 0.2, 20).rotateX(Math.PI / 2).translate(X + 5.5, 135.5, (W.z0 + W.z1) / 2 + 6), steelMat);
  add(boxAt([X, FLOOR, WALL.z], [X + 1.4, FLOOR + 9, 450], 0.4), whiteMat); // the skirting board

  const A = {
    window: anchor(group, X - 9, (W.y0 + W.y1) / 2, zc),
    placard: anchor(group, 0, CABINETS.upper.y0, -8),
    tiroir: anchor(drawer, (DRAWER.x0 + DRAWER.x1) / 2, yTop - 8, LZ + 3),
  };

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
      underMat.emissive.setRGB(0.075 * bounce, 0.066 * bounce, 0.052 * bounce);
      setGlow(skyMat, 1.75 * (0.3 + 0.7 * p.sun) * Math.max(room, 0.4));
      linen.emissiveIntensity = 0.24 * sun;
      MIRROR.uMirA.value.w = Math.max(0, 1 - 1.6 * p.explode) * (1 - 0.6 * p.coupe) * (1 - 0.8 * p.xray);
      MIRROR.uMirB.value.w = p.second;
      beam.uniforms.uAmount.value = 0.3 * sun;
      beam.update(time, px, 1 / 30);

      drawer.position.z = p.tiroir * DRAWER.out;
    },
  };
}
