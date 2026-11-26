// CR05 — Air Transat 236 (Compte à rebours · 05) : the plan of the sets. Centimetres, y up. NO IMPORT here: world.js,
// avion.js, cockpit.js and piste.js all read it — it is what lets them be built at the same time.
//
// TWO PLACES (world.js SET), shown one at a time:
//   CIEL   the A330-200 at TRUE scale (58.8 m long, 60.3 m span) — the clay maquette of the 023's plane (avion.js) — and, around
//          it, its world (piste.js): a MODEL AT THE SCALE OF THE SUBJECT, as in the 023 (CLAUDE.md, the 008 case): 10.5 km of
//          altitude are drawn 300 m, 120 km of glide 800 m, the 360° turn a loop of 120 m. NO length is ever written on it.
//          `site` picks what stands under the plane: 0 THE STUDIO (the warm grid floor of the noir chaud, the world hidden: the
//          maquette on its halo — principe, the engine change, depuis) · 1 TORONTO (a plain of city lights, the runway: the takeoff)
//          · 2 THE ATLANTIC (the sea, the stars, the cloud deck; the island of Terceira and Lajes's runway ahead).
//   POSTE  the flight deck as a diorama at TRUE scale (cockpit.js), alone on the warm floor: the main panel with the two ECAM
//          screens stacked (engines and memo above, the fuel page below), the overhead fuel panel and its WING X FEED
//          pushbutton, the pedestal, two empty seats — and, on the floor in front of it, the two documents (the « bulletin »,
//          closed; the procedure page with its note).
//
// THE PLANE'S FRAME (the 023's, unchanged; kit/lib/stage.js: az 0 looks at the flank +z, az −90 at the nose, −x):
//   the plane stands still at the origin and the world comes to it (011, 013, 014, 023): the camera poses stay true all film long.
//   Its NOSE points to −x, up is +y, its LEFT side faces +z — the camera's side, where the key light falls (az −20 … −70: front-left
//   three quarters). The LEFT engine (+z, « moteur 1 ») is the second to die (06:26) and the near one; the RIGHT engine (−z,
//   « moteur 2 ») is the one that leaked (its nacelle opens), dead at 06:13, seen from the right (az 150 … −150) or across.
// ILLUSTRATIVE (never written on screen; `sources` says the image reconstitutes): where the crossfeed valve, the two tubes and
// the crack stand, the sizes of the tubes, the fuel's split between the wings, the cockpit's layout, the documents.

/* ───────────── THE PLANE (avion.js) — true scale, from the 023 ───────────── */
/** The fuselage: a tube along x, the nose at −x. Its axis is y = 0. */
export const FUSE = { len: 5880, r: 282, nose: -2900, tail: 2980, cockpit: -2550 };
/** The wings: low on the fuselage, swept back (toward +x). `y` the root's height, `x` the root's leading edge. */
export const WING = { span: 6030, root: 1050, tip: 270, sweep: 30, y: -150, x: -150, dihedral: 5 };
/** The two engines under the wings: L = +z (near, dies at 06:26), R = −z (far, leaked, dies at 06:13). */
export const ENGINES = { z: 960, x: -360, y: -335, r: 150, len: 520 };
/** The tail: fin and stabiliser, at the back (+x). */
export const TAIL = { x: 2350, fin: 880, stab: 1940 };
/** The control surfaces (unchanged from the 023; not lit in this film). */
export const SURFACES = { aileron: [2000, 2800], elevator: 900, rudder: 700 };
/** The landing gear: the mains under the wing roots (x, |z|), the nose gear forward; `h` the drop below the belly. */
export const GEAR = { main: [80, 530], nose: -2250, h: 300 };
/** The RAT's bay (the éolienne de secours): the belly, forward of the wing, camera side. */
export const BAY = { at: [-850, -268, 95] };
/** A passenger at a window (the 023's « you », kept for the habillage's seats). */
export const YOU = { at: [-1500, -40, 215] };
/** The window of t5 (« On regarde les ailes : rien ») : RIGHT side (−z), over the wing, a silhouette leaning toward it. */
export const LOOKOUT = { at: [-420, 20, -268] };
/** The cabin: 306 on board — its windows lit (`cabin`), rows from `from` to `to` (x). */
export const CABIN = { from: -2250, to: 2050, rows: 38 };
/** The doors (x of each pair, the sill's height): where the slides hang at the issue. */
export const DOORS = { x: [-2280, -1060, 360, 2060], y: -40 };

/* ───────────── THE FUEL SYSTEM (avion.js) — illustrative ─────────────
   Each wing holds ONE tank (inner and outer drawn as one), in its wing box between the spars, from `from` to `to` in |z|.
   Its fuel is a solid volume whose height follows the tonnes in it (`fuelL`, `fuelR`); full = `cap` (departure: 23.45 + 23.45).
   Each tank feeds ITS engine through a feed line along the front spar (its pumps at `pump`, in |z|), and the two feed lines
   meet in the centre wing box through the CROSSFEED line and its valve (`XFEED`), closed at rest. */
export const TANKS = { from: 330, to: 2650, front: 0.14, rear: 0.58, cap: 23.45, pump: 520 };
export const XFEED = { at: [-230, -205, 0], r: 26, line: 4 };
/** The fuel lines' radius (drawn thicker than true, read from the whole plane) and the speed of their dashes (cm/s, by `time`). */
export const LINES = { r: 7, dash: 260 };

