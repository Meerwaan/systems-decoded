// CR05 — Air Transat 236 : THE FLIGHT DECK and THE TWO DOCUMENTS (cockpit.js, SET.POSTE). An A330 deck as a clay diorama on the warm
// floor, at true scale (docs/CR05-decors.md § cockpit.js): the main panel and its six displays (only the two ECAM in the centre live,
// drawn in CanvasTextures from the state), the glareshield and its FCU, the windshield's frame, the roof cut open, the overhead and
// its FUEL panel (WING X FEED « ON », the right pumps « OFF »), the pedestal and its thrust levers, two EMPTY seats, the side consoles,
// the first officer's side wall — and, on the warm floor behind the seats, the « bulletin » (a closed booklet) and the procedure page.
//
//   buildCockpit() → { group, A, update(S, time, px) }
//   group   the deck in its own frame (plan.js DECK): the floor at y = 0, the pilots facing −x, the captain's side toward +z; the panel's
//           face toward +x (the camera at az 40 … 90 sees it from the pilots' side). world.js shows it in SET.POSTE.
//   A       anchors: ewd (the upper screen's centre) · sd (the lower's) · memo (where « ADV » pulses) · warn (the warning area, empty) ·
//           fob (the FOB readout) · valveSym (the crossfeed symbol on the fuel page) · tankL tankR (their fills on the page) ·
//           engL engR (their EPR dials on the upper screen) · xbtn (the WING X FEED pushbutton) · pumpsR (the right pumps' buttons) ·
//           overhead (the FUEL panel's centre) · bulletin (the booklet's cover) · page (the procedure page) · note (its boxed note)
//   S       world.js FIRST; the deck reads: ecam fob adv caution xfeed pumpsR fuelL fuelR engL engR bulletin cross page culprit fault
//           depuis — and `time` (the ADV's pulse, 1 Hz). `ok` is not read: nothing on the deck turns green but the warning frame of
//           `depuis` (see below).
//
// THE SCREENS (each a 1024² canvas, redrawn only when what it shows changes; the pulse, the frames and the FOB are planes of their own):
//   E/WD   two EPR dials and two EGT dials (arcs, green needles and green sectors — no figure), the separators, the warning area (left,
//          EMPTY: no fuel-leak alarm in 2001) and the memo area (right) where « ADV » pulses white (`adv`, 1 Hz on `time`).
//          `culprit` 5 frames the empty warning area in red (`fault`); `depuis` frames it in veille green and `caution` types
//          « FUEL / FU/FOB / DISCREPANCY » in amber in it.
//   SD     the FUEL page: its title, the two engines (green running, grey dead), their feed lines and pumps (in line green = on,
//          cross line white = off), the crossfeed line and its VALVE (the bar IN LINE = open, ACROSS = shut — the Airbus symbol; green,
//          red with `culprit` 2), the two wings filled green from the trailing edge (no figure; the symbol reads full at 10 t),
//          the centre tank empty, and FOB in kg — THE ONLY FIGURE (green, its digits roll as `fob` moves; ≥ 1/8 of the screen's width).
// Nothing is written on the documents; « déséquilibre » is never written anywhere (contre-vérification § 3).
import * as THREE from "three";
import { clay, clayEdges, alarm, setAlarm } from "@kit/reconstitution.js";
import { box, cyl, plate, solid } from "@kit/build3d.js";
import { DECK, ECAM, OVERHEAD, DOCS, CULPRIT } from "./plan.js";

const DEG = Math.PI / 180;
const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
const q = (v, n) => Math.round(v * n) / n;

/* ── the deck's own layout (cm, the deck's frame) ── */
const PANEL = { back: -92, face: -84, top: 150, low: 88, ctrLow: 62, half: 112, ctrHalf: 26 };
const GLASS_X = -82.2; // the displays' glass, recessed in their bezels (the bezels' front at −81.2)
const SEAT = { x: 5, z: 50 };
const OVH = { len: 40, wide: 110, tilt: Math.abs(OVERHEAD.tilt) }; // its face looks down and aft, at the pilots
const FUEL_FULL = 9; // t: a wing's symbol reads full at 9 t (illustrative: the split and the scale are never written)
const DOC_AZ = 15; // the two documents lie with their head away from a camera at az ≈ 15: seen from there, one above the other

/* ── the screens' colours (the format's: veille green, white, amber for the `depuis` alert, red only for the part in fault) ── */
const C = { white: "#ECE8DF", dim: "#6F6C66", green: "#5CFFB0", amber: "#FFB23E", red: "#FF2D2D" };
const MONO = '"JetBrains Mono", monospace';
const DIG = "0123456789".split("");

function canvas(w, h) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const g = c.getContext("2d");
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return { c, g, t, w, h };
}

/** Rounded rectangle points (centre X Y), counter-clockwise; reverse them for a hole. */
function rrectPts(X, Y, w, h, r, n = 4) {
  const pts = [];
  const corner = (cx, cy, a0) => {
    for (let i = 0; i <= n; i++) {
      const a = a0 + (i / n) * (Math.PI / 2);
      pts.push(new THREE.Vector2(cx + r * Math.cos(a), cy + r * Math.sin(a)));
    }
  };
  corner(X + w / 2 - r, Y - h / 2 + r, -Math.PI / 2);
  corner(X + w / 2 - r, Y + h / 2 - r, 0);
  corner(X - w / 2 + r, Y + h / 2 - r, Math.PI / 2);
  corner(X - w / 2 + r, Y - h / 2 + r, Math.PI);
  return pts;
}
const shapeOf = (pts) => new THREE.Shape(pts);
const holeOf = (pts) => new THREE.Path(pts.slice().reverse());

/** A plate drawn in the deck's (z, y) plane — its shape in (−z, y) — from x0 to x0 + depth, its face toward +x. */
const zyPlate = (shape, depth, x0, bevel = 0.4) => plate(shape, depth, { bevel }).rotateY(Math.PI / 2).translate(x0, 0, 0);

/* ───────────────────────────── the screens' drawings ───────────────────────────── */

function screenBg(o) {
  const { g, w, h } = o;
  if (!o.bg) {
    o.bg = g.createRadialGradient(w * 0.5, h * 0.42, w * 0.05, w * 0.5, h * 0.5, w * 0.78);
    o.bg.addColorStop(0, "#0D1613");
    o.bg.addColorStop(1, "#030504");
  }
  g.fillStyle = o.bg;
  g.fillRect(0, 0, w, h);
}

