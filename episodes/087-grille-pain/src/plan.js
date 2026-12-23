// DOSSIER 087 — Le grille-pain : WHERE EVERYTHING STANDS. Centimetres, Y up. No import: every set reads its cotes here.
//
// THE FRAME. The origin is on the worktop, under the middle of YOUR toaster (A). y 0 = the worktop's top, the floor is at FLOOR.
//   · x runs along the worktop: the LEFT wall and its WINDOW at −x (the low morning sun), the room goes on toward +x
//   · the splashback is the plane z = WALL.z, the room lies on +z (toward the camera), the worktop's front edge is z = WORKTOP.z1
//   · THE LEVER is on the short face at +x. The mechanism lives behind that face, between the partition (x 6) and x 13.6.
//   · Camera (kit/lib/stage.js, checked): camera = t + d·(sin az·cos el, sin el, cos az·cos el). az 0 looks from +z (the long
//     flank) · az +90 from +x (the lever's face) · az −90 from −x (the window). On the picture, right = (cos az, 0, −sin az):
//     from az 50, +x goes right, +z goes LEFT and toward us.
//   · The stage's key light comes from −x, +y, +z: it IS the sun. The flank (+z) is lit, the lever's face (+x) is in the shade:
//     a real three-quarter. The mechanism is filmed between az 30 and az 80; the window stands behind on the left from az 56.
//
// SIZES are estimates [O] (docs/faits/087): no figure of size is ever shown. The magnet, the blades and the spring are drawn about
// 1.4 × what they are in a real toaster, so that they read; the exploded view enlarges them again (EXPLODE.grow). `sources` says so.
export const DEG = Math.PI / 180;
export const SET = { CUISINE: 0, POELE: 1 };
/** ≈ the radius of the scene around the toaster: the light's and the shadows' size. */
export const SIZE = 40;

/* ── the kitchen (cuisine.js) — same names as 071/src/plan.js, whose kitchen it is ── */
export const FLOOR = -91;
export const WORKTOP = { x0: -120, x1: 260, z0: -30, z1: 32, thick: 3.8 };
export const WALL = { z: -30, splash: [0, 56], tile: [15, 7.5], joint: 0.25 };
export const LEFT = { x: -120 };
export const WINDOW = { x: LEFT.x, z0: -18, z1: 78, y0: 16, y1: 128, sill: 16, frame: 6 }; // wider than the 071's: the person is seen against it
export const CABINETS = { upper: { x0: -40, x1: 260, y0: 56, y1: 128, z0: -30, z1: 4 }, lower: { x0: -120, x1: 260, z1: 28 } }; // y 56 : what the smoke touches
/** The cutlery drawer: the unit x −120 … −60, near the window, one metre from the toaster. `tiroir` 1 = pulled by `out` along +z. */
export const DRAWER = { x0: -120, x1: -60, y0: -20.2, y1: -4.2, z: 28, out: 24 };
/** The person: always whole, standing at that drawer, facing the wall (−z), against the light. Feet on the floor. */
export const WHO = { at: [-88, FLOOR, 66], height: 172, hand: { over: [-88, 4, 42], pull: [-88, -11, 31] } };

/* ── the two toasters ── */
/** YOURS (A), at the origin: rounded, enamelled cream, chrome trim. THE OTHER (B): square, brushed steel and black. */
export const A_AT = [0, 0, 0];
export const B_AT = [47, 0, 0];
/** The shell, both. `slots` : the middles in z (the slice is in the FRONT one, +z). */
export const BODY = { x: [-14, 14], y: [1.4, 18], z: [-8.5, 8.5], r: 3.4, wall: 0.25, slots: [3.7, -3.7], slot: { x: [-10.6, 4.6], w: 5.4 } };
export const PARTITION = { x: 6 };
export const SLIT = { x: 14, z: 0, y: [5.4, 15.6], w: 0.8 }; //  the lever's slit
export const DIAL = { at: [14, 6.2, 5.2], r: 1.75, a0: -130, a1: 130 }; // `dore` 0 → 1 : the dorure knob, on the lever's face; its arc of TIME is shown by `arc`
export const TRAY = { x: [-12.6, 5], y: [1.5, 2.3], z: [-7.4, 7.4] }; //   the crumb tray, drawn out by −x, opposite the lever

/* ── the mechanism (grillepain.js) ── THREE NUMBERS, never one: `levier`, `chariot` (1 down … 0 up), `contact` (1 shut … 0 open) */
export const TRAVEL = 7.5; //  the course of both, from 1 to 0
/** THE FREE PLAY: the lever's piece is a C-shaped jaw around the chariot's collar; it can rise by PLAY (of TRAVEL ≈ 1 cm) before it
 *  meets it. In a normal cycle both rise together; when the slice jams, the chariot stays at STUCK and the jaw alone takes the play. */
