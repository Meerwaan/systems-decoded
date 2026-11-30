// DOSSIER 060 — Heures creuses : THE SYSTEM. The contacteur jour-nuit (one module, 1.8 × 8.5 × 7 cm, 20 A, two
// contacts that close), the 2 A breaker of its command circuit (016's, imported as it is), the Linky and its dry
// contact, the fine command wires between them, and the pool of veille light behind the contactor at home.
// Origin: THE CONTACTOR'S BASE (plan.js · HOME at home, BENCHAT on the bench) — the middle of its base, its back on
// the rail (z 0), its face toward +z. Its works are drawn in the plane (z, y) and seen from −x, like 016's breaker:
//
//        y       T1 ┌┐    A2 ┌┐    T3 ┌┐           power terminals on top (T1, T3) and at the bottom (T2, T4); the
//        │   ════════ cross-bar ════════               coil's A2 on top, A1 at the bottom (where the command wire ends)
//        │    ▀▀▀ bridge 1 ▀▀▀ ║ ▀▀▀ bridge 2 ▀▀▀       two moving bridges side by side (pole 1, pole 2) on the carrier…
//        │     ▄            ▄  ║  ▄            ▄       …over their four fixed contacts
//        │   ▓▓▓▓▓▓▓▓▓▓ armature ▓▓▓▓▓▓▓▓▓▓▀▀ tab ◄─cam─( hub )══ lever  (three notches: arrêt · auto · marche forcée)
//        │   █   ║║║║ coil ║║║║   █      §               at « marche forcée » the cam presses the tab: contacts shut
//        │   █   ║║║(core)║║║║   █      § return spring
//        │   ███████ yoke ███████
//        │       T2 └┘    A1 └┘    T4 └┘
//        └─────────────────────────────── z (rail → face)
//
// The coil pulls the armature down across its gap, the armature drags the carrier, the two bridges slam onto their
// contacts. Liberties taken to be read at 270 px (docs/journal/060-model.md): the gap and the contacts' travel are
// 6 mm (≈ 3 mm in life), the coil and the bridges fill the whole width of the case, the bridges are 3 mm thick.
// Three values of grey: the carrier, the cam, the carcass and the terminal block dark; the case, the steel and the
// conductors in between; the hero pieces — the coil's winding, the bridges, the lever — clear. Light: VEILLE the
// system alive (the command current, the coil's pull, the pool behind the contactor, the part the voice names),
// INK the 20 A current in the bridges, a warm white for the instant the contacts touch. Nothing printed, no logo.
import * as THREE from "three";
import { BRAND } from "@kit/brand.js";
import { solid, glass, asShell, edgesOf, makePart, addMesh, setPartOpacity, anchor, box, cyl, plate, lathe, mergeGeometries, fatLine, placed } from "@kit/build3d.js";
import { buildSystem as buildBreaker } from "../../016-disjoncteur/src/model.js";
import { CJN, BRK, LINKY, CMD, SUPPLY } from "./plan.js";

const DEG = Math.PI / 180;
const INK = new THREE.Color(BRAND.ink);
const VEILLE = new THREE.Color(BRAND.veille);
const HOT = new THREE.Color(1, 0.86, 0.62);
const TINT = new THREE.Color(0.5, 1, 0.78); // what veille light does to a grey
const clamp01 = (x) => Math.min(1, Math.max(0, x));
const ramp = (x, a, b) => clamp01((x - a) / (b - a));
const smooth = (u) => u * u * (3 - 2 * u);
const ease = (u) => (u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2);
const settle = (u) => ease(u) + Math.sin(Math.PI * u) ** 2 * 0.05 * (u > 0.5 ? 1 : 0.25);
/** Where a part is on its way, in the exploded view: out between a and b, with a little weight. */
const sk = (k, a, b) => settle(ramp(k, a, b));

/* ─────────────────────────────────────────────────────────── where everything is — in (z, y), x across */

// the case: the modular profile every DIN module shares (016's numbers)
const HW = CJN.w / 2;
const TOP = CJN.h;
const SKIN = 0.12;
const WALL = 0.14;
const SH = 4.4; //                         the shoulders
const FACE = 6.0; //                       the face of the nose; the lever reaches CJN.face
const NOSE = [2.05, 6.45];
const RAIL = { y0: 2.45, y1: 6.05, d: 0.55 };
const OUTLINE = [[0, 0], [SH, 0], [SH, 1.8], [4.65, NOSE[0]], [FACE, NOSE[0]], [FACE, NOSE[1]], [4.65, NOSE[1]], [SH, 6.7], [SH, TOP], [0, TOP], [0, RAIL.y1], [RAIL.d, RAIL.y1], [RAIL.d, RAIL.y0], [0, RAIL.y0]];

// the magnet: a U of laminated iron (the culasse), its core, the coil on its carcass
const TRAVEL = 0.6; //                     the armature's gap = the bridges' travel (liberty: ≈ 3 mm in life)
const YOKE = { z0: 0.95, z1: 4.35, leg: 0.45, y0: 1.9, base: 0.4, y1: 4.5, hx: 0.7 };
const CORE = { z0: 2.35, z1: 2.95, hx: 0.42 };
const COIL = { z: 2.65, y0: 2.5, y1: 4.25, rz: 1.1, rx: 0.73, fr: 1.2, frx: 0.76, flange: 0.15 };
const ARM = { y0: 5.1, y1: 5.5 }; //       at rest: its pole face 0.6 above the yoke's
const TAB = { z0: 4.35, z1: 5.25, y0: 5.1, y1: 5.3, x0: -0.55, x1: 0.15 };
const FINGER = { z0: 4.95, z1: 5.2, y1: 5.62 };
const SPRING = { z: 4.85, y0: 2.3, r: 0.24, wire: 0.055, turns: 8 };
// the carrier and its two bridges; the four fixed contacts
const CARRIER = { z0: 2.32, z1: 2.62, hx: 0.35 };
const CROSS = { z0: 0.95, z1: 4.05, y0: 7.2, y1: 7.45, hx: 0.55 };
const BRIDGE = { y0: 6.9, y1: 7.2, hx: 0.68, A: [0.9, 2.25], B: [2.72, 4.05] };
const PADZ = [1.12, 2.02, 2.95, 3.82];
const PAD = { y0: 5.95, y1: 6.1, top: 6.2, hz: 0.17 };
// the terminals: power at z 1.2 and 3.3 (T4, bottom, is where couloir.js's 20 A line leaves), the coil's at 2.25
const TERM = { top: [7.6, 8.3], bottom: [0.2, 0.9], power: [1.2, 3.3], coil: 2.25 };
// the manette: a lever in a split dome on the face, its cam inside
const HUB = [FACE, CJN.knobY];
const LEVER = { angle: 34 * DEG, cam: 1.05, cam0: 5 * DEG };

// the pool of light on the back of the consumer unit, behind the contactor. Seen from the hook's camera (3/4 from the
// left, low), the line of sight through the contactor meets the back plate at x ≈ +9 (VIEW.cjn: +4), and the one
// through the heater's element at x ≈ −9 to −10, just past the box's left wall (−8): the pool is centred right of the
// contactor's foot and dies before the box's wall — veille added on the element's signal would read yellow-green.
const HALO = { rx: 19, ry: 13, cx: 6, cy: 3.8, z: -0.4, body: 0.6, core: 0.7, heart: 3.4, cut: [-6.5, -2] };

// the exploded view on the bench: ONE vertical frame, 33 cm high — the contactor's works spread over 0 → 13.7 cm, the
// 2 A out to its right (nothing behind the bridges in VIEW.contacts), the Linky above both (its cover forward, its
// relay out and down): its base at 15, the bridges' top at 13.65
const EXPL = { half: 4.2, fixed: 2.4, knob: 3.6, arm: 3.0, bridges: 6.2, brk: 4, brkX: 4.1, linky: 3, cover: 5.5, relay: 4.6 };

