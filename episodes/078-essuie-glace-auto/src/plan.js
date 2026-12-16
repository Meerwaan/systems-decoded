// DOSSIER 078 — L'essuie-glace automatique : WHERE EVERYTHING STANDS. No import: lavage.js, voiture.js, capteur.js,
// world.js and the acts read it.
//
// Centimetres, Y up, TRUE SCALE (no maquette): a five-door compact (067's hero car, imported as is: its frame is ours)
// parked in a rollover car-wash bay; the gantry rolls over it from the nose to the tail. Origin: on the floor, on the
// car's centreline, at the car's middle (067's frame: CAR.nose −235, CAR.tail +235).
//   +x  the car's right: the passenger side             −x  the driver's side (left-hand drive: the wheel at x −38)
//   −z  forward: the nose, the windscreen, THE BAY'S OPEN EXIT and the daylight beyond it          +z  rearward
// Camera (kit/lib/stage.js l. 381): position = target + d·(sin az·cos el, sin el, cos az·cos el)
//   az 0 the camera behind the target (+z), looking forward (−z: the brush, the exit's daylight — THE CONTRE-JOUR)
//   az ±180 in front (−z), looking rearward at the car's face · az −90 on the −x side (the driver's side), looking at +x:
//   the car's PROFILE with its nose on the LEFT of the frame (right of the screen = forward × up = +z) · el < 0: from below.
//   Checked on the stubs' planche (docs/journal/078-architecte.md).
// LIGHT: the kit's key comes from −x, +y, +z. THE REAL LIGHT is the daylight at the exit (−z): a low sun ahead-right outside
//   the open door (SUN), streaming into the bay through the spray (the 064's contre-jour when we look forward), and the
//   bay's own tube lights (white, along the walls and on the gantry) — light sources that have a place, never a colour.
//
// THE STORY'S CLOCK (`clock`, world.js; the header) is in seconds before the jets reach the windscreen (0 on « Zéro »).
// The gantry's position follows it (gantryZ): it is never a number of its own, so the brush is always where the clock says.

export const DEG = Math.PI / 180;
/** ≈ the size of what the light stands around: the stage's softbox and shadow scale (world.js, main.js). */
export const SIZE = 30;

/* ═══════════════════════════ THE CAR (067's plan.js, copied: its file keeps its own) ═══════════════════════════ */
export const CAR = { nose: -235, tail: 235, half: 92, roof: 146, belt: 96, floor: 31, front: -145, rear: 143, wheel: 34, track: 80 };
/** 067's driver (you at the wheel: hands on the rim) and its steering wheel's centre (067 voiture.js WHEEL_C). */
export const DRIVER = { seat: [-38, 50, 20], head: [-38, 118, 18], wheel: [-38, 90, -28], wheelR: 18.5, tilt: -25 };
/** 067's dashboard top (a 166 × 26 × 30 box centred at y 84, z −92: its top at y 97). */
export const DASH = { top: 97, z: [-107, -77], half: 83 };
/** The car's top line on its centreline [z, y], nose → tail (from 067's loft: CHECKED by voiture.js on the real skin;
 *  a wrong point goes under « À changer ailleurs »). The top brush rides on it (lavage.js: profileY). */
export const PROFILE = [[-245, 30], [-235, 40], [-231, 62.5], [-222, 72.4], [-180, 83.5], [-140, 89.6], [-112, 96.5], [-100, 104], [-76, 118.5], [-40, 139.5], [-20, 144.2], [10, 146], [60, 145], [110, 142.5], [150, 138.5], [180, 133.5], [208, 124.5], [224, 107], [231.5, 95], [234.7, 70], [245, 40]];
export function profileY(z) {
  if (z <= PROFILE[0][0] || z >= PROFILE[PROFILE.length - 1][0]) return 0;
  for (let i = 1; i < PROFILE.length; i++) {
    const [z1, y1] = PROFILE[i];
    if (z <= z1) { const [z0, y0] = PROFILE[i - 1]; return y0 + ((z - z0) / (z1 - z0)) * (y1 - y0); }
  }
  return 0;
}

