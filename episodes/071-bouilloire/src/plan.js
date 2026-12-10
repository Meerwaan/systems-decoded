// DOSSIER 071 — Bouilloire : WHERE EVERYTHING STANDS. Centimetres, Y up. No import: every set reads its cotes here.
//
// THE FRAME. The origin is on the worktop, at the centre of the kettle's base (the 360° stand).
//   · y up (0 = the worktop's top face; the kitchen floor is at y = FLOOR) · the back wall (the tiled splashback) is the
//     plane z = WALL.z, the room lies on +z (toward the camera) · the worktop's front edge is at z = WORKTOP.z1
//   · x runs along the worktop: the LEFT wall and its WINDOW at −x (the low sun comes in there), the room goes on toward +x
//   · THE KETTLE faces −x: its spout points at the window (−x), its handle at +x (the handle side = the controller side)
//   · Camera (kit/lib/stage.js l. 381, checked): camera = t + d·(sin az·cos el, sin el, cos az·cos el).
//     az 0 looks from +z (from the room, at the splashback) — az −90 from −x (from the window: the spout side, sunlit) —
//     az +90 from +x (the handle side: the switch, the controller) — az 180 from behind the splashback.
//   · The stage's key light comes from −x, +y, +z: it IS the low sun through the left window. Sunlit three-quarter: az −20 … −60.
//     CONTRE-JOUR (the window behind the kettle, the steam lit from behind): az +30 … +70, low (el −6 … +4).
//   · Directions around the kettle's axis are given as an azimuth too: (sin a, 0, cos a) — the handle at a = +90, the spout at −90.
//
// TRUE SCALE everywhere (a 1.7 L cordless jug kettle, ≈ 25 cm tall on its stand, a real kitchen). Nothing displays a size.
// ONE maquette: the principle's section of the steam disc (SECTION), drawn ×8 — a real bimetal disc is ≈ 0.3 mm thick.

export const DEG = Math.PI / 180;
/** a direction around the kettle's axis, kit convention (see above) */
export const around = (a, r = 1, y = 0) => [Math.sin(a * DEG) * r, y, Math.cos(a * DEG) * r];

/* ── the kitchen (cuisine.js) ── */
export const FLOOR = -91; //     the kitchen floor (the worktop is 91 cm high)
export const WORKTOP = { x0: -120, x1: 260, z0: -30, z1: 32, thick: 3.8, nose: 1.2 }; // the worktop: the left wall → the right; back wall → front edge
export const WALL = { z: -30, splash: [0, 62], tile: [15, 7.5], joint: 0.25 }; // the splashback: white metro tiles 15 × 7.5, grey joints, from the worktop to the cabinets
export const LEFT = { x: -120 }; // the left wall (the window wall)
/** The window in the left wall: the low sun of a winter late afternoon comes through it, from −x, +y, +z (the stage's key). */
export const WINDOW = { x: LEFT.x, z0: -18, z1: 52, y0: 18, y1: 128, sill: 18, frame: 6 };
/** Where the sun falls (the patches the kitchen paints, in step with the key): on the worktop around the kettle, on the splashback. */
export const SUN = { dir: [0.72, -0.42, -0.55], worktopPatch: [-18, 0, 4], wallPatch: [12, 26, -30] };
/** The upper cabinets on the back wall (their underside closes the steam's rise), the base cabinets under the worktop. */
export const CABINETS = { upper: { x0: -40, x1: 260, y0: 62, y1: 132, z0: -30, z1: 4 }, lower: { x0: -120, x1: 260, z1: 28 } };
/** The wall socket on the splashback, the stand's cord plugged in it. */
export const SOCKET = { at: [34, 16, -30] };
/** The cord from the stand (it leaves the stand at the back, −z) to the socket. */
export const CORD = { from: [0, 1.1, -9.4], to: SOCKET.at, r: 0.35 };
/** YOU: the glass figure that leaves the kitchen, phone at the ear (scene « Tu as quitté la cuisine »). On the floor. */
export const YOU = { from: [80, FLOOR, 45], to: [230, FLOOR, 60], door: [312, FLOOR, 89] }; // `leave` 0 at `from` … 1 out by the door (+x, out of frame)