// the Linky (its mount: the middle of its base, its back on the wall)
const LW = LINKY.w;
const LH = LINKY.h;
const BODY = { y0: 6.0, y1: LH - 0.3, z0: 1.4, z1: 5.25 };
const C12 = { y: 4.75, x: 2, z: 3.0 }; //  the dry contact's terminals C1 (+x) and C2 (−x): CMD.A ends on C1, CMD.B leaves C2

/* ─────────────────────────────────────────────────────────── geometry */

/** A flat piece drawn in (z, y), `t` thick along x, centred on `xc`. */
const slab = (outline, t, xc = 0, bevel = 0.03) => plate(outline, t, { bevel }).rotateY(-Math.PI / 2).translate(xc + t / 2, 0, 0);
/** A box from its six faces. */
const bx = (z0, z1, y0, y1, x0, x1, r = 0.03) => box(x1 - x0, y1 - y0, z1 - z0, r, 2).translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
/** A pin along x, at (z, y). */
const pinX = (z, y, x0, x1, r, bevel = 0.02, seg = 20) => cyl(r, x1 - x0, bevel, seg).rotateZ(-Math.PI / 2).translate((x0 + x1) / 2, y, z);
/** A post along y, at (x, z). */
const postY = (x, z, y0, y1, r, bevel = 0.02, seg = 24) => cyl(r, y1 - y0, bevel, seg).translate(x, (y0 + y1) / 2, z);
/** A disc facing +z, at (x, y), from z0 to z1. */
const knobZ = (x, y, z0, z1, r, bevel = 0.04, seg = 28) => cyl(r, z1 - z0, bevel, seg).rotateX(Math.PI / 2).translate(x, y, (z0 + z1) / 2);
/** An open polyline given a thickness `t` on its left (the outline runs anticlockwise: left is inside). */
function strip(path, t) {
  const n = path.length;
  const normals = [];
  for (let i = 0; i < n - 1; i++) {
    const dz = path[i + 1][0] - path[i][0];
    const dy = path[i + 1][1] - path[i][1];
    const l = Math.hypot(dz, dy);
    normals.push([-dy / l, dz / l]);
  }
  const inner = path.map((p, i) => {
    const a = normals[Math.max(0, i - 1)];
    const b = normals[Math.min(n - 2, i)];
    const k = t / (1 + a[0] * b[0] + a[1] * b[1]);
    return [p[0] + (a[0] + b[0]) * k, p[1] + (a[1] + b[1]) * k];
  });
  return [...path, ...inner.reverse()];
}
/** A rounded rectangle as a shape (or a hole). */
function roundRect(cx, cy, w, h, r, hole = false) {
  const s = hole ? new THREE.Path() : new THREE.Shape();
  const x0 = cx - w / 2;
  const y0 = cy - h / 2;
  s.moveTo(x0 + r, y0);
  s.lineTo(x0 + w - r, y0);
  s.absarc(x0 + w - r, y0 + r, r, -Math.PI / 2, 0, false);
  s.lineTo(x0 + w, y0 + h - r);
  s.absarc(x0 + w - r, y0 + h - r, r, 0, Math.PI / 2, false);
  s.lineTo(x0 + r, y0 + h);
  s.absarc(x0 + r, y0 + h - r, r, Math.PI / 2, Math.PI, false);
  s.lineTo(x0, y0 + r);
  s.absarc(x0 + r, y0 + r, r, Math.PI, 1.5 * Math.PI, false);
  return s;
}
/** A compression spring along +y from the origin, `length` long. */
function springGeometry(length, { r, wire, turns }) {
  const pts = [];
  const n = turns * 24;
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const th = t * turns * Math.PI * 2;
    pts.push(new THREE.Vector3(r * Math.cos(th), t * length, r * Math.sin(th)));
  }
  return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), n * 2, wire, 8, false);
}
/** The coil's winding: a turned profile ridged every 0.65 mm — the turns read by their shading, not by lines. */
function windingGeometry() {
  const pts = [[0.5, COIL.y0]];
  const n = 27;
  for (let i = 0; i <= n; i++) pts.push([i % 2 ? COIL.rz - 0.035 : COIL.rz, COIL.y0 + 0.01 + (i / n) * (COIL.y1 - COIL.y0 - 0.02)]);
  pts.push([0.5, COIL.y1]);
  return lathe(pts, 64);
}
/** A polyline with its corners rounded, the way a wire is bent. */
function bend(points, r = 1.2, steps = 5) {
  const P = points.map((p) => new THREE.Vector3(...p));
  const out = [P[0].clone()];
  for (let i = 1; i < P.length - 1; i++) {
    const a = P[i - 1];
    const p = P[i];
    const b = P[i + 1];
    const u = a.clone().sub(p);
    const v = b.clone().sub(p);
    const k = Math.min(r, u.length() / 2.2, v.length() / 2.2);
    const from = p.clone().addScaledVector(u.normalize(), k);
    const to = p.clone().addScaledVector(v.normalize(), k);
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      out.push(from.clone().multiplyScalar((1 - t) * (1 - t)).addScaledVector(p, 2 * t * (1 - t)).addScaledVector(to, t * t));
    }
  }
  out.push(P[P.length - 1].clone());
  return out;
}
/** A polyline that a head of light runs along: its points and the length run at each. */
function trackOf(points) {
  const cum = [0];
  for (let i = 1; i < points.length; i++) cum.push(cum[i - 1] + points[i].distanceTo(points[i - 1]));
  return { points, cum, len: cum[cum.length - 1] };
}
/** The point `s` cm along a track, written into `out`. */
function pointAt(tr, s, out) {
  const s1 = Math.min(Math.max(s, 0), tr.len);
  let i = 1;
  while (i < tr.cum.length - 1 && tr.cum[i] < s1) i++;
  const a = tr.cum[i - 1];
  const b = tr.cum[i];
  return out.lerpVectors(tr.points[i - 1], tr.points[i], b > a ? (s1 - a) / (b - a) : 0);
}

// a soft ball of light: a bright heart, a long tail (a sphere of flat light reads as a disc pasted on the frame)
const GLOW_TEX = (() => {
  const n = 64;
  const data = new Uint8Array(n * n * 4);
  for (let j = 0; j < n; j++)
    for (let i = 0; i < n; i++) {
      const u = ((i + 0.5) / n) * 2 - 1;
      const v = ((j + 0.5) / n) * 2 - 1;
      const r2 = u * u + v * v;
      const r = Math.sqrt(r2);
      const a = (0.75 / (1 + r2 / 0.02) + 0.25 * (1 - r)) * (1 - smooth(ramp(r, 0.55, 1)));
      const c = Math.round(255 * clamp01(a));
      data.set([c, c, c, c], (j * n + i) * 4);
    }
  const tex = new THREE.DataTexture(data, n, n);
  tex.magFilter = THREE.LinearFilter;
  tex.minFilter = THREE.LinearFilter;
  tex.needsUpdate = true;
  return tex;
})();
function glowSprite(order = 4, depthTest = true) {
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: GLOW_TEX, color: 0x000000, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, depthTest }));
  sprite.renderOrder = order;
  sprite.visible = false;
  return sprite;
}

