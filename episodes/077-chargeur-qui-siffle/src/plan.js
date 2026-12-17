// DOSSIER 077 — Le chargeur qui siffle : WHERE EVERYTHING STANDS. No import: chambre.js, chargeur.js, world.js and the acts read it.
//
// Centimetres, Y up, TRUE SCALE (a bedroom at night, the bedside lamp on low). Origin: on the floor (y 0), at the foot of the
// back wall's face (z 0), on the axis of the hero socket's post A (x 0) — THE SAME FRAME AS 075/plan.js, so that 075's socket
// (buildPrise, imported by chambre.js) lands where it should without a transform.
//   +x  toward the bedside table, the bed and the sleeper (right wall x 260)     −x  toward the window in the left wall (x −190):
//                                                                                    the street lamp outside, through the shutter
//   +z  into the room, toward the camera (no front wall)                          −z  into the back wall (the head wall of the bed)
// Camera (kit/lib/stage.js l. 381): position = target + d·(sin az·cos el, sin el, cos az·cos el)
//   az 0 looks from +z (the room) at the wall · az −90 from −x (the window side) · az +90 from +x (the bed side) · el < 0: from below.
//   The studio key comes from −x, +y, +z: az −20 … −60 sees the lit faces of the charger. From az −60 … −80, low, the bedside
//   table, its LAMP and the bed stand BEHIND the charger: that is the CONTRE-JOUR of the hook (the lamp's warm glow behind the
//   white shell). From az +60 … +90 (the pillow's side) the window and its street-lamp bands are at the back.
// The charger comes out along +z (its pins' axis): it is the axis of the exploded view too (the front shell and its pins stay in
// the socket, everything else flies toward +z, the rear shell farthest).

export const DEG = Math.PI / 180;
/** ≈ the size of what the light stands around (the charger in its socket): the stage's softbox and shadow scale. Acts raise `fs` for the room. */
export const SIZE = 8;

/** The floor: oak parquet, boards 14 wide running along x (075's idiom), a wool rug by the bed (the decorator's). */
export const FLOOR = { y: 0, board: 14, thick: 1.4, along: "x" };
/** The bedroom. No front wall (+z): the camera lives there. */
export const ROOM = { x0: -190, x1: 260, zBack: 0, zFront: 420, ceiling: 250 };
/** The back wall: painted plaster, a pale warm linen (never a flat grey: the lamp's gradient and the paint's grain carry it). */
export const WALL = { face: 0, back: -16, paint: "linen" };
/** The skirting board along the back wall: painted white MDF, rounded top edge. */
export const PLINTHE = { h: 8, t: 1.2 };
/** The window in the left wall, its roller shutter down but not shut: slits of the street lamp come through (bands on the
 *  back wall and on the floor, cold-warm sodium-white, low). STREET.dir: where that light travels (from outside, −x, high). */
export const WINDOW = { x: ROOM.x0, z: [40, 150], sill: 90, h: 130 };
export const STREET = { dir: [0.9, -0.38, -0.2], wallBands: [-60, 60, 0], floorBands: [-90, 0, 90] };

/** THE SOCKET — 075's double socket, imported as is (075/src/prise.js, its plan: post A at x 0, post B at x 7.1, axis y 20, the
 *  frame's face at z +1.0, the well's bottom at z −0.5, the two alvéoles 1.9 apart). The vacuum's plug of 075 is hidden. */
export const SOCKET = { y: 20, a: [0, 20, 0], b: [7.1, 20, 0], face: 1.0, wellBottom: -0.5, span: 1.9 };

/** THE BEDSIDE TABLE, right of the socket: an OPEN nightstand (oak top, black lacquered legs, aprons, a low shelf with two books; no drawer box: from the skirting the bed shows through). Top at 50. */
export const TABLE = { x: [14, 56], z: [2, 42], h: 50, drawer: null, shelf: 14 };
/** THE BEDSIDE LAMP on the table: a ceramic base, a fabric shade lit LOW (a dimmer: warm, ≤ 2 of emission), its pool on the
 *  wall above the table and on the table's top. It is THE light that has a place (docs/standard-064.md point 2). */
export const LAMP = { at: [42, 50, 14], h: 36, shade: { r: [7, 11], h: 16 } };
/** THE PHONE, lying screen up on the table, its long side along x, its USB-C port at the −x end (toward the socket). */
export const PHONE = { at: [28, 50.45, 30], size: [14.7, 0.8, 7.15], port: [20.65, 50.45, 30] };
/** THE BED: headboard against the back wall, a LOW bed (mattress top at 48), the duvet over it, draping to ≈ 50 at the edge (so that a camera at the skirting sees the sleeper's head above it); the pillow near the headboard. */
export const BED = { x: [62, 222], z: [0, 205], frame: 24, mattress: 48, duvet: 58, headboard: { h: 100, t: 6 }, pillow: { x: [66, 140], z: [8, 56] } };
/** THE SLEEPER, painted (never a glass mannequin): on the left half of the bed, on the side, facing the charger (−x); the head
 *  on the pillow NEAR THE EDGE, the shoulder and the body under the duvet; the hair, the ear. `wake` raises the head (« tu tends l'oreille »). */
export const SLEEPER = { head: [82, 63, 30], ear: [80, 66, 28], shoulder: [90, 57, 50],
  hand: [58.3, 31.3, 22.2], // her top arm hangs over the mattress edge, the hand limp just above the bed skirt (seen through the open nightstand in the hook)
};

