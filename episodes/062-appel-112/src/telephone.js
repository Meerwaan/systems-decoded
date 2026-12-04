// DOSSIER 062 — Appel au 112 : THE PHONE, the system, solid (docs/062-decors.md › telephone.js). Started as a copy
// of 049/src/model.js (its layers, its row-explode, its materials); 049 is not touched.
//
//   buildPhone() → { root, bench, parts, A, fx, update(p, time, px) }
//     root    the phone, in its OWN frame (plan.js › PHONE: centre at the origin, portrait, screen +z, top +y);
//             world.js puts it in the grass, on the passenger seat or on the bench
//     bench   the bench's props, in the bench's frame: two small glass satellites (they come in with `gnss`), three
//             glass Wi-Fi boxes (with `wifi`), two glass twin phones (with `twins`); the receivers' strokes and rings
//     parts   glass, screen, frame, board, battery, back — each with ITS OWN materials
//     A       gnss, wifi, cpu, ant, screen (its centre), call, chat (the two green buttons), packet (the message)
//   p = { bench, explode, xray, screen, dial, taps, calling, buttons, wrong, gnss, wifi, locOff, wifiOff, fuse,
//         packet, sleep, twins }
//
// An unbranded phone: no logo, no notch. Three greys: the dark back and glass, the mid frame and battery, the light
// board (the hero of the explode: the lightest layer) and, on it, the three parts the voice names — the satellites'
// receiver (a square chip and its ceramic patch), the Wi-Fi receiver (a shield can), the processor between them —,
// and the antenna along the top edge, where the message leaves.
//
// THE SCREEN is LIGHT (a pale grey card, dark digits): it is the lamp of the night ditch, it carries the hook's
// « éclairé ». Canvases drawn once (keypad, call, the two buttons), the typed digits redrawn only when their string
// changes; the crack (a star in the top-right corner, off the digits) lives on the front glass. A point light in the
// phone (off the bench) throws the screen's light on the grass and the hand.
//
// EXPLODE (bench): the layers part in a ROW ACROSS the camera — each step +x and +z (perpendicular to a camera at
// az −42 … −48: they lie side by side at the same depth), the board at step 0. XRAY: back, frame and front glass go
// glass (their glass twins rise, the solids fade), the display goes out; the board stays solid.
import * as THREE from "three";
import { BRAND } from "@kit/brand.js";
import { solid, glow, glass, asShell, setGlow, box, plate, anchor, makePart, addMesh, setPartOpacity, edgesOf, mergeGeometries, placed } from "@kit/build3d.js";
import { rng } from "@kit/rng.js";
import { PHONE, BENCH } from "./plan.js";

const clamp01 = (x) => Math.min(1, Math.max(0, x));
const smooth = (a, b, x) => { const u = clamp01((x - a) / (b - a)); return u * u * (3 - 2 * u); };
const ease = (u) => (u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2);
const ease2 = (u) => (u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2);

/* ── the screen's geometry (phone frame, cm) and its canvases ── */
const SW = PHONE.w * 0.9; //   6.48: the lit area
const SH = PHONE.h * 0.94; //  14.1
const CW = 512, CH = Math.round((CW * SH) / SW); // 1114
const toU = (x) => (x / SW + 0.5) * CW; // phone x (cm) → canvas px
const toV = (y) => (0.5 - y / SH) * CH; // phone y (cm) → canvas px
const BTN_R = 1.18; //          the two green buttons' radius (cm)
const INK_DARK = "#1b2023";
const VEILLE = "#5cffb0";
const FONT = "'Barlow Condensed', 'Arial Narrow', sans-serif";
const MONO = "'JetBrains Mono', monospace";

function canvas(w, h) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return [c, c.getContext("2d")];
}
function texture(c) {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}
function roundRect(g, x, y, w, h, r) {
  g.beginPath();
  g.moveTo(x + r, y);
  g.arcTo(x + w, y, x + w, y + h, r);
  g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r);
  g.arcTo(x, y, x + w, y, r);
  g.closePath();
}

