// DOSSIER 069 — Coup de bélier : WHERE EVERYTHING STANDS. Centimetres, Y up. No import: every set reads its cotes here.
//
// THE FRAME. The origin is on the tiles, at the foot of the back wall, under the middle of the washing machine.
//   · y up (0 = the tiles) · the back wall's painted face is the plane z = 0, the room lies on +z (toward the camera)
//   · x runs along the wall: the window is at −x (left as the camera usually sees it), the tap at +x
//   · Camera (kit/lib/stage.js, checked): camera = t + d·(sin az·cos el, sin el, cos az·cos el).
//     az 0 looks at the +z face (the wall, the machine's porthole) — az −90 looks from −x (from the window) —
//     az +90 from +x (from the tap's side) — az 180 from behind the wall (the neighbour's side).
//   · The stage's key light comes from −x, +y, +z: it is the low sun through the window. Film with az −15 … −60.
//
// TRUE SCALE everywhere (a real laundry room, a real 60 cm machine, a 12/14 copper tube, an anti-bélier of 84.5 × 46 mm).
// Nothing is a maquette; nothing displays a size.

export const DEG = Math.PI / 180;

/* ── the room (buanderie.js) ── */
export const ROOM = {
  x0: -170, x1: 130, // the left wall (window) and the right wall
  z1: 260, //          the open side (no wall there: the camera stands in it)
  h: 250, //           the ceiling (never seen from inside; it closes the light)
  tile: 30, joint: 0.3, // floor tiles, 30 × 30, grey-beige, matt; joints darker
  skirting: 8, //      the skirting board's height along the back wall
};
/** The back wall, in layers (z): the painted plaster board (BA13) on a cavity, on a masonry wall. The pipe runs in the cavity. */
export const WALL = {
  face: 0, //            the painted face (room side)
  board: [-1.3, 0], //   plaster board 13 mm
  cavity: [-5, -1.3], // the cavity where the tube and its collars live
  masonry: [-20, -5], // concrete blocks (parpaings), joints every 20 cm vertically, 50 cm horizontally
  // the X-RAY WINDOW: the part of the plaster board that turns to glass (`xray`): a rectangle around the pipe run, soft edge
  xray: { x0: -100, x1: 70, y0: 0, y1: 140, feather: 12 },
};
/** The neighbour's side of the same masonry (the like): their cavity, their board, their room on −z. */
export const NEIGHBOUR = { cavity: [-23.7, -20], board: [-25, -23.7], face: -25, room: [-25, -260] };
/** The window in the left wall (x = ROOM.x0): the low sun of a late afternoon comes through it. */
export const WINDOW = { x: ROOM.x0, centre: [ROOM.x0, 150, 110], w: 70, h: 90, sill: 105 };
/** The sun: where its light falls (the patches the décor paints, in step with the stage's key from −x +y +z). */
export const SUN = { dir: [0.7, -0.45, -0.55], floorPatch: [-70, 0, 120], wallPatch: [-35, 75, 0] };

/* ── the washing machine (buanderie.js) — a 60 cm front loader, its porthole on +z ── */
export const MACHINE = {
  x0: -30, x1: 30, y0: 0, y1: 85, z0: 12, z1: 69, // body (feet 2.5 cm included in y0 … the cabinet starts at 2.5)
  porthole: [0, 46, 69], ringR: 21, glassR: 15.5,
  panel: { y0: 75, y1: 85, knob: [-17, 80, 69], display: [10, 80.5, 69] }, // the display carries the FILL light (`filling`)
  // the back-right corner that turns to glass (`see`) to show the electrovalve inside
  see: { x0: 4, x1: 30, y0: 62, y1: 85, z0: 12, z1: 34 },
  inlet: [22, 78, 12], // the water inlet on the back panel (3/4" male), pointing −z
};

/* ── the pipe (tuyau.js): copper 12/14, its collars, the elbows, the tap, the flexible, the electrovalve ── */
export const TUBE = { r: 0.7, rIn: 0.6, z: -3 }; // in the cavity, axis at z = −3
/** The route, upstream from the tap: the tube leaves the wall to the tap at C2, runs left at y = 105, turns down at C1
 *  (THE raccord, the hero) and goes down to the floor (it comes from under the slab). Bends of radius 2.2 (soldered elbows). */
