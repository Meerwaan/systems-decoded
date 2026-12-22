// DOSSIER 080 — La porte du lave-linge: where everything stands. No import. Centimetres, Y up, true scale.
//
// THE LAUNDRY ROOM's frame (buanderie, enfant, verrou): the origin on the floor under the middle of the machine;
// +x the right of whoever faces the machine, +z out of the machine toward him, −z the wall behind it.
// AZIMUTH (checked on the stubs' planche): az 0 = the camera in FRONT of the machine (+z), looking at the porthole;
//   az −50 = camera in front and to the LEFT (−x): the key light's side; +z then runs to the RIGHT of the picture;
//   az +50 = camera in front and to the RIGHT (+x): the lock's side; +z then runs to the LEFT.
// THE LOCK's own frame: +z toward the door (the assembly axis), +y up (the blade and the slide lie along y), +x right.
export const DEG = Math.PI / 180;

/** The room: a real house's laundry room, in the evening. Tiled floor 20 × 20, wall behind at z = wallZ. */
export const ROOM = { wallZ: -32, x0: -110, x1: 150, z1: 280, h: 245, tile: 20 };
/** The one lamp of the room: an opal ceiling light, warm white, in front and to the left — the kit's key comes from there. */
export const LAMP = [-70, 238, 105];

/** THE HERO: a painted white front loader, 60 × 85 × 57. */
export const CAB = { x0: -30, x1: 30, y0: 2.5, y1: 85, z0: -27, z1: 30 };
export const PANEL = { y0: 74, y1: 85, knob: [-3.4, 78.05, 30.8], display: [6, 79.5, 30.4], light: [20, 79.5, 30.6] }; // light: the running light (`power`)
/** The door: hinged on the LEFT (−x), handle and hook on the RIGHT. `r` the ring, `glassR` the glass, `depth` how far it stands out. */
export const DOOR = { centre: [0, 46, 30], r: 22, glassR: 16.5, depth: 5, bulge: 5, hingeX: -22 };
export const HANDLE = { at: [20.6, 46, 36.2], h: 13 }; // the grip's middle, door shut: a vertical bar on the ring's right
/** The drum behind the glass (057's sizes). Axis along z. */
export const DRUM = { centre: [0, 47, -1], r: 23.5, z0: -18, z1: 17, lifters: 3 };
/** Turns per second the PICTURE shows at full speed (1,000 rpm cannot be drawn at 30 pictures a second: smeared streaks). */
export const RPS = 2.4;
export const RPM = 1000; // what the header shows at `spin` 1

/** The socket on the wall to the right of the machine, and the plug in it. The cable leaves the machine's back. */
export const SOCKET = [58, 58, -31.4];
export const PLUG = { out: 9, drop: [54, 1.6, -18] }; // out: cm the plug leaves by (`plug` 1 → 0); it hangs, then lies on the tiles

/** THE LOCK: a plastic case 4.4 × 9.6 × 3.2 behind the front panel, right of the porthole. */
export const LOCK = { home: [23.5, 46, 27], w: 4.4, h: 9.6, d: 3.2, slot: [-1.5, 0] };
/** Where the autopsy shows it: in front of the porthole, on the line of a camera at az −46 (the lit porthole is its halo) —
 *  and turned by SHOW_YAW about y, so that this camera sees it at −64 in its own frame: its profile AND the round porthole. */
export const SHOW = [-36, 49, 64.7];
export const SHOW_YAW = 18; // degrees; the lock's +z turns toward +x
/** The pieces, from the back (−z) to the door (+z): where each sits, mounted (z, local). */
export const STACK = { case: 0, contact: -1.0, ptc: -0.85, blade: -0.45, pawl: 0.15, slide: 0.75, cover: 1.6 };
/** The exploded view: how far each slides along z, and when it leaves (0 → 1 of `explode`): from the outside to the heart. */
export const EXPLODE = {
  hook: { z: 10.6, at: 0 }, cover: { z: 7.4, at: 0.04 }, slide: { z: 4.9, at: 0.14 }, pawl: { z: 2.7, at: 0.24 },
  case: { z: -5.2, at: 0.18 }, contact: { z: -3.5, at: 0.28 }, ptc: { z: -1.7, at: 0.36 }, blade: { z: 0.7, at: 0.42 }, span: 0.5,
};
/** THE BLADE: held at its foot (low), free at its head. Hot (`bend` 1) the head has moved toward +z: it seats the pawl in the slide's slot. */
export const BLADE = { len: 6.6, w: 1.5, thick: 0.18, y0: -3.6, throw: 1.05 }; // throw: exaggerated ≈ ×4 (sources)
/** The pawl enters the slot between bend 0.35 (out) and 0.85 (home). Nothing else holds the slide. */
export const pawlOf = (bend) => { const t = Math.min(1, Math.max(0, (bend - 0.35) / 0.5)); return t * t * (3 - 2 * t); };
export const SLIDE = { throw: 1.5 }; // cm it drops (−y) when it lets go (`slide` 0 → 1)
/** How far the hook has left (cm) for a door open by `deg`. */
export const hookOf = (deg) => 45 * Math.sin(deg * DEG);

/** THE CHILD: 4–5 years, 108 cm. Pulling: feet forward near the machine, hips back, both hands on the grip. Waiting: standing. */
export const KID = {
  h: 108,
  pull: { feet: [[15, 0, 50], [30, 0, 57]], hips: [26, 31, 72], chest: [25, 55, 83], head: [25, 70, 89] },
  wait: { feet: [[29.5, 0, 77.5], [40.2, 0, 80.8]], hips: [35, 49.6, 79], chest: [35, 73, 79], head: [35, 96, 78] },
};

/** THE ROAD (beat `abo` alone), its own frame: the origin at the mast's foot, the road along z, the car drives toward −z on x = lane. */
export const ROUTE = { lane: -265, half: 350, mast: 320, turret: 62 };
/** ≈ the size of the system: sizes the light, the shadows. */
export const SIZE = 12;
