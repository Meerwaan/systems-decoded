// DOSSIER 075 — L'étincelle de la prise : WHERE EVERYTHING STANDS. No import: salon.js, prise.js, world.js and the acts read it.
//
// Centimetres, Y up, TRUE SCALE (a living room, an autumn evening, the sun going down). Origin: on the parquet (y 0), at the
// foot of the back wall's face (z 0), on the axis of the hero socket (x 0).
//   +x  toward the sofa and the floor lamp (right wall x 300)     −x  toward the french window in the left wall (x −320): the LOW
//                                                                     EVENING SUN comes in there, warm, raking across the parquet
//   +z  into the room, toward the camera (no front wall)           −z  into the back wall: the flush box, the cable of the installation
// Camera (kit/lib/stage.js l. 381): position = target + d·(sin az·cos el, sin el, cos az·cos el)
//   az 0 looks from +z (the room) at the wall · az −90 from −x (the window side) · az +90 from +x (the sofa side) · el < 0: from below.
//   The studio key comes from −x, +y, +z, like the sun: az −20 … −60 sees the lit faces of the socket and the plug; az +40 … +70,
//   low, is the CONTRE-JOUR (the french window glowing at the back, the vacuum cleaner against it, the socket in the foreground).
// The plug comes out along +z (the pins' axis): it is the axis of the exploded view too.
// ONE section plane, x = SECTION.x (through the LEFT pin's axis), the −x part taken away: its cut face looks toward −x, into the
// key — film it from az −50 … −90. It cuts post A of the socket, the plug, and a block of the wall around the box (SECTION.box).
// It is a CUT (solid faces: white polycarbonate, brass, copper, plaster), never a glass ghost.

export const DEG = Math.PI / 180;
/** ≈ the size of what the light stands around (the socket and its plug): the stage's softbox and shadow scale. Acts raise `fs` for the room. */
export const SIZE = 12;

/** The floor: oak parquet, boards 14 wide running along x, 1.4 thick, over a screed (never seen). */
export const FLOOR = { y: 0, board: 14, thick: 1.4, along: "x" };
/** The room. No front wall (+z): the camera lives there. */
export const ROOM = { x0: -320, x1: 300, zBack: 0, zFront: 460, ceiling: 250 };
/** The back wall: painted plaster board (1.3) on a 4.8 cavity (metal studs), the block wall behind. Painted warm grey-beige. */
export const WALL = { face: 0, board: 1.3, cavity: [-1.3, -6.1], back: -16, paint: "greige" };
/** The skirting board along the back wall: painted white MDF, rounded top edge. */
export const PLINTHE = { h: 8, t: 1.2 };
/** The french window in the left wall, near the back corner: two glazed leaves, white frame; the evening sky beyond (warm, low, no
 *  city). Near the corner so that a camera grazing the back wall from +x finds it at the vanishing point (the contre-jour). */
export const WINDOW = { x: ROOM.x0, z: [20, 160], sill: 0, h: 215 };
/** The sun: direction INTO the room (from −x, a little +y and +z, like the key), LOW and RAKING along the back wall: its long patch
 *  runs on the wall from the corner to the socket (the hero in warm grazing light, the paint's grain, the frame's long shadow toward
 *  +x, the plinth lit) and another lies on the parquet. */
export const SUN = { dir: [0.94, -0.2, -0.27], wallPatch: [-40, 35, 0], floorPatch: [-120, 0, 50] };
/** The floor lamp (practical, warm, its shade lit): at the sofa's arm, near the wall — at the vanishing point of a camera grazing
 *  the back wall from −x (the hook). */
export const LAMP = { at: [160, 0, 26], h: 160, shade: { r: [16, 20], h: 26 } };
/** The sofa against the back wall, right of the vacuum (fabric, dark warm grey). */
export const SOFA = { x: [180, 300], z: [0, 92], seat: 44, back: 84 };

/** THE SOCKET: a horizontal DOUBLE frame (two posts at 7.1 cm between centres), white polycarbonate, flush-mounted.
 *  Post A (x 0) is the hero: the vacuum's plug is in it. Post B (x 7.1) stays empty and clean (the duel « propre ou noir »).
 *  z of the parts (post A, axis at [0, SOCKET.y]): the frame's face at +1.0, the well's bottom at −0.5 (well Ø 3.9, 1.5 deep),
 *  the shutter just behind (−0.7), the contacts' grip zone −1.3 … −2.3 (the LIP, where the pin leaves the contact, at −1.3),
 *  the terminals at the back of the base (−2.8 … −3.8), the flush box from 0 to −4.0 (Ø 6.7). Socket earth PIN (France: the
 *  pin is the socket's, it enters the plug) 1.0 above the axis, 1.3 proud of the well's bottom. */