/* ── the kettle (bouilloire.js) — a cordless jug kettle, 1.7 L, its handle at +x ── */
export const STAND = { r: 9.6, h: 2.2, pin: [0, 2.2, 0] }; // the 360° base on the worktop; its centre pin is the power connector
/** The body: a lathe, painted. Profile [radius, y] from the foot ring (on the stand) to the rim. */
export const BODY = {
  profile: [[8.0, 2.4], [8.7, 4.5], [8.8, 8], [8.4, 14], [7.6, 20], [6.9, 24.5]],
  wall: 0.25, //       the cuve's wall (inside radius = profile − wall)
  floorY: 4.8, //      THE BOTTOM PLATE (stainless, the cuve's floor): the water stands on it; the element is brazed under it
  underfloor: [2.4, 4.8], // the space under the plate: the element, the dry-boil safety, the wiring, the controller's front
  rim: 24.5,
  paint: 0xe6e0d4, //  warm white lacquer (a gloss that turns grey in the shade: the 064 helicopter's white), never pure white
};
/** The water level window (a real kettle's gauge): two vertical strips of smoked clear plastic, either side of the handle. */
export const GAUGE = { at: [30, 150], w: 2.8, y0: 6.5, y1: 20.5, min: 7.5, max: 19.5 }; // `at`: azimuths around the axis
/** The water: its surface y = WATER.y0 + water · (WATER.y1 − WATER.y0). water 1 = the day's fill (≈ 1 L), 0 = dry. */
export const WATER = { y0: BODY.floorY, y1: 14.2 };
/** The spout, toward the window (−x): open, a mesh filter in its throat — STEAM GETS OUT THERE TOO (never a sealed spout). */
export const SPOUT = { a: -90, lip: [-10.2, 23.6, 0], throat: [-6.6, 21.5, 0], w: 4.2 };
/** The lid: hinged on the handle side; `lid` 0 shut (clipped) · 0.12 ajar (its front edge ≈ 1.3 cm up, steam pours out) · 1 wide (75°). */
export const LID = { r: 6.1, hinge: [5.7, 24.7, 0], open: 75, ajar: 0.12, button: [8.6, 26.2, 0] };
/** The handle (+x): its upper arm leaves the body at y ≈ 22, the grip goes down at x ≈ 15.5, its foot joins the controller.
 *  Its body-side column carries the STEAM CONDUIT (controle.js draws the conduit and its jet; the handle's shell is here). */
export const HANDLE = { top: [7.2, 22.2, 0], grip: [[15.2, 21.5], [16.2, 13], [15.6, 6.5]], foot: [11.5, 4.0, 0], section: [3.0, 3.6] };
/** The rocker switch and its light, at the foot of the handle, outside (+x): `rocker` 1 on (pressed down, light veille) … 0 off. */
export const ROCKER = { at: [15.4, 5.6, 0], w: 1.8, h: 2.6, led: [15.9, 7.4, 0] };

/* ── the mechanism (controle.js) ── */
/** THE STEAM CONDUIT: from its mouth inside the top of the cuve (above the max level, near the handle), through the wall
 *  into the handle's column, down to the controller — where the steam meets the disc, then leaves by a vent. Polyline. */
