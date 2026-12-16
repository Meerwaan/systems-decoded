// DOSSIER 079 — Le groupe de sécurité : WHERE EVERYTHING STANDS. Centimetres, Y up. NO import: ballon.js, model.js and
// world.js all read it — it is what lets them be built at the same time.
//
// THE FRAME IS 069's (episodes/069-coup-de-belier/src/plan.js): the room is 069's laundry room, IMPORTED as is
// (buildBuanderie, never edited). The origin is on the tiles, at the foot of the back wall, under the middle of the
// washing machine.
//   · y up (0 = the tiles) · the back wall's painted face is the plane z = 0, the room lies on +z (toward the camera)
//   · x runs along the wall: the window is at −x (left as the camera usually sees it), the water heater at +x
//   · Camera (kit/lib/stage.js l. 381, checked): camera = t + d·(sin az·cos el, sin el, cos az·cos el).
//     az 0 stands on +z and looks at the wall (the machine's porthole, the heater's front) — az −90 stands at −x (the
//     window side) — az +90 at +x (the right wall) — el < 0: the camera looks UP (contre-plongée).
//   · The stage's key comes from −x, +y, +z: the bare BULB hangs on that side of the heater. Film with az −15 … −60.
//
// TRUE SCALE everywhere: a 200 L vertical wall-hung water heater (Ø 56 × 130 cm), a 3/4" safety group (≈ 22 cm across
// with its tap), a 16 mm drain hose, a white funnel-trap on a Ø 32 PVC drain. Nothing displays a size.
// THE STORY IS A RECONSTITUTION (the night, 03:04 → 03:12, the pressure read 4 → 7 bars): `sources` says so.

export const DEG = Math.PI / 180;

/* ── the room: 069's (buildBuanderie). Copied cotes, for framing only — the set reads its own plan. ── */
export const ROOM = { x0: -170, x1: 130, z1: 260, h: 250 };
export const MACHINE = { x0: -30, x1: 30, y0: 0, y1: 85, z0: 12, z1: 69 }; // the washing machine (stays: a real laundry)
export const WINDOW = { centre: [-170, 150, 110], w: 70, h: 90 }; // night outside: 069's `sun` is held at 0

/* ── the water heater (ballon.js) — 200 L, vertical, hung on the back wall right of the machine ── */
export const BALLON = {
  axis: [80, 31], //      x, z of its vertical axis (its back 3 cm off the wall)
  r: 28, //               outer radius (Ø 56)
  y0: 78, y1: 208, //     the enamelled steel shell, bottom and top domes included (130 cm)
  cover: [70, 90], //     the bottom cover (plastic, under it the element's flange and the thermostat)
  straps: [118, 190], //  the two wall brackets
  inner: 26.5, //         the tank's inner radius (the insulation between, seen in the X-ray)
  cold: [88, 78], //      x, y where the COLD inlet leaves the bottom dome (blue ring) — the group hangs under it
  hot: [72, 78], //       x, y where the HOT outlet leaves it (red ring)
  dip: 92, //             the cold dip tube stops at this y (its deflector): cold water enters LOW
  draw: 200, //           the hot draw tube rises to this y: hot water is drawn HIGH
  element: { from: 84, to: 128, r: 1.6 }, // the immersion element (steatite sheath), vertical, at x 80 z 31
  thermo: { at: [84.5, 84, 31], len: 30 }, // the thermostat's rod beside it
  anode: { at: [75.5, 84, 31], len: 62 },
};
/** The dielectric union between the group's riser and the cold inlet. */
export const UNION = { x: 88, z: 31, y0: 67, y1: 74, r: 2.2 };

/** The pipes (ballon.js), copper 16/18, soldered elbows r 2.5. */
export const COLD = [[58, 0, 3], [58, 60, 3], [58, 60, 31], [77, 60, 31]]; // the network, up from the slab → the group's inlet
export const HOT = [[72, 78, 31], [72, 70, 31], [48, 70, 31], [48, 70, 3], [48, 250, 3]]; // → the house's taps upstairs
/** « le ballon est fermé » : the taps upstairs are shut — a signal cross on the hot riser (`shut`). */
export const SHUT = { at: [48, 185, 3] };