/** The pool behind the contactor: a broad veille body and a tight heart, no edge anywhere. */
function haloMaterial() {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: { uColor: { value: VEILLE.clone() }, uAmount: { value: 0 }, uR: { value: new THREE.Vector2(HALO.rx, HALO.ry) } },
    vertexShader: /* glsl */ `
      varying vec2 vP;
      void main() { vP = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor; uniform float uAmount; uniform vec2 uR; varying vec2 vP;
      void main() {
        vec2 q = vP / uR;
        float r2 = dot(q, q);
        float body = pow(clamp(1.0 - r2, 0.0, 1.0), 1.5);
        float heart = 1.0 / (1.0 + dot(vP, vP) / ${(HALO.heart * HALO.heart).toFixed(2)});
        float wall = smoothstep(${(HALO.cut[0] - HALO.cx).toFixed(2)}, ${(HALO.cut[1] - HALO.cx).toFixed(2)}, vP.x);
        gl_FragColor = vec4(uColor * (${HALO.body.toFixed(2)} * body + ${HALO.core.toFixed(2)} * heart * body) * wall * uAmount, 1.0);
      }`,
  });
}

/** The Linky's display: a 24 h dial (noon at the top, clockwise), 24 cells in a ring — the 8 heures creuses lit
 *  veille — and a needle that reads the story's hour. `uPlage` slides three night cells to midday, one after another. */
function dialMaterial() {
  const { w, h } = LINKY.screen;
  return new THREE.ShaderMaterial({
    uniforms: { uHour: { value: 12 }, uPlage: { value: 0 }, uOn: { value: 1 }, uV: { value: VEILLE.clone() }, uI: { value: INK.clone() } },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: /* glsl */ `
      uniform float uHour, uPlage, uOn; uniform vec3 uV, uI; varying vec2 vUv;
      const float PI = 3.14159265;
      float cell(float h, float p) {
        float d = mod(h - p + 48.0, 24.0);
        return smoothstep(0.0, 0.1, d) * (1.0 - smoothstep(0.9, 1.0, d));
      }
      void main() {
        vec2 p = (vUv - 0.5) * vec2(${w.toFixed(2)}, ${h.toFixed(2)});
        float r = length(p);
        float h = mod(12.0 + atan(p.x, p.y) / (2.0 * PI) * 24.0 + 24.0, 24.0);
        float ar = fwidth(r) + 1e-4;
        float ring = smoothstep(0.86 - ar, 0.86 + ar, r) * (1.0 - smoothstep(1.4 - ar, 1.4 + ar, r));
        float fh = fract(h);
        float sw = min(0.3, fwidth(h) * 1.3 + 1e-4);
        float sep = smoothstep(0.03, 0.03 + sw, fh) * (1.0 - smoothstep(0.97 - sw, 0.97, fh));
        float lit = max(max(cell(h, 22.0), cell(h, 23.0)), max(max(cell(h, 0.0), cell(h, 1.0)), cell(h, 2.0)));
        for (int j = 0; j < 3; j++) {
          float f = float(j);
          float u = smoothstep(0.1 * (2.0 - f), 0.75 + 0.1 * (2.0 - f), uPlage);
          lit = max(lit, cell(h, 3.0 + f + 8.0 * u));
        }
        vec3 col = vec3(0.010, 0.018, 0.016);
        col += ring * sep * (uI * 0.09 + uV * 1.3 * lit);
        // the four quarters, outside the ring
        float q = abs(fract(h / 6.0 + 0.5) - 0.5) * 6.0;
        float qw = fwidth(h) * 0.8 + 1e-4;
        col += uI * 0.4 * (1.0 - smoothstep(0.08, 0.08 + qw, q)) * smoothstep(1.47 - ar, 1.47 + ar, r) * (1.0 - smoothstep(1.56 - ar, 1.56 + ar, r));
        // the needle
        float ha = (uHour - 12.0) / 24.0 * 2.0 * PI;
        vec2 dir = vec2(sin(ha), cos(ha));
        float along = dot(p, dir);
        float across = abs(p.x * dir.y - p.y * dir.x);
        float nw = fwidth(across) + 1e-4;
        float needle = (1.0 - smoothstep(0.045 - nw, 0.045 + nw, across)) * smoothstep(-0.1, -0.08, along) * (1.0 - smoothstep(0.76, 0.8, along));
        float hub = 1.0 - smoothstep(0.1 - ar, 0.1 + ar, r);
        col = mix(col, uI * 0.95, max(needle, hub));
        gl_FragColor = vec4(col * uOn, 1.0);
      }`,
  });
}

/* ─────────────────────────────────────────────────────────── the system */

/**
 * → { root, A, parts, update(P, time, px) }. P (world.js · FIRST says what each one means):
 *   bench     1 on the bench (the Linky above, short wires; the terminal cover of the Linky off), 0 at home
 *   xray      0 → 0.5 a cutaway: the near half-shell leaves (no glass, no wire), the far one stays solid behind the
 *             works · 0.75 → 1 both halves turn to glass, with fine lines (the works always stay solid)
 *   shut      the armature and the two bridges: 0 open → 1 closed (knob 1 closes them too, by its cam)
 *   coil      the coil fed: its winding glows faintly veille, rings of field climb it toward the armature
 *   clack     the instant of contact: a warm white light at each of the four contacts, that dies small
 *   knob      −1 arrêt (lever down) · 0 auto (level) · 1 marche forcée (lever up, its cam presses the tab)
 *   dry, cmd  the Linky's dry contact (its relay's blade) · the command current: its head runs CMD.A then CMD.B
 *   halo      the veille pool on the back of the board, behind the contactor (home only)
 *   explode   the chain apart in ONE vertical frame · heart: the coil alone, the rest steps back and dims to 0.25
 *   plage, hour   the dial's cells, its needle · downlink: a ring of light runs down the Linky's supply
 *   power     the 20 A current: the bridges and the fixed contacts lit ink while they are shut · mood: read, never a tint
 *   litDry litBrk litContacts litCoil litKnob litLinky   the part the voice names glows faintly veille
 */
