// DOSSIER 062 — Appel au 112 : where everything stands. No import: fosse.js, telephone.js, campagne.js and world.js
// all read it. Centimetres, Y up.
//
// THREE FRAMES.
//   SCENE  (fosse.js + campagne.js): the origin is the overturned car's centre, on the AXIS OF THE DITCH, at the level
//          of the road (y 0; the ditch's bottom at y −60). The ditch runs along z. THE ROAD IS ON +x (its near edge at
//          x ≈ 190), THE FIELD ON −x. The countryside (campagne.js) is a maquette in this same frame, around the ditch.
//   BENCH  (telephone.js): the phone standing on its pool of light at BENCH.phone; the bench's maquette props
//          (two small satellites, three Wi-Fi boxes, two twin phones) around it.
//   ROOM   (campagne.js › room): the emergency call centre's desk, its own origin (the floor under the screen).
//
// CAMERA (kit/lib/stage.js, line 381, checked): camera = target + d·(sin az·cos el, sin el, cos az·cos el).
//   az 0 stands on +z looking toward −z; az −90 stands on −x (THE FIELD SIDE in the scene) looking toward +x (the
//   car, the talus, the road beyond); az +90 on +x (the road). el < 0 looks up. The stage's key light comes from
//   −x, +y, +z: in the scene it lights the FIELD side of the car — the side the hook is filmed from (az −40 … −110).
//
// A MAQUETTE, NOT THE SCALE. A cell of 14 km and a fix of 6 m do not share a vertical frame: the antenna stands
// 0,8 km away, its zone is 1,2 km wide around it, the satellites float a few hundred metres up, the call centre is
// a separate room. NO length, distance or radius is ever written on this ground or this sky; the voice says the true
// numbers (14 km, 6 m: Lituanie 2017, EENA) and `sources` says the picture rebuilds a maquette.

/* ── the car (025's car of glass, values of 025/src/plan.js) and how it lies ── */
export const CAR = { nose: -235, tail: 235, half: 92, roof: 146, belt: 96, floor: 31, wheel: 34, track: 80, rear: 143, front: -145 };
/** 025's road, placed by fosse.js: 025's group turned 180° about y and slid +ROAD_X, so that ITS RIGHT DITCH runs
 *  along z at x 0, the road on +x. 025's lane centre then stands at x ROAD_X (your lane), the other lane beyond. */
export const ROAD = { edge: 175, otherEdge: -525, verge: 120, ditch: { w: 140, depth: 60 } }; // 025's numbers
export const ROAD_X = ROAD.edge + ROAD.verge + ROAD.ditch.w / 2; // 365: your lane's centre, in the scene
/** The car on its roof in the ditch. It spun before it rolled: its nose points back along the road (+z), so that,
 *  roof down, YOUR DOOR (the driver's, left seat) is on the FIELD side (−x) — your arm, the phone, the hook's side.
 *  `lift`: the car's origin, upside down, so that its roof rests in the ditch (tuned by fosse.js on the real ground);
 *  `yaw` its nose turned a little toward the field; `bank` it leans on the ditch's slope. Degrees. */
export const CRASH = { at: [0, 142, 0], yaw: 168, roll: 180, bank: -5 };
/** You, in the scene: upside down in your seat, held by your belt; your LEFT arm out of your window, on the grass. */
export const YOU = { seat: [-37, 62, 8], hand: [-84, 2, 0] }; // seat in the CAR's own frame; hand in the scene's
/** The phone in the grass, under your hand (scene frame): lying screen up, tilted toward the field (the camera). */
export const GRASS = { at: [-92, 1, 18], tilt: 18, turn: -30 };
/** The rear wheel that still spins (the car's own frame: its rear axle, upside down: in the air). */
export const SPIN_WHEEL = [-CAR.track, CAR.wheel, CAR.rear]; // the driver's side rear wheel: on the field side
/** Far down the road (+z, the way the car came from), the rescue's lights when they come (`rescue`). */
export const RESCUE = { from: [ROAD_X + 175, 0, 52000], to: [ROAD_X, 0, 14000] };
/** The like: the car UPRIGHT in its lane, driving (fosse's `flip` 0): the phone on the passenger seat. */
export const SEAT = [37, 52, 8]; // passenger seat cushion, in the car's own frame (upright)

