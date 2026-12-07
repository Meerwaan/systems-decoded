// DOSSIER 068 — Ravitaillement en vol : WHERE EVERYTHING STANDS. No import: every set, the world and the acts read it.
//
// TRUE SCALE, in centimetres, y up. The two aircraft fly together at ≈ 500 km/h: the scene is drawn in the TANKER'S
// frame (nothing moves but what moves relative to it), and the sky (ciel.js) slides the cloud deck by `flown`.
//
// THE WORLD'S FRAME (checked on stubs, .cache/planches/068/architecte/):
//   origin   the drogue's coupling (where the probe locks), the basket at rest with its 27 m of hose out
//   −x       the direction of flight (both noses point −x)          +y  up
//   +z       the LEFT of both aircraft (seen from behind, +z is on the left of the picture)
//   The camera (kit/lib/stage.js): position = target + d·(sin az·cos el, sin el, cos az·cos el).
//   az 0 looks at the LEFT flank (+z) · az −90 the FRONT (camera ahead, −x) · az 90 from BEHIND (+x) · az 180 the right
//   flank. el < 0: the camera looks up. The key light comes from −x, +y, +z: the low sun, ahead and a little to the left.
//
// The Phénix (A330 MRTT, PHENIX) flies ahead and to the RIGHT (−z): its LEFT wing pod (POD, z = 0) trails the hose
// back to the origin. The Rafale (RAFALE) comes from behind (+x) and a little below; its frame's origin is the TIP of
// its fixed probe, which stands on the RIGHT of the nose, in front of the windscreen.
// Values marked ≈ are reconstitutions for the eye (no source gives them): never displayed, never said (`sources`).

export const DEG = Math.PI / 180;

/** The flight: ≈ 500 km/h (« environ cinq cents kilomètres-heure », Petit Journal Jakarta / Outremers 360 [S]). */
export const FLIGHT = { kmh: 500, ms: 139 };

/** The low sun: the direction TOWARD it (unit), ahead (−x), ≈ 12° left of the flight path, ≈ 5° up. The halo sits on
 *  the horizon right behind the basket as the hook sees it (from behind the Rafale). Warm ink, never signal. */
export const SUN = { dir: [-0.974, 0.087, 0.208], elevation: 5, halo: 14 };

/** The cloud deck far below (a sea of stratocumulus, lit warm by the low sun from above): its tops ≈ 1.8 km under the
 *  aircraft — the altitude is never said (two sources disagree). The horizon line is the dome's (at infinity). */
export const CLOUDS = { top: -180000, depth: 40000, reach: 2500000 };

/* ── THE PHÉNIX: an Airbus A330 MRTT (A330-200 airframe), 31e EARTS, Istres. Its own frame: origin on the fuselage axis
   at the wing root's quarter chord; nose −x; its LEFT wing +z. True dimensions where known (Airbus A330-200: length
   58.82 m, span 60.3 m, height 17.39 m, fuselage Ø 5.64 m); placements ≈. ── */
export const PHENIX = {
  at: [-3625, 830, -2450], // where its frame's origin stands in the world (the left pod's hose exit lands on HOSE.exit)
  nose: -2650, // x of the radome's tip
  tail: 3232, //  x of the tail cone's end (58.82 m long)
  r: 282, //      fuselage radius (Ø 5.64 m); the belly fairing under the wing box
  wing: {
    rootLE: [-420, -170], // x, y of the root's leading edge (low wing: under the axis)
    rootChord: 1050, //  ≈
    tipChord: 260, //    ≈
    semi: 3015, //       tip at z ±3015 (span 60.3 m)
    sweep: 30, //        leading-edge sweep, degrees (≈ 30°)
    dihedral: 5.5, //    degrees
    winglet: 270, //     the A330's raked winglet, ≈ 2.7 m tall, canted out
  },
  engines: { z: 950, x: -700, length: 560, r: 150 }, // two big turbofans (Phénix: Rolls-Royce Trent 772B) under the wing, ≈ placement
  fin: { x: 2300, height: 950, chord: 820 }, //  ≈: the fin's root at x 2300 on the top of the tail, its tip ≈ 9.5 m above the axis
  stab: { x: 2700, semi: 970, chord: 400 }, //   tailplane, span ≈ 19.4 m
  boom: { from: [2400, -205, 0], to: [3520, -140, 0] }, // the central flying boom (ARBS), STOWED under the tail: never used here
  pods: { x: 1000, y: -60, z: 2450, length: 360, r: 42, exit: [1175, -80] }, // the two wing pods (left +z, right −z), ≈ 81 % of the semi-span
};

