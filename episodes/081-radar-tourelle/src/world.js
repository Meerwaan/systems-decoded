// DOSSIER 081 — Le radar tourelle: the world. The contract between the acts:
//   · SET     ROAD (the story AND the autopsy: the turret opens at the top of its mast, there is no bench) · DESK · TABLE · TREE
//   · FIRST   the state on the first frame: the closed list of numbers the acts may move
//   · POSE0   the camera of the first frame, VIEW the poses one act hands to the next
//   · follow  1: the camera, the light and the shadows ride with your car: a pose is then written for `you` = 0 (axle on the line)
//   · apply   what each number does, every frame
import { DEG, SIZE, ROAD, LINE, CAR, MAST, HEAD, ORGANS, PLATE, DESK, TABLE, TREE } from "./plan.js";
import { setMood } from "@kit/blocks.js";
import { buildVoie } from "./voie.js";
import { buildVoitures } from "./voitures.js";
import { buildTourelle } from "./tourelle.js";
import { buildInterieurs } from "./interieurs.js";
import { cameraView } from "./vue.js";

export const SET = { ROAD: 1, DESK: 2, TABLE: 3, TREE: 4 };
export { SIZE };

/** The studio (kit/lib/stage.js). ONE line switches it off: { dof: 0, air: 0, finish: 0 }. `dof` on the CLOSE-UPS only (CLOSE). */
export const LOOK = { dof: 8, air: 0, finish: 1, ...(typeof window !== "undefined" ? window.__SD_KIT : null) };
const P = { shift: 0, side: 0, roll: 0, drift: 0, dof: 0, fov: 34 };
const CLOSE = { dof: LOOK.dof };

/** A pose from two points: where the camera aims, where it stands (cm). */
export function aim([tx, ty, tz], [cx, cy, cz], extra = {}) {
  const x = cx - tx, y = cy - ty, z = cz - tz, d = Math.hypot(x, y, z);
  return { ...P, tx, ty, tz, d, az: Math.atan2(x, z) / DEG, el: Math.asin(y / d) / DEG, ...extra };
}
/** A point of the turret's head (cm, the HEAD's frame) in the road's frame. */
export const H = (x = 0, y = 0, z = 0) => {
  const a = HEAD.yaw * DEG;
  return [MAST[0] + x * Math.cos(a) + z * Math.sin(a), HEAD.cy + y, MAST[2] - x * Math.sin(a) + z * Math.cos(a)];
};

// The first frame, CHOSEN on the planche of the finished sets (.cache/planches/081/image0c.jpg, « B5 »): the turret stands clear, between the two cars.
export const POSE0 = { ...P, tx: -66, ty: 42, tz: 280, d: 1040, az: -168, el: 0.5, fov: 51, shift: -150 };