/** An engine dial: a 240° white scale, five ticks, a green sector and needle at `v` (0 … 1). No figure. */
function dial(g, x, y, r, v) {
  const a0 = 150 * DEG, a1 = 390 * DEG, a = a0 + (a1 - a0) * clamp01(v);
  g.fillStyle = "rgba(92,255,176,0.2)";
  g.beginPath();
  g.moveTo(x, y);
  g.arc(x, y, r - 9, a0, a);
  g.closePath();
  g.fill();
  g.strokeStyle = C.white;
  g.lineCap = "butt";
  g.lineWidth = 10;
  g.beginPath();
  g.arc(x, y, r, a0, a1);
  g.stroke();
  g.beginPath();
  for (let i = 0; i <= 4; i++) {
    const t = a0 + ((a1 - a0) * i) / 4;
    g.moveTo(x + Math.cos(t) * r, y + Math.sin(t) * r);
    g.lineTo(x + Math.cos(t) * (r + 24), y + Math.sin(t) * (r + 24));
  }
  g.stroke();
  g.strokeStyle = C.green;
  g.lineWidth = 17;
  g.lineCap = "round";
  g.beginPath();
  g.moveTo(x + Math.cos(a) * r * 0.1, y + Math.sin(a) * r * 0.1);
  g.lineTo(x + Math.cos(a) * (r + 6), y + Math.sin(a) * (r + 6));
  g.stroke();
  g.fillStyle = C.green;
  g.beginPath();
  g.arc(x, y, 14, 0, 2 * Math.PI);
  g.fill();
}

const EWD = { epr: [[276, 220, 150], [748, 220, 150]], egt: [[276, 462, 104], [748, 462, 104]], sep: 592, split: 604, warn: [30, 606, 590, 996], memo: [616, 606, 996, 996] };
function drawEWD(o, eL, eR) {
  const { g } = o;
  screenBg(o);
  dial(g, ...EWD.epr[0], 0.1 + 0.62 * eL);
  dial(g, ...EWD.epr[1], 0.1 + 0.62 * eR);
  dial(g, ...EWD.egt[0], 0.1 + 0.55 * eL);
  dial(g, ...EWD.egt[1], 0.1 + 0.55 * eR);
  g.fillStyle = C.white;
  g.font = `700 50px ${MONO}`;
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillText("EPR", 512, 232);
  g.fillText("EGT", 512, 470);
  g.strokeStyle = C.white;
  g.lineWidth = 7;
  g.lineCap = "butt";
  g.beginPath();
  g.moveTo(24, EWD.sep);
  g.lineTo(1000, EWD.sep);
  g.moveTo(EWD.split, EWD.sep + 14);
  g.lineTo(EWD.split, 1000);
  g.stroke();
  o.t.needsUpdate = true;
}

/** The FUEL page. Viewer's left = the plane's left (+z): engine 1, the left wing. */
const SDL = {
  eng: [300, 724], engY: 448, xY: 558, manY: 598, pumpY: 640, pumpDx: 40, pump: 52,
  wing: { rootX: 466, tipX: 40, le: [702, 760], te: [990, 972] }, sep: 352, fobBase: 294,
};
/** A wing's outline, or (`f` < 1) its fill: from the trailing edge up to f of the chord, all along the span (its area ∝ f). */
function wingPath(g, side, f = 1) {
  const W = SDL.wing, X = (x) => (side < 0 ? x : 1024 - x);
  g.beginPath();
  g.moveTo(X(W.rootX), W.te[0] - f * (W.te[0] - W.le[0]));
  g.lineTo(X(W.tipX), W.te[1] - f * (W.te[1] - W.le[1]));
  g.lineTo(X(W.tipX), W.te[1]);
  g.lineTo(X(W.rootX), W.te[0]);
  g.closePath();
}
function drawSD(o, s) {
  const { g } = o;
  const { fL, fR, xf, pR, eLon, eRon, vRed } = s;
  screenBg(o);
  // the title, then FOB's label at the top (the figure is a plane of its own, over the band): in the close shots the top of the SD
  // stands in the middle of the frame, clear of the header and of TikTok's bottom
  g.fillStyle = C.white;
  g.font = `700 64px ${MONO}`;
  g.textAlign = "left";
  g.textBaseline = "alphabetic";
  g.fillText("FUEL", 44, 84);
  g.fillRect(44, 96, g.measureText("FUEL").width, 6);
  g.font = `700 72px ${MONO}`;
  g.fillText("FOB", 40, SDL.fobBase);
  g.lineWidth = 6;
  g.strokeStyle = C.white;
  g.beginPath();
  g.moveTo(24, SDL.sep);
  g.lineTo(1000, SDL.sep);
  g.stroke();
  const feedsL = fL > 0.004, feedsR = pR && fR > 0.004;
  const open = xf > 0.5;
  // the lines first (the symbols mask them)
  g.lineCap = "butt";
  const line = (x0, y0, x1, y1, lit) => {
    g.strokeStyle = lit ? C.green : C.dim;
    g.lineWidth = 11;
    g.beginPath();
    g.moveTo(x0, y0);
    g.lineTo(x1, y1);
    g.stroke();
  };
  for (let i = 0; i < 2; i++) {
    const x = SDL.eng[i], feeds = i === 0 ? feedsL : feedsR;
    const top = i === 0 ? feedsL || (open && feedsR) : feedsR || (open && feedsL);
    line(x, SDL.engY + 70, x, SDL.xY, top);
    line(x, SDL.xY, x, SDL.manY, feeds);
    line(x - SDL.pumpDx, SDL.manY, x + SDL.pumpDx, SDL.manY, feeds);
    for (const dx of [-SDL.pumpDx, SDL.pumpDx]) line(x + dx, SDL.manY, x + dx, SDL.pumpY + 88, feeds);
  }
  const valveCol = vRed > 0.5 ? C.red : C.green;
  line(SDL.eng[0], SDL.xY, SDL.eng[1], SDL.xY, open && (feedsL || feedsR));
  // the wings: their fill (from the trailing edge up), then the outline; the centre tank, empty
  for (let i = 0; i < 2; i++) {
    const side = i === 0 ? -1 : 1, f = i === 0 ? fL : fR;
    if (f > 0.004) {
      g.fillStyle = "rgba(92,255,176,0.86)";
      wingPath(g, side, f);
      g.fill();
      const W = SDL.wing, X = (x) => (side < 0 ? x : 1024 - x);
      g.strokeStyle = "#D2FFEA";
      g.lineWidth = 7;
      g.beginPath();
      g.moveTo(X(W.rootX), W.te[0] - f * (W.te[0] - W.le[0]));
      g.lineTo(X(W.tipX), W.te[1] - f * (W.te[1] - W.le[1]));
      g.stroke();
    }
    g.strokeStyle = C.white;
    g.lineWidth = 9;
    g.lineJoin = "round";
    wingPath(g, side);
    g.stroke();
  }
  g.strokeStyle = C.dim;
  g.lineWidth = 7;
  g.strokeRect(SDL.wing.rootX + 8, SDL.wing.le[0], 1024 - 2 * (SDL.wing.rootX + 8), SDL.wing.te[0] - SDL.wing.le[0]);
  // the pumps: in line green = on, across white = off
  for (let i = 0; i < 2; i++) {
    const on = i === 0 ? true : !!pR;
    for (const dx of [-SDL.pumpDx, SDL.pumpDx]) {
      const x = SDL.eng[i] + dx, y = SDL.pumpY, h = SDL.pump / 2;
      g.fillStyle = "#050807";
      g.fillRect(x - h, y - h, 2 * h, 2 * h);
      g.strokeStyle = on ? C.green : C.white;
      g.lineWidth = 7;
      g.strokeRect(x - h, y - h, 2 * h, 2 * h);
      g.lineWidth = 9;
      g.beginPath();
      if (on) {
        g.moveTo(x, y - h + 6);
        g.lineTo(x, y + h - 6);
      } else {
        g.moveTo(x - h + 6, y);
        g.lineTo(x + h - 6, y);
      }
      g.stroke();
    }
  }
  // the engines: a nacelle seen from above, green running, grey dead
  for (let i = 0; i < 2; i++) {
    const x = SDL.eng[i], y = SDL.engY, run = i === 0 ? eLon : eRon;
    g.strokeStyle = run ? C.green : C.dim;
    g.fillStyle = "#050807";
    g.lineWidth = 9;
    g.beginPath();
    g.roundRect(x - 46, y - 68, 92, 138, 26);
    g.fill();
    g.stroke();
    g.lineWidth = 12;
    g.beginPath();
    g.moveTo(x - 30, y - 38);
    g.lineTo(x + 30, y - 38);
    g.stroke();
  }
  // the crossfeed valve: a circle, its bar in line (open) or across (shut)
  {
    const x = 512, y = SDL.xY, a = (1 - xf) * (Math.PI / 2);
    g.fillStyle = "#050807";
    g.strokeStyle = valveCol;
    g.lineWidth = 10;
    g.beginPath();
    g.arc(x, y, 44, 0, 2 * Math.PI);
    g.fill();
    g.stroke();
    g.lineWidth = 13;
    g.lineCap = "round";
    g.beginPath();
    g.moveTo(x - Math.cos(a) * 32, y - Math.sin(a) * 32);
    g.lineTo(x + Math.cos(a) * 32, y + Math.sin(a) * 32);
    g.stroke();
    g.lineCap = "butt";
  }
  o.t.needsUpdate = true;
}

