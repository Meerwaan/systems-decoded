// DOSSIER 055 — La roulette du dentiste : where everything stands. NO IMPORT: the decors, world.js and the acts read it.
//
// UNITS — centimetres of the scene, Y up. TWO SCALES, and only two:
//   · THE MAQUETTE ×10 (MAQ): the handpiece and the mouth. 1 cm of the scene = 1 mm for real — a molar 11 cm wide, the
//     head of the handpiece 12 cm across, its bur 1.6 cm thick. The kit (the bench, the shadows, the grain of `finish`,
//     the near plane) frames subjects of ≈ 10 cm best: this is that scale. NO length or size is ever shown on screen;
//     `sources` says the picture is a maquette and a reconstitution.
//   · TRUE SCALE: the cabinet (the chair, you, the dentist, the pedal). The handpiece hangs in it at 1 / MAQ.
// The three sets (bench, mouth, cabinet) all stand round the origin: only one is visible at a time (world.js, `set`).
//
// AZIMUTH (checked in kit/lib/stage.js: camera = target + d·(sin az·cos el, sin el, cos az·cos el)):
//   az 0 looks from +z (at the +z flank) · az −90 from −x · az +90 from +x · az ±180 from −z. `el` < 0 looks up.
//   The key light comes from −x, +y, +z: most shots sit between az −20 and −70.

export const MAQ = 10;

/* ───────────────────────────── THE HANDPIECE (the system, full) — maquette ×10 ─────────────────────────────
 * ITS frame: origin at the bur's TIP (the point that bites), +y up the bur's axis, the neck leaves the head toward +x,
 * the handle rises from the neck's end at `handle.tilt`° above +x, the hose continues the handle. The three nozzles sit
 * on the head's lower face at `nozzles.at` degrees (measured from +x toward +z, round y), each aimed at `nozzles.aim`.
 * Real sizes (mm = cm here): FG bur 19 mm, Ø 1.6 mm shank, a Ø 1 mm diamond end; head Ø ≈ 12 mm, 13 mm high. */
export const PIECE = {
  bur: { len: 19, out: 9.5, shank: 0.8, tipR: 0.5, tipLen: 4 }, // `out`: what shows below the head's lower face
  head: { r: 6, y0: 9.5, y1: 22.5 }, // the housing: lower face at y0, top at y1
  cap: { r: 4.6, h: 1.6 }, // the push button on top (it frees the bur), from y1 to y1 + h
  rotor: { r: 3.8, h: 3, y: 16, cups: 10 }, // THE TURBINE: a light wheel, its cups (Pelton type) round its rim; centre at y
  bearings: { r: 3.1, rin: 1.2, h: 1.6, y: [12.9, 19.1] }, // two ball bearings, below and above the rotor (centres)
  chuck: { r: 1.2, y0: 10.2, y1: 21.4 }, // the friction chuck in the rotor's axis: it holds the bur's shank
  nozzles: { n: 3, r: 4.4, y: 9.5, at: [90, 210, 330], aim: [0, 2.2, 0] }, // three spray nozzles, aimed at the bur's end
  inlet: [5.6, 16, -1.2], // where the drive air reaches the rotor's cups (the housing's +x side, a little off-axis: tangential)
  neck: { y: 16, x0: 5.5, x1: 30, r0: 3.6, r1: 4.4 }, // from the head toward +x
  handle: { len: 95, r: 5.8, tilt: 20 }, // from the neck's end, rising
  hose: { r: 3.2, stub: 40 }, // continues the handle; on the bench only a stub of `stub` cm, fading into the dark
  conduits: { air: 0.9, water: 0.55, sprayAir: 0.55, exhaust: 1.2 }, // radii: drive air, spray water, spray air, exhaust
  benchLift: 16, // on the bench the bur's tip stands this high above the bench top (the exploded bur goes down)
  size: 14, // ≈ the radius of what the bench frames (head, bur, exploded parts): the bench, the light, the shadows
};
/** The handle's far end in the handpiece's frame (where the hose leaves): neck end + handle along its tilt. */
export const HANDLE_END = [
  PIECE.neck.x1 + PIECE.handle.len * Math.cos((PIECE.handle.tilt * Math.PI) / 180),
  PIECE.neck.y + PIECE.handle.len * Math.sin((PIECE.handle.tilt * Math.PI) / 180),
  0,
];

/** THE AIR, as ONE number (`air`, 0 → 1 → 2), from the pedal to the cups:
 *  0 → AIR_SPLIT  along the cabinet's tube and hose (pedal → chair → unit → hose: habillage.js);
 *  AIR_SPLIT → 1  inside the handpiece (hose → handle → neck → the inlet → the cups: model.js);
 *  1              the air flows (dashes run, the exhaust breathes);
 *  1 → 2          the pedal is let go: the air is cut at the pedal, its tail runs the same way and the trace empties. */