export const FIRST = {
  set: SET.ROAD, follow: 1,
  // the cars (voitures.js) — `you` / `him` metres of the front axle before the line (negative: past it) · `hero` / `pal` there or
  // not · `brake` your stop lamps · `blink` your left indicator (it beats by itself) · `lamps` the headlamps
  you: -39, him: -39.6, hero: 1, pal: 1, brake: 0, blink: 0, lamps: 1,
  // what follows them — `frameYou` / `frameHim` the tracking frames · `lock` yours: 0 loose, it searches → 1 clamped · `guilt` your
  // frame and your ribbon: 0 like his (veille) → 1 signal · `traceYou` / `traceHim` the ribbons, 0 → 1 their length behind the car
  // · `line` the invisible line, lit
  frameYou: 1, frameHim: 0, lock: 0, guilt: 1, traceYou: 0, traceHim: 0, line: 0,
  // the waves — `wave` what the antenna sends · `echoYou` / `echoHim` what each car sends back · `tight` how close together your
  // echo's fronts are (0 like the wave → 1 the pitch at its highest)
  wave: 0, echoYou: 0, echoHim: 0, tight: 0,
  // the turret (tourelle.js) — `explode` · `hiAnt hiCam hiPro hiCpu` the organ the voice names: it comes forward one notch, clear,
  // the others step back · `feed` the two echoes run into the computer · `keep` only yours stays · `burst` the projector fires,
  // in false colour · `reveal` « on l'ouvre » alone: the parts closer together, the low light in the haze behind them, the screen lit
  // · `turn` the head on its mast: 1 toward the road, before it turns to the cars → 0 its place (HEAD.yaw)
  // · `gold` the evening's light on the turret's back, when the camera has gone round it
  reveal: 0, turn: 0, gold: 0, explode: 0, hiAnt: 0, hiCam: 0, hiPro: 0, hiCpu: 0, feed: 0, keep: 0, burst: 0,
  // the light — `bench` the autopsy: the place steps back, the turret is lit · `dark` the dusk as your eye has it at that instant ·
  // `ir` the infrared on the road, in false colour · `split` the camera's view: 0 none → 0.5 half the frame → 1 all of it (vue.js)
  bench: 0, dark: 0, ir: 0, split: 0,
  // the small places (interieurs.js) — `shot` your picture on Rennes' screen · `seal` the envelope arrives · `open` it gives the
  // photo and the card · `burn` the tree
  shot: 0, seal: 0, open: 0, burn: 0,
  // what the lights stand around (with `follow`, added to your car), `mood` 0 veille → 1 signal, `gel`
  fx: 0, fy: 60, fz: 0, fs: 300, mood: 0, gel: 0,
};

/** The poses one act hands to the next (complete). Set on STUBS by the architect: provisional (docs/journal/081-architecte.md). */
export const VIEW = {
  // your car and his from behind, low, the turret ahead (follow 1)
  chase: aim([-31, 42, 0], [-350, 42, 1180], { fov: 50, shift: -150 }),
  // the two cars from the front, against the sun (follow 1)
  front: { ...POSE0 },
  // over the turret's shoulder: its head in the foreground, both cars coming from the sun
  over: aim([40, 30, 300], [601, 540, -2950], { fov: 26, shift: -140 }),
  // from the left strip, wheel height: your car in front, his beyond (follow 1)
  wheel: aim([-80, 74, 20], [-430, 50, -820], { fov: 46 }),
  // the turret's head, shut, filling the frame, seen from the cars' side
  head: aim(H(0, -4, 0), H(-150, -30, 330), { shift: 30 }),
  // « Alors… »: the same head from the road's side, a little lower and further round: two of its faces take the sun
  show: aim(H(0, 2, 0), H(-235, -14, 275), { dof: 6, shift: 40 }),
  // …and apart: the assembly axis runs from left (the door) to right (the window), toward the cars that come
  exploded: aim(H(0, -4, 48), H(-318, -95, 455), { fov: 35, shift: 2, side: 106 }),
  antenna: aim(H(0, -46, 164), H(-112, -39, 330), { ...CLOSE, shift: 70, side: 10 }),
  camera: aim(H(0, 63, 132), H(-121, 45, 257), { ...CLOSE, shift: 60 }),
  optics: aim(H(0, 34, 122), H(-119, 21, 263), { ...CLOSE, shift: 60, side: 10 }),
  brain: aim(H(0, -3, 66), H(-147, -16, 268), { ...CLOSE, shift: 20, side: 10 }),
  // your car's nose from the left strip, three quarters: the waves run from it toward us (follow 1)
  profile: aim([-200, 62, -300], [-420, 170, -1150], { fov: 46, shift: 90 }),
  // from the turret, plunging: the ribbons and the line
  plunge: aim([0, 0, 500], [430, 760, -1900], { fov: 40 }),
  // at ground level beside the line, three quarters
  line: aim([-40, 56, 60], [-390, 30, -560], { fov: 50 }),
  // the turret's window from three quarters, close (the burst)
  window: aim(H(0, 2, 30), H(-169, -31, 300), { ...CLOSE, shift: 10 }),
  // THE CLIMAX: your car's face, straight on, the plate at the middle of the frame: the border of the split runs through it (follow 1)
  plate: aim([-175, 66, -200], [-130, 76, -760], { fov: 36, shift: 40 }),
  desk: { ...P, tx: 2, ty: 34, tz: 0, d: 176, az: -15, el: 8, shift: 60, fov: 38 },
  table: { ...P, tx: 0, ty: 0, tz: 0, d: 94, az: -9, el: 30, shift: -10, side: 8, dof: 6, fov: 34 },
  tree: { ...P, tx: 0, ty: 96, tz: 0, d: 500, az: -16, el: 3, shift: -130, side: 30, fov: 40 },
};

