// DOSSIER 053 — Carte sans contact : where everything stands. Centimetres, Y up. No import: tram.js, carte.js,
// terminal.js and world.js all read this file, and nothing else, to know where the others are.
//
// TWO FRAMES.
//   · THE TRAM (the scene): origin on the floor at the middle of ONE module of a city tram, x along the tram
//     (+x = the way it goes), z across (+z = the side of the doors and of the quay), y up. You stand by the first
//     door, facing +x; your RIGHT is +z. The stranger stands at your right, between you and the door, facing +x too:
//     the bag hangs on his LEFT hip, pressed against your right hip.
//   · THE BENCH: the card lies flat on the origin of the pool of light, its front (the gold module) up; for the
//     principle the terminal hovers over it, face down, `gap` above it.
// AZIMUTH (kit/lib/stage.js: camera = target + d·(sin az·cos el, sin el, cos az·cos el)): az 0 looks from +z (it sees
// the +z flank: the doors, from the quay), az −90 from −x (from behind the tram, along its length), az 90 from +x
// (from the front: your face), az ±180 from −z (the window side opposite the doors).
//
// THE PAIR. The card and the terminal face each other on ONE axis: `n` is the unit vector from the card toward the
// terminal (world +z in the tram, world +y on the bench). `gap` (world.js state) is the distance in cm from the card
// to the terminal's face, along `n`: 10 at rest (« le terminal est à 10 »), 3 at zero (« trois centimètres »). The
// field lives `reach` cm out of the terminal's face (« environ quatre centimètres », Service-Public F2910): the
// ruler's limit mark. The scale is TRUE for the card, the terminal, the people and the tram; the gap is the story's.

/** ID-1 bank card (ISO/IEC 7810): 85.60 × 53.98 × 0.76 mm, corners r ≈ 3.18 mm.
 *  carte.js frame: origin at the card's centre (mid-thickness), long side along x, short along y, FRONT along +z.
 *  The module (8 gold contacts, ISO 7816-2 position, a little left of centre on the front) and, under it, the chip
 *  (the chip is IN the module, never a separate part at the card's centre — contre-vérification). The coil: a wire
 *  that runs around the card near its edge, in the inlay sheet, its two ends to the module. No number of turns is
 *  said or shown as a count (draw 3–4 turns, never labelled). */
export const CARD = {
  w: 8.56, h: 5.398, t: 0.076, r: 0.318,
  // the sheets, from back (−z) to front (+z): their thicknesses sum to t (overlays, printed cores, the inlay with the coil)
  layers: [
    { id: "back", t: 0.016 },
    { id: "coreBack", t: 0.02 },
    { id: "inlay", t: 0.004 + 0.016 }, // the coil sheet
    { id: "coreFront", t: 0.016 },
    { id: "front", t: 0.004 },
  ],
  module: { x: -2.63, y: 0.3, w: 1.3, h: 1.18, t: 0.06 }, // the gold contact plate, flush with the front
  chip: { w: 0.42, h: 0.42, t: 0.02 }, // the die, under the module's centre (inside it)
  coil: { inset: 0.32, pitch: 0.12, turns: 4, wire: 0.012 }, // around the edge, in the inlay; drawn ≥ 1.8 px whatever the scale
  // the exploded view (bench, card front up): each sheet rises along +z (world +y) by its `lift` (cm), the module higher
  explode: { back: 0, coreBack: 0.9, inlay: 2.0, coreFront: 3.2, front: 4.2, module: 5.6, chip: 4.85 },
};

/** A handheld payment terminal (generic, no brand): ≈ 7.8 × 17 × 4.6 cm.
 *  terminal.js frame: origin at the CENTRE OF ITS CONTACTLESS COIL on its face (under the screen), the face looks
 *  along +z, long side along y (the screen around the origin, the keypad below, −y), the body behind (−z). */
export const TERMINAL = {
  w: 7.8, top: 3.6, bottom: -13.4, t: 4.6, r: 0.9,
  screen: { w: 6.0, h: 4.4, y: 0 }, // the display, over the coil
  coil: { w: 5.8, h: 5.0, turns: 3 }, // the antenna loop, just under the face, around the display
  keypad: { cols: 3, rows: 4, y0: -4.6, pitch: 1.75, key: 1.35 }, // twelve keys, first row at y0, going −y
  ruler: { len: 10, side: -4.6 }, // the ruler: 0 at the face, along +z, `side` cm along x from the coil's centre (−x: toward the camera of VIEW.profile in the tram, to the left on the bench)
};

/** The pair, in the story. */
export const PAIR = { rest: 10, zero: 3, reach: 4, away: 40, rise: 2.5 }; // rise: in the tram the terminal's coil stands 2.5 cm above the card's centre (its screen peeks over the card)

/** THE TRAM: one module of a low-floor city tram, seen like an X-ray. */
export const TRAM = {
  len: 1200, w: 240, h: 235, wall: 4,
  window: { y0: 88, y1: 205 },
  doors: [{ x: -250, w: 130, h: 205 }, { x: 250, w: 130, h: 205 }], // double sliding doors on the +z wall
  poles: [[-330, -70], [-200, 2], [-170, -70], [-330, 70], [-120, 40], [0, -60], [120, 40], [330, -70], [330, 70]], // vertical grab poles [x, z]
  rail: { y: 192, z: [-80, 80] }, // the two overhead handrails along x
  seats: [[-500, -85], [-440, -85], [440, -85], [500, -85], [-500, 85], [500, 85]], // [x, z], facing ±x
  lineMap: { x: -250, y: 216, z: 116, w: 120, h: 14, stops: 7, here: 3 }, // the line map above the first door; « le prochain arrêt » is here + 1
};

/** You: standing by the first door, facing +x (your right is +z), a hand on the overhead rail. */
export const YOU = { at: [-230, 0, 20], yaw: 90 };
/** The card in your right front pocket: its centre, and the direction toward the bag (the pair's `n`). */
export const POCKET = { at: [-224, 84, 33], n: [0, 0, 1] };
/** The stranger, at your right; his bag on his left hip, pressed on your right hip. Gloved hand in the bag. */
export const STRANGER = { at: [-230, 0, 74], yaw: 90 };
export const BAG = { w: 34, h: 26, d: 13 }; // a shoulder bag, glass; the terminal stands upright in it, its face toward you
/** The other passengers: 18 standing (and two seated), each with a card in a pocket — « vingt poches, vingt cartes ». */
export const CROWD = { n: 18, seed: 53 };

/** Outside: the street streams past the windows while `run` grows; then the quay slides in on the +z side (the stop). */
export const QUAY = { z: 175, y: 0, w: 300, len: 2400 }; // the platform's edge at z 175 (outside the door wall), its top at y 30
/** The passer-by on the quay (the fall: « on ne te vole pas depuis le trottoir »), a reader raised to the window. */
export const PASSANT = { at: [-200, 0, 215], yaw: 180, reader: [-205, 115, 186] }; // reader: his hand, the reader's face toward −z (the tram)

/** The bench: the card flat on the origin (front up); the terminal, for the principle, `gap` above it, face down. */
export const BENCH = { card: [0, CARD.t / 2 + 0.02, 0] };
/** ≈ the radius of the system on the bench: sizes the bench, its light, its shadows. */
export const SYSTEM = { size: 6 };
