// DOSSIER L08 — La lentille de contact : the numbers every set reads, in centimetres of the WORLD — NO import, so that the
// three sets (lentille.js, oeil.js, machines.js) are built at the same time against it.
//
// THE SCALE — the film is a MAQUETTE at ×10: 1 cm of the world = 1 mm of the real thing. The lens is 14 cm across, the
// eye 24 cm, a mould 25 cm, the injection press 30 m long. NO size is ever displayed on a set (the voice gives the true
// ones: « environ 14 millimètres », « moins d'un dixième de millimètre », « 60 microlitres »); `sources` says so. Where
// the true ratio would not read, the maquette exaggerates and says it here (the lens's thickness, the tear film, the
// amoeba, the molecules).
//
// AXES — Y up. Every place has its own origin (one place is shown at a time: world.js · SET). The stage's azimuth
// (kit/lib/stage.js): the camera stands at target + d·(sin az·cos el, sin el, cos az·cos el) — az 0 looks at the +z
// flank (the camera on +z), az −90 looks at the −x face (the camera on −x), az +90 at the +x face. The key light comes
// from −x, +y, +z: most shots sit between az −20 and −70. CHECKED on the stand-ins' board (journal of the architect).
//
// THREE COLOURS in this film: veille = what keeps the eye alive and what makes the lens (the oxygen that reaches the
// cornea, the UV light that wakes the molecules and the net it weaves, the bright ring of a lens that passes);
// signal = the threat (a bubble, the OXYGEN AT THE MOULD — the same molecule, the enemy there —, the vessels that grow
// into a starving cornea, the amoeba, a defect, a pierced blister); ink = the structure. Nothing else.

/** The places (S.set), one shown at a time. */
export const SET = { OEIL: 0, BANC: 1, USINE: 2 };
/** What stands on the bench (S.item), one at a time. */
export const ITEM = { LENS: 0, FILET: 1, GEL: 2, TORN: 3, MERKUR: 4, TRIO: 5, DOCS: 6 };
/** Which lens (S.kind): today's soft lens, the blown glass shell of 1888, the PMMA lens of 1949, a 1957 lens with a
 *  torn edge, the Prague gel disc of the 1950s. */
export const KIND = { SOFT: 0, GLASS: 1, PMMA: 2, TORN: 3, GEL: 4 };

/* ───────────────────────────── OEIL — your left eye, X-ray, its origin at the centre of the globe ───────────────────────────── */

/** The eye looks toward −x; up is +y; the nose is on the −z side, the temple on +z (the camera on −x/+z sees the eye
 *  from the front and the temple side: nothing of the face in the way). The section (S.cut 1) is the plane z = 0: the
 *  +z half is gone, the cut face looks at +z (az 0 sees it square on, lit by the key). Real values in mm = world cm. */
export const EYE = {
  r: 12, //                       the globe (24 mm)
  cornea: {
    R: 7.8, //                    radius of curvature of its front
    half: 5.85, //                half its width (11.7 mm)
    apex: [-13.12, 0, 0], //      the top of the dome (on the axis)
    limbus: -10.48, //            x of the ring where the cornea meets the white (the vessels stop there)
    thick: 0.55, //               at the centre (0.55 mm); 0.65 at the edge
    edge: 0.65,
  },
  iris: { x: -10.1, r: 6.0, pupil: 1.8 },
  tear: 0.12, //                  the tear film DRAWN 0.12 cm (true 3 to 7 µm: exaggerated ×200 so the oxygen can be seen dissolving in it)
  lid: { r: 12.9, thick: 0.4, upOpen: 4.6, lowOpen: -5.2, upShut: -3.4 }, // y of the lid margins in front of the cornea; upShut: the upper lid closed
  fornix: { up: 10, down: 8 }, // how far behind the limbus the conjunctiva folds back to line the lid (the closed cul-de-sac)
  vessels: 24, //                 the loops of vessels around the limbus (they never cross it on a healthy eye)
};
/** Your face around the eye, glass (a head ×10: 2.2 m wide here). The eye's socket is at the origin. */
export const FACE = { width: 150, brow: [-6, 15, -2], cheek: [-4, -16, 0], nose: [-14, -6, -34] };
/** Your index finger, glass, coming from below-front with the lens on its tip (concave side up). */
export const FINGER = { r: 8, rest: [-60, -24, 14], near: [-24, -2, 2], dir: [0.82, 0.5, -0.28] };
/** Where the lens sits on the eye: centred on the cornea, a tear film under it (oeil.js moves its seat anchor). */
export const SEAT = { at: [-13.12 - 0.12, 0, 0], upHidden: 9.5 }; // upHidden: y of the lens's centre tucked under the upper lid (coince)
/** The tap water / the shower: drops falling from above onto the face. The amoeba, DRAWN 0.8 cm (true ≈ 15 to 30 µm: ×300). */
export const RAIN = { y: 70, spread: 60 };
export const AMOEBA = { r: 0.8 };