/* ═══════════════════════════ THE WINDSCREEN ═══════════════════════════ */
/** On the centreline, 067's SCREEN: from its base (over the cowl) to its top (the roof's front edge). Raked ≈ 29° off flat. */
export const SCREEN = { bottom: [0, 100, -112], top: [0, 140, -40] };
const SL = Math.hypot(SCREEN.top[1] - SCREEN.bottom[1], SCREEN.top[2] - SCREEN.bottom[2]); // 82.4 cm along the glass
/** Unit vectors of the glass on the centreline: U up the glass (toward the roof), N its OUTWARD normal (up and forward). */
export const U = [0, (SCREEN.top[1] - SCREEN.bottom[1]) / SL, (SCREEN.top[2] - SCREEN.bottom[2]) / SL]; // [0, 0.486, 0.874]
export const N = [0, U[2], -U[1]]; //                                                                    [0, 0.874, −0.486]
/** The glass's rake about x (radians): a group rotated by it maps its local +y to N and its local +z to U. */
export const RAKE = -Math.atan2(SCREEN.top[1] - SCREEN.bottom[1], SCREEN.top[2] - SCREEN.bottom[2]); // −29.05°
/** A point of the glass's INNER face on the centreline, s = 0 the base … 1 the top. */
export const glassAt = (s) => [0, SCREEN.bottom[1] + s * (SCREEN.top[1] - SCREEN.bottom[1]), SCREEN.bottom[2] + s * (SCREEN.top[2] - SCREEN.bottom[2])];
/** Laminated glass: two plies and the interlayer between. Seen only in the section (capteur.js `coupe`); no figure shown. */
export const GLASS = { t: 0.5, ply: 0.21, pvb: 0.08 };

/* ═══════════════════════════ THE SENSOR (capteur.js) ═══════════════════════════ */
// capteur.js works in ITS frame: origin on the glass's inner face at SENSOR.at; local +x = the car's +x, local +y = N (out
// through the glass: y 0 the inner face, y GLASS.t the outer face, the rain), local +z = U (up the glass). world.js parents
// its group to the car's body at SENSOR.at, rotated by RAKE about x. Everything of the sensor stacks toward −y (the cabin).
export const SENSOR = {
  s: 0.8, //                 where on the glass (glassAt): just under the mirror's foot
  at: [0, 132, -54.4], //    = glassAt(0.8)
  size: [3.5, 6], //         its footprint on the glass [across x, along U] (L'Argus 1999: 6 × 3.5 cm)
  // the stack, from the glass into the cabin (local y, cm): what « on l'ouvre » takes apart, outside → heart
  gel: [0, -0.1], //         the optical adhesive pad, ≈ 1 mm (Valeo US6526820: ≈ 1 mm) — « colle optique »
  optic: [-0.1, -0.75], //   the prism / lens block (clear) that bends the light into the glass at 45°
  pcb: [-0.95, -1.11], //    the board: the IR diodes and THE PHOTODIODE on its glass side (the heart)
  cover: [-0.75, -2.2], //   the black housing over it all (its rim glued round the gel)
  led: [[-0.45, -0.95, -2.3], [0.45, -0.95, -2.3]], // two IR emitters side by side (a type: « des diodes »; never a count said)
  photo: [0, -0.95, 2.3], // THE PHOTODIODE, at the other end
};
/** « On l'ouvre » (capteur.js): each part lifts off along −y (into the cabin, toward the camera), the OUTSIDE first. lift in
 *  cm at explode 1, delay and span as fractions of explode (a cascade: 0.09 apart, power3.out in the act). */
export const EXPLODE = {
  cover: { lift: 8.0, delay: 0.0, span: 0.55 },
  pcb: { lift: 5.4, delay: 0.09, span: 0.55 },
  optic: { lift: 3.0, delay: 0.18, span: 0.55 },
  gel: { lift: 1.3, delay: 0.27, span: 0.55 },
};
/** The IR beam in the sensor's frame [x, y, z]: out of an emitter, bent by the optic into the glass at 45°, four bounces
 *  on the OUTER face (y GLASS.t) and three on the inner one, back down through the optic to the photodiode. The zigzag
 *  advances 2·t·tan 45° = 1 cm a bounce. (Reconstituted: the brevets give 30–60°, ≈ 45° preferred — US5414257.) */
export const BEAM = [
  [0, -0.95, -2.3], [0, 0, -2.0], [0, 0.5, -1.5], [0, 0, -1.0], [0, 0.5, -0.5], [0, 0, 0],
  [0, 0.5, 0.5], [0, 0, 1.0], [0, 0.5, 1.5], [0, 0, 2.0], [0, -0.95, 2.3],
];
/** The first outer bounce: where the 45° arc stands and where THE drop lands (principe). */
export const BOUNCE = [0, 0.5, -1.5];
export const DROP = { at: [0, 0.5, -1.5], r: 0.32 };
/** The section (`coupe`): the windscreen cut by the plane x = 0 (the beam's), a window of glass round the sensor. */
export const COUPE = { x: 0, z: [-5, 5], ext: 6 };

