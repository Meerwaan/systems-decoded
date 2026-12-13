// DOSSIER 073 — THE BATHROOM. A real upstairs bathroom on a winter morning, back from holidays: warm-grey 60 × 60 porcelain
// stoneware on a screed and a concrete slab (the dark storey below), white 30 × 60 faience on the back wall (full height in
// the shower corner), painted plaster above it darkening toward the ceiling, the frosted window in the left wall and its LOW
// SUN, the extra-flat shower tray with its column (bar mixer, rail, round head) and THE RAIN, the wall-hung washbasin, its
// mixer and the mirror above it, the ceiling light, the door in the right wall onto a lit landing, the cabin suitcase.
// docs/073-decors.md « salle.js »; journal docs/journal/073-salle.md (reprise du 13/12: the 064 standard).
//
//   buildSalle() → { group, A, env, update(p, time, px) }
//   group   plan.js coordinates; world.js adds it to the scene
//   A       window (the pane's centre), door (its handle, on the leaf: it swings with it), bag (the suitcase's top), head (the
//           shower head), mixer, basin, tray (the tray's centre, on its top), floor (the middle of the sun's patch: on the tray)
//   env     the bathroom as an HDR panorama (the frosted window, the lit walls, the patch): every material of the room
//           reflects it; world.js may give it to the whole scene (scene.environment) so the porcelain and the chrome of the
//           system reflect the same room
//   p       room sun under wall door bag rain mood, and halfWC (optional: the WC's cut opens the floor on the window side)
//
// THE LIGHT. The sun is a real light that has a place (069's idiom): a warm spot far outside along SUN_DIR, entering ONLY
// through the window — an unseen screen (`sunOnly`) is pierced at the window's size, the frame and its glazing bars cast
// their shadow in the patch. It is LOW (≈ 35°): its beam crosses the whole room above the pan and lands on the SHOWER TRAY,
// the drain in the middle of the patch (the climax happens in the sun), climbing the foot of the right wall. The beam itself
// is a faint shaft with dust that lives in contre-jour; the rain lights up where it falls through it. The floor, the faience,
// the tray and the mirror reflect the frosted window — its cross included — exactly where a mirror-like surface would
// (`glint`: an analytic reflection of the pane's rectangle, blurred with the distance and the roughness).
// THE CUTS (CUT, exported). No glass, no wireframe: an architect's cutaway, SOLID. `under` 0 → 1 opens the floor through its
// whole build-up — tiles, adhesive, screed, the concrete slab with its aggregate and its rebars in section, the plaster skim
// of the ceiling below — by rectangles that grow from a seed: in front of the shower (the U under the drain, the 40 pipe to
// the stack), around the stack's crossing (with `wall`), and on the window side of the pan (with `halfWC`: the floor cut in
// the same plane as the pan, x 0). The tray loses its front-left corner (its resin in section); the pan and the tray keep
// their bearing. `wall` 0 → 1 opens the duct behind the back wall: faience, adhesive and plasterboard in section around
// the basin (it stays hung on its strip of wall), the block wall at the back, the stack inside on its clamps.
import * as THREE from "three";
import { BRAND } from "@kit/brand.js";
import { solid, glow, setGlow, anchor, box, cyl, lathe, plate } from "@kit/build3d.js";
import { makeMotes } from "@kit/atmo.js";
import { rng } from "@kit/rng.js";
import { FLOOR, ROOM, WALL, WINDOW, DOOR, BAG, TRAY, SHOWER, BASIN, STACK } from "./plan.js";

