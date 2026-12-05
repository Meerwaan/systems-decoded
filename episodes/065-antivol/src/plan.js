// DOSSIER 065 — Portique antivol : where everything stands. No import: the sets (magasin.js, portique.js), world.js
// and the acts all read it. Centimetres, Y up.
//
// THE FRAME OF REFERENCE
//   origin   the middle of the passage between the two bornes, on the floor
//   −z       toward the exit: the glass doors at z = DOOR.z, the December night beyond them
//   +z       into the store: the tills, the queue, the shelves
//   −x       LEFT when you look out (camera inside, az ≈ 0): the EMITTER borne · +x RIGHT: the RECEIVER borne
// AZIMUTH (kit/lib/stage.js: camera = target + d·(sin az·cos el, sin el, cos az·cos el)), checked on a bouchon planche:
//   az 0     the camera stands at +z, in the store, looking OUT toward the door (−x on the left of the picture)
//   az −90   the camera stands at −x, beside the emitter borne, looking +x across the passage
//   az ±180  the camera stands outside the gate (by the door), looking back INTO the store, at the tills
//   The key light comes from −x, +y, +z: inside the store, behind-left of someone walking out.
//
// SCALE. Everything at its real size: the store, the bornes, the bag, the box AND the tag (45 × 10 mm). On the bench the
// tag stays 4.5 cm long (the camera comes close: stage.near = 0.012·d). Nothing displays a size: the lamelle's motion is
// exaggerated (a real 58 kHz vibration is invisible) — `sources` says so.

/* ── the gate: two bornes, the passage between them ── */
export const GATE = { pass: 120, z: 0 }; // inner face to inner face (illustrative: AM gates go up to ≈ 2.5 m, Hellopro)
/** One borne: an acrylic panel standing in the y–z plane (its faces look ±x, at the passage), on a low base. */
export const BORNE = {
  h: 152, // top of the panel
  w: 44, //  along z
  t: 6, //   along x (the panel's thickness)
  base: { h: 7, w: 52, t: 18 },
  x: GATE.pass / 2 + 3, // the panel's centre, ±x
};
export const EMIT = [-BORNE.x, 0, GATE.z]; // the left borne: the antenna that CALLS (« une antenne appelle »)
export const RECV = [BORNE.x, 0, GATE.z]; //  the right borne: the antenna that LISTENS (« l'autre écoute »)
/** The antenna inside each panel: a rectangular loop of wire (solid), seen through the acrylic. */
export const LOOP = { w: 34, y0: 16, y1: 138, wire: 0.9 };
/** The voyant along the top edge of each borne: veille at rest, signal in alarm. */
export const LED = { y: 147, len: 36 };

/* ── the store (X-ray) ── */
export const STORE = { x0: -700, x1: 700, z0: -270, z1: 1400, h: 360 };
/** The exit: two glass sliding leaves in the front wall, the night beyond. */
export const DOOR = { z: -270, w: 320, h: 230 };
export const OUTSIDE = { depth: 1600 }; // the pavement and the street, from DOOR.z toward −z
/** The light over the exit (a ceiling spot): its pool on the floor is the halo the bag passes through. */
export const EXITLIGHT = { pos: [-10, STORE.h - 20, 30], pool: 110 };
/** The tills: belts along z, the cashier on the +x side, customers queue on the +z end. */
export const COUNTER = { h: 88, w: 62, len: 260 };
export const TILLS = [
  { x: -400, z: 470 },
  { x: -190, z: 470 }, // the HERO till: the deactivation pad (chute)
  { x: 190, z: 470 },
  { x: 400, z: 470 },
];
export const HERO_TILL = 1;
/** The deactivation pad on the hero till, flush with the counter, by the scanner (« à la caisse… un champ »). */
export const PAD = { pos: [TILLS[HERO_TILL].x, COUNTER.h + 0.3, 380], w: 30, d: 22 };
/** The box on the hero till's belt (chute): `slide` 0 → 1 carries it from TILLBOX0 onto the pad. */
export const TILLBOX0 = [TILLS[HERO_TILL].x, COUNTER.h, 470];
export const CASHIER = [TILLS[HERO_TILL].x + 62, 0, 400];
/** The queue (X-ray figures): where each customer stands, and what each faces before turning to the gate. */
export const QUEUE = [
  [-400, 0, 640], [-420, 0, 720], [-190, 0, 660], [-170, 0, 745], [190, 0, 650], [210, 0, 735], [400, 0, 640], [60, 0, 820],
];
export const SHELVES = { z0: 950, z1: 1350, rows: 4, h: 180 };

/* ── the people ── */
/** You: walking out along x = YOU.x; `walk` is your distance to the gate line in cm (+ still inside, − past it). */
export const YOU = { x: 16, height: 176 };
/** The bag in your LEFT hand (the key light's side), its broad faces looking ±x, its long side along z. */
export const BAG = { w: 34, d: 17, h: 36, hand: [-24, 76], bottom: 30 }; // hand: [x offset from YOU.x, y]; bottom: y of its floor
/** The box in the bag (a gift box), standing on the bag's floor; the tag is stuck UNDER it, long side along z. */
export const BOX = { w: 9, h: 14, d: 20 };
/** The guard by the door (X-ray), and where his two steps take him (`guard` 0 → 1). */
export const GUARD = { from: [150, 0, -170], to: [82, 0, -78] };
/** Another customer crossing the gate without a sound (the like): `passer` 0 → 1 from PASSER[0] to PASSER[1]. */
export const PASSER = [[-22, 0, 160], [-22, 0, -200]];

/* ── the system: the AM tag (true size: Hellopro 45 × 10 mm; US7626502) ── */
export const TAG = { l: 4.5, w: 1.0, h: 0.18 };
/** The lamelle (resonator): amorphous metal, 38 mm long, 6 mm wide (US7626502 / Herzer); its 25 µm drawn 0.04. */
export const STRIP = { l: 3.8, w: 0.6, t: 0.04 };
/** The bias strip (« une bande aimantée, le réglage »): 32 × 7 × 0.05 mm in US7626502. */
export const BIAS = { l: 3.2, w: 0.7, t: 0.05 };
/** The exploded view (bottom to top): the bias strip stays, the lamelle rises out of its cavity, the coque rises highest. */
export const LIFT = { bias: 0, strip: 1.5, coque: 3.0 };
/** On the bench: the tag lies flat on the origin, coque up; the tuning fork stands beside it (principe). */
export const BENCHAT = [0, 0, 0];
export const FORK = { pos: [3.6, 0, -1.8], h: 9, prong: 5.4 };
export const SYSTEM = { size: 4, centre: [0, 0.4, 0] };

/** What the header shows (main.js): the lamelle's note, sourced. */
export const FACTS = { hz: 58000 }; // US7626502 [P]: resonance around 58 kHz