/* ───────────────────────────── LES LENTILLES — the system (lentille.js), solid ───────────────────────────── */

/** Today's soft lens: 14 mm across, its back curve hugs the eye, a very thin edge. The centre thickness is DRAWN 0.25 cm
 *  (true 0.08 mm: ×3, or it would be a line) — the paper sheet beside it is drawn with the same ×3 (0.3 cm). */
export const SOFT = { d: 14, bc: 8.6, fc: 8.3, ct: 0.25, edge: 0.06, dry: 0.82 }; // dry: its size dry in the mould (the bath swells it to 1)
export const GLASS1888 = { d: 20, R: 12.3, ct: 0.6 }; //   blown glass, on the whole white of the eye (≈ 2 cm)
export const PMMA1949 = { d: 9.5, bc: 7.9, ct: 0.3 }; //   plexiglas, on the cornea alone (its diameter is not said: smaller)

/* ───────────────────────────── BANC — the bench, its top at y = 0 ───────────────────────────── */

/** `size` sizes the bench (its pool, its grid); world.js scales the bench by k[item] so the light stands around the item
 *  on screen (the lens is 14 cm, the Merkur machine 4 m). */
export const BENCH = { size: 12, k: [1, 1.8, 0.9, 1.2, 20, 8, 2.4] };
export const LENS = { at: [0, 14, 0], lift: 6, ring: 4 }; //   the hero lens, dome up (+y); explode: the front face lifts by `lift`, the back face sinks by `lift`, the edge ring grows by `ring`
export const PAPER = { at: [19, 15.2, 0], w: 18, l: 12, t: 0.3 }; // a strip of paper level with the lens's centre, beside it (drawn ×3 thick, like the lens): its cut edge and the lens's cut centre side by side in VIEW.thickness (shown with named 4 only)
export const FILET = { at: [0, 18, 0], box: [32, 20, 20] }; //       the maquette of the net: a block of gel seen at the scale of its molecules (scale free)
export const GEL = { at: [0, 2, 0], d: 9, dish: 28 }; //               the Prague gel disc in a glass dish (dry: hard, a little smaller; wet: soft and clear)
export const TORN = { at: [0, 0, 0], mould: 24 }; //                   a 1957 closed mould, open, a lens with a torn edge in it
/** Wichterle's machine of Christmas 1961 (RECONSTITUTION, ×10: ≈ 40 × 25 × 30 cm in reality): a frame of Merkur strips,
 *  a bicycle dynamo for a motor, a belt, a row of spindles, each carrying a small OPEN mould. */
export const MERKUR = { at: [0, 0, 0], w: 400, d: 250, h: 300, spindles: 4, pitch: 80, mouldY: 190, mouldD: 12, dynamo: [-150, 60, 70] };
/** « Il existe trois façons » : three stations side by side along x, on the bench (k 8). */
export const TRIO = { lathe: [-120, 0, 0], spin: [0, 0, 0], mould: [120, 0, 0], y: 60 };
export const DOCS = { at: [0, 0.2, 0], page: [21, 29.7], gap: 26 }; //   two pieces of the dossier, flat (reconstitutions of US 2 976 576 and US 3 408 429)