const DEG = Math.PI / 180;
const clamp01 = (x) => Math.min(1, Math.max(0, x));
const smooth = (a, b, x) => {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const f2 = (x) => x.toFixed(2); // a GLSL float literal

const X0 = ROOM.x0, X1 = ROOM.x1, ZB = ROOM.zBack, ZF = ROOM.zFront, H = ROOM.ceiling;
const FAR = ZF + 240; //   the floor runs on past the open side, into the dark
const ZBX = -112; //       the slab runs on behind the back wall, under the duct
const SLAB0 = FLOOR.slab[0]; // the slab's underside (−27): the build-up is 27 deep
const DEPTH = -SLAB0;
const FZ = WALL.face; //   the faience's face (−68)
const LIN = 2.6; //        the lining in section: faience 0.8 · adhesive 0.3 · plasterboard 1.5
const DUCT = { x: [26, 78], z: [-96, FZ - LIN] };
const Wn = WINDOW, WZ0 = Wn.centre[2] - Wn.w / 2, WZ1 = Wn.centre[2] + Wn.w / 2, WY0 = Wn.sill, WY1 = Wn.sill + Wn.h;
const WX = X0 - 12; //     the frosted pane's plane
const WYB = WY0 + 45.5; // the leaves' glazing bar
const TRAY_EDGE = TRAY.top + 0.5; // the tray's rim; its top falls to ≈ TRAY.top at the drain's hole (siphon.js seats its grille there)
const TRAY_HOLE = 5.6;
const [DX, , DZ] = SHOWER.at;
const trayY = (x, z) => TRAY_EDGE - 0.5 * (1 - clamp01(Math.max(Math.abs(x - DX), Math.abs(z - DZ)) / 43));

/**
 * THE CUTAWAY's geometry (plan.js frame, cm). Each opening is a rectangle that grows from its `seed` (a point) to `full`
 * with its number; the faces it cuts are drawn in section. siphon.js draws its pipes solid all the time: these openings are
 * what makes them seen.
 *   floor.*  [x0, z0, x1, z1] in plan, through the whole build-up (y 0 … −27): `shower` with under (the U under the drain at
 *            x 143–160, z −23, y −16 … 0, the 40 pipe to x 56 then back toward the stack), `stack` with under × wall (the
 *            stack's crossing of the slab, x 50 z −82), `wc` with under × halfWC (the window side of the pan, cut at x 0: the
 *            pan's outlet going down in the same plane as the pan's own section)
 *   tray     the tray's front-left corner taken away: x < xc and z > zc, from the corner `from` to `full` (under)
 *   wall.*   [x0, y0, x1, y1] on the back wall (z −68 → −70.6 in section, then the duct to z −96), with wall: `low` under the
 *            basin (the stack, the basin's waste going in at y 58), `side` left of the basin, `high` above it (the stack on
 *            up). The basin keeps its strip of wall x 41 … 98, y 64 … 92.
 */
export const CUT = {
  floor: {
    shower: { full: [24, -42, 181, 150], seed: [118, 34] },
    stack: { full: [29, -95, 75, -32], seed: [52, -70] },
    wc: { full: [X0 - 20, -64, 0, 36], seed: [0, -14] },
  },
  tray: { full: [168, -15], from: [TRAY.x[0] - 1, TRAY.z[1] + 1] },
  wall: {
    low: { full: [30, -1, 74, 64], seed: [52, 30] },
    side: { full: [30, 58, 41, 96], seed: [36, 60] },
    high: { full: [30, 92, 56.5, 206], seed: [50, 120] },
  },
  lining: [FZ, FZ - LIN],
  duct: DUCT,
};

/* ─────────────────────────────────────────── the sun (069's idiom) */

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
// The sun's direction (travelling INTO the room): a low winter sun (≈ 35°) through the window, across the room, onto the
// shower tray — the patch runs from x ≈ 76 to the right wall, the drain (155, −23) in its middle.
const SUN_DIR = new THREE.Vector3(1, -0.69, -0.05).normalize();
const SUN_K = 2.2; // the sun's strength (decay 0: irradiance = SUN_K × cos)
// retouche 13/12 (standard 064: the room in a warm half-light, the sun only in its beam and its patch): the studio's
// directionals and the room's panorama lit every wall as much as the hero — a beige veil, no blacks (p50 89 → 49 on « WC salle »)
const ROOM_KEY = 0.2; // × each surface's `key`: how much of the studio key / rim the walls take
const ROOM_ENV = 0.35; // × each surface's `env`: the panorama's diffuse lifted every wall; the window's glint stays (GLINT_GLSL)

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
const TILE_SPAN = 240; // the floor texture: 4 × 4 tiles of 60 cm
/** Warm-grey porcelain stoneware, 60 × 60, satin: each tile its own shade, a stone-like cloud and veins, cement joints. */
function tilesTex(seed) {
  const r = rng(seed);
  return canvasTex(2048, 2048, (g, W) => {
    const k = W / TILE_SPAN, t = FLOOR.tile * k, j = Math.max(3, FLOOR.joint * k);
    g.fillStyle = "rgb(104,98,90)"; // the grout: cement grey
    g.fillRect(0, 0, W, W);
    const n = Math.round(TILE_SPAN / FLOOR.tile);
    for (let i = 0; i < n; i++) for (let m = 0; m < n; m++) {
      const x0 = i * t + j / 2, y0 = m * t + j / 2, s = t - j;
      const v = 0.88 + r() * 0.2, warm = (r() - 0.5) * 10;
      g.fillStyle = `rgb(${Math.round(178 * v + warm)},${Math.round(170 * v + warm * 0.3)},${Math.round(158 * v - warm)})`;
      g.fillRect(x0, y0, s, s);
      g.save();
      g.beginPath();
      g.rect(x0, y0, s, s);
      g.clip();
      for (let c = 0; c < 7; c++) { // the body: a soft cloud
        const cx = x0 + r() * s, cy = y0 + r() * s, rad = s * (0.2 + r() * 0.5);
        const gr = g.createRadialGradient(cx, cy, 0, cx, cy, rad);
        const lt = r() < 0.5;
        gr.addColorStop(0, lt ? `rgba(255,250,240,${0.05 + r() * 0.07})` : `rgba(70,62,54,${0.05 + r() * 0.08})`);
        gr.addColorStop(1, "rgba(128,128,128,0)");
        g.fillStyle = gr;
        g.fillRect(x0, y0, s, s);
      }
      for (let c = 0; c < 3; c++) { // a few long soft veins (stone look)
        g.strokeStyle = r() < 0.5 ? `rgba(250,244,232,${0.05 + r() * 0.06})` : `rgba(80,72,62,${0.05 + r() * 0.06})`;
        g.lineWidth = 6 + r() * 22;
        g.beginPath();
        const a0 = r() * s, a1 = r() * s;
        g.moveTo(x0 - 20, y0 + a0);
        g.bezierCurveTo(x0 + s * 0.3, y0 + a0 + (r() - 0.5) * s, x0 + s * 0.7, y0 + a1 + (r() - 0.5) * s, x0 + s + 20, y0 + a1);
        g.stroke();
      }
      for (let p = 0; p < 1500; p++) {
        g.fillStyle = r() < 0.55 ? `rgba(58,52,46,${0.08 + r() * 0.14})` : `rgba(246,240,228,${0.06 + r() * 0.12})`;
        const d = 1 + r() * 2.2;
        g.fillRect(x0 + r() * s, y0 + r() * s, d, d);
      }
      g.restore();
      // the rectified edge: lit on one side, in shade on the other
      g.fillStyle = "rgba(255,250,240,0.22)";
      g.fillRect(x0, y0, s, 3);
      g.fillRect(x0, y0, 3, s);
      g.fillStyle = "rgba(40,36,32,0.25)";
      g.fillRect(x0, y0 + s - 3, s, 3);
      g.fillRect(x0 + s - 3, y0, 3, s);
    }
  });
}
// retouche 13/12 (standard 064, la bonde): the tray read as a blurred grey around the grille. It is now a TILED shower
// floor: 5 × 5 stone mosaic on its sloped bed, light grout — joints that catch the low sun, read at the bonde's scale
const MOSAIC = { tile: 5, joint: 0.32, span: 40 };
/** Warm sand-grey stone mosaic 5 × 5, each tesserae its own shade and grain, light-grey grout. */
function mosaicTex(seed) {
  const r = rng(seed);
  return canvasTex(2048, 2048, (g, W) => {
    const k = W / MOSAIC.span, t = MOSAIC.tile * k, j = MOSAIC.joint * k;
    g.fillStyle = "rgb(196,190,180)"; // the grout
    g.fillRect(0, 0, W, W);
    const n = Math.round(MOSAIC.span / MOSAIC.tile);
    for (let i = 0; i < n; i++) for (let m = 0; m < n; m++) {
      const x0 = i * t + j / 2, y0 = m * t + j / 2, s = t - j;
      const v = 0.8 + r() * 0.3, warm = (r() - 0.5) * 14;
      g.fillStyle = `rgb(${Math.round(150 * v + warm)},${Math.round(138 * v + warm * 0.4)},${Math.round(122 * v - warm * 0.5)})`;
      g.fillRect(x0, y0, s, s);
      g.save();
      g.beginPath();
      g.rect(x0, y0, s, s);
      g.clip();
      for (let c = 0; c < 3; c++) {
        const cx = x0 + r() * s, cy = y0 + r() * s, rad = s * (0.3 + r() * 0.5);
        const gr = g.createRadialGradient(cx, cy, 0, cx, cy, rad);
        gr.addColorStop(0, r() < 0.5 ? `rgba(255,246,230,${0.06 + r() * 0.08})` : `rgba(60,52,44,${0.06 + r() * 0.1})`);
        gr.addColorStop(1, "rgba(128,128,128,0)");
        g.fillStyle = gr;
        g.fillRect(x0, y0, s, s);
      }
      for (let p = 0; p < 260; p++) {
        g.fillStyle = r() < 0.55 ? `rgba(52,46,40,${0.1 + r() * 0.16})` : `rgba(248,242,230,${0.08 + r() * 0.12})`;
        const d = 1 + r() * 2;
        g.fillRect(x0 + r() * s, y0 + r() * s, d, d);
      }
      g.restore();
      g.fillStyle = "rgba(255,250,240,0.25)"; // the tesserae's rounded edge: lit on one side, in shade on the other
      g.fillRect(x0, y0, s, 4);
      g.fillRect(x0, y0, 4, s);
      g.fillStyle = "rgba(36,32,28,0.3)";
      g.fillRect(x0, y0 + s - 4, s, 4);
      g.fillRect(x0 + s - 4, y0, 4, s);
    }
  });
}
/**
 * A greyscale grid for the roughness or the bump of a tiling: `tile` and `joint` values (0–255); `tilt` > 0 gives each tile a
 * slight ramp of its own (bump: each tile reflects a little differently, the way real tiles do).
 */
function gridTex(seed, w, h, span, [tw, th], joint, tile, jointV, tilt = 0) {
  const r = rng(seed);
  return canvasTex(w, h, (g, W, Hh) => {
    const k = W / span[0], j = Math.max(2.5, joint * k);
    g.fillStyle = `rgb(${jointV},${jointV},${jointV})`;
    g.fillRect(0, 0, W, Hh);
    const nx = Math.round(span[0] / tw), ny = Math.round(span[1] / th);
    for (let i = 0; i < nx; i++) for (let m = 0; m < ny; m++) {
      const x0 = i * tw * k + j / 2, y0 = m * th * k + j / 2, sw = tw * k - j, sh = th * k - j;
      if (tilt > 0) {
        const a = r() * 2 * Math.PI, c = Math.cos(a), s = Math.sin(a);
        const lin = g.createLinearGradient(x0 + sw / 2 - c * sw / 2, y0 + sh / 2 - s * sh / 2, x0 + sw / 2 + c * sw / 2, y0 + sh / 2 + s * sh / 2);
        lin.addColorStop(0, `rgb(${tile - tilt},${tile - tilt},${tile - tilt})`);
        lin.addColorStop(1, `rgb(${tile},${tile},${tile})`);
        g.fillStyle = lin;
      } else {
        const v = Math.round(tile + (r() - 0.5) * 16);
        g.fillStyle = `rgb(${v},${v},${v})`;
      }
      g.fillRect(x0, y0, sw, sh);
    }
  }, false);
}
const FAI_SPAN = [240, 120]; // the faience texture: 4 × 4 tiles of 60 (wide) × 30 (tall)
/** White glazed faience, 60 × 30 laid horizontally, light grey joints, each tile's glaze a touch different. */
function faienceTex(seed) {
  const r = rng(seed);
  return canvasTex(2048, 1024, (g, W, H) => {
    const k = W / FAI_SPAN[0], tw = 60 * k, th = 30 * k, j = Math.max(3, 0.25 * k);
    g.fillStyle = "rgb(150,146,139)";
    g.fillRect(0, 0, W, H);
    for (let row = 0; row < 4; row++) for (let c = 0; c < 4; c++) {
      const x0 = c * tw + j / 2, y0 = row * th + j / 2, w = tw - j, h = th - j;
      const v = 0.95 + r() * 0.05;
      const lin = g.createLinearGradient(x0, y0, x0 + w * 0.3, y0 + h);
      lin.addColorStop(0, `rgb(${Math.round(240 * v)},${Math.round(237 * v)},${Math.round(230 * v)})`);
      lin.addColorStop(1, `rgb(${Math.round(226 * v)},${Math.round(222 * v)},${Math.round(214 * v)})`);
      g.fillStyle = lin;
      g.fillRect(x0, y0, w, h);
      g.fillStyle = "rgba(255,255,255,0.4)"; // the glaze rolls over the edge: a light lip on top, a shade under
      g.fillRect(x0, y0, w, 2);
      g.fillStyle = "rgba(90,86,80,0.2)";
      g.fillRect(x0, y0 + h - 2, w, 2);
    }
  });
}
function plasterTex(seed) {
  const r = rng(seed);
  return canvasTex(1024, 1024, (g, W, H) => {
    g.fillStyle = "rgb(232,226,214)";
    g.fillRect(0, 0, W, H);
    blots(g, W, H, r, 480, [24, 140], [0.015, 0.04], "255,252,244", "140,130,116"); // the roller's marks
    for (let i = 0; i < 24000; i++) {
      g.fillStyle = r() < 0.5 ? "rgba(120,112,100,0.06)" : "rgba(255,255,250,0.06)";
      g.fillRect(r() * W, r() * H, 1.5, 1.5);
    }
  });
}
/** The floor's build-up in section, top (y 0) to bottom (y −27), 120 cm wide: the tile's body under its glaze, the adhesive,
 *  the sand-cement screed, the concrete slab — aggregate, pores, two layers of rebar in section — and the plaster skim of
 *  the ceiling below. */
function strataTex(seed) {
  const r = rng(seed);
  return canvasTex(1024, 256, (g, W, Hh) => {
    const ky = Hh / DEPTH, kx = W / 120;
    const band = (y0, y1, col) => {
      g.fillStyle = col;
      g.fillRect(0, y0 * ky, W, (y1 - y0) * ky + 1);
    };
    band(0, 1, "rgb(182,173,160)");
    band(1, 1.4, "rgb(112,108,102)");
    band(1.4, 7, "rgb(184,177,164)");
    band(7, 26.2, "rgb(142,137,129)");
    band(26.2, 27, "rgb(206,200,190)");
    for (let i = 0; i < 9000; i++) { // the screed's sand
      g.fillStyle = r() < 0.5 ? "rgba(120,112,100,0.25)" : "rgba(235,228,214,0.25)";
      g.fillRect(r() * W, (1.5 + r() * 5.4) * ky, 1.5, 1.5);
    }
    for (let i = 0; i < 900; i++) { // the concrete's aggregate
      const x = r() * W, y = (7.4 + r() * 18.4) * ky, rad = (0.2 + r() * r() * 1.3) * kx, v = Math.round(100 + r() * 90);
      for (const dx of [-W, 0, W]) {
        g.fillStyle = `rgb(${v + 4},${v},${v - 6})`;
        g.beginPath();
        g.ellipse(x + dx, y, rad, rad * (0.6 + r() * 0.4), r() * Math.PI, 0, 2 * Math.PI);
        g.fill();
        g.strokeStyle = "rgba(60,56,50,0.35)";
        g.lineWidth = 1;
        g.stroke();
      }
    }
    for (let i = 0; i < 2500; i++) { // pores
      g.fillStyle = "rgba(50,46,42,0.45)";
      g.fillRect(r() * W, (7.2 + r() * 18.8) * ky, 1.5, 1.5);
    }
    for (const yy of [10, 23.5]) for (let x = 7.5; x < 120; x += 15) { // the rebars, in section
      const cx = x * kx, cy = yy * ky, rr = 0.6 * kx;
      g.fillStyle = "rgb(78,60,46)";
      g.beginPath();
      g.arc(cx, cy, rr, 0, 2 * Math.PI);
      g.fill();
      g.fillStyle = "rgba(200,170,140,0.5)";
      g.beginPath();
      g.arc(cx - rr * 0.3, cy - rr * 0.3, rr * 0.35, 0, 2 * Math.PI);
      g.fill();
    }
    g.fillStyle = "rgba(250,244,232,0.95)"; // the glaze's lip
    g.fillRect(0, 0, W, 2);
    g.fillStyle = "rgba(60,56,50,0.55)"; // the layers' contacts
    g.fillRect(0, 1.4 * ky, W, 1);
    g.fillRect(0, 7 * ky, W, 1.5);
    g.fillRect(0, 26.2 * ky, W, 1);
  });
}
/** Concrete blocks (the building's wall at the back of the duct): 50 × 20, mortar joints, a coarse face. */
function blockTex(seed) {
  const r = rng(seed);
  return canvasTex(512, 512, (g, W, Hh) => {
    const k = W / 100;
    g.fillStyle = "rgb(118,114,108)";
    g.fillRect(0, 0, W, Hh);
    for (let row = 0; row < 5; row++) for (let c = -1; c < 2; c++) {
      const x0 = (c * 50 + (row % 2) * 25) * k + 3, y0 = row * 20 * k + 3, v = 0.9 + r() * 0.15;
      g.fillStyle = `rgb(${Math.round(150 * v)},${Math.round(146 * v)},${Math.round(139 * v)})`;
      g.fillRect(x0, y0, 50 * k - 6, 20 * k - 6);
    }
    for (let i = 0; i < 16000; i++) {
      g.fillStyle = r() < 0.5 ? "rgba(70,66,60,0.3)" : "rgba(210,204,194,0.22)";
      g.fillRect(r() * W, r() * Hh, 1.5, 1.5);
    }
  });
}
/** Frosted glass lit by a low sun: a warm glow, brightest up and toward the sun's side, a fine grain (light, no view). */
function frostTex(seed) {
  const r = rng(seed);
  return canvasTex(256, 320, (g, W, H) => {
    const lin = g.createLinearGradient(0, H, 0, 0);
    lin.addColorStop(0, "rgb(226,206,178)");
    lin.addColorStop(1, "rgb(255,246,230)");
    g.fillStyle = lin;
    g.fillRect(0, 0, W, H);
    const gr = g.createRadialGradient(W * 0.55, H * 0.3, 0, W * 0.55, H * 0.3, W * 0.9);
    gr.addColorStop(0, "rgba(255,253,248,1)");
    gr.addColorStop(1, "rgba(255,252,244,0)");
    g.fillStyle = gr;
    g.fillRect(0, 0, W, H);
    for (let i = 0; i < 9000; i++) {
      g.fillStyle = r() < 0.5 ? "rgba(150,136,118,0.07)" : "rgba(255,255,255,0.08)";
      g.fillRect(r() * W, r() * H, 1, 1);
    }
  });
}
/**
 * The bathroom as an HDR panorama (equirectangular, half floats, linear): what a glazed or chromed surface of the room
 * mirrors — the frosted window very bright (and its cross), its warm spill on the left wall, the sun's patch on the tray,
 * the faience a lighter band, the ceiling and the open front dark. three converts it (PMREM) on first use.
 */
function bathEnv() {
  const W = 256, Hh = 128, data = new Uint16Array(W * Hh * 4);
  const C = new THREE.Vector3(55, 100, -10); // the room's middle
  const d = new THREE.Vector3(), spill = new THREE.Vector3(X0, 150, -10).sub(C).normalize();
  const patch = new THREE.Vector3(140, 4, -22).sub(C).normalize();
  const h = THREE.DataUtils.toHalfFloat;
  for (let j = 0; j < Hh; j++) for (let i = 0; i < W; i++) {
    const phi = ((i + 0.5) / W - 0.5) * 2 * Math.PI, lat = ((j + 0.5) / Hh - 0.5) * Math.PI;
    d.set(Math.cos(phi) * Math.cos(lat), Math.sin(lat), Math.sin(phi) * Math.cos(lat));
    let r = 0.07, g = 0.058, b = 0.046; // the walls, in their half-light
    if (d.y > 0.5) { r *= 0.45; g *= 0.45; b *= 0.45; } // the ceiling
    else if (d.y < -0.25) { r = 0.06; g = 0.052; b = 0.044; } // the floor
    if (d.z < -0.55 && d.y > -0.3 && d.y < 0.35) { r *= 1.6; g *= 1.6; b *= 1.6; } // the faience
    if (d.z > 0.5 && d.y > -0.25) { const k = 1.1 + 0.9 * Math.max(0, d.x); r *= k; g *= k; b *= k * 0.95; } // the room behind the camera (the door side a little lighter)
    const sp = Math.max(0, d.dot(spill)), pa = Math.max(0, d.dot(patch));
    const s1 = Math.pow(sp, 10) * 0.3, s2 = Math.pow(pa, 60) * 1.0;
    r += s1 * 1.0 + s2 * 1.0; g += s1 * 0.85 + s2 * 0.88; b += s1 * 0.68 + s2 * 0.72;
    if (d.x < -0.2) { // the window, projected on the left wall's plane as seen from the middle of the room
      const t = (X0 - C.x) / d.x, y = C.y + d.y * t, z = C.z + d.z * t, e = 2.5;
      const m = smooth(-e, e, y - WY0) * smooth(-e, e, WY1 - y) * smooth(-e, e, z - WZ0) * smooth(-e, e, WZ1 - z);
      const bars = (Math.abs(z - Wn.centre[2]) < 3.5 || Math.abs(y - WYB) < 1.5) ? 0.25 : 1;
      r += m * bars * 3.6; g += m * bars * 3.2; b += m * bars * 2.6;
    }
    const o = (j * W + i) * 4;
    data[o] = h(r);
    data[o + 1] = h(g);
    data[o + 2] = h(b);
    data[o + 3] = h(1);
  }
  const t = new THREE.DataTexture(data, W, Hh, THREE.RGBAFormat, THREE.HalfFloatType);
  t.mapping = THREE.EquirectangularReflectionMapping;
  t.colorSpace = THREE.LinearSRGBColorSpace;
  t.magFilter = t.minFilter = THREE.LinearFilter;
  t.needsUpdate = true;
  return t;
}

/* ─────────────────────────────────────────── the room's material: key turned down, top darkened, the cuts, the glint */

// shared by every material of the room: the light of the room (`room`), the window's reflection, the cutaways
const SHARED = { uDim: { value: 1 }, uGlintCol: { value: new THREE.Color(0, 0, 0) } };
const V4 = () => new THREE.Vector4(1e5, 1e5, 1e5, 1e5);
const CUTU = { uFC: { value: [V4(), V4(), V4()] }, uWC: { value: [V4(), V4(), V4()] }, uTC: { value: new THREE.Vector2(-1e5, 1e5) } };
const LIGHTS = THREE.ShaderChunk.lights_fragment_begin.replace(
  "getDirectionalLightInfo( directionalLight, directLight );",
  "getDirectionalLightInfo( directionalLight, directLight );\n\t\tdirectLight.color *= uKey;",
);
const CUT_GLSL = /* glsl */ `
uniform vec4 uFC[3]; uniform vec4 uWC[3]; uniform vec2 uTC;
bool sdInF(vec3 p, float e) {
  for (int i = 0; i < 3; i++) { vec4 r = uFC[i]; if (p.x > r.x + e && p.x < r.z - e && p.z > r.y + e && p.z < r.w - e) return true; }
  return false;
}
bool sdInW(vec3 p, float e) {
  for (int i = 0; i < 3; i++) { vec4 r = uWC[i]; if (p.x > r.x + e && p.x < r.z - e && p.y > r.y + e && p.y < r.w - e) return true; }
  return false;
}
float sdTrayY(vec2 q) { return ${f2(TRAY_EDGE)} - 0.5 * (1.0 - clamp(max(abs(q.x - (${f2(DX)})), abs(q.y - (${f2(DZ)}))) / 43.0, 0.0, 1.0)); }
`;
const DISCARD = {
  floor: "if (sdInF(vSdW, 0.0)) discard;",
  floorCap: `if (sdInF(vSdW, 0.03) || vSdW.x < ${f2(X0 - 0.02)} || vSdW.x > ${f2(X1 + 0.02)} || vSdW.z < ${f2(ZBX - 0.02)} || vSdW.z > ${f2(FAR + 0.02)}) discard;`,
  wall: "if (sdInW(vSdW, 0.0)) discard;",
  wallCap: `if (sdInW(vSdW, 0.03) || vSdW.y < 0.02 || vSdW.y > ${f2(H)} || vSdW.x < ${f2(X0)} || vSdW.x > ${f2(X1)}) discard;`,
  tray: "if (vSdW.x < uTC.x && vSdW.z > uTC.y) discard;",
  trayCap: "if (vSdW.y > sdTrayY(vSdW.xz) + 0.02) discard;",
};
// the frosted pane's reflection: the reflected ray meets the window's plane inside its rectangle (blurred with the distance
// travelled and the surface's roughness, the cross of the frame darker), Fresnel-weighted
const GLINT_GLSL = /* glsl */ `
{
  vec3 nW = normalize(inverseTransformDirection(normal, viewMatrix));
  vec3 Vd = normalize(vSdW - cameraPosition);
  vec3 Rr = reflect(Vd, nW);
  if (Rr.x < -0.02) {
    float tq = (${f2(WX)} - vSdW.x) / Rr.x;
    vec3 hq = vSdW + Rr * tq;
    float bq = 0.8 + tq * uBlur;
    float m = smoothstep(-bq, bq, hq.y - ${f2(WY0)}) * smoothstep(-bq, bq, ${f2(WY1)} - hq.y)
            * smoothstep(-bq, bq, hq.z - (${f2(WZ0)})) * smoothstep(-bq, bq, ${f2(WZ1)} - hq.z);
    float bars = (0.25 + 0.75 * smoothstep(3.5 - bq, 3.5 + bq, abs(hq.z - (${f2(Wn.centre[2])}))))
               * (0.25 + 0.75 * smoothstep(1.5 - bq, 1.5 + bq, abs(hq.y - ${f2(WYB)})));
    float fr = 0.04 + 0.96 * pow(clamp(1.0 + dot(Vd, nW), 0.0, 1.0), 5.0);
    reflectedLight.indirectSpecular += uGlintCol * (uGlint * m * bars * fr);
  }
}
`;
// retouche 13/12 (standard 064, le U plein): the section face behind the U (CUT.floor.shower, z −42, y 0 … −27) takes the
// room's warm light falling into the opening — brightest at its top edge, where the tiles meet it (uWarm ∝ room)
const WARM_GLSL = "totalEmissiveRadiance += diffuseColor.rgb * vec3(1.0, 0.74, 0.5) * uWarm * (0.3 + 0.7 * smoothstep(-27.0, 0.0, vSdW.y));";
let ENV = null; // the panorama, made once by buildSalle
/**
 * A surface of the room. `key`: how much of the studio's directional lights it takes (the sun spot and the point lights
 * always at full) · `top` [y0, y1, k]: darkened toward k between y0 and y1 · `fade` [a, b]: to black along +z from a to b ·
 * `dimK`: how much `room` dims it (the cut faces keep most of their light: the section reads while the room recedes) ·
 * `cut`: which cutaway discards it (DISCARD) · `glint` / `blur`: the window's reflection · `uv`: "strata" (the floor's
 * build-up by world height) or "lining" (the back wall's lining by depth) · `halo`: the tray's white around its drain.
 */
function roomMat(map, o = {}) {
  const mat = new THREE.MeshStandardMaterial({ color: o.color ?? 0xffffff, map, roughness: o.rough ?? 0.92, metalness: o.metal ?? 0 });
  if (o.roughMap) { mat.roughnessMap = o.roughMap; mat.roughness = 1; }
  if (o.bumpMap) { mat.bumpMap = o.bumpMap; mat.bumpScale = o.bump ?? 1; }
  if (o.double) mat.side = THREE.DoubleSide;
  const u = {
    uKey: { value: (o.key ?? 0.42) * ROOM_KEY },
    uTop: { value: new THREE.Vector3(...(o.top ?? [1e4, 2e4, 1])) },
    uFade: { value: new THREE.Vector2(...(o.fade ?? [1e5, 2e5])) },
    uDimK: { value: o.dimK ?? 1 },
    uGlint: { value: o.glint ?? 0 },
    uBlur: { value: o.blur ?? 0.1 },
    uHalo: { value: 0 },
    uWarm: { value: 0 },
  };
  mat.envMap = ENV;
  mat.envMapIntensity = (o.env ?? 0.35) * ROOM_ENV;
  mat.userData.u = u;
  mat.userData.finish = false;
  const key = ["sd073", o.cut ?? "-", o.uv ?? "-", o.glint ? "g" : "-", o.halo ? "h" : "-", o.warm ? "w" : "-"].join(".");
  mat.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u, SHARED, CUTU);
    s.vertexShader = "varying vec3 vSdW;\n" + s.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\n  vSdW = (modelMatrix * vec4(transformed, 1.0)).xyz;");
    let map = "#include <map_fragment>";
    if (o.uv === "strata") map = `diffuseColor *= texture2D(map, vec2((vSdW.x + vSdW.z) / 120.0, clamp((vSdW.y - (${f2(SLAB0)})) / ${f2(DEPTH)}, 0.004, 0.996)));`;
    if (o.uv === "lining") {
      map = `{ float dq = ${f2(FZ)} - vSdW.z;
        vec3 cq = dq < 0.8 ? vec3(0.85, 0.83, 0.79) : dq < 1.1 ? vec3(0.30, 0.29, 0.27) : dq < ${f2(LIN - 0.12)} ? vec3(0.70, 0.68, 0.63) : vec3(0.42, 0.33, 0.22);
        diffuseColor.rgb *= cq; }`;
    }
    s.fragmentShader =
      "uniform float uDim, uKey, uDimK, uGlint, uBlur, uHalo, uWarm; uniform vec3 uTop, uGlintCol; uniform vec2 uFade; varying vec3 vSdW;\n" + CUT_GLSL +
      s.fragmentShader
        .replace("#include <clipping_planes_fragment>", "#include <clipping_planes_fragment>\n  " + (o.cut ? DISCARD[o.cut] : ""))
        .replace(
          "#include <map_fragment>",
          `${map}
  diffuseColor.rgb *= mix(1.0, uTop.z, smoothstep(uTop.x, uTop.y, vSdW.y)) * mix(1.0, uDim, uDimK) * (1.0 - smoothstep(uFade.x, uFade.y, vSdW.z));
  diffuseColor.rgb *= 1.0 - uHalo * smoothstep(10.0, 36.0, length(vSdW.xz - vec2(${f2(DX)}, ${f2(DZ)})));`,
        )
        .replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\n" + (o.warm ? WARM_GLSL : ""))
        .replace("#include <lights_fragment_begin>", LIGHTS)
        .replace("#include <lights_fragment_end>", "#include <lights_fragment_end>\n" + (o.glint ? GLINT_GLSL : ""));
  };
  mat.customProgramCacheKey = () => key;
  return mat;
}

