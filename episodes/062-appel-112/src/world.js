// DOSSIER 062 — Appel au 112 : the world. This file is the contract between the sets and the acts:
//   · plan.js  where everything stands (shared by fosse.js, telephone.js, campagne.js)
//   · FIRST    the state of the world on the first frame — the closed list of numbers the acts may move
//   · POSE0    the camera of the first frame, and VIEW: the poses one act hands to the next
//   · apply    what each number does to the world, every frame
// Three sets. The SCENE (fosse.js + campagne.js, one frame: the ditch at the origin): 025's country road at night,
// imported as it is, the car of glass on its roof in the ditch, you upside down in your belt, your arm on the grass,
// THE PHONE in the grass under your hand; around, a maquette of the countryside (the relay antenna on its hill and
// its zone, the farms and their Wi-Fi boxes, villages and woods, two satellites high up, the message's flight).
// The BENCH: the phone on its pool of light, exploded, its two receivers, the processor, the message; two small
// satellites and three Wi-Fi boxes as maquette props; two twin phones (« Android comme iPhone »). The ROOM: the call
// centre's desk, the map screen, the operator of glass from behind (campagne.js › room).
// The phone is ONE object, re-parented: grass (scene, flip 1) · passenger seat (scene, flip 0: the like) · bench.
// Three colours. signal: the antenna's vague zone, the switched-off icons, the wrong button, the night's threat (mood 1).
// veille: the phone alive (its receivers, the processor, the message, the fix circle, the green dot), the relief.
// ink: the rest.
//
// THE STORY (docs/faits/062-appel-112.md; a scenario, `sources` says so): at night, a country road, nobody. Your
// car is on its roof in the ditch; you are dazed, upside down. You dial 112, you cannot say where you are. The call
// goes through; the phone switches its location and Wi-Fi back on by itself, searches (satellites, Wi-Fi boxes) for
// twenty seconds at most, and sends a message you never wrote: the call centre sees a circle around your ditch.
// The header: the AML window counting down from 20 s (`search`), and where your position is (`pos`).
import * as THREE from "three";
import { makeBench, setMood } from "@kit/blocks.js";
import {
  CAR, ROAD, ROAD_X, CRASH, YOU, GRASS, SPIN_WHEEL, RESCUE, SEAT, ANTENNA, ZONE, FIX, BORNES, SKY, VILLAGES, WOODS, LAND, TOWN,
  ROOM, PHONE, BENCH, WINDOW,
} from "./plan.js";
import { buildFosse } from "./fosse.js";
import { buildPhone } from "./telephone.js";
import { buildCampagne } from "./campagne.js";

export const SET = { BENCH: 0, SCENE: 1, ROOM: 2 };
/** ≈ the radius of the phone on the bench: sizes the bench, its light, its shadows. */
export const SIZE = BENCH.size;
/** Where the phone stands on the bench (benchCut's origin). */
export const HOME = BENCH.phone;

/** The studio (kit/lib/stage.js). ONE line switches it off: { dof: 0, air: 0, finish: 0 }.
 *  `dof` on the CLOSE-UPS only (the poses that spread CLOSE: the phone in the grass, the receivers, the screen). */
export const LOOK = { dof: 8, air: 0, finish: 1, ...(typeof window !== "undefined" ? window.__SD_KIT : null) }; // SD_KIT='{"dof":0,"air":0,"finish":0}' npm run look: the film without them
const CLOSE = { dof: LOOK.dof };

// The first frame is the hook, « Ta voiture est sur le toit » — PROVISIONAL (set on bouchons): candidate A of
// docs/062-actes.md (low in the wet grass of the field side, the car of glass on its roof against its beams in the
// mist, the phone in the grass in front, under your hand). The planche of four chooses it; it is pasted here before
// the acts are staged. Sharp (dof 0). The upper zone stays dark: the hook title is there until the hook is said.
export const POSE0 = { tx: -40, ty: 40, tz: 100, d: 1000, az: -30, el: 1, fov: 40, shift: -170, side: 0, roll: 0, drift: 0, dof: 0 };