export function buildSystem() {
  const root = new THREE.Group();
  root.name = "system";
  const A = {};
  const grp = (parent = root) => {
    const g = new THREE.Group();
    parent.add(g);
    return g;
  };
  const partIn = (parent, name) => {
    const part = makePart(name);
    parent.add(part);
    return part;
  };
  // three values of grey, a material per use (a part that fades has its own)
  const C = { pit: 0x0e1012, fibre: 0x2c3137, liner: 0x23282d, iron: 0x6e757c, zinc: 0x8f969d, shell: 0xa1a7ad, fine: 0xb9bfc4, clear: 0xd3d8db, hero: 0xdfe3e5 };
  const mat = (color, o = {}) => {
    const m = solid(color, { rough: 0.6, ...o });
    m.userData.rest = m.color.clone();
    if ((o.metal ?? 0) < 0.3) m.userData.finish = false; // moulded plastic: no grain of machining (it waves on a flat)
    return m;
  };
  const steel = (color = C.iron) => mat(color, { rough: 0.5, metal: 0.42 });

  /* ══ THE CONTACTOR ══ */
  const cjnG = grp();

  /* the case: two half-shells, each its own pane of glass under the X-ray */
  const cjn = partIn(cjnG, "cjn");
  const farG = grp(cjn);
  const nearG = grp(cjn);
  const shellHalf = (side) => {
    const deep = HW - SKIN;
    const walls = [
      [[0, 0], [SH, 0], [SH, 1.8], [4.65, NOSE[0]], [FACE, NOSE[0]], [FACE, NOSE[1]], [4.65, NOSE[1]], [SH, 6.7], [SH, TOP], [0, TOP]],
      [[0, TOP], [0, RAIL.y1], [RAIL.d, RAIL.y1], [RAIL.d, RAIL.y0], [0, RAIL.y0], [0, 0]],
    ];
    return mergeGeometries([slab(OUTLINE, SKIN, side * (HW - SKIN / 2), 0.05), ...walls.map((path) => slab(strip(path, WALL), deep, (side * deep) / 2, 0.025))]);
  };
  const far = partIn(farG, "cjnFar");
  {
    addMesh(far, shellHalf(1), mat(C.shell, { rough: 0.8, env: 0.7 }), { edgeOpacity: 0.5 });
    // its inside: a mid grey, so that the dark carrier and the clear coil both read on it (the cutaway of the hook)
    addMesh(far, slab(OUTLINE, 0.03, 0.765, 0.006), mat(0x3f464d, { rough: 0.95, env: 0.35 }), { edges: false });
  }
  const near = partIn(nearG, "cjnNear");
  {
    addMesh(near, shellHalf(-1), mat(C.shell, { rough: 0.8, env: 0.7 }), { edgeOpacity: 0.5 });
    const rivets = [[0.42, 8.05], [3.95, 8.05], [0.42, 0.45], [3.95, 0.45], [5.55, 2.5], [5.55, 6.0]];
    addMesh(near, mergeGeometries(rivets.map(([z, y]) => pinX(z, y, -HW - 0.02, -HW + 0.02, 0.13, 0.015, 20))), mat(C.fine, { rough: 0.45, metal: 0.4 }), { edgeOpacity: 0.5 });
  }
  for (const p of [far, near]) for (const m of p.userData.part.mats) cjn.userData.part.mats.add(m);
  const glassOf = (side, parent) => {
    const m = glass(BRAND.ink, { base: 0.006, rim: 0.22, power: 3, edge: 0.42, spec: 0.4, through: 0.3 });
    const mesh = new THREE.Mesh(slab(OUTLINE, HW, (side * HW) / 2, 0.06), m);
    const lines = edgesOf(mesh.geometry, { color: BRAND.ink, width: 2, opacity: 0 });
    mesh.add(lines);
    mesh.visible = false;
    parent.add(mesh);
    return { mesh, mat: m, lines };
  };
  const farGlass = glassOf(1, farG);
  const nearGlass = glassOf(-1, nearG);
  asShell([farGlass.mesh, nearGlass.mesh], 17); // with 016's breaker: before the consumer unit's own box (18)

  /* the fixed works: the four contacts and their strips, the terminals, the spring's seat, the coil's leads */
  const fixedG = grp(cjnG);
  const fixed = partIn(fixedG, "fixed");
  const padMat = mat(C.clear, { rough: 0.42, metal: 0.2 });
  const stripMat = mat(C.zinc, { rough: 0.45, metal: 0.42 });
  const termMat = mat(C.zinc, { rough: 0.5, metal: 0.4 });
  const screwMat = mat(C.fine, { rough: 0.4, metal: 0.45 });
  const darkMat = mat(C.fibre, { rough: 0.85 });
  {
    const NEAR = [-0.6, 0.6];
    const FAR = [0.25, 0.6];
    addMesh(fixed, mergeGeometries([
      // pole 1: T1 → its left contact … its right contact → T2 (back, far side)
      bx(0.72, 1.4, PAD.y0, PAD.y1, ...NEAR), bx(0.72, 0.86, PAD.y1, TERM.top[0] + 0.02, -0.2, 0.6),
      bx(1.74, 2.3, PAD.y0, PAD.y1, ...NEAR), bx(2.16, 2.3, 5.72, PAD.y0, ...FAR), bx(0.72, 2.3, 5.72, 5.86, ...FAR), bx(0.72, 0.86, TERM.bottom[1] - 0.02, 5.72, ...FAR),
      // pole 2: T3 → its right contact … its left contact → T4 (front, far side)
      bx(3.54, 4.24, PAD.y0, PAD.y1, ...NEAR), bx(4.1, 4.24, PAD.y1, 7.75, -0.2, 0.6), bx(3.75, 4.24, 7.62, 7.75, -0.2, 0.6),
      bx(2.67, 3.23, PAD.y0, PAD.y1, ...NEAR), bx(2.67, 2.81, 5.72, PAD.y0, ...FAR), bx(2.67, 4.6, 5.72, 5.86, ...FAR), bx(4.46, 4.6, 2.0, 5.72, ...FAR),
      bx(3.6, 4.6, 1.86, 2.0, ...FAR), bx(3.6, 3.74, TERM.bottom[1] - 0.02, 1.86, ...FAR),
    ]), stripMat, { edgeOpacity: 0.45 });
    addMesh(fixed, mergeGeometries(PADZ.map((z) => bx(z - PAD.hz, z + PAD.hz, PAD.y1, PAD.top, -0.5, 0.5, 0.025))), padMat, { edgeOpacity: 0.5 });
    // the terminals: a cage, its screw down from the top (or up from the bottom) face
    const cages = [];
    const screws = [];
    const slots = [];
    const terminal = (zc, y0, y1, hz, hx, up) => {
      const shape = new THREE.Shape([[-hx, -hz], [hx, -hz], [hx, hz], [-hx, hz]].map(([x, y]) => new THREE.Vector2(x, y)));
      shape.holes.push(new THREE.Path([[-hx + 0.12, -hz + 0.12], [hx - 0.12, -hz + 0.12], [hx - 0.12, hz - 0.12], [-hx + 0.12, hz - 0.12]].map(([x, y]) => new THREE.Vector2(x, y))));
      cages.push(plate(shape, y1 - y0, { bevel: 0.03 }).rotateX(-Math.PI / 2).translate(0, y0, zc));
      const r = hz * 0.55;
      const head = up ? [TOP - 0.1, TOP + 0.04] : [-0.04, 0.1];
      screws.push(postY(0, zc, up ? y1 - 0.1 : head[1], up ? head[0] : y0 + 0.1, r * 0.55, 0.02, 16), postY(0, zc, head[0], head[1], r, 0.03, 24));
      slots.push(bx(zc - 0.04, zc + 0.04, up ? head[1] - 0.005 : head[0] - 0.01, up ? head[1] + 0.01 : head[0] + 0.005, -r * 0.8, r * 0.8, 0.005));
    };
    for (const z of TERM.power) {
      terminal(z, ...TERM.top, 0.45, 0.62, true);
      terminal(z, ...TERM.bottom, 0.45, 0.62, false);
    }
    terminal(TERM.coil, TERM.top[0] + 0.15, TERM.top[1], 0.3, 0.42, true);
    terminal(TERM.coil, TERM.bottom[0], TERM.bottom[1] - 0.15, 0.3, 0.42, false);
    addMesh(fixed, mergeGeometries(cages), termMat, { edgeOpacity: 0.45 });
    addMesh(fixed, mergeGeometries(screws), screwMat, { edgeOpacity: 0.45 });
    addMesh(fixed, mergeGeometries(slots), mat(C.pit, { rough: 1, env: 0.2 }), { edges: false });
    // the spring's seat, moulded in the case; the coil's two leads, along the far side
    addMesh(fixed, mergeGeometries([bx(4.5, 5.25, 2.1, SPRING.y0, -0.45, 0.45), postY(0.72, TERM.coil, TERM.bottom[1] - 0.15, YOKE.y0 + 0.2, 0.05), postY(0.72, TERM.coil, COIL.y1, TERM.top[0] + 0.15, 0.05)]), darkMat, { edgeOpacity: 0.5 });
  }

  /* the magnet: the yoke, the core, the coil — the heart of the film */
  const coilG = grp(cjnG);
  const coil = partIn(coilG, "coil");
  const ironMat = steel(C.iron);
  const faceMat = steel(C.fine); // the machined pole faces, clearer than the iron
  const carcassMat = mat(C.fibre, { rough: 0.8 });
  const windMat = mat(C.hero, { rough: 0.42, metal: 0.25 });
  {
    const { z0, z1, leg, y0, base, y1, hx } = YOKE;
    const U = [[z0, y0], [z1, y0], [z1, y1 - 0.06], [z1 - leg, y1 - 0.06], [z1 - leg, y0 + base], [z0 + leg, y0 + base], [z0 + leg, y1 - 0.06], [z0, y1 - 0.06]];
    addMesh(coil, mergeGeometries([slab(U, 2 * hx, 0, 0.04), bx(CORE.z0, CORE.z1, y0 + base - 0.02, y1 - 0.06, -CORE.hx, CORE.hx)]), ironMat, { edgeOpacity: 0.5 });
    addMesh(coil, mergeGeometries([bx(z0, z0 + leg, y1 - 0.06, y1, -hx, hx, 0.015), bx(z1 - leg, z1, y1 - 0.06, y1, -hx, hx, 0.015), bx(CORE.z0, CORE.z1, y1 - 0.06, y1, -CORE.hx, CORE.hx, 0.015)]), faceMat, { edgeOpacity: 0.4 });
    // the rivets that hold the laminations
    addMesh(coil, mergeGeometries([[z0 + leg / 2, 3.7], [z1 - leg / 2, 3.7], [z0 + 0.45, y0 + 0.2], [z1 - 0.45, y0 + 0.2]].map(([z, y]) => pinX(z, y, -hx - 0.03, -hx + 0.02, 0.085, 0.015, 16))), steel(C.fine), { edgeOpacity: 0.4 });
    // the carcass: two flanges and the winding between them, oval to fill the width of the case
    for (const y of [COIL.y0 - COIL.flange / 2, COIL.y1 + COIL.flange / 2]) {
      const fl = addMesh(coil, cyl(COIL.fr, COIL.flange, 0.04, 56), carcassMat, { pos: [0, y, COIL.z], edgeOpacity: 0.55 });
      fl.scale.x = COIL.frx / COIL.fr;
    }
    const w = addMesh(coil, windingGeometry(), windMat, { pos: [0, 0, COIL.z], edges: false });
    w.scale.x = COIL.rx / COIL.rz;
  }
  // the field: rings of veille that climb the coil toward the armature
  const rings = [0, 1, 2].map(() => {
    const m = new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false });
    const ring = new THREE.Mesh(new THREE.TorusGeometry(1, 0.035, 8, 64).rotateX(Math.PI / 2), m);
    ring.renderOrder = 4;
    ring.visible = false;
    coilG.add(ring);
    return ring;
  });
  // the coil alone (heart): a veille glow behind it
  const heartGlow = glowSprite(1);
  heartGlow.position.set(0, 3.4, COIL.z - 0.6);
  coilG.add(heartGlow);

  /* the armature: its plate, the tab the spring and the cam push */
  const armG = grp(cjnG);
  const armature = partIn(armG, "armature");
  const armMat = steel(C.iron);
  {
    addMesh(armature, bx(YOKE.z0, YOKE.z1, ARM.y0 + 0.04, ARM.y1, -YOKE.hx, YOKE.hx, 0.04), armMat, { edgeOpacity: 0.5 });
    addMesh(armature, bx(YOKE.z0 + 0.02, YOKE.z1 - 0.02, ARM.y0, ARM.y0 + 0.04, -YOKE.hx + 0.02, YOKE.hx - 0.02, 0.01), steel(C.fine), { edgeOpacity: 0.35 });
    addMesh(armature, mergeGeometries([bx(TAB.z0, TAB.z1, TAB.y0, TAB.y1, TAB.x0, TAB.x1), bx(FINGER.z0, FINGER.z1, TAB.y1 - 0.02, FINGER.y1, TAB.x0 + 0.1, TAB.x1 - 0.1)]), mat(C.fibre, { rough: 0.8 }), { edgeOpacity: 0.55 });
  }

  /* the carrier and its two bridges */
  const contG = grp(cjnG);
  const contacts = partIn(contG, "contacts");
  const bridgeMat = mat(C.hero, { rough: 0.45, metal: 0.2 });
  const buttonMat = mat(C.clear, { rough: 0.4, metal: 0.2 });
  {
    addMesh(contacts, mergeGeometries([bx(CARRIER.z0, CARRIER.z1, ARM.y1 - 0.02, CROSS.y0 + 0.02, -CARRIER.hx, CARRIER.hx), bx(CROSS.z0, CROSS.z1, CROSS.y0, CROSS.y1, -CROSS.hx, CROSS.hx, 0.05)]), mat(C.fibre, { rough: 0.8 }), { edgeOpacity: 0.6 });
    addMesh(contacts, mergeGeometries([BRIDGE.A, BRIDGE.B].map(([z0, z1]) => bx(z0, z1, BRIDGE.y0, BRIDGE.y1, -BRIDGE.hx, BRIDGE.hx, 0.06))), bridgeMat, { edgeOpacity: 0.55 });
    addMesh(contacts, mergeGeometries(PADZ.map((z) => bx(z - PAD.hz, z + PAD.hz, BRIDGE.y0 - (PAD.top - PAD.y1), BRIDGE.y0 + 0.01, -0.5, 0.5, 0.025))), buttonMat, { edgeOpacity: 0.45 });
  }

  /* the return spring, under the tab */
  const springG = grp(cjnG);
  const springPart = partIn(springG, "spring");
  const SPRING_L = ARM.y0 - SPRING.y0;
  const springMesh = addMesh(springPart, springGeometry(SPRING_L, SPRING), mat(C.fine, { rough: 0.4, metal: 0.45 }), { pos: [-0.05, SPRING.y0, SPRING.z], edges: false });

  /* the manette: a lever in a split dome, three notches on the dome's cheek, its cam inside */
  const knobG = grp(cjnG);
  const knob = partIn(knobG, "knob");
  const housingMat = mat(0x4a5057, { rough: 0.7 });
  const leverMat = mat(C.hero, { rough: 0.5 });
  const camMat = mat(C.fibre, { rough: 0.8 });
  const tickMats = [];
  const pivot = new THREE.Group();
  {
    const dome = [];
    for (let i = 0; i <= 18; i++) {
      const a = (-90 + i * 10) * DEG;
      dome.push([HUB[0] + 0.62 * Math.cos(a), HUB[1] + 0.62 * Math.sin(a)]);
    }
    addMesh(knob, mergeGeometries([slab(dome, 0.45, -0.525, 0.04), slab(dome, 0.45, 0.525, 0.04)]), housingMat, { edgeOpacity: 0.5 });
    // the three notches (marche forcée up, auto level, arrêt down), raised on the cheek the camera sees
    for (const a of [LEVER.angle, 0, -LEVER.angle]) {
      const m = mat(C.clear, { rough: 0.5 });
      tickMats.push(m);
      addMesh(knob, placed(box(0.05, 0.08, 0.24, 0.015, 1), { pos: [-0.765, HUB[1] + 0.44 * Math.sin(a), HUB[0] + 0.44 * Math.cos(a)], rotX: -a }), m, { edges: false });
    }
    pivot.position.set(0, HUB[1], HUB[0]);
    knob.add(pivot);
  }
  // the lever and its cam turn on the hub (in the knob's materials: see « parts, anchors »)
  const leverMesh = new THREE.Mesh(mergeGeometries([box(0.4, 0.3, 0.85, 0.06).translate(0, 0, 0.6), box(0.6, 0.44, 0.34, 0.1).translate(0, 0, 1.12)]), leverMat);
  const camMesh = new THREE.Mesh(mergeGeometries([placed(box(0.3, 0.18, LEVER.cam, 0.04), { pos: [0, Math.sin(LEVER.cam0) * LEVER.cam * 0.5, -Math.cos(LEVER.cam0) * LEVER.cam * 0.5], rotX: LEVER.cam0 }), pinX(-Math.cos(LEVER.cam0) * LEVER.cam, Math.sin(LEVER.cam0) * LEVER.cam, -0.15, 0.15, 0.09), pinX(0, 0, -0.74, 0.74, 0.2)]), camMat);

  /* the light of the contacts: four warm-white balls where the bridges land */
  const flashes = PADZ.map((z) => {
    const s = glowSprite(6, false);
    s.position.set(-0.35, PAD.top, z);
    fixedG.add(s);
    return s;
  });

  /* the pool behind the contactor, on the back of the board (home) */
  const haloMat = haloMaterial();
  const halo = new THREE.Mesh(new THREE.PlaneGeometry(2 * HALO.rx, 2 * HALO.ry), haloMat);
  halo.position.set(HALO.cx, HALO.cy, HALO.z);
  halo.renderOrder = 1;
  halo.frustumCulled = false;
  halo.visible = false;
  root.add(halo);

  /* ══ THE 2 A BREAKER: 016's, as it is — its « C16 » hidden ══ */
  const brkMount = grp();
  brkMount.position.set(...BRK.at);
  const breaker = buildBreaker();
  brkMount.add(breaker.root);
  breaker.parts.far.traverse((o) => {
    if (o.isMesh && o.material?.roughness === 1 && o.material?.envMapIntensity === 0.2) o.visible = false; // the print
  });
  const BRKP = { bench: 0, load: 0, cover: 1, xray: 0, explode: 0, handle: 1, gap: 0, latch: 0, bend: 0, warm: 0, pull: 0, plunger: 0, arc: 0, split: 0, litHandle: 0, litSpring: 0, litContacts: 0, litBlade: 0, litCoil: 0, litChamber: 0 };

  /* ══ THE LINKY ══ */
  const linkyMount = grp();
  const linky = partIn(linkyMount, "linky");
  const linkyCover = partIn(linkyMount, "linkyCover");
  const bornesG = grp(linkyMount);
  const bornes = partIn(bornesG, "bornes");
  const relayG = grp(linkyMount);
  const relay = partIn(relayG, "relay");
  const supplyG = grp(linkyMount);
  const supply = partIn(supplyG, "supply");
  const coverG = linkyCover;
  const lk = { socle: mat(0x8c9298, { rough: 0.75 }), body: mat(0xc0c5c9, { rough: 0.7 }), block: mat(C.fibre, { rough: 0.85 }), screw: mat(C.fine, { rough: 0.4, metal: 0.45 }) };
  const coverMat = mat(0xcfd3d6, { rough: 0.62 });
  const buttonsMat = mat(0x6c737a, { rough: 0.55 });
  const ledMat = new THREE.MeshBasicMaterial({ color: 0x1a1f1d });
  ledMat.userData = { base: 1, transparent: false, depthWrite: true }; // tracked like the kit's, for setPartOpacity
  const dial = dialMaterial();
  {
    addMesh(linky, box(LW, LH, 1.4, 0.45).translate(0, LH / 2, 0.7), lk.socle, { edgeOpacity: 0.5 });
    addMesh(linky, box(LW - 0.5, BODY.y1 - BODY.y0, BODY.z1 - BODY.z0, 0.6).translate(0, (BODY.y0 + BODY.y1) / 2, (BODY.z0 + BODY.z1) / 2), lk.body, { edgeOpacity: 0.5 });
    const screen = new THREE.Mesh(new THREE.PlaneGeometry(LINKY.screen.w, LINKY.screen.h), dial);
    screen.position.set(0, LINKY.screen.y, BODY.z1 + 0.012);
    linky.add(screen);
    // the terminal block (four big screws), the dry contact's terminals C1 / C2
    addMesh(linky, mergeGeometries([box(11.4, 2.4, 2.4, 0.15).translate(0, 1.6, 2.6), box(1.1, 0.9, 1.4, 0.08).translate(C12.x, C12.y, 2.3), box(1.1, 0.9, 1.4, 0.08).translate(-C12.x, C12.y, 2.3)]), lk.block, { edgeOpacity: 0.6 });
    addMesh(linky, mergeGeometries([...[-4.2, -1.4, 1.4, 4.2].map((x) => knobZ(x, 1.6, 3.75, 3.95, 0.45)), knobZ(C12.x, C12.y, 2.95, 3.1, 0.24), knobZ(-C12.x, C12.y, 2.95, 3.1, 0.24)]), lk.screw, { edgeOpacity: 0.45 });
    // the front cover: a frame around the display's window, two buttons, the LED
    const frame = roundRect(0, (BODY.y0 + BODY.y1) / 2, LW - 0.5, BODY.y1 - BODY.y0, 0.6);
    frame.holes.push(roundRect(0, LINKY.screen.y, LINKY.screen.w + 0.5, LINKY.screen.h + 0.5, 0.25, true));
    addMesh(linkyCover, plate(frame, 0.45, { bevel: 0.12 }).translate(0, 0, BODY.z1), coverMat, { edgeOpacity: 0.5 });
    addMesh(linkyCover, mergeGeometries([knobZ(-2.1, 8.7, BODY.z1 + 0.4, BODY.z1 + 0.72, 0.45), knobZ(2.1, 8.7, BODY.z1 + 0.4, BODY.z1 + 0.72, 0.45)]), buttonsMat, { edgeOpacity: 0.5 });
    const led = new THREE.Mesh(knobZ(4.4, 15.4, BODY.z1 + 0.4, BODY.z1 + 0.56, 0.2, 0.03, 20), ledMat);
    linkyCover.add(led);
    linkyCover.userData.part.mats.add(ledMat);
    // the terminal cover, closed at home, off on the bench
    addMesh(bornes, box(LW - 0.5, 5.6, 3.3, 0.45).translate(0, 3.0, 3.05), mat(0xa6acb2, { rough: 0.7 }), { edgeOpacity: 0.5 });
    addMesh(bornes, mergeGeometries([1.6, 2.6, 3.6].map((y) => box(LW - 3, 0.12, 0.05, 0.02).translate(0, y, 4.71))), mat(0x3a4046, { rough: 0.9 }), { edges: false });
  }
  /* the dry contact: a small open relay near C1 / C2 — its blade swings onto its contact */
  const relayY = LINKY.dry.y;
  const bladePivot = new THREE.Group();
  const relayBodyMat = mat(0x9aa1a8, { rough: 0.6 });
  const bladeMat = mat(C.hero, { rough: 0.35, metal: 0.45 });
  const relayFixedMat = mat(C.clear, { rough: 0.35, metal: 0.45 });
  {
    addMesh(relay, box(3.0, 1.5, 1.4, 0.12).translate(0, relayY, 2.3), relayBodyMat, { edgeOpacity: 0.55 });
    addMesh(relay, mergeGeometries([box(1.0, 0.2, 0.16, 0.03).translate(-0.06, relayY + 0.6, 3.15), pinX(3.15, relayY + 0.6, 0.42, 0.5, 0.13, 0.02, 16).rotateY(0), postY(0.75, 3.12, relayY - 0.75, relayY - 0.5, 0.12)]), relayFixedMat, { edgeOpacity: 0.5 });
    bladePivot.position.set(0.75, relayY - 0.55, 3.2);
    relay.add(bladePivot);
  }
  const bladeMesh = new THREE.Mesh(mergeGeometries([box(0.18, 1.25, 0.12, 0.03).translate(0, 0.6, 0), cyl(0.12, 0.1, 0.02, 16).rotateZ(Math.PI / 2).translate(-0.14, 1.15, 0)]), bladeMat);
  bladeMesh.castShadow = true;
  bladeMesh.add(edgesOf(bladeMesh.geometry, { color: 0x1d2226, width: 1.8, opacity: 0.8 }));
  relay.userData.part.mats.add(bladeMat);
  relay.userData.part.mats.add(bladeMesh.children[0].material);
  bladePivot.add(bladeMesh);
  /* its supply, down from above (the grid writes the calendar): a cable, a gland, a ring of light running down it */
  const SUP = { home: SUPPLY.from[1] - SUPPLY.to[1], bench: 12 };
  const cableMat = mat(0x4a5057, { rough: 0.75 });
  const cable = addMesh(supply, cyl(0.42, 1, 0, 20).translate(0, 0.5, 0), cableMat, { pos: [0, LH, 3.0], edges: false });
  addMesh(supply, cyl(0.7, 0.7, 0.08, 28).translate(0, LH + 0.35, 3.0), mat(0x6c737a, { rough: 0.6 }), { edgeOpacity: 0.5 });
  const pulseMat = new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false });
  const pulse = new THREE.Mesh(new THREE.TorusGeometry(0.58, 0.1, 8, 32).rotateX(Math.PI / 2), pulseMat);
  pulse.renderOrder = 4;
  pulse.visible = false;
  supplyG.add(pulse);
  const pulseGlow = glowSprite(4);
  supplyG.add(pulseGlow);

  /* ══ THE COMMAND WIRES: 2 A → C1 · C2 → the coil's A1 (at home: plan.js · CMD; on the bench: short) ══ */
  const A1 = [0, TERM.bottom[0], TERM.coil];
  const lkHome = LINKY.home;
  const lkBench = LINKY.bench;
  const wireSets = {
    home: [CMD.A, [...CMD.B.slice(0, -1), A1]],
    bench: [
      [[5.4, 0.2, 3.5], [5.4, -1.3, 3.6], [10.2, -1.3, 3.8], [10.2, lkBench[1] + 3.6, 4.2], [lkBench[0] + C12.x, lkBench[1] + 3.6, 4.2], [lkBench[0] + C12.x, lkBench[1] + C12.y, lkBench[2] + C12.z]],
      [[lkBench[0] - C12.x, lkBench[1] + C12.y, lkBench[2] + C12.z], [lkBench[0] - C12.x, lkBench[1] + 3.6, 4.2], [-4.8, lkBench[1] + 3.6, 4.2], [-4.8, -1.3, 3.4], [0, -1.3, TERM.coil], A1],
    ],
  };
  const wires = {};
  for (const key of ["home", "bench"]) {
    const g = grp();
    const tracks = wireSets[key].map((pts) => trackOf(bend(pts, key === "home" ? 2.2 : 0.9)));
    const base = tracks.map((tr) => fatLine(tr.points.map((p) => p.toArray()), { color: 0x9aa1a8, width: 2, opacity: 0.55 }));
    const lit = tracks.map((tr) => fatLine(tr.points.map((p) => p.toArray()), { color: BRAND.veille, width: 2.6, dashed: true, dashSize: 0.001, gapSize: 1e5, additive: true, hdr: 1.0, opacity: 0.95 }));
    const head = glowSprite(4);
    g.add(...base, ...lit, head);
    wires[key] = { g, tracks, base, lit, head, size: key === "home" ? 2.2 : 1.1 };
  }
  void lkHome;

  /* ══ parts, anchors ══ */
  // the lever and the cam turn on the hub, in the knob's materials
  leverMesh.add(edgesOf(leverMesh.geometry, { color: 0x1d2226, width: 1.8, opacity: 0.85 }));
  camMesh.add(edgesOf(camMesh.geometry, { color: BRAND.ink, width: 2, opacity: 0.55 }));
  for (const m of [leverMesh, camMesh]) {
    m.castShadow = true;
    m.receiveShadow = true;
    pivot.add(m);
    knob.userData.part.mats.add(m.material);
    knob.userData.part.mats.add(m.children[0].material);
  }
  pivot.rotation.x = 0;

  const parts = { cjn, coil, armature, contacts, knob, brk: breaker.root, linky, linkyCover };
  A.cjn = anchor(root, 0, TOP / 2, 3.0);
  A.coil = anchor(coilG, 0, (COIL.y0 + COIL.y1) / 2, COIL.z - 1.0);
  A.contacts = anchor(contG, 0, BRIDGE.y1, (BRIDGE.A[0] + BRIDGE.B[1]) / 2);
  A.knob = anchor(pivot, 0, 0, 1.3);
  A.brk = anchor(brkMount, 0, 4.25, 3.5);
  A.top = anchor(root, 0, TOP, 3.0);
  A.linky = anchor(linkyMount, 0, LH / 2, BODY.z1 + 0.45);
  A.screen = anchor(linkyMount, 0, LINKY.screen.y, BODY.z1);
  A.dry = anchor(relayG, 0.4, relayY + 0.6, 3.3);

  /* ══ every frame ══ */
  const lit = (mats, k, glowK = 0, extra = null, extraK = 0) => {
    for (const m of mats) {
      m.color.copy(m.userData.rest).lerp(TINT, 0.5 * k);
      const v = 0.22 * k + glowK;
      m.emissive.setRGB(VEILLE.r * v + (extra ? extra.r * extraK : 0), VEILLE.g * v + (extra ? extra.g * extraK : 0), VEILLE.b * v + (extra ? extra.b * extraK : 0));
    }
  };
  const LIT = {
    coil: [windMat, carcassMat],
    contacts: [bridgeMat, buttonMat, padMat],
    knob: [leverMat, housingMat],
    linky: [lk.socle, lk.body, coverMat],
    dry: [relayBodyMat, relayFixedMat],
  };
  const hue = new THREE.Color();
  const GLASSES = [nearGlass, farGlass];
  const DIMMED = [fixed, armature, contacts, springPart, knob];
  const KEYS = ["home", "bench"];
  const U2 = [0, 0];

  function update(P, time = 0) {
    const bench = P.bench ? 1 : 0;
    const k = bench ? clamp01(P.explode ?? 0) : 0;
    const heart = bench ? smooth(clamp01(P.heart ?? 0)) : 0;
    const whole = 1 - smooth(ramp(k, 0, 0.15));
    const dim = 1 - 0.75 * heart;
    const knobV = Math.max(-1, Math.min(1, P.knob ?? 0));
    const s = Math.max(clamp01(P.shut ?? 0), clamp01(knobV)); // the cam closes them too
    const xray = clamp01(P.xray ?? 0);
    const coilOn = clamp01(P.coil ?? 0);
    const clack = clamp01(P.clack ?? 0);
    const power = clamp01(P.power ?? 0);
    const dry = clamp01(P.dry ?? 0);
    const cmd = clamp01(P.cmd ?? 0);

    /* the contactor */
    nearG.position.x = -EXPL.half * sk(k, 0, 0.5);
    farG.position.x = EXPL.half * sk(k, 0.05, 0.55);
    fixedG.position.x = EXPL.fixed * sk(k, 0.1, 0.6);
    knobG.position.z = EXPL.knob * sk(k, 0.15, 0.65);
    armG.position.y = -TRAVEL * s + EXPL.arm * sk(k, 0.25, 0.75);
    contG.position.y = -TRAVEL * s + EXPL.bridges * sk(k, 0.2, 0.8);
    springG.position.set(0, 1.2 * sk(k, 0.2, 0.7), 1.8 * sk(k, 0.2, 0.7));
    springMesh.scale.y = (SPRING_L - TRAVEL * s) / SPRING_L;
    coilG.position.y = 1.6 * heart;
    pivot.rotation.x = -LEVER.angle * knobV;

    // the X-ray of the case, in two steps: up to 0.75 a CUTAWAY — the near half leaves, nothing in its place (no glass,
    // no wire), the far half stays solid behind the works; from 0.75 to 1 both halves turn to glass (fine lines)
    const alone = 1 - heart; // the coil alone: the case's halves leave altogether
    const glassK = smooth(ramp(xray, 0.75, 1));
    setPartOpacity(near, alone * (1 - smooth(ramp(xray, 0, 0.5))));
    setPartOpacity(far, alone * (1 - glassK));
    for (const g of GLASSES) {
      const a = glassK * alone;
      g.mat.uniforms.uAmount.value = a;
      g.mesh.visible = a > 0.004;
      g.lines.material.opacity = 0.35 * a;
    }
    for (const p of DIMMED) setPartOpacity(p, dim);
    setPartOpacity(coil, 1);

    // the coil fed: its winding glows faintly, rings of field climb it
    lit(LIT.coil, clamp01(P.litCoil ?? 0), 0.08 * coilOn + 0.12 * coilOn * heart);
    for (let i = 0; i < 3; i++) {
      const ring = rings[i];
      const ph = (((time * 0.5 + i / 3) % 1) + 1) % 1;
      const a = coilOn * Math.sin(Math.PI * ph) * (0.4 + 0.45 * heart);
      ring.visible = a > 0.004;
      if (!ring.visible) continue;
      const sc = 1.32 - 0.5 * ph * ph;
      ring.scale.set(sc * (COIL.rx / COIL.rz) * COIL.rz, 1, sc * COIL.rz);
      ring.position.set(0, COIL.y0 + ph * (YOKE.y1 + 0.35 - COIL.y0), COIL.z);
      ring.material.color.copy(VEILLE).multiplyScalar(a);
    }
    heartGlow.visible = heart > 0.003;
    if (heartGlow.visible) {
      heartGlow.material.color.copy(VEILLE).multiplyScalar(0.6 * heart);
      heartGlow.scale.setScalar(9);
    }

    // the contacts: the 20 A current in ink while they are shut, the part named in veille
    const ink = 0.3 * power * s;
    lit(LIT.contacts, clamp01(P.litContacts ?? 0), 0, INK, ink);
    stripMat.emissive.copy(INK).multiplyScalar(0.6 * ink);
    for (let i = 0; i < 4; i++) {
      const f = flashes[i];
      f.visible = clack > 0.003 && whole > 0.5;
      if (!f.visible) continue;
      f.material.color.copy(HOT).multiplyScalar(2.2 * clack);
      f.scale.setScalar(0.3 + 1.3 * clack);
    }

    // the manette: its notch lit when it is named
    const litKnob = clamp01(P.litKnob ?? 0);
    lit(LIT.knob, litKnob);
    for (let i = 0; i < 3; i++) {
      const near1 = clamp01(1 - Math.abs(knobV - (1 - i)) * 2);
      tickMats[i].emissive.copy(VEILLE).multiplyScalar(0.55 * near1 * (0.35 + 0.65 * litKnob));
    }

    // the pool behind it, at home
    const h = bench ? 0 : clamp01(P.halo ?? 0);
    haloMat.uniforms.uAmount.value = h;
    halo.visible = h > 0.003;

    /* the 2 A */
    const kb = sk(k, 0.1, 0.6);
    brkMount.position.set(BRK.at[0] + EXPL.brkX * kb, BRK.at[1] + EXPL.brk * kb, BRK.at[2]);
    BRKP.bench = bench;
    BRKP.load = 0.3 * cmd;
    BRKP.xray = 0.8 * heart;
    BRKP.litHandle = clamp01(P.litBrk ?? 0);
    breaker.update(BRKP, time);

    /* the Linky */
    const at = bench ? lkBench : LINKY.home;
    linkyMount.position.set(at[0], at[1] + (bench ? EXPL.linky * sk(k, 0.05, 0.55) : 0), at[2]);
    coverG.position.set(0, 0.8 * sk(k, 0.4, 0.9), EXPL.cover * sk(k, 0.4, 0.9));
    relayG.position.set(0, -1.6 * sk(k, 0.45, 0.95), EXPL.relay * sk(k, 0.45, 0.95));
    setPartOpacity(linky, dim);
    setPartOpacity(linkyCover, dim);
    setPartOpacity(relay, dim);
    setPartOpacity(bornes, bench ? 0 : 1);
    lit(LIT.linky, clamp01(P.litLinky ?? 0));
    dial.uniforms.uHour.value = P.hour ?? 12;
    dial.uniforms.uPlage.value = clamp01(P.plage ?? 0);
    dial.uniforms.uOn.value = dim;
    ledMat.color.setRGB(0.1, 0.12, 0.115).lerp(hue.copy(VEILLE).multiplyScalar(1.8), dry);
    // the relay's blade swings onto its contact; the command current lights it once it has passed
    bladePivot.rotation.z = -18 * DEG * (1 - dry);
    const through = dry * ramp(cmd, 0.4, 0.5);
    const litDry = clamp01(P.litDry ?? 0);
    lit(LIT.dry, litDry);
    bladeMat.color.copy(bladeMat.userData.rest).lerp(TINT, 0.5 * litDry);
    bladeMat.emissive.copy(VEILLE).multiplyScalar(0.22 * litDry + 0.35 * through);
    // the supply and the ring of light that runs down it
    const len = bench ? SUP.bench : SUP.home;
    cable.scale.y = len;
    setPartOpacity(supply, dim * (1 - smooth(ramp(k, 0, 0.3))));
    const dl = clamp01(P.downlink ?? 0);
    const pa = smooth(ramp(dl, 0, 0.06)) * (1 - smooth(ramp(dl, 0.9, 1))) * dim;
    pulse.visible = pulseGlow.visible = pa > 0.004;
    if (pulse.visible) {
      const y = LH + 0.7 + (len - 0.7) * (1 - dl);
      pulse.position.set(0, y, 3.0);
      pulseMat.color.copy(VEILLE).multiplyScalar(1.4 * pa);
      pulseGlow.position.set(0, y, 3.0);
      pulseGlow.material.color.copy(VEILLE).multiplyScalar(0.9 * pa);
      pulseGlow.scale.setScalar(bench ? 2.2 : 3.2);
    }

    /* the command wires: the head runs A (0 → 0.45) then B (0.45 → 1), what it has passed stays lit */
    for (const key of KEYS) {
      const W = wires[key];
      const on = key === "bench" ? bench && whole > 0.01 : !bench;
      W.g.visible = !!on;
      if (!on) continue;
      const fade = (key === "bench" ? whole : 1) * dim;
      const u = U2;
      u[0] = clamp01(cmd / 0.45);
      u[1] = clamp01((cmd - 0.45) / 0.55);
      for (let i = 0; i < 2; i++) {
        W.base[i].material.opacity = 0.55 * fade;
        const l = W.lit[i];
        l.visible = u[i] > 0.002;
        l.material.dashSize = Math.max(0.001, u[i] * W.tracks[i].len);
        l.material.opacity = 0.95 * fade;
      }
      const running = cmd > 0.002 && cmd < 0.998;
      W.head.visible = running && fade > 0.01;
      if (W.head.visible) {
        const i = cmd < 0.45 ? 0 : 1;
        pointAt(W.tracks[i], u[i] * W.tracks[i].len, W.head.position);
        W.head.material.color.copy(VEILLE).multiplyScalar(1.4 * fade);
        W.head.scale.setScalar(W.size);
      }
    }
    void P.mood; // read for dosing only: the pool stays veille whatever the mood
  }

  return { root, A, parts, update };
}
