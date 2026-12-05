// DOSSIER 063 — Distributeur de billets : the plan of the set. Centimetres, y up, the FORECOURT is y = 0. No import
// here: station.js, facade.js, cassette.js and world.js all read it — it is what lets them be built at the same time.
//
// THE PLACE (a reconstitution, `sources` says so): a petrol station at night on the edge of a small town, its shop,
// and in the shop's front wall a cash machine (« un distributeur », through the wall). Not « the » machine of Houssen:
// a type. No brand, no bank's name, no logo anywhere. The attack is shown by its RESULT only (the front bursting, the
// smoke): no gesture, no tool, no gas, no person.
//
// THE AXES. The shop's front wall is the plane z = 0, its outer face looks toward +z (the forecourt, the pumps, the
// road beyond). The cash machine's front (« la façade ») is on that face, centred on x = 0. Behind it, INSIDE the
// shop (z < 0), the safe (« le coffre ») and its four cassettes. The road runs along x, far on +z.
//
// THE AZIMUTH (kit/lib/stage.js l. 381, checked: camera = t + d·(sin az · cos el, sin el, cos az · cos el)):
//   az 0     the camera on the +z side of its target, looking toward −z: the façade seen square (never for a mechanism)
//   az −90   the camera on the −x side, looking toward +x (along the shop's front)
//   az −35   from the forecourt and a little to the left: the façade three-quarter, lit by the key light (−x, +y, +z)
//   az 180   from inside the shop, looking out through the wall (the safe's back, the cassettes' back ends)
//
// THE SCALE. Everything true scale (the machine, the safe, a cassette, a note). One maquette only: the SECTION of a
// note (principe, « elle ne part pas sans abîmer le papier ») is drawn magnified — no thickness is ever shown.

/* ─────────────── the station (station.js, X-ray) ─────────────── */
/** The shop: a low box, flat roof, glazed front on both sides of the cash machine. Front wall z −30 → 0. */
export const SHOP = { x0: -800, x1: 600, z0: -1000, z1: 0, h: 380, wall: 30 };
/** The canopy over the pumps, in front of the shop; two islands of two pumps each (glass, ink). */
export const CANOPY = { x0: -700, x1: 700, z0: 700, z1: 1500, h: 520, deck: 60 };
export const ISLANDS = [[-300, 1100], [300, 1100]]; // [x, z] of each island's centre; an island is 400 × 120, pumps 180 high
/** The road along x, beyond the forecourt; street lamps on its near side every 25 m. */
export const ROAD = { z0: 2000, z1: 2700, x0: -12000, x1: 12000, lampEvery: 2500, lampH: 900 };
/** The pavement (« le trottoir ») in front of the shop: 300 deep, a kerb 14 high at its edge. The hook's camera stands on it. */
export const WALK = { z0: 0, z1: 300, kerb: 14 };
/** The shop's counter (« la caisse ») inside, left of the cash machine: top at y 100; the till on it. */
export const COUNTER = { x0: -560, x1: -200, z0: -470, z1: -360, h: 100 };
export const TILL = [-300, 100, -420]; //   the till's foot on the counter
/** Where a note lies on the counter (the change, the stained note) and where your open palm is (its centre). */
export const CHANGE = [-400, 100.4, -400]; // the centre of the little spread of notes on the counter top
export const PALM = [-460, 112, -330]; //      your open palm, just over the counter's front edge, facing up
export const CASHIER = [-380, 112, -470]; //   the cashier's hand (the like: change passing hand to hand)

/* ─────────────── the cash machine (facade.js) ─────────────── */
/** The façade (fascia), proud of the wall: 76 wide, y 40 → 190, 12 deep; the hood over it. Its parts, by height. */
export const FASCIA = { w: 76, y0: 40, y1: 190, depth: 12, hood: 18, screenY: 150, keypadY: 112, cardY: 128, cashY: 98 };
/** The safe, inside the shop behind the fascia and WIDER than it (seen through the glass wall on each side of the fascia):
 *  x −55 → 55, y 0 → 106, z −30 → −110 (walls 6 thick, its door at the back, −z). */
export const SAFE = { x0: -55, x1: 55, y0: 0, y1: 106, z0: -110, z1: -30, wall: 6 };
/** The four cassettes in the safe, top to bottom: the CENTRE of each (cassette frame origin). Slot 0 is the hero. */
export const SLOTS = [[0, 90, -70], [0, 68, -70], [0, 46, -70], [0, 24, -70]];

/* ─────────────── the cassette (cassette.js, the system, solid) ─────────────── */
// Cassette frame: origin at its centre; its long axis is z (+z the dispensing end, toward the fascia; −z the back,
// where the control box and the ink reservoir sit); the notes stand upright in x-y planes, stacked along z.
export const CASSETTE = { w: 20, h: 16, l: 44, shell: 0.8 };
export const STACK = { z0: -13, z1: 19, count: 48 }; //  the bundle (« la liasse »): from z0 to z1, `count` notes drawn
export const NOTE = { w: 14, h: 7.4, t: 0.1 }; //         a note standing in the cassette (a 20 € is 13.3 × 7.2 cm)
export const CTRL = { at: [0, -2, -18.5], size: [16, 11, 5] }; //   the control box (« le boîtier »), at the back
export const TANK = { at: [0, 5.2, -14], r: 2.4, l: 14 }; //         the ink reservoir (« le cœur »), across the top-back
/** On the bench: the cassette's BOTTOM centre on the origin, and the hero note (principe) standing beside it. */
export const BENCHAT = [0, CASSETTE.h / 2, 0]; //   the cassette's centre on the bench
export const NOTEAT = [34, 9, 18]; //                the hero note's centre on the bench (it faces +z, a little toward −x)
/** Where the cassette stands in the station, as the bench sees it (benchCut `origin`): the hero's bottom centre. */
export const HOME = [SLOTS[0][0], SLOTS[0][1] - CASSETTE.h / 2, SLOTS[0][2]];
/** ≈ the radius of what stands on the bench (the cassette, exploded): sizes the bench, its light and shadows. */
export const SYSTEM = { size: 30, centre: [0, 9, 0] };

/* ─────────────── the facts the image carries (docs/faits/063-*.md) ─────────────── */
export const FACTS = {
  vault: 100000, // « jusqu'à cent mille euros » in a machine — franceinfo, 02/07/2026
  cover: 20, //     « au moins 20 % de chaque billet » marked — Enderi 2014, relaying OCP (a maker's norm)
  // no delay, no detection threshold, no ink colour is sourced: none is shown (the ink is drawn veille, the system's colour)
};
