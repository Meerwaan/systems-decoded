// DOSSIER 070 — L'obus de 14-18 : where everything stands. No import: model.js, champ.js, tracteur.js and world.js
// all read it. Centimetres, Y UP.
//
// CONVENTIONS (checked in kit/lib/stage.js: the camera stands at t + d·(sin az·cos el, sin el, cos az·cos el)):
//   · az 0 looks at the +z flank (the camera stands on +z) · az −90 looks at the −x side · az +90 at the +x side.
//   · el < 0: the camera is low and looks UP (the hook's contre-plongée).
//   · the studio key comes from (−30, 52, 38): −x, high, +z. The low sun of the field is painted (champ.js) on the −x
//     side, low: the scene is lit from where the sun is — the hook looks toward it (contre-jour), az ≈ 0 … +30.
//
// THE FIELD FRAME. Origin = the point of the shell's axis that sits at the surface of the unploughed land (y 0).
// The tractor drives toward −x (its nose at −x): `advance` (cm) slides tractor and plough along −x; at 0 the
// share of the rear plough body touches the shell's ogive (SHELL.hit) — the hook. Left of the tractor (driving
// toward −x) is +z: the land still to plough; right (−z) the land already turned over.
// The SITE (the démineurs' destruction, far from everything) is NOT elsewhere: `site` 1 swaps the field for a bare
// plain AT THE SAME ORIGIN (no far-plane trouble), the shell lying in a pit there.
//
// THE SHELL: a MAQUETTE of a French 75 mm high-explosive shell of the Great War (calibre 7.5 cm, the only true
// measure; lengths and the inside of the fuse are approached from the sources' descriptions: percuteur, détonateur,
// relais, sécurités — passioncompassion1418, Wikipedia « Artillery fuze »). NO dimension is ever displayed.
// The model's own frame: axis +Y, the base (culot) on the origin, the nose up.

export const DEG = Math.PI / 180;

/* ── the shell, model frame (axis +y, base at 0) ── */
export const SHELL = {
  r: 3.75, //                       calibre 75 mm
  length: 32, //                    base → tip of the fuse (≈, a maquette)
  body: { base: 0, cyl: 17, ogive: 26, mouth: 1.65 }, // cylinder 0 → 17, ogive 17 → 26 closing to the fuse seat (radius 1.65)
  band: { y: [2.6, 3.9], r: 3.92 }, // la ceinture (copper driving band), a little proud of the body
  cavity: { r: 2.85, y: [1.6, 24.2] }, // the charge (cast explosive) fills it, following the ogive inward
  relay: { r: 0.8, y: [19.6, 26.0] }, //   le relais (gaine-relais), a tube down into the charge under the fuse seat
  fuse: { y: [26, 32], r: 1.65, tip: 0.55 }, // la fusée, screwed in the nose (its body, brass)
  det: { r: 0.45, y: [26.4, 27.2] }, //    le détonateur (amorce), at the foot of the fuse
  locks: { y: [27.5, 29.2], r: 0.95 }, //  les verrous: the inertia sleeve (masselotte) and two centrifugal arms, between det and striker
  pin: { y: 30.1, len: 3.6, r: 0.18 }, //  the transport pin (goupille), across the fuse body
  striker: { y: [27.6, 31.2], r: 0.22, head: 0.6 }, // le percuteur: a needle pointing AFT (down) at the detonator, its head under the cap
  cap: { y: [31.2, 32] }, //               the fuse's nose cap
  // the travels of the mechanism (model frame, cm): what `setback`, `swing`, `strike` move
  travel: { setback: 0.7, swing: 0.75, strike: 0.6 },
};

/** The exploded view (bench, `explode` 1): each part lifted ALONG THE AXIS (+y, cm), in this order of departure —
 *  outside first, the heart last (docs/recette-actes.md « L'ouverture »). `delay` 0 → the first part leaves on « ouvre ». */
export const EXPLODE = [
  { part: "fuse", lift: 11.9, delay: 0.0 }, //   the fuse body unscrews (a quarter turn) and rises to the top
  { part: "band", lift: -2.5, delay: 0.08 }, // the driving band slips down
  { part: "charge", lift: 1, delay: 0.16 }, // the charge rises half out of the body
  { part: "relay", lift: 2.2, delay: 0.24 },
  { part: "det", lift: 2.85, delay: 0.32 },
  { part: "striker", lift: 5.65, delay: 0.4 },
  { part: "locks", lift: 3.2, delay: 0.48 }, //  the heart: last to settle, between detonator and striker
];