/** The bare bulb (ballon.js): the light that has a place. A cord from the ceiling, an incandescent bulb, warm. */
export const BULB = { at: [28, 224, 100], cord: 250, power: 1 };

/** The principle's props (ballon.js). The 3 L bottle on the machine's top, next to the tank; the piston in the top dome. */
export const BOTTLE = { at: [14, 85, 40], r: 6.5, h: 30 }; // 3 L of water when full
export const PISTON = { y: 196, r: 22 }; // « ne se laisse pas écraser »: it comes down 1.5 cm on the water and stops dead

/* ── the system (model.js) — the safety group, in ITS OWN frame: origin = the middle of the tee, x = the water's path
 *    (network −x → +x), y up, z toward the camera. In the scene it stands at GROUP.at, unrotated. ── */
export const GROUP = {
  at: [88, 60, 31], // the tee's centre in the room: its riser goes straight up into the union, the cold inlet
  inlet: -11, //       x of the inlet thread (3/4" male): the network's copper ends here (COLD's last point, x 77)
  robinet: { x: -7, r: 2.1, handle: [-7, 0, 3.2] }, // the stop valve, quarter turn, its butterfly handle toward +z
  clapet: { x: -3, r: 1.3, len: 3.5 }, //  the non-return valve cartridge, in the inlet bore
  riser: { x: 0, r: 1.8, y1: 7 }, //       up to the union (→ the tank)
  soupape: { x: 5, seat: 1.5, r: 0.9, spring: [2.5, 8], cap: [2, 9.5], capR: 2 }, // seat faces UP, the spring over it
  manette: { hinge: [3, 10, 0], len: 6.5 }, // the lever on the cap: lifted, it raises the valve off its seat by hand
  nozzle: { x: 5, y: [-2, -6], r: 0.9 }, // the discharge, straight down under the valve
};
/** The drain (model.js): the hose from the nozzle, its end, the air gap, the funnel-trap. Positions in the GROUP frame. */
export const HOSE = { r: 0.8, end: [8, -33, 4], bench: [5, -9, 0] }; // scene: ≈ 28 cm down to the funnel · bench: a stub
export const FUNNEL = { top: [8, -38.5, 4], r: 3.5, trap: 9, bench: [5, -12.5, 0] }; // a 5.5 cm air gap under the hose end: the drop is SEEN falling
/** The PVC drain (ballon.js) from the trap's foot into the wall, in ROOM coordinates. */
export const DRAIN = { from: [96, 12, 35], to: [96, 12, 0], r: 1.6 };

/** World points the acts and the labels aim at (room coordinates). */
export const AT = {
  drop: [96, 27, 35], //     the hose's end: where the drop swells
  funnel: [96, 21.5, 35],
  group: [93, 63, 31], //    the group, its soupape side
  tank: [80, 143, 31], //    the tank's middle
  element: [80, 106, 31],
  bulb: BULB.at,
};

/* ── the bench: the group alone on its pool of light (makeBench). The funnel stands on the bench's floor. ── */
export const BENCH = { at: [0, 0, 0], size: 12, lift: 19.5 };
/** benchCut's origin: the scene point that lands on the bench's — the cut matches on the group. */
export const BENCHCUT_ORIGIN = [GROUP.at[0] - BENCH.at[0], GROUP.at[1] - BENCH.at[1] - BENCH.lift, GROUP.at[2] - BENCH.at[2]];

/* ── the numbers the story says ── */
export const TARAGE = 7; //  bars: the valve's set pressure (Watts, via recherche; « sept bars »)
export const LITRES = { tank: 200, extra: 3 }; // « deux cents litres chauffés : environ trois litres de plus » (calcul, [O])