export const CONDUIT = { r: 0.45, path: [[5.0, 22.6, 0], [7.4, 22.2, 0], [9.3, 21.2, 0], [9.6, 8.0, 0], [10.2, 5.2, 0]], vent: [12.6, 3.0, 1.6] };
/** THE HEART: the steam bimetal disc (snap-action), at the conduit's end, IN THE CONTROLLER — out of the water. Face up (+y). */
export const DISC = { at: [10.3, 4.55, 0], r: 0.95, dome: 0.12 }; // `disc` 0 domed (rest) … 1 flipped (it pushes the push-rod)
/** The controller under the handle's foot: housing, push-rod, trip lever (to the rocker), the contact pair in series with the element. */
export const CONTROLLER = { box: { x0: 8.2, x1: 14.2, y0: 2.4, y1: 5.4, z0: -2.4, z1: 2.4 }, rod: [[10.3, 4.2, 0], [10.3, 3.0, 0]], lever: [[10.3, 3.0, 0], [14.9, 4.6, 0]], contacts: [12.6, 3.3, -1.2] };
/** The element: a tube brazed in a ring under the plate (a concealed element), its two terminals toward the controller. */
export const ELEMENT = { r: 5.4, tube: 0.42, y: 4.25, terminals: [[6.6, 4.1, -1.0], [6.6, 4.1, 1.0]] };
/** THE SECOND PIECE: the dry-boil safety pressed against the plate's underside, separate from the disc (front-right of the axis,
 *  ≈ 7 cm from it: the chute slides from one to the other). A small bimetal in its cup, its own contact pair; « ou un fusible ». */
export const SAFETY = { at: [3.4, 4.25, 3.0], r: 0.65, contacts: [4.6, 3.4, 3.4] };
/** The wiring: stand pin → controller contacts → element terminals → safety → back. `current` runs along it (veille dashes). */
export const WIRES = [[[0, 2.5, 0], [4, 2.8, 0], [8.6, 3.2, 0], [12.6, 3.3, -1.2]], [[12.6, 3.3, -1.2], [8.0, 3.9, -1.0], [6.6, 4.1, -1.0]], [[6.6, 4.1, 1.0], [5.2, 3.6, 2.6], [4.6, 3.4, 3.4]], [[4.6, 3.4, 3.4], [1.5, 2.8, 1.5], [0, 2.5, 0]]];

/* ── the exploded view, on the kettle's own axis (« Alors… on l'ouvre ») ── */
/** Every group rises from the stand (which stays on the worktop): [dx, dy, dz] at explode 1, and its delay (0 → 1 of `explode`).
 *  Order on « ouvre »: the lid first, then the body (cuve + handle shell + conduit), the floor (plate, element, safety), the
 *  controller last (THE HEART: it steps out toward +x, out from under the handle). The water is not in the exploded view. */
// (retouche 09/12) body 16 → 11, floor 8 → 5.5: a tighter stack the camera holds closer (the parts wider on the picture);
// the controller keeps its place (VIEW.heart frames its disc) and opens last: its cover lifts off on its own axis, the disc shows
export const EXPLODE = {
  lid: { d: [0, 16, 0], delay: 0 },
  body: { d: [0, 11, 0], delay: 0.08 },
  floor: { d: [0, 5.5, 0], delay: 0.16 },
  // (retouche 09/12, ouverture) on the assembly axis, where it really is (under the handle's foot, under the cuve): it rises
  // 1.8 into the gap between the stand and the floor, its cover lifts on top (was +8 toward +x: a small box beside the stack)
  controller: { d: [0, 1.8, 0], delay: 0.24 },
  cover: { d: [0, 2.6, 0], delay: 0.3 }, // the controller's housing top, relative to the controller
  stand: { d: [0, 0, 0], delay: 0 },
};
/** How far a group is out at `explode` k: its own 0 → 1, cascaded (power3.out inside its window). Same in every file. */
export function explodeOf(k, group) {
  const e = EXPLODE[group];
  const u = Math.min(1, Math.max(0, (k - e.delay) / (1 - 0.24)));
  return 1 - Math.pow(1 - u, 3);
}

/* ── the principle's maquette (controle.js) ── */
/** The steam disc in SECTION, ×8 (Ø ≈ 15 cm): two layers of two metals bonded (the top one expands more), its push-rod under it.
 *  It grows out of the real disc (exploded place) and settles at `at`; the kettle fades meanwhile (`section`). */
export const SECTION = { at: [18, 15, 2], scale: 8, layers: { top: 0xb98552, bottom: 0x9aa1a8 } };

/* ── the light ── */
/** ≈ the scene's radius around the kettle: sizes the stage's light and its shadows. */
export const SIZE = 40;