export const FIRST = {
  set: SET.SCENE,
  /* ── the ditch (fosse.js) ── */
  shell: 1, //     the X-ray of the car and of 025's road (0–1)
  flip: 1, //      1 the car on its roof in the ditch (the story) · 0 upright in its lane, driving (the like). Cut, never tweened
  drive: 0, //     metres the road has scrolled under the upright car (the like: it drives); 0 in the ditch
  you: 1, //       you, glass, upside down in your belt (0–1)
  reach: 0, //     your hand: 0 hanging on the grass beside the phone → 1 on the phone, the thumb over the screen
  taps: 0, //      the thumb's taps (a counter: 1, 2, 3 = « 1 », « 1 », « 2 »; fosse dips the thumb on each integer,
  //               telephone.js types the digits). Tween it with "none" or set it
  wheel: 0.6, //   the rear wheel spinning in the air: a counter of turns (tween linearly; FIRST at loop)
  beams: 1, //     the car's headlamps on, their beams in the mist (0–1): the halo the car stands against
  mist: 1, //      the mist in the ditch and over the road (0–1)
  rescue: 0, //    the rescue's lights far down the empty road, coming (0 none → 1 near, still far)
  high: 0, //      0 the ditch at a man's height · 1 the maquette from above: fosse.js fades out, campagne.js draws its map
  /* ── the phone (telephone.js) ── */
  explode: 0, //   on the bench: 0 whole → 1 its layers apart in a row across the camera (glass, screen, frame, board, battery, back)
  xray: 0, //      the phone's shell goes glass, the board and its parts stay solid (repos: « dans le système »)
  screen: 0.2, //  the screen lit (0–1): at 0,2 on the first frame, it lights up on « 112 » in the first half-second (acte1)
  dial: 0, //      the keypad shown on the screen (0–1); the digits typed come from `taps`
  calling: 0, //   the call screen: « 112 », the call going through, a veille rim (0–1)
  buttons: 0, //   the choice screen: the green handset and the messaging bubble side by side (0–1)
  wrong: 0, //     the bubble's rim turns signal (« le mauvais bouton ») (0–1)
  gnss: 0, //      the satellites' receiver alive (veille); on the bench, its thin stroke up to the two small satellites
  wifi: 0, //      the Wi-Fi receiver alive (veille); on the bench, its rings out to the three boxes
  locOff: 0, //    the location icon over its receiver, struck signal (« coupée ») (0–1)
  wifiOff: 0, //   the Wi-Fi icon over its receiver, struck signal (« aussi ») (0–1)
  fuse: 0, //      the two strokes run into the processor and merge there; the processor lights veille (0–1)
  packet: 0, //    the message: 0 none · 0.2 born in the processor · 0.6 at the antenna · 1 gone (bench: up out of frame)
  sleep: 0, //     « il dort » : a veille glow breathing slowly in the board, no app icon anywhere (0–1)
  twins: 0, //     two glass twin phones beside it on the bench, the same glow inside (0–1)
  /* ── the countryside and the call centre (campagne.js) ── */
  zone: 0, //      the antenna's zone: a vast blurred disc (signal) around it, the ditch lost inside (0–1)
  shrink: 0, //    the disc collapses to the small fix circle around the ditch (principe, « six mètres »): 0 → 1
  dot: 0, //       the phone's green dot at the ditch, seen from above or on the map (0–1)
  sky: 0, //       the two satellites high over the ditch (0–1)
  beamSat: 0, //   a thin veille stroke from the phone in the grass up to the satellites (0–1: it climbs)
  beamWifi: 0, //  veille rings from the phone out to the three farms' boxes (0–1)
  send: 0, //      the message's flight: 0 at the phone · 0.45 at the antenna's top · 1 gone toward the town, off frame
  cell: 1, //      the antenna's slow red light, alive (chute: « ce n'est pas l'antenne » → 0)
  mapLit: 0, //    in the ROOM: the map screen lit, empty (0–1)
  ring: 0, //      in the ROOM: the fix circle pops on the map around the ditch at once (veille), the vague disc fades (0–1)
  /* ── the header (main.js) ── */
  search: WINDOW, // seconds left of the AML window (20 → ≈ 9 when the message leaves); the header's clock
  pos: 0, //       your position, as the header says it: 0 « Inconnue » (signal) · 1 « Recherche » · 2 « Envoyée » (veille)
  /* ── the light ── */
  // what it stands around (`fx, fy, fz`) and `fs` its size; `mood` 0 veille → 1 signal (held frank: 0 or 1);
  // `gel` a signal light over the whole scene (it multiplies: black stays black); the bench's pool and grid
  fx: -60, fy: 20, fz: 0, fs: 300, mood: 1, gel: 0, pool: 0.2, grid: 0.16,
};

/** The poses one act hands to the next (complete: nothing is inherited across a cut). PROVISIONAL, set on BOUCHONS:
 *  the builders give better ones in their journals (docs/journal/062-fosse.md, 062-telephone.md, 062-campagne.md). */
