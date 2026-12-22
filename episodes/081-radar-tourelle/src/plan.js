// DOSSIER 081 — Le radar tourelle: where everything stands. No import. Centimetres, Y up, true scale.
//
// THE ROAD's frame (voie, voitures, tourelle — the whole story AND the autopsy): the origin on the ground, on the axis
// between the two lanes, ON THE INVISIBLE LINE (the line runs along x at z = 0).
// Both cars drive toward −z; +x is THEIR RIGHT. Your lane is the LEFT one (x −175: you overtake), his the right one (+175).
// They come from +z, where the SUN sets at the end of the road, cross the line at z = 0, then pass the mast (z −2400) on their right.
// AZIMUTH (the camera stands at t + d·(sin az·cos el, sin el, cos az·cos el)), checked on the stubs' planche:
//   az 0 = the camera at +z, BEHIND the cars, looking where they go: tails lit by the sun, the turret ahead, the dark side of the sky;
//   az 180 = in front of them, looking at the sun: the backlight, the headlamps, 080's road. The turret's back is then toward us;
//   az −90 = at −x, their LEFT flank (the nose is to the LEFT of the picture); az +90 = at +x, from the verge (the nose is to the RIGHT).
export const DEG = Math.PI / 180;

/** Two lanes, one way, limited to 90. Left: a narrow strip, the central rail, the other roadway beyond. Right: hard shoulder, grass, trees. */
export const ROAD = { lane: 350, you: -175, him: 175, left: -350, right: 350, shoulder: 470, rail: -455, other: [-1330, -560], z0: -26000, z1: 24000 };
/** Where the sun is seen, where its light comes from (080's; to normalise). */
export const SUN = [-0.045, 0.03, 1];
export const LIGHT = [-0.3, 0.27, 1];
/** The line: drawn by light only (never by paint), on the ground across the two lanes. */
export const LINE = { z: 0, x0: -350, x1: 350, w: 9 };

/** THE CARS: 067's body (car frame: origin at its centre on the ground, nose −z). `you` / `him` = metres of the FRONT AXLE before the line. */
export const CAR = { nose: -235, tail: 235, half: 92, roof: 146, front: -145, rear: 143, wheel: 34 };
export const axleZ = (m) => 100 * m; //    z of the front axle
export const driveOf = (m) => m - 0.9; //  067's `drive` (its nose, metres before the line)
export const PLATE = { front: [0, 34, -236], rear: [0, 74, 236], w: 52, h: 11, text: "AB-081-CD" }; // fictitious (sources)

/** THE TURRET: 080's (4.2 m), its foot on the verge. Its FRONT looks toward +z (the cars that come), turned a little to the road. */
export const MAST = [545, 0, -2400];
export const HEAD = { y0: 320, h: 104, w: 62, cy: 372, yaw: -13 }; // yaw (degrees about y): the front (+z) turns toward the road (−x)
/** The turret's head, own frame: origin at the head's centre (y = HEAD.cy), +z its front, −z its back, +x the verge's side.
 *  THE ASSEMBLY AXIS IS z. Mounted, the organs share the case at three heights; apart they slide along z, so that the
 *  picture is a staircase: nothing hides anything. */
export const ORGANS = {
  window: { at: [0, 0, 30], size: [46, 78, 2] }, //      the front frame and its black pane
  antenna: { at: [0, -24, 21], size: [40, 24, 4] }, //   a flat panel, its grid of small square patches
  camera: { at: [0, 27, 10], size: [17, 17, 27] }, //    a box and its lens (r 7), toward +z
  projector: { at: [0, 3, 14], size: [38, 17, 9] }, //   a finned box, its rows of small dark lenses
  computer: { at: [0, 0, -12], size: [40, 62, 11] }, //  THE HEART: an open rack, its board, its cooler
  back: { at: [0, 0, -29], size: [54, 90, 4] }, //       the door
};

/** THE SMALL PLACES (interieurs.js), each alone, its own frame, the origin on its table's top. */
export const DESK = { screen: [0, 34, 0], size: [62, 35] }; //          Rennes: one screen in a dark office, a seated silhouette before it
export const TABLE = { envelope: [0, 0.4, 0], photo: [-16, 0.5, 4], card: [16, 0.5, 4] }; // the hall's console, in the evening
export const TREE = { h: 190, r: 62 }; //                                the origin on the floor; a living room behind
export const SIZE = 12;