/** The interior mirror: its foot glued to the glass above the sensor, its head hanging in front of it (from the driver's
 *  eye the sensor is hidden behind the head: « derrière ton rétroviseur »). */
export const MIRROR = { foot: [0, 137.2, -45.0], head: [0, 124.5, -35.5], size: [25, 7, 3] };
/** The wiper ECU (« le calculateur ») under the dashboard, right of the console; the wiper motor in the cowl (under the
 *  scuttle panel, ahead of the bulkhead). The wire runs sensor → down the glass's foot → ECU → motor (capteur.js). */
export const ECU = { pos: [28, 72, -86], size: [14, 4, 10] };
export const WIRE = [[0, 130.5, -53.5], [0, 117, -46], [10, 100, -70], [28, 74, -86], [30, 86, -104], [30, 88, -116]];

/* ═══════════════════════════ THE WIPERS (voiture.js) ═══════════════════════════ */
// Tandem (a left-hand-drive compact): both pivots on the cowl, both arms parked pointing −x along the glass's base, both
// sweep UP toward the driver's A-pillar. Angles in the glass's plane about N, 0 = parked. The pivots' exact points come
// from 067's skin (voiture.js raycasts; a difference > 1 cm goes under « À changer ailleurs »).
export const WIPER = {
  motor: [30, 88, -116], //  the motor and its crank, in the cowl
  pivots: [[8, 100.2, -105.6], [68, 99.4, -106.2]], // driver's blade, passenger's blade
  arm: [48, 40], //          arm lengths (pivot → blade's middle)
  blade: [60, 45], //        blade lengths
  sweep: [64, 70], //        degrees, parked → top of the stroke
};
/** The wipers' angle (degrees) for a phase `wipe` in cycles: each integer = parked, each half = the top of the stroke. */
export const wipeAngle = (wipe, i) => WIPER.sweep[i] * 0.5 * (1 - Math.cos(2 * Math.PI * wipe));
/** The stalk on the column's right (European cars): rotary ring OFF · AUTO (and the speeds past it, not used). */
export const STALK = { base: [-22, 86, -36], len: 16, notches: { off: 0, auto: 1 } };

/* ═══════════════════════════ THE WASH BAY (lavage.js) ═══════════════════════════ */
/** The bay: a box open at the front (the exit, daylight) and closed at the back by a roller door. */
export const BAY = {
  x: [-260, 260], y: 470, z: [-760, 640],
  exit: { w: 340, h: 400, z: -760 }, // the open door ahead: the forecourt and the low sun beyond
  rails: [-190, 190], //              the gantry's rails on the floor (x)
  drain: { w: 24, z: [-700, 600] }, //   the grated drain along the centreline
  tubes: [[-255, 430], [255, 430], [-255, 250], [255, 250]], // [x, y] the tube-light rows along the walls, end to end
};
/** The gantry: two columns on the rails, a beam over them; THE TOP BRUSH (signal: the threat) rides on the car's top line;
 *  two side brushes on the flanks; the jet arch on its leading side (+z: it rolls rearward). */
export const GANTRY = {
  columns: { x: 190, w: 34, d: 46 }, beam: { y: 360, h: 44 },
  top: { r: 52, len: 214, squash: 6 }, //    radius (strips out), length along x, how far it presses into the car
  side: { r: 46, h: 205, gap: 4 }, //         vertical brushes, their strips 4 cm off the flank
  jets: { dz: 58, n: 14 }, //                 the jet arch 58 cm ahead of the brush axis (toward +z), its nozzles
  speed: 20, //                               cm/s of story time (reconstituted: « l'image reconstitue »)
  z0: -126, //                                the brush's axis at clock 0: the jets over the windscreen's middle
  rps: 1.6, //                                the brushes' turns per second at `spin` 1
};
/** The top brush's axis z for a story clock (s): at −6 it touches the nose, at 0 the jets are over the windscreen. */
export const gantryZ = (clock) => GANTRY.z0 + GANTRY.speed * clock;
/** The low sun outside the exit, ahead and a little right (unit vector toward it). */
export const SUN = { dir: [0.24, 0.14, -0.96] };
/** How far the car rolls out (like): `exit` cm toward −z (its nose leaves the bay past exit 525). */
export const EXIT = { out: 900 };
