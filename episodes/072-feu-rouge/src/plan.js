// DOSSIER 072 — Feu rouge : where everything stands. No import: every set file reads this one.
//
// ONE FRAME for the whole film, the CROSSROADS' frame, in CENTIMETRES, Y UP, the road's top at y = 0:
//   · the origin is on the near edge of YOUR stop line, in the middle of YOUR lane
//   · your street runs along z; you drive toward −z (the junction is at −z, where you come from is +z)
//   · +x is your right (the kerb, the pavement, the traffic light's mast, the grey cabinet at the corner);
//     −x your left (the oncoming lane, the far pavement)
//   · the cross street runs along x, centred on z = JUNCTION.z
// The camera (kit/lib/stage.js): it stands at target + d·(sin az·cos el, sin el, cos az·cos el). So:
//   az 0     the camera BEHIND you (+z), looking where you drive (−z): the red head faces it
//   az 180   the camera ahead of you (−z), looking back at your car's face
//   az −90   the camera on your LEFT (−x), looking +x (the cut face of the road section, the cabinet's door)
//   az +90   the camera on your RIGHT (+x), on the pavement, looking −x
// The cars are 067's (episodes/067-freinage-urgence/src/voiture.js, imported as is, wrapped by vehicules.js): their
// own frame has its nose at −z and +x its right, exactly ours — `drive` metres puts the nose at z = 100·drive.
//
// SCALE: everything is at true scale (a crossroads is ≈ 25 m across, a car 4.7 m, the loop ≈ 2.4 m). The loop's size,
// its turns and its depth are NOT sourced (docs/faits/072-feu-rouge.md, « À ne pas dire »): drawn plausibly, never
// shown as a number, never said. `sources` says the image reconstitutes them.

/** Your street, in cross-section along x. Lanes 350 wide; kerbs 14 high; pavements 300 wide; then the façades. */
export const ROAD = {
  lane: 350, //                       your lane x −175 → +175 (its axis x = 0)
  axis: -175, //                      the road's centre line (dashed)
  right: { kerb: 175, walk: [175, 475], face: 475 }, //   your side
  left: { lane: [-525, -175], kerb: -525, walk: [-825, -525], face: -825 },
  kerbH: 14, //                       the kerb's height (the pavements' top is y = 14)
  len: [-9000, 9000], //              how far the streets run each way (z for yours, x for the cross street)
};

/** Your stop line (« la ligne d'arrêt »): white, solid, across your lane only. Its near edge is z = 0. */
export const STOPLINE = { z: [0, -50], x: [-175, 175] };

/** The crosswalk on your street, between the stop line and the junction (white bars along z, 50 wide, 50 apart). */
export const CROSSWALK = { z: [-150, -550], x: [-525, 175], bar: 50, gap: 50 };

/** The cross street: along x, 700 wide (two lanes), its near kerb at z = −650. The junction box is where they meet. */
export const JUNCTION = { z: -1000, width: 700, near: -650, far: -1350, corner: 400 }; // corner: the kerbs' radius

/** THE LOOP (« le rectangle découpé »): a rectangle sawn in your lane just before the stop line, the copper wire in its
 *  groove, the groove closed with black mastic. Plausible, not sourced: never a number on screen. */
export const LOOP = {
  x: [-90, 90], z: [40, 280], //       the rectangle (its centre [0, 0, 160])
  centre: [0, 0, 160],
  groove: 0.8, depth: 5, //            the saw cut: width and depth (cm)
  turns: 3, //                         the wire's turns in the groove (drawn, never counted aloud)
  tail: [[90, 110], [175, 110]], //    the lead's saw cut, from the rectangle's right side to the kerb (x, z)
};

/** The asphalt plug that opens on « on l'ouvre » (detection.js): the loop and a margin, cut out of carrefour.js's road
 *  (the road has a hole exactly this size). Layers from the top: the mastic in the cuts, the wearing course (enrobé)
 *  with its grooves, the base course under it. EXPLODE: how high (cm) each part rises at explode = 1, outer → heart. */
export const BLOCK = { x: [-130, 130], z: [0, 320], wear: 7, base: 18 };
export const EXPLODE = { mastic: 125, wire: 85, wear: 42, base: 0, lead: 30 }; // the cascade: mastic on top, the wire out of its groove, the course that held it