/** The FOB figure in kg, right-aligned, its digits rolling between hundreds (`H` = hundreds of kg, continuous). */
const FOBP = { x0: 200, y0: 114, x1: 1004, y1: 340, font: 236, kg: 84 }; // its rectangle on the SD (px)
function drawFob(o, H) {
  const { g, w, h } = o;
  g.clearRect(0, 0, w, h);
  g.font = `800 ${FOBP.font}px ${MONO}`;
  g.textAlign = "left";
  g.textBaseline = "alphabetic";
  const cw = g.measureText("0").width;
  const asc = g.measureText("0").actualBoundingBoxAscent || FOBP.font * 0.73;
  const base = h * 0.5 + asc * 0.5, LH = asc * 1.34;
  const right = w - 150;
  g.save();
  g.beginPath();
  g.rect(0, base - asc - 14, w, asc + 32);
  g.clip();
  g.fillStyle = C.green;
  let x = right - cw;
  g.fillText("0", x, base);
  x -= cw;
  g.fillText("0", x, base);
  const n = Math.floor(H + 1e-6), f = H - n;
  let p = 1;
  for (let i = 0; i < 5; i++) {
    if (i === 1) x -= cw * 0.42;
    x -= cw;
    const lower = n % p, roll = i === 0 ? f : lower === p - 1 ? f : 0;
    if (i > 0 && n < p && roll === 0) break;
    const val = Math.floor(n / p) % 10;
    if (!(i > 0 && n < p)) g.fillText(DIG[val], x, base - roll * LH);
    if (roll > 0) g.fillText(DIG[(val + 1) % 10], x, base + LH - roll * LH);
    p *= 10;
  }
  g.restore();
  g.fillStyle = C.white;
  g.font = `700 ${FOBP.kg}px ${MONO}`;
  g.fillText("KG", right + 26, base);
  o.t.needsUpdate = true;
}

const CAUTION = [["F", "U", "E", "L"], ["F", "U", "/", "F", "O", "B"], ["D", "I", "S", "C", "R", "E", "P", "A", "N", "C", "Y"]];
const CAUTION_N = CAUTION.reduce((a, l) => a + l.length, 0);
function drawCaution(o, n) {
  const { g, w, h } = o;
  g.clearRect(0, 0, w, h);
  g.font = `800 128px ${MONO}`;
  g.textAlign = "left";
  g.textBaseline = "alphabetic";
  g.fillStyle = C.amber;
  const cw = g.measureText("M").width;
  let k = 0;
  for (let l = 0; l < CAUTION.length; l++) {
    const y = 178 + l * 196;
    for (let i = 0; i < CAUTION[l].length; i++, k++) if (k < n) g.fillText(CAUTION[l][i], 64 + i * cw, y);
    if (l === 0 && n >= 4) g.fillRect(64, y + 18, 4 * cw, 9);
  }
  o.t.needsUpdate = true;
}

/* ───────────────────────────── the other drawings (static) ───────────────────────────── */

function drawLens(o, word) {
  const { g, w, h } = o;
  g.fillStyle = "#0E0D0B";
  g.fillRect(0, 0, w, h);
  g.fillStyle = "#1B1916";
  g.fillRect(10, 10, w - 20, h / 2 - 16);
  g.fillStyle = "#FFF4DE";
  g.font = `800 ${word.length > 2 ? 86 : 104}px ${MONO}`;
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillText(word, w / 2, h * 0.73);
  o.t.needsUpdate = true;
}

/** The FUEL panel's lettering, as a pilot reads it looking up: its top toward the back, its left toward +z. 21.33 px/cm. */
const FP = { x: [-13.5, 9.5], z: 24, k: 21.33, btn: -4.5, pumps: [11, 17] };
function drawFuelPanel(o) {
  const { g, w, h } = o;
  const X = (z) => (FP.z - z) * FP.k, Y = (x) => (FP.x[1] - x) * FP.k;
  g.clearRect(0, 0, w, h);
  g.fillStyle = "#F4EEDF";
  g.strokeStyle = "#F4EEDF";
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.font = `800 44px ${MONO}`;
  g.fillText("FUEL", w / 2, Y(7.4));
  g.lineWidth = 4;
  g.beginPath();
  g.moveTo(40, Y(7.4));
  g.lineTo(w / 2 - 74, Y(7.4));
  g.moveTo(w / 2 + 74, Y(7.4));
  g.lineTo(w - 40, Y(7.4));
  g.stroke();
  g.font = `700 32px ${MONO}`;
  const groups = [["L TK PUMPS", 14, 4.6], ["WING X FEED", 0, 0], ["R TK PUMPS", -14, 4.6]];
  for (const [txt, z, half] of groups) {
    g.fillText(txt, X(z), Y(2.2));
    if (half) {
      g.beginPath();
      g.moveTo(X(z + half), Y(-1.3));
      g.lineTo(X(z + half), Y(0.6));
      g.lineTo(X(z - half), Y(0.6));
      g.lineTo(X(z - half), Y(-1.3));
      g.stroke();
    }
  }
  g.globalAlpha = 0.55;
  g.lineWidth = 3;
  g.strokeRect(8, 8, w - 16, h - 16);
  g.globalAlpha = 1;
  o.t.needsUpdate = true;
}

