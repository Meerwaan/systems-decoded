// DOSSIER 083 — La chaise de bureau: where everything stands, and the seams of the short cut. No import. Centimetres, Y up.
//
// THE FRAME: the origin on the floor, under the gas column (its axis is x = z = 0). The chair and its sitter face −z: the desk, the
// screen, the window are at −z, the tree in the far right corner. AZIMUTH (the camera stands at t + d·(sin az·cos el, sin el, cos az·cos el)),
// checked on the stubs' sheet: az 0 = from +z, the sitter's BACK; az −35 = three quarters back, from the left; az −90 = PROFILE, the
// sitter looks to the LEFT of the picture; el < 0 looks up. The key light comes from −x +y +z.
export const DEG = Math.PI / 180;
export const SET = { CHAMBRE: 1, RUE: 2 }; // ONE room for the whole film: the autopsy is the same chair, in place (`nuit`, `xray`, `coupe`, `eclate`)
export const SIZE = 12;
export const clamp01 = (x) => Math.min(1, Math.max(0, x));
export const mix = (a, b, k) => a + (b - a) * k;
export const smooth = (a, b, x) => { const u = clamp01((x - a) / (b - a)); return u * u * (3 - 2 * u); };

/* ───────────── the column (a model at the scale of the chair: 18 cm of travel, a fat tube; no size of it is ever shown but the rod's) */
/** THE MECHANISM: the outer sleeve (FOURREAU) is fixed in the base. The ROD stands on the bottom of the sleeve and carries the PISTON at
 *  its top: NEITHER EVER MOVES. The pressure TUBE slides round them, the seat on its top. The VALVE is at the TOP of the tube. */
export const COURSE = 18;
export const FOURREAU = { y0: 5.5, y1: 30.5, r: 3.2, in: 2.55 };
export const TIGE = { y0: 7, r: 0.5 }; //                       one centimetre across: the voice says it
export const PISTON = { y: 29, h: 1.5, r: 1.72 }; //            its middle
export const TUBE = { L: 26, low: 8.5, r: 2.4, in: 2.1, bore: 1.78, wall: 1.9, valve: 3.4, bague: 1.7 }; // `in` the outer wall's inside; `bore`/`wall` the inner cylinder; between them the CHANNEL the open valve feeds
export const CUT = -38; //                                      the azimuth the section is turned to: film it between az −66 and −10
/** Where the bottom and the top of the tube are, for a descent. */
export const tubeBas = (d) => TUBE.low + COURSE * (1 - d);
export const tubeHaut = (d) => tubeBas(d) + TUBE.L;
/** The top of the cushion: what the sitter sits on. The seat's group is moved by `assiseY(d) − assiseY(0)`: seat, tube, sitter, ONE number. */
export const assiseY = (d) => tubeHaut(d) + 6; //               58.5 (high) → 40.5 (low)
/** The share of the gas that is UNDER the piston, 0–1 (nothing ever leaves the tube). It follows the descent alone: as the tube comes down the
 *  room above the piston shrinks, the room under it grows. verin.js sends each point across when the share passes it. */
export function gazDessous(d) {
  const h = Math.max(0.2, tubeHaut(d) - TUBE.valve - (PISTON.y + PISTON.h / 2)), b = Math.max(0.2, PISTON.y - PISTON.h / 2 - (tubeBas(d) + TUBE.bague));
  const s = 1 - (TIGE.r / TUBE.bore) ** 2; // the rod takes its place, at the bottom only
  return (b * s) / (b * s + h);
}

/* ───────────── the chair, the desk, the room */
export const PIED = { r: 34, castor: 3.2, hub: 9 }; //         five legs, one of them toward az −35: the big castor of the first picture
export const BRANCHE0 = -35; //                                the azimuth of that leg
export const BUREAU = { top: 78, z0: -34, z1: -104, x0: -86, x1: 84 };
export const ECRAN = { x: 0, y: 121, z: -90, w: 84, h: 38 };
export const PIECE = { mur: -112, cote: 210, plafond: 250, avant: 300 };
export const FENETRE = { x: 78, y: 152, w: 66, h: 112 };
export const SAPIN = { x: 160, z: -48, k: 0.86 };
export const MAINS = { souris: [24, 81, -44], clavier: [-13, 81, -44] }; // the hands never leave the desk while the seat goes down