// every pose says its lens (0, a pinhole; the close-ups spread CLOSE): a cut never inherits the blur of the shot before
const P = { fov: 28, side: 0, roll: 0, drift: 0.3, dof: 0 };
const [GX, GY, GZ] = GRASS.at;
const [AX, , AZ] = ANTENNA.at;
export const VIEW = {
  hook: POSE0,
  /* ── the scene (the ditch at the origin) ── */
  // the phone in the grass under your hand, close (scene « Tu fais le cent douze », zero « L'appel passe », boucle)
  phoneGrass: { ...P, ...CLOSE, tx: GX + 4, ty: GY + 2, tz: GZ - 2, d: 90, az: -72, el: 34, fov: 34, shift: 60 },
  // inside the car of glass: you upside down in your belt (scene « Tu es sonné, la tête en bas »)
  inside: { ...P, tx: -40, ty: 35, tz: -10, d: 280, az: -100, el: 4, fov: 36, shift: 0 },
  // low on the talus, the empty road into the mist (scene « La route est vide »; reponse « Ils savent »: the lights)
  road: { ...P, tx: 120, ty: 70, tz: 3500, d: 3400, az: 172, el: 3, fov: 34, shift: 120 },
  // the same road the other way, where the rescue comes from (+z)
  roadBack: { ...P, tx: 120, ty: 70, tz: 3500, d: 3400, az: 172, el: 3, fov: 34, shift: 120 },
  // straight above: the ditch a dark point in the countryside, no landmark (scene « rien »); principe, chute
  top: { ...P, tx: 20000, ty: 0, tz: -20000, d: 520000, az: -20, el: 78, fov: 40, shift: 0 },
  // the wide shot of the climax, from behind the ditch on the field side: the ditch low in the frame, the farms, the
  // antenna on its hill straight beyond it (higher in the frame), the satellites above (promesse, reponse). The line
  // ditch → antenna runs at az −47: seen down it, the two stack in the vertical frame
  wide: { ...P, tx: 0, ty: 0, tz: 0, d: 185000, az: -47, el: 14, fov: 46, shift: -140 },
  // the antenna on its hill, seen from the ditch's side (promesse « …aux secours »: the wave reaches it)
  antenna: { ...P, tx: AX, ty: 4300, tz: AZ, d: 9000, az: -47, el: -4, fov: 34, shift: 0 },
  // the like: the car upright in its lane, driving alone in the mist, the phone glowing on the passenger seat
  like: { ...P, tx: ROAD_X, ty: 70, tz: 0, d: 820, az: -58, el: 16, fov: 34, shift: 60 },
  /* ── on the bench (the origin) ── */
  // « Alors… » : the phone whole on its light, three quarters
  bench: { ...P, tx: 0, ty: 16, tz: 0, d: 60, az: -34, el: 8, fov: 30, shift: -20 },
  // the phone exploded in a row across the camera, in ONE vertical frame
  exploded: { ...P, tx: 1.6, ty: 9.2, tz: 1.6, d: 120, az: -45, el: 12, fov: 30, shift: 0 },
  // the board: the two receivers, the processor between them (eclate « deux récepteurs »)
  receivers: { ...P, ...CLOSE, tx: 0, ty: 10, tz: 1, d: 34, az: -50, el: 26, fov: 30, shift: 40 },
  // the exploded phone and the props above it: the stroke up to the two satellites, the rings to the boxes
  benchSky: { ...P, tx: 0, ty: 30, tz: -14, d: 170, az: -38, el: 8, fov: 32, shift: 80 },
  // the phone closed, its glow breathing, the twins beside it (repos)
  twins: { ...P, tx: 0, ty: 8, tz: -2, d: 100, az: -30, el: 8, fov: 30, shift: 80 },
  // the screen big, three quarters: the two green buttons (promesse « bouton », comment)
  screen: { ...P, ...CLOSE, tx: 0, ty: 4.5, tz: 0.5, d: 32, az: -26, el: 10, fov: 30, shift: 20 },
  /* ── the call centre (ROOM) ── */
  // over the operator's shoulder: the map screen (promesse « secours », reponse « Chez les secours »)
  room: { ...P, tx: 0, ty: 118, tz: -70, d: 420, az: 6, el: 8, fov: 34, shift: 0 },
  // the map screen close: the disc, the circle around the ditch
  map: { ...P, tx: ROOM.screen[0], ty: ROOM.screen[1], tz: ROOM.screen[2], d: 130, az: -8, el: 2, fov: 34, shift: 0 },
};

/** What a cut to the bench sets, whatever came before: the phone whole, lit, its screen on the call (« 112 »).
 *  The header's `search` and `pos` keep their values: it goes on reading the story. */
export const BENCHED = {
  shell: 0, you: 0, reach: 0, beams: 0, mist: 0, rescue: 0, high: 0,
  explode: 0, xray: 0, screen: 1, dial: 0, calling: 1, buttons: 0, wrong: 0, gnss: 0, wifi: 0, locOff: 0, wifiOff: 0,
  fuse: 0, packet: 0, sleep: 0, twins: 0,
  zone: 0, shrink: 0, dot: 0, sky: 0, beamSat: 0, beamWifi: 0, send: 0, mapLit: 0, ring: 0,
  mood: 0, gel: 0, pool: 0.2, grid: 0.16, fx: 0, fy: 8, fz: 0, fs: SIZE,
};
/** What a cut to the ditch sets: night, mist, the car on its roof, its beams on, you in your belt, the phone in the
 *  grass on the call. `search`, `pos`, `taps`, `wheel` are the act's. */