/** The rest of the overhead: sub-panel borders and short bars where their legends would be (nothing legible). */
function drawOverheadFace(o, panels) {
  const { g, w, h } = o;
  const kx = w / OVH.wide, ky = h / OVH.len;
  g.clearRect(0, 0, w, h);
  g.strokeStyle = "rgba(236,230,214,0.5)";
  g.fillStyle = "rgba(236,230,214,0.42)";
  g.lineWidth = 3;
  for (const p of panels) {
    const x0 = (OVH.wide / 2 - (p.z + p.wz / 2)) * kx, y0 = (OVH.len / 2 - (p.x + p.wx / 2)) * ky;
    g.strokeRect(x0, y0, p.wz * kx, p.wx * ky);
    g.fillRect(x0 + p.wz * kx * 0.3, y0 + 6, p.wz * kx * 0.4, 5);
    for (const b of p.btns) g.fillRect((OVH.wide / 2 - b[1]) * kx - 14, (OVH.len / 2 - b[0] - 3.3) * ky, 28, 4);
  }
  o.t.needsUpdate = true;
}

/* the documents: grey bars, never text */
const hash = (n) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
function drawCover(o) {
  const { g, w, h } = o;
  g.fillStyle = "#7F7C77";
  g.fillRect(0, 0, w, h);
  g.strokeStyle = "#5E5B57";
  g.lineWidth = 8;
  g.strokeRect(26, 26, w - 52, h - 52);
  g.fillStyle = "#383633";
  g.fillRect(26, 78, w - 52, 168);
  g.fillStyle = "#E4DFD4";
  g.fillRect(64, 112, 300, 30);
  g.fillRect(64, 160, 210, 18);
  g.fillRect(64, 194, 250, 14);
  g.fillStyle = "#E4DFD4";
  g.fillRect(w - 128, 104, 64, 64);
  g.fillStyle = "#383633";
  g.fillRect(w - 116, 116, 40, 40);
  g.fillStyle = "#5E5B57";
  for (let i = 0; i < 6; i++) g.fillRect(64, 318 + i * 40, 250 + 120 * hash(i + 3), 11);
  g.fillStyle = "#383633";
  g.fillRect(26, h - 96, w - 52, 44);
  o.t.needsUpdate = true;
}
const NOTE = { z: 3.6, w: 17, d: 6.8 }; // the boxed note on the page (doc frame: z toward the page's foot)
function drawPage(o) {
  const { g, w, h } = o;
  const Y = (z) => ((z + DOCS.h / 2) / DOCS.h) * h;
  g.fillStyle = "#F1ECE2";
  g.fillRect(0, 0, w, h);
  g.fillStyle = "#34322F";
  g.fillRect(30, 30, w - 60, 66);
  g.fillStyle = "#EDE7DA";
  g.fillRect(52, 54, 220, 18);
  g.fillStyle = "#86837D";
  const skip0 = Y(NOTE.z - NOTE.d / 2) - 22, skip1 = Y(NOTE.z + NOTE.d / 2) + 16;
  let k = 0;
  for (let y = 132; y < h - 40; y += 25) {
    if (y > skip0 && y < skip1) continue;
    const para = (k + 1) % 6 === 0;
    if (!para) g.fillRect(44, y, (w - 88) * (0.55 + 0.45 * hash(k + 11)), 7);
    k++;
  }
  o.t.needsUpdate = true;
}
function drawNote(o) {
  const { g, w, h } = o;
  g.fillStyle = "#F4EFE5";
  g.fillRect(0, 0, w, h);
  g.strokeStyle = "#1E1C1A";
  g.lineWidth = 12;
  g.strokeRect(8, 8, w - 16, h - 16);
  g.fillStyle = "#1E1C1A";
  g.beginPath();
  g.moveTo(86, 44);
  g.lineTo(136, 150);
  g.lineTo(36, 150);
  g.closePath();
  g.fill();
  g.fillStyle = "#F4EFE5";
  g.fillRect(81, 78, 10, 40);
  g.fillRect(81, 126, 10, 11);
  g.fillStyle = "#1E1C1A";
  g.fillRect(170, 54, 290, 14);
  g.fillRect(170, 92, 250, 12);
  g.fillRect(170, 128, 200, 12);
  o.t.needsUpdate = true;
}
function drawFelt(o) {
  const { g, w, h } = o;
  g.clearRect(0, 0, w, h);
  for (let x = 0; x < w; x += 2) {
    const t = x / w;
    const wob = 0.84 + 0.08 * Math.sin(t * 17 + 1.3) + 0.05 * Math.sin(t * 43 + 0.4);
    const end = Math.min(1, Math.sqrt(Math.min(x, w - x) / 46 + 0.12));
    const half = 50 * wob * end;
    g.fillStyle = `rgba(255,${44 + Math.round(10 * hash(x))},44,${(0.88 + 0.1 * hash(x + 7)).toFixed(3)})`;
    g.fillRect(x, h / 2 - half + 3 * Math.sin(t * 9), 2.6, 2 * half);
  }
  g.globalCompositeOperation = "source-atop";
  for (let k = 0; k < 6; k++) {
    g.fillStyle = "rgba(150,8,10,0.28)";
    g.fillRect(0, 26 + k * 13 + 6 * hash(k), w, 2 + 2 * hash(k + 9));
  }
  g.globalCompositeOperation = "source-over";
  o.t.needsUpdate = true;
}

/* ───────────────────────────── the deck ───────────────────────────── */