/* ───────────────────────────── USINE — the line, ×10, along +x, the floor at y = 0 ───────────────────────────── */

/** The conveyor carries the pallets along +x at y = LINE.y (its top). EVERY pallet rides the same belt: their places are
 *  S.along + i·PALLET.pitch — S.along is the x of THE hero pallet's centre (machines.js draws the pallets, lentille.js
 *  the hero mould on it). */
export const LINE = { y: 900, from: 600, to: 18600, half: 420 };
export const PALLET = { w: 1200, d: 600, t: 30, cols: 4, rows: 2, gx: 280, gz: 280, pitch: 1500 }; // 8 moulds a pallet (2 × 4), from the patent
/** The hero mould on its pallet (front-left slot), its base on the pallet's top: world.js places lentille.js's `mould`,
 *  `scan` and `pack` there — at (S.along + slot[0], LINE.y + PALLET.t, slot[2]). */
export const HERO = { slot: [-420, 0, -140] };
/** The two half-moulds (polystyrene, from the patent: 0.8 and ≈ 0.6 mm thick). FC the front curve: a cup, concave (it
 *  gives the lens's front); BC the back curve: a dome on a stem (it gives the back). Both 24 mm across with their
 *  flange. `up`: where BC hangs before it comes down (S.close 0). The drop: 60 µl ≈ a ball of 2.4 mm. */
export const MOULD = {
  fc: { d: 24, optic: 14.5, R: 8.0, h: 8, t: 0.8 }, // optic: the width of the optical zone; R its concave radius
  bc: { d: 24, R: 8.4, h: 14, t: 0.6, up: 60 },
  drop: 2.4, //               the drop's radius (60 µl)
  ring: 9.2, //               the radius of the ring of surplus around the lens when closed
  gap: 0.25, //               the lens between the shells (as SOFT.ct)
};
/** The quartz and glass moulds that serve again (« une autre méthode ») and their mask: a short line of their own, beside
 *  the UV tunnel (z < 0). The mask is a chrome ring on the upper half that stops the UV at the lens's edge. */
export const QUARTZ = { x: 7500, y: 900, z: -2800, d: 30, mask: 7.1 }; // y: the top of its bench, where the pair stands (world.js puts lentille.js's mould there when S.quartz 1)
/** The stations (x of their centre along the line). The press is upstream, off the belt: its moulds come out at LINE.from. */
export const ST = {
  press: { x: -1800, len: 3000, h: 2200 }, //   the injection press (hopper, barrel, clamp, mould block, ejector)
  dose: { x: 3000, tip: 60 }, //                the dosing nozzle (its tip `tip` cm above the mould's flange when down)
  vac: { x: 4600, r: 380, h: 520 }, //          the vacuum bell over the pallet; BC comes down inside it
  uv: { x: 7500, len: 3000, h: 900 }, //        the tunnel of UV light (under nitrogen)
  demold: { x: 10500 }, //                      the heater on BC, the grippers that lift it (with the ring of surplus)
  bath: { x: 12500, len: 1400, depth: 300 }, // the hydration bath (pure water)
  scan: { x: 14500, cuvette: 40 }, //           the inspection camera over a cuvette of salt water, lit from the side
  pack: { x: 16500 }, //                        the blister: cup, salt water, aluminium foil sealed hot
  autoclave: { x: 20500, r: 700, len: 2400 }, // the big pressure cooker (axis along x, door toward −x)
  reject: { x: 15200, z: 900 }, //              where the rejected lenses (and the pierced blisters) are blown off the line
};
/** The clean room around the line (laminar flow), X-ray. */
export const ROOM = { from: 1800, to: 17600, h: 2600, half: 1500 };