/* ── the bench (the same shell, alone on its pool of light) ── */
export const BENCH = {
  size: 24, //            ≈ the radius of what stands there (the exploded column ≈ 70 tall): sizes pool, light, shadows
  centre: [0, 16, 0], //   the shell's middle, standing on the bench origin
  twin: [-15, 0, -6], //   where the new twin stands for the chute (beside the hero, a little behind)
  barrel: { r: 4.4, len: 90, grooves: 24 }, // the gun tube around the shell (principe), its muzzle at y = 90 + … (model.js)
  mantel: { y: -2, w: 70, d: 22, h: 6 }, //   the stone mantel shelf under the shell (like)
  crate: { w: 14, d: 14, h: 30 }, //          the ammunition crate around the shell (repos)
};

/* ── the field ── */
/** The shell in the field: its base buried, its nose out toward +x / +z, up ≈ 25°. `yaw` is the nose's azimuth in the
 *  az convention (0 → +z, 90 → +x), `pitch` its angle from the vertical. `base` = where the model's origin goes. */
export const FIELD_SHELL = { base: [-9.4, -2.5, -5.4], yaw: 60, pitch: 65 }; // ≈ 80 % out of the soil: heaved up by the share, on a mound of torn earth
/** Where the share's point touches the ogive at `advance` 0 (≈ s 22 along the axis, on its +x side). */
export const HIT = [10, 7.6, 4];
export const TRACTOR = {
  centreZ: -20, //          the tractor straddles the shell's line: its wheels pass either side, never over it
  rearAxle: [-260, 85, -20], // at `advance` 0; the plough's rear body is ≈ 2.6 m behind it
  wheel: { rear: 85, rearW: 50, front: 55, frontW: 32 }, // radii and widths (cm)
  track: 180, wheelbase: 250, length: 430, bonnet: 160, roof: 290,
  exhaust: [-395, 300, -62], // the top of the vertical exhaust pipe (front right of the cab)
  hitch: [-205, 55, -20], //   the three-point hitch (the plough hangs there)
};
export const PLOUGH = {
  bodies: 3, //               a mounted reversible plough, three bodies, diagonal: front body rightmost (−z), rear body leftmost
  work: 24, //                working depth under the land surface
  slice: 35, //               width cut by each body
  rearShare: HIT, //          the rear body's share point at advance 0
  frame: [[-205, 55, -20], [-90, 60, -40], [25, 60, 0]], // a polyline the decor may refine (beam from hitch to rear body)
};
export const FIELD = {
  ridge: 35, //                period of the turned furrows (−z side), along x
  stubble: 12, //              stubble height on the land still to plough (+z side)
  edge: 9000, //               the hedge / tree line, ≈ 90 m away, all round, with gaps
  far: 60000, //               the far horizon (ranges of trees, a village steeple — no name, no sign)
  others: [[-420, 210], [380, -260], [-900, -480], [760, 520], [-1300, 300], [1150, -700], [-700, -1100], [1300, 700], [-1600, 900], [1700, -1200], [-300, 1100], [900, 1300], [520, 0], [300, -500]],
  //                           where the other shells lie half out of the furrows (x, z) — `others` (promesse, wide from above)
  fall: [[-700, -300], [-250, 380], [420, -520]], // where three shells of 1916 land and burst (`fall`); the fourth is ours (the hero, `sink`)
  cut: { z: 0 }, //            the soil cutaway plane (`cut`): everything at z > cut.z is removed — the shell seen IN the ground
};
/** The low sun, a direction (normalised by its users): −z, a little −x, ≈ 6° up (set on stubs: from the hook's camera,
 *  az ≈ 15, it stands just left of the shell, behind the tractor). Painted in the sky dome (ink, warm
 *  white, never a lamp brighter than the subject); the scene's warm light comes from it. The hook looks toward it. */
export const SUN = [-0.42, 0.105, -0.9];

/* ── the site (« loin de tout ») ── */
export const SITE = { pit: { r: 70, depth: 45 }, shell: { base: [-14, -40, 0], yaw: 90, pitch: 85 } }; // the shell lying in the pit, axis ≈ +x