/** The screen's light: a pale card, a breath lighter at the top (a lamp, not a white sheet). */
function drawBack(g) {
  const grad = g.createLinearGradient(0, 0, 0, CH);
  grad.addColorStop(0, "#e4e6e0");
  grad.addColorStop(0.55, "#d3d7d1");
  grad.addColorStop(1, "#bfc5bf");
  g.fillStyle = grad;
  g.fillRect(0, 0, CW, CH);
}
/** The handset glyph, centred on (x, y), `s` its size (px), filled with the current fillStyle. */
function handset(g, x, y, s) {
  g.save();
  g.translate(x, y);
  g.rotate(-Math.PI / 4);
  const k = s / 100;
  g.beginPath();
  g.moveTo(-46 * k, -18 * k);
  g.quadraticCurveTo(0, -36 * k, 46 * k, -18 * k);
  g.lineTo(46 * k, 10 * k);
  g.quadraticCurveTo(40 * k, 20 * k, 28 * k, 16 * k);
  g.lineTo(22 * k, 2 * k);
  g.quadraticCurveTo(0, -6 * k, -22 * k, 2 * k);
  g.lineTo(-28 * k, 16 * k);
  g.quadraticCurveTo(-40 * k, 20 * k, -46 * k, 10 * k);
  g.closePath();
  g.fill();
  g.restore();
}
/** A speech bubble without any mark: a rounded body and its tail. */
function bubble(g, x, y, s) {
  const k = s / 100;
  g.beginPath();
  g.ellipse(x, y - 4 * k, 44 * k, 36 * k, 0, 0, Math.PI * 2);
  g.fill();
  g.beginPath();
  g.moveTo(x - 30 * k, y + 14 * k);
  g.lineTo(x - 44 * k, y + 40 * k);
  g.lineTo(x - 8 * k, y + 28 * k);
  g.closePath();
  g.fill();
}
/** The keypad: twelve keys and the green call key (the typed number is its own canvas). */
function drawKeypad(g) {
  g.clearRect(0, 0, CW, CH);
  const keys = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "*", "0", "#"];
  const xs = [118, 256, 394];
  keys.forEach((k, i) => {
    const x = xs[i % 3], y = 452 + Math.floor(i / 3) * 128;
    g.fillStyle = "rgba(27,32,35,0.11)";
    g.beginPath(); g.arc(x, y, 56, 0, Math.PI * 2); g.fill();
    g.fillStyle = INK_DARK;
    g.textAlign = "center"; g.textBaseline = "middle";
    g.font = `600 76px ${FONT}`;
    g.fillText(k, x, y + 3);
  });
  g.fillStyle = VEILLE;
  g.beginPath(); g.arc(256, 980, 60, 0, Math.PI * 2); g.fill();
  g.fillStyle = INK_DARK;
  handset(g, 256, 984, 70);
}
/** The digits typed so far, big (they must read at 270 px in the grass). */
function drawTyped(g, n) {
  g.clearRect(0, 0, CW, 360);
  const s = "112".slice(0, n);
  if (!s) return;
  g.fillStyle = INK_DARK;
  g.textAlign = "center"; g.textBaseline = "middle";
  g.font = `700 250px ${FONT}`;
  g.fillText(s, 256, 196);
}
/** The call going through: « 112 » huge, a quiet mono line under it. */
function drawCalling(g) {
  g.clearRect(0, 0, CW, CH);
  g.fillStyle = INK_DARK;
  g.textAlign = "center"; g.textBaseline = "middle";
  g.font = `700 300px ${FONT}`;
  g.fillText("112", 256, 330);
  g.font = `500 34px ${MONO}`;
  g.fillStyle = "rgba(27,32,35,0.7)";
  g.fillText("APPEL EN COURS", 256, 520);
  // a few bars of the call's level, under it: the line is alive
  g.fillStyle = "rgba(27,32,35,0.55)";
  for (let i = 0; i < 9; i++) {
    const hgt = [14, 26, 40, 22, 52, 30, 44, 20, 12][i];
    roundRect(g, 158 + i * 22, 640 - hgt / 2, 12, hgt, 6);
    g.fill();
  }
}
/** The choice: « 112 » at the top, two green buttons side by side (the handset, a bubble with no mark). */
function drawButtons(g) {
  g.clearRect(0, 0, CW, CH);
  g.fillStyle = INK_DARK;
  g.textAlign = "center"; g.textBaseline = "middle";
  g.font = `700 230px ${FONT}`;
  g.fillText("112", 256, 300);
  const r = (BTN_R / SW) * CW;
  for (const [at, glyph] of [[PHONE.call, handset], [PHONE.chat, bubble]]) {
    const x = toU(at[0]), y = toV(at[1]);
    g.fillStyle = "#2f9f6b"; // its darker lip: a button on a pale card, not a sticker
    g.beginPath(); g.arc(x, y + 5, r, 0, Math.PI * 2); g.fill();
    g.fillStyle = VEILLE;
    g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
    g.fillStyle = INK_DARK;
    glyph(g, x, y + (glyph === bubble ? 2 : 4), r * 1.15);
  }
}
/** The crack: a star of breaks in the top-right corner, a few long runs down the edge — off the digits. */
function drawCrack() {
  const [c, g] = canvas(CW, CH);
  const r = rng(112);
  const ox = 452, oy = 74;
  const rays = [];
  for (let i = 0; i < 11; i++) {
    const a = -Math.PI * 0.95 + (i / 10) * Math.PI * 1.55 + (r() - 0.5) * 0.25; // fanning away from the middle
    const long = i === 7 || i === 9;
    const len = long ? 360 + r() * 140 : 70 + r() * 120;
    const pts = [[ox, oy]];
    let x = ox, y = oy, ang = a;
    const steps = long ? 7 : 3;
    for (let k = 0; k < steps; k++) {
      ang += (r() - 0.5) * 0.5;
      x += Math.cos(ang) * (len / steps);
      y += Math.sin(ang) * (len / steps);
      pts.push([Math.min(CW + 20, x), y]);
    }
    rays.push(pts);
  }
  const stroke = (style, wdt, dx) => {
    g.strokeStyle = style;
    g.lineWidth = wdt;
    g.lineJoin = "round";
    for (const pts of rays) {
      g.beginPath();
      pts.forEach(([x, y], i) => (i ? g.lineTo(x + dx, y + dx) : g.moveTo(x + dx, y + dx)));
      g.stroke();
    }
    // two rings of breaks around the impact
    for (const rr of [26, 58]) {
      g.beginPath();
      for (let k = 0; k <= 14; k++) {
        const a = (k / 14) * Math.PI * 2;
        const rad = rr * (0.85 + 0.3 * Math.abs(Math.sin(a * 3.1)));
        const px = ox + Math.cos(a) * rad + dx, py = oy + Math.sin(a) * rad + dx;
        k ? g.lineTo(px, py) : g.moveTo(px, py);
      }
      g.stroke();
    }
  };
  stroke("rgba(255,255,255,0.55)", 3, 2); // the lit lip of each break
  stroke("rgba(12,15,17,0.9)", 6, 0); //     the break itself
  // the impact: a small crushed spot
  g.fillStyle = "rgba(12,15,17,0.85)";
  g.beginPath(); g.arc(ox, oy, 11, 0, Math.PI * 2); g.fill();
  return c;
}
/** A soft light. */
function drawSoft() {
  const [c, g] = canvas(128, 128);
  const grad = g.createRadialGradient(64, 64, 0, 64, 64, 62);
  grad.addColorStop(0, "rgba(255,255,255,1)");
  grad.addColorStop(0.22, "rgba(255,255,255,0.5)");
  grad.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = grad;
  g.fillRect(0, 0, 128, 128);
  return c;
}
/** The message's tail: bright at its top (the head), fading down. */
function drawTrail() {
  const [c, g] = canvas(64, 256);
  const grad = g.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0, "rgba(255,255,255,1)");
  grad.addColorStop(0.25, "rgba(255,255,255,0.55)");
  grad.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = grad;
  g.beginPath();
  g.moveTo(32, 0);
  g.quadraticCurveTo(60, 14, 40, 256);
  g.lineTo(24, 256);
  g.quadraticCurveTo(4, 14, 32, 0);
  g.fill();
  return c;
}
/** The two icons over the receivers (white, tinted by their sprite): a location drop, the Wi-Fi fan. */
function drawIcon(kind) {
  const [c, g] = canvas(128, 128);
  g.fillStyle = "#ffffff";
  g.strokeStyle = "#ffffff";
  if (kind === "loc") {
    g.beginPath();
    g.arc(64, 50, 32, Math.PI * 0.85, Math.PI * 0.15);
    g.lineTo(64, 118);
    g.closePath();
    g.fill();
    g.globalCompositeOperation = "destination-out";
    g.beginPath(); g.arc(64, 50, 13, 0, Math.PI * 2); g.fill();
  } else {
    g.lineCap = "round";
    g.lineWidth = 13;
    for (const rr of [26, 52, 78]) { g.beginPath(); g.arc(64, 108, rr, -Math.PI * 0.77, -Math.PI * 0.23); g.stroke(); }
    g.beginPath(); g.arc(64, 106, 9, 0, Math.PI * 2); g.fill();
  }
  return c;
}
/** The strike over an icon: one thick diagonal bar. */
function drawStrike() {
  const [c, g] = canvas(128, 128);
  g.strokeStyle = "#ffffff";
  g.lineCap = "round";
  g.lineWidth = 15;
  g.beginPath(); g.moveTo(16, 16); g.lineTo(112, 112); g.stroke();
  return c;
}