/* ── the countryside (campagne.js), a maquette in the scene frame ── */
/** The relay antenna on its hill (the network's): a lattice mast with its panels, a slow red light at its top. */
export const ANTENNA = { at: [60000, 0, -55000], hill: 2500, mast: 3000, panels: 3 };
/** Its zone (the cell): a vast blurred disc around the antenna that swallows villages, woods, roads and the ditch. */
export const ZONE = { r: 120000 };
/** The fix the phone gives: a small circle around the ditch (« six mètres », never a point: the contre-vérification). */
export const FIX = { at: [0, 0, 0], r: 600 };
/** Three Wi-Fi boxes in three farms around the ditch (one across the road), each with a lit window. */
export const BORNES = [[-9000, 0, -6500], [-15000, 0, 9500], [13000, 0, 17000]];
/** Two satellites passing high over the ditch (the sky of a maquette: never a height on screen). */
export const SKY = { sats: [[-14000, 42000, -22000], [18000, 46000, 9000]], scale: 20 };
/** Villages and woods inside the zone (centres, radii): what the disc swallows in the top view. */
export const VILLAGES = [[95000, 0, -20000, 9000], [20000, 0, -120000, 7000], [-60000, 0, 40000, 6000]];
export const WOODS = [[-30000, 0, -45000, 14000], [70000, 0, 30000, 18000], [-80000, 0, -90000, 16000]];
/** The ground of the maquette: a disc of this radius around the ditch. */
export const LAND = { r: 450000, near: 15000 }; // within `near` of the ditch the ground is 025's (fosse.js); the land fills the hole as `high` → 1
/** Where the message flies after the antenna: toward the town and its call centre, off the frame (then a cut). */
export const TOWN = [380000, 0, -620000];

/* ── the call centre (campagne.js › room, its own frame) ── */
export const ROOM = {
  screen: [0, 128, -70], // the centre of the big map screen, facing +z
  sw: 110, sh: 62, //      its lit area (16:9)
  desk: [0, 74, -40], //   the desk top
  you: [0, 0, 40], //      the operator, glass, seen from behind (headset)
};

/* ── the phone (telephone.js): its OWN frame, centre at the origin, portrait, screen facing +z, top +y ── */
export const PHONE = {
  w: 7.2, h: 15, t: 0.85,
  gnss: [1.5, 3.4, -0.2], //  the satellites' receiver, on the board
  wifi: [-1.6, 3.1, -0.2], // the Wi-Fi receiver, on the board
  cpu: [0, 0.4, -0.2], //     the processor, where the two meet
  ant: [0, 7.1, -0.1], //     the antenna, along the top edge: where the message leaves
  call: [-1.7, -5.3], //      the screen's green handset button (x, y on the screen)
  chat: [1.7, -5.3], //       the messaging app's bubble beside it (no logo)
};

/* ── the bench (the origin) ── */
export const BENCH = {
  phone: [0, 8, 0], //                 the phone standing on its bottom edge, screen +z
  size: 12, //                         ≈ the radius of what the light stands around
  sats: [[-16, 58, -26], [18, 66, -36]], // two small satellites above (glass)
  bornes: [[-34, 0, -18], [36, 0, -10], [-6, 0, -44]], // three small Wi-Fi boxes on the bench floor (glass)
  twins: [[-12, 8, -3], [12, 8, -3]], // « Android comme iPhone »: two glass phones beside it
};

/** The story's clock: the AML window, « vingt secondes au plus » (EENA). The header counts it down. */
export const WINDOW = 20;