/* ───────────── THE RIGHT NACELLE OPENED (avion.js `cowl`) — illustrative ─────────────
   Its cowl doors lifted off show the core: the casing, the COMBUSTION CHAMBER (a ring that glows while the engine runs), the
   accessory gearbox under it, and on it the two tubes of the story, side by side, touching (the 023's engine had none of it):
     the FUEL TUBE (« nouveau modèle », post-mod) — rigid, into the high-pressure fuel pump;
     the HYDRAULIC FLEXIBLE (« ancien modèle », pre-mod) — out of the hydraulic pump, a braided hose with a 90° ELBOW and its nut,
     pressed against the fuel tube: it rubs (`rub`), the tube's wall wears, an L-shaped CRACK opens (`crack`), fuel jets (`leak`).
   In the right engine's frame: the engine's axis at ENGINES (x, y, −z); `at` the point where the two tubes touch. */
export const CORE = { r: 72, chamber: [-230, 0, 0], chamberR: 64 };
export const PIPES = { at: [-300, -432, -930], fuelR: 2.2, hydR: 1.8, len: 70, elbow: [-286, -432, -948], crack: [-300, -429.8, -930], crackLen: 8 };

/* ───────────── THE RAT (avion.js `rat`) — the 023's éolienne, rebuilt in clay, illustrative sizes ───────────── */
export const RAT = { door: 226, arm: 150, prop: 55 };

/* ───────────── THE FLIGHT DECK (cockpit.js) — true scale, its own place (SET.POSTE) ─────────────
   Its own frame: the floor at y = 0, the captain's side toward +z, looking toward −x like the plane (the camera at az −20 … −70
   sees the panel from the front-left). The ECAM: two screens stacked on the centre panel (E/WD above: the two engines' gauges, the
   warning area — EMPTY: no fuel-leak alarm exists in 2001 — and the memo line where « ADV » pulses white; SD below: the fuel page,
   the two wings' fills, the crossfeed valve's symbol, the engines it feeds, FOB in kg). `w` and `h` are one screen's. */
export const DECK = { floor: 0, panel: [-70, 112, 0], w: 460, eye: [60, 118, 0] };
export const ECAM = { ewd: [-82, 128, 0], sd: [-82, 104, 0], w: 19.6, h: 19.6, bezel: 2.2 };
/** The overhead fuel panel and its WING X FEED pushbutton (« ON » lit with `xfeed`), the right wing's pump buttons (« OFF » lit). */
export const OVERHEAD = { at: [-30, 182, 0], tilt: -32, xfeed: [-34, 180, 0], pumpsR: [-34, 180, -14] };
/** The two documents, on the warm floor in front of the deck: the « bulletin » (a closed booklet) and the procedure page. */
export const DOCS = { bulletin: [60, 0.6, 70], page: [60, 0.6, 28], w: 21, h: 29.7 };

/* ───────────── THE FUEL, from the report (p. 7, 8, 56, 57, 75, 76) — tonnes, the two wings together ─────────────
   FOB at the key times (sourced); its SPLIT between the wings is illustrative (the report gives totals): left / right. */
export const FUEL = {
  depart: [23.45, 23.45], //   00:52 — 46.9 t
  leak: [17.6, 17.4], //        04:38 — the leak starts (≈ 0.5 t/h)
  adv: [7.6, 4.6], //           05:33 — 12.2 t on board, 6.65 t lost, the ADV (an imbalance ≈ 3 t)
  xfeed: [7.0, 4.0], //         05:36 — 11 t on board, the crossfeed opened
  divert: [5.4, 3.3], //        05:45 — 8.7 t on board
  flameR: [0.6, 0], //          06:13 — the right engine out (06:15: 0.6 t on board)
  flameL: [0, 0], //            06:26 — 0.0 t
  kept: [3.9, 0], //            `comment`: crossfeed kept shut, ≈ 3.85 t at Lajes in the left wing, its engine running (p. 63)
};
/** Burn and leak, t/h (the gauge #jauge): one engine ≈ 2.5 (« deux tonnes et demie », p. 57: 2.6); the leak up to ≈ 13 (p. 17, 21).
 *  The alert of `depuis`: 3.5 t of discrepancy (SB A330-28-3080, p. 89). The gauge's scale runs to `max`. */
export const BURN = { engine: 2.5, leak: 13, alert: 3.5, max: 14 };

/* ───────────── THE PART IN FAULT (world.js `culprit`; one red at a time, `fault` lights it) ───────────── */
export const CULPRIT = { none: 0, pipes: 1, xfeed: 2, bulletin: 3, note: 4, alarm: 5, tanks: 6 };

/* ───────────── THE WORLD AROUND (piste.js) — a model at the scale of the subject, from the 023 ───────────── */
/** Altitude: `alt` (TRUE metres) is drawn `depth` cm below at cruise, proportionally. */
export const ALT = { cruise: 10500, depth: 30000 };
/** The island and its runway: the threshold stands `far` cm ahead (−x) when `ahead` is 1, under the wheels at 0; the runway runs on
 *  toward −x for `len`; the island's top stands `h` above the sea. */
export const ISLAND = { far: 80000, len: 26000, w: 4500, h: 1500, r: 16000 };
/** The sea and the sky: a dome around the plane. */
export const SKY = { dome: 85000 };
/** Toronto (site 1): a plain of city lights under the takeoff, its runway's threshold `far` behind the plane at alt 0. */
export const TORONTO = { r: 60000, rwy: 9000 };
/** The 360° LEFT turn (t7, `orbit` 0 → 1): a loop of radius `r` drawn on the sea (centre to the plane's left, +z). The plane flies
 *  it, the world turns around the plane: world.js placeOf(S) gives the world's yaw and offset. */
export const LOOP = { r: 12000 };
/** Lajes's crash tenders (issue): four, around the stopped plane (x, z in the plane's frame), and their size. */
export const TRUCKS = { at: [[-3400, 1500], [-1200, 2300], [1500, 2100], [-2600, -1900]], len: 1200 };