export const AIR_SPLIT = 0.4;

/** What the header reads: `spin` 1 = the turbine free, ≈ 400 000 rpm (W&H) ; at work ≈ half (« elle ralentit de moitié »). */
export const RPM_FREE = 400000;

/* ───────────────────────────── THE MOUTH — maquette ×10 (bouche.js) ─────────────────────────────
 * A lower RIGHT first molar and its neighbours. Origin: the hero molar's neck (cemento-enamel line) at its centre;
 * +y occlusal (up), x along the arch (−x mesial: toward the front of the mouth, where the handpiece comes from),
 * +z buccal (the cheek side: where the camera stands — there is NO cheek in the set, the camera lives there),
 * −z lingual (the tongue). Real sizes: crown 11 × 10 mm, 7.5 mm high, roots ≈ 14 mm. No distance fraise → pulpe is ever
 * said or shown as a figure (faits § 10). */
export const MOLAR = {
  crown: { w: 11, d: 10, h: 7.5 }, // mesiodistal (x) × buccolingual (z); cusp tips at y = h
  fossa: 5.6, // the floor of the occlusal grooves
  enamel: { cusp: 2.2, side: 1.2, neck: 0.2 }, // thickness: under the cusps, on the sides, at the neck
  pulp: { roof: 2.2, horn: 3.6, floor: -2.4, canal: 0.35 }, // the chamber's roof, its horns under the cusps, its floor; canals' radius
  roots: { n: 2, len: 14, x: [-3, 3], r: 1.9 }, // mesial and distal roots, down to y = −len
  contact: [1.4, 5.6, 0.6], // where the bur bites: the cavity in the distal fossa (the decay)
  biteDepth: 1.4, // `bite` 1: the cavity's depth along the bur
};
/** The neighbours in the arch (their centres on x; same neck line y = 0): a second premolar and a second molar. */
export const TEETH = [
  { x: -10, w: 7, d: 8, h: 7.8, kind: "premolar" },
  { x: 11.4, w: 10.5, d: 9.6, h: 7, kind: "molar" },
];
/** The opposite arch, mouth open (≈ 30 mm between the arches at the molars): its cusp tips at y, its necks above. */
export const UPPER = { y: 30, neck: 37.5 };
/** The gum and the bone: the gum line at y 0, the jaw down to y −depth. The tongue lies lingual (−z). */
export const GUM = { y: 0, depth: 26, tongue: { z: -14, y: 4, r: 9 } };
/** The handpiece in the mouth (world.js places it): its tip at the bite; `axis` the bur's axis (tip → head),
 *  `handle` the direction the handle leaves for (forward, −x, out of the mouth, and up). Both are re-normalised. */
export const HAND = { axis: [0.1, 1, 0.12], handle: [-1, 0.32, 0.12] };

/* ───────────────────────────── THE CABINET — TRUE scale (habillage.js) ─────────────────────────────
 * Origin: the foot of the chair's column on the floor. You lie on your back along x, your head toward −x, your face up;
 * the dentist sits on the +z side (the camera's side), his right foot on the pedal, near the floor at +z.
 * All illustrative (no size is shown): an ordinary dental chair. */
export const CAB = {
  chair: { seat: 48, x0: -110, x1: 88, w: 56 }, // the chair: from the headrest (x0) to the leg rest (x1), seat height
  patient: { head: [-92, 86, 0], mouth: [-88, 84, 5], hips: [12, 60, 0] }, // you, lying
  dentist: { stool: [-96, 0, 70], seat: 52 }, // the dentist's stool
  pedal: [-46, 0, 84], // THE PEDAL (the foot control) on the floor: its centre
  pedalSize: { r: 13, h: 6.5, tilt: 9 }, // its round plate, its height, how far the plate leans up at rest (deg)
  // the pedal's tube on the floor, to the chair's column, up to the unit (the air: 0 → AIR_SPLIT × 0.55 along it)
  tube: [[-46, 3, 72], [-30, 1, 54], [-10, 1, 30], [0, 3, 22], [0, 44, 22], [-16, 70, 40]],
  unit: [-18, 74, 42], // the delivery unit, where the handpiece's hose starts (then: AIR_SPLIT × 0.55 → AIR_SPLIT along the hose)
};
/** The handpiece in your mouth, at 1 / MAQ: its tip on your lower molar, the handle toward the dentist (+z) and up. */
export const HAND_CAB = { tip: [-88, 81.5, 5], axis: [0.12, 1, 0.1], handle: [0.25, 0.55, 1] };