/* ─────────────────────────────────────────── geometry helpers (transforms baked, UVs from world centimetres) */

function worldUV(geo, sx, sy = sx, ox = 0, oy = 0) {
  const p = geo.attributes.position, n = geo.attributes.normal, uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) {
    const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)), az = Math.abs(n.getZ(i));
    let a, b;
    if (ay >= ax && ay >= az) [a, b] = [p.getX(i), -p.getZ(i)];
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
const planeXZ = (x0, x1, z0, z1, y, face = 1, sx = 1, sz = 1) => {
  const g = new THREE.PlaneGeometry(x1 - x0, z1 - z0, sx, sz);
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
/** A rounded rectangle (THREE.Shape) in the plate's plane; `rA` the corners at y0, `rB` those at y1. */
function roundRect(x0, y0, x1, y1, rA, rB = rA) {
  const s = new THREE.Shape();
  s.moveTo(x0 + rA, y0);
  s.lineTo(x1 - rA, y0);
  s.quadraticCurveTo(x1, y0, x1, y0 + rA);
  s.lineTo(x1, y1 - rB);
  s.quadraticCurveTo(x1, y1, x1 - rB, y1);
  s.lineTo(x0 + rB, y1);
  s.quadraticCurveTo(x0, y1, x0, y1 - rB);
  s.lineTo(x0, y0 + rA);
  s.quadraticCurveTo(x0, y0, x0 + rA, y0);
  return s;
}
/** A plate drawn in plan: the shape's (x, y) is the world's (x, −z), extruded upward from y0 by h. */
const plan = (shape, y0, h, o) => plate(shape, h, o).rotateX(-Math.PI / 2).translate(0, y0, 0);
/** A unit quad spanning [0, 1]² of its local x-y (the cut faces: placed and sized every frame). */
const UNIT = new THREE.PlaneGeometry(1, 1).translate(0.5, 0.5, 0);

/* ─────────────────────────────────────────── the shower tray: its top falls 5 mm toward the drain */

function trayGeometry() {
  const s = roundRect(TRAY.x[0], -TRAY.z[1], TRAY.x[1], -TRAY.z[0], 2.5);
  const hole = new THREE.Path();
  hole.absarc(DX, -DZ, TRAY_HOLE, 0, 2 * Math.PI, true);
  s.holes.push(hole);
  const geo = plan(s, 0, TRAY_EDGE, { bevel: 1.2, round: 3, curveSegments: 40 });
  const p = geo.attributes.position, n = geo.attributes.normal;
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i);
    if (y > TRAY_EDGE - 1.6) p.setY(i, y - (TRAY_EDGE - trayY(p.getX(i), p.getZ(i))));
  }
  // the flat top's triangles take their tilted face's normal (the bevel's keep their own)
  const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3();
  for (let i = 0; i + 2 < p.count; i += 3) {
    if (n.getY(i) < 0.99 || n.getY(i + 1) < 0.99 || n.getY(i + 2) < 0.99) continue;
    a.fromBufferAttribute(p, i);
    b.fromBufferAttribute(p, i + 1);
    c.fromBufferAttribute(p, i + 2);
    c.sub(b);
    a.sub(b);
    c.cross(a).normalize();
    if (c.y < 0) c.negate();
    for (let k = 0; k < 3; k++) n.setXYZ(i + k, c.x, c.y, c.z);
  }
  return geo;
}