const QUIET = {
  reveal: 0, turn: 0, gold: 0,
  frameYou: 0, frameHim: 0, lock: 0, guilt: 0, traceYou: 0, traceHim: 0, line: 0, wave: 0, echoYou: 0, echoHim: 0, tight: 0,
  explode: 0, hiAnt: 0, hiCam: 0, hiPro: 0, hiCpu: 0, feed: 0, keep: 0, burst: 0, bench: 0, dark: 0, ir: 0, split: 0,
  shot: 0, seal: 0, open: 0, burn: 0, mood: 0, gel: 0,
};
/** What a cut to the STORY sets: the road, both cars, nothing drawn on it. `you`, `him` and whatever the shot shows are the act's. */
export const STAGED = { ...QUIET, follow: 0, hero: 1, pal: 1, brake: 0, blink: 0, lamps: 1, fx: 0, fy: 60, fz: 0, fs: 300 };
/** What a cut to the AUTOPSY sets: the turret at the top of its mast, lit, the road at dusk behind it, the cars far off, coming. */
export const BENCHED = { ...QUIET, follow: 0, hero: 1, pal: 1, brake: 0, blink: 0, lamps: 1, you: 90, him: 86, bench: 1, fx: MAST[0], fy: HEAD.cy, fz: MAST[2], fs: 90 };

/** createDirector's `ride`: with `follow` the camera goes with your car. */
export const ride = (S) => [0, 0, S.follow * 100 * S.you];

export function buildWorld(stage) {
  const { scene } = stage;
  const voie = buildVoie(), voitures = buildVoitures(), tourelle = buildTourelle(), interieurs = buildInterieurs();
  const small = { [SET.DESK]: interieurs.desk, [SET.TABLE]: interieurs.table, [SET.TREE]: interieurs.tree };
  scene.add(voie.group, voitures.group, tourelle.group, interieurs.desk, interieurs.table, interieurs.tree);
  stage.grade.gel.set(0xff5b2e);
  const eye = cameraView(stage, {
    enter: () => { voie.infrared(true); voitures.infrared(true); },
    leave: () => { voie.infrared(false); voitures.infrared(false); },
  });
  const N = { ...FIRST, at: 0 }; // what every file reads: the state, plus `at` (the z the shadows follow). No allocation in apply.

  return {
    voie, voitures, tourelle, interieurs,
    /** Every frame (and sixteen times per frame: it depends on S and `time` only). */
    apply(S, time) {
      const px = stage.pixelScale(), road = S.set === SET.ROAD;
      for (const k in FIRST) N[k] = S[k] ?? 0;
      N.at = S.fz + S.follow * 100 * S.you;
      voie.group.visible = voitures.group.visible = tourelle.group.visible = road;
      for (const k in small) small[k].visible = S.set === +k;
      Object.assign(stage.focus, { x: S.fx, y: S.fy, z: N.at, scale: S.fs });
      stage.grade.gelAmount = S.gel;
      setMood(stage, S.mood, S.mood * 0.3);
      eye.set(road ? S.split : 0);
      if (!road) {
        interieurs.update(N, time, px);
        interieurs.light(stage, S.set);
        return;
      }
      voie.update(N, time, px);
      voitures.update(N, time, px);
      tourelle.update(N, time, px);
      voie.light(stage, N); //      the sun, the sky: this place's lamps…
      tourelle.light(stage, N); //  …and what the autopsy adds
    },
  };
}

export { DEG, ROAD, LINE, CAR, MAST, HEAD, ORGANS, PLATE, DESK, TABLE, TREE };