export const PLAY = 0.14;
export const STUCK = 0.94; //                 where the chariot stops, slice jammed
export const FREE = STUCK - PLAY; //          0.80 : where the lever's piece stops then (its finger has left the blades: `contact` 0)
export const ROD = { x: 9.4, z: 0, y: [2.2, 16.6], r: 0.35 };
/** The collar and the two arms of the chariot: y of the arms = ARM.y + (1 − chariot) · TRAVEL. Arms run under the two slots. */
export const ARM = { y: 3.6, x: [-9.8, 6.6], w: 1.1, collar: [5.9 + 1.05, 1.6] }; // collar: its bottom at chariot 1, its height
export const JAW = { y: 5.2, t: 0.7 }; //     the jaw's lower lip at levier 1 (it stands on the spring)
export const KNOB = { x: [14.6, 18], y: 6.8, w: 4.4, h: 2 }; // at levier 1
export const SPRING = { y0: 2.4, r: 1.05, wire: 0.17, turns: 8 }; //  from y0 to the jaw: squeezed at levier 1, long at 0
/** The magnet, screwed on the card: a copper coil, a steel yoke. The steel plate (armature) hangs from the lever's piece. */
export const MAGNET = { at: [10.2, 2.2, -4.5], r: 1.45, h: 2.7, core: 5.0, plate: [3.4, 0.45, 3.0] };
/** The two blades, along z, held at the right end (z 7.6), their tips at z 2.4: the fixed one below, the one that springs up above. */
export const CONTACT = { x: 10.2, z: [7.6, 2.4], y: 4.0, gap: 0.55, open: 1.5, w: 1.2 };
export const CARD = { x: 6.9, y: [2.2, 13.4], z: [-7.6, 7.6] };
/** The flat wires on their mica plates (three), the wire grids that pinch the bread (two per slot). */
export const MICA = { z: [7.3, 0, -7.3], x: [-10.4, 4.4], y: [2.9, 16.2], t: 0.12, turns: 11 };
export const GRIDS = { z: [5.75, 1.65, -1.65, -5.75], x: [-10, 4], y: [4.4, 16] };

/* ── the slice (tranche.js) ── yours: too tall, too thick, jammed askew between the slot's ends. Its middle, at chariot c: */
export const SLICE = { x: -3, z: 3.7, w: 12.4, h: 18, t: 3.5, tilt: -12, side: [31, 0, 13] }; // tilt (deg, around z): the corner by the window sticks up · `side`: where it lies once out
export const THIN = { x: -3, z: 3.7, w: 11.6, h: 11.4, t: 1.5 }; // the slice of a normal cycle, golden
export const sliceY = (c) => ARM.y + (1 - c) * TRAVEL + 10.1; //  the middle of yours (its low corner rests on the arm)
export const thinY = (c) => ARM.y + (1 - c) * TRAVEL + THIN.h / 2 + 0.3;

/* ── the cords, the sockets (fiches.js) ── */
export const SOCKETS = { A: [6, 21, -30], B: [56, 21, -30] };
export const CORDS = { A: [12.4, 2.6, -8.4], B: [B_AT[0] + 12.4, 2.6, -8.4], r: 0.36 };
/** `plugA`, `plugB` : 0 in the wall · 0.4 pulled straight out, 9 cm in front of it (the pins are seen) · 1 lying on the worktop, here: */
export const PLUG_OUT = { A: [25, 1.7, 15], B: [72, 1.7, 15] };

/* ── the exploded view (« Alors… on l'ouvre ») ── the real order of dismounting, each on its own axis ── */
/** [dx, dy, dz] at explode 1, and `delay` (0 → 1 of `explode`): the shell up · the lever's face, the lever, the chariot, the spring and
 *  its rod along +x · the magnet, the contacts off the card, held above the worktop · short courses: the whole view fits y 440-1200, large · the wires' plates, the grids along z · the tray by −x. The slice never moves. */
export const EXPLODE = {
  coque: { d: [0, 16, 0], delay: 0 },
  facade: { d: [0, 16, 0], delay: 0.07 },
  levier: { d: [19, 1, -3], delay: 0.15 },
  chariot: { d: [12.5, 0, 0], delay: 0.22 },
  ressort: { d: [5, 0, 0], delay: 0.29 },
  aimant: { d: [9, 10, -9], delay: 0.36 },
  contacts: { d: [9, 6, 8], delay: 0.43 },
  carte: { d: [1.5, 0, 0], delay: 0.46 },
  mica: { d: [0, 0, 8.5], delay: 0.5 }, //   front +z, back −z; the middle one stays between the slots
  grilles: { d: [0, 0, 4], delay: 0.56 }, // same signs
  tiroir: { d: [-9, 0, 0], delay: 0.62 },
};
export const GROW = 1.9, GROW_SPRING = 1.5; // the magnet and the contacts, then the spring (its rod stays under the shell's roof), at explode 1 (a magnifier, said in `sources`)
const SPAN = 0.36;
/** 0 → 1 : how far a part is out at `explode` k (power3.out in its own window). The same in every file. */
export function explodeOf(k, name) {
  const u = Math.min(1, Math.max(0, (k - EXPLODE[name].delay) / SPAN));
  return 1 - (1 - u) ** 3;
}

/* ── the next file (poele.js), a set of its own, its origin on the floor under the stove ── */
export const POELE = { w: 52, h: 104, d: 50, door: { y: [30, 62], w: 34 }, hopper: { y: [58, 98], z: [-24, -4] } }; // the hopper: closed, at the back, on top; never touching the fire