/* ───────────── THE FIRST TWO SECONDS (acte1.js calls ouverture(D), nothing else touches `descente` nor `elan` before 2 s) */
export const D0 = 0; //                                        FIRST.descente: the seat high, the drop starts on this very frame
export const E0 = 0.35; //                                     FIRST.elan: the hands have just left the desk
export const LEVE0 = 1; //                                     FIRST.leve: the hips 6.5 cm off the foam (the seat has gone from under them)
export const OUVERTURE = {
  /** The seat drops 4 cm in 0.16 s, from the very first frame, then keeps sinking: it never rests. [seconds, value, ease] */
  descente: [[0.16, 0.24, "power1.out"], [0.5, 0.3, "sine.out"], [1.0, 0.33, "none"]],
  /** The hips fall after it, and further (10.5 cm in all): the body goes DOWN… */
  leve: [[0.42, 0, "power1.in"]],
  /** …while the hands go UP: that opposition is what reads as a fall. They come down on the edge of the desk, and never leave it again. */
  corps: [[0, E0], [0.2, 1.15], [0.5, 1], [0.95, 0.4]],
  agrippe: [0.55, 1.0],
  /** Then it lets go again, four times (acte1.js › accoup): once on « tube », then on the words that hit, 2 to 3.4 cm each, never a way back up. */
  crans: [0.44, 0.61, 0.78, 0.94],
};
export function ouverture(D) {
  let t = 0; for (const [to, v, ease] of OUVERTURE.descente) { D.st(t, to - t, { descente: v }, ease); t = to; }
  t = 0; for (const [to, v, ease] of OUVERTURE.leve) { D.st(t, to - t, { leve: v }, ease); t = to; }
  const [a, b] = OUVERTURE.agrippe; D.st(a, b - a, { agrippe: 1 }, "sine.inOut");
  secousse(D, 0, OUVERTURE.corps);
}
/** One notch: the seat gives way under someone who holds on; the body is thrown back, its feet leave the floor, then it lands. It never quite settles (0.14). */
export function accoup(D, at, descente, k = 1) {
  D.st(at, 0.15, { descente }, "power2.in"); secousse(D, at, [[0, 0], [0.14, 0.85 * k], [0.3, 0.7 * k], [0.5, -0.3 * k], [0.95, 0.14]]);
}
/** A blow to the body (`elan`), from a list [[seconds after `at`, value], …]. */
export function secousse(D, at, keys) {
  for (let i = 1; i < keys.length; i++) D.st(at + keys[i - 1][0], keys[i][0] - keys[i - 1][0], { elan: keys[i][1] }, i === 1 ? "power1.out" : "sine.inOut");
}
/** The same blow, for a drop that starts from rest (scene, climax): from 0, and back to 0. `k` its strength. */
export const CHUTE = (k = 1) => [[0, 0], [0.12, 0.9 * k], [0.24, k], [0.5, 0.7 * k], [0.75, -0.3 * k], [0.95, -0.35 * k], [1.3, 0.06 * k], [1.7, 0]];