/** THE CHARGER, true scale (a 20 W-class EU charger, white, no brand): a rounded body 4.5 × 4.5 × 2.8 (z 1.0 → 3.8) on a round
 *  boss Ø 3.6 that sits in the socket's well (z −0.5 → 1.0), two pins Ø 0.4 × 1.9 behind it (x ±0.95, into the alvéoles). The
 *  USB-C port in the middle of its front face (+z). Seated: `pull` 0. */
export const CHARGER = {
  axis: [0, 20], body: { w: 4.5, h: 4.5, z: [1.0, 3.8], r: 0.6 }, boss: { r: 1.8, z: [-0.5, 1.0] },
  pin: { r: 0.2, len: 1.9, dx: 0.95 }, port: [0, 20, 3.8], radius: 3.2,
};
/** `pull` (cm): how far the charger is out of its socket (the hand pulls it: « débranche-le »). 1.9 the pins leave the
 *  alvéoles, 3.4 the boss clears the frame's face, 8 out in the hand. */
export const PULL = { alveole: 1.9, face: 3.4, out: 8 };
/** Where the charger stands (its front face's centre) for a given `pull`: the hand (chambre.js) and the cable (chargeur.js) follow it. */
export const chargerAt = (pull) => [CHARGER.axis[0], CHARGER.axis[1], CHARGER.body.z[1] + Math.max(0, pull)];

/** THE CABLE (USB-C, white, Ø 0.35): from the charger's port, its overmould (2.0), down and round in a loose curve, up the
 *  table's front left corner (CABLE.corner) and over the top to the phone's port. `unplug` 1: its phone end has slipped off the
 *  table and hangs down the table's front to CABLE.hang. `cable` 0: the cable is gone (pulled out of the charger, hidden). */
export const CABLE = { r: 0.175, overmould: 2.0, low: [6, 9, 16], corner: [14, 50, 40], hang: [16, 6, 44] };

/** THE EXPLODED VIEW (`explode`), along +z (the pins' axis): the front shell and its pins stay seated in the socket; from the
 *  outside to the heart, the rear shell leaves first and farthest, then the USB-C receptacle, the transformer, the transistor,
 *  the bulk capacitor, the diode bridge, the board; THE CONTROLLER last, alone, below the board (the heart: the most lit).
 *  Offsets in cm [dx, dy, dz]; `at`: when the part leaves, in units of `explode`; each part runs power3.out over EXPLODE.run. */
// (retouche 15/12, the fan of « on l'ouvre »: THE TRANSFORMER out to the middle of the fan, nearest (it was low right, against
// the buttons' column), the bridge, the capacitor, the transistor and the controller round it; `grow`: each small part swells
// about its own centre as it leaves (an exploded view, not a parts list: none reads minuscule at 270 px); `away`: once the inside
// leaves (explode > 0.36, so act 3's 0.35 is untouched) the rear shell and the port drop on out of the frame — the fan alone.)
export const EXPLODE = {
  run: 0.36, // (passe 4: a tighter cascade, 0.06 apart — the fan is out before the cut to the bridge; act 3's 0.35 untouched)
  parts: {
    front: { off: [0, 0, 0], at: 0 },
    back: { off: [-2.05, -4.0, 7.75], at: 0, away: [0.5, -9.0, -1.0] },
    usb: { off: [-6.2, 0.15, 7.7], at: 0.1, away: [-1.0, -8.0, -2.0] },
    transformer: { off: [-2.15, 0.25, 4.95], at: 0.36, grow: 1.3 },
    transistor: { off: [1.0, 3.9, 3.2], at: 0.42, grow: 1.8 },
    capacitor: { off: [-3.85, -1.75, 3.95], at: 0.48, grow: 1.75 },
    bridge: { off: [-3.45, 3.45, 3.35], at: 0.53, grow: 2.1 },
    board: { off: [0, 0, 1.3], at: 0.57 },
    controller: { off: [-1.9, -0.6, 3.95], at: 0.62, grow: 2.5 },
  },
};
/** The drop of the rear shell and the port out of the fan (0 up to explode 0.36: act 3's ajar shell never moves). */
export const awayOf = (k) => {
  const u = Math.min(1, Math.max(0, (k - 0.36) / 0.3));
  return u * u * (3 - 2 * u);
};
/** Where part `name` stands, as a fraction of its offset, for a given `explode` (0 … 1): the cascade. */
export function explodeOf(k, name) {
  const p = EXPLODE.parts[name];
  if (!p) return 0;
  const u = Math.min(1, Math.max(0, (k - p.at) / EXPLODE.run));
  return 1 - Math.pow(1 - u, 3);
}

/** THE PACKETS (burst mode): one packet = one ring of the whine. `ring` is the whine's clock, in packets: a packet fires while
 *  frac(ring) < PACKET.on, then a pause. The acts ramp `ring` (≈ 2–3 per second in the room; one per « Un paquet » in act 3). */
export const PACKET = { on: 0.38 };
export const packetOf = (ring) => {
  const f = ring - Math.floor(ring);
  return f < PACKET.on ? 1 : 0;
};
/** The rings of the whine: born on the charger's shell at each packet, they grow to RING.reach (cm) and fade. */
export const RING = { reach: 16, keep: 3 };