/** The HERO pod (Phénix's LEFT wing), in the WORLD: its body centre, and the hose exit at its tail (≈ Cobham/Eaton 905E). */
export const POD = {
  at: [PHENIX.at[0] + PHENIX.pods.x, PHENIX.at[1] + PHENIX.pods.y, PHENIX.at[2] + PHENIX.pods.z], // [-2625, 770, 0]
  length: PHENIX.pods.length, // ≈ 3.6 m
  r: PHENIX.pods.r, //           ≈ Ø 0.84 m
  rat: { r: 36, blades: 4 }, //  the ram-air turbine's propeller on the pod's nose (it drives the pump) ≈
  reel: { at: [40, 0, 0], r: 30, width: 46 }, // the hose drum, across the pod, relative to POD.at ≈ (the hose wraps it)
  pump: { at: [-110, -6, 0], r: 16, len: 50 }, // ≈ the fuel pump behind the turbine
  brake: { at: [40, 0, 26] }, //  ≈ the reel's brake, on the drum's left flange
  cowl: { from: -120, to: 150 }, // x span of the cowling that opens (the « on l'ouvre »), relative to POD.at
};

/** The hose: 27 m (fiche Phénix [P]), ≈ Ø 9 cm. Trailing from the pod's exit to the coupling; it sags a little (the
 *  straight line is ≈ 25.7 m): a catenary, never a rod. */
export const HOSE = { length: 2700, r: 4.5, exit: [PHENIX.at[0] + PHENIX.pods.exit[0], PHENIX.at[1] + PHENIX.pods.exit[1], 0] }; // exit [-2450, 750, 0]

/** The drogue (« le panier »), at the origin: the coupling (the receptacle and its valve) faces BACK (+x); the hose
 *  joins it from the front; the canopy — a corolla of ribs and a fabric/mesh ring — flares back around it. ≈ */
export const DROGUE = { coupling: { r: 9, len: 30 }, canopy: { r: 38, len: 75, ribs: 24 } }; // ≈ Ø 0.76 m at its rim, x 0 → +75

/* ── THE RAFALE (single seat, Armée de l'air et de l'Espace). Its own frame: origin on the TIP of the refuelling probe
   (the nozzle, where the valve is); nose −x; its LEFT +z. True overall dimensions (15.27 m long, 10.90 m span, 5.34 m
   tall); the probe's placement ≈ (photos: fixed, on the RIGHT of the nose in front of the windscreen, its tip ≈ 1 m
   short of the radome's tip). « Rétractable » is never said nor shown. ── */
export const RAFALE = {
  axis: [0, -55, 62], //      the fuselage axis passes 45 cm under and 90 cm LEFT of the probe tip (it runs along x)
  radome: -110, //            x of the radome's tip: ≈ 1.1 m AHEAD of the probe tip (the nose pushes the bow wave)
  windscreen: 170, //         x of the windscreen's foot
  seat: 330, //               x of the pilot's head (« toi »)
  probeRoot: [139, -9, 15], // where the probe leaves the fuselage's right shoulder ≈
  probe: { r: 6, nozzle: 7 }, // ≈ Ø 12 cm tube, Ø 14 cm nozzle
  length: 1527, //            radome tip → nozzles: tail at x = radome + length
  semi: 545, //               wing tip z from the axis (span 10.9 m)
  height: 534,
  canard: 360, //             ≈ x of the canards' root
  wingLE: 560, //             ≈ x where the delta's leading edge meets the fuselage
  fin: 1180, //               ≈ x of the fin's root leading edge
  tank: { from: 420, to: 1000 }, // ≈ the fuselage tanks seen in X-ray (the veille fill grows with `tank`)
};
/** Where the Rafale's frame stands in the world: probe tip at (gap·100, −below, abeam). Contact: gap 0, below 0, abeam 0. */
export const APPROACH = {
  rest: 2.5, //   m: the hook — the probe 2.5 m behind the basket
  below: 25, //   cm: from behind and a little BELOW (the best approach, brevet [S])
  dodge: [0, 20, -95], // where the bow wave pushes the basket at `dodge` 1: up a little and to the RIGHT (−z), away from the nose
  push: 1.6, //   m the probe carries the basket forward after contact (the hose goes slack until the reel takes it)
};

/** The pedestrian of the principle (« la vitesse d'un piéton »), walking beside the probe at its pace: a glass figure
 *  on a thin walkway line of its own, beside and a little below the probe (≈ 1.76 m tall, true scale). */
export const WALKER = { at: [120, -170, -160], heading: -1 };

/* ── THE NEXT FILE (the `abo` beat): a car battery, dead, and a pocket booster clamped on it. On its own little set (the
   kit's bench), shown only when `set` is SET.NEXT. Generic: no brand, no screen text. ── */
export const NEXT = {
  battery: { size: [27, 19, 17.5], terminals: [[-9, 0, 5], [9, 0, 5]] }, // ≈ a car battery; + is the first terminal
  booster: { at: [-34, 0, 16], size: [8, 17, 3.5] }, // ≈ a pocket booster, lying on the bench in front-left of the battery
  cable: { length: 60, r: 0.8 }, //  the red cable from the booster to the clamp
  size: 30, //                       the bench's size (SIZE for makeBench)
};

/** The header's second readout: the closing speed, in knots (RELATIVE to the basket: never the Rafale's speed). The
 *  good one ≈ 2 kt (brevets [S]); under 1 « trop doucement », over 3.5 « trop fort ». */
export const CLOSING = { good: 2, soft: 1, hard: 3.5 };