/* ───────────── THE SEAMS OF THE SHORT CUT (39.5 s): episode.json › courte cuts the rendered film there. Both sides of a seam show ONE pose, ONE state, ONE speed. */
const S = { shift: 0, side: 0, roll: 0, drift: 0, dof: 0, fov: 34 };
/** `t`: [the frame the short leaves, the frame it comes back on]. `pose` complete. `v`: what the camera does there, per second (both sides). `etat`: the numbers both sides hold. */
export const RACCORD = {
  // the column under the seat, three quarters, the sitter in glass above it
  A: { t: [7.8, 12.367], pose: { ...S, tx: 0, ty: 20, tz: 0, d: 160, az: -40, el: 4, shift: 120 }, v: { az: 5, d: -7 },
    etat: { descente: 0.95, elan: 0, leve: 0, gaz: 1, valve: 0, usure: 0, eclate: 0, coupe: 1, xray: 1, nuit: 1, rouge: 1, personne: 1, debout: 0, manette: 0, fleches: 0, trait: 0, mood: 0, gel: 0, fy: 36, fs: 50 } },
  // the tube cut open, the piston in the lower third, the seat empty, the valve open
  B: { t: [25.833, 27.533], pose: { ...S, tx: 0, ty: 34, tz: 0, d: 78, az: -34, el: 5, shift: 70 }, v: { az: -7 },
    etat: { descente: 0.4, elan: 0, leve: 0, gaz: 0, valve: 1, usure: 0, eclate: 0, coupe: 1, xray: 1, nuit: 1, rouge: 0, personne: 0, debout: 0, manette: 1, fleches: 1, trait: 0, mood: 0, gel: 0, fy: 36, fs: 50 } },
  // the edge of the piston and its seal at the bottom of the picture, the shut valve at the top
  C: { t: [30.933, 34.6], pose: { ...S, tx: 0.6, ty: 35, tz: 0.5, d: 58, az: -30, el: 4, shift: 80 }, v: { ty: -1.2, az: 6 },
    etat: { descente: 0.48, elan: 0, leve: 0, gaz: 1, valve: 0, usure: 0, eclate: 0, coupe: 1, xray: 1, nuit: 1, rouge: 0, personne: 1, debout: 0, manette: 0, fleches: 0, trait: 0, mood: 0, gel: 0, fy: 36, fs: 50 } },
  // D: 49.467 → 0. The pose is POSE0, the state FIRST (world.js): the short loops on the first frame
  D: { t: [49.467, 0], v: { az: 3, d: -14 } },
};
/** The three keys of D.path that cross a seam at its speed: [t − h, pose − v·h], [t, pose], [t + h, pose + v·h]. `side`: 0 the way out, 1 the way in. `only`: "in" = from t on (after a cut on t), "out" = up to t. */
export function passe(pose, v, t, { h = 0.2, only = null } = {}) {
  const at = (s) => { const p = { ...pose }; for (const k in v) p[k] += v[k] * s; return [t + s, p]; };
  return [...(only === "in" ? [] : [at(-h)]), at(0), ...(only === "out" ? [] : [at(h)])];
}

/* ───────────── « ON L'OUVRE » (`eclate` 0–1, laid by acte2.js on a sharp start and a very long landing): the chair opens along the axis of its column, from the seat down to
 * the heart. [when it starts, how long, its travel: along the axis (y), toward the left of the section (x), toward us (z)] in the section's frame (CUT).
 * The sleeve opens before the half tube swings out: nothing goes through anything. The ROD and the PISTON never move, not even here: they are what is left
 * standing. chaise.js moves `assise`, `mecanisme`; verin.js the rest. */
export const PIECES = {
  assise: { at: 0, span: 0.8, by: [0, 48, 0] }, //            seat, back, arms
  mecanisme: { at: 0.03, span: 0.8, by: [0, 37, 0] }, //      the plate under the seat and its LEVER
  valve: { at: 0.07, span: 0.8, by: [0, 31, 0] }, //          the head of the tube
  fourreauAvant: { at: 0.09, span: 0.8, by: [-10, 0, 3] }, // the sleeve opens: the rod, the piston, standing
  tube: { at: 0.11, span: 0.8, by: [0, 25, 0] }, //           the pressure tube, gas inside
  tubeAvant: { at: 0.16, span: 0.8, by: [9, 25, 3] }, //      its front half swings aside: the inside is seen
  bague: { at: 0.18, span: 0.8, by: [0, 23, 0] }, //          the guide ring, at the foot of the tube
  joint: { at: 0.2, span: 0.8, by: [0, 2.4, 0] }, //          the seal lifts off the piston
};
export const ease3 = (x) => 1 - Math.pow(1 - clamp01(x), 3);
export const part = (p, e) => 1 - (1 - clamp01((e - p.at) / p.span)) ** 2;