/* ─────────────────────────────────────────── the rain: streaks of water, lit where they fall through the sun */

const HEAD_R = 10; // the round head, Ø 20
const RAIN_AXIS = new THREE.Vector3(-0.05, -0.95, 0.3).normalize(); // the head tilted a little toward the room
// is a point in the sun's beam? (back along the sun to the window's plane, inside its rectangle)
const BEAM_GLSL = /* glsl */ `
float sdInBeam(vec3 p, vec3 sd) {
  float tt = max((p.x - (${f2(WX)})) / max(sd.x, 0.05), 0.0);
  vec3 q = p - sd * tt;
  return smoothstep(${f2(WY0 - 3)}, ${f2(WY0 + 3)}, q.y) * (1.0 - smoothstep(${f2(WY1 - 3)}, ${f2(WY1 + 3)}, q.y))
       * smoothstep(${f2(WZ0 - 3)}, ${f2(WZ0 + 3)}, q.z) * (1.0 - smoothstep(${f2(WZ1 - 3)}, ${f2(WZ1 + 3)}, q.z));
}
`;

function makeRain() {
  const r = rng(735);
  const ND = 320, NS = 150, N = ND + NS;
  const base = new THREE.PlaneGeometry(1, 1);
  const geo = new THREE.InstancedBufferGeometry();
  geo.index = base.index;
  geo.setAttribute("position", base.attributes.position);
  geo.instanceCount = N;
  const O = new Float32Array(N * 3), V = new Float32Array(N * 3), T = new Float32Array(N * 3);
  const G = 981;
  const u = new THREE.Vector3(1, 0, 0).cross(RAIN_AXIS).normalize();
  const w = new THREE.Vector3().crossVectors(RAIN_AXIS, u).normalize();
  const face = new THREE.Vector3(...SHOWER.head).addScaledVector(RAIN_AXIS, 1.2);
  const land = [];
  const o = new THREE.Vector3(), d = new THREE.Vector3(), q = new THREE.Vector3();
  for (let i = 0; i < ND; i++) {
    const a = r() * 2 * Math.PI, rr = Math.sqrt(r()) * (HEAD_R - 2.2);
    o.copy(face).addScaledVector(u, Math.cos(a) * rr).addScaledVector(w, Math.sin(a) * rr);
    const b = r() * 2 * Math.PI, sp = 0.03 + 0.09 * Math.sqrt(r());
    d.copy(RAIN_AXIS).addScaledVector(u, Math.cos(b) * sp).addScaledVector(w, Math.sin(b) * sp).normalize();
    d.addScaledVector(q.copy(o).sub(face), 0.012).normalize(); // the spray opens a little
    const speed = 175 + r() * 45;
    const vy = d.y * speed;
    const floorY = TRAY_EDGE - 0.1;
    const tau = (vy + Math.sqrt(vy * vy + 2 * G * (o.y - floorY))) / G;
    O.set([o.x, o.y, o.z], i * 3);
    V.set([d.x * speed, vy, d.z * speed], i * 3);
    T.set([tau, r(), 0.55 + 0.45 * r()], i * 3);
    land.push([o.x + d.x * speed * tau, trayY(o.x + d.x * speed * tau, o.z + d.z * speed * tau) + 0.15, o.z + d.z * speed * tau]);
  }
  for (let i = ND; i < N; i++) {
    const L = land[Math.floor(r() * ND)];
    const a = r() * 2 * Math.PI, h = 15 + r() * 40, vy = 45 + r() * 65;
    O.set(L, i * 3);
    V.set([Math.cos(a) * h, vy, Math.sin(a) * h], i * 3);
    T.set([(2 * vy) / G, r(), 0.4 + 0.4 * r()], i * 3);
  }
  geo.setAttribute("aO", new THREE.InstancedBufferAttribute(O, 3));
  geo.setAttribute("aV", new THREE.InstancedBufferAttribute(V, 3));
  geo.setAttribute("aT", new THREE.InstancedBufferAttribute(T, 3));
  const uniforms = {
    uTime: { value: 0 },
    uAmount: { value: 0 },
    uSun: { value: 0 }, //       how much the sun lights what falls through its beam
    uSunDir: { value: SUN_DIR.clone() },
    uDt: { value: 0.03 }, //     the streak: where the drop was 1/33 s ago
    uW: { value: 0.16 }, //      its width in cm (never under 2 px)
    uView: { value: new THREE.Vector2(BRAND.W, BRAND.H) },
    uColor: { value: new THREE.Color(BRAND.ink).multiplyScalar(1.4) },
    uSunCol: { value: new THREE.Color(0xffe2bc).multiplyScalar(2.6) },
  };
  const mat = new THREE.ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    vertexShader: /* glsl */ `
      uniform float uTime, uAmount, uDt, uW, uSun; uniform vec2 uView; uniform vec3 uSunDir;
      attribute vec3 aO, aV, aT; varying float vA; varying float vX; varying float vY; varying float vS;
      ${BEAM_GLSL}
      vec3 at(float t) { return aO + aV * t + vec3(0.0, -490.5 * t * t, 0.0); }
      void main() {
        float life = max(aT.x, 0.02);
        float tau = fract(uTime / life + aT.y) * life;
        vec3 p1 = at(tau);
        vec3 p0 = at(max(tau - uDt, 0.0));
        float along = position.x + 0.5;
        vec4 m0 = modelViewMatrix * vec4(p0, 1.0);
        vec4 m1 = modelViewMatrix * vec4(p1, 1.0);
        vec4 c0 = projectionMatrix * m0;
        vec4 c1 = projectionMatrix * m1;
        float ok = (c0.w > 1.0 && c1.w > 1.0) ? 1.0 : 0.0;
        vec2 s0 = c0.xy / max(c0.w, 1.0) * uView * 0.5;
        vec2 s1 = c1.xy / max(c1.w, 1.0) * uView * 0.5;
        vec2 dd = s1 - s0;
        float L = length(dd);
        vec2 dir = L > 0.01 ? dd / L : vec2(0.0, 1.0);
        vec2 perp = vec2(-dir.y, dir.x);
        vec4 c = mix(c0, c1, along);
        float depth = max(-mix(m0.z, m1.z, along), 1.0);
        float wpx = max(2.0, uW * projectionMatrix[1][1] * uView.y * 0.5 / depth);
        c.xy += perp * position.y * wpx / (uView * 0.5) * c.w;
        gl_Position = c;
        float k = tau / life;
        vA = uAmount * aT.z * ok * smoothstep(0.0, 0.08, k) * (1.0 - smoothstep(0.8, 1.0, k)) * min(1.0, 2.0 / wpx + 0.35);
        vS = uSun * sdInBeam(p1, uSunDir);
        vX = along;
        vY = position.y * 2.0;
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor, uSunCol; varying float vA; varying float vX; varying float vY; varying float vS;
      void main() {
        float a = vA * (1.0 - vY * vY) * (0.25 + 0.75 * vX);
        gl_FragColor = vec4((uColor * (1.0 - 0.5 * vS) + uSunCol * vS) * a, 1.0);
      }`,
  });
  const m = new THREE.Mesh(geo, mat);
  m.frustumCulled = false;
  m.renderOrder = 6;
  return { mesh: m, uniforms };
}