export const STAGED = {
  shell: 1, flip: 1, drive: 0, you: 1, reach: 0, beams: 1, mist: 1, rescue: 0, high: 0,
  explode: 0, xray: 0, screen: 1, dial: 0, calling: 1, buttons: 0, wrong: 0, gnss: 0, wifi: 0, locOff: 0, wifiOff: 0,
  fuse: 0, packet: 0, sleep: 0, twins: 0,
  zone: 0, shrink: 0, dot: 0, sky: 0, beamSat: 0, beamWifi: 0, send: 0, cell: 1, mapLit: 0, ring: 0,
  mood: 1, gel: 0, fx: -60, fy: 20, fz: 0, fs: 300,
};
/** What a cut to the call centre sets: the map screen lit, the antenna's vague zone on it. */
export const ROOMED = {
  ...STAGED, shell: 0, you: 0, beams: 0, mist: 0, mapLit: 1, zone: 1, ring: 0, dot: 0,
  mood: 1, fx: ROOM.screen[0], fy: ROOM.screen[1], fz: ROOM.screen[2], fs: 90,
};

const MIX = (a, b, u) => a + (b - a) * u;

export function buildWorld(stage) {
  const { scene } = stage;
  const fosse = buildFosse();
  const phone = buildPhone();
  const land = buildCampagne();
  const set = new THREE.Group(); // the scene: the ditch at the origin
  set.add(fosse.group, land.group);
  const bench = makeBench(SIZE);
  const phoneBench = new THREE.Group();
  phoneBench.position.set(...BENCH.phone);
  bench.group.add(phoneBench, phone.bench);
  scene.add(set, bench.group, land.room);
  stage.grade.gel.set(0xff5b2e);

  return {
    fosse, phone, land, bench, set,
    /** Every frame (and several times per frame: it depends on S and `time` only). */
    apply(S, time) {
      const where = Math.round(S.set);
      const onBench = where === SET.BENCH;
      const inRoom = where === SET.ROOM;
      const px = stage.pixelScale();
      bench.group.visible = onBench;
      set.visible = where === SET.SCENE;
      land.room.visible = inRoom;
      const home = onBench ? phoneBench : S.flip > 0.5 ? fosse.A.grass : fosse.A.seat;
      if (phone.root.parent !== home) home.add(phone.root);
      phone.update({
        bench: onBench ? 1 : 0, explode: onBench ? S.explode : 0, xray: S.xray, screen: S.screen, dial: S.dial, taps: S.taps,
        calling: S.calling, buttons: S.buttons, wrong: S.wrong, gnss: S.gnss, wifi: S.wifi, locOff: S.locOff, wifiOff: S.wifiOff,
        fuse: S.fuse, packet: S.packet, sleep: S.sleep, twins: onBench ? S.twins : 0,
      }, time, px);
      if (onBench) {
        bench.set({ pool: S.pool, grid: S.grid, mood: S.mood });
      } else {
        fosse.update({
          shell: S.shell * (1 - S.high), flip: S.flip, drive: S.drive, you: S.you, reach: S.reach, taps: S.taps, wheel: S.wheel,
          beams: S.beams, mist: S.mist * (1 - S.high), rescue: S.rescue, high: S.high,
        }, time, px);
        land.update({
          room: inRoom ? 1 : 0, high: S.high, zone: S.zone, shrink: S.shrink, dot: S.dot, sky: S.sky, beamSat: S.beamSat,
          beamWifi: S.beamWifi, send: S.send, cell: S.cell, mapLit: S.mapLit, ring: S.ring,
        }, time, px);
      }
      Object.assign(stage.focus, { x: S.fx, y: S.fy, z: S.fz, scale: S.fs });
      stage.grade.gelAmount = S.gel;
      setMood(stage, S.mood, onBench ? 0 : S.mood * 0.3);
      const d = stage.pose?.d ?? stage.cam.d;
      // the night's air: thin enough for the antenna (0,8 km) to read from the ditch, thinner still from above
      scene.fog.density = onBench ? bench.fog(d) : inRoom ? 0.0004 : MIX(0.000005, 0.0000012, S.high);
    },
  };
}

export {
  CAR, ROAD, ROAD_X, CRASH, YOU, GRASS, SPIN_WHEEL, RESCUE, SEAT, ANTENNA, ZONE, FIX, BORNES, SKY, VILLAGES, WOODS, LAND, TOWN,
  ROOM, PHONE, BENCH, WINDOW,
};