export function buildCockpit() {
  const group = new THREE.Group();
  group.name = "cockpit";
  const M = {
    panel: clay({ tone: -0.1 }), bezel: clay({ tone: -0.66 }), glare: clay({ tone: -0.5 }), fcu: clay({ tone: -0.8 }),
    frame: clay({ tone: -0.38 }), floor: clay({ tone: -0.62 }), pedestal: clay({ tone: -0.3 }), console: clay({ tone: -0.34 }),
    seat: clay({ tone: 0.1 }), seatFrame: clay({ tone: -0.55 }), lever: clay({ tone: 0.5 }), knob: clay({ tone: 0.25 }),
    ovh: clay({ tone: -0.44 }), fuel: clay({ tone: -0.04 }), btn: clay({ tone: -0.72 }), wall: clay({ tone: -0.22 }),
    off: solid(0x090a0a, { rough: 0.16, metal: 0, env: 1.25 }), lensOff: solid(0x15130f, { rough: 0.28, metal: 0, env: 0.9 }),
  };
  const put = (parent, geo, mat, pos, rot, o = {}) => {
    const m = new THREE.Mesh(geo, mat);
    if (pos) m.position.set(pos[0], pos[1], pos[2]);
    if (rot) m.rotation.set(rot[0], rot[1], rot[2]);
    m.castShadow = o.cast !== false;
    m.receiveShadow = true;
    if (o.edges !== false) m.add(clayEdges(geo, o.edge ? { opacity: o.edge } : undefined));
    parent.add(m);
    return m;
  };
  const point = (parent, x, y, z) => {
    const p = new THREE.Object3D();
    p.position.set(x, y, z);
    parent.add(p);
    return p;
  };

  /* the cockpit floor (it stops behind the seats: the documents lie on the studio's warm floor) */
  put(group, box(158, 3, 236, 0.8), M.floor, [-38, 1.5, 0]);
  for (const z of [-30, 30]) put(group, box(118, 0.8, 3, 0.2), M.seatFrame, [-6, 3.4, z], null, { edges: false });

  /* the main panel: the centre section down to the pedestal, knee room under the sides */
  {
    const P = PANEL, out = [[-P.half, P.low], [-P.ctrHalf, P.low], [-P.ctrHalf, P.ctrLow], [P.ctrHalf, P.ctrLow], [P.ctrHalf, P.low], [P.half, P.low], [P.half, P.top], [-P.half, P.top]];
    put(group, zyPlate(shapeOf(out.map(([z, y]) => new THREE.Vector2(-z, y))), P.face - P.back, P.back, 0.6), M.panel);
  }
  /* the six displays: the two ECAM in the centre live; the PFD and ND either side are dark glass */
  const S0 = ECAM.w + 2 * ECAM.bezel;
  const bezel = (z, y, size = ECAM.w, outer = size + 2 * ECAM.bezel) => {
    const sh = shapeOf(rrectPts(-z, y, outer, outer, 1.4));
    sh.holes.push(holeOf(rrectPts(-z, y, size + 0.3, size + 0.3, 0.4)));
    put(group, zyPlate(sh, 2.8, PANEL.face, 0.45), M.bezel);
  };
  const darkScreen = (z, y, size) => put(group, new THREE.PlaneGeometry(size, size).rotateY(Math.PI / 2), M.off, [GLASS_X, y, z], null, { edges: false, cast: false });
  for (const z of [86, 60, -60, -86]) {
    bezel(z, ECAM.ewd[1], ECAM.w);
    darkScreen(z, ECAM.ewd[1], ECAM.w);
  }
  bezel(0, ECAM.ewd[1]);
  bezel(0, ECAM.sd[1]);
  // the standby instrument and the clock (captain's side), the gear lever and the autobrake (first officer's side)
  const SIDE = 21; // the standby instruments and the gear lever, close to the ECAM: they frame it in the close shots
  bezel(SIDE, ECAM.ewd[1] - 1, 9, 13);
  darkScreen(SIDE, ECAM.ewd[1] - 1, 9);
  put(group, cyl(5.2, 2.4, 0.4, 40), M.bezel, [PANEL.face + 1.2, ECAM.sd[1] + 2, SIDE], [0, 0, Math.PI / 2]);
  put(group, new THREE.CircleGeometry(4.2, 40).rotateY(Math.PI / 2), M.off, [PANEL.face + 2.5, ECAM.sd[1] + 2, SIDE], null, { edges: false, cast: false });
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * 2 * Math.PI;
    put(group, box(0.3, 1.1, 0.35, 0.1), M.knob, [PANEL.face + 2.6, ECAM.sd[1] + 2 + 3.4 * Math.cos(a), SIDE + 3.4 * Math.sin(a)], [a, 0, 0], { edges: false, cast: false });
  }
  put(group, box(2.4, 26, 13, 0.6), M.bezel, [PANEL.face + 1.2, ECAM.sd[1] - 2, -SIDE]);
  {
    const lever = new THREE.Group();
    lever.position.set(PANEL.face + 2.4, ECAM.sd[1] - 9, -SIDE);
    lever.rotation.z = -8 * DEG;
    group.add(lever);
    put(lever, box(2.2, 15, 2.2, 0.5), M.knob, [2, 7.5, 0], [0, 0, -0.5]);
    put(lever, cyl(4.2, 2.6, 0.5, 36), M.lever, [5.4, 15.5, 0], [0, 0, Math.PI / 2]); // the wheel-shaped knob
  }
  for (let i = 0; i < 3; i++) put(group, box(1.6, 3.6, 4.2, 0.4), M.btn, [PANEL.face + 0.8, ECAM.ewd[1] + 6 - i * 5, -SIDE]);

  /* the live screens and what lies on them */
  const ewd = canvas(1024, 1024), sd = canvas(1024, 1024);
  const ewdMat = new THREE.MeshBasicMaterial({ map: ewd.t });
  const sdMat = new THREE.MeshBasicMaterial({ map: sd.t });
  const glassAt = (c, u, v, dx = 0) => [GLASS_X + dx, c[1] + (0.5 - v) * ECAM.h, c[2] - (u - 0.5) * ECAM.w];
  put(group, new THREE.PlaneGeometry(ECAM.w, ECAM.h).rotateY(Math.PI / 2), ewdMat, glassAt(ECAM.ewd, 0.5, 0.5), null, { edges: false, cast: false });
  put(group, new THREE.PlaneGeometry(ECAM.w, ECAM.h).rotateY(Math.PI / 2), sdMat, glassAt(ECAM.sd, 0.5, 0.5), null, { edges: false, cast: false });
  /** A plane over a screen's pixel rectangle [x0 y0 x1 y1] (1024² px), `layer` steps above the glass. */
  const overlay = (c, [x0, y0, x1, y1], tex, layer, o = {}) => {
    const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, opacity: o.opacity ?? 1, polygonOffset: true, polygonOffsetFactor: -1 - layer, polygonOffsetUnits: -1 - layer });
    const w = ((x1 - x0) / 1024) * ECAM.w, h = ((y1 - y0) / 1024) * ECAM.h;
    const m = put(group, new THREE.PlaneGeometry(w, h).rotateY(Math.PI / 2), mat, glassAt(c, (x0 + x1) / 2048, (y0 + y1) / 2048, 0.03 * layer), null, { edges: false, cast: false });
    m.renderOrder = 4 + layer;
    return { m, mat };
  };
  const frameTex = canvas(1024, 712), cautionTex = canvas(1024, 712), advTex = canvas(512, 524), fobTex = canvas(1024, 284);
  {
    const { g, w, h } = frameTex;
    g.strokeStyle = "#FFFFFF";
    g.shadowColor = "#FFFFFF";
    g.shadowBlur = 26;
    g.lineWidth = 16;
    g.beginPath();
    g.roundRect(34, 34, w - 68, h - 68, 22);
    g.stroke();
    frameTex.t.needsUpdate = true;
  }
  const frame = overlay(ECAM.ewd, EWD.warn, frameTex.t, 1, { opacity: 0 });
  const caution = overlay(ECAM.ewd, EWD.warn, cautionTex.t, 2);
  const adv = overlay(ECAM.ewd, EWD.memo, advTex.t, 2, { opacity: 0 });
  const fob = overlay(ECAM.sd, [FOBP.x0, FOBP.y0, FOBP.x1, FOBP.y1], fobTex.t, 2);
  adv.mat.color.setScalar(1.08);
  // a faint reflection across each live glass (additive, static): the screens read as glass, not as flat prints
  const sheenTex = canvas(256, 256);
  {
    const { g, w, h } = sheenTex;
    const lg = g.createLinearGradient(0, 0, w, h);
    lg.addColorStop(0, "rgba(255,246,232,0.075)");
    lg.addColorStop(0.34, "rgba(255,246,232,0.03)");
    lg.addColorStop(0.36, "rgba(255,246,232,0)");
    lg.addColorStop(1, "rgba(255,246,232,0)");
    g.fillStyle = lg;
    g.fillRect(0, 0, w, h);
    sheenTex.t.needsUpdate = true;
  }
  for (const c of [ECAM.ewd, ECAM.sd]) {
    const s = overlay(c, [0, 0, 1024, 1024], sheenTex.t, 4);
    s.mat.blending = THREE.AdditiveBlending;
  }
  const drawAdv = () => {
    const { g, w, h } = advTex;
    g.clearRect(0, 0, w, h);
    g.fillStyle = "#FFFFFF";
    g.shadowColor = "rgba(255,255,255,0.7)";
    g.shadowBlur = 22;
    g.font = `800 188px ${MONO}`;
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText("ADV", w / 2, h * 0.5);
    g.shadowBlur = 0;
    advTex.t.needsUpdate = true;
  };

  /* the glareshield and its FCU */
  put(group, box(30, 12, 230, 3.5), M.glare, [-93, 155, 0]);
  put(group, box(2.2, 7, 74, 0.6), M.fcu, [-77.2, 154.5, 0]);
  for (const z of [-62, 62]) put(group, box(2.2, 7, 26, 0.6), M.fcu, [-77.2, 154.5, z]);
  for (const z of [-27, -9, 9, 27]) put(group, cyl(1.7, 2.6, 0.3, 28), M.knob, [-75.2, 154.5, z], [0, 0, Math.PI / 2]);
  for (const z of [-18, 0, 18]) put(group, box(0.6, 2.4, 7, 0.2), M.off, [-76, 157.2, z], null, { edges: false });

  /* the windshield's frame (no glass: a diorama), the roof cut open, the first officer's side wall */
  {
    const b = [-104, 161], t = [-74, 192], L = Math.hypot(t[0] - b[0], t[1] - b[1]), a = -Math.atan2(t[0] - b[0], t[1] - b[1]);
    for (const z of [0, 56, -56, 110, -110]) put(group, box(4.5, L, 4.5, 1), M.frame, [(b[0] + t[0]) / 2, (b[1] + t[1]) / 2, z], [0, 0, a]);
    put(group, box(5, 5, 226, 1), M.frame, [t[0], t[1], 0]);
    put(group, box(120, 4, 232, 1.2), M.wall, [-15, 202, 0], [0, 0, 8 * DEG]);
    const out = [[-100, 66], [42, 66], [42, 210], [-72, 196], [-104, 160]].map(([x, y]) => new THREE.Vector2(x, y));
    const sh = shapeOf(out);
    sh.holes.push(holeOf([[-94, 118], [-64, 118], [-66, 170], [-92, 158]].map(([x, y]) => new THREE.Vector2(x, y))));
    sh.holes.push(holeOf([[-54, 116], [-18, 116], [-18, 168], [-56, 172]].map(([x, y]) => new THREE.Vector2(x, y))));
    put(group, plate(sh, 4, { bevel: 0.6 }).translate(0, 0, -121), M.wall);
  }

  /* the pedestal, its MCDUs, thrust levers and engine masters */
  {
    const out = [[-86, 3], [-86, 90], [-62, 92], [14, 74], [14, 3]].map(([x, y]) => new THREE.Vector2(x, y));
    put(group, plate(shapeOf(out), 40, { bevel: 0.8 }).translate(0, 0, -20), M.pedestal);
    for (const z of [-10, 10]) {
      put(group, box(15, 1.4, 16, 0.4), M.bezel, [-74, 91.6, z], [0, 0, -2 * DEG]);
      put(group, new THREE.PlaneGeometry(9, 10).rotateX(-Math.PI / 2), M.off, [-76, 92.4, z], null, { edges: false, cast: false });
    }
    const slope = Math.atan2(74 - 92, 14 + 62);
    put(group, box(22, 5, 30, 1.2), M.bezel, [-38, 87.4, 0], [0, 0, slope]);
    for (const z of [-5.5, 5.5]) {
      put(group, box(2.4, 13, 2.6, 0.5), M.knob, [-37, 95, z], [0, 0, 12 * DEG]);
      put(group, box(10, 3.4, 4.6, 1.2), M.lever, [-38.5, 101.5, z], [0, 0, 12 * DEG]);
    }
    for (const z of [-6, 6]) put(group, cyl(1.8, 4.2, 0.4, 28), M.lever, [-6, 79.5, z]);
  }

  /* the side consoles and their side sticks */
  for (const z of [-103, 103]) {
    put(group, box(104, 66, 24, 3), M.console, [-36, 36, z]);
    put(group, cyl(1.8, 6, 0.4, 24), M.bezel, [-34, 71, z]);
    put(group, box(4.4, 11, 4.4, 1.6), M.knob, [-34.6, 79, z], [0, 0, 6 * DEG]);
  }

  /* the two seats, EMPTY */
  for (const zc of [-SEAT.z, SEAT.z]) {
    const s = new THREE.Group();
    s.position.set(SEAT.x, 3, zc);
    group.add(s);
    for (const z of [-11, 11]) put(s, box(64, 3, 4, 0.8), M.seatFrame, [0, 1.5, z]);
    put(s, box(30, 34, 26, 2), M.seatFrame, [2, 18, 0]);
    put(s, box(48, 11, 50, 4), M.seat, [-1, 40, 0]);
    put(s, box(11, 66, 48, 4.5), M.seat, [25, 76, 0], [0, 0, -9 * DEG]);
    put(s, box(9, 18, 30, 4), M.seat, [31.5, 118, 0], [0, 0, -9 * DEG]);
    for (const z of [-28, 28]) {
      put(s, box(36, 4, 6.5, 1.8), M.seatFrame, [2, 61, z]);
      put(s, box(4, 18, 4, 1.2), M.seatFrame, [17, 52, z]);
    }
  }

  /* the overhead, its face looking down and aft; the FUEL panel in the centre, a little lighter than the rest */
  const ovh = new THREE.Group();
  ovh.position.set(OVERHEAD.at[0], OVERHEAD.at[1], OVERHEAD.at[2]);
  ovh.rotation.z = OVH.tilt * DEG;
  group.add(ovh);
  {
    const L = OVH.len / 2, out = [[-L, 0], [L, 0], [L, 9], [-L, 27]].map(([x, y]) => new THREE.Vector2(x, y));
    put(ovh, plate(shapeOf(out), OVH.wide, { bevel: 0.8 }).translate(0, 0, -OVH.wide / 2), M.ovh);
  }
  // the lenses face −y in the overhead's frame, their top toward the back (+x), their left toward +z
  const faceDown = new THREE.Matrix4().makeBasis(new THREE.Vector3(0, 0, -1), new THREE.Vector3(1, 0, 0), new THREE.Vector3(0, -1, 0));
  const lensGeo = new THREE.PlaneGeometry(3.9, 3.9).applyMatrix4(faceDown);
  const BTN = 4.4, BODY = 1.7;
  const button = (x, z, face, lensMat) => {
    put(ovh, box(BTN, BODY, BTN, 0.4), M.btn, [x, face - BODY / 2, z]);
    const lens = new THREE.Mesh(lensGeo, lensMat);
    lens.position.set(x, face - BODY - 0.03, z);
    ovh.add(lens);
    return lens;
  };
  const panels = [];
  const sub = (x, wx, z, wz, rows, cols) => {
    const p = { x, wx, z, wz, btns: [] };
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) p.btns.push([x - wx / 2 + (wx * (r + 0.5)) / rows - 1, z + wz / 2 - (wz * (c + 0.5)) / cols]);
    panels.push(p);
  };
  sub(12.5, 13, 0, 48, 1, 5);
  sub(-17, 5, 0, 48, 1, 0);
  for (const s of [-1, 1]) {
    sub(-10, 19, s * 40, 28, 2, 3);
    sub(10, 19, s * 40, 28, 2, 3);
  }
  for (const p of panels) for (const [x, z] of p.btns) button(x, z, 0, M.lensOff);
  const faceTex = canvas(1536, 560);
  drawOverheadFace(faceTex, panels);
  {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(OVH.wide, OVH.len).applyMatrix4(faceDown), new THREE.MeshBasicMaterial({ map: faceTex.t, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
    m.material.color.setScalar(0.55);
    m.position.set(0, -0.04, 0);
    m.renderOrder = 3;
    ovh.add(m);
  }
  const FPx = (FP.x[0] + FP.x[1]) / 2, FPw = FP.x[1] - FP.x[0];
  put(ovh, box(FPw, 0.8, 2 * FP.z, 0.25), M.fuel, [FPx, -0.4, 0]);
  const fuelTex = canvas(Math.round(2 * FP.z * FP.k), Math.round(FPw * FP.k));
  {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(2 * FP.z, FPw).applyMatrix4(faceDown), new THREE.MeshBasicMaterial({ map: fuelTex.t, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
    m.material.color.setScalar(0.92);
    m.position.set(FPx, -0.83, 0);
    m.renderOrder = 3;
    ovh.add(m);
  }
  const onTex = canvas(256, 256), offTex = canvas(256, 256);
  const lens = (tex) => new THREE.MeshBasicMaterial({ map: tex.t, color: 0x2a2a2a });
  const xfeedMat = lens(onTex), pumpRMat = lens(offTex), pumpLMat = lens(offTex);
  button(FP.btn, 0, -0.8, xfeedMat);
  for (const z of FP.pumps) {
    button(FP.btn, z, -0.8, pumpLMat);
    button(FP.btn, -z, -0.8, pumpRMat);
  }
  const lensY = -0.8 - BODY - 0.1;

  /* the deck's flood light (warm; cold under `depuis`): it lights the panel's face and the overhead, which the studio's key cannot reach */
  const flood = new THREE.PointLight(0xffd6ac, 0.5, 340, 0);
  flood.position.set(-8, 170, 6);
  group.add(flood);
  const WARM = new THREE.Color(0xffd6ac), COLD = new THREE.Color(0xeef3f0);

  /* the two documents, on the warm floor behind the seats, their head away from the camera */
  const flat = (w, h) => new THREE.PlaneGeometry(w, h).rotateX(-Math.PI / 2); // lying face up, its top toward −z (the doc's head)
  const docAt = (at) => {
    const g = new THREE.Group();
    g.position.set(at[0], 0, at[2]);
    g.rotation.y = DOC_AZ * DEG;
    group.add(g);
    return g;
  };
  // the bulletin: a closed booklet (its body red with `culprit` 3, its cover grey), the felt band across the cover (`cross`)
  const bul = docAt(DOCS.bulletin);
  const bulBody = alarm({ tone: 0.55, noOk: true });
  put(bul, box(DOCS.w, 1.2, DOCS.h, 0.3), bulBody, [0, 0.6, 0]);
  const coverTex = canvas(512, 724);
  const coverMat = clay({ tone: 0.9 });
  coverMat.map = coverTex.t;
  coverMat.color.setRGB(1, 1, 1);
  put(bul, flat(DOCS.w - 0.5, DOCS.h - 0.5), coverMat, [0, 1.215, 0], null, { edges: false, cast: false });
  const feltTex = canvas(1024, 128);
  feltTex.t.wrapS = THREE.ClampToEdgeWrapping;
  const feltMat = new THREE.MeshBasicMaterial({ map: feltTex.t, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 });
  const band = { from: [-0.4 * DOCS.w, 0.3 * DOCS.h], to: [0.42 * DOCS.w, -0.33 * DOCS.h], w: 3.4 };
  const bandL = Math.hypot(band.to[0] - band.from[0], band.to[1] - band.from[1]);
  const felt = new THREE.Mesh(new THREE.PlaneGeometry(bandL, band.w).translate(bandL / 2, 0, 0).rotateX(-Math.PI / 2), feltMat);
  felt.position.set(band.from[0], 1.25, band.from[1]);
  felt.rotation.y = Math.atan2(-(band.to[1] - band.from[1]), band.to[0] - band.from[0]);
  felt.renderOrder = 5;
  bul.add(felt);
  // the procedure page and its boxed note (red with `culprit` 4)
  const pg = docAt(DOCS.page);
  const pageTex = canvas(512, 724);
  const pageMat = clay({ tone: 1 });
  pageMat.map = pageTex.t;
  pageMat.color.setRGB(1, 1, 1);
  put(pg, box(DOCS.w, 0.16, DOCS.h, 0.05), clay({ tone: 0.7 }), [0, 0.08, 0], null, { cast: false });
  put(pg, flat(DOCS.w, DOCS.h), pageMat, [0, 0.165, 0], null, { edges: false, cast: false });
  const noteTex = canvas(512, 205);
  const noteMat = alarm({ tone: 1, noOk: true, peak: 1.0 });
  noteMat.map = noteTex.t;
  noteMat.emissiveMap = noteTex.t;
  put(pg, flat(NOTE.w, NOTE.d), noteMat, [0, 0.2, NOTE.z], null, { edges: false, cast: false });

  /* the anchors */
  const scr = (c, px, py) => point(group, ...glassAt(c, px / 1024, py / 1024, 0.1));
  const lensPt = (z) => point(ovh, FP.btn, lensY, z);
  const onDoc = (d, x, y, z) => point(d, x, y, z);
  const A = {
    ewd: scr(ECAM.ewd, 512, 512), sd: scr(ECAM.sd, 512, 512),
    memo: scr(ECAM.ewd, (EWD.memo[0] + EWD.memo[2]) / 2, (EWD.memo[1] + EWD.memo[3]) / 2),
    warn: scr(ECAM.ewd, (EWD.warn[0] + EWD.warn[2]) / 2, (EWD.warn[1] + EWD.warn[3]) / 2),
    engL: scr(ECAM.ewd, EWD.epr[0][0], EWD.epr[0][1]), engR: scr(ECAM.ewd, EWD.epr[1][0], EWD.epr[1][1]),
    fob: scr(ECAM.sd, 600, 226), valveSym: scr(ECAM.sd, 512, SDL.xY),
    tankL: scr(ECAM.sd, 290, 880), tankR: scr(ECAM.sd, 734, 880),
    xbtn: lensPt(0), pumpsR: lensPt(-(FP.pumps[0] + FP.pumps[1]) / 2), overhead: point(ovh, FPx, -1, 0),
    bulletin: onDoc(bul, 0, 1.3, 0), page: onDoc(pg, 0, 0.3, -3), note: onDoc(pg, 0, 0.3, NOTE.z),
  };

  /* drawing: the static sheets now, everything again once the fonts have loaded */
  const statics = () => {
    drawLens(onTex, "ON");
    drawLens(offTex, "OFF");
    drawFuelPanel(fuelTex);
    drawAdv();
  };
  statics();
  drawCover(coverTex);
  drawPage(pageTex);
  drawNote(noteTex);
  drawFelt(feltTex);
  let fontsDirty = true;
  if (typeof document !== "undefined" && document.fonts?.load) {
    Promise.all([document.fonts.load(`800 120px ${MONO}`), document.fonts.load(`700 60px ${MONO}`)]).then(() => {
      statics();
      fontsDirty = true;
    });
  }
  const last = { eL: NaN, eR: NaN, fL: NaN, fR: NaN, xf: NaN, pR: NaN, eLon: NaN, eRon: NaN, vRed: NaN, H: NaN, n: -1 };
  const sdState = { fL: 0, fR: 0, xf: 0, pR: 0, eLon: 0, eRon: 0, vRed: 0 };
  const RED = new THREE.Color(C.red), GREEN = new THREE.Color(C.green);
  const LENS_OFF = 0.17, LENS_ON = 1.7;

  function update(S, time) {
    const on = clamp01(S.ecam ?? 1);
    const c = Math.round(S.culprit ?? 0);
    ewdMat.color.setScalar(on);
    sdMat.color.setScalar(on);

    // E/WD: the engines (redrawn only when a needle moves)
    const eL = q(clamp01(S.engL), 240), eR = q(clamp01(S.engR), 240);
    if (fontsDirty || eL !== last.eL || eR !== last.eR) {
      drawEWD(ewd, eL, eR);
      last.eL = eL;
      last.eR = eR;
    }
    // the warning area: red frame (culprit 5, the alarm that does not exist), green frame (`depuis`, the one that does now)
    const red = c === CULPRIT.alarm ? clamp01(S.fault) * (1 - clamp01(S.depuis)) : 0, grn = clamp01(S.depuis);
    frame.mat.color.copy(grn > red ? GREEN : RED);
    frame.mat.opacity = on * Math.max(red, grn);
    frame.m.visible = frame.mat.opacity > 0.004;
    const n = Math.round(clamp01(S.caution) * CAUTION_N);
    if (fontsDirty || n !== last.n) {
      drawCaution(cautionTex, n);
      last.n = n;
    }
    caution.mat.opacity = on;
    caution.m.visible = n > 0;
    // « ADV »: white, 1 Hz on film time — on 0.62 s, a short fade, off, a short fade
    const ph = time - Math.floor(time);
    const blink = ph < 0.62 ? 1 : ph < 0.7 ? 1 - (ph - 0.62) / 0.08 : ph < 0.92 ? 0 : (ph - 0.92) / 0.08;
    adv.mat.opacity = on * clamp01(S.adv) * (0.06 + 0.94 * blink);
    adv.m.visible = adv.mat.opacity > 0.004;

    // SD: the fuel page
    sdState.fL = q(clamp01(S.fuelL / FUEL_FULL), 160);
    sdState.fR = q(clamp01(S.fuelR / FUEL_FULL), 160);
    sdState.xf = q(clamp01(S.xfeed), 90);
    sdState.pR = S.pumpsR > 0.5 ? 1 : 0;
    sdState.eLon = S.engL > 0.5 ? 1 : 0;
    sdState.eRon = S.engR > 0.5 ? 1 : 0;
    sdState.vRed = c === CULPRIT.xfeed && S.fault > 0.5 ? 1 : 0;
    let changed = fontsDirty;
    for (const k in sdState) if (sdState[k] !== last[k]) changed = true;
    if (changed) {
      drawSD(sd, sdState);
      for (const k in sdState) last[k] = sdState[k];
    }
    const H = q(Math.max(0, S.fob) * 10, 48);
    if (fontsDirty || H !== last.H) {
      drawFob(fobTex, H);
      last.H = H;
    }
    fob.mat.opacity = on;

    // the overhead: WING X FEED « ON » as soon as the valve moves, the right pumps « OFF » when they stop
    const xl = clamp01((S.xfeed - 0.03) / 0.04), pl = clamp01(1 - S.pumpsR);
    xfeedMat.color.setScalar(LENS_OFF + (LENS_ON - LENS_OFF) * xl);
    pumpRMat.color.setScalar(LENS_OFF + (LENS_ON - LENS_OFF) * pl);
    pumpLMat.color.setScalar(LENS_OFF);
    const dep = clamp01(S.depuis);
    flood.color.copy(WARM).lerp(COLD, dep);

    // the documents
    bul.visible = S.bulletin > 0.05;
    pg.visible = S.page > 0.05;
    const cr = clamp01(S.cross);
    felt.visible = cr > 0.002;
    felt.scale.x = Math.max(0.002, cr);
    feltTex.t.repeat.x = Math.max(0.002, cr);
    setAlarm(bulBody, c === CULPRIT.bulletin ? S.fault : 0);
    setAlarm(noteMat, c === CULPRIT.note ? S.fault : 0);
    fontsDirty = false;
  }
  return { group, A, update };
}