/** The sheet of water on the tray, running toward the drain: soft rings that travel inward, brighter in the sun's patch. */
function makeFilm() {
  const geo = planeXZ(TRAY.x[0] + 2, TRAY.x[1] - 2, TRAY.z[0] + 2, TRAY.z[1] - 2, 0, 1, 44, 44);
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) p.setY(i, trayY(p.getX(i), p.getZ(i)) + 0.06);
  const uniforms = {
    uTime: { value: 0 }, uAmount: { value: 0 }, uSun: { value: 0 }, uSunDir: { value: SUN_DIR.clone() },
    uColor: { value: new THREE.Color(BRAND.ink) }, uSunCol: { value: new THREE.Color(0xffe2bc) }, uC: { value: new THREE.Vector2(DX, DZ) },
  };
  const mat = new THREE.ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
    vertexShader: /* glsl */ `
      varying vec3 vP;
      void main() { vP = (modelMatrix * vec4(position, 1.0)).xyz; gl_Position = projectionMatrix * viewMatrix * vec4(vP, 1.0); }`,
    fragmentShader: /* glsl */ `
      uniform float uTime, uAmount, uSun; uniform vec3 uColor, uSunCol, uSunDir; uniform vec2 uC; varying vec3 vP;
      ${BEAM_GLSL}
      void main() {
        if (vP.x < uTC.x && vP.z > uTC.y) discard;
        vec2 q = vP.xz - uC;
        float r = length(q);
        float th = atan(q.y, q.x);
        float w = sin(r * 0.55 + uTime * 7.0 + 1.1 * sin(th * 3.0 + r * 0.12) + 0.7 * sin(th * 5.0 - uTime * 1.3));
        float ring = pow(clamp(0.5 + 0.5 * w, 0.0, 1.0), 5.0);
        float m = (1.0 - smoothstep(18.0, 40.0, r)) * smoothstep(5.8, 9.0, r);
        float s = uSun * sdInBeam(vP, uSunDir);
        gl_FragColor = vec4((uColor + uSunCol * 0.9 * s) * uAmount * m * (0.04 + 0.2 * ring), 1.0);
      }`,
  });
  mat.uniforms.uTC = CUTU.uTC;
  mat.fragmentShader = "uniform vec2 uTC;\n" + mat.fragmentShader;
  const m = new THREE.Mesh(geo, mat);
  m.renderOrder = 5;
  return { mesh: m, uniforms };
}

/** The sun's shaft: the window's opening swept along SUN_DIR down to the tray. Additive, faint, brightest where the eye looks
 *  INTO the sun (contre-jour), a hint of it from the side; softened at both ends; a place of light (the window → the
 *  patch), never a veil. */
function makeShaft([x, y0, z0], [, y1, z1]) {
  const L = 380;
  const geo = new THREE.BoxGeometry(1, 1, 1).translate(0.5, 0, 0); // x: along the sun 0 … 1; y, z: across −0.5 … 0.5
  const u = { uAmount: { value: 0 }, uSun: { value: SUN_DIR.clone() }, uColor: { value: new THREE.Color(0xffe4c2) } };
  const mat = new THREE.ShaderMaterial({
    uniforms: u,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.BackSide, // its far walls: one layer, and it still reads with the camera inside it
    vertexShader: /* glsl */ `
      uniform vec3 uSun; varying vec3 vL; varying vec3 vW;
      void main() {
        vL = position;
        vec3 p = vec3(${f2(x)}, ${f2(y0)} + (position.y + 0.5) * ${f2(y1 - y0)}, ${f2(z0)} + (position.z + 0.5) * ${f2(z1 - z0)})
               + uSun * position.x * ${f2(L)};
        vW = p;
        gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
      }`,
    fragmentShader: /* glsl */ `
      uniform float uAmount; uniform vec3 uSun, uColor; varying vec3 vL; varying vec3 vW;
      void main() {
        vec3 toEye = normalize(cameraPosition - vW);
        float back = clamp(dot(toEye, -uSun), 0.0, 1.0);              // looking up the beam toward the window
        float glowK = 0.04 + 0.12 * pow(back, 3.0); // retouche 13/12: 0.05 + 0.24 washed the top of the contre-jour frames (climax, WC salle)
        float ends = smoothstep(0.0, 0.1, vL.x) * (1.0 - smoothstep(0.7, 1.0, vL.x));
        float floorCut = smoothstep(4.0, 30.0, vW.y);                 // it dies on the tray, where the patch takes over
        gl_FragColor = vec4(uColor * uAmount * glowK * ends * floorCut, 1.0);
      }`,
  });
  const m = new THREE.Mesh(geo, mat);
  m.frustumCulled = false;
  m.renderOrder = 4;
  return { mesh: m, uniforms: u };
}

/* ─────────────────────────────────────────── the room */