/** Under the pavement: the draw pit (chambre de tirage) at the lead's end, then the duct to the cabinet's foot. */
export const CHAMBER = { pos: [240, 14, 110], size: [50, 60, 50] }; //   lid flush with the pavement (pos = lid centre)
export const DUCT = [[240, -50, 110], [330, -50, 110], [330, -50, -470], [405, -50, -470]]; // the duct's path, 64 cm down
/** The DIG corridor: what turns to X-ray (`dig`) so the lead and the duct can be seen under the road and the pavement.
 *  Rectangles [x0, x1, z0, z1] on the road's top (carrefour.js fades these; the plug is detection.js's own). */
export const DIG = [[90, 175, 80, 140], [175, 475, -540, 160]];

/** THE GREY CABINET at the corner (« l'armoire grise du coin »): on its concrete plinth on your pavement, its door on
 *  the −x face (toward the road). pos = the plinth's foot centre on the pavement; size [x depth, height, z width]. */
export const CABINET = {
  pos: [405, 14, -470], size: [45, 160, 110], plinth: 18,
  // inside, behind the door: a card rack. The DETECTOR card is the heart; the CONTROLLER is the big board beside it.
  heart: [392, 120, -445], //          the detector card's front centre (world)
  ctrl: [392, 100, -500], //           the controller's front centre (world)
};

/** The traffic lights. Each mast: its foot on the pavement, the head's centre, the way the lenses face (yaw: 0 faces
 *  +z, i.e. toward cars coming at it from +z). HERO is yours: lenses Ø 20 (red on top), a small repeater at eye
 *  height on the same mast, for whoever is stopped at the line (the cyclist looks at it). */
export const HEAD = { w: 32, h: 95, d: 26, lens: 20, visor: 18 }; //  the housing; lens diameter; visor length
export const MASTS = [
  { id: "hero", foot: [235, 14, -60], head: [235, 300, -60], yaw: 0, repeater: [235, 135, -60] },
  { id: "facing", foot: [-585, 14, -1940], head: [-585, 300, -1940], yaw: 180 }, //   the oncoming approach (red)
  { id: "fromRight", foot: [885, 14, -1410], head: [885, 300, -1410], yaw: 90 }, //  traffic coming from +x (red)
  { id: "fromLeft", foot: [-1235, 14, -590], head: [-1235, 300, -590], yaw: -90 }, // traffic coming from −x (red)
];

/** Street lamps (LED, warm white — never orange: orange is the threat's colour). Mast 800, the lamp at the arm's end
 *  over the road edge. The first frame's key is LAMPS[0], behind-right of your car. */
export const LAMPS = [
  [445, 1400], [445, 500], [445, -1650], [-795, 950], [-795, -100], [-795, -1700], [1500, -1380], [-1900, -620],
].map(([x, z]) => ({ foot: [x, 14, z], h: 800, arm: x > 0 ? -150 : 150 }));

/** Your car (067's body: nose −235, tail +235, half-width 92, front axle 145 behind the nose's centre line). */
export const CAR = { nose: -235, tail: 235, half: 92, front: -145, rear: 143, wheel: 34, track: 80 };
/** Where the nose of a car is when its front wheels sit on the loop's far edge: drive = NOSE_ON_LOOP. */
export const NOSE_ON_LOOP = (LOOP.z[1] - (CAR.front - CAR.nose)) / 100; // 1.9 m
/** Your car's story (metres of nose before the stop line). */
export const STORY = {
  hook: 2.2, //   the first frame: the front wheels just onto the loop, rolling slowly toward the red
  wait: 3.3, //   « tu restes planté là » (scene): stopped SHORT of the rectangle — its front wheels off the loop, so nothing
  //              feels it, and its headlamps light the rectangle ahead of it (« regarde la route avant ton feu »)
  car2: 2.3, //   the car behind the cyclist, stopped: its nose 50 cm over the loop's back part
};

/** The bike (vehicules.js): a city bike, wheelbase 105, wheels r 34. `ride` = metres from the front tyre's contact
 *  to the stop line. It stops with its front tyre ON the rectangle (« pile sur le rectangle »). */
export const BIKE = { wheelbase: 105, r: 34, x: 40, stop: 0.6 };

/** The section (« en coupe »): the plane z = SECTION.z (across your lane, through the loop's middle) cuts the plug
 *  (detection.js, `cut`): the half toward the junction (z < SECTION.z) goes, the face shows the layers and the two
 *  long sides of the wire in their grooves — the field's rings turn round each. The camera looks from the junction
 *  side (az ≈ 180, a little off-axis): whatever stands over the loop (a car's nose, a bike) is in X-ray or cut. */
export const SECTION = { z: 160 };