export const ROUTE = {
  c2: [45, 105, -3], // elbow: from the run (−x) to the tap (+z, through the board)
  c1: [-55, 105, -3], // THE RACCORD COUDÉ (hero): from the riser (up, +y) to the run (+x) — a soldered copper elbow, 25 cm
  //                     left of the machine; the LEAK comes from its joint (the solder ring on the run side)
  floor: [-55, 0, -3], // the riser enters the slab here
  bend: 2.2,
};
/** The collars (colliers simples à vis, steel, a rubber-less strap): screwed into the masonry, the tube held 2 cm off it. */
export const COLLARS = [
  [-55, 30, -3], [-55, 75, -3], // on the riser
  [-30, 105, -3], [0, 105, -3], [28, 105, -3], // on the run
];
/** The tap: robinet d'arrêt machine à laver, brass, quarter-turn lever, on a wall plate; its outlet (3/4" male) points +z. */
export const TAP = { plate: [45, 105, 0], body: [0, 7], outlet: 9, lever: [45, 110, 4] }; // body/outlet: z
/** The anti-bélier when fitted (model.js): a TEE screwed on the tap's outlet, its passage along z (z 9 → 14), its brass
 *  cylinder standing UP on the tee (dead end on top). root = the tee's centre. Caleffi 525, 84.5 mm × Ø 46 mm overall. */
export const AB = { at: [45, 105, 11.5], passage: [9, 14], bodyR: 2.3, height: 8.45, teeH: 2.4 };
/** The flexible hose (grey rubber, two nuts): from the tee's outlet (z 14; z 9 when the anti-bélier is not fitted) it drapes
 *  down beside the machine and turns back into the inlet. Control points (tuyau.js smooths them). */
export const FLEX = { from: [45, 105, 14], via: [[46, 92, 18], [40, 74, 14], [30, 72, 8]], to: [22, 78, 8], r: 0.9 };
/** The electrovalve inside the machine (behind the inlet): body, coil, plunger, membrane — the CLAPET (`valve` 1 open → 0 shut). */
export const VALVE = { at: [22, 78, 17], axis: "z", bodyR: 1.6, len: 6, coil: [22, 81.5, 17] };
/** The manometer of the principle (`gauge`, `bar`): screwed on the tube just upstream of the valve, in the section shot. */
export const GAUGE = { at: [22, 84, 9], r: 4, max: 30 };

/** THE FRONT'S PATH: `front` is in cm along it, from the valve's clapet (0) upstream. Every set draws the water and the
 *  front on ITS stretch; they share these stations so the front crosses from one file to the next without a jump. */
export const PATH = {
  valve: 0, //  the clapet (VALVE)                                           tuyau.js
  inlet: 7, //  the machine's back panel                                     tuyau.js
  flex: 67, //  end of the flexible, at the tee's outlet (z 14)              tuyau.js (the flexible)
  tee: 72, //   the anti-bélier's passage (z 14 → 9) — fitted or not          model.js (fitted) / tuyau.js (the bare nut)
  tap: 81, //   the tap and its plate                                         tuyau.js
  c2: 86, //    the elbow in the wall
  c1: 186, //   THE RACCORD (hero elbow)
  floor: 291, // the riser into the slab
  len: 291,
};
/** How the front looks wherever it is: a band of signal in the water, `len` cm long, its head sharp, its tail fading. */
export const FRONT = { len: 14 };

/* ── the bench (model.js alone): the anti-bélier on its pool ── */
export const BENCH = { at: [0, 0, 0], size: 9, lift: 4.5 }; // the tee's centre stands `lift` above the bench's floor
/** benchCut's origin: where the anti-bélier stands in the scene relative to where it stands on the bench. */
export const BENCHCUT_ORIGIN = [AB.at[0] - BENCH.at[0], AB.at[1] - BENCH.at[1] - BENCH.lift, AB.at[2] - BENCH.at[2]];
/** The chute's comparison (bench, `compare`): a capped copper tube laid beside the anti-bélier on the bench. */
export const RIGID = { from: [-30, 1, 8], to: [-8, 1, 8], r: 0.7 }; // 22 cm, lying on the bench, its end capped (soldered cap)