/** A rounded rectangle outline (for plate()), optionally with a rounded hole. */
function rrect(w, h, r, x = 0, y = 0) {
  const s = new THREE.Shape();
  const a = x - w / 2, b = y - h / 2;
  s.moveTo(a + r, b);
  s.lineTo(a + w - r, b); s.quadraticCurveTo(a + w, b, a + w, b + r);
  s.lineTo(a + w, b + h - r); s.quadraticCurveTo(a + w, b + h, a + w - r, b + h);
  s.lineTo(a + r, b + h); s.quadraticCurveTo(a, b + h, a, b + h - r);
  s.lineTo(a, b + r); s.quadraticCurveTo(a, b, a + r, b);
  return s;
}
const ring = (w, h, r, inset, ri) => {
  const s = rrect(w, h, r);
  s.holes.push(new THREE.Path(rrect(w - 2 * inset, h - 2 * inset, ri).getPoints(12)));
  return s;
};
const glassMat = () => glass(BRAND.ink, { base: 0, rim: 0.24, power: 2.4, edge: 0.55, spec: 0.35, through: 0.25 });

export function buildPhone() {
  const root = new THREE.Group();
  root.name = "phone";
  const body = new THREE.Group(); // lowered on the bench so the phone stands on its bottom edge
  root.add(body);
  const { w, h, t } = PHONE;
  const R = 0.9; // the corners' radius
  const softTex = texture(drawSoft());
  const sprite = (color, order = 6) => {
    const m = new THREE.SpriteMaterial({ map: softTex, color: new THREE.Color(color), blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, fog: false, opacity: 0 });
    const s = new THREE.Sprite(m);
    s.renderOrder = order;
    return s;
  };

  /* ── the parts (each its own materials: each can fade) ── */
  const glassP = makePart("glass");
  const screen = makePart("screen");
  const frame = makePart("frame");
  const board = makePart("board");
  const battery = makePart("battery");
  const back = makePart("back");
  const order = [glassP, screen, frame, board, battery, back]; // from the front backwards; the board at step 0
  const Z0 = [t / 2 - 0.02, t / 2 - 0.1, 0, -0.08, -0.2, -t / 2 + 0.05];
  order.forEach((p, i) => { p.userData.z0 = Z0[i]; p.position.z = Z0[i]; body.add(p); });

  // BACK: a dark plate, its camera island (two lenses, a flash), no logo
  const backGeo = plate(rrect(w, h, R), 0.1, { bevel: 0.04 }).translate(0, 0, -0.05);
  addMesh(back, backGeo, solid(0x30373d, { rough: 0.32, metal: 0.25, coat: 0.6 }), { edgeOpacity: 0.85 });
  addMesh(back, plate(rrect(2.7, 2.7, 0.7), 0.14, { bevel: 0.05 }), solid(0x262c31, { rough: 0.3, metal: 0.3, coat: 0.7 }), { pos: [-1.85, 5.35, -0.19], edgeOpacity: 0.7 });
  const lensRim = solid(0x8d939a, { rough: 0.3, metal: 0.45 });
  const lensGlass = solid(0x07090b, { rough: 0.08, metal: 0.2, coat: 1 });
  for (const [x, y] of [[-2.45, 5.95], [-2.45, 4.75]]) {
    addMesh(back, new THREE.CylinderGeometry(0.5, 0.5, 0.14, 40), lensRim, { pos: [x, y, -0.3], rot: [Math.PI / 2, 0, 0], edgeOpacity: 0.6 });
    addMesh(back, new THREE.CylinderGeometry(0.34, 0.34, 0.06, 40), lensGlass, { pos: [x, y, -0.38], rot: [Math.PI / 2, 0, 0], edges: false });
  }

  // BATTERY: a pouch, mid-dark grey, under the board
  addMesh(battery, box(6.0, 5.4, 0.26, 0.18), solid(0x4b5157, { rough: 0.75 }), { pos: [0, -4.15, 0] });
  addMesh(battery, box(1.4, 0.8, 0.06, 0.03), solid(0x353a3f, { rough: 0.6 }), { pos: [1.6, -1.25, 0.08], edgeOpacity: 0.6 });

  // BOARD: the light layer; the PCB, a field of small parts, the two receivers, the processor, the antenna
  const B0 = -1.4, B1 = 7.05; // its bottom and top (cm)
  addMesh(board, plate(rrect(6.5, B1 - B0, 0.5, 0, (B0 + B1) / 2), 0.08, { bevel: 0.025 }).translate(0, 0, -0.04), solid(0x8d9594, { rough: 0.68 }), { edgeOpacity: 0.85 });
  const avoid = [[PHONE.gnss, 1.3], [PHONE.wifi, 1.3], [PHONE.cpu, 1.6]];
  const r = rng(62);
  const bits = [];
  for (let i = 0; i < 64; i++) {
    const x = -3 + r() * 6, y = B0 + 0.25 + r() * (B1 - B0 - 1.1);
    if (avoid.some(([p, s]) => Math.abs(x - p[0]) < s && Math.abs(y - p[1]) < s)) continue;
    const big = r() > 0.78;
    bits.push(placed(box(big ? 0.6 : 0.24, big ? 0.42 : 0.14, big ? 0.12 : 0.08, 0.02, 1), { pos: [x, y, 0.06] }));
  }
  addMesh(board, mergeGeometries(bits), solid(0x454c50, { rough: 0.6 }), { edges: false });
  // the faint copper runs from each receiver to the processor (what `fuse` lights)
  const runs = [PHONE.gnss, PHONE.wifi].map((p) => {
    const dx = PHONE.cpu[0] - p[0], dy = PHONE.cpu[1] - p[1];
    return { x: p[0], y: p[1], len: Math.hypot(dx, dy), ang: Math.atan2(dy, dx) };
  });
  const runGeo = box(1, 0.16, 0.04, 0.01, 1).translate(0.5, 0, 0);
  const runMat = solid(0x9b9f98, { rough: 0.5, metal: 0.3 });
  for (const run of runs) {
    const m = addMesh(board, runGeo, runMat, { pos: [run.x, run.y, 0.03], edges: false });
    m.rotation.z = run.ang;
    m.scale.x = run.len;
  }

  const lightChip = (color) => {
    const m = solid(color, { rough: 0.4, metal: 0.15 });
    m.emissive = new THREE.Color(BRAND.veille);
    m.emissiveIntensity = 0;
    return m;
  };
  const halo = (g, size) => {
    const ringMat = glow(BRAND.veille, 1.3, { opacity: 0.999 });
    const rg = new THREE.Mesh(plate(ring(size + 0.5, size + 0.5, 0.14, 0.13, 0.07), 0.03, { bevel: 0.01 }), ringMat);
    rg.position.z = 0.02;
    rg.visible = false;
    g.add(rg);
    const sp = sprite(BRAND.veille);
    sp.position.z = 0.5;
    g.add(sp);
    return { ringMat, rg, sp };
  };
  // THE SATELLITES' RECEIVER: a square chip and, on it, its ceramic patch (the lightest thing in the phone)
  const gnssG = new THREE.Group();
  gnssG.position.set(PHONE.gnss[0], PHONE.gnss[1], 0);
  board.add(gnssG);
  const gnssMat = lightChip(0xd8d9d3);
  gnssG.add(addMesh(board, box(1.7, 1.7, 0.26, 0.05), gnssMat, { pos: [0, 0, 0.13] }));
  gnssG.add(addMesh(board, box(1.05, 1.05, 0.14, 0.05), solid(0xefebe1, { rough: 0.55 }), { pos: [0, 0, 0.32] }));
  const gnssH = halo(gnssG, 1.7);
  // THE WI-FI RECEIVER: a shield can, a rectangle (its shape tells it from the other)
  const wifiG = new THREE.Group();
  wifiG.position.set(PHONE.wifi[0], PHONE.wifi[1], 0);
  board.add(wifiG);
  const wifiMat = lightChip(0xcdd0cb);
  wifiG.add(addMesh(board, box(2.0, 1.4, 0.3, 0.05), wifiMat, { pos: [0, 0, 0.15] }));
  wifiG.add(addMesh(board, box(1.5, 0.12, 0.04, 0.02), solid(0x8e938f, { rough: 0.5 }), { pos: [0, 0.25, 0.31], edges: false }));
  wifiG.add(addMesh(board, box(1.5, 0.12, 0.04, 0.02), solid(0x8e938f, { rough: 0.5 }), { pos: [0, -0.25, 0.31], edges: false }));
  const wifiH = halo(wifiG, 2.0);
  // THE PROCESSOR between them: a mid-grey package, its lighter die (it lights when the two meet)
  const cpuG = new THREE.Group();
  cpuG.position.set(PHONE.cpu[0], PHONE.cpu[1], 0);
  board.add(cpuG);
  cpuG.add(addMesh(board, box(2.4, 2.4, 0.22, 0.05), solid(0x6a7075, { rough: 0.5, metal: 0.3 }), { pos: [0, 0, 0.11] }));
  const dieMat = lightChip(0xa7adb0);
  cpuG.add(addMesh(board, box(1.45, 1.45, 0.1, 0.03), dieMat, { pos: [0, 0, 0.27] }));
  const cpuH = halo(cpuG, 2.4);
  // THE ANTENNA: a light trace along the top edge, two short legs down to the board
  const antMat = lightChip(0xc7c1b3);
  antMat.metalness = 0.4;
  const [ax, ay] = PHONE.ant;
  const antMesh = addMesh(board, mergeGeometries([
    placed(box(5.8, 0.34, 0.06, 0.02, 1), { pos: [ax, ay - 0.35, 0.06] }),
    placed(box(0.3, 0.9, 0.06, 0.02, 1), { pos: [ax - 2.75, ay - 0.9, 0.06] }),
    placed(box(0.3, 0.9, 0.06, 0.02, 1), { pos: [ax + 1.2, ay - 0.9, 0.06] }),
  ]), antMat, { edgeOpacity: 0.7 });
  // the fuse: two light runs racing to the processor, a head of light on each
  const fuseMat = glow(BRAND.veille, 1.6, { opacity: 0.999 });
  const fuseRuns = runs.map((run) => {
    const m = new THREE.Mesh(runGeo, fuseMat);
    m.position.set(run.x, run.y, 0.09);
    m.rotation.z = run.ang;
    m.visible = false;
    board.add(m);
    const head = sprite(BRAND.veille);
    head.position.z = 0.4;
    board.add(head);
    return { m, head, run };
  });
  board.userData.part.mats.add(fuseMat);
  // the sleep: one slow breath of light over the board
  // (a soft plate the size of the board, lying on it: the board itself glows; the twins have the same)
  const breathPlate = () => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(7.4, 9.8), new THREE.MeshBasicMaterial({ map: softTex, color: new THREE.Color(BRAND.veille), blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, depthTest: false, fog: false, opacity: 0 }));
    m.renderOrder = 5;
    return m;
  };
  const breath = breathPlate();
  breath.material.color.multiplyScalar(1.8); // over a LIGHT board it needs more than over the twins' dark one
  breath.position.set(0, 2.8, 0.45);
  board.add(breath);

  // THE MESSAGE: a head of light and its tail, born in the processor, gliding up to the antenna, then gone up
  const packetG = new THREE.Group();
  board.add(packetG);
  const pHead = new THREE.Mesh(new THREE.CapsuleGeometry(0.3, 0.5, 6, 16), glow(0xeafff4, 1.5)); // a pill along its way: it moves
  pHead.renderOrder = 7;
  const pHalo = sprite(BRAND.veille, 7);
  pHalo.material.depthTest = false;
  const trailMat = new THREE.MeshBasicMaterial({ map: texture(drawTrail()), color: new THREE.Color(BRAND.veille).multiplyScalar(1.3), blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, fog: false, opacity: 0 });
  const pTrail = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).translate(0, -0.5, 0), trailMat); // lies on the board, hangs behind the head
  pTrail.renderOrder = 6;
  packetG.add(pHead, pHalo, pTrail);
  packetG.visible = false;

  // THE ICONS over the receivers: drawn as sprites (always face the eye), struck signal, the strike falls at 0
  const iconSet = (kind, at) => {
    const mat = new THREE.SpriteMaterial({ map: texture(drawIcon(kind)), color: new THREE.Color(BRAND.ink), transparent: true, depthWrite: false, fog: false, opacity: 0 });
    const icon = new THREE.Sprite(mat);
    icon.scale.set(1.7, 1.7, 1);
    icon.position.set(at[0], at[1] + 2.1, 2.2);
    icon.renderOrder = 7;
    mat.depthTest = false;
    const smat = new THREE.SpriteMaterial({ map: texture(drawStrike()), color: new THREE.Color(BRAND.signal).multiplyScalar(1.5), transparent: true, depthWrite: false, fog: false, opacity: 0 });
    const strike = new THREE.Sprite(smat);
    strike.scale.set(1.9, 1.9, 1);
    strike.renderOrder = 8;
    smat.depthTest = false;
    board.add(icon, strike);
    return { mat, icon, smat, strike, x: at[0], y: at[1] + 2.1 };
  };
  const locIcon = iconSet("loc", PHONE.gnss);
  const wifiIcon = iconSet("wifi", PHONE.wifi);

  // FRAME: the aluminium band, its buttons, the port
  const frameGeo = plate(ring(w, h, R, 0.24, R - 0.2), t - 0.06, { bevel: 0.06, round: 3 }).translate(0, 0, -(t - 0.06) / 2);
  addMesh(frame, frameGeo, solid(0x858b91, { rough: 0.55, metal: 0.3 }), { edgeOpacity: 0.9 });
  const btnMat = solid(0x9aa0a5, { rough: 0.5, metal: 0.3 });
  for (const [x, y, l] of [[-w / 2 - 0.05, 3.6, 1.5], [-w / 2 - 0.05, 1.7, 1.5], [w / 2 + 0.05, 2.7, 2.2]]) addMesh(frame, box(0.14, l, 0.34, 0.06), btnMat, { pos: [x, y, 0], edgeOpacity: 0.6 });
  addMesh(frame, box(1.0, 0.16, 0.34, 0.07), solid(0x0d1012, { rough: 0.8 }), { pos: [0, -h / 2 + 0.06, 0], edges: false });

  // SCREEN: the dark panel and, on it, the lit display (planes over it, opacities driven here)
  addMesh(screen, plate(rrect(w - 0.12, h - 0.12, R - 0.06), 0.06, { bevel: 0.02 }).translate(0, 0, -0.03), solid(0x0a0d10, { rough: 0.3 }), { edgeOpacity: 0.6 });
  const display = new THREE.Group();
  display.position.z = 0.04;
  screen.add(display);
  const basic = (map, o = {}) => new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false, fog: false, opacity: 0, ...o });
  const layer = (tex, order, wd = SW, ht = SH, y = 0, z = 0) => {
    const mat = basic(tex);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(wd, ht), mat);
    m.position.set(0, y, z);
    m.renderOrder = order;
    display.add(m);
    return { mat, m };
  };
  const [backC, backG] = canvas(64, 140);
  backG.scale(64 / CW, 140 / CH);
  drawBack(backG);
  const bg = layer(texture(backC), 3, SW, SH, 0, 0);
  bg.mat.opacity = 1; // the lit card: it fades with the screen's part (xray)
  const [keyC, keyG] = canvas(CW, CH);
  const keyTex = texture(keyC);
  const keys = layer(keyTex, 4, SW, SH, 0, 0.004);
  const TYPED_H = (360 / CH) * SH;
  const [typC, typG] = canvas(CW, 360);
  const typTex = texture(typC);
  const typed = layer(typTex, 5, SW, TYPED_H, SH / 2 - TYPED_H / 2, 0.006);
  const [callC, callG] = canvas(CW, CH);
  const callTex = texture(callC);
  const calling = layer(callTex, 4, SW, SH, 0, 0.004);
  const [btnC, btnG] = canvas(CW, CH);
  const btnTex = texture(btnC);
  const buttons = layer(btnTex, 4, SW, SH, 0, 0.004);
  // the call's rim, breathing veille; the bubble's rim, signal (« le mauvais bouton »)
  const rimMat = glow(BRAND.veille, 1.5, { opacity: 0.999 });
  rimMat.depthWrite = false;
  const rim = new THREE.Mesh(plate(ring(SW, SH, R - 0.15, 0.2, R - 0.3), 0.01, { bevel: 0 }), rimMat);
  rim.position.z = 0.01;
  rim.renderOrder = 6;
  display.add(rim);
  const wrongMat = glow(BRAND.signal, 1.7, { opacity: 0.999 });
  wrongMat.depthWrite = false;
  const wrongRing = new THREE.Mesh(new THREE.RingGeometry(BTN_R + 0.12, BTN_R + 0.36, 64), wrongMat);
  wrongRing.position.set(PHONE.chat[0], PHONE.chat[1], 0.012);
  wrongRing.renderOrder = 6;
  display.add(wrongRing);
  // the screen's light on what is around it (the grass, your hand) — never on the bench, which has its own pool
  const lamp = new THREE.PointLight(0xdfe7e1, 0, 90, 2);
  lamp.position.set(0, 0, 4);
  display.add(lamp);

  const glassSheet = solid(0x1a2226, { rough: 0.05, coat: 1, opacity: 0.16 });
  glassSheet.depthWrite = false; // the display lies under it: it must not hide it
  glassSheet.userData.depthWrite = false;
  // GLASS: the front cover, a thin dark sheet with its edges; the crack lives on it
  addMesh(glassP, plate(rrect(w - 0.06, h - 0.06, R - 0.03), 0.06, { bevel: 0.02 }).translate(0, 0, -0.03), glassSheet, { edgeOpacity: 0.75 });
  const crackMat = basic(texture(drawCrack()));
  const crack = new THREE.Mesh(new THREE.PlaneGeometry(SW, SH), crackMat);
  crack.position.z = 0.04;
  crack.renderOrder = 8;
  glassP.add(crack);

  // the canvases, drawn once (again once the fonts have arrived), the digits when their string changes
  let fontsReady = false, typedN = -1;
  const drawStatic = () => {
    drawKeypad(keyG); keyTex.needsUpdate = true;
    drawCalling(callG); callTex.needsUpdate = true;
    drawButtons(btnG); btnTex.needsUpdate = true;
    typedN = -1;
  };
  drawStatic();

  /* ── XRAY: the glass twins of back, frame and front glass ── */
  const xtwins = [];
  const twin = (geo, z, part) => {
    const mat = glassMat();
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.z = z;
    const lines = edgesOf(geo, { color: BRAND.ink, width: 1.8, opacity: 0.5 });
    mesh.add(lines);
    asShell(mesh, 20);
    mesh.visible = false;
    body.add(mesh);
    xtwins.push({ mesh, mat, lines, part });
  };
  twin(backGeo, Z0[5], back);
  twin(frameGeo, 0, frame);
  twin(plate(rrect(w - 0.06, h - 0.06, R - 0.03), 0.06, { bevel: 0.02 }).translate(0, 0, -0.03), Z0[0], glassP);

  /* ── THE BENCH: its props, in the bench's frame ── */
  const bench = new THREE.Group();
  bench.name = "phone-bench";
  const glassy = (meshes, group) => {
    const out = [];
    for (const mesh of meshes) {
      const lines = edgesOf(mesh.geometry, { color: BRAND.ink, width: 1.8, opacity: 0.6 });
      mesh.add(lines);
      group.add(mesh);
      out.push({ mat: mesh.material, lines, k: 0.6 });
    }
    asShell(meshes, 20);
    return out;
  };
  const setGlassy = (list, a) => {
    for (let i = 0; i < list.length; i++) {
      list[i].mat.uniforms.uAmount.value = a;
      list[i].lines.material.opacity = list[i].k * a;
      list[i].lines.visible = a > 0.01;
    }
  };
  // two small satellites (a body, two wings), their dish turned down to the phone
  const sats = BENCH.sats.map((at) => {
    const g = new THREE.Group();
    g.position.set(...at);
    g.lookAt(BENCH.phone[0], BENCH.phone[1], BENCH.phone[2]);
    g.rotateX(-Math.PI / 2); // its −y (the dish) toward the phone
    const meshes = [
      new THREE.Mesh(box(3.2, 3.8, 3.2, 0.2), glassMat()),
      new THREE.Mesh(box(5.6, 0.18, 2.8, 0.06), glassMat()),
      new THREE.Mesh(box(5.6, 0.18, 2.8, 0.06), glassMat()),
      new THREE.Mesh(box(1.4, 1.4, 1.4, 0.3), glassMat()),
    ];
    meshes[1].position.set(-5.2, 0, 0);
    meshes[2].position.set(5.2, 0, 0);
    meshes[3].position.set(0, -2.4, 0);
    const shells = glassy(meshes, g);
    const dishMat = glow(BRAND.veille, 1.8, { opacity: 0.999 });
    const dish = new THREE.Mesh(new THREE.CircleGeometry(0.75, 32), dishMat);
    dish.position.set(0, -3.12, 0);
    dish.rotation.x = Math.PI / 2;
    dish.renderOrder = 6;
    const dishSoft = sprite(BRAND.veille);
    dishSoft.position.set(0, -3.4, 0);
    g.add(dish, dishSoft);
    bench.add(g);
    return { g, shells, dishMat, dish, dishSoft, at: new THREE.Vector3(...at) };
  });
  // three small Wi-Fi boxes on the bench floor (a box, two antennas, a light)
  const bornes = BENCH.bornes.map((at) => {
    const g = new THREE.Group();
    g.position.set(at[0], 0, at[2]);
    g.lookAt(BENCH.phone[0], 0, BENCH.phone[2]);
    const meshes = [new THREE.Mesh(box(6, 1.6, 4, 0.3), glassMat()), new THREE.Mesh(box(0.35, 4.6, 0.35, 0.12), glassMat()), new THREE.Mesh(box(0.35, 4.6, 0.35, 0.12), glassMat())];
    meshes[0].position.y = 0.8;
    meshes[1].position.set(-2.2, 3.6, -1.2);
    meshes[2].position.set(2.2, 3.6, -1.2);
    const shells = glassy(meshes, g);
    const ledMat = glow(BRAND.veille, 2, { opacity: 0.999 });
    const led = new THREE.Mesh(box(2.4, 0.22, 0.05, 0.05), ledMat);
    led.position.set(0, 0.9, 2.04);
    led.renderOrder = 6;
    const ledSoft = sprite(BRAND.veille);
    ledSoft.position.set(0, 1.0, 2.3);
    g.add(led, ledSoft);
    bench.add(g);
    return { g, shells, ledMat, led, ledSoft };
  });
  // the receiver's strokes up to the satellites (a thin rod of light, grown from the phone), a pulse coming down
  const UP = new THREE.Vector3(0, 1, 0);
  const rodGeo = new THREE.CylinderGeometry(0.07, 0.07, 1, 10, 1, true).translate(0, 0.5, 0);
  const strokes = sats.map(() => {
    const mat = glow(BRAND.veille, 1.7, { opacity: 0.999 });
    mat.depthWrite = false;
    const rod = new THREE.Mesh(rodGeo, mat);
    rod.renderOrder = 5;
    rod.visible = false;
    const tip = sprite(BRAND.veille);
    const pulse = sprite(BRAND.veille);
    bench.add(rod, tip, pulse);
    return { mat, rod, tip, pulse };
  });
  // the Wi-Fi's rings on the bench floor, out from under the phone to the three boxes
  const ringGeo = new THREE.RingGeometry(0.975, 1, 128).rotateX(-Math.PI / 2);
  const wrings = [0, 1, 2].map(() => {
    const mat = glow(BRAND.veille, 1.4, { additive: true });
    const m = new THREE.Mesh(ringGeo, mat);
    m.renderOrder = 4;
    m.visible = false;
    bench.add(m);
    return { mat, m };
  });
  // two glass twin phones, the same breath inside
  const twinPhones = BENCH.twins.map((at, i) => {
    const g = new THREE.Group();
    g.position.set(at[0], at[1] - 0.45, at[2]);
    g.rotation.y = i ? -0.18 : 0.18;
    const shells = glassy([new THREE.Mesh(plate(rrect(w, h, R), t, { bevel: 0.08, round: 3 }).translate(0, 0, -t / 2), glassMat())], g);
    const inner = new THREE.Mesh(plate(rrect(6.3, 8.4, 0.4, 0, 2.8), 0.06, { bevel: 0.02 }), solid(0x7d8686, { rough: 0.6, opacity: 0.999 }));
    inner.position.z = -0.1;
    g.add(inner);
    const soft = breathPlate();
    soft.position.set(0, 2.8, 0.1);
    g.add(soft);
    bench.add(g);
    return { g, shells, inner, soft };
  });

  const parts = { glass: glassP, screen, frame, board, battery, back };
  const A = {
    gnss: anchor(gnssG, 0, 0, 0.4), wifi: anchor(wifiG, 0, 0, 0.4), cpu: anchor(cpuG, 0, 0, 0.4), ant: anchor(board, ax, ay - 0.35, 0.2),
    screen: anchor(screen, 0, 0, 0.1), call: anchor(screen, PHONE.call[0], PHONE.call[1], 0.1), chat: anchor(screen, PHONE.chat[0], PHONE.chat[1], 0.1),
    packet: packetG,
  };

  // the explode: one step per layer, +x and +z (a row across a camera at az −42 … −48)
  const STEP = [3.2, 3.2, 3.2]; // a rising row: a staircase across the frame, the vertical frame filled
  const vA = new THREE.Vector3(), vB = new THREE.Vector3();
  const BP = new THREE.Vector3(...BENCH.phone);
  const veille = new THREE.Color(BRAND.veille), ink = new THREE.Color(BRAND.ink);
  let lastOpen = -1, lastX = -1;
  /** A point of the board, in the bench's frame (the board's position follows the explode). */
  const onBenchFrame = (x, y, z, out) => out.set(x + board.position.x + body.position.x, y + board.position.y + body.position.y, z + board.position.z + body.position.z).add(BP);

  // (hoisted out of update: nothing is allocated there)
  const recv = (H, mat, a, boardA) => {
    mat.emissiveIntensity = 0.2 * a;
    H.rg.visible = a > 0.01;
    H.ringMat.opacity = 0.8 * a * boardA;
    H.sp.material.opacity = 0.3 * a * boardA;
    const sc = 2.6 + 0.4 * a;
    H.sp.scale.set(sc, sc, 1);
  };
  const icon = (I, off, live, inside, boardA) => {
    const o = clamp01(off);
    const a = inside * Math.max(o, 0.8 * live);
    I.mat.opacity = a * boardA;
    I.icon.visible = a > 0.004;
    I.mat.color.copy(ink).lerp(veille, live * (1 - o));
    I.smat.opacity = inside * o * boardA;
    I.strike.visible = I.smat.opacity > 0.004;
    I.strike.position.set(I.x, I.y - 1.6 * (1 - o), 2.3);
  };

  return {
    root, bench, parts, A,
    fx: { lamp, fuseMat, rimMat, wrongMat },
    update({ bench: onBench = 0, explode = 0, xray = 0, screen: on = 1, dial = 0, taps = 0, calling: cl = 0, buttons: bt = 0, wrong = 0,
      gnss = 0, wifi = 0, locOff = 0, wifiOff = 0, fuse = 0, packet: pk = 0, sleep = 0, twins: tw = 0 } = {}, time = 0) {
      const benched = onBench > 0.5;
      body.position.y = benched ? -0.45 : 0; // BENCH.phone stands 8 above the floor: the bottom edge on it
      if (!fontsReady && typeof document !== "undefined" && document.fonts?.check(`700 100px ${FONT}`)) { fontsReady = true; drawStatic(); }

      // EXPLODE — each layer in its own window, from the outside in
      const k = benched ? clamp01(explode) : 0;
      if (k !== lastOpen) {
        lastOpen = k;
        for (let i = 0; i < order.length; i++) {
          const c = 3 - i;
          const u = ease(clamp01((k - Math.abs(c) * 0.08) / 0.72));
          order[i].position.set(STEP[0] * c * u, STEP[1] * c * u, order[i].userData.z0 + STEP[2] * c * u);
        }
      }
      // XRAY — the solids of back, frame, glass fade, their glass twins rise; the board stays
      const xr = clamp01(xray);
      if (xr !== lastX) {
        lastX = xr;
        setPartOpacity(back, 1 - smooth(0, 0.7, xr));
        setPartOpacity(frame, 1 - smooth(0, 0.7, xr));
        setPartOpacity(glassP, 1 - smooth(0.05, 0.75, xr));
        setPartOpacity(screen, 1 - smooth(0.1, 0.8, xr));
        setPartOpacity(battery, 1 - 0.75 * smooth(0.2, 0.9, xr));
        for (const tw of xtwins) {
          tw.mesh.visible = xr > 0.01;
          tw.mat.uniforms.uAmount.value = smooth(0.15, 1, xr);
          tw.lines.material.opacity = 0.5 * smooth(0.15, 1, xr);
        }
      }
      for (const tw of xtwins) tw.mesh.position.copy(tw.part.position);
      crackMat.opacity = 1 - smooth(0.05, 0.75, xr);

      // THE SCREEN — its light, then what it shows; no app anywhere while it sleeps
      const lit = clamp01(on) * (1 - smooth(0, 0.6, xr)) * (1 - clamp01(sleep)) * (1 - 0.6 * k);
      const s1 = clamp01(cl), b1 = clamp01(bt), d1 = clamp01(dial);
      bg.mat.color.setScalar(0.12 + 0.88 * lit);
      bg.mat.opacity = screen.userData.part.opacity;
      bg.m.visible = bg.mat.opacity > 0.004;
      keys.mat.opacity = lit * d1 * (1 - s1) * (1 - b1);
      const n = Math.max(0, Math.min(3, Math.floor(taps + 1e-4)));
      if (n !== typedN) { typedN = n; drawTyped(typG, n); typTex.needsUpdate = true; }
      typed.mat.opacity = lit * d1 * (1 - s1) * (1 - b1);
      calling.mat.opacity = lit * s1 * (1 - b1);
      buttons.mat.opacity = lit * b1;
      keys.m.visible = keys.mat.opacity > 0.004;
      typed.m.visible = typed.mat.opacity > 0.004 && n > 0;
      calling.m.visible = calling.mat.opacity > 0.004;
      buttons.m.visible = buttons.mat.opacity > 0.004;
      const br = 0.5 - 0.5 * Math.cos((time * Math.PI * 2) / 1.6); // the call's rim breathes (1,6 s)
      rimMat.opacity = lit * s1 * (1 - b1) * (0.45 + 0.55 * br);
      rim.visible = rimMat.opacity > 0.004;
      wrongMat.opacity = lit * b1 * clamp01(wrong);
      wrongRing.visible = wrongMat.opacity > 0.004;
      lamp.intensity = benched ? 0 : 1800 * lit;

      // THE RECEIVERS — each a light that has a place: emissive, its ring, a soft glow over it
      const live = smooth(0.05, 0.2, pk) * (1 - smooth(0.85, 1, pk)); // while the message lives, the rest steps back
      const dim = 1 - 0.6 * live;
      const gl = clamp01(gnss), wl = clamp01(wifi), fu = clamp01(fuse), sl = clamp01(sleep);
      const boardA = board.userData.part.opacity;
      recv(gnssH, gnssMat, gl * dim, boardA);
      recv(wifiH, wifiMat, wl * dim, boardA);
      const cpuOn = smooth(0.5, 0.85, fu);
      recv(cpuH, dieMat, Math.max(cpuOn * (1 - 0.4 * live), 0.35 * sl), boardA);
      // the fuse: the two runs race to the processor
      const run = smooth(0, 0.6, fu);
      for (const f of fuseRuns) {
        f.m.visible = run > 0.005;
        f.m.scale.x = Math.max(0.001, f.run.len * run);
        f.head.position.set(f.run.x + Math.cos(f.run.ang) * f.run.len * run, f.run.y + Math.sin(f.run.ang) * f.run.len * run, 0.4);
        f.head.material.opacity = 0.9 * (run > 0.005 ? 1 - smooth(0.55, 0.75, fu) : 0);
        f.head.scale.set(1.4, 1.4, 1);
      }
      fuseMat.opacity = (0.95 - 0.35 * smooth(0.7, 1, fu)) * dim * boardA;
      // the sleep: a slow breath over the board (3,2 s), never a blink
      const sb = 0.5 - 0.5 * Math.cos((time * Math.PI * 2) / 3.2);
      breath.material.opacity = sl * (0.45 + 0.45 * sb) * boardA;
      breath.visible = sl > 0.004;

      // THE MESSAGE — 0,2 born in the processor · 0,6 at the antenna · 1 gone up
      const p = clamp01(pk);
      packetG.visible = p > 0.005 && p < 0.995;
      let leave = 0;
      if (packetG.visible) {
        const born = smooth(0, 0.2, p);
        const glide = ease2(clamp01((p - 0.2) / 0.4));
        leave = clamp01((p - 0.6) / 0.4);
        const y = PHONE.cpu[1] + (ay - 0.35 - PHONE.cpu[1]) * glide + 95 * Math.pow(leave, 1.7);
        packetG.position.set(0, y, 0.75);
        pHead.scale.setScalar(Math.max(0.01, born));
        pHalo.material.opacity = 0.32 * born;
        pHalo.scale.setScalar(1.7 + 2.2 * (1 - born));
        const tl = (0.4 + 2.4 * smooth(0.18, 0.4, p) * (1 - 0.3 * smooth(0.5, 0.6, p))) * (1 + 3 * leave);
        trailMat.opacity = 0.95 * smooth(0.15, 0.3, p);
        pTrail.scale.set(0.9, tl, 1);
        pTrail.position.y = -0.2;
      }
      const antOn = smooth(0.48, 0.6, p) * (1 - smooth(0.75, 0.95, p));
      antMat.emissiveIntensity = 0.55 * antOn;

      // THE ICONS — struck signal while off; the strike falls as it goes back on, the icon turns veille with its receiver
      const inside = Math.max(smooth(0.3, 0.8, xr), smooth(0.2, 0.6, k));
      icon(locIcon, locOff, gl, inside, boardA);
      icon(wifiIcon, wifiOff, wl, inside, boardA);

      /* ── the bench's props ── */
      bench.visible = benched;
      if (!benched) return;
      // the satellites come in with the receiver, the strokes grow up to them, then pulses come down
      const row = smooth(0.4, 0.9, k);
      const satA = smooth(0, 0.3, gl) * row;
      const grow = smooth(0.15, 0.85, gl) * row;
      onBenchFrame(gnssG.position.x, gnssG.position.y, 0.5, vA);
      for (let i = 0; i < sats.length; i++) {
        const S = sats[i], st = strokes[i];
        S.g.visible = satA > 0.004;
        setGlassy(S.shells, satA);
        const hit = smooth(0.8, 0.95, gl) * row;
        S.dishMat.opacity = hit;
        S.dish.visible = hit > 0.01;
        S.dishSoft.material.opacity = 0.6 * hit;
        S.dishSoft.scale.setScalar(4);
        vB.copy(S.at).sub(vA);
        const len = Math.max(0.001, vB.length() - 3.4);
        vB.normalize();
        st.rod.visible = grow > 0.004;
        st.rod.position.copy(vA);
        st.rod.quaternion.setFromUnitVectors(UP, vB);
        st.rod.scale.set(1, len * grow, 1);
        st.mat.opacity = 0.85 * dim;
        st.tip.position.copy(vA).addScaledVector(vB, len * grow);
        st.tip.material.opacity = grow > 0.004 ? 0.9 * (1 - hit * 0.6) : 0;
        st.tip.scale.setScalar(3);
        const ph = (((time + i * 0.45) / 1.3) % 1 + 1) % 1; // a pulse down every 1,3 s once linked
        st.pulse.position.copy(vA).addScaledVector(vB, len * (1 - ph));
        st.pulse.material.opacity = hit * 0.8 * Math.sin(Math.PI * ph);
        st.pulse.scale.setScalar(2.6);
      }
      // the Wi-Fi boxes come in with the Wi-Fi receiver; rings run out on the floor; each box lights when reached
      const bA = smooth(0, 0.3, wl) * row;
      const reach = smooth(0.3, 0.9, wl) * row;
      for (const b of bornes) {
        b.g.visible = bA > 0.004;
        setGlassy(b.shells, bA);
        b.ledMat.opacity = reach;
        b.led.visible = reach > 0.01;
        b.ledSoft.material.opacity = 0.7 * reach;
        b.ledSoft.scale.setScalar(5);
      }
      onBenchFrame(wifiG.position.x, 0, 0, vA);
      for (let i = 0; i < wrings.length; i++) {
        const R0 = wrings[i];
        const ph = (((time / 1.8) + i / 3) % 1 + 1) % 1;
        const rad = 4 + 44 * ph;
        R0.m.visible = wl * row > 0.01;
        R0.m.position.set(vA.x, 0.15, vA.z);
        R0.m.scale.setScalar(rad);
        setGlow(R0.mat, 0.75 * dim * bA * Math.sin(Math.PI * ph) * Math.min(1, 46 / rad * 0.25 + 0.4));
      }
      // the twins: glass, the same breath inside
      const tA = clamp01(tw);
      for (const T of twinPhones) {
        T.g.visible = tA > 0.004;
        setGlassy(T.shells, tA);
        T.inner.material.opacity = 0.999 * tA;
        T.soft.material.opacity = tA * Math.max(sl, 0.4) * (0.35 + 0.4 * sb);
      }
    },
  };
}