export const SOCKET = {
  y: 20, a: [0, 20, 0], b: [7.1, 20, 0], frame: [15.3, 8.3], face: 1.0,
  well: { r: 1.95, bottom: -0.5 }, hole: 0.25 /* alvéole radius */, span: 1.9 /* between the two alvéoles */,
  shutter: -0.7, grip: [-1.3, -2.3], lip: -1.3, terminals: [-2.8, -3.8], box: { r: 3.35, depth: 4.0 },
  earth: { dy: 1.0, r: 0.24, proud: 1.3 },
};
/** THE PLUG of the vacuum: round, class II (two pins, no earth contact; the hole in its face takes the socket's earth pin),
 *  dark grey; its pins Ø 0.48, 1.9 long, 1.9 apart, nickel-plated brass; the grip body 4.2 long; the cord (Ø 0.7) leaves its back
 *  through a strain relief (3 cm), curves down to the parquet at CORD.drop. Seated (pull 0): its face on the well's bottom. */
export const PLUG = { r: 1.8, body: 4.2, pin: { r: 0.24, len: 1.9 }, relief: 3.0, cord: 0.35 };
/** `pull`: how far the plug is out (cm, its face from the well's bottom). The contact narrows as the pin's tip nears the lip. */
export const PULL = { slip: 0.5, shrink: [0.6, 1.05], part: 1.1, alveole: 1.9, face: 3.4, out: 9 };
/** The contact patch between pin and contact, 1 full … 0 a point, from `pull` (prise.js draws it; the acts move `pull`). */
export const patchOf = (pull) => Math.max(0, Math.min(1, (PULL.shrink[1] - pull) / (PULL.shrink[1] - PULL.shrink[0])));
/** Where the plug's cord meets the parquet (prise.js owns the cord from the plug to here, salon.js from here to the vacuum). */
export const CORD = { drop: [4, PLUG.cord, 12], tangent: [0.9, 0, 0.3] };

/** THE SECTION (`half`): the plane x = −0.95 (the left pin's axis), the −x part of post A, of the plug and of a block of the
 *  wall taken away. The block keeps the plinth whole (y ≥ 11). */
export const SECTION = { x: -0.95, box: { x: [-9.5, -0.95], y: [11, 29], z: [-10, 1.5] } };

/** THE EXPLODED VIEW (`explode`), along +z (the pins' axis), from the outside to the heart: the plug leaves first and farthest,
 *  then the frame, the face (enjoliveur: the well, the two alvéoles), the shutter, THE CONTACTS (the heart: forward, alone,
 *  lit), the base (with the earth pin), the terminals, the metal support (its claws); the flush box stays in the wall, its
 *  cable's three conductors stretched from it to the terminals that still hold them. Offsets in cm, delays in units of `explode`. */
export const EXPLODE = {
  plug: { dz: 22, delay: 0.0 },
  frame: { dz: 17, delay: 0.08 },
  face: { dz: 13.5, delay: 0.16 },
  shutter: { dz: 10.5, delay: 0.24 },
  contacts: { dz: 7.5, delay: 0.32 },
  base: { dz: 5, delay: 0.4 },
  terminals: { dz: 3, delay: 0.48 },
  support: { dz: 1.2, delay: 0.56 },
  span: 0.44,
};
/** The offset of a part at `explode` k: each leaves on its delay, power3.out over `span`, no bounce. k 0 … 1. */
export function explodeOf(k, part) {
  const e = EXPLODE[part];
  if (!e) return 0;
  const u = Math.max(0, Math.min(1, (k - e.delay) / EXPLODE.span));
  return e.dz * (1 - (1 - u) ** 3);
}

/** THE VACUUM CLEANER: a canister (sledge) vacuum on the parquet along the back wall, 1.2 m right of the socket (between the socket
 *  and the sofa), nose toward +x, its cord leaving its rear (−x end) and running along the plinth to the socket; hose, telescopic
 *  metal tube and floor brush lying toward +z into the room. Solid, painted. Close to the wall line ON PURPOSE: a camera grazing
 *  the back wall from −x sees it behind the socket, the lamp beyond (the hook).
 *  Inside (X-ray `see`): THE MOTOR — a universal motor, its stator coils (copper: « sa bobine »), the rotor and commutator, the
 *  fan. The foot switch on its back. */
export const VAC = {
  at: [120, 0, 28], body: [44, 27, 30], wheel: 9.5, rear: [98, 12, 28], pedal: [104, 26, 22],
  motor: { at: [112, 13, 28], r: 6.5, len: 11 }, hose: { from: [142, 14, 28], to: [150, 70, 110] }, brush: [165, 0, 160],
};

/** THE CURRENT, 50 Hz: zero 100 times a second. `flick` is the event's own clock in milliseconds of the story (the acts ramp it:
 *  1000/s in real time, 5–60/s in slow motion, held = frozen): sparks, droplets, the arc's flicker and the current's wave read
 *  it — never `time`. The current crosses zero at every multiple of ZERO_MS. */
export const ZERO_MS = 10;
export const currentAt = (ms) => Math.sin((Math.PI * ms) / ZERO_MS);