export function buildSalle() {
  const group = new THREE.Group();
  group.name = "salle";
  ENV = ENV ?? bathEnv();
  const PS = 200; // the plaster texture spans 200 cm
  const tiles = tilesTex(731);
  const tilesRough = gridTex(741, 1024, 1024, [TILE_SPAN, TILE_SPAN], [FLOOR.tile, FLOOR.tile], FLOOR.joint, 112, 245);
  const tilesBump = gridTex(742, 1024, 1024, [TILE_SPAN, TILE_SPAN], [FLOOR.tile, FLOOR.tile], FLOOR.joint, 255, 40, 14);
  const faience = faienceTex(732);
  const faiRough = gridTex(743, 1024, 512, FAI_SPAN, [60, 30], 0.25, 26, 235);
  const faiBump = gridTex(744, 1024, 512, FAI_SPAN, [60, 30], 0.25, 255, 60, 10);
  const plaster = plasterTex(733);
  const strata = strataTex(734);
  strata.wrapT = THREE.ClampToEdgeWrapping;
  const blocks = blockTex(738);
  const dimmed = []; // [material, its colour at room 1]: the fittings dim with the room
  const fit = (m, env = 0.6) => {
    m.envMap = ENV;
    m.envMapIntensity = env;
    m.userData.finish = false;
    dimmed.push([m, m.color.clone()]);
    return m;
  };

  /* THE FLOOR: satin stoneware on screed on a slab, cut open by `under`; under it the dark storey below */
  const floorMat = roomMat(tiles, {
    key: 0.34, roughMap: tilesRough, bumpMap: tilesBump, bump: 2, env: 0.45, glint: 0.9, blur: 0.11, fade: [ZF + 10, FAR], cut: "floor",
  });
  group.add(mesh(worldUV(planeXZ(X0, X1, ZB, FAR, 0), TILE_SPAN, TILE_SPAN, X0, -ZB), floorMat));
  // the slab's top behind the back wall: the duct's floor (seen only through the cut wall)
  const ductFloor = roomMat(blocks, { key: 0.5, color: 0x8a867f, cut: "floor" });
  group.add(mesh(worldUV(planeXZ(DUCT.x[0], DUCT.x[1], DUCT.z[0], FZ, 0), 100), ductFloor));
  // the build-up in section: on the building's edges (the window side seen from outside) and on every face of the cuts
  const strataMat = roomMat(strata, { key: 0.95, uv: "strata", rough: 0.88, env: 0.25, dimK: 0.25, fade: [ZF + 10, FAR], cut: "floorCap", double: true });
  group.add(mesh(planeZY(ZBX, FAR, SLAB0, 0, X0, -1), strataMat));
  group.add(mesh(planeZY(ZBX, FAR, SLAB0, 0, X1, 1), strataMat));
  group.add(mesh(planeXY(X0, X1, SLAB0, 0, ZBX, -1), strataMat));
  const floorCaps = [];
  for (let i = 0; i < 3; i++) {
    const caps = [0, Math.PI, Math.PI / 2, -Math.PI / 2].map((ry) => {
      const c = mesh(UNIT, strataMat);
      c.rotation.y = ry;
      c.visible = false;
      group.add(c);
      return c;
    });
    floorCaps.push(caps);
  }
  // the shower opening's back face (+z, at z0): the room's warm light in it
  const strataWarm = roomMat(strata, { key: 0.95, uv: "strata", rough: 0.88, env: 0.25, dimK: 0.25, fade: [ZF + 10, FAR], cut: "floorCap", double: true, warm: true });
  floorCaps[0][0].material = strataWarm;
  // the storey below: its ceiling (the slab's underside, plastered) and its walls, in the dark
  const belowMat = roomMat(plaster, { key: 0.24, color: 0x6a665f, cut: "floor" });
  group.add(mesh(worldUV(planeXZ(X0, X1, ZBX, ZF, SLAB0, -1), PS), belowMat));
  const belowWallMat = roomMat(plaster, { key: 0.2, color: 0x55524c, top: [-160, -40, 1.6] });
  group.add(mesh(worldUV(planeZY(ZBX, ZF, -300, SLAB0, X0, 1), PS), belowWallMat));
  group.add(mesh(worldUV(planeZY(ZBX, ZF, -300, SLAB0, X1, -1), PS), belowWallMat));
  group.add(mesh(worldUV(planeXY(X0, X1, -300, SLAB0, ZBX, 1), PS), belowWallMat));

  /* THE BACK WALL (z −68): glazed faience up to 120 (210 in the shower corner), paint above; cut open by `wall` */
  const backFai = roomMat(faience, {
    key: 0.26, roughMap: faiRough, bumpMap: faiBump, bump: 1.2, env: 0.55, glint: 1.4, blur: 0.025, top: [70, 230, 0.35], cut: "wall",
  });
  const backPaint = roomMat(plaster, { key: 0.24, color: 0xd8d0c4, top: [110, 248, 0.16], cut: "wall" });
  const xs = TRAY.x[0]; // where the faience steps up: the shower corner
  group.add(mesh(worldUV(planeXY(X0, xs, 0, WALL.faience, FZ), FAI_SPAN[0], FAI_SPAN[1], X0, 0), backFai));
  group.add(mesh(worldUV(planeXY(xs, X1, 0, 210, FZ), FAI_SPAN[0], FAI_SPAN[1], X0, 0), backFai));
  group.add(mesh(worldUV(planeXY(X0, xs, WALL.faience, H, FZ), PS), backPaint));
  group.add(mesh(worldUV(planeXY(xs, X1, 210, H, FZ), PS), backPaint));
  // the faience's edge trim (a satin aluminium angle): along its top, and up the step
  const trimMat = roomMat(null, { color: 0xc4c1b9, rough: 0.32, metal: 0.3, key: 0.8, env: 0.8, cut: "wall" });
  group.add(
    mesh(boxAt([X0, WALL.faience - 0.4, FZ], [xs, WALL.faience + 0.4, FZ + 0.9], 0.2), trimMat),
    mesh(boxAt([xs - 0.4, WALL.faience, FZ], [xs + 0.4, 210, FZ + 0.9], 0.2), trimMat),
    mesh(boxAt([xs, 209.6, FZ], [X1, 210.4, FZ + 0.9], 0.2), trimMat),
  );
  // the lining in section (faience, adhesive, plasterboard) on the opening's four sides
  const liningMat = roomMat(null, { key: 1, uv: "lining", rough: 0.6, env: 0.3, dimK: 0.25, cut: "wallCap", double: true });
  const wallCaps = [];
  for (let i = 0; i < 3; i++) {
    const caps = [[-Math.PI / 2, 0], [Math.PI / 2, 0], [0, Math.PI / 2], [0, -Math.PI / 2]].map(([rx, ry]) => {
      const c = mesh(UNIT, liningMat);
      c.rotation.set(rx, ry, 0);
      c.visible = false;
      group.add(c);
      return c;
    });
    wallCaps.push(caps);
  }
  // THE DUCT behind it (seen only through the cut): the building's block wall at its back, plasterboard on its sides
  const ductBack = roomMat(blocks, { key: 1, color: 0xc4beb4, top: [130, 260, 0.4], dimK: 0.1 });
  group.add(mesh(worldUV(planeXY(DUCT.x[0], DUCT.x[1], SLAB0, H + 30, DUCT.z[0]), 100), ductBack));
  const ductSide = roomMat(null, { key: 0.8, color: 0xa09684, top: [130, 260, 0.4], dimK: 0.1 });
  group.add(mesh(planeZY(DUCT.z[0], DUCT.z[1], 0, H + 30, DUCT.x[0], 1), ductSide));
  group.add(mesh(planeZY(DUCT.z[0], DUCT.z[1], 0, H + 30, DUCT.x[1], -1), ductSide));
  // the stack's two clamps (galvanised collar, threaded rod into the blocks, its plate)
  const galva = fit(solid(0x9a9ea2, { metal: 0.45, rough: 0.35 }), 0.8);
  for (const y of [36, 168]) {
    group.add(mesh(new THREE.TorusGeometry(STACK.r + 0.45, 0.45, 10, 40).rotateX(Math.PI / 2).translate(STACK.x, y, STACK.z), galva, { cast: true }));
    group.add(mesh(boxAt([STACK.x - 1.2, y - 0.9, STACK.z - STACK.r - 2.4], [STACK.x + 1.2, y + 0.9, STACK.z - STACK.r - 0.2], 0.3), galva));
    group.add(mesh(cyl(0.45, DUCT.z[0] + STACK.r - STACK.z + 2.4, 0.1, 12).rotateX(Math.PI / 2).translate(STACK.x, y, (STACK.z - STACK.r - 2.4 + DUCT.z[0]) / 2), galva));
    group.add(mesh(cyl(2.4, 0.5, 0.15, 24).rotateX(Math.PI / 2).translate(STACK.x, y, DUCT.z[0] + 0.25), galva));
  }

  /* THE SIDE WALLS AND THE CEILING: planes facing in, casting nothing */
  const sideMat = roomMat(plaster, { key: 0.24, color: 0xd2cabd, top: [110, 248, 0.16] });
  const ceilMat = roomMat(plaster, { key: 0.22, color: 0x8a847a });
  const REV = 20;
  // the left wall and its window opening, the reveal (under, over, either side)
  for (const [z0, z1, y0, y1] of [[ZB, ZF, 0, WY0], [ZB, ZF, WY1, H], [ZB, WZ0, WY0, WY1], [WZ1, ZF, WY0, WY1]]) group.add(mesh(worldUV(planeZY(z0, z1, y0, y1, X0, 1), PS), sideMat));
  const revealMat = roomMat(plaster, { key: 0.3, color: 0xe2dace });
  group.add(mesh(worldUV(planeXZ(X0 - REV, X0, WZ0, WZ1, WY1, -1), PS), revealMat));
  group.add(mesh(worldUV(planeXY(X0 - REV, X0, WY0, WY1, WZ0, 1), PS), revealMat));
  group.add(mesh(worldUV(planeXY(X0 - REV, X0, WY0, WY1, WZ1, -1), PS), revealMat));
  // the right wall: the faience of the shower corner, the paint, the door's opening and its reveal
  const DZ0 = DOOR.z[0], DZ1 = DOOR.z[1], DH = DOOR.h, DREV = 12;
  const sideFai = roomMat(faience, { key: 0.26, roughMap: faiRough, bumpMap: faiBump, bump: 1.2, env: 0.55, glint: 1.4, blur: 0.025, top: [70, 230, 0.4] });
  group.add(mesh(worldUV(planeZY(ZB, TRAY.z[1], 0, 210, X1, -1), FAI_SPAN[0], FAI_SPAN[1], ZB, 0), sideFai));
  // what stands proud of the right wall (trims, skirting, the door): hidden when the camera is beyond that wall (the
  // climax is filmed from there, through the shower corner, in contre-jour: the planes of the wall already vanish)
  const rightSide = [];
  const right = (m) => (rightSide.push(m), m);
  const trimSide = roomMat(null, { color: 0xc4c1b9, rough: 0.32, metal: 0.3, key: 0.8, env: 0.8 });
  group.add(right(mesh(boxAt([X1 - 0.9, 209.6, ZB], [X1, 210.4, TRAY.z[1]], 0.2), trimSide)));
  group.add(right(mesh(boxAt([X1 - 0.9, 0, TRAY.z[1] - 0.4], [X1, 210, TRAY.z[1] + 0.4], 0.2), trimSide)));
  for (const [z0, z1, y0, y1] of [[ZB, TRAY.z[1], 210, H], [TRAY.z[1], DZ0, 0, H], [DZ0, DZ1, DH, H], [DZ1, ZF, 0, H]]) group.add(mesh(worldUV(planeZY(z0, z1, y0, y1, X1, -1), PS), sideMat));
  group.add(mesh(worldUV(planeXY(X1, X1 + DREV, 0, DH, DZ0, 1), PS), sideMat));
  group.add(mesh(worldUV(planeXY(X1, X1 + DREV, 0, DH, DZ1, -1), PS), sideMat));
  group.add(mesh(worldUV(planeXZ(X1, X1 + DREV, DZ0, DZ1, DH, -1), PS), sideMat));
  group.add(mesh(worldUV(planeXZ(X0, X1, ZB, ZF, H, -1), PS), ceilMat));
  // the tiled skirting (8 cm, the floor's tile) along the painted walls
  const skirtMat = roomMat(tiles, { key: 0.34, rough: 0.6, env: 0.4, cut: "floor" });
  group.add(mesh(worldUV(boxAt([X0, 0, ZB], [X0 + 0.9, 8, ZF], 0.15), TILE_SPAN, TILE_SPAN, ZB, 0), skirtMat));
  for (const [z0, z1] of [[TRAY.z[1], DZ0 - 7], [DZ1 + 7, ZF]]) group.add(right(mesh(worldUV(boxAt([X1 - 0.9, 0, z0], [X1, 8, z1], 0.15), TILE_SPAN, TILE_SPAN, ZB, 0), skirtMat)));
  // the ceiling light: a flush opal disc on its white base (off: the morning does the lighting)
  const opal = fit(solid(0xe9e5dc, { rough: 0.35 }), 0.5);
  group.add(mesh(cyl(17, 1.2, 0.4, 64).translate(60, H - 0.6, 40), opal));
  group.add(mesh(cyl(15, 3.2, 1.2, 64).translate(60, H - 2.6, 40), opal));

  /* THE SUN: a spot far outside along SUN_DIR, through the window only (the screen and the frame: sunOnly) */
  const win = new THREE.Vector3(X0 - 10, Wn.centre[1], Wn.centre[2]);
  const sunHome = win.clone().addScaledVector(SUN_DIR, -700);
  const spot = new THREE.SpotLight(0xfff0dc, 0, 0, 0.17, 0.35, 0);
  spot.position.copy(sunHome);
  spot.target.position.copy(win).addScaledVector(SUN_DIR, 200);
  spot.castShadow = true;
  spot.shadow.mapSize.setScalar(2048);
  spot.shadow.bias = -0.0002;
  spot.shadow.normalBias = 0.4;
  spot.shadow.camera.near = 400;
  spot.shadow.camera.far = 1300;
  group.add(spot, spot.target);
  // the window: a white frame, two leaves, a glazing bar across each; the sill; the frosted pane, glowing
  const frameMat = fit(solid(0xeae6de, { rough: 0.42 }), 0.5);
  const FX = [X0 - 13, X0 - 8];
  const bar = (z0, z1, y0, y1) => {
    const g = boxAt([FX[0], y0, z0], [FX[1], y1, z1], 0.4);
    group.add(mesh(g, frameMat));
    group.add(sunOnly(new THREE.Mesh(g), spot));
  };
  bar(WZ0, WZ1, WY0, WY0 + 5.5);
  bar(WZ0, WZ1, WY1 - 5, WY1);
  bar(WZ0, WZ0 + 5, WY0, WY1);
  bar(WZ1 - 5, WZ1, WY0, WY1);
  bar(Wn.centre[2] - 3.5, Wn.centre[2] + 3.5, WY0, WY1);
  bar(WZ0 + 5, Wn.centre[2] - 3.5, WYB - 1.5, WYB + 1.5);
  bar(Wn.centre[2] + 3.5, WZ1 - 5, WYB - 1.5, WYB + 1.5);
  const sillMat = fit(solid(0xe0dbd1, { rough: 0.38 }), 0.6);
  group.add(mesh(boxAt([X0 - 13, WY0 - 3, WZ0 - 4], [X0 + 5, WY0, WZ1 + 4], 0.5), sillMat, { cast: true }));
  const skyMat = glow(BRAND.ink, 2.2);
  skyMat.map = frostTex(736);
  group.add(new THREE.Mesh(new THREE.PlaneGeometry(Wn.w, Wn.h).rotateY(Math.PI / 2).translate(WX, WY0 + Wn.h / 2, Wn.centre[2]), skyMat));
  for (const [z0, z1, y0, y1] of [[-300, 600, -200, WY0], [-300, 600, WY1, 500], [-300, WZ0, WY0, WY1], [WZ1, 600, WY0, WY1]]) {
    group.add(sunOnly(new THREE.Mesh(planeZY(z0, z1, y0, y1, X0 - 18, 1)), spot));
  }
  // the light the window lets in: a spill just inside it (its reveal, the left wall, the cistern's flank), a soft fill a
  // metre in, and the warm bounce off the sun's patch on the tray (the shower corner, the right wall)
  const spill = new THREE.PointLight(0xffe4c4, 0, 0, 2);
  spill.position.set(X0 + 6, WY0 + 30, Wn.centre[2]);
  const fill = new THREE.PointLight(0xffe8cc, 0, 0, 2);
  fill.position.set(X0 + 40, 235, 60);
  const bounce = new THREE.PointLight(0xffdcb4, 0, 0, 2);
  bounce.position.set(150, 60, 30);
  // with the duct open: a soft fill in front of the opening, low (the basin's shadow would leave the stack in the dark)
  const ductFill = new THREE.PointLight(0xfff0e0, 0, 0, 2);
  ductFill.position.set(52, 30, -36);
  group.add(spill, fill, bounce, ductFill);
  // dust turning in the beam (it says where the light is)
  const beam = makeMotes({ count: 460, seed: 737, min: [20, -36, -30], size: [330, 72, 60], psize: [0.2, 0.5], color: BRAND.ink, drift: [1.0, -0.5, 0.4] });
  beam.points.quaternion.setFromUnitVectors(new THREE.Vector3(1, 0, 0), SUN_DIR);
  beam.points.position.set(X0, Wn.centre[1], Wn.centre[2]);
  group.add(beam.points);
  const shaft = makeShaft([WX + 2, WY0, WZ0], [WX + 2, WY1, WZ1]);
  group.add(shaft.mesh);

  /* THE SHOWER: the extra-flat tray (its corner cut by `under`), the bar mixer, the column and its round head, the rain */
  const trayGeo = worldUV(trayGeometry(), MOSAIC.span, MOSAIC.span, DX, -DZ);
  const mosaic = mosaicTex(745);
  const mosRough = gridTex(746, 1024, 1024, [MOSAIC.span, MOSAIC.span], [MOSAIC.tile, MOSAIC.tile], MOSAIC.joint, 96, 238);
  const mosBump = gridTex(747, 1024, 1024, [MOSAIC.span, MOSAIC.span], [MOSAIC.tile, MOSAIC.tile], MOSAIC.joint, 255, 30, 18);
  const trayMat = roomMat(mosaic, {
    color: 0xffffff, roughMap: mosRough, bumpMap: mosBump, bump: 2.2, key: 0.85, env: 0.3, glint: 0.6, blur: 0.06, halo: true, cut: "tray",
  }); // retouche 13/12: the tiled shower floor (was a plain 0xd6d2ca resin, rough 0.55)
  const TRAY_WHITE = trayMat.color.clone();
  group.add(mesh(trayGeo, trayMat, { cast: true }));
  // the tray's resin in section, where its corner is taken away
  const trayCapMat = roomMat(null, { color: 0xd2cdc3, rough: 0.8, key: 1, env: 0.3, dimK: 0.25, cut: "trayCap", double: true });
  const trayCaps = [0, -Math.PI / 2].map((ry) => {
    const c = mesh(UNIT, trayCapMat);
    c.rotation.y = ry;
    c.visible = false;
    group.add(c);
    return c;
  });
  const chrome = fit(solid(0xc8ccd0, { metal: 0.5, rough: 0.14 }), 1.1);
  const chromeDark = fit(solid(0x2a2d30, { rough: 0.5 }), 0.4);
  const [MX, MY, MZw] = SHOWER.mixer;
  const MZ = MZw + 6; // the bar mixer's axis, 6 cm off the faience
  group.add(mesh(cyl(2.7, 26, 0.5, 48).rotateZ(Math.PI / 2).translate(MX, MY, MZ), chrome, { cast: true }));
  for (const s of [-1, 1]) {
    const knob = lathe([[0, -2.5], [3.4, -2.5], [3.6, -1.6], [3.6, 1.6], [3.3, 2.5], [0, 2.5]], 48, { bevel: 0.3, round: 2 });
    group.add(mesh(knob.rotateZ(Math.PI / 2).translate(MX + s * 15.5, MY, MZ), chrome, { cast: true }));
    group.add(mesh(cyl(1.1, 6, 0.2, 24).rotateX(Math.PI / 2).translate(MX + s * 7.5, MY, MZw + 3), chrome, { cast: true }));
    group.add(mesh(cyl(3, 1, 0.3, 32).rotateX(Math.PI / 2).translate(MX + s * 7.5, MY, MZw + 0.5), chrome));
  }
  for (let i = -1; i <= 1; i++) group.add(mesh(cyl(3.7, 0.3, 0.1, 48).rotateZ(Math.PI / 2).translate(MX + 15.5 + i * 0.9, MY, MZ), chromeDark)); // knob grip rings
  const [HX, HY, HZ] = SHOWER.head;
  const top = HY + 6;
  group.add(mesh(cyl(1.1, top - MY - 2.7, 0.2, 32).translate(MX, (MY + 2.7 + top) / 2, MZ), chrome, { cast: true }));
  group.add(mesh(cyl(1.3, 2.4, 0.3, 32).translate(MX, MY + 3.6, MZ), chrome));
  group.add(mesh(boxAt([MX - 1.2, 168, MZw], [MX + 1.2, 171, MZ], 0.4), chrome));
  group.add(mesh(cyl(2.6, 0.8, 0.2, 32).rotateX(Math.PI / 2).translate(MX, 169.5, MZw + 0.4), chrome));
  const armLen = HZ - MZ + 4;
  group.add(mesh(cyl(1.0, armLen, 0.2, 32).rotateX(Math.PI / 2).translate(MX, top, MZ + armLen / 2), chrome, { cast: true }));
  group.add(mesh(new THREE.SphereGeometry(1.25, 24, 12).translate(MX, top, MZ), chrome));
  const head = new THREE.Group();
  head.position.set(HX, HY, HZ);
  head.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), RAIN_AXIS);
  group.add(head);
  head.add(mesh(lathe([[0, 0], [HEAD_R - 0.3, 0], [HEAD_R, 0.4], [HEAD_R - 0.6, 1.6], [3, 2.6], [1.4, 3.6], [0, 3.6]], 72, { bevel: 0.3, round: 2 }), chrome, { cast: true }));
  head.add(mesh(cyl(HEAD_R - 1.4, 0.2, 0.05, 72).translate(0, -0.05, 0), chromeDark)); // the nozzle plate
  const nozzle = new THREE.CylinderGeometry(0.28, 0.28, 0.25, 8);
  const studs = [];
  for (const [rr, n] of [[2.2, 8], [4.2, 14], [6.2, 20], [7.9, 26]]) for (let i = 0; i < n; i++) {
    const a = (i / n) * 2 * Math.PI + rr;
    studs.push(nozzle.clone().translate(Math.cos(a) * rr, -0.2, Math.sin(a) * rr));
  }
  head.add(mesh(mergeAll(studs), chrome));
  const rain = makeRain();
  group.add(rain.mesh);
  const film = makeFilm();
  group.add(film.mesh);

  /* THE WASHBASIN on the back wall (it stays hung on its strip of wall when the duct opens), its mixer, the mirror */
  const [BX, BY] = BASIN.at;
  const bz0 = FZ, bz1 = FZ + BASIN.d, bx0 = BX - BASIN.w / 2, bx1 = BX + BASIN.w / 2;
  const bowlC = [BX, BY, (bz0 + bz1) / 2 + 3];
  const bShape = roundRect(bx0, -bz1, bx1, -bz0, 9, 1);
  const bHole = new THREE.Path();
  bHole.absellipse(bowlC[0], -bowlC[2], 20, 13, 0, 2 * Math.PI, true);
  bShape.holes.push(bHole);
  const basinMat = fit(solid(0xf2efe9, { rough: 0.22, coat: 0.5 }), 0.7);
  const bowlMat = fit(solid(0xebe7e0, { rough: 0.22, double: true }), 0.6);
  group.add(mesh(plan(bShape, BY - 14, 14, { bevel: 1.4, round: 3, curveSegments: 48 }), basinMat, { cast: true }));
  group.add(mesh(new THREE.SphereGeometry(1, 64, 24, 0, 2 * Math.PI, Math.PI / 2, Math.PI / 2).scale(20, 11, 13).translate(bowlC[0], BY - 0.6, bowlC[2]), bowlMat));
  group.add(mesh(cyl(1.9, 0.5, 0.15, 32).translate(bowlC[0], BY - 11.4, bowlC[2]), chrome));
  const tapZ = bz0 + 5;
  group.add(mesh(cyl(2.4, 11, 0.4, 40, 2.1).translate(BX, BY + 5.5, tapZ), chrome, { cast: true }));
  group.add(mesh(boxAt([BX - 1.1, BY + 8.5, tapZ], [BX + 1.1, BY + 10.4, tapZ + 12], 0.9), chrome, { cast: true }));
  group.add(mesh(boxAt([BX - 0.7, BY + 11, tapZ - 7], [BX + 0.7, BY + 12.2, tapZ + 1], 0.5).rotateX(-12 * DEG), chrome, { cast: true }));
  // the mirror (right of the duct's opening: it never hangs over it), its thin aluminium frame
  const MR = [57.5, 97, 104, 170];
  const mirror = roomMat(null, { color: 0xb4b8ba, metal: 1, rough: 0.1, key: 1, env: 1.6, glint: 3, blur: 0.004 });
  group.add(mesh(boxAt([MR[0], MR[2], FZ], [MR[1], MR[3], FZ + 0.6], 0.1), mirror));
  const mFrame = fit(solid(0xb6b3ac, { metal: 0.4, rough: 0.3 }), 0.8);
  for (const g of [
    boxAt([MR[0] - 0.8, MR[2] - 0.8, FZ], [MR[1] + 0.8, MR[2], FZ + 1], 0.2), boxAt([MR[0] - 0.8, MR[3], FZ], [MR[1] + 0.8, MR[3] + 0.8, FZ + 1], 0.2),
    boxAt([MR[0] - 0.8, MR[2], FZ], [MR[0], MR[3], FZ + 1], 0.2), boxAt([MR[1], MR[2], FZ], [MR[1] + 0.8, MR[3], FZ + 1], 0.2),
  ]) group.add(mesh(g, mFrame));

  /* THE DOOR in the right wall: painted wood, its casing, a lever handle; behind it, the landing */
  const doorMat = fit(solid(0xe9e5dd, { rough: 0.5 }), 0.5);
  for (const g of [
    boxAt([X1 - 1.6, 0, DZ0 - 7], [X1, DH + 7, DZ0], 0.4), boxAt([X1 - 1.6, 0, DZ1], [X1, DH + 7, DZ1 + 7], 0.4), boxAt([X1 - 1.6, DH, DZ0 - 7], [X1, DH + 7, DZ1 + 7], 0.4),
  ]) group.add(right(mesh(g, doorMat, { cast: true })));
  const doorPivot = new THREE.Group();
  doorPivot.position.set(...DOOR.hinge);
  group.add(right(doorPivot));
  const doorW = DZ1 - DZ0;
  doorPivot.add(mesh(boxAt([-4, 0.6, 0.3], [0, DH - 0.4, doorW - 0.3], 0.5), doorMat, { cast: true }));
  const grooveMat = fit(solid(0xcfcac1, { rough: 0.6 }), 0.4);
  for (const y of [70, 140]) doorPivot.add(mesh(boxAt([-4.15, y - 0.4, 6], [-3.9, y + 0.4, doorW - 6], 0.1), grooveMat));
  const handleMat = fit(solid(0xa9adb1, { metal: 0.5, rough: 0.28 }), 1);
  const hz = doorW - 7;
  doorPivot.add(mesh(cyl(2.6, 1, 0.3, 32).rotateZ(Math.PI / 2).translate(-4.5, 100, hz), handleMat));
  doorPivot.add(mesh(cyl(1, 5, 0.2, 24).rotateZ(Math.PI / 2).translate(-7, 100, hz), handleMat, { cast: true }));
  doorPivot.add(mesh(boxAt([-10.4, 99, hz - 12], [-8.6, 101, hz + 0.5], 0.8), handleMat, { cast: true }));
  doorPivot.add(mesh(cyl(1.5, 0.8, 0.2, 24).rotateZ(Math.PI / 2).translate(-4.4, 86, hz), handleMat));
  const landing = new THREE.Group();
  const LX = X1 + DREV, LX1 = LX + 170, LZ0 = DZ0 - 50, LZ1 = DZ1 + 50;
  const landFloor = roomMat(tiles, { key: 0.45, rough: 0.7, color: 0xd2c6b2 });
  const landWall = roomMat(plaster, { key: 0.4, color: 0xd8d0c2, top: [60, 240, 0.25], env: 0.3 });
  landing.add(mesh(worldUV(planeXZ(X1, LX1, LZ0, LZ1, 0), TILE_SPAN, TILE_SPAN, X1, ZB), landFloor));
  landing.add(mesh(worldUV(planeZY(LZ0, LZ1, 0, H, LX1, -1), PS), landWall));
  landing.add(mesh(worldUV(planeXY(LX, LX1, 0, H, LZ0, 1), PS), landWall));
  landing.add(mesh(worldUV(planeXY(LX, LX1, 0, H, LZ1, -1), PS), landWall));
  landing.add(mesh(worldUV(planeXZ(LX, LX1, LZ0, LZ1, H, -1), PS), ceilMat));
  group.add(landing);
  // retouche 13/12 (standard 064, la porte): the landing's lamp, at the suitcase's height — the landing lit behind the door
  // (contre-jour), a warm rim on the suitcase; on only while the door is open (its reach stops short of the shower)
  const landLamp = new THREE.PointLight(0xffdcb0, 0, 260, 2);
  landLamp.position.set(LX + 70, 110, (DZ0 + DZ1) / 2);
  group.add(landLamp);

  /* THE SUITCASE: cabin size, hard shell, anthracite, its handle out */
  const bagG = new THREE.Group();
  bagG.position.set(BAG.at[0], 0, BAG.at[2]);
  bagG.rotation.y = BAG.rotY * DEG;
  group.add(bagG);
  const [BW, BH, BD] = BAG.size;
  const shellMat = solid(0x858b91, { rough: 0.36, coat: 0.5 }); // retouche 13/12: medium satin grey (was anthracite 0x3a3f45: a silhouette on the dark)
  const darkMat = solid(0x1a1c1f, { rough: 0.6 });
  const aluMat = solid(0xa4a8ac, { metal: 0.5, rough: 0.3 });
  const bagMats = [shellMat, darkMat, aluMat];
  const SHELL = shellMat.color.clone();
  for (const m of bagMats) {
    m.userData.finish = false;
    m.transparent = true;
    m.envMap = ENV;
    m.envMapIntensity = 0.8;
  }
  const bagMeshes = [];
  const bagAdd = (g, m) => {
    const x = mesh(g, m, { cast: true });
    bagMeshes.push(x);
    bagG.add(x);
    return x;
  };
  const by0 = 6, by1 = BH; // the shell above its wheels
  bagAdd(boxAt([-BW / 2, by0, -BD / 2], [BW / 2, by1, BD / 2], 4.5), shellMat);
  bagAdd(boxAt([-BW / 2 - 0.3, by0 + 1, -0.7], [BW / 2 + 0.3, by1 - 1, 0.7], 0.5), darkMat); // the zip, all round
  for (const s of [-1, 1]) for (const x of [-11, 0, 11]) bagAdd(boxAt([x - 1.6, by0 + 6, s * (BD / 2) - 0.6], [x + 1.6, by1 - 6, s * (BD / 2) + 0.6], 0.6), shellMat); // the ribs
  for (const x of [-BW / 2 + 4, BW / 2 - 4]) for (const z of [-BD / 2 + 4, BD / 2 - 4]) {
    bagAdd(boxAt([x - 1.6, 3.6, z - 1.6], [x + 1.6, by0 + 0.6, z + 1.6], 0.6), darkMat);
    bagAdd(cyl(2.4, 2.2, 0.4, 24).rotateZ(Math.PI / 2).translate(x, 2.4, z), darkMat); // the spinner wheels
  }
  for (const x of [-9, 9]) bagAdd(cyl(0.75, 36, 0.15, 20).translate(x, by1 + 18, -BD / 2 + 3.5), aluMat);
  bagAdd(boxAt([-11, by1 + 35, -BD / 2 + 1.5], [11, by1 + 38.5, -BD / 2 + 5.5], 1.4), darkMat);
  bagAdd(boxAt([-8, by1, -2], [8, by1 + 2.2, 2], 1), darkMat);

  const A = {
    window: anchor(group, ...WINDOW.centre),
    door: anchor(doorPivot, -9.5, 100, hz - 6),
    bag: anchor(bagG, 0, BH + 8, 0),
    head: anchor(group, ...SHOWER.head),
    mixer: anchor(group, ...SHOWER.mixer),
    basin: anchor(group, ...BASIN.at),
    tray: anchor(group, (TRAY.x[0] + TRAY.x[1]) / 2, TRAY.top, (TRAY.z[0] + TRAY.z[1]) / 2),
    floor: anchor(group, 140, TRAY_EDGE, -20), // the middle of the sun's patch: on the tray, left of the drain
  };

  /* the cutaways, every frame (no allocation: the uniforms' vectors and the caps' transforms are set in place) */
  const FL = CUT.floor, WL = CUT.wall;
  const grow = (v, { seed, full }, e) => v.set(seed[0] + (full[0] - seed[0]) * e, seed[1] + (full[1] - seed[1]) * e, seed[0] + (full[2] - seed[0]) * e, seed[1] + (full[3] - seed[1]) * e);
  const off = (v) => v.set(1e5, 1e5, 1e5, 1e5);
  /** The four section faces of a floor opening r = (x0, z0, x1, z1): +z at z0, −z at z1, +x at x0, −x at x1. */
  const placeFloor = (caps, r, on) => {
    const w = r.z - r.x, l = r.w - r.y, vis = on && w > 0.05 && l > 0.05;
    for (let i = 0; i < 4; i++) caps[i].visible = vis;
    if (!vis) return;
    caps[0].position.set(r.x, SLAB0, r.y);
    caps[0].scale.set(w, DEPTH, 1);
    caps[1].position.set(r.z, SLAB0, r.w);
    caps[1].scale.set(w, DEPTH, 1);
    caps[2].position.set(r.x, SLAB0, r.w);
    caps[2].scale.set(l, DEPTH, 1);
    caps[3].position.set(r.z, SLAB0, r.y);
    caps[3].scale.set(l, DEPTH, 1);
  };
  /** The four section faces of a wall opening r = (x0, y0, x1, y1), across the lining (z −68 → −70.6). */
  const placeWall = (caps, r, on) => {
    const w = r.z - r.x, h = r.w - r.y, vis = on && w > 0.05 && h > 0.05;
    for (let i = 0; i < 4; i++) caps[i].visible = vis;
    if (!vis) return;
    caps[0].position.set(r.x, r.y, FZ);
    caps[0].scale.set(w, LIN, 1);
    caps[1].position.set(r.x, r.w, FZ - LIN);
    caps[1].scale.set(w, LIN, 1);
    caps[2].position.set(r.x, r.y, FZ);
    caps[2].scale.set(LIN, h, 1);
    caps[3].position.set(r.z, r.y, FZ - LIN);
    caps[3].scale.set(LIN, h, 1);
  };
  const fc = CUTU.uFC.value, wc = CUTU.uWC.value, tc = CUTU.uTC.value;

  const keyOff = new THREE.Vector3();
  let lastBag = -1;
  return {
    group, A, env: ENV,
    update(p, time, px = 1) {
      const room = clamp01(p.room), sun = clamp01(p.sun), under = clamp01(p.under), wall = clamp01(p.wall), half = clamp01(p.halfWC ?? globalThis.SD?.S?.halfWC ?? 0); // world.js RP.halfWC (« À changer ailleurs »); the director's state until then
      const t = Math.max(0, time);
      const dim = 0.18 + 0.82 * room;
      SHARED.uDim.value = dim;
      for (let i = 0; i < dimmed.length; i++) dimmed[i][0].color.copy(dimmed[i][1]).multiplyScalar(0.35 + 0.65 * room);
      trayMat.color.copy(TRAY_WHITE).multiplyScalar(0.62 + 0.38 * room); // the tray keeps its white: the drain's halo
      trayMat.userData.u.uHalo.value = 0.2 + 0.7 * (1 - room);
      strataWarm.userData.u.uWarm.value = 0.85 * room;
      // THE CUTS
      const eu = smooth(0, 1, under), ew = smooth(0, 1, wall), eh = smooth(0, 1, half);
      const e1 = eu, e2 = Math.min(eu, ew), e3 = Math.min(eu, eh);
      if (e1 > 0.002) grow(fc[0], FL.shower, e1); else off(fc[0]);
      if (e2 > 0.002) grow(fc[1], FL.stack, e2); else off(fc[1]);
      if (e3 > 0.002) grow(fc[2], FL.wc, e3); else off(fc[2]);
      placeFloor(floorCaps[0], fc[0], e1 > 0.002);
      placeFloor(floorCaps[1], fc[1], e2 > 0.002);
      placeFloor(floorCaps[2], fc[2], e3 > 0.002);
      const et = smooth(0.12, 1, under), T = CUT.tray;
      if (et > 0.002) tc.set(T.from[0] + (T.full[0] - T.from[0]) * et, T.from[1] + (T.full[1] - T.from[1]) * et);
      else tc.set(-1e5, 1e5);
      const tOn = et > 0.002 && tc.x > TRAY.x[0] + 0.5 && tc.y < TRAY.z[1] - 0.5;
      trayCaps[0].visible = trayCaps[1].visible = tOn;
      if (tOn) {
        trayCaps[0].position.set(TRAY.x[0] + 0.5, 0, tc.y);
        trayCaps[0].scale.set(tc.x - TRAY.x[0] - 0.5, TRAY_EDGE + 0.1, 1);
        trayCaps[1].position.set(tc.x, 0, tc.y);
        trayCaps[1].scale.set(TRAY.z[1] - 0.5 - tc.y, TRAY_EDGE + 0.1, 1);
      }
      if (ew > 0.002) {
        grow(wc[0], WL.low, ew);
        grow(wc[1], WL.side, ew);
        grow(wc[2], WL.high, ew);
      } else for (let i = 0; i < 3; i++) off(wc[i]);
      for (let i = 0; i < 3; i++) placeWall(wallCaps[i], wc[i], ew > 0.002);
      ductFill.intensity = 0.11e4 * ew;
      // THE SUN: through the window, its edge softened with the studio key's softbox
      const s = sun * room;
      spot.intensity = SUN_K * s;
      spot.position.copy(sunHome);
      const stage = globalThis.SD?.stage;
      if (stage) {
        const k = stage.lights.key;
        keyOff.copy(k.position).sub(k.target.position);
        keyOff.addScaledVector(KEY_DIR, -keyOff.dot(KEY_DIR));
        spot.position.addScaledVector(keyOff, 0.45);
      }
      spill.intensity = 0.056e4 * s; // retouche 13/12: 0.16e4, 0.18e4, 0.12e4 — the half-light, not a lit room
      fill.intensity = 0.036e4 * s;
      bounce.intensity = 0.036e4 * s;
      const pane = (0.3 + 0.7 * sun) * Math.max(dim, 0.5);
      setGlow(skyMat, 2.2 * pane);
      SHARED.uGlintCol.value.setRGB(1, 0.9, 0.76).multiplyScalar(2.4 * pane);
      beam.uniforms.uAmount.value = 0.7 * s;
      shaft.uniforms.uAmount.value = s;
      beam.update(t, px, 1 / 30);
      const cam = stage?.camera;
      const beyond = !!cam && cam.position.x > X1 + 1;
      for (let i = 0; i < rightSide.length; i++) rightSide[i].visible = !beyond;
      // the door, the landing behind it, the suitcase
      doorPivot.rotation.y = -clamp01(p.door) * DOOR.open * DEG;
      landing.visible = p.door > 0.005;
      landLamp.intensity = 1.2e4 * smooth(0, 0.3, p.door);
      const b = smooth(0, 1, p.bag);
      if (b !== lastBag) {
        lastBag = b;
        bagG.visible = b > 0.004;
        for (const m of bagMats) {
          m.opacity = b;
          m.depthWrite = b > 0.55;
        }
        for (const m of bagMeshes) m.castShadow = b > 0.6;
      }
      shellMat.color.copy(SHELL).multiplyScalar(0.35 + 0.65 * room);
      // the rain, lit where it falls through the sun
      const rn = clamp01(p.rain);
      rain.mesh.visible = film.mesh.visible = rn > 0.005;
      rain.uniforms.uTime.value = t;
      rain.uniforms.uAmount.value = rn * (0.55 + 0.45 * dim);
      rain.uniforms.uSun.value = s;
      film.uniforms.uTime.value = t;
      film.uniforms.uAmount.value = smooth(0, 1, rn) * dim;
      film.uniforms.uSun.value = s;
    },
  };
}

/** Merge small non-indexed copies of one geometry (the head's nozzles) into one. */
function mergeAll(geos) {
  const parts = geos.map((g) => (g.index ? g.toNonIndexed() : g));
  let n = 0;
  for (const g of parts) n += g.attributes.position.count;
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
